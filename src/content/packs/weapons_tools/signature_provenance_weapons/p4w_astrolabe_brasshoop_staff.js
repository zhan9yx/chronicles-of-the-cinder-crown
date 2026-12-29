/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_astrolabe_brasshoop_staff.js
 * Phase 4 Wave P4A27 - c9_wpn_astrolabe_brasshoop_staff (星象铜环杖).
 *
 * Portable signature provenance celestial astrolabe staff sculpted at 1/64m lattice
 * (width 0.42m, full length 1.72m, depth 0.42m, grounded directly on its octagonal
 * antique-brass butt finial at y = 0 with no base or display pedestal):
 * - Three intersecting calibrated brass armillary rings (outer XY meridian hoop, inner
 *   YZ meridian hoop, and 23.5-degree tilted ecliptic zodiac band, metallic_forged)
 *   dotted with glowing zodiac star-glyph pips (emissive_rune) and crowned by a celestial
 *   star-pointer finial.
 * - Royal lapis-lazuli star-chart celestial sphere anchored solidly by a continuous
 *   veinsilver polar axis rod and horizontal gimbal pins.
 * - Ebony long shaft inlaid with veinsilver constellation dots, royal-plum velvet spiral
 *   grip, brass collar rings, and an octagonal compass-rose butt finial.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_wpn_astrolabe_brasshoop_staff';

const VS = 1 / 64;
const W = 34;
const H = 112;
const D = 34;
const CX = 17;
const CZ = 17;
const CY_CORE = 89;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'arcane_staff', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 1.72, 0.42]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 1.72, 0.42]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'provenance_astrolabe_staff',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  brassDeep: 0x5e4214,
  brassDark: 0x8c6522,
  brassMid: 0xc99c38,
  brassBright: 0xf2cf66,
  silverMid: 0x9bb0c9,
  silverBright: 0xd8e4f2,
  lapisDeep: 0x16245e,
  lapisMid: 0x223d9c,
  lapisBright: 0x3b68d4,
  starGold: 0xffd84d,
  starCyan: 0x67e8f9,
  starWhite: 0xfefce8,
  ebonyDeep: 0x1c1614,
  ebonyMid: 0x302722,
  ebonyWarm: 0x4a3b32,
  velvetDeep: 0x211830,
  velvetMid: 0x3d2e57,
  velvetStitch: 0x6a528f,
});

function setPlot(g, x, y, z, col, mat) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi >= 0 && xi < W && yi >= 0 && yi < H && zi >= 0 && zi < D) {
    g.set(xi, yi, zi, col, mat);
  }
}

function sculptButtFinialAndEbonyShaft(g) {
  // 1. Octagonal antique-brass compass-rose butt finial grounded flat at y = 0..8
  for (let y = 0; y <= 8; y++) {
    const r = y === 0 ? 2 : (y <= 5 ? 3 : 2);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && isOuter && (Math.abs(dx) === 0 || Math.abs(dz) === 0)) {
          g.set(CX + dx, y, CZ + dz, PAL.silverBright, 'forged_metal');
        } else {
          const col = (y === 0 || y === 6 || isOuter) ? PAL.brassMid : PAL.brassDeep;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // 2. Ebony long shaft inlaid with veinsilver constellation points + plum-velvet grip (y = 9..71)
  for (let y = 9; y <= 71; y++) {
    const isGrip = y >= 32 && y <= 50;
    const isRing = y === 9 || y === 31 || y === 51 || y === 68 || y === 69;
    const r = isRing ? 3 : 2;

    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;

        if (isRing) {
          const isStud = isOuter && (dx === 0 || dz === 0);
          g.set(CX + dx, y, CZ + dz, isStud ? PAL.brassBright : PAL.brassDark, 'brass');
        } else if (isGrip) {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.velvetStitch : (spiral === 2 ? PAL.velvetMid : PAL.velvetDeep);
          g.set(CX + dx, y, CZ + dz, col, 'fabric');
        } else {
          // Veinsilver star-dots & occasional glowing gold star-pin inlaid along ebony shaft
          const starHash = (y * 7 + dx * 13 + dz * 17) & 31;
          if (isOuter && starHash === 3) {
            g.set(CX + dx, y, CZ + dz, PAL.silverBright, 'forged_metal');
          } else if (isOuter && starHash === 19 && (y % 6 === 0)) {
            g.set(CX + dx, y, CZ + dz, PAL.starGold, 'emissive_rune');
          } else {
            const col = isOuter ? ((dx === 0 || dz === 0) ? PAL.ebonyWarm : PAL.ebonyMid) : PAL.ebonyDeep;
            g.set(CX + dx, y, CZ + dz, col, 'timber');
          }
        }
      }
    }
  }

  // 3. Flared brass gimbal cradle calyx supporting the astrolabe sphere (y = 70..77)
  for (let y = 70; y <= 77; y++) {
    const t = (y - 70) / 7;
    const rOuter = 2.8 + 4.2 * Math.pow(t, 0.9);
    const ri = Math.ceil(rOuter);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOuter) continue;
        if (y >= 75 && dist < rOuter - 2.0 && dist > 1.8) continue;
        const isRim = dist >= rOuter - 1.1;
        const isCardinal = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        if (y === 74 && isRim && isCardinal) {
          g.set(CX + dx, y, CZ + dz, PAL.lapisBright, 'glaze');
        } else {
          const col = isRim ? PAL.brassBright : (isCardinal ? PAL.brassMid : PAL.brassDark);
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }
}

