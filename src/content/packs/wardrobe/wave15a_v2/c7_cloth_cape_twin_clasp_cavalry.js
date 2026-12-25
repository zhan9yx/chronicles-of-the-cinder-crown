/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_cape_twin_clasp_cavalry.js
 * Wave-27D Hero Wearable v3 Cloak Backpiece (G-OPT13, L4): Twin-Clasp Cavalry Cape.
 * Crisp mid-length hussar cavalry cape with upright mandarin collar, twin gilded
 * lion-head shoulder clasps, double-looped aiguillette chest chain, scarlet lining,
 * and sweeping twin-point cavalier cut rear drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAV_ID = 'c7_cloth_cape_twin_clasp_cavalry';
const U = 0.01;
const OFF_M = 0.064;
const CAV_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CAV_CLOTH = Object.freeze([Object.freeze({
  id: 'cavalry_shoulder_cape_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.14]),
  widthM: 0.46,
  heightM: 0.68,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.016,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.66,
  damping: 0.24,
  windDrag: 0.44,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAV_ID,
  entryId: CAV_ID,
  label: 'Twin-Clasp Cavalry Cape',
  labelZh: '双扣骑兵短披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'angled_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CAV_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cavalryColors(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const navy = normalizeHexNumber(s.primary, 0x1b2b4d);
  const scarlet = normalizeHexNumber(s.secondary, 0x9e1f28);
  const gold = normalizeHexNumber(s.metal, 0xdeb23b);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(scarlet),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    navyArr: [
      scaleLinearHex(navy, 0.56),
      scaleLinearHex(navy, 0.72),
      scaleLinearHex(navy, 0.86),
      navy,
      scaleLinearHex(navy, 1.24),
      scaleLinearHex(navy, 1.48),
    ],
    scarletArr: [
      scaleLinearHex(scarlet, 0.66),
      scaleLinearHex(scarlet, 0.86),
      scarlet,
      scaleLinearHex(scarlet, 1.24),
    ],
    brassArr: [
      scaleLinearHex(gold, 0.64),
      scaleLinearHex(gold, 0.85),
      gold,
      scaleLinearHex(gold, 1.22),
    ],
  };
}

function buildHussarVoxels(pal) {
  const gridMap = new Map();
  const plot = (x, y, z, color, material, region, cloth) => {
    const rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
    if (ry < 0) return;
    if (ry < 128 && rz > -6) return;
    if (cloth && rz > -14) return;
    const obj = {
      x: rx,
      y: ry,
      z: rz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region,
    };
    if (cloth) obj.cloth = true;
    gridMap.set(`${rx},${ry},${rz}`, obj);
  };

  // Low tailored rear mandarin collar (y=143..147, |x|<=9, z=-16..-14) clearing head/beard
  for (let y = 143; y <= 147; y += 1) {
    for (let x = -9; x <= 8; x += 1) {
      const isBraid = y === 147 || Math.abs(x + 0.5) >= 7.8;
      plot(
        x, y, -15,
        isBraid ? pal.brassArr[y === 147 ? 3 : 2] : pal.navyArr[y <= 144 ? 1 : 3],
        isBraid ? 'brass' : 'fabric',
        'BACK',
        false
      );
      plot(
        x, y, -14,
        isBraid ? pal.brassArr[1] : pal.scarletArr[2],
        isBraid ? 'brass' : 'silk',
        'BACK',
        false
      );
    }
  }

  // Compact angled rear cavalry shoulder yoke (y=140..144, |x|<=13, z=-16..-14)
  for (let x = -13; x <= 12; x += 1) {
    const ax = Math.abs(x + 0.5);
    for (let z = -16; z <= -14; z += 1) {
      const isTrim = yCheck(ax, z);
      for (let y = 140; y <= 144; y += 1) {
        const useGold = (y === 144 && ax >= 10) || isTrim;
        plot(
          x, y, z,
          useGold ? pal.brassArr[y === 144 ? 3 : 2] : pal.navyArr[ax < 6 ? 4 : 3],
          useGold ? 'brass' : 'fabric',
          'BACK',
          false
        );
      }
    }
  }

  // Twin gilded lion-head medallions on rear upper yoke (z=-17)
  for (const cx of [-8, 7]) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const y = 142 + dy;
        const r = Math.hypot(dx, dy);
        if (r > 2.2) continue;
        const bShade = r < 1.0 ? 3 : (r < 1.7 ? 2 : 0);
        plot(cx + dx, y, -17, pal.brassArr[bShade], 'brass', 'BACK', false);
      }
    }
  }

  // Double-looped braided brass aiguillette swag across rear yoke with central drop tassel (z=-17)
  for (let x = -7; x <= 6; x += 1) {
    const u = (x + 0.5) / 7;
    const yLoop1 = Math.round(139 + u * u * 3.0);
    const yLoop2 = Math.round(137 + u * u * 4.5);
    plot(x, yLoop1, -17, pal.brassArr[Math.abs(x) % 2 === 0 ? 3 : 1], 'brass', 'BACK', false);
    plot(x, yLoop2, -17, pal.brassArr[Math.abs(x) % 2 === 0 ? 2 : 0], 'brass', 'BACK', false);
  }
  plot(0, 136, -17, pal.brassArr[3], 'brass', 'BACK', false);
  plot(-1, 135, -17, pal.brassArr[2], 'brass', 'BACK', false);
  plot(0, 135, -17, pal.brassArr[3], 'brass', 'BACK', false);

  // Mid-length hussar cavalry rear cape with twin-point arched cavalier hem (y=76..143, cloth: true, z<=-15)
  for (let y = 76; y <= 143; y += 1) {
    const f = (143 - y) / 67;
    const halfW = 13.0 + f * 14.0;
    const zRear = -15.5 - f * 4.5;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / halfW; // -1..1
      // Arched twin-point silhouette: dips lowest at sides (|nx|~0.85), peaks in center (y=90)
      const hemFloor = 76 + (1 - Math.abs(nx)) * 14 + Math.max(0, Math.abs(nx) - 0.85) * 28;
      if (y < hemFloor) continue;

      // Subtle crisp dorsal pleat and slight swept wind curve
      const dart = Math.cos(nx * Math.PI * 3.0) * (0.4 + f * 1.1);
      const windArch = (nx * nx) * (1.0 + f * 1.6);
      const zOut = Math.min(-15, Math.round(zRear + windArch + dart - 1));
      const zIn = Math.min(-15, zOut + 1);

      const isOuterPiping = Math.abs(Math.abs(x) - halfW) <= 1.6 || y <= hemFloor + 2.0;
      const isDoubleStripe = y >= hemFloor + 4.5 && y <= hemFloor + 6.0;
      const isBackDart = Math.abs(x) <= 1 && y >= 102 && y <= 140;
      const isGold = isOuterPiping || isDoubleStripe || isBackDart;

      const checker = (Math.abs(Math.floor(x / 2)) + Math.abs(Math.floor(y / 3))) % 3;
      const outCol = isGold
        ? pal.brassArr[isOuterPiping ? 3 : 2]
        : pal.navyArr[Math.min(4, Math.max(0, (dart > 0.3 ? 3 : (dart < -0.3 ? 1 : 2)) + (checker === 2 ? 1 : 0)))];

      plot(x, y, zOut, outCol, isGold ? 'brass' : 'fabric', 'BACK', true);
      if (zIn !== zOut) {
        const inCol = isOuterPiping ? pal.brassArr[1] : pal.scarletArr[checker === 0 ? 1 : (checker === 2 ? 3 : 2)];
        plot(x, y, zIn, inCol, isOuterPiping ? 'brass' : 'silk', 'BACK', true);
      }
    }
  }

  return Array.from(gridMap.values());
}

