/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/routeCVoxelMesher.js
 * V2 Sculpted 3D micro-voxel cloth, gear, accessory & hair craft grid and 2-bucket
 * baked-AO greedy quad mesher for Round C6 (`pack_c6_route_c_cloaks_hair_expressions`),
 * powered by `VoxelCraftKernel`.
 *
 * Strict hygiene:
 * - Zero external package imports and zero core engine/world/systems/ui imports beyond VoxelCraftKernel.
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives or smooth geometry tokens.
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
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

export const SHADE_BASE = 0;
export const SHADE_DARK = 1;
export const SHADE_LIGHT = 2;
export const SHADE_DEEP = 3;

export const ROUTE_C_SHARED_MATERIAL_KEYS = Object.freeze([
  'wardrobe_route_c_dyeable_matte_shared',
  'wardrobe_route_c_fixed_trim_shared',
]);

const DYEABLE_MAT_KEY = ROUTE_C_SHARED_MATERIAL_KEYS[0];
const FIXED_MAT_KEY = ROUTE_C_SHARED_MATERIAL_KEYS[1];

export function parseDyeHex(rawHex, fallbackHex = 0x888888) {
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
  const s = shadeTier & 3;
  if (s === SHADE_DARK) return shadeColorHex(hex, 0.84, -0.16);
  if (s === SHADE_LIGHT) return shadeColorHex(hex, 1.15, 0.24);
  if (s === SHADE_DEEP) return shadeColorHex(hex, 0.70, -0.32);
  return (hex & 0xffffff) >>> 0;
}

function buildShadeTable(baseHex) {
  return [
    modulateHexShade(baseHex, SHADE_BASE),
    modulateHexShade(baseHex, SHADE_DARK),
    modulateHexShade(baseHex, SHADE_LIGHT),
    modulateHexShade(baseHex, SHADE_DEEP),
  ];
}

