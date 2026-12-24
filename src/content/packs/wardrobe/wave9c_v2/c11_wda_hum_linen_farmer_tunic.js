/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_linen_farmer_tunic.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Belted Linen Farmer Tunic.
 * Features split lower skirt hem clearing thighs, V-laced chest placket, stitched shoulder yokes,
 * timber-buckled waist belt, and short rolled linen sleeves.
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

const TUNIC_ID = 'c11_wda_hum_linen_farmer_tunic';
const SCALE_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Belted Linen Farmer Tunic',
  labelZh: '束腰亚麻农夫长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
    'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function blockTone(hex, x, y, z, span = 3, delta = 0.09) {
  const gx = Math.floor(x / span);
  const gy = Math.floor(y / span);
  const gz = Math.floor(z / span);
  const n = (((gx * 92837111) ^ (gy * 689287499) ^ (gz * 283923481)) >>> 0) % 5;
  return scaleLinearHex(hex, 1 + (n - 2) * (delta / 2)) & 0xffffff;
}

function readFarmerDyes(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(d.primary, 0xbca989);
  const yoke = normalizeHexNumber(d.secondary, 0x8f7a5a);
  const cord = normalizeHexNumber(d.accent, 0x5c4632);
  const belt = normalizeHexNumber(d.timber, 0x4b3222);
  const buckle = normalizeHexNumber(d.metal, 0xc69d4c);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(yoke),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(buckle),
    raw: {
      linen,
      linenDark: scaleLinearHex(linen, 0.78),
      yoke,
      cord,
      belt,
      buckle,
    },
  };
}

