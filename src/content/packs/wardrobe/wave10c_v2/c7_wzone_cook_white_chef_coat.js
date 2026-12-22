/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_cook_white_chef_coat.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): White Double-Breasted Chef Coat.
 * Crisp ivory cotton chef coat with mandarin collar, twin rows of brass buttons, rolled elbow sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WCC_ID = 'c7_wzone_cook_white_chef_coat';
const STEP = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WCC_ID,
  entryId: WCC_ID,
  label: 'White Double-Breasted Chef Coat',
  labelZh: '双排扣白棉厨师服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function chefColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const cotton = normalizeHexNumber(s.primary, 0xeae6dc);
  const piping = normalizeHexNumber(s.secondary, 0x3b3530);
  const brass = normalizeHexNumber(s.metal, 0xc8a44d);
  return {
    primary: hexNumberToString(cotton),
    secondary: hexNumberToString(piping),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(piping),
    v: { cotton, shade: scaleLinearHex(cotton, 0.85), piping, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = chefColors(o);
  const g = new VoxelCraftGrid(62, 56, 36, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cCotton = makeScaledPaint('silk', pal.v.cotton, STEP, { blendBase: 0.36 });
  const cShade = makeScaledPaint('silk', pal.v.shade, STEP, { blendBase: 0.42 });
  const cPipe = makeScaledPaint('timber', pal.v.piping, STEP, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, STEP, { blendBase: 0.24 });

  const cx = 31;
  const cz = 18;
  for (let y = 4; y <= 52; y += 1) {
    const isCollar = y >= 47;
    const rx = isCollar ? 9.8 : 16.5 + (y < 14 ? 0.8 : 0);
    const rz = isCollar ? 9.0 : 12.8;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 11; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.3)) ** 2 + (dz / Math.max(2, rz - 2.3)) ** 2 < 1.0) continue;
        if (dz > 2 && isCollar && Math.abs(dx) < 3.0) continue;
        const isLapel = dz > 9 && y >= 14 && y <= 46 && Math.abs(dx - 2.2) <= 0.7;
        const isBtn = dz > 9 && y >= 18 && y <= 42 && (y % 6 === 0) && (Math.abs(Math.abs(dx) - 3.6) <= 0.8);
        const col = isBtn ? cBrass(x, y, z) : (isLapel || y === 49 ? cPipe(x, y, z) : (y <= 6 ? cShade(x, y, z) : cCotton(x, y, z)));
        g.set(x, y, z, col, isBtn ? 2 : isLapel ? 3 : 1);
      }
    }
  }
  // Welded shoulder yoke bridge connecting mandarin collar (y=47) to coat shoulders (y=45..47)
  for (let y = 45; y <= 47; y += 1) {
    for (let z = 4; z <= 32; z += 1) {
      for (let x = 13; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = (dx / 16.5) ** 2 + (dz / 12.8) ** 2;
        const inner = (dx / 7.5) ** 2 + (dz / 6.8) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        if (dz > 2 && Math.abs(dx) < 3.0) continue;
        g.set(x, y, z, cCotton(x, y, z), 1);
      }
    }
  }
  // Rolled mid-forearm chef sleeves
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 14; k += 1) {
      const sx = cx + s * (15.0 + k * 0.85);
      const sy = 42.5 - k * 0.9;
      const rr = k >= 12 ? 6.6 : 6.0 - k * 0.05;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(cz + dz), k >= 12 ? cShade(sx, sy + dy, cz + dz) : cCotton(sx, sy + dy, cz + dz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(WCC_ID, g, {
    lodLevel: lod,
    id: WCC_ID,
    entryId: WCC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
