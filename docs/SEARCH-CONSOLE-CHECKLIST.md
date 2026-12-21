# Search-Console-Checkliste für die Blog-Neuaufstellung

Stand: 21.12.2026. Paket G der Blog-Neuaufstellung. Diese Datei ist eine
Arbeitsliste für Christopher Matt in der Google Search Console (GSC). Es wird
kein Code geändert und keine API aufgerufen; alle Schritte passieren im GSC-UI.

## Ausgangslage (21.12.2026, verifiziert)

- **A+B ist live:** Der Blog ist leer (leere Backend-Allowlist), die vier
  Pillar-Seiten `/blog/password-security/`, `/blog/emoji-passwords/`,
  `/blog/passkeys-2fa/`, `/blog/data-breaches/` sind live (200).
- **Sitemap:** `https://keymoji.wtf/sitemap.xml` enthält 71 URLs (66 statische
  Routen inkl. `/blog`, 4 Pillars, 1 Autorenseite `/author/christopher-matt/`).
  Keine Alt-Artikel-URLs mehr.
- **Server-Cleanup ist erledigt:** Die 708 alten Artikel-URLs liefern 404
  (Stichprobe geprüft). Alt-Shells sind vom Server entfernt.
- **Paket D ist live:** Autorenseite mit Person-Schema, sichtbare Publish-Daten.

## Schritt 1: Sitemap neu einreichen

1. GSC öffnen (Property `keymoji.wtf` bzw. die Domain-Property, falls vorhanden).
2. Menü "Indexierung" → "Sitemaps".
3. Vorhandene Sitemap-Einträge prüfen:
   - Falls die alte Sitemap (mit den 708 Alt-Artikeln) noch eingetragen ist:
     den Eintrag entfernen oder durch denselben URL-Eintrag ersetzen. Die Sitemap
     wird von der URL her aktualisiert; ein neuer Eintrag ist nicht nötig, aber
     der alte Eintrag muss die aktuelle URL zeigen.
   - Falls kein Eintrag existiert: `sitemap.xml` einreichen.
4. Auf "Eingereicht" prüfen. Google cached Sitemaps; die Aktualisierung dauert
   typischerweise Tage, nicht Minuten.

**Wichtig:** Erst jetzt einreichen, weil die Sitemap erst seit A+B die Pillars
und den leeren Blog-Index enthält. Vorher hätte Google die Alt-Artikel-URLs
zurückbekommen.

## Schritt 2: Alt-Artikel-URLs aus dem Index bringen

Die 708 alten URLs sind 404, aber Google kann sie noch im Index halten. Zwei
Maßnahmen, beide im GSC-UI:

### 2a. Temporary Removals (temporär, 90 Tage)

1. Menü "Entfernen" (Remove) → "Temporär entfernen".
2. Die wichtigsten Alt-URLs eintragen (z. B. die 25 "Keymoji Team"-Einträge und
   die meistbesuchten Fremdquellen-Artikel; die vollständige Liste steht in
   `docs/blog-curation.csv`).
3. Hinweis: Temporäre Entferungen gelten 90 Tage und sind für die 404-Statuscodes
   gedacht. Nach 90 Tagen verschwinden sie von selbst; dann ist die Bereinigung
   bei Google abgeschlossen.

### 2b. Cache leeren (optional, für sichtbare Alt-Inhalte)

1. Menü "Entfernen" → "Cache leeren" (Remove cached copy).
2. Nur für URLs mit Sinn: wenn ein Alt-Artikel in der Google-Suche noch als
   Zwischenspeicher erscheint.

**Reihenfolge:** Erst 404 bestätigen (erledigt), dann Entfernen. Wer entfernt,
ohne dass die URL wirklich 404 ist, verschenkt das Remove-Signal.

## Schritt 3: Coverage und Indexierung monitoren

1. **Indexierungsbericht (Index Coverage / Indexierung):**
   - 404-Einträge der Alt-URLs: erwartet, sollten in den Wochen nach dem Cleanup
     abnehmen. Nicht manuell "beheben" - die URLs sind gewollt tot.
   - "Gefunden - nicht indexiert" für die Pillar-Seiten: prüfen, ob die Pillars
     nach einigen Wochen indexiert werden. Wenn nicht: Content prüfen
     (Pillar-Entwürfe sind noch nicht freigegeben!).
   - Autorenseite `/author/christopher-matt/`: auf Indexierung achten.
2. **Performance-Baseline notieren** (vor der ersten echten Veröffentlichung):
   - Klicks und Impressionen für `/blog/`, die vier Pillars und die Autorenseite
     als Nulllinie speichern (Screenshot oder Export). Danach Vergleich, ob die
     ersten Artikel Traffic bringen.
3. **URL-Inspect** für Stichproben nach der Sitemap-Einreichung:
   - `/blog/password-security/` und `/author/christopher-matt/`: auf "Indexiert"
     oder "Mit Canonical" prüfen.

## Schritt 4: Nach der ersten echten Veröffentlichung

Sobald der erste freigegebene Artikel live ist (Allowlist-Eintrag im Backend):

1. Artikel-URL in der Sitemap prüfen (kommt automatisch über
   `build/blog-manifest.json`).
2. URL-Inspect auf den neuen Artikel: Indexierung, Rich Results (BlogPosting).
3. Performance: erste Impressionen der Zielanfrage notieren.
4. Bei Pillars: verlinkt der Artikel bidirektional auf den Pillar? (Regeln in
   `docs/CONTENT-GUIDELINES.md`, Abschnitt 6.)

## Offene Punkte (keine GSC-Aufgaben, aber Related)

- **`build/robots.txt` überschrieb `public/robots.txt`:** Erledigt (PR
  `fix/robots-single-source`). Der Build schreibt keine robots.txt mehr;
  einzige Quelle ist `public/robots.txt` (Suchmaschinen und KI-Suchen
  erlaubt, Trainings-Crawler GPTBot, Google-Extended, CCBot gesperrt).
- **`/account` fehlt in der Sitemap:** Bewusst nicht in der Routes-Liste; falls
  `/account` indexiert werden soll, separater Mini-Fix.
- **Pillar-Inhalte sind Entwürfe:** Bis zur Freigabe der Pillar-Texte in
  `src/data/blogPillars.ts` keine Erwartung an das Ranking der Pillars.

## Kurzfassung für den Start

1. Sitemap-Eintrag in GSC prüfen/aktualisieren (Schritt 1).
2. Wichtigste Alt-URLs temporär entfernen (Schritt 2a).
3. Coverage- und Performance-Baseline notieren (Schritt 3).
4. Wöchentlich 5 Minuten: 404-Abnahme der Alt-URLs, Indexierung der Pillars.