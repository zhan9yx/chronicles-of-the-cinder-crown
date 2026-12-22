/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_gorget_boiled_leather.js
 * Wave-15B V2 Handcrafted Upper Armor (G-OPT1, L3): Boiled Leather Gorget.
 * Laminated chestnut boiled-leather throat guard with flared shoulder yoke, chest plastron bib, and bronze rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GORGET_ID = 'c6_rc_gorget_boiled_leather';
const STEP = 0.01;
const CLR = 0.032;
const MATS = Object.freeze(['leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GORGET_ID,
  entryId: GORGET_ID,
  label: 'Boiled Leather Gorget',
  labelZh: '熟革护喉肩甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const boiled = normalizeHexNumber(dp.primary, 0x4d3423);
  const tan = normalizeHexNumber(dp.secondary, 0x9e7b52);
  const bronze = normalizeHexNumber(dp.metal ?? dp.accent, 0xc49547);

  const pal = {
    primary: hexNumberToString(boiled),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(boiled),
  };

  // Clears 1.14 upper_refRx=0.1526m, upper_refRz=0.1151m -> yoke spans rx=19.2, rz=14.4, open center axis
  const g = new VoxelCraftGrid(48, 36, 36, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cBoiled = makeScaledPaint('timber', boiled, STEP, { blendBase: 0.42 });
  const cBoiledD = makeScaledPaint('timber', scaleLinearHex(boiled, 0.65), STEP, { blendBase: 0.45 });
  const cTan = makeScaledPaint('timber', tan, STEP, { blendBase: 0.38 });
  const cBronze = makeScaledPaint('metal', bronze, STEP, { blendBase: 0.24 });

  const cx = 24;
  const cz = 18;

  // High laminated neck collar + wide sculpted collarbone yoke + pointed chest & back plastron bibs
  for (let y = 5; y <= 31; y += 1) {
    const isCollar = y >= 24;
    const isYoke = y >= 15 && y < 24;
    const isBib = y < 15;

    let rx = 19.2;
    let rz = 14.4;
    if (isCollar) {
      const f = (y - 24) / 7;
      rx = 11.4 + f * 0.8;
      rz = 10.0 + f * 0.6;
    } else if (isYoke) {
      const f = (y - 15) / 9;
      rx = 19.2 - f * 7.8;
      rz = 14.4 - f * 4.4;
    } else {
      const f = (15 - y) / 10;
      rx = 18.8 - f * 1.0;
      rz = 14.2 - f * 0.5;
    }

    const wall = isCollar ? 2.4 : 2.8;
    for (let z = 2; z <= 33; z += 1) {
      for (let x = 2; x <= 45; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Pointed V-shaped front & back armored bibs below shoulder yoke (sides open for arms)
        if (isBib) {
          const bibHalfW = 13.0 * ((y - 4) / 11);
          if (Math.abs(dx) > bibHalfW || Math.abs(dz) < 6.0) continue;
        }
        // Rear lacing seam on collar
        const isLame = (y === 17 || y === 21 || y === 25 || y === 29);
        const isRivet = (y === 16 || y === 22) && (Math.abs(dx) % 5 === 0);
        const isTrim = y === 31 || y === 24 || (isBib && Math.abs(Math.abs(dx) - 13.0 * ((y - 4) / 11)) <= 1.4);

        if (isRivet) {
          g.set(x, y, z, cBronze(x, y, z), 2);
        } else if (isTrim) {
          g.set(x, y, z, cTan(x, y, z), 1);
        } else if (isLame) {
          g.set(x, y, z, cBoiledD(x, y, z), 1);
        } else {
          g.set(x, y, z, cBoiled(x, y, z), 1);
        }
      }
    }
  }

  // Side shoulder strap buckles connecting front and back yoke plates cleanly
  for (const sgn of [-1, 1]) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const px = Math.round(cx + sgn * 18.8);
      for (let dy = 14; dy <= 17; dy += 1) {
        const isBuckle = Math.abs(dz) <= 1 && (dy === 15 || dy === 16);
        g.set(px, dy, cz + dz, isBuckle ? cBronze(px, dy, cz + dz) : cTan(px, dy, cz + dz), isBuckle ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(GORGET_ID, g, {
    lodLevel: lod,
    id: GORGET_ID,
    entryId: GORGET_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
