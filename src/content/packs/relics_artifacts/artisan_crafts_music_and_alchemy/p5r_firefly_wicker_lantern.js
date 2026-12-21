/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_firefly_wicker_lantern.js
 * Phase 5 Wave P5A13 Craft - c8_art_firefly_wicker_lantern (萤火藤编提灯 / Firefly Wicker Lantern).
 * High-precision hard-surface micro-voxel artisan woven wicker hand-lantern sculpted at 1/100m
 * (0.01m) grain: turned hardwood circular base resting stably on y = 0 with a riveted forged-brass
 * collar, warp-and-weft interlaced hard warm-brown wicker openwork cage with genuinely pierced
 * lattice windows (`g.clear()`), an interior forged-brass multi-branch cradle holding a cluster of
 * glowing warm-yellow and emerald-lime firefly crystal orbs (`emissive_rune` + `translucent_crystal`),
 * a stepped ventilated forged-brass crown cap (`g.clear()` vents), and an arched forged-brass
 * carrying handle with a turned wood grip (`metallic_forged`), zero pedestal, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_firefly_wicker_lantern';
export const id = entryId;

const VS = 1 / 100; // 0.01m per voxel
const DIM_X = 36;
const DIM_Y = 58;
const DIM_Z = 36;

const CX = 18;
const CZ = 18;

const SIZE_M = Object.freeze([0.31, 0.57, 0.31]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'relic', 'wicker_lantern', 'firefly_light', 'portable']),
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
  style: 'artisan_wicker_craft',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Turned walnut/cedar circular wood base & top handle grip
  woodDeep: 0x3b2314,
  woodMid: 0x5c3720,
  woodLight: 0x7d4e2d,

  // Woven hard rattan & wicker strips (warm chestnut to honey reed)
  wickerDark: 0x6b4423,
  wickerUmber: 0x87582e,
  wickerMid: 0xa8713e,
  wickerWarm: 0xc48b52,
  wickerHoney: 0xdca86e,
  wickerReed: 0xecd09e,

  // Forged brass crown cap, base hoop, inner cradle & carrying bail (metallic_forged)
  brassDark: 0x5e431a,
  bronzeTrim: 0x784f21,
  brassMid: 0x996d28,
  brassGold: 0xc79638,
  brassBright: 0xebcb6c,

  // Luminous warm-yellow & emerald-lime firefly crystal orbs (emissive_rune / translucent_crystal)
  fireflyWhite: 0xfefce8,
  fireflyGold: 0xfde047,
  fireflyAmber: 0xf59e0b,
  fireflyLime: 0xa3e635,
  fireflyEmerald: 0x34d399,
  fireflyTeal: 0x059669,
});

// Lantern belly radius profile from base rim (y=5) to crown collar (y=39)
function cageRadius(y) {
  const u = Math.max(0, Math.min(1, (y - 5) / 34));
  // Swells smoothly to a warm oval lantern silhouette peaking at u=0.45
  return 10.6 + Math.sin(u * Math.PI) * 4.2 - u * 1.4;
}

function paintOrb(g, cx, cy, cz, rad, isLime) {
  const r = Math.ceil(rad);
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dy, dz) / rad;
        if (d > 1.0) continue;
        const px = Math.round(cx) + dx;
        const py = Math.round(cy) + dy;
        const pz = Math.round(cz) + dz;
        if (py < 0 || !g.inBounds(px, py, pz)) continue;

        if (d < 0.48) {
          g.set(px, py, pz, PAL.fireflyWhite, 'emissive_rune');
        } else if (d < 0.78) {
          g.set(px, py, pz, isLime ? PAL.fireflyLime : PAL.fireflyGold, 'emissive_rune');
        } else {
          const outerCol = isLime
            ? (((px + py + pz) & 1) === 0 ? PAL.fireflyEmerald : PAL.fireflyTeal)
            : (((px + py + pz) & 1) === 0 ? PAL.fireflyAmber : PAL.fireflyGold);
          g.set(px, py, pz, outerCol, 'translucent_crystal');
        }
      }
    }
  }
}

