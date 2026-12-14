/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/deepwellTrapVoxelEngine.js
 * Micro-voxel sculptor, 10-layer safe-house architectural relief builder, 6-connected BFS
 * anti-floating verifier, 3D greedy box reducer, and 2-bucket exposed-face greedy quad mesher
 * for Wave 8 Track C Round C11 Subagent 9 (pack_c11_deepwell_traps_puzzles_and_camps, 32 entries).
 *
 * Strict hygiene & isolation compliance:
 * - Zero external imports (pure numeric typed-array micro-voxel geometry)
 * - Zero smooth Three.js primitives, zero top-level Three.js instantiation
 * - Zero Unicode emoji, zero spaced middle-dots, zero external IP names, zero Mithril
 */

export const SHARED_C11_DEEPWELL_MATERIAL_KEYS = Object.freeze([
  'mat_c11_deepwell_stone_metal',
  'mat_c11_deepwell_prism_lantern_glow',
]);

const MAT_SOLID = 0;
const MAT_GLOW = 1;

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false, shade: 0.91 },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true, shade: 0.86 },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false, shade: 1.0 },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true, shade: 0.68 },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true, shade: 0.95 },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false, shade: 0.80 },
]);

function packCell(rgbHex, matSlot = MAT_SOLID) {
  const rgb = (Number(rgbHex) >>> 0) & 0xffffff;
  const mat = (Number(matSlot) >>> 0) & 0x3f;
  return ((mat + 1) << 24) | rgb;
}

function unpackRgb(cell) {
  return cell & 0xffffff;
}

function unpackMat(cell) {
  return ((cell >>> 24) & 0x3f) - 1;
}

export class MicroVoxelGrid {
  constructor(sx, sy, sz, voxelSize, originY = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.originX = -Math.round(this.sx * this.voxelSize * 0.5 * 10000) / 10000;
    this.originY = Number(originY);
    this.originZ = -Math.round(this.sz * this.voxelSize * 0.5 * 10000) / 10000;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  get(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.data[y * this.strideY + z * this.strideZ + x];
  }

  set(x, y, z, rgbHex, matSlot = MAT_SOLID) {
    if (!this.inBounds(x, y, z)) return;
    this.data[y * this.strideY + z * this.strideZ + x] = rgbHex ? packCell(rgbHex, matSlot) : 0;
  }

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = MAT_SOLID) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const val = rgbHex ? packCell(rgbHex, matSlot) : 0;
    for (let y = ay0; y <= ay1; y += 1) {
      const yOff = y * this.strideY;
      for (let z = az0; z <= az1; z += 1) {
        let idx = yOff + z * this.strideZ + ax0;
        for (let x = ax0; x <= ax1; x += 1) {
          this.data[idx] = val;
          idx += 1;
        }
      }
    }
  }

  carve(x0, y0, z0, x1, y1, z1) {
    this.box(x0, y0, z0, x1, y1, z1, 0, 0);
  }
}

/**
 * 6-connected BFS verifier strictly rooted at the bottom ground slice (y === 0).
 * Counts solid voxels, unsupported floating voxels, and AABB bounds.
 */
export function verifyGroundedSixConnected(grid) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  for (let z = 0; z < sz; z += 1) {
    for (let x = 0; x < sx; x += 1) {
      const idx = z * strideZ + x;
      if (data[idx] !== 0) {
        visited[idx] = 1;
        queue[qTail] = idx;
        qTail += 1;
      }
    }
  }

  while (qHead < qTail) {
    const cur = queue[qHead];
    qHead += 1;
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && data[cur - 1] !== 0 && !visited[cur - 1]) {
      visited[cur - 1] = 1;
      queue[qTail++] = cur - 1;
    }
    if (x + 1 < sx && data[cur + 1] !== 0 && !visited[cur + 1]) {
      visited[cur + 1] = 1;
      queue[qTail++] = cur + 1;
    }
    if (z > 0 && data[cur - strideZ] !== 0 && !visited[cur - strideZ]) {
      visited[cur - strideZ] = 1;
      queue[qTail++] = cur - strideZ;
    }
    if (z + 1 < sz && data[cur + strideZ] !== 0 && !visited[cur + strideZ]) {
      visited[cur + strideZ] = 1;
      queue[qTail++] = cur + strideZ;
    }
    if (y > 0 && data[cur - strideY] !== 0 && !visited[cur - strideY]) {
      visited[cur - strideY] = 1;
      queue[qTail++] = cur - strideY;
    }
    if (y + 1 < sy && data[cur + strideY] !== 0 && !visited[cur + strideY]) {
      visited[cur + strideY] = 1;
      queue[qTail++] = cur + strideY;
    }
  }

  let solidCount = 0;
  let floatingCount = 0;
  let minVx = sx;
  let minVy = sy;
  let minVz = sz;
  let maxVx = -1;
  let maxVy = -1;
  let maxVz = -1;
  const solidColors = new Set();

  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const idx = y * strideY + z * strideZ + x;
        const cell = data[idx];
        if (cell !== 0) {
          solidCount += 1;
          solidColors.add(unpackRgb(cell));
          if (!visited[idx]) floatingCount += 1;
          if (x < minVx) minVx = x;
          if (y < minVy) minVy = y;
          if (z < minVz) minVz = z;
          if (x > maxVx) maxVx = x;
          if (y > maxVy) maxVy = y;
          if (z > maxVz) maxVz = z;
        }
      }
    }
  }

  const vs = grid.voxelSize;
  return {
    solidCount,
    floatingCount,
    solidDistinctColors: solidColors.size,
    computedBounds: {
      min: {
        x: Math.round((grid.originX + minVx * vs) * 10000) / 10000,
        y: Math.round((grid.originY + minVy * vs) * 10000) / 10000,
        z: Math.round((grid.originZ + minVz * vs) * 10000) / 10000,
      },
      max: {
        x: Math.round((grid.originX + (maxVx + 1) * vs) * 10000) / 10000,
        y: Math.round((grid.originY + (maxVy + 1) * vs) * 10000) / 10000,
        z: Math.round((grid.originZ + (maxVz + 1) * vs) * 10000) / 10000,
      },
    },
  };
}

/**
 * 3D Greedy Box Reducer packing identical contiguous cells into stepped boxes.
 */
function extractGreedyBoxes(grid, materialKeys) {
  const { sx, sy, sz, strideZ, strideY, data, voxelSize, originX, originY, originZ } = grid;
  const used = new Uint8Array(sx * sy * sz);
  const boxes = [];

  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const idx0 = y * strideY + z * strideZ + x;
        if (used[idx0]) continue;
        const cell = data[idx0];
        if (cell === 0) continue;

        let x1 = x;
        while (x1 + 1 < sx) {
          const ni = y * strideY + z * strideZ + (x1 + 1);
          if (used[ni] || data[ni] !== cell) break;
          x1 += 1;
        }

        let z1 = z;
        growZ: while (z1 + 1 < sz) {
          for (let tx = x; tx <= x1; tx += 1) {
            const ni = y * strideY + (z1 + 1) * strideZ + tx;
            if (used[ni] || data[ni] !== cell) break growZ;
          }
          z1 += 1;
        }

        let y1 = y;
        growY: while (y1 + 1 < sy) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              const ni = (y1 + 1) * strideY + tz * strideZ + tx;
              if (used[ni] || data[ni] !== cell) break growY;
            }
          }
          y1 += 1;
        }

        for (let ty = y; ty <= y1; ty += 1) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              used[ty * strideY + tz * strideZ + tx] = 1;
            }
          }
        }

        const matIdx = Math.max(0, Math.min(materialKeys.length - 1, unpackMat(cell)));
        boxes.push({
          materialKey: materialKeys[matIdx],
          colorHex: unpackRgb(cell),
          min: {
            x: Math.round((originX + x * voxelSize) * 10000) / 10000,
            y: Math.round((originY + y * voxelSize) * 10000) / 10000,
            z: Math.round((originZ + z * voxelSize) * 10000) / 10000,
          },
          max: {
            x: Math.round((originX + (x1 + 1) * voxelSize) * 10000) / 10000,
            y: Math.round((originY + (y1 + 1) * voxelSize) * 10000) / 10000,
            z: Math.round((originZ + (z1 + 1) * voxelSize) * 10000) / 10000,
          },
        });
      }
    }
  }

  return boxes;
}

/**
 * 2-bucket Exposed-Face Greedy Quad Mesher counting strictly EXPOSED distinct RGB colors
 * and guaranteeing outward counter-clockwise triangle winding (`dot(cross, normal) > 0`).
 */
