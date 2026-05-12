import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow HMR / dev-only assets when you open the app from another device or host
  // (e.g. http://192.168.0.114:3000). Add more hostnames or globs if your IP changes.
  allowedDevOrigins: ["192.168.0.114"],
};

export default nextConfig;
