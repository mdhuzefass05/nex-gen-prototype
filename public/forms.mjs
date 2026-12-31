import { icon } from './icons.mjs';
import {
  esc,
  btn,
  summary,
  detail,
  box,
  artNames,
  thumb,
  stageButton,
  nameOf,
  shootButton,
  dateLabel,
  timeLabel,
  line,
} from './ui.mjs';
import { show, ask, commit, showError, fields, field, date, select, area, cash } from './dialog.mjs';
import {
  rates,
  find,
  stages,
  outcomes,
  upgrade,
  transition,
  uid,
  earned,
  paise,
  money,
  rupees,
  today,
  received,
  balance,
  finances,
  Invalid,
  overlaps,
  active,
  inconsistent,
  pendingReview,
  readyToDeliver,
  completedShoots,
  safeLink,
} from './model.mjs';

export const memberOptions = (state) => [['', 'Unassigned'], ...state.members.map((m) => [m.id, m.name])];
const now = () => new Date().toISOString();
const remove = (ws, kind, item, warning) => async () => {
  if (await ask('Delete this record?', warning, 'Delete'))
    return commit(kind, item, null, ws.revision, 'Record deleted');
};
export function memberForm(ws, m) {
  const rev = ws.revision;
  const history = m && ws.state.workLogs.some((w) => w.memberId === m.id);
  show(
    m ? 'Edit team member' : 'Add team member',
    fields(
      field('Name', 'name', m?.name, 'autofocus required maxlength="80"') +
        field('Role', 'role', m?.role, 'maxlength="80"'),
    ) +
      '<div><h3>Default rates</h3><small>New work entries use these rates.</small></div>' +
      fields(
        Object.entries(rates)
          .map(([type, key]) => cash(type, key, m?.[key]))
          .join(''),
      ) +
      (history
        ? box(
            'Work history protected',
            'Existing entries keep their original rates. This member cannot be deleted.',
          )
        : ''),
    {
      label: m ? 'Save changes' : 'Add member',
      onRemove: m && !history ? remove(ws, 'members', m, 'This will remove the team member.') : null,
      onSubmit: (d) =>
        commit(
          'members',
          m,
          {
            ...m,
            id: m?.id || uid(),
            name: d.name.trim(),
            role: d.role.trim(),
            ...Object.fromEntries(Object.values(rates).map((k) => [k, d[k]])),
          },
          rev,
          'Member saved',
        ),
    },
  );
}
export function workForm(ws, w, filters = {}) {
  const { members, projects } = ws.state,
    rev = ws.revision;
  if (!members.length) return memberForm(ws);
  const member = w?.memberId || find(members, filters.member)?.id || members[0].id,
    type = w?.type || 'Phone shoot';
  const rate = (id, t) => find(members, id)[rates[t]];
  show(
    w ? 'Edit work entry' : 'Log work',
    fields(
      select(
        'Team member',
        'memberId',
        member,
        members.map((m) => [m.id, m.name]),
      ) +
        select('Work type', 'type', type, Object.keys(rates)) +
        select(
          'Project',
          'projectId',
          w?.projectId,
          [['', 'Unassigned'], ...projects.map((p) => [p.id, p.project + ' · ' + p.client])],
          true,
        ) +
        date('Work date', 'date', w?.date || filters.workDate || today(), true) +
        field('Units', 'units', w?.units ?? 1, 'type="number" min="0.25" step="0.25" required') +
        cash('Rate per unit', 'rate', w?.rate ?? rate(member, type)) +
        cash('Amount paid', 'paid', w?.paid) +
        area('Notes', 'notes', w?.notes),
    ) + '<div class="disclosure" id="estimate" aria-live="polite"></div>',
    {
      label: w ? 'Save changes' : 'Save work log',
      onRemove: w ? remove(ws, 'workLogs', w, 'This will also remove its recorded payout.') : null,
      bind: (form) => {
        const { memberId, type, rate: input } = form.elements;
        function estimate() {
          const values = Object.fromEntries(new FormData(form));
          try {
            const sum = earned(values);
            form.querySelector('#estimate').innerHTML =
              line('Earned', money(sum)) + line('Remaining', money(sum - paise(values.paid)), 'total');
          } catch {
            form.querySelector('#estimate').textContent = 'Check units and amounts.';
          }
        }
        memberId.onchange = type.onchange = () => {
          input.value =
            w && memberId.value === w.memberId && type.value === w.type
              ? w.rate
              : rate(memberId.value, type.value);
          estimate();
        };
        form.oninput = estimate;
        estimate();
      },
      onSubmit: (d) =>
        commit('workLogs', w, { ...w, ...d, id: w?.id || uid(), notes: d.notes.trim() }, rev, 'Work saved'),
    },
  );
}
export function markPaid(ws, w) {
  const rev = ws.revision;
  show(
    'Mark paid',
    line(esc(nameOf(ws.state.members, w.memberId)), money(earned(w) - paise(w.paid))) +
      '<p>Confirm the remaining payout for ' +
      esc(w.type) +
      ' on ' +
      dateLabel(w.date, false) +
      '.</p>',
    {
      label: 'Mark paid',
      onSubmit: () => commit('workLogs', w, { ...w, paid: rupees(earned(w)) }, rev, 'Work marked paid'),
    },
  );
}
export function projectDetails(ws, p) {
  const c = finances(ws.state),
    owner = nameOf(ws.state.members, p.ownerId);
  const next =
    p.stage === 'Delivered'
      ? btn('reopen', 'Reopen project', p.id)
      : readyToDeliver(p)
        ? btn('deliver', 'Mark delivered', p.id, 'btn primary')
        : p.stage === 'Shoot' && p.shoots.some((s) => s.status !== 'Done')
          ? ''
          : p.stage === 'Shoot'
            ? btn('advance', 'Move to Edit ' + icon('arrow'), p.id, 'btn primary')
            : btn('review', pendingReview(p) ? 'Review cut' : 'Start review', p.id, 'btn primary');
  const quickDetail = (action, title, value) =>
    active(p) ? btn(action, detail(title, value), p.id, 'detailEdit') : detail(title, value);
  show(
    p.project,
    `<div class="row wrap"><div class="flex">${thumb(p)}<b>${esc(p.client)}</b></div>${stageButton(p)}</div>
 <div class="detail">${quickDetail('quickOwner', 'Owner', owner)}${quickDetail('quickDate', 'Deadline', dateLabel(p.deadline))}${detail('Project fee', money(paise(p.fee)))}${btn('payment', detail('Balance', money(balance(p))), p.id, 'detailEdit')}</div>
 ${p.shoots.map((s) => shootButton('sheet', p, s, icon('cam') + ' Call sheet · ' + dateLabel(s.date) + ' · ' + timeLabel(s.time) + ' · ' + esc(s.status), 'textbtn')).join('')}
 ${p.notes ? '<p class="hint notes">' + esc(p.notes) + '</p>' : ''}
 <details><summary>Costs and receipts</summary><div class="disclosure">${line('Expenses', money(paise(p.expense)))}${line('Linked earned pay', money(c.labor.get(p.id)))}${line('Project net', money(c.net(p)), 'total')}${line('Received', money(received(p)))}</div></details>
 <div class="row wrap">${btn('edit', 'Edit details', p.id, 'textbtn')}${btn('payment', balance(p) ? 'Record payment' : 'View payments', p.id, 'textbtn')}
 ${active(p) ? btn('shoot', 'Add shoot', p.id, 'textbtn') : ''}${p.reviews.length ? btn('history', 'Review history', p.id, 'textbtn') : ''}</div>${next}`,
  );
}
export function stageForm(ws, p, action) {
  const rev = ws.revision;
  const [label, stage] = {
    advance: ['Move to Edit', 'Edit'],
    reopen: ['Reopen project', 'Edit'],
    deliver: ['Mark delivered', 'Delivered'],
  }[action];
  if (action === 'deliver' && !readyToDeliver(p)) return;
  show(label, summary(p) + `<p>Change the production stage to ${stage}?</p>`, {
    quick: true,
    label,
    onSubmit: () =>
      commit('projects', p, transition(p, p.shoots, stage, action === 'reopen'), rev, 'Stage updated'),
  });
}
export async function checkSlot(ws, p, s) {
  if (!s) return true;
  const matches = overlaps(ws.state.projects, p, s);
  return (
    !matches.length ||
    ask(
      'Crew already booked',
      matches
        .map(({ p, s }) => p.project + ' · ' + dateLabel(s.date) + ' at ' + timeLabel(s.time))
        .join(', ') + '. Keep both bookings?',
      'Keep both',
      false,
    )
  );
}
export function startVersion(p, { version, link, due, ownerId }) {
  if (link && !safeLink(link)) throw new Invalid('link', 'Use an HTTP or HTTPS review link.');
  if (p.reviews.some((v) => v.version === version.trim()))
    throw new Invalid('version', 'Choose a new version label.');
  const v = {
    version: version.trim(),
    link,
    due,
    ownerId,
    id: uid(),
    status: 'Pending',
    comments: [],
    createdAt: now(),
  };
  return { ...p, stage: 'Review', reviews: [...p.reviews, v] };
}
export function projectForm(ws, p, day = '') {
  const rev = ws.revision,
    first = p?.shoots[0],
    locked = p && !active(p);
  const production = locked
    ? ''
    : fields(
        date('Shoot date', 'shootDate', first?.date || day) +
          select('Shoot outcome', 'shootStatus', first?.status || 'Scheduled', outcomes) +
          field('Start time', 'time', first?.time, 'type="time"') +
          field('Duration (minutes)', 'duration', first?.duration, 'type="number" min="1" max="1440"') +
          field('Location', 'location', first?.location, '', true),
      );
  const available = locked
    ? ['Delivered']
    : pendingReview(p)
      ? ['Review']
      : p
        ? stages.filter((s) => s !== 'Delivered')
        : stages;
  const startCut = !locked && p?.stage !== 'Review';
  show(
    p ? 'Edit project' : 'New project',
    fields(
      field('Client', 'client', p?.client, 'autofocus required maxlength="80"') +
        field('Project name', 'project', p?.project, 'required maxlength="100"') +
        select('Stage', 'stage', p?.stage || 'Shoot', available) +
        date('Next deadline', 'deadline', p?.deadline) +
        select('Owner', 'ownerId', p?.ownerId, memberOptions(ws.state)) +
        select(
          'Cover',
          'art',
          p?.art ?? 0,
          artNames.map((name, i) => [i, name]),
        ),
    ) +
      (pendingReview(p)
        ? box('Review pending', 'Use Review cut to approve this version or request changes.')
        : '') +
      (startCut
        ? `<fieldset class="reviewStart" hidden disabled><legend>Start review</legend>
        ${fields(
          field('Version', 'version', 'V' + ((p?.reviews.length || 0) + 1), 'required') +
            field('Review link', 'link', '', 'type="url" placeholder="https://"'),
        )}
        <small>The owner and deadline above will be used for this version.</small></fieldset>`
        : '') +
      (p && !locked && p.stage !== 'Shoot'
        ? `<div id="reshoot" hidden>${date('Additional shoot date', 'reshootDate', '')}
        <small>All shoots are complete. Schedule a new date to resume production.</small></div>`
        : '') +
      (locked
        ? box('Delivered', 'Reopen this project to make production changes.')
        : `<h3>${p?.shoots.length > 1 ? 'First shoot' : 'Production'}</h3>${production}<small id="postpone" hidden>Choose a new date when available. Use Scheduled to confirm the new booking.</small>`) +
      fields(area('Notes', 'notes', p?.notes)) +
      '<h3>Money</h3>' +
      fields(
        cash('Agreed fee', 'fee', p?.fee) +
          cash('Expenses', 'expense', p?.expense) +
          (p ? '' : cash('Received', 'paid') + date('Receipt date', 'receiptDate', today())),
      ) +
      (p ? line('Received · edit in payment history', money(received(p))) : '') +
      (p && inconsistent(p)
        ? box(
            'Check receipts',
            'Recorded receipts exceed the fee. Review the fee or correct a receipt.',
            'warn',
          )
        : ''),
    {
      label: 'Save project',
      onRemove: p
        ? remove(
            ws,
            'projects',
            p,
            'The project and its payment history will be removed. Linked work stays as unassigned labor.',
          )
        : null,
      bind: (form) => {
        if (locked) return;
        const { shootStatus, stage, shootDate } = form.elements;
        const review = form.querySelector('.reviewStart');
        const reshoot = form.querySelector('#reshoot');
        function syncStage() {
          form.querySelector('#postpone').hidden = shootStatus.value !== 'Postponed';
          if (review) review.hidden = review.disabled = stage.value !== 'Review';
          if (reshoot) {
            const shots = p.shoots.slice(1);
            if (shootDate.value) shots.push({ status: shootStatus.value });
            reshoot.hidden = stage.value !== 'Shoot' || !completedShoots(shots);
            form.elements.reshootDate.required = !reshoot.hidden;
          }
        }
        stage.onchange = shootStatus.onchange = shootDate.onchange = syncStage;
        syncStage();
      },
      onSubmit: async (d) => {
        const base = p || upgrade({ id: uid(), createdAt: now(), paid: 0 });
        if (!p && paise(d.paid) > paise(d.fee)) throw new Invalid('paid', 'Receipts cannot exceed the fee.');
        if (!p && paise(d.paid) && !d.receiptDate)
          throw new Invalid('receiptDate', 'Enter the receipt date.');
        const row = {
          ...base,
          client: d.client.trim(),
          project: d.project.trim(),
          ownerId: d.ownerId,
          art: Number(d.art),
          deadline: d.deadline,
          fee: d.fee,
          expense: d.expense,
          notes: d.notes.trim(),
        };
        if (!p && paise(d.paid))
          row.receipts = [{ id: uid(), date: d.receiptDate, amount: rupees(paise(d.paid)) }];
        const shots = [...base.shoots];
        if (!locked) {
          if (!d.shootDate && (d.time || d.location || d.duration || d.shootStatus !== 'Scheduled'))
            throw new Invalid('shootDate', 'Choose a date for this shoot.');
          if (d.shootDate) {
            const shot = {
              ...first,
              id: first?.id || uid(),
              date: d.shootDate,
              status: d.shootStatus,
              time: d.time,
              location: d.location.trim(),
              duration: d.duration ? Number(d.duration) : null,
              crew: first?.crew || [],
            };
            const changed =
              !first ||
              ['date', 'status', 'time', 'location', 'duration'].some(
                (key) => (shot[key] || '') !== (first[key] || ''),
              );
            if (changed || row.ownerId !== base.ownerId) {
              if (shot.time && !shot.duration)
                throw new Invalid('duration', 'Enter a duration to check crew availability.');
              if (!(await checkSlot(ws, row, shot))) return;
              shots[0] = shot;
            }
          } else if (first) {
            if (
              !(await ask('Remove first shoot?', 'The call sheet and its notes will be deleted.', 'Remove'))
            )
              return;
            shots.shift();
          }
        }
        if (p && p.stage === 'Review' && p.reviews.at(-1)?.status === 'Pending' && d.stage !== 'Review')
          throw new Invalid('stage', 'Use Request changes to finish this review first.');
        if (d.stage === 'Shoot' && p && p.stage !== 'Shoot' && completedShoots(shots) && d.reshootDate)
          shots.push({ id: uid(), status: 'Scheduled', date: d.reshootDate, crew: [] });
        let draft = transition(row, shots, d.stage);
        if (startCut && d.stage === 'Review') draft = startVersion(draft, { ...d, due: d.deadline });
        return commit('projects', p, draft, rev, 'Project saved');
      },
    },
  );
}
