import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview, seed } from './preview.mjs';
import { openPage, sizes } from './capture.mjs';
const { server, db, url } = await preview();
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const pages = [];
async function tab(path = '') {
  const p = await openPage(browser, url + path);
  pages.push(p);
  p.on('pageerror', (e) => errors.push(e.message));
  return p;
}
const button = (p, action, id) =>
  p.locator(`[data-action="${action}"]${id === undefined ? '' : '[data-id="' + id + '"]'}:visible`).first();
const press = (p, ...args) => button(p, ...args).click();
const el = (p, key) => p.locator(`#dlg [name="${key}"]`);
const fill = async (p, fields) => {
  for (const [k, v] of Object.entries(fields)) await el(p, k).fill(v);
};
const submit = (p) => p.click('#dlg button[type=submit]');
const closed = (p) => p.locator('#dlg').waitFor({ state: 'hidden' });
const save = async (p) => {
  await submit(p);
  await closed(p);
};
const shot = async (p, name) =>
  p.screenshot({ path: `review/${process.env.REVIEW_DIR || 'after'}/${name}.png` });
const record = (id) => db.payload.projects.find((p) => p.id === id);
const modal = (p) => p.locator('#dlg');
const nav = async (p, id) => {
  if (p.viewportSize().width <= 760 && ['crew', 'people', 'money'].includes(id)) await press(p, 'more');
  await press(p, 'nav', id);
};
const checkLayout = async (p, label) => {
  const dimensions = await p.evaluate(() => {
    const d = document.querySelector('dialog[open]');
    return [
      document.documentElement.scrollWidth - innerWidth,
      d ? d.scrollWidth - d.clientWidth : 0,
      ...[
        ...document.querySelectorAll(
          '.panel, .formbody, .fields, .inner, .filterbar, .stack, .metric, .attn, .breakdown, .heroCopy',
        ),
      ].map((e) => e.scrollWidth - e.clientWidth),
    ];
  });
  assert.ok(Math.max(...dimensions) <= 1, `${label} at ${p.viewportSize().width}: ${dimensions}`);
};
async function checkMotion(p, selector) {
  const button = p.locator(selector);
  const reflection = p.locator('.scene:visible .reflection path').first();
  const motionState = () => reflection.evaluate((path) => getComputedStyle(path).animationPlayState);
  assert.equal(await button.isVisible(), false);
  assert.equal(await reflection.evaluate((path) => path.getAnimations().length), 0);
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(await reflection.evaluate((path) => path.getAnimations().length), 1);
  assert.equal(await motionState(), 'running');
  await button.click();
  assert.equal(await motionState(), 'paused');
  assert.equal(await button.getAttribute('aria-label'), 'Play background motion');
  if (selector === '#shootMotion') {
    await nav(p, 'projects');
    await nav(p, 'home');
    assert.equal(await motionState(), 'paused');
    assert.equal(await button.getAttribute('aria-label'), 'Play background motion');
  }
  await button.press('Enter');
  assert.equal(await motionState(), 'running');
  await p.emulateMedia({ reducedMotion: 'reduce' });
}
async function download(p, action) {
  const [file] = await Promise.all([p.waitForEvent('download'), press(p, action)]);
  return readFileSync(await file.path(), 'utf8');
}
try {
  console.log('Chrome', browser.version());
  if (process.argv[2] !== 'layout') {
    const p = await tab(),
      b = await tab('/?user=Dev');
    await press(p, 'new');
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Shift+Tab');
    assert.equal(await p.evaluate(() => document.activeElement.type), 'submit');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.dataset.action), 'close');
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'new');
    await p.keyboard.press('/');
    await p.fill('#query', 'not a film');
    assert.match(await modal(p).innerText(), /No matching projects/);
    await p.keyboard.press('Escape');
    await nav(p, 'projects');
    await press(p, 'stage', 'Edit');
    assert.equal(await p.locator('.project').count(), 2);
    await press(p, 'filters');
    await p.fill('#term', 'After');
    assert.equal(await p.locator('.project').count(), 1);
    await press(p, 'clear');
    await press(p, 'open', 'p4');
    await press(p, 'edit');
    await fill(p, { notes: 'A draft' });
    await press(b, 'payment', 'p4');
    await press(b, 'receipt');
    await fill(b, { amount: '5000.25' });
    await save(b);
    await p.waitForFunction(() =>
      document.querySelector('.project[data-id="p4"]').innerText.includes('14,999.75'),
    );
    assert.equal(await el(p, 'notes').inputValue(), 'A draft');
    await save(p);
    assert.equal(record('p4').paid, 17000.25);
    assert.equal(record('p4').notes, 'A draft');
    await press(p, 'open', 'p4');
    await press(p, 'edit');
    await fill(p, { notes: 'A revised' });
    await b.reload();
    await nav(b, 'projects');
    await press(b, 'open', 'p4');
    await press(b, 'edit');
    await fill(b, { notes: 'B revised' });
    await save(b);
    await submit(p);
    await p.waitForSelector('.conflict');
    await shot(p, 'conflict');
    await p.check('#dlg [value="local"]');
    await press(p, 'resolve');
    await closed(p);
    assert.equal(record('p4').notes, 'A revised');
    console.log('PASS keyboard, filters, competing payment, conflict choice');
    await press(p, 'new');
    await fill(p, { client: '   ', project: 'Temporary job', paid: '250' });
    await submit(p);
    assert.equal(await p.evaluate(() => document.activeElement.name), 'client');
    await fill(p, { client: 'Orbit' });
    await submit(p);
    assert.match(await modal(p).innerText(), /exceed/);
    await fill(p, { fee: '50000', paid: '0', deadline: '2027-01-02' });
    await p.evaluate(() => {
      window.offline = true;
    });
    await submit(p);
    await p.waitForSelector('#formError [data-action="retry"]');
    assert.equal(db.payload.projects.length, 7);
    await p.evaluate(() => {
      window.offline = false;
      window.loseResponse = true;
    });
    await p.click('#dlg [data-action="retry"]');
    await p.waitForSelector('#formError [data-action="retry"]');
    await p.click('#dlg [data-action="retry"]');
    await closed(p);
    assert.equal(db.payload.projects.length, 8);
    const id = db.payload.projects[0].id;
    await nav(p, 'agenda');
    await press(p, 'schedule', 'Month');
    await press(p, 'book', '2026-12-30');
    assert.equal(await el(p, 'date').inputValue(), '2026-12-30');
    await el(p, 'project').selectOption(id);
    await submit(p);
    await fill(p, { time: '09:00', duration: '90', brief: 'Morning' });
    await save(p);
    await press(p, 'sheet', id);
    assert.match(await modal(p).innerText(), /Morning/);
    await shot(p, 'call-sheet');
    await press(p, 'outcome');
    await el(p, 'status').selectOption('Done');
    await save(p);
    assert.equal(record(id).stage, 'Edit');
    await nav(p, 'home');
    await press(p, 'open', id);
    await press(p, 'review');
    await fill(p, { link: 'https://example.test/cut' });
    await save(p);
    await press(p, 'open', id);
    await press(p, 'review');
    await shot(p, 'cut-review');
    await el(p, 'decision').selectOption('Changes requested');
    await fill(p, { feedback: 'Move title', timecode: '0:21' });
    await save(p);
    assert.equal(record(id).stage, 'Edit');
    await press(p, 'open', id);
    await press(p, 'review');
    await save(p);
    await press(p, 'open', id);
    await press(p, 'review');
    await el(p, 'decision').selectOption('Approved');
    await save(p);
    assert.equal(record(id).stage, 'Review');
    await press(p, 'open', id);
    await press(p, 'deliver');
    await save(p);
    assert.equal(record(id).stage, 'Delivered');
    assert.equal(record(id).reviews.length, 2);
    console.log('PASS offline/retry, schedule, outcome, versions and delivery');
    await nav(p, 'crew');
    await press(p, 'team', 'Payouts');
    await press(p, 'work');
    await el(p, 'type').selectOption('Edit');
    assert.equal(await el(p, 'rate').inputValue(), '501');
    await el(p, 'projectId').selectOption(id);
    await fill(p, { units: '0.25', paid: '125.25' });
    await save(p);
    await press(p, 'member', 'm0');
    await fill(p, { editRate: '700' });
    await save(p);
    const work = db.payload.workLogs[0];
    await press(p, 'work', work.id);
    assert.equal(await el(p, 'rate').inputValue(), '501');
    await save(p);
    assert.match(await download(p, 'payroll'), /"125.25","125.25","0"/);
    await nav(p, 'money');
    await press(p, 'payment', 'p4');
    await press(p, 'correct');
    await fill(p, { amount: '10000', reason: 'Recheck original receipt' });
    await save(p);
    assert.equal(record('p4').paid, 15000.25);
    await press(p, 'payment', 'p4');
    await press(p, 'follow');
    await fill(p, { followUp: '2027-01-02' });
    await save(p);
    assert.equal(record('p4').followUp, '2027-01-02');
    await nav(p, 'people');
    await press(p, 'client', 'name:orbit');
    assert.equal(await p.locator('.project').count(), 1);
    await press(p, 'tools');
    assert.equal((await download(p, 'export')).trim().split('\n').length, 2);
    const backup = await download(p, 'backup');
    const file = (body) =>
      p.setInputFiles('#file', {
        name: 'backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(body),
      });
    const rev = db.revision;
    await file('{"schema":"bad"}');
    await p.waitForSelector('#formError .fail');
    assert.equal(db.revision, rev);
    await press(p, 'close');
    await press(p, 'open', id);
    await press(p, 'edit');
    await press(p, 'remove');
    await p.click('#confirm .action-red');
    await closed(p);
    assert.equal(db.payload.workLogs[0].projectId, '');
    db.payload = { projects: [], members: [], workLogs: [] };
    db.revision++;
    await p.reload();
    await p.waitForSelector('.empty');
    await press(p, 'tools');
    await file(backup);
    await p.waitForSelector('#dlg button[type=submit]');
    await submit(p);
    await p.click('#confirm .action-red');
    await closed(p);
    assert.equal(record('p4').paid, 15000.25);
    assert.equal(record(id).reviews.length, 2);
    assert.equal(db.payload.workLogs[0].paid, 125.25);
    console.log('PASS payroll, corrections, filtered export, delete and empty workspace restore');
    await p.evaluate(() => {
      localStorage.setItem('unrelated', 'keep');
      localStorage.setItem('studio-flow-work-v1', 'private');
    });
    await press(p, 'account');
    await press(p, 'logout');
    await p.click('#confirm .btn.primary');
    await p.waitForSelector('#authForm');
    assert.deepEqual(await p.evaluate(() => Object.keys(localStorage)), ['unrelated']);
    assert.equal(await p.locator('#content').innerText(), '');
    await p.fill('#authUsername', 'wrong');
    await p.fill('#authPassword', 'fictional');
    await p.click('#showPassword');
    await p.click('#authForm [type=submit]');
    await p.waitForSelector('#authError:not(:empty)');
    await p.fill('#authUsername', 'studio');
    await p.click('#authForm [type=submit]');
    await p.waitForSelector('#appShell');
    await press(p, 'new');
    await fill(p, { project: 'Private draft' });
    await p.evaluate(() => window.expire());
    assert.equal(await modal(p).innerHTML(), '');
    assert.equal(await p.locator('#content').innerHTML(), '');
    await b.reload();
    await press(b, 'new');
    await fill(b, { project: 'Draft only' });
    await b.keyboard.press('Escape');
    await b.click('#confirm [autofocus]');
    assert.equal(await el(b, 'project').inputValue(), 'Draft only');
    await b.keyboard.press('Escape');
    await b.click('#confirm .action-red');
    await closed(b);
    assert.equal(db.payload.projects.length, 8);
    await p.close();
    await b.close();
    console.log('PASS logout, login rejection, re-login and expiry');
  }
  if (process.argv[2] !== 'flows') {
    db.payload = seed();
    db.revision++;
    const p = await tab();
    await checkMotion(p, '#shootMotion');
    assert.deepEqual(await p.locator('.stageKey b').allTextContents(), ['2', '2', '1']);
    await press(p, 'sheet', 'p0');
    assert.match(await modal(p).innerText(), /Pawna Lake/);
    await p.keyboard.press('Escape');
    await closed(p);
    console.log('PASS overview, stage counts, call sheet, pause and reduced motion');
    for (const width of [
      320, 360, 390, 450, 451, 590, 591, 760, 761, 768, 900, 901, 1024, 1050, 1051, 1220, 1221, 1280, 1440,
    ]) {
      const device = Object.keys(sizes).find((k) => sizes[k][0] === width);
      await p.setViewportSize({ width, height: device ? sizes[device][1] : 850 });
      for (const id of ['home', 'projects', 'agenda', 'people', 'money', 'crew']) {
        await nav(p, id);
        await checkLayout(p, id);
        if (id === 'home') {
          const layout = await p.evaluate(() => {
            const banner = document.querySelector('.spotlight').getBoundingClientRect();
            const main = document.querySelector('main').getBoundingClientRect();
            const titles = [...document.querySelectorAll('.metric b')];
            return [
              banner.left - main.left,
              main.right - banner.right,
              new Set(titles.map((e) => e.getBoundingClientRect().top)).size,
            ];
          });
          assert.deepEqual(layout, [0, 0, width <= 760 ? 2 : 1], 'Hero edges and totals at ' + width);
        }
        if (device && ['projects', 'crew'].includes(id)) await shot(p, device + '-' + id);
        if (id === 'agenda') {
          await press(p, 'schedule', 'Month');
          await checkLayout(p, 'calendar');
        }
        if (id === 'money') {
          await press(p, 'finance', 'Costs & margins');
          await checkLayout(p, 'costs');
        }
      }
      await press(p, 'team', 'Payouts');
      await checkLayout(p, 'payroll');
      for (const action of ['member', 'work', 'new']) {
        await press(p, action);
        if (action === 'work') {
          await el(p, 'memberId').selectOption('m3');
          await el(p, 'type').selectOption('Edit');
          await el(p, 'projectId').selectOption('p3');
          await fill(p, { units: '0.25', notes: 'Social cut · closing titles' });
          await p.locator('#dlg .close').focus();
        }
        await checkLayout(p, action);
        if (device && action === 'work') await shot(p, device + '-work');
        await p.keyboard.press('Escape');
        if (action === 'work') await p.click('#confirm .action-red');
      }
      console.log('PASS layout', width);
    }
    db.payload.projects[0].project = 'long'.repeat(25);
    db.payload.projects[0].client = 'client'.repeat(13);
    db.payload.projects[0].fee = 9876543210.55;
    db.payload.members[1].name = 'Name'.repeat(20);
    delete db.payload.projects[0].art;
    db.revision++;
    await p.reload();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 700 });
      for (const id of ['home', 'projects', 'agenda', 'people', 'money', 'crew']) {
        await nav(p, id);
        await checkLayout(p, 'long names ' + id);
      }
    }
    console.log('PASS long names, missing art, large INR');
    const signin = await tab('/?user=login');
    await checkMotion(signin, '#posterMotion');
    for (const [width, height] of [
      [1440, 900],
      [720, 450],
      [320, 568],
    ]) {
      await signin.setViewportSize({ width, height });
      await checkLayout(signin, 'login');
      await shot(signin, 'login-' + width);
    }
  }
  assert.deepEqual(errors, []);
} catch (e) {
  for (const p of pages.filter((p) => !p.isClosed())) {
    console.error((await p.locator('body').innerText()).slice(-650));
    await shot(p, 'failure' + pages.indexOf(p));
  }
  throw e;
} finally {
  await browser.close();
  server.close();
}
