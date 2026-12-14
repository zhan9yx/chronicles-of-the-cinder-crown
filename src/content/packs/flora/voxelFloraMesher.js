/**
 * @file src/content/packs/flora/voxelFloraMesher.js
 * Pure-JS lazy greedy micro-voxel mesher, 3D 6-BFS zero-floating-voxel verifier,
 * multi-shade organic palette auditor, and single-draw-call instanced transform
 * template builder for Track C botanical, fungal, crystal, and crop flora assets.
 *
 * Guarantees:
 * - Zero top-level geometry allocation and zero external Three.js dependency.
 * - 100% stepped micro-voxel box primitives and 6-axis 2D greedy quad merging.
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - Deterministic LOD0 + simplified LOD1 buffers and single-draw-call instancing matrices.
 */

export const FLORA_SHARED_MATERIAL_KEY = 'voxel_flora_foliage_instanced';

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

function cleanZero(n) {
  const rounded = Math.round(n * 1e6) / 1e6;
  return rounded === 0 ? 0 : rounded;
}

function hashSeed(seed) {
  let h = (Number(seed) | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function createMulberry32(seed) {
  let state = hashSeed(seed) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modulateHexForProsperity(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return hex >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.72 : 0.88;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Computes exact AABB bounds in meters from integer stepped micro-voxel boxes.
 * Each box tuple is [gx, gy, gz, sx, sy, sz, colorHex, tintChannelName, lod1Keep].
 */
export function computeSteppedBoxBounds(boxes, voxelSizeMeters) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return {
    min: {
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    },
    max: {
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    },
  };
}

/**
 * Verifies via 3D 6-connected Breadth-First Search (+X, -X, +Y, -Y, +Z, -Z) that
 * 100% of occupied micro-voxels above ground (gy > 0) connect continuously to the
 * ground plane (gy === 0), proving 0 floating voxels.
 */
export function verifyZeroFloatingVoxels6Bfs(boxes) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return { ok: false, totalOccupiedVoxels: 0, floatingVoxelCount: 0, distinctColorCount: 0 };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;
  const colorSet = new Set();

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, colorHex] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
    colorSet.add(colorHex >>> 0);
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const totalCells = dimX * dimY * dimZ;

  const occupied = new Uint8Array(totalCells);
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          occupied[yOff + x0 + dx] = 1;
        }
      }
    }
  }

  let totalOccupiedVoxels = 0;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    for (let iy = 0; iy < dimY; iy += 1) {
      const worldGy = minGy + iy;
      for (let ix = 0; ix < dimX; ix += 1) {
        const idx = iz * strideZ + iy * strideY + ix;
        if (occupied[idx] === 1) {
          totalOccupiedVoxels += 1;
          if (worldGy <= 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < dimX) {
      const n = cur + 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < dimY) {
      const n = cur + strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < dimZ) {
      const n = cur + strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: minGy === 0 && totalOccupiedVoxels > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
    distinctColorCount: colorSet.size,
  };
}

/**
 * Filters a LOD0 stepped box list into a simplified grounded LOD1 box list.
 */
export function deriveLod1SteppedBoxes(boxes) {
  const filtered = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const keepInLod1 = box[8] !== false;
    if (keepInLod1 || box[1] === 0) {
      filtered.push(box);
    }
  }
  if (filtered.length >= boxes.length && boxes.length > 4) {
    return boxes.slice(0, Math.max(4, Math.floor(boxes.length * 0.65)));
  }
  return filtered;
}

/**
 * Builds greedy-merged micro-voxel quad buffers from stepped micro-voxel boxes.
 * Culls all hidden interior voxel faces and merges coplanar same-material quads.
 */
export function buildGreedyMicroVoxelMesh(boxes, voxelSizeMeters, options = {}) {
  const prosperityState = options.prosperityState || 'flourishing';
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const grid = new Int32Array(dimX * dimY * dimZ);

  const paletteColors = [0];
  const paletteTints = [0];
  const paletteLookup = new Map();

  function getPaletteToken(rawHex, tintName) {
    const modHex = modulateHexForProsperity(rawHex, prosperityState);
    const tintCode = TINT_CHANNEL_MAP[tintName] ?? 0;
    const key = `${modHex}:${tintCode}`;
    let token = paletteLookup.get(key);
    if (!token) {
      token = paletteColors.length;
      paletteColors.push(modHex);
      paletteTints.push(tintCode);
      paletteLookup.set(key, token);
    }
    return token;
  }

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex, tintName = 'primary'] = boxes[i];
    const token = getPaletteToken(rawHex, tintName);
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          grid[yOff + x0 + dx] = token;
        }
      }
    }
  }

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const tintList = [];
  const idxList = [];
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, normal, spanU, spanV, token) {
    const baseVertex = posList.length / 3;
    const hex = paletteColors[token];
    const tintCode = paletteTints[token];
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const verts = [v0, v1, v2, v3];
    const uvs = [
      [0, 0],
      [spanU * voxelSizeMeters, 0],
      [spanU * voxelSizeMeters, spanV * voxelSizeMeters],
      [0, spanV * voxelSizeMeters],
    ];

    for (let k = 0; k < 4; k += 1) {
      posList.push(
        cleanZero(verts[k][0] * voxelSizeMeters),
        cleanZero(verts[k][1] * voxelSizeMeters),
        cleanZero(verts[k][2] * voxelSizeMeters)
      );
      normList.push(normal[0], normal[1], normal[2]);
      colList.push(r, g, b);
      uvList.push(cleanZero(uvs[k][0]), cleanZero(uvs[k][1]));
      tintList.push(tintCode);
    }

    idxList.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function sweepGreedyMask(mask, width, height, emitRect) {
    for (let v = 0; v < height; v += 1) {
      for (let u = 0; u < width; ) {
        const token = mask[v * width + u];
        if (token === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < width && mask[v * width + u + w] === token) {
          w += 1;
        }
        let h = 1;
        let canGrow = true;
        while (v + h < height && canGrow) {
          const rowOffset = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowOffset + u + k] !== token) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) h += 1;
        }
        emitRect(u, v, w, h, token);
        for (let dv = 0; dv < h; dv += 1) {
          const rowOffset = (v + dv) * width;
          for (let du = 0; du < w; du += 1) {
            mask[rowOffset + u + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +Y and -Y faces (u = X, v = Z)
  {
    const maskPos = new Int32Array(dimX * dimZ);
    const maskNeg = new Int32Array(dimX * dimZ);
    for (let iy = 0; iy < dimY; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < dimZ; iz += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy + 1, iz) === 0) {
            maskPos[iz * dimX + ix] = cur;
          }
          if (sampleCell(ix, iy - 1, iz) === 0) {
            maskNeg[iz * dimX + ix] = cur;
          }
        }
      }
      const wyTop = minGy + iy + 1;
      const wyBot = minGy + iy;
      sweepGreedyMask(maskPos, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyTop, z1], [x1, wyTop, z1], [x1, wyTop, z0], [x0, wyTop, z0], [0, 1, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyBot, z0], [x1, wyBot, z0], [x1, wyBot, z1], [x0, wyBot, z1], [0, -1, 0], w, h, token);
      });
    }
  }

  // +Z and -Z faces (u = X, v = Y)
  {
    const maskPos = new Int32Array(dimX * dimY);
    const maskNeg = new Int32Array(dimX * dimY);
    for (let iz = 0; iz < dimZ; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy, iz + 1) === 0) {
            maskPos[iy * dimX + ix] = cur;
          }
          if (sampleCell(ix, iy, iz - 1) === 0) {
            maskNeg[iy * dimX + ix] = cur;
          }
        }
      }
      const wzFront = minGz + iz + 1;
      const wzBack = minGz + iz;
      sweepGreedyMask(maskPos, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x0, y0, wzFront], [x1, y0, wzFront], [x1, y1, wzFront], [x0, y1, wzFront], [0, 0, 1], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x1, y0, wzBack], [x0, y0, wzBack], [x0, y1, wzBack], [x1, y1, wzBack], [0, 0, -1], w, h, token);
      });
    }
  }

  // +X and -X faces (u = Z, v = Y)
  {
    const maskPos = new Int32Array(dimZ * dimY);
    const maskNeg = new Int32Array(dimZ * dimY);
    for (let ix = 0; ix < dimX; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let iz = 0; iz < dimZ; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix + 1, iy, iz) === 0) {
            maskPos[iy * dimZ + iz] = cur;
          }
          if (sampleCell(ix - 1, iy, iz) === 0) {
            maskNeg[iy * dimZ + iz] = cur;
          }
        }
      }
      const wxRight = minGx + ix + 1;
      const wxLeft = minGx + ix;
      sweepGreedyMask(maskPos, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxRight, y0, z1], [wxRight, y0, z0], [wxRight, y1, z0], [wxRight, y1, z1], [1, 0, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxLeft, y0, z0], [wxLeft, y0, z1], [wxLeft, y1, z1], [wxLeft, y1, z0], [-1, 0, 0], w, h, token);
      });
    }
  }

  const positions = new Float32Array(posList);
  const normals = new Float32Array(normList);
  const colors = new Float32Array(colList);
  const uvs = new Float32Array(uvList);
  const tintChannel = new Uint8Array(tintList);
  const indices = new Uint32Array(idxList);

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < bMinX) bMinX = px;
    if (py < bMinY) bMinY = py;
    if (pz < bMinZ) bMinZ = pz;
    if (px > bMaxX) bMaxX = px;
    if (py > bMaxY) bMaxY = py;
    if (pz > bMaxZ) bMaxZ = pz;
  }

  const bounds = {
    min: {
      x: cleanZero(bMinX),
      y: cleanZero(bMinY),
      z: cleanZero(bMinZ),
    },
    max: {
      x: cleanZero(bMaxX),
      y: cleanZero(bMaxY),
      z: cleanZero(bMaxZ),
    },
  };

  return {
    voxelSizeMeters,
    primitiveCount: boxes.length,
    quadCount,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    distinctColorCount: paletteColors.length - 1,
    bounds,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
      uv: uvs,
      tintChannel,
    },
    indices,
  };
}

