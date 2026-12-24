/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_hem_wrapped_linen_sarong.js
 * Hero Wearable v3 Lower Outfit (L2, outer_bottom): Wrapped Linen Sarong.
 * Sun-bleached coastal linen wrap sarong with diagonal front overlap, indigo-terracotta
 * batik hem bands, knotted right-hip sash bow with braided tail, and clean L/R leg split.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SARONG_ID = 'c7_cloth_hem_wrapped_linen_sarong';
const VOXEL_M = 0.01;
const SARONG_MATS = Object.freeze(['fabric', 'silk', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SARONG_ID,
  entryId: SARONG_ID,
  label: 'Wrapped Linen Sarong',
  labelZh: '亚麻缠腰沙龙裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  expectedConnectedComponents: 1,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  occludesBodyRegions: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hexIntToCss(n) {
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0');
}

function buildSarongPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linenBase = normalizeHexNumber(dp.primary, 0xe2d5b8);
  const indigoBase = normalizeHexNumber(dp.secondary, 0x2c4e74);
  const terraBase = normalizeHexNumber(dp.accent, 0xb85432);
  const cordBase = normalizeHexNumber(dp.leather, 0x6b4b32);
  return {
    primary: hexNumberToString(linenBase),
    secondary: hexNumberToString(indigoBase),
    accent: hexNumberToString(terraBase),
    metal: hexNumberToString(0xc8a454),
    leather: hexNumberToString(cordBase),
    linen: [
      scaleLinearHex(linenBase, 0.78),
      scaleLinearHex(linenBase, 0.88),
      linenBase,
      scaleLinearHex(linenBase, 1.08),
    ],
    indigo: [
      scaleLinearHex(indigoBase, 0.76),
      indigoBase,
      scaleLinearHex(indigoBase, 1.18),
    ],
    terra: [
      scaleLinearHex(terraBase, 0.80),
      terraBase,
      scaleLinearHex(terraBase, 1.16),
    ],
    cord: [
      scaleLinearHex(cordBase, 0.76),
      cordBase,
      scaleLinearHex(cordBase, 1.18),
    ],
  };
}

function blockShadeIdx(x, y, z, count) {
  const h = (((x >> 1) * 73856093) ^ ((y >> 1) * 19349663) ^ ((z >> 1) * 83492791)) >>> 0;
  return h % count;
}

function legCenterAndRadii(y, sideSign) {
  if (y >= 45) {
    const t = (y - 45) / 44;
    const cx = sideSign < 0 ? (-11.5 + t * 2.5) : (10.5 - t * 2.5);
    const cz = 1.0 - t * 1.5;
    const rx = 5.4 + t * 3.8;
    const rz = 6.2 + t * 3.6;
    return { cx, cz, rx, rz };
  }
  const t = (y - 12) / 32;
  const cx = sideSign < 0 ? (-12.0 + t * 0.5) : (11.0 - t * 0.5);
  const cz = -3.5 + t * 3.5;
  const rx = 4.6 + Math.sin(t * Math.PI) * 1.6;
  const rz = 4.8 + t * 1.6;
  return { cx, cz, rx, rz };
}

