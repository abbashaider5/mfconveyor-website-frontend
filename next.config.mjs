/** @type {import('next').NextConfig} */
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
