/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_sand_scorpion_lance.js
 * Phase 4 Wave P4A18 - c6_mhg_wep_sand_scorpion_lance (沙蝎毒尾骑枪).
 *
 * Portable heavy monster-forged cavalry lance sculpted at 1/64m lattice
 * (full length 1.75m, width 0.39m, depth 0.39m, grounded directly on its cast-bronze
 * counterweight butt-cap at y = 0 with no base or display pedestal):
 * - Six overlapping telescopic sandy-yellow and amber scorpion-tail carapace segments (scale)
 *   clamped by forged-bronze locking collars (brass) with thorn keels (plaster) and
 *   incandescent emerald-venom delivery grooves (emissive_rune).
 * - Bulbous venom-sac collar tapering into a barbed stinger spearhead (forged_metal) with glowing
 *   emerald poison channels.
 * - Twin-lobed scorpion-pincer vamplate handguard shield flanking a spiral leather-wrapped (fur)
 *   ironwood long shaft (timber) and fluted bronze butt counterweight.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_wep_sand_scorpion_lance';

const VS = 1 / 64;
const W = 30;
const H = 114;
const D = 30;
const CX = 15;
const CZ = 15;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'lance', 'polearm', 'monster_forged', 'portable']),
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
  functionalSlotType: 'monster_lance',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  chitinDeep: 0x3b2a19,
  chitinDark: 0x634522,
  chitinAmber: 0x9c6d2c,
  chitinSand: 0xc79d4e,
  chitinPale: 0xe0c47e,
  venomDark: 0x1c7a45,
  venomBright: 0x34d96e,
  venomCore: 0x9effa8,
  bronzeDark: 0x574224,
  bronzeMid: 0x8f6d37,
  bronzeBright: 0xc79f52,
  stingerDark: 0x222926,
  stingerMid: 0x44524c,
  boneBarb: 0xd9ccb0,
  woodDark: 0x3d2a1c,
  woodMid: 0x593e28,
  hideDark: 0x452817,
  hideMid: 0x6e4226,
  hideStitch: 0xa67649,
});

function sculptButtCapAndLeatherShaft(g) {
  // Fluted cast-bronze butt counterweight grounded flat at y = 0..7
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2 : (y <= 4 ? 3 : 2);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const isEdge = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && (Math.abs(dx) === 0 || Math.abs(dz) === 0) && isEdge) {
          g.set(CX + dx, y, CZ + dz, PAL.chitinSand, 'scale');
        } else {
          const col = y === 0 || isEdge ? PAL.bronzeBright : PAL.bronzeDark;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // Leather-wrapped ironwood lance grip shaft (y = 8..32)
  for (let y = 8; y <= 32; y++) {
    const isRing = y === 8 || y === 9 || y === 20 || y === 31 || y === 32;
    const isWrapped = (y >= 10 && y <= 19) || (y >= 21 && y <= 30);
    const r = isRing ? 3 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (isRing) {
          const col = (Math.abs(dx) === r || Math.abs(dz) === r) ? PAL.bronzeMid : PAL.bronzeDark;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        } else if (isWrapped) {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.hideStitch : (spiral === 2 ? PAL.hideMid : PAL.hideDark);
          g.set(CX + dx, y, CZ + dz, col, 'fur');
        } else {
          g.set(CX + dx, y, CZ + dz, ((dx + dz) & 1) === 0 ? PAL.woodMid : PAL.woodDark, 'timber');
        }
      }
    }
  }
}

