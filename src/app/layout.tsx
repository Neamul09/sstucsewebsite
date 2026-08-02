import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import { NoticeMarquee } from "@/components/NoticeMarquee";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import ThemeScript from "@/components/ThemeScript";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: {
    default: "SSTU CSE Department Portal",
    template: "%s · SSTU CSE",
  },
  description:
    "The official portal of the Department of Computer Science & Engineering at SSTU — notices, events, faculty, alumni, and academics in one place.",
  applicationName: "SSTU CSE Portal",
  authors: [{ name: "SSTU CSE Department" }],
  keywords: [
    "SSTU",
    "CSE",
    "Computer Science",
    "Department Portal",
    "Notices",
    "Events",
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#050810" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen antialiased font-outfit">
        <SessionProvider session={session}>
          <ThemeProvider>
            <Navbar />
            <NoticeMarquee />
            <main className="pt-[7.75rem] min-h-[calc(100vh-4rem)]">{children}</main>
            <Footer />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "var(--color-popover)",
                  color: "var(--color-popover-foreground)",
                  border: "1px solid var(--color-border)",
                  backdropFilter: "blur(12px)",
                  borderRadius: "0.75rem",
                  fontSize: "0.875rem",
                },
                success: { iconTheme: { primary: "#14b8a6", secondary: "#fff" } },
                error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
              }}
            />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}