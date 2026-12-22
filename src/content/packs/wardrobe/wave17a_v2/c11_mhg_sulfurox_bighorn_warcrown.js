/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_sulfurox_bighorn_warcrown.js
 * Wave-17A V2 Handcrafted Headwear Hat (G-OPT1, L3): Sulfur-Ox Bighorn Hunter Warcrown.
 * Forged iron-grey brow band bearing symmetric sweeping obsidian bighorns and a draped
 * sulfur-ochre heat-resistant oxhide neck curtain.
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

const CROWN_ID = 'c11_mhg_sulfurox_bighorn_warcrown';
const VOX_M = 0.01;
const HEAD_OFF = 0.032;
const OX_MATS = Object.freeze(['iron', 'horn', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Sulfur-Ox Bighorn Hunter Warcrown',
  labelZh: '双角牛骨战冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: HEAD_OFF,
  clearanceM: HEAD_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function oxPalette(opt) {
  const d = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const iron = normalizeHexNumber(d.metal, 0x4b5058);
  const horn = normalizeHexNumber(d.primary, 0x1e1d22);
  const hide = normalizeHexNumber(d.leather, 0x9c8236);
  const brass = normalizeHexNumber(d.accent, 0xc29e4a);
  const hornHi = normalizeHexNumber(d.secondary, 0x3b3840);
  return {
    primary: hexNumberToString(horn),
    secondary: hexNumberToString(hornHi),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    c: { iron, ironD: scaleLinearHex(iron, 0.62), horn, hornHi, hide, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = oxPalette(cfg);
  const vg = new VoxelCraftGrid(58, 42, 42, { voxelSizeMeters: VOX_M, materialKeys: OX_MATS });

  const cIron = makeScaledPaint('metal', pal.c.iron, VOX_M, { blendBase: 0.28 });
  const cIronD = makeScaledPaint('metal', pal.c.ironD, VOX_M, { blendBase: 0.34 });
  const cHorn = makeScaledPaint('timber', pal.c.horn, VOX_M, { blendBase: 0.38 });
  const cHornHi = makeScaledPaint('timber', pal.c.hornHi, VOX_M, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', pal.c.hide, VOX_M, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VOX_M, { blendBase: 0.22 });

  const cx = 29;
  const cz = 21;
  const putV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 40 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, m);
  };

  // Forged iron brow circlet ring (y=16..24) with front crest plate
  for (let y = 16; y <= 24; y += 1) {
    const r = 12.8;
    const nSeg = Math.ceil((2 * Math.PI * (r + 1)) / 0.36);
    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const crest = sa > 0.85 && Math.abs(ca) < 0.25 && y >= 18;
      for (let t = 0; t <= 2.1; t += 0.7) {
        const px = cx + ca * (r - t);
        const pz = cz + sa * (r - t);
        if (crest && y === 24) {
          putV(px, y + 1, pz, cBrass(px, y + 1, pz), 4);
        }
        putV(px, y, pz, y === 16 || y === 24 ? cBrass(px, y, pz) : (sa < 0 ? cIronD(px, y, pz) : cIron(px, y, pz)), y === 16 || y === 24 ? 4 : 1);
      }
    }
  }

  // Sweeping twin curved obsidian sulfur-ox bighorns
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 38; s += 1) {
      const u = s / 38;
      const hx = cx + side * (12.0 + Math.sin(u * Math.PI * 0.65) * 14.2);
      const hy = 20.5 + Math.pow(u, 1.3) * 15.0 - Math.sin(u * Math.PI) * 3.8;
      const hz = cz + 2.0 + Math.sin(u * Math.PI * 0.9) * 8.5 - u * 4.0;
      const rad = Math.max(0.95, 3.6 * (1 - u * 0.76));
      const nR = 16;
      for (let k = 0; k < nR; k += 1) {
        const th = (k / nR) * Math.PI * 2;
        const px = hx + Math.cos(th) * rad * 0.6;
        const py = hy + Math.sin(th) * rad;
        const pz = hz + Math.cos(th) * rad * 0.85;
        const ring = s % 4 === 0 && u < 0.72;
        putV(px, py, pz, ring ? cHornHi(px, py, pz) : cHorn(px, py, pz), 2);
      }
    }
  }

  // Heat-resistant sulfur-yellow oxhide rear neck curtain (y=4..17)
  for (let y = 4; y <= 17; y += 1) {
    const f = (17 - y) / 13;
    for (let a = Math.PI * 1.12; a <= Math.PI * 1.88; a += 0.045) {
      const r = 13.0 + f * 2.2;
      const px = cx + Math.cos(a) * r;
      const pz = cz + Math.sin(a) * r;
      const trim = y <= 5 || y === 17;
      putV(px, y, pz, trim ? cBrass(px, y, pz) : cHide(px, y, pz), trim ? 4 : 3);
      putV(px, y, pz + 0.8, cHide(px, y, pz + 0.8), 3);
    }
  }

  const handle = buildCraftAssetHandle(CROWN_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: HEAD_OFF,
    clearanceM: HEAD_OFF,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: OX_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
