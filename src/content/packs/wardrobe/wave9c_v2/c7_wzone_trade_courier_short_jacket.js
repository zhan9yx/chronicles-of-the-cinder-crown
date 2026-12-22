/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_courier_short_jacket.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT1, L2): Courier Short Cropped Jacket.
 * Snug waist-length cut, high storm collar, diagonal leather satchel strap, buttoned dispatch pocket, pleated elbow sleeves.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const COURIER_KEY = 'c7_wzone_trade_courier_short_jacket';
const GRID_CELL = 0.01;
const SKIN_GAP = 0.023;
const USED_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: COURIER_KEY,
  entryId: COURIER_KEY,
  label: 'Courier Short Dispatch Jacket',
  labelZh: '驿使短款束腰夹克',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SKIN_GAP,
  clearanceM: SKIN_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function courierColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ochre = normalizeHexNumber(s.primary, 0x9b6b37);
  const strap = normalizeHexNumber(s.leather, 0x452a1b);
  const buckle = normalizeHexNumber(s.metal, 0xcda14a);
  return {
    primary: hexNumberToString(ochre),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(buckle),
    metal: hexNumberToString(buckle),
    leather: hexNumberToString(strap),
    h: { ochre, ochreDeep: scaleLinearHex(ochre, 0.62), strap, buckle },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = courierColors(o);

  // Compact cropped height (y=6..48 -> ~0.42m torso) giving distinct silhouette ratio vs long coats
  const blk = new VoxelCraftGrid(70, 56, 44, { voxelSizeMeters: GRID_CELL, materialKeys: USED_MATS });
  const mCanvas = makeScaledPaint('silk', pal.h.ochre, GRID_CELL, { blendBase: 0.44 });
  const mCanvasDk = makeScaledPaint('silk', pal.h.ochreDeep, GRID_CELL, { blendBase: 0.48 });
  const mStrap = makeScaledPaint('timber', pal.h.strap, GRID_CELL, { blendBase: 0.40 });
  const mBuckle = makeScaledPaint('metal', pal.h.buckle, GRID_CELL, { blendBase: 0.28 });

  const cx = 35;
  const cz = 22;
  const poke = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 68 && iy >= 2 && iy < 54 && iz >= 2 && iz < 42) blk.set(ix, iy, iz, col, m);
  };

  for (let y = 6; y <= 49; y += 1) {
    const highCollar = y >= 44;
    const shoulderTaper = y >= 39 && y < 44;
    const t = Math.max(0, Math.min(1, (y - 6) / 33));
    const rx = highCollar ? 10.2 : (shoulderTaper ? 19.6 * (1 - (y - 39) / 5) + 10.2 * ((y - 39) / 5) : 16.4 + t * 3.2);
    const rz = highCollar ? 9.2 : (shoulderTaper ? 13.8 * (1 - (y - 39) / 5) + 9.2 * ((y - 39) / 5) : 12.2 + Math.sin(t * Math.PI * 0.9) * 1.8);
    const thick = shoulderTaper ? 3.4 : 2.1;

    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - thick)) ** 2 + (dz / Math.max(2, rz - thick)) ** 2 < 1.0) continue;

        // Angled dispatch satchel cross-strap running right shoulder to left lower hip
        if (!highCollar && Math.abs((y - 24) - dx * 0.9) <= 2.3) {
          const isBrass = dz > 0 && Math.abs(dx) <= 1.8 && Math.abs(y - 24) <= 2.4;
          poke(x, y, z, isBrass ? mBuckle(x, y, z) : mStrap(x, y, z), isBrass ? 3 : 2);
          continue;
        }
        // Buttoned chest dispatch pocket on upper left front
        if (dz > 0 && dx >= -11 && dx <= -4 && y >= 25 && y <= 33) {
          const isFlap = y === 32 || y === 33;
          const isBtn = y === 31 && dx === -7;
          poke(x, y, z + 1, isBtn ? mBuckle(x, y, z) : (isFlap ? mStrap(x, y, z) : mCanvasDk(x, y, z)), isBtn ? 3 : (isFlap ? 2 : 1));
        }
        const isHem = y <= 8;
        poke(x, y, z, isHem ? mStrap(x, y, z) : (highCollar ? mCanvasDk(x, y, z) : mCanvas(x, y, z)), isHem ? 2 : 1);
      }
    }
  }

  // Short pleated courier elbow sleeves extending slightly out for brisk silhouette
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 24; k += 1) {
      const f = k / 24;
      const sx = cx + sgn * (17.8 + f * 11.2);
      const sy = 38.0 - (f ** 1.05) * 18.0;
      const sz = cz + f * 2.5;
      const rad = 5.4 - f * 0.8 + (f > 0.78 ? 0.9 : 0);
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * rad * 0.72;
        const py = sy + Math.cos(ang) * rad * 0.72;
        const pz = sz + Math.sin(ang) * rad;
        poke(px, py, pz, f > 0.82 ? mStrap(px, py, pz) : mCanvas(px, py, pz), f > 0.82 ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(COURIER_KEY, blk, {
    lodLevel: lod,
    id: COURIER_KEY,
    entryId: COURIER_KEY,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SKIN_GAP,
    clearanceM: SKIN_GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_CELL },
  });
  return {
    ...handle,
    grid: blk,
    materialKeys: USED_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
