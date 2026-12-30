#!/usr/bin/env node
// Bake the same Rev C3 components used by the avatar editor. Keep the
// original material boundaries, voxel AO, socket offsets and hair variants.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import {
  FACE_PRESET_IDS,
  FACE_STYLE_IDS,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  NOSE_STYLE_IDS,
  MOUTH_STYLE_IDS,
  HEAD_MATERIAL_KEYS,
  buildStandaloneHeadModule,
} from '../../../src/avatar/HeadModule.js';
import * as parts from '../../../src/avatar/AppearanceComponents.js';
import { createMeterVoxelBrush } from '../../../src/avatar/ReusableHumanoidAnatomyCore.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../src/core/VoxelCraftKernel.js';
import { writeGlb } from '../lib/glb-writer.mjs';
import { heroBundle } from '../export-hero-wardrobe.mjs';
import { buildHeroBody } from '../../../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../../../src/avatar/hero/HeroOutfits.js';

const output = new URL('../../../godot/data/studio_parts_v1.json', import.meta.url);
const bake = {
  version: 1,
  faceStyles: [...FACE_STYLE_IDS],
  faceOffsets: {},
  styleFaceOffsets: { planar_noir: {} },
  parts: {},
  styleParts: { planar_noir: {} },
};
// The development export directory is gitignored. Ship one compressed copy
// of the audited, authored cells so a fresh checkout can still run HeroFit.
const body = buildHeroBody({ ears: 'human' });
const hero = heroBundle('lion', body, buildHeroOutfit('lion', body));
const authored = Buffer.from(JSON.stringify(hero));
bake.hero = {
  bytes: authored.length, gzip: gzipSync(authored, { level: 9 }).toString('base64'),
  garmentIds: hero.fitInput.garments.map(g => g.id),
};
const palette = {
  skinToneHex: 0xf2f2f2, hairColorHex: 0xbcbcbc, eyebrowColorHex: 0xdddddd,
  beardColorHex: 0xbbbbbb, eyeIrisHex: 0xb2b2b2,
};

// meshWithBakedAO centres on occupied bounds. Undo just this centring so
// different hair lengths and asymmetrical silhouettes share one chin origin.
function mesh({ grid, cx, cz }, chinY, zOffset = 0, normalBiasMeters = 0, biasMaterials = null) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < grid.cells.length; i++) {
    if (!grid.cells[i]) continue;
    const p = [i % grid.dimX, Math.floor(i / (grid.dimX * grid.dimZ)), Math.floor(i / grid.dimX) % grid.dimZ];
    for (let axis = 0; axis < 3; axis++) {
      min[axis] = Math.min(min[axis], p[axis]);
      max[axis] = Math.max(max[axis], p[axis]);
    }
  }
  const origin = [cx, chinY, cz - zOffset];
  const offset = origin.map((v, i) => ((min[i] + max[i] + 1) / 2 - v) * grid.voxelSizeMeters);
  const { buffers } = grid.meshWithBakedAO({ pivotOrigin: 'center', heightGroundShade: 0 });
  for (const buf of buffers) {
    const applyBias = normalBiasMeters > 0 && (!biasMaterials || biasMaterials.has(buf.materialKey));
    for (let i = 0; i < buf.positions.length; i++) {
      buf.positions[i] += offset[i % 3] + (applyBias ? buf.normals[i] * normalBiasMeters : 0);
      // The sculptor stores sRGB, GLTF vertex colours are linear.
      buf.colors[i] = buf.colors[i] ** 2.2;
    }
  }
  return buffers;
}

function makePatchGrid(source) {
  return new VoxelCraftGrid(source.grid.dimX, source.grid.dimY, source.grid.dimZ, {
    voxelSizeMeters: source.grid.voxelSizeMeters,
    materialKeys: [...source.grid.materialKeys],
  });
}

function isolateIrisInGrid(grid, irisHex) {
  const iris = new Set([shadeColorHex(irisHex, 0.56, -0.04), shadeColorHex(irisHex, 1.32, 0.08)]);
  const tintIndex = grid.materialKeys.push('eye_iris');
  for (let i = 0; i < grid.cells.length; i++) {
    const value = grid.cells[i];
    if ((value >>> 24) === 30 && iris.has(value & 0xffffff)) {
      grid.cells[i] = (tintIndex << 24) | (value & 0xffffff);
    }
  }
}

function encode(key, buffers) {
  assert.ok(buffers.length, 'No geometry for ' + key);
  const nodes = buffers.map(buf => ({
    name: buf.materialKey,
    buffers: [buf.materialKey === 'eye_iris' ? { ...buf, materialKey: 'eye_cornea' } : buf],
  }));
  const raw = writeGlb({ name: 'StudioPart', nodes });
  bake.parts[key] = { bytes: raw.length, glb: gzipSync(raw, { level: 9 }).toString('base64') };
}

const OVERLAY_BIAS_M = 0.00045;
const OVERLAY_BIAS_MATS = new Set(['skin_living', 'eyelid_skin']);

