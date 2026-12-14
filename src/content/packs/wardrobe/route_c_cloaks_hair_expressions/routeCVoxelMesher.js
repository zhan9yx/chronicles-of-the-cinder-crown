/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/routeCVoxelMesher.js
 * Zero-dependency 3D micro-voxel shell grid, dual-channel dynamic dye resolver,
 * invariant fixed trim/hardware separator, and 2-bucket 2D greedy quad mesher for
 * Round C6 Agent 3 (`pack_c6_route_c_cloaks_hair_expressions`).
 *
 * Strict hygiene:
 * - Zero external package imports and zero core engine/world/systems/ui imports.
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives or smooth geometry tokens.
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_BASE = 0;
export const SHADE_DARK = 1;
export const SHADE_LIGHT = 2;

export const ROUTE_C_SHARED_MATERIAL_KEYS = Object.freeze([
  'wardrobe_route_c_dyeable_matte_shared',
  'wardrobe_route_c_fixed_trim_shared',
]);

const NEG_FACE_BIT = 0x40000000;
const BUCKET_BIT_SHIFT = 28;

export function parseDyeHex(rawHex, fallbackHex) {
  if (typeof rawHex === 'number' && Number.isFinite(rawHex)) {
    return (Math.trunc(rawHex) & 0xffffff) >>> 0;
  }
  if (typeof rawHex === 'string') {
    const clean = rawHex.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return (Number(fallbackHex) & 0xffffff) >>> 0;
}

export function modulateHexShade(hex, shadeTier = SHADE_BASE) {
  let factor = 1.0;
  if (shadeTier === SHADE_DARK) factor = 0.79;
  else if (shadeTier === SHADE_LIGHT) factor = 1.16;
  else return (hex & 0xffffff) >>> 0;

  const r = Math.max(2, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(2, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(2, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class RouteCVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.025) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.channels = new Uint8Array(total);
    this.shades = new Uint8Array(total);
    this.fixedColors = new Uint32Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  clear(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_EMPTY;
    this.shades[idx] = 0;
    this.fixedColors[idx] = 0;
  }

  setPrimary(vx, vy, vz, shade = SHADE_BASE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_PRIMARY;
    this.shades[idx] = shade & 0x3;
    this.fixedColors[idx] = 0;
  }

  setSecondary(vx, vy, vz, shade = SHADE_BASE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_SECONDARY;
    this.shades[idx] = shade & 0x3;
    this.fixedColors[idx] = 0;
  }

  setFixed(vx, vy, vz, hardwareHex) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (Number(hardwareHex) & 0xffffff) >>> 0;
  }

  box(x0, y0, z0, x1, y1, z1, channel, hexOrShade = 0) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = ax0 + vz * this.strideZ + yOff;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (channel === CH_EMPTY) {
            this.channels[idx] = CH_EMPTY;
            this.shades[idx] = 0;
            this.fixedColors[idx] = 0;
          } else if (channel === CH_FIXED) {
            this.channels[idx] = CH_FIXED;
            this.shades[idx] = SHADE_BASE;
            this.fixedColors[idx] = (Number(hexOrShade) & 0xffffff) >>> 0;
          } else {
            this.channels[idx] = channel;
            this.shades[idx] = hexOrShade & 0x3;
            this.fixedColors[idx] = 0;
          }
        }
      }
    }
  }

  octagonalShellBand(cx, cz, y0, y1, rx, rz, wallThick, channel, hexOrShade = 0) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const irx = Math.max(0, arx - wallThick);
    const irz = Math.max(0, arz - wallThick);
    const outerCut = Math.round((arx + arz) * 0.74);
    const innerCut = Math.round((irx + irz) * 0.74);

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outerCut) continue;
          const insideHollow =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= innerCut;
          if (insideHollow) {
            this.clear(cx + dx, vy, cz + dz);
          } else if (channel === CH_FIXED) {
            this.setFixed(cx + dx, vy, cz + dz, hexOrShade);
          } else if (channel === CH_SECONDARY) {
            this.setSecondary(cx + dx, vy, cz + dz, hexOrShade);
          } else {
            this.setPrimary(cx + dx, vy, cz + dz, hexOrShade);
          }
        }
      }
    }
  }

  pipingBorderBand(cx, cz, vy, rx, rz, channel = CH_SECONDARY) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const outerCut = Math.round((arx + arz) * 0.74);
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerCut) continue;
        if (adx !== arx && adz !== arz && adx + adz !== outerCut) continue;
        const sh = ((dx + dz + vy) & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
        if (channel === CH_PRIMARY) this.setPrimary(cx + dx, vy, cz + dz, sh);
        else this.setSecondary(cx + dx, vy, cz + dz, sh);
      }
    }
  }

  normalizeGroundBase() {
    let minVy = this.sy;
    for (let vy = 0; vy < this.sy; vy += 1) {
      const yOff = vy * this.strideY;
      let found = false;
      for (let i = 0; i < this.strideY; i += 1) {
        if (this.channels[yOff + i] !== CH_EMPTY) {
          found = true;
          break;
        }
      }
      if (found) {
        minVy = vy;
        break;
      }
    }
    if (minVy === 0 || minVy >= this.sy) return;

    for (let vy = minVy; vy < this.sy; vy += 1) {
      const srcBase = vy * this.strideY;
      const dstBase = (vy - minVy) * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        this.channels[dstBase + i] = this.channels[srcBase + i];
        this.shades[dstBase + i] = this.shades[srcBase + i];
        this.fixedColors[dstBase + i] = this.fixedColors[srcBase + i];
      }
    }
    for (let vy = this.sy - minVy; vy < this.sy; vy += 1) {
      const dstBase = vy * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        this.channels[dstBase + i] = CH_EMPTY;
        this.shades[dstBase + i] = 0;
        this.fixedColors[dstBase + i] = 0;
      }
    }
  }

  resolvePackedToken(vx, vy, vz, primaryHex, secondaryHex) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) {
      return 0;
    }
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    const ch = this.channels[idx];
    if (ch === CH_EMPTY) return 0;

    if (ch === CH_FIXED) {
      const col = this.fixedColors[idx] & 0xffffff;
      return ((2 << BUCKET_BIT_SHIFT) | col) >>> 0;
    }
    const baseHex = ch === CH_SECONDARY ? secondaryHex : primaryHex;
    const shaded = modulateHexShade(baseHex, this.shades[idx]);
    return ((1 << BUCKET_BIT_SHIFT) | shaded) >>> 0;
  }

  countChannels() {
    let primary = 0;
    let secondary = 0;
    let fixed = 0;
    for (let i = 0; i < this.channels.length; i += 1) {
      const ch = this.channels[i];
      if (ch === CH_PRIMARY) primary += 1;
      else if (ch === CH_SECONDARY) secondary += 1;
      else if (ch === CH_FIXED) fixed += 1;
    }
    return {
      primary,
      secondary,
      fixed,
      total: primary + secondary + fixed,
    };
  }
}

