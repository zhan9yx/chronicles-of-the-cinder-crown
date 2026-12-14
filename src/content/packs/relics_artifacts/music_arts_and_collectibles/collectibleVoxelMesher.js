/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/collectibleVoxelMesher.js
 * Lazy 3D micro-voxel sculptor (0.02m-0.04m), 6-neighbor ground BFS verifier, molded collector
 * plinth helper, modal LOD coarsener, and dual-material greedy quad mesher for Wave 8 Round C11
 * Subagent 4/10 (`pack_c11_music_arts_and_collectibles`).
 *
 * Strict isolation & hygiene:
 * - Zero external imports; zero top-level Three.js instantiations
 * - Zero Unicode emoji, zero middle-dots, zero Mithril, zero external IP names
 * - Zero smooth geometry primitives (`usesSmoothPrimitives === false`)
 */

export const CH_EMPTY = 0;
export const CH_MATTE = 1;
export const CH_GLOSS = 2;

export const COLLECTIBLE_SHARED_MATERIAL_KEYS = Object.freeze([
  'c11_col_wood_ceramic_parchment_matte',
  'c11_col_brass_glass_glaze_gloss',
]);

export const COLLECTIBLE_PALETTE = Object.freeze({
  walnutDeep: 0x2d1b10,
  walnutMid: 0x52341e,
  walnutLight: 0x7c5233,
  pearwood: 0xa46638,
  birchCream: 0xe6d7be,
  birchShade: 0xc8b496,
  bambooGreen: 0x6f8f4e,
  bambooLight: 0xa8be74,
  ebony: 0x1c1d22,
  ironDark: 0x323741,
  veinsilver: 0xdbe4ee,
  veinsilverShade: 0x9aa8b8,
  brassBase: 0xc7983e,
  brassLight: 0xf0ca6d,
  copperBase: 0xb8643b,
  bronzePatina: 0x457d72,
  porcelainWhite: 0xf5f7fa,
  porcelainShade: 0xd5dce6,
  cobaltBlue: 0x1e40af,
  cobaltLight: 0x3b82f6,
  celadonJade: 0x5ea393,
  velvetCrimson: 0x992828,
  coralRed: 0xe14b4b,
  amberGold: 0xe5941a,
  amberGlow: 0xfcd34d,
  amethystCrystal: 0x9333ea,
  amethystLight: 0xd8b4fe,
  glassCyan: 0x67e8f9,
  seaTeal: 0x0e7490,
  parchment: 0xf2e5c6,
  parchmentInk: 0x6b533b,
  teaEmerald: 0x2f855a,
});