let referenceEyeYBot = null;
for (const facePresetId of FACE_PRESET_IDS) {
  const head = buildStandaloneHeadModule({ ...palette, facePresetId });
  if (referenceEyeYBot === null) referenceEyeYBot = head.meta.faceMetrics.yBot;
  bake.faceOffsets[facePresetId] = {
    yOffsetV: head.meta.faceMetrics.yBot - referenceEyeYBot,
  };
  const plain = mesh(head, 4);
  assert.ok(plain.some(p => p.materialKey === 'eye_cornea') && plain.some(p => p.materialKey === 'eyelid_skin'));
  encode(facePresetId, plain.filter(p => p.materialKey !== 'eye_cornea'));
  // Isolate the iris tint inside the original cornea channel. Tinting the
  // entire eye also paints the sclera, catchlight and pupil with iris colour.
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const eye = buildStandaloneHeadModule({ ...palette, facePresetId, eyePupilStyle });
    isolateIrisInGrid(eye.grid, palette.eyeIrisHex);
    const eyes = mesh(eye, 4).filter(p => ['eye_iris', 'eye_cornea'].includes(p.materialKey));
    assert.equal(eyes.length, 2);
    encode(facePresetId + '/eyes/' + eyePupilStyle, eyes);
  }
  // Bake each surface mark as a compact delta patch of only the tinted voxels
  // so studio_parts_v1.json stays well under 8 MB while preserving exact per-face fit.
  const original = head.grid.cells.slice();
  for (const markId of parts.TATTOO_SCAR_IDS) {
    head.grid.cells.set(original);
    const mark = parts.applySurfaceMarkOverlay({ ...head, vs: 0.01 }, { markId, faceMetrics: head.meta.faceMetrics });
    assert.ok(mark.voxelsTinted, 'Missing mark ' + markId);
    const patchGrid = makePatchGrid(head);
    for (let i = 0; i < original.length; i++) {
      const tv = head.grid.cells[i];
      if (tv !== original[i]) {
        patchGrid.cells[i] = tv;
      }
    }
    const patchBuffers = mesh(
      { grid: patchGrid, cx: head.cx, cz: head.cz },
      4,
      0,
      0.0005,
      OVERLAY_BIAS_MATS
    );
    encode(facePresetId + '/' + markId, patchBuffers);
  }
}

// Compact regional feature patches derived from canonical Rev C3 head deltas so
// any of the 8 faces combines cleanly with any eye shape, nose style, or mouth style.
const canonicalBase = buildStandaloneHeadModule({
  ...palette,
  facePresetId: 'steppe_heroic_01',
  eyeShapeId: 'almond_neutral_01',
  noseStyleId: 'straight_classic_01',
  mouthStyleId: 'balanced_neutral_01',
});
const baseFm = canonicalBase.meta.faceMetrics;

for (const eyeShapeId of EYE_SHAPE_IDS) {
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const baseEye = buildStandaloneHeadModule({
      ...palette,
      facePresetId: 'steppe_heroic_01',
      eyeShapeId: 'almond_neutral_01',
      eyePupilStyle,
    });
    const targetEye = buildStandaloneHeadModule({
      ...palette,
      facePresetId: 'steppe_heroic_01',
      eyeShapeId,
      eyePupilStyle,
    });
    const patchGrid = makePatchGrid(targetEye);
    const { dimX, dimY, dimZ } = targetEye.grid;
    for (let y = 0; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const tv = targetEye.grid.get(x, y, z);
          if (!tv) continue;
          const matId = (tv >>> 24) & 0xff;
          const bv = baseEye.grid.get(x, y, z);
          const inEyeRegion = y >= baseFm.yBot - 2 && y <= baseFm.yTop + 3 && Math.abs(x - targetEye.cx) <= 7 && z >= targetEye.cz + baseFm.corneaZ - 1;
          if (matId === 30 || (inEyeRegion && tv !== bv)) {
            patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
          }
        }
      }
    }
    isolateIrisInGrid(patchGrid, palette.eyeIrisHex);
    const patchBuffers = mesh(
      { grid: patchGrid, cx: targetEye.cx, cz: targetEye.cz },
      4,
      0,
      OVERLAY_BIAS_M,
      OVERLAY_BIAS_MATS
    );
    assert.ok(patchBuffers.some(p => p.materialKey === 'eye_iris'), 'Missing eye_iris in eye_shape ' + eyeShapeId);
    assert.ok(patchBuffers.some(p => p.materialKey === 'eye_cornea'), 'Missing eye_cornea in eye_shape ' + eyeShapeId);
    encode('eye_shape/' + eyeShapeId + '/' + eyePupilStyle, patchBuffers);
  }
}

for (const noseStyleId of NOSE_STYLE_IDS) {
  const targetNose = buildStandaloneHeadModule({
    ...palette,
    facePresetId: 'steppe_heroic_01',
    noseStyleId,
  });
  const patchGrid = makePatchGrid(targetNose);
  const { dimX, dimY, dimZ } = targetNose.grid;
  const fzIdx = targetNose.cz + baseFm.fzV;
  for (let y = baseFm.yBot - 5; y <= baseFm.yTop + 2; y++) {
    for (let z = fzIdx; z <= fzIdx + 3 && z < dimZ; z++) {
      for (let x = targetNose.cx - 3; x <= targetNose.cx + 3; x++) {
        const tv = targetNose.grid.get(x, y, z);
        if (!tv) continue;
        const bv = canonicalBase.grid.get(x, y, z);
        const keepDefault = noseStyleId === 'straight_classic_01' && (z >= fzIdx + 1 || (Math.abs(x - targetNose.cx) <= 1 && y >= baseFm.yBot - 4 && y <= baseFm.yTop));
        if (keepDefault || z >= fzIdx + 1 || tv !== bv) {
          patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
        }
      }
    }
  }
  encode(
    'nose/' + noseStyleId,
    mesh({ grid: patchGrid, cx: targetNose.cx, cz: targetNose.cz }, 4, 0, OVERLAY_BIAS_M, OVERLAY_BIAS_MATS)
  );
}

