/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_woodgiant_vineblossom_cape.js
 * Wave-27E Hero Wearable v3 Cape: Woodgiant Vineblossom Cape.
 * Living woodland leaf mantle draped with woven woody vine garlands,
 * rose-pink blossom clusters, and scalloped 3-lobe clover-petal hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VINE_ID = 'c11_wdb_woodgiant_vineblossom_cape';
const SCALE_M = 0.01;
const OFFSET_M = 0.03;
const GROVE_MATS = Object.freeze(['foliage', 'timber', 'silk']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VINE_ID,
  entryId: VINE_ID,
  label: 'Woodgiant Vineblossom Cape',
  labelZh: 'Woodgiant Vineblossom Cape',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SCALE_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'foliage',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeRgb(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function makeVineblossomVoxels(dyeMap) {
  const dm = dyeMap && typeof dyeMap === 'object' ? dyeMap : {};
  const canopyHex = normalizeHexNumber(dm.primary, 0x2d6b3d);
  const vineHex = normalizeHexNumber(dm.secondary, 0x5c3e26);
  const petalHex = normalizeHexNumber(dm.accent, 0xe886a6);

  const leafColors = [
    shadeRgb(canopyHex, 0.65),
    shadeRgb(canopyHex, 0.85),
    canopyHex,
    0x5f9c4b,
    0x7ab85a,
  ];
  const vineColors = [
    shadeRgb(vineHex, 0.72),
    vineHex,
    shadeRgb(vineHex, 1.2),
  ];
  const petalColors = [
    shadeRgb(petalHex, 0.8),
    petalHex,
    0xf7b7cb,
    0xfff0f5,
  ];

  const palette = {
    primary: hexNumberToString(canopyHex),
    secondary: hexNumberToString(vineHex),
    accent: hexNumberToString(petalHex),
  };

  const cells = new Map();
  const place = (x, y, z, color, material, isCloth) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 128 && zi > -6) return;
    const item = {
      x: xi,
      y: yi,
      z: zi,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (isCloth && zi <= -14) item.cloth = true;
    cells.set(`${xi},${yi},${zi}`, item);
  };

  // Braided woody vine collar wreath wrapping neck & shoulders (y = 138..150)
  const wreathSteps = 120;
  for (let i = 0; i < wreathSteps; i += 1) {
    const angle = (i / wreathSteps) * Math.PI * 2;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const rx = 18.0;
    const rz = 11.5;
    const waveY = 145 + Math.sin(angle * 7) * 1.4;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dr = 0; dr <= 2; dr += 1) {
        const px = ca * (rx + dr * 0.9);
        const pz = -1.5 + sa * (rz + dr * 0.9);
        const py = waveY + dy;
        if (py < 134) continue;
        if (py <= 145 && Math.abs(px) <= 21 && pz >= -10 && pz <= 7) continue;
        const blossomSpot = (i % 15 < 4) && dy >= 0 && dr === 2;
        const leafEdge = dy === -2;
        if (blossomSpot) {
          place(px, py, pz, petalColors[(i + dy) % 3], 'silk', false);
        } else if (leafEdge) {
          place(px, py, pz, leafColors[3 + (i % 2)], 'foliage', false);
        } else {
          place(px, py, pz, vineColors[(i + dy + dr) % 3], 'timber', false);
        }
      }
    }
  }

  // Front blossom clasp sitting at upper sternum (y = 137..144, z = 10..11)
  for (let x = -4; x <= 4; x += 1) {
    for (let y = 137; y <= 144; y += 1) {
      const dist = Math.hypot(x, y - 140.5);
      if (dist <= 3.6) {
        const isCenter = dist <= 1.2;
        place(x, y, 10, isCenter ? petalColors[3] : petalColors[1], 'silk', false);
        if (dist <= 2.4) place(x, y, 11, isCenter ? petalColors[3] : petalColors[2], 'silk', false);
      }
    }
  }
  // Connect rear wreath solidly back to the top of the leaf mantle (y = 136..145, z = -16..-12)
  for (let x = -19; x <= 19; x += 1) {
    const nx = x / 19;
    const yStart = 136;
    const yEnd = 144 - Math.round(nx * nx * 2);
    const zBack = -16;
    for (let y = yStart; y <= yEnd; y += 1) {
      for (let z = zBack; z <= -12; z += 1) {
        if (y <= 144 && Math.abs(x) <= 18 && z >= -11) continue;
        const isVine = Math.abs(x) % 7 === 0 || y === yEnd;
        place(x, y, z, isVine ? vineColors[1] : leafColors[(Math.abs(x) + y) % 3], isVine ? 'timber' : 'foliage', false);
      }
    }
  }

  // Multi-tiered scalloped 3-lobe botanical leaf mantle (cloth: true, strictly z <= -15, y = 60..137)
  for (let y = 60; y <= 137; y += 1) {
    const f = (137 - y) / 77;
    const halfW = 19.0 + Math.sin(f * Math.PI * 0.85) * 9.0;
    const tierIdx = Math.floor((137 - y) / 14);
    const tierStepOut = (tierIdx % 2 === 0) ? 0.8 : 0.0;
    const zCore = -16.2 - f * 4.8 - tierStepOut;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / Math.max(1, halfW);
      const lobeFloor = 60 + Math.round((1 - Math.abs(Math.cos(nx * Math.PI * 1.5))) * 15);
      if (y < lobeFloor) continue;

      const zArc = Math.min(-15, Math.round(zCore + nx * nx * 1.6));
      const vineCurveL = Math.sin(y * 0.14) * 11.5;
      const vineCurveR = -Math.sin(y * 0.14 + 0.9) * 10.5;
      const onVine = Math.abs(x - vineCurveL) <= 1.4 || Math.abs(x - vineCurveR) <= 1.4;
      const onBloom = onVine && ((y % 11 === 0) || (y % 11 === 1));
      const onTierEdge = (137 - y) % 14 >= 12 || y <= lobeFloor + 2;

      for (let dz = 0; dz < 3; dz += 1) {
        const pz = zArc - dz;
        if (pz > -15) continue;
        let mat = 'foliage';
        let col = dz === 0 ? leafColors[0] : leafColors[1 + ((Math.abs(Math.floor(x / 3)) + tierIdx) % 3)];
        if (onBloom && dz === 2) {
          mat = 'silk';
          col = petalColors[(Math.abs(x) + y) % 3];
        } else if (onVine && dz >= 1) {
          mat = 'timber';
          col = vineColors[(y + dz) % 3];
        } else if (onTierEdge && dz >= 1) {
          col = leafColors[3 + (Math.abs(x) % 2)];
        }
        place(x, y, pz, col, mat, true);
      }
    }
  }

  return { voxels: [...cells.values()], palette };
}

function toCraftGrid(voxels, matList, lod) {
  const arr = lod >= 1
    ? voxels.filter((v) => ((v.x * 3 + v.y * 5 + v.z) % 2 === 0) || v.material === 'silk')
    : voxels;
  const used = arr.length > 0 ? arr : voxels;

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of used) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }

  const grid = new VoxelCraftGrid(maxX - minX + 5, maxY - minY + 5, maxZ - minZ + 5, {
    voxelSizeMeters: SCALE_M,
    materialKeys: matList,
  });
  const indexOfMat = new Map(matList.map((m, i) => [m, i + 1]));
  for (const v of used) {
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, indexOfMat.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = makeVineblossomVoxels(cfg.dyePalette);

  const wearable = {
    id: VINE_ID,
    name: VINE_ID,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = toCraftGrid(voxels, GROVE_MATS, lodLevel);
  const handle = buildCraftAssetHandle(VINE_ID, grid, {
    lodLevel,
    id: VINE_ID,
    entryId: VINE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'foliage',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? GROVE_MATS.length },
    wearable,
    grid,
    materialKeys: GROVE_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
