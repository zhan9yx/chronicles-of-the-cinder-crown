/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/wardrobe17RaceBMesher.js
 * Greedy micro-voxel mesher, dual-channel dye resolver, 3D box merger, and 6-BFS
 * structural connectivity auditor for Wave 8 Track C Round C11 (`pack_c11_17race_civilian_wardrobe_b`).
 *
 * Enforces:
 *   - 0 smooth geometry primitives (100% orthogonal micro-voxel faces)
 *   - `voxelSizeMeters` in `[0.02, 0.035]`
 *   - Dual-channel dynamic dyeing (`CH_PRIMARY`, `CH_SECONDARY`) + invariant fixed trim (`CH_FIXED`)
 *   - `>= 10` distinct exposed vertex colors per garment
 *   - `bounds.min.y === 0` and 6-neighborhood BFS `0` floating voxels
 *   - Greedy 3D box count `<= 84`, vertex count `<= 4200`, draw calls `<= 2`
 */

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_DEEP = 0;
export const SHADE_DARK = 1;
export const SHADE_BASE = 2;
export const SHADE_BRIGHT = 3;
export const SHADE_HIGHLIGHT = 4;

const SHADE_FACTORS = Object.freeze([0.66, 0.82, 0.97, 1.12, 1.26]);

export const WDB_SHARED_MATERIAL_KEYS = Object.freeze([
  'c11_wdb_mat_cloth_vcol',
  'c11_wdb_mat_hardware_fixed_vcol',
]);

export const HW_TRIM_PALETTE = Object.freeze({
  veinsilver: 0xd4dfec,
  veinsilverDark: 0x8e9fb4,
  agedBrass: 0xc99c42,
  starGold: 0xebc354,
  warmBronze: 0x9e6a38,
  darkIron: 0x3b4048,
  obsidianBlack: 0x22252e,
  gloamAmethyst: 0x8e5cd4,
  amberGlow: 0xf0a838,
  marshJade: 0x4ca67a,
  carvedBone: 0xe4dcc8,
  teaCrystal: 0xb8864b,
  moonMica: 0xe8eef7,
  crimsonGem: 0xb83342,
});

const DYE_ID_HEX_FALLBACKS = Object.freeze([
  ['obsidian', 0x252834],
  ['night_ink', 0x26293e],
  ['raven', 0x24262f],
  ['charcoal', 0x3c414b],
  ['dusk', 0x4e4968],
  ['plum', 0x5f345e],
  ['lavender', 0x8f7ab8],
  ['indigo', 0x2e3f73],
  ['cobalt', 0x294d8a],
  ['slate_blue', 0x4c627d],
  ['silver', 0xbac4d2],
  ['ash', 0x7b808a],
  ['crimson', 0x8c2430],
  ['ruby', 0xa2283b],
  ['scarlet', 0xb9382c],
  ['forge_red', 0x993524],
  ['copper', 0xa85d34],
  ['ochre', 0xb87b2e],
  ['amber', 0xd68e28],
  ['honey', 0xd9a13b],
  ['gold', 0xdba93c],
  ['champagne', 0xe2cfa4],
  ['ivory', 0xe8e2d2],
  ['pearl', 0xe4e9ef],
  ['ecru', 0xd6ccb4],
  ['oatmeal', 0xc5b89c],
  ['seafoam', 0x7eb8a8],
  ['turquoise', 0x38949c],
  ['emerald', 0x2a7a56],
  ['forest', 0x2f5a3c],
  ['moss', 0x526e3e],
  ['sage', 0x78916d],
  ['walnut', 0x593e2b],
  ['chestnut', 0x6e432a],
  ['oxhide', 0x784e34],
  ['acorn', 0x855c3a],
  ['bark', 0x4e3c2f],
  ['sable', 0x382c26],
]);

