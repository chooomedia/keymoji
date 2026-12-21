# Content Guidelines für den Blog (keymoji.wtf)

Stand: 21.12.2026. Geltungsbereich: alle Blog-Artikel und Pillar-Seiten unter
`/blog/`. Die Regeln ersetzen den Redaktionsplan-Entwurf in
`docs/CONTENT_MARKETING_ENGINE.md`, wo beides sich widerspricht, gilt diese Datei.

## 1. Grundregeln

- **Englisch-only.** Artikel und Pillar-Seiten erscheinen nur ohne Sprachpräfix
  (`/blog/<slug>/`). Es gibt keine `/de/blog/`-Varianten; hreflang gilt nur für
  die restlichen Seiten des Projekts.
- **Cluster-Pflicht.** Jeder Artikel gehört zu genau einem der vier Cluster
  (`password-security`, `emoji-passwords`, `passkeys-2fa`, `data-breaches`,
  definiert in `src/data/blogCategories.ts`). Freie Kategorien und Tags nur nach
  Freigabe und dann als Eintrag in dieser Datei.
- **Autor immer Christopher Matt.** Bis echte weitere Autoren existieren, ist die
  Autorenseite `/author/christopher-matt/` die einzige Autoren-Quelle
  (`src/data/author.ts`). Kein "Keymoji Team" als Autor, keine erfundenen Namen.
- **Keine übernommenen Fremdtexte.** Artikel sind eigene Inhalte. Zitate nur kurz,
  mit Quelle und Link; keine Textbausteine aus 1Password-, Bitwarden- oder
  HackerNews-Artikeln. Die 685 importierten Fremdinhalte sind entfernt und dürfen
  nicht zurückkommen.
- **Freigabe vor Veröffentlichung.** Kein Artikel geht ohne explizite Freigabe von
  Christopher Matt live. Im Content-Sheet steht der Status erst auf `published`,
  wenn die Freigabe erteilt ist (siehe `docs/BLOG-CONTENT-PIPELINE.md`).

## 2. Themenwahl und Information-Gain-Gate

Vor jedem Artikel: die aktuellen Top-Treffer zur Zielanfrage lesen und in einem
Satz festhalten, was der eigene Artikel beiträgt, den anderen fehlt: eigene
Daten, ein echtes Produktbeispiel, eine funktionierende Vorlage, eine klarere
Antwort, eine begründete eigene Position. Gibt es keinen solchen Satz, wird der
Artikel nicht geschrieben.

- **Searchable vor shareable.** Suchtraffic ist die Basis; Share-Formate
  (Meinungsstücke, Originaldaten) bleiben die Minderheit.
- **Kalender-Mix 60/30/10:** 60 Prozent suchbare Inhalte (How-to, Cluster-Artikel,
  Use-Cases), 30 Prozent teilbare Inhalte (Originaldaten, Positionen), 10 Prozent
  Experimente. Startwert, kein Gesetz; ein junger Blog darf suchlastig über das
  Ziel hinausgehen, um eine Basis aufzubauen.
- **Hub zuerst.** Erst der Pillar, dann die Spoke-Artikel. Die Pillars liegen unter
  `/blog/<cluster>/` (Entwürfe in `src/data/blogPillars.ts`, freizugeben).
- **Kein Ziel vor dem Inhalt.** Wortzahl ist Abdeckungs-Hinweis, kein Ranking-
  Faktor und kein Selbstzweck. Google belohnt keine Länge, sondern vollständige
  Antwort auf die Suchintention.

## 3. Titel und Struktur

- **Zehn Titel-Optionen vor dem Draft.** Der Titel macht den größten Teil der
  Arbeit; die stärkste Option gewinnt. Titel folgt der Suchanfrage, nicht dem
  eigenen Vokabular.
- **Kernantwort zuerst.** Die ersten Sätze beantworten die Frage der Suchintention.
  Kein "In diesem Artikel"-Vorspiel.
- **H2-Struktur wie Suchmuster.** Zwischenüberschriften formulieren, wie gesucht
  wird ("Wie stark muss ein Passwort sein?"), Fragen als H2, wenn die Anfrage eine
  Frage ist. Hierarchie H1 → H2 → H3, keine übersprungenen Ebenen.
- **Länge nach Intention.**
  - Pillar (Hub): 2500 bis 4000 Wörter, vollständiger Überblick, Inhaltsverzeichnis,
    Links auf die Spokes des Clusters.
  - Spoke (Artikel): 1200 bis 1800 Wörter, eine Frage, tief beantwortet.
  - Länger wird nur, wenn die searchedliche Tiefe es verlangt; kürzer ist erlaubt,
    wenn die Antwort vollständig ist.
- **Fünf Editing-Durchgänge:** Struktur, Klarheit, Belege, Feinschliff,
  Titel und SEO. Jeder Durchgang ändert nur eine Sache.
- **Ein Fokus-Keyword pro Artikel**, in Titel, H1, ersten 100 Wörtern und URL
  natürlich verteilt. Keine Keyword-Wiederholung, keine Zielquoten.

## 4. Behauptungen und Quellen

- **Quellenpflicht für jede Sicherheits-, Zahlen- und Standard-Behauptung.**
  Zulässige Quellen: NIST SP 800-63B, BSI-Grundschutz, W3C/WebAuthn-Spezifikation,
  der Originalartikel der Erstmeldung. Jede Behauptung bekommt Name, Jahr und Link.
- **Standdatum angeben** bei alles, was sich ändern kann (Richtlinien, Standards,
  Statistik). Ohne Standangabe gilt die Behauptung als ungeprüft.
