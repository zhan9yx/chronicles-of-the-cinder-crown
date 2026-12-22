/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_rc_face_angled_eyepatch.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Angled Corsair Leather Eyepatch.
 * Asymmetric left-eye tilted boiled-leather patch with diagonal crown-to-cheek strap,
 * crimson cross-stitch border, and silver corner rivets.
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

const PATCH_ID = 'c6_rc_face_angled_eyepatch';
const STEP_M = 0.01;
const CLEAR_M = 0.024;
const PATCH_KEYS = Object.freeze(['leather', 'cloth', 'metal']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PATCH_ID,
  entryId: PATCH_ID,
  label: 'Angled Corsair Leather Eyepatch',
  labelZh: '斜裁海盗皮革眼罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePatchTones(config) {
  const src = config?.dyePalette && typeof config.dyePalette === 'object' ? config.dyePalette : {};
  const hide = normalizeHexNumber(src.leather, 0x3b261a);
  const strap = normalizeHexNumber(src.primary, 0x5c3a26);
  const stitch = normalizeHexNumber(src.accent, 0xb8372e);
  const stud = normalizeHexNumber(src.metal, 0xcad0d6);
  return {
    primary: hexNumberToString(strap),
    secondary: hexNumberToString(scaleLinearHex(hide, 0.85)),
    accent: hexNumberToString(stitch),
    metal: hexNumberToString(stud),
    leather: hexNumberToString(hide),
    rgb: {
      hide,
      hideDark: scaleLinearHex(hide, 0.65),
      strap,
      stitch,
      stud,
    },
  };
}

export function build(params = {}) {
  const opt = params && typeof params === 'object' ? params : {};
  const detail = opt.lod === 1 ? 1 : 0;
  const tones = resolvePatchTones(opt);

  const grid = new VoxelCraftGrid(34, 20, 32, {
    voxelSizeMeters: STEP_M,
    materialKeys: PATCH_KEYS,
  });

  const paintHide = makeScaledPaint('fur', tones.rgb.hide, STEP_M, { blendBase: 0.28 });
  const paintDark = makeScaledPaint('fur', tones.rgb.hideDark, STEP_M, { blendBase: 0.30 });
  const paintStrap = makeScaledPaint('fur', tones.rgb.strap, STEP_M, { blendBase: 0.25 });
  const paintStitch = makeScaledPaint('silk', tones.rgb.stitch, STEP_M, { blendBase: 0.22 });
  const paintStud = makeScaledPaint('metal', tones.rgb.stud, STEP_M, { blendBase: 0.16 });

  const midX = 17;
  const midZ = 15;
  // Diagonal strap wrapping around cranium from upper right brow down behind left ear
  for (let deg = 0; deg < 360; deg += 1) {
    const rad = (deg * Math.PI) / 180;
    const rx = 12.8;
    const rz = 12.4;
    const px = Math.round(midX + Math.sin(rad) * rx);
    const pz = Math.round(midZ + Math.cos(rad) * rz);
    const py = Math.round(11 + Math.sin(rad - 0.55) * 3.1);
    if (py >= 2 && py < 18) {
      grid.set(px, py, pz, paintStrap(px, py, pz), 1);
      if (deg % 14 === 0) {
        grid.set(px, py, pz, paintDark(px, py, pz), 1);
      }
      if (py + 1 < 18 && deg >= 25 && deg <= 325) {
        const useStitch = deg % 18 < 4;
        grid.set(px, py + 1, pz, useStitch ? paintStitch(px, py + 1, pz) : paintStrap(px, py + 1, pz), useStitch ? 2 : 1);
      }
    }
  }

  // Tilted shield-shaped leather patch covering the left eye (-X side on +Z front)
  const eyeX = midX - 5;
  const eyeY = 9;
  const eyeZ = midZ + 12;
  for (let row = -4; row <= 4; row += 1) {
    for (let col = -5; col <= 4; col += 1) {
      const tiltX = col * 0.92 + row * 0.28;
      const tiltY = -col * 0.28 + row * 1.05;
      const shapeDist = (tiltX * tiltX) / 14.5 + (tiltY * tiltY) / 10.2;
      if (shapeDist <= 1.0) {
        const gx = eyeX + col;
        const gy = eyeY + row;
        const edge = shapeDist > 0.68;
        grid.set(gx, gy, eyeZ, edge ? paintDark(gx, gy, eyeZ) : paintHide(gx, gy, eyeZ), 1);
        grid.set(gx, gy, eyeZ + 1, edge ? paintStitch(gx, gy, eyeZ + 1) : paintHide(gx, gy, eyeZ + 1), edge ? 2 : 1);
      }
    }
  }

  // Corner silver rivets and strap tie knot on back
  const rivetCoords = [
    [eyeX - 3, eyeY + 2, eyeZ + 2],
    [eyeX + 2, eyeY + 1, eyeZ + 2],
    [eyeX - 1, eyeY - 3, eyeZ + 2],
  ];
  for (const [rx, ry, rz] of rivetCoords) {
    grid.set(rx, ry, rz, paintStud(rx, ry, rz), 3);
  }
  for (let dy = -1; dy <= 1; dy += 1) {
    grid.set(midX - 1, 10 + dy, midZ - 12, paintStud(midX - 1, 10 + dy, midZ - 12), 3);
    grid.set(midX, 10 + dy, midZ - 12, paintDark(midX, 10 + dy, midZ - 12), 1);
    grid.set(midX + 1, 10 + dy, midZ - 12, paintDark(midX + 1, 10 + dy, midZ - 12), 1);
  }
  grid.set(midX, 11, midZ - 12, paintStrap(midX, 11, midZ - 12), 1);

  const handle = buildCraftAssetHandle(PATCH_ID, grid, {
    lodLevel: detail,
    id: PATCH_ID,
    entryId: PATCH_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    grid,
    materialKeys: PATCH_KEYS,
    dyePalette: tones,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export function buildVisual(params = {}) {
  return build(params);
}

export default ASSET_ENTRY;
