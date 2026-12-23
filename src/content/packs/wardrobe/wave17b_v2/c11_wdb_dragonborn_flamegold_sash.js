/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_dragonborn_flamegold_sash.js
 * Wave-27F Hero Wearable v3 Belt (waist_ornament, L3): Dragonborn Flame-Edged Gilded Obi Sash.
 * Broad knotted crimson-silk obi sash with stepped flamegold borders, ember core knot,
 * rear ceremonial bow loop, and twin thigh-bound hanging sash tails.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

const SASH_ID = 'c11_wdb_dragonborn_flamegold_sash';
const UNIT = 0.01;
const L3_CLR = 0.04;
const OBI_MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const GUARD = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SASH_ID,
  entryId: SASH_ID,
  label: 'Dragonborn Flame-Edged Gilded Obi Sash',
  labelZh: '龙裔焰边鎏金宽腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_CLR,
  clearanceM: L3_CLR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: GUARD,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/wave17b_v2/c11_wdb_dragonborn_flamegold_sash.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveObiTonePalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hex = (v, fb) => {
    if (typeof v === 'number' && Number.isFinite(v)) return (v >>> 0) & 0xffffff;
    if (typeof v === 'string') {
      const p = parseInt(v.replace(/^#/, ''), 16);
      if (Number.isFinite(p)) return (p >>> 0) & 0xffffff;
    }
    return fb;
  };
  const scale = (c, f) => {
    const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * f)));
    const b = Math.min(255, Math.max(0, Math.round((c & 255) * f)));
    return (r << 16) | (g << 8) | b;
  };
  const baseCrimson = hex(dp.primary, 0x8f1d24);
  const baseGold = hex(dp.metal, 0xe8b548);
  const baseEmber = hex(dp.accent, 0xd85a20);
  const fmt = (c) => '#' + c.toString(16).padStart(6, '0');

  return {
    css: {
      primary: fmt(baseCrimson),
      secondary: fmt(baseEmber),
      accent: fmt(baseGold),
      metal: fmt(baseGold),
    },
    shades: {
      silkDeep: scale(baseCrimson, 0.52),
      silkMid: scale(baseCrimson, 0.78),
      silkMain: baseCrimson,
      silkBright: scale(baseCrimson, 1.24),
      silkPleat: 0x5c1118,
      emberDark: scale(baseEmber, 0.68),
      emberMain: baseEmber,
      emberHot: 0xf47a2a,
      goldDark: scale(baseGold, 0.65),
      goldMid: scale(baseGold, 0.85),
      goldMain: baseGold,
      goldGleam: 0xfae07d,
      runeCore: 0xffb347,
      runeBright: 0xffe484,
      cordDark: 0x3b151a,
      cordTrim: 0x732128,
    },
  };
}

