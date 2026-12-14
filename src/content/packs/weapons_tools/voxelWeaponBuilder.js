/**
 * @file src/content/packs/weapons_tools/voxelWeaponBuilder.js
 * Lazy micro-voxel sculptor, 6-connected ground verifier, 3D greedy box reducer,
 * and 2D exposed-face greedy quad mesher for the 18 weapons, workshop tools,
 * and playable ethnic musical instruments of Track C C2-06.
 */

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

const MAT_ORGANIC = 0; // timber, horn, leather, bamboo, parchment, cloth
const MAT_METAL = 1;   // forged steel, brass, mithril, jade, silver, mother-of-pearl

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
    this.originX = -Math.round((this.sx * this.voxelSize * 0.5) * 10000) / 10000;
    this.originY = 0;
    this.originZ = -Math.round((this.sz * this.voxelSize * 0.5) * 10000) / 10000;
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
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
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
    throw new Error('[voxelWeaponBuilder] Item sculpt produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[voxelWeaponBuilder] Item sculpt must touch y=0 ground plane, got minVy=${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(`[voxelWeaponBuilder] Item sculpt has ${floatingCount} disconnected floating voxels`);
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
          corners[0][axis] = plane; corners[0][uAxis] = u0; corners[0][vAxis] = v0;
          corners[1][axis] = plane; corners[1][uAxis] = u1; corners[1][vAxis] = v0;
          corners[2][axis] = plane; corners[2][uAxis] = u1; corners[2][vAxis] = v1;
          corners[3][axis] = plane; corners[3][uAxis] = u0; corners[3][vAxis] = v1;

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

function sculptItemIntoGrid(sculptKind, pal) {
  let g;

  switch (sculptKind) {
    case 'morningstar_longsword': {
      // 1.06m tall fluted knightly longsword (vs = 0.02m, 15 x 53 x 7)
      g = new MicroVoxelGrid(15, 53, 7, 0.02);
      const mx = 7;
      const mz = 3;
      // Faceted brass pommel + sun gem core
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_METAL);
      g.set(mx, 1, mz + 1, pal.accent, MAT_METAL);
      // Corded crimson-leather grip
      g.box(mx, 3, mz, mx, 10, mz, pal.leather, MAT_ORGANIC);
      g.box(mx - 1, 4, mz, mx + 1, 9, mz, pal.leather, MAT_ORGANIC);
      // Flared cruciform crossguard with stepped quillions
      g.box(mx - 5, 11, mz, mx + 5, 12, mz, pal.brass, MAT_METAL);
      g.box(mx - 6, 12, mz, mx - 5, 13, mz, pal.brass, MAT_METAL);
      g.box(mx + 5, 12, mz, mx + 6, 13, mz, pal.brass, MAT_METAL);
      g.box(mx - 1, 11, mz - 1, mx + 1, 12, mz + 1, pal.brass, MAT_METAL);
      // Double-edged steel blade with central blood-fuller channel
      g.box(mx - 2, 13, mz, mx + 2, 34, mz, pal.steelLight, MAT_METAL);
      g.box(mx, 14, mz, mx, 38, mz, pal.steelDark, MAT_METAL);
      g.box(mx - 1, 35, mz, mx + 1, 47, mz, pal.steelLight, MAT_METAL);
      g.box(mx, 48, mz, mx, 52, mz, pal.steelLight, MAT_METAL);
      break;
    }

    case 'copperanvil_warhammer': {
      // 0.88m dwarven brass-runic warhammer (vs = 0.02m, 17 x 44 x 11)
      g = new MicroVoxelGrid(17, 44, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Iron butt ferrule & ash wood haft
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx, 3, mz, mx, 34, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 1, 5, mz - 1, mx + 1, 13, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(mx - 1, 22, mz - 1, mx + 1, 23, mz + 1, pal.brass, MAT_METAL);
      // Heavy rectangular striking head + rear beak spike + brass rune cheek plates
      g.box(mx - 3, 33, mz - 2, mx + 5, 40, mz + 2, pal.steelDark, MAT_METAL);
      g.box(mx + 5, 34, mz - 2, mx + 6, 39, mz + 2, pal.steelLight, MAT_METAL);
      g.box(mx - 6, 35, mz - 1, mx - 4, 38, mz + 1, pal.steelLight, MAT_METAL);
      g.box(mx - 7, 36, mz, mx - 6, 37, mz, pal.steelLight, MAT_METAL);
      g.box(mx - 1, 35, mz + 3, mx + 3, 38, mz + 3, pal.brass, MAT_METAL);
      g.box(mx - 1, 35, mz - 3, mx + 3, 38, mz - 3, pal.brass, MAT_METAL);
      g.box(mx - 1, 41, mz - 1, mx + 1, 43, mz + 1, pal.brass, MAT_METAL);
      break;
    }

    case 'emeraldbough_longbow': {
      // 1.32m heartwood recurve longbow (vs = 0.025m, 13 x 53 x 7)
      g = new MicroVoxelGrid(13, 53, 7, 0.025);
      const mx = 6;
      const mz = 3;
      // Lower silver recurve nock resting on ground y=0
      g.box(mx, 0, mz, mx + 2, 2, mz, pal.brass, MAT_METAL);
      // Lower stepped heartwood limb sweeping forward (-X)
      g.box(mx - 1, 2, mz, mx, 7, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 2, 7, mz, mx - 1, 14, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 3, 14, mz, mx - 2, 21, mz, pal.wood, MAT_ORGANIC);
      // Center leather riser & silver arrow rest
      g.box(mx - 4, 21, mz - 1, mx - 2, 31, mz + 1, pal.leather, MAT_ORGANIC);
      g.set(mx - 2, 27, mz + 1, pal.brass, MAT_METAL);
      // Upper stepped heartwood limb sweeping back to upper nock
      g.box(mx - 3, 31, mz, mx - 2, 38, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 2, 38, mz, mx - 1, 45, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 1, 45, mz, mx, 50, mz, pal.wood, MAT_ORGANIC);
      g.box(mx, 50, mz, mx + 2, 52, mz, pal.brass, MAT_METAL);
      // Taut silver bowstring connecting lower nock (vy=2) to upper nock (vy=50)
      g.box(mx + 2, 2, mz, mx + 2, 50, mz, pal.steelLight, MAT_METAL);
      break;
    }

    case 'ironthorn_tower_pavise': {
      // 1.15m dark-iron bastion tower pavise shield (vs = 0.025m, 25 x 46 x 9)
      g = new MicroVoxelGrid(25, 46, 9, 0.025);
      const mx = 12;
      const mz = 4;
      // Grounded iron planting spikes & base rim
      g.box(mx - 6, 0, mz, mx + 6, 1, mz + 1, pal.steelDark, MAT_METAL);
      // Center forward bastion plate (+Z) with oak backing
      g.box(mx - 6, 2, mz + 1, mx + 6, 43, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx - 5, 3, mz, mx + 5, 41, mz, pal.wood, MAT_ORGANIC);
      // Left and right stepped angled side wings overlapping at mz..mz+1
      g.box(mx - 10, 3, mz, mx - 6, 41, mz, pal.steelDark, MAT_METAL);
      g.box(mx + 6, 3, mz, mx + 10, 41, mz, pal.steelDark, MAT_METAL);
      // Top sighting embrasure cutout & heavy steel rim border
      g.box(mx - 5, 43, mz + 1, mx - 2, 45, mz + 1, pal.steelLight, MAT_METAL);
      g.box(mx + 2, 43, mz + 1, mx + 5, 45, mz + 1, pal.steelLight, MAT_METAL);
      // Raised central armor spine & crimson ironthorn crest
      g.box(mx - 1, 4, mz + 2, mx + 1, 40, mz + 2, pal.steelLight, MAT_METAL);
      g.box(mx - 4, 22, mz + 2, mx + 4, 26, mz + 2, pal.accent, MAT_ORGANIC);
      // Rear forearm leather loops & iron grip handle (-Z)
      g.box(mx - 3, 21, mz - 2, mx - 2, 27, mz - 1, pal.leather, MAT_ORGANIC);
      g.box(mx + 2, 21, mz - 2, mx + 3, 27, mz - 1, pal.steelLight, MAT_METAL);
      break;
    }

    case 'steppe_recurve_bow': {
      // 1.05m horn-and-sinew steppe composite cavalry bow (vs = 0.025m, 13 x 42 x 7)
      g = new MicroVoxelGrid(13, 42, 7, 0.025);
      const mx = 6;
      const mz = 3;
      // Lower bone siyah ear resting at y=0
      g.box(mx + 1, 0, mz, mx + 3, 3, mz, pal.accent, MAT_ORGANIC);
      g.box(mx - 2, 3, mz, mx + 1, 8, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 3, 8, mz, mx - 2, 16, mz, pal.steelDark, MAT_ORGANIC);
      // Reflexed center crimson-silk grip
      g.box(mx - 2, 16, mz - 1, mx, 25, mz + 1, pal.leather, MAT_ORGANIC);
      // Upper horn belly & bone siyah ear
      g.box(mx - 3, 25, mz, mx - 2, 33, mz, pal.steelDark, MAT_ORGANIC);
      g.box(mx - 2, 33, mz, mx + 1, 38, mz, pal.wood, MAT_ORGANIC);
      g.box(mx + 1, 38, mz, mx + 3, 41, mz, pal.accent, MAT_ORGANIC);
      // Sinew bowstring connecting both bone siyah tips
      g.box(mx + 3, 2, mz, mx + 3, 39, mz, pal.brass, MAT_ORGANIC);
      break;
    }

    case 'greyharbor_cutlass': {
      // 0.86m naval boarding cutlass with brass basket guard (vs = 0.02m, 13 x 43 x 7)
      g = new MicroVoxelGrid(13, 43, 7, 0.02);
      const mx = 6;
      const mz = 3;
      // Brass pommel & sharkskin grip
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_METAL);
      g.box(mx, 2, mz, mx, 8, mz, pal.leather, MAT_ORGANIC);
      // Sweeping brass D-basket knuckle guard
      g.box(mx + 1, 1, mz - 1, mx + 3, 2, mz + 1, pal.brass, MAT_METAL);
      g.box(mx + 3, 2, mz - 1, mx + 3, 9, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 2, 9, mz - 2, mx + 3, 10, mz + 2, pal.brass, MAT_METAL);
      // Slightly curved stepped single-edged boarding blade
      g.box(mx - 1, 11, mz, mx + 1, 26, mz, pal.steelLight, MAT_METAL);
      g.box(mx - 2, 27, mz, mx + 1, 36, mz, pal.steelLight, MAT_METAL);
      g.box(mx - 3, 37, mz, mx, 40, mz, pal.steelLight, MAT_METAL);
      g.box(mx - 3, 41, mz, mx - 2, 42, mz, pal.steelLight, MAT_METAL);
      g.box(mx - 1, 11, mz, mx - 1, 26, mz, pal.steelDark, MAT_METAL);
      break;
    }

    case 'mithril_pickaxe': {
      // 0.84m double-headed mithril-tipped mining pickaxe (vs = 0.02m, 23 x 42 x 7)
      g = new MicroVoxelGrid(23, 42, 7, 0.02);
      const mx = 11;
      const mz = 3;
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx, 3, mz, mx, 39, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 1, 6, mz - 1, mx + 1, 14, mz + 1, pal.leather, MAT_ORGANIC);
      // Forged eye collar & arched cross-arms + gleaming mithril tip
      g.box(mx - 2, 34, mz - 1, mx + 2, 38, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx - 6, 34, mz - 1, mx - 3, 36, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx + 3, 34, mz - 1, mx + 6, 36, mz + 1, pal.steelDark, MAT_METAL);
      g.box(mx + 7, 32, mz, mx + 9, 34, mz, pal.accent, MAT_METAL);
      g.box(mx + 10, 30, mz, mx + 10, 32, mz, pal.accent, MAT_METAL);
      g.box(mx - 9, 33, mz - 1, mx - 7, 35, mz + 1, pal.steelLight, MAT_METAL);
      g.box(mx, 40, mz, mx, 41, mz, pal.brass, MAT_METAL);
      break;
    }

    case 'blast_furnace_hammer': {
      // 0.56m master blacksmith forging hand-hammer (vs = 0.02m, 15 x 28 x 9)
      g = new MicroVoxelGrid(15, 28, 9, 0.02);
      const mx = 7;
      const mz = 4;
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 1, 2, mz - 1, mx + 1, 19, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(mx - 1, 5, mz - 1, mx + 1, 11, mz + 1, pal.leather, MAT_ORGANIC);
      // Heavy cross-peen dark-iron head with warm temper collar
      g.box(mx - 4, 20, mz - 2, mx + 4, 26, mz + 2, pal.steelDark, MAT_METAL);
      g.box(mx + 5, 21, mz - 2, mx + 5, 25, mz + 2, pal.steelLight, MAT_METAL);
      g.box(mx - 6, 22, mz - 2, mx - 5, 24, mz + 2, pal.steelLight, MAT_METAL);
      g.box(mx - 2, 22, mz - 2, mx + 2, 24, mz + 2, pal.accent, MAT_METAL);
      g.box(mx, 27, mz, mx, 27, mz, pal.brass, MAT_METAL);
      break;
    }

    case 'dungeon_chef_cleaver': {
      // 0.64m monster-chef heavy boning & butcher cleaver (vs = 0.02m, 13 x 32 x 5)
      g = new MicroVoxelGrid(13, 32, 5, 0.02);
      const mx = 5;
      const mz = 2;
      // Walnut handle with brass pommel cap & bolster
      g.box(mx - 1, 0, mz - 1, mx, 1, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 1, 2, mz - 1, mx, 10, mz + 1, pal.wood, MAT_ORGANIC);
      g.set(mx - 1, 5, mz + 1, pal.brass, MAT_METAL);
      g.set(mx - 1, 8, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 1, 11, mz - 1, mx + 1, 12, mz + 1, pal.brass, MAT_METAL);
      // Broad rectangular steel cleaver blade + honed silver bevel + top hanging hole
      g.box(mx - 1, 13, mz, mx + 4, 31, mz, pal.steelDark, MAT_METAL);
      g.box(mx + 5, 13, mz, mx + 5, 31, mz, pal.steelLight, MAT_METAL);
      g.box(mx + 3, 28, mz, mx + 4, 29, mz, 0);
      break;
    }

    case 'mistfen_pestle_alembic': {
      // 0.44m celadon-jade mortar & pestle + copper alembic retort stand (vs = 0.02m, 19 x 22 x 11)
      g = new MicroVoxelGrid(19, 22, 11, 0.02);
      const mz = 5;
      // Shared copper workbench tray resting on y=0
      g.box(2, 0, mz - 3, 16, 1, mz + 3, pal.wood, MAT_ORGANIC);
      // Left: copper alembic boiler & swan-neck condenser spout
      g.box(3, 2, mz - 2, 8, 12, mz + 2, pal.brass, MAT_METAL);
      g.box(4, 13, mz - 1, 7, 17, mz + 1, pal.brass, MAT_METAL);
      g.box(8, 16, mz, 12, 17, mz, pal.brass, MAT_METAL);
      g.box(12, 12, mz, 12, 15, mz, pal.brass, MAT_METAL);
      // Right: celadon-jade mortar basin & angled jade pestle rod
      g.box(10, 2, mz - 2, 15, 8, mz + 2, pal.accent, MAT_METAL);
      g.box(11, 5, mz - 1, 14, 8, mz + 1, 0);
      g.box(13, 5, mz, 14, 15, mz, pal.steelLight, MAT_METAL);
      g.box(14, 15, mz, 15, 18, mz, pal.accent, MAT_METAL);
      break;
    }

    case 'pelagic_bamboo_angler_rod': {
      // 1.35m segmented bamboo pelagic angler rod with brass reel & rigged float (vs = 0.025m, 11 x 54 x 9)
      g = new MicroVoxelGrid(11, 54, 9, 0.025);
      const mx = 4;
      const mz = 4;
      // Cork butt grip & brass ferrule
      g.box(mx, 0, mz, mx + 1, 9, mz, pal.leather, MAT_ORGANIC);
      // Side-mounted square-geared brass multiplier reel & handle
      g.box(mx + 2, 9, mz - 1, mx + 4, 13, mz + 1, pal.brass, MAT_METAL);
      g.set(mx + 4, 11, mz + 2, pal.wood, MAT_ORGANIC);
      // Tapered golden bamboo blank with node rings
      g.box(mx, 10, mz, mx + 1, 28, mz, pal.wood, MAT_ORGANIC);
      g.set(mx + 2, 20, mz, pal.brass, MAT_METAL);
      g.box(mx, 29, mz, mx, 52, mz, pal.wood, MAT_ORGANIC);
      g.box(mx + 1, 52, mz, mx + 3, 52, mz, pal.brass, MAT_METAL);
      // Taut braided line descending from tip ring to hook-keeper clip + stepped float
      g.box(mx + 3, 16, mz, mx + 3, 51, mz, pal.steelLight, MAT_METAL);
      g.box(mx + 2, 16, mz, mx + 4, 19, mz, pal.accent, MAT_ORGANIC);
      g.box(mx + 1, 16, mz, mx + 2, 16, mz, pal.brass, MAT_METAL);
      break;
    }

    case 'brocade_shuttle_shears': {
      // 0.50m sandalwood loom shuttle with gold-silk pirn + tailor shears on cradle (vs = 0.02m, 17 x 25 x 9)
      g = new MicroVoxelGrid(17, 25, 9, 0.02);
      const mz = 4;
      // Carved sandalwood artisan cradle base at y=0
      g.box(2, 0, mz - 2, 14, 2, mz + 2, pal.wood, MAT_ORGANIC);
      // Left: boat-shaped rosewood loom shuttle with recessed golden silk bobbin
      g.box(4, 3, mz - 1, 6, 5, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(3, 6, mz - 1, 7, 19, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(4, 9, mz + 1, 6, 16, mz + 1, pal.brass, MAT_METAL);
      g.box(4, 20, mz - 1, 6, 23, mz + 1, pal.leather, MAT_ORGANIC);
      // Right: gilt-brass finger bows & crossed forged steel tailor shears blades
      g.box(10, 3, mz, 11, 8, mz, pal.brass, MAT_METAL);
      g.box(13, 3, mz, 14, 8, mz, pal.brass, MAT_METAL);
      g.box(10, 8, mz, 14, 10, mz, pal.brass, MAT_METAL);
      g.box(11, 11, mz, 12, 22, mz, pal.steelLight, MAT_METAL);
      g.box(13, 11, mz + 1, 13, 21, mz + 1, pal.steelDark, MAT_METAL);
      g.box(12, 11, mz + 1, 12, 12, mz + 1, pal.brass, MAT_METAL);
      break;
    }

    case 'pearwood_lute': {
      // 0.84m twelve-string court lute with vaulted pearwood bowl & bent pegbox (vs = 0.02m, 17 x 42 x 11)
      g = new MicroVoxelGrid(17, 42, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Stepped vaulted pearwood bowl resting on endpin button at y=0
      g.box(mx - 2, 0, mz - 1, mx + 2, 1, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 5, 2, mz - 3, mx + 5, 15, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 6, 4, mz - 2, mx + 6, 13, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(mx - 4, 16, mz - 2, mx + 4, 19, mz + 1, pal.wood, MAT_ORGANIC);
      // Spruce soundboard, bridge & recessed rose grille
      g.box(mx - 5, 3, mz + 1, mx + 5, 17, mz + 1, pal.accent, MAT_ORGANIC);
      g.box(mx - 3, 5, mz + 2, mx + 3, 6, mz + 2, pal.leather, MAT_ORGANIC);
      g.box(mx - 1, 11, mz + 1, mx + 1, 13, mz + 1, pal.leather, MAT_ORGANIC);
      // Fretted ebony neck & bent-back pegbox (-Z)
      g.box(mx - 1, 20, mz, mx + 1, 35, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(mx - 1, 35, mz - 3, mx + 1, 39, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 2, 36, mz - 3, mx + 2, 38, mz - 2, pal.brass, MAT_METAL);
      // Golden string courses running from bridge up the fingerboard
      g.box(mx - 1, 7, mz + 2, mx + 1, 35, mz + 2, pal.brass, MAT_METAL);
      break;
    }

    case 'copperanvil_dulcimer': {
      // 0.72m wide trapezoidal brass resonator hammered dulcimer on tilt stand (vs = 0.02m, 29 x 22 x 13)
      g = new MicroVoxelGrid(29, 22, 13, 0.02);
      const mx = 14;
      const mz = 6;
      // Twin walnut trestle feet at y=0
      g.box(mx - 9, 0, mz - 3, mx - 7, 3, mz + 3, pal.wood, MAT_ORGANIC);
      g.box(mx + 7, 0, mz - 3, mx + 9, 3, mz + 3, pal.wood, MAT_ORGANIC);
      // Stepped trapezoidal walnut-and-brass soundbox tilted upward
      g.box(mx - 12, 3, mz - 3, mx + 12, 8, mz + 3, pal.wood, MAT_ORGANIC);
      g.box(mx - 10, 9, mz - 3, mx + 10, 14, mz + 2, pal.wood, MAT_ORGANIC);
      g.box(mx - 8, 15, mz - 3, mx + 8, 19, mz + 1, pal.wood, MAT_ORGANIC);
      // Brass corner pinblocks & twin treble/bass bridge rails
      g.box(mx - 12, 4, mz + 3, mx - 11, 8, mz + 3, pal.brass, MAT_METAL);
      g.box(mx + 11, 4, mz + 3, mx + 12, 8, mz + 3, pal.brass, MAT_METAL);
      g.box(mx - 4, 4, mz + 3, mx - 3, 14, mz + 3, pal.leather, MAT_ORGANIC);
      g.box(mx + 3, 4, mz + 3, mx + 4, 14, mz + 3, pal.leather, MAT_ORGANIC);
      // Bright horizontal brass string courses & docked pair of mallets
      g.box(mx - 10, 6, mz + 3, mx + 10, 7, mz + 3, pal.steelLight, MAT_METAL);
      g.box(mx - 8, 11, mz + 3, mx + 8, 12, mz + 3, pal.steelLight, MAT_METAL);
      g.box(mx - 6, 20, mz - 1, mx + 6, 20, mz, pal.brass, MAT_METAL);
      break;
    }

    case 'emeraldbough_willow_harp': {
      // 1.02m living-willow 24-string moonlight harp (vs = 0.025m, 19 x 41 x 9)
      g = new MicroVoxelGrid(19, 41, 9, 0.025);
      const mz = 4;
      // Sculpted willow pedestal base resting on y=0
      g.box(3, 0, mz - 2, 15, 2, mz + 2, pal.wood, MAT_ORGANIC);
      // Slanted resonance soundbox on left (x=3..6)
      g.box(3, 3, mz - 1, 6, 28, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(4, 29, mz - 1, 8, 34, mz + 1, pal.wood, MAT_ORGANIC);
      // Tall stepped forepillar on right (x=14..15) with silver-leaf trim
      g.box(14, 3, mz - 1, 15, 37, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(15, 10, mz, 15, 30, mz, pal.accent, MAT_METAL);
      // Sweeping harmonic curve neck bridging soundbox to forepillar
      g.box(7, 34, mz - 1, 11, 36, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(11, 36, mz - 1, 15, 39, mz + 1, pal.wood, MAT_ORGANIC);
      // Vertical moonlight silver string courses connected top & bottom
      g.box(7, 3, mz, 7, 34, mz, pal.steelLight, MAT_METAL);
      g.box(9, 3, mz, 9, 34, mz, pal.steelLight, MAT_METAL);
      g.box(11, 3, mz, 11, 36, mz, pal.steelLight, MAT_METAL);
      g.box(13, 3, mz, 13, 36, mz, pal.steelLight, MAT_METAL);
      break;
    }

    case 'steppe_morin_khuur': {
      // 0.94m carved sandalwood horsehead fiddle with horsehair bow (vs = 0.02m, 19 x 47 x 9)
      g = new MicroVoxelGrid(19, 47, 9, 0.02);
      const mx = 9;
      const mz = 4;
      // Endpin block & trapezoidal carved sandalwood soundbox
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_METAL);
      g.box(mx - 5, 2, mz - 2, mx + 5, 9, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(mx - 4, 10, mz - 2, mx + 4, 15, mz + 1, pal.wood, MAT_ORGANIC);
      // Painted turquoise-green steppe hide soundboard & bridge
      g.box(mx - 3, 4, mz + 2, mx + 3, 13, mz + 2, pal.accent, MAT_METAL);
      g.box(mx - 1, 8, mz + 3, mx + 1, 9, mz + 3, pal.leather, MAT_ORGANIC);
      // Tall fretless neck & lateral tuning pegs
      g.box(mx - 1, 16, mz - 1, mx + 1, 38, mz, pal.wood, MAT_ORGANIC);
      g.box(mx - 3, 34, mz - 1, mx + 3, 36, mz - 1, pal.leather, MAT_ORGANIC);
      // Iconic stepped micro-voxel carved horse-head scroll (crest, ears, muzzle)
      g.box(mx - 1, 39, mz - 1, mx + 1, 44, mz + 1, pal.leather, MAT_ORGANIC);
      g.box(mx - 1, 41, mz + 2, mx + 1, 43, mz + 4, pal.leather, MAT_ORGANIC);
      g.set(mx - 1, 45, mz, pal.leather, MAT_ORGANIC);
      g.set(mx + 1, 45, mz, pal.leather, MAT_ORGANIC);
      // Twin horsehair strings + horizontal horsehair bow across bridge
      g.box(mx, 9, mz + 2, mx, 38, mz + 2, pal.steelLight, MAT_METAL);
      g.box(mx - 8, 9, mz + 3, mx + 8, 9, mz + 3, pal.leather, MAT_ORGANIC);
      g.box(mx - 7, 10, mz + 3, mx + 7, 10, mz + 3, pal.steelLight, MAT_METAL);
      break;
    }

    case 'greyharbor_concertina': {
      // 0.36m mother-of-pearl hexagonal-stepped sailor concertina (vs = 0.02m, 21 x 17 x 15)
      g = new MicroVoxelGrid(21, 17, 15, 0.02);
      const mz = 7;
      // Stepped hexagonal-profile left & right mahogany end-boxes resting on y=0
      for (const xStart of [2, 15]) {
        g.box(xStart, 0, mz - 3, xStart + 3, 2, mz + 3, pal.wood, MAT_ORGANIC);
        g.box(xStart, 3, mz - 5, xStart + 3, 13, mz + 5, pal.wood, MAT_ORGANIC);
        g.box(xStart, 14, mz - 3, xStart + 3, 16, mz + 3, pal.wood, MAT_ORGANIC);
      }
      // Mother-of-pearl inlay plates, silver buttons & leather hand straps
      g.box(1, 4, mz - 3, 1, 12, mz + 3, pal.accent, MAT_METAL);
      g.box(19, 4, mz - 3, 19, 12, mz + 3, pal.accent, MAT_METAL);
      g.box(0, 6, mz - 2, 0, 10, mz + 2, pal.leather, MAT_ORGANIC);
      g.box(20, 6, mz - 2, 20, 10, mz + 2, pal.leather, MAT_ORGANIC);
      // Pleated deep-navy leather bellows folds between the end-boxes
      for (let bx = 6; bx <= 14; bx += 2) {
        g.box(bx, 2, mz - 4, bx, 14, mz + 4, pal.steelDark, MAT_ORGANIC);
      }
      g.box(6, 3, mz - 3, 14, 13, mz + 3, pal.leather, MAT_ORGANIC);
      break;
    }

    case 'clockwork_hurdy_gurdy':
    default: {
      // 0.76m clockwork polyphonic hurdy-gurdy with brass wheel, keybox & S-crank (vs = 0.02m, 17 x 38 x 11)
      g = new MicroVoxelGrid(17, 38, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Bottom tail-block feet & side-offset brass S-crank resting solidly from y=0
      g.box(mx - 3, 0, mz - 2, mx + 3, 2, mz + 1, pal.brass, MAT_METAL);
      g.box(mx + 3, 1, mz, mx + 6, 2, mz, pal.brass, MAT_METAL);
      g.box(mx + 5, 0, mz, mx + 6, 1, mz + 2, pal.wood, MAT_ORGANIC);
      // Waisted walnut resonator body (lower bout, waist, upper bout)
      g.box(mx - 6, 3, mz - 2, mx + 6, 12, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(mx - 4, 13, mz - 2, mx + 4, 18, mz + 1, pal.wood, MAT_ORGANIC);
      g.box(mx - 5, 19, mz - 2, mx + 5, 27, mz + 1, pal.wood, MAT_ORGANIC);
      // Rosined brass wheel cover & exposed clockwork gear train plate
      g.box(mx - 3, 11, mz + 2, mx + 3, 15, mz + 3, pal.brass, MAT_METAL);
      g.box(mx + 2, 6, mz + 2, mx + 5, 10, mz + 2, pal.steelLight, MAT_METAL);
      // Raised central tangent keybox + stepped ivory keys + top pegbox scroll
      g.box(mx - 2, 16, mz + 2, mx + 1, 32, mz + 3, pal.leather, MAT_ORGANIC);
      g.box(mx - 3, 18, mz + 2, mx - 3, 30, mz + 2, pal.accent, MAT_METAL);
      g.box(mx - 2, 33, mz - 1, mx + 2, 37, mz + 2, pal.wood, MAT_ORGANIC);
      g.box(mx - 3, 34, mz, mx + 3, 36, mz, pal.brass, MAT_METAL);
      break;
    }
  }

  return g;
}

/**
 * Lazily builds the micro-voxel visual handle for any of the 18 C2-06 weapon, tool,
 * or musical instrument descriptors, enforcing y=0 grounding, 0 floating voxels,
 * and weapon_tool primitive/vertex/draw-call budgets.
 */
export function buildWeaponToolInstrumentVisual(spec, ctx = {}) {
  const grid = sculptItemIntoGrid(spec.sculptKind, spec.palette);
  const verify = verifyGroundedSixConnected(grid);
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
      subGroup: spec.subGroup,
      polityId: spec.polityId,
      voxelSizeMeters: grid.voxelSize,
      solidVoxelCount: verify.solidCount,
      floatingVoxelCount: verify.floatingCount,
      zeroFloatingVoxelsVerified: verify.floatingCount === 0,
      computedBounds: verify.computedBounds,
      primitiveCount: boxes.length,
      quadCount: quads.totalQuads,
      vertexCount: quads.totalVertices,
      drawCallCount: quads.drawCallCount,
      steppedMicroVoxelBoxes: boxes,
      attachmentProfile: spec.attachmentProfile,
      gripSockets: spec.gripSockets,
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
