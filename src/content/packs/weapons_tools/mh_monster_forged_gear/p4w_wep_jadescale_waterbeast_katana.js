/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_jadescale_waterbeast_katana.js
 * Phase 4 Wave P4A16 - c6_mhg_wep_jadescale_waterbeast_katana (翠鳞水兽太刀).
 *
 * Portable two-handed monster-forged katana (tachi) sculpted at 1/96m lattice
 * (full length 1.45m, width 0.17m, depth 0.25m, grounded directly on its carved jade
 * fishtail pommel at y = 0 with no base or display pedestal):
 * - Gracefully curved tachi blade combining an overlapping 3D emerald-jade waterbeast
 *   scale spine and swept dorsal fin-crests with forged silver-blue quenched steel,
 *   undulating pale-ice hamon wave line, and recessed pale-cyan aquatic ripple fuller.
 * - Sculpted wave-and-fin gilded bronze tsuba handguard with verdigris wave recesses
 *   and inlaid jade droplets, paired with a fluted bronze habaki collar and seppa washers.
 * - Curved two-handed tsuka hilt with pale ray-skin (samegawa) showing through raised
 *   indigo-teal diamond cord wrapping (tsuka-ito), bronze menuki ornaments, fuchi collar,
 *   and a flared bifurcated celadon-jade fishtail kashira pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_wep_jadescale_waterbeast_katana';

const VS = 1 / 96;
const W = 28;
const H = 142;
const D = 32;
const CX = 14;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'katana', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.17, 1.45, 0.25]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.17, 1.45, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monster_katana',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  steelDark: 0x3b4d5c,
  steelMid: 0x627c90,
  steelLight: 0x93b2c7,
  steelHamon: 0xc2dce8,
  steelEdge: 0xe3f2f7,
  fullerCyan: 0x58b8c4,
  fullerMist: 0x8ee0e6,
  jadeDeep: 0x164a3e,
  jadeDark: 0x226e5a,
  jadeMid: 0x359e7d,
  jadeBright: 0x6fd9b2,
  bronzeDark: 0x5c4625,
  bronzeGold: 0xa8833e,
  bronzeVerd: 0x3d7d6e,
  samegawa: 0xd4d0be,
  cordDeep: 0x1b3440,
  cordMid: 0x2b5463,
  cordTrim: 0x8a6d3b,
});

/**
 * Graceful katana/tachi sori curve along height y in [0..138].
 * Cutting edge faces +Z; armored jade-scale spine faces -Z.
 */
function katanaCurveZ(y) {
  if (y < 43) {
    const k = (43 - y) / 43;
    return 18.0 - 3.2 * k * k;
  }
  const t = (y - 43) / 95; // 0 at tsuba -> 1 at kissaki tip
  return 18.0 - 9.4 * Math.pow(t, 1.85);
}

function sculptJadeFishtailPommel(g) {
  // Flared bifurcated waterbeast fishtail kashira grounded flat at y = 0..10
  for (let y = 0; y <= 10; y++) {
    const zc = Math.round(katanaCurveZ(y));
    const flare = y <= 7 ? (7 - y) : 0;
    const zHalf = 2 + Math.floor(flare * 0.85);
    const xHalf = y <= 2 ? 3 : 2;

    for (let dz = -zHalf; dz <= zHalf; dz++) {
      // Forked fishtail cleft at bottom center (y = 0..2)
      if (y <= 2 && Math.abs(dz) <= (y === 0 ? 1 : 0)) continue;
      for (let dx = -xHalf; dx <= xHalf; dx++) {
        if (Math.abs(dx) === xHalf && Math.abs(dz) >= zHalf - 1) continue;
        if (y >= 8) {
          const col = y === 10 ? PAL.bronzeGold : PAL.bronzeDark;
          g.set(CX + dx, y, zc + dz, col, 'brass');
        } else {
          const isRib = Math.abs(dz) === Math.floor(zHalf * 0.6);
          const isOuter = Math.abs(dz) >= zHalf - 1 || y <= 1;
          const col = isOuter ? PAL.jadeBright : (isRib ? PAL.jadeMid : (Math.abs(dx) === 0 ? PAL.jadeDark : PAL.jadeDeep));
          g.set(CX + dx, y, zc + dz, col, 'scale');
        }
      }
    }
  }
}

