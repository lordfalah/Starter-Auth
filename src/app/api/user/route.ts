import db from "@/db";
import { queryUsersWithFilters } from "@/db/queries/user";
import { user } from "@/db/schema";
import ActionErrorHandler from "@/lib/action-error-handler";
import { getErrorMessage } from "@/lib/handle-error";
import { canAccessDashboard, getVisibleRolesForViewer } from "@/lib/roles";
import { loadSearchParamsUser } from "@/lib/search-params/search-user";
import { withAuth } from "@/lib/with-auth";
import { and, inArray, ne } from "drizzle-orm";
import { NextResponse } from "next/server";

export const GET = withAuth(async (req) => {
  try {
    const viewerRole = req.auth.user.role;
    if (!canAccessDashboard(viewerRole)) {
      return NextResponse.json(
        {
          status: false,
          errors: null,
          message: "Forbidden access",
        },
        { status: 403 },
      );
    }

    const params = loadSearchParamsUser(req);
    const result = await queryUsersWithFilters(params, viewerRole);

    return NextResponse.json(
      {
        status: true,
        message: "Users fetched successfully",
        data: result,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(ActionErrorHandler.handleDatabase(error));
    return NextResponse.json(
      {
        status: false,
        errors: null,
        message: getErrorMessage(error),
      },
      { status: 500 },
    );
  }
}) as never;

export const DELETE = withAuth(async (req) => {
  try {
    const viewerRole = req.auth.user.role;
    if (!canAccessDashboard(viewerRole)) {
      return NextResponse.json(
        {
          status: false,
          data: 0,
          message: "Forbidden access",
        },
        { status: 403 },
      );
    }

    const allowedRoles = getVisibleRolesForViewer(viewerRole);
    const body = await req.json();
    const { ids } = body as { ids: string[] };

    if (!ids || ids.length === 0) {
      return NextResponse.json(
        { status: false, message: "No user IDs provided", data: 0 },
        { status: 400 },
      );
    }

    const deleted = await db
      .delete(user)
      .where(
        and(
          inArray(user.id, ids),
          inArray(user.role, allowedRoles),
          ne(user.id, req.auth.user.id),
        ),
      )
      .returning({ id: user.id });

    return NextResponse.json(
      {
        status: true,
        message: `Deleted ${deleted.length} user(s) successfully`,
        data: deleted.length,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(ActionErrorHandler.handleDatabase(error));
    return NextResponse.json(
      {
        status: false,
        data: 0,
        message: getErrorMessage(error),
      },
      { status: 500 },
    );
  }
}) as never;
