/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/workwearVoxelMesher.js
 * V2 Micro-Voxel Garment Sculpting & 26-Neighbor Baked-AO Meshing Adapter for
 * `pack_c7_legacy_wardrobe_zone_meta` (Resculpt Wave R2-04a, domain: 'wardrobe').
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - 1-voxel thin draped aprons, storm slickers, wind mantles, and ribbon ties (`sculptThinMembrane`).
 * - Dual-channel dynamic fabric dyeing (5 primary shade stops + 4 secondary shade stops)
 *   with bit-exact invariant fixed hardware metal/glass channel (`CH_FIXED`).
 * - Zero Unicode emoji, zero middle-dot characters, and zero smooth geometry tokens.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_BASE = 0;
export const SHADE_DARK = 1;
export const SHADE_LIGHT = 2;
export const SHADE_DEEP = 3;
export const SHADE_HIGHLIGHT = 4;

export const WORKWEAR_SHARED_MATERIAL_KEYS = Object.freeze([
  'wardrobe_c7_workwear_fabric_shared',
  'wardrobe_c7_workwear_hardware_shared',
]);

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
  let factor = 0.98;
  if (shadeTier === SHADE_DARK) factor = 0.80;
  else if (shadeTier === SHADE_LIGHT) factor = 1.13;
  else if (shadeTier === SHADE_DEEP) factor = 0.65;
  else if (shadeTier === SHADE_HIGHLIGHT) factor = 1.26;

  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class WorkwearVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.022) {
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

  isSolid(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return false;
    return this.channels[vx + vz * this.strideZ + vy * this.strideY] !== CH_EMPTY;
  }

  has6Neighbor(vx, vy, vz) {
    return (
      this.isSolid(vx + 1, vy, vz) ||
      this.isSolid(vx - 1, vy, vz) ||
      this.isSolid(vx, vy + 1, vz) ||
      this.isSolid(vx, vy - 1, vz) ||
      this.isSolid(vx, vy, vz + 1) ||
      this.isSolid(vx, vy, vz - 1)
    );
  }

  clear(vx, vy, vz) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_EMPTY;
    this.shades[idx] = 0;
    this.fixedColors[idx] = 0;
  }

  setChannel(vx, vy, vz, channel, hexOrShade = SHADE_BASE) {
    if (channel === CH_EMPTY) this.clear(vx, vy, vz);
    else if (channel === CH_FIXED) this.setFixed(vx, vy, vz, hexOrShade);
    else if (channel === CH_SECONDARY) this.setSecondary(vx, vy, vz, hexOrShade);
    else this.setPrimary(vx, vy, vz, hexOrShade);
  }

  setPrimary(vx, vy, vz, shade = SHADE_BASE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_PRIMARY;
    this.shades[idx] = Math.max(0, Math.min(4, shade | 0));
    this.fixedColors[idx] = 0;
  }

  setSecondary(vx, vy, vz, shade = SHADE_BASE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_SECONDARY;
    this.shades[idx] = Math.max(0, Math.min(4, shade | 0));
    this.fixedColors[idx] = 0;
  }

  setFixed(vx, vy, vz, hardwareHex) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (Number(hardwareHex) & 0xffffff) >>> 0;
  }

  attachFixedZ(vx, vy, preferredZ, hardwareHex, protrude = true) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const prefZ = Math.round(preferredZ);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy) return;
    if (this.isSolid(ix, iy, prefZ) || this.has6Neighbor(ix, iy, prefZ)) {
      this.setFixed(ix, iy, prefZ, hardwareHex);
      return;
    }
    let bestZ = -1;
    let bestDist = 999;
    for (let z = 0; z < this.sz; z += 1) {
      if (this.isSolid(ix, iy, z)) {
        const d = Math.abs(z - prefZ);
        if (d < bestDist) {
          bestDist = d;
          bestZ = z;
        }
      }
    }
    if (bestZ >= 0) {
      const dir = prefZ >= bestZ ? 1 : -1;
      const targetZ = protrude ? Math.max(0, Math.min(this.sz - 1, bestZ + dir)) : bestZ;
      this.setFixed(ix, iy, targetZ, hardwareHex);
    } else {
      this.setFixed(ix, iy, prefZ, hardwareHex);
    }
  }

  box(x0, y0, z0, x1, y1, z1, channel, hexOrShade = 0) {
    const ax0 = Math.max(0, Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(this.sx - 1, Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(0, Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(this.sy - 1, Math.round(Math.max(y0, y1)));
    const az0 = Math.max(0, Math.round(Math.min(z0, z1)));
    const az1 = Math.min(this.sz - 1, Math.round(Math.max(z0, z1)));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;
    if (channel !== CH_EMPTY) {
      this.opCount += 1;
    }

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.setChannel(vx, vy, vz, channel, hexOrShade);
        }
      }
    }
  }

  /**
   * Stamps a stepped octagonal garment shell band between y0..y1 (inclusive).
   * Pass `wallThick = 0` for a solid occluded core or `wallThick >= 1` for a hollow collar/cuff.
   */
  octagonalShellBand(cx, cz, y0, y1, rx, rz, wallThick, channel, hexOrShade = 0) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const thick = wallThick > 0 ? (wallThick | 0) : 0;
    const outerCut = arx + arz - Math.max(2, Math.floor(Math.min(arx, arz) * 0.45));
    const irx = thick > 0 ? Math.max(0, arx - thick) : 0;
    const irz = thick > 0 ? Math.max(0, arz - thick) : 0;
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
            thick > 0 && irx > 0 && irz > 0 && dx <= irx && dz <= irz && dx + dz <= innerCut;
          if (insideInner) {
            this.clear(vx, vy, vz);
          } else {
            this.setChannel(vx, vy, vz, channel, hexOrShade);
          }
        }
      }
    }
  }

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
        const shade = dx <= Math.floor(arx * 0.5) ? SHADE_LIGHT : SHADE_DARK;
        this.setChannel(vx, y, vz, channel, shade);
      }
    }
  }

  /**
   * True 1-voxel-thin (`thickness: 1`) triangular cloth/apron/capelet/ribbon membrane
   * with 6-neighbor diagonal step bridging.
   */
  sculptThinMembrane(pA, pB, pC, options = {}) {
    const channel = options.channel ?? CH_PRIMARY;
    const shade = options.shade ?? SHADE_BASE;
    const edgeChannel = options.edgeChannel ?? channel;
    const edgeShade = options.edgeShade ?? SHADE_LIGHT;
    const thickness = Math.max(1, Math.min(2, Math.round(options.thickness ?? 1)));
    const steps = Math.max(14, Math.min(64, Math.round(options.steps ?? 22)));
    this.opCount += 2;

    const writePt = (ix, iy, iz, ch, val) => {
      this.setChannel(ix, iy, iz, ch, val);
      if (thickness === 2) {
        this.setChannel(ix, iy + 1, iz, ch, val);
      }
    };

    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      let prevX = null;
      let prevY = null;
      let prevZ = null;
      for (let j = 0; j <= steps - i; j += 1) {
        const v = j / steps;
        const w = 1 - u - v;
        if (w < 0) continue;
        const ix = Math.round(pA.x * w + pB.x * u + pC.x * v);
        const iy = Math.round(pA.y * w + pB.y * u + pC.y * v);
        const iz = Math.round(pA.z * w + pB.z * u + pC.z * v);
        const isEdge = u < 0.09 || v < 0.09 || w < 0.09;
        let ch = isEdge ? edgeChannel : channel;
        let val = isEdge ? edgeShade : shade;
        if (typeof options.styleFn === 'function') {
          const res = options.styleFn(u, v, w, isEdge, ix, iy, iz);
          if (res) {
            ch = res.channel ?? ch;
            val = res.shade ?? val;
          }
        }
        writePt(ix, iy, iz, ch, val);
        if (prevX !== null) {
          const md = Math.abs(ix - prevX) + Math.abs(iy - prevY) + Math.abs(iz - prevZ);
          if (md === 2) {
            if (ix !== prevX) writePt(ix, prevY, prevZ, ch, val);
            else writePt(prevX, iy, prevZ, ch, val);
          } else if (md === 3) {
            writePt(ix, prevY, prevZ, ch, val);
            writePt(ix, iy, prevZ, ch, val);
          }
        }
        prevX = ix;
        prevY = iy;
        prevZ = iz;
      }
    }
  }

  /**
   * Sculpts a 1-voxel-thin billowing pleated cloak, rain slicker, windrobe, or work apron
   * (`thickness: 1`, zero thick brick walls!) with `sculptThinMembrane` side gores.
   */
  sculptPleatedDrapeCurtain({
    cx,
    y0 = 0,
    y1,
    topHalfW,
    bottomHalfW,
    topZ,
    flareSteps = 2,
    dirZ = -1,
    centerSlitHalfW = 0,
    slitTopY = -1,
  }) {
    const spanY = Math.max(1, y1 - y0);
    const botZ = Math.max(1, Math.min(this.sz - 2, topZ + dirZ * flareSteps));

    this.sculptThinMembrane(
      { x: cx - topHalfW, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { x: cx - Math.max(2, topHalfW - 1), y: y0, z: botZ },
      {
        thickness: 1,
        steps: Math.max(16, spanY + 3),
        channel: CH_PRIMARY,
        shade: SHADE_DARK,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_LIGHT,
      }
    );
    this.sculptThinMembrane(
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx + bottomHalfW, y: y0, z: botZ },
      { x: cx + Math.max(2, topHalfW - 1), y: y0, z: botZ },
      {
        thickness: 1,
        steps: Math.max(16, spanY + 3),
        channel: CH_PRIMARY,
        shade: SHADE_LIGHT,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_LIGHT,
      }
    );

    let prevBaseZ = null;
    for (let vy = y1; vy >= y0; vy -= 1) {
      const tDown = (y1 - vy) / spanY;
      const halfW = Math.round(topHalfW + (bottomHalfW - topHalfW) * tDown);
      const baseZ = Math.max(1, Math.min(this.sz - 2, topZ + Math.round(dirZ * flareSteps * tDown)));
      const steppedZ = prevBaseZ !== null && baseZ !== prevBaseZ;

      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const adx = Math.abs(dx);
        if (centerSlitHalfW > 0 && vy <= slitTopY && adx <= centerSlitHalfW) continue;
        const vx = cx + dx;
        if (vx < 0 || vx >= this.sx) continue;

        const foldBand = Math.floor((dx + bottomHalfW) / 3) % 4;
        const isRidge = foldBand === 0 && vy > y0 + 1 && vy < y1 - 1 && adx < halfW - 1;
        const vz = Math.max(0, Math.min(this.sz - 1, isRidge ? baseZ + dirZ : baseZ));

        let ch = CH_PRIMARY;
        let sh = SHADE_BASE;
        if (vy === y0) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_LIGHT : SHADE_BASE;
        } else if (vy === y0 + 1) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_DARK : SHADE_DEEP;
        } else if (adx === halfW) {
          ch = CH_SECONDARY;
          sh = vy > y0 + Math.floor(spanY * 0.5) ? SHADE_LIGHT : SHADE_DARK;
        } else if (foldBand === 0) {
          sh = vy > y0 + Math.floor(spanY * 0.5) ? SHADE_HIGHLIGHT : SHADE_LIGHT;
        } else if (foldBand === 2) {
          sh = vy < y0 + Math.floor(spanY * 0.45) ? SHADE_DEEP : SHADE_DARK;
        } else if (foldBand === 1) {
          sh = SHADE_BASE;
        } else {
          sh = SHADE_DARK;
        }

        this.setChannel(vx, vy, vz, ch, sh);
        if (isRidge) this.setChannel(vx, vy, baseZ, ch, sh);
        if (steppedZ) this.setChannel(vx, vy, prevBaseZ, ch, sh);
      }
      prevBaseZ = baseZ;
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

  pruneFloatingToGround() {
    const total = this.sx * this.sy * this.sz;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let vz = 0; vz < this.sz; vz += 1) {
      for (let vx = 0; vx < this.sx; vx += 1) {
        const idx = vx + vz * this.strideZ;
        if (this.channels[idx] !== CH_EMPTY) {
          visited[idx] = 1;
          queue[tail] = idx;
          tail += 1;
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

    if (tail === 0) return;
    for (let i = 0; i < total; i += 1) {
      if (this.channels[i] !== CH_EMPTY && visited[i] === 0) {
        this.channels[i] = CH_EMPTY;
        this.shades[i] = 0;
        this.fixedColors[i] = 0;
      }
    }
  }

  toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex) {
    const craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...WORKWEAR_SHARED_MATERIAL_KEYS],
    });
    const distinctColorSet = new Set();
    let countPrimary = 0;
    let countSecondary = 0;
    let countFixed = 0;

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const ch = this.channels[idx];
          if (ch === CH_EMPTY) continue;

          let rgb = 0;
          let matId = 1;
          if (ch === CH_PRIMARY) {
            rgb = modulateShadeHex(primaryDyeHex, this.shades[idx]);
            matId = 1;
            countPrimary += 1;
          } else if (ch === CH_SECONDARY) {
            rgb = modulateShadeHex(secondaryDyeHex, this.shades[idx]);
            matId = 1;
            countSecondary += 1;
          } else {
            rgb = this.fixedColors[idx] & 0xffffff;
            matId = 2;
            countFixed += 1;
          }

          distinctColorSet.add(rgb);
          craftGrid.set(vx, vy, vz, rgb, matId);
        }
      }
    }

    return {
      craftGrid,
      countPrimary,
      countSecondary,
      countFixed,
      distinctColorCount: distinctColorSet.size,
    };
  }
}

