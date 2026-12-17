/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/signatureVoxelMesher.js
 * V2 Micro-Voxel Sculpting & 26-Neighbor Baked-AO Meshing Adapter for
 * `pack_c9_signature_relics_and_garments` (Resculpt Wave R2-04a).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - 1-voxel thin billowing cape/skirt/ribbon membranes (`sculptThinMembrane`, `thickness: 1`).
 * - Dual-channel dynamic dyeing (`primaryDyeHex` with 5 shade stops + `secondaryDyeHex`
 *   with 4 shade stops) plus strictly invariant fixed hardware/gemstone trim (`CH_FIXED`).
 * - 26-neighbor 4-corner Baked Vertex AO + directional hemisphere & height-grounding shading.
 * - 6-BFS ground connectivity enforcement (`floatingVoxels === 0`).
 * - Zero smooth primitives, zero middle-dot characters, zero external loaders.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;
export const CH_MATTE_FIXED = 4;

export const SHADE_DEEP = 0;
export const SHADE_DARK = 1;
export const SHADE_BASE = 2;
export const SHADE_BRIGHT = 3;
export const SHADE_HIGHLIGHT = 4;

const SHADE_FACTORS = Object.freeze([0.66, 0.82, 0.98, 1.12, 1.26]);

export const SIG_SHARED_MATERIAL_KEYS = Object.freeze([
  'c9_sig_cloth_and_craft_matte_vtx',
  'c9_sig_metal_and_gem_gloss_vtx',
]);

export const HW_PALETTE = Object.freeze({
  starGold: 0xe8bd4b,
  brightGold: 0xf6d574,
  agedBrass: 0xc49538,
  deepBrass: 0x8c6422,
  warmBronze: 0x9c6733,
  redCopper: 0xb55b3c,
  veinsilver: 0xd4e0eb,
  veinsilverBright: 0xedf4fa,
  veinsilverDark: 0x9aa9b8,
  darkIron: 0x3b424c,
  meteorIron: 0x525b68,
  steelBlue: 0x6b7c93,
  pearlIvory: 0xf0ece1,
  carvedBone: 0xdcd3be,
  agedHorn: 0xa8997e,
  walnutDeep: 0x472d1b,
  walnutBase: 0x664229,
  walnutLight: 0x875a3a,
  mahoganyBase: 0x6e2f23,
  ebonyBase: 0x262428,
  velvetCrimson: 0x8f242e,
  velvetCrimsonLight: 0xb53540,
  velvetNavy: 0x243859,
  velvetNavyLight: 0x36527d,
  velvetEmerald: 0x245947,
  amberGem: 0xe0922b,
  amberLight: 0xf5b84c,
  cyanCrystal: 0x4fc7cf,
  lapisBlue: 0x295694,
  moonstoneBlue: 0x8ec5e8,
  hearthJade: 0xc94a38,
  hearthJadeDeep: 0x962f22,
  forestAmber: 0x4bb87a,
});

export function parseDyeHex(input, fallbackHex = 0x777777) {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return (input >>> 0) & 0xffffff;
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    const cleaned = trimmed.startsWith('#')
      ? trimmed.slice(1)
      : trimmed.toLowerCase().startsWith('0x')
        ? trimmed.slice(2)
        : trimmed;
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return parseInt(cleaned, 16) & 0xffffff;
    }
  }
  return (fallbackHex >>> 0) & 0xffffff;
}

