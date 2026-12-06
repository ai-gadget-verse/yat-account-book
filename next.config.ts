import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // AI エージェントに Next.js への報告下書きを作らせる機能。学習用プロジェクトでは不要なので無効にする
    // （false にすると next dev 起動時に AGENTS.md の該当ブロックが自動で削除される）
    agentFeedback: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
