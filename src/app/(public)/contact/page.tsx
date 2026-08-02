"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone, Send, Loader2, CheckCircle2 } from "lucide-react";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const INITIAL: FormState = { name: "", email: "", subject: "General Inquiry", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const update =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((s) => ({ ...s, [key]: e.target.value }));
      setErrors((s) => ({ ...s, [key]: undefined }));
    };

  const clientValidate = (f: FormState) => {
    const next: typeof errors = {};
    if (!f.name.trim()) next.name = "Please tell us your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) next.email = "Enter a valid email";
    if (!f.subject.trim()) next.subject = "Subject is required";
    if (f.message.trim().length < 10) next.message = "Message must be at least 10 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientValidate(form)) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send your message");
        return;
      }
      toast.success("Message sent — we'll reply shortly.");
      setSent(true);
      setForm(INITIAL);
    } catch {
      toast.error("Network error — please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-outfit font-bold mb-4">
          Contact &amp; Information
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Have questions regarding admissions, academics, or events? Reach out to the department office.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Contact Form */}
        <div className="glass-card rounded-2xl p-8">
          <h2 className="text-2xl font-outfit font-bold mb-6">Send us a Message</h2>
          {sent ? (
            <div
              role="status"
              className="rounded-xl border border-sst-teal/30 bg-sst-teal/10 p-6 text-center"
            >
              <CheckCircle2 className="w-10 h-10 text-sst-teal mx-auto mb-3" />
              <h3 className="font-bold text-lg mb-1">Message received</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We&apos;ll get back to you at the email you provided.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-sst-teal text-sm hover:underline"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="Your Name"
                  error={errors.name}
                  input={
                    <input
                      type="text"
                      value={form.name}
                      onChange={update("name")}
                      placeholder="John Doe"
                      aria-invalid={!!errors.name}
                      className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 focus:border-sst-teal focus:outline-none"
                    />
                  }
                />
                <Field
                  label="Email Address"
                  error={errors.email}
                  input={
                    <input
                      type="email"
                      value={form.email}
                      onChange={update("email")}
                      placeholder="johndoe@example.com"
                      aria-invalid={!!errors.email}
                      className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 focus:border-sst-teal focus:outline-none"
                    />
                  }
                />
              </div>

              <Field
                label="Subject"
                error={errors.subject}
                input={
                  <select
                    value={form.subject}
                    onChange={update("subject")}
                    className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 focus:border-sst-teal focus:outline-none appearance-none"
                  >
                    <option>Admission Inquiry</option>
                    <option>Academic Issue</option>
                    <option>Event Participation</option>
                    <option>Alumni Inquiry</option>
                    <option>General Support</option>
                  </select>
                }
              />

              <Field
                label="Message"
                error={errors.message}
                input={
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={update("message")}
                    placeholder="Tell us how we can help..."
                    aria-invalid={!!errors.message}
                    className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 focus:border-sst-teal focus:outline-none resize-none"
                  />
                }
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-sst-teal text-black font-semibold py-3 rounded-md flex items-center justify-center gap-2 hover:bg-sst-teal/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send Message <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Info & Map */}
        <div className="space-y-8">
          <div className="glass-card rounded-2xl p-8 bg-white/[0.02]">
            <h2 className="text-xl font-outfit font-bold mb-6 border-b border-white/10 pb-4">
              Our Office
            </h2>
            <div className="space-y-6">
              <InfoRow
                icon={<MapPin className="text-sst-teal w-5 h-5" />}
                iconBg="bg-sst-teal/10"
                title="Address"
                body="Department of CSE Building, Block A, SSTU Campus, Sylhet, Bangladesh"
              />
              <InfoRow
                icon={<Phone className="text-blue-400 w-5 h-5" />}
                iconBg="bg-blue-500/10"
                title="Phone"
                body="+880 1234 567890 (9:00 AM - 4:00 PM, Sun-Thu)"
              />
              <InfoRow
                icon={<Mail className="text-sst-gold w-5 h-5" />}
                iconBg="bg-yellow-500/10"
                title="Email"
                body={
                  <>
                    <a href="mailto:head.cse@sstu.edu" className="hover:text-sst-teal">head.cse@sstu.edu</a>
                    <br />
                    <a href="mailto:admin.cse@sstu.edu" className="hover:text-sst-teal">admin.cse@sstu.edu</a>
                  </>
                }
              />
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden h-64 border-white/10 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[#0c1a2c]/60 z-10 pointer-events-none" />
            <div className="text-center z-20">
              <MapPin className="w-8 h-8 text-sst-teal mx-auto mb-2" />
              <p className="font-outfit font-bold text-lg">SSTU CSE Campus Map</p>
              <a
                href="https://maps.google.com/?q=Sylhet+Science+and+Technology+University"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 text-xs uppercase tracking-widest text-sst-teal hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  input,
  error,
}: {
  label: string;
  input: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-white/80">{label}</label>
      {input}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

function InfoRow({
  icon,
  iconBg,
  title,
  body,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>{icon}</div>
      <div>
        <h4 className="font-semibold">{title}</h4>
        <div className="text-sm text-muted-foreground mt-1">{body}</div>
      </div>
    </div>
  );
}
