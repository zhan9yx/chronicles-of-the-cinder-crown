/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_foot_cross_strapped_calfskin_boots.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L2): Cross-Strapped Calfskin Boots.
 * Tall cognac riding boots (y=0..36) with criss-crossing diagonal X-straps, twin outer brass buckles,
 * contoured scalloped riding collar rim, and beveled heel welt.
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

const CALF_ID = 'c5_wrd_foot_cross_strapped_calfskin_boots';
const UNIT = 0.01;
const C_MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CALF_ID,
  entryId: CALF_ID,
  label: 'Cross-Strapped Calfskin Boots',
  labelZh: '交叉束带小牛皮靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 2,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ridingPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cognac = normalizeHexNumber(s.primary, 0x704125);
  const espresso = normalizeHexNumber(s.secondary, 0x382014);
  const brass = normalizeHexNumber(s.accent ?? s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(cognac),
    secondary: hexNumberToString(espresso),
    accent: hexNumberToString(brass),
    v: {
      cognac,
      cognacHi: scaleLinearHex(cognac, 1.24),
      cognacDk: scaleLinearHex(cognac, 0.76),
      espresso,
      espressoHi: scaleLinearHex(espresso, 1.22),
      espressoDk: scaleLinearHex(espresso, 0.65),
      sole: 0x221610,
      brass,
      brassHi: scaleLinearHex(brass, 1.2),
      brassDk: scaleLinearHex(brass, 0.75),
    },
  };
}

function saddleGrain(base, hi, dk, x, y, z) {
  const idx = ((x >> 1) * 5 + (y >> 1) * 19 + (z >> 1) * 3) & 7;
  if (idx === 0) return hi;
  if (idx === 3) return dk;
  if (idx === 5) return scaleLinearHex(base, 0.87);
  if (idx === 6) return scaleLinearHex(base, 1.11);
  if (idx === 2) return scaleLinearHex(base, 1.05);
  return base;
}

