/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_clifferry_cloudknot_tunic.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Clifferry Cloudknot Tunic.
 * Sky-cerulean wind-ferryman tunic with mandarin stand collar, horizontal cloud-knot frogging,
 * indigo waist sash, side-vented cloud hem, and wide belled sleeves.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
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

const CLOUD_ID = 'c11_wdb_clifferry_cloudknot_tunic';
const UNIT = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CLOUD_ID,
  entryId: CLOUD_ID,
  label: 'Clifferry Cloudknot Tunic',
  labelZh: '崖渡云结短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cellShade(hex, x, y, z) {
  const s = (((Math.floor(x / 3) * 4129) ^ (Math.floor(y / 2) * 8191) ^ (Math.floor(z / 3) * 16381)) >>> 0) % 5;
  return scaleLinearHex(hex, 0.92 + s * 0.04) & 0xffffff;
}

function resolveDyes(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sky = normalizeHexNumber(dp.primary, 0x4f7fa6);
  const cloud = normalizeHexNumber(dp.secondary, 0xe8edf2);
  const indigo = normalizeHexNumber(dp.accent, 0x263f63);
  const brass = normalizeHexNumber(dp.metal, 0xd4b05a);
  return {
    primary: hexNumberToString(sky),
    secondary: hexNumberToString(cloud),
    accent: hexNumberToString(indigo),
    metal: hexNumberToString(brass),
    raw: {
      sky,
      skyShade: scaleLinearHex(sky, 0.74),
      cloud,
      indigo,
      brass,
    },
  };
}

function profileAtY(y) {
  if (y >= 148) {
    return { rx: 10.0, rz: 8.4, cz: -2.0, bone: 'neck', p: 2.5 };
  }
  if (y >= 145) {
    const f = (y - 145) / 2;
    return { rx: 16.0 - f * 2.5, rz: 9.8 - f * 1.2, cz: -2.0, bone: 'chest', p: 2.5 };
  }
  if (y >= 142) {
    const f = (y - 142) / 2;
    return { rx: 18.8 - f * 1.2, rz: 11.4 - f * 1.0, cz: -1.4, bone: 'chest', p: 2.6 };
  }
  if (y >= 116) {
    const f = (y - 116) / 25;
    return { rx: 20.6 + Math.sin(f * Math.PI * 0.8) * 0.8, rz: 13.0 + Math.sin(f * Math.PI * 0.8) * 0.6, cz: -0.6, bone: 'chest', p: 2.7 };
  }
  if (y >= 99) {
    const f = (y - 99) / 16;
    return { rx: 18.6 + f * 1.4, rz: 12.0 + f * 0.7, cz: -1.0, bone: 'spine', p: 2.6 };
  }
  const f = (98 - y) / 8;
  return { rx: 19.6 + f * 1.6, rz: 12.4 + f * 1.8, cz: -1.0, bone: 'pelvis', p: 2.6 };
}

