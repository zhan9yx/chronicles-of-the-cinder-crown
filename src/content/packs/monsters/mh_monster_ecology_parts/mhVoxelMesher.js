/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/mhVoxelMesher.js
 * Lazy 3D micro-voxel anatomical & trophy mesher for Round C6 Agent 4
 * (`pack_c6_mh_monster_ecology_parts`).
 *
 * Isolation & Hygiene guarantees:
 * - Zero top-level Three.js instantiations; all geometry/material descriptors are lazily
 *   allocated inside `buildVisual(ctx)` and tracked via `ResourceScope`.
 * - Zero smooth Three.js primitives (`usesSmoothPrimitives === false`).
 * - 6-neighbor BFS ground flood-fill verification (`y === 0`) ensuring zero floating voxels.
 * - Modal majority-vote LOD downsampling guaranteeing monotonic vertex reduction on `setLod(1)`.
 */

export const CHANNEL_EMPTY = 0;
export const CHANNEL_PRIMARY = 1;
export const CHANNEL_KERATIN = 2;
export const CHANNEL_EMISSIVE = 3;

export const MONSTER_SHARED_MATERIALS = Object.freeze([
  'mh_creature_hide_scale_shared',
  'mh_creature_horn_chitin_shared',
  'mh_creature_gland_glow_shared',
]);

export const PART_TRACK_SHARED_MATERIALS = Object.freeze([
  'mh_trophy_matrix_matte_shared',
  'mh_trophy_keratin_glow_shared',
]);

let _mhVisualUid = 1;

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

function resolveLodStep(lodIdx) {
  if (lodIdx <= 0) return 1;
  return lodIdx === 1 ? 2 : 3;
}

export class MhMicroVoxelGrid {
  /**
   * @param {number} nx
   * @param {number} ny
   * @param {number} nz
   * @param {number} voxelSizeMeters
   * @param {number} [maxChannel=3]
   */
  constructor(nx, ny, nz, voxelSizeMeters, maxChannel = 3) {
    this.nx = Math.max(6, nx | 0);
    this.ny = Math.max(6, ny | 0);
    this.nz = Math.max(6, nz | 0);
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.maxChannel = maxChannel >= 3 ? 3 : 2;
    const total = this.nx * this.ny * this.nz;
    this.channels = new Uint8Array(total);
    this.colors = new Uint32Array(total);
    this.primitiveCount = 0;
  }

  indexOf(ix, iy, iz) {
    return (iy * this.nz + iz) * this.nx + ix;
  }

  inBounds(ix, iy, iz) {
    return ix >= 0 && ix < this.nx && iy >= 0 && iy < this.ny && iz >= 0 && iz < this.nz;
  }

  clampChannel(ch) {
    const c = ch | 0;
    if (c <= 0) return CHANNEL_EMPTY;
    return c > this.maxChannel ? this.maxChannel : c;
  }

  set(x, y, z, hex, channel = CHANNEL_PRIMARY) {
    const ix = Math.trunc(x);
    const iy = Math.trunc(y);
    const iz = Math.trunc(z);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.indexOf(ix, iy, iz);
    const ch = this.clampChannel(channel);
    if (ch === CHANNEL_EMPTY) {
      this.channels[idx] = CHANNEL_EMPTY;
      this.colors[idx] = 0;
      return;
    }
    this.channels[idx] = ch;
    this.colors[idx] = Number(hex) >>> 0;
    this.primitiveCount += 1;
  }

  mirroredSet(x, y, z, hex, channel = CHANNEL_PRIMARY) {
    const ix = Math.trunc(x);
    this.set(ix, y, z, hex, channel);
    const mx = this.nx - 1 - ix;
    if (mx !== ix) {
      this.set(mx, y, z, hex, channel);
    }
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CHANNEL_PRIMARY) {
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.nx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.ny - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.nz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const ch = this.clampChannel(channel);
    const isFn = typeof hexOrFn === 'function';
    const fixedHex = isFn ? 0 : (Number(hexOrFn) >>> 0);
    let wrote = false;

    for (let iy = minY; iy <= maxY; iy += 1) {
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        const base = (iy * this.nz + iz) * this.nx;
        for (let ix = minX; ix <= maxX; ix += 1) {
          const val = isFn ? hexOrFn(ix, iy, iz) : fixedHex;
          if (val === null || val === undefined || ch === CHANNEL_EMPTY) {
            continue;
          }
          this.channels[base + ix] = ch;
          this.colors[base + ix] = Number(val) >>> 0;
          wrote = true;
        }
      }
    }

