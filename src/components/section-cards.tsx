import {
  IconShieldCheck,
  IconUserCheck,
  IconUserExclamation,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SectionCardsProps {
  stats: {
    totalUsers: number;
    verifiedUsers: number;
    unverifiedUsers: number;
    recentUsers: number;
  };
  viewerRole?: string | null;
}

export function SectionCards({ stats, viewerRole }: SectionCardsProps) {
  const isSuperAdmin = viewerRole === "super_admin";
  const verificationRate =
    stats.totalUsers > 0
      ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100)
      : 0;

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Users</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats.totalUsers}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconUsers className="size-3.5" />
              {isSuperAdmin ? "User & Admin" : "User Only"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            <IconShieldCheck className="size-4" />
            {isSuperAdmin ? "Super Admin Scope" : "Admin Scope"}
          </div>
          <div className="text-muted-foreground">
            {isSuperAdmin
              ? "Menampilkan akun User dan Admin"
              : "Menampilkan akun User saja"}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Verified Users</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats.verifiedUsers}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconUserCheck className="size-3.5" />
              {verificationRate}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Email terverifikasi <IconUserCheck className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Akun aktif yang sudah verifikasi email
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Unverified Users</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats.unverifiedUsers}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconUserExclamation className="size-3.5" />
              Pending
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Menunggu verifikasi <IconUserExclamation className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Akun yang belum verifikasi email
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>New Users (7d)</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {stats.recentUsers}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconUserPlus className="size-3.5" />
              Last 7 days
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Pendaftar baru <IconUserPlus className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Bergabung dalam 7 hari terakhir
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
