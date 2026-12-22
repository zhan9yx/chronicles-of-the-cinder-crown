/**
 * @file src/content/packs/wardrobe/wave15a_v2/c5_wrd_face_embroidered_dust_bandana_kerchief.js
 * Wave-15A V2 Handcrafted Face Accessory (G-OPT1, L2): Embroidered Dust Bandana Kerchief.
 * Desert caravan triangular lower-face dust mask kerchief with geometric gold-indigo embroidery
 * and continuous pleated rear tie-knot wrapping cleanly around the nape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KERCHIEF_ID = 'c5_wrd_face_embroidered_dust_bandana_kerchief';
const STEP = 0.01;
const OFFSET = 0.018;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: KERCHIEF_ID,
  entryId: KERCHIEF_ID,
  label: 'Embroidered Dust Bandana Kerchief',
  labelZh: '刺绣防沙面巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['rear_tie_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function desertBandanaColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const rust = normalizeHexNumber(s.primary, 0xa8462c);
  const indigo = normalizeHexNumber(s.secondary, 0x284366);
  const sand = normalizeHexNumber(s.accent, 0xe2c78e);
  const gold = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(sand),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x523424),
    c: { rust, rustDk: scaleLinearHex(rust, 0.70), indigo, sand, gold },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = desertBandanaColors(cfg);
  const grid = new VoxelCraftGrid(32, 24, 30, { voxelSizeMeters: STEP, materialKeys: MATS });

  const cRust = makeScaledPaint('silk', pal.c.rust, STEP, { blendBase: 0.42 });
  const cRustDk = makeScaledPaint('silk', pal.c.rustDk, STEP, { blendBase: 0.46 });
  const cInd = makeScaledPaint('silk', pal.c.indigo, STEP, { blendBase: 0.44 });
  const cSand = makeScaledPaint('silk', pal.c.sand, STEP, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.c.gold, STEP, { blendBase: 0.24 });

  const cx = 16;
  const cz = 14;

  // Continuous lower-face triangular kerchief wrap (y=4..18) dipping to sharp chin point in front (+Z)
  for (let y = 4; y <= 18; y += 1) {
    const steps = Math.ceil((2 * Math.PI * 12) / 0.35);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      // Triangular bandana silhouette: highest over nose bridge (+Z, y=18), dipping down to y=4 at chin (+Z), narrow band (y=12..16) at rear nape (-Z)
      const minY = sa > 0 ? 4 + (1 - sa) * 8.5 : 12.2;
      const maxY = sa > 0 ? 16.5 + sa * 1.8 : 15.8;
      if (y < minY || y > maxY) continue;

      const foldWave = Math.sin(y * 1.1) * 0.45;
      const rx = 11.2 + foldWave;
      const rz = 10.8 + (sa > 0 ? (18 - y) * 0.14 : 0) + foldWave;
      for (let t = 0; t < 2; t += 1) {
        const px = Math.round(cx + ca * (rx - t));
        const pz = Math.round(cz + sa * (rz - t));
        if (px < 2 || px >= 30 || pz < 2 || pz >= 28) continue;

        const isTopBorder = y >= maxY - 1.2;
        const isBottomEdge = y <= minY + 1.2;
        const isZigzag = sa > 0.2 && Math.abs(((px - cx) + y) % 6 - 3) <= 0.6;
        const isGoldDot = sa > 0.5 && y === 11 && Math.abs(px - cx) % 4 === 0;
        const col = isGoldDot
          ? cGold(px, y, pz)
          : isTopBorder || isBottomEdge
            ? cInd(px, y, pz)
            : isZigzag
              ? cSand(px, y, pz)
              : (y % 4 === 0 ? cRustDk(px, y, pz) : cRust(px, y, pz));
        grid.set(px, y, pz, col, isGoldDot ? 3 : isTopBorder || isBottomEdge ? 2 : 1);
      }
    }
  }

  // Sculpted rear bandana knot & short twin trailing knot-tails at nape (-Z)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.4) {
        grid.set(cx + dx, 14 + dy, cz - 11, cInd(cx + dx, 14 + dy, cz - 11), 2);
        grid.set(cx + dx, 14 + dy, cz - 12, cRust(cx + dx, 14 + dy, cz - 12), 1);
      }
    }
  }
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 5; k += 1) {
      const tx = Math.round(cx + sgn * (1.2 + k * 0.65));
      const ty = 13 - k;
      const tz = cz - 11;
      grid.set(tx, ty, tz, k === 5 ? cGold(tx, ty, tz) : cRustDk(tx, ty, tz), k === 5 ? 3 : 1);
      grid.set(tx, ty, tz - 1, cRust(tx, ty, tz - 1), 1);
    }
  }

  const handle = buildCraftAssetHandle(KERCHIEF_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: KERCHIEF_ID,
    entryId: KERCHIEF_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
