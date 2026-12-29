import ProjectEditor from "@/features/creator-platform/ui/ProjectEditor";
import { requireCreatorPage } from "@/features/creator-platform/server/closed-platform";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    await requireCreatorPage();
    const { id } = await params;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
    return <ProjectEditor id={id} />;
}