function paintLine(g, p0, p1, rad, col, mat) {
  const steps = Math.max(8, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2));
  const r = Math.ceil(rad);
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const fx = p0[0] + (p1[0] - p0[0]) * u;
    const fy = p0[1] + (p1[1] - p0[1]) * u;
    const fz = p0[2] + (p1[2] - p0[2]) * u;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const px = Math.round(fx) + dx;
          const py = Math.round(fy) + dy;
          const pz = Math.round(fz) + dz;
          if (py >= 0 && g.inBounds(px, py, pz)) {
            g.set(px, py, pz, col, mat);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. TURNED HARDWOOD CIRCULAR BASE & RIVETED BRASS COLLAR (y = 0..6)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rOuter = y === 0 ? 11.4 : (y <= 2 ? 12.2 : (y <= 4 ? 11.6 : 11.2));
    const rMax = Math.ceil(rOuter) + 1;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const ang = Math.atan2(dz, dx);
        if (y === 0 && r < 6.5) {
          // Slight recessed wooden base underside
          g.clear(px, y, pz);
          continue;
        }
        if (y >= 4 && y <= 5 && r >= rOuter - 1.4) {
          // Forged brass base clamping hoop with brass rivets
          const isRivet = y === 5 && (Math.abs(Math.sin(ang * 6)) > 0.92);
          g.set(px, y, pz, isRivet ? PAL.brassBright : (y === 5 ? PAL.brassGold : PAL.brassMid), 'metallic_forged');
        } else if (y === 6) {
          if (r >= rOuter - 1.8) {
            g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.wickerUmber : PAL.wickerDark, 1);
          } else if (r <= 5.5) {
            // Inner brass reflector dish supporting the central firefly cradle
            g.set(px, y, pz, r < 3.0 ? PAL.brassBright : PAL.brassGold, 'metallic_forged');
          } else {
            g.set(px, y, pz, PAL.woodMid, 1);
          }
        } else {
          // Turned walnut wood grain rings
          const isGrain = ((Math.round(r * 1.4) + y) & 1) === 0;
          const col = y === 0
            ? PAL.woodDeep
            : (r > rOuter - 1.3 ? (isGrain ? PAL.woodLight : PAL.woodMid) : PAL.woodDeep);
          g.set(px, y, pz, col, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. WARP-AND-WEFT INTERLACED HARD-WICKER OPENWORK CAGE (y = 6..38)
  // =========================================================================
  // First ensure interior volume is open; build 12 curved vertical warp ribs + 7 woven weft hoops
  const NUM_WARPS = 12;
  const WEFT_YS = [9, 14, 19, 24, 29, 34, 37];

  // 2a. 12 Vertical curved rattan warp ribs (sweeping from base collar y=6 to crown y=39)
  for (let w = 0; w < NUM_WARPS; w += 1) {
    const baseAng = (w / NUM_WARPS) * Math.PI * 2;
    for (let y = 6; y <= 39; y += 0.5) {
      // Gentle helical twist (10 deg over full height) for artisanal hand-woven organic beauty
      const u = (y - 6) / 33;
      const ang = baseAng + Math.sin(u * Math.PI) * 0.08;
      const rad = cageRadius(y);
      const cx = CX + Math.cos(ang) * rad;
      const cz = CZ + Math.sin(ang) * rad;

      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > 1.15) continue;
          const px = Math.round(cx) + dx;
          const py = Math.round(y);
          const pz = Math.round(cz) + dz;
          if (!g.inBounds(px, py, pz)) continue;
          const isOuter = Math.hypot(px - CX, pz - CZ) >= rad;
          const col = isOuter
            ? (((py + w) & 2) === 0 ? PAL.wickerHoney : PAL.wickerWarm)
            : (((py + w) & 1) === 0 ? PAL.wickerMid : PAL.wickerUmber);
          g.set(px, py, pz, col, 1);
        }
      }
    }
  }

  // 2b. 7 Woven horizontal rattan weft hoops (alternating over-under weave depth across warp ribs)
  for (let hi = 0; hi < WEFT_YS.length; hi += 1) {
    const hy = WEFT_YS[hi];
    const baseR = cageRadius(hy);
    const segs = 96;
    for (let s = 0; s < segs; s += 1) {
      const ang = (s / segs) * Math.PI * 2;
      // Over-under basketry wave offset relative to the 12 warp ribs
      const weavePhase = ang * (NUM_WARPS * 0.5) + (hi % 2 === 0 ? 0 : Math.PI * 0.5);
      const rWeave = baseR + Math.cos(weavePhase) * 0.55;
      const cx = CX + Math.cos(ang) * rWeave;
      const cz = CZ + Math.sin(ang) * rWeave;

      for (let dy = -1; dy <= 0; dy += 1) {
        const px = Math.round(cx);
        const py = hy + dy;
        const pz = Math.round(cz);
        if (!g.inBounds(px, py, pz)) continue;
        const col = dy === 0
          ? (Math.cos(weavePhase) > 0.2 ? PAL.wickerReed : PAL.wickerWarm)
          : PAL.wickerDark;
        g.set(px, py, pz, col, 1);
      }
    }
  }

  // Explicitly clear open interior core of the cage (y = 7..37) so all woven windows are crisply pierced
  for (let y = 7; y <= 37; y += 1) {
    const rClear = cageRadius(y) - 2.2;
    const rMax = Math.ceil(rClear);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        if (Math.hypot(dx, dz) < rClear) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // =========================================================================
  // 3. INTERIOR FORGED-BRASS CRADLE & GLOWING FIREFLY CRYSTAL CLUSTER (y = 6..32)
  // =========================================================================
  // Central slender forged-brass vertical perch rising from the base dish up into the crown cap
  for (let y = 6; y <= 39; y += 1) {
    const rStem = y <= 8 || y >= 37 ? 1.5 : 0.9;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) <= rStem) {
          g.set(CX + dx, y, CZ + dz, (y & 2) === 0 ? PAL.brassGold : PAL.brassDark, 'metallic_forged');
        }
      }
    }
  }

  // Radiating brass filigree cradle prongs connecting each glowing firefly orb solidly to the central stem
  const fireflies = [
    { pos: [CX, 22, CZ], rad: 3.4, lime: false },          // Sovereign warm-gold central firefly core
    { pos: [CX + 5, 16, CZ + 3], rad: 2.5, lime: true },   // Lower front-right emerald-lime firefly orb
    { pos: [CX - 5, 18, CZ + 4], rad: 2.3, lime: false },  // Mid front-left honey-gold firefly orb
    { pos: [CX + 4, 27, CZ - 4], rad: 2.4, lime: true },   // Upper rear-right chartreuse firefly orb
    { pos: [CX - 5, 28, CZ - 3], rad: 2.2, lime: false },  // Upper rear-left warm-amber firefly orb
    { pos: [CX + 1, 13, CZ - 5], rad: 2.1, lime: true },   // Lower rear emerald firefly orb
    { pos: [CX - 2, 31, CZ + 4], rad: 2.0, lime: true },   // High front-left glowing lime firefly orb
  ];

  for (const ff of fireflies) {
    const [fx, fy, fz] = ff.pos;
    if (fx !== CX || fz !== CZ) {
      // Forged brass cradle arm connecting central stem to orb underside
      paintLine(g, [CX, Math.max(7, fy - 3), CZ], [fx, fy - 1, fz], 0.85, PAL.brassMid, 'metallic_forged');
    }
    paintOrb(g, fx, fy, fz, ff.rad, ff.lime);
  }

  // =========================================================================
  // 4. STEPPED VENTILATED FORGED-BRASS CROWN CAP (y = 38..46)
  // =========================================================================
  for (let y = 38; y <= 46; y += 1) {
    const rOuter = y === 38 ? 10.6 : (y <= 40 ? 11.4 : (y <= 42 ? 9.2 : (y <= 44 ? 6.6 : 3.5)));
    const rMax = Math.ceil(rOuter) + 1;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const ang = Math.atan2(dz, dx);
        // Pierced heat-vent slots around the upper brass chimney collar (y = 43, r > 3.8)
        if (y === 43 && r > 3.8 && r < rOuter - 0.5 && Math.abs(Math.sin(ang * 4)) < 0.45) {
          g.clear(px, y, pz);
          continue;
        }
        const isRim = r >= rOuter - 1.2;
        const isRivet = (y === 39 || y === 41) && isRim && Math.abs(Math.sin(ang * 6)) > 0.92;
        const col = isRivet
          ? PAL.brassBright
          : (y === 40 || y === 46 ? PAL.brassBright : (isRim ? PAL.brassGold : PAL.bronzeTrim));
        g.set(px, y, pz, col, 'metallic_forged');
      }
    }
  }
  // Tiny finial knob atop crown cap
  g.set(CX, 47, CZ, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 5. ARCHED FORGED-BRASS CARRYING HANDLE WITH TURNED WOOD GRIP (y = 40..55)
  // =========================================================================
  // Twin side mounting lugs bolted to the brass crown rim at x = CX +/- 11
  for (const side of [-1, 1]) {
    g.box(CX + side * 9, 40, CZ - 1, CX + side * 12, 42, CZ + 1, PAL.brassGold, 'metallic_forged');
  }
  // Semicircular forged-brass carrying bail rising smoothly from x = CX - 11 to x = CX + 11 (y = 42..55)
  const bailSteps = 64;
  for (let s = 0; s <= bailSteps; s += 1) {
    const ang = (s / bailSteps) * Math.PI; // 0 = right lug (+X), PI = left lug (-X)
    const bx = CX + Math.cos(ang) * 11.4;
    const by = 42.0 + Math.sin(ang) * 13.0;
    const isGrip = ang > Math.PI * 0.36 && ang < Math.PI * 0.64;
    const rTube = isGrip ? 1.65 : 1.05;
    const r = Math.ceil(rTube);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > rTube * rTube) continue;
          const px = Math.round(bx) + dx;
          const py = Math.round(by) + dy;
          const pz = CZ + dz;
          if (py < 0 || !g.inBounds(px, py, pz)) continue;
          if (isGrip) {
            // Turned hardwood grip sleeve wrapped at the crown of the carrying handle
            const isRing = Math.abs(Math.round(bx) - CX) === 4;
            g.set(
              px,
              py,
              pz,
              isRing ? PAL.brassBright : (dy >= 0 ? PAL.woodLight : PAL.woodDeep),
              isRing ? 'metallic_forged' : 1
            );
          } else {
            g.set(px, py, pz, dy >= 0 ? PAL.brassBright : PAL.brassMid, 'metallic_forged');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '萤火藤编提灯',
  nameEn: 'Firefly Wicker Lantern',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
export const kineticParts = Object.freeze([]);
