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

  // Upright tailored mandarin military collar (y=149..156)
  for (let y = 149; y <= 156; y += 1) {
    for (let deg = 135; deg <= 405; deg += 6) {
      const ang = (deg * Math.PI) / 180;
      const dx = Math.cos(ang) * 10.6;
      const dz = Math.sin(ang) * 6.4 - 3.6;
      if (dz > 1.8 && Math.abs(dx) < 6.0) continue;
      const isBraid = y === 156 || y === 155 || deg <= 145 || deg >= 395;
      plot(
        dx, y, dz,
        isBraid ? pal.brassArr[y === 156 ? 3 : 2] : pal.navyArr[y <= 151 ? 1 : 3],
        isBraid ? 'brass' : 'fabric',
        'BACK',
        false
      );
      plot(
        dx, y, dz - 1,
        isBraid ? pal.brassArr[1] : pal.scarletArr[2],
        isBraid ? 'brass' : 'silk',
        'BACK',
        false
      );
    }
  }

  // Crisp angled cavalry shoulder yoke bridging back mantle to twin front lion-head clasps
  for (let x = -18; x <= 17; x += 1) {
    const ax = Math.abs(x + 0.5);
    const zBackLimit = ax <= 13 ? -9 : -6;
    for (let z = -15; z <= zBackLimit; z += 1) {
      const isTrim = yCheck(ax, z);
      const yMin = z <= -10 ? 145 : 147;
      for (let y = yMin; y <= 148; y += 1) {
        const useGold = (y === 148 && (ax >= 14 || z === zBackLimit)) || isTrim;
        plot(
          x, y, z,
          useGold ? pal.brassArr[y === 148 ? 3 : 2] : pal.navyArr[ax < 6 ? 4 : 3],
          useGold ? 'brass' : 'fabric',
          'BACK',
          false
        );
      }
    }
    // Tailored over-shoulder straps (stay y>=146 until z>=10 to avoid chest/arm clipping)
    if (ax >= 12 && ax <= 16.5) {
      for (let z = -6; z <= 11; z += 1) {
        const isStripe = Math.abs(ax - 14) <= 0.6;
        plot(x, 146, z, isStripe ? pal.brassArr[3] : pal.navyArr[0], isStripe ? 'brass' : 'fabric', 'CHEST', false);
        plot(x, 147, z, isStripe ? pal.brassArr[2] : pal.navyArr[5], isStripe ? 'brass' : 'fabric', 'CHEST', false);
      }
    }
  }

  // Twin gilded lion-head shoulder clasp medallions (front +Z)
  for (const cx of [-13, 12]) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = -2; dy <= 3; dy += 1) {
        const y = 145 + dy;
        const r = Math.hypot(dx / 2.8, (dy - 0.3) / 2.4);
        if (r > 1.0) continue;
        const z = 11;
        const bShade = r < 0.45 ? 3 : (r < 0.78 ? 2 : 0);
        plot(cx + dx, y, z, pal.brassArr[bShade], 'brass', 'CHEST', false);
        if (r < 0.75) {
          plot(cx + dx, y, z + 1, pal.brassArr[r < 0.4 ? 3 : 2], 'brass', 'CHEST', false);
        }
      }
    }
  }

  // Double-looped braided brass aiguillette chest chain with central drop tassel
  for (let x = -11; x <= 10; x += 1) {
    const u = (x + 0.5) / 11;
    const zChain = Math.round(12 - u * u * 0.8);
    const yLoop1 = Math.round(138 + u * u * 6.5);
    const yLoop2 = Math.round(135 + u * u * 9.5);
    plot(x, yLoop1, zChain, pal.brassArr[Math.abs(x) % 2 === 0 ? 3 : 1], 'brass', 'CHEST', false);
    plot(x, yLoop2, zChain, pal.brassArr[Math.abs(x) % 2 === 0 ? 2 : 0], 'brass', 'CHEST', false);
  }
  plot(0, 134, 12, pal.brassArr[3], 'brass', 'CHEST', false);
  plot(-1, 133, 12, pal.brassArr[2], 'brass', 'CHEST', false);
  plot(0, 133, 12, pal.brassArr[3], 'brass', 'CHEST', false);

  // Mid-length hussar cavalry rear cape with twin-point arched cavalier hem (y=76..145, cloth: true, z<=-14)
  for (let y = 76; y <= 145; y += 1) {
    const f = (145 - y) / 69;
    const halfW = 18.0 + f * 9.5;
    const zRear = -14.2 - f * 4.5;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / halfW; // -1..1
      // Arched twin-point silhouette: dips lowest at sides (|nx|~0.85), peaks in center (y=90)
      const hemFloor = 76 + (1 - Math.abs(nx)) * 14 + Math.max(0, Math.abs(nx) - 0.85) * 28;
      if (y < hemFloor) continue;

      // Subtle crisp dorsal pleat and slight swept wind curve
      const dart = Math.cos(nx * Math.PI * 3.0) * (0.4 + f * 1.1);
      const windArch = (nx * nx) * (1.0 + f * 1.6);
      const zOut = Math.min(-14, Math.round(zRear + windArch + dart - 1));
      const zIn = Math.min(-14, zOut + 1);

      const isOuterPiping = Math.abs(Math.abs(x) - halfW) <= 1.6 || y <= hemFloor + 2.0;
      const isDoubleStripe = y >= hemFloor + 4.5 && y <= hemFloor + 6.0;
      const isBackDart = Math.abs(x) <= 1 && y >= 102 && y <= 142;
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
