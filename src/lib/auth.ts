import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "@auth/core/jwt";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { LoginSchema } from "@/lib/validators";

export type AppRole = "STUDENT" | "TEACHER" | "CR" | "ADMIN";

declare module "next-auth" {
  /** Extra fields on the Session.user object. */
  interface Session {
    user: {
      id: string;
      role: AppRole;
      studentId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: AppRole;
    studentId?: string | null;
    // Allow unknown extra keys (added by Credentials provider's authorize()).
    [key: string]: unknown;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role?: AppRole;
    studentId?: string | null;
    id?: string;
  }
}

// Reference the JWT type so the augmentation is retained during compilation.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type _AppJwt = JWT;

export const { handlers, auth, signIn, signOut } = NextAuth({
  // v5 reads AUTH_SECRET automatically; fall back to NEXTAUTH_SECRET for legacy compat.
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (raw) => {
        const parsed = LoginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({
          where: { email },
          include: { studentProfile: true },
        });
        if (!user) return null;

        // If the user signed up via OAuth, `password` will be null — reject
        // credentials sign-in for those accounts.
        if (!user.password) return null;

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as AppRole,
          studentId: user.studentProfile?.studentId ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.studentId = user.studentId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = (token.id as string) ?? session.user.id;
        session.user.role = (token.role as AppRole) ?? "STUDENT";
        session.user.studentId = (token.studentId as string | null) ?? null;
      }
      return session;
    },
  },
});

/** Convenience helper: assert the request is from an authenticated user. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("UNAUTHENTICATED");
  }
  return session.user;
}

/** Convenience helper: assert the request is from an admin. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return user;
}