function constructWearable(options = {}) {
  const pal = resolveDyes(options);
  const store = new Map();

  const emit = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 93) return;
    if (bone.startsWith('upperArm.') && iy >= 140 && iz >= 4 && Math.abs(ix) <= 22) return;
    let outBone = bone;
    let outRegion = region;
    if (bone === 'neck') {
      outBone = 'chest';
      outRegion = iz < -1 ? 'BACK' : 'CHEST';
    } else if (bone === 'pelvis') {
      outBone = 'spine';
      outRegion = 'ABDOMEN';
    }
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: outBone,
      region: outRegion,
    });
  };

  const cx = -0.5;

  // Mandarin-collared cloudknot tunic torso (y=91..153)
  for (let y = 91; y <= 153; y += 1) {
    const { rx, rz, cz, bone, p } = profileAtY(y);
    const isCollar = y >= 148;
    const isSash = y >= 102 && y <= 106;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
        const inn = Math.abs(dx / Math.max(2, rx - 1.5)) ** p + Math.abs(dz / Math.max(2, rz - 1.5)) ** p;
        if (out > 1.0 || inn < 1.0) continue;

        if (isCollar && dz > 2 && Math.abs(dx) < 2.2) continue;
        if (y <= 96 && Math.abs(dz) < 2.5 && Math.abs(dx) > rx - 5.5) continue;
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 17.5 && z >= -9 && z <= 6) continue;
        if (y >= 143 && y <= 144 && Math.abs(dx) >= 15.0 && z >= -7 && z <= 3) continue;

        const region = bone === 'neck' ? 'NECK' : bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        const isFrog = !isCollar && z > 8 && Math.abs(dx) <= 4.2 && (y === 115 || y === 123 || y === 131 || y === 139);
        const isKnotBead = isFrog && Math.abs(dx) <= 1.1;
        const isHemCloud = y <= 95 && (y <= 93 || ((Math.abs(dx) + y) % 5 < 2));

        if (isCollar) {
          emit(x, y, z, cellShade(y === 153 ? pal.raw.cloud : pal.raw.indigo, x, y, z), 'silk', bone, region);
        } else if (isSash) {
          emit(x, y, z, cellShade(y === 104 ? pal.raw.cloud : pal.raw.indigo, x, y, z), 'fabric', bone, region);
        } else if (isKnotBead) {
          emit(x, y, z, cellShade(pal.raw.brass, x, y, z), 'brass', bone, region);
        } else if (isFrog) {
          emit(x, y, z, cellShade(pal.raw.cloud, x, y, z), 'silk', bone, region);
        } else if (isHemCloud) {
          emit(x, y, z, cellShade(y <= 92 ? pal.raw.indigo : pal.raw.cloud, x, y, z), 'silk', bone, region);
        } else {
          emit(x, y, z, cellShade(dz < -1 ? pal.raw.skyShade : pal.raw.sky, x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  // Wide wind-catching bell sleeves flaring toward wrists (y=102..144)
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const shB = isL ? 'shoulder.L' : 'shoulder.R';
    const upB = isL ? 'upperArm.L' : 'upperArm.R';
    const foB = isL ? 'forearm.L' : 'forearm.R';
    const upReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const foReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    for (let y = 145; y <= 146; y += 1) {
      for (let z = -6; z <= 3; z += 1) {
        const xStart = isL ? -22 : 16;
        const xEnd = isL ? -17 : 21;
        for (let x = xStart; x <= xEnd; x += 1) {
          if (y === 144 && Math.abs(x) < 20.5) continue;
          emit(x, y, z, cellShade(pal.raw.sky, x, y, z), 'silk', shB, upReg);
        }
      }
    }

    for (let y = 102; y <= 144; y += 1) {
      const t = (144 - y) / 42;
      let sx = isL ? -22.8 - t * 7.0 : 21.8 + t * 7.0;
      let sz = -2.0 + (y < 116 ? ((116 - y) / 14) * 3.0 : 0);
      let rx = 7.4 + Math.pow(t, 1.4) * 2.0;
      let rz = 8.4 + Math.pow(t, 1.4) * 1.8;
      if (y <= 111) {
        const u = (111 - y) / 9;
        sx = isL ? -28.0 - u * 2.5 : 27.0 + u * 2.5;
        sz = -1.2 + u * 3.0;
        rx = 6.8 + u * 2.2;
        rz = 6.8 + u * 2.0;
      } else if (y >= 140) {
        rx = 6.2;
        rz = 7.4;
        sx = isL ? -22.8 : 21.8;
      }
      const bone = y >= 112 ? upB : foB;
      const region = y >= 112 ? upReg : foReg;
      const isEdge = y <= 104;
      const isBand = y === 105 || y === 106;
      const base = isEdge ? pal.raw.indigo : (isBand ? pal.raw.cloud : pal.raw.sky);

      for (let i = 0; i < 60; i += 1) {
        const a = (i / 60) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const px = Math.round(sx + Math.sign(c) * Math.pow(Math.abs(c), 0.78) * rx);
        const pz = Math.round(sz + Math.sign(s) * Math.pow(Math.abs(s), 0.78) * rz);
        if (y >= 116 && Math.abs(px) < 20) continue;
        if (y >= 136 && Math.abs(px) < 21 && pz >= -8 && pz <= 5) continue;
        emit(px, y, pz, cellShade(base, px, y, pz), isEdge ? 'fabric' : 'silk', bone, region);
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    wearable: {
      id: CLOUD_ID,
      name: CLOUD_ID,
      voxelSizeMeters: UNIT,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...store.values()],
    pal,
  };
}

function toCraftGrid(allVoxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const kept = new Map();
  for (const v of allVoxels) {
    const x = stride > 1 ? Math.floor(v.x / stride) : v.x;
    const y = stride > 1 ? Math.floor(v.y / stride) : v.y;
    const z = stride > 1 ? Math.floor(v.z / stride) : v.z;
    const key = `${x},${y},${z}`;
    if (kept.has(key)) continue;
    kept.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: UNIT * stride, materialKeys: MAT_KEYS },
  );
  for (const v of kept.values()) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, Math.max(1, MAT_KEYS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = constructWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const g = toCraftGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(CLOUD_ID, g, {
    lodLevel,
    id: CLOUD_ID,
    entryId: CLOUD_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
