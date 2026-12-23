/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cape_goldtassel_ceremonial.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Gold-Tassel Ceremonial Cape.
 * Floor-sweeping royal-cobalt ceremonial train cape with gilded shoulder epaulettes,
 * twin chest lanyard cords, deep organ pleats, heraldic back motif, and tassel fringe.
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

const CEREMONY_ID = 'c7_cloth_cape_goldtassel_ceremonial';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CEREMONY_CLOTH = Object.freeze([
  Object.freeze({
    id: 'ceremonial_goldtassel_cascade',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.14]),
    widthM: 0.62,
    heightM: 1.24,
    pinnedEdge: 'top',
    gridSize: Object.freeze([10, 14]),
    thicknessM: 0.018,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.64,
    damping: 0.20,
    windDrag: 0.44,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CEREMONY_ID,
  entryId: CEREMONY_ID,
  label: 'Gold-Tassel Ceremonial Cape',
  labelZh: '金穗礼仪长披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CEREMONY_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function regalPalette(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const cobalt = normalizeHexNumber(s.primary, 0x1b3a78);
  const ivory = normalizeHexNumber(s.secondary, 0xe8dfd0);
  const gold = normalizeHexNumber(s.metal, 0xe5b949);
  return {
    primary: hexNumberToString(cobalt),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    cobaltTones: [
      scaleLinearHex(cobalt, 0.50),
      scaleLinearHex(cobalt, 0.72),
      cobalt,
      scaleLinearHex(cobalt, 1.22),
      scaleLinearHex(cobalt, 1.42),
    ],
    goldTones: [
      scaleLinearHex(gold, 0.62),
      scaleLinearHex(gold, 0.84),
      gold,
      scaleLinearHex(gold, 1.18),
      0xf6de8a,
    ],
    ivoryTones: [
      scaleLinearHex(ivory, 0.78),
      scaleLinearHex(ivory, 0.90),
      ivory,
      0xf7f2e7,
    ],
  };
}

function assembleCeremonialVoxels(pal) {
  const cells = new Map();
  const stamp = (x, y, z, color, material, region, clothFlag) => {
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (clothFlag && iz > -14) return;
    const item = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region,
    };
    if (clothFlag) item.cloth = true;
    cells.set(`${ix},${iy},${iz}`, item);
  };

  // Regal stiff upright neck collar band (y=149..156)
  for (let y = 149; y <= 156; y += 1) {
    const radiusX = 10.4 + (y - 149) * 0.18;
    for (let deg = 140; deg <= 400; deg += 6) {
      const r = (deg * Math.PI) / 180;
      const dx = Math.cos(r) * radiusX;
      const dz = Math.sin(r) * 6.2 - 3.6;
      if (dz > 1.8) continue;
      const isGilded = y >= 155 || y === 149 || deg <= 150 || deg >= 390;
      const col = isGilded
        ? pal.goldTones[y >= 155 ? 4 : 2]
        : pal.cobaltTones[2 + ((y + Math.abs(Math.round(dx))) % 2)];
      stamp(dx, y, dz, col, isGilded ? 'brass' : 'silk', 'BACK', false);
      stamp(dx, y, dz - 1, isGilded ? pal.goldTones[2] : pal.cobaltTones[1], isGilded ? 'brass' : 'silk', 'BACK', false);
    }
  }

  // Broad gilded ceremonial shoulder epaulettes & dorsal yoke shelf (y=145..152)
  for (let x = -22; x <= 21; x += 1) {
    for (let z = -15; z <= 11; z += 1) {
      const inBackBridge = z <= -9 && Math.abs(x + 0.5) <= 18;
      const inEpaulette = Math.abs(x + 0.5) >= 11.5 && Math.abs(x + 0.5) <= 22.0;
      if (!inBackBridge && !inEpaulette) continue;

      if (inBackBridge) {
        for (let y = 145; y <= 148; y += 1) {
          const isRim = y === 148 && z === -9;
          stamp(
            x, y, z,
            isRim ? pal.goldTones[3] : pal.cobaltTones[y === 147 ? 3 : 2],
            isRim ? 'brass' : 'silk',
            'BACK',
            false
          );
        }
      }

      if (inEpaulette) {
        const outerEdge = Math.abs(x + 0.5) >= 19.5;
        const yTop = Math.round(151 - (Math.abs(x + 0.5) - 12) * 0.25);
        for (let y = 146; y <= yTop; y += 1) {
          if (y === 146 && outerEdge && ((Math.abs(z) % 2) === 1)) continue; // hanging fringe tips
          const isGold = y >= 149 || outerEdge || Math.abs(z) >= 9;
          const col = isGold
            ? pal.goldTones[outerEdge ? 4 : (y === yTop ? 3 : 2)]
            : pal.ivoryTones[z > 0 ? 2 : 1];
          stamp(x, y, z, col, isGold ? 'brass' : 'fabric', z > 0 ? 'CHEST' : 'BACK', false);
        }
      }
    }
  }

  // Twin draped catenary gold lanyard cords crossing the front chest (z=11..12, y=133..146)
  for (let x = -14; x <= 14; x += 1) {
    const f = x / 14;
    const zCord = Math.round(12 - f * f * 0.8);
    const yUpper = Math.round(138 + f * f * 7.8);
    const yLower = Math.round(133 + f * f * 12.6);
    stamp(x, yUpper, zCord, pal.goldTones[Math.abs(x) % 2 === 0 ? 4 : 2], 'brass', 'CHEST', false);
    stamp(x, yUpper - 1, zCord, pal.goldTones[2], 'brass', 'CHEST', false);
    stamp(x, yLower, zCord, pal.goldTones[Math.abs(x) % 2 === 0 ? 3 : 1], 'brass', 'CHEST', false);
  }
  // Vertical connecting links from epaulettes down to cords at sides
  for (const s of [-14, 14]) {
    for (let y = 145; y <= 147; y += 1) {
      stamp(s, y, 11, pal.goldTones[3], 'brass', 'CHEST', false);
    }
  }

  // Floor-sweeping pleated royal-cobalt ceremonial train (y=20..145, cloth: true, z <= -14)
  for (let y = 20; y <= 145; y += 1) {
    const drop = (145 - y) / 125;
    const halfW = 18.0 + Math.pow(drop, 0.88) * 14.0;
    const backPlane = -15.2 - drop * 11.5;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / halfW; // -1..1
      const pleat = Math.cos(nx * Math.PI * 5.0) * (0.5 + drop * 1.6);
      const wrap = (nx * nx) * (1.0 + drop * 1.2);

      const isTassel = y <= 28;
      if (isTassel && y <= 24 && (Math.abs(x) % 4 === 2)) continue;
      if (isTassel && y <= 21 && (Math.abs(x) % 2 === 1)) continue;

      const isBorder = Math.abs(Math.abs(x) - halfW) <= 2.4 || (y >= 29 && y <= 33);
      // Heraldic gilded diamond/cross medallion centered on upper back (y=102..132)
      const dxH = Math.abs(x);
      const dyH = Math.abs(y - 117);
      const manh = dxH * 1.2 + dyH;
      const isEmblemGold = (manh >= 12 && manh <= 14.5) || (dxH <= 1 && dyH <= 10) || (dyH <= 1 && dxH <= 8);
      const isEmblemIvory = manh < 12 && !isEmblemGold;

      const zOuter = Math.min(-14, Math.round(backPlane + wrap + pleat - 1));
      const zInner = Math.min(-14, zOuter + 1);

      const qTile = (Math.abs(Math.floor(x / 3)) + Math.abs(Math.floor(y / 3))) % 3;

      let outCol;
      let outMat;
      if (isTassel) {
        outMat = 'brass';
        outCol = pal.goldTones[y <= 23 ? 4 : (y <= 25 ? 3 : 2)];
      } else if (isBorder || isEmblemGold) {
        outMat = 'brass';
        outCol = pal.goldTones[qTile === 2 ? 3 : 2];
      } else if (isEmblemIvory) {
        outMat = 'fabric';
        outCol = pal.ivoryTones[qTile === 2 ? 3 : 2];
      } else {
        outMat = 'silk';
        const pIdx = pleat > 0.5 ? 3 : (pleat < -0.5 ? 1 : 2);
        outCol = pal.cobaltTones[Math.min(4, Math.max(0, pIdx + (qTile === 2 ? 1 : (qTile === 0 ? -1 : 0))))];
      }

      stamp(x, y, zOuter, outCol, outMat, 'BACK', true);
      if (zInner !== zOuter) {
        const innerMat = isTassel || isBorder ? 'brass' : 'fabric';
        const innerCol = isTassel || isBorder
          ? pal.goldTones[1]
          : pal.ivoryTones[pleat < 0 ? 0 : 1];
        stamp(x, y, zInner, innerCol, innerMat, 'BACK', true);
      }
    }
  }

  return Array.from(cells.values());
}

function toCraftGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const matSlot = { silk: 1, brass: 2, fabric: 3 };

  for (const v of voxels) {
    const sx = Math.floor(v.x / step);
    const sy = Math.floor(v.y / step);
    const sz = Math.floor(v.z / step);
    minX = Math.min(minX, sx); minY = Math.min(minY, sy); minZ = Math.min(minZ, sz);
    maxX = Math.max(maxX, sx); maxY = Math.max(maxY, sy); maxZ = Math.max(maxZ, sz);
  }

  const g = new VoxelCraftGrid(
    Math.max(1, maxX - minX + 1),
    Math.max(1, maxY - minY + 1),
    Math.max(1, maxZ - minZ + 1),
    { voxelSizeMeters: VOX * step, materialKeys: MATS }
  );

  for (const v of voxels) {
    g.set(
      Math.floor(v.x / step) - minX,
      Math.floor(v.y / step) - minY,
      Math.floor(v.z / step) - minZ,
      v.color,
      matSlot[v.material] || 1
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = regalPalette(o.dyePalette);
  const voxels = assembleCeremonialVoxels(pal);

  const wearable = {
    id: CEREMONY_ID,
    name: CEREMONY_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = toCraftGrid(voxels, lodLevel);

  const handle = buildCraftAssetHandle(CEREMONY_ID, g, {
    lodLevel,
    id: CEREMONY_ID,
    entryId: CEREMONY_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CEREMONY_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: g,
    clothParts: CEREMONY_CLOTH,
    materialKeys: MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
