import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import authConfig from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
      }
      if (
        token.id &&
        (trigger === "signIn" ||
          trigger === "update" ||
          !("householdId" in token) ||
          token.householdId == null)
      ) {
        const member = await prisma.householdMember.findFirst({
          where: { userId: token.id as string },
          select: { householdId: true, role: true },
          orderBy: { joinedAt: "asc" },
        });
        token.householdId = member?.householdId ?? null;
        token.role = member?.role ?? null;
      }
      return token;
    },
  },
});
