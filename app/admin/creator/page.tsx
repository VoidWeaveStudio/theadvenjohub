import CreatorAdmin from "@/features/creator-platform/ui/CreatorAdmin";
import { requireCreatorPage } from "@/features/creator-platform/server/closed-platform";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page() {
    const session = await requireCreatorPage();
    return <CreatorAdmin expectedWallet={session.wallet} />;
}
