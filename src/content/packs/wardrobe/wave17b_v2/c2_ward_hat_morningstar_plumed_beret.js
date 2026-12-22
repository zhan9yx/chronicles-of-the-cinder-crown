/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_hat_morningstar_plumed_beret.js
 * Wave-17B V2 Handcrafted Headwear (G-OPT1, L2): Morningstar White-Plumed Velvet Court Beret.
 * Asymmetrically tilted crimson velvet beret disc with gold braid headband, jewel brooch, and tall curved ostrich plume.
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

const BERET_ID = 'c2_ward_hat_morningstar_plumed_beret';
const VX = 0.01;
const OFF_M = 0.023;
const BERET_MATS = Object.freeze(['silk', 'brass', 'fabric']);
const GUARD = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BERET_ID,
  entryId: BERET_ID,
  label: 'Morningstar White-Plumed Velvet Court Beret',
  labelZh: '晨星白羽天鹅绒宫廷贝雷帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: GUARD,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function courtColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const velvet = normalizeHexNumber(src.primary, 0x7b1e30);
  const plume = normalizeHexNumber(src.secondary, 0xf2efe6);
  const gold = normalizeHexNumber(src.metal, 0xe3b852);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(plume),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(velvet, 0.55)),
    raw: { velvet, velDk: scaleLinearHex(velvet, 0.65), velHi: scaleLinearHex(velvet, 1.25), plume, plSh: scaleLinearHex(plume, 0.84), gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = courtColors(o);

  const g = new VoxelCraftGrid(48, 34, 46, { voxelSizeMeters: VX, materialKeys: BERET_MATS });
  const cVel = makeScaledPaint('silk', pal.raw.velvet, VX, { blendBase: 0.44 });
  const cDk = makeScaledPaint('silk', pal.raw.velDk, VX, { blendBase: 0.48 });
  const cHi = makeScaledPaint('silk', pal.raw.velHi, VX, { blendBase: 0.40 });
  const cPl = makeScaledPaint('silk', pal.raw.plume, VX, { blendBase: 0.36 });
  const cPlS = makeScaledPaint('silk', pal.raw.plSh, VX, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, VX, { blendBase: 0.22 });

  const cx = 22;
  const cz = 22;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 32 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  };

  // Hollow gold-braided velvet headband (y=5..8)
  for (let y = 5; y <= 8; y += 1) {
    const rx = 12.2;
    const rz = 12.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2 < 1.0) continue;
        const isGold = y === 5 || y === 8;
        stamp(x, y, z, isGold ? cGold(x, y, z) : cDk(x, y, z), isGold ? 2 : 1);
      }
    }
  }

  // Dramatic asymmetric tilted velvet court beret puff sloping toward +X (y=8..17)
  for (let y = 8; y <= 17; y += 1) {
    const f = (y - 8) / 9;
    const tiltX = f * 3.4;
    const swell = Math.sin(f * Math.PI * 0.92) * 5.4;
    const rx = (12.4 + swell) * (f > 0.72 ? Math.sqrt(Math.max(0.08, 1 - ((f - 0.72) / 0.28) ** 2)) : 1);
    const rz = (12.6 + swell * 0.9) * (f > 0.72 ? Math.sqrt(Math.max(0.08, 1 - ((f - 0.72) / 0.28) ** 2)) : 1);
    const closedTop = y >= 15;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx + tiltX - rx - 1); x <= Math.ceil(cx + tiltX + rx + 1); x += 1) {
        const dx = x - (cx + tiltX);
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!closedTop && (dx / Math.max(1.2, rx - 2.4)) ** 2 + (dz / Math.max(1.2, rz - 2.4)) ** 2 < 1.0) continue;
        const pleat = Math.abs(Math.sin(Math.atan2(dz, dx) * 5)) < 0.14;
        stamp(x, y, z, pleat ? cDk(x, y, z) : (y >= 14 ? cHi(x, y, z) : cVel(x, y, z)), 1);
      }
    }
  }

  // Sculpted brass starburst brooch on left temple holding sweeping white court plume
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dy) + Math.abs(dz) <= 2.5) stamp(cx - 12.2, 8 + dy, cz + 3 + dz, cGold(cx, 8 + dy, cz), 2);
    }
  }
  for (let t = 0; t <= 22; t += 1) {
    const f = t / 22;
    const px = cx - 12.5 - Math.sin(f * Math.PI * 0.7) * 3.0;
    const py = 9.0 + f * 18.0;
    const pz = cz + 3.0 - f * 19.0;
    const w = 1.6 + Math.sin(f * Math.PI) * 2.2;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dw = -Math.ceil(w); dw <= Math.ceil(w); dw += 1) {
        stamp(px + dw * 0.4, py + dy, pz - dw * 0.5, dy < 0 ? cPlS(px, py, pz) : cPl(px, py, pz), 3);
      }
    }
  }

  const res = buildCraftAssetHandle(BERET_ID, g, {
    lodLevel: lod,
    id: BERET_ID,
    entryId: BERET_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  });
  return {
    ...res,
    grid: g,
    materialKeys: BERET_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
