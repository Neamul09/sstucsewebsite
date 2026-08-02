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
  Atom,
  RefreshCw,
} from "lucide-react";

type Area = {
  id: string;
  name: string;
  slug: string;
  shortDesc: string;
  icon: string;
  accentColor: string;
  published: boolean;
  position: number;
};

const EMPTY: Omit<Area, "id"> = {
  name: "",
  slug: "",
  shortDesc: "",
  icon: "Atom",
  accentColor: "text-sst-teal",
  published: true,
  position: 0,
};

export default function AdminResearchAreasPage() {
  const [list, setList] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Area | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Omit<Area, "id">>(EMPTY);
  const [busy, setBusy] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/research-areas", { cache: "no-store" });
      if (res.ok) setList(await res.json());
      else toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  const onCreate = async () => {
    setBusy(true);
    try {
      const body = { ...draft, slug: draft.slug || slugify(draft.name) };
      const res = await fetch("/api/admin/research-areas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || "Failed");
        return;
      }
      toast.success("Area created");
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
      const res = await fetch("/api/admin/research-areas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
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
    if (!confirm("Delete this area?")) return;
    const res = await fetch(`/api/admin/research-areas?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Deleted");
      fetchAll();
    } else toast.error("Failed");
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Atom className="w-5 h-5 text-sst-teal" />
            <span className="text-xs font-bold uppercase tracking-widest text-sst-teal">
              Research Areas
            </span>
          </div>
          <h1 className="font-outfit text-3xl md:text-4xl font-bold">
            Research Areas Manager
          </h1>
          <p className="text-white/60 mt-1">Areas shown on /research/areas</p>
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
            <Plus className="w-4 h-4" /> New Area
          </button>
        </div>
      </div>

      {(creating || editing) && (
        <Form
          draft={editing ?? draft}
          setDraft={(d) =>
            editing ? setEditing({ ...editing, ...d }) : setDraft(d as Omit<Area, "id">)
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
          <Atom className="w-10 h-10 mx-auto text-white/30 mb-3" />
          <p className="text-white/60">No research areas yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <article key={a.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{a.name}</h3>
                  <p className="text-xs text-white/50 mt-1 font-mono">{a.slug}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditing(a)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(a.id)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-red-500/15 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-white/65 mt-3 line-clamp-3">{a.shortDesc}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/40 mt-3">
                {a.published ? "Published" : "Draft"} · pos {a.position} · {a.icon}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Form({
  draft,
  setDraft,
  onSubmit,
  onCancel,
  busy,
  isEdit,
}: {
  draft: Omit<Area, "id"> | Area;
  setDraft: (d: Partial<Area>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  isEdit: boolean;
}) {
  return (
    <div className="glass-card p-6 mb-8 border border-sst-teal/30">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-lg">
          {isEdit ? "Edit Area" : "New Area"}
        </h2>
        <button onClick={onCancel} className="p-1 hover:bg-white/10 rounded">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name">
          <input
            value={draft.name}
            onChange={(e) => setDraft({ name: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="Slug (auto if empty)">
          <input
            value={draft.slug}
            onChange={(e) => setDraft({ slug: e.target.value })}
            className={inputCls}
            placeholder="artificial-intelligence"
          />
        </Field>
        <Field label="Description" full>
          <textarea
            value={draft.shortDesc}
            onChange={(e) => setDraft({ shortDesc: e.target.value })}
            rows={3}
            className={inputCls}
          />
        </Field>
        <Field label="Icon (lucide name)">
          <input
            value={draft.icon}
            onChange={(e) => setDraft({ icon: e.target.value })}
            className={inputCls}
            placeholder="Atom, Brain, ShieldCheck, …"
          />
        </Field>
        <Field label="Accent color (tailwind class)">
          <input
            value={draft.accentColor}
            onChange={(e) => setDraft({ accentColor: e.target.value })}
            className={inputCls}
            placeholder="text-sst-teal"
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