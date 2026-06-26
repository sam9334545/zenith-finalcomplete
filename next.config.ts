import type { NextConfig } from "next";
import CopyWebpackPlugin from "copy-webpack-plugin";
import path from "path";

const cesiumSource = "node_modules/cesium/Build/Cesium";
const cesiumBaseUrl = "/_cesium";

const nextConfig: NextConfig = {
  /* ─── React & Compiler ─────────────────────────────── */
  reactStrictMode: true,
  output: "standalone",

  /* ─── Cesium static assets must be served from a       */
  /*     predictable public path at runtime.              */
  webpack(config, { isServer, webpack }) {
    if (!isServer) {
      /* Tell Cesium where its own static assets live. */
      config.plugins.push(
        new webpack.DefinePlugin({
          CESIUM_BASE_URL: JSON.stringify(cesiumBaseUrl),
        })
      );

      /* Copy Cesium static asset bundles into /public/_cesium */
      config.plugins.push(
        new CopyWebpackPlugin({
          patterns: [
            {
              from: path.join(cesiumSource, "Workers"),
              to: path.join(__dirname, "public", "_cesium", "Workers"),
            },
            {
              from: path.join(cesiumSource, "ThirdParty"),
              to: path.join(__dirname, "public", "_cesium", "ThirdParty"),
            },
            {
              from: path.join(cesiumSource, "Assets"),
              to: path.join(__dirname, "public", "_cesium", "Assets"),
            },
            {
              from: path.join(cesiumSource, "Widgets"),
              to: path.join(__dirname, "public", "_cesium", "Widgets"),
            },
          ],
        })
      );

      /* Cesium uses dynamic requires internally — suppress */
      /* the "Critical dependency" webpack warning.         */
      config.module.unknownContextCritical = false;
      config.module.unknownContextRegExp =
        /\/cesium\/Source\/Core\/buildModuleUrl\.js/;
    }

    /* Allow cesium ESM to be bundled properly */
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      url: false,
    };

    return config;
  },

  /* ─── Cesium Workers are ES modules — treat them as    */
  /*     separate chunks, not inlined.                    */
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-tabs",
      "@radix-ui/react-tooltip",
    ],
  },

  /* ─── Image domains (NASA, NOAA thumbnails)            */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "apod.nasa.gov",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  outputFileTracingRoot: __dirname,

  /* ─── Headers: allow SharedArrayBuffer for Cesium      */
  /*     web workers + SGP4 worker COOP/COEP requirements */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
    ];
  },

  /* ─── Turbopack config (dev only)                      */
  turbopack: {
    rules: {
      "*.worker.ts": {
        loaders: ["ts-loader"],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
