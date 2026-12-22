/**
 * @file src/content/packs/wardrobe/wave11c_v2/c8_end_gear_starfall_prismdrake.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L3): Starfall Prismdrake Visor Helm.
 * Hollow endgame prism-scale drake helm with swept-back crystalline ear wings and glowing brow.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SPD_ID = 'c8_end_gear_starfall_prismdrake';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['scale', 'glass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SPD_ID,
  entryId: SPD_ID,
  label: 'Starfall Prismdrake Helm',
  labelZh: '星陨棱龙结晶面盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x262952);
  const prism = normalizeHexNumber(s.secondary, 0x73e2ff);
  const star = normalizeHexNumber(s.accent, 0xe8b5ff);
  const pal = {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(prism),
    accent: hexNumberToString(star),
    metal: hexNumberToString(prism),
    leather: hexNumberToString(0x1f213b),
  };
  const g = new VoxelCraftGrid(44, 28, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cScale = makeScaledPaint('scale', indigo, U, { blendBase: 0.34 });
  const cPrism = makeScaledPaint('glaze', prism, U, { blendBase: 0.22 });
  const cStar = makeScaledPaint('glaze', star, U, { blendBase: 0.20 });
  const cx = 22;
  const cz = 22;

  for (let y = 3; y <= 20; y += 1) {
    const f = Math.max(0, (y - 11) / 9);
    const r = 12.6 - f * 4.2;
    for (let x = 8; x <= 36; x += 1) {
      for (let z = 6; z <= 36; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > r || (y < 18 && d < r - 2.1)) continue;
        if (y <= 11 && dz > 5 && Math.abs(dx) <= 6.2) continue;
        const isStar = y === 13 && dz > 7 && Math.abs(dx) <= 2;
        g.set(x, y, z, isStar ? cStar(x, y, z) : cScale(x, y, z), isStar ? 3 : 1);
      }
    }
  }
  // Swept-back crystalline drake ear-fins
  for (const s of [-1, 1]) {
    for (let t = 0; t <= 14; t += 1) {
      const fx = Math.round(cx + s * (8.5 + t * 0.72));
      const fy = Math.round(10 + t * 0.9);
      const fz = Math.round(cz - 1 - t * 0.9);
      for (let oy = -2; oy <= 1; oy += 1) {
        if (fx >= 1 && fx < 43 && fy + oy >= 1 && fy + oy < 27 && fz >= 1 && fz < 39) {
          g.set(fx, fy + oy, fz, oy === 1 ? cStar(fx, fy + oy, fz) : cPrism(fx, fy + oy, fz), oy === 1 ? 3 : 2);
          g.set(fx - s, fy + oy, fz, cPrism(fx - s, fy + oy, fz), 2);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SPD_ID, g, {
    lodLevel: lod, id: SPD_ID, entryId: SPD_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'scale', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
