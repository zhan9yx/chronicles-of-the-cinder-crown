#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';
import raceCatalog from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import slotMapping from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import culturalWardrobes from '../../../data/characters/cultural_wardrobes.json' with { type: 'json' };
import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';
import { buildBodyCage, classifyPointToBodyRegion } from '../../../src/avatar/HumanoidBodyCage.js';
import { buildV7HumanoidSegments } from '../../../src/avatar/ReusableHumanoidAnatomyCore.js';
import {
  V7_STYLE_ID,
  adaptStockGarmentToV7,
  buildV7TargetCage,
  extractV7GarmentMetadata,
  normalizeV7SemanticMaterial,
} from '../../../src/avatar/V7WardrobeAdapter.js';
import { getV7PlayableRacePreset } from '../../../src/content/packs/races_classes/modular_parts/v7_race_presets.js';
import { buildExportBodyCage } from '../lib/body-cage.mjs';
import { sculptAasimarCelestialHalo } from '../../../src/content/packs/races_classes/modular_parts/aasimar_parts.js';
import { writeGlb } from '../lib/glb-writer.mjs';
import { loadSemanticMaterialTable, resolveDeclaredMaterial, resolveSemanticMaterial } from '../lib/semantic-materials.mjs';
import { detectBuilderContract, discoverWearableCatalog } from '../lib/wardrobe-catalog.mjs';
import {
  compileWardrobeIndex,
  discoverStandaloneGlovesSources,
  inspectWearableDescriptor,
} from './compile-wardrobe-index.mjs';
import {
  buildReferenceHeroBoneCage,
  classifyBodySurface,
  duplicateBindCells,
  EQUIPMENT_LAYER_BANDS,
  FOUR_LAYER_CONSTANTS,
  indexAnatomyGrid,
  measureNeutralOverlap,
  measureSpeciesBodyCage,
} from './bind-fit.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const godot = resolve(root, 'godot');
const assetDir = 'assets/wardrobe_r6';
const vox = 0.01;
const aasimar = 'c2_rc_race_dawn_aasimar';
const steppe = 'c2_rc_race_steppe_nomad_human';
const hash = data => createHash('sha256').update(data).digest('hex');
const cellKey = (x, y, z) => `${x},${y},${z}`;
const bodyTypes = ['shoulderPermille', 'waistPermille', 'hipPermille', 'musclePermille'];
const dyePrimaryMaterials = new Set(['fabric', 'leather', 'fur']);
const dyeSecondaryMaterials = new Set(['silk', 'feather']);
const ADMITTED_FOUR_LAYER_STATUSES = new Set(['native_fit', 'adapted_fit', 'verified_layered_fit']);
const ALWAYS_VISIBLE_REGIONS = new Set(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const ENCLOSING_MOUNT_SLOTS = new Set([
  'under_top',
  'outer_top',
  'armor_chest',
  'under_bottom',
  'outer_bottom',
  'skirt',
  'greaves',
  'footwear',
]);
const BONE_TO_COVERABLE_REGION = Object.freeze({
  chest: 'CHEST',
  spine: 'ABDOMEN',
  pelvis: 'PELVIS',
  'upperArm.L': 'UPPER_ARM_L',
  'upperArm.R': 'UPPER_ARM_R',
  'forearm.L': 'FOREARM_L',
  'forearm.R': 'FOREARM_R',
  'thigh.L': 'THIGH_L',
  'thigh.R': 'THIGH_R',
  'shin.L': 'SHIN_L',
  'shin.R': 'SHIN_R',
  'foot.L': 'FOOT_L',
  'foot.R': 'FOOT_R',
});
const QUAD_DIRS = Object.freeze([
  { n: [1, 0, 0], d: 0, u: 1, v: 2, s: 1 },
  { n: [-1, 0, 0], d: 0, u: 2, v: 1, s: -1 },
  { n: [0, 1, 0], d: 1, u: 2, v: 0, s: 1 },
  { n: [0, -1, 0], d: 1, u: 0, v: 2, s: -1 },
  { n: [0, 0, 1], d: 2, u: 0, v: 1, s: 1 },
  { n: [0, 0, -1], d: 2, u: 1, v: 0, s: -1 },
]);

const LEGACY_GLB_BODY_RACES = new Set([
  'c2_rc_race_morningstar_human',
  'c2_rc_race_steppe_nomad_human',
  'c2_rc_race_wood_elf',
  'c2_rc_race_astral_high_elf',
  'c2_rc_race_underdark_drow',
  'c2_rc_race_diplomat_half_elf',
  'c2_rc_race_dawn_aasimar',
]);

const CULTURAL_DECLARED_HOST_SLOTS = (() => {
  const map = new Map();
  for (const outfit of culturalWardrobes.outfitDefinitions ?? []) {
    for (const piece of outfit.pieces ?? []) {
      const gid = piece.garmentId ?? piece.garment_id;
      const hs = piece.hostSlot ?? piece.host_slot;
      if (!gid || !hs) continue;
      if (!map.has(gid)) map.set(gid, new Set());
      map.get(gid).add(hs);
    }
  }
  return map;
})();

function round5(n) {
  return Math.round(n * 1e5) / 1e5;
}

function safePartName(bone) {
  return `Part_${String(bone).replace(/[^a-zA-Z0-9_]/g, '_')}`;
}

function legacyPoseAdmission(row) {
  return row.status === 'native_fit' || (row.raceId === aasimar && row.reason === 'species_split_parity_unverified');
}

function fourLayerStatusOf(row) {
  return row?.fourLayer?.status ?? row?.status ?? 'unverified';
}

function hasAnyAdmittedPair(item) {
  return item.compatibility.some(row =>
    ADMITTED_FOUR_LAYER_STATUSES.has(fourLayerStatusOf(row)) || legacyPoseAdmission(row));
}

function capturedCells(grid) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const plane = grid.dimX * grid.dimZ;
  const cells = [];
  for (let index = 0; index < grid.cells.length; index++) {
    const packed = grid.cells[index];
    if (!packed) continue;
    const inPlane = index % plane;
    cells.push({
      x: inPlane % grid.dimX - cx,
      y: Math.floor(index / plane),
      z: Math.floor(inPlane / grid.dimX) - cz,
      color: packed & 0xffffff,
      material: grid.materialKeys[(packed >>> 24) - 1],
    });
  }
  return cells;
}

// Use the same 1 cm grid mesher as the authored packs. Move each cropped
// grid back into absolute bind space without normalizing its height or depth.
function meshSegment(name, cells) {
  const axes = ['x', 'y', 'z'];
  const low = axes.map(axis => cells.reduce((min, c) => Math.min(min, c[axis]), Infinity));
  const dims = axes.map((axis, i) => cells.reduce((max, c) => Math.max(max, c[axis]), -Infinity) - low[i] + 1);
  const grid = new VoxelCraftGrid(...dims.map(n => Math.max(2, n)), {
    voxelSizeMeters: vox,
    materialKeys: [...new Set(cells.map(cell => cell.material))],
  });
  for (const c of cells) grid.set(c.x - low[0], c.y - low[1], c.z - low[2], c.color, c.material);
  const mesh = grid.meshWithBakedAO({ heightGroundShade: 0 });
  assert.ok(mesh.buffers.length, `Empty mesh ${name}`);
  const translation = axes.map((axis, i) => low[i] * vox - mesh.bounds.min[axis]);
  return { name, translation, buffers: mesh.buffers };
}

