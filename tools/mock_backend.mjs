import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixturesDir = path.join(__dirname, "..", "src", "lib", "api", "fixtures");

const server = http.createServer((req, res) => {
  // Add CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Tenant-ID, Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || "";
  console.log(`[Mock Backend] ${req.method} ${url}`);

  if (url === "/health" || url === "/api/v1/health") {
    const healthFile = fs.existsSync(path.join(fixturesDir, "real_health.json"))
      ? path.join(fixturesDir, "real_health.json")
      : path.join(fixturesDir, "assumed", "health.json");
    const data = fs.readFileSync(healthFile, "utf8");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(data);
    return;
  }

  if (url.startsWith("/api/v1/memory/metrics")) {
    const metricsFile = fs.existsSync(path.join(fixturesDir, "real_memory_metrics.json"))
      ? path.join(fixturesDir, "real_memory_metrics.json")
      : path.join(fixturesDir, "assumed", "memory_metrics.json");
    const data = fs.readFileSync(metricsFile, "utf8");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(data);
    return;
  }

  if (url.startsWith("/api/v1/calendar")) {
    const data = fs.readFileSync(path.join(fixturesDir, "calendar_ics.ics"), "utf8");
    res.writeHead(200, { "Content-Type": "text/calendar" });
    res.end(data);
    return;
  }

  // Fallback 404
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found", path: url }));
});

const PORT = 8000;
server.listen(PORT, () => {
  console.log(`[Mock Backend] Running on http://localhost:${PORT}`);
});

