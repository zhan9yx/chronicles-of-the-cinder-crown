/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_gardener_straw_hat.js
 * Wave-27C Hero Wearable v3 Headwear Hat (G-OPT1, L2): Halfling Braided-Straw Gardener Sunhat.
 * Wide drooping braided wheat-straw brim (thatch), tapered flat-top crown, sage botanical
 * cotton hatband (fabric) with blossom accents (foliage), and twin trailing rear ribbons (silk).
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

const STRAW_ID = 'c11_wda_hlf_gardener_straw_hat';
const U = 0.01;
const MATS_LIST = Object.freeze(['thatch', 'fabric', 'silk', 'foliage']);
const KEEP_FREE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: STRAW_ID,
  entryId: STRAW_ID,
  label: 'Halfling Braided-Straw Gardener Sunhat',
  labelZh: '园丁编织草帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'thatch',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_FREE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sampleStrawPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const wheat = normalizeHexNumber(s.primary, 0xd8b868);
  const wheatDark = scaleLinearHex(wheat, 0.72);
  const braid = normalizeHexNumber(s.secondary, 0xb89444);
  const ribbon = normalizeHexNumber(s.accent, 0x5c8a5e);
  const bloom = normalizeHexNumber(s.fabric, 0xd9755a);
  const tip = normalizeHexNumber(s.metal, 0xefe0aa);
  return {
    primary: hexNumberToString(wheat),
    secondary: hexNumberToString(braid),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(tip),
    fabric: hexNumberToString(bloom),
    h: { wheat, wheatDark, braid, ribbon, bloom, tip },
  };
}

function isInsideHead(x, y, z) {
  if (y < 156 || y > 183) return false;
  if (x < -10 || x > 9 || z < -13 || z > 11) return false;
  if (y <= 167) return x >= -10 && x <= 9 && z >= -12 && z <= 10;
  if (y <= 173) return x >= -10 && x <= 8 && z >= -13 && z <= 10;
  if (y <= 178) return x >= -10 && x <= 9 && z >= -12 && z <= 11;
  if (y <= 180) return x >= -8 && x <= 7 && z >= -10 && z <= 10;
  return x >= -5 && x <= 3 && z >= -9 && z <= 8;
}

