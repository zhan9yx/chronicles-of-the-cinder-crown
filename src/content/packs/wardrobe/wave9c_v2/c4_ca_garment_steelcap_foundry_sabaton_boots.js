/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_ca_garment_steelcap_foundry_sabaton_boots.js
 * Wave-9C V2 Handcrafted Paired Footwear (G-OPT1, L3): Steelcap Foundry Sabaton Boots.
 * Balanced L/R anatomical lasts grounded flush at y=0, closed sculpted heel counter, steel toe caps, instep lames.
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

const BOOT_ID = 'c4_ca_garment_steelcap_foundry_sabaton_boots';
const RES = 0.01;
const L3_OFF = 0.04;
const B_MATS = Object.freeze(['forged_metal', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BOOT_ID,
  entryId: BOOT_ID,
  label: 'Steelcap Foundry Sabaton Boots',
  labelZh: '钢头铸炉铁靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/copperanvil_deepforge_railworks/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function foundryPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(s.metal, 0x677078);
  const hide = normalizeHexNumber(s.leather, 0x3b2a1f);
  const brass = normalizeHexNumber(s.accent, 0xc88d42);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(hide),
    v: { steel, steelDk: scaleLinearHex(steel, 0.58), hide, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = foundryPalette(o);

  const g = new VoxelCraftGrid(44, 34, 38, { voxelSizeMeters: RES, materialKeys: B_MATS });
  const cSteel = makeScaledPaint('metal', pal.v.steel, RES, { blendBase: 0.28 });
  const cSole = makeScaledPaint('metal', pal.v.steelDk, RES, { blendBase: 0.36 });
  const cHide = makeScaledPaint('timber', pal.v.hide, RES, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, RES, { blendBase: 0.25 });

  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 0 && iy < 32 && iz >= 2 && iz < 36) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 22 + sgn * 10.6;
    // Heavy anatomical sole grounded flush at y=0..2 with treaded notches & heel block
    for (let z = 6; z <= 32; z += 1) {
      const f = (z - 6) / 26;
      const halfW = f < 0.3 ? 4.4 + f * 1.4 : (f < 0.65 ? 4.8 + (f - 0.3) * 1.8 : Math.max(2.6, 5.4 - (f - 0.65) * 7.8));
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        const isHeel = z <= 13;
        const tread = (z % 3 === 0) ? 0 : 1;
        set(x, 0, z, cSole(x, 0, z), 1);
        set(x, 1, z, cSole(x, 1, z), 1);
        if (isHeel || tread) set(x, 2, z, cSole(x, 2, z), 1);
      }
    }

    // Domed steel toe cap, closed rear heel counter, & articulated layered instep lames
    for (let z = 7; z <= 32; z += 1) {
      const f = (z - 7) / 25;
      const maxY = f > 0.72 ? Math.round(10.0 * (1 - ((f - 0.72) / 0.28) ** 1.6) + 2) : (f > 0.35 ? Math.round(13.5 - (f - 0.35) * 10.0) : 14);
      const halfW = f < 0.3 ? 4.2 + f * 1.4 : (f < 0.65 ? 4.6 + (f - 0.3) * 1.7 : Math.max(2.2, 5.2 - (f - 0.65) * 8.2));
      for (let y = 2; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
          const dx = Math.abs(x - cx);
          const isOuterShell = dx >= halfW - 1.5 || y >= maxY - 1 || z >= 29 || z <= 8;
          if (!isOuterShell) continue;
          const isSteelCap = z >= 23;
          const isHeelPlate = z <= 8 && y <= 8;
          const isLameSeam = z >= 15 && z <= 22 && z % 3 === 0;
          const isRivet = (z === 23 && Math.round(dx) === 3 && y === 5) || (z === 7 && Math.round(dx) === 2 && y === 6);
          if (isRivet) set(x, y, z, cBrass(x, y, z), 3);
          else if (isSteelCap || isHeelPlate || isLameSeam) set(x, y, z, cSteel(x, y, z), 1);
          else set(x, y, z, cHide(x, y, z), 2);
        }
      }
    }

    // Short heavy foundry shaft with dual buckled leather straps (y=12..27)
    for (let y = 12; y <= 27; y += 1) {
      const rx = 5.4 + ((y - 12) / 15) * 1.4;
      const rz = 6.0 + ((y - 12) / 15) * 1.0;
      const cz = 13.5;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
          const isStrap = y === 16 || y === 23;
          const isBuckle = isStrap && sgn * dx > rx * 0.55 && Math.abs(dz) <= 1.5;
          set(x, y, z, isBuckle ? cBrass(x, y, z) : (isStrap ? cSteel(x, y, z) : cHide(x, y, z)), isBuckle ? 3 : (isStrap ? 1 : 2));
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BOOT_ID, g, {
    lodLevel: lod,
    id: BOOT_ID,
    entryId: BOOT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: B_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
