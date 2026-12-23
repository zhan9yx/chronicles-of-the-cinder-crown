/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_camp_stake_oil_lantern.js
 * Wilderness camp ~1.6m tall forged-iron shepherd-hook oil lantern with grounded
 * tripod spike foot in a soil/pebble tuft, curved crook, and hanging brass-and-glass oil lantern.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_camp_stake_oil_lantern';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

function soilNoise(x, y, z) {
  let n = ((x * 2654435761) ^ (y * 1597334677) ^ (z * 3812015801)) >>> 0;
  n = Math.imul(n ^ (n >>> 14), 2246822519) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function buildCampStakeGrid() {
  const dimX = 36;
  const dimY = 72;
  const dimZ = 28;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [
      'soil',
      'stone',
      'foliage',
      'iron',
      'forged_metal',
      'brass',
      'glass',
      'emissive_rune',
    ],
  });

  const baseX = 11;
  const baseZ = 14;

  // Grounded irregular soil mound tuft (y=0..3)
  for (let y = 0; y <= 3; y += 1) {
    const rMax = y === 0 ? 7.8 : y === 1 ? 6.4 : y === 2 ? 4.8 : 2.8;
    for (let z = baseZ - 9; z <= baseZ + 9; z += 1) {
      for (let x = baseX - 9; x <= baseX + 9; x += 1) {
        const dx = x - baseX;
        const dz = z - baseZ;
        const d = Math.hypot(dx, dz) + (soilNoise(x, 0, z) - 0.5) * 1.4;
        if (d <= rMax) {
          const isPebble = y <= 1 && soilNoise(x, y, z) > 0.86;
          if (isPebble) {
            grid.set(x, y, z, shadeColorHex(0x7c807e, 0.9 + soilNoise(x, y, z) * 0.16, 0.0), 'stone');
          } else {
            grid.set(x, y, z, shadeColorHex(0x4c3a2a, 0.88 + soilNoise(x, y, z) * 0.2, 0.06), 'soil');
          }
        }
      }
    }
  }

  // Few small wilderness grass tufts rooted directly into the soil mound
  const tufts = [
    [baseX - 4, baseZ - 3, 4],
    [baseX - 5, baseZ + 2, 3],
    [baseX + 3, baseZ + 4, 4],
    [baseX + 4, baseZ - 3, 3],
  ];
  for (const [tx, tz, h] of tufts) {
    for (let y = 1; y <= h; y += 1) {
      const lean = y >= 3 ? 1 : 0;
      const gCol = shadeColorHex(0x4f7836, 0.9 + y * 0.07, 0.08);
      grid.set(tx + (tx < baseX ? -lean : lean), y, tz, gCol, 'foliage');
    }
  }

  // Forged-iron splayed tripod prongs anchored deep into the soil mound
  const prongAngles = [0.25, 2.35, 4.45];
  for (const a of prongAngles) {
    const fx = baseX + Math.cos(a) * 5.6;
    const fz = baseZ + Math.sin(a) * 5.6;
    grid.sculptCapsule(
      { x: fx, y: 1, z: fz },
      { x: baseX, y: 9, z: baseZ },
      0.85,
      0.7,
      { matKey: 'forged_metal', color: 0x34383d, steps: 14 }
    );
  }

  // Vertical hammered iron staff with subtle decorative twist collar
  grid.box(baseX, 0, baseZ, baseX + 1, 9, baseZ + 1, 0x2f3338, 'forged_metal');
  grid.ellipsoid(baseX + 0.5, 10, baseZ + 0.5, 1.4, 1.2, 1.4, 0x454a50, 'iron');
  for (let y = 10; y <= 48; y += 1) {
    grid.set(baseX, y, baseZ, y % 5 === 0 ? 0x4a4f55 : 0x2f3338, 'forged_metal');
    grid.set(baseX + 1, y, baseZ, 0x373b40, 'iron');
  }
  // Small forged iron mid-staff wrap band
  grid.ellipsoid(baseX + 0.5, 30, baseZ + 0.5, 1.15, 0.95, 1.15, 0x484d54, 'iron');

  // Curved shepherd's crook arch sweeping from (baseX, 48) over to (24, 57)
  const crookPts = [
    { x: baseX + 0.5, y: 48, z: baseZ },
    { x: baseX + 0.6, y: 54, z: baseZ },
    { x: baseX + 2.5, y: 59.5, z: baseZ },
    { x: baseX + 7.2, y: 62.5, z: baseZ },
    { x: baseX + 11.4, y: 60.5, z: baseZ },
    { x: baseX + 13.0, y: 56.5, z: baseZ },
    { x: baseX + 12.6, y: 53.5, z: baseZ },
  ];
  for (let i = 0; i < crookPts.length - 1; i += 1) {
    grid.sculptCapsule(crookPts[i], crookPts[i + 1], 0.85, 0.78, {
      matKey: 'forged_metal',
      color: 0x32373d,
      steps: 14,
    });
  }

  // Hanging brass-and-glass cylindrical hurricane oil lantern centered at (lx=24, lz=14)
  const lx = 24;
  const lz = baseZ;

  // Suspension bail loop from crook tip (y=53..49)
  grid.box(lx, 50, lz, lx, 54, lz, 0xb89046, 'brass');
  grid.box(lx - 2, 48, lz, lx + 2, 50, lz, 0xc79d52, 'brass');

  // Flared brass chimney heat cap & vent dome (y=44..48)
  for (let y = 44; y <= 48; y += 1) {
    const r = y === 44 ? 3.8 : y === 45 ? 3.0 : y === 46 ? 2.2 : y === 47 ? 1.8 : 1.3;
    for (let z = lz - 4; z <= lz + 4; z += 1) {
      for (let x = lx - 4; x <= lx + 4; x += 1) {
        if (Math.hypot(x - lx, z - lz) <= r) {
          const col = y === 46 && (x + z) % 2 === 0 ? 0x6c4f24 : 0xc69b50;
          grid.set(x, y, z, col, 'brass');
        }
      }
    }
  }

  // Two curved side brass air-tubes framing the hurricane oil globe
  for (const sx of [-1, 1]) {
    grid.sculptCapsule(
      { x: lx + sx * 3.8, y: 44, z: lz },
      { x: lx + sx * 4.4, y: 38, z: lz },
      0.65,
      0.65,
      { matKey: 'brass', color: 0xb68d45, steps: 10 }
    );
    grid.sculptCapsule(
      { x: lx + sx * 4.4, y: 38, z: lz },
      { x: lx + sx * 3.6, y: 33, z: lz },
      0.65,
      0.65,
      { matKey: 'brass', color: 0xa67e3b, steps: 10 }
    );
  }

  // Cylindrical glass globe and warm glowing oil wick flame (y=35..43)
  for (let y = 35; y <= 43; y += 1) {
    const bulge = Math.sin(((y - 35) / 8) * Math.PI) * 0.65;
    const rGlass = 2.6 + bulge;
    for (let z = lz - 4; z <= lz + 4; z += 1) {
      for (let x = lx - 4; x <= lx + 4; x += 1) {
        const d = Math.hypot(x - lx, z - lz);
        if (d <= 1.35 && y >= 37 && y <= 41) {
          const flameCol = y === 39 ? 0xffe9a8 : 0xffaa3b;
          grid.set(x, y, z, flameCol, 'emissive_rune');
        } else if (d <= rGlass) {
          grid.set(x, y, z, y >= 37 && y <= 41 ? 0xffd074 : 0xe4b56a, 'glass');
        }
      }
    }
  }

  // Knurled brass fuel font/tank base (y=29..34) with side filler cap
  for (let y = 29; y <= 34; y += 1) {
    const r = y === 34 ? 3.5 : y === 33 ? 4.0 : y === 32 ? 4.1 : y === 31 ? 3.8 : y === 30 ? 3.2 : 2.1;
    for (let z = lz - 5; z <= lz + 5; z += 1) {
      for (let x = lx - 5; x <= lx + 5; x += 1) {
        if (Math.hypot(x - lx, z - lz) <= r) {
          grid.set(x, y, z, shadeColorHex(0xb78e46, y <= 30 ? 0.86 : 1.02, 0.09), 'brass');
        }
      }
    }
  }
  grid.set(lx + 4, 33, lz + 1, 0xd4aa5c, 'brass');
  grid.set(lx, 28, lz, 0x997332, 'brass');

  return { grid, socketVoxel: { x: lx, y: 39.0, z: lz } };
}

function computeStaticSockets() {
  const { grid, socketVoxel } = buildCampStakeGrid();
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
      id: 'camp_oil_lantern_flame',
      position: Object.freeze([sx, sy, sz]),
      color: '#ff9d3b',
      intensity: 1.3,
      radius: 5.5,
      flicker: true,
    }),
  ]);
}

export const lightSockets = computeStaticSockets();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid } = buildCampStakeGrid();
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
