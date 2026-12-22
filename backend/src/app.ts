import express, { type ErrorRequestHandler } from "express";
import tradeTargets from "./trade-targets.js";
import { getPlayerProfile, searchPlayers } from "./lib/mlb.js";

const app = express();

app.use((req, res, next) => {
  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3001,http://127.0.0.1:3001")
    .split(",").map(value => value.trim());
  const origin = req.get("Origin");
  res.vary("Origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return next({ status: 403, publicMessage: "Origin not allowed." });
  }
  if (origin) res.set("Access-Control-Allow-Origin", origin);
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.sendStatus(204);
    return;
  }
  next();
});

app.use((req, res, next) => {
  const path = req.path;
  res.on("finish", () => {
    console.log(req.method, path, res.statusCode);
  });
  next();
});

app.use(express.json());

app.get(["/", "/api/health"], (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/trade-targets", tradeTargets);

app.get("/api/mlb/players", async (req, res, next) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length < 2) {
    return next({ status: 400, publicMessage: "Search must be at least 2 characters." });
  }

  try {
    const players = await searchPlayers(search);
    res.json(players);
  } catch {
    next({ status: 502, publicMessage: "MLB player search is unavailable." });
  }
});

app.get("/api/mlb/players/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) {
    return next({ status: 400, publicMessage: "Invalid MLB player ID." });
  }
  try {
    const profile = await getPlayerProfile(id);
    if (!profile) return next({ status: 404, publicMessage: "MLB player not found." });
    res.json(profile);
  } catch {
    next({ status: 502, publicMessage: "MLB profile is unavailable." });
  }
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

  if (err.publicMessage) {
    res.status(err.status).json({ error: err.publicMessage });
    return;
  }

  if (err.status === 404) {
    res.status(404).json({ error: "Trade target not found" });
    return;
  }

  if (err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: "Invalid request" });
    return;
  }

  console.error("Request failed", err.code ?? err.name ?? "Unknown error");
  res.status(500).json({ error: "Internal server error" });
};

app.use(handleError);

export default app;
