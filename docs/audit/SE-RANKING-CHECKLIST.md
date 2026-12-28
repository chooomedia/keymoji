# SE Ranking MCP — Live Query, CTR & Cannibalization Checklist

Stand: 26. Dezember 2026.

## Aktueller Status

- **SE Ranking MCP** ist aktuell nur in `~/.claude.json` (Claude Code, Projekt `/Users/chooom/dev/keymoji`, Host `api.seranking.com`) konfiguriert.
- `~/.gemini/config/mcp_config.json` ist leer (0 Bytes) — daher war in der Antigravity-Sitzung kein Live-Abruf möglich.
- **Keine Secrets oder API-Keys** werden in dieses Dokument oder das Repository geschrieben.

## Checkliste nach Anbindung von SE Ranking an `~/.gemini/config/mcp_config.json`

1. **Quick-Win-Queries (Position 4–20 mit schwacher CTR)**
   - Export/Abfrage nach `position BETWEEN 4 AND 20`, sortiert nach `impressions DESC`.
   - Zielcluster prüfen: *emoji password generator*, *memorable password generator*, *passphrase vs emoji*, *local browser password generator extension*.
   - Nur Titel, Meta-Description, H1 und den sichtbaren Antwortblock nachschärfen (nicht blind ganze Artikel umschreiben).
2. **Kannibalisierungs-Check (`hreflang` & DACH)**
   - Prüfen, ob Queries gleichzeitig auf `/`, `/de/`, `/de-CH/`, `/blog/emoji-passwords/` oder `/extension/` ranken.
   - Insbesondere `de` vs. `de-CH` Impressions/Clicks vergleichen; bei Split DACH-Titel/Intro für `de-CH` gezielt differenzieren.
3. **Orphan-Pages-Abgleich (TODO F5)**
   - SE-Ranking-Export "Pages without internal links" 1:1 mit dem Build-Crawl abgleichen (alle Sitemap-URLs inkl. `/extension/` müssen eingehende statische Links haben).
4. **Post-Release-Kontrolle für `/extension/` und `HomeSections` (Startseiten-Sektionen)**
   - Indexierung von `/extension/` und `/llms.txt` in GSC & SE Ranking prüfen.
   - Rich-Results-Check auf `SoftwareApplication`, `WebApplication` und sichtbare `FAQPage`-Parität.
