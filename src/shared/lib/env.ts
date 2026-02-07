import { env as cfEnv } from "cloudflare:workers";

export const env = {
  // biome-ignore lint/style/noNonNullAssertion: TODO
  D1Database: cfEnv.work_track!,
};
