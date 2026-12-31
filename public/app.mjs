import { database, Workspace } from './sync.mjs';
import { find, filtered, today } from './model.mjs';
import { icon } from './icons.mjs';
import { $, esc, btn, empty, projectRow, setup, shell, renderStatus, navLink } from './ui.mjs';
import { views, newFilters, tasks } from './views.mjs';
import {
  connect,
  show,
  close,
  ask,
  canLeave,
  isLocked,
  removeRecord,
  retry,
  showError,
  notice,
} from './dialog.mjs';
import { projectForm, projectDetails, stageForm, memberForm, workForm, markPaid } from './forms.mjs';
import { dataTools, exportPayroll } from './data.mjs';
import { workflow } from './workflows.mjs';
import { quickStage, quickOwner, quickDate, projectMenu, bulkEdit } from './quick.mjs';

setup();
const cfg = window.NEXGEN_SUPABASE_CONFIG;
const supa =
  cfg?.url &&
  cfg.publishableKey &&
  window.supabase?.createClient(cfg.url, cfg.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
const login = $('#authForm'),
  signIn = login.querySelector('[type="submit"]');
let ws,
  user,
  userId,
  poller,
  session = 0,
  page = 'home',
  filters = newFilters(),
  status = 'Connecting',
  date = today();
function pending(label) {
  signIn.disabled = !!label;
  signIn.innerHTML = label || 'Sign in ' + icon('arrow');
}
function togglePassword(visible) {
  $('#authPassword').type = visible ? 'text' : 'password';
  $('#showPassword').textContent = visible ? 'Hide' : 'Show';
  $('#showPassword').setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
}
$('#showPassword').onclick = () => togglePassword($('#authPassword').type === 'password');
function clearLocal() {
  for (const key of ['studio-flow-projects-v1', 'studio-flow-members-v1', 'studio-flow-work-v1']) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Storage is disabled. */
    }
  }
}
function reset(message = '') {
  session++;
  clearInterval(poller);
  ws?.stop();
  ws = null;
  user = userId = null;
  connect(null);
  filters = newFilters();
  page = 'home';
  $('#appShell').hidden = true;
  for (const el of ['#content', '#date', '#syncSide', '#syncMessage', '.profile', '#mobileProfile', '#title'])
    $(el).replaceChildren();
  login.reset();
  togglePassword(false);
  clearLocal();
  $('#authScreen').hidden = false;
  $('#authError').textContent = message;
  pending();
}
async function signOut() {
  if (!(await ask('Sign out?', 'Close this studio session on this device.', 'Sign out', false))) return;
  reset();
  pending('Signing out…');
  try {
    const { error } = await supa.auth.signOut({ scope: 'local' });
    if (error) throw error;
  } catch {
    $('#authError').textContent =
      'Sign-out could not be confirmed. Reconnect and sign out again before sharing this device.';
  } finally {
    pending();
  }
}
function render() {
  if (!ws?.state) return;
  const content = $('#content'),
    focus = document.activeElement;
  const marker = content.contains(focus)
    ? {
        id: focus.id,
        action: focus.dataset.action,
        key: focus.dataset.id,
        pick: focus.dataset.pick,
        start: focus.selectionStart,
        end: focus.selectionEnd,
      }
    : null;
  content.innerHTML = views[page](ws.state, filters);
  if (marker) {
    const el = marker.id
      ? content.querySelector('#' + marker.id)
      : [...content.querySelectorAll('button, [data-pick]')].find(
          (b) =>
            b.dataset.action === marker.action &&
            b.dataset.id === marker.key &&
            b.dataset.pick === marker.pick,
        );
    el?.focus({ preventScroll: true });
    if (el && marker.start != null) el.setSelectionRange(marker.start, marker.end);
  }
  if ($('#query')) searchResults();
}
function navigate(next, options = {}) {
  close();
  page = next;
  filters = { ...newFilters(), ...options };
  shell(user, page);
  render();
  window.scrollTo(0, 0);
  $('#title').focus({ preventScroll: true });
}
function sync(next) {
  if (status === next && date === today()) return;
  status = next;
  renderStatus(status);
}
async function openSession(identity, expected, generation) {
  if (!identity || generation !== session) return;
  userId = identity.id;
  const { data, error } = await supa
    .from('app_admins')
    .select('username')
    .eq('user_id', identity.id)
    .maybeSingle();
  if (generation !== session) return;
  if (error) throw error;
  if (!data?.username || (expected && data.username !== expected)) {
    await supa.auth.signOut({ scope: 'local' });
    throw Error('Access denied.');
  }
  user = data.username;
  const current = new Workspace(database(supa), render, sync);
  ws = current;
  connect(ws);
  sync('Connecting');
  await current.poll();
  if (generation !== session) return;
  login.reset();
  togglePassword(false);
  $('#authScreen').hidden = true;
  $('#appShell').hidden = false;
  shell(user, page);
  renderStatus(status);
  poller = setInterval(() => {
    if (date !== today()) {
      date = today();
      render();
      renderStatus(status);
    }
    current.poll();
  }, 3000);
}
async function restoreSession() {
  if (!supa) {
    pending();
    signIn.disabled = true;
    $('#authError').textContent = 'Studio connection unavailable. Contact your administrator.';
    return;
  }
  const generation = session;
  supa.auth.onAuthStateChange((event, auth) => {
    if ((event === 'SIGNED_OUT' && userId) || (auth?.user && userId && auth.user.id !== userId))
      reset('Your session ended. Please sign in again.');
  });
  try {
    const { data, error } = await supa.auth.getSession();
    if (error) throw error;
    if (data.session) await openSession(data.session.user, null, generation);
  } catch {
    if (generation === session) reset('Could not open your workspace. Reconnect and sign in again.');
  } finally {
    if (generation === session) pending();
  }
}
login.onsubmit = async (e) => {
  e.preventDefault();
  if (!supa || signIn.disabled) return;
  const username = $('#authUsername').value.trim().toLowerCase(),
    generation = ++session;
  $('#authError').textContent = '';
  pending('Signing in…');
  try {
    const res = await fetch('/.netlify/functions/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: $('#authPassword').value }),
    });
    if (generation !== session) return;
    if (!res.ok) {
      $('#authError').textContent =
        res.status === 401
          ? 'Sign-in failed. Check your username and password.'
          : 'Unable to sign in. Try again shortly.';
      return;
    }
    const result = await res.json();
    if (generation !== session) return;
    const { data, error } = await supa.auth.setSession(result.session);
    if (error) throw error;
    await openSession(data.session.user, username, generation);
  } catch {
    if (generation === session) reset('Could not open the studio. Check your connection and sign in again.');
  } finally {
    if (generation === session) pending();
  }
};
window.addEventListener('online', () => ws?.poll());
window.addEventListener('offline', () => {
  if (ws) sync('Offline');
});
matchMedia('(max-width:760px)').onchange = () => {
  if (ws) renderStatus(status);
};
function searchResults() {
  const list = filtered(ws.state.projects, { term: $('#query').value });
  $('#results').innerHTML =
    list.map((p) => projectRow(p, ws.state.members)).join('') ||
    empty(
      ws.state.projects.length ? 'No matching projects' : 'No projects yet',
      btn('new', 'New project', '', 'textbtn'),
    );
}
function search() {
  show(
    'Find a project',
    '<input id="query" type="text" inputmode="search" placeholder="Project or client" autofocus aria-label="Project or client"><div id="results"></div>',
  );
  $('#query').oninput = searchResults;
  searchResults();
}
function account(more) {
  show(
    more ? 'More' : 'Account',
    `<div><h3>${esc(user)}</h3><small>Studio admin · ${esc(status)}</small></div><div class="sources">
 ${more ? ['people', 'money', 'crew'].map((key) => navLink(key, page)).join('') : ''}
 ${btn('tools', icon('projects') + ' Data tools')}${btn('shortcuts', 'Keyboard shortcuts')}${btn('logout', 'Sign out', '', 'btn bad')}</div>`,
  );
}
function shortcuts() {
  show(
    'Keyboard shortcuts',
    `<div class="stack">
    <p><kbd>/</kbd> Search projects</p><p><kbd>N</kbd> New project</p>
    <p>With a project row focused, press <kbd>S</kbd> for stage, <kbd>O</kbd> for owner or <kbd>D</kbd> for deadline.</p>
    <p><kbd>↑</kbd> <kbd>↓</kbd> Move through choices</p><p><kbd>Enter</kbd> Choose an action</p>
    <p><kbd>Ctrl / ⌘ + Enter</kbd> Submit a form</p><p><kbd>Esc</kbd> Close a dialog</p>
    <p><kbd>?</kbd> Show shortcuts</p></div>`,
    { quick: true },
  );
}
document.addEventListener('keydown', (e) => {
  if (
    !ws?.state ||
    $('#dlg').open ||
    $('#confirm').open ||
    e.repeat ||
    e.isComposing ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.target.closest('input,textarea,select,[contenteditable]')
  )
    return;
  const key = e.key.toLowerCase();
  const row = e.target.closest('.project');
  const action = { s: 'quickStage', o: 'quickOwner', d: 'quickDate' }[key];
  if (key === '/') search();
  else if (key === 'n') projectForm(ws);
  else if (key === '?') shortcuts();
  else if (row && action) row.querySelector(`[data-action="${action}"]`)?.click();
  else return;
  e.preventDefault();
});
$('#content').oninput = (e) => {
  const key = e.target.id;
  if (['term', 'clientTerm'].includes(key)) {
    filters[key] = e.target.value;
    render();
  }
};
$('#content').onchange = (e) => {
  if (filters.selected && (e.target.id === 'pickAll' || e.target.hasAttribute('data-pick'))) {
    const picks = e.target.id === 'pickAll' ? document.querySelectorAll('#content [data-pick]') : [e.target];
    for (const item of picks) {
      if (e.target.checked) filters.selected.add(item.dataset.pick);
      else filters.selected.delete(item.dataset.pick);
    }
    render();
    return;
  }
  const key = e.target.id;
  if (['client', 'owner', 'sort', 'member', 'workDate', 'unpaid'].includes(key)) {
    filters[key] = key === 'unpaid' ? e.target.checked : e.target.value;
    render();
  }
};
document.addEventListener('click', async (e) => {
  const button = e.target.closest('[data-action]');
  if (!button || !ws?.state || isLocked()) return;
  const { action, id, shoot } = button.dataset;
  if (['retry', 'remove', 'resolve', 'backup', 'import', 'export', 'copy', 'payroll'].includes(action)) {
    if (action === 'retry') return retry();
    if (action === 'remove') return removeRecord();
    if (action === 'payroll') exportPayroll(ws.state);
    return;
  }
  if (!(await canLeave()) || !ws) return;
  const { projects, members, workLogs } = ws.state;
  const p = find(projects, id);
  try {
    switch (action) {
      case 'close':
        return close();
      case 'account':
      case 'more':
        return account(action === 'more');
      case 'tools':
        return dataTools(ws, filters);
      case 'logout':
        return signOut();
      case 'search':
        return search();
      case 'shortcuts':
        return shortcuts();
      case 'selectProjects':
        filters.selected = filters.selected ? null : new Set();
        break;
      case 'bulk':
        return bulkEdit(ws, filters.selected);
      case 'byStage':
        return navigate('projects', { stage: id });
      case 'tasks':
        return show('Needs attention', tasks(projects).join(''));
      case 'nav':
        return navigate(id);
      case 'active':
        return navigate('projects', { stage: 'Active' });
      case 'booked':
      case 'collected':
      case 'due':
        return navigate('money', {
          finance: { booked: 'Costs & margins', collected: 'Collected', due: 'Outstanding' }[action],
        });
      case 'owner':
      case 'client':
        return navigate('projects', { [action]: id });
      case 'clear':
        filters = { ...newFilters(), team: filters.team };
        break;
      case 'filters':
        filters.expanded = button.getAttribute('aria-expanded') !== 'true';
        break;
      case 'schedule':
        filters.calendar = id === 'Month';
        break;
      case 'month':
        filters.month = Number(id)
          ? new Date(filters.month.getFullYear(), filters.month.getMonth() + Number(id), 1)
          : new Date();
        break;
      case 'stage':
      case 'team':
      case 'finance':
        filters[action] = id;
        break;
      case 'new':
        return projectForm(ws);
      case 'newOnDay':
        return projectForm(ws, null, $('#dlg [name="date"]').value);
      case 'member':
        return memberForm(ws, find(members, id));
      case 'work':
        return workForm(ws, find(workLogs, id), filters);
      case 'mark':
        return markPaid(ws, find(workLogs, id));
      case 'book':
        return workflow(ws, action, null, id, user);
      default:
        if (!p) {
          close();
          return notice('This project is no longer available.');
        }
        if (action === 'open') return projectDetails(ws, p);
        if (action === 'edit') return projectForm(ws, p);
        if (action === 'projectMenu') return projectMenu(p);
        if (action === 'quickStage') return quickStage(ws, p, user);
        if (action === 'quickOwner') return quickOwner(ws, p);
        if (action === 'quickDate') return quickDate(ws, p);
        if (['advance', 'reopen', 'deliver'].includes(action)) return stageForm(ws, p, action);
        return workflow(ws, action, p, shoot, user);
    }
    render();
  } catch (error) {
    if ($('#dlg').open) showError(error);
    else notice('Could not open that record. Refresh and try again.');
  }
});
restoreSession();
