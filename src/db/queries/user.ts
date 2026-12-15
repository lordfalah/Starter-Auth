import db from "@/db";
import { user, type UserRole } from "@/db/schema";
import { getVisibleRolesForViewer } from "@/lib/roles";
import type { GetUserSchema } from "@/lib/search-params/search-user";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  type SQL,
} from "drizzle-orm";

const sortableColumns = {
  id: user.id,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
} as const;

export async function queryUsersWithFilters(
  input: GetUserSchema,
  viewerRole?: string | null,
) {
  const {
    userPage,
    userPerPage,
    userSort,
    name,
    emailVerified,
    role,
    createdAt,
  } = input;
  const offset = (userPage - 1) * userPerPage;

  const allowedRoles = getVisibleRolesForViewer(viewerRole);
  if (allowedRoles.length === 0) {
    return {
      data: [],
      total: 0,
      page: userPage,
      perPage: userPerPage,
    };
  }

  const effectiveRoles: UserRole[] =
    role.length > 0
      ? allowedRoles.filter((allowed) => role.includes(allowed))
      : allowedRoles;

  if (effectiveRoles.length === 0) {
    return {
      data: [],
      total: 0,
      page: userPage,
      perPage: userPerPage,
    };
  }

  const conditions: SQL[] = [inArray(user.role, effectiveRoles)];

  if (name) {
    const searchCondition = or(
      ilike(user.name, `%${name}%`),
      ilike(user.email, `%${name}%`),
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  if (emailVerified.length > 0) {
    const boolValues = emailVerified
      .map((val) => (val === "true" ? true : val === "false" ? false : null))
      .filter((val): val is boolean => val !== null);

    if (boolValues.length > 0) {
      conditions.push(inArray(user.emailVerified, boolValues));
    }
  }

  if (createdAt.length === 2) {
    conditions.push(gte(user.createdAt, new Date(createdAt[0])));
    conditions.push(lte(user.createdAt, new Date(createdAt[1])));
  }

  const whereClause = and(...conditions);

  const orderByClause = userSort.length
    ? userSort.map(({ id, desc: isDesc }) => {
        const col =
          sortableColumns[id as keyof typeof sortableColumns] ?? user.createdAt;
        return isDesc ? desc(col) : asc(col);
      })
    : [desc(user.createdAt)];

  const [data, totalResult] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        role: user.role,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(whereClause)
      .orderBy(...orderByClause)
      .limit(userPerPage)
      .offset(offset),
    db.select({ count: count() }).from(user).where(whereClause),
  ]);

  return {
    data,
    total: totalResult[0]?.count ?? 0,
    page: userPage,
    perPage: userPerPage,
  };
}

export async function getDashboardStats(viewerRole?: string | null) {
  const allowedRoles = getVisibleRolesForViewer(viewerRole);

  if (allowedRoles.length === 0) {
    return {
      totalUsers: 0,
      verifiedUsers: 0,
      unverifiedUsers: 0,
      recentUsers: 0,
    };
  }

  const roleCondition = inArray(user.role, allowedRoles);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [totalUsersRes, verifiedUsersRes, unverifiedUsersRes, recentUsersRes] =
    await Promise.all([
      db.select({ count: count() }).from(user).where(roleCondition),
      db
        .select({ count: count() })
        .from(user)
        .where(and(roleCondition, eq(user.emailVerified, true))),
      db
        .select({ count: count() })
        .from(user)
        .where(and(roleCondition, eq(user.emailVerified, false))),
      db
        .select({ count: count() })
        .from(user)
        .where(and(roleCondition, gte(user.createdAt, sevenDaysAgo))),
    ]);

  return {
    totalUsers: totalUsersRes[0]?.count ?? 0,
    verifiedUsers: verifiedUsersRes[0]?.count ?? 0,
    unverifiedUsers: unverifiedUsersRes[0]?.count ?? 0,
    recentUsers: recentUsersRes[0]?.count ?? 0,
  };
}
