/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cape_goldtassel_ceremonial.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Gold-Tassel Ceremonial Cape.
 * Regal royal-cobalt and ivory ceremonial cape with gilded braided epaulettes, twin gold
 * chest lanyards, sweeping pleated dorsal cascade, tasseled bottom fringe, and XPBD clothPart.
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

const CEREMONY_ID = 'c7_cloth_cape_goldtassel_ceremonial';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CEREMONY_CLOTH = Object.freeze([
  Object.freeze({
    id: 'ceremonial_goldtassel_cascade',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.16]),
    widthM: 0.52,
    heightM: 0.94,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.040,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.64,
    damping: 0.20,
    windDrag: 0.44,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CEREMONY_ID,
  entryId: CEREMONY_ID,
  label: 'Gold-Tassel Ceremonial Cape',
  labelZh: '金穗礼仪长披风',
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
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CEREMONY_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function regalPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cobalt = normalizeHexNumber(s.primary, 0x1d3b7a);
  const ivory = normalizeHexNumber(s.secondary, 0xebe3cf);
  const gold = normalizeHexNumber(s.metal, 0xe8bc4e);
  return {
    primary: hexNumberToString(cobalt),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(cobalt, 0.50)),
    v: { cobalt, cobaltDk: scaleLinearHex(cobalt, 0.56), ivory, gold, goldBright: scaleLinearHex(gold, 1.22) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = regalPalette(o);

  const g = new VoxelCraftGrid(68, 62, 46, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cCob = makeScaledPaint('silk', pal.v.cobalt, VOX, { blendBase: 0.42 });
  const cCobDk = makeScaledPaint('silk', pal.v.cobaltDk, VOX, { blendBase: 0.48 });
  const cIvr = makeScaledPaint('silk', pal.v.ivory, VOX, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', pal.v.gold, VOX, { blendBase: 0.24 });
  const cGoldHi = makeScaledPaint('metal', pal.v.goldBright, VOX, { blendBase: 0.18 });

  const cx = 34;
  const cz = 24;

  // Sweeping ceremonial dorsal cape with deep royal pleats & scalloped gold tassel hem (y=4..54)
  for (let y = 4; y <= 54; y += 1) {
    const f = (54 - y) / 50;
    const halfW = 16.5 + (f ** 0.9) * 13.0;
    const zBack = cz - 11.0 - f * 6.5;

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / halfW;
      const archZ = zBack + (nx * nx) * 9.5;
      const pleat = Math.cos(nx * Math.PI * 5) * (1.8 * f);

      // Gold tassel notches along bottom hem (y=4..8)
      const isTasselZone = y <= 8;
      if (isTasselZone && ((Math.abs(dx) % 4) === 2) && y <= 6) continue;

      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(archZ + pleat + t);
        if (px < 2 || px >= 66 || pz < 2 || pz >= 44) continue;
        const isBorder = Math.abs(Math.abs(dx) - halfW) <= 2.1 || (y >= 9 && y <= 11);
        const isInner = t === 2 && !isTasselZone && !isBorder;
        if (isTasselZone) {
          g.set(px, y, pz, y <= 5 ? cGoldHi(px, y, pz) : cGold(px, y, pz), 2);
        } else if (isBorder) {
          g.set(px, y, pz, cGold(px, y, pz), 2);
        } else if (isInner) {
          g.set(px, y, pz, cIvr(px, y, pz), 3);
        } else {
          g.set(px, y, pz, pleat < 0 ? cCobDk(px, y, pz) : cCob(px, y, pz), 1);
        }
      }
    }
  }

  // Broad gilded ceremonial shoulder epaulettes with hanging gold fringe + sweeping front chest cord
  for (const sgn of [-1, 1]) {
    for (let y = 50; y <= 57; y += 1) {
      for (let z = cz - 8; z <= cz + 11; z += 1) {
        for (let dx = 11; dx <= 22; dx += 1) {
          const px = cx + sgn * dx;
          const dist = Math.hypot((dx - 16.5) / 5.8, (z - (cz + 1.5)) / 9.8, (y - 53.5) / 3.8);
          if (dist > 1.0) continue;
          const isFringe = dx >= 20 && y <= 53;
          const isRim = y === 57 || dx === 22;
          g.set(px, y, z, isFringe || isRim ? cGoldHi(px, y, z) : (y >= 54 ? cGold(px, y, z) : cIvr(px, y, z)), isFringe || isRim || y >= 54 ? 2 : 1);
        }
      }
    }
  }

  // Draped catenary gold lanyard chain arching across front chest from left to right epaulette
  for (let dx = -15; dx <= 15; dx += 1) {
    const f = dx / 15;
    const cy = Math.round(45 + f * f * 8.0);
    const czFront = Math.round(cz + 11 - f * f * 3.0);
    g.set(cx + dx, cy, czFront, cGoldHi(cx + dx, cy, czFront), 2);
    g.set(cx + dx, cy - 1, czFront, cGold(cx + dx, cy - 1, czFront), 2);
    // Secondary lower draped ceremonial cord
    const cy2 = Math.round(41 + f * f * 12.0);
    g.set(cx + dx, cy2, czFront, cGold(cx + dx, cy2, czFront), 2);
  }

  const handle = buildCraftAssetHandle(CEREMONY_ID, g, {
    lodLevel: lod,
    id: CEREMONY_ID,
    entryId: CEREMONY_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CEREMONY_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: CEREMONY_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
