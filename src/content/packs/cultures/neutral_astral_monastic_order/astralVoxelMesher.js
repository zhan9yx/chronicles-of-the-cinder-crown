/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/astralVoxelMesher.js
 * Pure-ESM stepped micro-voxel volume builder, 6-BFS anti-floating verifier, dual-channel
 * garment dye resolver, and 6-face 2D greedy quad mesher for Track C C3-07
 * (`pack_c3_culture_astral_monastic_order`).
 *
 * Enforces:
 * - Zero smooth primitives (all domes, astrolabes, and vessels built from stepped octagonal boxes).
 * - Zero top-level Three.js instantiations (100% lazy execution inside buildVisual(ctx)).
 * - Supports submerged building foundations (bounds.min.y = -2.5m), single-batch culinary
 *   tableware (declaredDrawCalls = 1), dual-channel dyeable garments, and 6-BFS 0-floating verification.
 */

export const SHARED_ASTRAL_MATTE_KEY = 'voxel_astral_alabaster_timber_shared';
export const SHARED_ASTRAL_METAL_CRYSTAL_KEY = 'voxel_astral_brass_meteor_crystal_shared';
export const SHARED_ASTRAL_CULINARY_SINGLE_KEY = 'voxel_astral_culinary_tableware_shared';

export const ASTRAL_DUAL_MATERIAL_KEYS = Object.freeze([
  SHARED_ASTRAL_MATTE_KEY,
  SHARED_ASTRAL_METAL_CRYSTAL_KEY,
]);

export const ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS = Object.freeze([
  SHARED_ASTRAL_CULINARY_SINGLE_KEY,
]);

export const DYE_ROLE_FIXED = 0;
export const DYE_ROLE_PRIMARY = 1;
export const DYE_ROLE_SECONDARY = 2;

const PROSPERITY_LUMINANCE = Object.freeze({
  ruined: 0.75,
  weathered: 0.89,
  flourishing: 1.0,
  prosperous: 1.07,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function parseHexColor24(input, fallback = 0x888888) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return input & 0xffffff;
  }
  if (typeof input === 'string') {
    const clean = input.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return parseInt(clean, 16) & 0xffffff;
    }
  }
  return fallback & 0xffffff;
}

