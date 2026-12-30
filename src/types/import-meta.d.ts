// import.meta.env as read by src/utils/environment.ts, src/utils/storyModeAI.ts
// and src/config/api.js. Webpack does not define it, so every read is
// guarded at runtime; this only types those guarded reads.
interface ImportMetaEnv {
    readonly MODE?: string;
    readonly VITE_API_URL?: string;
}

interface ImportMeta {
    readonly env?: ImportMetaEnv;
}