function weaveSunhat(h) {
  const pWheat = makeScaledPaint('timber', h.wheat, U, { blendBase: 0.34 });
  const pWheatD = makeScaledPaint('timber', h.wheatDark, U, { blendBase: 0.40 });
  const pBraid = makeScaledPaint('timber', h.braid, U, { blendBase: 0.36 });
  const pRib = makeScaledPaint('silk', h.ribbon, U, { blendBase: 0.28 });
  const pBloom = makeScaledPaint('silk', h.bloom, U, { blendBase: 0.24 });
  const pTip = makeScaledPaint('timber', h.tip, U, { blendBase: 0.24 });

  const map = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (isInsideHead(ix, iy, iz)) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Wide braided circular sunhat brim (r=13.2..24.8) drooping outward around y=175..170
  for (let r = 13.2; r <= 24.8; r += 0.65) {
    const f = (r - 13.2) / 11.6;
    const y = 175.0 - f * f * 4.2 + Math.sin(r * 1.35) * 0.28;
    const segs = Math.ceil((2 * Math.PI * r) / 0.42);
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const pz = cz + Math.sin(a) * (r + 1.1);
      const isEdge = r > 23.5;
      const ring = Math.floor(r) % 3 === 0;
      const col = isEdge ? pBraid(px, y, pz) : (ring ? pTip(px, y, pz) : pWheat(px, y, pz));
      plot(px, y, pz, col, 'thatch');
      plot(px, y - 0.9, pz, pWheatD(px, y - 0.9, pz), 'thatch');
    }
  }

  // Gently tapered braided crown (y=175..187) rising cleanly above y=183 skull top
  for (let y = 175; y <= 187; y += 1) {
    const u = (y - 175) / 12;
    const rad = 13.4 - u * 1.8;
    const isBand = y >= 176 && y <= 179;
    const segs = Math.ceil((2 * Math.PI * (rad + 1.2)) / 0.40);
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const px = cx + Math.cos(a) * rad;
      const pz = cz + Math.sin(a) * (rad + 1.5);
      if (isBand) {
        const flower = i % 16 === 0 && (y === 177 || y === 178);
        plot(px, y, pz, flower ? pBloom(px, y, pz) : pRib(px, y, pz), flower ? 'foliage' : 'fabric');
      } else {
        plot(px, y, pz, y % 2 === 0 ? pWheat(px, y, pz) : pBraid(px, y, pz), 'thatch');
      }
      if (u < 0.85) {
        plot(cx + Math.cos(a) * (rad - 0.8), y, cz + Math.sin(a) * (rad + 0.7), pWheatD(px, y, pz), 'thatch');
      }
    }
  }

  // Flat woven top lid sealing the crown cleanly at y=187..188
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const d = Math.hypot(dx / 11.8, dz / 13.1);
      if (d > 1.0) continue;
      const ring = Math.floor(d * 8) % 2 === 0;
      plot(
        cx + dx,
        187,
        cz + dz,
        ring ? pWheat(cx + dx, 187, cz + dz) : pTip(cx + dx, 187, cz + dz),
        'thatch'
      );
    }
  }

  // Botanical flower & leaf cluster pinned to left front hatband
  const fx = cx - 9.4;
  const fy = 177.5;
  const fz = cz + 11.2;
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 1; dx += 1) {
      if (Math.abs(dx + 0.5) + Math.abs(dy - 0.5) <= 2.2) {
        const isCenter = dx === -1 && dy === 0;
        plot(
          fx + dx,
          fy + dy,
          fz,
          isCenter ? pTip(fx + dx, fy + dy, fz) : pBloom(fx + dx, fy + dy, fz),
          isCenter ? 'silk' : 'foliage'
        );
      }
    }
  }

  // Twin trailing silk ribbons cascading behind the rear brim (y=162..176)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 16; s += 1) {
      const f = s / 16;
      const px = cx + side * (2.6 + f * 3.8);
      const py = 176.0 - f * 12.0;
      const pz = cz - 14.0 - f * 11.0;
      const accent = s % 4 === 0;
      plot(px, py, pz, accent ? pBloom(px, py, pz) : pRib(px, py, pz), 'silk');
      plot(px + side * 0.9, py, pz, pRib(px + side * 0.9, py, pz), 'silk');
    }
  }

  return [...map.values()];
}

function buildSunhatGrid(voxels, decimated) {
  const index = new Map();
  MATS_LIST.forEach((m, i) => index.set(m, i + 1));
  const sc = decimated ? 0.5 : 1;
  const vs = decimated ? 0.02 : U;
  let a = Infinity, b = Infinity, c = Infinity;
  let d = -Infinity, e = -Infinity, g = -Infinity;
  for (const v of voxels) {
    const px = Math.floor(v.x * sc);
    const py = Math.floor(v.y * sc);
    const pz = Math.floor(v.z * sc);
    if (px < a) a = px;
    if (py < b) b = py;
    if (pz < c) c = pz;
    if (px > d) d = px;
    if (py > e) e = py;
    if (pz > g) g = pz;
  }
  const vg = new VoxelCraftGrid(
    Math.max(2, d - a + 3),
    Math.max(2, e - b + 3),
    Math.max(2, g - c + 3),
    { voxelSizeMeters: vs, materialKeys: MATS_LIST }
  );
  for (const v of voxels) {
    vg.set(
      Math.floor(v.x * sc) - a + 1,
      Math.floor(v.y * sc) - b + 1,
      Math.floor(v.z * sc) - c + 1,
      v.color,
      index.get(v.material) || 1
    );
  }
  return vg;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = sampleStrawPalette(opts);
  const voxels = weaveSunhat(pal.h);

  const wearable = {
    id: STRAW_ID,
    name: STRAW_ID,
    voxelSizeMeters: U,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const vg = buildSunhatGrid(voxels, (opts.lodLevel ?? opts.lod ?? 0) >= 1);
  const handle = buildCraftAssetHandle(STRAW_ID, vg, {
    lodLevel: 0,
    id: STRAW_ID,
    entryId: STRAW_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlot: 'hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'thatch',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: MATS_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
