# Blog-Content-Pipeline: Sheet-Felder und n8n-Durchgabe

Stand: 21.12.2026. Paket F der Blog-Neuaufstellung. **Dieses Dokument ist ein
Field-Plan. Es beschreibt geplante Änderungen an Google Sheets und n8n. Es wurde
noch nichts an n8n geändert; jede Umsetzung erfolgt erst nach separater Freigabe.**

## 1. Ausgangslage

### Aktueller Pfad (Workflow "Keymoji Backend Services", 126 Nodes)

```
Blog Posts Webhook
  → Get Blog Posts        (Google Sheets, liest das ganze "blog"-Sheet)
  → Merge With Likes      (Likes aus dem Likes-Sheet)
  → Validate Blog Posts   (leere/fehlerhafte Daten → leere Liste)
  → Clean Post Data       (Feld-Mapping + Defaults)
  → Format Response1      (Array-Form, keine Feld-Filterung)
  → Respond with Posts
```

### Aktuelle Felder in "Clean Post Data"

`id`, `row_number`, `title`, `content`, `excerpt`, `image`, `thumbnail`,
`isodate`, `date`, `creator` (Default `Keymoji Team`), `category` (Default
`uncategorized`), `link`, `slug`, `likes`, `liked`.

Beobachtungen:

- `creator` fällt auf `Keymoji Team` zurück. Diese Fehlzuordnung ist in Paket D
  behoben (Schema nutzt jetzt `src/data/author.ts`), aber im Sheet gibt es bis
  heute keine Autor-Spalte.
- Es gibt keine Kuratierungs-Felder im Sheet. Die Publications-Steuerung läuft
  aktuell über die Backend-Allowlist `PUBLISHED_SLUGS` in
  `keymoji-backend/api/blog.js` (zurzeit leer = Blog leer, gewollt).
- `Get Blog Posts` liest alle Spalten des Sheets; neue Spalten sind für den Node
  ohne Änderung automatisch vorhanden (Spread-Verhalten), solange die Code-Nodes
  sie nicht bewusst weglassen.

### Sheet-Referenz (nur Name, keine Zugangsdaten)

- Dokument: `keymoji` (Google Sheets)
- Reiter: `blog`
- Likes liegen in einem separaten Reiter (Pfad `Merge With Likes`).

## 2. Neue Sheet-Spalten (geplant)

Fünf Spalten im `blog`-Sheet, direkt nach `slug` einfüglich (Reihenfolge egal,
die Nodes lesen nach Name):

| Spalte | Typ | Werte | Zweck |
|---|---|---|---|
| `type` | Auswahlfeld | `article`, `engine-output`, `import` | Unterscheidet echte Artikel von Content-Engine-Ausgaben und importierten Fremdtexten. Nur `article` darf je veröffentlicht werden. |
| `status` | Auswahlfeld | `published`, `draft`, `excluded`, `imported` | Redaktions-Status. `published` erst nach Freigabe durch Christopher Matt (Regeln in `docs/CONTENT-GUIDELINES.md`). |
| `tags` | Text (kommagetrennt) | z. B. `passkeys, 2fa` | Muss aus der festen Tag-Liste in `src/data/blogCategories.ts` (`BLOG_TAGS`) stammen; keine Freitext-Tags. |
| `cluster` | Auswahlfeld | `password-security`, `emoji-passwords`, `passkeys-2fa`, `data-breaches` | Cluster-Zuordnung; identisch mit den Pillar-Slugs unter `/blog/<cluster>/`. |
| `source_url` | Text (URL) | Original-URL | Nur bei Recherche zu echten Quellen (Pillar-Quellen, Datenleaks-Meldungen). Bei eigenen Artikeln leer. Nie für kopierte Fremdtexte. |

Bestehende Zeilen: Die 710 Altdaten behalten ihre Werte; `status` bleibt leer
(bzw. wird auf `excluded`/`imported` gesetzt, wenn die Kuratierung bestätigt
wird). Die Altdaten sind bereits über die leere Allowlist gesperrt.

