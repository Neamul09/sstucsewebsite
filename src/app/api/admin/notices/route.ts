import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { NoticeSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/notices — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const notices = await prisma.notice.findMany({
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
    return NextResponse.json(notices);
  } catch (error) {
    console.error("GET /api/admin/notices failed", error);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

/** POST /api/admin/notices — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN" || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = NoticeSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const notice = await prisma.notice.create({
      data: {
        title: parsed.data.title,
        body: parsed.data.body,
        category: parsed.data.category,
        pinned: parsed.data.pinned ?? false,
        authorId: session.user.id,
      },
    });
    return NextResponse.json(notice, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/notices failed", error);
    return NextResponse.json({ error: "Failed to create notice" }, { status: 500 });
  }
}

/** DELETE /api/admin/notices?id=<id> — admin only */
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

    await prisma.notice.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/notices failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
