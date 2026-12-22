// scripts/lib/preload-screen.js
// Paket B (22.12.2026): eine Quelle für den einzigen Pre-Screen aller Routen.
//
// buildStaticSeoSection (generate-static-routes.js), generateFallbackContent,
// die Autoren-Shell, die Blog-Index-Injection und die Artikel-Shells rufen
// renderPreloadScreen() auf; CRITICAL_CSS liegt als Inline-<style> in jedem
// Shell-Head und in der nachbearbeiteten build/index.html. Dadurch gilt für
// alle Routen dasselbe Markup und dieselben Styles: kein ungestalteter
// Fakten-Block, kein FOUC, ein sichtbarer Vorscreen bis zum App-Mount.
//
// Deviation von der TS-Regel (dokumentiert im Plan): scripts/lib/ besteht aus
// CommonJS-.js-Modulen (ts-literal.js, blog-content.js); Node führt die
// Build-Skripte direkt aus, ein TS-Runner existiert nicht im Repo.
'use strict';

// Kritisches CSS für den Pre-Screen. Übernommen aus
// tailwind.config.js (creme-50/aubergine/yellow), Dark Mode über den html.dark-
// Klass-Toggle (setzt userSettingsStore früh beim Bundle-Lauf). Selektoren sind
// auf #preload-screen/#preload-loader/#preload-content begrenzt, damit die
// Regeln nach dem Handoff nichts im App-DOM berühren.
const CRITICAL_CSS = `:root{--km-bg:#fefefe;--km-card:#fdfdfd;--km-border:#e9ecef;--km-heading:#253852;--km-body:#4a5568;--km-muted:#5a6779;--km-ring-track:#faf089;--km-ring-top:#ecc94b;}
html.dark{--km-bg:#0a141f;--km-card:#0e1e30;--km-border:#253852;--km-heading:#fefefe;--km-body:#cbd5e0;--km-muted:#a0aec0;--km-ring-track:#744210;--km-ring-top:#f6e05e;}
#preload-screen{min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:3rem 1rem 4rem;background:var(--km-bg);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:var(--km-body);}
#preload-screen *,#preload-screen *::before,#preload-screen *::after{box-sizing:border-box;}
#preload-loader{text-align:center;max-width:28rem;width:100%;margin:0 0 2rem;}
#preload-loader .km-logo{width:6rem;height:6rem;opacity:.9;animation:km-pulse 2s cubic-bezier(.4,0,.6,1) infinite;}
html.dark #preload-loader .km-logo{opacity:.8;animation-name:km-pulse-dark;}
#preload-loader .km-spinner{width:3rem;height:3rem;margin:1.5rem auto 1rem;border:4px solid var(--km-ring-track);border-top-color:var(--km-ring-top);border-radius:9999px;animation:km-spin 1s linear infinite;}
#preload-loader .km-message{font-size:1.125rem;font-weight:500;color:var(--km-heading);margin:0 0 .5rem;}
#preload-loader .km-sub{font-size:.875rem;color:var(--km-muted);margin:0;}
#preload-content{width:100%;max-width:42rem;background:var(--km-card);border:1px solid var(--km-border);border-radius:1rem;padding:1.5rem;text-align:left;}
#preload-content p{line-height:1.7;font-size:.9375rem;margin:0 0 .75rem;}
#preload-content h1{color:var(--km-heading);font-size:2rem;line-height:1.2;margin:0 0 .5rem;}
#preload-content h2{color:var(--km-heading);font-size:1.25rem;margin:1.75rem 0 .75rem;padding-top:1.25rem;border-top:1px solid var(--km-border);}
#preload-content h2:first-child{padding-top:0;border-top:0;margin-top:0;}
#preload-content h3{color:var(--km-heading);font-size:1.05rem;margin:1.25rem 0 .5rem;}
#preload-content h4{color:var(--km-heading);font-size:.95rem;margin:1rem 0 .5rem;}
#preload-content dt{color:var(--km-heading);font-weight:600;margin-top:1.25rem;font-size:.9375rem;}
#preload-content dd{line-height:1.7;margin:.35rem 0 0;font-size:.9375rem;}
#preload-content ul,#preload-content ol{padding-left:1.5rem;margin:0 0 .75rem;}
#preload-content li{margin-bottom:.5rem;line-height:1.7;font-size:.9375rem;}
#preload-content a{color:var(--km-heading);font-weight:600;}
#preload-content time{color:var(--km-muted);font-size:.875rem;}
#preload-content .km-muted{color:var(--km-muted);font-size:.875rem;}
#preload-content code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.85em;background:var(--km-bg);border:1px solid var(--km-border);border-radius:4px;padding:.1em .35em;}
#preload-content pre{background:var(--km-bg);border:1px solid var(--km-border);border-radius:8px;padding:1rem;overflow-x:auto;margin:0 0 .75rem;}
#preload-content pre code{background:none;border:0;padding:0;}
#preload-content blockquote{margin:0 0 .75rem;padding:.5rem 1rem;border-left:3px solid var(--km-ring-top);color:var(--km-muted);}
#preload-content img{max-width:100%;height:auto;border-radius:6px;}
#preload-content table{border-collapse:collapse;width:100%;margin:0 0 .75rem;font-size:.9rem;}
#preload-content th,#preload-content td{border:1px solid var(--km-border);padding:.4rem .6rem;text-align:left;}
#preload-content th{color:var(--km-heading);}
#preload-content .km-breadcrumb{font-size:.95rem;margin-bottom:1.5rem;}
#preload-content .km-avatar{display:block;width:96px;height:96px;border-radius:50%;object-fit:cover;margin-bottom:1.5rem;}
#preload-content .km-cta{margin-top:2.5rem;padding:1.25rem;background:var(--km-bg);border:1px solid var(--km-border);border-radius:8px;}
#preload-content .km-related{margin-top:2rem;}
#preload-content ul.km-plain{padding:0;list-style:none;}
#preload-content ul.km-plain li{margin-bottom:.75rem;}
#preload-content ul.km-plain li img{float:right;margin-left:1rem;}
@keyframes km-spin{to{transform:rotate(360deg)}}
@keyframes km-pulse{0%,100%{opacity:.9}50%{opacity:.5}}
@keyframes km-pulse-dark{0%,100%{opacity:.8}50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){#preload-loader .km-spinner,#preload-loader .km-logo{animation:none}}
@media (min-width:768px){#preload-loader .km-logo{width:8rem;height:8rem}#preload-content{padding:2rem}}`;

// Der einzige Pre-Screen: gestaltete Loader-Zone (Look der LoadingScreen.svelte)
// plus Content-Slot für den Build-Zeit-Text (Fakten/FAQ, Rechts-Texte,
// Blog-Liste, Autoren-Block). aria-busy am Container, role=status/aria-live an
// der Loader-Zone; Crawler und No-JS-Besucher sehen denselben Text.
function renderPreloadScreen(contentHtml) {
    const content = contentHtml ? `                ${contentHtml}\n` : '';
    return `<div id="preload-screen" aria-busy="true">
            <div id="preload-loader" role="status" aria-live="polite" aria-label="Loading application...">
                <img class="km-logo" src="/images/keymoji-logo-11-2023-simple.png" alt="Keymoji Logo" width="96" height="96">
                <div class="km-spinner" aria-hidden="true"></div>
                <p class="km-message">Loading Keymoji...</p>
                <p class="km-sub">Preparing your secure emoji password generator</p>
            </div>
            <div id="preload-content">
${content}            </div>
        </div>`;
}

module.exports = { CRITICAL_CSS, renderPreloadScreen };