function extractGreedyQuads(grid, materialKeys) {
  const dims = [grid.sx, grid.sy, grid.sz];
  const origins = [grid.originX, grid.originY, grid.originZ];
  const vs = grid.voxelSize;
  const exposedColors = new Set();

  const buckets = materialKeys.map((key) => ({
    materialKey: key,
    pos: [],
    norm: [],
    col: [],
    idx: [],
    vertexCount: 0,
    quadCount: 0,
  }));

  for (const dir of FACE_DIRS) {
    const { axis, step, normal, uAxis, vAxis, flipWinding, shade } = dir;
    const dimW = dims[axis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let w = 0; w < dimW; w += 1) {
      let hasFace = false;
      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; u += 1) {
          coord[axis] = w;
          coord[uAxis] = u;
          coord[vAxis] = v;
          const cell = grid.get(coord[0], coord[1], coord[2]);
          let val = 0;
          if (cell !== 0) {
            nCoord[0] = coord[0];
            nCoord[1] = coord[1];
            nCoord[2] = coord[2];
            nCoord[axis] += step;
            if (grid.get(nCoord[0], nCoord[1], nCoord[2]) === 0) {
              val = cell;
              hasFace = true;
            }
          }
          mask[v * dimU + u] = val;
        }
      }
      if (!hasFace) continue;

      const planeCoord = origins[axis] + (step > 0 ? w + 1 : w) * vs;

      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; ) {
          const cell = mask[v * dimU + u];
          if (cell === 0) {
            u += 1;
            continue;
          }
          let qw = 1;
          while (u + qw < dimU && mask[v * dimU + u + qw] === cell) qw += 1;

          let qh = 1;
          growH: while (v + qh < dimV) {
            for (let k = 0; k < qw; k += 1) {
              if (mask[(v + qh) * dimU + u + k] !== cell) break growH;
            }
            qh += 1;
          }

          for (let dv = 0; dv < qh; dv += 1) {
            for (let du = 0; du < qw; du += 1) {
              mask[(v + dv) * dimU + u + du] = 0;
            }
          }

          const matIdx = Math.max(0, Math.min(buckets.length - 1, unpackMat(cell)));
          const hex = unpackRgb(cell);
          exposedColors.add(hex);
          const b = buckets[matIdx];

          const u0 = origins[uAxis] + u * vs;
          const u1 = origins[uAxis] + (u + qw) * vs;
          const v0 = origins[vAxis] + v * vs;
          const v1 = origins[vAxis] + (v + qh) * vs;

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          const uvPairs = flipWinding
            ? [[u0, v0], [u0, v1], [u1, v1], [u1, v0]]
            : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

          for (let cIdx = 0; cIdx < 4; cIdx += 1) {
            corners[cIdx][axis] = planeCoord;
            corners[cIdx][uAxis] = uvPairs[cIdx][0];
            corners[cIdx][vAxis] = uvPairs[cIdx][1];
          }

          // Verify outward triangle normal; flip quad order if needed
          const ux = corners[1][0] - corners[0][0];
          const uy = corners[1][1] - corners[0][1];
          const uz = corners[1][2] - corners[0][2];
          const vx = corners[2][0] - corners[0][0];
          const vy = corners[2][1] - corners[0][1];
          const vz = corners[2][2] - corners[0][2];
          const cx = uy * vz - uz * vy;
          const cy = uz * vx - ux * vz;
          const cz = ux * vy - uy * vx;
          if (cx * normal[0] + cy * normal[1] + cz * normal[2] < 0) {
            const tmp = corners[1];
            corners[1] = corners[3];
            corners[3] = tmp;
          }

          const r = (((hex >>> 16) & 0xff) / 255) * shade;
          const g = (((hex >>> 8) & 0xff) / 255) * shade;
          const bl = ((hex & 0xff) / 255) * shade;

          const base = b.vertexCount;
          for (let cIdx = 0; cIdx < 4; cIdx += 1) {
            b.pos.push(corners[cIdx][0], corners[cIdx][1], corners[cIdx][2]);
            b.norm.push(normal[0], normal[1], normal[2]);
            b.col.push(r, g, bl);
          }
          b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
          b.vertexCount += 4;
          b.quadCount += 1;

          u += qw;
        }
      }
    }
  }

  const batches = buckets
    .filter((b) => b.vertexCount > 0)
    .map((b) => ({
      materialKey: b.materialKey,
      positions: new Float32Array(b.pos),
      normals: new Float32Array(b.norm),
      colors: new Float32Array(b.col),
      indices: new Uint32Array(b.idx),
      vertexCount: b.vertexCount,
      quadCount: b.quadCount,
    }));

  return {
    batches,
    totalVertices: batches.reduce((s, b) => s + b.vertexCount, 0),
    totalQuads: batches.reduce((s, b) => s + b.quadCount, 0),
    drawCallCount: batches.length,
    exposedDistinctColors: exposedColors.size,
  };
}

/**
 * 6 High-Contrast Deepwell Mechanism & Safe-Camp Palettes (16 distinct tones each).
 */
export const C11_PALETTES = Object.freeze({
  iron_basalt_trap: Object.freeze({
    gapSeam: 0x14161b,
    stoneDark: 0x363b45,
    stoneMid: 0x4f5664,
    stoneLight: 0x6b7485,
    stoneTrim: 0x8992a3,
    mossAccent: 0x45663e,
    ironDark: 0x252a30,
    ironEdge: 0xaab6c4,
    steelBright: 0xd8e2ec,
    brassDark: 0x7d5c2d,
    brassBright: 0xc59746,
    copperRail: 0xb5653d,
    timberDark: 0x4c3423,
    timberLight: 0x7d583b,
    warnCrimson: 0xb83737,
    glowCore: 0xff8c38,
  }),
  flame_copper_trap: Object.freeze({
    gapSeam: 0x181312,
    stoneDark: 0x3b3130,
    stoneMid: 0x564744,
    stoneLight: 0x74615c,
    stoneTrim: 0x937e77,
    sootStain: 0x272020,
    ironDark: 0x2d2a2e,
    ironEdge: 0x9aa2ad,
    copperDark: 0x8a482c,
    copperBright: 0xc97344,
    brassDark: 0x845e2b,
    brassBright: 0xd8a64c,
    micaTile: 0xcac2b0,
    timberDark: 0x4f3321,
    emberRed: 0xd94126,
    flameOrange: 0xff7b29,
    arcCyan: 0x6be8f5,
  }),
  frost_sand_trap: Object.freeze({
    gapSeam: 0x161b22,
    stoneDark: 0x3a4552,
    stoneMid: 0x546373,
    stoneLight: 0x738598,
    stoneTrim: 0x97a9bc,
    frostWhite: 0xe6f2fa,
    iceBlue: 0x8cd2ec,
    ironDark: 0x2b323b,
    ironEdge: 0xb0becd,
    brassDark: 0x826234,
    brassBright: 0xc69b4e,
    sandDeep: 0x9e7b42,
    sandMid: 0xc49d59,
    sandLight: 0xe0bd79,
    timberDark: 0x523927,
    glowFrost: 0x62e3ff,
  }),
  silver_prism_puzzle: Object.freeze({
    gapSeam: 0x151820,
    stoneDark: 0x343b48,
    stoneMid: 0x4d5768,
    stoneLight: 0x6c788c,
    stoneTrim: 0x8f9cb0,
    grooveInlay: 0x253549,
    brassDark: 0x7f5e2e,
    brassMid: 0xa97f3d,
    brassBright: 0xd8ab54,
    prismShadow: 0x9eb8cf,
    prismSilver: 0xdbe8f4,
    prismMirror: 0xf5fbff,
    waterTeal: 0x3ca8c4,
    runeCyan: 0x5ce6f2,
    runeGold: 0xffd266,
    timberWalnut: 0x543825,
  }),
  astral_runic_puzzle: Object.freeze({
    gapSeam: 0x13141c,
    stoneDark: 0x2d3040,
    stoneMid: 0x454a5e,
    stoneLight: 0x636980,
    stoneTrim: 0x868da3,
    obsidian: 0x20222c,
    brassDark: 0x7c5b2d,
    brassBright: 0xcf9f49,
    timberDark: 0x493120,
    timberLight: 0x7b5538,
    bookLeatherA: 0x8c3434,
    bookLeatherB: 0x325c75,
    gemAmber: 0xffa63b,
    gemEmerald: 0x45cc7a,
    gemIndigo: 0x597ef7,
    prismWhite: 0xf2f7ff,
  }),
  warm_expedition_camp: Object.freeze({
    plinthDark: 0x383c42,
    plinthMid: 0x50565e,
    plinthLight: 0x6c737d,
    cobbleA: 0x7f858e,
    cobbleB: 0x616770,
    mossGreen: 0x457042,
    sporeTeal: 0x46c9b8,
    geodeViolet: 0x8a5ccf,
    wallStone: 0x989286,
    wallSecondary: 0xb5ad9e,
    feltCream: 0xdfd6c3,
    feltCrimson: 0x9e3535,
    timberDark: 0x4b3322,
    timberLight: 0x7f5a3c,
    crateOak: 0x9c7248,
    ironDark: 0x2c3138,
    bronzeTrim: 0xc29243,
    lanternWarm: 0xffc454,
    lanternCore: 0xfff0a8,
    hearthEmber: 0xff6624,
  }),
});

