/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_tiefling_crimson_festshawl.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Tiefling Crimson Festshawl.
 * Asymmetric festival brocade shoulder shawl with diagonal sweeping back panel,
 * gold crescent brooch, and knotted diamond-fringed hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHAWL_ID = 'c11_wdb_tiefling_crimson_festshawl';
const STEP = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const FEST_CLOTH = Object.freeze([Object.freeze({
  id: 'tiefling_festshawl_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.08]),
  widthM: 0.46,
  heightM: 0.48,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 9]),
  thicknessM: 0.012,
  minClearanceM: 0.054,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.62,
  damping: 0.22,
  windDrag: 0.44,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SHAWL_ID,
  entryId: SHAWL_ID,
  label: 'Tiefling Crimson Festshawl',
  labelZh: '提夫林绯红节庆披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_drape', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: FEST_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function festColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x9b1f2e);
  const plum = normalizeHexNumber(dp.secondary, 0x4b1526);
  const gold = normalizeHexNumber(dp.metal, 0xe2b446);
  const amber = normalizeHexNumber(dp.accent, 0xc86428);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(plum),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3e221b),
    c: { crimson, crimsonHi: scaleLinearHex(crimson, 1.2), plum, gold, amber },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = festColors(cfg);
  const grid = new VoxelCraftGrid(58, 52, 42, { voxelSizeMeters: STEP, materialKeys: MATS });

  const paintCrim = makeScaledPaint('silk', pal.c.crimson, STEP, { blendBase: 0.42 });
  const paintHi = makeScaledPaint('silk', pal.c.crimsonHi, STEP, { blendBase: 0.38 });
  const paintPlum = makeScaledPaint('silk', pal.c.plum, STEP, { blendBase: 0.46 });
  const paintGold = makeScaledPaint('metal', pal.c.gold, STEP, { blendBase: 0.22 });
  const paintAmb = makeScaledPaint('silk', pal.c.amber, STEP, { blendBase: 0.40 });

  const midX = 29;
  const midZ = 22;

  // Asymmetric diagonal wrap shawl: shorter on right hip, cascading lower on left back
  let y = 48;
  while (y >= 8) {
    const progress = (48 - y) / 40;
    const widthHalf = 19.5 + Math.sin(progress * Math.PI * 0.8) * 6.5;
    const depthBack = 14.0 + progress * 4.5;
    const depthFront = 13.0 - progress * 2.5;
    const steps = Math.ceil((2 * Math.PI * 26) / 0.35);

    for (let k = 0; k < steps; k += 1) {
      const ang = (k / steps) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // Asymmetric diagonal hem cut: rises higher on +X front right
      const diagFloor = 10 + Math.max(0, cosA * 10 + sinA * 8);
      if (y < diagFloor) continue;
      // Open front chest below brooch
      if (sinA > 0.35 && y < 38) continue;

      const rZ = sinA < 0 ? depthBack : depthFront;
      const ripple = Math.sin(ang * 7 + progress * 2.4) * (progress * 1.1);
      for (let layer = 0; layer < 2; layer += 1) {
        const px = Math.round(midX + cosA * (widthHalf + ripple - layer * 1.1));
        const pz = Math.round(midZ + sinA * (rZ + ripple - layer * 1.1));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 40) continue;

        const isFringe = y <= diagFloor + 2.2;
        const isBrooch = sinA > 0.65 && y >= 40 && y <= 45 && Math.abs(px - (midX - 5)) <= 3;
        const isMotif = !isFringe && ((Math.abs(px - midX) + y) % 9 === 0);
        const col = isBrooch || isFringe
          ? paintGold(px, y, pz)
          : isMotif
            ? paintAmb(px, y, pz)
            : (y > 43 ? paintPlum(px, y, pz) : (sinA < -0.5 ? paintHi(px, y, pz) : paintCrim(px, y, pz)));
        grid.set(px, y, pz, col, isBrooch || isFringe ? 3 : (y > 43 ? 2 : 1));
      }
    }
    y -= 1;
  }

  const handle = buildCraftAssetHandle(SHAWL_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: SHAWL_ID,
    entryId: SHAWL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'silk',
    clothParts: FEST_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid,
    clothParts: FEST_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
