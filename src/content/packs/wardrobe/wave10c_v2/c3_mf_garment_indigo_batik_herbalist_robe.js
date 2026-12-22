/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_mf_garment_indigo_batik_herbalist_robe.js
 * Wave-10C V2 Handcrafted Upper Outfit Split Robe (G-OPT12, L2): Indigo Batik Herbalist Robe.
 * Wrap-front indigo herbalist robe with white batik botanical hem motifs, flowing wide sleeves, real lateral slits.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const IBH_ID = 'c3_mf_garment_indigo_batik_herbalist_robe';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'silk', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: IBH_ID,
  entryId: IBH_ID,
  label: 'Indigo Batik Herbalist Robe',
  labelZh: '靛蓝蜡染草药师开衩袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function batikPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x26385e);
  const batik = normalizeHexNumber(s.secondary, 0xd8dfd8);
  const sash = normalizeHexNumber(s.leather, 0x5c3e26);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(batik),
    accent: hexNumberToString(0x7ca68c),
    metal: hexNumberToString(0xbca060),
    leather: hexNumberToString(sash),
    b: { indigo, batik, sash },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = batikPalette(o);
  const g = new VoxelCraftGrid(64, 90, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cIndigo = makeScaledPaint('silk', pal.b.indigo, VS, { blendBase: 0.42 });
  const cBatik = makeScaledPaint('silk', pal.b.batik, VS, { blendBase: 0.34 });
  const cSash = makeScaledPaint('timber', pal.b.sash, VS, { blendBase: 0.44 });

  const cx = 32;
  const cz = 19;
  for (let y = 4; y <= 85; y += 1) {
    const inSkirt = y <= 44;
    const f = inSkirt ? (44 - y) / 40 : (y - 44) / 41;
    const rx = inSkirt ? 15.6 + f * 5.2 : 15.6 + Math.sin(f * Math.PI * 0.85) * 1.4;
    const rz = inSkirt ? 12.2 + f * 3.8 : 12.0 + Math.sin(f * Math.PI * 0.8) * 1.0;
    const inSlit = y <= 34;
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 11; x <= 53; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        if (inSlit && Math.abs(dz) <= 4.0 && Math.abs(dx) > rx - 6.0) continue;
        if (y >= 81 && Math.hypot(dx, dz) < 7.5) continue;
        const isBatik = (y <= 15 && ((x + y) % 5 === 0 || (x - y + 60) % 5 === 0)) || (y >= 72 && y <= 75 && dz > 8 && Math.abs(dx) < 8);
        const isSash = y >= 43 && y <= 47;
        g.set(x, y, z, isSash ? cSash(x, y, z) : (isBatik ? cBatik(x, y, z) : cIndigo(x, y, z)), isSash ? 3 : (isBatik ? 2 : 1));
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 18; k += 1) {
      const sx = cx + s * (14.2 + k * 0.82);
      const sy = 77.0 - k * 1.0;
      const rr = 6.2 + k * 0.14; // Wide flowing apothecary cuffs
      for (let dy = -9; dy <= 9; dy += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(cz + dz), k >= 16 ? cBatik(sx, sy + dy, cz + dz) : cIndigo(sx, sy + dy, cz + dz), k >= 16 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(IBH_ID, g, {
    lodLevel: lod,
    id: IBH_ID,
    entryId: IBH_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B'],
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'spine', 'chest', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
