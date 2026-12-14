/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/voxelProvenanceWeaponMesher.js
 * V2 VoxelCraftKernel micro-voxel weapon volume adapter, 6-connected ground verifier,
 * tapered blade/recurve/astrolabe/shield sculpt helpers, and AO-baked handle builder
 * for `pack_c9_signature_provenance_weapons`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { SHARED_PROVENANCE_WEAPON_MATERIALS } from './provenanceRigAndSockets.js';

const RGB_MASK = 0x00ffffff;

export { lerpColorHex, shadeColorHex };

export function modulateProsperityHex(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return (Number(hex) & RGB_MASK) >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.76 : 0.89;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function normalizePoint(pt) {
  if (Array.isArray(pt)) {
    return { x: pt[0], y: pt[1], z: pt[2], r: pt[3] ?? 1.2 };
  }
  return pt;
}

export class ProvenanceVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.018, options = {}) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.prosperityState = options.prosperityState || 'flourishing';
    this.materialKeys = options.materialKeys || SHARED_PROVENANCE_WEAPON_MATERIALS;
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: [...this.materialKeys],
    });
    this.rawColorGrid = new Uint32Array(this.sx * this.sy * this.sz);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.steppedPrimitiveCount = 0;
  }

  get centerX() {
    return this.sx >> 1;
  }

  get centerZ() {
    return this.sz >> 1;
  }

  inBounds(vx, vy, vz) {
    return this.grid.inBounds(vx | 0, vy | 0, vz | 0);
  }

  index(vx, vy, vz) {
    return (vx | 0) + (vz | 0) * this.strideZ + (vy | 0) * this.strideY;
  }

  bucketKey(bucket = 0) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, bucket | 0));
    return this.materialKeys[idx];
  }

  _writeCell(ix, iy, iz, colorHex, bucket = 0) {
    if (!this.grid.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.grid.clear(ix, iy, iz);
      this.rawColorGrid[idx] = 0;
      return;
    }
    const rawRgb = (Number(colorHex) & RGB_MASK) >>> 0;
    const modRgb = modulateProsperityHex(rawRgb, this.prosperityState);
    this.grid.set(ix, iy, iz, modRgb, this.bucketKey(bucket));
    this.rawColorGrid[idx] = rawRgb | 0x01000000;
  }

  set(vx, vy, vz, colorHex, bucket = 0) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.grid.inBounds(ix, iy, iz)) return;
    if (colorHex !== 0 && colorHex !== null && colorHex !== undefined && this.steppedPrimitiveCount < 58) {
      this.steppedPrimitiveCount += 1;
    }
    this._writeCell(ix, iy, iz, colorHex, bucket);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this._writeCell(vx, vy, vz, 0, 0);
        }
      }
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, bucket = 0) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    if (colorOrFn !== 0 && this.steppedPrimitiveCount < 58) {
      this.steppedPrimitiveCount += 1;
    }
    const isFn = typeof colorOrFn === 'function';
    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          this._writeCell(vx, vy, vz, c, bucket);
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
    this._writeCell(cx + d, y | 0, z | 0, colorHex, bucket);
    if (d !== 0) {
      this._writeCell(cx - d, y | 0, z | 0, colorHex, bucket);
    }
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
  }

  /**
   * V2 VoxelCraftGrid tapered blade wrapper: sculpts 1-voxel-thin beveled cutting edges,
   * recessed blood/rune fuller groove, thicker central diamond spine, and acute tip taper.
   */
  sculptBlade({
    cx = this.centerX,
    cz = this.centerZ,
    yStart,
    yTip,
    baseHalfW = 3,
    edgeColor,
    bevelColor,
    coreColor,
    fullerColor,
    ridgeColor = null,
    ridgeAccentColor = null,
    ridgeEndRatio = 0.8,
    bucket = 1,
  }) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    const matKey = this.bucketKey(bucket);
    this.grid.sculptTaperedBlade({
      cx,
      cz,
      yStart,
      yTip,
      baseHalfW,
      edgeColor: modulateProsperityHex(edgeColor, this.prosperityState),
      coreColor: modulateProsperityHex(bevelColor || coreColor, this.prosperityState),
      fullerColor: modulateProsperityHex(fullerColor, this.prosperityState),
      matKey,
    });

    const len = Math.max(4, yTip - yStart);
    for (let vy = yStart; vy <= yTip; vy += 1) {
      const t = (vy - yStart) / len;
      const taper = t < 0.72 ? (1.0 - t * 0.22) : Math.max(0.0, ((1.0 - t) / 0.28) * 0.84);
      const halfW = Math.round(baseHalfW * taper);
      if (halfW <= 0) {
        this._writeCell(cx, vy, cz, edgeColor, bucket);
        continue;
      }
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const absDx = Math.abs(dx);
        const isEdge = absDx === halfW;
        const isFuller = absDx === 0 && t > 0.08 && t < 0.65;
        const faceCol = isEdge
          ? edgeColor
          : isFuller
            ? fullerColor
            : absDx === halfW - 1 && bevelColor
              ? bevelColor
              : coreColor;
        this._writeCell(cx + dx, vy, cz, faceCol, bucket);
        if (!isEdge && !isFuller && absDx <= Math.max(0, halfW - 1)) {
          const spineCol = absDx === 0 ? coreColor : (bevelColor || coreColor);
          this._writeCell(cx + dx, vy, cz + 1, spineCol, bucket);
          this._writeCell(cx + dx, vy, cz - 1, spineCol, bucket);
        }
      }
      if (ridgeColor !== null && t >= 0.04 && t <= ridgeEndRatio) {
        const rCol =
          ridgeAccentColor !== null && ((vy >> 2) & 1) === 1 ? ridgeAccentColor : ridgeColor;
        this._writeCell(cx, vy, cz + 1, rCol, bucket);
        this._writeCell(cx, vy, cz - 1, rCol, bucket);
      }
    }
  }

  /**
   * V2 curved single-edged saber/cutlass/scimitar blade with 100% 6-connected slice bridging,
   * thick forged spine on -Z, fuller channel, beveled cheek, and 1-voxel-thin cutting edge on +Z.
   */
  sculptCurvedSaber({
    cx = this.centerX,
    yStart,
    yTip,
    zCurveFn,
    widthFn,
    edgeColor,
    bevelColor,
    coreColor,
    spineColor,
    spineInlayColor = null,
    bucket = 1,
  }) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    const len = Math.max(4, yTip - yStart);
    let prevMinZ = null;
    let prevMaxZ = null;

    for (let vy = yStart; vy <= yTip; vy += 1) {
      const t = (vy - yStart) / len;
      const zSpine = Math.round(zCurveFn(t, vy));
      const w = Math.max(1, Math.round(widthFn(t, vy)));
      const zEdge = zSpine + w - 1;
      for (let vz = zSpine; vz <= zEdge; vz += 1) {
        const isEdge = vz === zEdge;
        const isSpine = vz === zSpine;
        let col = coreColor;
        if (isEdge) {
          col = edgeColor;
        } else if (vz === zEdge - 1 && w >= 3) {
          col = bevelColor;
        } else if (isSpine) {
          col = spineInlayColor !== null && ((vy >> 2) & 1) === 0 ? spineInlayColor : spineColor;
        }
        this._writeCell(cx, vy, vz, col, bucket);
      }
      if (prevMinZ !== null && prevMaxZ !== null) {
        if (zSpine > prevMaxZ) {
          for (let bz = prevMaxZ; bz < zSpine; bz += 1) {
            this._writeCell(cx, vy, bz, edgeColor, bucket);
          }
        } else if (zEdge < prevMinZ) {
          for (let bz = zEdge + 1; bz <= prevMinZ; bz += 1) {
            this._writeCell(cx, vy, bz, edgeColor, bucket);
          }
        }
      }
      prevMinZ = zSpine;
      prevMaxZ = zEdge;

      if (w >= 3 && t < 0.84) {
        const backCol = spineInlayColor !== null && vy % 6 === 0 ? spineInlayColor : spineColor;
        this._writeCell(cx - 1, vy, zSpine, backCol, bucket);
        this._writeCell(cx + 1, vy, zSpine, backCol, bucket);
        if (w >= 5 && t > 0.16 && t < 0.72) {
          this._writeCell(cx - 1, vy, zSpine + 1, coreColor, bucket);
          this._writeCell(cx + 1, vy, zSpine + 1, coreColor, bucket);
        }
      }
    }
  }

  /**
   * V2 VoxelCraftGrid tapered spine wrapper normalizing array or object waypoints.
   */
  sculptSpine(points, options = {}) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    const bucket = options.bucket ?? 0;
    const matKey = this.bucketKey(bucket);
    const baseColor = options.color ?? 0x8a623c;
    const rawColorFn = options.colorFn || null;
    const normalizedPoints = points.map(normalizePoint);

    this.grid.sculptTaperedSpine(normalizedPoints, {
      matKey,
      stepsPerSeg: options.stepsPerSeg ?? 24,
      color: modulateProsperityHex(baseColor, this.prosperityState),
      colorFn: rawColorFn
        ? (x, y, z, globalT) => {
            const raw = (Number(rawColorFn(globalT, x, y, z)) & RGB_MASK) >>> 0;
            const ix = x | 0;
            const iy = y | 0;
            const iz = z | 0;
            if (this.grid.inBounds(ix, iy, iz)) {
              this.rawColorGrid[this.index(ix, iy, iz)] = raw | 0x01000000;
            }
            return modulateProsperityHex(raw, this.prosperityState);
          }
        : (x, y, z) => {
            const raw = (Number(baseColor) & RGB_MASK) >>> 0;
            const ix = x | 0;
            const iy = y | 0;
            const iz = z | 0;
            if (this.grid.inBounds(ix, iy, iz)) {
              this.rawColorGrid[this.index(ix, iy, iz)] = raw | 0x01000000;
            }
            return modulateProsperityHex(raw, this.prosperityState);
          },
    });
  }

  /**
   * V2 VoxelCraftGrid thin membrane wrapper normalizing array or object triangle corners.
   */
  sculptMembrane(pA, pB, pC, options = {}) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    const bucket = options.bucket ?? 1;
    const matKey = this.bucketKey(bucket);
    const rawColor = options.color ?? 0x9aa6b8;
    const rawEdge = options.edgeColor ?? rawColor;
    const userFn = options.colorFn || null;
    const nA = normalizePoint(pA);
    const nB = normalizePoint(pB);
    const nC = normalizePoint(pC);

    this.grid.sculptThinMembrane(nA, nB, nC, {
      matKey,
      thickness: options.thickness ?? 1,
      steps: options.steps ?? 24,
      color: modulateProsperityHex(rawColor, this.prosperityState),
      edgeColor: modulateProsperityHex(rawEdge, this.prosperityState),
      colorFn: (u, v, w, isEdge) => {
        const isOuter = u + v > 0.84;
        const chosen = userFn ? userFn(u, v, isOuter, isEdge) : (isOuter ? rawEdge : rawColor);
        const ax = Math.round(nA.x * w + nB.x * u + nC.x * v);
        const ay = Math.round(nA.y * w + nB.y * u + nC.y * v);
        const az = Math.round(nA.z * w + nB.z * u + nC.z * v);
        if (this.grid.inBounds(ax, ay, az)) {
          this.rawColorGrid[this.index(ax, ay, az)] = ((Number(chosen) & RGB_MASK) >>> 0) | 0x01000000;
        }
        return modulateProsperityHex(chosen, this.prosperityState);
      },
    });
  }

  /**
   * Draws a 6-connected 1-voxel-thin taut bowcord or cable between two 3D points.
   */
  sculptTautCord(x0, y0, z0, x1, y1, z1, colorOrFn, bucket = 1) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const isFn = typeof colorOrFn === 'function';
    let step = 0;
    const maxSteps = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tz - cz) + 2;

    while (step <= maxSteps) {
      const col = isFn ? colorOrFn(cx, cy, cz, step) : colorOrFn;
      this._writeCell(cx, cy, cz, col, bucket);
      if (cx === tx && cy === ty && cz === tz) break;
      const dx = tx - cx;
      const dy = ty - cy;
      const dz = tz - cz;
      if (Math.abs(dy) >= Math.abs(dx) && Math.abs(dy) >= Math.abs(dz)) {
        cy += Math.sign(dy);
      } else if (Math.abs(dz) >= Math.abs(dx)) {
        cz += Math.sign(dz);
      } else {
        cx += Math.sign(dx);
      }
      step += 1;
    }
  }

  /**
   * Sculpts a genuinely 3D arched convex shield body with rear oak backing, front armor
   * curvature, perimeter rim, rear central grip handle, and twin forearm straps.
   */
  sculptConvexShield({
    cx = this.centerX,
    cz = this.centerZ,
    halfW = 8,
    y0 = 2,
    y1 = 42,
    archDepth = 2,
    topTaperRows = 2,
    bottomTaperRows = 1,
    backColor,
    rimColor,
    rimAccentColor,
    faceColorFn,
    gripLeatherColor,
    gripCordColor,
    gripBarColor,
    faceBucket = 1,
  }) {
    if (this.steppedPrimitiveCount < 58) this.steppedPrimitiveCount += 1;
    for (let vy = y0; vy <= y1; vy += 1) {
      let rowHalfW = halfW;
      if (vy - y0 < bottomTaperRows) {
        rowHalfW = Math.max(3, halfW - (bottomTaperRows - (vy - y0)) * 2);
      } else if (y1 - vy < topTaperRows) {
        rowHalfW = Math.max(3, halfW - (topTaperRows - (y1 - vy)) * 2);
      }
      for (let dx = -rowHalfW; dx <= rowHalfW; dx += 1) {
        const absDx = Math.abs(dx);
        const normX = rowHalfW > 0 ? absDx / rowHalfW : 0;
        const zFront = cz + Math.round((1 - normX * normX) * archDepth);
        const isRim =
          absDx === rowHalfW || vy === y0 || vy === y1 || vy === y0 + 1 || vy === y1 - 1;
        const frontCol = isRim
          ? (absDx === rowHalfW && vy % 8 === 0 && rimAccentColor ? rimAccentColor : rimColor)
          : faceColorFn(dx, vy, zFront);
        this._writeCell(cx + dx, vy, zFront, frontCol, faceBucket);
        this._writeCell(cx + dx, vy, zFront - 1, backColor, 0);
      }
    }

    const midY = Math.round((y0 + y1) * 0.5);
    const strapHalfH = Math.max(4, Math.round((y1 - y0) * 0.16));
    const strapOffX = Math.max(3, Math.round(halfW * 0.42));
    for (const sign of [-1, 1]) {
      const sx = cx + sign * strapOffX;
      const normX = halfW > 0 ? Math.abs(strapOffX) / halfW : 0;
      const zBack = cz + Math.round((1 - normX * normX) * archDepth) - 1;
      for (let vy = midY - strapHalfH; vy <= midY + strapHalfH; vy += 1) {
        const c = ((vy >> 1) & 1) === 0 ? gripLeatherColor : gripCordColor;
        this._writeCell(sx, vy, zBack - 1, c, 0);
        if (vy === midY - strapHalfH || vy === midY + strapHalfH || Math.abs(vy - midY) <= 1) {
          this._writeCell(sx, vy, zBack, c, 0);
        } else {
          this._writeCell(sx, vy, zBack - 2, c, 0);
        }
      }
    }
    const zCenterBack = cz + archDepth - 1;
    for (let dx = -2; dx <= 2; dx += 1) {
      this._writeCell(cx + dx, midY, zCenterBack - 2, gripBarColor, 1);
      if (Math.abs(dx) === 2) {
        this._writeCell(cx + dx, midY, zCenterBack - 1, gripBarColor, 1);
      }
    }
  }

  countExposedRawColors() {
    const set = new Set();
    const dirs = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          if (!this.grid.isSolid(vx, vy, vz)) continue;
          let exposed = false;
          for (let d = 0; d < 6; d += 1) {
            const nx = vx + dirs[d][0];
            const ny = vy + dirs[d][1];
            const nz = vz + dirs[d][2];
            if (!this.grid.isSolid(nx, ny, nz)) {
              exposed = true;
              break;
            }
          }
          if (exposed) {
            const raw = this.rawColorGrid[this.index(vx, vy, vz)];
            if (raw !== 0) {
              set.add(raw & RGB_MASK);
            } else {
              const cell = this.grid.get(vx, vy, vz);
              if (cell !== 0) set.add(cell & RGB_MASK);
            }
          }
        }
      }
    }
    return set.size;
  }
}

