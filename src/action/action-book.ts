"use server";

import db from "@/db";
import { queryBooksWithFilters } from "@/db/queries/book";
import { book, type Book } from "@/db/schema";
import ActionErrorHandler from "@/lib/action-error-handler";
import { getErrorMessage } from "@/lib/handle-error";
import type { GetBookSchema } from "@/lib/search-params/search-book";
import type { TActionResult } from "@/types/action.type";
import { bookSchema } from "@/validation/book.validation";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after, connection } from "next/server";

export type TGetBooksWithFilters = Awaited<
  ReturnType<typeof getBooksWithFilters>
>["data"]["data"][number];

export async function getBooksWithFilters(input: GetBookSchema) {
  await connection();

  try {
    const result = await queryBooksWithFilters(input);

    return {
      status: true,
      message: "Books fetched successfully",
      data: result,
    };
  } catch (err) {
    return {
      status: false,
      message: getErrorMessage(err) || "Failed to fetch books",
      data: { data: [], total: 0, page: 0, perPage: 0 },
    };
  }
}

export async function deleteBooks({ ids }: { ids: string[] }) {
  try {
    const deleted = await db
      .delete(book)
      .where(inArray(book.id, ids))
      .returning({ id: book.id });

    revalidatePath("/dashboard");
    return {
      data: { count: deleted.length },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: getErrorMessage(error),
    };
  }
}

export async function createBookAction(
  formData: unknown,
): Promise<TActionResult<Book>> {
  try {
    const parsed = bookSchema.safeParse(formData);

    if (!parsed.success) {
      return ActionErrorHandler.handleZod(parsed.error);
    }

    const [createdBook] = await db.insert(book).values(parsed.data).returning();

    revalidatePath("/dashboard");

    return {
      status: true,
      message: "Book berhasil dibuat",
      data: createdBook,
    };
  } catch (error) {
    after(() => {
      console.error(ActionErrorHandler.handleDatabase(error));
    });

    return {
      status: false,
      errors: null,
      message: getErrorMessage(error),
    };
  }
}

export async function updateBookAction(
  id: string,
  formData: unknown,
): Promise<TActionResult<Book>> {
  try {
    const parsed = bookSchema.partial().safeParse(formData);

    if (!parsed.success) {
      return ActionErrorHandler.handleZod(parsed.error);
    }

    const [updatedBook] = await db
      .update(book)
      .set(parsed.data)
      .where(eq(book.id, id))
      .returning();

    if (!updatedBook) {
      return {
        status: false,
        errors: null,
        message: "Book not found",
      };
    }

    revalidatePath("/dashboard");

    return {
      status: true,
      message: "Book berhasil diperbarui",
      data: updatedBook,
    };
  } catch (error) {
    after(() => {
      console.error(ActionErrorHandler.handleDatabase(error));
    });

    return {
      status: false,
      errors: null,
      message: getErrorMessage(error),
    };
  }
}