function generateSarongWearable(options = {}) {
  const pal = buildSarongPalette(options);
  const voxelMap = new Map();
  const put = (x, y, z, colorInt, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonicalRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : bone === 'shin.R' ? 'SHIN_R'
      : region;
    const key = `${ix},${iy},${iz}`;
    voxelMap.set(key, {
      x: ix,
      y: iy,
      z: iz,
      color: colorInt & 0xffffff,
      material,
      bone,
      region: canonicalRegion,
    });
  };

  // 1. Pelvis wrapped sash waistband (y = 88..99)
  for (let y = 88; y <= 99; y += 1) {
    const waistCx = -0.5;
    const waistCz = -0.8;
    const rxOut = y >= 94 ? 20.8 : 22.0 + (94 - y) * 0.25;
    const rzOut = y >= 94 ? 12.8 : 13.2 + (94 - y) * 0.65;
    const thickness = 1.8;
    const steps = 180;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const hipFold = sa > 0.1 && ca > 0.1 ? 0.9 : 0.0;
      for (let w = 0; w < 2; w += 1) {
        const px = waistCx + ca * (rxOut + hipFold - w * (thickness * 0.55));
        const pz = waistCz + sa * (rzOut + hipFold - w * (thickness * 0.55));
        const isCordBand = y >= 94 && y <= 96;
        const isIndigoBand = (y >= 90 && y <= 93) || y >= 97;
        let col;
        let mat;
        if (isCordBand) {
          col = pal.cord[blockShadeIdx(px, y, pz, pal.cord.length)];
          mat = 'timber';
        } else if (isIndigoBand) {
          col = pal.indigo[blockShadeIdx(px, y, pz, pal.indigo.length)];
          mat = 'silk';
        } else {
          col = pal.linen[blockShadeIdx(px, y, pz, pal.linen.length)];
          mat = 'fabric';
        }
        put(px, y, pz, col, mat, 'pelvis', 'waist_sash');
      }
    }
  }

  // 2. Knotted hip sash bow & braided hanging tail on right hip (pelvis bone, +X/+Z)
  for (let k = 0; k <= 10; k += 1) {
    const ky = 96 - k;
    const kx = 18.8 + Math.sin(k * 0.55) * 1.4;
    const kz = 8.4 + (k < 4 ? 1.8 : 0.8);
    for (let dx = -1; dx <= 1; dx += 1) {
      const col = k >= 8
        ? pal.terra[blockShadeIdx(kx + dx, ky, kz, pal.terra.length)]
        : pal.cord[blockShadeIdx(kx + dx, ky, kz, pal.cord.length)];
      put(kx + dx, ky, kz, col, k >= 8 ? 'silk' : 'timber', 'pelvis', 'sash_knot');
      put(kx + dx, ky, kz + 1, col, k >= 8 ? 'silk' : 'timber', 'pelvis', 'sash_knot');
    }
  }
  for (const lobe of [-1, 1]) {
    for (let s = 0; s <= 3; s += 1) {
      const bx = 19.2 + lobe * s;
      const by = 95 + (s % 2);
      put(bx, by, 10.0, pal.indigo[blockShadeIdx(bx, by, 10, pal.indigo.length)], 'silk', 'pelvis', 'sash_bow');
      put(bx, by, 11.0, pal.terra[blockShadeIdx(bx, by, 11, pal.terra.length)], 'silk', 'pelvis', 'sash_bow');
    }
  }

  // 3. Split left/right wrapped linen sarong panels (y = 34..87)
  // Joined cleanly to pelvis waistband at y=88, split down lateral sides & midline for free stride
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const thighBone = isLeft ? 'thigh.L' : 'thigh.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';
    for (let y = 34; y <= 87; y += 1) {
      const drop = (87 - y) / 53;
      const { cx, cz, rx, rz } = legCenterAndRadii(y, side);
      const flareX = rx + 3.6 + drop * 1.6;
      const flareZ = rz + 4.0 + drop * 1.6;
      const bone = y >= 45 ? thighBone : shinBone;
      const steps = 110;
      for (let i = 0; i < steps; i += 1) {
        const ang = (i / steps) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        // Subtle lower-hem coastal stride slit on outer side below y=40
        const onOuter = side < 0 ? ca < -0.82 : ca > 0.82;
        if (y <= 40 && onOuter && Math.abs(sa) < 0.20) continue;
        const ripple = Math.sin(ang * 5 + drop * 2.2) * (0.35 + drop * 0.45);
        for (let w = 0; w < 2; w += 1) {
          const px = Math.round(cx + ca * (flareX + ripple - w * 0.9));
          const pz = Math.round(cz + sa * (flareZ + ripple - w * 0.9));
          // Strict L/R bone boundary so thighs never collide on stride
          if (isLeft && px > -1) continue;
          if (!isLeft && px < 0) continue;
          if (y <= 68 && Math.abs(px + 0.5) < 1.2) continue;
          if (y >= 84 && pz >= 6 && pz <= 10 && Math.abs(px + 0.5) <= 2.0) continue;

          const diagWrap = sa > 0.35 && Math.abs((px + 0.5) - (y - 60) * 0.28) <= 2.2;
          const isBottomTerra = y <= 37 || (y >= 44 && y <= 46);
          const isBatikBand = y >= 38 && y <= 43;
          let col;
          let mat;
          if (isBottomTerra) {
            col = pal.terra[blockShadeIdx(px, y, pz, pal.terra.length)];
            mat = 'silk';
          } else if (isBatikBand) {
            const motif = ((px >> 1) + (y >> 1)) % 3 === 0;
            col = motif
              ? pal.terra[blockShadeIdx(px, y, pz, pal.terra.length)]
              : pal.indigo[blockShadeIdx(px, y, pz, pal.indigo.length)];
            mat = 'silk';
          } else if (diagWrap) {
            col = pal.indigo[blockShadeIdx(px, y, pz, pal.indigo.length)];
            mat = 'silk';
          } else {
            const shadeIdx = blockShadeIdx(px, y, pz, pal.linen.length);
            col = sa < -0.35 ? pal.linen[Math.max(0, shadeIdx - 1)] : pal.linen[shadeIdx];
            mat = 'fabric';
          }
          put(px, y, pz, col, mat, bone, 'sarong_panel');
        }
      }
    }
  }

  // Group voxels by bone
  const byBone = new Map();
  for (const v of voxelMap.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  const wearable = {
    id: SARONG_ID,
    name: 'Wrapped Linen Sarong',
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
  return { wearable, pal, voxels: [...voxelMap.values()] };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = generateSarongWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const sx = Math.max(4, maxX - minX + 3);
  const sy = Math.max(4, maxY - minY + 3);
  const sz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M, materialKeys: SARONG_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = Math.max(1, SARONG_MATS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx);
  }

  const handle = buildCraftAssetHandle(SARONG_ID, grid, {
    lodLevel,
    id: SARONG_ID,
    entryId: SARONG_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SARONG_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
