/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_storm_azurewyvern.js
 * Phase 4 Wave P4A26 - c8_end_gear_storm_azurewyvern (雷翼斩大剑).
 *
 * Portable SS-rank endgame monster-forged thunder greatsword sculpted at 1/80m lattice
 * (width 0.49m, full length 1.58m, depth 0.16m, grounded directly on its storm-gold
 * and midnight-steel diamond counterweight pommel at y = 0 with no base or pedestal):
 * - Broad symmetrical double-edged greatsword blade embedding azure-wyvern wing-membrane
 *   capacitor cells framed by chevron storm-gold conductor ribs (metallic_forged), razor
 *   ice-white forged bevels, and a jagged electric-cyan lightning spine (emissive_rune).
 * - Outstretched swept-wing azure-scale crossguard with forged storm-gold leading wing
 *   bones and a glowing central diamond arc-capacitor core.
 * - Deep navy wyvern-hide spiral-wrapped two-handed grip with gold grip-rings and a
 *   faceted thunder-crest pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_gear_storm_azurewyvern';

const VS = 1 / 80;
const W = 44;
const H = 128;
const D = 22;
const CX = 22;
const CZ = 11;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greatsword', 'melee', 'monster_forged', 'endgame_gear', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.49, 1.58, 0.16]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.49, 1.58, 0.16]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'endgame_greatsword',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  steelDeep: 0x0f172a,
  steelDark: 0x1e293b,
  steelMid: 0x475569,
  edgeSilver: 0x94b8d8,
  edgeWhite: 0xe0f2fe,
  goldDark: 0x9c6d14,
  goldMid: 0xeab308,
  goldBright: 0xfef08a,
  scaleDeep: 0x172554,
  scaleIndigo: 0x1e3a8a,
  scaleAzure: 0x1d4ed8,
  scaleSky: 0x3b82f6,
  arcBlue: 0x0284c7,
  arcCyan: 0x38bdf8,
  arcWhite: 0xf0f9ff,
  hideDeep: 0x162038,
  hideMid: 0x283b63,
  hideTrim: 0x6482b8,
});

function sculptPommelAndGrip(g) {
  // Faceted midnight-steel & storm-gold lightning-crest pommel grounded flat at y = 0..9
  for (let y = 0; y <= 9; y++) {
    const r = y <= 1 ? 3 : (y <= 5 ? 5 : (y <= 7 ? 4 : 3));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 4 && isOuter && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
          g.set(CX + dx, y, CZ + dz, PAL.arcCyan, 'emissive_rune');
        } else if (y >= 8 || (y === 0 && isOuter)) {
          g.set(CX + dx, y, CZ + dz, isOuter ? PAL.goldBright : PAL.goldDark, 'brass');
        } else {
          const col = isOuter ? PAL.goldMid : (y <= 2 ? PAL.steelMid : PAL.steelDeep);
          g.set(CX + dx, y, CZ + dz, col, isOuter ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // Two-handed azure wyvern-hide spiral-wrapped grip (y = 10..33)
  for (let y = 10; y <= 33; y++) {
    const isRing = y === 10 || y === 21 || y === 22 || y === 32 || y === 33;
    const r = isRing ? 3 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (isRing) {
          const isRim = Math.abs(dx) === r || Math.abs(dz) === r;
          g.set(CX + dx, y, CZ + dz, isRim ? PAL.goldMid : PAL.goldDark, 'brass');
        } else {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.hideTrim : (spiral === 2 ? PAL.hideMid : PAL.hideDeep);
          g.set(CX + dx, y, CZ + dz, col, 'fur');
        }
      }
    }
  }
}

function sculptWyvernWingCrossguard(g) {
  // Outstretched swept-upward azure-wyvern wing crossguard (y = 34..46, spanning x = 3..41)
  for (let y = 34; y <= 46; y++) {
    for (let dx = -19; dx <= 19; dx++) {
      const ax = Math.abs(dx);
      // Graceful swept wing silhouette: central block (y=34..43), wings sweeping upward as ax grows
      const wingBotY = 34 + Math.floor(Math.pow(ax / 19, 1.45) * 8);
      const wingTopY = 42 + Math.floor(Math.sin((ax / 19) * Math.PI * 0.85) * 4.5);
      if (y < wingBotY || y > wingTopY) continue;

      const halfZ = ax <= 6 ? 4 : (ax <= 13 ? 3 : 2);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        if (az === halfZ && (y === wingBotY || y === wingTopY)) continue;

        const isCenterCore = ax <= 2 && Math.abs(y - 38) <= 2 && az >= halfZ - 1;
        const isLeadingBone = y >= wingTopY - 1;
        const isGoldRib = (ax === 7 || ax === 12 || ax === 16) && az >= halfZ - 1;
        const isWingArc = (ax === 9 || ax === 14) && y === wingBotY + 1 && az === halfZ;

        if (isCenterCore) {
          const dCore = Math.hypot(dx, y - 38);
          const cCol = dCore <= 1.0 ? PAL.arcWhite : (dCore <= 2.0 ? PAL.arcCyan : PAL.arcBlue);
          g.set(CX + dx, y, CZ + dz, cCol, 'emissive_rune');
        } else if (isWingArc) {
          g.set(CX + dx, y, CZ + dz, PAL.arcCyan, 'emissive_rune');
        } else if (isLeadingBone) {
          const col = (ax >= 16 || az === 0) ? PAL.goldBright : PAL.goldMid;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        } else if (isGoldRib) {
          g.set(CX + dx, y, CZ + dz, PAL.goldDark, 'brass');
        } else if (ax <= 5) {
          const col = az === halfZ ? PAL.steelMid : PAL.steelDeep;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Layered azure wyvern wing-membrane scales
          const col = (y === wingBotY) ? PAL.scaleSky : ((ax + y) % 3 === 0 ? PAL.scaleAzure : PAL.scaleIndigo);
          g.set(CX + dx, y, CZ + dz, col, 'scale');
        }
      }
    }
  }
}