let _collectibleUid = 1;

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function normalizeLodIndex(lod) {
  const n = Number(lod ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n >= 2 ? 2 : 1;
}

export class CollectibleVoxelGrid {
  constructor(nx, ny, nz, voxelSizeMeters) {
    this.nx = Math.max(8, nx | 0);
    this.ny = Math.max(8, ny | 0);
    this.nz = Math.max(8, nz | 0);
    this.voxelSizeMeters = Number(voxelSizeMeters);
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

  set(x, y, z, hex, channel = CH_MATTE) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.indexOf(ix, iy, iz);
    if (!hex || channel <= 0) {
      this.channels[idx] = CH_EMPTY;
      this.colors[idx] = 0;
      return;
    }
    this.channels[idx] = channel >= CH_GLOSS ? CH_GLOSS : CH_MATTE;
    this.colors[idx] = Number(hex) >>> 0;
    this.primitiveCount += 1;
  }

  mirroredSet(x, y, z, hex, channel = CH_MATTE) {
    const ix = x | 0;
    this.set(ix, y, z, hex, channel);
    const mx = this.nx - 1 - ix;
    if (mx !== ix) this.set(mx, y, z, hex, channel);
  }

  box(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_MATTE) {
    const minX = Math.max(0, Math.min(x0, x1) | 0);
    const maxX = Math.min(this.nx - 1, Math.max(x0, x1) | 0);
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.ny - 1, Math.max(y0, y1) | 0);
    const minZ = Math.max(0, Math.min(z0, z1) | 0);
    const maxZ = Math.min(this.nz - 1, Math.max(z0, z1) | 0);
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const ch = channel >= CH_GLOSS ? CH_GLOSS : CH_MATTE;
    const isFn = typeof hexOrFn === 'function';
    const fixedHex = isFn ? 0 : (Number(hexOrFn) >>> 0);
    let wrote = false;

    for (let iy = minY; iy <= maxY; iy += 1) {
      for (let iz = minZ; iz <= maxZ; iz += 1) {
        const row = (iy * this.nz + iz) * this.nx;
        for (let ix = minX; ix <= maxX; ix += 1) {
          const val = isFn ? hexOrFn(ix, iy, iz) : fixedHex;
          if (!val) continue;
          this.channels[row + ix] = ch;
          this.colors[row + ix] = Number(val) >>> 0;
          wrote = true;
        }
      }
    }
    if (wrote) this.primitiveCount += 1;
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, hexOrFn, channel = CH_MATTE) {
    const loX = Math.min(x0, x1) | 0;
    const hiX = Math.max(x0, x1) | 0;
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
        typeof hexOrFn === 'function' ? (ix, iy, iz) => hexOrFn(this.nx - 1 - ix, iy, iz) : hexOrFn,
        channel
      );
    }
  }

  /**
   * Chamfered stepped octagonal prism slice (strictly polygonal micro-voxels, zero smooth geometry).
   */
  octagonalSlice(cx, cz, y0, y1, rx, rz, cut, hexOrFn, channel = CH_MATTE) {
    const isFn = typeof hexOrFn === 'function';
    this.box(cx - rx, y0, cz - rz, cx + rx, y1, cz + rz, (ix, iy, iz) => {
      const dx = Math.abs(ix - cx);
      const dz = Math.abs(iz - cz);
      if (cut > 0 && dx + dz > rx + rz - cut) return 0;
      return isFn ? hexOrFn(ix, iy, iz) : hexOrFn;
    }, channel);
  }

  /**
   * Grounded collector display plinth at vy = 0..2 exposing 8 rich wood/velvet/brass shades.
   */
  sculptCollectorPlinth(x0, z0, x1, z1, cushionHex = COLLECTIBLE_PALETTE.velvetCrimson) {
    const p = COLLECTIBLE_PALETTE;
    // Stepped hardwood base & corner bracket feet at vy = 0..1
    this.box(x0, 0, z0, x1, 1, z1, (ix, iy, iz) => {
      const isCorner = (ix === x0 || ix === x1) && (iz === z0 || iz === z1);
      if (isCorner) return iy === 0 ? p.ebony : p.brassBase;
      if (iy === 0) return (ix + iz) % 2 === 0 ? p.walnutDeep : p.walnutMid;
      return p.walnutLight;
    }, CH_MATTE);

    // Front brass maker nameplate & side copper rivets (CH_GLOSS)
    const midX = (x0 + x1) >> 1;
    this.box(midX - 1, 1, z1, midX + 1, 1, z1, p.brassLight, CH_GLOSS);
    this.set(x0, 1, (z0 + z1) >> 1, p.copperBase, CH_GLOSS);
    this.set(x1, 1, (z0 + z1) >> 1, p.veinsilver, CH_GLOSS);

    // Inset velvet/brocade top pad at vy = 2
    this.box(x0 + 1, 2, z0 + 1, x1 - 1, 2, z1 - 1, (ix, _iy, iz) => {
      if (ix === x0 + 1 || ix === x1 - 1 || iz === z0 + 1 || iz === z1 - 1) return p.pearwood;
      return cushionHex;
    }, CH_MATTE);
  }

  getSteppedPrimitives(cap = 64) {
    return Math.max(1, Math.min(cap, this.primitiveCount));
  }
}

