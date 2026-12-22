/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_wzone_farm_hemp_shirt.js
 * Wave-15B V2 Handcrafted Upper Outfit (G-OPT1, L2): Farm Hemp Shirt.
 * Breathable unbleached coarse-woven hemp work shirt with laced Henley collar, rolled forearm sleeves, and twine belt.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHIRT_ID = 'c7_wzone_farm_hemp_shirt';
const UNIT = 0.01;
const GAP = 0.022;
const MAT_KEYS = Object.freeze(['fabric', 'leather', 'timber']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SHIRT_ID,
  entryId: SHIRT_ID,
  label: 'Farm Hemp Shirt',
  labelZh: '粗麻农夫衫',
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
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hemp = normalizeHexNumber(dp.primary, 0xcab897);
  const straw = normalizeHexNumber(dp.secondary, 0xa8926d);
  const patch = normalizeHexNumber(dp.accent, 0x7e6a50);
  const cord = normalizeHexNumber(dp.leather, 0x62462d);

  const pal = {
    primary: hexNumberToString(hemp),
    secondary: hexNumberToString(straw),
    accent: hexNumberToString(patch),
    metal: hexNumberToString(0x8a7d68),
    leather: hexNumberToString(cord),
  };

  const vg = new VoxelCraftGrid(70, 58, 42, { voxelSizeMeters: UNIT, materialKeys: MAT_KEYS });
  const cHemp = makeScaledPaint('silk', hemp, UNIT, { blendBase: 0.46 });
  const cHempD = makeScaledPaint('silk', scaleLinearHex(hemp, 0.78), UNIT, { blendBase: 0.48 });
  const cStraw = makeScaledPaint('silk', straw, UNIT, { blendBase: 0.44 });
  const cPatch = makeScaledPaint('timber', patch, UNIT, { blendBase: 0.42 });
  const cCord = makeScaledPaint('timber', cord, UNIT, { blendBase: 0.4 });

  const cx = 35;
  const cz = 21;

  // Loose bloused work-shirt torso clearing 1.14 (rx >= 16.5, rz >= 12.8)
  for (let y = 8; y <= 52; y += 1) {
    const isRope = y === 17 || y === 18;
    const isBlouse = y >= 19 && y <= 26;
    const isShoulder = y >= 46;
    let rx = 17.6;
    let rz = 13.4;
    if (isRope) {
      rx = 16.8;
      rz = 12.8;
    } else if (isBlouse) {
      const b = Math.sin(((y - 19) / 7) * Math.PI);
      rx = 17.6 + b * 1.4;
      rz = 13.4 + b * 1.1;
    } else if (isShoulder) {
      const f = (y - 46) / 6;
      rx = 18.8 * (1 - f * 0.42);
      rz = 13.8 * (1 - f * 0.30);
    } else if (y < 17) {
      const f = (17 - y) / 9;
      rx = 17.6 + f * 1.8;
      rz = 13.4 + f * 1.2;
    }

    const wall = 2.2;
    for (let z = 3; z <= 38; z += 1) {
      for (let x = 3; x <= 66; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Open Henley V-neck slit on upper front chest
        if (dz > 6 && y >= 41 && Math.abs(dx) < 1.8 + (y - 41) * 0.35) {
          // Crossed leather lacing cords across V-slit
          if ((y === 43 || y === 46) && Math.abs(dx) < 3.2) {
            vg.set(x, y, z, cCord(x, y, z), 2);
          }
          continue;
        }

        // Open shoulder armholes cleanly through torso flank walls to match hollow sleeve bore
        const ahDy = (y - 44.8) / 3.1;
        const ahDz = (z - (cz + 0.4)) / 4.0;
        if (Math.abs(dx) >= 13.5 && ahDy * ahDy + ahDz * ahDz <= 1.0) continue;

        if (isRope) {
          const isKnot = dz > 8 && Math.abs(dx + 3) <= 2;
          vg.set(x, y, z, isKnot ? cCord(x, y, z) : cStraw(x, y, z), 2);
          continue;
        }
        // Stitched utility shoulder patch on right chest
        const isPatch = dz > 6 && dx >= 5 && dx <= 11 && y >= 29 && y <= 36;
        // Subtle coarse homespun weave texture
        const weave = ((x + y * 2) % 5 === 0) || ((z + y) % 6 === 0);
        const col = isPatch ? cPatch(x, y, z) : (y <= 10 ? cStraw(x, y, z) : (weave ? cHempD(x, y, z) : cHemp(x, y, z)));
        vg.set(x, y, z, col, isPatch ? 3 : 1);
      }
    }
  }

  // Rolled-up 3/4 farmer sleeves with thick folded cuff rolls
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 19; s += 1) {
      const f = s / 19;
      const sx = cx + side * (17.2 + f * 12.2);
      const sy = 46.5 - f * 11.0;
      const sz = cz + f * 1.5;
      const isRoll = s >= 16;
      const rad = isRoll ? 5.6 : 5.0 - f * 0.6;
      const steps = Math.ceil((Math.PI * 2) / (0.38 / rad));
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const px = Math.round(sx + side * Math.cos(a) * rad * 0.55);
        const py = Math.round(sy + Math.cos(a) * rad * 0.85);
        const pz = Math.round(sz + Math.sin(a) * rad);
        if (px >= 2 && px < 68 && py >= 2 && py < 56 && pz >= 2 && pz < 40) {
          vg.set(px, py, pz, isRoll ? cStraw(px, py, pz) : cHemp(px, py, pz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SHIRT_ID, vg, {
    lodLevel: lod,
    id: SHIRT_ID,
    entryId: SHIRT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