for (const mouthStyleId of MOUTH_STYLE_IDS) {
  const targetMouth = buildStandaloneHeadModule({
    ...palette,
    facePresetId: 'steppe_heroic_01',
    mouthStyleId,
  });
  const patchGrid = makePatchGrid(targetMouth);
  const { dimX, dimY, dimZ } = targetMouth.grid;
  const fzIdx = targetMouth.cz + baseFm.fzV;
  for (let y = baseFm.mouthY - 2; y <= baseFm.mouthY + 2; y++) {
    for (let z = fzIdx; z <= fzIdx + 2 && z < dimZ; z++) {
      for (let x = targetMouth.cx - 4; x <= targetMouth.cx + 4; x++) {
        const tv = targetMouth.grid.get(x, y, z);
        if (!tv) continue;
        const bv = canonicalBase.grid.get(x, y, z);
        const keepDefault = mouthStyleId === 'balanced_neutral_01' && y === baseFm.mouthY && Math.abs(x - targetMouth.cx) <= 2 && z === fzIdx;
        if (keepDefault || z >= fzIdx + 1 || tv !== bv) {
          patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
        }
      }
    }
  }
  encode(
    'mouth/' + mouthStyleId,
    mesh({ grid: patchGrid, cx: targetMouth.cx, cz: targetMouth.cz }, 4, 0, OVERLAY_BIAS_M, OVERLAY_BIAS_MATS)
  );
}

for (const hairstyleId of parts.HAIRSTYLE_IDS) {
  for (const hairVariant of ['hair.default', 'hair.under_hat', 'hair.under_helmet']) {
    const hair = parts.buildStandaloneHairComponent({ ...palette, hairstyleId, hairVariant });
    encode(hairstyleId + '/' + hairVariant, mesh(hair, 24));
  }
}
for (const eyebrowId of parts.EYEBROW_IDS) {
  encode(eyebrowId, mesh(parts.buildStandaloneEyebrowComponent({ ...palette, eyebrowId }), -6, 8));
}
for (const beardId of parts.BEARD_IDS) {
  encode(beardId, mesh(parts.buildStandaloneBeardComponent({ ...palette, beardId }), 12));
}
for (const earHornAttachmentId of parts.EAR_HORN_ATTACHMENT_IDS) {
  encode(earHornAttachmentId, mesh(parts.buildStandaloneEarHornComponent({ ...palette, earHornAttachmentId }), 4));
}
for (const faceAccessoryId of parts.FACE_ACCESSORY_IDS) {
  encode(faceAccessoryId, mesh(parts.buildStandaloneFaceAccessoryComponent({ ...palette, faceAccessoryId }), 6));
}

// ============================================================================
// PARALLEL OPTION A: PLANAR NOIR (`faceStyle: 'planar_noir'`) STUDIO PARTS
// Baked into `bake.styleParts.planar_noir` so existing 196 `sculpted_c3` keys
// in `bake.parts` stay 100% untouched & backward compatible.
// ============================================================================

const PLANAR_DARK_CORNEA_RGBS = new Set([0x1a1e28, 0x0e141c]);

function isolatePlanarIrisInGrid(grid) {
  const tintIndex = grid.materialKeys.push('eye_iris');
  for (let i = 0; i < grid.cells.length; i++) {
    const value = grid.cells[i];
    if ((value >>> 24) === 30 && !PLANAR_DARK_CORNEA_RGBS.has(value & 0xffffff)) {
      grid.cells[i] = (tintIndex << 24) | (value & 0xffffff);
    }
  }
}

function encodeStyle(styleId, key, buffers) {
  assert.ok(buffers.length, `No geometry for ${styleId}/${key}`);
  const nodes = buffers.map(buf => ({
    name: buf.materialKey,
    buffers: [buf.materialKey === 'eye_iris' ? { ...buf, materialKey: 'eye_cornea' } : buf],
  }));
  const raw = writeGlb({ name: 'StudioPart', nodes });
  bake.styleParts[styleId][key] = {
    bytes: raw.length,
    glb: gzipSync(raw, { level: 9 }).toString('base64'),
  };
}

function makePlanarPartGrid(dimX, dimY, dimZ, cx, cz) {
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: 0.01,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, cx, cz, 0.01);
  return { grid, brush, cx, cz };
}

