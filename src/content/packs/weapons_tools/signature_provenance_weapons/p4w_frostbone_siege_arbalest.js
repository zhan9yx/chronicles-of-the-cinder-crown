/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_frostbone_siege_arbalest.js
 * Phase 4 Wave P4A30 - c9_wpn_frostbone_siege_arbalest (霜骨攻城弩).
 *
 * Portable signature provenance heavy siege arbalest sculpted at 1/80m lattice
 * (prod span 0.81m, full length 1.20m, depth 0.25m, standing directly on its forged
 * cold-iron foot-stirrup at y = 0 with no base or display pedestal):
 * - Forged cold-iron D-shaped spanning foot-stirrup bolted to a heavy riveted prod
 *   housing carrying laminated frostbone (plaster) and spring-steel recurve bow limbs
 *   (forged_metal) with brass compression bands (brass) and glacier-cyan rune inlays
 *   (emissive_rune).
 * - Heavy ironwood tiller stock (timber) inlaid with carved frostbone cheek plates, underside
 *   iron tickler trigger, bone rolling-nut, and a loaded four-edged frost-steel quarrel.
 * - Rear twin-crank brass-and-steel windlass spanning drum with spoked ratchet gears,
 *   turned wooden crank handles, and taut braided bowstring cables (fabric).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_wpn_frostbone_siege_arbalest';

const VS = 1 / 80;
const W = 70;
const H = 98;
const D = 26;
const CX = 35;
const CZ = 13;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'crossbow', 'arbalest', 'ranged', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.8125, 1.2, 0.2]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.8125, 1.2, 0.2]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'provenance_siege_arbalest',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  ironDeep: 0x222830,
  ironDark: 0x36404d,
  steelMid: 0x68788c,
  steelBright: 0xbac9d9,
  brassDark: 0x7a5c24,
  brassMid: 0xc49a43,
  brassBright: 0xebd078,
  boneSeam: 0x8c8270,
  boneAged: 0xc2b7a1,
  boneIvory: 0xe8e1cf,
  boneBright: 0xf7f4eb,
  woodDeep: 0x2e211c,
  woodMid: 0x4d3930,
  woodWarm: 0x705445,
  hideWrap: 0x3b2822,
  frostCyan: 0x38bdf8,
  frostIce: 0xbae6fd,
  stringCord: 0xd4cab2,
});

function setLine(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
  const ri = Math.ceil(r);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dz = -ri; dz <= ri; dz++) {
          if (Math.hypot(dx, dy, dz) > r + 0.15) continue;
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D) {
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  }
}

