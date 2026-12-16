import path from "node:path";
import type { NextConfig } from "next";

// Static build for the phone app. It writes plain HTML, CSS and JavaScript
// into mobile/out. Capacitor wraps that folder into the Android and iOS apps.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    root: path.join(__dirname, ".."),
  },
};

export default nextConfig;