let planarRefEyeYBot = null;
let planarRefFzV = null;
for (const facePresetId of FACE_PRESET_IDS) {
  const head = buildStandaloneHeadModule({ ...palette, faceStyle: 'planar_noir', facePresetId });
  if (planarRefEyeYBot === null) {
    planarRefEyeYBot = head.meta.faceMetrics.yBot;
    planarRefFzV = head.meta.faceMetrics.fzV;
  }
  bake.styleFaceOffsets.planar_noir[facePresetId] = {
    yOffsetV: head.meta.faceMetrics.yBot - planarRefEyeYBot,
    fzOffsetV: head.meta.faceMetrics.fzV - planarRefFzV,
  };
  const plain = mesh(head, 4);
  assert.ok(plain.some(p => p.materialKey === 'eye_cornea'), `Missing planar eye_cornea on ${facePresetId}`);
  encodeStyle('planar_noir', facePresetId, plain.filter(p => p.materialKey !== 'eye_cornea'));

  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const eye = buildStandaloneHeadModule({ ...palette, faceStyle: 'planar_noir', facePresetId, eyePupilStyle });
    isolatePlanarIrisInGrid(eye.grid);
    const eyes = mesh(eye, 4).filter(p => ['eye_iris', 'eye_cornea'].includes(p.materialKey));
    assert.ok(eyes.some(p => p.materialKey === 'eye_iris'), `Missing planar eye_iris on ${facePresetId}/${eyePupilStyle}`);
    encodeStyle('planar_noir', `${facePresetId}/eyes/${eyePupilStyle}`, eyes);
  }

  const original = head.grid.cells.slice();
  for (const markId of parts.TATTOO_SCAR_IDS) {
    head.grid.cells.set(original);
    const mark = parts.applySurfaceMarkOverlay({ ...head, vs: 0.01 }, { markId, faceMetrics: head.meta.faceMetrics });
    assert.ok(mark.voxelsTinted, `Missing planar mark ${markId} on ${facePresetId}`);
    const patchGrid = makePatchGrid(head);
    for (let i = 0; i < original.length; i++) {
      const tv = head.grid.cells[i];
      if (tv !== original[i]) {
        patchGrid.cells[i] = tv;
      }
    }
    const patchBuffers = mesh(
      { grid: patchGrid, cx: head.cx, cz: head.cz },
      4,
      0,
      0.0005,
      OVERLAY_BIAS_MATS
    );
    encodeStyle('planar_noir', `${facePresetId}/${markId}`, patchBuffers);
  }
}

const planarBase = buildStandaloneHeadModule({
  ...palette,
  faceStyle: 'planar_noir',
  facePresetId: 'steppe_heroic_01',
  eyeShapeId: 'almond_neutral_01',
  noseStyleId: 'straight_classic_01',
  mouthStyleId: 'balanced_neutral_01',
});
const planarFm = planarBase.meta.faceMetrics;

for (const eyeShapeId of EYE_SHAPE_IDS) {
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const baseEye = buildStandaloneHeadModule({
      ...palette,
      faceStyle: 'planar_noir',
      facePresetId: 'steppe_heroic_01',
      eyeShapeId: 'almond_neutral_01',
      eyePupilStyle,
    });
    const targetEye = buildStandaloneHeadModule({
      ...palette,
      faceStyle: 'planar_noir',
      facePresetId: 'steppe_heroic_01',
      eyeShapeId,
      eyePupilStyle,
    });
    const patchGrid = makePatchGrid(targetEye);
    const { dimX, dimY, dimZ } = targetEye.grid;
    for (let y = 0; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const tv = targetEye.grid.get(x, y, z);
          if (!tv) continue;
          const matId = (tv >>> 24) & 0xff;
          const bv = baseEye.grid.get(x, y, z);
          const inEyeRegion = y >= planarFm.yBot - 2 && y <= planarFm.yTop + 2 && Math.abs(x - targetEye.cx) <= 7 && z >= targetEye.cz + planarFm.corneaZ - 1;
          if (matId === 30 || (inEyeRegion && tv !== bv)) {
            patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
          }
        }
      }
    }
    isolatePlanarIrisInGrid(patchGrid);
    const patchBuffers = mesh(
      { grid: patchGrid, cx: targetEye.cx, cz: targetEye.cz },
      4,
      0,
      OVERLAY_BIAS_M,
      OVERLAY_BIAS_MATS
    );
    assert.ok(patchBuffers.some(p => p.materialKey === 'eye_iris'), `Missing planar eye_iris in ${eyeShapeId}/${eyePupilStyle}`);
    encodeStyle('planar_noir', `eye_shape/${eyeShapeId}/${eyePupilStyle}`, patchBuffers);
  }
}

for (const noseStyleId of NOSE_STYLE_IDS) {
  const targetNose = buildStandaloneHeadModule({
    ...palette,
    faceStyle: 'planar_noir',
    facePresetId: 'steppe_heroic_01',
    noseStyleId,
  });
  const patchGrid = makePatchGrid(targetNose);
  const { dimX, dimY, dimZ } = targetNose.grid;
  const fzIdx = targetNose.cz + planarFm.fzV;
  for (let y = planarFm.yBot - 4; y <= planarFm.yTop + 2; y++) {
    for (let z = fzIdx + 1; z <= fzIdx + 3 && z < dimZ; z++) {
      for (let x = targetNose.cx - 3; x <= targetNose.cx + 3; x++) {
        const tv = targetNose.grid.get(x, y, z);
        if (!tv) continue;
        patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
      }
    }
  }
  encodeStyle(
    'planar_noir',
    `nose/${noseStyleId}`,
    mesh({ grid: patchGrid, cx: targetNose.cx, cz: targetNose.cz }, 4, 0, OVERLAY_BIAS_M, OVERLAY_BIAS_MATS)
  );
}

