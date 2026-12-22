import express, { type ErrorRequestHandler } from "express";
import tradeTargets from "./trade-targets.js";

const app = express();

app.use((req, res, next) => {
  const path = req.path;
  res.on("finish", () => {
    console.log(req.method, path, res.statusCode);
  });
  next();
});

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/trade-targets", tradeTargets);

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

  if (err.status === 404) {
    res.status(404).json({ error: "Trade target not found" });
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