function buildObiVoxelMap(opts) {
  const { css, shades } = resolveObiTonePalette(opts);
  const voxMap = new Map();

  const record = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const blockTone = (x, y, z, lo, mid, hi) => {
    const h = (Math.floor(x / 3) * 19 + Math.floor(y / 2) * 31 + Math.floor(z / 3) * 13) & 3;
    if (h === 0) return lo;
    if (h === 3) return hi;
    return mid;
  };

  // Broad folded crimson-silk obi band spanning pelvis (91..98) and spine (99..109)
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 91; y <= 109; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const flare = y <= 94 || y >= 107 ? 0.6 : 0.0;
    const pleatWave = Math.sin((y - 91) * 0.62) * 0.4;
    const rxOuter = 19.4 + flare + pleatWave;
    const rzOuter = 12.2 + flare * 0.7 + pleatWave * 0.5;
    const rxInner = 18.1;
    const rzInner = 10.9;

    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outerDist = (Math.abs(dx) / rxOuter) ** 2.6 + (Math.abs(dz) / rzOuter) ** 2.6;
        const innerDist = (Math.abs(dx) / rxInner) ** 2.6 + (Math.abs(dz) / rzInner) ** 2.6;
        if (outerDist > 1.0 || innerDist < 1.0) continue;

        const theta = Math.atan2(dz, dx);
        const flamePeak = Math.round(Math.max(0, Math.sin(theta * 10)) * 2.4);
        const isGoldRim = y === 91 || y === 109 || (y === 92 && Math.abs(Math.sin(theta * 5)) > 0.75);
        const isFlameBand = y <= 93 + flamePeak || y >= 107;
        const isPleatLine = y === 96 || y === 100 || y === 104;

        if (isGoldRim) {
          const gc = blockTone(x, y, z, shades.goldDark, shades.goldMain, shades.goldGleam);
          record(x, y, z, gc, 'brass', bone, region);
        } else if (isFlameBand) {
          const ec = blockTone(x, y, z, shades.emberDark, shades.emberMain, shades.emberHot);
          record(x, y, z, ec, 'silk', bone, region);
        } else if (isPleatLine) {
          record(x, y, z, shades.silkPleat, 'silk', bone, region);
        } else {
          const sc = blockTone(x, y, z, shades.silkDeep, shades.silkMain, shades.silkBright);
          record(x, y, z, sc, 'silk', bone, region);
        }
      }
    }
  }

  // Front sculpted diamond obi knot (x=-6..5, y=91..106, z=10..13)
  for (let y = 91; y <= 106; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const distY = Math.abs(y - 98.5);
    const halfW = Math.round(Math.max(1, 6.2 - distY * 0.65));
    for (let x = -halfW; x <= halfW - 1; x += 1) {
      const isBorder = Math.abs(x + 0.5) >= halfW - 1.2 || y === 91 || y === 106;
      const isCenterGem = distY <= 2.2 && Math.abs(x + 0.5) <= 2.2;
      for (let z = 10; z <= 12; z += 1) {
        if (isCenterGem && z === 12) {
          record(x, y, z, distY <= 1.0 ? shades.runeBright : shades.runeCore, 'emissive_rune', bone, region);
        } else if (isBorder) {
          record(x, y, z, blockTone(x, y, z, shades.goldMid, shades.goldMain, shades.goldGleam), 'brass', bone, region);
        } else {
          record(x, y, z, blockTone(x, y, z, shades.emberDark, shades.silkMid, shades.emberHot), 'silk', bone, region);
        }
      }
      if (isCenterGem) {
        record(x, y, 13, distY <= 0.8 ? shades.runeBright : shades.runeCore, 'emissive_rune', bone, region);
      }
    }
  }

  // Connector bridge from pelvis knot bottom (y=91) to hanging thigh tails (y=90 down to 67)
  const buildTail = (side) => {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const region = side < 0 ? 'THIGH_L' : 'THIGH_R';
    const baseStartX = side < 0 ? -4 : 3;

    // Pelvis bridge at y=91..92 so components26 stays strictly 1
    for (let w = -2; w <= 2; w += 1) {
      record(baseStartX + w, 91, 11, shades.cordDark, 'silk', 'pelvis', 'PELVIS');
      record(baseStartX + w, 91, 10, shades.silkDeep, 'silk', 'pelvis', 'PELVIS');
    }

    for (let y = 66; y <= 90; y += 1) {
      const t = (90 - y) / 24;
      const center = baseStartX + side * (t * 3.8);
      const zFront = Math.round(11 + t * 1.2);
      const halfSpan = y <= 70 ? 2 : (t > 0.5 ? 3 : 2);
      const swallowCut = y <= 68;

      for (let ox = -halfSpan; ox <= halfSpan; ox += 1) {
        if (swallowCut && ox === 0) continue;
        const ix = Math.round(center + ox);
        const edge = Math.abs(ox) === halfSpan || y <= 67;
        const trimBand = y === 73 || y === 82;

        if (edge) {
          record(ix, y, zFront, blockTone(ix, y, zFront, shades.goldDark, shades.goldMain, shades.goldGleam), 'brass', bone, region);
        } else if (trimBand) {
          record(ix, y, zFront, shades.cordTrim, 'silk', bone, region);
        } else if (y <= 76) {
          record(ix, y, zFront, blockTone(ix, y, zFront, shades.emberDark, shades.emberMain, shades.emberHot), 'silk', bone, region);
        } else {
          record(ix, y, zFront, blockTone(ix, y, zFront, shades.silkDeep, shades.silkMain, shades.silkBright), 'silk', bone, region);
        }
        record(ix, y, zFront - 1, edge ? shades.goldDark : shades.silkDeep, edge ? 'brass' : 'silk', bone, region);
      }
    }
  };
  buildTail(-1);
  buildTail(1);

  // Rear ceremonial dragon-bow loop on back (z=-12..-15, y=94..107)
  for (let y = 95; y <= 106; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const wing = Math.abs(y - 100.5) <= 2.5 ? 10 : 7;
    for (let x = -wing; x <= wing - 1; x += 1) {
      const distX = Math.abs(x + 0.5);
      const isEdge = y === 95 || y === 106 || distX >= wing - 1.2;
      const isKnot = distX <= 2.5 && Math.abs(y - 100.5) <= 2.5;
      const backZ = isKnot ? -15 : -13;
      if (isKnot) {
        for (let z = -12; z >= backZ; z -= 1) {
          const kc = z === -15 ? shades.goldGleam : shades.emberMain;
          record(x, y, z, kc, z === -15 ? 'brass' : 'silk', bone, region);
        }
      } else {
        record(x, y, -12, shades.silkDeep, 'silk', bone, region);
        record(x, y, -13, isEdge ? shades.goldMain : blockTone(x, y, -13, shades.silkMid, shades.silkMain, shades.silkBright), isEdge ? 'brass' : 'silk', bone, region);
        if (distX >= 4 && distX <= 8 && Math.abs(y - 100.5) <= 3.0) {
          record(x, y, -14, isEdge ? shades.goldDark : shades.emberDark, isEdge ? 'brass' : 'silk', bone, region);
        }
      }
    }
  }

  return { voxMap, dyePalette: css };
}

function groupByBone(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  return Array.from(groups.entries()).map(([bone, list]) => ({ bone, voxels: list }));
}

function toGridAndHandle(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const matMap = new Map(OBI_MATS.map((m, idx) => [m, idx + 1]));
  const step = lodLevel >= 1 ? 2 : 1;
  const gx = Math.max(1, Math.ceil((maxX - minX + 1) / step) + 2);
  const gy = Math.max(1, Math.ceil((maxY - minY + 1) / step) + 2);
  const gz = Math.max(1, Math.ceil((maxZ - minZ + 1) / step) + 2);
  const grid = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: UNIT * step, materialKeys: OBI_MATS });

  for (const v of voxels) {
    const ix = Math.floor((v.x - minX) / step) + 1;
    const iy = Math.floor((v.y - minY) / step) + 1;
    const iz = Math.floor((v.z - minZ) / step) + 1;
    grid.set(ix, iy, iz, v.color, matMap.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(SASH_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: SASH_ID,
    entryId: SASH_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_CLR,
    clearanceM: L3_CLR,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return { grid, handle };
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { voxMap, dyePalette } = buildObiVoxelMap(o);
  const voxels = Array.from(voxMap.values());
  const wearable = {
    id: SASH_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(o.lodLevel) ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const { grid, handle } = toGridAndHandle(voxels, lodLevel);
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: handle.stats?.drawCalls ?? OBI_MATS.length },
    wearable,
    grid,
    materialKeys: OBI_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