function sculptArmillaryRingsAndFinial(g) {
  // 1. Continuous veinsilver polar axis rod linking shaft cradle -> lapis core -> north crown (y = 75..104)
  for (let y = 75; y <= 104; y++) {
    g.set(CX, y, CZ, PAL.silverBright, 'forged_metal');
    if (y <= 78 || y >= 100) {
      g.set(CX - 1, y, CZ, PAL.silverMid, 'forged_metal');
      g.set(CX + 1, y, CZ, PAL.silverMid, 'forged_metal');
      g.set(CX, y, CZ - 1, PAL.silverMid, 'forged_metal');
      g.set(CX, y, CZ + 1, PAL.silverMid, 'forged_metal');
    }
  }

  // Horizontal equatorial veinsilver gimbal pins locking inner/outer rings to the lapis core
  for (let d = -12; d <= 12; d++) {
    g.set(CX + d, CY_CORE, CZ, Math.abs(d) % 3 === 0 ? PAL.brassBright : PAL.silverMid, Math.abs(d) % 3 === 0 ? 'brass' : 'forged_metal');
    if (Math.abs(d) <= 10) {
      g.set(CX, CY_CORE, CZ + d, Math.abs(d) % 3 === 0 ? PAL.brassBright : PAL.silverMid, Math.abs(d) % 3 === 0 ? 'brass' : 'forged_metal');
    }
  }

  // 2. Outer calibrated meridian brass hoop (XY plane, r = 12.2, centered at CY_CORE = 89)
  const stepsOuter = 160;
  for (let i = 0; i < stepsOuter; i++) {
    const a = (i / stepsOuter) * Math.PI * 2;
    const isTick = i % 10 === 0;
    const isCardinal = i % 40 === 0;
    for (let dr = -0.8; dr <= 0.8; dr += 0.45) {
      const r = 12.2 + dr;
      const x = CX + Math.cos(a) * r;
      const y = CY_CORE + Math.sin(a) * r;
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dz) === 1 && Math.abs(dr) > 0.45) continue;
        let col = PAL.brassMid;
        let mat = 'brass';
        if (isCardinal && dz === 0) {
          col = PAL.starCyan;
          mat = 'emissive_rune';
        } else if (isTick && Math.abs(dz) === 1) {
          col = PAL.silverBright;
          mat = 'forged_metal';
        } else if (dr > 0.3) {
          col = PAL.brassBright;
        } else if (dr < -0.3) {
          col = PAL.brassDark;
        }
        setPlot(g, x, y, CZ + dz, col, mat);
      }
    }
  }

  // 3. Inner orthogonal meridian brass hoop (YZ plane, r = 10.0, centered at CY_CORE = 89)
  const stepsInner = 140;
  for (let i = 0; i < stepsInner; i++) {
    const a = (i / stepsInner) * Math.PI * 2;
    const isTick = i % 14 === 0;
    for (let dr = -0.7; dr <= 0.7; dr += 0.45) {
      const r = 10.0 + dr;
      const z = CZ + Math.cos(a) * r;
      const y = CY_CORE + Math.sin(a) * r;
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dr) > 0.4) continue;
        const isSilverTick = isTick && dx === 0;
        const col = isSilverTick ? PAL.silverBright : (dr > 0.2 ? PAL.brassBright : PAL.brassDark);
        setPlot(g, CX + dx, y, z, col, isSilverTick ? 'forged_metal' : 'brass');
      }
    }
  }

  // 4. Tilted 23.5-degree ecliptic zodiac band (r = 8.4, tilted around X axis)
  const tilt = (23.5 * Math.PI) / 180;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const stepsEcl = 144;
  for (let i = 0; i < stepsEcl; i++) {
    const a = (i / stepsEcl) * Math.PI * 2;
    const isZodiacStar = i % 12 === 0;
    for (let band = -1.1; band <= 1.1; band += 0.5) {
      const lx = Math.cos(a) * 8.4;
      const lz = Math.sin(a) * 8.4;
      const ly = band;
      // Rotate around X by tilt angle
      const rx = lx;
      const ry = ly * cosT - lz * sinT;
      const rz = ly * sinT + lz * cosT;

      for (let dr = -0.4; dr <= 0.4; dr += 0.4) {
        const px = CX + rx * (1 + dr / 8.4);
        const py = CY_CORE + ry;
        const pz = CZ + rz * (1 + dr / 8.4);
        if (isZodiacStar && Math.abs(band) < 0.4 && dr >= 0) {
          const sCol = (i % 24 === 0) ? PAL.starGold : PAL.starCyan;
          setPlot(g, px, py, pz, sCol, 'emissive_rune');
        } else {
          const col = Math.abs(band) > 0.7 ? PAL.brassDark : PAL.brassBright;
          setPlot(g, px, py, pz, col, 'brass');
        }
      }
    }
  }

  // 5. North-pole celestial star-pointer finial crowning the outer meridian hoop (y = 101..109)
  for (let y = 101; y <= 109; y++) {
    const k = y - 101;
    const r = k <= 2 ? 2 : (k <= 5 ? 1 : 0);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && r >= 2) continue;
        if (y === 104 && dx === 0 && dz === 0) {
          g.set(CX, y, CZ, PAL.starWhite, 'emissive_rune');
        } else if (y >= 107) {
          g.set(CX + dx, y, CZ + dz, PAL.starGold, 'emissive_rune');
        } else {
          const isSilver = dx === 0 && dz === 0;
          const col = isSilver ? PAL.silverBright : PAL.brassBright;
          g.set(CX + dx, y, CZ + dz, col, isSilver ? 'forged_metal' : 'brass');
        }
      }
    }
  }
  // Four-point compass star cross-arms on the crown finial at y = 104
  for (const s of [-2, -1, 1, 2]) {
    g.set(CX + s, 104, CZ, Math.abs(s) === 2 ? PAL.starGold : PAL.brassBright, Math.abs(s) === 2 ? 'emissive_rune' : 'brass');
    g.set(CX, 104, CZ + s, Math.abs(s) === 2 ? PAL.starGold : PAL.brassBright, Math.abs(s) === 2 ? 'emissive_rune' : 'brass');
  }
}

