"use client";

import betterAuthLogo from "@/assets/better_auth_logo.png";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/user-avatar";
import type { UserRole } from "@/db/schema";
import type { User } from "@/lib/auth";
import { canAccessDashboard, ROLE_LABELS } from "@/lib/roles";
import { IconDashboard, IconUser } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AppSidebarProps {
  user: User | null;
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const isAdmin = canAccessDashboard(user?.role);

  const navItems = [
    ...(isAdmin
      ? [
          {
            title: "Dashboard",
            url: "/dashboard",
            icon: IconDashboard,
          },
        ]
      : []),
    {
      title: "Profile",
      url: "/profile",
      icon: IconUser,
    },
  ];

  const roleLabel =
    user?.role && user.role in ROLE_LABELS
      ? ROLE_LABELS[user.role as UserRole]
      : user?.role;

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={isAdmin ? "/dashboard" : "/profile"}>
                <div className="bg-muted/60 flex size-8 shrink-0 items-center justify-center rounded-md border p-1">
                  <Image
                    src={betterAuthLogo}
                    alt="Auth Starter Logo"
                    width={24}
                    height={24}
                    className="object-contain dark:invert"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Auth Starter</span>
                  <span className="text-muted-foreground truncate text-xs">
                    Admin &amp; Auth Template
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <Icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {user && (
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild tooltip={user.name}>
                <Link href="/profile">
                  <UserAvatar
                    name={user.name}
                    image={user.image}
                    className="size-8 rounded-lg"
                  />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="text-muted-foreground truncate text-xs">
                      {user.email}
                    </span>
                  </div>
                  {roleLabel && (
                    <Badge
                      variant="secondary"
                      className="ml-auto shrink-0 text-[10px]"
                    >
                      {roleLabel}
                    </Badge>
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
