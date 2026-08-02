import Link from "next/link";
import {
  Code2,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Linkedin,
  Youtube,
  GraduationCap,
  Microscope,
  Atom,
  ArrowUpRight,
} from "lucide-react";

const FOOTER_LINKS = {
  About: [
    { name: "Department Overview", href: "/about" },
    { name: "Vision & Mission", href: "/about#vision" },
    { name: "History", href: "/about#history" },
    { name: "Chairman's Message", href: "/about#chairman" },
    { name: "Contact", href: "/contact" },
  ],
  Academics: [
    { name: "Programs", href: "/programs" },
    { name: "Undergraduate", href: "/programs?level=Undergraduate" },
    { name: "Postgraduate", href: "/programs?level=Postgraduate" },
    { name: "Faculty Directory", href: "/faculty" },
    { name: "Course Materials", href: "/materials" },
  ],
  Research: [
    { name: "Research Areas", href: "/research/areas" },
    { name: "Publications", href: "/research" },
    { name: "Achievements", href: "/achievements" },
    { name: "Events", href: "/events" },
    { name: "News & Updates", href: "/news" },
  ],
  Community: [
    { name: "Notices", href: "/notices" },
    { name: "Alumni Network", href: "/alumni" },
    { name: "Student Portal", href: "/student" },
    { name: "Admin Login", href: "/login" },
    { name: "Register", href: "/register" },
  ],
};

const SOCIAL = [
  { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
  { Icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
  { Icon: Youtube, label: "YouTube", href: "https://youtube.com" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-32 border-t border-[var(--color-surface-border)] bg-[var(--color-background)]/60 backdrop-blur-xl">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sst-teal/40 to-transparent" />
      <div className="container mx-auto px-4 md:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-6">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sst-teal to-sst-blue flex items-center justify-center shadow-lg shadow-sst-teal/20">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-outfit font-bold text-base tracking-tight">
                  SSTU <span className="text-sst-teal">CSE</span>
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                  Department of Computer Science & Engineering
                </span>
              </div>
            </Link>
            <p className="mt-5 text-sm text-[var(--color-text-soft)] leading-relaxed max-w-sm">
              The official portal of the Department of Computer Science &amp;
              Engineering at Sunamganj Science and Technology University —
              unifying notices, events, research, faculty, and alumni in one
              premium experience.
            </p>

            <div className="mt-6 space-y-2 text-sm text-[var(--color-text-soft)]">
              <a href="mailto:cse@sstu.edu.bd" className="flex items-center gap-2 hover:text-sst-teal transition-colors">
                <Mail className="w-4 h-4 text-sst-teal/80" />
                cse@sstu.edu.bd
              </a>
              <a href="tel:+8802XXXXXXXX" className="flex items-center gap-2 hover:text-sst-teal transition-colors">
                <Phone className="w-4 h-4 text-sst-teal/80" />
                +880-2-XXXXXXXX
              </a>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sst-teal/80 mt-0.5 shrink-0" />
                <span>
                  Department of CSE, Sunamganj Science and Technology
                  University, Sunamganj-3000, Bangladesh
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {SOCIAL.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal flex items-center justify-center transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <FooterColumn title="About" links={FOOTER_LINKS.About} icon={Atom} />
          <FooterColumn
            title="Academics"
            links={FOOTER_LINKS.Academics}
            icon={GraduationCap}
          />
          <FooterColumn
            title="Research"
            links={FOOTER_LINKS.Research}
            icon={Microscope}
          />
          <FooterColumn
            title="Community"
            links={FOOTER_LINKS.Community}
            icon={ArrowUpRight}
          />
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--color-surface-border)] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--color-text-muted)]">
            © {year} Department of Computer Science &amp; Engineering, Sunamganj
            Science and Technology University. All rights reserved.
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Built with Next.js · Prisma · NextAuth · Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  icon: Icon,
}: {
  title: string;
  links: { name: string; href: string }[];
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div>
      <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-strong)] tracking-tight mb-4">
        <Icon className="w-3.5 h-3.5 text-sst-teal" />
        {title}
      </h4>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href + l.name}>
            <Link
              href={l.href}
              className="text-sm text-[var(--color-text-soft)] hover:text-sst-teal transition-colors"
            >
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}