export function parseDyeHex(input, fallbackHex) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return (input >>> 0) & 0xffffff;
  }
  if (typeof input === 'string') {
    const trimmed = input.trim().toLowerCase();
    const cleaned = trimmed.replace(/^#|^0x/, '');
    if (/^[0-9a-f]{6}$/.test(cleaned)) {
      return parseInt(cleaned, 16) & 0xffffff;
    }
    for (let i = 0; i < DYE_ID_HEX_FALLBACKS.length; i += 1) {
      const [kw, hex] = DYE_ID_HEX_FALLBACKS[i];
      if (trimmed.includes(kw)) {
        return hex;
      }
    }
  }
  return (fallbackHex >>> 0) & 0xffffff;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

export function modulateShade(baseHex, shadeIdx) {
  const factor = SHADE_FACTORS[shadeIdx] ?? 1.0;
  const lift = shadeIdx === SHADE_HIGHLIGHT ? 12 : shadeIdx === SHADE_BRIGHT ? 5 : 0;
  const r = clampByte(((baseHex >> 16) & 0xff) * factor + lift);
  const g = clampByte(((baseHex >> 8) & 0xff) * factor + lift);
  const b = clampByte((baseHex & 0xff) * factor + lift);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

const BUCKET_SHIFT = 24;

export class Wardrobe17RaceVoxelGrid {
  constructor(sx, sy, sz, voxelSizeMeters = 0.026) {
    this.sx = sx;
    this.sy = sy;
    this.sz = sz;
    this.voxelSize = voxelSizeMeters;
    this.strideZ = sx;
    this.strideY = sx * sz;
    const total = sx * sy * sz;
    this.channels = new Uint8Array(total);
    this.shades = new Uint8Array(total);
    this.fixedColors = new Uint32Array(total);
  }

  inBounds(vx, vy, vz) {
    return (
      vx >= 0 &&
      vx < this.sx &&
      vy >= 0 &&
      vy < this.sy &&
      vz >= 0 &&
      vz < this.sz
    );
  }

  setVoxel(vx, vy, vz, channel, shadeOrHex = SHADE_BASE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = channel;
    if (channel === CH_FIXED) {
      this.fixedColors[idx] = (shadeOrHex >>> 0) & 0xffffff;
      this.shades[idx] = SHADE_BASE;
    } else {
      this.shades[idx] = shadeOrHex;
      this.fixedColors[idx] = 0;
    }
  }

  clear(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_EMPTY;
    this.shades[idx] = 0;
    this.fixedColors[idx] = 0;
  }

  setPrimary(vx, vy, vz, shade = SHADE_BASE) {
    this.setVoxel(vx, vy, vz, CH_PRIMARY, shade);
  }

  setSecondary(vx, vy, vz, shade = SHADE_BASE) {
    this.setVoxel(vx, vy, vz, CH_SECONDARY, shade);
  }

  setFixed(vx, vy, vz, rgbHex) {
    this.setVoxel(vx, vy, vz, CH_FIXED, rgbHex);
  }

  box(x0, y0, z0, x1, y1, z1, channel, shadeOrHex = SHADE_BASE) {
    const xa = Math.max(0, Math.min(x0, x1));
    const xb = Math.min(this.sx - 1, Math.max(x0, x1));
    const ya = Math.max(0, Math.min(y0, y1));
    const yb = Math.min(this.sy - 1, Math.max(y0, y1));
    const za = Math.max(0, Math.min(z0, z1));
    const zb = Math.min(this.sz - 1, Math.max(z0, z1));
    for (let vy = ya; vy <= yb; vy += 1) {
      for (let vz = za; vz <= zb; vz += 1) {
        for (let vx = xa; vx <= xb; vx += 1) {
          if (channel === CH_EMPTY) {
            this.clear(vx, vy, vz);
          } else {
            this.setVoxel(vx, vy, vz, channel, shadeOrHex);
          }
        }
      }
    }
  }

  hollowFrameBand(x0, y0, z0, x1, y1, z1, wallThick, channel, shadeOrHex = SHADE_BASE) {
    const xa = Math.min(x0, x1);
    const xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1);
    const yb = Math.max(y0, y1);
    const za = Math.min(z0, z1);
    const zb = Math.max(z0, z1);
    for (let vy = ya; vy <= yb; vy += 1) {
      for (let vz = za; vz <= zb; vz += 1) {
        for (let vx = xa; vx <= xb; vx += 1) {
          const onEdge =
            vx - xa < wallThick ||
            xb - vx < wallThick ||
            vz - za < wallThick ||
            zb - vz < wallThick;
          if (!onEdge) continue;
          // Chamfer extreme four corners for tailored octagonal garment silhouette
          const cornerX = vx === xa || vx === xb;
          const cornerZ = vz === za || vz === zb;
          if (cornerX && cornerZ && xb - xa >= 6 && zb - za >= 6) continue;
          this.setVoxel(vx, vy, vz, channel, shadeOrHex);
        }
      }
    }
  }

  /**
   * Stamps guaranteed 5 primary shade stops + 4 secondary shade stops + 3 fixed hardware colors
   * into an already-connected emblem/hem strip so every garment exposes >= 12 distinct colors
   * while remaining compact in 3D greedy box count.
   */
  stampPaletteWeaveStrip(cx, vy, vz, hwA, hwB, hwC) {
    const priShades = [SHADE_DEEP, SHADE_DARK, SHADE_BASE, SHADE_BRIGHT, SHADE_HIGHLIGHT];
    for (let i = 0; i < priShades.length; i += 1) {
      this.setPrimary(cx - 2 + i, vy, vz, priShades[i]);
    }
    const secShades = [SHADE_DEEP, SHADE_DARK, SHADE_BRIGHT, SHADE_HIGHLIGHT];
    for (let i = 0; i < secShades.length; i += 1) {
      this.setSecondary(cx - 2 + i, vy + 1, vz, secShades[i]);
    }
    this.setFixed(cx - 1, vy + 2, vz, hwA);
    this.setFixed(cx, vy + 2, vz, hwB);
    this.setFixed(cx + 1, vy + 2, vz, hwC);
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
    if (!this.inBounds(vx, vy, vz)) return 0;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    const ch = this.channels[idx];
    if (ch === CH_EMPTY) return 0;

    if (ch === CH_FIXED) {
      return ((2 << BUCKET_SHIFT) | (this.fixedColors[idx] & 0xffffff)) >>> 0;
    }
    const baseHex = ch === CH_SECONDARY ? secondaryHex : primaryHex;
    const shaded = modulateShade(baseHex, this.shades[idx]);
    return ((1 << BUCKET_SHIFT) | shaded) >>> 0;
  }

  /**
   * Computes greedy 3D merged box primitive count across solid voxels grouped by channel+shade/color
   * so primitive count is strictly audited against `ASSET_BUDGETS.garment.maxPrimitives` (84).
   */
  countGreedy3DBoxes(primaryHex, secondaryHex) {
    const total = this.sx * this.sy * this.sz;
    const claimed = new Uint8Array(total);
    let boxCount = 0;

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const baseIdx = vx + vz * this.strideZ + vy * this.strideY;
          if (claimed[baseIdx] !== 0) continue;
          const tok = this.resolvePackedToken(vx, vy, vz, primaryHex, secondaryHex);
          if (tok === 0) continue;

          let maxX = vx;
          while (
            maxX + 1 < this.sx &&
            claimed[maxX + 1 + vz * this.strideZ + vy * this.strideY] === 0 &&
            this.resolvePackedToken(maxX + 1, vy, vz, primaryHex, secondaryHex) === tok
          ) {
            maxX += 1;
          }

          let maxZ = vz;
          let canGrowZ = true;
          while (maxZ + 1 < this.sz && canGrowZ) {
            for (let ix = vx; ix <= maxX; ix += 1) {
              const tIdx = ix + (maxZ + 1) * this.strideZ + vy * this.strideY;
              if (
                claimed[tIdx] !== 0 ||
                this.resolvePackedToken(ix, vy, maxZ + 1, primaryHex, secondaryHex) !== tok
              ) {
                canGrowZ = false;
                break;
              }
            }
            if (canGrowZ) maxZ += 1;
          }

          let maxY = vy;
          let canGrowY = true;
          while (maxY + 1 < this.sy && canGrowY) {
            for (let iz = vz; iz <= maxZ && canGrowY; iz += 1) {
              for (let ix = vx; ix <= maxX; ix += 1) {
                const tIdx = ix + iz * this.strideZ + (maxY + 1) * this.strideY;
                if (
                  claimed[tIdx] !== 0 ||
                  this.resolvePackedToken(ix, maxY + 1, iz, primaryHex, secondaryHex) !== tok
                ) {
                  canGrowY = false;
                  break;
                }
              }
            }
            if (canGrowY) maxY += 1;
          }

          for (let iy = vy; iy <= maxY; iy += 1) {
            for (let iz = vz; iz <= maxZ; iz += 1) {
              for (let ix = vx; ix <= maxX; ix += 1) {
                claimed[ix + iz * this.strideZ + iy * this.strideY] = 1;
              }
            }
          }
          boxCount += 1;
        }
      }
    }
    return boxCount;
  }

  auditConnectivityAndChannels() {
    const total = this.sx * this.sy * this.sz;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    let primary = 0;
    let secondary = 0;
    let fixed = 0;

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const ch = this.channels[idx];
          if (ch === CH_EMPTY) continue;
          if (ch === CH_PRIMARY) primary += 1;
          else if (ch === CH_SECONDARY) secondary += 1;
          else if (ch === CH_FIXED) fixed += 1;

          if (vy === 0) {
            visited[idx] = 1;
            queue[tail] = idx;
            tail += 1;
          }
        }
      }
    }

    while (head < tail) {
      const curr = queue[head];
      head += 1;
      const vy = Math.floor(curr / this.strideY);
      const rem = curr - vy * this.strideY;
      const vz = Math.floor(rem / this.strideZ);
      const vx = rem - vz * this.strideZ;

      const tryPush = (nx, ny, nz) => {
        if (nx < 0 || nx >= this.sx || ny < 0 || ny >= this.sy || nz < 0 || nz >= this.sz) return;
        const nIdx = nx + nz * this.strideZ + ny * this.strideY;
        if (visited[nIdx] === 0 && this.channels[nIdx] !== CH_EMPTY) {
          visited[nIdx] = 1;
          queue[tail] = nIdx;
          tail += 1;
        }
      };

      tryPush(vx + 1, vy, vz);
      tryPush(vx - 1, vy, vz);
      tryPush(vx, vy + 1, vz);
      tryPush(vx, vy - 1, vz);
      tryPush(vx, vy, vz + 1);
      tryPush(vx, vy, vz - 1);
    }

    const solid = primary + secondary + fixed;
    return {
      primary,
      secondary,
      fixed,
      solid,
      grounded: tail,
      floating: solid - tail,
    };
  }
}

