"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  Code2,
  ChevronDown,
  ArrowUpRight,
  LogIn,
  LayoutDashboard,
  LogOut,
  Home,
  Megaphone,
  CalendarDays,
  Users,
  GraduationCap,
  Bookmark,
  Mail,
  Microscope,
  Trophy,
  Camera,
  BookOpen,
  Library,
  Atom,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

type NavChild = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };
type NavItem =
  | { name: string; href: string; icon: React.ComponentType<{ className?: string }>; children?: undefined }
  | { name: string; href: string; icon: React.ComponentType<{ className?: string }>; children: NavChild[] };

// BUET-style order: Home → About → People (with sub-items) → Academics (with sub-items) → Research (with sub-items) → Notices → Events → Achievements → Contact
const NAV_LINKS: NavItem[] = [
  { name: "Home", href: "/", icon: Home },
  { name: "About", href: "/about", icon: BookOpen },
  {
    name: "People",
    href: "/faculty",
    icon: Users,
    children: [
      { name: "Faculty Members", href: "/faculty", icon: Users },
      { name: "Students", href: "/student", icon: GraduationCap },
      { name: "Alumni", href: "/alumni", icon: Bookmark },
    ],
  },
  {
    name: "Academics",
    href: "/programs",
    icon: GraduationCap,
    children: [
      { name: "Programs of Study", href: "/programs", icon: GraduationCap },
      { name: "Academics Overview", href: "/academics", icon: BookOpen },
      { name: "Course Materials", href: "/materials", icon: Library },
    ],
  },
  {
    name: "Research",
    href: "/research",
    icon: Microscope,
    children: [
      { name: "Featured Research", href: "/research", icon: Microscope },
      { name: "Research Areas", href: "/research/areas", icon: Atom },
    ],
  },
  { name: "Notices", href: "/notices", icon: Megaphone },
  { name: "Events", href: "/events", icon: CalendarDays },
  { name: "Achievements", href: "/achievements", icon: Trophy },
  { name: "Contact", href: "/contact", icon: Mail },
];

const COMPUTER_CLUBS_URL = "https://countmein.com";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated" && !!session?.user;
  const dashboardHref =
    session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Close mobile menu + any open dropdown whenever the route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional route-change reset
    setOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const isClubActive = pathname.startsWith("/clubs");

  const renderDesktopLink = (link: NavItem) => {
    const hasChildren = !!link.children?.length;
    const active = isActive(link.href);
    const dropdownActive =
      hasChildren && link.children!.some((c) => isActive(c.href));
    const isOpen = openDropdown === link.name;

    if (!hasChildren) {
      return (
        <Link
          key={link.href}
          href={link.href}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            active
              ? "bg-sst-teal/15 text-sst-teal"
              : "text-[var(--color-text-soft)] hover:text-[var(--color-text-strong)] hover:bg-[var(--color-surface)]"
          }`}
        >
          {link.name}
        </Link>
      );
    }

    return (
      <div
        key={link.name}
        className="relative"
        onMouseEnter={() => setOpenDropdown(link.name)}
        onMouseLeave={() =>
          setOpenDropdown((cur) => (cur === link.name ? null : cur))
        }
      >
        <button
          type="button"
          onClick={() => setOpenDropdown(isOpen ? null : link.name)}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            active || dropdownActive || isOpen
              ? "bg-sst-teal/15 text-sst-teal"
              : "text-[var(--color-text-soft)] hover:text-[var(--color-text-strong)] hover:bg-[var(--color-surface)]"
          }`}
        >
          {link.name}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
        {isOpen && (
          <div
            role="menu"
            className="absolute top-full left-0 mt-2 min-w-[14rem] rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-popover)]/95 backdrop-blur-xl shadow-2xl shadow-black/20 dark:shadow-black/40 p-1.5 z-50"
          >
            {link.children!.map((child) => {
              const Icon = child.icon;
              const childActive = isActive(child.href);
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  role="menuitem"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    childActive
                      ? "bg-sst-teal/15 text-sst-teal"
                      : "text-[var(--color-text-soft)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-strong)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 opacity-80" />
                  {child.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[var(--color-background)]/70 backdrop-blur-xl border-b border-[var(--color-surface-border)]"
          : "bg-[var(--color-background)]/40 backdrop-blur-md"
      }`}
    >
      <nav className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          aria-label="SSTU CSE Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sst-teal to-sst-blue flex items-center justify-center shadow-lg shadow-sst-teal/20 group-hover:shadow-sst-teal/40 transition-shadow">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-outfit font-bold text-sm tracking-tight">
              SSTU <span className="text-sst-teal">CSE</span>
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Department Portal
            </span>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map(renderDesktopLink)}
          <a
            href={COMPUTER_CLUBS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-1 ${
              isClubActive
                ? "bg-sst-teal/15 text-sst-teal"
                : "text-[var(--color-text-soft)] hover:text-[var(--color-text-strong)] hover:bg-[var(--color-surface)]"
            }`}
          >
            Clubs
            <ArrowUpRight className="w-3 h-3 opacity-70" />
          </a>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {isAuthed ? (
            <Link
              href={dashboardHref}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-sst-teal/15 hover:border-sst-teal/40 hover:text-sst-teal text-sm font-semibold transition-all"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sst-teal/15 border border-sst-teal/40 text-sst-teal hover:bg-sst-teal/25 text-sm font-semibold transition-all"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-[var(--color-surface-strong)]"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-300 ${
          open ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="container mx-auto px-4 pb-6 pt-2">
          <div className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-surface-border)] backdrop-blur-xl p-2">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              const hasChildren = !!link.children?.length;
              const isExpanded = openDropdown === link.name;

              if (!hasChildren) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-sst-teal/15 text-sst-teal"
                      : "text-[var(--color-text-soft)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.name}
                  </Link>
                );
              }

              return (
                <div key={link.name} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown(isExpanded ? null : link.name)
                    }
                    aria-expanded={isExpanded}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-sst-teal/15 text-sst-teal"
                      : "text-[var(--color-text-soft)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {link.name}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="ml-4 pl-4 border-l border-[var(--color-surface-border)] space-y-1">
                      {link.children!.map((child) => {
                        const ChildIcon = child.icon;
                        const childActive = isActive(child.href);
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    childActive
                      ? "bg-sst-teal/10 text-sst-teal"
                      : "text-[var(--color-text-soft)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-strong)]"
                  }`}
                          >
                            <ChildIcon className="w-3.5 h-3.5 opacity-80" />
                            {child.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <a
              href={COMPUTER_CLUBS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-soft)] hover:bg-[var(--color-surface)]"
            >
              <span className="flex items-center gap-3">
                <Camera className="w-4 h-4" />
                Clubs
              </span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </a>
            <div className="border-t border-[var(--color-surface-border)] my-2" />
            {/* Theme toggle in mobile drawer */}
            <div className="px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest">Theme</span>
              <ThemeToggle />
            </div>
            <div className="border-t border-[var(--color-surface-border)] my-2" />
            {isAuthed ? (
              <>
                <Link
                  href={dashboardHref}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[var(--color-text-strong)] hover:bg-[var(--color-surface)]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-soft)] hover:bg-[var(--color-surface)]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-sst-teal/15 text-sst-teal hover:bg-sst-teal/25"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
