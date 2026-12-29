/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_gale_hawk_bow.js
 * Phase 4 Wave P4A15 - c6_mhg_wep_gale_hawk_bow (疾风鹰翼长弓).
 *
 * Portable handheld monster-forged recurve hunting bow sculpted at 1/80m lattice
 * (full height 1.425m, width 0.19m, depth 0.39m, grounded directly on its lower carved
 * horn nock at y = 0 with no base or display pedestal):
 * - Streamlined recurve upper and lower limbs combining forged-steel wing-bone spines
 *   with tiered slate-grey hard pinion feather plates and emerald-cyan wind-rune inlays.
 * - Central riser featuring a sculpted forged-steel and gilded-bronze hawk-beak arrow rest
 *   with inlaid jade-cyan wind-eyes and an ergonomic spiral leather-wrapped grip.
 * - Carved bone-and-horn recurve bow nocks anchoring a taut braided wind-sinew bowstring
 *   with center serving wrap and bronze nocking ring.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_wep_gale_hawk_bow';

const VS = 1 / 80;
const W = 24;
const H = 116;
const D = 42;
const CX = 12;
const Z_STRING = 6;
const Y_MID = 56.5;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'bow', 'ranged', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.19, 1.43, 0.39]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.19, 1.43, 0.39]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monster_bow',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  featherDeep: 0x22323d,
  featherDark: 0x344a57,
  featherMid: 0x4d6b7a,
  featherLight: 0x7596a6,
  featherEdge: 0xa5c0cc,
  steelDark: 0x3b444c,
  steelMid: 0x63707a,
  steelBright: 0x93a3ae,
  bronzeDark: 0x6b532c,
  bronzeGold: 0xa88442,
  windTeal: 0x2d8c78,
  windJade: 0x5ed9b5,
  hornDark: 0x3c342b,
  boneMid: 0xb5a88e,
  boneIvory: 0xe0d6be,
  leatherDark: 0x3b2419,
  leatherWarm: 0x69422b,
  stringSinew: 0xcfc39e,
  stringServe: 0x2b211c,
});

/**
 * Returns the recurve centerline Z coordinate along the bow height y in [0..113].
 * Positive Z is forward (belly/target side); negative Z is toward the archer/string.
 */
function bowSpineZ(y) {
  const s = (y - Y_MID) / 56.5; // -1 at bottom tip (y=0), +1 at top tip (y=113)
  const a = Math.min(1, Math.abs(s));
  // Smooth compound recurve: forward riser belly, sweeping back through working limbs,
  // then flicking slightly forward again at the horn siyah tips.
  const mainArc = 26.5 - 19.5 * Math.pow(a, 1.65);
  const recurveKick = a > 0.72 ? Math.pow((a - 0.72) / 0.28, 1.7) * 5.2 : 0;
  return mainArc + recurveKick;
}

function sculptCoreLimbsAndNocks(g) {
  for (let y = 0; y <= 113; y++) {
    const a = Math.abs((y - Y_MID) / 56.5);
    const zc = Math.round(bowSpineZ(y));

    if (a > 0.85) {
      // Carved bone & dark-horn recurve nocks (y = 0..8 and y = 105..113)
      const tipFrac = (a - 0.85) / 0.15; // 0 at collar -> 1 at extreme tip
      const halfX = tipFrac > 0.65 ? 1 : 2;
      const zSpan = tipFrac > 0.72 ? 2 : 3;
      for (let dx = -halfX; dx <= halfX; dx++) {
        for (let dz = -1; dz <= zSpan - 1; dz++) {
          const isOuter = Math.abs(dx) === halfX && dz === zSpan - 1;
          if (isOuter && halfX >= 2) continue;
          let col = PAL.boneMid;
          if (tipFrac > 0.55) col = PAL.boneIvory;
          else if (dz <= 0) col = PAL.hornDark;
          g.set(CX + dx, y, zc + dz, col, 'plaster');
        }
      }

      // Jade-cyan wind-binding collar where horn nock meets steel wing-bone
      if (y === 9 || y === 10 || y === 103 || y === 104) {
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -1; dz <= 2; dz++) {
            const col = (y === 9 || y === 104) ? PAL.windJade : PAL.bronzeGold;
            g.set(CX + dx, y, zc + dz, col, (y === 9 || y === 104) ? 'emissive_rune' : 'brass');
          }
        }
      }
      continue;
    }

    if (a <= 0.18) {
      // Central riser core (y = 47..66): forged steel spine wrapped in leather grip
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const isGrip = y >= 49 && y <= 63;
          if (isGrip) {
            const spiral = ((y + dx + dz) % 4 === 0) ? PAL.leatherWarm : PAL.leatherDark;
            g.set(CX + dx, y, zc + dz, spiral, 'fur');
          } else {
            const col = dz >= 1 ? PAL.steelBright : PAL.steelMid;
            g.set(CX + dx, y, zc + dz, col, 'forged_metal');
          }
        }
      }
      continue;
    }

    // Working upper & lower limbs: forged-steel wing-bone spine + layered slate pinion backing
    const limbT = (a - 0.18) / 0.67; // 0 near riser -> 1 near horn nock
    const halfX = limbT < 0.45 ? 3 : 2;
    const zBack = -1;
    const zFront = limbT < 0.6 ? 3 : 2;

    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = zBack; dz <= zFront; dz++) {
        if (Math.abs(dx) === halfX && (dz === zBack || dz === zFront)) continue;
        if (dz <= 0) {
          // Inner forged-steel wing-bone structural rib
          const steelCol = Math.abs(dx) <= 1 ? PAL.steelBright : PAL.steelDark;
          g.set(CX + dx, y, zc + dz, steelCol, 'forged_metal');
        } else if (dz === 1) {
          // Wind-rune inlaid mid-channel along the wing spine
          const isRune = Math.abs(dx) === 0 && (y % 5 === 0 || y % 5 === 1);
          const col = isRune ? PAL.windJade : (Math.abs(dx) <= 1 ? PAL.windTeal : PAL.featherDeep);
          g.set(CX + dx, y, zc + dz, col, isRune ? 'emissive_rune' : 'feather');
        } else {
          // Outer slate-grey carapace/feather base
          const col = Math.abs(dx) === 0 ? PAL.featherLight : PAL.featherMid;
          g.set(CX + dx, y, zc + dz, col, 'feather');
        }
      }
    }
  }
}

