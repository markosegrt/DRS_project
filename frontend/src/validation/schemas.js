import { z } from "zod";

export const registerSchema = z.object({
  first_name: z.string().trim().min(2).max(80),
  last_name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(200),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  gender: z.enum(["M", "F", "OTHER"]),
  country: z.string().trim().min(2).max(80),
  street: z.string().trim().min(2).max(120),
  street_number: z.string().trim().min(1).max(20),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(200),
});

export const updateProfileSchema = z.object({
  first_name: z.string().trim().min(2).max(80),
  last_name: z.string().trim().min(2).max(80),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  gender: z.enum(["M", "F", "OTHER"]),
  country: z.string().trim().min(2).max(80),
  street: z.string().trim().min(2).max(120),
  street_number: z.string().trim().min(1).max(20),
});