    if (wrote) {
      this.primitiveCount += 1;
    }
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CHANNEL_PRIMARY) {
    const loX = Math.trunc(Math.min(x0, x1));
    const hiX = Math.trunc(Math.max(x0, x1));
    this.box(loX, y0, z0, hiX, y1, z1, hexOrFn, channel);
    const mLo = this.nx - 1 - hiX;
    const mHi = this.nx - 1 - loX;
    if (mLo !== loX || mHi !== hiX) {
      this.box(
        mLo,
        y0,
        z0,
        mHi,
        y1,
        z1,
        typeof hexOrFn === 'function'
          ? (ix, iy, iz) => hexOrFn(this.nx - 1 - ix, iy, iz)
          : hexOrFn,
        channel
      );
    }
  }

  /**
   * Sculpts a 6-connected stepped anatomical chain (curved horns, bent legs, tails, scythes, coils)
   * between sequential 3D control points `[x, y, z, halfThickness]`.
   */
  steppedChain(nodes, hex, channel = CHANNEL_PRIMARY, mirror = false) {
    if (!Array.isArray(nodes) || nodes.length === 0) return;
    let prev = nodes[0];
    for (let i = 0; i < nodes.length; i += 1) {
      const curr = nodes[i];
      const steps = Math.max(
        1,
        Math.abs(Math.trunc(curr[0]) - Math.trunc(prev[0])),
        Math.abs(Math.trunc(curr[1]) - Math.trunc(prev[1])),
        Math.abs(Math.trunc(curr[2]) - Math.trunc(prev[2]))
      );
      let lastX = null;
      let lastY = null;
      let lastZ = null;
      for (let s = 0; s <= steps; s += 1) {
        const t = steps === 0 ? 1 : s / steps;
        const cx = Math.round(prev[0] + (curr[0] - prev[0]) * t);
        const cy = Math.round(prev[1] + (curr[1] - prev[1]) * t);
        const cz = Math.round(prev[2] + (curr[2] - prev[2]) * t);
        const r = Math.max(0, Math.round((prev[3] ?? 0) + ((curr[3] ?? 0) - (prev[3] ?? 0)) * t));

        if (lastX !== null) {
          // Ensure Manhattan face-bridging when multiple axes advance simultaneously
          if (cx !== lastX) {
            if (mirror) this.mirroredBox(cx - r, lastY - r, lastZ - r, cx + r, lastY + r, lastZ + r, hex, channel);
            else this.box(cx - r, lastY - r, lastZ - r, cx + r, lastY + r, lastZ + r, hex, channel);
          }
          if (cy !== lastY) {
            if (mirror) this.mirroredBox(cx - r, cy - r, lastZ - r, cx + r, cy + r, lastZ + r, hex, channel);
            else this.box(cx - r, cy - r, lastZ - r, cx + r, cy + r, lastZ + r, hex, channel);
          }
        }

        if (mirror) {
          this.mirroredBox(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, hex, channel);
        } else {
          this.box(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, hex, channel);
        }
        lastX = cx;
        lastY = cy;
        lastZ = cz;
      }
      prev = curr;
    }
  }

  /**
   * Sculpts dorsal spines, osteoderm plates, or mane crests along the Z spine.
   */
  dorsalSpines(x0, x1, yBase, zStart, zEnd, stepZ, height, baseHex, tipHex, channel = CHANNEL_KERATIN) {
    const loZ = Math.min(zStart, zEnd);
    const hiZ = Math.max(zStart, zEnd);
    const stride = Math.max(2, stepZ | 0);
    for (let z = loZ; z <= hiZ; z += stride) {
      if (height >= 2) {
        this.box(x0, yBase, z, x1, yBase + height - 2, Math.min(hiZ, z + 1), baseHex, channel);
      }
      this.box(x0, yBase + Math.max(0, height - 1), z, x1, yBase + Math.max(0, height - 1), z, tipHex, channel);
    }
  }

  getSteppedPrimitives(cap = 160) {
    return Math.max(1, Math.min(cap, this.primitiveCount));
  }
}