/**
 * Generates column-major 4x4 affine transform matrices grounded at y = 0 for
 * single-draw-call GPU instancing of a botanical cluster or orchard row.
 */
export function buildInstancedMatrixTemplate(scatterSpec, variantSeed = 0) {
  const count = Math.max(1, Number(scatterSpec.defaultInstanceCount ?? 8));
  const spreadRadiusM = Math.max(0.5, Number(scatterSpec.colonyRadiusM ?? 4.5));
  const minScale = Number(scatterSpec.minScale ?? 0.9);
  const maxScale = Number(scatterSpec.maxScale ?? 1.12);
  const rng = createMulberry32(variantSeed ^ 0x51f10a);

  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const angle = i === 0 ? 0 : rng() * Math.PI * 2;
    const dist = i === 0 ? 0 : (0.25 + 0.75 * Math.sqrt(rng())) * spreadRadiusM;
    const tx = i === 0 ? 0 : cleanZero(Math.cos(angle) * dist);
    const tz = i === 0 ? 0 : cleanZero(Math.sin(angle) * dist);
    const ty = 0;

    const yaw = i === 0 ? 0 : rng() * Math.PI * 2;
    const scale = i === 0 ? 1 : minScale + rng() * (maxScale - minScale);
    const c = Math.cos(yaw) * scale;
    const s = Math.sin(yaw) * scale;

    const base = i * 16;
    instanceMatrices[base + 0] = cleanZero(c);
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = cleanZero(-s);
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = cleanZero(scale);
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = cleanZero(s);
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = cleanZero(c);
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = ty;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = hashSeed(variantSeed + i * 7919);
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 256),
    defaultScatterCount: count,
    matrixStride: 16,
    windSwayAmplitudeM: Number(scatterSpec.windSwayAmplitudeM ?? 0.04),
    windPhaseSpeed: Number(scatterSpec.windPhaseSpeed ?? 1.4),
    instanceMatrices,
    instanceSeeds,
  };
}

