"use client";

import { RouteRecovery } from "../components/route-recovery";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/geist";
import "./globals.css";

export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <title>Page unavailable | PixelMart</title>
        <main><RouteRecovery retry={() => window.location.reload()} /></main>
      </body>
    </html>
  );
}
