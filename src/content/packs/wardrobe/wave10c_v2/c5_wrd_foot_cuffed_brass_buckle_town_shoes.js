/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_foot_cuffed_brass_buckle_town_shoes.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L2): Cuffed Brass-Buckle Town Shoes.
 * Low-cut gentleman's town shoes (y=0..14) with square-rounded toe box, tall folded tongue,
 * oversized rectangular gold-brass front buckle, and cuffed ankle collar.
 * Zero three imports. Zero U+00B7. Zero emojis. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BTS_ID = 'c5_wrd_foot_cuffed_brass_buckle_town_shoes';
const U = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BTS_ID,
  entryId: BTS_ID,
  label: 'Cuffed Brass-Buckle Town Shoes',
  labelZh: '铜扣翻边城镇皮鞋',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.019,
  clearanceM: 0.019,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 2,
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function townPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const chestnut = normalizeHexNumber(s.primary, 0x56321e);
  const tan = normalizeHexNumber(s.secondary, 0x8a5838);
  const brass = normalizeHexNumber(s.accent ?? s.metal, 0xe0b64e);
  return {
    primary: hexNumberToString(chestnut),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(brass),
    c: {
      chestnut,
      chestHi: scaleLinearHex(chestnut, 1.24),
      chestDk: scaleLinearHex(chestnut, 0.72),
      sole: 0x1e130c,
      soleHi: 0x332116,
      tan,
      tanHi: scaleLinearHex(tan, 1.20),
      tanDk: scaleLinearHex(tan, 0.78),
      brass,
      brassHi: scaleLinearHex(brass, 1.22),
      brassDk: scaleLinearHex(brass, 0.74),
    },
  };
}

function polishedTone(base, hi, dk, x, y, z) {
  const n = ((x >> 1) * 7 + (y >> 1) * 3 + (z >> 1) * 11) % 7;
  if (n === 0) return hi;
  if (n === 4) return dk;
  if (n === 2) return scaleLinearHex(base, 1.08);
  return base;
}