/**
 * Lazily constructs a pure-JS BuiltAssetHandle with LOD0 + LOD1 greedy micro-voxel
 * geometry buffers, single-draw-call instanced transform templates, 6-BFS audit,
 * shadow flags, and deterministic ResourceScope disposal.
 */
export function buildLazyFloraVisualHandle(entry, sculptSpec, ctx = {}) {
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const lod0Boxes = sculptSpec.boxes;
  const lod1Boxes = deriveLod1SteppedBoxes(lod0Boxes);

  const lod0 = buildGreedyMicroVoxelMesh(lod0Boxes, entry.budget.voxelSizeMeters, {
    prosperityState,
  });
  const lod1 = buildGreedyMicroVoxelMesh(lod1Boxes, entry.budget.voxelSizeMeters, {
    prosperityState,
  });
  const instanceTemplate = buildInstancedMatrixTemplate(sculptSpec.scatter, variantSeed);
  const floatingVoxelAudit = verifyZeroFloatingVoxels6Bfs(lod0Boxes);

  const sharedMaterial =
    (ctx?.sharedMaterials && ctx.sharedMaterials[FLORA_SHARED_MATERIAL_KEY]) ||
    Object.freeze({
      key: FLORA_SHARED_MATERIAL_KEY,
      vertexColors: true,
      flatShading: true,
      instanced: true,
      roughness: sculptSpec.surfaceRoughness ?? 0.86,
      metalness: sculptSpec.surfaceMetalness ?? 0.04,
      emissiveIntensity: sculptSpec.emissiveIntensity ?? 0,
    });

  // Strict shadow rule: ONLY major seasonal trees cast shadows; low undergrowth,
  // stumps, logs, aquatic flora, trellises, and crops skip shadow casting.
  const castShadow = sculptSpec.floraGroup === 'seasonal_tree';

  const object3D = {
    name: entry.id,
    assetId: entry.id,
    kind: 'InstancedMicroVoxelFloraMesh',
    isInstancedMicroVoxel: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow,
    receiveShadow: true,
    drawCalls: 1,
    materialKey: FLORA_SHARED_MATERIAL_KEY,
    material: sharedMaterial,
    bounds: lod0.bounds,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    indexCount: lod0.indexCount,
    distinctColorCount: lod0.distinctColorCount,
    floatingVoxelAudit,
    lod0: {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    },
    lod1: {
      level: 1,
      switchDistanceM: sculptSpec.lod1SwitchDistanceM ?? 28,
      ...lod1,
    },
    instanceTemplate,
    userData: {
      assetId: entry.id,
      category: entry.category,
      domain: entry.domain,
      floraGroup: sculptSpec.floraGroup,
      polityId,
      prosperityState,
      variantSeed,
    },
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    if (cancelScopeHook) {
      const unsub = cancelScopeHook;
      cancelScopeHook = null;
      unsub();
    }
    if (object3D.lod0) {
      object3D.lod0.attributes = null;
      object3D.lod0.indices = null;
    }
    if (object3D.lod1) {
      object3D.lod1.attributes = null;
      object3D.lod1.indices = null;
    }
    if (object3D.instanceTemplate) {
      object3D.instanceTemplate.instanceMatrices = null;
      object3D.instanceTemplate.instanceSeeds = null;
    }
  }

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.onDispose === 'function') {
      cancelScopeHook = ctx.scope.onDispose(() => {
        cancelScopeHook = null;
        releaseBuffers();
      });
    } else if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(releaseBuffers, {
        id: `flora_visual_${entry.id}_${variantSeed}`,
        category: 'geometry',
      });
    }
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return {
        primitiveCount: lod0.primitiveCount,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        distinctColorCount: lod0.distinctColorCount,
        floatingVoxelCount: floatingVoxelAudit.floatingVoxelCount,
        lod1PrimitiveCount: lod1.primitiveCount,
        lod1VertexCount: lod1.vertexCount,
        drawCalls: 1,
        castShadow,
      };
    },
    dispose() {
      releaseBuffers();
    },
  };
}

