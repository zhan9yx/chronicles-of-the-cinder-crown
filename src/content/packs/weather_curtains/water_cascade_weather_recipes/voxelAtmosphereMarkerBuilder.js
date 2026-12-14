/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/voxelAtmosphereMarkerBuilder.js
 * Lazy stepped micro-voxel preview marker sculptor, 6-connected y=0 ground verifier,
 * 3D greedy box reducer, and exposed-face greedy quad mesher for Wave 7 Round C7
 * water flow maps, multi-tier waterfall cascades, and seasonal atmosphere recipes.
 */

export const SHARED_ATMO_RECIPE_MATERIAL_KEYS = Object.freeze([
  'mat_c7_water_atmo_body',
  'mat_c7_foam_mist_lumen',
]);

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

const MAT_BODY = 0;
const MAT_FOAM_LUMEN = 1;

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

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        if (data[idx] !== 0) {
          if (!visited[idx]) floatingCount += 1;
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
    throw new Error('[voxelAtmosphereMarkerBuilder] Marker produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[voxelAtmosphereMarkerBuilder] Marker must rest on y=0, got ${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(
      `[voxelAtmosphereMarkerBuilder] Marker contains ${floatingCount} floating voxels`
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

function sculptRecipePreviewGrid(spec) {
  if (spec.recipeFamily === 'water_flow') {
    // Stepped continuous water-flow swatch (12 x 5 x 12, vs = 0.1m -> 1.2m x 0.5m x 1.2m)
    const g = new MicroVoxelGrid(12, 5, 12, 0.1);
    const wf = spec.waterFlowRecipe;
    const bankHex = 0x5c5346;
    // Stepped riverbed shore shelf + deep channel basin grounded at y=0
    g.box(0, 0, 0, 11, 1, 11, wf.deepColorHex, MAT_BODY);
    g.box(0, 2, 0, 2, 3, 11, bankHex, MAT_BODY);
    g.box(9, 2, 0, 11, 3, 11, bankHex, MAT_BODY);
    g.box(2, 2, 0, 9, 2, 11, wf.shallowColorHex, MAT_BODY);
    g.box(4, 2, 0, 7, 2, 11, wf.deepColorHex, MAT_BODY);
    // Shore foam edges + directional stepped flow chevron crests
    g.box(2, 3, 1, 2, 3, 10, wf.foamColorHex, MAT_FOAM_LUMEN);
    g.box(9, 3, 1, 9, 3, 10, wf.foamColorHex, MAT_FOAM_LUMEN);
    const crestY = wf.flowSpeedMps >= 1.0 ? 4 : 3;
    g.box(5, 3, 3, 6, crestY, 5, wf.foamColorHex, MAT_FOAM_LUMEN);
    g.box(4, 3, 7, 7, 3, 8, wf.shallowColorHex, MAT_FOAM_LUMEN);
    return g;
  }

  if (spec.recipeFamily === 'cascade_mist') {
    // Multi-tier waterfall cascade & plunge-mist diorama (12 x 14 x 12, vs = 0.1m -> 1.2m x 1.4m x 1.2m)
    const g = new MicroVoxelGrid(12, 14, 12, 0.1);
    const cm = spec.cascadeMistRecipe;
    const rockHex = spec.markerPalette.rockHex;
    const waterHex = spec.markerPalette.waterHex;
    const foamHex = spec.markerPalette.foamHex;
    // Plunge pool basin at y=0 + stepped cliff backing
    g.box(1, 0, 1, 10, 1, 10, waterHex, MAT_BODY);
    g.box(1, 2, 1, 10, 12, 4, rockHex, MAT_BODY);
    if (cm.tierCount >= 2) {
      g.box(2, 2, 5, 9, 6, 6, rockHex, MAT_BODY);
    }
    // Cascading water sheet & whitewater crest
    g.box(4, 2, 5, 7, 13, 5, waterHex, MAT_BODY);
    g.box(4, 7, 6, 7, 13, 6, foamHex, MAT_FOAM_LUMEN);
    if (cm.tierCount >= 2) {
      g.box(4, 2, 7, 7, 7, 7, foamHex, MAT_FOAM_LUMEN);
    }
    // Plunge-pool foam apron & rising mist plume clusters anchored to pool
    g.box(3, 2, 7, 8, 3, 9, foamHex, MAT_FOAM_LUMEN);
    g.box(2, 2, 8, 3, 5, 9, foamHex, MAT_FOAM_LUMEN);
    g.box(8, 2, 8, 9, 5, 9, foamHex, MAT_FOAM_LUMEN);
    return g;
  }

  // atmosphere_particle: stepped height-fog strata + ascending voxel particle plumes (12 x 10 x 12, vs = 0.1m)
  const g = new MicroVoxelGrid(12, 10, 12, 0.1);
  const ap = spec.atmosphereParticleRecipe;
  const fogHex = ap.heightFog.inscatterHex;
  const horizonHex = ap.heightFog.horizonBlendHex;
  const p0 = ap.gpuParticles.colorRampHex[0];
  const p1 = ap.gpuParticles.colorRampHex[1] ?? p0;

  // Grounded height-fog base cushion & stepped horizon drift bank
  g.box(1, 0, 1, 10, 1, 10, horizonHex, MAT_BODY);
  g.box(2, 2, 2, 9, 3, 9, fogHex, MAT_BODY);
  // Three 6-connected stepped micro-voxel particle flutter columns
  g.box(3, 4, 3, 4, 7, 4, p0, MAT_FOAM_LUMEN);
  g.box(4, 7, 4, 5, 9, 5, p1, MAT_FOAM_LUMEN);
  g.box(7, 4, 6, 8, 8, 7, p0, MAT_FOAM_LUMEN);
  g.box(5, 4, 8, 6, 6, 9, p1, MAT_FOAM_LUMEN);
  return g;
}

export function buildAtmosphereRecipeMarkerVisual(spec, ctx = {}) {
  const grid = sculptRecipePreviewGrid(spec);
  const verify = verifyGroundedSixConnected(grid);
  const boxes = extractGreedyBoxes(grid, SHARED_ATMO_RECIPE_MATERIAL_KEYS);
  const quads = extractGreedyQuads(grid, SHARED_ATMO_RECIPE_MATERIAL_KEYS);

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
      recipeFamily: spec.recipeFamily,
      i18nKey: `pack.c7.weather_curtains.${spec.id}.name`,
      i18nLoreKey: `pack.c7.weather_curtains.${spec.id}.lore`,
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
