// libs
const fs = require('fs');
const dotenv = require('dotenv');
const path = require('path');

// Lade die richtige .env-Datei basierend auf der Umgebung
// Priority: .env.local > .env.{mode} > .env > .env.example
function loadEnv(mode) {
    const basePath = path.resolve(process.cwd());

    // Priority order (highest first):
    // 1. .env.local (highest priority, never committed)
    // 2. .env.{mode} (.env.development or .env.production)
    // 3. .env (shared defaults)
    // 4. .env.example (fallback template)

    const envFiles = [
        '.env.local',
        mode === 'production' ? '.env.production' : '.env.development',
        '.env',
        '.env.example'
    ];

    let loadedEnv = {};

    // Load files in priority order (earlier files have higher priority)
    // IMPORTANT: .env.example should NOT override values from .env.local
    for (const envFile of envFiles) {
        const envPath = path.resolve(basePath, envFile);

        if (fs.existsSync(envPath)) {
            try {
                // dotenv.parse statt dotenv.config: kein ungewollter Side Effect
                // auf process.env. Der bewusst nachgebildete Side Effect unten
                // filtert NODE_ENV - die Build-Modus-Semantik darf nicht aus
                // .env*-Dateien stammen (vorher: .env.local mit
                // NODE_ENV=production schrieb diese Variable in process.env und
                // schaltete lokale Prod-Builds auf Svelte dev=false, CI/Live
                // auf dev=true - zwei verschiedene Bundle-Semantiken).
                const parsed = dotenv.parse(fs.readFileSync(envPath));
                delete parsed.NODE_ENV;
                // Side Effect wie dotenv.config: Werte nur setzen, wenn in
                // process.env noch nichts steht (bestehende Variablen gehen vor).
                for (const [key, value] of Object.entries(parsed)) {
                    if (process.env[key] === undefined) {
                        process.env[key] = value;
                    }
                }
                if (parsed) {
                    // For .env.example: only add variables that don't already exist
                    // This prevents .env.example from overriding .env.local values
                    if (envFile === '.env.example') {
                        const existingKeys = Object.keys(loadedEnv);
                        const newKeys = Object.keys(parsed).filter(
                            key => !existingKeys.includes(key)
                        );
                        
                        if (newKeys.length > 0) {
            console.warn(
                                `⚠️ Using .env.example as fallback for: ${newKeys.join(', ')}. Please create .env.local for local development.`
            );
                            // Only add missing keys from .env.example
                            for (const key of newKeys) {
                                loadedEnv[key] = parsed[key];
                            }
                        }
                    } else {
                        // For all other files: merge normally (later files override earlier ones)
                        loadedEnv = { ...loadedEnv, ...parsed };
                    }
                }
    } catch (error) {
                console.warn(`⚠️ Error loading ${envFile}:`, error.message);
            }
        }
    }

    return loadedEnv;
}

// Sichere Methode um Werte zu stringifizieren
const stringify = data => {
    try {
        return JSON.stringify(data);
    } catch (e) {
        console.warn('Fehler beim Stringifizieren:', e);
        return JSON.stringify(String(data));
    }
};

// Lade die Umgebungsvariablen
const developmentEnv = loadEnv('development');
const productionEnv = loadEnv('production');

// Schlüssel, die niemals in das Client-Bundle dürfen (Env-Inventur, Zielbild):
// der n8n-Host und das Apertus-Token gehören ausschließlich in den
// Build-Kontext (Node-Schritt) bzw. das Backend. Sie bleiben process.env des
// Builds erhalten, werden aber nicht per DefinePlugin injiziert.
const CLIENT_DENYLIST = new Set([
    'VITE_N8N_URL',
    'N8N_URL',
    'VITE_N8N_APERTUS_TOKEN',
    'N8N_APERTUS_TOKEN'
]);

// Konvertiere Umgebungsvariablen in das richtige Format
function convertEnvValues(env) {
    const result = {};

    for (const key in env) {
        if (CLIENT_DENYLIST.has(key.toUpperCase())) continue;
        // Schlüssel in Großbuchstaben zu process.env-Schlüsseln umwandeln
        result[key.toUpperCase()] = stringify(env[key]);
    }

    return result;
}

// WICHTIG: Wir entfernen NODE_ENV aus dem result Objekt, da es durch Webpack selbst gesetzt wird
module.exports = {
    development: {
        // NODE_ENV wird nicht hier definiert, sondern durch mode: 'development' in webpack/start.js
        ...convertEnvValues(developmentEnv),
        // VITE_ variables werden für import.meta.env verfügbar gemacht
        // SECURITY: URLs should be set via environment variables, not hardcoded
        VITE_API_URL: stringify(
            developmentEnv.VITE_API_URL || developmentEnv.API_URL || ''
        ),
        // SECURITY: Apertus webhook URL as secret (full URL)
        VITE_WEBHOOK_APERTUS_TEST: (() => {
            const url = developmentEnv.VITE_WEBHOOK_APERTUS_TEST || developmentEnv.WEBHOOK_APERTUS_TEST;
            // Only stringify if URL exists and is not empty
            if (url && url.trim() && url.trim() !== '""' && url.trim() !== "''") {
                return stringify(url.trim());
            }
            // Return empty string (will use fallback in api.js)
            return stringify('');
        })()
    },
    production: {
        // NODE_ENV wird nicht hier definiert, sondern durch mode: 'production' in webpack/build.js
        ...convertEnvValues(productionEnv),
        // VITE_ variables werden für import.meta.env verfügbar gemacht
        // SECURITY: URLs should be set via environment variables, not hardcoded
        VITE_API_URL: stringify(
            productionEnv.VITE_API_URL || productionEnv.API_URL || ''
        ),
        // SECURITY: Apertus webhook URL as secret (full URL)
        VITE_WEBHOOK_APERTUS_TEST: (() => {
            const url = productionEnv.VITE_WEBHOOK_APERTUS_TEST || productionEnv.WEBHOOK_APERTUS_TEST;
            // Only stringify if URL exists and is not empty
            if (url && url.trim() && url.trim() !== '""' && url.trim() !== "''") {
                return stringify(url.trim());
            }
            // Return empty string (will use fallback in api.js)
            return stringify('');
        })()
    }
};
