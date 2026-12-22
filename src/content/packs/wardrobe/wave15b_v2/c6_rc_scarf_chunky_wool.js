/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_scarf_chunky_wool.js
 * Wave-15B V2 Handcrafted Upper Scarf (G-OPT13, L3): Chunky Wool Scarf.
 * Cream and rust-ochre twisted cable-knit cowl scarf draped wide across shoulders with a thick knotted right-chest tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CHUNKY_ID = 'c6_rc_scarf_chunky_wool';
const U = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['fabric', 'fur']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CHUNKY_CLOTH = Object.freeze([
  Object.freeze({
    id: 'chunky_wool_scarf_tail',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine']),
    anchorOffset: Object.freeze([0.09, 0.0, 0.135]),
    widthM: 0.15,
    heightM: 0.30,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.018,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.68,
    damping: 0.26,
    windDrag: 0.42,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CHUNKY_ID,
  entryId: CHUNKY_ID,
  label: 'Chunky Wool Scarf',
  labelZh: '粗织羊毛围巾',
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
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CHUNKY_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const cream = normalizeHexNumber(dp.primary, 0xcfc4ac);
  const rust = normalizeHexNumber(dp.secondary, 0x9c4a32);
  const cocoa = normalizeHexNumber(dp.accent, 0x6b4735);

  const pal = {
    primary: hexNumberToString(cream),
    secondary: hexNumberToString(rust),
    accent: hexNumberToString(cocoa),
    metal: hexNumberToString(0x9b8c74),
    leather: hexNumberToString(cocoa),
  };

  // Wide shoulder cowl clearing 1.14 (rx >= 18.2, rz >= 14.0), open vertical center axis
  const g = new VoxelCraftGrid(44, 42, 34, { voxelSizeMeters: U, materialKeys: MATS });
  const cCream = makeScaledPaint('fur', cream, U, { blendBase: 0.38 });
  const cCreamD = makeScaledPaint('fur', scaleLinearHex(cream, 0.76), U, { blendBase: 0.42 });
  const cRust = makeScaledPaint('silk', rust, U, { blendBase: 0.42 });
  const cCocoa = makeScaledPaint('silk', cocoa, U, { blendBase: 0.44 });

  const cx = 22;
  const cz = 17;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 43 && iy >= 1 && iy < 41 && iz >= 1 && iz < 33) g.set(ix, iy, iz, col, m);
  };

  // Plush twisted infinity-loop cable-knit cowl (y=22..38)
  for (let y = 22; y <= 38; y += 1) {
    const f = (y - 22) / 16;
    const bulge = Math.sin(f * Math.PI);
    const rx = 18.4 - f * 4.0 + bulge * 1.4;
    const rz = 14.0 - f * 2.8 + bulge * 1.1;
    const maxR = Math.max(rx, rz);
    const steps = Math.ceil((Math.PI * 2) / (0.35 / maxR));

    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const twist = Math.sin(th * 6 + y * 0.55) * 0.85;
      for (let t = 0; t < 4; t += 1) {
        const px = cx + Math.cos(th) * (rx + twist - t * 0.85);
        const pz = cz + Math.sin(th) * (rz + twist - t * 0.85);
        const isRustBand = y === 23 || y === 24 || y === 36 || y === 37;
        const isCable = twist > 0.35;
        const col = isRustBand ? cRust(px, y, pz) : (twist < -0.35 ? cCreamD(px, y, pz) : (isCable ? cCream(px, y, pz) : cCocoa(px, y, pz)));
        put(px, y, pz, col, isRustBand ? 1 : 2);
      }
    }
  }

  // Thick knotted front-right wool tail draping diagonally down right chest (y=4..25)
  for (let y = 4; y <= 25; y += 1) {
    const f = (25 - y) / 21;
    const tx = cx + 8.5 + f * 3.0;
    const tz = cz + 13.0 + Math.sin(f * Math.PI) * 1.2;
    const isTassel = y <= 7;
    for (let dx = -4; dx <= 4; dx += 1) {
      if (isTassel && Math.abs(dx) % 2 === 1) continue;
      for (let dz = -1; dz <= 2; dz += 1) {
        const isStripe = (y >= 9 && y <= 12) || (y >= 17 && y <= 18);
        put(tx + dx, y, tz + dz, isTassel ? cCocoa(tx + dx, y, tz + dz) : (isStripe ? cRust(tx + dx, y, tz + dz) : cCream(tx + dx, y, tz + dz)), isStripe ? 1 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(CHUNKY_ID, g, {
    lodLevel: lod,
    id: CHUNKY_ID,
    entryId: CHUNKY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: CHUNKY_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: CHUNKY_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
