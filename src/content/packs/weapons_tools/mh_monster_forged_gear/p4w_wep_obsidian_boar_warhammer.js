/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_obsidian_boar_warhammer.js
 * Phase 4 Wave P4A17 - c6_mhg_wep_obsidian_boar_warhammer (黑曜巨猪战锤).
 *
 * Portable two-handed monster-forged warhammer sculpted at 1/64m lattice
 * (full length 1.48m, width 0.42m, depth 0.67m, grounded directly on its forged-iron
 * pommel cap at y = 0 with no base or display pedestal):
 * - Fractured volcanic-obsidian great-hammer monolith with purple-black crystal facets
 *   and glowing incandescent molten fissures (emissive_rune).
 * - Twin sweeping curved ivory boar-tusk side wings (plus rear hooking spurs) socketed
 *   in heavy riveted forged-iron straps and cages (metallic_forged).
 * - Octagonal charred-wood long haft with twin non-slip heavy boar-hide grip wraps,
 *   forged-iron langets, and a faceted counterweight pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_wep_obsidian_boar_warhammer';

const VS = 1 / 64;
const W = 36;
const H = 96;
const D = 50;
const CX = 18;
const CZ = 25;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 1.48, 0.67]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 1.48, 0.67]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monster_warhammer',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  obsDeep: 0x16121f,
  obsDark: 0x241c33,
  obsViolet: 0x3d2e57,
  obsGlint: 0x68528a,
  lavaRed: 0xb82414,
  lavaOrange: 0xf05c1c,
  lavaCore: 0xffb838,
  ironDark: 0x32363d,
  ironMid: 0x59606b,
  ironBright: 0x8c96a3,
  tuskRoot: 0x786954,
  tuskMid: 0xb8aa8e,
  tuskIvory: 0xe3dac2,
  tuskTip: 0xf5f0df,
  woodChar: 0x2b221e,
  woodAsh: 0x473932,
  hideDark: 0x3b2116,
  hideMid: 0x5e3624,
  hideStitch: 0x8c5b3a,
});

