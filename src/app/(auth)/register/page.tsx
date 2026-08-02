"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Loader2,
  UserPlus,
  ArrowRight,
  IdCard,
  Check,
  X,
  Info,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type FieldErrors = Partial<Record<"name" | "email" | "password" | "studentId" | "form", string[]>>;

type PasswordRules = {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
};

function evaluatePassword(pw: string): PasswordRules {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /[0-9\W_]/.test(pw),
  };
}

function passwordScore(rules: PasswordRules): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  const passes = Object.values(rules).filter(Boolean).length;
  if (passes <= 1) return { score: 1, label: "Too weak" };
  if (passes === 2) return { score: 2, label: "Weak" };
  if (passes === 3) return { score: 3, label: "Good" };
  return { score: 4, label: "Strong" };
}

function scoreBarColor(score: 0 | 1 | 2 | 3 | 4) {
  if (score <= 1) return "bg-red-500";
  if (score === 2) return "bg-amber-500";
  if (score === 3) return "bg-sst-blue";
  return "bg-sst-teal";
}

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState<{ password: boolean; confirm: boolean }>({
    password: false,
    confirm: false,
  });

  const rules = useMemo(() => evaluatePassword(password), [password]);
  const { score, label } = useMemo(() => passwordScore(rules), [rules]);
  const passwordError =
    touched.password && password.length > 0 && !rules.length
      ? "Password must be at least 8 characters"
      : null;
  const confirmMismatch = touched.confirm && confirm.length > 0 && confirm !== password;
  const confirmError = confirmMismatch ? "Passwords do not match" : null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    // Surface client-side problems before hitting the network.
    const localErrors: FieldErrors = {};
    if (!rules.length) localErrors.password = ["Password must be at least 8 characters"];
    if (confirm && confirm !== password) localErrors.password = ["Passwords do not match"];
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.push("/login?registered=true");
        return;
      }

      const err = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        issues?: Record<string, string[]>;
      };

      // Map server-side zod field issues into per-field messages when present.
      if (err.issues) {
        setFieldErrors(err.issues as FieldErrors);
      }

      if (res.status === 409) {
        setFormError(
          "An account with this email already exists. Try logging in instead.",
        );
      } else if (err.message || err.error) {
        setFormError(err.message || err.error || "Registration failed");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } catch {
      setFormError("Network error — please check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto py-12">
      <div className="glass-card rounded-3xl p-8 md:p-10 shadow-2xl border border-white/10 bg-white/5 backdrop-blur-xl relative overflow-hidden">
        {/* Subtle top light */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-sst-teal/50 to-transparent" />

        <div className="mb-8">
          <div className="w-12 h-12 bg-sst-teal/10 rounded-2xl flex items-center justify-center mb-6 border border-sst-teal/20">
            <UserPlus className="w-6 h-6 text-sst-teal" />
          </div>
          <h2 className="text-3xl font-outfit font-bold text-white tracking-tight">
            Create your account
          </h2>
          <p className="text-muted-foreground mt-2">
            Join the{" "}
            <span className="font-semibold text-foreground">SSTU CSE</span>{" "}
            Department Portal. It only takes a minute.
          </p>
        </div>

        {/* Top-level alert */}
        <AnimatePresence mode="wait">
          {formError && (
            <motion.div
              key="form-error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              role="alert"
              aria-live="polite"
            >
              {formError}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Full name */}
          <div className="space-y-2">
            <label
              htmlFor="reg-name"
              className="text-sm font-medium text-white/70 ml-1 flex items-center gap-1.5"
            >
              Full Name
              <span className="text-[10px] font-semibold uppercase tracking-wide text-sst-teal/80">
                Required
              </span>
            </label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-sst-teal transition-colors" />
              <input
                id="reg-name"
                type="text"
                name="name"
                required
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "reg-name-error" : undefined}
                className="w-full rounded-2xl border border-white/5 bg-white/[0.03] py-3.5 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sst-teal focus:bg-white/5 focus:outline-none focus:ring-4 focus:ring-sst-teal/10 transition-all"
                placeholder="e.g. Tahsin Rahman"
              />
            </div>
            {fieldErrors.name?.map((m) => (
              <p id="reg-name-error" key={m} className="text-xs text-red-400 ml-1">
                {m}
              </p>
            ))}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="reg-email"
              className="text-sm font-medium text-white/70 ml-1 flex items-center gap-1.5"
            >
              SSTU Email Address
              <span className="text-[10px] font-semibold uppercase tracking-wide text-sst-teal/80">
                Required
              </span>
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-sst-teal transition-colors" />
              <input
                id="reg-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                inputMode="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby="reg-email-hint reg-email-error"
                className="w-full rounded-2xl border border-white/5 bg-white/[0.03] py-3.5 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sst-teal focus:bg-white/5 focus:outline-none focus:ring-4 focus:ring-sst-teal/10 transition-all"
                placeholder="student@sstu.edu.bd"
              />
            </div>
            <p id="reg-email-hint" className="text-[11px] text-white/45 ml-1">
              Use your institutional email (<span className="font-mono">@sstu.edu.bd</span>) so the
              department can verify you.
            </p>
            {fieldErrors.email?.map((m) => (
              <p id="reg-email-error" key={m} className="text-xs text-red-400 ml-1">
                {m}
              </p>
            ))}
          </div>

          {/* Student ID (optional) */}
          <div className="space-y-2">
            <label
              htmlFor="reg-studentId"
              className="text-sm font-medium text-white/70 ml-1 flex items-center gap-1.5"
            >
              SSTU Student ID
              <span className="text-[10px] font-semibold uppercase tracking-wide text-white/35">
                Optional
              </span>
            </label>
            <div className="relative group">
              <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-sst-teal transition-colors" />
              <input
                id="reg-studentId"
                type="text"
                name="studentId"
                autoComplete="off"
                aria-invalid={Boolean(fieldErrors.studentId)}
                aria-describedby="reg-studentId-hint reg-studentId-error"
                className="w-full rounded-2xl border border-white/5 bg-white/[0.03] py-3.5 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sst-teal focus:bg-white/5 focus:outline-none focus:ring-4 focus:ring-sst-teal/10 transition-all"
                placeholder="e.g. 2022-01-22001"
              />
            </div>
            <p id="reg-studentId-hint" className="text-[11px] text-white/45 ml-1">
              Adds your academic record to your profile (batch, section, CGPA). Faculty and
              admins do not need to fill this in.
            </p>
            {fieldErrors.studentId?.map((m) => (
              <p id="reg-studentId-error" key={m} className="text-xs text-red-400 ml-1">
                {m}
              </p>
            ))}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label
              htmlFor="reg-password"
              className="text-sm font-medium text-white/70 ml-1 flex items-center gap-1.5"
            >
              Password
              <span className="text-[10px] font-semibold uppercase tracking-wide text-sst-teal/80">
                Required
              </span>
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-sst-teal transition-colors" />
              <input
                id="reg-password"
                type="password"
                name="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={Boolean(passwordError || fieldErrors.password)}
                aria-describedby="reg-password-rules reg-password-error"
                className="w-full rounded-2xl border border-white/5 bg-white/[0.03] py-3.5 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sst-teal focus:bg-white/5 focus:outline-none focus:ring-4 focus:ring-sst-teal/10 transition-all"
                placeholder="At least 8 characters"
                minLength={8}
              />
            </div>

            {/* Strength meter */}
            {password.length > 0 && (
              <div className="space-y-2 pt-1" id="reg-password-rules">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${(score / 4) * 100}%` }}
                      transition={{ duration: 0.25 }}
                      className={`h-full ${scoreBarColor(score)}`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50 w-14 text-right">
                    {label}
                  </span>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-white/55">
                  <Rule pass={rules.length} label="8+ characters" />
                  <Rule pass={rules.upper} label="Uppercase letter" />
                  <Rule pass={rules.lower} label="Lowercase letter" />
                  <Rule pass={rules.number} label="Number or symbol" />
                </ul>
              </div>
            )}

            {passwordError && (
              <p className="text-xs text-red-400 ml-1">{passwordError}</p>
            )}
            {fieldErrors.password?.map((m) => (
              <p id="reg-password-error" key={m} className="text-xs text-red-400 ml-1">
                {m}
              </p>
            ))}
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <label
              htmlFor="reg-confirm"
              className="text-sm font-medium text-white/70 ml-1 flex items-center gap-1.5"
            >
              Confirm Password
              <span className="text-[10px] font-semibold uppercase tracking-wide text-sst-teal/80">
                Required
              </span>
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-sst-teal transition-colors" />
              <input
                id="reg-confirm"
                type="password"
                name="confirm"
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
                aria-invalid={Boolean(confirmError)}
                aria-describedby="reg-confirm-error"
                className="w-full rounded-2xl border border-white/5 bg-white/[0.03] py-3.5 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sst-teal focus:bg-white/5 focus:outline-none focus:ring-4 focus:ring-sst-teal/10 transition-all"
                placeholder="Re-enter your password"
              />
            </div>
            {confirmError && (
              <p id="reg-confirm-error" className="text-xs text-red-400 ml-1">
                {confirmError}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full relative group overflow-hidden rounded-2xl bg-sst-teal py-4 text-sm font-bold text-black transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 mt-2"
          >
            <div className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating your account…</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          </button>
        </form>

        {/* Informative notes about roles and what happens next */}
        <div className="mt-7 space-y-3">
          <div className="rounded-2xl border border-sst-teal/20 bg-sst-teal/5 p-4 text-xs text-white/70 leading-relaxed">
            <div className="flex items-center gap-2 text-sst-teal font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>What you get with a new account</span>
            </div>
            <ul className="space-y-1 list-disc list-inside text-white/65">
              <li>Default role is <strong className="text-foreground">Student</strong>.</li>
              <li>
                Access to the dashboard, personalised notices, and the alumni network.
              </li>
              <li>
                Faculty, CR and Admin roles are assigned manually — email{" "}
                <a
                  href="mailto:cse@sstu.edu.bd"
                  className="text-sst-teal hover:underline font-medium"
                >
                  cse@sstu.edu.bd
                </a>{" "}
                after registering.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-white/65 leading-relaxed flex gap-3">
            <Info className="w-4 h-4 text-sst-blue mt-0.5 shrink-0" />
            <p>
              You&apos;ll be redirected to the login page after a successful signup. Use the
              credentials you just created to access the dashboard.
            </p>
          </div>
        </div>

        <div className="mt-7 text-center text-sm text-white/40">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-sst-teal hover:text-sst-teal/80 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

function Rule({ pass, label }: { pass: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-1.5 ${pass ? "text-sst-teal" : "text-white/55"}`}>
      {pass ? (
        <Check className="w-3 h-3 shrink-0" strokeWidth={3} />
      ) : (
        <X className="w-3 h-3 shrink-0" strokeWidth={3} />
      )}
      <span>{label}</span>
    </li>
  );
}
