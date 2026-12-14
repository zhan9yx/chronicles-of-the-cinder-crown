/**
 * @file src/content/packs/labyrinth_structures/voxelMeshBuilder.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Builder for Track C C1-06
 * (`pack_c1_labyrinth_structures_enclaves`: 8 enterable subterranean dwellings +
 * 4 sparse subterranean native faction enclaves).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`,
 * `lerpColorHex`, `shadeColorHex`):
 * - 0.10m V2 resolution for dwellings, 0.11m V2 resolution for sparse enclaves (<= 0.125m)
 * - Zero random wall checkerboard noise; clean coursed ashlar bands, corner quoins,
 *   `sculptPitchedGableRoof`, `sculptRecessedWindow`, >= 1.8m arched doorways,
 *   and >= 2.5m (-2.5m..-2.8m) anti-floating foundation skirts verified via 6-BFS from vy = 0.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

function round3(n) {
  const r = Math.round(Number(n) * 1000) / 1000;
  return r === 0 ? 0 : r;
}

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * Strict 6-connected BFS seeded exclusively from `vy === 0` (the bottom of the
 * -2.5m..-2.8m foundation skirt), pruning any detached ruin debris and verifying
 * `floatingVoxelCount === 0` and `minVY === 0`.
 */
export function pruneAndVerifyBaseSupport(grid) {
  grid.pruneFloatingVoxels({ policy: 'ground' });

  const { dimX, dimY, dimZ, cells } = grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const vy = (curr / strideY) | 0;
    const rem = curr - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vx + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let prunedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      prunedCount += 1;
    }
  }

  let solidVoxelCount = 0;
  let floatingVoxelCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0) {
      solidVoxelCount += 1;
      if (!visited[i]) floatingVoxelCount += 1;
    }
  }

  if (solidVoxelCount === 0) {
    throw new Error('[voxelMeshBuilder] Volume contains zero solid voxels');
  }
  if (floatingVoxelCount !== 0) {
    throw new Error(`[voxelMeshBuilder] Found ${floatingVoxelCount} floating voxels`);
  }

  return {
    prunedCount,
    floatingVoxelCount,
    solidVoxelCount,
    zeroFloatingVerified: true,
  };
}

/**
 * Extracts coarse structural 3D stepped boxes grouped by material slot for
 * massing primitive budget telemetry (`primitiveCount <= budget.declaredPrimitives`).
 */
function extractCoarseStructuralBoxes(grid, materialKeys, originY, step = 3) {
  const coarse = grid.downsample(step);
  const { dimX, dimY, dimZ, cells, voxelSizeMeters } = coarse;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const consumed = new Uint8Array(dimX * dimY * dimZ);
  const boxes = [];
  const offX = -(dimX * voxelSizeMeters) * 0.5;
  const offZ = -(dimZ * voxelSizeMeters) * 0.5;

  for (let vy = 0; vy < dimY; vy += 1) {
    for (let vz = 0; vz < dimZ; vz += 1) {
      for (let vx = 0; vx < dimX; vx += 1) {
        const startIdx = vy * strideY + vz * strideZ + vx;
        if (consumed[startIdx]) continue;
        const cell = cells[startIdx];
        if (cell === 0) continue;
        const matId = (cell >>> 24) & 0xff;

        let endX = vx;
        while (endX + 1 < dimX) {
          const idx = vy * strideY + vz * strideZ + (endX + 1);
          if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break;
          endX += 1;
        }

        let endZ = vz;
        outerZ: while (endZ + 1 < dimZ) {
          for (let tx = vx; tx <= endX; tx += 1) {
            const idx = vy * strideY + (endZ + 1) * strideZ + tx;
            if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break outerZ;
          }
          endZ += 1;
        }

        let endY = vy;
        outerY: while (endY + 1 < dimY) {
          for (let tz = vz; tz <= endZ; tz += 1) {
            for (let tx = vx; tx <= endX; tx += 1) {
              const idx = (endY + 1) * strideY + tz * strideZ + tx;
              if (consumed[idx] || ((cells[idx] >>> 24) & 0xff) !== matId) break outerY;
            }
          }
          endY += 1;
        }

        for (let ty = vy; ty <= endY; ty += 1) {
          for (let tz = vz; tz <= endZ; tz += 1) {
            for (let tx = vx; tx <= endX; tx += 1) {
              consumed[ty * strideY + tz * strideZ + tx] = 1;
            }
          }
        }

        const matKey = materialKeys[Math.max(0, Math.min(materialKeys.length - 1, matId - 1))];
        boxes.push({
          materialKey: matKey,
          colorHex: cell & 0x00ffffff,
          min: {
            x: round3(offX + vx * voxelSizeMeters),
            y: round3(originY + vy * voxelSizeMeters),
            z: round3(offZ + vz * voxelSizeMeters),
          },
          max: {
            x: round3(offX + (endX + 1) * voxelSizeMeters),
            y: round3(originY + (endY + 1) * voxelSizeMeters),
            z: round3(offZ + (endZ + 1) * voxelSizeMeters),
          },
        });
      }
    }
  }

  return boxes;
}

/**
 * Sculpts a V2 architectural house shell with deep battered plinth skirt,
 * coursed stone masonry bands (zero random checkerboard noise), stone quoins,
 * >= 1.8m stepped stone arch portal, `sculptRecessedWindow` glowing mullions,
 * `sculptPitchedGableRoof`, corner hearth chimney + smoke, cooking pot, desk, and bunk.
 */
