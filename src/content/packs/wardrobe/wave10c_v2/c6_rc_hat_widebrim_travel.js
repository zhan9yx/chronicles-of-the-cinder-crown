/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_hat_widebrim_travel.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Widebrim Travel Hat.
 * Weathered felt traveler hat with wide drooping brim, leather hatband, brass buckle, hollow head cavity.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WBT_ID = 'c6_rc_hat_widebrim_travel';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WBT_ID,
  entryId: WBT_ID,
  label: 'Widebrim Travel Hat',
  labelZh: '宽檐旅人毡帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function travelColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const felt = normalizeHexNumber(s.primary, 0x4b4036);
  const band = normalizeHexNumber(s.leather, 0x302119);
  const brass = normalizeHexNumber(s.metal, 0xd8a842);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(band),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(band),
    t: { felt, shade: scaleLinearHex(felt, 0.72), band, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = travelColors(o);
  const g = new VoxelCraftGrid(44, 24, 44, { voxelSizeMeters: VS, materialKeys: MATS });
  const cFelt = makeScaledPaint('silk', pal.t.felt, VS, { blendBase: 0.44 });
  const cBand = makeScaledPaint('timber', pal.t.band, VS, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.t.brass, VS, { blendBase: 0.22 });

  const cx = 22;
  const cz = 22;
  // Wide drooping circular brim (y=3..6) with open hollow head hole
  for (let z = 2; z <= 42; z += 1) {
    for (let x = 2; x <= 42; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d > 19.6 || d < 10.6) continue;
      const droop = Math.round(Math.max(0, (d - 12) * 0.22));
      const y = 5 - droop;
      g.set(x, y, z, cFelt(x, y, z), 1);
      g.set(x, y + 1, z, cFelt(x, y + 1, z), 1);
    }
  }
  // Hollow pinched traveler crown (y=5..20)
  for (let y = 5; y <= 20; y += 1) {
    const f = (y - 5) / 15;
    const rx = 12.6 - f * 2.2;
    const rz = 12.8 - f * 2.0;
    const isBand = y >= 7 && y <= 10;
    for (let z = 7; z <= 37; z += 1) {
      for (let x = 7; x <= 37; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const norm = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (norm > 1.0) continue;
        if (y < 18 && (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        // Center crown pinch crease
        if (y === 20 && Math.abs(dx) < 2.2 && Math.abs(dz) < 6.0) continue;
        const isBuckle = isBand && dz > 9 && Math.abs(dx) <= 2.0;
        g.set(x, y, z, isBuckle ? cBrass(x, y, z) : (isBand ? cBand(x, y, z) : cFelt(x, y, z)), isBuckle ? 3 : isBand ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(WBT_ID, g, {
    lodLevel: lod,
    id: WBT_ID,
    entryId: WBT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
