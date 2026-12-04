import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROUTES = [
  { path: "/", name: "dashboard" },
  { path: "/tenants", name: "tenants" },
  { path: "/domains", name: "domains" },
  { path: "/agents", name: "agents" },
  { path: "/conversations", name: "conversations" },
  { path: "/inventory", name: "inventory" },
  { path: "/activity", name: "activity" },
  { path: "/monitoring", name: "monitoring" },
  { path: "/settings", name: "settings" },
];

const VIEWPORTS = [
  { name: "1440px", width: 1440, height: 900 },
  { name: "390px", width: 390, height: 844 },
];

const THEMES = ["light", "dark"];

const labelArg = process.argv.find((a) => a.startsWith("--label="));
const label = labelArg ? labelArg.split("=")[1] : (process.argv.includes("--backend-on") ? "backend_on" : "backend_off");

async function main() {
  const qaDir = path.resolve(__dirname, "..", "qa");
  if (!fs.existsSync(qaDir)) {
    fs.mkdirSync(qaDir, { recursive: true });
  }

  const browser = await chromium.launch();
  const consoleErrors = [];
  const hydrationWarnings = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });

    const page = await context.newPage();

    page.on("console", (msg) => {
      const text = msg.text();
      if (msg.type() === "error") {
        consoleErrors.push(`[${vp.name}][${label}] ${text}`);
      }
      if (text.includes("Hydration") || text.includes("hydration")) {
        hydrationWarnings.push(`[${vp.name}][${label}] ${text}`);
      }
    });

    for (const route of ROUTES) {
      for (const theme of THEMES) {
        const url = `http://localhost:3000${route.path}`;
        try {
          await page.goto(url, { waitUntil: "load", timeout: 10000 });

          // Set theme
          await page.evaluate((t) => {
            document.documentElement.setAttribute("data-theme", t);
          }, theme);

          await page.waitForTimeout(400);

          const fileName = `${route.name}_${theme}_${vp.name}_${label}.png`;
          const filePath = path.join(qaDir, fileName);

          await page.screenshot({ path: filePath, fullPage: false });
          console.log(`Saved screenshot: ${fileName}`);
        } catch (err) {
          console.error(`Failed ${route.name} (${theme}, ${vp.name}, ${label}):`, err.message);
        }
      }
    }

    await context.close();
  }

  await browser.close();

  const reportFile = path.join(qaDir, `qa_report_${label}.json`);
  const report = {
    label,
    backendTarget: label === "backend_on" ? "mock_backend_port_8000 (test tooling)" : "backend_offline",
    consoleErrors,
    hydrationWarnings,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
  console.log(`QA capture (${label}) completed.`);
  console.log("Total Console Errors:", consoleErrors.length);
  console.log("Total Hydration Warnings:", hydrationWarnings.length);
}

main().catch(console.error);
