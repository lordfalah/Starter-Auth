import { ModeToggle } from "@/components/mode-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { UserDropdown } from "@/components/user-dropdown";
import type { Session } from "@/lib/auth";
import { getServerSession } from "@/lib/get-session";
import { Suspense } from "react";

export async function Navbar() {
  const session = getServerSession();

  return (
    <header className="bg-background flex h-14 shrink-0 items-center justify-between border-b px-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <span className="text-sm font-semibold">Auth Starter</span>
      </div>
      <div className="flex items-center gap-2">
        <ModeToggle />

        <Suspense fallback={<Skeleton className="h-9 w-28" />}>
          <AvatarUser auth={session} />
        </Suspense>
      </div>
    </header>
  );
}

export async function AvatarUser({ auth }: { auth: Promise<Session | null> }) {
  const session = await auth;

  return session ? (
    <UserDropdown user={session.user} />
  ) : (
    <Skeleton className="h-9 w-28" />
  );
}
