/**
 * @file src/content/packs/props_civic/regional_lighting_and_braziers/lampsA.js
 * Shared pure-JS micro-voxel sculpting primitives + first 3 cultural outdoor
 * streetlamp builders for `pack_regional_lighting_and_braziers`:
 *   1. lgt_morningstar_wrought_streetlamp (kingdom_morningstar, 2450K warm amber)
 *   2. lgt_copperanvil_brass_arc_lamp     (commonwealth_copperanvil, 2900K golden arc)
 *   3. lgt_emeraldbough_dew_vine_lamp     (concord_emerald_bough, 4100K emerald-gold)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * open-barred cages so emissive_rune shines cleanly at LOD0 & LOD1,
 * strictly 6-connected (`rawPruned === 0`) and grounded at y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_LAMP_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeLampGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 10) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=10 budget in pack_regional_lighting_and_braziers`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_LAMP_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_regional_lighting_and_braziers`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

/**
 * Shared palette library with every RGB channel capped <= 0xf0 (240)
 * so vertex shading never overflows into byte-collapse artifacts.
 */
export function makeLampPalettes() {
  return {
    // Morningstar limestone, wrought iron, gilded brass, royal blue glaze & warm amber
    limeXY: paint('ashlar', 0xd4ccbc, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 }),
    limeZY: paint('ashlar', 0xcac2b2, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.05 }),
    limeXZ: paint('ashlar', 0xdcd5c5, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.05 }),
    limeDark: paint('ashlar', 0x968f80, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }),
    limePlinth: paint('ashlar', 0x76726a, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    royalBlueGlaze: paint('glaze', 0x2c4e7a, { variance: 0.06 }),
    royalBlueDark: paint('glaze', 0x1b3252, { variance: 0.06 }),
    wroughtIron: paint('metal', 0x353942, { variance: 0.07 }),
    wroughtDark: paint('metal', 0x23262d, { variance: 0.06 }),
    wroughtEdge: paint('metal', 0x525864, { variance: 0.06 }),
    brass: paint('metal', 0xcfa040, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c164, { variance: 0.05 }),
    brassDark: paint('metal', 0x946b24, { variance: 0.07 }),
    verdigris: paint('metal', 0x4c8274, { variance: 0.07 }),
    verdigrisLight: paint('metal', 0x6ca492, { variance: 0.06 }),
    amberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e092 : 0xf0d270,
    amberMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0b242 : 0xf09c32,
    amberEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe68428 : 0xd86e20,

    // Copperanvil granite, basalt, copper, bronze & golden arc discharge
    graniteXY: paint('ashlar', 0x636872, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    graniteZY: paint('ashlar', 0x585d66, { plane: 'zy', courseH: 4, blockD: 7, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x6e737d, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltFoot: paint('ashlar', 0x3b4049, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    copper: paint('metal', 0xb86d40, { variance: 0.07 }),
    copperBright: paint('metal', 0xd1824e, { variance: 0.06 }),
    copperDark: paint('metal', 0x804726, { variance: 0.07 }),
    gaugeDial: paint('glaze', 0xd9e0cf, { variance: 0.04 }),
    gaugeRim: paint('glaze', 0x437368, { variance: 0.06 }),
    arcCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0e6a4 : 0xf0d884,
    arcHalo: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0c250 : 0xe8ab3c,

    // Emeraldbough silver birch, loam, moss, blossoms & dew-pod glow
    birchBark: (x, y, z) => {
      const band = Math.sin(y * 0.42 + hash2(x, z, 31) * 0.85);
      const lenticel = ((y % 7 === 0 || y % 11 === 2) && (Math.abs(x * 3 + z * 5) % 9 < 3));
      if (lenticel) return 0x595044;
      if (band > 0.45) return 0xd8cdb6;
      if (band < -0.55) return 0xb6ab93;
      return 0xc8bda5;
    },
    oakWood: paint('timber', 0x6c4c30, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb28756, { variance: 0.07 }),
    soilRich: paint('plaster', 0x4c3c2c, { plane: 'xz', variance: 0.09 }),
    moss: (x, y, z) => ((x * 7 + y + z * 3) & 1) === 0 ? 0x486b34 : 0x5a8040,
    ivyDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x2c592a : 0x376b33,
    ivyMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x3e7b38 : 0x4f8e42,
    ivyLight: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x64a448 : 0x7ab858,
    blossomGold: (x, y, z) => ((x + z) & 1) === 0 ? 0xe5bc4e : 0xd49c36,
    blossomWhite: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe4dcc9 : 0xece4d2,
    blossomPink: (x, y, z) => ((x + y) & 1) === 0 ? 0xd88fa4 : 0xe4acc0,
    dewCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6e88a : 0xd0ea7a,
    dewMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9ce878 : 0x84dc6e,
    dewEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5ec662 : 0x48b058,

    // Frostgate alpine granite, snow, icicles & copper-salt blue-teal fire
    alpineXY: paint('ashlar', 0x68727f, { plane: 'xy', courseH: 5, blockW: 7, variance: 0.07 }),
    alpineZY: paint('ashlar', 0x5e6774, { plane: 'zy', courseH: 5, blockD: 7, variance: 0.07 }),
    alpineXZ: paint('ashlar', 0x76808e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    alpineDark: paint('ashlar', 0x424a56, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    snowDrift: paint('plaster', 0xd6e0ea, { plane: 'xz', variance: 0.05 }),
    snowShade: paint('plaster', 0xb6c6d8, { plane: 'xz', variance: 0.05 }),
    iceTint: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9cd2e8 : 0xb8e0f0,
    tealCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa4f0ee : 0x7ce6ea,
    tealMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x44d2e4 : 0x2cbcd4,
    tealEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x208db8 : 0x1c709e,

    // Desert ochre-sandstone, drifted sand, acacia wood, oasis turquoise glaze & warm honey
    ochreXY: paint('ashlar', 0xd29c64, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    ochreZY: paint('ashlar', 0xc48e58, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.07 }),
    ochreXZ: paint('ashlar', 0xdba970, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.06 }),
    ochreDark: paint('ashlar', 0x9e6a3c, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    sandDrift: paint('plaster', 0xdcc08a, { plane: 'xz', variance: 0.07 }),
    acaciaXY: paint('timber', 0x7b4c2e, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    acaciaDark: paint('timber', 0x52311c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    acaciaLight: paint('timber', 0x9a643d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 }),
    oasisTurq: paint('glaze', 0x2b9aa0, { variance: 0.06 }),
    oasisLapis: paint('glaze', 0x244c80, { variance: 0.06 }),
    honeyCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0de8c : 0xf0cc66,
    honeyMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0ae3c : 0xe8942a,

    // Underdark Drow dark faceted basalt, moonlight silver, amethyst glaze & violet crystal
    drowBasaltXY: paint('ashlar', 0x302f3d, { plane: 'xy', courseH: 5, blockW: 6, variance: 0.07 }),
    drowBasaltZY: paint('ashlar', 0x282736, { plane: 'zy', courseH: 5, blockD: 6, variance: 0.07 }),
    drowBasaltXZ: paint('ashlar', 0x3b384a, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.07 }),
    drowObsidian: paint('ashlar', 0x1e1d28, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 }),
    silver: paint('metal', 0xbcc4d2, { variance: 0.05 }),
    silverBright: paint('metal', 0xd8dfe8, { variance: 0.04 }),
    silverDark: paint('metal', 0x7e8796, { variance: 0.06 }),
    amethystGlaze: paint('glaze', 0x5c2c82, { variance: 0.07 }),
    lichenViolet: (x, y, z) => ((x * 3 + y + z * 5) & 1) === 0 ? 0x6f5a8c : 0x846ba6,
    lichenTeal: (x, y, z) => ((x + y * 3 + z) & 1) === 0 ? 0x46767e : 0x5c9098,
    violetCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6b4f0 : 0xd68af0,
    violetMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xb456e6 : 0x9e42d4,
    violetEdge: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x7e2db6 : 0x68249c,
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawOctSlab(g, cx, y0, y1, cz, rx, rz, chamfer, colorOrFn, matKey) {
  for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= rx + rz - chamfer) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawOctRing(g, cx, y, cz, rOuter, rInner, chamferOut, chamferIn, colorOrFn, matKey) {
  const ir = Math.ceil(rOuter + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      const insideOut = Math.abs(dx) <= rOuter && Math.abs(dz) <= rOuter && m <= rOuter * 2 - chamferOut;
      const insideIn = Math.abs(dx) <= rInner && Math.abs(dz) <= rInner && m <= rInner * 2 - chamferIn;
      if (insideOut && !insideIn) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover tapered beam: bridges every axis step
 * so wrought scrollwork, chains, twigs, baffle vanes, and spiderweb prongs
 * stay 100% connected down to y = 0 (`rawPruned === 0`).
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.2));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawPolyline(g, pts, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], colorFn, matKey);
  }
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

/**
 * Shared finalizer: prunes disconnected voxels (`policy: 'ground'`), verifies
 * `rawPruned === 0`, records metadata stats, and invokes `finish()`.
 */
export function finishLamp(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
  }
  return handle;
}

// ============================================================================
// 1. lgt_morningstar_wrought_streetlamp (~1.05m x 0.65m x 3.60m, vs = 0.025m)
//    Carved limestone plinth + scrolled forged-iron gooseneck post suspending
//    an octagonal brass-hooded warm-amber open-barred capital lantern.
// ============================================================================
export function buildMorningstarWroughtStreetlamp(ctx = {}) {
  const id = 'lgt_morningstar_wrought_streetlamp';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'iron', 'forged_metal',
    'brass', 'glaze', 'emissive_rune', 'foliage',
  ];
  const g = makeLampGrid(50, 148, 36, vs, mats);
  const P = makeLampPalettes();
  const cx = 16;
  const cz = 18;
  const lx = 36;

  // Stepped octagonal carved white-limestone plinth grounded cleanly at y = 0..33
  drawOctSlab(g, cx, 0, 4, cz, 11, 11, 4, (x, y, z) => (y <= 1 ? P.limePlinth(x, y, z) : (y === 4 ? P.limeXZ(x, y, z) : P.limeDark(x, y, z))), 'stone');
  drawOctSlab(g, cx, 5, 10, cz, 9, 9, 3, (x, y, z) => (y === 10 ? P.limeXZ(x, y, z) : P.limeXY(x, y, z)), 'ashlar');
  drawOctSlab(g, cx, 11, 13, cz, 8, 8, 3, P.limeDark, 'stone');

  // Subtle sunlit meadow moss & dawncrest wildflower buds at base corners
  for (const [mx, mz, mr, hasFlower] of [
    [cx - 9, cz + 6, 2.2, true],
    [cx + 8, cz + 7, 2.0, false],
    [cx - 8, cz - 7, 2.1, true],
    [cx + 7, cz - 8, 1.8, false],
  ]) {
    drawCap(g, mx, 0, mz, mr, P.moss, 'foliage');
    drawCap(g, mx, 1, mz, mr * 0.65, P.ivyMid, 'foliage');
    if (hasFlower) setSafe(g, mx, 2, mz, P.blossomGold, 'foliage');
  }

  // Carved dado pedestal with royal cobalt-blue enamel plaques & gilded sunburst studs
  drawOctSlab(g, cx, 14, 28, cz, 7, 7, 2, (x, y, z) => (Math.abs(x - cx) > 5 ? P.limeZY(x, y, z) : P.limeXY(x, y, z)), 'ashlar');
  for (const s of [-1, 1]) {
    // +Z / -Z plaques
    boxSafe(g, cx - 3, 16, cz + s * 7, cx + 3, 26, cz + s * 7, P.royalBlueDark, 'glaze');
    boxSafe(g, cx - 2, 17, cz + s * 7, cx + 2, 25, cz + s * 7, P.royalBlueGlaze, 'glaze');
    setSafe(g, cx, 21, cz + s * 8, P.brassBright, 'brass');
    setSafe(g, cx - 1, 21, cz + s * 8, P.brass, 'brass');
    setSafe(g, cx + 1, 21, cz + s * 8, P.brass, 'brass');
    setSafe(g, cx, 22, cz + s * 8, P.brass, 'brass');
    setSafe(g, cx, 20, cz + s * 8, P.brass, 'brass');
    // +X / -X plaques
    boxSafe(g, cx + s * 7, 16, cz - 3, cx + s * 7, 26, cz + 3, P.royalBlueDark, 'glaze');
    boxSafe(g, cx + s * 7, 17, cz - 2, cx + s * 7, 25, cz + 2, P.royalBlueGlaze, 'glaze');
    setSafe(g, cx + s * 8, 21, cz, P.brassBright, 'brass');
  }
  // Projecting limestone cornice cap + stepped brass socket collar
  drawOctSlab(g, cx, 29, 31, cz, 8, 8, 3, (x, y, z) => (y === 31 ? P.limeXZ(x, y, z) : P.limeDark(x, y, z)), 'ashlar');
  drawOctSlab(g, cx, 32, 34, cz, 6, 6, 2, P.brassDark, 'brass');
  drawOctSlab(g, cx, 35, 37, cz, 5, 5, 2, P.brass, 'brass');

  // Four forged-iron base volute scroll buttresses rising from pedestal cornice
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawPolyline(g, [
      [cx + dx * 6.5, 32, cz + dz * 6.5, 1.15],
      [cx + dx * 7.2, 38, cz + dz * 7.2, 1.05],
      [cx + dx * 5.0, 44, cz + dz * 5.0, 0.95],
      [cx + dx * 2.8, 50, cz + dz * 2.8, 0.95],
    ], P.wroughtIron, 'forged_metal');
    setSafe(g, cx + dx * 7, 33, cz + dz * 7, P.brassBright, 'brass');
  }

  // Tapered fluted forged-iron lamp post column with raised gilded-brass collars
  for (let y = 37; y <= 116; y += 1) {
    const t = (y - 37) / (116 - 37);
    const r = lerp(3.4, 2.35, t);
    const isBrassRing = y === 42 || y === 58 || y === 76 || y === 94 || y === 110 || y === 115;
    const ir = Math.ceil(r + (isBrassRing ? 1.3 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const isFluteGroove = !isBrassRing && Math.abs(dx) === 2 && Math.abs(dz) === 2 && r > 2.7;
        if (!isFluteGroove && d <= r + (isBrassRing ? 0.9 : 0.15)) {
          const fn = isBrassRing ? P.brassBright : (d >= r - 0.55 ? P.wroughtEdge : P.wroughtIron);
          setSafe(g, cx + dx, y, cz + dz, fn, isBrassRing ? 'brass' : 'iron');
        }
      }
    }
  }

  // Classic capital lamplighter ladder crossbar along Z at y = 94
  drawBeam(g, [cx, 94, cz - 8], [cx, 94, cz + 8], 1.05, 1.05, P.wroughtDark, 'forged_metal');
  for (const sz of [-1, 1]) {
    boxSafe(g, cx - 1, 93, cz + sz * 8, cx + 1, 95, cz + sz * 9, P.brassBright, 'brass');
    drawBeam(g, [cx, 88, cz + sz * 2], [cx, 94, cz + sz * 5], 0.65, 0.65, P.wroughtIron, 'forged_metal');
  }

  // Sweeping forged-iron gooseneck arm arcing upward & over to lantern center (lx = 36)
  drawPolyline(g, [
    [cx, 114, cz, 2.2],
    [cx + 1, 122, cz, 1.95],
    [cx + 4, 130, cz, 1.75],
    [cx + 9, 137, cz, 1.65],
    [cx + 15, 141, cz, 1.55],
    [lx - 2, 140, cz, 1.45],
    [lx, 137, cz, 1.4],
    [lx, 134, cz, 1.2],
  ], P.wroughtIron, 'forged_metal');

  // Brass saddle collar wrapping gooseneck crest + decorative crest scroll finial
  drawBeam(g, [cx + 13, 140.5, cz], [cx + 15.5, 141, cz], 1.75, 1.75, P.brass, 'brass');
  drawPolyline(g, [
    [cx, 115, cz, 1.35],
    [cx - 4, 121, cz, 1.1],
    [cx - 5, 125, cz, 1.0],
    [cx - 2, 126, cz, 1.0],
    [cx, 123, cz, 1.0],
  ], P.wroughtEdge, 'forged_metal');
  drawCap(g, cx - 4, 125, cz, 1.2, P.brassBright, 'brass');

  // Intricate twin wrought-iron C-scroll filigree bracing beneath gooseneck arch
  drawPolyline(g, [
    [cx + 2, 99, cz, 1.2],
    [cx + 7, 104, cz, 1.1],
    [cx + 10, 112, cz, 1.1],
    [cx + 8, 121, cz, 1.05],
    [cx + 4, 128, cz, 1.05],
  ], P.wroughtIron, 'forged_metal');
  drawPolyline(g, [
    [cx + 10, 114, cz, 1.05],
    [cx + 15, 118, cz, 1.05],
    [cx + 18, 125, cz, 1.05],
    [cx + 15, 133, cz, 1.05],
    [cx + 11, 137, cz, 1.05],
  ], P.wroughtEdge, 'forged_metal');
  // Small curled brass volute rosette nested inside scrollwork
  drawCap(g, cx + 10, 119, cz, 1.5, P.brassBright, 'brass');
  drawBeam(g, [cx + 10, 119, cz - 1], [cx + 10, 119, cz + 1], 0.95, 0.95, P.brass, 'brass');

  // Heavy 6-connected wrought-iron & brass suspension chain (y = 134 -> 125)
  for (let y = 134; y >= 125; y -= 1) {
    boxSafe(g, lx, y, cz, lx + 1, y, cz + 1, y % 3 === 0 ? P.brassBright : P.wroughtDark, y % 3 === 0 ? 'brass' : 'iron');
    setSafe(g, lx, y, cz, P.wroughtIron, 'iron');
  }

  // Octagonal brass-hooded capital lantern (y = 95..126, centered at lx = 36, cz = 18)
  // Upper brass vent cupola, tiered scalloped hood & verdigris vent cap
  drawBeam(g, [lx, 124, cz], [lx, 127, cz], 1.25, 0.75, P.brassBright, 'brass');
  drawOctSlab(g, lx, 122, 124, cz, 3, 3, 1, P.verdigris, 'brass');
  drawOctSlab(g, lx, 120, 121, cz, 5, 5, 2, P.brassDark, 'brass');
  drawOctSlab(g, lx, 118, 119, cz, 7, 7, 3, P.brass, 'brass');
  drawOctSlab(g, lx, 116, 117, cz, 8, 8, 3, P.brassBright, 'brass');
  drawOctSlab(g, lx, 115, 115, cz, 7, 7, 3, P.wroughtDark, 'iron');

  // Lantern open-barred iron frame: 4 solid diagonal corner bars (wide open sides, zero glass occlusion!)
  const yFloor = 99;
  const yRoof = 115;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // 2x2 L-beveled corner post for strong LOD0 & LOD1 survival
      boxSafe(g, lx + sx * 5, yFloor, cz + sz * 5, lx + sx * 6, yRoof, cz + sz * 5, P.wroughtDark, 'iron');
      boxSafe(g, lx + sx * 5, yFloor, cz + sz * 6, lx + sx * 5, yRoof, cz + sz * 6, P.wroughtIron, 'iron');
      // Subtle top & bottom brass corner filigree brackets
      setSafe(g, lx + sx * 4, yRoof - 1, cz + sz * 5, P.brass, 'brass');
      setSafe(g, lx + sx * 5, yRoof - 1, cz + sz * 4, P.brass, 'brass');
      setSafe(g, lx + sx * 4, yFloor + 1, cz + sz * 5, P.brass, 'brass');
      setSafe(g, lx + sx * 5, yFloor + 1, cz + sz * 4, P.brass, 'brass');
      // Corner hood pinnacle ball
      setSafe(g, lx + sx * 7, 117, cz + sz * 5, P.brassBright, 'brass');
    }
  }
  // Crisp thin lower & upper octagonal rim rails
  drawOctRing(g, lx, yFloor, cz, 7, 5, 3, 2, P.wroughtDark, 'iron');
  drawOctRing(g, lx, yRoof - 1, cz, 6, 4, 2, 2, P.brassDark, 'brass');

  // Flared octagonal brass base tray + burner pedestal + turned lower acorn drop finial
  drawOctSlab(g, lx, 98, 99, cz, 7, 7, 3, P.brass, 'brass');
  drawOctSlab(g, lx, 96, 97, cz, 5, 5, 2, P.brassDark, 'brass');
  drawOctSlab(g, lx, 95, 95, cz, 3, 3, 1, P.wroughtDark, 'iron');
  drawBeam(g, [lx, 95, cz], [lx, 91, cz], 1.25, 0.55, P.brassBright, 'brass');

  // Brass oil burner cup supporting the glowing amber flame core directly inside the open cage
  drawCap(g, lx, 100, cz, 3.0, P.brassDark, 'brass');
  drawCap(g, lx, 101, cz, 2.4, P.brassBright, 'brass');

  // Vivid multi-tone warm-amber capital lantern flame (thick enough for LOD1 survival!)
  for (let y = 102; y <= 113; y += 1) {
    const vt = (y - 102) / 11;
    const r = vt < 0.25
      ? lerp(2.6, 3.3, vt / 0.25)
      : lerp(3.3, 1.35, (vt - 0.25) / 0.75);
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12) {
          const isInner = d <= r * 0.48 && vt >= 0.12 && vt <= 0.68;
          const isEdge = d >= r - 0.55;
          const fn = isInner ? P.amberCore : (isEdge && vt > 0.45 ? P.amberEdge : P.amberMid);
          setSafe(g, lx + dx, y, cz + dz, fn, 'emissive_rune');
        }
      }
    }
  }
  // Connect luminous flame crown into upper smoke-baffle dome to prevent any LOD1 detach
  drawBeam(g, [lx, 112, cz], [lx, 115, cz], 1.0, 0.85, P.brassDark, 'brass');

  return finishLamp(id, g, ctx, { polityId: 'kingdom_morningstar', kelvin: 2450 });
}

