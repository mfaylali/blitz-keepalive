const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1920, height: 1080 },
    locale: 'en-US',
    timezoneId: 'America/New_York',
  });

  // Masquer l'automatisation
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
    Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    window.chrome = { runtime: {} };
  });

  const page = await context.newPage();

  // Visiter le site
  await page.goto('https://luxanella.prod.page/', {
    waitUntil: 'networkidle',
    timeout: 60000,
  });

  // Comportement humain (scroll aléatoire)
  await page.waitForTimeout(2000 + Math.random() * 3000);
  await page.evaluate(() => window.scrollBy(0, 300 + Math.random() * 200));
  await page.waitForTimeout(1000 + Math.random() * 2000);
  await page.evaluate(() => window.scrollBy(0, 200 + Math.random() * 150));

  console.log('✅ Visit OK -', new Date().toISOString());
  await browser.close();
})();