function materialPbrSpec(materialKey) {
  const rawKey = String(materialKey || 'matte_voxel');
  const semTable = loadSemanticMaterialTable();
  const sem = resolveSemanticMaterial(rawKey, null, semTable);
  const semKey = sem.key;
  if (semKey === 'emissive_rune') {
    return { metallic: 0.0, roughness: 0.45, alpha: 1.0, emissive: [0.85, 0.72, 0.45] };
  }
  if (semKey === 'metal' || semKey === 'forged_metal' || semKey === 'brass' || semKey === 'iron') {
    return { metallic: semKey === 'brass' ? 0.88 : 0.82, roughness: semKey === 'brass' ? 0.30 : 0.36, alpha: 1.0 };
  }
  if (semKey === 'glass' || semKey === 'ice') {
    return { metallic: 0.05, roughness: semKey === 'ice' ? 0.18 : 0.14, alpha: 0.72 };
  }
  if (semKey === 'glaze' || semKey === 'silk') {
    return { metallic: 0.05, roughness: 0.42, alpha: 1.0 };
  }
  return { metallic: 0.0, roughness: 0.88, alpha: 1.0 };
}

/**
 * Compact greedy-meshed voxel quad payload (`voxel_quads_v1`).
 * Preserves exact 1 cm authored voxel geometry, per-bone segmentation, and
 * per-material PBR + dye surface names at ~10x smaller git footprint than raw GLB.
 */
function encodeVoxelQuadsPayload(namedParts, options = {}) {
  const pitchM = Number.isFinite(options.vox) && options.vox > 0 ? options.vox : vox;
  const palette = [];
  const palMap = new Map();
  const materials = {};
  const getColor = color => {
    let idx = palMap.get(color);
    if (idx === undefined) {
      idx = palette.length;
      palMap.set(color, idx);
      palette.push(color >>> 0);
    }
    return idx;
  };
  const partMeta = [];
  const chunks = [];
  let totalQuads = 0;

  for (const part of namedParts) {
    const occ = new Set(part.voxels.map(v => cellKey(v.x, v.y, v.z)));
    const byMat = new Map();
    for (const v of part.voxels) {
      const mat = String(v.material || 'matte_voxel');
      if (!byMat.has(mat)) byMat.set(mat, []);
      byMat.get(mat).push(v);
      if (!materials[mat]) materials[mat] = materialPbrSpec(mat);
    }
    const surfaces = [];
    for (const [mat, voxels] of byMat) {
      const quads = [];
      for (let di = 0; di < QUAD_DIRS.length; di++) {
        const dir = QUAD_DIRS[di];
        const slices = new Map();
        for (const c of voxels) {
          if (occ.has(cellKey(c.x + dir.n[0], c.y + dir.n[1], c.z + dir.n[2]))) continue;
          const coords = [c.x, c.y, c.z];
          const k = coords[dir.d];
          const u = coords[dir.u];
          const v = coords[dir.v];
          let slice = slices.get(k);
          if (!slice) {
            slice = new Map();
            slices.set(k, slice);
          }
          slice.set(`${u},${v}`, getColor(c.color));
        }
        for (const [k, map] of slices) {
          const visited = new Set();
          const pts = [...map.keys()]
            .map(s => s.split(',').map(Number))
            .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
          for (const [u0, v0] of pts) {
            const pk = `${u0},${v0}`;
            if (visited.has(pk)) continue;
            const ci = map.get(pk);
            let w = 1;
            while (w < 255 && map.get(`${u0 + w},${v0}`) === ci && !visited.has(`${u0 + w},${v0}`)) w++;
            let h = 1;
            outer: while (h < 255) {
              for (let du = 0; du < w; du++) {
                if (map.get(`${u0 + du},${v0 + h}`) !== ci || visited.has(`${u0 + du},${v0 + h}`)) break outer;
              }
              h++;
            }
            for (let dv = 0; dv < h; dv++) {
              for (let du = 0; du < w; du++) visited.add(`${u0 + du},${v0 + dv}`);
            }
            quads.push([di, k, u0, v0, w, h, ci]);
          }
        }
      }
      if (!quads.length) continue;
      const buf = Buffer.allocUnsafe(quads.length * 11);
      for (let i = 0; i < quads.length; i++) {
        const [di, k, u0, v0, w, h, ci] = quads[i];
        const o = i * 11;
        buf.writeUInt8(di, o);
        buf.writeInt16LE(k, o + 1);
        buf.writeInt16LE(u0, o + 3);
        buf.writeInt16LE(v0, o + 5);
        buf.writeUInt8(w, o + 7);
        buf.writeUInt8(h, o + 8);
        buf.writeUInt16LE(ci, o + 9);
      }
      chunks.push(buf);
      surfaces.push({ mat, quads: quads.length });
      totalQuads += quads.length;
    }
    assert.ok(surfaces.length > 0, `Empty quad surfaces for part ${part.name}`);
    partMeta.push({ name: part.name, bone: part.bone, surfaces });
  }

  const raw = Buffer.concat(chunks);
  assert.ok(totalQuads > 0, 'Empty voxel_quads_v1 payload');
  return {
    format: 'voxel_quads_v1',
    vox: pitchM,
    stride: 11,
    ...(options.extraMeta || {}),
    palette,
    materials,
    parts: partMeta,
    bytes: raw.byteLength,
    sha256: hash(raw),
    quadsGzip: gzipSync(raw, { level: 9 }).toString('base64'),
  };
}

function bareOrDressedOptions(id, profile, withOutfit) {
  const isSteppe = id === steppe;
  return {
    ...(isSteppe
      ? { legacy10mm: true }
      : { styleVariant: withOutfit ? 'modular_v2_hat_off' : 'modular_v2_base_body' }),
    outfitId: withOutfit ? 'hat_off' : 'base_body',
    showHat: false,
    lod: 0,
    appearanceRecipe: {
      raceId: id,
      buildId: profile.defaultBuildId,
      heightScale: 1,
      ...(withOutfit ? {} : { hairstyleId: isSteppe ? null : '' }),
    },
  };
}

function buildRace(entry, profile, withOutfit) {
  let grid;
  const handle = entry.buildVisual({
    ...bareOrDressedOptions(entry.id, profile, withOutfit),
    inspectGrid(captured, part) {
      if (part === 'root') grid = captured;
    },
  });
  try {
    assert.ok(
      grid &&
        Number.isFinite(grid.voxelSizeMeters) &&
        Math.abs(grid.voxelSizeMeters - FOUR_LAYER_CONSTANTS.VOXEL_SIZE_M) <= 1e-9 &&
        handle.assetId === entry.id,
      `Missing 1 cm race grid: ${entry.id} (got ${grid?.voxelSizeMeters})`,
    );
    const cage = handle.contracts?.bodyCage ?? buildBodyCage(handle.appearanceRecipe?.bodyProfile);
    assert.ok(cage?.landmarks && cage.bodyMask, `Missing race body cage: ${entry.id}`);
    return { grid, cage, cells: capturedCells(grid), accent: handle.floatingAccentParts?.[0] };
  } finally {
    handle.dispose?.();
  }
}

