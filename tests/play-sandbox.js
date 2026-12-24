// Plays the sandbox: atoms from electrons, a catalysed reaction, the full periodic table and paging.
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
  const page = await (await browser.newContext({ ...devices["Pixel 7"] })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://localhost:${server.address().port}/`);
  const shots = process.argv[2];

  await page.click('[data-view="hall"]');
  await page.click("#sandbox");
  await page.click('[data-view="lab"]');
  const search = (text) => page.fill("#shelffilter input", text);
  const add = async (name, n = 1) => { await page.selectOption("#amount", String(n)); await page.click(`[aria-label="Add ${name}"]`); };
  const react = async () => {
    await page.click("#react");
    if (await page.isVisible("#discovery")) await page.click("#discovery .go");
    return page.textContent("#result h2");
  };
  const log = [];

  await page.click("#clear");
  await search("56fe");
  await add("Iron-56");
  await search("");
  await add("Electron", 26);
  log.push(["iron atom", await react()]);

  await page.click("#clear");
  await search("nitrogen");
  await add("Nitrogen gas");
  await search("hydrogen gas");
  await add("Hydrogen gas", 5);
  await page.click('#bench [aria-label="Remove one Hydrogen gas"]');
  await page.click('#bench [aria-label="Remove one Hydrogen gas"]');
  await page.fill("#temp", "2.875");
  await page.fill("#press", "2");
  log.push(["no catalyst", await react(), await page.textContent("#result p")]);
  await search("iron atom");
  await add("Iron atom");
  log.push(["ammonia", await react()]);
  await page.screenshot({ path: `${shots}/ammonia.png` });

  await page.click("#clear");
  await search("");
  log.push(["shelf cards", await page.locator("#shelf .chip").count(), await page.locator("#shelf .groupbox").count()]);
  await page.click('[data-view="library"]');
  log.push(["table cells", await page.locator("#ptable .cell").count(), await page.textContent("#isocount")]);
  await page.screenshot({ path: `${shots}/collection.png`, fullPage: false });
  await page.locator("#ptable").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/table.png` });
  console.log(log.map((l) => l.join(" | ")).join("\n"));
  console.log("sideways scroll", await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), "errors", errors);
  await browser.close();
  server.close();
})();
