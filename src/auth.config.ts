import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { MemberRole } from "@prisma/client";

export default {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  pages: { signIn: "/sign-in" },
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.householdId = (token.householdId as string | null) ?? null;
        session.user.role = (token.role as MemberRole | null) ?? null;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
