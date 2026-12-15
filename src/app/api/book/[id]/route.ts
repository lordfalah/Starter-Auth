import db from "@/db";
import { book } from "@/db/schema";
import ActionErrorHandler from "@/lib/action-error-handler";
import { getErrorMessage } from "@/lib/handle-error";
import { withAuth } from "@/lib/with-auth";
import { bookSchema } from "@/validation/book.validation";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const PATCH = withAuth(
  async (req, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id: bookId } = await params;
      if (!bookId) {
        return NextResponse.json(
          { status: false, message: "Book ID is required", data: null },
          { status: 400 },
        );
      }

      const [existingBook] = await db
        .select({ id: book.id })
        .from(book)
        .where(eq(book.id, bookId))
        .limit(1);

      if (!existingBook) {
        return NextResponse.json(
          { status: false, message: "Book not found", data: null },
          { status: 404 },
        );
      }

      const body = await req.json();
      const parsed = bookSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(ActionErrorHandler.handleZod(parsed.error), {
          status: 400,
        });
      }

      const [updatedBook] = await db
        .update(book)
        .set(parsed.data)
        .where(eq(book.id, bookId))
        .returning();

      return NextResponse.json(
        {
          status: true,
          message: "Book updated successfully",
          data: updatedBook,
        },
        { status: 200 },
      );
    } catch (error) {
      console.error(ActionErrorHandler.handleDatabase(error));

      return NextResponse.json(
        {
          status: false,
          message: getErrorMessage(error),
          data: null,
        },
        { status: 500 },
      );
    }
  },
) as never;
