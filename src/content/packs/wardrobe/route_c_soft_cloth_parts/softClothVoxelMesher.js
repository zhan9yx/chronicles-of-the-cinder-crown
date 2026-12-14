/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/softClothVoxelMesher.js
 * V2 Sculpted micro-voxel cloth & hair craft grid and baked-AO 2-channel mesher
 * for Wave 7 Round C7 (`pack_c7_route_c_soft_cloth_parts`), powered by `VoxelCraftKernel`.
 *
 * Strictly zero smooth primitives, zero top-level Three.js instantiations, 1-voxel-thin
 * curved draping membranes (`sculptThinMembrane`), and full dual-channel dynamic dye
 * support (`primaryDyeHex` + `secondaryDyeHex`) paired with invariant fixed hardware trim.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const SHADE_DEEP = 0;
export const SHADE_DARK = 1;
export const SHADE_BASE = 2;
export const SHADE_LIGHT = 3;

export const HW_AGED_BRASS = 0xc99b3b;
export const HW_DARK_IRON = 0x3a4048;
export const HW_VEINSILVER = 0xd6dfe8;
export const HW_STAR_GOLD = 0xe5b94c;
export const HW_CARVED_WOOD = 0x6b462b;
export const HW_BRONZE_CLASP = 0x9c6b34;
export const HW_BONE_SLIDER = 0xe3dccb;
export const HW_CYAN_CRYSTAL = 0x4cc4c8;

export const SOFT_CLOTH_SHARED_MATERIAL_KEYS = Object.freeze([
  'c7_soft_cloth_dyeable_vtx',
  'c7_soft_cloth_fixed_trim_vtx',
]);

const DYEABLE_MAT_KEY = SOFT_CLOTH_SHARED_MATERIAL_KEYS[0];
const FIXED_MAT_KEY = SOFT_CLOTH_SHARED_MATERIAL_KEYS[1];

export function parseDyeHex(input, fallbackHex = 0x888888) {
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

export function modulateHexShade(baseHex, shadeIdx) {
  const s = shadeIdx & 3;
  if (s === SHADE_DEEP) return shadeColorHex(baseHex, 0.72, -0.32);
  if (s === SHADE_DARK) return shadeColorHex(baseHex, 0.86, -0.15);
  if (s === SHADE_LIGHT) return shadeColorHex(baseHex, 1.15, 0.24);
  return (baseHex >>> 0) & 0xffffff;
}

function buildFourStopPalette(baseHex) {
  return [
    modulateHexShade(baseHex, SHADE_DEEP),
    modulateHexShade(baseHex, SHADE_DARK),
    modulateHexShade(baseHex, SHADE_BASE),
    modulateHexShade(baseHex, SHADE_LIGHT),
  ];
}

export class SoftClothVoxelGrid extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.022, options = {}) {
    super(sx, sy, sz, {
      voxelSizeMeters: voxelSize,
      materialKeys: [...SOFT_CLOTH_SHARED_MATERIAL_KEYS],
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.primaryHex = parseDyeHex(options.primaryHex, 0x8f242c);
    this.secondaryHex = parseDyeHex(options.secondaryHex, 0xd8b25c);
    this.primaryShades = buildFourStopPalette(this.primaryHex);
    this.secondaryShades = buildFourStopPalette(this.secondaryHex);
    this.channelTags = new Uint8Array(this.dimX * this.dimY * this.dimZ);
    this._activeDyeChannel = CH_PRIMARY;
  }

  set(x, y, z, colorHex, materialKey = DYEABLE_MAT_KEY) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    super.set(ix, iy, iz, colorHex, materialKey);
    const idx = this._idx(ix, iy, iz);
    if (materialKey === FIXED_MAT_KEY || materialKey === 2) {
      this.channelTags[idx] = CH_FIXED;
    } else {
      this.channelTags[idx] = this._activeDyeChannel === CH_SECONDARY ? CH_SECONDARY : CH_PRIMARY;
    }
  }

