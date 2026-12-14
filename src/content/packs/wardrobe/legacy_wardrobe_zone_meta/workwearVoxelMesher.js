/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/workwearVoxelMesher.js
 * Zero-dependency 3D stepped micro-voxel garment grid, dual-channel dynamic dye baker,
 * fixed hardware channel isolator, 6-BFS connectivity counter, and 2-bucket greedy quad mesher
 * for Wave 7 Round C7 Agent 3 (`pack_c7_legacy_wardrobe_zone_meta`, domain: 'wardrobe').
 *
 * Strict compliance:
 * - Zero external package imports and zero core engine/world/systems/i18n imports.
 * - Zero Unicode emoji, zero middle-dot separators, and zero smooth geometry tokens.
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_BASE = 0;
export const SHADE_DARK = 1;
export const SHADE_LIGHT = 2;

export const WORKWEAR_SHARED_MATERIAL_KEYS = Object.freeze([
  'wardrobe_c7_workwear_fabric_shared',
  'wardrobe_c7_workwear_hardware_shared',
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

export function modulateShadeHex(hex, shadeTier = SHADE_BASE) {
  let factor = 1.0;
  if (shadeTier === SHADE_DARK) factor = 0.78;
  else if (shadeTier === SHADE_LIGHT) factor = 1.16;
  else return (hex & 0xffffff) >>> 0;

  const r = Math.max(2, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(2, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(2, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class WorkwearVoxelGrid {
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
    this.opCount = 0;
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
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
    if (channel !== CH_EMPTY) {
      this.opCount += 1;
    }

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

  /**
   * Stamps a hollow stepped octagonal garment shell band between y0..y1 (inclusive).
   */
  octagonalShellBand(cx, cz, y0, y1, rx, rz, wallThick, channel, hexOrShade = 0) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const thick = Math.max(1, wallThick | 0);
    const outerCut = arx + arz - Math.max(2, Math.floor(Math.min(arx, arz) * 0.45));
    const irx = Math.max(0, arx - thick);
    const irz = Math.max(0, arz - thick);
    const innerCut = irx + irz - Math.max(1, Math.floor(Math.min(irx, irz) * 0.45));

    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    if (ay0 > ay1) return;
    this.opCount += 2;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = Math.max(0, cz - arz); vz <= Math.min(this.sz - 1, cz + arz); vz += 1) {
        const dz = Math.abs(vz - cz);
        for (let vx = Math.max(0, cx - arx); vx <= Math.min(this.sx - 1, cx + arx); vx += 1) {
          const dx = Math.abs(vx - cx);
          if (dx + dz > outerCut) continue;
          const insideInner =
            irx > 0 && irz > 0 && dx <= irx && dz <= irz && dx + dz <= innerCut;
          if (insideInner) continue;

          if (channel === CH_FIXED) {
            this.setFixed(vx, vy, vz, hexOrShade);
          } else if (channel === CH_SECONDARY) {
            this.setSecondary(vx, vy, vz, hexOrShade);
          } else if (channel === CH_PRIMARY) {
            this.setPrimary(vx, vy, vz, hexOrShade);
          }
        }
      }
    }
  }

  /**
   * Adds alternating light/dark stitched piping trim around an octagonal band at y.
   */
  stitchedPipingBand(cx, cz, y, rx, rz, channel = CH_SECONDARY) {
    if (y < 0 || y >= this.sy) return;
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const cut = arx + arz - Math.max(2, Math.floor(Math.min(arx, arz) * 0.45));
    this.opCount += 1;

    for (let vz = Math.max(0, cz - arz); vz <= Math.min(this.sz - 1, cz + arz); vz += 1) {
      const dz = Math.abs(vz - cz);
      for (let vx = Math.max(0, cx - arx); vx <= Math.min(this.sx - 1, cx + arx); vx += 1) {
        const dx = Math.abs(vx - cx);
        if (dx + dz > cut) continue;
        const onEdge = dx === arx || dz === arz || dx + dz === cut;
        if (!onEdge) continue;
        const shade = ((vx + vz) & 1) === 0 ? SHADE_LIGHT : SHADE_DARK;
        if (channel === CH_PRIMARY) {
          this.setPrimary(vx, y, vz, shade);
        } else {
          this.setSecondary(vx, y, vz, shade);
        }
      }
    }
  }
}

function greedySweepMask(mask, uLen, vLen, emitQuad) {
  let n = 0;
  for (let j = 0; j < vLen; j += 1) {
    for (let i = 0; i < uLen; ) {
      const token = mask[n];
      if (token !== 0) {
        let w = 1;
        while (i + w < uLen && mask[n + w] === token) {
          w += 1;
        }
        let h = 1;
        let done = false;
        while (j + h < vLen && !done) {
          const rowBase = (j + h) * uLen + i;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowBase + k] !== token) {
              done = true;
              break;
            }
          }
          if (!done) h += 1;
        }
        emitQuad(i, j, w, h, token);
        for (let l = 0; l < h; l += 1) {
          const clearBase = (j + l) * uLen + i;
          for (let k = 0; k < w; k += 1) {
            mask[clearBase + k] = 0;
          }
        }
        i += w;
        n += w;
      } else {
        i += 1;
        n += 1;
      }
    }
  }
}

