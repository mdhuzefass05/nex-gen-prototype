// Keep the existing rupee fields at the storage boundary. All totals below are in paise.
export const stages = ['Shoot', 'Edit', 'Review', 'Delivered'];
export const outcomes = ['Scheduled', 'Done', 'Postponed', 'Delayed'];
export const rates = {
  'Phone shoot': 'phoneRate',
  'Camera shoot': 'cameraRate',
  Edit: 'editRate',
  Other: 'otherRate',
};
export const uid = () => crypto.randomUUID();
export const normalize = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
export const clientKey = (p) => (p.clientId ? 'id:' + p.clientId : 'name:' + normalize(p.client));
export const dayKey = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const today = () => dayKey(new Date());
export const active = (p) => p.stage !== 'Delivered';
export const overdue = (p) => active(p) && p.deadline && p.deadline < today();
export const nextShoot = (projects) =>
  events(projects).find(({ p, s }) => {
    if (!active(p) || !['Scheduled', 'Delayed'].includes(s.status)) return false;
    if (!s.time) return s.date >= today();
    const end = new Date(s.date + 'T' + s.time).getTime() + (s.duration || 0) * 60000;
    return end >= Date.now();
  });
export const find = (list, id) => list.find((x) => x.id === id);
export const total = (rows, fn) => rows.reduce((n, r) => n + fn(r), 0);

export function paise(value) {
  const s = String(value);
  if (!/^\d+(\.\d{1,2})?$/.test(s))
    throw Error('Enter a non-negative amount with at most two decimal places.');
  const [whole, part = ''] = s.split('.');
  const amount = Number(whole) * 100 + Number(part.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount > Number.MAX_SAFE_INTEGER / 2)
    throw Error('Amount is too large.');
  return amount;
}
export const rupees = (value) => value / 100;
export const money = (n) =>
  '₹' +
  rupees(n).toLocaleString('en-IN', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 });
export function earned(w) {
  const quarters = w.units * 4;
  const product = paise(w.rate) * quarters;
  if (!Number.isSafeInteger(quarters) || quarters < 1 || !Number.isSafeInteger(product))
    throw Error('Use positive quarter units within the supported range.');
  return Math.round(product / 4); // Half a paise rounds up per work log.
}
export const payDue = (w) => earned(w) - paise(w.paid);
export const received = (p) => total(p.receipts, (r) => paise(r.amount) * (r.reverse ? -1 : 1));
export const balance = (p) => Math.max(0, paise(p.fee) - received(p));
export const inconsistent = (p) => received(p) > paise(p.fee) || received(p) < 0;
export function finances({ projects, workLogs }) {
  const labor = new Map(projects.map((p) => [p.id, 0]));
  let unassigned = 0;
  for (const w of workLogs) {
    if (labor.has(w.projectId)) labor.set(w.projectId, labor.get(w.projectId) + earned(w));
    else unassigned += earned(w);
  }
  const cost = (p) => paise(p.expense) + labor.get(p.id);
  const net = (p) => paise(p.fee) - cost(p);
  const projectNet = total(projects, net);
  return {
    labor,
    cost,
    net,
    booked: total(projects, (p) => paise(p.fee)),
    collected: total(projects, received),
    outstanding: total(projects, balance),
    expenses: total(projects, (p) => paise(p.expense)),
    linked: total(projects, (p) => labor.get(p.id)),
    unassigned,
    projectNet,
    studioNet: projectNet - unassigned,
    payDue: total(workLogs, payDue),
  };
}

