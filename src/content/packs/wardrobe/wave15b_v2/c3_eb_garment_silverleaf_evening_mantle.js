/**
 * @file src/content/packs/wardrobe/wave15b_v2/c3_eb_garment_silverleaf_evening_mantle.js
 * Hero Wearable v3 Cape (L4): Silverleaf Evening Mantle.
 * Moon-emerald gossamer mantle with high crescent stand collar, scalloped petal
 * shoulder capelet, emissive moonleaf clasp and veins, and diamond leaf-tip train.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MANTLE_ID = 'c3_eb_garment_silverleaf_evening_mantle';
const RES = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'forged_metal', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_SPEC = Object.freeze([
  Object.freeze({
    id: 'silverleaf_evening_train',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.085]),
    widthM: 0.46,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.012,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.54,
    damping: 0.18,
    windDrag: 0.52,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Silverleaf Evening Mantle',
  labelZh: '翠环银叶织月披肩长披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: RES,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_SPEC,
  sourceRefPath: 'src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixShade(hex, mult) {
  return scaleLinearHex(hex, mult) & 0xffffff;
}

function buildSilverleafPalette(dp) {
  const src = dp && typeof dp === 'object' ? dp : {};
  const emerald = normalizeHexNumber(src.primary, 0x1e5c45) & 0xffffff;
  const mist = normalizeHexNumber(src.secondary, 0x4ca181) & 0xffffff;
  const silver = normalizeHexNumber(src.metal ?? src.accent, 0xd4e2e8) & 0xffffff;
  const moon = normalizeHexNumber(src.accent, 0x9ef0d8) & 0xffffff;

  const shades = {
    emBase: emerald,
    emMid: mixShade(emerald, 1.18),
    emDark: mixShade(emerald, 0.72),
    emDeep: mixShade(emerald, 0.54),
    mistBase: mist,
    mistLit: mixShade(mist, 1.16),
    mistShade: mixShade(mist, 0.78),
    silBase: silver,
    silBright: mixShade(silver, 1.12),
    silShade: mixShade(silver, 0.78),
    moonBase: moon,
    moonBright: mixShade(moon, 1.15),
    moonSoft: mixShade(moon, 0.8),
  };

  const dyePalette = {
    primary: hexNumberToString(emerald),
    secondary: hexNumberToString(mist),
    accent: hexNumberToString(moon),
    metal: hexNumberToString(silver),
  };
  return { shades, dyePalette };
}

function sculptSilverleafVoxels(shades) {
  const store = new Map();
  const put = (x, y, z, color, material, bone, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const entry = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (cloth) entry.cloth = true;
    store.set(`${ix},${iy},${iz}`, entry);
  };

  const pickBand = (x, y, a, b, c) => {
    const k = ((Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13) & 3);
    return k === 0 ? a : (k === 1 ? b : c);
  };

  // 1. High crescent stand-collar curving behind nape (y=147..157)
  for (let y = 147; y <= 157; y += 1) {
    const lift = (y - 147) / 10;
    const rx = 8.4 + lift * 2.8;
    const rz = 8.6 + lift * 1.9;
    const arcSteps = 44;
    for (let i = 0; i <= arcSteps; i += 1) {
      const ang = Math.PI * 1.04 + (i / arcSteps) * Math.PI * 0.92;
      const isTopRim = y === 157;
      const col = isTopRim
        ? (Math.abs(i - arcSteps / 2) < 3 ? shades.moonBright : shades.silBright)
        : pickBand(i, y, shades.emBase, shades.emMid, shades.emDark);
      const mat = isTopRim
        ? (Math.abs(i - arcSteps / 2) < 3 ? 'emissive_rune' : 'forged_metal')
        : 'silk';
      for (let t = 0; t <= 1; t += 1) {
        const vx = Math.cos(ang) * (rx + t);
        const vz = -2 + Math.sin(ang) * (rz + t) - (t === 1 ? 0.5 : 0);
        if (Math.round(vz) <= -8 || Math.abs(Math.round(vx)) >= 10) {
          put(vx, y, vz, col, mat, 'chest', 'BACK', false);
        }
      }
    }
  }

  // 2. Shoulder yoke arches resting cleanly above shoulders (y=145..147)
  for (const side of [-1, 1]) {
    for (let xAbs = 5; xAbs <= 18; xAbs += 1) {
      const x = side * xAbs;
      const droop = xAbs > 14 ? -1 : 0;
      const yTop = 147 + droop;
      for (let z = -14; z <= 9; z += 1) {
        const edgeX = xAbs === 18;
        const innerNeck = (yTop <= 146 && xAbs <= 12 && z >= -8 && z <= 5)
          || (yTop === 147 && xAbs <= 11 && z >= -8 && z <= 5);
        if (innerNeck) continue;
        const isTrim = edgeX || z === 9;
        const col = isTrim
          ? pickBand(x, z, shades.silBase, shades.silBright, shades.silShade)
          : pickBand(x, z, shades.mistBase, shades.mistLit, shades.mistShade);
        const mat = isTrim ? 'forged_metal' : 'fabric';
        const isCloth = z <= -14;
        put(x, yTop, z, col, mat, 'chest', 'BACK', isCloth);
        if (xAbs >= 12 && z >= -14 && z <= -9) {
          put(x, yTop - 1, z, shades.emDark, 'silk', 'chest', 'BACK', z <= -14);
        }
      }
    }
  }

  // 3. Front V-drape leaf clasp over sternum (y=135..146, z=11..12)
  for (let y = 135; y <= 146; y += 1) {
    const f = (y - 135) / 11;
    const halfW = 1.5 + f * 5.2;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      if (y === 146 && Math.abs(x) < 4) continue;
      const onBorder = Math.abs(Math.abs(x) - halfW) <= 1.1 || y <= 136;
      const isGem = y >= 139 && y <= 142 && Math.abs(x) <= 1;
      const col = isGem
        ? (y === 140 ? shades.moonBright : shades.moonBase)
        : (onBorder ? shades.silBase : shades.mistShade);
      const mat = isGem ? 'emissive_rune' : (onBorder ? 'forged_metal' : 'silk');
      const zFront = y >= 144 ? 10 : 11;
      put(x, y, zFront, col, mat, 'chest', 'CHEST', false);
      if (isGem) {
        put(x, y, zFront + 1, shades.moonBright, 'emissive_rune', 'chest', 'CHEST', false);
      }
    }
  }
  // Connect clasp edges cleanly up into the shoulder yoke (z=9..11 at y=145..146)
  for (const side of [-1, 1]) {
    for (let xAbs = 5; xAbs <= 8; xAbs += 1) {
      put(side * xAbs, 146, 9, shades.silBase, 'forged_metal', 'chest', 'CHEST', false);
      put(side * xAbs, 146, 10, shades.silBase, 'forged_metal', 'chest', 'CHEST', false);
    }
  }

  // 4. Scalloped leaf-petal shoulder capelet draping over upper back (y=132..146, z<=-12)
  for (let y = 132; y <= 146; y += 1) {
    const f = (146 - y) / 14;
    const halfSpan = 12 + f * 10;
    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const nx = x / Math.max(1, halfSpan);
      const petal = Math.round(Math.abs(Math.sin(nx * Math.PI * 3)) * 2);
      if (y === 132 && petal < 1) continue;
      const zBase = -14 - Math.round((1 - nx * nx) * 2.2) - (y <= 135 ? 1 : 0);
      const isEdge = Math.abs(Math.abs(x) - halfSpan) <= 1.2 || y <= 133;
      const col = isEdge
        ? pickBand(x, y, shades.silBase, shades.silBright, shades.silShade)
        : pickBand(x, y, shades.mistBase, shades.mistLit, shades.mistShade);
      const mat = isEdge ? 'forged_metal' : 'fabric';
      put(x, y, zBase, col, mat, 'chest', 'BACK', true);
      if (y >= 141) {
        put(x, y, zBase + 1, shades.emDeep, 'silk', 'chest', 'BACK', zBase + 1 <= -14);
      }
    }
  }

  // 5. Flowing evening train tapering to a dramatic diamond leaf-tip (y=46..140, z<=-14)
  for (let y = 46; y <= 140; y += 1) {
    const drop = (140 - y) / 94;
    let halfSpan;
    if (y >= 74) {
      halfSpan = 15.0 + Math.sin(((140 - y) / 66) * Math.PI * 0.72) * 8.0;
    } else {
      halfSpan = 1.6 + ((y - 46) / 28) * 19.6;
    }
    const zBack = -14.2 - drop * 11.2;

    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const nx = x / Math.max(1, halfSpan);
      const curveZ = zBack + nx * nx * (2.6 - drop * 0.8);
      const pleat = Math.sin(nx * Math.PI * 4) * (0.4 + drop * 0.9);
      const pz = Math.min(-14, Math.round(curveZ + pleat));

      const absX = Math.abs(x);
      const isRim = absX >= halfSpan - 1.5 || y <= 49;
      const isCenterVein = absX === 0 && y > 50 && y < 138;
      const branchCoord = (138 - y) - absX * 1.15;
      const isSideVein = y > 58 && y < 132 && absX >= 2 && absX <= halfSpan - 3
        && Math.abs(((branchCoord % 16) + 16) % 16 - 8) < 0.7;

      let col = pickBand(x, y, shades.emBase, shades.emMid, shades.emDark);
      let mat = 'silk';
      if (isRim) {
        col = pickBand(x, y, shades.silBase, shades.silBright, shades.silShade);
        mat = 'forged_metal';
      } else if (isCenterVein || isSideVein) {
        col = isCenterVein ? shades.moonBright : shades.moonSoft;
        mat = 'emissive_rune';
      } else if (drop > 0.6 && ((Math.floor(x / 2) + Math.floor(y / 2)) & 1) === 0) {
        col = shades.emDeep;
      }

      put(x, y, pz, col, mat, 'chest', 'BACK', true);
      if (y >= 110 || absX <= 2 || isRim) {
        const pzIn = Math.min(-14, pz + 1);
        if (pzIn !== pz) {
          put(x, y, pzIn, isRim ? shades.silShade : shades.emDeep, isRim ? 'forged_metal' : 'silk', 'chest', 'BACK', true);
        }
      }
    }
  }

  return Array.from(store.values());
}

function voxelsToCraftGrid(voxels, lodLevel) {
  const matIndex = new Map();
  MAT_KEYS.forEach((k, i) => matIndex.set(k, i + 1));

  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const sx = Math.floor(v.x / step);
    const sy = Math.floor(v.y / step);
    const sz = Math.floor(v.z / step);
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
    if (sz < minZ) minZ = sz;
    if (sz > maxZ) maxZ = sz;
  }
  const w = (maxX - minX) + 3;
  const h = (maxY - minY) + 3;
  const d = (maxZ - minZ) + 3;
  const grid = new VoxelCraftGrid(w, h, d, {
    voxelSizeMeters: RES * step,
    materialKeys: MAT_KEYS,
  });
  for (const v of voxels) {
    const gx = Math.floor(v.x / step) - minX + 1;
    const gy = Math.floor(v.y / step) - minY + 1;
    const gz = Math.floor(v.z / step) - minZ + 1;
    grid.set(gx, gy, gz, v.color, matIndex.get(v.material) ?? 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { shades, dyePalette } = buildSilverleafPalette(opts.dyePalette);
  const allVoxels = sculptSilverleafVoxels(shades);

  const wearable = {
    id: MANTLE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: RES,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [
      {
        bone: 'chest',
        voxels: allVoxels,
      },
    ],
    clothPanel: {
      pinnedEdge: 'top',
      minClearanceM: 0.025,
    },
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(MANTLE_ID, grid, {
    lodLevel,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: CLOTH_SPEC,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
