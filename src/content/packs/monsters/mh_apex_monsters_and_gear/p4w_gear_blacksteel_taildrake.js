/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_blacksteel_taildrake.js
 * Phase 4 Wave P4A20 - c7_apex_gear_blacksteel_taildrake (黑钢断尾剑).
 *
 * Portable S-rank two-handed apex monster-forged greatsword sculpted at 1/80m lattice
 * (full length 1.55m, width 0.44m, depth 0.19m, grounded directly on its faceted
 * blacksteel tail-club pommel at y = 0 with no base or display pedestal):
 * - Broad asymmetric blacksteel tail-cleaver blade with 7 overlapping drake-tail armor
 *   plates along the left spine (-X), razor-honed serrated saw-tooth cleaver edge (+X),
 *   and incandescent volcanic slag-magma fuller vents (emissive_rune).
 * - Heavy winged anvil-and-jaw crossguard forged from riveted blacksteel and heat-darkened
 *   bronze collars (metallic_forged) framing a glowing molten core jewel.
 * - Two-handed crimson-umber drake-leather grip with sinew cross-lashing and a heavy
 *   spiked blacksteel tail-club counterweight pommel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_gear_blacksteel_taildrake';

const VS = 1 / 80;
const W = 42;
const H = 126;
const D = 22;
const CX = 21;
const CZ = 11;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greatsword', 'melee', 'monster_forged', 'apex_gear', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 1.55, 0.19]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 1.55, 0.19]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apex_greatsword',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  bsteelDeep: 0x181b21,
  bsteelDark: 0x272c36,
  bsteelMid: 0x3d4554,
  bsteelLight: 0x647085,
  steelSilver: 0xaeb9cc,
  steelEdge: 0xe6eef5,
  slagRed: 0xb52412,
  slagOrange: 0xf56218,
  slagGold: 0xffc947,
  bronzeDark: 0x5c4223,
  bronzeMid: 0x996d32,
  bronzeBright: 0xcfa14e,
  scaleChar: 0x241d1b,
  scaleIron: 0x4a3d38,
  boneSpur: 0xcfc3ad,
  hideDeep: 0x3d1810,
  hideMid: 0x6e2c18,
  hideStitch: 0xa65933,
});

function sculptTailClubPommelAndGrip(g) {
  // Faceted blacksteel tail-club counterweight pommel grounded flat at y = 0..9
  for (let y = 0; y <= 9; y++) {
    const r = y <= 1 ? 3 : (y <= 5 ? 5 : (y <= 7 ? 4 : 3));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r + 2) continue;
        const isOuter = Math.abs(dx) === r || Math.abs(dz) === r;
        if (y === 3 && isOuter && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
          g.set(CX + dx, y, CZ + dz, PAL.slagOrange, 'emissive_rune');
        } else if (y === 5 && isOuter && Math.abs(dx) === r) {
          g.set(CX + dx, y, CZ + dz, PAL.boneSpur, 'plaster');
        } else if (y >= 8) {
          const col = isOuter ? PAL.bronzeBright : PAL.bronzeDark;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        } else {
          const col = isOuter ? PAL.bsteelLight : (y <= 1 ? PAL.bsteelMid : PAL.bsteelDark);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Two-handed crimson-umber drake-leather grip (y = 10..33)
  for (let y = 10; y <= 33; y++) {
    const isRing = y === 10 || y === 21 || y === 22 || y === 32 || y === 33;
    const rx = isRing ? 3 : 2;
    const rz = isRing ? 3 : 2;
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if (Math.abs(dx) === rx && Math.abs(dz) === rz) continue;
        if (isRing) {
          const col = (Math.abs(dx) === rx || Math.abs(dz) === rz) ? PAL.bronzeMid : PAL.bronzeDark;
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        } else {
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.hideStitch : (spiral === 2 ? PAL.hideMid : PAL.hideDeep);
          g.set(CX + dx, y, CZ + dz, col, 'fur');
        }
      }
    }
  }
}

