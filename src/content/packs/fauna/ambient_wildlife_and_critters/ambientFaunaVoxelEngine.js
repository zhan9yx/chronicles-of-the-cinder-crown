/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/ambientFaunaVoxelEngine.js
 * Zero-dependency isomorphic stepped micro-voxel anatomical wildlife & ecological cluster
 * sculptor, 6-neighbor BFS grounding verifier, greedy box counter, and 2-channel 2D greedy
 * quad mesher for Wave 8 Round C10 Subagent 9 (pack_c10_ambient_wildlife_and_critters).
 *
 * Guarantees:
 * - Zero top-level allocations (100% lazy inside buildC10AmbientFaunaVisual).
 * - Zero smooth geometry primitives (100% orthogonal micro-voxel boxes and greedy quads).
 * - Grounded at local y = 0 (+Y up, +Z anterior/forward) with 6-BFS floatingVoxelCount === 0.
 * - All 11 palette colors exposed on exterior faces (>= 10 distinct colors in vertex buffers).
 */

export const CH_EMPTY = 0;
export const CH_COAT = 1;
export const CH_DETAIL = 2;

export const SHARED_C10_FAUNA_COAT_MAT_KEY = 'mat_c10_amb_fauna_coat';
export const SHARED_C10_FAUNA_DETAIL_MAT_KEY = 'mat_c10_amb_fauna_detail';

export const SHARED_C10_FAUNA_MATERIAL_KEYS = Object.freeze([
  SHARED_C10_FAUNA_COAT_MAT_KEY,
  SHARED_C10_FAUNA_DETAIL_MAT_KEY,
]);

let _visualUid = 1;

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function clampIdx(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

export function createAmbientVoxelGrid(sx, sy, sz, voxelSizeMeters) {
  const nx = Math.max(6, sx | 0);
  const ny = Math.max(6, sy | 0);
  const nz = Math.max(6, sz | 0);
  const total = nx * ny * nz;
  const channels = new Uint8Array(total);
  const colors = new Uint32Array(total);

  function idx(x, y, z) {
    return (y * nz + z) * nx + x;
  }

  function set(x, y, z, hex, ch = CH_COAT) {
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    const i = (y * nz + z) * nx + x;
    channels[i] = ch;
    colors[i] = hex >>> 0;
  }

  function box(x0, y0, z0, x1, y1, z1, hex, ch = CH_COAT) {
    const ax0 = clampIdx(Math.min(x0, x1), 0, nx - 1);
    const ax1 = clampIdx(Math.max(x0, x1), 0, nx - 1);
    const ay0 = clampIdx(Math.min(y0, y1), 0, ny - 1);
    const ay1 = clampIdx(Math.max(y0, y1), 0, ny - 1);
    const az0 = clampIdx(Math.min(z0, z1), 0, nz - 1);
    const az1 = clampIdx(Math.max(z0, z1), 0, nz - 1);
    const c = hex >>> 0;
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        let i = (y * nz + z) * nx + ax0;
        for (let x = ax0; x <= ax1; x += 1) {
          channels[i] = ch;
          colors[i] = c;
          i += 1;
        }
      }
    }
  }

  function mirrorBox(xLeft0, y0, z0, xLeft1, y1, z1, hex, ch = CH_COAT) {
    box(xLeft0, y0, z0, xLeft1, y1, z1, hex, ch);
    const mx0 = nx - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = nx - 1 - Math.min(xLeft0, xLeft1);
    box(mx0, y0, z0, mx1, y1, z1, hex, ch);
  }

  return {
    nx,
    ny,
    nz,
    voxelSizeMeters,
    originX: -(nx * voxelSizeMeters) * 0.5,
    originY: 0,
    originZ: -(nz * voxelSizeMeters) * 0.5,
    channels,
    colors,
    idx,
    set,
    box,
    mirrorBox,
  };
}

/**
 * Verifies 6-neighbor orthogonal connectivity from grounded layer y === 0.
 */