function sculptFootStirrupAndTillerStock(g) {
  // 1. Grounded forged cold-iron D-shaped spanning foot-stirrup (y = 0..14, x = CX - 9 .. CX + 9)
  for (let x = CX - 9; x <= CX + 9; x++) {
    for (let y = 0; y <= 2; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        const isStud = y === 0 && (x % 3 === 0) && dz === 0;
        g.set(x, y, CZ + dz, isStud ? PAL.steelBright : PAL.ironDark, 'forged_metal');
      }
    }
  }
  for (const side of [-1, 1]) {
    setLine(g, CX + side * 9, 2, CZ, CX + side * 6, 13, CZ, 1.2, PAL.ironDark, 'forged_metal');
    setLine(g, CX + side * 6, 13, CZ, CX + side * 3, 15, CZ, 1.3, PAL.steelMid, 'forged_metal');
  }

  // 2. Heavy ironwood tiller stock with frostbone cheek inlays & buttstock (y = 14..95)
  for (let y = 14; y <= 95; y++) {
    const isProdHousing = y >= 14 && y <= 22;
    const isButtFlare = y >= 78;
    const isButtPlate = y >= 92;

    const halfX = isProdHousing ? 5 : (isButtFlare ? 3 + Math.floor((y - 78) / 7) : 3);
    const zBot = isProdHousing ? CZ - 4 : (isButtFlare ? CZ - 3 - Math.floor((y - 78) / 4) : CZ - 3);
    const zTop = isProdHousing ? CZ + 3 : CZ + 3;

    for (let dx = -halfX; dx <= halfX; dx++) {
      const x = CX + dx;
      const ax = Math.abs(dx);
      for (let z = zBot; z <= zTop; z++) {
        // Chamfer stock corners
        if (ax === halfX && (z === zBot || z === zTop)) continue;

        if (isProdHousing) {
          const isBrassStrap = y === 15 || y === 21;
          const isRivet = (y === 18) && ax === halfX && (z === CZ || z === CZ - 2);
          if (isRivet) {
            g.set(x, y, z, PAL.brassBright, 'brass');
          } else if (isBrassStrap && (ax === halfX || z === zBot || z === zTop)) {
            g.set(x, y, z, PAL.brassMid, 'brass');
          } else {
            const col = ax === halfX ? PAL.steelMid : PAL.ironDark;
            g.set(x, y, z, col, 'forged_metal');
          }
          continue;
        }

        if (isButtPlate) {
          // Frostbone-and-iron reinforced shoulder buttplate (y = 92..95)
          const isRim = ax === halfX || z === zBot || z === zTop || y === 95;
          if (y === 95 && ax <= halfX - 1 && z > zBot && z < zTop) {
            g.set(x, y, z, PAL.ironDark, 'forged_metal');
          } else {
            g.set(x, y, z, isRim ? PAL.steelMid : PAL.boneIvory, isRim ? 'forged_metal' : 'plaster');
          }
          continue;
        }

        // Top bone bolt-flight track (y = 23..58, z = CZ + 3)
        if (z === zTop && y <= 58) {
          if (ax <= 1) {
            g.set(x, y, z, PAL.boneBright, 'plaster');
          } else {
            g.set(x, y, z, PAL.ironDark, 'forged_metal');
          }
          continue;
        }

        // Carved frostbone cheek plates inlaid along both sides of the tiller
        const isCheekInlay = ax === halfX && z >= CZ - 1 && z <= CZ + 1 && ((y >= 26 && y <= 52) || (y >= 80 && y <= 90));
        if (isCheekInlay) {
          const isRune = (y === 34 || y === 44 || y === 85) && z === CZ;
          if (isRune) {
            g.set(x, y, z, PAL.frostCyan, 'emissive_rune');
          } else {
            const bCol = (y % 4 === 0) ? PAL.boneAged : PAL.boneIvory;
            g.set(x, y, z, bCol, 'plaster');
          }
        } else if (y >= 60 && y <= 71 && ax === halfX) {
          g.set(x, y, z, PAL.hideWrap, 'fur');
        } else {
          const wCol = (z === zBot || ax === halfX) ? PAL.woodMid : PAL.woodDeep;
          g.set(x, y, z, wCol, 'timber');
        }
      }
    }
  }

  // Revolving ivory-bone rolling-nut lock at y = 57..59
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = 0; dy <= 2; dy++) {
      g.set(CX + dx, 57 + dy, CZ + 3, Math.abs(dx) === 2 ? PAL.brassMid : PAL.boneBright, Math.abs(dx) === 2 ? 'brass' : 'plaster');
    }
  }

  // Underside curved forged-iron tickler trigger lever (y = 59..75, z = CZ - 4..-7)
  setLine(g, CX, 59, CZ - 3, CX, 63, CZ - 6, 0.9, PAL.steelMid, 'forged_metal');
  setLine(g, CX, 63, CZ - 6, CX, 74, CZ - 7, 0.9, PAL.steelBright, 'forged_metal');
  setLine(g, CX, 74, CZ - 7, CX, 76, CZ - 6, 0.9, PAL.brassMid, 'brass');
}

function sculptFrostboneProdAndBowstring(g) {
  // Laminated frostbone & spring-steel composite recurve prod bow (x = CX - 32 .. CX + 32)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32; // 0 at housing -> 1 at recurve nock tip
      const x = CX + side * i;
      // Graceful backward sweep with recurve tip flick
      const yCenter = 18.0 + 13.5 * Math.pow(t, 1.35) - (t > 0.78 ? Math.pow((t - 0.78) / 0.22, 1.8) * 2.2 : 0);
      const halfY = Math.max(1.2, 3.2 * (1 - t * 0.58));
      const halfZ = Math.max(1.2, 2.8 * (1 - t * 0.52));

      const isBand = i === 10 || i === 18 || i === 25;
      const isNock = i >= 30;

      for (let dy = -Math.ceil(halfY); dy <= Math.ceil(halfY); dy++) {
        const y = Math.round(yCenter + dy);
        if (y < 0 || y >= H) continue;
        for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz++) {
          const z = CZ + dz;
          if (Math.abs(dy) === Math.ceil(halfY) && Math.abs(dz) === Math.ceil(halfZ)) continue;

          if (isNock) {
            const col = i === 32 ? PAL.boneBright : PAL.steelBright;
            g.set(x, y, z, col, i < 32 ? 'forged_metal' : 'plaster');
          } else if (isBand) {
            const col = (Math.abs(dy) >= Math.floor(halfY) || Math.abs(dz) >= Math.floor(halfZ)) ? PAL.brassBright : PAL.brassDark;
            g.set(x, y, z, col, 'brass');
          } else if (dy <= 0) {
            // Front face (-Y): laminated pale carved frostbone belly with frost-cyan rune
            if (i >= 7 && i <= 16 && dy === -Math.ceil(halfY) && dz === 0 && (i % 3 === 0)) {
              g.set(x, y, z, PAL.frostCyan, 'emissive_rune');
            } else {
              const col = (dy === -Math.ceil(halfY)) ? PAL.boneIvory : (i % 4 === 0 ? PAL.boneSeam : PAL.boneAged);
              g.set(x, y, z, col, 'plaster');
            }
          } else {
            // Rear face (+Y): quenched spring-steel backing laminate
            const col = (dy === Math.ceil(halfY)) ? PAL.steelBright : (dz === 0 ? PAL.steelMid : PAL.ironDark);
            g.set(x, y, z, col, 'forged_metal');
          }
        }
      }
    }

    // Heavy taut braided bowstring drawn back in a V from prod nock (x = CX ± 31, y = 29) to rolling-nut (CX, y = 58)
    const nx = CX + side * 31;
    setLine(g, nx, 29, CZ + 2, CX + side * 2, 58, CZ + 4, 0.75, PAL.stringCord, 'fabric');
  }
}

