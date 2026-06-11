// import { z } from "zod";
// import dotenv from "dotenv";

// dotenv.config();

// const envSchema = z.object({
//   PORT: z.string().optional(),
//   DB_HOST: z.string().min(1),
//   DB_PORT: z.coerce.number().int().positive(),
//   DB_USER: z.string().min(1),
//   DB_PASSWORD: z.string(),
//   DB_NAME: z.string().min(1),

//   JWT_ACCESS_SECRET: z.string().min(16),
//   JWT_REFRESH_SECRET: z.string().min(16),
//   JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900), // 15m
//   JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000), // 30d
// });

// export const env = envSchema.parse(process.env);

import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();
const envSchema = z.object({
  PORT: z.string().optional(),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive(),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().optional().default(""),
  DB_NAME: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000),
});

export const env = envSchema.parse(process.env);