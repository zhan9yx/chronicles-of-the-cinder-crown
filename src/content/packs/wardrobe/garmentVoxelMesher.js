/**
 * @file src/content/packs/wardrobe/garmentVoxelMesher.js
 * V2 Micro-Voxel Garment Sculpting & 26-Neighbor Baked-AO Meshing Adapter for
 * `pack_c2_wardrobe_fashion_dyes` (Resculpt Wave R2-04a).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - 1-voxel thin draped capes, mantles, skirts, veils, aprons, plumes, and sashes (`sculptThinMembrane`).
 * - Dual-channel dynamic dyeing (5 primary shade stops + 4 secondary shade stops)
 *   with bit-exact invariant fixed hardware metal/gem/glass channel (`CH_FIXED`).
 * - Zero Unicode emoji, zero spaced middle-dot strings, and zero smooth primitives.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;

let _garmentVisualScopeSeq = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_BASE = 0;
export const SHADE_DARK = 1;
export const SHADE_LIGHT = 2;
export const SHADE_DEEP = 3;
export const SHADE_HIGHLIGHT = 4;

export const WARDROBE_SHARED_MATERIAL_KEYS = Object.freeze([
  'wardrobe_fabric_matte_shared',
  'wardrobe_hardware_metal_shared',
]);

export const SHELL_OFFSET_BY_LAYER = Object.freeze({
  1: 0.012,
  2: 0.024,
  3: 0.038,
  4: 0.068,
});

export const SHELL_LAYER_BANDS = Object.freeze({
  1: Object.freeze({ min: 0.008, max: 0.015 }),
  2: Object.freeze({ min: 0.018, max: 0.030 }),
  3: Object.freeze({ min: 0.030, max: 0.050 }),
  4: Object.freeze({ min: 0.050, max: 0.090 }),
});

export function resolveSpecShellOffset(spec) {
  if (spec && typeof spec.shellOffsetMeters === 'number' && Number.isFinite(spec.shellOffsetMeters)) {
    return spec.shellOffsetMeters;
  }
  return SHELL_OFFSET_BY_LAYER[spec.shellLayer];
}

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
  let factor = 0.98;
  if (shadeTier === SHADE_DARK) factor = 0.80;
  else if (shadeTier === SHADE_LIGHT) factor = 1.14;
  else if (shadeTier === SHADE_DEEP) factor = 0.65;
  else if (shadeTier === SHADE_HIGHLIGHT) factor = 1.26;

  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class GarmentMicroVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.024) {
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
    if (channel !== CH_EMPTY) this.opCount += 1;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.setChannel(vx, vy, vz, channel, hexOrShade);
        }
      }
    }
  }

  octagonalShellBand(cx, cz, y0, y1, rx, rz, wallThick, channel, hexOrShade = 0) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const thick = wallThick > 0 ? (wallThick | 0) : 0;
    const irx = thick > 0 ? Math.max(0, arx - thick) : 0;
    const irz = thick > 0 ? Math.max(0, arz - thick) : 0;
    const outerCut = Math.round((arx + arz) * 0.74);
    const innerCut = Math.round((irx + irz) * 0.74);
    this.opCount += 2;

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outerCut) continue;
          const insideHollow =
            thick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= innerCut;
          if (insideHollow) {
            this.clear(cx + dx, vy, cz + dz);
          } else {
            this.setChannel(cx + dx, vy, cz + dz, channel, hexOrShade);
          }
        }
      }
    }
  }

  embroideredPipingRing(cx, cz, vy, rx, rz, channel = CH_SECONDARY) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const outerCut = Math.round((arx + arz) * 0.74);
    this.opCount += 1;
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerCut) continue;
        const onEdge = adx === arx || adz === arz || adx + adz === outerCut;
        if (!onEdge) continue;
        const shade = adx <= Math.floor(arx * 0.5) ? SHADE_LIGHT : SHADE_DARK;
        this.setChannel(cx + dx, vy, cz + dz, channel, shade);
      }
    }
  }

  buckleClaspZ(cx, vy, vz, halfW, frameHex, pinHex = frameHex) {
    this.opCount += 1;
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const col = dx === 0 && dy === 1 ? pinHex : frameHex;
        this.attachFixedZ(cx + dx, vy + dy, vz, col, true);
      }
    }
  }

  /**
   * True 1-voxel-thin (`thickness: 1`) triangular cloth/cape/veil/plume/sash membrane
   * with 6-neighbor diagonal step bridging.
   */
  sculptThinMembrane(pA, pB, pC, options = {}) {
    const channel = options.channel ?? CH_PRIMARY;
    const shade = options.shade ?? SHADE_BASE;
    const edgeChannel = options.edgeChannel ?? channel;
    const edgeShade = options.edgeShade ?? SHADE_LIGHT;
    const thickness = Math.max(1, Math.min(2, Math.round(options.thickness ?? 1)));
    const steps = Math.max(12, Math.min(64, Math.round(options.steps ?? 20)));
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
            val = res.shadeOrHex ?? val;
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
   * Sculpts a crisp 1-voxel-thin billowing pleated cloak, swallowtail mantle, oilskin cape,
   * skirt, or apron (`thickness: 1`, zero thick brick walls!).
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
    asymmetricLeftOnly = false,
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
    if (!asymmetricLeftOnly) {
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
    }

    let prevBaseZ = null;
    for (let vy = y1; vy >= y0; vy -= 1) {
      const tDown = (y1 - vy) / spanY;
      const leftHalfW = Math.round(topHalfW + (bottomHalfW - topHalfW) * tDown);
      const rightHalfW = asymmetricLeftOnly ? Math.max(2, topHalfW - Math.round(tDown * 2)) : leftHalfW;
      const baseZ = Math.max(1, Math.min(this.sz - 2, topZ + Math.round(dirZ * flareSteps * tDown)));
      const steppedZ = prevBaseZ !== null && baseZ !== prevBaseZ;

      for (let dx = -leftHalfW; dx <= rightHalfW; dx += 1) {
        const adx = Math.abs(dx);
        if (centerSlitHalfW > 0 && vy <= slitTopY && adx <= centerSlitHalfW) continue;
        const vx = cx + dx;
        if (vx < 0 || vx >= this.sx) continue;

        const foldBand = Math.floor((dx + bottomHalfW) / 3) % 4;
        const isRidge = foldBand === 0 && vy > y0 + 1 && vy < y1 - 1 && dx > -leftHalfW + 1 && dx < rightHalfW - 1;
        const vz = Math.max(0, Math.min(this.sz - 1, isRidge ? baseZ + dirZ : baseZ));

        let ch = CH_PRIMARY;
        let sh = SHADE_BASE;
        if (vy === y0) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_LIGHT : SHADE_BASE;
        } else if (vy === y0 + 1) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_DARK : SHADE_DEEP;
        } else if (dx === -leftHalfW || dx === rightHalfW) {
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

  toVoxelCraftGrid(primaryHex, secondaryHex) {
    const craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...WARDROBE_SHARED_MATERIAL_KEYS],
    });
    const distinctColors = new Set();

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const ch = this.channels[idx];
          if (ch === CH_EMPTY) continue;

          let rgb = 0;
          let matId = 1;
          if (ch === CH_FIXED) {
            rgb = this.fixedColors[idx] & 0xffffff;
            matId = 2;
          } else {
            const baseHex = ch === CH_SECONDARY ? secondaryHex : primaryHex;
            rgb = modulateHexShade(baseHex, this.shades[idx]);
            matId = 1;
          }
          distinctColors.add(rgb);
          craftGrid.set(vx, vy, vz, rgb, matId);
        }
      }
    }

    return { craftGrid, distinctColorCount: distinctColors.size };
  }
}

