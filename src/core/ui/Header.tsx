"use client";

import Link from "next/link";
import { Store, Tag, MessageSquare, Info, Headphones, Download, BookOpen, Ellipsis } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/core/i18n/LanguageContext";
import { LanguageSwitcher } from "@/core/i18n/LanguageSwitcher";
import { ThemeSwitcher } from "@/core/ui/ThemeSwitcher";
import { useAuth } from "@/core/auth/AuthProvider";
import { LoginButton } from "@/core/auth/components/LoginButton";
import { useDevice } from "@/core/lib/useDevice";

export function Header() {
  const pathname = usePathname();

  const router = useRouter();
  const { t } = useLanguage();
  const { userWallet, isAuthorized, walletMismatch, logout } = useAuth();
  const device = useDevice();

  const showAccount = isAuthorized && !!userWallet && !walletMismatch;
  const showDesktopDownload = !device.isMobile;

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useLayoutEffect(() => {
    const element = headerRef.current;
    if (!element) return;

    const applyHeight = () => {
      const height = Math.round(element.getBoundingClientRect().height);
      if (height > 0) {
        document.documentElement.style.setProperty("--header-height", `${height}px`);
      }
    };

    applyHeight();

    const observer = new ResizeObserver(applyHeight);
    observer.observe(element);

    return () => observer.disconnect();
  }, [mounted]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    router.push("/");
  };

  const truncateAddress = (addr: string) => `${addr.slice(0, 4)}...${addr.slice(-4)}`;

  const links = [
    { href: "/", label: "nav.store", icon: Store },
    { href: "/developer-library", label: "nav.developerLibrary", icon: BookOpen },
    { href: "/marketplace", label: "nav.marketplace", icon: Tag },
    { href: "/forum", label: "nav.forum", icon: MessageSquare },
    { href: "/about", label: "nav.about", icon: Info },
    { href: "/support", label: "nav.support", icon: Headphones },
  ];

  const showMobileNav = links.some((link) => pathname === link.href) || pathname.startsWith("/games/");
  if (!mounted) return null;

  return (
    <header
      ref={headerRef}
      data-site-header="true"
      className="sticky top-0 z-50 bg-surface/95 backdrop-blur-xl border-b border-border min-h-16 pt-safe px-safe"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-2 min-h-16 h-auto flex items-center justify-between gap-x-3">

        <Link
          href="/"
          className="seasonal-brand flex items-center gap-2 flex-shrink-0 z-50 min-h-[44px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-surface">
            <img src="/logo.png" alt={t("header.appName")} className="w-full h-full object-contain opacity-85 brightness-90" />
          </div>
          <span className="text-lg font-semibold text-foreground tracking-tight whitespace-nowrap">{t("header.appName")}<small className="mobile-brand-caption" aria-hidden="true">GAME STORE</small></span>
        </Link>

        <nav className="seasonal-nav hidden md:flex items-center gap-1 justify-center flex-1 min-w-0 px-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`px-2 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${pathname === link.href
                ? "bg-surface text-foreground"
                : "text-text-secondary hover:text-foreground hover:bg-surface/50"
                }`}
            >
              <link.icon className="seasonal-nav-icon" aria-hidden="true" />
              {t(link.label)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="seasonal-actions hidden md:flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />

            {showDesktopDownload && (
              <a
                href="/api/client/download"
                download="TANJO-Client-latest.exe"
                className="seasonal-download btn-secondary px-3 sm:px-4 py-1.5 text-sm font-medium whitespace-nowrap"
              >
                <Download className="seasonal-download-icon" aria-hidden="true" />
                {t("header.downloadApp")}
              </a>
            )}

            {showAccount ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/profile"
                  className="btn-primary px-3 sm:px-4 py-1.5 text-sm font-medium whitespace-nowrap"
                >
                  {truncateAddress(userWallet!)}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs text-text-secondary hover:text-red-400 transition-colors px-2 min-h-[44px]"
                  title={t("header.logout")}
                >
                  ✕
                </button>
              </div>
            ) : (
              <LoginButton className="holiday-primary" />
            )}
          </div>

          <button
            className="seasonal-menu-toggle md:hidden p-2 text-foreground hover:bg-surface rounded-lg flex-shrink-0 z-50 relative tap-target"
            aria-label={t("header.openMenu")}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileMenuOpen && createPortal(
          <div
            className="seasonal-menu-portal md:hidden fixed left-0 right-0 bottom-0 z-[60]"
            style={{ top: "var(--header-height, 64px)" }}
          >
            <div className="absolute inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
            <div className="seasonal-menu-panel relative h-full overflow-y-auto overscroll-contain bg-zinc-900 border-b border-zinc-700 pb-safe">
              <div className="px-4 py-6 space-y-3">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={`seasonal-menu-link block px-4 py-4 rounded-xl text-lg font-semibold transition-colors ${pathname === link.href
                      ? "bg-primary text-white"
                      : "text-foreground bg-zinc-800 hover:bg-zinc-700"
                      }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <link.icon className="seasonal-nav-icon" aria-hidden="true" />
              {t(link.label)}
                  </Link>
                ))}

                <div className="flex items-center justify-between gap-3 px-1 pt-2">
                  <ThemeSwitcher />
                  <LanguageSwitcher />
                </div>

                {showDesktopDownload && (
                  <a
                    href="/api/client/download"
                    download
                    className="seasonal-menu-link block w-full text-center px-4 py-4 rounded-xl border border-zinc-700 text-foreground font-semibold hover:bg-zinc-800 transition-colors bg-zinc-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t("header.downloadApp")}
                  </a>
                )}

                {showAccount ? (
                  <div className="space-y-3 pt-2">
                    <Link
                      href="/profile"
                      className="block w-full text-center px-4 py-4 rounded-xl btn-primary font-semibold text-white"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {truncateAddress(userWallet!)}
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-center px-4 py-4 rounded-xl bg-red-600/20 text-red-400 font-semibold hover:bg-red-600/30 transition-colors"
                    >
                      {t("header.logout")}
                    </button>
                  </div>
                ) : (
                  <div className="pt-2">
                    <LoginButton className="w-full justify-center" />
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
      {showMobileNav && createPortal(
        <nav className="mobile-bottom-nav" hidden={mobileMenuOpen} aria-label={t("header.openMenu")}>
          {links.slice(0, 4).map((link) => (
            <Link key={link.href} href={link.href} aria-label={t(link.label)} aria-current={pathname === link.href || (link.href === "/" && pathname.startsWith("/games/")) ? "page" : undefined}>
              <link.icon aria-hidden="true" />
              <span>{t(link.href === "/marketplace" ? "nav.marketShort" : link.label)}</span>
            </Link>
          ))}
          <button type="button" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(true)}>
            <Ellipsis aria-hidden="true" /><span>{t("nav.more")}</span>
          </button>
        </nav>, document.body
      )}
    </header>
  );
}
