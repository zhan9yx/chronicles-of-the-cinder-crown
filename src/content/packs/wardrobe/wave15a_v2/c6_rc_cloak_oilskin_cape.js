/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_cloak_oilskin_cape.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Oilskin Storm Cape.
 * Waxed olive-drab waterproof road cape with overlapping double rain-mantelet shoulder tier,
 * upturned storm collar, leather storm-tab, and brass toggle clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPE_ID = 'c6_rc_cloak_oilskin_cape';
const U_M = 0.01;
const CLEAR_M = 0.064;
const OIL_MATS = Object.freeze(['leather', 'fabric', 'brass']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const OIL_CLOTH = Object.freeze([Object.freeze({
  id: 'oilskin_storm_skirt',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.095]),
  widthM: 0.50,
  heightM: 0.58,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.015,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.78,
  damping: 0.30,
  windDrag: 0.32,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAPE_ID,
  entryId: CAPE_ID,
  label: 'Oilskin Storm Cape',
  labelZh: '油布防雨斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck_collar', 'front_split', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: OIL_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function stormSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const olive = normalizeHexNumber(dp.primary, 0x3b4834);
  const lining = normalizeHexNumber(dp.secondary, 0x6b5842);
  const brass = normalizeHexNumber(dp.metal, 0xc49a42);
  const darkTrim = normalizeHexNumber(dp.leather, 0x262d22);
  return {
    primary: hexNumberToString(olive),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(darkTrim),
    v: { olive, oliveHi: scaleLinearHex(olive, 1.22), lining, brass, darkTrim },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = stormSwatches(o);
  const g = new VoxelCraftGrid(60, 66, 44, { voxelSizeMeters: U_M, materialKeys: OIL_MATS });

  const cOil = makeScaledPaint('timber', pal.v.olive, U_M, { blendBase: 0.40 });
  const cOilHi = makeScaledPaint('timber', pal.v.oliveHi, U_M, { blendBase: 0.36 });
  const cLin = makeScaledPaint('silk', pal.v.lining, U_M, { blendBase: 0.44 });
  const cTrim = makeScaledPaint('timber', pal.v.darkTrim, U_M, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, U_M, { blendBase: 0.22 });

  const cx = 30;
  const cz = 22;

  function drawShellBand(y0, y1, rxBase, rxSlope, rzBase, rzSlope, frontCutY, isMantelet) {
    for (let y = y0; y <= y1; y += 1) {
      const f = (y1 - y) / Math.max(1, y1 - y0);
      const rx = rxBase + f * rxSlope;
      const rz = rzBase + f * rzSlope;
      const ringSteps = Math.ceil((2 * Math.PI * Math.max(rx, rz)) / 0.35);
      for (let i = 0; i < ringSteps; i += 1) {
        const a = (i / ringSteps) * Math.PI * 2;
        const sa = Math.sin(a);
        const ca = Math.cos(a);
        if (y < frontCutY && sa > 0.25 && Math.abs(ca) < 0.52) continue;
        for (let t = 0; t < 2; t += 1) {
          const px = Math.round(cx + ca * (rx - t * 1.1));
          const pz = Math.round(cz + sa * (rz - t * 1.1));
          if (px < 2 || px >= 58 || pz < 2 || pz >= 42) continue;
          const isEdge = y <= y0 + 1;
          const isSeam = Math.abs(ca) < 0.06 || Math.abs(Math.abs(ca) - 0.72) < 0.05;
          const col = isEdge
            ? cTrim(px, y, pz)
            : t === 1
              ? cLin(px, y, pz)
              : isSeam
                ? cOilHi(px, y, pz)
                : cOil(px, y, pz);
          g.set(px, y, pz, col, t === 1 ? 2 : 1);
        }
      }
    }
  }

  // Main long waterproof cape skirt (y=5..56)
  drawShellBand(5, 56, 16.0, 11.0, 12.2, 6.2, 51, false);
  // Overlapping outer rain-shedding shoulder mantelet (y=36..55)
  drawShellBand(36, 55, 18.2, 7.6, 13.8, 3.8, 49, true);
  // Upturned storm collar (y=56..62)
  drawShellBand(56, 62, 12.2, 2.2, 11.2, 1.4, 63, false);

  // Brass throat toggle clasp + leather storm tab at front collar (y=51..55, +Z)
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let y = 51; y <= 55; y += 1) {
      const pz = cz + 13;
      const isPin = Math.abs(dx) <= 1 || (Math.abs(dx) === 3 && y === 53);
      g.set(cx + dx, y, pz, isPin ? cBrass(cx + dx, y, pz) : cTrim(cx + dx, y, pz), isPin ? 3 : 1);
      g.set(cx + dx, y, pz - 1, cTrim(cx + dx, y, pz - 1), 1);
    }
  }

  const handle = buildCraftAssetHandle(CAPE_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: CAPE_ID,
    entryId: CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'leather',
    clothParts: OIL_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
  });

  return {
    ...handle,
    grid: g,
    clothParts: OIL_CLOTH,
    materialKeys: OIL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
