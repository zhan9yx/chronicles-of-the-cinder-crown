/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_prismhorn_monocular.js
 * Phase 4 Wave P4A25 - c8_end_gear_prismhorn_monocular (晶角导魔杖).
 *
 * Portable SS-rank endgame monster-forged arcane conduit-staff sculpted at 1/64m lattice
 * (width 0.38m, full length 1.63m, depth 0.31m, grounded directly on its faceted
 * engraved-silver butt finial at y = 0 with no base or display pedestal):
 * - Towering faceted hexagonal monocular refracting prism horn radiating multi-spectral
 *   arcane light (indigo, azure, cyan, emerald, amethyst, magenta, solar-gold, and white
 *   focal apex via emissive_rune), bound by an engraved-silver constriction hoop.
 * - Symmetrical monocular ocular focusing halo of burnished filigree silver (metallic_forged)
 *   with cardinal spectral focusing lenses framing the prism horn.
 * - Fluted midnight-indigo starwood shaft inlaid with double-helical silver mana conduits,
 *   twin plum-velvet grip wraps, and a faceted silver butt finial.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_gear_prismhorn_monocular';

const VS = 1 / 64;
const W = 30;
const H = 106;
const D = 28;
const CX = 15;
const CZ = 14;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'arcane_staff', 'monster_forged', 'endgame_gear', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 1.63, 0.31]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 1.63, 0.31]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'endgame_arcane_staff',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  woodDeep: 0x1b1840,
  woodIndigo: 0x2e2a6e,
  woodViolet: 0x463d8c,
  gripDeep: 0x301938,
  gripVelvet: 0x542c61,
  silverDeep: 0x4b5568,
  silverDark: 0x7c8aa3,
  silverMid: 0xb6c4d9,
  silverBright: 0xe8f0fa,
  goldTrim: 0xd9aa45,
  goldBright: 0xf7d97e,
  prismIndigo: 0x3b38a8,
  prismBlue: 0x3882f6,
  prismCyan: 0x22d3ee,
  prismEmerald: 0x34d399,
  prismViolet: 0x9352f5,
  prismMagenta: 0xe848c4,
  prismGold: 0xfacc15,
  prismWhite: 0xf8fafc,
});

function sculptButtFinialAndStarwoodShaft(g) {
  // Faceted engraved-silver butt finial grounded flat at y = 0..7
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2 : (y <= 4 ? 3 : 2);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isEdge = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && isEdge && (Math.abs(dx) === 0 || Math.abs(dz) === 0)) {
          g.set(CX + dx, y, CZ + dz, PAL.prismCyan, 'emissive_rune');
        } else if (y === 6 && isEdge) {
          g.set(CX + dx, y, CZ + dz, PAL.goldTrim, 'brass');
        } else {
          const col = y === 0 || isEdge ? PAL.silverBright : PAL.silverDeep;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Fluted midnight-indigo starwood shaft (y = 8..64) with double-helical silver conduits & velvet grips
  for (let y = 8; y <= 64; y++) {
    const isLowerGrip = y >= 15 && y <= 26;
    const isUpperGrip = y >= 42 && y <= 53;
    const isRing = y === 14 || y === 27 || y === 41 || y === 54 || y === 62 || y === 63;
    const r = isRing ? 3 : 2;

    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;

        if (isRing) {
          const isGold = y === 63 || (isOuter && (dx === 0 || dz === 0));
          const col = isGold ? PAL.goldBright : PAL.silverMid;
          g.set(CX + dx, y, CZ + dz, col, isGold ? 'brass' : 'forged_metal');
        } else if (isLowerGrip || isUpperGrip) {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.goldTrim : (spiral === 2 ? PAL.gripVelvet : PAL.gripDeep);
          g.set(CX + dx, y, CZ + dz, col, spiral === 0 ? 'brass' : 'fabric');
        } else {
          // Double-helical engraved-silver mana conduit winding up the starwood shaft
          const ang = Math.atan2(dz, dx);
          const helix = Math.sin(ang * 2 + y * 0.28);
          if (isOuter && helix > 0.72) {
            g.set(CX + dx, y, CZ + dz, PAL.silverBright, 'forged_metal');
          } else if (isOuter && helix < -0.78 && (y % 4 === 0)) {
            g.set(CX + dx, y, CZ + dz, PAL.prismCyan, 'emissive_rune');
          } else {
            const col = isOuter ? ((dx === 0 || dz === 0) ? PAL.woodViolet : PAL.woodIndigo) : PAL.woodDeep;
            g.set(CX + dx, y, CZ + dz, col, 'timber');
          }
        }
      }
    }
  }
}