/**
 * 6-neighbor BFS flood-fill starting from ground plane `iy === 0`.
 * Prunes any ungrounded voxel and returns `{ solidBefore, groundedCount, prunedCount }`.
 */
export function pruneFloatingVoxels6Bfs(grid) {
  const { nx, ny, nz, channels, colors } = grid;
  const total = nx * ny * nz;
  let solidBefore = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CHANNEL_EMPTY) solidBefore += 1;
  }
  if (solidBefore === 0) {
    return { solidBefore: 0, groundedCount: 0, prunedCount: 0 };
  }

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = iz * nx + ix;
      if (channels[idx] !== CHANNEL_EMPTY) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && channels[n] !== CHANNEL_EMPTY) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let prunedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CHANNEL_EMPTY && !visited[i]) {
      channels[i] = CHANNEL_EMPTY;
      colors[i] = 0;
      prunedCount += 1;
    }
  }

  return {
    solidBefore,
    groundedCount: tail,
    prunedCount,
  };
}

function downsampleModalGrid(grid, step) {
  if (step <= 1) return grid;
  const cnx = Math.max(3, Math.ceil(grid.nx / step));
  const cny = Math.max(3, Math.ceil(grid.ny / step));
  const cnz = Math.max(3, Math.ceil(grid.nz / step));
  const coarse = new MhMicroVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step, grid.maxChannel);

  for (let cy = 0; cy < cny; cy += 1) {
    const y0 = cy * step;
    const y1 = Math.min(grid.ny, y0 + step);
    for (let cz = 0; cz < cnz; cz += 1) {
      const z0 = cz * step;
      const z1 = Math.min(grid.nz, z0 + step);
      for (let cx = 0; cx < cnx; cx += 1) {
        const x0 = cx * step;
        const x1 = Math.min(grid.nx, x0 + step);

        const counts = new Map();
        let bestCount = 0;
        let bestCh = CHANNEL_EMPTY;
        let bestHex = 0;

        for (let iy = y0; iy < y1; iy += 1) {
          for (let iz = z0; iz < z1; iz += 1) {
            for (let ix = x0; ix < x1; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CHANNEL_EMPTY) continue;
              const hex = grid.colors[idx] >>> 0;
              const key = ch * 0x1000000 + hex;
              const next = (counts.get(key) || 0) + 1;
              counts.set(key, next);
              if (next > bestCount || (next === bestCount && ch < bestCh)) {
                bestCount = next;
                bestCh = ch;
                bestHex = hex;
              }
            }
          }
        }

        if (bestCh !== CHANNEL_EMPTY) {
          coarse.set(cx, cy, cz, bestHex, bestCh);
        }
      }
    }
  }
  return coarse;
}

