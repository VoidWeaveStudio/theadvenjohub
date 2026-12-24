"use client";

import { usePathname } from "next/navigation";

const PAGES = new Map([
  ["/", "store"],
  ["/marketplace", "marketplace"],
  ["/forum", "forum"],
  ["/about", "about"],
  ["/support", "support"],
  ["/sbs", "sbs"],
  ["/privacy", "winter"],
]);

export function SiteBackground() {
  const pathname = usePathname();
  const page = PAGES.get(pathname) ?? (pathname.startsWith("/games/") ? "winter" : undefined);

  return <div className="site-background" aria-hidden="true" data-season={page ? "holiday" : undefined} data-page={page} />;
}
