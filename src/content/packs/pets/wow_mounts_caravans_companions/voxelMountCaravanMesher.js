/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/voxelMountCaravanMesher.js
 * Pure-JS 3D stepped micro-voxel volume builder, 6-connected ground-support BFS verifier,
 * multi-LOD downsampler, stepped octagonal wheel helper, and 6-axis 2D greedy quad mesher
 * for Round C6 Agent 8 (`pack_c6_wow_mounts_caravans_companions`).
 *
 * Strictly zero top-level Three.js instantiation, zero smooth geometry primitives,
 * zero external loaders, and deterministic Float32Array / Uint32Array output buffers.
 */

const SOLID_BIT = 0x01000000;
const BUCKET_SHIFT = 25;
const BUCKET_MASK = 0x03;
const RGB_MASK = 0x00ffffff;

export const SHARED_MOUNT_CARAVAN_MATERIALS = Object.freeze({
  fauna: Object.freeze(['voxel_mount_organic_coat', 'voxel_mount_tack_leather']),
  pet: Object.freeze(['voxel_pet_companion_coat', 'voxel_pet_collar_gear']),
  creature: Object.freeze(['voxel_creature_barding_plate', 'voxel_creature_mana_core']),
  vessel: Object.freeze(['voxel_caravan_timber_hull', 'voxel_caravan_iron_canvas']),
});

function cleanCoord(n) {
  const r = Math.round(n * 1e6) / 1e6;
  return r === 0 ? 0 : r;
}

export function modulateProsperityHex(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return (Number(hex) & RGB_MASK) >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.88;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * 3D micro-voxel volume centered on X and Z with bottom plane grounded at y = 0.
 */
export class MicroVoxelMountVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.08) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
    this.steppedPrimitiveCount = 0;
  }

  get centerX() {
    return this.sx >> 1;
  }

  get centerZ() {
    return this.sz >> 1;
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vx + vz * this.strideZ + vy * this.strideY;
  }

  getRaw(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  encodeToken(colorHex, bucket = 0) {
    if (colorHex === 0 || colorHex === null || colorHex === undefined) return 0;
    const b = (bucket & BUCKET_MASK) << BUCKET_SHIFT;
    return (SOLID_BIT | b | (Number(colorHex) & RGB_MASK)) >>> 0;
  }

  set(vx, vy, vz, colorHex, bucket = 0) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    const tok = this.encodeToken(colorHex, bucket);
    if (tok !== 0) this.steppedPrimitiveCount += 1;
    this.data[this.index(ix, iy, iz)] = tok;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, bucket = 0) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    this.steppedPrimitiveCount += 1;
    const isFn = typeof colorOrFn === 'function';
    const constTok = isFn ? 0 : this.encodeToken(colorOrFn, bucket);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = yOff + vz * this.strideZ + ax0;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            this.data[idx] = this.encodeToken(colorOrFn(vx, vy, vz), bucket);
          } else {
            this.data[idx] = constTok;
          }
        }
      }
    }
  }

  /**
   * Symmetric box placement around centerX: dx0..dx1 (>= 0) mirrored to both -X and +X.
   */
  symBox(dx0, y0, z0, dx1, y1, z1, colorHex, bucket = 0) {
    const cx = this.centerX;
    const a = Math.min(dx0 | 0, dx1 | 0);
    const b = Math.max(dx0 | 0, dx1 | 0);
    this.box(cx + a, y0, z0, cx + b, y1, z1, colorHex, bucket);
    if (a !== 0 || b !== 0) {
      this.box(cx - b, y0, z0, cx - a, y1, z1, colorHex, bucket);
    }
  }

  symSet(dx, y, z, colorHex, bucket = 0) {
    const cx = this.centerX;
    const d = dx | 0;
    this.set(cx + d, y, z, colorHex, bucket);
    if (d !== 0) {
      this.set(cx - d, y, z, colorHex, bucket);
    }
  }

  /**
   * Stamps a pair of grounded 8-sided stepped octagonal wagon wheels at +/-dx0..dx1,
   * bottom touching vy = 0, centered at zCenter, height = 5 or 7 voxels.
   */
  symOctagonalWheelPair(dx0, dx1, zCenter, sizeVox, rimHex, spokeHex, hubHex) {
    if (sizeVox >= 7) {
      this.symBox(dx0, 0, zCenter - 1, dx1, 0, zCenter + 1, rimHex, 1);
      this.symBox(dx0, 6, zCenter - 1, dx1, 6, zCenter + 1, rimHex, 1);
      this.symBox(dx0, 2, zCenter - 3, dx1, 4, zCenter - 3, rimHex, 1);
      this.symBox(dx0, 2, zCenter + 3, dx1, 4, zCenter + 3, rimHex, 1);
      this.symBox(dx0, 1, zCenter - 2, dx1, 5, zCenter + 2, spokeHex, 0);
      this.symBox(dx0, 2, zCenter - 1, dx1, 4, zCenter + 1, hubHex, 1);
    } else {
      this.symBox(dx0, 0, zCenter - 1, dx1, 0, zCenter + 1, rimHex, 1);
      this.symBox(dx0, 4, zCenter - 1, dx1, 4, zCenter + 1, rimHex, 1);
      this.symBox(dx0, 1, zCenter - 2, dx1, 3, zCenter - 2, rimHex, 1);
      this.symBox(dx0, 1, zCenter + 2, dx1, 3, zCenter + 2, rimHex, 1);
      this.symBox(dx0, 1, zCenter - 1, dx1, 3, zCenter + 1, spokeHex, 0);
      this.symBox(dx0, 2, zCenter, dx1, 2, zCenter, hubHex, 1);
    }
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) n += 1;
    }
    return n;
  }

  countDistinctColors() {
    const set = new Set();
    for (let i = 0; i < this.data.length; i += 1) {
      const tok = this.data[i];
      if (tok !== 0) set.add(tok & RGB_MASK);
    }
    return set.size;
  }

  countActiveBuckets() {
    const set = new Set();
    for (let i = 0; i < this.data.length; i += 1) {
      const tok = this.data[i];
      if (tok !== 0) set.add((tok >>> BUCKET_SHIFT) & BUCKET_MASK);
    }
    return Math.max(1, set.size);
  }
}

