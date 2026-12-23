/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_dockside_crane_storm_lantern.js
 * Dockside Crane Storm Lantern (~2.6m tall weathered timber piling, coiled mooring rope,
 * forged-iron davit hook, gimbaled brass storm lantern glowing warm amber).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_dockside_crane_storm_lantern';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

function grainHash(x, y, z, seed = 41) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildDocksideCraneGrid() {
  const dimX = 56;
  const dimY = 112;
  const dimZ = 40;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [
      'stone',
      'timber',
      'fabric',
      'iron',
      'forged_metal',
      'brass',
      'glass',
      'emissive_rune',
    ],
  });

  const cx = 18;
  const cz = 20;

  // Grounded harbor stone collar plinth at y=0..5
  for (let y = 0; y <= 5; y += 1) {
    const r = y <= 1 ? 10.2 : y <= 3 ? 9.0 : 7.6;
    for (let z = cz - 11; z <= cz + 11; z += 1) {
      for (let x = cx - 11; x <= cx + 11; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist <= r) {
          const n = grainHash(x, y, z, 11);
          const wet = y <= 2 ? 0.78 : 0.94;
          const col = shadeColorHex(0x6c7276, wet + (n - 0.5) * 0.14, y <= 2 ? -0.15 : 0.02);
          grid.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // Timber dock-cleat side buttresses anchored to plinth and piling
  for (let y = 2; y <= 18; y += 1) {
    const t = (y - 2) / 16;
    const xOuter = Math.round(cx - 5 - (1 - t) * 4);
    for (let x = xOuter; x <= cx - 4; x += 1) {
      for (let z = cz - 2; z <= cz + 2; z += 1) {
        const shade = 0.88 + (grainHash(x, y, z, 19) - 0.5) * 0.16;
        grid.set(x, y, z, shadeColorHex(0x5b4431, shade, 0.06), 'timber');
      }
    }
  }

  // Heavy weathered vertical timber piling (y=0..96)
  for (let y = 0; y <= 96; y += 1) {
    const t = y / 96;
    const r = 5.6 - t * 0.75;
    for (let z = cz - 6; z <= cz + 6; z += 1) {
      for (let x = cx - 6; x <= cx + 6; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist <= r) {
          const ang = Math.atan2(dz, dx);
          const plankFlute = Math.sin(ang * 9) * 0.06;
          const vertGrain = (grainHash(x, Math.floor(y / 3), z, 23) - 0.5) * 0.14;
          const damp = y < 12 ? 0.76 + (y / 12) * 0.24 : 1.0;
          const weathered = y > 88 ? 0.90 : 1.0;
          const baseCol = dist > r - 1.1 ? 0x674e38 : 0x523c2b;
          grid.set(x, y, z, shadeColorHex(baseCol, damp * weathered + plankFlute + vertGrain, 0.05), 'timber');
        }
      }
    }
  }

  // Rounded weathered timber crown cap
  for (let y = 97; y <= 99; y += 1) {
    const r = y === 97 ? 4.3 : y === 98 ? 3.2 : 1.9;
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, shadeColorHex(0x6d543c, 0.96 + (grainHash(x, y, z, 29) - 0.5) * 0.12, 0.06), 'timber');
        }
      }
    }
  }

  // Forged iron piling cap band & reinforcing iron hoops
  const bandHeights = [
    [13, 15],
    [48, 50],
    [66, 68],
    [91, 93],
  ];
  for (const [y0, y1] of bandHeights) {
    const t = y0 / 96;
    const rInner = 5.6 - t * 0.75 - 0.35;
    const rOuter = rInner + 1.05;
    for (let y = y0; y <= y1; y += 1) {
      for (let z = cz - 7; z <= cz + 7; z += 1) {
        for (let x = cx - 7; x <= cx + 7; x += 1) {
          const dist = Math.hypot(x - cx, z - cz);
          if (dist >= rInner && dist <= rOuter) {
            const rivet = y === y0 + 1 && Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * 4)) > 0.96;
            const col = rivet ? 0x4f565d : 0x32373c;
            grid.set(x, y, z, shadeColorHex(col, 0.94 + (grainHash(x, y, z, 37) - 0.5) * 0.1, -0.05), 'forged_metal');
          }
        }
      }
    }
  }

  // Heavy iron mooring horn cleat on -Z side
  grid.box(cx - 1, 51, cz - 7, cx + 1, 55, cz - 5, 0x383e44, 'iron');
  grid.box(cx - 4, 53, cz - 8, cx + 4, 55, cz - 7, 0x454b52, 'forged_metal');

  // Thick coiled hemp mooring rope wrapped helically around piling (y=19..44)
  for (let i = 0; i <= 420; i += 1) {
    const u = i / 420;
    const turns = 6.5;
    const ang = u * Math.PI * 2 * turns;
    const y = 19 + u * 25;
    const t = y / 96;
    const rRing = 5.6 - t * 0.75 + 0.95;
    const rx = cx + Math.cos(ang) * rRing;
    const rz = cz + Math.sin(ang) * rRing;
    const twist = Math.sin(ang * 5) * 0.08;
    const ropeCol = shadeColorHex(0xb49562, 0.94 + twist, 0.18);
    grid.ellipsoid(rx, y, rz, 1.15, 1.05, 1.15, ropeCol, 'fabric');
  }

  // Tucked rope tail draped cleanly down against front piling face
  for (let y = 13; y <= 21; y += 1) {
    const sw = Math.sin((y - 13) * 0.45) * 0.8;
    grid.ellipsoid(cx + sw, y, cz + 6.4, 0.95, 0.9, 0.95, shadeColorHex(0xa38553, 0.92, 0.14), 'fabric');
  }

  // Forged-iron davit crane arm extending along +X from piling
  const armEndX = 43;
  // Upper mounting plate
  grid.box(cx + 4, 88, cz - 2, cx + 6, 95, cz + 2, 0x353b40, 'forged_metal');
  // Lower brace mounting plate
  grid.box(cx + 4, 65, cz - 2, cx + 6, 71, cz + 2, 0x353b40, 'forged_metal');
  // Main horizontal jib beam
  grid.box(cx + 5, 91, cz - 1, armEndX, 94, cz + 1, 0x393f45, 'forged_metal');
  // Raised decorative iron spine & rivets
  for (let x = cx + 6; x <= armEndX - 1; x += 2) {
    grid.set(x, 95, cz, x % 4 === 0 ? 0x555c63 : 0x32373d, 'iron');
  }
  // Angled forged-iron diagonal knee brace
  grid.sculptCapsule(
    { x: cx + 5, y: 68, z: cz },
    { x: 35, y: 92, z: cz },
    1.15,
    1.0,
    { matKey: 'forged_metal', color: 0x363c42, steps: 24 }
  );
  // Secondary curved iron scroll gusset under the jib
  grid.sculptCapsule(
    { x: cx + 5, y: 80, z: cz },
    { x: 28, y: 92, z: cz },
    0.75,
    0.7,
    { matKey: 'iron', color: 0x434950, steps: 16 }
  );

  // Small iron pulley wheel housing and tip davit hook at x=armEndX
  grid.ellipsoid(armEndX - 1, 93, cz, 2.2, 2.2, 1.5, 0x495057, 'iron');
  grid.set(armEndX - 1, 93, cz - 1, 0xa88244, 'brass');
  grid.set(armEndX - 1, 93, cz + 1, 0xa88244, 'brass');
  // Hook & vertical chain rod descending continuously to lantern bail
  grid.box(armEndX, 89, cz, armEndX + 1, 93, cz, 0x2f343a, 'forged_metal');
  grid.box(armEndX - 1, 86, cz, armEndX, 89, cz, 0x2f343a, 'iron');
  for (let y = 81; y <= 86; y += 1) {
    grid.set(armEndX, y, cz, y % 2 === 0 ? 0x474e55 : 0x2c3136, 'forged_metal');
  }

  // Gimbaled brass storm lantern suspended at (armEndX, 61..81, cz)
  const lx = armEndX;
  const lz = cz;
  // Brass gimbal bail ring & pivot yoke
  grid.box(lx - 5, 75, lz, lx - 4, 80, lz, 0xb88f46, 'brass');
  grid.box(lx + 4, 75, lz, lx + 5, 80, lz, 0xb88f46, 'brass');
  grid.box(lx - 4, 80, lz, lx + 4, 81, lz, 0xc79d52, 'brass');
  // Outer gimbal hoop around lantern midsection
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    const gx = Math.round(lx + Math.cos(a) * 4.8);
    const gz = Math.round(lz + Math.sin(a) * 4.8);
    grid.set(gx, 74, gz, 0xc49a4e, 'brass');
  }

  // Storm lantern domed vented brass hood (y=75..80)
  for (let y = 75; y <= 80; y += 1) {
    const r = y === 75 ? 4.4 : y === 76 ? 3.8 : y === 77 ? 3.0 : y === 78 ? 2.1 : y === 79 ? 1.5 : 0.9;
    for (let z = lz - 5; z <= lz + 5; z += 1) {
      for (let x = lx - 5; x <= lx + 5; x += 1) {
        if (Math.hypot(x - lx, z - lz) <= r) {
          const vent = y === 77 && ((x + z) % 2 === 0);
          grid.set(x, y, z, vent ? 0x6e5124 : 0xc69b50, 'brass');
        }
      }
    }
  }

  // Glass lantern chamber & glowing warm amber flame core (y=66..74)
  for (let y = 66; y <= 74; y += 1) {
    for (let z = lz - 3; z <= lz + 3; z += 1) {
      for (let x = lx - 3; x <= lx + 3; x += 1) {
        const d = Math.hypot(x - lx, z - lz);
        if (d <= 1.75 && y >= 68 && y <= 73) {
          const coreCol = y >= 70 && y <= 71 ? 0xffe296 : 0xffb144;
          grid.set(x, y, z, coreCol, 'emissive_rune');
        } else if (d <= 3.1 && d > 1.75) {
          const paneCol = y === 70 || y === 71 ? 0xffd27a : 0xe8b566;
          grid.set(x, y, z, paneCol, 'glass');
        }
      }
    }
  }

  // Brass guard cage ribs & center hoop
  const cageOffsets = [
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
  ];
  for (const [ox, oz] of cageOffsets) {
    grid.box(lx + ox, 65, lz + oz, lx + ox, 75, lz + oz, 0xa8803c, 'brass');
  }
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const gx = Math.round(lx + Math.cos(a) * 3.4);
    const gz = Math.round(lz + Math.sin(a) * 3.4);
    grid.set(gx, 70, gz, 0xb58d44, 'brass');
  }

  // Heavy brass oil reservoir base & bottom weight finial (y=60..65)
  for (let y = 60; y <= 65; y += 1) {
    const r = y === 65 ? 4.2 : y === 64 ? 3.8 : y === 63 ? 3.3 : y === 62 ? 2.4 : y === 61 ? 1.4 : 0.7;
    for (let z = lz - 5; z <= lz + 5; z += 1) {
      for (let x = lx - 5; x <= lx + 5; x += 1) {
        if (Math.hypot(x - lx, z - lz) <= r) {
          grid.set(x, y, z, shadeColorHex(0xb48b43, y <= 62 ? 0.85 : 1.04, 0.1), 'brass');
        }
      }
    }
  }

  return { grid, socketVoxel: { x: lx, y: 70.5, z: lz } };
}

function computeStaticSockets() {
  const { grid, socketVoxel } = buildDocksideCraneGrid();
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
      id: 'storm_lantern_main',
      position: Object.freeze([sx, sy, sz]),
      color: '#ffaa44',
      intensity: 1.6,
      radius: 7.5,
      flicker: true,
    }),
  ]);
}

export const lightSockets = computeStaticSockets();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid } = buildDocksideCraneGrid();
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