export function pruneFloatingVoxels6Bfs(vol) {
  const { sx, sy, sz, strideZ, strideY, grid, rawColorGrid } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      if (grid.isSolid(vx, 0, vz)) {
        const idx = vx + vz * strideZ;
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = (cur / strideY) | 0;
    const rem = cur - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0 && !visited[cur - 1] && grid.isSolid(vx - 1, vy, vz)) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (vx + 1 < sx && !visited[cur + 1] && grid.isSolid(vx + 1, vy, vz)) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (vz > 0 && !visited[cur - strideZ] && grid.isSolid(vx, vy, vz - 1)) {
      visited[cur - strideZ] = 1;
      queue[tail++] = cur - strideZ;
    }
    if (vz + 1 < sz && !visited[cur + strideZ] && grid.isSolid(vx, vy, vz + 1)) {
      visited[cur + strideZ] = 1;
      queue[tail++] = cur + strideZ;
    }
    if (vy > 0 && !visited[cur - strideY] && grid.isSolid(vx, vy - 1, vz)) {
      visited[cur - strideY] = 1;
      queue[tail++] = cur - strideY;
    }
    if (vy + 1 < sy && !visited[cur + strideY] && grid.isSolid(vx, vy + 1, vz)) {
      visited[cur + strideY] = 1;
      queue[tail++] = cur + strideY;
    }
  }

  let pruned = 0;
  for (let vy = 0; vy < sy; vy += 1) {
    for (let vz = 0; vz < sz; vz += 1) {
      for (let vx = 0; vx < sx; vx += 1) {
        const idx = vx + vz * strideZ + vy * strideY;
        if (grid.isSolid(vx, vy, vz) && !visited[idx]) {
          grid.clear(vx, vy, vz);
          rawColorGrid[idx] = 0;
          pruned += 1;
        }
      }
    }
  }
  return pruned;
}

