/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_carved_wood_frame_harp.js
 * Phase 4 Wave P4A23 - c8_art_carved_wood_frame_harp (雕花木竖琴).
 *
 * Portable artisan bardic frame harp sculpted at 1/80m lattice
 * (width 0.58m, height 0.93m, depth 0.21m, resting directly on its integral curved
 * maple frame foot at y = 0 with no separate display stand or pedestal):
 * - Angled tapered honey-maple and pale Sitka-spruce soundbox with central mahogany
 *   string-rib, brass eyelets, inlaid pearl-ivory & emerald-leaf rosettes, and acoustic
 *   soundholes.
 * - Gently bowed fluted forepillar crowned with a gilded-acanthus scroll capital and
 *   concord emerald-bough medallion.
 * - Classical S-curved harmonic neck fitted with a brass tuning-pin cheek plate and
 *   16 sculpted brass tuning pegs anchoring 16 taut color-coded gut & copper-wound strings
 *   (crimson C-strings, sapphire F-strings, natural gut, and copper bass strings).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_carved_wood_frame_harp';

const VS = 1 / 80;
const W = 54;
const H = 76;
const D = 26;
const CZ = 13;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'harp', 'music', 'artisan_craft', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 0.93, 0.21]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 0.93, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'artisan_frame_harp',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  mapleDeep: 0x593118,
  mapleDark: 0x7d4621,
  mapleMid: 0xa86432,
  mapleWarm: 0xc98849,
  spruceLight: 0xe3c388,
  ribMahogany: 0x4d1f14,
  brassDark: 0x78561e,
  brassMid: 0xc49535,
  goldCarve: 0xf0c754,
  ivoryInlay: 0xf2ebd9,
  emeraldDark: 0x1f6b47,
  emeraldBright: 0x48b878,
  cavityDark: 0x1c100a,
  stringGut: 0xede4c8,
  stringCopper: 0xb86d3b,
  stringRed: 0xb82929,
  stringBlue: 0x25539e,
  ebonyTrim: 0x261a14,
});

/**
 * Soundboard top-surface Y for a given X along the angled soundbox (x in [13..42]).
 * Lower-right meets the pillar foot at (x = 42, y = 4); upper-left rises to the knee at (x = 12, y = 50).
 */
function soundboardY(x) {
  const t = Math.max(0, Math.min(1, (42 - x) / 30));
  return 4.5 + t * 45.5;
}

/**
 * S-curved harmonic neck bottom-surface Y for a given X (x in [12..45]).
 */
function neckCurveY(x) {
  const t = Math.max(0, Math.min(1, (x - 12) / 33)); // 0 at soundbox knee -> 1 at pillar crown
  return 50.0 + 18.5 * Math.pow(t, 1.15) - 6.2 * Math.sin(t * Math.PI * 1.18);
}

/**
 * Bowed forepillar centerline X for a given Y (y in [4..72]).
 */
function pillarCenterX(y) {
  const t = Math.max(0, Math.min(1, (y - 4) / 68));
  return 42.5 + 3.8 * Math.sin(t * Math.PI * 0.92) + 1.5 * t;
}

