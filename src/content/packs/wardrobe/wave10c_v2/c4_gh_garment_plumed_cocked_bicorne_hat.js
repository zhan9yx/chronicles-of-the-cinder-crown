/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_gh_garment_plumed_cocked_bicorne_hat.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Plumed Cocked Bicorne Hat.
 * Naval fore-and-aft cocked wool bicorne with gold bullion braid, cockade pin, sweeping crimson feather plume.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PBB_ID = 'c4_gh_garment_plumed_cocked_bicorne_hat';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'brass', 'feather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PBB_ID,
  entryId: PBB_ID,
  label: 'Plumed Cocked Bicorne Hat',
  labelZh: '羽饰双角海军礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function bicornePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x1b2838);
  const gold = normalizeHexNumber(s.metal, 0xe3b84b);
  const plume = normalizeHexNumber(s.accent, 0xc93838);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(plume),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x281e18),
    b: { wool, gold, plume },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = bicornePalette(o);
  const g = new VoxelCraftGrid(48, 28, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cWool = makeScaledPaint('silk', pal.b.wool, U, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.b.gold, U, { blendBase: 0.22 });
  const cPlume = makeScaledPaint('silk', pal.b.plume, U, { blendBase: 0.36 });

  const cx = 24;
  const cz = 18;
  // Hollow inner crown bowl (y=3..14)
  for (let y = 3; y <= 14; y += 1) {
    const f = (y - 3) / 11;
    const rx = 12.6 - f * 1.6;
    const rz = 12.2 - f * 1.4;
    for (let z = 4; z <= 32; z += 1) {
      for (let x = 10; x <= 38; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (y < 13 && (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        g.set(x, y, z, cWool(x, y, z), 1);
      }
    }
  }
  // Dramatic sweeping wide X-wing upturned bicorne flaps (front & back walls)
  for (const s of [-1, 1]) {
    for (let x = 3; x <= 45; x += 1) {
      const dx = x - cx;
      const archH = Math.max(4, Math.round(18 - Math.abs(dx) * 0.62));
      const zCurve = Math.round(cz + s * (12.2 - (dx * dx) / 48));
      for (let y = 4; y <= archH; y += 1) {
        const isGoldTrim = y === archH || y === archH - 1;
        const isCockade = s === 1 && Math.hypot(dx, y - 11) <= 2.4;
        g.set(x, y, zCurve, isGoldTrim || isCockade ? cGold(x, y, zCurve) : cWool(x, y, zCurve), isGoldTrim || isCockade ? 2 : 1);
        g.set(x, y, zCurve + s, isGoldTrim ? cGold(x, y, zCurve + s) : cWool(x, y, zCurve + s), isGoldTrim ? 2 : 1);
      }
    }
  }
  // Sweeping crimson feather plume arcing from cockade across the left brim
  for (let k = 0; k <= 14; k += 1) {
    const px = Math.round(cx + 2 + k * 0.7);
    const py = Math.round(14 + Math.sin((k / 14) * Math.PI) * 10);
    const pz = Math.round(cz + 11 - k * 0.2);
    g.set(px, py, pz, cPlume(px, py, pz), 3);
    g.set(px, py + 1, pz, cPlume(px, py + 1, pz), 3);
  }

  const handle = buildCraftAssetHandle(PBB_ID, g, {
    lodLevel: lod,
    id: PBB_ID,
    entryId: PBB_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