for (const mouthStyleId of MOUTH_STYLE_IDS) {
  const targetMouth = buildStandaloneHeadModule({
    ...palette,
    faceStyle: 'planar_noir',
    facePresetId: 'steppe_heroic_01',
    mouthStyleId,
  });
  const patchGrid = makePatchGrid(targetMouth);
  const { dimX, dimY, dimZ } = targetMouth.grid;
  const fzIdx = targetMouth.cz + planarFm.fzV;
  for (let y = planarFm.mouthY - 2; y <= planarFm.mouthY + 2; y++) {
    for (let z = fzIdx; z <= fzIdx + 2 && z < dimZ; z++) {
      for (let x = targetMouth.cx - 4; x <= targetMouth.cx + 4; x++) {
        const tv = targetMouth.grid.get(x, y, z);
        if (!tv) continue;
        const bv = planarBase.grid.get(x, y, z);
        const keepDefault = mouthStyleId === 'balanced_neutral_01' && y >= planarFm.mouthY - 1 && y <= planarFm.mouthY && Math.abs(x - targetMouth.cx) <= 2 && z === fzIdx;
        if (keepDefault || z >= fzIdx + 1 || tv !== bv) {
          patchGrid.cells[x + z * dimX + y * dimX * dimZ] = tv;
        }
      }
    }
  }
  encodeStyle(
    'planar_noir',
    `mouth/${mouthStyleId}`,
    mesh({ grid: patchGrid, cx: targetMouth.cx, cz: targetMouth.cz }, 4, 0, OVERLAY_BIAS_M, OVERLAY_BIAS_MATS)
  );
}

// Planar Noir Hairstyles (9 x 3 coexistence variants) at exact shifted chinY = 24
const planarHairFm = {
  ...planarFm,
  chinY: 0.24,
  planarCrownV: 24 + (planarFm.planarCrownV - 4),
  browBaseY: 24 + (planarFm.browBaseY - 4),
  yBot: 24 + (planarFm.yBot - 4),
  yTop: 24 + (planarFm.yTop - 4),
  mouthY: 24 + (planarFm.mouthY - 4),
};
for (const hairstyleId of parts.HAIRSTYLE_IDS) {
  for (const hairVariant of ['hair.default', 'hair.under_hat', 'hair.under_helmet']) {
    const slot = makePlanarPartGrid(44, 62, 46, 22, 24);
    parts.sculptHairstyleComponent(slot.brush, {
      ...palette,
      faceStyle: 'planar_noir',
      faceMetrics: planarHairFm,
      hairstyleId,
      hairVariant,
      materialKey: 'fur',
    });
    encodeStyle('planar_noir', `${hairstyleId}/${hairVariant}`, mesh(slot, 24));
  }
}

// Planar Noir Eyebrows (5) at exact chinV = 4 origin
for (const eyebrowId of parts.EYEBROW_IDS) {
  const slot = makePlanarPartGrid(36, 36, 36, 18, 18);
  parts.sculptEyebrowComponent(slot.brush, {
    ...palette,
    faceStyle: 'planar_noir',
    faceMetrics: planarFm,
    eyebrowId,
    materialKey: 'fur',
  });
  encodeStyle('planar_noir', eyebrowId, mesh(slot, 4, 0, OVERLAY_BIAS_M));
}

// Planar Noir Beards (8) at exact shifted chinV = 16 origin
const planarBeardFm = {
  ...planarFm,
  chinY: 0.16,
  planarCrownV: 16 + (planarFm.planarCrownV - 4),
  browBaseY: 16 + (planarFm.browBaseY - 4),
  yBot: 16 + (planarFm.yBot - 4),
  yTop: 16 + (planarFm.yTop - 4),
  mouthY: 16 + (planarFm.mouthY - 4),
};
for (const beardId of parts.BEARD_IDS) {
  const slot = makePlanarPartGrid(36, 38, 36, 18, 18);
  parts.sculptBeardComponent(slot.brush, {
    ...palette,
    faceStyle: 'planar_noir',
    faceMetrics: planarBeardFm,
    beardId,
    materialKey: 'fur',
  });
  encodeStyle('planar_noir', beardId, mesh(slot, 16, 0, OVERLAY_BIAS_M));
}

// Planar Noir Ear & Horn Attachments (12) at exact chinV = 4 origin
for (const earHornAttachmentId of parts.EAR_HORN_ATTACHMENT_IDS) {
  const isWide = earHornAttachmentId === 'myconid_spore_cap_01' || earHornAttachmentId === 'aasimar_halo_01';
  const slot = makePlanarPartGrid(isWide ? 48 : 44, isWide ? 44 : 38, isWide ? 48 : 40, isWide ? 24 : 22, isWide ? 24 : 22);
  parts.sculptEarHornComponent(slot.brush, {
    ...palette,
    faceStyle: 'planar_noir',
    faceMetrics: planarFm,
    earHornAttachmentId,
  });
  encodeStyle('planar_noir', earHornAttachmentId, mesh(slot, 4));
}

