/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_eb_garment_mossstep_soft_calf_boots.js
 * Wave-9C V2 Handcrafted Paired Footwear (G-OPT1, L2): Mossstep Soft Calf Boots.
 * Balanced L/R agile slender lasts, rolled suede cuff with front leaf V-peak, waxed-cord lacing, stitched welt sole at y=0.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const MOSS_ID = 'c4_eb_garment_mossstep_soft_calf_boots';
const V_M = 0.01;
const GAP = 0.021;
const M_MATS = Object.freeze(['leather', 'fabric', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MOSS_ID,
  entryId: MOSS_ID,
  label: 'Mossstep Soft Calf Boots',
  labelZh: '苔步软鹿皮中筒靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/emerald_bough_starlight_sanctum/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mossPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(s.leather, 0x3b4e38);
  const suede = normalizeHexNumber(s.secondary, 0x627356);
  const cord = normalizeHexNumber(s.accent, 0xc8b48a);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(suede),
    accent: hexNumberToString(cord),
    metal: hexNumberToString(cord),
    leather: hexNumberToString(moss),
    v: { moss, sole: scaleLinearHex(moss, 0.52), suede, cord },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = mossPalette(o);

  const g = new VoxelCraftGrid(44, 34, 34, { voxelSizeMeters: V_M, materialKeys: M_MATS });
  const cMoss = makeScaledPaint('timber', pal.v.moss, V_M, { blendBase: 0.44 });
  const cSuede = makeScaledPaint('silk', pal.v.suede, V_M, { blendBase: 0.40 });
  const cSole = makeScaledPaint('timber', pal.v.sole, V_M, { blendBase: 0.52 });
  const cCord = makeScaledPaint('silk', pal.v.cord, V_M, { blendBase: 0.36 });

  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 0 && iy < 32 && iz >= 2 && iz < 32) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 22 + sgn * 10.4;
    // Soft flexible stitched-welt sole grounded flush at y=0
    for (let z = 6; z <= 29; z += 1) {
      const f = (z - 6) / 23;
      const halfW = f < 0.3 ? 3.5 : (f < 0.68 ? 4.0 : Math.max(1.6, 4.0 - (f - 0.68) * 7.8));
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        const welt = Math.abs(x - cx) >= halfW - 0.9;
        set(x, 0, z, welt ? cCord(x, 0, z) : cSole(x, 0, z), welt ? 2 : 1);
      }
    }

    // Agile slender vamp & waxed-cord front lacing
    for (let z = 7; z <= 29; z += 1) {
      const f = (z - 7) / 22;
      const halfW = f < 0.3 ? 3.4 : (f < 0.68 ? 3.9 : Math.max(1.5, 3.9 - (f - 0.68) * 8.0));
      const maxY = f > 0.62 ? Math.round(7.4 * (1 - ((f - 0.62) / 0.38) ** 1.45) + 1) : Math.round(11.5 - Math.max(0, f - 0.25) * 9.5);
      for (let y = 1; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
          const dx = Math.abs(x - cx);
          if (dx < halfW - 1.4 && y < maxY - 1 && z < 26) continue;
          const lace = z >= 15 && z <= 22 && y >= maxY - 1 && dx <= 1.2 && (z % 2 === 0);
          set(x, y, z, lace ? cCord(x, y, z) : cMoss(x, y, z), lace ? 2 : 1);
        }
      }
    }

    // Mid-low shaft with rolled suede cuff notched in a subtle leaf V-peak at front shin
    for (let y = 9; y <= 28; y += 1) {
      const u = (y - 9) / 19;
      const rx = 4.4 + u * 1.2;
      const rz = 4.8 + u * 1.0;
      const cz = 12.5;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.7)) ** 2 + (dz / (rz - 1.7)) ** 2 < 1.0) continue;
          const peakLift = dz > 0 ? Math.max(0, 3 - Math.abs(dx) * 0.6) : 0;
          if (y > 25 + peakLift) continue;
          const isCuff = y >= 22 + peakLift * 0.4;
          const isLace = dz > rz * 0.6 && Math.abs(dx) <= 1.0 && y < 22 && y % 3 === 0;
          set(x, y, z, isLace ? cCord(x, y, z) : (isCuff ? cSuede(x, y, z) : cMoss(x, y, z)), isLace || isCuff ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MOSS_ID, g, {
    lodLevel: lod,
    id: MOSS_ID,
    entryId: MOSS_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: M_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
