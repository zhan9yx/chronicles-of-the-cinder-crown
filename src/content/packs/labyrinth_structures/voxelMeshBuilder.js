/**
 * @file src/content/packs/labyrinth_structures/voxelMeshBuilder.js
 * Lazy procedural micro-voxel volume builder, 6-neighborhood BFS zero-floating
 * verifier, 3D greedy box reducer, and 2D exposed-face greedy quad mesher for
 * Track C C1-06 subterranean inhabited structures and sparse faction enclaves.
 */

import { ArchitecturalBuildingBase } from '../../../registry/PolymorphicBaseClasses.js';

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

function packVoxel(rgbHex, matSlot = 0) {
  const cleanRgb = (Number(rgbHex) >>> 0) & 0xffffff;
  const cleanMat = (Number(matSlot) >>> 0) & 0x7f;
  return ((cleanMat + 1) << 24) | cleanRgb;
}

function unpackRgb(cell) {
  return cell & 0xffffff;
}

function unpackMatSlot(cell) {
  return ((cell >>> 24) & 0x7f) - 1;
}

function hexToNormalizedRgb(hex) {
  return [
    ((hex >>> 16) & 0xff) / 255,
    ((hex >>> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

export class MicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize, originX, originY, originZ) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.originX = Number(originX);
    this.originY = Number(originY);
    this.originZ = Number(originZ);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(vx, vy, vz) {
    return (
      vx >= 0 &&
      vx < this.sx &&
      vy >= 0 &&
      vy < this.sy &&
      vz >= 0 &&
      vz < this.sz
    );
  }

  index(vx, vy, vz) {
    return vy * this.strideY + vz * this.strideZ + vx;
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  set(vx, vy, vz, rgbHex, matSlot = 0) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = this.index(vx, vy, vz);
    if (!rgbHex) {
      this.data[idx] = 0;
    } else {
      this.data[idx] = packVoxel(rgbHex, matSlot);
    }
  }

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = 0) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const packed = rgbHex ? packVoxel(rgbHex, matSlot) : 0;
    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = yOff + vz * this.strideZ + ax0;
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.data[idx] = packed;
          idx += 1;
        }
      }
    }
  }
}

/**
 * Runs ArchitecturalBuildingBase 6-connected ground pruning from vy = 0
 * (the -2.4m foundation skirt base) and performs an independent 6-connected BFS
 * verification pass to guarantee zero unsupported floating voxels.
 */
