/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_gardener_straw_hat.js
 * Wave-17A V2 Handcrafted Headwear Hat (G-OPT1, L2): Halfling Braided-Straw Gardener Sunhat.
 * Wide sun-shading golden wheat-straw braided brim around a flat crown wrapped in a bright
 * botanical cotton hatband with trailing rear ribbons.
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

const HAT_ID = 'c11_wda_hlf_gardener_straw_hat';
const U = 0.01;
const GAP = 0.025;
const STRAW_MATS = Object.freeze(['timber', 'fabric', 'silk']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HAT_ID,
  entryId: HAT_ID,
  label: 'Halfling Braided-Straw Gardener Sunhat',
  labelZh: '园丁编织草帽',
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
  voxelSizeMeters: U,
  materialId: 'timber',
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
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function strawColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const wheat = normalizeHexNumber(s.primary, 0xd8b868);
  const braid = normalizeHexNumber(s.secondary, 0xb89444);
  const ribbon = normalizeHexNumber(s.accent, 0x5c8a5e);
  const bloom = normalizeHexNumber(s.leather, 0xd9755a);
  const tip = normalizeHexNumber(s.metal, 0xefe0aa);
  return {
    primary: hexNumberToString(wheat),
    secondary: hexNumberToString(braid),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(tip),
    leather: hexNumberToString(bloom),
    c: { wheat, wheatD: scaleLinearHex(wheat, 0.72), braid, ribbon, bloom, tip },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = strawColors(cfg);
  const vg = new VoxelCraftGrid(58, 30, 58, { voxelSizeMeters: U, materialKeys: STRAW_MATS });

  const cWheat = makeScaledPaint('timber', pal.c.wheat, U, { blendBase: 0.34 });
  const cWheatD = makeScaledPaint('timber', pal.c.wheatD, U, { blendBase: 0.40 });
  const cBraid = makeScaledPaint('timber', pal.c.braid, U, { blendBase: 0.38 });
  const cRib = makeScaledPaint('silk', pal.c.ribbon, U, { blendBase: 0.32 });
  const cBloom = makeScaledPaint('silk', pal.c.bloom, U, { blendBase: 0.28 });
  const cTip = makeScaledPaint('timber', pal.c.tip, U, { blendBase: 0.26 });

  const ox = 29;
  const oz = 29;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 28 && iz >= 2 && iz < 56) vg.set(ix, iy, iz, col, m);
  };

  // Wide woven circular sunhat brim (r=11..25) gently drooping outward
  for (let r = 11.0; r <= 25.0; r += 0.65) {
    const f = (r - 11.0) / 14.0;
    const y = 13.5 - f * f * 3.8 + Math.sin(r * 1.4) * 0.3;
    const nA = Math.ceil((2 * Math.PI * r) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const px = ox + Math.cos(a) * r;
      const pz = oz + Math.sin(a) * r;
      const ring = Math.floor(r) % 3 === 0;
      const col = r > 23.6 ? cBraid(px, y, pz) : (ring ? cTip(px, y, pz) : cWheat(px, y, pz));
      draw(px, y, pz, col, 1);
      draw(px, y - 0.8, pz, cWheatD(px, y - 0.8, pz), 1);
    }
  }

  // Flat-topped braided straw crown (y=13..24) with botanical ribbon band
  for (let y = 13; y <= 24; y += 1) {
    const u = (y - 13) / 11;
    const rad = 12.2 - u * 1.6;
    const isBand = y >= 14 && y <= 17;
    const nA = Math.ceil((2 * Math.PI * (rad + 1)) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const px = ox + Math.cos(a) * rad;
      const pz = oz + Math.sin(a) * rad;
      if (isBand) {
        const flower = i % 10 === 0 && y === 15;
        draw(px, y, pz, flower ? cBloom(px, y, pz) : cRib(px, y, pz), 2);
      } else {
        draw(px, y, pz, y % 2 === 0 ? cWheat(px, y, pz) : cBraid(px, y, pz), 1);
      }
      draw(ox + Math.cos(a) * (rad - 0.9), y, oz + Math.sin(a) * (rad - 0.9), cWheatD(px, y, pz), 1);
    }
  }

  // Flat woven top cap sealing the crown
  for (let dx = -11; dx <= 11; dx += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 10.6) continue;
      draw(ox + dx, 24, oz + dz, Math.floor(d) % 2 === 0 ? cWheat(ox + dx, 24, oz + dz) : cTip(ox + dx, 24, oz + dz), 1);
    }
  }

  // Small rear hatband knot anchoring both trailing ribbon tails firmly to the crown band
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = 14; dy <= 16; dy += 1) {
      draw(ox + dx, dy, oz - 12.2, (dx === 0 && dy === 15) ? cBloom(ox, dy, oz - 12) : cRib(ox + dx, dy, oz - 12), 2);
    }
  }

  // Twin trailing botanical cotton ribbons draped continuously over the rear brim (zero floating fragments)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 36; s += 1) {
      const f = s / 36;
      const r = 11.8 + f * 14.5;
      const brimF = Math.min(1, Math.max(0, (r - 11.0) / 14.0));
      const brimY = 13.5 - brimF * brimF * 3.8 + Math.sin(r * 1.4) * 0.3;
      const droop = r > 24.4 ? (r - 24.4) * 1.6 : 0;
      const px = ox + side * (1.8 + f * 4.2);
      const py = r <= 24.4 ? (brimY + 0.85) : (brimY + 0.65 - droop);
      const pz = oz - Math.min(25.8, r);
      const col = s % 9 === 0 ? cBloom(px, py, pz) : cRib(px, py, pz);
      draw(px, py, pz, col, 3);
      draw(px + side * 0.8, py, pz, cRib(px + side * 0.8, py, pz), 3);
      // Tie down cleanly into brim surface along the inner run so every voxel is 6-connected
      if (r <= 24.4) {
        draw(px, py - 0.8, pz, cRib(px, py - 0.8, pz), 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(HAT_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: HAT_ID,
    entryId: HAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'timber',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: STRAW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