let _visualScopeSeq = 0;

/**
 * Builds a pure-data handle for the 4 narrative slot-group zone atlas entries.
 */
export function buildZoneAtlasDataHandle(entry, ctx = {}) {
  const rawScope =
    ctx && typeof ctx === 'object' && ctx.scope && typeof ctx.scope === 'object'
      ? ctx.scope
      : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  let disposed = false;
  let cancelScope = null;
  const disposeAtlas = () => {
    if (disposed) return;
    disposed = true;
    const stop = cancelScope;
    cancelScope = null;
    if (typeof stop === 'function' && (!scope || !scope.disposed)) {
      stop();
    }
  };
  const object3D = {
    isObject3D: true,
    type: 'WardrobeZoneAtlasDataNode',
    name: entry.id,
    assetId: entry.id,
    domain: 'wardrobe',
    zoneAtlasMeta: entry.zoneAtlasMeta,
    children: [],
    dispose: disposeAtlas,
  };
  if (scope) {
    try {
      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScope = null;
          disposeAtlas();
        });
        if (typeof unsub === 'function' && !disposed) {
          cancelScope = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        _visualScopeSeq += 1;
        const tracked = scope.trackDisposable(
          () => {
            cancelScope = null;
            disposeAtlas();
          },
          {
            id: `atlas_${entry.id}_${_visualScopeSeq}`,
            category: 'disposable',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !disposed) {
          cancelScope = () => tracked.release();
        }
      }
    } catch (err) {
      disposeAtlas();
      throw err;
    }
  }
  return Object.freeze({
    assetId: entry.id,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose: disposeAtlas,
  });
}

