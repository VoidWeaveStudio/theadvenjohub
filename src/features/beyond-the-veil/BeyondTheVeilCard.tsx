"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";

export function BeyondTheVeilCard() {
  const { t } = useLanguage();
  return (
    <Link href="/beyond-the-veil" prefetch={false} data-testid="beyond-the-veil-card" className="mobile-veil-card holiday-game-card group card card-hover flex min-h-36 flex-col justify-between overflow-hidden hover:border-primary/50 hover:shadow-xl">
      <div className="mobile-veil-art"><span className="mobile-veil-badge">WEB</span><strong>Beyond the Veil</strong></div>
      <div className="holiday-card-caption flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="text-lg font-bold text-foreground group-hover:text-primary">Beyond the Veil</h3>
        <p className="mobile-veil-description text-sm text-text-secondary">{t("store.btvDescription")}</p>
        <div className="holiday-game-price mt-auto flex items-center justify-between border-t border-border pt-3">
          <span className="text-xs font-semibold text-text-secondary">{t("store.closedBeta")}</span>
          <span className="holiday-game-arrow flex h-8 w-8 items-center justify-center rounded-full bg-surface-elevated"><ArrowRight size={16} aria-hidden="true" /></span>
        </div>
      </div>
    </Link>
  );
}
