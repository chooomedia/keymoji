# SE Ranking MCP - Live Query, CTR & Audit Status

Stand: 2. Januar 2027.

## Aktueller Status (verifiziert)

- **SE Ranking MCP** ist aktiv verbunden (Projekt `13365740` / `keymoji.wtf`, 5 Suchmaschinen, 5 Wettbewerber, 36 getrackte Keywords).
- **Website Audit `#701932`** (Recheck `2027-01-01 18:33:40 UTC`):
  - **0 Errors** (alle 5 doppelten/zu kurzen Contact-Titel behoben)
  - **111 / 111** Sitemap-URLs gecrawlt (inkl. 18 Artikel, `/extension/` und `/entropy/` in 13 Sprachen; ab PR #139 **112 URLs** mit 19. Artikel `what-is-credential-stuffing`)
  - **119** bestandene Checks, **1** Notice (vorher 41), **7** Warnings (davon 5× externe Links, deren `404`/`301`-Ursachen in PR #139 bereinigt wurden)
- **Authority & Indexierung (`PROJECT_getSummary`, 02.01.2027):**
  - **Domain Trust:** `2`
  - **Google Index:** `25` Seiten (Ziel: alle 112 Sitemap-URLs indexiert)
  - **Top 10:** `1` Keyword, **Top 30:** `1` Keyword

## Laufende Wachstums-Checkliste

1. **Authority & Backlinks ausbauen (Hebel #1 bei Domain Trust 2)**
   - **Firefox Add-ons (AMO):** Live (`https://addons.mozilla.org/addon/keymoji-password-generator/`, auf `/extension/` und in `llms.txt` verlinkt).
   - **Chrome Web Store:** Zahlungsfehler `OR_RECR_02` klären und einreichen.
   - **Directories (`store-assets/v0.2.1/submission-tracker.csv`):** AlternativeTo, SaaSHub, SourceForge, `llmstxt.site`, `directory.llmstxt.cloud`, Product Hunt.
2. **Quick-Win-Queries (Position 4-20 mit schwacher CTR)**
   - Sobald ausreichend Google-Impressions/Rankings vorliegen: Fokuscluster (*emoji password generator*, *memorable password generator*, *passphrase vs emoji*, *local browser password generator extension*, *what is credential stuffing*) auf Titel/Meta/H1-CTR nachschärfen.
3. **Kannibalisierungs-Check (`hreflang` & DACH)**
   - `de` vs. `de-CH` auf `/`, `/extension/`, `/entropy/` und `/contact/` beobachten; eindeutige Titel/H1s sind per CI-Test (`scripts/lib/seo-build-output.test.js`) abgesichert.
4. **Indexierung & Rich Results**
   - `IndexNow` nach jedem neuen Blogartikel auslösen (automatischer Workflow `indexnow.yml`).
   - In Google Search Console Indexierung der 19 Blogartikel, `/extension/` (`SoftwareApplication` inkl. `installUrl` auf Firefox Add-ons) und `/entropy/` (`WebApplication`) prüfen.
