# Keymoji TODO nach Audit November 2026

Stand: 31. Dezember 2026. Vorheriger Stand: 15. Dezember 2026 (nachgezogen bis 22.12.2026).

Reihenfolge: zuerst die manuellen Dashboard-Aufgaben, die den Betrieb absichern, dann die Code-Aufgaben von oben nach unten. Jede Code-Aufgabe bekommt einen eigenen Branch, wird einzeln gebaut, geprüft und mit einer englischen Conventional-Commit-Message committet. Push, Deploy und Änderungen auf dem Live-Server brauchen eine ausdrückliche Freigabe pro Schritt.

Legende: Aufwand S, M, L. `[x]` erledigt, `[ ]` offen. Verantwortlich: CM für manuelle Schritte, Claude für Code.

Regeln für Code-Aufgaben:

- Nur die eigenen Dateien stagen, nie `git add -A`.
- Die vorbestehenden uncommitteten Änderungen bleiben unberührt.
- Vor neuem Code die Codebase nach Bestehendem durchsuchen und wiederverwenden.
- Nach jeder Aufgabe: `npm run build`, `npx tsc --noEmit`, `git diff --stat`, kurzer Bericht, auf OK warten.
- Keine Secrets lesen, loggen oder committen. Live-Server nur lesend.

## 1. Manuelle Dashboard-Aufgaben (CM)

### NameSilo

- [x] **M01 Domain verlängern und Auto-Renew aktivieren**
  - RDAP am 23.11.2026: Ablauf `2027-11-22T23:55:45Z`, Status `client transfer prohibited`, `auto renew period`.
  - Akzeptanz erfüllt: Ablauf liegt nach 2027-11-22.
- [ ] **M02 Verlängerung bezahlt oder belastet bestätigen**
  - In NameSilo die Rechnung oder Belastung für 2026/2027 prüfen.
  - Akzeptanz: Beleg sichtbar, Auto-Renew aktiv.
- [x] **M03 DNSSEC-DS veröffentlichen**
  - `dig +short DS keymoji.wtf` liefert `2371 13 2 356424D5...D81865CD`.
  - Offen bleibt, ob ein validierender Resolver das `ad`-Flag setzt.
- [x] **M04 CAA-Record setzen**
  - In Cloudflare DNS: `keymoji.wtf CAA 0 issue "letsencrypt.org"`.
  - Danach prüfen, ob Cloudflare eigene CAs ergänzt.
  - Akzeptanz: `dig +short CAA keymoji.wtf` zeigt den Record, Zertifikatsausstellung funktioniert weiter.
  - Stand 15.12.2026: erledigt, bei der Cloudflare-Verifizierung am 01.12.2026 bestätigt.
- [ ] **M05 Kontoadresse und 2FA**
  - Kontaktadresse bei NameSilo auf `christopher@keymoji.com` ändern, sobald der Zugang besteht.
  - 2FA und Domain Lock bleiben aktiv.
  - Akzeptanz: Kontaktadresse geändert, 2FA aktiv, Lock aktiv.
- [ ] **M06 Nameserver-Änderung dokumentieren**
  - Festhalten, wer am 23.11.2026 um 05:20:03Z auf Cloudflare umgestellt hat.
  - Akzeptanz: Eintrag im Runbook oder in den Projektnotizen.
- [ ] **M07 Entscheidung zu 🔑moji.ws**
  - Die Domain `xn--moji-pb73c.ws` ist laut WS Support seit 22.10.2026 gelöscht und frei registrierbar.
  - Entscheiden, ob neu registriert wird. Ohne Neuregistrierung bleibt `christopher@keymoji.com` der Kontaktweg.
  - Akzeptanz: Entscheidung dokumentiert.

### Cloudflare

- [ ] **M08 DNS-Records prüfen**
  - `@` und `www` proxied auf `85.13.165.159`, `its` DNS only auf Vercel, MX, SPF, DMARC und die beiden TXT-Verifikationen vorhanden.
  - Akzeptanz: Zone vollständig, `dig` und Live-Check stimmen überein.
- [x] **M09 SSL/TLS-Modus**
  - Full (strict), Always Use HTTPS, Minimum TLS 1.2.
  - Akzeptanz: Dashboard-Werte gesetzt, Origin-Zertifikat bleibt gültig.
  - Stand 15.12.2026: erledigt, bei der Cloudflare-Verifizierung am 01.12.2026 bestätigt. TLS 1.1 wird abgelehnt.
- [x] **M10 HSTS**
  - `max-age=31536000; includeSubDomains`.
  - Preload nur nach ausdrücklicher Entscheidung.
  - Akzeptanz: `curl -sSI https://keymoji.wtf/en/` zeigt `strict-transport-security`.
  - Stand 15.12.2026: erledigt. `max-age=15552000` (6 Monate) ist bewusst gewählt, kein Preload. Der Live-Header liefert `max-age=15552000; includeSubDomains`.
- [ ] **M11 WAF-Regel**
  - Blockt `.map`, `.git*`, `.env*`, `.ftp-deploy-sync-state.json` und `logs` am Edge.
  - Ausdruck so fassen, dass normale Assets nicht blockiert werden.
  - Akzeptanz: `curl` liefert 403 für diese Pfade, Site und Assets weiter 200.
- [ ] **M12 Turnstile**
  - Site-Key und Secret erzeugen, Hostnames `keymoji.wtf` und `www.keymoji.wtf` eintragen.
  - Akzeptanz: Keys liegen bereit, Secret nur in Vercel.
