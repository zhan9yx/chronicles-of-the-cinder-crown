/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_captain_whalebone_dirk.js
 * Phase 4 Wave P4A28 - c9_wpn_captain_whalebone_dirk (船长骨短剑).
 *
 * Portable signature provenance naval officer's boarding dirk sculpted at 1/160m lattice
 * (width 0.21m, full length 0.65m, depth 0.09m, grounded directly on its fluted brass
 * capstan pommel at y = 0 with no base or display pedestal):
 * - Double-edged forged naval steel blade (metallic_forged) featuring twin parallel
 *   recessed fullers, gilt ricasso wave-etching, and a needle-sharp diamond point.
 * - S-curved anchor-fluke brass crossguard with salt-spray verdigris accents and a
 *   central scallop-shell langet set with a glowing sea-aquamarine jewel (emissive_rune).
 * - Spiral-fluted carved whalebone scrimshaw grip inlaid with twisted brass wire,
 *   officer's navy-enamel ferrules, and a fluted brass capstan pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_wpn_captain_whalebone_dirk';

const VS = 1 / 160;
const W = 38;
const H = 106;
const D = 18;
const CX = 19;
const CZ = 9;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'dagger', 'dirk', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2188, 0.65, 0.0563]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2188, 0.65, 0.0563]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'provenance_naval_dirk',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  steelFuller: 0x3d4857,
  steelCore: 0x6b7c91,
  steelMid: 0x9cb0c4,
  steelBevel: 0xcad8e6,
  steelEdge: 0xf2f7fc,
  brassDeep: 0x6e4e15,
  brassDark: 0x9c7221,
  brassMid: 0xd9a83b,
  brassBright: 0xf7d872,
  boneSeam: 0x7a6f5d,
  boneCarve: 0xb8ab93,
  boneMid: 0xded4be,
  boneLight: 0xf5efe0,
  navyEnamel: 0x1b345c,
  verdigris: 0x3e8577,
  aquaDeep: 0x0e7490,
  aquaBright: 0x22d3ee,
  aquaCore: 0xcffafe,
});

function sculptCapstanPommelAndWhaleboneGrip(g) {
  // 1. Fluted nautical brass capstan pommel with aquamarine inlays grounded flat at y = 0..10
  for (let y = 0; y <= 10; y++) {
    const r = y <= 1 ? 3 : (y <= 6 ? 4 : (y <= 8 ? 3 : 2));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.hypot(dx, dz) > r + 0.35) continue;
        const isOuter = Math.hypot(dx, dz) >= r - 0.7;
        if (y >= 3 && y <= 5 && Math.abs(dx) <= 1 && Math.abs(dz) >= r - 1) {
          const jCol = (y === 4 && dx === 0) ? PAL.aquaCore : PAL.aquaBright;
          g.set(CX + dx, y, CZ + dz, jCol, 'emissive_rune');
        } else if (y === 7 && isOuter) {
          g.set(CX + dx, y, CZ + dz, PAL.navyEnamel, 'glaze');
        } else {
          const isFlute = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && isOuter;
          const col = y === 0 || isFlute ? PAL.brassBright : (isOuter ? PAL.brassMid : PAL.brassDeep);
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // 2. Carved spiral whalebone scrimshaw grip with twisted brass wire (y = 11..34)
  for (let y = 11; y <= 34; y++) {
    const t = (y - 11) / 23;
    const isFerrule = y <= 13 || y >= 32;
    const rx = isFerrule ? 3.5 : (2.7 + 0.75 * Math.sin(t * Math.PI));
    const rz = isFerrule ? 3.0 : (2.3 + 0.55 * Math.sin(t * Math.PI));
    const xiMax = Math.ceil(rx);
    const ziMax = Math.ceil(rz);

    for (let dx = -xiMax; dx <= xiMax; dx++) {
      for (let dz = -ziMax; dz <= ziMax; dz++) {
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.02) continue;
        const isOuter = ell >= 0.72;

        if (isFerrule) {
          if ((y === 12 || y === 33) && isOuter) {
            g.set(CX + dx, y, CZ + dz, PAL.navyEnamel, 'glaze');
          } else {
            const col = (y === 11 || y === 34) ? PAL.brassBright : PAL.brassDark;
            g.set(CX + dx, y, CZ + dz, col, 'brass');
          }
          continue;
        }

        // Diagonal sailor-rope spiral fluting + inlaid twisted brass wire
        const ang = Math.atan2(dz, dx);
        const spiral = Math.sin(ang * 3 + y * 0.52);
        if (isOuter && spiral < -0.78) {
          g.set(CX + dx, y, CZ + dz, PAL.brassBright, 'brass');
        } else if (isOuter && spiral < -0.45) {
          g.set(CX + dx, y, CZ + dz, PAL.boneSeam, 'plaster');
        } else if (isOuter && spiral > 0.55) {
          g.set(CX + dx, y, CZ + dz, PAL.boneLight, 'plaster');
        } else {
          g.set(CX + dx, y, CZ + dz, spiral > 0 ? PAL.boneMid : PAL.boneCarve, 'plaster');
        }
      }
    }
  }
}

