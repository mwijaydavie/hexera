import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

// Restores the reference media exactly as listed in assets.json.
// media.prettysites.io is reachable from a normal network; if it is blocked in your
// environment this script reports each failing URL and leaves the stand-in plates in place.
const assets = JSON.parse(await readFile(new URL('./assets.json', import.meta.url), 'utf8'));
let failed = 0;
for (const a of assets) {
  try {
    const r = await fetch(a.url, { redirect: 'follow' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = Buffer.from(await r.arrayBuffer());
    const sha = createHash('sha256').update(data).digest('hex');
    if (a.bytes && (data.length !== a.bytes || sha !== a.sha256)) throw new Error(`checksum mismatch (got ${data.length} bytes ${sha.slice(0, 12)}…)`);
    await mkdir(path.dirname(a.file), { recursive: true });
    await writeFile(a.file, data);
    console.log(`restored ${a.file}`);
  } catch (err) {
    failed++;
    console.error(`could not restore ${a.url}: ${err.message}`);
  }
}
if (failed) {
  console.error(`\n${failed} asset(s) could not be restored from media.prettysites.io.`);
  console.error('The local stand-in plates stay in place; the site still builds and runs.');
  process.exitCode = 1;
} else {
  console.log('all reference assets restored');
}
