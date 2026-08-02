"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Star,
  X,
  FlaskConical,
  Search,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

type ResearchItem = {
  id: string;
  title: string;
  description: string;
  category: string | null;
  imageUrl: string | null;
  supervisor: string | null;
  researchers: string | null;
  featured: boolean;
  createdAt: string;
};

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  imageUrl: "",
  supervisor: "",
  researchers: "",
  link: "",
  featured: false,
};

export default function AdminResearchPage() {
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ResearchItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch("/api/admin/research");
      const data = await res.json();
      if (res.ok) setItems(Array.isArray(data) ? data : []);
      else toast.error(data?.error || "Failed to load research");
    } catch {
      toast.error("Network error while loading research");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (item: ResearchItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category || "",
      imageUrl: item.imageUrl || "",
      supervisor: item.supervisor || "",
      researchers: item.researchers || "",
      link: (item as { link?: string | null }).link || "",
      featured: item.featured,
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
      const res = await fetch("/api/admin/research", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(editing ? "Research updated" : "Research published");
        closeForm();
        fetchItems();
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
    if (!confirm("Delete this research entry?")) return;
    try {
      const res = await fetch(`/api/admin/research?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("Research deleted");
        fetchItems();
      } else {
        toast.error(data?.error || "Delete failed");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const toggleFeatured = async (item: ResearchItem) => {
    try {
      const res = await fetch("/api/admin/research", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, featured: !item.featured }),
      });
      if (res.ok) {
        toast.success(item.featured ? "Unfeatured" : "Featured");
        fetchItems();
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || "Update failed");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const filtered = items.filter((i) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      i.title.toLowerCase().includes(q) ||
      (i.category?.toLowerCase().includes(q) ?? false) ||
      (i.supervisor?.toLowerCase().includes(q) ?? false)
    );
  });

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
            <h1 className="text-3xl font-outfit font-bold text-sst-teal flex items-center gap-3">
              <FlaskConical className="w-8 h-8" />
              Research Showcase
            </h1>
            <p className="text-muted-foreground text-sm">
              Publish ongoing research projects, labs, and innovations.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search research by title, category, or supervisor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-sst-teal"
            />
          </div>
          <button
            onClick={openCreate}
            className="px-6 py-2.5 bg-sst-teal text-black font-bold rounded-xl hover:bg-sst-teal/90 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Research
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="w-8 h-8 animate-spin text-sst-teal" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center border-dashed border-2">
            <FlaskConical className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold">No research published yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Click &ldquo;Add Research&rdquo; to publish your first entry.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="glass-card rounded-2xl p-6 border border-white/5 hover:border-sst-teal/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-3 gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-lg font-bold group-hover:text-sst-teal transition-colors">
                        {item.title}
                      </h3>
                      {item.featured && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sst-gold/10 text-sst-gold border border-sst-gold/20 uppercase tracking-widest">
                          Featured
                        </span>
                      )}
                    </div>
                    {item.category && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10 uppercase tracking-widest text-muted-foreground">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleFeatured(item)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-sst-gold/20 hover:text-sst-gold"
                      aria-label="Toggle featured"
                      title={item.featured ? "Unfeature" : "Feature"}
                    >
                      <Star
                        className={`w-4 h-4 ${item.featured ? "fill-sst-gold text-sst-gold" : ""}`}
                      />
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-sst-teal/20 hover:text-sst-teal"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                  {item.description}
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground border-t border-white/5 pt-4">
                  {item.supervisor && (
                    <div>
                      <span className="uppercase tracking-widest text-[10px] text-white/30 block">
                        Supervisor
                      </span>
                      <span className="text-white/80">{item.supervisor}</span>
                    </div>
                  )}
                  {item.researchers && (
                    <div>
                      <span className="uppercase tracking-widest text-[10px] text-white/30 block">
                        Researchers
                      </span>
                      <span className="text-white/80">{item.researchers}</span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {showForm && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeForm}
          >
            <div
              className="glass-card w-full max-w-2xl rounded-3xl p-8 border border-white/10 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-outfit font-bold">
                  {editing ? "Edit Research" : "Publish Research"}
                </h2>
                <button
                  onClick={closeForm}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Title
                  </label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. AI-Driven Crop Disease Detection"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Description
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Summarize the goals, methodology, and impact..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal resize-none"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                      Category
                    </label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      placeholder="e.g. Machine Learning"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                      Supervisor
                    </label>
                    <input
                      type="text"
                      value={form.supervisor}
                      onChange={(e) =>
                        setForm({ ...form, supervisor: e.target.value })
                      }
                      placeholder="e.g. Dr. M. A. Hashem"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                      Researchers
                    </label>
                    <input
                      type="text"
                      value={form.researchers}
                      onChange={(e) =>
                        setForm({ ...form, researchers: e.target.value })
                      }
                      placeholder="e.g. Alice, Bob, Charlie"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                      External Link (paper, repo, video)
                    </label>
                    <input
                      type="url"
                      value={form.link}
                      onChange={(e) =>
                        setForm({ ...form, link: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-teal"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="featured"
                    className="rounded border-white/10 bg-white/5"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                  />
                  <label htmlFor="featured" className="text-sm font-medium">
                    Mark as featured (appears at the top of the homepage)
                  </label>
                </div>
                <div className="flex justify-end gap-3 mt-4">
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
                    {editing ? "Save Changes" : "Publish"}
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
