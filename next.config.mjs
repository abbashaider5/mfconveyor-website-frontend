/** @type {import('next').NextConfig} */
const embeddingRuntime = [
  "./models/Xenova/jina-embeddings-v2-base-en/**/*",
  "./node_modules/onnxruntime-node/package.json",
  "./node_modules/onnxruntime-node/dist/**/*",
  "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/**/*",
  "./node_modules/onnxruntime-common/**/*",
];

const config = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  poweredByHeader: false,
  experimental: {
    cpus: 3,
    serverComponentsExternalPackages: [
      "@huggingface/transformers",
      "onnxruntime-node",
      "sharp",
    ],
    outputFileTracingIncludes: {
      "/api/chat": embeddingRuntime,
      "/api/admin/products": embeddingRuntime,
    },
  },
  webpack: (webpackConfig, { isServer }) => {
    if (isServer) {
      webpackConfig.externals = webpackConfig.externals || [];
      webpackConfig.externals.push("@huggingface/transformers", "onnxruntime-node");
    }
    return webpackConfig;
  },
};
export default config;
