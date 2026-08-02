import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CourseSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/courses — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const courses = await prisma.course.findMany({
      orderBy: [{ semester: "asc" }, { code: "asc" }],
    });
    return NextResponse.json(courses);
  } catch (error) {
    console.error("GET /api/admin/courses failed", error);
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

/** POST /api/admin/courses — admin only */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = CourseSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const course = await prisma.course.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        name: parsed.data.name,
        credits: parsed.data.credits,
        semester: parsed.data.semester,
        syllabusUrl: parsed.data.syllabusUrl || null,
      },
    });
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/courses failed", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Course code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 });
  }
}

/** PATCH /api/admin/courses — admin only */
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

    const parsed = CourseSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data: Prisma.CourseUpdateInput = {};
    if (parsed.data.code) data.code = parsed.data.code.toUpperCase();
    if (parsed.data.name) data.name = parsed.data.name;
    if (parsed.data.credits !== undefined) data.credits = parsed.data.credits;
    if (parsed.data.semester !== undefined) data.semester = parsed.data.semester;
    if (parsed.data.syllabusUrl !== undefined) {
      data.syllabusUrl = parsed.data.syllabusUrl || null;
    }

    const course = await prisma.course.update({ where: { id }, data });
    return NextResponse.json(course);
  } catch (error) {
    console.error("PATCH /api/admin/courses failed", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json({ error: "Course not found" }, { status: 404 });
      }
      if (error.code === "P2002") {
        return NextResponse.json({ error: "Course code already exists" }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Failed to update course" }, { status: 500 });
  }
}

/** DELETE /api/admin/courses?id=<id> — admin only */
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

    await prisma.course.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/courses failed", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete course" }, { status: 500 });
  }
}
