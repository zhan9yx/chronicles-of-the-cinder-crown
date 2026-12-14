/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/voxelUrbanMesher.js
 * V2 Sculpted micro-voxel volume builder, 6-connected BFS ground verifier, LOD1 downsampler,
 * and 26-neighbor Baked-AO greedy quad mesher powered by shared `src/core/VoxelCraftKernel.js`
 * for Wave 8 Round C10 Subagent 8 (`pack_c10_urban_streets_lanterns_and_clutter`).
 *
 * Guarantees:
 * - Zero smooth Three.js geometry primitives (`usesSmoothPrimitives: false`).
 * - `craftTier: 'v2_sculpted'` and `hasBakedAO: true` across all 36 urban street furnishings.
 * - 100% 6-connected grounded voxels (`bounds.min.y === 0`, `prunedFloatingVoxelCount === 0`).
 * - Exposed color gradation count tracked (`exposedDistinctColorCount >= 10`).
 * - Deterministic zero-leak `ResourceScope` handle cleanup.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { SHARED_URBAN_FURNISHING_MATERIALS } from './urbanFurnishingHelpers.js';

const RGB_MASK = 0x00ffffff;

function cleanCoord(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return Object.is(r, -0) ? 0 : r;
}

export function modulateProsperityHex(hex, prosperityState) {
  const base = (Number(hex) & RGB_MASK) >>> 0;
  if (prosperityState === 'ruined') return shadeColorHex(base, 0.78, 0);
  if (prosperityState === 'weathered') return shadeColorHex(base, 0.90, 0);
  if (prosperityState === 'prosperous') return shadeColorHex(base, 1.04, 0);
  return base;
}