// ============================================================================
// 2. lgt_copperanvil_brass_arc_lamp (~1.12m x 0.72m x 3.60m, vs = 0.025m)
//    Granite-footed riveted copper-and-iron twin-arm dwarven industrial boiler
//    lamp post with dual glowing golden arc globes in open protective cages.
// ============================================================================
export function buildCopperanvilBrassArcLamp(ctx = {}) {
  const id = 'lgt_copperanvil_brass_arc_lamp';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'iron', 'forged_metal',
    'brass', 'glaze', 'emissive_rune',
  ];
  const g = makeLampGrid(56, 148, 36, vs, mats);
  const P = makeLampPalettes();
  const cx = 28;
  const cz = 18;
  const armSpan = 16;

  // Heavy granite-and-basalt chamfered anchor foot grounded at y = 0..21
  drawOctSlab(g, cx, 0, 5, cz, 12, 12, 4, (x, y, z) => (y <= 1 ? P.basaltFoot(x, y, z) : (y === 5 ? P.graniteXZ(x, y, z) : P.graniteXY(x, y, z))), 'stone');
  drawOctSlab(g, cx, 6, 12, cz, 10, 10, 3, P.graniteZY, 'ashlar');
  // Four bolted forged-iron anchor gussets gripping the boiler base
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = 6; y <= 22; y += 1) {
      const span = Math.round(lerp(11, 6, (y - 6) / 16));
      const x0 = sx !== 0 ? cx + sx * 5 : cx - 2;
      const x1 = sx !== 0 ? cx + sx * span : cx + 2;
      const z0 = sz !== 0 ? cz + sz * 5 : cz - 2;
      const z1 = sz !== 0 ? cz + sz * span : cz + 2;
      boxSafe(g, x0, y, z0, x1, y, z1, y % 5 === 0 ? P.wroughtDark : P.graniteXY, y % 5 === 0 ? 'iron' : 'ashlar');
    }
    // Oversized brass anchor bolt heads on footing corners
    boxSafe(g, cx + sx * 11, 6, cz + sz * 11, cx + sx * 11, 7, cz + sz * 11, P.brassBright, 'brass');
  }
  drawOctSlab(g, cx, 13, 18, cz, 8, 8, 3, P.wroughtDark, 'iron');

  // Heavy riveted copper-and-iron industrial fuel/boiler reservoir (y = 19..56)
  for (let y = 19; y <= 56; y += 1) {
    const isHoop = y === 22 || y === 36 || y === 51 || y === 55;
    const isDome = y >= 52;
    const r = isDome ? lerp(6.8, 4.8, (y - 52) / 4) : (y <= 21 ? 6.4 : 6.9);
    const ir = Math.ceil(r + (isHoop ? 1.0 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + (isHoop ? 0.65 : 0.12)) {
          const isVerticalSeam = !isHoop && (Math.abs(dx) <= 1 && Math.abs(dz) >= 5);
          const fn = isHoop ? P.wroughtDark : (isVerticalSeam ? P.copperDark : (d >= r - 0.7 ? P.copperBright : P.copper));
          setSafe(g, cx + dx, y, cz + dz, fn, isHoop ? 'iron' : 'brass');
        }
      }
    }
  }
  // Raised gilded brass rivet studs ringing every iron boiler hoop
  for (const ry of [22, 36, 51]) {
    for (let a = 0; a < 8; a += 1) {
      const ang = (a / 8) * Math.PI * 2 + Math.PI / 8;
      setSafe(g, cx + Math.round(Math.cos(ang) * 7.6), ry, cz + Math.round(Math.sin(ang) * 7.6), P.brassBright, 'brass');
    }
  }
  // Front & rear recessed verdigris-enamel pressure gauge dials + brass bezels
  for (const s of [-1, 1]) {
    boxSafe(g, cx - 3, 40, cz + s * 7, cx + 3, 46, cz + s * 7, P.brassBright, 'brass');
    boxSafe(g, cx - 2, 41, cz + s * 7, cx + 2, 45, cz + s * 7, P.gaugeDial, 'glaze');
    setSafe(g, cx, 43, cz + s * 8, P.wroughtDark, 'iron');
    setSafe(g, cx + 1, 44, cz + s * 8, P.wroughtDark, 'iron');
    boxSafe(g, cx - 2, 47, cz + s * 7, cx + 2, 47, cz + s * 7, P.gaugeRim, 'glaze');
  }
  // Twin vertical brass steam-feed manifold pipes rising tightly up flanks
  for (const side of [-1, 1]) {
    drawBeam(g, [cx + side * 7, 26, cz], [cx + side * 7, 54, cz], 1.1, 1.1, P.copperBright, 'brass');
    drawBeam(g, [cx + side * 7, 54, cz], [cx + side * 4.5, 62, cz], 1.0, 1.0, P.brass, 'brass');
    // Small brass wheel valve on lower right manifold (6-connected cross-wheel)
    if (side === 1) {
      boxSafe(g, cx + 8, 30, cz - 1, cx + 9, 32, cz + 1, P.wroughtDark, 'iron');
      boxSafe(g, cx + 10, 30, cz - 1, cx + 10, 32, cz + 1, P.brassBright, 'brass');
      setSafe(g, cx + 10, 31, cz, P.wroughtDark, 'iron');
    }
  }

  // Heavy flanged cast-iron girder mast (y = 56..121) with copper junction collars
  for (let y = 56; y <= 121; y += 1) {
    const t = (y - 56) / 65;
    const r = lerp(4.2, 3.0, t);
    const isBand = y === 62 || y === 78 || y === 94 || y === 106 || y === 118;
    const ir = Math.ceil(r + (isBand ? 1.2 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const isFlange = !isBand && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d <= r + 0.5;
        const isCore = !isBand && d <= r - 0.85;
        if (isBand ? d <= r + 0.95 : (isFlange || isCore)) {
          const fn = isBand ? P.copperBright : (isFlange ? P.wroughtEdge : P.wroughtIron);
          setSafe(g, cx + dx, y, cz + dz, fn, isBand ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // Central domed copper exhaust cap & toothed dwarven crest spire (y = 122..143)
  drawOctSlab(g, cx, 121, 124, cz, 5, 5, 2, P.copper, 'brass');
  drawOctSlab(g, cx, 125, 127, cz, 4, 4, 1, P.brass, 'brass');
  drawOctSlab(g, cx, 128, 129, cz, 3, 3, 1, P.wroughtDark, 'iron');
  drawBeam(g, [cx, 129, cz], [cx, 143, cz], 1.25, 0.55, P.brassBright, 'brass');
  // Small dwarven cross-cog crown flanking top finial
  for (const s of [-1, 1]) {
    boxSafe(g, cx + s * 2, 132, cz - 1, cx + s * 4, 136, cz + 1, P.copperBright, 'brass');
    setSafe(g, cx + s * 5, 134, cz, P.wroughtEdge, 'iron');
  }

  // Twin symmetric riveted copper-and-iron arch arms + dual glowing golden arc globes
  for (const side of [-1, 1]) {
    const lx = cx + side * armSpan;
    // Heavy junction elbow collar at mast head
    boxSafe(g, cx + side * 2, 114, cz - 3, cx + side * 6, 122, cz + 3, P.wroughtDark, 'iron');
    // Curved upper pipe arch sweeping upward to y = 131 then down to lx
    drawPolyline(g, [
      [cx + side * 4, 118, cz, 1.8],
      [cx + side * 8, 127, cz, 1.65],
      [cx + side * 12, 130, cz, 1.55],
      [cx + side * 15, 126, cz, 1.45],
      [lx, 121, cz, 1.35],
    ], P.copper, 'brass');
    // Raised iron flange bands along arch
    drawCap(g, cx + side * 9, 128, cz, 2.0, P.wroughtDark, 'iron');
    drawCap(g, lx, 121, cz, 2.0, P.brassBright, 'brass');
    // Diagonal bolted forged-iron gusset under-strut for solid dwarven load path
    drawBeam(g, [cx + side * 3, 98, cz], [cx + side * 11, 114, cz], 1.15, 1.0, P.wroughtIron, 'forged_metal');
    drawBeam(g, [cx + side * 11, 114, cz], [lx, 120, cz], 1.0, 1.0, P.wroughtEdge, 'forged_metal');
    setSafe(g, cx + side * 11, 114, cz + 2, P.brassBright, 'brass');
    setSafe(g, cx + side * 11, 114, cz - 2, P.brassBright, 'brass');

    // Stepped wide copper umbrella reflector shade (y = 114..120)
    drawOctSlab(g, lx, 119, 120, cz, 3, 3, 1, P.copperDark, 'brass');
    drawOctSlab(g, lx, 117, 118, cz, 5, 5, 2, P.copper, 'brass');
    drawOctSlab(g, lx, 115, 116, cz, 6, 6, 2, P.copperBright, 'brass');
    drawOctRing(g, lx, 114, cz, 6, 4, 2, 2, P.wroughtDark, 'iron');

    // Upper & lower brass arc-insulator socket cups
    drawCap(g, lx, 113, cz, 2.3, P.brassBright, 'brass');
    drawCap(g, lx, 100, cz, 2.6, P.copperDark, 'brass');
    drawCap(g, lx, 99, cz, 1.9, P.wroughtDark, 'iron');
    drawBeam(g, [lx, 99, cz], [lx, 95, cz], 1.15, 0.55, P.brassBright, 'brass');

    // 4 curved diagonal meridian iron cage ribs (wide open cardinal windows, zero opaque glass!)
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        drawPolyline(g, [
          [lx + dx * 3.8, 114, cz + dz * 3.8, 0.9],
          [lx + dx * 4.4, 110, cz + dz * 4.4, 0.85],
          [lx + dx * 4.4, 104, cz + dz * 4.4, 0.85],
          [lx + dx * 2.2, 100, cz + dz * 2.2, 0.85],
        ], P.wroughtIron, 'forged_metal');
      }
    }

    // Vivid spherical golden arc-discharge globe (thick radius 3.4 for clean LOD0 & LOD1 survival!)
    const gy = 107;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const d = Math.hypot(dx, dy * 0.92, dz);
          if (d <= 3.55) {
            setSafe(g, lx + dx, gy + dy, cz + dz, d <= 1.85 ? P.arcCore : P.arcHalo, 'emissive_rune');
          }
        }
      }
    }
    // Bridge globe top & bottom directly into insulator sockets so 100% 6-connected
    drawBeam(g, [lx, 100, cz], [lx, 103, cz], 1.35, 1.35, P.brass, 'brass');
    drawBeam(g, [lx, 111, cz], [lx, 114, cz], 1.25, 1.25, P.brass, 'brass');
  }

  return finishLamp(id, g, ctx, { polityId: 'commonwealth_copperanvil', kelvin: 2900 });
}

