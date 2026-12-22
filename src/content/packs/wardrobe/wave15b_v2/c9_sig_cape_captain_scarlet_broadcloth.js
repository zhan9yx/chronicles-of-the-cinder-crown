/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_cape_captain_scarlet_broadcloth.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Captain Scarlet Broadcloth Cape.
 * Military ceremonial scarlet broadcloth cape with structured gold-fringed epaulet shoulder boards and gilded collar clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPTAIN_ID = 'c9_sig_cape_captain_scarlet_broadcloth';
const STEP = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CAPTAIN_CLOTH = Object.freeze([
  Object.freeze({
    id: 'captain_scarlet_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.09]),
    widthM: 0.48,
    heightM: 0.62,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.016,
    minClearanceM: 0.058,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.74,
    damping: 0.24,
    windDrag: 0.38,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAPTAIN_ID,
  entryId: CAPTAIN_ID,
  label: 'Captain Scarlet Broadcloth Cape',
  labelZh: '队长绯红呢大披风',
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
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CAPTAIN_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const scarlet = normalizeHexNumber(dp.primary, 0x99262e);
  const gold = normalizeHexNumber(dp.metal ?? dp.secondary, 0xd8a63e);
  const ivory = normalizeHexNumber(dp.accent, 0xe8e0cd);
  const navy = normalizeHexNumber(dp.leather, 0x222c42);

  const pal = {
    primary: hexNumberToString(scarlet),
    secondary: hexNumberToString(navy),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(navy),
  };

  const g = new VoxelCraftGrid(62, 72, 42, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cScarlet = makeScaledPaint('silk', scarlet, STEP, { blendBase: 0.42 });
  const cScarletD = makeScaledPaint('silk', scaleLinearHex(scarlet, 0.62), STEP, { blendBase: 0.46 });
  const cGold = makeScaledPaint('metal', gold, STEP, { blendBase: 0.22 });
  const cIvory = makeScaledPaint('silk', ivory, STEP, { blendBase: 0.34 });
  const cNavy = makeScaledPaint('silk', navy, STEP, { blendBase: 0.44 });

  const cx = 31;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 60 && iy >= 2 && iy < 70 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Crisp boxy-shouldered military broadcloth cape with deep central inverted box-pleat (y=5..60)
  // Two-pass integer-Z shell prevents crimson outer-layer rounding from overwriting the ivory interior lining
  for (let y = 5; y <= 60; y += 1) {
    const f = (60 - y) / 55;
    const halfW = 20.5 + f * 5.0;
    const zBack = cz - 10.2 - f * 5.5;
    const dxMin = -Math.ceil(halfW);
    const dxMax = Math.ceil(halfW);
    const rowCols = [];
    for (let dx = dxMin; dx <= dxMax; dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const zCurve = zBack + Math.pow(Math.abs(nx), 2.4) * 11.5;
      const inPleat = Math.abs(dx) <= 4.0;
      const zOff = inPleat ? 1.4 : 0;
      rowCols.push({
        dx,
        zBase: Math.round(zCurve + zOff),
        inPleat,
        isGoldBorder: y <= 8 || Math.abs(Math.abs(dx) - halfW) <= 1.6,
        isNavyBand: y >= 9 && y <= 11,
      });
    }
    // Pass 1: outer scarlet broadcloth backing + navy/gold borders at strictly integer zBase - 1, zBase - 2
    for (let i = 0; i < rowCols.length; i += 1) {
      const { dx, zBase, inPleat, isGoldBorder, isNavyBand } = rowCols[i];
      const px = cx + dx;
      for (let t = 2; t >= 1; t -= 1) {
        const pz = zBase - t;
        if (isGoldBorder) {
          put(px, y, pz, cGold(px, y, pz), 3);
        } else if (isNavyBand) {
          put(px, y, pz, cNavy(px, y, pz), 4);
        } else {
          put(px, y, pz, inPleat ? cScarletD(px, y, pz) : cScarlet(px, y, pz), 1);
        }
      }
    }
    // Pass 2: inner ivory silk lining at strictly integer zBase (plus step-fill toward deeper neighbor)
    for (let i = 0; i < rowCols.length; i += 1) {
      const { dx, zBase, isGoldBorder, isNavyBand } = rowCols[i];
      const px = cx + dx;
      const colFn = isGoldBorder ? cGold : (isNavyBand ? cNavy : cIvory);
      const matId = isGoldBorder ? 3 : (isNavyBand ? 4 : 2);
      put(px, y, zBase, colFn(px, y, zBase), matId);
      // Cover any exposed interior step-wall face when curvature jumps >= 2v along X
      const prevZ = i > 0 ? rowCols[i - 1].zBase : zBase;
      const nextZ = i < rowCols.length - 1 ? rowCols[i + 1].zBase : zBase;
      const minNeighbor = Math.min(prevZ, nextZ);
      if (zBase - minNeighbor >= 2) {
        for (let zFill = minNeighbor + 1; zFill < zBase; zFill += 1) {
          put(px, y, zFill, colFn(px, y, zFill), matId);
        }
      }
    }
  }

  // Tall officer's navy-and-gold stand collar (y=58..67)
  for (let y = 58; y <= 67; y += 1) {
    const rx = 12.2;
    const rz = 10.6;
    const steps = Math.ceil((Math.PI * 1.6) / (0.35 / rx));
    for (let i = 0; i <= steps; i += 1) {
      const th = Math.PI * 0.7 + (i / steps) * Math.PI * 1.6;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + Math.cos(th) * (rx - t * 0.9);
        const pz = cz + Math.sin(th) * (rz - t * 0.9);
        const isRim = y === 67 || y === 58;
        put(px, y, pz, isRim ? cGold(px, y, pz) : cNavy(px, y, pz), isRim ? 3 : 4);
      }
    }
  }

  // Broad officer's shoulder-board epaulets with hanging gold bullion fringes
  for (const sgn of [-1, 1]) {
    for (let dx = 10; dx <= 24; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const px = cx + sgn * dx;
        const pz = cz + dz;
        const isBorder = Math.abs(dz) === 6 || dx >= 22;
        put(px, 60, pz, isBorder ? cGold(px, 60, pz) : cNavy(px, 60, pz), isBorder ? 3 : 4);
        put(px, 59, pz, cScarlet(px, 59, pz), 1);
      }
    }
    // Hanging gold bullion fringe tassels along outer shoulder edge (dx = 24)
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let y = 54; y <= 59; y += 1) {
        put(cx + sgn * 24, y, cz + dz, cGold(cx + sgn * 24, y, cz + dz), 3);
      }
    }
    // Gilded officer frog-clasp medallion studs anchored directly into the front shoulder boards
    for (let y = 55; y <= 59; y += 1) {
      for (let dx = 10; dx <= 13; dx += 1) {
        for (let dz = 6; dz <= 8; dz += 1) {
          put(cx + sgn * dx, y, cz + dz, cGold(cx + sgn * dx, y, cz + dz), 3);
        }
      }
    }
  }

  // Front double-chain gold officer clasp spanning between the two anchored medallion studs
  for (let dx = -12; dx <= 12; dx += 1) {
    const pz = Math.round(cz + 11.2 - (dx * dx) * 0.028);
    const sagTop = Math.round(58 - (1 - (dx * dx) / 144) * 1.2);
    const sagBot = Math.round(55 - (1 - (dx * dx) / 144) * 1.8);
    put(cx + dx, sagTop, pz, cGold(cx + dx, sagTop, pz), 3);
    put(cx + dx, sagBot, pz, cGold(cx + dx, sagBot, pz), 3);
  }

  const handle = buildCraftAssetHandle(CAPTAIN_ID, g, {
    lodLevel: lod,
    id: CAPTAIN_ID,
    entryId: CAPTAIN_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: CAPTAIN_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: g,
    clothParts: CAPTAIN_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
