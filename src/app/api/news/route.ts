import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** GET /api/news — public, latest news */
export async function GET() {
  try {
    const news = await prisma.news.findMany({
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      take: 30,
      include: {
        author: { select: { name: true } },
      },
    });
    return NextResponse.json(news);
  } catch (error) {
    console.error("GET /api/news failed", error);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}