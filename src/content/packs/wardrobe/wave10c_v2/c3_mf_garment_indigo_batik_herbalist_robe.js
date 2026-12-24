/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_mf_garment_indigo_batik_herbalist_robe.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Indigo Batik Herbalist Robe.
 * Wrap-front indigo silk herbalist robe with cream batik botanical hem motifs,
 * wide flowing apothecary bell sleeves, russet waist sash with brass clasp, and side slits.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_ID = 'c3_mf_garment_indigo_batik_herbalist_robe';
const VOX_M = 0.01;
const ROBE_LAYER = 2;
const ROBE_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const ROBE_MAT_IDX = Object.freeze({ silk: 1, fabric: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Indigo Batik Herbalist Robe',
  labelZh: '靛蓝蜡染草药师开衩袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: ROBE_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function herbalistSwatches(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x243a63);
  const batik = normalizeHexNumber(src.secondary, 0xdce3db);
  const sash = normalizeHexNumber(src.accent, 0x6b4528);
  const brass = normalizeHexNumber(src.metal, 0xc3a258);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(batik),
    accent: hexNumberToString(sash),
    metal: hexNumberToString(brass),
    c: {
      indigoHi: scaleLinearHex(indigo, 1.22),
      indigoMid: indigo,
      indigoLo: scaleLinearHex(indigo, 0.68),
      batikHi: scaleLinearHex(batik, 1.06),
      batikMid: batik,
      batikLo: scaleLinearHex(batik, 0.80),
      herb: 0x6e9c82,
      herbLo: 0x4d7360,
      sashHi: scaleLinearHex(sash, 1.18),
      sashMid: sash,
      sashLo: scaleLinearHex(sash, 0.66),
      brassHi: scaleLinearHex(brass, 1.16),
      brassMid: brass,
    },
  };
}

function zoneTag(bone, z) {
  switch (bone) {
    case 'pelvis': return 'PELVIS';
    case 'spine': return 'ABDOMEN';
    case 'chest': return z < -1 ? 'BACK' : 'CHEST';
    case 'shoulder.L':
    case 'upperArm.L': return 'UPPER_ARM_L';
    case 'shoulder.R':
    case 'upperArm.R': return 'UPPER_ARM_R';
    case 'forearm.L': return 'FOREARM_L';
    case 'forearm.R': return 'FOREARM_R';
    default: return 'CHEST';
  }
}

function dyeBlock(x, y, z, a, b, sz = 3) {
  return ((Math.floor((x + 100) / sz) + Math.floor((y + 100) / sz) + Math.floor((z + 100) / sz)) & 1) ? b : a;
}

function robeRing(dx, dz, rx, rz, p = 2.9) {
  return Math.pow(Math.abs(dx) / rx, p) + Math.pow(Math.abs(dz) / rz, p);
}

