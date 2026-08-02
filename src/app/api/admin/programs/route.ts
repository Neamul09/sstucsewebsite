import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProgramSchema } from "@/lib/validators";

export const runtime = "nodejs";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;
  return session;
}

/** GET /api/admin/programs — list all */
export async function GET() {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const programs = await prisma.program.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(programs);
  } catch (error) {
    console.error("GET /api/admin/programs failed", error);
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}

/** POST /api/admin/programs — create */
export async function POST(req: Request) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const parsed = ProgramSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const created = await prisma.program.create({
      data: {
        ...parsed.data,
        highlights: parsed.data.highlights || null,
        imageUrl: parsed.data.imageUrl || null,
        credits: parsed.data.credits ?? null,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/programs failed", error);
    return NextResponse.json({ error: "Failed to create program" }, { status: 500 });
  }
}

/** PATCH /api/admin/programs — update by id */
export async function PATCH(req: Request) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { id, ...rest } = body || {};
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }
    const parsed = ProgramSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const updated = await prisma.program.update({
      where: { id },
      data: {
        ...parsed.data,
        highlights: parsed.data.highlights ?? undefined,
        imageUrl: parsed.data.imageUrl ?? undefined,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/programs failed", error);
    return NextResponse.json({ error: "Failed to update program" }, { status: 500 });
  }
}

/** DELETE /api/admin/programs?id=... */
export async function DELETE(req: Request) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await prisma.program.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/programs failed", error);
    return NextResponse.json({ error: "Failed to delete program" }, { status: 500 });
  }
}