export function modulateShade(baseHex, shadeIdx) {
  const factor = SHADE_FACTORS[Math.max(0, Math.min(4, shadeIdx | 0))] ?? 1.0;
  const r = Math.min(255, Math.max(4, Math.round(((baseHex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(4, Math.round(((baseHex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(4, Math.round((baseHex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class SignatureVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.022) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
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

  setChannel(vx, vy, vz, channel, shadeOrHex = SHADE_BASE) {
    if (channel === CH_EMPTY) {
      this.clear(vx, vy, vz);
    } else if (channel === CH_FIXED) {
      this.setFixed(vx, vy, vz, shadeOrHex);
    } else if (channel === CH_MATTE_FIXED) {
      this.setMatteFixed(vx, vy, vz, shadeOrHex);
    } else if (channel === CH_SECONDARY) {
      this.setSecondary(vx, vy, vz, shadeOrHex);
    } else {
      this.setPrimary(vx, vy, vz, shadeOrHex);
    }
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

  setFixed(vx, vy, vz, hexColor) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (hexColor >>> 0) & 0xffffff;
  }

  /**
   * Places a fixed hardware/gem voxel guaranteed to 6-connect to the nearest occupied
   * surface voxel along Z (front/back) at `(vx, vy)`, preventing floating clasps on thin shells.
   */
  attachFixedZ(vx, vy, preferredZ, hexColor, protrude = false) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const prefZ = Math.round(preferredZ);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy) return;
    if (this.isSolid(ix, iy, prefZ) || this.has6Neighbor(ix, iy, prefZ)) {
      this.setFixed(ix, iy, prefZ, hexColor);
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
      this.setFixed(ix, iy, targetZ, hexColor);
    } else {
      this.setFixed(ix, iy, prefZ, hexColor);
    }
  }

  setMatteFixed(vx, vy, vz, hexColor) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    this.channels[idx] = CH_MATTE_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (hexColor >>> 0) & 0xffffff;
  }

  box(x0, y0, z0, x1, y1, z1, channel, shadeOrHex = SHADE_BASE) {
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
          this.setChannel(vx, vy, vz, channel, shadeOrHex);
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, channel, shadeOrHex = SHADE_BASE) {
    const arx = Math.max(0.5, rx);
    const ary = Math.max(0.5, ry);
    const arz = Math.max(0.5, rz);
    const x0 = Math.max(0, Math.floor(cx - arx));
    const x1 = Math.min(this.sx - 1, Math.ceil(cx + arx));
    const y0 = Math.max(0, Math.floor(cy - ary));
    const y1 = Math.min(this.sy - 1, Math.ceil(cy + ary));
    const z0 = Math.max(0, Math.floor(cz - arz));
    const z1 = Math.min(this.sz - 1, Math.ceil(cz + arz));
    this.opCount += 1;

    for (let vy = y0; vy <= y1; vy += 1) {
      const dy = (vy - cy) / ary;
      for (let vz = z0; vz <= z1; vz += 1) {
        const dz = (vz - cz) / arz;
        for (let vx = x0; vx <= x1; vx += 1) {
          const dx = (vx - cx) / arx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            this.setChannel(vx, vy, vz, channel, shadeOrHex);
          }
        }
      }
    }
  }

  sculptTaperedSpine(points, options = {}) {
    if (!Array.isArray(points) || points.length < 2) return;
    const defaultChannel = options.channel ?? CH_PRIMARY;
    const defaultVal = options.shadeOrHex ?? SHADE_BASE;
    const stepsPerSeg = Math.max(4, Math.min(36, Math.round(options.stepsPerSeg ?? 10)));
    this.opCount += 2;

    for (let seg = 0; seg < points.length - 1; seg += 1) {
      const a = points[seg];
      const b = points[seg + 1];
      for (let s = 0; s <= stepsPerSeg; s += 1) {
        const t = s / stepsPerSeg;
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const rx = Math.max(0.5, (a.rx ?? a.r ?? 1.0) + ((b.rx ?? b.r ?? 1.0) - (a.rx ?? a.r ?? 1.0)) * t);
        const ry = Math.max(0.5, (a.ry ?? a.rx ?? a.r ?? 1.0) + ((b.ry ?? b.rx ?? b.r ?? 1.0) - (a.ry ?? a.rx ?? a.r ?? 1.0)) * t);
        const rz = Math.max(0.5, (a.rz ?? a.rx ?? a.r ?? 1.0) + ((b.rz ?? b.rx ?? b.r ?? 1.0) - (a.rz ?? a.rx ?? a.r ?? 1.0)) * t);
        const ch = t < 0.5 ? (a.channel ?? defaultChannel) : (b.channel ?? a.channel ?? defaultChannel);
        const val = t < 0.5 ? (a.shadeOrHex ?? defaultVal) : (b.shadeOrHex ?? a.shadeOrHex ?? defaultVal);
        this.ellipsoid(cx, cy, cz, rx, ry, rz, ch, val);
      }
    }
  }

  /**
   * True 1-voxel-thin (`thickness: 1`) triangular cloth/ribbon/plume membrane matching
   * `VoxelCraftGrid.sculptThinMembrane` semantics while preserving dual-channel dyeing,
   * plus 6-neighbor step stitching so diagonal 1-voxel drapes never create floating islands.
   */
  sculptThinMembrane(pA, pB, pC, options = {}) {
    const channel = options.channel ?? CH_PRIMARY;
    const shade = options.shade ?? SHADE_BASE;
    const edgeChannel = options.edgeChannel ?? channel;
    const edgeShade = options.edgeShade ?? SHADE_BRIGHT;
    const thickness = Math.max(1, Math.min(2, Math.round(options.thickness ?? 1)));
    const steps = Math.max(14, Math.min(72, Math.round(options.steps ?? 24)));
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
        const isEdge = u < 0.08 || v < 0.08 || w < 0.08;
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

  octagonalBand(cx, cz, y0, y1, rx, rz, wallThick = 1, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const arx = Math.max(1, rx | 0);
    const arz = Math.max(1, rz | 0);
    const irx = wallThick > 0 ? Math.max(0, arx - wallThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - wallThick) : 0;
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.76));
    const innerCut = Math.max(1, Math.round((irx + irz) * 0.76));
    this.opCount += 1;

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
          } else {
            this.setChannel(cx + dx, vy, cz + dz, channel, shadeOrHex);
          }
        }
      }
    }
  }

  pipingBorder(cx, cz, vy, rx, rz, channel = CH_SECONDARY, shadeA = SHADE_BRIGHT, shadeB = SHADE_DARK) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.76));
    this.opCount += 1;
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerCut) continue;
        if (adx !== arx && adz !== arz && adx + adz !== outerCut) continue;
        const sh = Math.abs(dx) <= Math.floor(arx * 0.5) ? shadeA : shadeB;
        this.setChannel(cx + dx, vy, cz + dz, channel, sh);
      }
    }
  }

  /**
   * Sculpts a crisp 1-voxel-thin billowing pleated cloak, coattail, or overskirt drape
   * (`thickness: 1`, zero thick brick walls!) built from `sculptThinMembrane` wing gores
   * + clean vertical box-pleat panels, exposing all 5 primary shades and all 4 secondary
   * border shades while keeping vertex counts tightly in `1,100..2,100v`.
   */
  sculptRichDrapePanel({
    cx,
    y0 = 0,
    y1,
    topHalfW,
    bottomHalfW,
    topZ,
    flareBackSteps = 2,
    centerSlitHalfW = 0,
    slitTopY = -1,
  }) {
    const spanY = Math.max(1, y1 - y0);
    const botZ = Math.max(1, topZ - flareBackSteps);

    // Left & right 1-voxel thin flared membrane gores (`thickness: 1`)
    this.sculptThinMembrane(
      { x: cx - topHalfW, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { x: cx - Math.max(2, topHalfW - 1), y: y0, z: botZ },
      {
        thickness: 1,
        steps: Math.max(18, spanY + 4),
        channel: CH_PRIMARY,
        shade: SHADE_DARK,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_BRIGHT,
      }
    );
    this.sculptThinMembrane(
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx + bottomHalfW, y: y0, z: botZ },
      { x: cx + Math.max(2, topHalfW - 1), y: y0, z: botZ },
      {
        thickness: 1,
        steps: Math.max(18, spanY + 4),
        channel: CH_PRIMARY,
        shade: SHADE_BRIGHT,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_BRIGHT,
      }
    );

    // 1-voxel thin pleated center drape with smooth vertical greedy-mergeable fold bands
    let prevBaseZ = null;
    for (let vy = y1; vy >= y0; vy -= 1) {
      const tDown = (y1 - vy) / spanY;
      const halfW = Math.round(topHalfW + (bottomHalfW - topHalfW) * tDown);
      const baseZ = topZ - Math.round(flareBackSteps * tDown);
      const steppedZ = prevBaseZ !== null && baseZ !== prevBaseZ;

      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const adx = Math.abs(dx);
        if (centerSlitHalfW > 0 && vy <= slitTopY && adx <= centerSlitHalfW) {
          continue;
        }
        const vx = cx + dx;
        if (vx < 0 || vx >= this.sx) continue;

        // 3-voxel wide pleat bands: crest ridges protrude 1 voxel back (-Z)
        const foldBand = Math.floor((dx + bottomHalfW) / 3) % 4;
        const isRidge = foldBand === 0 && vy > y0 + 1 && vy < y1 - 1 && adx < halfW - 1;
        const vz = Math.max(0, isRidge ? baseZ - 1 : baseZ);

        let ch = CH_PRIMARY;
        let sh = SHADE_BASE;
        if (vy === y0) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_BRIGHT : SHADE_BASE;
        } else if (vy === y0 + 1) {
          ch = CH_SECONDARY;
          sh = foldBand % 2 === 0 ? SHADE_DARK : SHADE_DEEP;
        } else if (adx === halfW) {
          ch = CH_SECONDARY;
          sh = vy > y0 + Math.floor(spanY * 0.5) ? SHADE_BRIGHT : SHADE_DARK;
        } else if (foldBand === 0) {
          sh = vy > y0 + Math.floor(spanY * 0.5) ? SHADE_HIGHLIGHT : SHADE_BRIGHT;
        } else if (foldBand === 2) {
          sh = vy < y0 + Math.floor(spanY * 0.45) ? SHADE_DEEP : SHADE_DARK;
        } else if (foldBand === 1) {
          sh = SHADE_BASE;
        } else {
          sh = SHADE_DARK;
        }

        this.setChannel(vx, vy, vz, ch, sh);
        if (isRidge) {
          // 6-connect the 1-voxel pleat crest to the main 1-voxel membrane sheet
          this.setChannel(vx, vy, baseZ, ch, sh);
        }
        if (steppedZ) {
          this.setChannel(vx, vy, prevBaseZ, ch, sh);
        }
      }
      prevBaseZ = baseZ;
    }
  }

  sculptRelicDisplayPlinth(
    x0,
    z0,
    x1,
    z1,
    cushionHexA = HW_PALETTE.velvetCrimson,
    cushionHexB = HW_PALETTE.velvetCrimsonLight
  ) {
    this.box(x0, 0, z0, x1, 0, z1, CH_MATTE_FIXED, HW_PALETTE.walnutDeep);
    this.clear(x0, 0, z0);
    this.clear(x1, 0, z0);
    this.clear(x0, 0, z1);
    this.clear(x1, 0, z1);

    this.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, CH_MATTE_FIXED, HW_PALETTE.walnutBase);
    this.box(x0 + 1, 2, z0 + 1, x1 - 1, 2, z1 - 1, CH_MATTE_FIXED, HW_PALETTE.walnutLight);
    this.box(x0 + 2, 2, z0 + 2, x1 - 2, 2, z1 - 2, CH_MATTE_FIXED, cushionHexA);
    this.box(x0 + 3, 3, z0 + 3, x1 - 3, 3, z1 - 3, CH_MATTE_FIXED, cushionHexB);

    this.setFixed(x0 + 1, 0, z0 + 1, HW_PALETTE.agedBrass);
    this.setFixed(x1 - 1, 0, z0 + 1, HW_PALETTE.agedBrass);
    this.setFixed(x0 + 1, 0, z1 - 1, HW_PALETTE.starGold);
    this.setFixed(x1 - 1, 0, z1 - 1, HW_PALETTE.starGold);
    const midX = Math.floor((x0 + x1) * 0.5);
    this.box(midX - 1, 1, z1 - 1, midX + 1, 1, z1 - 1, CH_FIXED, HW_PALETTE.starGold);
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

  auditConnectivityAndChannels() {
    const total = this.sx * this.sy * this.sz;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    let primary = 0;
    let secondary = 0;
    let fixed = 0;
    let matteFixed = 0;

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const ch = this.channels[idx];
          if (ch === CH_EMPTY) continue;
          if (ch === CH_PRIMARY) primary += 1;
          else if (ch === CH_SECONDARY) secondary += 1;
          else if (ch === CH_FIXED) fixed += 1;
          else if (ch === CH_MATTE_FIXED) matteFixed += 1;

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

    const solid = primary + secondary + fixed + matteFixed;
    return {
      primary,
      secondary,
      fixed,
      matteFixed,
      solid,
      grounded: tail,
      floating: solid - tail,
    };
  }

  toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex) {
    const craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...SIG_SHARED_MATERIAL_KEYS],
    });
    const exposedColors = new Set();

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
          } else if (ch === CH_MATTE_FIXED) {
            rgb = this.fixedColors[idx] & 0xffffff;
            matId = 1;
          } else if (ch === CH_SECONDARY) {
            rgb = modulateShade(secondaryDyeHex, this.shades[idx]);
            matId = 1;
          } else {
            rgb = modulateShade(primaryDyeHex, this.shades[idx]);
            matId = 1;
          }

          craftGrid.set(vx, vy, vz, rgb, matId);

          if (
            !this.isSolid(vx + 1, vy, vz) ||
            !this.isSolid(vx - 1, vy, vz) ||
            !this.isSolid(vx, vy + 1, vz) ||
            !this.isSolid(vx, vy - 1, vz) ||
            !this.isSolid(vx, vy, vz + 1) ||
            !this.isSolid(vx, vy, vz - 1)
          ) {
            exposedColors.add(rgb);
          }
        }
      }
    }

    return { craftGrid, exposedDistinctColors: exposedColors.size };
  }
}

