/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/civilianVoxelMesher.js
 * V2 VoxelCraftKernel thin-layer micro-voxel tailoring grid, 1-voxel membrane pleat
 * sculptor, 6-neighbor ground connectivity verifier, dual-channel dye modulator,
 * and baked-AO (`craftTier: 'v2_sculpted'`) asset handle builder for
 * `pack_c11_17race_civilian_wardrobe_a` (Resculpt Wave R2-04b).
 *
 * Strictly zero smooth primitives, zero middle-dot characters, zero dynamic imports,
 * zero external loaders, and zero top-level Three.js instantiations.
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

const SHADE_FACTORS = Object.freeze([0.66, 0.81, 0.96, 1.11, 1.25]);

export const CIV_SHARED_MATERIAL_KEYS = Object.freeze([
  'c11_wda_civilian_cloth_dyeable_vtx',
  'c11_wda_civilian_hardware_trim_vtx',
]);

export const CIV_HW = Object.freeze({
  agedBrass: 0xc79638,
  brightGold: 0xe6b949,
  warmBronze: 0x9c6633,
  darkIron: 0x3b424c,
  castIron: 0x525a66,
  veinsilver: 0xd2dee8,
  walnutButton: 0x664127,
  hornToggle: 0xd9cfb8,
  hempRope: 0xbda97e,
  emeraldLens: 0x45b87c,
  amberWatch: 0xe39630,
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
  const r = Math.min(255, Math.max(2, Math.round(((baseHex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(2, Math.round(((baseHex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(2, Math.round((baseHex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export class CivilianVoxelGrid {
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
    this._craftScratch = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: CIV_SHARED_MATERIAL_KEYS,
    });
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
          else if (channel === CH_SECONDARY) this.setSecondary(vx, vy, vz, shadeOrHex);
          else this.setPrimary(vx, vy, vz, shadeOrHex);
        }
      }
    }
  }

  /**
   * Delegates directly to `VoxelCraftGrid.sculptThinMembrane(..., { thickness: 1 })`
   * to stamp 1-voxel-thin billowing fabric pleats, skirt gores, and cape panels.
   */
  sculptThinMembrane(
    pA,
    pB,
    pC,
    {
      channel = CH_PRIMARY,
      shade = SHADE_BASE,
      edgeChannel = CH_SECONDARY,
      edgeShade = SHADE_BRIGHT,
      thickness = 1,
      steps = 24,
    } = {}
  ) {
    const scratch = this._craftScratch;
    scratch.cells.fill(0);
    const bodyTag = 0x100000 | (shade & 0x07);
    const edgeTag = 0x200000 | (edgeShade & 0x07);
    scratch.sculptThinMembrane(pA, pB, pC, {
      color: bodyTag,
      edgeColor: edgeTag,
      matKey: CIV_SHARED_MATERIAL_KEYS[0],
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
   * Sculpts a 1-voxel-thin (`wallThick = 1` default) tailored chamfered garment shell.
   * Uses `outerCut = arx + arz - 1` so only the 4 extreme corner columns are beveled,
   * preserving clean greedy quad compression (`650..2,300v`) and 6-connected corner seams.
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
          } else if (channel === CH_FIXED) {
            this.setFixed(cx + dx, vy, cz + dz, shadeOrHex);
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
    const outerCut = Math.max(2, arx + arz - 1);
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerCut) continue;
        if (adx !== arx && adz !== arz && adx + adz !== outerCut) continue;
        const sh = ((dx + dz + vy) & 2) === 0 ? SHADE_BRIGHT : SHADE_DARK;
        if (channel === CH_PRIMARY) this.setPrimary(cx + dx, vy, cz + dz, sh);
        else this.setSecondary(cx + dx, vy, cz + dz, sh);
      }
    }
  }

  /**
   * Sculpts a 1-voxel-thin (`thickness: 1`) multi-gore pleated cloak / shawl / apron sheet
   * via `VoxelCraftGrid.sculptThinMembrane`, grounded cleanly at `y0`.
   */
  sculptDrapePanel({
    cx,
    y0 = 0,
    y1,
    topHalfW,
    bottomHalfW,
    topZ,
    flareBackSteps = 1,
    centerSlitHalfW = 0,
    slitTopY = -1,
  }) {
    const botZ = topZ - Math.max(-2, Math.min(2, flareBackSteps));
    const midTopW = Math.max(2, Math.round(topHalfW * 0.5));
    const midBotW = Math.max(2, Math.round(bottomHalfW * 0.5));

    // Left outer gore (1-voxel thin membrane)
    this.sculptThinMembrane(
      { x: cx - topHalfW, y: y1, z: topZ },
      { x: cx - midTopW, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 22 }
    );
    this.sculptThinMembrane(
      { x: cx - midTopW, y: y1, z: topZ },
      { x: cx - bottomHalfW, y: y0, z: botZ },
      { x: cx - midBotW, y: y0, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK, thickness: 1, steps: 22 }
    );
    // Left inner pleat gore
    this.sculptThinMembrane(
      { x: cx - midTopW, y: y1, z: topZ },
      { x: cx, y: y1, z: topZ },
      { x: cx - midBotW, y: y0, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_BRIGHT, edgeChannel: CH_PRIMARY, edgeShade: SHADE_HIGHLIGHT, thickness: 1, steps: 22 }
    );
    this.sculptThinMembrane(
      { x: cx, y: y1, z: topZ },
      { x: cx - midBotW, y: y0, z: botZ - 1 },
      { x: cx, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_HIGHLIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE, thickness: 1, steps: 22 }
    );

    // Right inner pleat gore
    this.sculptThinMembrane(
      { x: cx, y: y1, z: topZ },
      { x: cx + midTopW, y: y1, z: topZ },
      { x: cx, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_HIGHLIGHT, edgeChannel: CH_PRIMARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 22 }
    );
    this.sculptThinMembrane(
      { x: cx + midTopW, y: y1, z: topZ },
      { x: cx, y: y0, z: botZ },
      { x: cx + midBotW, y: y0, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE, thickness: 1, steps: 22 }
    );
    // Right outer gore
    this.sculptThinMembrane(
      { x: cx + midTopW, y: y1, z: topZ },
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx + midBotW, y: y0, z: botZ - 1 },
      { channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK, thickness: 1, steps: 22 }
    );
    this.sculptThinMembrane(
      { x: cx + topHalfW, y: y1, z: topZ },
      { x: cx + midBotW, y: y0, z: botZ - 1 },
      { x: cx + bottomHalfW, y: y0, z: botZ },
      { channel: CH_PRIMARY, shade: SHADE_DEEP, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 22 }
    );

    for (let dx = -bottomHalfW; dx <= bottomHalfW; dx += 1) {
      const zHem = Math.abs(dx) === midBotW ? botZ - 1 : botZ;
      this.setSecondary(cx + dx, y0, zHem, (Math.abs(dx) & 1) === 0 ? SHADE_BRIGHT : SHADE_DEEP);
    }

    if (centerSlitHalfW > 0 && slitTopY >= y0) {
      this.box(cx - centerSlitHalfW, y0, 0, cx + centerSlitHalfW, slitTopY, this.sz - 1, CH_EMPTY);
    }
    this.bridgeSixConnectedColumns();
  }

  /**
   * Sculpts a 1-voxel-thin (`thickness: 1`) hollow A-line pleated skirt / kilt
   * using 4 clean `sculptThinMembrane` sheets (zero solid blocky skirt cylinders!).
   */
  sculptThinPleatedSkirt({
    cx = 10,
    cz = 9,
    y0 = 0,
    yTop = 14,
    waistRx = 4,
    waistRz = 3,
    flare = 1,
    plaid = false,
    sideSlits = false,
  } = {}) {
    const botRx = waistRx + flare;
    const botRz = waistRz + 1;

    // Front 1-voxel-thin flared membrane sheet
    this.sculptThinMembrane(
      { x: cx - waistRx + 1, y: yTop, z: cz + waistRz },
      { x: cx + waistRx - 1, y: yTop, z: cz + waistRz },
      { x: cx - botRx + 1, y: y0, z: cz + botRz },
      { channel: CH_PRIMARY, shade: SHADE_BRIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 20 }
    );
    this.sculptThinMembrane(
      { x: cx + waistRx - 1, y: yTop, z: cz + waistRz },
      { x: cx - botRx + 1, y: y0, z: cz + botRz },
      { x: cx + botRx - 1, y: y0, z: cz + botRz },
      { channel: plaid ? CH_SECONDARY : CH_PRIMARY, shade: SHADE_BASE, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK, thickness: 1, steps: 20 }
    );

    // Back 1-voxel-thin flared membrane sheet
    this.sculptThinMembrane(
      { x: cx - waistRx + 1, y: yTop, z: cz - waistRz },
      { x: cx + waistRx - 1, y: yTop, z: cz - waistRz },
      { x: cx - botRx + 1, y: y0, z: cz - botRz },
      { channel: CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE, thickness: 1, steps: 20 }
    );
    this.sculptThinMembrane(
      { x: cx + waistRx - 1, y: yTop, z: cz - waistRz },
      { x: cx - botRx + 1, y: y0, z: cz - botRz },
      { x: cx + botRx - 1, y: y0, z: cz - botRz },
      { channel: CH_PRIMARY, shade: SHADE_DEEP, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 20 }
    );

    // Left & right side 1-voxel-thin flared membrane sheets
    for (const dir of [-1, 1]) {
      const sh = dir < 0 ? SHADE_BASE : SHADE_HIGHLIGHT;
      this.sculptThinMembrane(
        { x: cx + dir * waistRx, y: yTop, z: cz - waistRz + 1 },
        { x: cx + dir * waistRx, y: yTop, z: cz + waistRz - 1 },
        { x: cx + dir * botRx, y: y0, z: cz - botRz + 1 },
        { channel: CH_PRIMARY, shade: sh, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BRIGHT, thickness: 1, steps: 18 }
      );
      this.sculptThinMembrane(
        { x: cx + dir * waistRx, y: yTop, z: cz + waistRz - 1 },
        { x: cx + dir * botRx, y: y0, z: cz - botRz + 1 },
        { x: cx + dir * botRx, y: y0, z: cz + botRz - 1 },
        { channel: plaid ? CH_SECONDARY : CH_PRIMARY, shade: SHADE_DARK, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DEEP, thickness: 1, steps: 18 }
      );
    }

    if (sideSlits) {
      this.box(0, y0, cz - 1, cx - waistRx, y0 + 4, cz + 1, CH_EMPTY);
      this.box(cx + waistRx, y0, cz - 1, this.sx - 1, y0 + 4, cz + 1, CH_EMPTY);
    }

    // 1-voxel fitted waist belt at yTop..yTop+1 connecting all 4 panels
    this.octagonalBand(cx, cz, yTop, yTop + 1, waistRx, waistRz, 1, CH_SECONDARY, SHADE_DARK);
    this.bridgeSixConnectedColumns();
  }

  /**
   * Sculpts a 1-voxel-thin V2 tailored civilian tunic / waistcoat / work jacket with:
   * - `sculptThinMembrane(..., { thickness: 1 })` lower flared tunic/apron tabs
   * - Cinched leather belt, brass buckle frame, and hip utility pouch
   * - Folded notched lapels, open V-neck collar, and front button placket / cross-lacing
   */
  sculptBeltedCivilianTunic({
    cx = 10,
    cz = 9,
    rx = 4,
    rz = 3,
    hemY1 = 6,
    torsoY1 = 17,
    sideSlits = false,
    striped = false,
    frontApron = false,
  } = {}) {
    this.sculptThinPleatedSkirt({
      cx,
      cz,
      y0: 0,
      yTop: hemY1 + 1,
      waistRx: rx,
      waistRz: rz,
      flare: 1,
      plaid: false,
      sideSlits,
    });

    // Waist belt + central brass buckle frame + left-hip utility pouch
    const beltY = hemY1 + 1;
    this.octagonalBand(cx, cz, beltY, beltY + 1, rx, rz, 1, CH_SECONDARY, SHADE_DARK);
    this.box(cx - 1, beltY, cz + rz, cx + 1, beltY + 1, cz + rz, CH_FIXED, CIV_HW.agedBrass);
    this.setSecondary(cx, beltY, cz + rz, SHADE_DEEP);
    this.box(cx - rx, beltY - 1, cz - 1, cx - rx, beltY + 1, cz + 1, CH_SECONDARY, SHADE_BASE);
    this.setFixed(cx - rx, beltY, cz, CIV_HW.hornToggle);

    // 1-voxel-thin tailored upper bodice (`wallThick = 1`)
    for (let vy = beltY + 2; vy <= torsoY1; vy += 1) {
      if (striped && (vy % 4) === 0) {
        this.octagonalBand(cx, cz, vy, vy, rx, rz, 1, CH_SECONDARY, SHADE_BRIGHT);
      } else {
        const sh =
          vy === torsoY1
            ? SHADE_HIGHLIGHT
            : vy >= torsoY1 - 2
              ? SHADE_BRIGHT
              : vy >= beltY + 5
                ? SHADE_BASE
                : SHADE_DARK;
        this.octagonalBand(cx, cz, vy, vy, rx, rz, 1, CH_PRIMARY, sh);
      }
    }

    // Open V-neck collar cutout + folded notched lapels & front button/lacing placket
    this.box(cx - 1, torsoY1 - 2, cz + rz - 1, cx + 1, torsoY1, cz + rz, CH_EMPTY);
    this.box(cx - 2, torsoY1 - 3, cz + rz, cx - 2, torsoY1, cz + rz, CH_SECONDARY, SHADE_HIGHLIGHT);
    this.box(cx + 2, torsoY1 - 3, cz + rz, cx + 2, torsoY1, cz + rz, CH_SECONDARY, SHADE_HIGHLIGHT);
    this.box(cx, beltY + 2, cz + rz, cx, torsoY1 - 3, cz + rz, CH_SECONDARY, SHADE_BASE);
    for (let by = beltY + 3; by <= torsoY1 - 3; by += 2) {
      this.setFixed(cx, by, cz + rz, (by & 2) === 0 ? CIV_HW.walnutButton : CIV_HW.hornToggle);
    }

    if (frontApron) {
      this.sculptThinMembrane(
        { x: cx - 2, y: beltY, z: cz + rz + 1 },
        { x: cx + 2, y: beltY, z: cz + rz + 1 },
        { x: cx - 3, y: 0, z: cz + rz + 1 },
        { channel: CH_SECONDARY, shade: SHADE_BRIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_BASE, thickness: 1, steps: 18 }
      );
      this.sculptThinMembrane(
        { x: cx + 2, y: beltY, z: cz + rz + 1 },
        { x: cx - 3, y: 0, z: cz + rz + 1 },
        { x: cx + 3, y: 0, z: cz + rz + 1 },
        { channel: CH_SECONDARY, shade: SHADE_HIGHLIGHT, edgeChannel: CH_SECONDARY, edgeShade: SHADE_DARK, thickness: 1, steps: 18 }
      );
      this.box(cx - 2, beltY + 1, cz + rz, cx + 2, torsoY1 - 3, cz + rz, CH_SECONDARY, SHADE_BRIGHT);
    }

    this.bridgeSixConnectedColumns();
  }

  /**
   * Ensures 1-voxel-thin slanted membrane sheets maintain face-adjacent 6-connectivity
   * across vertical rows without thickening flat areas.
   */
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

export function buildCivilianVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  grid.bridgeSixConnectedColumns();
  grid.pruneFloating6Bfs();

  const primaryDyeHex = parseDyeHex(ctx.primaryDyeHex, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(ctx.secondaryDyeHex, spec.defaultSecondaryHex);
  const audit = grid.auditConnectivityAndChannels();

  const craftGrid = new VoxelCraftGrid(grid.sx, grid.sy, grid.sz, {
    voxelSizeMeters: grid.voxelSize,
    materialKeys: CIV_SHARED_MATERIAL_KEYS,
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
          craftGrid.set(vx, vy, vz, grid.fixedColors[idx], CIV_SHARED_MATERIAL_KEYS[1]);
        } else {
          const base = ch === CH_SECONDARY ? secondaryDyeHex : primaryDyeHex;
          const rgb = modulateShade(base, grid.shades[idx]);
          craftGrid.set(vx, vy, vz, rgb, CIV_SHARED_MATERIAL_KEYS[0]);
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
    const isFixed = buf.materialKey === CIV_SHARED_MATERIAL_KEYS[1];
    return {
      materialKey: buf.materialKey,
      channelRole: isFixed ? 'fixed_trim' : 'dyeable_primary_secondary',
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
    subMeshes.find((s) => s.channelRole === 'dyeable_primary_secondary') || null;
  const fixedMesh = subMeshes.find((s) => s.channelRole === 'fixed_trim') || null;

  const dyeState = {
    primaryDyeHex,
    secondaryDyeHex,
    primaryVoxelCount: audit.primary,
    secondaryVoxelCount: audit.secondary,
    fixedHardwareVoxelCount: audit.fixed,
    dyeableColorsSnapshot: dyeableMesh ? Array.from(dyeableMesh.colors.slice(0, 24)) : [],
    fixedColorsSnapshot: fixedMesh ? Array.from(fixedMesh.colors.slice(0, 24)) : [],
  };

  const cStats = craftHandle.stats;
  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: audit.solid,
    groundedVoxels: audit.grounded,
    floatingVoxels: audit.floating,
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

  const obj = craftHandle.object3D;
  obj.isGroup = true;
  obj.category = 'garment';
  obj.slot = spec.slot;
  obj.shellLayer = spec.shellLayer;
  obj.shellOffsetMeters = spec.shellOffsetMeters;
  obj.domain = 'wardrobe';
  obj.discoveryMeta = spec.discoveryMeta;
  obj.hybridRenderHints = spec.hybridRenderHints;
  obj.position = { x: 0, y: 0, z: 0 };
  obj.rotation = { x: 0, y: 0, z: 0 };
  obj.scale = { x: 1, y: 1, z: 1 };
  obj.voxelStats = voxelStats;
  obj.dyeState = dyeState;
  obj.mesh = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    voxelSizeMeters: grid.voxelSize,
    totalQuads: cStats.quadCount,
    totalVertices: cStats.vertexCount,
    drawCallCount: cStats.drawCalls,
    subMeshes,
  };
  obj.sharedMaterialKeys = [...CIV_SHARED_MATERIAL_KEYS];
  obj.userData = {
    ...obj.userData,
    assetId: spec.id,
    slot: spec.slot,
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
    obj.userData.disposed = true;
  };
  obj.dispose = disposeAll;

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
    object3D: obj,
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
