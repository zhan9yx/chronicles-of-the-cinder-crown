import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  checkMirrorParity,
  checkNoParticleProcessMaterial,
  findHygieneIssues,
  stripLineComments,
  syncDataMirrors,
} from '../scripts/engineering/check-repo-ssot-governance.mjs';
import { reconcileDebt } from '../scripts/engineering/check-production-debt.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function readRepo(rel) {
  return fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
}

test('docs/REUSE_AND_SSOT_REGISTRY.md exists, covers canonical SSOT spines, and passes hygiene', () => {
  const doc = readRepo('docs/REUSE_AND_SSOT_REGISTRY.md');
  for (const needle of [
    'armory_v1.json',
    'CombatVfxActors',
    'KinematicCombatAndSpellVfx3D.js',
    'motion_program.v2.json',
    'FamilyVisuals.js',
    'ecology_ai.rs',
    'SeedNpcAgentNode',
    'package-character-data.mjs',
    'Pre-Edit Reuse Checklist',
    'eng:ssot-governance',
  ]) {
    assert.ok(doc.includes(needle), `Registry missing expected reference: ${needle}`);
  }
  const hygiene = findHygieneIssues(doc);
  assert.equal(hygiene.spacedMiddotCount, 0, 'Registry must not contain spaced middots');
  assert.equal(hygiene.emojiCount, 0, 'Registry must not contain Unicode emoji');
});

test('CLAUDE.md and AGENTS.md point to SSOT registry and eng:ssot-governance', () => {
  for (const rel of ['CLAUDE.md', 'AGENTS.md']) {
    const text = readRepo(rel);
    assert.ok(text.includes('docs/REUSE_AND_SSOT_REGISTRY.md'), `${rel} missing registry pointer`);
    assert.ok(text.includes('eng:ssot-governance'), `${rel} missing eng:ssot-governance pointer`);
  }
});

test('package.json registers eng:ssot-governance script', () => {
  const pkg = JSON.parse(readRepo('package.json'));
  assert.equal(
    pkg.scripts['eng:ssot-governance'],
    'node scripts/engineering/check-repo-ssot-governance.mjs'
  );
});

