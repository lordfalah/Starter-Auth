"use server";

import { cookies } from "next/headers";
import { GetUserSchema } from "../search-params/search-user";
import { TApiResult } from "@/types/action.type";
import type { User } from "@/db/schema";

export type TUserRow = Omit<User, "updatedAt">;

export const fetchUsers = async (
  input: GetUserSchema,
): Promise<TApiResult<TUserRow[]>> => {
  const cookie = await cookies();
  try {
    const params = new URLSearchParams({
      ...input,
      userSort: JSON.stringify(input.userSort),
      emailVerified: input.emailVerified.join(","),
      role: input.role.join(","),
      createdAt: input.createdAt.join(","),
    } as never);

    const req = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/user?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Cookie: cookie.toString(),
        },
        cache: "no-store",
      },
    );

    const res = await req.json();
    return res;
  } catch (error) {
    throw error;
  }
};

export const fetchDeleteUsers = async ({
  ids,
}: {
  ids: string[];
}): Promise<{ status: boolean; data: number; message: string }> => {
  const cookie = await cookies();

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/user`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie.toString(),
        },
        body: JSON.stringify({ ids }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        status: false,
        data: 0,
        message: result?.message || "Failed to delete users",
      };
    }

    return {
      status: true,
      data: result.data,
      message: result.message || "Users deleted successfully",
    };
  } catch (error) {
    throw error;
  }
};
