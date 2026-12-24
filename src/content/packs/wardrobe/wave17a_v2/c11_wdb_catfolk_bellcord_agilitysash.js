/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wdb_catfolk_bellcord_agilitysash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Catfolk Braided Bellcord Agility Sash.
 * Tri-braided crimson, indigo, and gold messenger cord sash with dramatic rear tail-arch
 * clearance, dangling square mute-toggle brass temple bell, secondary gold-tipped tassel,
 * and compact stitched coin pouch strapped to the right hip.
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

const SASH_ID = 'c11_wdb_catfolk_bellcord_agilitysash';
const RES = 0.01;
const SASH_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SASH_ID,
  entryId: SASH_ID,
  label: 'Catfolk Braided Bellcord Agility Sash',
  labelZh: '编绳铜铃腰',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function paletteForCatfolk(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(src.primary, 0xb52e3a);
  const indigo = normalizeHexNumber(src.secondary, 0x2d3b5e);
  const gold = normalizeHexNumber(src.accent, 0xd9b143);
  const brass = normalizeHexNumber(src.metal, 0xe0b03b);
  const pouch = 0x6e472c;
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(brass),
    p: {
      crimHi: scaleLinearHex(crimson, 1.2),
      crim: crimson,
      crimDeep: scaleLinearHex(crimson, 0.72),
      ind: indigo,
      indDeep: scaleLinearHex(indigo, 0.72),
      goldHi: scaleLinearHex(gold, 1.15),
      gold,
      brassHi: scaleLinearHex(brass, 1.18),
      brass,
      brassDark: scaleLinearHex(brass, 0.68),
      pouchHi: scaleLinearHex(pouch, 1.22),
      pouch,
      pouchDark: scaleLinearHex(pouch, 0.74),
    },
  };
}

