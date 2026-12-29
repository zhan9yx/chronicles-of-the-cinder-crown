/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_star_engraved_stone_dial.js
 * Phase 6 Wave P6A03 standalone deterministic voxel prop module:
 * `c9_clu_star_engraved_stone_dial` (`pack_c9_rare_encounter_clue_sites`).
 *
 * Star-Engraved Stone Dial (星刻石盘):
 * - Grounded octagonal mossy limestone stepped pedestal with 4 corner buttress feet,
 *   fluted masonry shaft, cast-bronze collar bands, and a beveled celestial dial table.
 * - Engraved radial star-compass inlay in gilded brass, lunar-phase rim notches,
 *   and a projecting bronze triangular gnomon fin crowned with a starlight crystal node.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_clu_star_engraved_stone_dial';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_encounter_clue_sites';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 54;
const GRID_D = 56;
const CX = 28;
const CZ = 28;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '星刻石盘',
  nameEn: 'Star-Engraved Stone Dial',
  category: 'prop',
  subCategory: 'rare_encounter_clue_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'dressed_limestone',
    'mossy_ashlar',
    'cast_bronze',
    'gilded_brass',
    'starlight_crystal',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_dial_inspect","kind":"clue","socket":"dial_front_inspect","at":[0,0.96,0.36],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.35, y: 1.32, z: 1.35 }),
  placement: 'ground',
  semanticMaterialCategory: 'dressed_limestone',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'dial_front_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.05 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.15 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function fillOctDisk(g, cx, cz, y0, y1, r, mat, key) {
  const cut = Math.floor(r * 1.42);
  for (let dz = -r; dz <= r; dz += 1) {
    const az = Math.abs(dz);
    const maxDx = Math.min(r, cut - az);
    if (maxDx < 0) continue;
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, mat, key);
  }
}

export function buildStarEngravedStoneDial(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.84,
  });

  // semantic: dressed_limestone (1-voxel fine paint)
  const stoneBase = paint('ashlar', 0x7d807a);
  const stoneBody = paint('ashlar', 0xa6a49a);
  const stoneLight = paint('ashlar', 0xc5c1b4);
  const stoneDark = paint('ashlar', 0x5c605c);
  // semantic: mossy_ashlar (1-voxel fine paint)
  const mossStone = paint('plaster', 0x5a7051);
  // semantic: cast_bronze & gilded_brass (1-voxel fine paint)
  const bronzeDark = paint('metal', 0x6e5430);
  const brassGilt = paint('metal', 0xd6ab4c);
  // semantic: starlight_crystal (emissive accent)
  const starCrystal = 0x9ce2ff;

  // 1. Grounded stepped octagonal stone plinth (y = 0..8)
  fillOctDisk(g, CX, CZ, 0, 3, 24, stoneBase, 'ashlar');
  fillOctDisk(g, CX, CZ, 4, 6, 20, stoneBody, 'ashlar');
  fillOctDisk(g, CX, CZ, 7, 8, 17, stoneLight, 'ashlar');

  // 4 cardinal stone buttress feet & moss pockets grounded flush on y = 0
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const bx = CX + dx * 18;
    const bz = CZ + dz * 18;
    g.box(bx - 3, 0, bz - 3, bx + 3, 6, bz + 3, stoneDark, 'ashlar');
    g.box(bx - 2, 7, bz - 2, bx + 2, 10, bz + 2, stoneBody, 'ashlar');
    g.box(bx - 2, 0, bz + (dz === 0 ? 3 : -dz * 3), bx + 2, 2, bz + (dz === 0 ? 4 : -dz * 4), mossStone, 'plaster');
  }

  // 2. Fluted central pedestal column with bronze collar rings (y = 9..31)
  fillOctDisk(g, CX, CZ, 9, 30, 11, stoneBody, 'ashlar');
  fillOctDisk(g, CX, CZ, 10, 11, 12, bronzeDark, 'forged_metal');
  fillOctDisk(g, CX, CZ, 28, 29, 13, bronzeDark, 'forged_metal');
  fillOctDisk(g, CX, CZ, 30, 31, 15, stoneLight, 'ashlar');

  // Fluted vertical ribs around pedestal column
  if (isHighDetail) {
    for (const [rx, rz] of [
      [11, 0], [-11, 0], [0, 11], [0, -11],
      [8, 8], [-8, 8], [8, -8], [-8, -8],
    ]) {
      g.box(CX + rx - 1, 12, CZ + rz - 1, CX + rx + 1, 27, CZ + rz + 1, stoneLight, 'ashlar');
    }
  }

  // 3. Wide beveled celestial dial table (y = 32..38)
  fillOctDisk(g, CX, CZ, 32, 33, 19, stoneDark, 'ashlar');
  fillOctDisk(g, CX, CZ, 34, 37, 22, stoneBody, 'ashlar');
  fillOctDisk(g, CX, CZ, 38, 38, 21, stoneLight, 'ashlar');

  // Recessed outer bronze rim ring & lunar notch teeth
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist >= 17.5 && dist <= 19.6) {
        g.set(CX + dx, 38, CZ + dz, bronzeDark, 'forged_metal');
        g.set(CX + dx, 39, CZ + dz, brassGilt, 'forged_metal');
      } else if (dist >= 11.2 && dist <= 12.6) {
        g.set(CX + dx, 38, CZ + dz, brassGilt, 'forged_metal');
      }
    }
  }

  // 4. Star-compass 8-ray brass inlay on top dial surface (y = 38..39)
  for (let step = -16; step <= 16; step += 1) {
    g.set(CX + step, 38, CZ, brassGilt, 'forged_metal');
    g.set(CX, 38, CZ + step, brassGilt, 'forged_metal');
    if (Math.abs(step) <= 12) {
      g.set(CX + step, 38, CZ + step, bronzeDark, 'forged_metal');
      g.set(CX + step, 38, CZ - step, bronzeDark, 'forged_metal');
    }
  }

  // 8 cardinal & diagonal bronze star-studs on outer rim
  if (isHighDetail) {
    for (const [sx, sz] of [
      [19, 0], [-19, 0], [0, 19], [0, -19],
      [14, 14], [-14, 14], [14, -14], [-14, -14],
    ]) {
      g.box(CX + sx - 1, 39, CZ + sz - 1, CX + sx + 1, 40, CZ + sz + 1, brassGilt, 'forged_metal');
    }
  }

  // 5. Central bronze boss & angled triangular celestial gnomon fin (y = 39..51)
  fillOctDisk(g, CX, CZ, 39, 40, 4, bronzeDark, 'forged_metal');
  for (let h = 0; h <= 10; h += 1) {
    const zBack = CZ - 6 + Math.floor(h * 0.45);
    const zFront = CZ + 7 - Math.floor(h * 0.65);
    if (zFront >= zBack) {
      g.box(CX - 1, 40 + h, zBack, CX + 1, 40 + h, zFront, h % 3 === 0 ? brassGilt : bronzeDark, 'forged_metal');
    }
  }
  // Starlight crystal pointer tip anchored solidly into gnomon apex
  g.box(CX - 1, 50, CZ - 2, CX + 1, 52, CZ, starCrystal, 'emissive_rune');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildStarEngravedStoneDial;
export default buildStarEngravedStoneDial;
