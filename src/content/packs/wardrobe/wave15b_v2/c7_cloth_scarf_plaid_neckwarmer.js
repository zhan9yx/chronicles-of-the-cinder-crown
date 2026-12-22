/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_scarf_plaid_neckwarmer.js
 * Wave-15B V2 Handcrafted Upper Scarf (G-OPT13, L3): Plaid Neckwarmer Shawl.
 * Highland tartan plaid turtleneck neckwarmer flaring into a diamond-pointed fringed shoulder poncho.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PLAID_ID = 'c7_cloth_scarf_plaid_neckwarmer';
const CELL = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PLAID_CLOTH = Object.freeze([
  Object.freeze({
    id: 'plaid_neckwarmer_point',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, 0.135]),
    widthM: 0.34,
    heightM: 0.28,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 8]),
    thicknessM: 0.012,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.64,
    damping: 0.24,
    windDrag: 0.46,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PLAID_ID,
  entryId: PLAID_ID,
  label: 'Plaid Neckwarmer Shawl',
  labelZh: '格子护颈围脖',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PLAID_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const forest = normalizeHexNumber(dp.primary, 0x264d36);
  const crimson = normalizeHexNumber(dp.secondary, 0x9e2b31);
  const mustard = normalizeHexNumber(dp.accent, 0xd9a83c);
  const navy = normalizeHexNumber(dp.leather, 0x1d2d45);

  const pal = {
    primary: hexNumberToString(forest),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(mustard),
    metal: hexNumberToString(mustard),
    leather: hexNumberToString(navy),
  };

  // Wide flared shoulder shawl poncho clearing 1.14 (rx >= 19.0, rz >= 14.2), open vertical center axis
  const vg = new VoxelCraftGrid(48, 38, 36, { voxelSizeMeters: CELL, materialKeys: MATS });
  const cForest = makeScaledPaint('silk', forest, CELL, { blendBase: 0.44 });
  const cCrim = makeScaledPaint('silk', crimson, CELL, { blendBase: 0.4 });
  const cMustard = makeScaledPaint('silk', mustard, CELL, { blendBase: 0.34 });
  const cNavy = makeScaledPaint('silk', navy, CELL, { blendBase: 0.46 });
  const cPin = makeScaledPaint('metal', scaleLinearHex(mustard, 1.15), CELL, { blendBase: 0.22 });

  const cx = 24;
  const cz = 18;

  // Tall folded tartan turtleneck collar (y=24..34) flaring into diamond-pointed shoulder shawl (y=6..23)
  for (let y = 6; y <= 34; y += 1) {
    const isCollar = y >= 24;
    let rx = 19.6;
    let rz = 14.6;
    if (isCollar) {
      const f = (y - 24) / 10;
      rx = 12.2 + Math.sin(f * Math.PI) * 1.4;
      rz = 10.6 + Math.sin(f * Math.PI) * 1.2;
    } else {
      const f = (24 - y) / 18;
      rx = 12.4 + Math.min(1, f * 1.4) * 7.6;
      rz = 10.8 + Math.min(1, f * 1.4) * 4.2;
    }

    const wall = isCollar ? 2.5 : 2.3;
    for (let z = 2; z <= 33; z += 1) {
      for (let x = 2; x <= 45; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Diamond-pointed handkerchief hem: deepest point at front (+z) and back (-z), raised over arms
        if (!isCollar) {
          const ang = Math.atan2(dz, dx);
          const pointFloor = 6 + Math.abs(Math.cos(ang)) * 11.5;
          if (y < pointFloor) continue;
        }

        // Authentic Highland tartan weave pattern
        const vBand = Math.abs(dx) % 8;
        const hBand = y % 8;
        const isGoldLine = vBand === 4 || hBand === 4;
        const isRedBand = (vBand <= 1) || (hBand <= 1);
        const isNavyCross = (vBand === 6 || hBand === 6);
        const isPin = dz > 8 && Math.abs(dx - 5) <= 1.5 && y >= 24 && y <= 27;

        if (isPin) {
          vg.set(x, y, z, cPin(x, y, z), 3);
        } else if (isGoldLine) {
          vg.set(x, y, z, cMustard(x, y, z), 2);
        } else if (isRedBand) {
          vg.set(x, y, z, cCrim(x, y, z), 1);
        } else if (isNavyCross) {
          vg.set(x, y, z, cNavy(x, y, z), 1);
        } else {
          vg.set(x, y, z, cForest(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(PLAID_ID, vg, {
    lodLevel: lod,
    id: PLAID_ID,
    entryId: PLAID_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: PLAID_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: PLAID_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
