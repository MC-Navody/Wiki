import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
                    const metaRegex = /(<meta\s+http-equiv="content-security-policy"\s+content=")([^"]*)(")/i;
                    const metaMatch = html.match(metaRegex);
                    if (!metaMatch) continue;

                    const rawContent = metaMatch[2];
                    const hasTrailingSemicolon = rawContent.trimEnd().endsWith(';');
                    const decoded = rawContent
                        .replace(/&quot;/g, '"')
                        .replace(/&#39;/g, "'")
                        .replace(/&amp;/g, '&');

                    const directives = decoded
                        .split(';')
                        .map((part) => part.trim())
                        .filter(Boolean);

                    const scriptSrcIndex = directives.findIndex((d) => /^script-src(\s|$)/i.test(d));
                    if (scriptSrcIndex === -1) continue;

                    const existing = directives[scriptSrcIndex];
                    const toAdd = [];
                    const seen = new Set();

                    const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
                    for (const match of html.matchAll(scriptRegex)) {
                        const attrs = match[1];
                        const body = match[2];
                        if (/\bsrc\s*=/i.test(attrs) || body.length === 0) continue;

                        const hash = `sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}`;
                        if (!existing.includes(hash) && !seen.has(hash)) {
                            seen.add(hash);
                            toAdd.push(`'${hash}'`);
                        }
                    }

                    if (toAdd.length === 0) continue;

                    directives[scriptSrcIndex] = `${existing} ${toAdd.join(' ')}`;
                    const updatedContent = `${directives.join('; ')}${hasTrailingSemicolon ? ';' : ''}`;
                    const updatedHtml = html.replace(
                        metaRegex,
                        (_, prefix, _oldContent, suffix) => `${prefix}${updatedContent}${suffix}`,
                    );

                    await writeFile(filePath, updatedHtml, 'utf8');
                    updatedPages++;
                }

                logger.info(`Added inline script hashes to ${updatedPages} HTML pages`);
            },
        },
    };
}
