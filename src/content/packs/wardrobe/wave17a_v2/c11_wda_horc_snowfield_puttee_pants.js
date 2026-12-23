/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_snowfield_puttee_pants.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Snowfield Quilted Puttee Winter Trousers.
 * Puffy quilted winter wool trousers tapering sharply into criss-crossed cream wool shin puttees
 * with iron ankle crampon collars, brass strap pins, and a frosty fur-trimmed high waistband.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const PUTTEE_ID = 'c11_wda_horc_snowfield_puttee_pants';
const VOX_M = 0.01;
const SNOW_KEYS = Object.freeze(['fabric', 'fur', 'iron', 'brass']);
const PROTECT_LIST = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: PUTTEE_ID,
  entryId: PUTTEE_ID,
  label: 'Snowfield Quilted Puttee Winter Trousers',
  labelZh: '雪原厚绑腿裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.028,
  clearanceM: 0.028,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: PROTECT_LIST,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist', 'hem.L', 'hem.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function snowPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x46505c);
  const puttee = normalizeHexNumber(s.secondary, 0xcdc6b4);
  const fur = normalizeHexNumber(s.accent, 0xe2e6ea);
  const iron = normalizeHexNumber(s.metal, 0x333840);
  const brass = 0xa88744;
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(puttee),
    accent: hexNumberToString(fur),
    metal: hexNumberToString(iron),
    wool,
    woolLit: scaleLinearHex(wool, 1.22),
    woolDark: scaleLinearHex(wool, 0.72),
    puttee,
    putteeLit: scaleLinearHex(puttee, 1.1),
    putteeShade: scaleLinearHex(puttee, 0.8),
    fur,
    furShade: scaleLinearHex(fur, 0.84),
    iron,
    ironLit: scaleLinearHex(iron, 1.32),
    ironDark: scaleLinearHex(iron, 0.72),
    brass,
    brassLit: scaleLinearHex(brass, 1.2),
  };
}

function buildWinterTrousers(pal) {
  const bucket = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const putVoxel = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    bucket.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Bifurcated quilted legs (y=15..88): puffy diamond-quilted thighs -> tight wool puttees
  const legs = [
    { side: -1, xC: -11.5, bT: 'thigh.L', rT: 'THIGH_L', bS: 'shin.L', rS: 'SHIN_L' },
    { side: 1, xC: 10.5, bT: 'thigh.R', rT: 'THIGH_R', bS: 'shin.R', rS: 'SHIN_R' },
  ];

  for (const lg of legs) {
    for (let y = 15; y <= 88; y += 1) {
      const inPuttee = y <= 44;
      const bone = inPuttee ? lg.bS : lg.bT;
      const region = inPuttee ? lg.rS : lg.rT;
      let rx, rz, legX, zC;
      if (inPuttee) {
        const u = Math.max(0, (y - 28) / 16);
        rx = 8.4;
        rz = 8.8;
        legX = lg.xC;
        zC = -3.4 + u * 4.4;
      } else {
        const t = (y - 45) / 43;
        const puff = Math.sin(t * Math.PI) * 1.4;
        const innerLim = Math.max(0.2, (lg.side < 0 ? 6.4 : 4.8) - t * 6.0);
        const outerLim = 19.2 + puff;
        legX = lg.side < 0 ? -(outerLim + innerLim) * 0.5 : (outerLim + innerLim) * 0.5;
        rx = (outerLim - innerLim) * 0.5 + 0.8;
        const zMin = -12.2 - t * 1.4 - puff * 0.6;
        const zMax = 9.4 + t * 2.2 + puff * 0.6;
        zC = (zMin + zMax) * 0.5;
        rz = (zMax - zMin) * 0.5;
      }
      const samples = inPuttee ? 96 : 168;

      for (let i = 0; i < samples; i += 1) {
        const th = (i / samples) * Math.PI * 2;
        const ca = Math.cos(th);
        const sa = Math.sin(th);
        const sx = inPuttee ? ca : Math.sign(ca) * Math.pow(Math.abs(ca), 0.6);
        const sz = inPuttee ? sa : Math.sign(sa) * Math.pow(Math.abs(sa), 0.6);
        const px = legX + sx * rx;
        const pz = zC + sz * rz;
        const ix = Math.round(px);

        if (lg.side < 0 && ix >= -1) continue;
        if (lg.side > 0 && ix <= 0) continue;

        if (inPuttee) {
          const isCrampon = y >= 15 && y <= 19;
          const spiralStrap = Math.abs(Math.sin(y * 0.65 + th * 3.0)) < 0.25;
          const pin = isCrampon && (i % 16 === 0) && y === 17;
          if (pin) {
            putVoxel(ix, y, pz, pal.brassLit, 'brass', bone, region);
          } else if (isCrampon) {
            putVoxel(ix, y, pz, (y === 15 || y === 19) ? pal.ironLit : pal.iron, 'iron', bone, region);
          } else if (spiralStrap) {
            putVoxel(ix, y, pz, pal.ironDark, 'iron', bone, region);
          } else {
            const pTone = ((y >> 1) & 1) ? pal.puttee : (((ix >> 1) & 1) ? pal.putteeLit : pal.putteeShade);
            putVoxel(ix, y, pz, pTone, 'fabric', bone, region);
          }
        } else {
          const quiltSeam = (y % 6 === 0) || (Math.abs((ix + y) % 8) === 0);
          const wTone = quiltSeam
            ? pal.woolDark
            : ((((ix >> 1) + (y >> 1)) & 1) ? pal.woolLit : pal.wool);
          putVoxel(ix, y, pz, wTone, 'fabric', bone, region);
          if ((y >= 84 && y < 87) || y <= 46) {
            putVoxel(ix, y, zC + sz * (rz - 0.8), pal.woolDark, 'fabric', bone, region);
          }
        }
      }
    }
  }

  // Pelvis winter wool wrap & high frosty fur-trimmed waistband (y=88..100)
  for (let y = 88; y <= 100; y += 1) {
    const isSpine = y >= 99;
    const isFurTrim = y >= 96;
    const isBelt = y === 93 || y === 94;
    const rx = isFurTrim ? 21.8 : 21.4;
    const rz = isFurTrim ? 14.0 : 13.8;
    const segs = 224;

    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);
      const px = cx + sx * rx;
      const pz = cz + sz * rz;
      const ix = Math.round(px);
      const bone = isSpine ? 'spine' : (y >= 90 ? 'pelvis' : (ix < 0 ? 'thigh.L' : 'thigh.R'));
      const region = isSpine ? 'SPINE' : (y >= 90 ? 'PELVIS' : (ix < 0 ? 'THIGH_L' : 'THIGH_R'));

      if (isFurTrim) {
        const tuft = ((i + y) % 3 === 0) ? pal.fur : pal.furShade;
        putVoxel(px, y, pz, tuft, 'fur', bone, region);
        putVoxel(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.furShade, 'fur', bone, region);
      } else if (isBelt) {
        const buckle = sa > 0.88 && Math.abs(ca) < 0.22;
        const pin = buckle && Math.abs(ca) < 0.06;
        const col = pin ? pal.brassLit : (buckle ? pal.ironLit : pal.ironDark);
        const mat = pin ? 'brass' : 'iron';
        putVoxel(px, y, pz, col, mat, bone, region);
        putVoxel(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.ironDark, 'iron', bone, region);
      } else {
        const tone = (y % 4 === 0) ? pal.woolDark : (((ix >> 1) & 1) ? pal.woolLit : pal.wool);
        putVoxel(px, y, pz, tone, 'fabric', bone, region);
        putVoxel(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.woolDark, 'fabric', bone, region);
      }
    }
    if (y >= 90) {
      const fz = Math.round(cz + rz);
      const bz = Math.round(cz - rz);
      const b = isSpine ? 'spine' : 'pelvis';
      const r = isSpine ? 'SPINE' : 'PELVIS';
      const wMat = isFurTrim ? 'fur' : (isBelt ? 'iron' : 'fabric');
      const wCol = isFurTrim ? pal.fur : (isBelt ? pal.iron : pal.wool);
      putVoxel(-1, y, fz, wCol, wMat, b, r);
      putVoxel(0, y, fz, wCol, wMat, b, r);
      putVoxel(-1, y, bz, wCol, wMat, b, r);
      putVoxel(0, y, bz, wCol, wMat, b, r);
    }
  }

  return [...bucket.values()];
}

