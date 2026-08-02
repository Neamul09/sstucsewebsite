import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /api/programs — public, returns published programs */
export async function GET() {
  try {
    const programs = await prisma.program.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(programs);
  } catch (error) {
    console.error("GET /api/programs failed", error);
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}