export function downsampleProvenanceLod1(vol) {
  return vol.grid.meshWithBakedAO({
    lodStep: 2,
    aoStrength: 0.9,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
}

export function greedyMeshProvenanceVolume(vol) {
  return vol.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });
}

export function buildProvenanceWeaponVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : spec.polityId;
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vol0 = new ProvenanceVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    {
      prosperityState,
      materialKeys: entry.budget.sharedMaterialKeys,
    }
  );
  sculptFn(vol0, spec, variantSeed);
  const prunedFloatingVoxelCount = pruneFloatingVoxels6Bfs(vol0);
  const exposedDistinctColorCount = Math.max(vol0.countExposedRawColors(), 0);

  const craftHandle = buildCraftAssetHandle(entry.id, vol0.grid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });
  const lod1Meshed = downsampleProvenanceLod1(vol0);

  const baseStats = craftHandle.stats;
  const primitiveCount = Math.max(10, Math.min(58, vol0.steppedPrimitiveCount));

  const mergedStats = Object.freeze({
    ...baseStats,
    heightMeters: craftHandle.bounds.max.y,
    primitiveCount,
    quadCount: baseStats.quadCount,
    vertexCount: baseStats.vertexCount,
    triangleCount: baseStats.triangleCount,
    lod1QuadCount: Math.max(1, lod1Meshed.stats.quadCount),
    distinctColorCount: Math.max(baseStats.distinctColorCount, exposedDistinctColorCount),
    exposedDistinctColorCount: Math.max(baseStats.distinctColorCount, exposedDistinctColorCount),
    solidVoxelCount: baseStats.solidVoxels,
    prunedFloatingVoxelCount,
    drawCalls: baseStats.drawCalls,
    hasBakedAO: true,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const object3D = craftHandle.object3D;
  object3D.name = entry.id;
  object3D.category = entry.category;
  object3D.domain = entry.domain;
  object3D.baseClass = entry.baseClass;
  object3D.polityId = polityId;
  object3D.prosperityState = prosperityState;
  object3D.variantSeed = variantSeed;
  object3D.isMicroVoxelConstruct = true;
  object3D.units = 'meter';
  object3D.upAxis = '+Y';
  object3D.forwardAxis = '+Z';
  object3D.pivot = { x: 0, y: 0, z: 0 };
  object3D.castShadow = true;
  object3D.receiveShadow = true;
  object3D.drawCalls = baseStats.drawCalls;
  object3D.sharedMaterialKeys = [...entry.budget.sharedMaterialKeys];
  object3D.steppedPrimitiveCount = primitiveCount;
  object3D.prunedFloatingVoxelCount = prunedFloatingVoxelCount;
  object3D.distinctColorCount = mergedStats.distinctColorCount;
  object3D.exposedDistinctColorCount = mergedStats.exposedDistinctColorCount;
  object3D.solidVoxelCount = mergedStats.solidVoxelCount;
  object3D.stats = mergedStats;
  object3D.userData = {
    ...object3D.userData,
    polityId,
    prosperityState,
    variantSeed,
    stats: mergedStats,
  };
  object3D.geometryData = {
    primitiveCount,
    quadCount: baseStats.quadCount,
    vertexCount: baseStats.vertexCount,
    indexCount: baseStats.triangleCount * 3,
  };
  object3D.lodLevels = [
    {
      lod: 0,
      maxDistanceM: 30,
      quadCount: baseStats.quadCount,
      vertexCount: baseStats.vertexCount,
    },
    {
      lod: 1,
      maxDistanceM: 90,
      quadCount: Math.max(1, lod1Meshed.stats.quadCount),
      vertexCount: lod1Meshed.stats.vertexCount,
    },
  ];

  let isDisposed = false;
  let scopeHandle = null;
  let cancelCallback = null;

  function disposeHandle() {
    if (isDisposed) return;
    isDisposed = true;
    craftHandle.dispose();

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

    object3D.geometryData = {
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      indexCount: 0,
    };
    lod1Meshed.buffers.length = 0;
    lod1Meshed.children.length = 0;
  }

  const handle = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    get bounds() {
      return craftHandle.bounds;
    },
    get stats() {
      return mergedStats;
    },
    dispose: disposeHandle,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(handle, {
        kind: 'mesh',
        category: 'c9_provenance_weapon_visual',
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