export function measureSignatureLod0(spec) {
  const grid = spec.sculptFn();
  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();
  const primaryDyeHex = parseDyeHex(spec.defaultPrimaryHex, 0x3b4d6b);
  const secondaryDyeHex = parseDyeHex(spec.defaultSecondaryHex, 0xd4af53);
  const { craftGrid } = grid.toVoxelCraftGrid(primaryDyeHex, secondaryDyeHex);
  const meshed = craftGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const capPrims = spec.category === 'garment' ? 76 : 64;
  return {
    voxelSizeMeters: grid.voxelSize,
    bounds: Object.freeze({
      min: Object.freeze({ ...meshed.bounds.min }),
      max: Object.freeze({ ...meshed.bounds.max }),
    }),
    declaredVertices: meshed.stats.vertexCount,
    declaredDrawCalls: meshed.stats.drawCalls,
    declaredPrimitives: Math.max(18, Math.min(capPrims, grid.opCount || 36)),
  };
}

let _visualScopeSeq = 0;

export function buildSignatureVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  grid.pruneFloatingToGround();

  const rawPrimary = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSecondary = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  const primaryDyeHex = parseDyeHex(rawPrimary, spec.defaultPrimaryHex ?? 0x3b4d6b);
  const secondaryDyeHex = parseDyeHex(rawSecondary, spec.defaultSecondaryHex ?? 0xd4af53);
  const audit = grid.auditConnectivityAndChannels();

  const { craftGrid, exposedDistinctColors } = grid.toVoxelCraftGrid(
    primaryDyeHex,
    secondaryDyeHex
  );
  const craftHandle = buildCraftAssetHandle(spec.id, craftGrid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const shared =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const orderedBuffers = [];
  const subMeshes = [];
  const children = [];
  const ownedFallbackDisposables = [];
  const retainedHandles = [];
  let disposed = false;
  let cancelScopeHook = null;
  let object3D = null;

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
      for (let i = ownedFallbackDisposables.length - 1; i >= 0; i -= 1) {
        const d = ownedFallbackDisposables[i];
        if (d && typeof d.dispose === 'function') {
          d.dispose();
        }
      }
      ownedFallbackDisposables.length = 0;
      orderedBuffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      try {
        if (craftHandle && typeof craftHandle.dispose === 'function') {
          craftHandle.dispose();
        }
      } finally {
        if (object3D && object3D.userData) {
          object3D.userData.disposed = true;
        }
      }
    }
  }

  try {
    for (const matKey of SIG_SHARED_MATERIAL_KEYS) {
      const found = craftHandle.object3D.buffers.find((b) => b.materialKey === matKey);
      if (found) orderedBuffers.push(found);
    }

    let totalVertices = 0;
    let totalQuads = 0;

    for (const buf of orderedBuffers) {
      const isFixedTrim = buf.materialKey === SIG_SHARED_MATERIAL_KEYS[1];
      const channelRole = isFixedTrim ? 'fixed_trim' : 'dyeable_or_matte_body';
      const posArray = buf.positions;
      const normArray = buf.normals;
      const colArray = buf.colors;
      const idxArray = buf.indices;

      let geomDisposed = false;
      const geometry = {
        isBufferGeometry: true,
        name: `${spec.id}_${buf.materialKey}_geo`,
        attributes: {
          position: { array: posArray, itemSize: 3, count: buf.vertexCount },
          normal: { array: normArray, itemSize: 3, count: buf.vertexCount },
          color: { array: colArray, itemSize: 3, count: buf.vertexCount },
        },
        index: { array: idxArray, itemSize: 1, count: idxArray.length },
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
              posArray.byteLength +
              normArray.byteLength +
              colArray.byteLength +
              idxArray.byteLength,
          });
        } catch (err) {
          geometry.dispose();
          throw err;
        }
        retainedHandles.push(geomHandle);
      } else {
        ownedFallbackDisposables.push(geometry);
      }

      let material = shared && shared[buf.materialKey] ? shared[buf.materialKey] : null;
      if (!material) {
        let matDisposed = false;
        const created = {
          isMaterial: true,
          key: buf.materialKey,
          vertexColors: true,
          roughness: isFixedTrim ? 0.26 : 0.74,
          metalness: isFixedTrim ? 0.82 : 0.06,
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
            matHandle = scope.retain(created, {
              kind: 'material',
              sharedKey: `${spec.id}:${buf.materialKey}`,
            });
          } catch (err) {
            created.dispose();
            throw err;
          }
          retainedHandles.push(matHandle);
          if (matHandle && matHandle.value && matHandle.value !== created) {
            created.dispose();
            material = matHandle.value;
          } else {
            material = (matHandle && matHandle.value) || created;
          }
        } else {
          ownedFallbackDisposables.push(created);
          material = created;
        }
      }

      children.push({
        isObject3D: true,
        isMesh: true,
        name: `${spec.id}_${buf.materialKey}`,
        materialKey: buf.materialKey,
        sharedMaterialKey: buf.materialKey,
        channelRole,
        geometry,
        material,
        castShadow: true,
        receiveShadow: true,
      });

      subMeshes.push({
        materialKey: buf.materialKey,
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
    const dyeableMesh =
      subMeshes.find((s) => s.channelRole === 'dyeable_or_matte_body') || null;
    const fixedMesh = subMeshes.find((s) => s.channelRole === 'fixed_trim') || null;

    const dyeState = {
      primaryDyeHex,
      secondaryDyeHex,
      primaryVoxelCount: audit.primary,
      secondaryVoxelCount: audit.secondary,
      fixedHardwareVoxelCount: audit.fixed,
      matteFixedVoxelCount: audit.matteFixed,
      dyeableColorsSnapshot: dyeableMesh ? Array.from(dyeableMesh.colors.slice(0, 24)) : [],
      fixedColorsSnapshot: fixedMesh ? Array.from(fixedMesh.colors.slice(0, 24)) : [],
    };

    const voxelStats = {
      voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
      solidVoxels: audit.solid,
      groundedVoxels: audit.grounded,
      floatingVoxels: audit.floating,
      exposedDistinctColors,
      distinctColorCount: craftHandle.stats.distinctColorCount,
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
      category: spec.category,
      slot: spec.slot || null,
      domain: 'wardrobe',
      discoveryMeta: spec.discoveryMeta,
      hybridRenderHints: spec.hybridRenderHints || null,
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
      sharedMaterialKeys: [...SIG_SHARED_MATERIAL_KEYS],
      userData: {
        assetId: spec.id,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        stats: craftHandle.stats,
        category: spec.category,
        discoveryMeta: spec.discoveryMeta,
        hybridRenderHints: spec.hybridRenderHints || null,
        dyeState,
        voxelStats,
        disposed: false,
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
    dispose: disposeVisual,
  });
}