function sculptPincerVamplateGuard(g) {
  // Twin-lobed scorpion-pincer vamplate shield guard (y = 32..46)
  for (let y = 32; y <= 46; y++) {
    const t = (y - 32) / 14;
    // Flared cone silhouette: wide saucer at y = 34..39, sweeping upward into pincer tips
    const rOuter = y <= 38
      ? 4.0 + 7.5 * Math.sin(((y - 32) / 6) * Math.PI * 0.5)
      : 11.5 - 3.5 * Math.pow((y - 38) / 8, 1.1);
    const rInner = Math.max(2.2, rOuter - 2.6);

    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOuter + 0.5) continue;

        // Solid bronze central hub core connecting shaft to lance cone
        if (dist <= 3.4) {
          const col = y <= 34 || y >= 44 ? PAL.bronzeBright : PAL.bronzeMid;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
          continue;
        }

        // Twin pincer-lobe cleft notches along +Z and -Z (creating paired claw-shield petals)
        const angle = Math.atan2(dz, dx);
        const cleft = Math.abs(Math.cos(angle)); // 1 on ±X lobes, 0 on ±Z clefts
        if (y >= 39 && cleft < 0.36) continue;
        if (y >= 42 && cleft < 0.58) continue;

        // Keep shell hollow underneath so the rider's hand fits inside the vamplate
        if (y <= 37 && dist < rInner && dist > 3.4) continue;

        const isRim = dist >= rOuter - 1.2 || y === 34 || y === 45;
        const isClawTip = y >= 43 && Math.abs(dx) >= 7;

        if (isClawTip) {
          g.set(CX + dx, y, CZ + dz, PAL.boneBarb, 'plaster');
        } else if (isRim) {
          const isStud = ((dx + dz + y) % 5 === 0) && y >= 36 && y <= 40;
          g.set(CX + dx, y, CZ + dz, isStud ? PAL.bronzeBright : PAL.bronzeDark, 'brass');
        } else if (y === 38 && Math.abs(dx) >= 7 && Math.abs(dz) <= 1) {
          // Glowing emerald venom-gland gem set into each pincer shield boss
          g.set(CX + dx, y, CZ + dz, PAL.venomBright, 'emissive_rune');
        } else {
          // Layered sandy-amber pincer carapace plates
          const rib = Math.abs(Math.round(Math.sin(angle * 4) * 2));
          let col = PAL.chitinAmber;
          if (rib === 0) col = PAL.chitinSand;
          else if (dist < rOuter - 2.4) col = PAL.chitinDark;
          else if (t > 0.65) col = PAL.chitinPale;
          g.set(CX + dx, y, CZ + dz, col, 'scale');
        }
      }
    }
  }
}

function sculptSegmentedScorpionCone(g) {
  // 6 overlapping telescopic scorpion-tail carapace segments (y = 44..95)
  const segStarts = [44, 53, 62, 71, 79, 87, 95];
  for (let s = 0; s < 6; s++) {
    const y0 = segStarts[s];
    const y1 = segStarts[s + 1];
    const segLen = y1 - y0;
    const baseR = 6.8 - s * 0.78;
    const topR = 5.6 - s * 0.68;

    for (let y = y0; y <= y1; y++) {
      const lt = (y - y0) / Math.max(1, segLen);
      // Flared overlapping skirt at the base of each segment, tapering smoothly upward
      const skirtFlare = lt < 0.25 ? (1 - lt / 0.25) * 1.15 : 0;
      const r = baseR + (topR - baseR) * lt + skirtFlare;
      const ri = Math.ceil(r + 1);

      for (let dx = -ri; dx <= ri; dx++) {
        for (let dz = -ri; dz <= ri; dz++) {
          const dist = Math.hypot(dx, dz);
          if (dist > r) continue;

          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const isSurface = dist >= r - 1.25;
          const isBronzeBand = y === y0 + 1;
          const isCrease = y === y0;
          const isCardinalGroove = isSurface && ((ax === 0 && az >= 2) || (az === 0 && ax >= 2));
          const isDiagKeel = isSurface && Math.abs(ax - az) <= 1 && dist >= r - 1.0;

          if (isBronzeBand && isSurface) {
            const col = (ax === 0 || az === 0) ? PAL.bronzeBright : PAL.bronzeMid;
            g.set(CX + dx, y, CZ + dz, col, 'brass');
          } else if (isCrease && isSurface) {
            g.set(CX + dx, y, CZ + dz, PAL.chitinDeep, 'scale');
          } else if (isCardinalGroove && y >= y0 + 2 && y <= y1 - 1) {
            // Glowing emerald-venom delivery groove running along the 4 cardinal channels
            const vCol = (y % 3 === 0) ? PAL.venomCore : (lt > 0.5 ? PAL.venomBright : PAL.venomDark);
            g.set(CX + dx, y, CZ + dz, vCol, 'emissive_rune');
          } else if (isDiagKeel) {
            g.set(CX + dx, y, CZ + dz, lt < 0.35 ? PAL.chitinPale : PAL.chitinSand, 'scale');
          } else {
            const col = lt < 0.3 ? PAL.chitinDark : (lt < 0.72 ? PAL.chitinAmber : PAL.chitinSand);
            g.set(CX + dx, y, CZ + dz, col, 'scale');
          }
        }
      }

      // Sculpted chitin dorsal/lateral thorns protruding at the flared lip of each segment
      if (y === y0 + 2 && r >= 3.2) {
        const thornDist = Math.round(r);
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const tx = CX + Math.round(sx * thornDist * 0.72);
            const tz = CZ + Math.round(sz * thornDist * 0.72);
            g.set(tx, y, tz, PAL.boneBarb, 'plaster');
            g.set(tx, y - 1, tz, PAL.chitinDark, 'scale');
          }
        }
      }
    }
  }
}

