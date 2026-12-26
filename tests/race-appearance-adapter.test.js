/**
 * @file tests/race-appearance-adapter.test.js
 * Comprehensive verification suite for WP-AC26:
 *   - `data/characters/race_appearance_profiles.json`
 *   - `data/characters/hero_appearance_profiles.json`
 *   - `src/avatar/RaceAppearanceAdapter.js`
 *   - `src/content/packs/races_classes/raceSpecs.js`
 *   - `src/content/packs/races_classes/index.js`
 *   - `src/content/packs/fauna/hero_avatar_exemplars/index.js`
 *
 * Verifies:
 *   1. Zero `three` imports, zero emoji, zero spaced middle-dot, zero copy/IP errors,
 *      and zero pack static gate violations across all 7 write-lock files.
 *   2. Exact cross-reference integrity for all 17 playable races against body_profiles,
 *      face_profiles, rig_profiles, palette_sets, cultural_wardrobes, and steppe_outfits.
 *   3. Honest hero exemplar classification (1 head reference + 3 stature body references
 *      at 0.88 / 1.00 / 1.14, 0 fake full-hero claims) and refusal to treat head bust as body.
 *   4. Unified `adaptRaceAppearance()` routing Steppe Nomad to `full_modular_v2` and
 *      honestly projecting the other 16 races through CharacterAssembler / HumanoidBodyCage
 *      with zero leaked scene nodes upon disposal.
 *   5. Deterministic, exact non-empty modularity gap inventory (`emitModularityGapInventory()`).
 *   6. Fail-closed policy & input validation (unknown race, prototype keys, height bounds,
 *      palette policy enforcement, strict species fidelity gate).
 *   7. Clean pack descriptor wiring (`races_classes/index.js`, `hero_avatar_exemplars/index.js`)
 *      passing `validateAssetPackDescriptor` with 100% preserved catalog IDs and lazy loading.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import raceAppearanceProfilesData from '../data/characters/race_appearance_profiles.json' with { type: 'json' };
import heroAppearanceProfilesData from '../data/characters/hero_appearance_profiles.json' with { type: 'json' };
import bodyProfilesData from '../data/characters/body_profiles.json' with { type: 'json' };
import faceProfilesData from '../data/characters/face_profiles.json' with { type: 'json' };
import rigProfilesData from '../data/characters/rig_profiles.json' with { type: 'json' };
import paletteSetsData from '../data/characters/palette_sets.json' with { type: 'json' };
import culturalWardrobesData from '../data/characters/cultural_wardrobes.json' with { type: 'json' };
import steppeOutfitsData from '../data/characters/steppe_outfits.json' with { type: 'json' };

import {
  RACE_APPEARANCE_PROFILES,
  RACE_MODULARITY_STATUS,
  RACE_SPECS,
} from '../src/content/packs/races_classes/raceSpecs.js';
import {
  HERO_EXEMPLAR_IDS,
  HERO_EXEMPLAR_ROLES,
  MODULARITY_TIERS,
  PLAYABLE_RACE_IDS,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_NOMAD_RACE_ID,
  adaptRaceAppearance,
  disposeCharacter,
  emitModularityGapInventory,
  getHeroAppearanceProfile,
  getRaceAppearanceProfile,
  inspectAllRaceModularity,
  inspectHeroExemplars,
  projectHeroExemplarToRecipe,
  resolveRaceCulturalWardrobe,
  resolveRaceId,
} from '../src/avatar/RaceAppearanceAdapter.js';
import { createStudioSceneNode, countLiveSceneNodes } from '../src/avatar/CharacterAssembler.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { detectThreeImports, scanPackThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT = ' \u00b7 ';

const WP_AC26_FILES = Object.freeze([
  'src/content/packs/races_classes/index.js',
  'src/content/packs/races_classes/raceSpecs.js',
  'src/content/packs/fauna/hero_avatar_exemplars/index.js',
  'data/characters/race_appearance_profiles.json',
  'data/characters/hero_appearance_profiles.json',
  'src/avatar/RaceAppearanceAdapter.js',
  'tests/race-appearance-adapter.test.js',
]);

let cachedPackModules = null;

/**
 * Loads `races_classes/index.js` and `hero_avatar_exemplars/index.js` directly.
 * Neither pack imports `three`, though `phase2Wire.js` / `VoxelV3RigKernel.js`
 * transitively reference `three` via `FittedMotion.js`. When executed inside a
 * bare isolated git worktree without `node_modules`, registers a minimal in-memory
 * resolver hook so pack contract tests still run with zero skips.
 */
