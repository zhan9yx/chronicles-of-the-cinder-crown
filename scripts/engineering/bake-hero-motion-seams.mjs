import { createHash } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { buildHeroBody } from '../../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../../src/avatar/hero/HeroOutfits.js';
import {
  applyHeroMotionSeams,
  auditHeroPose,
  bakeHeroMotionSeams,
  fitHeroOutfit,
  occupancyHash,
} from '../../src/avatar/hero/HeroFit.js';
import { HERO_POSES, heroPose } from '../../src/avatar/hero/HeroPose.js';

const OUTPUT = new URL('../../data/characters/hero_motion_seams_v1.json', import.meta.url);
const EXTRA_POSES = [
  ['left_step', { step: -1 }],
  ['right_quarter_step', { step: 0.25 }],
  ['left_quarter_step', { step: -0.25 }],
  ['right_half_step', { step: 0.5 }],
  ['left_half_step', { step: -0.5 }],
  ['right_three_quarter_step', { step: 0.75 }],
  ['left_three_quarter_step', { step: -0.75 }],
  ['half_raise', { raise: 0.5 }],
  ['half_raise_left_half_step', { raise: 0.5, step: -0.5 }],
  ['half_raise_right_half_step', { raise: 0.5, step: 0.5 }],
  ['raise_left_step', { raise: 1, step: -1 }],
  ['raise_right_step', { raise: 1, step: 1 }],
];
const INTERMEDIATE_STEPS = [-0.875, -0.625, -0.375, -0.125, 0.125, 0.375, 0.625, 0.875];
const INTERMEDIATE_POSES = [
  ...INTERMEDIATE_STEPS.map(step => [`step_${step}`, { step }]),
  ...[0.25, 0.75].flatMap(raise => [-0.75, -0.25, 0, 0.25, 0.75]
    .map(step => [`raise_${raise}_step_${step}`, { raise, step }])),
  ['half_raise_left_intermediate_step', { raise: 0.5, step: -0.875 }],
  ['half_raise_right_intermediate_step', { raise: 0.5, step: 0.875 }],
  ['raise_left_three_quarter_step', { raise: 1, step: -0.75 }],
  ['raise_right_three_quarter_step', { raise: 1, step: 0.75 }],
];
const fingerprint = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function summary({ id, passed, bodyIntersections, layerIntersections, clothIntersections, maxPenetrationM, clothClearanceM, drape }) {
  const drapeTravelM = Math.max(0, ...Object.values(drape).map(panel => panel.travelM));
  return { id, passed, bodyIntersections, layerIntersections, clothIntersections, maxPenetrationM, clothClearanceM, drapeTravelM };
}

function serialize(table) {
  const entries = Object.entries(table.outfits).map(([id, outfit]) => {
    const { corrections, ...fingerprints } = outfit;
    const metadata = Object.entries(fingerprints).map(([key, value]) => `      "${key}": ${JSON.stringify(value)}`);
    const correctionsText = Object.entries(corrections).map(([garmentId, records]) =>
      `        "${garmentId}": [\n${records.map(record => '          ' + JSON.stringify(record)).join(',\n')}\n        ]`);
    return `    "${id}": {\n${metadata.join(',\n')},\n      "corrections": {\n${correctionsText.join(',\n')}\n      }\n    }`;
  });
  return `{\n  "schemaVersion": 1,\n  "outfits": {\n${entries.join(',\n')}\n  }\n}\n`;
}

const check = process.argv[2] === '--check';
if (process.argv.length > (check ? 3 : 2)) throw new Error('Usage: node scripts/engineering/bake-hero-motion-seams.mjs [--check]');
const stored = check ? JSON.parse(await readFile(OUTPUT, 'utf8')) : null;
const output = { schemaVersion: 1, outfits: {} };
for (const id of ['lion', 'ranger']) {
  const body = buildHeroBody({ ears: id === 'ranger' ? 'feline' : 'human' });
  const garments = buildHeroOutfit(id, body, { motionSeams: false });
  const poses = [...HERO_POSES.map(pose => [pose, pose]), ...EXTRA_POSES, ...INTERMEDIATE_POSES]
    .map(([id, pose]) => ({ id, matrices: heroPose(body.cage, pose) }));
  const sourceSha256 = fingerprint({ body, garments });
  const poseSha256 = fingerprint(poses);
  let corrected;
  let corrections;
  let before;
  let exact;
  if (check) {
    const entry = stored.schemaVersion === 1 && stored.outfits?.[id];
    if (!entry || entry.sourceSha256 !== sourceSha256 || entry.poseSha256 !== poseSha256) {
      throw new Error(`${id} motion seams are stale; regenerate from current bind geometry and pose witnesses`);
    }
    corrections = entry.corrections;
    corrected = applyHeroMotionSeams(garments, corrections);
  } else {
    ({ garments: corrected, corrections, before, after: exact } = bakeHeroMotionSeams(body, garments, poses));
  }
  const fitted = fitHeroOutfit(body, corrected);
  const finalHash = occupancyHash(fitted.voxels);
  if (check && stored.outfits[id].finalHash !== finalHash) {
    throw new Error(`${id} stored motion seams do not produce the approved bind occupancy`);
  }
  if (check && occupancyHash(fitHeroOutfit(body, buildHeroOutfit(id, body)).voxels) !== finalHash) {
    throw new Error(`${id} default outfit is missing its validated motion seams`);
  }
  exact ??= poses.map(({ id, matrices }) => ({ id, ...auditHeroPose(fitted, matrices, { toleranceM: 0 }) }));
  const standard = poses.map(({ id, matrices }) => ({ id, ...auditHeroPose(fitted, matrices) }));
  const rebindings = Object.values(corrections).flat().filter(record => record[3] !== null).length;
  const trimmed = Object.values(corrections).flat().filter(record => record[3] === null).length;
  console.log(JSON.stringify({
    id,
    rebindings,
    trimmed,
    finalHash,
    bindPassed: fitted.report.passed,
    before: before?.map(summary),
    exact: exact.map(summary),
    standard: standard.map(summary),
  }));
  if (!fitted.report.passed || !exact.every(pose => pose.passed)) {
    throw new Error(`${id} motion seams still have physical contact or insufficient rear clearance`);
  }
  output.outfits[id] = { sourceSha256, poseSha256, finalHash, corrections };
}
if (!check) {
  const pending = new URL(`.hero_motion_seams_v1.${process.pid}.json`, OUTPUT);
  try {
    await writeFile(pending, serialize(output));
    await rename(pending, OUTPUT);
  } finally {
    await rm(pending, { force: true });
  }
}
