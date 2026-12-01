import "server-only";
import z from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().nonempty().describe("Database url"),
  BETTER_AUTH_SECRET: z.string().nonempty().describe("Better auth secret"),
  BETTER_AUTH_URL : z.string().nonempty().describe("Base url of for better auth"),
  GITHUB_CLIENT_ID : z.string().nonempty().describe("Github client id"),
  GITHUB_CLIENT_SECRET : z.string().nonempty().describe("Github client secret"),
  GITHUB_APP_ID: z.string(),
  GITHUB_APP_NAME : z.string(),
  GITHUB_APP_PRIVATE_KEY : z.string(),
  NEXT_PUBLIC_GITHUB_PUBLIC_LINK: z.url(),
  GITHUB_WEBHOOK_SECRET:z.string()
});

function createEnv(env: NodeJS.ProcessEnv) {
  const safeParseResult = envSchema.safeParse(env);
  if (!safeParseResult.success) {
    throw new Error(safeParseResult.error.message);
  }
  return safeParseResult.data;
}

export const env = createEnv(process.env);
