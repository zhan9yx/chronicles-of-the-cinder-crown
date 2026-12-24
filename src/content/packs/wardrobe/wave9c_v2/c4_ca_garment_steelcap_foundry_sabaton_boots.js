/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_ca_garment_steelcap_foundry_sabaton_boots.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L3): Steelcap Foundry Sabaton Boots.
 * Heavy riveted foundry boots with domed steel toe cap, articulated instep lames,
 * dual brass-buckled horizontal straps, and perimeter treaded sole welt.
 * Zero three imports. Zero U+00B7. Zero emojis. Lazy build export.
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

const BOOT_ID = 'c4_ca_garment_steelcap_foundry_sabaton_boots';
const RES = 0.01;
const MAT_KEYS = Object.freeze(['forged_metal', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BOOT_ID,
  entryId: BOOT_ID,
  label: 'Steelcap Foundry Sabaton Boots',
  labelZh: '钢头铸炉铁靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 2,
  sourceRefPath: 'src/content/packs/cultures/copperanvil_deepforge_railworks/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(s.metal ?? s.primary, 0x677078);
  const cloth = normalizeHexNumber(s.secondary, 0x3b2d24);
  const brass = normalizeHexNumber(s.accent, 0xc88d42);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(cloth),
    accent: hexNumberToString(brass),
    v: {
      steel,
      steelHi: scaleLinearHex(steel, 1.24),
      steelMid: scaleLinearHex(steel, 0.88),
      steelDk: scaleLinearHex(steel, 0.56),
      sole: scaleLinearHex(steel, 0.34),
      cloth,
      clothHi: scaleLinearHex(cloth, 1.22),
      clothDk: scaleLinearHex(cloth, 0.72),
      brass,
      brassHi: scaleLinearHex(brass, 1.22),
      brassDk: scaleLinearHex(brass, 0.74),
    },
  };
}

function blockShade(base, hi, dk, x, y, z) {
  const b = ((x >> 1) * 7 + (y >> 1) * 13 + (z >> 1) * 5) & 7;
  if (b === 0) return hi;
  if (b === 5) return dk;
  if (b === 2) return scaleLinearHex(base, 1.09);
  if (b === 6) return scaleLinearHex(base, 0.90);
  return base;
}

// Per-y body X/Z envelope margins for clean >= 1-2cm clearance
function footEnvelopeAtY(y, isLeft) {
  const cx = isLeft ? -12.5 : 11.5;
  if (y <= 3) return { cx, x0: cx - 5.5, x1: cx + 5.5, z0: -8, z1: 17 };
  if (y === 4) return { cx, x0: cx - 5.0, x1: cx + 5.0, z0: -8, z1: 15 };
  if (y === 5) return { cx, x0: cx - 4.5, x1: cx + 4.5, z0: -8, z1: 12 };
  if (y === 6) return { cx, x0: cx - 4.5, x1: cx + 4.5, z0: -8, z1: 9 };
  if (y === 7) return { cx, x0: cx - 4.0, x1: cx + 4.0, z0: -7, z1: 7 };
  if (y === 8) return { cx, x0: cx - 3.5, x1: cx + 3.5, z0: -7, z1: 4 };
  if (y === 9) return { cx, x0: cx - 3.5, x1: cx + 3.5, z0: -7, z1: 3 };
  return { cx, x0: cx - 3.5, x1: cx + 3.5, z0: -6, z1: 2 };
}

function shinEnvelopeAtY(y, isLeft) {
  if (y <= 15) return { cx: isLeft ? -12.5 : 11.5, cz: -3.0, rx: 3.6, rz: 3.6 };
  if (y <= 20) return { cx: isLeft ? -12.5 : 11.5, cz: -3.5, rx: 3.6, rz: 3.6 };
  if (y <= 25) return { cx: isLeft ? -12.0 : 11.0, cz: -4.0, rx: 4.1, rz: 4.1 };
  return { cx: isLeft ? -12.5 : 11.5, cz: -4.2, rx: 4.6, rz: 5.0 };
}

