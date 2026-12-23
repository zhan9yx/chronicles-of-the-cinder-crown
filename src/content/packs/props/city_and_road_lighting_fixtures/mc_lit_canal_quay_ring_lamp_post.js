/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_canal_quay_ring_lamp_post.js
 * Canal embankment ~2.2m tall limestone bollard pillar with heavy bronze mooring ring
 * on the waterside face, beveled cap, wrought-iron cradle, and warm water-reflecting glazed lantern.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_canal_quay_ring_lamp_post';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

function stoneHash(x, y, z, seed = 67) {
  let h = ((x * 19349663) ^ (y * 83492791) ^ (z * 73856093) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildCanalQuayGrid() {
  const dimX = 36;
  const dimY = 96;
  const dimZ = 40;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [
      'stone',
      'ashlar',
      'forged_metal',
      'iron',
      'brass',
      'glass',
      'emissive_rune',
    ],
  });

  const cx = 18;
  const cz = 18;

  // Grounded limestone embankment plinth with subtle waterline darkening (y=0..9)
  for (let y = 0; y <= 9; y += 1) {
    const half = y <= 2 ? 11 : y <= 6 ? 10 : 9;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > half * 2 - 2) continue;
        const damp = y <= 3 ? 0.78 + y * 0.05 : 0.96;
        const n = (stoneHash(x, y, z, 13) - 0.5) * 0.09;
        const col = shadeColorHex(y <= 5 ? 0x8d908b : 0xb2b0a4, damp + n, 0.01);
        grid.set(x, y, z, col, y <= 5 ? 'stone' : 'ashlar');
      }
    }
  }

  // Dressed chamfered ashlar limestone pillar shaft (y=10..55)
  for (let y = 10; y <= 55; y += 1) {
    const t = (y - 10) / 45;
    const half = t < 0.7 ? 7 : 6;
    const isCourseJoint = y % 9 === 0;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > half * 2 - 2) continue;
        const isEdge = ax === half || az === half;
        const jointShade = isCourseJoint ? 0.84 : 1.0;
        const n = (stoneHash(x, Math.floor(y / 9), z, 29) - 0.5) * 0.08;
        const base = isEdge ? 0xbcb9ac : 0xc6c3b6;
        grid.set(x, y, z, shadeColorHex(base, jointShade + n, 0.02), 'ashlar');
      }
    }
  }

  // Waterside (+Z) forged iron mounting plate & heavy bronze mooring ring (y=24..37)
  const plateZ = cz + 8;
  grid.box(cx - 2, 31, cz + 6, cx + 2, 37, plateZ, 0x383e44, 'forged_metal');
  // Iron staple loop projecting forward to hold the bronze ring
  grid.box(cx - 1, 33, plateZ, cx + 1, 35, plateZ + 2, 0x454b52, 'iron');
  // Heavy hanging bronze mooring ring (continuous torus)
  const ringCy = 29;
  const ringCz = plateZ + 2;
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 4.4;
    const ry = ringCy + Math.sin(a) * 4.4;
    const col = Math.sin(a) > 0 ? 0xbd914b : 0x9c7435;
    grid.ellipsoid(rx, ry, ringCz, 0.95, 0.95, 0.95, col, 'brass');
  }

  // Beveled overhanging limestone drip-cap molding (y=56..61)
  const capTiers = [
    [56, 56, 8],
    [57, 58, 9],
    [59, 60, 8],
    [61, 61, 7],
  ];
  for (const [y0, y1, half] of capTiers) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = cz - half; z <= cz + half; z += 1) {
        for (let x = cx - half; x <= cx + half; x += 1) {
          const ax = Math.abs(x - cx);
          const az = Math.abs(z - cz);
          if (ax + az > half * 2 - 2) continue;
          const n = (stoneHash(x, y, z, 53) - 0.5) * 0.06;
          grid.set(x, y, z, shadeColorHex(0xbab7aa, 0.97 + n, 0.02), 'stone');
        }
      }
    }
  }

  // Wrought-iron 4-corner arched cradle supporting the glazed quay lantern (y=62..69)
  grid.box(cx - 4, 62, cz - 4, cx + 4, 63, cz + 4, 0x333940, 'forged_metal');
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    grid.sculptCapsule(
      { x: cx + sx * 5.2, y: 62, z: cz + sz * 5.2 },
      { x: cx + sx * 3.8, y: 68, z: cz + sz * 3.8 },
      0.85,
      0.75,
      { matKey: 'forged_metal', color: 0x32383f, steps: 12 }
    );
  }
  grid.box(cx - 4, 68, cz - 4, cx + 4, 69, cz + 4, 0xb88f46, 'brass');

  // Warm water-reflecting glazed quay lantern (y=70..81)
  for (let y = 70; y <= 81; y += 1) {
    const t = (y - 70) / 11;
    const half = Math.round(3.6 + t * 1.1);
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax <= 1 && az <= 1 && y >= 72 && y <= 78) {
          const coreCol = y >= 74 && y <= 76 ? 0xffe8a3 : 0xffb349;
          grid.set(x, y, z, coreCol, 'emissive_rune');
        } else if (ax <= half && az <= half) {
          const isCorner = ax >= half - 0 && az >= half - 0;
          const isTopRim = y === 81;
          if (isCorner || isTopRim) {
            grid.set(x, y, z, 0x32383e, 'iron');
          } else {
            grid.set(x, y, z, y >= 73 && y <= 78 ? 0xffd17a : 0xe4b56a, 'glass');
          }
        }
      }
    }
  }

  // Stepped hipped brass storm cap & spherical finial (y=82..89)
  for (let y = 82; y <= 86; y += 1) {
    const r = Math.max(1.2, 6.2 - (y - 82) * 1.2);
    for (let z = cz - 6; z <= cz + 6; z += 1) {
      for (let x = cx - 6; x <= cx + 6; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax <= r && az <= r) {
          const vent = y === 84 && ((x + z) % 2 === 0);
          grid.set(x, y, z, vent ? 0x6e5225 : 0xc69b50, 'brass');
        }
      }
    }
  }
  grid.ellipsoid(cx, 88, cz, 1.4, 1.4, 1.4, 0xd4aa5b, 'brass');

  return { grid, socketVoxel: { x: cx, y: 75.0, z: cz } };
}

function computeStaticSockets() {
  const { grid, socketVoxel } = buildCanalQuayGrid();
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const sx = +(handle.bounds.min.x + (socketVoxel.x + 0.5) * voxelSizeMeters).toFixed(4);
  const sy = +(handle.bounds.min.y + (socketVoxel.y + 0.5) * voxelSizeMeters).toFixed(4);
  const sz = +(handle.bounds.min.z + (socketVoxel.z + 0.5) * voxelSizeMeters).toFixed(4);
  handle.dispose();
  return Object.freeze([
    Object.freeze({
      id: 'canal_quay_lantern_core',
      position: Object.freeze([sx, sy, sz]),
      color: '#ffbe5c',
      intensity: 1.5,
      radius: 7.0,
      flicker: true,
    }),
  ]);
}

export const lightSockets = computeStaticSockets();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid } = buildCanalQuayGrid();
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel,
    aoStrength: ctx.aoStrength ?? 1.0,
    heightGroundShade: ctx.heightGroundShade ?? 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.lightSockets = lightSockets;
  handle.vfxAnchors = vfxAnchors;
  handle.mountMode = mountMode;
  return handle;
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
