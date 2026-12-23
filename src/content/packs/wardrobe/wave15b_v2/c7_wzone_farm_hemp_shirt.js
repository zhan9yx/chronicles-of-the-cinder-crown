/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_wzone_farm_hemp_shirt.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): Farm Hemp Shirt.
 * Breathable unbleached coarse-woven hemp work shirt with bloused waist above
 * a rustic twine belt, laced Henley V-neck with brass eyelets, stitched utility patch,
 * and rolled-up 3/4 farmer sleeves spanning upperArm and forearm cuff.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHIRT_ID = 'c7_wzone_farm_hemp_shirt';
const PX_SIZE = 0.01;
const CLEAR = 0.022;
const HEMP_MATS = Object.freeze(['fabric', 'timber', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHIRT_ID,
  entryId: SHIRT_ID,
  label: 'Farm Hemp Shirt',
  labelZh: '粗麻农夫衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: PX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hempColorway(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const hemp = normalizeHexNumber(dp.primary, 0xcab897);
  const straw = normalizeHexNumber(dp.secondary, 0xa8926d);
  const patch = normalizeHexNumber(dp.accent, 0x7e6a50);
  const cord = normalizeHexNumber(dp.metal, 0x62462d);
  return {
    primary: hexNumberToString(hemp),
    secondary: hexNumberToString(straw),
    accent: hexNumberToString(patch),
    metal: hexNumberToString(cord),
    hempSwatches: [
      scaleLinearHex(hemp, 0.80),
      scaleLinearHex(hemp, 0.90),
      hemp,
      scaleLinearHex(hemp, 1.07),
    ],
    strawSwatches: [
      scaleLinearHex(straw, 0.82),
      straw,
      scaleLinearHex(straw, 1.12),
    ],
    patchSwatches: [
      scaleLinearHex(patch, 0.82),
      patch,
      scaleLinearHex(patch, 1.14),
    ],
    cordSwatches: [
      scaleLinearHex(cord, 0.78),
      cord,
      scaleLinearHex(cord, 1.22),
    ],
    eyelet: 0xa88a4d,
  };
}

function weaveTone(swatches, x, y, z) {
  const bx = Math.floor((x + 80) / 2);
  const by = Math.floor((y + 80) / 3);
  const bz = Math.floor((z + 80) / 2);
  return swatches[((bx + by * 3 + bz) & 0x7f) % swatches.length];
}

function shirtProfile(y) {
  const map = [
    [92, 19.2, 11.4, 12.2],
    [98, 17.8, 10.6, 11.2],
    [102, 16.4, 9.6, 10.4],
    [105, 16.2, 9.6, 10.4],
    [109, 18.0, 11.2, 11.6],
    [114, 18.2, 11.0, 11.6],
    [120, 19.6, 11.8, 12.2],
    [126, 20.6, 12.6, 12.6],
    [132, 20.0, 12.4, 12.6],
    [138, 18.8, 11.8, 12.2],
    [142, 17.8, 10.4, 11.4],
    [146, 14.0, 7.8, 9.6],
  ];
  if (y <= map[0][0]) return { rx: map[0][1], rzF: map[0][2], rzB: map[0][3] };
  if (y >= map[map.length - 1][0]) {
    const l = map[map.length - 1];
    return { rx: l[1], rzF: l[2], rzB: l[3] };
  }
  for (let i = 0; i < map.length - 1; i += 1) {
    const a = map[i];
    const b = map[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / (b[0] - a[0]);
      return {
        rx: a[1] + (b[1] - a[1]) * t,
        rzF: a[2] + (b[2] - a[2]) * t,
        rzB: a[3] + (b[3] - a[3]) * t,
      };
    }
  }
  return { rx: 19.0, rzF: 11.5, rzB: 11.5 };
}

function seDist(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
}

function regionFromBone(bone, z) {
  switch (bone) {
    case 'pelvis': return 'PELVIS';
    case 'spine': return 'ABDOMEN';
    case 'upperArm.L': return 'UPPER_ARM_L';
    case 'upperArm.R': return 'UPPER_ARM_R';
    case 'forearm.L': return 'FOREARM_L';
    case 'forearm.R': return 'FOREARM_R';
    default: return z >= -1 ? 'CHEST' : 'BACK';
  }
}

function buildHempShirtVoxels(pal) {
  const voxels = new Map();
  const stamp = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxels.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone,
      region: regionFromBone(bone, iz),
    });
  };

  for (let y = 93; y <= 145; y += 1) {
    const p = shirtProfile(y);
    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const isBelt = y >= 103 && y <= 105;
    const wall = 2.0;

    for (let z = -17; z <= 17; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? p.rzF : p.rzB;
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        if (seDist(dx, dz, p.rx, rz, 2.8) < 1.0) continue;
        if (seDist(dx, dz, p.rx + wall, rz + wall, 2.8) > 1.0) continue;

        if (y >= 143 && Math.hypot(dx / 8.8, (z + 2.5) / 7.2) < 1.0) continue;
        if (y >= 134 && z > 7 && Math.abs(dx) < 1.5 + (y - 134) * 0.25) {
          if ((y === 136 || y === 139 || y === 142) && Math.abs(dx) < 3.2) {
            stamp(x, y, z, weaveTone(pal.cordSwatches, x, y, z), 'timber', bone);
          }
          continue;
        }
        if (y >= 112 && y <= 145 && Math.abs(dx) >= 16.0 && z >= -10 && z <= 7) continue;

        if (isBelt) {
          const isKnot = z > 8 && dx >= -4 && dx <= -1;
          stamp(x, y, z, weaveTone(isKnot ? pal.cordSwatches : pal.strawSwatches, x, y, z), 'timber', bone);
          continue;
        }

        const isEyelet = z > 8 && (y === 136 || y === 139 || y === 142) && Math.abs(Math.abs(dx) - 3.0) <= 0.8;
        const isChestPatch = z > 8 && dx >= 5 && dx <= 11 && y >= 122 && y <= 130;
        const isShoulderPatch = y >= 139 && dx <= -8 && dx >= -15 && z >= -6 && z <= 2;
        const isHemTrim = y <= 95;

        if (isEyelet) {
          stamp(x, y, z, pal.eyelet, 'brass', bone);
        } else if (isChestPatch || isShoulderPatch) {
          stamp(x, y, z, weaveTone(pal.patchSwatches, x, y, z), 'fabric', bone);
        } else if (isHemTrim) {
          stamp(x, y, z, weaveTone(pal.strawSwatches, x, y, z), 'fabric', bone);
        } else {
          stamp(x, y, z, weaveTone(pal.hempSwatches, x, y, z), 'fabric', bone);
        }
      }
    }
  }

  // Hanging twine belt tail welded firmly onto front-left waist
  for (let y = 96; y <= 104; y += 1) {
    const bone = y <= 98 ? 'pelvis' : 'spine';
    const zBase = Math.ceil(shirtProfile(y).rzF + 1.0);
    stamp(-3, y, zBase, weaveTone(pal.cordSwatches, -3, y, zBase), 'timber', bone);
    stamp(-2, y, zBase, pal.cordSwatches[0], 'timber', bone);
    stamp(-3, y, zBase - 1, pal.cordSwatches[1], 'timber', bone);
  }

  // Rolled-up 3/4 farmer sleeves spanning upperArm (y=112..141) and cuff on forearm (y=108..111)
  for (const sgn of [-1, 1]) {
    const uBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const fBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    for (let y = 108; y <= 141; y += 1) {
      const f = (141 - y) / 33;
      const sx = sgn < 0 ? (-22.5 - (141 - y) * 0.175) : (21.5 + (141 - y) * 0.175);
      const sz = -1.8 + (y < 116 ? (116 - y) * 0.15 : 0);
      const isRoll = y <= 111;
      const bone = isRoll ? fBone : uBone;
      const rxIn = y >= 134 ? 6.0 : (isRoll ? 5.6 : 5.8);
      const rzIn = y >= 134 ? 8.4 : (isRoll ? 7.2 : 7.8);
      const rxOut = rxIn + (isRoll ? 2.2 : 1.7);
      const rzOut = rzIn + (isRoll ? 2.2 : 1.7);
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -38; x <= 37; x += 1) {
          if (sgn < 0 && x > -21) continue;
          if (sgn > 0 && x < 20) continue;
          const dx = x - sx;
          const dz = z - sz;
          if (seDist(dx, dz, rxIn, rzIn, 2.2) < 1.0) continue;
          if (seDist(dx, dz, rxOut, rzOut, 2.2) > 1.0) continue;

          const col = isRoll ? weaveTone(pal.strawSwatches, x, y, z) : weaveTone(pal.hempSwatches, x, y, z);
          stamp(x, y, z, col, 'fabric', bone);
        }
      }
    }
    const bx = sgn < 0 ? -19 : 18;
    for (let z = 5; z <= 6; z += 1) {
      stamp(bx + sgn, 141, z, pal.hempSwatches[1], 'fabric', uBone);
      stamp(bx, 141, z, pal.hempSwatches[1], 'fabric', uBone);
      stamp(bx - sgn, 141, z, pal.hempSwatches[1], 'fabric', 'chest');
      stamp(bx - sgn * 2, 141, z, pal.hempSwatches[1], 'fabric', 'chest');
      stamp(bx - sgn * 3, 141, z, pal.hempSwatches[1], 'fabric', 'chest');
    }
  }

  return Array.from(voxels.values());
}

function buildWearable(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return {
    id: SHIRT_ID,
    name: SHIRT_ID,
    voxelSizeMeters: PX_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Array.from(map.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function fillGrid(voxels, lodLevel) {
  const idx = { fabric: 1, timber: 2, brass: 3 };
  const sample = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) & 1) === 0) && ((Math.abs(v.z) & 1) === 0))
    : voxels;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of sample) {
    minX = Math.min(minX, v.x);
    maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y);
    maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z);
    maxZ = Math.max(maxZ, v.z);
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: PX_SIZE, materialKeys: HEMP_MATS },
  );
  for (const v of sample) {
    vg.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, idx[v.material] || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = hempColorway(o);
  const voxels = buildHempShirtVoxels(pal);
  const wearable = buildWearable(voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const vg = fillGrid(voxels, lod);
  const handle = buildCraftAssetHandle(SHIRT_ID, vg, {
    lodLevel: lod,
    id: SHIRT_ID,
    entryId: SHIRT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_SIZE },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? HEMP_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid: vg,
    materialKeys: HEMP_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
