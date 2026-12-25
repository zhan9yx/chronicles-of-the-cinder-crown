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

  // Myconid-safe nape cradle ceiling (clears fungal_cap in both native_fit and adapted_fit)
  const cavMaxY = (ax) => {
    if (ax <= 5.5) return 138;
    if (ax <= 8.5) return 140;
    if (ax <= 11.0) return 141;
    return 143;
  };

  // Low tailored rear cavalry collar with dipped nape cradle (y=137..143, |x|<=12, z=-16..-14)
  for (let x = -12; x <= 11; x += 1) {
    const ax = Math.abs(x + 0.5);
    const yTop = cavMaxY(ax);
    for (let y = 137; y <= yTop; y += 1) {
      const isBraid = y === yTop || ax >= 10.5;
      plot(
        x, y, -15,
        isBraid ? pal.brassArr[y === yTop ? 3 : 2] : pal.navyArr[y <= 139 ? 1 : 3],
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

  // Compact angled rear cavalry shoulder yoke (y=135..142, |x|<=13, z=-16..-14)
  for (let x = -13; x <= 12; x += 1) {
    const ax = Math.abs(x + 0.5);
    const yTop = Math.min(142, cavMaxY(ax));
    for (let z = -16; z <= -14; z += 1) {
      const isTrim = yCheck(ax, z);
      for (let y = 135; y <= yTop; y += 1) {
        const useGold = (y === yTop && ax >= 9) || isTrim;
        plot(
          x, y, z,
          useGold ? pal.brassArr[y === yTop ? 3 : 2] : pal.navyArr[ax < 6 ? 4 : 3],
          useGold ? 'brass' : 'fabric',
          'BACK',
          false
        );
      }
    }
  }

  // Twin gilded lion-head medallions on rear upper yoke (z=-17, centered at y=137)
  for (const cx of [-8, 7]) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const y = 137 + dy;
        const r = Math.hypot(dx, dy);
        if (r > 2.2) continue;
        if (y > cavMaxY(Math.abs(cx + dx + 0.5))) continue;
        const bShade = r < 1.0 ? 3 : (r < 1.7 ? 2 : 0);
        plot(cx + dx, y, -17, pal.brassArr[bShade], 'brass', 'BACK', false);
      }
    }
  }

  // Double-looped braided brass aiguillette swag across rear yoke with central drop tassel (z=-17)
  for (let x = -7; x <= 6; x += 1) {
    const u = (x + 0.5) / 7;
    const yLoop1 = Math.round(135 + u * u * 2.5);
    const yLoop2 = Math.round(133 + u * u * 4.0);
    plot(x, yLoop1, -17, pal.brassArr[Math.abs(x) % 2 === 0 ? 3 : 1], 'brass', 'BACK', false);
    plot(x, yLoop2, -17, pal.brassArr[Math.abs(x) % 2 === 0 ? 2 : 0], 'brass', 'BACK', false);
  }
  plot(0, 132, -17, pal.brassArr[3], 'brass', 'BACK', false);
  plot(-1, 131, -17, pal.brassArr[2], 'brass', 'BACK', false);
  plot(0, 131, -17, pal.brassArr[3], 'brass', 'BACK', false);

  // Mid-length hussar cavalry rear cape with twin-point arched cavalier hem (y=75..138, cloth: true, z=-21..-15)
  // Compact Z[-21..-14] + smooth rear-convex profile keeps theta-bin chord lengths short on Half-Orc & Dwarves
  for (let y = 75; y <= 138; y += 1) {
    const f = (138 - y) / 63;
    // Stay tapered through spine/pelvis (f<0.65), then sweep into iconic twin-point cavalier wing hem (X[-25..25])
    const halfW = 12.0 + Math.pow(f, 1.85) * 14.0;
    const zRear = -16.5 - f * 3.0;

    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / Math.max(1, halfW); // -1..1
      // Arched twin-point silhouette: dips lowest at sides (|nx|~0.85), peaks in center (y=89)
      const hemFloor = 75 + (1 - Math.abs(nx)) * 14 + Math.max(0, Math.abs(nx) - 0.85) * 24;
      if (y < hemFloor) continue;

      // Smooth rear-convex crown clearance (zero Z-ripple jumps, zero forward side wrap)
      const rearCrown = -(1 - nx * nx) * 1.4;
      const zOut = Math.max(-21, Math.min(-16, Math.round(zRear + rearCrown - 0.5)));
      const zIn = Math.min(-15, zOut + 1);

      // Rich hussar visual pleat shading, braided frogs, and golden double-border embroidery
      const dartShade = Math.cos(nx * Math.PI * 3.0);
      const isOuterPiping = Math.abs(Math.abs(x) - halfW) <= 1.6 || y <= hemFloor + 2.0;
      const isDoubleStripe = y >= hemFloor + 4.5 && y <= hemFloor + 6.0;
      const isBackDart = Math.abs(x) <= 1 && y >= 98 && y <= 135;
      const isHussarFrog = (y % 9 === 0 || y % 9 === 1) && Math.abs(x) <= Math.round(halfW * 0.65) && (Math.abs(x) % 4 <= 1);
      const isGold = isOuterPiping || isDoubleStripe || isBackDart || isHussarFrog;

      const weave = (Math.abs(x) + Math.floor(y / 2)) % 3;
      const outCol = isGold
        ? pal.brassArr[isOuterPiping ? ((x + y) % 2 === 0 ? 3 : 2) : (weave === 0 ? 3 : 1)]
        : pal.navyArr[Math.min(5, Math.max(0, (dartShade > 0.35 ? 3 : (dartShade < -0.35 ? 1 : 2)) + weave))];

      plot(x, y, zOut, outCol, isGold ? 'brass' : 'fabric', 'BACK', true);
      if (zIn !== zOut) {
        const inCol = isOuterPiping
          ? pal.brassArr[1]
          : pal.scarletArr[(Math.abs(x) + y) % 3 === 0 ? 1 : ((Math.abs(x) + y) % 3 === 1 ? 2 : 3)];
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
