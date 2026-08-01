import { prisma } from "@/lib/prisma";
import { Mail, BookText } from "lucide-react";

export default async function FacultyPage() {
  // Fetch teachers from DB (Prisma)
  // Need to ensure teacherProfile & user info is included.
  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER" },
    include: { teacherProfile: true },
  });

  return (
    <div className="container mx-auto px-4 py-16 relative">
      {/* Glow Effect */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-sst-teal/5 rounded-full blur-[150px] -z-10 pointer-events-none" />
      
      <div className="text-center mb-20">
        <h1 className="text-5xl md:text-6xl font-outfit font-black text-white mb-6">Our <span className="text-gradient">Faculty</span></h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
          Meet the experienced educators, esteemed researchers, and tech pioneers shaping the future of computer science at SSTU.
        </p>
      </div>

      {teachers.length === 0 ? (
        <div className="text-center text-muted-foreground p-12 glass-card rounded-2xl">
          Faculty profiles will be updated soon.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {teachers.map((teacher) => (
            <div key={teacher.id} className="glass-card rounded-3xl p-8 group relative overflow-hidden flex flex-col h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sst-teal/5 rounded-bl-full -z-10 group-hover:bg-sst-teal/20 transition-all duration-500" />
              
              <div className="flex items-center gap-5 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl font-black text-white/50 group-hover:text-sst-teal group-hover:border-sst-teal/30 transition-all shadow-lg shrink-0">
                  {teacher.name?.charAt(0) || "T"}
                </div>
                <div>
                  <h3 className="font-outfit font-bold text-xl text-white group-hover:text-sst-teal transition-colors leading-tight">
                    {teacher.name}
                  </h3>
                  <p className="text-sm font-semibold text-sst-gold mt-1 uppercase tracking-wider">
                    {teacher.teacherProfile?.designation || "Faculty Member"}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3 mt-6">
                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                  <BookText className="w-4 h-4 mt-0.5 text-white/50" />
                  <p>{teacher.teacherProfile?.researchInterests || "Research interests not specified."}</p>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4 text-white/50" />
                  <a href={`mailto:${teacher.email}`} className="hover:text-sst-teal transition-colors">
                    {teacher.email}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
