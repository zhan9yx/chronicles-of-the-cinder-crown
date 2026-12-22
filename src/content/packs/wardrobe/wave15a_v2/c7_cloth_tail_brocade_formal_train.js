/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_tail_brocade_formal_train.js
 * Wave-15A V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L3): Brocade Formal Train.
 * Regal crimson-gold jacquard silk split overskirt with sweeping extended rear court train,
 * gilded sash belt, deep >=50% lateral stride slits, and clear open interior across all stature tiers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TRAIN_ID = 'c7_cloth_tail_brocade_formal_train';
const UNIT = 0.01;
const CLEAR_M = 0.036;
const TRAIN_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TRAIN_ID,
  entryId: TRAIN_ID,
  label: 'Brocade Formal Train',
  labelZh: '织锦礼仪拖尾裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brocadeColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wine = normalizeHexNumber(s.primary, 0x6e1e2b);
  const ivory = normalizeHexNumber(s.secondary, 0xdfd1b4);
  const gold = normalizeHexNumber(s.metal, 0xd8aa44);
  const plum = normalizeHexNumber(s.accent, 0x451522);
  return {
    primary: hexNumberToString(wine),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(plum),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x4a2a20),
    h: { wine, wineHi: scaleLinearHex(wine, 1.24), ivory, gold, plum },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = brocadeColors(o);

  const g = new VoxelCraftGrid(54, 54, 56, { voxelSizeMeters: UNIT, materialKeys: TRAIN_MATS });
  const cWine = makeScaledPaint('silk', pal.h.wine, UNIT, { blendBase: 0.42 });
  const cWineHi = makeScaledPaint('silk', pal.h.wineHi, UNIT, { blendBase: 0.40 });
  const cPlum = makeScaledPaint('silk', pal.h.plum, UNIT, { blendBase: 0.46 });
  const cIvory = makeScaledPaint('silk', pal.h.ivory, UNIT, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', pal.h.gold, UNIT, { blendBase: 0.24 });

  const cx = 27;
  const cz = 31;
  const setVox = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 52 && iy >= 2 && iy < 52 && iz >= 2 && iz < 54) g.set(ix, iy, iz, col, m);
  };

  // Sculpted formal brocade skirt with deep lateral slits (>=55% height) and sweeping rear court train (-Z)
  for (let y = 4; y <= 48; y += 1) {
    const drop = (48 - y) / 44;
    const rx = 18.8 + drop * 5.2;
    const rzFront = 14.4 + drop * 3.8;
    const rzBack = 14.6 + drop * 13.5; // Dramatic extended formal court train sweeping backward
    const wall = y >= 43 ? 2.8 : 2.3;

    for (let z = 3; z <= 52; z += 1) {
      for (let x = 3; x <= 50; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz < 0 ? rzBack : rzFront;
        const pleat = Math.sin(Math.atan2(dz, dx) * 10) * (drop * 0.9);
        const effRx = rx + pleat;
        const effRz = rz + pleat;
        const qO = (dx / effRx) ** 2 + (dz / effRz) ** 2;
        const qI = (dx / Math.max(5, effRx - wall)) ** 2 + (dz / Math.max(5, effRz - wall)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        // Real G-OPT12 open lateral slits on left and right spanning y=4..29 (~57% of skirt height)
        if (y <= 32 && z >= 20 && z <= 35 && Math.abs(dx) > 9.5) continue;
        // Front panel ends slightly higher at knee-calf (y=12) while rear train sweeps all the way to y=4
        if (dz >= 0 && y < 12) continue;

        const isWaist = y >= 43;
        const isHemGold = (dz >= 0 && y <= 14) || (dz < 0 && y <= 7);
        const isSlitTrim = y <= 29 && Math.abs(Math.abs(dz) - 5.6) <= 1.0;
        const brocadeDiamond = ((Math.abs(dx) + y) % 8 === 0 || (Math.abs(dx) - y + 80) % 8 === 0) && !isWaist;

        if (isHemGold || isSlitTrim || (isWaist && (y === 43 || y === 48))) {
          setVox(x, y, z, cGold(x, y, z), 3);
        } else if (isWaist) {
          setVox(x, y, z, dz > 10 && Math.abs(dx) <= 2.5 ? cGold(x, y, z) : cPlum(x, y, z), dz > 10 && Math.abs(dx) <= 2.5 ? 3 : 2);
        } else if (brocadeDiamond) {
          setVox(x, y, z, cIvory(x, y, z), 1);
        } else {
          setVox(x, y, z, dz < -10 ? cWineHi(x, y, z) : cWine(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(TRAIN_ID, g, {
    lodLevel: lod,
    id: TRAIN_ID,
    entryId: TRAIN_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: TRAIN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