/**
 * Stamps a multi-tone stepped stone mechanism plinth on y = 0..2 with recessed dark seams,
 * brass corner rivets, and moss/wear accents (immediately establishing 7 grounded tones).
 */
function stampMechanismBasePlinth(g, p, x0, z0, x1, z1) {
  g.box(x0, 0, z0, x1, 0, z1, p.stoneDark, MAT_SOLID);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, p.stoneMid, MAT_SOLID);
  // Dark pressure/mechanism seam channel around upper rim
  g.box(x0 + 2, 1, z0 + 1, x1 - 2, 1, z0 + 1, p.gapSeam, MAT_SOLID);
  g.box(x0 + 2, 1, z1 - 1, x1 - 2, 1, z1 - 1, p.gapSeam, MAT_SOLID);
  // Corner stone trim & brass anchor bolts
  g.set(x0, 0, z0, p.stoneTrim, MAT_SOLID);
  g.set(x1, 0, z0, p.stoneTrim, MAT_SOLID);
  g.set(x0, 0, z1, p.stoneTrim, MAT_SOLID);
  g.set(x1, 0, z1, p.stoneTrim, MAT_SOLID);
  g.set(x0 + 1, 1, z0 + 1, p.brassDark, MAT_SOLID);
  g.set(x1 - 1, 1, z0 + 1, p.brassDark, MAT_SOLID);
  g.set(x0 + 1, 1, z1 - 1, p.brassBright, MAT_SOLID);
  g.set(x1 - 1, 1, z1 - 1, p.brassBright, MAT_SOLID);
  g.set(x0 + 2, 0, z1, p.stoneLight, MAT_SOLID);
}

/**
 *Sculpts the 22 Deepwell Traps & Puzzles + 5 Expedition Camp Props/Relics (16x20x16 grid).
 */
