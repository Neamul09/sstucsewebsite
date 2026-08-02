import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AchievementSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/achievements — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const achievements = await prisma.achievement.findMany({
      orderBy: { date: "desc" },
    });
    return NextResponse.json(achievements);
  } catch (error) {
    console.error("GET /api/admin/achievements failed", error);
    return NextResponse.json({ error: "Failed to fetch achievements" }, { status: 500 });
  }
}

/** POST /api/admin/achievements — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = AchievementSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const date = parsed.data.date ? new Date(parsed.data.date) : new Date();

    const achievement = await prisma.achievement.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description || "",
        date,
        category: parsed.data.category || null,
        imageUrl: parsed.data.imageUrl || null,
      },
    });

    return NextResponse.json(achievement, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/achievements failed", error);
    return NextResponse.json({ error: "Failed to create achievement" }, { status: 500 });
  }
}

/** DELETE /api/admin/achievements?id=<id> — admin only */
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

    await prisma.achievement.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/achievements failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Achievement not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
