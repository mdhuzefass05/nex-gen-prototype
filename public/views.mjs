import { icon } from './icons.mjs';
import {
  active,
  overdue,
  money,
  paise,
  today,
  dayKey,
  total,
  find,
  events,
  filtered,
  balance,
  received,
  finances,
  inconsistent,
  clientKey,
  normalize,
  stages,
  rates,
  earned,
  payDue,
  nextShoot,
  pendingReview,
  readyToDeliver,
} from './model.mjs';
import {
  esc,
  btn,
  empty,
  hero,
  count,
  projectRow,
  panel,
  options,
  box,
  line,
  shootButton,
  thumb,
  stageButton,
  deadlineButton,
  timeLabel,
  dateLabel,
  avatar,
  nameOf,
  paymentLabel,
} from './ui.mjs';

export const newFilters = () => ({
  stage: 'All',
  client: '',
  owner: '',
  term: '',
  sort: 'soon',
  clientTerm: '',
  month: new Date(),
  calendar: false,
  finance: 'Payments',
  team: 'Assignments',
  member: '',
  workDate: '',
  unpaid: false,
});
const clear = () => btn('clear', 'Clear filters', '', 'textbtn');
const create = () => btn('new', 'New project', '', 'textbtn');
const tabs = (action, items, current) =>
  `<div class="filters">${items.map((k) => btn(action, k, k, current === k ? 'selected' : '', `aria-pressed="${current === k}"`)).join('')}</div>`;
const grid = (head, rows) =>
  `<div class="ledgerTable"><div class="r head">${head.map((h) => `<span>${h}</span>`).join('')}</div>${rows
    .map(
      (r) =>
        `<div class="r"><div>${r[0]}</div>${r
          .slice(1)
          .map((v, i) => `<span><small>${head[i + 1]}</small>${v}</span>`)
          .join('')}</div>`,
    )
    .join('')}</div>`;
