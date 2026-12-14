/**
 * @file src/content/packs/weapons_tools/voxelWeaponBuilder.js
 * Lazy micro-voxel sculptor, 6-connected ground verifier, anatomical relief analyzer,
 * 3D greedy box reducer, and 2D exposed-face greedy quad mesher for all 30 weapons,
 * shields, artisan workshop tools, and playable ethnic musical instruments (Round C5).
 */

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

// Bucket 0 (mat_wep_timber_horn_leather): matte hardwood/leather wrap + contrasted forged structural metal vertex colors
const MAT_CRAFT_BASE = 0;
// Bucket 1 (mat_wep_forged_metal_gem): rune inlays, taut string sheen, gem accents, and quenched blade/temper glow
const MAT_RUNE_GLOW = 1;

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

function scaleHexColor(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function resolveRichPalette(rawPal) {
  const wrapDark =
    rawPal.wrapDark !== undefined ? rawPal.wrapDark : scaleHexColor(rawPal.leather, 0.62);
  const glow =
    rawPal.glow !== undefined ? rawPal.glow : scaleHexColor(rawPal.accent, 1.16);
  return {
    steelLight: rawPal.steelLight >>> 0,
    steelDark: rawPal.steelDark >>> 0,
    brass: rawPal.brass >>> 0,
    leather: rawPal.leather >>> 0,
    wrapDark: wrapDark >>> 0,
    wood: rawPal.wood >>> 0,
    accent: rawPal.accent >>> 0,
    glow: (glow === rawPal.accent ? (glow ^ 0x12180c) & 0xffffff : glow) >>> 0,
  };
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
    throw new Error('[voxelWeaponBuilder] Item sculpt produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(
      `[voxelWeaponBuilder] Item sculpt must touch y=0 ground plane, got minVy=${minVy}`
    );
  }
  if (floatingCount !== 0) {
    throw new Error(
      `[voxelWeaponBuilder] Item sculpt has ${floatingCount} disconnected floating voxels`
    );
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

function analyzeSculptAnatomy(grid, pal) {
  const { sx, sy, sz, strideZ, strideY, data } = grid;
  const colorSet = new Set();
  const matteSet = new Set([pal.wood, pal.leather, pal.wrapDark]);
  const forgedMetalSet = new Set([pal.steelDark, pal.steelLight, pal.brass]);

  let matteWoodLeatherVoxels = 0;
  let forgedMetalVoxels = 0;
  let runeStringTemperGlowVoxels = 0;
  let bucket0Voxels = 0;
  let bucket1Voxels = 0;

  const xSpans = new Set();
  const zSpans = new Set();
  let minSpanX = Infinity;
  let maxSpanX = 0;
  let minSpanZ = Infinity;
  let maxSpanZ = 0;

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    let sliceMinX = sx;
    let sliceMaxX = -1;
    let sliceMinZ = sz;
    let sliceMaxZ = -1;
    let sliceCount = 0;

    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const cell = data[zOff + x];
        if (cell === 0) continue;
        sliceCount += 1;
        if (x < sliceMinX) sliceMinX = x;
        if (x > sliceMaxX) sliceMaxX = x;
        if (z < sliceMinZ) sliceMinZ = z;
        if (z > sliceMaxZ) sliceMaxZ = z;

        const rgb = unpackRgb(cell);
        const mat = unpackMat(cell);
        colorSet.add(rgb);
        if (mat === MAT_RUNE_GLOW) {
          bucket1Voxels += 1;
          runeStringTemperGlowVoxels += 1;
        } else {
          bucket0Voxels += 1;
        }
        if (matteSet.has(rgb)) {
          matteWoodLeatherVoxels += 1;
        }
        if (forgedMetalSet.has(rgb)) {
          forgedMetalVoxels += 1;
        }
      }
    }

    if (sliceCount > 0) {
      const spX = sliceMaxX - sliceMinX + 1;
      const spZ = sliceMaxZ - sliceMinZ + 1;
      xSpans.add(spX);
      zSpans.add(spZ);
      if (spX < minSpanX) minSpanX = spX;
      if (spX > maxSpanX) maxSpanX = spX;
      if (spZ < minSpanZ) minSpanZ = spZ;
      if (spZ > maxSpanZ) maxSpanZ = spZ;
    }
  }

  return Object.freeze({
    distinctColorCount: colorSet.size,
    distinctPaletteHexes: Object.freeze(
      [...colorSet]
        .sort((a, b) => a - b)
        .map((c) => `0x${c.toString(16).padStart(6, '0')}`)
    ),
    tierVoxelCounts: Object.freeze({
      matteWoodLeatherVoxels,
      forgedMetalVoxels,
      runeStringTemperGlowVoxels,
      bucket0Voxels,
      bucket1Voxels,
    }),
    crossSectionProfile: Object.freeze({
      minSpanX: minSpanX === Infinity ? 0 : minSpanX,
      maxSpanX,
      minSpanZ: minSpanZ === Infinity ? 0 : minSpanZ,
      maxSpanZ,
      distinctXSpans: xSpans.size,
      distinctZSpans: zSpans.size,
      hasSteppedThreeDimensionalRelief:
        maxSpanZ >= 3 && zSpans.size >= 2 && xSpans.size >= 3,
    }),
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

/**
 * Helper: paints alternating wrapped leather grip bands over an internal hardwood tang.
 */
function paintWrappedGrip(g, x0, x1, y0, y1, z0, z1, pal) {
  const cx = ((x0 + x1) * 0.5) | 0;
  const cz = ((z0 + z1) * 0.5) | 0;
  g.box(x0, y0, z0, x1, y1, z1, pal.leather, MAT_CRAFT_BASE);
  const span = y1 - y0;
  if (span >= 4) {
    const r1 = y0 + Math.max(1, (span / 3) | 0);
    const r2 = y0 + Math.max(2, ((span * 2) / 3) | 0);
    g.box(x0, r1, z0, x1, r1, z1, pal.wrapDark, MAT_CRAFT_BASE);
    if (r2 > r1 && r2 < y1) {
      g.box(x0, r2, z0, x1, r2, z1, pal.wrapDark, MAT_CRAFT_BASE);
    }
  } else if (span >= 2) {
    const rm = y0 + 1;
    g.box(x0, rm, z0, x1, rm, z1, pal.wrapDark, MAT_CRAFT_BASE);
  }
  // Exposed hardwood tang collar at bottom of grip
  g.set(cx, y0, cz, pal.wood, MAT_CRAFT_BASE);
}

function sculptItemIntoGrid(sculptKind, rawPal) {
  const pal = resolveRichPalette(rawPal);
  let g;

  switch (sculptKind) {
    /* ========================================================================
     * ROUND C2 RE-SCULPTED 18 ITEMS (c2_wep_*)
     * ====================================================================== */
    case 'morningstar_longsword': {
      // 1.06m knightly fluted cruciform longsword (vs = 0.02m, 15 x 53 x 7)
      g = new MicroVoxelGrid(15, 53, 7, 0.02);
      const mx = 7;
      const mz = 3;
      // Stepped multi-faceted counterweight pommel + sun-gem core
      g.box(mx - 1, 0, mz, mx + 1, 0, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 0, mz - 1, mx, 0, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 1, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 1, mz - 2, mx, 2, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 3, mz - 1, mx + 1, 3, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      // Alternating wrapped crimson-leather grip over oak core
      paintWrappedGrip(g, mx - 1, mx + 1, 4, 10, mz - 1, mz + 1, pal);
      g.box(mx - 1, 11, mz - 1, mx + 1, 11, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // 3D flared cruciform crossguard with ecusson block, rivets & upturned quillions
      g.box(mx - 5, 12, mz - 1, mx + 5, 13, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 6, 13, mz - 1, mx - 5, 14, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 5, 13, mz - 1, mx + 6, 14, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 12, mz - 2, mx + 1, 14, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 13, mz - 2, mx, 13, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // 3D double-edged blade: thick forged side ridges + recessed central blood fuller + quenched bevel edges
      g.box(mx - 1, 15, mz - 1, mx - 1, 37, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 15, mz - 1, mx + 1, 37, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 15, mz, mx, 40, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 19, mz, mx, 31, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 2, 15, mz, mx - 2, 36, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 2, 15, mz, mx + 2, 36, mz, pal.accent, MAT_RUNE_GLOW);
      // Upper diamond-section taper & thrusting point
      g.box(mx, 38, mz - 1, mx, 46, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 38, mz, mx + 1, 47, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx, 48, mz, mx, 52, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'copperanvil_warhammer': {
      // 0.88m dwarven brass-runic warhammer (vs = 0.02m, 17 x 44 x 11)
      g = new MicroVoxelGrid(17, 44, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Faceted octagonal counterweight pommel & butt ferrule
      g.box(mx - 1, 0, mz - 1, mx + 1, 0, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 2, 1, mz - 1, mx + 2, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz - 1, mx + 1, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Ash wood haft with 3D wrapped bullhide grip, brass mid-collar & steel langets
      g.box(mx - 1, 4, mz, mx + 1, 32, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 4, mz - 1, mx, 32, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 6, 14, mz - 1, mz + 1, pal);
      g.box(mx - 1, 21, mz - 1, mx + 1, 22, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 28, mz - 1, mx + 1, 32, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      // Massive 3D forged dwarven hammerhead + stepped striking crown + rear armor beak
      g.box(mx - 3, 33, mz - 2, mx + 4, 40, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 5, 33, mz - 2, mx + 5, 40, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 6, 34, mz - 1, mx + 6, 39, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 5, 34, mz - 1, mx - 4, 39, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 7, 35, mz - 1, mx - 6, 38, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 8, 36, mz, mx - 8, 37, mz, pal.glow, MAT_RUNE_GLOW);
      // Raised brass cheek plates with glowing dwarven shock-rune inlays & crown finial
      g.box(mx - 2, 34, mz + 3, mx + 3, 39, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 2, 34, mz - 3, mx + 3, 39, mz - 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 36, mz - 3, mx + 2, 37, mz + 3, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 41, mz - 1, mx + 1, 42, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 43, mz, mx, 43, mz, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'emeraldbough_longbow': {
      // 1.325m heartwood recurve longbow with 3D laminated limbs (vs = 0.025m, 13 x 53 x 7)
      g = new MicroVoxelGrid(13, 53, 7, 0.025);
      const mx = 6;
      const mz = 3;
      // Lower carved silver-horn recurve nock at y=0
      g.box(mx, 0, mz - 1, mx + 2, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 2, mz, mx + 2, 2, mz, pal.steelLight, MAT_CRAFT_BASE);
      // Lower 3D laminated heartwood limb (wood back + dark horn belly ridge)
      g.box(mx - 1, 2, mz - 1, mx, 7, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 2, 7, mz - 1, mx - 1, 14, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 1, 8, mz, mx - 1, 14, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 3, 14, mz - 1, mx - 2, 20, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 15, mz, mx - 3, 19, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 4, 20, mz - 1, mx - 2, 20, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Sculpted ergonomic riser grip with wrapped leather & silver sight/arrow shelf
      paintWrappedGrip(g, mx - 4, mx - 2, 21, 30, mz - 1, mz + 1, pal);
      g.box(mx - 3, 27, mz + 2, mx - 1, 28, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 31, mz - 1, mx - 2, 31, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Upper 3D laminated heartwood limb & silver recurve nock
      g.box(mx - 3, 32, mz - 1, mx - 2, 38, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 33, mz, mx - 3, 37, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 2, 38, mz - 1, mx - 1, 45, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 1, 38, mz, mx - 1, 44, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 45, mz - 1, mx, 50, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 50, mz, mx + 2, 50, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 51, mz - 1, mx + 2, 52, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Taut luminous silver bowstring + brass nocking bead
      g.box(mx + 2, 2, mz, mx + 2, 50, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 2, 26, mz - 1, mx + 2, 27, mz + 1, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'ironthorn_tower_pavise': {
      // 1.15m dark-iron bastion tower pavise shield (vs = 0.025m, 25 x 46 x 9)
      g = new MicroVoxelGrid(25, 46, 9, 0.025);
      const mx = 12;
      const mz = 4;
      // Grounded three-prong forged planting spikes & heavy brass-shod lower shoe
      g.box(mx - 7, 0, mz, mx + 7, 1, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 1, mz + 2, mx + 6, 2, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Layered oak backing + black-iron armor plates + angled side wing returns
      g.box(mx - 6, 2, mz, mx + 6, 42, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 6, 2, mz + 1, mx + 6, 43, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 10, 3, mz - 1, mx - 6, 41, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 6, 3, mz - 1, mx + 10, 41, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 10, 4, mz, mx - 10, 40, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 10, 4, mz, mx + 10, 40, mz, pal.brass, MAT_CRAFT_BASE);
      // Top sighting embrasure turret notch & reinforced steel brow rim
      g.box(mx - 6, 43, mz + 1, mx - 2, 45, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 2, 43, mz + 1, mx + 6, 45, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Raised 3D central armor spine, shield boss & glowing ironthorn heraldic cross
      g.box(mx - 1, 3, mz + 2, mx + 1, 41, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 5, 22, mz + 2, mx + 5, 26, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 2, 23, mz + 3, mx + 2, 25, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 14, mz + 3, mx, 34, mz + 3, pal.glow, MAT_RUNE_GLOW);
      // Rear padded leather arm-pad, forearm enarmes straps & wrapped iron grip bar
      g.box(mx - 4, 19, mz - 1, mx + 4, 29, mz - 1, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 4, 20, mz - 3, mx - 3, 28, mz - 1, pal.leather, MAT_CRAFT_BASE);
      g.box(mx + 2, 20, mz - 3, mx + 3, 28, mz - 1, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'steppe_recurve_bow': {
      // 1.05m horn-and-sinew steppe composite cavalry bow (vs = 0.025m, 13 x 42 x 7)
      g = new MicroVoxelGrid(13, 42, 7, 0.025);
      const mx = 6;
      const mz = 3;
      // Lower carved bone siyah ear & horn string-bridge resting at y=0
      g.box(mx + 1, 0, mz - 1, mx + 3, 2, mz + 1, pal.accent, MAT_CRAFT_BASE);
      g.box(mx, 2, mz - 1, mx + 2, 4, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Lower reflexed birch-bark & argali-horn 3D composite limb
      g.box(mx - 2, 4, mz - 1, mx, 9, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 9, mz - 1, mx - 2, 15, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 3, 10, mz, mx - 3, 14, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 15, mz - 1, mx - 1, 15, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Reflexed center wrapped crimson-leather riser & bone arrow-pass inlay
      paintWrappedGrip(g, mx - 2, mx, 16, 24, mz - 1, mz + 1, pal);
      g.box(mx - 1, 21, mz + 2, mx, 22, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 25, mz - 1, mx - 1, 25, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Upper argali-horn limb & carved bone siyah ear
      g.box(mx - 3, 26, mz - 1, mx - 2, 32, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 3, 27, mz, mx - 3, 31, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 2, 32, mz - 1, mx, 37, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 37, mz - 1, mx + 2, 39, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 1, 39, mz - 1, mx + 3, 41, mz + 1, pal.accent, MAT_CRAFT_BASE);
      // Twisted sinew bowstring with glowing wind-rune sheen & nock wrap
      g.box(mx + 3, 2, mz, mx + 3, 39, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 3, 20, mz - 1, mx + 3, 21, mz + 1, pal.leather, MAT_CRAFT_BASE);
      break;
    }

    case 'greyharbor_cutlass': {
      // 0.86m naval boarding cutlass with 3D brass basket guard (vs = 0.02m, 13 x 43 x 7)
      g = new MicroVoxelGrid(13, 43, 7, 0.02);
      const mx = 6;
      const mz = 3;
      // Faceted brass capstan pommel
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 0, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Ridged sharkskin wrapped grip over hardwood tang
      paintWrappedGrip(g, mx - 1, mx + 1, 2, 8, mz - 1, mz + 1, pal);
      // Sweeping 3D brass half-basket knuckle-bow & cupped shell guard
      g.box(mx + 1, 1, mz - 1, mx + 3, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 2, mz - 2, mx + 4, 9, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 9, mz - 2, mx + 4, 10, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 10, mz - 1, mx - 2, 11, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Heavy curved boarding blade: 3-voxel spine + recessed sea-rune fuller + quenched curved bevel
      g.box(mx - 1, 11, mz - 1, mx - 1, 28, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 11, mz, mx, 31, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 15, mz, mx, 27, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 1, 11, mz, mx + 2, 27, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 2, 28, mz - 1, mx - 1, 37, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 28, mz, mx + 1, 38, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 2, 28, mz, mx + 2, 35, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 3, 37, mz, mx, 40, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 41, mz, mx - 1, 42, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'mithril_pickaxe': {
      // 0.84m double-headed mithril-tipped mining pickaxe (vs = 0.02m, 23 x 42 x 7)
      g = new MicroVoxelGrid(23, 42, 7, 0.02);
      const mx = 11;
      const mz = 3;
      // Forged octagonal iron butt ferrule & lanyard cap
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz, mx + 1, 2, mz, pal.brass, MAT_CRAFT_BASE);
      // Hickory haft with dual wrapped leather grip zones & brass depth collar
      g.box(mx - 1, 3, mz, mx + 1, 39, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 3, mz - 1, mx, 39, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 6, 13, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 19, 24, mz - 1, mz + 1, pal);
      g.box(mx - 1, 28, mz - 1, mx + 1, 29, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Heavy 3D forged eye socket collar & brass rivets
      g.box(mx - 2, 33, mz - 2, mx + 2, 38, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 35, mz - 2, mx + 1, 36, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 39, mz - 1, mx + 1, 41, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Left flat chisel rock-splitting arm + Right stepped gleaming mithril crystal-spike
      g.box(mx - 6, 34, mz - 1, mx - 3, 36, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 9, 33, mz - 2, mx - 7, 35, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 10, 33, mz - 2, mx - 10, 34, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 3, 34, mz - 1, mx + 6, 36, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 7, 32, mz - 1, mx + 9, 34, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 10, 30, mz, mx + 10, 32, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'blast_furnace_hammer': {
      // 0.56m master blacksmith forging hand-hammer (vs = 0.02m, 15 x 28 x 9)
      g = new MicroVoxelGrid(15, 28, 9, 0.02);
      const mx = 7;
      const mz = 4;
      // Faceted brass pommel ring & charred oak handle with heat-wrapped leather grip
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz - 1, mx + 1, 19, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 4, 12, mz - 1, mz + 1, pal);
      g.box(mx - 1, 16, mz - 1, mx + 1, 19, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      // Heavy 3D chamfered forging head: crowning face (+X), cross-peen (-X) & glowing temper band
      g.box(mx - 4, 20, mz - 2, mx + 4, 26, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 2, 21, mz - 3, mx + 2, 25, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 22, mz - 3, mx + 1, 24, mz + 3, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 5, 21, mz - 2, mx + 5, 25, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 6, 22, mz - 1, mx + 6, 24, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 6, 22, mz - 2, mx - 5, 24, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 27, mz - 1, mx + 1, 27, mz + 1, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'dungeon_chef_cleaver': {
      // 0.64m monster-chef heavy boning & butcher cleaver (vs = 0.02m, 13 x 32 x 7)
      g = new MicroVoxelGrid(13, 32, 7, 0.02);
      const mx = 5;
      const mz = 3;
      // Brass end-pommel, full-tang riveted walnut handle & wrapped leather finger-choil
      g.box(mx - 2, 0, mz - 1, mx, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz - 1, mx, 10, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz, mx, 10, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 4, mz - 1, mx, 4, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 7, mz - 1, mx, 7, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 9, mz - 1, mx, 10, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 1, 10, mz - 1, mx, 10, mz + 1, pal.wrapDark, MAT_CRAFT_BASE);
      // 3D flared brass guard bolster (5-voxel depth)
      g.box(mx - 2, 11, mz - 2, mx + 2, 12, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Thick 3-voxel spine + recessed hollow-ground cleaver flat + quenched razor bevel + hanging hole
      g.box(mx - 1, 13, mz - 1, mx, 29, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 30, mz, mx, 31, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 1, 13, mz, mx + 4, 31, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 17, mz, mx + 1, 26, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 5, 13, mz, mx + 6, 31, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 3, 28, mz, mx + 4, 29, mz, 0);
      break;
    }

    case 'mistfen_pestle_alembic': {
      // 0.44m celadon-jade mortar-pestle & copper alembic set (vs = 0.02m, 19 x 22 x 11)
      g = new MicroVoxelGrid(19, 22, 11, 0.02);
      const mz = 5;
      // Mortised nanmu workbench tray with brass corner feet & leather carry handles
      g.box(1, 0, mz - 3, 17, 1, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(1, 1, mz - 3, 2, 2, mz + 3, pal.leather, MAT_CRAFT_BASE);
      g.box(16, 1, mz - 3, 17, 2, mz + 3, pal.wrapDark, MAT_CRAFT_BASE);
      // Left: riveted copper alembic boiler, sight-glass rune, domed helm & swan-neck spout
      g.box(3, 2, mz - 2, 8, 11, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(3, 5, mz - 2, 8, 6, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(5, 7, mz + 2, 6, 9, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(4, 12, mz - 1, 7, 16, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(5, 17, mz, 6, 18, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(7, 15, mz, 12, 16, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(12, 11, mz, 12, 14, mz, pal.glow, MAT_RUNE_GLOW);
      // Right: hollowed celadon-jade mortar basin + leather-wrapped jade pestle
      g.box(10, 2, mz - 2, 15, 9, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(10, 8, mz - 2, 15, 8, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(11, 5, mz - 1, 14, 9, mz + 1, 0);
      g.box(13, 5, mz, 14, 15, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(13, 12, mz - 1, 14, 14, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(14, 16, mz - 1, 15, 20, mz + 1, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'pelagic_bamboo_angler_rod': {
      // 1.35m segmented bamboo angler rod with 3D brass reel & rigged float (vs = 0.025m, 11 x 54 x 9)
      g = new MicroVoxelGrid(11, 54, 9, 0.025);
      const mx = 4;
      const mz = 4;
      // Brass gimbal butt cap & wrapped cork/leather handle
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 2, 9, mz - 1, mz + 1, pal);
      // Side-mounted 3D geared brass multiplier reel + steel spool + wood crank knob
      g.box(mx + 2, 9, mz - 2, mx + 4, 13, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 10, mz - 1, mx + 3, 12, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 4, 11, mz + 2, mx + 5, 12, mz + 3, pal.wood, MAT_CRAFT_BASE);
      // Tapered golden bamboo blank with brass node ferrules & line guides
      g.box(mx, 10, mz - 1, mx + 1, 26, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 20, mz - 1, mx + 2, 21, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 27, mz, mx, 52, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 36, mz, mx + 2, 36, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 52, mz, mx + 3, 53, mz, pal.brass, MAT_CRAFT_BASE);
      // Taut luminous braided line + multi-tiered pelagic float anchored to keeper ring
      g.box(mx + 3, 16, mz, mx + 3, 51, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 2, 16, mz - 1, mx + 4, 19, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 2, 18, mz - 1, mx + 4, 18, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 16, mz, mx + 2, 16, mz, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'brocade_shuttle_shears': {
      // 0.50m sandalwood loom shuttle + gilt tailor shears on cradle (vs = 0.02m, 17 x 25 x 9)
      g = new MicroVoxelGrid(17, 25, 9, 0.02);
      const mz = 4;
      // Carved sandalwood artisan cradle base with brass feet & dark leather lining
      g.box(1, 0, mz - 2, 15, 1, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(2, 1, mz - 2, 14, 2, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(3, 2, mz - 1, 13, 2, mz + 1, pal.wrapDark, MAT_CRAFT_BASE);
      // Left: 3D boat-hulled rosewood shuttle with recessed glowing gold-silk pirn bobbin
      g.box(4, 3, mz - 1, 6, 5, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(3, 6, mz - 2, 7, 19, mz + 2, pal.leather, MAT_CRAFT_BASE);
      g.box(4, 8, mz - 1, 6, 17, mz + 2, 0);
      g.box(5, 8, mz, 5, 17, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(4, 20, mz - 1, 6, 23, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.set(5, 24, mz, pal.brass, MAT_CRAFT_BASE);
      // Right: sculpted gilt-brass finger bows, leather cushion, pivot bolt & quenched steel blades
      g.box(9, 3, mz - 1, 11, 8, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(13, 3, mz - 1, 15, 8, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(10, 8, mz - 1, 14, 10, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(11, 10, mz - 2, 13, 12, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(11, 13, mz, 12, 23, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(12, 13, mz, 12, 23, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(13, 13, mz - 1, 14, 22, mz, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'pearwood_lute': {
      // 0.84m twelve-string court lute with multi-ribbed pearwood bowl (vs = 0.02m, 17 x 42 x 11)
      g = new MicroVoxelGrid(17, 42, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Endpin strap clasp & deeply vaulted multi-ribbed pearwood bowl
      g.box(mx - 2, 0, mz - 1, mx + 2, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 2, mz - 4, mx + 4, 15, mz, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 4, mz - 2, mx + 6, 14, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 2, 3, mz - 4, mx + 2, 15, mz - 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 4, 15, mz - 2, mx + 4, 19, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Spruce soundboard, carved rose grille & mustache ebony bridge
      g.box(mx - 5, 4, mz + 1, mx + 5, 17, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 5, mz + 2, mx + 3, 6, mz + 2, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 1, 11, mz + 1, mx + 1, 13, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      // Fretted ebony neck, bent-back pegbox (-Z) & 12 brass tuning peg rails
      g.box(mx - 1, 20, mz - 1, mx + 1, 35, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 1, 25, mz + 1, mx + 1, 25, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 30, mz + 1, mx + 1, 30, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 35, mz - 4, mx + 1, 41, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 2, 36, mz - 4, mx + 2, 39, mz - 2, pal.brass, MAT_CRAFT_BASE);
      // Shimmering golden twelve-string courses
      g.box(mx - 1, 7, mz + 2, mx + 1, 35, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.set(mx, 12, mz + 2, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'copperanvil_dulcimer': {
      // 0.44m tall, 0.58m wide trapezoidal brass resonator dulcimer (vs = 0.02m, 29 x 22 x 13)
      g = new MicroVoxelGrid(29, 22, 13, 0.02);
      const mx = 14;
      const mz = 6;
      // Carved walnut trestle stand feet & leather-cushioned cross rail at y=0
      g.box(mx - 10, 0, mz - 3, mx - 7, 3, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx + 7, 0, mz - 3, mx + 10, 3, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 7, 1, mz - 1, mx + 7, 2, mz + 1, pal.wrapDark, MAT_CRAFT_BASE);
      // Tilted 3D trapezoidal walnut resonator soundbox
      g.box(mx - 13, 3, mz - 3, mx + 13, 8, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 11, 9, mz - 3, mx + 11, 14, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 9, 15, mz - 3, mx + 9, 19, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Riveted brass corner pinblocks & carved treble/bass hardwood bridges
      g.box(mx - 13, 4, mz + 2, mx - 11, 8, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 11, 4, mz + 2, mx + 13, 8, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 9, 15, mz, mx - 8, 19, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 8, 15, mz, mx + 9, 19, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 4, 4, mz + 2, mx - 3, 15, mz + 4, pal.leather, MAT_CRAFT_BASE);
      g.box(mx + 3, 4, mz + 2, mx + 4, 15, mz + 4, pal.leather, MAT_CRAFT_BASE);
      // Shimmering horizontal string courses & docked pair of leather-wrapped mallets
      g.box(mx - 11, 6, mz + 4, mx + 11, 7, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 9, 11, mz + 3, mx + 9, 12, mz + 3, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 7, 16, mz + 2, mx + 7, 17, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 6, 20, mz - 1, mx + 6, 21, mz, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'emeraldbough_willow_harp': {
      // 1.025m living-willow 24-string moonlight harp (vs = 0.025m, 19 x 41 x 9)
      g = new MicroVoxelGrid(19, 41, 9, 0.025);
      const mz = 4;
      // Stepped willow pedestal base with brass pedal lugs at y=0
      g.box(2, 0, mz - 2, 16, 2, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(6, 0, mz + 3, 12, 1, mz + 3, pal.brass, MAT_CRAFT_BASE);
      // Slanted 3D resonance soundbox on left with spruce soundboard rib
      g.box(3, 3, mz - 2, 6, 28, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(6, 4, mz - 1, 7, 28, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(4, 29, mz - 1, 8, 34, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Sculpted forepillar on right with wrapped leather grip & glowing moonlight filigree
      g.box(14, 3, mz - 1, 16, 37, mz + 1, pal.leather, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 14, 16, 14, 21, mz - 1, mz + 1, pal);
      g.box(16, 8, mz, 16, 32, mz, pal.glow, MAT_RUNE_GLOW);
      // Sweeping harmonic arch neck with brass tuning pin strip
      g.box(7, 34, mz - 1, 11, 37, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(11, 36, mz - 1, 16, 40, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(8, 36, mz + 2, 14, 37, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Luminous moonlight silver string courses
      g.box(8, 3, mz, 8, 34, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(10, 3, mz, 10, 34, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(12, 3, mz, 12, 36, mz, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'steppe_morin_khuur': {
      // 0.94m carved sandalwood horsehead fiddle with horsehair bow (vs = 0.02m, 19 x 47 x 9)
      g = new MicroVoxelGrid(19, 47, 9, 0.02);
      const mx = 9;
      const mz = 4;
      // Brass endpin & leather tassel block at y=0
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // 3D trapezoidal sandalwood soundbox + painted turquoise hide soundboard & bridge
      g.box(mx - 5, 2, mz - 2, mx + 5, 9, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 4, 10, mz - 2, mx + 4, 15, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 4, mz + 2, mx + 3, 13, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 1, 8, mz + 3, mx + 1, 9, mz + 3, pal.steelDark, MAT_CRAFT_BASE);
      // Fretless neck with wrapped leather position band & lateral pegs
      g.box(mx - 1, 16, mz - 1, mx + 1, 38, mz, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 22, 27, mz - 1, mz, pal);
      g.box(mx - 3, 34, mz - 1, mx + 3, 36, mz - 1, pal.brass, MAT_CRAFT_BASE);
      // Iconic 3D carved horse-head scroll (mane, protruding muzzle, ears & turquoise eye)
      g.box(mx - 1, 39, mz - 2, mx + 1, 44, mz + 1, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 1, 41, mz + 2, mx + 1, 43, mz + 4, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 43, mz + 1, mx + 1, 43, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.set(mx - 1, 45, mz, pal.leather, MAT_CRAFT_BASE);
      g.set(mx + 1, 45, mz, pal.leather, MAT_CRAFT_BASE);
      g.box(mx, 44, mz - 2, mx, 46, mz - 1, pal.brass, MAT_CRAFT_BASE);
      // Twin luminous horsehair strings + horizontal arched bow across bridge
      g.box(mx, 9, mz + 2, mx, 38, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 8, 9, mz + 3, mx + 8, 9, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 7, 10, mz + 3, mx + 7, 10, mz + 3, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'greyharbor_concertina': {
      // 0.34m mother-of-pearl hexagonal-stepped sailor concertina (vs = 0.02m, 21 x 17 x 15)
      g = new MicroVoxelGrid(21, 17, 15, 0.02);
      const mz = 7;
      // Twin stepped hexagonal-profile mahogany end-boxes with brass corner bindings
      for (const xStart of [2, 15]) {
        g.box(xStart, 0, mz - 3, xStart + 3, 2, mz + 3, pal.wood, MAT_CRAFT_BASE);
        g.box(xStart, 3, mz - 5, xStart + 3, 13, mz + 5, pal.wood, MAT_CRAFT_BASE);
        g.box(xStart, 14, mz - 3, xStart + 3, 16, mz + 3, pal.wood, MAT_CRAFT_BASE);
        g.box(xStart, 0, mz - 3, xStart, 1, mz + 3, pal.brass, MAT_CRAFT_BASE);
      }
      // Mother-of-pearl inlay end-plates, silver key banks & wrapped leather hand-straps
      g.box(1, 4, mz - 3, 1, 12, mz + 3, pal.accent, MAT_RUNE_GLOW);
      g.box(19, 4, mz - 3, 19, 12, mz + 3, pal.accent, MAT_RUNE_GLOW);
      g.box(1, 6, mz - 1, 1, 10, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(19, 6, mz - 1, 19, 10, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(0, 5, mz - 2, 0, 11, mz + 2, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(20, 5, mz - 2, 20, 11, mz + 2, pal.leather, MAT_CRAFT_BASE);
      // Deeply pleated 3D navy-leather bellows between end-boxes
      g.box(6, 3, mz - 3, 14, 13, mz + 3, pal.leather, MAT_CRAFT_BASE);
      for (let bx = 6; bx <= 14; bx += 2) {
        g.box(bx, 2, mz - 4, bx, 14, mz + 4, pal.steelDark, MAT_CRAFT_BASE);
      }
      break;
    }

    case 'clockwork_hurdy_gurdy': {
      // 0.76m clockwork polyphonic hurdy-gurdy with brass wheel, keybox & S-crank (vs = 0.02m, 17 x 38 x 11)
      g = new MicroVoxelGrid(17, 38, 11, 0.02);
      const mx = 8;
      const mz = 5;
      // Tail-block brass feet & 3D S-crank with turned leather-and-wood grip knob at y=0
      g.box(mx - 3, 0, mz - 2, mx + 3, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 1, mz, mx + 6, 2, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 5, 0, mz, mx + 6, 1, mz + 2, pal.wrapDark, MAT_CRAFT_BASE);
      // Waisted 3D walnut figure-eight resonator body
      g.box(mx - 6, 3, mz - 3, mx + 6, 12, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 4, 13, mz - 3, mx + 4, 18, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 5, 19, mz - 3, mx + 5, 27, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Cupped rosined brass wheel cover & exposed clockwork gear train plate
      g.box(mx - 3, 11, mz + 2, mx + 3, 15, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 2, 6, mz + 2, mx + 5, 10, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      // Raised central tangent keybox + ivory key bank + glowing drone strings + scroll pegbox
      g.box(mx - 2, 16, mz + 2, mx + 1, 32, mz + 3, pal.leather, MAT_CRAFT_BASE);
      g.box(mx - 3, 18, mz + 2, mx - 3, 30, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 2, 16, mz + 2, mx + 2, 32, mz + 2, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 2, 33, mz - 2, mx + 2, 37, mz + 2, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 3, 34, mz, mx + 3, 36, mz, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    /* ========================================================================
     * ROUND C5 NEW 12 ITEMS (c5_wt_* : 6 Daily Artisan Tools + 6 Cultural Weapons/Shields)
     * ====================================================================== */
    case 'c5_joiner_frame_saw': {
      // 1. 木匠黄铜紧绳框锯 (vs = 0.02m, 19 x 38 x 7 -> 0.38m x 0.76m x 0.14m)
      g = new MicroVoxelGrid(19, 38, 7, 0.02);
      const mz = 3;
      // Left & right hardwood frame cheeks resting on brass end-caps at y=0 with wrapped grips
      g.box(3, 0, mz - 1, 4, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(14, 0, mz - 1, 15, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 3, 4, 2, 9, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 14, 15, 2, 9, mz - 1, mz + 1, pal);
      g.box(3, 10, mz - 1, 4, 36, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(14, 10, mz - 1, 15, 36, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Central mortised stretcher rail with brass mortise collars
      g.box(2, 18, mz - 1, 16, 20, mz + 1, pal.wood, MAT_CRAFT_BASE);
      g.box(3, 18, mz - 2, 4, 20, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(14, 18, mz - 2, 15, 20, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Bottom tensioned steel saw blade + brass turning handles + quenched tooth bevel
      g.box(1, 4, mz - 1, 2, 5, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(16, 4, mz - 1, 17, 5, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(5, 4, mz, 13, 5, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(5, 3, mz, 13, 3, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(5, 5, mz, 13, 5, mz, pal.steelLight, MAT_CRAFT_BASE);
      // Top twisted tension cord & central brass turnbuckle toggle resting on stretcher
      g.box(5, 33, mz, 13, 34, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(9, 21, mz - 1, 9, 35, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(8, 32, mz - 1, 10, 34, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_forgesmith_tongs_hammer': {
      // 2. 铁匠长柄火钳与横刃锻锤组 (vs = 0.02m, 19 x 38 x 9 -> 0.38m x 0.76m x 0.18m)
      g = new MicroVoxelGrid(19, 38, 9, 0.02);
      const mz = 4;
      // Heavy iron-bound oak anvil-side tool rack resting at y=0
      g.box(1, 0, mz - 2, 17, 1, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(2, 1, mz - 2, 16, 2, mz + 2, pal.wood, MAT_CRAFT_BASE);
      // Left (x=3..8): long-handled blacksmith box-jaw fire tongs clamping glowing hot billet
      paintWrappedGrip(g, 3, 4, 3, 12, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 7, 8, 3, 12, mz - 1, mz + 1, pal);
      g.box(3, 13, mz, 4, 19, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(7, 13, mz, 8, 19, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(4, 20, mz - 1, 7, 23, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(4, 24, mz - 1, 4, 33, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(7, 24, mz - 1, 7, 33, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(5, 30, mz - 1, 6, 37, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(5, 29, mz - 1, 6, 29, mz + 1, pal.accent, MAT_RUNE_GLOW);
      // Right (x=11..17): cross-peen forging hand-hammer with wrapped grip & chamfered head
      g.box(13, 3, mz - 1, 14, 22, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 13, 14, 5, 13, mz - 1, mz + 1, pal);
      g.box(13, 21, mz - 1, 14, 22, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(11, 23, mz - 2, 16, 28, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(17, 24, mz - 2, 17, 27, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(10, 25, mz - 2, 10, 26, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(13, 29, mz, 14, 29, mz, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_apothecary_herb_shears': {
      // 3. 药师青铜雕花采药剪 (vs = 0.015m, 17 x 34 x 7 -> 0.255m x 0.51m x 0.105m)
      g = new MicroVoxelGrid(17, 34, 7, 0.015);
      const mz = 3;
      // Twin sculpted bronze finger-loop bows resting at y=0 with moss-leather grip pads
      g.box(3, 0, mz - 1, 6, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(10, 0, mz - 1, 13, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, 2, 3, 2, 9, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, 13, 14, 2, 9, mz - 1, mz + 1, pal);
      g.box(5, 2, mz, 6, 13, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(10, 2, mz, 11, 13, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(3, 10, mz - 1, 6, 13, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(10, 10, mz - 1, 13, 13, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Coiled bronze return-spring & 3D botanical medallion pivot bolt with jade dew-gem
      g.box(6, 9, mz, 10, 10, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(6, 14, mz - 2, 10, 17, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(8, 15, mz - 2, 8, 16, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Crossed curved bypass herb-pruning blades with sap-fuller & quenched edge
      g.box(6, 18, mz - 1, 8, 30, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(8, 18, mz, 10, 29, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(7, 20, mz + 1, 7, 31, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(7, 31, mz, 8, 33, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_prospector_compass_pick': {
      // 4. 探矿师嵌罗盘破岩鹤嘴镐 (vs = 0.02m, 21 x 41 x 9 -> 0.42m x 0.82m x 0.18m)
      g = new MicroVoxelGrid(21, 41, 9, 0.02);
      const mx = 10;
      const mz = 4;
      // Brass core-sampler pommel & octagonal hardwood shaft with wrapped leather grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz, mx + 1, 32, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 3, mz - 1, mx, 32, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 5, 12, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 25, 29, mz - 1, mz + 1, pal);
      // Embedded 3D brass magnetic lode-compass housing mid-shaft with glowing needle
      g.box(mx - 2, 17, mz - 2, mx + 2, 22, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 18, mz + 2, mx + 1, 21, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 18, mz + 2, mx, 21, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Heavy 3D forged geode-breaker head: square waffle hammer (-X) + curved beak (+X)
      g.box(mx - 2, 32, mz - 2, mx + 2, 38, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 33, mz - 2, mx - 3, 37, mz + 2, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 7, 33, mz - 2, mx - 7, 37, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 3, 34, mz - 1, mx + 6, 37, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 7, 32, mz - 1, mx + 8, 35, mz + 1, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 9, 30, mz, mx + 9, 33, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 39, mz - 1, mx + 1, 40, mz + 1, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_baker_oak_oven_peel': {
      // 5. 烘焙坊刻纹橡木出炉长铲 (vs = 0.025m, 15 x 50 x 7 -> 0.375m x 1.25m x 0.175m)
      g = new MicroVoxelGrid(15, 50, 7, 0.025);
      const mx = 7;
      const mz = 3;
      // Forged brass hanging pommel & turned oak pole with dual suede heat-grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 1, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 2, mz, mx, 28, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz, mx + 1, 27, mz, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 4, 10, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 18, 23, mz - 1, mz + 1, pal);
      // Riveted dark-iron & brass socket bolster joining pole to peel paddle
      g.box(mx - 2, 28, mz - 1, mx + 2, 30, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 29, mz - 2, mx + 1, 30, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Broad 3D chamfered oak peel paddle: dorsal spine rib + wheat-rune relief + thin bevel lip
      g.box(mx - 5, 31, mz, mx + 5, 46, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 1, 31, mz - 1, mx + 1, 43, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 34, mz + 1, mx + 3, 42, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 35, mz + 1, mx, 43, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 4, 47, mz, mx + 4, 48, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 3, 49, mz, mx + 3, 49, mz, pal.steelLight, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_clockmaker_spiral_drill': {
      // 6. 钟表匠螺旋黄铜手摇钻 (vs = 0.015m, 15 x 38 x 9 -> 0.225m x 0.57m x 0.135m)
      g = new MicroVoxelGrid(15, 38, 9, 0.015);
      const mx = 7;
      const mz = 4;
      // Tempered fluted micro-drill bit grounded at y=0 + 3-jaw knurled steel chuck
      g.box(mx, 0, mz, mx, 4, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 1, 4, mz - 1, mx + 1, 6, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 2, 7, mz - 2, mx + 2, 10, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      // Archimedes helical brass spiral shaft + sliding shuttle drive nut & side finger-crank
      g.box(mx, 11, mz, mx, 30, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 11, mz, mx + 1, 14, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 14, mz - 1, mx, 17, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 22, mz, mx + 1, 25, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx, 25, mz - 1, mx, 29, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Sliding shuttle collar with wrapped leather grip & lateral crank knob
      paintWrappedGrip(g, mx - 2, mx + 2, 17, 21, mz - 2, mz + 2, pal);
      g.box(mx + 3, 18, mz, mx + 5, 19, mz, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 5, 18, mz, mx + 6, 21, mz + 1, pal.wood, MAT_CRAFT_BASE);
      // Top free-spinning walnut palm-dome & ruby thrust-jewel cap
      g.box(mx - 2, 30, mz - 2, mx + 2, 31, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 32, mz - 3, mx + 3, 35, mz + 3, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 2, 36, mz - 2, mx + 2, 37, mz + 2, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_morningstar_flanged_mace': {
      // 7. 晨星六翼破甲鎏金页锤 (vs = 0.02m, 15 x 39 x 15 -> 0.30m x 0.78m x 0.30m)
      g = new MicroVoxelGrid(15, 39, 15, 0.02);
      const mx = 7;
      const mz = 7;
      // Faceted octagonal gilt-brass counterweight pommel
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 0, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Wrapped crimson-leather grip + 3D rondel hand-guard disc
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 11, mz - 1, mz + 1, pal);
      g.box(mx - 3, 12, mz - 3, mx + 3, 13, mz + 3, pal.brass, MAT_CRAFT_BASE);
      // Forged octagonal steel shaft & brass neck ferrule
      g.box(mx - 1, 14, mz - 1, mx + 1, 24, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 2, 24, mz - 2, mx + 2, 25, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Multi-flanged 3D armor-piercing head: dark-steel core + radial X/Z & diagonal flanges
      g.box(mx - 2, 26, mz - 2, mx + 2, 36, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 5, 27, mz, mx + 5, 35, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 27, mz - 5, mx, 35, mz + 5, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 3, 28, mz - 3, mx + 3, 34, mz + 3, pal.brass, MAT_CRAFT_BASE);
      // Quenched gilt solar-rune flange edges & top pyramidal armor spike
      g.box(mx - 6, 29, mz, mx - 6, 33, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 6, 29, mz, mx + 6, 33, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx, 29, mz - 6, mx, 33, mz - 6, pal.accent, MAT_RUNE_GLOW);
      g.box(mx, 29, mz + 6, mx, 33, mz + 6, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 1, 37, mz - 1, mx + 1, 37, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.set(mx, 38, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_emerald_twin_glaive': {
      // 8. 翠环叶脉双月长柄战戟 (vs = 0.025m, 17 x 58 x 9 -> 0.425m x 1.45m x 0.225m)
      g = new MicroVoxelGrid(17, 58, 9, 0.025);
      const mx = 8;
      const mz = 4;
      // Faceted bronze-silver butt spike & heartwood pole with dual wrapped emerald grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz, mx + 1, 35, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 3, mz - 1, mx, 35, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 8, 14, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 23, 29, mz - 1, mz + 1, pal);
      // 3D winged leaf-collar crossguard
      g.box(mx - 4, 36, mz - 2, mx + 4, 38, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 37, mz - 3, mx + 1, 38, mz + 3, pal.glow, MAT_RUNE_GLOW);
      // Main sweeping glaive blade (+X) with 3-voxel spine, leaf-vein fuller & silver bevel
      g.box(mx - 1, 39, mz - 1, mx, 53, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 1, 39, mz, mx + 3, 52, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 41, mz, mx + 1, 50, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx + 4, 41, mz, mx + 4, 50, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx, 54, mz, mx + 2, 56, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 1, 57, mz, mx + 2, 57, mz, pal.glow, MAT_RUNE_GLOW);
      // Opposing rear twin-crescent moon parrying blade (-X)
      g.box(mx - 4, 41, mz - 1, mx - 2, 49, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 5, 40, mz, mx - 5, 50, mz, pal.accent, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_ironthorn_breach_axe': {
      // 9. 铁荆鸦喙钩刃破阵斧 (vs = 0.02m, 19 x 56 x 9 -> 0.38m x 1.12m x 0.18m)
      g = new MicroVoxelGrid(19, 56, 9, 0.02);
      const mx = 9;
      const mz = 4;
      // Heavy riveted iron butt-cap & ash haft with steel cheek-langets & wrapped hide grips
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 2, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 3, mz, mx + 1, 49, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx, 3, mz - 1, mx, 49, mz + 1, pal.wood, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 8, 15, mz - 1, mz + 1, pal);
      paintWrappedGrip(g, mx - 1, mx + 1, 22, 28, mz - 1, mz + 1, pal);
      g.box(mx - 1, 33, mz - 1, mx + 1, 37, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      // 3D forged socket block + downward-hooked bearded breach blade (+X) + raven-beak spike (-X)
      g.box(mx - 2, 38, mz - 2, mx + 2, 48, mz + 2, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 42, mz - 2, mx + 1, 44, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 3, 39, mz - 1, mx + 5, 48, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx + 5, 34, mz, mx + 7, 49, mz, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx + 8, 33, mz, mx + 8, 50, mz, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 5, 42, mz - 1, mx - 3, 46, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 7, 41, mz, mx - 6, 44, mz, pal.accent, MAT_RUNE_GLOW);
      // Top armor-piercing thrusting spear-point
      g.box(mx - 1, 50, mz - 1, mx + 1, 52, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 53, mz, mx, 55, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }

    case 'c5_greyharbor_compass_buckler': {
      // 10. 灰港罗盘浮雕黄铜决斗圆盾 (vs = 0.02m, 21 x 22 x 11 -> 0.42m x 0.44m x 0.22m)
      g = new MicroVoxelGrid(21, 22, 11, 0.02);
      const mx = 10;
      const mz = 5;
      // Stepped octagonal-profile brass-rimmed duelist buckler resting on bottom cleat at y=0
      g.box(mx - 4, 0, mz, mx + 4, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 7, 2, mz - 1, mx + 7, 19, mz, pal.wood, MAT_CRAFT_BASE);
      g.box(mx - 9, 5, mz, mx + 9, 16, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 6, 3, mz + 1, mx + 6, 18, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 4, 19, mz, mx + 4, 21, mz + 1, pal.brass, MAT_CRAFT_BASE);
      // Raised 3D mariner compass-rose brass relief + fluted sword-catching umbo boss
      g.box(mx - 6, 10, mz + 2, mx + 6, 11, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 5, mz + 2, mx + 1, 16, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 8, mz + 2, mx + 3, 13, mz + 3, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 9, mz + 4, mx + 1, 12, mz + 4, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 8, 10, mz + 2, mx - 8, 11, mz + 2, pal.accent, MAT_RUNE_GLOW);
      g.box(mx + 8, 10, mz + 2, mx + 8, 11, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Rear recessed knuckle cavity & sharkskin-wrapped central fist-bar (-Z)
      g.box(mx - 3, 8, mz - 2, mx + 3, 13, mz - 2, pal.wrapDark, MAT_CRAFT_BASE);
      g.box(mx - 1, 6, mz - 3, mx + 1, 15, mz - 2, pal.leather, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_steppe_wolfhead_bulava': {
      // 11. 金帐狼首铜节铁骨朵短锤 (vs = 0.02m, 13 x 36 x 13 -> 0.26m x 0.72m x 0.26m)
      g = new MicroVoxelGrid(13, 36, 13, 0.02);
      const mx = 6;
      const mz = 6;
      // Bronze stirrup lanyard pommel & braided red-hide grip over birch core
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.brass, MAT_CRAFT_BASE);
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 11, mz - 1, mz + 1, pal);
      // 3D bronze wolf-fang disc hand-guard + segmented bronze-jointed iron shaft
      g.box(mx - 3, 12, mz - 3, mx + 3, 13, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 14, mz - 1, mx + 1, 24, mz + 1, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 2, 17, mz - 2, mx + 2, 18, mz + 2, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 2, 21, mz - 2, mx + 2, 22, mz + 2, pal.brass, MAT_CRAFT_BASE);
      // Sculpted 3D snarling bronze wolf-head collar biting the studded iron garlic-bulb mace head
      g.box(mx - 2, 25, mz - 2, mx + 2, 27, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 1, 26, mz + 3, mx + 1, 27, mz + 3, pal.glow, MAT_RUNE_GLOW);
      g.box(mx - 3, 28, mz - 3, mx + 3, 34, mz + 3, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 4, 29, mz - 1, mx + 4, 33, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 29, mz - 4, mx + 1, 33, mz + 4, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 5, 31, mz, mx + 5, 31, mz, pal.accent, MAT_RUNE_GLOW);
      g.box(mx, 31, mz - 5, mx, 31, mz + 5, pal.accent, MAT_RUNE_GLOW);
      g.box(mx - 1, 35, mz - 1, mx + 1, 35, mz + 1, pal.brass, MAT_CRAFT_BASE);
      break;
    }

    case 'c5_astral_starchart_rapier':
    default: {
      // 12. 星陨刻度护篮星轨刺剑 (vs = 0.02m, 15 x 55 x 11 -> 0.30m x 1.10m x 0.22m)
      g = new MicroVoxelGrid(15, 55, 11, 0.02);
      const mx = 7;
      const mz = 5;
      // Multi-faceted meteoric-silver counterweight pommel with star-sapphire core
      g.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx, 1, mz - 2, mx, 1, mz + 2, pal.glow, MAT_RUNE_GLOW);
      // Spiraled midnight-leather & silver-wire grip
      paintWrappedGrip(g, mx - 1, mx + 1, 3, 10, mz - 1, mz + 1, pal);
      // Intricate 3D graduated brass astrolabe cup-guard, S-quillons & swept knuckle-bow
      g.box(mx + 2, 2, mz - 1, mx + 4, 3, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx + 4, 3, mz - 1, mx + 4, 11, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 6, 11, mz - 1, mx + 6, 12, mz + 1, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 3, 11, mz - 3, mx + 3, 13, mz + 3, pal.brass, MAT_CRAFT_BASE);
      g.box(mx - 2, 13, mz - 4, mx + 2, 15, mz + 4, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx - 3, 14, mz - 2, mx + 3, 15, mz + 2, pal.accent, MAT_RUNE_GLOW);
      // Stiff diamond-section meteoric-steel thrusting blade with astral scale marks
      g.box(mx, 16, mz - 1, mx, 44, mz + 1, pal.steelLight, MAT_CRAFT_BASE);
      g.box(mx - 1, 16, mz, mx + 1, 44, mz, pal.steelDark, MAT_CRAFT_BASE);
      g.box(mx, 20, mz + 1, mx, 38, mz + 1, pal.glow, MAT_RUNE_GLOW);
      g.box(mx, 45, mz, mx, 54, mz, pal.glow, MAT_RUNE_GLOW);
      break;
    }
  }

  return { grid: g, palette: pal };
}

/**
 * Lazily builds the micro-voxel visual handle for any of the 30 C5-04 weapon, shield,
 * workshop tool, or playable ethnic musical instrument descriptors, enforcing y=0
 * grounding, 0 floating voxels, 3-tier material stratification in <=2 DrawCalls,
 * 3D stepped cross-section relief, and weapon_tool primitive/vertex budgets.
 */
export function buildWeaponToolInstrumentVisual(spec, ctx = {}) {
  const { grid, palette } = sculptItemIntoGrid(spec.sculptKind, spec.palette);
  const verify = verifyGroundedSixConnected(grid);
  const anatomy = analyzeSculptAnatomy(grid, palette);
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
      distinctColorCount: anatomy.distinctColorCount,
      distinctPaletteHexes: anatomy.distinctPaletteHexes,
      tierVoxelCounts: anatomy.tierVoxelCounts,
      crossSectionProfile: anatomy.crossSectionProfile,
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
