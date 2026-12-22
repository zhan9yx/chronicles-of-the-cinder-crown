/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_shoe_ironthorn_fur_cuffed_snowboots.js
 * Wave-10C V2 Handcrafted Paired Footwear (G-OPT1, L3): Ironthorn Fur-Cuffed Snowboots.
 * Thick lugged tread soles, iron toe caps, plush wolf-fur cuffed mid-calf shafts, grounded flush at y=0 (2 balanced components).
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SNB_ID = 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots';
const V = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['leather', 'fur', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SNB_ID,
  entryId: SNB_ID,
  label: 'Ironthorn Fur-Cuffed Snowboots',
  labelZh: '铁荆毛领雪地厚靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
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
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function snowPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x3b2c26);
  const fur = normalizeHexNumber(s.secondary, 0xcac3b6);
  const iron = normalizeHexNumber(s.metal, 0x5c636d);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(fur),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    raw: { hide, sole: scaleLinearHex(hide, 0.45), fur, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = snowPalette(o);
  const g = new VoxelCraftGrid(50, 40, 38, { voxelSizeMeters: V, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.raw.hide, V, { blendBase: 0.42 });
  const cSole = makeScaledPaint('timber', pal.raw.sole, V, { blendBase: 0.50 });
  const cFur = makeScaledPaint('fur', pal.raw.fur, V, { blendBase: 0.38 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, V, { blendBase: 0.25 });

  for (const sgn of [-1, 1]) {
    const cx = 25 + sgn * 12.0;
    // Heavy lugged snow sole grounded at y=0..2 with subtle waist
    for (let z = 6; z <= 31; z += 1) {
      const f = (z - 6) / 25;
      const hw = f < 0.28 ? 4.4 : f < 0.50 ? 3.8 : f < 0.78 ? 4.9 : Math.max(2.1, 4.9 - (f - 0.78) * 11.0);
      const tread = z % 3 === 0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        if (tread || f < 0.26 || f > 0.74) g.set(x, 0, z, cSole(x, 0, z), 1);
        g.set(x, 1, z, cSole(x, 1, z), 1);
        g.set(x, 2, z, cSole(x, 2, z), 1);
      }
    }
    // Rounded insulated leather vamp with forged iron toe-plate
    for (let z = 7; z <= 31; z += 1) {
      const f = (z - 7) / 24;
      const hw = f < 0.28 ? 4.2 : f < 0.50 ? 3.6 : f < 0.78 ? 4.6 : Math.max(1.8, 4.6 - (f - 0.78) * 10.5);
      const maxY = f > 0.62 ? Math.round(9.5 * (1 - ((f - 0.62) / 0.38) ** 1.3) + 3) : 13;
      const isToeCap = f > 0.78;
      for (let y = 2; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
          // Keep the rear heel counter fully solid and watertight from z=7..10; only hollow the footwell interior
          if (Math.abs(x - cx) < hw - 1.7 && y < maxY - 1 && z > 10 && z < 28) continue;
          const isHeelCap = z <= 9 && y <= 8 && (Math.abs(x - cx) >= hw - 1.2 || y <= 5 || z <= 7);
          const col = isToeCap ? cIron(x, y, z) : isHeelCap ? cSole(x, y, z) : cHide(x, y, z);
          const mat = isToeCap ? 3 : 1;
          g.set(x, y, z, col, mat);
        }
      }
    }
    // Mid-calf leather shaft topped with thick rounded wolf-fur cuff (y=11..35)
    for (let y = 11; y <= 35; y += 1) {
      const isCuff = y >= 27;
      const bulge = isCuff ? Math.sin(((y - 27) / 8) * Math.PI) * 1.8 : 0;
      const rx = (isCuff ? 6.8 : 5.2) + bulge;
      const rz = (isCuff ? 7.2 : 5.6) + bulge;
      const cz = 13.5;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2 < 1.0) continue;
          const isBuckle = y >= 22 && y <= 24 && sgn * dx > rx * 0.5 && Math.abs(dz) <= 1.5;
          g.set(x, y, z, isCuff ? cFur(x, y, z) : isBuckle ? cIron(x, y, z) : cHide(x, y, z), isCuff ? 2 : isBuckle ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SNB_ID, g, {
    lodLevel: lod,
    id: SNB_ID,
    entryId: SNB_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
