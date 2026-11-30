import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z.string().min(32),
  WEB_ORIGIN: z
    .url({ protocol: /^https?$/ })
    .transform((url) => new URL(url).origin),
});

const result = envSchema.safeParse(process.env);

console.assert(
  result.success,
  "Invalid environment variables:\n%s",
  result.error && z.prettifyError(result.error),
);

if (!result.success) {
  process.exit(1);
}

export const env = result.data;
