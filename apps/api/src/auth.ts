import { schema } from "@umuhanga/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "./db";
import { env, features, isProduction } from "./env";
import { emails } from "./lib/mail";
import { log } from "./lib/logger";

/** Social sign-in providers are switched on by their environment variables. */
const socialProviders = {
  ...(features.google ? { google: { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, prompt: "select_account" as const } } : {}),
  // Sign-in asks only for the profile; repository access is requested later, when someone connects GitHub to a project.
  ...(features.github ? { github: { clientId: env.GITHUB_CLIENT_ID!, clientSecret: env.GITHUB_CLIENT_SECRET!, scope: ["read:user", "user:email"] } } : {}),
};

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
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await emails.resetPassword(user.email, user.name, url);
    },
  },
  emailVerification: {
    // Verification is offered, not required, so people can start working right away.
    sendOnSignUp: features.email,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await emails.verifyEmail(user.email, user.name, url);
    },
  },
  socialProviders,
  account: {
    accountLinking: { enabled: true, trustedProviders: ["google", "github"], allowDifferentEmails: true },
  },
  user: {
    changeEmail: { enabled: false },
    deleteUser: { enabled: true },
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
  onAPIError: {
    errorURL: `${env.WEB_ORIGIN}/sign-in`,
    onError: (error) => log.error("auth error", { error: String(error) }),
  },
});

export type AuthSession = typeof auth.$Infer.Session;
