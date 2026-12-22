/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_clifferry_windsail_stole.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Clifferry Windsail Stole.
 * Asymmetric triangular rigged canvas ferryman stole with brass grommets and fluttering tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CWS_ID = 'c11_wdb_clifferry_windsail_stole';
const VS = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'windsail_stole_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.40,
  heightM: 0.62,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 10]),
  thicknessM: 0.014,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.56,
  damping: 0.20,
  windDrag: 0.55,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CWS_ID,
  entryId: CWS_ID,
  label: 'Clifferry Windsail Stole',
  labelZh: '崖渡帆布乘风披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'fabric',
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
  const input = options && typeof options === 'object' ? options : {};
  const lodLevel = input.lod === 1 ? 1 : 0;
  const dyeSrc = input?.dyePalette && typeof input.dyePalette === 'object' ? input.dyePalette : {};
  const canvasHex = normalizeHexNumber(dyeSrc.primary, 0xdfd7c3);
  const navyHex = normalizeHexNumber(dyeSrc.secondary, 0x2c647d);
  const ringHex = normalizeHexNumber(dyeSrc.metal, 0xc7a14e);
  const pal = {
    primary: hexNumberToString(canvasHex),
    secondary: hexNumberToString(navyHex),
    accent: hexNumberToString(ringHex),
    metal: hexNumberToString(ringHex),
    leather: hexNumberToString(0x523925),
  };
  const g = new VoxelCraftGrid(54, 64, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const paintSail = makeScaledPaint('silk', canvasHex, VS, { blendBase: 0.36 });
  const paintBand = makeScaledPaint('silk', navyHex, VS, { blendBase: 0.38 });
  const paintRing = makeScaledPaint('metal', ringHex, VS, { blendBase: 0.24 });
  const cx = 27;
  const cz = 19;
  for (let y = 4; y <= 60; y += 1) {
    const f = (60 - y) / 56;
    const rx = 15.0 + f * 4.5;
    const rz = 11.4 + f * 3.0;
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 3; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 4 && y < 52 && Math.abs(dx) < 8.5) continue;
        const minY = Math.round(4 + Math.max(0, dx + 8) * 1.15);
        if (y < minY) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const isGrommet = y >= 55 && y <= 57 && Math.abs(dx) % 6 === 0;
        const isStripe = (y + Math.round(dx * 0.5)) % 9 < 2;
        g.set(x, y, z, isGrommet ? paintRing(x, y, z) : (isStripe ? paintBand(x, y, z) : paintSail(x, y, z)), isGrommet ? 2 : 1);
      }
    }
  }
  const lod = lodLevel;
  const handle = buildCraftAssetHandle(CWS_ID, g, {
    lodLevel: lod, id: CWS_ID, entryId: CWS_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT13',
    materialId: 'fabric', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
