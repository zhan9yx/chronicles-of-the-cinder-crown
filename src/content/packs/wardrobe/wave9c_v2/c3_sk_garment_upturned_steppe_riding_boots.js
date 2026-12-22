/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_sk_garment_upturned_steppe_riding_boots.js
 * Wave-9C V2 Handcrafted Paired Footwear (G-OPT1, L2): Upturned Steppe Riding Boots.
 * Curved ski-tip upturned toe box, embroidered collar cuff, flat steppe stirrup sole grounded flush at y=0.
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

const STEPPE_BOOT_ID = 'c3_sk_garment_upturned_steppe_riding_boots';
const STEP = 0.01;
const GAP_M = 0.022;
const SB_MATS = Object.freeze(['leather', 'silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: STEPPE_BOOT_ID,
  entryId: STEPPE_BOOT_ID,
  label: 'Upturned Steppe Riding Boots',
  labelZh: '草原翘头骑靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function steppeColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x5c2f1f);
  const red = normalizeHexNumber(s.secondary, 0xb83c2f);
  const gold = normalizeHexNumber(s.accent, 0xe0b24d);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(red),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(hide),
    h: { hide, sole: scaleLinearHex(hide, 0.50), red, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = steppeColors(o);

  const g = new VoxelCraftGrid(44, 38, 42, { voxelSizeMeters: STEP, materialKeys: SB_MATS });
  const cHide = makeScaledPaint('timber', pal.h.hide, STEP, { blendBase: 0.42 });
  const cSole = makeScaledPaint('timber', pal.h.sole, STEP, { blendBase: 0.52 });
  const cRed = makeScaledPaint('silk', pal.h.red, STEP, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.h.gold, STEP, { blendBase: 0.25 });

  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 0 && iy < 36 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 22 + sgn * 10.6;
    // Flat steppe stirrup sole grounded flush at y=0..1, curving upward cleanly into ski-tip prow
    for (let z = 6; z <= 36; z += 1) {
      const f = (z - 6) / 30;
      const liftY = f > 0.70 ? Math.round(((f - 0.70) / 0.30) ** 1.5 * 8.0) : 0;
      const halfW = f < 0.3 ? 4.0 : (f < 0.65 ? 4.5 : Math.max(1.4, 4.5 - (f - 0.65) * 9.0));
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        stamp(x, liftY, z, cSole(x, liftY, z), 1);
        stamp(x, liftY + 1, z, cSole(x, liftY + 1, z), 1);
      }
    }

    // Boot vamp & dramatic upturned prow toe cap
    for (let z = 7; z <= 35; z += 1) {
      const f = (z - 7) / 28;
      const liftY = f > 0.68 ? Math.round(((f - 0.68) / 0.32) ** 1.5 * 8.0) : 0;
      const halfW = f < 0.3 ? 3.9 : (f < 0.65 ? 4.3 : Math.max(1.4, 4.3 - (f - 0.65) * 9.2));
      const maxY = f > 0.68 ? liftY + 4 : Math.round(12.5 - Math.max(0, f - 0.25) * 10.5);
      for (let y = liftY + 1; y <= maxY; y += 1) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
          const dx = Math.abs(x - cx);
          // Wave-17C P0 Fix: keep rear heel wall (z = 7..9) solidly closed on both boots
          if (dx < halfW - 1.5 && y < maxY - 1 && z > 9 && z < 30) continue;
          stamp(x, y, z, f > 0.76 ? cGold(x, y, z) : cHide(x, y, z), f > 0.76 ? 3 : 1);
        }
      }
    }

    // Wave-17C P0 Fix: seal rear heel-to-shaft transition wall (zero pinhole gap)
    for (let y = 2; y <= 14; y += 1) {
      for (let z = 7; z <= 9; z += 1) {
        for (let x = Math.floor(cx - 3.6); x <= Math.ceil(cx + 3.6); x += 1) {
          stamp(x, y, z, y <= 3 ? cSole(x, y, z) : cHide(x, y, z), 1);
        }
      }
    }
    // Curved calf shaft with contrasting embroidered red/gold Steppe collar cuff
    for (let y = 11; y <= 33; y += 1) {
      const u = (y - 11) / 22;
      const rx = 4.9 + u * 1.4;
      const rz = 5.4 + u * 1.2;
      const cz = 13.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.8)) ** 2 + (dz / (rz - 1.8)) ** 2 < 1.0) continue;
          const isCuff = y >= 28;
          const isGoldWave = isCuff && ((Math.round(x) + y) % 3 === 0);
          stamp(x, y, z, isGoldWave ? cGold(x, y, z) : (isCuff ? cRed(x, y, z) : cHide(x, y, z)), isGoldWave ? 3 : (isCuff ? 2 : 1));
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(STEPPE_BOOT_ID, g, {
    lodLevel: lod,
    id: STEPPE_BOOT_ID,
    entryId: STEPPE_BOOT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: SB_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
