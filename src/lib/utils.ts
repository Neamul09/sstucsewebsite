import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format an ISO / Date to a human-readable date string. */
export function formatDate(
  value: string | Date | null | undefined,
  fallback = "—",
) {
  if (!value) return fallback;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format time (e.g. "10:30") into 12-hour format. */
export function formatTime(value: string | null | undefined) {
  if (!value) return null;
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;
  const period = h >= 12 ? "PM" : "AM";
  const hour = ((h + 11) % 12) + 1;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** Truncate text to `n` chars with ellipsis. */
export function truncate(value: string, n = 120) {
  if (!value) return "";
  return value.length > n ? `${value.slice(0, n - 1)}…` : value;
}

/** Sleep helper for tiny pauses in async flows. */
export function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

/** Coerce any thrown error into a readable string for client-side toasts. */
export function errorMessage(err: unknown, fallback = "Something went wrong") {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return fallback;
}