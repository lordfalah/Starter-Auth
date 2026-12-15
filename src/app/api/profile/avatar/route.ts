import db from "@/db";
import { user } from "@/db/schema";
import { getErrorMessage } from "@/lib/handle-error";
import { withAuth } from "@/lib/with-auth";
import { eq } from "drizzle-orm";
import { mkdir, unlink, writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";

const MAX_AVATAR_SIZE = 3 * 1024 * 1024; // 3MB
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "avatars");

async function removeOldLocalAvatar(imageUrl: string | null | undefined) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/avatars/")) return;
  const filename = path.basename(imageUrl);
  const oldPath = path.join(UPLOAD_DIR, filename);
  try {
    await unlink(oldPath);
  } catch {
    // Ignore if file doesn't exist
  }
}

export const POST = withAuth(async (req) => {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { status: false, message: "No image file provided" },
        { status: 400 },
      );
    }

    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          status: false,
          message: "Invalid file type. Allowed: JPG, PNG, WebP, GIF",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_AVATAR_SIZE) {
      return NextResponse.json(
        {
          status: false,
          message: "File size exceeds the 3MB maximum limit",
        },
        { status: 400 },
      );
    }

    await mkdir(UPLOAD_DIR, { recursive: true });

    const filename = `${req.auth.user.id}-${Date.now()}.${ext}`;
    const filePath = path.join(UPLOAD_DIR, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    const imageUrl = `/uploads/avatars/${filename}`;

    await removeOldLocalAvatar(req.auth.user.image);

    await db
      .update(user)
      .set({ image: imageUrl, updatedAt: new Date() })
      .where(eq(user.id, req.auth.user.id));

    return NextResponse.json(
      {
        status: true,
        message: "Avatar uploaded successfully",
        data: { url: imageUrl },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: false,
        message: getErrorMessage(error) || "Failed to upload avatar",
      },
      { status: 500 },
    );
  }
}) as never;

export const DELETE = withAuth(async (req) => {
  try {
    await removeOldLocalAvatar(req.auth.user.image);

    await db
      .update(user)
      .set({ image: null, updatedAt: new Date() })
      .where(eq(user.id, req.auth.user.id));

    return NextResponse.json(
      {
        status: true,
        message: "Avatar removed successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: false,
        message: getErrorMessage(error) || "Failed to remove avatar",
      },
      { status: 500 },
    );
  }
}) as never;
