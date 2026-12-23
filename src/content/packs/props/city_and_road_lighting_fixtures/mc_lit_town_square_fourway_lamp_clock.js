/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_town_square_fourway_lamp_clock.js
 * Iconic ~4.4m tall town-square four-arm streetlamp on stepped octagonal stone pedestal,
 * fluted cast-iron column, 4-sided illuminated brass/glass clock turret, and 4 warm lanterns.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_town_square_fourway_lamp_clock';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function hash3(x, y, z, s = 7) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (s * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawHangingLantern(grid, cx, cz, topY) {
  // Suspension hook from scroll arm down to lantern top
  grid.box(cx, topY - 4, cz, cx, topY, cz, 0x2d3238, 'forged_metal');

  // Brass pointed roof cap (topY - 9 .. topY - 5)
  for (let y = topY - 9; y <= topY - 5; y += 1) {
    const step = (topY - 5) - y;
    const r = 0.9 + step * 0.95;
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        if (octDist(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === topY - 9 ? 0x3b3f44 : 0xc39a4f, y === topY - 9 ? 'forged_metal' : 'brass');
        }
      }
    }
  }

  // Lantern chamber: glazed shell + warm amber emissive core (topY - 19 .. topY - 10)
  for (let y = topY - 19; y <= topY - 10; y += 1) {
    const rGlass = y >= topY - 17 ? 3.0 : 2.6;
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const od = octDist(dx, dz);
        if (dx <= 1 && dz <= 1 && y >= topY - 17 && y <= topY - 12) {
          const flameCol = y === topY - 14 || y === topY - 15 ? 0xffe69c : 0xffb347;
          grid.set(x, y, z, flameCol, 'emissive_rune');
        } else if (od <= rGlass) {
          grid.set(x, y, z, y >= topY - 16 && y <= topY - 13 ? 0xffd078 : 0xe4b264, 'glass');
        }
      }
    }
    // 4 forged corner mullions
    const mOff = y >= topY - 17 ? 3 : 2;
    for (const [ox, oz] of [[-mOff, -mOff], [mOff, -mOff], [-mOff, mOff], [mOff, mOff]]) {
      grid.set(cx + ox, y, cz + oz, 0x31363c, 'iron');
    }
  }

  // Lantern brass lower pan & drop finial (topY - 24 .. topY - 20)
  for (let y = topY - 24; y <= topY - 20; y += 1) {
    const r = y === topY - 20 ? 3.2 : y === topY - 21 ? 2.6 : y === topY - 22 ? 1.8 : y === topY - 23 ? 1.0 : 0.6;
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        if (octDist(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === topY - 20 ? 0x3b4046 : 0xb88f46, y === topY - 20 ? 'iron' : 'brass');
        }
      }
    }
  }

  return { x: cx, y: topY - 14.5, z: cz };
}

