/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_foot_cuffed_brass_buckle_town_shoes.js
 * Wave-10C V2 Handcrafted Paired Footwear (G-OPT1, L2): Cuffed Brass-Buckle Town Shoes.
 * Low-cut gentleman's town shoes with stacked heels, square-rounded toes, folded ankle cuffs & front brass buckles.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BTS_ID = 'c5_wrd_foot_cuffed_brass_buckle_town_shoes';
const U = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BTS_ID,
  entryId: BTS_ID,
  label: 'Cuffed Brass-Buckle Town Shoes',
  labelZh: '铜扣翻边城镇皮鞋',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function townColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x4f301e);
  const cuff = normalizeHexNumber(s.secondary, 0x734932);
  const brass = normalizeHexNumber(s.metal, 0xe0b64e);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(cuff),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    c: { hide, sole: scaleLinearHex(hide, 0.42), cuff, brass },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = townColors(opts);
  const g = new VoxelCraftGrid(44, 20, 34, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.c.hide, U, { blendBase: 0.40 });
  const cSole = makeScaledPaint('timber', pal.c.sole, U, { blendBase: 0.50 });
  const cCuff = makeScaledPaint('silk', pal.c.cuff, U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, U, { blendBase: 0.22 });

  for (const s of [-1, 1]) {
    const cx = 22 + s * 10.2;
    // Stacked town heel & arched sole (y=0..2)
    for (let z = 5; z <= 29; z += 1) {
      const f = (z - 5) / 24;
      const hw = f < 0.26 ? 3.4 : f < 0.48 ? 2.7 : f < 0.78 ? 3.8 : Math.max(2.2, 3.8 - (f - 0.78) * 6.5);
      const inArch = f > 0.28 && f < 0.45;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        if (!inArch) g.set(x, 0, z, cSole(x, 0, z), 1);
        g.set(x, 1, z, cSole(x, 1, z), 1);
      }
    }
    // Low-cut buckled shoe body (y=1..12)
    for (let z = 5; z <= 29; z += 1) {
      const f = (z - 5) / 24;
      const hw = f < 0.26 ? 3.3 : f < 0.48 ? 2.7 : f < 0.78 ? 3.7 : Math.max(2.1, 3.7 - (f - 0.78) * 6.5);
      const maxY = f > 0.56 ? Math.round(7.2 * (1 - ((f - 0.56) / 0.44) ** 1.35) + 2) : (f < 0.30 ? 11 : 10);
      for (let y = 1; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
          if (Math.abs(x - cx) < hw - 1.4 && y < maxY - 1 && z < 26) continue;
          const isTongue = f >= 0.42 && f <= 0.58 && y >= maxY - 1;
          const isBuckle = f >= 0.50 && f <= 0.58 && y >= 7 && y <= 9 && Math.abs(x - cx) <= 1.8;
          const isCuff = f < 0.42 && y >= maxY - 1;
          g.set(x, y, z, isBuckle ? cBrass(x, y, z) : (isCuff || isTongue ? cCuff(x, y, z) : cHide(x, y, z)), isBuckle ? 2 : isCuff ? 3 : 1);
        }
      }
    }
    // Hollow open ankle collar rim (y=10..13)
    for (let y = 10; y <= 14; y += 1) {
      const cz = 10.5;
      const rx = 4.2;
      const rz = 4.8;
      for (let z = 5; z <= 16; z += 1) {
        for (let x = Math.floor(cx - 5); x <= Math.ceil(cx + 5); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.5)) ** 2 + (dz / (rz - 1.5)) ** 2 < 1.0) continue;
          const isBuckleTop = y === 12 && dz > 3 && Math.abs(dx) <= 1.5;
          g.set(x, y, z, isBuckleTop ? cBrass(x, y, z) : (y >= 13 ? cCuff(x, y, z) : cHide(x, y, z)), isBuckleTop ? 2 : y >= 13 ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BTS_ID, g, {
    lodLevel: lod,
    id: BTS_ID,
    entryId: BTS_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
