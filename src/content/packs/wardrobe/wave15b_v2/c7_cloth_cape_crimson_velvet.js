/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cape_crimson_velvet.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Crimson Velvet Half-Cape.
 * Asymmetric duelist velvet half-cape swept heavily over the left shoulder with
 * Medici standing collar, left-shoulder puff medallion, catenary brass chain,
 * and diagonal bullion-fringed rear drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPE_ID = 'c7_cloth_cape_crimson_velvet';
const CELL = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'brass', 'fabric']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const VELVET_CLOTH = Object.freeze([
  Object.freeze({
    id: 'crimson_velvet_halfcape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L']),
    anchorOffset: Object.freeze([-0.03, 0.02, -0.14]),
    widthM: 0.44,
    heightM: 0.84,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.018,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.62,
    damping: 0.22,
    windDrag: 0.44,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAPE_ID,
  entryId: CAPE_ID,
  label: 'Crimson Velvet Cape',
  labelZh: '猩红天鹅绒披肩斗篷',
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
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: VELVET_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgb(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

function buildVelvetPalette(dp) {
  const crimson = normalizeHexNumber(dp?.primary, 0x8e1f2b);
  const maroon = normalizeHexNumber(dp?.accent, 0x52101a);
  const brass = normalizeHexNumber(dp?.secondary ?? dp?.metal, 0xd4ad52);
  const silkRamp = [
    scaleLinearHex(maroon, 0.72),
    maroon,
    mixRgb(maroon, crimson, 0.5),
    crimson,
    scaleLinearHex(crimson, 1.18),
    scaleLinearHex(crimson, 1.38),
  ];
  const brassRamp = [
    scaleLinearHex(brass, 0.68),
    scaleLinearHex(brass, 0.86),
    brass,
    scaleLinearHex(brass, 1.18),
  ];
  const liningRamp = [
    0x331218,
    0x451820,
    0x5a2029,
    0x702834,
  ];
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(maroon),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    silkRamp,
    brassRamp,
    liningRamp,
  };
}

function generateCrimsonVelvetVoxels(pal) {
  const voxMap = new Map();
  const put = (x, y, z, color, material, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const entry = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region,
    };
    if (cloth) entry.cloth = true;
    voxMap.set(`${ix},${iy},${iz}`, entry);
  };

  // Lowered Medici standing collar strictly behind neck (y=146..151, open forward for head clearance)
  for (let y = 146; y <= 151; y += 1) {
    const flare = (y - 146) * 0.25;
    const rx = 10.6 + flare;
    const rz = 6.6 + flare * 0.5;
    for (let deg = 200; deg <= 340; deg += 5) {
      const th = (deg * Math.PI) / 180;
      const dx = Math.cos(th) * rx;
      const dz = Math.sin(th) * rz - 5.8;
      if (dz > -4) continue;
      const maxH = 151 - Math.max(0, (dz + 6.5) * 0.5);
      if (y > maxH) continue;
      for (let t = 0; t < 2; t += 1) {
        const sx = Math.round(dx + Math.cos(th) * t * 0.8);
        const sz = Math.round(dz + Math.sin(th) * t * 0.8);
        const isTrim = y >= Math.floor(maxH) - 1 || deg <= 208 || deg >= 332;
        const cIdx = isTrim
          ? (y === Math.floor(maxH) ? 3 : 2)
          : (t === 1 ? 4 : 2 + ((Math.abs(sx) + y) % 2));
        put(
          sx, y, sz,
          isTrim ? pal.brassRamp[cIdx] : pal.silkRamp[cIdx],
          isTrim ? 'brass' : 'silk',
          'BACK',
          false
        );
      }
    }
  }

  // Narrow rigid shoulder yoke & rear anchor shelf (y=144..147) clear of upperArm.L/R
  for (let x = -15; x <= 14; x += 1) {
    const absX = Math.abs(x + 0.5);
    const zBackMin = x < 0 ? -16 : -15;
    const zBackMax = absX < 12 ? -10 : -8;
    for (let z = zBackMin; z <= zBackMax; z += 1) {
      const archY = Math.round(146.2 - (absX / 15) ** 2 * 1.4);
      for (let y = Math.max(144, archY - 1); y <= archY; y += 1) {
        const isPipe = y === archY && z === zBackMax;
        const sIdx = Math.min(5, Math.max(0, 3 + (x < -8 ? 1 : 0) + (y === archY ? 1 : -1)));
        put(
          x, y, z,
          isPipe ? pal.brassRamp[2] : pal.silkRamp[sIdx],
          isPipe ? 'brass' : 'silk',
          'BACK',
          false
        );
      }
    }
    // Slim over-shoulder forward straps bridging back mantle to front clasps
    if ((x >= -13 && x <= -11) || (x >= 10 && x <= 12)) {
      const zFrontMax = 10;
      for (let z = -8; z <= zFrontMax; z += 1) {
        const py = z >= 8 ? 144 : 145;
        const isEdge = x === -11 || x === 10 || x === -13 || x === 12;
        put(
          x, py, z,
          isEdge ? pal.brassRamp[2] : pal.silkRamp[x < 0 ? 4 : 3],
          isEdge ? 'brass' : 'silk',
          'CHEST',
          false
        );
      }
    }
  }

  // Compact left-shoulder velvet puff medallion + brass brooch (x=-13..-10, y=143..146, z=7..10)
  for (let x = -13; x <= -10; x += 1) {
    for (let y = 143; y <= 146; y += 1) {
      for (let z = 7; z <= 10; z += 1) {
        if (y < 144 && z < 9) continue;
        const d = Math.hypot((x + 11.5) / 2.2, (y - 144.5) / 2.0, (z - 8.8) / 2.0);
        if (d > 1.0) continue;
        const isBrooch = z >= 9 && Math.hypot(x + 11.5, y - 144.5) <= 1.5;
        const col = isBrooch ? pal.brassRamp[z === 10 ? 3 : 2] : pal.silkRamp[d < 0.55 ? 5 : 3];
        put(x, y, z, col, isBrooch ? 'brass' : 'silk', 'CHEST', false);
      }
    }
  }

  // Compact right-shoulder brass rosette clasp (x=10..13, y=143..146, z=8..10)
  for (let x = 10; x <= 13; x += 1) {
    for (let y = 143; y <= 146; y += 1) {
      for (let z = 8; z <= 10; z += 1) {
        if (y < 144 && z < 9) continue;
        const d = Math.hypot((x - 11.5) / 2.0, (y - 144.5) / 1.8, (z - 9.2) / 1.4);
        if (d > 1.0) continue;
        const isCenter = Math.hypot(x - 11.5, y - 144.5) <= 0.9 && z === 10;
        put(x, y, z, pal.brassRamp[isCenter ? 3 : (d < 0.65 ? 2 : 1)], 'brass', 'CHEST', false);
      }
    }
  }

  // Flush front catenary braided brass chain across upper chest (z=10, y=136..144)
  for (let x = -11; x <= 11; x += 1) {
    const nx = x / 11;
    const cy = Math.round(137 + nx * nx * 7.0);
    const cz = 10;
    const linkShade = Math.abs(x) % 2 === 0 ? 3 : 1;
    put(x, cy, cz, pal.brassRamp[linkShade], 'brass', 'CHEST', false);
    if (Math.abs(x) <= 1) {
      put(x, cy - 1, cz, pal.brassRamp[2], 'brass', 'CHEST', false);
      if (x === 0) put(0, cy - 2, cz, pal.brassRamp[3], 'brass', 'CHEST', false);
    }
  }

  // Rear asymmetric flowing duelist velvet drape (cloth: true, strictly z <= -15)
  // Sweeps long on left (-X down to y=62) and rises sharply on right (+X up to y=108)
  for (let y = 62; y <= 145; y += 1) {
    const tDown = (145 - y) / 83;
    // Asymmetric x bounds: expands more on the left side
    const xLeft = Math.round(-16 - tDown * 11);
    const xRight = Math.round(15 - tDown * 3 + Math.sin(tDown * Math.PI) * 3);
    const zBase = -15.5 - tDown * 6.5;

    for (let x = xLeft; x <= xRight; x += 1) {
      const nx = (x - xLeft) / Math.max(1, xRight - xLeft); // 0 (left) .. 1 (right)
      // Diagonal sweeping hem cut
      const hemY = 62 + Math.pow(nx, 1.15) * 46 + Math.sin(nx * Math.PI * 5) * 1.4;
      if (y < hemY) continue;

      // Sculpted vertical velvet folds deepening near bottom
      const foldWave = Math.sin(nx * Math.PI * 6.5 + tDown * 1.4);
      const foldDepth = foldWave * (0.4 + tDown * 1.8);
      const curveZ = zBase - Math.sin(nx * Math.PI) * (1.2 + tDown * 2.0) + foldDepth;

      const isOuterSide = x <= xLeft + 1 || x >= xRight - 1;
      const isHemFringe = y <= hemY + 3.2;
      const isHemBead = y <= hemY + 1.0 && (Math.abs(x) % 2 === 0);
      if (y < hemY + 1.0 && !isHemBead) continue; // notched bullion fringe

      const isBorder = isOuterSide || isHemFringe;
      const mat = isBorder ? 'brass' : 'silk';

      // Two-layer thickness: outer velvet face + inner fabric lining face
      const zOuter = Math.min(-14, Math.round(curveZ - 1));
      const zInner = Math.min(-14, zOuter + 1);

      // Quantized 2-3cm block shading for crisp readable voxel craft
      const bX = Math.floor(x / 2);
      const bY = Math.floor(y / 3);
      const blockVar = ((bX * 3 + bY * 5) & 3);

      let outerCol;
      if (isBorder) {
        outerCol = pal.brassRamp[y <= hemY + 1.6 ? 3 : (blockVar >= 2 ? 2 : 1)];
      } else {
        const foldLevel = foldWave > 0.35 ? 4 : (foldWave < -0.35 ? 1 : 3);
        const cIdx = Math.min(5, Math.max(0, foldLevel + (blockVar === 3 ? 1 : (blockVar === 0 ? -1 : 0))));
        outerCol = pal.silkRamp[cIdx];
      }
      put(x, y, zOuter, outerCol, mat, 'BACK', true);

      if (zInner !== zOuter) {
        const lIdx = Math.min(3, Math.max(0, (foldWave > 0 ? 2 : 1) + (blockVar & 1)));
        put(
          x, y, zInner,
          isBorder ? pal.brassRamp[1] : pal.liningRamp[lIdx],
          isBorder ? 'brass' : 'fabric',
          'BACK',
          true
        );
      }
    }
  }

  return Array.from(voxMap.values());
}

function buildGridFromVoxels(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const matIndex = new Map();
  MATS.forEach((m, i) => matIndex.set(m, i + 1));

  for (const v of voxels) {
    const sx = Math.floor(v.x / step);
    const sy = Math.floor(v.y / step);
    const sz = Math.floor(v.z / step);
    if (sx < minX) minX = sx;
    if (sy < minY) minY = sy;
    if (sz < minZ) minZ = sz;
    if (sx > maxX) maxX = sx;
    if (sy > maxY) maxY = sy;
    if (sz > maxZ) maxZ = sz;
  }

  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  const d = Math.max(1, maxZ - minZ + 1);
  const grid = new VoxelCraftGrid(w, h, d, {
    voxelSizeMeters: CELL * step,
    materialKeys: MATS,
  });

  for (const v of voxels) {
    const gx = Math.floor(v.x / step) - minX;
    const gy = Math.floor(v.y / step) - minY;
    const gz = Math.floor(v.z / step) - minZ;
    grid.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildVelvetPalette(o.dyePalette);
  const voxels = generateCrimsonVelvetVoxels(pal);

  const wearable = {
    id: CAPE_ID,
    name: CAPE_ID,
    voxelSizeMeters: CELL,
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
  const g = buildGridFromVoxels(voxels, lodLevel);

  const handle = buildCraftAssetHandle(CAPE_ID, g, {
    lodLevel,
    id: CAPE_ID,
    entryId: CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: VELVET_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  const dyeOut = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: g,
    clothParts: VELVET_CLOTH,
    materialKeys: MATS,
    dyePalette: dyeOut,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
