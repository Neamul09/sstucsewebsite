import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ResearchSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/research — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const items = await prisma.research.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/admin/research failed", error);
    return NextResponse.json(
      { error: "Failed to fetch research" },
      { status: 500 },
    );
  }
}

/** POST /api/admin/research — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = ResearchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const item = await prisma.research.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description || "",
        category: parsed.data.category || null,
        imageUrl: parsed.data.imageUrl || null,
        supervisor: parsed.data.supervisor || null,
        researchers: parsed.data.researchers || null,
        link: parsed.data.link || null,
        featured: parsed.data.featured ?? false,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/research failed", error);
    return NextResponse.json(
      { error: "Failed to create research item" },
      { status: 500 },
    );
  }
}

/** PATCH /api/admin/research — admin only */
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

    const parsed = ResearchSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data: Prisma.ResearchUpdateInput = {};
    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.description !== undefined)
      data.description = parsed.data.description;
    if (parsed.data.category !== undefined)
      data.category = parsed.data.category || null;
    if (parsed.data.imageUrl !== undefined)
      data.imageUrl = parsed.data.imageUrl || null;
    if (parsed.data.supervisor !== undefined)
      data.supervisor = parsed.data.supervisor || null;
    if (parsed.data.researchers !== undefined)
      data.researchers = parsed.data.researchers || null;
    if (parsed.data.link !== undefined) data.link = parsed.data.link || null;
    if (parsed.data.featured !== undefined) data.featured = parsed.data.featured;

    const item = await prisma.research.update({ where: { id }, data });
    return NextResponse.json(item);
  } catch (error) {
    console.error("PATCH /api/admin/research failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Research item not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Failed to update research item" },
      { status: 500 },
    );
  }
}

/** DELETE /api/admin/research?id=<id> — admin only */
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

    await prisma.research.delete({ where: { id } });
    return NextResponse.json({ message: "Research item deleted" });
  } catch (error) {
    console.error("DELETE /api/admin/research failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Research item not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "Failed to delete research item" },
      { status: 500 },
    );
  }
}