function unpackRgbFloat(hex) {
  return [
    ((hex >>> 16) & 0xff) / 255,
    ((hex >>> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

export function buildRouteCGreedyBuckets(grid, primaryHex, secondaryHex) {
  const dims = [grid.sx, grid.sy, grid.sz];
  const vs = grid.voxelSize;
  const originOffset = [-grid.sx * 0.5 * vs, 0, -grid.sz * 0.5 * vs];

  const buckets = [
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
  ];

  const maxMaskLen = Math.max(grid.sx * grid.sy, grid.sy * grid.sz, grid.sz * grid.sx);
  const mask = new Uint32Array(maxMaskLen);
  const x = [0, 0, 0];
  const qVec = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];

  for (let d = 0; d < 3; d += 1) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    qVec[0] = 0;
    qVec[1] = 0;
    qVec[2] = 0;
    qVec[d] = 1;

    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];

    for (x[d] = -1; x[d] < dimD; ) {
      let n = 0;
      let anyFace = false;

      for (x[v] = 0; x[v] < dimV; x[v] += 1) {
        for (x[u] = 0; x[u] < dimU; x[u] += 1) {
          const a = x[d] >= 0 ? grid.resolvePackedToken(x[0], x[1], x[2], primaryHex, secondaryHex) : 0;
          const b =
            x[d] < dimD - 1
              ? grid.resolvePackedToken(x[0] + qVec[0], x[1] + qVec[1], x[2] + qVec[2], primaryHex, secondaryHex)
              : 0;
          if ((a !== 0) === (b !== 0)) {
            mask[n] = 0;
          } else if (a !== 0) {
            mask[n] = a;
            anyFace = true;
          } else {
            mask[n] = (b | NEG_FACE_BIT) >>> 0;
            anyFace = true;
          }
          n += 1;
        }
      }

      x[d] += 1;
      if (!anyFace) continue;

      n = 0;
      for (let j = 0; j < dimV; j += 1) {
        for (let i = 0; i < dimU; ) {
          const tok = mask[n];
          if (tok === 0) {
            i += 1;
            n += 1;
            continue;
          }

          let w = 1;
          while (i + w < dimU && mask[n + w] === tok) {
            w += 1;
          }

          let h = 1;
          let done = false;
          while (j + h < dimV) {
            const rowBase = n + h * dimU;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== tok) {
                done = true;
                break;
              }
            }
            if (done) break;
            h += 1;
          }

          const isNeg = (tok & NEG_FACE_BIT) !== 0;
          const bucketCode = (tok >>> BUCKET_BIT_SHIFT) & 0x3;
          const matIdx = bucketCode === 2 ? 1 : 0;
          const hex = tok & 0xffffff;
          const [cr, cg, cb] = unpackRgbFloat(hex);

          x[u] = i;
          x[v] = j;
          du[0] = 0;
          du[1] = 0;
          du[2] = 0;
          dv[0] = 0;
          dv[1] = 0;
          dv[2] = 0;
          du[u] = w;
          dv[v] = h;

          const bucket = buckets[matIdx];
          const baseV = bucket.vertCount;

          const p0x = originOffset[0] + x[0] * vs;
          const p0y = originOffset[1] + x[1] * vs;
          const p0z = originOffset[2] + x[2] * vs;

          const corners = [
            [p0x, p0y, p0z],
            [p0x + du[0] * vs, p0y + du[1] * vs, p0z + du[2] * vs],
            [p0x + (du[0] + dv[0]) * vs, p0y + (du[1] + dv[1]) * vs, p0z + (du[2] + dv[2]) * vs],
            [p0x + dv[0] * vs, p0y + dv[1] * vs, p0z + dv[2] * vs],
          ];

          const nx = isNeg ? -qVec[0] : qVec[0];
          const ny = isNeg ? -qVec[1] : qVec[1];
          const nz = isNeg ? -qVec[2] : qVec[2];

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            bucket.normals.push(nx, ny, nz);
            bucket.colors.push(cr, cg, cb);
          }

          if (!isNeg) {
            bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          } else {
            bucket.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          }
          bucket.vertCount += 4;
          bucket.quadCount += 1;

          for (let l = 0; l < h; l += 1) {
            const clearRow = n + l * dimU;
            for (let k = 0; k < w; k += 1) {
              mask[clearRow + k] = 0;
            }
          }

          i += w;
          n += w;
        }
      }
    }
  }

  return buckets;
}

