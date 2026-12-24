/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_fish_boatman_coarse_smock.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): Boatman Coarse Smock.
 * Loose salt-faded maritime slate-blue smock with wide square cream sailor yoke & collar,
 * hemp rope neck tie, twin navy hem stripes, and wide sloping bell sleeves with cream cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SMOCK_ID = 'c7_wzone_fish_boatman_coarse_smock';
const RES = 0.01;
const CLEARANCE = 0.024;
const SMOCK_MATS = Object.freeze(['fabric', 'silk', 'timber']);
const EXCLUDED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SMOCK_ID,
  entryId: SMOCK_ID,
  label: 'Boatman Coarse Smock',
  labelZh: '船夫粗麻罩衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: EXCLUDED,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function maritimePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const blue = normalizeHexNumber(s.primary, 0x3b5870);
  const cream = normalizeHexNumber(s.secondary, 0xb8b09c);
  const rope = normalizeHexNumber(s.accent, 0x7d6543);
  return {
    primary: hexNumberToString(blue),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(rope),
    metal: hexNumberToString(0x888f96),
    blueSet: [
      scaleLinearHex(blue, 0.72),
      scaleLinearHex(blue, 0.86),
      blue,
      scaleLinearHex(blue, 1.15),
    ],
    navyStripe: [0x1e2f40, 0x25384c],
    creamSet: [
      scaleLinearHex(cream, 0.84),
      scaleLinearHex(cream, 0.93),
      cream,
      scaleLinearHex(cream, 1.07),
    ],
    ropeSet: [
      scaleLinearHex(rope, 0.78),
      rope,
      scaleLinearHex(rope, 1.18),
    ],
  };
}

function sailorNoise(set, x, y, z) {
  const gx = Math.floor((x + 90) / 4);
  const gy = Math.floor((y + 90) / 3);
  const gz = Math.floor((z + 90) / 4);
  const h = Math.abs((gx * 37) ^ (gy * 19) ^ (gz * 53));
  return set[h % set.length];
}

function smockRadius(y) {
  const curve = [
    [90, 20.0, 12.2, 13.0],
    [96, 19.6, 11.8, 12.6],
    [104, 18.8, 11.4, 12.2],
    [114, 19.0, 11.4, 12.2],
    [122, 19.8, 11.8, 12.4],
    [128, 20.8, 12.6, 12.6],
    [134, 20.0, 12.4, 12.6],
    [138, 18.8, 11.8, 12.2],
    [142, 17.8, 10.4, 11.4],
    [145, 14.5, 8.2, 9.8],
  ];
  if (y <= curve[0][0]) return { rx: curve[0][1], rzF: curve[0][2], rzB: curve[0][3] };
  if (y >= curve[curve.length - 1][0]) {
    const l = curve[curve.length - 1];
    return { rx: l[1], rzF: l[2], rzB: l[3] };
  }
  for (let i = 0; i < curve.length - 1; i += 1) {
    const a = curve[i];
    const b = curve[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const f = (y - a[0]) / (b[0] - a[0]);
      return {
        rx: a[1] + (b[1] - a[1]) * f,
        rzF: a[2] + (b[2] - a[2]) * f,
        rzB: a[3] + (b[3] - a[3]) * f,
      };
    }
  }
  return { rx: 19.5, rzF: 11.8, rzB: 12.4 };
}

function boatSuper(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
}

function classifyRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function sculptBoatmanSmock(pal) {
  const cells = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    if (bone.startsWith('upperArm.') && iy >= 136 && Math.abs(ix) <= 23) return;
    const outBone = bone === 'pelvis' ? 'spine' : bone;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: outBone,
      region: classifyRegion(outBone, iz),
    });
  };

  for (let y = 91; y <= 145; y += 1) {
    const r = smockRadius(y);
    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const isStripe = y === 94 || y === 98;
    const wall = 2.0;

    for (let z = -18; z <= 17; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? r.rzF : r.rzB;
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        if (boatSuper(dx, dz, r.rx, rz, 2.8) < 1.0) continue;
        if (boatSuper(dx, dz, r.rx + wall, rz + wall, 2.8) > 1.0) continue;

        if (y >= 142 && Math.hypot(dx / 8.8, (z + 2.5) / 7.2) < 1.0) continue;
        if (y >= 112 && y <= 145 && Math.abs(dx) >= 15.0 && z >= -10 && z <= 7) continue;

        const isFrontYoke = z >= 0 && y >= 136;
        const isBackSailorFlap = z < 0 && y >= 129 && Math.abs(dx) <= 13.5;
        const isYokeEdgeNavy = (isBackSailorFlap && (y === 130 || Math.abs(Math.abs(dx) - 13.0) <= 0.8))
          || (isFrontYoke && y === 136);
        const isNeckRope = y >= 139 && y <= 141 && z > 6 && Math.abs(dx) <= 4.5;

        if (isNeckRope) {
          put(x, y, z, sailorNoise(pal.ropeSet, x, y, z), 'timber', bone);
        } else if (isYokeEdgeNavy || isStripe) {
          put(x, y, z, sailorNoise(pal.navyStripe, x, y, z), 'fabric', bone);
        } else if (isFrontYoke || isBackSailorFlap) {
          put(x, y, z, sailorNoise(pal.creamSet, x, y, z), 'silk', bone);
        } else {
          put(x, y, z, sailorNoise(pal.blueSet, x, y, z), 'fabric', bone);
        }
      }
    }
  }

  // Hanging rope tie tassels welded to upper chest front
  for (const tx of [-2, 1]) {
    for (let y = 133; y <= 139; y += 1) {
      const r = smockRadius(y);
      const tz = Math.ceil(r.rzF + 1.4);
      put(tx, y, tz, sailorNoise(pal.ropeSet, tx, y, tz), 'timber', 'chest');
      put(tx, y, tz - 1, pal.ropeSet[0], 'timber', 'chest');
    }
  }

  // Wide sloping bell sleeves with cream turned cuffs strictly outside arm envelope
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    for (let y = 117; y <= 141; y += 1) {
      const t = (141 - y) / 24;
      const sx = side < 0 ? (-22.5 - (141 - y) * 0.16) : (21.5 + (141 - y) * 0.16);
      const sz = -1.9;
      const isCuff = y <= 120;
      const rxIn = y >= 134 ? 6.0 : 5.6;
      const rzIn = y >= 134 ? 8.4 : 7.8;
      const rxOut = rxIn + (isCuff ? 2.4 : 1.8);
      const rzOut = rzIn + (isCuff ? 2.4 : 1.8);
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -36; x <= 35; x += 1) {
          if (side < 0 && x > -21) continue;
          if (side > 0 && x < 20) continue;
          const dx = x - sx;
          const dz = z - sz;
          if (boatSuper(dx, dz, rxIn, rzIn, 2.2) < 1.0) continue;
          if (boatSuper(dx, dz, rxOut, rzOut, 2.2) > 1.0) continue;

          if (isCuff) {
            put(x, y, z, y === 120 ? pal.navyStripe[0] : sailorNoise(pal.creamSet, x, y, z), y === 120 ? 'fabric' : 'silk', bone);
          } else {
            put(x, y, z, sailorNoise(pal.blueSet, x, y, z), 'fabric', bone);
          }
        }
      }
    }
    const bx = side < 0 ? -19 : 18;
    for (let z = 5; z <= 6; z += 1) {
      put(bx + side, 141, z, pal.creamSet[1], 'silk', bone);
      put(bx, 141, z, pal.creamSet[1], 'silk', bone);
      put(bx - side, 141, z, pal.creamSet[1], 'silk', 'chest');
      put(bx - side * 2, 141, z, pal.creamSet[1], 'silk', 'chest');
      put(bx - side * 3, 141, z, pal.creamSet[1], 'silk', 'chest');
    }
  }

  // Matching rolled forearm cuff wraps (forearm.L / forearm.R, y=102..109)
  for (const side of [-1, 1]) {
    const fBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const cxF = side < 0 ? -29.0 : 28.0;
    const czF = 0.5;
    for (let y = 102; y <= 109; y += 1) {
      const isTrim = y === 102 || y === 109;
      for (let z = -7; z <= 8; z += 1) {
        for (let x = Math.floor(cxF - 7); x <= Math.ceil(cxF + 7); x += 1) {
          const dx = Math.abs(x - cxF);
          const dz = Math.abs(z - czF);
          const d = Math.max(dx / 5.5, dz / 5.8);
          if (d < 1.0 || d > 1.22) continue;
          const col = isTrim ? sailorNoise(pal.creamSet, x, y, z) : sailorNoise(pal.blueSet, x, y, z);
          put(x, y, z, col, isTrim ? 'silk' : 'fabric', fBone);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function wrapWearable(voxels) {
  const partsMap = new Map();
  for (const v of voxels) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  return {
    id: SMOCK_ID,
    name: SMOCK_ID,
    voxelSizeMeters: RES,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Array.from(partsMap.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function gridFromVoxels(voxels, lodLevel) {
  const matId = { fabric: 1, silk: 2, timber: 3 };
  const active = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.y) & 1) === 0) && (((Math.abs(v.x) + Math.abs(v.z)) & 1) === 0))
    : voxels;

  let loX = 1e9, hiX = -1e9, loY = 1e9, hiY = -1e9, loZ = 1e9, hiZ = -1e9;
  for (const v of active) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: RES, materialKeys: SMOCK_MATS },
  );
  for (const v of active) {
    g.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, matId[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = maritimePalette(o);
  const voxels = sculptBoatmanSmock(pal);
  const wearable = wrapWearable(voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = gridFromVoxels(voxels, lod);
  const handle = buildCraftAssetHandle(SMOCK_ID, g, {
    lodLevel: lod,
    id: SMOCK_ID,
    entryId: SMOCK_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? SMOCK_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: SMOCK_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