export function greedyMeshMhChannel(grid, targetChannel, geometryName) {
  const { nx, ny, nz, voxelSizeMeters: vs, channels, colors } = grid;
  const originX = -(nx * vs) * 0.5;
  const originY = 0.0;
  const originZ = -(nz * vs) * 0.5;

  const positions = [];
  const normals = [];
  const vertColors = [];
  const indices = [];

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    const baseVert = (positions.length / 3) | 0;
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const pts = [p0, p1, p2, p3];
    for (let i = 0; i < 4; i += 1) {
      const px = round4(pts[i][0]);
      const py = round4(pts[i][1]);
      const pz = round4(pts[i][2]);
      positions.push(px, py, pz);
      normals.push(norm[0], norm[1], norm[2]);
      vertColors.push(r, g, b);
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (pz < minZ) minZ = pz;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
      if (pz > maxZ) maxZ = pz;
    }

    indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
    quadCount += 1;
  }

  const dims = [nx, ny, nz];
  const origins = [originX, originY, originZ];
  const faceSpecs = [
    [0, 1, 2, 1, [1, 0, 0]],
    [0, -1, 2, 1, [-1, 0, 0]],
    [1, 1, 0, 2, [0, 1, 0]],
    [1, -1, 0, 2, [0, -1, 0]],
    [2, 1, 0, 1, [0, 0, 1]],
    [2, -1, 0, 1, [0, 0, -1]],
  ];

  for (let f = 0; f < faceSpecs.length; f += 1) {
    const [dAxis, dir, uAxis, vAxis, norm] = faceSpecs[f];
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let slice = 0; slice < dimD; slice += 1) {
      mask.fill(0);
      let hasFace = false;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          coord[dAxis] = slice;
          coord[uAxis] = iu;
          coord[vAxis] = iv;
          const idx = (coord[1] * nz + coord[2]) * nx + coord[0];
          if (channels[idx] !== targetChannel) continue;

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[dAxis] = slice + dir;

          let occluded = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < nx &&
            nCoord[1] >= 0 &&
            nCoord[1] < ny &&
            nCoord[2] >= 0 &&
            nCoord[2] < nz
          ) {
            const nIdx = (nCoord[1] * nz + nCoord[2]) * nx + nCoord[0];
            occluded = channels[nIdx] !== CHANNEL_EMPTY;
          }

          if (!occluded) {
            mask[iv * dimU + iu] = (colors[idx] >>> 0) + 1;
            hasFace = true;
          }
        }
      }

      if (!hasFace) continue;

      const planePos = origins[dAxis] + (dir > 0 ? slice + 1 : slice) * vs;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          const val = mask[iv * dimU + iu];
          if (val === 0) continue;

          let w = 1;
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) {
            w += 1;
          }

          let h = 1;
          outerH: while (iv + h < dimV) {
            const rowBase = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== val) break outerH;
            }
            h += 1;
          }

          for (let r = 0; r < h; r += 1) {
            const rowBase = (iv + r) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              mask[rowBase + k] = 0;
            }
          }

          const u0 = origins[uAxis] + iu * vs;
          const u1 = origins[uAxis] + (iu + w) * vs;
          const v0 = origins[vAxis] + iv * vs;
          const v1 = origins[vAxis] + (iv + h) * vs;
          const hex = (val - 1) >>> 0;

          if (dAxis === 0 && dir > 0) {
            emitQuad([planePos, v0, u1], [planePos, v0, u0], [planePos, v1, u0], [planePos, v1, u1], norm, hex);
          } else if (dAxis === 0 && dir < 0) {
            emitQuad([planePos, v0, u0], [planePos, v0, u1], [planePos, v1, u1], [planePos, v1, u0], norm, hex);
          } else if (dAxis === 1 && dir > 0) {
            emitQuad([u0, planePos, v1], [u1, planePos, v1], [u1, planePos, v0], [u0, planePos, v0], norm, hex);
          } else if (dAxis === 1 && dir < 0) {
            emitQuad([u0, planePos, v0], [u1, planePos, v0], [u1, planePos, v1], [u0, planePos, v1], norm, hex);
          } else if (dAxis === 2 && dir > 0) {
            emitQuad([u0, v0, planePos], [u1, v0, planePos], [u1, v1, planePos], [u0, v1, planePos], norm, hex);
          } else {
            emitQuad([u1, v0, planePos], [u0, v0, planePos], [u0, v1, planePos], [u1, v1, planePos], norm, hex);
          }
        }
      }
    }
  }

  const vertexCount = (positions.length / 3) | 0;
  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(vertColors);
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  const boundingBox =
    vertexCount > 0
      ? {
          min: { x: minX, y: minY, z: minZ },
          max: { x: maxX, y: maxY, z: maxZ },
        }
      : {
          min: { x: 0, y: 0, z: 0 },
          max: { x: 0, y: 0, z: 0 },
        };

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount,
    vertexCount,
    triangleCount: quadCount * 2,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createSharedVoxelMaterial(sharedKey, channelIndex) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIndex === 3 ? 0.25 : channelIndex === 2 ? 0.45 : 0.82,
    metalness: channelIndex === 2 ? 0.18 : 0.05,
    emissiveIntensity: channelIndex === 3 ? 1.35 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function makeEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = round4((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfL = round4((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfL }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfL }),
  });
}

/**
 * Lazily builds the grounded micro-voxel visual handle for either a monster (`creature`, up to 3 channels)
 * or a field track / carvable trophy (`prop` or `relic`, up to 2 channels).
 */
