/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/alpineVoxelEngine.js
 * V2 VoxelCraftKernel subarctic botanical & highland geological sculpting engine,
 * snow-over-foliage multi-lobe conifer bough helpers, 26-neighbor Baked Vertex AO mesher,
 * 6-neighbor BFS zero-floating verifier, and C10 `BiomeAndLandformBase` descriptor factory
 * for `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Strict 4-level import isolation & hygiene:
 * - Only imports `../../../../core/VoxelCraftKernel.js`,
 *   `../../../../registry/PolymorphicBaseClasses.js`, and `../../../../contracts/validators.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 * - Zero top-level Three.js instantiation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const MAT_MATTE = 1;
export const MAT_EMISSIVE = 2;

export const ALPINE_SINGLE_MAT_KEYS = Object.freeze(['alpine_flora_vertex_matte']);
export const ALPINE_DUAL_MAT_KEYS = Object.freeze([
  'alpine_flora_vertex_matte',
  'alpine_ice_thermal_emissive',
]);

/**
 * 29-pigment subarctic alpine snowline, conifer needle, weathered lichen-rock,
 * and geothermal mineral palette.
 */
export const ALPINE_PALETTE = Object.freeze({
  snowFresh: 0xf6faff,
  snowPacked: 0xdbe7f3,
  frostRime: 0xc0d4e8,
  icePale: 0x95cfec,
  iceDeepBlue: 0x4b99c7,
  steamMist: 0xe6eef6,

  needleShadow: 0x1c402e,
  needleMid: 0x2c6045,
  needleSpruce: 0x3e7d5e,
  needleBright: 0x4ea66e,
  mossGreen: 0x588e3e,
  mossTender: 0x7cb048,
  larchGold: 0xc4943e,
  larchSunGold: 0xf0be44,
  sageFrost: 0x6f9680,

  barkDark: 0x3b2a21,
  barkLenticel: 0x241913,
  barkMid: 0x5c4333,
  birchWhite: 0xe2dcd0,
  birchCream: 0xf0ebe0,
  tussockStraw: 0xc2a25c,

  rockBasalt: 0x373d46,
  rockGranite: 0x5b6470,
  rockSlate: 0x7e8896,
  mossRustRed: 0xa4462c,
  lichenOchre: 0xcf9234,
  berryCrimson: 0xcf3646,
  flowerViolet: 0x9e6cb8,
  sulfurGold: 0xe8bc36,
  thermalGlow: 0xffb04a,
});

export function hashAlp3(x, y, z, seed = 1002) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Grounded V2 micro-voxel sculpting canvas backed directly by `VoxelCraftGrid`
 * (`vy = 0` strictly resting on `y = 0.00m`).
 */
export class AlpineVoxelVolume extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.048, maxBuckets = 1) {
    const matKeys = maxBuckets <= 1 ? [...ALPINE_SINGLE_MAT_KEYS] : [...ALPINE_DUAL_MAT_KEYS];
    super(sx, sy, sz, {
      voxelSizeMeters: voxelSize,
      materialKeys: matKeys,
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.maxBuckets = maxBuckets <= 1 ? 1 : 2;
  }

  _normMat(matBucket) {
    if (this.maxBuckets <= 1) return 1;
    if (matBucket === MAT_EMISSIVE || matBucket === 'alpine_ice_thermal_emissive') return 2;
    return 1;
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    if (!hexColor) {
      this.clear(vx, vy, vz);
      return;
    }
    super.set(vx, vy, vz, hexColor, this._normMat(matBucket));
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.dimX - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.dimY - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.dimZ - 1, Math.max(z0, z1) | 0);
    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.clear(vx, vy, vz);
        }
      }
    }
    return this;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const m = this._normMat(matBucket);
    if (typeof colorOrFn === 'function') {
      const ax0 = Math.max(0, Math.min(x0, x1) | 0);
      const ay0 = Math.max(0, Math.min(y0, y1) | 0);
      const az0 = Math.max(0, Math.min(z0, z1) | 0);
      const ax1 = Math.min(this.dimX - 1, Math.max(x0, x1) | 0);
      const ay1 = Math.min(this.dimY - 1, Math.max(y0, y1) | 0);
      const az1 = Math.min(this.dimZ - 1, Math.max(z0, z1) | 0);
      for (let vy = ay0; vy <= ay1; vy += 1) {
        for (let vz = az0; vz <= az1; vz += 1) {
          for (let vx = ax0; vx <= ax1; vx += 1) {
            const c = colorOrFn(vx, vy, vz);
            if (c === 0) this.clear(vx, vy, vz);
            else if (c !== null && c !== undefined) super.set(vx, vy, vz, c, m);
          }
        }
      }
      return this;
    }
    return super.box(x0, y0, z0, x1, y1, z1, colorOrFn, m);
  }
}

