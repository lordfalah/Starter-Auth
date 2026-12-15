"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  CalendarIcon,
  CheckCircle2,
  Ellipsis,
  Shield,
  Text,
  UserIcon,
  XCircle,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
import type { TUserRow } from "@/lib/data/user";
import { getVisibleRolesForViewer, ROLE_LABELS } from "@/lib/roles";
import type { DataTableRowAction } from "@/types/data-table";

interface GetUsersTableColumnsProps {
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<TUserRow> | null>
  >;
  viewerRole?: string | null;
}

export function getUsersTableColumns({
  setRowAction,
  viewerRole,
}: GetUsersTableColumnsProps): ColumnDef<TUserRow>[] {
  const visibleRoles = getVisibleRolesForViewer(viewerRole);
  const roleOptions = visibleRoles.map((roleValue) => ({
    label: ROLE_LABELS[roleValue],
    value: roleValue,
    icon: roleValue === "user" ? UserIcon : Shield,
  }));
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 40,
    },
    {
      id: "no",
      header: "No",
      cell: ({ row }) => row.index + 1,
      size: 32,
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="User" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <UserAvatar
            name={row.original.name}
            image={row.original.image}
            className="size-8"
          />
          <span className="font-medium text-wrap break-all">
            {row.original.name}
          </span>
        </div>
      ),
      meta: {
        label: "Name / Email",
        placeholder: "Search name or email...",
        variant: "text",
        icon: Text,
      },
      enableColumnFilter: true,
      enableSorting: true,
    },
    {
      id: "email",
      accessorKey: "email",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Email" />
      ),
      cell: ({ row }) => (
        <div className="text-muted-foreground max-w-56 truncate">
          {row.original.email}
        </div>
      ),
      meta: {
        label: "Email",
      },
      enableSorting: true,
    },
    {
      id: "emailVerified",
      accessorKey: "emailVerified",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      cell: ({ row }) => {
        const verified = row.original.emailVerified;
        return (
          <Badge
            variant={verified ? "default" : "secondary"}
            className={
              verified
                ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
                : "bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-400"
            }
          >
            {verified ? (
              <>
                <CheckCircle2 className="mr-1 size-3.5" />
                Verified
              </>
            ) : (
              <>
                <XCircle className="mr-1 size-3.5" />
                Unverified
              </>
            )}
          </Badge>
        );
      },
      meta: {
        label: "Status",
        variant: "multiSelect",
        options: [
          {
            label: "Verified",
            value: "true",
            icon: CheckCircle2,
          },
          {
            label: "Unverified",
            value: "false",
            icon: XCircle,
          },
        ],
      },
      enableColumnFilter: true,
      enableSorting: true,
    },
    {
      id: "role",
      accessorKey: "role",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Role" />
      ),
      cell: ({ row }) => {
        const role = row.original.role;
        if (!role) return <span className="text-muted-foreground">-</span>;
        return (
          <Badge variant="outline">
            <Shield className="mr-1 size-3" />
            {ROLE_LABELS[role] ?? role}
          </Badge>
        );
      },
      meta: {
        label: "Role",
        variant: "multiSelect",
        options: roleOptions,
      },
      enableColumnFilter: true,
      enableSorting: true,
    },
    {
      id: "createdAt",
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Joined At" />
      ),
      cell: ({ cell }) => formatDate(cell.getValue<Date>()),
      meta: {
        label: "Joined At",
        variant: "dateRange",
        icon: CalendarIcon,
      },
      enableColumnFilter: true,
      enableSorting: true,
    },
    {
      id: "actions",
      cell: function Cell({ row }) {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="Open menu"
                variant="ghost"
                className="data-[state=open]:bg-muted flex size-8 p-0"
              >
                <Ellipsis className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                onSelect={() => {
                  navigator.clipboard.writeText(row.original.email);
                  toast.success("Email copied to clipboard");
                }}
              >
                Copy Email
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  navigator.clipboard.writeText(row.original.id);
                  toast.success("User ID copied to clipboard");
                }}
              >
                Copy User ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setRowAction({ row, variant: "delete" })}
              >
                Delete
                <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      size: 40,
    },
  ];
}
