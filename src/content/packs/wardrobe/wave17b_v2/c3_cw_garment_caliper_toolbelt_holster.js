/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_cw_garment_caliper_toolbelt_holster.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Vernier Caliper and Ratchet-Spanner Utility Toolbelt.
 * Double-banded oiled canvas utility belt, brass roller buckle, left-hip brass vernier caliper holster,
 * and right-hip twin-compartment pouch with iron ratchet-spanner.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TB_ID = 'c3_cw_garment_caliper_toolbelt_holster';
const V = 0.01;
const L3_OFF = 0.04;
const TB_MATS = Object.freeze(['fabric', 'brass', 'iron', 'timber']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TB_ID,
  entryId: TB_ID,
  label: 'Vernier Caliper and Ratchet-Spanner Utility Toolbelt',
  labelZh: '游标卡尺与棘轮扳手工具腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildToolPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const canvas = normalizeHexNumber(src.primary, 0x5c3a24);
  const brass = normalizeHexNumber(src.metal, 0xd4a448);
  const iron = normalizeHexNumber(src.secondary, 0x6b7783);
  const walnut = normalizeHexNumber(src.accent, 0x7b5231);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(walnut),
    metal: hexNumberToString(brass),
    swatches: {
      strapDk: scaleLinearHex(canvas, 0.54),
      strapMid: scaleLinearHex(canvas, 0.78),
      strapHi: scaleLinearHex(canvas, 1.18),
      canvasBase: canvas,
      brassDk: scaleLinearHex(brass, 0.62),
      brassBase: brass,
      brassHi: scaleLinearHex(brass, 1.24),
      ironDk: scaleLinearHex(iron, 0.58),
      ironBase: iron,
      ironHi: scaleLinearHex(iron, 1.32),
      woodDk: scaleLinearHex(walnut, 0.60),
      woodBase: walnut,
      woodHi: scaleLinearHex(walnut, 1.22),
    },
  };
}