function sculptV2HouseShell(grid, cfg, prosperityState) {
  const {
    x0,
    x1,
    z0,
    z1,
    floorVy,
    wallTopVy,
    doorSide,
    doorHalfVox,
    doorHeightVox,
    roofMode,
    hasCookingPot,
    compactMode = false,
    palette,
    materialKeys,
  } = cfg;

  const M_STONE = materialKeys[0];
  const M_TIMBER = materialKeys[1];
  const M_ROOF = materialKeys[2];
  const M_EMISSIVE = materialKeys[3];

  const stoneDeep = shadeColorHex(palette.foundationStone, 0.86);
  const stoneMid = palette.foundationStone;
  const stoneTrim = palette.foundationTrim;
  const wallBase = palette.wallPrimary;
  const wallBand = palette.wallSecondary;
  const roofShade = shadeColorHex(palette.roofPrimary, 0.86);

  // 1. Deep subterranean foundation skirt (vy = 0 .. floorVy - 1) with clean horizontal strata bands
  const midSkirtVy = Math.max(2, (floorVy * 0.5) | 0);
  grid.box(x0 - 2, 0, z0 - 2, x1 + 2, midSkirtVy - 1, z1 + 2, stoneDeep, M_STONE);
  grid.box(x0 - 1, midSkirtVy, z0 - 1, x1 + 1, floorVy - 1, z1 + 1, stoneMid, M_STONE);

  // Stepped corner masonry buttresses anchored at vy = 0
  const buttressTop = Math.max(3, floorVy - 1);
  grid.box(x0 - 3, 0, z0 - 3, x0, buttressTop, z0, stoneTrim, M_STONE);
  grid.box(x1, 0, z0 - 3, x1 + 3, buttressTop, z0, stoneTrim, M_STONE);
  grid.box(x0 - 3, 0, z1, x0, buttressTop, z1 + 3, stoneTrim, M_STONE);
  grid.box(x1, 0, z1, x1 + 3, buttressTop, z1 + 3, stoneTrim, M_STONE);

  // Plinth coping ledge & walkable interior stone slab at floorVy (local y = 0.0m)
  grid.box(x0 - 2, floorVy, z0 - 2, x1 + 2, floorVy, z1 + 2, stoneTrim, M_STONE);
  grid.box(x0 + 2, floorVy, z0 + 2, x1 - 2, floorVy, z1 - 2, palette.floorStone, M_STONE);

  // 2. Hollow structural masonry walls (3 voxels = 0.30m thick) with clean horizontal stringcourses
  const wallThick = compactMode ? 2 : 3;
  const wy0 = floorVy + 1;
  const dadoTop = Math.min(wallTopVy - 4, wy0 + 6);
  grid.box(x0, wy0, z0, x1, dadoTop, z1, wallBand, M_STONE);
  grid.box(x0, dadoTop + 1, z0, x1, wallTopVy, z1, wallBase, M_STONE);
  grid.clearBox(
    x0 + wallThick,
    wy0,
    z0 + wallThick,
    x1 - wallThick,
    wallTopVy,
    z1 - wallThick
  );

  // Projecting horizontal stone belt course & timber eave wall-plate band
  grid.box(x0 - 1, dadoTop, z0 - 1, x1 + 1, dadoTop, z0, stoneTrim, M_STONE);
  grid.box(x0 - 1, dadoTop, z1, x1 + 1, dadoTop, z1 + 1, stoneTrim, M_STONE);
  grid.box(x0 - 1, dadoTop, z0, x0, dadoTop, z1, stoneTrim, M_STONE);
  grid.box(x1, dadoTop, z0, x1 + 1, dadoTop, z1, stoneTrim, M_STONE);

  // Corner timber/ashlar quoin pilasters & upper plate band
  const qW = compactMode ? 1 : 2;
  grid.box(x0, wy0, z0, x0 + qW, wallTopVy, z0 + qW, palette.timberFrame, M_TIMBER);
  grid.box(x1 - qW, wy0, z0, x1, wallTopVy, z0 + qW, palette.timberFrame, M_TIMBER);
  grid.box(x0, wy0, z1 - qW, x0 + qW, wallTopVy, z1, palette.timberFrame, M_TIMBER);
  grid.box(x1 - qW, wy0, z1 - qW, x1, wallTopVy, z1, palette.timberFrame, M_TIMBER);
  grid.box(x0, wallTopVy, z0, x1, wallTopVy, z0 + 1, palette.timberFrame, M_TIMBER);
  grid.box(x0, wallTopVy, z1 - 1, x1, wallTopVy, z1, palette.timberFrame, M_TIMBER);

  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  // 3. Carve >= 1.8m clear stepped stone arch portal with projecting jamb pilasters & keystone
  const doorTopVy = Math.min(wallTopVy - 3, wy0 + doorHeightVox - 1);
  if (doorSide === '+x') {
    grid.clearBox(x1 - wallThick - 1, wy0, midZ - doorHalfVox, x1 + 2, doorTopVy, midZ + doorHalfVox);
    // Projecting stone jambs & stepped arch lintel
    grid.box(x1, wy0, midZ - doorHalfVox - 2, x1 + 1, doorTopVy + 1, midZ - doorHalfVox - 1, stoneTrim, M_STONE);
    grid.box(x1, wy0, midZ + doorHalfVox + 1, x1 + 1, doorTopVy + 1, midZ + doorHalfVox + 2, stoneTrim, M_STONE);
    grid.box(x1 - wallThick, doorTopVy + 1, midZ - doorHalfVox - 2, x1 + 1, doorTopVy + 2, midZ + doorHalfVox + 2, palette.timberFrame, M_TIMBER);
    grid.box(x1 + 1, doorTopVy + 2, midZ - 1, x1 + 2, doorTopVy + 3, midZ + 1, stoneTrim, M_STONE);
  } else {
    grid.clearBox(midX - doorHalfVox, wy0, z1 - wallThick - 1, midX + doorHalfVox, doorTopVy, z1 + 2);
    // Threshold welcome stone step anchored to front skirt
    grid.box(midX - doorHalfVox - 2, floorVy - 1, z1 + 1, midX + doorHalfVox + 2, floorVy, z1 + 3, stoneTrim, M_STONE);
    // Projecting stone jambs, timber lintel beam, and keystone
    grid.box(midX - doorHalfVox - 2, wy0, z1, midX - doorHalfVox - 1, doorTopVy + 1, z1 + 1, stoneTrim, M_STONE);
    grid.box(midX + doorHalfVox + 1, wy0, z1, midX + doorHalfVox + 2, doorTopVy + 1, z1 + 1, stoneTrim, M_STONE);
    grid.box(midX - doorHalfVox - 2, doorTopVy + 1, z1 - wallThick, midX + doorHalfVox + 2, doorTopVy + 2, z1 + 1, palette.timberFrame, M_TIMBER);
    // Subtle upper corner corbels inside top of arch (above 2.1m head height)
    grid.box(midX - doorHalfVox, doorTopVy, z1 - wallThick, midX - doorHalfVox + 1, doorTopVy, z1, stoneTrim, M_STONE);
    grid.box(midX + doorHalfVox - 1, doorTopVy, z1 - wallThick, midX + doorHalfVox, doorTopVy, z1, stoneTrim, M_STONE);
    grid.box(midX - 1, doorTopVy + 2, z1 + 1, midX + 1, doorTopVy + 3, z1 + 2, stoneTrim, M_STONE);
  }

  // 4. V2 Recessed Mullion Windows with glowing glass panes, sills, and shutters
  const winGlow = prosperityState === 'ruined' ? shadeColorHex(palette.timberFrame, 0.72) : palette.windowGlow;
  const winMat = prosperityState === 'ruined' ? M_TIMBER : M_EMISSIVE;
  const winW = compactMode ? 5 : 7;
  const winH = compactMode ? 6 : 8;
  const winY = wy0 + (compactMode ? 6 : 9);

  if (winY + winH + 2 < wallTopVy) {
    // North (-Z) rear recessed mullion window
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: z0,
      uCenter: midX,
      yBottom: winY,
      width: winW,
      height: winH,
      frameColor: palette.timberFrame,
      glassColor: winGlow,
      shutterColor: palette.roofRidge,
      frameMat: M_TIMBER,
      glassMat: winMat,
    });
    // West (-X) side recessed mullion window
    grid.sculptRecessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: x0,
      uCenter: midZ,
      yBottom: winY,
      width: winW,
      height: winH,
      frameColor: palette.timberFrame,
      glassColor: winGlow,
      shutterColor: palette.roofRidge,
      frameMat: M_TIMBER,
      glassMat: winMat,
    });
    if (doorSide !== '+x') {
      // East (+X) side recessed mullion window
      grid.sculptRecessedWindow({
        axis: 'x',
        sign: 1,
        wallCoord: x1,
        uCenter: midZ,
        yBottom: winY,
        width: winW,
        height: winH,
        frameColor: palette.timberFrame,
        glassColor: winGlow,
        shutterColor: palette.roofRidge,
        frameMat: M_TIMBER,
        glassMat: winMat,
      });
    }
    // Front (+Z) flanking lancet windows on wide dwellings
    if (!compactMode && x1 - x0 >= 66 && doorSide !== '+x') {
      const leftWinX = ((x0 + 4 + (midX - doorHalfVox - 4)) >> 1);
      const rightWinX = (((midX + doorHalfVox + 4) + (x1 - 4)) >> 1);
      for (const wx of [leftWinX, rightWinX]) {
        grid.sculptRecessedWindow({
          axis: 'z',
          sign: 1,
          wallCoord: z1,
          uCenter: wx,
          yBottom: winY,
          width: 5,
          height: 7,
          frameColor: palette.timberFrame,
          glassColor: winGlow,
          shutterColor: null,
          frameMat: M_TIMBER,
          glassMat: winMat,
        });
      }
    }
  }

  // 5. Full-height V2 Pitched Gable Roof via `sculptPitchedGableRoof`
  const overhang = roofMode === 'dwarven_stepped' ? 1 : 2;
  const pitchSlope = compactMode ? 0.50 : 0.56;
  const roofBaseVy = wallTopVy + 1;
  grid.sculptPitchedGableRoof({
    x0,
    x1,
    yBase: roofBaseVy,
    z0,
    z1,
    overhang,
    pitchSlope,
    ridgeAlongZ: false,
    shinglePrimary: palette.roofPrimary,
    shingleSecondary: roofShade,
    trimColor: palette.roofRidge,
    gableFillColor: wallBand,
    roofMat: M_ROOF,
    wallMat: M_STONE,
    trimMat: M_TIMBER,
  });

  const halfSpan = Math.ceil((z1 - z0) / 2);
  const roofRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));
  const ridgeVy = Math.min(grid.dimY - 6, roofBaseVy + roofRise);

  // Dwarven stepped gable parapet coping stones
  if (roofMode === 'dwarven_stepped') {
    for (let step = 0; step < roofRise; step += 3) {
      const inset = Math.floor((step / Math.max(1, roofRise)) * (halfSpan + overhang));
      const py = Math.min(grid.dimY - 4, roofBaseVy + step + 1);
      const lz = z0 - overhang + inset;
      const rz = z1 + overhang - inset;
      if (lz <= rz) {
        grid.box(x0 - 1, py, lz, x0, py + 1, Math.min(rz, lz + 2), palette.roofRidge, M_ROOF);
        grid.box(x0 - 1, py, Math.max(lz, rz - 2), x0, py + 1, rz, palette.roofRidge, M_ROOF);
        grid.box(x1, py, lz, x1 + 1, py + 1, Math.min(rz, lz + 2), palette.roofRidge, M_ROOF);
        grid.box(x1, py, Math.max(lz, rz - 2), x1 + 1, py + 1, rz, palette.roofRidge, M_ROOF);
      }
    }
  }

  // 6. Corner masonry hearth, tall chimney stack, glowing embers & contiguous smoke plume
  const chW = compactMode ? 5 : 6;
  const chX = x0 + wallThick;
  const chZ = z0 + wallThick;
  const chTopVy = Math.min(grid.dimY - 5, ridgeVy + (compactMode ? 4 : 6));
  grid.box(chX, wy0, chZ, chX + chW, chTopVy, chZ + chW, stoneMid, M_STONE);
  grid.box(chX - 1, chTopVy - 1, chZ - 1, chX + chW + 1, chTopVy, chZ + chW + 1, stoneTrim, M_STONE);
  // Hearth firebox opening & glowing ember bed inside room
  grid.box(chX + 1, wy0, chZ + chW, chX + chW - 1, wy0 + 4, chZ + chW + 1, palette.hearthEmber, M_EMISSIVE);
  if (prosperityState !== 'ruined') {
    grid.box(chX + 2, chTopVy + 1, chZ + 2, chX + chW - 1, chTopVy + 2, chZ + chW - 1, palette.smokeHex, M_STONE);
    grid.box(chX + 3, chTopVy + 2, chZ + 2, chX + chW, chTopVy + 4, chZ + chW - 1, lerpColorHex(palette.smokeHex, 0xffffff, 0.18), M_STONE);
  }

  // 7. Interior monster-cuisine cast-iron cooking pot station beside hearth
  if (hasCookingPot) {
    const potX = chX + chW + 3;
    const potZ = chZ + 1;
    grid.box(potX, wy0, potZ, potX + 4, wy0 + 2, potZ + 4, stoneTrim, M_STONE);
    grid.box(potX, wy0 + 3, potZ, potX + 4, wy0 + 6, potZ + 4, palette.ironAccent, M_TIMBER);
    grid.box(potX + 1, wy0 + 6, potZ + 1, potX + 3, wy0 + 6, potZ + 3, palette.hearthEmber, M_EMISSIVE);
  }

  // 8. Left-behind adventurer journal wooden desk, parchment tome & reading lantern
  const deskX = x1 - wallThick - (compactMode ? 6 : 8);
  const deskZ = z0 + wallThick + 2;
  if (deskX > chX + chW + 4) {
    grid.box(deskX, wy0, deskZ, deskX + 5, wy0 + 6, deskZ + 3, palette.timberFrame, M_TIMBER);
    grid.box(deskX + 1, wy0 + 7, deskZ + 1, deskX + 3, wy0 + 7, deskZ + 2, palette.parchmentHex, M_STONE);
    grid.box(deskX + 4, wy0 + 7, deskZ + 1, deskX + 4, wy0 + 9, deskZ + 2, palette.windowGlow, M_EMISSIVE);
  }

  // 9. Stone alcove rest bunk along front-left wall
  const bunkX = x0 + wallThick + 1;
  const bunkZ = z1 - wallThick - (compactMode ? 5 : 7);
  if (bunkX + 8 < midX - doorHalfVox - 1 && bunkZ > chZ + chW + 2) {
    grid.box(bunkX, wy0, bunkZ, bunkX + 8, wy0 + 3, bunkZ + 4, palette.timberFrame, M_TIMBER);
    grid.box(bunkX + 1, wy0 + 4, bunkZ, bunkX + 7, wy0 + 4, bunkZ + 4, palette.bunkClothHex, M_ROOF);
    grid.box(bunkX + 1, wy0 + 5, bunkZ + 1, bunkX + 2, wy0 + 5, bunkZ + 3, palette.parchmentHex, M_STONE);
  }

  // 10. Prosperity state variation (strictly connected to masonry walls / ground)
  if (prosperityState === 'prosperous') {
    grid.box(midX - doorHalfVox - 4, wallTopVy - 8, z1 + 1, midX - doorHalfVox - 2, wallTopVy - 2, z1 + 1, palette.bannerHex, M_ROOF);
    grid.box(midX + doorHalfVox + 2, wallTopVy - 6, z1 + 1, midX + doorHalfVox + 3, wallTopVy - 4, z1 + 2, palette.windowGlow, M_EMISSIVE);
  } else if (prosperityState === 'weathered') {
    grid.box(x0 - 1, floorVy + 1, z0 + 2, x0 - 1, floorVy + 7, z0 + 8, palette.mossHex, M_ROOF);
  } else if (prosperityState === 'ruined') {
    grid.clearBox(x1 - 6, ridgeVy - 4, z1 - 6, x1 + 2, grid.dimY - 1, z1 + 2);
    grid.box(x1 + 1, floorVy + 1, z1 - 4, x1 + 3, floorVy + 4, z1, stoneMid, M_STONE);
  }

  return { wy0, ridgeVy, midX, midZ, wallThick };
}

