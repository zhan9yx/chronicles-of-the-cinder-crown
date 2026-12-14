/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/signatureVoxelMesher.js
 * Pure procedural 3D micro-voxel sculpting grid, 6-neighbor ground connectivity verifier,
 * multi-stop shade modulator, and 2-bucket greedy quad mesher for Wave 8 Round C9 Subagent 6
 * (`pack_c9_signature_relics_and_garments`).
 *
 * Guarantees:
 * - Dual-channel dynamic dyeing (`primaryDyeHex` with 5 shade stops + `secondaryDyeHex`
 *   with 4 shade stops) plus invariant fixed hardware/gem trim (`CH_FIXED`) on garments.
 * - Multi-material matte + gloss/metallic/gemstone sculpting on heirloom relics.
 * - Zero smooth primitives, zero middle-dot characters, zero external asset loaders,
 *   and zero top-level Three.js instantiations.
 */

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

const SHADE_FACTORS = Object.freeze([0.66, 0.81, 0.96, 1.11, 1.25]);

export const SIG_SHARED_MATERIAL_KEYS = Object.freeze([
  'c9_sig_cloth_and_craft_matte_vtx',
  'c9_sig_metal_and_gem_gloss_vtx',
]);

export const HW_PALETTE = Object.freeze({
  starGold: 0xe8bd4b,
  agedBrass: 0xc49538,
  warmBronze: 0x9c6733,
  veinsilver: 0xd4e0eb,
  veinsilverDark: 0x9aa9b8,
  darkIron: 0x3b424c,
  meteorIron: 0x525b68,
  pearlIvory: 0xf0ece1,
  carvedBone: 0xdcd3be,
  walnutDeep: 0x472d1b,
  walnutBase: 0x664229,
  walnutLight: 0x875a3a,
  mahoganyBase: 0x6e2f23,
  ebonyBase: 0x262428,
  velvetCrimson: 0x8f242e,
  velvetCrimsonLight: 0xb53540,
  velvetNavy: 0x243859,
  velvetEmerald: 0x245947,
  amberGem: 0xe0922b,
  amberLight: 0xf5b84c,
  cyanCrystal: 0x4fc7cf,
  lapisBlue: 0x295694,
  moonstoneBlue: 0x8ec5e8,
  hearthJade: 0xc94a38,
  forestAmber: 0x4bb87a,
});

