/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_herb_gauze_mantle.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Elf Herb-Gauze Mantle.
 * Long slender translucent sage-silk forest mantle with scalloped leaf hem and silver clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EHG_ID = 'c11_wda_elf_herb_gauze_mantle';
const VS = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'forged_metal', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'herb_gauze_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.08]),
  widthM: 0.42,
  heightM: 0.84,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 12]),
  thicknessM: 0.012,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.42,
  damping: 0.16,
  windDrag: 0.68,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: EHG_ID,
  entryId: EHG_ID,
  label: 'Elf Herb-Gauze Mantle',
  labelZh: '精灵草药薄纱长披',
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
  voxelSizeMeters: VS,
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptElvenLeafDrape(g, cx, cz, cGauze, cLeaf, cSilver) {
  for (let y = 3; y <= 82; y += 1) {
    const f = (82 - y) / 79;
    const rx = 13.5 + Math.sin(f * Math.PI * 0.65) * 6.5;
    const rz = 10.6 + f * 3.8;
    for (let x = 2; x <= 46; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 2 && y < 74 && Math.abs(dx) < 8.0) continue;
        // Scalloped pointed leaf-tip bottom hem
        const leafCut = 3 + Math.round(Math.abs(Math.sin(dx * 0.35)) * 7);
        if (y < leafCut) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        const isClasp = y >= 76 && y <= 79 && dz > 6 && Math.abs(dx) <= 3.0;
        const isBorder = y <= leafCut + 2 || y >= 79;
        g.set(x, y, z, isClasp ? cSilver(x, y, z) : (isBorder ? cLeaf(x, y, z) : cGauze(x, y, z)), isClasp ? 2 : 1);
      }
    }
  }
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const rawDye = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const sageHex = normalizeHexNumber(rawDye.primary, 0x5c8c6c);
  const mossHex = normalizeHexNumber(rawDye.secondary, 0x2f5439);
  const claspHex = normalizeHexNumber(rawDye.metal, 0xd4dfeb);
  const pal = {
    primary: hexNumberToString(sageHex),
    secondary: hexNumberToString(mossHex),
    accent: hexNumberToString(claspHex),
    metal: hexNumberToString(claspHex),
    leather: hexNumberToString(0x3a2e22),
  };
  const grid = new VoxelCraftGrid(48, 86, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const pMain = makeScaledPaint('silk', sageHex, VS, { blendBase: 0.34 });
  const pTrim = makeScaledPaint('silk', mossHex, VS, { blendBase: 0.42 });
  const pMetal = makeScaledPaint('metal', claspHex, VS, { blendBase: 0.22 });
  sculptElvenLeafDrape(grid, 24, 18, pMain, pTrim, pMetal);
  const g = grid;
  const handle = buildCraftAssetHandle(EHG_ID, g, {
    lodLevel: lod, id: EHG_ID, entryId: EHG_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'silk', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