function craftTownShoes(pal) {
  const c = pal.c;
  const parts = [];

  const envRows = [
    [5.5, -8, 16], [5.5, -8, 17], [5.5, -8, 17], [5.5, -8, 16],
    [5.0, -8, 15], [4.5, -8, 12], [4.5, -8, 9], [4.0, -7, 7],
    [3.5, -7, 4], [3.5, -7, 3], [3.5, -6, 2], [3.5, -6, 1],
  ];

  for (const isLeft of [true, false]) {
    const cx = isLeft ? -12.5 : 11.5;
    const fBone = isLeft ? 'foot.L' : 'foot.R';
    const sBone = isLeft ? 'shin.L' : 'shin.R';
    const fMap = new Map();
    const sMap = new Map();

    const setV = (map, bone, x, y, z, color, material, region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const canonRegion = bone === 'foot.L' ? 'FOOT_L' : bone === 'foot.R' ? 'FOOT_R' : bone === 'shin.L' ? 'SHIN_L' : bone === 'shin.R' ? 'SHIN_R' : region;
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonRegion });
    };

    // Low-cut town shoe body with stacked heel & square-rounded toe (y=0..11)
    for (let y = 0; y <= 11; y += 1) {
      const [hw, z0, z1] = envRows[y];
      const pad = y <= 1 ? 2.4 : 2.1;
      for (let z = z0 - 3; z <= z1 + 3; z += 1) {
        // Distinct arched waist cutaway at y=0
        if (y === 0 && z > 0 && z < 6) continue;
        // Square-rounded gentleman toe shape (minimal taper)
        const sqTaper = z > z1 + 1 ? 0.6 : 0;
        for (let x = Math.floor(cx - hw - pad); x <= Math.ceil(cx + hw + pad); x += 1) {
          const dx = Math.abs(x - cx);
          if (dx <= hw + 1.05 && z >= z0 - 1.05 && z <= z1 + 1.05) continue;
          if (dx > hw + pad - sqTaper || z < z0 - pad || z > z1 + pad) continue;

          if (y <= 1) {
            setV(fMap, fBone, x, y, z, polishedTone(c.sole, c.soleHi, c.sole, x, y, z), 'fabric', 'town_sole');
          } else {
            // Prominent rectangular front brass buckle centered on vamp instep
            const isBuckleFrame = y >= 6 && y <= 9 && z >= 6 && z <= 12 && Math.abs(dx) <= 2.4 && (y === 6 || y === 9 || Math.abs(dx) >= 1.6);
            const isBucklePin = y >= 7 && y <= 8 && z >= 7 && z <= 11 && Math.abs(dx) <= 0.6;
            const isCuff = y >= 9 && z <= -5;
            if (isBuckleFrame || isBucklePin) {
              setV(fMap, fBone, x, y, z, polishedTone(c.brass, c.brassHi, c.brassDk, x, y, z), 'brass', 'front_buckle');
            } else if (isCuff) {
              setV(fMap, fBone, x, y, z, polishedTone(c.tan, c.tanHi, c.tanDk, x, y, z), 'silk', 'ankle_cuff');
            } else {
              setV(fMap, fBone, x, y, z, polishedTone(c.chestnut, c.chestHi, c.chestDk, x, y, z), 'fabric', 'shoe_body');
            }
          }
        }
      }
    }

    // Square-rounded toe cap roof
    for (let z = 12; z <= 19; z += 1) {
      const ry = z <= 15 ? 6 : (z <= 17 ? 5 : 4);
      for (let x = Math.floor(cx - 5.2); x <= Math.ceil(cx + 5.2); x += 1) {
        if (Math.abs(x - cx) > (z >= 18 ? 4.4 : 5.4)) continue;
        setV(fMap, fBone, x, ry, z, polishedTone(c.chestnut, c.chestHi, c.chestDk, x, ry, z), 'fabric', 'toe_roof');
      }
    }

    // Folded leather-look ankle cuff collar & raised front tongue (y=12..14)
    for (let y = 12; y <= 14; y += 1) {
      const cz = -2.5;
      const rxOut = y === 14 ? 5.9 : 5.5;
      const rzOut = y === 14 ? 6.2 : 5.8;
      const rxIn = 4.4;
      const rzIn = 4.7;
      for (let z = -9; z <= 4; z += 1) {
        for (let x = Math.floor(cx - 6); x <= Math.ceil(cx + 6); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
          if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;
          const isTongue = dz > 3.2 && Math.abs(dx) <= 2.4;
          const isTopBrass = y === 12 && dz > 3.8 && Math.abs(dx) <= 1.8;
          if (isTopBrass) {
            setV(sMap, sBone, x, y, z, polishedTone(c.brass, c.brassHi, c.brassDk, x, y, z), 'brass', 'buckle_crest');
          } else {
            const col = (y >= 13 || isTongue)
              ? polishedTone(c.tan, c.tanHi, c.tanDk, x, y, z)
              : polishedTone(c.chestnut, c.chestHi, c.chestDk, x, y, z);
            setV(sMap, sBone, x, y, z, col, y >= 13 || isTongue ? 'silk' : 'fabric', isTongue ? 'folded_tongue' : 'collar_cuff');
          }
        }
      }
    }

    // Subtle ankle collar join (y=10..12) for guaranteed 26-connectivity
    for (let y = 10; y <= 12; y += 1) {
      for (let z = -9; z <= 5; z += 1) {
        for (let x = Math.floor(cx - 7); x <= Math.ceil(cx + 7); x += 1) {
          const dx = x - cx;
          const dz = z - (-2.0);
          const dOut = (dx / 6.3) ** 2 + (dz / 6.5) ** 2;
          const dIn = (dx / 5.3) ** 2 + (dz / 5.4) ** 2;
          if (dOut <= 1.0 && dIn >= 1.0) {
            const col = polishedTone(c.chestnut, c.chestHi, c.chestDk, x, y, z);
            if (y <= 11) setV(fMap, fBone, x, y, z, col, 'fabric', 'collar_join');
            else setV(sMap, sBone, x, y, z, col, 'fabric', 'collar_join');
          }
        }
      }
    }

    parts.push({ bone: fBone, voxels: [...fMap.values()] });
    parts.push({ bone: sBone, voxels: [...sMap.values()] });
  }
  return parts;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = townPalette(o);
  const wearableParts = craftTownShoes(pal);

  const wearable = {
    id: BTS_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: U,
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
  const g = new VoxelCraftGrid(64, 48, 48, { voxelSizeMeters: U, materialKeys: [...MATS] });
  for (const part of wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      g.set(v.x + 32, v.y, v.z + 20, v.color, v.material);
    }
  }

  const handle = buildCraftAssetHandle(BTS_ID, g, {
    lodLevel,
    id: BTS_ID,
    entryId: BTS_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: 0.019,
    clearanceM: 0.019,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