function buildWearableData(opt) {
  const pal = snowPalette(opt);
  const vox = buildWinterTrousers(pal);
  const parts = new Map();
  for (const v of vox) {
    if (!parts.has(v.bone)) parts.set(v.bone, []);
    parts.get(v.bone).push(v);
  }
  return {
    id: PUTTEE_ID,
    name: 'Snowfield Quilted Puttee Winter Trousers',
    voxelSizeMeters: VOX_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...parts.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function makeGrid(vox, lod) {
  let xMin = Infinity, yMin = Infinity, zMin = Infinity;
  let xMax = -Infinity, yMax = -Infinity, zMax = -Infinity;
  for (const v of vox) {
    if (v.x < xMin) xMin = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.x > xMax) xMax = v.x;
    if (v.y > yMax) yMax = v.y;
    if (v.z > zMax) zMax = v.z;
  }
  const vg = new VoxelCraftGrid(xMax - xMin + 3, yMax - yMin + 3, zMax - zMin + 3, {
    voxelSizeMeters: VOX_M,
    materialKeys: SNOW_KEYS,
  });
  for (const v of vox) {
    if (lod >= 1 && (v.y & 1)) continue;
    const idx = SNOW_KEYS.indexOf(v.material) + 1;
    vg.set(v.x - xMin + 1, v.y - yMin + 1, v.z - zMin + 1, v.color, idx > 0 ? idx : 1);
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = buildWearableData(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = makeGrid(flat, lodLevel);
  const pal = snowPalette(cfg);
  const gMeta = { ...ASSET_ENTRY, voxelSizeMeters: VOX_M };
  const handle = buildCraftAssetHandle(PUTTEE_ID, grid, {
    lodLevel,
    id: PUTTEE_ID,
    entryId: PUTTEE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.028,
    clearanceM: 0.028,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: gMeta,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SNOW_KEYS,
    dyePalette: pal,
    garmentMeta: gMeta,
    meta: gMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