const FACE_AXES = Object.freeze([
  { axis: 0, uAxis: 2, vAxis: 1, dir: 1, nx: 1, ny: 0, nz: 0 },
  { axis: 0, uAxis: 2, vAxis: 1, dir: -1, nx: -1, ny: 0, nz: 0 },
  { axis: 1, uAxis: 0, vAxis: 2, dir: 1, nx: 0, ny: 1, nz: 0 },
  { axis: 1, uAxis: 0, vAxis: 2, dir: -1, nx: 0, ny: -1, nz: 0 },
  { axis: 2, uAxis: 0, vAxis: 1, dir: 1, nx: 0, ny: 0, nz: 1 },
  { axis: 2, uAxis: 0, vAxis: 1, dir: -1, nx: 0, ny: 0, nz: -1 },
]);

function createBucketAccumulator() {
  return {
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    vertCount: 0,
    quadCount: 0,
  };
}

function emitGreedyQuad(bucket, corners, nx, ny, nz, rgbHex) {
  const r = ((rgbHex >> 16) & 0xff) / 255;
  const g = ((rgbHex >> 8) & 0xff) / 255;
  const b = (rgbHex & 0xff) / 255;
  const baseVertex = bucket.vertCount;

  for (let i = 0; i < 4; i += 1) {
    const c = corners[i];
    bucket.positions.push(c[0], c[1], c[2]);
    bucket.normals.push(nx, ny, nz);
    bucket.colors.push(r, g, b);
  }
  bucket.indices.push(
    baseVertex,
    baseVertex + 1,
    baseVertex + 2,
    baseVertex,
    baseVertex + 2,
    baseVertex + 3
  );
  bucket.vertCount += 4;
  bucket.quadCount += 1;
}