  clear(x, y, z) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    super.clear(ix, iy, iz);
    this.channelTags[this._idx(ix, iy, iz)] = CH_EMPTY;
  }

  primaryColor(shade = SHADE_BASE) {
    return this.primaryShades[shade & 3];
  }

  secondaryColor(shade = SHADE_BASE) {
    return this.secondaryShades[shade & 3];
  }

  setPrimary(vx, vy, vz, shade = SHADE_BASE) {
    this._activeDyeChannel = CH_PRIMARY;
    this.set(vx, vy, vz, this.primaryColor(shade), DYEABLE_MAT_KEY);
  }

  setSecondary(vx, vy, vz, shade = SHADE_BASE) {
    this._activeDyeChannel = CH_SECONDARY;
    this.set(vx, vy, vz, this.secondaryColor(shade), DYEABLE_MAT_KEY);
  }

  setFixed(vx, vy, vz, hexColor) {
    this.set(vx, vy, vz, (hexColor >>> 0) & 0xffffff, FIXED_MAT_KEY);
  }

  fillBox(x0, y0, z0, x1, y1, z1, channel, shadeOrHex = SHADE_BASE) {
    const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const ax1 = Math.min(this.dimX - 1, Math.max(Math.round(x0), Math.round(x1)));
    const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const ay1 = Math.min(this.dimY - 1, Math.max(Math.round(y0), Math.round(y1)));
    const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const az1 = Math.min(this.dimZ - 1, Math.max(Math.round(z0), Math.round(z1)));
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

  sculptClothMembrane(pA, pB, pC, options = {}) {
    const baseChannel = options.channel ?? CH_PRIMARY;
    const baseShade = options.shade ?? SHADE_BASE;
    const edgeChannel = options.edgeChannel ?? baseChannel;
    const edgeShade = options.edgeShade ?? SHADE_LIGHT;
    const borderU = options.borderU ?? 0;
    const borderV = options.borderV ?? 0;
    const borderW = options.borderW ?? 0;
    const steps = options.steps ?? 20;

    this.sculptThinMembrane(pA, pB, pC, {
      thickness: 1,
      steps,
      matKey: DYEABLE_MAT_KEY,
      colorFn: (u, v, w) => {
        const onBorder =
          (borderU > 0 && u <= borderU) ||
          (borderV > 0 && v <= borderV) ||
          (borderW > 0 && w <= borderW);
        const ch = onBorder ? edgeChannel : baseChannel;
        const sh = onBorder ? edgeShade : baseShade;
        this._activeDyeChannel = ch;
        return ch === CH_SECONDARY ? this.secondaryColor(sh) : this.primaryColor(sh);
      },
    });
    this._activeDyeChannel = CH_PRIMARY;
  }

  sculptPlanarMembraneRect(x0, y0, x1, y1, z, channel = CH_PRIMARY, shade = SHADE_BASE) {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const iz = Math.round(z);
    const steps = Math.max(12, ax1 - ax0 + (ay1 - ay0) + 2);
    this.sculptClothMembrane(
      { x: ax0, y: ay0, z: iz },
      { x: ax1, y: ay0, z: iz },
      { x: ax0, y: ay1, z: iz },
      { channel, shade, steps }
    );
    this.sculptClothMembrane(
      { x: ax1, y: ay0, z: iz },
      { x: ax1, y: ay1, z: iz },
      { x: ax0, y: ay1, z: iz },
      { channel, shade, steps }
    );
  }

  sculptLateralMembraneRect(x, y0, z0, y1, z1, channel = CH_PRIMARY, shade = SHADE_BASE) {
    const ix = Math.round(x);
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    const steps = Math.max(12, az1 - az0 + (ay1 - ay0) + 2);
    this.sculptClothMembrane(
      { x: ix, y: ay0, z: az0 },
      { x: ix, y: ay0, z: az1 },
      { x: ix, y: ay1, z: az0 },
      { channel, shade, steps }
    );
    this.sculptClothMembrane(
      { x: ix, y: ay0, z: az1 },
      { x: ix, y: ay1, z: az1 },
      { x: ix, y: ay1, z: az0 },
      { channel, shade, steps }
    );
  }

  /**
   * Sculpts a tailored 1-voxel-thin 5-flute curved cape or cloak drape using
   * sleek 2-tier vertical `sculptThinMembrane(..., { thickness: 1 })` panels (`950-1,560v`).
   */
  sculptFlutedCapeDrape({
    cx,
    y0 = 0,
    y1,
    topHalfW = 6,
    bottomHalfW = 10,
    zShoulder = 4,
    zMid = 3,
    hemRows = 2,
    sideTrimCols = 1,
    centerSlitHalfW = 0,
    slitTopY = -1,
    asymmetricCut = null,
    scallopTassels = false,
  }) {
    const ySheetBottom = scallopTassels ? Math.max(y0 + 2, 2) : y0;
    const spanY = Math.max(6, y1 - ySheetBottom);
    const ySplit = ySheetBottom + Math.round(spanY * 0.54);

    const zTop = Math.round(zShoulder);
    const zLow = Math.max(2, Math.round(zMid));

    const coreW = Math.max(3, Math.round(topHalfW * 0.62));
    const spineW = Math.max(1, Math.round(coreW * 0.36));

    // 1. Three center vertical box-pleat flute strips
    const centerFlutes = [
      { x0: cx - coreW, x1: cx - spineW - 1, dz: 0, shU: SHADE_BASE, shL: SHADE_DARK },
      { x0: cx - spineW, x1: cx + spineW, dz: -1, shU: SHADE_LIGHT, shL: SHADE_BASE },
      { x0: cx + spineW + 1, x1: cx + coreW, dz: 0, shU: SHADE_BASE, shL: SHADE_DARK },
    ];

    for (const fl of centerFlutes) {
      const zU = zTop + fl.dz;
      const zL = zLow + fl.dz;
      this.sculptPlanarMembraneRect(fl.x0, ySplit, fl.x1, y1, zU, CH_PRIMARY, fl.shU);
      this.sculptPlanarMembraneRect(fl.x0, ySheetBottom, fl.x1, ySplit, zL, CH_PRIMARY, fl.shL);
      if (zU !== zL) {
        this.fillBox(fl.x0, ySplit, Math.min(zU, zL), fl.x1, ySplit, Math.max(zU, zL), CH_PRIMARY, fl.shL);
      }
    }

    // 2. Left & right forward-curved outer shoulder-to-hem flare gores
    for (const sign of [-1, 1]) {
      const xIn = cx + sign * (coreW + 1);
      const xOutTop = Math.round(cx + sign * topHalfW);
      const xOutBot = Math.round(cx + sign * bottomHalfW);
      const zU = zTop + 1;
      const zL = zLow + 1;

      this.sculptPlanarMembraneRect(xIn, ySplit, xOutTop, y1, zU, CH_PRIMARY, SHADE_LIGHT);
      this.sculptPlanarMembraneRect(xIn, ySheetBottom, xOutBot, ySplit, zL, CH_PRIMARY, SHADE_BASE);

      if (zU !== zL || xOutTop !== xOutBot) {
        this.fillBox(
          Math.min(xIn, xOutTop, xOutBot),
          ySplit,
          Math.min(zU, zL),
          Math.max(xIn, xOutTop, xOutBot),
          ySplit,
          Math.max(zU, zL),
          CH_PRIMARY,
          SHADE_BASE
        );
      }
      if (sideTrimCols > 0) {
        this.sculptPlanarMembraneRect(xOutBot, ySheetBottom, xOutBot, ySplit, zL, CH_SECONDARY, SHADE_BASE);
      }
    }

    // 3. Embroidered bottom hem border across all 5 flute panels
    if (hemRows > 0) {
      for (let vy = ySheetBottom; vy < ySheetBottom + hemRows; vy += 1) {
        for (let vz = 0; vz < this.dimZ; vz += 1) {
          for (let vx = 0; vx < this.dimX; vx += 1) {
            if (this.isSolid(vx, vy, vz) && this.channelTags[this._idx(vx, vy, vz)] !== CH_FIXED) {
              this.setSecondary(vx, vy, vz, SHADE_LIGHT);
            }
          }
        }
      }
    }

    this.sealLateralPleatSeams(ySheetBottom, y1);

    if (centerSlitHalfW > 0 && slitTopY >= y0) {
      this.fillBox(cx - centerSlitHalfW, y0, 0, cx + centerSlitHalfW, slitTopY, this.dimZ - 1, CH_EMPTY);
    }
    if (asymmetricCut) {
      this.fillBox(
        asymmetricCut.x0,
        asymmetricCut.y0,
        0,
        asymmetricCut.x1,
        asymmetricCut.y1,
        this.dimZ - 1,
        CH_EMPTY
      );
    }
    if (scallopTassels) {
      for (let vx = Math.round(cx - bottomHalfW + 1); vx <= Math.round(cx + bottomHalfW - 1); vx += 4) {
        let anchorZ = -1;
        for (let vz = 0; vz < this.dimZ; vz += 1) {
          if (this.isSolid(vx, ySheetBottom, vz)) {
            anchorZ = vz;
            break;
          }
        }
        if (anchorZ >= 0) {
          this.setSecondary(vx, ySheetBottom - 1, anchorZ, SHADE_LIGHT);
          this.setSecondary(vx, 0, anchorZ, SHADE_LIGHT);
        }
      }
    }
  }

  sculptEllipticalBand({
    cx,
    cz,
    y0,
    y1,
    rx,
    rz,
    channel = CH_SECONDARY,
    shade = SHADE_BASE,
    fixedHex = HW_AGED_BRASS,
    openFrontDeg = 0,
    frontSign = 1,
  }) {
    const xL = Math.round(cx - rx);
    const xR = Math.round(cx + rx);
    const zB = Math.round(cz - rz);
    const zF = Math.round(cz + rz);

    const put = (vx, vy, vz) => {
      if (channel === CH_FIXED) this.setFixed(vx, vy, vz, fixedHex);
      else if (channel === CH_SECONDARY) this.setSecondary(vx, vy, vz, shade);
      else this.setPrimary(vx, vy, vz, shade);
    };

    const openFront = openFrontDeg >= 50 && frontSign > 0;
    const openBack = openFrontDeg >= 50 && frontSign < 0;

    for (let vy = Math.round(y0); vy <= Math.round(y1); vy += 1) {
      if (!openBack) {
        for (let vx = xL + 1; vx <= xR - 1; vx += 1) put(vx, vy, zB);
      }
      if (!openFront) {
        for (let vx = xL + 1; vx <= xR - 1; vx += 1) put(vx, vy, zF);
      } else {
        put(xL + 1, vy, zF);
        put(xL + 2, vy, zF);
        put(xR - 2, vy, zF);
        put(xR - 1, vy, zF);
      }
      for (let vz = zB + 1; vz <= zF - 1; vz += 1) {
        put(xL, vy, vz);
        put(xR, vy, vz);
      }
      put(xL + 1, vy, zB + 1);
      put(xR - 1, vy, zB + 1);
      put(xL + 1, vy, zF - 1);
      put(xR - 1, vy, zF - 1);
    }
  }

  sculptFlutedSkirtShell({
    cx,
    cz,
    y0 = 0,
    y1,
    topRx = 5,
    topRz = 4,
    bottomRx = 7,
    bottomRz = 5,
    hemRows = 2,
    slitAnglesDeg = [],
  }) {
    const ySplit = Math.round(y0 + (y1 - y0) * 0.48);
    const hasSideSlits = slitAnglesDeg.includes(0) || slitAnglesDeg.includes(180);
    const hasFrontSlit = slitAnglesDeg.includes(90);
    const hasDiagSlit = slitAnglesDeg.includes(62);

    const xTopL = Math.round(cx - topRx);
    const xTopR = Math.round(cx + topRx);
    const zTopB = Math.round(cz - topRz);
    const zTopF = Math.round(cz + topRz);

    const xBotL = Math.round(cx - bottomRx);
    const xBotR = Math.round(cx + bottomRx);
    const zBotB = Math.round(cz - bottomRz);
    const zBotF = Math.round(cz + bottomRz);

    const cHalf = Math.max(1, Math.round((topRx - 1) * 0.4));

    for (const side of [-1, 1]) {
      const zU = side < 0 ? zTopB : zTopF;
      const zL = side < 0 ? zBotB : zBotF;

      const strips = [
        { u0: xTopL + 1, u1: cx - cHalf - 1, b0: xBotL + 1, b1: cx - cHalf - 1, dz: 0, sh: SHADE_DARK },
        { u0: cx - cHalf, u1: cx + cHalf, b0: cx - cHalf, b1: cx + cHalf, dz: side, sh: SHADE_LIGHT },
        { u0: cx + cHalf + 1, u1: xTopR - 1, b0: cx + cHalf + 1, b1: xBotR - 1, dz: 0, sh: SHADE_DARK },
      ];

      for (const st of strips) {
        const zu = zU + st.dz;
        const zl = zL + st.dz;
        this.sculptPlanarMembraneRect(st.u0, ySplit, st.u1, y1, zu, CH_PRIMARY, st.sh);
        this.sculptPlanarMembraneRect(st.b0, y0, st.b1, ySplit, zl, CH_PRIMARY, st.sh);
        if (zu !== zl) {
          this.fillBox(
            Math.min(st.u0, st.b0),
            ySplit,
            Math.min(zu, zl),
            Math.max(st.u1, st.b1),
            ySplit,
            Math.max(zu, zl),
            CH_PRIMARY,
            st.sh
          );
        }
      }
    }

    const sideLowY = hasSideSlits ? Math.round(y0 + (y1 - y0) * 0.72) : y0;
    for (const side of [-1, 1]) {
      const xU = side < 0 ? xTopL : xTopR;
      const xL = side < 0 ? xBotL : xBotR;
      if (hasSideSlits) {
        this.sculptLateralMembraneRect(xU, sideLowY, zTopB + 1, y1, zTopF - 1, CH_PRIMARY, SHADE_BASE);
      } else {
        this.sculptLateralMembraneRect(xU, ySplit, zTopB + 1, y1, zTopF - 1, CH_PRIMARY, SHADE_BASE);
        this.sculptLateralMembraneRect(xL, y0, zBotB + 1, ySplit, zBotF - 1, CH_PRIMARY, SHADE_BASE);
        if (xU !== xL) {
          this.fillBox(
            Math.min(xU, xL),
            ySplit,
            Math.min(zTopB + 1, zBotB + 1),
            Math.max(xU, xL),
            ySplit,
            Math.max(zTopF - 1, zBotF - 1),
            CH_PRIMARY,
            SHADE_BASE
          );
        }
      }
    }

    this.sealLateralPleatSeams(y0, y1);

    if (hemRows > 0) {
      for (let vy = y0; vy < y0 + hemRows; vy += 1) {
        for (let vz = 0; vz < this.dimZ; vz += 1) {
          for (let vx = 0; vx < this.dimX; vx += 1) {
            if (this.isSolid(vx, vy, vz) && this.channelTags[this._idx(vx, vy, vz)] !== CH_FIXED) {
              this.setSecondary(vx, vy, vz, SHADE_LIGHT);
            }
          }
        }
      }
    }

    if (hasFrontSlit) {
      const slitTop = Math.round(y0 + (y1 - y0) * 0.68);
      this.fillBox(cx - 1, y0, cz + 1, cx + 1, slitTop, this.dimZ - 1, CH_EMPTY);
    }
    if (hasDiagSlit) {
      const slitTop = Math.round(y0 + (y1 - y0) * 0.72);
      this.fillBox(cx - 3, y0, cz + 1, cx - 2, slitTop, this.dimZ - 1, CH_EMPTY);
    }
  }

  sculptRibbonStrip(nodes, options = {}) {
    if (!Array.isArray(nodes) || nodes.length < 2) return;
    const widthAxis = options.widthAxis || 'x';
    const baseChannel = options.channel ?? CH_PRIMARY;
    const tipSecondarySegs = options.tipSecondarySegs ?? 0;
    const borderEdge = Boolean(options.borderEdge);

    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const hwA = a.halfW ?? 1.5;
      const hwB = b.halfW ?? 1.5;
      const isTip = i >= nodes.length - 1 - tipSecondarySegs;
      const ch = isTip ? CH_SECONDARY : baseChannel;
      const sh = isTip ? SHADE_LIGHT : i % 2 === 0 ? SHADE_BASE : SHADE_LIGHT;

      const makePt = (n, sign, hw) =>
        widthAxis === 'z'
          ? { x: Math.round(n.x), y: Math.round(n.y), z: Math.round(n.z + sign * hw) }
          : { x: Math.round(n.x + sign * hw), y: Math.round(n.y), z: Math.round(n.z) };

      const aL = makePt(a, -1, hwA);
      const aR = makePt(a, 1, hwA);
      const bL = makePt(b, -1, hwB);
      const bR = makePt(b, 1, hwB);

      this.sculptClothMembrane(aL, aR, bL, {
        channel: ch,
        shade: sh,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_LIGHT,
        borderU: borderEdge ? 0.2 : 0,
        steps: 14,
      });
      this.sculptClothMembrane(aR, bR, bL, {
        channel: ch,
        shade: sh,
        edgeChannel: CH_SECONDARY,
        edgeShade: SHADE_LIGHT,
        borderW: borderEdge ? 0.2 : 0,
        steps: 14,
      });
    }
    this.sealLateralPleatSeams(0, this.dimY - 1);
    this.sealThinShell6Connected();
  }

  sculptCranialHairCap({
    cx,
    cz,
    yBase,
    yCrown,
    rx = 4.8,
    rz = 5.0,
    partStyle = 'center',
  }) {
    const ry = Math.max(3, yCrown - yBase);
    this._activeDyeChannel = CH_PRIMARY;
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(this.dimX - 1, Math.ceil(cx + rx + 1));
    const z0 = Math.max(0, Math.floor(cz - rz - 1));
    const z1 = Math.min(this.dimZ - 1, Math.ceil(cz + rz + 1));

    for (let vy = yBase; vy <= yCrown; vy += 1) {
      const ny = (vy - yBase) / ry;
      const dome = ny < 0.60 ? 1.0 : ny < 0.85 ? 0.86 : 0.68;
      const curRx = rx * dome;
      const curRz = rz * dome;

      for (let vz = z0; vz <= z1; vz += 1) {
        for (let vx = x0; vx <= x1; vx += 1) {
          const dx = vx - cx;
          const dz = vz - cz;
          if ((dx * dx) / (curRx * curRx) + (dz * dz) / (curRz * curRz) > 1.0) continue;
          let sh = ny > 0.72 ? SHADE_LIGHT : ny < 0.20 ? SHADE_DARK : SHADE_BASE;
          if (partStyle === 'center' && ny > 0.84 && Math.abs(dx) < 0.6) sh = SHADE_DARK;
          else if (partStyle === 'side' && ny > 0.84 && Math.abs(dx + 1.6) < 0.6) sh = SHADE_DARK;
          this.setPrimary(vx, vy, vz, sh);
        }
      }
    }

    const inX = Math.max(2, Math.floor(rx - 2.2));
    const inZ = Math.max(2, Math.floor(rz - 2.2));
    this.fillBox(cx - inX, yBase, cz - inZ + 1, cx + inX, yCrown - 3, cz + Math.ceil(rz) + 1, CH_EMPTY);
  }

  sculptDyeSpine(points, options = {}) {
    const ch = options.channel ?? CH_PRIMARY;
    const sh = options.shade ?? SHADE_BASE;
    const altEvery = options.stripePeriod ?? 0;
    const colMain = ch === CH_SECONDARY ? this.secondaryColor(sh) : this.primaryColor(sh);

    this._activeDyeChannel = ch;
    this.sculptTaperedSpine(
      points.map((pt) => ({ ...pt, color: colMain })),
      {
        matKey: DYEABLE_MAT_KEY,
        stepsPerSeg: options.stepsPerSeg ?? 7,
        colorFn: altEvery > 0
          ? (x, y) => {
              const useSec = Math.floor(y / altEvery) % 2 === 0;
              this._activeDyeChannel = useSec ? CH_SECONDARY : ch;
              return useSec ? this.secondaryColor(SHADE_LIGHT) : this.primaryColor(SHADE_BASE);
            }
          : null,
      }
    );
    this._activeDyeChannel = CH_PRIMARY;
  }

  sealLateralPleatSeams(y0, y1) {
    const bridges = [];
    const ay0 = Math.max(0, y0 | 0);
    const ay1 = Math.min(this.dimY - 1, y1 | 0);
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = 0; z < this.dimZ - 1; z += 1) {
        for (let x = 0; x < this.dimX - 1; x += 1) {
          const a = this.get(x, y, z);
          const d = this.get(x + 1, y, z + 1);
          const b = this.get(x + 1, y, z);
          const c = this.get(x, y, z + 1);
          if (a !== 0 && d !== 0 && b === 0 && c === 0) {
            bridges.push([x + 1, y, z, a, this.channelTags[this._idx(x, y, z)]]);
          } else if (a === 0 && d === 0 && b !== 0 && c !== 0) {
            bridges.push([x, y, z, c, this.channelTags[this._idx(x, y, z + 1)]]);
          }
        }
      }
    }
    for (const [bx, by, bz, packedVox, chTag] of bridges) {
      const idx = this._idx(bx, by, bz);
      if (this.cells[idx] === 0) {
        this.cells[idx] = packedVox;
        this.channelTags[idx] = chTag;
      }
    }
  }

  sealThinShell6Connected() {
    const bridges = [];
    for (let y = 0; y < this.dimY - 1; y += 1) {
      for (let z = 0; z < this.dimZ - 1; z += 1) {
        for (let x = 0; x < this.dimX; x += 1) {
          const a = this.get(x, y, z);
          const d = this.get(x, y + 1, z + 1);
          const b = this.get(x, y + 1, z);
          const c = this.get(x, y, z + 1);
          if (a !== 0 && d !== 0 && b === 0 && c === 0) {
            bridges.push([x, y, z + 1, a, this.channelTags[this._idx(x, y, z)]]);
          }
          if (a === 0 && d === 0 && b !== 0 && c !== 0) {
            bridges.push([x, y, z, c, this.channelTags[this._idx(x, y, z + 1)]]);
          }
        }
      }
    }
    for (const [bx, by, bz, packedVox, chTag] of bridges) {
      const idx = this._idx(bx, by, bz);
      if (this.cells[idx] === 0) {
        this.cells[idx] = packedVox;
        this.channelTags[idx] = chTag;
      }
    }
  }

  countChannels() {
    let primary = 0;
    let secondary = 0;
    let fixed = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] === 0) continue;
      const ch = this.channelTags[i];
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
}