export function scaleColorHex(hexColor, factor = 1.0) {
  const base = Number(hexColor) & 0xffffff;
  if (Math.abs(factor - 1.0) < 1e-4) return base;
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function unpackRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * Creates an integer-grid micro-voxel box collector supporting additive boxes, carving boxes
 * (for doorway portals and hollow garment shells), stepped octagonal frames, and dye roles.
 *
 * Grid Y index `iy = 0` maps to `baseMinY` meters (0 for props/furnishings/garments, -2.5 for buildings).
 */
export function createAstralVoxelCollector(nx, ny, nz, options = {}) {
  const voxelSizeMeters = Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : 0.05;
  const baseMinY = Number.isFinite(options.baseMinY) ? Number(options.baseMinY) : 0;
  const singleBatch = options.singleBatch === true;

  const ops = [];
  const partTagSet = new Set();

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    materialSlot = 0,
    partTag = 'structure',
    dyeRole = DYE_ROLE_FIXED,
    shadeFactor = 1.0
  ) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    const slot = singleBatch ? 0 : materialSlot === 1 ? 1 : 0;
    ops.push({
      carve: false,
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      materialSlot: slot,
      partTag: String(partTag || 'structure'),
      dyeRole,
      shadeFactor: Number(shadeFactor) || 1.0,
    });
    if (partTag) {
      partTagSet.add(String(partTag));
    }
  }

  function carveBox(x0, y0, z0, x1, y1, z1) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;
    ops.push({
      carve: true,
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
    });
  }

  /**
   * Stepped octagonal slab along +Y built from 2 overlapping axis-aligned boxes.
   */
  function addOctagonalSlabY(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    materialSlot = 0,
    partTag = 'octagonal_slab',
    dyeRole = DYE_ROLE_FIXED,
    shadeFactor = 1.0
  ) {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, materialSlot, partTag, dyeRole, shadeFactor);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, materialSlot, partTag, dyeRole, shadeFactor);
  }

  /**
   * Stepped octagonal hollow armillary frame ring (`stepped_octagonal_armillary_frame`)
   * in either a horizontal XZ plane or vertical XY / YZ plane, 6-connected with zero smooth primitives.
   */
  function addSteppedOctagonalArmillaryFrameXY(
    cx,
    cy,
    z0,
    z1,
    radius,
    hexColor,
    materialSlot = 1,
    partTag = 'stepped_octagonal_armillary_frame'
  ) {
    const r = Math.max(2, Math.round(radius));
    const span = Math.max(1, r - 1);
    // Top & bottom horizontal bars
    addBox(cx - span, cy + r - 1, z0, cx + span, cy + r, z1, hexColor, materialSlot, partTag);
    addBox(cx - span, cy - r, z0, cx + span, cy - r + 1, z1, hexColor, materialSlot, partTag);
    // Left & right vertical bars
    addBox(cx - r, cy - span, z0, cx - r + 1, cy + span, z1, hexColor, materialSlot, partTag);
    addBox(cx + r - 1, cy - span, z0, cx + r, cy + span, z1, hexColor, materialSlot, partTag);
    // 4 corner bevel connector blocks ensuring 6-neighbor connectivity around the octagonal loop
    addBox(cx - span, cy + span - 1, z0, cx - span + 1, cy + span, z1, hexColor, materialSlot, partTag);
    addBox(cx + span - 1, cy + span - 1, z0, cx + span, cy + span, z1, hexColor, materialSlot, partTag);
    addBox(cx - span, cy - span, z0, cx - span + 1, cy - span + 1, z1, hexColor, materialSlot, partTag);
    addBox(cx + span - 1, cy - span, z0, cx + span, cy - span + 1, z1, hexColor, materialSlot, partTag);
  }

  return {
    nx,
    ny,
    nz,
    voxelSizeMeters,
    baseMinY,
    singleBatch,
    ops,
    partTagSet,
    addBox,
    carveBox,
    addOctagonalSlabY,
    addSteppedOctagonalArmillaryFrameXY,
  };
}

/**
 * Rasterizes the collector operations into a 3D integer grid.
 */
export function rasterizeAstralVoxelGrid(collector, options = {}) {
  const { nx, ny, nz, ops } = collector;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);
  const lum = PROSPERITY_LUMINANCE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(variantSeed));
  const seedFactor = seedInt === 0 ? 1.0 : 0.97 + (((seedInt * 2654435761) >>> 24) / 255) * 0.06;

  const primaryOverride =
    options.primaryDyeHex !== undefined ? parseHexColor24(options.primaryDyeHex) : null;
  const secondaryOverride =
    options.secondaryDyeHex !== undefined ? parseHexColor24(options.secondaryDyeHex) : null;

  const grid = new Int32Array(nx * ny * nz);
  const strideY = nx;
  const strideZ = nx * ny;
  let additivePrimitiveCount = 0;

  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (op.carve) {
      for (let iz = op.z0; iz < op.z1; iz += 1) {
        const zOff = iz * strideZ;
        for (let iy = op.y0; iy < op.y1; iy += 1) {
          let idx = zOff + iy * strideY + op.x0;
          for (let ix = op.x0; ix < op.x1; ix += 1) {
            grid[idx] = 0;
            idx += 1;
          }
        }
      }
      continue;
    }

    additivePrimitiveCount += 1;
    let baseHex = op.hexColor;
    if (op.dyeRole === DYE_ROLE_PRIMARY && primaryOverride !== null) {
      baseHex = scaleColorHex(primaryOverride, op.shadeFactor);
    } else if (op.dyeRole === DYE_ROLE_SECONDARY && secondaryOverride !== null) {
      baseHex = scaleColorHex(secondaryOverride, op.shadeFactor);
    } else if (Math.abs(op.shadeFactor - 1.0) > 1e-4) {
      baseHex = scaleColorHex(baseHex, op.shadeFactor);
    }

    const finalFactor = op.dyeRole === DYE_ROLE_FIXED ? lum * seedFactor : lum;
    const modHex = scaleColorHex(baseHex, finalFactor);
    const token = 0x04000000 | ((op.materialSlot & 1) << 24) | (modHex & 0xffffff);

    for (let iz = op.z0; iz < op.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = op.y0; iy < op.y1; iy += 1) {
        let idx = zOff + iy * strideY + op.x0;
        for (let ix = op.x0; ix < op.x1; ix += 1) {
          grid[idx] = token;
          idx += 1;
        }
      }
    }
  }

  return {
    grid,
    nx,
    ny,
    nz,
    strideY,
    strideZ,
    additivePrimitiveCount,
  };
}

