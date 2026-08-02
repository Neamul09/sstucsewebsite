import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { GallerySchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/gallery — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const items = await prisma.gallery.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/admin/gallery failed", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery" },
      { status: 500 },
    );
  }
}

/** POST /api/admin/gallery — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = GallerySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const item = await prisma.gallery.create({
      data: {
        imageUrl: parsed.data.imageUrl,
        title: parsed.data.title || null,
        description: parsed.data.description || null,
        position: parsed.data.position ?? 0,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/gallery failed", error);
    return NextResponse.json(
      { error: "Failed to create gallery item" },
      { status: 500 },
    );
  }
}

/** PATCH /api/admin/gallery — admin only */
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    if (!json || typeof json !== "object" || !("id" in json)) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    const { id, ...rest } = json as { id: string };

    const parsed = GallerySchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data: Prisma.GalleryUpdateInput = {};
    if (parsed.data.imageUrl !== undefined) data.imageUrl = parsed.data.imageUrl;
    if (parsed.data.title !== undefined)
      data.title = parsed.data.title || null;
    if (parsed.data.description !== undefined)
      data.description = parsed.data.description || null;
    if (parsed.data.position !== undefined) data.position = parsed.data.position;

    const item = await prisma.gallery.update({ where: { id }, data });
    return NextResponse.json(item);
  } catch (error) {
    console.error("PATCH /api/admin/gallery failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Gallery item not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Failed to update gallery item" },
      { status: 500 },
    );
  }
}

/** DELETE /api/admin/gallery?id=<id> — admin only */
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await prisma.gallery.delete({ where: { id } });
    return NextResponse.json({ message: "Gallery item deleted" });
  } catch (error) {
    console.error("DELETE /api/admin/gallery failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Gallery item not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Failed to delete gallery item" },
      { status: 500 },
    );
  }
}
