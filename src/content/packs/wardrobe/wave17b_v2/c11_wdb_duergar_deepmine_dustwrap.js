/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_duergar_deepmine_dustwrap.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Duergar Deepmine Sootfilter Nosewrap.
 * Lower-face charcoal cloth respirator wrap with front brass soot-filter canister & iron grille slats.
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

const DW_ID = 'c11_wdb_duergar_deepmine_dustwrap';
const V = 0.01;
const OFF = 0.023;
const DW_MATS = Object.freeze(['fabric', 'brass', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DW_ID,
  entryId: DW_ID,
  label: 'Duergar Deepmine Sootfilter Nosewrap',
  labelZh: '灰矮人深矿滤烟护鼻巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sootPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cloth = normalizeHexNumber(s.primary, 0x383230);
  const brass = normalizeHexNumber(s.metal, 0xc78f3c);
  const iron = normalizeHexNumber(s.secondary, 0x454a52);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(cloth, 0.62)),
    d: { cloth, clothDk: scaleLinearHex(cloth, 0.62), brass, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sootPalette(o);

  const g = new VoxelCraftGrid(34, 20, 34, { voxelSizeMeters: V, materialKeys: DW_MATS });
  const cCl = makeScaledPaint('silk', pal.d.cloth, V, { blendBase: 0.45 });
  const cDk = makeScaledPaint('silk', pal.d.clothDk, V, { blendBase: 0.50 });
  const cBr = makeScaledPaint('metal', pal.d.brass, V, { blendBase: 0.24 });
  const cFe = makeScaledPaint('metal', pal.d.iron, V, { blendBase: 0.28 });

  const cx = 17;
  const cz = 16;
  // Pleated lower-face respirator wrap band (y=6..12)
  for (let y = 6; y <= 12; y += 1) {
    for (let z = 3; z <= 29; z += 1) {
      for (let x = 4; x <= 30; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx / 12.2, dz / 12.6);
        if (d > 1.0 || d < 0.85) continue;
        // Narrower rear strap, taller front nose/mouth cover
        if (dz < 2 && (y < 8 || y > 10)) continue;
        const pleat = y % 2 === 0;
        g.set(x, y, z, pleat ? cDk(x, y, z) : cCl(x, y, z), 1);
      }
    }
  }
  // Sculpted front brass-rimmed soot filter canister with slotted iron grille
  for (let y = 5; y <= 11; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, y - 8);
      if (r > 3.8) continue;
      for (let dz = 0; dz <= 3; dz += 1) {
        const z = 29 + dz;
        const isRim = r >= 2.6 || dz === 0;
        const isSlit = dz === 3 && (y % 2 === 1) && Math.abs(dx) <= 2;
        if (isSlit) continue;
        g.set(cx + dx, y, z, isRim ? cBr(cx + dx, y, z) : cFe(cx + dx, y, z), isRim ? 2 : 3);
      }
    }
  }

  const out = buildCraftAssetHandle(DW_ID, g, {
    lodLevel: lod,
    id: DW_ID,
    entryId: DW_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...out, grid: g, materialKeys: DW_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
