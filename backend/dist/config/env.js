"use strict";
// import { z } from "zod";
// import dotenv from "dotenv";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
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
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.string().optional(),
    DB_HOST: zod_1.z.string().min(1),
    DB_PORT: zod_1.z.coerce.number().int().positive(),
    DB_USER: zod_1.z.string().min(1),
    DB_PASSWORD: zod_1.z.string().optional().default(""),
    DB_NAME: zod_1.z.string().min(1),
    JWT_ACCESS_SECRET: zod_1.z.string().min(16),
    JWT_REFRESH_SECRET: zod_1.z.string().min(16),
    JWT_ACCESS_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(900),
    JWT_REFRESH_TTL_SECONDS: zod_1.z.coerce.number().int().positive().default(2592000),
});
exports.env = envSchema.parse(process.env);
//# sourceMappingURL=env.js.map