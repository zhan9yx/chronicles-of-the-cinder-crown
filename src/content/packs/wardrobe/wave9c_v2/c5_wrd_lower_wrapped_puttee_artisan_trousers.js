/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_lower_wrapped_puttee_artisan_trousers.js
 * Hero Wearable v3 Lower Outfit (outer_bottom, L2): Wrapped Puttee Artisan Trousers.
 * Rugged full-length linen work trousers with buttoned waist fly, side tool loops,
 * double-reinforced front knee patches, and helical diagonal cloth puttee wraps.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const PUTTEE_ID = 'c5_wrd_lower_wrapped_puttee_artisan_trousers';
const UNIT_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PUTTEE_ID,
  entryId: PUTTEE_ID,
  label: 'Wrapped Puttee Artisan Trousers',
  labelZh: '绑腿工匠粗布长裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makePutteeSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  return {
    primary: hexNumberToString(normalizeHexNumber(s.primary, 0x5d5345)),
    secondary: hexNumberToString(normalizeHexNumber(s.secondary, 0x99896e)),
    accent: hexNumberToString(normalizeHexNumber(s.metal, 0xc99c42)),
    linen: [0x5d5345, 0x52493d, 0x685e4e, 0x473f34],
    wrapLight: [0xa39377, 0x96866b, 0xb0a084],
    wrapDark: [0x72644e, 0x665945, 0x7e6f57],
    canvasPatch: [0x453427, 0x3a2b20, 0x513e2f],
    brass: [0xc99c42, 0xdeb156, 0xa88032],
  };
}

function quantColor(swatches, x, y, z) {
  const h = ((x >> 1) * 29 + (y >> 1) * 43 + (z >> 1) * 17) & 0xff;
  return swatches[h % swatches.length];
}

function shinAxis(y, isLeft) {
  if (y >= 45) {
    const u = Math.min(1, (y - 45) / 43);
    return {
      cx: isLeft ? (-11.5 + u * 2.5) : (10.5 - u * 2.5),
      cz: 1.0 - u * 1.9,
      rx: 6.0 + u * 3.1,
      rz: 6.4 + u * 3.7,
    };
  }
  if (y >= 28) {
    const u = (y - 28) / 17;
    return {
      cx: isLeft ? (-12.5 + u * 1.0) : (11.5 - u * 1.0),
      cz: -4.0 + u * 5.0,
      rx: 5.5 + u * 0.4,
      rz: 5.9 + u * 0.2,
    };
  }
  const u = (y - 16) / 12;
  return {
    cx: isLeft ? (-12.0 - u * 0.5) : (11.0 + u * 0.5),
    cz: -3.2 - u * 0.8,
    rx: 4.5 + u * 1.0,
    rz: 4.6 + u * 1.2,
  };
}

function squircle(dx, dz, rx, rz) {
  return (Math.abs(dx) / Math.max(0.5, rx)) ** 3 + (Math.abs(dz) / Math.max(0.5, rz)) ** 3;
}

