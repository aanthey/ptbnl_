import { existsSync } from "node:fs";
import app from "./app.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`PTBNL_ listening at http://localhost:${port}`);
});
