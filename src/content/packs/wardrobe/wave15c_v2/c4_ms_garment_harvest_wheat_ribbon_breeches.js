/**
 * @file src/content/packs/wardrobe/wave15c_v2/c4_ms_garment_harvest_wheat_ribbon_breeches.js
 * Wave-27B Hero Wearable v3: Harvest Wheat Ribbon Breeches.
 * Morningstar Harvest Tourney puffed balloon breeches with wide walnut-brown belt, brass buckle,
 * vertical cream cord stripes, crimson knee-ribbon garters, and trailing outer ribbon tails.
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

const BREECHES_ID = 'c4_ms_garment_harvest_wheat_ribbon_breeches';
const BREECHES_TITLE = 'Harvest Wheat Ribbon Breeches';
const VOX = 0.01;
const GAP = 0.024;
const MATS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BREECHES_ID,
  entryId: BREECHES_ID,
  label: BREECHES_TITLE,
  labelZh: '麦穗丝带马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function harvestColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wheat = normalizeHexNumber(src.primary, 0xc8a355);
  const cream = normalizeHexNumber(src.secondary, 0xe8dcbe);
  const ribbon = normalizeHexNumber(src.accent, 0xa8282b);
  const belt = normalizeHexNumber(src.leather, 0x5c3c22);
  const brass = normalizeHexNumber(src.metal, 0xe0b64e);
  return {
    primary: hexNumberToString(wheat),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(brass),
    c: {
      wheat,
      wheatHi: scaleLinearHex(wheat, 1.14),
      wheatLo: scaleLinearHex(wheat, 0.72),
      cream,
      creamLo: scaleLinearHex(cream, 0.84),
      ribbon,
      ribbonLo: scaleLinearHex(ribbon, 0.74),
      belt,
      beltLo: scaleLinearHex(belt, 0.78),
      brass,
      brassHi: scaleLinearHex(brass, 1.15),
    },
  };
}

function cellShade(baseHex, x, y, z) {
  const bit = (((x >> 1) + (y >> 1) * 3 + (z >> 1) * 7) % 4);
  if (bit === 0) return scaleLinearHex(baseHex, 1.09);
  if (bit === 3) return scaleLinearHex(baseHex, 0.87);
  return baseHex;
}

const THIGH_PROFILE = [
  { y: 45, puff: 0.4, rx: 6.4, rz: 7.1 },
  { y: 55, puff: 2.8, rx: 8.2, rz: 8.6 },
  { y: 67, puff: 3.4, rx: 9.6, rz: 9.8 },
  { y: 78, puff: 2.0, rx: 9.4, rz: 9.8 },
  { y: 88, puff: 0.5, rx: 8.8, rz: 10.2 },
];

function sampleProfile(y) {
  for (let i = 0; i < THIGH_PROFILE.length - 1; i += 1) {
    const a = THIGH_PROFILE[i];
    const b = THIGH_PROFILE[i + 1];
    if (y >= a.y && y <= b.y) {
      const k = (y - a.y) / (b.y - a.y);
      return {
        rx: a.rx + (b.rx - a.rx) * k + (a.puff + (b.puff - a.puff) * k) * 0.45,
        rz: a.rz + (b.rz - a.rz) * k + (a.puff + (b.puff - a.puff) * k) * 0.35,
      };
    }
  }
  return { rx: 8.8, rz: 10.0 };
}

function assembleBreeches(opts = {}) {
  const pal = harvestColors(opts);
  const c = pal.c;
  const boneMap = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const dedupe = new Set();

  const CANON_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  function emit(x, y, z, col, mat, bone, _region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    if (dedupe.has(key)) return;
    dedupe.add(key);
    const region = CANON_REGION[bone] || _region;
    boneMap[bone].push({ x: ix, y: iy, z: iz, color: col >>> 0, material: mat, bone, region });
  }

  // Wide tourney belt on pelvis (y = 89..99)
  for (let y = 89; y <= 99; y += 1) {
    const t = (y - 89) / 10;
    const stepFlare = y <= 92 ? (93 - y) * 0.75 : 0;
    const rxIn = 18.6 - t * 0.6 + stepFlare * 0.5;
    const rzIn = 11.4 - t * 0.4 + stepFlare;
    const rx = rxIn + 1.8;
    const rz = rzIn + 1.8;
    for (let z = -16; z <= 15; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.abs(dx / rx) ** 4 + Math.abs(dz / rz) ** 4 > 1.0) continue;
        if (Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4 < 1.0) continue;

        let col = cellShade(c.belt, x, y, z);
        let mat = 'timber';
        if (y === 90 || y === 98) {
          col = cellShade(c.ribbon, x, y, z);
          mat = 'silk';
        } else if (y >= 92 && y <= 96 && dz > 5 && Math.abs(dx) <= 3.0) {
          const innerHole = Math.abs(dx) <= 1.2 && y === 94;
          col = innerHole ? c.beltLo : (y === 94 ? c.brassHi : cellShade(c.brass, x, y, z));
          mat = innerHole ? 'timber' : 'brass';
        } else if (y === 89 || y === 99) {
          col = cellShade(c.wheatLo, x, y, z);
          mat = 'fabric';
        }
        emit(x, y, z, col, mat, 'pelvis', 'belt_yoke');
      }
    }
  }

  // Puffed balloon riding thighs (y = 45..88)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'thigh.L' : 'thigh.R';
    const region = sgn < 0 ? 'breeches_thigh_L' : 'breeches_thigh_R';
    for (let y = 45; y <= 88; y += 1) {
      const u = (y - 45) / 43;
      const cx = sgn < 0 ? -11.5 + u * 2.2 : 10.5 - u * 2.2;
      const cz = 0.8 - u * 1.4;
      const { rx, rz } = sampleProfile(y);
      const topExtra = y >= 82 ? 1.2 : 0.6;
      const rxIn = rx + topExtra;
      const rzIn = rz + topExtra;
      const rxOut = rxIn + 1.8;
      const rzOut = rzIn + 1.8;

      for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
          if (sgn < 0 && x >= 0) continue;
          if (sgn > 0 && x < 0) continue;
          const dx = x - cx;
          const dz = z - cz;
          if (Math.abs(dx / rxOut) ** 4 + Math.abs(dz / rzOut) ** 4 > 1.0) continue;
          if (Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4 < 1.0) continue;
          if (Math.abs(x) < 1 && y < 74) continue;

          const stripe = Math.abs(Math.round(dx)) % 4 === 0;
          const isBack = dz < -2;
          let col = stripe ? cellShade(c.cream, x, y, z) : cellShade(isBack ? c.wheatLo : c.wheat, x, y, z);
          let mat = stripe ? 'silk' : 'fabric';
          if (y === 45 || y === 46) {
            col = cellShade(c.ribbon, x, y, z);
            mat = 'silk';
          }
          emit(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // Cinched crimson knee-ribbon garters & cuffs on shins (y = 33..44) + hanging bow tails (y = 26..37)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shin.L' : 'shin.R';
    const region = sgn < 0 ? 'garter_shin_L' : 'garter_shin_R';
    for (let y = 33; y <= 44; y += 1) {
      const k = (y - 33) / 11;
      const cx = sgn < 0 ? -12.0 + k * 0.5 : 11.0 - k * 0.5;
      const cz = -2.2 + k * 3.0;
      const rxIn = 6.6 + k * 0.5;
      const rzIn = 6.8 + k * 0.5;
      const rx = rxIn + 1.8;
      const rz = rzIn + 1.8;

      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if (Math.abs(dx / rx) ** 4 + Math.abs(dz / rz) ** 4 > 1.0) continue;
          if (Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4 < 1.0) continue;

          const isGarter = y >= 37 && y <= 41;
          const isBowClasp = isGarter && sgn * dx > rxIn * 0.65 && Math.abs(dz) <= 1.2 && y === 39;
          const isCuff = y <= 35;

          let col = cellShade(c.wheat, x, y, z);
          let mat = 'fabric';
          if (isBowClasp) {
            col = c.brassHi;
            mat = 'brass';
          } else if (isGarter) {
            col = cellShade(c.ribbon, x, y, z);
            mat = 'silk';
          } else if (isCuff) {
            col = cellShade(c.belt, x, y, z);
            mat = 'timber';
          }
          emit(x, y, z, col, mat, bone, region);
        }
      }
    }

    // Hanging outer crimson festival ribbon tail attached cleanly to garter outer side (y = 26..38)
    for (let y = 26; y <= 38; y += 1) {
      const k = (y - 33) / 11;
      const cx = sgn < 0 ? -12.0 + Math.max(0, k) * 0.5 : 11.0 - Math.max(0, k) * 0.5;
      const cz = -1.6 + Math.max(0, k) * 2.4;
      const rx = Math.round(cx + sgn * 7.2);
      const flare = y < 30 ? sgn : 0;
      emit(rx + flare, y, Math.round(cz), cellShade(c.ribbon, rx, y, cz), 'silk', bone, region);
      emit(rx + flare, y, Math.round(cz) + 1, cellShade(c.ribbonLo, rx, y, cz + 1), 'silk', bone, region);
    }
  }

  return {
    wearable: {
      id: BREECHES_ID,
      name: BREECHES_TITLE,
      voxelSizeMeters: VOX,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_bottom',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts: Object.entries(boneMap)
        .filter(([, voxels]) => voxels.length > 0)
        .map(([bone, voxels]) => ({ bone, voxels })),
    },
    pal,
  };
}

function toGrid(wearable, lod) {
  const voxels = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) voxels.push(v);
  }
  let lx = 999, hx = -999, ly = 999, hy = -999, lz = 999, hz = -999;
  for (const v of voxels) {
    lx = Math.min(lx, v.x); hx = Math.max(hx, v.x);
    ly = Math.min(ly, v.y); hy = Math.max(hy, v.y);
    lz = Math.min(lz, v.z); hz = Math.max(hz, v.z);
  }
  const g = new VoxelCraftGrid(hx - lx + 5, hy - ly + 5, hz - lz + 5, {
    voxelSizeMeters: VOX,
    materialKeys: MATS,
  });
  const mIdx = { fabric: 1, silk: 2, timber: 3, brass: 4 };
  for (const v of voxels) {
    if (lod >= 1 && (v.y & 1)) continue;
    g.set(v.x - lx + 2, v.y - ly + 2, v.z - lz + 2, v.color >>> 0, mIdx[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = assembleBreeches(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = toGrid(wearable, lod);
  const handle = buildCraftAssetHandle(BREECHES_ID, g, {
    lodLevel: lod,
    id: BREECHES_ID,
    entryId: BREECHES_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