function sculptIntegralFootAndSoundbox(g) {
  // 1. Integral curved maple bottom shoe connecting soundbox heel to forepillar base (y = 0..6, x = 28..46)
  for (let y = 0; y <= 6; y++) {
    const x0 = y <= 2 ? 32 : 29;
    const x1 = y <= 2 ? 45 : 46;
    const halfZ = y <= 1 ? 6 : (y <= 4 ? 7 : 6);
    for (let x = x0; x <= x1; x++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) === halfZ && (x === x0 || x === x1)) continue;
        const isTrim = y === 0 || Math.abs(dz) === halfZ;
        const isBrassFoot = (x <= x0 + 2 || x >= x1 - 2) && y <= 2;
        if (isBrassFoot) {
          g.set(x, y, CZ + dz, y === 0 ? PAL.brassMid : PAL.brassDark, 'brass');
        } else {
          const col = isTrim ? PAL.ebonyTrim : (y >= 4 ? PAL.mapleMid : PAL.mapleDark);
          g.set(x, y, CZ + dz, col, 'timber');
        }
      }
    }
  }

  // 2. Angled tapered maple & Sitka-spruce acoustic soundbox (x = 7..42, rising to knee at x = 12, y = 50)
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 at lower-right heel -> 1 at upper-left knee
    const cx = 41.5 - t * 29.5;
    const cy = 5.0 + t * 45.0;
    // Soundbox widens gracefully toward the lower bass end and tapers toward the treble knee
    const halfZ = 7.2 - t * 3.8;
    const boxDepth = 8.2 - t * 3.6;

    // Normal perpendicular to soundbox slope (down-left into the acoustic shell)
    const nx = -0.83;
    const ny = -0.55;

    for (let d = 0; d <= boxDepth; d += 0.45) {
      const x = Math.round(cx + nx * d);
      const y = Math.round(cy + ny * d);
      if (x < 2 || x >= W - 2 || y < 0 || y >= H - 2) continue;

      const dFrac = d / Math.max(1, boxDepth);
      // Rounded lute-back cross-section tapering toward the spine of the soundbox
      const localHalfZ = Math.max(1.2, halfZ * Math.sqrt(Math.max(0.08, 1 - Math.pow(dFrac * 0.92, 2))));
      const ziMax = Math.round(localHalfZ);

      for (let dz = -ziMax; dz <= ziMax; dz++) {
        const az = Math.abs(dz);
        const z = CZ + dz;
        const isSoundboard = d <= 1.1;
        const isSideEdge = az === ziMax;
        const isBackShell = d >= boxDepth - 1.2;

        if (isSoundboard) {
          if (az === 0) {
            // Central mahogany string-rib running up the soundboard
            g.set(x, y, z, PAL.ribMahogany, 'timber');
          } else if (isSideEdge) {
            g.set(x, y, z, PAL.ivoryInlay, 'plaster');
          } else {
            const grain = (Math.floor(t * 28) % 3 === 0) ? PAL.mapleWarm : PAL.spruceLight;
            g.set(x, y, z, grain, 'timber');
          }
        } else if (isSideEdge) {
          // Carved acoustic soundhole rosettes along both cheeks of the soundbox
          const inHole1 = Math.abs(t - 0.28) < 0.055 && Math.abs(dFrac - 0.48) < 0.20;
          const inHole2 = Math.abs(t - 0.56) < 0.045 && Math.abs(dFrac - 0.48) < 0.18;
          const inRing1 = Math.abs(t - 0.28) < 0.085 && Math.abs(dFrac - 0.48) < 0.30;
          const inRing2 = Math.abs(t - 0.56) < 0.072 && Math.abs(dFrac - 0.48) < 0.26;

          if (inHole1 || inHole2) {
            g.set(x, y, z, PAL.cavityDark, 'timber');
          } else if (inRing1 || inRing2) {
            const isLeaf = ((x + y) & 1) === 0;
            g.set(x, y, z, isLeaf ? PAL.emeraldBright : PAL.ivoryInlay, isLeaf ? 'glaze' : 'plaster');
          } else {
            const col = (Math.floor(d) % 2 === 0) ? PAL.mapleMid : PAL.mapleDark;
            g.set(x, y, z, col, 'timber');
          }
        } else if (isBackShell) {
          const rib = (az % 3 === 0) ? PAL.mapleDeep : PAL.mapleDark;
          g.set(x, y, z, rib, 'timber');
        } else {
          g.set(x, y, z, PAL.mapleDeep, 'timber');
        }
      }
    }
  }
}

