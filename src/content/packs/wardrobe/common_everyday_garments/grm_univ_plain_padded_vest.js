/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_plain_padded_vest.js
 * COMMON-06 standalone V7 upper garment: Plain Padded Cloth Vest (sleeveless).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_plain_padded_vest';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'upper';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Plain Padded Cloth Vest',
  nameZh: '朴素缝棉布背心',
  category: 'garment',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  hostSlot: 'upper_outfit',
  mountSlot: 'outer_top',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  occludesBodyRegions: Object.freeze([]),
});

export const ASSET_ENTRY = Object.freeze({
  ...garmentMeta,
  entryId: ITEM_ID,
  label: 'Plain Padded Cloth Vest',
  labelZh: '朴素缝棉布背心',
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'upper_outfit']),
    mounts: Object.freeze(['outer_top', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, dr, dg, db) {
  const c = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (c(((baseHex >>> 16) & 0xff) + dr) << 16)
    | (c(((baseHex >>> 8) & 0xff) + dg) << 8)
    | c((baseHex & 0xff) + db);
}

function packToGrid(voxels) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = grid(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1, VOXEL_SIZE);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  for (const v of voxels) g.set(v.x - minX, v.y - minY, v.z - minZ, v.color, v.material);
  g.pruneFloatingVoxels();
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let hex = 0, mat = primaryKey, best = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy; if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz; if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox; if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const c = cell & 0xffffff;
              if (!c) continue;
              const mk = src.materialKeys[(cell >>> 24) - 1] || primaryKey;
              const score = (dy === 0 ? 2 - oy : oy + 1);
              if (score > best) { best = score; hex = c; mat = mk; }
            }
          }
        }
        if (hex) dg.set(dx, dy, dz, hex, mat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildWearableData() {
  const map = new Map();
  const put = (x, y, z, color, bone) => {
    map.set(`${x},${y},${z}`, { x, y, z, color, material: 'fabric', bone });
  };

  const quiltMid = 0x5f6b56;
  const quiltLight = 0x7a876f;
  const quiltSeam = 0x3d4537;
  const cordTrim = 0x2f352b;
  const buttonTan = 0xa88f64;

  const H = 33;

  // 1. Hollow sleeveless vertical-quilted padded cloth work vest (wide open armholes).
  for (let y = 0; y <= H; y += 1) {
    const t = y / H;
    let rx = 9.8;
    let rz = 6.9;
    if (t < 0.78) {
      rx = 9.4 + Math.sin(t * Math.PI * 0.6) * 0.9;
      rz = 6.6 + Math.sin(t * Math.PI * 0.6) * 0.7;
    } else {
      const u = (t - 0.78) / 0.22;
      rx = 10.3 - u * 3.8;
      rz = 7.3 - u * 2.0;
    }

    const rInX = rx - 2.0;
    const rInZ = rz - 1.9;

    for (let z = -11; z <= 12; z += 1) {
      for (let x = -14; x <= 14; x += 1) {
        // Vertical quilting channel puff modulation ONLY on outer shell (dIn unchanged!).
        const isPlacketCol = z > 0 && Math.abs(x) <= 1 && y <= H - 6;
        const isArmholeRimZone = y >= 17 && y <= 30 && Math.abs(x) >= 6.2 && Math.abs(z) <= 4.6;
        const isEdgeTrim = y <= 1 || y >= H - 1 || isArmholeRimZone;
        const isChannelSeam = (Math.abs(x) % 4 === 0) && !isPlacketCol && !isEdgeTrim;

        // Smooth rib puff between channel seams: center of each rib puffs +1.15v outward, seam stays recessed.
        const chanPhase = (Math.abs(x) % 4) / 4; // 0 at seam, 0.5 at rib crest
        const ribCurve = Math.sin(chanPhase * Math.PI); // 0 at seam, 1 at crest
        const verticalTaper = (y <= 1 || y >= H - 1) ? 0 : 1;
        const puffOut = (isPlacketCol || isEdgeTrim)
          ? (isPlacketCol ? 1.05 : 0.2)
          : (-0.25 + ribCurve * 1.35) * verticalTaper;

        const rxOut = rx + puffOut * 0.72;
        const rzOut = rz + puffOut * 1.0;

        const dOut = Math.hypot(x / Math.max(0.5, rxOut), z / Math.max(0.5, rzOut));
        const dIn = Math.hypot(x / Math.max(0.5, rInX), z / Math.max(0.5, rInZ));
        if (dOut > 1.0 || dIn < 1.0) continue;

        // Wide open hollow sleeveless armholes (upperArm completely uncovered!)
        if (y >= 18 && y <= 29 && Math.abs(x) >= 6.8 && Math.abs(z) <= 4.3) continue;
        // Front U-scoop neck opening
        if (z > 0 && y >= H - 6 && Math.abs(x) <= 3) continue;

        const isOuterFront = z > 0 && Math.hypot(x / Math.max(0.5, rxOut - 1.05), z / Math.max(0.5, rzOut - 1.05)) >= 1.0;
        const isPlacket = isPlacketCol && isOuterFront;
        const isButton = z > 0 && x === 0 && (y === 6 || y === 12 || y === 18 || y === 24) && isOuterFront;
        const fine = (hash3(x, y, z, 97) - 0.5) * 15;

        const bone = y < 10 ? 'pelvis' : (y < 20 ? 'spine' : (y >= 28 && Math.abs(x) >= 5 ? (x < 0 ? 'shoulder.L' : 'shoulder.R') : 'chest'));
        let base = isChannelSeam ? quiltSeam : ((((x + y) & 1) === 0) ? quiltMid : quiltLight);
        if (isButton) base = buttonTan;
        else if (isPlacket || isEdgeTrim) base = cordTrim;

        put(x, y, z, jitterHex(base, fine * 0.72, fine * 0.72, fine * 0.65), bone);

        // Protrude front horn/wood buttons +1 additional voxel proud of the raised placket in +Z
        if (isButton) {
          put(x, y, z + 1, jitterHex(buttonTan, fine * 0.45, fine * 0.45, fine * 0.35), bone);
        }
      }
    }
  }

  const allVoxels = [...map.values()];
  const byBone = new Map();
  for (const v of allVoxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    allVoxels,
    wearable: {
      id: ITEM_ID,
      name: 'Plain Padded Cloth Vest',
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: VOXEL_SIZE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  let id = ITEM_ID;
  let opts = {};
  if (typeof idOrOpts === 'string') {
    id = idOrOpts;
    opts = { ...(maybeOpts || {}), ...(maybeCtx || {}) };
  } else if (idOrOpts && typeof idOrOpts === 'object') {
    opts = { ...idOrOpts, ...(maybeOpts || {}) };
  }

  const { allVoxels, wearable } = buildWearableData();
  if (opts?.mode === 'wearable') return wearable;

  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const fullGrid = packToGrid(allVoxels);
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;

  const handle = finish(id, targetGrid, finishCtx, {
    category: 'garment',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    fluidContainers: [],
    fluidSources: [],
  });
  return Object.assign(handle, { wearable, grid: targetGrid, garmentMeta });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  name: '朴素缝棉布背心',
  nameEn: 'Plain Padded Cloth Vest',
  category: 'garment',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'upper_outfit']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
