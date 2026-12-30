// Read local PNGs into a browser canvas for comparison. No files are uploaded.
import { readFileSync, existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { sizes } from './capture.mjs';

const browser = await chromium.launch({ channel: 'chrome' });
const png = (path) => 'data:image/png;base64,' + readFileSync(path).toString('base64');
try {
  const p = await browser.newPage();
  for (const device in sizes) {
    for (const [view, id] of [
      ['overview', device === 'compact' ? '60-compact' : '59-workspace'],
      ['login', '02-login'],
      ['projects', '04-projects'],
      ['work', '44-work'],
      ['crew', '39-team'],
    ]) {
      const ref = `NexGen-UI/screens/${device}/${id}.png`,
        actual = `review/after/${device}-${view}.png`;
      if (!existsSync(ref)) continue;
      const result = await p.evaluate(
        async (sources) => {
          const [a, b] = await Promise.all(
            sources.map(async (src) => {
              const image = new Image();
              image.src = src;
              await image.decode();
              const canvas = document.createElement('canvas');
              canvas.width = image.width;
              canvas.height = image.height;
              const c = canvas.getContext('2d');
              c.drawImage(image, 0, 0);
              return c.getImageData(0, 0, image.width, image.height);
            }),
          );
          if (a.width !== b.width || a.height !== b.height) throw Error('Different dimensions');
          let different = 0;
          for (let i = 0; i < a.data.length; i += 4) {
            if ([0, 1, 2].some((k) => Math.abs(a.data[i + k] - b.data[i + k]) > 16)) different++;
          }
          return ((100 * different) / (a.width * a.height)).toFixed(2);
        },
        [png(ref), png(actual)],
      );
      console.log(device, view, result + '% pixels differ by >16 on an RGB channel');
    }
  }
} finally {
  await browser.close();
}
