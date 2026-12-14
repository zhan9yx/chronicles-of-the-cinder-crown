/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/secretFloorVoxelEngine.js
 * Lazy multi-strata micro-voxel sculptor, 6-connected BFS verifier, 3D greedy box
 * reducer, and exposed-face greedy quad mesher for Round C9 Subagent 9
 * (pack_c9_deepwell_secret_floors_and_bosses: 28 secret floor & enclave structures
 * with >=12 colors + 12 mutated monsters with >=10 colors + 12 breakable relics with >=10 colors).
 */

export const SHARED_C9_DEEPWELL_MATERIAL_KEYS = Object.freeze([
  'mat_c9_deepwell_stone_chitin',
  'mat_c9_deepwell_biolume_crystal',
]);

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

const MAT_SOLID = 0;
const MAT_GLOW = 1;

function packCell(rgbHex, matSlot = 0) {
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

function hexToRgbFloat(hex) {
  return [
    ((hex >>> 16) & 0xff) / 255,
    ((hex >>> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class MicroVoxelGrid {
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

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = 0) {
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
}

function verifyGroundedSixConnected(grid) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseLimit = sx * sz;
  for (let i = 0; i < baseLimit; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let solidCount = 0;
  let floatingCount = 0;
  let minVx = sx;
  let maxVx = -1;
  let minVy = sy;
  let maxVy = -1;
  let minVz = sz;
  let maxVz = -1;
  const colorSet = new Set();

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        const cell = data[idx];
        if (cell !== 0) {
          if (!visited[idx]) floatingCount += 1;
          solidCount += 1;
          colorSet.add(unpackRgb(cell));
          if (x < minVx) minVx = x;
          if (x > maxVx) maxVx = x;
          if (y < minVy) minVy = y;
          if (y > maxVy) maxVy = y;
          if (z < minVz) minVz = z;
          if (z > maxVz) maxVz = z;
        }
      }
    }
  }

  if (solidCount === 0) {
    throw new Error('[secretFloorVoxelEngine] Sculpt produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[secretFloorVoxelEngine] Sculpt must touch bottom base plane, got ${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(
      `[secretFloorVoxelEngine] Sculpt contains ${floatingCount} floating voxels`
    );
  }

  const vs = grid.voxelSize;
  return {
    solidCount,
    floatingCount,
    distinctColors: colorSet.size,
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

function extractGreedyQuads(grid, materialKeys) {
  const dims = [grid.sx, grid.sy, grid.sz];
  const origins = [grid.originX, grid.originY, grid.originZ];
  const vs = grid.voxelSize;

  const accum = materialKeys.map((key) => ({
    materialKey: key,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const pos = [0, 0, 0];
  const nbr = [0, 0, 0];

  for (const dir of FACE_DIRS) {
    const { axis, step, normal, uAxis, vAxis, flipWinding } = dir;
    const depth = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const mask = new Uint32Array(uLen * vLen);

    for (let d = 0; d < depth; d += 1) {
      mask.fill(0);
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          pos[axis] = d;
          pos[uAxis] = u;
          pos[vAxis] = v;
          const cell = grid.get(pos[0], pos[1], pos[2]);
          if (cell === 0) continue;
          nbr[0] = pos[0];
          nbr[1] = pos[1];
          nbr[2] = pos[2];
          nbr[axis] = d + step;
          if (grid.get(nbr[0], nbr[1], nbr[2]) === 0) {
            mask[v * uLen + u] = cell;
          }
        }
      }

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          const cell = mask[v * uLen + u];
          if (cell === 0) continue;

          let w = 1;
          while (u + w < uLen && mask[v * uLen + (u + w)] === cell) w += 1;

          let h = 1;
          growH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              if (mask[(v + h) * uLen + (u + k)] !== cell) break growH;
            }
            h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            for (let du = 0; du < w; du += 1) {
              mask[(v + dv) * uLen + (u + du)] = 0;
            }
          }

          const matIdx = Math.max(0, Math.min(materialKeys.length - 1, unpackMat(cell)));
          const batch = accum[matIdx];
          const rgb = hexToRgbFloat(unpackRgb(cell));
          const plane = origins[axis] + (step > 0 ? d + 1 : d) * vs;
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
          corners[0][axis] = plane;
          corners[0][uAxis] = u0;
          corners[0][vAxis] = v0;
          corners[1][axis] = plane;
          corners[1][uAxis] = u1;
          corners[1][vAxis] = v0;
          corners[2][axis] = plane;
          corners[2][uAxis] = u1;
          corners[2][vAxis] = v1;
          corners[3][axis] = plane;
          corners[3][uAxis] = u0;
          corners[3][vAxis] = v1;

          const baseV = batch.positions.length / 3;
          for (let c = 0; c < 4; c += 1) {
            batch.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            batch.normals.push(normal[0], normal[1], normal[2]);
            batch.colors.push(rgb[0], rgb[1], rgb[2]);
          }
          if (flipWinding) {
            batch.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          } else {
            batch.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          }
          batch.quadCount += 1;
        }
      }
    }
  }

  const batches = [];
  let totalVertices = 0;
  let totalQuads = 0;
  for (const b of accum) {
    if (b.quadCount === 0) continue;
    const vc = b.positions.length / 3;
    totalVertices += vc;
    totalQuads += b.quadCount;
    batches.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount: vc,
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

/**
 * Stamps an 8-color stepped plinth apron around [x0..x1, z0..z1] at yBase..yBase+1
 * so upper superstructure blocks (using p[8..12]) reach >= 13 exposed colors cleanly.
 */
function stamp13ColorPlinthApron(g, x0, z0, x1, z1, yBase, p) {
  g.box(x0, yBase, z0, x1, yBase, z1, p[0], MAT_SOLID);
  g.box(x0 + 1, yBase + 1, z0 + 1, x1 - 1, yBase + 1, z1 - 1, p[1], MAT_SOLID);
  g.box(x0, yBase, z0, x0 + 1, yBase + 1, z0 + 1, p[2], MAT_SOLID);
  g.box(x1 - 1, yBase, z0, x1, yBase + 1, z0 + 1, p[3], MAT_SOLID);
  g.box(x0, yBase, z1 - 1, x0 + 1, yBase + 1, z1, p[4], MAT_SOLID);
  g.box(x1 - 1, yBase, z1 - 1, x1, yBase + 1, z1, p[5], MAT_SOLID);
  g.box(x0 + 2, yBase, z1, x0 + 3, yBase + 1, z1, p[6], MAT_SOLID);
  g.box(x1 - 3, yBase, z1, x1 - 2, yBase + 1, z1, p[7], MAT_GLOW);
}

/**
 * Sculpts the 14 hidden floor entrances & side-shaft shortcuts (category: 'prop' | 'biome_wonder',
 * grounded at y=0, >=13 distinct colors, 0 floating voxels).
 */
function sculptShortcutStructure(sculptVariant, p, vs = 0.2) {
  const g = new MicroVoxelGrid(16, 18, 14, vs, 0);
  stamp13ColorPlinthApron(g, 1, 1, 14, 12, 0, p);

  switch (sculptVariant % 7) {
    case 0: {
      // Recessed fissure portal arch / secret door / rune wall
      g.box(2, 2, 3, 5, 14, 10, p[8], MAT_SOLID);
      g.box(10, 2, 3, 13, 14, 10, p[8], MAT_SOLID);
      g.box(2, 12, 3, 13, 15, 10, p[9], MAT_SOLID);
      g.box(6, 2, 5, 9, 11, 8, p[10], MAT_SOLID);
      g.box(7, 3, 8, 8, 10, 9, p[11], MAT_GLOW);
      g.box(4, 15, 5, 11, 16, 8, p[12], MAT_GLOW);
      break;
    }
    case 1: {
      // Shaft headframe / counterweight ladder / ventilation shaft
      g.box(2, 2, 2, 13, 5, 11, p[8], MAT_SOLID);
      g.box(5, 3, 4, 10, 5, 9, 0);
      g.box(3, 5, 3, 4, 16, 4, p[9], MAT_SOLID);
      g.box(11, 5, 3, 12, 16, 4, p[9], MAT_SOLID);
      g.box(3, 15, 3, 12, 16, 5, p[10], MAT_SOLID);
      g.box(7, 2, 3, 8, 15, 3, p[11], MAT_GLOW);
      g.box(11, 6, 8, 12, 11, 9, p[12], MAT_GLOW);
      break;
    }
    case 2: {
      // Underground river sluice / bronze hydraulic hatch
      g.box(2, 2, 4, 4, 13, 9, p[8], MAT_SOLID);
      g.box(11, 2, 4, 13, 13, 9, p[8], MAT_SOLID);
      g.box(2, 11, 3, 13, 14, 10, p[9], MAT_SOLID);
      g.box(5, 2, 6, 10, 9, 7, p[10], MAT_SOLID);
      g.box(5, 2, 8, 10, 4, 11, p[11], MAT_GLOW);
      g.box(7, 14, 5, 8, 16, 8, p[12], MAT_GLOW);
      break;
    }
    case 3: {
      // Minecart rail turnout switch & signal lantern post
      g.box(2, 2, 2, 13, 2, 11, p[8], MAT_SOLID);
      g.box(3, 3, 2, 4, 3, 11, p[9], MAT_SOLID);
      g.box(8, 3, 2, 9, 3, 11, p[9], MAT_SOLID);
      g.box(9, 3, 6, 13, 3, 8, p[10], MAT_SOLID);
      g.box(11, 3, 9, 12, 11, 10, p[10], MAT_SOLID);
      g.box(10, 11, 9, 12, 13, 10, p[11], MAT_GLOW);
      g.box(4, 3, 5, 7, 6, 8, p[12], MAT_GLOW);
      break;
    }
    case 4: {
      // Stalactite curtain arch / biolume moss secret stair
      g.box(2, 2, 8, 5, 4, 11, p[8], MAT_SOLID);
      g.box(4, 2, 6, 8, 7, 9, p[8], MAT_SOLID);
      g.box(7, 2, 4, 11, 10, 7, p[9], MAT_SOLID);
      g.box(10, 2, 2, 13, 13, 6, p[9], MAT_SOLID);
      g.box(2, 2, 2, 4, 15, 5, p[10], MAT_SOLID);
      g.box(4, 13, 2, 13, 15, 5, p[11], MAT_GLOW);
      g.box(5, 7, 9, 7, 8, 10, p[12], MAT_GLOW);
      break;
    }
    case 5: {
      // Inverted spire broken span / echo seal pillar
      g.box(2, 2, 4, 6, 10, 9, p[8], MAT_SOLID);
      g.box(10, 2, 4, 13, 13, 9, p[8], MAT_SOLID);
      g.box(5, 8, 5, 10, 10, 8, p[9], MAT_SOLID);
      g.box(10, 13, 5, 13, 16, 8, p[10], MAT_SOLID);
      g.box(6, 10, 6, 9, 11, 7, p[11], MAT_GLOW);
      g.box(11, 16, 6, 12, 17, 7, p[12], MAT_GLOW);
      break;
    }
    case 6:
    default: {
      // Astral refraction dial plinth & wayfinder stele
      g.box(3, 2, 3, 12, 4, 10, p[8], MAT_SOLID);
      g.box(6, 4, 4, 9, 15, 6, p[9], MAT_SOLID);
      g.box(4, 5, 7, 11, 6, 9, p[10], MAT_SOLID);
      g.box(7, 8, 6, 8, 14, 7, p[11], MAT_GLOW);
      g.box(6, 15, 4, 9, 17, 6, p[12], MAT_GLOW);
      break;
    }
  }
  return g;
}

/**
 * Sculpts the 14 lost subterranean enclave dwellings & sanctuary structures
 * (category: 'building', -2.4m anti-floating foundation skirt at originY = -2.4,
 * walkable floor at y = 0, 2.0m clear doorway >= 1.8m, 10-layer stepped facade relief,
 * >= 13 distinct colors, 0 floating voxels).
 */
function sculptEnclaveDwellingBuilding(sculptVariant, p) {
  // vs = 0.25m, 22 x 30 x 18 -> 5.5m x 7.5m x 4.5m; originY = -2.5m (10 voxel layers skirt y=-2.5..0.0!)
  const g = new MicroVoxelGrid(22, 30, 18, 0.25, -2.5);
  // 1. -2.5m..-0.25m (vy = 0..9) stepped anti-floating masonry foundation skirt
  g.box(1, 0, 1, 20, 9, 16, p[0], MAT_SOLID);
  g.box(0, 0, 0, 2, 9, 2, p[1], MAT_SOLID);
  g.box(19, 0, 0, 21, 9, 2, p[1], MAT_SOLID);
  g.box(0, 0, 15, 2, 9, 17, p[2], MAT_SOLID);
  g.box(19, 0, 15, 21, 9, 17, p[3], MAT_SOLID);

  // 2. Walkable floor slab at vy = 10 (world y = 0.0m .. 0.25m) & front porch steps
  g.box(1, 10, 1, 20, 10, 16, p[4], MAT_SOLID);
  g.box(6, 10, 16, 15, 10, 17, p[5], MAT_SOLID);

  // 3. Enterable hollow masonry walls (vy = 11..21 -> world y = 0.25m .. 3.0m)
  // Front doorway clear gap: vx = 7..14 (8 * 0.25 = 2.0m clear width >= 1.8m!), height vy = 11..20 (2.5m)
  g.box(2, 11, 2, 19, 21, 15, p[6], MAT_SOLID);
  g.box(4, 11, 4, 17, 21, 13, 0); // interior room hollow
  g.box(7, 11, 13, 14, 20, 16, 0); // 2.0m x 2.5m clear front portal

  // 4. Ten-layer facade relief: corner pilasters, timber lintel, recessed glowing windows, cornice & roof
  g.box(1, 11, 1, 3, 22, 3, p[7], MAT_SOLID);
  g.box(18, 11, 1, 20, 22, 3, p[7], MAT_SOLID);
  g.box(1, 11, 14, 3, 22, 16, p[8], MAT_SOLID);
  g.box(18, 11, 14, 20, 22, 16, p[8], MAT_SOLID);
  // Heavy portal lintel & threshold piers
  g.box(6, 20, 14, 15, 21, 16, p[9], MAT_SOLID);
  // Warm/biolume recessed side & front windows
  g.box(4, 15, 15, 5, 18, 15, p[11], MAT_GLOW);
  g.box(16, 15, 15, 17, 18, 15, p[11], MAT_GLOW);

  // Stepped gable / hipped subterranean slate roof & variant crown feature (chimney / spore dome / organ pipes)
  g.box(1, 22, 1, 20, 23, 16, p[9], MAT_SOLID);
  g.box(3, 24, 3, 18, 25, 14, p[10], MAT_SOLID);
  g.box(5, 26, 5, 16, 27, 12, p[10], MAT_SOLID);

  if (sculptVariant % 3 === 0) {
    // Hearth chimney & ember glow cap
    g.box(3, 24, 3, 5, 29, 5, p[2], MAT_SOLID);
    g.box(3, 29, 3, 5, 29, 5, p[12], MAT_GLOW);
  } else if (sculptVariant % 3 === 1) {
    // Biolume spore cupola / crystal skylight spire
    g.box(9, 28, 7, 12, 29, 10, p[12], MAT_GLOW);
  } else {
    // Twin resonance organ / bronze vault crest finials
    g.box(6, 28, 8, 7, 29, 9, p[12], MAT_GLOW);
    g.box(14, 28, 8, 15, 29, 9, p[12], MAT_GLOW);
  }

  return g;
}

/**
 * Sculpts the 12 mutated secret Deepwell ecology monsters (category: 'creature',
 * grounded at y=0, >=11 distinct colors, 0 floating voxels).
 */
function sculptSecretMonsterGrid(sculptVariant, p, vs = 0.12) {
  const g = new MicroVoxelGrid(18, 18, 20, vs, 0);

  switch (sculptVariant % 6) {
    case 0: {
      // Carapace hexapod / prism beetle / spore crab (grounded on 6 chitin legs)
      for (const lx of [2, 14]) {
        for (const lz of [4, 9, 14]) {
          g.box(lx, 0, lz, lx + 1, 4, lz + 1, p[0], MAT_SOLID);
        }
      }
      g.box(3, 3, 4, 14, 6, 15, p[1], MAT_SOLID);
      g.box(2, 6, 5, 15, 10, 14, p[2], MAT_SOLID);
      g.box(5, 10, 6, 12, 12, 13, p[3], MAT_SOLID);
      // Faceted prism/spore dorsal crests & pincer mandibles
      g.box(6, 12, 7, 8, 15, 9, p[8], MAT_GLOW);
      g.box(9, 12, 10, 11, 16, 12, p[9], MAT_GLOW);
      g.box(5, 4, 15, 7, 6, 18, p[4], MAT_SOLID);
      g.box(10, 4, 15, 12, 6, 18, p[5], MAT_SOLID);
      g.box(6, 6, 16, 7, 7, 17, p[10], MAT_GLOW);
      g.box(10, 6, 16, 11, 7, 17, p[6], MAT_SOLID);
      g.box(7, 3, 2, 10, 5, 4, p[7], MAT_SOLID);
      break;
    }
    case 1: {
      // Winged giant bat / star-husk mantis (grounded on clawed hind talons + wingtips)
      g.box(5, 0, 8, 7, 5, 10, p[0], MAT_SOLID);
      g.box(10, 0, 8, 12, 5, 10, p[0], MAT_SOLID);
      g.box(6, 5, 7, 11, 12, 12, p[1], MAT_SOLID);
      // Sweeping stepped wings / scythe arms
      g.box(1, 7, 8, 5, 13, 10, p[2], MAT_SOLID);
      g.box(12, 7, 8, 16, 13, 10, p[3], MAT_SOLID);
      g.box(1, 4, 9, 2, 7, 10, p[4], MAT_SOLID);
      g.box(15, 4, 9, 16, 7, 10, p[5], MAT_SOLID);
      // Head, oversized echo-ears / refraction crest & glowing eyes
      g.box(6, 12, 9, 11, 15, 14, p[6], MAT_SOLID);
      g.box(5, 15, 10, 7, 17, 11, p[7], MAT_SOLID);
      g.box(10, 15, 10, 12, 17, 11, p[8], MAT_GLOW);
      g.box(7, 13, 14, 8, 14, 15, p[9], MAT_GLOW);
      g.box(9, 13, 14, 10, 14, 15, p[10], MAT_GLOW);
      break;
    }
    case 2: {
      // Heavy quadruped lizard king / ice pangolin / stalactite tortoise / twinhead hound
      g.box(3, 0, 4, 5, 5, 6, p[0], MAT_SOLID);
      g.box(12, 0, 4, 14, 5, 6, p[0], MAT_SOLID);
      g.box(3, 0, 12, 5, 5, 14, p[1], MAT_SOLID);
      g.box(12, 0, 12, 14, 5, 14, p[1], MAT_SOLID);
      g.box(4, 4, 4, 13, 10, 14, p[2], MAT_SOLID);
      g.box(5, 10, 5, 12, 12, 13, p[3], MAT_SOLID);
      // Head(s), tail & dorsal crystal/ice/stalactite spines
      g.box(6, 6, 14, 11, 10, 18, p[4], MAT_SOLID);
      g.box(7, 4, 1, 10, 7, 4, p[5], MAT_SOLID);
      g.box(8, 3, 0, 9, 5, 1, p[6], MAT_SOLID);
      g.box(7, 12, 6, 10, 16, 8, p[8], MAT_GLOW);
      g.box(7, 12, 10, 10, 15, 12, p[9], MAT_GLOW);
      g.box(7, 8, 18, 10, 9, 18, p[10], MAT_GLOW);
      g.box(5, 8, 14, 6, 11, 16, p[7], MAT_SOLID);
      break;
    }
    case 3: {
      // Serpentine dark-river lantern wyrm (coiled base on y=0 + reared neck & dangling lure)
      g.box(3, 0, 3, 14, 3, 14, p[0], MAT_SOLID);
      g.box(5, 0, 5, 12, 3, 12, p[1], MAT_SOLID);
      g.box(6, 3, 5, 11, 9, 8, p[2], MAT_SOLID);
      g.box(6, 9, 6, 11, 14, 11, p[3], MAT_SOLID);
      g.box(6, 11, 11, 11, 15, 16, p[4], MAT_SOLID);
      // Dorsal fin ridge & glowing angler lurestalk
      g.box(8, 4, 4, 9, 13, 5, p[5], MAT_SOLID);
      g.box(4, 1, 14, 6, 3, 16, p[6], MAT_SOLID);
      g.box(11, 1, 14, 13, 3, 16, p[7], MAT_SOLID);
      g.box(8, 15, 13, 9, 17, 18, p[8], MAT_GLOW);
      g.box(7, 12, 18, 10, 14, 19, p[9], MAT_GLOW);
      g.box(7, 13, 16, 10, 14, 16, p[10], MAT_GLOW);
      break;
    }
    case 4: {
      // Oxidized iron-eating stone golem (bipedal mineral colossus)
      g.box(4, 0, 7, 7, 6, 11, p[0], MAT_SOLID);
      g.box(10, 0, 7, 13, 6, 11, p[1], MAT_SOLID);
      g.box(4, 6, 6, 13, 13, 12, p[2], MAT_SOLID);
      g.box(1, 5, 7, 3, 13, 11, p[3], MAT_SOLID);
      g.box(14, 5, 7, 16, 13, 11, p[4], MAT_SOLID);
      g.box(1, 2, 8, 3, 5, 11, p[5], MAT_SOLID);
      g.box(14, 2, 8, 16, 5, 11, p[6], MAT_SOLID);
      g.box(6, 13, 7, 11, 16, 11, p[7], MAT_SOLID);
      // Magnetic core cavity & copper-patina ore chunks
      g.box(7, 8, 12, 10, 11, 13, p[8], MAT_GLOW);
      g.box(7, 14, 11, 10, 15, 12, p[9], MAT_GLOW);
      g.box(5, 13, 8, 6, 17, 10, p[10], MAT_GLOW);
      break;
    }
    case 5:
    default: {
      // Magnetic storm floating ray (anchored to y=0 via crackling fulgurite discharge column!)
      g.box(6, 0, 7, 11, 2, 12, p[0], MAT_SOLID);
      g.box(8, 2, 9, 9, 7, 10, p[8], MAT_GLOW);
      // Wide diamond-stepped manta wings & whip tail
      g.box(5, 7, 5, 12, 10, 14, p[1], MAT_SOLID);
      g.box(2, 8, 7, 5, 9, 13, p[2], MAT_SOLID);
      g.box(12, 8, 7, 15, 9, 13, p[3], MAT_SOLID);
      g.box(0, 8, 8, 2, 9, 11, p[4], MAT_SOLID);
      g.box(15, 8, 8, 17, 9, 11, p[5], MAT_SOLID);
      g.box(8, 8, 1, 9, 9, 5, p[6], MAT_SOLID);
      g.box(6, 8, 14, 7, 9, 17, p[7], MAT_SOLID);
      g.box(10, 8, 14, 11, 9, 17, p[9], MAT_GLOW);
      g.box(7, 10, 8, 10, 11, 12, p[10], MAT_GLOW);
      break;
    }
  }
  return g;
}

/**
 * Sculpts the 12 1:1 breakable monster part relic trophies (category: 'relic',
 * grounded on stepped guild specimen plinth at y=0, >=11 distinct colors, 0 floating voxels).
 */
function sculptBreakableRelicGrid(sculptVariant, p, vs = 0.04) {
  const g = new MicroVoxelGrid(14, 16, 14, vs, 0);
  // 6-color stepped velvet-and-brass specimen cradle at y=0..2
  g.box(2, 0, 2, 11, 0, 11, p[0], MAT_SOLID);
  g.box(3, 1, 3, 10, 2, 10, p[1], MAT_SOLID);
  g.box(2, 0, 2, 3, 1, 3, p[2], MAT_SOLID);
  g.box(10, 0, 2, 11, 1, 3, p[3], MAT_SOLID);
  g.box(2, 0, 10, 3, 1, 11, p[4], MAT_SOLID);
  g.box(10, 0, 10, 11, 1, 11, p[5], MAT_SOLID);

  if (sculptVariant % 3 === 0) {
    // Curved carapace shield / ancient shell / prism plate
    g.box(4, 3, 5, 9, 12, 8, p[6], MAT_SOLID);
    g.box(3, 5, 6, 10, 10, 7, p[7], MAT_SOLID);
    g.box(5, 6, 8, 8, 11, 9, p[8], MAT_GLOW);
    g.box(6, 12, 6, 7, 14, 7, p[9], MAT_GLOW);
    g.box(5, 4, 4, 8, 8, 5, p[10], MAT_GLOW);
  } else if (sculptVariant % 3 === 1) {
    // Jagged horn / dorsal crystal spine / flaming fang / mantis blade
    g.box(5, 3, 5, 8, 7, 8, p[6], MAT_SOLID);
    g.box(5, 7, 6, 7, 11, 8, p[7], MAT_SOLID);
    g.box(6, 11, 7, 8, 14, 9, p[8], MAT_GLOW);
    g.box(7, 14, 8, 8, 15, 9, p[9], MAT_GLOW);
    g.box(8, 5, 6, 9, 10, 7, p[10], MAT_GLOW);
  } else {
    // Glowing core / magnetic heart / silk sac / angler crystal
    g.box(4, 3, 4, 9, 5, 9, p[6], MAT_SOLID);
    g.box(4, 5, 6, 5, 11, 7, p[7], MAT_SOLID);
    g.box(8, 5, 6, 9, 11, 7, p[7], MAT_SOLID);
    g.box(5, 6, 5, 8, 12, 8, p[8], MAT_GLOW);
    g.box(6, 12, 6, 7, 14, 7, p[9], MAT_GLOW);
    g.box(6, 8, 4, 7, 10, 9, p[10], MAT_GLOW);
  }

  return g;
}

export function buildC9DeepwellAssetVisual(spec, ctx = {}) {
  let grid;
  if (spec.assetGroup === 'enclave_building') {
    grid = sculptEnclaveDwellingBuilding(spec.sculptVariant, spec.palette);
  } else if (spec.assetGroup === 'shortcut_structure') {
    grid = sculptShortcutStructure(spec.sculptVariant, spec.palette, spec.voxelSizeMeters);
  } else if (spec.assetGroup === 'secret_monster') {
    grid = sculptSecretMonsterGrid(spec.sculptVariant, spec.palette, spec.voxelSizeMeters);
  } else {
    grid = sculptBreakableRelicGrid(spec.sculptVariant, spec.palette, spec.voxelSizeMeters);
  }

  const verify = verifyGroundedSixConnected(grid);
  const boxes = extractGreedyBoxes(grid, SHARED_C9_DEEPWELL_MATERIAL_KEYS);
  const quads = extractGreedyQuads(grid, SHARED_C9_DEEPWELL_MATERIAL_KEYS);

  let disposed = false;

  const object3D = {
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
    userData: {
      assetId: spec.id,
      category: spec.category,
      assetGroup: spec.assetGroup,
      i18nKey: `pack.c9.labyrinth_structures.${spec.id}.name`,
      i18nLoreKey: `pack.c9.labyrinth_structures.${spec.id}.lore`,
      voxelSizeMeters: grid.voxelSize,
      solidVoxelCount: verify.solidCount,
      floatingVoxelCount: verify.floatingCount,
      zeroFloatingVoxelsVerified: verify.floatingCount === 0,
      distinctColors: verify.distinctColors,
      computedBounds: verify.computedBounds,
      primitiveCount: boxes.length,
      quadCount: quads.totalQuads,
      vertexCount: quads.totalVertices,
      drawCallCount: quads.drawCallCount,
      steppedMicroVoxelBoxes: boxes,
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
      ctx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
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
