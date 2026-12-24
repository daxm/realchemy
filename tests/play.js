// Plays the built app in a phone-sized browser and takes screenshots.
const { chromium, devices } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const APP = path.join(__dirname, "../dist/app");
const TYPES = { ".html": "text/html", ".json": "application/json", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };

(async () => {
  const server = http.createServer((req, res) => {
    const file = path.join(APP, req.url === "/" ? "index.html" : path.normalize(req.url));
    if (!file.startsWith(APP) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] });
    res.end(fs.readFileSync(file));
  }).listen(0);
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices["Pixel 7"] });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);

  const add = (name) => page.click(`[aria-label="Add ${name}"]`);
  const heat = (x) => page.fill("#temp", String(x));
  const run = async (names, t) => {
    await page.click("#clear");
    for (const n of names) await add(n);
    await heat(t);
    await page.click("#react");
    if (await page.isVisible("#discovery")) await page.click("#discovery .go");
    return page.textContent("#result h2");
  };
  // Free oxygen is off by default; turn it on so water can be made early.
  await page.click('[data-view="hall"]');
  await page.click("#gifts");
  await page.click('[data-view="lab"]');
  const log = [];
  log.push(await run(["Up quark", "Up quark", "Down quark"], 11.7));
  log.push(await run(["Up quark", "Down quark", "Down quark"], 11.7));
  log.push(await run(["Proton", "Neutron"], 8.5));
  log.push(await run(["Proton", "Electron"], 3.3));
  log.push(await run(["Hydrogen atom", "Hydrogen atom"], 2.45));
  await page.click("#spark");
  log.push(await run(["Hydrogen gas", "Hydrogen gas", "Oxygen gas"], 2.45));
  log.push(await run(["Proton", "Proton"], 2.45));
  console.log(log.join(" | "));
  await page.screenshot({ path: process.argv[2] + "/bench.png" });
  await page.click('[data-view="hall"]');
  await page.screenshot({ path: process.argv[2] + "/seals.png" });
  console.log("seals", await page.textContent("#count"));

  await page.reload();
  console.log("seals after reload", await page.textContent("#count"));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  console.log("offline title", await page.textContent("h1"));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log("sideways scroll", overflow, "errors", errors);
  await browser.close();
  server.close();
})();