- **Keine erfundenen Fakten oder Zahlen.** Was nicht belegt ist, wird als
  `unbestätigt` markiert oder weggelassen.
- **Claim-Prinzipien der Marke** (aus `.agents/product-marketing-context.md`):
  - "hilft bei stärkeren, einprägsamen Passwörtern", keine Garantien für
    Kontosicherheit.
  - Niemals "unbreakable", "hack-proof", "100 % sicher" oder Ähnliches.
  - Sicherheitsnachrichten erzeugen ruhige Relevanz, keine Panik.
- **Keymoji-Bezug nur ehrlich.** AI Story Mode ist optional und läuft über Swiss
  Apertus AI oder einen eigenen API-Key; der Generator erzeugt Emoji-Passwörter
  lokal im Browser. Keine Übertreibung der Sicherheitswirkung des Produkts.

## 5. E-E-A-T und Metadaten

- **Sichtbares Datum** in jedem Artikel (`<time datetime>`), Publish und Update.
- **Autorenseite verlinken:** jeder Artikel enthält einen Link auf
  `/author/christopher-matt/` (Name als Ankertext).
- **Schema:** BlogPosting mit Autor aus `src/data/author.ts`, `image` als Array mit
  echten Maßen (Regeln in `docs/BLOG-IMAGE-PROMPTS.md`), BreadcrumbList. Keine
  Platzhalter in Schema-Daten.
- **FAQPage-Markup** nur bei echten Q&A-Abschnitten. Google hat FAQ-Rich-Results
  zum 07.05.2026 für alle Seiten abgeschaltet; das Markup bleibt für AI-Zitate,
  bringt aber keinen SERP-Vorteil. QAPage nur bei echten Nutzer-Q&A-Seiten.
- **AI-Zitate (GEO):** zitierfähige Ein-Satz-Aussagen mit Zahlen, klare
  Antwortstruktur, Tabellen für Vergleiche, saubere Quellenangaben. Eigene Daten
  und originäre Beispiele werden am häufigsten zitiert.

## 6. Interne Verlinkung

- **2 bis 5 interne Links pro Artikel.** Sprechennde Ankertexte (das Ziel-Keyword
  oder eine natürliche Formulierung davon), nie "hier" oder "mehr".
- **Bidirektional zum Pillar:** jeder Spoke-Artikel verlinkt seinen Pillar, jeder
  Pillar verlinkt seine Spokes. Keine Waisen-Seiten.
- **Kein Link-Stammeln:** Links entstehen, wo sie dem Leser helfen, nicht um der
  Zahl willen.
- **Generator-CTA** in jedem Artikel mit sprechendem Ankertext
  ("Generate a memorable emoji password"), verlinkt auf die Startseite.

## 7. Bilder

Regeln und Prompt-Vorlagen in `docs/BLOG-IMAGE-PROMPTS.md`:

- Mindestbreite 1200 px, Seitenverhältnisse 16:9, 4:3 und 1:1.
- Dateinamen sprechend (`<slug>-<ratio>.<ext>`), Ablage
  `public/images/blog/<slug>/`, Alt-Text immer gesetzt.
- Keine echten Personen, keine Markenlogos Dritter, keine urheberrechtlich
  geschützten Figuren, kein Text im Bild.
- WebP mit Fallback; `max-image-preview: large` in Shell und `public/index.html`.
- Bildmaße im Schema immer real messen, nie schätzen.

## 8. Review und Veröffentlichung

1. Draft entsteht im Content-Sheet (Zeile mit `type: article`, Cluster, Tags,
   `source_url` falls recherchiert).
2. Freigabe des Themas und der Information-Gain-Aussage.
3. Draft schreiben, fünf Durchgänge, Faktencheck der Quellenangaben.
4. Review durch Christopher Matt; Status im Sheet auf `published` erst nach
   Freigabe.
5. Veröffentlichung erst nach Freigabe; die Allowlist im Backend
   (`PUBLISHED_SLUGS` in `keymoji-backend/api/blog.js`) wird nur mit freigegebenen
   Slugs befüllt, bis das Feld-Konzept aus Paket F läuft.

## 9. Ton und Sprache

- Friendly, modern, sicherheitsbewusst, aber ohne Angstmache: Keymoji ist ein
  "safer habit builder", keine scare campaign.
- Direkt, konkret, Alltagsbeispiele aus dem Password-Alltag (Weiterverwendung,
  Wiederherstellung, Leak-Meldung).
- Englische Artikel, klare einfache Sprache, kurze Absätze (2 bis 4 Sätze),
  Listen und Tabellen wo sinnvoll.
- Keine KI-Klangmuster: keine rhetorische Frage mit Selbstantwort, keine
  "Not X, but Y"-Formulierungen, keine durchgehenden Einzeiler-Absätze, keine
  generische Schlussfrage als CTA, keine Hashtag-Wolken.
- Emojis sparsam und funktional (Brand-Voice), nie in Sicherheitswarnungen.

## 10. Offene Punkte

- Pillar-Inhalte in `src/data/blogPillars.ts` sind Entwürfe und brauchen vor der
  ersten Veröffentlichung die Freigabe (Quellen-Platzhalter füllen).
- Die Bild-Prompts aus `docs/BLOG-IMAGE-PROMPTS.md` sind Vorlagen; generierte
  Bilder vor Einsatz prüfen (Rechte, Stil, keine Marken).
- Erste echte Artikel fehlen noch; der Blog bleibt bis zur ersten Freigabe leer
  (gewollt).