export function buildRouteCVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  const primaryDyeHex = parseDyeHex(ctx && ctx.primaryDyeHex, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(ctx && ctx.secondaryDyeHex, spec.defaultSecondaryHex);
  const channelCounts = grid.countChannels();
  const buckets = buildRouteCGreedyBuckets(grid, primaryDyeHex, secondaryDyeHex);

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let pi = 0; pi < b.positions.length; pi += 3) {
      const px = b.positions[pi];
      const py = b.positions[pi + 1];
      const pz = b.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = new Uint16Array(b.indices);
    const matKey = ROUTE_C_SHARED_MATERIAL_KEYS[m];

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${spec.id}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: m === 1 ? 0.36 : 0.76,
        metalness: m === 1 ? 0.82 : 0.04,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${spec.id}:${matKey}`,
          })
        );
      }
    }

    const meshChild = {
      isObject3D: true,
      isMesh: true,
      name: `${spec.id}_${matKey}`,
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_primary_secondary',
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

    subMeshes.push({
      materialKey: matKey,
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_primary_secondary',
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const dyeableMesh = subMeshes.find((s) => s.channelRole === 'dyeable_primary_secondary') || null;
  const fixedMesh = subMeshes.find((s) => s.channelRole === 'fixed_trim') || null;

  const dyeState = {
    primaryDyeHex,
    secondaryDyeHex,
    primaryVoxelCount: channelCounts.primary,
    secondaryVoxelCount: channelCounts.secondary,
    fixedHardwareVoxelCount: channelCounts.fixed,
    dyeableColorsSnapshot: dyeableMesh ? Array.from(dyeableMesh.colors.slice(0, 24)) : [],
    fixedColorsSnapshot: fixedMesh ? Array.from(fixedMesh.colors) : [],
  };

  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: channelCounts.total,
    vertexCount: totalVertices,
    quadCount: totalQuads,
    drawCalls,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 10000) / 10000 : 0,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 10000) / 10000 : 0,
  };

  let disposed = false;
  let cancelScopeHook = null;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: spec.id,
    assetId: spec.id,
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    domain: 'wardrobe',
    hybridRenderHints: spec.hybridRenderHints,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    dyeState,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: grid.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...ROUTE_C_SHARED_MATERIAL_KEYS],
    userData: {
      assetId: spec.id,
      slot: spec.slot,
      shellLayer: spec.shellLayer,
      shellOffsetMeters: spec.shellOffsetMeters,
      hybridRenderHints: spec.hybridRenderHints,
      dyeState,
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (typeof cancelScopeHook === 'function') {
        const fn = cancelScopeHook;
        cancelScopeHook = null;
        fn();
      }

      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          h.release();
        }
      }
      retainedHandles.length = 0;

      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') {
          geom.dispose();
        }
      }
      ownedGeometries.length = 0;

      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
      ownedMaterials.length = 0;

      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    cancelScopeHook = scope.onDispose(() => {
      cancelScopeHook = null;
      object3D.dispose();
    });
  }

  return Object.freeze({
    assetId: spec.id,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
