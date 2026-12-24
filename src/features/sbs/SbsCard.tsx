"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";

export function SbsCard() {
  const { t } = useLanguage();

  return (
    <Link href="/sbs" prefetch={false} data-testid="sbs-launch"
      className="holiday-sbs-card group relative mb-8 flex w-full flex-col items-start gap-4 overflow-hidden rounded-3xl border border-[#6c5375] bg-[#201c34] p-4 text-[#f6f1ff] outline-none transition-[border-color,background-color] hover:border-[#eba6a5] hover:bg-[#292040] focus-visible:ring-2 focus-visible:ring-[#ffae92] sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-56 w-72 rounded-full bg-[#c386ff]/15 blur-3xl" />
      <span className="relative flex min-w-0 items-center gap-4">
        <img src="/sbs-assets/icon.svg" alt="" width={60} height={60} className="h-14 w-14 shrink-0 rounded-xl sm:h-[60px] sm:w-[60px]" />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-lg font-semibold tracking-tight sm:text-2xl">Step By Step <span className="holiday-sbs-label text-[#ffad95]">SBS</span></span>
            <span data-testid="sbs-free" className="rounded-full border border-[#54997b] px-2 py-0.5 text-xs font-medium text-[#b3f5cf]">{t("sbs.free")}</span>
          </span>
          <span className="holiday-sbs-desc mt-1 block break-words text-sm text-[#c9c0da]">{t("sbs.description")}</span>
        </span>
      </span>
      <span className="holiday-sbs-cta relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#f7c3b6] px-4 font-semibold text-[#291a30] transition-colors group-hover:bg-[#ffdfd2] sm:ml-auto">
        {t("sbs.open")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </Link>
  );
}