function buildFoundryBootVoxels(pal) {
  const v = pal.v;
  const parts = [];

  for (const isLeft of [true, false]) {
    const sgn = isLeft ? -1 : 1;
    const footBone = isLeft ? 'foot.L' : 'foot.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';
    const footMap = new Map();
    const shinMap = new Map();

    const putFoot = (x, y, z, color, material, _region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      if (iy < 0 || iy > 11) return;
      const k = `${ix},${iy},${iz}`;
      footMap.set(k, { x: ix, y: iy, z: iz, color, material, bone: footBone, region: isLeft ? 'FOOT_L' : 'FOOT_R' });
    };

    const putShin = (x, y, z, color, material, _region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      if (iy < 12) return;
      const k = `${ix},${iy},${iz}`;
      shinMap.set(k, { x: ix, y: iy, z: iz, color, material, bone: shinBone, region: isLeft ? 'SHIN_L' : 'SHIN_R' });
    };

    // 1. Heavy treaded perimeter sole welt (y=0..2), strictly outside HeroBody foot envelope
    for (let y = 0; y <= 2; y += 1) {
      const env = footEnvelopeAtY(y, isLeft);
      const xMin = Math.floor(env.x0 - 3);
      const xMax = Math.ceil(env.x1 + 3);
      const zMin = env.z0 - 3;
      const zMax = env.z1 + 3;
      for (let z = zMin; z <= zMax; z += 1) {
        const isToe = z > env.z1;
        const toeTaper = isToe ? Math.max(0, (z - env.z1) * 0.6) : 0;
        for (let x = xMin; x <= xMax; x += 1) {
          const dx = Math.abs(x - env.cx);
          const insideBody = x >= env.x0 - 1 && x <= env.x1 + 1 && z >= env.z0 - 1 && z <= env.z1 + 1;
          if (insideBody) continue;
          if (isToe && dx > (env.x1 - env.cx) + 2.4 - toeTaper) continue;
          if (z < env.z0 && dx > (env.x1 - env.cx) + 2.0) continue;
          const isTread = y === 0 && (z % 3 === 0);
          const col = isTread
            ? v.sole
            : blockShade(v.steelDk, v.steelMid, v.sole, x, y, z);
          putFoot(x, y, z, col, 'forged_metal', 'sole_welt');
        }
      }
    }

    // 2. Domed steel toe cap, closed armored heel counter, & articulated instep lames (y=3..11)
    for (let y = 3; y <= 11; y += 1) {
      const env = footEnvelopeAtY(y, isLeft);
      const outerPad = y >= 9 ? 2.4 : 2.8;
      const innerPad = 1.2;
      const xMin = Math.floor(env.x0 - outerPad);
      const xMax = Math.ceil(env.x1 + outerPad);
      const zMin = Math.floor(env.z0 - outerPad);
      const zMax = Math.ceil(env.z1 + (y <= 6 ? 3.5 : 2.6));
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          const dx = Math.abs(x - env.cx);
          const nx = dx / ((env.x1 - env.cx) + outerPad);
          const nzFront = z > env.z1 ? (z - env.z1) / (y <= 6 ? 3.5 : 2.6) : 0;
          const nzBack = z < env.z0 ? (env.z0 - z) / outerPad : 0;
          if (nx * nx + nzFront * nzFront + nzBack * nzBack > 1.25) continue;

          const inBodyClear = x >= env.x0 - innerPad && x <= env.x1 + innerPad && z >= env.z0 - innerPad && z <= env.z1 + innerPad;
          if (inBodyClear) continue;

          const isToeCap = z >= 10 || (y <= 5 && z >= 8);
          const isHeelPlate = z <= -7;
          const isLameSeam = z >= 1 && z <= 7 && (z % 2 === 0) && y >= 6;
          const isRivet = (y === 4 && z === 11 && Math.abs(dx - 4.5) < 1.2)
            || (y === 6 && z === -9 && Math.abs(dx - 2.5) < 1.0);

          if (isRivet) {
            putFoot(x, y, z, blockShade(v.brass, v.brassHi, v.brassDk, x, y, z), 'brass', 'rivet');
          } else if (isToeCap) {
            putFoot(x, y, z, blockShade(v.steelHi, v.steelHi, v.steelMid, x, y, z), 'forged_metal', 'steel_toecap');
          } else if (isHeelPlate || isLameSeam) {
            putFoot(x, y, z, blockShade(v.steel, v.steelHi, v.steelDk, x, y, z), 'forged_metal', 'instep_lame');
          } else {
            putFoot(x, y, z, blockShade(v.cloth, v.clothHi, v.clothDk, x, y, z), 'fabric', 'vamp_shell');
          }
        }
      }
    }

    // Close top roof over the steel toe box (y=5..8 forward over toes)
    for (let z = 12; z <= 19; z += 1) {
      const env = footEnvelopeAtY(4, isLeft);
      const topY = z <= 14 ? 7 : (z <= 17 ? 6 : 5);
      for (let x = Math.floor(env.cx - 5); x <= Math.ceil(env.cx + 5); x += 1) {
        if (Math.abs(x - env.cx) > 5.2 - Math.max(0, z - 16) * 0.8) continue;
        putFoot(x, topY, z, blockShade(v.steelHi, v.steelHi, v.steel, x, topY, z), 'forged_metal', 'toecap_dome');
      }
    }

    // 3. Heavy foundry shaft (y=12..29) wrapping shin with >= 1.5cm clearance & dual brass-buckled straps
    for (let y = 12; y <= 29; y += 1) {
      const env = shinEnvelopeAtY(y, isLeft);
      const isStrapLow = y === 16 || y === 17;
      const isStrapHigh = y === 23 || y === 24;
      const isRim = y >= 28;
      const isStrap = isStrapLow || isStrapHigh;
      const anklePad = y === 12 ? 0.7 : 0;
      const rxOut = env.rx + (isStrap || isRim ? 3.2 : 2.5) + anklePad;
      const rzOut = env.rz + (isStrap || isRim ? 3.2 : 2.5) + anklePad;
      const rxIn = env.rx + 1.3 + anklePad;
      const rzIn = env.rz + 1.3 + anklePad;

      for (let z = Math.floor(env.cz - rzOut - 1); z <= Math.ceil(env.cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(env.cx - rxOut - 1); x <= Math.ceil(env.cx + rxOut + 1); x += 1) {
          const dx = x - env.cx;
          const dz = z - env.cz;
          const dOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
          const dIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
          if (dOut > 1.0 || dIn < 1.0) continue;

          const isBuckle = isStrap && sgn * dx > rxIn * 0.72 && Math.abs(dz) <= 1.8;
          const isFrontPlate = dz > rzIn * 0.65 && Math.abs(dx) <= 2.2;

          if (isBuckle) {
            putShin(x, y, z, blockShade(v.brass, v.brassHi, v.brassDk, x, y, z), 'brass', 'strap_buckle');
          } else if (isStrap || isRim || isFrontPlate) {
            putShin(x, y, z, blockShade(v.steel, v.steelHi, v.steelDk, x, y, z), 'forged_metal', isRim ? 'collar_rim' : 'strap_band');
          } else {
            putShin(x, y, z, blockShade(v.cloth, v.clothHi, v.clothDk, x, y, z), 'fabric', 'shaft_shell');
          }
        }
      }
    }

    // Subtle forged vertical bridge at y=10..13 to guarantee single 26-connected boot per leg
    const envAnkle = shinEnvelopeAtY(12, isLeft);
    for (let y = 10; y <= 13; y += 1) {
      const bz = -2.0;
      for (let z = Math.floor(bz - 7); z <= Math.ceil(bz + 7); z += 1) {
        for (let x = Math.floor(envAnkle.cx - 7); x <= Math.ceil(envAnkle.cx + 7); x += 1) {
          const dx = x - envAnkle.cx;
          const dz = z - bz;
          const dOut = (dx / 6.3) ** 2 + (dz / 6.5) ** 2;
          const dIn = (dx / 5.3) ** 2 + (dz / 5.4) ** 2;
          if (dOut <= 1.0 && dIn >= 1.0) {
            const col = blockShade(v.steelDk, v.steel, v.sole, x, y, z);
            if (y <= 11) putFoot(x, y, z, col, 'forged_metal', 'ankle_bridge');
            else putShin(x, y, z, col, 'forged_metal', 'ankle_bridge');
          }
        }
      }
    }

    parts.push({ bone: footBone, voxels: [...footMap.values()] });
    parts.push({ bone: shinBone, voxels: [...shinMap.values()] });
  }

  return parts;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = resolvePalette(o);
  const wearableParts = buildFoundryBootVoxels(pal);

  const wearable = {
    id: BOOT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: RES,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = new VoxelCraftGrid(64, 48, 48, { voxelSizeMeters: RES, materialKeys: [...MAT_KEYS] });
  for (const part of wearableParts) {
    for (const vx of part.voxels) {
      if (lodLevel >= 1 && (vx.y & 1)) continue;
      g.set(vx.x + 32, vx.y, vx.z + 20, vx.color, vx.material);
    }
  }

  const handle = buildCraftAssetHandle(BOOT_ID, g, {
    lodLevel,
    id: BOOT_ID,
    entryId: BOOT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