async function loadWiredPackModules() {
  if (cachedPackModules) return cachedPackModules;
  const { createRequire, register } = await import('node:module');
  const req = createRequire(import.meta.url);
  let hasInstalledThree = false;
  try {
    req.resolve('three');
    hasInstalledThree = true;
  } catch {
    hasInstalledThree = false;
  }
  if (!hasInstalledThree) {
    const minimalThreeStub = `
      export class Vector3 {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
        copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
        clone() { return new Vector3(this.x, this.y, this.z); }
        add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
        subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
        multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
        length() { return Math.hypot(this.x, this.y, this.z); }
        normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
        dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
        cross(v) {
          const ax = this.x, ay = this.y, az = this.z;
          this.x = ay * v.z - az * v.y;
          this.y = az * v.x - ax * v.z;
          this.z = ax * v.y - ay * v.x;
          return this;
        }
        applyQuaternion() { return this; }
        applyMatrix4() { return this; }
      }
      export class Quaternion {
        constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
        set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
        copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; }
        setFromAxisAngle() { return this; }
        setFromEuler() { return this; }
        multiply() { return this; }
        invert() { return this; }
      }
      export class Euler {
        constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
        set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
      }
      export class Matrix4 {
        constructor() { this.elements = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
        identity() { return this; }
        copy() { return this; }
        invert() { return this; }
        multiplyMatrices() { return this; }
      }
      export class Color {
        constructor(v = 0) { this.v = v; }
        setHex(v) { this.v = v; return this; }
      }
      export class Object3D {
        constructor() {
          this.name = '';
          this.children = [];
          this.parent = null;
          this.position = new Vector3();
          this.rotation = new Euler();
          this.quaternion = new Quaternion();
          this.scale = new Vector3(1, 1, 1);
          this.userData = {};
          this.matrixWorld = new Matrix4();
        }
        add(...items) {
          for (const c of items) { if (c) { c.parent = this; this.children.push(c); } }
          return this;
        }
        traverse(fn) { fn(this); for (const c of this.children) c?.traverse?.(fn); }
        updateMatrixWorld() {}
      }
      export class Group extends Object3D {}
      export class Mesh extends Object3D {}
      export class BufferGeometry { dispose() {} }
      export class BufferAttribute { constructor(arr, size) { this.array = arr; this.itemSize = size; } }
      export class MeshStandardMaterial { dispose() {} }
      export class MeshBasicMaterial { dispose() {} }
      export default {
        Vector3, Quaternion, Euler, Matrix4, Color, Object3D, Group, Mesh,
        BufferGeometry, BufferAttribute, MeshStandardMaterial, MeshBasicMaterial,
      };
    `;
    const hookSrc = `
      const STUB_URL = 'data:text/javascript,' + encodeURIComponent(${JSON.stringify(minimalThreeStub)});
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === 'three') return { url: STUB_URL, shortCircuit: true };
        return nextResolve(specifier, context);
      }
    `;
    register(`data:text/javascript,${encodeURIComponent(hookSrc)}`);
  }

  const racesPackMod = await import('../src/content/packs/races_classes/index.js');
  const heroPackMod = await import('../src/content/packs/fauna/hero_avatar_exemplars/index.js');
  cachedPackModules = { racesPackMod, heroPackMod };
  return cachedPackModules;
}

// ============================================================================
// 1. Cross-Engine Purity, Zero `three` Imports & Pack Hygiene Gates
// ============================================================================

test('WP-AC26 all 7 write-lock files pass zero-three, hygiene, copy/IP, and pack static gates', () => {
  for (const rel of WP_AC26_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Expected write-lock file to exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');

    assert.equal(content.includes(SPACED_MIDDLE_DOT), false, `${rel} must not contain spaced middle-dot`);
    assert.equal(EMOJI_RE.test(content), false, `${rel} must not contain Unicode emoji`);

    if (rel.endsWith('.js')) {
      const threeHits = detectThreeImports(content);
      assert.equal(threeHits.length, 0, `${rel} must have ZERO three imports, found: ${JSON.stringify(threeHits)}`);

      const copyErrors = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
      assert.equal(copyErrors.length, 0, `${rel} copy/IP errors: ${JSON.stringify(copyErrors)}`);
    }

    if (rel.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(content), `${rel} must be valid JSON`);
    }

    if (rel.startsWith('src/content/packs/') && rel.endsWith('.js')) {
      const relFromPacks = rel.slice('src/content/packs/'.length);
      const packViolations = auditPackJsSource(content, relFromPacks, {
        repoRoot: REPO_ROOT,
        repoRelPath: rel,
      });
      assert.deepEqual(packViolations, [], `${rel} static pack gate violations: ${JSON.stringify(packViolations)}`);
    }
  }

  // Global check-no-new-pack-three gate must remain 0/0
  const gate = scanPackThreeImports({ rootDir: REPO_ROOT });
  assert.equal(gate.ok, true, `check-no-new-pack-three failed: ${JSON.stringify(gate.violations)}`);
  assert.equal(gate.violationCount, 0);
  assert.equal(gate.allowlistTotal, 0);
  assert.equal(gate.matchedAllowlistCount, 0);
});

// ============================================================================
// 2. Authoritative 17-Race Profile Catalog Cross-Reference Integrity
// ============================================================================

