<div align="center">

<img height="84" alt="MC Návody Wiki" src="public/favicon.png" />

# MN Wiki – Minecraft Návody

**Komplexní česká znalostní báze zaměřená na tvorbu, správu a optimalizaci Minecraft serverů – postavená na Astro a
Starlight s vyhledáváním Algolia DocSearch, diagramy Mermaid a automatickou kontrolou odkazů.**

[![Astro 7](https://img.shields.io/badge/Astro-7-2ECC71?style=for-the-badge&labelColor=1F1F1F)](https://astro.build/)
[![Starlight](https://img.shields.io/badge/Docs-Starlight-2ECC71?style=for-the-badge&labelColor=1F1F1F)](https://starlight.astro.build/)
[![Minecraft 26.4.1](https://img.shields.io/badge/Minecraft-26.4.1-2ECC71?style=for-the-badge&labelColor=1F1F1F)](https://mcnavody.eu/)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-2ECC71?style=for-the-badge&labelColor=1F1F1F)](https://nodejs.org/)
[![CI Build](https://img.shields.io/github/actions/workflow/status/MC-Navody/Wiki/ci.yml?branch=main&style=for-the-badge&label=CI%20Build&labelColor=1F1F1F&color=2ECC71)](https://github.com/MC-Navody/Wiki/actions/workflows/ci.yml)
[![Licence CC BY-NC-SA 4.0](https://img.shields.io/badge/Licence-CC%20BY--NC--SA%204.0-2ECC71?style=for-the-badge&labelColor=1F1F1F)](LICENSE)

</div>

---

## Co wiki nabízí

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Nastavení a optimalizace serverů</strong><br />
      Průvodce výběrem jádra (<strong>Paper</strong>, <strong>Purpur</strong>, <strong>Leaf</strong>, <strong>Folia</strong>), proxy sítě (<strong>Velocity</strong>), Java verzí a startovacích flagů, podpory <strong>Bedrocku</strong> (GeyserMC) i bezpečného updatování.
    </td>
    <td width="50%" valign="top">
      <strong>Pluginy a rozšíření hratelnosti</strong><br />
      Podrobné návody pro oprávnění (<strong>LuckPerms</strong>), autentizaci, skiny, předgeneraci světa (<strong>Chunky</strong>), dynamickou mapu, <strong>Voice Chat</strong>, propojení s Discordem i přehled doporučených a prémiových pluginů.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Správa serveru a infrastruktura</strong><br />
      Praktické postupy pro výběr hostingu, správu souborů přes <strong>SFTP/FTP</strong>, nastavení vlastní domény a DNS záznamů i rozcestník ověřených nástrojů a odkazů pro správce.
    </td>
    <td width="50%" valign="top">
      <strong>Vyhledávání Algolia DocSearch a navigace</strong><br />
      Rychlé fulltextové vyhledávání lokalizované do češtiny, automaticky generované postranní menu podle sekcí a zachovaná přesměrování ze starých adres <code>/cs/*</code>.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>MDX komponenty a Mermaid diagramy</strong><br />
      Strukturované návody využívající komponenty Starlightu (<code>Steps</code>, <code>Tabs</code>, <code>FileTree</code>, <code>CardGrid</code>, <code>Aside</code>) i vykreslování diagramů přes <strong>Mermaid</strong> s podporou světlého a tmavého režimu.
    </td>
    <td width="50%" valign="top">
      <strong>Ověřování kvality a zabezpečené nasazení</strong><br />
      Kontrola typů (<code>astro check</code>), <code>npm audit</code>, validace interních i externích odkazů (<code>starlight-links-validator</code>, <code>lychee</code>), nativní <strong>CSP</strong> a ručně spouštěné SSH nasazení na <strong>mcnavody.eu</strong> z větve <code>main</code>.
    </td>
  </tr>
</table>

---

## Rychlá instalace

> [!TIP]
> Pro lokální vývoj je potřeba **Node.js 22.23.4+** (v CI se používá **Node.js 26**) a **npm**.

1. Naklonujte repozitář a nainstalujte závislosti:
    ```bash
    git clone https://github.com/MC-Navody/Wiki.git
    cd Wiki
    npm install
    ```
2. Spusťte lokální vývojový server:
    ```bash
    npm run dev
    ```
   Wiki poběží na [http://localhost:4321](http://localhost:4321).
3. *(Volitelně)* Před odesláním změn ověřte typy a produkční build včetně kontroly odkazů:
    ```bash
    npm run check
    npm run build
    ```

<details>
<summary>Produkční build, náhled a CI/CD nasazení</summary>

- **Typová kontrola** (`npm run check`): spustí `astro check` pro kontrolu Astro a TypeScript souborů.
- **Produkční build** (`npm run build`): sestaví statický web do složky `dist/` a pomocí `starlight-links-validator`
  ověří platnost interních odkazů.
- **Náhled produkčního buildu** (`npm run preview`): spustí lokální náhled vygenerovaných souborů ve složce `dist/`.
- **CI (GitHub Actions)**: při každém pushi do `main`, Pull Requestu nebo ručně běží [
  `.github/workflows/ci.yml`](.github/workflows/ci.yml) (Node.js 26, `npm ci --ignore-scripts`,
  `npm audit --audit-level=high`, Playwright Chromium z cache pro `rehype-mermaid`, `npm run check`, `npm run build` a
  ověření výstupů).
- **Kontrola externích odkazů**: každé pondělí (nebo ručně) běží [
  `.github/workflows/links.yml`](.github/workflows/links.yml) přes `lychee-action`.
- **Produkční nasazení**: spouští se výhradně ručně přes `workflow_dispatch` z větve `main` pomocí [
  `.github/workflows/deploy-production.yml`](.github/workflows/deploy-production.yml) (ověření větve `main`, SSH
  fingerprint `vars.SERVER_SSH_FINGERPRINT`, build na `/var/www/mcnavody.eu` a lokální healthcheck).
- **Aktualizace závislostí**: týdenní kontrola `github-actions` a `npm` přes [
  `.github/dependabot.yml`](.github/dependabot.yml).

</details>

---

## Technologický stack a architektura

Wiki je postavena jako statický web na frameworku **Astro 7** a dokumentačním systému **Starlight** ([
`astro.config.mjs`](astro.config.mjs)). Obsah je uložen v kolekcích MDX souborů ([
`src/content/docs/`](src/content/docs/)) s definicí schémat v [`src/content.config.ts`](src/content.config.ts) a českou
lokalizací vyhledávání v [`src/content/i18n/cs.json`](src/content/i18n/cs.json).

| Oblast                           | Použité technologie a balíčky                                                                                                                                                                                                                                                                                          |
|----------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Framework a dokumentace**      | Astro 7 (`astro`), Starlight (`@astrojs/starlight`), MDX, `@astrojs/markdown-remark`                                                                                                                                                                                                                                   |
| **Vyhledávání a validace**       | Algolia DocSearch (`@astrojs/starlight-docsearch`) s českým rozhraním ([`cs.json`](src/content/i18n/cs.json)), `starlight-links-validator`                                                                                                                                                                             |
| **Diagramy a média**             | `rehype-mermaid` + Playwright (build-time SVG s podporou dark/light režimu, nulový klientský Mermaid JS), `sharp` pro optimalizaci obrázků (AVIF)                                                                                                                                                                      |
| **Typografie a vzhled**          | Lokální variable fonty Plus Jakarta Sans a JetBrains Mono (`@fontsource-variable/*`), vlastní styly ([`src/styles/custom.css`](src/styles/custom.css)) a patička ([`CustomFooter.astro`](src/components/CustomFooter.astro))                                                                                           |
| **Typová kontrola a bezpečnost** | TypeScript 6 (`astro/tsconfigs/strict`, [`tsconfig.json`](tsconfig.json)), `@astrojs/check`, nativní Astro 7 `security.csp`, `.npmrc` (`ignore-scripts=true`), [`SECURITY.md`](SECURITY.md), [`security.txt`](public/.well-known/security.txt)                                                                         |
| **CI / CD a přesměrování**       | GitHub Actions ([`ci.yml`](.github/workflows/ci.yml), [`deploy-production.yml`](.github/workflows/deploy-production.yml), [`links.yml`](.github/workflows/links.yml), [`dependabot.yml`](.github/dependabot.yml)) → ruční SSH deploy z `main`, zachovaná přesměrování `/cs/*` v [`astro.config.mjs`](astro.config.mjs) |

---

## Přispívání, obsah a struktura projektu

<details>
<summary>Jak přispět a přidat nový návod</summary>

1. Vytvořte nový `.mdx` soubor v odpovídající složce v [`src/content/docs/`](src/content/docs/) (`nastaveni/`,
   `pluginy/` nebo `sprava/` – položky v postranním menu se z těchto složek generují automaticky).
2. Přidejte povinný frontmatter na začátek souboru:
    ```markdown
    ---
    title: Název návodu
    description: Krátký popisek toho, co návod obsahuje
    ---
    ```
3. Pro přehledné formátování využívejte vestavěné komponenty Starlightu (`<Steps>`, `<FileTree>`, `<Tabs>` /
   `<TabItem>`, `<CardGrid>` / `<LinkCard>`, `<Aside>`), případně bloky ```` ```mermaid ```` pro diagramy.
4. Před otevřením Pull Requestu ověřte, že projekt bez chyb projde typovou kontrolou i validací odkazů:
    ```bash
    npm run check
    npm run build
    ```

*(Stávající stránky lze upravit i přímo přes odkaz **Upravit tuto stránku** na
webu [mcnavody.eu](https://mcnavody.eu/).)*

</details>

<details>
<summary>Přehled sekcí a stránek wiki</summary>

| Sekce / složka                                               | Popis obsahu                                                                                                                                                                                                                                                           |
|--------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`src/content/docs/nastaveni/`](src/content/docs/nastaveni/) | Hlavní nastavení serverů – herní jádra, proxy sítě, optimalizace, Java verze a flagy, updatování, podpora Bedrocku a ikona serveru                                                                                                                                     |
| [`src/content/docs/pluginy/`](src/content/docs/pluginy/)     | Pluginy a rozšíření – doporučené a prémiové pluginy, LuckPerms, autentizace, skiny, podpora jiných verzí, MOTD, předgenerace světa, vlastní svět, Dynmapa, Voice Chat, Discord a synchronizace příkazů                                                                 |
| [`src/content/docs/sprava/`](src/content/docs/sprava/)       | Správa serverů – výběr hostingu, připojení přes SFTP/FTP a nastavení vlastní domény / DNS                                                                                                                                                                              |
| Kořenové stránky ([`src/content/docs/`](src/content/docs/))  | Hlavní rozcestník ([`index.mdx`](src/content/docs/index.mdx)), [`uvod.mdx`](src/content/docs/uvod.mdx), rozcestník odkazů ([`linky.mdx`](src/content/docs/linky.mdx)), [`GDPR.mdx`](src/content/docs/GDPR.mdx) a vlastní stránka [`404.mdx`](src/content/docs/404.mdx) |

</details>

<details>
<summary>NPM skripty a struktura projektu</summary>

| Příkaz                      | Popis                                                                       |
|-----------------------------|-----------------------------------------------------------------------------|
| `npm run dev` / `npm start` | Spustí lokální vývojový server Astro na `http://localhost:4321`             |
| `npm run check`             | Spustí `astro check` pro typovou kontrolu Astro a TypeScript souborů        |
| `npm run build`             | Sestaví produkční statický web do `dist/` a ověří platnost interních odkazů |
| `npm run preview`           | Spustí lokální náhled sestaveného produkčního buildu                        |
| `npm run astro`             | Přímý přístup k Astro CLI (např. `npm run astro -- --help`)                 |

```text
wiki/
├── .github/
│   ├── workflows/           # CI (ci.yml), ruční deploy (deploy-production.yml), externí odkazy (links.yml)
│   ├── dependabot.yml       # Týdenní aktualizace npm a GitHub Actions
│   └── FUNDING.yml          # Podpora projektu přes Ko-fi
├── public/                  # Statické soubory (favicon.png, robots.txt, .well-known/security.txt)
├── src/
│   ├── assets/              # Optimalizované obrázky (logo-maly.avif, logo-velky.avif)
│   ├── components/          # Vlastní Astro komponenty (CustomFooter.astro)
│   ├── integrations/        # Doplnění SHA-256 hashů inline skriptů do CSP (csp-inline-hashes.mjs)
│   ├── content/
│   │   ├── docs/            # Veškerý obsah wiki (MDX soubory podle sekcí)
│   │   └── i18n/            # Český překlad pro Algolia DocSearch (cs.json)
│   ├── styles/              # Vlastní CSS styly a motiv Starlightu (custom.css)
│   └── content.config.ts    # Definice content kolekcí (docs, i18n)
├── .npmrc                   # ignore-scripts=true
├── SECURITY.md              # Zásady hlášení bezpečnostních chyb
├── astro.config.mjs         # Konfigurace Astro, Starlightu, rehype-mermaid, CSP a přesměrování
├── package.json             # Závislosti a NPM skripty
└── tsconfig.json            # Konfigurace TypeScriptu (strict)
```

</details>

---

## Licence a provozovatel

- **Provozovatel**: [MC Návody](https://mcnavody.eu/) – komunitní wiki pro Minecraft servery
  ([Pastebin](https://log.mcnavody.eu/), [Discord](https://discord.mcnavody.eu/), [Ko-fi](https://ko-fi.com/mcnavody), [Status služeb](https://status.bbhost.cz/status/mcnavody), [GDPR](https://mcnavody.eu/gdpr/))
- **Licence**: Obsah projektu je licencován
  pod [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](LICENSE) – obsah
  můžete sdílet a upravovat, musíte však uvést původního autora, nesmíte jej využít komerčně a musíte zachovat stejnou
  licenci.
