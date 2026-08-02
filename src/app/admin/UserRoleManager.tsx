"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Loader2,
  Search,
  Shield,
  GraduationCap,
  Users,
  UserCog,
  ChevronDown,
} from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEACHER" | "CR" | "STUDENT" | "GUEST";
  createdAt?: string;
};

const ROLE_STYLES: Record<User["role"], string> = {
  ADMIN: "bg-red-500/15 text-red-500 dark:text-red-400",
  TEACHER: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  CR: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
  STUDENT: "bg-sst-teal/15 text-sst-teal",
  GUEST: "bg-[var(--color-surface-strong)] text-[var(--color-text-muted)]",
};

const ROLE_OPTIONS: User["role"][] = ["GUEST", "STUDENT", "CR", "TEACHER", "ADMIN"];

const PAGE_SIZE = 10;

export default function UserRoleManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) setUsers(data);
      else toast.error(data.error || "Failed to load users");
    } catch {
      toast.error("Network error while loading users");
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (userId: string, newRole: User["role"]) => {
    setUpdating(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update role");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: data.role } : u)),
      );
      toast.success("Role updated");
    } catch {
      toast.error("Network error while updating role");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, query]);

  // Reset pagination when search changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const remaining = filtered.length - visibleCount;

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-sst-teal" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)] pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search by name, email, role..."
            className="w-full pl-10 pr-4 py-2 bg-[var(--color-surface)] border border-[var(--color-surface-border)] rounded-xl text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-sst-teal transition-colors"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <Users className="w-3.5 h-3.5" />
          {filtered.length === users.length
            ? `${users.length} user${users.length === 1 ? "" : "s"}`
            : `${filtered.length} of ${users.length} shown`}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-[var(--color-text-muted)]">
          <UserCog className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No users match your search.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-[var(--color-surface-border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-surface)] text-[var(--color-text-muted)] border-b border-[var(--color-surface-border)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Current Role</th>
                  <th className="px-4 py-3 font-medium text-right">Update Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-surface-border)]">
                {visible.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--color-surface-strong)] border border-[var(--color-surface-border)] flex items-center justify-center text-xs font-bold shrink-0">
                          {user.name?.[0]?.toUpperCase() ?? "?"}
                        </div>
                        {user.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold tracking-wider ${
                          ROLE_STYLES[user.role] ?? ROLE_STYLES.GUEST
                        }`}
                      >
                        {user.role === "ADMIN" && <Shield className="w-3 h-3" />}
                        {user.role === "TEACHER" && (
                          <GraduationCap className="w-3 h-3" />
                        )}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        disabled={updating === user.id}
                        value={user.role}
                        onChange={(e) =>
                          updateRole(user.id, e.target.value as User["role"])
                        }
                        className="bg-[var(--color-surface)] border border-[var(--color-surface-border)] text-xs rounded px-2 py-1 focus:outline-none focus:border-sst-teal disabled:opacity-50 transition-colors"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r} className="text-black">
                            {r}
                          </option>
                        ))}
                      </select>
                      {updating === user.id && (
                        <Loader2 className="w-3 h-3 animate-spin inline ml-2 text-sst-teal" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination / Show more */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--color-text-muted)]">
              Showing <span className="font-semibold text-[var(--color-text-soft)]">{visible.length}</span> of{" "}
              <span className="font-semibold text-[var(--color-text-soft)]">{filtered.length}</span>
              {query && ` matching "${query}"`}
            </p>
            {hasMore ? (
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((c) => Math.min(c + PAGE_SIZE, filtered.length))
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal text-sm font-medium transition-all"
              >
                <ChevronDown className="w-4 h-4" />
                Show {Math.min(PAGE_SIZE, remaining)} more
              </button>
            ) : filtered.length > PAGE_SIZE ? (
              <button
                type="button"
                onClick={() => setVisibleCount(PAGE_SIZE)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-[var(--color-surface-strong)] text-sm font-medium transition-all"
              >
                Show less
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