function sculptWingedAnvilCrossguard(g) {
  // Heavy winged blacksteel anvil-and-jaw crossguard (y = 34..43, spanning x = 4..38)
  for (let y = 34; y <= 43; y++) {
    const t = (y - 34) / 9;
    const halfX = y <= 36 ? 13 : (y <= 40 ? 17 : 11);
    for (let dx = -halfX; dx <= halfX; dx++) {
      const ax = Math.abs(dx);
      // Swept upward jaw-quillons at outer wings
      if (ax > 11 && y < 37) continue;
      if (ax > 14 && y < 38) continue;
      const halfZ = ax <= 6 ? 5 : (ax <= 12 ? 4 : 3);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        if (az === halfZ && (y === 34 || y === 43)) continue;
        if (ax === halfX && az === halfZ) continue;

        const isCenterJewel = ax <= 2 && az >= halfZ - 1 && y >= 36 && y <= 40;
        const isWingVent = ax >= 8 && ax <= 11 && az >= halfZ - 1 && y === 38;
        const isBronzeTrim = (y === 35 || y === 41) && az >= halfZ - 1 && ax <= 13;
        const isRivet = (ax === 5 || ax === 10) && (y === 36 || y === 40) && az === halfZ;

        if (isCenterJewel) {
          const jCol = (ax === 0 && y === 38) ? PAL.slagGold : (ax <= 1 && y >= 37 && y <= 39 ? PAL.slagOrange : PAL.slagRed);
          g.set(CX + dx, y, CZ + dz, jCol, 'emissive_rune');
        } else if (isWingVent) {
          g.set(CX + dx, y, CZ + dz, PAL.slagOrange, 'emissive_rune');
        } else if (isRivet) {
          g.set(CX + dx, y, CZ + dz, PAL.bronzeBright, 'brass');
        } else if (isBronzeTrim) {
          g.set(CX + dx, y, CZ + dz, PAL.bronzeMid, 'brass');
        } else if (ax >= 15 && y >= 39) {
          g.set(CX + dx, y, CZ + dz, PAL.boneSpur, 'plaster');
        } else {
          const isBevel = az === halfZ || y === 34 || y === 43 || ax === halfX;
          const col = isBevel ? PAL.bsteelLight : (t < 0.4 ? PAL.bsteelDeep : PAL.bsteelDark);
          g.set(CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
}

function sculptTailCleaverBlade(g) {
  // Broad asymmetric blacksteel tail-cleaver blade (y = 43..123, ~1.0m massive blade!)
  for (let y = 43; y <= 123; y++) {
    const t = (y - 43) / 80; // 0 at guard -> 1 at cleaved tip

    // Left (-X): armored drake-tail spine with slight flare toward upper weight belly
    const leftEdge = t < 0.78
      ? Math.round(-7.2 - 1.6 * Math.sin(t * Math.PI * 1.05))
      : Math.round(-8.4 * (1 - Math.pow((t - 0.78) / 0.22, 1.35)));

    // Right (+X): broad cleaver belly with serrated saw-teeth notches
    let rightBase = t < 0.74
      ? 8.5 + 3.2 * Math.sin(t * Math.PI * 1.1)
      : 10.6 * (1 - Math.pow((t - 0.74) / 0.26, 1.15));

    // Bold serrated tail-cleaver saw teeth along the cutting edge (y = 54..108)
    let sawTooth = 0;
    if (y >= 54 && y <= 108) {
      const toothCycle = (y - 54) % 9;
      if (toothCycle <= 2) sawTooth = toothCycle;
      else if (toothCycle <= 5) sawTooth = 5 - toothCycle;
      else sawTooth = -1; // crisp cleaver gullet notch
    }
    const rightEdge = Math.max(leftEdge + 2, Math.round(rightBase + sawTooth));

    for (let dx = leftEdge; dx <= rightEdge; dx++) {
      const frac = (dx - leftEdge) / Math.max(1, rightEdge - leftEdge); // 0 at armored spine -> 1 at razor edge

      // Cross-section thickness in Z: thick armored spine (halfZ=3..4), tapering to razor cutting edge (halfZ=0)
      let halfZ;
      if (frac > 0.86) halfZ = 0;
      else if (frac > 0.66) halfZ = 1;
      else if (frac > 0.28) halfZ = 2;
      else halfZ = t < 0.76 ? 3 : 2;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const az = Math.abs(dz);
        const x = CX + dx;
        const z = CZ + dz;

        // Overlapping drake-tail armor plates along left spine (frac <= 0.28)
        if (frac <= 0.28 && t < 0.86) {
          const plateBand = (y - 43) % 10;
          if (plateBand === 0) {
            g.set(x, y, z, PAL.scaleChar, 'scale');
          } else if (plateBand === 1 && az === halfZ) {
            g.set(x, y, z, PAL.bronzeMid, 'brass');
          } else if (dx === leftEdge && plateBand >= 4 && plateBand <= 7) {
            g.set(x, y, z, PAL.scaleIron, 'scale');
          } else {
            const col = az === halfZ ? PAL.bsteelMid : PAL.bsteelDeep;
            g.set(x, y, z, col, 'forged_metal');
          }
          continue;
        }

        // Glowing volcanic slag-magma fuller channel running down mid-blade cheeks
        if (frac > 0.30 && frac < 0.44 && y >= 47 && y <= 107 && az === halfZ) {
          const ventPulse = (y - 47) % 10;
          if (ventPulse <= 6) {
            const slagCol = (ventPulse === 3) ? PAL.slagGold : (ventPulse >= 2 && ventPulse <= 4 ? PAL.slagOrange : PAL.slagRed);
            g.set(x, y, z, slagCol, 'emissive_rune');
            continue;
          }
        }

        // Razor serrated silver-steel cutting edge & bevel
        if (frac > 0.86 || dx === rightEdge) {
          g.set(x, y, z, PAL.steelEdge, 'forged_metal');
        } else if (frac > 0.68) {
          const col = (y % 4 === 0 && az === halfZ) ? PAL.steelEdge : PAL.steelSilver;
          g.set(x, y, z, col, 'forged_metal');
        } else {
          // Forged blacksteel main flat with hammer-forged rib shading
          const col = az === halfZ ? PAL.bsteelMid : PAL.bsteelDark;
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }

    // Protruding osteoderm tail-spine spurs along the left (-X) armored spine
    if (y >= 48 && y <= 104) {
      const spurCycle = (y - 48) % 10;
      if (spurCycle >= 2 && spurCycle <= 5) {
        const reach = spurCycle <= 3 ? spurCycle - 1 : 6 - spurCycle;
        for (let s = 1; s <= reach; s++) {
          const x = CX + leftEdge - s;
          if (x < 0) continue;
          const col = s === reach ? PAL.boneSpur : PAL.bsteelLight;
          g.set(x, y, CZ, col, s === reach ? 'plaster' : 'forged_metal');
          if (s === 1) {
            g.set(x, y, CZ - 1, PAL.bsteelDark, 'forged_metal');
            g.set(x, y, CZ + 1, PAL.bsteelDark, 'forged_metal');
          }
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  sculptTailClubPommelAndGrip(g);
  sculptWingedAnvilCrossguard(g);
  sculptTailCleaverBlade(g);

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

export const entryId = 'c7_apex_gear_blacksteel_taildrake';
export const kineticParts = Object.freeze([]);
