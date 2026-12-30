import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('isolated Postgres allowlist, conditional writes, old-client guard and rollback', async () => {
  const pg = new PGlite();
  const run = (file) => pg.exec(readFileSync('supabase/' + file + '.sql', 'utf8'));
  const admin = '11111111-1111-4111-8111-111111111111';
  try {
    // Provide only the Auth contract referenced by the original SQL.
    await pg.exec(`create role anon; create role authenticated;
 create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$ select current_setting('test.user_id')::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${admin}');`);
    await run('001_shared_workspace');
    await pg.exec(`insert into app_admins values ('${admin}','salman11');`);
    await run('002_workspace_format');
    await pg.exec(`set role authenticated;set test.user_id = '22222222-2222-4222-8222-222222222222';`);
    assert.equal((await pg.query('select * from app_state')).rows.length, 0);
    assert.equal((await pg.query('update app_state set revision=1 returning id')).rows.length, 0);
    await pg.exec(`set test.user_id = '${admin}';`);
    const legacy = `update app_state set payload=payload-'format',revision=revision+1 returning id`;
    assert.equal((await pg.query(legacy)).rows.length, 1);
    const update = `update app_state set payload=payload||'{"format":2}'::jsonb,revision=revision+1 where revision=1 returning id`;
    assert.equal((await pg.query(update)).rows.length, 1);
    assert.equal((await pg.query(update)).rows.length, 0);
    await assert.rejects(pg.query(legacy), /Refresh NexGen Creators/);
    assert.equal((await pg.query('select payload from app_state')).rows[0].payload.format, 2);
    await pg.exec('reset role');
    await run('002_workspace_format.rollback');
    assert.equal((await pg.query(legacy)).rows.length, 1);
  } finally {
    await pg.close();
  }
});
