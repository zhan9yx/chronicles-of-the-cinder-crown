/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_eb_garment_mossstep_soft_calf_boots.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L2): Mossstep Soft Calf Boots.
 * Agile woodland boots with tapered stitched-welt sole, waxed-cord front lacing,
 * brass eyelets, and soft fur-lined cuff notched into a signature front leaf V-peak.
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

const MOSS_ID = 'c4_eb_garment_mossstep_soft_calf_boots';
const V_M = 0.01;
const MATS = Object.freeze(['fabric', 'fur', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MOSS_ID,
  entryId: MOSS_ID,
  label: 'Mossstep Soft Calf Boots',
  labelZh: '苔步软鹿皮中筒靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.018,
  clearanceM: 0.018,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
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
  sourceRefPath: 'src/content/packs/cultures/emerald_bough_starlight_sanctum/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mossColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x3b4e38);
  const sage = normalizeHexNumber(s.secondary, 0x6f825e);
  const cord = normalizeHexNumber(s.accent, 0xcab486);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(cord),
    c: {
      moss,
      mossHi: scaleLinearHex(moss, 1.24),
      mossDk: scaleLinearHex(moss, 0.72),
      barkSole: 0x2b241d,
      barkLt: 0x3e3327,
      sage,
      sageHi: scaleLinearHex(sage, 1.18),
      sageDk: scaleLinearHex(sage, 0.80),
      cord,
      cordDk: scaleLinearHex(cord, 0.78),
      brass: 0xbda158,
      brassHi: 0xd8be72,
    },
  };
}

function woodlandTone(base, hi, dk, x, y, z) {
  const h = (((x >> 1) * 11) ^ ((y >> 1) * 5) ^ ((z >> 1) * 17)) & 7;
  if (h === 1) return hi;
  if (h === 4) return dk;
  if (h === 7) return scaleLinearHex(base, 0.89);
  return base;
}