function sculptCapacitorGreatswordBlade(g) {
  // Broad symmetrical double-edged Stormwing Capacitor blade (y = 43..125)
  for (let y = 43; y <= 125; y++) {
    const t = (y - 43) / 82; // 0 at crossguard -> 1 at lightning-spear tip

    let halfW;
    if (t < 0.72) {
      // Broad capacitor belly with subtle waist pinch and wing-talon flare at t ~ 0.68
      halfW = 7.8 + 1.8 * Math.sin(t * Math.PI * 1.15);
      if (y >= 94 && y <= 101) {
        halfW += Math.sin(((y - 94) / 7) * Math.PI) * 2.4;
      }
    } else {
      const kt = (t - 0.72) / 0.28;
      halfW = 8.8 * Math.pow(1 - kt, 1.12);
    }
    const wi = Math.max(0, Math.round(halfW));

    // Jagged crackling central lightning bolt x-offset along the spine
    const boltX = Math.round(Math.sin(y * 0.55) * 1.15);

    for (let dx = -wi; dx <= wi; dx++) {
      const ax = Math.abs(dx);
      const frac = wi > 0 ? ax / wi : 0; // 0 at center spine -> 1 at razor edge

      // Cross-section thickness in Z: thick armored central spine tapering cleanly to razor edge
      let halfZ;
      if (frac > 0.84) halfZ = 0;
      else if (frac > 0.64) halfZ = 1;
      else if (frac > 0.22) halfZ = 2;
      else halfZ = t < 0.80 ? 3 : 2;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        const x = CX + dx;
        const z = CZ + dz;

        // Razor forged silver & ice-white double cutting edges
        if (frac > 0.84 || ax === wi) {
          g.set(x, y, z, PAL.edgeWhite, 'forged_metal');
          continue;
        }
        if (frac > 0.66) {
          const col = (y % 5 === 0 && az === halfZ) ? PAL.edgeWhite : PAL.edgeSilver;
          g.set(x, y, z, col, 'forged_metal');
          continue;
        }

        // Crackling blue-lightning central fuller spine (y = 44..118)
        const distToBolt = Math.abs(dx - boltX);
        if (distToBolt <= 1 && y >= 44 && y <= 118 && az === halfZ) {
          const isCore = distToBolt === 0 && (y % 3 !== 0);
          const lCol = isCore ? PAL.arcWhite : (distToBolt === 0 ? PAL.arcCyan : PAL.arcBlue);
          g.set(x, y, z, lCol, 'emissive_rune');
          continue;
        }

        // Chevron storm-gold conductor ribs across the wing-membrane capacitor belly
        const chevron = (y - ax * 2) % 12;
        if (az === halfZ && frac <= 0.66 && y >= 46 && y <= 106) {
          if (chevron === 0 || chevron === 1) {
            const gCol = chevron === 0 ? PAL.goldBright : PAL.goldMid;
            g.set(x, y, z, gCol, 'brass');
            continue;
          }
          if (chevron === 6 && ax >= 3 && ax <= 5) {
            // Charged cyan capacitor cells glowing inside the azure wing membrane
            g.set(x, y, z, PAL.arcCyan, 'emissive_rune');
            continue;
          }
          // Azure wyvern wing-membrane capacitor plates
          const mCol = (ax <= 2) ? PAL.steelDark : (chevron <= 4 ? PAL.scaleAzure : (chevron >= 9 ? PAL.scaleSky : PAL.scaleIndigo));
          g.set(x, y, z, mCol, ax <= 2 ? 'forged_metal' : 'scale');
          continue;
        }

        // Internal quenched midnight-steel structural core
        const coreCol = az === halfZ ? PAL.steelMid : PAL.steelDeep;
        g.set(x, y, z, coreCol, 'forged_metal');
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = grid(W, H, D, VS);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  _w7CraftPaint(g, 'metal');

  sculptPommelAndGrip(g);
  sculptWyvernWingCrossguard(g);
  sculptCapacitorGreatswordBlade(g);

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

export const entryId = 'c8_end_gear_storm_azurewyvern';
export const kineticParts = Object.freeze([]);
