import { getSortingStateParser } from "../parsers";
import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
  parseAsArrayOf,
  createLoader,
} from "nuqs/server";

import type { User } from "@/db/schema";

export const bluePrintUserSearch = {
  userPage: parseAsInteger.withDefault(1),
  userPerPage: parseAsInteger.withDefault(10),
  userSort: getSortingStateParser<User>().withDefault([
    { id: "createdAt", desc: true },
  ]),
  name: parseAsString.withDefault(""),
  emailVerified: parseAsArrayOf(parseAsString).withDefault([]),
  role: parseAsArrayOf(parseAsString).withDefault([]),
  createdAt: parseAsArrayOf(parseAsInteger).withDefault([]),
};

export const searchParamsCacheUser =
  createSearchParamsCache(bluePrintUserSearch);
export const loadSearchParamsUser = createLoader(bluePrintUserSearch);

export type GetUserSchema = Awaited<
  ReturnType<typeof searchParamsCacheUser.parse>
>;
