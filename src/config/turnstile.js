// Cloudflare Turnstile: einzige Quelle für den öffentlichen Sitekey.
// Der Sitekey ist per Design öffentlich (er landet im Client-Bundle und in
// den Widget-IFrames); der Secret für die serverseitige Verifikation liegt
// ausschließlich in den Backend-Umgebungsvariablen (TURNSTILE_SECRET_KEY).
export const TURNSTILE_SITEKEY = '0x4AAAAAAG9k6GayvMLAQMH8';

// Script-URL der Turnstile-API (explizites Rendering über turnstile.render).
export const TURNSTILE_SCRIPT_URL =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// Feldname, den keymoji-backend/utils/turnstile.js aus req.body liest
// ('cf-turnstile-response'); Formulare müssen denselben Namen senden.
export const TURNSTILE_TOKEN_FIELD = 'cf-turnstile-response';