function generateToolbeltVoxels(sw) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Helper to map Y height cleanly to HeroBody bones
  const boneForSide = (y, side) => {
    if (y >= 99) return ['spine', 'ABDOMEN'];
    if (y >= 90) return ['pelvis', 'PELVIS'];
    return side < 0 ? ['thigh.L', 'THIGH_L'] : ['thigh.R', 'THIGH_R'];
  };

  // A) Double-banded heavy utility belt (y=94..105)
  for (let y = 94; y <= 105; y += 1) {
    const [bone, region] = y >= 99 ? ['spine', 'ABDOMEN'] : ['pelvis', 'PELVIS'];
    const outerRx = y >= 102 ? 19.2 : 19.8;
    const outerRz = y >= 102 ? 11.8 : 12.2;
    const innerRx = 17.5;
    const innerRz = 10.1;

    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const oRatio = (dx / outerRx) ** 2 + (dz / outerRz) ** 2;
        const iRatio = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (oRatio > 1.0 || iRatio < 1.0) continue;

        const isKeeper = (Math.abs(x + 9) <= 0.6 || Math.abs(x - 8) <= 0.6) && dz > 4;
        const isLumbarPad = dz < -8 && Math.abs(dx) <= 9 && y >= 95 && y <= 104;
        if (isKeeper) {
          plot(x, y, z, y % 2 === 0 ? sw.brassHi : sw.brassBase, 'brass', bone, region);
        } else if (isLumbarPad) {
          plot(x, y, z, y % 3 === 0 ? sw.strapDk : sw.woodBase, y % 3 === 0 ? 'fabric' : 'timber', bone, region);
        } else if (y === 94 || y === 101 || y === 105) {
          plot(x, y, z, sw.strapDk, 'fabric', bone, region);
        } else {
          const lit = dz > 0 ? sw.strapHi : sw.canvasBase;
          plot(x, y, z, (x + y) % 4 === 0 ? sw.strapMid : lit, 'fabric', bone, region);
        }
      }
    }
  }

  // B) Front brass roller buckle with dual iron prongs
  for (let y = 95; y <= 103; y += 1) {
    const [bone, region] = y >= 99 ? ['spine', 'ABDOMEN'] : ['pelvis', 'PELVIS'];
    for (let x = -5; x <= 4; x += 1) {
      const frame = y === 95 || y === 103 || x === -5 || x === 4;
      const prong = (x === -2 || x === 1) && y >= 96 && y <= 102;
      if (frame) {
        plot(x, y, 12, y >= 101 ? sw.brassHi : sw.brassBase, 'brass', bone, region);
        plot(x, y, 11, sw.brassDk, 'brass', bone, region);
      } else if (prong) {
        plot(x, y, 12, sw.ironHi, 'iron', bone, region);
      } else {
        plot(x, y, 11, sw.strapDk, 'fabric', bone, region);
      }
    }
  }

  // C) Left-hip (-X) vernier caliper holster & brass caliper beam/jaws
  for (let y = 83; y <= 97; y += 1) {
    const [bone, region] = boneForSide(y, -1);
    for (let z = -5; z <= 3; z += 1) {
      for (let x = -23; x <= -18; x += 1) {
        if (y === 83 && (x === -23 || Math.abs(z + 1) === 4)) continue;
        const isLip = y >= 95;
        const mat = isLip ? 'timber' : 'fabric';
        const col = isLip ? (y === 97 ? sw.woodHi : sw.woodBase) : (Math.abs(z + 1) === 4 ? sw.strapDk : sw.canvasBase);
        plot(x, y, z, col, mat, bone, region);
      }
    }
  }
  // Protruding brass vernier caliper (beam + upper fixed jaw + lower sliding jaw)
  for (let y = 76; y <= 101; y += 1) {
    const [bone, region] = boneForSide(y, -1);
    const beamCol = y % 2 === 0 ? sw.brassHi : sw.brassBase;
    plot(-24, y, 0, beamCol, 'brass', bone, region);
    plot(-24, y, -1, sw.brassDk, 'brass', bone, region);
    // Graduated iron vernier slider block
    if (y >= 88 && y <= 91) {
      plot(-25, y, 0, sw.ironHi, 'iron', bone, region);
      plot(-25, y, -1, sw.ironBase, 'iron', bone, region);
    }
  }
  // Fixed upper caliper jaw & offset lower caliper jaw
  for (let z = -3; z <= 4; z += 1) {
    const [bu, ru] = boneForSide(98, -1);
    plot(-24, 98, z, z >= 2 ? sw.brassHi : sw.brassBase, 'brass', bu, ru);
    plot(-24, 97, z, sw.brassDk, 'brass', bu, ru);
    if (z <= 3) {
      const [bl, rl] = boneForSide(86, -1);
      plot(-24, 86, z, z >= 1 ? sw.brassHi : sw.brassBase, 'brass', bl, rl);
      plot(-24, 85, z, sw.brassDk, 'brass', bl, rl);
    }
  }
  // Anchor caliper pocket lip firmly into holster wall
  for (let y = 85; y <= 97; y += 1) {
    const [bone, region] = boneForSide(y, -1);
    plot(-23, y, 0, sw.woodBase, 'timber', bone, region);
  }

  // D) Right-hip (+X) twin-compartment pouch & iron ratchet-spanner
  for (let y = 82; y <= 97; y += 1) {
    const [bone, region] = boneForSide(y, 1);
    for (let z = -5; z <= 3; z += 1) {
      for (let x = 18; x <= 23; x += 1) {
        if (y === 82 && (x === 23 || z === -5 || z === 3)) continue;
        const seam = z === -1 && x >= 22;
        const col = seam || y === 97 ? sw.strapDk : (y >= 94 ? sw.woodBase : sw.canvasBase);
        const mat = y >= 94 && !seam && y !== 97 ? 'timber' : 'fabric';
        plot(x, y, z, col, mat, bone, region);
      }
    }
  }
  // Brass rivet snaps on right pouch compartments
  for (const rz of [-3, 1]) {
    const [bone, region] = boneForSide(92, 1);
    plot(24, 92, rz, sw.brassHi, 'brass', bone, region);
  }
  // Vertical iron ratchet-spanner mounted cleanly on right pouch outer bracket
  for (let y = 76; y <= 100; y += 1) {
    const [bone, region] = boneForSide(y, 1);
    const inRingHead = y >= 96;
    const inJawHead = y <= 80;
    const halfW = inRingHead || inJawHead ? 2 : 1;
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      // Open C-jaw cutout at bottom tip
      if (y <= 77 && dz === 0) continue;
      // Circular ratchet gear hole at top
      if (y === 98 && dz === 0) {
        plot(24, y, 1 + dz, sw.brassBase, 'brass', bone, region);
        continue;
      }
      const shade = Math.abs(dz) === halfW ? sw.ironHi : sw.ironBase;
      plot(24, y, 1 + dz, shade, 'iron', bone, region);
      if (y >= 84 && y <= 94 && dz === 0) {
        plot(23, y, 1, sw.ironDk, 'iron', bone, region);
      }
    }
  }

  return [...cells.values()];
}

function buildWearable(pal) {
  const flat = generateToolbeltVoxels(pal.swatches);
  const buckets = {};
  for (const item of flat) {
    if (!buckets[item.bone]) buckets[item.bone] = [];
    buckets[item.bone].push(item);
  }
  return {
    id: TB_ID,
    name: TB_ID,
    voxelSizeMeters: V,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Object.entries(buckets).map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function fillToolGrid(wearable, lodLevel) {
  const all = wearable.wearableParts.flatMap((part) => part.voxels);
  let x0 = 9999;
  let y0 = 9999;
  let z0 = 9999;
  let x1 = -9999;
  let y1 = -9999;
  let z1 = -9999;
  for (const v of all) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const vg = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: V,
    materialKeys: TB_MATS,
  });
  const mMap = { fabric: 1, brass: 2, iron: 3, timber: 4 };
  for (const v of all) {
    if (lodLevel >= 1 && ((v.x + 2 * v.y + v.z) & 1) === 1) continue;
    vg.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, mMap[v.material] || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildToolPalette(o);
  const wearable = buildWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const vg = fillToolGrid(wearable, lodLevel);
  const res = buildCraftAssetHandle(TB_ID, vg, {
    lodLevel,
    id: TB_ID,
    entryId: TB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  const drawBatches = Math.max(1, Math.min(4, new Set(wearable.wearableParts.flatMap((p) => p.voxels.map((v) => v.material))).size));
  const stats = { ...(res.stats || {}), drawBatches };
  if (res.object3D) res.object3D.stats = stats;
  return {
    ...res,
    stats,
    wearable,
    grid: vg,
    materialKeys: TB_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
