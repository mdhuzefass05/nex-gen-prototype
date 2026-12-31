import {
  esc,
  btn,
  detail,
  hero,
  summary,
  nameOf,
  shootButton,
  timeLabel,
  dateLabel,
  box,
  line,
  cover,
  count,
} from './ui.mjs';
import { fields, field, area, date, cash, select, commit, show } from './dialog.mjs';
import { checkSlot, memberOptions, projectForm, startVersion } from './forms.mjs';
import {
  active,
  today,
  transition,
  uid,
  outcomes,
  safeLink,
  find,
  paise,
  rupees,
  money,
  balance,
  received,
  projectFields,
  inconsistent,
  Invalid,
} from './model.mjs';

const stamp = () => new Date().toISOString();
const dateTime = (value) =>
  new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
function book(ws, day) {
  const list = ws.state.projects.filter(active);
  if (!list.length) return projectForm(ws, null, day || today());
  show(
    'Schedule a shoot',
    fields(
      select(
        'Project',
        'project',
        list[0].id,
        list.map((p) => [p.id, p.project + ' · ' + p.client]),
        true,
      ) + date('Shoot date', 'date', day || today(), true),
    ),
    {
      label: 'Continue',
      extra: btn('newOnDay', 'New project', '', 'textbtn'),
      onSubmit: (d) => shootForm(ws, find(list, d.project), null, d.date),
    },
  );
}
function shootForm(ws, p, s, day, reshoot = false) {
  if (!active(p)) return;
  const rev = ws.revision,
    members = ws.state.members;
  const crew = members
    .map(
      (m) =>
        `<label class="flex"><input type="checkbox" name="crew" value="${esc(m.id)}" ${s?.crew.includes(m.id) ? 'checked' : ''}>${esc(m.name)}</label>`,
    )
    .join('');
  show(
    reshoot ? 'Return to Shoot' : s ? 'Edit shoot' : 'Schedule a shoot',
    summary(p) +
      (reshoot
        ? box(
            'All shoots are complete',
            'Schedule a new shoot to move this project back to Shoot. Earlier call sheets stay in history.',
          )
        : '') +
      fields(
        date('Shoot date', 'date', s?.date || day || today(), true) +
          field('Start time', 'time', s?.time, 'type="time"') +
          field('Duration (minutes)', 'duration', s?.duration, 'type="number" min="1" max="1440"') +
          select('Project lead', 'ownerId', p.ownerId, memberOptions(ws.state)) +
          field('Location', 'location', s?.location, '', true),
      ) +
      (crew ? `<fieldset class="crew-list"><legend>Crew</legend>${crew}</fieldset>` : '') +
      fields(area('Equipment', 'equipment', s?.equipment) + area('Production brief', 'brief', s?.brief)),
    {
      label: s ? 'Save shoot' : 'Schedule shoot',
      onRemove: s
        ? async () => {
            if (await ask('Delete this shoot?', 'Its call sheet will be removed.', 'Delete shoot'))
              return commit(
                'projects',
                p,
                projectFields({ ...p, shoots: p.shoots.filter((t) => t.id !== s.id) }),
                rev,
                'Shoot removed',
              );
          }
        : null,
      onSubmit: async (d, form) => {
        if (d.time && !d.duration) throw new Invalid('duration', 'Enter the duration to check for overlaps.');
        const shot = {
          ...s,
          id: s?.id || uid(),
          status: s?.status || 'Scheduled',
          date: d.date,
          time: d.time,
          duration: d.duration ? Number(d.duration) : null,
          location: d.location.trim(),
          crew: form.getAll('crew'),
          equipment: d.equipment.trim(),
          brief: d.brief.trim(),
        };
        const row = {
          ...p,
          ownerId: d.ownerId,
          shoots: s ? p.shoots.map((t) => (t.id === s.id ? shot : t)) : [...p.shoots, shot],
        };
        if (await checkSlot(ws, row, shot))
          return commit(
            'projects',
            p,
            reshoot ? transition(row, row.shoots, 'Shoot') : projectFields(row),
            rev,
            reshoot ? 'Shoot scheduled and stage updated' : 'Shoot saved',
          );
      },
    },
  );
}
function sheet(ws, p, s) {
  const member = (id) => nameOf(ws.state.members, id);
  show(
    'Shoot details',
    hero({ p, s }, true) +
      `<div class="detail">
 ${detail('Lead', member(p.ownerId))}${detail('Delivery target', dateLabel(p.deadline))}
 ${detail('Shoot date', dateLabel(s.date, false))}${detail('Call time', timeLabel(s.time))}
 ${detail('Duration', s.duration ? s.duration + ' min' : 'To confirm')}${detail('Outcome', s.status)}
 ${detail('Crew', s.crew.map(member).join(', '))}${detail('Equipment', s.equipment)}
 </div><div class="hint notes">${esc(s.brief || p.notes || 'No shoot notes yet.')}</div>
 <div class="row wrap">${btn('open', 'View project', p.id, 'textbtn')}${btn('print', 'Print call sheet', p.id, 'textbtn')}
 ${active(p) ? shootButton('shoot', p, s, 'Edit shoot') + shootButton('outcome', p, s, 'Update outcome', 'btn primary') : ''}</div>`,
  );
}
function outcome(ws, p, s) {
  const rev = ws.revision;
  show(
    'Shoot outcome',
    summary(p) +
      fields(select('Outcome', 'status', s.status, outcomes) + date('New date', 'newDate')) +
      '<div class="hint">Choose Postponed and enter a new date to reschedule. Leave the date blank to keep this shoot on hold.</div>',
    {
      label: 'Save outcome',
      quick: true,
      bind: (form) => {
        const { status, newDate } = form.elements;
        status.onchange = () => (newDate.closest('label').hidden = status.value !== 'Postponed');
        status.onchange();
      },
      onSubmit: async (d) => {
        const rescheduled = d.status === 'Postponed' && d.newDate;
        const updated = { ...s, status: rescheduled ? 'Scheduled' : d.status, date: rescheduled || s.date };
        if (rescheduled && !(await checkSlot(ws, p, updated))) return;
        const row = transition(
          p,
          p.shoots.map((t) => (s.id === t.id ? updated : t)),
        );
        return commit('projects', p, row, rev, 'Outcome saved');
      },
    },
  );
}
function payments(ws, p) {
  const due = balance(p);
  const entries = p.receipts
    .map(
      (
        r,
      ) => `<article><div class="row"><b>${r.opening ? 'Opening balance' : dateLabel(r.date, false)}</b><b>${r.reverse ? '− ' : ''}${money(paise(r.amount))}</b></div>
 <small>${esc([r.method, r.reference, r.note, r.reason].filter(Boolean).join(' · '))}</small>
 ${!r.reverse && !p.receipts.some((t) => t.reverse === r.id) ? btn('correct', 'Correct receipt', p.id, 'textbtn', `data-shoot="${esc(r.id)}"`) : ''}</article>`,
    )
    .join('');
  show(
    'Project payments',
    summary(p) +
      `<div class="detail">${detail('Project fee', money(paise(p.fee)))}${detail('Received', money(received(p)))}</div>
 <div class="history"><h3>Payment history</h3>${entries || '<small>No payments yet</small>'}</div>
 ${inconsistent(p) ? box('Review receipts', 'The amount received exceeds the fee. Review the fee or correct a receipt.', 'warn') : !due ? box(p.fee ? 'Paid in full' : 'No fee', 'No outstanding balance.', 'ok') : ''}
 <div class="row wrap">${btn('open', 'View project', p.id, 'textbtn')}${due ? btn('follow', 'Payment follow-up', p.id, 'textbtn') + btn('receipt', 'Record a receipt', p.id, 'btn primary') : ''}</div>`,
  );
}
function receipt(ws, p, original) {
  const rev = ws.revision,
    limit = paise(p.fee) - received(p) + (original ? paise(original.amount) : 0);
  show(
    original ? 'Correct receipt' : 'Record a receipt',
    summary(p) +
      (original
        ? box(
            'Original receipt · ' + money(paise(original.amount)),
            'The original stays in history. A reversal and any replacement are saved together. Enter zero to reverse only.',
            'warn',
          )
        : '') +
      fields(
        cash(original ? 'Replacement amount' : 'Amount received', 'amount', '') +
          date('Received on', 'date', today(), true) +
          select('Payment method', 'method', '', ['', 'Bank transfer', 'UPI', 'Cash', 'Card', 'Other']) +
          field('Reference', 'reference') +
          area('Note', 'note') +
          (original ? field('Correction reason', 'reason', '', 'required', true) : ''),
      ) +
      '<div class="disclosure" aria-live="polite" id="remaining"></div>',
    {
      label: original ? 'Save correction' : 'Record receipt',
      bind: (form) => {
        const input = form.elements.amount;
        input.autofocus = true;
        input.oninput = () => {
          let amount;
          try {
            amount = paise(input.value || 0);
          } catch {
            amount = null;
          }
          form.querySelector('#remaining').innerHTML =
            line('Previous balance', money(balance(p))) +
            line(
              'New balance',
              amount === null || amount > limit ? 'Check amount' : money(limit - amount),
              'total',
            );
        };
        input.oninput();
      },
      onSubmit: (d) => {
        const amount = paise(d.amount);
        if ((!original && !amount) || amount > limit)
          throw new Invalid('amount', 'Enter an amount within the available balance.');
        const receipts = [...p.receipts];
        if (original)
          receipts.push({
            id: uid(),
            amount: original.amount,
            reverse: original.id,
            reason: d.reason.trim(),
            date: d.date,
          });
        if (amount)
          receipts.push({
            id: uid(),
            amount: rupees(amount),
            date: d.date,
            method: d.method,
            reference: d.reference.trim(),
            note: d.note.trim(),
          });
        return commit(
          'projects',
          p,
          projectFields({ ...p, receipts }),
          rev,
          original ? 'Receipt corrected' : 'Receipt recorded',
        );
      },
    },
  );
}
function followUp(ws, p) {
  const rev = ws.revision;
  const reminder =
    p.reminder ??
    `Hi ${p.client}, I’m following up on the remaining ${money(balance(p))} for ${p.project}. Could you confirm the expected payment date? Thank you.`;
  show(
    'Payment follow-up',
    summary(p) +
      fields(
        date('Payment due', 'paymentDue', p.paymentDue) +
          date('Follow up on', 'followUp', p.followUp) +
          area('Reminder draft', 'reminder', reminder, 5),
      ) +
      '<small>Check the amount and dates before copying. Nothing is sent from this workspace.</small><div id="copied" role="status"></div>',
    {
      label: 'Save draft',
      extra: btn('copy', 'Copy reminder', '', 'textbtn'),
      bind: (form) => {
        form.querySelector('[data-action="copy"]').onclick = async () => {
          try {
            await navigator.clipboard.writeText(form.elements.reminder.value);
            form.querySelector('#copied').textContent = 'Reminder copied.';
          } catch {
            form.elements.reminder.select();
            form.querySelector('#copied').textContent = 'Copy the selected text using your device.';
          }
        };
      },
      onSubmit: (d) => commit('projects', p, { ...p, ...d }, rev, 'Follow-up saved'),
    },
  );
}
function comments(v) {
  return v.comments
    .map(
      (c) =>
        `<div class="comment"><small>${esc(c.author)} · ${dateTime(c.at)}</small><p>${c.timecode ? `<span class="timecode">${esc(c.timecode)}</span> ` : ''}${esc(c.text)}</p></div>`,
    )
    .join('');
}
function version(v, members) {
  return `<article><div class="row"><h3>${esc(v.version)}</h3><b>${esc(v.status)}</b></div>
 <small>${esc(nameOf(members, v.ownerId))} · ${dateLabel(v.due, false)}${v.decidedAt ? ' · ' + dateTime(v.decidedAt) : ''}</small>
 ${v.link && safeLink(v.link) ? `<a href="${esc(v.link)}" target="_blank" rel="noopener noreferrer">Open review link ↗</a>` : ''}
 ${v.comments.length ? comments(v) : '<p>' + esc(v.feedback) + '</p>'}</article>`;
}
function review(ws, p, user, requestChanges = false) {
  const rev = ws.revision,
    last = p.reviews.at(-1);
  if (last?.status === 'Pending') {
    const link =
      last.link && safeLink(last.link)
        ? `<a class="btn" href="${esc(last.link)}" target="_blank" rel="noopener noreferrer">Open review link ↗</a>`
        : '';
    show(
      'Cut review',
      `<div class="reviewGrid"><section class="stack"><div><h3>${esc(p.project)} · ${esc(last.version)}</h3><small>${esc(p.client)} · ${esc(nameOf(ws.state.members, last.ownerId))}</small></div>
 <div class="film">${cover(p)}${link}</div>
 ${line('Approval due', dateLabel(last.due))}
 ${select('Decision', 'decision', requestChanges ? 'Changes requested' : 'Pending', [
   ['Pending', 'Keep pending'],
   ['Changes requested', 'Request changes'],
   ['Approved', 'Approve cut'],
 ])}
 <div id="revisions" hidden>${fields(select('Assign to', 'nextOwner', p.ownerId, memberOptions(ws.state)) + date('Next deadline', 'nextDeadline', p.deadline))}</div>
 </section><section class="stack"><h3>Review notes ${count(last.comments.length)}</h3><div class="history">${comments(last) || '<small>No comments on this cut yet.</small>'}</div>
 ${area('Feedback or comment', 'feedback', '', 4)}${field('Timecode (optional)', 'timecode', '', 'placeholder="01:24"')}
 <div class="hint">Keep pending to add a comment. Approval and delivery are separate actions.</div></section></div>`,
      {
        label: 'Save review',
        bind: (form) => {
          const { decision } = form.elements;
          decision.onchange = () => {
            form.querySelector('#revisions').hidden = decision.value !== 'Changes requested';
            form.querySelector('[type=submit]').textContent = {
              'Changes requested': 'Return to Edit',
              Approved: 'Approve cut',
              Pending: 'Add comment',
            }[decision.value];
          };
          decision.onchange();
        },
        onSubmit: (d) => {
          const feedback = d.feedback.trim();
          if (d.decision !== 'Approved' && !feedback)
            throw new Invalid('feedback', 'Add feedback or a comment.');
          const updated = { ...last, status: d.decision, comments: [...last.comments] };
          if (feedback)
            updated.comments.push({
              id: uid(),
              text: feedback,
              at: stamp(),
              timecode: d.timecode.trim(),
              author: user,
            });
          if (d.decision !== 'Pending') {
            updated.feedback = feedback;
            updated.decidedAt = stamp();
          }
          const row = {
            ...p,
            reviews: [...p.reviews.slice(0, -1), updated],
            stage: d.decision === 'Changes requested' ? 'Edit' : 'Review',
          };
          if (d.decision === 'Changes requested') {
            row.ownerId = d.nextOwner;
            row.deadline = d.nextDeadline;
          }
          return commit('projects', p, row, rev, 'Review saved');
        },
      },
    );
  } else {
    show(
      'Start review',
      summary(p) +
        fields(
          field('Version', 'version', 'V' + (p.reviews.length + 1), 'required autofocus') +
            date('Review due', 'due', p.deadline) +
            field('Review link', 'link', '', 'type="url" placeholder="https://"', true) +
            select('Owner', 'ownerId', p.ownerId, memberOptions(ws.state), true),
        ),
      {
        label: 'Start review',
        onSubmit: (d) => commit('projects', p, startVersion(p, d), rev, 'Review started'),
      },
    );
  }
}
export function workflow(ws, action, p, entryId, user) {
  const shot = p && find(p.shoots, entryId);
  switch (action) {
    case 'book':
      return book(ws, entryId);
    case 'sheet':
      return sheet(ws, p, shot);
    case 'print':
      return window.print();
    case 'shoot':
      return shootForm(ws, p, shot);
    case 'reshoot':
      return shootForm(ws, p, null, today(), true);
    case 'outcome':
      return outcome(ws, p, shot);
    case 'payment':
      return payments(ws, p);
    case 'receipt':
      return receipt(ws, p);
    case 'correct':
      return receipt(ws, p, find(p.receipts, entryId));
    case 'follow':
      return followUp(ws, p);
    case 'review':
      return review(ws, p, user);
    case 'requestChanges':
      return review(ws, p, user, true);
    case 'history':
      return show(
        'Review history',
        summary(p) +
          `<div class="history">${[...p.reviews]
            .reverse()
            .map((v) => version(v, ws.state.members))
            .join('')}</div>` +
          btn('open', 'View project', p.id),
      );
  }
}
