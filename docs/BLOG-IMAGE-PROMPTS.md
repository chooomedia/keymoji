# Blog-Bild-Prompts (Keymoji)

Stand: 21.12.2026. Dieses Dokument ist die Specs- und Prompt-Basis für Blog-Bilder
(Paket J der Blog-Neuaufstellung). Es ersetzt keine Bildprüfung: Jeder Prompt
erzeugt ein Entwurfsbild, das vor Veröffentlichung von Christopher Matt freigegeben
wird (siehe `docs/CONTENT-GUIDELINES.md`, Paket E).

## Ausgangslage (Bild-Inventur, 21.12.2026)

- 561 von 710 Einträgen in `/api/blog` haben gar kein Bild.
- Vorhandene Bilder sind fast alle fremd oder problematisch: 63× `blog.1password.com`,
  61× `blogger.googleusercontent.com`, 25× kaputte `images.ctfassets.net`-Hotlinks.
  Rechte an diesen Bildern sind ungeklärt; sie wurden mit dem Importbestand verworfen
  (`docs/blog-curation.csv`).
- Es gibt keine Bild-Pipeline im Build (kein Resize, kein WebP, keine srcset-Generierung).

Folge: Für jeden echten Artikel (und die vier Pillar-Seiten aus Paket C) werden
erst eigene Bilder erzeugt. Die Prompt-Objekte unten sind die Vorlage dafür.

## Teil 1: Best Practices (Google Search Central)

Alle Angaben gegen die aktuelle Doku geprüft am 21.12.2026. Quellen sind verlinkt;
nichts hier ist erfunden. Wo Google keine Zahl nennt, ist es ausgewiesen.

### Article-Bilder (Strukturdaten)