export function pruneAndVerifySixConnectedSupport(vol) {
  const prunedCount = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);

  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseSliceCount = sx * sz;
  for (let i = 0; i < baseSliceCount; i += 1) {
    if (data[i] !== 0) {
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
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vx + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let solidVoxelCount = 0;
  let floatingVoxelCount = 0;
  let minVy = sy;
  let maxVy = -1;
  let minVx = sx;
  let maxVx = -1;
  let minVz = sz;
  let maxVz = -1;

  for (let vy = 0; vy < sy; vy += 1) {
    const yOff = vy * strideY;
    for (let vz = 0; vz < sz; vz += 1) {
      const zOff = yOff + vz * strideZ;
      for (let vx = 0; vx < sx; vx += 1) {
        const idx = zOff + vx;
        if (data[idx] !== 0) {
          solidVoxelCount += 1;
          if (!visited[idx]) {
            floatingVoxelCount += 1;
          }
          if (vy < minVy) minVy = vy;
          if (vy > maxVy) maxVy = vy;
          if (vx < minVx) minVx = vx;
          if (vx > maxVx) maxVx = vx;
          if (vz < minVz) minVz = vz;
          if (vz > maxVz) maxVz = vz;
        }
      }
    }
  }

  if (solidVoxelCount === 0) {
    throw new Error('[voxelMeshBuilder] Volume contains zero solid voxels');
  }
  if (floatingVoxelCount !== 0) {
    throw new Error(`[voxelMeshBuilder] Found ${floatingVoxelCount} floating voxels after 6-BFS verification`);
  }

  const vs = vol.voxelSize;
  const computedBounds = {
    min: {
      x: Math.round((vol.originX + minVx * vs) * 1000) / 1000,
      y: Math.round((vol.originY + minVy * vs) * 1000) / 1000,
      z: Math.round((vol.originZ + minVz * vs) * 1000) / 1000,
    },
    max: {
      x: Math.round((vol.originX + (maxVx + 1) * vs) * 1000) / 1000,
      y: Math.round((vol.originY + (maxVy + 1) * vs) * 1000) / 1000,
      z: Math.round((vol.originZ + (maxVz + 1) * vs) * 1000) / 1000,
    },
  };

  return {
    prunedCount,
    floatingVoxelCount,
    solidVoxelCount,
    zeroFloatingVerified: floatingVoxelCount === 0,
    computedBounds,
  };
}

/**
 * Merges contiguous identical voxel cells into maximal 3D stepped micro-voxel boxes.
 */
export function extractGreedyMicroVoxelBoxes(vol, materialKeys) {
  const { sx, sy, sz, strideZ, strideY, data, voxelSize, originX, originY, originZ } = vol;
  const consumed = new Uint8Array(sx * sy * sz);
  const boxes = [];

  for (let vy = 0; vy < sy; vy += 1) {
    for (let vz = 0; vz < sz; vz += 1) {
      for (let vx = 0; vx < sx; vx += 1) {
        const startIdx = vy * strideY + vz * strideZ + vx;
        if (consumed[startIdx]) continue;
        const cell = data[startIdx];
        if (cell === 0) continue;

        let endX = vx;
        while (endX + 1 < sx) {
          const idx = vy * strideY + vz * strideZ + (endX + 1);
          if (consumed[idx] || data[idx] !== cell) break;
          endX += 1;
        }

        let endZ = vz;
        outerZ: while (endZ + 1 < sz) {
          for (let tx = vx; tx <= endX; tx += 1) {
            const idx = vy * strideY + (endZ + 1) * strideZ + tx;
            if (consumed[idx] || data[idx] !== cell) break outerZ;
          }
          endZ += 1;
        }

        let endY = vy;
        outerY: while (endY + 1 < sy) {
          for (let tz = vz; tz <= endZ; tz += 1) {
            for (let tx = vx; tx <= endX; tx += 1) {
              const idx = (endY + 1) * strideY + tz * strideZ + tx;
              if (consumed[idx] || data[idx] !== cell) break outerY;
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

        const matSlot = Math.max(0, Math.min(materialKeys.length - 1, unpackMatSlot(cell)));
        boxes.push({
          materialKey: materialKeys[matSlot],
          colorHex: unpackRgb(cell),
          min: {
            x: Math.round((originX + vx * voxelSize) * 1000) / 1000,
            y: Math.round((originY + vy * voxelSize) * 1000) / 1000,
            z: Math.round((originZ + vz * voxelSize) * 1000) / 1000,
          },
          max: {
            x: Math.round((originX + (endX + 1) * voxelSize) * 1000) / 1000,
            y: Math.round((originY + (endY + 1) * voxelSize) * 1000) / 1000,
            z: Math.round((originZ + (endZ + 1) * voxelSize) * 1000) / 1000,
          },
        });
      }
    }
  }

  return boxes;
}

/**
 * Extracts exposed 2D greedy quads across all 6 faces grouped by sharedMaterialKey.
 */
export function extractGreedyExposedQuads(vol, materialKeys) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const origins = [vol.originX, vol.originY, vol.originZ];
  const vs = vol.voxelSize;

  const accumByMat = materialKeys.map((key) => ({
    materialKey: key,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const posCoord = [0, 0, 0];
  const nbrCoord = [0, 0, 0];

  for (const dir of FACE_DIRS) {
    const { axis, step, normal, uAxis, vAxis, flipWinding } = dir;
    const sliceDepth = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const mask = new Uint32Array(uLen * vLen);

    for (let d = 0; d < sliceDepth; d += 1) {
      mask.fill(0);
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          posCoord[axis] = d;
          posCoord[uAxis] = u;
          posCoord[vAxis] = v;
          const cell = vol.get(posCoord[0], posCoord[1], posCoord[2]);
          if (cell === 0) continue;

          nbrCoord[0] = posCoord[0];
          nbrCoord[1] = posCoord[1];
          nbrCoord[2] = posCoord[2];
          nbrCoord[axis] = d + step;
          const neighbor = vol.get(nbrCoord[0], nbrCoord[1], nbrCoord[2]);
          if (neighbor === 0) {
            mask[v * uLen + u] = cell;
          }
        }
      }

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          const cell = mask[v * uLen + u];
          if (cell === 0) continue;

          let w = 1;
          while (u + w < uLen && mask[v * uLen + (u + w)] === cell) {
            w += 1;
          }

          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              if (mask[(v + h) * uLen + (u + k)] !== cell) break outerH;
            }
            h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            for (let du = 0; du < w; du += 1) {
              mask[(v + dv) * uLen + (u + du)] = 0;
            }
          }

          const matSlot = Math.max(0, Math.min(materialKeys.length - 1, unpackMatSlot(cell)));
          const batch = accumByMat[matSlot];
          const rgb = hexToNormalizedRgb(unpackRgb(cell));
          const planeCoord = origins[axis] + (step > 0 ? d + 1 : d) * vs;
          const u0 = origins[uAxis] + u * vs;
          const u1 = origins[uAxis] + (u + w) * vs;
          const v0 = origins[vAxis] + v * vs;
          const v1 = origins[vAxis] + (v + h) * vs;

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          corners[0][axis] = planeCoord;
          corners[0][uAxis] = u0;
          corners[0][vAxis] = v0;

          corners[1][axis] = planeCoord;
          corners[1][uAxis] = u1;
          corners[1][vAxis] = v0;

          corners[2][axis] = planeCoord;
          corners[2][uAxis] = u1;
          corners[2][vAxis] = v1;

          corners[3][axis] = planeCoord;
          corners[3][uAxis] = u0;
          corners[3][vAxis] = v1;

          const baseVertex = batch.positions.length / 3;
          for (let c = 0; c < 4; c += 1) {
            batch.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            batch.normals.push(normal[0], normal[1], normal[2]);
            batch.colors.push(rgb[0], rgb[1], rgb[2]);
          }
          if (flipWinding) {
            batch.indices.push(
              baseVertex,
              baseVertex + 2,
              baseVertex + 1,
              baseVertex,
              baseVertex + 3,
              baseVertex + 2
            );
          } else {
            batch.indices.push(
              baseVertex,
              baseVertex + 1,
              baseVertex + 2,
              baseVertex,
              baseVertex + 2,
              baseVertex + 3
            );
          }
          batch.quadCount += 1;
        }
      }
    }
  }

  const batches = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (const b of accumByMat) {
    if (b.quadCount === 0) continue;
    const vertCount = b.positions.length / 3;
    totalVertices += vertCount;
    totalQuads += b.quadCount;
    batches.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount: vertCount,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: new Uint32Array(b.indices),
    });
  }

  return {
    batches,
    totalVertices,
    totalQuads,
    drawCallCount: batches.length,
  };
}

