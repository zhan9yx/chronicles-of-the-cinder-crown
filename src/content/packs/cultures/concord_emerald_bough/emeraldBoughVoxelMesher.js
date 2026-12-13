/**
 * @file src/content/packs/cultures/concord_emerald_bough/emeraldBoughVoxelMesher.js
 * Isomorphic stepped micro-voxel sculptor, 6-neighbor BFS structural grounding verifier,
 * and 6-face 2D greedy quad mesher for Track C C3-03 (`cultures/concord_emerald_bough`).
 *
 * Enforces:
 * - Zero top-level geometry or rendering allocations (100% lazy inside buildVisual).
 * - Zero smooth geometry primitives (100% stepped micro-voxel boxes & greedy quads).
 * - Supports grounded y = 0 assets and y = -2.4m anti-floating building foundation skirts.
 * - Supports 1-draw-call single-layer meshing (`dish_tableware`) and 2-draw-call dual-layer meshing.
 */

export const CHANNEL_EMPTY = 0;
export const CHANNEL_PRIMARY = 1;
export const CHANNEL_ACCENT = 2;

let _cultureVisualUid = 1;

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

function normalizeLodStep(lodIdx) {
  if (lodIdx === 2) return 3;
  if (lodIdx === 1) return 2;
  return 1;
}

/**
 * Creates a stepped 3D micro-voxel volume centered on X and Z with explicit base `originY`
 * (`0` for standard grounded assets, `-2.4` for architectural buildings with foundation skirts).
 */
export function createCultureVoxelGrid(nx, ny, nz, voxelSizeMeters, originY = 0) {
  const sx = Math.max(3, nx | 0);
  const sy = Math.max(3, ny | 0);
  const sz = Math.max(3, nz | 0);
  const total = sx * sy * sz;
  const channels = new Uint8Array(total);
  const colors = new Uint32Array(total);
  let steppedPrimitives = 0;

  function indexOf(ix, iy, iz) {
    return (iy * sz + iz) * sx + ix;
  }

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_PRIMARY) {
    if (ix < 0 || ix >= sx || iy < 0 || iy >= sy || iz < 0 || iz >= sz) return;
    const idx = (iy * sz + iz) * sx + ix;
    channels[idx] = channel;
    colors[idx] = colorHex >>> 0;
  }

  function clearBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        let rowIdx = (iy * sz + iz) * sx + ax0;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          channels[rowIdx] = CHANNEL_EMPTY;
          colors[rowIdx] = 0;
          rowIdx += 1;
        }
      }
    }
  }

  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    const ax0 = clampInt(Math.min(x0, x1), 0, sx - 1);
    const ax1 = clampInt(Math.max(x0, x1), 0, sx - 1);
    const ay0 = clampInt(Math.min(y0, y1), 0, sy - 1);
    const ay1 = clampInt(Math.max(y0, y1), 0, sy - 1);
    const az0 = clampInt(Math.min(z0, z1), 0, sz - 1);
    const az1 = clampInt(Math.max(z0, z1), 0, sz - 1);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    steppedPrimitives += 1;
    const hex = colorHex >>> 0;
    for (let iy = ay0; iy <= ay1; iy += 1) {
      for (let iz = az0; iz <= az1; iz += 1) {
        let rowIdx = (iy * sz + iz) * sx + ax0;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          channels[rowIdx] = channel;
          colors[rowIdx] = hex;
          rowIdx += 1;
        }
      }
    }
  }

  function fillMirroredX(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel = CHANNEL_PRIMARY) {
    fillSteppedBox(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel);
    const mx0 = sx - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = sx - 1 - Math.min(xLeft0, xLeft1);
    if (mx0 !== Math.min(xLeft0, xLeft1) || mx1 !== Math.max(xLeft0, xLeft1)) {
      fillSteppedBox(mx0, y0, z0, mx1, y1, z1, colorHex, channel);
    }
  }

  /**
   * Sculpts an elven double-curved stepped verdigris roof (steep lower sweep + flared eaves + gentler crown)
   * ensuring 6-axis face adjacency between every roof tier and the supporting wall top.
   */
  function sculptElvenDoubleCurveRoof(x0, x1, z0, z1, baseY, ridgeAxis, primaryTileHex, accentRidgeHex) {
    let curX0 = x0;
    let curX1 = x1;
    let curZ0 = z0;
    let curZ1 = z1;
    let curY = baseY;
    let tier = 0;

    while (curX0 <= curX1 && curZ0 <= curZ1 && curY < sy - 1) {
      const hex = (curX1 - curX0 <= 1 || curZ1 - curZ0 <= 1) ? accentRidgeHex : primaryTileHex;
      // Two-voxel overlap height on upper curve tiers guarantees 6-connected face adjacency when stepping inward
      const hSpan = tier >= 2 ? 2 : 1;
      const yTop = Math.min(sy - 1, curY + hSpan - 1);
      fillSteppedBox(curX0, curY, curZ0, curX1, yTop, curZ1, hex, CHANNEL_PRIMARY);

      if (ridgeAxis === 'x') {
        if (curZ1 - curZ0 <= 1) break;
        curZ0 += 1;
        curZ1 -= 1;
      } else if (ridgeAxis === 'z') {
        if (curX1 - curX0 <= 1) break;
        curX0 += 1;
        curX1 -= 1;
      } else {
        if (curX1 - curX0 <= 1 && curZ1 - curZ0 <= 1) break;
        if (curX1 - curX0 > 1) {
          curX0 += 1;
          curX1 -= 1;
        }
        if (curZ1 - curZ0 > 1) {
          curZ0 += 1;
          curZ1 -= 1;
        }
      }
      curY = yTop;
      tier += 1;
    }
  }

  return {
    nx: sx,
    ny: sy,
    nz: sz,
    voxelSizeMeters,
    originY,
    channels,
    colors,
    indexOf,
    setVoxel,
    clearBox,
    fillSteppedBox,
    fillMirroredX,
    sculptElvenDoubleCurveRoof,
    getSteppedPrimitives() {
      return steppedPrimitives;
    },
  };
}

