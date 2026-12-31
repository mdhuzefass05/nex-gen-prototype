import { icon } from './icons.mjs';
import { $, esc, btn, box, options } from './ui.mjs';
import { Invalid } from './model.mjs';
import { Conflict, change } from './sync.mjs';

export const field = (label, key, value = '', attrs = '', wide = false) =>
  `<label class="${wide ? 'full' : ''}">${label}<input name="${key}" value="${esc(value)}" ${attrs}></label>`;
export const select = (label, key, value, items, wide = false) =>
  `<label class="${wide ? 'full' : ''}">${label}<select name="${key}">${options(items, value)}</select></label>`;
export const area = (label, key, value = '', rows = 2) =>
  `<label class="full">${label}<textarea name="${key}" rows="${rows}">${esc(value)}</textarea></label>`;
export const cash = (label, key, value = 0) =>
  field(label + ' (₹)', key, value, 'type="number" min="0" step="0.01" inputmode="decimal" required');
export const date = (label, key, value, required = false) =>
  field(label, key, value, 'type="date"' + (required ? ' required' : ''));
export const fields = (body) => `<div class="fields">${body}</div>`;
const dialog = $('#dlg'),
  confirm = $('#confirm');
let submit,
  remove,
  origin,
  operation,
  afterSave,
  dismiss,
  dirty = false,
  locked = false,
  workspace,
  noticeTimer;
export function notice(text, undo) {
  clearTimeout(noticeTimer);
  const toast = $('#notice');
  toast.textContent = text;
  if (undo) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Undo';
    button.onclick = () => {
      toast.replaceChildren();
      undo();
    };
    toast.append(button);
  }
  noticeTimer = setTimeout(() => toast.replaceChildren(), undo ? 10000 : 3500);
}
export function connect(ws) {
  workspace = ws;
  if (!ws) {
    dismiss?.(false);
    dialog.close();
    dialog.replaceChildren();
    confirm.close();
    confirm.replaceChildren();
    dirty = locked = false;
    submit = remove = operation = origin = afterSave = null;
    notice('');
  }
}
export function ask(question, detail, yes = 'Discard', danger = true) {
  if (confirm.open) return Promise.resolve(false);
  confirm.innerHTML = `<div class="inner"><h2 id="question">${esc(question)}</h2><p>${esc(detail)}</p><div class="row wrap"><button autofocus type="button" class="btn">Cancel</button><button class="btn ${danger ? 'action-red' : 'primary'}" type="button">${esc(yes)}</button></div></div>`;
  return new Promise((resolve) => {
    dismiss = (value) => {
      dismiss = null;
      confirm.close();
      confirm.replaceChildren();
      resolve(value);
    };
    confirm.oncancel = (e) => {
      e.preventDefault();
      dismiss(false);
    };
    const buttons = confirm.querySelectorAll('button');
    buttons[0].onclick = () => dismiss(false);
    buttons[1].onclick = () => dismiss(true);
    confirm.showModal();
  });
}
export const unsaved = () => !!(dirty || locked || operation);
function focusOrigin() {
  if (origin?.isConnected) origin.focus({ preventScroll: true });
  else if (origin?.dataset?.action) {
    const replacement = [...document.querySelectorAll('#appShell [data-action]')].find(
      (b) =>
        b.dataset.action === origin.dataset.action && b.dataset.id === origin.dataset.id && b.offsetWidth,
    );
    (replacement || $('#title')).focus({ preventScroll: true });
  }
  origin = null;
}
export function close() {
  if (!dialog.open) return;
  dialog.close();
  dialog.replaceChildren();
  dirty = false;
  operation = afterSave = remove = submit = null;
  focusOrigin();
}
export async function canLeave() {
  if (locked) return false;
  if (!unsaved()) return true;
  if (
    !(await ask(
      'Discard unsaved changes?',
      'Your draft is only in this tab. A lost connection may have interrupted confirmation. Recheck the workspace after discarding.',
    ))
  )
    return false;
  if (workspace?.blocked) workspace.discard();
  dirty = false;
  operation = afterSave = null;
  return true;
}
dialog.oncancel = async (e) => {
  e.preventDefault();
  if (await canLeave()) close();
};
dialog.oninput = (e) => {
  if (submit) dirty = true;
  e.target.removeAttribute('aria-invalid');
  e.target.closest('label')?.querySelector('.error')?.remove();
};
window.addEventListener('beforeunload', (e) => {
  if (unsaved()) {
    e.preventDefault();
    e.returnValue = true;
  }
});
for (const modal of [dialog, confirm])
  modal.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && modal === dialog && submit && !locked) {
      e.preventDefault();
      dialog.querySelector('form').requestSubmit();
      return;
    }
    const list = e.target.closest('.quickChoices');
    if (list && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const items = [...list.querySelectorAll('button:enabled')];
      const pos = items.indexOf(e.target) + (e.key === 'ArrowUp' ? -1 : 1);
      const next =
        e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (pos + items.length) % items.length;
      items[next]?.focus();
      return;
    }
    if (e.key !== 'Tab') return;
    const elements = [...modal.querySelectorAll('button,input,textarea,select,summary,a[href]')].filter(
      (el) => el.getClientRects().length && !el.matches(':disabled') && el.tabIndex >= 0,
    );
    const edge = e.shiftKey ? elements[0] : elements.at(-1);
    if (document.activeElement === edge || !elements.includes(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? elements.at(-1) : elements[0])?.focus();
    }
  });
