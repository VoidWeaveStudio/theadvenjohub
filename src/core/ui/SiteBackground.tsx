"use client";

import { usePathname } from "next/navigation";
import {GAME_ROUTE} from "@/features/tanjo-rpg/shared/branding.mjs";

const PAGES = new Map([
  ["/", "store"],
  ["/marketplace", "marketplace"],
  ["/developer-library", "store"],
  ["/forum", "forum"],
  ["/about", "about"],
  ["/support", "support"],
  ["/sbs", "sbs"],
  [GAME_ROUTE, "store"],
  ["/tanjo-pets", "store"],
  ["/tanjo-rpg", "store"],
  ["/privacy", "winter"],
]);

export function SiteBackground() {
  const pathname = usePathname();
  const page = PAGES.get(pathname) ?? (pathname.startsWith("/games/") ? "winter" : undefined);

  return <div className="site-background" aria-hidden="true" data-season={page ? "holiday" : undefined} data-page={page} />;
}