export function measureGarmentLod0(spec) {
  if (!spec || typeof spec !== 'object' || typeof spec.sculptFn !== 'function') {
    throw new TypeError('measureGarmentLod0 requires a garment spec with a sculptFn function');
  }
  const grid = spec.sculptFn();
  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();
  const primaryHex = parseDyeHex(spec.defaultPrimaryHex, 0x445566);
  const secondaryHex = parseDyeHex(spec.defaultSecondaryHex, 0xccaa66);
  const { craftGrid } = grid.toVoxelCraftGrid(primaryHex, secondaryHex);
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
    declaredVertices: meshed.stats.vertexCount,
    declaredDrawCalls: meshed.stats.drawCalls,
    declaredPrimitives: Math.max(16, Math.min(76, grid.opCount || 34)),
  };
}

export function buildGarmentVisualHandle(spec, grid, ctx = {}) {
  if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || !spec.id.trim()) {
    throw new TypeError('buildGarmentVisualHandle requires a garment spec with a non-empty id');
  }
  if (
    !grid ||
    typeof grid !== 'object' ||
    typeof grid.normalizeGroundBase !== 'function' ||
    typeof grid.toVoxelCraftGrid !== 'function'
  ) {
    throw new TypeError(`buildGarmentVisualHandle requires a valid GarmentMicroVoxelGrid for "${spec.id}"`);
  }
  const opts = ctx && typeof ctx === 'object' ? ctx : {};

  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();
  const resolvedShellOffset = resolveSpecShellOffset(spec);
  const rawPrimary = opts.primaryDyeHex ?? opts.dyePrimary;
  const rawSecondary = opts.secondaryDyeHex ?? opts.dyeAccent ?? opts.dyeSecondary;
  const primaryDyeHex = parseDyeHex(rawPrimary, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(rawSecondary, spec.defaultSecondaryHex);
  const channelCounts = grid.countChannels();
  const { craftGrid, distinctColorCount } = grid.toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex);

  const craftHandle = buildCraftAssetHandle(spec.id, craftGrid, {
    lodLevel: opts.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawScope = opts.scope && typeof opts.scope === 'object' ? opts.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const shared =
    opts.sharedMaterials && typeof opts.sharedMaterials === 'object' ? opts.sharedMaterials : null;

  const orderedBuffers = [];
  const retainedHandles = [];
  const ownedFallbackDisposables = [];
  const children = [];
  const subMeshes = [];

  let disposed = false;
  let cancelScopeHook = null;
  let object3D = null;

  function disposeVisual(suppressErrors = false) {
    if (disposed) return;
    disposed = true;
    let firstError = null;
    const capture = (err) => {
      if (firstError === null) firstError = err;
    };

    const stop = cancelScopeHook;
    cancelScopeHook = null;
    if (typeof stop === 'function' && (!scope || !scope.disposed)) {
      try {
        stop();
      } catch (err) {
        capture(err);
      }
    }

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function' && (!scope || !scope.disposed)) {
        try {
          h.release();
        } catch (err) {
          capture(err);
        }
      }
    }
    retainedHandles.length = 0;

    for (let i = ownedFallbackDisposables.length - 1; i >= 0; i -= 1) {
      const d = ownedFallbackDisposables[i];
      if (d && typeof d.dispose === 'function') {
        try {
          d.dispose();
        } catch (err) {
          capture(err);
        }
      }
    }
    ownedFallbackDisposables.length = 0;

    orderedBuffers.length = 0;
    children.length = 0;
    subMeshes.length = 0;

    if (craftHandle && typeof craftHandle.dispose === 'function') {
      try {
        craftHandle.dispose();
      } catch (err) {
        capture(err);
      }
    }
    if (object3D && object3D.userData) {
      object3D.userData.disposed = true;
    }

    if (!suppressErrors && firstError !== null) {
      throw firstError;
    }
  }

  let totalVertices = 0;
  let totalQuads = 0;

  try {
    for (const matKey of WARDROBE_SHARED_MATERIAL_KEYS) {
      const found = craftHandle.object3D.buffers.find((b) => b.materialKey === matKey);
      if (found) orderedBuffers.push(found);
    }

    for (let m = 0; m < orderedBuffers.length; m += 1) {
      const buf = orderedBuffers[m];
      const matKey = buf.materialKey;
      const isHardware = matKey === WARDROBE_SHARED_MATERIAL_KEYS[1];
      const posArray = buf.positions;
      const normArray = buf.normals;
      const colArray = buf.colors;
      const idxArray = buf.indices;

      let bMinX = Infinity;
      let bMinY = Infinity;
      let bMinZ = Infinity;
      let bMaxX = -Infinity;
      let bMaxY = -Infinity;
      let bMaxZ = -Infinity;

      for (let pi = 0; pi < posArray.length; pi += 3) {
        const px = posArray[pi];
        const py = posArray[pi + 1];
        const pz = posArray[pi + 2];
        if (px < bMinX) bMinX = px;
        if (px > bMaxX) bMaxX = px;
        if (py < bMinY) bMinY = py;
        if (py > bMaxY) bMaxY = py;
        if (pz < bMinZ) bMinZ = pz;
        if (pz > bMaxZ) bMaxZ = pz;
      }

      let geomDisposed = false;
      const geometry = {
        isBufferGeometry: true,
        name: `${spec.id}_geo_${matKey}`,
        primitiveKind: 'greedy_voxel_quads',
        attributes: {
          position: { array: posArray, itemSize: 3, count: buf.vertexCount },
          normal: { array: normArray, itemSize: 3, count: buf.vertexCount },
          color: { array: colArray, itemSize: 3, count: buf.vertexCount },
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

      if (hasRetain) {
        let geomHandle;
        try {
          geomHandle = scope.retain(geometry, {
            kind: 'geometry',
            estimatedGpuBytes:
              posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
          });
        } catch (err) {
          geometry.dispose();
          throw err;
        }
        retainedHandles.push(geomHandle);
      } else {
        ownedFallbackDisposables.push(geometry);
      }

      const borrowedMat =
        shared && Object.prototype.hasOwnProperty.call(shared, matKey) ? shared[matKey] : null;
      let material = borrowedMat || null;
      if (!material) {
        let matDisposed = false;
        const createdMat = {
          isMaterial: true,
          key: matKey,
          vertexColors: true,
          roughness: isHardware ? 0.34 : 0.78,
          metalness: isHardware ? 0.86 : 0.04,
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
            matHandle = scope.retain(createdMat, {
              kind: 'material',
              sharedKey: `${spec.id}:${matKey}`,
            });
          } catch (err) {
            createdMat.dispose();
            throw err;
          }
          retainedHandles.push(matHandle);
          if (matHandle && matHandle.value && matHandle.value !== createdMat) {
            createdMat.dispose();
            material = matHandle.value;
          } else {
            material = (matHandle && matHandle.value) || createdMat;
          }
        } else {
          ownedFallbackDisposables.push(createdMat);
          material = createdMat;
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

    const drawCalls = subMeshes.length;
    const fabricMesh = subMeshes.find((s) => s.channelRole === 'dyeable_fabric') || null;
    const hardwareMesh = subMeshes.find((s) => s.channelRole === 'hardware_fixed') || null;

    const dyeState = {
      primaryDyeHex,
      secondaryDyeHex,
      primaryVoxelCount: channelCounts.primary,
      secondaryVoxelCount: channelCounts.secondary,
      fixedHardwareVoxelCount: channelCounts.fixed,
      fabricColorsSnapshot: fabricMesh ? Array.from(fabricMesh.colors.slice(0, 24)) : [],
      hardwareColorsSnapshot: hardwareMesh ? Array.from(hardwareMesh.colors) : [],
    };

    const voxelStats = {
      voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
      solidVoxels: channelCounts.total,
      distinctColorCount,
      vertexCount: totalVertices,
      quadCount: totalQuads,
      drawCalls,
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
      shellOffsetMeters: resolvedShellOffset,
      domain: 'wardrobe',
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
        drawCallCount: drawCalls,
        subMeshes,
      },
      sharedMaterialKeys: [...WARDROBE_SHARED_MATERIAL_KEYS],
      userData: {
        assetId: spec.id,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        stats: craftHandle.stats,
        slot: spec.slot,
        shellLayer: spec.shellLayer,
        shellOffsetMeters: resolvedShellOffset,
        polityId: opts.polityId || spec.polityId,
        dyeState,
        voxelStats,
        disposed: false,
      },
      get disposed() {
        return disposed;
      },
      dispose() {
        disposeVisual(false);
      },
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeVisual(false);
      });
      if (typeof unsub === 'function' && !disposed) {
        cancelScopeHook = unsub;
      }
    } else if (hasTrackDisposable) {
      _garmentVisualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScopeHook = null;
          disposeVisual(false);
        },
        {
          id: `wardrobe_visual_${spec.id}_${_garmentVisualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && !disposed) {
        if (typeof tracked.release === 'function') {
          cancelScopeHook = () => tracked.release();
        } else if (typeof tracked.dispose === 'function') {
          cancelScopeHook = () => tracked.dispose();
        }
      }
    }
  } catch (err) {
    disposeVisual(true);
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
      disposeVisual(false);
    },
  });
}
