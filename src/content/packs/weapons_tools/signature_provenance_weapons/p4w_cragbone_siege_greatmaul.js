/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_cragbone_siege_greatmaul.js
 * Phase 4 Wave P4A29 - c9_wpn_cragbone_siege_greatmaul (岩骨破城槌).
 *
 * Portable signature provenance two-handed siege greatmaul sculpted at 1/64m lattice
 * (width 0.58m, full length 1.44m, depth 0.30m, grounded directly on its flanged
 * black-iron counterweight butt-cap at y = 0 with no base or display pedestal):
 * - Massive fossilized cragbone siege drum-head interlaced with basalt mineral veins
 *   and osteoderm knuckle ridges, clamped in riveted black-iron fortress straps and
 *   forged bronze through-bolts (forged_metal).
 * - Heavy black-iron striking plates bolted to both impact faces, each armed with nine
 *   pyramidal iron siege-breaker studs, topped by a cragbone crown spike.
 * - Thick ironwood siege haft with twin coarse hemp-rope grip wraps, forged-iron throat
 *   langets, and a flanged black-iron butt counterweight.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_wpn_cragbone_siege_greatmaul';

const VS = 1 / 64;
const W = 42;
const H = 94;
const D = 26;
const CX = 21;
const CZ = 13;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'maul', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 1.44, 0.30]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 1.44, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'provenance_siege_greatmaul',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  boneUmber: 0x7d6b50,
  boneOchre: 0xb09e7e,
  boneCream: 0xd6cbb2,
  boneIvory: 0xede6d3,
  cragDark: 0x3b3836,
  cragMid: 0x635e59,
  ironDeep: 0x1e2128,
  ironDark: 0x2f343e,
  ironMid: 0x555d6b,
  ironEdge: 0x939eab,
  bronzeDark: 0x785525,
  bronzeBright: 0xc49445,
  woodDark: 0x3d2a1c,
  woodMid: 0x5e432e,
  woodGrain: 0x78573c,
  hempDark: 0x4d3c25,
  hempMid: 0x7d6541,
  hempLight: 0xa68c5e,
});

function sculptButtCapAndSiegeHaft(g) {
  // 1. Flanged octagonal black-iron counterweight butt-cap grounded flat at y = 0..7
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2 : (y <= 4 ? 4 : (y <= 6 ? 3 : 2));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && isOuter && (Math.abs(dx) === 0 || Math.abs(dz) === 0)) {
          g.set(CX + dx, y, CZ + dz, PAL.bronzeBright, 'brass');
        } else {
          const col = (y === 0 || isOuter) ? PAL.ironEdge : PAL.ironDeep;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Thick ironwood siege haft with twin coarse hemp-rope grip wraps (y = 8..64)
  for (let y = 8; y <= 64; y++) {
    const isLowerHemp = y >= 10 && y <= 26;
    const isUpperHemp = y >= 38 && y <= 52;
    const isCollar = y === 9 || y === 27 || y === 37 || y === 53 || (y >= 60 && y <= 64);
    const r = isCollar ? 3 : 2;

    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
        if (isCollar) {
          const isBolt = isOuter && (dx === 0 || dz === 0) && (y === 9 || y === 27 || y === 37 || y === 53 || y === 62);
          g.set(CX + dx, y, CZ + dz, isBolt ? PAL.bronzeBright : (isOuter ? PAL.ironMid : PAL.ironDeep), isBolt ? 'brass' : 'forged_metal');
        } else if (isLowerHemp || isUpperHemp) {
          const twist = (y + dx * 2 + dz) % 4;
          const col = twist === 0 ? PAL.hempLight : (twist === 2 ? PAL.hempMid : PAL.hempDark);
          g.set(CX + dx, y, CZ + dz, col, 'fabric');
        } else {
          const isGrain = isOuter && (dx === 0 || dz === 0) && (y % 4 <= 1);
          g.set(CX + dx, y, CZ + dz, isGrain ? PAL.woodGrain : (isOuter ? PAL.woodMid : PAL.woodDark), 'timber');
        }
      }
    }

    // Heavy black-iron throat langets climbing into the maul socket (y = 54..63)
    if (y >= 54 && y <= 63) {
      const isRivet = y === 56 || y === 59 || y === 62;
      const col = isRivet ? PAL.bronzeBright : PAL.ironDark;
      const mat = isRivet ? 'brass' : 'forged_metal';
      for (const s of [-1, 1]) {
        g.set(CX + s * 3, y, CZ, col, mat);
        g.set(CX, y, CZ + s * 3, col, mat);
      }
    }
  }
}

