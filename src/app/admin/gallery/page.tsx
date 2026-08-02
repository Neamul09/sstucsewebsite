"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  Image as ImageIcon,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

type GalleryItem = {
  id: string;
  imageUrl: string;
  title: string | null;
  description: string | null;
  position: number;
  createdAt: string;
};

const EMPTY_FORM = {
  imageUrl: "",
  title: "",
  description: "",
  position: 0,
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch("/api/admin/gallery");
      const data = await res.json();
      if (res.ok) setItems(Array.isArray(data) ? data : []);
      else toast.error(data?.error || "Failed to load gallery");
    } catch {
      toast.error("Network error while loading gallery");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditing(item);
    setForm({
      imageUrl: item.imageUrl,
      title: item.title || "",
      description: item.description || "",
      position: item.position,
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
      const res = await fetch("/api/admin/gallery", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(editing ? "Gallery item updated" : "Gallery item added");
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
    if (!confirm("Delete this image?")) return;
    try {
      const res = await fetch(`/api/admin/gallery?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("Image deleted");
        fetchItems();
      } else {
        toast.error(data?.error || "Delete failed");
      }
    } catch {
      toast.error("Network error");
    }
  };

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
            <h1 className="text-3xl font-outfit font-bold text-sst-blue flex items-center gap-3">
              <ImageIcon className="w-8 h-8" />
              Gallery Manager
            </h1>
            <p className="text-muted-foreground text-sm">
              Curate the homepage image gallery and event highlights.
            </p>
          </div>
        </div>

        <div className="flex justify-end mb-8">
          <button
            onClick={openCreate}
            className="px-6 py-2.5 bg-sst-blue text-white font-bold rounded-xl hover:bg-sst-blue/90 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Image
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="w-8 h-8 animate-spin text-sst-blue" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center border-dashed border-2">
            <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold">Gallery is empty</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first image to start the homepage slider.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="glass-card rounded-2xl overflow-hidden border border-white/5 hover:border-sst-blue/30 transition-all group"
              >
                <div className="relative aspect-video bg-white/5">
                  <Image
                    src={item.imageUrl}
                    alt={item.title || "Gallery image"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                  />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg bg-black/60 hover:bg-sst-blue text-white"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg bg-black/60 hover:bg-red-500 text-white"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 text-xs text-white/80">
                    #{item.position}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold truncate">
                    {item.title || "Untitled"}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  )}
                  <a
                    href={item.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-sst-blue hover:underline mt-2 inline-flex items-center gap-1 truncate max-w-full"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.imageUrl}</span>
                  </a>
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
              className="glass-card w-full max-w-xl rounded-3xl p-8 border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-outfit font-bold">
                  {editing ? "Edit Image" : "Add Image"}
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
                    Image URL
                  </label>
                  <input
                    required
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    placeholder="https://example.com/photo.jpg"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-blue"
                  />
                  {form.imageUrl && (
                    <div className="relative w-full aspect-video mt-3 rounded-lg overflow-hidden border border-white/10 bg-white/5">
                      <Image
                        src={form.imageUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        unoptimized
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Hackathon 2025 Winners"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-blue"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Optional caption..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-blue resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Position (lower = earlier)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={String(form.position)}
                    onChange={(e) =>
                      setForm({ ...form, position: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-sst-blue"
                  />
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
                    className="px-8 py-2 rounded-xl bg-sst-blue text-white font-bold hover:bg-sst-blue/90 disabled:opacity-50 flex items-center gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editing ? "Save Changes" : "Add Image"}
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
