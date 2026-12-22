/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_morningstar_brocade_doublet.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT1): Morningstar Brocade Doublet.
 * Tailored hourglass torso, sloped shoulder yoke fused to mandarin collar, puffed paned sleeves, brass buttons.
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

const ENTRY_ID = 'c2_ward_upper_morningstar_brocade_doublet';
const VS = 0.01;
const SHELL_OFFSET_M = 0.024;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Morningstar Brocade Doublet',
  labelZh: '晨星织锦紧身上衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brocadePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(src.primary, 0x1e2c48);
  const crimson = normalizeHexNumber(src.secondary, 0x822432);
  const gold = normalizeHexNumber(src.metal, 0xe0b24d);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(normalizeHexNumber(src.leather, 0x2f1e18)),
    hex: { navy, crimson, gold, navyDeep: scaleLinearHex(navy, 0.6) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = brocadePalette(o);

  const g = new VoxelCraftGrid(70, 68, 44, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pNavy = makeScaledPaint('silk', pal.hex.navy, VS, { blendBase: 0.45 });
  const pDeep = makeScaledPaint('silk', pal.hex.navyDeep, VS, { blendBase: 0.48 });
  const pCrim = makeScaledPaint('silk', pal.hex.crimson, VS, { blendBase: 0.40 });
  const pGold = makeScaledPaint('metal', pal.hex.gold, VS, { blendBase: 0.28 });

  const cx = 35;
  const cz = 22;
  const plot = (x, y, z, col, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 68 && iy >= 2 && iy < 66 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Tailored hourglass doublet body with sloped shoulder yoke fused cleanly into mandarin collar
  for (let y = 6; y <= 60; y += 1) {
    const isPeplum = y <= 14;
    const isYoke = y >= 50 && y <= 55;
    const isCollar = y > 55;
    const hourglass = y < 22 ? 1.0 + (22 - y) * 0.015 : (y < 36 ? 0.94 + Math.abs(y - 26) * 0.008 : 1.0 + (y - 36) * 0.012);
    const baseRx = 16.4 * (y < 50 ? hourglass : 1.168);
    const baseRz = 12.2 * (y < 50 ? hourglass : 1.168);
    const yokeT = isYoke ? (y - 50) / 5 : 0;
    const rx = isCollar ? 9.4 : (isYoke ? baseRx * (1 - yokeT) + 9.4 * yokeT : 16.4 * hourglass);
    const rz = isCollar ? 8.6 : (isYoke ? baseRz * (1 - yokeT) + 8.6 * yokeT : 12.2 * hourglass);
    const innerThick = isYoke ? 3.2 : 2.1;

    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(2, rx - innerThick)) ** 2 + (dz / Math.max(2, rz - innerThick)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        if (isPeplum && y < 10 && Math.abs(Math.sin(Math.atan2(dz, dx) * 4)) < 0.28) continue;
        if (isCollar && y >= 59 && qI > 0.72) continue;

        if (dz > 0 && Math.abs(dx) <= 1.2 && y >= 16 && y <= 57) {
          const isBtn = y % 5 === 0;
          plot(x, y, z + (isBtn ? 1 : 0), isBtn ? pGold(x, y, z) : pCrim(x, y, z), isBtn ? 3 : 2);
          continue;
        }
        const isPiping = y === 15 || y === 55 || (isPeplum && y === 10);
        plot(x, y, z, isPiping ? pGold(x, y, z) : (Math.abs(Math.sin(y * 0.4) * Math.cos(x * 0.4)) > 0.55 ? pDeep(x, y, z) : pNavy(x, y, z)), isPiping ? 3 : 1);
      }
    }
  }

  // Puffed upper shoulder heads tapering cleanly into fitted buttoned cuffs
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 34; s += 1) {
      const f = s / 34;
      const sx = cx + sgn * (16.5 + f * 12.6);
      const sy = 50.0 - (f ** 1.12) * 32.0;
      const sz = cz + (f < 0.4 ? -f * 2.5 : (f - 0.4) * 5.0);
      const puff = f < 0.3 ? 6.8 + Math.sin((f / 0.3) * Math.PI) * 1.4 : 5.4 - (f - 0.3) * 2.0;
      const isPane = f < 0.32 && (Math.floor(s / 2) % 2 === 0);
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * puff * 0.72;
        const py = sy + Math.cos(ang) * puff * 0.70;
        const pz = sz + Math.sin(ang) * puff;
        const col = f > 0.9 ? pGold(px, py, pz) : (isPane && a % 6 === 0 ? pCrim(px, py, pz) : pNavy(px, py, pz));
        plot(px, py, pz, col, f > 0.9 ? 3 : (isPane ? 2 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
