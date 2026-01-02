const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;

// =============================================================================
// SPA Configuration
// SPA_NAME must use underscores (no hyphens) - validated by spa-validator
// =============================================================================
const SPA_NAME = 'billing_core';
const SPA_PORT = 3205;

// =============================================================================
// SHARED DEPS - Versions MUST match pnpm-workspace.yaml catalog exactly
// Source of truth: /pnpm-workspace.yaml → catalog section
// To update: change catalog, run `pnpm install`, update all webpack.config.js
// =============================================================================
const SHARED_DEPS = {
  react: { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-dom': { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-router-dom': { singleton: true, requiredVersion: '7.9.4', eager: true },
  zustand: { singleton: true, requiredVersion: '5.0.2', eager: true },
  '@zyp/auth-store': { singleton: true, eager: true },
  '@zyp/ui-core': { singleton: true, eager: true },
};

// =============================================================================
// Entry points MUST match manifest.json - validated by spa-validator
// Core SPA uses: PublicHome, UserHome, AdminHome
// =============================================================================
const EXPOSES = {
  './PublicHome': './src/dashboards/PublicHome.tsx',
  './UserHome': './src/dashboards/UserHome.tsx',
  './AdminHome': './src/dashboards/AdminHome.tsx',
};

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    entry: './src/main.tsx',

    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProduction ? 'static/js/[name].[contenthash].js' : 'static/js/[name].js',
      chunkFilename: isProduction ? 'static/js/[name].[contenthash].js' : 'static/js/[name].js',
      publicPath: '/',
      clean: true,
    },

    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },

    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: {
            loader: 'ts-loader',
            options: {
              transpileOnly: true, // Required since tsconfig has noEmit: true
            },
          },
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader', 'postcss-loader'],
        },
        {
          test: /\.(png|jpg|jpeg|gif|svg)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'static/images/[name].[hash][ext]',
          },
        },
        {
          test: /\.(woff|woff2|eot|ttf|otf)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'static/fonts/[name].[hash][ext]',
          },
        },
      ],
    },

    plugins: [
      new ModuleFederationPlugin({
        name: SPA_NAME,
        filename: 'remoteEntry.js',
        exposes: EXPOSES,
        shared: SHARED_DEPS,
      }),
      new HtmlWebpackPlugin({
        template: './index.html',
      }),
    ],

    optimization: {
      minimize: isProduction,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: {
              drop_console: isProduction,
            },
          },
        }),
      ],
      splitChunks: {
        chunks: 'async', // Don't break MF shared deps
      },
    },

    devServer: {
      port: SPA_PORT,
      host: 'localhost',
      hot: true,
      historyApiFallback: true,
      headers: {
        // CORS headers REQUIRED for Module Federation
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
      },
      proxy: [
        {
          context: ['/api'],
          target: 'http://localhost:3206',
          changeOrigin: true,
        },
      ],
    },

    devtool: isProduction ? 'source-map' : 'eval-source-map',

    stats: {
      colors: true,
      modules: false,
      children: false,
    },
  };
};
