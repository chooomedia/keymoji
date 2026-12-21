# Blog-Content-Pipeline: n8n -> Draft-PR -> Freigabe -> Deploy

Stand: 21.12.2026. Ersetzt den alten Sheet-basierten Feld-Plan (Google Sheet
"blog" -> n8n -> `/api/blog` -> SPA). Dieser Pfad ist mit Paket P1
(statischer Markdown-Blog) abgeschaltet: `keymoji-backend/api/blog.js` existiert
nicht mehr, die n8n-Lesekette ist deaktiviert. Einzige Quelle ist
`content/posts/*.md` im Repo.

## 1. Ablauf

```
n8n (Content-Pipeline)
  → content/posts/<slug>.md + content/images/<slug>/   (Entwurf, status: draft)
  → GitHub-Draft-PR auf Branch content/draft-<slug>
  → CI: Content Contract (content.yml), Build, Tests, TypeScript, Security Audit
  → menschliches Review (Christopher Matt)
  → status: published setzen
  → Merge nach main
  → Deploy (GitHub Actions FTP -> All-Inkl; Vercel nur Backend/Likes)
```

Regeln:

- Der Draft-PR ist die einzige Art, wie Content ins Repo kommt. Kein direkter
  Push auf main, kein Editieren live.
- `status: draft` wird nie gebaut, nicht in die Sitemap aufgenommen und (sobald
  vorhanden) nicht in Feeds oder llms.txt genannt. Der Build filtert strikt auf
  `status: published` (`scripts/lib/blog-content.js`, `isPublished`).
- Ein Draft-PR ist mergebar, sobald der Nutzer `status: published` setzt und die
  CI grün ist. Merge ohne `--admin`: das Ruleset verlangt nur "Build Production",
  "TypeScript Check" und "Security Audit"; alle drei laufen für PRs gegen main.
- Social-Posting ist bewusst kein Schritt dieser Pipeline (später separat per
  n8n).

## 2. Stabile Pfade (liest n8n live - nicht verschieben/umbenennen)

| Pfad | Zweck |
|---|---|
| `content/_template.md` | Vertrag-Template: Frontmatter-Keys und -Formen zum Ausfüllen |
| `content/posts/` | Artikel-Quellen (`<slug>.md`), ein File pro Artikel |
| `content/images/<slug>/` | self-hosted Bilder des Artikels (WebP/AVIF werden zur Build-Zeit erzeugt) |
| `docs/CONTENT-GUIDELINES.md` | redaktionelle Regeln |
| `.agents/product-marketing-context.md` | Produkt-/ICP-/Voice-Kontext |
| `.agents/content-governance-context.md` | Inhalts-Regeln für Entwürfe |
| `.agents/aio-geo-seo-context.md` | SEO/GEO-Kontext für Entwürfe |

Die Dokumenten-Konsolidierung (Paket P4) darf diese Pfade nicht verschieben,
solange n8n sie live liest.

## 3. Frontmatter-Vertrag

Template: `content/_template.md`. Genau diese Keys ausfüllen, ein Top-Level-Key
pro Zeile, Werte mit Doppelpunkt/URL quoten, Arrays und Objekte als
JSON-Flow-Werte:

| Key | Pflicht | Form / Regel |
|---|---|---|
| `title` | ja | String, mind. 3 Zeichen (im Template unter 60 empfohlen) |
| `slug` | ja | `[a-z0-9]([a-z0-9-]*[a-z0-9])?`, muss dem Dateinamen entsprechen (`<slug>.md`) |
| `description` | ja | String, max. **155** Zeichen (Parser- und CI-Limit) |
| `status` | ja | wörtlich `published` (buildet) oder `draft` (buildet nie) |
| `author` | ja | `christopher-matt` (einziger Autor, aus `src/data/author.ts`) |
| `datePublished` | ja | `YYYY-MM-DD` |
| `dateModified` | ja | `YYYY-MM-DD`, nicht vor `datePublished` |
| `category` | ja | eine von: `password-security`, `emoji-passwords`, `passkeys-2fa`, `data-breaches` |
| `cluster` | ja | wie `category` (identische Werte) |
| `type` | ja | `pillar` oder `article` |
| `tags` | nein | String-Array, Werte aus `BLOG_TAGS` in `src/data/blogCategories.ts` |
| `keywords` | nein | String-Array |
| `sources` | ja | Array aus Objekten `{title, url, publisher, accessed}`; `url` muss `https://` sein; veröffentlichte Artikel: mindestens 2 |
| `image` | ja für `published` | Objekt `{src, alt, width, height}` oder flacher String + `image_alt`; `src` unter `content/images/`, externe URLs verboten; bei `published`: `src` und `alt` nicht leer |

Der Parser (`scripts/lib/blog-content.js`) normalisiert Objekt-`sources` zu
`"Titel - URL (Publisher, accessed DATE)"`; Strings bleiben gültig. `image` als
leerer String oder fehlendes Bild ist für Drafts erlaubt und bricht den Build
nicht.

Erlaubt, aber derzeit nicht ausgewertet (Parser liest sie nicht): `excerpt`
(wird aus dem Body abgeleitet), `tldr` (wird aus der Body-Sektion `## TL;DR`
gezogen), `faq`, `summary` (reserviert), `lang`/`language`/`locale` (Blog ist
en-only), `date`, `published`, `publishedAt`, `updated`, `updatedAt`, `lastmod`
(Parser nutzt nur `datePublished`/`dateModified`), `draft` (Parser nutzt nur
`status`), `focus_keyword`/`focusKeyword`/`keyword`, `image_prompt`/`imagePrompt`.
Wenn der Parser künftig weitere Keys braucht, wird das hier nachgetragen, nicht
still ergänzt.

## 4. Body-Regeln (Build- und CI-Check)

- Erste Überschrift ab dem zweiten veröffentlichten Artikel: `## TL;DR`
  (zwingend, `loadBuildablePosts`).
- Platzhalter `[SOURCE:`, `TODO:`, `TBD`, `Lorem ipsum`, `PLACEHOLDER` im Body
  brechen den Build absichtlich, bis die Quelle eingesetzt ist.
- Jede Sicherheits-, Rechts- oder Statistik-Aussage braucht einen Eintrag in
  `sources` und einen Beleg im Text (Details: `docs/CONTENT-GUIDELINES.md`).
- Bilder: `content/images/<slug>/`, keine Hotlinks (CSP/Datenschutz); Build
  erzeugt WebP/AVIF + srcset aus dem Original.

## 5. CI-Prüfung (`.github/workflows/content.yml`)

`scripts/validate-content.js` prüft bei PRs gegen main:

- alle Artikel: slug-Format + slug == Dateiname, description <= 155,
  `cluster`/`category` in der Enum, `author` == `christopher-matt`, `sources`
  nicht leer und jeder Eintrag mit `https://`-URL;
- nur im PR geänderte Artikel mit `status: published`: `image.src` + Datei
  existiert + `alt`, `sources` >= 2.

Bewusste Eingrenzung: die Publizierungsregeln gelten pro PR nur für geänderte
Dateien. Die vier bestehenden Pillars haben (Stand 21.12.2026) noch keine
Bilder und `emoji-passwords` nur eine Quelle; ein globaler Check würde jeden
anderen, am Content nicht beteiligten PR blockieren, bis die Pillar-Bilder und
die zweite Quelle nachgereicht sind. Sobald ein PR eine Pillar-Datei anfasst,
greifen die Regeln für diese Datei.

## 6. Quellen ohne Secrets

Dieses Dokument und die Pipeline verarbeiten keine Zugangsdaten. n8n-Credentials
(Google Sheets, GitHub) liegen in n8n; GitHub-Token für Draft-PRs als n8n-
Credential, nie im Repo.