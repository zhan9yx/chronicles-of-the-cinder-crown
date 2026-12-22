/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_watch_wool_capelet.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): City Watch Wool Capelet.
 * Short flared military shoulder capelet with scalloped lower hem, leather throat strap, brass lion badge + XPBD panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WCP_ID = 'c11_wda_hum_watch_wool_capelet';
const STEP = 0.01;
const CLEAR = 0.064;
const W_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const DRAPE = Object.freeze([
  Object.freeze({
    id: 'watch_wool_capelet_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, 0.02, -0.14]),
    widthM: 0.42,
    heightM: 0.46,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 8]),
    thicknessM: 0.007,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine']),
    stiffness: 0.85,
    damping: 0.24,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WCP_ID,
  entryId: WCP_ID,
  label: 'City Watch Wool Capelet',
  labelZh: '守夜队呢料短披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: DRAPE,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function watchColors(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const wool = normalizeHexNumber(src.primary, 0x2a3f59);
  const braid = normalizeHexNumber(src.secondary, 0x8f2c2c);
  const badge = normalizeHexNumber(src.metal, 0xdcb44a);
  const strap = normalizeHexNumber(src.leather, 0x452d1c);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(braid),
    accent: hexNumberToString(badge),
    metal: hexNumberToString(badge),
    leather: hexNumberToString(strap),
    hex: { wool, woolDark: scaleLinearHex(wool, 0.65), braid, badge, strap },
  };
}

export function build(options = {}) {
  const req = options && typeof options === 'object' ? options : {};
  const lod = req.lod === 1 ? 1 : 0;
  const pal = watchColors(req);
  const g = new VoxelCraftGrid(58, 36, 40, { voxelSizeMeters: STEP, materialKeys: W_MATS });
  const cWool = makeScaledPaint('silk', pal.hex.wool, STEP, { blendBase: 0.45 });
  const cDark = makeScaledPaint('silk', pal.hex.woolDark, STEP, { blendBase: 0.48 });
  const cBraid = makeScaledPaint('silk', pal.hex.braid, STEP, { blendBase: 0.36 });
  const cStrap = makeScaledPaint('timber', pal.hex.strap, STEP, { blendBase: 0.42 });
  const cBadge = makeScaledPaint('metal', pal.hex.badge, STEP, { blendBase: 0.24 });

  const cx = 29;
  const cz = 19;
  for (let y = 4; y <= 31; y += 1) {
    const frac = (31 - y) / 27;
    const rx = 11.4 + Math.pow(frac, 0.85) * 15.8;
    const rz = 10.6 + Math.pow(frac, 0.85) * 6.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const scallop = y <= 7 ? Math.sin(ang * 8) * 1.4 : 0;
        if (y - scallop < 4.5) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.3)) ** 2 + (dz / Math.max(2, rz - 2.3)) ** 2 < 1.0) continue;
        if (dz > 3 && y < 24 && Math.abs(dx) < 5.5 + frac * 6.5) continue;

        const isThroatStrap = dz > 0 && y >= 25 && y <= 27 && Math.abs(dx) <= 7.5;
        const isLionBadge = isThroatStrap && Math.abs(dx) <= 2.2;
        const isHemBraid = y <= 8 && dz < 4;
        const isShoulderPiping = y >= 29;
        let col = cWool(x, y, z);
        let m = 1;
        if (isLionBadge) { col = cBadge(x, y, z); m = 3; }
        else if (isThroatStrap) { col = cStrap(x, y, z); m = 2; }
        else if (isHemBraid || isShoulderPiping) { col = cBraid(x, y, z); m = 1; }
        else if (dz < 0 && Math.abs(dx) % 5 === 0) { col = cDark(x, y, z); m = 1; }
        if (x >= 2 && x < 56 && y >= 2 && y < 34 && z >= 2 && z < 38) g.set(x, y, z, col, m);
      }
    }
  }

  const handle = buildCraftAssetHandle(WCP_ID, g, {
    lodLevel: lod,
    id: WCP_ID,
    entryId: WCP_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: DRAPE,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: W_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
