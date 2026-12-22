/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wda_hum_winter_thick_scarf.js
 * Wave-15B V2 Handcrafted Upper Scarf (G-OPT13, L3): Human Winter Thick Scarf.
 * Chunky cable-knit rust-red and oatmeal striped scarf coiled around collar & shoulders with long fringed hanging tails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SCARF_ID = 'c11_wda_hum_winter_thick_scarf';
const CELL = 0.01;
const GAP = 0.036;
const MAT_KEYS = Object.freeze(['fabric', 'fur']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SCARF_CLOTH = Object.freeze([
  Object.freeze({
    id: 'winter_scarf_front_tail',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine']),
    anchorOffset: Object.freeze([-0.08, 0.02, 0.13]),
    widthM: 0.14,
    heightM: 0.36,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.016,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.65,
    damping: 0.25,
    windDrag: 0.48,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Winter Thick Scarf',
  labelZh: '冬日厚织围巾',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SCARF_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const rust = normalizeHexNumber(dp.primary, 0x9c452f);
  const cream = normalizeHexNumber(dp.secondary, 0xdfd6c3);
  const ochre = normalizeHexNumber(dp.accent, 0xc78942);

  const pal = {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(ochre),
    metal: hexNumberToString(0x9a8670),
    leather: hexNumberToString(0x523424),
  };

  // Must clear 1.14 upper_refRx=0.1526m, upper_refRz=0.1151m -> span >= 34v wide, >= 26v deep, open center axis
  const vg = new VoxelCraftGrid(44, 52, 34, { voxelSizeMeters: CELL, materialKeys: MAT_KEYS });
  const cRust = makeScaledPaint('silk', rust, CELL, { blendBase: 0.44 });
  const cRustD = makeScaledPaint('silk', scaleLinearHex(rust, 0.68), CELL, { blendBase: 0.46 });
  const cCream = makeScaledPaint('fur', cream, CELL, { blendBase: 0.36 });
  const cOchre = makeScaledPaint('silk', ochre, CELL, { blendBase: 0.38 });

  const cx = 22;
  const cz = 17;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 43 && iy >= 1 && iy < 51 && iz >= 1 && iz < 33) vg.set(ix, iy, iz, col, m);
  };

  // Plush multi-coil knit scarf draped broad across shoulders & collar (y=35..49)
  for (let y = 35; y <= 49; y += 1) {
    const f = (y - 35) / 14;
    // Lower shoulder drape wide enough to clear 1.14 cage (rx=18.2, rz=14.0), narrowing into cozy neck coil
    const rx = 18.2 - Math.pow(f, 0.9) * 5.2;
    const rz = 14.0 - Math.pow(f, 0.9) * 3.4;
    const maxR = Math.max(rx, rz);
    const steps = Math.ceil((Math.PI * 2) / (0.35 / maxR));
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const rib = Math.sin(th * 16 + y * 0.4) * 0.45;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + Math.cos(th) * (rx + rib - t * 0.85);
        const pz = cz + Math.sin(th) * (rz + rib - t * 0.85);
        const stripe = ((y + Math.floor(th * 2)) % 6);
        const col = stripe === 0 ? cCream(px, y, pz) : (stripe === 3 ? cOchre(px, y, pz) : (rib < 0 ? cRustD(px, y, pz) : cRust(px, y, pz)));
        put(px, y, pz, col, stripe === 0 ? 2 : 1);
      }
    }
  }

  // Long front knitted scarf tail hanging down left chest (y=5..38, z=cz+12..14)
  for (let y = 5; y <= 38; y += 1) {
    const f = (38 - y) / 33;
    const tx = cx - 8.5 - Math.sin(f * Math.PI) * 1.6;
    const tz = cz + 12.8 + Math.sin(f * Math.PI * 1.4) * 1.1;
    const isFringe = y <= 8;
    for (let dx = -4; dx <= 4; dx += 1) {
      if (isFringe && (dx % 2 !== 0)) continue;
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = tx + dx;
        const pz = tz + dz;
        const stripe = y >= 11 && y <= 14 || y >= 22 && y <= 24;
        const col = isFringe || stripe ? cCream(px, y, pz) : (y === 15 || y === 21 ? cOchre(px, y, pz) : cRust(px, y, pz));
        put(px, y, pz, col, (isFringe || stripe) ? 2 : 1);
      }
    }
  }

  // Shorter back knitted scarf tail draped over right shoulder blade (y=12..39, z=cz-13)
  for (let y = 12; y <= 39; y += 1) {
    const f = (39 - y) / 27;
    const bx = cx + 8.0 + f * 1.8;
    const bz = cz - 12.6 - Math.sin(f * Math.PI) * 1.0;
    const isFringe = y <= 15;
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && (dx % 2 === 0)) continue;
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = bx + dx;
        const pz = bz + dz;
        const stripe = y >= 18 && y <= 20;
        put(px, y, pz, isFringe || stripe ? cCream(px, y, pz) : cRustD(px, y, pz), (isFringe || stripe) ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(SCARF_ID, vg, {
    lodLevel: lod,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: SCARF_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: SCARF_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