function touchingCount(cells, solid) {
  return cells.filter(({ x, y, z }) => {
    for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) {
      if (solid(x + dx, y + dy, z + dz)) return true;
    }
    return false;
  }).length;
}

function extractAasimar(race, withOutfit) {
  const { cells, grid, cage: { landmarks }, accent } = race;
  assert.equal(accent?.id, 'aasimar_celestial_halo');
  const painted = new Map();
  const material = { metal_gold: 'brass_metal', gem_emissive: 'glaze_gem' };
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  // Mirror the registered standalone brush's cell placement and material aliases.
  const brush = {
    setM(x, y, z, color, kind) {
      const ix = Math.round(cx + x / vox) - cx;
      const iy = Math.round(y / vox);
      const iz = Math.round(cz + z / vox) - cz;
      assert.ok([ix, iy, iz].every(Number.isFinite), 'Non-finite aasimar landmark');
      painted.set(cellKey(ix, iy, iz), { x: ix, y: iy, z: iz, color, material: material[kind] });
    },
  };
  sculptAasimarCelestialHalo(brush, landmarks, { isBaseBody: true });
  const halo = new Map(painted);
  const source = new Map(cells.map(c => [cellKey(c.x, c.y, c.z), c]));
  assert.equal(halo.size, 198, 'The registered halo changed; audit the separation');
  for (const [key, cell] of halo) assert.deepEqual(source.get(key), cell, `Halo changed at ${key}`);
  for (const key of halo.keys()) source.delete(key);
  const solid = (x, y, z) => source.has(cellKey(x, y, z));
  assert.equal(touchingCount([...halo.values()], solid), 0, 'Halo must be disconnected from the dressed body');
  const shoulderHalfWidth = Math.abs(landmarks.arm.shoulder[0]);
  assert.ok(shoulderHalfWidth > 0 && Number.isFinite(shoulderHalfWidth));
  if (withOutfit) sculptAasimarCelestialHalo(brush, { ...landmarks, shoulderHalfWidth }, { isBaseBody: false });
  for (const key of halo.keys()) painted.delete(key);

  const clasps = new Map();
  for (const cell of painted.values()) {
    const { x, y, z } = cell;
    const y0 = Math.round((landmarks.shoulderY + 0.01) / vox);
    let surface = y0 + 4;
    while (!solid(x, surface, z) && surface >= y0 - 4) surface--;
    if (surface < y0 - 4) throw new Error('Aasimar clasp landmark has no shoulder surface');
    const next = { ...cell, y: surface + 1 + (y - y0) };
    clasps.set(cellKey(x, next.y, z), next);
  }
  if (withOutfit) {
    assert.equal(clasps.size, 20, 'Both original 10-cell clasp motifs must survive correction');
    assert.equal(touchingCount([...clasps.values()], solid), 10, 'First clasp row must meet the shoulders');
  }
  return { body: [...source.values()], halo: [...halo.values()], clasps: [...clasps.values()], shoulderHalfWidth };
}

function partitionBodyCellsByBone(cells, cage) {
  const byBone = new Map();
  for (const c of cells) {
    const region = classifyPointToBodyRegion((c.x + 0.5) * vox, (c.y + 0.5) * vox, (c.z + 0.5) * vox, cage);
    const bone = cage.bodyMask[region]?.bone;
    assert.ok(bone, `Missing ownership for ${region}`);
    if (!byBone.has(bone)) byBone.set(bone, []);
    byBone.get(bone).push(c);
  }
  return byBone;
}

function bodySegments(cells, cage, extras = []) {
  const byBone = partitionBodyCellsByBone(cells, cage);
  const nodes = [...byBone].map(([bone, part], index) => ({ ...meshSegment(`BodyPart${index}`, part), attachedBone: bone }));
  return [...nodes, ...extras];
}

function bodyQuadParts(cells, cage) {
  const byBone = partitionBodyCellsByBone(cells, cage);
  return [...byBone].map(([bone, voxels], index) => ({ name: `BodyPart${index}`, bone, voxels }));
}

function dyeChannels(cells) {
  const channels = {};
  for (const name of new Set(cells.map(cell => cell.material))) {
    const semantic = resolveDeclaredMaterial(name)?.key;
    if (dyePrimaryMaterials.has(semantic)) channels[name] = 'primary_dye';
    if (dyeSecondaryMaterials.has(semantic)) channels[name] = 'secondary_dye';
  }
  return channels;
}

function rigidHeadDescriptor(d) {
  return !d.clothPanel && !d.fit && d.wearableParts.length === 1 &&
    d.wearableParts[0].bone === 'head' && d.wearableParts[0].voxels.every(c => !c.cloth && !c.dy) &&
    slotMapping.hostSlotMappings[d.hostSlot]?.allowedMountSlots.includes(d.mountSlot) &&
    slotMapping.mountSlots[d.mountSlot]?.allowedLayers.includes(d.layer);
}

/**
 * M3-02 lifted multi-bone, multi-layer 7-slot descriptor admission.
 * Cloth items (`clothPanel` / cloth voxels) remain honestly gated until M3-03.
 */
function admissibleMultiBoneDescriptor(d) {
  if (d.clothPanel) return { ok: false, reason: 'cloth_motion_unverified' };
  if (d.hostSlot === 'hair') return { ok: false, reason: 'modular_hair_managed_by_avatar_rig' };
  if (!Array.isArray(d.wearableParts) || d.wearableParts.length === 0) {
    return { ok: false, reason: 'missing_wearable_parts' };
  }
  if (d.wearableParts.some(p => !p?.bone || !Array.isArray(p.voxels) || p.voxels.length === 0)) {
    return { ok: false, reason: 'empty_wearable_part' };
  }
  if (d.wearableParts.some(p => p.voxels.some(c => c.cloth))) {
    return { ok: false, reason: 'cloth_motion_unverified' };
  }
  const hostSpec = slotMapping.hostSlotMappings[d.hostSlot];
  if (!hostSpec) return { ok: false, reason: 'unknown_host_slot' };
  const mountSlots = d.mountSlot === 'footwear' ? ['foot.L', 'foot.R'] : [d.mountSlot];
  if (mountSlots.some(ms => !hostSpec.allowedMountSlots.includes(ms))) {
    return { ok: false, reason: 'unsupported_mount_slot' };
  }
  if (mountSlots.some(ms => !slotMapping.mountSlots[ms]?.allowedLayers.includes(d.layer))) {
    return { ok: false, reason: 'unsupported_layer' };
  }
  const culturalSlots = CULTURAL_DECLARED_HOST_SLOTS.get(d.id);
  if (culturalSlots && [...culturalSlots].some(cs => cs !== d.hostSlot)) {
    return { ok: false, reason: 'cultural_slot_mismatch' };
  }
  return { ok: true, mountSlots };
}

