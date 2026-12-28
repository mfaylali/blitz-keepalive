const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false,
    args: ['--disable-blink-features=AutomationControlled','--no-sandbox','--disable-setuid-sandbox'],
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1920, height: 1080 }, locale: 'en-US', timezoneId: 'America/New_York',
  });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'plugins', { get: () => [1,2,3,4,5] });
    window.chrome = { runtime: {} };
    Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    Object.defineProperty(navigator, 'permissions', {
      get: () => ({ query: async () => ({ state: 'granted' }) }),
    });
  });
  const page = await context.newPage();

  const URLS = [
    'https://luxanella.prod.page/',         // ← Blitz direct (celui qui compte)
    'https://www.luxanella.com/',           // ← Vercel (bonus, réveille l'ISR)
  ];
  let lastStatus = 0;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      for (const URL of URLS) {
        const resp = await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
      lastStatus = resp.status();
      console.log(`Attempt ${attempt}: Visit ${lastStatus} - ${new Date().toISOString()}`);
      if (lastStatus === 200) { console.log(`✅ ${URL} awake`); }
      }
    } catch (e) {
      console.log(`Attempt ${attempt}: error ${e.message}`);
    }
    if (attempt < 4) { await page.waitForTimeout(8000); }  // laisse le cold start finir
  }

  // scroll humain
  await page.evaluate(() => window.scrollBy(0, 300 + Math.random()*200));
  await browser.close();

  if (lastStatus !== 200) { console.error(`❌ Still ${lastStatus} after retries`); process.exit(1); }
  console.log('✅ Done');
})();
