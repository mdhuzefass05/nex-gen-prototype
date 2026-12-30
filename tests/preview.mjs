// Loopback only. Never serve a real config, call a remote API or persist workspace data.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const fixture = JSON.parse(readFileSync(new URL('fixture.json', import.meta.url)));
export function seed() {
  const members = fixture.owners.map((name, i) => ({
    id: 'm' + i,
    name,
    role: 'Studio team',
    phoneRate: 300,
    cameraRate: 800,
    editRate: 501,
    otherRate: 0,
  }));
  const projects = fixture.jobs.map((j) => ({
    id: 'p' + j.id,
    project: j.title,
    client: j.client,
    art: j.art,
    ownerId: 'm' + j.owner,
    stage: j.stage,
    deadline: j.due,
    fee: j.fee,
    paid: j.receipts[0].amount,
    expense: 0,
    notes: j.note,
    shootDate: j.date,
    shootStatus: j.stage === 'Shoot' ? 'Scheduled' : 'Done',
    shoots: [
      {
        id: 's' + j.id,
        date: j.date,
        time: j.time,
        location: j.place,
        status: j.stage === 'Shoot' ? 'Scheduled' : 'Done',
        duration: 90,
        crew: [],
      },
    ],
  }));
  return { projects, members, workLogs: [] };
}
function client() {
  const params = new URLSearchParams(location.search);
  if (params.get('grid') === '8') {
    const grid = document.createElement('div');
    grid.setAttribute('aria-hidden', 'true');
    grid.style.cssText = `
      position: fixed; inset: 0; z-index: 100; pointer-events: none;
      background-image: linear-gradient(#7151ff26 1px, transparent 1px),
                        linear-gradient(90deg, #7151ff26 1px, transparent 1px);
      background-size: var(--unit) var(--unit);`;
    document.body.append(grid);
  }
  let id = params.get('user') || 'Asha Rao';
  let onAuth;
  window.expire = () => onAuth?.('SIGNED_OUT', null);
  window.supabase = {
    createClient() {
      return {
        auth: {
          getSession: async () => ({ data: { session: id === 'login' ? null : { user: { id } } } }),
          setSession: async (session) => {
            id = session.user.id;
            return { data: { session } };
          },
          onAuthStateChange: (cb) => {
            onAuth = cb;
          },
          signOut: async () => {
            window.expire();
            return {};
          },
        },
        from(table) {
          let write, rev;
          async function send() {
            if (table === 'app_admins') return { data: { username: id } };
            if (window.offline) return { error: { message: 'offline' } };
            const response = await fetch(
              '/state',
              write
                ? {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ rev, write }),
                  }
                : {},
            );
            const data = await response.json();
            if (write && window.loseResponse) {
              window.loseResponse = false;
              return { error: { message: 'dropped' } };
            }
            return { data };
          }
          return {
            select() {
              return this;
            },
            eq(key, val) {
              if (key === 'revision') rev = val;
              return this;
            },
            update(value) {
              write = value;
              return this;
            },
            single: send,
            maybeSingle: send,
          };
        },
      };
    },
  };
}
export async function preview(port = 0, html = 'public/index.html') {
  const db = { payload: seed(), revision: 1 };
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const path = req.url.split('?')[0];
    function reply(type, data) {
      res.setHeader('Content-Type', type + '; charset=utf-8');
      res.end(data);
    }
    const json = (data) => reply('application/json', JSON.stringify(data));
    try {
      if (req.method === 'POST') {
        if (req.headers.origin !== 'http://' + req.headers.host) {
          res.writeHead(403);
          return res.end();
        }
        let body = '';
        for await (const part of req) body += part;
        if (path === '/.netlify/functions/admin-login') {
          const { username } = JSON.parse(body);
          if (username !== 'studio') {
            res.statusCode = 401;
            return json({ error: 'Invalid sign-in' });
          }
          const user = { id: username };
          return json({ session: { user }, user });
        }
        if (path === '/state') {
          const { rev, write } = JSON.parse(body);
          if (rev !== db.revision) return json(null);
          Object.assign(db, write);
          return json({ revision: db.revision });
        }
      }
      if (path === '/state') return json(db);
      if (path === '/')
        return reply(
          'text/html',
          readFileSync(html, 'utf8')
            .replace('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', '/mock.js')
            .replace('<title>', '<title>Local preview · '),
        );
      if (path === '/mock.js') return reply('text/javascript', '(' + client.toString() + ')()');
      if (path === '/supabase-config.js')
        return reply(
          'text/javascript',
          "window.NEXGEN_SUPABASE_CONFIG={url:location.origin,publishableKey:'preview'}",
        );
      if (/^\/graphics\/[\w-]+\.webp$/.test(path) || /^\/fonts\/[\w-]+\.woff2$/.test(path)) {
        res.setHeader('Content-Type', path.endsWith('.webp') ? 'image/webp' : 'font/woff2');
        return res.end(readFileSync('public' + path));
      }
      if (/^\/(?:graphics\/)?[\w-]+\.(css|mjs|svg)$/.test(path))
        return reply(
          path.endsWith('svg') ? 'image/svg+xml' : path.endsWith('css') ? 'text/css' : 'text/javascript',
          readFileSync('public' + path),
        );
    } catch {
      res.statusCode = 400;
      return res.end();
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port;
  return { server, db, url };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await preview(Number(process.env.PORT) || 4173);
  console.log('Local preview with fictional records only. Restart to reset.', url);
}