function sculptMechanismOrCampProp(variant, grid) {
  switch (variant) {
    // --- 11 Physical Traps ---
    case 'counterweight_drop_plate': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Recessed dark gap moat around sunken pressure slab
      grid.box(3, 2, 3, 12, 2, 12, p.gapSeam, MAT_SOLID);
      grid.box(4, 2, 4, 11, 3, 11, p.stoneLight, MAT_SOLID);
      grid.box(5, 3, 5, 10, 3, 10, p.stoneTrim, MAT_SOLID);
      // Exposed brass reed triggers, iron counterweight block & crimson hazard notch
      grid.box(6, 2, 3, 9, 2, 3, p.brassBright, MAT_SOLID);
      grid.box(6, 2, 12, 9, 2, 12, p.copperRail, MAT_SOLID);
      grid.box(2, 1, 6, 3, 4, 9, p.ironDark, MAT_SOLID);
      grid.set(2, 4, 7, p.ironEdge, MAT_SOLID);
      grid.set(2, 4, 8, p.steelBright, MAT_SOLID);
      grid.set(13, 1, 7, p.mossAccent, MAT_SOLID);
      grid.set(13, 1, 8, p.timberDark, MAT_SOLID);
      grid.box(7, 3, 7, 8, 3, 8, p.warnCrimson, MAT_SOLID);
      grid.set(7, 3, 7, p.glowCore, MAT_GLOW);
      break;
    }
    case 'alcove_spike_wall': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Rear recessed stone alcove wall + bronze slide rails + tripwire post
      grid.box(2, 2, 3, 13, 15, 6, p.stoneMid, MAT_SOLID);
      grid.box(3, 3, 6, 12, 13, 6, p.gapSeam, MAT_SOLID);
      grid.box(2, 2, 7, 13, 2, 11, p.copperRail, MAT_SOLID);
      // 2x3 stepped square-faceted quenched iron spikes thrusting forward
      for (const sy of [6, 11]) {
        for (const sx of [4, 7, 11]) {
          grid.box(sx, sy, 6, sx + 1, sy + 1, 9, p.ironDark, MAT_SOLID);
          grid.set(sx, sy, 10, p.ironEdge, MAT_SOLID);
          grid.set(sx, sy, 11, p.steelBright, MAT_SOLID);
        }
      }
      grid.box(2, 15, 3, 13, 16, 7, p.stoneTrim, MAT_SOLID);
      grid.box(13, 2, 11, 13, 4, 11, p.timberDark, MAT_SOLID);
      grid.set(12, 2, 11, p.warnCrimson, MAT_SOLID);
      grid.set(3, 2, 11, p.mossAccent, MAT_SOLID);
      grid.set(7, 14, 7, p.glowCore, MAT_GLOW);
      break;
    }
    case 'pendulum_greataxe_rig': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Floor blade groove + twin black-iron gantry pillars + top escapement gearbox
      grid.box(3, 1, 7, 12, 1, 8, p.gapSeam, MAT_SOLID);
      grid.box(2, 2, 6, 3, 17, 9, p.ironDark, MAT_SOLID);
      grid.box(12, 2, 6, 13, 17, 9, p.ironDark, MAT_SOLID);
      grid.box(2, 16, 5, 13, 18, 10, p.timberDark, MAT_SOLID);
      grid.box(6, 17, 5, 9, 18, 10, p.brassBright, MAT_SOLID);
      // Vertical pendulum rod & broad stepped double-bit greataxe blade
      grid.box(7, 6, 7, 8, 16, 8, p.timberLight, MAT_SOLID);
      grid.box(4, 5, 7, 11, 9, 8, p.ironEdge, MAT_SOLID);
      grid.box(4, 4, 7, 5, 10, 8, p.steelBright, MAT_SOLID);
      grid.box(10, 4, 7, 11, 10, 8, p.steelBright, MAT_SOLID);
      grid.set(7, 7, 9, p.copperRail, MAT_SOLID);
      grid.set(8, 7, 9, p.warnCrimson, MAT_SOLID);
      grid.set(3, 2, 11, p.mossAccent, MAT_SOLID);
      grid.set(7, 18, 10, p.glowCore, MAT_GLOW);
      break;
    }
    case 'flame_jet_beast_plinth': {
      const p = C11_PALETTES.flame_copper_trap;
      stampMechanismBasePlinth(grid, p, 2, 2, 13, 13);
      // Stepped basalt lion-beast head block, soot-blackened maw, copper oil chamber & flint wheel
      grid.box(4, 2, 3, 11, 13, 9, p.stoneMid, MAT_SOLID);
      grid.box(3, 10, 4, 12, 14, 10, p.stoneLight, MAT_SOLID);
      grid.box(5, 5, 9, 10, 9, 10, p.gapSeam, MAT_SOLID);
      grid.box(5, 9, 10, 10, 10, 11, p.copperBright, MAT_SOLID);
      grid.box(6, 4, 10, 9, 5, 11, p.copperDark, MAT_SOLID);
      // Glowing beast eyes + roaring flame nozzle core + front pressure step
      grid.set(5, 12, 10, p.arcCyan, MAT_GLOW);
      grid.set(10, 12, 10, p.arcCyan, MAT_GLOW);
      grid.box(6, 6, 10, 9, 8, 11, p.emberRed, MAT_SOLID);
      grid.box(7, 6, 11, 8, 7, 12, p.flameOrange, MAT_GLOW);
      grid.box(5, 1, 12, 10, 2, 13, p.micaTile, MAT_SOLID);
      grid.set(3, 2, 3, p.sootStain, MAT_SOLID);
      grid.set(12, 2, 3, p.timberDark, MAT_SOLID);
      grid.set(11, 5, 9, p.ironEdge, MAT_SOLID);
      break;
    }
    case 'dart_bore_bluestone_pillar': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 2, 2, 13, 13);
      // Stepped octagonal bluestone column with dark dart-bore ports on all 4 faces
      grid.box(4, 2, 5, 11, 17, 10, p.stoneMid, MAT_SOLID);
      grid.box(5, 2, 4, 10, 17, 11, p.stoneLight, MAT_SOLID);
      grid.box(4, 9, 4, 11, 11, 11, p.copperRail, MAT_SOLID);
      for (const py of [7, 13]) {
        grid.box(6, py, 11, 9, py, 11, p.gapSeam, MAT_SOLID);
        grid.box(6, py, 4, 9, py, 4, p.gapSeam, MAT_SOLID);
      }
      // Protruding steel dart tips, mossy base, timber lever treadle & warning gem
      grid.set(7, 10, 12, p.steelBright, MAT_SOLID);
      grid.set(12, 10, 8, p.ironEdge, MAT_SOLID);
      grid.box(4, 17, 4, 11, 18, 11, p.stoneTrim, MAT_SOLID);
      grid.box(6, 1, 12, 9, 2, 13, p.timberLight, MAT_SOLID);
      grid.set(3, 1, 11, p.mossAccent, MAT_SOLID);
      grid.set(12, 1, 11, p.timberDark, MAT_SOLID);
      grid.set(7, 15, 11, p.warnCrimson, MAT_SOLID);
      grid.set(8, 15, 11, p.glowCore, MAT_GLOW);
      break;
    }
    case 'flip_abyss_trapbridge': {
      const p = C11_PALETTES.iron_basalt_trap;
      // Twin abutment piers resting on y = 0 bridged by eccentric-axle oak deck planks
      grid.box(1, 0, 1, 14, 4, 4, p.stoneDark, MAT_SOLID);
      grid.box(1, 0, 11, 14, 4, 14, p.stoneDark, MAT_SOLID);
      grid.box(2, 4, 1, 13, 5, 3, p.stoneTrim, MAT_SOLID);
      grid.box(2, 4, 12, 13, 5, 14, p.stoneTrim, MAT_SOLID);
      // Central eccentric iron pivot beam & two-tone oak trap planks across z = 4..11
      grid.box(2, 4, 7, 13, 4, 8, p.ironDark, MAT_SOLID);
      grid.box(3, 4, 4, 12, 5, 11, p.timberLight, MAT_SOLID);
      grid.box(3, 5, 7, 12, 5, 8, p.gapSeam, MAT_SOLID);
      grid.box(3, 5, 5, 12, 5, 5, p.timberDark, MAT_SOLID);
      grid.box(3, 5, 10, 12, 5, 10, p.timberDark, MAT_SOLID);
      // Side bronze locking latch, iron hinge caps, moss & warning lantern post
      grid.box(13, 4, 6, 13, 6, 9, p.brassBright, MAT_SOLID);
      grid.set(2, 5, 7, p.steelBright, MAT_SOLID);
      grid.set(2, 5, 8, p.ironEdge, MAT_SOLID);
      grid.set(13, 5, 2, p.copperRail, MAT_SOLID);
      grid.set(2, 5, 2, p.mossAccent, MAT_SOLID);
      grid.set(13, 5, 13, p.warnCrimson, MAT_SOLID);
      grid.set(13, 6, 13, p.glowCore, MAT_GLOW);
      break;
    }
    case 'boulder_chute_ramp': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Stepped inclined stone chute walls rising toward -Z + iron fork gate + faceted granite boulder
      for (let s = 0; s < 5; s += 1) {
        const z0 = 2 + s * 2;
        const h = 10 - s * 2;
        grid.box(2, 2, z0, 13, 2 + h, z0 + 1, s % 2 === 0 ? p.stoneMid : p.stoneLight, MAT_SOLID);
      }
      // Side guide parapets
      grid.box(2, 2, 2, 3, 13, 12, p.stoneTrim, MAT_SOLID);
      grid.box(12, 2, 2, 13, 13, 12, p.stoneTrim, MAT_SOLID);
      // Multi-faceted stepped granite boulder held behind iron fork prongs
      grid.box(5, 9, 3, 10, 14, 7, p.stoneDark, MAT_SOLID);
      grid.box(6, 10, 2, 9, 15, 8, p.stoneLight, MAT_SOLID);
      grid.box(4, 8, 8, 11, 12, 8, p.ironDark, MAT_SOLID);
      grid.set(5, 12, 8, p.steelBright, MAT_SOLID);
      grid.set(10, 12, 8, p.ironEdge, MAT_SOLID);
      // Trip copper wire across lower mouth
      grid.box(4, 3, 12, 11, 3, 12, p.copperRail, MAT_SOLID);
      grid.set(3, 3, 13, p.timberDark, MAT_SOLID);
      grid.set(12, 3, 13, p.mossAccent, MAT_SOLID);
      grid.set(12, 13, 8, p.warnCrimson, MAT_SOLID);
      grid.set(3, 13, 8, p.glowCore, MAT_GLOW);
      break;
    }
    case 'arc_sense_copper_floor': {
      const p = C11_PALETTES.flame_copper_trap;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Alternating purple-copper conductor rails & pale mica insulating tiles
      for (let z = 3; z <= 12; z += 1) {
        const c = z % 2 === 0 ? p.copperBright : p.micaTile;
        grid.box(3, 2, z, 12, 2, z, c, MAT_SOLID);
      }
      grid.box(7, 2, 3, 8, 2, 12, p.copperDark, MAT_SOLID);
      // 4 corner capacitor pylons with cyan arc crystals
      for (const [px, pz] of [[2, 2], [13, 2], [2, 13], [13, 13]]) {
        grid.box(px, 2, pz, px, 6, pz, p.ironDark, MAT_SOLID);
        grid.set(px, 7, pz, p.ironEdge, MAT_SOLID);
        grid.set(px, 8, pz, p.arcCyan, MAT_GLOW);
      }
      grid.set(5, 2, 6, p.emberRed, MAT_SOLID);
      grid.set(10, 2, 9, p.flameOrange, MAT_GLOW);
      grid.set(3, 1, 13, p.sootStain, MAT_SOLID);
      grid.set(12, 1, 13, p.timberDark, MAT_SOLID);
      break;
    }
    case 'frost_mist_fissure_grate': {
      const p = C11_PALETTES.frost_sand_trap;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Sub-grate cold-marrow ice cavity + cast-iron grate bars + rime frost & ice shards
      grid.box(3, 2, 3, 12, 2, 12, p.iceBlue, MAT_SOLID);
      for (let x = 3; x <= 12; x += 2) {
        grid.box(x, 3, 3, x, 3, 12, p.ironDark, MAT_SOLID);
      }
      grid.box(3, 3, 3, 12, 3, 3, p.ironEdge, MAT_SOLID);
      grid.box(3, 3, 12, 12, 3, 12, p.ironEdge, MAT_SOLID);
      // Stepped frost-crystal vents & brass pressure valve reed
      grid.box(2, 2, 2, 3, 5, 3, p.frostWhite, MAT_SOLID);
      grid.box(12, 2, 11, 13, 6, 12, p.frostWhite, MAT_SOLID);
      grid.set(12, 7, 12, p.glowFrost, MAT_GLOW);
      grid.set(6, 3, 7, p.glowFrost, MAT_GLOW);
      grid.box(13, 2, 6, 13, 4, 8, p.copperRail ?? p.sandDeep, MAT_SOLID);
      grid.set(2, 2, 12, p.timberDark, MAT_SOLID);
      grid.set(2, 3, 12, p.sandMid, MAT_SOLID);
      break;
    }
    case 'quicksand_vortex_hopper': {
      const p = C11_PALETTES.frost_sand_trap;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Stepped inverted square stone funnel filled with 3 concentric sand vortex tiers
      grid.box(2, 2, 2, 13, 6, 13, p.stoneLight, MAT_SOLID);
      grid.box(3, 5, 3, 12, 5, 12, p.sandLight, MAT_SOLID);
      grid.box(5, 4, 5, 10, 4, 10, p.sandMid, MAT_SOLID);
      grid.box(6, 3, 6, 9, 3, 9, p.sandDeep, MAT_SOLID);
      grid.box(7, 2, 7, 8, 2, 8, p.gapSeam, MAT_SOLID);
      // Side sand-release escapement gear housing & warning marker
      grid.box(13, 2, 6, 14, 6, 9, p.ironDark, MAT_SOLID);
      grid.set(14, 5, 7, p.brassBright, MAT_SOLID);
      grid.set(14, 5, 8, p.ironEdge, MAT_SOLID);
      grid.set(2, 6, 2, p.timberDark, MAT_SOLID);
      grid.set(13, 6, 2, p.frostWhite, MAT_SOLID);
      grid.set(13, 6, 13, p.iceBlue, MAT_SOLID);
      grid.set(7, 3, 7, p.glowFrost, MAT_GLOW);
      break;
    }
    case 'chain_winch_drop_gate': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Heavy stone portal frame + raised serrated steel drop-gate + side ratchet winch drum
      grid.box(2, 2, 6, 4, 18, 9, p.stoneMid, MAT_SOLID);
      grid.box(11, 2, 6, 13, 18, 9, p.stoneMid, MAT_SOLID);
      grid.box(2, 17, 5, 13, 19, 10, p.stoneTrim, MAT_SOLID);
      // Serrated guillotine blade suspended at y = 9..16
      grid.box(4, 10, 7, 11, 16, 8, p.ironDark, MAT_SOLID);
      for (const tx of [5, 7, 9, 10]) {
        grid.set(tx, 9, 7, p.steelBright, MAT_SOLID);
        grid.set(tx, 9, 8, p.ironEdge, MAT_SOLID);
      }
      // Side chain & ratchet winch box
      grid.box(13, 3, 9, 14, 7, 12, p.timberDark, MAT_SOLID);
      grid.box(13, 7, 10, 13, 17, 10, p.ironEdge, MAT_SOLID);
      grid.set(14, 5, 11, p.copperRail, MAT_SOLID);
      grid.set(3, 2, 11, p.mossAccent, MAT_SOLID);
      grid.set(12, 2, 11, p.timberLight, MAT_SOLID);
      grid.set(7, 18, 10, p.warnCrimson, MAT_SOLID);
      grid.set(8, 18, 10, p.glowCore, MAT_GLOW);
      break;
    }

    // --- 11 Optical / Hydraulic / Runic Puzzles ---
    case 'octagonal_mirror_pillar': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 2, 2, 13, 13);
      // 8-way stepped bronze ratchet turntable + silver-white bevelled refraction prism head
      grid.box(4, 2, 4, 11, 4, 11, p.brassMid, MAT_SOLID);
      grid.box(5, 4, 5, 10, 10, 10, p.stoneLight, MAT_SOLID);
      grid.box(5, 6, 4, 10, 7, 11, p.grooveInlay, MAT_SOLID);
      // High-contrast silver-white stepped prism mirror head
      grid.box(4, 10, 5, 11, 16, 10, p.prismShadow, MAT_SOLID);
      grid.box(5, 11, 6, 10, 15, 11, p.prismSilver, MAT_SOLID);
      grid.box(6, 12, 11, 9, 14, 11, p.prismMirror, MAT_GLOW);
      grid.box(5, 16, 5, 10, 17, 10, p.brassBright, MAT_SOLID);
      grid.set(7, 17, 7, p.runeCyan, MAT_GLOW);
      grid.set(8, 17, 8, p.runeGold, MAT_GLOW);
      grid.set(3, 2, 7, p.timberWalnut, MAT_SOLID);
      grid.set(12, 2, 7, p.waterTeal, MAT_SOLID);
      break;
    }
    case 'triband_concentric_dial': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Upright stepped octagonal basalt tablet with 3 nested concentric runic dials & carved grooves
      grid.box(2, 2, 5, 13, 16, 9, p.stoneDark, MAT_SOLID);
      // Outer dial tier
      grid.box(3, 3, 9, 12, 15, 10, p.stoneLight, MAT_SOLID);
      // Recessed groove 1
      grid.box(4, 4, 10, 11, 14, 10, p.grooveInlay, MAT_SOLID);
      // Middle dial tier
      grid.box(5, 5, 10, 10, 13, 11, p.brassMid, MAT_SOLID);
      // Inner dial core + glowing aligned light channel
      grid.box(6, 7, 11, 9, 11, 12, p.prismSilver, MAT_SOLID);
      grid.box(7, 3, 11, 8, 15, 11, p.runeCyan, MAT_GLOW);
      grid.set(7, 9, 12, p.runeGold, MAT_GLOW);
      grid.set(8, 9, 12, p.prismMirror, MAT_GLOW);
      grid.set(3, 2, 11, p.timberWalnut, MAT_SOLID);
      grid.set(12, 2, 11, p.waterTeal, MAT_SOLID);
      grid.set(2, 16, 7, p.prismShadow, MAT_SOLID);
      break;
    }
    case 'dual_level_sluice_lock': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Twin bluestone water basins divided by central bronze sluice gate & handwheel
      grid.box(2, 2, 3, 13, 9, 12, p.stoneLight, MAT_SOLID);
      grid.carve(3, 4, 4, 6, 9, 11);
      grid.carve(9, 4, 4, 12, 9, 11);
      // Left high water & right low water + floating brass gauge rods
      grid.box(3, 4, 4, 6, 7, 11, p.waterTeal, MAT_SOLID);
      grid.box(9, 4, 4, 12, 5, 11, p.runeCyan, MAT_GLOW);
      grid.box(7, 3, 3, 8, 13, 12, p.grooveInlay, MAT_SOLID);
      grid.box(7, 13, 6, 8, 15, 9, p.brassBright, MAT_SOLID);
      grid.box(4, 7, 7, 4, 11, 7, p.prismSilver, MAT_SOLID);
      grid.box(11, 5, 7, 11, 9, 7, p.prismShadow, MAT_SOLID);
      grid.set(7, 15, 7, p.runeGold, MAT_GLOW);
      grid.set(8, 15, 8, p.prismMirror, MAT_GLOW);
      grid.set(2, 10, 3, p.timberWalnut, MAT_SOLID);
      grid.set(13, 10, 3, p.brassMid, MAT_SOLID);
      break;
    }
    case 'astral_alignment_blade_altar': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampMechanismBasePlinth(grid, p, 2, 2, 13, 13);
      // Stepped obsidian star-chart altar block with 3 sword slots & 2 inserted relic blades
      grid.box(3, 2, 4, 12, 8, 11, p.obsidian, MAT_SOLID);
      grid.box(4, 8, 5, 11, 9, 10, p.stoneLight, MAT_SOLID);
      // 3 cross-shaped sword slots (left & center occupied, right awaiting alignment)
      grid.set(5, 9, 7, p.gapSeam, MAT_SOLID);
      grid.set(8, 9, 7, p.gapSeam, MAT_SOLID);
      grid.set(10, 9, 7, p.gemIndigo, MAT_GLOW);
      // Blade 1 & Blade 2 standing vertically in left & center slots
      grid.box(5, 9, 7, 5, 15, 7, p.prismWhite, MAT_SOLID);
      grid.box(4, 13, 7, 6, 13, 7, p.brassBright, MAT_SOLID);
      grid.box(5, 15, 7, 5, 17, 7, p.timberDark, MAT_SOLID);
      grid.box(8, 9, 7, 8, 16, 7, p.stoneTrim, MAT_SOLID);
      grid.box(7, 14, 7, 9, 14, 7, p.bookLeatherA, MAT_SOLID);
      // Glowing constellation lines across front altar face
      grid.set(5, 6, 11, p.gemAmber, MAT_GLOW);
      grid.set(8, 7, 11, p.gemEmerald, MAT_GLOW);
      grid.set(11, 5, 11, p.bookLeatherB, MAT_SOLID);
      grid.set(4, 2, 12, p.timberLight, MAT_SOLID);
      break;
    }
    case 'four_hue_crystal_pedestal': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // 4 cardinal bronze claw lamp pedestals + central convergence prism column
      grid.box(6, 2, 6, 9, 12, 9, p.obsidian, MAT_SOLID);
      grid.box(7, 12, 7, 8, 15, 8, p.prismWhite, MAT_GLOW);
      const mounts = [
        [3, 7, p.gemAmber],
        [12, 7, p.gemEmerald],
        [7, 3, p.gemIndigo],
        [8, 12, p.bookLeatherA],
      ];
      for (const [mx, mz, hue] of mounts) {
        grid.box(mx, 2, mz, mx, 6, mz, p.brassDark, MAT_SOLID);
        grid.box(mx, 7, mz, mx, 9, mz, hue, MAT_GLOW);
      }
      grid.box(4, 2, 7, 5, 2, 7, p.brassBright, MAT_SOLID);
      grid.box(10, 2, 7, 11, 2, 7, p.brassBright, MAT_SOLID);
      grid.set(3, 2, 3, p.timberDark, MAT_SOLID);
      grid.set(12, 2, 3, p.timberLight, MAT_SOLID);
      grid.set(3, 2, 12, p.bookLeatherB, MAT_SOLID);
      break;
    }
    case 'harmonic_brass_chime_array': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Walnut timber frame + 5 graduated square-chamber brass chime bars + score tablet
      grid.box(2, 2, 7, 3, 17, 8, p.timberDark, MAT_SOLID);
      grid.box(12, 2, 7, 13, 17, 8, p.timberDark, MAT_SOLID);
      grid.box(2, 16, 6, 13, 17, 9, p.timberLight, MAT_SOLID);
      const lengths = [11, 9, 8, 6, 5];
      for (let i = 0; i < 5; i += 1) {
        const cx = 4 + i * 2;
        const yBot = 16 - lengths[i];
        grid.box(cx, yBot, 7, cx, 15, 8, i % 2 === 0 ? p.brassBright : p.brassDark, MAT_SOLID);
      }
      // Stone notation tablet & wooden striker mallet on front ledge
      grid.box(3, 2, 10, 6, 6, 11, p.obsidian, MAT_SOLID);
      grid.set(4, 5, 11, p.gemAmber, MAT_GLOW);
      grid.set(5, 4, 11, p.gemEmerald, MAT_GLOW);
      grid.box(9, 2, 10, 12, 3, 11, p.bookLeatherA, MAT_SOLID);
      grid.set(11, 3, 11, p.prismWhite, MAT_SOLID);
      grid.set(12, 3, 11, p.bookLeatherB, MAT_SOLID);
      grid.set(7, 17, 9, p.gemIndigo, MAT_GLOW);
      break;
    }
    case 'weight_balance_scale_bench': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 2, 14, 13);
      // Central forged post + equal-arm bronze balance beam + twin hanging pans with stepped weights
      grid.box(7, 2, 7, 8, 16, 8, p.grooveInlay, MAT_SOLID);
      grid.box(2, 14, 7, 13, 15, 8, p.brassBright, MAT_SOLID);
      grid.box(7, 16, 7, 8, 18, 8, p.prismMirror, MAT_GLOW);
      // Left pan & iron weight
      grid.box(3, 8, 7, 3, 13, 8, p.prismShadow, MAT_SOLID);
      grid.box(2, 7, 6, 5, 7, 9, p.brassMid, MAT_SOLID);
      grid.box(3, 8, 6, 4, 10, 7, p.stoneDark, MAT_SOLID);
      // Right pan & calibrated brass/cyan weights
      grid.box(12, 8, 7, 12, 13, 8, p.prismShadow, MAT_SOLID);
      grid.box(10, 7, 6, 13, 7, 9, p.brassMid, MAT_SOLID);
      grid.box(11, 8, 6, 12, 9, 7, p.runeGold, MAT_GLOW);
      // Spare weight rack on front bench
      grid.box(5, 2, 10, 10, 4, 11, p.timberWalnut, MAT_SOLID);
      grid.set(6, 4, 10, p.prismSilver, MAT_SOLID);
      grid.set(8, 4, 10, p.waterTeal, MAT_SOLID);
      grid.set(9, 4, 10, p.runeCyan, MAT_GLOW);
      break;
    }
    case 'shadow_cast_sundial_slab': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 1, 14, 14);
      // Stepped inclined sundial table + pierced bronze gnomon blade + movable side light brazier
      grid.box(2, 2, 4, 10, 4, 12, p.stoneLight, MAT_SOLID);
      grid.box(3, 4, 5, 9, 5, 11, p.prismSilver, MAT_SOLID);
      grid.box(6, 5, 6, 6, 12, 9, p.brassBright, MAT_SOLID);
      grid.box(4, 5, 8, 5, 5, 8, p.gapSeam, MAT_SOLID); // cast shadow groove
      // Movable guide brazier on stone track at x = 11..13
      grid.box(11, 2, 3, 13, 2, 12, p.grooveInlay, MAT_SOLID);
      grid.box(11, 3, 7, 13, 8, 9, p.timberWalnut, MAT_SOLID);
      grid.box(11, 9, 7, 13, 10, 9, p.brassMid, MAT_SOLID);
      grid.set(12, 11, 8, p.runeGold, MAT_GLOW);
      grid.set(3, 5, 8, p.runeCyan, MAT_GLOW);
      grid.set(9, 5, 5, p.prismMirror, MAT_SOLID);
      grid.set(9, 5, 11, p.waterTeal, MAT_SOLID);
      grid.set(3, 5, 11, p.prismShadow, MAT_SOLID);
      break;
    }
    case 'gear_mesh_unlock_portal': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 3, 14, 12);
      // Iron-bound double vault door with 3 exposed stepped square-tooth brass gears & 4 drawbolts
      grid.box(2, 2, 5, 13, 18, 9, p.stoneMid, MAT_SOLID);
      grid.box(4, 3, 9, 11, 16, 9, p.grooveInlay, MAT_SOLID);
      // Gear 1 (bottom-left), Gear 2 (center, newly inserted bright silver-gold), Gear 3 (top-right)
      grid.box(4, 4, 10, 6, 6, 10, p.brassDark, MAT_SOLID);
      grid.box(6, 7, 10, 9, 10, 10, p.brassBright, MAT_SOLID);
      grid.set(7, 8, 11, p.runeGold, MAT_GLOW);
      grid.box(9, 11, 10, 11, 13, 10, p.prismSilver, MAT_SOLID);
      // Horizontal drawbolts & hand crank
      grid.box(3, 8, 10, 5, 8, 10, p.prismShadow, MAT_SOLID);
      grid.box(10, 8, 10, 12, 8, 10, p.prismShadow, MAT_SOLID);
      grid.box(12, 5, 10, 13, 6, 11, p.timberWalnut, MAT_SOLID);
      grid.set(7, 17, 10, p.runeCyan, MAT_GLOW);
      grid.set(8, 17, 10, p.prismMirror, MAT_GLOW);
      grid.set(3, 2, 11, p.waterTeal, MAT_SOLID);
      break;
    }
    case 'pivoting_statue_facing_base': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampMechanismBasePlinth(grid, p, 2, 2, 13, 13);
      // 4-way roller turntable + stepped stone guardian statue holding shield & beacon lantern
      grid.box(4, 2, 4, 11, 4, 11, p.grooveInlay, MAT_SOLID);
      grid.box(3, 3, 7, 12, 3, 8, p.timberWalnut, MAT_SOLID); // push handles
      // Guardian body, helm, carved shield (-X) & raised lantern (+Z/+X)
      grid.box(6, 4, 6, 9, 13, 9, p.stoneLight, MAT_SOLID);
      grid.box(6, 13, 6, 9, 16, 9, p.stoneTrim, MAT_SOLID);
      grid.box(4, 6, 6, 5, 11, 10, p.brassMid, MAT_SOLID);
      grid.set(4, 9, 10, p.prismSilver, MAT_SOLID);
      grid.box(10, 10, 8, 11, 13, 10, p.brassBright, MAT_SOLID);
      grid.set(11, 11, 10, p.runeGold, MAT_GLOW);
      grid.set(7, 15, 9, p.runeCyan, MAT_GLOW);
      grid.set(8, 15, 9, p.prismMirror, MAT_SOLID);
      grid.set(5, 4, 11, p.waterTeal, MAT_SOLID);
      grid.set(10, 4, 11, p.prismShadow, MAT_SOLID);
      break;
    }
    case 'hidden_latch_bookcase_door': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampMechanismBasePlinth(grid, p, 1, 3, 14, 12);
      // Masonry wall surround + slightly pivoted dark oak bookcase revealing glowing secret seam
      grid.box(2, 2, 4, 13, 18, 7, p.stoneMid, MAT_SOLID);
      grid.box(3, 2, 7, 12, 17, 10, p.timberDark, MAT_SOLID);
      // 3 recessed shelves packed with crimson, indigo, emerald & parchment volumes
      for (const sy of [4, 8, 12]) {
        grid.box(4, sy, 9, 11, sy, 10, p.timberLight, MAT_SOLID);
        grid.box(4, sy + 1, 9, 5, sy + 3, 10, p.bookLeatherA, MAT_SOLID);
        grid.box(6, sy + 1, 9, 7, sy + 3, 10, p.bookLeatherB, MAT_SOLID);
        grid.box(8, sy + 1, 9, 9, sy + 3, 10, p.prismWhite, MAT_SOLID);
        grid.box(10, sy + 1, 9, 11, sy + 3, 10, p.obsidian, MAT_SOLID);
      }
      // Tilted 3rd-shelf brass latch tome & secret doorway light seam along right edge
      grid.set(8, 13, 11, p.brassBright, MAT_SOLID);
      grid.box(12, 3, 7, 12, 16, 7, p.gemAmber, MAT_GLOW);
      grid.set(3, 17, 10, p.gemEmerald, MAT_SOLID);
      grid.set(12, 17, 10, p.gemIndigo, MAT_GLOW);
      break;
    }

    // --- 5 Expedition Camp Supply, Forge, Cooking, Cot & Save Beacon Props/Relics ---
    case 'expedition_two_wheel_cart': {
      const p = C11_PALETTES.warm_expedition_camp;
      // Ground cobble pad + 2 stepped iron-rimmed oak wheels + front prop leg
      grid.box(1, 0, 1, 14, 0, 14, p.plinthDark, MAT_SOLID);
      grid.box(2, 0, 2, 13, 0, 13, p.cobbleA, MAT_SOLID);
      grid.box(2, 1, 4, 2, 6, 9, p.ironDark, MAT_SOLID);
      grid.box(3, 2, 5, 3, 5, 8, p.timberDark, MAT_SOLID);
      grid.box(13, 1, 4, 13, 6, 9, p.ironDark, MAT_SOLID);
      grid.box(12, 2, 5, 12, 5, 8, p.timberDark, MAT_SOLID);
      grid.box(7, 1, 12, 8, 4, 12, p.timberDark, MAT_SOLID);
      // Oak cart bed, supply barrels, coiled rope, pickaxe & warm storm lantern on front shaft
      grid.box(3, 4, 3, 12, 8, 11, p.crateOak, MAT_SOLID);
      grid.box(4, 8, 4, 7, 11, 7, p.feltCream, MAT_SOLID);
      grid.box(8, 8, 4, 11, 10, 7, p.feltCrimson, MAT_SOLID);
      grid.box(4, 8, 8, 7, 10, 10, p.timberLight, MAT_SOLID);
      grid.box(9, 8, 9, 11, 10, 10, p.bronzeTrim, MAT_SOLID);
      grid.box(7, 4, 11, 8, 9, 13, p.timberLight, MAT_SOLID);
      grid.set(7, 9, 13, p.lanternWarm, MAT_GLOW);
      grid.set(8, 9, 13, p.lanternCore, MAT_GLOW);
      grid.set(2, 1, 2, p.mossGreen, MAT_SOLID);
      break;
    }
    case 'portable_whetstone_forge': {
      const p = C11_PALETTES.warm_expedition_camp;
      grid.box(1, 0, 2, 14, 0, 13, p.plinthDark, MAT_SOLID);
      grid.box(2, 0, 3, 13, 0, 12, p.cobbleB, MAT_SOLID);
      // Forged iron trestle legs + firebrick brazier pan + glowing coals + stepped whetstone wheel
      grid.box(3, 1, 4, 12, 5, 11, p.ironDark, MAT_SOLID);
      grid.box(3, 5, 4, 8, 8, 10, p.wallStone, MAT_SOLID);
      grid.box(4, 8, 5, 7, 8, 9, p.hearthEmber, MAT_GLOW);
      // Stepped square-bevelled sandstone grinding wheel on right frame + copper quench kettle
      grid.box(9, 5, 5, 11, 11, 9, p.wallSecondary, MAT_SOLID);
      grid.box(10, 7, 4, 10, 9, 10, p.plinthLight, MAT_SOLID);
      grid.box(12, 5, 6, 13, 8, 8, p.bronzeTrim, MAT_SOLID);
      grid.box(3, 6, 11, 6, 8, 12, p.feltCrimson, MAT_SOLID); // leather bellows
      grid.box(6, 5, 10, 7, 7, 11, p.timberLight, MAT_SOLID);
      grid.set(3, 9, 4, p.lanternWarm, MAT_GLOW);
      grid.set(12, 1, 11, p.crateOak, MAT_SOLID);
      grid.set(2, 1, 11, p.mossGreen, MAT_SOLID);
      break;
    }
    case 'campfire_trivet_march_pot': {
      const p = C11_PALETTES.warm_expedition_camp;
      // Stone fire-kerb + glowing charcoal bed + iron trivet gantry + black-iron soup cauldron + camp stool
      grid.box(1, 0, 1, 14, 0, 14, p.plinthDark, MAT_SOLID);
      grid.box(3, 1, 3, 11, 2, 11, p.plinthLight, MAT_SOLID);
      grid.box(5, 1, 5, 9, 2, 9, p.hearthEmber, MAT_GLOW);
      grid.set(7, 3, 7, p.lanternWarm, MAT_GLOW);
      // Iron A-frame trivet legs & crossbeam suspending heavy cauldron
      grid.box(3, 2, 7, 3, 13, 7, p.ironDark, MAT_SOLID);
      grid.box(11, 2, 7, 11, 13, 7, p.ironDark, MAT_SOLID);
      grid.box(3, 12, 7, 11, 13, 7, p.ironDark, MAT_SOLID);
      grid.box(7, 9, 7, 7, 12, 7, p.bronzeTrim, MAT_SOLID);
      grid.box(5, 5, 5, 9, 9, 9, p.ironDark, MAT_SOLID);
      grid.box(6, 9, 6, 8, 9, 8, p.lanternCore, MAT_GLOW); // simmering golden broth
      // Side spice crate & low timber warming stool
      grid.box(12, 1, 3, 13, 3, 6, p.crateOak, MAT_SOLID);
      grid.set(12, 4, 4, p.feltCrimson, MAT_SOLID);
      grid.box(2, 1, 12, 6, 3, 13, p.timberLight, MAT_SOLID);
      grid.set(2, 1, 2, p.mossGreen, MAT_SOLID);
      grid.set(13, 1, 12, p.timberDark, MAT_SOLID);
      break;
    }
    case 'wounded_rest_field_cot': {
      const p = C11_PALETTES.warm_expedition_camp;
      grid.box(1, 0, 2, 14, 0, 13, p.plinthDark, MAT_SOLID);
      grid.box(2, 0, 3, 13, 0, 12, p.cobbleA, MAT_SOLID);
      // Crossed birch legs + taut canvas cot + folded wool blanket & pillow + herb crate & bedside lamp post
      grid.box(2, 1, 4, 13, 4, 9, p.timberDark, MAT_SOLID);
      grid.box(2, 4, 4, 13, 5, 9, p.feltCream, MAT_SOLID);
      grid.box(2, 5, 4, 5, 6, 9, p.wallSecondary, MAT_SOLID); // pillow bolster
      grid.box(7, 5, 4, 12, 6, 9, p.feltCrimson, MAT_SOLID); // warm wool blanket
      // Herb & bandage chest + bedside lantern stand
      grid.box(3, 1, 10, 7, 3, 12, p.crateOak, MAT_SOLID);
      grid.set(5, 3, 11, p.mossGreen, MAT_SOLID);
      grid.set(6, 3, 11, p.bronzeTrim, MAT_SOLID);
      grid.box(11, 1, 10, 12, 9, 11, p.timberLight, MAT_SOLID);
      grid.set(11, 9, 11, p.ironDark, MAT_SOLID);
      grid.set(11, 8, 12, p.lanternWarm, MAT_GLOW);
      grid.set(12, 8, 12, p.lanternCore, MAT_GLOW);
      break;
    }
    default: {
      // interfloor_beacon_save_pillar
      const p = C11_PALETTES.warm_expedition_camp;
      grid.box(2, 0, 2, 13, 1, 13, p.plinthDark, MAT_SOLID);
      grid.box(3, 1, 3, 12, 3, 12, p.plinthMid, MAT_SOLID);
      // Stepped octagonal basalt waypoint column with guild bronze plaque & warm crystal lantern cage
      grid.box(5, 3, 5, 10, 14, 10, p.plinthLight, MAT_SOLID);
      grid.box(6, 5, 10, 9, 9, 10, p.bronzeTrim, MAT_SOLID);
      grid.set(7, 10, 10, p.sporeTeal, MAT_GLOW);
      grid.set(8, 10, 10, p.geodeViolet, MAT_SOLID);
      // Top bronze lantern cage solidly housing warm golden resonance core
      grid.box(4, 14, 4, 11, 15, 11, p.ironDark, MAT_SOLID);
      grid.box(5, 15, 5, 10, 18, 10, p.bronzeTrim, MAT_SOLID);
      grid.box(6, 15, 6, 9, 17, 9, p.lanternWarm, MAT_GLOW);
      grid.set(7, 16, 10, p.lanternCore, MAT_GLOW);
      grid.box(5, 18, 5, 10, 19, 10, p.ironDark, MAT_SOLID);
      // Small supply pack & moss at base
      grid.box(3, 3, 10, 4, 5, 11, p.crateOak, MAT_SOLID);
      grid.set(11, 3, 10, p.feltCrimson, MAT_SOLID);
      grid.set(4, 3, 4, p.mossGreen, MAT_SOLID);
      grid.set(11, 3, 4, p.timberLight, MAT_SOLID);
      break;
    }
  }
}

