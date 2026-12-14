/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/monsterVoxelMesher.js
 * Lazy micro-voxel sculptor, 6-connected y=0 ground verifier, 3D greedy box reducer,
 * and exposed-face greedy quad mesher for all 32 monster-forged weapons and armors
 * of pack_c6_mh_monster_forged_gear.
 */

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

const MAT_CARAPACE_BASE = 0; // monster bone, scale, carapace, hide wrap, forged iron frame
const MAT_ELEMENT_CORE = 1;  // crystal core, quenched edge bevel, frost/flame/thunder/venom glow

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

  set(x, y, z, rgbHex, matSlot = 0) {
    if (!this.inBounds(x, y, z)) return;
    const idx = y * this.strideY + z * this.strideZ + x;
    this.data[idx] = rgbHex ? packCell(rgbHex, matSlot) : 0;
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

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        if (data[idx] !== 0) {
          if (!visited[idx]) {
            floatingCount += 1;
          }
          solidCount += 1;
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
    throw new Error('[monsterVoxelMesher] Sculpt produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[monsterVoxelMesher] Sculpt must rest on y=0, got minVy=${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(`[monsterVoxelMesher] Sculpt has ${floatingCount} floating voxels`);
  }

  const vs = grid.voxelSize;
  return {
    solidCount,
    floatingCount,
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

function analyzeMonsterGearAnatomy(grid) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const colorSet = new Set();
  const xSpans = new Set();
  const zSpans = new Set();
  let maxSpanZ = 0;
  let bucket0Count = 0;
  let bucket1Count = 0;

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    let sMinX = sx;
    let sMaxX = -1;
    let sMinZ = sz;
    let sMaxZ = -1;
    let count = 0;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const cell = data[zOff + x];
        if (cell === 0) continue;
        count += 1;
        if (x < sMinX) sMinX = x;
        if (x > sMaxX) sMaxX = x;
        if (z < sMinZ) sMinZ = z;
        if (z > sMaxZ) sMaxZ = z;
        colorSet.add(unpackRgb(cell));
        if (unpackMat(cell) === MAT_ELEMENT_CORE) {
          bucket1Count += 1;
        } else {
          bucket0Count += 1;
        }
      }
    }
    if (count > 0) {
      const spX = sMaxX - sMinX + 1;
      const spZ = sMaxZ - sMinZ + 1;
      xSpans.add(spX);
      zSpans.add(spZ);
      if (spZ > maxSpanZ) maxSpanZ = spZ;
    }
  }

  return Object.freeze({
    distinctColorCount: colorSet.size,
    bucket0Count,
    bucket1Count,
    maxSpanZ,
    distinctXSpans: xSpans.size,
    distinctZSpans: zSpans.size,
    hasThreeDimensionalRelief: maxSpanZ >= 3 && zSpans.size >= 2 && xSpans.size >= 2,
  });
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

function paintMonsterGripWrap(g, x0, x1, y0, y1, z0, z1, pal) {
  g.box(x0, y0, z0, x1, y1, z1, pal.hide, MAT_CARAPACE_BASE);
  const mid1 = y0 + Math.max(1, ((y1 - y0) / 3) | 0);
  const mid2 = y0 + Math.max(2, (((y1 - y0) * 2) / 3) | 0);
  g.box(x0, mid1, z0, x1, mid1, z1, pal.hideDark, MAT_CARAPACE_BASE);
  if (mid2 > mid1 && mid2 < y1) {
    g.box(x0, mid2, z0, x1, mid2, z1, pal.hideDark, MAT_CARAPACE_BASE);
  }
}

/**
 * Sculpts any of the 24 monster-forged weapons (across 8 archetypes with distinct
 * monster anatomy modifiers) or 8 monster-forged armor pieces.
 */