/**
 * Stamps a stepped micro-voxel botanical sculpt into an abstract chunk voxel painter
 * invoked by BiomeAndLandformBase.stampGeologicalWonder(painter, wx, wy, wz, seed).
 */
export function stampFloraBoxesIntoPainter(painter, boxes, voxelSizeMeters, wx, wy, wz) {
  if (!painter || typeof painter !== 'object') return 0;
  let stamped = 0;
  const setVoxelFn =
    typeof painter.setVoxel === 'function'
      ? painter.setVoxel.bind(painter)
      : typeof painter.putVoxel === 'function'
        ? painter.putVoxel.bind(painter)
        : null;
  const addBoxFn = typeof painter.addBox === 'function' ? painter.addBox.bind(painter) : null;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, colorHex] = boxes[i];
    if (addBoxFn) {
      addBoxFn(
        wx + gx * voxelSizeMeters,
        wy + gy * voxelSizeMeters,
        wz + gz * voxelSizeMeters,
        sx * voxelSizeMeters,
        sy * voxelSizeMeters,
        sz * voxelSizeMeters,
        colorHex
      );
      stamped += 1;
    } else if (setVoxelFn) {
      for (let dz = 0; dz < sz; dz += 1) {
        for (let dy = 0; dy < sy; dy += 1) {
          for (let dx = 0; dx < sx; dx += 1) {
            setVoxelFn(
              wx + (gx + dx) * voxelSizeMeters,
              wy + (gy + dy) * voxelSizeMeters,
              wz + (gz + dz) * voxelSizeMeters,
              colorHex
            );
            stamped += 1;
          }
        }
      }
    }
  }
  return stamped;
}
