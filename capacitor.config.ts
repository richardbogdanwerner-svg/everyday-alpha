import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Capacitor wraps the static phone build (mobile/out) into native Android and
 * iOS apps. The web files are bundled inside the app, so browser tools work
 * with no internet connection.
 */
const config: CapacitorConfig = {
  appId: "app.everyday.mobile",
  appName: "EVERYDAY",
  webDir: "mobile/out",
  backgroundColor: "#06050e",
  server: {
    androidScheme: "https",
  },
};

export default config;
