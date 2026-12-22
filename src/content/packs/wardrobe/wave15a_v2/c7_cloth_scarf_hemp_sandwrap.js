/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_scarf_hemp_sandwrap.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT13, L3): Hemp Sandwrap Scarf & Desert Tunic.
 * Sun-bleached coarse hemp desert sandwrap coiled in layered diagonal wraps over a breathable
 * sandstone traveler tunic with turquoise woven stripe accents, wood pin, and hoisted 16-field clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SAND_ID = 'c7_cloth_scarf_hemp_sandwrap';
const CELL = 0.01;
const CLEAR_M = 0.032;
const SAND_MATS = Object.freeze(['fabric', 'silk', 'timber', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SAND_CLOTH = Object.freeze([Object.freeze({
  id: 'hemp_sandwrap_trailing_end',
  socketId: 'neck',
  anchorBones: Object.freeze(['chest', 'shoulder.L', 'spine']),
  anchorOffset: Object.freeze([-0.06, 0.01, -0.11]),
  widthM: 0.22,
  heightM: 0.40,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 9]),
  thicknessM: 0.012,
  minClearanceM: 0.032,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.62,
  damping: 0.24,
  windDrag: 0.46,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SAND_ID,
  entryId: SAND_ID,
  label: 'Hemp Sandwrap Scarf',
  labelZh: '粗麻防沙围巾上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SAND_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sandwrapPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hemp = normalizeHexNumber(d.primary, 0xd4be94);
  const dune = normalizeHexNumber(d.secondary, 0xb89668);
  const turq = normalizeHexNumber(d.accent, 0x2e888a);
  const wood = normalizeHexNumber(d.leather, 0x5c3c24);
  return {
    primary: hexNumberToString(hemp),
    secondary: hexNumberToString(dune),
    accent: hexNumberToString(turq),
    metal: hexNumberToString(0x9a825a),
    leather: hexNumberToString(wood),
    h: { hemp, hempSh: scaleLinearHex(hemp, 0.78), dune, turq, wood },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = sandwrapPalette(o);
  const g = new VoxelCraftGrid(54, 58, 46, { voxelSizeMeters: CELL, materialKeys: SAND_MATS });

  const cHemp = makeScaledPaint('silk', pal.h.hemp, CELL, { blendBase: 0.42 });
  const cHempSh = makeScaledPaint('silk', pal.h.hempSh, CELL, { blendBase: 0.45 });
  const cDune = makeScaledPaint('silk', pal.h.dune, CELL, { blendBase: 0.44 });
  const cTurq = makeScaledPaint('silk', pal.h.turq, CELL, { blendBase: 0.36 });
  const cWood = makeScaledPaint('timber', pal.h.wood, CELL, { blendBase: 0.44 });

  const cx = 27;
  const cz = 23;

  // Breathable sandstone desert tunic base (y=8..48) clearing 1.14 body cage (rx>=19.0, rz>=14.4)
  for (let y = 8; y <= 48; y += 1) {
    const f = (y - 8) / 40;
    const rx = y > 42 ? 19.6 - ((y - 42) / 6) * 6.8 : 19.0 + Math.sin(f * Math.PI) * 1.2;
    const rz = y > 42 ? 14.6 - ((y - 42) / 6) * 3.8 : 14.2 + Math.sin(f * Math.PI) * 0.9;
    for (let z = 3; z <= 43; z += 1) {
      for (let x = 3; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Scalloped armholes on left/right sides of sandstone tunic
        if (y >= 29 && y <= 40 && Math.abs(dx) > rx * 0.78 && Math.abs(dz) < 6.0) continue;

        const isBelt = y >= 21 && y <= 24;
        const isTurqHem = y === 10 || y === 11;
        if (isBelt) {
          g.set(x, y, z, cWood(x, y, z), 4);
        } else if (isTurqHem) {
          g.set(x, y, z, cTurq(x, y, z), 2);
        } else {
          g.set(x, y, z, dz < 0 ? cHempSh(x, y, z) : cDune(x, y, z), 1);
        }
      }
    }
  }

  // Layered diagonal hemp sandwrap cowl & cross-chest nomad scarf draping over shoulders (y=28..54)
  for (let y = 28; y <= 54; y += 1) {
    const isNeckCoil = y >= 43;
    const f = isNeckCoil ? (y - 43) / 11 : (43 - y) / 15;
    const rx = isNeckCoil ? 15.6 + Math.sin(f * Math.PI) * 2.2 : 20.2 + f * 1.4;
    const rz = isNeckCoil ? 14.4 + Math.sin(f * Math.PI) * 2.0 : 15.4 + f * 1.0;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Asymmetric diagonal wrap across chest below collar
      if (!isNeckCoil) {
        const diagMin = 28 + Math.max(0, ca * 12.0 + sa * 5.0);
        if (y < diagMin) continue;
      }
      // Keep bilateral armhole openings clear below the coiled neck wrap
      if (y >= 29 && y <= 40 && Math.abs(ca) > 0.86 && Math.abs(sa) < 0.42) continue;
      const ridge = Math.sin(y * 0.9 + a * 2) * 0.55;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx + ridge - w));
        const pz = Math.round(cz + sa * (rz + ridge - w));
        if (px < 2 || px >= 52 || pz < 2 || pz >= 44) continue;

        const isStripe = (y === 34 || y === 46 || y === 51);
        const isPin = sa > 0.72 && y >= 45 && y <= 49 && Math.abs(px - (cx - 4)) <= 2;
        const col = isPin ? cWood(px, y, pz) : isStripe ? cTurq(px, y, pz) : (y % 4 === 0 ? cHempSh(px, y, pz) : cHemp(px, y, pz));
        g.set(px, y, pz, col, isPin ? 3 : isStripe ? 2 : 1);
      }
    }
  }

  // Trailing fringed sandwrap tail draped over left back shoulder (y=12..44, -X/-Z)
  for (let y = 12; y <= 44; y += 1) {
    const wave = Math.sin((44 - y) * 0.16) * 1.4;
    for (let dx = -4; dx <= 4; dx += 1) {
      if (y <= 15 && Math.abs(dx) % 2 === 1) continue;
      const px = Math.round(cx - 7 + dx + wave);
      const pz = cz - 16;
      for (let d = 0; d < 2; d += 1) {
        if (px >= 2 && px < 52 && pz - d >= 2) {
          g.set(px, y, pz - d, y <= 17 ? cTurq(px, y, pz - d) : cHemp(px, y, pz - d), y <= 17 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SAND_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: SAND_ID,
    entryId: SAND_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: SAND_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: g,
    clothParts: SAND_CLOTH,
    materialKeys: SAND_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