// Planar Noir Face Accessories (4) at exact chinV = 4 origin
for (const faceAccessoryId of parts.FACE_ACCESSORY_IDS) {
  const slot = makePlanarPartGrid(36, 36, 36, 18, 18);
  parts.sculptFaceAccessoryComponent(slot.brush, {
    ...palette,
    faceStyle: 'planar_noir',
    faceMetrics: planarFm,
    faceAccessoryId,
  });
  encodeStyle('planar_noir', faceAccessoryId, mesh(slot, 4));
}

// Planar Noir Split-Species Overrides (all 5 split species!)
{
  // 1. Dragonborn true horizontal-forward planar reptilian wedge head + 4 eye pupil styles
  const dragonHead = buildStandaloneHeadModule({
    ...palette,
    faceStyle: 'planar_noir',
    raceId: 'c2_rc_race_ancient_dragonborn',
    facePresetId: 'nordic_square_04',
  });
  encodeStyle('planar_noir', 'species/dragonborn_head', mesh(dragonHead, 4).filter(p => p.materialKey !== 'eye_cornea'));
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const dragonEye = buildStandaloneHeadModule({
      ...palette,
      faceStyle: 'planar_noir',
      raceId: 'c2_rc_race_ancient_dragonborn',
      facePresetId: 'nordic_square_04',
      eyePupilStyle,
    });
    isolatePlanarIrisInGrid(dragonEye.grid);
    const eyes = mesh(dragonEye, 4).filter(p => ['eye_iris', 'eye_cornea'].includes(p.materialKey));
    assert.ok(eyes.some(p => p.materialKey === 'eye_iris'), `Missing dragonborn eye_iris ${eyePupilStyle}`);
    encodeStyle('planar_noir', `species/dragonborn_head/eyes/${eyePupilStyle}`, eyes);
  }

  // 2. Myconid smooth fungal planar head + 4 eye pupil styles + tiered architectural cap + ear frills
  const mycHead = buildStandaloneHeadModule({
    ...palette,
    faceStyle: 'planar_noir',
    raceId: 'c2_rc_race_sporelight_myconid_kin',
    facePresetId: 'hearth_broad_06',
  });
  encodeStyle('planar_noir', 'species/myconid_head', mesh(mycHead, 4).filter(p => p.materialKey !== 'eye_cornea'));
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const mycEye = buildStandaloneHeadModule({
      ...palette,
      faceStyle: 'planar_noir',
      raceId: 'c2_rc_race_sporelight_myconid_kin',
      facePresetId: 'hearth_broad_06',
      eyePupilStyle,
    });
    isolatePlanarIrisInGrid(mycEye.grid);
    const eyes = mesh(mycEye, 4).filter(p => ['eye_iris', 'eye_cornea'].includes(p.materialKey));
    assert.ok(eyes.some(p => p.materialKey === 'eye_iris'), `Missing myconid eye_iris ${eyePupilStyle}`);
    encodeStyle('planar_noir', `species/myconid_head/eyes/${eyePupilStyle}`, eyes);
  }

  const mycCapSlot = makePlanarPartGrid(48, 44, 48, 24, 24);
  const mycFm = mycHead.meta.faceMetrics;
  const hwM = mycFm.planarHalfW ?? 9;
  const chinVM = Math.round(mycFm.chinY / 0.01);
  const baseYM = (mycFm.planarCrownV ?? (chinVM + 18)) - 2;
  mycCapSlot.brush.boxV(-16, baseYM, -16, 16, baseYM + 1, 16, 0xd9d2c5, 'linen_cloth');
  for (const sgn of [-1, 1]) {
    mycCapSlot.brush.boxV(sgn * 12, baseYM, -4, sgn * 15, baseYM, 4, 0x2dd4bf, 'glaze_gem');
    mycCapSlot.brush.boxV(-4, baseYM, sgn * 12, 4, baseYM, sgn * 15, 0x2dd4bf, 'glaze_gem');
  }
  mycCapSlot.brush.boxV(-18, baseYM + 2, -16, 18, baseYM + 5, 16, 0x165e63, 'wood_bow');
  mycCapSlot.brush.boxV(-16, baseYM + 2, -18, 16, baseYM + 5, 18, 0x165e63, 'wood_bow');
  mycCapSlot.brush.boxV(-14, baseYM + 6, -12, 14, baseYM + 9, 12, 0x3b2d75, 'wood_bow');
  mycCapSlot.brush.boxV(-12, baseYM + 6, -14, 12, baseYM + 9, 14, 0x3b2d75, 'wood_bow');
  mycCapSlot.brush.boxV(-8, baseYM + 10, -8, 8, baseYM + 12, 8, 0x2e1a5e, 'wood_bow');
  for (const [sx, sy, sz, scol] of [
    [-11, baseYM + 4, 15, 0x2dd4bf], [11, baseYM + 4, 15, 0xf5b942], [0, baseYM + 4, 17, 0x2dd4bf],
    [-8, baseYM + 7, 13, 0xf5b942], [8, baseYM + 7, 13, 0x2dd4bf],
    [-12, baseYM + 4, -10, 0xf5b942], [12, baseYM + 4, -10, 0x2dd4bf],
    [0, baseYM + 11, 7, 0x2dd4bf], [-4, baseYM + 12, -4, 0xf5b942],
  ]) {
    mycCapSlot.brush.boxV(sx - 1, sy, sz - 1, sx + 1, sy + 1, sz + 1, scol, 'glaze_gem');
  }
  for (const sgn of [-1, 1]) {
    const x0 = sgn < 0 ? -(hwM + 4) : hwM + 1;
    const x1 = sgn < 0 ? -(hwM + 1) : hwM + 4;
    mycCapSlot.brush.boxV(x0, chinVM + 6, -2, x1, chinVM + 11, 2, 0xd9d2c5, 'linen_cloth');
    mycCapSlot.brush.boxV(sgn * (hwM + 5), chinVM + 7, -2, sgn * (hwM + 5), chinVM + 10, 1, 0x165e63, 'wood_bow');
    mycCapSlot.brush.boxV(sgn * (hwM + 6), chinVM + 8, -1, sgn * (hwM + 6), chinVM + 9, 0, 0x2dd4bf, 'glaze_gem');
  }
  encodeStyle('planar_noir', 'species/myconid_cap', mesh(mycCapSlot, 4));

  // 3. Tiefling dual-slot coexisting planar swept horns + pointed ears
  const tiefSlot = makePlanarPartGrid(44, 38, 40, 22, 22);
  parts.sculptEarHornComponent(tiefSlot.brush, {
    ...palette,
    faceStyle: 'planar_noir',
    faceMetrics: planarFm,
    earHornAttachmentId: 'tiefling_swept_horns_01',
    coexistEarId: 'elf_pointed_01',
  });
  encodeStyle('planar_noir', 'species/tiefling_horns_ears', mesh(tiefSlot, 4));

  // 4. Astral Bladekin planar silver + cyan diamond psionic brow crest
  const bkSlot = makePlanarPartGrid(36, 36, 36, 18, 18);
  const cyB = planarFm.browBaseY + 3;
  const fzB = planarFm.fzV + 1;
  bkSlot.brush.boxV(-2, cyB, fzB, 2, cyB + 1, fzB, 0xe2e8f0, 'forged_metal');
  bkSlot.brush.boxV(-1, cyB - 1, fzB, 1, cyB + 2, fzB, 0xe2e8f0, 'forged_metal');
  bkSlot.brush.boxV(0, cyB, fzB, 0, cyB + 1, fzB, 0x99f6ff, 'glaze_gem');
  bkSlot.brush.setV(-1, cyB, fzB, 0x38bdf8, 'glaze_gem');
  bkSlot.brush.setV(1, cyB, fzB, 0x38bdf8, 'glaze_gem');
  bkSlot.brush.boxV(-5, cyB, fzB, -3, cyB, fzB, 0xe2e8f0, 'forged_metal');
  bkSlot.brush.boxV(3, cyB, fzB, 5, cyB, fzB, 0xe2e8f0, 'forged_metal');
  encodeStyle('planar_noir', 'species/bladekin_crest', mesh(bkSlot, 4, 0, OVERLAY_BIAS_M));

  // 5. Dawn Aasimar bold 2x2 planar golden celestial halo with rear sunburst rays
  const aasSlot = makePlanarPartGrid(48, 44, 48, 24, 24);
  const cyA = planarFm.planarCrownV + 9;
  let prevA = null;
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const gx = Math.round(Math.cos(a) * 13);
    const gz = Math.round(-4 + Math.sin(a) * 12);
    const gy = Math.round(cyA + Math.sin(a) * 2);
    const isCore = i % 6 === 0;
    aasSlot.brush.boxV(gx, gy, gz, gx + (gx < 0 ? 1 : -1), gy + 1, gz, isCore ? 0xfff6d1 : 0xffd454, isCore ? 'glaze_gem' : 'brass_metal');
    if (prevA && (Math.abs(gx - prevA[0]) > 1 || Math.abs(gz - prevA[2]) > 1)) {
      aasSlot.brush.boxV(prevA[0], gy, prevA[2], gx, gy + 1, gz, 0xffd454, 'brass_metal');
    }
    prevA = [gx, gy, gz];
  }
  for (let k = -2; k <= 2; k++) {
    const a = -Math.PI * 0.5 + k * 0.26;
    const gx = Math.round(Math.cos(a) * 13);
    const gz = Math.round(-4 + Math.sin(a) * 12);
    const gy = Math.round(cyA + Math.sin(a) * 2);
    const rayH = k === 0 ? 4 : Math.abs(k) === 1 ? 3 : 2;
    aasSlot.brush.boxV(gx, gy + 2, gz, gx, gy + 1 + rayH, gz, 0xfff6d1, 'glaze_gem');
  }
  encodeStyle('planar_noir', 'species/aasimar_halo', mesh(aasSlot, 4));
}

