/** @type {import('tailwindcss').Config} */
// Paket A der Roadmap (21.12.2026): Tailwind 2.2.19 liest `purge:` - nicht TW3s
// `content:`. Der alte TW3-Key wurde ignoriert, der Purge lief nie (styles.css
// 6.366.158 Bytes, 82,9 % der Klassen ungenutzt). Gate: TW_PURGE=1 setzt
// webpack/build.js (Produktions-Build + CI); start.js setzt es nicht, der
// Dev-Server bleibt ungepurged. Bewusst kein NODE_ENV als Kennzeichnung: PR #61
// filtert NODE_ENV aus dotenv, und postcss.config.js gate cssnano daran.
module.exports = {
    purge: {
        enabled: process.env.TW_PURGE === '1',
        // Explizite Globs statt {}-Expansion. .css ist Pflicht: index.css
        // referenziert Utility-Klassen in :global()-Selektoren (.font-elvish)
        // und enthält @apply-Werte. Die beiden Build-Skripte emittieren HTML;
        // sie sind zur Sicherheit dabei, emittieren aktuell keine Tailwind-Klassen.
        content: [
            './src/**/*.svelte',
            './src/**/*.js',
            './src/**/*.ts',
            './src/**/*.html',
            './src/**/*.json',
            './src/**/*.css',
            './public/**/*.html',
            './scripts/generate-static-routes.js',
            './scripts/generate-blog-static.js'
        ],
        // Nur 'dark' (Class-Strategy-Toggle an documentElement). Alle übrigen
        // Klassen stehen in gescannten Dateien und werden über den Content-Scan
        // erfasst - keine Regex-Blanket-Safelist (Nutzer-Vorgabe Paket A).
        safelist: ['dark'],
        options: {
            // Der TW2-Default-Extractor (purgeUnusedStyles.js:50-57) verliert
            // Svelte class:-Direktiven: `class:text-red-500={x}` wird als EIN
            // Token erfasst (broad-Match mit `={x}`, inner-Match mit
            // `class:`-Präfix), die Utility selbst wäre tot. Deshalb liefern
            // die Direktiven-Namen (Präfix `class:` entfernt) zusätzlich zur
            // vollständigen TW-2.2.19-Extraktion (broad + inner Matches) die
            // Klassennamen. Regressionstest: scripts/lib/tailwind-purge.test.js
            defaultExtractor: (content) => {
                const tokens = [];
                const directives = content.match(/class:[^\s<>"'`={}[\]()]+/g);
                if (directives) {
                    for (const directive of directives) {
                        tokens.push(directive.slice('class:'.length));
                    }
                }
                const broadMatches = content.match(/[^<>"'`\s]*[^<>"'`\s:]/g) || [];
                tokens.push(...broadMatches);
                tokens.push(...broadMatches.map((match) => match.replace(/\\+$/, '')));
                const innerMatches = content.match(/[^<>"'`\s.(){}[\]#=%]*[^<>"'`\s.(){}[\]#=%:]/g) || [];
                tokens.push(...innerMatches);
                return tokens;
            }
        }
    },
    darkMode: 'class',
    // Paket L (22.12.2026): TW 2.2.19 gibt dem boxShadow-Plugin per Default
    // keine dark-Variante (Defaults: responsive, group-hover, focus-within,
    // hover, focus). dark:shadow-hint-ring-dark und dark:shadow-demo-card-
    // dark brauchen die Erweiterung; die Liste sind die Defaults plus dark.
    variants: {
        boxShadow: ['responsive', 'group-hover', 'focus-within', 'hover', 'focus', 'dark']
    },
    theme: {
        screens: {
            sm: '380px',
            md: '768px',
            lg: '976px',
            xl: '1440px'
        },
        fontFamily: {
            sans: ['Graphik', 'sans-serif'],
            serif: ['Merriweather', 'serif'],
            elvish: ['Tengwar Annatar', 'serif'] // für Elbisch/sjn
        },
        extend: {
            // Paket 3 (23.12.2026): Das Keymoji-Prose-Theme für
            // @tailwindcss/typography 0.4.1 lebt NICHT hier, sondern in
            // src/index.css: das Plugin liest theme('typography') ohne
            // CSS-Variablen (die kamen erst mit 0.5.x), und TW2 hängt an
            // Component-Klassen (addComponents) keine Varianten - dunkle
            // Prose-Farben ließen sich also weder über extend.invert noch
            // über dark:prose-invert erreichen. Authored CSS in index.css ist
            // purge-fest und kann html.dark als Ahnen-Selektor nutzen.
            maxWidth: {
                105: '26rem',
                // Goldener Schnitt relativ zum content-wrapper (md:w-27 = 27rem * 1.618 = 43.75rem / 700px).
                golden: '43.75rem',
                // Paket L (22.12.2026): benannte Ersetzung für Willkürwerte
                // (max-w-[200px] im LineChart-Tooltip). Arbitrary values
                // erzeugen in TW 2.2.19 ohne JIT keine Selektoren.
                chart: '200px'
            },
            // Benannte z-Werte (Paket L): z-[55] & Co. erzeugen in TW 2.2.19
            // ohne JIT keine Selektoren (Befund 22.12.2026, 0 Regeln im CSS).
            zIndex: {
                heart: 55,
                headerBar: 70,
                headerBadge: 80,
                tooltip: 9999
            },
            minHeight: {
                // Paket L: Ersetzung für min-h-Willkürwerte (Lade-Fallbacks und
                // Chart-Container), Werte wie im Token beabsichtigt.
                fallback: '400px',
                chart: '280px'
            },
            minWidth: {
                chart: '160px',
                badge: '1.25rem'
            },
            width: {
                context: '28rem',
                golden: '43.75rem'
            },
            fontSize: {
                badge: '0.65rem',
                infinity: '0.7rem',
                micro: '10px',
                mini: '12px'
            },
            colors: {
                // Standard Tailwind colors
                blue: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                    950: '#172554'
                },
                purple: {
                    50: '#faf5ff',
                    100: '#f3e8ff',
                    200: '#e9d5ff',
                    300: '#d8b4fe',
                    400: '#c084fc',
                    500: '#a855f7',
                    600: '#9333ea',
                    700: '#7c3aed',
                    800: '#6b21a8',
                    900: '#581c87',
                    950: '#3b0764'
                },
                pink: {
                    50: '#fdf2f8',
                    100: '#fce7f3',
                    200: '#fbcfe8',
                    300: '#f9a8d4',
                    400: '#f472b6',
                    500: '#ec4899',
                    600: '#db2777',
                    700: '#be185d',
                    800: '#9d174d',
                    900: '#831843',
                    950: '#500724'
                },
                orange: {
                    50: '#fff7ed',
                    100: '#ffedd5',
                    200: '#fed7aa',
                    300: '#fdba74',
                    400: '#fb923c',
                    500: '#f97316',
                    600: '#ea580c',
                    700: '#c2410c',
                    800: '#9a3412',
                    900: '#7c2d12',
                    950: '#431407'
                },
                yellow: {
                    50: '#fefce8',
                    100: '#fef9c3',
                    200: '#fef08a',
                    300: '#fde047',
                    400: '#facc15',
                    500: '#eab308',
                    600: '#ca8a04',
                    700: '#a16207',
                    800: '#854d0e',
                    900: '#713f12',
                    950: '#422006'
                },
                green: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                    950: '#052e16'
                },
                gray: {
                    50: '#f9fafb',
                    100: '#f3f4f6',
                    200: '#e5e7eb',
                    300: '#d1d5db',
                    400: '#9ca3af',
                    500: '#6b7280',
                    600: '#4b5563',
                    700: '#374151',
                    800: '#1f2937',
                    900: '#111827',
                    950: '#030712'
                },
                'gray-dark': '#273444',
                'gray-light': '#d3dce6',

                // Original Keymoji Brand Colors (restored)
                aubergine: {
                    50: '#f8f9fa',
                    100: '#e9ecef',
                    200: '#dee2e6',
                    300: '#ced4da',
                    400: '#adb5bd',
                    500: '#6c757d',
                    600: '#495057',
                    700: '#343a40',
                    800: '#253852', // Original aubergine
                    900: '#0e1e30', // Original aubergine-900
                    950: '#0a141f'
                },
                'aubergine-80': '#253852d0',
                'aubergine-50': '#25385282',

                creme: {
                    50: '#fefefe',
                    100: '#fdfdfd',
                    200: '#fbfbfb',
                    300: '#f8f8f8',
                    400: '#f6f6f6',
                    500: '#f5f5f5', // Original creme
                    600: '#f0f0f0',
                    700: '#e8e8e8',
                    800: '#d9d9d9',
                    900: '#c4c4c4',
                    950: '#8a8a8a'
                },
                'creme-80': '#f5f5f5de',
                'creme-50': '#f5f5f57d',

                powder: {
                    50: '#fefefe',
                    100: '#fefefe',
                    200: '#fefefe',
                    300: '#fefefe',
                    400: '#fefefa', // Original powder
                    500: '#fefefa',
                    600: '#f5f5f0',
                    700: '#e8e8e3',
                    800: '#d9d9d4',
                    900: '#c4c4bf',
                    950: '#8a8a85'
                },

                light: {
                    50: '#fefefe',
                    100: '#fefefe',
                    200: '#fafafa',
                    300: '#f0f0f0',
                    400: '#e0e0e0', // Original light
                    500: '#d0d0d0',
                    600: '#c0c0c0',
                    700: '#a0a0a0',
                    800: '#808080',
                    900: '#606060',
                    950: '#404040'
                }
            },
            scale: {
                102: '1.02', // Paket L: Ersetzung für hover:scale-[1.02] (Modal)
                114: '1.14',
                117: '1.17'
            },
            spacing: {
                27: '27rem',
                30: '7.5rem',
                '8xl': '96rem',
                '9xl': '128rem',
                42: '42px',
                52: '52px',
                71: '71px'
            },
            borderRadius: {
                // Einheitlicher Karten-Radius (30.12.2026): Sektionskarten,
                // Content-Wrapper, Blog-Karten, Modal-Hüllen.
                card: '35px',
                // Einheitlicher Radius für Eingabefelder (30.12.2026).
                input: '1.25rem',
                '4xl': '2rem',
                '5xl': '2.5rem'
            },
            inset: {
                m41: '-41px',
                m3: '-3px'
            },
            // Gemeinsame Utility Patterns (DRY Principle)
            // Diese Patterns werden häufig verwendet und sollten als Utilities definiert werden
            boxShadow: {
                'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                'card-dark': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
                'button': '0 2px 4px rgba(0, 0, 0, 0.1)',
                'button-hover': '0 4px 8px rgba(0, 0, 0, 0.15)',
                // Paket L: Ersetzung für shadow-Willkürwerte (EmojiDisplay-
                // Level-Hinweis, AccountManager-Demo-Karte), Werte wie im Token.
                'hint-ring': '0 0 0 2px white, 0 0 0 3.5px #eab308',
                'hint-ring-dark': '0 0 0 2px #1a1025, 0 0 0 3.5px #eab308',
                'demo-card': '0 20px 60px rgba(0, 0, 0, 0.85), 0 8px 24px rgba(0, 0, 0, 0.45), 0 4px 12px rgba(0, 0, 0, 0.3)',
                'demo-card-dark': '0 24px 70px rgba(0, 0, 0, 0.95), 0 10px 30px rgba(0, 0, 0, 0.65), 0 4px 15px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
            },
            // Enhanced animations für Apple/Airbnb Style
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
                'bounce-gentle': 'bounceGentle 0.6s ease-in-out',
                'scroll-left': 'scrollLeft 30s linear infinite',
                'scroll-left-slow': 'scrollLeft 45s linear infinite',
                'scroll-left-fast': 'scrollLeft 20s linear infinite',
                'scroll-left-ultra-slow': 'scrollLeft 60s linear infinite',
                'scroll-right': 'scrollRight 30s linear infinite',
                'scroll-right-slow': 'scrollRight 45s linear infinite',
                'scroll-right-fast': 'scrollRight 20s linear infinite',
                'scroll-right-ultra-slow': 'scrollRight 60s linear infinite',
                'swiss-shine': 'swissShine 6s ease-in-out infinite',
                'swiss-pulse': 'swissPulse 7s ease-in-out infinite',
                'swiss-pulse-bg': 'swissPulseBg 7s ease-in-out infinite',
                'swiss-pulse-text': 'swissPulseText 7s ease-in-out infinite',
                'yellow-pulse': 'yellowPulse 0.6s ease-in-out',
                'yellow-pulse-bg': 'yellowPulseBg 0.6s ease-in-out',
                'yellow-pulse-text': 'yellowPulseText 0.6s ease-in-out'
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' }
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' }
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.9)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' }
                },
                bounceGentle: {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.05)' }
                },
                scrollLeft: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(-50%)' }
                },
                scrollRight: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(50%)' }
                },
                swissShine: {
                    '0%, 96%, 100%': {
                        opacity: '0',
                        transform: 'translateX(-150%) skewX(-12deg)'
                    },
                    '1%, 2.5%': {
                        opacity: '1',
                        transform: 'translateX(150%) skewX(-12deg)'
                    }
                },
                swissPulse: {
                    '0%, 85%, 100%': {
                        transform: 'scale(1)'
                    },
                    '90%, 92%': {
                        transform: 'scale(1.12)'
                    }
                },
                swissPulseBg: {
                    '0%, 85%, 100%': {
                        opacity: '0',
                        backgroundColor: 'transparent'
                    },
                    '88%, 90%': {
                        opacity: '0.3',
                        backgroundColor: 'rgb(218, 41, 28)'
                    },
                    '90%, 92%': {
                        opacity: '1',
                        backgroundColor: 'rgb(218, 41, 28)'
                    }
                },
                swissPulseText: {
                    '0%, 85%, 100%': {
                        color: 'rgb(218, 41, 28)'
                    },
                    '90%, 92%': {
                        color: 'rgb(255, 255, 255)'
                    }
                },
                yellowPulse: {
                    '0%': {
                        transform: 'scale(1)'
                    },
                    '50%': {
                        transform: 'scale(1.12)'
                    },
                    '100%': {
                        transform: 'scale(1)'
                    }
                },
                yellowPulseBg: {
                    '0%': {
                        opacity: '0',
                        backgroundColor: 'transparent'
                    },
                    '50%': {
                        opacity: '1',
                        backgroundColor: 'rgb(234, 179, 8)'
                    },
                    '100%': {
                        opacity: '0',
                        backgroundColor: 'transparent'
                    }
                },
                yellowPulseText: {
                    '0%': {
                        color: 'rgb(234, 179, 8)'
                    },
                    '50%': {
                        color: 'rgb(0, 0, 0)'
                    },
                    '100%': {
                        color: 'rgb(234, 179, 8)'
                    }
                }
            }
        }
    },
    plugins: [
        require('@tailwindcss/typography'),
        // (Paket A) require('tailwindcss')/require('autoprefixer') als
        // Config-Plugins entfernt: das sind PostCSS-Fabriken, keine
        // Tailwind-Plugins (No-op). Echte Läufe: postcss.config.js + svelte-preprocess.
        // Custom Plugin für Scrollbar Styles (ohne @apply, da Tailwind CSS 2.2.19 @apply-Limitations hat)
        function({ addUtilities, theme }) {
            const newUtilities = {
                // Scrollbar Styles (Dark Mode) - direkte CSS-Regeln ohne @apply
                '.scrollbar-thin': {
                    'scrollbar-width': 'thin',
                    'scrollbar-color': theme('colors.gray.400') + ' ' + theme('colors.gray.100'),
                },
                '.scrollbar-thin-dark': {
                    'scrollbar-width': 'thin',
                    'scrollbar-color': theme('colors.gray.600') + ' ' + theme('colors.aubergine.800'),
                },
            };
            addUtilities(newUtilities);
        }
    ]
};
