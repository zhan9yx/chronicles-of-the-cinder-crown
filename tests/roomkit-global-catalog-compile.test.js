import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compileRoomKit } from '../src/world/architecture/RoomKit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MANIFEST_PATH = path.resolve(__dirname, '../src/content/packs/manifest.json');
const MANIFEST_DIR = path.dirname(MANIFEST_PATH);

function collectRoomKits(root, packMeta, seenRoomKits, seenObjects, found) {
  const stack = [{ value: root, label: 'mod' }];
  while (stack.length > 0) {
    const { value, label } = stack.pop();
    if (!value || typeof value !== 'object') continue;
    if (seenObjects.has(value)) continue;
    seenObjects.add(value);

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        const item = value[i];
        if (item && typeof item === 'object') {
          stack.push({ value: item, label: `${label}[${i}]` });
        }
      }
      continue;
    }

    if (Object.hasOwn(value, 'roomKit') && value.roomKit && typeof value.roomKit === 'object') {
      if (!seenRoomKits.has(value.roomKit)) {
        seenRoomKits.add(value.roomKit);
        const id =
          value.id ||
          value.assetId ||
          value.blueprintId ||
          value.descriptor?.id ||
          label;
        found.push({
          packId: packMeta.packId,
          modulePath: packMeta.modulePath,
          id,
          roomKit: value.roomKit,
        });
      }
    }

    for (const [key, child] of Object.entries(value)) {
      if (key === 'buildVisual' || key === 'roomKit') continue;
      if (child && typeof child === 'object') {
        stack.push({ value: child, label: `${label}.${key}` });
      }
    }
  }
}

test('all roomKit definitions across manifest.json packs compile with at least one valid plan', async () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const packs = Array.isArray(manifest) ? manifest : manifest.packs;
  assert.ok(Array.isArray(packs) && packs.length > 0, 'manifest.json must list packs');

  const seenRoomKits = new Set();
  const seenObjects = new WeakSet();
  const found = [];

  for (const pack of packs) {
    if (!pack?.modulePath) continue;
    const moduleAbs = path.resolve(MANIFEST_DIR, pack.modulePath);
    const mod = await import(pathToFileURL(moduleAbs).href);
    collectRoomKits(mod, pack, seenRoomKits, seenObjects, found);
  }

  assert.ok(found.length > 0, 'expected catalog roomKit entries across manifest packs');

  const failures = [];
  for (const item of found) {
    try {
      const compiled = compileRoomKit(item.roomKit);
      if (!compiled || !Array.isArray(compiled.plans) || compiled.plans.length < 1) {
        failures.push(`${item.packId} | ${item.id}: compiled roomKit has no valid plans`);
      }
    } catch (err) {
      failures.push(`${item.packId} | ${item.id}: ${err?.message || String(err)}`);
    }
  }

  assert.equal(
    failures.length,
    0,
    `Expected 0 failing roomKits out of ${found.length}, got ${failures.length}:\n${failures.join('\n')}`,
  );
});