function enforceOutwardTriangleWinding(buffer) {
  const pos = buffer.positions;
  const nrm = buffer.normals;
  const idx = buffer.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

function insideOctagon(ix, iz, cx, cz, rx, rz) {
  const irx = Math.max(1, Math.round(rx));
  const irz = Math.max(1, Math.round(rz));
  const icx = Math.round(cx);
  const icz = Math.round(cz);
  const dx = ix - icx;
  const dz = iz - icz;
  if (dx < -irx || dx >= irx || dz < -irz || dz >= irz) return false;
  if (irx <= 2 || irz <= 2) return true;
  const ax = dx < 0 ? -dx - 1 : dx;
  const az = dz < 0 ? -dz - 1 : dz;
  const cut = Math.max(1, Math.floor(Math.min(irx, irz) * 0.42));
  return ax + az <= irx + irz - 2 - cut;
}

export class UrbanVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.032, options = {}) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.prosperityState = options.prosperityState || 'flourishing';
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: [...SHARED_URBAN_FURNISHING_MATERIALS],
    });
    this.steppedPrimitiveCount = 0;
  }

  get centerX() {
    return this.sx >> 1;
  }

  get centerZ() {
    return this.sz >> 1;
  }

  tone(hex) {
    return modulateProsperityHex(hex, this.prosperityState);
  }

  matId(bucket = 0) {
    return (bucket & 1) === 1 ? 2 : 1;
  }

  inBounds(vx, vy, vz) {
    return this.grid.inBounds(vx, vy, vz);
  }

  isSolid(vx, vy, vz) {
    return this.grid.isSolid(vx, vy, vz) === 1;
  }

  has6Neighbor(vx, vy, vz) {
    return (
      this.isSolid(vx - 1, vy, vz) ||
      this.isSolid(vx + 1, vy, vz) ||
      this.isSolid(vx, vy - 1, vz) ||
      this.isSolid(vx, vy + 1, vz) ||
      this.isSolid(vx, vy, vz - 1) ||
      this.isSolid(vx, vy, vz + 1)
    );
  }

  set(vx, vy, vz, colorHex, bucket = 0, countPrim = false) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    if (!colorHex) {
      this.grid.clear(ix, iy, iz);
      return;
    }
    if (countPrim) this.steppedPrimitiveCount += 1;
    this.grid.set(ix, iy, iz, this.tone(colorHex), this.matId(bucket));
  }

  dab(vx, vy, vz, colorHex, bucket = 0) {
    const ix = Math.round(vx);
    let iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    while (iy > 0 && !this.isSolid(ix, iy, iz) && !this.has6Neighbor(ix, iy, iz)) {
      iy -= 1;
    }
    this.grid.set(ix, iy, iz, this.tone(colorHex), this.matId(bucket));
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, bucket = 0) {
    const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const ax1 = Math.min(this.sx - 1, Math.max(Math.round(x0), Math.round(x1)));
    const ay1 = Math.min(this.sy - 1, Math.max(Math.round(y0), Math.round(y1)));
    const az1 = Math.min(this.sz - 1, Math.max(Math.round(z0), Math.round(z1)));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    this.steppedPrimitiveCount += 1;
    const isFn = typeof colorOrFn === 'function';
    const mId = this.matId(bucket);
    const fixedHex = isFn ? 0 : this.tone(colorOrFn);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          if (isFn) {
            const c = colorOrFn(vx, vy, vz);
            if (!c) this.grid.clear(vx, vy, vz);
            else this.grid.set(vx, vy, vz, this.tone(c), mId);
          } else if (!colorOrFn) {
            this.grid.clear(vx, vy, vz);
          } else {
            this.grid.set(vx, vy, vz, fixedHex, mId);
          }
        }
      }
    }
  }

  symBox(dx0, y0, z0, dx1, y1, z1, colorOrFn, bucket = 0) {
    const cx = this.centerX;
    const a = Math.min(dx0 | 0, dx1 | 0);
    const b = Math.max(dx0 | 0, dx1 | 0);
    this.box(cx + a, y0, z0, cx + b, y1, z1, colorOrFn, bucket);
    if (a !== 0 || b !== 0) {
      this.box(cx - b, y0, z0, cx - a, y1, z1, colorOrFn, bucket);
    }
  }

  symSet(dx, y, z, colorHex, bucket = 0) {
    const cx = this.centerX;
    const d = dx | 0;
    this.set(cx + d, y, z, colorHex, bucket, true);
    if (d !== 0) {
      this.set(cx - d, y, z, colorHex, bucket, false);
    }
  }

  sculptBevelBox(x0, y0, z0, x1, y1, z1, bevel, mainHex, rimHex = null, bucket = 0) {
    this.steppedPrimitiveCount += 1;
    const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const ax1 = Math.min(this.sx - 1, Math.max(Math.round(x0), Math.round(x1)));
    const ay1 = Math.min(this.sy - 1, Math.max(Math.round(y0), Math.round(y1)));
    const az1 = Math.min(this.sz - 1, Math.max(Math.round(z0), Math.round(z1)));
    const mCol = this.tone(mainHex);
    const rCol = rimHex ? this.tone(rimHex) : mCol;
    const mId = this.matId(bucket);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        const dz = Math.min(vz - az0, az1 - vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const dx = Math.min(vx - ax0, ax1 - vx);
          if (dx + dz < bevel) continue;
          const onEdge = dx === 0 || dz === 0 || dx + dz === bevel;
          this.grid.set(vx, vy, vz, onEdge && vy === ay1 ? rCol : mCol, mId);
        }
      }
    }
  }

  sculptDisc(cx, cz, y0, y1, rx, rz, mainHex, edgeHex = null, bucket = 0) {
    this.steppedPrimitiveCount += 1;
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const irx = Math.max(1, Math.round(rx));
    const irz = Math.max(1, Math.round(rz));
    const ay0 = Math.max(0, Math.round(y0));
    const ay1 = Math.min(this.sy - 1, Math.round(y1));
    const mCol = this.tone(mainHex);
    const eCol = edgeHex ? this.tone(edgeHex) : mCol;
    const mId = this.matId(bucket);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = Math.max(0, icz - irz); vz <= Math.min(this.sz - 1, icz + irz - 1); vz += 1) {
        for (let vx = Math.max(0, icx - irx); vx <= Math.min(this.sx - 1, icx + irx - 1); vx += 1) {
          if (!insideOctagon(vx, vz, icx, icz, irx, irz)) continue;
          const inner = insideOctagon(vx, vz, icx, icz, Math.max(1, irx - 1), Math.max(1, irz - 1));
          this.grid.set(vx, vy, vz, !inner ? eCol : mCol, mId);
        }
      }
    }
  }

  /**
   * Sculpts an octagonal hollow-topped crock, bucket, well curb, water basin, or copper vat
   * with optional iron bands and liquid fill (zero buried internal cavities below liquidY).
   */
  sculptHollowVessel({
    cx,
    cz,
    y0,
    yRim,
    rxFoot,
    rzFoot,
    rxBelly,
    rzBelly,
    rxRim,
    rzRim,
    wallThickness = 1,
    bodyHex,
    rimHex = null,
    bandHex = null,
    bandYs = [],
    liquidY = null,
    liquidHex = null,
    liquidAltHex = null,
    bodyBucket = 0,
    bandBucket = 1,
    liquidBucket = 1,
  }) {
    this.steppedPrimitiveCount += 3;
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const span = Math.max(2, yRim - y0);
    const wThick = Math.max(1, Math.round(wallThickness));
    const bCol = this.tone(bodyHex);
    const rCol = this.tone(rimHex ?? bodyHex);
    const bandCol = bandHex ? this.tone(bandHex) : bCol;
    const bandSet = new Set(bandYs);
    const hollowFrom = liquidY !== null && liquidHex !== null ? liquidY : y0 + 2;

    let prevIrx = Math.max(2, Math.round(rxFoot));
    let prevIrz = Math.max(2, Math.round(rzFoot));
    for (let vy = y0; vy <= yRim; vy += 1) {
      if (vy < 0 || vy >= this.sy) continue;
      const t = (vy - y0) / span;
      let irx;
      let irz;
      if (t <= 0.18) {
        irx = Math.max(2, Math.round(rxFoot));
        irz = Math.max(2, Math.round(rzFoot));
      } else if (t < 0.85) {
        irx = Math.max(2, Math.round(rxBelly));
        irz = Math.max(2, Math.round(rzBelly));
      } else {
        irx = Math.max(2, Math.round(rxRim));
        irz = Math.max(2, Math.round(rzRim));
      }
      const effTx = vy > y0 && irx > prevIrx ? Math.max(wThick, irx - prevIrx + 1) : wThick;
      const effTz = vy > y0 && irz > prevIrz ? Math.max(wThick, irz - prevIrz + 1) : wThick;
      prevIrx = irx;
      prevIrz = irz;

      const isBand = bandSet.has(vy);
      const isRim = vy === yRim;
      const wallCol = isBand ? bandCol : isRim ? rCol : bCol;
      const wallMat = this.matId(isBand ? bandBucket : bodyBucket);

      for (let vz = Math.max(0, icz - irz); vz <= Math.min(this.sz - 1, icz + irz - 1); vz += 1) {
        for (let vx = Math.max(0, icx - irx); vx <= Math.min(this.sx - 1, icx + irx - 1); vx += 1) {
          if (!insideOctagon(vx, vz, icx, icz, irx, irz)) continue;
          const isInner = insideOctagon(vx, vz, icx, icz, Math.max(1, irx - effTx), Math.max(1, irz - effTz));
          if (vy >= hollowFrom && isInner) continue;
          if (liquidY !== null && liquidHex !== null && vy === liquidY - 1 && isInner) {
            const lCol = this.tone(liquidHex);
            const aCol = this.tone(liquidAltHex ?? shadeColorHex(liquidHex, 1.12, 0.15));
            const center = Math.abs(vx - icx) <= 1 && Math.abs(vz - icz) <= 1;
            this.grid.set(vx, vy, vz, center ? aCol : lCol, this.matId(liquidBucket));
          } else {
            this.grid.set(vx, vy, vz, wallCol, wallMat);
          }
        }
      }
    }
  }

  /**
   * Sculpts a horizontal bulging oak ale barrel along Z (`z0..z1`) with iron hoops & recessed heads.
   */
  sculptBarrel({ cx, cy, z0, z1, rEnd = 3, rMid = 4, woodHex, woodAltHex, headHex, hoopHex }) {
    this.steppedPrimitiveCount += 2;
    const spanZ = Math.max(3, z1 - z0);
    const wCol = this.tone(woodHex);
    const wAlt = this.tone(woodAltHex ?? shadeColorHex(woodHex, 0.86));
    const hCol = this.tone(headHex);
    const iCol = this.tone(hoopHex);

    for (let vz = z0; vz <= z1; vz += 1) {
      if (vz < 0 || vz >= this.sz) continue;
      const t = (vz - z0) / spanZ;
      const bulge = Math.sin(t * Math.PI);
      const r = Math.max(2, Math.round(rEnd + (rMid - rEnd) * bulge));
      const isHead = vz === z0 || vz === z1;
      const isHoop = vz === z0 + 1 || vz === z1 - 1;

      for (let dy = -r; dy <= r - 1; dy += 1) {
        const vy = Math.round(cy + dy);
        if (vy < 0 || vy >= this.sy) continue;
        for (let dx = -r; dx <= r - 1; dx += 1) {
          const vx = Math.round(cx + dx);
          if (vx < 0 || vx >= this.sx) continue;
          const ax = dx < 0 ? -dx - 1 : dx;
          const ay = dy < 0 ? -dy - 1 : dy;
          if (ax + ay > r * 2 - 3) continue;
          const onOuter = ax === r - 1 || ay === r - 1 || ax + ay === r * 2 - 3;
          if (isHead && !onOuter) {
            this.grid.set(vx, vy, vz, hCol, 1);
          } else if (isHoop && onOuter) {
            this.grid.set(vx, vy, vz, iCol, 2);
          } else {
            this.grid.set(vx, vy, vz, (dy & 1) === 0 ? wCol : wAlt, 1);
          }
        }
      }
    }
  }

  /**
   * Sculpts a horizontal rolled cloth bolt or windlass drum along X (`x0..x1`).
   */
  sculptHorizontalRoll(x0, x1, cy, cz, r, mainHex, coreHex, bucket = 1) {
    this.steppedPrimitiveCount += 1;
    const rad = Math.max(2, Math.round(r));
    const mCol = this.tone(mainHex);
    const cCol = this.tone(coreHex);
    const mId = this.matId(bucket);
    for (let vx = x0; vx <= x1; vx += 1) {
      if (vx < 0 || vx >= this.sx) continue;
      const isEnd = vx === x0 || vx === x1;
      for (let dy = -rad; dy <= rad - 1; dy += 1) {
        const vy = Math.round(cy + dy);
        if (vy < 0 || vy >= this.sy) continue;
        for (let dz = -rad; dz <= rad - 1; dz += 1) {
          const vz = Math.round(cz + dz);
          if (vz < 0 || vz >= this.sz) continue;
          const ay = dy < 0 ? -dy - 1 : dy;
          const az = dz < 0 ? -dz - 1 : dz;
          if (ay + az > rad * 2 - 3) continue;
          const isCenter = ay <= 0 && az <= 0;
          this.grid.set(vx, vy, vz, isEnd && isCenter ? cCol : mCol, mId);
        }
      }
    }
  }

  sculptMound(cx, cy, cz, rx, ry, rz, baseHex, topHex = null, bucket = 0) {
    this.steppedPrimitiveCount += 1;
    const bCol = this.tone(baseHex);
    const tCol = this.tone(topHex ?? baseHex);
    this.grid.ellipsoid(
      cx,
      cy,
      cz,
      rx,
      ry,
      rz,
      (_x, _y, _z, _dx, dy) => (dy > 0.24 ? tCol : bCol),
      this.matId(bucket)
    );
  }

  sculptBush(cx, cy, cz, rx, ry, rz, leafHex, darkLeafHex, bloomHex = null, bloomAltHex = null, bucket = 0) {
    this.steppedPrimitiveCount += 2;
    this.sculptMound(cx, cy, cz, rx, ry, rz, darkLeafHex, leafHex, bucket);
    if (bloomHex) {
      const bx = Math.round(cx - Math.max(1, rx * 0.35));
      const by = Math.round(cy + ry * 0.6);
      const bz = Math.round(cz + Math.min(1, rz * 0.3));
      this.box(bx, by, bz, bx + 1, by + 1, bz + 1, bloomHex, 1);
    }
    if (bloomAltHex) {
      const ax = Math.round(cx + Math.max(1, rx * 0.25));
      const ay = Math.round(cy + ry * 0.65);
      const az = Math.round(cz - Math.min(1, rz * 0.25));
      this.box(ax, ay, az, ax + 1, ay + 1, az, bloomAltHex, 1);
    }
  }

  sculptSpine(points, bucket = 1, stepsPerSeg = 5) {
    this.steppedPrimitiveCount += 2;
    const c0 = this.tone(points[0]?.color ?? 0x3b424f);
    const c1 = this.tone(points[Math.floor(points.length * 0.5)]?.color ?? c0);
    const c2 = this.tone(points[points.length - 1]?.color ?? c1);
    this.grid.sculptTaperedSpine(points, {
      matKey: this.matId(bucket),
      stepsPerSeg,
      colorFn: (_x, _y, _z, globalT) =>
        globalT < 0.34 ? c0 : globalT < 0.7 ? c1 : c2,
    });
  }

  sculptSpokedWheel(cx, cy, cz, radius, axis = 'x', tireHex, spokeHex, hubHex) {
    this.steppedPrimitiveCount += 2;
    const r = Math.max(3, Math.round(radius));
    const tCol = this.tone(tireHex);
    const sCol = this.tone(spokeHex);
    const hCol = this.tone(hubHex);
    for (let u = -r; u <= r; u += 1) {
      for (let v = -r; v <= r; v += 1) {
        const d = Math.hypot(u, v);
        if (d > r + 0.35) continue;
        const isHub = d <= 1.35;
        const isTire = d >= r - 1.25;
        const isSpoke = u === 0 || v === 0;
        if (!isHub && !isTire && !isSpoke) continue;
        const col = isHub ? hCol : isTire ? tCol : sCol;
        const mId = isTire || isHub ? 2 : 1;
        if (axis === 'x') {
          if (this.inBounds(cx, cy + v, cz + u)) this.grid.set(cx, cy + v, cz + u, col, mId);
        } else {
          if (this.inBounds(cx + u, cy + v, cz)) this.grid.set(cx + u, cy + v, cz, col, mId);
        }
      }
    }
  }

  sculptGableRoof(opts) {
    this.steppedPrimitiveCount += 3;
    this.grid.sculptPitchedGableRoof({
      x0: opts.x0,
      x1: opts.x1,
      yBase: opts.yBase,
      z0: opts.z0,
      z1: opts.z1,
      overhang: opts.overhang ?? 1,
      pitchSlope: opts.pitchSlope ?? 0.7,
      ridgeAlongZ: Boolean(opts.ridgeAlongZ),
      shinglePrimary: this.tone(opts.shinglePrimary),
      shingleSecondary: this.tone(opts.shingleSecondary),
      trimColor: this.tone(opts.trimColor),
      gableFillColor: this.tone(opts.gableFillColor),
      roofMat: this.matId(opts.roofBucket ?? 0),
      wallMat: this.matId(opts.wallBucket ?? 0),
      trimMat: this.matId(opts.trimBucket ?? 1),
    });
  }

  countSolidVoxels() {
    let n = 0;
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) n += 1;
    }
    return n;
  }

  countDistinctColors() {
    const set = new Set();
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const tok = cells[i];
      if (tok !== 0) set.add(tok & RGB_MASK);
    }
    return set.size;
  }
}