function applyHouseShell(vol, cfg, prosperityState) {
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
    palette,
  } = cfg;

  const MAT_STONE = 0;
  const MAT_TIMBER_IRON = 1;
  const MAT_ROOF = 2;
  const MAT_EMISSIVE = 3;

  // 1. Solid -2.4m+ stone foundation plinth skirt from vy = 0 up to floorVy - 1
  vol.box(x0 - 1, 0, z0 - 1, x1 + 1, floorVy - 1, z1 + 1, palette.foundationStone, MAT_STONE);
  // Corner stepped masonry buttresses anchored at vy = 0
  const buttressTop = Math.max(2, floorVy - 2);
  vol.box(x0 - 2, 0, z0 - 2, x0, buttressTop, z0, palette.foundationTrim, MAT_STONE);
  vol.box(x1, 0, z0 - 2, x1 + 2, buttressTop, z0, palette.foundationTrim, MAT_STONE);
  vol.box(x0 - 2, 0, z1, x0, buttressTop, z1 + 2, palette.foundationTrim, MAT_STONE);
  vol.box(x1, 0, z1, x1 + 2, buttressTop, z1 + 2, palette.foundationTrim, MAT_STONE);

  // Foundation trim collar & walkable interior floor slab at floorVy (local y = 0)
  vol.box(x0 - 1, floorVy, z0 - 1, x1 + 1, floorVy, z1 + 1, palette.foundationTrim, MAT_STONE);
  vol.box(x0 + 1, floorVy, z0 + 1, x1 - 1, floorVy, z1 - 1, palette.floorStone, MAT_STONE);

  // 2. Hollow structural walls (2 voxels thick)
  const wallThick = 2;
  const wy0 = floorVy + 1;
  vol.box(x0, wy0, z0, x1, wallTopVy, z1, palette.wallPrimary, MAT_STONE);
  vol.box(
    x0 + wallThick,
    wy0,
    z0 + wallThick,
    x1 - wallThick,
    wallTopVy,
    z1 - wallThick,
    0
  );

  // Corner timber/quoin pilasters & top plate ring
  vol.box(x0, wy0, z0, x0 + 1, wallTopVy, z0 + 1, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(x1 - 1, wy0, z0, x1, wallTopVy, z0 + 1, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(x0, wy0, z1 - 1, x0 + 1, wallTopVy, z1, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(x1 - 1, wy0, z1 - 1, x1, wallTopVy, z1, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(x0, wallTopVy, z0, x1, wallTopVy, z0, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(x0, wallTopVy, z1, x1, wallTopVy, z1, palette.timberFrame, MAT_TIMBER_IRON);

  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  // 3. Carve 1.25m+ clear doorway & timber lintel + entry threshold step
  const doorTopVy = Math.min(wallTopVy - 2, wy0 + doorHeightVox - 1);
  if (doorSide === '+x') {
    vol.box(x1 - wallThick, wy0, midZ - doorHalfVox, x1 + 1, doorTopVy, midZ + doorHalfVox, 0);
    vol.box(
      x1 - wallThick,
      doorTopVy + 1,
      midZ - doorHalfVox - 1,
      x1,
      doorTopVy + 1,
      midZ + doorHalfVox + 1,
      palette.timberFrame,
      MAT_TIMBER_IRON
    );
  } else {
    vol.box(midX - doorHalfVox, wy0, z1 - wallThick, midX + doorHalfVox, doorTopVy, z1 + 1, 0);
    vol.box(
      midX - doorHalfVox - 1,
      doorTopVy + 1,
      z1 - wallThick,
      midX + doorHalfVox + 1,
      doorTopVy + 1,
      z1,
      palette.timberFrame,
      MAT_TIMBER_IRON
    );
  }

  // 4. Warm glowing windows on side and rear elevations
  const winGlow = prosperityState === 'ruined' ? palette.timberFrame : palette.windowGlow;
  const winMat = prosperityState === 'ruined' ? MAT_TIMBER_IRON : MAT_EMISSIVE;
  const winY0 = wy0 + 4;
  const winY1 = Math.min(wallTopVy - 3, winY0 + 3);
  if (winY1 >= winY0) {
    vol.box(midX - 2, winY0, z0, midX + 2, winY1, z0 + 1, winGlow, winMat);
    vol.box(x0, winY0, midZ - 2, x0 + 1, winY1, midZ + 2, winGlow, winMat);
    if (doorSide !== '+x') {
      vol.box(x1 - 1, winY0, midZ - 2, x1, winY1, midZ + 2, winGlow, winMat);
    }
    if (x1 - x0 >= 24 && doorSide !== '+x') {
      vol.box(x0 + 4, winY0, z1 - 1, x0 + 6, winY1, z1, winGlow, winMat);
      vol.box(x1 - 6, winY0, z1 - 1, x1 - 4, winY1, z1, winGlow, winMat);
    }
  }

  // 5. Stepped micro-voxel gable roof (zero smooth slopes)
  const overhang = roofMode === 'dwarven_stepped' ? 0 : 1;
  const halfSpan = ((z1 - z0) >> 1) + overhang;
  const steps = Math.max(3, Math.min(8, Math.floor(halfSpan * 0.6)));
  const roofBaseVy = wallTopVy + 1;

  for (let i = 0; i < steps; i += 1) {
    const inset = Math.round((i / steps) * (halfSpan - 1));
    const rzA = z0 - overhang + inset;
    const rzB = z1 + overhang - inset;
    const ry = roofBaseVy + i;
    if (rzB - rzA > 2) {
      vol.box(x0, ry, rzA + 1, x0 + 1, ry, rzB - 1, palette.wallSecondary, MAT_STONE);
      vol.box(x1 - 1, ry, rzA + 1, x1, ry, rzB - 1, palette.wallSecondary, MAT_STONE);
    }
    vol.box(x0 - overhang, ry, rzA, x1 + overhang, ry, Math.min(rzB, rzA + 2), palette.roofPrimary, MAT_ROOF);
    vol.box(x0 - overhang, ry, Math.max(rzA, rzB - 2), x1 + overhang, ry, rzB, palette.roofPrimary, MAT_ROOF);
  }
  const ridgeVy = roofBaseVy + steps;
  vol.box(x0 - overhang, ridgeVy - 1, midZ - 2, x1 + overhang, ridgeVy, midZ + 2, palette.roofRidge, MAT_ROOF);

  // 6. Corner masonry hearth, chimney stack, glowing embers & contiguous stepped smoke column
  const chX = x0 + wallThick;
  const chZ = z0 + wallThick;
  const chTopVy = Math.min(vol.sy - 4, ridgeVy + 3);
  vol.box(chX, wy0, chZ, chX + 3, chTopVy, chZ + 3, palette.foundationStone, MAT_STONE);
  vol.box(chX - 1, chTopVy, chZ - 1, chX + 4, chTopVy, chZ + 4, palette.foundationTrim, MAT_STONE);
  // Hearth firebox opening & glowing ember bed inside room
  vol.box(chX + 1, wy0, chZ + 3, chX + 2, wy0 + 2, chZ + 4, palette.hearthEmber, MAT_EMISSIVE);
  if (prosperityState !== 'ruined') {
    // Contiguous stepped micro-voxel chimney smoke wisp anchored to chimney cap
    vol.box(chX + 1, chTopVy + 1, chZ + 1, chX + 2, chTopVy + 2, chZ + 2, palette.smokeHex, MAT_STONE);
    vol.box(chX + 2, chTopVy + 2, chZ + 1, chX + 3, chTopVy + 3, chZ + 2, palette.smokeHex, MAT_STONE);
  }

  // 7. Interior monster-cuisine cooking pot station beside hearth
  if (hasCookingPot) {
    const potX = chX + 5;
    const potZ = chZ + 1;
    vol.box(potX, wy0, potZ, potX + 2, wy0 + 1, potZ + 2, palette.foundationTrim, MAT_STONE);
    vol.box(potX, wy0 + 2, potZ, potX + 2, wy0 + 3, potZ + 2, palette.ironAccent, MAT_TIMBER_IRON);
    vol.set(potX + 1, wy0 + 3, potZ + 1, palette.hearthEmber, MAT_EMISSIVE);
  }

  // 8. Left-behind adventurer journal wooden desk & parchment tome
  const deskX = x1 - wallThick - 4;
  const deskZ = z0 + wallThick + 2;
  vol.box(deskX, wy0, deskZ, deskX + 3, wy0 + 3, deskZ + 2, palette.timberFrame, MAT_TIMBER_IRON);
  vol.box(deskX + 1, wy0 + 4, deskZ, deskX + 2, wy0 + 4, deskZ + 1, palette.parchmentHex, MAT_STONE);
  vol.set(deskX, wy0 + 4, deskZ + 1, palette.windowGlow, MAT_EMISSIVE);

  // 9. Stone alcove rest bunk along opposite wall
  const bunkX = x0 + wallThick + 1;
  const bunkZ = z1 - wallThick - 4;
  if (bunkX + 4 < midX - doorHalfVox) {
    vol.box(bunkX, wy0, bunkZ, bunkX + 4, wy0 + 1, bunkZ + 2, palette.timberFrame, MAT_TIMBER_IRON);
    vol.box(bunkX, wy0 + 2, bunkZ, bunkX + 3, wy0 + 2, bunkZ + 2, palette.bunkClothHex, MAT_ROOF);
  }

  // 10. Prosperity state variation (all strictly connected to walls/ground)
  if (prosperityState === 'prosperous') {
    vol.box(x0 + 2, wallTopVy - 3, z1 + 1, x0 + 3, wallTopVy - 1, z1 + 1, palette.bannerHex, MAT_ROOF);
    vol.set(x1 - 2, wallTopVy - 2, z1 + 1, palette.windowGlow, MAT_EMISSIVE);
  } else if (prosperityState === 'weathered') {
    vol.box(x0 - 1, floorVy + 1, z0, x0 - 1, floorVy + 4, z0 + 2, palette.mossHex, MAT_ROOF);
  } else if (prosperityState === 'ruined') {
    vol.box(x1 - 3, ridgeVy - 2, z1 - 3, x1 + 1, vol.sy - 1, z1 + 1, 0);
    vol.box(x1 + 1, floorVy, z1 - 2, x1 + 2, floorVy + 2, z1, palette.foundationStone, MAT_STONE);
  }

  return { wy0, ridgeVy, midX, midZ, wallThick };
}

function stampArchetypeFeature(vol, featureKind, shellInfo, cfg) {
  const MAT_STONE = 0;
  const MAT_TIMBER_IRON = 1;
  const MAT_ROOF = 2;
  const MAT_EMISSIVE = 3;
  const { x0, x1, z0, z1, floorVy, wallTopVy, palette } = cfg;
  const { wy0, midZ, wallThick } = shellInfo;

  if (featureKind === 'watermill_wheel') {
    // Stepped micro-voxel stone waterwheel & sluice pier on -X riverside wall (0 smooth shapes)
    const wheelX0 = Math.max(1, x0 - 4);
    const wheelX1 = x0 - 1;
    // Sluice raceway pier anchored all the way down to vy = 0 (-2.8m)
    vol.box(wheelX0, 0, midZ - 6, wheelX1, floorVy, midZ + 6, palette.foundationStone, MAT_STONE);
    // Horizontal square timber axle bridging out from masonry wall
    const hubY = floorVy + 6;
    vol.box(wheelX0, hubY - 1, midZ - 1, x0 + 1, hubY + 1, midZ + 1, palette.timberFrame, MAT_TIMBER_IRON);
    // Stepped orthogonal and diagonal-stepped box rim paddles (100% axis-aligned boxes)
    vol.box(wheelX0 + 1, hubY - 5, midZ - 2, wheelX1 - 1, hubY + 5, midZ + 2, palette.foundationTrim, MAT_STONE);
    vol.box(wheelX0 + 1, hubY - 2, midZ - 5, wheelX1 - 1, hubY + 2, midZ + 5, palette.foundationTrim, MAT_STONE);
    vol.box(wheelX0 + 1, hubY - 4, midZ - 4, wheelX1 - 1, hubY + 4, midZ + 4, palette.timberFrame, MAT_TIMBER_IRON);
    // Interior stone millstone hopper anchored to floor
    vol.box(x0 + wallThick + 2, wy0, midZ - 1, x0 + wallThick + 5, wy0 + 3, midZ + 2, palette.foundationTrim, MAT_STONE);
  } else if (featureKind === 'monster_chef_cauldron') {
    // Central heavy iron stew cauldron & hanging herb rack beam inside safehouse
    const cx = (x0 + x1) >> 1;
    const cz = ((z0 + z1) >> 1) - 2;
    vol.box(cx - 2, wy0, cz - 2, cx + 2, wy0 + 1, cz + 2, palette.foundationStone, MAT_STONE);
    vol.box(cx - 2, wy0 + 2, cz - 2, cx + 2, wy0 + 4, cz + 2, palette.ironAccent, MAT_TIMBER_IRON);
    vol.box(cx - 1, wy0 + 4, cz - 1, cx + 1, wy0 + 4, cz + 1, palette.hearthEmber, MAT_EMISSIVE);
    vol.box(x0 + wallThick, wallTopVy - 1, cz, x1 - wallThick, wallTopVy - 1, cz, palette.timberFrame, MAT_TIMBER_IRON);
  } else if (featureKind === 'golden_farm_porch') {
    // Sunlit stone terrace porch & golden grain storage crib connected to front foundation
    vol.box(x0, 0, z1 + 1, x1, floorVy, z1 + 4, palette.foundationStone, MAT_STONE);
    vol.box(x0, floorVy + 1, z1 + 4, x0 + 1, floorVy + 6, z1 + 4, palette.timberFrame, MAT_TIMBER_IRON);
    vol.box(x1 - 1, floorVy + 1, z1 + 4, x1, floorVy + 6, z1 + 4, palette.timberFrame, MAT_TIMBER_IRON);
    vol.box(x0, floorVy + 6, z1 + 1, x1, floorVy + 6, z1 + 4, palette.roofPrimary, MAT_ROOF);
    vol.box(x1 - 5, floorVy + 1, z1 + 1, x1 - 2, floorVy + 3, z1 + 3, palette.windowGlow, MAT_ROOF);
  } else if (featureKind === 'dwarven_ward_pillars') {
    // Twin runic ward stone obelisks with glowing rune bands flanking entrance
    vol.box(x0 - 2, 0, z1 - 1, x0, wallTopVy + 1, z1 + 2, palette.foundationTrim, MAT_STONE);
    vol.box(x1, 0, z1 - 1, x1 + 2, wallTopVy + 1, z1 + 2, palette.foundationTrim, MAT_STONE);
    vol.box(x0 - 2, floorVy + 4, z1 + 2, x0 - 1, floorVy + 7, z1 + 2, palette.hearthEmber, MAT_EMISSIVE);
    vol.box(x1 + 1, floorVy + 4, z1 + 2, x1 + 2, floorVy + 7, z1 + 2, palette.hearthEmber, MAT_EMISSIVE);
  } else if (featureKind === 'orcish_granary_cribs') {
    // Protruding ironwood log cross-joints & elevated grain cask platform
    for (let vy = floorVy + 2; vy < wallTopVy; vy += 4) {
      vol.box(x0 - 1, vy, z0 - 1, x1 + 1, vy + 1, z0, palette.timberFrame, MAT_TIMBER_IRON);
      vol.box(x0 - 1, vy, z1, x1 + 1, vy + 1, z1 + 1, palette.timberFrame, MAT_TIMBER_IRON);
    }
    const gx = ((x0 + x1) >> 1) + 2;
    vol.box(gx, wy0, midZ - 2, gx + 4, wy0 + 4, midZ + 2, palette.timberFrame, MAT_TIMBER_IRON);
  } else if (featureKind === 'aquifer_crystal_beacon') {
    // Stepped prism crystal survey beacon & copper thermal flue mounted to stone buttress
    vol.box(x1 + 1, 0, z0, x1 + 3, floorVy + 5, z0 + 3, palette.foundationStone, MAT_STONE);
    vol.box(x1 + 1, floorVy + 6, z0 + 1, x1 + 3, wallTopVy + 3, z0 + 2, palette.windowGlow, MAT_EMISSIVE);
  } else if (featureKind === 'obsidian_forge_anvil') {
    // Side basalt smithing patio with stepped micro-voxel iron anvil & geothermal vent
    vol.box(x1 + 1, 0, z0 + 2, x1 + 6, floorVy, z1 - 2, palette.foundationStone, MAT_STONE);
    const ax = x1 + 3;
    vol.box(ax, floorVy + 1, midZ - 1, ax + 2, floorVy + 2, midZ + 1, palette.ironAccent, MAT_TIMBER_IRON);
    vol.box(ax - 1, floorVy + 3, midZ - 1, ax + 3, floorVy + 3, midZ + 1, palette.ironAccent, MAT_TIMBER_IRON);
    vol.box(x1 + 2, floorVy + 1, z0 + 3, x1 + 4, floorVy + 2, z0 + 5, palette.hearthEmber, MAT_EMISSIVE);
  } else {
    // Semi-sunken stone-timber hunter cottage skylight moss ledge & trophy rack
    vol.box(x0 - 2, 0, z0 + 2, x0, floorVy + 3, z1 - 2, palette.foundationStone, MAT_STONE);
    vol.box(x0 - 2, floorVy + 4, z0 + 3, x0, floorVy + 4, z1 - 3, palette.mossHex, MAT_ROOF);
  }
}

function createVisualHandle(assetId, vol, verifyReport, boxes, quadMesh, extraMeta, ctx) {
  let disposed = false;

  const object3D = {
    isObject3D: true,
    name: assetId,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: quadMesh.batches.map((batch, idx) => ({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_batch_${idx}_${batch.materialKey}`,
      materialKey: batch.materialKey,
      geometry: {
        isBufferGeometry: true,
        attributes: {
          position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
          normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
          color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
        },
        index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
      },
    })),
    userData: {
      assetId,
      voxelSizeMeters: vol.voxelSize,
      solidVoxelCount: verifyReport.solidVoxelCount,
      prunedFloatingVoxels: verifyReport.prunedCount,
      floatingVoxelCount: verifyReport.floatingVoxelCount,
      zeroFloatingVoxelsVerified: verifyReport.zeroFloatingVerified,
      computedBounds: verifyReport.computedBounds,
      primitiveCount: boxes.length,
      quadCount: quadMesh.totalQuads,
      vertexCount: quadMesh.totalVertices,
      drawCallCount: quadMesh.drawCallCount,
      steppedMicroVoxelBoxes: boxes,
      ...extraMeta,
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      child.geometry.attributes.position.array = null;
      child.geometry.attributes.normal.array = null;
      child.geometry.attributes.color.array = null;
      child.geometry.index.array = null;
    }
    object3D.children.length = 0;
  }

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(dispose, { id: `visual_${assetId}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
    }
  }

  return {
    get assetId() {
      return assetId;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}

/**
 * Lazily builds the micro-voxel visual handle for one of the 8 LabyrinthInhabitedStructureBase assets.
 */
export function buildLabyrinthStructureVisual(spec, ctx = {}) {
  const vs = spec.budget.voxelSizeMeters;
  const foundationM = spec.foundationSkirtDepthM;
  const marginX = 1.6;
  const marginZ = 1.4;
  const totalW = spec.footprintWidthM + marginX * 2;
  const totalD = spec.footprintDepthM + marginZ * 2;
  const totalH = foundationM + spec.wallHeightM + 3.4;

  const sx = Math.ceil(totalW / vs);
  const sy = Math.ceil(totalH / vs);
  const sz = Math.ceil(totalD / vs);
  const originX = -Math.round((sx * vs * 0.5) * 1000) / 1000;
  const originY = -foundationM;
  const originZ = -Math.round((sz * vs * 0.5) * 1000) / 1000;

  const vol = new MicroVoxelVolume(sx, sy, sz, vs, originX, originY, originZ);

  const padX = Math.round(marginX / vs);
  const padZ = Math.round(marginZ / vs);
  const floorVy = Math.round(foundationM / vs);
  const wallTopVy = floorVy + Math.round(spec.wallHeightM / vs);
  const doorHalfVox = Math.max(3, Math.floor((1.25 * 0.5) / vs));
  const doorHeightVox = Math.max(10, Math.round(2.2 / vs));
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
    palette: spec.palette,
  };

  const shellInfo = applyHouseShell(vol, cfg, prosperityState);
  stampArchetypeFeature(vol, spec.featureKind, shellInfo, cfg);

  const verifyReport = pruneAndVerifySixConnectedSupport(vol);
  const boxes = extractGreedyMicroVoxelBoxes(vol, spec.budget.sharedMaterialKeys);
  const quadMesh = extractGreedyExposedQuads(vol, spec.budget.sharedMaterialKeys);

  return createVisualHandle(
    spec.id,
    vol,
    verifyReport,
    boxes,
    quadMesh,
    {
      foundationSkirtDepthM: foundationM,
      prosperityState,
      structureArchetype: spec.structureArchetype,
    },
    ctx
  );
}

/**
 * Lazily builds the micro-voxel visual handle for one of the 4 SubterraneanSparseEnclaveBase complexes.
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
  const originX = -Math.round((sx * vs * 0.5) * 1000) / 1000;
  const originY = -foundationM;
  const originZ = -Math.round((sz * vs * 0.5) * 1000) / 1000;

  const vol = new MicroVoxelVolume(sx, sy, sz, vs, originX, originY, originZ);
  const floorVy = Math.round(foundationM / vs);
  const prosperityState = ctx.prosperityState || 'flourishing';
  const pal = spec.palette;

  const MAT_STONE = 0;
  const MAT_TIMBER_IRON = 1;
  const MAT_ROOF = 2;
  const MAT_EMISSIVE = 3;

  // 1. Continuous -2.4m+ subterranean terrace plinth connecting all enclave stations
  vol.box(2, 0, 2, sx - 3, floorVy - 1, sz - 3, pal.foundationStone, MAT_STONE);
  vol.box(2, floorVy, 2, sx - 3, floorVy, sz - 3, pal.floorStone, MAT_STONE);

  // 2. Primary enterable enclave warden lodge (left-rear quadrant, 1.25m doorway)
  const hx0 = 4;
  const hx1 = Math.min(sx - 18, hx0 + 24);
  const hz0 = 4;
  const hz1 = Math.min(sz - 20, hz0 + 20);
  applyHouseShell(
    vol,
    {
      x0: hx0,
      x1: hx1,
      z0: hz0,
      z1: hz1,
      floorVy,
      wallTopVy: floorVy + 13,
      doorSide: '+z',
      doorHalfVox: Math.max(3, Math.ceil((1.25 * 0.5) / vs)),
      doorHeightVox: Math.round(2.25 / vs),
      roofMode: 'dwarven_stepped',
      hasCookingPot: true,
      palette: pal,
    },
    prosperityState
  );

  // 3. Barter lantern trading stall & counter (front-right quadrant)
  const tx0 = hx1 + 4;
  const tx1 = Math.min(sx - 5, tx0 + 11);
  const tz0 = 6;
  const tz1 = Math.min(sz - 22, tz0 + 9);
  vol.box(tx0, floorVy + 1, tz1 - 2, tx1, floorVy + 4, tz1 - 1, pal.timberFrame, MAT_TIMBER_IRON);
  vol.box(tx0, floorVy + 1, tz0, tx0 + 1, floorVy + 9, tz0 + 1, pal.timberFrame, MAT_TIMBER_IRON);
  vol.box(tx1 - 1, floorVy + 1, tz0, tx1, floorVy + 9, tz0 + 1, pal.timberFrame, MAT_TIMBER_IRON);
  vol.box(tx0, floorVy + 1, tz1 - 1, tx0 + 1, floorVy + 9, tz1, pal.timberFrame, MAT_TIMBER_IRON);
  vol.box(tx1 - 1, floorVy + 1, tz1 - 1, tx1, floorVy + 9, tz1, pal.timberFrame, MAT_TIMBER_IRON);
  vol.box(tx0 - 1, floorVy + 9, tz0 - 1, tx1 + 1, floorVy + 10, tz1 + 1, pal.roofPrimary, MAT_ROOF);
  vol.box(tx0 + 2, floorVy + 5, tz1 - 2, tx0 + 3, floorVy + 6, tz1 - 1, pal.windowGlow, MAT_EMISSIVE);

  // 4. Windbreak stone alcove campfire & rest bunks
  const rx0 = 5;
  const rx1 = rx0 + 11;
  const rz0 = hz1 + 3;
  const rz1 = Math.min(sz - 12, rz0 + 8);
  vol.box(rx0, floorVy + 1, rz0, rx1, floorVy + 6, rz0 + 1, pal.wallPrimary, MAT_STONE);
  vol.box(rx0, floorVy + 1, rz0, rx0 + 1, floorVy + 6, rz1, pal.wallPrimary, MAT_STONE);
  vol.box(rx0 + 2, floorVy + 1, rz0 + 2, rx0 + 6, floorVy + 2, rz0 + 4, pal.bunkClothHex, MAT_ROOF);
  vol.box(rx0 + 8, floorVy + 1, rz0 + 3, rx0 + 10, floorVy + 2, rz0 + 5, pal.foundationTrim, MAT_STONE);
  vol.set(rx0 + 9, floorVy + 3, rz0 + 4, pal.hearthEmber, MAT_EMISSIVE);

  // 5. Causal subterranean infrastructure hub along +Z front apron
  const iz0 = Math.max(hz1 + 4, sz - 11);
  const iz1 = sz - 3;
  const midX = sx >> 1;

  if (spec.causalInfrastructureType === 'geothermal_mine_rail') {
    // Twin iron rails, stepped rectangular turntable deck, and glowing slag ore cart
    vol.box(6, floorVy + 1, iz0 + 2, sx - 7, floorVy + 1, iz0 + 3, pal.ironAccent, MAT_TIMBER_IRON);
    vol.box(6, floorVy + 1, iz0 + 6, sx - 7, floorVy + 1, iz0 + 7, pal.ironAccent, MAT_TIMBER_IRON);
    vol.box(midX - 5, floorVy + 1, iz0 + 1, midX + 5, floorVy + 2, iz0 + 8, pal.foundationTrim, MAT_STONE);
    vol.box(midX - 3, floorVy + 3, iz0 + 3, midX + 3, floorVy + 6, iz0 + 6, pal.ironAccent, MAT_TIMBER_IRON);
    vol.box(midX - 2, floorVy + 6, iz0 + 4, midX + 2, floorVy + 6, iz0 + 5, pal.hearthEmber, MAT_EMISSIVE);
  } else if (spec.causalInfrastructureType === 'karst_cistern_crossing') {
    // Sunken karst water cistern basin, stepped masonry arch bridge, and ward braziers
    vol.box(8, Math.max(2, floorVy - 3), iz0 + 1, sx - 9, floorVy, iz1 - 1, 0);
    vol.box(8, Math.max(1, floorVy - 4), iz0 + 1, sx - 9, Math.max(1, floorVy - 4), iz1 - 1, pal.windowGlow, MAT_EMISSIVE);
    vol.box(midX - 4, floorVy, iz0, midX + 4, floorVy + 2, iz1, pal.foundationTrim, MAT_STONE);
    vol.box(midX - 4, floorVy + 3, iz0, midX - 3, floorVy + 5, iz1, pal.wallPrimary, MAT_STONE);
    vol.box(midX + 3, floorVy + 3, iz0, midX + 4, floorVy + 5, iz1, pal.wallPrimary, MAT_STONE);
    vol.set(midX - 4, floorVy + 6, iz0 + 1, pal.hearthEmber, MAT_EMISSIVE);
    vol.set(midX + 4, floorVy + 6, iz0 + 1, pal.hearthEmber, MAT_EMISSIVE);
  } else {
    // Underground river stepped stone wharf stairs, mooring posts, and flat-bottom punt boat
    vol.box(6, 0, iz0, sx - 7, floorVy - 2, iz1 + 1, pal.foundationStone, MAT_STONE);
    vol.box(midX - 6, floorVy - 1, iz0, midX + 6, floorVy, iz0 + 3, pal.foundationTrim, MAT_STONE);
    vol.box(midX - 6, floorVy + 1, iz0 + 2, midX - 5, floorVy + 4, iz0 + 3, pal.timberFrame, MAT_TIMBER_IRON);
    vol.box(midX + 5, floorVy + 1, iz0 + 2, midX + 6, floorVy + 4, iz0 + 3, pal.timberFrame, MAT_TIMBER_IRON);
    vol.set(midX - 6, floorVy + 5, iz0 + 2, pal.windowGlow, MAT_EMISSIVE);
    // Moored wooden punt hull connected to stone wharf step
    vol.box(midX - 4, floorVy - 1, iz0 + 3, midX + 4, floorVy + 1, iz0 + 6, pal.timberFrame, MAT_TIMBER_IRON);
  }

  const verifyReport = pruneAndVerifySixConnectedSupport(vol);
  const boxes = extractGreedyMicroVoxelBoxes(vol, spec.budget.sharedMaterialKeys);
  const quadMesh = extractGreedyExposedQuads(vol, spec.budget.sharedMaterialKeys);

  return createVisualHandle(
    spec.id,
    vol,
    verifyReport,
    boxes,
    quadMesh,
    {
      foundationSkirtDepthM: foundationM,
      prosperityState,
      subterraneanFactionId: spec.subterraneanFactionId,
      causalInfrastructureType: spec.causalInfrastructureType,
    },
    ctx
  );
}
