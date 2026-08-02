import { prisma } from "@/lib/prisma";
import { Mail, BookText, GraduationCap } from "lucide-react";
import Image from "next/image";

export default async function FacultyPage() {
  // Fetch teachers from DB (Prisma) with their profile data and photo URL.
  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER" },
    include: { teacherProfile: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="container mx-auto px-4 py-16 relative">
      {/* Glow Effect */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-sst-teal/5 rounded-full blur-[150px] -z-10 pointer-events-none" />
      
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sst-teal">
            Department of Computer Science &amp; Engineering
          </span>
        </div>
        <h1 className="text-5xl md:text-6xl font-outfit font-black text-white mb-6">
          Faculty <span className="text-gradient">Members</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
          The teaching and research staff of the Department, comprising
          professors, associate professors, assistant professors, and lecturers
          engaged in undergraduate instruction and supervised research.
        </p>
      </div>

      {teachers.length === 0 ? (
        <div className="text-center text-muted-foreground p-12 glass-card rounded-2xl border-dashed border-2">
          Faculty roster is under preparation.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {teachers.map((teacher) => {
            const photo =
              teacher.teacherProfile?.imageUrl || teacher.image || null;
            return (
              <div
                key={teacher.id}
                className="glass-card rounded-3xl p-6 group relative overflow-hidden flex flex-col h-full hover:border-sst-teal/30 transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-sst-teal/5 rounded-bl-full -z-10 group-hover:bg-sst-teal/20 transition-all duration-500" />

                {/* Portrait */}
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white/5 border border-white/10 mb-5 shrink-0">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={`${teacher.name ?? "Faculty member"} portrait`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl font-black text-white/40 group-hover:text-sst-teal transition-colors">
                      {teacher.name?.charAt(0) || <GraduationCap className="w-16 h-16" />}
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <h3 className="font-outfit font-bold text-lg text-white group-hover:text-sst-teal transition-colors leading-tight">
                    {teacher.name}
                  </h3>
                  <p className="text-xs font-semibold text-sst-gold mt-1 uppercase tracking-wider">
                    {teacher.teacherProfile?.designation || "Faculty Member"}
                  </p>
                </div>

                <div className="space-y-3 mt-auto">
                  <div className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed">
                    <BookText className="w-3.5 h-3.5 mt-0.5 text-white/50 shrink-0" />
                    <p className="line-clamp-3">
                      {teacher.teacherProfile?.researchInterests ||
                        "Research interests to be updated."}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 text-white/50 shrink-0" />
                    <a
                      href={`mailto:${teacher.email}`}
                      className="hover:text-sst-teal transition-colors truncate"
                    >
                      {teacher.email}
                    </a>
                  </div>
                  {teacher.teacherProfile?.officeHours && (
                    <div className="text-[11px] text-muted-foreground/80 border-t border-white/5 pt-3 mt-2 leading-relaxed">
                      <span className="text-white/60 font-semibold">Office Hours:</span>{" "}
                      {teacher.teacherProfile.officeHours}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