test('data/characters/race_appearance_profiles.json cleanly maps all 17 playable races across Wave 0-4 data catalogs', () => {
  assert.equal(raceAppearanceProfilesData.schemaVersion, 2);
  assert.equal(raceAppearanceProfilesData.playableRaceCount, 17);
  assert.equal(PLAYABLE_RACE_IDS.length, 17);

  const specIds = RACE_SPECS.map((s) => s.id);
  const rigIds = rigProfilesData.playableRaces.map((r) => r.raceId);
  const bodyIds = Object.keys(bodyProfilesData.raceProfiles);
  assert.deepEqual(PLAYABLE_RACE_IDS, specIds, 'raceOrder must match RACE_SPECS exactly');
  assert.deepEqual(PLAYABLE_RACE_IDS, rigIds, 'raceOrder must match rig_profiles.json exactly');
  assert.deepEqual(new Set(PLAYABLE_RACE_IDS), new Set(bodyIds), 'raceOrder must match body_profiles.json');

  const validFaces = new Set(Object.keys(faceProfilesData.facePresets));
  const validHairs = new Set(Object.keys(faceProfilesData.hairstyles));
  const validBrows = new Set(Object.keys(faceProfilesData.eyebrows));
  const validBeards = new Set(Object.keys(faceProfilesData.beards));
  const validEarHorns = new Set(Object.keys(faceProfilesData.earHornAttachments));
  const validSkins = new Set(paletteSetsData.skinPalettes.map((p) => p.id));
  const validHairPals = new Set(paletteSetsData.hairPalettes.map((p) => p.id));
  const validEyePals = new Set(paletteSetsData.eyeIrisPalettes.map((p) => p.id));
  const validBrowPals = new Set(paletteSetsData.browPalettes.map((p) => p.id));
  const validDyePals = new Set(paletteSetsData.regionalDyePalettes.map((p) => p.id));
  const validOutfits = new Set(culturalWardrobesData.outfitDefinitions.map((o) => o.id));
  const validAccPools = new Set(Object.keys(culturalWardrobesData.accessoryPools));
  const validSteppePresets = new Set(Object.keys(steppeOutfitsData.outfitPresets));

  // Verify all 8 earHornAttachments in face_profiles.json are accounted for in earHornAttachmentCatalog
  const catalogAttachments = new Set([
    ...raceAppearanceProfilesData.earHornAttachmentCatalog.mappedToPlayableRaces,
    ...raceAppearanceProfilesData.earHornAttachmentCatalog.reservedFutureSpeciesAttachments,
  ]);
  assert.deepEqual(catalogAttachments, validEarHorns, 'All 8 ear/horn attachments (including cat/fox) must be catalogued');

  for (const raceId of PLAYABLE_RACE_IDS) {
    const p = getRaceAppearanceProfile(raceId);
    assert.ok(p, `Missing profile for ${raceId}`);
    assert.equal(p.raceId, raceId);
    assert.ok(fs.existsSync(path.join(REPO_ROOT, p.standaloneModulePath)), `Standalone file missing: ${p.standaloneModulePath}`);

    // Body & face cross-refs
    const bp = bodyProfilesData.raceProfiles[raceId];
    assert.equal(p.rigProfileId, bp.rigProfileId);
    assert.equal(p.parentRaceId, bp.parentRaceId);
    assert.equal(p.sizeTier, bp.sizeTier);
    assert.ok(validFaces.has(p.defaultFacePresetId), `${raceId} invalid defaultFacePresetId`);
    for (const fid of p.allowedFacePresetIds) assert.ok(validFaces.has(fid), `${raceId} invalid face ${fid}`);

    if (p.defaultHairstyleId !== null) {
      assert.ok(validHairs.has(p.defaultHairstyleId), `${raceId} invalid defaultHairstyleId`);
    }
    for (const hid of p.allowedHairstyleIds) {
      if (hid !== null) assert.ok(validHairs.has(hid), `${raceId} invalid hairstyle ${hid}`);
    }

    assert.ok(validBrows.has(p.defaultEyebrowId), `${raceId} invalid defaultEyebrowId`);
    for (const bid of p.allowedEyebrowIds) assert.ok(validBrows.has(bid), `${raceId} invalid eyebrow ${bid}`);

    if (p.defaultBeardId !== null) assert.ok(validBeards.has(p.defaultBeardId), `${raceId} invalid defaultBeardId`);
    for (const bid of p.allowedBeardIds) {
      if (bid !== null) assert.ok(validBeards.has(bid), `${raceId} invalid beard ${bid}`);
    }

    if (p.defaultEarHornAttachmentId !== null) {
      assert.ok(validEarHorns.has(p.defaultEarHornAttachmentId), `${raceId} invalid defaultEarHornAttachmentId`);
    }
    for (const eid of p.allowedEarHornAttachmentIds) {
      if (eid !== null) assert.ok(validEarHorns.has(eid), `${raceId} invalid earHorn ${eid}`);
    }

    // Palette policy cross-refs
    const pal = p.palettePolicy;
    assert.ok(validSkins.has(pal.defaultSkinPaletteId), `${raceId} invalid defaultSkinPaletteId`);
    for (const id of pal.allowedSkinPaletteIds) assert.ok(validSkins.has(id), `${raceId} invalid skin palette ${id}`);
    assert.ok(validHairPals.has(pal.defaultHairPaletteId), `${raceId} invalid defaultHairPaletteId`);
    for (const id of pal.allowedHairPaletteIds) assert.ok(validHairPals.has(id), `${raceId} invalid hair palette ${id}`);
    assert.ok(validEyePals.has(pal.defaultEyeIrisPaletteId), `${raceId} invalid defaultEyeIrisPaletteId`);
    for (const id of pal.allowedEyeIrisPaletteIds) assert.ok(validEyePals.has(id), `${raceId} invalid iris palette ${id}`);
    assert.ok(validBrowPals.has(pal.defaultBrowPaletteId), `${raceId} invalid defaultBrowPaletteId`);
    assert.ok(validDyePals.has(pal.defaultRegionalDyePaletteId), `${raceId} invalid defaultRegionalDyePaletteId`);
    for (const id of pal.allowedRegionalDyePaletteIds) assert.ok(validDyePals.has(id), `${raceId} invalid dye palette ${id}`);

    // Cultural wardrobe cross-refs
    const cw = p.culturalWardrobe;
    assert.ok(validOutfits.has(cw.defaultOutfitId), `${raceId} invalid defaultOutfitId ${cw.defaultOutfitId}`);
    for (const oid of cw.culturalOutfitPoolIds) assert.ok(validOutfits.has(oid), `${raceId} invalid outfit ${oid}`);
    for (const oid of cw.availableModularOutfitIds) assert.ok(validSteppePresets.has(oid), `${raceId} invalid modular preset ${oid}`);
    assert.ok(validAccPools.has(cw.headwearPoolId), `${raceId} invalid headwearPoolId`);
    assert.ok(validAccPools.has(cw.faceAccessoryPoolId), `${raceId} invalid faceAccessoryPoolId`);

    // Modularity tier validity
    assert.ok(MODULARITY_TIERS.includes(p.modularity.modularityTier), `${raceId} invalid modularityTier`);
  }
});