function sculptBatikRobe(options) {
  const pal = herbalistSwatches(options);
  const c = pal.c;
  const map = new Map();
  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: zoneTag(bone, iz) });
  };

  // Wrap-front herbalist robe (y = 94..146, clear of thigh swing in step/stride)
  for (let y = 94; y <= 146; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    let rx = 20.0;
    let rzF = 12.2;
    let rzB = 13.4;
    if (y < 86) {
      const f = (86 - y) / 30;
      rx = 20.2 + f * 3.8;
      rzF = 13.6 + f * 6.8;
      rzB = 14.8 + f * 9.0;
    } else if (y <= 98) {
      const f = (y - 86) / 12;
      rx = 20.0 - f * 1.4;
      rzF = 12.0 - f * 0.6;
      rzB = 13.2 - f * 0.6;
    } else if (y <= 115) {
      const f = (y - 98) / 17;
      rx = 18.6 + f * 1.8;
      rzF = 11.2 + f * 1.4;
      rzB = 12.6 + f * 1.2;
    } else if (y <= 140) {
      const f = (y - 115) / 25;
      const swell = Math.sin(f * Math.PI * 0.85) * 1.2;
      rx = 20.6 + swell;
      rzF = 12.8 + swell * 0.7;
      rzB = 13.8 + swell * 0.5;
    } else {
      const f = (y - 140) / 6;
      rx = 21.4 - f * 2.0;
      rzF = 12.4 - f * 1.2;
      rzB = 13.6 - f * 1.2;
    }

    const wall = 1.5;
    const isSash = y >= 97 && y <= 104;
    const hasSlit = y <= 82;

    for (let z = -26; z <= 23; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = -26; x <= 25; x += 1) {
        const dx = x + 0.5;
        if (robeRing(dx, dz, rx, rz, 2.9) > 1.0) continue;
        if (robeRing(dx, dz, Math.max(2, rx - wall), Math.max(2, rz - wall), 2.9) < 1.0) continue;

        if (hasSlit && Math.abs(dz) <= 4.2) continue;
        if (y >= 122 && y <= 141 && Math.abs(dx) > rx - 3.6 && dz >= -9.5 && dz <= 6.5) continue;
        if (y >= 142 && Math.abs(dx) < 8.4 && dz > -7.8 && dz < 4.5) continue;

        let col = dyeBlock(x, y, z, c.indigoMid, c.indigoHi, 6);
        let mat = 'silk';

        const wrapX = (y - 105) * 0.30 - 3.0;
        const onWrap = dz > 4 && y >= 105 && y <= 143 && Math.abs(dx - wrapX) <= 1.8;
        const onHemBatik = y <= 70 && (Math.abs((x + y) % 6) < 2 || Math.abs((x - y + 120) % 6) < 2);
        const onHerbBand = y >= 71 && y <= 74 && (Math.abs(x) % 4 < 2);

        if (isSash) {
          const clasp = dz > 4 && Math.abs(dx) <= 2.4 && y >= 99 && y <= 102;
          col = clasp ? dyeBlock(x, y, z, c.brassHi, c.brassMid, 2) : dyeBlock(x, y, z, c.sashMid, c.sashHi, 2);
          mat = clasp ? 'brass' : 'fabric';
        } else if (onWrap) {
          col = dyeBlock(x, y, z, c.batikHi, c.batikMid, 2);
          mat = 'fabric';
        } else if (y >= 142 && Math.abs(dx) <= 9.8 && dz > -8.2 && dz < 5.0) {
          col = c.batikLo;
          mat = 'fabric';
        } else if (onHemBatik) {
          col = dyeBlock(x, y, z, c.batikMid, c.batikLo, 2);
          mat = 'silk';
        } else if (onHerbBand) {
          col = dyeBlock(x, y, z, c.herb, c.herbLo, 2);
          mat = 'fabric';
        } else if (y <= 58) {
          col = c.indigoLo;
        }
        add(x, y, z, col, mat, bone);
      }
    }
  }

  // Wide flowing apothecary bell sleeves centered on hero arms
  for (const dir of [-1, 1]) {
    const shBone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = dir < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = dir < 0 ? 'forearm.L' : 'forearm.R';

    // Rounded sculpted shoulder cap dome connecting chest/shoulder seamlessly down into sleeve top (y=139..146)
    for (let y = 139; y <= 146; y += 1) {
      const t = (146 - y) / 7;
      const cxL = -19.2 - t * 2.8;
      const cxA = dir < 0 ? cxL : -1.0 - cxL;
      const czA = -1.8;
      const rX = 7.4 + Math.sin(t * Math.PI * 0.5) * 1.4;
      const rZ = 8.4 + Math.sin(t * Math.PI * 0.5) * 1.4;
      const isTopCap = y >= 144;
      for (let x = Math.floor(cxA - rX - 2); x <= Math.ceil(cxA + rX + 2); x += 1) {
        if (dir < 0 ? x > -14 : x < 13) continue;
        for (let z = Math.floor(czA - rZ - 2); z <= Math.ceil(czA + rZ + 2); z += 1) {
          const dx = x - cxA;
          const dz = z - czA;
          const outer = robeRing(dx, dz, rX, rZ, 2.5);
          if (outer > 1.0) continue;
          const inner = robeRing(dx, dz, Math.max(1.5, rX - 1.8), Math.max(1.5, rZ - 1.8), 2.5);
          // Keep top cap solid so no vertical skylight hole appears above the shoulder
          if (!isTopCap && inner < 1.0) continue;
          // At y=144..145, keep the neck-side solid and outer shell dome thick
          const col = y >= 145
            ? dyeBlock(x, y, z, c.indigoHi, c.indigoMid, 5)
            : dyeBlock(x, y, z, c.indigoMid, c.indigoHi, 5);
          add(x, y, z, col, 'silk', y >= 143 ? shBone : uaBone);
        }
      }
    }

    // Sleeve tube from y=142 down to y=102 (flaring into bell cuff), overlapping shoulder cap cleanly
    for (let y = 102; y <= 142; y += 1) {
      const isFore = y < 112;
      const cxL = isFore ? -27.0 - (112 - y) * 0.22 : -21.5 - (140 - y) * 0.19;
      const cxA = dir < 0 ? cxL : -1.0 - cxL;
      const czA = isFore ? -1.5 + (112 - y) * 0.30 : -1.8;
      const cuff = y <= 107;
      const rX = cuff ? 8.2 : 7.8;
      const rZ = cuff ? 9.6 : 9.2;
      const bone = isFore ? faBone : uaBone;
      for (let x = Math.floor(cxA - rX - 1); x <= Math.ceil(cxA + rX + 1); x += 1) {
        if (y >= 118 && (dir < 0 ? x > -17 : x < 16)) continue;
        for (let z = Math.floor(czA - rZ - 1); z <= Math.ceil(czA + rZ + 1); z += 1) {
          const dx = x - cxA;
          const dz = z - czA;
          if (robeRing(dx, dz, rX, rZ, 2.8) > 1.0) continue;
          if (robeRing(dx, dz, rX - 1.8, rZ - 1.8, 2.8) < 1.0) continue;
          let col = dyeBlock(x, y, z, c.indigoMid, c.indigoLo, 5);
          let mat = 'silk';
          if (cuff) {
            col = y >= 106 ? c.herb : dyeBlock(x, y, z, c.batikHi, c.batikMid, 4);
            mat = y >= 106 ? 'fabric' : 'silk';
          }
          add(x, y, z, col, mat, bone);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of map.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: ROBE_ID,
    name: ROBE_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: ROBE_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...map.values()] };
}

function makeGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const k = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / k) + 2,
    Math.ceil((y1 - y0 + 1) / k) + 2,
    Math.ceil((z1 - z0 + 1) / k) + 2,
    { voxelSizeMeters: VOX_M * k, materialKeys: ROBE_MATS }
  );
  for (const v of voxels) {
    g.set(Math.floor((v.x - x0) / k) + 1, Math.floor((v.y - y0) / k) + 1, Math.floor((v.z - z0) / k) + 1, v.color, ROBE_MAT_IDX[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = sculptBatikRobe(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = makeGrid(voxels, lod);
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel: lod,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: ROBE_LAYER,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? ROBE_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
