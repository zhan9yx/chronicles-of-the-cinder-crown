/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_warmglow_silkshawl.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Lampborn Warmglow Silk Shawl.
 * Crescent draped amber-and-ivory silk shawl with luminous rune trim and tassel hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LWS_ID = 'c11_wdb_lampborn_warmglow_silkshawl';
const U = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'emissive_rune', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'warmglow_shawl_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.08]),
  widthM: 0.48,
  heightM: 0.44,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 8]),
  thicknessM: 0.013,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.50,
  damping: 0.19,
  windDrag: 0.58,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LWS_ID,
  entryId: LWS_ID,
  label: 'Lampborn Warmglow Silk Shawl',
  labelZh: '灯裔暖辉丝绸披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const cream = normalizeHexNumber(s.primary, 0xe8d7b8);
  const amber = normalizeHexNumber(s.accent, 0xf7b955);
  const gold = normalizeHexNumber(s.metal, 0xd49d3b);
  const pal = {
    primary: hexNumberToString(cream),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x6b4b2a),
  };
  const g = new VoxelCraftGrid(60, 48, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cCream = makeScaledPaint('silk', cream, U, { blendBase: 0.36 });
  const cAmber = makeScaledPaint('glaze', amber, U, { blendBase: 0.22 });
  const cGold = makeScaledPaint('metal', gold, U, { blendBase: 0.24 });
  const cx = 30;
  const cz = 21;

  for (let y = 5; y <= 44; y += 1) {
    const f = (44 - y) / 39;
    const bell = Math.sin(f * Math.PI * 0.85) * 8.0;
    const rx = 15.0 + bell;
    const rz = 11.4 + bell * 0.55;
    for (let x = 2; x <= 58; x += 1) {
      for (let z = 3; z <= 39; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 37 && Math.abs(dx) < 8.5) continue;
        // Curved crescent bottom drop in back
        const minY = 5 + Math.round((dx * dx) / 48);
        if (y < minY) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const isGlow = y <= minY + 2 && Math.abs(dx) % 3 === 0;
        const isGold = y >= 41 || y === minY + 3;
        g.set(x, y, z, isGlow ? cAmber(x, y, z) : (isGold ? cGold(x, y, z) : cCream(x, y, z)), isGlow ? 2 : isGold ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(LWS_ID, g, {
    lodLevel: lod, id: LWS_ID, entryId: LWS_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
