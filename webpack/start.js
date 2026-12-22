const path = require('path');
const { merge } = require('webpack-merge');
// Dev-Server: Svelte Dev-Mode (dev:true) + HMR, mode-getrieben - unabhängig
// von process.env.NODE_ENV und .env*-Dateien.
const common = require('./common')({ svelteDev: true });
const { paths, plugins } = require('./utils');

// Optional local API proxy. Only active when DEV_API_PROXY_TARGET is set in
// .env.local, so the default dev server behavior stays unchanged.
const devApiProxyTarget = (process.env.DEV_API_PROXY_TARGET || '').trim();
const vercelBypassSecret = (
    process.env.VERCEL_AUTOMATION_BYPASS_SECRET || ''
).trim();
const devApiProxy = devApiProxyTarget
    ? [
          {
              context: ['/api'],
              target: devApiProxyTarget,
              changeOrigin: true,
              secure: true,
              headers: {
                  // The backend checks the browser origin, not the target.
                  Origin: 'https://keymoji.wtf',
                  ...(vercelBypassSecret
                      ? {
                            'x-vercel-protection-bypass':
                                vercelBypassSecret
                        }
                      : {})
              }
          }
      ]
    : null;

module.exports = merge(common, {
    mode: 'development',
    stats: 'minimal',

    // DevServer v5 Konfiguration
    devServer: {
        allowedHosts: 'all',
        historyApiFallback: true,
        client: {
            overlay: false,
            progress: true
        },
        compress: true,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods':
                'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Headers':
                'X-Requested-With, content-type, Authorization'
        },
        hot: true,
        open: true,
        // 4200 instead of 8080: 8080 is commonly taken by local Docker.
        port: process.env.PORT || 4200,
        host: process.env.HOST || 'localhost',
        ...(devApiProxy ? { proxy: devApiProxy } : {}),
        static: {
            directory: paths.APP_PUBLIC,
            publicPath: '/',
            watch: true
        }
    },

    output: {
        filename: '[name].js',
        chunkFilename: '[name].chunk.js',
        path: paths.APP_BUILD_SRC,
        publicPath: '/'
    },

    module: {
        rules: [
            {
                test: /\.css$/,
                exclude: /node_modules/,
                use: [
                    'style-loader',
                    {
                        loader: 'css-loader',
                        options: {
                            importLoaders: 1
                        }
                    },
                    'postcss-loader'
                ]
            },
            {
                test: /\.(png|svg|jpg|jpeg|gif)$/i,
                type: 'asset/resource'
            },
            {
                test: /\.(woff|woff2|eot|ttf|otf)$/i,
                type: 'asset/resource'
            }
        ]
    },

    plugins: plugins.start,
    devtool: 'eval-cheap-module-source-map',

    cache: {
        type: 'filesystem',
        buildDependencies: {
            config: [__filename, path.resolve(__dirname, '..', 'tailwind.config.js')]
        }
    },

    optimization: {
        removeAvailableModules: false,
        removeEmptyChunks: false,
        splitChunks: false
    }
});