export function show(title, body, { label, onSubmit, onRemove, bind, extra = '', quick = false } = {}) {
  if (!dialog.open) origin = document.activeElement;
  dialog.classList.toggle('quickDialog', quick);
  dirty = false;
  operation = afterSave = null;
  submit = onSubmit;
  remove = onRemove;
  const footer = submit
    ? `<div class="row wrap formfoot">${remove ? btn('remove', 'Delete', '', 'textbtn bad') : btn('close', 'Cancel')}${extra}<button class="btn primary" type="submit">${label}</button></div>`
    : '';
  dialog.innerHTML = `<div class="row dialoghead"><h2 id="heading">${esc(title)}</h2>${btn('close', icon('x'), '', 'close', 'aria-label="Close dialog"')}</div><form class="inner" novalidate><fieldset class="formbody">${body}</fieldset><div role="alert" id="formError" tabindex="-1"></div>${footer}</form>`;
  const form = dialog.querySelector('form');
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!submit || locked || operation) return;
    $('#formError').replaceChildren();
    dialog.querySelectorAll('.error').forEach((el) => el.remove());
    for (const el of form.elements) {
      if (!el.willValidate) continue;
      if (!el.validity.valid || (el.required && !el.value.trim())) {
        showError(new Invalid(el.name, el.validationMessage || 'Enter a non-blank value.'));
        return;
      }
    }
    const data = new FormData(form);
    try {
      await submit(Object.fromEntries(data), data, form);
    } catch (e) {
      showError(e);
    }
  };
  bind?.(form);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (form.querySelector('[autofocus]') || dialog.querySelector('.close')).focus({ preventScroll: true });
}
export function showError(error) {
  if (!dialog.open) return;
  const el = dialog.querySelector('form').elements.namedItem(error.field);
  const msg = $('#formError');
  msg.innerHTML = box('Check your changes', esc(error.message), 'fail');
  if (el?.focus) {
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', 'formError');
    if (el.closest('label')) {
      const hint = document.createElement('span');
      hint.className = 'error';
      hint.textContent = error.message;
      el.closest('label').append(hint);
    }
    el.focus();
  } else msg.focus();
}
function conflictUI(error) {
  const describe = (v) => (typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v ?? '—'));
  $('#formError').innerHTML =
    box('Resolve a conflict', esc(error.message), 'warn') +
    error.fields
      .map(
        ({ key, mine, theirs }, i) => `<fieldset class="conflict"><legend>${esc(key)}</legend>
 <label class="option"><input type="radio" name="pick${i}" value="remote"><span>Shared value<pre>${esc(describe(theirs))}</pre></span></label>
 <label class="option"><input type="radio" name="pick${i}" value="local"><span>My draft<pre>${esc(describe(mine))}</pre></span></label></fieldset>`,
      )
      .join('') +
    (error.fields.length ? btn('resolve', 'Save choices', '', 'btn primary') : btn('retry', 'Retry'));
  $('#formError').focus();
  const button = $('[data-action="resolve"]');
  if (button)
    button.onclick = () => {
      for (const [i, { key, theirs }] of error.fields.entries()) {
        const checked = dialog.querySelector(`[name="pick${i}"]:checked`);
        if (!checked) {
          dialog.querySelector(`[name="pick${i}"]`).focus();
          return;
        }
        operation.choices[key] = { theirs, useMine: checked.value === 'local' };
      }
      retry();
    };
}
export async function retry() {
  if (!workspace || locked) return;
  if (!operation) return workspace.poll();
  const ws = workspace;
  locked = true;
  dialog.querySelector('fieldset').disabled = true;
  dialog.querySelectorAll('.formfoot button').forEach((b) => (b.disabled = true));
  $('#formError').innerHTML = box('Saving changes…', 'Waiting for confirmation.');
  try {
    await ws.save(operation);
    if (workspace !== ws) return;
    const done = afterSave;
    locked = false;
    close();
    done?.();
  } catch (e) {
    if (workspace !== ws) return;
    locked = false;
    if (e instanceof Invalid) {
      operation = null;
      dialog.querySelector('fieldset').disabled = false;
      dialog.querySelectorAll('.formfoot button').forEach((b) => (b.disabled = false));
      showError(e);
    } else if (e instanceof Conflict) conflictUI(e);
    else {
      $('#formError').innerHTML =
        box(
          'Save not confirmed',
          'Your draft is only in this tab. Reconnect and retry before reloading.',
          'fail',
        ) + btn('retry', 'Retry', '', 'btn primary');
      $('#formError').focus();
    }
  }
}
export function commit(kind, base, draft, revision, message, done, undo) {
  if (locked || operation) return;
  operation = change(kind, base, draft, revision);
  afterSave = () => {
    notice(message, undo);
    done?.();
  };
  return retry();
}
export function removeRecord() {
  if (!locked && !operation) return remove?.();
}
export const isLocked = () => locked;
