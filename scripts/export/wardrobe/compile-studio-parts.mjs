#!/usr/bin/env node
// Bake the same Rev C3 components used by the avatar editor. Keep the
// original material boundaries, voxel AO, socket offsets and hair variants.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { FACE_PRESET_IDS, EYE_PUPIL_STYLES, buildStandaloneHeadModule } from '../../../src/avatar/HeadModule.js';
import * as parts from '../../../src/avatar/AppearanceComponents.js';
import { shadeColorHex } from '../../../src/core/VoxelCraftKernel.js';
import { writeGlb } from '../lib/glb-writer.mjs';
import { heroBundle } from '../export-hero-wardrobe.mjs';
import { buildHeroBody } from '../../../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../../../src/avatar/hero/HeroOutfits.js';

const output = new URL('../../../godot/data/studio_parts_v1.json', import.meta.url);
const bake = { version: 1, parts: {} };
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
function mesh({ grid, cx, cz }, chinY, zOffset = 0) {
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
    for (let i = 0; i < buf.positions.length; i++) {
      buf.positions[i] += offset[i % 3];
      // The sculptor stores sRGB, GLTF vertex colours are linear.
      buf.colors[i] = buf.colors[i] ** 2.2;
    }
  }
  return buffers;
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

for (const facePresetId of FACE_PRESET_IDS) {
  const head = buildStandaloneHeadModule({ ...palette, facePresetId });
  const plain = mesh(head, 4);
  assert.ok(plain.some(p => p.materialKey === 'eye_cornea') && plain.some(p => p.materialKey === 'eyelid_skin'));
  encode(facePresetId, plain.filter(p => p.materialKey !== 'eye_cornea'));
  // Isolate the iris tint inside the original cornea channel. Tinting the
  // entire eye also paints the sclera, catchlight and pupil with iris colour.
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const eye = buildStandaloneHeadModule({ ...palette, facePresetId, eyePupilStyle });
    const iris = new Set([shadeColorHex(palette.eyeIrisHex, 0.56, -0.04), shadeColorHex(palette.eyeIrisHex, 1.32, 0.08)]);
    const { grid } = eye;
    const tintIndex = grid.materialKeys.push('eye_iris');
    for (let i = 0; i < grid.cells.length; i++) {
      const value = grid.cells[i];
      if ((value >>> 24) === 30 && iris.has(value & 0xffffff)) grid.cells[i] = (tintIndex << 24) | (value & 0xffffff);
    }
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
const text = JSON.stringify(bake) + '\n';
if (process.argv.includes('--check')) {
  const previous = JSON.parse(await readFile(output, 'utf8'));
  assert.equal(previous.version, bake.version);
  assert.equal(JSON.stringify(previous.hero) === JSON.stringify(bake.hero), true, 'Packaged hero out of date');
  assert.deepEqual(Object.keys(previous.parts), Object.keys(bake.parts));
  for (const [key, entry] of Object.entries(bake.parts)) {
    assert.equal(previous.parts[key].glb === entry.glb && previous.parts[key].bytes === entry.bytes, true, 'Stale ' + key);
  }
} else await writeFile(output, text);
console.log('Studio parts', Object.keys(bake.parts).length, text.length, 'bytes');
