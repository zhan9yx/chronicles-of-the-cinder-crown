/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_voltfin_sharktooth_lance.js
 * Wave P3A23 - Monster-Forged Heavy Lance (AtomicSpec v1 `item`):
 * `c11_mhg_voltfin_sharktooth_lance` - 雷鳍鲨齿骑枪
 * (Voltfin Sharktooth Spiral Lance).
 *
 * Sculpted at 9mm voxel resolution (<= 0.010m, ~1.95m heavy jousting lance resting directly on
 * its forged-steel counterweight pommel spike at Y = 0 without any welded base):
 *  - Flared deep-sea electric-shark dorsal-fin vamplate guard cone (`scale`) with
 *    three swept fin crests and glowing cyan gill vents (`emissive_rune`).
 *  - Spiral-fluted conical lance barrel studded along helical ridges with serrated pearlescent
 *    white shark teeth (`plaster`) and inlaid with cyan-blue electric-arc rune channels.
 *  - Four stacked hammered-copper capacitor induction coils (`brass`) and steel-wire
 *    wrapped sharkskin counterweight grip (`fur` & `forged_metal`).
 */

import {
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_voltfin_sharktooth_lance';
export const entryId = id;

const VS = 0.009; // 9mm heavy jousting lance craft (<= 0.010m)
const DIM_X = 48; // 0.432m grid span
const DIM_Y = 220; // 1.980m grid span
const DIM_Z = 44; // 0.396m grid span
const CX = 24;
const CZ = 22;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_FUR = 'fur';
const MAT_PLASTER = 'plaster';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.387, 1.953, 0.297]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'lance',
      'polearm',
      'mh_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function buildVoltfinSharktoothLance(g, lodLevel) {
  // Deep-sea electric shark, hammered copper, steel & cyan arc-rune palette (>= 12 colors)
  const sharkHideDark = 0x192736;
  const sharkHideMid = 0x2a4359;
  const sharkFinDeep = 0x1d4561;
  const sharkScaleMid = 0x2f6c91;
  const sharkScaleBright = 0x56a3c7;

  const toothWhite = 0xf2efe6;
  const toothRoot = 0xd1cbb8;

  const ironDark = 0x242a33;
  const steelMid = 0x5a6878;
  const steelBright = 0xc5d2de;
  const steelTip = 0xe8f2fa;

  const copperBright = 0xd97d42;
  const copperMid = 0xa85527;
  const copperDark = 0x733718;

  const arcBlue = 0x2cc8ff;
  const arcCyan = 0x7df2ff;
  const arcCore = 0xc4fbff;

  // ---------------------------------------------------------------------------
  // 1. Steel-wrapped heavy counterweight grip & pommel spike (y = 0..55)
  // ---------------------------------------------------------------------------
  // Fluted counterweight butt-spike resting flush on Y = 0 (y = 0..15)
  for (let y = 0; y <= 15; y++) {
    let r;
    if (y <= 7) r = 0.9 + (y / 7) * 3.1;
    else if (y <= 12) r = 4.2 - (y - 7) * 0.2;
    else r = 3.2;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const isCopperRing = y === 9 || y === 10;
        const col = isCopperRing ? copperBright : (Math.abs(dx) === 0 || Math.abs(dz) === 0) ? steelBright : ironDark;
        g.set(CX + dx, y, CZ + dz, col, isCopperRing ? MAT_BRASS : MAT_METAL);
      }
    }
  }

  // Heavy sharkskin grip spirally wrapped in forged steel wire (y = 16..55)
  for (let y = 16; y <= 55; y++) {
    const isCollar = y === 16 || y === 17 || y === 53 || y === 54;
    const r = isCollar ? 3.5 : 2.7;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isCollar) {
          g.set(CX + dx, y, CZ + dz, (y === 17 || y === 53) ? copperBright : copperDark, MAT_BRASS);
        } else {
          // Spiral steel-wire wrap ribs over dark abyssal sharkskin
          const ang = Math.atan2(dz, dx);
          const spiral = Math.sin(y * 1.1 + ang * 2);
          if (spiral > 0.55) {
            g.set(CX + dx, y, CZ + dz, steelBright, MAT_METAL);
          } else {
            g.set(CX + dx, y, CZ + dz, (y % 4 === 0) ? sharkHideMid : sharkHideDark, MAT_FUR);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Deep-sea electric-shark dorsal-fin vamplate guard cone (y = 53..92)
  // ---------------------------------------------------------------------------
  for (let y = 53; y <= 92; y++) {
    const t = (y - 53) / 39; // 0 at wide lower bell -> 1 at upper barrel throat
    const outerR = 12.2 - 3.8 * Math.pow(t, 0.85);
    const innerR = y <= 65 ? Math.max(3.2, outerR - 2.6) : 0;
    const ri = Math.ceil(outerR);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > outerR || (innerR > 0 && d < innerR)) continue;
        const ang = Math.atan2(dz, dx);
        const isRim = y <= 55 || y >= 90;
        const isRib = Math.abs(Math.sin(ang * 3)) < 0.14 && d >= outerR - 1.5;
        const isGillSlit =
          d >= outerR - 1.4 &&
          (y === 65 || y === 71 || y === 77) &&
          Math.abs(Math.cos(ang * 3)) > 0.65;

        if (isRim) {
          g.set(CX + dx, y, CZ + dz, y === 54 || y === 91 ? copperBright : steelMid, (y === 54 || y === 91) ? MAT_BRASS : MAT_METAL);
        } else if (isGillSlit) {
          g.set(CX + dx, y, CZ + dz, arcCyan, MAT_GLOW);
        } else if (isRib) {
          g.set(CX + dx, y, CZ + dz, steelBright, MAT_METAL);
        } else {
          const col = ((dx + dz + y) % 5 === 0) ? sharkScaleBright : sharkScaleMid;
          g.set(CX + dx, y, CZ + dz, col, MAT_SCALE);
        }
      }
    }
  }

  // Three sweeping electric-shark dorsal-fin crests flaring outward from vamplate
  // Fin 1 (+X), Fin 2 (-X), Fin 3 (+Z dorsal spine)
  const finDirs = [
    { ux: 1, uz: 0, reach: 11, y0: 56, y1: 96 },
    { ux: -1, uz: 0, reach: 11, y0: 56, y1: 96 },
    { ux: 0, uz: 1, reach: 10, y0: 58, y1: 94 },
  ];
  for (const fin of finDirs) {
    for (let y = fin.y0; y <= fin.y1; y++) {
      const t = (y - fin.y0) / (fin.y1 - fin.y0);
      // Swept shark-fin curve peaking near bottom-middle then sweeping sharply up & back
      const ext = Math.round(fin.reach * Math.sin(Math.pow(t, 0.72) * Math.PI));
      if (ext < 1) continue;
      const baseR = Math.round(11.5 - 3.4 * t);
      for (let s = 0; s <= ext; s++) {
        const distOut = baseR + s;
        const fx = CX + fin.ux * distOut;
        const fz = CZ + fin.uz * distOut;
        const isTrailingGlow = s >= ext - 1 && t > 0.18 && t < 0.88;
        const isLeadingSpine = s <= 2;
        const thick = s >= ext - 2 ? 1 : 2;
        for (let k = -thick + 1; k <= thick - 1; k++) {
          const px = fx + fin.uz * k;
          const pz = fz + fin.ux * k;
          if (isTrailingGlow) {
            g.set(px, y, pz, (y % 3 === 0) ? arcCore : arcBlue, MAT_GLOW);
          } else if (isLeadingSpine) {
            g.set(px, y, pz, steelBright, MAT_METAL);
          } else {
            g.set(px, y, pz, (s % 3 === 0) ? sharkScaleBright : sharkFinDeep, MAT_SCALE);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Spiral-fluted conical sharktooth lance barrel & copper induction coils (y=92..216)
  // ---------------------------------------------------------------------------
  const coilYs = [95, 105, 115, 125];
  for (let y = 92; y <= 216; y++) {
    const t = (y - 92) / 124; // 0 at base of lance cone -> 1 at needle tip
    const baseR = Math.max(0.85, 8.2 * Math.pow(1 - t, 0.88));
    const spiralTwist = (y - 92) * 0.105;

    // Check if inside one of the 4 stacked hammered-copper capacitor coils
    let inCoil = false;
    for (const cy of coilYs) {
      if (Math.abs(y - cy) <= 2) {
        inCoil = true;
        break;
      }
    }

    const outerScan = Math.ceil(baseR + (inCoil ? 1.8 : 0.6));
    for (let dx = -outerScan; dx <= outerScan; dx++) {
      for (let dz = -outerScan; dz <= outerScan; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 3-fold helical fluting along lance cone
        const fluteWave = Math.cos(ang * 3 - spiralTwist);
        const localR = baseR + (inCoil ? 1.2 : fluteWave * (1 - t) * 0.9);
        if (d > localR) continue;

        if (inCoil && d >= baseR - 0.6) {
          const isCoilCrest = coilYs.includes(y);
          g.set(CX + dx, y, CZ + dz, isCoilCrest ? copperBright : copperMid, MAT_BRASS);
        } else if (t > 0.88) {
          // Razor-honed forged-steel & lightning-charged lance tip
          const isArcTip = t < 0.95 && d >= localR - 1.0 && fluteWave < -0.4;
          g.set(CX + dx, y, CZ + dz, isArcTip ? arcCore : steelTip, isArcTip ? MAT_GLOW : MAT_METAL);
        } else if (fluteWave < -0.58 && d >= localR - 1.3 && y >= 94 && y <= 206) {
          // Glowing cyan-blue electric-arc rune channel recessed in the helical trough!
          g.set(CX + dx, y, CZ + dz, (y % 4 === 0) ? arcCore : arcBlue, MAT_GLOW);
        } else if (fluteWave > 0.45 && d >= localR - 1.4) {
          // Raised forged-steel helical spine rib supporting the shark teeth
          g.set(CX + dx, y, CZ + dz, steelBright, MAT_METAL);
        } else {
          // Armored abyssal-blue shark-scale lance plating
          const col = ((dx + dz + y) % 4 === 0) ? sharkScaleMid : ironDark;
          const ch = ((dx + dz + y) % 4 === 0) ? MAT_SCALE : MAT_METAL;
          g.set(CX + dx, y, CZ + dz, col, ch);
        }
      }
    }

    // Serrated pearlescent-white shark teeth mounted along the 3 helical spine ridges (y=102..202)
    if (y >= 102 && y <= 202 && (y - 102) % 7 === 0) {
      const toothLen = Math.max(1.8, 4.2 * (1 - t * 0.68));
      for (let k = 0; k < 3; k++) {
        const ridgeAng = (spiralTwist + k * ((Math.PI * 2) / 3)) / 3;
        const ux = Math.cos(ridgeAng);
        const uz = Math.sin(ridgeAng);
        const steps = Math.ceil(toothLen);
        for (let s = 0; s <= steps; s++) {
          const tx = Math.round(CX + ux * (baseR + s * 0.95));
          const tz = Math.round(CZ + uz * (baseR + s * 0.95));
          // Slight upward-swept triangular sharktooth fang
          const ty = y + Math.round(s * 0.65);
          const col = s <= 1 ? toothRoot : toothWhite;
          g.set(tx, ty, tz, col, MAT_PLASTER);
          if (lodLevel === 0 && s <= 1) {
            g.set(tx, ty - 1, tz, toothRoot, MAT_PLASTER);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const baseGrid = grid(DIM_X, DIM_Y, DIM_Z, VS);
  baseGrid.materialKeys = ['scale'];
  baseGrid._matIndexByKey = new Map([['scale', 1]]);
  const g = _w7CraftPaint(baseGrid, 'scale');
  buildVoltfinSharktoothLance(g, lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
