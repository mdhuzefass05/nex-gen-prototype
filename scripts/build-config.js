const fs = require('node:fs');
const path = require('node:path');

const required = [
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
];
const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length) {
  throw new Error(`Missing Netlify build variables: ${missing.join(', ')}`);
}

const config = {
  url: process.env.SUPABASE_URL.trim(),
  publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY.trim(),
};

const output = `window.NEXGEN_SUPABASE_CONFIG = ${JSON.stringify(config)};\n`;
fs.writeFileSync(path.join(__dirname, '..', 'public', 'supabase-config.js'), output, 'utf8');
console.log('Generated public Supabase client config (publishable values only).');
