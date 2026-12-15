"use client";

import { useMemo, useState } from "react";
import { parseAsInteger, useQueryStates } from "nuqs";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableSortList } from "@/components/data-table/data-table-sort-list";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import type { TUserRow } from "@/lib/data/user";
import type { DataTableRowAction } from "@/types/data-table";
import { DeleteUsersDialog } from "./delete-user-dialog";
import { UserTableActionBar } from "./user-table-action-bar";
import { getUsersTableColumns } from "./users-table-columns";

const DataTableUser: React.FC<{
  data: Array<TUserRow>;
  total: number;
  viewerRole?: string | null;
}> = ({ data, total, viewerRole }) => {
  const [rowAction, setRowAction] =
    useState<DataTableRowAction<TUserRow> | null>(null);

  const columns = useMemo(
    () =>
      getUsersTableColumns({
        setRowAction,
        viewerRole,
      }),
    [viewerRole],
  );

  const [params] = useQueryStates({
    userPage: parseAsInteger.withDefault(1),
    userPerPage: parseAsInteger.withDefault(10),
  });

  const currentPage = params.userPage;
  const currentPerPage = params.userPerPage;

  const calculatedPageCount = useMemo(() => {
    if (total === 0) return 1;
    return Math.ceil(total / currentPerPage);
  }, [total, currentPerPage]);

  const { table } = useDataTable({
    data,
    columns,
    pageCount: calculatedPageCount,
    queryKeys: {
      page: "userPage",
      perPage: "userPerPage",
      sort: "userSort",
    },
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      columnPinning: { right: ["actions"] },
      pagination: {
        pageIndex: currentPage - 1,
        pageSize: currentPerPage,
      },
    },
    shallow: false,
    clearOnDefault: true,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataTable table={table} actionBar={<UserTableActionBar table={table} />}>
        <DataTableToolbar table={table}>
          <DataTableSortList table={table} align="start" />
        </DataTableToolbar>
      </DataTable>

      <DeleteUsersDialog
        open={rowAction?.variant === "delete"}
        onOpenChange={() => setRowAction(null)}
        users={rowAction?.row.original ? [rowAction.row.original] : []}
        showTrigger={false}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
      />
    </>
  );
};

export default DataTableUser;
