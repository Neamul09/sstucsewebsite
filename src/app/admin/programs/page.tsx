"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Plus,
  Save,
  Trash2,
  X,
  Edit3,
  Loader2,
  GraduationCap,
  RefreshCw,
} from "lucide-react";

type Program = {
  id: string;
  level: string;
  name: string;
  shortName: string;
  duration: string;
  credits: number | null;
  description: string;
  highlights: string | null;
  imageUrl: string | null;
  position: number;
  published: boolean;
};

const EMPTY: Omit<Program, "id"> = {
  level: "Undergraduate",
  name: "",
  shortName: "",
  duration: "",
  credits: 0,
  description: "",
  highlights: "",
  imageUrl: "",
  position: 0,
  published: true,
};

export default function AdminProgramsPage() {
  const [list, setList] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Program | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Omit<Program, "id">>(EMPTY);
  const [busy, setBusy] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/programs", { cache: "no-store" });
      if (res.ok) setList(await res.json());
      else toast.error("Failed to load programs");
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const onCreate = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || "Failed";
        const issues = data?.issues
          ? ": " + Object.values(data.issues).flat().join(", ")
          : "";
        toast.error(msg + issues);
        return;
      }
      toast.success("Program created");
      setCreating(false);
      setDraft(EMPTY);
      fetchAll();
    } finally {
      setBusy(false);
    }
  };

  const onUpdate = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/programs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, id: editing.id }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || "Failed");
        return;
      }
      toast.success("Updated");
      setEditing(null);
      fetchAll();
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this program?")) return;
    try {
      const res = await fetch(`/api/admin/programs?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Deleted");
        fetchAll();
      } else toast.error("Failed");
    } catch {
      toast.error("Network error");
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <GraduationCap className="w-5 h-5 text-sst-teal" />
            <span className="text-xs font-bold uppercase tracking-widest text-sst-teal">
              Academic Programs
            </span>
          </div>
          <h1 className="font-outfit text-3xl md:text-4xl font-bold">
            Programs Manager
          </h1>
          <p className="text-white/60 mt-1">
            Manage undergraduate & postgraduate programs shown on /programs
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAll}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button
            onClick={() => {
              setCreating(true);
              setEditing(null);
              setDraft(EMPTY);
            }}
            className="px-4 py-2 rounded-xl bg-sst-teal text-black font-semibold hover:bg-sst-teal/90 text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Program
          </button>
        </div>
      </div>

      {(creating || editing) && (
        <ProgramForm
          draft={editing ?? draft}
          setDraft={(d) =>
            editing
              ? setEditing({ ...editing, ...d } as Program)
              : setDraft((prev) => ({ ...prev, ...d }))
          }
          onSubmit={editing ? onUpdate : onCreate}
          onCancel={() => {
            setCreating(false);
            setEditing(null);
          }}
          busy={busy}
          isEdit={!!editing}
        />
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-white/60">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading…
        </div>
      ) : list.length === 0 ? (
        <div className="glass-card p-10 text-center border-dashed border-2">
          <GraduationCap className="w-10 h-10 mx-auto text-white/30 mb-3" />
          <p className="text-white/60">No programs yet. Create your first one.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((p) => (
            <article key={p.id} className="glass-card p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                      p.level === "Undergraduate"
                        ? "bg-sst-teal/15 text-sst-teal border border-sst-teal/30"
                        : "bg-sst-blue/15 text-sst-blue border border-sst-blue/30"
                    }`}
                  >
                    {p.level}
                  </span>
                  <h3 className="font-semibold text-lg mt-2">{p.shortName}</h3>
                  <p className="text-xs text-white/50 mt-1">
                    {p.duration}
                    {p.credits != null && ` · ${p.credits} credits`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditing(p)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal"
                    aria-label="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(p.id)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-red-500/15 hover:border-red-500/40 hover:text-red-400"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-white/65 mt-3 line-clamp-3">{p.description}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/40 mt-3">
                {p.published ? "Published" : "Draft"} · pos {p.position}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ProgramForm({
  draft,
  setDraft,
  onSubmit,
  onCancel,
  busy,
  isEdit,
}: {
  draft: Omit<Program, "id"> | Program;
  setDraft: (d: Partial<Omit<Program, "id">>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  isEdit: boolean;
}) {
  return (
    <div className="glass-card p-6 mb-8 border border-sst-teal/30">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-lg">
          {isEdit ? "Edit Program" : "New Program"}
        </h2>
        <button onClick={onCancel} className="p-1 hover:bg-white/10 rounded">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Level">
          <select
            value={draft.level}
            onChange={(e) => setDraft({ level: e.target.value })}
            className={inputCls}
          >
            <option value="Undergraduate" className="bg-background">
              Undergraduate
            </option>
            <option value="Postgraduate" className="bg-background">
              Postgraduate
            </option>
          </select>
        </Field>
        <Field label="Short Name">
          <input
            value={draft.shortName}
            onChange={(e) => setDraft({ shortName: e.target.value })}
            className={inputCls}
            placeholder="B.Sc. Engg. in CSE"
          />
        </Field>
        <Field label="Full Name" full>
          <input
            value={draft.name}
            onChange={(e) => setDraft({ name: e.target.value })}
            className={inputCls}
            placeholder="Bachelor of Science in Computer Science & Engineering"
          />
        </Field>
        <Field label="Duration">
          <input
            value={draft.duration}
            onChange={(e) => setDraft({ duration: e.target.value })}
            className={inputCls}
            placeholder="4 Years (8 Semesters)"
          />
        </Field>
        <Field label="Credits">
          <input
            type="number"
            value={draft.credits ?? 0}
            onChange={(e) => setDraft({ credits: Number(e.target.value) })}
            className={inputCls}
          />
        </Field>
        <Field label="Image URL" full>
          <input
            value={draft.imageUrl ?? ""}
            onChange={(e) => setDraft({ imageUrl: e.target.value })}
            className={inputCls}
            placeholder="https://…"
          />
        </Field>
        <Field label="Description" full>
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ description: e.target.value })}
            rows={4}
            className={inputCls}
            placeholder="Overview of the program…"
          />
        </Field>
        <Field label="Highlights (one per line)" full>
          <textarea
            value={draft.highlights ?? ""}
            onChange={(e) => setDraft({ highlights: e.target.value })}
            rows={4}
            className={inputCls}
            placeholder={"Modern curriculum\nIndustry internships\nCapstone project"}
          />
        </Field>
        <Field label="Position">
          <input
            type="number"
            value={draft.position}
            onChange={(e) => setDraft({ position: Number(e.target.value) })}
            className={inputCls}
          />
        </Field>
        <Field label="Status">
          <label className="flex items-center gap-2 text-sm text-white/80 h-10">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(e) => setDraft({ published: e.target.checked })}
              className="accent-sst-teal"
            />
            Published
          </label>
        </Field>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm"
        >
          Cancel
        </button>
        <button
          onClick={onSubmit}
          disabled={busy}
          className="px-4 py-2 rounded-xl bg-sst-teal text-black font-semibold hover:bg-sst-teal/90 text-sm flex items-center gap-2 disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isEdit ? "Save changes" : "Create"}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="block text-xs font-semibold uppercase tracking-widest text-white/60 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-sst-teal focus:outline-none text-sm";