function setSphere(g, cx, cy, cz, r, col, mat) {
  const ri = Math.ceil(r);
  const r2 = r * r;
  for (let dy = -ri; dy <= ri; dy++) {
    const y = cy + dy;
    if (y < 0 || y >= H) continue;
    for (let dz = -ri; dz <= ri; dz++) {
      const z = cz + dz;
      if (z < 0 || z >= D) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const x = cx + dx;
        if (x < 0 || x >= W) continue;
        if (dx * dx + dy * dy + dz * dz <= r2) {
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function sculptPommelAndCharredHaft(g) {
  // Grounded forged-iron octagonal pommel cap (y = 0..7)
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2 : (y <= 4 ? 3 : 2);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isRing = y === 3 && (Math.abs(dx) === r || Math.abs(dz) === r);
        if (isRing) {
          g.set(CX + dx, y, CZ + dz, PAL.lavaOrange, 'emissive_rune');
        } else {
          const isEdge = Math.abs(dx) === r || Math.abs(dz) === r;
          const col = y === 0 || isEdge ? PAL.ironBright : PAL.ironDark;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Charred ironwood long haft (y = 8..67) with twin non-slip boar-hide grips
  for (let y = 8; y <= 67; y++) {
    const isLowerGrip = y >= 10 && y <= 25;
    const isUpperGrip = y >= 41 && y <= 55;
    const isFerrule = y === 9 || y === 26 || y === 40 || y === 56 || (y >= 63 && y <= 67);
    const r = isFerrule ? 3 : 2;

    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (isFerrule) {
          const isRim = Math.abs(dx) === r || Math.abs(dz) === r;
          const col = isRim ? PAL.ironMid : PAL.ironDark;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isLowerGrip || isUpperGrip) {
          const diag = (y + dx + dz) % 4;
          const col = diag === 0 ? PAL.hideStitch : (diag === 2 ? PAL.hideMid : PAL.hideDark);
          g.set(CX + dx, y, CZ + dz, col, 'fur');
        } else {
          // Charred wood shaft with longitudinal ash-grain ridges
          const isGrain = (dx === 0 || dz === 0) && ((y % 5) <= 2);
          g.set(CX + dx, y, CZ + dz, isGrain ? PAL.woodAsh : PAL.woodChar, 'timber');
        }
      }
    }

    // Forged-iron throat langets straddling the upper shaft (y = 57..66)
    if (y >= 57 && y <= 66) {
      const isRivet = y === 59 || y === 62 || y === 65;
      const col = isRivet ? PAL.ironBright : PAL.ironMid;
      for (const s of [-1, 1]) {
        g.set(CX + s * 3, y, CZ, col, 'forged_metal');
        g.set(CX, y, CZ + s * 3, col, 'forged_metal');
      }
    }
  }
}

function sculptObsidianHammerHead(g) {
  // Massive fractured volcanic-obsidian monolith head (y = 66..88, z = 11..39, x = 11..25)
  const yMid = 77;
  for (let y = 66; y <= 88; y++) {
    const dy = y - yMid;
    const ny = Math.abs(dy) / 11;
    // Broad octagonal striking cheeks tapering slightly toward top and bottom chamfers
    const zHalf = ny > 0.78 ? 11 : (ny > 0.55 ? 13 : 14);
    const xHalf = ny > 0.78 ? 5 : (ny > 0.55 ? 6 : 7);

    for (let dz = -zHalf; dz <= zHalf; dz++) {
      const az = Math.abs(dz);
      // Taper slightly inward at the very front & rear beveled impact rims
      const faceBevel = az >= zHalf - 1 ? 1 : 0;
      const localXHalf = Math.max(3, xHalf - faceBevel);

      for (let dx = -localXHalf; dx <= localXHalf; dx++) {
        const ax = Math.abs(dx);
        // Octagonal corner chamfer on the hammer block
        if (ax + Math.abs(dy) > xHalf + 9) continue;
        if (ax === localXHalf && az >= zHalf - 1) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Branching jagged molten-lava fissures across flanks and striking faces
        const wave1 = Math.round(Math.sin(dz * 0.42 + dx * 0.25) * 2.5);
        const wave2 = Math.round(Math.cos(dy * 0.48 - dz * 0.31) * 2.0);
        const isMainCrack = Math.abs(dy - wave1) <= 0 && az >= 3 && az <= zHalf - 1;
        const isBranchCrack = Math.abs(dz - wave2 * 2) <= 0 && Math.abs(dy) <= 7 && ax >= localXHalf - 1;
        const isFaceCrack = az >= zHalf - 1 && (Math.abs(dx - dy) <= 0 || Math.abs(dx + dy) <= 0) && Math.abs(dy) <= 5;
        const isSurface = ax >= localXHalf - 1 || az >= zHalf - 1 || Math.abs(dy) >= 9;

        if (isSurface && (isMainCrack || isBranchCrack || isFaceCrack)) {
          const isCore = (isMainCrack && (az % 3 === 0)) || (isFaceCrack && Math.abs(dy) <= 2);
          const lavaCol = isCore ? PAL.lavaCore : ((dx + dy + dz) % 2 === 0 ? PAL.lavaOrange : PAL.lavaRed);
          g.set(x, y, z, lavaCol, 'emissive_rune');
        } else {
          // Angular obsidian crystal facet shading
          const facet = Math.abs((dx * 3 + dy * 5 + dz * 2) % 9);
          let col = PAL.obsDark;
          if (ax === localXHalf || az === zHalf || Math.abs(dy) === 11) {
            col = facet <= 2 ? PAL.obsGlint : (facet <= 5 ? PAL.obsViolet : PAL.obsDark);
          } else {
            col = facet <= 1 ? PAL.obsViolet : PAL.obsDeep;
          }
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // Jagged obsidian dorsal crest & central forged-iron crown spike (y = 88..94)
  for (let y = 88; y <= 94; y++) {
    const k = y - 88;
    const zSpan = Math.max(1, 5 - k);
    const xSpan = Math.max(0, 2 - Math.floor(k / 2));
    for (let dz = -zSpan; dz <= zSpan; dz++) {
      for (let dx = -xSpan; dx <= xSpan; dx++) {
        const isSpike = Math.abs(dz) <= 1 && Math.abs(dx) <= 1;
        if (isSpike) {
          const col = y >= 92 ? PAL.ironBright : PAL.ironMid;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (y <= 91) {
          const col = Math.abs(dz) === zSpan ? PAL.obsGlint : PAL.obsViolet;
          g.set(CX + dx, y, CZ + dz, col, 'stone');
        }
      }
    }
  }
}

function sculptForgedIronCage(g) {
  // Central heavy forged-iron wrap cage locking the obsidian head to the haft (z = 21..29)
  for (let y = 66; y <= 88; y++) {
    const isBandY = y <= 68 || y >= 86 || (y >= 75 && y <= 79);
    for (let dz = -4; dz <= 4; dz++) {
      const isEdgeZ = Math.abs(dz) === 4;
      if (!isBandY && !isEdgeZ) continue;
      for (let dx = -8; dx <= 8; dx++) {
        const ax = Math.abs(dx);
        if (ax < 7 && y > 68 && y < 86) continue;
        if (ax === 8 && (y <= 67 || y >= 87 || Math.abs(dz) >= 3)) continue;
        const isRivet = ax === 8 && (y === 72 || y === 77 || y === 82) && Math.abs(dz) === 2;
        const col = isRivet ? PAL.ironBright : (isEdgeZ ? PAL.ironMid : PAL.ironDark);
        g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Front & rear beveled iron striking-face collar rims (z = 11..13 and z = 37..39)
  for (const zDir of [-1, 1]) {
    const zFace = CZ + zDir * 13;
    for (let y = 69; y <= 85; y++) {
      const dy = Math.abs(y - 77);
      const xHalf = dy > 5 ? 5 : 6;
      for (let dx = -xHalf; dx <= xHalf; dx++) {
        const isBorder = Math.abs(dx) === xHalf || dy === 8;
        if (!isBorder) continue;
        const col = ((dx + y) % 3 === 0) ? PAL.ironBright : PAL.ironMid;
        g.set(CX + dx, y, zFace, col, 'forged_metal');
        g.set(CX + dx, y, zFace + zDir, PAL.ironDark, 'forged_metal');
      }
    }
  }
}

function sculptCurvedBoarTusks(g) {
  // Primary twin forward-and-upward sweeping ivory boar-tusk side wings
  for (const side of [-1, 1]) {
    // Heavy iron socket collar anchoring tusk root into hammer flank
    setSphere(g, CX + side * 8, 74, CZ + 4, 2.8, PAL.ironMid, 'forged_metal');
    setSphere(g, CX + side * 7, 74, CZ + 4, 2.6, PAL.ironDark, 'forged_metal');

    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = CX + side * (7.2 + 9.2 * Math.sin(t * Math.PI * 0.72));
      const fy = 74 + 16.5 * Math.pow(t, 1.45) - 2.2 * Math.sin(t * Math.PI);
      const fz = CZ + 4 + 16.2 * Math.pow(t, 1.15);
      const radius = 2.35 * (1 - t * 0.72);

      let col = PAL.tuskIvory;
      if (t < 0.16) col = PAL.tuskRoot;
      else if (t < 0.42) col = PAL.tuskMid;
      else if (t > 0.82) col = PAL.tuskTip;

      setSphere(g, Math.round(fx), Math.round(fy), Math.round(fz), radius, col, 'plaster');
    }

    // Secondary shorter rear-sweeping piercing boar tusks (-Z side)
    setSphere(g, CX + side * 7, 78, CZ - 5, 2.3, PAL.ironMid, 'forged_metal');
    const backSteps = 18;
    for (let i = 0; i <= backSteps; i++) {
      const t = i / backSteps;
      const fx = CX + side * (6.8 + 5.8 * Math.sin(t * Math.PI * 0.78));
      const fy = 78 + 8.5 * Math.pow(t, 1.35);
      const fz = CZ - 5 - 14.2 * Math.pow(t, 1.08);
      const radius = 1.95 * (1 - t * 0.72);

      let col = PAL.tuskIvory;
      if (t < 0.2) col = PAL.tuskRoot;
      else if (t < 0.48) col = PAL.tuskMid;
      else if (t > 0.82) col = PAL.tuskTip;

      setSphere(g, Math.round(fx), Math.round(fy), Math.round(fz), radius, col, 'plaster');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = _w7CraftPaint(grid(W, H, D, VS));
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  sculptPommelAndCharredHaft(g);
  sculptObsidianHammerHead(g);
  sculptForgedIronCage(g);
  sculptCurvedBoarTusks(g);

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

export const entryId = 'c6_mhg_wep_obsidian_boar_warhammer';
