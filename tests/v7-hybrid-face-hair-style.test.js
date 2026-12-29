import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  OPTION3_MAT_KEYS,
  OPTION3_DEFAULT_EYE_STYLE_ID,
  OPTION3_FACE_SHAPES_8,
  OPTION3_HAIRSTYLES_24,
  OPTION3_BEARDS_8,
  OPTION3_EYEBROWS_12,
  OPTION3_EYE_STYLES_16,
  OPTION3_NOSES_10,
  OPTION3_MOUTHS_10,
  OPTION3_EXPRESSION_IDS,
  buildOption3HeadGrid,
} from '../src/avatar/AppearanceComponents.js';
import {
  OPTION3_HAIR_COLORS_16,
  OPTION3_IRIS_COLORS_16,
  OPTION3_LIP_COLORS_12,
  deriveHarmonizedFacialColors,
} from '../src/avatar/AppearancePalette.js';
import {
  OPTION3_EXPRESSION_IDS_12,
  resolveOption3ExpressionPreset,
} from '../src/avatar/raceFacialExpressionData.js';
import {
  generateDeterministicNpcOption3Spec,
  generateDeterministicNpcOption3Crowd,
} from '../src/avatar/RaceAppearanceAdapter.js';
import {
  FacialExpressionRig,
  OPTION3_EXPRESSION_STATES,
} from '../src/engine/hybrid/FacialExpressionLayer3D.js';
import {
  buildV7HumanoidSegments,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function walkFiles(dir, extFilter) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extFilter));
    } else if (extFilter(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function containsUnicodeEmoji(text) {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (
      (cp >= 0x1f300 && cp <= 0x1faff) ||
      (cp >= 0x2600 && cp <= 0x27bf) ||
      cp === 0xfe0f ||
      cp === 0x20e3
    ) {
      return true;
    }
  }
  return false;
}

function parseGdDictKeys(src, constName) {
  const re = new RegExp(`const\\s+${constName}\\s*:=\\s*\\{([\\s\\S]*?)\\n\\}`);
  const match = src.match(re);
  assert.ok(match, `Could not locate GDScript dictionary ${constName}`);
  const keys = [];
  for (const line of match[1].split('\n')) {
    const m = line.match(/^\s*"([^"]+)"\s*:/);
    if (m) keys.push(m[1]);
  }
  return keys;
}

function parseGdArrayIds(src, constName) {
  const re = new RegExp(`const\\s+${constName}\\s*:=\\s*\\[([\\s\\S]*?)\\n\\]`);
  const match = src.match(re);
  assert.ok(match, `Could not locate GDScript array ${constName}`);
  const ids = [];
  for (const m of match[1].matchAll(/\{"id":\s*"([^"]+)"/g)) {
    ids.push(m[1]);
  }
  return ids;
}

function parseGdStringArray(src, constName) {
  const re = new RegExp(`const\\s+${constName}(?:\\s*:\\s*Array)?\\s*=\\s*\\[([\\s\\S]*?)\\n\\]`);
  const match = src.match(re);
  assert.ok(match, `Could not locate GDScript string array ${constName}`);
  const ids = [];
  for (const m of match[1].matchAll(/"([^"]+)"/g)) {
    ids.push(m[1]);
  }
  return ids;
}

function srgbLuminance(hexNum) {
  const r = (hexNum >>> 16) & 255;
  const g = (hexNum >>> 8) & 255;
  const b = hexNum & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function gridFingerprint(grid, bounds = null) {
  const x0 = bounds ? bounds.x0 : 0;
  const x1 = bounds ? bounds.x1 : grid.dimX - 1;
  const y0 = bounds ? bounds.y0 : 0;
  const y1 = bounds ? bounds.y1 : grid.dimY - 1;
  const z0 = bounds ? bounds.z0 : 0;
  const z1 = bounds ? bounds.z1 : grid.dimZ - 1;
  let h1 = 2166136261 >>> 0;
  let h2 = 0x811c9dc5 >>> 0;
  let count = 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const v = grid.get(x, y, z) >>> 0;
        if (v !== 0) count += 1;
        h1 ^= v;
        h1 = Math.imul(h1, 16777619) >>> 0;
        h2 ^= ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ v) >>> 0;
        h2 = Math.imul(h2, 16777619) >>> 0;
      }
    }
  }
  return `${count}:${h1.toString(16)}:${h2.toString(16)}`;
}