function sculptSilverCalyxAndOcularHalo(g) {
  // 1. Flared filigree-silver calyx socket cradling the prism horn base (y = 64..71)
  for (let y = 64; y <= 71; y++) {
    const t = (y - 64) / 7;
    const rOuter = 3.2 + 4.4 * Math.pow(t, 0.85);
    const ri = Math.ceil(rOuter);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const petal = 0.75 * Math.cos(ang * 6);
        if (dist > rOuter + petal) continue;
        if (y >= 69 && dist < rOuter - 2.2) continue;

        const isRim = dist >= rOuter + petal - 1.1;
        const isGoldRib = Math.abs(Math.cos(ang * 3)) > 0.88 && isRim;
        if (isGoldRib) {
          g.set(CX + dx, y, CZ + dz, PAL.goldBright, 'brass');
        } else {
          const col = isRim ? PAL.silverBright : (y <= 66 ? PAL.silverDeep : PAL.silverMid);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Monocular elliptical silver focusing halo framing the central prism horn (y = 69..94, in XY plane)
  const haloCy = 81.5;
  const rxOut = 11.2;
  const ryOut = 12.2;
  const rxIn = 8.4;
  const ryIn = 9.4;

  for (let y = 69; y <= 94; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      const dy = y - haloCy;
      const dOut = Math.hypot(dx / rxOut, dy / ryOut);
      const dIn = Math.hypot(dx / rxIn, dy / ryIn);
      if (dOut > 1.02 || dIn < 0.96) continue;

      const isOuterRim = dOut > 0.88;
      const isInnerRim = dIn < 1.08;
      const halfZ = (Math.abs(dx) >= 9 || Math.abs(dy) >= 10) ? 2 : 1;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) === halfZ && isOuterRim && isInnerRim) continue;
        const isCardinalLens = (Math.abs(dy) <= 1 && Math.abs(dx) >= 9) || (Math.abs(dx) <= 1 && y >= 92);
        if (isCardinalLens && Math.abs(dz) <= 1) {
          const lCol = y >= 92 ? PAL.prismGold : (dx < 0 ? PAL.prismCyan : PAL.prismMagenta);
          g.set(CX + dx, y, CZ + dz, lCol, 'emissive_rune');
        } else if (isInnerRim) {
          g.set(CX + dx, y, CZ + dz, PAL.goldTrim, 'brass');
        } else {
          const col = isOuterRim ? PAL.silverBright : (dz === 0 ? PAL.silverDark : PAL.silverMid);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 3. Engraved-silver constriction hoop & cross-struts locking halo to central prism horn (y = 77..80)
  for (let y = 77; y <= 80; y++) {
    // Horizontal silver focusing bridge connecting left & right ocular arcs into the central prism
    if (y === 78 || y === 79) {
      for (let dx = -10; dx <= 10; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const isGold = y === 78 && dz === 0;
          const col = isGold ? PAL.goldBright : PAL.silverMid;
          g.set(CX + dx, y, CZ + dz, col, isGold ? 'brass' : 'forged_metal');
        }
      }
    }
    // Diagonal silver constriction collar around the prism waist
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > 5.8 || dist < 4.1) continue;
        const isStud = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && y === 79;
        g.set(CX + dx, y, CZ + dz, isStud ? PAL.goldBright : PAL.silverBright, isStud ? 'brass' : 'forged_metal');
      }
    }
  }
}

function sculptRefractingPrismHorn(g) {
  // Towering faceted hexagonal monocular refracting crystal horn (y = 68..103)
  for (let y = 68; y <= 103; y++) {
    const t = (y - 68) / 35; // 0 at silver calyx -> 1 at blazing focal apex
    // Slight hexagonal swell around mid-eye (y = 76..84), then tapering sharply to a spear-like light spire
    const baseR = t < 0.35
      ? 4.4 + 1.2 * Math.sin((t / 0.35) * Math.PI * 0.7)
      : 5.4 * Math.pow(1 - (t - 0.35) / 0.65, 0.88);
    const ri = Math.ceil(baseR + 1);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // Hexagonal prism metric for crisp 6-facet crystal geometry
        const hexDist = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
        if (hexDist > baseR) continue;

        const isFacetEdge = hexDist >= baseR - 0.95;
        const ang = Math.atan2(dz, dx);
        const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 6) % 6;

        // Central luminous monocular iris core embedded inside the prism at y = 80..85
        const eyeDist = Math.hypot(dx, (y - 82.5) * 0.85, dz);
        if (eyeDist <= 2.4 && Math.abs(dz) >= Math.floor(baseR - 1.5)) {
          const irisCol = eyeDist <= 1.2 ? PAL.prismWhite : PAL.prismGold;
          g.set(CX + dx, y, CZ + dz, irisCol, 'emissive_rune');
          continue;
        }

        if (y >= 98) {
          const tipCol = y >= 101 ? PAL.prismWhite : PAL.prismCyan;
          g.set(CX + dx, y, CZ + dz, tipCol, 'emissive_rune');
          continue;
        }

        if (isFacetEdge) {
          // Multi-spectral seven-hue refraction across the six crystal prism faces
          const spectralCols = [
            PAL.prismCyan,
            PAL.prismBlue,
            PAL.prismViolet,
            PAL.prismMagenta,
            PAL.prismGold,
            PAL.prismEmerald,
          ];
          const col = spectralCols[(sector + Math.floor(t * 3)) % 6];
          const isEmissive = t > 0.25 || sector === 0 || sector === 3 || sector === 4;
          g.set(CX + dx, y, CZ + dz, col, isEmissive ? 'emissive_rune' : 'glass');
        } else {
          const coreCol = t < 0.25 ? PAL.prismIndigo : (t < 0.65 ? PAL.prismBlue : PAL.prismCyan);
          g.set(CX + dx, y, CZ + dz, coreCol, t > 0.55 ? 'emissive_rune' : 'glass');
        }
      }
    }
  }

  // Secondary flanking crystal shards sprouting from the silver calyx shoulders (y = 70..76)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 5; s++) {
      const x = CX + side * (5 + Math.floor(s * 0.7));
      const y = 70 + s;
      const col = s >= 4 ? PAL.prismMagenta : (s >= 2 ? PAL.prismViolet : PAL.prismIndigo);
      g.set(x, y, CZ, col, s >= 3 ? 'emissive_rune' : 'glass');
      if (s <= 3) {
        g.set(x, y, CZ - 1, PAL.prismIndigo, 'glass');
        g.set(x, y, CZ + 1, PAL.prismBlue, 'glass');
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

  sculptButtFinialAndStarwoodShaft(g);
  sculptSilverCalyxAndOcularHalo(g);
  sculptRefractingPrismHorn(g);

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

export const entryId = 'c8_end_gear_prismhorn_monocular';
export const kineticParts = Object.freeze([]);
