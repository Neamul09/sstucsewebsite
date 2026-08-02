import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /api/gallery — public, returns all gallery images ordered by position then createdAt */
export async function GET() {
  try {
    const items = await prisma.gallery.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/gallery failed", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery" },
      { status: 500 },
    );
  }
}