- [ ] **M13 Cache-Regeln**
  - HTML nicht lange cachen, Assets mit Hash lange cachen.
  - Akzeptanz: `cf-cache-status` passt zur Dateiart.
- [x] **M14 `www` auf Apex**
  - Redirect Rule von `www.keymoji.wtf` auf `keymoji.wtf`.
  - Akzeptanz: `https://www.keymoji.wtf/` landet auf `https://keymoji.wtf/`.
  - Stand 15.12.2026: erledigt. `https://www.keymoji.wtf/` liefert 301 auf `https://keymoji.wtf/`. Damit ist der Code-Teil von T19 (`www`-Redirect) gegenstandslos, in T19 bleibt nur `.nvmrc`.

### KAS

- [ ] **M15 Webspace-Zuordnung**
  - `/www/htdocs/w01f8f03/keymoji` ist die Domainwurzel.
  - Akzeptanz: Pfad bestätigt.
- [ ] **M16 Origin-Zertifikat**
  - Let's Encrypt für `keymoji.wtf` und `www.keymoji.wtf`, Ablauf überwacht.
  - Akzeptanz: Zertifikat gültig, Ablauf dokumentiert.
- [ ] **M17 Direkt-IP-Test nach Deploy**
  - `curl --resolve keymoji.wtf:443:85.13.165.159` liefert die Site, gesperrte Pfade liefern 403.
  - Akzeptanz: Test protokolliert.

### Vercel

- [x] **M18 `SESSION_SECRET`**
  - Mindestens 32 Byte, nicht im Repo. Ohne Secret antwortet der Login mit 503, also fail-closed.
  - Akzeptanz: Variable gesetzt, Login funktioniert.
- [ ] **M19 `TURNSTILE_SECRET_KEY`**
  - Nur serverseitig.
  - Akzeptanz: Variable gesetzt, Prüfung greift.
- [ ] **M20 `VITE_TURNSTILE_SITE_KEY`**
  - Als öffentliche Build-Variable im Frontend-Build.
  - Akzeptanz: Widget lädt im Build.
- [x] **M21 `its.keymoji.wtf` und CORS**
  - Projekt-Domain zugeordnet, CORS exakt auf `https://keymoji.wtf` und `https://www.keymoji.wtf`.
  - Akzeptanz: Preflight erlaubt nur diese Origins.

### Betrieb

- [ ] **M22 Domain beobachten**
  - Nach der Grace Period RDAP erneut prüfen, dass der Status nicht `pending delete` ist.
  - Akzeptanz: Status `ok` oder `client transfer prohibited`, Ablauf 2027.

## 2. Code-Aufgaben (Claude)

### Erledigt

- [x] **T03 API-Keys nicht mehr synchronisieren** (Frontend `fca8914`, Backend `cc542c6`)
  - `stripSecretsForSync` in `src/utils/settingsValidation.ts:275`, Aufruf in `src/stores/userSettingsStore.js:1350`.
  - `stripSecretsFromMetadata` in `keymoji-backend/utils/metadataCleaner.js:107`.
  - Offen: alte Keys in bestehenden Sheet-Zeilen rotieren.
- [x] **T04 Blog-HTML sanitizen** (Frontend `9fb44b4`)
  - DOMPurify in `src/components/Features/BlogPost.svelte`, Ausgabe über `{@html sanitizedContent}`.
  - Offen: Testpost mit `<img src=x onerror=alert(1)>` verifizieren.
- [x] **T05 Session-Token auf den Vercel-Pfaden** (Frontend `7ac5283`, Backend `c389917`)
  - `src/utils/sessionToken.ts`, `keymoji-backend/utils/sessionToken.js`, 401/403 in `account.js` und `account/update.js`.
  - Offen: Tests, Neuen-Konto-Flow (T22), Token-Hygiene (T23).
