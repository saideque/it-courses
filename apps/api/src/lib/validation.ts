import { z } from 'zod'

// Shared input rules so auth, profile and reset stay consistent.
// bcrypt truncates at 72 bytes, so cap length there.
export const passwordSchema = z.string().min(8).max(72)

// Only http(s) — plain z.url() accepts javascript:/data:/ftp: which we never want
// for a stored, later-rendered URL (e.g. an avatar in <img src>).
export const httpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .url()
  .refine((u) => /^https?:\/\//i.test(u), { message: 'URL must be http(s)' })