/**
 * 6-connected Breadth-First Search from ground plane vy === 0.
 * Removes any ungrounded floating voxels and returns the exact count pruned.
 */
export function pruneFloatingVoxels6Bfs(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundSlice = sx * sz;
  for (let i = 0; i < groundSlice; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = (cur / strideY) | 0;
    const rem = cur - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = cur - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vx + 1 < sx) {
      const n = cur + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vz > 0) {
      const n = cur - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vz + 1 < sz) {
      const n = cur + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vy > 0) {
      const n = cur - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vy + 1 < sy) {
      const n = cur + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      data[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Downsamples a source MicroVoxelMountVolume by factor 2 for simplified LOD1 massing.
 */
export function downsampleMountVolumeLod1(src) {
  const step = 2;
  const dstSx = Math.max(1, Math.ceil(src.sx / step));
  const dstSy = Math.max(1, Math.ceil(src.sy / step));
  const dstSz = Math.max(1, Math.ceil(src.sz / step));
  const dst = new MicroVoxelMountVolume(dstSx, dstSy, dstSz, src.voxelSizeMeters * step);

  let dominantTok = SOLID_BIT | 0x808080;
  const freq = new Map();
  for (let i = 0; i < src.data.length; i += 1) {
    const tok = src.data[i];
    if (tok !== 0) freq.set(tok, (freq.get(tok) || 0) + 1);
  }
  let bestCount = -1;
  for (const [tok, cnt] of freq.entries()) {
    if (cnt > bestCount) {
      bestCount = cnt;
      dominantTok = tok;
    }
  }

  for (let dy = 0; dy < dstSy; dy += 1) {
    for (let dz = 0; dz < dstSz; dz += 1) {
      for (let dx = 0; dx < dstSx; dx += 1) {
        let count = 0;
        let sampleTok = dominantTok;
        for (let sy = dy * step; sy < Math.min(src.sy, (dy + 1) * step); sy += 1) {
          for (let sz = dz * step; sz < Math.min(src.sz, (dz + 1) * step); sz += 1) {
            for (let sx = dx * step; sx < Math.min(src.sx, (dx + 1) * step); sx += 1) {
              const t = src.getRaw(sx, sy, sz);
              if (t !== 0) {
                count += 1;
                sampleTok = t;
              }
            }
          }
        }
        const minReq = dy === 0 ? 1 : 2;
        if (count >= minReq) {
          dst.data[dst.index(dx, dy, dz)] = dy === 0 ? sampleTok : dominantTok;
        }
      }
    }
  }

  pruneFloatingVoxels6Bfs(dst);
  return dst;
}

/**
 * 6-axis 2D-slice Greedy Mesher producing outward counter-clockwise right-handed quads.
 */
export function greedyMeshMountVolume(vol, options = {}) {
  const prosperityState = options.prosperityState || 'flourishing';
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSizeMeters;
  const origin = [-(vol.sx * vs) * 0.5, 0, -(vol.sz * vs) * 0.5];

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const idxList = [];

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  const axisSpecs = [
    [0, 2, 1, -1],
    [1, 0, 2, -1],
    [2, 0, 1, 1],
  ];

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];
  const c0 = [0, 0, 0];
  const c1 = [0, 0, 0];
  const c2 = [0, 0, 0];
  const c3 = [0, 0, 0];

  for (let a = 0; a < 3; a += 1) {
    const [d, u, v, crossSign] = axisSpecs[a];
    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];
    const mask = new Uint32Array(dimU * dimV);

    for (const dirSign of [1, -1]) {
      const nx = d === 0 ? dirSign : 0;
      const ny = d === 1 ? dirSign : 0;
      const nz = d === 2 ? dirSign : 0;

      for (let slice = 0; slice < dimD; slice += 1) {
        let hasFace = false;
        const neighborSlice = slice + dirSign;

        for (let iv = 0; iv < dimV; iv += 1) {
          const rowOff = iv * dimU;
          for (let iu = 0; iu < dimU; iu += 1) {
            coord[d] = slice;
            coord[u] = iu;
            coord[v] = iv;
            const cur = vol.getRaw(coord[0], coord[1], coord[2]);
            let exposed = 0;
            if (cur !== 0) {
              if (neighborSlice < 0 || neighborSlice >= dimD) {
                exposed = cur;
              } else {
                nCoord[d] = neighborSlice;
                nCoord[u] = iu;
                nCoord[v] = iv;
                if (vol.getRaw(nCoord[0], nCoord[1], nCoord[2]) === 0) {
                  exposed = cur;
                }
              }
            }
            mask[rowOff + iu] = exposed;
            if (exposed !== 0) hasFace = true;
          }
        }

        if (!hasFace) continue;

        const planeD = origin[d] + (dirSign > 0 ? slice + 1 : slice) * vs;

        for (let iv = 0; iv < dimV; iv += 1) {
          for (let iu = 0; iu < dimU; ) {
            const tok = mask[iv * dimU + iu];
            if (tok === 0) {
              iu += 1;
              continue;
            }

            let w = 1;
            while (iu + w < dimU && mask[iv * dimU + iu + w] === tok) {
              w += 1;
            }

            let h = 1;
            growHeight: while (iv + h < dimV) {
              const checkRow = (iv + h) * dimU;
              for (let k = 0; k < w; k += 1) {
                if (mask[checkRow + iu + k] !== tok) {
                  break growHeight;
                }
              }
              h += 1;
            }

            for (let dy = 0; dy < h; dy += 1) {
              const clearRow = (iv + dy) * dimU;
              for (let dx = 0; dx < w; dx += 1) {
                mask[clearRow + iu + dx] = 0;
              }
            }

            const u0 = origin[u] + iu * vs;
            const u1 = origin[u] + (iu + w) * vs;
            const v0 = origin[v] + iv * vs;
            const v1 = origin[v] + (iv + h) * vs;

            if (crossSign * dirSign > 0) {
              c0[d] = planeD; c0[u] = u0; c0[v] = v0;
              c1[d] = planeD; c1[u] = u1; c1[v] = v0;
              c2[d] = planeD; c2[u] = u1; c2[v] = v1;
              c3[d] = planeD; c3[u] = u0; c3[v] = v1;
            } else {
              c0[d] = planeD; c0[u] = u0; c0[v] = v0;
              c1[d] = planeD; c1[u] = u0; c1[v] = v1;
              c2[d] = planeD; c2[u] = u1; c2[v] = v1;
              c3[d] = planeD; c3[u] = u1; c3[v] = v0;
            }

            const rgb = modulateProsperityHex(tok & RGB_MASK, prosperityState);
            const r = ((rgb >>> 16) & 0xff) / 255;
            const g = ((rgb >>> 8) & 0xff) / 255;
            const b = (rgb & 0xff) / 255;

            const baseVert = quadCount * 4;
            const corners = [c0, c1, c2, c3];
            const spanU = cleanCoord(w * vs);
            const spanV = cleanCoord(h * vs);
            const uvs = [
              [0, 0],
              [spanU, 0],
              [spanU, spanV],
              [0, spanV],
            ];

            for (let ci = 0; ci < 4; ci += 1) {
              const px = cleanCoord(corners[ci][0]);
              const py = cleanCoord(corners[ci][1]);
              const pz = cleanCoord(corners[ci][2]);
              posList.push(px, py, pz);
              normList.push(nx, ny, nz);
              colList.push(r, g, b);
              uvList.push(uvs[ci][0], uvs[ci][1]);
              if (px < minX) minX = px;
              if (py < minY) minY = py;
              if (pz < minZ) minZ = pz;
              if (px > maxX) maxX = px;
              if (py > maxY) maxY = py;
              if (pz > maxZ) maxZ = pz;
            }

            idxList.push(
              baseVert,
              baseVert + 1,
              baseVert + 2,
              baseVert,
              baseVert + 2,
              baseVert + 3
            );
            quadCount += 1;
            iu += w;
          }
        }
      }
    }
  }

  if (quadCount === 0) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  return {
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colors: new Float32Array(colList),
    uvs: new Float32Array(uvList),
    indices: new Uint32Array(idxList),
    primitiveCount: vol.steppedPrimitiveCount,
    quadCount,
    vertexCount: quadCount * 4,
    indexCount: quadCount * 6,
    solidVoxelCount: vol.countSolidVoxels(),
    distinctColorCount: vol.countDistinctColors(),
    activeMaterialBuckets: vol.countActiveBuckets(),
    voxelSizeMeters: vs,
    bounds: {
      min: { x: cleanCoord(minX), y: cleanCoord(minY), z: cleanCoord(minZ) },
      max: { x: cleanCoord(maxX), y: cleanCoord(maxY), z: cleanCoord(maxZ) },
    },
  };
}

/**
 * Lazily constructs a pure-JS BuiltAssetHandle inside buildVisual(ctx) and binds
 * deterministic zero-leak cleanup to ResourceScope so activeHandles === 0 after dispose().
 */
export function buildMountCaravanVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : spec.defaultPolityId || 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vol0 = new MicroVoxelMountVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters
  );
  sculptFn(vol0, spec, variantSeed);
  const prunedFloatingVoxelCount = pruneFloatingVoxels6Bfs(vol0);

  const lod0 = greedyMeshMountVolume(vol0, { prosperityState });
  const vol1 = downsampleMountVolumeLod1(vol0);
  const lod1 = greedyMeshMountVolume(vol1, { prosperityState });

  const object3D = {
    name: entry.id,
    assetId: entry.id,
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: lod0.activeMaterialBuckets,
    sharedMaterialKeys: [...entry.budget.sharedMaterialKeys],
    steppedPrimitiveCount: lod0.primitiveCount,
    prunedFloatingVoxelCount,
    distinctColorCount: lod0.distinctColorCount,
    solidVoxelCount: lod0.solidVoxelCount,
    bounds: {
      min: { ...lod0.bounds.min },
      max: { ...lod0.bounds.max },
    },
    geometryData: {
      positions: lod0.positions,
      normals: lod0.normals,
      colors: lod0.colors,
      uvs: lod0.uvs,
      indices: lod0.indices,
      primitiveCount: lod0.primitiveCount,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      indexCount: lod0.indexCount,
    },
    lodLevels: [
      {
        lod: 0,
        maxDistanceM: 36,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        geometryData: lod0,
      },
      {
        lod: 1,
        maxDistanceM: 110,
        quadCount: lod1.quadCount,
        vertexCount: lod1.vertexCount,
        geometryData: lod1,
      },
    ],
    disposed: false,
  };

  let isDisposed = false;
  let scopeHandle = null;
  let cancelCallback = null;

  function disposeHandle() {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;

    const sh = scopeHandle;
    scopeHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }

    const cb = cancelCallback;
    cancelCallback = null;
    if (typeof cb === 'function') {
      cb();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      uvs: emptyF32,
      indices: emptyU32,
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      indexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  }

  const handle = {
    assetId: entry.id,
    object3D,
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
        lod1QuadCount: lod1.quadCount,
        distinctColorCount: lod0.distinctColorCount,
        prunedFloatingVoxelCount,
        drawCalls: lod0.activeMaterialBuckets,
      };
    },
    dispose: disposeHandle,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(handle, {
        id: `visual_${entry.id}_${variantSeed}`,
        kind: 'mesh',
        category: 'mount_caravan_visual',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      cancelCallback = ctx.scope.onDispose(() => {
        cancelCallback = null;
        disposeHandle();
      });
    }
  }

  return handle;
}
