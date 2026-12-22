/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_watchmaker_apron_suit.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): Gnome Watchmaker Apron Suit.
 * Sleeveless burgundy waistcoat layered beneath a welded leather horologist bib apron.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAS_ID = 'c11_wda_gnm_watchmaker_apron_suit';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WAS_ID,
  entryId: WAS_ID,
  label: 'Gnome Watchmaker Apron Suit',
  labelZh: '侏儒钟表匠围裙礼服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const vest = normalizeHexNumber(s.primary, 0x6b2835);
  const apron = normalizeHexNumber(s.leather, 0x4b3526);
  const brass = normalizeHexNumber(s.metal, 0xd9a846);
  const pal = {
    primary: hexNumberToString(vest),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(apron),
  };
  const g = new VoxelCraftGrid(50, 66, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cVest = makeScaledPaint('silk', vest, U, { blendBase: 0.40 });
  const cApron = makeScaledPaint('timber', apron, U, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.22 });
  const cx = 25;
  const cz = 21;

  for (let y = 2; y <= 60; y += 1) {
    const isCollar = y >= 53;
    const isSkirtFlare = y <= 19;
    const skirtAdd = isSkirtFlare ? (19 - y) * 0.28 : 0;
    const slope = (y >= 48 && y <= 55) ? (y - 48) / 7 : 0;
    const rx = isCollar && y > 55 ? 10.8 : (slope > 0 ? 17.2 - slope * 6.4 : 15.6 + skirtAdd + (y >= 46 && y < 48 ? 1.6 : 0));
    const rz = isCollar && y > 55 ? 9.4 : (slope > 0 ? 12.4 - slope * 3.0 : 12.4 + skirtAdd * 0.85);
    for (let x = 2; x <= 48; x += 1) {
      for (let z = 2; z <= 40; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Open notched stand-up collar at front throat
        if (isCollar && dz > 2 && Math.abs(dx) <= 4.5) continue;
        // Deep open armholes
        if (!isCollar && y >= 31 && y <= 46 && Math.abs(dx) > rx - 3.2 && Math.abs(dz) < 5.8) continue;
        const isBelt = y >= 20 && y <= 23;
        const isBib = dz > 5 && y <= 40 && Math.abs(dx) <= 9.8 + skirtAdd * 0.35;
        const isStrap = dz > 3 && y > 40 && !isCollar && Math.abs(Math.abs(dx) - 6.5) <= 1.5;
        const isWatch = dz > 9 && Math.hypot(dx + 2.5, y - 34) <= 2.5;
        const isBuckle = isBelt && dz > 9 && Math.abs(dx) <= 2.5;
        const isTrim = (isCollar && y === 60) || (y <= 4 && dz > 4);
        const col = (isWatch || isBuckle || isTrim) ? cBrass(x, y, z) : ((isBib || isStrap || isBelt) ? cApron(x, y, z) : cVest(x, y, z));
        const mat = (isWatch || isBuckle || isTrim) ? 3 : ((isBib || isStrap || isBelt) ? 2 : 1);
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Sculpted dual horologist leather hip pouches & brass shoulder epaulette tabs welded into torso shell
  for (const side of [-1, 1]) {
    for (let y = 10; y <= 20; y += 1) {
      for (let z = cz - 4; z <= cz + 4; z += 1) {
        for (let off = 15; off <= 19; off += 1) {
          const px = cx + side * off;
          const clasp = off >= 18 && y === 15 && Math.abs(z - cz) <= 1;
          g.set(px, y, z, clasp ? cBrass(px, y, z) : cApron(px, y, z), clasp ? 3 : 2);
        }
      }
    }
    for (let off = 11; off <= 19; off += 1) {
      const x = cx + side * off;
      for (let z = cz - 3; z <= cz + 3; z += 1) {
        g.set(x, 48, z, cBrass(x, 48, z), 3);
        g.set(x, 49, z, cApron(x, 49, z), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(WAS_ID, g, {
    lodLevel: lod, id: WAS_ID, entryId: WAS_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'fabric', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
