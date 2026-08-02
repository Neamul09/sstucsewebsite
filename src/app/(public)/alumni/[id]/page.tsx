import { ArrowLeft, Briefcase, Building2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AlumniProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const alumnus = await prisma.alumni.findUnique({ where: { id } });
  if (!alumnus) notFound();

  const initial = alumnus.name?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link
        href="/alumni"
        className="text-sst-teal text-sm hover:underline mb-8 inline-flex items-center gap-1"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Alumni Directory
      </Link>

      <div className="glass-card rounded-3xl overflow-hidden relative">
        <div className="h-48 bg-gradient-to-r from-sst-teal/20 to-blue-500/20 absolute top-0 left-0 right-0" />

        <div className="pt-32 px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-32 h-32 rounded-2xl border-4 border-background bg-white/5 shrink-0 flex items-center justify-center text-5xl font-bold text-muted-foreground shadow-xl">
              {initial}
            </div>

            <div className="flex-1 mt-2">
              <h1 className="text-3xl font-outfit font-bold mb-2">
                {alumnus.name}
              </h1>
              <p className="text-lg font-medium text-sst-teal mb-4">
                {alumnus.designation || "Alumnus"}
                {alumnus.company ? ` at ${alumnus.company}` : ""}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {alumnus.batch && (
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4" />
                    Batch {alumnus.batch}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 mt-12">
            <h2 className="text-xl font-bold font-outfit mb-3">About</h2>
            <p className="text-muted-foreground leading-relaxed text-sm">
              {alumnus.batch
                ? `Batch ${alumnus.batch} alumnus of the Department of Computer Science & Engineering at SSTU.`
                : "Alumnus of the Department of Computer Science & Engineering at SSTU."}
              {alumnus.story ? (
                <>
                  {" "}
                  {alumnus.story}
                </>
              ) : (
                alumnus.designation && (
                  <>
                    {" "}
                    Currently working as {alumnus.designation.toLowerCase()}
                    {alumnus.company ? ` at ${alumnus.company}` : ""}.
                  </>
                )
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <Briefcase className="w-4 h-4" />
              Joined the alumni network {formatDate(alumnus.createdAt)}.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