function sculptLapisStarCore(g) {
  // Royal lapis-lazuli celestial sphere core (r = 4.3, centered at (CX, CY_CORE, CZ))
  const rCore = 4.3;
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const dist = Math.hypot(dx, dy, dz);
        if (dist > rCore) continue;

        const isEquator = dy === 0 && dist >= rCore - 1.0;
        const starPattern = ((dx * 5 + dy * 11 + dz * 7) & 15);
        const isSurface = dist >= rCore - 1.1;

        if (isEquator) {
          g.set(CX + dx, CY_CORE + dy, CZ + dz, PAL.silverBright, 'forged_metal');
        } else if (isSurface && (starPattern === 2 || starPattern === 10)) {
          const sCol = starPattern === 2 ? PAL.starGold : PAL.starCyan;
          g.set(CX + dx, CY_CORE + dy, CZ + dz, sCol, 'emissive_rune');
        } else {
          const col = dy > 1 ? PAL.lapisBright : (dy < -1 ? PAL.lapisDeep : PAL.lapisMid);
          g.set(CX + dx, CY_CORE + dy, CZ + dz, col, 'glaze');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = grid(W, H, D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  _w7CraftPaint(g, 'timber');

  sculptButtFinialAndEbonyShaft(g);
  sculptArmillaryRingsAndFinial(g);
  sculptLapisStarCore(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'timber') {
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

export const entryId = 'c9_wpn_astrolabe_brasshoop_staff';