/**
 * Sculpts the 5 Stratum-Themed Safe Houses & Insulated Shelters (`category: 'building'`),
 * enforcing 10-layer 4-facade relief, `-2.50m <= -2.25m` anti-floating foundation skirt,
 * walkable doorway clearance `2.00m` wide x `2.75m` high (`>= 1.8m`), and warm camp lanterns!
 * Grid: 24 x 32 x 20 at voxelSize = 0.25m (6.0m x 8.0m x 5.0m, originY = -2.50m, ground y = 10).
 */
function sculptSafeHouseBuilding(variant, grid) {
  const p = C11_PALETTES.warm_expedition_camp;
  const gVy = 10; // 10 * 0.25m = 2.50m submerged skirt (y = 0..9 below 0, y = 10 ground plane)

  // Layer 1-2: Stepped anti-floating foundation skirt (-2.50m..0.00m) + cobble apron + moss/stratum trim
  grid.box(1, 0, 1, 22, 6, 18, p.plinthDark, MAT_SOLID);
  grid.box(2, 7, 2, 21, gVy, 17, p.plinthMid, MAT_SOLID);
  grid.box(3, gVy, 3, 20, gVy, 16, p.cobbleA, MAT_SOLID);
  grid.box(2, gVy, 2, 21, gVy, 2, p.plinthLight, MAT_SOLID);
  grid.box(2, gVy, 17, 21, gVy, 17, p.plinthLight, MAT_SOLID);

  const isTent = variant === 'icecavern_stove_felt_tent';
  const primaryWall =
    variant === 'magma_shield_basalt_shelter'
      ? p.plinthLight
      : isTent
      ? p.feltCream
      : variant === 'geode_ward_timber_cabin'
      ? p.timberLight
      : p.wallStone;
  const accentTrim =
    variant === 'biolume_spore_safe_lodge'
      ? p.sporeTeal
      : variant === 'geode_ward_timber_cabin'
      ? p.geodeViolet
      : variant === 'magma_shield_basalt_shelter'
      ? p.bronzeTrim
      : p.mossGreen;

  // Layer 3-5: 4-facade load-bearing shell (x: 3..20, z: 3..15, y: gVy+1..gVy+13) with wainscoting, quoins & belt course
  const wallTop = gVy + 13;
  grid.box(3, gVy + 1, 3, 20, wallTop, 15, primaryWall, MAT_SOLID);
  grid.carve(5, gVy + 1, 5, 18, wallTop, 13);
  // Wainscoting & corner quoins
  grid.box(3, gVy + 1, 3, 20, gVy + 3, 3, p.plinthLight, MAT_SOLID);
  grid.box(3, gVy + 1, 15, 20, gVy + 3, 15, p.plinthLight, MAT_SOLID);
  for (const [qx, qz] of [[3, 3], [20, 3], [3, 15], [20, 15]]) {
    grid.box(qx, gVy + 1, qz, qx, wallTop, qz, p.timberDark, MAT_SOLID);
  }
  // Middle stringcourse belt across all 4 facades
  grid.box(3, gVy + 7, 3, 20, gVy + 7, 3, p.wallSecondary, MAT_SOLID);
  grid.box(3, gVy + 7, 15, 20, gVy + 7, 15, p.wallSecondary, MAT_SOLID);
  grid.box(3, gVy + 7, 3, 3, gVy + 7, 15, p.wallSecondary, MAT_SOLID);
  grid.box(20, gVy + 7, 3, 20, gVy + 7, 15, p.wallSecondary, MAT_SOLID);

  // Layer 6: Walkable 2.00m wide (8 voxels: x = 8..15) x 2.75m high (11 voxels: gVy+1..gVy+11) front portal
  grid.carve(8, gVy + 1, 13, 15, gVy + 11, 16);
  grid.box(7, gVy + 1, 15, 7, gVy + 12, 16, p.timberDark, MAT_SOLID);
  grid.box(16, gVy + 1, 15, 16, gVy + 12, 16, p.timberDark, MAT_SOLID);
  grid.box(7, gVy + 12, 15, 16, gVy + 12, 16, p.bronzeTrim, MAT_SOLID);

  // Layer 7-8: 4-facade glowing windows with shutters + twin warm camp lanterns flanking front portal
  // Front & rear windows
  grid.box(5, gVy + 5, 15, 6, gVy + 8, 15, p.lanternCore, MAT_GLOW);
  grid.box(17, gVy + 5, 15, 18, gVy + 8, 15, p.lanternCore, MAT_GLOW);
  grid.box(10, gVy + 5, 3, 13, gVy + 8, 3, p.lanternWarm, MAT_GLOW);
  // West & east windows + sills
  grid.box(3, gVy + 5, 8, 3, gVy + 8, 10, p.lanternWarm, MAT_GLOW);
  grid.box(20, gVy + 5, 8, 20, gVy + 8, 10, p.lanternWarm, MAT_GLOW);
  grid.box(2, gVy + 4, 8, 2, gVy + 4, 10, p.crateOak, MAT_SOLID);
  grid.box(21, gVy + 4, 8, 21, gVy + 4, 10, p.crateOak, MAT_SOLID);

  // Twin high-contrast warm amber camp lanterns on wrought-iron brackets at front entrance
  grid.set(7, gVy + 10, 17, p.ironDark, MAT_SOLID);
  grid.set(7, gVy + 9, 17, p.lanternWarm, MAT_GLOW);
  grid.set(16, gVy + 10, 17, p.ironDark, MAT_SOLID);
  grid.set(16, gVy + 9, 17, p.lanternWarm, MAT_GLOW);

  // Layer 9: Stepped multi-course roof + ridge cresting + iron/stone stove chimney stack
  for (let s = 0; s <= 4; s += 1) {
    const ry = wallTop + 1 + s;
    const band = s % 2 === 0 ? (isTent ? p.feltCrimson : p.timberDark) : p.ironDark;
    grid.box(2 + s, ry, 2 + s, 21 - s, ry, 16 - s, band, MAT_SOLID);
  }
  grid.box(6, wallTop + 6, 9, 17, wallTop + 6, 9, p.bronzeTrim, MAT_SOLID);
  // Chimney / stove flue anchored from foundation up through roof
  grid.box(4, gVy + 1, 4, 6, wallTop + 8, 6, p.ironDark, MAT_SOLID);
  grid.set(5, wallTop + 8, 5, p.hearthEmber, MAT_GLOW);

  // Layer 10: Stratum-signature facade cluster (moss / biolume spore cap / basalt shield / felt awning / geode crystal) + supply crate
  grid.box(18, gVy + 1, 16, 20, gVy + 3, 17, p.crateOak, MAT_SOLID);
  grid.box(3, gVy + 1, 16, 5, gVy + 2, 17, accentTrim, variant === 'biolume_spore_safe_lodge' ? MAT_GLOW : MAT_SOLID);
  grid.set(4, gVy + 3, 16, p.feltCrimson, MAT_SOLID);
  grid.set(19, gVy + 4, 16, p.cobbleB, MAT_SOLID);
}