function sculptFossilizedCragboneHead(g) {
  // Massive octagonal-drum fossilized cragbone siege monolith (y = 63..85, x = 6..36, z = 5..21)
  const yMid = 74;
  for (let dx = -15; dx <= 15; dx++) {
    const ax = Math.abs(dx);
    // Subtle drum waist pinch near center socket, flaring robustly toward both impact heads
    const drumR = ax <= 4 ? 9.2 : (ax <= 12 ? 9.8 + (ax - 4) * 0.14 : 10.6 - (ax - 12) * 0.45);
    const ri = Math.ceil(drumR);

    for (let dy = -ri; dy <= ri; dy++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const octDist = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.72);
        if (octDist > drumR) continue;

        const x = CX + dx;
        const y = yMid + dy;
        const z = CZ + dz;
        if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;

        const isSurface = octDist >= drumR - 1.25;
        // Basalt mineral veins & geological fissures winding through the fossilized cragbone
        const vein1 = Math.sin(dx * 0.35 + dy * 0.28 + dz * 0.22);
        const vein2 = Math.cos(dx * 0.21 - dy * 0.41 + dz * 0.33);

        if (isSurface && vein1 > 0.78) {
          g.set(x, y, z, vein2 > 0 ? PAL.cragDark : PAL.cragMid, 'stone');
        } else if (isSurface && vein1 < -0.68) {
          g.set(x, y, z, PAL.boneUmber, 'plaster');
        } else if (isSurface && (Math.abs(dy) >= drumR - 1.5 || Math.abs(dz) >= drumR - 1.5)) {
          const col = (vein2 > 0.25) ? PAL.boneIvory : PAL.boneCream;
          g.set(x, y, z, col, 'plaster');
        } else {
          const col = (vein2 > 0) ? PAL.boneCream : PAL.boneOchre;
          g.set(x, y, z, col, 'plaster');
        }
      }
    }
  }

  // Protruding fossilized osteoderm knuckle-bone ridges along upper & lower flanks
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (let ox = 7; ox <= 11; ox++) {
        const x = CX + sx * ox;
        const y = yMid + sy * 10;
        const reach = ox === 9 ? 2 : 1;
        for (let k = 0; k < reach; k++) {
          g.set(x, y + sy * k, CZ, k === reach - 1 ? PAL.boneIvory : PAL.boneCream, 'plaster');
          g.set(x, y + sy * k, CZ - 1, PAL.boneOchre, 'plaster');
          g.set(x, y + sy * k, CZ + 1, PAL.boneOchre, 'plaster');
        }
      }
    }
  }
}

function sculptIronStrapsStrikingPlatesAndFinial(g) {
  const yMid = 74;

  // 1. Central heavy black-iron socket collar & twin vertical fortress harness straps
  const strapXs = [-9, -8, -7, -2, -1, 0, 1, 2, 7, 8, 9];
  for (const dx of strapXs) {
    const isCenter = Math.abs(dx) <= 2;
    const strapR = isCenter ? 10.1 : 10.7;
    const ri = Math.ceil(strapR);

    for (let dy = -ri; dy <= ri; dy++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const octDist = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.72);
        if (octDist > strapR || octDist < strapR - 1.5) continue;

        const x = CX + dx;
        const y = yMid + dy;
        const z = CZ + dz;
        const isEdge = Math.abs(dx) === 2 || Math.abs(dx) === 7 || Math.abs(dx) === 9;
        const isBronzeBolt = (dx === 0 || Math.abs(dx) === 8) && (Math.abs(dy) === 0 || Math.abs(dz) === 0 || Math.abs(dy) === Math.abs(dz)) && octDist >= strapR - 0.8;

        if (isBronzeBolt) {
          g.set(x, y, z, PAL.bronzeBright, 'brass');
        } else {
          const col = isEdge ? PAL.ironMid : PAL.ironDark;
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Twin heavy black-iron fortress-breaker striking plates + 9 pyramidal iron studs per face
  for (const side of [-1, 1]) {
    const xInner = CX + side * 15;
    const xOuter = CX + side * 17;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x++) {
      const isFace = x === xOuter;
      const plateR = isFace ? 9.2 : 10.0;
      const ri = Math.ceil(plateR);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dz = -ri; dz <= ri; dz++) {
          const octDist = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.72);
          if (octDist > plateR) continue;
          const isRim = octDist >= plateR - 1.2;
          const col = isRim ? PAL.ironEdge : (isFace ? PAL.ironMid : PAL.ironDeep);
          g.set(x, yMid + dy, CZ + dz, col, 'forged_metal');
        }
      }
    }

    // 3x3 array of pyramidal forged-iron siege-breaker studs on each impact face
    const studOffsets = [-5, 0, 5];
    for (const sy of studOffsets) {
      for (const sz of studOffsets) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const isCenter = dy === 0 && dz === 0;
            g.set(CX + side * 18, yMid + sy + dy, CZ + sz + dz, isCenter ? PAL.ironEdge : PAL.ironDark, 'forged_metal');
          }
        }
        g.set(CX + side * 19, yMid + sy, CZ + sz, PAL.ironEdge, 'forged_metal');
      }
    }
  }

  // 3. Top iron socket cap & jagged fossilized cragbone crown spike (y = 84..91)
  for (let y = 84; y <= 91; y++) {
    const k = y - 84;
    const r = Math.max(0, Math.round(3.6 * (1 - k / 7.5)));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && r >= 2) continue;
        if (y <= 86) {
          const isRim = Math.abs(dx) === r || Math.abs(dz) === r;
          const col = isRim ? PAL.bronzeDark : PAL.ironDark;
          g.set(CX + dx, y, CZ + dz, col, isRim ? 'brass' : 'forged_metal');
        } else {
          const col = y >= 90 ? PAL.boneIvory : (Math.abs(dx) === 0 && Math.abs(dz) === 0 ? PAL.boneCream : PAL.boneOchre);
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

  const g = _w7CraftPaint(grid(W, H, D, VS));
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  sculptButtCapAndSiegeHaft(g);
  sculptFossilizedCragboneHead(g);
  sculptIronStrapsStrikingPlatesAndFinial(g);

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

export const entryId = 'c9_wpn_cragbone_siege_greatmaul';
