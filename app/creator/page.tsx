import CreatorCabinet from "@/features/creator-platform/ui/CreatorCabinet";
import { requireCreatorPage } from "@/features/creator-platform/server/closed-platform";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page() {
    await requireCreatorPage();
    return <CreatorCabinet />;
}