function buildFourWayClockLampGrid() {
  const dimX = 76;
  const dimY = 186;
  const dimZ = 76;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: [
      'stone',
      'ashlar',
      'iron',
      'forged_metal',
      'brass',
      'glass',
      'emissive_rune',
      'tile',
    ],
  });

  const cx = 38;
  const cz = 38;

  // Stepped octagonal limestone/ashlar pedestal (y=0..30)
  const tiers = [
    [0, 5, 16.5, 'stone', 0x6f7378],
    [6, 10, 14.0, 'ashlar', 0x9aa0a6],
    [11, 13, 12.2, 'stone', 0x7b8085],
    [14, 24, 9.6, 'ashlar', 0xa6acb2],
    [25, 27, 11.4, 'stone', 0x82878c],
    [28, 30, 8.6, 'ashlar', 0x93989e],
  ];
  for (const [y0, y1, r, mat, baseHex] of tiers) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = cz - 18; z <= cz + 18; z += 1) {
        for (let x = cx - 18; x <= cx + 18; x += 1) {
          const od = octDist(x - cx, z - cz);
          if (od <= r) {
            const mortar = (mat === 'ashlar' && y % 4 === 0) ? 0.88 : 1.0;
            const n = (hash3(x, y, z, 31) - 0.5) * 0.08;
            grid.set(x, y, z, shadeColorHex(baseHex, mortar + n, 0.02), mat);
          }
        }
      }
    }
  }

  // Cast-iron plinth collar (y=31..39)
  for (let y = 31; y <= 39; y += 1) {
    const r = y <= 33 ? 7.2 : y <= 36 ? 6.0 : 4.8;
    for (let z = cz - 8; z <= cz + 8; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        if (octDist(x - cx, z - cz) <= r) {
          grid.set(x, y, z, shadeColorHex(0x2f353b, 0.96 + (hash3(x, y, z, 43) - 0.5) * 0.08, -0.04), 'forged_metal');
        }
      }
    }
  }

  // Tall fluted cast-iron column (y=40..108) with decorative brass collars
  for (let y = 40; y <= 108; y += 1) {
    const t = (y - 40) / 68;
    const baseR = 4.2 - t * 0.7;
    const isBrassRing = (y >= 46 && y <= 47) || (y >= 74 && y <= 75) || (y >= 100 && y <= 102);
    for (let z = cz - 6; z <= cz + 6; z += 1) {
      for (let x = cx - 6; x <= cx + 6; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (isBrassRing) {
          if (dist <= baseR + 0.95) {
            grid.set(x, y, z, 0xc3994d, 'brass');
          }
        } else {
          const ang = Math.atan2(dz, dx);
          const flute = Math.cos(ang * 8) * 0.42;
          if (dist <= baseR + flute) {
            grid.set(x, y, z, shadeColorHex(0x30363c, 0.92 + (flute > 0 ? 0.14 : -0.08), -0.04), 'iron');
          }
        }
      }
    }
  }

  // Flared cast-iron capital supporting scroll arms & clock turret (y=109..118)
  for (let y = 109; y <= 118; y += 1) {
    const r = y <= 111 ? 5.2 : y <= 114 ? 7.0 : 9.4;
    for (let z = cz - 11; z <= cz + 11; z += 1) {
      for (let x = cx - 11; x <= cx + 11; x += 1) {
        if (octDist(x - cx, z - cz) <= r) {
          const isRim = y === 117 || y === 118;
          grid.set(x, y, z, isRim ? 0xc2984b : 0x353b42, isRim ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // 4 symmetrical directional scroll arms (+X, -X, +Z, -Z) holding 4 hanging warm lanterns
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const socketVoxels = [];
  for (const [dx, dz] of dirs) {
    // Main arched horizontal reach arm extending 25 voxels from center
    const reach = 25;
    const armPts = [];
    for (let s = 6; s <= reach; s += 2) {
      const u = (s - 6) / (reach - 6);
      const archLift = Math.sin(u * Math.PI) * 3.8;
      armPts.push({ x: cx + dx * s, y: 114 + archLift, z: cz + dz * s });
    }
    armPts.push({ x: cx + dx * reach, y: 114, z: cz + dz * reach });
    for (let i = 0; i < armPts.length - 1; i += 1) {
      grid.sculptCapsule(armPts[i], armPts[i + 1], 1.15, 1.05, {
        matKey: 'forged_metal',
        color: 0x32383e,
        steps: 10,
      });
    }

    // Continuous lower curved S-scroll support strut anchored into column and arm
    const strutPts = [];
    for (let i = 0; i <= 6; i += 1) {
      const u = i / 6;
      const s = 3.5 + u * 16.5;
      const yStrut = 95 + u * 21 - Math.sin(u * Math.PI) * 4.2;
      strutPts.push({ x: cx + dx * s, y: yStrut, z: cz + dz * s });
    }
    for (let i = 0; i < strutPts.length - 1; i += 1) {
      grid.sculptCapsule(strutPts[i], strutPts[i + 1], 0.95, 0.95, {
        matKey: 'iron',
        color: 0x414850,
        steps: 12,
      });
    }

    // Connected brass rosette bracket hanging directly under the arm arch
    const rosX = cx + dx * 15;
    const rosZ = cz + dz * 15;
    grid.box(rosX, 114, rosZ, rosX, 118, rosZ, 0x353b42, 'forged_metal');
    grid.ellipsoid(rosX, 114, rosZ, 1.25, 1.25, 1.25, 0xc99f52, 'brass');

    // Hanging lantern anchored directly at tip of scroll arm
    const tipX = cx + dx * reach;
    const tipZ = cz + dz * reach;
    grid.box(tipX, 110, tipZ, tipX, 115, tipZ, 0x2f343a, 'forged_metal');
    socketVoxels.push(drawHangingLantern(grid, tipX, tipZ, 111));
  }

  // Central 4-sided illuminated brass & glass town clock turret (y=119..156)
  for (let y = 119; y <= 156; y += 1) {
    const isTrim = y === 119 || y === 120 || y === 154 || y === 155 || y === 156;
    const half = isTrim ? 10 : 9;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // Chamfered square corners
        if (ax + az > half * 2 - 2) continue;
        if (isTrim) {
          grid.set(x, y, z, y === 155 ? 0xc89e52 : 0x383e45, y === 155 ? 'brass' : 'forged_metal');
        } else {
          const isCornerPilaster = ax >= 7 && az >= 7;
          if (isCornerPilaster) {
            grid.set(x, y, z, 0xb89046, 'brass');
          } else {
            grid.set(x, y, z, 0x32383e, 'forged_metal');
          }
        }
      }
    }
  }

  // Recessed illuminated clock dials on all 4 cardinal faces
  const dialCy = 137;
  const dialR = 6.6;
  for (const [dx, dz] of dirs) {
    for (let y = dialCy - 7; y <= dialCy + 7; y += 1) {
      for (let u = -7; u <= 7; u += 1) {
        const d = Math.hypot(u, y - dialCy);
        const px = cx + dx * 9 + (dz !== 0 ? u : 0);
        const pz = cz + dz * 9 + (dx !== 0 ? u : 0);
        const ox = cx + dx * 10 + (dz !== 0 ? u : 0);
        const oz = cz + dz * 10 + (dx !== 0 ? u : 0);
        if (d <= dialR + 1.0 && d > dialR - 0.1) {
          grid.set(ox, y, oz, 0xc9a053, 'brass');
        }
        if (d <= dialR - 0.1) {
          const isHourTick = d > dialR - 1.4 && (Math.abs(u) <= 0.5 || Math.abs(y - dialCy) <= 0.5);
          const isHourHand = (u === 0 && y >= dialCy && y <= dialCy + 4);
          const isMinuteHand = (y === dialCy && u >= 0 && u <= 3) || (u === 1 && y === dialCy + 1);
          const isCenterPin = d < 0.9;
          if (isCenterPin) {
            grid.set(px, y, pz, 0xc9a053, 'brass');
          } else if (isHourHand || isMinuteHand || isHourTick) {
            grid.set(px, y, pz, 0x26292e, 'iron');
          } else {
            grid.set(px, y, pz, d < 4.0 ? 0xffefd0 : 0xffd782, 'emissive_rune');
          }
        }
      }
    }
  }

  // Stepped mansard/pyramidal slate tile roof spire (y=157..173)
  for (let y = 157; y <= 173; y += 1) {
    const t = (y - 157) / 16;
    const r = Math.max(1.2, 10.6 * (1 - t * 0.88));
    for (let z = cz - 11; z <= cz + 11; z += 1) {
      for (let x = cx - 11; x <= cx + 11; x += 1) {
        if (octDist(x - cx, z - cz) <= r) {
          const isEdge = Math.abs(x - cx) === Math.abs(z - cz) && r > 3;
          const tileCol = isEdge ? 0xba9248 : (y % 2 === 0 ? 0x354656 : 0x2b3947);
          grid.set(x, y, z, tileCol, isEdge ? 'brass' : 'tile');
        }
      }
    }
  }

  // Brass spire finial orb and needle tip (y=174..180)
  grid.ellipsoid(cx, 175, cz, 1.8, 1.8, 1.8, 0xcba154, 'brass');
  grid.box(cx, 177, cz, cx, 180, cz, 0xd9b263, 'brass');

  return { grid, socketVoxels };
}

function computeStaticSockets() {
  const { grid, socketVoxels } = buildFourWayClockLampGrid();
  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const names = ['lantern_east', 'lantern_west', 'lantern_south', 'lantern_north'];
  const sockets = socketVoxels.map((sv, idx) => Object.freeze({
    id: names[idx],
    position: Object.freeze([
      +(handle.bounds.min.x + (sv.x + 0.5) * voxelSizeMeters).toFixed(4),
      +(handle.bounds.min.y + (sv.y + 0.5) * voxelSizeMeters).toFixed(4),
      +(handle.bounds.min.z + (sv.z + 0.5) * voxelSizeMeters).toFixed(4),
    ]),
    color: '#ffb852',
    intensity: 1.5,
    radius: 8.0,
    flicker: true,
  }));
  handle.dispose();
  return Object.freeze(sockets);
}

export const lightSockets = computeStaticSockets();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid } = buildFourWayClockLampGrid();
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
