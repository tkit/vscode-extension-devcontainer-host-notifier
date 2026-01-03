/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    mode: 'none',
    target: 'node',
    node: {
        __dirname: false,
    },
    entry: {
        extension: './src/extension.ts'
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].js',
        libraryTarget: 'commonjs',
        devtoolModuleFilenameTemplate: '../[resource-path]'
    },
    externals: {
        'vscode': 'commonjs vscode'
    },
    resolve: {
        extensions: ['.ts', '.js']
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                exclude: /node_modules/,
                use: [
                    {
                        loader: 'ts-loader'
                    }
                ]
            }
        ]
    },
    plugins: [
        new CopyPlugin({
            patterns: [
                {
                    from: 'node_modules/node-notifier/vendor',
                    to: 'vendor',
                    globOptions: {
                        ignore: ['**/mac.noindex/**']
                    },
                    noErrorOnMissing: true
                }
            ],
        }),
        {
            apply: (compiler) => {
                compiler.hooks.afterEmit.tap('PermissionsPlugin', (compilation) => {
                    const fs = require('fs');
                    const path = require('path');
                    const outputPath = compilation.options.output.path;

                    // Binaries to chmod
                    const binaries = [
                        'vendor/snoreToast/snoretoast-x64.exe',
                        'vendor/snoreToast/snoretoast-x86.exe',
                        'vendor/notifu/notifu64.exe',
                        'vendor/notifu/notifu.exe'
                    ];

                    binaries.forEach(bin => {
                        const binPath = path.join(outputPath, bin);
                        if (fs.existsSync(binPath)) {
                            try {
                                fs.chmodSync(binPath, '755');
                                console.log(`Fixed permissions for: ${bin}`);
                            } catch (e) {
                                console.warn(`Failed to chmod ${bin}: ${e.message}`);
                            }
                        }
                    });
                });
            }
        }
    ],
    devtool: 'nosources-source-map',
    infrastructureLogging: {
        level: 'log',
        debug: /.*/
    }
};
