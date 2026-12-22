/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_double_capelet.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Double-Tiered Scholar Capelet.
 * Two-tier stepped coachman shoulder capelet: scalloped burgundy-trimmed upper tier
 * overhanging a wider slate-teal lower tier with high collar, brass chain clasp, and XPBD panel.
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

const DOUBLE_ID = 'c6_rc_cloak_double_capelet';
const STEP = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const DOUBLE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'double_capelet_lower_tier',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.14]),
    widthM: 0.50,
    heightM: 0.52,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 9]),
    thicknessM: 0.010,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine']),
    stiffness: 0.70,
    damping: 0.22,
    windDrag: 0.36,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DOUBLE_ID,
  entryId: DOUBLE_ID,
  label: 'Double-Tiered Scholar Capelet',
  labelZh: '双层叠檐披肩',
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
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: DOUBLE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tieredPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slateTeal = normalizeHexNumber(s.primary, 0x2a4854);
  const burgundy = normalizeHexNumber(s.secondary, 0x732432);
  const brass = normalizeHexNumber(s.metal, 0xdca84a);
  return {
    primary: hexNumberToString(slateTeal),
    secondary: hexNumberToString(burgundy),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(burgundy, 0.58)),
    h: { slateTeal, tealDk: scaleLinearHex(slateTeal, 0.56), burgundy, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tieredPalette(o);

  const vg = new VoxelCraftGrid(68, 48, 48, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cTeal = makeScaledPaint('silk', pal.h.slateTeal, STEP, { blendBase: 0.44 });
  const cTealDk = makeScaledPaint('silk', pal.h.tealDk, STEP, { blendBase: 0.48 });
  const cBurg = makeScaledPaint('silk', pal.h.burgundy, STEP, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, STEP, { blendBase: 0.24 });

  const cx = 34;
  const cz = 24;

  // Continuous lower tier (y=8..36) overlaid by stepped burgundy upper tier (y=23..39) + collar (y=40..44)
  for (let y = 8; y <= 44; y += 1) {
    const isCollar = y >= 40;
    const isUpperTier = y >= 23 && y <= 39;

    // Paint inner lower tier smoothly from y=8..32 so upper & lower tiers are solidly fused
    if (y <= 32) {
      const fl = (32 - y) / 24;
      const rxL = 17.5 + fl * 13.0;
      const rzL = 14.0 + fl * 7.8;
      const wallL = 2.6;
      for (let z = Math.floor(cz - rzL - 1); z <= Math.ceil(cz + rzL + 1); z += 1) {
        for (let x = Math.floor(cx - rxL - 1); x <= Math.ceil(cx + rxL + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rxL) ** 2 + (dz / rzL) ** 2;
          const qi = (dx / Math.max(3, rxL - wallL)) ** 2 + (dz / Math.max(3, rzL - wallL)) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;
          if (dz > 4 && Math.abs(dx) < 5.0 + (39 - y) * 0.34) continue;
          const ang = Math.atan2(dz, dx);
          const scallop = Math.round((Math.sin(ang * 10) * 0.5 + 0.5) * 2.0);
          if (y < 8 + scallop) continue;
          const isLowerRim = y <= 9 + scallop;
          vg.set(x, y, z, isLowerRim ? cBrass(x, y, z) : (dz < 0 ? cTealDk(x, y, z) : cTeal(x, y, z)), isLowerRim ? 3 : 1);
        }
      }
    }

    if (isUpperTier || isCollar) {
      const rx = isCollar ? 12.8 + (y - 40) * 0.55 : 13.8 + ((39 - y) / 16) * 15.2;
      const rz = isCollar ? 11.6 + (y - 40) * 0.45 : 12.2 + ((39 - y) / 16) * 9.0;
      const wall = isUpperTier ? 3.2 : 2.6;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;
          if (dz > 3 && isCollar && Math.abs(dx) < 4.5) continue;
          if (dz > 4 && !isCollar && Math.abs(dx) < 5.0 + (39 - y) * 0.34) continue;
          const isRim = y === 23 || y === 24 || y === 44;
          vg.set(x, y, z, isRim ? cBrass(x, y, z) : cBurg(x, y, z), isRim ? 3 : 2);
        }
      }
    }
  }

  // Twin brass lion-head brooches + hanging chain bridging front collar opening
  for (let dx = -7; dx <= 7; dx += 1) {
    const sag = Math.round((1 - (dx / 7) ** 2) * 2.5);
    const cy = 38 - sag;
    vg.set(cx + dx, cy, cz + 13, cBrass(cx + dx, cy, cz + 13), 3);
    if (Math.abs(dx) >= 5) {
      vg.set(cx + dx, 39, cz + 13, cBrass(cx + dx, 39, cz + 13), 3);
      vg.set(cx + dx, 37, cz + 13, cBrass(cx + dx, 37, cz + 13), 3);
    }
  }

  const handle = buildCraftAssetHandle(DOUBLE_ID, vg, {
    lodLevel: lod,
    id: DOUBLE_ID,
    entryId: DOUBLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: DOUBLE_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: DOUBLE_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
