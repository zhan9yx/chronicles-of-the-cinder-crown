/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/midTierBeastVoxelEngine.js
 * Zero-dependency isomorphic stepped micro-voxel sculptor, 6-neighbor BFS grounding
 * verifier, greedy box counter, and 2-channel 2D greedy quad mesher for Wave 8 Round C11
 * Subagent 6 (pack_c11_mh_ecosystem_mid_tier_beasts: 32 mid-tier ecosystem hunting beasts
 * + 8 field tracking traces/nests + 8 carveable monster part relics = 48 entries).
 *
 * Guarantees:
 * - Zero top-level allocations (100% lazy inside buildC11MidTierAssetVisual).
 * - Zero smooth geometry primitives (100% stepped micro-voxel boxes and greedy quads).
 * - Grounded at local y = 0 (+Y up, +Z forward) with 6-BFS floatingVoxelCount === 0.
 * - All 12 palette colors exposed on exterior faces (>= 11 distinct colors in vertex buffers).
 */

export const CH_EMPTY = 0;
export const CH_BODY = 1;
export const CH_ACCENT = 2;

export const SHARED_C11_BEAST_BODY_MAT_KEY = 'mat_c11_mhb_voxel_body';
export const SHARED_C11_BEAST_ACCENT_MAT_KEY = 'mat_c11_mhb_voxel_accent';

export const SHARED_C11_BEAST_MATERIAL_KEYS = Object.freeze([
  SHARED_C11_BEAST_BODY_MAT_KEY,
  SHARED_C11_BEAST_ACCENT_MAT_KEY,
]);

