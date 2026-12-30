import { chromium } from 'playwright';
import { preview } from './preview.mjs';
export const sizes = { desktop: [1440, 1050], tablet: [1024, 1152], phone: [390, 844], compact: [768, 1024] };
export async function openPage(browser, url, [width, height] = sizes.desktop) {
  const p = await browser.newPage({
    viewport: { width, height },
    timezoneId: 'Asia/Kolkata',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await p.clock.setFixedTime(new Date('2026-12-29T10:00:00+05:30'));
  p.setDefaultTimeout(6000);
  p.on('pageerror', (err) => console.error(err));
  await p.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(new URL(url).origin + '/')
      ? r.continue()
      : r.abort(),
  );
  await p.goto(url);
  await p.locator(url.includes('login') ? '#authForm' : '#appShell').waitFor();
  await p.evaluate(() => document.fonts.ready);
  return p;
}
if (['before', 'after', 'enhanced'].includes(process.argv[2])) {
  const version = process.argv[2];
  const { server, url } = await preview(0, process.argv[3]);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [device, size] of Object.entries(sizes)) {
      for (const view of ['overview', 'login']) {
        const p = await openPage(browser, url + (view === 'login' ? '/?user=login' : ''), size);
        await p.screenshot({ path: `review/${version}/${device}-${view}.png` });
        await p.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}
