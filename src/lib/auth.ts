import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { Prisma } from "@prisma/client";

import authRepository from "@/backend/crossCutting/auth/repositories/auth.repository";
import authService from "@/backend/crossCutting/auth/services/auth.service";
import { ForbiddenError } from "@/backend/utils/appError";
import {
  checkRateLimit,
  consumeRateLimit,
  resetRateLimit,
} from "@/backend/utils/rateLimiter";
import { isValidDashboardRole } from "@/lib/dashboardRoutes";

const LOGIN_RATE_LIMIT = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
};

function isDatabaseInfrastructureError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientUnknownRequestError ||
    error instanceof Prisma.PrismaClientRustPanicError
  );
}

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "ejemplo@gmail.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const rateKey = `login:${credentials.email.trim().toLowerCase()}`;
        const rateStatus = await checkRateLimit(rateKey, LOGIN_RATE_LIMIT);
        if (!rateStatus.allowed) {
          console.warn("[AUTH_RATE_LIMITED]", { rateKey });
          throw new Error("AUTH_RATE_LIMITED");
        }

        try {
          const user = await authService.authenticateUser(
            credentials.email,
            credentials.password
          );

          if (!user) {
            await consumeRateLimit(rateKey, LOGIN_RATE_LIMIT);
            return null;
          }

          await resetRateLimit(rateKey);

          return {
            id: user.userId,
            name: user.name,
            email: user.email,
            tenantId: user.tenantId,
            role: user.role,
            tenantSlug: user.tenant?.slug || null,
            tokenVersion: user.tokenVersion,
          };
        } catch (error: unknown) {
          if (
            error instanceof ForbiddenError &&
            (error.message === "TENANT_SUSPENDED" ||
              error.message === "EMAIL_NOT_VERIFIED")
          ) {
            await resetRateLimit(rateKey);
            throw new Error(error.message);
          }

          if (error instanceof Error && error.message === "AUTH_RATE_LIMITED") {
            throw error;
          }

          const requestId = crypto.randomUUID();

          if (isDatabaseInfrastructureError(error)) {
            console.error("[AUTH_DB_ERROR]", { requestId, error });
            throw new Error("AUTH_SERVICE_UNAVAILABLE");
          }

          console.error("[AUTH_INTERNAL_ERROR]", { requestId, error });
          throw new Error("AUTH_INTERNAL_ERROR");
        }
      },
    }),
  ],
  pages: {
    signIn: "/auth/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.tenantId = user.tenantId;
        token.role = user.role;
        token.tenantSlug = user.tenantSlug;
        token.tokenVersion = user.tokenVersion;
        token.revoked = false;
        token.suspended = false;
        return token;
      }

      if (!token.id || token.revoked) {
        return token;
      }

      if (!isValidDashboardRole(token.role as string | undefined)) {
        token.id = "";
        token.tenantId = null;
        token.role = "";
        token.tenantSlug = null;
        token.revoked = true;
        token.suspended = false;
        return token;
      }

      try {
        const currentUser = await authRepository.getUserTokenVersion(token.id);
        const isTenantSuspended =
          token.role !== "superAdmin" && currentUser?.tenant?.status === "suspended";

        if (isTenantSuspended) {
          token.id = "";
          token.tenantId = null;
          token.role = "";
          token.tenantSlug = null;
          token.revoked = true;
          token.suspended = true;
        } else if (!currentUser || currentUser.tokenVersion !== (token.tokenVersion ?? 0)) {
          token.id = "";
          token.tenantId = null;
          token.role = "";
          token.tenantSlug = null;
          token.revoked = true;
          token.suspended = false;
        }
      } catch (error) {
        console.error("[AUTH_TOKEN_VERSION_CHECK_ERROR]", error);
      }

      return token;
    },
    async session({ session, token }) {
      if (token.revoked || !token.id) {
        session.user.id = "";
        session.user.tenantId = null;
        session.user.role = "";
        session.user.tenantSlug = null;
        session.user.suspended = Boolean(token.suspended);
        return session;
      }

      if (token) {
        session.user.id = token.id as string;
        session.user.tenantId = token.tenantId as string;
        session.user.role = token.role as string;
        session.user.tenantSlug = token.tenantSlug as string;
      }
      return session;
    },
  },
  secret:
    process.env.NEXTAUTH_SECRET ??
    (process.env.NODE_ENV === "production" ? undefined : "koda-dev-only-secret"),
};
