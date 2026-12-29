import type { Metadata } from "next";
import { headers } from "next/headers";
import { resolveLanguage } from "@/core/i18n/detect";
import DeveloperLibrary from "@/features/developer-library/DeveloperLibrary";
import { universalCopy } from "@/features/developer-library/universal-copy";
import { libraryCopy } from "@/features/developer-library/i18n";
import { catalog, releaseLedger, repositoryCatalog } from "@/features/developer-library/catalog";
export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const locale = resolveLanguage({ override: h.get("x-language"), cookie: h.get("cookie"), acceptLanguage: h.get("accept-language") });
  return { title: libraryCopy[locale].title + " | Tanjo Game Store", description: universalCopy[locale].intro };
}
export default function DeveloperLibraryPage() {
  return <DeveloperLibrary catalog={catalog} ledger={releaseLedger} repositories={repositoryCatalog} ratingsEnabled={process.env.DEVELOPER_LIBRARY_RATINGS_ENABLED === "true"} />;
}