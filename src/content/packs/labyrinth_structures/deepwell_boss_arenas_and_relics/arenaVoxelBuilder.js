/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/arenaVoxelBuilder.js
 * Lazy 10-layer palette micro-voxel sculptor, 6-connected y=0 ground verifier,
 * 3D greedy box reducer, and exposed-face greedy quad mesher for all 20 Deepwell
 * high-stratum (Floors 20-100) interactive boss arena mechanisms, plus stateless
 * data-only visual handle builder for the 20 multi-branch guild commissions.
 */

export const SHARED_DEEPWELL_ARENA_MATERIAL_KEYS = Object.freeze([
  'mat_c8_deepwell_masonry_iron',
  'mat_c8_deepwell_lumen_hazard',
]);

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

const MAT_STONE_METAL = 0;
const MAT_HAZARD_GLOW = 1;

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
  constructor(sx, sy, sz, voxelSize) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.originX = -Math.round(this.sx * this.voxelSize * 0.5 * 10000) / 10000;
    this.originY = 0;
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
    throw new Error('[arenaVoxelBuilder] Arena mechanism sculpt produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[arenaVoxelBuilder] Arena mechanism must rest on y=0, got ${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(
      `[arenaVoxelBuilder] Arena mechanism has ${floatingCount} disconnected floating voxels`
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
 * Stamps a stepped 4-tier foundation plinth with iron cleats and bronze corner studs
 * so every arena mechanism begins with rich architectural relief and guaranteed >= 10
 * distinct surface hex colors across exposed faces.
 */
function stampSteppedPlinthBase(g, x0, z0, x1, z1, p) {
  g.box(x0, 0, z0, x1, 0, z1, p[0], MAT_STONE_METAL);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, p[1], MAT_STONE_METAL);
  g.box(x0, 0, z0, x0 + 1, 1, z0 + 1, p[4], MAT_STONE_METAL);
  g.box(x1 - 1, 0, z0, x1, 1, z0 + 1, p[5], MAT_STONE_METAL);
  g.box(x0, 0, z1 - 1, x0 + 1, 1, z1, p[6], MAT_STONE_METAL);
  g.box(x1 - 1, 0, z1 - 1, x1, 1, z1, p[7], MAT_HAZARD_GLOW);
}

