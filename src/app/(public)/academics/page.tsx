import { BookOpen, FileText, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

export default async function AcademicsPage() {
  const courses = await prisma.course.findMany({
    orderBy: [{ semester: "asc" }, { code: "asc" }],
  });

  const semesters = Array.from(
    new Map(courses.map((c) => [c.semester, c.semester])).keys(),
  ).sort((a, b) => a - b);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-outfit font-bold text-white mb-4">
          Academic Curriculum
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The B.Sc in Computer Science & Engineering is a 4-year program
          comprising 8 semesters. Explore the course structure below.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="max-w-4xl mx-auto p-12 text-center glass-card rounded-2xl border-dashed border-2">
          <BookOpen className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
          <h3 className="font-outfit text-xl font-bold mb-2">
            Curriculum coming soon
          </h3>
          <p className="text-muted-foreground text-sm">
            The course catalog is currently being prepared. Please check back
            later.
          </p>
        </div>
      ) : (
        semesters.map((sem) => {
          const semCourses = courses.filter((c) => c.semester === sem);
          const totalCredits = semCourses.reduce((sum, c) => sum + c.credits, 0);
          return (
            <div key={sem} className="mb-12 max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                <h2 className="text-2xl font-outfit font-bold text-sst-teal">
                  {sem}
                  {ordinal(sem)} Semester
                </h2>
                <span className="text-xs text-muted-foreground">
                  {semCourses.length} {semCourses.length === 1 ? "course" : "courses"} · {totalCredits.toFixed(1)} credits
                </span>
              </div>
              <div className="glass-card rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/5 text-muted-foreground">
                    <tr>
                      <th className="p-4 font-medium w-32">Course Code</th>
                      <th className="p-4 font-medium">Course Title</th>
                      <th className="p-4 font-medium text-right">Credit</th>
                      <th className="p-4 font-medium text-right">Syllabus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {semCourses.map((course) => (
                      <tr
                        key={course.id}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="p-4 text-white font-medium tracking-wide">
                          {course.code}
                        </td>
                        <td className="p-4 text-white/80">{course.name}</td>
                        <td className="p-4 text-right text-muted-foreground">
                          {course.credits.toFixed(1)}
                        </td>
                        <td className="p-4 text-right">
                          {course.syllabusUrl ? (
                            <a
                              href={course.syllabusUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sst-teal hover:underline text-xs"
                            >
                              <Download className="w-3 h-3" /> PDF
                            </a>
                          ) : (
                            <span className="text-muted-foreground/50 text-xs">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}

      <div className="max-w-4xl mx-auto mt-12 text-center p-8 border border-dashed border-white/20 rounded-2xl bg-white/[0.02]">
        <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-outfit text-xl font-bold mb-2">
          Full Curriculum Available
        </h3>
        <p className="text-muted-foreground mb-6">
          Want to see the entire 4-year structure including electives and thesis
          guidelines?
        </p>
        <button
          type="button"
          className="bg-sst-teal text-black px-6 py-2 rounded font-semibold hover:bg-sst-teal/90 transition-colors inline-block"
        >
          Download Complete Curriculum
        </button>
      </div>
    </div>
  );
}