function sculptArtisanTrousers(pal) {
  const cells = new Map();
  const stamp = (x, y, z, color, material, bone, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : 'SHIN_R';
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonRegion });
  };

  // High rugged workwear waistband (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const rxIn = 20.5;
    const rzIn = 13.8;
    const rxOut = rxIn + 2.2;
    const rzOut = rzIn + 2.2;
    const cx = -0.5;
    const cz = -1.0;
    for (let z = -16; z <= 15; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (squircle(dx, dz, rxOut, rzOut) > 1.0 || squircle(dx, dz, rxIn, rzIn) < 1.0) continue;

        const onFly = dz > rzIn && Math.abs(dx) <= 1.5 && y >= 89 && y <= 97;
        const onButton = onFly && (y === 91 || y === 95);
        const onToolLoop = y >= 92 && y <= 96 && Math.abs(dx) > 17.5 && Math.abs(dz) <= 2.2;
        const onRim = y === 98;

        if (onButton) {
          stamp(x, y, z, quantColor(pal.brass, x, y, z), 'brass', 'pelvis', 'hip');
        } else if (onToolLoop || onRim) {
          stamp(x, y, z, quantColor(pal.canvasPatch, x, y, z), 'timber', 'pelvis', 'hip');
        } else {
          stamp(x, y, z, quantColor(pal.linen, x, y, z), 'fabric', 'pelvis', 'hip');
        }
      }
    }
  }

  // Full-length left & right legs (y=16..89) with knee patches and helical puttee wraps
  for (const isLeft of [true, false]) {
    const sgn = isLeft ? -1 : 1;
    const thighBone = isLeft ? 'thigh.L' : 'thigh.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';
    const thighReg = isLeft ? 'thigh_l' : 'thigh_r';
    const shinReg = isLeft ? 'shin_l' : 'shin_r';

    for (let y = 16; y <= 89; y += 1) {
      const axis = shinAxis(y, isLeft);
      const isPutteeZone = y <= 36;
      const isKneePatch = y >= 39 && y <= 51;
      const isPocketZone = y >= 76 && y <= 86;

      const rxIn = axis.rx + 1.5;
      const rzIn = axis.rz + 1.7;
      const baseRxOut = rxIn + 2.0;
      const baseRzOut = rzIn + 2.0;

      const xMin = Math.floor(axis.cx - baseRxOut - 2);
      const xMax = Math.ceil(axis.cx + baseRxOut + 2);
      const zMin = Math.floor(axis.cz - baseRzOut - 2);
      const zMax = Math.ceil(axis.cz + baseRzOut + 2);

      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          if (y <= 88) {
            if (isLeft && x > -1) continue;
            if (!isLeft && x < 0) continue;
          }
          const dx = x - axis.cx;
          const dz = z - axis.cz;
          const putteeRidge = isPutteeZone ? (((y + Math.floor(Math.atan2(dz, dx) * 1.9)) & 3) === 0 ? 0.8 : 0.0) : 0;
          const kneeBump = (isKneePatch && dz > 3.0 && Math.abs(dx) <= 4.0) ? 0.9 : 0;
          const rxUse = baseRxOut + putteeRidge;
          const rzUse = baseRzOut + putteeRidge + kneeBump;

          if (squircle(dx, dz, rxUse, rzUse) > 1.0) continue;
          if (squircle(dx, dz, rxIn, rzIn) < 1.0) continue;
          if (y >= 88 && squircle(x + 0.5, z + 1.0, 20.7, 14.0) < 1.0) continue;

          const bone = y >= 89 ? 'pelvis' : (y >= 45 ? thighBone : shinBone);
          const reg = y >= 89 ? 'hip' : (y >= 45 ? thighReg : shinReg);

          if (isPutteeZone) {
            const band = (y + Math.floor(Math.atan2(dz, dx) * 1.9)) & 3;
            const useDark = band === 0 || band === 3;
            const col = quantColor(useDark ? pal.wrapDark : pal.wrapLight, x, y, z);
            stamp(x, y, z, col, 'fabric', bone, reg);
          } else if (isKneePatch && dz > rzIn * 0.6 && Math.abs(dx) <= 4.1) {
            const isRivet = (y === 40 || y === 50) && Math.abs(Math.abs(dx) - 3) <= 0.6;
            stamp(
              x, y, z,
              quantColor(isRivet ? pal.brass : pal.canvasPatch, x, y, z),
              isRivet ? 'brass' : 'timber',
              bone,
              reg,
            );
          } else if (isPocketZone && sgn * dx > rxIn * 0.68 && Math.abs(dz) <= 3.6) {
            const pocketRivet = y === 85 && Math.abs(dz) >= 2.2;
            stamp(
              x, y, z,
              quantColor(pocketRivet ? pal.brass : pal.canvasPatch, x, y, z),
              pocketRivet ? 'brass' : 'timber',
              bone,
              reg,
            );
          } else {
            stamp(x, y, z, quantColor(pal.linen, x, y, z), 'fabric', bone, reg);
          }
        }
      }
    }
  }

  return [...cells.values()];
}

function packParts(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  const parts = [];
  for (const [bone, list] of buckets.entries()) {
    parts.push({ bone, voxels: list });
  }
  return parts;
}

function rasterizeGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid((hiX - loX) + 5, (hiY - loY) + 5, (hiZ - loZ) + 5, {
    voxelSizeMeters: UNIT_M,
    materialKeys: MAT_LIST,
  });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = MAT_LIST.indexOf(v.material) + 1;
    g.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = makePutteeSwatches(opts);
  const voxels = sculptArtisanTrousers(pal);
  const wearable = {
    id: PUTTEE_ID,
    name: 'Wrapped Puttee Artisan Trousers',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: packParts(voxels),
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (opts.lodLevel >= 1 || opts.lod === 1) ? 1 : 0;
  const grid = rasterizeGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(PUTTEE_ID, grid, {
    lodLevel,
    id: PUTTEE_ID,
    entryId: PUTTEE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