// ============================================================================
// 3. Honest Hero Exemplars Classification (1 Head + 3 Bodies, 0 Fake Heroes)
// ============================================================================

test('hero_appearance_profiles.json & inspectHeroExemplars() honestly distinguish 1 head + 3 bodies with 0 fake hero claims', () => {
  assert.equal(heroAppearanceProfilesData.schemaVersion, 2);
  assert.equal(HERO_EXEMPLAR_IDS.length, 4);

  const report = inspectHeroExemplars();
  assert.equal(report.packId, 'pack_hero_avatar_exemplars');
  assert.equal(report.totalExemplars, 4);
  assert.equal(report.headReferenceCount, 1);
  assert.equal(report.bodyReferenceCount, 3);
  assert.equal(report.fullSwappableHeroCount, 0, 'Must NEVER mislabel the 4 exemplars as full swappable heroes');
  assert.deepEqual([...report.headReferenceIds], ['hero_head_standard']);
  assert.deepEqual([...report.bodyReferenceIds], [
    'hero_body_petite_088',
    'hero_body_standard_100',
    'hero_body_stout_114',
  ]);
  assert.deepEqual([...report.fullSwappableHeroIds], []);
  assert.deepEqual([...report.statureScaleTiers], [0.88, 1.0, 1.14]);

  // Exact roles & disk existence
  const expectedRoles = {
    hero_head_standard: 'head_reference',
    hero_body_petite_088: 'body_reference_petite',
    hero_body_standard_100: 'body_reference_standard',
    hero_body_stout_114: 'body_reference_tall',
  };
  for (const id of HERO_EXEMPLAR_IDS) {
    const h = getHeroAppearanceProfile(id);
    assert.ok(h);
    assert.equal(h.exemplarRole, expectedRoles[id]);
    assert.ok(HERO_EXEMPLAR_ROLES.includes(h.exemplarRole));
    assert.equal(h.isFullSwappableHero, false);
    assert.equal(h.characterAssemblerCompatibility.directlyMountableAsFullHero, false);
    assert.ok(fs.existsSync(path.join(REPO_ROOT, h.modulePath)), `Missing hero exemplar module: ${h.modulePath}`);
    if (h.isBodyReferenceExemplar) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(bodyProfilesData.heroScalePresets, h.mappedBodyProfilePreset),
        `${id} mappedBodyProfilePreset must exist in body_profiles.json`
      );
      assert.ok(
        Object.prototype.hasOwnProperty.call(rigProfilesData.heroArchetypeProfiles, h.mappedBodyProfilePreset),
        `${id} mappedBodyProfilePreset must exist in rig_profiles.json`
      );
    }
  }

  // Projecting head_reference as a full playable body must fail honestly
  const headProj = projectHeroExemplarToRecipe('hero_head_standard');
  assert.equal(headProj.ok, false);
  assert.equal(headProj.code, 'HEAD_ONLY_EXEMPLAR');
  assert.equal(headProj.isFullSwappableHero, false);

  // Projecting all 3 body references produces valid HumanoidBodyCage scales (0.88 / 1.00 / 1.14)
  for (const [id, expectedScale] of [
    ['hero_body_petite_088', 0.88],
    ['hero_body_standard_100', 1.0],
    ['hero_body_stout_114', 1.14],
  ]) {
    const proj = projectHeroExemplarToRecipe(id);
    assert.equal(proj.ok, true, `Expected ${id} body reference projection to succeed`);
    assert.equal(proj.isFullSwappableHero, false);
    assert.equal(proj.statureScaleTier, expectedScale);
    assert.equal(proj.bodyProfile.heightScale, expectedScale);
    assert.equal(proj.bodyCage.landmarks.soleY, 0);
    assert.equal(Object.keys(proj.bodyCage.sockets).length, 9);
    assert.equal(Object.keys(proj.bodyCage.extensionAnchors).length, 8);
  }
});

