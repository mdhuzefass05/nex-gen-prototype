import { createClient } from '@supabase/supabase-js';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default async function adminLogin(request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host.toLowerCase() !== new URL(request.url).host.toLowerCase()) {
        return json({ error: 'Request rejected.' }, 403);
      }
    } catch {
      return json({ error: 'Request rejected.' }, 403);
    }
  }

  let input;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 4096) return json({ error: 'Request too large.' }, 413);
    input = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid sign-in request.' }, 400);
  }

  const username = String(input.username || '').trim().toLowerCase();
  const password = String(input.password || '');
  const email = username === 'salman11'
    ? process.env.SUPABASE_ADMIN1_EMAIL
    : username === 'huzefa05'
      ? process.env.SUPABASE_ADMIN2_EMAIL
      : '';
  if (!email || !password) return json({ error: 'Username or password is incorrect.' }, 401);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return json({ error: 'Supabase is not configured on the server.' }, 503);

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  console.log('Username:', username);
  console.log('Email:', email);
  console.log('SUPABASE_URL:', url);
  console.log('Has Publishable Key:', Boolean(key));
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  console.log('Supabase Error:', error);
  console.log('User authenticated:', Boolean(data?.user));
  console.log('Session created:', Boolean(data?.session));
  if (error || !data.session || !data.user) {
    return json({ error: 'Username or password is incorrect.' }, 401);
  }
  return json({ session: data.session, user: { id: data.user.id } });
}
