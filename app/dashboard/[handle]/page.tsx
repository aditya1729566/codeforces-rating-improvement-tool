import { Shell } from "@/components/Shell";
import { DashboardClient } from "./DashboardClient";

interface DashboardPageProps {
  params: Promise<{
    handle: string;
  }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { handle } = await params;

  return (
    <Shell>
      <DashboardClient handle={decodeURIComponent(handle)} />
    </Shell>
  );
}
