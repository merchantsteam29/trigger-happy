// node tools/updates-json.mjs: writes updates.json (the Game Library's Updates feed) from the
// in-game update history, UPDATES in js/changelog.js. release.mjs runs it on every release.
// Each big update lists its features (the '## ' headings); updates without headings list their notes.
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { UPDATES } = await import('../js/changelog.js');
const out = UPDATES.slice(0, 8).map((u) => {
  const [y, m, d] = u.v.split('.');
  const heads = u.notes.filter((n) => n.startsWith('## ')).map((n) => n.slice(3));
  return { version: u.v, date: `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`, title: u.name, notes: heads.length ? heads : u.notes.slice(0, 8) };
});
writeFileSync(join(root, 'updates.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`updates.json: ${out.length} updates, newest ${out[0].version} ${out[0].title}`);
