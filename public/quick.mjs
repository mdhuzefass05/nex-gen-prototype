import { icon } from './icons.mjs';
import { btn, esc, summary, avatar, options, box } from './ui.mjs';
import {
  active,
  completedShoots,
  pendingReview,
  readyToDeliver,
  stages,
  overlaps,
  dayKey,
  Invalid,
} from './model.mjs';
import { show, commit, ask, notice, close, date, select, showError } from './dialog.mjs';
import { memberOptions, stageForm } from './forms.mjs';
import { workflow } from './workflows.mjs';

const choice = (label, info, index, selected = false, disabled = false, leading = '') =>
  `<button type="button" class="quickChoice" data-choice="${index}" ${disabled ? 'disabled' : ''}
    ${selected ? 'aria-current="true"' : ''}>
    ${leading}<span class="grow"><b>${esc(label)}</b>${info ? `<small>${esc(info)}</small>` : ''}</span>
    ${selected ? icon('tick') : disabled ? '' : icon('next')}</button>`;

function chooser(title, p, rows, choose) {
  show(title, summary(p) + `<div class="quickChoices">${rows.join('')}</div>`, {
    quick: true,
    bind(form) {
      const selected =
        form.querySelector('[aria-current]:enabled') || form.querySelector('[data-choice]:enabled');
      selected?.setAttribute('autofocus', '');
      form.onclick = async (e) => {
        const option = e.target.closest('[data-choice]');
        if (!option) return;
        try {
          await choose(Number(option.dataset.choice));
        } catch (error) {
          showError(error);
        }
      };
    },
  });
}

// Keep other fields and other admins' changes out of the undo operation.
async function update(ws, rows, field, values, undo = false) {
  const changes = rows.map((p, i) => ({ p, value: values[i] })).filter(({ p, value }) => p[field] !== value);
  if (!changes.length) return close();
  const before = changes.map(({ p }) => p);
  const after = changes.map(({ p, value }) => ({ ...p, [field]: value }));
  if (field === 'ownerId') {
    const byId = new Map(after.map((p) => [p.id, p]));
    const projects = ws.state.projects.map((p) => byId.get(p.id) || p);
    const conflicts = after.filter(
      (p) =>
        p.ownerId &&
        p.shoots.some((s) => s.status !== 'Done' && overlaps(projects, p, { ...s, crew: [] }).length),
    );
    if (
      conflicts.length &&
      !(await ask(
        'Owner already booked',
        conflicts.map((p) => p.project).join(', ') + ' overlaps another booking. Keep both assignments?',
        'Keep both',
        false,
      ))
    ) {
      if (undo) close();
      return;
    }
  }
  const label = { stage: 'Stage', ownerId: 'Owner', deadline: 'Deadline' }[field];
  const message = undo
    ? 'Update undone'
    : before.length > 1
      ? `${label} updated for ${before.length} projects`
      : field === 'stage'
        ? `Moved to ${after[0].stage}`
        : `${label} updated`;
  const reversible =
    !undo && (field !== 'stage' || before.every((p) => p.stage !== 'Review' || readyToDeliver(p)));
  const restore = () => {
    show(
      'Undo update',
      `<p>Restoring the previous ${label.toLowerCase()} for ${before.length === 1 ? esc(before[0].project) : before.length + ' projects'}.</p>`,
      { quick: true },
    );
    update(
      ws,
      after,
      field,
      before.map((p) => p[field]),
      true,
    ).catch(showError);
  };
  return commit(
    'quick',
    before,
    { field, values: changes.map(({ value }) => value), undo },
    ws.revision,
    message,
    undefined,
    reversible ? restore : undefined,
  );
}

export function quickStage(ws, p, user) {
  if (!active(p)) return stageForm(ws, p, 'reopen');
  const pending = pendingReview(p),
    approved = readyToDeliver(p);
  const needsShoot = completedShoots(p.shoots);
  const hints = {
    Shoot: pending
      ? 'Finish the pending review first'
      : needsShoot
        ? 'Schedule another shoot'
        : 'Plan or continue production',
    Edit: pending ? 'Request changes on the current cut' : 'Move into editing',
    Review: approved ? 'Cut approved' : pending ? 'Open the pending cut' : 'Start a version for approval',
    Delivered: approved ? 'Confirm delivery' : 'Requires an approved cut',
  };
  chooser(
    'Change stage',
    p,
    stages.map((stage, i) => {
      const current = stage === p.stage;
      const locked = (stage === 'Delivered' && !approved) || (stage === 'Shoot' && pending);
      return choice(
        stage,
        current && stage !== 'Review' ? 'Current stage' : hints[stage],
        i,
        current,
        locked,
        `<span class="stageDot ${stage}"></span>`,
      );
    }),
    (i) => {
      const stage = stages[i];
      if (stage === 'Delivered') return stageForm(ws, p, 'deliver');
      if (stage === 'Review' && !approved) return workflow(ws, 'review', p, null, user);
      if (stage === p.stage) return close();
      if (pending) return workflow(ws, 'requestChanges', p, null, user);
      if (stage === 'Shoot' && needsShoot) return workflow(ws, 'reshoot', p);
      return update(ws, [p], 'stage', [stage]);
    },
  );
}