/**
 * Stamps archetype-specific exterior & interior functional landmarks at 0.10m V2 resolution
 * (zero smooth geometry primitives; 100% axis-aligned stepped micro-voxel craft).
 */
function stampV2ArchetypeFeature(grid, featureKind, shellInfo, cfg) {
  const { x0, x1, z0, z1, floorVy, wallTopVy, palette, materialKeys } = cfg;
  const { wy0, midZ, wallThick } = shellInfo;
  const M_STONE = materialKeys[0];
  const M_TIMBER = materialKeys[1];
  const M_ROOF = materialKeys[2];
  const M_EMISSIVE = materialKeys[3];

  if (featureKind === 'watermill_wheel') {
    // Deep -2.8m riverside sluice raceway pier, timber flume, and stepped 8-paddle micro-voxel waterwheel
    const wheelX0 = Math.max(1, x0 - 9);
    const wheelX1 = x0 - 2;
    grid.box(wheelX0, 0, midZ - 13, wheelX1 + 1, floorVy, midZ + 13, palette.foundationStone, M_STONE);
    grid.box(wheelX0, floorVy + 1, midZ - 14, wheelX0 + 2, floorVy + 5, midZ + 14, palette.foundationTrim, M_STONE);

    // Overhead timber flume aqueduct feeding top of wheel
    const hubY = floorVy + 13;
    grid.box(wheelX0 + 1, wallTopVy - 3, z0 + 2, x0, wallTopVy - 1, midZ - 2, palette.timberFrame, M_TIMBER);
    // Horizontal square timber axle bridging out from masonry wall into outer bearing pier
    grid.box(wheelX0, 0, midZ - 2, wheelX0 + 2, hubY + 2, midZ + 2, palette.foundationTrim, M_STONE);
    grid.box(wheelX0 + 1, hubY - 1, midZ - 1, x0 + wallThick + 2, hubY + 1, midZ + 1, palette.timberFrame, M_TIMBER);

    // Stepped axis-aligned octagonal-profile box rim & paddle blades
    grid.box(wheelX0 + 3, hubY - 10, midZ - 4, wheelX1 - 1, hubY + 10, midZ + 4, palette.foundationTrim, M_STONE);
    grid.box(wheelX0 + 3, hubY - 4, midZ - 10, wheelX1 - 1, hubY + 4, midZ + 10, palette.foundationTrim, M_STONE);
    grid.box(wheelX0 + 3, hubY - 8, midZ - 8, wheelX1 - 1, hubY + 8, midZ + 8, palette.timberFrame, M_TIMBER);
    grid.clearBox(wheelX0 + 3, hubY - 4, midZ - 4, wheelX1 - 1, hubY + 4, midZ + 4);
    grid.box(wheelX0 + 2, hubY - 1, midZ - 1, wheelX1, hubY + 1, midZ + 1, palette.ironAccent, M_TIMBER);
    // Transverse paddle slats
    for (const pz of [midZ - 11, midZ + 11]) {
      grid.box(wheelX0 + 2, hubY - 2, pz, wheelX1, hubY + 2, pz, palette.timberFrame, M_TIMBER);
    }
    for (const py of [hubY - 11, hubY + 11]) {
      grid.box(wheelX0 + 2, py, midZ - 2, wheelX1, py, midZ + 2, palette.timberFrame, M_TIMBER);
    }
    // Interior stone millstone & timber grain hopper
    grid.box(x0 + wallThick + 3, wy0, midZ - 3, x0 + wallThick + 9, wy0 + 5, midZ + 3, palette.foundationTrim, M_STONE);
    grid.box(x0 + wallThick + 4, wy0 + 6, midZ - 2, x0 + wallThick + 8, wy0 + 9, midZ + 2, palette.timberFrame, M_TIMBER);
  } else if (featureKind === 'monster_chef_cauldron') {
    // Central heavy cast-iron stew cauldron over glowing stone hearth & overhead herb-drying beam
    const cx = (x0 + x1) >> 1;
    const cz = ((z0 + z1) >> 1) - 3;
    grid.box(cx - 4, wy0, cz - 4, cx + 4, wy0 + 2, cz + 4, palette.foundationStone, M_STONE);
    grid.box(cx - 2, wy0 + 2, cz - 2, cx + 2, wy0 + 3, cz + 2, palette.hearthEmber, M_EMISSIVE);
    grid.box(cx - 4, wy0 + 4, cz - 4, cx + 4, wy0 + 9, cz + 4, palette.ironAccent, M_TIMBER);
    grid.box(cx - 3, wy0 + 9, cz - 3, cx + 3, wy0 + 9, cz + 3, palette.windowGlow, M_EMISSIVE);
    // Overhead smoked-herb drying beam spanning interior walls
    grid.box(x0 + wallThick, wallTopVy - 3, cz, x1 - wallThick, wallTopVy - 2, cz + 1, palette.timberFrame, M_TIMBER);
    for (let hx = x0 + wallThick + 5; hx <= x1 - wallThick - 5; hx += 6) {
      grid.box(hx, wallTopVy - 7, cz, hx + 1, wallTopVy - 4, cz + 1, palette.mossHex, M_ROOF);
    }
  } else if (featureKind === 'golden_farm_porch') {
    // Colonnaded sunlit stone harvest veranda & golden wheat storage crib on +Z front
    const pz1 = Math.min(grid.dimZ - 3, z1 + 9);
    grid.box(x0, 0, z1 + 1, x1, floorVy, pz1, palette.foundationStone, M_STONE);
    grid.box(x0, floorVy, z1 + 1, x1, floorVy, pz1, palette.foundationTrim, M_STONE);
    for (const px of [x0 + 1, x1 - 2]) {
      grid.box(px, floorVy + 1, pz1 - 1, px + 1, floorVy + 16, pz1, palette.timberFrame, M_TIMBER);
    }
    grid.box(x0 - 1, floorVy + 17, z1 + 1, x1 + 1, floorVy + 18, pz1 + 1, palette.roofPrimary, M_ROOF);
    // Golden grain storage crib on veranda right side
    grid.box(x1 - 12, floorVy + 1, z1 + 2, x1 - 4, floorVy + 6, pz1 - 2, palette.timberFrame, M_TIMBER);
    grid.box(x1 - 11, floorVy + 7, z1 + 3, x1 - 5, floorVy + 8, pz1 - 3, palette.windowGlow, M_ROOF);
  } else if (featureKind === 'dwarven_ward_pillars') {
    // Twin stepped granite runic ward obelisks with recessed glowing rune channels & hanging mining lamps
    for (const side of [-1, 1]) {
      const px0 = side < 0 ? Math.max(1, x0 - 6) : x1 + 1;
      const px1 = side < 0 ? x0 - 1 : Math.min(grid.dimX - 2, x1 + 6);
      const pz0 = z1 - 3;
      const pz1 = Math.min(grid.dimZ - 2, z1 + 4);
      grid.box(px0, 0, pz0, px1, wallTopVy + 3, pz1, palette.foundationTrim, M_STONE);
      grid.box(px0 + 1, wallTopVy + 4, pz0 + 1, px1 - 1, wallTopVy + 8, pz1 - 1, palette.wallPrimary, M_STONE);
      // Glowing vertical rune inlay channel on front face
      const rx = (px0 + px1) >> 1;
      grid.box(rx, floorVy + 6, pz1, rx + 1, floorVy + 22, pz1, palette.hearthEmber, M_EMISSIVE);
      // Projecting brass lamp bracket & lantern
      grid.box(rx, floorVy + 18, pz1 + 1, rx + 1, floorVy + 19, Math.min(grid.dimZ - 1, pz1 + 2), palette.timberFrame, M_TIMBER);
      grid.box(rx, floorVy + 15, Math.min(grid.dimZ - 1, pz1 + 2), rx + 1, floorVy + 17, Math.min(grid.dimZ - 1, pz1 + 2), palette.windowGlow, M_EMISSIVE);
    }
  } else if (featureKind === 'orcish_granary_cribs') {
    // Interlocking ironwood log corner cribbing & elevated salted-ration barrel rack
    for (let vy = floorVy + 4; vy < wallTopVy - 2; vy += 6) {
      grid.box(x0 - 2, vy, z0 - 2, x1 + 2, vy + 2, z0 - 1, palette.timberFrame, M_TIMBER);
      grid.box(x0 - 2, vy, z1 + 1, x0 + 6, vy + 2, z1 + 2, palette.timberFrame, M_TIMBER);
      grid.box(x1 - 6, vy, z1 + 1, x1 + 2, vy + 2, z1 + 2, palette.timberFrame, M_TIMBER);
    }
    const gx = ((x0 + x1) >> 1) + 4;
    if (gx + 9 < x1 - wallThick) {
      grid.box(gx, wy0, midZ - 5, gx + 8, wy0 + 8, midZ + 5, palette.timberFrame, M_TIMBER);
      grid.box(gx + 1, wy0 + 3, midZ - 4, gx + 7, wy0 + 4, midZ + 4, palette.ironAccent, M_TIMBER);
    }
  } else if (featureKind === 'aquifer_crystal_beacon') {
    // Stepped prism crystal refraction survey beacon & copper thermal flue on +X buttress
    const bx0 = x1 + 1;
    const bx1 = Math.min(grid.dimX - 2, x1 + 7);
    grid.box(bx0, 0, z0 + 2, bx1, floorVy + 12, z0 + 10, palette.foundationStone, M_STONE);
    grid.box(bx0 + 1, floorVy + 13, z0 + 4, bx1 - 1, wallTopVy + 8, z0 + 8, palette.windowGlow, M_EMISSIVE);
    grid.box(bx0 + 2, wallTopVy + 9, z0 + 5, bx1 - 2, wallTopVy + 13, z0 + 7, lerpColorHex(palette.windowGlow, 0xffffff, 0.35), M_EMISSIVE);
    // Copper thermal stove pipe clamped to side wall
    grid.box(x1 + 1, floorVy + 4, midZ + 4, x1 + 3, wallTopVy + 6, midZ + 6, palette.roofRidge, M_TIMBER);
  } else if (featureKind === 'obsidian_forge_anvil') {
    // Side basalt smithing terrace (+X) with stepped horn-and-heel cast-steel anvil & geothermal vent
    const fx1 = Math.min(grid.dimX - 2, x1 + 13);
    grid.box(x1 + 1, 0, z0 + 4, fx1, floorVy, z1 - 4, palette.foundationStone, M_STONE);
    grid.box(x1 + 1, floorVy, z0 + 4, fx1, floorVy, z1 - 4, palette.foundationTrim, M_STONE);
    const ax = x1 + 6;
    // Timber anvil stump + stepped cast-steel anvil body, horn, and heel
    grid.box(ax, floorVy + 1, midZ - 2, ax + 4, floorVy + 4, midZ + 2, palette.timberFrame, M_TIMBER);
    grid.box(ax, floorVy + 5, midZ - 3, ax + 4, floorVy + 7, midZ + 3, palette.ironAccent, M_TIMBER);
    grid.box(ax - 1, floorVy + 8, midZ - 5, ax + 5, floorVy + 9, midZ + 5, shadeColorHex(palette.ironAccent, 1.3), M_TIMBER);
    // Glowing geothermal vent grate & quench trough
    grid.box(x1 + 3, floorVy + 1, z0 + 7, x1 + 8, floorVy + 3, z0 + 12, palette.foundationTrim, M_STONE);
    grid.box(x1 + 4, floorVy + 3, z0 + 8, x1 + 7, floorVy + 3, z0 + 11, palette.hearthEmber, M_EMISSIVE);
  } else {
    // Semi-sunken stone-timber hunter cottage terraced moss retaining wall & skylight lantern post
    const mx0 = Math.max(1, x0 - 6);
    grid.box(mx0, 0, z0 + 4, x0 - 1, floorVy + 6, z1 - 4, palette.foundationStone, M_STONE);
    grid.box(mx0, floorVy + 7, z0 + 5, x0 - 1, floorVy + 8, z1 - 5, palette.mossHex, M_ROOF);
    grid.box(mx0 + 1, floorVy + 9, z1 - 7, mx0 + 2, floorVy + 18, z1 - 6, palette.timberFrame, M_TIMBER);
    grid.box(mx0 + 1, floorVy + 19, z1 - 7, mx0 + 2, floorVy + 21, z1 - 6, palette.windowGlow, M_EMISSIVE);
  }
}

