/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_greyharbor_admiral_tricorn.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Greyharbor Admiral Tricorn.
 * Wide three-cornered upturned naval admiral hat in deep navy fabric with
 * bold brass edge braiding and a pleated sapphire silk cockade rosette.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TRICORN_ID = 'c2_ward_hat_greyharbor_admiral_tricorn';
const SIZE_M = 0.01;
const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'silk']);
const MATERIAL_MAP = Object.freeze({ fabric: 1, brass: 2, silk: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TRICORN_ID,
  entryId: TRICORN_ID,
  label: 'Greyharbor Admiral Tricorn',
  labelZh: '灰港上将金边三角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SIZE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_greyharbor_admiral_tricorn.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function adjustLuma(hex, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function knitHash(x, y, z) {
  const v = ((x * 73) ^ (y * 151) ^ (z * 283)) & 0xff;
  return v / 255;
}

function resolveAdmiralPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1a2c47);
  const brass = normalizeHexNumber(s.metal, 0xe5b84b);
  const cockade = normalizeHexNumber(s.accent, 0x2b68c4);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(cockade),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    navy,
    brass,
    cockade,
  };
}

function evalTricornLobe(dx, dz) {
  const dist = Math.hypot(dx, dz);
  // Orient front peak pointing straight toward +Z (ang = 0), rear wings at +/- 120 deg
  const ang = Math.atan2(dx, dz);
  const rOuter = 17.6 + Math.cos(ang * 3) * 4.4;
  return { dist, ang, rOuter };
}

function buildTricornVoxels(pal) {
  const voxelsByKey = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const setVox = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelsByKey.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // 1. Hollow rounded naval crown bowl (y=174..188)
  for (let y = 174; y <= 188; y += 1) {
    const f = (y - 174) / 14;
    const rxOut = 13.9 - f * 1.9;
    const rzOut = 15.3 - f * 2.1;
    const isRoof = y >= 186;
    const rxIn = isRoof ? 0 : rxOut - 1.7;
    const rzIn = isRoof ? 0 : rzOut - 1.7;

    for (let x = -16; x <= 15; x += 1) {
      for (let z = -18; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        if (!isRoof && (dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;
        const n = knitHash(x, y, z);
        const isBand = y === 177 || y === 178;
        const col = isBand
          ? adjustLuma(pal.brass, 0.90 + n * 0.18)
          : adjustLuma(pal.navy, 0.86 + n * 0.28 + f * 0.08);
        setVox(x, y, z, col, isBand ? 'brass' : 'fabric');
      }
    }
  }

  // 2. Three-cornered upturned brim wings with gilded brass edge braiding
  for (let z = -23; z <= 23; z += 1) {
    for (let x = -22; x <= 21; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const { dist, ang, rOuter } = evalTricornLobe(dx, dz);
      if (dist > rOuter || (dx / 12.6) ** 2 + (dz / 14.2) ** 2 < 1.0) continue;

      const edgeProximity = (dist - (rOuter - 2.6)) / 2.6;
      const isUpturnedWall = edgeProximity >= 0;
      const lobeFactor = Math.max(0, 0.5 + 0.5 * Math.cos(ang * 3));
      const yBase = 175;
      const yRim = isUpturnedWall
        ? Math.round(181 + (1 - lobeFactor) * 5.0 + edgeProximity * 1.5)
        : 176;

      for (let y = yBase; y <= yRim; y += 1) {
        const n = knitHash(x, y, z);
        const isTopBraid = isUpturnedWall && y >= yRim - 1;
        const isUnderLip = y === yBase && dist > rOuter - 1.5;
        const isCornerPin = y === 182 && lobeFactor > 0.94 && dist > rOuter - 2.0;

        let col;
        let mat = 'fabric';
        if (isTopBraid || isUnderLip || isCornerPin) {
          mat = 'brass';
          col = adjustLuma(pal.brass, 0.88 + n * 0.26);
        } else {
          col = adjustLuma(pal.navy, 0.80 + n * 0.26 + (y - yBase) * 0.02);
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // 3. Pleated sapphire silk cockade rosette + brass admiral button on front-right upturn
  const cockX = cx + 10.0;
  const cockY = 181;
  const cockZ = cz + 9.0;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dt = -3; dt <= 3; dt += 1) {
      const r = Math.hypot(dt, dy);
      if (r > 3.2) continue;
      // Tangent plane oriented outward along the front-right brim face
      const px = Math.round(cockX + dt * 0.72 + 1.4);
      const py = Math.round(cockY + dy);
      const pz = Math.round(cockZ - dt * 0.68 + 1.4);
      const n = knitHash(px, py, pz);
      if (r <= 1.2) {
        setVox(px, py, pz, adjustLuma(pal.brass, 0.98 + n * 0.16), 'brass');
      } else {
        const pleat = 0.88 + 0.18 * Math.cos(Math.atan2(dy, dt) * 8);
        setVox(px, py, pz, adjustLuma(pal.cockade, pleat * (0.94 + n * 0.16)), 'silk');
      }
    }
  }
  // Short brass anchor-ribbon tail under the cockade anchoring it firmly to the brim
  for (let dy = -5; dy <= -2; dy += 1) {
    setVox(Math.round(cockX + 1.0), cockY + dy, Math.round(cockZ + 1.2), adjustLuma(pal.brass, 0.94), 'brass');
    setVox(Math.round(cockX + 0.5), cockY + dy, Math.round(cockZ + 0.8), adjustLuma(pal.cockade, 0.96), 'silk');
  }

  return Array.from(voxelsByKey.values());
}

function buildCompactGrid(voxels, coarse) {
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

  const k = coarse ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / k) + 2),
    Math.max(1, Math.ceil((maxY - minY + 1) / k) + 2),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / k) + 2),
    { voxelSizeMeters: SIZE_M * k, materialKeys: MATERIAL_KEYS },
  );
  const hit = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / k) + 1;
    const gy = Math.floor((v.y - minY) / k) + 1;
    const gz = Math.floor((v.z - minZ) / k) + 1;
    const key = `${gx},${gy},${gz}`;
    if (coarse && hit.has(key)) continue;
    hit.add(key);
    g.set(gx, gy, gz, v.color, MATERIAL_MAP[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveAdmiralPalette(o);
  const voxels = buildTricornVoxels(pal);
  const wearable = {
    id: TRICORN_ID,
    name: TRICORN_ID,
    voxelSizeMeters: SIZE_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildCompactGrid(voxels, lod >= 1);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: SIZE_M };
  const handle = buildCraftAssetHandle(TRICORN_ID, grid, {
    lodLevel: lod,
    id: TRICORN_ID,
    entryId: TRICORN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    materialId: 'fabric',
    hairCoexistence: 'hair.under_hat',
    garmentMeta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
