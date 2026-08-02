import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TeacherProfileSchema } from "@/lib/validators";

export const runtime = "nodejs";

const FacultyPatchSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  ...TeacherProfileSchema.shape,
});

/** GET /api/admin/faculty — admin only */
export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const faculty = await prisma.user.findMany({
      where: { role: "TEACHER" },
      include: { teacherProfile: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(faculty);
  } catch (error) {
    console.error("GET /api/admin/faculty failed", error);
    return NextResponse.json({ error: "Failed to fetch faculty" }, { status: 500 });
  }
}

/** PATCH /api/admin/faculty — admin only */
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json().catch(() => null);
    const parsed = FacultyPatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { id, name, email, designation, officeHours, researchInterests, publications, imageUrl } = parsed.data;

    const userData: { name?: string; email?: string; image?: string | null } = {};
    if (name) userData.name = name;
    if (email) userData.email = email;
    if (imageUrl !== undefined) userData.image = imageUrl || null;

    const profileData = {
      designation: designation || "",
      officeHours: officeHours || null,
      researchInterests: researchInterests || null,
      publications: publications || null,
      imageUrl: imageUrl || null,
    };

    const [updatedUser, updatedProfile] = await prisma.$transaction([
      prisma.user.update({ where: { id }, data: userData }),
      prisma.teacherProfile.upsert({
        where: { userId: id },
        update: profileData,
        create: { userId: id, ...profileData },
      }),
    ]);

    return NextResponse.json({ user: updatedUser, profile: updatedProfile });
  } catch (error) {
    console.error("PATCH /api/admin/faculty failed", error);
    return NextResponse.json(
      { error: "Failed to update faculty profile" },
      { status: 500 },
    );
  }
}
