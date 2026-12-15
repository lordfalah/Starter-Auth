import db from "@/db";
import { book } from "@/db/schema";
import type { GetBookSchema } from "@/lib/search-params/search-book";
import { and, asc, count, desc, gte, ilike, lte, type SQL } from "drizzle-orm";

const sortableColumns = {
  id: book.id,
  title: book.title,
  author: book.author,
  publicationYear: book.publicationYear,
  description: book.description,
  createdAt: book.createdAt,
  updatedAt: book.updatedAt,
} as const;

export async function queryBooksWithFilters(input: GetBookSchema) {
  const { page, perPage, sort, title, createdAt } = input;
  const offset = (page - 1) * perPage;

  const conditions: SQL[] = [];
  if (title) {
    conditions.push(ilike(book.title, `%${title}%`));
  }
  if (createdAt.length === 2) {
    conditions.push(gte(book.createdAt, new Date(createdAt[0])));
    conditions.push(lte(book.createdAt, new Date(createdAt[1])));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderByClause = sort.length
    ? sort.map(({ id, desc: isDesc }) => {
        const col =
          sortableColumns[id as keyof typeof sortableColumns] ?? book.createdAt;
        return isDesc ? desc(col) : asc(col);
      })
    : [desc(book.createdAt)];

  const [data, totalResult] = await Promise.all([
    db
      .select({
        id: book.id,
        title: book.title,
        author: book.author,
        publicationYear: book.publicationYear,
        description: book.description,
        createdAt: book.createdAt,
      })
      .from(book)
      .where(whereClause)
      .orderBy(...orderByClause)
      .limit(perPage)
      .offset(offset),
    db.select({ count: count() }).from(book).where(whereClause),
  ]);

  return {
    data,
    total: totalResult[0]?.count ?? 0,
    page,
    perPage,
  };
}