/**
 * Compute strictly verified coverable-body occlusion regions for a multi-bone garment
 * on a specific race. NEVER returns AlwaysVisible (`HEAD`, `NECK`, `HAND_L`, `HAND_R`)
 * and NEVER returns any `SpeciesFeatureGuard` region (e.g. `PELVIS` on tailed races).
 */
function computeCoverableOcclusionRegions(descriptor, fourLayerRow, speciesCage, refCage) {
  const safeSet = new Set();
  const surfaceMasks = speciesCage ? classifyBodySurface(speciesCage) : {};
  const isSafeRegion = reg => {
    if (!reg || ALWAYS_VISIBLE_REGIONS.has(reg)) return false;
    const entry = surfaceMasks[reg];
    if (entry && entry.maskClass !== 'coverable_under_garment') return false;
    return true;
  };

  for (const reg of fourLayerRow?.occlusionProof?.provedHiddenRegions ?? []) {
    if (isSafeRegion(reg)) safeSet.add(reg);
  }

  if (ENCLOSING_MOUNT_SLOTS.has(descriptor.mountSlot)) {
    const sectorCount = FOUR_LAYER_CONSTANTS.ENCLOSURE_ANGULAR_SECTORS;
    for (const part of descriptor.wearableParts ?? []) {
      const reg = BONE_TO_COVERABLE_REGION[part.bone];
      if (!isSafeRegion(reg)) continue;
      const seg = refCage.bones[part.bone];
      if (!seg || !part.voxels?.length) continue;
      const sectors = new Uint8Array(sectorCount);
      for (const c of part.voxels) {
        if (c.cloth) continue;
        const dx = (c.x + 0.5) * vox - seg.centerM[0];
        const dz = (c.z + 0.5) * vox - seg.centerM[2];
        if (dx * dx + dz * dz < 1e-6) continue;
        let ang = Math.atan2(dz, dx);
        if (ang < 0) ang += Math.PI * 2;
        const idx = Math.floor((ang / (Math.PI * 2)) * sectorCount) % sectorCount;
        sectors[idx] = 1;
      }
      const hitCount = sectors.reduce((a, b) => a + b, 0);
      if (hitCount >= sectorCount - 2) {
        safeSet.add(reg);
      }
    }
  }
  return [...safeSet].sort();
}

function compactBoneTransforms(boneTransforms, layer) {
  const out = {};
  const layerBand = EQUIPMENT_LAYER_BANDS[layer] ?? EQUIPMENT_LAYER_BANDS[2];
  for (const [bone, xf] of Object.entries(boneTransforms ?? {})) {
    const rz = round5(0.5 * ((xf.radialScaleZFront ?? 1) + (xf.radialScaleZBack ?? 1)));
    const pushZ = round5((xf.radialPushZFrontM ?? 0) - (xf.radialPushZBackM ?? 0));
    out[bone] = {
      ref_origin: xf.refOriginM,
      target_origin: xf.targetOriginM,
      origin_delta: xf.originDeltaM,
      scale: [round5(xf.radialScaleX ?? 1), round5(xf.longitudinalScale ?? 1), rz],
      radial_scale_z_front: round5(xf.radialScaleZFront ?? 1),
      radial_scale_z_back: round5(xf.radialScaleZBack ?? 1),
      radial_push: [round5(xf.radialPushXM ?? 0), 0, pushZ],
      radial_push_z: [round5(xf.radialPushZFrontM ?? 0), round5(xf.radialPushZBackM ?? 0)],
      clearance_m: round5(xf.effectiveClearanceM ?? layerBand.minClearanceM),
      is_identity: Boolean(xf.isIdentity),
    };
  }
  return out;
}

function compactFourLayerRow(flRow, coverableBodyRegions) {
  const admitted = ADMITTED_FOUR_LAYER_STATUSES.has(flRow.status);
  const out = {
    status: flRow.status,
    ...(flRow.reason ? { reason: flRow.reason } : {}),
    evidence: flRow.evidence ?? 'bone_local_cage_resampled',
    ...(flRow.postFitNeutral ? {
      postFitNeutral: {
        overlapCells: flRow.postFitNeutral.overlapCells,
        belowSoleCells: flRow.postFitNeutral.belowSoleCells,
        maxPenetrationM: flRow.postFitNeutral.maxPenetrationM,
      },
    } : {}),
    ...(admitted && flRow.boneTransforms ? { boneTransforms: flRow.boneTransforms } : {}),
    ...(flRow.occlusionProof ? {
      occlusionProof: {
        ...flRow.occlusionProof,
        coverableBodyRegions,
      },
    } : {}),
    ...(flRow.layeredVerification ? { layeredVerification: flRow.layeredVerification } : {}),
    ...(flRow.failure ? { failure: flRow.failure } : {}),
  };
  return out;
}

