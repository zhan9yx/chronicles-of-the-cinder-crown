/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_hem_wrapped_linen_sarong.js
 * Wave-15A V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Wrapped Linen Sarong.
 * Sun-bleached coastal linen wrap sarong with indigo-terracotta woven batik hem bands,
 * knotted side waist-tie, deep >=50% lateral stride slits, and full 0.88/1.00/1.14 clearance.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SARONG_ID = 'c7_cloth_hem_wrapped_linen_sarong';
const VS = 0.01;
const GAP = 0.022;
const SARONG_MATS = Object.freeze(['fabric', 'silk', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SARONG_ID,
  entryId: SARONG_ID,
  label: 'Wrapped Linen Sarong',
  labelZh: '亚麻缠腰沙龙裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sarongSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(dp.primary, 0xe2d5b8);
  const indigo = normalizeHexNumber(dp.secondary, 0x2c4e74);
  const terra = normalizeHexNumber(dp.accent, 0xb85432);
  const cord = normalizeHexNumber(dp.leather, 0x6b4b32);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(terra),
    metal: hexNumberToString(0xc8a454),
    leather: hexNumberToString(cord),
    v: { linen, linenSh: scaleLinearHex(linen, 0.80), indigo, terra, cord },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = sarongSwatches(cfg);
  const grid = new VoxelCraftGrid(50, 48, 42, { voxelSizeMeters: VS, materialKeys: SARONG_MATS });

  const cLin = makeScaledPaint('silk', pal.v.linen, VS, { blendBase: 0.40 });
  const cLinSh = makeScaledPaint('silk', pal.v.linenSh, VS, { blendBase: 0.44 });
  const cInd = makeScaledPaint('silk', pal.v.indigo, VS, { blendBase: 0.42 });
  const cTer = makeScaledPaint('silk', pal.v.terra, VS, { blendBase: 0.40 });
  const cCord = makeScaledPaint('timber', pal.v.cord, VS, { blendBase: 0.44 });

  const cx = 25;
  const cz = 21;

  // Wrapped asymmetric coastal sarong (y=5..43) with generous 1.14 pelvis clearance (rx>=19.2, rz>=14.8)
  for (let y = 5; y <= 43; y += 1) {
    const drop = (43 - y) / 38;
    const rx = 19.2 + drop * 2.8;
    const rz = 14.8 + drop * 2.2;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Real G-OPT12 open lateral stride slits on left & right spanning bottom 55% (y=5..26)
      if (y <= 26 && Math.abs(sa) < 0.34 && Math.abs(ca) > 0.72) continue;

      const wrapFold = sa > 0 && ca > 0 ? 1.2 : 0;
      const ripple = Math.sin(a * 8 + drop * 2.0) * (drop * 0.65);
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx + wrapFold + ripple - w));
        const pz = Math.round(cz + sa * (rz + wrapFold + ripple - w));
        if (px < 2 || px >= 48 || pz < 2 || pz >= 40) continue;

        const isSash = y >= 37;
        const isBatikInd = y >= 8 && y <= 13;
        const isBatikTer = y === 6 || y === 7 || y === 14 || (isBatikInd && (px + y) % 4 === 0);
        const isDiagWrap = sa > 0.25 && Math.abs((px - cx) - (y - 24) * 0.45) <= 1.5;

        if (isSash) {
          const isTie = y >= 39 && y <= 41;
          grid.set(px, y, pz, isTie ? cCord(px, y, pz) : cInd(px, y, pz), isTie ? 3 : 2);
        } else if (isBatikTer) {
          grid.set(px, y, pz, cTer(px, y, pz), 2);
        } else if (isBatikInd) {
          grid.set(px, y, pz, cInd(px, y, pz), 2);
        } else {
          grid.set(px, y, pz, isDiagWrap || sa < -0.4 ? cLinSh(px, y, pz) : cLin(px, y, pz), 1);
        }
      }
    }
  }

  // Knotted hip sash bow at front-right waist (y=28..40, +X/+Z)
  for (let k = 0; k <= 10; k += 1) {
    const ky = 39 - k;
    const kx = Math.round(cx + 14 + Math.sin(k * 0.4) * 1.4);
    const kz = Math.round(cz + 11 + (k < 4 ? 1.5 : 0.8));
    for (let dx = -1; dx <= 1; dx += 1) {
      if (kx + dx < 48 && kz < 40) {
        grid.set(kx + dx, ky, kz, k >= 8 ? cTer(kx + dx, ky, kz) : cInd(kx + dx, ky, kz), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(SARONG_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: SARONG_ID,
    entryId: SARONG_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: SARONG_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
