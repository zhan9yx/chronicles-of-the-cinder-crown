/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_stained_glaze_goblet.js
 * Phase 5 Wave P5A16 - c8_art_stained_glaze_goblet (窑变彩釉高脚爵杯 / Stained Glaze Goblet)
 *
 * Pure hard-surface micro-voxel artisan heirloom (VS = 0.005m, groundOffsetY === 0):
 * - Eight-lobed foliate gilded-gold chalice foot (hollowed beneath via g.clear()) with miniature
 *   kiln-glaze enamel inlays, rising into a beaded baluster stem with an 8-lobed jeweled knop
 *   (metallic_forged + emissive_rune cabochon studs), firmly grounded at y = 0.
 * - Flared chalice cup bowl sculpted in rich kiln-transmutation flambe glaze flowing organically
 *   from deep cobalt-blue through peacock-emerald to plum-crimson and milky sky-lavender streaks.
 * - Exterior cup encased in 8 pointed forged-gold filigree window arches with jewel-inlaid peaks
 *   and a thick beaded gilded lip; interior cup cavity deeply hollowed via g.clear() and lined in
 *   burnished gold.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_stained_glaze_goblet';
export const entryId = id;

const VS = 0.005; // 5mm museum chalice micro-voxel scale
const SIZE_M = Object.freeze([0.205, 0.365, 0.205]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'stained_glaze_goblet',
      'royal_chalice',
      'treasure',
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

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'artisan_curio',
  functionalSlotType: 'ceremonial_goblet',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.52 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.18, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

// 23-shade forged gilded gold, deep cobalt, peacock emerald, flambe crimson-plum, sky-streak glaze & cabochon jewels
const PAL = Object.freeze({
  // Forged gilded-gold foot, beaded stem, filigree window arches & inner bowl (metallic_forged)
  goldDeep: 0x7d5914,
  goldMid: 0xbf8c24,
  goldBright: 0xedbe42,
  goldGlint: 0xffe585,

  // Deep royal cobalt-indigo kiln glaze
  cobaltDeep: 0x0f1c59,
  cobaltMid: 0x1b3794,
  cobaltBright: 0x2e5cd1,

  // Peacock-emerald & sea-teal kiln glaze
  peacockDeep: 0x0c595e,
  peacockMid: 0x14918c,
  peacockBright: 0x36c7b6,

  // Flambe purple-crimson & rose kiln-transmutation glaze
  flambePlum: 0x45124a,
  flambeViolet: 0x751a6b,
  flambeCrimson: 0xa82259,
  flambeRose: 0xd63c68,
  flambeBlush: 0xe87a98,

  // Milky kiln-transmutation lavender-sky drip streaks
  glazeSky: 0x8eaad9,
  glazeMist: 0xc2d6f0,
  glazePearl: 0xebeff7,

  // Inlaid cabochon gemstone micro-gleams (emissive_rune)
  gemRuby: 0xff2e63,
  gemRose: 0xff80ab,
  gemEmerald: 0x2ee6c5,
  gemSapphire: 0x40c4ff,
  gemTopaz: 0xffe57f,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 54;
  const H = 76;
  const D = 54;
  const cx = 27;
  const cz = 27;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, mat = MAT_SOLID) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  // Flowing kiln-transmutation flambe glaze shader: cobalt -> peacock-emerald -> plum-crimson -> milky sky drips
  const flambeGlaze = (x, y, z, theta, hNorm) => {
    const dripA = Math.sin(theta * 4 + Math.sin(y * 0.16) * 1.4) * 0.18;
    const dripB = Math.cos(theta * 7 - y * 0.22) * 0.10;
    const streak = Math.sin(theta * 11 + y * 0.08 + Math.cos(theta * 3) * 1.6);
    const band = Math.max(0, Math.min(1, hNorm + dripA + dripB));
    const n = hash3(x, y, z);

    // Milky lavender-sky kiln-transmutation drip streaks running vertically through the glaze
    if (streak > 0.86 && hNorm > 0.18 && hNorm < 0.86) {
      return n > 0.5 ? PAL.glazePearl : PAL.glazeMist;
    }
    if (streak > 0.72 && hNorm > 0.22 && hNorm < 0.82) {
      return PAL.glazeSky;
    }

    if (band < 0.24) {
      return n > 0.45 ? PAL.cobaltMid : PAL.cobaltDeep;
    }
    if (band < 0.40) {
      return n > 0.5 ? PAL.cobaltBright : PAL.peacockDeep;
    }
    if (band < 0.58) {
      return n > 0.45 ? PAL.peacockBright : PAL.peacockMid;
    }
    if (band < 0.74) {
      return n > 0.5 ? PAL.flambeViolet : PAL.flambePlum;
    }
    if (band < 0.88) {
      return n > 0.45 ? PAL.flambeRose : PAL.flambeCrimson;
    }
    return n > 0.4 ? PAL.flambeBlush : PAL.flambeRose;
  };

  // =========================================================================
  // 1. EIGHT-LOBED FOLIATE GILDED-GOLD CHALICE FOOT (y = 0..12)
  // =========================================================================
  for (let y = 0; y <= 12; y += 1) {
    const t = y / 12; // 0 = base lip, 1 = stem junction
    const baseR = y <= 1
      ? 18.2
      : (y <= 3 ? 17.6 - (y - 1) * 0.7 : 16.2 * Math.pow(1 - (y - 3) / 9.8, 0.82) + 4.4);
    const lobeAmp = (1 - t * 0.78) * 2.1;

    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const lobe = Math.cos(theta * 8);
        const rMax = baseR + lobe * lobeAmp;
        if (dist > rMax) continue;

        const x = cx + dx;
        const z = cz + dz;
        const isSurface = dist >= rMax - 1.7;
        const onRib = Math.abs(Math.sin(theta * 4)) < 0.16;
        const inEnamelInlay = isSurface && y >= 4 && y <= 9 && lobe > 0.15 && !onRib;

        if (inEnamelInlay) {
          put(x, y, z, flambeGlaze(x, y, z, theta, (y - 4) / 6), MAT_SOLID);
        } else {
          const isBead = y === 1 && Math.round(theta * 24) % 2 === 0 && isSurface;
          const col = (isBead || onRib || y === 12)
            ? PAL.goldGlint
            : (y === 0 ? PAL.goldDeep : (y <= 3 ? PAL.goldBright : PAL.goldMid));
          put(x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // Carve hollow chalice foot underside via g.clear() (y = 0..3)
  for (let y = 0; y <= 3; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (Math.hypot(dx, dz) < 12.2 - y * 1.4) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 8 miniature glowing cabochon studs set at the outer lobes of the gilded chalice foot (y = 3)
  const footGems = [PAL.gemRuby, PAL.gemEmerald, PAL.gemSapphire, PAL.gemTopaz];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const gx = cx + Math.cos(ang) * 17.8;
    const gz = cz + Math.sin(ang) * 17.8;
    put(gx, 3, gz, footGems[i % 4], MAT_RUNE);
    put(gx, 4, gz, footGems[i % 4], MAT_RUNE);
  }

  // =========================================================================
  // 2. BEADED BALUSTER STEM & 8-LOBED JEWELED KNOP (y = 12..36)
  // =========================================================================
  for (let y = 12; y <= 36; y += 1) {
    let r = 4.6;
    let lobeAmp = 0;
    if (y === 14 || y === 16 || y === 30 || y === 32) {
      // Turned beaded pearl-collar rings flanking the central knop
      r = 6.2;
    } else if (y >= 18 && y <= 28) {
      // Prominent 8-lobed Gothic chalice knop bulb
      const kt = (y - 18) / 10;
      r = 4.8 + Math.sin(kt * Math.PI) * 3.8;
      lobeAmp = Math.sin(kt * Math.PI) * 1.1;
    } else if (y >= 33) {
      // Flared 8-petal gilded calyx base cradling the chalice cup
      const ct = (y - 33) / 3;
      r = 5.4 + ct * 6.5;
      lobeAmp = ct * 1.2;
    }

    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const rMax = r + Math.cos(theta * 8) * lobeAmp;
        if (dist > rMax) continue;

        const isBeadRing = (y === 14 || y === 16 || y === 30 || y === 32) && dist >= rMax - 1.3;
        const col = isBeadRing
          ? (Math.round(theta * 16) % 2 === 0 ? PAL.goldGlint : PAL.goldMid)
          : (dist >= rMax - 1.3 && Math.cos(theta * 8) > 0.4 ? PAL.goldBright : PAL.goldMid);
        put(cx + dx, y, cz + dz, col, MAT_METAL);
      }
    }
  }

  // 8 glowing cabochon gems set into the 8 lobes of the central baluster knop (y = 23)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const gx = cx + Math.cos(ang) * 9.5;
    const gz = cz + Math.sin(ang) * 9.5;
    const gemCol = i % 2 === 0 ? PAL.gemRuby : PAL.gemEmerald;
    put(gx, 22, gz, gemCol, MAT_RUNE);
    put(gx, 23, gz, i % 2 === 0 ? PAL.gemRose : PAL.gemSapphire, MAT_RUNE);
    put(gx, 24, gz, gemCol, MAT_RUNE);
  }

  // =========================================================================
  // 3. KILN-TRANSMUTATION FLAMBE GLAZE CHALICE BOWL & GOLD FILIGREE (y = 35..72)
  // =========================================================================
  const cupBaseY = 35;
  const cupTopY = 72;
  const cupH = cupTopY - cupBaseY;

  const cupOuterRadius = (y) => {
    const t = (y - cupBaseY) / cupH; // 0 = calyx base, 1 = flared drinking lip
    // Classic tulip-bell chalice profile: rounded lower bowl swelling out, slight waist, graceful flared lip
    return 10.5 + Math.pow(t, 0.62) * 8.2 + Math.pow(Math.max(0, t - 0.65), 1.6) * 5.2;
  };

  for (let y = cupBaseY; y <= cupTopY; y += 1) {
    const t = (y - cupBaseY) / cupH;
    const outerR = cupOuterRadius(y);
    const innerR = Math.max(0, outerR - (y >= cupTopY - 3 ? 2.6 : 3.2));

    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;

        const x = cx + dx;
        const z = cz + dz;
        const theta = Math.atan2(dz, dx);
        const isOuterSurf = dist >= outerR - 1.6;
        const isInnerSurf = y >= cupBaseY + 4 && dist <= innerR + 1.2;

        // 8 vertical forged-gold filigree window mullions + pointed Gothic arches below the rim
        const sector = (((theta + Math.PI / 8) % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
        const sectorNorm = Math.abs(sector) / (Math.PI / 8); // 0 = window center, 1 = vertical rib
        const archPeakT = 0.80 - sectorNorm * 0.24; // Pointed ogival window arch contour
        const lowerCalyxT = 0.14 + (1 - sectorNorm) * 0.12;

        const onLip = y >= cupTopY - 2;
        const onVerticalRib = isOuterSurf && sectorNorm > 0.86 && t < 0.84;
        const onPointedArch = isOuterSurf && Math.abs(t - archPeakT) < 0.045;
        const onLowerCalyx = isOuterSurf && t <= lowerCalyxT;
        const onGoldFiligree = onLip || onVerticalRib || onPointedArch || onLowerCalyx;

        if (onGoldFiligree) {
          const isBead = (y === cupTopY && Math.round(theta * 24) % 2 === 0) || (onPointedArch && sectorNorm < 0.22);
          put(x, y, z, isBead ? PAL.goldGlint : (y === cupTopY - 2 ? PAL.goldDeep : PAL.goldBright), MAT_METAL);
        } else if (isInnerSurf) {
          // Burnished gold-plated interior drinking surface (historic royal chalice)
          put(x, y, z, y > 58 ? PAL.goldBright : PAL.goldMid, MAT_METAL);
        } else {
          // Rich kiln-transmutation flambe glaze wall
          put(x, y, z, flambeGlaze(x, y, z, theta, t), MAT_SOLID);
        }
      }
    }
  }

  // Deeply hollow the interior chalice bowl cavity via g.clear() (y = 40..72)
  for (let y = cupBaseY + 5; y <= cupTopY; y += 1) {
    const outerR = cupOuterRadius(y);
    const clearR = Math.max(0, outerR - (y >= cupTopY - 3 ? 2.7 : 3.3));
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        if (Math.hypot(dx, dz) < clearR) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Inlaid glowing cabochon gemstones perched at the 8 pointed gold filigree arch peaks & lower calyx ribs
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const peakY = 64;
    const peakR = cupOuterRadius(peakY) + 0.5;
    const gx = cx + Math.cos(ang) * peakR;
    const gz = cz + Math.sin(ang) * peakR;
    const gem = footGems[i % 4];
    put(gx, peakY, gz, gem, MAT_RUNE);
    put(gx, peakY + 1, gz, gem, MAT_RUNE);

    // Lower calyx rib jewel at y = 41
    const lowAng = ang + Math.PI / 8;
    const lowR = cupOuterRadius(41) + 0.4;
    put(cx + Math.cos(lowAng) * lowR, 41, cz + Math.sin(lowAng) * lowR, footGems[(i + 2) % 4], MAT_RUNE);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'glaze') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c8_art_stained_glaze_goblet_vessel",
    "kind": "beverage_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 4.195,
    "floorY": 0.066,
    "rimY": 0.31,
    "innerBoundsM": {
      "min": [
        -0.074,
        0.066,
        -0.074
      ],
      "max": [
        0.074,
        0.31,
        0.074
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.31,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.063
    },
    "pourPort": {
      "localPos": [
        0.067,
        0.31,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.026
    }
  }),
]);