function sculptMonsterGearGrid(sculptKind, pal) {
  let g;

  switch (sculptKind) {
    /* ========================================================================
     * 1. WARHAMMERS (3: cragback_lizard, obsidian_boar, whitefur_snow_ape)
     * ====================================================================== */
    case 'mhg_warhammer_cragback':
    case 'mhg_warhammer_obsidian':
    case 'mhg_warhammer_snowape': {
      g = new MicroVoxelGrid(19, 44, 11, 0.02);
      const mx = 9;
      const mz = 5;
      // Faceted monster-bone counterweight pommel & heavy spine shaft
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 1, 3, mz, mx + 1, 31, mz, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx, 3, mz - 1, mx, 31, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, mx - 1, mx + 1, 6, 15, mz - 1, mz + 1, pal);
      g.box(mx - 2, 27, mz - 2, mx + 2, 30, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      // Core monster-skull / carapace striking block
      g.box(mx - 4, 31, mz - 3, mx + 5, 39, mz + 3, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx + 6, 32, mz - 2, mx + 7, 38, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 2, 34, mz - 4, mx + 3, 37, mz + 4, pal.core, MAT_ELEMENT_CORE);
      if (sculptKind === 'mhg_warhammer_cragback') {
        // Cragback Lizard: stepped dorsal rock scutes crowning top & rear tail-club spike
        g.box(mx - 3, 40, mz - 1, mx - 1, 42, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx + 1, 40, mz - 1, mx + 3, 43, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 7, 34, mz - 1, mx - 5, 37, mz + 1, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx + 7, 34, mz - 1, mx + 8, 36, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_warhammer_obsidian') {
        // Obsidian Boar: twin curved black-glass tusks sweeping forward & upward
        g.box(mx + 6, 33, mz - 3, mx + 8, 41, mz - 2, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx + 6, 33, mz + 2, mx + 8, 41, mz + 3, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 7, 33, mz - 2, mx - 5, 38, mz + 2, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 1, 40, mz - 1, mx + 2, 42, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      } else {
        // Whitefur Snow-Ape: white-fur collar tuft & massive condyle bone knuckles
        g.box(mx - 3, 28, mz - 3, mx + 3, 30, mz + 3, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx + 6, 31, mz - 3, mx + 8, 39, mz + 3, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 7, 33, mz - 2, mx - 5, 37, mz + 2, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 1, 40, mz - 2, mx + 1, 42, mz + 2, pal.metal, MAT_CARAPACE_BASE);
      }
      break;
    }

    /* ========================================================================
     * 2. GREATSWORDS (4: frosthorn, thunder_mane, redhorn_aurochs, greywing_stonebeast)
     * ====================================================================== */
    case 'mhg_greatsword_frosthorn':
    case 'mhg_greatsword_thundermane':
    case 'mhg_greatsword_redhorn':
    case 'mhg_greatsword_stonewing': {
      g = new MicroVoxelGrid(19, 56, 9, 0.025);
      const mx = 9;
      const mz = 4;
      // Claw/skull counterweight pommel & two-handed monster-hide grip
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, mx - 1, mx + 1, 3, 12, mz - 1, mz + 1, pal);
      // Heavy 3D monster-skull central guard boss
      g.box(mx - 2, 13, mz - 2, mx + 2, 16, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx, 14, mz - 3, mx, 15, mz + 3, pal.core, MAT_ELEMENT_CORE);
      // Broad monster-forged blade: 3-voxel dorsal spine + elemental core fuller + quenched bevel
      g.box(mx - 1, 17, mz - 1, mx, 48, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx + 1, 17, mz, mx + 3, 49, mz, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx + 1, 20, mz, mx + 1, 44, mz, pal.core, MAT_ELEMENT_CORE);
      g.box(mx + 4, 18, mz, mx + 4, 47, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(mx, 49, mz, mx + 3, 52, mz, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx + 1, 53, mz, mx + 2, 55, mz, pal.edgeGlow, MAT_ELEMENT_CORE);

      if (sculptKind === 'mhg_greatsword_frosthorn') {
        // Forked ice-antler crossguard branches & frost-tine back barbs
        g.box(mx - 7, 14, mz - 1, mx + 7, 15, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 7, 16, mz, mx - 6, 20, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx + 6, 16, mz, mx + 7, 20, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 3, 28, mz, mx - 2, 31, mz, pal.bone, MAT_CARAPACE_BASE);
      } else if (sculptKind === 'mhg_greatsword_thundermane') {
        // Golden lion-mane jagged fang spine serrations
        g.box(mx - 5, 13, mz - 1, mx + 5, 15, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 3, 21, mz - 1, mx - 2, 25, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 3, 29, mz - 1, mx - 2, 33, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 3, 37, mz - 1, mx - 2, 41, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_greatsword_redhorn') {
        // Sweeping twin crimson aurochs horns crossguard
        g.box(mx - 7, 13, mz - 1, mx + 7, 15, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx - 8, 15, mz - 1, mx - 7, 21, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx + 7, 15, mz - 1, mx + 8, 21, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
      } else {
        // Petrified stone-wing stepped pinion feather slabs
        g.box(mx - 5, 14, mz - 1, mx + 5, 16, mz + 1, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 4, 22, mz - 1, mx - 2, 44, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
      }
      break;
    }

    /* ========================================================================
     * 3. KATANAS (3: redscale_wyvern, venomcrest_salamander, jadescale_waterbeast)
     * ====================================================================== */
    case 'mhg_katana_redscale':
    case 'mhg_katana_venomcrest':
    case 'mhg_katana_jadescale': {
      g = new MicroVoxelGrid(15, 56, 7, 0.02);
      const mx = 7;
      const mz = 3;
      // Bone kashira pommel & ray-skin diamond-wrapped tsuka hilt
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, mx - 1, mx + 1, 2, 12, mz - 1, mz + 1, pal);
      // Sculpted 3D monster-scale tsuba handguard
      g.box(mx - 3, 13, mz - 2, mx + 3, 14, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 1, 13, mz - 3, mx + 1, 14, mz + 3, pal.core, MAT_ELEMENT_CORE);
      // Curved tachi blade: overlapping scale mune-spine (-X) + honed ha-edge (+X)
      g.box(mx - 1, 15, mz - 1, mx, 34, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx + 1, 15, mz, mx + 1, 34, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(mx - 2, 35, mz - 1, mx - 1, 47, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx, 35, mz, mx, 48, mz, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx + 1, 35, mz, mx + 1, 46, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(mx - 3, 48, mz, mx - 1, 52, mz, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx - 2, 53, mz, mx - 1, 55, mz, pal.edgeGlow, MAT_ELEMENT_CORE);

      if (sculptKind === 'mhg_katana_redscale') {
        // Wyvern dorsal scale teeth stepping up the spine
        g.box(mx - 2, 18, mz, mx - 2, 23, mz, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 2, 27, mz, mx - 2, 32, mz, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx, 17, mz, mx, 33, mz, pal.core, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_katana_venomcrest') {
        // Flared salamander toxic fin-crest near habaki collar
        g.box(mx - 4, 15, mz, mx - 2, 24, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(mx, 17, mz, mx, 33, mz, pal.carapaceDark, MAT_CARAPACE_BASE);
      } else {
        // Sweeping waterbeast jade fin-ribbons along spine
        g.box(mx - 3, 22, mz - 1, mx - 2, 33, mz + 1, pal.core, MAT_ELEMENT_CORE);
        g.box(mx, 17, mz, mx, 33, mz, pal.bone, MAT_CARAPACE_BASE);
      }
      break;
    }

    /* ========================================================================
     * 4. GREATSHIELDS (3: mire_king_crab, mossback_bear, ironscale_pangolin)
     * ====================================================================== */
    case 'mhg_shield_mirecrab':
    case 'mhg_shield_mossbear':
    case 'mhg_shield_ironpangolin': {
      g = new MicroVoxelGrid(25, 42, 11, 0.025);
      const mx = 12;
      const mz = 5;
      // Grounded bone/claw planting spikes at y=0
      g.box(mx - 7, 0, mz, mx + 7, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      // Heavy wood-and-hide inner backing + rear forearm straps (-Z)
      g.box(mx - 7, 2, mz, mx + 7, 38, mz, pal.hideDark, MAT_CARAPACE_BASE);
      g.box(mx - 4, 16, mz - 3, mx - 3, 25, mz - 1, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx + 3, 16, mz - 3, mx + 4, 25, mz - 1, pal.metal, MAT_CARAPACE_BASE);
      // Outer monster carapace armor wall (+Z) & side return wings
      g.box(mx - 7, 2, mz + 1, mx + 7, 39, mz + 2, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 10, 5, mz - 1, mx - 7, 36, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx + 7, 5, mz - 1, mx + 10, 36, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);

      if (sculptKind === 'mhg_shield_mirecrab') {
        // Asymmetrical giant crab pincer crusher-jaw silhouette & ivory claw teeth
        g.box(mx - 6, 39, mz + 1, mx - 1, 41, mz + 2, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx + 2, 39, mz + 1, mx + 7, 41, mz + 2, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx + 11, 10, mz, mx + 11, 30, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 2, 18, mz + 3, mx + 2, 24, mz + 4, pal.core, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_shield_mossbear') {
        // Boulder-bear mossy brow crown & raised iron-claw central boss
        g.box(mx - 8, 36, mz + 1, mx + 8, 41, mz + 3, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 3, 16, mz + 3, mx + 3, 26, mz + 4, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 1, 14, mz + 4, mx + 1, 28, mz + 4, pal.bone, MAT_CARAPACE_BASE);
      } else {
        // Tiered overlapping pangolin iron-scales & deflection keel spine
        g.box(mx - 5, 39, mz + 1, mx + 5, 41, mz + 2, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 6, 10, mz + 3, mx + 6, 14, mz + 3, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 6, 20, mz + 3, mx + 6, 24, mz + 3, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 6, 30, mz + 3, mx + 6, 34, mz + 3, pal.metal, MAT_CARAPACE_BASE);
        g.box(mx - 1, 8, mz + 4, mx + 1, 36, mz + 4, pal.edgeGlow, MAT_ELEMENT_CORE);
      }
      break;
    }

    /* ========================================================================
     * 5. LANCES (3: prism_beetle, thorn_sand_scorpion, goldhorn_sandwyrm)
     * ====================================================================== */
    case 'mhg_lance_prismbeetle':
    case 'mhg_lance_scorpion':
    case 'mhg_lance_goldwyrm': {
      g = new MicroVoxelGrid(15, 58, 13, 0.025);
      const mx = 7;
      const mz = 6;
      // Heavy counterweight butt-spike & two-hand rear shaft
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.metal, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, mx - 1, mx + 1, 4, 15, mz - 1, mz + 1, pal);
      // Wide 3D jousting vamplate hand-guard shield
      g.box(mx - 4, 16, mz - 4, mx + 4, 18, mz + 4, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 5, 18, mz - 5, mx + 5, 21, mz + 5, pal.carapace, MAT_CARAPACE_BASE);
      // Tapered heavy monster-horn lance spire
      g.box(mx - 2, 22, mz - 2, mx + 2, 34, mz + 2, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 1, 35, mz - 1, mx + 1, 49, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx, 50, mz, mx, 57, mz, pal.edgeGlow, MAT_ELEMENT_CORE);

      if (sculptKind === 'mhg_lance_prismbeetle') {
        // Faceted iridescent prism ribs running up the horn
        g.box(mx - 3, 23, mz, mx + 3, 42, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(mx, 23, mz - 3, mx, 42, mz + 3, pal.edgeGlow, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_lance_scorpion') {
        // Segmented chitin nodes & hooked venom stinger barb near tip
        g.box(mx - 3, 27, mz - 2, mx + 3, 28, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx - 3, 33, mz - 2, mx + 3, 34, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx + 2, 46, mz, mx + 4, 52, mz, pal.core, MAT_ELEMENT_CORE);
      } else {
        // Helical golden drill-horn flights spiraling up the spire
        g.box(mx - 3, 24, mz - 1, mx + 3, 27, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 1, 30, mz - 3, mx + 1, 33, mz + 3, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 2, 38, mz - 1, mx + 2, 41, mz + 1, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 1, 44, mz - 2, mx + 1, 47, mz + 2, pal.edgeGlow, MAT_ELEMENT_CORE);
      }
      break;
    }

    /* ========================================================================
     * 6. TWIN BLADES (2: shadow_strigibear, mist_scythe_mantis)
     * ====================================================================== */
    case 'mhg_twin_strigibear':
    case 'mhg_twin_mantis': {
      g = new MicroVoxelGrid(21, 38, 9, 0.02);
      const mz = 4;
      // Left blade (x=3..8) & Right blade (x=12..17) grounded on y=0 + crossed leather frog tie
      g.box(4, 0, mz - 1, 6, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(14, 0, mz - 1, 16, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(6, 0, mz, 14, 1, mz, pal.hideDark, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, 4, 6, 3, 9, mz - 1, mz + 1, pal);
      paintMonsterGripWrap(g, 14, 16, 3, 9, mz - 1, mz + 1, pal);
      // Knuckle-claw guards
      g.box(2, 10, mz - 2, 8, 12, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(12, 10, mz - 2, 18, 12, mz + 2, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(2, 3, mz, 2, 10, mz, pal.carapace, MAT_CARAPACE_BASE);
      g.box(18, 3, mz, 18, 10, mz, pal.carapace, MAT_CARAPACE_BASE);

      if (sculptKind === 'mhg_twin_strigibear') {
        // Hooked bone-talon twin daggers curving inward
        g.box(4, 13, mz - 1, 6, 28, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(14, 13, mz - 1, 16, 28, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(7, 15, mz, 7, 30, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(13, 15, mz, 13, 30, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(6, 29, mz, 9, 35, mz, pal.bone, MAT_CARAPACE_BASE);
        g.box(11, 29, mz, 14, 35, mz, pal.bone, MAT_CARAPACE_BASE);
        g.box(8, 35, mz, 9, 37, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(11, 35, mz, 12, 37, mz, pal.core, MAT_ELEMENT_CORE);
      } else {
        // Serrated mantis-foreleg twin scythes with sweeping upper hooks
        g.box(3, 13, mz - 1, 5, 31, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(15, 13, mz - 1, 17, 31, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(6, 14, mz, 7, 29, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(13, 14, mz, 14, 29, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(5, 31, mz, 9, 36, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(11, 31, mz, 15, 36, mz, pal.core, MAT_ELEMENT_CORE);
      }
      break;
    }

    /* ========================================================================
     * 7. ARCANE STAVES (3: magmacore_tortoise, abyss_lantern_shark, gloomglow_medusa)
     * ====================================================================== */
    case 'mhg_staff_magmacore':
    case 'mhg_staff_lanternshark':
    case 'mhg_staff_gloommedusa': {
      g = new MicroVoxelGrid(17, 54, 13, 0.025);
      const mx = 8;
      const mz = 6;
      // Grounded bone/slag ferrule & ribbed monster-spine staff shaft
      g.box(mx - 1, 0, mz - 1, mx + 1, 3, mz + 1, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx - 1, 4, mz, mx + 1, 37, mz, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx, 4, mz - 1, mx, 37, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      paintMonsterGripWrap(g, mx - 1, mx + 1, 14, 24, mz - 1, mz + 1, pal);
      g.box(mx - 2, 36, mz - 2, mx + 2, 38, mz + 2, pal.carapace, MAT_CARAPACE_BASE);

      if (sculptKind === 'mhg_staff_magmacore') {
        // Four heavy basalt tortoise-claw prongs locking an incandescent magma crystal
        g.box(mx - 4, 38, mz - 1, mx - 3, 50, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx + 3, 38, mz - 1, mx + 4, 50, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx - 1, 38, mz - 4, mx + 1, 50, mz - 3, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx - 1, 38, mz + 3, mx + 1, 50, mz + 4, pal.carapaceDark, MAT_CARAPACE_BASE);
        g.box(mx - 2, 41, mz - 2, mx + 2, 49, mz + 2, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 1, 49, mz - 1, mx + 1, 53, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_staff_lanternshark') {
        // Curved shark-jawbone & dorsal-fin arch suspending abyssal lantern crystal
        g.box(mx - 4, 38, mz - 1, mx - 2, 51, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 3, 50, mz - 1, mx + 4, 52, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx + 3, 45, mz - 1, mx + 4, 50, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx + 1, 41, mz - 2, mx + 5, 45, mz + 2, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 1, 39, mz - 2, mx + 1, 43, mz + 2, pal.core, MAT_ELEMENT_CORE);
      } else {
        // Translucent medusa bell-hood canopy & hanging mineralized tendril ribs
        g.box(mx - 5, 45, mz - 5, mx + 5, 49, mz + 5, pal.carapace, MAT_CARAPACE_BASE);
        g.box(mx - 3, 50, mz - 3, mx + 3, 53, mz + 3, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx - 2, 39, mz - 2, mx + 2, 45, mz + 2, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 5, 38, mz, mx - 5, 45, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
        g.box(mx + 5, 38, mz, mx + 5, 45, mz, pal.edgeGlow, MAT_ELEMENT_CORE);
      }
      break;
    }

    /* ========================================================================
     * 8. COMPOSITE BOWS (3: gale_crest_hawk, silversilk_spider, sandstone_boa)
     * ====================================================================== */
    case 'mhg_bow_galehawk':
    case 'mhg_bow_silverspider':
    case 'mhg_bow_sandboa': {
      g = new MicroVoxelGrid(15, 52, 7, 0.025);
      const mx = 7;
      const mz = 3;
      // Lower recurve nock resting at y=0
      g.box(mx, 0, mz - 1, mx + 3, 2, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      // Lower 3D composite monster-bone/feather/vertebra limb
      g.box(mx - 2, 2, mz - 1, mx, 9, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 4, 9, mz - 1, mx - 2, 19, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
      // Center wrapped riser & carved monster-claw arrow rest
      paintMonsterGripWrap(g, mx - 4, mx - 2, 20, 30, mz - 1, mz + 1, pal);
      g.box(mx - 3, 26, mz + 2, mx - 1, 28, mz + 2, pal.bone, MAT_CARAPACE_BASE);
      // Upper 3D composite limb & upper recurve nock
      g.box(mx - 4, 31, mz - 1, mx - 2, 41, mz + 1, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 2, 41, mz - 1, mx, 49, mz + 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx, 49, mz - 1, mx + 3, 51, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      // Taut high-tensile monster-tendon / silver-silk bowstring
      g.box(mx + 3, 2, mz, mx + 3, 49, mz, pal.edgeGlow, MAT_ELEMENT_CORE);

      if (sculptKind === 'mhg_bow_galehawk') {
        // Swept teal hawk wing-pinion vanes projecting forward from both limbs
        g.box(mx - 6, 11, mz, mx - 5, 18, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 6, 32, mz, mx - 5, 39, mz, pal.core, MAT_ELEMENT_CORE);
      } else if (sculptKind === 'mhg_bow_silverspider') {
        // Chitinous spider-fang barbs & silver silk cross-bracing
        g.box(mx - 5, 14, mz - 1, mx - 5, 17, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 5, 34, mz - 1, mx - 5, 37, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 2, 18, mz, mx + 3, 18, mz, pal.core, MAT_ELEMENT_CORE);
        g.box(mx - 2, 32, mz, mx + 3, 32, mz, pal.core, MAT_ELEMENT_CORE);
      } else {
        // Segmented sandstone-boa vertebra ridges along both limbs
        g.box(mx - 5, 10, mz - 1, mx - 4, 12, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 5, 15, mz - 1, mx - 4, 17, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 5, 34, mz - 1, mx - 4, 36, mz + 1, pal.bone, MAT_CARAPACE_BASE);
        g.box(mx - 5, 39, mz - 1, mx - 4, 41, mz + 1, pal.core, MAT_ELEMENT_CORE);
      }
      break;
    }

    /* ========================================================================
     * 9. MONSTER ARMORS / GARMENTS (8 bespoke hollow wearable shells, y=0 grounded)
     * ====================================================================== */
    case 'mhg_armor_redscale_cuirass': {
      // 25. 赤鳞胸甲 (upper_outfit, vs = 0.025m, 23 x 24 x 15)
      g = new MicroVoxelGrid(23, 24, 15, 0.025);
      const mx = 11;
      const mz = 7;
      // Soft leather waist tasset hem grounded at y=0 + hollow torso shell
      g.box(mx - 7, 0, mz - 5, mx + 7, 4, mz + 5, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx - 8, 5, mz - 5, mx + 8, 19, mz + 5, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 5, 0, mz - 3, mx + 5, 23, mz + 3, 0);
      // Winged wyvern-scale shoulder pauldrons & glowing seared sternum keel
      g.box(mx - 10, 15, mz - 4, mx - 6, 22, mz + 4, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx + 6, 15, mz - 4, mx + 10, 22, mz + 4, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 2, 7, mz + 5, mx + 2, 18, mz + 6, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 1, 10, mz + 6, mx + 1, 16, mz + 6, pal.edgeGlow, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_frosthorn_helm': {
      // 26. 霜角战盔 (headwear_hat, vs = 0.02m, 23 x 22 x 15)
      g = new MicroVoxelGrid(23, 22, 15, 0.02);
      const mx = 11;
      const mz = 7;
      // Fur-lined neck aventail & cheek guards grounded at y=0 + hollow iron-bone dome
      g.box(mx - 5, 0, mz - 5, mx + 5, 11, mz + 5, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx - 5, 0, mz - 5, mx + 5, 2, mz + 4, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx - 4, 11, mz - 4, mx + 4, 14, mz + 4, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 3, 0, mz - 3, mx + 3, 11, mz + 3, 0);
      // T-visor opening + ice-crystal nasal ridge
      g.box(mx - 3, 4, mz + 4, mx + 3, 7, mz + 5, 0);
      g.box(mx, 4, mz + 4, mx, 11, mz + 5, pal.bone, MAT_CARAPACE_BASE);
      // Sweeping branched frost-stag antlers rising from left & right temples
      g.box(mx - 8, 9, mz - 1, mx - 5, 15, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx + 5, 9, mz - 1, mx + 8, 15, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 10, 14, mz - 1, mx - 8, 21, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(mx + 8, 14, mz - 1, mx + 10, 21, mz + 1, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(mx - 7, 15, mz + 1, mx - 6, 19, mz + 2, pal.core, MAT_ELEMENT_CORE);
      g.box(mx + 6, 15, mz + 1, mx + 7, 19, mz + 2, pal.core, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_cragback_pauldrons': {
      // 27. 岩蜥肩甲 (cloak_backpiece, vs = 0.025m, 25 x 20 x 15)
      g = new MicroVoxelGrid(25, 20, 15, 0.025);
      const mx = 12;
      const mz = 7;
      // Crossed leather chest-and-back harness grounded at y=0
      g.box(mx - 6, 0, mz - 4, mx + 6, 9, mz + 4, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx - 4, 0, mz - 3, mx + 4, 14, mz + 3, 0);
      // Massive basalt-scute shoulder pauldrons + dorsal rock-spine mantle bridge
      g.box(mx - 11, 8, mz - 5, mx - 5, 16, mz + 5, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx + 5, 8, mz - 5, mx + 11, 16, mz + 5, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 6, 9, mz - 5, mx + 6, 15, mz - 3, pal.carapaceDark, MAT_CARAPACE_BASE);
      // Protruding jagged rock spines & glowing amber mineral nodes
      g.box(mx - 10, 16, mz - 1, mx - 8, 19, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx + 8, 16, mz - 1, mx + 10, 19, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 2, 11, mz - 6, mx + 2, 16, mz - 5, pal.core, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_thundermane_cape': {
      // 28. 雷鬃披风 (cloak_backpiece, vs = 0.025m, 23 x 34 x 13)
      g = new MicroVoxelGrid(23, 34, 13, 0.025);
      const mx = 11;
      const mz = 6;
      // Pleated storm-hide cloak drape grounded on weighted bronze hem at y=0
      g.box(mx - 9, 0, mz - 4, mx + 9, 2, mz - 2, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx - 8, 2, mz - 5, mx + 8, 25, mz - 3, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx - 5, 3, mz - 6, mx - 3, 24, mz - 5, pal.hideDark, MAT_CARAPACE_BASE);
      g.box(mx + 3, 3, mz - 6, mx + 5, 24, mz - 5, pal.hideDark, MAT_CARAPACE_BASE);
      // Thick golden thunder-lion mane fur shoulder collar & cyan-spark fang clasp
      g.box(mx - 9, 25, mz - 5, mx + 9, 31, mz + 3, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 4, 24, mz - 2, mx + 4, 33, mz + 3, 0);
      g.box(mx - 8, 31, mz - 4, mx - 5, 33, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx + 5, 31, mz - 4, mx + 8, 33, mz + 1, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 5, 25, mz + 2, mx + 5, 27, mz + 3, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 2, 25, mz + 4, mx + 2, 27, mz + 4, pal.edgeGlow, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_prism_greaves': {
      // 29. 晶壳护腿 (lower_outfit, vs = 0.025m, 19 x 28 x 13)
      g = new MicroVoxelGrid(19, 28, 13, 0.025);
      const mz = 6;
      // Left (x=2..7) & Right (x=11..16) hollow beetle-carapace greaves grounded at y=0
      g.box(2, 0, mz - 3, 7, 21, mz + 3, pal.carapace, MAT_CARAPACE_BASE);
      g.box(11, 0, mz - 3, 16, 21, mz + 3, pal.carapace, MAT_CARAPACE_BASE);
      // Joined armored waist belt & padded inner leather breeches
      g.box(2, 21, mz - 4, 16, 27, mz + 4, pal.hide, MAT_CARAPACE_BASE);
      g.box(1, 24, mz - 4, 17, 26, mz + 4, pal.carapaceDark, MAT_CARAPACE_BASE);
      // Hollow leg channels + faceted prism knee-cops
      g.box(3, 0, mz - 2, 6, 27, mz + 2, 0);
      g.box(12, 0, mz - 2, 15, 27, mz + 2, 0);
      g.box(3, 11, mz + 3, 6, 16, mz + 4, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(12, 11, mz + 3, 15, 16, mz + 4, pal.edgeGlow, MAT_ELEMENT_CORE);
      g.box(8, 23, mz + 4, 10, 26, mz + 5, pal.core, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_strigibear_cloak': {
      // 30. 枭羽斗篷 (cloak_backpiece, vs = 0.025m, 23 x 32 x 13)
      g = new MicroVoxelGrid(23, 32, 13, 0.025);
      const mx = 11;
      const mz = 6;
      // Scalloped matte-feather tail hem grounded at y=0 + overlapping plume tiers
      g.box(mx - 8, 0, mz - 5, mx + 8, 10, mz - 3, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 9, 10, mz - 5, mx + 9, 21, mz - 2, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 8, 21, mz - 4, mx + 8, 28, mz + 3, pal.hide, MAT_CARAPACE_BASE);
      g.box(mx - 4, 21, mz - 2, mx + 4, 31, mz + 3, 0);
      // Sound-damping feathered shoulder cowl & silver-bone talon brooch
      g.box(mx - 6, 28, mz - 4, mx + 6, 31, mz - 1, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 5, 23, mz + 2, mx + 5, 25, mz + 3, pal.bone, MAT_CARAPACE_BASE);
      g.box(mx - 1, 23, mz + 4, mx + 1, 25, mz + 4, pal.edgeGlow, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_magmacore_plate': {
      // 31. 熔核重铠 (upper_outfit, vs = 0.025m, 25 x 26 x 17)
      g = new MicroVoxelGrid(25, 26, 17, 0.025);
      const mx = 12;
      const mz = 8;
      // Heavy tortoise-shell siege faulds grounded at y=0 + hexagonal carapace torso
      g.box(mx - 8, 0, mz - 6, mx + 8, 5, mz + 6, pal.carapaceDark, MAT_CARAPACE_BASE);
      g.box(mx - 9, 5, mz - 6, mx + 9, 21, mz + 6, pal.carapace, MAT_CARAPACE_BASE);
      g.box(mx - 5, 0, mz - 4, mx + 5, 25, mz + 4, 0);
      // Domed iron-rimmed tortoise pauldrons + glowing magma-furnace chest core grille
      g.box(mx - 11, 15, mz - 5, mx - 6, 24, mz + 5, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx + 6, 15, mz - 5, mx + 11, 24, mz + 5, pal.metal, MAT_CARAPACE_BASE);
      g.box(mx - 3, 9, mz + 6, mx + 3, 17, mz + 7, pal.core, MAT_ELEMENT_CORE);
      g.box(mx - 1, 11, mz + 7, mx + 1, 15, mz + 7, pal.edgeGlow, MAT_ELEMENT_CORE);
      break;
    }

    case 'mhg_armor_ironscale_sabatons':
    default: {
      // 32. 铁鳞战靴 (footwear_shoes, vs = 0.02m, 21 x 18 x 15)
      g = new MicroVoxelGrid(21, 18, 15, 0.02);
      // Left (x=2..8) & Right (x=12..18) armored pangolin-scale boots resting flat on y=0
      for (const bx of [2, 12]) {
        g.box(bx, 0, 2, bx + 6, 2, 12, pal.hideDark, MAT_CARAPACE_BASE);
        g.box(bx, 2, 2, bx + 6, 16, 9, pal.carapace, MAT_CARAPACE_BASE);
        g.box(bx, 2, 9, bx + 6, 6, 12, pal.metal, MAT_CARAPACE_BASE);
        g.box(bx + 1, 0, 12, bx + 5, 3, 13, pal.bone, MAT_CARAPACE_BASE);
        // Overlapping shin scale ridges & brass ankle buckles
        g.box(bx - 1, 7, 8, bx + 7, 9, 10, pal.metal, MAT_CARAPACE_BASE);
        g.box(bx, 11, 9, bx + 6, 13, 10, pal.metal, MAT_CARAPACE_BASE);
        g.box(bx + 2, 14, 9, bx + 4, 16, 10, pal.edgeGlow, MAT_ELEMENT_CORE);
        // Hollow boot leg opening
        g.box(bx + 1, 4, 3, bx + 5, 17, 8, 0);
      }
      break;
    }
  }

  return g;
}

export function buildMonsterForgedGearVisual(spec, ctx = {}) {
  const grid = sculptMonsterGearGrid(spec.sculptKind, spec.palette);
  const verify = verifyGroundedSixConnected(grid);
  const anatomy = analyzeMonsterGearAnatomy(grid);
  const boxes = extractGreedyBoxes(grid, spec.budget.sharedMaterialKeys);
  const quads = extractGreedyQuads(grid, spec.budget.sharedMaterialKeys);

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
      polityId: spec.polityId,
      monsterForgeMeta: spec.monsterForgeMeta,
      hybridRenderHints: spec.hybridRenderHints || null,
      voxelSizeMeters: grid.voxelSize,
      solidVoxelCount: verify.solidCount,
      floatingVoxelCount: verify.floatingCount,
      zeroFloatingVoxelsVerified: verify.floatingCount === 0,
      computedBounds: verify.computedBounds,
      primitiveCount: boxes.length,
      quadCount: quads.totalQuads,
      vertexCount: quads.totalVertices,
      drawCallCount: quads.drawCallCount,
      distinctColorCount: anatomy.distinctColorCount,
      hasThreeDimensionalRelief: anatomy.hasThreeDimensionalRelief,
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