/**
 * Runs a 6-neighbor (`+-X, +-Y, +-Z`) Breadth-First Search starting from grounded slice `iy = 0`
 * to verify zero disconnected / floating solid voxels.
 */
export function verifyZeroFloatingVoxels6Bfs(grid) {
  const { nx, ny, nz, channels } = grid;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CHANNEL_EMPTY) {
      solidCount += 1;
    }
  }

  // Seed BFS from all grounded bottom-plane voxels at iy = 0
  for (let iz = 0; iz < nz; iz += 1) {
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = iz * nx + ix;
      if (channels[idx] !== CHANNEL_EMPTY) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;

  while (head < tail) {
    const curr = queue[head++];
    const iy = Math.floor(curr / strideY);
    const rem = curr - iy * strideY;
    const iz = Math.floor(rem / strideZ);
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (channels[n] !== CHANNEL_EMPTY && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const groundedCount = tail;
  const floatingCount = solidCount - groundedCount;
  return {
    solidCount,
    groundedCount,
    floatingCount,
    zeroFloatingVerified: solidCount > 0 && floatingCount === 0,
  };
}

function downsampleCultureGrid(grid, step, singleChannelMode = false) {
  if (step <= 1) return grid;
  const cnx = Math.max(3, Math.ceil(grid.nx / step));
  const cny = Math.max(3, Math.ceil(grid.ny / step));
  const cnz = Math.max(3, Math.ceil(grid.nz / step));
  const coarse = createCultureVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step, grid.originY);

  for (let cy = 0; cy < cny; cy += 1) {
    const y0 = cy * step;
    const y1 = Math.min(grid.ny, y0 + step);
    for (let cz = 0; cz < cnz; cz += 1) {
      const z0 = cz * step;
      const z1 = Math.min(grid.nz, z0 + step);
      for (let cx = 0; cx < cnx; cx += 1) {
        const x0 = cx * step;
        const x1 = Math.min(grid.nx, x0 + step);

        let primaryHits = 0;
        let accentHits = 0;
        let primaryHex = 0;
        let accentHex = 0;

        for (let iy = y0; iy < y1; iy += 1) {
          for (let iz = z0; iz < z1; iz += 1) {
            for (let ix = x0; ix < x1; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CHANNEL_PRIMARY) {
                primaryHits += 1;
                primaryHex = grid.colors[idx];
              } else if (ch === CHANNEL_ACCENT) {
                accentHits += 1;
                accentHex = grid.colors[idx];
              }
            }
          }
        }

        if (singleChannelMode) {
          if (accentHits > 0 && accentHits >= primaryHits) {
            coarse.setVoxel(cx, cy, cz, accentHex, CHANNEL_PRIMARY);
          } else if (primaryHits > 0) {
            coarse.setVoxel(cx, cy, cz, primaryHex, CHANNEL_PRIMARY);
          } else if (accentHits > 0) {
            coarse.setVoxel(cx, cy, cz, accentHex, CHANNEL_PRIMARY);
          }
        } else if (accentHits > 0 && accentHits >= primaryHits) {
          coarse.setVoxel(cx, cy, cz, accentHex, CHANNEL_ACCENT);
        } else if (primaryHits > 0) {
          coarse.setVoxel(cx, cy, cz, primaryHex, CHANNEL_PRIMARY);
        } else if (accentHits > 0) {
          coarse.setVoxel(cx, cy, cz, accentHex, CHANNEL_ACCENT);
        }
      }
    }
  }
  return coarse;
}

