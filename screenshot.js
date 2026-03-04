// screenshot.js
const { chromium } = require('playwright');
const url = "https://www.loc.gov/resource/sn82014726/1925-08-28/ed-1/?sp=7&q=gender&st=text&r=0.661,0.18,0.33,0.475,0";

(async () => {
  // Launch browser (headless)
  const browser = await chromium.launch();

  try {
    // Create a new context with a large viewport and deviceScaleFactor > 1 for higher DPI
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 }, // base viewport
      deviceScaleFactor: 2,                    // 2x for retina / higher resolution
    });

    const page = await context.newPage();

    // Navigate and wait until network is idle
    await page.goto(url, { waitUntil: 'networkidle' });

    // Optional: ensure lazy-loaded content is present (scroll to bottom)
    await page.evaluate(async () => {
      const distance = 1000;
      const delay = (ms) => new Promise(r => setTimeout(r, ms));
      while (document.scrollingElement.scrollTop + window.innerHeight < document.scrollingElement.scrollHeight) {
        document.scrollingElement.scrollBy(0, distance);
        await delay(250);
      }
      // small final wait for lazy images to load
      await delay(500);
    });

    // Take full-page screenshot. The output size = page pixel size * deviceScaleFactor.
    await page.screenshot({
      path: 'screenshot.png',
      fullPage: true,
    });

    console.log('Saved screenshot-highres.png');
  } finally {
    await browser.close();
  }
})();