/* ============================================================================
 * V2 Morphological Polish, Grounded Alpine Pads, Tapered Trunks & Snow Boughs
 * ========================================================================== */

export function polishAlpineCraftGrid(vol, options = {}) {
  const ySmoothStart = Math.max(1, options.ySmoothStart ?? 2);
  const passes = options.passes ?? 1;

  for (let pass = 0; pass < passes; pass += 1) {
    const changes = [];
    for (let y = ySmoothStart; y < vol.dimY - 1; y += 1) {
      for (let z = 1; z < vol.dimZ - 1; z += 1) {
        for (let x = 1; x < vol.dimX - 1; x += 1) {
          const cur = vol.get(x, y, z);
          let n = 0;
          let donor = 0;
          const v0 = vol.get(x - 1, y, z); if (v0) { n += 1; donor = v0; }
          const v1 = vol.get(x + 1, y, z); if (v1) { n += 1; donor = v1; }
          const v2 = vol.get(x, y - 1, z); if (v2) { n += 1; donor = v2; }
          const v3 = vol.get(x, y + 1, z); if (v3) { n += 1; donor = v3; }
          const v4 = vol.get(x, y, z - 1); if (v4) { n += 1; donor = v4; }
          const v5 = vol.get(x, y, z + 1); if (v5) { n += 1; donor = v5; }
          if (cur === 0 && n >= 4) {
            changes.push([x, y, z, donor]);
          } else if (cur !== 0 && n <= 1 && options.shaveBurrs !== false) {
            changes.push([x, y, z, 0]);
          }
        }
      }
    }
    for (let i = 0; i < changes.length; i += 1) {
      const [x, y, z, val] = changes[i];
      vol.cells[vol._idx(x, y, z)] = val;
    }
  }
  vol.pruneFloatingVoxels({ policy: 'ground' });
}

/**
 * Sculpts a clean octagonal snowdrift, permafrost moss, and slate-gravel ground pad
 * at `vy = 0..1` (planar greedy-friendly zones, zero checkerboard noise, >= 8 ground tones).
 */
export function stampAlpineGroundPad(vol, cx, cz, rx, rz, pal = ALPINE_PALETTE, seed = 11) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const nx = Math.abs(dx) / Math.max(1, rx);
      const nz = Math.abs(dz) / Math.max(1, rz);
      const manhattan = nx + nz;
      if (nx > 1 || nz > 1 || manhattan > 1.42) continue;

      const vx = cx + dx;
      const vz = cz + dz;
      let col = pal.snowFresh;
      if (manhattan > 1.15 || nx > 0.82 || nz > 0.82) {
        const q = (dx >= 0 ? 1 : 0) + (dz >= 0 ? 2 : 0) + (seed & 1);
        col = q === 0 ? pal.rockSlate
          : q === 1 ? pal.mossRustRed
            : q === 2 ? pal.mossGreen
              : q === 3 ? pal.lichenOchre
                : pal.frostRime;
      } else if (manhattan > 0.72) {
        col = dx < 0 ? pal.frostRime : pal.snowPacked;
      }
      vol.set(vx, 0, vz, col);
    }
  }
  const irx = Math.max(2, Math.floor(rx * 0.45));
  const irz = Math.max(2, Math.floor(rz * 0.45));
  vol.box(cx - irx, 1, cz - irz, cx + irx, 1, cz + irz, pal.snowFresh);
  vol.set(cx - Math.max(2, rx - 1), 0, cz, pal.rockBasalt);
  vol.set(cx + Math.max(2, rx - 1), 0, cz, pal.rockGranite);
  vol.set(cx, 0, cz - Math.max(2, rz - 1), pal.mossTender);
  vol.set(cx, 0, cz + Math.max(2, rz - 1), pal.barkDark);
}

/**
 * Sculpts a V2 curved, tapered alpine trunk (`sculptTaperedSpine`) with 4 gripping
 * root buttresses, bark fissures, frost rime windward crust, and ochre lichen accents.
 */
