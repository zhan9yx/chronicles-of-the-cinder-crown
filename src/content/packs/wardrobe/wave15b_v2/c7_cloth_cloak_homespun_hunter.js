/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cloak_homespun_hunter.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Homespun Hunter Cloak.
 * Forest-olive coarse-woven poncho-cloak draped asymmetrically with stitched leather shoulder patch and bone toggle pin.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HOME_ID = 'c7_cloth_cloak_homespun_hunter';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'leather', 'bone']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const HOME_CLOTH = Object.freeze([
  Object.freeze({
    id: 'homespun_hunter_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([-0.02, 0.0, -0.09]),
    widthM: 0.44,
    heightM: 0.50,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.016,
    minClearanceM: 0.056,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.72,
    damping: 0.25,
    windDrag: 0.36,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HOME_ID,
  entryId: HOME_ID,
  label: 'Homespun Hunter Cloak',
  labelZh: '手织猎人斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: HOME_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const olive = normalizeHexNumber(dp.primary, 0x4a5d3f);
  const tan = normalizeHexNumber(dp.secondary ?? dp.leather, 0x8b6c46);
  const bone = normalizeHexNumber(dp.accent, 0xd9d0be);

  const pal = {
    primary: hexNumberToString(olive),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(0x887d68),
    leather: hexNumberToString(tan),
  };

  const vg = new VoxelCraftGrid(58, 56, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cOlive = makeScaledPaint('silk', olive, U, { blendBase: 0.46 });
  const cOliveD = makeScaledPaint('silk', scaleLinearHex(olive, 0.68), U, { blendBase: 0.48 });
  const cTan = makeScaledPaint('timber', tan, U, { blendBase: 0.42 });
  const cTanD = makeScaledPaint('timber', scaleLinearHex(tan, 0.72), U, { blendBase: 0.44 });
  const cBone = makeScaledPaint('timber', bone, U, { blendBase: 0.3 });

  const cx = 29;
  const cz = 20;

  // Asymmetric hunter poncho-cloak: wraps forward over left bow-arm (-x) and stays high/clear on right draw-arm (+x)
  for (let y = 5; y <= 50; y += 1) {
    const f = (50 - y) / 45;
    const rx = 17.5 + f * 7.2;
    const rz = 12.6 + f * 4.5;
    const maxR = Math.max(rx, rz);
    // Asymmetric front opening shifted to right (+x) for archer clearance
    const startA = Math.PI * 0.25 + (y < 42 ? 0.35 : 0);
    const endA = Math.PI * 2.18;
    const steps = Math.ceil((endA - startA) / (0.35 / maxR));

    for (let i = 0; i <= steps; i += 1) {
      const th = startA + (i / steps) * (endA - startA);
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      // Higher cutaway over right arm (+x), lower trail over left & back
      const hemFloor = 6 + Math.max(0, ca) * 16 + (sa > 0.3 && ca < 0 ? 8 : 0);
      if (y < hemFloor) continue;

      const homespunWave = Math.sin(th * 9 + f * 3) * 0.55;
      for (let t = 0; t < 3; t += 1) {
        const px = Math.round(cx + ca * (rx + homespunWave - t * 0.85));
        const pz = Math.round(cz + sa * (rz + homespunWave - t * 0.85));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 38) continue;

        const isLeftPatch = ca < -0.45 && y >= 34 && y <= 46;
        const isFringe = y <= hemFloor + 2 && (i % 3 !== 0);
        const isWeaveStripe = (y % 7 === 0) || (i % 18 === 0);
        const isCollarTrim = y >= 48;

        if (isLeftPatch) {
          vg.set(px, y, pz, (y === 34 || y === 46) ? cTanD(px, y, pz) : cTan(px, y, pz), 2);
        } else if (isFringe || isCollarTrim) {
          vg.set(px, y, pz, cTan(px, y, pz), 2);
        } else {
          vg.set(px, y, pz, (t === 2 || isWeaveStripe) ? cOliveD(px, y, pz) : cOlive(px, y, pz), 1);
        }
      }
    }
  }

  // Right-collarbone leather tie-bridge & carved bone toggle pin
  for (let dx = -4; dx <= 12; dx += 1) {
    const py = Math.round(45 - dx * 0.15);
    const pz = Math.round(cz + 12.2 - (dx * dx) * 0.03);
    for (let dy = -1; dy <= 1; dy += 1) {
      const isPin = Math.abs(dx - 5) <= 2 && dy === 0;
      vg.set(cx + dx, py + dy, pz, isPin ? cBone(cx + dx, py + dy, pz) : cTanD(cx + dx, py + dy, pz), isPin ? 3 : 2);
      vg.set(cx + dx, py + dy, pz - 1, cTanD(cx + dx, py + dy, pz - 1), 2);
    }
  }

  const handle = buildCraftAssetHandle(HOME_ID, vg, {
    lodLevel: lod,
    id: HOME_ID,
    entryId: HOME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: HOME_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: HOME_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