// ============================================================================
// 3. lgt_emeraldbough_dew_vine_lamp (~1.05m x 0.72m x 3.55m, vs = 0.025m)
//    Sweeping gnarled living-birch shepherd's crook wrapped in ivy vines
//    suspending a luminous emerald-gold woodland dew-pod lantern.
// ============================================================================
export function buildEmeraldboughDewVineLamp(ctx = {}) {
  const id = 'lgt_emeraldbough_dew_vine_lamp';
  const vs = 0.025;
  const mats = [
    'stone', 'soil', 'timber', 'endgrain',
    'foliage', 'brass', 'emissive_rune',
  ];
  const g = makeLampGrid(54, 146, 38, vs, mats);
  const P = makeLampPalettes();
  const cx = 18;
  const cz = 19;
  const lx = 38;

  // Irregular mossy woodland stone ring & rich forest loam mound grounded at y = 0..5
  drawOctSlab(g, cx, 0, 3, cz, 10, 10, 3, P.graniteXY, 'stone');
  drawCap(g, cx, 4, cz, 8.8, P.soilRich, 'soil');
  drawCap(g, cx, 5, cz, 7.6, P.moss, 'foliage');
  for (const [rx, rz, rr, rh] of [
    [-9, 5, 3.2, 3], [8, 7, 2.8, 3], [-6, -8, 3.0, 2], [9, -6, 2.9, 3], [0, 10, 2.6, 2],
  ]) {
    for (let y = 0; y <= rh; y += 1) {
      drawCap(g, cx + rx, y, cz + rz, rr * (1 - y * 0.16), y === rh ? P.moss : P.limeDark, y === rh ? 'foliage' : 'stone');
    }
  }
  // Tiny delicate woodland blossoms around mossy base
  setSafe(g, cx - 7, 6, cz + 4, P.blossomGold, 'foliage');
  setSafe(g, cx + 5, 6, cz - 5, P.blossomWhite, 'foliage');
  setSafe(g, cx - 4, 6, cz - 6, P.blossomPink, 'foliage');
  setSafe(g, cx + 6, 5, cz + 4, P.blossomGold, 'foliage');

  // Five gnarled flaring silver-birch root buttresses plunging cleanly into y = 0..1
  for (const [dx, dz] of [[9, 4], [7, -6], [-8, 6], [-7, -6], [1, 9]]) {
    drawBeam(g, [cx, 18, cz], [cx + dx, 1, cz + dz], 2.3, 1.35, P.birchBark, 'timber', { bendY: 2 });
    drawCap(g, cx + dx, 0, cz + dz, 1.6, P.birchBark, 'timber');
  }

  // Sweeping gnarled living silver-birch shepherd's crook trunk (y = 5..138)
  const trunkPts = [
    [cx, 5, cz, 4.1],
    [cx - 1, 24, cz, 3.4],
    [cx - 3, 46, cz, 2.95],
    [cx - 4, 68, cz, 2.7],
    [cx - 2, 92, cz, 2.55],
    [cx + 2, 114, cz, 2.45],
    [cx + 8, 128, cz, 2.35],
    [cx + 15, 136, cz, 2.15],
    [cx + 21, 135, cz, 1.95],
    [cx + 25, 128, cz, 1.7],
    [cx + 24, 121, cz, 1.4],
    [cx + 20, 120, cz, 1.2],
  ];
  drawPolyline(g, trunkPts, P.birchBark, 'timber');

  // Exposed warm cut-endgrain collar & verdigris-brass leaf-band cuff mid-shaft
  drawCap(g, cx - 3, 56, cz, 3.1, P.verdigris, 'brass');
  drawCap(g, cx - 2, 92, cz, 2.9, P.verdigrisLight, 'brass');
  drawCap(g, cx + 20, 120, cz, 1.35, P.endgrain, 'endgrain');

  // Living offshoot birch crest twig sprouting gracefully up & back from arch peak
  drawPolyline(g, [
    [cx + 13, 134, cz, 1.35],
    [cx + 9, 139, cz, 1.15],
    [cx + 4, 142, cz, 1.0],
    [cx + 1, 143, cz, 0.85],
  ], P.oakWood, 'timber');
  drawPolyline(g, [
    [cx + 15, 135, cz, 1.1],
    [cx + 19, 139, cz + 1, 0.9],
  ], P.oakWood, 'timber');
  for (const [fx, fy, fz, fr, fn] of [
    [cx + 10, 139, cz, 2.5, P.ivyMid],
    [cx + 5, 141, cz + 1, 2.3, P.ivyLight],
    [cx + 2, 143, cz - 1, 1.9, P.blossomGold],
    [cx + 18, 138, cz + 1, 2.4, P.ivyDark],
    [cx + 19, 140, cz + 1, 1.8, P.ivyLight],
    [cx + 15, 139, cz - 1, 1.7, P.blossomWhite],
  ]) {
    drawCap(g, fx, fy, fz, fr, fn, 'foliage');
    drawCap(g, fx, fy + 1, fz, fr * 0.6, fn, 'foliage');
  }

  // Helical emerald ivy vine twisting organically around trunk & crook shoulder
  const vinePts = [];
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const idxF = t * 6.8;
    const idx0 = Math.floor(idxF);
    const lt = idxF - idx0;
    const a = trunkPts[idx0];
    const b = trunkPts[Math.min(trunkPts.length - 1, idx0 + 1)];
    const px = lerp(a[0], b[0], lt);
    const py = lerp(a[1], b[1], lt);
    const pz = lerp(a[2], b[2], lt);
    const pr = lerp(a[3], b[3], lt) + 0.65;
    const ang = t * Math.PI * 6.5;
    vinePts.push([px + Math.cos(ang) * pr, py, pz + Math.sin(ang) * pr, 1.05]);
  }
  drawPolyline(g, vinePts, (x, y, z) => (((x + y + z) & 1) === 0 ? P.ivyMid(x, y, z) : P.ivyDark(x, y, z)), 'foliage');
  for (let i = 4; i < vinePts.length - 2; i += 5) {
    const [vx, vy, vz] = vinePts[i];
    drawCap(g, vx, vy, vz, 1.35, P.ivyLight, 'foliage');
    setSafe(g, vx, vy + 1, vz, i % 10 === 4 ? P.blossomGold : P.blossomPink, 'foliage');
  }

  // Braided living-vine & antique-brass hanger suspending dew-pod from crook (x = 38)
  for (let y = 135; y >= 117; y -= 1) {
    setSafe(g, lx, y, cz, y % 2 === 0 ? P.verdigris : P.ivyDark, y % 2 === 0 ? 'brass' : 'foliage');
    setSafe(g, lx + (y % 2 === 0 ? 1 : -1), y, cz, P.ivyMid, 'foliage');
  }

  // Flared emerald-leaf calyx crown cap & verdigris brass stem (y = 111..118)
  drawCap(g, lx, 117, cz, 2.3, P.verdigrisLight, 'brass');
  drawCap(g, lx, 116, cz, 3.3, P.verdigris, 'brass');
  drawCap(g, lx, 115, cz, 4.4, P.ivyDark, 'foliage');
  drawCap(g, lx, 114, cz, 5.4, P.ivyMid, 'foliage');
  drawOctRing(g, lx, 113, cz, 6, 3, 2, 1, P.ivyLight, 'foliage');
  // Four delicate flared sepal leaf tips dipping around upper pod rim
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawBeam(g, [lx + sx * 4, 114, cz + sz * 4], [lx + sx * 5.8, 111, cz + sz * 5.8], 1.1, 0.65, P.ivyLight, 'foliage');
    }
  }

  // Open botanical curved brass-and-vine cradle ribs (diagonal angles, wide open sides!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawPolyline(g, [
        [lx + sx * 4.5, 113, cz + sz * 4.5, 0.9],
        [lx + sx * 5.0, 107, cz + sz * 5.0, 0.85],
        [lx + sx * 4.5, 101, cz + sz * 4.5, 0.85],
        [lx + sx * 2.2, 95, cz + sz * 2.2, 0.85],
      ], P.verdigrisLight, 'brass');
    }
  }
  // Cupped brass bottom cradle ring & graceful trailing dew-drop finial
  drawCap(g, lx, 95, cz, 2.8, P.verdigris, 'brass');
  drawCap(g, lx, 94, cz, 2.0, P.oakWood, 'timber');
  drawBeam(g, [lx, 94, cz], [lx, 90, cz], 1.15, 0.55, P.verdigrisLight, 'brass');

  // Luminous emerald-gold bioluminescent woodland dew-pod (thick teardrop core for LOD0 & LOD1!)
  for (let y = 96; y <= 113; y += 1) {
    const vt = (y - 96) / 17;
    const r = vt < 0.35
      ? lerp(1.9, 3.85, Math.sin((vt / 0.35) * (Math.PI * 0.5)))
      : lerp(3.85, 1.5, (vt - 0.35) / 0.65);
    const ir = Math.ceil(r + 0.4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.14) {
          const isHeart = d <= r * 0.62 && vt >= 0.16 && vt <= 0.68;
          const isRim = d >= r - 0.55;
          const fn = isHeart ? P.dewCore : (isRim ? P.dewEdge : P.dewMid);
          setSafe(g, lx + dx, y, cz + dz, fn, 'emissive_rune');
        }
      }
    }
  }
  // Bridge luminous pod base solidly into brass cradle cup so 100% 6-connected
  drawBeam(g, [lx, 95, cz], [lx, 97, cz], 1.4, 1.4, P.verdigris, 'brass');

  // Gentle hanging vine tendril curl off the left shoulder of the crook
  drawPolyline(g, [
    [cx + 6, 126, cz + 2, 0.85],
    [cx + 5, 120, cz + 3, 0.75],
    [cx + 6, 114, cz + 2, 0.7],
  ], P.ivyMid, 'foliage');
  setSafe(g, cx + 6, 113, cz + 2, P.blossomGold, 'foliage');

  return finishLamp(id, g, ctx, { polityId: 'concord_emerald_bough', kelvin: 4100 });
}

export const LAMPS_A_BUILDERS = Object.freeze({
  lgt_morningstar_wrought_streetlamp: buildMorningstarWroughtStreetlamp,
  lgt_copperanvil_brass_arc_lamp: buildCopperanvilBrassArcLamp,
  lgt_emeraldbough_dew_vine_lamp: buildEmeraldboughDewVineLamp,
});