export function buildSoftClothVisualHandle(spec, gridOrCtx, maybeCtx) {
  const hasExplicitGrid = gridOrCtx instanceof SoftClothVoxelGrid;
  const ctx = (hasExplicitGrid ? maybeCtx : gridOrCtx) || {};
  const primaryDyeHex = parseDyeHex(ctx.primaryDyeHex, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(ctx.secondaryDyeHex, spec.defaultSecondaryHex);

  const grid = hasExplicitGrid
    ? gridOrCtx
    : spec.sculptFn({
        primaryHex: primaryDyeHex,
        secondaryHex: secondaryDyeHex,
        voxelSize: spec.voxelSizeMeters,
      });

  grid.pruneFloatingVoxels({ policy: 'largest_component' });
  const channelCounts = grid.countChannels();

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const scope =
    ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const object3D = craftHandle.object3D;
  const subMeshes = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];

  for (let i = 0; i < object3D.buffers.length; i += 1) {
    const buf = object3D.buffers[i];
    const child = object3D.children[i];
    const matKey = buf.materialKey;
    const isFixed = matKey === FIXED_MAT_KEY;
    const channelRole = isFixed ? 'fixed_trim' : 'dyeable_primary_secondary';

    let geomDisposed = false;
    const geometry = child.geometry;
    geometry.isBufferGeometry = true;
    geometry.name = `${spec.id}_${matKey}_geo`;
    Object.defineProperty(geometry, 'disposed', {
      get() {
        return geomDisposed;
      },
      set(val) {
        geomDisposed = Boolean(val);
      },
      configurable: true,
    });
    geometry.dispose = () => {
      geomDisposed = true;
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength +
            buf.normals.byteLength +
            buf.colors.byteLength +
            buf.indices.byteLength,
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
        roughness: isFixed ? 0.34 : 0.78,
        metalness: isFixed ? 0.84 : 0.04,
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

    child.name = `${spec.id}_${matKey}`;
    child.channelRole = channelRole;
    child.material = material;

    subMeshes.push({
      materialKey: matKey,
      channelRole,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
      positions: buf.positions,
      normals: buf.normals,
      colors: buf.colors,
      indices: buf.indices,
    });
  }

  const dyeableMesh =
    subMeshes.find((s) => s.channelRole === 'dyeable_primary_secondary') || null;
  const fixedMesh = subMeshes.find((s) => s.channelRole === 'fixed_trim') || null;

  const dyeState = {
    primaryDyeHex,
    secondaryDyeHex,
    primaryVoxelCount: channelCounts.primary,
    secondaryVoxelCount: channelCounts.secondary,
    fixedHardwareVoxelCount: channelCounts.fixed,
    dyeableColorsSnapshot: dyeableMesh ? Array.from(dyeableMesh.colors.slice(0, 24)) : [],
    fixedColorsSnapshot: fixedMesh ? Array.from(fixedMesh.colors) : [],
  };

  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    solidVoxels: craftHandle.stats.solidVoxels,
    vertexCount: craftHandle.stats.vertexCount,
    triangleCount: craftHandle.stats.triangleCount,
    quadCount: craftHandle.stats.quadCount,
    drawCalls: craftHandle.stats.drawCalls,
    hasBakedAO: true,
    boundsMinY: craftHandle.bounds.min.y,
    boundsMaxY: craftHandle.bounds.max.y,
  };

  object3D.isGroup = true;
  object3D.name = spec.id;
  object3D.slot = spec.slot;
  object3D.shellLayer = spec.shellLayer;
  object3D.shellOffsetMeters = spec.shellOffsetMeters;
  object3D.domain = 'wardrobe';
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
    totalQuads: craftHandle.stats.quadCount,
    totalVertices: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    subMeshes,
  };
  object3D.sharedMaterialKeys = [...SOFT_CLOTH_SHARED_MATERIAL_KEYS];
  Object.assign(object3D.userData, {
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    hybridRenderHints: spec.hybridRenderHints,
    dyeState,
    voxelStats,
    disposed: false,
  });

  let disposed = false;
  let cancelScopeHook = null;

  const disposeAll = () => {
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

    subMeshes.length = 0;
    object3D.buffers.length = 0;
    object3D.children.length = 0;
    object3D.disposed = true;
    object3D.userData.disposed = true;
    craftHandle.dispose();
  };

  Object.defineProperty(object3D, 'disposed', {
    get() {
      return disposed;
    },
    set(val) {
      disposed = Boolean(val);
    },
    configurable: true,
  });
  object3D.dispose = disposeAll;

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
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
    stats: craftHandle.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose: disposeAll,
  });
}
