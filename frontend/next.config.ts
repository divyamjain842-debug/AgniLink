import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "hypertube-nodejs-sdk",
    "@graft/npm-produce-service",
    "@graft/npm-buyer-service",
    "@graft/npm-order-service",
    "@graft/npm-price-insights-service",
  ],
};

export default nextConfig;
