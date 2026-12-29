"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";
import { productionText } from "./client/production-i18n.js";
import { GAME_ROUTE,GAME_TITLE } from "../tanjo-rpg/shared/branding.mjs";

export function TanjoPetsCard(){
 const {language,t:translate}=useLanguage(),t=productionText[language];
 return <Link href={GAME_ROUTE} prefetch={false} data-testid="tanjo-pets-launch" className="group relative mb-8 flex w-full items-center gap-4 overflow-hidden rounded-3xl border border-[#a99bc4]/60 bg-gradient-to-br from-[#1c2647] via-[#282041] to-[#101a32] p-4 text-[#f8eddf] transition-colors hover:border-[#f5d494] focus-visible:ring-2 focus-visible:ring-[#f5d494] sm:gap-6 sm:p-5">
  <span className="relative flex shrink-0 items-center justify-center rounded-2xl border border-[#e8cc9b]/40 bg-[#171d35] p-2"><img src="/tanjo-pets-assets/characters/05-Selene.webp" alt="" width={100} height={100} className="h-[74px] w-[74px] object-contain sm:h-[100px] sm:w-[100px]"/></span>
  <span className="relative min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="text-xl font-semibold sm:text-2xl">{GAME_TITLE}</span><span className="mobile-quick-desktop-status rounded-full border border-emerald-400/50 bg-emerald-950/50 px-2 py-0.5 text-xs text-emerald-200">{t.free}</span><span className="mobile-quick-beta">{translate("store.closedBeta")}</span></span><span className="mobile-quick-desc mt-1 block text-sm text-[#ddd2ed]">{t.storeDescription}</span><span className="mobile-quick-cta mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#f2d4a2] to-[#c1a3e9] px-3 py-2 text-xs font-semibold text-[#201832] sm:hidden">{t.storePlay}<ArrowRight className="h-4 w-4" aria-hidden="true"/></span></span>
  <span className="relative hidden shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#f2d4a2] to-[#c1a3e9] px-4 py-3 font-semibold text-[#251c35] sm:inline-flex">{t.storePlay}<ArrowRight className="h-4 w-4" aria-hidden="true"/></span>
 </Link>;
}