// A legacy cumulative payment is one undated entry. Re-reading the same row is idempotent.
export function upgrade(p) {
  const receipts =
    p.receipts ?? (Number(p.paid) ? [{ id: 'opening-' + p.id, amount: p.paid, opening: true }] : []);
  const shoots =
    p.shoots ??
    (p.shootDate
      ? [{ id: 'shoot-' + p.id, date: p.shootDate, status: p.shootStatus || 'Scheduled', crew: [] }]
      : []);
  return { ...p, receipts, shoots, reviews: p.reviews ?? [], ownerId: p.ownerId ?? '' };
}
export function projectFields(p) {
  const first = p.shoots[0];
  return { ...p, paid: rupees(received(p)), shootDate: first?.date || '', shootStatus: first?.status || '' };
}
export const completedShoots = (shots) => shots.length > 0 && shots.every((s) => s.status === 'Done');
export const pendingReview = (p) => p?.reviews.at(-1)?.status === 'Pending';
export const readyToDeliver = (p) => p.stage === 'Review' && p.reviews.at(-1)?.status === 'Approved';
export function transition(p, shots, stage = p.stage, reopen = false) {
  if (p.stage === 'Delivered' && !reopen && stage !== 'Delivered')
    throw Error('Reopen this delivered project first.');
  if (stage === 'Shoot' && completedShoots(shots)) {
    if (p.stage && p.stage !== 'Shoot')
      throw new Invalid('stage', 'All shoots are complete. Schedule another shoot to return to Shoot.');
    stage = 'Edit';
  }
  return projectFields({ ...p, stage, shoots: shots });
}
export function events(projects) {
  return projects
    .flatMap((p) => p.shoots.map((s) => ({ p, s })))
    .sort((a, b) => (a.s.date + (a.s.time || '24')).localeCompare(b.s.date + (b.s.time || '24')));
}
function start(s) {
  return Date.parse(s.date + 'T' + s.time + 'Z') / 60000;
}
export function overlaps(projects, p, s) {
  if (!s.time || !s.duration || s.status === 'Postponed') return [];
  const crew = [p.ownerId, ...s.crew].filter(Boolean);
  return events(projects).filter(
    ({ p: other, s: t }) =>
      !(p.id === other.id && t.id === s.id) &&
      t.time &&
      t.duration &&
      t.status !== 'Postponed' &&
      [other.ownerId, ...t.crew].some((id) => crew.includes(id)) &&
      start(s) < start(t) + t.duration &&
      start(t) < start(s) + s.duration,
  );
}
export function filtered(projects, { stage = 'All', client, owner, term = '', sort = 'soon' } = {}) {
  const q = normalize(term);
  return projects
    .filter(
      (p) =>
        (stage === 'All' || (stage === 'Active' ? active(p) : p.stage === stage)) &&
        (!client || clientKey(p) === client) &&
        (!owner || p.ownerId === owner) &&
        normalize(p.client + ' ' + p.project).includes(q),
    )
    .sort(
      (a, b) =>
        !a.deadline - !b.deadline ||
        (a.deadline || '').localeCompare(b.deadline || '') * (sort === 'soon' ? 1 : -1),
    );
}
export function safeLink(url) {
  try {
    return ['https:', 'http:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}
const record = (o) => o && typeof o === 'object' && !Array.isArray(o);
const validDate = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
export const schema = 'nexgen-creators-backup-v2';
export const backup = (state) => ({ schema, exportedAt: new Date().toISOString(), state });
export class Invalid extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}
function check(ok, key, msg) {
  if (!ok) throw new Invalid(key, msg);
}
function strings(row, fields) {
  for (const k of fields) check(row[k] === undefined || typeof row[k] === 'string', k, 'Expected text.');
}
function required(row, key) {
  check(typeof row[key] === 'string' && row[key].trim(), key, 'Enter a non-blank value.');
}
function dates(row, keys) {
  for (const k of keys)
    if (row[k] !== undefined && row[k] !== '') check(validDate(row[k]), k, 'Enter a valid calendar date.');
}
function amount(row, k) {
  try {
    row[k] = rupees(paise(row[k]));
  } catch (e) {
    throw new Invalid(k, e.message);
  }
}
function array(list, k, validate) {
  check(Array.isArray(list), k, 'Expected a list.');
  const ids = new Set();
  list.forEach((r, i) => {
    try {
      check(record(r), 'record', 'Expected an object.');
      required(r, 'id');
      check(r.id === r.id.trim() && !ids.has(r.id), 'id', 'Duplicate or invalid identifier.');
      ids.add(r.id);
      validate(r);
    } catch (e) {
      throw new Invalid(k, `${k} #${i + 1} · ${e.field || 'record'} — ${e.message}`);
    }
  });
}
function validateProject(p, members, allowHistorical) {
  required(p, 'client');
  required(p, 'project');
  strings(p, ['clientId', 'notes', 'createdAt', 'ownerId', 'shootStatus', 'reminder']);
  if (p.createdAt) check(Number.isFinite(Date.parse(p.createdAt)), 'createdAt', 'Invalid creation date.');
  if (p.art !== undefined)
    check(Number.isInteger(p.art) && p.art >= 0 && p.art < 6, 'art', 'Choose a valid cover.');
  check(stages.includes(p.stage), 'stage', 'Unknown production stage.');
  dates(p, ['shootDate', 'deadline', 'paymentDue', 'followUp']);
  check(!p.shootStatus || outcomes.includes(p.shootStatus), 'shootStatus', 'Unknown outcome.');
  for (const key of ['fee', 'paid', 'expense']) amount(p, key);
  const member = (id) => members.some((m) => m.id === id);
  check(!p.ownerId || member(p.ownerId), 'ownerId', 'Choose an existing member.');
  array(p.shoots, 'shoots', (s) => {
    check(validDate(s.date), 'date', 'Choose a shoot date.');
    check(outcomes.includes(s.status), 'status', 'Unknown outcome.');
    strings(s, ['location', 'time', 'equipment', 'brief']);
    check(!s.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time), 'time', 'Invalid start time.');
    check(
      s.duration == null || (Number.isSafeInteger(s.duration) && s.duration > 0 && s.duration <= 1440),
      'duration',
      'Use 1–1440 minutes.',
    );
    check(
      Array.isArray(s.crew) && new Set(s.crew).size === s.crew.length && s.crew.every(member),
      'crew',
      'Check crew assignments.',
    );
  });
  array(p.receipts, 'receipts', (r) => {
    amount(r, 'amount');
    check(r.amount > 0, 'amount', 'Receipts must be positive.');
    strings(r, ['method', 'reference', 'note', 'reverse', 'reason']);
    check(r.opening === undefined || r.opening === true, 'opening', 'Invalid opening balance.');
    if (!r.opening) check(validDate(r.date), 'date', 'Enter a payment date.');
    else check(r.date === undefined && !r.reverse, 'date', 'An opening balance has no receipt date.');
    if (r.reverse) {
      const original = find(p.receipts, r.reverse);
      check(
        original &&
          !original.reverse &&
          original.amount === r.amount &&
          p.receipts.filter((x) => x.reverse === r.reverse).length === 1,
        'reverse',
        'Invalid or duplicate reversal.',
      );
      required(r, 'reason');
    }
  });
  check(p.receipts.filter((r) => r.opening).length <= 1, 'receipts', 'Only one opening balance is allowed.');
  check(received(p) === paise(p.paid), 'paid', 'Receipt history and total disagree.');
  check(allowHistorical || !inconsistent(p), 'paid', 'Receipts cannot exceed the fee.');
  array(p.reviews, 'reviews', (v) => {
    required(v, 'version');
    strings(v, ['link', 'feedback', 'ownerId', 'decidedAt', 'createdAt']);
    check(!v.link || safeLink(v.link), 'link', 'Use an HTTP or HTTPS link.');
    check(!v.ownerId || member(v.ownerId), 'ownerId', 'Unknown reviewer.');
    dates(v, ['due']);
    check(
      ['Pending', 'Approved', 'Changes requested'].includes(v.status),
      'status',
      'Invalid review status.',
    );
    if (v.status !== 'Pending')
      check(Number.isFinite(Date.parse(v.decidedAt)), 'decidedAt', 'Missing decision date.');
    array(v.comments, 'comments', (c) => {
      required(c, 'text');
      strings(c, ['timecode', 'author']);
      check(Number.isFinite(Date.parse(c.at)), 'at', 'Invalid comment date.');
    });
  });
}
export function validateRow(kind, r, state, allowHistorical = false) {
  if (kind === 'projects') validateProject(r, state.members, allowHistorical);
  if (kind === 'members') {
    required(r, 'name');
    strings(r, ['role']);
    for (const k of Object.values(rates)) amount(r, k);
  }
  if (kind === 'workLogs') {
    check(find(state.members, r.memberId), 'memberId', 'Choose an existing member.');
    check(
      r.projectId === '' || find(state.projects, r.projectId),
      'projectId',
      'Choose an existing project.',
    );
    check(typeof r.type === 'string' && Object.hasOwn(rates, r.type), 'type', 'Unknown work type.');
    check(validDate(r.date), 'date', 'Choose a work date.');
    strings(r, ['notes']);
    amount(r, 'rate');
    amount(r, 'paid');
    check(
      /^\d+(\.\d{1,2})?$/.test(String(r.units)) && Number.isSafeInteger(r.units * 4) && r.units >= 0.25,
      'units',
      'Use positive quarter units.',
    );
    r.units = Number(r.units);
    check(payDue(r) >= 0, 'paid', 'Payment exceeds earnings.');
  }
}
export function readBackup(input) {
  check(record(input), 'backup', 'Choose a NexGen JSON backup.');
  check(
    input.schema === undefined || [schema, 'nexgen-creators-backup-v1'].includes(input.schema),
    'schema',
    'Unsupported backup version.',
  );
  const state = structuredClone(Object.hasOwn(input, 'state') ? input.state : input);
  check(record(state), 'state', 'Missing workspace.');
  check(!state.format || state.format === 2, 'format', 'Unsupported workspace version.');
  for (const kind of ['members', 'projects', 'workLogs']) {
    array(state[kind], kind, (r) => {
      if (kind === 'projects') {
        amount(r, 'paid');
        if (input.schema === schema) {
          for (const key of ['shoots', 'receipts', 'reviews'])
            check(Array.isArray(r[key]), key, 'Missing history.');
        }
        for (const key of ['shoots', 'receipts', 'reviews'])
          if (Object.hasOwn(r, key)) check(Array.isArray(r[key]), key, 'Invalid list.');
        Object.assign(r, upgrade(r));
      }
      validateRow(kind, r, state);
      for (const k of kind === 'members' ? ['name'] : kind === 'projects' ? ['client', 'project'] : [])
        r[k] = r[k].trim();
    });
  }
  return state;
}
export function cloudState(payload) {
  if (
    !record(payload) ||
    !['projects', 'workLogs', 'members'].every((k) => Array.isArray(payload[k])) ||
    (payload.format && payload.format !== 2)
  )
    throw Error('Cannot read this workspace version.');
  return { ...payload, projects: payload.projects.map(upgrade) };
}
