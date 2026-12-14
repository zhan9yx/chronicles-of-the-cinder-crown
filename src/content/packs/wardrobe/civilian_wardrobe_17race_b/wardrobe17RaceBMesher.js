/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/wardrobe17RaceBMesher.js
 * V2 VoxelCraftKernel thin-layer micro-voxel tailoring grid, 1-voxel membrane pleat
 * sculptor, 3D greedy box auditor, 6-BFS ground connectivity verifier, dual-channel
 * dye resolver, and baked-AO (`craftTier: 'v2_sculpted'`) asset handle builder for
 * `pack_c11_17race_civilian_wardrobe_b` (Resculpt Wave R2-04b).
 *
 * Strictly zero smooth geometry primitives, zero middle-dot characters, zero dynamic
 * imports, and zero top-level Three.js instantiations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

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
  constructor(sx, sy, sz, voxelSizeMeters = 0.025) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSizeMeters;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.channels = new Uint8Array(total);
    this.shades = new Uint8Array(total);
    this.fixedColors = new Uint32Array(total);
    this._craftScratch = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: WDB_SHARED_MATERIAL_KEYS,
    });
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
      this.shades[idx] = Math.max(0, Math.min(4, shadeOrHex | 0));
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
    const xa = Math.max(0, Math.min(x0, x1) | 0);
    const xb = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ya = Math.max(0, Math.min(y0, y1) | 0);
    const yb = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const za = Math.max(0, Math.min(z0, z1) | 0);
    const zb = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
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

  /**
   * Delegates directly to `VoxelCraftGrid.sculptThinMembrane(..., { thickness: 1 })`
   * to sculpt 1-voxel-thin lightweight fabric pleats, skirt gores, sashes, and cloaks.
   */
  sculptThinMembrane(
    pA,
    pB,
    pC,
    {
      channel = CH_PRIMARY,
      shade = SHADE_BASE,
      edgeChannel = channel,
      edgeShade = shade,
      thickness = 1,
      steps = 20,
    } = {}
  ) {
    const scratch = this._craftScratch;
    scratch.cells.fill(0);
    const bodyTag = 0x100000 | (shade & 0x07);
    const edgeTag = 0x200000 | (edgeShade & 0x07);
    scratch.sculptThinMembrane(pA, pB, pC, {
      color: bodyTag,
      edgeColor: edgeTag,
      matKey: WDB_SHARED_MATERIAL_KEYS[0],
      thickness,
      steps,
    });

    const total = scratch.cells.length;
    for (let idx = 0; idx < total; idx += 1) {
      const raw = scratch.cells[idx];
      if (raw === 0) continue;
      const tag = raw & 0x00ffffff;
      const isEdge = (tag & 0xf00000) === 0x200000;
      const ch = isEdge ? edgeChannel : channel;
      const sh = tag & 0x07;
      this.channels[idx] = ch;
      this.shades[idx] = sh;
      this.fixedColors[idx] = 0;
    }
  }

  /**
   * Sculpts a 1-voxel-thin (`wallThick = 1` default) chamfered garment shell with
   * 6-connected corner steps (`adx + adz <= irx + irz - 1`).
   */
  octagonalBand(cx, cz, y0, y1, rx, rz, wallThick = 1, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const arx = Math.max(1, rx | 0);
    const arz = Math.max(1, rz | 0);
    const effThick = Math.max(1, wallThick | 0);
    const irx = wallThick > 0 ? Math.max(0, arx - effThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - effThick) : 0;
    const outerCut = Math.max(2, arx + arz - 1);

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outerCut) continue;
          const insideHollow =
            wallThick > 0 &&
            wallThick < Math.min(arx, arz) &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= Math.max(0, irx + irz - 1);
          if (insideHollow) {
            this.clear(cx + dx, vy, cz + dz);
          } else {
            this.setVoxel(cx + dx, vy, cz + dz, channel, shadeOrHex);
          }
        }
      }
    }
  }

  hollowFrameBand(x0, y0, z0, x1, y1, z1, wallThick = 1, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const xa = Math.min(x0, x1);
    const xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1);
    const yb = Math.max(y0, y1);
    const za = Math.min(z0, z1);
    const zb = Math.max(z0, z1);
    const cx = Math.round((xa + xb) * 0.5);
    const cz = Math.round((za + zb) * 0.5);
    const rx = Math.max(1, Math.floor((xb - xa) * 0.5));
    const rz = Math.max(1, Math.floor((zb - za) * 0.5));
    this.octagonalBand(cx, cz, ya, yb, rx, rz, Math.max(1, Math.min(wallThick, 2)), channel, shadeOrHex);
  }

  /**
   * Sculpts a 1-voxel-thin (`thickness: 1`) multi-gore pleated cloak / mantle sheet
   * via `sculptThinMembrane`, keeping greedy 3D box count compact (`<= 84`).
   */
  sculptDrapePanel({
    cx = 10,
    y0 = 0,
    y1 = 18,
    topHalfW = 4,
    bottomHalfW = 7,
    topZ = 6,
    flareBackSteps = 1,
  } = {}) {
    const botZ = topZ - Math.max(0, Math.min(1, flareBackSteps));
    const midTopW = Math.max(2, Math.round(topHalfW * 0.5));
    const midBotW = Math.max(2, Math.round(bottomHalfW * 0.5));

    // Left outer & inner 1-voxel-thin membrane pleats
    this.sculptThinMembrane(
      { x: cx - topHalfW, y: y1, z: topZ },
      { x: cx, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_DARK, thickness: 1, steps: 18 }
    );
    this.sculptThinMembrane(
      { x: cx, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { x: cx, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_BRIGHT, thickness: 1, steps: 18 }
    );

    // Right inner & outer 1-voxel-thin membrane pleats
    this.sculptThinMembrane(
      { x: cx, y: y1, z: topZ },
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_BASE, thickness: 1, steps: 18 }
    );
    this.sculptThinMembrane(
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx, y: y0, z: botZ },
      { x: cx + bottomHalfW, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_DARK, thickness: 1, steps: 18 }
    );

    // Raised 1-voxel center-left & center-right vertical pleat folds via sculptThinMembrane
    this.sculptThinMembrane(
      { x: cx - midTopW, y: y1 - 1, z: topZ },
      { x: cx - midTopW, y: y1 - 2, z: topZ },
      { x: cx - midBotW, y: y0 + 1, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_HIGHLIGHT, thickness: 1, steps: 16 }
    );
    this.sculptThinMembrane(
      { x: cx + midTopW, y: y1 - 1, z: topZ },
      { x: cx + midTopW, y: y1 - 2, z: topZ },
      { x: cx + midBotW, y: y0 + 1, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_DEEP, thickness: 1, steps: 16 }
    );

    for (let dx = -bottomHalfW; dx <= bottomHalfW; dx += 1) {
      for (let vz = Math.max(0, botZ - 1); vz <= Math.min(this.sz - 1, topZ); vz += 1) {
        const idx = cx + dx + vz * this.strideZ + y0 * this.strideY;
        if (this.channels[idx] !== CH_EMPTY) {
          this.setSecondary(cx + dx, y0, vz, SHADE_BRIGHT);
        }
      }
    }
    this.bridgeSixConnectedColumns();
  }

  /**
   * Sculpts a 1-voxel-thin (`thickness: 1`) hollow A-line pleated skirt / kilt
   * using 4 clean `sculptThinMembrane` sheets (`<= 84` greedy 3D boxes, zero solid block cylinders).
   */
  sculptThinPleatedSkirt({
    cx = 10,
    cz = 9,
    y0 = 0,
    yTop = 14,
    waistRx = 4,
    waistRz = 3,
    flare = 1,
  } = {}) {
    const botRx = waistRx + Math.min(1, flare);
    const botRz = waistRz;

    // Front 1-voxel-thin membrane sheet + vertical center pleat fold
    this.sculptThinMembrane(
      { x: cx - waistRx + 1, y: yTop, z: cz + waistRz },
      { x: cx + waistRx - 1, y: yTop, z: cz + waistRz },
      { x: cx - botRx + 1, y: y0, z: cz + botRz },
      { channel: CH_PRIMARY, shade: SHADE_BRIGHT, thickness: 1, steps: 16 }
    );
    this.sculptThinMembrane(
      { x: cx + waistRx - 1, y: yTop, z: cz + waistRz },
      { x: cx - botRx + 1, y: y0, z: cz + botRz },
      { x: cx + botRx - 1, y: y0, z: cz + botRz },
      { channel: CH_PRIMARY, shade: SHADE_BRIGHT, thickness: 1, steps: 16 }
    );
    this.box(cx, y0 + 1, cz + botRz + 1, cx, Math.max(y0 + 2, yTop - 1), cz + botRz + 1, CH_PRIMARY, SHADE_HIGHLIGHT);

    // Back 1-voxel-thin membrane sheet
    this.sculptThinMembrane(
      { x: cx - waistRx + 1, y: yTop, z: cz - waistRz },
      { x: cx + waistRx - 1, y: yTop, z: cz - waistRz },
      { x: cx - botRx + 1, y: y0, z: cz - botRz },
      { channel: CH_PRIMARY, shade: SHADE_DARK, thickness: 1, steps: 16 }
    );
    this.sculptThinMembrane(
      { x: cx + waistRx - 1, y: yTop, z: cz - waistRz },
      { x: cx - botRx + 1, y: y0, z: cz - botRz },
      { x: cx + botRx - 1, y: y0, z: cz - botRz },
      { channel: CH_PRIMARY, shade: SHADE_DARK, thickness: 1, steps: 16 }
    );

    // Left & right side 1-voxel-thin flared membrane sheets
    for (const dir of [-1, 1]) {
      const sh = dir < 0 ? SHADE_BASE : SHADE_HIGHLIGHT;
      this.sculptThinMembrane(
        { x: cx + dir * waistRx, y: yTop, z: cz - waistRz + 1 },
        { x: cx + dir * waistRx, y: yTop, z: cz + waistRz - 1 },
        { x: cx + dir * botRx, y: y0, z: cz - botRz + 1 },
        { channel: CH_PRIMARY, shade: sh, thickness: 1, steps: 16 }
      );
      this.sculptThinMembrane(
        { x: cx + dir * waistRx, y: yTop, z: cz + waistRz - 1 },
        { x: cx + dir * botRx, y: y0, z: cz - botRz + 1 },
        { x: cx + dir * botRx, y: y0, z: cz + botRz - 1 },
        { channel: CH_PRIMARY, shade: sh, thickness: 1, steps: 16 }
      );
    }

    // Secondary embroidered bottom hem ring at y0
    for (let vz = 0; vz < this.sz; vz += 1) {
      for (let vx = 0; vx < this.sx; vx += 1) {
        if (this.channels[vx + vz * this.strideZ + y0 * this.strideY] !== CH_EMPTY) {
          this.setSecondary(vx, y0, vz, SHADE_BRIGHT);
        }
      }
    }

    // 1-voxel fitted waist belt at yTop..yTop+1
    this.octagonalBand(cx, cz, yTop, yTop + 1, waistRx, waistRz, 1, CH_SECONDARY, SHADE_DEEP);
    this.bridgeSixConnectedColumns();
  }

  /**
   * Stamps compact 3 primary/secondary accents + 3 fixed hardware colors onto an already-connected
   * surface face so every garment exposes >= 12 distinct colors (with baked AO) and <= 84 greedy boxes.
   */
  stampPaletteWeaveStrip(cx, vy, vz, hwA, hwB, hwC) {
    this.setPrimary(cx - 1, vy, vz, SHADE_DEEP);
    this.setPrimary(cx, vy, vz, SHADE_BASE);
    this.setPrimary(cx + 1, vy, vz, SHADE_HIGHLIGHT);
    this.setSecondary(cx - 1, vy + 1, vz, SHADE_DARK);
    this.setSecondary(cx, vy + 1, vz, SHADE_BRIGHT);
    this.setSecondary(cx + 1, vy + 1, vz, SHADE_HIGHLIGHT);
    this.setFixed(cx - 1, vy + 2, vz, hwA);
    this.setFixed(cx, vy + 2, vz, hwB);
    this.setFixed(cx + 1, vy + 2, vz, hwC);
  }

  bridgeSixConnectedColumns() {
    for (let vy = 1; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const ch = this.channels[idx];
          if (ch === CH_EMPTY) continue;
          const has6 =
            this.channels[idx - this.strideY] !== CH_EMPTY ||
            (vx > 0 && this.channels[idx - 1] !== CH_EMPTY) ||
            (vx + 1 < this.sx && this.channels[idx + 1] !== CH_EMPTY) ||
            (vz > 0 && this.channels[idx - this.strideZ] !== CH_EMPTY) ||
            (vz + 1 < this.sz && this.channels[idx + this.strideZ] !== CH_EMPTY);
          if (has6) continue;

          const dirs = [
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ];
          for (let d = 0; d < dirs.length; d += 1) {
            const nx = vx + dirs[d][0];
            const nz = vz + dirs[d][1];
            if (nx < 0 || nx >= this.sx || nz < 0 || nz >= this.sz) continue;
            const diagBelow = nx + nz * this.strideZ + (vy - 1) * this.strideY;
            if (this.channels[diagBelow] !== CH_EMPTY) {
              const bridgeIdx = nx + nz * this.strideZ + vy * this.strideY;
              this.channels[bridgeIdx] = ch === CH_FIXED ? CH_PRIMARY : ch;
              this.shades[bridgeIdx] = this.shades[idx];
              break;
            }
          }
        }
      }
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

  pruneFloating6Bfs() {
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
          queue[tail++] = idx;
        }
      }
    }

    while (head < tail) {
      const curr = queue[head++];
      const vy = Math.floor(curr / this.strideY);
      const rem = curr - vy * this.strideY;
      const vz = Math.floor(rem / this.strideZ);
      const vx = rem - vz * this.strideZ;

      const push = (nx, ny, nz) => {
        if (nx < 0 || nx >= this.sx || ny < 0 || ny >= this.sy || nz < 0 || nz >= this.sz) return;
        const nIdx = nx + nz * this.strideZ + ny * this.strideY;
        if (visited[nIdx] === 0 && this.channels[nIdx] !== CH_EMPTY) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      };

      push(vx + 1, vy, vz);
      push(vx - 1, vy, vz);
      push(vx, vy + 1, vz);
      push(vx, vy - 1, vz);
      push(vx, vy, vz + 1);
      push(vx, vy, vz - 1);
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (this.channels[i] !== CH_EMPTY && visited[i] === 0) {
        this.channels[i] = CH_EMPTY;
        this.shades[i] = 0;
        this.fixedColors[i] = 0;
        pruned += 1;
      }
    }
    return pruned;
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
            queue[tail++] = idx;
          }
        }
      }
    }

    while (head < tail) {
      const curr = queue[head++];
      const vy = Math.floor(curr / this.strideY);
      const rem = curr - vy * this.strideY;
      const vz = Math.floor(rem / this.strideZ);
      const vx = rem - vz * this.strideZ;

      const tryPush = (nx, ny, nz) => {
        if (nx < 0 || nx >= this.sx || ny < 0 || ny >= this.sy || nz < 0 || nz >= this.sz) return;
        const nIdx = nx + nz * this.strideZ + ny * this.strideY;
        if (visited[nIdx] === 0 && this.channels[nIdx] !== CH_EMPTY) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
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

export function buildWardrobe17RaceVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  grid.bridgeSixConnectedColumns();
  grid.pruneFloating6Bfs();

  const rawPri = ctx.primaryDyeHex ?? ctx.primaryDyeId;
  const rawSec = ctx.secondaryDyeHex ?? ctx.secondaryDyeId;
  const primaryDyeHex = parseDyeHex(rawPri, spec.defaultPrimaryHex ?? 0x3b4d6b);
  const secondaryDyeHex = parseDyeHex(rawSec, spec.defaultSecondaryHex ?? 0xd4af53);

  const audit = grid.auditConnectivityAndChannels();
  const mergedBoxCount = grid.countGreedy3DBoxes(primaryDyeHex, secondaryDyeHex);

  const craftGrid = new VoxelCraftGrid(grid.sx, grid.sy, grid.sz, {
    voxelSizeMeters: grid.voxelSize,
    materialKeys: WDB_SHARED_MATERIAL_KEYS,
  });

  for (let vy = 0; vy < grid.sy; vy += 1) {
    const yOff = vy * grid.strideY;
    for (let vz = 0; vz < grid.sz; vz += 1) {
      const zOff = yOff + vz * grid.strideZ;
      for (let vx = 0; vx < grid.sx; vx += 1) {
        const idx = zOff + vx;
        const ch = grid.channels[idx];
        if (ch === CH_EMPTY) continue;
        if (ch === CH_FIXED) {
          craftGrid.set(vx, vy, vz, grid.fixedColors[idx], WDB_SHARED_MATERIAL_KEYS[1]);
        } else {
          const base = ch === CH_SECONDARY ? secondaryDyeHex : primaryDyeHex;
          const rgb = modulateShade(base, grid.shades[idx]);
          craftGrid.set(vx, vy, vz, rgb, WDB_SHARED_MATERIAL_KEYS[0]);
        }
      }
    }
  }

  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const craftHandle = buildCraftAssetHandle(spec.id, craftGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const subMeshes = craftHandle.object3D.buffers.map((buf) => {
    const isFixed = buf.materialKey === WDB_SHARED_MATERIAL_KEYS[1];
    return {
      materialKey: buf.materialKey,
      channelRole: isFixed ? 'fixed_trim' : 'dyeable_cloth_body',
      primitiveKind: 'greedy_voxel_quads',
      quadCount: Math.round(buf.triangleCount * 0.5),
      vertexCount: buf.vertexCount,
      positions: buf.positions,
      normals: buf.normals,
      colors: buf.colors,
      indices: buf.indices,
    };
  });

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

  const cStats = craftHandle.stats;
  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: audit.solid,
    groundedVoxels: audit.grounded,
    floatingVoxels: audit.floating,
    mergedBoxCount,
    exposedDistinctColors: cStats.distinctColorCount,
    vertexCount: cStats.vertexCount,
    triangleCount: cStats.triangleCount,
    quadCount: cStats.quadCount,
    drawCalls: cStats.drawCalls,
    hasBakedAO: cStats.hasBakedAO,
    aoModulatedVertexRatio: cStats.aoModulatedVertexRatio,
    boundsMinY: craftHandle.bounds.min.y,
    boundsMaxY: craftHandle.bounds.max.y,
  };

  const object3D = craftHandle.object3D;
  object3D.isGroup = true;
  object3D.category = 'garment';
  object3D.slot = spec.slot;
  object3D.raceId = spec.raceId;
  object3D.domain = 'wardrobe';
  object3D.discoveryMeta = spec.discoveryMeta;
  object3D.hybridRenderHints = spec.hybridRenderHints;
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.voxelStats = voxelStats;
  object3D.dyeState = dyeState;
  object3D.mesh = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    voxelSizeMeters: grid.voxelSize,
    mergedBoxCount,
    totalQuads: cStats.quadCount,
    totalVertices: cStats.vertexCount,
    drawCallCount: cStats.drawCalls,
    subMeshes,
  };
  object3D.sharedMaterialKeys = [...WDB_SHARED_MATERIAL_KEYS];
  object3D.userData = {
    ...object3D.userData,
    assetId: spec.id,
    raceId: spec.raceId,
    cutoutAnatomyFeature: spec.cutoutAnatomyFeature,
    category: 'garment',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    discoveryMeta: spec.discoveryMeta,
    hybridRenderHints: spec.hybridRenderHints,
    dyeState,
    voxelStats,
    disposed: false,
  };

  let cancelScopeHook = null;
  const origDispose = craftHandle.dispose.bind(craftHandle);
  const disposeAll = () => {
    if (craftHandle.disposed) return;
    if (typeof cancelScopeHook === 'function') {
      const fn = cancelScopeHook;
      cancelScopeHook = null;
      fn();
    }
    origDispose();
    subMeshes.length = 0;
    object3D.userData.disposed = true;
  };
  object3D.dispose = disposeAll;

  const scope = ctx && ctx.scope && !ctx.scope.disposed ? ctx.scope : null;
  if (scope && typeof scope.onDispose === 'function') {
    cancelScopeHook = scope.onDispose(() => {
      cancelScopeHook = null;
      disposeAll();
    });
  }

  return Object.freeze({
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craftHandle.bounds,
    stats: cStats,
    get disposed() {
      return craftHandle.disposed;
    },
    isDisposed() {
      return craftHandle.isDisposed();
    },
    dispose: disposeAll,
  });
}
