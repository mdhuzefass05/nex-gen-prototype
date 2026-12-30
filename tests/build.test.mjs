import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
test('Netlify configuration generator writes only the public settings in an isolated directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nexgen-build-'));
  try {
    mkdirSync(join(dir, 'public'));
    mkdirSync(join(dir, 'scripts'));
    copyFileSync('scripts/build-config.js', join(dir, 'scripts', 'build-config.js'));
    copyFileSync('package.json', join(dir, 'package.json'));
    const env = {
      ...process.env,
      SUPABASE_URL: 'https://example.invalid',
      SUPABASE_PUBLISHABLE_KEY: 'test-only',
    };
    const args = env.npm_execpath ? [env.npm_execpath, 'run', 'build'] : ['scripts/build-config.js'];
    execFileSync(process.execPath, args, { cwd: dir, env, stdio: 'pipe' });
    assert.equal(
      readFileSync(join(dir, 'public/supabase-config.js'), 'utf8').trim(),
      'window.NEXGEN_SUPABASE_CONFIG = {"url":"https://example.invalid","publishableKey":"test-only"};',
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