test('check-production-debt.mjs runs cleanly without crashing when CLI flags are omitted', () => {
  const bare = spawnSync(process.execPath, ['scripts/engineering/check-production-debt.mjs'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(bare.status, 0, `Unexpected exit code: ${bare.stderr}`);
  assert.ok(bare.stdout.includes('Usage:'), 'Expected usage text on bare invocation');
  assert.ok(!bare.stderr.includes('ERR_INVALID_ARG_TYPE'), 'Must not crash with ERR_INVALID_ARG_TYPE');

  const jsonMode = spawnSync(process.execPath, ['scripts/engineering/check-production-debt.mjs', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(jsonMode.status, 0);
  const parsed = JSON.parse(jsonMode.stdout);
  assert.equal(parsed.status, 'usage_required');

  const partial = spawnSync(process.execPath, ['scripts/engineering/check-production-debt.mjs', '--scan', 'missing.json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(partial.status, 1);
  assert.ok(partial.stderr.includes('--atoms'));
  assert.equal(typeof reconcileDebt, 'function');
});

test('check-repo-ssot-governance helpers handle comments, hygiene, mirror sync, and ParticleProcessMaterial', () => {
  assert.equal(
    stripLineComments('var x = 1 # ParticleProcessMaterial\n# comment\nvar y = 2', 'gd').includes('ParticleProcessMaterial'),
    false
  );
  assert.equal(
    stripLineComments('const a = 1; // _applyFooBotwClip\n/* HIGH_TIER_VARIANTS */\nconst b = 2;', 'js').includes('HIGH_TIER_VARIANTS'),
    false
  );

  const dirty = findHygieneIssues(`hello \u00b7 world \u{1F525}`);
  assert.equal(dirty.spacedMiddotCount, 1);
  assert.equal(dirty.emojiCount, 1);
  const clean = findHygieneIssues('hello world');
  assert.equal(clean.spacedMiddotCount, 0);
  assert.equal(clean.emojiCount, 0);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ssot-gov-'));
  try {
    fs.mkdirSync(path.join(tmp, 'data/characters'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'godot/data/characters'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'godot/scripts'), { recursive: true });
    const specs = [{ group: 'characters', source: 'data/characters/a.json', target: 'godot/data/characters/a.json' }];
    fs.writeFileSync(path.join(tmp, 'data/characters/a.json'), '{"v":2}\n');
    fs.writeFileSync(path.join(tmp, 'godot/data/characters/a.json'), '{"v":1}\n');

    const before = checkMirrorParity(tmp, specs);
    assert.equal(before.status, 'fail');
    assert.equal(before.drifts.length, 1);

    const synced = syncDataMirrors(tmp, specs);
    assert.equal(synced.synced.length, 1);

    const after = checkMirrorParity(tmp, specs);
    assert.equal(after.status, 'pass');
    assert.equal(after.drifts.length, 0);

    fs.writeFileSync(path.join(tmp, 'godot/scripts/clean.gd'), '# zero ParticleProcessMaterial\nextends Node\n');
    assert.equal(checkNoParticleProcessMaterial(tmp).status, 'pass');

    fs.writeFileSync(path.join(tmp, 'godot/scripts/bad.gd'), 'var p := ParticleProcessMaterial.new()\n');
    const bad = checkNoParticleProcessMaterial(tmp);
    assert.equal(bad.status, 'fail');
    assert.equal(bad.details.hits.length, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('check-repo-ssot-governance CLI emits valid --json report without crashing', () => {
  const res = spawnSync(process.execPath, ['scripts/engineering/check-repo-ssot-governance.mjs', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, `Governance CLI failed unexpectedly: ${res.stderr}`);
  const report = JSON.parse(res.stdout);
  assert.ok(Array.isArray(report.checks) && report.checks.length >= 8);
  assert.ok(report.summary && typeof report.summary.total === 'number');
  assert.ok(report.telemetry && Array.isArray(report.telemetry.monoliths));
});

test('combat-vfx-lab.html, combatVfxLabApp.js, and KinematicCombatAndSpellVfx3D.js pass parity & hygiene', () => {
  const html = readRepo('combat-vfx-lab.html');
  const appJs = readRepo('src/dev/combatVfxLabApp.js');
  const vfxJs = readRepo('src/engine/KinematicCombatAndSpellVfx3D.js');
  const viteCfg = readRepo('vite.config.js');
  const vitePagesCfg = readRepo('vite.pages.config.js');
  const portalHtml = readRepo('preview-portal.html');

  // UI & hygiene mandates
  assert.equal(/monospace/i.test(html), false, 'combat-vfx-lab.html must not use monospace fonts');
  for (const [label, content] of [
    ['combat-vfx-lab.html', html],
    ['src/dev/combatVfxLabApp.js', appJs],
    ['src/engine/KinematicCombatAndSpellVfx3D.js', vfxJs],
  ]) {
    const h = findHygieneIssues(content);
    assert.equal(h.spacedMiddotCount, 0, `${label} contains spaced middots`);
    assert.equal(h.emojiCount, 0, `${label} contains Unicode emoji`);
  }

  // Real WebGL2 lab wiring
  assert.ok(appJs.includes('HeroicMiniatureSculptor3D'));
  assert.ok(appJs.includes('WeaponSlashRibbon3D'));
  assert.ok(appJs.includes('PooledSpellVfxDirector3D'));
  assert.ok(appJs.includes('ACESFilmicToneMapping'));
  assert.ok(appJs.includes('__COMBAT_VFX_LAB_READY__'));
  assert.ok(appJs.includes('setScissorTest'));

  // Dual-layer cel-stepped slash shader + hitspark + hit-flash + water/earth families
  assert.ok(vfxJs.includes('uIsInkPass'));
  assert.ok(vfxJs.includes('slashFbm2'));
  assert.ok(vfxJs.includes('spawnHitspark'));
  assert.ok(vfxJs.includes('triggerHitFlash'));
  assert.ok(vfxJs.includes('_spawnWaterFamily'));
  assert.ok(vfxJs.includes('_spawnEarthFamily'));
  assert.ok(vfxJs.includes('NINE_CANONICAL_SPELL_SCHOOLS'));
  assert.ok(vfxJs.includes('SEVEN_CANONICAL_MELEE_STYLES'));

  for (const school of ['fire', 'frost', 'lightning', 'water', 'arcane', 'earth', 'nature', 'shadow', 'holy']) {
    assert.ok(appJs.includes(`id: '${school}'`), `combatVfxLabApp.js missing spell preset ${school}`);
  }
  for (const style of ['1h_sword', '2h_greatsword', '2h_hammer', 'polearm', 'dual_blades', 'sword_shield_parry', 'bow']) {
    assert.ok(appJs.includes(`id: '${style}'`), `combatVfxLabApp.js missing melee preset ${style}`);
    assert.ok(
      new RegExp(`(?:'${style}'|\\b${style})\\s*:`).test(vfxJs),
      `KinematicCombatAndSpellVfx3D.js missing slash preset ${style}`
    );
  }

  // Upgraded 7-style melee pooled geometries, ribbon overrides, and choreographer suppression
  for (const token of [
    'taperedLanceCone',
    'supersonicCollarRing',
    'curvedHexBuckler',
    'polygonalCraterFissure',
    'spawnPolearmThrust',
    'spawnParryBuckler',
    'spawnHammerCrater',
    'suppressDefaultSlash',
    'dualCross',
    'doubleBand',
  ]) {
    assert.ok(vfxJs.includes(token), `KinematicCombatAndSpellVfx3D.js missing melee VFX token: ${token}`);
  }
  for (const helper of ['spawnPolearmThrust', 'spawnParryBuckler', 'spawnHammerCrater', 'suppressDefaultSlash']) {
    assert.ok(appJs.includes(helper), `combatVfxLabApp.js missing melee VFX helper call: ${helper}`);
  }

  // Entry wiring
  assert.ok(viteCfg.includes('combat-vfx-lab.html'));
  assert.ok(vitePagesCfg.includes('combat-vfx-lab.html'));
  assert.ok(portalHtml.includes('combat-vfx-lab.html'));
});
