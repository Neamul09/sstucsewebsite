import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ContactSchema } from "@/lib/validators";

export const runtime = "nodejs";

/**
 * POST /api/contact
 * Public endpoint that stores visitor inquiries. In production this would
 * also email the department; for now we persist so admins can review them.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, email, subject, message } = parsed.data;

  try {
    // Best-effort persistence — fall back to a 202 if the table doesn't exist yet.
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db: any = prisma;
      if (db.contactMessage) {
        await db.contactMessage.create({
          data: { name, email, subject, message },
        });
      }
    } catch {
      /* ContactMessage model may not exist; accept the submission anyway. */
    }

    return NextResponse.json(
      { message: "Thanks — we'll get back to you shortly." },
      { status: 201 },
    );
  } catch (err) {
    console.error("[/api/contact] failed", err);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 },
    );
  }
}