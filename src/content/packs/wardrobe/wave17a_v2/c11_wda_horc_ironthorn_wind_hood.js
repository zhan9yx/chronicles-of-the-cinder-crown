/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_ironthorn_wind_hood.js
 * Wave-17A V2 Handcrafted Headwear Hat (G-OPT1, L3): Ironthorn Frontier Storm-Guard Wind Hood.
 * Thick charcoal-felt frontier storm hood extending down into a shoulder cowl collar secured
 * by a black-iron wind-guard strap across the lower front opening.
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

const HOOD_ID = 'c11_wda_horc_ironthorn_wind_hood';
const CELL = 0.01;
const GAP = 0.032;
const HOOD_MATS = Object.freeze(['fabric', 'leather', 'iron', 'fur']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HOOD_ID,
  entryId: HOOD_ID,
  label: 'Ironthorn Frontier Storm-Guard Wind Hood',
  labelZh: '铁荆巡山风帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hoodColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const felt = normalizeHexNumber(s.primary, 0x3b4042);
  const trim = normalizeHexNumber(s.secondary, 0x5c6466);
  const strap = normalizeHexNumber(s.leather, 0x453122);
  const iron = normalizeHexNumber(s.metal, 0x26292e);
  const fur = normalizeHexNumber(s.accent, 0xb8b2a6);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(fur),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(strap),
    c: { felt, feltD: scaleLinearHex(felt, 0.65), trim, strap, iron, fur },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = hoodColors(cfg);
  const vg = new VoxelCraftGrid(48, 44, 46, { voxelSizeMeters: CELL, materialKeys: HOOD_MATS });

  const cFelt = makeScaledPaint('silk', pal.c.felt, CELL, { blendBase: 0.42 });
  const cFeltD = makeScaledPaint('silk', pal.c.feltD, CELL, { blendBase: 0.46 });
  const cTrim = makeScaledPaint('silk', pal.c.trim, CELL, { blendBase: 0.36 });
  const cStrap = makeScaledPaint('timber', pal.c.strap, CELL, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.c.iron, CELL, { blendBase: 0.28 });
  const cFur = makeScaledPaint('silk', pal.c.fur, CELL, { blendBase: 0.28 });

  const cx = 24;
  const cz = 23;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 42 && iz >= 2 && iz < 44) vg.set(ix, iy, iz, col, m);
  };

  // Lower shoulder-drape cowl skirt flaring outward (y=5..17)
  for (let y = 5; y <= 17; y += 1) {
    const f = (17 - y) / 12;
    const rx = 14.0 + f * 6.2;
    const rz = 13.0 + f * 5.0;
    const nA = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let t = 0; t <= 2.2; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        if (y <= 7) {
          draw(px, y, pz, cStrap(px, y, pz), 2);
        } else if (y === 16 && sa > 0.55) {
          draw(px, y, pz, cIron(px, y, pz), 3);
        } else {
          draw(px, y, pz, sa < -0.3 ? cFeltD(px, y, pz) : cFelt(px, y, pz), 1);
        }
      }
    }
  }

  // Deep pointed rear storm hood shell (y=17..39) with open front face visor
  for (let y = 17; y <= 39; y += 1) {
    const u = (y - 17) / 22;
    const rx = 13.8 * Math.sqrt(Math.max(0.12, 1 - u * u * 0.85));
    const rz = 14.2 * Math.sqrt(Math.max(0.12, 1 - u * u * 0.78));
    const peakBack = u * 4.5;
    const nA = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Leave generous front face aperture open
      if (sa > 0.42 && y >= 18 && y <= 32) continue;

      const isVisorEdge = sa > 0.25 && sa <= 0.48 && y >= 18 && y <= 33;
      const isCrownSeam = Math.abs(ca) < 0.14 && sa < 0;
      for (let t = 0; t <= 2.2; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t) - peakBack * (Math.max(0, -sa) * 0.55);
        if (isVisorEdge) {
          draw(px, y, pz, cFur(px, y, pz), 4);
        } else if (isCrownSeam) {
          draw(px, y, pz, cTrim(px, y, pz), 1);
        } else {
          draw(px, y, pz, sa < -0.35 ? cFeltD(px, y, pz) : cFelt(px, y, pz), 1);
        }
      }
    }
  }

  // Rounded crown apex cap closing the top cutout seamlessly (y=38..41) while keeping interior hollow
  for (let y = 38; y <= 41; y += 1) {
    const capT = (y - 38) / 3;
    const capRx = 6.2 * Math.sqrt(Math.max(0.08, 1 - capT * capT * 0.88));
    const capRz = 7.4 * Math.sqrt(Math.max(0.08, 1 - capT * capT * 0.88));
    const capShiftZ = -2.5 - capT * 0.8;
    for (let dz = -Math.ceil(capRz) - 1; dz <= Math.ceil(capRz) + 1; dz += 1) {
      for (let dx = -Math.ceil(capRx) - 1; dx <= Math.ceil(capRx) + 1; dx += 1) {
        if ((dx * dx) / (capRx * capRx) + (dz * dz) / (capRz * capRz) > 1.0) continue;
        const px = cx + dx;
        const pz = cz + dz + capShiftZ;
        const isSeam = Math.abs(dx) <= 0.6 && dz <= 1;
        draw(px, y, pz, isSeam ? cTrim(px, y, pz) : (dz < -1 ? cFeltD(px, y, pz) : cFelt(px, y, pz)), 1);
      }
    }
  }

  // Front iron-clasp wind guard chin-strap bar
  for (let dx = -8; dx <= 8; dx += 1) {
    draw(cx + dx, 17, cz + 12.6, Math.abs(dx) <= 2 ? cIron(cx + dx, 17, cz + 12.6) : cStrap(cx + dx, 17, cz + 12.6), Math.abs(dx) <= 2 ? 3 : 2);
  }

  const handle = buildCraftAssetHandle(HOOD_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: HOOD_ID,
    entryId: HOOD_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: HOOD_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