function sculptAnchorCrossguardAndShellLanget(g) {
  // 1. S-curved anchor-fluke naval brass crossguard (y = 33..42, spanning x = 2..36)
  for (let dx = -17; dx <= 17; dx++) {
    const ax = Math.abs(dx);
    const sign = dx < 0 ? -1 : 1;
    // Graceful S-curve: left quillon curves slightly down toward pommel, right quillon curves up toward blade
    const curveY = 37.5 + sign * Math.pow(ax / 17, 1.55) * 4.2;
    const halfY = ax <= 5 ? 2.4 : (ax >= 14 ? 2.2 : 1.5);
    const halfZ = ax <= 5 ? 3 : (ax <= 12 ? 2 : 1);

    for (let y = Math.floor(curveY - halfY); y <= Math.ceil(curveY + halfY); y++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        if (az === halfZ && Math.abs(y - curveY) > halfY - 0.5) continue;

        const isFlukeTip = ax >= 14;
        const isVerdigris = (ax === 7 || ax === 11) && az === halfZ && Math.abs(y - curveY) < 0.6;
        if (isVerdigris) {
          g.set(CX + dx, y, CZ + dz, PAL.verdigris, 'glaze');
        } else if (isFlukeTip) {
          const col = ax >= 16 ? PAL.brassBright : PAL.brassMid;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        } else {
          const isRim = az === halfZ || Math.abs(y - curveY) >= halfY - 0.6;
          const col = isRim ? PAL.brassBright : (az === 0 ? PAL.brassDeep : PAL.brassDark);
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // 2. Sculpted brass scallop-shell langet with aquamarine center jewel (y = 35..44)
  for (let y = 35; y <= 44; y++) {
    const dy = y - 39.5;
    const spanX = Math.max(1, Math.round(5.2 * (1 - Math.abs(dy) / 5.5)));
    for (let dx = -spanX; dx <= spanX; dx++) {
      for (const side of [-1, 1]) {
        const z = CZ + side * 4;
        const dGem = Math.hypot(dx, dy);
        if (dGem <= 1.8) {
          const gCol = dGem <= 0.8 ? PAL.aquaCore : (dGem <= 1.3 ? PAL.aquaBright : PAL.aquaDeep);
          g.set(CX + dx, y, z, gCol, 'emissive_rune');
        } else {
          const isRib = Math.abs(dx) % 2 === 0;
          g.set(CX + dx, y, z, isRib ? PAL.brassBright : PAL.brassDark, 'brass');
        }
      }
    }
  }
}

function sculptDoubleFulleredNavalBlade(g) {
  // Broad diamond-section naval boarding dirk blade (y = 40..103)
  for (let y = 40; y <= 103; y++) {
    const t = (y - 40) / 63; // 0 at guard -> 1 at needle tip
    const halfW = t < 0.65
      ? 6.2 - 1.4 * Math.pow(t / 0.65, 1.15)
      : 4.8 * Math.pow(1 - (t - 0.65) / 0.35, 1.18);
    const wi = Math.max(0, Math.round(halfW));

    for (let dx = -wi; dx <= wi; dx++) {
      const ax = Math.abs(dx);
      const frac = wi > 0 ? ax / wi : 0;

      // Diamond cross-section thickness in Z, recessed cleanly along the twin fullers
      let halfZ;
      if (frac > 0.82) halfZ = 0;
      else if (frac > 0.55) halfZ = 1;
      else if (frac > 0.22) halfZ = 2;
      else halfZ = t < 0.78 ? 3 : 2;

      const isTwinFuller = (ax === 2 || ax === 3) && y >= 46 && y <= 84 && wi >= 4;
      if (isTwinFuller && halfZ >= 2) {
        halfZ = 1;
      }

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        const x = CX + dx;
        const z = CZ + dz;

        if (frac > 0.82 || ax === wi) {
          g.set(x, y, z, PAL.steelEdge, 'forged_metal');
        } else if (isTwinFuller && az === halfZ) {
          g.set(x, y, z, PAL.steelFuller, 'forged_metal');
        } else if (y >= 42 && y <= 55 && ax <= 2 && az === halfZ && ((y + ax) % 3 === 0)) {
          // Gilt naval wave-etching on the ricasso
          g.set(x, y, z, PAL.brassBright, 'brass');
        } else if (ax === 0 && az === halfZ) {
          // Raised central spine ridge catching mirror light
          g.set(x, y, z, PAL.steelEdge, 'forged_metal');
        } else if (frac > 0.55) {
          g.set(x, y, z, PAL.steelBevel, 'forged_metal');
        } else {
          const col = az === halfZ ? PAL.steelMid : PAL.steelCore;
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = _w7CraftPaint(grid(W, H, D, VS));

  sculptCapstanPommelAndWhaleboneGrip(g);
  sculptAnchorCrossguardAndShellLanget(g);
  sculptDoubleFulleredNavalBlade(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'metal') {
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

export const entryId = 'c9_wpn_captain_whalebone_dirk';
