/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_gnm_goggle_leather_aviator.js
 * Wave-17A V2 Handcrafted Headwear Hat (G-OPT1, L2): Fleece-Lined Goggle Leather Aviator Cap.
 * Warm chestnut leather gnome aviator cap with cream shearling brow trim, twin hanging cheek
 * earflaps, and brass-rimmed emerald glass flight goggles perched across the forehead.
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

const AVIATOR_ID = 'c11_wda_gnm_goggle_leather_aviator';
const VOX = 0.01;
const GAP = 0.024;
const AV_MATS = Object.freeze(['leather', 'fur', 'brass', 'crystal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AVIATOR_ID,
  entryId: AVIATOR_ID,
  label: 'Fleece-Lined Goggle Leather Aviator Cap',
  labelZh: '风镜软皮飞帽',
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
  voxelSizeMeters: VOX,
  materialId: 'leather',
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

function aviatorPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const hide = normalizeHexNumber(s.primary, 0x6e4429);
  const fleece = normalizeHexNumber(s.secondary, 0xe8dfd0);
  const lens = normalizeHexNumber(s.accent, 0x3eb87e);
  const brass = normalizeHexNumber(s.metal, 0xc99f44);
  const strap = normalizeHexNumber(s.leather, 0x3e2618);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(fleece),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    c: { hide, hideD: scaleLinearHex(hide, 0.65), fleece, lens, brass, strap },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = aviatorPalette(cfg);
  const g = new VoxelCraftGrid(42, 36, 40, { voxelSizeMeters: VOX, materialKeys: AV_MATS });

  const cHide = makeScaledPaint('timber', pal.c.hide, VOX, { blendBase: 0.42 });
  const cHideD = makeScaledPaint('timber', pal.c.hideD, VOX, { blendBase: 0.46 });
  const cFleece = makeScaledPaint('silk', pal.c.fleece, VOX, { blendBase: 0.24 });
  const cLens = makeScaledPaint('glaze', pal.c.lens, VOX, { blendBase: 0.16 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VOX, { blendBase: 0.20 });
  const cStrap = makeScaledPaint('timber', pal.c.strap, VOX, { blendBase: 0.44 });

  const cx = 21;
  const cz = 20;
  const plot = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 40 && iy >= 2 && iy < 34 && iz >= 2 && iz < 38) g.set(ix, iy, iz, col, m);
  };

  // Rounded dome aviator leather helmet shell (y=16..31) with open bottom head socket
  for (let y = 16; y <= 31; y += 1) {
    const u = (y - 16) / 15;
    const rad = 12.6 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.92));
    const isTrim = y <= 18;
    const nSeg = Math.ceil((2 * Math.PI * (rad + 1)) / 0.36);
    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const seam = Math.abs(ca) < 0.12 || Math.abs(sa) < 0.12;
      for (let t = 0; t <= 2.0; t += 0.65) {
        const px = cx + ca * (rad - t);
        const pz = cz + sa * (rad - t);
        if (isTrim && sa > 0.2) {
          plot(px, y, pz, cFleece(px, y, pz), 2);
        } else if (seam && u > 0.15) {
          plot(px, y, pz, cHideD(px, y, pz), 1);
        } else {
          plot(px, y, pz, sa < -0.25 ? cHideD(px, y, pz) : cHide(px, y, pz), 1);
        }
      }
    }
  }

  // Hanging fleece-lined leather earflaps on left & right sides (y=5..17)
  for (const side of [-1, 1]) {
    for (let y = 5; y <= 17; y += 1) {
      const f = (17 - y) / 12;
      const halfW = 4.2 - f * 1.4;
      for (let dz = -Math.ceil(halfW); dz <= Math.ceil(halfW); dz += 1) {
        const px = cx + side * (12.2 - f * 0.4);
        const pz = cz + dz;
        plot(px, y, pz, Math.abs(dz) > halfW - 1 ? cFleece(px, y, pz) : cHide(px, y, pz), Math.abs(dz) > halfW - 1 ? 2 : 1);
        plot(px - side * 0.85, y, pz, cFleece(px - side * 0.85, y, pz), 2);
      }
      if (y === 5 || y === 6) {
        plot(cx + side * 11.8, y, cz, cBrass(cx + side * 11.8, y, cz), 3);
      }
    }
  }

  // Goggle strap encircling cap at y=22 and brass-rimmed emerald lenses on front
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const px = cx + Math.cos(a) * 12.2;
    const pz = cz + Math.sin(a) * 12.2;
    plot(px, 22, pz, cStrap(px, 22, pz), 1);
    plot(px, 23, pz, cStrap(px, 23, pz), 1);
  }
  for (const side of [-1, 1]) {
    const gx = cx + side * 4.8;
    const gy = 22.5;
    const gz = cz + 12.6;
    for (let dy = -3.4; dy <= 3.4; dy += 0.65) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.65) {
        const d = Math.hypot(dx, dy);
        if (d > 3.5) continue;
        const rim = d >= 2.3;
        plot(gx + dx, gy + dy, gz + (rim ? 0.8 : 0.4), rim ? cBrass(gx + dx, gy + dy, gz) : cLens(gx + dx, gy + dy, gz), rim ? 3 : 4);
      }
    }
  }

  const handle = buildCraftAssetHandle(AVIATOR_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: AVIATOR_ID,
    entryId: AVIATOR_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: AV_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