function yCheck(ax, z) {
  return z === -15 && Math.round(ax) % 4 === 0;
}

function buildLodGrid(voxels, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  const idxMap = new Map([['fabric', 1], ['silk', 2], ['brass', 3]]);

  for (const v of voxels) {
    const gx = Math.floor(v.x / s);
    const gy = Math.floor(v.y / s);
    const gz = Math.floor(v.z / s);
    if (gx < x0) x0 = gx; if (gx > x1) x1 = gx;
    if (gy < y0) y0 = gy; if (gy > y1) y1 = gy;
    if (gz < z0) z0 = gz; if (gz > z1) z1 = gz;
  }

  const g = new VoxelCraftGrid(
    Math.max(1, x1 - x0 + 1),
    Math.max(1, y1 - y0 + 1),
    Math.max(1, z1 - z0 + 1),
    { voxelSizeMeters: U * s, materialKeys: CAV_MATS }
  );

  for (const v of voxels) {
    g.set(
      Math.floor(v.x / s) - x0,
      Math.floor(v.y / s) - y0,
      Math.floor(v.z / s) - z0,
      v.color,
      idxMap.get(v.material) || 1
    );
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = cavalryColors(o.dyePalette);
  const voxels = buildHussarVoxels(pal);

  const wearable = {
    id: CAV_ID,
    name: CAV_ID,
    voxelSizeMeters: U,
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
  const g = buildLodGrid(voxels, lodLevel);

  const handle = buildCraftAssetHandle(CAV_ID, g, {
    lodLevel,
    id: CAV_ID,
    entryId: CAV_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: CAV_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? CAV_MATS.length },
    wearable,
    grid: g,
    clothParts: CAV_CLOTH,
    materialKeys: CAV_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
