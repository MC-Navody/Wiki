import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

/**
 * Recursively collects all HTML files inside a directory.
 * @param {string} dir
 * @returns {Promise<string[]>}
 */
async function collectHtmlFiles(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await collectHtmlFiles(fullPath)));
        } else if (entry.name.endsWith('.html')) {
            files.push(fullPath);
        }
    }
    return files;
}

/**
 * Escapes characters that must be encoded inside a double-quoted HTML attribute value.
 * @param {string} value
 * @returns {string}
 */
function escapeHtmlAttr(value) {
    return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

/**
 * Traverses a parse5 AST to locate the first active CSP <meta> element and all
 * non-empty inline <script> bodies.
 * @param {import('parse5').DefaultTreeAdapterTypes.Document} document
 */
function inspectDocument(document) {
    /** @type {{ contentValue: string, contentAttrLoc: import('parse5').Token.Location } | null} */
    let cspMeta = null;
    /** @type {string[]} */
    const inlineScripts = [];

    /**
     * @param {import('parse5').DefaultTreeAdapterTypes.Node} node
     * @param {boolean} inTemplate
     */
    function visit(node, inTemplate) {
        if ('tagName' in node) {
            if (!inTemplate && !cspMeta && node.tagName === 'meta') {
                const httpEquivAttr = node.attrs.find(
                    (attr) => attr.name.toLowerCase() === 'http-equiv',
                );
                const contentAttr = node.attrs.find(
                    (attr) => attr.name.toLowerCase() === 'content',
                );
                const contentAttrLoc = node.sourceCodeLocation?.attrs?.content;
                if (
                    httpEquivAttr &&
                    httpEquivAttr.value.trim().toLowerCase() === 'content-security-policy' &&
                    contentAttr &&
                    contentAttrLoc
                ) {
                    cspMeta = {
                        contentValue: contentAttr.value,
                        contentAttrLoc,
                    };
                }
            }

            if (node.tagName === 'script') {
                const hasSrc = node.attrs.some((attr) => attr.name.toLowerCase() === 'src');
                if (!hasSrc) {
                    let body = '';
                    for (const child of node.childNodes) {
                        if (child.nodeName === '#text') {
                            body += child.value;
                        }
                    }
                    if (body.length > 0) {
                        inlineScripts.push(body);
                    }
                }
            }
        }

        if ('childNodes' in node) {
            for (const child of node.childNodes) {
                visit(child, inTemplate);
            }
        }

        if ('content' in node && node.content) {
            visit(node.content, true);
        }
    }

    visit(document, false);
    return { cspMeta, inlineScripts };
}

/**
 * Adds SHA-256 hashes of inline <script> elements to the document's CSP
 * `script-src` directive, patching only the `<meta>` `content` attribute in place
 * so all other HTML bytes (and existing hashes) remain unchanged.
 * @param {string} html
 * @returns {string}
 */
export function addInlineScriptHashes(html) {
    const document = parse(html, { sourceCodeLocationInfo: true });
    const { cspMeta, inlineScripts } = inspectDocument(document);
    if (!cspMeta) return html;

    const { contentValue, contentAttrLoc } = cspMeta;
    const hasTrailingSemicolon = contentValue.trimEnd().endsWith(';');
    const directives = contentValue
        .split(';')
        .map((part) => part.trim())
        .filter(Boolean);

    const scriptSrcIndex = directives.findIndex((d) => /^script-src(\s|$)/i.test(d));
    if (scriptSrcIndex === -1) return html;

    const existing = directives[scriptSrcIndex];
    const toAdd = [];
    const seen = new Set();

    for (const body of inlineScripts) {
        const hash = `sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}`;
        if (!existing.includes(hash) && !seen.has(hash)) {
            seen.add(hash);
            toAdd.push(`'${hash}'`);
        }
    }

    if (toAdd.length === 0) return html;

    directives[scriptSrcIndex] = `${existing} ${toAdd.join(' ')}`;
    const updatedContent = `${directives.join('; ')}${hasTrailingSemicolon ? ';' : ''}`;
    return (
        html.slice(0, contentAttrLoc.startOffset) +
        `content="${escapeHtmlAttr(updatedContent)}"` +
        html.slice(contentAttrLoc.endOffset)
    );
}

/**
 * Adds SHA-256 hashes of inline <script> elements that Astro's built-in CSP
 * does not hash automatically (such as Starlight's `is:inline` scripts).
 * @returns {import('astro').AstroIntegration}
 */
export default function cspInlineHashes() {
    return {
        name: 'csp-inline-hashes',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const distDir = fileURLToPath(dir);
                const htmlFiles = await collectHtmlFiles(distDir);
                let updatedPages = 0;

                for (const filePath of htmlFiles) {
                    const html = await readFile(filePath, 'utf8');
                    const updatedHtml = addInlineScriptHashes(html);
                    if (updatedHtml === html) continue;

                    await writeFile(filePath, updatedHtml, 'utf8');
                    updatedPages++;
                }

                logger.info(`Added inline script hashes to ${updatedPages} HTML pages`);
            },
        },
    };
}
