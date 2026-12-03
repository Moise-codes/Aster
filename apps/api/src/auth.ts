import { schema } from "@umuhanga/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "./db";
import { env, isProduction } from "./env";
import { log } from "./lib/logger";

export const auth = betterAuth({
  appName: "Umuhanga",
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  basePath: "/api/auth",
  trustedOrigins: [env.WEB_ORIGIN],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    // Email delivery arrives with a mail provider; in development the link is logged.
    sendResetPassword: async ({ user, url }) => {
      log.info("Password reset requested", { email: user.email, ...(isProduction ? {} : { url }) });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  advanced: {
    cookiePrefix: "umuhanga",
    useSecureCookies: isProduction,
  },
});

export type AuthSession = typeof auth.$Infer.Session;