- [x] **Schritt C: Session-Erzwingung, Enumeration schließen, veraltete Webhook-URLs entfernen** (Frontend PR #18 `fcc2d91`, Backend PR #3 `c99a2d0`, 30.11.2026)
  - C1: Sieben neue Enforce-Tests in `tests/accountActions.test.js`, `npm test` 54/54 grün.
  - C2: Vorab-Check vor dem OTP entfernt, neutrale Verifikations-Überschrift, 401 führt über `keymoji:session-expired` zur Login-Ansicht, veraltete n8n-Getter aus `src/config/api.js` entfernt. Live-Bundle enthält keine Konto-Pfade mehr.
  - C3: Preview-Deployment `keymoji-b0c62nzc0-chris-projects-018d256d.vercel.app`. Matrix ohne Token: check, get, create und beide Update-Pfade 401 `SESSION_REQUIRED`, Preflight 204.
  - C4: `SESSION_ENFORCEMENT=enforce` liegt als zwei `sensitive` Einträge für Preview und Production vor, angelegt am 30.11.2026 um 16:26 UTC. Production-Deployment `keymoji-gpp0bm8gg-chris-projects-018d256d.vercel.app`, READY. `check` ohne Token gegen `its.keymoji.wtf` liefert 401 `SESSION_REQUIRED`. Production-Test von CM grün, Erzwingung bleibt aktiv.
  - Offen aus dem C-Plan: Upstash für persistente Limits, OTP-Versuchslimit (T07), OTP-Hash im Sheet (T27), Rotation des n8n-Header-Secrets (T28).
- [x] **Metadata-Normalisierung an der API-Grenze** (Backend PR #5 `9adcd7d`, Frontend PR #19 `69bb533`, 01.12.2026)
  - Backend `normalizeMetadata` in `keymoji-backend/utils/metadataCleaner.js`, verwendet in `api/account.js` und `api/account/update.js` vor jedem Spread.
  - Frontend `normalizeMetadata` in `src/utils/metadataCleaner.ts`, verwendet in `prepareMetadataForAPI` und an den Spread- und Storage-Stellen in `accountStore.js`, `userSettingsStore.js`, `dailyUsageStore.js`, `appStores.ts` und `config/storage.js`.
  - JSON-Strings aus n8n und Sheets werden bis zu zweimal geparst. Objekte mit numerischen Zeichen-Keys werden zusammengesetzt und erneut geparst. Nicht parsebare Werte ergeben `{}` plus Warnung.
  - Production-Prüfung nach beiden Deploys: Preflight 204, `POST /api/account/update` ohne Token 401 `SESSION_REQUIRED`.

### Critical

- [x] **T22 Neuen-Konto-Flow absichern** (Frontend PR #17 `df39aa4`, Backend PR #2 `18ee38a`)
  - `src/stores/accountStore.js:264` (`CHECK_EXISTS`) und `:629` (`SECURE_CREATE`) laufen nicht mehr direkt aus dem Browser zu n8n.
  - `:645` schreibt kein Tokenmaterial mehr nach `metadata.token`.
  - `:638` legt keine `userId` mehr an, die vom Token abweicht. Der Token wird erst nach dem Anlegen mit der finalen `userId` ausgestellt.
  - `:2159` `getAccount` funktioniert mit gültigem Token auch ohne mitgesendete E-Mail.
  - Akzeptanz: keine direkten n8n-Aufrufe für diese Schritte, kein Token in Sheets oder Logs, Kontoanlage und Login funktionieren end-to-end.
  - Aufwand: M.
- [ ] **T23 Auth-Tests und Token-Hygiene** (Branch `sec/session-auth`)
  - Teilweise erledigt (Stand 15.12.2026): Tests laufen lokal und sind grün, ein Backend-CI-Lauf fehlt.
  - Tests für: kein Token 401, falsche `userId` 403, falsche E-Mail 403, abgelaufenes Token 401, manipuliertes Token 401, gültiges Token 200.
  - Zusätzlich prüfen, dass keine Tokens oder E-Mails geloggt werden.
  - Stand 30.11.2026: `npm test` 54/54 grün, sieben Enforce-Tests aus C1.
  - Stand 01.12.2026: `npm test` 79/79 grün nach dem Merge der OTP-Limits (Backend PR #4). Ein Backend-CI-Lauf fehlt weiterhin, deshalb bleibt der CI-Teil der Akzeptanz offen.
  - Akzeptanz: Tests laufen lokal und in CI, alle Fälle grün.
  - Aufwand: M.
- [ ] **T06 `/api/story` absichern** (Backend, Branch `sec/story-proxy`)
  - CORS auf exakte Origins (`keymoji-backend/api/story.js:40-44`), das `localhost`-Wildcard entfällt.
  - Turnstile-Prüfung vor dem n8n-Aufruf, `model`, `max_tokens` und `temperature` in `:64` validieren.
  - Rate-Limit strenger, persistent oder pro Instanz plus Turnstile.
  - Akzeptanz: fremde Origin ohne gültiges Turnstile wird abgelehnt, eigener Client funktioniert, kein n8n-Aufruf vor erfolgreicher Prüfung.
  - Aufwand: M.
- [x] **T07 OTP-Verify begrenzen** (Backend PR #4 `991d1f6`, 01.12.2026)
  - Zähler pro E-Mail und IP, Sperre nach mehreren Fehlversuchen.
  - Send: 3 pro 10 Minuten je E-Mail, 10 pro 10 Minuten je IP. Verify: 5 pro 15 Minuten je E-Mail, 30 pro 15 Minuten je IP. Antwort 429 mit `Retry-After`.
  - Persistenter Limiter über Upstash mit In-Memory-Fallback, Fallback wird einmal je Instanz geloggt.
  - `TEST_MODE` ist in Produktion hart aus: `isTestModeAllowed()` in `utils/sessionMode.js` prüft `VERCEL_ENV !== 'production'`, Test in `tests/otpLimits.test.js:215`.
  - Akzeptanz erfüllt: Fünf Fehlversuche sperren weitere Versuche für das Zeitfenster.

### High

- [x] **T08 Deploy über TLS** (Branch `chore/deploy-ftps`)
  - `protocol: ftps` und `port: 21` in `build.yml` und `deploy.yml`, FTPS vorher in KAS prüfen.
  - Fallback SFTP oder rsync dokumentieren.
  - Akzeptanz: Workflow-Log zeigt TLS, Deploy erfolgreich.
  - Aufwand: S.
- [x] **T09 Öffentliche Dateien sperren** (Branch `sec/live-exposure`)
  - `.htaccess` sperrt `.ftp-deploy-sync-state.json`, `*.map`, `.git*`, `.env*` und `logs` mit 403.
  - Cloudflare-WAF-Regel M11 als zweite Schicht.
  - Alte Maps und Sync-State im Webroot erst nach Freigabe löschen.
  - Akzeptanz: diese Pfade liefern 403 am Edge und am Origin, Site und Assets weiter 200.
  - Stand 15.12.2026: erledigt. Die geteilte `.htaccess` (`deploy/htaccess.conf`) sperrt die Pfade, geprüft am 29.11.2026. Die Cloudflare-WAF-Regel M11 bleibt optional, der Origin sperrt bereits.
  - Aufwand: S.
- [x] **T10 HSTS, CSP und Header** (erledigt 29.12.2026, verifiziert 31.12.2026)
  - HSTS in Cloudflare (M10), CSP läuft als `Content-Security-Policy` (Enforce) in `deploy/htaccess.conf:72` inkl. `challenges.cloudflare.com` für Turnstile und gequoteten Inline-Hashes (`scripts/inject-csp-hashes.js`).
  - `X-XSS-Protection` entfernt; `Cache-Control: no-transform` auf HTML aktiv.
  - Aufwand: M.
- [x] **T11 Sourcemaps aus Produktion** (verifiziert 31.12.2026)
  - `.htaccess` sperrt `*.map` mit 403; Live-Webroot-Prüfung auf `kmoji` am 31.12.2026 bestätigt **0 `.map`-Dateien** unter `static/js` und `static/css`.
  - Aufwand: S.
- [x] **T12 VITE-Token und Env-Doku bereinigen** (verifiziert am 26.12.2026)
  - `webpack/utils/environment.js` blockt `VITE_N8N_APERTUS_TOKEN`, `N8N_APERTUS_TOKEN`, `VITE_N8N_URL` und `N8N_URL` aktiv über `CLIENT_DENYLIST`; `storyModeAI.ts` nutzt `VITE_API_URL` bzw. `https://its.keymoji.wtf/api`; `docs/ENVIRONMENT_VARIABLES.md` dokumentiert den Server-Proxy.
  - Aufwand: S.
- [x] **T13 `.gitmodules` anlegen** (Branch `chore/submodule`)
  - URL und Pfad für `keymoji-backend`, aktuellen Commit prüfen.
  - Akzeptanz: `git submodule status` funktioniert in frischem Klon.
  - Stand 15.12.2026: erledigt. `.gitmodules` verweist auf `https://github.com/chooomedia/keymoji-backend.git`, Commit `1a342d2`. Der Gitlink wurde am 15.12.2026 per PR #33 auf Backend-`origin/master` (`163197a`) gesetzt.
  - Aufwand: S.

### Medium und Low

- [x] **T14 CI blockierend machen** (Branch `ci/quality-gates`)
  - `main` in `tests.yml` aufnehmen, `continue-on-error` entfernen, Lint-Script ergänzen, `npm audit --omit=dev` als Gate, `gitleaks` einbinden.
  - Akzeptanz: Fehlerhafter PR wird rot.
  - Stand 15.12.2026: erledigt. PR #29 hat TypeScript- und Audit-Gate auf `main` aktiviert. Das GitHub-Ruleset `main-production-protection` erzwingt die Checks `Build Production`, `TypeScript Check` und `Security Audit`. Details in `OPS-PLAN.md`.
  - Aufwand: M.
- [ ] **T15 Dependencies aktualisieren** (Branch `chore/deps`)
  - `npm audit fix` für Dev-Abhängigkeiten, Svelte 5 separat als `chore/svelte5`.
  - Akzeptanz: Produktions-Audit ohne High und Critical, Build und Tests grün.
  - Aufwand: M bis L.
- [x] **T16 Extension-Rechte einschränken** (v0.2.0, 26.12.2026)
  - `web_accessible_resources` komplett entfernt (SVG-Logo inline im geschlossenen Shadow DOM); `activeTab` für Hostname-only-Vorgaben im Popup ergänzt; Firefox `data_collection_permissions.required: ["none"]` beibehalten; Store-Review-Begründung in `docs/EXTENSION_PUBLISHING.md` aktualisiert.
  - Aufwand: M.
- [x] **T17 Logs reduzieren** (erledigt 31.12.2026, `chore/log-hygiene-t17`)
  - Env-URLs nur noch in Development (`src/config/api.js`, inkl. Entfernung des falschen Prod-`VITE_N8N_URL`-Fehlers); Prompt-, Header- und Antworttext-Logs in `src/utils/storyModeAI.ts` über `devLog`/`devWarn` gekapselt.
  - Aufwand: S.
- [ ] **T18 Kontaktformular begrenzen** (Backend und Frontend, Branch `sec/contact-rate-limit`)
  - Rate-Limit pro IP, Turnstile in `src/routes/ContactForm.svelte:170` und `keymoji-backend/api/contact.js:119`.
  - Fehlermeldung ohne interne Details. Der vorhandene Honeypot bleibt.
  - Akzeptanz: Mehr als fünf Anfragen pro Minute liefern 429, fehlendes Turnstile 403.
  - Aufwand: S.
- [x] **T19 `www` auf Apex und `.nvmrc`** (26.12.2026)
  - `www` per 301 auf Apex (M14 live auf Cloudflare); `.nvmrc` auf Node `20` gepinnt (passend zu `.github/workflows/tests.yml`).
  - 29.12.2026: `.nvmrc` auf Node `24` (Active LTS bis 30.04.2028); alle Workflows lesen die Version per `node-version-file: '.nvmrc'`.
  - Aufwand: S.

### Aus der Live-Analyse vom 24.11.2026 (noch nicht umsetzen)

- [x] **T24 Doppelten Primary-Meta-Tags-Block beheben**
  - Live-HTML enthält `<!-- Primary Meta Tags -->` dreimal (105 von 112 Seiten), der Nachbau aus `e76d377` zweimal, Soll ist einmal.
  - Ursache in Build und Workflow suchen, vermutlich `scripts/generate-static-routes.js` und `scripts/prerender-meta.js` zusammen.
  - Akzeptanz: jede HTML-Seite enthält den Block genau einmal, Metadaten bleiben vollständig.
  - Stand 15.12.2026: erledigt. PR #30 erzeugt statische Seiten aus einer einzigen Vorlage und entfernt den `append-only meta prerender`-Schritt. Der Live-Check am 15.12.2026 zeigt keinen doppelten Block mehr, genau ein `meta name="description"`.
  - Aufwand: S.
- [x] **T25 Alte Chunks gegen das Build-Manifest aufräumen** (erledigt 31.12.2026)
  - Abgleich auf `kmoji` direkt gegen Live-`runtime.6d5c6619.js`, `index.html` und `sw.js`: **113 verwaiste Alt-Chunks** (`97` JS + `16` CSS = `9,47 MB`) per `mv` (kein `rm`) nach `/www/htdocs/w01f8f03/keymoji-archive-t25-2026-12-31/static/{js,css}` archiviert; Webroot `/static` jetzt `2,2 MB` (`73` aktive Dateien), alle Live-Seiten, 18/18 Entry-Assets und Lazy-Chunks `200 OK`.
  - Aufwand: S.
- [x] **T26 Rollout-Reihenfolge Frontend vor Backend-Token-Pflicht**
  - Erst das Frontend mit Session-Token ausliefern (`3a11c77`, PR #17), dann im Backend 401/403 erzwingen (C4, Deployment `gpp0bm8gg`).
  - Sonst brechen Clients, die noch ohne Token anfragen.
  - Akzeptanz erfüllt: Frontend PR #18 gemergt am 30.11.2026 um 15:33 UTC, Deploy danach, Production-Erzwingung um 16:26 UTC. Reihenfolge hier und im Übergabedokument dokumentiert.
  - Aufwand: S.
- [x] **T27 OTP-Codes im Sheet hashen statt im Klartext speichern**
  - Der n8n-Workflow legt den OTP-Code derzeit im Klartext in der Sheet-Zeile ab, bestätigt beim Preview-Test vom 24.11.2026.
  - Umstellen auf einen Hash mit Salt, Prüfung im Workflow vergleicht nur den Hash, kein Klartext mehr in Sheets oder Logs.
  - Teil von Schritt C, Umsetzung im n8n-Workflow, nicht im Backend-Code.
  - Stand 15.12.2026: erledigt. Der n8n-Workflow speichert seit 02.12.2026 nur noch `codeHash` und `otp_attempts`, Sperre nach fünf Fehlversuchen. Umgesetzt und geprüft per n8n-MCP. Backend-seitig ergänzt durch das HMAC-SHA256-Modul (Backend PR #6, `39729d6` und `2f24bf0`) und die Plaintext-Entfernung (PR #7, `d7745b8`). `OTP_HASH_PEPPER` liegt in Vercel Production.
  - Akzeptanz: Sheet enthält nur noch Hashwerte, Login mit gültigem Code funktioniert, abgelaufene Codes bleiben ungültig.
  - Aufwand: S.
- [ ] **T28 Account-Anlage nur über `/api/account`, n8n-Secret ausschließlich serverseitig**
  - Teilweise erledigt (Stand 15.12.2026): Der Codeteil ist erledigt, der Browser ruft n8n nicht mehr direkt auf. Offen ist die Rotation des n8n-Header-Secrets.
  - Befund: Der Browser ruft n8n für die Konto-Anlage direkt auf. `src/stores/accountStore.js:618-639` sendet an `WEBHOOKS.ACCOUNT.SECURE_CREATE`, das über `buildN8NUrl('/xn--moji-pb73c-account')` aus `src/config/api.js:219-221` auf den n8n-Host zeigt. Mitgeschickt werden nur `Content-Type` und `X-Requested-With` (Zeilen 620-623), kein Auth-Header.
  - Der eingecheckte Workflow verlangt auf denselben Webhooks `headerAuth` mit der Credential `Keymoji Webhook Secret`, Beispiele in `n8n-workflows/000-complete-workflow.json:282`, `:485`, `:1068`. Serverseitig setzt `keymoji-backend/utils/n8n.js:4,69,77` den Header `x-webhook-secret` aus `N8N_WEBHOOK_SECRET`.
  - Live-Bundle-Prüfung am 25.11.2026, 22 JS-Dateien von `https://keymoji.wtf/en/`: Der Header-Name `x-webhook-secret` kommt nicht vor, ebenso keine Variable mit `webhook_secret`. Der Pfad `xn--moji-pb73c-account` ist im Bundle enthalten, der direkte n8n-Aufruf ist also ausgeliefert. Der Header-Wert steht nicht im Bundle.
  - Ziel für Schritt B und C: Konto-Anlage und alle Account-Schreibvorgänge ausschließlich über `/api/account` und `/api/account/update`, n8n-Secret nur noch serverseitig in Vercel. Danach das n8n-Header-Secret rotieren.
  - Stand 30.11.2026: Codeteil erledigt. Der Browser ruft Konto-Check und Konto-Anlage nicht mehr direkt auf, das n8n-Secret bleibt serverseitig. Offen ist die Rotation des Header-Secrets.
  - Akzeptanz: kein Aufruf von `its.keymoji.wtf` oder n8n aus dem Browser ohne Server-Proxy, kein n8n-Secret im Bundle, Secret rotiert, Login und Konto-Anlage funktionieren.
  - Aufwand: M.

### Setup und Abschluss

- [ ] **T20 Tooling** (Branch `chore/claude-setup`)
  - Teilweise erledigt (Stand 15.12.2026): `.claude/settings.json` blockiert `.env`-Reads und gefährliche SSH-Befehle, der PreToolUse-Hook `guard-bash.mjs` läuft. Graphify steht noch aus.
  - Ponytail ist installiert. Graphify-Projektinstallation, Graph bauen, `graphify-out/` in `.gitignore`.
  - `CLAUDE.md`, `.claude/settings.json`, `.claude/hooks/guard-bash.mjs` und `.claude/commands/security-review.md` prüfen.
  - Akzeptanz: `/graphify .` erzeugt einen Graphen, Settings blockieren `.env`-Reads und gefährliche SSH-Befehle.
  - Aufwand: S.
- [ ] **T21 Abschluss-Review** (Branch `docs/audit-final`)
  - `/security-review` erneut ausführen, Ergebnis in `AUDIT-2026-11.md` nachtragen, TODO aktualisieren.
  - Akzeptanz: Review-Lauf dokumentiert, offene Punkte begründet.
  - Aufwand: S.

## Freigaben, die vorher einzuholen sind

- Push eines Branches oder PR.
- Jeder Deploy und jede GitHub-Action-Ausführung.
- Jede schreibende Aktion auf dem Live-Server, insbesondere `rm` für alte Maps und Sync-State.
- Jede Änderung an DNS, Registrar, Cloudflare-Zone oder Mail.
- Rotation von FTP-Zugangsdaten und n8n-Tokens.

## Bekannte Abhängigkeiten

- T22 und T23 hängen an T05. Erst den Neuen-Konto-Flow reparieren und testen, dann deployen.
- T06 und T07 teilen sich die Turnstile-Infrastruktur mit T18. `keymoji-backend/utils/turnstile.js` einmal bauen und dreimal nutzen.
- T09 und T11 hängen an T08, weil beide den Deploy-Weg betreffen.
- T10 braucht M10 und M12, weil HSTS am Edge liegt und die CSP Turnstile erlauben muss.
- M14 kann T19 ersetzen. Dann bleibt in T19 nur `.nvmrc`.

## Stand 22.12.2026: neue und geänderte Aufgaben

Roadmap-Position: A, B, 1b und L sind erledigt und live. In Arbeit ist die Loader-Komponente (Mockup-Abnahme offen). Danach Typography, Rest von C, D1 bis D6, späteres Performance-Paket für LCP auf der Startseite.

### Code

- [x] **L1 Loader-Komponente (Phase 3)**
  - `LoadingScreen.svelte` als einziger Loading-Screen: SSR zur Build-Zeit, Injection in alle Producer, Fakten aus `src/data/seoMeta.json` in die Komponente, ein Shared-Ready-Store, Routing-Cleanup in `LanguageRouter.svelte`, `preload-screen.js` entfernen.
  - Erledigt: PR #67 (Merge `4589d0b`) brachte eine Full-width-Regression (ungescopetes Critical CSS); Revert PR #68 (`4bc8721`), Fix-forward PR #69 (Merge `456e813`), live verifiziert. Details: Incident-Abschnitt unten.
- [x] **L2 `src/utils/timestamp.js`_build-Artefakt_** (29.12.2026)
  - Wird von `scripts/update-timestamp.js` bei jedem Build geschrieben und eingecheckt. Auf Build-Zeit-Injection ohne Repo-Datei umstellen.
  - Erledigt: `__KEYMOJI_BUILD_TIME__` per DefinePlugin (`webpack/utils/plugins.js#buildTimeDefinitions`), `scripts/update-timestamp.js` und `prebuild` entfernt.
  - Befund dabei: Der Prod-Build bindet `plugins.build` nicht ein, `process.env.*`/`import.meta.env.*` sind im Prod-Bundle nicht definiert. Offen, eigener PR.
- [x] **L3 Vorbestehende Typecheck-Fehler abbauen** (verifiziert 31.12.2026)
  - `npm run typecheck` liefert **0 Diagnostics** bei Baseline `0` (und blockiert im Ruleset `main-production-protection`).
- [ ] **L4 Webpack-Cache-Flakiness**
  - "PostCSS received undefined instead of CSS string" bei warmem Cache; Workaround `rm -rf node_modules/.cache`. Ursache im Cache-Config oder Plugin-Pfad klären.

### Security (D4-Vorbereitung, kein Fix-Code bisher)

- [x] **S1 CSP-Hashes quoten** (erledigt in PR #67, nach Revert erneut in PR #69; Browser-Test `scripts/lib/csp-browser.test.js` pinnt die Policy)
  - `scripts/inject-csp-hashes.js` hängt `sha256-...` unquotiert an `script-src`; Browser verwerfen den Token als invalid source, das theme-boot-Inline-Skript läuft faktisch unverdeckt. Hashes als `'sha256-...'` injecten und `scripts/lib/csp-inline-hash.test.js` anpassen. Beleg: Konsolen-Meldung der Live-Seite, `docs/audit/IST-STAND-2026-12-22.md` Abschnitt 5.1.
- [ ] **S2 Cloudflare-Injektions-Skript**
  - Live-Zeile 175: Inline-Skript mit `window.__CF$cv$params`, nach dem Build injiziert, nicht hashbar. Entscheidung: Cloudflare-Injection im Dashboard abschalten oder dokumentierte Ausnahme.
- [x] **S3 `font-src` in der CSP** (26.12.2026)
  - `font-src 'self' https://cdn.jsdelivr.net` in `deploy/htaccess.conf` ergänzt und durch Unit-Test in `scripts/lib/csp-inline-hash.test.js` abgesichert.
- [x] **S4 Permissions-Policy begrenzen** (verifiziert 31.12.2026)
  - `deploy/htaccess.conf:77` setzt bereits `Header set Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=()"` (ohne unbestätigte/deprecated Features).

### Extern (CM)

- [x] GitHub-Token-Rechte: Contents und Pull requests write (verifiziert 31.12.2026: `keymoji-content-pipeline` und `keymoji-weekly-digest` aktiv).
- [x] Search-Console-Sitemap / Bing & IndexNow für neue Artikel (verifiziert 31.12.2026: `indexnow.yml` erfolgreich für alle 108 Sitemap-URLs).
- [x] Turnstile-Keys bereitgestellt (`TURNSTILE_MODE=enforce` im Backend aktiv).
- [ ] Upstash-Konto für globale Rate-Limits verbinden (Fallback In-Memory aktiv).
- [x] GitHub-Secrets `WEBHOOK_BASE` und `WEBHOOK_TEST_BASE` gelöscht (verifiziert 31.12.2026 via `gh secret list`: nur `HOST`, `PASSWORD`, `USERNAME`, `VITE_API_URL` aktiv).
- [x] SE-Ranking-MCP für P10 eingerichtet (verifiziert 31.12.2026: Projekt `13365740`, 5 Suchmaschinen, 5 Wettbewerber, 36 Keywords aktiv).

---

## Incident 23.12.2026: Full-width-UI durch PR #67 (Revert + Fix-forward)

**Symptom:** Seit Merge `4589d0b` (PR #67, Loader-Komponente) rendert die Live-UI full-width (u. a. `/account`, Header-Nav): `md:max-w-*`/`md:w-*`-Grenzen griffen nicht mehr.

**Ursache (verifiziert, Code + Live-HTML):** `extractCriticalCss()` in `scripts/lib/loader-ssr.js` gab 79 Regeln mit globalen Utility-Selektoren (`.w-full`, `.max-w-md`, `.mx-auto`, `.min-h-screen`, …) ungescopect aus; die Producer injizierten den Inline-`<style>` **hinter** die Stylesheet-Links (direkt vor `</head>`). Gleiche Spezifität, spätere Source Order gewinnt: die Inline-Regeln überschrieben die App-CSS site-weit. Zweiter Befund derselben PR: `#preload-content p/dd/li` hatten keine Color-Definition und erben im Dark-Modus die Browser-Default-Farbe - Antworten auf der dunklen Karte zu dunkel.

**Revert (Produktions-Wiederherstellung):** PR #68, Merge `4bc8721` (`git revert -m 1 4589d0b`), Deploy-Run `51227632568` success. Live-Check danach: Layout identisch zum Build des Parent `474c012` (36 Kombinationen aus 6 Seiten x 3 Viewports x 2 Themes, 8 Container je Seite, 0 Abweichungen; Beleg `/tmp/keymoji-incident/step1/`).

**Fix-forward:** PR #69, Merge `456e813` (Branch `feat/loader-component-v2`, Inhalt von #67 per Cherry-Pick zurueckgeholt plus drei Fixes):
1. Critical CSS gescopet auf `#preload-screen`; Ausnahmen nur `:root`/`html.dark`-Variablen und `@keyframes`; Preflight als `#preload-screen *,…::before,…::after`; `dark:`-Varianten geankert auf `html.dark #preload-screen …`.
2. `<style id="preload-critical">` steht in allen Producer vor den ersten Stylesheet-Links und wird am Handoff (`src/index.js`, `BlogGrid.removePreloadScreen`) mit `#preload-screen` entfernt.
3. `#preload-content` setzt `color:var(--km-body)`; Fragen/Links `--km-heading`, muted `--km-muted` (bestehende Variablen, keine neuen Farbwerte).

**Neue CI-Guards:**
- Unit: jeder Selektor im Critical CSS beginnt mit `#preload-screen` (oder ist erlaubte Ausnahme) und der `<style id="preload-critical">`-Block steht vor den Stylesheet-Links (`scripts/lib/loader-ssr.test.js`).
- CI-Job "Layout Regression" (`.github/workflows/tests.yml`): baut PR-HEAD und den Referenz-Baum von `474c012` und vergleicht Bounding Boxes der Haupt-Container bei 390/768/1280 px, light und dark (Toleranz 1 px); dazu Kontrast-Test der Loader-Fakten (WCAG AA, light und dark).

**Verifikation nach Merge `456e813` (live):** HTML auf 5 Seiten: gescopetes Style vor den Links, 0 ungescopte Regeln. Layout live gegen Referenz: 36/36 Kombinationen identisch. Timeline fast + slow 4G, 20 Läufe: 20/20 (ein Loader mit Fakten, kein Fenster am Handoff). Kontrast live: Fragen 11,69/16,70:1, Antworten 7,40/11,33:1 (light/dark). Lighthouse-Median: `/` 95 (CLS 0,0004), `/blog/` 96 (CLS 0).

## SEO-Fixes SE-Ranking-Recrawl 23.12.2026 (Audit 701932, Score 80)

Branch `fix/seo-recrawl-23-12`. Befunde vorab auf Build-Output und live (read-only) verifiziert.

### Erledigt in diesem PR

- **F1 H1:** Home (alle 13 Sprach-Homepages) und Blog-Index hatten 0 `<h1>` im statischen HTML. Die Shell führt jetzt den App-H1: Home den lokalisierten `index.pageTitle` (`src/utils/seoFacts.js`, gleiche Datenquelle wie `src/index.svelte`), Blog-Index "Blog" (`scripts/generate-blog-static.js`; App-Seite: `BlogGrid.svelte` `translations.blog.title || 'Blog'`). Hinweis: auch der Stand vor PR #67 hatte im statischen Home-HTML keinen H1 - der Recrawl sah vermutlich die per JS gerenderte App-H1. Der Handoff entfernt `#preload-screen` jetzt synchron im `routeReady`-Subscriber (`src/index.js`) statt im rAF-Callback, damit Shell-H1 und App-H1 nie gleichzeitig im DOM stehen.
- **F2 /xx/blog 404:** Die 12 toten Links kamen aus den hreflang-Alternates des Blog-Index (`scripts/generate-static-routes.js`) und aus dem Runtime-Updater (`src/utils/seo.ts` `generateAlternateUrls`). Beide lassen Blog-Routen jetzt aus (Blog englisch-only, wie die Sitemap). `deploy/htaccess.conf` 301t `/xx/blog/*` auf `/blog/*` (vor der 404-Regel); `LanguageRouter.svelte` leitet clientseitig um (Dev-Server/History).
- **F3 Titles:** `contact` en/nl/fr ("Contact - Keymoji") und de/de-CH/pl ("Kontakt") sind korrekte Übersetzungen, keine Dubletten (nl/fr schreiben "Contact" genauso, "Kontakt" ist Polnisch). Echtes Problem gefunden und behoben: de-CH privacy/legal hatten deutschen Titel mit englischem Text (`staticPages` hat keinen de-CH-Eintrag, Fallback ging auf `en`). de-CH fällt jetzt auf `de` zurück (die de-Inhalte sind bereits Schweiz-spezifisch: revDSGV, TKG 2003) in `seoFacts.js`, `StaticPage.svelte` und `LegalPage.svelte`. Titel de vs. de-CH bleiben gleich: die Inhalte sind nach dem Fix identisch und die hreflang-Paarung de/de-CH/x-default besteht; Google duldet gleiche Titel über hreflang-gepaarte Regionalvarianten (Quelle: developers.google.com/search/docs/specialty/international/localized-versions).
- **F4 Tote hreflang-Alternates:** abgedeckt durch F2. Tests: `scripts/lib/seo-build-output.test.js` (genau ein h1 pro Seite, kein `/xx/blog`-hreflang-Target, de-CH-Inhalt deutsch) und `scripts/lib/h1-handoff.test.js` (Browser: nie >1 h1, nach Handoff 1, keine tote hreflang-Injection zur Laufzeit).

### F5: Seiten ohne eingehende interne Links (Bericht, kein Code)

Eigener Crawl über alle 102 gebauten HTML-Seiten (interne `href` zwischen gebauten Seiten gezählt): 18 Seiten ohne eingehenden statischen Link, in drei Clustern:

- `/en/*` (6 Seiten): `/en/` 301t laut htaccess auf `/`, `/en/xxx/` auf `/xxx/`. Nicht in der Sitemap. Kein Handlungsbedarf (Redirects sind der Zweck).
- `/sjn/*` und `/tlh/*` (je 6 Seiten): Sindarin und Klingonisch sind App-Sprachen (`src/utils/languages.ts`) mit Sprach-Switcher-Eintrag, aber nicht in Sitemap/hreflang indexiert. Statische Links fehlen, weil der Switcher JS-gerendert ist.

Abgleich mit der SE-Ranking-Zahl 62: die exakte URL-Liste liegt nur im SE-Ranking-Chat und konnte nicht reproduziert werden; alle 71 Sitemap-URLs haben laut eigenem Crawl eingehende Links. Für den 1:1-Abgleich wird der SE-Ranking-Export ("Pages without internal links") benötigt.

**Vorschläge interne Verlinkung (Entscheidung offen):**

1. `/sjn/*` + `/tlh/*`: Entscheidung nötig - (a) wie jetzt (nur Switcher-Links, JS), (b) statische Footer-/Switcher-Links ergänzen, (c) noindex + aus Build nehmen. Empfehlung: (a)/beibehalten, da keine indexierten Seiten und der Aufwand (b) SEO-Wert ohne Indexierbarkeit kaum hat.
2. Breiter: Footer verlinkt versions/privacy/legal bereits in allen Sprachen (verifiziert: alle Sitemap-Seiten mit eingehenden Links). Weitere Kandidaten für interne Verlinkung wären Blog-Artikel-Zwischenlinks (verwandte Artikel) - das Paket Typography übernimmt das schon teilweise.

### Follow-ups aus diesem PR

- H1-Text-Vereinheitlichung: statische H1 tragen teils Emoji-Präfixe ("🔒 Impressum") und andere Wortformen als die App-H1 ("📧 Contact Us" vs. App "Contact", "🔑 Versionshistorie" vs. App "Versionsverlauf" auf de). Vorbestehend (seit vor Paket B), nicht in diesem PR geändert, um Layout-/Kontrast-Gates nicht zu berühren.
- de-CH-Titles bei unterschiedlichen Inhalten (privacy/legal) bei Bedarf über `getPageTitle` unterscheiden - aktuell identische Inhalte nach de-CH-Fallback, daher nicht nötig.