function metrics(items) {
  return `<section class="metrics" aria-label="Totals">${items
    .map(([i, t, v, d, a, c = '']) => {
      const html = `<span class="mini"><span class="metricIcon">${icon(i)}</span>${t}</span><b>${v}</b><small class="${c}">${d}</small>`;
      return a
        ? btn(a, html + icon('go', 'shortcut'), '', 'metric card')
        : `<div class="metric card">${html}</div>`;
    })
    .join('')}</section>`;
}
function overviewTotals(state) {
  const { projects } = state,
    { booked, collected, outstanding } = finances(state),
    late = projects.filter(overdue).length;
  return metrics([
    [
      'projects',
      'Active projects',
      projects.filter(active).length,
      late ? late + ' past deadline' : 'On schedule',
      'active',
      late ? 'bad' : 'good',
    ],
    ['rupee', 'Booked fees', money(booked), projects.length + ' projects', 'booked'],
    [
      'check',
      'Collected',
      money(collected),
      (booked ? Math.round((collected / booked) * 100) : 0) + '% of booked fees',
      'collected',
      'good',
    ],
    [
      'clock',
      'Outstanding',
      money(outstanding),
      projects.filter((p) => balance(p) > 0).length + ' open balances',
      'due',
    ],
  ]);
}
export function tasks(projects) {
  const cards = [];
  function task(p, color, i, t, s, a = 'open') {
    cards.push(
      btn(
        a,
        `<span class="glyph ${color}">${icon(i)}</span><span class="grow"><span class="task">${esc(t)}</span><small>${esc(s)}</small></span>${icon('next', 'end')}`,
        p.id,
        'todo',
      ),
    );
  }
  const list = filtered(projects);
  for (const p of list.filter(overdue))
    task(
      p,
      'red',
      'alert',
      'Overdue ' + p.stage.toLowerCase() + ' · ' + dateLabel(p.deadline),
      p.project + ' · ' + p.client,
    );
  for (const p of list.filter((p) => p.stage === 'Review' && !overdue(p)))
    task(
      p,
      'amber',
      'review',
      readyToDeliver(p) ? 'Ready to deliver' : pendingReview(p) ? 'Awaiting approval' : 'Start review',
      p.project + ' · ' + p.client,
      readyToDeliver(p) ? 'deliver' : 'review',
    );
  for (const p of list) {
    if (inconsistent(p))
      task(p, 'red', 'alert', 'Review recorded receipts', p.client + ' · ' + p.project, 'payment');
    else if (
      balance(p) &&
      (!active(p) || (p.followUp && p.followUp <= today()) || (p.paymentDue && p.paymentDue <= today()))
    )
      task(
        p,
        '',
        'money',
        (p.paymentDue && p.paymentDue < today() ? 'Overdue payment · ' : 'Collect ') + money(balance(p)),
        p.client + ' · ' + p.project,
        'payment',
      );
  }
  return cards;
}
const clients = (projects) => [...new Map(projects.map((p) => [clientKey(p), p.client])).entries()];
export function projectList(state, f, home = false) {
  const { projects, members } = state,
    list = filtered(projects, home ? { stage: 'Active' } : f);
  const applied = [
    f.term,
    clients(projects).find(([id]) => id === f.client)?.[1],
    find(members, f.owner)?.name,
    f.sort === 'late' ? 'Latest first' : '',
  ].filter(Boolean);
  const expanded = f.expanded ?? !!applied.length;
  const toggle = btn(
    'filters',
    expanded ? 'Hide filters' : 'Filters',
    '',
    'textbtn',
    `aria-expanded="${expanded}" aria-controls="projectFilters"`,
  );
  const controls = home
    ? ''
    : `<div class="filterbar" id="projectFilters" ${expanded ? '' : 'hidden'}>
 <input type="search" id="term" aria-label="Filter projects" placeholder="Search projects or clients" value="${esc(f.term)}">
 <select id="client" aria-label="Client filter">${options([['', 'All clients'], ...clients(projects)], f.client)}</select>
 <select id="owner" aria-label="Owner filter">${options([['', 'All owners'], ...members.map((m) => [m.id, m.name])], f.owner)}</select>
 <select id="sort" aria-label="Deadline order">${options(
   [
     ['soon', 'Earliest deadline'],
     ['late', 'Latest deadline'],
   ],
   f.sort,
 )}</select>${clear()}</div>` +
      (!expanded && applied.length
        ? `<div class="filterbar">${esc(applied.join(' · '))} ${clear()}</div>`
        : '');
  const eligible = home ? [] : list.filter(active);
  const selection = home ? null : f.selected;
  if (selection) {
    const visible = new Set(eligible.map((p) => p.id));
    for (const id of selection) if (!visible.has(id)) selection.delete(id);
  }
  const select =
    selection || eligible.length
      ? btn('selectProjects', selection ? 'Done' : 'Select', '', 'textbtn', `aria-pressed="${!!selection}"`)
      : '';
  const bulk = selection
    ? `<div class="bulk row wrap">
    <label class="flex"><input id="pickAll" type="checkbox" ${eligible.length && selection.size === eligible.length ? 'checked' : ''} ${eligible.length ? '' : 'disabled'}>All active · ${selection.size} selected</label>
    ${btn('bulk', 'Update selected', '', 'btn primary', selection.size ? '' : 'disabled')}
  </div>`
    : '';
  return panel(
    (home ? 'Active projects' : 'All projects') +
      ' ' +
      count(list.length) +
      (home ? '' : ' ' + toggle + select),
    controls +
      bulk +
      `<div class="tablehead"><span>Project / Client</span><span>Stage</span><span class="own">Owner</span><span>Deadline</span><span class="right">Balance</span><span></span></div>` +
      (list.length
        ? list.map((p) => projectRow(p, members, selection)).join('')
        : !projects.length
          ? empty('No projects yet', create())
          : home
            ? empty('No active projects', create())
            : empty('No matching projects', clear())),
    home
      ? btn('active', 'View all ' + icon('arrow'), '', 'textbtn')
      : tabs('stage', ['All', 'Active', ...stages], f.stage),
  );
}
function stageBreakdown(projects) {
  const list = projects.filter(active);
  if (!list.length) return '';
  const counts = stages
    .filter((stage) => stage !== 'Delivered')
    .map((stage) => [stage, list.filter((p) => p.stage === stage).length]);
  return `<section class="card breakdown">
    <h2>Active projects by stage</h2>
    <div class="stageBar">${counts
      .filter(([, n]) => n)
      .map(([stage, n]) =>
        btn(
          'byStage',
          '',
          stage,
          stage,
          `tabindex="-1" style="flex:${n}" aria-label="Show ${stage} projects"`,
        ),
      )
      .join('')}</div>
    <div class="stageKey">${counts
      .map(([stage, n]) =>
        btn(
          'byStage',
          `<span class="${stage}">${stage} <b>${n}</b></span>`,
          stage,
          'stageLink',
          `aria-label="Show ${n} ${stage} projects"`,
        ),
      )
      .join('')}</div>
  </section>`;
}
function overview(state, f) {
  const cards = tasks(state.projects);
  const next = nextShoot(state.projects);
  return `${hero(next)}
    ${overviewTotals(state)}
    <div class="overviewGrid">
      <section class="attn card">
        <div class="row wrap"><h2>Needs attention ${count(cards.length)}</h2>${cards.length > 3 ? btn('tasks', 'View all', '', 'textbtn') : ''}</div>
        ${cards.slice(0, 3).join('') || empty('All caught up', 'No approvals, late projects or delivered balances.')}
      </section>
      ${projectList(state, f, true)}
      ${stageBreakdown(state.projects)}
    </div>`;
}
function calendar(list, month) {
  const y = month.getFullYear(),
    m = month.getMonth(),
    start = (new Date(y, m, 1).getDay() + 6) % 7;
  let html = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    .map((day) => `<div class="wk">${day}</div>`)
    .join('');
  for (let i = 0; i < 42; i++) {
    const date = new Date(y, m, i - start + 1),
      key = dayKey(date);
    const shoots = list.filter(({ s }) => s.date === key);
    html += `<div class="day ${date.getMonth() !== m ? 'dim' : ''} ${key === today() ? 'curr' : ''}">${btn('book', date.getDate(), key, 'num', `aria-label="Schedule on ${key}"`)}
 ${shoots.map(({ s, p }) => shootButton('sheet', p, s, esc(p.project + ' · ' + s.status), 'caltag ' + (s.status === 'Done' ? 'past' : ''), `aria-label="${esc(p.project + ' · ' + s.status + ' · ' + key)}"`)).join('')}</div>`;
  }
  return panel(
    month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
    `<div class="calendar">${html}</div>`,
    `<div class="flex">${btn('month', '‹', '-1', 'btn', 'aria-label="Previous month"')}${btn('month', 'Today', '0')}${btn('month', '›', '1', 'btn', 'aria-label="Next month"')}</div>`,
  );
}
function agenda({ projects, members }, f) {
  const all = events(projects),
    due = filtered(projects, { stage: 'Active' }).filter((p) => p.deadline);
  const list = all.filter(({ p, s }) => active(p) && s.status !== 'Done');
  const slot = ({ p, s }) => {
    const info = `<span class="agendaDay"><b>${dateLabel(s.date)}</b><small>${timeLabel(s.time)}</small></span>${thumb(p)}<span class="grow"><b>${esc(p.project)}</b><small>${esc([s.location, nameOf(members, p.ownerId)].filter(Boolean).join(' · '))}</small></span>`;
    const outcome = active(p)
      ? shootButton(
          'outcome',
          p,
          s,
          esc(s.status) + icon('down'),
          'stage',
          `aria-label="Update outcome for ${esc(p.project)} · ${esc(s.status)}"`,
        )
      : `<span class="stage">${esc(s.status)}</span>`;
    return `<div class="simple splitRow">${shootButton('sheet', p, s, info, 'flex grow rowMain')}${outcome}${icon('next', 'end')}</div>`;
  };
  const month = all.filter(({ s }) => s.date.slice(0, 7) === dayKey(f.month).slice(0, 7));
  const emptySchedule = empty(
    f.calendar ? 'No shoots this month' : 'No shoots planned',
    btn('book', 'Schedule shoot', '', 'textbtn'),
  );
  return (
    `<div class="stack"><div class="row wrap">${tabs('schedule', ['Agenda', 'Month'], f.calendar ? 'Month' : 'Agenda')}${btn('book', icon('plus') + ' Schedule shoot', '', 'btn primary')}</div>` +
    (f.calendar
      ? calendar(all, f.month) + panel('This month', month.map(slot).join('') || emptySchedule)
      : panel('Shoot agenda', list.map(slot).join('') || emptySchedule)) +
    panel(
      'Upcoming and overdue deadlines',
      due
        .map(
          (p) => `<div class="simple splitRow">${deadlineButton(p, 'agendaDay due')}
          ${btn('open', `<span class="grow"><b>${esc(p.project)}</b><small>${esc(p.client)}</small></span>`, p.id, 'grow rowMain')}
          ${stageButton(p)}${icon('next', 'end')}</div>`,
        )
        .join('') || empty('No open deadlines', create()),
    ) +
    '</div>'
  );
}
function people({ projects }, f) {
  const rows = clients(projects)
    .filter(([, name]) => normalize(name).includes(normalize(f.clientTerm)))
    .map(([id, name]) => {
      const list = projects.filter((p) => clientKey(p) === id);
      return [
        btn(
          'client',
          `<b>${esc(name)}</b><small>${list.length} projects · View projects</small>`,
          id,
          'drill',
        ),
        money(total(list, (p) => paise(p.fee))),
        money(total(list, received)),
        money(total(list, balance)),
      ];
    });
  return panel(
    'Client accounts',
    rows.length
      ? grid(['Client', 'Booked', 'Received', 'Balance'], rows)
      : projects.length
        ? empty('No matching clients', clear())
        : empty('No clients yet', create()),
    `<input id="clientTerm" type="search" aria-label="Filter clients" placeholder="Find a client" value="${esc(f.clientTerm)}">`,
  );
}
function chart({ projects, workLogs }, calc) {
  const now = new Date();
  const buckets = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1),
      key = dayKey(date).slice(0, 7);
    const list = projects.filter((p) => (p.shootDate || p.createdAt || p.deadline || '').slice(0, 7) === key);
    return {
      label: date.toLocaleDateString('en-GB', { month: 'short' }),
      fees: total(list, (p) => paise(p.fee)),
      cost:
        total(list, calc.cost) +
        total(
          workLogs.filter((w) => !w.projectId && w.date.startsWith(key)),
          earned,
        ),
    };
  });
  const max = Math.max(1, ...buckets.flatMap((r) => [r.fees, r.cost]));
  return `<section class="card padded"><h3>Value by shoot month</h3><div class="keyline"><span>Booked fees (₹)</span><span>Costs (₹)</span></div><div class="chartbody">${buckets.map((r) => `<div class="cbar" role="img" aria-label="${r.label} fees ${money(r.fees)}, costs ${money(r.cost)}"><i style="height:${(r.fees / max) * 100}%"></i><i style="height:${(r.cost / max) * 100}%"></i><b>${r.label}</b></div>`).join('')}</div>
 <details><summary>Monthly amounts</summary><small>First shoot, creation or deadline month. Undated projects excluded. Unassigned work uses its log date.</small>${buckets.map((r) => line(r.label, money(r.fees) + ' / ' + money(r.cost))).join('')}</details></section>`;
}
function finance(state, f) {
  const { projects } = state,
    c = finances(state);
  const costs = f.finance === 'Costs & margins';
  const list = projects
    .filter((p) =>
      f.finance === 'Outstanding' ? balance(p) : f.finance === 'Collected' ? received(p) : true,
    )
    .sort((a, b) => balance(b) - balance(a));
  let body = `<div class="stack">${tabs('finance', ['Payments', 'Collected', 'Outstanding', 'Costs & margins'], f.finance)}`;
  if (projects.some(inconsistent))
    body += box(
      'Review receipts',
      'Recorded receipts exceed the agreed fee. Full amounts remain included in collections.',
      'warn',
    );
  if (costs) {
    body += metrics([
      ['rupee', 'Booked fees', money(c.booked), projects.length + ' projects'],
      ['money', 'Expenses', money(c.expenses), 'Project expenses'],
      ['crew', 'Team pay', money(c.linked + c.unassigned), 'Earned, including unassigned'],
      ['check', 'Studio net', money(c.studioNet), 'Before overhead'],
    ]);
    body += `<div class="barside">${chart(state, c)}<section class="card padded"><h3>How net is calculated</h3><div class="disclosure">${line('Booked fees', money(c.booked))}${line('Expenses', '− ' + money(c.expenses))}${line('Linked earned pay', '− ' + money(c.linked))}${line('Project net', money(c.projectNet), 'total')}${line('Unassigned labor', '− ' + money(c.unassigned))}${line('Studio net', money(c.studioNet), 'total')}</div></section></div>`;
    body += panel(
      'Project margins',
      projects.length
        ? grid(
            ['Project', 'Fee', 'Linked costs', 'Net'],
            projects.map((p) => [
              btn('open', esc(p.project) + '<small>' + esc(p.client) + '</small>', p.id, 'drill'),
              money(paise(p.fee)),
              money(c.cost(p)),
              money(c.net(p)),
            ]),
          )
        : empty('No projects yet', create()),
    );
  } else {
    body +=
      overviewTotals(state) +
      panel(
        'Client payments',
        list
          .map((p) =>
            btn(
              'payment',
              `${thumb(p)}<span class="grow"><b>${esc(p.project)}</b><small>${esc(p.client)}</small></span><span class="amount ${inconsistent(p) ? 'bad' : balance(p) ? '' : 'good'}">${paymentLabel(p)}${balance(p) ? ' due' : ''}<small>${money(received(p))} of ${money(paise(p.fee))}</small></span>${icon('next', 'end')}`,
              p.id,
              'simple',
            ),
          )
          .join('') ||
          empty(
            projects.length ? 'No matching payments' : 'No projects yet',
            projects.length ? btn('finance', 'All payments', 'Payments', 'textbtn') : create(),
          ),
      );
  }
  return body + '</div>';
}
function team({ projects, members, workLogs }, f) {
  const payouts = f.team === 'Payouts';
  const add = btn('member', 'Add member');
  const log = btn('work', icon('plus') + ' Log work', '', 'btn primary');
  let body = `<div class="stack"><div class="row wrap">${tabs('team', ['Assignments', 'Payouts'], f.team)}<div class="flex wrap">${payouts ? btn('payroll', 'Payroll CSV') : ''}${add}${members.length ? log : ''}</div></div>`;
  if (!members.length) return body + empty('No team members yet', add) + '</div>';
  if (!payouts)
    return (
      body +
      panel(
        'Assignments by owner',
        members
          .map((m, i) => {
            const jobs = projects.filter((p) => p.ownerId === m.id);
            return `<div class="simple">${avatar(m.name, i)}${btn('owner', `<b>${esc(m.name)}</b><small>${jobs.length} projects · ${jobs.filter(active).length} active</small>`, m.id, 'drill grow')}${btn('member', 'Edit member', m.id, 'textbtn')}</div>`;
          })
          .join(''),
      ) +
      '</div>'
    );
  const due = total(workLogs, payDue);
  body += metrics([
    ['crew', 'Members', members.length, 'Active team'],
    ['rupee', 'Earned', money(total(workLogs, earned)), total(workLogs, (w) => Number(w.units)) + ' units'],
    ['check', 'Paid', money(total(workLogs, (w) => paise(w.paid))), 'To date'],
    ['clock', 'Due', money(due), 'Unpaid earnings'],
  ]);
  body += panel(
    'Member totals',
    grid(
      ['Member', 'Earned', 'Paid', 'Due'],
      members.map((m) => {
        const logs = workLogs.filter((w) => w.memberId === m.id);
        const units = Object.keys(rates)
          .map(
            (type) =>
              type +
              ' ' +
              total(
                logs.filter((w) => w.type === type),
                (w) => Number(w.units),
              ),
          )
          .join(' · ');
        const gross = total(logs, earned),
          paid = total(logs, (w) => paise(w.paid));
        const progress = gross
          ? `<progress max="${gross}" value="${paid}" aria-label="Paid share for ${esc(m.name)}"></progress>`
          : '';
        return [
          btn(
            'member',
            `<b>${esc(m.name)}</b><small>${esc(m.role)}</small><small>${units}</small>`,
            m.id,
            'drill',
          ),
          money(gross),
          money(paid) + progress,
          money(total(logs, payDue)),
        ];
      }),
    ),
  );
  const logs = workLogs
    .filter(
      (w) =>
        (!f.member || w.memberId === f.member) &&
        (!f.workDate || f.workDate === w.date) &&
        (!f.unpaid || payDue(w) > 0),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  body += panel(
    'Work history',
    `<div class="filterbar"><select id="member" aria-label="Filter by member">${options([['', 'All members'], ...members.map((m) => [m.id, m.name])], f.member)}</select><input id="workDate" aria-label="Filter by date" type="date" value="${esc(f.workDate)}"><label class="flex"><input type="checkbox" id="unpaid" ${f.unpaid ? 'checked' : ''}>Unpaid only</label>${clear()}</div>` +
      (logs.length
        ? grid(
            ['Assignment', 'Units × Rate', 'Earned / Paid', 'Due'],
            logs.map((w) => [
              btn(
                'work',
                `<b>${esc(find(projects, w.projectId)?.project || 'Unassigned')}</b><small>${esc(nameOf(members, w.memberId))} · ${esc(w.type)} · ${dateLabel(w.date, false)}</small><small>${esc(w.notes)}</small>`,
                w.id,
                'drill',
              ),
              esc(w.units) + ' × ' + money(paise(w.rate)),
              money(earned(w)) + ' / ' + money(paise(w.paid)),
              money(payDue(w)) + (payDue(w) ? '<br>' + btn('mark', 'Mark paid', w.id, 'textbtn') : ''),
            ]),
          )
        : workLogs.length
          ? empty('No matching entries', clear())
          : empty('No work logged yet', log)),
  );
  return body + '</div>';
}
export const views = { home: overview, projects: projectList, agenda, people, money: finance, crew: team };
