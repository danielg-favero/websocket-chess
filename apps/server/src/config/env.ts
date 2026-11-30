import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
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
