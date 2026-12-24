/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_gorget_boiled_leather.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L3): Boiled Leather Gorget.
 * Laminated chestnut throat collar with sculpted collarbone yoke, pointed front & back
 * plastron bibs, bronze rivets, and side strap buckles.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GRG_ID = 'c6_rc_gorget_boiled_leather';
const SCALE = 0.01;
const GAP = 0.028;
const GRG_MATS = Object.freeze(['fabric', 'brass', 'forged_metal']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GRG_ID,
  entryId: GRG_ID,
  label: 'Boiled Leather Gorget',
  labelZh: '熟革护喉肩甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'spine', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK']),
  preserveMask: PRESERVE,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function gorgetColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(dp.primary, 0x523320);
  const trim = normalizeHexNumber(dp.secondary, 0xa47c4e);
  const bronze = normalizeHexNumber(dp.metal ?? dp.accent, 0xc99748);
  const rim = 0x4a4d54;
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    hide: [scaleLinearHex(hide, 0.72), hide, scaleLinearHex(hide, 1.22), scaleLinearHex(hide, 0.85)],
    trim: [scaleLinearHex(trim, 0.78), trim, scaleLinearHex(trim, 1.18)],
    bronze: [scaleLinearHex(bronze, 0.78), bronze, scaleLinearHex(bronze, 1.22)],
    rim: [scaleLinearHex(rim, 0.76), rim, scaleLinearHex(rim, 1.24)],
  };
}

function plateTone(x, y, z, ramp) {
  return ramp[Math.abs(Math.floor(x / 3) + Math.floor(y / 2) * 3 + Math.floor(z / 3) * 5) % ramp.length];
}

