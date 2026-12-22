import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { RequestHandler } from "express";
import type { Database } from "./database.types.js";

declare global {
  namespace Express {
    interface Locals {
      db: SupabaseClient<Database>;
      userId: string;
    }
  }
}

export const requireUser: RequestHandler = async (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  const token = req.get("Authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) return next({ status: 401, publicMessage: "Please log in." });

  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Missing Supabase configuration");
  }

  // A fresh client keeps each request's identity separate, including concurrent requests.
  const db = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) {
    if (error && (!error.status || error.status >= 500)) {
      return next({ status: 503, publicMessage: "Authentication is unavailable." });
    }
    return next({ status: 401, publicMessage: "Invalid or expired session." });
  }
  res.locals.db = db;
  res.locals.userId = data.user.id;
  next();
};
