/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_bellows_reed_accordion.js
 * Phase 4 Part B Craft - c8_art_bellows_reed_accordion (风箱手风琴 / Folded-Bellows Brass-Reed Accordion).
 * High-precision portable master-luthier musical instrument sculpted at 1/80m (0.0125m) grain
 * for 1.75m human scale (~0.51m wide x 0.38m tall): varnished cherrywood bass and treble frames
 * with walnut edge trim, six-pleat crimson-leather and parchment-lined sheepskin bellows capped
 * with silvered metal corner protectors (`metallic_forged`), left-hand stitched leather wrist
 * strap and 3x7 Stradella pearl/ebony bass button matrix, openwork brushed-silver and brass
 * treble acoustic grille over crimson felt, and a projecting mother-of-pearl and ebony piano
 * treble keyboard resting directly on four brass instrument feet (minY = 0, groundOffsetY = 0,
 * zero display stand or pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_bellows_reed_accordion';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 46;
const DIM_Y = 34;
const DIM_Z = 24;

const SIZE_M = Object.freeze([0.525, 0.375, 0.2375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'accordion', 'music', 'artisan', 'portable']),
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
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'instrument',
  style: 'artisan_luthier',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '风箱手风琴',
  nameEn: 'Folded-Bellows Brass-Reed Accordion',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Varnished cherrywood & walnut casing
  walnutDark: 0x3b2216,
  cherryDeep: 0x5c231a,
  cherryMid: 0x853526,
  cherryBright: 0xad4a34,

  // Multi-pleated crimson leather & parchment sheepskin bellows
  bellowsDeep: 0x451219,
  bellowsCrimson: 0x8f1f2b,
  bellowsBright: 0xb82e3b,
  parchmentGold: 0xd9b982,
  velvetRed: 0x6e1422,

  // Stitched leather wrist strap
  leatherDark: 0x261812,
  leatherMid: 0x472d20,
  leatherEdge: 0x6b4530,

  // Mother-of-pearl & ebony keys/buttons
  pearlCream: 0xe6dfd0,
  pearlWhite: 0xf7f4eb,
  ebonyDark: 0x1c1b22,
  ebonySheen: 0x383642,

  // Brushed silver acoustic grille & bellows corner protectors (metallic_forged)
  silverDark: 0x8794a6,
  silverBright: 0xd6e0eb,

  // Hammered brass reed trims, feet, clasps & buckles (metallic_forged)
  brassDark: 0x7d571e,
  brassMid: 0xba8732,
  brassBright: 0xe8bc5a,
});

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'wood', thick = false) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let prevX = Math.round(x0);
  let prevY = Math.round(y0);
  let prevZ = Math.round(z0);
  const stamp = (x, y, z) => {
    g.set(x, y, z, col, mat);
    if (thick) {
      g.set(x, y, z + 1, col, mat);
      g.set(x, y + 1, z, col, mat);
    }
  };
  stamp(prevX, prevY, prevZ);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== prevX) {
      stamp(nx, prevY, prevZ);
      prevX = nx;
    }
    if (ny !== prevY) {
      stamp(prevX, ny, prevZ);
      prevY = ny;
    }
    if (nz !== prevZ) {
      stamp(prevX, prevY, nz);
      prevZ = nz;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. FOUR INTEGRATED BRASS INSTRUMENT FEET (y = 0..1, minY = 0, no stand)
  // =========================================================================
  for (const fx of [7, 11, 32, 36]) {
    for (const fz of [6, 17]) {
      g.set(fx, 0, fz, PAL.ebonyDark, 'wood');
      g.box(fx, 1, fz, fx, 1, fz, PAL.brassBright, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. LEFT CHERRYWOOD BASS HOUSING, STRADELLA BUTTONS & WRIST STRAP
  //    (x = 5..12, y = 1..29, z = 4..19)
  // =========================================================================
  for (let x = 5; x <= 12; x += 1) {
    for (let y = 1; y <= 29; y += 1) {
      for (let z = 4; z <= 19; z += 1) {
        // Beveled outer corners
        if ((x === 5 && (z === 4 || z === 19)) || ((y === 1 || y === 29) && (z === 4 || z === 19))) continue;
        const isTrim = y === 1 || y === 29 || x === 12 || z === 4 || z === 19;
        const isCornerCap = (x === 5 || x === 12) && (y <= 3 || y >= 27) && (z <= 6 || z >= 17);
        if (isCornerCap) {
          g.set(x, y, z, PAL.brassBright, 'metallic_forged');
        } else if (x === 12 && (y === 2 || y === 28 || z === 5 || z === 18)) {
          g.set(x, y, z, PAL.brassMid, 'metallic_forged');
        } else if (isTrim && (y === 1 || y === 29)) {
          g.set(x, y, z, PAL.walnutDark, 'wood');
        } else {
          const grain = (y * 2 + z * 3 + x) % 5;
          const col = grain === 0 ? PAL.cherryDeep : (grain === 3 ? PAL.cherryBright : PAL.cherryMid);
          g.set(x, y, z, col, 'wood');
        }
      }
    }
  }

  // Left-hand stitched leather bass wrist strap curving along -X side (x = 2..5)
  for (const sz of [10, 11, 12, 13]) {
    drawConnectedLine(g, 5, 6, sz, 2, 10, sz, PAL.leatherMid, 'wood', false);
    drawConnectedLine(g, 2, 10, sz, 2, 20, sz, sz === 10 || sz === 13 ? PAL.leatherEdge : PAL.leatherDark, 'wood', false);
    drawConnectedLine(g, 2, 20, sz, 5, 24, sz, PAL.leatherMid, 'wood', false);
  }
  // Brass strap anchor buckles on left housing
  g.box(4, 5, 10, 5, 7, 13, PAL.brassBright, 'metallic_forged');
  g.box(4, 23, 10, 5, 25, 13, PAL.brassBright, 'metallic_forged');

  // 3 x 7 Stradella bass button matrix on front face (z = 20, x = 6..10, y = 5..25)
  for (let row = 0; row < 7; row += 1) {
    const by = 6 + row * 3;
    for (let colIdx = 0; colIdx < 3; colIdx += 1) {
      const bx = 6 + colIdx * 2;
      const isMarked = (row === 3 && colIdx === 1) || (row === 1 && colIdx === 0) || (row === 5 && colIdx === 2);
      g.set(bx, by, 20, isMarked ? PAL.ebonyDark : ((row + colIdx) % 2 === 0 ? PAL.pearlWhite : PAL.pearlCream), 'wood');
    }
  }
  // Two brass bass register switches near inner edge
  g.box(11, 11, 20, 11, 13, 20, PAL.brassBright, 'metallic_forged');
  g.box(11, 16, 20, 11, 18, 20, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 3. MULTI-PLEATED CRIMSON & PARCHMENT SHEEPSKIN BELLOWS (x = 13..30)
  // =========================================================================
  for (let x = 13; x <= 30; x += 1) {
    const idx = x - 13;
    const phase = idx % 3; // 0 = outer ridge peak, 1 = inner valley, 2 = fold slope
    const inset = phase === 0 ? 0 : (phase === 1 ? 2 : 1);
    // Subtle natural fan arch across the top of the bellows
    const fanLift = Math.round(Math.sin((idx / 17) * Math.PI) * 1.4);
    const yMin = 2 + inset;
    const yMax = 28 - inset + fanLift;
    const zMin = 5 + inset;
    const zMax = 18 - inset;

    for (let y = yMin; y <= yMax; y += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const isShell = y === yMin || y === yMax || z === zMin || z === zMax;
        if (!isShell && x > 13 && x < 30) {
          // Keep solid interior for airtight bellows structure without excess inner faces
          g.set(x, y, z, PAL.bellowsDeep, 'wood');
          continue;
        }
        const isPeakCorner = phase === 0 && (y <= yMin + 1 || y >= yMax - 1) && (z <= zMin + 1 || z >= zMax - 1);
        if (isPeakCorner) {
          // Silvered metal bellows corner protectors (metallic_forged)
          g.set(x, y, z, PAL.silverBright, 'metallic_forged');
        } else if (phase === 0) {
          g.set(x, y, z, (y === yMax || z === zMax) ? PAL.bellowsBright : PAL.bellowsCrimson, 'wood');
        } else if (phase === 1) {
          // Warm parchment-lined deep valley folds
          g.set(x, y, z, (y === yMax || z === zMax) ? PAL.parchmentGold : PAL.bellowsDeep, 'wood');
        } else {
          g.set(x, y, z, PAL.bellowsCrimson, 'wood');
        }
      }
    }
  }

  // Top & bottom bellows brass clasp straps bridging across the frames (y = 29, y = 1)
  g.box(12, 29, 11, 14, 29, 12, PAL.leatherDark, 'wood');
  g.set(13, 29, 11, PAL.brassBright, 'metallic_forged');
  g.box(29, 29, 11, 31, 29, 12, PAL.leatherDark, 'wood');
  g.set(30, 29, 11, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 4. RIGHT CHERRYWOOD TREBLE HOUSING & OPENWORK ACOUSTIC GRILLE
  //    (x = 31..38, y = 1..29, z = 4..19)
  // =========================================================================
  for (let x = 31; x <= 38; x += 1) {
    for (let y = 1; y <= 29; y += 1) {
      for (let z = 4; z <= 19; z += 1) {
        if ((x === 38 && (z === 4 || z === 19)) || ((y === 1 || y === 29) && (z === 4 || z === 19))) continue;
        const isCornerCap = (x === 31 || x === 38) && (y <= 3 || y >= 27) && (z <= 6 || z >= 17);
        const isGrilleBacking = z === 19 && x >= 32 && x <= 36 && y >= 5 && y <= 25;
        if (isCornerCap) {
          g.set(x, y, z, PAL.brassBright, 'metallic_forged');
        } else if (isGrilleBacking) {
          // Crimson acoustic felt & glinting brass free-reed bars behind the grille
          const isReedBar = y % 4 === 0;
          g.set(x, y, z, isReedBar ? PAL.brassBright : PAL.velvetRed, isReedBar ? 'metallic_forged' : 'wood');
        } else if (x === 31 && (y === 2 || y === 28 || z === 5 || z === 18)) {
          g.set(x, y, z, PAL.brassMid, 'metallic_forged');
        } else if (y === 1 || y === 29) {
          g.set(x, y, z, PAL.walnutDark, 'wood');
        } else {
          const grain = (y * 2 + z * 3 + x) % 5;
          const col = grain === 0 ? PAL.cherryDeep : (grain === 3 ? PAL.cherryBright : PAL.cherryMid);
          g.set(x, y, z, col, 'wood');
        }
      }
    }
  }

  // Ornate openwork brushed-silver & brass sound grille (z = 20, x = 32..36, y = 4..26)
  for (let y = 4; y <= 26; y += 1) {
    for (let x = 32; x <= 36; x += 1) {
      const isBorder = x === 32 || x === 36 || y === 4 || y === 26;
      const isDiamond = ((x + y) % 3 === 0) || ((x - y + 30) % 3 === 0);
      if (isBorder) {
        g.set(x, y, 20, (y === 4 || y === 26) ? PAL.brassBright : PAL.silverDark, 'metallic_forged');
      } else if (isDiamond) {
        g.set(x, y, 20, PAL.silverBright, 'metallic_forged');
      }
    }
  }

  // Five treble register coupler tabs between grille & keyboard (x = 37, z = 20)
  for (const ry of [9, 12, 15, 18, 21]) {
    g.set(37, ry, 20, ry === 15 ? PAL.brassBright : PAL.pearlWhite, ry === 15 ? 'metallic_forged' : 'wood');
    g.set(37, ry + 1, 20, PAL.ebonyDark, 'wood');
  }

  // =========================================================================
  // 5. PROJECTING MOTHER-OF-PEARL & EBONY PIANO TREBLE KEYBOARD
  //    (x = 38..43, y = 3..27, z = 12..21)
  // =========================================================================
  // Stepped cherrywood & walnut keybed backing
  for (let x = 38; x <= 42; x += 1) {
    for (let y = 3; y <= 27; y += 1) {
      for (let z = 12; z <= 18; z += 1) {
        const isEdge = y === 3 || y === 27 || z === 12;
        g.set(x, y, z, isEdge ? PAL.walnutDark : PAL.cherryMid, 'wood');
      }
    }
  }
  // Brass trim strip framing top and bottom of the keyboard
  g.box(38, 3, 19, 43, 3, 20, PAL.brassBright, 'metallic_forged');
  g.box(38, 27, 19, 43, 27, 20, PAL.brassBright, 'metallic_forged');

  // 12 white mother-of-pearl keys (y = 4..26) with authentic 2-3 ebony black sharp/flat keys
  const sharpYs = new Set([6, 8, 12, 14, 16, 20, 22]);
  for (let y = 4; y <= 26; y += 1) {
    const isKeyGap = y % 2 === 1;
    const keyCol = isKeyGap ? PAL.pearlCream : PAL.pearlWhite;
    // White piano key body
    g.box(39, y, 18, 43, y, 20, keyCol, 'wood');
    if (isKeyGap) {
      g.set(43, y, 20, PAL.ebonySheen, 'wood');
    }
    // Raised ebony black sharp/flat keys on the inner two-thirds of the keybed
    if (sharpYs.has(y)) {
      g.box(39, y, 20, 41, y, 21, PAL.ebonyDark, 'wood');
      g.set(41, y, 21, PAL.ebonySheen, 'wood');
    }
  }

  // =========================================================================
  // 6. REAR BRASS SHOULDER-STRAP D-RINGS (z = 3, metallic_forged)
  // =========================================================================
  for (const sx of [8, 34]) {
    for (const sy of [5, 25]) {
      g.box(sx - 1, sy, 3, sx + 1, sy, 3, PAL.brassMid, 'metallic_forged');
      g.set(sx, sy, 3, PAL.brassBright, 'metallic_forged');
    }
  }

  // =========================================================================
  // 7. STRUCTURAL INTEGRITY PRUNE & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;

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
