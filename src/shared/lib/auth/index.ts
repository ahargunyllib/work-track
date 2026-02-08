import { db, schema } from "@/server/db";
import { env } from "@/shared/lib/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";

export const auth = betterAuth({
  appName: "work-track",
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      users: schema.userTable,
      sessions: schema.sessionTable,
      accounts: schema.accountTable,
      verifications: schema.verificationTable,
    },
    usePlural: true,
  }),
  trustedOrigins: [
    "https://work-track.ahargunyllib.dev",
    "http://localhost:3000",
  ],
  emailAndPassword: {
    enabled: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 3600, // 1 hour
    },
  },
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  // advanced: {
  //   defaultCookieAttributes: {
  //     sameSite: "none",
  //     secure: true,
  //     httpOnly: true,
  //   },
  //   crossSubDomainCookies: {
  //     enabled: true,
  //     domain: "work-track.ahargunyllib.dev",
  //   },
  // },
  plugins: [tanstackStartCookies()],
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "manager",
        input: true,
      },
    },
  },
});