/**
 * Builds the lazy 3D micro-voxel visual handle for any of the 32 C11 Deepwell entries.
 * Supports both headless typed-buffer scene graphs and live `ctx.THREE` BufferGeometry meshes,
 * with deterministic 0-leak `ResourceScope` disposal.
 */
export function buildC11DeepwellVisual(spec, ctx = {}) {
  const isBuilding = spec.category === 'building';
  const grid = isBuilding
    ? new MicroVoxelGrid(24, 32, 20, 0.25, -2.5)
    : new MicroVoxelGrid(16, 20, 16, 0.125, 0);

  if (isBuilding) {
    sculptSafeHouseBuilding(spec.sculptVariant, grid);
  } else {
    sculptMechanismOrCampProp(spec.sculptVariant, grid);
  }

  const verify = verifyGroundedSixConnected(grid);
  if (verify.floatingCount !== 0) {
    throw new Error(
      `[pack_c11_deepwell_traps_puzzles_and_camps] Floating voxels detected on ${spec.id}: ${verify.floatingCount}`
    );
  }

  const boxes = extractGreedyBoxes(grid, SHARED_C11_DEEPWELL_MATERIAL_KEYS);
  const quads = extractGreedyQuads(grid, SHARED_C11_DEEPWELL_MATERIAL_KEYS);

  let disposed = false;
  const { THREE, scope } = ctx;

  let object3D;
  const trackedThreeDisposables = [];

  if (THREE) {
    object3D = new THREE.Group();
    object3D.name = spec.id;
    for (let idx = 0; idx < quads.batches.length; idx += 1) {
      const batch = quads.batches[idx];
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(batch.positions, 3));
      geom.setAttribute('normal', new THREE.BufferAttribute(batch.normals, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(batch.colors, 3));
      geom.setIndex(new THREE.BufferAttribute(batch.indices, 1));
      geom.computeBoundingBox();

      const isGlow = batch.materialKey === SHARED_C11_DEEPWELL_MATERIAL_KEYS[1];
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: isGlow ? 0.32 : 0.78,
        metalness: isGlow ? 0.15 : 0.22,
        emissive: new THREE.Color(isGlow ? 0x3d2610 : 0x000000),
        emissiveIntensity: isGlow ? 0.7 : 0.0,
      });

      if (scope && typeof scope.track === 'function') {
        scope.track(geom);
        scope.track(mat);
      } else {
        trackedThreeDisposables.push(geom, mat);
      }

      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${spec.id}_batch_${idx}_${batch.materialKey}`;
      object3D.add(mesh);
    }
  } else {
    object3D = {
      isObject3D: true,
      name: spec.id,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      children: quads.batches.map((batch, idx) => ({
        isObject3D: true,
        isMesh: true,
        name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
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
    };
  }

  object3D.userData = {
    assetId: spec.id,
    category: spec.category,
    mechanismGroup: spec.mechanismGroup,
    i18nKey: `pack.c11.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c11.labyrinth_structures.${spec.id}.lore`,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: verify.solidCount,
    floatingVoxelCount: verify.floatingCount,
    zeroFloatingVoxelsVerified: verify.floatingCount === 0,
    distinctColors: quads.exposedDistinctColors,
    solidDistinctColors: verify.solidDistinctColors,
    computedBounds: verify.computedBounds,
    primitiveCount: boxes.length,
    quadCount: quads.totalQuads,
    vertexCount: quads.totalVertices,
    drawCallCount: quads.drawCallCount,
    steppedMicroVoxelBoxes: boxes,
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const d of trackedThreeDisposables) {
      if (d && typeof d.dispose === 'function') d.dispose();
    }
    trackedThreeDisposables.length = 0;
    if (!THREE && Array.isArray(object3D.children)) {
      for (const child of object3D.children) {
        child.geometry.attributes.position.array = null;
        child.geometry.attributes.normal.array = null;
        child.geometry.attributes.color.array = null;
        child.geometry.index.array = null;
      }
      object3D.children.length = 0;
    }
  }

  if (scope && !THREE) {
    if (typeof scope.trackDisposable === 'function') {
      scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
  }

  return {
    get assetId() {
      return spec.id;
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