function countMatVoxels(grid, matKey, bounds = null) {
  const matId = grid.materialKeys.indexOf(matKey) + 1;
  if (matId <= 0) return 0;
  const x0 = bounds ? bounds.x0 : 0;
  const x1 = bounds ? bounds.x1 : grid.dimX - 1;
  const y0 = bounds ? bounds.y0 : 0;
  const y1 = bounds ? bounds.y1 : grid.dimY - 1;
  const z0 = bounds ? bounds.z0 : 0;
  const z1 = bounds ? bounds.z1 : grid.dimZ - 1;
  let n = 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const v = grid.get(x, y, z);
        if (v !== 0 && ((v >>> 24) & 0xff) === matId) n += 1;
      }
    }
  }
  return n;
}

function extractMatBounds(grid, matKey) {
  const matId = grid.materialKeys.indexOf(matKey) + 1;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let count = 0;
  for (let y = 0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (v !== 0 && ((v >>> 24) & 0xff) === matId) {
          count += 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { count, minX, maxX, minY, maxY, minZ, maxZ };
}

test('1. Hygiene: zero three imports in pure avatar core modules, zero matte_voxel, zero spaced middots or Unicode emoji', () => {
  const pureAvatarCoreFiles = [
    'src/avatar/AppearanceComponents.js',
    'src/avatar/AppearancePalette.js',
    'src/avatar/RaceAppearanceAdapter.js',
    'src/avatar/raceFacialExpressionData.js',
    'src/avatar/HeadModule.js',
    'src/avatar/HumanoidBodyCage.js',
    'src/avatar/ReusableHumanoidAnatomyCore.js',
    'src/avatar/CharacterAssembler.js',
    'src/avatar/ExpressionBinding.js',
    'src/avatar/SteppeNomadBody.js',
    'src/avatar/SteppeNomadDeel.js',
    'src/avatar/SteppeNomadFalconer.js',
  ];
  for (const rel of pureAvatarCoreFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.ok(
      !/^\s*import\s+[^;]*from\s+['"]three(?:\/[^'"]*)?['"]/m.test(src),
      `Forbidden three import in ${rel}`
    );
  }

  assert.equal(OPTION3_MAT_KEYS.includes('matte_voxel'), false, 'OPTION3_MAT_KEYS must not contain matte_voxel');
  const built = buildOption3HeadGrid({ gender: 'male', hairstyleId: 'tousled_bangs' });
  assert.equal(built.grid.materialKeys.includes('matte_voxel'), false, 'Built Option-3 grid must not include matte_voxel');

  const checkedFiles = [
    'src/avatar/AppearanceComponents.js',
    'src/avatar/AppearancePalette.js',
    'src/avatar/RaceAppearanceAdapter.js',
    'src/avatar/raceFacialExpressionData.js',
    'src/engine/hybrid/FacialExpressionLayer3D.js',
    'godot/scripts/studio_stage_cosmetics.gd',
    'godot/scripts/facial_channels.gd',
    'godot/scripts/character_customizer.gd',
    'godot/scripts/studio_ui.gd',
    'godot/scripts/npc_appearance_presenter.gd',
  ];
  for (const rel of checkedFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${rel}`);
    assert.equal(containsUnicodeEmoji(src), false, `Forbidden Unicode emoji in ${rel}`);
  }
});

test('2. Exact JS <-> Godot catalog ID parity across all V7 Hybrid Final Option-3 axes', () => {
  const cosGd = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/studio_stage_cosmetics.gd'), 'utf8');
  const fcGd = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/facial_channels.gd'), 'utf8');

  assert.deepEqual(OPTION3_FACE_SHAPES_8.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_FACE_SHAPES'));
  assert.equal(OPTION3_FACE_SHAPES_8.length, 8);

  assert.deepEqual(OPTION3_HAIRSTYLES_24.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_HAIRSTYLES'));
  assert.equal(OPTION3_HAIRSTYLES_24.length, 24);

  assert.deepEqual(OPTION3_EYE_STYLES_16.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_EYE_SHAPES'));
  assert.equal(OPTION3_EYE_STYLES_16.length, 16);

  assert.deepEqual(OPTION3_EYEBROWS_12.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_EYEBROWS'));
  assert.equal(OPTION3_EYEBROWS_12.length, 12);

  assert.deepEqual(OPTION3_NOSES_10.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_NOSES'));
  assert.equal(OPTION3_NOSES_10.length, 10);

  assert.deepEqual(OPTION3_MOUTHS_10.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_MOUTHS'));
  assert.equal(OPTION3_MOUTHS_10.length, 10);

  assert.deepEqual(OPTION3_BEARDS_8.map((x) => x.id), parseGdDictKeys(cosGd, 'OPTION3_BEARDS'));
  assert.equal(OPTION3_BEARDS_8.length, 8);

  assert.deepEqual(OPTION3_HAIR_COLORS_16.map((x) => x.id), parseGdArrayIds(cosGd, 'OPTION3_HAIR_COLORS'));
  assert.equal(OPTION3_HAIR_COLORS_16.length, 16);

  assert.deepEqual(OPTION3_IRIS_COLORS_16.map((x) => x.id), parseGdArrayIds(cosGd, 'OPTION3_IRIS_COLORS'));
  assert.equal(OPTION3_IRIS_COLORS_16.length, 16);

  assert.deepEqual(OPTION3_LIP_COLORS_12.map((x) => x.id), parseGdArrayIds(cosGd, 'OPTION3_LIP_COLORS'));
  assert.equal(OPTION3_LIP_COLORS_12.length, 12);

  assert.deepEqual([...OPTION3_EXPRESSION_IDS], parseGdStringArray(fcGd, 'OPTION3_EXPRESSION_IDS'));
  assert.deepEqual([...OPTION3_EXPRESSION_IDS_12], [...OPTION3_EXPRESSION_IDS]);
  assert.equal(OPTION3_EXPRESSION_IDS.length, 12);
});

test('3. Default eye style, hair-harmonized eyebrows, and clean smooth macro facial skin', () => {
  assert.equal(OPTION3_DEFAULT_EYE_STYLE_ID, 'standard_almond_4x2');
  const defEye = OPTION3_EYE_STYLES_16.find((e) => e.id === OPTION3_DEFAULT_EYE_STYLE_ID);
  assert.ok(defEye && defEye.w === 4 && defEye.h === 2 && defEye.styleGroup === 'balanced');

  const defaultBuilt = buildOption3HeadGrid({ gender: 'male' });
  assert.equal(defaultBuilt.resolved.eyeStyleId, 'standard_almond_4x2');

  // Blonde, silver, and copper/red hair must produce softer non-black harmonized brows
  const skinHex = '#f0c5a5';
  const blonde = deriveHarmonizedFacialColors(skinHex, '#cfa052');
  const silver = deriveHarmonizedFacialColors(skinHex, '#b8c0cb');
  const red = deriveHarmonizedFacialColors(skinHex, '#9b2a2a');
  const black = deriveHarmonizedFacialColors(skinHex, '#242022');

  assert.ok(srgbLuminance(blonde.browMain) > 0.30, `Blonde brow too dark: ${blonde.browMainHex}`);
  assert.ok(srgbLuminance(silver.browMain) > 0.35, `Silver brow too dark: ${silver.browMainHex}`);
  assert.ok(srgbLuminance(red.browMain) > 0.14 && ((red.browMain >>> 16) & 255) > ((red.browMain >>> 8) & 255), `Red brow should stay warm: ${red.browMainHex}`);
  assert.ok(srgbLuminance(blonde.browMain) > srgbLuminance(black.browMain) + 0.15, 'Blonde brow must be clearly lighter than black-hair brow');

  // Verify smooth facial skin has ZERO speckly random per-voxel jitter on forehead & cheeks
  const cleanHead = buildOption3HeadGrid({
    gender: 'female',
    faceShapeId: 'oval_balanced',
    hairstyleId: 'clean_shaved',
    expressionId: 'neutral',
    skinToneHex: '#eec5a4',
  });
  const g = cleanHead.grid;
  // Bilateral front skin symmetry across x=12..16 vs x=17..21 on clean forehead (ly=14,15) and mid-cheek (ly=5,6)
  for (const ly of [5, 6, 14, 15]) {
    const y = 8 + ly;
    for (let dx = 1; dx <= 5; dx += 1) {
      const lx = 17 - dx;
      const rx = 16 + dx;
      assert.equal(
        g.get(lx, y, 26),
        g.get(rx, y, 26),
        `Expected smooth bilaterally symmetric skin at ly=${ly}, dx=${dx} (zero random speckle)`
      );
    }
  }
  // Smooth forehead front strip (x=13..20, y=8+14, z=26) must have <= 2 distinct smooth values (never noisy speckle)
  const foreheadCols = new Set();
  for (let x = 13; x <= 20; x += 1) {
    const v = g.get(x, 8 + 14, 26);
    if (v !== 0) foreheadCols.add(v & 0xffffff);
  }
  assert.ok(foreheadCols.size <= 2, `Forehead skin should be smooth macro shading, got ${foreheadCols.size} distinct colors`);
});

test('4. All 24 Option-A hairstyles build cleanly with distinct silhouettes and fuller lateral side volume', () => {
  const signatures = new Set();
  const lowLateralExempt = new Set(['clean_shaved', 'raider_mohawk']);

  for (const h of OPTION3_HAIRSTYLES_24) {
    const built = buildOption3HeadGrid({
      gender: h.genderHint === 'female' ? 'female' : 'male',
      faceShapeId: 'oval_balanced',
      hairstyleId: h.id,
      hairColorId: 'chestnut_warm',
      expressionId: 'neutral',
    });
    assert.equal(built.resolved.hairstyleId, h.id);
    const hb = extractMatBounds(built.grid, 'hair_strand');
    const fp = gridFingerprint(built.grid);
    signatures.add(fp);

    if (h.id === 'clean_shaved') {
      continue;
    }
    assert.ok(hb.count >= 250, `Hairstyle ${h.id} has too few hair voxels: ${hb.count}`);
    if (!lowLateralExempt.has(h.id)) {
      assert.ok(
        hb.minX <= 8 && hb.maxX >= 25,
        `Hairstyle ${h.id} lacks fuller lateral side volume: minX=${hb.minX}, maxX=${hb.maxX} (expected minX <= 8 && maxX >= 25)`
      );
    }
  }
  assert.equal(signatures.size, 24, `All 24 hairstyles must produce distinct voxel silhouettes (got ${signatures.size})`);
});

test('5. All 16 eye styles are 100% orthogonal to iris colors (including pixel_dot_2x2 & pixel_tall_1x2)', () => {
  const styleSignatures = new Set();
  const eyeBox = { x0: 10, x1: 23, y0: 14, y1: 19, z0: 24, z1: 26 };

  for (const eye of OPTION3_EYE_STYLES_16) {
    const blue = buildOption3HeadGrid({
      gender: 'female',
      faceShapeId: 'oval_balanced',
      hairstyleId: 'clean_shaved',
      eyeStyleId: eye.id,
      irisColorId: 'sapphire_blue',
      expressionId: 'neutral',
    });
    const crimson = buildOption3HeadGrid({
      gender: 'female',
      faceShapeId: 'oval_balanced',
      hairstyleId: 'clean_shaved',
      eyeStyleId: eye.id,
      irisColorId: 'crimson_ruby',
      expressionId: 'neutral',
    });
    const gold = buildOption3HeadGrid({
      gender: 'female',
      faceShapeId: 'oval_balanced',
      hairstyleId: 'clean_shaved',
      eyeStyleId: eye.id,
      irisColorId: 'amber_gold',
      expressionId: 'neutral',
    });

    const fpBlue = gridFingerprint(blue.grid, eyeBox);
    const fpCrimson = gridFingerprint(crimson.grid, eyeBox);
    const fpGold = gridFingerprint(gold.grid, eyeBox);

    assert.notEqual(fpBlue, fpCrimson, `Eye style ${eye.id} did not react to irisColorId change (blue vs crimson)`);
    assert.notEqual(fpBlue, fpGold, `Eye style ${eye.id} did not react to irisColorId change (blue vs gold)`);
    assert.notEqual(fpCrimson, fpGold, `Eye style ${eye.id} did not react to irisColorId change (crimson vs gold)`);
    styleSignatures.add(fpBlue);
  }
  assert.equal(styleSignatures.size, 16, `All 16 eye styles must produce distinct eye-region voxels (got ${styleSignatures.size})`);
});

test('6. Creature-style live blink shutter (stages 0..3) vs resting Option-A blink_closed across all eye groups', () => {
  const testEyeStyles = ['pixel_soft_3x2', 'fox_slanted_4x2', 'standard_almond_4x2', 'rpg_luminous_4x3'];
  const eyeBox = { x0: 10, x1: 23, y0: 14, y1: 19, z0: 25, z1: 26 };

  for (const eyeStyleId of testEyeStyles) {
    const stages = [0.0, 0.33, 0.67, 1.0].map((p) =>
      buildOption3HeadGrid({
        gender: 'female',
        faceShapeId: 'oval_balanced',
        hairstyleId: 'clean_shaved',
        eyeStyleId,
        irisColorId: 'sapphire_blue',
        expressionId: 'neutral',
        blinkProgress: p,
      })
    );
    const restingClosed = buildOption3HeadGrid({
      gender: 'female',
      faceShapeId: 'oval_balanced',
      hairstyleId: 'clean_shaved',
      eyeStyleId,
      irisColorId: 'sapphire_blue',
      expressionId: 'blink_closed',
      blinkProgress: 0.0,
    });

    assert.equal(stages[0].resolved.blinkMode, 'open');
    assert.equal(stages[0].resolved.catchlightOccluded, false);
    for (let s = 1; s <= 3; s += 1) {
      assert.equal(stages[s].resolved.blinkMode, 'creature_shutter', `${eyeStyleId} stage ${s} must be creature_shutter`);
      assert.equal(stages[s].resolved.catchlightOccluded, true, `${eyeStyleId} stage ${s} must occlude catchlight`);
    }

    // Zero iris/cornea leak on Z_FACE (and recessed Z_FACE - 1) at full creature-shutter closure (stage 3)
    const corneaAtClosed = countMatVoxels(stages[3].grid, 'eye_cornea', { x0: 10, x1: 23, y0: 15, y1: 18, z0: 25, z1: 26 });
    const runeAtClosed = countMatVoxels(stages[3].grid, 'emissive_rune', { x0: 10, x1: 23, y0: 15, y1: 18, z0: 25, z1: 26 });
    assert.equal(corneaAtClosed + runeAtClosed, 0, `${eyeStyleId} leaked iris/cornea voxels at blinkProgress=1.0`);

    // Resting blink_closed uses closed_expression (Option-A soft curved lashes) and differs visually from creature shutter!
    assert.equal(restingClosed.resolved.blinkMode, 'closed_expression');
    assert.equal(restingClosed.resolved.catchlightOccluded, true);
    assert.notEqual(
      gridFingerprint(stages[3].grid, eyeBox),
      gridFingerprint(restingClosed.grid, eyeBox),
      `${eyeStyleId}: creature-shutter closed blink must differ visually from Option-A resting blink_closed`
    );
  }

  // Also verify preset helper directly
  const liveSample = resolveOption3ExpressionPreset('neutral', { blinkProgress: 0.67 });
  assert.equal(liveSample.blinkMode, 'creature_shutter');
  assert.equal(liveSample.catchlightOccluded, true);
  const restSample = resolveOption3ExpressionPreset('blink_closed', { blinkProgress: 0.0 });
  assert.equal(restSample.blinkMode, 'closed_expression');
  assert.equal(restSample.effectiveShutterRows, 3);
});

test('7. All 12 expressions produce distinct facial voxel signatures & smooth smirk brow continuity (|dy| <= 1)', () => {
  const faceBox = { x0: 10, x1: 23, y0: 9, y1: 22, z0: 25, z1: 27 };
  const sigs = new Set();

  for (const exprId of OPTION3_EXPRESSION_IDS_12) {
    const built = buildOption3HeadGrid({
      gender: 'male',
      faceShapeId: 'angular_heroic',
      hairstyleId: 'clean_shaved',
      eyeStyleId: 'standard_almond_4x2',
      eyebrowId: 'sword_angled',
      irisColorId: 'sapphire_blue',
      expressionId: exprId,
    });
    sigs.add(gridFingerprint(built.grid, faceBox));
  }
  assert.equal(sigs.size, 12, `All 12 expressions must yield distinct facial voxel signatures (got ${sigs.size})`);

  // Verify smirk right & left eyebrow horizontal continuity |dy| <= 1 (zero staircase break!)
  const smirkHead = buildOption3HeadGrid({
    gender: 'male',
    faceShapeId: 'angular_heroic',
    hairstyleId: 'clean_shaved',
    eyeStyleId: 'standard_almond_4x2',
    eyebrowId: 'soft_straight',
    expressionId: 'smirk',
  });
  const g = smirkHead.grid;
  const hairMatId = g.materialKeys.indexOf('hair_strand') + 1;
  for (const [xStart, xEnd] of [[10, 15], [18, 23]]) {
    const colAvgYs = [];
    for (let x = xStart; x <= xEnd; x += 1) {
      const ys = [];
      for (let y = 18; y <= 23; y += 1) {
        const v = g.get(x, y, 26);
        if (v !== 0 && ((v >>> 24) & 0xff) === hairMatId) ys.push(y);
      }
      if (ys.length > 0) {
        colAvgYs.push(ys.reduce((a, b) => a + b, 0) / ys.length);
      }
    }
    assert.ok(colAvgYs.length >= 3, `Expected visible brow columns in [${xStart}..${xEnd}] for smirk`);
    for (let i = 1; i < colAvgYs.length; i += 1) {
      assert.ok(
        Math.abs(colAvgYs[i] - colAvgYs[i - 1]) <= 1.0,
        `Broken smirk brow step between adjacent columns: ${colAvgYs[i - 1]} -> ${colAvgYs[i]}`
      );
    }
  }
});

test('8. FacialExpressionRig (FacialExpressionLayer3D) supports harmonized brows, creature-style blink shutter, and Option-A resting blink_closed', () => {
  const layer = new FacialExpressionRig({
    raceId: 'c2_rc_race_morningstar_human',
    skinHex: 0xf0c5a5,
    hairHex: 0xcfa052, // honey blonde
    harmonizeBrowWithHair: true,
    seed: 42,
  });

  // Harmonized brow color matches SSOT derivation (lighter warm caramel, NOT harsh black)
  const expectedHarm = deriveHarmonizedFacialColors(0xf0c5a5, 0xcfa052);
  assert.equal(layer._materials.brow.color.getHex(), expectedHarm.browMain);
  assert.ok(srgbLuminance(layer._materials.brow.color.getHex()) > 0.30);

  // Trigger live creature-style blink shutter -> closedLash stays hidden, blinkMode == creature_shutter
  layer.setExpression(OPTION3_EXPRESSION_STATES.NEUTRAL, 1.0);
  layer.triggerBlink();
  layer.update(0.06); // near peak of 0.14s blink
  const liveState = layer.getOption3ChannelState();
  assert.equal(liveState.blinkMode, 'creature_shutter');
  assert.ok(liveState.blinkProgress > 0.5, `Expected high live blinkProgress, got ${liveState.blinkProgress}`);
  assert.equal(liveState.catchlightOccluded, true);
  assert.equal(layer.leftEye.closedLash.visible, false, 'Live creature-style blink must NOT show dark closedLash bar');
  assert.equal(layer.rightEye.closedLash.visible, false);

  // Advance past blink completion, then switch to resting `blink_closed` -> Option-A soft curved lash visible!
  layer.update(0.25);
  layer.setExpression(OPTION3_EXPRESSION_STATES.BLINK_CLOSED, 1.0);
  for (let i = 0; i < 30; i += 1) layer.update(0.05);
  const closedState = layer.getOption3ChannelState();
  assert.equal(closedState.blinkMode, 'closed_expression');
  assert.equal(closedState.catchlightOccluded, true);
  assert.equal(layer.leftEye.closedLash.visible, true, 'Resting blink_closed must show Option-A curved closedLash');
  assert.equal(layer.rightEye.closedLash.visible, true);

  layer.dispose();
});

test('9. generateDeterministicNpcOption3Crowd yields 24/24 unique deterministic NPCs spanning all 4 eye groups & rich axes', () => {
  const crowdA = generateDeterministicNpcOption3Crowd(24, 'freeport_plaza_v7');
  const crowdB = generateDeterministicNpcOption3Crowd(24, 'freeport_plaza_v7');

  assert.equal(crowdA.ok, true);
  assert.equal(crowdA.count, 24);
  assert.equal(crowdA.uniqueComboCount, 24, `Expected 24/24 unique NPCs, got ${crowdA.uniqueComboCount}`);
  assert.deepEqual(
    crowdA.specs.map((s) => s.comboKey),
    crowdB.specs.map((s) => s.comboKey),
    'NPC crowd generation must be strictly deterministic'
  );

  for (const grp of ['pixel', 'narrow', 'balanced', 'rpg_exotic']) {
    assert.ok(crowdA.eyeStyleGroupCounts[grp] >= 1, `Expected >= 1 NPC in eye style group '${grp}'`);
  }

  const hairSet = new Set(crowdA.specs.map((s) => s.hairstyleId));
  const faceSet = new Set(crowdA.specs.map((s) => s.faceShapeId));
  const irisSet = new Set(crowdA.specs.map((s) => s.irisColorId));
  assert.ok(hairSet.size >= 12, `Expected >= 12 distinct hairstyles in 24-NPC crowd, got ${hairSet.size}`);
  assert.ok(faceSet.size >= 6, `Expected >= 6 distinct face shapes in 24-NPC crowd, got ${faceSet.size}`);
  assert.ok(irisSet.size >= 8, `Expected >= 8 distinct iris colors in 24-NPC crowd, got ${irisSet.size}`);

  // Single spec smoke check
  const single = generateDeterministicNpcOption3Spec('merchant_01', { raceId: 'wood_elf' });
  assert.equal(single.faceStyle, 'v7_option3');
  assert.equal(single.elvenEars, true);
});

test('10. HUMANOID_V7_OPTION3_SPEC.md and data/asset_standards/humanoids.v1.json stay valid and synchronized', () => {
  const specMd = fs.readFileSync(path.join(REPO_ROOT, 'specs/assets/HUMANOID_V7_OPTION3_SPEC.md'), 'utf8');
  const humanoidsJson = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/asset_standards/humanoids.v1.json'), 'utf8')
  );

  const o3 = humanoidsJson.v7Option3Standard?.option3HeadAndFace;
  assert.ok(o3, 'Missing v7Option3Standard.option3HeadAndFace');
  assert.equal(o3.defaultEyeStyleId, 'standard_almond_4x2');
  assert.equal(o3.eyeStyleDecoupledFromIrisColor, true);
  assert.equal(o3.blinkContract.liveBlinkMode, 'creature_shutter');
  assert.equal(o3.blinkContract.restingClosedMode, 'closed_expression');
  assert.deepEqual(o3.orthogonalPresetCounts, {
    faceShapes: 8,
    hairstyles: 24,
    eyeStyles: 16,
    irisColors: 16,
    eyebrows: 12,
    noses: 10,
    mouths: 10,
    lipColors: 12,
    beards: 8,
    hairColors: 16,
    expressions: 12,
  });

  for (const token of [
    'standard_almond_4x2',
    'OPTION3_HAIRSTYLES_24',
    'OPTION3_EYE_STYLES_16',
    'creature_shutter',
    'closed_expression',
    'generateDeterministicNpcOption3Crowd',
    'low_side_braid',
    'double_buns',
    'undercut_quiff',
    'curtain_wolf',
  ]) {
    assert.ok(specMd.includes(token), `HUMANOID_V7_OPTION3_SPEC.md missing expected token: ${token}`);
  }
});

test('11. Anatomical sub-chin & upper-neck warm AO separates chin cleanly off neck across skin tones & all 8 face shapes', () => {
  const luma = (hex) => {
    const r = (hex >>> 16) & 255;
    const g = (hex >>> 8) & 255;
    const b = hex & 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const skinTones = ['#f4d3b8', '#e4b590', '#c68c63', '#6d432c'];
  for (const toneHex of skinTones) {
    const baseNum = parseInt(toneHex.slice(1), 16);
    const derived = deriveHarmonizedFacialColors(toneHex, '#663c26');
    const drop = 1 - luma(derived.subChinAo) / luma(baseNum);
    assert.ok(drop >= 0.14 && drop <= 0.24, `${toneHex}: subChinAo luma drop ${(drop * 100).toFixed(1)}% outside 14-24%`);
    const subR = (derived.subChinAo >>> 16) & 255;
    const subB = derived.subChinAo & 255;
    const baseR = (baseNum >>> 16) & 255;
    const baseB = baseNum & 255;
    assert.ok(subR / Math.max(1, subB) >= baseR / Math.max(1, baseB), `${toneHex}: subChinAo must stay warm (never cool grey)`);

    // Verify V7 neck segment carries smooth warm sub-chin AO ramp from top (under chin) to collarbone (y=0)
    const seg = buildV7HumanoidSegments({ gender: 'male', palette: { skin: baseNum } });
    const ng = seg.segments.neck.grid;
    const cx = Math.floor(ng.dimX * 0.5);
    const frontZ = ng.dimZ - 1;
    const topUnderChin = ng.get(cx, ng.dimY - 3, frontZ) & 0xffffff;
    const midNeck = ng.get(cx, ng.dimY - 4, frontZ) & 0xffffff;
    const baseTendon = ng.get(Math.min(ng.dimX - 2, cx + 1), 0, frontZ) & 0xffffff;
    const upperDrop = 1 - luma(topUnderChin) / luma(baseNum);
    assert.ok(upperDrop >= 0.14 && upperDrop <= 0.24, `${toneHex}: upper neck AO drop ${(upperDrop * 100).toFixed(1)}% outside 14-24%`);
    assert.ok(luma(topUnderChin) < luma(midNeck), `${toneHex}: upper neck must be darker than mid neck`);
    assert.ok(luma(midNeck) < luma(baseTendon), `${toneHex}: mid neck must taper lighter toward clavicle base`);
  }

  // Verify chin cleanly overhangs front neck by >= 2 micro-voxels (>= 2.5 cm) across ALL 8 face shapes
  const maleBody = buildV7HumanoidSegments({ gender: 'male' });
  const neckFrontZ = (maleBody.dims.vox.neckW * 0.5) * maleBody.dims.handPitchM;
  const headOffsetZ = 0.008 * maleBody.dims.headPitchScale;
  for (const f of OPTION3_FACE_SHAPES_8) {
    const built = buildOption3HeadGrid({ faceShapeId: f.id, hairstyleId: 'clean_shaved', gender: 'male' });
    let maxChinZ = -1;
    const yChin = 8 + 1;
    for (let x = 14; x <= 19; x += 1) {
      for (let z = built.grid.dimZ - 1; z >= 18; z -= 1) {
        if (built.grid.get(x, yChin, z) !== 0) {
          if (z > maxChinZ) maxChinZ = z;
          break;
        }
      }
    }
    const chinWorldZ = (maxChinZ + 1 - built.pivot[2]) * 0.0125 + headOffsetZ;
    const overhangM = chinWorldZ - neckFrontZ;
    assert.ok(
      overhangM >= 0.025,
      `Face ${f.id} chin overhang ${(overhangM * 100).toFixed(2)} cm must be >= 2.5 cm (2 micro-voxels)`
    );
  }
});
