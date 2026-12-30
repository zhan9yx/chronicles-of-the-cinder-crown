/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_rag_patched_shirt.js
 * COMMON-06 standalone V7 upper garment: Patched Rag Shirt.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_rag_patched_shirt';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'upper';
const MATERIAL_KEYS = Object.freeze(['fabric', 'soil']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Patched Rag Shirt',
  nameZh: '补丁百纳粗布衫',
  category: 'garment',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  hostSlot: 'upper_outfit',
  mountSlot: 'outer_top',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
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
  label: 'Patched Rag Shirt',
  labelZh: '补丁百纳粗布衫',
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
              const score = (dy === 0 ? 2 - oy : oy + 1) + (mk !== primaryKey ? 2 : 0);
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
  const put = (x, y, z, color, material, bone) => {
    map.set(`${x},${y},${z}`, { x, y, z, color, material, bone });
  };
  const del = (x, y, z) => { map.delete(`${x},${y},${z}`); };

  const drabGrey = 0x7d7a6f;
  const drabDark = 0x5c5950;
  const patchBlue = 0x5c7285;
  const patchTan = 0xa88d65;
  const patchOlive = 0x6b7052;
  const soilMud = 0x594430;
  const soilDust = 0x6e563e;

  const H = 34;

  // 1. Hollow asymmetrical multi-patch rag shirt with dusty soil hem wear.
  const torsoPatches = [];
  for (let y = 0; y <= H; y += 1) {
    const t = y / H;
    let rx = 9.3;
    let rz = 6.2;
    if (t < 0.84) {
      rx = 9.5 - Math.sin(t * Math.PI) * 0.6;
      rz = 6.1 + Math.sin(t * Math.PI * 0.6) * 0.5;
    } else {
      const u = (t - 0.84) / 0.16;
      rx = 9.7 - u * 4.3;
      rz = 6.4 - u * 2.1;
    }

    const rInX = rx - 1.7;
    const rInZ = rz - 1.6;

    for (let z = -9; z <= 9; z += 1) {
      for (let x = -12; x <= 12; x += 1) {
        const dOut = Math.hypot(x / rx, z / rz);
        const dIn = Math.hypot(x / Math.max(0.5, rInX), z / Math.max(0.5, rInZ));
        if (dOut > 1.0 || dIn < 1.0) continue;

        if (y >= 21 && y <= 29 && Math.abs(x) >= 7.0 && Math.abs(z) <= 3.0) continue;
        if (z > 0 && y >= H - 3 && Math.abs(x) <= 2) continue;

        const bone = y < 11 ? 'pelvis' : (y < 20 ? 'spine' : (y >= 28 && Math.abs(x) >= 5 ? (x < 0 ? 'shoulder.L' : 'shoulder.R') : 'chest'));
        const fine = (hash3(x, y, z, 37) - 0.5) * 16;

        const isSoilWear = y <= 3 || (y <= 5 && hash3(x, y, z, 43) > 0.45);
        if (isSoilWear) {
          put(x, y, z, jitterHex(hash3(x, y, z, 47) > 0.5 ? soilMud : soilDust, fine * 0.7, fine * 0.6, fine * 0.45), 'soil', bone);
        } else {
          put(x, y, z, jitterHex((((x + y) & 1) === 0) ? drabGrey : drabDark, fine * 0.75, fine * 0.72, fine * 0.65), 'fabric', bone);
        }

        // Collect outer torso wall anchors for +1 proud ragged rag patches
        if (dOut >= 0.80 && !isSoilWear) {
          const isChestPatch = z > 0 && x >= -6 && x <= -1 && y >= 19 && y <= 25
            && !(x === -6 && y === 25) && !(x === -1 && y === 19);
          const isLowerPatch = z > 0 && x >= 1 && x <= 7 && y >= 7 && y <= 14
            && !(x === 7 && y === 14) && !(x === 1 && y === 7);
          const isBackPatch = z < 0 && x >= -4 && x <= 3 && y >= 14 && y <= 22
            && !(x === -4 && y === 22) && !(x === 3 && y === 14);
          if (isChestPatch) torsoPatches.push({ x, y, z, nz: 1, nx: 0, col: patchBlue, kind: 'chest', bone });
          if (isLowerPatch) torsoPatches.push({ x, y, z, nz: 1, nx: x >= 6 ? 1 : 0, col: patchTan, kind: 'lower', bone });
          if (isBackPatch) torsoPatches.push({ x, y, z, nz: -1, nx: 0, col: patchOlive, kind: 'back', bone });
        }
      }
    }
  }

  // 2. Hollow sleeves with dusty soil cuffs and additive +1 raised elbow patch.
  const elbowPatches = [];
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const armBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const foreBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const STEPS = 15;
    for (let s = 0; s <= STEPS; s += 1) {
      const t = s / STEPS;
      const sx = side * (8.4 + t * 8.0);
      const sy = 26.8 - t * 9.8;
      const rOut = 4.0 - t * 0.5;
      const rIn = rOut - 1.5;
      const isPatch = side > 0 && s >= 6 && s <= 10;
      const isCuffDust = s >= STEPS - 2;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dz = -5; dz <= 5; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rOut || d < rIn) continue;
          const vx = Math.round(sx);
          const vy = Math.round(sy + dy);
          const vz = Math.round(dz);
          const fine = (hash3(vx, vy, vz, side < 0 ? 71 : 73) - 0.5) * 15;
          const b = s < 3 ? shBone : (s > 10 ? foreBone : armBone);
          if (isCuffDust) {
            put(vx, vy, vz, jitterHex(soilDust, fine * 0.7, fine * 0.6, fine * 0.45), 'soil', b);
          } else {
            put(vx, vy, vz, jitterHex(((vy + vz) & 1) === 0 ? drabGrey : drabDark, fine * 0.75, fine * 0.72, fine * 0.65), 'fabric', b);
            if (isPatch && d >= rOut - 1.0 && !((s === 6 && dy > 2) || (s === 10 && dy < -2))) {
              elbowPatches.push({ vx, vy, vz, dy, dz, s, bone: b });
            }
          }
        }
      }
    }
    for (let s = 1; s <= STEPS + 1; s += 1) {
      const t = s / STEPS;
      const sx = Math.round(side * (8.4 + t * 8.0));
      const sy = Math.round(26.8 - t * 9.8);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dy, dz) <= 1.7) del(sx, sy + dy, dz);
        }
      }
    }
  }

  // 3. Additive +1 outward 3D extrusion for all 3 torso rag patches + whip-stitch borders
  const stitchThread = 0x3b3329;
  const stitchLight = 0xc9b998;
  const hasKey = (x, y, z) => map.has(`${x},${y},${z}`);
  for (const p of torsoPatches) {
    const { x, y, z, nz, nx, col, kind, bone } = p;
    const fine = (hash3(x, y, z, 83) - 0.5) * 14;
    const isBorder = (kind === 'chest' && (x === -6 || x === -1 || y === 19 || y === 25))
      || (kind === 'lower' && (x === 1 || x === 7 || y === 7 || y === 14))
      || (kind === 'back' && (x === -4 || x === 3 || y === 14 || y === 22));
    const isStitch = isBorder && (((x + y) & 1) === 0);
    const baseCol = isStitch ? stitchLight : (isBorder ? stitchThread : col);
    const color = jitterHex(baseCol, fine * 0.65, fine * 0.65, fine * 0.6);

    if (!hasKey(x, y, z + nz)) {
      put(x, y, z + nz, color, 'fabric', bone);
    }
    if (nx !== 0 && !hasKey(x + nx, y, z)) {
      put(x + nx, y, z, color, 'fabric', bone);
    }
  }

  // 4. Additive +1 outward 3D extrusion for sleeve elbow patch (strictly 6-connected)
  for (const p of elbowPatches) {
    const { vx, vy, vz, dy, dz, s, bone } = p;
    const fine = (hash3(vx, vy, vz, 97) - 0.5) * 14;
    const isBorder = s === 6 || s === 10;
    const isStitch = isBorder && (((vy + vz) & 1) === 0);
    const baseCol = isStitch ? stitchLight : (isBorder ? stitchThread : patchTan);
    const color = jitterHex(baseCol, fine * 0.65, fine * 0.6, fine * 0.5);

    // Pick single axis outward normal so extruded voxel shares a face with sleeve shell
    const stepY = Math.abs(dy) >= Math.abs(dz) ? Math.sign(dy) : 0;
    const stepZ = stepY === 0 ? Math.sign(dz) : 0;
    if ((stepY !== 0 || stepZ !== 0) && !hasKey(vx, vy + stepY, vz + stepZ)) {
      put(vx, vy + stepY, vz + stepZ, color, 'fabric', bone);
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
      name: 'Patched Rag Shirt',
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: VOXEL_SIZE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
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
  name: '补丁百纳粗布衫',
  nameEn: 'Patched Rag Shirt',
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
