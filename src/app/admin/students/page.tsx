"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  GraduationCap,
  Search,
  Loader2,
  Shield,
  UserCog,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

type StudentUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "CR" | "TEACHER" | "ADMIN" | "GUEST";
  studentProfile: {
    studentId: string;
    batch: string;
    section: string;
    cgpa: number | null;
  } | null;
  createdAt: string;
};

export default function AdminStudentManagement() {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("all");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) {
        // Treat any user with a studentProfile as a student regardless of role
        const onlyStudents = (Array.isArray(data) ? data : []).filter(
          (u: StudentUser) => u.studentProfile || u.role === "STUDENT" || u.role === "CR",
        );
        setStudents(onlyStudents);
      } else {
        toast.error(data?.error || "Failed to load students");
      }
    } catch {
      toast.error("Network error while loading students");
    } finally {
      setLoading(false);
    }
  };

  const batches = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => s.studentProfile?.batch && set.add(s.studentProfile.batch));
    return Array.from(set).sort().reverse();
  }, [students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (batch !== "all" && s.studentProfile?.batch !== batch) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.studentProfile?.studentId.toLowerCase().includes(q) ?? false)
      );
    });
  }, [students, search, batch]);

  const cgpaAverage = useMemo(() => {
    const cgpas = students
      .map((s) => s.studentProfile?.cgpa)
      .filter((c): c is number => typeof c === "number");
    if (!cgpas.length) return null;
    return (cgpas.reduce((a, b) => a + b, 0) / cgpas.length).toFixed(2);
  }, [students]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-6 py-10">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/admin"
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-outfit font-bold">Student Records</h1>
            <p className="text-muted-foreground text-sm">
              Browse enrolled students, filter by batch, and inspect academic standing.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Students" value={students.length} icon={<GraduationCap className="w-5 h-5" />} />
          <StatCard label="Active Batches" value={batches.length} icon={<UserCog className="w-5 h-5" />} />
          <StatCard
            label="Average CGPA"
            value={cgpaAverage ?? "—"}
            icon={<Shield className="w-5 h-5" />}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, or student ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-sst-teal"
            />
          </div>
          <select
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-sst-teal"
          >
            <option value="all">All batches</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="w-8 h-8 animate-spin text-sst-teal" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center border-dashed border-2">
            <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold">No students found</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {students.length === 0
                ? "Currently no students have registered. Share the registration link to begin enrollment."
                : "Try a different search term or batch filter."}
            </p>
          </div>
        ) : (
          <div className="glass-card rounded-3xl overflow-hidden border border-white/5">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="text-left px-6 py-4 font-bold">Student</th>
                    <th className="text-left px-6 py-4 font-bold">Student ID</th>
                    <th className="text-left px-6 py-4 font-bold">Batch</th>
                    <th className="text-left px-6 py-4 font-bold">Section</th>
                    <th className="text-left px-6 py-4 font-bold">CGPA</th>
                    <th className="text-left px-6 py-4 font-bold">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sst-teal/30 to-sst-blue/30 border border-white/10 flex items-center justify-center text-sm font-bold">
                            {s.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-sm">{s.name}</div>
                            <div className="text-xs text-muted-foreground">{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-mono">
                        {s.studentProfile?.studentId ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {s.studentProfile?.batch ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {s.studentProfile?.section ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold">
                        {s.studentProfile?.cgpa?.toFixed(2) ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2.5 py-1 rounded-full bg-sst-teal/10 text-sst-teal border border-sst-teal/20 font-medium">
                          {s.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-2xl p-5 border border-white/5">
      <div className="flex items-center gap-3 text-muted-foreground mb-2">
        {icon}
        <span className="text-xs uppercase tracking-widest font-bold">{label}</span>
      </div>
      <div className="text-2xl font-outfit font-bold">{value}</div>
    </div>
  );
}