function sculptArenaMechanismGrid(sculptKind, p, vs = 0.2) {
  let g;

  switch (sculptKind) {
    case 'quake_rockfall_pillar': {
      // 1. 裂震落石柱 (14 x 24 x 14, vs = 0.2m -> 2.8m x 4.8m x 2.8m)
      g = new MicroVoxelGrid(14, 24, 14, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 11, p);
      g.box(4, 2, 4, 9, 10, 9, p[2], MAT_STONE_METAL);
      g.box(3, 10, 4, 8, 17, 9, p[3], MAT_STONE_METAL); // sheared fault offset
      g.box(4, 17, 4, 9, 22, 9, p[2], MAT_STONE_METAL);
      g.box(3, 22, 3, 10, 23, 10, p[1], MAT_STONE_METAL);
      // Glowing fault-line fracture veins & iron clamp bands
      g.box(4, 9, 3, 9, 11, 10, p[8], MAT_HAZARD_GLOW);
      g.box(3, 16, 5, 10, 17, 8, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'magma_spillway_trough': {
      // 2. 熔流导火槽 (18 x 12 x 14, vs = 0.2m)
      g = new MicroVoxelGrid(18, 12, 14, vs);
      stampSteppedPlinthBase(g, 1, 2, 16, 11, p);
      g.box(1, 2, 3, 16, 6, 10, p[2], MAT_STONE_METAL);
      g.box(1, 5, 5, 16, 6, 8, p[8], MAT_HAZARD_GLOW); // molten magma channel
      g.box(7, 5, 5, 10, 6, 8, p[9], MAT_HAZARD_GLOW);
      // Heavy iron sluice wheel frame bridging the trough
      g.box(3, 7, 3, 5, 11, 4, p[3], MAT_STONE_METAL);
      g.box(3, 7, 9, 5, 11, 10, p[3], MAT_STONE_METAL);
      g.box(3, 10, 4, 5, 11, 9, p[5], MAT_STONE_METAL);
      break;
    }

    case 'cog_lift_platform': {
      // 3. 齿轮升降板 (16 x 14 x 16, vs = 0.2m)
      g = new MicroVoxelGrid(16, 14, 16, vs);
      stampSteppedPlinthBase(g, 1, 1, 14, 14, p);
      // Four corner rack-gear guide columns + central scissor-jack deck
      g.box(2, 2, 2, 3, 13, 3, p[3], MAT_STONE_METAL);
      g.box(12, 2, 2, 13, 13, 3, p[3], MAT_STONE_METAL);
      g.box(2, 2, 12, 3, 13, 13, p[3], MAT_STONE_METAL);
      g.box(12, 2, 12, 13, 13, 13, p[3], MAT_STONE_METAL);
      g.box(5, 2, 5, 10, 7, 10, p[2], MAT_STONE_METAL);
      g.box(3, 8, 3, 12, 9, 12, p[5], MAT_STONE_METAL);
      g.box(6, 9, 6, 9, 9, 9, p[8], MAT_HAZARD_GLOW);
      g.box(1, 6, 7, 2, 8, 8, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'resonance_amp_cluster': {
      // 4. 共鸣增幅簇 (14 x 20 x 14, vs = 0.2m)
      g = new MicroVoxelGrid(14, 20, 14, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 11, p);
      g.box(3, 2, 3, 10, 5, 10, p[2], MAT_STONE_METAL);
      g.box(5, 5, 5, 8, 19, 8, p[8], MAT_HAZARD_GLOW);
      g.box(3, 5, 4, 4, 14, 6, p[9], MAT_HAZARD_GLOW);
      g.box(9, 5, 7, 10, 15, 9, p[7], MAT_HAZARD_GLOW);
      g.box(4, 5, 9, 6, 12, 10, p[3], MAT_STONE_METAL);
      break;
    }

    case 'frost_jet_valve': {
      // 5. 寒霜喷气阀 (14 x 16 x 14, vs = 0.16m)
      g = new MicroVoxelGrid(14, 16, 14, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 11, p);
      g.box(4, 2, 4, 9, 11, 9, p[2], MAT_STONE_METAL);
      g.box(3, 6, 3, 10, 7, 10, p[3], MAT_STONE_METAL);
      g.box(5, 12, 5, 8, 14, 8, p[8], MAT_HAZARD_GLOW);
      g.box(6, 15, 6, 7, 15, 7, p[9], MAT_HAZARD_GLOW);
      g.box(9, 8, 6, 12, 10, 7, p[5], MAT_STONE_METAL);
      break;
    }

    case 'polarity_flip_stele': {
      // 6. 磁极反转碑 (14 x 22 x 12, vs = 0.18m)
      g = new MicroVoxelGrid(14, 22, 12, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 9, p);
      g.box(4, 2, 4, 9, 18, 7, p[2], MAT_STONE_METAL);
      g.box(3, 8, 5, 3, 16, 6, p[8], MAT_HAZARD_GLOW); // north magnetic pole bar
      g.box(10, 8, 5, 10, 16, 6, p[9], MAT_HAZARD_GLOW); // south magnetic pole bar
      g.box(5, 19, 4, 8, 21, 7, p[3], MAT_STONE_METAL);
      break;
    }

    case 'cable_drawbridge_pier': {
      // 7. 悬索断桥台 (building: doorClearWidthM >= 1.8m, 20 x 18 x 16, vs = 0.25m)
      g = new MicroVoxelGrid(20, 18, 16, vs);
      stampSteppedPlinthBase(g, 1, 1, 18, 14, p);
      // Walkable bridge gatehouse piers (clear doorway x=6..13 -> 8*0.25 = 2.0m clear width!)
      g.box(2, 2, 3, 5, 15, 12, p[2], MAT_STONE_METAL);
      g.box(14, 2, 3, 17, 15, 12, p[2], MAT_STONE_METAL);
      g.box(2, 13, 3, 17, 16, 12, p[3], MAT_STONE_METAL);
      // Winch drums, counterweight chains & release latch beacon
      g.box(3, 16, 5, 5, 17, 10, p[5], MAT_STONE_METAL);
      g.box(14, 16, 5, 16, 17, 10, p[8], MAT_HAZARD_GLOW);
      g.box(8, 16, 7, 11, 17, 8, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'refraction_prism_pylon': {
      // 8. 折光棱镜塔 (14 x 22 x 14, vs = 0.18m)
      g = new MicroVoxelGrid(14, 22, 14, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 11, p);
      g.box(4, 2, 4, 9, 12, 9, p[2], MAT_STONE_METAL);
      g.box(3, 12, 3, 10, 13, 10, p[3], MAT_STONE_METAL);
      g.box(5, 14, 5, 8, 20, 8, p[8], MAT_HAZARD_GLOW);
      g.box(6, 21, 6, 7, 21, 7, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'gravity_anchor_halo': {
      // 9. 重力锚定环 (stepped octagonal gravity collar frame, 16 x 18 x 12, vs = 0.18m)
      g = new MicroVoxelGrid(16, 18, 12, vs);
      stampSteppedPlinthBase(g, 2, 2, 13, 9, p);
      g.box(3, 2, 4, 5, 15, 7, p[2], MAT_STONE_METAL);
      g.box(10, 2, 4, 12, 15, 7, p[2], MAT_STONE_METAL);
      g.box(4, 15, 4, 11, 17, 7, p[3], MAT_STONE_METAL);
      g.box(6, 7, 5, 9, 10, 6, p[8], MAT_HAZARD_GLOW);
      g.box(7, 2, 5, 8, 6, 6, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'miasma_exhaust_sluice': {
      // 10. 毒沼排风闸 (16 x 16 x 12, vs = 0.2m)
      g = new MicroVoxelGrid(16, 16, 12, vs);
      stampSteppedPlinthBase(g, 1, 2, 14, 9, p);
      g.box(2, 2, 3, 4, 14, 8, p[2], MAT_STONE_METAL);
      g.box(11, 2, 3, 13, 14, 8, p[2], MAT_STONE_METAL);
      g.box(2, 13, 3, 13, 15, 8, p[3], MAT_STONE_METAL);
      g.box(5, 4, 5, 10, 6, 6, p[8], MAT_HAZARD_GLOW);
      g.box(5, 9, 5, 10, 11, 6, p[9], MAT_HAZARD_GLOW);
      g.box(7, 2, 5, 8, 13, 6, p[5], MAT_STONE_METAL);
      break;
    }

    case 'pendulum_battering_ram': {
      // 11. 钟摆撞击锤 (18 x 22 x 14, vs = 0.22m)
      g = new MicroVoxelGrid(18, 22, 14, vs);
      stampSteppedPlinthBase(g, 1, 2, 16, 11, p);
      g.box(2, 2, 5, 4, 20, 8, p[2], MAT_STONE_METAL);
      g.box(13, 2, 5, 15, 20, 8, p[2], MAT_STONE_METAL);
      g.box(2, 19, 4, 15, 21, 9, p[3], MAT_STONE_METAL);
      // Suspended pendulum arm & spiked bronze hammerhead
      g.box(8, 10, 6, 9, 19, 7, p[5], MAT_STONE_METAL);
      g.box(6, 6, 3, 11, 10, 10, p[8], MAT_HAZARD_GLOW);
      g.box(7, 7, 2, 10, 9, 11, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'star_ward_plinth': {
      // 12. 星纹封魔阵 (18 x 10 x 18, vs = 0.2m)
      g = new MicroVoxelGrid(18, 10, 18, vs);
      stampSteppedPlinthBase(g, 1, 1, 16, 16, p);
      g.box(3, 2, 3, 14, 3, 14, p[2], MAT_STONE_METAL);
      g.box(6, 4, 6, 11, 4, 11, p[8], MAT_HAZARD_GLOW);
      // Four corner astral ward obelisks
      g.box(3, 4, 3, 4, 9, 4, p[3], MAT_STONE_METAL);
      g.box(13, 4, 3, 14, 9, 4, p[3], MAT_STONE_METAL);
      g.box(3, 4, 13, 4, 9, 14, p[3], MAT_STONE_METAL);
      g.box(13, 4, 13, 14, 9, 14, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'tethered_step_slabs': {
      // 13. 浮空踏脚石 (chain-tethered levitating slabs anchored at y=0, 18 x 16 x 14, vs = 0.2m)
      g = new MicroVoxelGrid(18, 16, 14, vs);
      stampSteppedPlinthBase(g, 1, 2, 16, 11, p);
      // Three taut forged iron anchor chains rising to 3 stepped levitation decks
      g.box(4, 2, 6, 4, 6, 7, p[3], MAT_STONE_METAL);
      g.box(2, 6, 4, 6, 8, 9, p[2], MAT_STONE_METAL);
      g.box(8, 2, 6, 9, 10, 7, p[3], MAT_STONE_METAL);
      g.box(6, 10, 4, 11, 12, 9, p[8], MAT_HAZARD_GLOW);
      g.box(13, 2, 6, 13, 13, 7, p[3], MAT_STONE_METAL);
      g.box(11, 13, 4, 15, 15, 9, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'arc_conductor_pylon': {
      // 14. 雷弧导电极 (14 x 22 x 14, vs = 0.18m)
      g = new MicroVoxelGrid(14, 22, 14, vs);
      stampSteppedPlinthBase(g, 2, 2, 11, 11, p);
      g.box(5, 2, 5, 8, 19, 8, p[2], MAT_STONE_METAL);
      g.box(3, 7, 3, 10, 8, 10, p[3], MAT_STONE_METAL);
      g.box(3, 12, 3, 10, 13, 10, p[8], MAT_HAZARD_GLOW);
      g.box(4, 17, 4, 9, 18, 9, p[9], MAT_HAZARD_GLOW);
      g.box(6, 20, 6, 7, 21, 7, p[8], MAT_HAZARD_GLOW);
      break;
    }

    case 'hydro_floodgate_arch': {
      // 15. 水压泄洪门 (building: doorClearWidthM = 2.0m, 20 x 18 x 14, vs = 0.25m)
      g = new MicroVoxelGrid(20, 18, 14, vs);
      stampSteppedPlinthBase(g, 1, 1, 18, 12, p);
      // Massive twin masonry sluice buttresses (clear doorway x=6..13 -> 8*0.25 = 2.0m, height y=2..12 -> 2.75m!)
      g.box(2, 2, 3, 5, 16, 10, p[2], MAT_STONE_METAL);
      g.box(14, 2, 3, 17, 16, 10, p[2], MAT_STONE_METAL);
      g.box(2, 13, 3, 17, 17, 10, p[3], MAT_STONE_METAL);
      g.box(6, 12, 6, 13, 13, 7, p[8], MAT_HAZARD_GLOW);
      g.box(8, 15, 2, 11, 17, 3, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'updraft_wind_shaft': {
      // 16. 风洞上升井 (16 x 12 x 16, vs = 0.2m)
      g = new MicroVoxelGrid(16, 12, 16, vs);
      stampSteppedPlinthBase(g, 1, 1, 14, 14, p);
      g.box(2, 2, 2, 13, 6, 13, p[2], MAT_STONE_METAL);
      g.box(4, 3, 4, 11, 6, 11, 0);
      // Crossed bronze wind-grate bars & rising teal updraft vane spires
      g.box(3, 5, 7, 12, 6, 8, p[3], MAT_STONE_METAL);
      g.box(7, 5, 3, 8, 6, 12, p[3], MAT_STONE_METAL);
      g.box(7, 7, 7, 8, 11, 8, p[8], MAT_HAZARD_GLOW);
      g.box(4, 6, 4, 5, 9, 5, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'bonespike_corral_palisade': {
      // 17. 骨刺围栏圈 (octagonal bone-tooth palisade barrier, 18 x 14 x 16, vs = 0.2m)
      g = new MicroVoxelGrid(18, 14, 16, vs);
      stampSteppedPlinthBase(g, 1, 2, 16, 13, p);
      g.box(2, 2, 3, 15, 5, 5, p[2], MAT_STONE_METAL);
      g.box(2, 2, 4, 4, 10, 12, p[2], MAT_STONE_METAL);
      g.box(13, 2, 4, 15, 10, 12, p[2], MAT_STONE_METAL);
      // Angled colossal monster rib-bone spikes
      g.box(3, 6, 3, 4, 13, 4, p[8], MAT_HAZARD_GLOW);
      g.box(8, 6, 3, 9, 13, 4, p[9], MAT_HAZARD_GLOW);
      g.box(13, 6, 3, 14, 13, 4, p[8], MAT_HAZARD_GLOW);
      break;
    }

    case 'echo_shock_belfry': {
      // 18. 回音震波钟 (16 x 20 x 14, vs = 0.2m)
      g = new MicroVoxelGrid(16, 20, 14, vs);
      stampSteppedPlinthBase(g, 1, 2, 14, 11, p);
      g.box(2, 2, 5, 4, 18, 8, p[2], MAT_STONE_METAL);
      g.box(11, 2, 5, 13, 18, 8, p[2], MAT_STONE_METAL);
      g.box(2, 17, 4, 13, 19, 9, p[3], MAT_STONE_METAL);
      // Heavy stepped square-profile bronze resonance bell suspended from crossbeam
      g.box(7, 15, 6, 8, 17, 7, p[5], MAT_STONE_METAL);
      g.box(5, 8, 4, 10, 14, 9, p[8], MAT_HAZARD_GLOW);
      g.box(7, 6, 6, 8, 8, 7, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'umbral_shutter_screen': {
      // 19. 暗影遮光屏 (18 x 16 x 10, vs = 0.18m)
      g = new MicroVoxelGrid(18, 16, 10, vs);
      stampSteppedPlinthBase(g, 1, 1, 16, 8, p);
      g.box(2, 2, 4, 6, 14, 5, p[2], MAT_STONE_METAL);
      g.box(7, 2, 3, 10, 15, 5, p[3], MAT_STONE_METAL);
      g.box(11, 2, 4, 15, 14, 5, p[2], MAT_STONE_METAL);
      g.box(8, 6, 2, 9, 12, 6, p[8], MAT_HAZARD_GLOW);
      g.box(3, 8, 3, 5, 11, 6, p[9], MAT_HAZARD_GLOW);
      break;
    }

    case 'centennial_throne_dais':
    default: {
      // 20. 百层王座台 (building: doorClearWidthM = 2.0m, 22 x 20 x 20, vs = 0.25m)
      g = new MicroVoxelGrid(22, 20, 20, vs);
      stampSteppedPlinthBase(g, 1, 1, 20, 18, p);
      // Grand 3-stepped monarch dais + front processional portal colonnade (clear gap x=7..14 -> 8*0.25 = 2.0m!)
      g.box(3, 2, 3, 18, 4, 15, p[2], MAT_STONE_METAL);
      g.box(3, 4, 14, 6, 15, 16, p[3], MAT_STONE_METAL);
      g.box(15, 4, 14, 18, 15, 16, p[3], MAT_STONE_METAL);
      g.box(3, 14, 14, 18, 16, 16, p[2], MAT_STONE_METAL);
      // High-backed cinder-crown monarch throne & flanking brazier pylons
      g.box(8, 5, 4, 13, 10, 8, p[3], MAT_STONE_METAL);
      g.box(8, 10, 4, 13, 19, 5, p[8], MAT_HAZARD_GLOW);
      g.box(4, 5, 5, 5, 11, 6, p[9], MAT_HAZARD_GLOW);
      g.box(16, 5, 5, 17, 11, 6, p[9], MAT_HAZARD_GLOW);
      break;
    }
  }

  return g;
}

export function buildDeepwellArenaMechanismVisual(spec, ctx = {}) {
  const grid = sculptArenaMechanismGrid(
    spec.sculptKind,
    spec.palette10,
    spec.voxelSizeMeters
  );
  const verify = verifyGroundedSixConnected(grid);
  const boxes = extractGreedyBoxes(grid, SHARED_DEEPWELL_ARENA_MATERIAL_KEYS);
  const quads = extractGreedyQuads(grid, SHARED_DEEPWELL_ARENA_MATERIAL_KEYS);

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
      i18nKey: `pack.c8.labyrinth_structures.${spec.id}.name`,
      i18nLoreKey: `pack.c8.labyrinth_structures.${spec.id}.lore`,
      bossArenaMechanismMeta: spec.bossArenaMechanismMeta,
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

export function buildNarrativeCommissionVisualHandle(entry, ctx = {}) {
  let disposed = false;
  const object3D = {
    isObject3D: true,
    name: entry.id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    userData: {
      assetId: entry.id,
      category: 'narrative',
      i18nKey: entry.i18nKey,
      i18nLoreKey: entry.i18nLoreKey,
      commissionTheme: entry.commissionTheme,
      branchCount: entry.branches.length,
      primitiveCount: 0,
      vertexCount: 0,
      drawCallCount: 0,
    },
  };

  function dispose() {
    disposed = true;
  }

  if (ctx && ctx.scope && typeof ctx.scope.onDispose === 'function') {
    ctx.scope.onDispose(dispose);
  }

  return {
    get assetId() {
      return entry.id;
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
