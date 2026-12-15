import type { Metadata } from "next";
import { forbidden, unauthorized } from "next/navigation";
import { SearchParams } from "nuqs";
import { SectionCards } from "@/components/section-cards";
import { getDashboardStats } from "@/db/queries/user";
import { fetchUsers } from "@/lib/data/user";
import { getServerSession } from "@/lib/get-session";
import { canAccessDashboard } from "@/lib/roles";
import { searchParamsCacheUser } from "@/lib/search-params/search-user";
import DataTableUser from "./_components/table/data-table-user";

export const metadata: Metadata = {
  title: "Dashboard",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function DashboardPage({ searchParams }: PageProps) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) unauthorized();
  if (!canAccessDashboard(user.role)) forbidden();

  const resolvedSearchParams = await searchParams;
  const userSearch = searchParamsCacheUser.parse(resolvedSearchParams);

  const [{ data: usersData }, stats] = await Promise.all([
    fetchUsers(userSearch),
    getDashboardStats(user.role),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-2 md:gap-6 md:py-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground text-sm">
              Welcome back! Here&apos;s your admin overview and user management.
            </p>
          </div>

          <SectionCards stats={stats} viewerRole={user.role} />

          <section className="space-y-2.5">
            <h2 className="text-lg font-semibold">Users</h2>
            {usersData?.data && (
              <DataTableUser
                data={usersData.data}
                total={usersData.total}
                viewerRole={user.role}
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
