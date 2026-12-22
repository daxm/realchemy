// Draws the app icons (an original flask) into src/.
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 100 100">
      <rect width="100" height="100" fill="#2e2012"/>
      <path d="M43 22h14v18l14 27c3 6-1 11-7 11H36c-6 0-10-5-7-11l14-27z" fill="#f6ecd0" stroke="#e2c36c" stroke-width="3"/>
      <path d="M36 57h28l6 11c2 4 0 7-4 7H34c-4 0-6-3-4-7z" fill="#2f6a57"/>
      <rect x="39" y="18" width="22" height="6" rx="2" fill="#e2c36c"/></svg></body>`);
    await page.screenshot({ path: `${__dirname}/../src/icon-${size}.png` });
  }
  await browser.close();
})();