function sculptGorget(opts) {
  const pal = gorgetColors(opts);
  const map = new Map();

  const emit = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const gNorm = (dx, dz, rx, rz, p = 2.6) => (Math.abs(dx) / Math.max(1, rx)) ** p + (Math.abs(dz) / Math.max(1, rz)) ** p;

  // Multi-lame throat collar (y=149..155) hugging outside neck (clearing jaw at y=156)
  for (let y = 149; y <= 155; y += 1) {
    const f = (y - 149) / 6;
    const rx = 8.6 + f * 0.4;
    const rz = 7.0 + f * 0.4;
    const cz = -2.5;
    for (let z = -10; z <= 5; z += 1) {
      for (let x = -10; x <= 9; x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const o = gNorm(dx, dz, rx, rz, 2.6);
        const i = gNorm(dx, dz, rx - 1.6, rz - 1.6, 2.6);
        if (o > 1.0 || i < 1.0) continue;
        const isTopRim = y === 155;
        const isLame = y === 151 || y === 153;
        const isBackLace = dz < -4.5 && Math.abs(dx) <= 1.2 && (y % 2 === 1);
        let col = plateTone(x, y, z, pal.hide);
        let mat = 'fabric';
        if (isTopRim) {
          col = plateTone(x, y, z, pal.rim);
          mat = 'forged_metal';
        } else if (isBackLace) {
          col = plateTone(x, y, z, pal.trim);
        } else if (isLame) {
          col = pal.hide[0];
        }
        emit(x, y, z, col, mat, 'chest', dz >= 0 ? 'CHEST' : 'BACK');
      }
    }
  }

  // Sculpted flared collarbone yoke (y=140..149) clearing chest (y=141..149) seamlessly
  for (let y = 140; y <= 149; y += 1) {
    const f = (y - 140) / 9;
    const rx = 21.2 * (1 - f) + 10.6 * f;
    const rz = 13.6 * (1 - f) + 8.6 * f;
    const cz = -1.0 * (1 - f) + (-2.5) * f;
    const wall = 1.9;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const o = gNorm(dx, dz, rx, rz, 2.8);
        const i = gNorm(dx, dz, rx - wall, rz - wall, 2.8);
        if (o > 1.0 || i < 1.0) continue;
        // Open side slots over shoulder.L/R at y=140..144
        if (y <= 144 && Math.abs(dx) >= (y >= 144 ? 14.0 : 15.0) && z >= -8 && z <= 5) continue;

        const isRivet = (y === 142 || y === 146) && (Math.abs(x) % 5 === 0) && Math.abs(dz) > 3;
        const isTrim = y === 148 || (y === 140 && Math.abs(dz) > 4);
        const isLameLine = y === 144;

        if (isRivet) {
          emit(x, y, z, plateTone(x, y, z, pal.bronze), 'brass', 'chest', dz >= 0 ? 'CHEST' : 'BACK');
        } else if (isTrim) {
          emit(x, y, z, plateTone(x, y, z, pal.trim), 'fabric', 'chest', dz >= 0 ? 'CHEST' : 'BACK');
        } else if (isLameLine) {
          emit(x, y, z, pal.hide[0], 'fabric', 'chest', dz >= 0 ? 'CHEST' : 'BACK');
        } else {
          emit(x, y, z, plateTone(x, y, z, pal.hide), 'fabric', 'chest', dz >= 0 ? 'CHEST' : 'BACK');
        }
      }
    }
  }

  // Pointed front & back armored plastron bibs (y=121..140)
  for (let y = 121; y <= 140; y += 1) {
    const t = (y - 121) / 19;
    const halfW = 2.0 + t * 13.5;
    const zF = 11.4 + (y >= 125 && y <= 135 ? 1.0 : 0);
    const zB = -12.6 - (y >= 125 && y <= 135 ? 0.6 : 0);
    for (let x = Math.floor(-halfW); x <= Math.ceil(halfW); x += 1) {
      const dx = x + 0.5;
      const edge = Math.abs(Math.abs(dx) - halfW) <= 1.3 || y === 121;
      const stud = y >= 126 && y <= 136 && y % 4 === 2 && (Math.abs(x) === Math.max(2, Math.floor(halfW - 2)) || x === 0);
      const ridge = Math.abs(x) === 0 && y >= 124 && y <= 137;

      for (const isFront of [true, false]) {
        if (!isFront && y < 124) continue;
        const zBase = Math.round(isFront ? zF - (dx * dx) / 96 : zB + (dx * dx) / 104);
        const thickness = isFront ? [0, 1] : [0, -1];
        for (const dz of thickness) {
          const z = zBase + dz;
          const reg = isFront ? 'CHEST' : 'BACK';
          if (stud && dz === 0) {
            emit(x, y, z, plateTone(x, y, z, pal.bronze), 'brass', 'chest', reg);
          } else if (edge) {
            emit(x, y, z, plateTone(x, y, z, pal.trim), 'fabric', 'chest', reg);
          } else if (ridge && isFront) {
            emit(x, y, z, plateTone(x, y, z, pal.rim), 'forged_metal', 'chest', reg);
          } else {
            emit(x, y, z, plateTone(x, y, z, pal.hide), 'fabric', 'chest', reg);
          }
        }
      }
    }
  }

  // Side shoulder strap buckles arcing cleanly ABOVE shoulder.L/R (y=145) and joined into chest yoke
  for (const sgn of [-1, 1]) {
    const shBone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const xStart = sgn < 0 ? -19 : 13;
    const xEnd = sgn < 0 ? -14 : 18;
    const px = sgn < 0 ? -17 : 16;
    for (let z = -8; z <= 5; z += 1) {
      for (let x = xStart; x <= xEnd; x += 1) {
        const isBuckle = Math.abs(z + 1.5) <= 1.5 && x === px;
        emit(
          x, 145, z,
          isBuckle ? plateTone(x, 145, z, pal.bronze) : plateTone(x, 145, z, pal.trim),
          isBuckle ? 'brass' : 'fabric',
          shBone,
          reg
        );
      }
    }
  }

  // Minimal waist harness band on spine (y=108..114) linked visually by side leather straps
  for (let y = 108; y <= 114; y += 1) {
    const rx = 18.8;
    const rz = 12.2;
    const cz = -1.0;
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -20; x <= 19; x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const o = gNorm(dx, dz, rx, rz, 2.8);
        const i = gNorm(dx, dz, rx - 1.6, rz - 1.6, 2.8);
        if (o > 1.0 || i < 1.0) continue;
        const isTrim = y === 108 || y === 114;
        const isRivet = y === 111 && Math.abs(x) % 6 === 0 && dz > 3;
        emit(x, y, z, isRivet ? plateTone(x, y, z, pal.bronze) : (isTrim ? plateTone(x, y, z, pal.trim) : plateTone(x, y, z, pal.hide)), isRivet ? 'brass' : 'fabric', 'spine', 'ABDOMEN');
      }
    }
  }

  // Fitted upperArm leather sleeves (y=116..136) and forearm bracer cuffs (y=96..109)
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const uaReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const faReg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 116; y <= 132; y += 1) {
      const t = (y - 112) / 24;
      const cxL = -27.0 + t * 4.5;
      const cx = sgn < 0 ? cxL : (-cxL - 1.0);
      const cz = -2.2 + t * 0.6;
      const rx = 7.4;
      const rz = 8.2;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const i = (dx * dx) / ((rx - 1.4) * (rx - 1.4)) + (dz * dz) / ((rz - 1.4) * (rz - 1.4));
          if (o > 1.0 || i < 1.0) continue;
          if (Math.abs(x + 0.5) < 20.5) continue;
          const isTrim = y === 132 || y === 116;
          emit(x, y, z, isTrim ? plateTone(x, y, z, pal.trim) : plateTone(x, y, z, pal.hide), 'fabric', uaBone, uaReg);
        }
      }
    }
    for (let y = 96; y <= 109; y += 1) {
      const f = (109 - y) / 13;
      const fx = sgn < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
      const fz = -0.2 + f * 2.0;
      const rx = 6.4;
      const rz = 7.4;
      for (let z = Math.floor(fz - rz - 1); z <= Math.ceil(fz + rz + 1); z += 1) {
        for (let x = Math.floor(fx - rx - 1); x <= Math.ceil(fx + rx + 1); x += 1) {
          const dx = x - fx;
          const dz = z - fz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const i = (dx * dx) / ((rx - 1.3) * (rx - 1.3)) + (dz * dz) / ((rz - 1.3) * (rz - 1.3));
          if (o > 1.0 || i < 1.0) continue;
          const isBand = y === 109 || y === 96;
          emit(x, y, z, isBand ? plateTone(x, y, z, pal.bronze) : plateTone(x, y, z, pal.hide), isBand ? 'brass' : 'fabric', faBone, faReg);
        }
      }
    }
  }

  const buckets = new Map();
  for (const v of map.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearable = {
    id: GRG_ID,
    name: 'Boiled Leather Gorget',
    voxelSizeMeters: SCALE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, arr: [...map.values()] };
}

function toGrid(arr, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of arr) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((hiX - loX + 1) / step) + 2),
    Math.max(1, Math.ceil((hiY - loY + 1) / step) + 2),
    Math.max(1, Math.ceil((hiZ - loZ + 1) / step) + 2),
    { voxelSizeMeters: SCALE * step, materialKeys: GRG_MATS }
  );
  const lut = { fabric: 1, brass: 2, forged_metal: 3 };
  for (const v of arr) {
    g.set(
      Math.floor((v.x - loX) / step) + 1,
      Math.floor((v.y - loY) / step) + 1,
      Math.floor((v.z - loZ) / step) + 1,
      v.color,
      lut[v.material] || 1
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, arr } = sculptGorget(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = toGrid(arr, lodLevel);
  const handle = buildCraftAssetHandle(GRG_ID, g, {
    lodLevel,
    id: GRG_ID,
    entryId: GRG_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? GRG_MATS.length },
    wearable,
    grid: g,
    materialKeys: GRG_MATS,
    dyePalette: { primary: pal.primary, secondary: pal.secondary, accent: pal.accent, metal: pal.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
