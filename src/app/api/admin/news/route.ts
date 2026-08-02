import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { NewsSchema } from "@/lib/validators";
import { slugify } from "@/lib/slugify";

export const runtime = "nodejs";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const news = await prisma.news.findMany({
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      include: { author: { select: { name: true } } },
    });
    return NextResponse.json(news);
  } catch (error) {
    console.error("GET /api/admin/news failed", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const parsed = NewsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const d = parsed.data;
    // Always normalize — never trust an admin-typed slug verbatim. If the
    // field is empty we fall back to slugifying the title.
    const rawSlug =
      d.slug && d.slug.trim().length > 0 ? d.slug : d.title;
    const slug = slugify(rawSlug);
    const publishedAt = d.publishedAt ? new Date(d.publishedAt) : new Date();

    const created = await prisma.news.create({
      data: {
        title: d.title,
        slug,
        summary: d.summary,
        body: d.body,
        category: d.category,
        imageUrl: d.imageUrl || null,
        pinned: d.pinned ?? false,
        publishedAt,
        authorId: session.user.id,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/news failed", error);
    return NextResponse.json({ error: "Failed to create news" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { id, ...rest } = body || {};
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const parsed = NewsSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const updated = await prisma.news.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.summary !== undefined ? { summary: d.summary } : {}),
        ...(d.body !== undefined ? { body: d.body } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl || null } : {}),
        ...(d.pinned !== undefined ? { pinned: d.pinned } : {}),
        ...(d.publishedAt !== undefined && d.publishedAt
          ? { publishedAt: new Date(d.publishedAt) }
          : {}),
        ...(d.slug !== undefined
          ? { slug: slugify(d.slug || "") || slugify(d.title || "") }
          : {}),
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/news failed", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await prisma.news.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/news failed", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}