/**
 * Performs an exact 6-neighbor BFS flood-fill starting from grounded base cells (iy === 0)
 * and counts any filled voxels not 6-connected to the foundation plane.
 */
export function countUnsupportedFloatingVoxels(raster) {
  const { grid, nx, ny, nz, strideY, strideZ } = raster;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let totalFilled = 0;

  for (let i = 0; i < total; i += 1) {
    if (grid[i] !== 0) totalFilled += 1;
  }

  // Seed BFS from all filled cells resting on the bottom plane iy === 0
  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head];
    head += 1;

    const iz = (cur / strideZ) | 0;
    const rem = cur - iz * strideZ;
    const iy = (rem / strideY) | 0;
    const ix = rem - iy * strideY;

    if (ix + 1 < nx) {
      const n = cur + 1;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < ny) {
      const n = cur + strideY;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < nz) {
      const n = cur + strideZ;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (grid[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  return {
    totalFilled,
    groundedCount: tail,
    floatingCount: totalFilled - tail,
  };
}

/**
 * Executes 6-direction 2D greedy quad meshing over a rasterized micro-voxel volume.
 */
export function buildGreedyAstralGeometryData(collector, options = {}) {
  const raster = rasterizeAstralVoxelGrid(collector, options);
  const { grid, nx, ny, nz, strideY, strideZ, additivePrimitiveCount } = raster;
  const voxelSize = collector.voxelSizeMeters;
  const baseMinY = collector.baseMinY;
  const singleBatch = collector.singleBatch;

  let filledVoxelCount = 0;
  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        if (grid[yOff + ix] !== 0) {
          filledVoxelCount += 1;
          if (ix < minVx) minVx = ix;
          if (iy < minVy) minVy = iy;
          if (iz < minVz) minVz = iz;
          if (ix + 1 > maxVx) maxVx = ix + 1;
          if (iy + 1 > maxVy) maxVy = iy + 1;
          if (iz + 1 > maxVz) maxVz = iz + 1;
        }
      }
    }
  }

  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const originOffsetX = -nx * 0.5 * voxelSize;
  const originOffsetZ = -nz * 0.5 * voxelSize;

  const materialKeys = singleBatch ? ASTRAL_SINGLE_CULINARY_MATERIAL_KEYS : ASTRAL_DUAL_MATERIAL_KEYS;
  const buckets = materialKeys.map((key) => ({
    materialKey: key,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    vertexCount: 0,
    quadCount: 0,
  }));

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) return 0;
    return grid[iz * strideZ + iy * strideY + ix];
  }

  function emitQuad(token, corners, nxNorm, nyNorm, nzNorm) {
    const slot = singleBatch ? 0 : (token >> 24) & 1;
    const hex = token & 0xffffff;
    const [cr, cg, cb] = unpackRgbNormalized(hex);
    const bucket = buckets[slot];
    const baseVertex = bucket.vertexCount;

    for (let c = 0; c < 4; c += 1) {
      const pt = corners[c];
      bucket.positions.push(
        Math.round((originOffsetX + pt[0] * voxelSize) * 10000) / 10000,
        Math.round((baseMinY + pt[1] * voxelSize) * 10000) / 10000,
        Math.round((originOffsetZ + pt[2] * voxelSize) * 10000) / 10000
      );
      bucket.normals.push(nxNorm, nyNorm, nzNorm);
      bucket.colors.push(cr, cg, cb);
    }

    bucket.indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    bucket.vertexCount += 4;
    bucket.quadCount += 1;
  }

  function greedyMergeMask(mask, uSpan, vSpan, emitRectFn) {
    for (let v = 0; v < vSpan; v += 1) {
      for (let u = 0; u < uSpan; ) {
        const idx = v * uSpan + u;
        const token = mask[idx];
        if (token === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < uSpan && mask[idx + w] === token) w += 1;

        let h = 1;
        outerH: while (v + h < vSpan) {
          const rowBase = (v + h) * uSpan + u;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowBase + k] !== token) break outerH;
          }
          h += 1;
        }

        emitRectFn(token, u, v, w, h);

        for (let dv = 0; dv < h; dv += 1) {
          const clearBase = (v + dv) * uSpan + u;
          for (let du = 0; du < w; du += 1) {
            mask[clearBase + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +X and -X faces
  {
    const maskPos = new Int32Array(nz * ny);
    const maskNeg = new Int32Array(nz * ny);
    for (let ix = 0; ix < nx; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let iz = 0; iz < nz; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iy * nz + iz;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[mIdx] = cur;
        }
      }
      const xPos = ix + 1;
      greedyMergeMask(maskPos, nz, ny, (token, u, v, w, h) => {
        emitQuad(token, [[xPos, v, u + w], [xPos, v, u], [xPos, v + h, u], [xPos, v + h, u + w]], 1, 0, 0);
      });
      const xNeg = ix;
      greedyMergeMask(maskNeg, nz, ny, (token, u, v, w, h) => {
        emitQuad(token, [[xNeg, v, u], [xNeg, v, u + w], [xNeg, v + h, u + w], [xNeg, v + h, u]], -1, 0, 0);
      });
    }
  }

  // +Y and -Y faces
  {
    const maskPos = new Int32Array(nx * nz);
    const maskNeg = new Int32Array(nx * nz);
    for (let iy = 0; iy < ny; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iz * nx + ix;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[mIdx] = cur;
        }
      }
      const yPos = iy + 1;
      greedyMergeMask(maskPos, nx, nz, (token, u, v, w, h) => {
        emitQuad(token, [[u, yPos, v + h], [u + w, yPos, v + h], [u + w, yPos, v], [u, yPos, v]], 0, 1, 0);
      });
      const yNeg = iy;
      greedyMergeMask(maskNeg, nx, nz, (token, u, v, w, h) => {
        emitQuad(token, [[u, yNeg, v], [u + w, yNeg, v], [u + w, yNeg, v + h], [u, yNeg, v + h]], 0, -1, 0);
      });
    }
  }

  // +Z and -Z faces
  {
    const maskPos = new Int32Array(nx * ny);
    const maskNeg = new Int32Array(nx * ny);
    for (let iz = 0; iz < nz; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          const mIdx = iy * nx + ix;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[mIdx] = cur;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[mIdx] = cur;
        }
      }
      const zPos = iz + 1;
      greedyMergeMask(maskPos, nx, ny, (token, u, v, w, h) => {
        emitQuad(token, [[u, v, zPos], [u + w, v, zPos], [u + w, v + h, zPos], [u, v + h, zPos]], 0, 0, 1);
      });
      const zNeg = iz;
      greedyMergeMask(maskNeg, nx, ny, (token, u, v, w, h) => {
        emitQuad(token, [[u + w, v, zNeg], [u, v, zNeg], [u, v + h, zNeg], [u + w, v + h, zNeg]], 0, 0, -1);
      });
    }
  }

  const subMeshes = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (let s = 0; s < buckets.length; s += 1) {
    const b = buckets[s];
    if (b.vertexCount === 0) continue;
    totalVertices += b.vertexCount;
    totalQuads += b.quadCount;

    const indexArray =
      b.vertexCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      attributes: {
        position: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.positions) },
        normal: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.normals) },
        color: { itemSize: 3, count: b.vertexCount, array: new Float32Array(b.colors) },
      },
      index: { itemSize: 1, count: indexArray.length, array: indexArray },
      vertexCount: b.vertexCount,
      quadCount: b.quadCount,
      triangleCount: b.quadCount * 2,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.attributes.position.array = new Float32Array(0);
        this.attributes.normal.array = new Float32Array(0);
        this.attributes.color.array = new Float32Array(0);
        this.index.array = new Uint16Array(0);
      },
    };

    subMeshes.push({
      materialKey: b.materialKey,
      geometry,
    });
  }

  const floatingReport = countUnsupportedFloatingVoxels(raster);

  const computedBounds = {
    min: {
      x: Math.round((originOffsetX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round((baseMinY + minVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round((baseMinY + maxVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    primitiveCount: additivePrimitiveCount,
    filledVoxelCount,
    floatingVoxelCount: floatingReport.floatingCount,
    totalVertices,
    totalQuads,
    totalTriangles: totalQuads * 2,
    drawCalls: subMeshes.length,
    voxelSizeMeters: voxelSize,
    computedBounds,
    partTags: Array.from(collector.partTagSet),
    subMeshes,
  };
}

/**
 * Lazily builds a BuiltAssetHandle ({ assetId, object3D, dispose }) and retains GPU geometry
 * inside ctx.scope when provided.
 */
export function buildAstralVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildGreedyAstralGeometryData(collector, {
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
    primaryDyeHex: safeCtx.primaryDyeHex,
    secondaryDyeHex: safeCtx.secondaryDyeHex,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  const children = meshData.subMeshes.map((sm, idx) => {
    const isMetal = sm.materialKey === SHARED_ASTRAL_METAL_CRYSTAL_KEY;
    const sharedMat = sharedMats[sm.materialKey] || {
      key: sm.materialKey,
      vertexColors: true,
      roughness: isMetal ? 0.34 : 0.72,
      metalness: isMetal ? 0.66 : 0.08,
    };

    return {
      isObject3D: true,
      isMesh: true,
      type: 'GreedyMicroVoxelMesh',
      name: `${entryId}_mesh_${idx}_${sm.materialKey}`,
      materialKey: sm.materialKey,
      material: sharedMat,
      geometry: sm.geometry,
      castShadow: true,
      receiveShadow: true,
      disposed: false,
      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        this.geometry.dispose();
      },
    };
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelAstralCultureGroup',
    name: entryId,
    assetId: entryId,
    polityId: 'neutral_astral_monastic_order',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    stats: Object.freeze({
      primitiveCount: meshData.primitiveCount,
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelCount: meshData.floatingVoxelCount,
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      usesSmoothPrimitives: false,
    }),
    children,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (let i = 0; i < this.children.length; i += 1) {
        this.children[i].dispose();
      }
    },
  };

  const scope = safeCtx.scope;
  const retainedHandles = [];
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
      const estimatedBytes =
        child.geometry.attributes.position.array.byteLength +
        child.geometry.attributes.normal.array.byteLength +
        child.geometry.attributes.color.array.byteLength +
        child.geometry.index.array.byteLength;
      retainedHandles.push(
        scope.retain(child.geometry, {
          id: `${entryId}:geom:${i}`,
          kind: 'geometry',
          estimatedGpuBytes: estimatedBytes,
          disposeFn: (geom) => geom.dispose(),
        })
      );
    }
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      for (let i = 0; i < retainedHandles.length; i += 1) {
        const rh = retainedHandles[i];
        if (rh && !rh.disposed && typeof rh.release === 'function') {
          rh.release();
        }
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
