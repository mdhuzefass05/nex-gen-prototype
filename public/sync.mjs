import {
  cloudState,
  find,
  inconsistent,
  projectFields,
  validateRow,
  Invalid,
  uid,
  rates,
  paise,
  rupees,
  active,
  completedShoots,
  pendingReview,
  readyToDeliver,
} from './model.mjs';

// JSONB does not preserve the key order of objects.
export function equal(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
    return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );
}
export class Conflict extends Error {
  constructor(message, fields = []) {
    super(message);
    this.fields = fields;
  }
}
export function change(kind, base, draft, revision) {
  const op = structuredClone({ kind, base, draft, revision, token: uid(), choices: {} });
  // HTML form controls return strings. Compare numeric values with stored numbers.
  if (draft && kind !== 'restore' && kind !== 'quick') {
    const amounts = {
      projects: ['fee', 'expense'],
      workLogs: ['rate', 'paid'],
      members: Object.values(rates),
    };
    for (const key of amounts[kind]) {
      try {
        op.draft[key] = rupees(paise(draft[key]));
      } catch (e) {
        throw new Invalid(key, e.message);
      }
    }
    if (kind === 'workLogs') op.draft.units = Number(draft.units);
  }
  return op;
}
// Child records keep their own identity. Two bookings on the same project or
// comments on one version can be changed independently.
function mergeList(op, base, draft, latest, path, fields) {
  const result = [];
  for (const current of latest) {
    const before = find(base, current.id),
      mine = find(draft, current.id);
    if (!before) {
      result.push(current);
      continue;
    }
    if (!mine) {
      if (!equal(current, before))
        throw new Conflict('A record you removed was edited. Review the latest version before deleting.');
      continue;
    }
    result.push(
      mergeRecord(op, before, mine, current, path + ' ' + (latest.indexOf(current) + 1) + ' · ', fields),
    );
  }
  for (const item of draft) {
    const original = find(base, item.id);
    if (!find(latest, item.id)) {
      if (!original) result.push(item);
      else if (!equal(original, item))
        throw new Conflict('This entry was deleted. Your draft has not been saved.');
    }
  }
  return result;
}
function mergeRecord(op, base, draft, latest, path, fields) {
  const result = { ...latest };
  for (const key of Object.keys(draft)) {
    if (!path && op.kind === 'projects' && ['paid', 'shootDate', 'shootStatus'].includes(key)) continue;
    const mine = draft[key],
      theirs = latest[key];
    if (equal(mine, base[key]) || equal(mine, theirs)) continue;
    if (!equal(theirs, base[key])) {
      // Only append new ledger events. Never replace someone else's payment.
      if (
        key === 'receipts' &&
        equal(mine.slice(0, base[key].length), base[key]) &&
        equal(theirs.slice(0, base[key].length), base[key])
      ) {
        result[key] = [...theirs, ...mine.slice(base[key].length).filter((r) => !find(theirs, r.id))];
        continue;
      }
      if (['shoots', 'reviews', 'comments'].includes(key)) {
        result[key] = mergeList(op, base[key], mine, theirs, path + key, fields);
        continue;
      }
      const field = path + key;
      const pick = op.choices[field];
      if (!pick || !equal(pick.theirs, theirs)) {
        fields.push({ key: field, mine, theirs });
        continue;
      }
      if (!pick.useMine) continue;
    }
    result[key] = mine;
  }
  return result;
}
function merge(op, latest) {
  const { kind, base, draft } = op,
    fields = [];
  const result = mergeRecord(op, base, draft, latest, '', fields);
  if (fields.length) throw new Conflict('Choose which values to keep.', fields);
  if (
    kind === 'projects' &&
    latest.stage === 'Delivered' &&
    base.stage !== 'Delivered' &&
    result.stage !== 'Delivered'
  )
    throw new Conflict('This job was delivered. Reopen it first.');
  return result;
}
// Apply only the chosen field. A stale selection must never partially update a batch
// or undo a newer edit by another admin.
function quickChange(state, { base, draft: { field, values, undo } }) {
  if (!['stage', 'ownerId', 'deadline'].includes(field) || base.length !== values.length)
    throw new Invalid('selection', 'Choose a valid project update.');
  const projects = new Map(state.projects.map((p) => [p.id, p]));
  for (const [i, before] of base.entries()) {
    const p = projects.get(before.id);
    if (
      !p ||
      !active(p) ||
      p[field] !== before[field] ||
      (field !== 'deadline' && !equal(p.shoots, before.shoots)) ||
      (field === 'stage' && !equal(p.reviews, before.reviews))
    ) {
      throw new Invalid(
        'selection',
        `${before.project} changed. Close this window and check the latest details.`,
      );
    }
    const value = values[i];
    if (field === 'stage') {
      if (pendingReview(p)) throw new Invalid('stage', `Finish the pending review for ${p.project} first.`);
      if (value === 'Shoot' && completedShoots(p.shoots))
        throw new Invalid('stage', `Schedule another shoot for ${p.project} first.`);
      if (
        !['Edit', 'Shoot'].includes(value) &&
        !(undo && value === 'Review' && p.reviews.at(-1)?.status === 'Approved')
      )
        throw new Invalid('stage', 'Review and delivery require an individual decision.');
    }
    const row = structuredClone(p);
    row[field] = value;
    validateRow('projects', row, state, inconsistent(p));
    projects.set(row.id, row);
  }
  return { ...state, projects: [...projects.values()] };
}
export function applyChange(state, revision, op) {
  const { base, draft, kind } = op;
  if (kind === 'quick') return quickChange(state, op);
  if (kind === 'restore') {
    if (revision !== op.revision)
      throw new Conflict('Workspace changed. Close this preview and check the backup again.');
    return structuredClone(draft);
  }
  const id = (base || draft).id;
  const latest = find(state[kind], id);
  if (base && !latest) throw new Conflict('This record was deleted. Your draft has not been saved.');
  if (!base && latest) {
    if (equal(latest, draft)) return state;
    throw new Conflict('A record with this ID already exists. Refresh before trying again.');
  }
  const next = { ...state };
  if (!draft) {
    if (!equal(base, latest)) throw new Conflict('This record changed. Review it before deleting.');
    if (
      kind === 'members' &&
      (state.workLogs.some((w) => w.memberId === id) ||
        state.projects.some(
          (p) =>
            p.ownerId === id ||
            p.shoots.some((s) => s.crew.includes(id)) ||
            p.reviews.some((r) => r.ownerId === id),
        ))
    )
      throw new Invalid(
        'member',
        'This member has work history or assignments. Keep the record and edit it instead.',
      );
    if (kind === 'projects')
      next.workLogs = state.workLogs.map((w) => (w.projectId === id ? { ...w, projectId: '' } : w));
    next[kind] = state[kind].filter((r) => r.id !== id);
  } else {
    let row = base ? merge(op, latest) : structuredClone(draft);
    if (kind === 'projects') {
      row = projectFields(row);
      if (latest && base && (draft.stage !== base.stage || !equal(base.reviews, draft.reviews))) {
        // Other admins can add comments while the same cut is still pending.
        const current = latest.reviews.at(-1);
        const original = base.reviews.at(-1);
        if (
          latest.stage !== base.stage ||
          current?.id !== original?.id ||
          current?.status !== original?.status
        ) {
          if (row.stage !== latest.stage || !equal(row.reviews, latest.reviews))
            throw new Invalid('stage', 'The stage or review changed. Reopen this project to continue.');
        }
        if (row.stage === 'Shoot' && latest.stage !== 'Shoot' && completedShoots(row.shoots))
          throw new Invalid('stage', 'All shoots are complete. Schedule another shoot to return to Shoot.');
        if (row.stage === 'Delivered' && latest.stage !== 'Delivered' && !readyToDeliver(latest))
          throw new Invalid('stage', 'Approve the latest cut before delivery.');
        if (row.stage !== 'Review' && pendingReview(row))
          throw new Invalid('stage', 'Finish the pending review first.');
        if (row.stage === 'Review' && latest.stage !== 'Review' && !pendingReview(row))
          throw new Invalid('stage', 'Start a review for this version first.');
      }
      if (latest?.stage === 'Delivered' && base.stage !== 'Delivered' && !equal(row.shoots, latest.shoots))
        throw new Conflict('This project has been delivered. Reopen before editing shoots.');
    }
    const historical =
      kind === 'projects' &&
      latest &&
      inconsistent(latest) &&
      row.fee === latest.fee &&
      equal(row.receipts, latest.receipts);
    validateRow(kind, row, state, historical);
    next[kind] = latest ? state[kind].map((r) => (r.id === id ? row : r)) : [row, ...state[kind]];
  }
  return next;
}
export function database(client) {
  return {
    async read() {
      const { data, error } = await client.from('app_state').select('payload,revision').eq('id', 1).single();
      if (error || !data) throw error || Error('No workspace.');
      return data;
    },
    async write(payload, revision) {
      const { data, error } = await client
        .from('app_state')
        .update({ payload, revision: revision + 1, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .eq('revision', revision)
        .select('revision')
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  };
}

// One writer per signed-in session. Each operation keeps its original record even
// after a poll or failed compare-and-swap. No private workspace cache in storage.
export class Workspace {
  constructor(db, onChange = () => {}, onStatus = () => {}) {
    this.db = db;
    this.onChange = onChange;
    this.onStatus = onStatus;
    this.revision = -1;
    this.chain = Promise.resolve();
    this.pending = 0;
    this.epoch = 0;
  }
  stop() {
    this.closed = true;
    this.epoch++;
    this.state = null;
    this.blocked = null;
    this.onChange = this.onStatus = () => {};
  }
  ensure() {
    if (this.closed) throw Error('Session ended.');
  }
  accept(row) {
    this.ensure();
    const revision = Number(row.revision);
    if (!Number.isSafeInteger(revision) || revision < 0) throw Error('Invalid revision.');
    if (revision <= this.revision) return;
    this.state = cloudState(row.payload);
    this.revision = revision;
    this.onChange();
  }
  async poll() {
    if (this.closed || this.pending || this.polling || this.blocked) return;
    const epoch = this.epoch;
    this.polling = true;
    try {
      const row = await this.db.read();
      if (this.epoch !== epoch) return;
      this.accept(row);
      this.onStatus('Saved');
    } catch (e) {
      if (this.epoch === epoch) this.onStatus('Offline');
      if (!this.state) throw e;
    } finally {
      this.polling = false;
    }
  }
  discard() {
    if (this.pending) return;
    this.blocked = null;
    this.onStatus('Connecting');
    return this.poll();
  }
  save(op) {
    this.pending++;
    this.epoch++;
    const job = this.chain.then(async () => {
      this.ensure();
      if (this.blocked && this.blocked !== op) throw new Conflict('Resolve the previous save first.');
      this.onStatus('Saving');
      try {
        if (this.blocked) this.accept(await this.db.read());
        for (let attempt = 0; attempt < 4; attempt++) {
          this.ensure();
          if (this.state.lastChange === op.token) break;
          const state = applyChange(this.state, this.revision, op);
          if (state === this.state) break;
          const payload = { ...state, format: 2, lastChange: op.token };
          const revision = this.revision;
          const result = await this.db.write(payload, revision);
          this.ensure();
          if (result) {
            this.accept({ payload, revision: result.revision });
            break;
          }
          this.accept(await this.db.read());
          if (attempt === 3) throw new Conflict('Workspace is busy. Retry after the other edits finish.');
        }
        this.blocked = null;
        this.onStatus('Saved');
      } catch (e) {
        if (e instanceof Invalid) {
          this.blocked = null;
          this.onStatus('Saved');
        } else if (!this.closed) {
          this.blocked = op;
          this.onStatus(
            e instanceof Conflict ? 'Conflict' : navigator.onLine === false ? 'Offline' : 'Retry needed',
          );
        }
        throw e;
      }
    });
    const settled = job.finally(() => {
      this.pending--;
    });
    this.chain = settled.catch(() => {});
    return settled;
  }
}