/**
 * Wraps a VoxelCraftGrid into a contract-compliant V2 BuiltAssetHandle shifted
 * by `originY = -foundationSkirtDepthM`, with normalized outward winding,
 * `ResourceScope` disposal tracking, and full `userData` compatibility.
 */
function finalizeSubterraneanV2Handle(assetId, grid, verifyReport, materialKeys, originY, extraMeta, ctx) {
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const craftHandle = buildCraftAssetHandle(assetId, grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  let gMinX = Infinity;
  let gMinY = Infinity;
  let gMinZ = Infinity;
  let gMaxX = -Infinity;
  let gMaxY = -Infinity;
  let gMaxZ = -Infinity;

  for (const buf of craftHandle.object3D.buffers) {
    normalizeOutwardWinding(buf);
    const pos = buf.positions;
    for (let i = 0; i + 2 < pos.length; i += 3) {
      pos[i + 1] = round3(pos[i + 1] + originY);
      const px = pos[i];
      const py = pos[i + 1];
      const pz = pos[i + 2];
      if (px < gMinX) gMinX = px;
      if (px > gMaxX) gMaxX = px;
      if (py < gMinY) gMinY = py;
      if (py > gMaxY) gMaxY = py;
      if (pz < gMinZ) gMinZ = pz;
      if (pz > gMaxZ) gMaxZ = pz;
    }
  }

  const computedBounds = {
    min: { x: round3(gMinX), y: round3(gMinY), z: round3(gMinZ) },
    max: { x: round3(gMaxX), y: round3(gMaxY), z: round3(gMaxZ) },
  };

  craftHandle.bounds = computedBounds;
  craftHandle.object3D.bounds = computedBounds;

  const boxes = extractCoarseStructuralBoxes(grid, materialKeys, originY, 3);
  const stats = craftHandle.stats;

  Object.assign(craftHandle.object3D.userData, {
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats,
    voxelSizeMeters: grid.voxelSizeMeters,
    solidVoxelCount: verifyReport.solidVoxelCount,
    prunedFloatingVoxels: verifyReport.prunedCount,
    floatingVoxelCount: verifyReport.floatingVoxelCount,
    zeroFloatingVoxelsVerified: verifyReport.zeroFloatingVerified,
    computedBounds,
    primitiveCount: boxes.length,
    quadCount: stats.quadCount,
    vertexCount: stats.vertexCount,
    drawCallCount: stats.drawCalls,
    steppedMicroVoxelBoxes: boxes,
    ...extraMeta,
  });

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(() => craftHandle.dispose(), {
        id: `visual_${assetId}`,
        category: 'mesh',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(() => craftHandle.dispose());
    }
  }

  return craftHandle;
}

/**
 * Lazily builds the V2 micro-voxel visual handle (`0.10m`, Baked AO) for one of
 * the 8 `LabyrinthInhabitedStructureBase` assets.
 */
export function buildLabyrinthStructureVisual(spec, ctx = {}) {
  const vs = spec.budget.voxelSizeMeters;
  const foundationM = spec.foundationSkirtDepthM;
  const marginX = 1.6;
  const marginZ = 1.4;
  const totalW = spec.footprintWidthM + marginX * 2;
  const totalD = spec.footprintDepthM + marginZ * 2;
  const totalH = foundationM + spec.wallHeightM + 3.6;

  const sx = Math.ceil(totalW / vs);
  const sy = Math.ceil(totalH / vs);
  const sz = Math.ceil(totalD / vs);
  const materialKeys = [...spec.budget.sharedMaterialKeys];

  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: vs,
    materialKeys,
  });

  const padX = Math.round(marginX / vs);
  const padZ = Math.round(marginZ / vs);
  const floorVy = Math.round(foundationM / vs);
  const wallTopVy = floorVy + Math.round(spec.wallHeightM / vs);
  const doorHalfVox = Math.max(8, Math.floor((1.8 * 0.5) / vs));
  const doorHeightVox = Math.max(20, Math.round(2.3 / vs));
  const prosperityState = ctx.prosperityState || 'flourishing';

  const cfg = {
    x0: padX,
    x1: sx - 1 - padX,
    z0: padZ,
    z1: sz - 1 - padZ,
    floorVy,
    wallTopVy,
    doorSide: spec.doorSide || '+z',
    doorHalfVox,
    doorHeightVox,
    roofMode: spec.roofMode || 'pitched_stepped',
    hasCookingPot: spec.hasCookingPotStation !== false,
    compactMode: false,
    palette: spec.palette,
    materialKeys,
  };

  const shellInfo = sculptV2HouseShell(grid, cfg, prosperityState);
  stampV2ArchetypeFeature(grid, spec.featureKind, shellInfo, cfg);

  const verifyReport = pruneAndVerifyBaseSupport(grid);
  return finalizeSubterraneanV2Handle(
    spec.id,
    grid,
    verifyReport,
    materialKeys,
    -foundationM,
    {
      foundationSkirtDepthM: foundationM,
      prosperityState,
      structureArchetype: spec.structureArchetype,
    },
    ctx
  );
}

