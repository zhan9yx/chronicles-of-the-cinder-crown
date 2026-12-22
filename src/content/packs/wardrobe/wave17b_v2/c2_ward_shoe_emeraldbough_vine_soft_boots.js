/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_shoe_emeraldbough_vine_soft_boots.js
 * Wave-17B V2 Handcrafted Footwear (G-OPT1, L2): Emeraldbough Vine-Laced Ranger Boots.
 * Tall knee-high botanical moss-suede boots wrapped with helical bark vine straps
 * and upward-swept emerald leaf plumes along the rear-outer calf collar.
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

const ID = 'c2_ward_shoe_emeraldbough_vine_soft_boots';
const V = 0.01;
const OFF = 0.023;
const MATS = ['wood', 'silk', 'leather'];

const SPEC = {
  schemaVersion: 2,
  id: ID,
  entryId: ID,
  label: 'Emeraldbough Vine-Laced Ranger Boots',
  labelZh: '翠枝藤系林间长靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: ['foot.L', 'foot.R'],
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: ['*'],
  requiredBones: ['foot.L', 'foot.R'],
  requiredSockets: [],
  coverageMask: [],
  preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
  declaredOpenings: ['ankle_opening'],
  paletteSlots: ['primary', 'secondary', 'accent', 'metal', 'leather'],
  expectedConnectedComponents: 2,
  clothParts: [],
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
};

export const ASSET_ENTRY = Object.freeze(SPEC);
export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const Z_SPAN = [
  [7, 3.3, 10],
  [10, 3.6, 10],
  [14, 3.9, 10],
  [19, 3.8, 8],
  [23, 3.2, 6],
  [27, 2.1, 4],
  [29, 1.4, 3],
];

const lerpRow = (zVal) => {
  const seg = Z_SPAN.findIndex((row, idx) => idx < Z_SPAN.length - 1 && zVal >= row[0] && zVal <= Z_SPAN[idx + 1][0]);
  if (seg < 0) return { half: 1.4, ceil: 3 };
  const [z0, w0, h0] = Z_SPAN[seg];
  const [z1, w1, h1] = Z_SPAN[seg + 1];
  const frac = (zVal - z0) / (z1 - z0);
  return { half: w0 + (w1 - w0) * frac, ceil: Math.round(h0 + (h1 - h0) * frac) };
};

export function build(cfg = {}) {
  const src = cfg && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const moss = normalizeHexNumber(src.primary, 0x2f6b47);
  const bark = normalizeHexNumber(src.secondary, 0x6b4728);
  const leaf = normalizeHexNumber(src.accent, 0x56c26f);
  const sole = normalizeHexNumber(src.leather, 0x3b2615);
  const dyePalette = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(bark),
    accent: hexNumberToString(leaf),
    metal: hexNumberToString(scaleLinearHex(leaf, 0.72)),
    leather: hexNumberToString(sole),
  };

  const vox = new VoxelCraftGrid(44, 44, 34, { voxelSizeMeters: V, materialKeys: MATS });
  const paints = {
    moss: makeScaledPaint('silk', moss, V, { blendBase: 0.44 }),
    bark: makeScaledPaint('timber', bark, V, { blendBase: 0.42 }),
    sole: makeScaledPaint('timber', sole, V, { blendBase: 0.50 }),
    leaf: makeScaledPaint('silk', leaf, V, { blendBase: 0.34 }),
  };

  [-1, 1].forEach((dir) => {
    const midX = 22 + dir * 10;
    // Sole + toe box
    for (let z = 7; z <= 29; z += 1) {
      const { half, ceil } = lerpRow(z);
      const lo = Math.floor(midX - half);
      const hi = Math.ceil(midX + half);
      for (let x = lo; x <= hi; x += 1) {
        vox.set(x, 0, z, paints.sole(x, 0, z), 3);
        vox.set(x, 1, z, paints.sole(x, 1, z), 3);
        for (let y = 2; y <= ceil; y += 1) {
          if (x > lo && x < hi && y < ceil - 1 && z > 8 && z < 28) continue;
          const cord = z >= 14 && z <= 22 && x === midX && y === ceil;
          vox.set(x, y, z, cord ? paints.bark(x, y, z) : paints.moss(x, y, z), cord ? 1 : 2);
        }
      }
    }
    // Tall calf shaft with helical vine banding
    for (let h = 9; h <= 40; h += 1) {
      const ratio = (h - 9) / 31;
      const rx = 4.2 + ratio * 0.9;
      const rz = 4.5 + ratio * 0.8;
      for (let k = 0; k < 90; k += 1) {
        const theta = (k / 90) * Math.PI * 2;
        const px = Math.round(midX + Math.cos(theta) * rx);
        const pz = Math.round(12 + Math.sin(theta) * rz);
        const ring = (h + Math.round(theta * 2)) % 6 === 0;
        const rim = h >= 36;
        vox.set(px, h, pz, rim ? paints.leaf(px, h, pz) : (ring ? paints.bark(px, h, pz) : paints.moss(px, h, pz)), rim ? 2 : (ring ? 1 : 2));
      }
    }
    // Vertical leaf plumes hugging rear-outer cuff
    [0, 1, 2, 3, 4, 5, 6].forEach((n) => {
      const wx = midX + dir * (n < 3 ? 4 : 5);
      const wy = 35 + n;
      const wz = 8 - Math.floor(n / 2);
      vox.set(wx, wy, wz, paints.leaf(wx, wy, wz), 2);
      vox.set(wx, wy, wz + 1, paints.moss(wx, wy, wz + 1), 2);
    });
  });

  const handle = buildCraftAssetHandle(ID, vox, {
    lodLevel: cfg?.lod === 1 ? 1 : 0,
    id: ID,
    entryId: ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return {
    ...handle,
    grid: vox,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = (cfg = {}) => build(cfg);
export default ASSET_ENTRY;