function sculptWoodlandPair(pal) {
  const c = pal.c;
  const out = [];

  const bodyFoot = [
    { x0: -5.5, x1: 5.5, z0: -8, z1: 16 },
    { x0: -5.5, x1: 5.5, z0: -8, z1: 17 },
    { x0: -5.5, x1: 5.5, z0: -8, z1: 17 },
    { x0: -5.5, x1: 5.5, z0: -8, z1: 16 },
    { x0: -5.0, x1: 5.0, z0: -8, z1: 15 },
    { x0: -4.5, x1: 4.5, z0: -8, z1: 12 },
    { x0: -4.5, x1: 4.5, z0: -8, z1: 9 },
    { x0: -4.0, x1: 4.0, z0: -7, z1: 7 },
    { x0: -3.5, x1: 3.5, z0: -7, z1: 4 },
    { x0: -3.5, x1: 3.5, z0: -7, z1: 3 },
    { x0: -3.5, x1: 3.5, z0: -6, z1: 2 },
    { x0: -3.5, x1: 3.5, z0: -6, z1: 1 },
  ];

  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const fx = isLeft ? -12.5 : 11.5;
    const fMap = new Map();
    const sMap = new Map();

    const addV = (map, bone, x, y, z, col, mat, reg) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const canonicalRegion = bone === 'foot.L' ? 'FOOT_L'
        : bone === 'foot.R' ? 'FOOT_R'
        : bone === 'shin.L' ? 'SHIN_L'
        : bone === 'shin.R' ? 'SHIN_R'
        : reg;
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: col, material: mat, bone, region: canonicalRegion });
    };

    // Slender foot shell & stitched welt sole (y=0..11)
    for (let y = 0; y <= 11; y += 1) {
      const bf = bodyFoot[y];
      const padX = y === 0 ? 2.4 : 2.1;
      const padZ = y === 0 ? 2.6 : (y <= 5 ? 2.7 : 2.2);
      const clearPad = 1.05;
      for (let z = Math.floor(bf.z0 - padZ); z <= Math.ceil(bf.z1 + padZ); z += 1) {
        const taper = z > bf.z1 ? Math.max(0, (z - bf.z1) * 0.55) : 0;
        for (let x = Math.floor(fx + bf.x0 - padX); x <= Math.ceil(fx + bf.x1 + padX); x += 1) {
          const dx = x - fx;
          if (dx >= bf.x0 - clearPad && dx <= bf.x1 + clearPad && z >= bf.z0 - clearPad && z <= bf.z1 + clearPad) continue;
          if (z > bf.z1 && Math.abs(dx) > bf.x1 + padX - taper) continue;
          if (z < bf.z0 && Math.abs(dx) > bf.x1 + padX - 0.5) continue;

          if (y === 0) {
            const welt = (Math.abs(dx) > bf.x1 + 1.4 || z > bf.z1 + 1.3) && ((x + z) & 1) === 0;
            addV(fMap, `foot.${side}`, x, y, z, welt ? c.cordDk : woodlandTone(c.barkSole, c.barkLt, c.barkSole, x, y, z), welt ? 'brass' : 'fabric', welt ? 'welt_stitch' : 'sole');
          } else if (y === 1) {
            const stitch = z > 1 && z < 16 && ((z & 1) === 0) && Math.abs(dx) > bf.x1 + 1.2;
            addV(fMap, `foot.${side}`, x, y, z, stitch ? c.cord : woodlandTone(c.barkLt, c.mossDk, c.barkSole, x, y, z), stitch ? 'brass' : 'fabric', 'midsole');
          } else {
            const isLace = z > bf.z1 + 0.8 && Math.abs(dx) <= 1.2 && y >= 5 && y <= 10 && (y % 2 === 0);
            const isEye = z > bf.z1 + 0.8 && Math.abs(Math.abs(dx) - 2.0) <= 0.7 && y >= 6 && y <= 10 && (y % 2 === 0);
            if (isLace) addV(fMap, `foot.${side}`, x, y, z, c.cord, 'fur', 'cord_lace');
            else if (isEye) addV(fMap, `foot.${side}`, x, y, z, c.brass, 'brass', 'eyelet');
            else addV(fMap, `foot.${side}`, x, y, z, woodlandTone(c.moss, c.mossHi, c.mossDk, x, y, z), 'fabric', 'vamp');
          }
        }
      }
    }

    // Close front toe dome cleanly over the tip
    for (let z = 12; z <= 18; z += 1) {
      const domeY = z <= 14 ? 6 : (z <= 16 ? 5 : 4);
      for (let x = Math.floor(fx - 4.2); x <= Math.ceil(fx + 4.2); x += 1) {
        if (Math.abs(x - fx) > 4.6 - Math.max(0, z - 15) * 0.9) continue;
        addV(fMap, `foot.${side}`, x, domeY, z, woodlandTone(c.moss, c.mossHi, c.mossDk, x, domeY, z), 'fabric', 'toe_dome');
      }
    }

    // Mid-low slender calf shaft (y=12..30) with front leaf V-peak fur/suede cuff & cord lacing
    for (let y = 12; y <= 31; y += 1) {
      const cz = y <= 15 ? -3.0 : (y <= 20 ? -3.5 : (y <= 25 ? -4.0 : -4.2));
      const sx = isLeft ? (y >= 21 ? -12.0 : -12.5) : (y >= 21 ? 11.0 : 11.5);
      const bRx = y <= 15 ? 3.5 : (y <= 20 ? 3.6 : (y <= 25 ? 4.1 : 4.6));
      const bRz = y <= 15 ? 3.5 : (y <= 20 ? 3.6 : (y <= 25 ? 4.1 : 4.8));
      const aPad = y === 12 ? 0.7 : 0;
      const rxIn = bRx + 1.25 + aPad;
      const rzIn = bRz + 1.25 + aPad;
      const flare = y >= 23 ? 0.55 : 0;
      const rxOut = bRx + 2.35 + flare + aPad;
      const rzOut = bRz + 2.35 + flare + aPad;

      for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(sx - rxOut - 1); x <= Math.ceil(sx + rxOut + 1); x += 1) {
          const dx = x - sx;
          const dz = z - cz;
          if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
          if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;

          // Leaf V-peak rises cleanly at the front shin
          const peak = dz > 0 ? Math.max(0, 4.0 - Math.abs(dx) * 0.85) : 0;
          if (y > 26 + peak) continue;

          const isCuff = y >= 23 + peak * 0.3;
          const isFrontLace = dz > rzIn * 0.72 && Math.abs(dx) <= 1.2 && y <= 21 && (y % 2 === 1);
          const isEyelet = dz > rzIn * 0.65 && Math.abs(Math.abs(dx) - 2.0) <= 0.7 && y <= 21 && (y % 2 === 1);

          if (isEyelet) {
            addV(sMap, `shin.${side}`, x, y, z, woodlandTone(c.brass, c.brassHi, c.cordDk, x, y, z), 'brass', 'eyelet');
          } else if (isFrontLace) {
            addV(sMap, `shin.${side}`, x, y, z, c.cord, 'fur', 'cord_lace');
          } else if (isCuff) {
            addV(sMap, `shin.${side}`, x, y, z, woodlandTone(c.sage, c.sageHi, c.sageDk, x, y, z), 'fur', 'leaf_cuff');
          } else {
            addV(sMap, `shin.${side}`, x, y, z, woodlandTone(c.moss, c.mossHi, c.mossDk, x, y, z), 'fabric', 'calf_shaft');
          }
        }
      }
    }

    // Continuous ankle collar overlap (y=10..13)
    const acx = isLeft ? -12.5 : 11.5;
    const acz = -2.0;
    for (let y = 10; y <= 13; y += 1) {
      for (let z = -9; z <= 5; z += 1) {
        for (let x = Math.floor(acx - 7); x <= Math.ceil(acx + 7); x += 1) {
          const d2 = ((x - acx) / 6.3) ** 2 + ((z - acz) / 6.5) ** 2;
          const di = ((x - acx) / 5.3) ** 2 + ((z - acz) / 5.4) ** 2;
          if (d2 <= 1.0 && di >= 1.0) {
            const col = woodlandTone(c.moss, c.mossHi, c.mossDk, x, y, z);
            if (y <= 11) addV(fMap, `foot.${side}`, x, y, z, col, 'fabric', 'ankle_join');
            else addV(sMap, `shin.${side}`, x, y, z, col, 'fabric', 'ankle_join');
          }
        }
      }
    }

    out.push({ bone: `foot.${side}`, voxels: [...fMap.values()] });
    out.push({ bone: `shin.${side}`, voxels: [...sMap.values()] });
  }
  return out;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = mossColors(o);
  const wearableParts = sculptWoodlandPair(pal);

  const wearable = {
    id: MOSS_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: V_M,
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
  const g = new VoxelCraftGrid(64, 48, 48, { voxelSizeMeters: V_M, materialKeys: [...MATS] });
  for (const part of wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      g.set(v.x + 32, v.y, v.z + 20, v.color, v.material);
    }
  }

  const handle = buildCraftAssetHandle(MOSS_ID, g, {
    lodLevel,
    id: MOSS_ID,
    entryId: MOSS_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: 0.018,
    clearanceM: 0.018,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