const HERO_POSE_EPSILON = 1e-12;

// Platform libm rounding in Math.sin/Math.cos can drift Three.js Euler matrices by ~1 ULP
// across OS/CPU architectures (e.g. macOS arm64 vs Linux x86_64). Keep strict equality on
// every non-pose field and verify pose matrices match within 1e-12.
function assertHeroBundleMatches(previousHero, currentHero) {
  assert.ok(previousHero && typeof previousHero === 'object', 'Missing packaged hero');
  assert.equal(typeof previousHero.gzip, 'string', 'Missing packaged hero gzip payload');
  assert.ok(Number.isInteger(previousHero.bytes) && previousHero.bytes > 0, 'Invalid packaged hero byte count');
  if (JSON.stringify(previousHero) === JSON.stringify(currentHero)) {
    return;
  }
  assert.deepEqual(previousHero.garmentIds, currentHero.garmentIds, 'Packaged hero garmentIds out of date');
  const prevRaw = gunzipSync(Buffer.from(previousHero.gzip, 'base64'));
  assert.equal(prevRaw.length, previousHero.bytes, 'Packaged hero byte count mismatch');
  const prevBundle = JSON.parse(prevRaw.toString('utf8'));
  const curRaw = gunzipSync(Buffer.from(currentHero.gzip, 'base64'));
  assert.equal(curRaw.length, currentHero.bytes, 'Current hero byte count mismatch');
  const curBundle = JSON.parse(curRaw.toString('utf8'));
  assert.deepEqual(Object.keys(prevBundle).sort(), Object.keys(curBundle).sort(), 'Packaged hero bundle keys out of date');
  for (const key of Object.keys(curBundle)) {
    if (key !== 'poses') {
      assert.deepEqual(prevBundle[key], curBundle[key], `Packaged hero out of date (${key})`);
      continue;
    }
    const prevPoses = prevBundle.poses;
    const curPoses = curBundle.poses;
    assert.deepEqual(Object.keys(prevPoses), Object.keys(curPoses), 'Packaged hero poses out of date');
    for (const poseName of Object.keys(curPoses)) {
      const prevBones = prevPoses[poseName];
      const curBones = curPoses[poseName];
      assert.deepEqual(Object.keys(prevBones), Object.keys(curBones), `Packaged hero pose bones out of date (${poseName})`);
      for (const boneName of Object.keys(curBones)) {
        const pm = prevBones[boneName];
        const cm = curBones[boneName];
        assert.ok(Array.isArray(pm) && Array.isArray(cm) && pm.length === cm.length, `Packaged hero pose matrix shape mismatch (${poseName}/${boneName})`);
        for (let i = 0; i < cm.length; i += 1) {
          assert.ok(Number.isFinite(pm[i]) && Number.isFinite(cm[i]), `Non-finite hero pose value (${poseName}/${boneName}[${i}])`);
          const diff = Math.abs(pm[i] - cm[i]);
          assert.ok(diff <= HERO_POSE_EPSILON, `Packaged hero out of date (${poseName}/${boneName}[${i}]: diff=${diff})`);
        }
      }
    }
  }
}