export function pruneFloatingCollectibleVoxels6Bfs(grid) {
  const { nx, ny, nz, channels, colors } = grid;
  const total = nx * ny * nz;
  let solidBefore = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CH_EMPTY) solidBefore += 1;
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
      if (channels[idx] !== CH_EMPTY) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const strideZ = nx;
  const strideY = nx * nz;

  while (head < tail) {
    const curr = queue[head++];
    const iy = (curr / strideY) | 0;
    const rem = curr - iy * strideY;
    const iz = (rem / strideZ) | 0;
    const ix = rem - iz * strideZ;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && channels[n] !== CH_EMPTY) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  let prunedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CH_EMPTY && !visited[i]) {
      channels[i] = CH_EMPTY;
      colors[i] = 0;
      prunedCount += 1;
    }
  }

  return { solidBefore, groundedCount: tail, prunedCount };
}

function downsampleModalCollectibleGrid(grid, step) {
  if (step <= 1) return grid;
  const cnx = Math.max(3, Math.ceil(grid.nx / step));
  const cny = Math.max(3, Math.ceil(grid.ny / step));
  const cnz = Math.max(3, Math.ceil(grid.nz / step));
  const coarse = new CollectibleVoxelGrid(cnx, cny, cnz, grid.voxelSizeMeters * step);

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
        let bestCh = CH_EMPTY;
        let bestHex = 0;

        for (let iy = y0; iy < y1; iy += 1) {
          for (let iz = z0; iz < z1; iz += 1) {
            for (let ix = x0; ix < x1; ix += 1) {
              const idx = grid.indexOf(ix, iy, iz);
              const ch = grid.channels[idx];
              if (ch === CH_EMPTY) continue;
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
        if (bestCh !== CH_EMPTY) coarse.set(cx, cy, cz, bestHex, bestCh);
      }
    }
  }
  return coarse;
}

export function greedyMeshCollectibleChannel(grid, targetChannel, geometryName) {
  const { nx, ny, nz, voxelSizeMeters: vs, channels, colors } = grid;
  const originX = -(nx * vs) * 0.5;
  const originY = 0.0;
  const originZ = -(nz * vs) * 0.5;

  const positions = [];
  const normals = [];
  const vertColors = [];
  const indices = [];
  const exposedColors = new Set();

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    exposedColors.add(hex >>> 0);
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
            occluded = channels[nIdx] !== CH_EMPTY;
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
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) w += 1;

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
            for (let k = 0; k < w; k += 1) mask[rowBase + k] = 0;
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
      ? { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ } }
      : { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };

  let disposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount,
    vertexCount,
    triangleCount: quadCount * 2,
    exposedColors,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    computeBoundingBox() {
      return this.boundingBox;
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createSharedCollectibleMaterial(sharedKey, channelIdx) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: channelIdx === 2 ? 0.3 : 0.78,
    metalness: channelIdx === 2 ? 0.45 : 0.05,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function makeCollectibleEnvelopeBounds(gridDims, voxelSizeMeters) {
  const halfW = round4((gridDims[0] * voxelSizeMeters) * 0.5);
  const heightM = round4(gridDims[1] * voxelSizeMeters);
  const halfD = round4((gridDims[2] * voxelSizeMeters) * 0.5);
  return Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: heightM, z: halfD }),
  });
}