function sculptWindlassAndQuarrelBolt(g) {
  // 1. Heavy rear twin-crank brass-and-steel windlass spanning drum (y = 70..83)
  for (let y = 70; y <= 82; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = 1; dz <= 5; dz++) {
        if (Math.abs(dx) === 4 && (dz === 1 || dz === 5)) continue;
        const isCap = y <= 71 || y >= 81;
        const col = isCap ? PAL.brassMid : (Math.abs(dx) === 4 ? PAL.steelMid : PAL.ironDeep);
        g.set(CX + dx, y, CZ + dz, col, isCap ? 'brass' : 'forged_metal');
      }
    }
  }

  // Twin spoked brass ratchet gears & wooden crank handles on ±X flanks (y = 74..78)
  for (const side of [-1, 1]) {
    // Axle shaft & toothed brass ratchet wheel at x = CX + side * 5..6
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const dist = Math.hypot(dy, dz);
        if (dist > 3.4) continue;
        const isTooth = dist >= 2.5 && ((dy + dz) & 1) === 0;
        const col = isTooth ? PAL.brassBright : (dist <= 1.2 ? PAL.steelBright : PAL.brassMid);
        g.set(CX + side * 5, 76 + dy, CZ + 3 + dz, col, (!isTooth && dist <= 1.2) ? 'forged_metal' : 'brass');
      }
    }
    // Crank arm extending outward and forward/back + turned oak grip handle
    const dirY = side > 0 ? 5 : -5;
    setLine(g, CX + side * 5, 76, CZ + 3, CX + side * 8, 76 + dirY, CZ + 3, 0.9, PAL.steelMid, 'forged_metal');
    setLine(g, CX + side * 8, 76 + dirY, CZ + 3, CX + side * 12, 76 + dirY, CZ + 3, 1.15, PAL.woodWarm, 'timber');
    g.set(CX + side * 12, 76 + dirY, CZ + 3, PAL.brassBright, 'brass');

    // Taut steel windlass spanning hooks/cables linking drum forward to bowstring nut (y = 58..70)
    setLine(g, CX + side * 3, 70, CZ + 4, CX + side * 2, 58, CZ + 4, 0.65, PAL.steelBright, 'forged_metal');
  }

  // 2. Loaded heavy four-edged armor-piercing frost-steel quarrel bolt seated in flight groove (y = 9..58)
  for (let y = 18; y <= 57; y++) {
    g.set(CX, y, CZ + 4, (y % 4 === 0) ? PAL.woodWarm : PAL.woodMid, 'timber');
    g.set(CX, y, CZ + 5, PAL.woodDeep, 'timber');
  }
  // Four-edged diamond frost-steel broadhead jutting forward past the prod housing (y = 9..18)
  for (let y = 9; y <= 18; y++) {
    const k = y - 9;
    const r = k <= 5 ? Math.floor(k * 0.55) : Math.max(1, 3 - Math.floor((k - 5) * 0.6));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r) continue;
        const isEdge = Math.abs(dx) + Math.abs(dz) === r;
        const col = (y <= 11 && dx === 0 && dz === 0) ? PAL.frostIce : (isEdge ? PAL.steelBright : PAL.steelMid);
        g.set(CX + dx, y, CZ + 4 + dz, col, y <= 11 ? 'emissive_rune' : 'forged_metal');
      }
    }
  }
  // Frost-cyan & steel stabilizing quarrel fletching vanes at rear of bolt (y = 48..56)
  for (let y = 48; y <= 56; y++) {
    const span = y <= 50 ? 1 : (y <= 54 ? 2 : 1);
    for (let s = 1; s <= span; s++) {
      const col = s === span ? PAL.frostCyan : PAL.steelBright;
      g.set(CX - s, y, CZ + 4, col, s === span ? 'emissive_rune' : 'forged_metal');
      g.set(CX + s, y, CZ + 4, col, s === span ? 'emissive_rune' : 'forged_metal');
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

  sculptFootStirrupAndTillerStock(g);
  sculptFrostboneProdAndBowstring(g);
  sculptWindlassAndQuarrelBolt(g);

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

export const entryId = 'c9_wpn_frostbone_siege_arbalest';