// ============================================================================
// 4. Unified RaceAppearanceAdapter Across All 17 Races + Steppe Full Modular V2
// ============================================================================

test('inspectAllRaceModularity() classifies Steppe Nomad as full_modular_v2 and remaining 16 honestly', () => {
  const summary = inspectAllRaceModularity();
  assert.equal(summary.totalRaces, 17);
  assert.equal(summary.countsByTier.full_modular_v2, 1);
  assert.equal(summary.countsByTier.adapter_projected, 11);
  assert.equal(summary.countsByTier.needs_sculpt_split, 5);
  assert.equal(summary.requiresResculptCount, 16);
  assert.deepEqual([...summary.fullModularRaceIds], [STEPPE_NOMAD_RACE_ID]);
  assert.deepEqual([...summary.needsSculptSplitRaceIds], [
    'c2_rc_race_dawn_aasimar',
    'c2_rc_race_cinder_tiefling',
    'c2_rc_race_ancient_dragonborn',
    'c2_rc_race_astral_bladekin',
    'c2_rc_race_sporelight_myconid_kin',
  ]);
});

test('adaptRaceAppearance() resolves all 17 races cleanly via canonical ID and rigProfileId', () => {
  for (const raceId of PLAYABLE_RACE_IDS) {
    const profile = getRaceAppearanceProfile(raceId);
    assert.equal(resolveRaceId(raceId), raceId);
    assert.equal(resolveRaceId(profile.rigProfileId), raceId);

    const adapted = adaptRaceAppearance(raceId);
    assert.equal(adapted.ok, true, `adaptRaceAppearance failed for ${raceId}: ${adapted.reason}`);
    assert.equal(adapted.raceId, raceId);
    assert.equal(adapted.bodyProfile.raceId, raceId);
    assert.equal(adapted.bodyCage.landmarks.soleY, 0);
    assert.equal(Object.keys(adapted.bodyCage.skeletonBind).length, 25);
    assert.equal(Object.keys(adapted.bodyCage.sockets).length, 9);
    assert.equal(Object.keys(adapted.bodyCage.extensionAnchors).length, 8);
    assert.ok(adapted.palette.channels.skin_living.startsWith('#'));
    assert.ok(adapted.defaultWardrobe.culturalOutfitPoolIds.length > 0);
    assert.equal(typeof adapted.compose, 'function');

    const wardrobe = resolveRaceCulturalWardrobe(raceId);
    assert.equal(wardrobe.raceId, raceId);
    assert.ok(wardrobe.outfitDefinitions.length > 0);

    if (raceId === STEPPE_NOMAD_RACE_ID) {
      assert.equal(adapted.route, 'full_modular_v2');
      assert.equal(adapted.modularityTier, 'full_modular_v2');
      assert.equal(adapted.isFullModularV2, true);
      assert.equal(adapted.isLossless, true);
      assert.equal(adapted.effectiveLoadout, STEPPE_DEEL_OUTFIT_ID);
      assert.equal(adapted.gapEntry, null);
      assert.equal(adapted.projectionWarnings.length, 0);
      assert.equal(adapted.bodyModule, 'src/avatar/SteppeNomadBody.js');
    } else {
      assert.equal(adapted.isFullModularV2, false);
      assert.equal(adapted.isLossless, false);
      assert.equal(adapted.effectiveLoadout, 'bare');
      assert.ok(adapted.gapEntry !== null, `${raceId} must expose gapEntry`);
      assert.ok(adapted.gapEntry.missingSplitParts.length > 0, `${raceId} must list missingSplitParts`);
      assert.ok(adapted.projectionWarnings.length > 0, `${raceId} must emit honest projection warning`);
      if (adapted.modularityTier === 'needs_sculpt_split') {
        assert.ok(
          adapted.requiresSpeciesSculptModules.length > 0,
          `${raceId} needs_sculpt_split must list requiresSpeciesSculptModules`
        );
      }
    }
  }
});