function sculptCarvedForepillar(g) {
  // Gently bowed fluted maple forepillar (y = 4..72) with gilded acanthus crown
  for (let y = 4; y <= 72; y++) {
    const cx = Math.round(pillarCenterX(y));
    const isCrown = y >= 63;
    const isBaseCap = y <= 9;
    const isMedallion = y >= 33 && y <= 41;

    const rX = isCrown ? (y >= 69 ? 4 : 3) : (isBaseCap ? 3 : 2);
    const rZ = isCrown ? (y >= 69 ? 4 : 3) : (isBaseCap ? 3 : 2);

    for (let dx = -rX; dx <= rX; dx++) {
      for (let dz = -rZ; dz <= rZ; dz++) {
        if (Math.abs(dx) === rX && Math.abs(dz) === rZ && !isCrown) continue;
        const x = cx + dx;
        const z = CZ + dz;
        if (x < 0 || x >= W || z < 0 || z >= D) continue;

        const isOuter = Math.abs(dx) === rX || Math.abs(dz) === rZ;
        if (isCrown) {
          // Gilded carved acanthus scroll capital & finial
          if (y >= 69 && Math.abs(dx) === rX && Math.abs(dz) === rZ) continue;
          const isScroll = y === 64 || y === 67 || y >= 70;
          const col = isScroll ? PAL.goldCarve : (isOuter ? PAL.brassMid : PAL.mapleDark);
          g.set(x, y, z, col, isScroll || isOuter ? 'brass' : 'timber');
        } else if (isBaseCap) {
          const isBand = y === 5 || y === 9;
          const col = isBand ? PAL.brassMid : PAL.mapleDeep;
          g.set(x, y, z, col, isBand ? 'brass' : 'timber');
        } else if (isMedallion && isOuter && Math.abs(dx) <= 1 && Math.abs(dz) === rZ) {
          // Concord emerald-bough leaf medallion inlaid into pillar flanks
          const isCenter = y === 37 && dx === 0;
          g.set(x, y, z, isCenter ? PAL.emeraldBright : PAL.emeraldDark, 'glaze');
        } else {
          // Spiral-fluted honey-maple shaft
          const flute = (y + dx * 2 + dz * 2) % 5;
          const col = flute === 0 ? PAL.mapleWarm : (flute === 2 ? PAL.mapleDeep : PAL.mapleMid);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // Carved finial scroll crest crowning the pillar at y = 72..74
  const xTop = Math.round(pillarCenterX(72));
  for (let dx = -2; dx <= 2; dx++) {
    g.set(xTop + dx, 73, CZ, PAL.goldCarve, 'brass');
    g.set(xTop + dx, 73, CZ - 1, PAL.brassMid, 'brass');
    g.set(xTop + dx, 73, CZ + 1, PAL.brassMid, 'brass');
  }
  g.set(xTop, 74, CZ, PAL.goldCarve, 'brass');
  g.set(xTop + 1, 74, CZ, PAL.goldCarve, 'brass');
}

function sculptHarmonicNeckAndPegs(g) {
  // Classical S-curved harmonic neck linking soundbox knee (x = 10, y = 50) to pillar crown (x = 46, y = 69)
  for (let x = 10; x <= 46; x++) {
    const yBot = Math.round(neckCurveY(x));
    const neckH = x < 16 || x > 41 ? 6 : 5;

    for (let dy = 0; dy <= neckH; dy++) {
      const y = yBot + dy;
      if (y >= H) continue;
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (dy === 0 || dy === neckH)) continue;
        const z = CZ + dz;
        const isTopRidge = dy === neckH;
        const isCheekPlate = Math.abs(dz) === 2 && dy >= 1 && dy <= 3 && x >= 14 && x <= 42;
        const isInlay = Math.abs(dz) === 2 && dy === 4 && x >= 14 && x <= 42;

        if (isCheekPlate) {
          const col = dy === 2 ? PAL.brassMid : PAL.brassDark;
          g.set(x, y, z, col, 'brass');
        } else if (isInlay) {
          const isGem = x % 4 === 0;
          g.set(x, y, z, isGem ? PAL.emeraldBright : PAL.ivoryInlay, isGem ? 'glaze' : 'plaster');
        } else if (isTopRidge) {
          g.set(x, y, z, PAL.mapleWarm, 'timber');
        } else {
          const col = (dy === 0) ? PAL.ebonyTrim : ((x + dy) % 3 === 0 ? PAL.mapleMid : PAL.mapleDark);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }
}

function sculptSixteenStringsAndPegs(g) {
  // 16 taut color-coded harp strings evenly spaced across x = 14..40 (16 strings)
  const stringXs = [14, 16, 18, 20, 21, 23, 25, 26, 28, 30, 31, 33, 35, 36, 38, 40];

  for (let i = 0; i < stringXs.length; i++) {
    const sx = stringXs[i];
    const yTop = Math.round(neckCurveY(sx)) + 1;
    const yBot = Math.round(soundboardY(sx)) - 1;

    // Authentic harp string color-coding: C = crimson, F = sapphire, bass = copper-wound, else pale gut
    const noteMod = i % 7;
    let strCol = PAL.stringGut;
    let strMat = 'silk';
    if (noteMod === 0) {
      strCol = PAL.stringRed;
    } else if (noteMod === 3) {
      strCol = PAL.stringBlue;
    } else if (i >= 12) {
      strCol = PAL.stringCopper;
      strMat = 'brass';
    }

    // String spanning solidly from inside the neck down into the soundboard eyelet
    for (let y = Math.max(4, yBot); y <= yTop; y++) {
      g.set(sx, y, CZ, strCol, strMat);
    }

    // Brass soundboard eyelet pin anchoring the string at yBot
    if (yBot >= 4 && yBot < H) {
      g.set(sx, yBot + 1, CZ - 1, PAL.brassMid, 'brass');
      g.set(sx, yBot + 1, CZ + 1, PAL.brassMid, 'brass');
    }

    // Protruding brass tuning peg & sharping lever on the neck cheek (+Z side)
    const yPeg = yTop + 1;
    if (yPeg < H - 1) {
      g.set(sx, yPeg, CZ + 2, PAL.brassMid, 'brass');
      g.set(sx, yPeg, CZ + 3, PAL.goldCarve, 'brass');
      g.set(sx, yPeg - 1, CZ - 2, PAL.brassDark, 'brass');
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

  sculptIntegralFootAndSoundbox(g);
  sculptCarvedForepillar(g);
  sculptHarmonicNeckAndPegs(g);
  sculptSixteenStringsAndPegs(g);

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

export const entryId = 'c8_art_carved_wood_frame_harp';
