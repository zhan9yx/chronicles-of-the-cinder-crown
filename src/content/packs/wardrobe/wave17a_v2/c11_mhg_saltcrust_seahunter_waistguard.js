/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_saltcrust_seahunter_waistguard.js
 * Wave-17A V2 Handcrafted Waist Ornament (G-OPT1, L3): Saltcrust Spoutbeast Hunter Tassets.
 * Deep-sea hide waistguard riveted with crystalline salt-white scale tassets, trailing
 * sea-blue rear apron flap, and twin spout-bone pressure tube charms.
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

const GUARD_ID = 'c11_mhg_saltcrust_seahunter_waistguard';
const VS = 0.01;
const OFF = 0.036;
const SEA_MATS = Object.freeze(['leather', 'scale', 'bone', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GUARD_ID,
  entryId: GUARD_ID,
  label: 'Saltcrust Spoutbeast Hunter Tassets',
  labelZh: '盐壳海猎护腰',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function saltPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x2c485c);
  const salt = normalizeHexNumber(s.primary, 0xd8dee2);
  const aqua = normalizeHexNumber(s.secondary, 0x568096);
  const bone = normalizeHexNumber(s.accent, 0xcabfa2);
  const brass = normalizeHexNumber(s.metal, 0xb8964c);
  return {
    primary: hexNumberToString(salt),
    secondary: hexNumberToString(aqua),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    c: { hide, hideDk: scaleLinearHex(hide, 0.62), salt, aqua, bone, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = saltPalette(cfg);
  const vg = new VoxelCraftGrid(52, 34, 42, { voxelSizeMeters: VS, materialKeys: SEA_MATS });

  const mHide = makeScaledPaint('timber', pal.c.hide, VS, { blendBase: 0.42 });
  const mHideDk = makeScaledPaint('timber', pal.c.hideDk, VS, { blendBase: 0.46 });
  const mSalt = makeScaledPaint('glaze', pal.c.salt, VS, { blendBase: 0.24 });
  const mAqua = makeScaledPaint('scale', pal.c.aqua, VS, { blendBase: 0.34 });
  const mBone = makeScaledPaint('glaze', pal.c.bone, VS, { blendBase: 0.28 });
  const mBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.22 });

  const cx = 26;
  const cz = 21;
  const draw = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 32 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, mat);
  };

  // Wide sea-hunter thick belt ring with brass clasp and salt-crystal rivets (y=18..28)
  for (let y = 18; y <= 28; y += 1) {
    const rx = 18.2 + (y === 18 || y === 28 ? 0.6 : 0);
    const rz = 13.6 + (y === 18 || y === 28 ? 0.5 : 0);
    const nA = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const isBuckle = sa > 0.85 && Math.abs(ca) < 0.22 && y >= 20 && y <= 26;
      const isRim = y === 18 || y === 28;
      for (let t = 0; t <= 2.2; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        if (isBuckle) {
          draw(px, y, pz, mBrass(px, y, pz), 4);
        } else if (isRim) {
          draw(px, y, pz, mSalt(px, y, pz), 2);
        } else {
          draw(px, y, pz, sa < -0.2 ? mHideDk(px, y, pz) : mHide(px, y, pz), 1);
        }
      }
    }
  }

  // Fishscale-layered salt-crystal hip tassets hanging on both sides (y=6..19)
  for (const side of [-1, 1]) {
    for (let y = 6; y <= 19; y += 1) {
      const f = (19 - y) / 13;
      const arcSpan = 0.58 - f * 0.14;
      const centerA = side === 1 ? 0 : Math.PI;
      for (let dA = -arcSpan; dA <= arcSpan; dA += 0.045) {
        const ang = centerA + dA;
        const rx = 19.0 + f * 1.4;
        const rz = 14.2 + f * 1.0;
        const scallop = Math.sin((dA + arcSpan) * 14) > 0.2;
        for (let t = 0; t <= 1.8; t += 0.7) {
          const px = cx + Math.cos(ang) * (rx - t);
          const pz = cz + Math.sin(ang) * (rz - t);
          const rowAlt = (y % 4) < 2;
          const col = rowAlt ? mSalt(px, y, pz) : (scallop ? mAqua(px, y, pz) : mHide(px, y, pz));
          draw(px, y, pz, col, rowAlt ? 2 : (scallop ? 2 : 1));
        }
      }
    }
  }

  // Rear sea-blue leather flap + twin hollow bone spout-tube charms hanging on back-right
  for (let y = 7; y <= 19; y += 1) {
    const f = (19 - y) / 12;
    const hw = 10.5 - f * 2.5;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const px = cx + dx;
      const pz = cz - 14.0 - f * 1.2;
      draw(px, y, pz, y <= 9 ? mSalt(px, y, pz) : mAqua(px, y, pz), y <= 9 ? 2 : 1);
      draw(px, y, pz + 0.8, mHideDk(px, y, pz + 0.8), 1);
    }
  }
  for (const bx of [15, 19]) {
    for (let y = 11; y <= 21; y += 1) {
      draw(cx + bx, y, cz - 7.5, y % 5 === 0 ? mBrass(cx + bx, y, cz - 7.5) : mBone(cx + bx, y, cz - 7.5), y % 5 === 0 ? 4 : 3);
    }
  }

  const handle = buildCraftAssetHandle(GUARD_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: GUARD_ID,
    entryId: GUARD_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: SEA_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
