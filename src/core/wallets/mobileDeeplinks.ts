import type { WalletBrowser } from "@/core/lib/device";

export const MOBILE_WALLET_ADAPTER_NAME = "Mobile Wallet Adapter";

export interface MobileWalletLink {
  id: WalletBrowser;
  label: string;
  hintKey: string;
  iosStoreUrl: string;
  androidStoreUrl: string;
  buildBrowseUrl: (target: string) => string;
}

export const MOBILE_WALLET_LINKS: MobileWalletLink[] = [
  {
    id: "phantom",
    label: "Phantom",
    hintKey: "auth.walletHint.phantom",
    iosStoreUrl: "https://apps.apple.com/app/phantom-crypto-wallet/id1598432977",
    androidStoreUrl: "https://play.google.com/store/apps/details?id=app.phantom",
    buildBrowseUrl: (target) =>
      `https://phantom.app/ul/browse/${encodeURIComponent(target)}?ref=${encodeURIComponent(originOf(target))}`,
  },
  {
    id: "solflare",
    label: "Solflare",
    hintKey: "auth.walletHint.solflare",
    iosStoreUrl: "https://apps.apple.com/app/solflare/id1580902717",
    androidStoreUrl: "https://play.google.com/store/apps/details?id=com.solflare.mobile",
    buildBrowseUrl: (target) =>
      `https://solflare.com/ul/v1/browse/${encodeURIComponent(target)}?ref=${encodeURIComponent(originOf(target))}`,
  },
  {
    id: "okx",
    label: "OKX Wallet",
    hintKey: "auth.walletHint.okx",
    iosStoreUrl: "https://apps.apple.com/app/id1327268470",
    androidStoreUrl: "https://play.google.com/store/apps/details?id=com.okinc.okex.gp",
    buildBrowseUrl: (target) =>
      `https://web3.okx.com/download?deeplink=${encodeURIComponent(
        `okx://wallet/dapp/url?dappUrl=${encodeURIComponent(target)}`
      )}`,
  },
];

function originOf(target: string): string {
  try {
    return new URL(target).origin;
  } catch {
    return "";
  }
}

export function getSafeBrowseTarget(): string | null {
  if (typeof window === "undefined") return null;

  const { origin, pathname, protocol } = window.location;
  if (protocol !== "https:") return null;

  if (pathname === '/beyond-the-veil/connect') {
    const query = new URLSearchParams(window.location.search);
    const safe = new URLSearchParams();
    const lang = query.get('lang');
    const boost = query.get('boost');
    if (lang && /^(en|ru|be|es|it|zh|zh-tw|ja|ko|vi|id|fil)$/.test(lang)) safe.set('lang', lang);
    if (boost === 'half' || boost === 'instant') safe.set('boost', boost);
    return `${origin}${pathname}${safe.size ? '?' + safe.toString() : ''}`;
  }
  return `${origin}${pathname}`;
}

export function getStoreUrl(link: MobileWalletLink, isIOS: boolean): string {
  return isIOS ? link.iosStoreUrl : link.androidStoreUrl;
}