function sculptPinionFeatherVanes(g) {
  // 7 overlapping sculpted hard-pinion feather blades on each limb (symmetrical upper & lower)
  const offsets = [13, 19, 25, 31, 37, 42, 46];
  for (const dir of [-1, 1]) {
    for (let i = 0; i < offsets.length; i++) {
      const yRoot = Math.round(Y_MID + dir * offsets[i]);
      const bladeLen = i < 4 ? 8 : 6;
      const wingSpread = i < 3 ? 6 : (i < 5 ? 5 : 4);

      for (let s = 0; s < bladeLen; s++) {
        const y = yRoot + dir * s;
        if (y < 6 || y > 107) continue;
        const zc = Math.round(bowSpineZ(y));
        const frac = s / Math.max(1, bladeLen - 1);
        const zFwd = zc + 2 + Math.round((1 - frac * 0.45) * 3.5);
        const halfW = Math.max(2, Math.round(wingSpread * (1 - frac * 0.55)));

        // Left & right swept feather vanes flaring around the forward wing-bone
        for (let side of [-1, 1]) {
          for (let w = 1; w <= halfW; w++) {
            const x = CX + side * w;
            if (x < 1 || x >= W - 1) continue;
            const sweepBack = Math.floor(w * 0.65);
            const z = zFwd - sweepBack;
            let col = PAL.featherMid;
            let mk = 'feather';
            if (w === 1) col = PAL.featherLight;
            else if (w === halfW) {
              col = frac > 0.65 ? PAL.windJade : PAL.featherEdge;
              if (frac > 0.65) mk = 'emissive_rune';
            } else if (frac < 0.25) col = PAL.featherDark;
            g.set(x, y, z, col, mk);
            g.set(x, y, z - 1, w === halfW ? PAL.featherDeep : PAL.featherDark, 'feather');
          }
        }

        // Raised forward central feather rachis crest
        const rachisCol = frac > 0.72 ? PAL.windJade : (frac > 0.35 ? PAL.featherEdge : PAL.steelBright);
        const rachisMat = frac > 0.72 ? 'emissive_rune' : (frac > 0.35 ? 'feather' : 'forged_metal');
        g.set(CX, y, zFwd, rachisCol, rachisMat);
        g.set(CX, y, zFwd - 1, PAL.featherLight, 'feather');
        if (s <= 2) {
          // Solid root bridge into the limb core
          for (let z = zc + 1; z <= zFwd; z++) {
            g.set(CX, y, z, PAL.steelMid, 'forged_metal');
          }
        }
      }
    }
  }
}

