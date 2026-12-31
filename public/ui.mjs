import { icon, logo } from './icons.mjs';
import { lake, motionButton, setupCinema } from './cinema.mjs';
import {
  dayKey,
  today,
  stages,
  active,
  overdue,
  find,
  money,
  balance,
  inconsistent,
  paise,
} from './model.mjs';

export const $ = (selector) => document.querySelector(selector);
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const btn = (action, label, id = '', css = 'btn', extra = '') =>
  `<button type="button" class="${css}" data-action="${action}" data-id="${esc(id)}" ${extra}>${label}</button>`;
export const line = (name, value, css = '') =>
  `<div class="row ${css}"><span>${name}</span><b>${value}</b></div>`;
export const detail = (name, value) => `<div><small>${name}</small><b>${esc(value || '—')}</b></div>`;
export const panel = (name, body, tools = '') =>
  `<section class="card panel"><div class="row wrap paneltitle"><h2>${name}</h2>${tools}</div>${body}</section>`;
export const empty = (name, action = '') => `<div class="empty"><h3>${name}</h3>${action}</div>`;
export const count = (n) => `<span class="count">${n}</span>`;
export const box = (label, message, type = 'neutral') =>
  `<div class="noticebox ${type}">${icon(type === 'ok' ? 'check' : 'alert')}<div><b>${label}</b>${message}</div></div>`;
