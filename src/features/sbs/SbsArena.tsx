"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";
import { arenaMarkup } from "./markup";
import { startArenaStream } from "./live-client.mjs";

type ArenaControls = { setLanguage: (language: string) => void; dispose: () => void };

export function SbsArena({ liveUrl, devLocal = false }: { liveUrl?: string; devLocal?: boolean }) {
  const { language, t } = useLanguage();
  const host = useRef<HTMLDivElement>(null);
  const currentLanguage = useRef(language);
  const controls = useRef<ArenaControls | undefined>(undefined);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    currentLanguage.current = language;
    controls.current?.setLanguage(language);
  }, [language]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });
    const body = document.createElement("div");
    body.className = "sbs-body";
    body.innerHTML = arenaMarkup;
    const sheets = ["/sbs-assets/style.css", "/sbs-assets/arena-style.css"].map(href => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      return link;
    });
    root.replaceChildren(...sheets, body);
    let disposed = false;
    void import("./runtime/app.js").then(({ startSbs }) => {
      if (disposed) return;
      controls.current = startSbs(root, { language: currentLanguage.current, apiPath: "/api/sbs/arena", pollMs: devLocal ? 10_000 : 120_000, streamFactory: liveUrl ? update => startArenaStream(liveUrl, update) : undefined });
      setState("ready");
    }).catch(() => {
      if (!disposed) {
        root.replaceChildren();
        setState("error");
      }
    });
    return () => {
      disposed = true;
      controls.current?.dispose();
      controls.current = undefined;
      root.replaceChildren();
    };
  }, [liveUrl, devLocal]);

  return (
    <section aria-label="Step By Step">
      <Link href="/" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-secondary hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />{t("common.backToStore")}
      </Link>
      {state !== "ready" && <p role="status" className="mb-3 text-sm text-text-secondary">{t(state === "error" ? "sbs.unavailable" : "sbs.loading")}</p>}
      <div ref={host} data-testid="sbs-arena" className="min-w-0 overflow-clip rounded-2xl border border-[#514562]" />
    </section>
  );
}