function buildRidingLeg(isLeft, pal) {
  const v = pal.v;
  const sgn = isLeft ? -1 : 1;
  const fx = isLeft ? -12.5 : 11.5;
  const fBone = isLeft ? 'foot.L' : 'foot.R';
  const sBone = isLeft ? 'shin.L' : 'shin.R';
  const footVoxels = new Map();
  const shinVoxels = new Map();

  const putF = (x, y, z, color, material, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    footVoxels.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: fBone, region: isLeft ? 'FOOT_L' : 'FOOT_R' });
  };
  const putS = (x, y, z, color, material, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    shinVoxels.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: sBone, region: isLeft ? 'SHIN_L' : 'SHIN_R' });
  };

  // Foot envelope lookup
  const fSpan = (y) => {
    if (y <= 3) return [5.5, -8, 17];
    if (y === 4) return [5.0, -8, 15];
    if (y === 5) return [4.5, -8, 12];
    if (y === 6) return [4.5, -8, 9];
    if (y === 7) return [4.0, -7, 7];
    if (y === 8) return [3.5, -7, 4];
    if (y === 9) return [3.5, -7, 3];
    return [3.5, -6, 2];
  };

  // Arched riding foot & rounded tapered toe box (y=0..11)
  for (let y = 0; y <= 11; y += 1) {
    const [hw, z0, z1] = fSpan(y);
    const pad = y <= 1 ? 2.4 : 2.2;
    const isHeelRow = y === 0;
    for (let z = z0 - 3; z <= z1 + 3; z += 1) {
      if (isHeelRow && z > 1 && z < 7) continue;
      const tCut = z > z1 ? Math.max(0, (z - z1) * 0.65) : 0;
      for (let x = Math.floor(fx - hw - pad); x <= Math.ceil(fx + hw + pad); x += 1) {
        const dx = Math.abs(x - fx);
        if (dx <= hw + 1.1 && z >= z0 - 1.1 && z <= z1 + 1.1) continue;
        if (dx > hw + pad - tCut || z < z0 - pad || z > z1 + pad) continue;
        if (y <= 1) {
          putF(x, y, z, saddleGrain(v.sole, v.espressoDk, v.sole, x, y, z), 'fabric', 'riding_sole');
        } else {
          const isInstepStrap = y >= 7 && y <= 9 && z >= 6 && z <= 9;
          const col = isInstepStrap
            ? saddleGrain(v.espresso, v.espressoHi, v.espressoDk, x, y, z)
            : saddleGrain(v.cognac, v.cognacHi, v.cognacDk, x, y, z);
          putF(x, y, z, col, isInstepStrap ? 'silk' : 'fabric', isInstepStrap ? 'instep_strap' : 'vamp');
        }
      }
    }
  }

  // Smooth rounded toe roof joined down to vamp sides (clears hero foot, no holes)
  for (let z = 6; z <= 20; z += 1) {
    const ry = z <= 8 ? 9 : (z <= 10 ? 8 : (z <= 14 ? 7 : (z <= 16 ? 6 : 5)));
    const span = z <= 15 ? 6.6 : (6.6 - (z - 15) * 0.9);
    const isInstep = z >= 6 && z <= 9;
    for (let x = Math.floor(fx - span - 1); x <= Math.ceil(fx + span + 1); x += 1) {
      const dx = Math.abs(x - fx);
      if (dx > span) continue;
      const topCol = isInstep
        ? saddleGrain(v.espresso, v.espressoHi, v.espressoDk, x, ry, z)
        : saddleGrain(v.cognac, v.cognacHi, v.cognacDk, x, ry, z);
      const topMat = isInstep ? 'silk' : 'fabric';
      putF(x, ry, z, topCol, topMat, isInstep ? 'instep_strap' : 'toe_cap');
      if (dx >= span - 1.05 || z >= 19) {
        for (let wy = 2; wy <= ry - 1; wy += 1) {
          putF(x, wy, z, saddleGrain(v.cognac, v.cognacHi, v.cognacDk, x, wy, z), 'fabric', 'toe_cap');
        }
      }
    }
  }

  // Shin envelope helper for tall riding shaft (y=12..36)
  const sSpan = (y) => {
    if (y <= 15) return { cx: isLeft ? -12.5 : 11.5, cz: -3.0, rx: 3.5, rz: 3.5 };
    if (y <= 20) return { cx: isLeft ? -12.5 : 11.5, cz: -3.5, rx: 3.6, rz: 3.6 };
    if (y <= 25) return { cx: isLeft ? -12.0 : 11.0, cz: -4.0, rx: 4.1, rz: 4.1 };
    if (y <= 29) return { cx: isLeft ? -12.5 : 11.5, cz: -4.0, rx: 4.6, rz: 5.0 };
    if (y <= 32) return { cx: isLeft ? -12.0 : 11.0, cz: -3.5, rx: 5.1, rz: 4.6 };
    if (y <= 35) return { cx: isLeft ? -12.0 : 11.0, cz: -3.0, rx: 5.1, rz: 5.1 };
    return { cx: isLeft ? -12.0 : 11.0, cz: -2.0, rx: 5.1, rz: 5.1 };
  };

  for (let y = 12; y <= 36; y += 1) {
    const sh = sSpan(y);
    const aPad = y === 12 ? 0.7 : 0;
    const rxIn = sh.rx + 1.25 + aPad;
    const rzIn = sh.rz + 1.25 + aPad;
    const rimFlare = y >= 33 ? 0.5 : 0;
    const rxOut = sh.rx + 2.35 + rimFlare + aPad;
    const rzOut = sh.rz + 2.35 + rimFlare + aPad;

    for (let z = Math.floor(sh.cz - rzOut - 1); z <= Math.ceil(sh.cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(sh.cx - rxOut - 1); x <= Math.ceil(sh.cx + rxOut + 1); x += 1) {
        const dx = x - sh.cx;
        const dz = z - sh.cz;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;

        // Subtle curved riding top edge (higher on outer calf, dips slightly at back)
        const collarLift = sgn * dx > 0 ? 1 : (dz < -2 ? -1 : 0);
        if (y > 35 + collarLift) continue;

        const isCollarRim = y >= 33 + collarLift;
        const diagA = y >= 15 && y <= 29 && Math.abs((y - 21) - dx * 1.15) <= 1.15;
        const diagB = y >= 15 && y <= 29 && Math.abs((y - 23) + dx * 1.15) <= 1.15;
        const isStrap = diagA || diagB;
        const isBuckle = isStrap && sgn * dx > rxIn * 0.65 && Math.abs(dz) <= 1.5 && (y === 17 || y === 18 || y === 26 || y === 27);

        if (isBuckle) {
          putS(x, y, z, saddleGrain(v.brass, v.brassHi, v.brassDk, x, y, z), 'brass', 'strap_buckle');
        } else if (isCollarRim || isStrap) {
          putS(x, y, z, saddleGrain(v.espresso, v.espressoHi, v.espressoDk, x, y, z), 'silk', isCollarRim ? 'collar_rim' : 'x_strap');
        } else {
          putS(x, y, z, saddleGrain(v.cognac, v.cognacHi, v.cognacDk, x, y, z), 'fabric', 'calf_shaft');
        }
      }
    }
  }

  // Solid ankle bridge (y=10..13)
  const az = -2.0;
  for (let y = 10; y <= 13; y += 1) {
    for (let z = -9; z <= 5; z += 1) {
      for (let x = Math.floor(fx - 7); x <= Math.ceil(fx + 7); x += 1) {
        const dO = ((x - fx) / 6.3) ** 2 + ((z - az) / 6.5) ** 2;
        const dI = ((x - fx) / 5.3) ** 2 + ((z - az) / 5.4) ** 2;
        if (dO <= 1.0 && dI >= 1.0) {
          const col = saddleGrain(v.cognac, v.cognacHi, v.cognacDk, x, y, z);
          if (y <= 11) putF(x, y, z, col, 'fabric', 'ankle_bridge');
          else putS(x, y, z, col, 'fabric', 'ankle_bridge');
        }
      }
    }
  }

  return [
    { bone: fBone, voxels: [...footVoxels.values()] },
    { bone: sBone, voxels: [...shinVoxels.values()] },
  ];
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = ridingPalette(o);
  const wearableParts = [
    ...buildRidingLeg(true, pal),
    ...buildRidingLeg(false, pal),
  ];

  const wearable = {
    id: CALF_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = new VoxelCraftGrid(64, 48, 48, { voxelSizeMeters: UNIT, materialKeys: [...C_MATS] });
  for (const part of wearableParts) {
    for (const vx of part.voxels) {
      if (lodLevel >= 1 && (vx.y & 1)) continue;
      g.set(vx.x + 32, vx.y, vx.z + 20, vx.color, vx.material);
    }
  }

  const handle = buildCraftAssetHandle(CALF_ID, g, {
    lodLevel,
    id: CALF_ID,
    entryId: CALF_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: C_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