export function options(values, current) {
  return values
    .map((item) => {
      const [id, name] = Array.isArray(item) ? item : [item, item];
      return `<option value="${esc(id)}" ${String(current) === String(id) ? 'selected' : ''}>${esc(name)}</option>`;
    })
    .join('');
}
export function dateLabel(date, relative = true) {
  if (!date) return 'No date';
  const now = new Date(),
    tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (relative && date === today()) return 'Today';
  if (relative && date === dayKey(tomorrow)) return 'Tomorrow';
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(relative && date.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }),
  });
}
export const timeLabel = (time) =>
  time
    ? new Date('2000-01-01T' + time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : 'Time to confirm';
export const artNames = ['Golden hour', 'Citrus', 'Coast', 'Night', 'Coffee', 'Forest'];
const files = [
  'golden-hour',
  'summer-in-a-can',
  'room-to-breathe',
  'after-hours',
  'morning-ritual',
  'field-notes',
];
export const cover = (p) =>
  `<img alt="" class="cover" src="graphics/${files[Number(p?.art)] || files[0]}.svg">`;
export const thumb = (p) => `<span class="thumb">${cover(p)}</span>`;
export const nameOf = (members, id) => find(members, id)?.name || 'Unassigned';
export const avatar = (name, index = 0) =>
  `<span class="avatar a${index % 4}" aria-hidden="true">${esc(
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase(),
  )}</span>`;
export const summary = (p) =>
  `<div class="flex">${thumb(p)}<div><h3>${esc(p.project)}</h3><small>${esc(p.client)} · ${money(balance(p))} outstanding</small></div></div>`;
export const paymentLabel = (p) =>
  inconsistent(p) ? 'Check receipts' : !paise(p.fee) ? 'No fee' : balance(p) ? money(balance(p)) : 'Paid';
export const stageButton = (p) =>
  btn(
    active(p) ? 'quickStage' : 'reopen',
    esc(p.stage) + icon('down'),
    p.id,
    'stage ' + (stages.includes(p.stage) ? p.stage : ''),
    `aria-haspopup="dialog" aria-label="${active(p) ? 'Change stage' : 'Reopen project'} for ${esc(p.project)} · ${esc(p.stage)}"`,
  );
export const deadlineButton = (p, css = 'due') =>
  !active(p)
    ? `<span class="due"><span class="tinylabel">Target </span>${dateLabel(p.deadline)}</span>`
    : btn(
        'quickDate',
        (overdue(p) ? 'Overdue · ' : '<span class="tinylabel">Due </span>') + dateLabel(p.deadline),
        p.id,
        css + (overdue(p) ? ' bad' : ''),
        `aria-label="Change deadline for ${esc(p.project)} · ${dateLabel(p.deadline)}"`,
      );
export function projectRow(p, members, selection) {
  const owner = nameOf(members, p.ownerId);
  const label = esc(p.project);
  const pick =
    selection && active(p)
      ? `<input type="checkbox" data-pick="${esc(p.id)}" aria-label="Select ${label}" ${selection.has(p.id) ? 'checked' : ''}>`
      : '';
  const name = btn(
    'open',
    `${thumb(p)}<span class="grow"><span class="truncate pname">${label}</span><small class="truncate">${esc(p.client)}</small></span>`,
    p.id,
    'mini projectName',
  );
  const person =
    (p.ownerId
      ? avatar(
          owner,
          members.findIndex((m) => m.id === p.ownerId),
        )
      : '') + `<span class="ownerName">${esc(owner)}</span>`;
  const amount = paymentLabel(p) + (balance(p) ? '<span class="tinylabel"> left</span>' : '');
  return `<div class="project" data-id="${esc(p.id)}">
    <div class="flex firstCell">${pick}${name}</div>
    ${stageButton(p)}
    ${active(p) ? btn('quickOwner', person, p.id, 'flex owner', `aria-label="Change owner for ${label} · ${esc(owner)}"`) : `<span class="flex owner">${person}</span>`}
    ${deadlineButton(p)}
    ${btn('payment', amount, p.id, 'amount ' + (inconsistent(p) ? 'bad' : balance(p) ? '' : 'good'), `aria-label="Payments for ${label} · ${paymentLabel(p)}"`)}
    ${btn('projectMenu', icon('more'), p.id, 'rowMenu', `aria-haspopup="dialog" aria-label="More actions for ${label}"`)}
  </div>`;
}
export function hero(event, callSheet = false) {
  const { p, s } = event || {};
  const meta = s
    ? `<div class="meta">
        <span>${icon('agenda')}${dateLabel(s.date)}</span>
        <span>${icon('clock')}${timeLabel(s.time)}</span>
        ${s.location ? `<span>${icon('pin')}${esc(s.location)}</span>` : ''}
      </div>`
    : '';
  const label = callSheet ? 'Call sheet' : event ? 'Next shoot' : 'Schedule';
  const action = event
    ? shootButton('sheet', p, s, 'View call sheet ' + icon('go'))
    : btn('book', 'Schedule shoot ' + icon('plus'));
  return `<section class="hero ${callSheet ? 'sheetCover' : 'spotlight'}">
    ${callSheet ? cover(p) : `<div class="scene" aria-hidden="true">${lake}</div>`}
    <div class="heroCopy">
      <div class="byline">
        <span class="legend">${icon('cam')}${label}</span>
        ${p ? `<span class="client">${esc(p.client)}</span>` : ''}
      </div>
      <h2>${p ? esc(p.project) : 'No upcoming shoots'}</h2>
      ${meta}
      ${callSheet ? '' : action}
    </div>
    ${callSheet ? '' : motionButton('shootMotion')}
  </section>`;
}
export const shootButton = (action, p, s, label, css = 'btn', extra = '') =>
  btn(action, label, p.id, css, `data-shoot="${esc(s.id)}" ${extra}`);
export const pages = {
  home: 'Overview',
  projects: 'Projects',
  agenda: 'Schedule',
  people: 'Clients',
  money: 'Finances',
  crew: 'Team',
};
export function navLink(key, page) {
  const on = key === page;
  return btn(
    'nav',
    icon(key) + pages[key],
    key,
    'nav' + (on ? ' active' : ''),
    on ? 'aria-current="page"' : '',
  );
}
export function setup() {
  $('#loginBrand').innerHTML = $('#brand').innerHTML = logo + '<span>NexGen<small>Creators</small></span>';
  setupCinema();
  $('#authFoot').innerHTML = icon('people') + ' Studio administrator access';
  $('#mobileBrand').innerHTML = logo + 'NexGen Creators';
  $('#tools').innerHTML = icon('projects') + 'Data tools';
  $('#search').innerHTML = icon('search') + '<span>Search projects</span><span class="key">/</span>';
  $('#mobileSearch').innerHTML = icon('search');
  $('#new').innerHTML = icon('plus') + '<span>New<span class="newfull"> project</span></span>';
}
export function shell(user, page) {
  const keys = Object.keys(pages);
  const group = (list) => list.map((k) => navLink(k, page)).join('');
  $('#title').textContent = page === 'home' ? 'Studio overview' : pages[page];
  $('#navigation').innerHTML =
    '<div class="navhead">Workspace</div>' +
    group(keys.slice(0, 3)) +
    '<div class="navhead second">Management</div>' +
    group(keys.slice(3));
  $('#mobile').innerHTML =
    group(keys.slice(0, 3)) +
    btn('more', icon('more') + 'More', '', 'nav' + (keys.slice(3).includes(page) ? ' active' : ''));
  $('.profile').innerHTML =
    avatar(user) + `<div><b>${esc(user)}</b><small>Studio admin</small></div>` + icon('more');
  $('#mobileProfile').innerHTML = avatar(user);
}
export function renderStatus(status) {
  const mobile = matchMedia('(max-width:760px)').matches;
  const saved = status === 'Saved',
    problem = ['Offline', 'Retry needed', 'Conflict'].includes(status);
  const label = saved ? 'All changes saved' : status === 'Saving' ? 'Saving changes…' : status;
  const date = new Date().toLocaleDateString('en-GB', {
    ...(!mobile ? { weekday: 'long' } : {}),
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  $('#date').innerHTML =
    `<span>${date}</span><span class="saveState ${saved ? 'good' : problem ? 'bad' : ''}">${mobile ? status : label}</span>`;
  $('#syncSide').innerHTML = icon(problem ? 'alert' : saved ? 'check' : 'clock') + label;
  $('#syncMessage').innerHTML = problem
    ? `<div class="syncTop">${box(label, status === 'Conflict' ? 'Resolve the changes in the open form.' : 'Showing the last confirmed workspace. Unsaved edits will be lost on reload.', 'warn')}${btn('retry', 'Retry')}</div>`
    : '';
}
