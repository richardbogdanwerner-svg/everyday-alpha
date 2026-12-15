"use client";

import * as React from "react";

/**
 * Registers the service worker in production. Doing this turns EVERYDAY into an
 * installable app: the browser offers "Install" on a computer and "Add to Home
 * screen" on a phone.
 */
export function ServiceWorker() {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Installation still works without the worker; only offline support is lost.
      });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
