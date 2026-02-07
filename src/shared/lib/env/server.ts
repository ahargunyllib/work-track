import { env as cfEnv } from "cloudflare:workers";

export const env = {
  // biome-ignore lint/style/noNonNullAssertion: TODO: fix this
  D1Database: cfEnv.work_track!,
  BETTER_AUTH_SECRET: cfEnv.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: cfEnv.BETTER_AUTH_URL,
};