function buildWearableData(options = {}) {
  const dyes = readFarmerDyes(options);
  const voxels = new Map();

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    const outBone = bone === 'pelvis' ? 'spine' : bone;
    const outRegion = bone === 'pelvis' ? 'ABDOMEN' : region;
    voxels.set(`${ix},${iy},${iz}`, {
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
  const cz = -1.0;

  // Lower split skirt hem (y=80..95) flared cleanly in front/back to avoid thigh clipping in step pose
  for (let y = 80; y <= 95; y += 1) {
    const flare = (95 - y) / 15;
    const rx = 19.6 + flare * 3.0;
    const rz = 13.2 + flare * 5.0;
    const slitWidthZ = flare > 0.1 ? 3.2 + flare * 3.2 : 0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (Math.abs(dz) < slitWidthZ && Math.abs(dx) > rx - 6.5) continue;
        const o = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 1.8)) ** 2 + (dz / (rz - 1.8)) ** 2;
        if (o > 1.0 || inn < 1.0) continue;
        const pleat = Math.sin(dx * 0.55) > 0.35;
        const base = y <= 82 ? dyes.raw.yoke : (pleat ? dyes.raw.linenDark : dyes.raw.linen);
        record(x, y, z, blockTone(base, x, y, z, 2, 0.09), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  // Belted waist and upper tunic body (y=96..147)
  for (let y = 96; y <= 147; y += 1) {
    const isBelt = y >= 96 && y <= 101;
    const isYoke = y >= 138;
    let rx = 19.6;
    let rz = 12.2;
    let cz = -1.0;
    let p = 2.6;
    let bone = 'pelvis';
    if (y >= 99 && y <= 115) {
      bone = 'spine';
      const t = (y - 99) / 16;
      rx = isBelt ? 19.4 : 18.8 + t * 1.4;
      rz = isBelt ? 12.4 : 12.0 + t * 0.7;
    } else if (y >= 116) {
      bone = 'chest';
      cz = -0.6;
      p = 2.7;
      if (y <= 134) {
        const t = (y - 116) / 18;
        rx = 20.6 + Math.sin(t * Math.PI * 0.8) * 0.8;
        rz = 13.0 + Math.sin(t * Math.PI * 0.8) * 0.6;
      } else if (y <= 141) {
        const t = (y - 135) / 6;
        rx = 20.4 - t * 0.8;
        rz = 13.0 - t * 1.0;
        cz = -0.8;
      } else if (y <= 144) {
        const t = (y - 142) / 2;
        rx = 18.8 - t * 1.2;
        rz = 11.4 - t * 1.0;
        cz = -1.4;
      } else {
        const t = (y - 145) / 2;
        rx = 16.0 - t * 2.5;
        rz = 9.8 - t * 1.2;
        cz = -2.0;
        p = 2.4;
      }
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
        const qI = Math.abs(dx / Math.max(2, rx - 1.5)) ** p + Math.abs(dz / Math.max(2, rz - 1.5)) ** p;
        if (qO > 1.0 || qI < 1.0) continue;

        if (y >= 145 && Math.abs(dx) < 7.6 && Math.abs(dz) < 6.8) continue;
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 16.5 && z >= -11 && z <= 8) continue;
        if (y >= 142 && y <= 145 && Math.abs(dx) >= 14.5 && z >= -8 && z <= 4) continue;

        const region = bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

        if (isBelt) {
          const isBuckle = dz > 5 && Math.abs(dx) <= 3.0 && y >= 97 && y <= 100;
          if (isBuckle) {
            record(x, y, z, blockTone(dyes.raw.buckle, x, y, z, 2, 0.08), 'brass', bone, region);
          } else {
            record(x, y, z, blockTone(dyes.raw.belt, x, y, z, 2, 0.08), 'timber', bone, region);
          }
          continue;
        }

        // V-laced chest placket
        if (dz > 6 && y >= 129 && y <= 144 && Math.abs(dx) <= 1.2 + Math.floor((y - 129) / 6)) {
          record(x, y, z, blockTone(dyes.raw.cord, x, y, z, 2, 0.09), 'silk', bone, region);
          continue;
        }

        const base = isYoke ? dyes.raw.yoke : ((x + y) % 9 === 0 ? dyes.raw.linenDark : dyes.raw.linen);
        record(x, y, z, blockTone(base, x, y, z, 3, 0.08), 'fabric', bone, region);
      }
    }
  }

  // Continuous rounded linen sleeves (y=99..146) with broad shoulder yoke bridge
  for (const sgn of [-1, 1]) {
    const left = sgn < 0;
    const shBone = left ? 'shoulder.L' : 'shoulder.R';
    const upBone = left ? 'upperArm.L' : 'upperArm.R';
    const fBone = left ? 'forearm.L' : 'forearm.R';
    const reg = left ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = left ? 'FOREARM_L' : 'FOREARM_R';

    // Broad solid shoulder yoke cap connecting torso rim seamlessly into sleeve
    for (let y = 141; y <= 146; y += 1) {
      const k = (y - 141) / 5;
      const xIn = 14 + Math.round(k * 1);
      const xOut = 26 - Math.round(k * 4);
      const zMin = -9 + Math.round(k * 1);
      const zMax = 6 - Math.round(k * 1);
      for (let z = zMin; z <= zMax; z += 1) {
        for (let ax = xIn; ax <= xOut; ax += 1) {
          const px = left ? -ax : (ax - 1);
          record(px, y, z, blockTone(dyes.raw.yoke, px, y, z, 2, 0.08), 'fabric', shBone, reg);
        }
      }
    }

    // Solid dense upper-arm sleeve (y=110..144) with zero vertical seam slits
    for (let y = 110; y <= 144; y += 1) {
      const u = (144 - y) / 34;
      const sx = left ? (-22.0 - u * 5.6) : (21.0 + u * 5.6);
      const sz = -1.8 + u * 0.8;
      const isRoll = y >= 117 && y <= 120;
      const rxO = isRoll ? 8.1 : (7.8 - u * 0.8);
      const rzO = isRoll ? 9.0 : (8.5 - u * 0.9);
      for (let z = Math.floor(sz - rzO - 1); z <= Math.ceil(sz + rzO + 1); z += 1) {
        for (let x = Math.floor(sx - rxO - 1); x <= Math.ceil(sx + rxO + 1); x += 1) {
          const dO = ((x - sx) / rxO) ** 2 + ((z - sz) / rzO) ** 2;
          const dI = ((x - sx) / (rxO - 1.8)) ** 2 + ((z - sz) / (rzO - 1.8)) ** 2;
          if (dO > 1.0 || dI < 1.0) continue;
          if (y >= 116 && y <= 140 && Math.abs(x + 0.5) < 16.5 && z > -8.5 && z < 7.0) continue;
          const base = isRoll ? dyes.raw.yoke : dyes.raw.linen;
          record(x, y, z, blockTone(base, x, y, z, 2, 0.09), isRoll ? 'silk' : 'fabric', upBone, reg);
        }
      }
    }

    // Continuous rounded forearm sleeve & cord-trimmed wrist cuff (y=99..112)
    for (let y = 99; y <= 112; y += 1) {
      const f = (112 - y) / 13;
      const cxF = left ? (-27.4 - f * 1.6) : (26.4 + f * 1.6);
      const czF = -0.8 + f * 1.8;
      const rxO = 7.0 - f * 0.7;
      const rzO = 7.7 - f * 0.7;
      const isCord = y === 100 || y === 101 || y === 108;
      for (let z = Math.floor(czF - rzO - 1); z <= Math.ceil(czF + rzO + 1); z += 1) {
        for (let x = Math.floor(cxF - rxO - 1); x <= Math.ceil(cxF + rxO + 1); x += 1) {
          const dO = ((x - cxF) / rxO) ** 2 + ((z - czF) / rzO) ** 2;
          const dI = ((x - cxF) / (rxO - 1.6)) ** 2 + ((z - czF) / (rzO - 1.6)) ** 2;
          if (dO > 1.0 || dI < 1.0) continue;
          const col = isCord ? blockTone(dyes.raw.cord, x, y, z, 2, 0.09) : blockTone(dyes.raw.linen, x, y, z, 2, 0.09);
          record(x, y, z, col, isCord ? 'silk' : 'fabric', fBone, fReg);
        }
      }
    }
  }

  const groups = new Map();
  for (const v of voxels.values()) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  const wearableParts = [...groups.entries()].map(([bone, list]) => ({ bone, voxels: list }));

  return {
    wearable: {
      id: TUNIC_ID,
      name: TUNIC_ID,
      voxelSizeMeters: SCALE_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...voxels.values()],
    dyes,
  };
}

function packGrid(allVoxels, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const dedup = new Map();
  for (const v of allVoxels) {
    const x = s > 1 ? Math.floor(v.x / s) : v.x;
    const y = s > 1 ? Math.floor(v.y / s) : v.y;
    const z = s > 1 ? Math.floor(v.z / s) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < loX) loX = x;
    if (y < loY) loY = y;
    if (z < loZ) loZ = z;
    if (x > hiX) hiX = x;
    if (y > hiY) hiY = y;
    if (z > hiZ) hiZ = z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: SCALE_M * s, materialKeys: MAT_LIST },
  );
  for (const v of dedup.values()) {
    grid.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, Math.max(1, MAT_LIST.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, dyes } = buildWearableData(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = packGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(TUNIC_ID, grid, {
    lodLevel,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: dyes,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
