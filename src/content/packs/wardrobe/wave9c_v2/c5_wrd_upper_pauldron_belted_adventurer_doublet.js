/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_upper_pauldron_belted_adventurer_doublet.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT1, L3): Pauldron-Belted Adventurer Doublet.
 * Quilted leather cuirass, asymmetric articulated steel shoulder pauldron welded continuously, diagonal chest baldric.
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

const ENTRY_ID = 'c5_wrd_upper_pauldron_belted_adventurer_doublet';
const VS = 0.01;
const SHELL_OFFSET_M = 0.038;
const MATERIAL_KEYS = Object.freeze(['leather', 'forged_metal', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Pauldron-Belted Adventurer Doublet',
  labelZh: '肩甲束带冒险家皮甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function advPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const leather = normalizeHexNumber(src.primary, 0x5c3a26);
  const quilt = normalizeHexNumber(src.secondary, 0x3b2c22);
  const steel = normalizeHexNumber(src.metal, 0x87909b);
  const brass = normalizeHexNumber(src.accent, 0xd4a448);
  return {
    primary: hexNumberToString(leather),
    secondary: hexNumberToString(quilt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(leather),
    hex: { leather, quilt, steel, brass, dark: scaleLinearHex(leather, 0.58) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = advPalette(o);

  const grid = new VoxelCraftGrid(72, 66, 46, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pLeather = makeScaledPaint('timber', pal.hex.leather, VS, { blendBase: 0.44 });
  const pQuilt = makeScaledPaint('silk', pal.hex.quilt, VS, { blendBase: 0.48 });
  const pSteel = makeScaledPaint('metal', pal.hex.steel, VS, { blendBase: 0.30 });
  const pBrass = makeScaledPaint('metal', pal.hex.brass, VS, { blendBase: 0.28 });

  const cx = 36;
  const cz = 23;
  const setV = (x, y, z, col, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 70 && iy >= 2 && iy < 64 && iz >= 2 && iz < 44) grid.set(ix, iy, iz, col, m);
  };

  // L3 quilted leather cuirass base with thick outer clearance
  for (let y = 7; y <= 55; y += 1) {
    const f = (y - 7) / 48;
    const rx = 17.6 + f * 2.8 + Math.sin(f * Math.PI * 0.9) * 1.4;
    const rz = 13.4 + Math.sin(f * Math.PI * 0.85) * 2.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        if (y >= 51 && Math.abs(dx) < 9.5 && Math.abs(dz) < 8.0) continue;

        const onBaldric = Math.abs((y - 30) - dx * 1.05) <= 2.4;
        if (onBaldric) {
          const isBuckle = dz > 0 && Math.abs(dx) <= 2.2 && Math.abs(y - 30) <= 2.5;
          setV(x, y, z, isBuckle ? pBrass(x, y, z) : pLeather(x, y, z), isBuckle ? 3 : 1);
          setV(x + (dx >= 0 ? 1 : -1) * 0.5, y, z + (dz >= 0 ? 1 : -1), isBuckle ? pBrass(x, y, z) : pLeather(x, y, z), isBuckle ? 3 : 1);
          continue;
        }
        const seam = ((y % 6 === 0) || (Math.abs(dx) % 7 === 0)) ? 2 : 1;
        setV(x, y, z, seam === 2 ? pQuilt(x, y, z) : pLeather(x, y, z), seam === 2 ? 4 : 1);
      }
    }
  }

  // Asymmetric articulated 3-lame forged steel shoulder pauldron welded onto LEFT shoulder (-X)
  for (let lame = 0; lame < 3; lame += 1) {
    const lX = cx - (19.6 + lame * 1.5);
    const lY = 51.0 - lame * 3.0;
    const rad = 7.4 - lame * 0.6;
    for (let a = -72; a <= 72; a += 3) {
      const ang = (a * Math.PI) / 180;
      const py = lY + Math.cos(ang) * rad * 0.72;
      const pz = cz + Math.sin(ang) * rad;
      const isRivet = a === -48 || a === 0 || a === 48;
      for (let t = 0; t <= 2; t += 1) {
        setV(lX + t * 0.9, py + t * 0.3, pz, isRivet && t === 0 ? pBrass(lX, py, pz) : pSteel(lX, py, pz), isRivet && t === 0 ? 3 : 2);
      }
    }
  }

  // Sloping leather arms with reinforced forearm straps
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 28; s += 1) {
      const u = s / 28;
      const sx = cx + sgn * (19.0 + u * 10.6);
      const sy = 49.0 - (u ** 1.1) * 26.5;
      const sz = cz + u * 2.2;
      const rad = 5.4 - u * 1.1;
      const isStrap = Math.abs(u - 0.55) < 0.06 || Math.abs(u - 0.85) < 0.06;
      for (let a = 0; a < 36; a += 1) {
        const phi = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(phi) * rad * 0.72;
        const py = sy + Math.cos(phi) * rad * 0.70;
        const pz = sz + Math.sin(phi) * rad;
        setV(px, py, pz, isStrap ? pBrass(px, py, pz) : pQuilt(px, py, pz), isStrap ? 3 : 4);
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
