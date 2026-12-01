// Capturas do redesign v2 contra um servidor local.
//   npm run build && npx next start -p 3100
//   REVIEW_URL=http://localhost:3100 node scripts/screenshots-v2.mjs
// Guarda em artifacts/v2/ e falha se houver erros na consola ou scroll horizontal.
import assert from "node:assert/strict";
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const base = process.env.REVIEW_URL || "http://localhost:3100";
assert.ok(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base), "Só contra um servidor local");
const out = "artifacts/v2";
fs.mkdirSync(out, { recursive: true });

const viewports = [
  { name: "1440", width: 1440, height: 960 },
  { name: "1024", width: 1024, height: 768 },
  { name: "390", width: 390, height: 844, mobile: true },
  { name: "360", width: 360, height: 740, mobile: true },
];
const screens = [
  { name: "inicio", path: "/" },
  { name: "projetos", path: "/projetos" },
  { name: "projeto", path: "/projetos/shopping-fortaleza" },
  { name: "servicos", path: "/servicos" },
  { name: "sobre", path: "/sobre" },
  { name: "setup", path: "/setup" },
  { name: "contacto", path: "/contacto" },
  { name: "loja", path: "/shop" },
  { name: "versoes", path: "/versions" },
  { name: "agora", path: "/now" },
  { name: "en-home", path: "/en" },
];

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: chromium.args,
  headless: true,
});
const problems = [];
try {
  for (const theme of ["dark", "light"]) {
    for (const vp of viewports) {
      for (const screen of screens) {
        // Todos os ecrãs a 1440 e 390; só o início nas outras larguras.
        if (!["1440", "390"].includes(vp.name) && screen.name !== "inicio") continue;
        const page = await browser.newPage();
        page.on("pageerror", (e) => problems.push(`${screen.path} ${vp.name} ${theme}: ${e.message}`));
        page.on("console", (m) => {
          // 503 do Spotify sem credenciais e 404 do Vercel Analytics em local são esperados.
          if (m.type() === "error" && !/503|404/.test(m.text()))
            problems.push(`${screen.path} ${vp.name} ${theme}: ${m.text()}`);
        });
        await page.evaluateOnNewDocument((t) => {
          try {
            localStorage.setItem("theme", t);
          } catch {}
        }, theme);
        await page.setViewport({
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: vp.mobile ? 2 : 1,
          isMobile: Boolean(vp.mobile),
          hasTouch: Boolean(vp.mobile),
        });
        await page.goto(base + screen.path, { waitUntil: "networkidle2", timeout: 60_000 });
        await page.evaluate(() => document.fonts.ready);
        await new Promise((r) => setTimeout(r, 400));
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        if (overflow > 0) problems.push(`${screen.path} ${vp.name}: scroll horizontal ${overflow}px`);
        await page.screenshot({ path: `${out}/${screen.name}-${vp.name}-${theme}.png` });
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
console.log(problems.length ? problems.join("\n") : "Sem erros.");
process.exitCode = problems.length ? 1 : 0;