function assertGlbEntryMatches(previousEntry, currentEntry, label) {
  assert.ok(previousEntry && typeof previousEntry.glb === 'string', 'Missing ' + label);
  assert.equal(previousEntry.bytes, currentEntry.bytes, 'Byte count mismatch for ' + label);
  if (previousEntry.glb === currentEntry.glb) return;
  // RFC 1952 gzip byte 9 encodes the producer OS (e.g. 19 macOS vs 3 Linux), so
  // compare decompressed GLB payloads bit-for-bit when encoded blobs differ.
  const prevRaw = gunzipSync(Buffer.from(previousEntry.glb, 'base64'));
  const curRaw = gunzipSync(Buffer.from(currentEntry.glb, 'base64'));
  assert.equal(prevRaw.length, previousEntry.bytes, 'Decompressed byte count mismatch for ' + label);
  assert.equal(prevRaw.equals(curRaw), true, 'Stale ' + label);
}

const text = JSON.stringify(bake) + '\n';
if (process.argv.includes('--check')) {
  const previous = JSON.parse(await readFile(output, 'utf8'));
  assert.equal(previous.version, bake.version);
  assert.deepEqual(previous.faceStyles, bake.faceStyles, 'Face styles list out of date');
  assertHeroBundleMatches(previous.hero, bake.hero);
  assert.deepEqual(previous.faceOffsets, bake.faceOffsets, 'Face offsets out of date');
  assert.deepEqual(previous.styleFaceOffsets, bake.styleFaceOffsets, 'Style face offsets out of date');
  assert.deepEqual(Object.keys(previous.parts), Object.keys(bake.parts));
  for (const [key, entry] of Object.entries(bake.parts)) {
    assertGlbEntryMatches(previous.parts[key], entry, key);
  }
  for (const [styleId, styleMap] of Object.entries(bake.styleParts)) {
    assert.ok(previous.styleParts && previous.styleParts[styleId], 'Missing styleParts.' + styleId);
    assert.deepEqual(Object.keys(previous.styleParts[styleId]), Object.keys(styleMap), 'Key mismatch in styleParts.' + styleId);
    for (const [key, entry] of Object.entries(styleMap)) {
      assertGlbEntryMatches(previous.styleParts[styleId][key], entry, `${styleId}/${key}`);
    }
  }
} else await writeFile(output, text);
const planarCount = Object.keys(bake.styleParts.planar_noir).length;
console.log('Studio parts', Object.keys(bake.parts).length, 'sculpted_c3 +', planarCount, 'planar_noir =', Object.keys(bake.parts).length + planarCount, 'total,', text.length, 'bytes');
