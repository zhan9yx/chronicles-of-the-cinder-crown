/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_laced_canvas_shoes.js
 * COMMON-05 standalone V7 wearable footwear: Laced Canvas Work Shoes (绑带粗帆布鞋).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_laced_canvas_shoes';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'footwear';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Laced Canvas Work Shoes',
  nameZh: '绑带粗帆布鞋',
  category: 'garment',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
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
  label: 'Laced Canvas Work Shoes',
  labelZh: '绑带粗帆布鞋',
  expectedConnectedComponents: 2,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'footwear_shoes']),
    mounts: Object.freeze(['footwear', 'surface']),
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

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function generateOneShoe(isRight) {
  const cx = isRight ? 7 : -7;
  const boneFoot = isRight ? 'foot.R' : 'foot.L';
  const boneShin = isRight ? 'shin.R' : 'shin.L';
  const voxels = [];

  const leatherSole = 0x38261a;
  const leatherCap = 0x5c3e28;
  const oliveDark = 0x545943;
  const oliveMid = 0x6f7558;
  const oliveLight = 0x878f6c;
  const lacePale = 0xd9d1be;

  const topYByZ = new Map();
  const vampMap = new Map();
  const setV = (x, y, z, color, material, bone) => {
    vampMap.set(`${x},${y},${z}`, { x, y, z, color, material, bone });
  };

  for (let wy = 0; wy <= 7; wy += 1) {
    for (let wz = -5; wz <= 11; wz += 1) {
      let halfW;
      if (wz <= -3) {
        // Rounded heel cup
        const u = (wz + 5) / 2.2;
        halfW = 2.85 + Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u))) * 1.35;
      } else if (wz <= 5) {
        halfW = 4.2;
      } else {
        // Smooth rounded elliptical canvas shoe toe box across wz = 5..11 (no boxy snout)
        const u = Math.min(1, (wz - 5) / 6.35);
        halfW = Math.max(1.85, 4.25 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.15)), 0.44));
      }

      // Low-cut oxford silhouette: taller around ankle collar, sloped vamp to rounded toe
      if (wy >= 6 && wz >= 4) continue;
      if (wy >= 5 && wz >= 7) continue;
      if (wy >= 4 && wz >= 10) continue;
      if (wy === 7 && wz >= 3) continue;

      for (let wx = cx - 5; wx <= cx + 5; wx += 1) {
        const dx = wx - cx;
        if (Math.abs(dx) > halfW - (wy >= 5 ? 0.35 : 0)) continue;
        // Soften outer top corners of the toe box for a curved canvas cap
        if (wz >= 7 && wy >= 3 && Math.abs(dx) > halfW - 0.85) continue;

        const inCavity = wy >= 2 && Math.abs(dx) <= 2 && wz >= -3 && wz <= 2;
        if (inCavity) continue;
        if (wy === 7 && wz >= -1 && wz <= 2) continue;

        const n = hash3(wx, wy, wz, isRight ? 59 : 53);
        const fine = (hash3(wx, wy, wz, 97) - 0.5) * 14;
        const isSole = wy <= 1;
        const isLeatherCap = (wz >= 9 && wy <= 3) || (wz <= -4 && wy <= 5);
        const isTongueBed = wz >= 3 && wz <= 8 && wy >= 4 && Math.abs(dx) <= 1;

        let mat = 'fabric';
        let color;
        if (isSole) {
          mat = 'fur';
          color = jitterHex(leatherSole, fine * 0.7, fine * 0.6, fine * 0.45);
        } else if (isLeatherCap) {
          mat = 'fur';
          color = jitterHex(leatherCap, fine * 0.75, fine * 0.6, fine * 0.45);
        } else if (isTongueBed) {
          color = jitterHex(oliveDark, fine * 0.6, fine * 0.65, fine * 0.5);
        } else {
          const base = n < 0.28 ? oliveDark : (n < 0.74 ? oliveMid : oliveLight);
          color = jitterHex(base, fine * 0.7, fine * 0.75, fine * 0.6);
        }

        setV(wx, wy, wz, color, mat, wy >= 6 ? boneShin : boneFoot);
        const key = `${dx},${wz}`;
        if ((topYByZ.get(key) ?? -1) < wy) topYByZ.set(key, wy);
      }
    }
  }

  // Raised 3D tongue eyelet/welt lips flanking the lacing throat (|dx| === 2, wz = 3..8)
  const weltDark = 0x454a36;
  const weltEyelet = 0xb9b09b;
  for (let wz = 3; wz <= 8; wz += 1) {
    for (const side of [-2, 2]) {
      const topY = topYByZ.get(`${side},${wz}`);
      if (topY === undefined) continue;
      const isEyelet = wz === 4 || wz === 6 || wz === 8;
      const fine = (hash3(cx + side, topY + 1, wz, 131) - 0.5) * 10;
      setV(
        cx + side,
        topY + 1,
        wz,
        jitterHex(isEyelet ? weltEyelet : weltDark, fine * 0.6, fine * 0.6, fine * 0.5),
        'fabric',
        (topY + 1) >= 6 ? boneShin : boneFoot
      );
    }
  }

  // Raised 3D cross-lace rungs (+1 voxel proud above vamp surface along wz = 4, 6, 8)
  // All 6-connected to the underlying vamp & welt lips.
  for (const wz of [4, 6, 8]) {
    const centerTop = Math.max(
      topYByZ.get(`-1,${wz}`) ?? 3,
      topYByZ.get(`0,${wz}`) ?? 3,
      topYByZ.get(`1,${wz}`) ?? 3
    );
    const ly = centerTop + 1;
    for (let dx = -1; dx <= 1; dx += 1) {
      const fine = (hash3(cx + dx, ly, wz, 173) - 0.5) * 10;
      setV(
        cx + dx,
        ly,
        wz,
        jitterHex(lacePale, fine * 0.5, fine * 0.5, fine * 0.45),
        'fabric',
        ly >= 6 ? boneShin : boneFoot
      );
    }
  }

  // Small 3D bow knot at the top of the lacing throat (wz = 3..4, proud above vamp)
  const knotBaseY = Math.max(
    topYByZ.get(`-1,3`) ?? 5,
    topYByZ.get(`0,3`) ?? 5,
    topYByZ.get(`1,3`) ?? 5
  );
  const ky = knotBaseY + 1;
  setV(cx, ky, 3, jitterHex(lacePale, 8, 8, 6), 'fabric', ky >= 6 ? boneShin : boneFoot);
  setV(cx - 1, ky, 3, jitterHex(lacePale, -6, -6, -8), 'fabric', ky >= 6 ? boneShin : boneFoot);
  setV(cx + 1, ky, 3, jitterHex(lacePale, -8, -8, -10), 'fabric', ky >= 6 ? boneShin : boneFoot);
  setV(cx, ky + 1, 3, jitterHex(lacePale, 10, 10, 8), 'fabric', boneShin);
  setV(cx, ky, 4, jitterHex(lacePale, 4, 4, 2), 'fabric', ky >= 6 ? boneShin : boneFoot);

  return [...vampMap.values()];
}