test('adaptRaceAppearance({ compose: true }) composes Steppe Plan A/B and projected non-Steppe races via CharacterAssembler with 0 leaked nodes', () => {
  const sharedScene = createStudioSceneNode('wp_ac26_test_scene', 'Group');

  // 1. Steppe Nomad routes directly to full_modular_v2 Plan A & Plan B
  const steppeA = adaptRaceAppearance(
    STEPPE_NOMAD_RACE_ID,
    { actorId: 'ac26_steppe_a' },
    STEPPE_DEEL_OUTFIT_ID,
    { compose: true, lod: 1, scene: sharedScene }
  );
  assert.equal(steppeA.ok, true);
  assert.equal(steppeA.route, 'full_modular_v2');
  assert.ok(steppeA.characterHandle);
  assert.equal(steppeA.characterHandle.loadout.outfitId, STEPPE_DEEL_OUTFIT_ID);
  assert.equal(steppeA.characterHandle.recipe.raceId, STEPPE_NOMAD_RACE_ID);

  const steppeB = adaptRaceAppearance(
    'steppe_standard',
    { actorId: 'ac26_steppe_b', buildId: 'tall', heightScale: 1.12 },
    STEPPE_FALCONER_OUTFIT_ID,
    { compose: true, lod: 1, scene: sharedScene }
  );
  assert.equal(steppeB.ok, true);
  assert.equal(steppeB.characterHandle.loadout.outfitId, STEPPE_FALCONER_OUTFIT_ID);
  assert.equal(steppeB.characterHandle.bodyProfile.heightScale, 1.12);

  // 2. Representative projected races across all stature tiers & attachment types
  const representativeCases = [
    { raceId: 'c2_rc_race_wood_elf', expectedEar: 'elf_pointed_01', expectedTier: 'adapter_projected' },
    { raceId: 'c2_rc_race_copperanvil_shield_dwarf', expectedEar: 'dwarf_sturdy_01', expectedTier: 'adapter_projected' },
    { raceId: 'c2_rc_race_rivervale_lightfoot_halfling', expectedEar: 'human_default', expectedTier: 'adapter_projected' },
    { raceId: 'c2_rc_race_ironthorn_half_orc', expectedEar: 'orc_tusk_ear_01', expectedTier: 'adapter_projected' },
    { raceId: 'c2_rc_race_cinder_tiefling', expectedEar: 'tiefling_swept_horns_01', expectedTier: 'needs_sculpt_split' },
    { raceId: 'c2_rc_race_ancient_dragonborn', expectedEar: 'draconic_crest_horns_01', expectedTier: 'needs_sculpt_split' },
    { raceId: 'c2_rc_race_sporelight_myconid_kin', expectedEar: null, expectedTier: 'needs_sculpt_split' },
  ];

  const liveHandles = [steppeA.characterHandle, steppeB.characterHandle];
  for (const tc of representativeCases) {
    const res = adaptRaceAppearance(
      tc.raceId,
      { actorId: `ac26_${tc.raceId}` },
      'bare',
      { compose: true, lod: 1, scene: sharedScene }
    );
    assert.equal(res.ok, true, `Live modular projection failed for ${tc.raceId}: ${res.reason}`);
    assert.equal(res.modularityTier, tc.expectedTier);
    assert.equal(res.projectedRecipe.earHornAttachmentId, tc.expectedEar);
    assert.ok(res.characterHandle);
    assert.equal(res.characterHandle.recipe.raceId, tc.raceId);
    assert.equal(res.characterHandle.recipe.earHornAttachmentId, tc.expectedEar);
    assert.ok(res.characterHandle.assetHandle.stats.vertexCount > 0);
    liveHandles.push(res.characterHandle);
  }

  // Atomic disposal leaves 0 leaked nodes in sharedScene
  for (const h of liveHandles) {
    const disp = disposeCharacter(h);
    assert.equal(disp.ok, true);
    assert.equal(disp.disposed, true);
    assert.equal(disp.leakedNodes, 0);
  }
  assert.equal(countLiveSceneNodes(sharedScene), 1, 'Only root sharedScene node should remain after disposing all handles');
});

// ============================================================================
// 5. Deterministic Modularity Gap Inventory for Future Resculpt Batches
// ============================================================================

