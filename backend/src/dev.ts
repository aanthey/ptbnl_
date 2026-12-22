import { existsSync } from "node:fs";
import app from "./app.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port);

server.on("listening", () => {
  console.log(`PTBNL_ listening at http://localhost:${port}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other server before restarting.`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