const BUCKET_SHIFT = 24;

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
  const r = Math.min(255, Math.max(2, Math.round(((baseHex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(2, Math.round(((baseHex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(2, Math.round((baseHex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class SignatureVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.024) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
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
    this.shades[idx] = Math.max(0, Math.min(4, shade | 0));
    this.fixedColors[idx] = 0;
  }

  setSecondary(vx, vy, vz, shade = SHADE_BASE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_SECONDARY;
    this.shades[idx] = Math.max(0, Math.min(4, shade | 0));
    this.fixedColors[idx] = 0;
  }

  setFixed(vx, vy, vz, hexColor) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (hexColor >>> 0) & 0xffffff;
  }

  setMatteFixed(vx, vy, vz, hexColor) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    this.channels[idx] = CH_MATTE_FIXED;
    this.shades[idx] = SHADE_BASE;
    this.fixedColors[idx] = (hexColor >>> 0) & 0xffffff;
  }

  box(x0, y0, z0, x1, y1, z1, channel, shadeOrHex = SHADE_BASE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          if (channel === CH_EMPTY) this.clear(vx, vy, vz);
          else if (channel === CH_FIXED) this.setFixed(vx, vy, vz, shadeOrHex);
          else if (channel === CH_MATTE_FIXED) this.setMatteFixed(vx, vy, vz, shadeOrHex);
          else if (channel === CH_SECONDARY) this.setSecondary(vx, vy, vz, shadeOrHex);
          else this.setPrimary(vx, vy, vz, shadeOrHex);
        }
      }
    }
  }

  octagonalBand(cx, cz, y0, y1, rx, rz, wallThick = 2, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const arx = Math.max(1, rx | 0);
    const arz = Math.max(1, rz | 0);
    const irx = wallThick > 0 ? Math.max(0, arx - wallThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - wallThick) : 0;
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.76));
    const innerCut = Math.max(1, Math.round((irx + irz) * 0.76));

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
            this.setFixed(cx + dx, vy, cz + dz, shadeOrHex);
          } else if (channel === CH_MATTE_FIXED) {
            this.setMatteFixed(cx + dx, vy, cz + dz, shadeOrHex);
          } else if (channel === CH_SECONDARY) {
            this.setSecondary(cx + dx, vy, cz + dz, shadeOrHex);
          } else {
            this.setPrimary(cx + dx, vy, cz + dz, shadeOrHex);
          }
        }
      }
    }
  }

  pipingBorder(cx, cz, vy, rx, rz, channel = CH_SECONDARY) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.76));
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerCut) continue;
        if (adx !== arx && adz !== arz && adx + adz !== outerCut) continue;
        const sh = ((dx + dz + vy) & 1) === 0 ? SHADE_BRIGHT : SHADE_DARK;
        if (channel === CH_PRIMARY) this.setPrimary(cx + dx, vy, cz + dz, sh);
        else this.setSecondary(cx + dx, vy, cz + dz, sh);
      }
    }
  }

  /**
   * Sculpts a rich multi-stop draped cloak/skirt curtain exposing all 5 primary shades
   * (deep fold troughs, dark shadow bands, base body, bright ridges, highlight crest)
   * and 4 secondary trim shades (deep inner edge, dark piping, base border, bright hem).
   */
  sculptRichDrapePanel({
    cx,
    y0 = 0,
    y1,
    topHalfW,
    bottomHalfW,
    topZ,
    flareBackSteps = 3,
    thick = 2,
    centerSlitHalfW = 0,
    slitTopY = -1,
  }) {
    const spanY = Math.max(1, y1 - y0);
    for (let vy = y0; vy <= y1; vy += 1) {
      const tDown = (y1 - vy) / spanY;
      const halfW = Math.round(topHalfW + (bottomHalfW - topHalfW) * tDown);
      const baseZ = topZ - Math.round(flareBackSteps * tDown);

      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const adx = Math.abs(dx);
        if (centerSlitHalfW > 0 && vy <= slitTopY && adx <= centerSlitHalfW) {
          continue;
        }
        const pleatMod = adx % 4;
        const crest = pleatMod === 0 ? 1 : 0;
        const zStart = baseZ - crest;
        const zEnd = zStart + thick - 1;

        for (let vz = zStart; vz <= zEnd; vz += 1) {
          if (vy === y0) {
            this.setSecondary(cx + dx, vy, vz, (adx & 1) === 0 ? SHADE_BRIGHT : SHADE_BASE);
          } else if (vy === y0 + 1) {
            this.setSecondary(cx + dx, vy, vz, (adx & 1) === 0 ? SHADE_DARK : SHADE_DEEP);
          } else if (halfW - adx === 0) {
            this.setSecondary(cx + dx, vy, vz, ((vy >> 1) & 1) === 0 ? SHADE_BRIGHT : SHADE_DARK);
          } else {
            let pShade = SHADE_BASE;
            if (pleatMod === 0) {
              pShade = vy > y0 + Math.floor(spanY * 0.5) ? SHADE_HIGHLIGHT : SHADE_BRIGHT;
            } else if (pleatMod === 2) {
              pShade = vy < y0 + Math.floor(spanY * 0.4) ? SHADE_DEEP : SHADE_DARK;
            } else {
              pShade = ((vy >> 2) & 1) === 0 ? SHADE_BASE : SHADE_DARK;
            }
            this.setPrimary(cx + dx, vy, vz, pShade);
          }
        }
      }
    }
  }

  /**
   * Sculpts an ornate velvet-and-hardwood presentation plinth for heirloom relics
   * at `vy = 0..2`, providing 6 exposed base colors right away.
   */
  sculptRelicDisplayPlinth(x0, z0, x1, z1, cushionHexA = HW_PALETTE.velvetCrimson, cushionHexB = HW_PALETTE.velvetCrimsonLight) {
    this.box(x0, 0, z0, x1, 1, z1, CH_MATTE_FIXED, HW_PALETTE.walnutDeep);
    this.box(x0 + 1, 1, z0 + 1, x1 - 1, 2, z1 - 1, CH_MATTE_FIXED, HW_PALETTE.walnutBase);
    this.box(x0 + 1, 2, z0 + 1, x1 - 1, 2, z1 - 1, CH_MATTE_FIXED, HW_PALETTE.walnutLight);
    this.box(x0 + 2, 2, z0 + 2, x1 - 2, 3, z1 - 2, CH_MATTE_FIXED, cushionHexA);
    this.box(x0 + 3, 3, z0 + 3, x1 - 3, 3, z1 - 3, CH_MATTE_FIXED, cushionHexB);
    this.setFixed(x0, 1, z0, HW_PALETTE.agedBrass);
    this.setFixed(x1, 1, z0, HW_PALETTE.agedBrass);
    this.setFixed(x0, 1, z1, HW_PALETTE.starGold);
    this.setFixed(x1, 1, z1, HW_PALETTE.starGold);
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
    if (ch === CH_MATTE_FIXED) {
      return ((1 << BUCKET_SHIFT) | (this.fixedColors[idx] & 0xffffff)) >>> 0;
    }
    const baseHex = ch === CH_SECONDARY ? secondaryHex : primaryHex;
    const shaded = modulateShade(baseHex, this.shades[idx]);
    return ((1 << BUCKET_SHIFT) | shaded) >>> 0;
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

export function buildSignatureVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();

  const primaryDyeHex = parseDyeHex(ctx.primaryDyeHex, spec.defaultPrimaryHex ?? 0x3b4d6b);
  const secondaryDyeHex = parseDyeHex(ctx.secondaryDyeHex, spec.defaultSecondaryHex ?? 0xd4af53);
  const audit = grid.auditConnectivityAndChannels();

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

    const matKey = SIG_SHARED_MATERIAL_KEYS[m];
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
        roughness: m === 1 ? 0.26 : 0.74,
        metalness: m === 1 ? 0.80 : 0.06,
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
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_or_matte_body',
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

    subMeshes.push({
      materialKey: matKey,
      channelRole: m === 1 ? 'fixed_trim' : 'dyeable_or_matte_body',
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
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: audit.solid,
    groundedVoxels: audit.grounded,
    floatingVoxels: audit.floating,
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
    category: spec.category,
    slot: spec.slot || null,
    domain: 'wardrobe',
    discoveryMeta: spec.discoveryMeta,
    hybridRenderHints: spec.hybridRenderHints || null,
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
    sharedMaterialKeys: [...SIG_SHARED_MATERIAL_KEYS],
    userData: {
      assetId: spec.id,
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