export function stampAlpineTrunk(vol, cx, cz, y0, y1, baseRadius, pal = ALPINE_PALETTE, options = {}) {
  const barkA = options.barkPrimary ?? pal.barkDark;
  const barkB = options.barkSecondary ?? pal.barkMid;
  const leanX = options.leanX ?? 0;
  const leanZ = options.leanZ ?? 0;
  const midCurveX = options.midCurveX ?? leanX * 0.44;
  const midCurveZ = options.midCurveZ ?? leanZ * 0.44;
  const r0 = Math.max(1.22, baseRadius);
  const rMid = Math.max(1.14, r0 * 0.8);
  const rTop = Math.max(1.08, r0 * 0.68);
  const yMid = Math.round(y0 + (y1 - y0) * 0.48);

  if (y0 <= 3) {
    const rootSpread = Math.round(r0 * 1.7 + 2);
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      vol.sculptTaperedSpine(
        [
          { x: cx + dx * rootSpread, y: 0, z: cz + dz * rootSpread, r: 0.78, color: barkA },
          { x: cx + dx * 1.4, y: y0 + 2, z: cz + dz * 1.4, r: 1.0, color: barkB },
          { x: cx, y: y0 + 4, z: cz, r: r0 * 0.88, color: barkA },
        ],
        { stepsPerSeg: 7, matKey: 1 }
      );
    }
  }

  const isBirch = barkA === pal.birchWhite || barkA === pal.birchCream;
  vol.sculptTaperedSpine(
    [
      { x: cx, y: y0, z: cz, r: r0 },
      { x: cx + midCurveX, y: yMid, z: cz + midCurveZ, r: rMid },
      { x: cx + leanX, y: y1, z: cz + leanZ, r: rTop },
    ],
    {
      stepsPerSeg: Math.max(16, Math.ceil((y1 - y0) * 0.55)),
      matKey: 1,
      colorFn: (vx, vy, vz) => {
        if (isBirch) {
          if (vy % 8 === 0 && ((vx + vz) & 1) === 0) return pal.barkLenticel;
          if (vy < y0 + 3) return pal.barkDark;
          return vx < cx + midCurveX ? pal.birchCream : pal.birchWhite;
        }
        if (vy % 12 === 0 && vx <= cx) return pal.lichenOchre;
        if (vx < cx - 1 && vy > y0 + 5 && vy % 8 === 0) return pal.frostRime;
        return ((vy >> 3) & 1) === 0 ? barkA : barkB;
      },
    }
  );
}

/**
 * Sculpts a clean beveled octagonal snow-covered conifer bough whorl:
 * - Greedy-meshable planar zones keep conifer vertices strictly inside `2,200-4,650v`
 * - Lower needle underside (`leafDark -> leafLight`) clearly exposed on `-Y` faces
 * - Upper stepped white snow cap (`frostRime -> snowFresh`) resting cleanly above
 * - Optional hanging pale/deep-blue frost icicles at cardinal bough tips.
 */
export function stampSnowLayeredBough(
  vol,
  cx,
  baseVy,
  cz,
  radius,
  pal = ALPINE_PALETTE,
  options = {}
) {
  const leafDark = options.leafDark ?? pal.needleShadow;
  const leafMid = options.leafMid ?? pal.needleSpruce;
  const leafLight = options.leafLight ?? pal.needleBright;
  const snowHeavy = options.snowHeavy !== false;
  const rimeIcicles = options.icicles === true;

  if (typeof options.trunkX === 'number' && typeof options.trunkZ === 'number') {
    vol.sculptTaperedSpine(
      [
        { x: options.trunkX, y: baseVy, z: options.trunkZ, r: 1.12, color: pal.barkDark },
        { x: cx, y: baseVy, z: cz, r: 1.0, color: pal.barkMid },
      ],
      { stepsPerSeg: 8, matKey: 1 }
    );
  }

  const r = Math.max(2, Math.round(radius));
  const maxMan = r + Math.max(1, Math.floor(r * 0.55));
  const rCrown = Math.max(1, Math.floor(r * 0.52));

  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const manhattan = ax + az;
      if (manhattan > maxMan) continue;

      const vx = Math.round(cx + dx);
      const vz = Math.round(cz + dz);
      const isOuterRim = ax === r || az === r || manhattan === maxMan;

      // 1. Lower evergreen/larch needle layer (bright outer rim + rich mid-green underside)
      const needleCol = isOuterRim ? leafLight : (ax <= 1 && az <= 1 ? leafDark : leafMid);
      vol.set(vx, baseVy, vz, needleCol);

      // 2. Clean stepped upper snow blanket
      if (!isOuterRim || snowHeavy) {
        const snowCol = isOuterRim ? pal.frostRime : pal.snowFresh;
        vol.set(vx, baseVy + 1, vz, snowCol);
        if (snowHeavy && ax <= rCrown && az <= rCrown) {
          vol.set(vx, baseVy + 2, vz, pal.snowFresh);
        }
      }
    }
  }

  if (rimeIcicles && baseVy >= 4) {
    for (const [ox, oz, col] of [[r, 0, pal.icePale], [-r, 0, pal.iceDeepBlue], [0, r, pal.icePale], [0, -r, pal.iceDeepBlue]]) {
      const ix = Math.round(cx + ox);
      const iz = Math.round(cz + oz);
      if (vol.isSolid(ix, baseVy, iz)) {
        vol.set(ix, baseVy - 1, iz, col);
      }
    }
  }
}