function weaveSashGeometry(pal) {
  const c = pal.p;
  const gridMap = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const safeBone = bone === 'spine' ? 'spine' : 'pelvis';
    const safeRegion = safeBone === 'spine' ? 'ABDOMEN' : 'PELVIS';
    gridMap.set(`${ix}:${iy}:${iz}`, { x: ix, y: iy, z: iz, color, material, bone: safeBone, region: safeRegion });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Multi-strand tri-color braided sash with high rear tail-arch curvature
  const numSegs = 160;
  for (let i = 0; i < numSegs; i += 1) {
    const ang = (i / numSegs) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Arch upward at center back (-Z) for catfolk tail clearance
    const arch = sa < -0.42 ? Math.round((-sa - 0.42) * 11.5) : 0;
    const rxBase = 19.2;
    const rzBase = 12.6;

    for (let dy = 0; dy <= 5; dy += 1) {
      const y = 96 + dy + arch;
      const isSpine = y >= 99;
      const bone = isSpine ? 'spine' : 'pelvis';
      const region = isSpine ? 'ABDOMEN' : 'PELVIS';
      const braidIdx = (Math.floor(i / 3) + dy) % 3;
      const cordBase = braidIdx === 0 ? c.crim : (braidIdx === 1 ? c.ind : c.gold);
      const cordEdge = braidIdx === 0 ? c.crimDeep : (braidIdx === 1 ? c.indDeep : c.goldHi);
      const isBead = dy === 2 && (i % 20 === 0);

      for (let t = 0; t <= 1.5; t += 0.55) {
        const px = cx + ca * (rxBase + t);
        const pz = cz + sa * (rzBase + t);
        if (isBead && t >= 0.8) {
          plot(px, y, pz, c.brassHi, 'brass', bone, region);
        } else {
          plot(px, y, pz, (dy === 0 || dy === 5) ? cordEdge : cordBase, 'silk', bone, region);
        }
      }
    }
  }

  // Front waist decorative knotted sash clasp bridging center front (+Z)
  for (let x = -4; x <= 3; x += 1) {
    for (let y = 96; y <= 101; y += 1) {
      const ring = Math.abs(x) === 4 || y === 96 || y === 101;
      const bone = y >= 99 ? 'spine' : 'pelvis';
      plot(x, y, 13, ring ? c.goldHi : c.crimHi, 'silk', bone, 'PELVIS');
      plot(x, y, 14, (x === -2 || x === 1) ? c.brassHi : c.crim, (x === -2 || x === 1) ? 'brass' : 'silk', bone, 'PELVIS');
    }
  }

  // Left-front braided cord + square mute-toggle brass temple bell (pelvis, clear of step/stride thigh)
  for (let y = 89; y <= 96; y += 1) {
    const cxBell = -3;
    const zPos = 14;
    plot(cxBell, y, zPos, y % 2 === 0 ? c.crimHi : c.gold, 'silk', 'pelvis', 'PELVIS');
    plot(cxBell - 1, y, zPos, y % 2 === 0 ? c.ind : c.crim, 'silk', 'pelvis', 'PELVIS');
  }
  // Square mute-toggle brass bell at y=83..89, x=-5..-1, z=14..16
  for (let y = 83; y <= 89; y += 1) {
    for (let x = -5; x <= -1; x += 1) {
      for (let z = 14; z <= 16; z += 1) {
        const isClapperSlot = y === 84 && x === -3 && z === 16;
        const isTopLoop = y === 89 && Math.abs(x + 3) <= 1 && z >= 14 && z <= 15;
        if (y === 89 && !isTopLoop) continue;
        if (isClapperSlot) {
          plot(x, y, z, c.brassDark, 'brass', 'pelvis', 'PELVIS');
        } else {
          const lit = z === 16 || y === 88;
          plot(x, y, z, lit ? c.brassHi : (y === 83 ? c.brassDark : c.brass), 'brass', 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // Right-front secondary agile cord + crimson/gold tassel (pelvis, clear of step/stride thigh)
  for (let y = 86; y <= 96; y += 1) {
    const swayX = 2 + Math.round((96 - y) * 0.12);
    if (y >= 90) {
      plot(swayX, y, 14, y % 2 === 0 ? c.goldHi : c.crim, 'silk', 'pelvis', 'PELVIS');
      plot(swayX + 1, y, 14, c.ind, 'silk', 'pelvis', 'PELVIS');
    } else if (y === 89) {
      for (let dx = 0; dx <= 2; dx += 1) {
        plot(swayX + dx - 1, y, 14, c.brassHi, 'brass', 'pelvis', 'PELVIS');
      }
    } else {
      for (let dx = -1; dx <= 1; dx += 1) {
        plot(swayX + dx, y, 14, y <= 87 ? c.gold : c.crimDeep, 'silk', 'pelvis', 'PELVIS');
        plot(swayX + dx, y, 13, c.crim, 'silk', 'pelvis', 'PELVIS');
      }
    }
  }

  // Compact stitched coin pouch strapped snugly to right outer hip (pelvis, y=89..96, x=+18..+22)
  for (let y = 89; y <= 96; y += 1) {
    const puff = Math.round(Math.sin(((y - 89) / 7) * Math.PI) * 1.4);
    const flap = y >= 94;
    for (let z = -4; z <= 2; z += 1) {
      const zRound = (z === -4 || z === 2) && (y === 89 || y === 96);
      if (zRound) continue;
      for (let x = 18; x <= 20 + puff; x += 1) {
        const isClasp = y === 94 && z === -1 && x >= 20 + puff - 1;
        const isEdge = z === -4 || z === 2 || y === 89;
        if (isClasp) {
          plot(x, y, z, c.brassHi, 'brass', 'pelvis', 'WAIST');
        } else if (flap) {
          plot(x, y, z, (x === 20 + puff ? c.crimDeep : c.crim), 'silk', 'pelvis', 'WAIST');
        } else {
          plot(x, y, z, isEdge ? c.pouchDark : (x === 20 + puff ? c.pouchHi : c.pouch), 'fabric', 'pelvis', 'WAIST');
        }
      }
    }
  }

  const partsMap = new Map();
  for (const v of gridMap.values()) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of partsMap) {
    wearableParts.push({ bone, voxels });
  }
  return wearableParts;
}

function createWearableBundle(cfg) {
  const pal = paletteForCatfolk(cfg);
  return {
    pal,
    wearable: {
      id: SASH_ID,
      name: SASH_ID,
      voxelSizeMeters: RES,
      hostSlot: 'waist_ornament',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'belt',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: weaveSashGeometry(pal),
    },
  };
}

function voxelizeParts(parts, lodLevel) {
  const matIdx = { silk: 1, fabric: 2, brass: 3 };
  const all = [];
  for (const part of parts) {
    for (const v of part.voxels) all.push(v);
  }
  let minX = 9999;
  let minY = 9999;
  let minZ = 9999;
  let maxX = -9999;
  let maxY = -9999;
  let maxZ = -9999;
  for (const v of all) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const k = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.floor((maxX - minX) / k) + 3,
    Math.floor((maxY - minY) / k) + 3,
    Math.floor((maxZ - minZ) / k) + 3,
    { voxelSizeMeters: RES * k, materialKeys: SASH_MATS },
  );
  for (const v of all) {
    grid.set(
      Math.floor((v.x - minX) / k) + 1,
      Math.floor((v.y - minY) / k) + 1,
      Math.floor((v.z - minZ) / k) + 1,
      v.color,
      matIdx[v.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = createWearableBundle(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel >= 1 || cfg.lod === 1) ? 1 : 0;
  const grid = voxelizeParts(wearable.wearableParts, lodLevel);
  const handle = buildCraftAssetHandle(SASH_ID, grid, {
    lodLevel,
    id: SASH_ID,
    entryId: SASH_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlot: 'belt',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? SASH_MATS.length,
    },
    wearable,
    grid,
    materialKeys: SASH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