function sculptTsukaHandle(g) {
  // Two-handed diamond-wrapped tsuka hilt (y = 11..41)
  for (let y = 11; y <= 41; y++) {
    const zc = Math.round(katanaCurveZ(y));

    if (y >= 39) {
      // Sculpted bronze fuchi collar + seppa washer beneath the tsuba
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 4; dz++) {
          if (Math.abs(dx) === 3 && (dz <= -2 || dz >= 3)) continue;
          const col = (y === 39 || y === 41) ? PAL.bronzeGold : PAL.bronzeDark;
          g.set(CX + dx, y, zc + dz, col, 'brass');
        }
      }
      continue;
    }

    const phase = (y - 11) % 6;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 3) continue;
        const isSideFace = Math.abs(dx) === 2;
        const winSpan = phase === 2 || phase === 3 ? 1 : (phase === 1 || phase === 4 ? 0 : -1);
        const isDiamondWindow = isSideFace && winSpan >= 0 && Math.abs(dz) <= winSpan;

        if (isDiamondWindow) {
          g.set(CX + dx, y, zc + dz, PAL.samegawa, 'plaster');
        } else if (Math.abs(dz) === 3) {
          const col = phase === 0 ? PAL.cordTrim : (phase === 3 ? PAL.cordMid : PAL.cordDeep);
          g.set(CX + dx, y, zc + dz, col, phase === 0 ? 'brass' : 'silk');
        } else {
          const col = ((y + dz) % 3 === 0) ? PAL.cordMid : PAL.cordDeep;
          g.set(CX + dx, y, zc + dz, col, 'silk');
        }
      }
    }

    // Raised relief cord X-crossings along sides for crisp diamond silhouette
    if (phase === 0 || phase === 5) {
      g.set(CX - 3, y, zc, PAL.cordMid, 'silk');
      g.set(CX + 3, y, zc, PAL.cordMid, 'silk');
    }

    // Gilded bronze fish-scale menuki ornaments on opposite flanks
    if (y >= 19 && y <= 23) {
      g.set(CX + 3, y, zc, PAL.bronzeGold, 'brass');
      if (y === 21) g.set(CX + 3, y, zc + 1, PAL.jadeBright, 'scale');
    }
    if (y >= 28 && y <= 32) {
      g.set(CX - 3, y, zc, PAL.bronzeGold, 'brass');
      if (y === 30) g.set(CX - 3, y, zc - 1, PAL.jadeBright, 'scale');
    }
  }
}

function sculptFinTsubaAndHabaki(g) {
  const zTsuba = Math.round(katanaCurveZ(43));

  // Aquatic wave-and-fin carved bronze tsuba (y = 42..46)
  for (let y = 42; y <= 46; y++) {
    const isCore = y >= 43 && y <= 45;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 9; dz++) {
        const rx = dx / 7.8;
        const rz = (dz - 0.5) / 8.5;
        const r2 = rx * rx + rz * rz;
        const angle = Math.atan2(dz, dx);
        const finWave = 0.16 * Math.sin(angle * 4) + 0.08 * Math.cos(angle * 8);
        if (r2 > 1.0 + finWave) continue;
        if (!isCore && r2 > 0.68) continue;

        const isRim = r2 > 0.78;
        const isWaveRecess = !isRim && r2 > 0.34 && Math.abs(dx) >= 2 && Math.abs(dz) >= 2 && (y === 42 || y === 46 || ((dx + dz) & 1) === 0);
        if (isWaveRecess && (y === 42 || y === 46)) {
          g.set(CX + dx, y, zTsuba + dz, PAL.bronzeVerd, 'brass');
        } else if (isRim && (Math.abs(dx) >= 7 || Math.abs(dz) >= 8)) {
          g.set(CX + dx, y, zTsuba + dz, PAL.jadeBright, 'scale');
        } else if (isRim && ((Math.abs(dx) + Math.abs(dz)) % 3 === 0)) {
          g.set(CX + dx, y, zTsuba + dz, PAL.jadeMid, 'scale');
        } else {
          const col = isRim || r2 < 0.24 ? PAL.bronzeGold : PAL.bronzeDark;
          g.set(CX + dx, y, zTsuba + dz, col, 'brass');
        }
      }
    }
  }

  // Fluted burnished bronze habaki blade collar (y = 47..52)
  for (let y = 47; y <= 52; y++) {
    const zc = Math.round(katanaCurveZ(y));
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -3; dz <= 4; dz++) {
        if (Math.abs(dx) === 2 && (dz <= -2 || dz >= 3)) continue;
        if (y === 52 && Math.abs(dx) === 2) continue;
        const col = (y === 47 || y === 52 || (dz % 2 === 0)) ? PAL.bronzeGold : PAL.bronzeDark;
        g.set(CX + dx, y, zc + dz, col, 'brass');
      }
    }
  }
}

