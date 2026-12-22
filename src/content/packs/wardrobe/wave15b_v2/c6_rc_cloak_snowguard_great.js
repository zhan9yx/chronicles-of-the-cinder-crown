/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_snowguard_great.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Snowguard Greatcloak.
 * Heavy storm-slate winter greatcloak with broad cream wolf-fur mantle, deep vertical pleats, and double leather throat straps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GREAT_ID = 'c6_rc_cloak_snowguard_great';
const V = 0.01;
const OFF_M = 0.064;
const MAT_KEYS = Object.freeze(['fabric', 'fur', 'leather', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const GREAT_CLOTH = Object.freeze([
  Object.freeze({
    id: 'snowguard_greatcloak_skirt',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.10]),
    widthM: 0.56,
    heightM: 0.68,
    pinnedEdge: 'top',
    gridSize: Object.freeze([10, 12]),
    thicknessM: 0.022,
    minClearanceM: 0.06,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.8,
    damping: 0.3,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GREAT_ID,
  entryId: GREAT_ID,
  label: 'Snowguard Greatcloak',
  labelZh: '雪卫厚绒大氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: GREAT_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const slate = normalizeHexNumber(dp.primary, 0x3b4d5e);
  const snow = normalizeHexNumber(dp.secondary, 0xdcd8cc);
  const hide = normalizeHexNumber(dp.leather, 0x3d2a20);
  const steel = normalizeHexNumber(dp.metal, 0x9aa4ae);

  const pal = {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(snow),
    accent: hexNumberToString(steel),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(hide),
  };

  const vg = new VoxelCraftGrid(64, 74, 46, { voxelSizeMeters: V, materialKeys: MAT_KEYS });
  const cSlate = makeScaledPaint('silk', slate, V, { blendBase: 0.44 });
  const cSlateD = makeScaledPaint('silk', scaleLinearHex(slate, 0.62), V, { blendBase: 0.46 });
  const cFur = makeScaledPaint('fur', snow, V, { blendBase: 0.34 });
  const cFurD = makeScaledPaint('fur', scaleLinearHex(snow, 0.8), V, { blendBase: 0.38 });
  const cHide = makeScaledPaint('timber', hide, V, { blendBase: 0.42 });
  const cSteel = makeScaledPaint('metal', steel, V, { blendBase: 0.24 });

  const cx = 32;
  const cz = 24;

  // Wide bell-flared winter greatcloak with deep box pleats (y=4..56)
  for (let y = 4; y <= 56; y += 1) {
    const f = (56 - y) / 52;
    const rx = 20.5 + f * 9.0;
    const rz = 13.8 + f * 6.5;
    for (let z = 3; z <= 40; z += 1) {
      for (let x = 2; x <= 61; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Wide open front for winter strides
        if (dz > 3.5 && Math.abs(dx) < 11.5) continue;
        const ang = Math.atan2(dz, dx);
        const pleat = Math.cos(ang * 10) * (0.4 + f * 1.1);
        const rxe = rx + pleat;
        const rze = rz + pleat * 0.8;
        const out = (dx / rxe) ** 2 + (dz / rze) ** 2;
        const inn = (dx / (rxe - 2.8)) ** 2 + (dz / (rze - 2.8)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isFurTrim = y <= 7;
        const inFold = pleat < -0.2;
        const col = isFurTrim ? cFur(x, y, z) : (inFold ? cSlateD(x, y, z) : cSlate(x, y, z));
        vg.set(x, y, z, col, isFurTrim ? 2 : 1);
      }
    }
  }

  // Massive plush snow-wolf fur shoulder mantle + collar roll (y=51..68)
  for (let y = 51; y <= 68; y += 1) {
    const f = (y - 51) / 17;
    const rx = 24.5 - f * 8.5;
    const rz = 16.5 - f * 4.0;
    for (let z = 4; z <= 42; z += 1) {
      for (let x = 4; x <= 60; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 9.5 && y < 60 && Math.abs(dx) < 7.0) continue;
        const tuft = Math.sin(x * 0.8 + y * 0.6) * 0.7 + Math.cos(z * 0.9) * 0.5;
        const rxe = rx + tuft;
        const rze = rz + tuft * 0.7;
        const out = (dx / rxe) ** 2 + (dz / rze) ** 2;
        const inn = (dx / Math.max(4, rxe - 4.2)) ** 2 + (dz / Math.max(4, rze - 4.2)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        // Keep central neck opening clear above y=62
        if (y >= 62 && (dx / 8.5) ** 2 + (dz / 8.0) ** 2 < 1.0) continue;

        const shaded = (y < 54) || (tuft < -0.2);
        vg.set(x, y, z, shaded ? cFurD(x, y, z) : cFur(x, y, z), 2);
      }
    }
  }

  // Twin horizontal leather throat buckle straps across front chest
  for (const sy of [55, 60]) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const pz = Math.round(cz + 13.2 - (dx * dx) * 0.025);
      for (let dy = 0; dy <= 1; dy += 1) {
        const isBuckle = Math.abs(dx) <= 1;
        vg.set(cx + dx, sy + dy, pz, isBuckle ? cSteel(cx + dx, sy + dy, pz) : cHide(cx + dx, sy + dy, pz), isBuckle ? 4 : 3);
        vg.set(cx + dx, sy + dy, pz - 1, cHide(cx + dx, sy + dy, pz - 1), 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(GREAT_ID, vg, {
    lodLevel: lod,
    id: GREAT_ID,
    entryId: GREAT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: GREAT_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: GREAT_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
