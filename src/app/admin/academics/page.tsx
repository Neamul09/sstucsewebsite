"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  Search,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

type Course = {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  syllabusUrl: string | null;
};

const EMPTY_FORM = {
  code: "",
  name: "",
  credits: 3,
  semester: 1,
  syllabusUrl: "",
};

export default function AdminAcademicsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/admin/courses");
      const data = await res.json();
      if (res.ok) {
        setCourses(Array.isArray(data) ? data : []);
      } else {
        toast.error(data?.error || "Failed to load courses");
      }
    } catch {
      toast.error("Network error while loading courses");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (c: Course) => {
    setEditing(c);
    setForm({
      code: c.code,
      name: c.name,
      credits: c.credits,
      semester: c.semester,
      syllabusUrl: c.syllabusUrl || "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(editing ? "Course updated" : "Course created");
        closeForm();
        fetchCourses();
      } else {
        toast.error(data?.error || "Save failed");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this course? Materials and assignments linked to it will also be removed.")) return;
    try {
      const res = await fetch(`/api/admin/courses?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Course deleted");
        fetchCourses();
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || "Delete failed");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        String(c.semester).includes(q),
    );
  }, [courses, search]);

  const groupedBySemester = useMemo(() => {
    const map = new Map<number, Course[]>();
    filtered.forEach((c) => {
      const arr = map.get(c.semester) || [];
      arr.push(c);
      map.set(c.semester, arr);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [filtered]);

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
            <h1 className="text-3xl font-outfit font-bold">Academic Syllabi</h1>
            <p className="text-muted-foreground text-sm">
              Manage the course catalog, credits, and semester placement.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search courses by code, name, or semester..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-sst-teal"
            />
          </div>
          <button
            onClick={openCreate}
            className="px-6 py-2.5 bg-sst-teal text-black font-bold rounded-xl hover:bg-sst-teal/90 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Course
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="w-8 h-8 animate-spin text-sst-teal" />
          </div>
        ) : groupedBySemester.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center border-dashed border-2">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold">No courses yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first course to begin building the curriculum.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedBySemester.map(([semester, semCourses]) => (
              <section key={semester}>
                <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">
                  Semester {semester} · {semCourses.length}{" "}
                  {semCourses.length === 1 ? "course" : "courses"}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {semCourses.map((c) => (
                    <article
                      key={c.id}
                      className="glass-card rounded-2xl p-6 border border-white/5 hover:border-sst-teal/30 transition-all group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <span className="text-xs font-mono text-sst-teal font-bold">
                            {c.code}
                          </span>
                          <h3 className="text-lg font-bold mt-1">{c.name}</h3>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEdit(c)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-sst-teal/20 hover:text-sst-teal"
                            aria-label="Edit course"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400"
                            aria-label="Delete course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                          {c.credits} credits
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                          Semester {c.semester}
                        </span>
                      </div>
                      {c.syllabusUrl && (
                        <a
                          href={c.syllabusUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-sst-teal mt-4 inline-block hover:underline truncate max-w-full"
                        >
                          {c.syllabusUrl}
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {showForm && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeForm}
          >
            <div
              className="glass-card w-full max-w-xl rounded-3xl p-8 border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-outfit font-bold">
                  {editing ? "Edit Course" : "Add Course"}
                </h2>
                <button
                  onClick={closeForm}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                <Field
                  label="Course Code"
                  required
                  value={form.code}
                  onChange={(v) => setForm({ ...form, code: v.toUpperCase() })}
                  placeholder="e.g. CSE101"
                />
                <Field
                  label="Credits"
                  required
                  type="number"
                  value={String(form.credits)}
                  onChange={(v) => setForm({ ...form, credits: Number(v) || 0 })}
                />
                <div className="col-span-2">
                  <Field
                    label="Course Name"
                    required
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    placeholder="e.g. Introduction to Programming"
                  />
                </div>
                <Field
                  label="Semester"
                  required
                  type="number"
                  value={String(form.semester)}
                  onChange={(v) => setForm({ ...form, semester: Number(v) || 1 })}
                />
                <div className="col-span-2">
                  <Field
                    label="Syllabus URL (optional)"
                    value={form.syllabusUrl}
                    onChange={(v) => setForm({ ...form, syllabusUrl: v })}
                    placeholder="https://..."
                  />
                </div>
                <div className="col-span-2 flex justify-end gap-3 mt-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="px-6 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-2 rounded-xl bg-sst-teal text-black font-bold hover:bg-sst-teal/90 disabled:opacity-50 flex items-center gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editing ? "Save Changes" : "Create Course"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
        {label}
      </label>
      <input
        required={required}
        type={type}
        placeholder={placeholder}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