async function writeAtomically(path, content) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, content, { flag: 'wx' });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function ensureEnrichedFourLayerIndex(indexPath, checkOnly, refCage) {
  const existing = JSON.parse(await readFile(indexPath, 'utf8'));
  if (checkOnly && existing.fourLayerSchemaVersion === 2) {
    return { matrix: existing, indexBytes: await readFile(indexPath) };
  }

  // Compile authoritative M3-01 4-layer matrix while preserving 100% of legacy schema v1 fields
  // required by tests/round6-wardrobe-index.test.js and scripts/engineering/check-world-coverage.mjs.
  const flIndex = await compileWardrobeIndex({
    mode: 'four_layer',
    onProgress: msg => console.error(`[M3-01 four_layer] ${msg}`),
  });
  const flRaceById = new Map(flIndex.races.map(r => [r.id, r]));
  const flWearableById = new Map(flIndex.wearables.map(w => [w.id, w]));

  const live = await discoverWearableCatalog({ entryIds: existing.wearables.map(w => w.id) });
  const liveById = new Map(live.map(item => [item.id, item]));

  // Build per-race species cages so coverableBodyRegions respects SpeciesFeatureGuard 1:1
  const speciesCages = new Map();
  for (const raceRecord of existing.races) {
    const profile = raceCatalog.races[raceRecord.id];
    const { ASSET_ENTRY: entry } = await import(pathToFileURL(resolve(root, profile.standaloneModulePath)));
    const bare = buildRace(entry, profile, false);
    const origin = [Math.floor(bare.grid.dimX / 2), 0, Math.floor(bare.grid.dimZ / 2)];
    const anatomy = indexAnatomyGrid(bare.grid, origin);
    const exportCage = buildExportBodyCage(bare.cage.bodyProfile);
    speciesCages.set(raceRecord.id, measureSpeciesBodyCage(raceRecord, exportCage, anatomy));
  }

  const enriched = {
    ...existing,
    schemaVersion: 1,
    fourLayerSchemaVersion: 2,
    scope: {
      ...existing.scope,
      fourLayerPose: flIndex.scope.pose,
      fourLayerPolicy: flIndex.scope.authoredTransformPolicy,
    },
    summary: {
      ...existing.summary,
      fourLayer: {
        mode: flIndex.summary.mode,
        rawOverlappingPairs: flIndex.summary.rawOverlappingPairs,
        postFitOverlappingPairs: flIndex.summary.postFitOverlappingPairs,
        admittedPairs: flIndex.summary.admittedPairs,
        wearablesWithAdmittedPath: flIndex.summary.wearablesWithAdmittedPath,
        byStatus: flIndex.summary.byStatus,
        byReason: flIndex.summary.byReason,
        bySlot: flIndex.summary.bySlot,
      },
    },
    races: existing.races.map(r => {
      const fl = flRaceById.get(r.id);
      return {
        ...r,
        ...(fl?.bodyCageLandmarks ? { bodyCageLandmarks: fl.bodyCageLandmarks } : {}),
        ...(fl?.protectedOrgans ? { protectedOrgans: fl.protectedOrgans } : {}),
      };
    }),
    wearables: existing.wearables.map(item => {
      const flItem = flWearableById.get(item.id);
      const flRowByRace = new Map((flItem?.compatibility ?? []).map(r => [r.raceId, r]));
      const src = liveById.get(item.id);
      const descriptor = detectBuilderContract(src).invoke(item.id, { entryId: item.id, mode: 'wearable', lod: 0, lodLevel: 0 });
      try {
        return {
          ...item,
          compatibility: item.compatibility.map(row => {
            const flRow = flRowByRace.get(row.raceId);
            if (!flRow) return row;
            const coverable = ADMITTED_FOUR_LAYER_STATUSES.has(flRow.status)
              ? computeCoverableOcclusionRegions(descriptor, flRow, speciesCages.get(row.raceId), refCage)
              : [];
            return {
              ...row,
              fourLayer: compactFourLayerRow(flRow, coverable),
            };
          }),
        };
      } finally {
        descriptor?.dispose?.();
      }
    }),
  };

  const serialized = JSON.stringify(enriched, null, 2) + '\n';
  if (checkOnly) {
    assert.equal(hash(await readFile(indexPath)), hash(serialized), `Stale four_layer wardrobe index: ${indexPath}`);
  } else {
    await writeAtomically(indexPath, serialized);
  }
  return { matrix: enriched, indexBytes: Buffer.from(serialized, 'utf8'), speciesCages };
}

const V7_BONE_KEY_TO_GODOT = Object.freeze({
  pelvis: 'pelvis',
  torso: 'chest',
  neck: 'neck',
  head: 'head',
  armRU: 'upperArm.R',
  armRL: 'forearm.R',
  handR: 'hand.R',
  armLU: 'upperArm.L',
  armLL: 'forearm.L',
  handL: 'hand.L',
  legRU: 'thigh.R',
  legRL: 'shin.R',
  legLU: 'thigh.L',
  legLL: 'shin.L',
  skirtF: 'skirt_F',
  skirtB: 'skirt_B',
  capeCurtain: 'capeCurtain',
});

function extractBoneGridVoxels(bg) {
  const { grid, pivot } = bg;
  const ox = Math.round(pivot[0]);
  const oy = Math.round(pivot[1]);
  const oz = Math.round(pivot[2]);
  const strideY = grid.dimX * grid.dimZ;
  const out = [];
  for (let y = 0; y < grid.dimY; y++) {
    const yb = y * strideY;
    for (let z = 0; z < grid.dimZ; z++) {
      const rb = yb + z * grid.dimX;
      for (let x = 0; x < grid.dimX; x++) {
        const packed = grid.cells[rb + x];
        if (!packed) continue;
        const matId = (packed >>> 24) & 0xff;
        const rawMat = grid.materialKeys[matId - 1] || 'fabric';
        out.push({
          x: x - ox,
          y: y - oy,
          z: z - oz,
          color: packed & 0xffffff,
          material: normalizeV7SemanticMaterial(rawMat),
        });
      }
    }
  }
  return out;
}