function packToGrid(allVoxels) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = grid(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1, VOXEL_SIZE);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  for (const v of allVoxels) {
    g.set(v.x - minX, v.y - minY, v.z - minZ, v.color, v.material);
  }
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy; if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz; if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox; if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matKey = src.materialKeys[(cell >>> 24) - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) { bestScore = score; chosenHex = hex; chosenMat = matKey; }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  return dg;
}

function buildWearableData() {
  const left = generateOneShoe(false);
  const right = generateOneShoe(true);
  const footL = left.filter((v) => v.bone === 'foot.L');
  const shinL = left.filter((v) => v.bone === 'shin.L');
  const footR = right.filter((v) => v.bone === 'foot.R');
  const shinR = right.filter((v) => v.bone === 'shin.R');
  const wearableParts = [
    { bone: 'foot.L', voxels: footL },
    { bone: 'foot.R', voxels: footR },
  ];
  if (shinL.length > 0) wearableParts.push({ bone: 'shin.L', voxels: shinL });
  if (shinR.length > 0) wearableParts.push({ bone: 'shin.R', voxels: shinR });

  return {
    allVoxels: [...left, ...right],
    wearable: {
      id: ITEM_ID,
      name: 'Laced Canvas Work Shoes',
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: VOXEL_SIZE,
      hostSlot: 'footwear_shoes',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'footwear',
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
  packId: 'pack_wardrobe_common_everyday_footwear',
  name: '绑带粗帆布鞋',
  nameEn: 'Laced Canvas Work Shoes',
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
  worldTags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'footwear_shoes']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