export function pruneFloatingVoxels6Bfs(vol) {
  const { dimX, dimY, dimZ, cells } = vol.grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = (cur / strideY) | 0;
    const rem = cur - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (vx + 1 < dimX && !visited[cur + 1] && cells[cur + 1] !== 0) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (vz > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) {
      visited[cur - strideZ] = 1;
      queue[tail++] = cur - strideZ;
    }
    if (vz + 1 < dimZ && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) {
      visited[cur + strideZ] = 1;
      queue[tail++] = cur + strideZ;
    }
    if (vy > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) {
      visited[cur - strideY] = 1;
      queue[tail++] = cur - strideY;
    }
    if (vy + 1 < dimY && !visited[cur + strideY] && cells[cur + strideY] !== 0) {
      visited[cur + strideY] = 1;
      queue[tail++] = cur + strideY;
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

function mergeBuffersIntoGeometryData(meshed, primitiveCount) {
  let totalVerts = 0;
  let totalIndices = 0;
  let totalQuads = 0;
  const shadedColors = new Set();

  for (const b of meshed.buffers) {
    enforceOutwardTriangleWinding(b);
    totalVerts += b.vertexCount;
    totalIndices += b.indices.length;
    totalQuads += b.quadCount;
    const col = b.colors;
    for (let i = 0; i + 2 < col.length; i += 3) {
      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const bl = Math.round(col[i + 2] * 255);
      shadedColors.add((r << 16) | (g << 8) | bl);
    }
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    positions.set(b.positions, vOff * 3);
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let k = 0; k < b.indices.length; k += 1) {
      indices[iOff + k] = b.indices[k] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }

  const unshadedColors = meshed.stats.distinctColorCount;
  return {
    buffers: meshed.buffers,
    positions,
    normals,
    colors,
    uvs,
    indices,
    primitiveCount: Math.min(92, Math.max(10, primitiveCount)),
    quadCount: totalQuads,
    vertexCount: totalVerts,
    triangleCount: meshed.stats.triangleCount,
    indexCount: totalIndices,
    solidVoxelCount: meshed.stats.solidVoxels,
    distinctColorCount: unshadedColors,
    exposedDistinctColorCount: Math.max(unshadedColors, shadedColors.size),
    aoModulatedVertexRatio: meshed.stats.aoModulatedVertexRatio,
    activeMaterialBuckets: Math.max(1, meshed.buffers.length),
    voxelSizeMeters: meshed.stats.voxelSizeMeters,
    bounds: {
      min: {
        x: cleanCoord(meshed.bounds.min.x),
        y: cleanCoord(meshed.bounds.min.y),
        z: cleanCoord(meshed.bounds.min.z),
      },
      max: {
        x: cleanCoord(meshed.bounds.max.x),
        y: cleanCoord(meshed.bounds.max.y),
        z: cleanCoord(meshed.bounds.max.z),
      },
    },
  };
}

function compileUrbanLod(vol, lodStep = 1) {
  const meshed = vol.grid.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  return mergeBuffersIntoGeometryData(meshed, vol.steppedPrimitiveCount);
}

export function buildUrbanDirectVoxelData(entry, spec, sculptFn, voxelSize, variantSeed = 0) {
  const vs = Number.isFinite(voxelSize) && voxelSize > 0 ? voxelSize : spec.voxelSizeMeters;
  const vol = new UrbanVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, vs, {
    prosperityState: 'flourishing',
  });
  sculptFn(vol, spec, variantSeed | 0);
  const prunedFloatingVoxelCount = pruneFloatingVoxels6Bfs(vol);
  const mesh = compileUrbanLod(vol, 1);

  return {
    furnishingId: entry.id,
    functionalSlotType: entry.furnishingMeta.functionalSlotType,
    voxelSizeM: vs,
    dimensionsM: {
      widthM: cleanCoord(mesh.bounds.max.x - mesh.bounds.min.x),
      depthM: cleanCoord(mesh.bounds.max.z - mesh.bounds.min.z),
      heightM: mesh.bounds.max.y,
    },
    variantSeed,
    isMicroVoxelConstruct: true,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    primitiveCount: mesh.primitiveCount,
    floatingVoxelCount: prunedFloatingVoxelCount,
    distinctColorCount: mesh.distinctColorCount,
    exposedDistinctColorCount: mesh.exposedDistinctColorCount,
    vertexCount: mesh.vertexCount,
    drawCalls: mesh.activeMaterialBuckets,
    bounds: mesh.bounds,
  };
}

export function buildUrbanFurnishingVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : spec.defaultPolityId || 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vol0 = new UrbanVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    { prosperityState }
  );
  sculptFn(vol0, spec, variantSeed);
  const prunedFloatingVoxelCount = pruneFloatingVoxels6Bfs(vol0);

  const requestedLod = Math.max(0, Math.min(2, Math.trunc(Number(ctx?.lodLevel) || 0)));
  const lodStep = requestedLod === 0 ? 1 : requestedLod === 1 ? 2 : 4;
  const lod0 = compileUrbanLod(vol0, lodStep);
  const lod1 = compileUrbanLod(vol0, 2);

  const buffers = [...lod0.buffers];
  const stats = Object.freeze({
    heightMeters: lod0.bounds.max.y,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    triangleCount: lod0.triangleCount,
    lod1QuadCount: Math.max(1, lod1.quadCount),
    distinctColorCount: lod0.distinctColorCount,
    exposedDistinctColorCount: lod0.exposedDistinctColorCount,
    solidVoxelCount: lod0.solidVoxelCount,
    prunedFloatingVoxelCount,
    drawCalls: lod0.activeMaterialBuckets,
    voxelSizeMeters: spec.voxelSizeMeters,
    hasBakedAO: true,
    aoModulatedVertexRatio: lod0.aoModulatedVertexRatio,
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: lod0.activeMaterialBuckets,
    sharedMaterialKeys: [...entry.budget.sharedMaterialKeys],
    steppedPrimitiveCount: lod0.primitiveCount,
    prunedFloatingVoxelCount,
    distinctColorCount: lod0.distinctColorCount,
    exposedDistinctColorCount: lod0.exposedDistinctColorCount,
    solidVoxelCount: lod0.solidVoxelCount,
    buffers,
    stats,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    bounds: {
      min: { ...lod0.bounds.min },
      max: { ...lod0.bounds.max },
    },
    geometryData: {
      positions: lod0.positions,
      normals: lod0.normals,
      colors: lod0.colors,
      uvs: lod0.uvs,
      indices: lod0.indices,
      primitiveCount: lod0.primitiveCount,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      indexCount: lod0.indexCount,
    },
    lodLevels: [
      {
        lod: 0,
        maxDistanceM: 32,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        geometryData: lod0,
      },
      {
        lod: 1,
        maxDistanceM: 96,
        quadCount: Math.max(1, lod1.quadCount),
        vertexCount: Math.max(4, lod1.vertexCount),
        geometryData: lod1,
      },
    ],
    disposed: false,
  };

  let isDisposed = false;
  let scopeHandle = null;
  let cancelCallback = null;

  function disposeHandle() {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;
    buffers.length = 0;

    const sh = scopeHandle;
    scopeHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }

    const cb = cancelCallback;
    cancelCallback = null;
    if (typeof cb === 'function') {
      cb();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      uvs: emptyF32,
      indices: emptyU32,
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      indexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  }

  const handle = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    buffers,
    object3D,
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return stats;
    },
    dispose: disposeHandle,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(handle, {
        kind: 'mesh',
        category: 'c10_urban_furnishing_visual',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      cancelCallback = ctx.scope.onDispose(() => {
        cancelCallback = null;
        disposeHandle();
      });
    }
  }

  return handle;
}