async function runV7Bake({ outDir, checkOnly, includeGloves, onlyIds }) {
  const targetRoot = outDir ? resolve(outDir) : godot;
  const v7AssetDir = 'assets/wardrobe_v7';
  const catalogSources = await discoverWearableCatalog();
  const existingIds = new Set(catalogSources.map(s => s.entryId));
  const extraGloves = includeGloves ? await discoverStandaloneGlovesSources(existingIds) : [];
  let sources = [...catalogSources, ...extraGloves].sort((a, b) => a.entryId.localeCompare(b.entryId));
  if (onlyIds && onlyIds.size > 0) {
    sources = sources.filter(s => onlyIds.has(s.entryId));
  }

  let registryById = new Map();
  try {
    const registry = JSON.parse(await readFile(resolve(godot, 'data/full_catalog_registry.json'), 'utf8'));
    registryById = new Map(registry.entries.map(item => [item.id, item]));
  } catch {
    registryById = new Map();
  }

  // Build canonical V7 target cages for all 17 playable races (plus Human reference cage)
  const raceCages = new Map();
  const raceSpecies = new Map();
  const racesOut = {};
  for (const raceId of raceCatalog.raceOrder) {
    const profile = raceCatalog.races[raceId];
    const preset = getV7PlayableRacePreset(raceId);
    const built = buildV7HumanoidSegments({ ...preset, raceId, outfitMode: 'underlayer' });
    const cage = buildV7TargetCage(built);
    raceCages.set(raceId, cage);
    raceSpecies.set(raceId, preset?.species ?? null);
    racesOut[raceId] = {
      default_build: profile.defaultBuildId,
      cage_id: V7_STYLE_ID,
      body_pitch_m: built.dims.bodyPitchM,
      garment_pitch_m: built.dims.handPitchM,
      headwear_pitch_m: built.dims.headPitchM,
      stature_bare_m: built.dims.landmarksM.statureBareM,
      protected_regions: ['HAND_L', 'HAND_R', 'HEAD', 'NECK'],
      restricted: false,
    };
  }
  const refRaceId = 'c2_rc_race_morningstar_human';
  const refCageTemplate = raceCages.get(refRaceId);

  let fileCount = 0;
  const writeOutput = async (relativePath, content) => {
    const absPath = resolve(targetRoot, relativePath);
    if (checkOnly) {
      assert.equal(hash(await readFile(absPath)), hash(content), `Stale V7 wardrobe bake: ${relativePath}`);
    } else {
      await writeAtomically(absPath, content);
    }
    fileCount++;
    return `res://${relativePath}`;
  };

  if (!checkOnly) {
    await mkdir(resolve(targetRoot, v7AssetDir), { recursive: true });
    await mkdir(resolve(targetRoot, 'data'), { recursive: true });
  }

  const catalogOut = {
    schema: 1,
    v7_schema_version: 1,
    cage_id: V7_STYLE_ID,
    admission_scope: 'V7 multi-pitch (1.5625 cm garments/capes/gloves, 1.25 cm headwear) full wardrobe runtime catalog',
    pitches_m: {
      body: 0.03125,
      garment: 0.015625,
      headwear: 0.0125,
      gloves: 0.015625,
    },
    races: racesOut,
    items: {},
    mutually_exclusive: {},
  };

  let bakedItems = 0;
  let retiredHairItems = 0;
  const bakedSlots = new Set();

  for (const source of sources) {
    const entryId = source.entryId;
    const descriptor = detectBuilderContract(source).invoke(entryId, { entryId, mode: 'wearable', lod: 0, lodLevel: 0 });
    try {
      const v7Meta = extractV7GarmentMetadata(entryId, descriptor);
      const culture = registryById.get(entryId)?.culture;
      const itemData = {
        name_zh: source.name,
        cultures: culture ? [culture] : [],
        host_slot: descriptor.hostSlot ?? source.hostSlot,
        mount_slot: descriptor.mountSlot ?? null,
        layer: descriptor.layer ?? 2,
        cage_id: V7_STYLE_ID,
        vox: v7Meta.targetPitchM,
        hair_coexistence_tier: v7Meta.hairCoexistenceTier,
        hair_render_variant: v7Meta.hairRenderVariant,
        split_skirt: v7Meta.splitSkirt,
        footwear_l1: v7Meta.footwearL1,
        rigid_backpiece: v7Meta.rigidBackpiece,
        gloves_native: v7Meta.glovesNative,
        retired_legacy_hair: v7Meta.retiredLegacyHair,
        legacy_hair_alias_target: v7Meta.legacyHairAliasTarget,
        pairs: {},
      };
      catalogOut.items[entryId] = itemData;

      if (v7Meta.retiredLegacyHair) {
        itemData.reason = 'retired_legacy_hair_alias_to_option3';
        retiredHairItems++;
        continue;
      }

      const freshRefCage = { ...refCageTemplate, outerEnv: { ...refCageTemplate.outerEnv } };
      const adapted = adaptStockGarmentToV7(entryId, descriptor, freshRefCage);
      if (adapted.totalVoxels <= 0 || adapted.boneGrids.length === 0) {
        itemData.reason = 'v7_empty_output';
        continue;
      }

      const namedParts = [];
      const allVoxels = [];
      for (let i = 0; i < adapted.boneGrids.length; i++) {
        const bg = adapted.boneGrids[i];
        const godotBone = V7_BONE_KEY_TO_GODOT[bg.boneKey] || bg.boneKey;
        const voxels = extractBoneGridVoxels(bg);
        if (voxels.length === 0) continue;
        namedParts.push({
          name: `${safePartName(godotBone)}_${i}`,
          bone: godotBone,
          voxels,
        });
        for (const v of voxels) allVoxels.push(v);
      }
      if (namedParts.length === 0) {
        itemData.reason = 'v7_empty_output';
        continue;
      }

      const payload = encodeVoxelQuadsPayload(namedParts, {
        vox: adapted.targetPitchM,
        extraMeta: {
          cage_id: V7_STYLE_ID,
          hair_coexistence_tier: v7Meta.hairCoexistenceTier,
          hair_render_variant: v7Meta.hairRenderVariant,
          split_skirt: v7Meta.splitSkirt,
          footwear_l1: v7Meta.footwearL1,
          rigid_backpiece: v7Meta.rigidBackpiece,
          gloves_native: v7Meta.glovesNative,
        },
      });
      itemData.bake = await writeOutput(`${v7AssetDir}/${entryId}.json`, JSON.stringify(payload) + '\n');
      const uniqueBones = [...new Set(namedParts.map(p => p.bone))];
      itemData.bind_bone = uniqueBones[0];
      itemData.bind_bones = uniqueBones;
      itemData.part_bones = Object.fromEntries(namedParts.map(p => [p.name, p.bone]));
      itemData.allowed_host_slots = descriptor.mountSlot === 'shawl'
        ? ['upper_outfit', 'cloak_backpiece']
        : [itemData.host_slot];
      itemData.dye_channels = dyeChannels(allVoxels);

      for (const raceId of raceCatalog.raceOrder) {
        const rCage = raceCages.get(raceId);
        const rScale = round5(rCage.gp / refCageTemplate.gp);
        const hScale = round5(rCage.hp / refCageTemplate.hp);
        itemData.pairs[raceId] = {
          ok: true,
          status: v7Meta.glovesNative ? 'v7_native_fit' : 'v7_adapted_fit',
          cage_id: V7_STYLE_ID,
          target_pitch_m: (itemData.host_slot === 'headwear_hat' || itemData.host_slot === 'face_accessory')
            ? rCage.hp
            : rCage.gp,
          pitch_scale: (itemData.host_slot === 'headwear_hat' || itemData.host_slot === 'face_accessory')
            ? hScale
            : rScale,
          hides_default_boots: v7Meta.footwearL1,
          occlusion_regions: [],
        };
      }

      bakedItems++;
      bakedSlots.add(itemData.host_slot);
    } finally {
      descriptor?.dispose?.();
    }
  }

  await writeOutput('data/wardrobe_runtime_v1.json', JSON.stringify(catalogOut, null, 2) + '\n');
  console.log(JSON.stringify({
    mode: 'v7',
    cage_id: V7_STYLE_ID,
    outDir: targetRoot,
    fileCount,
    items: bakedItems,
    retiredLegacyHair: retiredHairItems,
    races: raceCatalog.raceOrder.length,
    slots: [...bakedSlots].sort(),
  }));
}

