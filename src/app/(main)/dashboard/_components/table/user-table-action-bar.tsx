"use client";

import type { Table } from "@tanstack/react-table";
import { Download, Trash2 } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DataTableActionBar,
  DataTableActionBarAction,
  DataTableActionBarSelection,
} from "@/components/data-table/data-table-action-bar";
import { Separator } from "@/components/ui/separator";
import { fetchDeleteUsers, type TUserRow } from "@/lib/data/user";
import { exportTableToCSV } from "@/lib/export";

type Action = "export" | "delete";

interface UserTableActionBarProps {
  table: Table<TUserRow>;
}

export function UserTableActionBar({ table }: UserTableActionBarProps) {
  const rows = table.getFilteredSelectedRowModel().rows;
  const [isPending, startTransition] = React.useTransition();
  const [currentAction, setCurrentAction] = React.useState<Action | null>(null);
  const router = useRouter();

  const getIsActionPending = React.useCallback(
    (action: Action) => isPending && currentAction === action,
    [isPending, currentAction],
  );

  const onUserExport = React.useCallback(() => {
    setCurrentAction("export");
    startTransition(() => {
      exportTableToCSV(table, {
        filename: "users",
        excludeColumns: ["select", "actions"],
        onlySelected: true,
      });
    });
  }, [table]);

  const onUserDelete = React.useCallback(() => {
    setCurrentAction("delete");
    startTransition(async () => {
      const { data, message } = await fetchDeleteUsers({
        ids: rows.map((row) => row.original.id),
      });

      if (!data || data === 0) {
        toast.error(message);
        return;
      }
      toast.success(`Users deleted total ${data}`, { position: "top-center" });
      table.toggleAllRowsSelected(false);
      router.refresh();
    });
  }, [router, rows, table]);

  return (
    <DataTableActionBar table={table} visible={rows.length > 0}>
      <DataTableActionBarSelection table={table} />
      <Separator
        orientation="vertical"
        className="hidden data-[orientation=vertical]:h-5 sm:block"
      />
      <div className="flex items-center gap-1.5">
        <DataTableActionBarAction
          size="icon"
          tooltip="Export Users"
          isPending={getIsActionPending("export")}
          onClick={onUserExport}
        >
          <Download />
        </DataTableActionBarAction>
        <DataTableActionBarAction
          size="icon"
          tooltip="Delete Users"
          isPending={getIsActionPending("delete")}
          onClick={onUserDelete}
        >
          <Trash2 />
        </DataTableActionBarAction>
      </div>
    </DataTableActionBar>
  );
}