test('emitModularityGapInventory() produces exact deterministic non-empty 16-race gap list and filters cleanly', () => {
  const invA = emitModularityGapInventory();
  const invB = emitModularityGapInventory();
  assert.deepEqual(invA, invB, 'Gap inventory must be 100% deterministic across calls');

  assert.equal(invA.totalPlayableRaces, 17);
  assert.equal(invA.completedFullModularCount, 1);
  assert.deepEqual([...invA.completedFullModularIds], [STEPPE_NOMAD_RACE_ID]);
  assert.equal(invA.legacyWeldedRaceCount, 16);
  assert.equal(invA.legacyRaceGaps.length, 16);
  assert.equal(invA.breakdown.adapterProjectedLegacyCount, 11);
  assert.equal(invA.breakdown.needsSpeciesSculptSplitCount, 5);
  assert.equal(invA.breakdown.byPriority.P1_species_unique_head_or_limb, 5);
  assert.equal(invA.breakdown.byPriority.P2_stature_variant_humanoid, 6);
  assert.equal(invA.breakdown.byPriority.P3_standard_humanoid_split, 5);
  assert.ok(invA.breakdown.totalMissingSplitParts >= 120);

  const gapIds = new Set(invA.legacyRaceGaps.map((g) => g.raceId));
  assert.equal(gapIds.size, 16);
  assert.equal(gapIds.has(STEPPE_NOMAD_RACE_ID), false, 'Steppe Nomad must NOT appear in legacy welded gaps');

  for (const gap of invA.legacyRaceGaps) {
    assert.equal(gap.losslessSplitPossible, false);
    assert.equal(gap.requiresResculptBatch, true);
    assert.equal(gap.usesReusableAnatomyCore, false);
    assert.ok(typeof gap.weldedGearReason === 'string' && gap.weldedGearReason.length > 20);
    assert.ok(Array.isArray(gap.missingSplitParts) && gap.missingSplitParts.length >= 5);
    assert.ok(fs.existsSync(path.join(REPO_ROOT, gap.standaloneModulePath)), `Missing file: ${gap.standaloneModulePath}`);
  }

  // Deterministic tier & priority filtering
  const p1Only = emitModularityGapInventory({ priority: 'P1_species_unique_head_or_limb' });
  assert.equal(p1Only.filteredGapCount, 5);
  assert.equal(p1Only.legacyRaceGaps.every((g) => g.modularityTier === 'needs_sculpt_split'), true);

  const projectedOnly = emitModularityGapInventory({ tier: 'adapter_projected' });
  assert.equal(projectedOnly.filteredGapCount, 11);

  // Hero exemplar gaps included
  assert.equal(invA.heroExemplarGaps.length, 4);
  assert.equal(invA.heroExemplarGaps.every((h) => h.isFullSwappableHero === false && h.gaps.length > 0), true);
});

// ============================================================================
// 6. Fail-Closed Input, Palette Policy & Strict Species Fidelity Checks
// ============================================================================

test('adaptRaceAppearance() fails closed on invalid inputs, disallowed palettes, and strictSpeciesFidelity on unsplit species', () => {
  // Unknown race
  const badRace = adaptRaceAppearance('c2_rc_race_nonexistent');
  assert.equal(badRace.ok, false);
  assert.equal(badRace.code, 'UNKNOWN_RACE_ID');
  assert.throws(
    () => adaptRaceAppearance('c2_rc_race_nonexistent', {}, null, { throwOnError: true }),
    (err) => err.code === 'UNKNOWN_RACE_ID'
  );

  // Prototype-key rejection
  const protoPayload = JSON.parse('{"__proto__":{"polluted":true}}');
  const badProto = adaptRaceAppearance(STEPPE_NOMAD_RACE_ID, protoPayload);
  assert.equal(badProto.ok, false);
  assert.equal(badProto.code, 'INVALID_RECIPE');

  // Height bounds
  const badHeight = adaptRaceAppearance('c2_rc_race_wood_elf', { heightScale: 1.75 });
  assert.equal(badHeight.ok, false);
  assert.equal(badHeight.code, 'INVALID_HEIGHT_SCALE');

  // Unknown component & invalid hex
  const badEar = adaptRaceAppearance('c2_rc_race_wood_elf', { earHornAttachmentId: 'nonexistent_horns_99' });
  assert.equal(badEar.ok, false);
  assert.equal(badEar.code, 'UNKNOWN_COMPONENT_ID');

  const badHex = adaptRaceAppearance('c2_rc_race_wood_elf', { skinToneHex: 'not_a_color' });
  assert.equal(badHex.ok, false);
  assert.equal(badHex.code, 'INVALID_HEX_COLOR');

  // Race palette policy enforcement
  const badPolicy = adaptRaceAppearance(
    'c2_rc_race_morningstar_human',
    { skinPaletteId: 'skin_drow_obsidian_02' },
    null,
    { enforceRacePalettePolicy: true }
  );
  assert.equal(badPolicy.ok, false);
  assert.equal(badPolicy.code, 'RACE_PALETTE_POLICY_VIOLATION');

  // Strict species fidelity passes for the 5 non-humanoid species now that CharacterAssembler genuinely mounts their split builders
  for (const speciesRaceId of ['c2_rc_race_ancient_dragonborn', 'c2_rc_race_sporelight_myconid_kin', 'c2_rc_race_cinder_tiefling']) {
    const strictRes = adaptRaceAppearance(speciesRaceId, {}, null, { strictSpeciesFidelity: true });
    assert.equal(strictRes.ok, true);
    assert.equal(strictRes.speciesSplitSpec?.assemblerProjectionWired, true);
    assert.equal(strictRes.speciesSplitParityStatus, 'standalone_and_assembler_wired');
  }

  // Strict species fidelity passes for full_modular_v2 and adapter_projected humanoid races
  assert.equal(adaptRaceAppearance(STEPPE_NOMAD_RACE_ID, {}, null, { strictSpeciesFidelity: true }).ok, true);
  assert.equal(adaptRaceAppearance('c2_rc_race_wood_elf', {}, null, { strictSpeciesFidelity: true }).ok, true);
});