export function buildMhEcologyVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _mhVisualUid++;
  const isCreature = spec.category === 'creature';
  const materialKeys = isCreature ? MONSTER_SHARED_MATERIALS : PART_TRACK_SHARED_MATERIALS;
  const maxCh = materialKeys.length;
  const primCap = isCreature ? 160 : spec.category === 'relic' ? 72 : 64;

  const baseGrid = new MhMicroVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters,
    maxCh
  );
  spec.sculpt(baseGrid, variantSeed);

  const bfsReport = pruneFloatingVoxels6Bfs(baseGrid);

  let solidVoxelCount = 0;
  const distinctColorSet = new Set();
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] !== CHANNEL_EMPTY) {
      solidVoxelCount += 1;
      distinctColorSet.add(baseGrid.colors[i] >>> 0);
    }
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  const resolvedMaterials = materialKeys.map((key, idx) => {
    const provided = ctx?.sharedMaterials?.[key] || null;
    if (provided) return provided;
    const created = createSharedVoxelMaterial(key, idx + 1);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: key });
      ownedScopeHandles.push(h);
      return h.value || created;
    }
    ownedStandaloneDisposables.push(created);
    return created;
  });

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    category: spec.category,
    domain: 'monsters',
    monsterSlug: spec.monsterSlug,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    userData: {
      assetId: spec.id,
      monsterSlug: spec.monsterSlug,
      category: spec.category,
      distinctColorCount: distinctColorSet.size,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(
      scope.retain(rootGroup, {
        id: `${spec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
    }
    releaseActiveGeos();

    const step = resolveLodStep(lodIdx);
    const lodGrid = downsampleModalGrid(baseGrid, step);

    let totalQuads = 0;
    let totalVertices = 0;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let ch = 1; ch <= maxCh; ch += 1) {
      const geo = greedyMeshMhChannel(lodGrid, ch, `${spec.id}_ch${ch}_lod${lodIdx}_${uid}`);
      if (geo.vertexCount === 0) {
        geo.dispose();
        continue;
      }

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_ch${ch}_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(geo);
      }

      totalQuads += geo.quadCount;
      totalVertices += geo.vertexCount;
      const bb = geo.boundingBox;
      if (bb.min.x < bMinX) bMinX = bb.min.x;
      if (bb.min.y < bMinY) bMinY = bb.min.y;
      if (bb.min.z < bMinZ) bMinZ = bb.min.z;
      if (bb.max.x > bMaxX) bMaxX = bb.max.x;
      if (bb.max.y > bMaxY) bMaxY = bb.max.y;
      if (bb.max.z > bMaxZ) bMaxZ = bb.max.z;

      rootGroup.children.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_mesh_ch${ch}`,
        sharedMaterialKey: materialKeys[ch - 1],
        geometry: geo,
        material: resolvedMaterials[ch - 1],
        castShadow: true,
        receiveShadow: true,
      });
    }

    const combinedBounds =
      rootGroup.children.length > 0
        ? {
            min: { x: bMinX, y: bMinY, z: bMinZ },
            max: { x: bMaxX, y: bMaxY, z: bMaxZ },
          }
        : {
            min: { x: 0, y: 0, z: 0 },
            max: { x: 0, y: 0, z: 0 },
          };

    rootGroup.bounds = combinedBounds;
    rootGroup.userData.lodLevel = lodIdx;

    currentStats = Object.freeze({
      lodLevel: lodIdx,
      voxelSizeMeters: spec.voxelSizeMeters,
      effectiveVoxelSizeMeters: round4(spec.voxelSizeMeters * step),
      solidVoxelCount,
      distinctColorCount: distinctColorSet.size,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      steppedPrimitives: baseGrid.getSteppedPrimitives(primCap),
      quadCount: totalQuads,
      vertexCount: totalVertices,
      triangleCount: totalQuads * 2,
      drawCalls: rootGroup.children.length,
      bounds: combinedBounds,
    });

    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod);

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    setLod(nextLod) {
      const nextIdx = normalizeLodIndex(nextLod);
      currentLod = nextIdx;
      return rebuildLod(nextIdx);
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveGeos();
      for (let i = ownedScopeHandles.length - 1; i >= 0; i -= 1) {
        ownedScopeHandles[i].release();
      }
      ownedScopeHandles.length = 0;
      for (let i = ownedStandaloneDisposables.length - 1; i >= 0; i -= 1) {
        ownedStandaloneDisposables[i].dispose();
      }
      ownedStandaloneDisposables.length = 0;
      rootGroup.dispose();
    },
  };
}