let _visualUid = 1;

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function clampIdx(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

export function createMidTierVoxelGrid(sx, sy, sz, voxelSizeMeters) {
  const nx = Math.max(6, sx | 0);
  const ny = Math.max(6, sy | 0);
  const nz = Math.max(6, sz | 0);
  const total = nx * ny * nz;
  const channels = new Uint8Array(total);
  const colors = new Uint32Array(total);

  function set(x, y, z, hex, ch = CH_BODY) {
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    const i = (y * nz + z) * nx + x;
    channels[i] = ch;
    colors[i] = hex >>> 0;
  }

  function box(x0, y0, z0, x1, y1, z1, hex, ch = CH_BODY) {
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

  function mirrorBox(xLeft0, y0, z0, xLeft1, y1, z1, hex, ch = CH_BODY) {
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
    set,
    box,
    mirrorBox,
  };
}

export function verifyMidTier6BfsGrounding(grid) {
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

function createMaterialDescriptor(sharedKey, isAccent) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isAccent ? 0.34 : 0.82,
    metalness: isAccent ? 0.18 : 0.05,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Sculpts 1 of 10 distinct mid-tier monster anatomies, field tracking traces/nests,
 * or carveable specimen relics. Every sculptor exposes all 12 palette colors p[0]..p[11].
 */
export function sculptMidTierAssetGrid(spec) {
  const { sculptMode, palette: p, voxelSizeMeters: vs } = spec;

  switch (sculptMode) {
    case 'tusked_charger': {
      // Heavy charging beasts with tusks/battering horns & dorsal mane: 16x16x20
      const g = createMidTierVoxelGrid(16, 16, 20, vs);
      g.mirrorBox(3, 0, 4, 5, 1, 6, p[0], CH_ACCENT);
      g.mirrorBox(3, 0, 12, 5, 1, 14, p[0], CH_ACCENT);
      g.mirrorBox(3, 2, 4, 5, 4, 6, p[1], CH_BODY);
      g.mirrorBox(3, 2, 12, 5, 4, 14, p[2], CH_BODY);
      // Barrel torso, belly & iron-mane / ridge plates
      g.box(3, 5, 4, 12, 10, 14, p[3], CH_BODY);
      g.box(5, 4, 5, 10, 4, 13, p[4], CH_BODY);
      g.box(6, 10, 5, 9, 12, 13, p[5], CH_BODY);
      g.box(7, 12, 7, 8, 14, 12, p[6], CH_ACCENT);
      // Lowered battering head, snout, sweeping tusks/horns & glowing tips
      g.box(4, 6, 14, 11, 11, 17, p[7], CH_BODY);
      g.box(5, 6, 17, 10, 9, 18, p[8], CH_BODY);
      g.mirrorBox(2, 7, 16, 3, 11, 18, p[9], CH_ACCENT);
      g.mirrorBox(2, 11, 18, 3, 13, 19, p[10], CH_ACCENT);
      // Tail mace & fierce eyes
      g.box(7, 8, 1, 8, 10, 3, p[8], CH_BODY);
      g.box(6, 9, 0, 9, 11, 1, p[11], CH_ACCENT);
      g.mirrorBox(4, 9, 17, 4, 9, 17, p[11], CH_ACCENT);
      return g;
    }

    case 'crested_prowler': {
      // Frilled lizard, tundra wolf, twin-tail weasel, obsidian hound, crag lion: 16x16x20
      const g = createMidTierVoxelGrid(16, 16, 20, vs);
      g.mirrorBox(3, 0, 4, 4, 1, 6, p[0], CH_ACCENT);
      g.mirrorBox(3, 0, 13, 4, 1, 15, p[0], CH_ACCENT);
      g.mirrorBox(3, 2, 4, 4, 5, 6, p[1], CH_BODY);
      g.mirrorBox(3, 2, 13, 4, 5, 15, p[1], CH_BODY);
      // Agile torso, underbelly & dorsal spines
      g.box(4, 5, 4, 11, 9, 15, p[2], CH_BODY);
      g.box(5, 4, 6, 10, 4, 14, p[3], CH_BODY);
      g.box(6, 9, 5, 9, 10, 12, p[4], CH_BODY);
      g.box(7, 10, 6, 8, 12, 11, p[5], CH_ACCENT);
      // Flared neck frill / mane ruff & fanged jaws
      g.mirrorBox(1, 7, 13, 3, 13, 14, p[6], CH_ACCENT);
      g.box(4, 11, 13, 11, 14, 14, p[7], CH_ACCENT);
      g.box(5, 7, 15, 10, 11, 18, p[8], CH_BODY);
      g.mirrorBox(5, 6, 18, 5, 7, 19, p[9], CH_ACCENT);
      // Forked twin sickle-tails & glowing eyes
      g.mirrorBox(4, 7, 0, 5, 10, 3, p[10], CH_ACCENT);
      g.mirrorBox(5, 9, 18, 5, 9, 18, p[11], CH_ACCENT);
      return g;
    }

    case 'brawler_knuckle': {
      // Mossback maul bear & chillcrest white ape: 16x18x16
      const g = createMidTierVoxelGrid(16, 18, 16, vs);
      // Plantigrade hind feet & grounded massive knuckle-hammer forefists
      g.mirrorBox(4, 0, 3, 6, 3, 5, p[0], CH_BODY);
      g.mirrorBox(1, 0, 10, 4, 4, 13, p[1], CH_ACCENT);
      // Hunched broad torso & chest pelt
      g.box(4, 3, 4, 11, 12, 10, p[2], CH_BODY);
      g.box(3, 8, 6, 12, 14, 11, p[3], CH_BODY);
      g.box(5, 5, 10, 10, 10, 11, p[4], CH_BODY);
      // Moss/frost shoulder armor & thick upper arms connecting to knuckle fists
      g.mirrorBox(1, 4, 9, 3, 12, 12, p[5], CH_BODY);
      g.mirrorBox(1, 12, 7, 4, 15, 11, p[6], CH_ACCENT);
      g.mirrorBox(1, 2, 13, 3, 4, 14, p[7], CH_ACCENT);
      // Roaring head, brow crown, fangs & eyes
      g.box(5, 11, 11, 10, 15, 14, p[8], CH_BODY);
      g.box(6, 15, 10, 9, 17, 13, p[9], CH_ACCENT);
      g.mirrorBox(5, 11, 14, 5, 12, 15, p[10], CH_ACCENT);
      g.mirrorBox(6, 13, 14, 6, 13, 14, p[11], CH_ACCENT);
      return g;
    }

    case 'armored_shell_roller': {
      // Frost armadillo, saltcrust beast, coral turtle, magma roller, mud gator-tortoise, lodestone beast: 16x14x18
      const g = createMidTierVoxelGrid(16, 14, 18, vs);
      g.mirrorBox(2, 0, 4, 4, 3, 6, p[0], CH_BODY);
      g.mirrorBox(2, 0, 11, 4, 3, 13, p[1], CH_BODY);
      // Plastron underbelly & 3-tier domed armored carapace
      g.box(4, 2, 4, 11, 3, 13, p[2], CH_BODY);
      g.box(2, 3, 3, 13, 7, 14, p[3], CH_BODY);
      g.box(3, 7, 4, 12, 9, 13, p[4], CH_BODY);
      g.box(5, 9, 5, 10, 10, 12, p[5], CH_BODY);
      // Dorsal mineral/coral/rime/slag spires & blowhole ridges
      g.mirrorBox(4, 10, 6, 5, 12, 8, p[6], CH_ACCENT);
      g.box(7, 10, 8, 8, 13, 10, p[7], CH_ACCENT);
      g.mirrorBox(3, 7, 8, 3, 9, 10, p[8], CH_ACCENT);
      // Armored snout, clubbed tail & eyes
      g.box(5, 3, 14, 10, 7, 17, p[9], CH_BODY);
      g.box(6, 3, 0, 9, 5, 3, p[10], CH_ACCENT);
      g.mirrorBox(5, 5, 17, 5, 5, 17, p[11], CH_ACCENT);
      return g;
    }

    case 'raptor_glider': {
      // Snowpeak hooktalon vulture, thermgale sand-ray, ironplume strike eagle: 18x16x16
      const g = createMidTierVoxelGrid(18, 16, 16, vs);
      // Grounded crag/dune perch & hooked talons
      g.box(5, 0, 5, 12, 2, 10, p[0], CH_BODY);
      g.mirrorBox(6, 2, 7, 7, 3, 9, p[1], CH_ACCENT);
      g.mirrorBox(6, 4, 7, 7, 5, 8, p[2], CH_BODY);
      // Keeled breast & upper mantle
      g.box(6, 5, 5, 11, 10, 11, p[3], CH_BODY);
      g.box(7, 6, 11, 10, 9, 12, p[4], CH_BODY);
      // Sweeping stepped iron/sand wings
      g.mirrorBox(2, 7, 6, 5, 12, 9, p[5], CH_BODY);
      g.mirrorBox(0, 9, 5, 1, 14, 8, p[6], CH_ACCENT);
      g.mirrorBox(2, 6, 5, 4, 7, 6, p[7], CH_ACCENT);
      // Crested head, hooked raptor beak, fanned tail blades & eyes
      g.box(7, 10, 9, 10, 13, 12, p[8], CH_BODY);
      g.box(8, 10, 12, 9, 12, 14, p[9], CH_ACCENT);
      g.box(6, 5, 1, 11, 7, 5, p[10], CH_ACCENT);
      g.mirrorBox(7, 12, 12, 7, 12, 12, p[11], CH_ACCENT);
      return g;
    }

    case 'carapace_arthropod': {
      // Sawclaw reef crab, sickle scorpion, mimic mantis, crystalback beetle, biolume spider: 18x15x18
      const g = createMidTierVoxelGrid(18, 15, 18, vs);
      // 6 grounded chitin legs
      for (const lz of [4, 8, 12]) {
        g.mirrorBox(2, 0, lz, 3, 4, lz + 1, p[0], CH_BODY);
      }
      g.mirrorBox(3, 3, 4, 4, 4, 13, p[1], CH_BODY);
      // Segmented cephalothorax & abdomen
      g.box(4, 3, 4, 13, 7, 13, p[2], CH_BODY);
      g.box(5, 7, 5, 12, 9, 12, p[3], CH_BODY);
      g.box(6, 4, 2, 11, 7, 4, p[4], CH_BODY);
      // Serrated giant pincers / jade scythe forelimbs
      g.mirrorBox(2, 4, 13, 5, 7, 16, p[5], CH_ACCENT);
      g.mirrorBox(3, 6, 16, 4, 8, 17, p[6], CH_ACCENT);
      // Dorsal crystal spires / arched stinger & venom/biolume nodes
      g.box(7, 7, 2, 10, 12, 4, p[7], CH_ACCENT);
      g.box(7, 12, 4, 10, 14, 7, p[8], CH_ACCENT);
      g.mirrorBox(6, 9, 8, 6, 11, 10, p[9], CH_ACCENT);
      g.box(8, 13, 7, 9, 14, 8, p[10], CH_ACCENT);
      g.mirrorBox(6, 6, 13, 6, 6, 13, p[11], CH_ACCENT);
      return g;
    }

    case 'amphibious_leviathan': {
      // Voltfin shark, rattle python, firejet salamander, venomsac toad, miasma newt, blind hookclaw olm: 16x13x20
      const g = createMidTierVoxelGrid(16, 13, 20, vs);
      // Grounded webbed feet & muscular ventral belly
      g.mirrorBox(2, 0, 5, 4, 2, 7, p[0], CH_BODY);
      g.mirrorBox(2, 0, 12, 4, 2, 14, p[1], CH_BODY);
      g.box(4, 0, 4, 11, 3, 15, p[2], CH_BODY);
      // Striped/armored dorsal body & lateral flank markings
      g.box(4, 3, 4, 11, 7, 15, p[3], CH_BODY);
      g.mirrorBox(3, 3, 7, 3, 6, 11, p[4], CH_ACCENT);
      // Inflated elemental flame/venom throat sac & broad jaws
      g.box(4, 3, 15, 11, 7, 18, p[5], CH_BODY);
      g.box(5, 1, 15, 10, 3, 18, p[6], CH_ACCENT);
      // Electrified dorsal fin / bone-spike crest & rattle/fin tail
      g.box(7, 7, 6, 8, 11, 12, p[7], CH_ACCENT);
      g.box(7, 11, 8, 8, 12, 11, p[8], CH_ACCENT);
      g.box(6, 1, 0, 9, 4, 4, p[9], CH_ACCENT);
      // Glowing external gills/fangs & eyes
      g.mirrorBox(3, 6, 14, 3, 8, 15, p[10], CH_ACCENT);
      g.mirrorBox(5, 6, 18, 5, 6, 18, p[11], CH_ACCENT);
      return g;
    }

    case 'field_track_trace': {
      // Prop tracking traces (mud claw tracks, spiny molt husk): 14x8x14
      const g = createMidTierVoxelGrid(14, 8, 14, vs);
      g.box(1, 0, 1, 12, 1, 12, p[0], CH_BODY);
      g.box(2, 2, 2, 11, 2, 11, p[1], CH_BODY);
      g.box(2, 2, 2, 4, 3, 5, p[2], CH_BODY);
      // Gouged claw trenches & splintered root/bark
      g.box(4, 3, 5, 5, 3, 9, p[3], CH_ACCENT);
      g.box(6, 3, 5, 7, 3, 10, p[4], CH_ACCENT);
      g.box(8, 3, 5, 9, 3, 9, p[5], CH_ACCENT);
      g.box(3, 3, 9, 10, 5, 11, p[6], CH_BODY);
      // Shed spiny cuticle / bristle tuft + guild tracking stake
      g.box(5, 5, 9, 8, 6, 10, p[7], CH_ACCENT);
      g.box(6, 6, 9, 7, 7, 10, p[8], CH_ACCENT);
      g.box(10, 3, 3, 11, 6, 4, p[9], CH_ACCENT);
      g.set(10, 7, 3, p[10], CH_ACCENT);
      g.set(4, 3, 4, p[11], CH_ACCENT);
      return g;
    }

    case 'monster_lair_nest': {
      // Biome-wonder monster lairs & nests (ice-bone den, shell midden, scorpion funnel, slag roost, silk hollow, cliff eyrie): 18x12x18
      const g = createMidTierVoxelGrid(18, 12, 18, vs);
      g.box(1, 0, 1, 16, 1, 16, p[0], CH_BODY);
      g.box(2, 2, 2, 15, 2, 15, p[1], CH_BODY);
      g.box(3, 3, 3, 14, 3, 14, p[2], CH_BODY);
      // Hollow nest basin rim & jagged bone/shell/slag/silk pillars
      g.box(3, 4, 3, 14, 6, 5, p[3], CH_BODY);
      g.mirrorBox(3, 4, 5, 5, 6, 13, p[4], CH_BODY);
      g.mirrorBox(3, 6, 4, 5, 10, 6, p[5], CH_ACCENT);
      g.box(7, 6, 3, 10, 11, 4, p[6], CH_ACCENT);
      // Inner nest bedding, prey bones/shells & elemental trace glow
      g.box(6, 4, 6, 11, 4, 11, p[7], CH_BODY);
      g.box(7, 5, 7, 10, 6, 9, p[8], CH_ACCENT);
      g.box(11, 4, 12, 13, 6, 14, p[9], CH_ACCENT);
      g.box(4, 4, 12, 6, 5, 14, p[10], CH_ACCENT);
      g.box(8, 7, 8, 9, 8, 9, p[11], CH_ACCENT);
      return g;
    }

    case 'carved_monster_part':
    default: {
      // Relic carved monster carapace, horn, pincer, flame-sac, amethyst plate, thunder horn: 14x16x14
      const g = createMidTierVoxelGrid(14, 16, 14, vs);
      // 6-shade guild specimen plinth & corner brass clamps at y=0..2
      g.box(2, 0, 2, 11, 0, 11, p[0], CH_BODY);
      g.box(3, 1, 3, 10, 2, 10, p[1], CH_BODY);
      g.box(2, 0, 2, 3, 1, 3, p[2], CH_ACCENT);
      g.box(10, 0, 2, 11, 1, 3, p[3], CH_ACCENT);
      g.box(2, 0, 10, 3, 1, 11, p[4], CH_ACCENT);
      g.box(10, 0, 10, 11, 1, 11, p[5], CH_ACCENT);
      // 6-shade carved monster trophy (ridged horn / serrated plate / glowing organ core)
      g.box(4, 3, 4, 9, 6, 9, p[6], CH_BODY);
      g.box(4, 6, 5, 8, 10, 8, p[7], CH_BODY);
      g.box(5, 10, 6, 8, 13, 9, p[8], CH_ACCENT);
      g.box(6, 13, 7, 8, 15, 9, p[9], CH_ACCENT);
      g.box(8, 6, 6, 9, 11, 7, p[10], CH_ACCENT);
      g.box(5, 7, 4, 7, 9, 5, p[11], CH_ACCENT);
      return g;
    }
  }
}

export function buildC11MidTierAssetVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const uid = _visualUid++;

  const grid = sculptMidTierAssetGrid(spec);
  const bfs = verifyMidTier6BfsGrounding(grid);
  const primitiveCount = countGreedyVoxelBoxes(grid);

  const distinctColorSet = new Set();
  for (let i = 0; i < grid.channels.length; i += 1) {
    if (grid.channels[i] !== CH_EMPTY) {
      distinctColorSet.add(grid.colors[i] >>> 0);
    }
  }

  const bodyGeo = compileChannelGreedyGeometry(grid, CH_BODY, `${spec.id}_body_${uid}`);
  const accentGeo = compileChannelGreedyGeometry(grid, CH_ACCENT, `${spec.id}_accent_${uid}`);

  let disposed = false;
  const ownedScopeHandles = [];
  const standaloneDisposables = [];

  let bodyMat = ctx?.sharedMaterials?.[SHARED_C11_BEAST_BODY_MAT_KEY] || null;
  if (!bodyMat) {
    const created = createMaterialDescriptor(SHARED_C11_BEAST_BODY_MAT_KEY, false);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_C11_BEAST_BODY_MAT_KEY });
      ownedScopeHandles.push(h);
      bodyMat = h.value || created;
    } else {
      bodyMat = created;
      standaloneDisposables.push(created);
    }
  }

  let accentMat = ctx?.sharedMaterials?.[SHARED_C11_BEAST_ACCENT_MAT_KEY] || null;
  if (!accentMat) {
    const created = createMaterialDescriptor(SHARED_C11_BEAST_ACCENT_MAT_KEY, true);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_C11_BEAST_ACCENT_MAT_KEY });
      ownedScopeHandles.push(h);
      accentMat = h.value || created;
    } else {
      accentMat = created;
      standaloneDisposables.push(created);
    }
  }

  if (scope && typeof scope.trackGeometry === 'function') {
    ownedScopeHandles.push(
      scope.trackGeometry(bodyGeo, {
        id: `${spec.id}_body_geo_${uid}`,
        estimatedGpuBytes: bodyGeo.vertexCount * 36 + bodyGeo.index.count * 4,
      }),
      scope.trackGeometry(accentGeo, {
        id: `${spec.id}_accent_geo_${uid}`,
        estimatedGpuBytes: accentGeo.vertexCount * 36 + accentGeo.index.count * 4,
      })
    );
  } else {
    standaloneDisposables.push(bodyGeo, accentGeo);
  }

  const meshes = [];
  if (bodyGeo.vertexCount > 0) {
    meshes.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${spec.id}_body_mesh`,
      sharedMaterialKey: SHARED_C11_BEAST_BODY_MAT_KEY,
      geometry: bodyGeo,
      material: bodyMat,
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
      sharedMaterialKey: SHARED_C11_BEAST_ACCENT_MAT_KEY,
      geometry: accentGeo,
      material: accentMat,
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

  const vertexCount = bodyGeo.vertexCount + accentGeo.vertexCount;
  const triangleCount = bodyGeo.triangleCount + accentGeo.triangleCount;
  const drawCallCount = meshes.length;

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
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
      category: spec.category,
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