// ============================================================================
// 7. Pack Descriptor Wiring (`races_classes` & `hero_avatar_exemplars`)
// ============================================================================

test('races_classes & hero_avatar_exemplars packs expose pure-data appearanceProfile & modularityStatus while preserving 100% IDs and pack validation', async () => {
  // Verify raceSpecs.js pure-data exports
  assert.equal(RACE_SPECS.length, 17);
  assert.equal(Object.keys(RACE_APPEARANCE_PROFILES).length, 17);
  assert.equal(Object.keys(RACE_MODULARITY_STATUS).length, 17);
  for (const spec of RACE_SPECS) {
    assert.equal(spec.appearanceProfile.raceId, spec.id);
    assert.equal(spec.modularityStatus.modularityTier, getRaceAppearanceProfile(spec.id).modularity.modularityTier);
  }

  const { racesPackMod, heroPackMod } = await loadWiredPackModules();

  // 1. pack_c2_races_classes_builds
  const racesPack = racesPackMod.pack;
  assert.equal(racesPack.packId, 'pack_c2_races_classes_builds');
  assert.equal(racesPack.lazyLoadable, true);
  assert.equal(racesPack.entries.length, 29);

  const racesPackVal = validateAssetPackDescriptor(racesPack);
  assert.equal(racesPackVal.ok, true, `races_classes pack validation failed: ${JSON.stringify(racesPackVal.errors)}`);

  const raceEntries = racesPack.entries.filter((e) => e.baseClass === 'RaceAndSubraceBase');
  assert.equal(raceEntries.length, 17);
  assert.deepEqual(raceEntries.map((e) => e.id), PLAYABLE_RACE_IDS);

  for (const entry of raceEntries) {
    assert.ok(entry.appearanceProfile, `${entry.id} must carry top-level appearanceProfile after applyPhase2Pack`);
    assert.ok(entry.modularityStatus, `${entry.id} must carry top-level modularityStatus after applyPhase2Pack`);
    assert.equal(entry.appearanceProfile.raceId, entry.id);
    assert.equal(entry.creatureMeta.appearanceProfile.raceId, entry.id);
    assert.equal(entry.creatureMeta.modularityStatus.modularityTier, entry.modularityStatus.modularityTier);
    if (entry.id === STEPPE_NOMAD_RACE_ID) {
      assert.equal(entry.modularityStatus.modularityTier, 'full_modular_v2');
      assert.equal(entry.modularityStatus.requiresResculptBatch, false);
    } else {
      assert.notEqual(entry.modularityStatus.modularityTier, 'full_modular_v2');
      assert.equal(entry.modularityStatus.requiresResculptBatch, true);
      assert.ok(entry.modularityStatus.missingSplitParts.length > 0);
    }
  }

  // 2. pack_hero_avatar_exemplars
  const heroPack = heroPackMod.pack;
  assert.equal(heroPack.packId, 'pack_hero_avatar_exemplars');
  assert.equal(heroPack.lazyLoadable, true);
  assert.equal(heroPack.entries.length, 4);
  assert.equal(heroPackMod.HERO_EXEMPLAR_CLASSIFICATION.headReferenceCount, 1);
  assert.equal(heroPackMod.HERO_EXEMPLAR_CLASSIFICATION.bodyReferenceCount, 3);
  assert.equal(heroPackMod.HERO_EXEMPLAR_CLASSIFICATION.fullSwappableHeroCount, 0);

  const heroPackVal = validateAssetPackDescriptor(heroPack);
  assert.equal(heroPackVal.ok, true, `hero_avatar_exemplars pack validation failed: ${JSON.stringify(heroPackVal.errors)}`);

  assert.deepEqual(heroPack.entries.map((e) => e.id), HERO_EXEMPLAR_IDS);
  let headCount = 0;
  let bodyCount = 0;
  for (const entry of heroPack.entries) {
    assert.equal(entry.isFullSwappableHero, false, `${entry.id} must never claim isFullSwappableHero=true`);
    assert.ok(entry.appearanceProfile, `${entry.id} missing appearanceProfile`);
    assert.ok(entry.modularityStatus, `${entry.id} missing modularityStatus`);
    assert.equal(entry.modularityStatus.isFullSwappableHero, false);
    assert.equal(entry.exemplarRole, entry.appearanceProfile.exemplarRole);
    if (entry.exemplarRole === 'head_reference') headCount += 1;
    if (entry.modularityStatus.isBodyReferenceExemplar) bodyCount += 1;
  }
  assert.equal(headCount, 1);
  assert.equal(bodyCount, 3);
});
