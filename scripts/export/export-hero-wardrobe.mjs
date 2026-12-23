#!/usr/bin/env node
// Export the authored inputs, not baked triangle poses. The desktop solver
// recomputes the fit, drape and overlap witnesses before mounting a single mesh.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';
import { buildHeroBody } from '../../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../../src/avatar/hero/HeroOutfits.js';
import { heroPose, HERO_POSES } from '../../src/avatar/hero/HeroPose.js';
import { occupancyHash, fitHeroOutfit } from '../../src/avatar/hero/HeroFit.js';
import { checkHeroOutfit } from '../engineering/check-hero-wearable.mjs';
import { auditSemanticCoverage } from '../engineering/lib/semantic-coverage.mjs';

export function heroBundle(id, body, garments) {
  const result = checkHeroOutfit(garments, { body });
  if (!result.ok) throw new Error(id + ': ' + result.errors.join(', '));
  const { cage } = body;
  const { voxels } = fitHeroOutfit(body, garments);
  const coverage = auditSemanticCoverage(voxels, { entryId: id });
  if (!coverage.ok) throw new Error(coverage.errors.join('\n'));
  const poses = Object.fromEntries(HERO_POSES.map(p => [p, heroPose(cage, p)]));
  const poseAudits = result.poses;
  for (const [name, audit] of Object.entries(poseAudits)) {
    if (audit.maxPenetrationM > 1e-9) throw new Error(id + '/' + name + ': garment penetration');
    delete audit.samples;
  }
  return {
    schemaVersion: 1, id, cage, poses,
    fitInput: { body: body.voxels, garments, raceTraits: body.raceTraits ?? [] },
    fitReference: { cellCount: voxels.length, occupancyHash: occupancyHash(voxels), poseAudits },
    semanticCoverage: coverage,
  };
}

async function main() {
  const { values } = parseArgs({ options: {
    out: { type: 'string' }, help: { type: 'boolean' },
    file: { type: 'string' }, body: { type: 'string' },
  } });
  if (values.help) {
    console.log('node scripts/export/export-hero-wardrobe.mjs [--file garment.json [--body human|feline]] [--out godot/assets/hero_wardrobe]');
    return;
  }
  const dir = values.out ? resolve(values.out) : fileURLToPath(new URL('../../godot/assets/hero_wardrobe/', import.meta.url));
  if (values.body && !values.file) throw new Error('--body requires --file');
  const prepared = [];
  if (values.file) {
    const garment = JSON.parse(await readFile(values.file, 'utf8'));
    if (['lion', 'ranger'].includes(garment?.id?.toLowerCase())) throw new Error('Reserved outfit ID');
    prepared.push(heroBundle(garment.id, buildHeroBody({ ears: values.body ?? 'human' }), [garment]));
  } else for (const id of ['lion', 'ranger']) {
    const body = buildHeroBody({ ears: id === 'ranger' ? 'feline' : 'human' });
    prepared.push(heroBundle(id, body, buildHeroOutfit(id, body)));
  }
  await mkdir(dir, { recursive: true });
  for (const bundle of prepared) {
    const file = join(dir, bundle.id + '.json');
    const temporary = file + '.' + randomUUID() + '.tmp';
    await writeFile(temporary, JSON.stringify(bundle) + '\n', { flag: 'wx' });
    await rename(temporary, file);
    const { cellCount, occupancyHash, poseAudits } = bundle.fitReference;
    console.log(JSON.stringify({ file, cellCount, occupancyHash, poseAudits }));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
