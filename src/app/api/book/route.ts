import db from "@/db";
import { queryBooksWithFilters } from "@/db/queries/book";
import { book } from "@/db/schema";
import ActionErrorHandler from "@/lib/action-error-handler";
import { getErrorMessage } from "@/lib/handle-error";
import { loadSearchParamsBook } from "@/lib/search-params/search-book";
import { withAuth } from "@/lib/with-auth";
import { bookSchema } from "@/validation/book.validation";
import { inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

export const GET = withAuth(async (req) => {
  try {
    const params = loadSearchParamsBook(req);
    const result = await queryBooksWithFilters(params);

    return NextResponse.json(
      {
        status: true,
        message: "Books fetched successfully",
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

export const POST = withAuth(async (req) => {
  try {
    const body = await req.json();
    const parsed = bookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(ActionErrorHandler.handleZod(parsed.error), {
        status: 400,
      });
    }

    const [createdBook] = await db.insert(book).values(parsed.data).returning();

    return NextResponse.json({
      status: true,
      message: "Book berhasil dibuat",
      data: createdBook,
    });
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
    const body = await req.json();
    const { ids } = body as { ids: string[] };

    if (!ids || ids.length === 0) {
      return NextResponse.json(
        { status: false, message: "No book IDs provided", data: 0 },
        { status: 400 },
      );
    }

    const deleted = await db
      .delete(book)
      .where(inArray(book.id, ids))
      .returning({ id: book.id });

    return NextResponse.json(
      {
        status: true,
        message: `Deleted ${deleted.length} book(s) successfully`,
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