async function main() {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean' },
      'refresh-index': { type: 'boolean' },
      v7: { type: 'boolean' },
      'out-dir': { type: 'string' },
      'include-gloves': { type: 'boolean' },
      only: { type: 'string' },
    },
  });
  if (values.v7) {
    const onlyIds = values.only
      ? new Set(values.only.split(',').map(s => s.trim()).filter(Boolean))
      : null;
    await runV7Bake({
      outDir: values['out-dir'] || null,
      checkOnly: Boolean(values.check),
      includeGloves: Boolean(values['include-gloves']),
      onlyIds,
    });
    return;
  }
  const refCage = buildReferenceHeroBoneCage();
  const indexPath = resolve(godot, 'data/wardrobe_index_v1.json');
  const existingRaw = await readFile(indexPath);
  const existingParsed = JSON.parse(existingRaw);

  let matrix = existingParsed;
  let sourceIndex = existingRaw;
  let speciesCages = null;
  if (values['refresh-index'] || existingParsed.fourLayerSchemaVersion !== 2) {
    const refreshed = await ensureEnrichedFourLayerIndex(indexPath, Boolean(values.check), refCage);
    matrix = refreshed.matrix;
    sourceIndex = refreshed.indexBytes;
    speciesCages = refreshed.speciesCages ?? null;
  }

  const candidates = matrix.wearables.filter(hasAnyAdmittedPair);
  const live = await discoverWearableCatalog({ entryIds: matrix.wearables.map(w => w.id) });
  assert.equal(live.length, matrix.wearables.length, 'Live wardrobe diverged from Phase 1');
  const byId = new Map(live.map(item => [item.id, item]));
  const registry = JSON.parse(await readFile(resolve(godot, 'data/full_catalog_registry.json'), 'utf8'));
  const registryById = new Map(registry.entries.map(item => [item.id, item]));

  const catalog = {
    schema: 1,
    m3_schema_version: 2,
    phase1_sha256: hash(sourceIndex),
    admission_scope: 'M3-02 multi-bone, multi-layer 7-slot runtime wardrobe (native_fit + adapted_fit + verified_layered_fit; cloth capes gated for M3-03)',
    layer_clearances_m: Object.fromEntries(Object.entries(EQUIPMENT_LAYER_BANDS).map(([k, v]) => [k, v.minClearanceM])),
    races: {},
    items: {},
    mutually_exclusive: {},
  };

  let fileCount = 0;
  const output = async (relative, data) => {
    const target = resolve(godot, relative);
    if (values.check) {
      assert.equal(hash(await readFile(target)), hash(data), `Stale wardrobe bake: ${relative}`);
    } else {
      await writeFile(target, data);
    }
    fileCount++;
    return `res://${relative}`;
  };
  if (!values.check) await mkdir(resolve(godot, assetDir), { recursive: true });

  const bakeGlb = async (basename, nodes) => {
    const glb = writeGlb({ name: basename, nodes });
    const packed = { bytes: glb.byteLength, sha256: hash(glb), glbGzip: gzipSync(glb, { level: 9 }).toString('base64') };
    return output(`${assetDir}/${basename}.json`, JSON.stringify(packed) + '\n');
  };

  const bakeQuads = async (basename, namedParts) => {
    const packed = encodeVoxelQuadsPayload(namedParts);
    return output(`${assetDir}/${basename}.json`, JSON.stringify(packed) + '\n');
  };

  const liveAnatomy = new Map();
  const bodiesByRace = new Map();
  const raceRecordsById = new Map(matrix.races.map(r => [r.id, r]));
  speciesCages ??= new Map();

  for (const record of matrix.races) {
    const profile = raceCatalog.races[record.id];
    const { ASSET_ENTRY: entry } = await import(pathToFileURL(resolve(root, profile.standaloneModulePath)));
    assert.equal(entry.id, record.id);
    const headSculptSplitRequired = record.id !== aasimar && record.profileModularity === 'needs_sculpt_split';
    const body = buildRace(entry, profile, true);
    const origin = [Math.floor(body.grid.dimX / 2), 0, Math.floor(body.grid.dimZ / 2)];
    const anatomy = indexAnatomyGrid(body.grid, origin);
    liveAnatomy.set(record.id, anatomy);
    bodiesByRace.set(record.id, body);
    if (!speciesCages.has(record.id)) {
      const bare = buildRace(entry, profile, false);
      const bareOrigin = [Math.floor(bare.grid.dimX / 2), 0, Math.floor(bare.grid.dimZ / 2)];
      const exportCage = buildExportBodyCage(bare.cage.bodyProfile);
      speciesCages.set(record.id, measureSpeciesBodyCage(record, exportCage, indexAnatomyGrid(bare.grid, bareOrigin)));
    }
    const shape = Object.fromEntries(bodyTypes.map(key => [key, body.cage.bodyProfile[key]]));
    const surfaceMasks = classifyBodySurface(speciesCages.get(record.id));
    const protectedRegions = Object.values(surfaceMasks)
      .filter(m => m.maskClass === 'always_visible' || m.maskClass === 'species_feature_guard')
      .map(m => m.region)
      .sort();
    const race = {
      default_build: profile.defaultBuildId,
      shape,
      restricted: false,
      head_sculpt_split_required: headSculptSplitRequired,
      protected_regions: protectedRegions,
    };
    catalog.races[record.id] = race;
    if (record.id === aasimar) {
      const dressed = extractAasimar(body, true);
      const bareBody = buildRace(entry, profile, false);
      const bare = extractAasimar(bareBody, false);
      assert.deepEqual(dressed.halo, bare.halo);
      const claspNodes = [-1, 1].map((sign, i) => ({
        ...meshSegment(`Clasp${i}`, dressed.clasps.filter(c => Math.sign(c.x) === sign)),
        attachedBone: sign < 0 ? 'shoulder.L' : 'shoulder.R',
      }));
      const bodyParts = bodySegments(dressed.body, body.cage, claspNodes);
      const bareParts = bodySegments(bare.body, bareBody.cage);
      race.species_features = {
        id: 'aasimar_celestial_halo',
        bone: 'head',
        halo_cells: 198,
        clasp_cells: 20,
        shoulder_half_width_m: dressed.shoulderHalfWidth,
        shoulder_landmark_m: body.cage.landmarks.arm.shoulder,
        halo_offset_m: body.accent.offsetY,
        halo: await bakeGlb('aasimar_halo', [meshSegment('Halo', dressed.halo)]),
        dressed_body: await bakeGlb('aasimar_dressed', bodyParts),
        bare_body: await bakeGlb('aasimar_bare', bareParts),
        dressed_bones: Object.fromEntries(bodyParts.map(n => [n.name, n.attachedBone])),
        bare_bones: Object.fromEntries(bareParts.map(n => [n.name, n.attachedBone])),
      };
      race.fitted_body = { mesh: race.species_features.dressed_body, bones: race.species_features.dressed_bones };
    }
  }

  const candidateIds = new Set(candidates.map(w => w.id));
  const admitted = new Map();
  const admittedSlots = new Set();

  for (const item of matrix.wearables) {
    const source = byId.get(item.id);
    const culture = registryById.get(item.id)?.culture;
    const data = {
      name_zh: source.name,
      cultures: culture ? [culture] : [],
      host_slot: item.hostSlot,
      mount_slot: item.mountSlot,
      layer: item.layer,
      pairs: {},
    };
    catalog.items[item.id] = data;
    if (!candidateIds.has(item.id)) continue;

    const descriptor = detectBuilderContract(source).invoke(item.id, { entryId: item.id, mode: 'wearable', lod: 0, lodLevel: 0 });
    try {
      const check = inspectWearableDescriptor(descriptor, item.id);
      assert.equal(hash(JSON.stringify(descriptor)), item.build.descriptorSha256, `Stale Phase 1 descriptor: ${item.id}`);
      assert.equal(check.issues.length, 0, `Invalid immutable descriptor: ${item.id}`);

      const adm = admissibleMultiBoneDescriptor(descriptor);
      if (!adm.ok) {
        data.reason = adm.reason;
        continue;
      }

      const isLegacyRigidHead = rigidHeadDescriptor(descriptor);
      const allowedHostSlots = descriptor.mountSlot === 'shawl'
        ? ['upper_outfit', 'cloak_backpiece']
        : [descriptor.hostSlot];

      for (const pair of item.compatibility) {
        const raceRecord = raceRecordsById.get(pair.raceId);
        const headSplitBlocked = raceRecord?.id !== aasimar &&
          raceRecord?.profileModularity === 'needs_sculpt_split' &&
          descriptor.hostSlot === 'headwear_hat';

        if (headSplitBlocked) {
          data.pairs[pair.raceId] = { ok: false, reason: 'species_split_required' };
          continue;
        }

        const fl = pair.fourLayer ?? null;
        const flStatus = fl?.status ?? pair.status;
        const flAdmitted = ADMITTED_FOUR_LAYER_STATUSES.has(flStatus);
        const legacyAasimarHead = isLegacyRigidHead && pair.raceId === aasimar && legacyPoseAdmission(pair);

        if (!flAdmitted && !legacyAasimarHead) continue;

        if (isLegacyRigidHead && flStatus === 'native_fit') {
          const witness = measureNeutralOverlap(check.cells, liveAnatomy.get(pair.raceId));
          if (witness.overlapCells === 0) {
            data.pairs[pair.raceId] = {
              ok: true,
              status: pair.raceId === aasimar ? 'native_fit_separated_head_feature' : 'native_fit',
              bone_transforms: compactBoneTransforms(fl?.boneTransforms, descriptor.layer),
              occlusion_regions: [],
              layer_clearance_m: (EQUIPMENT_LAYER_BANDS[descriptor.layer] ?? EQUIPMENT_LAYER_BANDS[2]).minClearanceM,
            };
          } else {
            data.pairs[pair.raceId] = { ok: false, reason: 'default_outfit_or_hair_intersection', witness };
          }
          continue;
        }

        if (legacyAasimarHead && !flAdmitted) {
          const witness = measureNeutralOverlap(check.cells, liveAnatomy.get(pair.raceId));
          data.pairs[pair.raceId] = witness.overlapCells === 0
            ? {
              ok: true,
              status: 'native_fit_separated_head_feature',
              bone_transforms: {},
              occlusion_regions: [],
              layer_clearance_m: (EQUIPMENT_LAYER_BANDS[descriptor.layer] ?? EQUIPMENT_LAYER_BANDS[2]).minClearanceM,
            }
            : { ok: false, reason: 'default_outfit_or_hair_intersection', witness };
          continue;
        }

        const occlusionRegions = fl?.occlusionProof?.coverableBodyRegions
          ?? computeCoverableOcclusionRegions(descriptor, fl, speciesCages.get(pair.raceId), refCage);
        data.pairs[pair.raceId] = {
          ok: true,
          status: pair.raceId === aasimar && flStatus === 'native_fit' && descriptor.hostSlot === 'headwear_hat'
            ? 'native_fit_separated_head_feature'
            : flStatus,
          bone_transforms: compactBoneTransforms(fl?.boneTransforms, descriptor.layer),
          occlusion_regions: occlusionRegions,
          layer_clearance_m: (EQUIPMENT_LAYER_BANDS[descriptor.layer] ?? EQUIPMENT_LAYER_BANDS[2]).minClearanceM,
        };
      }

      const passed = Object.keys(data.pairs).filter(id => data.pairs[id].ok);
      if (!passed.length) continue;

      if (isLegacyRigidHead) {
        const part = meshSegment('HeadWearable', descriptor.wearableParts[0].voxels);
        const surfaceCount = part.buffers.length;
        const vertices = part.buffers.reduce((count, buffer) => count + buffer.positions.length / 3, 0);
        if (surfaceCount > 4 || vertices > 90_000) {
          data.reason = 'wearable_lod_budget_exceeded';
          data.pairs = {};
          continue;
        }
        data.bake = await bakeGlb(item.id, [part]);
        data.bind_bone = 'head';
        data.bind_bones = ['head'];
        data.part_bones = { HeadWearable: 'head' };
      } else {
        const namedParts = descriptor.wearableParts.map((part, idx) => ({
          name: `${safePartName(part.bone)}_${idx}`,
          bone: part.bone,
          voxels: part.voxels,
        }));
        data.bake = await bakeQuads(item.id, namedParts);
        const uniqueBones = [...new Set(namedParts.map(p => p.bone))];
        data.bind_bone = uniqueBones[0];
        data.bind_bones = uniqueBones;
        data.part_bones = Object.fromEntries(namedParts.map(p => [p.name, p.bone]));
      }

      data.allowed_host_slots = allowedHostSlots;
      data.dye_channels = dyeChannels(check.cells);
      admitted.set(item.id, {
        cells: check.cells,
        slot: item.hostSlot,
        mountSlot: item.mountSlot,
        layer: item.layer,
        bones: new Set(data.bind_bones),
        isHeadSpace: item.hostSlot === 'headwear_hat' || item.hostSlot === 'face_accessory',
      });
      for (const s of allowedHostSlots) admittedSlots.add(s);
    } finally {
      descriptor?.dispose?.();
    }
  }

  const passedRaces = new Set(Object.values(catalog.items).flatMap(item =>
    Object.keys(item.pairs).filter(id => item.pairs[id].ok)));
  for (const id of passedRaces) {
    if (id === aasimar) continue;
    const { cells, cage } = bodiesByRace.get(id);
    if (LEGACY_GLB_BODY_RACES.has(id)) {
      const parts = bodySegments(cells, cage);
      catalog.races[id].fitted_body = {
        mesh: await bakeGlb(`${id}_fitted_body`, parts),
        bones: Object.fromEntries(parts.map(n => [n.name, n.attachedBone])),
      };
    } else {
      const parts = bodyQuadParts(cells, cage);
      catalog.races[id].fitted_body = {
        mesh: await bakeQuads(`${id}_fitted_body`, parts),
        bones: Object.fromEntries(parts.map(n => [n.name, n.bone])),
      };
    }
  }

  // Pairwise mutual exclusion:
  // - Head-space pairs (headwear_hat vs face_accessory) preserve exact zero-overlap check.
  // - Body multi-slot pairs on DIFFERENT concentric layers (L1 < L2 < L3 < L4) stack via layer clearance;
  //   only same-layer same-bone overlapping body pairs are marked mutually exclusive.
  for (const [a, left] of admitted) {
    const conflicts = [];
    for (const [b, right] of admitted) {
      if (a >= b || left.slot === right.slot) continue;
      if (left.isHeadSpace && right.isHeadSpace) {
        if (duplicateBindCells([...left.cells, ...right.cells])) conflicts.push(b);
        continue;
      }
      if (left.isHeadSpace !== right.isHeadSpace) continue;
      if (left.layer !== right.layer) continue;
      const sharesBone = [...left.bones].some(bone => right.bones.has(bone));
      if (!sharesBone) continue;
      const overlap = duplicateBindCells([...left.cells, ...right.cells]);
      const minCells = Math.min(left.cells.length, right.cells.length);
      if (overlap > Math.max(25, Math.floor(minCells * 0.08))) conflicts.push(b);
    }
    if (conflicts.length) catalog.mutually_exclusive[a] = conflicts;
  }

  await output('data/wardrobe_runtime_v1.json', JSON.stringify(catalog, null, 2) + '\n');
  const totalOkPairs = Object.values(catalog.items).reduce(
    (n, item) => n + Object.values(item.pairs).filter(p => p.ok).length,
    0,
  );
  console.log(JSON.stringify({
    fileCount,
    items: admitted.size,
    pairs: totalOkPairs,
    races: passedRaces.size,
    slots: [...admittedSlots].sort(),
  }));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
