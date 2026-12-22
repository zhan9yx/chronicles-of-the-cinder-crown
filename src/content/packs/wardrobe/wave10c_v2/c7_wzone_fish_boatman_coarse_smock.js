/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_fish_boatman_coarse_smock.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): Boatman Coarse Smock.
 * Loose salt-faded blue boatman smock with square sailor yoke, wide sloping sleeves, hemp rope neck tie.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FBS_ID = 'c7_wzone_fish_boatman_coarse_smock';
const U = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FBS_ID,
  entryId: FBS_ID,
  label: 'Boatman Coarse Smock',
  labelZh: '船夫粗麻罩衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function smockColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const blue = normalizeHexNumber(s.primary, 0x3b5870);
  const cream = normalizeHexNumber(s.secondary, 0xb8b09c);
  const rope = normalizeHexNumber(s.leather, 0x7d6543);
  return {
    primary: hexNumberToString(blue),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(rope),
    metal: hexNumberToString(0x888f96),
    leather: hexNumberToString(rope),
    v: { blue, stripe: scaleLinearHex(blue, 0.72), cream, rope },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = smockColors(o);
  const g = new VoxelCraftGrid(64, 54, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cBlue = makeScaledPaint('silk', pal.v.blue, U, { blendBase: 0.44 });
  const cStripe = makeScaledPaint('silk', pal.v.stripe, U, { blendBase: 0.46 });
  const cCream = makeScaledPaint('silk', pal.v.cream, U, { blendBase: 0.42 });
  const cRope = makeScaledPaint('timber', pal.v.rope, U, { blendBase: 0.42 });

  const mx = 32;
  const mz = 18;
  for (let y = 4; y <= 49; y += 1) {
    const f = (49 - y) / 45;
    const rx = 16.4 + f * 2.2; // Loose flaring smock body
    const rz = 12.6 + f * 1.6;
    for (let z = 2; z <= 34; z += 1) {
      for (let x = 12; x <= 52; x += 1) {
        const dx = x - mx;
        const dz = z - czClamp(mz);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 46 && Math.hypot(dx, dz) < 7.6) continue;
        const isYoke = y >= 40;
        const isRope = y === 45 && dz > 6 && Math.abs(dx) <= 4;
        const isHemStripe = y === 7 || y === 10;
        const col = isRope ? cRope(x, y, z) : (isYoke ? cCream(x, y, z) : (isHemStripe ? cStripe(x, y, z) : cBlue(x, y, z)));
        g.set(x, y, z, col, isRope ? 2 : 1);
      }
    }
  }
  function czClamp(v) { return v; }
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 17; k += 1) {
      const sx = mx + s * (15.0 + k * 0.85);
      const sy = 43.0 - k * 0.88;
      const rr = 6.2 - k * 0.08;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(mz + dz), k >= 15 ? cCream(sx, sy + dy, mz + dz) : cBlue(sx, sy + dy, mz + dz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(FBS_ID, g, {
    lodLevel: lod,
    id: FBS_ID,
    entryId: FBS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
