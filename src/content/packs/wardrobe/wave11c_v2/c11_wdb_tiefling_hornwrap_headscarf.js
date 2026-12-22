/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_tiefling_hornwrap_headscarf.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT13, L2): Tiefling Hornwrap Headscarf.
 * Hollow draped crimson-silk desert headscarf sculpted with bilateral horn cutouts and gold coins.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const THW_ID = 'c11_wdb_tiefling_hornwrap_headscarf';
const VS = 0.01;
const GAP = 0.028;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'hornwrap_tail_panel',
  socketId: 'head.crown',
  anchorBones: Object.freeze(['head']),
  anchorOffset: Object.freeze([0, 0.0, -0.10]),
  widthM: 0.22,
  heightM: 0.30,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.008,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['head', 'neck']),
  stiffness: 0.42,
  damping: 0.16,
  windDrag: 0.64,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: THW_ID,
  entryId: THW_ID,
  label: 'Tiefling Hornwrap Headscarf',
  labelZh: '提夫林绕角丝绸头巾',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity', 'horn_port.L', 'horn_port.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silk = normalizeHexNumber(s.primary, 0x8a2232);
  const gold = normalizeHexNumber(s.metal, 0xd8aa47);
  const trim = normalizeHexNumber(s.secondary, 0x261a24);
  const pal = {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a2420),
  };
  const g = new VoxelCraftGrid(32, 22, 34, { voxelSizeMeters: VS, materialKeys: MATS });
  const cSilk = makeScaledPaint('silk', silk, VS, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, VS, { blendBase: 0.22 });
  const cTrim = makeScaledPaint('silk', trim, VS, { blendBase: 0.44 });
  const cx = 16;
  const cz = 17;

  // Hollow wrapped headscarf dome (y=4..17) with horn cutouts
  for (let y = 4; y <= 17; y += 1) {
    const f = Math.max(0, (y - 10) / 7);
    const r = 13.0 - f * 3.8;
    for (let x = 2; x <= 30; x += 1) {
      for (let z = 3; z <= 31; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > r || (y < 16 && d < r - 2.3)) continue;
        // Bilateral horn cutout slots on upper brow
        if (y >= 9 && y <= 13 && Math.abs(dx) >= 6 && Math.abs(dx) <= 9 && dz >= 3 && dz <= 8) continue;
        const isCoin = y === 5 && dz > 8 && Math.abs(dx) % 3 === 0;
        const isBand = y >= 4 && y <= 6;
        g.set(x, y, z, isCoin ? cGold(x, y, z) : (isBand ? cTrim(x, y, z) : cSilk(x, y, z)), isCoin ? 2 : 1);
      }
    }
  }
  // Trailing rear scarf tail welded to back rim
  for (let y = 1; y <= 8; y += 1) {
    const sway = Math.round(Math.sin(y * 0.45) * 1.2);
    for (let x = cx - 6 + sway; x <= cx + 6 + sway; x += 1) {
      g.set(x, y, 5, y === 1 ? cGold(x, y, 5) : cSilk(x, y, 5), y === 1 ? 2 : 1);
      g.set(x, y, 6, cSilk(x, y, 6), 1);
    }
  }

  const handle = buildCraftAssetHandle(THW_ID, g, {
    lodLevel: lod, id: THW_ID, entryId: THW_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 2, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