function sculptCurvedBladeAndJadeSpine(g) {
  for (let y = 53; y <= 138; y++) {
    const zc = Math.round(katanaCurveZ(y));
    const isKissaki = y >= 124;
    const tipFrac = isKissaki ? (y - 124) / 14 : 0;

    const zBack = isKissaki ? Math.round(-3 * (1 - tipFrac * 0.78)) : -3;
    const zFront = isKissaki ? Math.round(5 * (1 - tipFrac * 0.85)) : 5;

    const hamonWave = Math.sin(y * 0.36) > 0.1 ? 2 : 3;

    for (let dz = zBack; dz <= zFront; dz++) {
      let halfX = 1;
      if (dz === zFront) halfX = 0;
      else if (dz <= zBack + 1 && !isKissaki) halfX = (y % 6 <= 2) ? 2 : 1;

      for (let dx = -halfX; dx <= halfX; dx++) {
        const x = CX + dx;
        const z = zc + dz;

        if (dz <= zBack + 1 && !isKissaki) {
          const scaleBand = y % 6;
          let col = PAL.jadeMid;
          if (Math.abs(dx) === 2) {
            col = scaleBand === 0 ? PAL.jadeBright : PAL.jadeDark;
          } else if (dz === zBack) {
            col = scaleBand === 0 ? PAL.jadeBright : (scaleBand <= 3 ? PAL.jadeMid : PAL.jadeDark);
          } else {
            col = scaleBand === 0 ? PAL.jadeDeep : PAL.jadeDark;
          }
          g.set(x, y, z, col, 'scale');
        } else if (dz === zBack + 2 && !isKissaki && y <= 121 && Math.abs(dx) === 1) {
          const col = (y % 7 === 0 || y % 7 === 1) ? PAL.fullerMist : PAL.fullerCyan;
          g.set(x, y, z, col, 'glass');
        } else if (dz === zFront) {
          g.set(x, y, z, PAL.steelEdge, 'forged_metal');
        } else if (dz >= hamonWave) {
          g.set(x, y, z, PAL.steelHamon, 'forged_metal');
        } else {
          const col = Math.abs(dx) === 0 ? PAL.steelDark : (dz === zBack + 2 ? PAL.steelMid : PAL.steelLight);
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }

    // Swept dorsal water-fin scale spurs jutting back (-Z) along lower-to-mid spine
    if (y >= 55 && y <= 114) {
      const finCycle = (y - 55) % 12;
      if (finCycle <= 5) {
        const spurLen = finCycle <= 2 ? finCycle + 1 : 6 - finCycle;
        for (let s = 1; s <= spurLen; s++) {
          const z = zc + zBack - s;
          const col = s === spurLen ? PAL.jadeBright : (s === 1 ? PAL.jadeDark : PAL.jadeMid);
          g.set(CX, y, z, col, 'scale');
          if (s <= 2 && finCycle >= 1 && finCycle <= 4) {
            g.set(CX - 1, y, z, PAL.jadeDeep, 'scale');
            g.set(CX + 1, y, z, PAL.jadeDeep, 'scale');
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = _w7CraftPaint(grid(W, H, D, VS), 'forged_metal');

  sculptJadeFishtailPommel(g);
  sculptTsukaHandle(g);
  sculptFinTsubaAndHabaki(g);
  sculptCurvedBladeAndJadeSpine(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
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

export const entryId = 'c6_mhg_wep_jadescale_waterbeast_katana';
