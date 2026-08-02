import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { SettingsSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** GET /api/admin/settings — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.systemSettings.upsert({
      where: { id: "global" },
      update: {},
      create: { id: "global" },
    });
    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET /api/admin/settings failed", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

/** PATCH /api/admin/settings — admin only */
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = SettingsSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updated = await prisma.systemSettings.upsert({
      where: { id: "global" },
      update: {
        departmentName: parsed.data.departmentName ?? undefined,
        supportEmail: parsed.data.supportEmail ?? undefined,
        headName: parsed.data.headName ?? undefined,
        headDesignation: parsed.data.headDesignation ?? undefined,
        headMessage: parsed.data.headMessage ?? undefined,
        headImageUrl: parsed.data.headImageUrl ?? undefined,
        maintenanceMode: parsed.data.maintenanceMode ?? undefined,
      },
      create: {
        id: "global",
        departmentName: parsed.data.departmentName || undefined,
        supportEmail: parsed.data.supportEmail || undefined,
        headName: parsed.data.headName || undefined,
        headDesignation: parsed.data.headDesignation || undefined,
        headMessage: parsed.data.headMessage || undefined,
        headImageUrl: parsed.data.headImageUrl || undefined,
        maintenanceMode: parsed.data.maintenanceMode ?? false,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/settings failed", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
