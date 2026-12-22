/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_lower_astral_layered_astrologer_skirt.js
 * Wave-17B V2 Handcrafted Lower Outfit (G-OPT1, L2): Starfall Star-Chart Layered Ceremonial Astrologer Skirt.
 * Open-waist, open-hem 2-tier midnight-indigo pleated overskirt over sapphire inner skirt with gold star-chart borders.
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

const SKIRT_ID = 'c2_ward_lower_astral_layered_astrologer_skirt';
const U = 0.01;
const GAP = 0.024;
const SK_MATS = Object.freeze(['silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Starfall Star-Chart Layered Ceremonial Astrologer Skirt',
  labelZh: '星陨星图叠层占星师礼裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astralPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1a2645);
  const sapphire = normalizeHexNumber(s.secondary, 0x2e4a82);
  const gold = normalizeHexNumber(s.metal, 0xe8c460);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(sapphire),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(indigo, 0.65)),
    a: { indigo, deep: scaleLinearHex(indigo, 0.62), sapphire, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = astralPalette(o);

  const g = new VoxelCraftGrid(58, 74, 52, { voxelSizeMeters: U, materialKeys: SK_MATS });
  const cInd = makeScaledPaint('silk', pal.a.indigo, U, { blendBase: 0.44 });
  const cDeep = makeScaledPaint('silk', pal.a.deep, U, { blendBase: 0.48 });
  const cSap = makeScaledPaint('silk', pal.a.sapphire, U, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.a.gold, U, { blendBase: 0.22 });

  const cx = 29;
  const cz = 26;
  const put = (x, y, z, c, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 72 && iz >= 2 && iz < 50) g.set(ix, iy, iz, c, m);
  };

  // Tier 1: Inner sapphire flowing ankle-to-waist skirt (OPEN waist & OPEN hem at cx,cz)
  for (let y = 6; y <= 68; y += 1) {
    const u = (68 - y) / 62;
    const pleat = Math.sin(u * 2.0) * 0.4;
    const rx = 16.5 + u * 8.0 + pleat;
    const rz = 12.2 + u * 7.6 + pleat;
    const isBand = y >= 65 || y <= 8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Real open lateral side slits (left -X and right +X) up to hip for Opt-2 split skirt
        const sideSlitHalfZ = y <= 46 ? 5.2 + ((46 - y) / 40) * 3.0 : 0;
        if (sideSlitHalfZ > 0 && Math.abs(dz) < sideSlitHalfZ && Math.abs(dx) > rx * 0.55) continue;
        const isSlitTrim = sideSlitHalfZ > 0 && Math.abs(dz) < sideSlitHalfZ + 1.4 && Math.abs(dx) > rx * 0.55;
        const star = ((Math.abs(dx) * 7 + y * 11) % 37 === 0) && y < 60 && y > 12;
        put(x, y, z, isBand || star || isSlitTrim ? cGold(x, y, z) : cSap(x, y, z), isBand || star || isSlitTrim ? 2 : 1);
      }
    }
  }

  // Tier 2: Dramatic scalloped midnight-indigo layered overskirt (y=32..66) with constellation trim
  for (let y = 32; y <= 66; y += 1) {
    const u = (66 - y) / 34;
    const rx = 18.2 + u * 8.4;
    const rz = 13.6 + u * 7.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        const ang = Math.atan2(dz, dx);
        // Front center arched parting + open lateral side slits matching inner tier
        if (dz > 6 && Math.abs(dx) < (66 - y) * 0.28) continue;
        if (y <= 46 && Math.abs(dz) < 5.6 + ((46 - y) / 34) * 2.4 && Math.abs(dx) > rx * 0.55) continue;
        const scallopY = 34 + Math.round(Math.sin(ang * 6) * 2.5);
        if (y < scallopY) continue;
        const isTrim = y <= scallopY + 1 || (dz > 6 && Math.abs(Math.abs(dx) - (66 - y) * 0.28) <= 1.4);
        const pleatDark = Math.sin(ang * 10) > 0.55;
        put(x, y, z, isTrim ? cGold(x, y, z) : (pleatDark ? cDeep(x, y, z) : cInd(x, y, z)), isTrim ? 2 : 1);
      }
    }
  }

  const out = buildCraftAssetHandle(SKIRT_ID, g, {
    lodLevel: lod,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...out, grid: g, materialKeys: SK_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
