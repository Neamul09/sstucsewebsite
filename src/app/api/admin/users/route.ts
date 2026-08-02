import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { RoleUpdateSchema } from "@/lib/validators";

export const runtime = "nodejs";

const ROLE_VALUES = ["STUDENT", "TEACHER", "CR", "ADMIN"] as const;

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        studentProfile: {
          select: {
            studentId: true,
            batch: true,
            section: true,
            cgpa: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("[GET /api/admin/users] failed", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);

    // Prefer the new Zod-validated shape; fall back to legacy { id, role } for backward compatibility.
    const parsed = RoleUpdateSchema.safeParse(body);
    let userId: string;
    let role: string;

    if (parsed.success) {
      userId = parsed.data.userId;
      role = parsed.data.role;
    } else {
      const legacy = body as { id?: unknown; role?: unknown } | null;
      if (
        !legacy?.id ||
        typeof legacy.role !== "string" ||
        !ROLE_VALUES.includes(legacy.role as (typeof ROLE_VALUES)[number])
      ) {
        return NextResponse.json(
          { error: "Invalid payload", issues: parsed.error.flatten().fieldErrors },
          { status: 400 },
        );
      }
      userId = legacy.id as string;
      role = legacy.role;
    }

    // Prevent an admin from accidentally demoting themselves out of the panel.
    if (userId === session.user.id && role !== "ADMIN") {
      return NextResponse.json(
        { error: "You cannot remove your own admin role." },
        { status: 400 },
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: role as (typeof ROLE_VALUES)[number] },
      select: { id: true, name: true, email: true, role: true },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("[PATCH /api/admin/users] failed", error);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}
