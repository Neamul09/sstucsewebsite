import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AlumniSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/alumni — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const alumni = await prisma.alumni.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(alumni);
  } catch (error) {
    console.error("GET /api/admin/alumni failed", error);
    return NextResponse.json({ error: "Failed to fetch alumni" }, { status: 500 });
  }
}

/** POST /api/admin/alumni — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = AlumniSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const alumnus = await prisma.alumni.create({
      data: {
        name: parsed.data.name,
        batch: parsed.data.batch || "",
        designation: parsed.data.designation || null,
        company: parsed.data.company || null,
        story: parsed.data.story || null,
        photo: parsed.data.photo || null,
      },
    });

    return NextResponse.json(alumnus, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/alumni failed", error);
    return NextResponse.json({ error: "Failed to create alumni" }, { status: 500 });
  }
}

/** PATCH /api/admin/alumni — admin only */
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

    // Validate the payload without id (id is part of the URL conceptually)
    const parsed = AlumniSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data: Prisma.AlumniUpdateInput = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.batch !== undefined) data.batch = parsed.data.batch || "";
    if (parsed.data.designation !== undefined)
      data.designation = parsed.data.designation || null;
    if (parsed.data.company !== undefined) data.company = parsed.data.company || null;
    if (parsed.data.story !== undefined) data.story = parsed.data.story || null;
    if (parsed.data.photo !== undefined) data.photo = parsed.data.photo || null;

    const alumnus = await prisma.alumni.update({
      where: { id },
      data,
    });

    return NextResponse.json(alumnus);
  } catch (error) {
    console.error("PATCH /api/admin/alumni failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Alumnus not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update alumni" }, { status: 500 });
  }
}

/** DELETE /api/admin/alumni?id=<id> — admin only */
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

    await prisma.alumni.delete({ where: { id } });
    return NextResponse.json({ message: "Alumni deleted" });
  } catch (error) {
    console.error("DELETE /api/admin/alumni failed", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Alumnus not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete alumni" }, { status: 500 });
  }
}