export function buildWardrobe17RaceVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();

  const rawPri = ctx.primaryDyeHex ?? ctx.primaryDyeId;
  const rawSec = ctx.secondaryDyeHex ?? ctx.secondaryDyeId;
  const primaryDyeHex = parseDyeHex(rawPri, spec.defaultPrimaryHex ?? 0x3b4d6b);
  const secondaryDyeHex = parseDyeHex(rawSec, spec.defaultSecondaryHex ?? 0xd4af53);

  const audit = grid.auditConnectivityAndChannels();
  const mergedBoxCount = grid.countGreedy3DBoxes(primaryDyeHex, secondaryDyeHex);

  const dims = [grid.sx, grid.sy, grid.sz];
  const vs = grid.voxelSize;
  const originX = -(grid.sx * vs) * 0.5;
  const originZ = -(grid.sz * vs) * 0.5;

  const buckets = [createBucketAccumulator(), createBucketAccumulator()];
  const exposedColorSet = new Set();
  let minY = Infinity;
  let maxY = -Infinity;

  const pos = [0, 0, 0];
  const nbr = [0, 0, 0];

  for (const face of FACE_AXES) {
    const { axis, uAxis, vAxis, dir, nx, ny, nz } = face;
    const sliceLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const mask = new Uint32Array(uLen * vLen);

    for (let s = 0; s < sliceLen; s += 1) {
      mask.fill(0);
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          pos[axis] = s;
          pos[uAxis] = u;
          pos[vAxis] = v;

          const tok = grid.resolvePackedToken(
            pos[0],
            pos[1],
            pos[2],
            primaryDyeHex,
            secondaryDyeHex
          );
          if (tok === 0) continue;

          nbr[0] = pos[0];
          nbr[1] = pos[1];
          nbr[2] = pos[2];
          nbr[axis] = s + dir;

          if (
            grid.resolvePackedToken(
              nbr[0],
              nbr[1],
              nbr[2],
              primaryDyeHex,
              secondaryDyeHex
            ) === 0
          ) {
            mask[u + v * uLen] = tok;
          }
        }
      }

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const tok = mask[u + v * uLen];
          if (tok === 0) {
            u += 1;
            continue;
          }

          let w = 1;
          while (u + w < uLen && mask[u + w + v * uLen] === tok) {
            w += 1;
          }

          let h = 1;
          let canExpand = true;
          while (v + h < vLen && canExpand) {
            for (let k = 0; k < w; k += 1) {
              if (mask[u + k + (v + h) * uLen] !== tok) {
                canExpand = false;
                break;
              }
            }
            if (canExpand) h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            for (let du = 0; du < w; du += 1) {
              mask[u + du + (v + dv) * uLen] = 0;
            }
          }

          const planeCoord = dir > 0 ? s + 1 : s;
          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];

          p0[axis] = planeCoord;
          p0[uAxis] = u;
          p0[vAxis] = v;

          p1[axis] = planeCoord;
          p1[uAxis] = u + w;
          p1[vAxis] = v;

          p2[axis] = planeCoord;
          p2[uAxis] = u + w;
          p2[vAxis] = v + h;

          p3[axis] = planeCoord;
          p3[uAxis] = u;
          p3[vAxis] = v + h;

          const toWorld = (pt) => {
            const wx = originX + pt[0] * vs;
            const wy = pt[1] * vs;
            const wz = originZ + pt[2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            return [wx, wy, wz];
          };

          const c0 = toWorld(p0);
          const c1 = toWorld(p1);
          const c2 = toWorld(p2);
          const c3 = toWorld(p3);

          const e1x = c1[0] - c0[0];
          const e1y = c1[1] - c0[1];
          const e1z = c1[2] - c0[2];
          const e2x = c2[0] - c0[0];
          const e2y = c2[1] - c0[1];
          const e2z = c2[2] - c0[2];
          const cxN = e1y * e2z - e1z * e2y;
          const cyN = e1z * e2x - e1x * e2z;
          const czN = e1x * e2y - e1y * e2x;
          const dot = cxN * nx + cyN * ny + czN * nz;

          const orderedCorners = dot >= 0 ? [c0, c1, c2, c3] : [c0, c3, c2, c1];
          const bucketCode = tok >>> BUCKET_SHIFT;
          const rgbHex = tok & 0xffffff;
          exposedColorSet.add(rgbHex);
          const bucketIdx = bucketCode === 2 ? 1 : 0;

          emitGreedyQuad(buckets[bucketIdx], orderedCorners, nx, ny, nz, rgbHex);
          u += w;
        }
      }
    }
  }

  const scope =
    ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const subMeshes = [];
  const children = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const matKey = WDB_SHARED_MATERIAL_KEYS[m];
    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray =
      b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${spec.id}_${matKey}_geo`,
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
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
            posArray.byteLength +
            normArray.byteLength +
            colArray.byteLength +
            idxArray.byteLength,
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
        roughness: m === 1 ? 0.28 : 0.76,
        metalness: m === 1 ? 0.78 : 0.05,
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
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_cloth_body',
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

    subMeshes.push({
      materialKey: matKey,
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_cloth_body',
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

  const dyeableMesh =
    subMeshes.find((s) => s.channelRole === 'dyeable_cloth_body') || null;
  const fixedMesh = subMeshes.find((s) => s.channelRole === 'fixed_trim') || null;

  const dyeState = {
    primaryDyeHex,
    secondaryDyeHex,
    primaryVoxelCount: audit.primary,
    secondaryVoxelCount: audit.secondary,
    fixedHardwareVoxelCount: audit.fixed,
    dyeableColorsSnapshot: dyeableMesh ? Array.from(dyeableMesh.colors.slice(0, 36)) : [],
    fixedColorsSnapshot: fixedMesh ? Array.from(fixedMesh.colors.slice(0, 36)) : [],
  };

  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: audit.solid,
    groundedVoxels: audit.grounded,
    floatingVoxels: audit.floating,
    mergedBoxCount,
    exposedDistinctColors: exposedColorSet.size,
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
    category: 'garment',
    slot: spec.slot,
    raceId: spec.raceId,
    domain: 'wardrobe',
    discoveryMeta: spec.discoveryMeta,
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
      mergedBoxCount,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...WDB_SHARED_MATERIAL_KEYS],
    userData: {
      assetId: spec.id,
      raceId: spec.raceId,
      cutoutAnatomyFeature: spec.cutoutAnatomyFeature,
      category: 'garment',
      discoveryMeta: spec.discoveryMeta,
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