function sculptHawkBeakRiserGuard(g) {
  // Bronze limb-to-riser transition collars (y = 45..48 and y = 64..67)
  for (const bandY of [45, 46, 47, 48, 64, 65, 66, 67]) {
    const zc = Math.round(bowSpineZ(bandY));
    const isTrim = bandY === 45 || bandY === 48 || bandY === 64 || bandY === 67;
    const col = isTrim ? PAL.bronzeGold : PAL.bronzeDark;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -2; dz <= 3; dz++) {
        if (Math.abs(dx) === 3 && (dz === -2 || dz === 3)) continue;
        g.set(CX + dx, bandY, zc + dz, col, 'brass');
      }
    }
  }

  // Sculpted forward hawk-head & hooked eagle-beak arrow guard (y = 53..66, jutting +Z)
  for (let y = 53; y <= 66; y++) {
    const zc = Math.round(bowSpineZ(y));
    const t = (y - 53) / 13;
    const beakProj = Math.round(Math.sin(t * Math.PI) * 8.5) + 2;
    const halfX = y >= 56 && y <= 63 ? 3 : 2;

    for (let dz = 1; dz <= beakProj; dz++) {
      const taper = Math.max(1, Math.round(halfX * (1 - (dz / (beakProj + 2)) * 0.75)));
      for (let dx = -taper; dx <= taper; dx++) {
        const isTip = dz >= beakProj - 1;
        const isCrest = dx === 0 && dz >= 3;
        let col = PAL.steelMid;
        if (isTip) col = PAL.bronzeGold;
        else if (isCrest) col = PAL.steelBright;
        else if (Math.abs(dx) === taper) col = PAL.steelDark;
        g.set(CX + dx, y, zc + dz, col, isTip ? 'brass' : 'forged_metal');
      }
    }

    // Hooked downward hawk beak tip at upper prow (y = 57..62)
    if (y >= 57 && y <= 61) {
      const zTip = zc + beakProj;
      g.set(CX, y - 1, zTip, PAL.bronzeGold, 'brass');
      g.set(CX, y - 2, zTip, PAL.bronzeDark, 'brass');
    }
  }

  // Inlaid jade-cyan hawk eyes on both sides of the sculpted riser head
  const zEye = Math.round(bowSpineZ(60)) + 4;
  for (const side of [-1, 1]) {
    g.set(CX + side * 3, 60, zEye, PAL.windJade, 'emissive_rune');
    g.set(CX + side * 3, 61, zEye, PAL.windTeal, 'emissive_rune');
    g.set(CX + side * 3, 60, zEye - 1, PAL.bronzeGold, 'brass');
  }

  // Gilded bronze hawk-claw arrow rest shelf on the right (+X) cheek at y = 57..59
  const zShelf = Math.round(bowSpineZ(58)) + 2;
  for (let dx = 2; dx <= 5; dx++) {
    g.set(CX + dx, 57, zShelf, PAL.bronzeGold, 'brass');
    g.set(CX + dx, 57, zShelf + 1, PAL.bronzeDark, 'brass');
    g.set(CX + dx, 58, zShelf, PAL.bronzeGold, 'brass');
  }
  // Upturned claw tip keeping the arrow seated
  g.set(CX + 5, 59, zShelf, PAL.bronzeGold, 'brass');
  g.set(CX + 5, 59, zShelf + 1, PAL.windJade, 'emissive_rune');
}

function sculptBowstringAndNockBridges(g) {
  // Lower & upper carved string-loop bridges anchoring the bowstring cleanly into both horn nocks
  for (const tipY of [4, 109]) {
    const zTip = Math.round(bowSpineZ(tipY));
    const z0 = Math.min(Z_STRING, zTip);
    const z1 = Math.max(Z_STRING, zTip);
    for (let z = z0; z <= z1; z++) {
      g.set(CX, tipY, z, PAL.stringSinew, 'fabric');
      g.set(CX, tipY + (tipY < 50 ? 1 : -1), z, z <= Z_STRING + 2 ? PAL.stringSinew : PAL.hornDark, z <= Z_STRING + 2 ? 'fabric' : 'plaster');
    }
    // Wind-sinew loop wrapping around the nock groove
    for (let dx = -1; dx <= 1; dx++) {
      g.set(CX + dx, tipY, Z_STRING, PAL.windJade, 'emissive_rune');
    }
  }

  // Taut vertical wind-sinew bowstring from lower nock (y = 4) to upper nock (y = 109)
  for (let y = 4; y <= 109; y++) {
    const isServing = y >= 51 && y <= 63;
    const isNockRing = y === 57 || y === 58;
    if (isNockRing) {
      g.set(CX, y, Z_STRING, PAL.bronzeGold, 'brass');
      g.set(CX, y, Z_STRING + 1, PAL.bronzeGold, 'brass');
    } else if (isServing) {
      g.set(CX, y, Z_STRING, PAL.stringServe, 'fabric');
      g.set(CX, y, Z_STRING + 1, PAL.stringServe, 'fabric');
    } else {
      g.set(CX, y, Z_STRING, PAL.stringSinew, 'fabric');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const baseGrid = grid(W, H, D, VS);
  baseGrid.materialKeys = ['feather'];
  baseGrid._matIndexByKey = new Map([['feather', 1]]);
  const g = _w7CraftPaint(baseGrid, 'feather');

  sculptCoreLimbsAndNocks(g);
  sculptPinionFeatherVanes(g);
  sculptHawkBeakRiserGuard(g);
  sculptBowstringAndNockBridges(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'feather') {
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

export const entryId = 'c6_mhg_wep_gale_hawk_bow';
