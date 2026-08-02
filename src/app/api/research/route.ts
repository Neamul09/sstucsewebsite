import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /api/research — public, returns all research items ordered featured first */
export async function GET() {
  try {
    const items = await prisma.research.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/research failed", error);
    return NextResponse.json(
      { error: "Failed to fetch research" },
      { status: 500 },
    );
  }
}
