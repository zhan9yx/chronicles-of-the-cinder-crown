/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_newsboy_soft_cap.js
 * Wave-9C V2 Handcrafted Headwear (G-OPT1, L2): Newsboy Soft Cap.
 * Real HOLLOW head cavity, watertight 8-panel rounded crown with top button, stitched curved duckbill visor.
 * hair.under_hat coexistence. Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const CAP_ID = 'c11_wda_hum_newsboy_soft_cap';
const VS = 0.01;
const GAP = 0.023;
const CP_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAP_ID,
  entryId: CAP_ID,
  label: 'Newsboy Soft Cap',
  labelZh: '报童软呢八角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function capColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tweed = normalizeHexNumber(s.primary, 0x4b5358);
  const seam = normalizeHexNumber(s.secondary, 0x2f3539);
  const band = normalizeHexNumber(s.leather, 0x3b2a1f);
  return {
    primary: hexNumberToString(tweed),
    secondary: hexNumberToString(seam),
    accent: hexNumberToString(band),
    metal: hexNumberToString(normalizeHexNumber(s.metal, 0xc29848)),
    leather: hexNumberToString(band),
    h: { tweed, tweedLt: scaleLinearHex(tweed, 1.18), seam, band },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = capColors(o);

  const g = new VoxelCraftGrid(42, 26, 44, { voxelSizeMeters: VS, materialKeys: CP_MATS });
  const cTweed = makeScaledPaint('silk', pal.h.tweed, VS, { blendBase: 0.45 });
  const cLt = makeScaledPaint('silk', pal.h.tweedLt, VS, { blendBase: 0.42 });
  const cSeam = makeScaledPaint('silk', pal.h.seam, VS, { blendBase: 0.50 });
  const cBand = makeScaledPaint('timber', pal.h.band, VS, { blendBase: 0.42 });

  const cx = 21;
  const cz = 19;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 40 && iy >= 2 && iy < 24 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Watertight HOLLOW 8-panel billowing rounded newsboy crown converging cleanly to top button (y=6..19)
  for (let y = 6; y <= 19; y += 1) {
    const f = (y - 6) / 13;
    const billow = Math.sin(f * Math.PI * 0.85) * 3.8;
    const rx = (11.2 + billow) * (f > 0.72 ? Math.sqrt(Math.max(0.05, 1 - ((f - 0.72) / 0.28) ** 2)) : 1.0);
    const rz = (12.0 + billow) * (f > 0.72 ? Math.sqrt(Math.max(0.05, 1 - ((f - 0.72) / 0.28) ** 2)) : 1.0);
    const isTop = y >= 17;
    const isSweatband = y <= 8;
    const wallThick = y >= 15 ? 4.2 : 2.3;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(1.2, rx - wallThick)) ** 2 + (dz / Math.max(1.2, rz - wallThick)) ** 2;
        if (qO > 1.0) continue;
        if (!isTop && qI < 1.0) continue;

        const ang = Math.atan2(dz, dx);
        const panelSeam = Math.abs(Math.sin(ang * 4)) < 0.14;
        const altPanel = Math.floor(((ang + Math.PI) / (Math.PI / 4))) % 2 === 0;
        put(x, y, z, isSweatband ? cBand(x, y, z) : (panelSeam ? cSeam(x, y, z) : (altPanel ? cLt(x, y, z) : cTweed(x, y, z))), isSweatband ? 2 : 1);
      }
    }
  }

  // Top covered fabric button
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      put(cx + dx, 20, cz + dz, cSeam(cx + dx, 20, cz + dz), 1);
    }
  }

  // Gently curved stitched duckbill visor anchored firmly into front brow band
  for (let z = cz + 10; z <= cz + 20; z += 1) {
    const f = (z - (cz + 10)) / 10;
    const halfW = 10.6 * Math.sqrt(Math.max(0.08, 1 - f ** 1.8));
    for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
      const dx = (x - cx) / 10.6;
      const vy = Math.round(7.5 - f * 2.2 - (dx * dx) * 1.4);
      put(x, vy, z, f > 0.85 ? cSeam(x, vy, z) : cBand(x, vy, z), f > 0.85 ? 1 : 2);
      put(x, vy + 1, z, cTweed(x, vy + 1, z), 1);
    }
  }

  const handle = buildCraftAssetHandle(CAP_ID, g, {
    lodLevel: lod,
    id: CAP_ID,
    entryId: CAP_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: CP_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
