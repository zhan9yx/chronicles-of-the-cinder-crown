/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_sandstorm_hornwhale.js
 * Phase 4 Wave P4A22 - c7_apex_gear_sandstorm_hornwhale (沙鲸螺旋枪).
 *
 * Portable SS-rank apex monster-forged spiral drill-lance sculpted at 1/64m lattice
 * (full length 1.75m, width 0.39m, depth 0.39m, grounded directly on its fluted
 * steel-and-bronze counterweight butt-cap at y = 0 with no base or display pedestal):
 * - Triple-helix carved hornwhale ivory drill cone featuring raised gilded-gold cutting
 *   threads (metallic_forged), deep sand-clearing helical flutes, and kinetic amber-solar
 *   vortex rune channels (emissive_rune).
 * - Gear-toothed quenched dark-steel rotary bearing collar above a fluted sun-bronze
 *   vamplate handguard shield with four cardinal stabilizer fins.
 * - Desert-mahogany shaft with spiral leather grip wraps, cast-bronze grip rings, and
 *   a heavy octagonal counterweight pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_gear_sandstorm_hornwhale';

const VS = 1 / 64;
const W = 30;
const H = 114;
const D = 30;
const CX = 15;
const CZ = 15;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'lance', 'polearm', 'monster_forged', 'apex_gear', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.39, 1.75, 0.39]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.39, 1.75, 0.39]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apex_drill_lance',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  hornDeep: 0x6b451c,
  hornAmber: 0x9e6724,
  hornSand: 0xcf9b4c,
  hornIvory: 0xf0d89c,
  hornPale: 0xfcf2cc,
  bronzeDark: 0x6e3d12,
  bronzeMid: 0xb56d18,
  goldSpiral: 0xe8a825,
  goldShine: 0xffd95e,
  steelDark: 0x25303d,
  steelMid: 0x46576b,
  steelLight: 0x7d91a8,
  runeAmber: 0xf59e0b,
  runeSolar: 0xfef08a,
  woodDark: 0x3d1c0a,
  woodMid: 0x6e3614,
  hideDark: 0x4a2614,
  hideStitch: 0x9c6638,
});

function sculptButtCapAndDesertShaft(g) {
  // Fluted steel-and-bronze counterweight pommel grounded flat at y = 0..7
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2 : (y <= 4 ? 3 : 2);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isEdge = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && isEdge && (Math.abs(dx) === 0 || Math.abs(dz) === 0)) {
          g.set(CX + dx, y, CZ + dz, PAL.goldShine, 'brass');
        } else if (y <= 1 || y >= 6) {
          g.set(CX + dx, y, CZ + dz, isEdge ? PAL.bronzeMid : PAL.bronzeDark, 'brass');
        } else {
          g.set(CX + dx, y, CZ + dz, isEdge ? PAL.steelLight : PAL.steelDark, 'forged_metal');
        }
      }
    }
  }

  // Desert-mahogany shaft with spiral leather grip wraps and bronze stop-rings (y = 8..31)
  for (let y = 8; y <= 31; y++) {
    const isRing = y === 8 || y === 9 || y === 20 || y === 30 || y === 31;
    const isWrap = (y >= 10 && y <= 19) || (y >= 21 && y <= 29);
    const r = isRing ? 3 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (isRing) {
          const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
          g.set(CX + dx, y, CZ + dz, isOuter ? PAL.goldSpiral : PAL.bronzeDark, 'brass');
        } else if (isWrap) {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.hideStitch : (spiral === 2 ? PAL.woodMid : PAL.hideDark);
          g.set(CX + dx, y, CZ + dz, col, spiral === 2 ? 'timber' : 'fur');
        } else {
          g.set(CX + dx, y, CZ + dz, ((dx + dz) & 1) === 0 ? PAL.woodMid : PAL.woodDark, 'timber');
        }
      }
    }
  }
}

