/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_eb_garment_starweave_ranger_tunic.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L2): Starweave Ranger Tunic.
 * Agile mid-thigh archer tunic: asymmetric left-shoulder leaf capelet, diagonal quiver strap, chevron split skirt.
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

const RANGER_ID = 'c4_eb_garment_starweave_ranger_tunic';
const GRID_VS = 0.01;
const OFFSET_M = 0.023;
const RANGER_MATS = Object.freeze(['fabric', 'leather', 'silk', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RANGER_ID,
  entryId: RANGER_ID,
  label: 'Starweave Ranger Tunic',
  labelZh: '星织游侠长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/emerald_bough_starlight_sanctum/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rangerTones(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const moss = normalizeHexNumber(src.primary, 0x264b37);
  const sage = normalizeHexNumber(src.secondary, 0x4f785c);
  const bark = normalizeHexNumber(src.leather, 0x523724);
  const silver = normalizeHexNumber(src.metal, 0xc9d2ce);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(silver),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(bark),
    raw: { moss, mossDark: scaleLinearHex(moss, 0.62), sage, bark, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = rangerTones(o);

  const vg = new VoxelCraftGrid(76, 68, 48, { voxelSizeMeters: GRID_VS, materialKeys: RANGER_MATS });
  const mMoss = makeScaledPaint('silk', pal.raw.moss, GRID_VS, { blendBase: 0.45 });
  const mMossD = makeScaledPaint('silk', pal.raw.mossDark, GRID_VS, { blendBase: 0.48 });
  const mSage = makeScaledPaint('silk', pal.raw.sage, GRID_VS, { blendBase: 0.42 });
  const mBark = makeScaledPaint('timber', pal.raw.bark, GRID_VS, { blendBase: 0.42 });
  const mStar = makeScaledPaint('metal', pal.raw.silver, GRID_VS, { blendBase: 0.25 });

  const cx = 38;
  const cz = 24;
  const mark = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 66 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, mat);
  };

  // Distinct compact cinched-waist archer tunic with dramatic chevron split skirt and asymmetric shoulder scarf
  for (let y = 6; y <= 58; y += 1) {
    const isSkirt = y <= 24;
    const isWaist = y >= 25 && y <= 29;
    const isYoke = y >= 50;

    let rx = 16.0;
    let rz = 12.2;
    if (isSkirt) {
      const f = (24 - y) / 18;
      rx = 16.0 + f * 4.4;
      rz = 12.2 + f * 3.0;
    } else if (isWaist) {
      rx = 15.2;
      rz = 11.4;
    } else if (isYoke) {
      const f = (y - 50) / 8;
      rx = 18.8 * (1 - f * 0.48);
      rz = 13.6 * (1 - f * 0.36);
    } else {
      const f = (y - 29) / 21;
      rx = 15.4 + f * 3.4;
      rz = 11.6 + f * 2.0;
    }

    const wall = isYoke ? 3.2 : 2.1;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Real Opt-2 side slits spanning y=6..19
        if (isSkirt && y <= 19 && Math.abs(dz) <= 4.2) continue;
        // Steep pointed chevron hem
        const chevDrop = Math.max(0, 6 - Math.floor(Math.abs(dx) / 2.6));
        if (isSkirt && y < 6 + (6 - chevDrop)) continue;

        // Diagonal woven leather quiver strap
        if (!isSkirt && Math.abs((y - 36) + dx * 0.85) <= 2.0) {
          const buckle = dz > 0 && Math.abs(dx) <= 1.8 && Math.abs(y - 36) <= 2.1;
          mark(x, y, z, buckle ? mStar(x, y, z) : mBark(x, y, z), buckle ? 4 : 2);
          continue;
        }
        if (isWaist) {
          mark(x, y, z, dz > 0 && Math.abs(dx) <= 2.0 ? mStar(x, y, z) : mBark(x, y, z), dz > 0 && Math.abs(dx) <= 2.0 ? 4 : 2);
          continue;
        }
        const trim = y === 12 || y === 50;
        mark(x, y, z, trim ? mStar(x, y, z) : (dz < 0 ? mMossD(x, y, z) : mMoss(x, y, z)), trim ? 4 : 1);
      }
    }
  }

  // Asymmetric left-shoulder sage leaf-pointed mantle drape fused onto shoulder & chest
  for (let y = 34; y <= 55; y += 1) {
    const f = (55 - y) / 21;
    const widthX = 11.5 - f * 4.5;
    for (let dx = -19; dx <= -4; dx += 1) {
      if (dx < -4 - widthX - 7) continue;
      for (let dz = -13; dz <= 12; dz += 1) {
        const d2 = ((dx + 12) / 9.5) ** 2 + (dz / 13.5) ** 2;
        if (d2 > 1.0 || d2 < 0.45) continue;
        if (y < 38 && Math.abs(dz) > 6 - (38 - y)) continue;
        mark(cx + dx, y, cz + dz, y === 34 || y === 55 ? mStar(cx + dx, y, cz + dz) : mSage(cx + dx, y, cz + dz), y === 34 || y === 55 ? 4 : 3);
      }
    }
  }

  // Tapered forest sleeves raised slightly higher for dynamic archer profile
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 31; s += 1) {
      const f = s / 31;
      const sx = cx + sgn * (17.2 + f * 15.2);
      const sy = 50.0 - (f ** 1.05) * 19.0;
      const sz = cz + f * 4.2;
      const r = 5.0 - f * 1.4;
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * r * 0.72;
        const py = sy + Math.cos(ang) * r * 0.70;
        const pz = sz + Math.sin(ang) * r;
        const isLace = f > 0.72 && (s % 3 === 0);
        mark(px, py, pz, isLace ? mBark(px, py, pz) : mMoss(px, py, pz), isLace ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(RANGER_ID, vg, {
    lodLevel: lod,
    id: RANGER_ID,
    entryId: RANGER_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_VS },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: RANGER_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
