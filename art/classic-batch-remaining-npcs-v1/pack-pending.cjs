const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const roster = require('./roster.json');

const art = path.dirname(__dirname);
const earlierBatch = path.join(art, 'classic-batch-story02-v1');
const selected = new Set(process.argv.slice(2));
for (const entry of roster) {
  if (selected.size && !selected.has(entry.id)) continue;
  const directory = path.join(art, entry.folder);
  if (!fs.existsSync(path.join(directory, `${entry.npcId}-original.png`))) continue;
  if (!selected.size && fs.existsSync(path.join(directory, 'asset-checks.json'))) continue;
  const pack = spawnSync(process.execPath, [
    path.join(earlierBatch, 'pack-one.cjs'), directory, entry.npcId, String(entry.targetHeight),
  ], { stdio: 'inherit' });
  const validation = pack.status === 0 && spawnSync(process.execPath, [
    path.join(earlierBatch, 'check-assets.cjs'), path.join(__dirname, 'roster.json'), entry.id,
  ], { stdio: 'inherit' });
  if (!validation || validation.status !== 0) {
    console.error(`Hold ${entry.id} for correction`);
    process.exitCode = 1;
  }
}