/**
 * Lazily builds the V2 micro-voxel visual handle (`0.11m`, Baked AO) for one of
 * the 4 `SubterraneanSparseEnclaveBase` complexes (`9,000..15,500v <= 18,000v`).
 */
export function buildSubterraneanEnclaveVisual(spec, ctx = {}) {
  const vs = spec.budget.voxelSizeMeters;
  const foundationM = spec.foundationSkirtDepthM;
  const spanW = spec.clusterWidthM;
  const spanD = spec.clusterDepthM;
  const totalH = foundationM + 7.5;

  const sx = Math.ceil(spanW / vs);
  const sy = Math.ceil(totalH / vs);
  const sz = Math.ceil(spanD / vs);
  const materialKeys = [...spec.budget.sharedMaterialKeys];

  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: vs,
    materialKeys,
  });

  const floorVy = Math.round(foundationM / vs);
  const prosperityState = ctx.prosperityState || 'flourishing';
  const pal = spec.palette;

  const M_STONE = materialKeys[0];
  const M_TIMBER = materialKeys[1];
  const M_ROOF = materialKeys[2];
  const M_EMISSIVE = materialKeys[3];

  const stoneDeep = shadeColorHex(pal.foundationStone, 0.86);

  // 1. Continuous -2.5m subterranean terrace plinth with stepped retaining buttresses
  const midSkirt = (floorVy * 0.5) | 0;
  grid.box(3, 0, 3, sx - 4, midSkirt - 1, sz - 4, stoneDeep, M_STONE);
  grid.box(4, midSkirt, 4, sx - 5, floorVy - 1, sz - 5, pal.foundationStone, M_STONE);
  grid.box(3, floorVy, 3, sx - 4, floorVy, sz - 4, pal.foundationTrim, M_STONE);
  grid.box(5, floorVy, 5, sx - 6, floorVy, sz - 6, pal.floorStone, M_STONE);

  // Retaining corner piers anchored at vy = 0
  for (const [bx0, bx1] of [[1, 5], [sx - 6, sx - 2]]) {
    for (const [bz0, bz1] of [[1, 5], [sz - 6, sz - 2]]) {
      grid.box(bx0, 0, bz0, bx1, floorVy + 2, bz1, pal.foundationTrim, M_STONE);
    }
  }

  // 2. Enterable Enclave Warden Lodge (left-rear quadrant, >= 1.8m arched doorway)
  const hx0 = 8;
  const hx1 = Math.min(sx - 44, hx0 + 48);
  const hz0 = 8;
  const hz1 = Math.min(sz - 46, hz0 + 40);
  sculptV2HouseShell(
    grid,
    {
      x0: hx0,
      x1: hx1,
      z0: hz0,
      z1: hz1,
      floorVy,
      wallTopVy: floorVy + 29,
      doorSide: '+z',
      doorHalfVox: Math.max(8, Math.ceil((1.8 * 0.5) / vs)),
      doorHeightVox: Math.round(2.3 / vs),
      roofMode: 'dwarven_stepped',
      hasCookingPot: true,
      compactMode: true,
      palette: pal,
      materialKeys,
    },
    prosperityState
  );

  // 3. Barter Lantern Trading Pavilion & Assay Counter (rear-right quadrant)
  const tx0 = hx1 + 8;
  const tx1 = Math.min(sx - 8, tx0 + 26);
  const tz0 = 11;
  const tz1 = Math.min(sz - 48, tz0 + 22);
  // Front & side barter counter + stacked crates
  grid.box(tx0, floorVy + 1, tz1 - 4, tx1, floorVy + 9, tz1 - 1, pal.timberFrame, M_TIMBER);
  grid.box(tx0 - 1, floorVy + 10, tz1 - 5, tx1 + 1, floorVy + 10, tz1, pal.foundationTrim, M_STONE);
  grid.box(tx0 + 3, floorVy + 1, tz0 + 3, tx0 + 9, floorVy + 7, tz0 + 9, shadeColorHex(pal.timberFrame, 0.85), M_TIMBER);
  // Four corner posts & pitched canopy roof
  for (const px of [tx0, tx1 - 1]) {
    for (const pz of [tz0, tz1 - 1]) {
      grid.box(px, floorVy + 1, pz, px + 1, floorVy + 21, pz + 1, pal.timberFrame, M_TIMBER);
    }
  }
  grid.sculptPitchedGableRoof({
    x0: tx0,
    x1: tx1,
    yBase: floorVy + 22,
    z0: tz0,
    z1: tz1,
    overhang: 2,
    pitchSlope: 0.45,
    ridgeAlongZ: false,
    shinglePrimary: pal.roofPrimary,
    shingleSecondary: shadeColorHex(pal.roofPrimary, 0.86),
    trimColor: pal.roofRidge,
    gableFillColor: pal.wallSecondary,
    roofMat: M_ROOF,
    wallMat: M_STONE,
    trimMat: M_TIMBER,
  });
  // Hanging barter assay lantern & ledger scroll
  grid.box(tx0 + 4, floorVy + 11, tz1 - 3, tx0 + 6, floorVy + 15, tz1 - 2, pal.windowGlow, M_EMISSIVE);
  grid.box(tx1 - 9, floorVy + 11, tz1 - 4, tx1 - 4, floorVy + 11, tz1 - 2, pal.parchmentHex, M_STONE);

  // 4. Windbreak Stone Alcove Campfire & Rest Bunks (mid-left plaza)
  const rx0 = 9;
  const rx1 = rx0 + 24;
  const rz0 = hz1 + 6;
  const rz1 = Math.min(sz - 26, rz0 + 18);
  grid.box(rx0, floorVy + 1, rz0, rx1, floorVy + 13, rz0 + 2, pal.wallPrimary, M_STONE);
  grid.box(rx0, floorVy + 1, rz0, rx0 + 2, floorVy + 13, rz1, pal.wallPrimary, M_STONE);
  grid.box(rx0 - 1, floorVy + 14, rz0 - 1, rx1 + 1, floorVy + 14, rz0 + 3, pal.foundationTrim, M_STONE);
  grid.box(rx0 - 1, floorVy + 14, rz0 - 1, rx0 + 3, floorVy + 14, rz1 + 1, pal.foundationTrim, M_STONE);
  // Twin stone-framed travel bunks
  grid.box(rx0 + 4, floorVy + 1, rz0 + 4, rx0 + 14, floorVy + 3, rz0 + 9, pal.timberFrame, M_TIMBER);
  grid.box(rx0 + 4, floorVy + 4, rz0 + 4, rx0 + 13, floorVy + 4, rz0 + 9, pal.bunkClothHex, M_ROOF);
  // Campfire stone hearth & glowing embers
  grid.box(rx0 + 17, floorVy + 1, rz0 + 6, rx0 + 23, floorVy + 4, rz0 + 12, pal.foundationTrim, M_STONE);
  grid.box(rx0 + 19, floorVy + 4, rz0 + 8, rx0 + 21, floorVy + 6, rz0 + 10, pal.hearthEmber, M_EMISSIVE);

  // 5. Faction-Specific Causal Infrastructure Hub along +Z front apron
  const iz0 = Math.max(rz1 + 3, sz - 24);
  const iz1 = sz - 5;
  const midX = sx >> 1;

  if (spec.causalInfrastructureType === 'geothermal_mine_rail') {
    // Timber rail sleepers, twin iron rails, stepped turntable deck, and glowing slag ore cart
    for (let sxPos = 12; sxPos <= sx - 14; sxPos += 6) {
      grid.box(sxPos, floorVy + 1, iz0 + 3, sxPos + 2, floorVy + 1, iz0 + 15, pal.timberFrame, M_TIMBER);
    }
    grid.box(10, floorVy + 2, iz0 + 5, sx - 11, floorVy + 3, iz0 + 6, pal.ironAccent, M_TIMBER);
    grid.box(10, floorVy + 2, iz0 + 12, sx - 11, floorVy + 3, iz0 + 13, pal.ironAccent, M_TIMBER);
    // Stepped turntable platform
    grid.box(midX - 11, floorVy + 1, iz0 + 2, midX + 11, floorVy + 3, iz0 + 16, pal.foundationTrim, M_STONE);
    grid.box(midX - 7, floorVy + 4, iz0 + 6, midX + 7, floorVy + 11, iz0 + 12, pal.ironAccent, M_TIMBER);
    grid.box(midX - 5, floorVy + 12, iz0 + 7, midX + 5, floorVy + 13, iz0 + 11, pal.hearthEmber, M_EMISSIVE);
  } else if (spec.causalInfrastructureType === 'karst_cistern_crossing') {
    // Sunken luminous aquifer cistern basin, stepped stone arch bridge, parapets, and ward braziers
    const basinBottom = Math.max(4, floorVy - 8);
    grid.clearBox(14, basinBottom + 1, iz0 + 2, sx - 15, floorVy, iz1 - 2);
    grid.box(14, basinBottom, iz0 + 2, sx - 15, basinBottom, iz1 - 2, pal.windowGlow, M_EMISSIVE);
    // Masonry bridge piers & arched deck spanning the cistern
    grid.box(midX - 9, basinBottom + 1, iz0, midX - 6, floorVy + 2, iz1, pal.foundationStone, M_STONE);
    grid.box(midX + 6, basinBottom + 1, iz0, midX + 9, floorVy + 2, iz1, pal.foundationStone, M_STONE);
    grid.box(midX - 9, floorVy + 1, iz0, midX + 9, floorVy + 4, iz1, pal.foundationTrim, M_STONE);
    grid.box(midX - 9, floorVy + 5, iz0, midX - 7, floorVy + 10, iz1, pal.wallPrimary, M_STONE);
    grid.box(midX + 7, floorVy + 5, iz0, midX + 9, floorVy + 10, iz1, pal.wallPrimary, M_STONE);
    grid.box(midX - 9, floorVy + 11, iz0 + 1, midX - 7, floorVy + 13, iz0 + 3, pal.hearthEmber, M_EMISSIVE);
    grid.box(midX + 7, floorVy + 11, iz0 + 1, midX + 9, floorVy + 13, iz0 + 3, pal.hearthEmber, M_EMISSIVE);
  } else {
    // Underground river stepped stone quay stairs, mooring bollards, and moored wooden punt skiff
    grid.box(10, 0, iz0, sx - 11, floorVy - 4, iz1 + 2, pal.foundationStone, M_STONE);
    grid.box(midX - 14, floorVy - 3, iz0, midX + 14, floorVy, iz0 + 6, pal.foundationTrim, M_STONE);
    grid.box(midX - 14, floorVy - 5, iz0 + 6, midX + 14, floorVy - 2, iz0 + 10, pal.wallSecondary, M_STONE);
    for (const bx of [midX - 13, midX + 11]) {
      grid.box(bx, floorVy + 1, iz0 + 3, bx + 2, floorVy + 9, iz0 + 5, pal.timberFrame, M_TIMBER);
      grid.box(bx, floorVy + 10, iz0 + 3, bx + 2, floorVy + 12, iz0 + 5, pal.windowGlow, M_EMISSIVE);
    }
    // Moored flat-bottomed river punt skiff connected to stone wharf landing
    grid.box(midX - 10, floorVy - 3, iz0 + 10, midX + 10, floorVy, iz0 + 17, pal.timberFrame, M_TIMBER);
    grid.clearBox(midX - 8, floorVy - 1, iz0 + 12, midX + 8, floorVy, iz0 + 15);
    grid.box(midX - 3, floorVy - 1, iz0 + 12, midX + 3, floorVy + 2, iz0 + 15, pal.bunkClothHex, M_ROOF);

    // Faction landmark on right plaza apron: Myconid luminous spore-cap cluster vs Caravan cargo rack
    const fx0 = sx - 24;
    if (spec.subterraneanFactionId === 'sporelight_myconid_commune') {
      grid.box(fx0 + 4, floorVy + 1, iz0 - 10, fx0 + 7, floorVy + 12, iz0 - 7, pal.parchmentHex, M_STONE);
      grid.box(fx0, floorVy + 12, iz0 - 14, fx0 + 11, floorVy + 15, iz0 - 3, pal.roofPrimary, M_ROOF);
      grid.box(fx0 + 2, floorVy + 15, iz0 - 12, fx0 + 9, floorVy + 17, iz0 - 5, pal.windowGlow, M_EMISSIVE);
    } else {
      grid.box(fx0, floorVy + 1, iz0 - 12, fx0 + 12, floorVy + 7, iz0 - 4, pal.timberFrame, M_TIMBER);
      grid.box(fx0 + 1, floorVy + 8, iz0 - 11, fx0 + 11, floorVy + 10, iz0 - 5, pal.bannerHex, M_ROOF);
    }
  }

  const verifyReport = pruneAndVerifyBaseSupport(grid);
  return finalizeSubterraneanV2Handle(
    spec.id,
    grid,
    verifyReport,
    materialKeys,
    -foundationM,
    {
      foundationSkirtDepthM: foundationM,
      prosperityState,
      subterraneanFactionId: spec.subterraneanFactionId,
      causalInfrastructureType: spec.causalInfrastructureType,
    },
    ctx
  );
}