/**
 * Sculpts an angular stratified highland crag / boulder mass with clean beveled facets,
 * stepped geological terrace setbacks, rust-red & green moss ledges, and wind-packed snow caps.
 */
export function stampWeatheredRockBlock(
  vol,
  x0,
  y0,
  z0,
  x1,
  y1,
  z1,
  pal = ALPINE_PALETTE,
  options = {}
) {
  const snowCap = options.snowCap !== false;
  const mossRich = options.mossRich !== false;
  const spanY = Math.max(1, y1 - y0);
  const taperSteps = options.taperSteps ?? (spanY >= 8 ? 2 : spanY >= 4 ? 1 : 0);

  for (let vy = y0; vy <= y1; vy += 1) {
    const tY = (vy - y0) / spanY;
    const inset = Math.min(taperSteps, Math.floor(tY * (taperSteps + 0.85)));
    const ax0 = x0 + inset;
    const ax1 = x1 - inset;
    const az0 = z0 + inset;
    const az1 = z1 - inset;
    if (ax0 > ax1 || az0 > az1) continue;

    const w = ax1 - ax0;
    const d = az1 - az0;
    const bevel = Math.min(2, Math.floor(Math.min(w, d) * 0.25));
    const strata = Math.floor((vy - y0) / 3) % 3;
    const rockCol = strata === 0 ? pal.rockBasalt : strata === 1 ? pal.rockGranite : pal.rockSlate;

    for (let vz = az0; vz <= az1; vz += 1) {
      for (let vx = ax0; vx <= ax1; vx += 1) {
        const dxEdge = Math.min(vx - ax0, ax1 - vx);
        const dzEdge = Math.min(vz - az0, az1 - vz);
        if (bevel > 0 && dxEdge + dzEdge < bevel) continue;

        let col = rockCol;
        if (snowCap && vy === y1) {
          col = (dxEdge === 0 || dzEdge === 0) ? pal.snowPacked : pal.snowFresh;
        } else if (mossRich && vy === y1 - 1 && vx >= (ax0 + ax1) * 0.5) {
          col = vz >= (az0 + az1) * 0.5 ? pal.mossRustRed : pal.mossGreen;
        } else if (mossRich && vy === y0 + 1 && vz === az0) {
          col = pal.lichenOchre;
        }
        vol.set(vx, vy, vz, col);
      }
    }
  }
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & V2 Baked-AO Visual Handle Builder
 * ========================================================================== */

export function countUnsupportedFloatingVoxels(vol) {
  const dimX = vol.dimX ?? vol.sx;
  const dimY = vol.dimY ?? vol.sy;
  const dimZ = vol.dimZ ?? vol.sz;
  const raw = vol.cells ?? vol.colors;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < dimZ; vz += 1) {
    const row = vz * strideZ;
    for (let vx = 0; vx < dimX; vx += 1) {
      const idx = row + vx;
      if (raw[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / strideY);
    const rem = cur - vy * strideY;
    const vz = Math.floor(rem / strideZ);
    const vx = rem - vz * strideZ;

    if (vx > 0 && raw[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < dimX && raw[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && raw[cur - strideZ] !== 0 && !visited[cur - strideZ]) { visited[cur - strideZ] = 1; queue[tail++] = cur - strideZ; }
    if (vz + 1 < dimZ && raw[cur + strideZ] !== 0 && !visited[cur + strideZ]) { visited[cur + strideZ] = 1; queue[tail++] = cur + strideZ; }
    if (vy > 0 && raw[cur - strideY] !== 0 && !visited[cur - strideY]) { visited[cur - strideY] = 1; queue[tail++] = cur - strideY; }
    if (vy + 1 < dimY && raw[cur + strideY] !== 0 && !visited[cur + strideY]) { visited[cur + strideY] = 1; queue[tail++] = cur + strideY; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (raw[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

export function pruneAndVerifyAlpineFloatingVoxels(vol) {
  const res = vol.pruneFloatingVoxels({ policy: 'ground' });
  return typeof res === 'number' ? res : (res?.pruned ?? 0);
}

export function buildAlpineVisualHandle(assetId, vol, ctx = {}, maxBuckets = 1) {
  const prunedFloatingVoxels = pruneAndVerifyAlpineFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(ctx?.lodLevel) || 0)));

  const craftHandle = buildCraftAssetHandle(assetId, vol, {
    lodLevel,
    aoStrength: 0.88,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  const scope = ctx && typeof ctx.scope === 'object' && !ctx.scope.disposed ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const matKeys = maxBuckets <= 1 ? ALPINE_SINGLE_MAT_KEYS : ALPINE_DUAL_MAT_KEYS;

  const obj = craftHandle.object3D;
  const origDispose = obj.dispose.bind(obj);
  const subMeshes = [];
  const shadedColors = new Set();

  for (let i = 0; i < obj.children.length; i += 1) {
    const child = obj.children[i];
    const buf = obj.buffers[i];
    const pos = child.geometry.attributes.position.array;
    const col = child.geometry.attributes.color.array;
    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
    for (let p = 0; p < pos.length; p += 3) {
      const x = pos[p];
      const y = pos[p + 1];
      const z = pos[p + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
    }
    for (let v = 0; v < col.length; v += 12) {
      const r = Math.round(col[v] * 255);
      const g = Math.round(col[v + 1] * 255);
      const b = Math.round(col[v + 2] * 255);
      shadedColors.add((r << 16) | (g << 8) | b);
    }

    let geomDisposed = false;
    child.geometry.isBufferGeometry = true;
    child.geometry.name = `${assetId}_geom_${child.materialKey}`;
    child.geometry.boundingBox = {
      min: { x: gMinX, y: gMinY === 0 ? 0 : gMinY, z: gMinZ },
      max: { x: gMaxX, y: gMaxY, z: gMaxZ },
    };
    Object.defineProperty(child.geometry, 'disposed', {
      get: () => geomDisposed,
      configurable: true,
    });
    child.geometry.dispose = () => {
      geomDisposed = true;
    };
    ownedGeometries.push(child.geometry);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(child.geometry, () => child.geometry.dispose(), `geom:${assetId}:${i}`)
      );
    }

    const matKey = child.materialKey;
    const isEmissive = matKey === 'alpine_ice_thermal_emissive';
    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: isEmissive ? 0.35 : 0.88,
        metalness: 0.04,
        emissiveIntensity: isEmissive ? 1.15 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(
          scope.retain(material, () => material.dispose(), `mat:${assetId}:${i}`)
        );
      }
    }
    child.material = material;
    child.name = `${assetId}_${matKey}`;

    if (buf) {
      subMeshes.push({
        materialKey: matKey,
        primitiveKind: 'greedy_voxel_quads',
        quadCount: buf.quadCount,
        vertexCount: buf.vertexCount,
        positions: buf.positions,
        normals: buf.normals,
        colors: buf.colors,
        indices: buf.indices,
      });
    }
  }

  const minY = craftHandle.bounds.min.y;
  const maxY = craftHandle.bounds.max.y;
  const voxelStats = {
    gridDimensions: { sx: vol.dimX, sy: vol.dimY, sz: vol.dimZ },
    voxelSizeMeters: vol.voxelSizeMeters,
    solidVoxels: craftHandle.stats.solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: craftHandle.stats.vertexCount,
    triangleCount: craftHandle.stats.triangleCount,
    quadCount: craftHandle.stats.quadCount,
    drawCalls: craftHandle.stats.drawCalls,
    distinctColors: Math.max(craftHandle.stats.distinctColorCount, shadedColors.size),
    hasBakedAO: true,
    craftTier: 'v2_sculpted',
    boundsMinY: Number.isFinite(minY) ? (Math.round(minY * 10000) / 10000) || 0 : 0,
    boundsMaxY: Number.isFinite(maxY) ? (Math.round(maxY * 10000) / 10000) || 0 : 0,
  };

  let disposed = false;
  obj.isGroup = true;
  obj.name = assetId;
  obj.domain = 'flora';
  obj.position = { x: 0, y: 0, z: 0 };
  obj.rotation = { x: 0, y: 0, z: 0 };
  obj.scale = { x: 1, y: 1, z: 1 };
  obj.voxelStats = voxelStats;
  obj.mesh = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    voxelSizeMeters: vol.voxelSizeMeters,
    totalQuads: craftHandle.stats.quadCount,
    totalVertices: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    subMeshes,
  };
  obj.sharedMaterialKeys = [...matKeys];
  obj.userData = {
    ...obj.userData,
    assetId,
    domain: 'flora',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    voxelStats,
    disposed: false,
  };
  obj.dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const h of retainedHandles) {
      if (h && typeof h.release === 'function' && !h.disposed) h.release();
    }
    retainedHandles.length = 0;
    for (const geom of ownedGeometries) {
      if (geom && typeof geom.dispose === 'function') geom.dispose();
    }
    ownedGeometries.length = 0;
    for (const mat of ownedMaterials) {
      if (mat && typeof mat.dispose === 'function') mat.dispose();
    }
    ownedMaterials.length = 0;
    subMeshes.length = 0;
    origDispose();
    obj.userData.disposed = true;
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    object3D: obj,
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      obj.dispose();
      craftHandle.dispose();
    },
  });
}