function sculptVamplateAndRotaryCollar(g) {
  // Fluted conical sun-bronze cavalry vamplate handguard (y = 32..44)
  for (let y = 32; y <= 44; y++) {
    const t = (y - 32) / 12;
    const rOuter = y <= 38
      ? 4.2 + 7.4 * Math.sin(((y - 32) / 6) * Math.PI * 0.5)
      : 11.6 - 4.4 * Math.pow((y - 38) / 6, 1.1);
    const rInner = Math.max(2.4, rOuter - 2.4);

    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // Four cardinal whale-fin stabilizer blades projecting slightly beyond saucer rim
        const finBoost = Math.pow(Math.abs(Math.cos(angle * 2)), 6) * (y >= 36 && y <= 42 ? 1.8 : 0.6);
        if (dist > rOuter + finBoost) continue;

        if (dist <= 3.5) {
          g.set(CX + dx, y, CZ + dz, PAL.steelDark, 'forged_metal');
          continue;
        }
        // Hollow interior under the saucer so rider's hand seats behind the vamplate
        if (y <= 37 && dist < rInner) continue;

        const isRim = dist >= rOuter - 1.1 || y === 34 || y === 44;
        const isCardinalFin = dist > rOuter - 0.5;
        const isRib = Math.abs(Math.sin(angle * 4)) < 0.22;

        if (isCardinalFin) {
          g.set(CX + dx, y, CZ + dz, y >= 40 ? PAL.hornPale : PAL.hornIvory, 'plaster');
        } else if (y === 39 && isRib && dist >= rOuter - 2.8 && dist <= rOuter - 1.2) {
          // Kinetic amber vortex vents recessed into the vamplate
          g.set(CX + dx, y, CZ + dz, PAL.runeAmber, 'emissive_rune');
        } else if (isRim) {
          g.set(CX + dx, y, CZ + dz, (y === 38 || isRib) ? PAL.goldShine : PAL.bronzeDark, 'brass');
        } else if (isRib) {
          g.set(CX + dx, y, CZ + dz, PAL.goldSpiral, 'brass');
        } else {
          const col = t > 0.55 ? PAL.bronzeMid : PAL.bronzeDark;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // Gear-toothed quenched dark-steel rotary bearing collar (y = 45..49)
  for (let y = 45; y <= 49; y++) {
    const baseR = y === 47 ? 7.2 : 6.6;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const gearTooth = y >= 46 && y <= 48 && Math.sin(ang * 8) > 0.35 ? 0.9 : 0;
        if (dist > baseR + gearTooth) continue;
        const isOuter = dist >= baseR - 1.0;
        if (y === 47 && isOuter && gearTooth > 0) {
          g.set(CX + dx, y, CZ + dz, PAL.goldSpiral, 'brass');
        } else if (y === 45 || y === 49) {
          g.set(CX + dx, y, CZ + dz, isOuter ? PAL.bronzeMid : PAL.steelDark, isOuter ? 'brass' : 'forged_metal');
        } else {
          const col = isOuter ? PAL.steelLight : (dist > baseR - 2.4 ? PAL.steelMid : PAL.steelDark);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
}

function sculptTripleHelixDrillCone(g) {
  // Triple-helix carved hornwhale ivory spiral drill cone (y = 50..111)
  for (let y = 50; y <= 111; y++) {
    const t = (y - 50) / 61; // 0 at rotary collar -> 1 at drill tip
    const baseR = 7.2 * Math.pow(1 - t * 0.91, 0.92);
    const fluteAmp = 1.45 * (1 - t * 0.65);
    const ri = Math.ceil(baseR + fluteAmp + 1);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 3 continuous helical drill flutes wrapping smoothly up the tusk cone
        const helix = Math.sin(ang * 3 + y * 0.25);
        const effR = baseR + helix * fluteAmp;
        if (dist > effR) continue;

        const isSurface = dist >= effR - 1.3;
        const isRidge = helix > 0.45 && isSurface;
        const isDeepGroove = helix < -0.58 && isSurface;

        if (y >= 105) {
          // Hardened dark-steel & luminous solar-gold drill point
          if (y >= 110) {
            g.set(CX + dx, y, CZ + dz, PAL.runeSolar, 'emissive_rune');
          } else if (isRidge) {
            g.set(CX + dx, y, CZ + dz, PAL.goldShine, 'brass');
          } else {
            g.set(CX + dx, y, CZ + dz, PAL.steelLight, 'forged_metal');
          }
          continue;
        }

        if (isRidge) {
          // Raised helical cutting blade: gilded sun-gold edge + polished ivory crest
          const isBladeEdge = helix > 0.78;
          if (isBladeEdge) {
            g.set(CX + dx, y, CZ + dz, (y % 4 === 0) ? PAL.goldShine : PAL.goldSpiral, 'brass');
          } else {
            g.set(CX + dx, y, CZ + dz, PAL.hornPale, 'plaster');
          }
        } else if (isDeepGroove) {
          // Recessed sand-clearing flute valley with kinetic amber-solar rune thread
          if (helix < -0.82 && y >= 54 && y <= 102) {
            const rCol = (y % 5 === 0) ? PAL.runeSolar : PAL.runeAmber;
            g.set(CX + dx, y, CZ + dz, rCol, 'emissive_rune');
          } else {
            g.set(CX + dx, y, CZ + dz, PAL.hornDeep, 'plaster');
          }
        } else {
          // Carved hornwhale ivory & sun-baked sand-horn body
          let col = PAL.hornIvory;
          if (helix < -0.15) col = PAL.hornAmber;
          else if (helix < 0.2) col = PAL.hornSand;
          else if (t > 0.75) col = PAL.hornPale;
          g.set(CX + dx, y, CZ + dz, col, 'plaster');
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
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  _w7CraftPaint(g, 'plaster');

  sculptButtCapAndDesertShaft(g);
  sculptVamplateAndRotaryCollar(g);
  sculptTripleHelixDrillCone(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'plaster') {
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

export const entryId = 'c7_apex_gear_sandstorm_hornwhale';
export const kineticParts = Object.freeze([]);
