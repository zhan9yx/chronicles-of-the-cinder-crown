/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_sash_knight_shoulder_baldric.js
 * Wave-15B V2 Handcrafted Upper Baldric (G-OPT13, L3): Knight Shoulder Baldric.
 * Ceremonial leather-and-scarlet heraldic shoulder baldric with gilded crest medallion, waist belt, and hanging banner tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BALDRIC_ID = 'c7_cloth_sash_knight_shoulder_baldric';
const V = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['leather', 'silk', 'brass']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const BALDRIC_CLOTH = Object.freeze([
  Object.freeze({
    id: 'knight_baldric_banner_tail',
    socketId: 'belt.R',
    anchorBones: Object.freeze(['pelvis', 'spine']),
    anchorOffset: Object.freeze([0.16, -0.02, 0.04]),
    widthM: 0.14,
    heightM: 0.32,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.012,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
    stiffness: 0.6,
    damping: 0.22,
    windDrag: 0.45,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BALDRIC_ID,
  entryId: BALDRIC_ID,
  label: 'Knight Shoulder Baldric',
  labelZh: '骑士肩带绶带',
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
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L']),
  requiredSockets: Object.freeze(['belt.R']),
  coverageMask: Object.freeze(['CHEST', 'BACK']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: BALDRIC_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x8a1f28);
  const gold = normalizeHexNumber(dp.metal ?? dp.accent, 0xd8ad48);
  const leather = normalizeHexNumber(dp.leather, 0x452b1d);
  const ivory = normalizeHexNumber(dp.secondary, 0xe5dcc8);

  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(leather),
  };

  // Clears 1.14 upper_refRx=0.1526m, upper_refRz=0.1151m -> belt rx=18.2, rz=13.8, open center axis
  const g = new VoxelCraftGrid(48, 56, 36, { voxelSizeMeters: V, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', crimson, V, { blendBase: 0.42 });
  const cCrimD = makeScaledPaint('silk', scaleLinearHex(crimson, 0.65), V, { blendBase: 0.45 });
  const cGold = makeScaledPaint('metal', gold, V, { blendBase: 0.24 });
  const cLeather = makeScaledPaint('timber', leather, V, { blendBase: 0.42 });
  const cIvory = makeScaledPaint('silk', ivory, V, { blendBase: 0.36 });

  const cx = 24;
  const cz = 18;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 47 && iy >= 1 && iy < 55 && iz >= 1 && iz < 35) g.set(ix, iy, iz, col, m);
  };

  // Horizontal sword-belt anchoring the baldric at waist (y=19..24)
  const beltRx = 18.2;
  const beltRz = 13.8;
  const bSteps = Math.ceil((Math.PI * 2) / (0.35 / beltRx));
  for (let i = 0; i < bSteps; i += 1) {
    const th = (i / bSteps) * Math.PI * 2;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    for (let y = 19; y <= 24; y += 1) {
      for (let t = 0; t < 2; t += 1) {
        const px = cx + ca * (beltRx - t * 0.9);
        const pz = cz + sa * (beltRz - t * 0.9);
        const isBuckle = sa > 0.8 && Math.abs(ca) < 0.22 && y >= 19 && y <= 24;
        const isTrim = y === 19 || y === 24;
        put(px, y, pz, isBuckle || isTrim ? cGold(px, y, pz) : cLeather(px, y, pz), isBuckle || isTrim ? 3 : 1);
      }
    }
  }

  // Diagonal baldric sash sweeping from left shoulder (-x, y=50) to right hip (+x, y=22), front and back
  for (let s = 0; s <= 90; s += 1) {
    const f = s / 90;
    // Parametrize loop: 0..0.5 front diagonal, 0.5..1.0 back diagonal
    const isFront = f <= 0.5;
    const u = isFront ? f * 2 : (1 - (f - 0.5) * 2);
    const sy = 50.0 - u * 28.0;
    const sx = cx + (-12.5 + u * 30.5);
    const nx = (sx - cx) / 18.8;
    const zSign = isFront ? 1 : -1;
    const sz = cz + zSign * Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, nx * nx))) * 13.8;

    for (let dw = -3; dw <= 3; dw += 1) {
      for (let dt = 0; dt < 2; dt += 1) {
        const px = sx + dw * 0.55;
        const py = sy + dw * 0.72;
        const pz = sz + zSign * dt * 0.8;
        const isEdge = Math.abs(dw) === 3;
        const isStripe = Math.abs(dw) === 1;
        const col = isEdge ? cGold(px, py, pz) : (isStripe ? cIvory(px, py, pz) : (isFront ? cCrim(px, py, pz) : cCrimD(px, py, pz)));
        put(px, py, pz, col, isEdge ? 3 : 2);
      }
    }
  }

  // Left-shoulder brass heraldic boss plate bridging front & back baldric straps over shoulder
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const py = 51.5 - (dz * dz) * 0.04;
      const isCrest = dx * dx + dz * dz <= 10;
      put(cx - 12.5 + dx, py, cz + dz, isCrest ? cGold(cx - 12 + dx, py, cz + dz) : cLeather(cx - 12 + dx, py, cz + dz), isCrest ? 3 : 1);
      put(cx - 12.5 + dx, py - 1, cz + dz, cLeather(cx - 12 + dx, py - 1, cz + dz), 1);
    }
  }

  // Hanging heraldic swallowtail banner streamer from right hip buckle (y=4..21)
  for (let y = 4; y <= 21; y += 1) {
    const f = (21 - y) / 17;
    const bx = cx + 18.2 + f * 1.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      // Swallowtail notch at bottom
      if (y < 9 && Math.abs(dz) < (9 - y) * 0.7) continue;
      for (let dx = -1; dx <= 1; dx += 1) {
        const isGold = Math.abs(dz) === 4 || y <= 9;
        put(bx + dx, y, cz + dz, isGold ? cGold(bx + dx, y, cz + dz) : (Math.abs(dz) <= 1 ? cIvory(bx + dx, y, cz + dz) : cCrim(bx + dx, y, cz + dz)), isGold ? 3 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(BALDRIC_ID, g, {
    lodLevel: lod,
    id: BALDRIC_ID,
    entryId: BALDRIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'leather',
    clothParts: BALDRIC_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: g,
    clothParts: BALDRIC_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
