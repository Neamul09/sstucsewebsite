import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { RegisterSchema } from "@/lib/validators";

export const runtime = "nodejs";

/**
 * POST /api/register
 * Creates a new user with role STUDENT by default.
 * If a `studentId` is supplied, a matching StudentProfile is created in the
 * same transaction so the data model stays consistent.
 *
 * Idempotent on email: returns 409 if the email is already taken.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, email, password, studentId } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    const hashed = await bcrypt.hash(password, 12);

    // If a studentId was supplied, also create a StudentProfile so the
    // relational model stays consistent (User ↔ StudentProfile is 1:1).
    const trimmedStudentId = studentId?.trim();
    const user = trimmedStudentId
      ? await prisma.user.create({
          data: {
            name,
            email,
            password: hashed,
            role: "STUDENT",
            studentProfile: {
              create: {
                studentId: trimmedStudentId,
                batch: "",
                section: "",
              },
            },
          },
          select: { id: true, name: true, email: true, role: true },
        })
      : await prisma.user.create({
          data: {
            name,
            email,
            password: hashed,
            role: "STUDENT",
          },
          select: { id: true, name: true, email: true, role: true },
        });

    return NextResponse.json(
      { message: "Account created", user },
      { status: 201 },
    );
  } catch (err) {
    console.error("[/api/register] failed", err);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 },
    );
  }
}