function sculptVenomStingerTip(g) {
  // Bulbous venom-ampoule telson collar (y = 95..100)
  for (let y = 95; y <= 100; y++) {
    const t = (y - 95) / 5;
    const r = 2.6 + Math.sin(t * Math.PI) * 1.25;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        if (y === 95 || y === 100) {
          g.set(CX + dx, y, CZ + dz, PAL.bronzeBright, 'brass');
        } else if (dist >= r - 1.1 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
          const vCol = (y === 97 || y === 98) ? PAL.venomCore : PAL.venomBright;
          g.set(CX + dx, y, CZ + dz, vCol, 'emissive_rune');
        } else {
          g.set(CX + dx, y, CZ + dz, PAL.chitinAmber, 'scale');
        }
      }
    }
  }

  // Razor-sharp armored venom stinger needle (y = 101..111)
  for (let y = 101; y <= 111; y++) {
    const t = (y - 101) / 10;
    const r = Math.max(0.5, 2.3 * (1 - t * 0.82));
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const isVenomEdge = y >= 102 && y <= 109 && ((Math.abs(dx) === 0 && Math.abs(dz) >= 1) || (Math.abs(dz) === 0 && Math.abs(dx) >= 1));
        if (isVenomEdge) {
          g.set(CX + dx, y, CZ + dz, y >= 106 ? PAL.venomCore : PAL.venomBright, 'emissive_rune');
        } else if (y >= 110) {
          g.set(CX + dx, y, CZ + dz, PAL.venomCore, 'emissive_rune');
        } else {
          const col = (Math.abs(dx) + Math.abs(dz) <= 1) ? PAL.stingerDark : PAL.stingerMid;
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }

    // Twin downward-angled bone barbs near the stinger neck (y = 103..105)
    if (y === 104) {
      g.set(CX - 2, y, CZ, PAL.boneBarb, 'plaster');
      g.set(CX + 2, y, CZ, PAL.boneBarb, 'plaster');
      g.set(CX - 2, y - 1, CZ, PAL.stingerDark, 'forged_metal');
      g.set(CX + 2, y - 1, CZ, PAL.stingerDark, 'forged_metal');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = grid(W, H, D, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');

  sculptButtCapAndLeatherShaft(g);
  sculptPincerVamplateGuard(g);
  sculptSegmentedScorpionCone(g);
  sculptVenomStingerTip(g);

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

export const entryId = 'c6_mhg_wep_sand_scorpion_lance';
