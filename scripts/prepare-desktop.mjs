// Copies the built Next.js standalone server, static assets and public files
// into electron-app/runtime so Electron can start the app without Node.js.
// Usage: node scripts/prepare-desktop.mjs (run after "next build")
import { cp, mkdir, rm, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const standalone = path.join(root, ".next", "standalone");
const runtime = path.join(root, "electron-app", "runtime");

async function exists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

if (!(await exists(path.join(standalone, "server.js")))) {
  console.error("Missing .next/standalone/server.js. Run \"npm run build\" first and check that next.config.ts has output: \"standalone\".");
  process.exit(1);
}

await rm(runtime, { recursive: true, force: true });
await mkdir(runtime, { recursive: true });
await cp(standalone, runtime, { recursive: true });

const staticDir = path.join(root, ".next", "static");
if (await exists(staticDir)) {
  await mkdir(path.join(runtime, ".next"), { recursive: true });
  await cp(staticDir, path.join(runtime, ".next", "static"), { recursive: true });
}

const publicDir = path.join(root, "public");
if (await exists(publicDir)) {
  await cp(publicDir, path.join(runtime, "public"), { recursive: true });
}

console.log("Desktop runtime is ready in electron-app/runtime");
