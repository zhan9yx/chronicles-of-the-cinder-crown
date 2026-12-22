/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cape_crimson_velvet.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Crimson Velvet Half-Cape.
 * Theatrical asymmetric duelist half-cape in crushed crimson velvet with gold bullion fringe and braided chain clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPE_ID = 'c7_cloth_cape_crimson_velvet';
const CELL = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const VELVET_CLOTH = Object.freeze([
  Object.freeze({
    id: 'crimson_velvet_halfcape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L']),
    anchorOffset: Object.freeze([-0.04, 0.02, -0.075]),
    widthM: 0.40,
    heightM: 0.44,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 8]),
    thicknessM: 0.014,
    minClearanceM: 0.055,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.62,
    damping: 0.22,
    windDrag: 0.44,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAPE_ID,
  entryId: CAPE_ID,
  label: 'Crimson Velvet Cape',
  labelZh: '猩红天鹅绒披肩斗篷',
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
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: VELVET_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x8f242c);
  const gold = normalizeHexNumber(dp.secondary ?? dp.metal, 0xd8b25c);
  const maroon = normalizeHexNumber(dp.accent, 0x5c141c);

  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(maroon),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a181a),
  };

  const g = new VoxelCraftGrid(56, 52, 38, { voxelSizeMeters: CELL, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', crimson, CELL, { blendBase: 0.4 });
  const cMaroon = makeScaledPaint('silk', maroon, CELL, { blendBase: 0.44 });
  const cVelvetHi = makeScaledPaint('silk', scaleLinearHex(crimson, 1.24), CELL, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', gold, CELL, { blendBase: 0.22 });

  const cx = 28;
  const cz = 20;

  // Asymmetric duelist shoulder cape draped heavily over left shoulder (-x) and swept diagonally across back
  for (let y = 6; y <= 46; y += 1) {
    const f = (46 - y) / 40;
    const rx = 18.0 + f * 6.5;
    const rz = 12.2 + f * 3.8;
    const maxR = Math.max(rx, rz);
    // Diagonal sweep: extends further forward on left (-x) and shorter on right (+x)
    const startAng = Math.PI * 0.65;
    const endAng = Math.PI * 2.15;
    const steps = Math.ceil((endAng - startAng) / (0.35 / maxR));

    for (let i = 0; i <= steps; i += 1) {
      const th = startAng + (i / steps) * (endAng - startAng);
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      // Diagonal hem cut: shorter on right (+x), longer on left (-x)
      const minYForAngle = 7 + Math.max(0, ca) * 14 + Math.sin(th * 8) * 1.1;
      if (y < minYForAngle) continue;

      const fold = Math.sin(th * 7 + f * 2) * (0.3 + f * 0.9);
      for (let t = 0; t < 3; t += 1) {
        const px = Math.round(cx + ca * (rx + fold - t * 0.85));
        const pz = Math.round(cz + sa * (rz + fold - t * 0.85));
        if (px < 2 || px >= 54 || pz < 2 || pz >= 36) continue;
        const isFringe = y <= minYForAngle + 2.2 || i <= 2 || i >= steps - 2;
        const isPiping = y >= 44;
        const col = (isFringe || isPiping)
          ? cGold(px, y, pz)
          : (t === 2 ? cMaroon(px, y, pz) : (fold > 0.35 ? cVelvetHi(px, y, pz) : cCrim(px, y, pz)));
        g.set(px, y, pz, col, (isFringe || isPiping) ? 2 : 1);
      }
    }
  }

  // Ornate left-shoulder velvet puff medallion + braided gold collar chain sweeping to right shoulder pin
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      if (dy * dy + dz * dz <= 14) {
        const px = Math.round(cx - 17.5);
        const py = Math.round(43 + dy);
        const pz = Math.round(cz + dz);
        const isBrooch = dy * dy + dz * dz <= 4;
        g.set(px, py, pz, isBrooch ? cGold(px, py, pz) : cVelvetHi(px, py, pz), isBrooch ? 2 : 1);
      }
    }
  }
  // Catenary gold chain across front chest connecting left & right shoulder clasps
  for (let dx = -15; dx <= 15; dx += 1) {
    const nx = dx / 15;
    const py = Math.round(43 - (1 - nx * nx) * 4.5);
    const pz = Math.round(cz + 11.2 - nx * nx * 4.5);
    g.set(cx + dx, py, pz, cGold(cx + dx, py, pz), 2);
    g.set(cx + dx, py + 1, pz, cGold(cx + dx, py + 1, pz), 2);
  }
  // Right-shoulder gold rosette anchor
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dy * dy + dz * dz <= 5) {
        g.set(cx + 16, 43 + dy, cz + 6 + dz, cGold(cx + 16, 43 + dy, cz + 6 + dz), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(CAPE_ID, g, {
    lodLevel: lod,
    id: CAPE_ID,
    entryId: CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: VELVET_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: g,
    clothParts: VELVET_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
