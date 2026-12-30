import {
  backup,
  readBackup,
  paise,
  money,
  earned,
  payDue,
  rupees,
  filtered,
  finances,
  find,
  balance,
  received,
} from './model.mjs';
import { show, commit, ask, showError, notice } from './dialog.mjs';
import { esc, btn, line, nameOf, box } from './ui.mjs';
import { equal } from './sync.mjs';
function download(file, body, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([body], { type }));
  link.download = 'nexgen-creators-' + file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
export function csv(rows) {
  return (
    '\ufeff' +
    rows
      .map((row) =>
        row
          .map((value) => {
            let text = String(value ?? '');
            if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) text = "'" + text;
            return '"' + text.replaceAll('"', '""') + '"';
          })
          .join(','),
      )
      .join('\r\n')
  );
}
export function payrollRows({ members, projects, workLogs }) {
  return [
    ['Date', 'Member', 'Work type', 'Project', 'Units', 'Rate', 'Earned', 'Paid', 'Due'],
    ...workLogs.map((w) => [
      w.date,
      nameOf(members, w.memberId),
      w.type,
      find(projects, w.projectId)?.project || '',
      w.units,
      w.rate,
      rupees(earned(w)),
      w.paid,
      rupees(payDue(w)),
    ]),
  ];
}
export function projectRows(state, list) {
  const cols = [
    'client',
    'project',
    'stage',
    'shootDate',
    'shootStatus',
    'deadline',
    'fee',
    'paid',
    'expense',
    'notes',
  ];
  const c = finances(state);
  return [
    [
      ...cols,
      'owner',
      'balance',
      'linkedLabor',
      'projectNet',
      'paymentDue',
      'followUp',
      'shoots',
      'reviewStatus',
    ],
    ...list.map((p) => [
      ...cols.map((key) => (key === 'paid' ? rupees(received(p)) : p[key])),
      nameOf(state.members, p.ownerId),
      rupees(balance(p)),
      rupees(c.labor.get(p.id)),
      rupees(c.net(p)),
      p.paymentDue,
      p.followUp,
      p.shoots.length,
      p.reviews.at(-1)?.status,
    ]),
  ];
}
export function exportPayroll(state) {
  if (!state.workLogs.length) return notice('Log work before exporting payroll.');
  download('payroll.csv', csv(payrollRows(state)), 'text/csv;charset=utf-8');
}
export function dataTools(ws, f) {
  const state = ws.state,
    list = filtered(state.projects, f);
  show(
    'Data tools',
    `<h3>Project CSV</h3>
 <label class="option"><input type="radio" name="scope" value="filtered" checked>Filtered results · ${list.length} projects</label>
 <label class="option"><input type="radio" name="scope" value="all">All projects · ${state.projects.length} projects</label>
 <small>Project net excludes ${money(finances(state).unassigned)} of unassigned labor. Studio net is ${money(finances(state).studioNet)} across all projects.</small>
 <div class="row wrap">${btn('export', 'Export CSV', '', 'btn primary')}${btn('payroll', 'Payroll CSV', '', 'btn', state.workLogs.length ? '' : 'disabled')}</div>
 <h3>Workspace backup</h3>
 <small>Includes all projects, shoots, reviews, receipts, members and payroll.</small>
 <div class="row wrap">${btn('backup', 'Full backup')}${btn('import', 'Import JSON backup')}</div><input type="file" accept=".json,application/json" hidden id="file">`,
    {
      bind: (form) => {
        form.querySelector('[data-action="export"]').onclick = () =>
          download(
            'projects.csv',
            csv(projectRows(state, form.elements.scope.value === 'all' ? state.projects : list)),
            'text/csv;charset=utf-8',
          );
        form.querySelector('[data-action="backup"]').onclick = () => exportBackup(state);
        const file = form.querySelector('#file');
        form.querySelector('[data-action="import"]').onclick = () => file.click();
        file.onchange = async () => {
          const selected = file.files[0];
          if (!selected) return;
          try {
            const next = readBackup(JSON.parse(await selected.text()));
            if (form.isConnected && !ws.closed) restorePreview(ws, next);
          } catch (e) {
            if (form.isConnected)
              showError(e instanceof SyntaxError ? Error('Choose a valid JSON file.') : e);
          } finally {
            file.value = '';
          }
        };
      },
    },
  );
}
const exportBackup = (state) =>
  download('backup.json', JSON.stringify(backup(state), null, 2), 'application/json');
function restorePreview(ws, next) {
  const rev = ws.revision,
    state = ws.state;
  const changes = [
    ['projects', 'Projects'],
    ['members', 'Members'],
    ['workLogs', 'Work logs'],
  ]
    .map(([key, label]) => {
      const current = new Map(state[key].map((r) => [r.id, r]));
      const added = next[key].filter((r) => !current.has(r.id)).length;
      const updated = next[key].filter((r) => current.has(r.id) && !equal(current.get(r.id), r)).length;
      return line(
        label + ' · ' + next[key].length,
        `${added} new · ${updated} changed · ${current.size + added - next[key].length} removed`,
      );
    })
    .join('');
  show(
    'Restore backup',
    box(
      'Replace shared data',
      'Both administrators will see the restored records. Download a backup of the current workspace first.',
      'warn',
    ) +
      '<div class="disclosure">' +
      changes +
      '</div>' +
      btn('backup', 'Download current backup'),
    {
      label: 'Restore backup',
      bind: (form) => (form.querySelector('[data-action="backup"]').onclick = () => exportBackup(state)),
      onSubmit: async () => {
        if (
          await ask(
            'Replace the shared workspace?',
            'This replaces all current records in one save.',
            'Replace workspace',
          )
        )
          return commit('restore', null, next, rev, 'Workspace restored');
      },
    },
  );
}
