/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_short_hunt_cape.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Short Hunt Cape.
 * Compact waist-length ranger cape in pine wool and buckskin leather shoulder yoke with twin cross-chest straps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHORT_ID = 'c6_rc_cloak_short_hunt_cape';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SHORT_CLOTH = Object.freeze([
  Object.freeze({
    id: 'short_hunt_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.02, -0.08]),
    widthM: 0.42,
    heightM: 0.34,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 8]),
    thicknessM: 0.014,
    minClearanceM: 0.054,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.7,
    damping: 0.24,
    windDrag: 0.42,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SHORT_ID,
  entryId: SHORT_ID,
  label: 'Short Hunt Cape',
  labelZh: '短款狩猎披肩',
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
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SHORT_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const pine = normalizeHexNumber(dp.primary, 0x35523c);
  const buck = normalizeHexNumber(dp.secondary ?? dp.leather, 0xa6895b);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xc89e4c);

  const pal = {
    primary: hexNumberToString(pine),
    secondary: hexNumberToString(buck),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(buck),
  };

  // Compact agile short-cape proportions (52x38x36)
  const g = new VoxelCraftGrid(52, 38, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cPine = makeScaledPaint('silk', pine, U, { blendBase: 0.44 });
  const cPineD = makeScaledPaint('silk', scaleLinearHex(pine, 0.65), U, { blendBase: 0.46 });
  const cBuck = makeScaledPaint('timber', buck, U, { blendBase: 0.38 });
  const cBuckD = makeScaledPaint('timber', scaleLinearHex(buck, 0.72), U, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.24 });

  const cx = 26;
  const cz = 18;

  // Short flared waist-length hunter cape (y=5..33) with reinforced buckskin yoke (y=24..33)
  for (let y = 5; y <= 33; y += 1) {
    const f = (33 - y) / 28;
    const isYoke = y >= 24;
    const rx = isYoke ? 14.5 + (33 - y) * 0.75 : 19.5 + f * 4.8;
    const rz = isYoke ? 11.2 + (33 - y) * 0.28 : 13.0 + f * 3.0;
    const maxR = Math.max(rx, rz);
    const gap = isYoke ? 0.32 : 0.78 + f * 0.22;
    const startA = Math.PI * 0.5 + gap;
    const endA = Math.PI * 2.5 - gap;
    const steps = Math.ceil((endA - startA) / (0.35 / maxR));

    for (let i = 0; i <= steps; i += 1) {
      const th = startA + (i / steps) * (endA - startA);
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      // Slight arched V-cut at back center hem
      if (y < 8 && Math.abs(ca) < 0.22 && sa < 0) continue;

      for (let t = 0; t < 3; t += 1) {
        const px = Math.round(cx + ca * (rx - t * 0.85));
        const pz = Math.round(cz + sa * (rz - t * 0.85));
        if (px < 2 || px >= 50 || pz < 2 || pz >= 34) continue;
        const isTrim = y === 5 || y === 24 || y === 33;
        if (isYoke) {
          g.set(px, y, pz, isTrim ? cBuckD(px, y, pz) : cBuck(px, y, pz), 2);
        } else {
          g.set(px, y, pz, isTrim ? cBuck(px, y, pz) : (t === 2 ? cPineD(px, y, pz) : cPine(px, y, pz)), isTrim ? 2 : 1);
        }
      }
    }
  }

  // Front buckskin throat bridge + brass twin-prong hunting clasp
  for (let dx = -8; dx <= 8; dx += 1) {
    const pz = Math.round(cz + 11.5 - (dx * dx) * 0.03);
    for (let dy = 26; dy <= 29; dy += 1) {
      const isBuckle = Math.abs(dx) <= 2 && (dy === 27 || dy === 28);
      g.set(cx + dx, dy, pz, isBuckle ? cBrass(cx + dx, dy, pz) : cBuckD(cx + dx, dy, pz), isBuckle ? 3 : 2);
      g.set(cx + dx, dy, pz - 1, cBuckD(cx + dx, dy, pz - 1), 2);
    }
  }

  const handle = buildCraftAssetHandle(SHORT_ID, g, {
    lodLevel: lod,
    id: SHORT_ID,
    entryId: SHORT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: SHORT_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: SHORT_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
