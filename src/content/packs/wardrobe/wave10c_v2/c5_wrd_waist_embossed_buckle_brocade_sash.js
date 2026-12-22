/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_waist_embossed_buckle_brocade_sash.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Embossed Buckle Brocade Sash.
 * Wide woven diamond-brocade cummerbund sash framed with a heavy embossed bronze medallion buckle.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EBB_ID = 'c5_wrd_waist_embossed_buckle_brocade_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['silk', 'brass', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: EBB_ID,
  entryId: EBB_ID,
  label: 'Embossed Buckle Brocade Sash',
  labelZh: '浮雕铜扣织锦腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brocadeColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const brocade = normalizeHexNumber(s.primary, 0x3b2a5c);
  const pattern = normalizeHexNumber(s.secondary, 0xc99c42);
  const bronze = normalizeHexNumber(s.metal, 0xb88435);
  return {
    primary: hexNumberToString(brocade),
    secondary: hexNumberToString(pattern),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(scaleLinearHex(brocade, 0.55)),
    b: { brocade, pattern, bronze },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = brocadeColors(o);
  const g = new VoxelCraftGrid(44, 22, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cBroc = makeScaledPaint('silk', pal.b.brocade, VS, { blendBase: 0.40 });
  const cPat = makeScaledPaint('silk', pal.b.pattern, VS, { blendBase: 0.34 });
  const cBronze = makeScaledPaint('metal', pal.b.bronze, VS, { blendBase: 0.24 });

  const mx = 22;
  const mz = 18;
  for (let y = 4; y <= 17; y += 1) {
    const bulge = Math.sin(((y - 4) / 13) * Math.PI) * 0.7;
    const rx = 18.2 + bulge;
    const rz = 13.8 + bulge;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const isMedallion = dz > 11 && Math.hypot(dx, y - 10.5) <= 4.2;
        const isDiamond = ((Math.abs(dx) + y) % 5 === 0) || ((Math.abs(dx) - y + 40) % 5 === 0);
        const isBorder = y === 4 || y === 17;
        g.set(x, y, z, isMedallion || isBorder ? cBronze(x, y, z) : (isDiamond ? cPat(x, y, z) : cBroc(x, y, z)), isMedallion || isBorder ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(EBB_ID, g, {
    lodLevel: lod,
    id: EBB_ID,
    entryId: EBB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