export class RouteCVoxelGrid extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.022, options = {}) {
    super(Math.max(4, sx | 0), Math.max(4, sy | 0), Math.max(4, sz | 0), {
      voxelSizeMeters: Number(voxelSize) || 0.022,
      materialKeys: [...ROUTE_C_SHARED_MATERIAL_KEYS],
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.primaryHex = parseDyeHex(options.primaryHex, 0x585e66);
    this.secondaryHex = parseDyeHex(options.secondaryHex, 0xb5a689);
    this.primaryShades = buildShadeTable(this.primaryHex);
    this.secondaryShades = buildShadeTable(this.secondaryHex);
    this.channelTags = new Uint8Array(this.dimX * this.dimY * this.dimZ);
    this._activeDyeChannel = CH_PRIMARY;
    this.allowPairedComponents = Boolean(options.allowPairedComponents);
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

  setFixed(vx, vy, vz, hardwareHex) {
    this.set(vx, vy, vz, (Number(hardwareHex) & 0xffffff) >>> 0, FIXED_MAT_KEY);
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
    const fixedHex = options.fixedHex ?? null;

    if (baseChannel === CH_FIXED && fixedHex !== null) {
      this.sculptThinMembrane(pA, pB, pC, {
        thickness: 1,
        steps,
        matKey: FIXED_MAT_KEY,
        colorFn: () => (fixedHex >>> 0) & 0xffffff,
      });
      return;
    }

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

  sculptPlanarMembraneRect(x0, y0, x1, y1, z, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const iz = Math.round(z);
    const steps = Math.max(12, ax1 - ax0 + (ay1 - ay0) + 2);
    const opts =
      channel === CH_FIXED
        ? { channel: CH_FIXED, fixedHex: shadeOrHex, steps }
        : { channel, shade: shadeOrHex, steps };
    this.sculptClothMembrane({ x: ax0, y: ay0, z: iz }, { x: ax1, y: ay0, z: iz }, { x: ax0, y: ay1, z: iz }, opts);
    this.sculptClothMembrane({ x: ax1, y: ay0, z: iz }, { x: ax1, y: ay1, z: iz }, { x: ax0, y: ay1, z: iz }, opts);
  }

  sculptLateralMembraneRect(x, y0, z0, y1, z1, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const ix = Math.round(x);
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    const steps = Math.max(12, az1 - az0 + (ay1 - ay0) + 2);
    const opts =
      channel === CH_FIXED
        ? { channel: CH_FIXED, fixedHex: shadeOrHex, steps }
        : { channel, shade: shadeOrHex, steps };
    this.sculptClothMembrane({ x: ix, y: ay0, z: az0 }, { x: ix, y: ay0, z: az1 }, { x: ix, y: ay1, z: az0 }, opts);
    this.sculptClothMembrane({ x: ix, y: ay0, z: az1 }, { x: ix, y: ay1, z: az1 }, { x: ix, y: ay1, z: az0 }, opts);
  }

  sculptHorizontalMembraneRect(x0, z0, x1, z1, y, channel = CH_PRIMARY, shadeOrHex = SHADE_BASE) {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    const iy = Math.round(y);
    const steps = Math.max(12, ax1 - ax0 + (az1 - az0) + 2);
    const opts =
      channel === CH_FIXED
        ? { channel: CH_FIXED, fixedHex: shadeOrHex, steps }
        : { channel, shade: shadeOrHex, steps };
    this.sculptClothMembrane({ x: ax0, y: iy, z: az0 }, { x: ax1, y: iy, z: az0 }, { x: ax0, y: iy, z: az1 }, opts);
    this.sculptClothMembrane({ x: ax1, y: iy, z: az0 }, { x: ax1, y: iy, z: az1 }, { x: ax0, y: iy, z: az1 }, opts);
  }

  sculptFlutedCapeDrape({
    cx,
    y0 = 0,
    y1,
    topHalfW = 6,
    bottomHalfW = 11,
    zShoulder = 4,
    zMid = 3,
    hemRows = 2,
    sideTrimCols = 0,
    centerSlitHalfW = 0,
    slitTopY = -1,
    asymmetricCut = null,
    dorsalStripe = false,
  }) {
    const spanY = Math.max(6, y1 - y0);
    const ySplit = y0 + Math.round(spanY * 0.54);
    const zTop = Math.round(zShoulder);
    const zLow = Math.max(2, Math.round(zMid));

    const coreW = Math.max(3, Math.round(topHalfW * 0.62));
    const spineW = Math.max(1, Math.round(coreW * 0.36));

    const centerFlutes = [
      { x0: cx - coreW, x1: cx - spineW - 1, dz: 0, shU: SHADE_BASE, shL: SHADE_DARK },
      { x0: cx - spineW, x1: cx + spineW, dz: -1, shU: SHADE_LIGHT, shL: SHADE_BASE },
      { x0: cx + spineW + 1, x1: cx + coreW, dz: 0, shU: SHADE_BASE, shL: SHADE_DARK },
    ];

    for (const fl of centerFlutes) {
      const zU = zTop + fl.dz;
      const zL = zLow + fl.dz;
      this.sculptPlanarMembraneRect(fl.x0, ySplit, fl.x1, y1, zU, CH_PRIMARY, fl.shU);
      this.sculptPlanarMembraneRect(fl.x0, y0, fl.x1, ySplit, zL, CH_PRIMARY, fl.shL);
      if (zU !== zL) {
        this.fillBox(fl.x0, ySplit, Math.min(zU, zL), fl.x1, ySplit, Math.max(zU, zL), CH_PRIMARY, fl.shL);
      }
    }

    for (const sign of [-1, 1]) {
      const xIn = cx + sign * (coreW + 1);
      const xOutTop = Math.round(cx + sign * topHalfW);
      const xOutBot = Math.round(cx + sign * bottomHalfW);
      const zU = zTop + 1;
      const zL = zLow + 1;

      this.sculptPlanarMembraneRect(xIn, ySplit, xOutTop, y1, zU, CH_PRIMARY, SHADE_LIGHT);
      this.sculptPlanarMembraneRect(xIn, y0, xOutBot, ySplit, zL, CH_PRIMARY, SHADE_BASE);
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
        this.sculptPlanarMembraneRect(xOutBot, y0, xOutBot, ySplit, zL, CH_SECONDARY, SHADE_BASE);
      }
    }

    if (dorsalStripe) {
      this.sculptPlanarMembraneRect(cx - 1, y0 + 2, cx + 1, ySplit - 1, zLow - 1, CH_SECONDARY, SHADE_LIGHT);
      this.sculptPlanarMembraneRect(cx - 1, ySplit + 1, cx + 1, y1 - 1, zTop - 1, CH_SECONDARY, SHADE_LIGHT);
    }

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

    this.sealLateralPleatSeams(y0, y1);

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
    fixedHex = 0xc69846,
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
    bottomRz = 6,
    hemRows = 2,
    sideSlits = false,
  }) {
    const ySplit = Math.round(y0 + (y1 - y0) * 0.48);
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

    const sideLowY = sideSlits ? Math.round(y0 + (y1 - y0) * 0.68) : y0;
    for (const side of [-1, 1]) {
      const xU = side < 0 ? xTopL : xTopR;
      const xL = side < 0 ? xBotL : xBotR;
      if (sideSlits) {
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
  }

  sculptRibbonStrip(nodes, options = {}) {
    if (!Array.isArray(nodes) || nodes.length < 2) return;
    const widthAxis = options.widthAxis || 'x';
    const baseChannel = options.channel ?? CH_PRIMARY;
    const tipSecondarySegs = options.tipSecondarySegs ?? 0;
    const alternatePlaid = Boolean(options.alternatePlaid);

    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const hwA = a.halfW ?? 1.5;
      const hwB = b.halfW ?? 1.5;
      const isTip = i >= nodes.length - 1 - tipSecondarySegs;
      const ch = isTip || (alternatePlaid && i % 2 === 1) ? CH_SECONDARY : baseChannel;
      const sh = isTip ? SHADE_LIGHT : i % 2 === 0 ? SHADE_BASE : SHADE_LIGHT;

      const makePt = (n, sign, hw) =>
        widthAxis === 'z'
          ? { x: Math.round(n.x), y: Math.round(n.y), z: Math.round(n.z + sign * hw) }
          : { x: Math.round(n.x + sign * hw), y: Math.round(n.y), z: Math.round(n.z) };

      const aL = makePt(a, -1, hwA);
      const aR = makePt(a, 1, hwA);
      const bL = makePt(b, -1, hwB);
      const bR = makePt(b, 1, hwB);

      this.sculptClothMembrane(aL, aR, bL, { channel: ch, shade: sh, steps: 14 });
      this.sculptClothMembrane(aR, bR, bL, { channel: ch, shade: sh, steps: 14 });
    }
    this.sealLateralPleatSeams(0, this.dimY - 1);
    this.sealThinShell6Connected();
  }

  sculptCranialHairCap({
    cx,
    cz,
    yBase,
    yCrown,
    rx = 5.2,
    rz = 5.4,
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
    const colMain = ch === CH_SECONDARY ? this.secondaryColor(sh) : this.primaryColor(sh);
    this._activeDyeChannel = ch;
    this.sculptTaperedSpine(
      points.map((pt) => ({ ...pt, color: colMain })),
      {
        matKey: DYEABLE_MAT_KEY,
        stepsPerSeg: options.stepsPerSeg ?? 7,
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

export function buildRouteCVisualHandle(spec, gridOrCtx, maybeCtx) {
  const hasExplicitGrid = gridOrCtx instanceof RouteCVoxelGrid;
  const ctx = (hasExplicitGrid ? maybeCtx : gridOrCtx) || {};
  const primaryDyeHex = parseDyeHex(ctx && ctx.primaryDyeHex, spec.defaultPrimaryHex);
  const secondaryDyeHex = parseDyeHex(ctx && ctx.secondaryDyeHex, spec.defaultSecondaryHex);

  const grid = hasExplicitGrid
    ? gridOrCtx
    : spec.sculptFn({
        primaryHex: primaryDyeHex,
        secondaryHex: secondaryDyeHex,
        voxelSize: spec.voxelSizeMeters,
      });

  // Paired symmetric left/right ear drops, studs & horn cuffs use `ground` pruning so both
  // grounded left and right ear/horn pieces stay intact while stray floating voxels are pruned!
  grid.pruneFloatingVoxels({
    policy: grid.allowPairedComponents ? 'ground' : 'largest_component',
  });
  const channelCounts = grid.countChannels();

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const object3D = craftHandle.object3D;
  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];

  for (let i = 0; i < object3D.buffers.length; i += 1) {
    const buf = object3D.buffers[i];
    const child = object3D.children[i];
    const matKey = buf.materialKey;
    const isFixed = matKey === FIXED_MAT_KEY;
    const channelRole = isFixed ? 'fixed_trim' : 'dyeable_primary_secondary';

    let geomDisposed = false;
    const geometry = child.geometry;
    geometry.isBufferGeometry = true;
    geometry.name = `${spec.id}_geo_${matKey}`;
    geometry.primitiveKind = 'greedy_voxel_quads';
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
        roughness: isFixed ? 0.36 : 0.76,
        metalness: isFixed ? 0.82 : 0.04,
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

  const dyeableMesh = subMeshes.find((s) => s.channelRole === 'dyeable_primary_secondary') || null;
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
  object3D.sharedMaterialKeys = [...ROUTE_C_SHARED_MATERIAL_KEYS];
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