Quelle: [Article-Strukturdaten](https://developers.google.com/search/docs/appearance/structured-data/article)

- Mehrere hochauflösende Bilder empfehlen, mindestens **50.000 Pixel** (Breite × Höhe
  multipliziert). Google nennt hier keine Mindestbreite in Pixeln.
- Empfohlene Seitenverhältnisse: **16:9, 4:3, 1:1** (die Beispiel-Markup listet genau
  diese drei).
- Bild-URLs müssen crawlbar und indexierbar sein (URL Inspection Tool).
- Bilder müssen den markupten Inhalt repräsentieren, nicht Logos oder Bildunterschriften.
- Nur von Google Images unterstützte Formate verwenden.

### Google Images (allgemeine Bild-SEO)

Quelle: [Google Images-Doku](https://developers.google.com/search/docs/appearance/google-images)

- "Use a high resolution, if possible." Scharfe Bilder wirken in der Ergebnis-Vorschau
  besser als unscharfe.
- Extreme Seitenverhältnisse (zu schmal oder zu breit) vermeiden.
- Dateinamen: kurz und sprechend. Google nennt als Beispiel `my-new-black-kitten.jpg`
  besser als `IMG00023.JPG`; generische Namen wie `image1.jpg` vermeiden.
- Alt-Text ist das wichtigste Metadatum für Bilder. Kein Keyword-Stuffing (Spam-Risiko),
 barrierefrei nach W3-Guidelines formulieren.
- Bilder nahe am relevanten Text platzieren; Google leitet das Thema aus dem
  umgebenden Seiteninhalt ab (inkl. Bildunterschriften).
- Nur Bilder im `src`-Attribut von `<img>` (auch in `<picture>`) werden indexiert;
  CSS-Hintergrundbilder nicht. Unterstützte Formate: BMP, GIF, JPEG, PNG, WebP, SVG,
  AVIF. Bei Responsive Images immer ein Fallback-URL über `src` angeben.

### Large Image Previews

Quelle: [Robots-Meta-Tags](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)

- `<meta name="robots" content="max-image-preview:large">` setzt die größte erlaubte
  Vorschaugröße: "A larger image preview, up to the width of the viewport, may be shown."
- Gilt für alle Formen der Suchergebnisse (Web Search, Google Images, Discover,
  Assistant). Werte sind case-insensitive (`none`, `standard`, `large`).
- Ohne die Angabe zeigt Google möglicherweise nur eine Vorschau in Default-Größe.

### Mindestbreite 1200 px (Projekt-Standard, keine Google-Angabe)

Google nennt für Article-Bilder nur die 50K-Pixel-Grenze und die drei Seitenverhältnisse.
Die hier festgelegte Mindestbreite von **1200 px** ist ein Projekt-Standard abgeleitet
aus den OG-Plattform-Spezifikationen (Meta empfiehlt 1200×630, X 1200×675 für Large
Image Cards; Plattform-Doku vor Umsetzung gesondert prüfen, Stand 21.12.2026 nicht
gegen die jeweilige Plattform verifiziert). 16:9 bei 1200 px Breite ergibt 1200×675
und erfüllt damit auch Googles 50K-Pixel-Grenze mit Abstand.

### Formate und Optimierung (Projekt-Standard)

- Hauptformat **WebP**, JPEG-Fallback für ältere Browser (`<picture>` mit `src`-Fallback
  oder CDN-Auto-Format). Beide Formate werden von Google indexiert.
- Zielgröße unter dem Header/Blog-Hero: unter 200 KB komprimiert (Qualität 75-85 für
  Fotos, nahe verlustfrei für Illustrationen mit klaren Flächen).
- Explizite `width`/`height`-Attribute gegen Layout-Shift (CLS); Bilder unterhalb des
  ersten Viewports mit `loading="lazy"`.
- Kein Text im Bild außer kurzen Headlines, die das Bildmodell sauber setzt; alles
  andere als Overlay im HTML (Text-im-Bild ist für suchende Crawler unsichtbar und
  für KI-Modelle fehleranfällig).

## Teil 2: Keymoji-Bildstil

Abgestimmt auf `.agents/product-marketing-context.md` (Brand Voice) und
`tailwind.config.js`.

### Farbwelt (aus `tailwind.config.js`)

| Farbe | Wert | Nutzung im Bild |
|---|---|---|
| Aubergine | `#253852` (800), `#0e1e30` (900) | Dominante dunkle Fläche, Hintergrund, Konturen |
| Gelb | `#facc15` (400), `#eab308` (500) | Akzent: Emoji-Motive, Highlights, CTA-Flächen |
| Creme | `#fdfdfd` (100) | Helle Flächen, Negativraum |

Dunkel und hell müssen beide funktionieren: die Blog-Shells unterstützen Dark Mode.

### Stil

- Friendly, modern, security-aware aber not fear-mongering (Brand Voice): eher
  aufgeräumte Illustration als Bedrohungsszenario. Keymoji ist "a safer habit
  builder, not a scare campaign".
- Motive: Emoji-Piktogramme, Passwort-Felder, generative Muster, Schweizer Präzision
  (klare Geometrie, viel Negativraum). Flat oder semi-flat, weiches Licht, keine
  Hacking-/Matrix-Ästhetik, keine Vorhang-vs.-Banner-Klischees.
- Konsistenz über alle Artikel: gleiche Farbwelt, gleiche Illustrationssprache,
  identische Lichtführung. Grundlage dafür ist ein fester Stil-Block in jedem Prompt
  (siehe Teil 3, Feld `style`).

### Verboten (rechtlich und markenrechtlich)

- Keine echten Personen (Gesichter, Prominente, Mitarbeiter-Fotos ohne Freigabe).
- Keine Marken, Logos oder produktspezifischen UIs Dritter (1Password, Bitwarden,
  Hacker News, etc.).
- Keine urheberrechtlich geschützten Figuren (Disney, Marvel, Anime-Charaktere etc.).
- Keine Angstmotive: keine panic-Gesichter, keine "HACKED"-Overlays, keine zerbrochenen
  Bildschirme als Drohbild.
- Keine Textwände im Bild; kurze Headlines nur, wenn das Modell sie sauber setzt.

### Hinweis Emoji-Darstellung

KI-Bildmodelle setzen Unicode-Emoji schlecht bis gar nicht um. Prompts beschreiben
deshalb "emoji-like pictograms" (runde Gesichts-Piktogramme, simple Smileys als
Formensprache) statt konkreter Unicode-Zeichen.

## Teil 3: Prompt-Objekte

Schema pro Bild (vom Nutzer vorgegeben):

```json
{
  "slug": "<artikel-slug>",
  "title": "<artikel-titel>",
  "category": "<feste-kategorie>",
  "prompt": "<bildprompt>",
  "negative_prompt": "<was nicht im bild>",
  "style": "<stilblock>",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "<deskriptiver alt-text>",
  "file_name": "<basis-dateiname>"
}
```

- `category` stammt aus der festen Liste in `src/data/blogCategories.ts` (Paket C);
  keine Freitexte.
- `file_name` ist die Basis; die konkrete Datei hängt das Seitenverhältnis an
  (siehe Naming-Konvention unten).
- `alt_text` beschreibt das finale Bild. Nach der Generierung prüfen und ggf.
  anpassen, damit Alt-Text und Bild tatsächlich übereinstimmen.
- `prompt` folgt dem Muster Subject + Setting + Style + Lighting + Composition +
  Technical (siehe `marketing-skills:image`).

### Stil-Block (in jedem Objekt identisch)

```text
style: "clean modern flat illustration, deep aubergine (#253852) and warm yellow
(#facc15) palette on soft creme background, soft even lighting, generous negative
space, Swiss design precision, friendly and calm mood, no text, no logos, no real
people, no third-party brands"
```

### Pillar 1: Passwort-Sicherheit

```json
{
  "slug": "password-security",
  "title": "Password Security: Building Habits That Stick",
  "category": "password-security",
  "prompt": "A calm illustration of a strong password forming from simple geometric
shapes, a keypad with glowing keys morphing into a shield-like pattern, deep
aubergine background with warm yellow accents, soft even lighting, wide composition
with the motif centered and generous negative space on the right, clean modern flat
illustration, Swiss design precision, friendly and calm mood, no text, no logos, no
real people, no third-party brands",
  "negative_prompt": "text, letters, words, logos, brand names, real people, faces,
hackers, hooded figures, dark stormy imagery, warning symbols, skulls, horror
elements, blurry, low resolution, watermark",
  "style": "clean modern flat illustration, deep aubergine (#253852) and warm yellow (#facc15) palette on soft creme background, soft even lighting, generous negative space, Swiss design precision, friendly and calm mood, no text, no logos, no real people, no third-party brands",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "Illustration of a glowing password keypad transforming into a protective shield pattern in aubergine and yellow",
  "file_name": "password-security"
}
```

### Pillar 2: Emoji-Passwörter

```json
{
  "slug": "emoji-passwords",
  "title": "Emoji Passwords: Memorable Security",
  "category": "emoji-passwords",
  "prompt": "A row of round emoji-like pictograms (simple smiley faces, a sun, a
coffee cup, a moon) floating above a stylized password field, each pictogram casting
a soft glow, deep aubergine background, warm yellow highlights, playful but orderly
composition, soft even lighting, clean modern flat illustration, Swiss design
precision, friendly mood, no text, no logos, no real people, no third-party brands",
  "negative_prompt": "text, letters, words, logos, brand names, real people, faces,
actual unicode emoji glyphs, distorted faces, horror elements, blurry, low
resolution, watermark, cluttered composition",
  "style": "clean modern flat illustration, deep aubergine (#253852) and warm yellow (#facc15) palette on soft creme background, soft even lighting, generous negative space, Swiss design precision, friendly and calm mood, no text, no logos, no real people, no third-party brands",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "Illustration of emoji-like pictograms floating above a password field in aubergine and yellow tones",
  "file_name": "emoji-passwords"
}
```

### Pillar 3: Passkeys und 2FA

```json
{
  "slug": "passkeys-2fa",
  "title": "Passkeys and Two-Factor Authentication",
  "category": "passkeys-2fa",
  "prompt": "A stylized key shape made of smooth geometric segments dissolving into
a smartphone outline with a soft checkmark, suggesting passwordless sign-in, deep
aubergine background, warm yellow accent on the checkmark, calm reassuring mood,
soft even lighting, centered composition with negative space, clean modern flat
illustration, Swiss design precision, no text, no logos, no real people, no
third-party brands",
  "negative_prompt": "text, letters, words, logos, brand names, real people, faces,
physical metal keys with intricate teeth, security camera imagery, horror elements,
blurry, low resolution, watermark",
  "style": "clean modern flat illustration, deep aubergine (#253852) and warm yellow (#facc15) palette on soft creme background, soft even lighting, generous negative space, Swiss design precision, friendly and calm mood, no text, no logos, no real people, no third-party brands",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "Illustration of an abstract geometric key merging into a smartphone with a checkmark, symbolizing passkey sign-in",
  "file_name": "passkeys-2fa"
}
```

### Pillar 4: Datenlecks

```json
{
  "slug": "data-breaches",
  "title": "Data Breaches and Identity Protection",
  "category": "data-breaches",
  "prompt": "An ordered illustration of scattered data points and document shapes
being gathered back into a neat protected container with a soft seal, conveying
recovery and control rather than panic, deep aubergine background, warm yellow
highlights on the container, calm steady mood, soft even lighting, balanced
composition, clean modern flat illustration, Swiss design precision, no text, no
logos, no real people, no third-party brands",
  "negative_prompt": "text, letters, words, logos, brand names, real people, faces,
fire, explosion, panic imagery, broken glass, red alarm colors, horror elements,
blurry, low resolution, watermark",
  "style": "clean modern flat illustration, deep aubergine (#253852) and warm yellow (#facc15) palette on soft creme background, soft even lighting, generous negative space, Swiss design precision, friendly and calm mood, no text, no logos, no real people, no third-party brands",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "Illustration of scattered data shapes being gathered into a protected container with a seal, in aubergine and yellow",
  "file_name": "data-breaches"
}
```

### Vorlage für künftige Artikel

```json
{
  "slug": "<artikel-slug>",
  "title": "<artikel-titel>",
  "category": "<eine-feste-kategorie>",
  "prompt": "<Subject> + <Setting> + <Style-Block> + <Lighting> + <Composition> + <Technical>",
  "negative_prompt": "text, letters, words, logos, brand names, real people, faces, <subjekt-spezifische Ausschlüsse>, horror elements, blurry, low resolution, watermark",
  "style": "<stil-block-zeichen ob>",
  "aspect_ratios": ["16:9", "4:3", "1:1"],
  "min_width": 1200,
  "alt_text": "<was das finale Bild zeigt, deskriptiv, kein Keyword-Stuffing>",
  "file_name": "<artikel-slug>"
}
```

Regeln für neue Prompt-Objekte:
1. Eine visuelle Metapher pro Artikel, abgestimmt auf die Suchintention (keine
   generischen "Cybersecurity"-Bilder).
2. Kein Text im Bild; Headlines als HTML-Overlay.
3. Negative Prompts stehen auf der Negativliste (Part 2) plus subjektspezifische
   Ausschlüsse.
4. Alt-Text nach der Generierung an das finale Bild angleichen.

## Ablage, Benennung, Build-Anbindung

### Ablageort und Benennung

- Pfad: `public/images/blog/<slug>/` (webpack kopiert `public/` unverändert in den
  Build; keine Pipeline nötig, solange die Dateien fertig optimiert liefern werden).
- Dateinamen: `<slug>-<ratio>.<ext>`, z. B. `password-security-16x9.webp`,
  `password-security-4x3.webp`, `password-security-1x1.webp`; JPEG-Fallback jeweils
  als `.jpg`. Ratio-Suffix in Kleinbuchstaben, `x` statt `:` (URL-sicher).
- Mindestbreite 1200 px (siehe Teil 1); unter 200 KB komprimiert.

### Build-Anbindung (Spec; Umsetzung, sobald Bilder existieren)

1. **og:image / twitter:image** (`generate-blog-static.js`, Shell der Artikel-Seite):
   zeigen auf die 16:9-WebP-Datei des Artikels, absolut
   (`https://keymoji.wtf/images/blog/<slug>/<slug>-16x9.webp`). Fallback bleibt das
   bisherige `DEFAULT_IMAGE`, solange kein Bild existiert.
2. **BlogPosting-Schema** (`buildBlogPostingJsonLd`): `image` wird ein Array aus drei
   `ImageObject`-Einträgen (16:9, 4:3, 1:1) mit echten `width`/`height`-Maßen der
   erzeugten Dateien, nicht den bisher hartkodierten 1200×630.
3. **max-image-preview:large**: `<meta name="robots" content="index, follow,
   max-image-preview:large">` in den Artikel-Shells (`generate-blog-static.js`) und
   in `public/index.html` setzen. Einzelzeilige Änderung, kann jederzeit nachgezogen
   werden, sobald die ersten Bilder live sind (oder früher; der Meta-Tag schadet ohne
   Bilder nicht).
4. **Runtime-Ansicht** (`BlogPost.svelte` / `BlogGrid.svelte`): Hero-Bild mit
   `width`/`height`-Attributen und dem Alt-Text aus dem Prompt-Objekt; Below-the-fold
   mit `loading="lazy"`.
5. **Pillar-Seiten** (Paket C): das jeweilige Bild des Clusters als Hero der
   Pillar-Seite, dieselben Regeln.

### Erzeugungs-Workflows (Kurzreferenz)

Modellwahl und Details siehe `marketing-skills:image` (Skill). Kurzfassung für dieses
Projekt: flache Illustration mit klaren Flächen und begrenzter Palette eignet sich für
Flux oder Gemini image; wenn kurze Headlines doch gewünscht sind, Ideogram oder Gemini
image mit Text-Rendering. Ohne API-Key-Setup in diesem Repo: Bilder entstehen
außerhalb (z. B. Gemini-UI) und werden als fertige WebP/JPEG-Dateien nach
`public/images/blog/<slug>/` gelegt; committed werden nur die finalen Dateien.