/* ============================================================================
 * C10 Alpine Flora & Highland Geology V2 Descriptor Factory
 * ========================================================================== */

export function createAlpineFloraDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const vs = spec.voxelSize ?? (spec.category === 'flora' ? 0.026 : 0.048);
  const halfW = Math.round(spec.sx * 0.5 * vs * 10000) / 10000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 10000) / 10000;
  const maxTopY = Math.round(spec.sy * vs * 10000) / 10000;
  const maxBuckets = cap.maxDrawCalls <= 1 ? 1 : (spec.usesEmissive ? 2 : 1);
  const matKeys = maxBuckets === 1 ? ALPINE_SINGLE_MAT_KEYS : ALPINE_DUAL_MAT_KEYS;
  const declaredVertices = Math.min(spec.declaredVertices ?? cap.maxVertices, cap.maxVertices);

  const i18nKey = `pack.c10.flora.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.flora.${spec.id}.lore`;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: spec.isSolid ? 1 : 2,
      isTrigger: !spec.isSolid,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.isSolid ? 'alpine_solid_obstacle' : 'alpine_foliage_sway',
      bounds: Object.freeze({
        min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
        max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
      }),
    }),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([matKeys[0]]),
    fixedMaterialIds: Object.freeze([matKeys[matKeys.length - 1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(spec.declaredPrimitives ?? 48, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: maxBuckets,
    sharedMaterialKeys: matKeys,
    instanced: spec.category === 'flora',
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['alpine_snowline', 'highland_crag']),
    climateTags: Object.freeze(['subarctic_alpine', 'cold_windy']),
    cultureTags: Object.freeze(['polity_ironthorn', 'polity_copperanvil']),
    hubAnchorTag: 'capital_ironthorn_frostgate',
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  function buildVisual(ctx = {}) {
    const vol = new AlpineVoxelVolume(spec.sx, spec.sy, spec.sz, vs, maxBuckets);
    spec.sculptFn(vol, ALPINE_PALETTE, ctx);
    return buildAlpineVisualHandle(spec.id, vol, ctx, maxBuckets);
  }

  function createInstance() {
    return new BiomeAndLandformBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipe.recipeId,
      biomeKey: 'alpine_snowline',
      elevationRange: [12.0, 38.0],
      moistureRange: [0.25, 0.65],
      temperatureRange: [0.05, 0.32],
      topTurfPalette: [ALPINE_PALETTE.snowFresh, ALPINE_PALETTE.snowPacked, ALPINE_PALETTE.mossRustRed],
      subSoilPalette: [ALPINE_PALETTE.barkDark, ALPINE_PALETTE.rockGranite],
      cliffStrataPalette: [ALPINE_PALETTE.rockBasalt, ALPINE_PALETTE.rockGranite, ALPINE_PALETTE.rockSlate],
      weatherPreference: 'snow_flurry',
      ambientMood: 'highland_wind',
      floraTypes: [spec.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.14) * Math.cos(wz * 0.14) * 0.15 * 10000) / 10000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.setVoxel === 'function') {
          painter.setVoxel(Math.round(wx), Math.round(wy), Math.round(wz), ALPINE_PALETTE.snowFresh);
        }
      },
    });
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'flora',
    baseClass: 'BiomeAndLandformBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: false,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance,
    buildVisual,
  });
}

export { lerpColorHex, packColorHex, shadeColorHex };