export function measureWorkwearLod0(spec) {
  const grid = spec.sculptFn();
  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();
  const primaryDyeHex = parseDyeHex(spec.defaultPrimaryHex, 0x777777);
  const secondaryDyeHex = parseDyeHex(spec.defaultSecondaryHex, 0x999999);
  const { craftGrid } = grid.toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex);
  const meshed = craftGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    voxelSizeMeters: grid.voxelSize,
    bounds: Object.freeze({
      min: Object.freeze({ ...meshed.bounds.min }),
      max: Object.freeze({ ...meshed.bounds.max }),
    }),
    verts: meshed.stats.vertexCount,
    drawCalls: meshed.stats.drawCalls,
    prims: Math.max(14, Math.min(72, grid.opCount || 24)),
  };
}

/**
 * Lazily compiles a WorkwearVoxelGrid into a 2-draw-call V2 Baked-AO BuiltAssetHandle
 * supporting dual-channel dynamic dyeing (primaryDyeHex/dyePrimary + secondaryDyeHex/dyeAccent)
 * while preserving fixed hardware colors bit-for-bit invariant.
 */
export function buildWorkwearVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();

  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const rawScope = safeCtx.scope && typeof safeCtx.scope === 'object' ? safeCtx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const shared =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : null;

  const rawPrimary = safeCtx.primaryDyeHex ?? safeCtx.dyePrimary;
  const rawSecondary = safeCtx.secondaryDyeHex ?? safeCtx.dyeAccent ?? safeCtx.dyeSecondary;

  const primaryDyeHex = parseDyeHex(rawPrimary, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(rawSecondary, spec.defaultSecondaryHex);

  const {
    craftGrid,
    countPrimary,
    countSecondary,
    countFixed,
    distinctColorCount,
  } = grid.toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex);

  const craftHandle = buildCraftAssetHandle(spec.id, craftGrid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const orderedBuffers = [];
  const subMeshes = [];
  const children = [];
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];

  let disposed = false;
  let cancelScopeHook = null;

  function disposeVisual() {
    if (disposed) return;
    disposed = true;
    const stop = cancelScopeHook;
    cancelScopeHook = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
        const h = retainedHandles[i];
        if (h && !h.disposed && typeof h.release === 'function') {
          if (!scope || !scope.disposed) {
            h.release();
          }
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
      orderedBuffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      craftHandle.dispose();
    }
  }

  let totalVertices = 0;
  let totalQuads = 0;
  let object3D;

  try {
    for (const matKey of WORKWEAR_SHARED_MATERIAL_KEYS) {
      const found = craftHandle.object3D.buffers.find((b) => b.materialKey === matKey);
      if (found) orderedBuffers.push(found);
    }

    for (let m = 0; m < orderedBuffers.length; m += 1) {
      const buf = orderedBuffers[m];
      const matKey = buf.materialKey;
      const isHardware = matKey === WORKWEAR_SHARED_MATERIAL_KEYS[1];
      const posArray = buf.positions;
      const normArray = buf.normals;
      const colArray = buf.colors;
      const idxArray = buf.indices;

      let geomDisposed = false;
      const geometry = {
        isBufferGeometry: true,
        type: 'GreedyMicroVoxelBufferGeometry',
        name: `${spec.id}_${matKey}_geo`,
        attributes: {
          position: { itemSize: 3, count: buf.vertexCount, array: posArray },
          normal: { itemSize: 3, count: buf.vertexCount, array: normArray },
          color: { itemSize: 3, count: buf.vertexCount, array: colArray },
        },
        index: { itemSize: 1, count: idxArray.length, array: idxArray },
        get disposed() {
          return geomDisposed;
        },
        dispose() {
          geomDisposed = true;
        },
      };

      if (hasRetain) {
        const gpuBytes =
          posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength;
        let geomHandle;
        try {
          geomHandle = scope.retain(geometry, {
            kind: 'geometry',
            estimatedGpuBytes: gpuBytes,
          });
        } catch (err) {
          geometry.dispose();
          throw err;
        }
        retainedHandles.push(geomHandle);
      } else {
        ownedGeometries.push(geometry);
      }

      let material = shared && shared[matKey] ? shared[matKey] : null;
      if (!material) {
        let matDisposed = false;
        const createdMaterial = {
          isMaterial: true,
          key: matKey,
          vertexColors: true,
          roughness: isHardware ? 0.34 : 0.78,
          metalness: isHardware ? 0.82 : 0.04,
          get disposed() {
            return matDisposed;
          },
          dispose() {
            matDisposed = true;
          },
        };
        if (hasRetain) {
          let matHandle;
          try {
            matHandle = scope.retain(createdMaterial, {
              kind: 'material',
              sharedKey: matKey,
              estimatedGpuBytes: 256,
            });
          } catch (err) {
            createdMaterial.dispose();
            throw err;
          }
          retainedHandles.push(matHandle);
          if (matHandle && matHandle.value && matHandle.value !== createdMaterial) {
            createdMaterial.dispose();
            material = matHandle.value;
          } else {
            material = (matHandle && matHandle.value) || createdMaterial;
          }
        } else {
          ownedMaterials.push(createdMaterial);
          material = createdMaterial;
        }
      }

      const channelRole = isHardware ? 'hardware_fixed' : 'dyeable_fabric';
      children.push({
        isObject3D: true,
        isMesh: true,
        name: `${spec.id}_${matKey}`,
        materialKey: matKey,
        sharedMaterialKey: matKey,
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
        quadCount: buf.quadCount,
        vertexCount: buf.vertexCount,
        positions: posArray,
        normals: normArray,
        colors: colArray,
        indices: idxArray,
      });

      totalVertices += buf.vertexCount;
      totalQuads += buf.quadCount;
    }

    const dyeState = {
      primaryDyeHex,
      secondaryDyeHex,
      primaryVoxelCount: countPrimary,
      secondaryVoxelCount: countSecondary,
      fixedHardwareVoxelCount: countFixed,
      distinctColorCount,
    };

    const voxelStats = {
      voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
      solidVoxels: countPrimary + countSecondary + countFixed,
      distinctColorCount,
      vertexCount: totalVertices,
      quadCount: totalQuads,
      drawCalls: subMeshes.length,
      hasBakedAO: true,
      aoModulatedVertexRatio: craftHandle.stats.aoModulatedVertexRatio,
      boundsMinY: craftHandle.bounds.min.y,
      boundsMaxY: craftHandle.bounds.max.y,
    };

    object3D = {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: spec.id,
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      pivotOrigin: 'feet_bottom_center',
      slot: spec.slot,
      shellLayer: spec.shellLayer,
      shellOffsetMeters: spec.shellOffsetMeters,
      domain: 'wardrobe',
      hybridRenderHints: spec.hybridRenderHints,
      bounds: craftHandle.bounds,
      buffers: orderedBuffers,
      stats: craftHandle.stats,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      children,
      voxelStats,
      dyeState,
      mesh: {
        geometryMode: 'greedy_micro_voxel',
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        usesSmoothPrimitives: false,
        voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
        totalQuads,
        totalVertices,
        drawCallCount: subMeshes.length,
        subMeshes,
      },
      sharedMaterialKeys: [...WORKWEAR_SHARED_MATERIAL_KEYS],
      userData: {
        assetId: spec.id,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        stats: craftHandle.stats,
      },
      get disposed() {
        return disposed;
      },
      dispose: disposeVisual,
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !disposed) {
        cancelScopeHook = unsub;
      }
    } else if (hasTrackDisposable) {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScopeHook = null;
          disposeVisual();
        },
        {
          id: `visual_${spec.id}_${_visualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !disposed) {
        cancelScopeHook = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
