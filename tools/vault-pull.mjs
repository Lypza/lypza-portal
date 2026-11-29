#!/usr/bin/env node
// Copies finished engagement forms from the private `vault-mirror` bucket into the vault on this Mac.
// The portal is the record; this folder copy is the backup.
//
// Usage:
//   SUPABASE_URL=https://lbwmwvppwnfgzvzjmehg.supabase.co \
//   SUPABASE_SERVICE_ROLE_KEY=<kept on this Mac only> \
//   VAULT_ENGAGEMENTS="$HOME/.../04 | BUSINESS & VENTURES/ventures/consulting/engagements" \
//   node tools/vault-pull.mjs [--dry-run]
//
// Bucket layout: <vault_code>/<folder>/<file>.pdf (+ .json). Each lands at
// $VAULT_ENGAGEMENTS/<vault_code>/<folder>/<file>. A file already there with the same bytes is skipped.
// A local file that differs and was not written by this tool is never overwritten: the remote copy
// is saved beside it as <name>.portal.<ext> and reported.
// Requires Node 18 or later (global fetch). Never commit the service role key.

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, sep } from 'node:path';

const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ROOT = process.env.VAULT_ENGAGEMENTS;
const DRY = process.argv.includes('--dry-run');
const BUCKET = 'vault-mirror';
const STATE = '.vault-pull.json';

if (!URL_ || !KEY || !ROOT) {
  console.error('Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and VAULT_ENGAGEMENTS.');
  process.exit(2);
}

const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` };
const sha = (b) => createHash('sha256').update(b).digest('hex');

async function list(prefix) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const r = await fetch(`${URL_}/storage/v1/object/list/${BUCKET}`, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    if (!r.ok) throw new Error(`list ${prefix || '/'}: HTTP ${r.status}`);
    const page = await r.json();
    for (const e of page) {
      const path = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.id === null) out.push(...(await list(path))); // a folder
      else out.push(path);
    }
    if (page.length < 1000) return out;
  }
}

async function download(path) {
  const r = await fetch(`${URL_}/storage/v1/object/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`, { headers });
  if (!r.ok) throw new Error(`download ${path}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

async function readOr(p) {
  try { return await readFile(p); } catch { return null; }
}

function target(path) {
  const t = normalize(join(ROOT, ...path.split('/')));
  if (!t.startsWith(normalize(ROOT) + sep)) throw new Error(`refused path outside the vault: ${path}`);
  return t;
}

const statePath = join(ROOT, STATE);
const state = JSON.parse((await readOr(statePath))?.toString() || '{}');
const counts = { written: 0, same: 0, kept: 0, failed: 0 };

for (const path of await list('')) {
  try {
    const bytes = await download(path);
    const dest = target(path);
    const local = await readOr(dest);
    const h = sha(bytes);
    if (local && sha(local) === h) { counts.same++; continue; }
    let where = dest;
    if (local && state[path] !== sha(local)) {
      // Edited on this Mac since the last pull, or never ours: keep it, save the portal copy beside it.
      where = dest.replace(/(\.[^./]+)?$/, (ext) => `.portal${ext}`);
      counts.kept++;
      console.log(`kept local edit: ${path} (portal copy saved beside it)`);
    } else {
      counts.written++;
      console.log(`${DRY ? 'would write' : 'wrote'}: ${path}`);
    }
    if (!DRY) {
      await mkdir(dirname(where), { recursive: true });
      await writeFile(where, bytes);
      if (where === dest) state[path] = h;
    }
  } catch (e) {
    counts.failed++;
    console.error(String(e.message || e));
  }
}

if (!DRY) await writeFile(statePath, JSON.stringify(state, null, 2));
console.log(`done: ${counts.written} written, ${counts.same} unchanged, ${counts.kept} kept beside local edits, ${counts.failed} failed`);
process.exit(counts.failed ? 1 : 0);