export function quickOwner(ws, p) {
  const list = memberOptions(ws.state);
  chooser(
    'Change owner',
    p,
    list.map(([id, name], i) =>
      choice(
        name,
        ws.state.members[i - 1]?.role,
        i,
        id === p.ownerId,
        false,
        id ? avatar(name, i - 1) : icon('people'),
      ),
    ),
    (i) => update(ws, [p], 'ownerId', [list[i][0]]),
  );
}

export function quickDate(ws, p) {
  show(
    'Change deadline',
    summary(p) +
      date('Project deadline', 'deadline', p.deadline) +
      `<div class="flex wrap">${['Today', 'Tomorrow', 'In a week', 'Clear']
        .map(
          (label, i) =>
            `<button type="button" class="smalltab" data-days="${[0, 1, 7, -1][i]}">${label}</button>`,
        )
        .join('')}</div>`,
    {
      quick: true,
      label: 'Save deadline',
      bind(form) {
        const input = form.elements.deadline;
        input.autofocus = true;
        form.onclick = (e) => {
          const days = e.target.dataset.days;
          if (days === undefined) return;
          const day = new Date();
          day.setDate(day.getDate() + Number(days));
          input.value = days === '-1' ? '' : dayKey(day);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        };
      },
      onSubmit: (d) => update(ws, [p], 'deadline', [d.deadline]),
    },
  );
}

export function projectMenu(p) {
  const item = (action, label, glyph) => btn(action, icon(glyph) + label, p.id, 'quickChoice');
  show(
    'Project actions',
    summary(p) +
      `<div class="quickChoices">${item('open', 'View project', 'projects')}
    ${item('edit', 'Edit details', 'pencil')}
    ${
      active(p)
        ? item('quickStage', 'Change stage', 'home') +
          item('quickOwner', 'Change owner', 'people') +
          item('quickDate', 'Change deadline', 'agenda') +
          item('shoot', 'Add shoot', 'cam')
        : item('reopen', 'Reopen project', 'arrow')
    }
    ${item('payment', 'Payments', 'money')}${p.reviews.length ? item('history', 'Review history', 'review') : ''}</div>`,
    { quick: true },
  );
}

export function bulkEdit(ws, selected) {
  const rows = ws.state.projects.filter((p) => selected.has(p.id) && active(p));
  if (!rows.length || rows.length !== selected.size) return notice('Check the selection and try again.');
  show(
    'Update selected projects',
    `<details><summary>${rows.length} selected</summary>${rows.map((p) => `<p>${esc(p.project)} · ${esc(p.client)}</p>`).join('')}</details>` +
      select('Change', 'field', 'ownerId', [
        ['ownerId', 'Owner'],
        ['deadline', 'Deadline'],
        ['stage', 'Stage'],
      ]) +
      '<div id="bulkValue"></div>',
    {
      quick: true,
      label: 'Apply changes',
      bind(form) {
        const field = form.elements.field;
        field.onchange = () => {
          const items = field.value === 'ownerId' ? memberOptions(ws.state) : ['Shoot', 'Edit'];
          form.querySelector('#bulkValue').innerHTML =
            field.value === 'deadline'
              ? date('New deadline', 'value', '', true)
              : `<label>${field.value === 'stage' ? 'Stage' : 'Owner'}<select name="value">
              <option value="" disabled selected>Choose…</option>${options(items, null)}</select></label>` +
                (field.value === 'stage'
                  ? box(
                      'Review and delivery',
                      'Use the individual stage menu for cut approvals and delivery.',
                    )
                  : '');
        };
        field.onchange();
      },
      onSubmit: (d) => {
        if (d.value === undefined) throw new Invalid('value', 'Choose a value first.');
        return update(
          ws,
          rows,
          d.field,
          rows.map(() => d.value),
        );
      },
    },
  );
}
