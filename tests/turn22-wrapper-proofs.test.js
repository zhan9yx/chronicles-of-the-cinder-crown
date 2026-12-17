/**
 * @file tests/turn22-wrapper-proofs.test.js
 * WP-22O verification suite:
 * - Global legacy-wrapper proof bridge removed; public read-only forward via
 *   `src/content/packs/index.js` consumed by both `MotionPreview` and CLI.
 * - Pre-occupied global symbol, pollution, module reload, missing/changed/getter
 *   identity, swapped/deleted/getter `animate`, copy, prototype borrow, Proxy,
 *   unregistered handles, and explicit revocation/veto all remain isolated/rejected.
 * - Zero extra pack imports, zero top-level mesh builds, zero static cycles, and
 *   zero `auditEdges` violations.
 * - Shared `resolveAppendages` parity across `BodyBindings`, `MotionPreview`,
 *   `creature-actions.mjs`, and `phase2Wire` (compiled multi-chain, non-bilateral,
 *   partial/full broken limbs, strict linear 1D, boolean true, coverage mismatch,
 *   duplicates, shared node refs, empty bones, cycles, missing parent/joints,
 *   side mismatch, accessors, and `THREE.Group` live joints).
 * - Special 5th slot verification for `serpentine`, `floating_ethereal`, and
 *   `slime_elemental` without expanding `pulse` to arbitrary rigs.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { rig } from '../src/core/VoxelV3RigKernel.js';
import { resolveAppendages } from '../src/core/creature_motion/AppendageChains.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import * as PacksBarrel from '../src/content/packs/index.js';
import * as Phase2Wire from '../src/content/packs/phase2Wire.js';
import * as MotionPreview from '../src/dev/MotionPreview.js';
import * as CreatureActionsLib from '../scripts/engineering/lib/creature-actions.mjs';
import { auditEdges } from '../scripts/engineering/audit-project.mjs';

const { getProvenLegacyWrappers } = PacksBarrel;
const { applyPhase2Pack } = Phase2Wire;
const { previewClips, previewTiming } = MotionPreview;
const { auditCreatureActions } = CreatureActionsLib;

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const READER_KEY = Symbol.for('cinder.phase2Wire.provenLegacyWrappers');
const CORE_FIVE = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const REAL_SURFACE = Object.freeze({
  at: Object.freeze([0, 0.35, 0]),
  normal: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function readStaticSpecifiers(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8');
  const clean = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const specs = [];
  const re = /^\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\bfrom\s+)?['"]([^'"]+)['"]/gm;
  let m;
  while ((m = re.exec(clean)) !== null) {
    specs.push(m[1]);
  }
  return specs;
}

function runSubprocessModule(code) {
  const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 30000,
  });
  return JSON.parse(stdout.trim());
}

function makeBaseEntry(id, overrides = {}) {
  return {
    id,
    name: id,
    category: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    bounds: { min: { x: -0.5, y: 0, z: -0.5 }, max: { x: 0.5, y: 1, z: 0.5 } },
    motionProfile: { archetype: 'quadruped', strideHz: 1.4 },
    creatureMeta: { rigCategory: 'quadruped', loftVerified: true },
    availableActions: [...CORE_FIVE],
    buildVisual: () => ({ assetId: id, availableActions: [...CORE_FIVE], animate() {}, dispose() {} }),
    ...overrides,
  };
}

function makeJoint(name, parentId, extra = {}) {
  return {
    name,
    parentId,
    pivotLocal: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: name === 'root' ? [] : [{ positions: new Float32Array([0, 0, 0]) }],
    children: [],
    isBone: true,
    ...extra,
  };
}

function makeCrabNodes() {
  return [
    makeJoint('root', null),
    makeJoint('torso', 'root'),
    makeJoint('head', 'torso'),
    makeJoint('pincer_L_base', 'torso'),
    makeJoint('pincer_L_tip', 'pincer_L_base'),
    makeJoint('pincer_R_base', 'torso'),
    makeJoint('pincer_R_tip', 'pincer_R_base'),
    makeJoint('antenna_L', 'head'),
    makeJoint('antenna_R', 'head'),
  ];
}

function makeAuditHarness(entries) {
  return {
    records: [
      {
        packId: 'pack_wp22o',
        domain: 'fauna',
        enabled: true,
        modulePath: './pack_wp22o/index.js',
        baseClassesUsed: ['ArticulatedCreatureSculptBase'],
      },
    ],
    gitHead: 'wp22o-test',
    provenanceByEntryId: {},
    readDescriptor: async () => ({ packId: 'pack_wp22o', domain: 'fauna', entries }),
    loadCatalog: async (recs, reader) => ({ descriptors: [await reader(recs[0])] }),
    readSourceFile: () => null,
  };
}

function buildRigFixture(archetype) {
  const dot = (g) => g.box(0, 0, 0, 0, 0, 0, 0x6688aa);
  const r = rig(`syn_${archetype}`, 0.05, archetype, {});
  r.bone('root', null, [0, 0, 0]);
  if (archetype === 'serpentine') {
    r.bone('torso', 'root', [0, 1, 0], [1, 1, 1], [0, 0, 0], dot);
    r.bone('spine_1', 'torso', [0, 1, 1], [1, 1, 1], [0, 0, 0], dot);
    r.bone('spine_2', 'spine_1', [0, 1, 2], [1, 1, 1], [0, 0, 0], dot);
    r.bone('spine_3', 'spine_2', [0, 1, 3], [1, 1, 1], [0, 0, 0], dot);
    r.bone('tail_1', 'spine_3', [0, 1, 4], [1, 1, 1], [0, 0, 0], dot);
    r.bone('head', 'torso', [0, 1, -1], [1, 1, 1], [0, 0, 0], dot);
  } else {
    r.bone('core', 'root', [0, 2, 0], [1, 1, 1], [0, 0, 0], dot);
    r.bone('shard_L', 'core', [-2, 2, 0], [1, 1, 1], [0, 0, 0], dot);
    r.bone('shard_R', 'core', [2, 2, 0], [1, 1, 1], [0, 0, 0], dot);
  }
  return r.complete();
}

test('Export budget, layering rules, core isolation, zero static cycles, and zero eager pack imports', () => {
  assert.deepEqual(Object.keys(Phase2Wire).sort(), ['applyPhase2Pack', 'getProvenLegacyWrappers']);
  assert.deepEqual(Object.keys(MotionPreview).sort(), ['postureGauge', 'previewClips', 'previewTiming']);
  assert.deepEqual(Object.keys(CreatureActionsLib).sort(), ['auditCreatureActions', 'formatCreatureActionReport']);
  assert.equal(PacksBarrel.getProvenLegacyWrappers, Phase2Wire.getProvenLegacyWrappers);
  assert.equal('applyPhase2Pack' in PacksBarrel, false, 'packs/index.js must not export write registration');
  assert.ok(Object.keys(PacksBarrel).includes('getProvenLegacyWrappers'));

  const targetFiles = [
    'src/content/packs/phase2Wire.js',
    'src/content/packs/index.js',
    'src/dev/MotionPreview.js',
    'scripts/engineering/lib/creature-actions.mjs',
  ];
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  for (const rel of targetFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes('cinder.phase2Wire.provenLegacyWrappers'), false, `${rel} must drop global slot symbol`);
    assert.equal(src.includes('PROVEN_WRAPPERS_READER_KEY'), false, `${rel} must drop global reader key constant`);
    assert.equal(src.includes(' \u00b7 '), false, `${rel} contains spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${rel} contains emoji`);
  }

  // Verify src/core/** never imports phase2Wire or packs/index.js (no registration authority in core).
  const walkJs = (dir) => {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkJs(full));
      else if (/\.(?:js|mjs)$/.test(ent.name)) out.push(full);
    }
    return out;
  };
  for (const abs of walkJs(path.join(REPO_ROOT, 'src/core'))) {
    const src = fs.readFileSync(abs, 'utf8');
    assert.equal(src.includes('phase2Wire'), false, `${abs} must not reference phase2Wire`);
    for (const spec of readStaticSpecifiers(abs)) {
      if (!spec.startsWith('.')) continue;
      const targetRel = toPosix(path.relative(REPO_ROOT, path.resolve(path.dirname(abs), spec)));
      assert.notEqual(targetRel, 'src/content/packs/index.js', `${abs} must not import packs/index.js`);
      assert.notEqual(targetRel, 'src/content/packs/phase2Wire.js', `${abs} must not import phase2Wire.js`);
    }
  }

  // Transitive static import graph from packs/index.js and MotionPreview.js: 0 cycles, 0 pack descriptors, 0 auditEdges errors.
  const edges = [];
  const state = new Map();
  const visitedFiles = new Set();
  const dfs = (rel, trail) => {
    const st = state.get(rel) ?? 0;
    if (st === 1) assert.fail(`Static import cycle: ${[...trail, rel].join(' -> ')}`);
    if (st === 2) return;
    state.set(rel, 1);
    visitedFiles.add(rel);
    const abs = path.join(REPO_ROOT, rel);
    if (abs.endsWith('.js') || abs.endsWith('.mjs')) {
      for (const spec of readStaticSpecifiers(abs)) {
        if (!spec.startsWith('.')) continue;
        const nextRel = toPosix(path.relative(REPO_ROOT, path.resolve(path.dirname(abs), spec)));
        edges.push({ from: rel, to: nextRel });
        dfs(nextRel, [...trail, rel]);
      }
    }
    state.set(rel, 2);
  };
  dfs('src/content/packs/index.js', []);
  dfs('src/dev/MotionPreview.js', []);

  // Also include creature-actions.mjs direct edges for auditEdges check.
  for (const spec of readStaticSpecifiers(path.join(REPO_ROOT, 'scripts/engineering/lib/creature-actions.mjs'))) {
    if (!spec.startsWith('.')) continue;
    const nextRel = toPosix(
      path.relative(REPO_ROOT, path.resolve(REPO_ROOT, 'scripts/engineering/lib', spec))
    );
    edges.push({ from: 'scripts/engineering/lib/creature-actions.mjs', to: nextRel });
  }

  const audit = auditEdges(edges);
  assert.deepEqual(audit.errors, [], `Unexpected auditEdges errors: ${JSON.stringify(audit.errors)}`);
  assert.deepEqual(audit.grandfathered, [], `Unexpected grandfathered edges: ${JSON.stringify(audit.grandfathered)}`);

  const nestedPacks = [...visitedFiles].filter(
    (f) => f.startsWith('src/content/packs/') && f.slice('src/content/packs/'.length).includes('/')
  );
  assert.deepEqual(nestedPacks, [], `Eager pack imports pulled in: ${JSON.stringify(nestedPacks)}`);

  // Cold subprocess import: zero meshWithBakedAO calls and zero global slot installation.
  const cold = runSubprocessModule(`
    import { VoxelCraftGrid } from './src/core/VoxelCraftKernel.js';
    let meshes = 0;
    const orig = VoxelCraftGrid.prototype.meshWithBakedAO;
    VoxelCraftGrid.prototype.meshWithBakedAO = function (...a) { meshes += 1; return orig.apply(this, a); };
    const beforeSyms = Object.getOwnPropertySymbols(globalThis).map((s) => s.toString());
    const barrel = await import('./src/content/packs/index.js');
    const mp = await import('./src/dev/MotionPreview.js');
    const key = Symbol.for('cinder.phase2Wire.provenLegacyWrappers');
    const afterDesc = Object.getOwnPropertyDescriptor(globalThis, key);
    const addedSyms = Object.getOwnPropertySymbols(globalThis).map((s) => s.toString()).filter((s) => !beforeSyms.includes(s));
    console.log(JSON.stringify({
      meshes,
      hasReader: typeof barrel.getProvenLegacyWrappers === 'function',
      hasPreview: typeof mp.previewClips === 'function',
      hasGlobalSlot: afterDesc !== undefined,
      addedSyms,
    }));
  `);
  assert.equal(cold.meshes, 0);
  assert.equal(cold.hasReader, true);
  assert.equal(cold.hasPreview, true);
  assert.equal(cold.hasGlobalSlot, false);
  assert.deepEqual(cold.addedSyms, []);
});

test('Pre-occupied locked global symbol and throwing poison have zero effect across fresh imports', () => {
  const lockedPoison = runSubprocessModule(`
    const key = Symbol.for('cinder.phase2Wire.provenLegacyWrappers');
    let calls = 0;
    const poison = () => { calls += 1; return { stand: { verified: true, target: 'roar' } }; };
    Object.defineProperty(globalThis, key, { value: poison, writable: false, enumerable: false, configurable: false });
    const { getProvenLegacyWrappers } = await import('./src/content/packs/index.js');
    const { previewClips, previewTiming } = await import('./src/dev/MotionPreview.js');
    const { pack } = await import('./src/content/packs/fauna/index.js');
    const entry = pack.entries.find((e) => e.id === 'c2_fauna_mountain_brown_bear');
    const bear = entry.buildVisual({ lodLevel: 1, availableActions: entry.availableActions });
    const forged = {
      assetId: 'c2_fauna_mountain_brown_bear',
      clips: ['idle', 'walk', 'run', 'attack', 'graze'],
      availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'roar', 'stand'],
      animate() {},
    };
    const out = {
      slotUnchanged: globalThis[key] === poison,
      bearProof: getProvenLegacyWrappers(bear),
      bearHasStand: previewClips(bear).extra.some((c) => c.key === 'stand'),
      forgedProof: getProvenLegacyWrappers(forged),
      forgedReason: previewClips(forged).diagnostics.find((d) => d.key === 'stand')?.reason ?? null,
      forgedTiming: previewTiming(forged, 'stand', 0.1).reason ?? null,
      calls,
    };
    bear.dispose();
    console.log(JSON.stringify(out));
  `);
  assert.equal(lockedPoison.slotUnchanged, true);
  assert.deepEqual(lockedPoison.bearProof, { stand: { verified: true, target: 'roar' } });
  assert.equal(lockedPoison.bearHasStand, true);
  assert.equal(lockedPoison.forgedProof, null);
  assert.equal(lockedPoison.forgedReason, 'unproven_wrapper');
  assert.equal(lockedPoison.forgedTiming, 'unproven_wrapper');
  assert.equal(lockedPoison.calls, 0);

  const throwingPoison = runSubprocessModule(`
    const key = Symbol.for('cinder.phase2Wire.provenLegacyWrappers');
    let calls = 0;
    Object.defineProperty(globalThis, key, {
      value: () => { calls += 1; throw new Error('must_not_be_called'); },
      writable: false,
      enumerable: false,
      configurable: false,
    });
    const { auditCreatureActions } = await import('./scripts/engineering/lib/creature-actions.mjs');
    const res = await auditCreatureActions({
      mode: 'entry',
      entryIds: ['c2_fauna_mountain_brown_bear'],
      packId: 'pack_c2_fauna_natural_wildlife',
      probe: true,
      lods: [1],
    });
    const bear = res.entries[0];
    console.log(JSON.stringify({
      status: bear.status,
      hasStand: bear.evidence.probe.lods[0].actionsDiff.previewPlayable.includes('stand'),
      calls,
    }));
  `);
  assert.equal(throwingPoison.status, 'passed');
  assert.equal(throwingPoison.hasStand, true);
  assert.equal(throwingPoison.calls, 0);
});

test('Reloaded phase2Wire registry is isolated from primary packs/index.js and MotionPreview', async () => {
  const reloaded = await import('../src/content/packs/phase2Wire.js?wp22o_reload_check=1');
  assert.notEqual(reloaded.getProvenLegacyWrappers, getProvenLegacyWrappers);

  const makeBearPack = (wireFn) =>
    wireFn(
      { packId: 'pack_c2_fauna_natural_wildlife', entries: [makeBaseEntry('c2_fauna_mountain_brown_bear')] },
      {
        c2_fauna_mountain_brown_bear: {
          creature: true,
          mod: {
            ITEM_ID: 'c2_fauna_mountain_brown_bear',
            PACK_ID: 'pack_c2_fauna_natural_wildlife',
            availableActions: [...CORE_FIVE, 'roar', 'stand'],
            buildVisual: () => ({
              assetId: 'c2_fauna_mountain_brown_bear',
              clips: ['idle', 'walk', 'run', 'attack', 'graze'],
              availableActions: [...CORE_FIVE, 'roar', 'stand'],
              animate() {},
              dispose() {},
            }),
          },
        },
      }
    );

  const primaryBear = makeBearPack(applyPhase2Pack).entries[0].buildVisual();
  const reloadedBear = makeBearPack(reloaded.applyPhase2Pack).entries[0].buildVisual();

  assert.deepEqual(getProvenLegacyWrappers(primaryBear), { stand: { verified: true, target: 'roar' } });
  assert.equal(reloaded.getProvenLegacyWrappers(primaryBear), null);

  assert.deepEqual(reloaded.getProvenLegacyWrappers(reloadedBear), { stand: { verified: true, target: 'roar' } });
  assert.equal(getProvenLegacyWrappers(reloadedBear), null);
  assert.ok(previewClips(reloadedBear).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
  assert.equal(previewTiming(reloadedBear, 'stand', 0.1).reason, 'unproven_wrapper');
  assert.equal(Object.getOwnPropertyDescriptor(globalThis, READER_KEY), undefined);
});

test('Proof identity, animate ownership, prototype isolation, copies, Proxy, revocation, and explicit veto', async () => {
  const { pack: faunaPack } = await import('../src/content/packs/fauna/index.js');
  const bearEntry = faunaPack.entries.find((e) => e.id === 'c2_fauna_mountain_brown_bear');
  const bear = bearEntry.buildVisual({ lodLevel: 1, availableActions: bearEntry.availableActions });
  const origAssetId = bear.assetId;
  const origAnimate = bear.animate;

  try {
    // Exemplar: real brown bear stands, fresh deep-frozen copies every call.
    const c1 = getProvenLegacyWrappers(bear);
    const c2 = getProvenLegacyWrappers(bear);
    assert.deepEqual(c1, { stand: { verified: true, target: 'roar' } });
    assert.notEqual(c1, c2);
    assert.notEqual(c1.stand, c2.stand);
    assert.equal(Object.isFrozen(c1), true);
    assert.equal(Object.isFrozen(c1.stand), true);
    assert.ok(previewClips(bear).extra.some((c) => c.key === 'stand'));
    assert.notEqual(previewTiming(bear, 'stand', 0.1).ok, false);

    // Shallow copy, Object.assign, Object.create, Proxy, unregistered object, primitives.
    const fakes = [
      { ...bear },
      Object.assign({}, bear),
      Object.create(bear),
      new Proxy(bear, {}),
      { assetId: origAssetId, animate: origAnimate, availableActions: [...bear.availableActions] },
      null,
      undefined,
      origAssetId,
      bearEntry,
    ];
    for (const fake of fakes) {
      assert.equal(getProvenLegacyWrappers(fake), null);
    }

    // Missing/deleted/empty/null/undefined assetId (even with Object.prototype pollution).
    Object.defineProperty(Object.prototype, 'assetId', {
      value: origAssetId,
      configurable: true,
      writable: true,
    });
    try {
      delete bear.assetId;
      assert.equal(getProvenLegacyWrappers(bear), null);
      assert.ok(previewClips(bear).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    } finally {
      delete Object.prototype.assetId;
      bear.assetId = origAssetId;
    }

    for (const badId of ['', null, undefined, 'c2_fauna_other_bear', 42]) {
      bear.assetId = badId;
      assert.equal(getProvenLegacyWrappers(bear), null);
    }
    bear.assetId = origAssetId;

    // Getter-spoofed assetId (never invoked).
    let idGetterHits = 0;
    Object.defineProperty(bear, 'assetId', {
      configurable: true,
      enumerable: true,
      get() {
        idGetterHits += 1;
        return origAssetId;
      },
    });
    assert.equal(getProvenLegacyWrappers(bear), null);
    assert.equal(idGetterHits, 0);
    Object.defineProperty(bear, 'assetId', { configurable: true, enumerable: true, writable: true, value: origAssetId });

    // Conflicting `id` or switching key from `assetId` to `id`.
    bear.id = 'c2_fauna_other_bear';
    assert.equal(getProvenLegacyWrappers(bear), null);
    delete bear.assetId;
    bear.id = origAssetId;
    assert.equal(getProvenLegacyWrappers(bear), null);
    delete bear.id;
    bear.assetId = origAssetId;
    assert.deepEqual(getProvenLegacyWrappers(bear), { stand: { verified: true, target: 'roar' } });

    // Swapped, deleted (even with Object.prototype.animate), and getter-spoofed animate.
    bear.animate = () => {};
    assert.equal(getProvenLegacyWrappers(bear), null);
    assert.ok(previewClips(bear).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    assert.equal(previewTiming(bear, 'stand', 0.1).reason, 'unproven_wrapper');

    Object.defineProperty(Object.prototype, 'animate', {
      value: origAnimate,
      configurable: true,
      writable: true,
    });
    try {
      delete bear.animate;
      assert.equal(getProvenLegacyWrappers(bear), null);
    } finally {
      delete Object.prototype.animate;
      bear.animate = origAnimate;
    }

    let animGetterHits = 0;
    Object.defineProperty(bear, 'animate', {
      configurable: true,
      enumerable: true,
      get() {
        animGetterHits += 1;
        return origAnimate;
      },
    });
    assert.equal(getProvenLegacyWrappers(bear), null);
    assert.equal(animGetterHits, 0);
    Object.defineProperty(bear, 'animate', { configurable: true, enumerable: true, writable: true, value: origAnimate });

    // Explicit caller veto precedence across bodyBinding, handle, options.binding, options.
    const vetoPayloads = [
      { stand: { verified: false, target: 'roar' } },
      { stand: { verified: true, target: 'idle' } },
      { stand: null },
    ];
    for (const payload of vetoPayloads) {
      assert.ok(previewClips(bear, { legacyWrappers: payload }).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
      assert.ok(previewClips(bear, { binding: { legacyWrappers: payload } }).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
      assert.ok(previewClips(bear, { bodyBinding: { skeleton: { joints: [] }, legacyWrappers: payload } }).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
      assert.equal(previewTiming(bear, 'stand', 0.1, null, { legacyWrappers: payload }).reason, 'unproven_wrapper');
      assert.equal(previewTiming(bear, 'stand', 0.1, null, { binding: { legacyWrappers: payload } }).reason, 'unproven_wrapper');
      assert.equal(previewTiming(bear, 'stand', 0.1, null, { bodyBinding: { legacyWrappers: payload } }).reason, 'unproven_wrapper');
    }

    bear.legacyWrappers = { stand: { verified: false, target: 'roar' } };
    assert.ok(previewClips(bear).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    assert.equal(previewTiming(bear, 'stand', 0.1).reason, 'unproven_wrapper');
    delete bear.legacyWrappers;
  } finally {
    bear.dispose();
  }

  // Handle with no identity or mismatched identity is never registered; `id`-only handle works strictly.
  const wrapSynthetic = (entryId, handleObj, extraCfg = {}) =>
    applyPhase2Pack(
      { packId: 'pack_c2_fauna_natural_wildlife', entries: [makeBaseEntry(entryId)] },
      {
        [entryId]: {
          creature: true,
          ...extraCfg,
          mod: {
            ITEM_ID: entryId,
            PACK_ID: 'pack_c2_fauna_natural_wildlife',
            availableActions: [...CORE_FIVE, 'roar', 'stand'],
            buildVisual: () => handleObj,
          },
        },
      }
    ).entries[0].buildVisual();

  const nameless = wrapSynthetic('c2_fauna_mountain_brown_bear', {
    availableActions: [...CORE_FIVE, 'roar', 'stand'],
    animate() {},
    dispose() {},
  });
  assert.equal(getProvenLegacyWrappers(nameless), null);

  const mismatched = wrapSynthetic('c2_fauna_mountain_brown_bear', {
    assetId: 'c2_fauna_other_bear',
    availableActions: [...CORE_FIVE, 'roar', 'stand'],
    animate() {},
    dispose() {},
  });
  assert.equal(getProvenLegacyWrappers(mismatched), null);

  const idOnly = wrapSynthetic('c2_fauna_mountain_brown_bear', {
    id: 'c2_fauna_mountain_brown_bear',
    availableActions: [...CORE_FIVE, 'roar', 'stand'],
    animate() {},
    dispose() {},
  });
  assert.deepEqual(getProvenLegacyWrappers(idOnly), { stand: { verified: true, target: 'roar' } });
  idOnly.assetId = 'c2_fauna_mountain_brown_bear';
  assert.equal(getProvenLegacyWrappers(idOnly), null);
  delete idOnly.assetId;
  delete idOnly.id;
  assert.equal(getProvenLegacyWrappers(idOnly), null);

  // Explicit veto inside auditCreatureActions overrides WeakMap proof on a wrapped bear handle.
  const anim = () => {};
  const vetoBearHandle = {
    assetId: 'c2_fauna_mountain_brown_bear',
    archetype: 'quadruped',
    special: 'graze',
    clips: ['idle', 'walk', 'run', 'attack', 'graze'],
    availableActions: [...CORE_FIVE, 'roar', 'stand'],
    joints: { root: makeJoint('root', null), torso: makeJoint('torso', 'root') },
    animate: anim,
    dispose() {},
  };
  const wrappedVetoBear = wrapSynthetic('c2_fauna_mountain_brown_bear', vetoBearHandle);
  assert.deepEqual(getProvenLegacyWrappers(wrappedVetoBear), { stand: { verified: true, target: 'roar' } });
  wrappedVetoBear.legacyWrappers = { stand: { verified: false, target: 'roar' } };
  const cliVeto = await auditCreatureActions({
    ...makeAuditHarness([
      makeBaseEntry('c2_fauna_mountain_brown_bear', {
        motionFit: null,
        availableActions: [...CORE_FIVE, 'roar', 'stand'],
        buildVisual: () => wrappedVetoBear,
      }),
    ]),
    mode: 'entry',
    entryIds: ['c2_fauna_mountain_brown_bear'],
    packId: 'pack_wp22o',
    probe: true,
    lods: [0],
  });
  const cliLod = cliVeto.entries[0].evidence.probe.lods[0];
  assert.equal(cliLod.actionsDiff.previewPlayable.includes('stand'), false);
  assert.ok(cliVeto.entries[0].findings.some((f) => f.code === 'unproven_legacy_wrapper' && f.target === 'stand'));
});

test('Shared resolveAppendages parity across BodyBindings, MotionPreview, CLI, and phase2Wire', async () => {
  const compiler = compileBodyBindings([
    { id: 'crab_def', archetype: 'crustacean_arachnid', capabilities: { implementations: ['social', 'habit'] } },
  ]);
  const crabNodes = makeCrabNodes();
  const crabEntry = makeBaseEntry('syn_crab', {
    motionProfile: { archetype: 'crustacean_arachnid' },
    creatureMeta: { rigCategory: 'crustacean_arachnid', loftVerified: true },
    availableActions: [...CORE_FIVE],
  });
  const compiled = compiler.resolve({ entry: crabEntry, nodes: crabNodes });
  assert.equal(resolveAppendages(compiled).ok, true);

  // THREE.Group live joint tree (parent + sourceNode identity) passes when distinct and fails when shared.
  const makeGroupTree = (sharePincers) => {
    const root = new THREE.Group();
    root.name = 'root';
    const torso = new THREE.Group();
    torso.name = 'torso';
    const pL = new THREE.Group();
    pL.name = 'pincer_L_base';
    const pR = sharePincers ? pL : new THREE.Group();
    if (!sharePincers) pR.name = 'pincer_R_base';
    root.add(torso);
    torso.add(pL);
    if (!sharePincers) torso.add(pR);
    return { root, torso, pincer_L_base: pL, pincer_R_base: pR };
  };

  const goodTreePlan = previewClips(
    {
      assetId: 'syn_tree_ok',
      archetype: 'crustacean_arachnid',
      clips: [...CORE_FIVE],
      availableActions: [...CORE_FIVE],
      implementations: ['base', 'social'],
      joints: makeGroupTree(false),
      chains: { appendages: ['pincer_L_base', 'pincer_R_base'] },
      appendageChains: [['pincer_L_base'], ['pincer_R_base']],
      animate() {},
    },
    { candidates: ['signal'] }
  );
  assert.ok(goodTreePlan.extra.some((c) => c.key === 'signal'));

  const sharedTreePlan = previewClips(
    {
      assetId: 'syn_tree_dup',
      archetype: 'crustacean_arachnid',
      clips: [...CORE_FIVE],
      availableActions: [...CORE_FIVE],
      implementations: ['base', 'social'],
      joints: makeGroupTree(true),
      chains: { appendages: ['pincer_L_base', 'pincer_R_base'] },
      appendageChains: [['pincer_L_base'], ['pincer_R_base']],
      animate() {},
    },
    { candidates: ['signal'] }
  );
  assert.equal(sharedTreePlan.extra.some((c) => c.key === 'signal'), false);
  assert.ok(sharedTreePlan.diagnostics.some((d) => d.key === 'appendages' && d.reason === 'duplicate_bone'));

  // Failure matrix: preview and resolveAppendages agree on every reason.
  const baseCrabJoints = Object.fromEntries(crabNodes.map((n) => [n.name, { ...n }]));
  const sharedNode = { ...baseCrabJoints.pincer_L_base };
  const failureCases = [
    ['boolean_true', { joints: baseCrabJoints, chains: { appendages: true } }, 'invalid_chain'],
    ['flat_nonlinear', { joints: baseCrabJoints, chains: { appendages: ['pincer_L_base', 'pincer_L_tip', 'pincer_R_base', 'pincer_R_tip'] } }, 'broken_chain'],
    ['coverage_mismatch', { joints: baseCrabJoints, chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L'], ['antenna_R']] }, 'coverage_mismatch'],
    ['dup_in_chains', { joints: baseCrabJoints, chains: { appendages: ['antenna_L', 'antenna_R'] }, appendageChains: [['antenna_L'], ['antenna_L']] }, 'duplicate_bone'],
    ['dup_array_name', { joints: [...crabNodes, makeJoint('antenna_L', 'head')], chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }, 'duplicate_bone'],
    ['shared_ref', { joints: { ...baseCrabJoints, pincer_L_base: sharedNode, pincer_R_base: sharedNode }, chains: { appendages: ['pincer_L_base', 'pincer_R_base'] }, appendageChains: [['pincer_L_base'], ['pincer_R_base']] }, 'duplicate_bone'],
    ['side_mismatch', { joints: { ...baseCrabJoints, pincer_R_tip: makeJoint('pincer_R_tip', 'pincer_L_base') }, chains: { appendages: ['pincer_L_base', 'pincer_R_tip'] }, appendageChains: [['pincer_L_base', 'pincer_R_tip']] }, 'side_mismatch'],
    ['parent_cycle', { joints: { ...baseCrabJoints, pincer_L_base: makeJoint('pincer_L_base', 'pincer_L_tip'), pincer_L_tip: makeJoint('pincer_L_tip', 'pincer_L_base') }, chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] }, appendageChains: [['pincer_L_base', 'pincer_L_tip']] }, 'parent_cycle'],
    ['missing_parent', { joints: { ...baseCrabJoints, pincer_L_base: makeJoint('pincer_L_base', 'ghost') }, chains: { appendages: ['pincer_L_base'] }, appendageChains: [['pincer_L_base']] }, 'missing_parent'],
    ['missing_joints', { chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }, 'missing_joints'],
    ['empty_bone_flag', { joints: { ...baseCrabJoints, antenna_L: makeJoint('antenna_L', 'head', { empty: true }) }, chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }, 'empty_bone'],
    ['empty_bone_verts', { joints: { ...baseCrabJoints, antenna_L: makeJoint('antenna_L', 'head', { vertexCount: 0 }) }, chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }, 'empty_bone'],
    ['empty_bone_buffers', { joints: { ...baseCrabJoints, antenna_L: makeJoint('antenna_L', 'head', { buffers: [], children: [] }) }, chains: { appendages: ['antenna_L'] }, appendageChains: [['antenna_L']] }, 'empty_bone'],
  ];

  for (const [label, patch, expectedReason] of failureCases) {
    assert.equal(resolveAppendages(patch).reason, expectedReason, `${label} resolveAppendages`);
    const plan = previewClips(
      {
        assetId: `syn_${label}`,
        archetype: 'crustacean_arachnid',
        clips: [...CORE_FIVE],
        availableActions: [...CORE_FIVE],
        implementations: ['base', 'social', 'habit'],
        ...patch,
        animate() {},
      },
      { candidates: ['signal', 'dig', 'weave'], surface: REAL_SURFACE, webAnchor: [0, 1, 0] }
    );
    assert.equal(plan.extra.some((c) => ['signal', 'dig', 'weave'].includes(c.key)), false, `${label} must reject extra actions`);
    assert.ok(
      plan.diagnostics.some((d) => d.key === 'appendages' && d.reason === expectedReason),
      `${label} missing diagnostic ${expectedReason}; got ${JSON.stringify(plan.diagnostics)}`
    );
  }

  // Accessor getter on appendageChains and chains.appendages must be rejected without invoking getter.
  let appGetterCalls = 0;
  const accessorHandle = {
    assetId: 'syn_accessor',
    archetype: 'crustacean_arachnid',
    clips: [...CORE_FIVE],
    availableActions: [...CORE_FIVE, 'signal'],
    implementations: ['base', 'social'],
    joints: baseCrabJoints,
    chains: { appendages: ['antenna_L'] },
    animate() {},
    dispose() {},
  };
  Object.defineProperty(accessorHandle, 'appendageChains', {
    enumerable: true,
    configurable: true,
    get() {
      appGetterCalls += 1;
      return [['antenna_L']];
    },
  });
  const accPlan = previewClips(accessorHandle);
  assert.equal(appGetterCalls, 0);
  assert.ok(accPlan.diagnostics.some((d) => d.key === 'appendages' && d.reason === 'invalid_binding'));
  assert.equal(accPlan.extra.some((c) => c.key === 'signal'), false);

  const accCli = await auditCreatureActions({
    ...makeAuditHarness([
      makeBaseEntry('syn_accessor', {
        motionProfile: { archetype: 'crustacean_arachnid' },
        motionFit: null,
        availableActions: [...CORE_FIVE, 'signal'],
        buildVisual: () => accessorHandle,
      }),
    ]),
    mode: 'entry',
    entryIds: ['syn_accessor'],
    packId: 'pack_wp22o',
    probe: true,
    lods: [0],
  });
  assert.equal(appGetterCalls, 0);
  assert.equal(accCli.entries[0].evidence.probe.lods[0].appendages.reason, 'invalid_binding');
  assert.ok(accCli.entries[0].findings.some((f) => f.code === 'invalid_binding' && f.target === 'appendages'));

  // Non-bilateral (3 tentacles) & single-node independent antenna & contiguous 1D self-reported linear chain.
  const linearPlan = previewClips(
    {
      assetId: 'syn_linear',
      archetype: 'crustacean_arachnid',
      clips: [...CORE_FIVE],
      availableActions: [...CORE_FIVE],
      implementations: ['base', 'social'],
      joints: baseCrabJoints,
      chains: { appendages: ['pincer_L_base', 'pincer_L_tip'] },
      animate() {},
    },
    { candidates: ['signal'] }
  );
  assert.ok(linearPlan.extra.some((c) => c.key === 'signal'));

  const triNodes = [
    makeJoint('root', null),
    makeJoint('torso', 'root'),
    makeJoint('tentacle_1_a', 'torso'),
    makeJoint('tentacle_1_b', 'tentacle_1_a'),
    makeJoint('tentacle_2_a', 'torso'),
    makeJoint('tentacle_3_a', 'torso'),
  ];
  const triCompiled = compiler.resolve({ entry: makeBaseEntry('syn_tri', { motionProfile: { archetype: 'crustacean_arachnid' } }), nodes: triNodes });
  const triPlan = previewClips(
    {
      assetId: 'syn_tri',
      archetype: 'crustacean_arachnid',
      clips: [...CORE_FIVE],
      availableActions: [...CORE_FIVE],
      joints: Object.fromEntries(triNodes.map((n) => [n.name, { ...n }])),
      animate() {},
    },
    { binding: triCompiled, candidates: ['signal', 'dig', 'weave'], surface: REAL_SURFACE, webAnchor: [0, 1, 0] }
  );
  assert.deepEqual(triPlan.extra.map((c) => c.key).sort(), ['dig', 'signal', 'weave']);

  // phase2Wire forwards compiled appendageChains so multi-chain `signal` is preserved on the built handle.
  const wiredCrab = applyPhase2Pack(
    { packId: 'pack_crab', entries: [crabEntry] },
    {
      syn_crab: {
        creature: true,
        implementations: ['social'],
        mod: {
          availableActions: [...CORE_FIVE, 'signal'],
          buildVisual: () => ({
            assetId: 'syn_crab',
            archetype: 'crustacean_arachnid',
            availableActions: [...CORE_FIVE, 'signal'],
            joints: baseCrabJoints,
            bodyBinding: compiled,
            animate() {},
            dispose() {},
          }),
        },
      },
    }
  ).entries[0].buildVisual();
  assert.ok(wiredCrab.availableActions.includes('signal'));
});

test('Special fifth slot works for serpentine and floating_ethereal and preserves slime pulse with veto precedence', async () => {
  for (const archetype of ['serpentine', 'floating_ethereal']) {
    const handle = buildRigFixture(archetype);
    try {
      const plan = previewClips(handle, { candidates: ['pulse'] });
      assert.deepEqual(plan.primary.map((c) => c.key), [...CORE_FIVE]);
      assert.equal(plan.primary[4].label, '特技');
      assert.equal(plan.extra.some((c) => c.key === 'pulse'), false);
      assert.ok(plan.diagnostics.some((d) => d.key === 'pulse' && d.reason === 'unproven_wrapper'));
      const timing = previewTiming(handle, 'special', 0.35);
      assert.notEqual(timing.ok, false);
      assert.equal(timing.mode, 'once');
      assert.equal(previewTiming(handle, 'pulse', 0.35).reason, 'unproven_wrapper');

      const auditRes = await auditCreatureActions({
        ...makeAuditHarness([
          makeBaseEntry(handle.assetId, {
            motionProfile: { archetype, strideHz: 1.2 },
            motionFit: null,
            availableActions: [...handle.availableActions],
            buildVisual: () => handle,
          }),
        ]),
        mode: 'entry',
        entryIds: [handle.assetId],
        packId: 'pack_wp22o',
        probe: true,
        lods: [0],
      });
      const sampled = auditRes.entries[0].evidence.probe.lods[0].sampledClips.find((s) => s.clip === 'special');
      assert.ok(sampled, `${archetype} special fifth slot must be sampled in CLI`);
      assert.equal(sampled.emptyPose, false);
      assert.equal(sampled.nonFinite, false);
      assert.equal(sampled.identicalToIdle, false);
    } finally {
      handle.dispose();
    }
  }

  // phase2Wire must not infer `pulse` for floating_ethereal even if entry claims it.
  const floaterWrapped = applyPhase2Pack(
    {
      packId: 'pack_float',
      entries: [
        makeBaseEntry('cfam_slime_mire_gel', {
          motionProfile: { archetype: 'floating_ethereal', strideHz: 1.2 },
          creatureMeta: { rigCategory: 'floating_ethereal', loftVerified: true },
        }),
      ],
    },
    {
      cfam_slime_mire_gel: {
        creature: true,
        legacyWrappers: { pulse: { verified: true, target: 'special' } },
        mod: {
          availableActions: [...CORE_FIVE, 'pulse'],
          buildVisual: () => ({
            assetId: 'cfam_slime_mire_gel',
            archetype: 'floating_ethereal',
            special: 'special',
            clips: [...CORE_FIVE],
            availableActions: [...CORE_FIVE, 'pulse'],
            animate() {},
            dispose() {},
          }),
        },
      },
    }
  ).entries[0];
  assert.equal(floaterWrapped.availableActions.includes('pulse'), false);
  const floaterHandle = floaterWrapped.buildVisual();
  assert.equal(floaterHandle.availableActions.includes('pulse'), false);
  assert.equal(getProvenLegacyWrappers(floaterHandle), null);

  // Real slime_elemental keeps pulse 5th slot; explicit verified: false vetoes; explicit verified: true does not recurse.
  const { pack: corePack } = await import('../src/content/packs/fauna/creature_families_core/index.js');
  const slimeEntry = corePack.entries.find((e) => e.id === 'cfam_slime_mire_gel');
  const slime = slimeEntry.buildVisual({ lodLevel: 1, availableActions: slimeEntry.availableActions });
  try {
    assert.deepEqual(getProvenLegacyWrappers(slime), { pulse: { verified: true, target: 'special' } });
    assert.equal(previewClips(slime).primary[4].key, 'pulse');
    assert.notEqual(previewTiming(slime, 'pulse', 0.2).ok, false);
    assert.notEqual(previewTiming(slime, 'pulse', 0.2, null, { legacyWrappers: { pulse: { verified: true, target: 'special' } } }).ok, false);
    const vetoedSlime = previewClips(slime, { legacyWrappers: { pulse: { verified: false, target: 'special' } } });
    assert.equal(vetoedSlime.primary.some((c) => c.key === 'pulse'), false);
    assert.ok(vetoedSlime.diagnostics.some((d) => d.key === 'pulse' && d.reason === 'unproven_wrapper'));
    assert.equal(previewTiming(slime, 'pulse', 0.2, null, { legacyWrappers: { pulse: { verified: false, target: 'special' } } }).reason, 'unproven_wrapper');
  } finally {
    slime.dispose();
  }
});