/**
 * 6-face 2D greedy quad mesher. When `mergeAllNonEmpty` is true (`dish_tableware`),
 * merges all solid voxels into a single vertex-colored BufferGeometry (1 draw call).
 */
export function greedyMeshCultureChannel(grid, targetChannel, geometryName, mergeAllNonEmpty = false) {
  const { nx, ny, nz, voxelSizeMeters: cv, originY, channels, colors } = grid;
  const originX = -(nx * cv) * 0.5;
  const originZ = -(nz * cv) * 0.5;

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
      const pt = pts[i];
      const px = Math.round(pt[0] * 10000) / 10000;
      const py = Math.round(pt[1] * 10000) / 10000;
      const pz = Math.round(pt[2] * 10000) / 10000;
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
          const ch = channels[idx];
          if (mergeAllNonEmpty ? ch === CHANNEL_EMPTY : ch !== targetChannel) continue;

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

      const planePos = origins[dAxis] + (dir > 0 ? slice + 1 : slice) * cv;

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

          const u0 = origins[uAxis] + iu * cv;
          const u1 = origins[uAxis] + (iu + w) * cv;
          const v0 = origins[vAxis] + iv * cv;
          const v1 = origins[vAxis] + (iv + h) * cv;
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
          min: { x: 0, y: originY, z: 0 },
          max: { x: 0, y: originY, z: 0 },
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

function createCultureMaterialDescriptor(sharedKey, isEmissiveOrAccent, emissiveHex = 0x000000) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isEmissiveOrAccent ? 0.32 : 0.82,
    metalness: isEmissiveOrAccent ? 0.24 : 0.08,
    emissiveHex: isEmissiveOrAccent ? emissiveHex : 0x000000,
    emissiveIntensity: emissiveHex ? 0.85 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the 3D greedy micro-voxel visual handle for any Concord of the Emerald Bough asset.
 */
export function buildEmeraldBoughVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _cultureVisualUid++;
  const originY = Number(spec.originY ?? 0);
  const singleDrawCall = spec.budget.declaredDrawCalls === 1;

  const baseGrid = createCultureVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.budget.voxelSizeMeters,
    originY
  );
  spec.sculptVolume(baseGrid, variantSeed, ctx);

  const bfsCheck = spec.verify6Bfs ? verifyZeroFloatingVoxels6Bfs(baseGrid) : null;

  let primaryVoxels = 0;
  let accentVoxels = 0;
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] === CHANNEL_PRIMARY) primaryVoxels += 1;
    else if (baseGrid.channels[i] === CHANNEL_ACCENT) accentVoxels += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  const primaryMatKey = spec.budget.sharedMaterialKeys[0];
  const accentMatKey = spec.budget.sharedMaterialKeys[1] || primaryMatKey;

  let primaryMaterial = ctx?.sharedMaterials?.[primaryMatKey] || null;
  if (!primaryMaterial) {
    const created = createCultureMaterialDescriptor(primaryMatKey, false, 0x000000);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: primaryMatKey });
      ownedScopeHandles.push(h);
      primaryMaterial = h.value || created;
    } else {
      primaryMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  let accentMaterial = primaryMaterial;
  if (!singleDrawCall) {
    accentMaterial = ctx?.sharedMaterials?.[accentMatKey] || null;
    if (!accentMaterial) {
      const created = createCultureMaterialDescriptor(accentMatKey, true, spec.emissiveHex ?? 0x7dd3fc);
      if (scope && typeof scope.retain === 'function') {
        const h = scope.retain(created, { kind: 'material', sharedKey: accentMatKey });
        ownedScopeHandles.push(h);
        accentMaterial = h.value || created;
      } else {
        accentMaterial = created;
        ownedStandaloneDisposables.push(created);
      }
    }
  }

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    category: spec.category,
    polityId: 'concord_emerald_bough',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    bounds: { min: { x: 0, y: originY, z: 0 }, max: { x: 0, y: originY, z: 0 } },
    userData: {
      assetId: spec.id,
      category: spec.category,
      polityId: 'concord_emerald_bough',
      lodLevel: currentLod,
      bfsConnectivity: bfsCheck,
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

  function releaseActiveLodGeos() {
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
      throw new Error(`Cannot rebuild LOD on disposed culture handle "${spec.id}"`);
    }
    releaseActiveLodGeos();

    const step = normalizeLodStep(lodIdx);
    const lodGrid = downsampleCultureGrid(baseGrid, step, singleDrawCall);
    const meshes = [];
    let totalQuads = 0;
    let totalVertices = 0;
    let totalTriangles = 0;

    if (singleDrawCall) {
      const mergedGeo = greedyMeshCultureChannel(
        lodGrid,
        CHANNEL_PRIMARY,
        `${spec.id}_merged_lod${lodIdx}_${uid}`,
        true
      );
      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(mergedGeo, {
            id: `${spec.id}_merged_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: mergedGeo.vertexCount * 36 + mergedGeo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(mergedGeo);
      }
      if (mergedGeo.vertexCount > 0) {
        meshes.push({
          isObject3D: true,
          isMesh: true,
          type: 'Mesh',
          name: `${spec.id}_single_mesh`,
          sharedMaterialKey: primaryMatKey,
          geometry: mergedGeo,
          material: primaryMaterial,
          castShadow: true,
          receiveShadow: true,
        });
      }
      totalQuads = mergedGeo.quadCount;
      totalVertices = mergedGeo.vertexCount;
      totalTriangles = mergedGeo.triangleCount;
    } else {
      const primaryGeo = greedyMeshCultureChannel(
        lodGrid,
        CHANNEL_PRIMARY,
        `${spec.id}_primary_lod${lodIdx}_${uid}`,
        false
      );
      const accentGeo = greedyMeshCultureChannel(
        lodGrid,
        CHANNEL_ACCENT,
        `${spec.id}_accent_lod${lodIdx}_${uid}`,
        false
      );

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(primaryGeo, {
            id: `${spec.id}_primary_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: primaryGeo.vertexCount * 36 + primaryGeo.index.count * 4,
          }),
          scope.trackGeometry(accentGeo, {
            id: `${spec.id}_accent_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: accentGeo.vertexCount * 36 + accentGeo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(primaryGeo, accentGeo);
      }

      if (primaryGeo.vertexCount > 0) {
        meshes.push({
          isObject3D: true,
          isMesh: true,
          type: 'Mesh',
          name: `${spec.id}_primary_mesh`,
          sharedMaterialKey: primaryMatKey,
          geometry: primaryGeo,
          material: primaryMaterial,
          castShadow: true,
          receiveShadow: true,
        });
      }
      if (accentGeo.vertexCount > 0) {
        meshes.push({
          isObject3D: true,
          isMesh: true,
          type: 'Mesh',
          name: `${spec.id}_accent_mesh`,
          sharedMaterialKey: accentMatKey,
          geometry: accentGeo,
          material: accentMaterial,
          castShadow: true,
          receiveShadow: true,
        });
      }
      totalQuads = primaryGeo.quadCount + accentGeo.quadCount;
      totalVertices = primaryGeo.vertexCount + accentGeo.vertexCount;
      totalTriangles = primaryGeo.triangleCount + accentGeo.triangleCount;
    }

    rootGroup.children.push(...meshes);
    rootGroup.userData.lodLevel = lodIdx;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (const m of meshes) {
      const bb = m.geometry.boundingBox;
      if (bb.min.x < bMinX) bMinX = bb.min.x;
      if (bb.min.y < bMinY) bMinY = bb.min.y;
      if (bb.min.z < bMinZ) bMinZ = bb.min.z;
      if (bb.max.x > bMaxX) bMaxX = bb.max.x;
      if (bb.max.y > bMaxY) bMaxY = bb.max.y;
      if (bb.max.z > bMaxZ) bMaxZ = bb.max.z;
    }

    const combinedBounds =
      meshes.length > 0
        ? {
            min: { x: bMinX, y: bMinY, z: bMinZ },
            max: { x: bMaxX, y: bMaxY, z: bMaxZ },
          }
        : {
            min: { x: 0, y: originY, z: 0 },
            max: { x: 0, y: originY, z: 0 },
          };

    rootGroup.bounds = combinedBounds;

    currentStats = Object.freeze({
      lodLevel: lodIdx,
      voxelSizeMeters: spec.budget.voxelSizeMeters,
      effectiveVoxelSizeMeters: Math.round(spec.budget.voxelSizeMeters * step * 10000) / 10000,
      solidVoxelCount: primaryVoxels + accentVoxels,
      primaryVoxels,
      accentVoxels,
      steppedPrimitives: baseGrid.getSteppedPrimitives(),
      quadCount: totalQuads,
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      drawCalls: meshes.length,
      bounds: combinedBounds,
      floatingVoxelCount: bfsCheck ? bfsCheck.floatingCount : 0,
      zeroFloatingVerified: bfsCheck ? bfsCheck.zeroFloatingVerified : true,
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
      releaseActiveLodGeos();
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
