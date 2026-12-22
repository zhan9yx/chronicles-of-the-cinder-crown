/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_horn_carved_cuff.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Carved Horn Temple Cuff.
 * Curved bone-ivory horn cuff clasping the right temple horn base with bronze filigree
 * collar bands, engraved turquoise rune inlays, and twin tension pins.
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

const CUFF_ID = 'c6_rc_horn_carved_cuff';
const VOX_SZ = 0.01;
const OFFSET_M = 0.025;
const CUFF_MATS = Object.freeze(['bone', 'bronze', 'crystal']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CUFF_ID,
  entryId: CUFF_ID,
  label: 'Carved Horn Temple Cuff',
  labelZh: '雕纹骨角额饰箍',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SZ,
  materialId: 'bone',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickCuffPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(d.primary, 0xe4dac0);
  const bronze = normalizeHexNumber(d.metal, 0x9c6e3d);
  const rune = normalizeHexNumber(d.accent, 0x3ec4b6);
  const aged = scaleLinearHex(ivory, 0.72);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(aged),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(scaleLinearHex(bronze, 0.68)),
    colors: { ivory, aged, bronze, brLite: scaleLinearHex(bronze, 1.28), rune },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lodNum = cfg.lod === 1 ? 1 : 0;
  const pal = pickCuffPalette(cfg);

  const canvas = new VoxelCraftGrid(36, 22, 34, {
    voxelSizeMeters: VOX_SZ,
    materialKeys: CUFF_MATS,
  });

  const pIvory = makeScaledPaint('plaster', pal.colors.ivory, VOX_SZ, { blendBase: 0.24 });
  const pAged = makeScaledPaint('plaster', pal.colors.aged, VOX_SZ, { blendBase: 0.28 });
  const pBronze = makeScaledPaint('metal', pal.colors.bronze, VOX_SZ, { blendBase: 0.20 });
  const pBrLite = makeScaledPaint('metal', pal.colors.brLite, VOX_SZ, { blendBase: 0.16 });
  const pRune = makeScaledPaint('glaze', pal.colors.rune, VOX_SZ, { blendBase: 0.18 });

  const originX = 18;
  const originZ = 16;
  // Open horseshoe brow circlet wrapping temples and forehead
  for (let angle = -180; angle <= 180; angle += 1) {
    const rad = (angle * Math.PI) / 180;
    const radX = 13.0;
    const radZ = 12.6;
    const vx = Math.round(originX + Math.sin(rad) * radX);
    const vz = Math.round(originZ + Math.cos(rad) * radZ);
    const baseH = 11 + Math.round(Math.cos(rad * 2) * 0.8);
    canvas.set(vx, baseH, vz, pBronze(vx, baseH, vz), 2);
    canvas.set(vx, baseH + 1, vz, pIvory(vx, baseH + 1, vz), 1);
    if (Math.abs(angle) % 24 < 6) {
      canvas.set(vx, baseH + 1, vz, pRune(vx, baseH + 1, vz), 3);
    }
    if (angle % 30 === 0) {
      canvas.set(vx, baseH + 2, vz, pBrLite(vx, baseH + 2, vz), 2);
    }
  }

  // Sculpted carved horn cuff mounted asymmetrically on the right (+X) temple sweeping upward
  for (let t = 0; t <= 12; t += 1) {
    const sx = originX + 10 + Math.round(t * 0.48);
    const sy = 12 + Math.round(t * 0.58);
    const sz = originZ + 4 - Math.round(t * 0.35);
    const isBand = t === 2 || t === 7 || t === 11;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 2) continue;
        const tx = sx + dx;
        const ty = sy;
        const tz = sz + dz;
        if (isBand) {
          canvas.set(tx, ty, tz, t === 7 ? pRune(tx, ty, tz) : pBronze(tx, ty, tz), t === 7 ? 3 : 2);
        } else {
          canvas.set(tx, ty, tz, dx === -1 ? pAged(tx, ty, tz) : pIvory(tx, ty, tz), 1);
        }
      }
    }
  }

  // Twin side tension pins on the opposite left (-X) temple for visual counterbalance
  for (let z = originZ + 2; z <= originZ + 6; z += 1) {
    canvas.set(originX - 13, 12, z, pBrLite(originX - 13, 12, z), 2);
    canvas.set(originX - 13, 13, z, z === originZ + 4 ? pRune(originX - 13, 13, z) : pAged(originX - 13, 13, z), z === originZ + 4 ? 3 : 1);
  }

  const asset = buildCraftAssetHandle(CUFF_ID, canvas, {
    lodLevel: lodNum,
    id: CUFF_ID,
    entryId: CUFF_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'bone',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SZ },
  });

  return {
    ...asset,
    grid: canvas,
    materialKeys: CUFF_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SZ },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