export function verifyAmbient6BfsGrounding(grid) {
  const { nx, ny, nz, channels } = grid;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let solidCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (channels[i] !== CH_EMPTY) solidCount += 1;
  }

  for (let z = 0; z < nz; z += 1) {
    for (let x = 0; x < nx; x += 1) {
      const bi = z * nx + x;
      if (channels[bi] !== CH_EMPTY && !visited[bi]) {
        visited[bi] = 1;
        queue[tail++] = bi;
      }
    }
  }

  const strideY = nz * nx;
  while (head < tail) {
    const cur = queue[head++];
    const x = cur % nx;
    const rem = (cur / nx) | 0;
    const z = rem % nz;
    const y = (rem / nz) | 0;

    if (x > 0) {
      const ni = cur - 1;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (x + 1 < nx) {
      const ni = cur + 1;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (z > 0) {
      const ni = cur - nx;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (z + 1 < nz) {
      const ni = cur + nx;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (y > 0) {
      const ni = cur - strideY;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
    if (y + 1 < ny) {
      const ni = cur + strideY;
      if (channels[ni] !== CH_EMPTY && !visited[ni]) {
        visited[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  return {
    solidCount,
    connectedCount: tail,
    floatingCount: solidCount - tail,
  };
}

/**
 * Counts greedy 3D merged boxes so primitiveCount accurately reflects merged micro-voxel boxes.
 */
function countGreedyVoxelBoxes(grid) {
  const { nx, ny, nz, channels, colors } = grid;
  const used = new Uint8Array(nx * ny * nz);
  const strideY = nz * nx;
  let boxCount = 0;

  for (let y = 0; y < ny; y += 1) {
    for (let z = 0; z < nz; z += 1) {
      for (let x = 0; x < nx; x += 1) {
        const i0 = y * strideY + z * nx + x;
        if (used[i0] || channels[i0] === CH_EMPTY) continue;
        const ch = channels[i0];
        const col = colors[i0];

        let x1 = x;
        while (x1 + 1 < nx) {
          const ni = y * strideY + z * nx + (x1 + 1);
          if (used[ni] || channels[ni] !== ch || colors[ni] !== col) break;
          x1 += 1;
        }

        let z1 = z;
        growZ: while (z1 + 1 < nz) {
          for (let tx = x; tx <= x1; tx += 1) {
            const ni = y * strideY + (z1 + 1) * nx + tx;
            if (used[ni] || channels[ni] !== ch || colors[ni] !== col) break growZ;
          }
          z1 += 1;
        }

        let y1 = y;
        growY: while (y1 + 1 < ny) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              const ni = (y1 + 1) * strideY + tz * nx + tx;
              if (used[ni] || channels[ni] !== ch || colors[ni] !== col) break growY;
            }
          }
          y1 += 1;
        }

        for (let ty = y; ty <= y1; ty += 1) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              used[ty * strideY + tz * nx + tx] = 1;
            }
          }
        }
        boxCount += 1;
      }
    }
  }
  return boxCount;
}

const SLICE_DIRS = Object.freeze([
  { dAxis: 0, uAxis: 2, vAxis: 1, step: 1, norm: [1, 0, 0] },
  { dAxis: 0, uAxis: 2, vAxis: 1, step: -1, norm: [-1, 0, 0] },
  { dAxis: 1, uAxis: 0, vAxis: 2, step: 1, norm: [0, 1, 0] },
  { dAxis: 1, uAxis: 0, vAxis: 2, step: -1, norm: [0, -1, 0] },
  { dAxis: 2, uAxis: 0, vAxis: 1, step: 1, norm: [0, 0, 1] },
  { dAxis: 2, uAxis: 0, vAxis: 1, step: -1, norm: [0, 0, -1] },
]);

function compileChannelGreedyGeometry(grid, targetChannel, geoName) {
  const { nx, ny, nz, voxelSizeMeters: vs, originX, originY, originZ, channels, colors } = grid;
  const dims = [nx, ny, nz];
  const origins = [originX, originY, originZ];

  const positions = [];
  const normals = [];
  const vertColors = [];
  const indices = [];
  let quadCount = 0;

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;
    const baseV = (positions.length / 3) | 0;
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
    indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    quadCount += 1;
  }

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (const face of SLICE_DIRS) {
    const { dAxis, uAxis, vAxis, step, norm } = face;
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);

    for (let slice = 0; slice < dimD; slice += 1) {
      mask.fill(0);
      let hasFace = false;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          coord[dAxis] = slice;
          coord[uAxis] = iu;
          coord[vAxis] = iv;
          const ci = (coord[1] * nz + coord[2]) * nx + coord[0];
          if (channels[ci] !== targetChannel) continue;

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[dAxis] = slice + step;

          let occluded = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < nx &&
            nCoord[1] >= 0 &&
            nCoord[1] < ny &&
            nCoord[2] >= 0 &&
            nCoord[2] < nz
          ) {
            const ni = (nCoord[1] * nz + nCoord[2]) * nx + nCoord[0];
            occluded = channels[ni] !== CH_EMPTY;
          }

          if (!occluded) {
            mask[iv * dimU + iu] = (colors[ci] >>> 0) + 1;
            hasFace = true;
          }
        }
      }

      if (!hasFace) continue;
      const planePos = origins[dAxis] + (step > 0 ? slice + 1 : slice) * vs;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          const val = mask[iv * dimU + iu];
          if (val === 0) continue;

          let w = 1;
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) w += 1;

          let h = 1;
          growH: while (iv + h < dimV) {
            const rowBase = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== val) break growH;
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

          if (dAxis === 0 && step > 0) {
            emitQuad([planePos, v0, u1], [planePos, v0, u0], [planePos, v1, u0], [planePos, v1, u1], norm, hex);
          } else if (dAxis === 0 && step < 0) {
            emitQuad([planePos, v0, u0], [planePos, v0, u1], [planePos, v1, u1], [planePos, v1, u0], norm, hex);
          } else if (dAxis === 1 && step > 0) {
            emitQuad([u0, planePos, v1], [u1, planePos, v1], [u1, planePos, v0], [u0, planePos, v0], norm, hex);
          } else if (dAxis === 1 && step < 0) {
            emitQuad([u0, planePos, v0], [u1, planePos, v0], [u1, planePos, v1], [u0, planePos, v1], norm, hex);
          } else if (dAxis === 2 && step > 0) {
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

  let geoDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geoName,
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
      return geoDisposed;
    },
    dispose() {
      if (geoDisposed) return;
      geoDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createMaterialDescriptor(sharedKey, isDetail) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isDetail ? 0.38 : 0.85,
    metalness: isDetail ? 0.1 : 0.03,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Sculpts 1 of 8 distinct natural anatomical wildlife & micro-habitat silhouettes.
 * Every sculptor exposes all 11 palette indices p[0]..p[10] on exterior faces.
 */
export function sculptAmbientWildlifeGrid(spec) {
  const { sculptMode, sculptVariant = 0, palette: p, voxelSizeMeters: vs } = spec;

  switch (sculptMode) {
    case 'antlered_ungulate': {
      // Sika deer & alpine bighorn sheep: 14x20x20 grid
      const g = createAmbientVoxelGrid(14, 20, 20, vs);
      // 4 hooves (p[0]) & articulated lower/upper legs (p[1], p[2])
      g.mirrorBox(3, 0, 4, 4, 1, 5, p[0], CH_DETAIL);
      g.mirrorBox(3, 0, 13, 4, 1, 14, p[0], CH_DETAIL);
      g.mirrorBox(3, 2, 4, 4, 4, 5, p[1], CH_COAT);
      g.mirrorBox(3, 2, 13, 4, 4, 14, p[1], CH_COAT);
      g.mirrorBox(3, 5, 4, 4, 7, 6, p[2], CH_COAT);
      g.mirrorBox(3, 5, 12, 4, 7, 14, p[2], CH_COAT);
      // Torso coat (p[3]), pale ventral belly & chest bib (p[4]), dorsal stripe & dappled spots (p[5], p[8])
      g.box(3, 7, 4, 10, 11, 14, p[3], CH_COAT);
      g.box(4, 6, 5, 9, 6, 13, p[4], CH_COAT);
      g.box(5, 8, 14, 8, 11, 15, p[4], CH_COAT);
      g.box(6, 11, 5, 7, 11, 12, p[5], CH_COAT);
      g.mirrorBox(3, 9, 7, 3, 10, 8, p[8], CH_DETAIL);
      g.mirrorBox(3, 8, 10, 3, 9, 11, p[8], CH_DETAIL);
      // Upright neck & head/muzzle (p[6]), ears (p[7]), flagged tail (p[4], p[5])
      g.box(5, 11, 12, 8, 14, 15, p[6], CH_COAT);
      g.box(5, 14, 13, 8, 16, 18, p[3], CH_COAT);
      g.box(6, 14, 18, 7, 15, 19, p[6], CH_DETAIL);
      g.mirrorBox(3, 15, 13, 4, 16, 14, p[7], CH_COAT);
      g.box(6, 10, 2, 7, 12, 3, p[4], CH_COAT);
      // Branched antlers or curved alpine horns (p[9]) + dark eyes & nose tip (p[10])
      if (sculptVariant % 2 === 0) {
        g.mirrorBox(4, 17, 13, 4, 19, 14, p[9], CH_DETAIL);
        g.mirrorBox(3, 18, 14, 3, 19, 15, p[9], CH_DETAIL);
      } else {
        g.mirrorBox(3, 17, 12, 4, 18, 14, p[9], CH_DETAIL);
        g.mirrorBox(2, 15, 11, 2, 17, 12, p[9], CH_DETAIL);
      }
      g.mirrorBox(5, 15, 16, 5, 15, 16, p[10], CH_DETAIL);
      g.set(6, 15, 19, p[10], CH_DETAIL);
      return g;
    }

    case 'foraging_mammal': {
      // Wild boar, striped wildcat, fennec fox, stream beaver: 14x14x18 grid
      const g = createAmbientVoxelGrid(14, 14, 18, vs);
      g.mirrorBox(3, 0, 4, 4, 1, 5, p[0], CH_DETAIL);
      g.mirrorBox(3, 0, 11, 4, 1, 12, p[0], CH_DETAIL);
      g.mirrorBox(3, 2, 4, 4, 4, 5, p[1], CH_COAT);
      g.mirrorBox(3, 2, 11, 4, 4, 12, p[1], CH_COAT);
      // Barrel/lithe torso (p[2]), dorsal markings (p[3]), underbelly (p[4])
      g.box(3, 4, 4, 10, 8, 13, p[2], CH_COAT);
      g.box(5, 8, 5, 8, 9, 12, p[3], CH_COAT);
      g.box(4, 3, 5, 9, 3, 11, p[4], CH_COAT);
      g.mirrorBox(3, 6, 7, 3, 7, 9, p[3], CH_COAT);
      // Head & snout (p[5]), outer/inner ear pinnae (p[6], p[7])
      g.box(4, 6, 13, 9, 10, 16, p[5], CH_COAT);
      g.box(5, 6, 16, 8, 8, 17, p[4], CH_COAT);
      if (sculptVariant % 2 === 1) {
        // Oversized fennec / alert wildcat ears
        g.mirrorBox(2, 10, 13, 4, 13, 14, p[6], CH_COAT);
        g.mirrorBox(3, 10, 14, 4, 12, 14, p[7], CH_DETAIL);
      } else {
        // Boar / beaver compact ears + tusks/incisors
        g.mirrorBox(3, 10, 13, 4, 11, 14, p[6], CH_COAT);
        g.mirrorBox(4, 5, 16, 4, 6, 17, p[7], CH_DETAIL);
      }
      // Tail specialization: paddle / striped plume / tuft (p[8], p[9]) + eyes/nose (p[10])
      g.box(5, 5, 1, 8, 7, 3, p[8], CH_COAT);
      g.box(5, 4, 0, 8, 5, 1, p[9], CH_DETAIL);
      g.mirrorBox(4, 8, 15, 4, 8, 15, p[10], CH_DETAIL);
      g.set(6, 7, 17, p[10], CH_DETAIL);
      return g;
    }

    case 'small_burrower': {
      // Squirrel, grey hare, hedgehog, yellow-bellied weasel, marmot, jerboa: 14x14x16 grid
      const g = createAmbientVoxelGrid(14, 14, 16, vs);
      // Mossy clover & pebble forage patch at y=0 (p[0], p[1])
      g.box(3, 0, 3, 10, 0, 12, p[0], CH_COAT);
      g.box(2, 0, 5, 3, 0, 9, p[1], CH_COAT);
      g.box(10, 0, 6, 11, 0, 10, p[1], CH_COAT);
      // Hind feet & crouched/upright body (p[2], p[3]), dorsal fur/quills (p[4]), warm belly (p[5])
      g.mirrorBox(4, 1, 5, 5, 2, 7, p[2], CH_DETAIL);
      g.box(4, 2, 4, 9, 7, 10, p[3], CH_COAT);
      g.box(5, 7, 5, 8, 8, 9, p[4], CH_COAT);
      g.box(5, 3, 10, 8, 6, 11, p[5], CH_COAT);
      // Head & cheeks (p[6]), tall/rounded ears (p[7], p[8])
      g.box(4, 6, 9, 9, 10, 13, p[6], CH_COAT);
      if (sculptVariant % 2 === 0) {
        g.mirrorBox(4, 10, 10, 5, 13, 11, p[7], CH_COAT);
        g.mirrorBox(4, 11, 11, 4, 12, 11, p[8], CH_DETAIL);
      } else {
        g.mirrorBox(3, 9, 10, 4, 11, 11, p[7], CH_COAT);
        g.box(5, 8, 6, 8, 9, 8, p[8], CH_DETAIL);
      }
      // Arched bushy tail / tuft (p[9]) + held acorn/berry & eyes (p[10])
      g.box(5, 3, 1, 8, 9, 3, p[9], CH_COAT);
      g.box(6, 1, 11, 7, 2, 13, p[10], CH_DETAIL);
      g.mirrorBox(4, 8, 12, 4, 8, 12, p[10], CH_DETAIL);
      return g;
    }

    case 'wading_waterfowl': {
      // Seagull, egret, mallard, pheasant, white goose, snowy owl, ptarmigan, rock dove: 14x16x16 grid
      const g = createAmbientVoxelGrid(14, 16, 16, vs);
      // Grounded stone/reed base (p[0]) + webbed feet/talons (p[1]) + tarsi legs (p[2])
      g.box(3, 0, 4, 10, 0, 11, p[0], CH_COAT);
      g.mirrorBox(4, 1, 7, 5, 1, 9, p[1], CH_DETAIL);
      g.mirrorBox(5, 2, 7, 5, 4, 8, p[2], CH_DETAIL);
      // Breast & belly plumage (p[3]), layered folded wings (p[4], p[5], p[6])
      g.box(4, 4, 4, 9, 8, 11, p[3], CH_COAT);
      g.mirrorBox(3, 5, 4, 3, 8, 10, p[4], CH_COAT);
      g.mirrorBox(3, 5, 4, 3, 6, 7, p[5], CH_DETAIL);
      g.box(5, 8, 5, 8, 9, 10, p[6], CH_COAT);
      // Neck & crown/crest (p[7], p[8]), stepped beak (p[9]), eye & tail band (p[10])
      g.box(5, 8, 10, 8, 12, 12, p[7], CH_COAT);
      g.box(5, 12, 10, 8, 14, 13, p[8], CH_COAT);
      g.box(6, 12, 13, 7, 13, 15, p[9], CH_DETAIL);
      g.box(5, 5, 1, 8, 7, 3, p[5], CH_COAT);
      g.box(5, 6, 0, 8, 7, 1, p[10], CH_DETAIL);
      g.mirrorBox(5, 13, 12, 5, 13, 12, p[10], CH_DETAIL);
      return g;
    }

    case 'tree_percher_bat': {
      // Tree-hollow woodpecker & nocturnal brown long-eared bat on grounded mossy bark stump: 14x18x14 grid
      const g = createAmbientVoxelGrid(14, 18, 14, vs);
      // Grounded old-growth stump & roots at y=0 (p[0], p[1]), bark & hollow cavity (p[2], p[3])
      g.box(2, 0, 2, 11, 1, 10, p[0], CH_COAT);
      g.box(3, 2, 3, 9, 15, 7, p[1], CH_COAT);
      g.box(4, 4, 2, 8, 14, 2, p[2], CH_COAT);
      g.box(5, 9, 7, 7, 12, 7, p[3], CH_DETAIL);
      // Clinging creature body attached directly to front bark face z=8..11 (p[4], p[5])
      g.box(5, 6, 8, 8, 11, 10, p[4], CH_COAT);
      g.box(6, 7, 10, 7, 10, 11, p[5], CH_COAT);
      // Patterned wings gripping bark (p[6], p[7])
      g.box(3, 7, 8, 4, 11, 9, p[6], CH_COAT);
      g.box(9, 7, 8, 10, 11, 9, p[7], CH_COAT);
      // Crown crest or long bat pinnae (p[8], p[9]) + chisel beak / bright eyes (p[10])
      g.box(5, 11, 8, 8, 13, 11, p[8], CH_COAT);
      if (sculptVariant % 2 === 0) {
        g.box(6, 13, 8, 7, 15, 10, p[9], CH_DETAIL);
        g.box(6, 12, 11, 7, 12, 13, p[10], CH_DETAIL);
      } else {
        g.box(4, 13, 9, 5, 16, 10, p[9], CH_DETAIL);
        g.box(8, 13, 9, 9, 16, 10, p[9], CH_DETAIL);
        g.mirrorBox(5, 12, 11, 5, 12, 11, p[10], CH_DETAIL);
      }
      return g;
    }

    case 'flock_avians': {
      // Plaza white doves, eave swallows, field-ridge sparrows: 18x12x16 grounded 3-bird cluster
      const g = createAmbientVoxelGrid(18, 12, 16, vs);
      // Grounded stone / clay-tile / grassy ridge base (p[0], p[1], p[2])
      g.box(1, 0, 2, 16, 1, 13, p[0], CH_COAT);
      g.box(2, 2, 3, 7, 2, 8, p[1], CH_COAT);
      g.box(10, 2, 7, 15, 3, 12, p[2], CH_COAT);
      // Bird A (left, pecking forward): body p[3], wing p[4], beak p[9]
      g.box(3, 3, 4, 6, 6, 8, p[3], CH_COAT);
      g.box(2, 4, 4, 2, 6, 7, p[4], CH_COAT);
      g.box(4, 4, 8, 5, 5, 10, p[9], CH_DETAIL);
      // Bird B (right-elevated on stepped block, alert): body p[5], wing p[6], crown p[7], eye p[10]
      g.box(11, 4, 8, 14, 7, 11, p[5], CH_COAT);
      g.box(15, 5, 8, 15, 7, 10, p[6], CH_COAT);
      g.box(12, 7, 10, 13, 9, 12, p[7], CH_COAT);
      g.set(12, 8, 12, p[10], CH_DETAIL);
      g.set(13, 8, 13, p[9], CH_DETAIL);
      // Bird C (center-rear, fanned tail): pedestal p[1], body p[8], tail p[4], wingbar p[10]
      g.box(7, 2, 9, 9, 5, 12, p[8], CH_COAT);
      g.box(7, 4, 7, 9, 5, 8, p[4], CH_DETAIL);
      g.box(8, 5, 12, 8, 6, 13, p[10], CH_DETAIL);
      return g;
    }

    case 'shore_pond_cluster': {
      // Fiddler crab, beach sand-crab cluster, lotus-pond frogs, basking red-rock lizard: 16x10x16 grid
      const g = createAmbientVoxelGrid(16, 10, 16, vs);
      // Grounded wet sand / red rock slab / lotus-pad shoal at y=0..1 (p[0], p[1], p[2], p[3])
      g.box(1, 0, 1, 14, 1, 14, p[0], CH_COAT);
      g.box(2, 2, 2, 12, 2, 12, p[1], CH_COAT);
      g.box(11, 2, 3, 13, 3, 5, p[2], CH_COAT);
      g.box(2, 2, 11, 4, 3, 13, p[3], CH_DETAIL);
      // Primary critter body & secondary companion critter on slab (p[4], p[5], p[6])
      g.box(4, 3, 5, 10, 6, 10, p[4], CH_COAT);
      g.box(5, 6, 6, 9, 7, 9, p[5], CH_COAT);
      g.box(9, 3, 10, 12, 5, 12, p[6], CH_COAT);
      // Articulated legs (p[7]), signature crimson claw / throat sac / crest (p[8], p[9]), eyes (p[10])
      g.box(3, 3, 6, 3, 4, 9, p[7], CH_COAT);
      g.box(11, 3, 6, 11, 4, 8, p[7], CH_COAT);
      g.box(3, 4, 10, 7, 7, 13, p[8], CH_DETAIL);
      g.box(4, 6, 13, 6, 8, 14, p[9], CH_DETAIL);
      g.set(5, 7, 10, p[10], CH_DETAIL);
      g.set(8, 7, 10, p[10], CH_DETAIL);
      return g;
    }

    case 'micro_swarm_shoal':
    default: {
      // Stream red koi shoal, night forest fireflies, blossom butterflies on grounded botanical/pebble base: 16x14x16
      const g = createAmbientVoxelGrid(16, 14, 16, vs);
      // Grounded pebble/soil bed (p[0], p[1]) + mossy stones/blossoms (p[2], p[3])
      g.box(2, 0, 2, 13, 1, 13, p[0], CH_COAT);
      g.box(3, 2, 3, 12, 2, 12, p[1], CH_COAT);
      g.box(3, 3, 4, 5, 4, 6, p[2], CH_COAT);
      g.box(10, 3, 9, 12, 4, 11, p[3], CH_DETAIL);
      // Three staggered stems / waterweed fronds rising from y=2 (p[4], p[5]) — 100% 6-BFS connected
      g.box(5, 3, 5, 6, 8, 6, p[4], CH_COAT);
      g.box(10, 3, 6, 11, 10, 7, p[5], CH_COAT);
      g.box(7, 3, 10, 8, 6, 11, p[4], CH_COAT);
      // Three distinct sculpted koi / fireflies / patterned butterflies perched/swimming along fronds (p[6]..p[10])
      g.box(3, 8, 4, 7, 10, 7, p[6], CH_DETAIL);
      g.box(4, 9, 7, 6, 10, 8, p[7], CH_DETAIL);
      g.box(9, 10, 5, 13, 12, 8, p[8], CH_DETAIL);
      g.box(10, 12, 6, 12, 13, 7, p[9], CH_DETAIL);
      g.box(6, 6, 9, 9, 8, 12, p[10], CH_DETAIL);
      return g;
    }
  }
}

/**
 * Lazily builds the grounded micro-voxel visual handle for a Round C10 ambient wildlife entry.
 */
export function buildC10AmbientFaunaVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const uid = _visualUid++;

  const grid = sculptAmbientWildlifeGrid(spec);
  const bfs = verifyAmbient6BfsGrounding(grid);
  const primitiveCount = countGreedyVoxelBoxes(grid);

  const distinctColorSet = new Set();
  for (let i = 0; i < grid.channels.length; i += 1) {
    if (grid.channels[i] !== CH_EMPTY) {
      distinctColorSet.add(grid.colors[i] >>> 0);
    }
  }

  const coatGeo = compileChannelGreedyGeometry(grid, CH_COAT, `${spec.id}_coat_${uid}`);
  const detailGeo = compileChannelGreedyGeometry(grid, CH_DETAIL, `${spec.id}_detail_${uid}`);

  let disposed = false;
  const ownedScopeHandles = [];
  const standaloneDisposables = [];

  let coatMat = ctx?.sharedMaterials?.[SHARED_C10_FAUNA_COAT_MAT_KEY] || null;
  if (!coatMat) {
    const created = createMaterialDescriptor(SHARED_C10_FAUNA_COAT_MAT_KEY, false);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_C10_FAUNA_COAT_MAT_KEY });
      ownedScopeHandles.push(h);
      coatMat = h.value || created;
    } else {
      coatMat = created;
      standaloneDisposables.push(created);
    }
  }

  let detailMat = ctx?.sharedMaterials?.[SHARED_C10_FAUNA_DETAIL_MAT_KEY] || null;
  if (!detailMat) {
    const created = createMaterialDescriptor(SHARED_C10_FAUNA_DETAIL_MAT_KEY, true);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_C10_FAUNA_DETAIL_MAT_KEY });
      ownedScopeHandles.push(h);
      detailMat = h.value || created;
    } else {
      detailMat = created;
      standaloneDisposables.push(created);
    }
  }

  if (scope && typeof scope.trackGeometry === 'function') {
    ownedScopeHandles.push(
      scope.trackGeometry(coatGeo, {
        id: `${spec.id}_coat_geo_${uid}`,
        estimatedGpuBytes: coatGeo.vertexCount * 36 + coatGeo.index.count * 4,
      }),
      scope.trackGeometry(detailGeo, {
        id: `${spec.id}_detail_geo_${uid}`,
        estimatedGpuBytes: detailGeo.vertexCount * 36 + detailGeo.index.count * 4,
      })
    );
  } else {
    standaloneDisposables.push(coatGeo, detailGeo);
  }

  const meshes = [];
  if (coatGeo.vertexCount > 0) {
    meshes.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${spec.id}_coat_mesh`,
      sharedMaterialKey: SHARED_C10_FAUNA_COAT_MAT_KEY,
      geometry: coatGeo,
      material: coatMat,
      castShadow: true,
      receiveShadow: true,
    });
  }
  if (detailGeo.vertexCount > 0) {
    meshes.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${spec.id}_detail_mesh`,
      sharedMaterialKey: SHARED_C10_FAUNA_DETAIL_MAT_KEY,
      geometry: detailGeo,
      material: detailMat,
      castShadow: true,
      receiveShadow: true,
    });
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const m of meshes) {
    const bb = m.geometry.boundingBox;
    if (bb.min.x < minX) minX = bb.min.x;
    if (bb.min.y < minY) minY = bb.min.y;
    if (bb.min.z < minZ) minZ = bb.min.z;
    if (bb.max.x > maxX) maxX = bb.max.x;
    if (bb.max.y > maxY) maxY = bb.max.y;
    if (bb.max.z > maxZ) maxZ = bb.max.z;
  }

  const computedBounds =
    meshes.length > 0
      ? { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ } }
      : { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };

  const vertexCount = coatGeo.vertexCount + detailGeo.vertexCount;
  const triangleCount = coatGeo.triangleCount + detailGeo.triangleCount;
  const drawCallCount = meshes.length;

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    sizeTier: spec.sizeTier,
    rigCategory: spec.rigCategory,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [...meshes],
    bounds: computedBounds,
    userData: {
      assetId: spec.id,
      sizeTier: spec.sizeTier,
      rigCategory: spec.rigCategory,
      distinctColors: distinctColorSet.size,
      distinctColorCount: distinctColorSet.size,
      floatingVoxelCount: bfs.floatingCount,
      zeroFloatingVoxelsVerified: bfs.floatingCount === 0,
      primitiveCount,
      vertexCount,
      triangleCount,
      drawCallCount,
      computedBounds,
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
    standaloneDisposables.push(rootGroup);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    rootGroup.children.length = 0;
    const handlesToRelease = ownedScopeHandles.splice(0, ownedScopeHandles.length);
    for (let i = handlesToRelease.length - 1; i >= 0; i -= 1) {
      if (!scope || !scope.disposed) {
        handlesToRelease[i].release();
      }
    }
    const standaloneToDispose = standaloneDisposables.splice(0, standaloneDisposables.length);
    for (let i = standaloneToDispose.length - 1; i >= 0; i -= 1) {
      standaloneToDispose[i].dispose();
    }
    rootGroup.dispose();
  }

  if (scope && typeof scope.onDispose === 'function') {
    scope.onDispose(dispose);
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}
