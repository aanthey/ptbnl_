import express, { type ErrorRequestHandler } from "express";
import { Constants } from "./database.types.js";
import { getSupabase } from "./supabase.js";

const app = express();

app.use((req, res, next) => {
  res.on("finish", () => {
    console.log(req.method, req.path, res.statusCode);
  });
  next();
});

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/trade-targets", async (req, res, next) => {
  const statuses = Constants.public.Enums.trade_target_status;
  const status = statuses.find((value) => value === req.query.status);
  if (req.query.status !== undefined && !status) {
    return next({ status: 400 });
  }

  let query = getSupabase().from("trade_targets").select("*");
  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query.order("priority").order("player_name").order("id");
  if (error) throw error;

  res.json(data);
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: "Malformed JSON" });
    return;
  }

  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: "Invalid request" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};

app.use(handleError);

export default app;
