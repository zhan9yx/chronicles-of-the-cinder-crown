#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';
import raceCatalog from '../../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import slotMapping from '../../../data/characters/slot_mapping.json' with { type: 'json' };
import { VoxelCraftGrid } from '../../../src/core/VoxelCraftKernel.js';
import { buildBodyCage, classifyPointToBodyRegion } from '../../../src/avatar/HumanoidBodyCage.js';
import { sculptAasimarCelestialHalo } from '../../../src/content/packs/races_classes/modular_parts/aasimar_parts.js';
import { writeGlb } from '../lib/glb-writer.mjs';
import { resolveDeclaredMaterial } from '../lib/semantic-materials.mjs';
import { detectBuilderContract, discoverWearableCatalog } from '../lib/wardrobe-catalog.mjs';
import { inspectWearableDescriptor } from './compile-wardrobe-index.mjs';
import { duplicateBindCells, indexAnatomyGrid, measureNeutralOverlap } from './bind-fit.mjs';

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

function poseAdmission(row) {
  return row.status === 'native_fit' || (row.raceId === aasimar && row.reason === 'species_split_parity_unverified');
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
    cells.push({ x: inPlane % grid.dimX - cx, y: Math.floor(index / plane),
      z: Math.floor(inPlane / grid.dimX) - cz, color: packed & 0xffffff,
      material: grid.materialKeys[(packed >>> 24) - 1] });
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

function bareOrDressedOptions(id, profile, withOutfit) {
  return {
    outfitId: withOutfit ? 'hat_off' : 'base_body', showHat: false, lod: 0,
    appearanceRecipe: {
      raceId: id, buildId: profile.defaultBuildId, heightScale: 1,
      ...(withOutfit ? {} : { hairstyleId: id === steppe ? null : '' }),
    },
  };
}

function buildRace(entry, profile, withOutfit) {
  let grid;
  const handle = entry.buildVisual({ ...bareOrDressedOptions(entry.id, profile, withOutfit),
    inspectGrid(captured, part) { if (part === 'root') grid = captured; } });
  try {
    assert.ok(grid && grid.voxelSizeMeters === vox && handle.assetId === entry.id, `Missing 1 cm race grid: ${entry.id}`);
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
  const brush = { setM(x, y, z, color, kind) {
    const ix = Math.round(cx + x / vox) - cx;
    const iy = Math.round(y / vox);
    const iz = Math.round(cz + z / vox) - cz;
    assert.ok([ix, iy, iz].every(Number.isFinite), 'Non-finite aasimar landmark');
    painted.set(cellKey(ix, iy, iz), { x: ix, y: iy, z: iz, color, material: material[kind] });
  } };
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

  // Keep the authored X/Z filigree motif. Sit each clasp just above the
  // occupied shoulder surface where the old landmark was absent.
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

function bodySegments(cells, cage, extras = []) {
  const byBone = new Map();
  for (const c of cells) {
    const region = classifyPointToBodyRegion((c.x + 0.5) * vox, (c.y + 0.5) * vox, (c.z + 0.5) * vox, cage);
    const bone = cage.bodyMask[region]?.bone;
    assert.ok(bone, `Missing ownership for ${region}`);
    if (!byBone.has(bone)) byBone.set(bone, []);
    byBone.get(bone).push(c);
  }
  const nodes = [...byBone].map(([bone, part], index) => ({ ...meshSegment(`BodyPart${index}`, part), attachedBone: bone }));
  return [...nodes, ...extras];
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

async function main() {
  const { values } = parseArgs({ options: { check: { type: 'boolean' } } });
  const sourceIndex = await readFile(resolve(godot, 'data/wardrobe_index_v1.json'));
  const matrix = JSON.parse(sourceIndex);
  const candidates = matrix.wearables.filter(w => w.compatibility.some(poseAdmission));
  const live = await discoverWearableCatalog({ entryIds: matrix.wearables.map(w => w.id) });
  assert.equal(live.length, matrix.wearables.length, 'Live wardrobe diverged from Phase 1');
  const byId = new Map(live.map(item => [item.id, item]));
  const registry = JSON.parse(await readFile(resolve(godot, 'data/full_catalog_registry.json'), 'utf8'));
  const registryById = new Map(registry.entries.map(item => [item.id, item]));
  const catalog = { schema: 1, phase1_sha256: hash(sourceIndex),
    admission_scope: 'one articulated rigid head item or jointly checked zero-overlap headwear; hat-off default race geometry',
    races: {}, items: {}, mutually_exclusive: {} };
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
  const bake = async (basename, nodes) => {
    const glb = writeGlb({ name: basename, nodes });
    const packed = { bytes: glb.byteLength, sha256: hash(glb), glbGzip: gzipSync(glb, { level: 9 }).toString('base64') };
    return output(`${assetDir}/${basename}.json`, JSON.stringify(packed) + '\n');
  };

  const liveAnatomy = new Map();
  const bodiesByRace = new Map();
  for (const record of matrix.races) {
    const profile = raceCatalog.races[record.id];
    const { ASSET_ENTRY: entry } = await import(pathToFileURL(resolve(root, profile.standaloneModulePath)));
    assert.equal(entry.id, record.id);
    const restricted = record.id !== aasimar && record.profileModularity === 'needs_sculpt_split';
    const body = buildRace(entry, profile, true);
    const origin = [Math.floor(body.grid.dimX / 2), 0, Math.floor(body.grid.dimZ / 2)];
    liveAnatomy.set(record.id, indexAnatomyGrid(body.grid, origin));
    if (candidates.some(item => item.compatibility.some(pair => pair.raceId === record.id && poseAdmission(pair)))) {
      bodiesByRace.set(record.id, body);
    }
    const shape = Object.fromEntries(bodyTypes.map(key => [key, body.cage.bodyProfile[key]]));
    const race = { default_build: profile.defaultBuildId, shape, restricted };
    catalog.races[record.id] = race;
    if (record.id === aasimar) {
      const dressed = extractAasimar(body, true);
      const bareBody = buildRace(entry, profile, false);
      const bare = extractAasimar(bareBody, false);
      assert.deepEqual(dressed.halo, bare.halo);
      const claspNodes = [-1, 1].map((sign, i) => ({
        ...meshSegment(`Clasp${i}`, dressed.clasps.filter(c => Math.sign(c.x) === sign)), attachedBone: sign < 0 ? 'shoulder.L' : 'shoulder.R',
      }));
      const bodyParts = bodySegments(dressed.body, body.cage, claspNodes);
      const bareParts = bodySegments(bare.body, bareBody.cage);
      race.species_features = {
        id: 'aasimar_celestial_halo', bone: 'head', halo_cells: 198, clasp_cells: 20,
        shoulder_half_width_m: dressed.shoulderHalfWidth, shoulder_landmark_m: body.cage.landmarks.arm.shoulder,
        halo_offset_m: body.accent.offsetY,
        halo: await bake('aasimar_halo', [meshSegment('Halo', dressed.halo)]),
        dressed_body: await bake('aasimar_dressed', bodyParts),
        bare_body: await bake('aasimar_bare', bareParts),
        dressed_bones: Object.fromEntries(bodyParts.map(n => [n.name, n.attachedBone])),
        bare_bones: Object.fromEntries(bareParts.map(n => [n.name, n.attachedBone])),
      };
      race.fitted_body = { mesh: race.species_features.dressed_body, bones: race.species_features.dressed_bones };
    }
  }

  const candidateIds = new Set(candidates.map(w => w.id));
  const admitted = new Map();
  for (const item of matrix.wearables) {
    const source = byId.get(item.id);
    const culture = registryById.get(item.id)?.culture;
    const data = { name_zh: source.name, cultures: culture ? [culture] : [], pairs: {} };
    catalog.items[item.id] = data;
    if (!candidateIds.has(item.id)) continue;
    const descriptor = detectBuilderContract(source).invoke(item.id, { entryId: item.id, mode: 'wearable', lod: 0, lodLevel: 0 });
    const check = inspectWearableDescriptor(descriptor, item.id);
    assert.equal(hash(JSON.stringify(descriptor)), item.build.descriptorSha256, `Stale Phase 1 descriptor: ${item.id}`);
    assert.equal(check.issues.length, 0, `Invalid immutable descriptor: ${item.id}`);
    if (!rigidHeadDescriptor(descriptor)) {
      data.reason = descriptor.clothPanel ? 'cloth_motion_unverified' : 'unsupported_runtime_binding';
      continue;
    }
    const part = meshSegment('HeadWearable', descriptor.wearableParts[0].voxels);
    const surfaceCount = part.buffers.length;
    const vertices = part.buffers.reduce((count, buffer) => count + buffer.positions.length / 3, 0);
    if (surfaceCount > 4 || vertices > 90_000) {
      data.reason = 'wearable_lod_budget_exceeded';
      continue;
    }
    for (const pair of item.compatibility.filter(poseAdmission)) {
      const witness = measureNeutralOverlap(check.cells, liveAnatomy.get(pair.raceId));
      data.pairs[pair.raceId] = witness.overlapCells === 0
        ? { ok: true, status: pair.raceId === aasimar ? 'native_fit_separated_head_feature' : pair.status }
        : { ok: false, reason: 'default_outfit_or_hair_intersection', witness };
    }
    const passed = Object.keys(data.pairs).filter(id => data.pairs[id].ok);
    if (!passed.length) continue;
    data.bake = await bake(item.id, [part]);
    data.bind_bone = 'head';
    data.dye_channels = dyeChannels(check.cells);
    admitted.set(item.id, { cells: check.cells, slot: item.hostSlot });
  }
  const passedRaces = new Set(Object.values(catalog.items).flatMap(item =>
    Object.keys(item.pairs).filter(id => item.pairs[id].ok)));
  for (const id of passedRaces) {
    if (id === aasimar) continue;
    const { cells, cage } = bodiesByRace.get(id);
    const parts = bodySegments(cells, cage);
    catalog.races[id].fitted_body = {
      mesh: await bake(`${id}_fitted_body`, parts),
      bones: Object.fromEntries(parts.map(n => [n.name, n.attachedBone])),
    };
  }
  for (const [a, left] of admitted) {
    const conflicts = [];
    for (const [b, right] of admitted) {
      if (a < b && left.slot !== right.slot && duplicateBindCells([...left.cells, ...right.cells])) conflicts.push(b);
    }
    if (conflicts.length) catalog.mutually_exclusive[a] = conflicts;
  }
  await output('data/wardrobe_runtime_v1.json', JSON.stringify(catalog, null, 2) + '\n');
  console.log(JSON.stringify({ fileCount, items: admitted.size,
    pairs: Object.values(catalog.items).reduce((n, item) => n + Object.values(item.pairs).filter(p => p.ok).length, 0) }));
}

main().catch(error => { console.error(error); process.exitCode = 1; });
