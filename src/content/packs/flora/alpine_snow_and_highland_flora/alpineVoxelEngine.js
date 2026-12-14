/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/alpineVoxelEngine.js
 * Micro-voxel botanical & geological sculpting engine, snow-over-foliage layered bough
 * helpers, 6-neighbor BFS zero-floating verifier, adaptive 1/2-bucket Greedy Quad Mesher,
 * and C10 `BiomeAndLandformBase` descriptor factory for `pack_c10_alpine_snow_and_highland_flora`.
 *
 * Strict 4-level import isolation & hygiene:
 * - Only imports `../../../../registry/PolymorphicBaseClasses.js` and `../../../../contracts/validators.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 * - Zero top-level Three.js instantiation.
 */

import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const MAT_MATTE = 0;
export const MAT_EMISSIVE = 1;

export const ALPINE_SINGLE_MAT_KEYS = Object.freeze(['alpine_flora_vertex_matte']);
export const ALPINE_DUAL_MAT_KEYS = Object.freeze([
  'alpine_flora_vertex_matte',
  'alpine_ice_thermal_emissive',
]);

/**
 * 25-pigment subarctic alpine snowline, conifer needle, weathered lichen-rock,
 * and geothermal mineral palette.
 */
export const ALPINE_PALETTE = Object.freeze({
  snowFresh: 0xf4f8fc,
  snowPacked: 0xdbe7f3,
  frostRime: 0xc0d4e8,
  icePale: 0x95cfec,
  iceDeepBlue: 0x4b99c7,
  steamMist: 0xe6eef6,

  needleShadow: 0x1a3a2a,
  needleMid: 0x28543d,
  needleSpruce: 0x3c6f58,
  mossGreen: 0x56843a,
  mossTender: 0x7aa846,
  larchGold: 0xa47c38,
  sageFrost: 0x6f907d,

  barkDark: 0x3b2a21,
  barkMid: 0x5c4333,
  birchWhite: 0xd8d2c7,
  tussockStraw: 0xb69958,

  rockBasalt: 0x373d46,
  rockGranite: 0x5b6470,
  rockSlate: 0x7e8896,
  mossRustRed: 0x9e442a,
  lichenOchre: 0xc98e32,
  berryCrimson: 0xc93644,
  flowerViolet: 0x9c6ab8,
  sulfurGold: 0xe6b935,
  thermalGlow: 0xffae47,
});

export function hashAlp3(x, y, z, seed = 1002) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Grounded 3D micro-voxel grid with vy = 0 strictly resting on y = 0.00m.
 */
export class AlpineVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.125) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    const total = this.sx * this.sy * this.sz;
    this.colors = new Uint32Array(total);
    this.materials = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vx + this.sx * (vz + this.sz * vy);
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.colors[this.idx(vx, vy, vz)];
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const i = this.idx(vx, vy, vz);
    if (!hexColor) {
      this.colors[i] = 0;
      this.materials[i] = 0;
      return;
    }
    this.colors[i] = hexColor >>> 0;
    this.materials[i] = matBucket & 1;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (c === 0) {
            this.colors[idx] = 0;
            this.materials[idx] = 0;
          } else if (c !== null && c !== undefined) {
            this.colors[idx] = c >>> 0;
            this.materials[idx] = matBucket & 1;
          }
          idx += 1;
        }
      }
    }
  }
}

/* ============================================================================
 * Layered Alpine Snow-on-Foliage & Weathered Highland Rock Helpers
 * ========================================================================== */

/**
 * Stamps an organic chamfered snow-and-rock ground root pad at vy = 0..1
 * ensuring `bounds.min.y === 0` and rich multi-tone ground transition.
 */
export function stampAlpineGroundPad(vol, cx, cz, rx, rz, pal = ALPINE_PALETTE, seed = 11) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const dist = Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz);
      if (dist > 1.32) continue;
      const vx = cx + dx;
      const vz = cz + dz;
      const h = hashAlp3(vx, 0, vz, seed) % 12;
      const groundTones = [
        pal.snowPacked,
        pal.snowFresh,
        pal.frostRime,
        pal.rockBasalt,
        pal.rockGranite,
        pal.rockSlate,
        pal.mossRustRed,
        pal.mossGreen,
        pal.mossTender,
        pal.lichenOchre,
        pal.barkDark,
        pal.icePale,
      ];
      const col = groundTones[h];
      vol.set(vx, 0, vz, col);
      if (dist <= 0.82 && (h & 1) === 0) {
        vol.set(vx, 1, vz, h === 2 ? pal.frostRime : (h === 6 ? pal.mossRustRed : pal.snowFresh));
      }
    }
  }
}

/**
 * Stamps a stepped micro-voxel tree trunk with root flares and weathered lichen bark.
 */
export function stampAlpineTrunk(vol, cx, cz, y0, y1, thickness, pal = ALPINE_PALETTE, options = {}) {
  const barkA = options.barkPrimary ?? pal.barkDark;
  const barkB = options.barkSecondary ?? pal.barkMid;
  const leanX = options.leanX ?? 0;
  const leanZ = options.leanZ ?? 0;
  const span = Math.max(1, y1 - y0);

  let prevOx = 0;
  let prevOz = 0;
  for (let vy = y0; vy <= y1; vy += 1) {
    const t = (vy - y0) / span;
    const ox = Math.round(leanX * t);
    const oz = Math.round(leanZ * t);
    if (vy > y0 && (ox !== prevOx || oz !== prevOz)) {
      vol.set(cx + prevOx, vy, cz + prevOz, barkA);
      vol.set(cx + ox, vy, cz + prevOz, barkB);
    }
    prevOx = ox;
    prevOz = oz;
    const r = vy <= y0 + 1 ? thickness : Math.max(0, thickness - (t > 0.65 ? 1 : 0));

    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (r >= 2 && Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const h = hashAlp3(cx + ox + dx, vy, cz + oz + dz) % 6;
        const col = h === 0 ? pal.lichenOchre : (h === 1 ? pal.frostRime : ((h & 1) === 0 ? barkA : barkB));
        vol.set(cx + ox + dx, vy, cz + oz + dz, col);
      }
    }
  }

  // Root buttresses anchored onto vy=0..1
  for (const [rx, rz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    vol.box(
      cx + rx * (thickness + 1),
      0,
      cz + rz * (thickness + 1),
      cx + rx * thickness,
      1,
      cz + rz * thickness,
      barkA
    );
  }
}

/**
 * Stamps a 3D snow-covered conifer bough tier where the LOWER layer(s) expose
 * deep/mid/silver-green needles and the UPPER layer(s) carry thick stepped white snow & rime!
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
  const leafMid = options.leafMid ?? pal.needleMid;
  const leafLight = options.leafLight ?? pal.needleSpruce;
  const snowHeavy = options.snowHeavy !== false;
  const rimeIcicles = options.icicles === true;

  for (let dz = -radius; dz <= radius; dz += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const manhattan = Math.abs(dx) + Math.abs(dz);
      if (manhattan > radius + Math.max(1, Math.floor(radius * 0.45))) continue;
      const vx = cx + dx;
      const vz = cz + dz;
      const isEdge = Math.abs(dx) === radius || Math.abs(dz) === radius || manhattan >= radius + Math.floor(radius * 0.35);
      const h = hashAlp3(vx, baseVy, vz) % 4;

      // Lower foliage layer (strictly dark/mid/spruce green needles visible from below & sides)
      const needleCol = isEdge ? leafLight : (h === 0 ? leafDark : (h === 1 ? pal.mossGreen : leafMid));
      vol.set(vx, baseVy, vz, needleCol);

      // Drooping needle tips or frost rime icicles at outer rim (connected downward from baseVy)
      if (isEdge && ((dx + dz) & 1) === 0 && baseVy >= 2) {
        vol.set(vx, baseVy - 1, vz, rimeIcicles ? pal.icePale : leafDark);
      }

      // Upper snow blanket layer directly above the green needles (upper-white / lower-green contrast!)
      if (!isEdge || snowHeavy) {
        const snowCol = isEdge ? pal.frostRime : ((h & 1) === 0 ? pal.snowFresh : pal.snowPacked);
        vol.set(vx, baseVy + 1, vz, snowCol);
        if (!isEdge && manhattan <= Math.max(1, radius - 2) && snowHeavy) {
          vol.set(vx, baseVy + 2, vz, pal.snowFresh);
        }
      }
    }
  }
}

/**
 * Stamps a stratified weathered highland rock block with horizontal shale/granite bands,
 * rust-red & green moss patches, ochre lichen, and a stepped snow cap.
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

  for (let vy = y0; vy <= y1; vy += 1) {
    for (let vz = z0; vz <= z1; vz += 1) {
      for (let vx = x0; vx <= x1; vx += 1) {
        const onCorner = (vx === x0 || vx === x1) && (vz === z0 || vz === z1) && vy === y1;
        if (onCorner && x1 - x0 >= 3 && z1 - z0 >= 3) continue;

        const h = hashAlp3(vx, vy, vz);
        let col;
        if (vy === y1 && snowCap) {
          col = (h & 1) === 0 ? pal.snowFresh : pal.snowPacked;
        } else if (mossRich && vy >= y1 - 1 && (h % 3 === 0)) {
          col = (h & 1) === 0 ? pal.mossRustRed : pal.mossGreen;
        } else if (h % 7 === 0) {
          col = pal.lichenOchre;
        } else if (vy % 3 === 0) {
          col = pal.rockBasalt;
        } else if (vy % 3 === 1) {
          col = pal.rockGranite;
        } else {
          col = pal.rockSlate;
        }
        vol.set(vx, vy, vz, col);
      }
    }
  }
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Pruner & Adaptive 1/2-Bucket Greedy Mesher
 * ========================================================================== */

export function pruneAndVerifyAlpineFloatingVoxels(vol) {
  const { sx, sy, sz, colors, materials } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) {
      colors[i] = 0;
      materials[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

const FACE_DIRS = [
  { axis: 0, uAxis: 2, vAxis: 1, step: 1, nx: 1, ny: 0, nz: 0, flip: false },
  { axis: 0, uAxis: 2, vAxis: 1, step: -1, nx: -1, ny: 0, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: 1, nx: 0, ny: 1, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: -1, nx: 0, ny: -1, nz: 0, flip: false },
  { axis: 2, uAxis: 0, vAxis: 1, step: 1, nx: 0, ny: 0, nz: 1, flip: true },
  { axis: 2, uAxis: 0, vAxis: 1, step: -1, nx: 0, ny: 0, nz: -1, flip: false },
];

function createAttr(array, itemSize) {
  return {
    array,
    itemSize,
    count: array.length / itemSize,
    normalized: false,
  };
}

export function buildAlpineVisualHandle(assetId, vol, ctx = {}, maxBuckets = 1) {
  const prunedFloatingVoxels = pruneAndVerifyAlpineFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);

  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originX = -vol.sx * 0.5 * vs;
  const originZ = -vol.sz * 0.5 * vs;

  let solidVoxels = 0;
  for (let i = 0; i < vol.colors.length; i += 1) {
    if (vol.colors[i] !== 0) solidVoxels += 1;
  }

  const bucketCount = maxBuckets <= 1 ? 1 : 2;
  const matKeys = bucketCount === 1 ? ALPINE_SINGLE_MAT_KEYS : ALPINE_DUAL_MAT_KEYS;
  const buckets = Array.from({ length: bucketCount }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
    vertCount: 0,
  }));

  const colorSet = new Set();
  const yPlanes = new Set();
  let minY = Infinity;
  let maxY = -Infinity;

  for (const dir of FACE_DIRS) {
    const { axis, uAxis, vAxis, step, nx, ny, nz, flip } = dir;
    const axisLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const maskColor = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let d = 0; d < axisLen; d += 1) {
      let hasFaces = false;
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[axis] = d;
          coord[uAxis] = u;
          coord[vAxis] = v;

          const col = vol.get(coord[0], coord[1], coord[2]);
          const mIdx = u + uLen * v;
          if (col === 0) {
            maskColor[mIdx] = 0;
            continue;
          }

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[axis] = d + step;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) {
            maskColor[mIdx] = 0;
          } else {
            maskColor[mIdx] = col;
            const rawMat = vol.materials[vol.idx(coord[0], coord[1], coord[2])];
            maskMat[mIdx] = bucketCount === 1 ? 0 : (rawMat & 1);
            hasFaces = true;
          }
        }
      }

      if (!hasFaces) continue;
      const planeCoord = step > 0 ? d + 1 : d;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = u + uLen * v;
          const col = maskColor[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const mat = maskMat[mIdx];

          let w = 1;
          while (u + w < uLen) {
            const nextIdx = u + w + uLen * v;
            if (maskColor[nextIdx] !== col || maskMat[nextIdx] !== mat) break;
            w += 1;
          }

          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              const checkIdx = u + k + uLen * (v + h);
              if (maskColor[checkIdx] !== col || maskMat[checkIdx] !== mat) break outerH;
            }
            h += 1;
          }

          for (let dh = 0; dh < h; dh += 1) {
            const rowBase = u + uLen * (v + dh);
            for (let dw = 0; dw < w; dw += 1) {
              maskColor[rowBase + dw] = 0;
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[axis] = planeCoord; p0[uAxis] = u; p0[vAxis] = v;
          p1[axis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[axis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[axis] = planeCoord; p3[uAxis] = u; p3[vAxis] = v + h;

          const corners = flip ? [p0, p3, p2, p1] : [p0, p1, p2, p3];
          const b = buckets[mat];
          const baseV = b.vertCount;

          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const bl = (col & 0xff) / 255;
          colorSet.add(col);
          if (axis === 1) yPlanes.add(Math.round(planeCoord * vs * 1000) / 1000);

          for (let ci = 0; ci < 4; ci += 1) {
            const wx = originX + corners[ci][0] * vs;
            const wy = corners[ci][1] * vs;
            const wz = originZ + corners[ci][2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            b.positions.push(wx, wy, wz);
            b.normals.push(nx, ny, nz);
            b.colors.push(r, g, bl);
          }

          b.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          b.vertCount += 4;
          b.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < bucketCount; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
    for (let p = 0; p < posArray.length; p += 3) {
      const x = posArray[p];
      const y = posArray[p + 1];
      const z = posArray[p + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
    }

    let geomDisposed = false;
    const matKey = matKeys[m];
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geom_${matKey}`,
      attributes: {
        position: createAttr(posArray, 3),
        normal: createAttr(normArray, 3),
        color: createAttr(colArray, 3),
      },
      index: createAttr(idxArray, 1),
      boundingBox: {
        min: { x: gMinX, y: gMinY, z: gMinZ },
        max: { x: gMaxX, y: gMaxY, z: gMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(scope.retain(geometry, () => geometry.dispose(), `geom:${assetId}:${m}`));
    }

    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: m === 1 ? 0.35 : 0.88,
        metalness: 0.04,
        emissiveIntensity: m === 1 ? 1.15 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(material, () => material.dispose(), `mat:${assetId}:${m}`));
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      materialKey: matKey,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    yElevationPlanes: yPlanes.size,
    distinctColors: colorSet.size,
    boundsMinY: Number.isFinite(minY) ? (Math.round(minY * 1000) / 1000) || 0 : 0,
    boundsMaxY: Number.isFinite(maxY) ? (Math.round(maxY * 1000) / 1000) || 0 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'flora',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      domain: 'flora',
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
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
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

/* ============================================================================
 * C10 Alpine Flora & Highland Geology Descriptor Factory
 * ========================================================================== */

export function createAlpineFloraDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const vs = spec.voxelSize ?? (spec.category === 'flora' ? 0.1 : 0.16);
  const halfW = Math.round(spec.sx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 1000) / 1000;
  const maxTopY = Math.round(spec.sy * vs * 1000) / 1000;
  const maxBuckets = cap.maxDrawCalls <= 1 ? 1 : 2;
  const matKeys = maxBuckets === 1 ? ALPINE_SINGLE_MAT_KEYS : ALPINE_DUAL_MAT_KEYS;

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
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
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
    const vol = new AlpineVoxelVolume(spec.sx, spec.sy, spec.sz, vs);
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
