/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_pauldron_single_iron.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L3): Single Iron Pauldron & Cross-Harness.
 * Asymmetric layered forged-iron left shoulder pauldron welded onto an unbroken diagonal leather chest baldric.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SIP_ID = 'c6_rc_pauldron_single_iron';
const U = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['iron', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SIP_ID,
  entryId: SIP_ID,
  label: 'Single Iron Pauldron',
  labelZh: '单肩锻铁护肩带',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pauldronPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const iron = normalizeHexNumber(s.metal, 0x626973);
  const strap = normalizeHexNumber(s.leather, 0x452c1d);
  const brass = normalizeHexNumber(s.accent, 0xd4a442);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(strap),
    i: { iron, dark: scaleLinearHex(iron, 0.65), strap, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = pauldronPalette(o);
  const g = new VoxelCraftGrid(52, 46, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cIron = makeScaledPaint('metal', pal.i.iron, U, { blendBase: 0.28 });
  const cDark = makeScaledPaint('metal', pal.i.dark, U, { blendBase: 0.34 });
  const cStrap = makeScaledPaint('timber', pal.i.strap, U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.i.brass, U, { blendBase: 0.22 });

  const cx = 24;
  const cz = 18;
  // Unbroken diagonal leather chest harness & horizontal waist anchor strap
  for (let y = 6; y <= 40; y += 1) {
    const f = (y - 6) / 34;
    const rx = 16.5;
    const rz = 12.8;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 5; x <= 43; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const onBelt = y >= 6 && y <= 10;
        // Diagonal baldric rising from right hip (+dx) to left shoulder (-dx)
        const expectedDx = 14 - f * 26;
        const onBaldric = Math.abs(dx - expectedDx) <= 3.0;
        if (!onBelt && !onBaldric) continue;
        const isBuckle = (onBelt && dz > 9 && Math.abs(dx) <= 2.2) || (onBaldric && dz > 8 && y >= 22 && y <= 26);
        g.set(x, y, z, isBuckle ? cBrass(x, y, z) : cStrap(x, y, z), isBuckle ? 3 : 2);
      }
    }
  }
  // Layered curved forged-iron pauldron domes welded onto the left shoulder (-X)
  for (let tier = 0; tier < 3; tier += 1) {
    const py = 35 - tier * 5;
    const px = 11 - tier * 1.4;
    const rr = 8.4 + tier * 0.8;
    for (let y = py - 5; y <= py + 6; y += 1) {
      for (let z = 8; z <= 28; z += 1) {
        for (let x = 2; x <= 20; x += 1) {
          const dx = x - px;
          const dy = y - py;
          const dz = z - cz;
          const d = Math.hypot(dx, dy * 1.15, dz);
          if (d > rr || d < rr - 2.2) continue;
          if (dx > 2.5 && dy < 0) continue;
          const isRim = y === py - 5 || y === py + 6;
          const isRivet = isRim && Math.abs(dz) % 4 === 0 && x < px;
          g.set(x, y, z, isRivet ? cBrass(x, y, z) : (isRim ? cDark(x, y, z) : cIron(x, y, z)), isRivet ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SIP_ID, g, {
    lodLevel: lod,
    id: SIP_ID,
    entryId: SIP_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
