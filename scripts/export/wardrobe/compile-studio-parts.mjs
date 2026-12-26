#!/usr/bin/env node
// Bake the same Rev C3 components used by the avatar editor. Keep the
// original material boundaries, voxel AO, socket offsets and hair variants.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import {
  FACE_PRESET_IDS,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  NOSE_STYLE_IDS,
  MOUTH_STYLE_IDS,
  buildStandaloneHeadModule,
} from '../../../src/avatar/HeadModule.js';
import * as parts from '../../../src/avatar/AppearanceComponents.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../src/core/VoxelCraftKernel.js';
import { writeGlb } from '../lib/glb-writer.mjs';
import { heroBundle } from '../export-hero-wardrobe.mjs';
import { buildHeroBody } from '../../../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../../../src/avatar/hero/HeroOutfits.js';

const output = new URL('../../../godot/data/studio_parts_v1.json', import.meta.url);
const bake = { version: 1, faceOffsets: {}, parts: {} };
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
  // A changed tint can split a greedy quad. Bake marked faces independently.
  const original = head.grid.cells.slice();
  for (const markId of parts.TATTOO_SCAR_IDS) {
    head.grid.cells.set(original);
    const mark = parts.applySurfaceMarkOverlay({ ...head, vs: 0.01 }, { markId, faceMetrics: head.meta.faceMetrics });
    assert.ok(mark.voxelsTinted, 'Missing mark ' + markId);
    encode(facePresetId + '/' + markId, mesh(head, 4).filter(p => p.materialKey !== 'eye_cornea'));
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
const OVERLAY_BIAS_M = 0.00045;
const OVERLAY_BIAS_MATS = new Set(['skin_living', 'eyelid_skin']);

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

const text = JSON.stringify(bake) + '\n';
if (process.argv.includes('--check')) {
  const previous = JSON.parse(await readFile(output, 'utf8'));
  assert.equal(previous.version, bake.version);
  assert.equal(JSON.stringify(previous.hero) === JSON.stringify(bake.hero), true, 'Packaged hero out of date');
  assert.deepEqual(previous.faceOffsets, bake.faceOffsets, 'Face offsets out of date');
  assert.deepEqual(Object.keys(previous.parts), Object.keys(bake.parts));
  for (const [key, entry] of Object.entries(bake.parts)) {
    assert.equal(previous.parts[key].glb === entry.glb && previous.parts[key].bytes === entry.bytes, true, 'Stale ' + key);
  }
} else await writeFile(output, text);
console.log('Studio parts', Object.keys(bake.parts).length, text.length, 'bytes');
