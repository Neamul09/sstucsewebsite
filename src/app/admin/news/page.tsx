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
  Newspaper,
  RefreshCw,
  Pin,
  Link2,
} from "lucide-react";
import { slugify } from "@/lib/slugify";

type News = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string | null;
  pinned: boolean;
  publishedAt: string;
  author?: { name: string | null } | null;
};

const EMPTY = {
  title: "",
  slug: "",
  summary: "",
  body: "",
  category: "GENERAL",
  imageUrl: "",
  pinned: false,
  publishedAt: new Date().toISOString().slice(0, 10),
};

const CATS = [
  "GENERAL",
  "ACHIEVEMENT",
  "RESEARCH",
  "ACADEMIC",
  "EVENT",
  "PARTNERSHIP",
];

export default function AdminNewsPage() {
  const [list, setList] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<News | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<typeof EMPTY>(EMPTY);
  const [busy, setBusy] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/news", { cache: "no-store" });
      if (res.ok) setList(await res.json());
      else toast.error("Failed to load");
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
      const res = await fetch("/api/admin/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || "Failed");
        return;
      }
      toast.success("News created");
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
      const res = await fetch("/api/admin/news", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: editing.title,
          summary: editing.summary,
          body: editing.body,
          category: editing.category,
          imageUrl: editing.imageUrl,
          pinned: editing.pinned,
          publishedAt: editing.publishedAt,
          slug: editing.slug || slugify(editing.title),
        }),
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
    if (!confirm("Delete this news item?")) return;
    const res = await fetch(`/api/admin/news?id=${id}`, { method: "DELETE" });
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
            <Newspaper className="w-5 h-5 text-sst-teal" />
            <span className="text-xs font-bold uppercase tracking-widest text-sst-teal">
              Department News
            </span>
          </div>
          <h1 className="font-outfit text-3xl md:text-4xl font-bold">
            News Manager
          </h1>
          <p className="text-white/60 mt-1">
            Publish news shown on the homepage and /news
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
            <Plus className="w-4 h-4" /> New Article
          </button>
        </div>
      </div>

      {(creating || editing) && (
        <Form
          draft={editing ?? draft}
          setDraft={(d) =>
            editing
              ? setEditing({ ...editing, ...(d as Partial<News>) })
              : setDraft({ ...draft, ...d })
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
          <Newspaper className="w-10 h-10 mx-auto text-white/30 mb-3" />
          <p className="text-white/60">No news yet. Create your first article.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((n) => (
            <article
              key={n.id}
              className="glass-card p-5 flex items-start gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {n.pinned && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-sst-gold/15 text-sst-gold border border-sst-gold/30">
                      <Pin className="w-3 h-3" />
                      Pinned
                    </span>
                  )}
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/70">
                    {n.category}
                  </span>
                  <span className="text-[10px] text-white/40">
                    {new Date(n.publishedAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <h3 className="font-semibold">{n.title}</h3>
                <p className="text-sm text-white/60 mt-1 line-clamp-2">{n.summary}</p>
                <p className="text-[10px] text-white/40 mt-1 font-mono">/news/{n.slug}</p>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => {
                    setEditing(n);
                    setCreating(false);
                  }}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(n.id)}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-red-500/15 hover:border-red-500/40 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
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
  draft: typeof EMPTY | News;
  setDraft: (d: Partial<typeof EMPTY>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  isEdit: boolean;
}) {
  const d = draft as typeof EMPTY & Partial<News>;
  return (
    <div className="glass-card p-6 mb-8 border border-sst-teal/30">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-lg">
          {isEdit ? "Edit News" : "New Article"}
        </h2>
        <button onClick={onCancel} className="p-1 hover:bg-white/10 rounded">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Title" full>
          <input
            value={d.title}
            onChange={(e) => setDraft({ title: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="Slug (auto from title)">
          <div className="space-y-1.5">
            <input
              value={d.slug ?? ""}
              onChange={(e) => setDraft({ slug: e.target.value })}
              placeholder={slugify(d.title || "") || "auto-generated-from-title"}
              className={inputCls}
            />
            <p className="flex items-center gap-1.5 text-[10px] text-white/45 font-mono break-all">
              <Link2 className="w-3 h-3 shrink-0" />
              /news/{slugify((d.slug ?? "") || d.title || "") || "…"}
            </p>
          </div>
        </Field>
        <Field label="Category">
          <select
            value={d.category}
            onChange={(e) => setDraft({ category: e.target.value })}
            className={inputCls}
          >
            {CATS.map((c) => (
              <option key={c} value={c} className="bg-background">
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Image URL">
          <input
            value={d.imageUrl ?? ""}
            onChange={(e) => setDraft({ imageUrl: e.target.value })}
            className={inputCls}
            placeholder="https://…"
          />
        </Field>
        <Field label="Published At">
          <input
            type="date"
            value={
              (d.publishedAt ?? "").toString().slice(0, 10)
            }
            onChange={(e) => setDraft({ publishedAt: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="Pinned">
          <label className="flex items-center gap-2 text-sm text-white/80 h-10">
            <input
              type="checkbox"
              checked={!!d.pinned}
              onChange={(e) => setDraft({ pinned: e.target.checked })}
              className="accent-sst-teal"
            />
            Pin to the top
          </label>
        </Field>
        <Field label="Summary" full>
          <textarea
            value={d.summary}
            onChange={(e) => setDraft({ summary: e.target.value })}
            rows={2}
            className={inputCls}
          />
        </Field>
        <Field label="Body" full>
          <textarea
            value={d.body}
            onChange={(e) => setDraft({ body: e.target.value })}
            rows={8}
            className={inputCls}
            placeholder="Use blank lines between paragraphs"
          />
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
          {isEdit ? "Save changes" : "Publish"}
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