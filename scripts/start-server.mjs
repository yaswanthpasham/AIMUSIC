import { createServer } from "node:http";
import process from "node:process";
import next from "next";

const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOSTNAME || "0.0.0.0";
const app = next({ dev: false, dir: process.cwd(), hostname, port });
const handle = app.getRequestHandler();

try {
  await app.prepare();

  createServer((req, res) => {
    handle(req, res);
  }).listen(port, hostname, () => {
    console.log(`MUSICGPT AI ready on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Failed to start MUSICGPT AI server:", error);
  process.exit(1);
}
