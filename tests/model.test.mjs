import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from './preview.mjs';
import {
  cloudState,
  upgrade,
  projectFields,
  backup,
  readBackup,
  finances,
  filtered,
  clientKey,
  transition,
  overlaps,
  earned,
  paise,
  money,
  validateRow,
  received,
} from '../public/model.mjs';
import { applyChange, change, Workspace, Conflict } from '../public/sync.mjs';

const data = () => cloudState(seed());
const work = {
  id: 'work',
  type: 'Edit',
  date: '2026-12-25',
  memberId: 'm0',
  projectId: '',
  rate: 501,
  units: 0.25,
  paid: 125.25,
};
test('Integer paise, half-up per log, earned labor counted once', () => {
  const state = data();
  state.projects = [{ ...state.projects[0], fee: 111000 }];
  state.workLogs = [work];
  assert.equal(earned(work), 12525);
  assert.equal(earned({ ...work, rate: 0.02 }), 1);
  assert.equal(money(finances(state).studioNet), '₹1,10,874.75');
  assert.equal(finances(state).payDue, 0);
  state.workLogs = [{ ...work, projectId: 'p0' }];
  assert.equal(finances(state).projectNet, 11087475);
  const next = applyChange(state, 1, change('projects', state.projects[0], null, 1));
  assert.equal(next.workLogs[0].projectId, '');
  assert.equal(finances(next).unassigned, 12525);
  assert.throws(() => applyChange(state, 1, change('members', state.members[0], null, 1)));
  for (const value of ['', ' ', null, -1, NaN, '1e4', '5.555']) assert.throws(() => paise(value));
});
test('Backup round trips, legacy conversions and invalid fields', () => {
  const state = data();
  state.workLogs = [work];
  assert.deepEqual(readBackup(backup(state)), state);
  const v1 = seed();
  v1.projects[0].fee = '50000';
  assert.equal(readBackup({ schema: 'nexgen-creators-backup-v1', state: v1 }).projects[0].fee, 50000);
  for (const patch of [
    { fee: undefined },
    { fee: -1 },
    { stage: 'unknown' },
    { client: '  ' },
    { deadline: '2026-02-29' },
    { id: 'p1' },
    { fee: 0, paid: 250 },
    { fee: 500, paid: 600 },
  ]) {
    const input = seed();
    Object.assign(input.projects[0], patch);
    assert.throws(() => readBackup(input), patch.id ? /projects #2 · id/ : /projects #1/);
  }
  assert.throws(() => readBackup({ ...state, workLogs: [{ ...work, memberId: 'missing' }] }), /memberId/);
  assert.throws(() => readBackup({ schema: 'v100', state }));
  assert.throws(() => validateRow('members', { ...state.members[0], name: '  ' }, state));
  const legacy = seed().projects[0];
  delete legacy.shoots;
  const again = upgrade(upgrade(legacy));
  assert.equal(again.shoots.length, 1);
  assert.equal(received(again), 4000000);
});
test('Client identity is exact, free-text search is broad', () => {
  const state = data();
  state.projects[0].client = ' Orbit ';
  state.projects[1].client = 'Orbit Labs';
  assert.equal(filtered(state.projects, { client: clientKey({ client: 'orbit' }) }).length, 1);
  assert.equal(filtered(state.projects, { term: 'orbit' }).length, 2);
});
test('Shoot completion, delivery lock and back-to-back scheduling', () => {
  const p = data().projects[0],
    s = p.shoots[0],
    done = { ...s, status: 'Done' };
  assert.equal(transition(p, [done]).stage, 'Edit');
  assert.equal(transition(p, [done, s]).stage, 'Shoot');
  assert.throws(() => transition({ ...p, stage: 'Delivered' }, [s], 'Shoot'));
  assert.equal(overlaps([p], p, { ...s, id: 'x', time: '17:59' }).length, 1);
  assert.equal(overlaps([p], p, { ...s, id: 'x', time: '18:00' }).length, 0);
  assert.equal(overlaps([p], p, s).length, 0);
});
function fake() {
  const row = { payload: data(), revision: 1 };
  const p = row.payload.projects[0];
  p.receipts[0].amount = p.paid = 20000;
  const db = {
    read: async () => structuredClone(row),
    write: async (payload, rev) => {
      if (rev !== row.revision) return null;
      row.payload = structuredClone(payload);
      row.revision++;
      return { revision: row.revision };
    },
  };
  return { row, db };
}
test('Quick edits and undo preserve unrelated payments and reject stale batches as a whole', () => {
  const state = data();
  const [first, second] = state.projects;
  const edit = change('quick', [first, second], { field: 'ownerId', values: ['m2', 'm2'] }, 1);
  const concurrent = structuredClone(state);
  const paid = concurrent.projects[0];
  paid.receipts[0].amount = paid.paid = 45000;
  const saved = applyChange(concurrent, 2, edit);
  assert.deepEqual(
    saved.projects.slice(0, 2).map((p) => p.ownerId),
    ['m2', 'm2'],
  );
  assert.equal(saved.projects[0].paid, 45000);
  const undo = change(
    'quick',
    saved.projects.slice(0, 2),
    { field: 'ownerId', values: [first.ownerId, second.ownerId], undo: true },
    3,
  );
  const restored = applyChange(saved, 3, undo);
  assert.deepEqual(restored.projects, concurrent.projects);
  saved.projects[1].ownerId = 'm3';
  assert.throws(() => applyChange(saved, 4, undo), /changed/);
  assert.equal(saved.projects[0].ownerId, 'm2');
  assert.equal(saved.projects[1].ownerId, 'm3');
});
test('Quick stage updates preserve pending reviews, approvals and completed shoots', () => {
  const state = data();
  const [shoot, edit, review, , delivered] = state.projects;
  const move = (p, stage) =>
    applyChange(state, 1, change('quick', [p], { field: 'stage', values: [stage] }, 1));
  assert.equal(move(shoot, 'Edit').projects[0].stage, 'Edit');
  assert.throws(() => move(edit, 'Shoot'), /Schedule/);
  assert.throws(() => transition(edit, edit.shoots, 'Shoot'), /Schedule/);
  assert.throws(() => move(edit, 'Review'), /individual/);
  assert.throws(() => move(edit, 'Delivered'), /individual/);
  assert.throws(() => move(delivered, 'Edit'), /changed/);
  review.reviews.push({ id: 'v1', version: 'V1', status: 'Pending', comments: [] });
  assert.throws(() => move(review, 'Edit'), /pending review/);
  const stale = change('projects', review, { ...review, stage: 'Delivered' }, 1);
  assert.throws(() => applyChange(state, 1, stale), /Approve/);
});
test('Concurrent comments merge on the same pending cut and stale comments stop after approval', () => {
  const state = data();
  const base = state.projects[2];
  const cut = { id: 'v1', version: 'V1', status: 'Pending', comments: [] };
  base.reviews = [cut];
  const at = '2026-12-29T00:00:00.000Z';
  const comment = (id) =>
    change('projects', base, { ...base, reviews: [{ ...cut, comments: [{ id, text: id, at }] }] }, 1);
  const first = applyChange(state, 1, comment('A'));
  const both = applyChange(first, 2, comment('B'));
  assert.deepEqual(
    both.projects[2].reviews[0].comments.map((c) => c.id),
    ['A', 'B'],
  );
  const approve = change(
    'projects',
    base,
    {
      ...base,
      reviews: [{ ...cut, status: 'Approved', decidedAt: at }],
    },
    1,
  );
  const approved = applyChange(both, 3, approve);
  assert.equal(approved.projects[2].reviews[0].comments.length, 2);
  assert.throws(() => applyChange(approved, 4, comment('C')), /stage or review changed/);
});
test('Queued edits retain a competing payment and resolve conflicting fields explicitly', async () => {
  const { row, db } = fake(),
    a = new Workspace(db),
    b = new Workspace(db);
  await Promise.all([a.poll(), b.poll()]);
  const base = a.state.projects[0];
  const payment = projectFields({
    ...base,
    receipts: [...base.receipts, { id: 'pay', amount: 25000, date: '2026-12-29' }],
  });
  await b.save(change('projects', base, payment, 1));
  await Promise.all([
    a.save(change('projects', base, { ...base, notes: 'mine' }, 1)),
    a.save(change('projects', base, { ...base, deadline: '2027-03-01' }, 1)),
  ]);
  assert.equal(row.payload.projects[0].paid, 45000);
  assert.equal(row.payload.projects[0].notes, 'mine');
  const edit = change('projects', base, { ...base, notes: 'theirs' }, 1);
  await assert.rejects(b.save(edit), Conflict);
  edit.choices.notes = { theirs: 'mine', useMine: true };
  await b.save(edit);
  assert.equal(row.payload.projects[0].notes, 'theirs');
  await a.poll();
  await assert.rejects(a.save(change('restore', null, data(), 1)), Conflict);
});
test('Dropped response, repeated retry, deletion and sign-out during a poll', async () => {
  const { db, row } = fake(),
    a = new Workspace(db);
  await a.poll();
  const op = change('workLogs', null, work, 1);
  const write = db.write;
  db.write = async (...args) => {
    await write(...args);
    throw Error('offline');
  };
  await assert.rejects(a.save(op));
  db.write = write;
  await a.save(op);
  assert.equal(row.payload.workLogs.length, 1);
  assert.throws(() => applyChange(data(), 1, change('workLogs', work, work, 1)), Conflict);
  const poll = a.poll();
  a.stop();
  await poll;
  assert.equal(a.state, null);
});
test('Two quick changes to a shoot preserve a concurrent payment and untouched fields', async () => {
  const { db, row } = fake(),
    a = new Workspace(db),
    b = new Workspace(db);
  await Promise.all([a.poll(), b.poll()]);
  const p = a.state.projects[0],
    s = p.shoots[0];
  const newer = projectFields({
    ...p,
    fee: 90000,
    receipts: [...p.receipts, { id: 'r', amount: 25000, date: '2026-12-29' }],
  });
  await b.save(change('projects', p, newer, 1));
  const edit = (patch) => change('projects', p, { ...p, fee: '80000', shoots: [{ ...s, ...patch }] }, 1);
  await Promise.all([a.save(edit({ location: 'Studio' })), a.save(edit({ time: '17:30' }))]);
  const latest = row.payload.projects[0];
  assert.equal(latest.fee, 90000);
  assert.equal(latest.paid, 45000);
  assert.equal(latest.shoots[0].location, 'Studio');
  assert.equal(latest.shoots[0].time, '17:30');
});
test('A repeated payment after a lost response stays unique even after another write', async () => {
  const { db, row } = fake(),
    a = new Workspace(db),
    b = new Workspace(db);
  await a.poll();
  const p = a.state.projects[0];
  const op = change(
    'projects',
    p,
    projectFields({ ...p, receipts: [...p.receipts, { id: 'new', amount: 123.45, date: '2026-12-29' }] }),
    1,
  );
  const write = db.write;
  db.write = async (...args) => {
    await write(...args);
    throw Error('connection lost');
  };
  await assert.rejects(a.save(op));
  db.write = write;
  await b.poll();
  await b.save(change('workLogs', null, work, 2));
  await a.save(op);
  assert.equal(row.payload.projects[0].receipts.length, 2);
  assert.equal(row.payload.projects[0].paid, 20123.45);
});
test('Payment, backup and linked work amounts agree across records', () => {
  const state = data(),
    p = state.projects[0];
  const workState = applyChange(state, 1, change('workLogs', null, { ...work, projectId: p.id }, 1));
  assert.equal(finances(workState).net(p), paise(p.fee) - 12525);
  const full = projectFields({
    ...p,
    receipts: [...p.receipts, { id: 'remainder', amount: 40000, date: '2026-12-29' }],
  });
  const paid = applyChange(workState, 2, change('projects', p, full, 2));
  const totals = finances(readBackup(backup(paid)));
  assert.equal(totals.outstanding, 12500000);
  assert.equal(totals.collected, 23500000);
  assert.equal(totals.studioNet, 35987475);
  assert.equal(totals.payDue, 0);
});