/**
 * Builds a pure-data handle for the 4 narrative slot-group zone atlas entries.
 */
export function buildZoneAtlasDataHandle(entry, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope : null;
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'WardrobeZoneAtlasDataNode',
    name: entry.id,
    assetId: entry.id,
    domain: 'wardrobe',
    zoneAtlasMeta: entry.zoneAtlasMeta,
    children: [],
    dispose() {
      disposed = true;
    },
  };
  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      disposed = true;
    });
  }
  return Object.freeze({
    assetId: entry.id,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  });
}

/**
 * Lazily compiles a WorkwearVoxelGrid into a 2-draw-call greedy micro-voxel BuiltAssetHandle
 * supporting dual-channel dynamic dyeing (primaryDyeHex/dyePrimary + secondaryDyeHex/dyeAccent)
 * while preserving fixed hardware colors invariant.
 */
export function buildWorkwearVisualHandle(spec, grid, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const scope = safeCtx.scope && typeof safeCtx.scope.retain === 'function' ? safeCtx.scope : null;
  const shared =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : null;

  const rawPrimary = safeCtx.primaryDyeHex ?? safeCtx.dyePrimary;
  const rawSecondary = safeCtx.secondaryDyeHex ?? safeCtx.dyeAccent ?? safeCtx.dyeSecondary;

  const primaryDyeHex = parseDyeHex(rawPrimary, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(rawSecondary, spec.defaultSecondaryHex);

  const { sx, sy, sz, voxelSize, strideZ, strideY, channels, shades, fixedColors } = grid;
  const total = sx * sy * sz;
  const tokens = new Uint32Array(total);
  const distinctColorSet = new Set();

  let countPrimary = 0;
  let countSecondary = 0;
  let countFixed = 0;

  for (let i = 0; i < total; i += 1) {
    const ch = channels[i];
    if (ch === CH_EMPTY) continue;

    let rgb = 0;
    let bucketId = 1;
    if (ch === CH_PRIMARY) {
      rgb = modulateShadeHex(primaryDyeHex, shades[i]);
      bucketId = 1;
      countPrimary += 1;
    } else if (ch === CH_SECONDARY) {
      rgb = modulateShadeHex(secondaryDyeHex, shades[i]);
      bucketId = 1;
      countSecondary += 1;
    } else {
      rgb = fixedColors[i] & 0xffffff;
      bucketId = 2;
      countFixed += 1;
    }
    distinctColorSet.add(rgb);
    tokens[i] = ((bucketId << BUCKET_BIT_SHIFT) | rgb) >>> 0;
  }

  const originX = -sx * 0.5 * voxelSize;
  const originZ = -sz * 0.5 * voxelSize;

  const buckets = [
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
  ];

  let minY = Infinity;
  let maxY = -Infinity;

  function pushQuad(token, p0, p1, p2, p3, nx, ny, nz) {
    const raw = (token & ~NEG_FACE_BIT) >>> 0;
    const bucketIdx = ((raw >>> BUCKET_BIT_SHIFT) & 0x3) - 1;
    const rgb = raw & 0xffffff;
    const b = buckets[bucketIdx === 1 ? 1 : 0];

    const r = ((rgb >>> 16) & 0xff) / 255;
    const g = ((rgb >>> 8) & 0xff) / 255;
    const bl = (rgb & 0xff) / 255;

    const base = b.vertCount;
    const pts = [p0, p1, p2, p3];
    for (let k = 0; k < 4; k += 1) {
      const pt = pts[k];
      b.positions.push(pt[0], pt[1], pt[2]);
      b.normals.push(nx, ny, nz);
      b.colors.push(r, g, bl);
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
    }
    b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    b.vertCount += 4;
    b.quadCount += 1;
  }

  function tokenAt(vx, vy, vz) {
    if (vx < 0 || vx >= sx || vy < 0 || vy >= sy || vz < 0 || vz >= sz) return 0;
    return tokens[vx + vz * strideZ + vy * strideY];
  }

  // Sweep 0: X planes (u = z, v = y)
  {
    const mask = new Uint32Array(sz * sy);
    for (let x = 0; x <= sx; x += 1) {
      let idx = 0;
      for (let y = 0; y < sy; y += 1) {
        for (let z = 0; z < sz; z += 1, idx += 1) {
          const a = tokenAt(x - 1, y, z);
          const b = tokenAt(x, y, z);
          if ((a !== 0) === (b !== 0)) mask[idx] = 0;
          else if (a !== 0) mask[idx] = a;
          else mask[idx] = (b | NEG_FACE_BIT) >>> 0;
        }
      }
      const px = originX + x * voxelSize;
      greedySweepMask(mask, sz, sy, (u, v, w, h, tok) => {
        const z0 = originZ + u * voxelSize;
        const z1 = originZ + (u + w) * voxelSize;
        const y0 = v * voxelSize;
        const y1 = (v + h) * voxelSize;
        if ((tok & NEG_FACE_BIT) === 0) {
          pushQuad(tok, [px, y0, z1], [px, y0, z0], [px, y1, z0], [px, y1, z1], 1, 0, 0);
        } else {
          pushQuad(tok, [px, y0, z0], [px, y0, z1], [px, y1, z1], [px, y1, z0], -1, 0, 0);
        }
      });
    }
  }

  // Sweep 1: Y planes (u = x, v = z)
  {
    const mask = new Uint32Array(sx * sz);
    for (let y = 0; y <= sy; y += 1) {
      let idx = 0;
      for (let z = 0; z < sz; z += 1) {
        for (let x = 0; x < sx; x += 1, idx += 1) {
          const a = tokenAt(x, y - 1, z);
          const b = tokenAt(x, y, z);
          if ((a !== 0) === (b !== 0)) mask[idx] = 0;
          else if (a !== 0) mask[idx] = a;
          else mask[idx] = (b | NEG_FACE_BIT) >>> 0;
        }
      }
      const py = y * voxelSize;
      greedySweepMask(mask, sx, sz, (u, v, w, h, tok) => {
        const x0 = originX + u * voxelSize;
        const x1 = originX + (u + w) * voxelSize;
        const z0 = originZ + v * voxelSize;
        const z1 = originZ + (v + h) * voxelSize;
        if ((tok & NEG_FACE_BIT) === 0) {
          pushQuad(tok, [x0, py, z1], [x1, py, z1], [x1, py, z0], [x0, py, z0], 0, 1, 0);
        } else {
          pushQuad(tok, [x0, py, z0], [x1, py, z0], [x1, py, z1], [x0, py, z1], 0, -1, 0);
        }
      });
    }
  }

  // Sweep 2: Z planes (u = x, v = y)
  {
    const mask = new Uint32Array(sx * sy);
    for (let z = 0; z <= sz; z += 1) {
      let idx = 0;
      for (let y = 0; y < sy; y += 1) {
        for (let x = 0; x < sx; x += 1, idx += 1) {
          const a = tokenAt(x, y, z - 1);
          const b = tokenAt(x, y, z);
          if ((a !== 0) === (b !== 0)) mask[idx] = 0;
          else if (a !== 0) mask[idx] = a;
          else mask[idx] = (b | NEG_FACE_BIT) >>> 0;
        }
      }
      const pz = originZ + z * voxelSize;
      greedySweepMask(mask, sx, sy, (u, v, w, h, tok) => {
        const x0 = originX + u * voxelSize;
        const x1 = originX + (u + w) * voxelSize;
        const y0 = v * voxelSize;
        const y1 = (v + h) * voxelSize;
        if ((tok & NEG_FACE_BIT) === 0) {
          pushQuad(tok, [x0, y0, pz], [x1, y0, pz], [x1, y1, pz], [x0, y1, pz], 0, 0, 1);
        } else {
          pushQuad(tok, [x1, y0, pz], [x0, y0, pz], [x0, y1, pz], [x1, y1, pz], 0, 0, -1);
        }
      });
    }
  }

  const subMeshes = [];
  const children = [];
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];

  let totalVertices = 0;
  let totalQuads = 0;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const matKey = WORKWEAR_SHARED_MATERIAL_KEYS[m];
    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray =
      b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      type: 'GreedyMicroVoxelBufferGeometry',
      name: `${spec.id}_${matKey}_geo`,
      attributes: {
        position: { itemSize: 3, count: b.vertCount, array: posArray },
        normal: { itemSize: 3, count: b.vertCount, array: normArray },
        color: { itemSize: 3, count: b.vertCount, array: colArray },
      },
      index: { itemSize: 1, count: idxArray.length, array: idxArray },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      const gpuBytes =
        posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength;
      retainedHandles.push(
        scope.retain(geometry, {
          id: `${spec.id}:geom:${m}`,
          kind: 'geometry',
          estimatedGpuBytes: gpuBytes,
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
        roughness: m === 1 ? 0.36 : 0.78,
        metalness: m === 1 ? 0.8 : 0.04,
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
            id: `${spec.id}:mat:${m}`,
            kind: 'material',
          })
        );
      }
    }

    const channelRole = m === 1 ? 'hardware_fixed' : 'dyeable_fabric';
    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${spec.id}_${matKey}`,
      channelRole,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      channelRole,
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
  }

  const dyeState = {
    primaryDyeHex,
    secondaryDyeHex,
    primaryVoxelCount: countPrimary,
    secondaryVoxelCount: countSecondary,
    fixedHardwareVoxelCount: countFixed,
    distinctColorCount: distinctColorSet.size,
  };

  const voxelStats = {
    voxelSizeMeters: voxelSize,
    solidVoxels: countPrimary + countSecondary + countFixed,
    distinctColorCount: distinctColorSet.size,
    vertexCount: totalVertices,
    quadCount: totalQuads,
    drawCalls: subMeshes.length,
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
      voxelSizeMeters: voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: subMeshes.length,
      subMeshes,
    },
    sharedMaterialKeys: [...WORKWEAR_SHARED_MATERIAL_KEYS],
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
        geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        mat.dispose();
      }
      ownedMaterials.length = 0;
      children.length = 0;
      subMeshes.length = 0;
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