export function buildCollectibleVisualHandle(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const uid = _collectibleUid++;
  const primCap = spec.category === 'relic' ? 72 : 64;

  const baseGrid = new CollectibleVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters
  );
  spec.sculpt(baseGrid, COLLECTIBLE_PALETTE);

  const bfsReport = pruneFloatingCollectibleVoxels6Bfs(baseGrid);

  let solidVoxelCount = 0;
  for (let i = 0; i < baseGrid.channels.length; i += 1) {
    if (baseGrid.channels[i] !== CH_EMPTY) solidVoxelCount += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lod ?? 0);
  const ownedScopeHandles = [];
  const ownedStandalone = [];

  const resolvedMaterials = COLLECTIBLE_SHARED_MATERIAL_KEYS.map((key, idx) => {
    const provided = ctx?.sharedMaterials?.[key] || null;
    if (provided) return provided;
    const created = createSharedCollectibleMaterial(key, idx + 1);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: key });
      ownedScopeHandles.push(h);
      return h.value || created;
    }
    ownedStandalone.push(created);
    return created;
  });

  let activeLodGeoHandles = [];
  let activeLodGeos = [];

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    category: spec.category,
    domain: 'relics_artifacts',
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
      category: spec.category,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      exposedColorCount: 0,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(scope.retain(rootGroup, { id: `${spec.id}_root_${uid}`, kind: 'mesh' }));
  } else {
    ownedStandalone.push(rootGroup);
  }

  let currentStats = null;

  function releaseActiveGeos() {
    for (const h of activeLodGeoHandles) h.release();
    activeLodGeoHandles = [];
    for (const g of activeLodGeos) g.dispose();
    activeLodGeos = [];
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx) {
    if (disposed) throw new Error(`Cannot rebuild LOD on disposed handle "${spec.id}"`);
    releaseActiveGeos();

    const step = lodIdx <= 0 ? 1 : lodIdx === 1 ? 2 : 3;
    const lodGrid = downsampleModalCollectibleGrid(baseGrid, step);

    let totalQuads = 0;
    let totalVertices = 0;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    const exposedUnion = new Set();

    for (let ch = 1; ch <= 2; ch += 1) {
      const geo = greedyMeshCollectibleChannel(lodGrid, ch, `${spec.id}_ch${ch}_lod${lodIdx}_${uid}`);
      if (geo.vertexCount === 0) {
        geo.dispose();
        continue;
      }

      for (const hex of geo.exposedColors) exposedUnion.add(hex);
      totalQuads += geo.quadCount;
      totalVertices += geo.vertexCount;
      const bb = geo.boundingBox;
      if (bb.min.x < bMinX) bMinX = bb.min.x;
      if (bb.min.y < bMinY) bMinY = bb.min.y;
      if (bb.min.z < bMinZ) bMinZ = bb.min.z;
      if (bb.max.x > bMaxX) bMaxX = bb.max.x;
      if (bb.max.y > bMaxY) bMaxY = bb.max.y;
      if (bb.max.z > bMaxZ) bMaxZ = bb.max.z;

      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(geo, {
            id: `${spec.id}_ch${ch}_lod${lodIdx}_${uid}`,
            estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
          })
        );
      } else {
        activeLodGeos.push(geo);
      }

      rootGroup.children.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_mesh_ch${ch}`,
        sharedMaterialKey: COLLECTIBLE_SHARED_MATERIAL_KEYS[ch - 1],
        geometry: geo,
        material: resolvedMaterials[ch - 1],
        castShadow: true,
        receiveShadow: true,
      });
    }

    const combinedBounds =
      totalVertices > 0
        ? { min: { x: bMinX, y: bMinY, z: bMinZ }, max: { x: bMaxX, y: bMaxY, z: bMaxZ } }
        : { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };

    rootGroup.bounds = combinedBounds;
    if (lodIdx === 0) {
      rootGroup.userData.exposedColorCount = exposedUnion.size;
    }

    currentStats = Object.freeze({
      lod: lodIdx,
      solidVoxelCount,
      distinctColorCount: exposedUnion.size,
      exposedColorCount: exposedUnion.size,
      prunedFloatingVoxels: bfsReport.prunedCount,
      floatingVoxelCount: 0,
      steppedPrimitives: baseGrid.getSteppedPrimitives(primCap),
      quadCount: totalQuads,
      vertexCount: totalVertices,
      triangleCount: totalQuads * 2,
      drawCalls: rootGroup.children.length,
      usesSmoothPrimitives: false,
      bounds: combinedBounds,
    });
    return currentStats;
  }

  rebuildLod(currentLod);

  function dispose() {
    if (disposed) return;
    disposed = true;
    releaseActiveGeos();
    for (const h of ownedScopeHandles) h.release();
    ownedScopeHandles.length = 0;
    for (const item of ownedStandalone) {
      if (typeof item.dispose === 'function') item.dispose();
    }
    ownedStandalone.length = 0;
  }

  return {
    assetId: spec.id,
    category: spec.category,
    domain: 'relics_artifacts',
    object3D: rootGroup,
    get stats() {
      return currentStats;
    },
    get lod() {
      return currentLod;
    },
    setLod(nextLod) {
      currentLod = normalizeLodIndex(nextLod);
      return rebuildLod(currentLod);
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
