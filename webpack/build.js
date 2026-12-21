// Paket A der Roadmap: Tailwind-Purge-Gate. TW_PURGE=1 markiert den
// Produktions-Build (lokales npm run build + CI-Jobs). start.js setzt das Flag
// nicht, der Dev-Server bleibt ungepurged (DX). Bewusst kein NODE_ENV: PR #61
// filtert NODE_ENV aus dotenv (utils/environment.js) und postcss.config.js gate
// cssnano daran - ein Setzen würde cssnano einschalten (Verhaltensänderung).
process.env.TW_PURGE = '1';

const { merge } = require('webpack-merge');
// Prod-Build: Svelte echter Prod-Modus (dev:false), mode-getrieben - unabhängig
// von process.env.NODE_ENV und .env*-Dateien.
const common = require('./common')({ svelteDev: false });
const webpack = require('webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');
const { paths } = require('./utils');

module.exports = merge(common, {
    mode: 'production', // Webpack-Prod-Modus: Optimierungen + Client-Define (optimization.nodeEnv).
    // ACHTUNG: setzt NICHT process.env.NODE_ENV des Node-Build-Prozesses.
    stats: 'errors-only',
    output: {
        filename: 'static/js/[name].[contenthash:8].js',
        chunkFilename: 'static/js/[name].[contenthash:8].chunk.js',
        path: paths.APP_BUILD_SRC,
        publicPath: '/',
        clean: true,
        compareBeforeEmit: true
    },

    module: {
        rules: [
            {
                test: /\.css$/,
                exclude: /(node_modules)/,
                use: [
                    MiniCssExtractPlugin.loader,
                    {
                        loader: 'css-loader',
                        options: {
                            esModule: true,
                            importLoaders: 1,
                            sourceMap: false,
                            modules: {
                                auto: true,
                                localIdentName: '[hash:base64:5]'
                            }
                        }
                    },
                    'postcss-loader'
                ]
            },
            {
                test: /\.(png|jpe?g|gif|svg|webp)$/i,
                type: 'asset',
                parser: {
                    dataUrlCondition: {
                        maxSize: 8 * 1024
                    }
                },
                generator: {
                    filename: 'static/images/[name].[contenthash:8][ext]'
                }
            },
            {
                test: /\.(woff|woff2|eot|ttf|otf)$/i,
                type: 'asset/resource',
                generator: {
                    filename: 'static/fonts/[name].[hash:8][ext]'
                }
            }
        ]
    },

    optimization: {
        moduleIds: 'deterministic',
        runtimeChunk: 'single',
        minimize: true,
        // Fix (21.12.2026): Scope Hoisting verwirft bei Svelte dev=false drei
        // geteilte Module (BlogPostImage, BlogPostMeta, BlogPostSkeleton) ohne
        // Build-Fehler und erzeugt __webpack_require__(null) im BlogGrid-Chunk
        // (Blog hängt auf "Loading blog..."). Isolation bewiesen:
        // concatenateModules:false => 0 Null-Requires, Module mit echtem Code.
        // webpack 5.102.1 erlaubt laut Schema kein Prädikat (nur boolean).
        // CI-Guard in build.yml fängt Regressionen dieser Klasse ab.
        concatenateModules: false,
        minimizer: [
            new TerserPlugin({
                terserOptions: {
                    compress: {
                        drop_console: true,
                        drop_debugger: true,
                        pure_funcs: ['console.log', 'console.warn'],
                        // SEO-optimierte Komprimierung
                        passes: 2,
                        unsafe: true,
                        unsafe_comps: true
                    },
                    format: {
                        comments: false
                    },
                    mangle: {
                        // Behalte wichtige Funktionen für SEO
                        reserved: ['__PRELOADED_STATE__', 'window', 'document']
                    }
                },
                extractComments: false,
                parallel: true
            }),
            new CssMinimizerPlugin({
                minimizerOptions: {
                    preset: [
                        'default',
                        {
                            discardComments: { removeAll: true },
                            normalizeWhitespace: true,
                            colormin: true, // PERFORMANCE: Farben optimieren
                            minifyFontValues: true,
                            // PERFORMANCE: Aggressivere Optimierung für kleinere Bundle-Größe
                            discardUnused: true,
                            reduceIdents: true,
                            zindex: false // Behalte z-index Werte
                        }
                    ]
                }
            })
        ],
        splitChunks: {
            chunks: 'all',
            maxInitialRequests: 25,
            minSize: 20000,
            maxSize: 200000, // PERFORMANCE: Reduziert von 244KB auf 200KB für besseres Code Splitting
            cacheGroups: {
                // PERFORMANCE: Separate Chunks für große Libraries
                svelte: {
                    test: /[\\/]node_modules[\\/]svelte[\\/]/,
                    name: 'npm.svelte',
                    priority: 30,
                    reuseExistingChunk: true
                },
                svelteRouting: {
                    test: /[\\/]node_modules[\\/]svelte-routing[\\/]/,
                    name: 'npm.svelte-routing',
                    priority: 25,
                    reuseExistingChunk: true
                },
                defaultVendors: {
                    test(module) {
                        // PERFORMANCE: Exclude bereits separierte Libraries (svelte, svelte-routing)
                        const modulePath = module.context || '';
                        if (/[\\/](svelte|svelte-routing)[\\/]/.test(modulePath)) {
                            return false;
                        }
                        return /[\\/]node_modules[\\/]/.test(modulePath);
                    },
                    name(module) {
                        const packageName = module.context.match(
                            /[\\/]node_modules[\\/](.*?)([\\/]|$)/
                        )[1];
                        return `npm.${packageName.replace('@', '')}`;
                    },
                    priority: 10,
                    reuseExistingChunk: true
                },
                common: {
                    minChunks: 2,
                    priority: 5,
                    reuseExistingChunk: true
                },
                styles: {
                    name: 'styles',
                    test: /\.css$/,
                    chunks: 'all',
                    enforce: true,
                    priority: 20
                },
                // PERFORMANCE: Route Chunks für Lazy Loading
                // Routes werden automatisch als async chunks behandelt durch dynamic imports
                routes: {
                    name: 'routes',
                    test: /[\\/]src[\\/]routes[\\/]/,
                    priority: 25,
                    reuseExistingChunk: true
                },
                components: {
                    name: 'components',
                    test: /[\\/]src[\\/]components[\\/]Features[\\/]/,
                    priority: 20,
                    reuseExistingChunk: true
                },
                // SEO-optimierte Chunks
                seo: {
                    name: 'seo',
                    test: /[\\/]src[\\/]utils[\\/]seo\.js/,
                    priority: 30,
                    reuseExistingChunk: true
                }
            }
        }
    },

    plugins: [
        new CleanWebpackPlugin(),
        new webpack.ids.DeterministicModuleIdsPlugin({
            maxLength: 5
        }),
        new MiniCssExtractPlugin({
            filename: 'static/css/[name].[contenthash:8].css',
            chunkFilename: 'static/css/[name].[contenthash:8].chunk.css',
            ignoreOrder: true
        }),
        new CopyPlugin({
            patterns: [
                {
                    from: 'public',
                    to: '',
                    globOptions: {
                        ignore: ['**/index.html']
                    },
                    noErrorOnMissing: true
                }
            ]
        }),
        new HtmlWebpackPlugin({
            template: path.resolve(__dirname, '../public/index.html'),
            filename: 'index.html',
            inject: true,
            minify: {
                removeComments: true,
                collapseWhitespace: true,
                removeRedundantAttributes: true,
                useShortDoctype: false, // Keep full DOCTYPE for compatibility
                removeEmptyAttributes: true,
                removeStyleLinkTypeAttributes: true,
                keepClosingSlash: true,
                minifyJS: true,
                minifyCSS: true,
                minifyURLs: true,
                // SEO-optimierte HTML-Komprimierung
                processConditionalComments: true,
                quoteCharacter: '"'
            },
            cache: true,
            // SEO-optimierte Meta-Tags
            meta: {
                viewport:
                    'width=device-width, initial-scale=1.0, user-scalable=yes',
                'apple-mobile-web-app-capable': 'yes',
                'apple-mobile-web-app-status-bar-style': 'default'
            }
        }),
        // DefinePlugin läuft ausschließlich über webpack/utils/plugins.js
        // (einziger Owner für process.env und import.meta.env inkl.
        // MODE/PROD/DEV; NODE_ENV wird dort explizit ausgeschlossen).
        // optimization.nodeEnv ('production' via mode) ersetzt process.env.NODE_ENV
        // NUR im Client-Bundle-Code, nicht im Node-Build-Prozess.
        // Tote Keys (BUILD_TIME, __SEO_ENABLED__, __PRELOAD_ENABLED__) und
        // VITE_N8N_URL entfallen (Env-Inventur).
        // Webpack 5 native optimizations
        new webpack.optimize.MinChunkSizePlugin({
            minChunkSize: 10000
        }),
        // SEO-optimierte Performance-Plugins
        // ModuleConcatenationPlugin entfernt: siehe optimization.concatenateModules
        // (Scope Hoisting verwirft bei Svelte dev=false Module => __webpack_require__(null)).
    ],

    cache: {
        type: 'filesystem',
        // Stabile Version + vollständige buildDependencies: der Cache trifft
        // wieder über Builds hinweg (vorher: version=Date.now() => jeder Build
        // lief kalt) und invalidiert bei jeder relevanten Config- oder
        // Dependency-Änderung korrekt.
        buildDependencies: {
            config: [
                __filename,
                path.resolve(__dirname, 'common.js'),
                // Paket A: tailwind.config.js steuert den Purge; ohne diesen
                // Eintrag serviert der Filesystem-Cache alte CSS-Transforms.
                path.resolve(__dirname, '..', 'tailwind.config.js'),
                path.resolve(__dirname, 'utils', 'environment.js'),
                path.resolve(__dirname, 'utils', 'plugins.js'),
                path.resolve(__dirname, '..', 'package.json'),
                path.resolve(__dirname, '..', 'package-lock.json')
            ]
        },
        compression: 'gzip',
        name: `production-cache`,
        version: 'production-1'
    },

    // SEO-optimierte Performance-Einstellungen
    performance: {
        hints: 'warning',
        maxEntrypointSize: 512000,
        maxAssetSize: 512000
    },

    // Sourcemaps werden erzeugt, aber nicht per sourceMappingURL verlinkt.
    // .htaccess blockiert direkte .map-Requests.
    devtool: 'hidden-source-map'
});
