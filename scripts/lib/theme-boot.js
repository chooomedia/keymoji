#!/usr/bin/env node
// scripts/lib/theme-boot.js
//
// Step 1b (22.12.2026): gemeinsame Quelle für das blockierende Theme-Boot-
// Script. Jeder HTML-Producer bekommt es als erstes Element in seinen <head>:
// scripts/generate-static-routes.js (Routen-, Autoren-, 404-/410-Shells und
// der Post-Process von build/index.html) und scripts/generate-blog-static.js
// (Blog-Index und Artikel-Shells). Zweck: Dark-Nutzer sehen vor dem ersten
// Paint dunkel statt ~1,3 s hell (Live-Befund Step 1: html.dark wurde erst
// gesetzt, wenn das Bundle auswertete - userSettingsStore.js:253-254 und
// appStores.ts:632-638).
//
// Entscheidungs-Tabelle (spiegelt die App, keine zweite Regel-Idee):
//   keymoji_theme === 'dark'  -> dunkel
//   keymoji_theme === 'light' -> hell
//   sonst ('auto', fehlend, ungültig):
//     keymoji_darkMode als Boolean -> dieser Wert (gespeichert schlägt
//       System, wie initializeDarkMode in appStores.ts:576-595)
//     sonst -> prefers-color-scheme: dark (App-Default für 'auto'/fehlend)
//
// Robustheit: jeder localStorage-Zugriff und der Gesamtkörper liegen in
// try/catch (Private Mode, blockierter Storage). Wirft etwas, bleibt die
// Seite hell wie bisher - kein Crash vor dem ersten Paint.
//
// Deviation von der TS-Regel: CommonJS wie alle Nachbarn in scripts/lib/ -
// Node führt die Build-Skripte direkt aus, es gibt keinen TS-Runner im Repo
// (Präzedenz: preload-screen.js, ts-literal.js). Die Parität der Keys gegen
// src/config/storage.js prüft theme-boot.test.js.
'use strict';

// Muss textgleich zu STORAGE_KEYS in src/config/storage.js bleiben.
const THEME_KEY = 'keymoji_theme';
const DARK_MODE_KEY = 'keymoji_darkMode';

// Minimal gehalten: eine Zeile, kein Comment, keine Attrappe - der Hash in
// scripts/inject-csp-hashes.js hängt exakt an diesem Inhalt.
const THEME_BOOT_JS =
    '(function(){try{' +
    'var k=0,t=null;' +
    'try{t=JSON.parse(localStorage.getItem("' + THEME_KEY + '"))}catch(e){}' +
    'if(t==="dark"){k=1}else if(t==="light"){k=0}else{' +
    'var d=null;try{d=JSON.parse(localStorage.getItem("' + DARK_MODE_KEY + '"))}catch(e){}' +
    'k=typeof d==="boolean"?(d?1:0):(window.matchMedia("(prefers-color-scheme: dark)").matches?1:0)}' +
    'if(k)document.documentElement.classList.add("dark")' +
    '}catch(e){}})();';

function themeBootScriptTag() {
    return '<script>' + THEME_BOOT_JS + '</script>';
}

module.exports = {
    THEME_KEY,
    DARK_MODE_KEY,
    THEME_BOOT_JS,
    themeBootScriptTag
};