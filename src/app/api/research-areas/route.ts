import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /api/research-areas — public, returns published areas */
export async function GET() {
  try {
    const areas = await prisma.researchArea.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
    });
    return NextResponse.json(areas);
  } catch (error) {
    console.error("GET /api/research-areas failed", error);
    return NextResponse.json({ error: "Failed to fetch research areas" }, { status: 500 });
  }
}