**Keine Daten löschen.** Die Kuratierung arbeitet ausschließlich mit Filtern und
Markierung (siehe `docs/blog-curation.csv`); das Löschen von Sheet-Zeilen ist
nicht Teil dieses Plans.

## 3. n8n-Feld-Plan (geplant, nicht umgesetzt)

### "Clean Post Data"

Das Mapping-Objekt `cleaned` erhält fünf neue Felder, analog zum bestehenden
Muster mit Defaults:

```js
type: post.type || 'article',
status: post.status || 'draft',
tags: post.tags || '',
cluster: post.cluster || '',
source_url: post.source_url || ''
```

Begründung der Defaults: `article` ist der einzige Typ, der je publiziert wird;
`draft` ist der sichere Standard (nie versehentlich live). Falls die Spalten im
Sheet noch fehlen, liefern die Defaults korrekte Werte, ohne dass der Workflow
kaputtgeht.

Zusätzlich (optional, gleiche Freigabestufe):

```js
author: post.author || post.creator || 'Christopher Matt',
updatedAt: post.updatedAt || post.modified || ''
```

`author` ersetzt die aktuelle `Keymoji Team`-Fallback-Kette; der Wert muss zur
Autorin-Quelle `src/data/author.ts` passen.

### "Format Response1"

Keine Änderung nötig: Der Node gibt die Objects von `Clean Post Data` unverändert
als Array zurück. Neue Felder wandern automatisch mit.

### "Get Blog Posts"

Keine Änderung nötig: Der Google-Sheets-Node liest alle Spalten nach Namen.
`alwaysOutputData: true` und `continueOnFail: true` bleiben, damit ein leeres
oder blockiertes Sheet den Endpoint nicht abbricht.

### "Validate Blog Posts"

Keine Änderung nötig: Die Validierung prüft nur `title`/`content`/`link`.

## 4. Backend-Schaltung (geplant, nach den Spalten)

Sobald die Spalten existieren und befüllt werden, ersetzt das Backend die
Allowlist-Logik:

```js
// Aktuell (Paket A+B):
const PUBLISHED_SLUGS = [];
// → nur Slugs in der Liste passieren

// Zielbild:
// → nur Zeilen mit status === 'published' && type === 'article' passieren
```

Die bestehende Draft-/E-Mail-Filterung bleibt. Die Schaltung ist ein eigener
Schritt mit eigenem Testlauf (leere Allowlist bleibt bis dahin die harte
Sperre).

## 5. Freigabestufen

| Stufe | Änderung | Freigabe |
|---|---|---|
| 1 | Sheet-Spalten anlegen (manuell im UI oder per Sheets-API) | Christopher Matt |
| 2 | `Clean Post Data` um fünf Felder erweitern (n8n) | separates OK; keine MCP-Änderung an n8n ohne explizite Freigabe |
| 3 | Backend-Schaltung auf `status === 'published' && type === 'article'` | separates OK + Testlauf |

**Aktueller Stand: keine der Stufen umgesetzt.** Die Blog-Allowlist
(`PUBLISHED_SLUGS = []`) bleibt bis dahin die einzige Sperre. Der Blog bleibt
bewusst leer, bis der erste echte Artikel freigegeben ist.

## 6. Zusammenhang mit den anderen Paketen

- `docs/CONTENT-GUIDELINES.md` (Paket E): Regeln für Artikel, Freigabe vor
  Veröffentlichung, Tags und Cluster aus `src/data/blogCategories.ts`.
- `src/data/blogCategories.ts`: fixe Cluster- und Tag-Liste; die Sheet-Werte für
  `cluster` und `tags` müssen daraus stammen.
- `keymoji-backend/api/blog.js`: Kuratierungs-Filter (Allowlist, Paket A+B);
  Zielbild ist Abschnitt 4.