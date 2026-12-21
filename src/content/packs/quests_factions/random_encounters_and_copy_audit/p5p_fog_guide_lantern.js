/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p5p_fog_guide_lantern.js
 * Phase 5 Wave P5A07 Craft - c6_enc_fog_guide_lantern (迷雾引路提灯柱 / Fog Guide Lantern).
 * High-precision hard-surface micro-voxel wilderness encounter fog-guide lamp post sculpted at
 * 0.02m (1/50m) grain (~2.10m tall): three-legged splayed forged-iron anchor tripod with bolted
 * shoes and curved iron scrollwork braces, fluted cast-iron post with directional trail-marker
 * vane and sweeping gooseneck arch (`metallic_forged`), suspending a hexagonal openwork brass
 * storm-lantern (hollow interior cleanly carved via `g.clear()`) with patinated verdigris vent
 * hood and an incandescent warm-amber guide-rune crystal core (`translucent_crystal` +
 * `emissive_rune`), resting stably on y = 0 (minY = 0, groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_fog_guide_lantern';
export const id = entryId;

const VS = 0.02; // 1/50m per voxel
const DIM_X = 48;
const DIM_Y = 108;
const DIM_Z = 40;

const CX = 16;
const CZ = 20;

const SIZE_M = Object.freeze([0.72, 2.1, 0.58]);

export const furnishingMeta = Object.freeze({
  category: 'lighting',
  style: 'wilderness_fog_lantern',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'ignite_fog_lantern_front',
      role: 'tend_guide_lantern',
      actionId: 'rekindle_fog_lantern',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.95 }),
        facingDeg: 180,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.24, y: 1.38, z: 0.35 }),
        facingDeg: 180,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.1 }),
        facingDeg: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['encounter', 'fog_guide', 'lantern', 'streetlamp', 'relic']),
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

const PAL = Object.freeze({
  // Forged & cast iron tripod, scrollwork & gooseneck post (metallic_forged)
  ironVoid: 0x1a1e24,
  ironDark: 0x282e38,
  ironMid: 0x424a59,
  ironSteel: 0x687387,

  // Weathered ballast stones anchoring the tripod feet
  stoneDark: 0x363a42,
  stoneMid: 0x555b66,

  // Aged bronze, hammered brass & gilt lantern cage (metallic_forged)
  bronzeDark: 0x593e18,
  bronzeMid: 0x8c6428,
  brassMid: 0xc49438,
  brassBright: 0xe8bd58,
  giltEdge: 0xfae08c,

  // Subtle verdigris patina on storm hood & iron collars
  verdigrisDark: 0x2d5e54,
  verdigrisLight: 0x569c8e,

  // Warm amber guide-rune crystal core (translucent_crystal + emissive_rune)
  amberDeep: 0xb84e0b,
  amberMid: 0xe87a14,
  amberBright: 0xfab428,
  amberGlow: 0xfde668,
  flameWhite: 0xfffbe0,
});

function paintBrush(g, fx, fy, fz, rad, color, mat = 1) {
  const r = Math.ceil(rad);
  const r2 = rad * rad;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        const x = Math.round(fx) + dx;
        const y = Math.round(fy) + dy;
        const z = Math.round(fz) + dz;
        if (y >= 0 && g.inBounds(x, y, z)) {
          g.set(x, y, z, color, mat);
        }
      }
    }
  }
}

function sweepCurve(g, pts, rStart, rEnd, colorFn, mat = 'metallic_forged', steps = 32) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = rStart * (1 - u) + rEnd * u;
    const col = typeof colorFn === 'function' ? colorFn(s, u) : colorFn;
    paintBrush(g, x, y, z, rad, col, mat);
  }
}

function hexDist(dx, dz) {
  return Math.max(Math.abs(dz), Math.abs(dx) * 0.866 + Math.abs(dz) * 0.5);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. THREE-LEGGED FORGED-IRON ANCHOR TRIPOD BASE (y = 0..22, minY = 0)
  // =========================================================================
  // Central octagonal cast-iron plinth hub (y = 6..21)
  for (let y = 6; y <= 21; y += 1) {
    const rad = y <= 8 ? 5.2 : (y >= 19 ? 4.4 : 4.2 - ((y - 8) / 11) * 1.1);
    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (d > rad) continue;
        if (y === 19 || y === 20) {
          g.set(CX + dx, y, CZ + dz, d > rad - 1.1 ? PAL.brassBright : PAL.bronzeMid, 'metallic_forged');
        } else {
          const isRib = (dx === 0 || dz === 0) && d > rad - 1.0;
          g.set(CX + dx, y, CZ + dz, isRib ? PAL.ironSteel : (y % 3 === 0 ? PAL.ironDark : PAL.ironMid), 'metallic_forged');
        }
      }
    }
  }

  // Three splayed forged-iron tripod anchor legs (0 deg, 120 deg, 240 deg) grounded on y = 0
  const tripodAngles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  for (const ang of tripodAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    // Grounded flared iron anchor footpad & ballast stone clamp (y = 0..3)
    const fx = Math.round(CX + ca * 12.2);
    const fz = Math.round(CZ + sa * 12.2);
    g.box(fx - 3, 0, fz - 3, fx + 3, 2, fz + 3, PAL.ironDark, 'metallic_forged');
    g.box(fx - 2, 2, fz - 2, fx + 2, 3, fz + 2, PAL.ironMid, 'metallic_forged');
    g.set(fx, 3, fz, PAL.brassMid, 'metallic_forged');
    // Grounded ballast stone wedge tucked under the foot heel
    g.box(fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, PAL.stoneDark, 1);
    g.set(Math.round(fx - ca * 2), 0, Math.round(fz - sa * 2), PAL.stoneMid, 1);

    // Sweeping arched cast-iron tripod leg rising into central hub
    sweepCurve(
      g,
      [
        [CX + ca * 12.0, 2.0, CZ + sa * 12.0],
        [CX + ca * 10.2, 8.5, CZ + sa * 10.2],
        [CX + ca * 6.5, 14.5, CZ + sa * 6.5],
        [CX + ca * 3.2, 18.5, CZ + sa * 3.2],
      ],
      1.85,
      1.45,
      (s) => (s % 4 === 0 ? PAL.ironSteel : (s % 2 === 0 ? PAL.ironMid : PAL.ironDark)),
      'metallic_forged',
      24
    );

    // Lower forged-iron tie-strut linking tripod leg to central hub base (y = 7..8)
    sweepCurve(
      g,
      [
        [CX + ca * 9.5, 7.5, CZ + sa * 9.5],
        [CX + ca * 3.5, 7.5, CZ + sa * 3.5],
      ],
      1.05,
      1.05,
      (s) => (s % 3 === 0 ? PAL.bronzeMid : PAL.ironVoid),
      'metallic_forged',
      12
    );
  }
  // Grounded central iron plumb-post extending from hub to y = 0 for rock-solid stance
  g.box(CX - 2, 0, CZ - 2, CX + 2, 6, CZ + 2, PAL.ironVoid, 'metallic_forged');
  g.box(CX - 3, 0, CZ - 3, CX + 3, 1, CZ + 3, PAL.ironDark, 'metallic_forged');

  // =========================================================================
  // 2. FLUTED CAST-IRON LAMP POST & SWEEPING GOOSENECK ARCH (y = 21..103)
  // =========================================================================
  for (let y = 21; y <= 76; y += 1) {
    const isCollar = y === 38 || y === 39 || y === 57 || y === 58 || y === 74 || y === 75;
    const rad = isCollar ? 3.2 : (2.45 - ((y - 21) / 55) * 0.45);
    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > rad * rad) continue;
        if (isCollar) {
          const isBrass = y === 38 || y === 58 || y === 75;
          g.set(CX + dx, y, CZ + dz, isBrass ? PAL.brassMid : PAL.verdigrisDark, 'metallic_forged');
        } else {
          const isHighlight = dx === 0 || dz === 0;
          g.set(CX + dx, y, CZ + dz, isHighlight ? PAL.ironSteel : (y % 4 === 0 ? PAL.ironVoid : PAL.ironDark), 'metallic_forged');
        }
      }
    }
  }

  // Directional bronze trail-marker arrow vane mounted on the post at y = 61..64 (+X)
  g.box(CX + 2, 62, CZ - 1, CX + 11, 63, CZ + 1, PAL.bronzeMid, 'metallic_forged');
  g.box(CX + 8, 61, CZ, CX + 10, 64, CZ, PAL.brassBright, 'metallic_forged');
  g.box(CX + 11, 62, CZ, CX + 13, 63, CZ, PAL.giltEdge, 'metallic_forged');
  g.set(CX + 6, 62, CZ + 1, PAL.amberGlow, 'emissive_rune');
  g.set(CX + 6, 62, CZ - 1, PAL.amberGlow, 'emissive_rune');

  // Sweeping Cast-Iron Gooseneck Arch curving gracefully from post top to lantern hook (y = 75..103)
  const LX = CX + 17; // Lantern center X
  sweepCurve(
    g,
    [
      [CX, 75, CZ],
      [CX + 1.5, 87, CZ],
      [CX + 5.5, 97, CZ],
      [CX + 11.5, 102.5, CZ],
      [CX + 16.5, 100.5, CZ],
      [LX, 95.5, CZ],
      [LX, 91.5, CZ],
    ],
    2.1,
    1.35,
    (s) => (s % 5 === 0 ? PAL.ironSteel : (s % 2 === 0 ? PAL.ironMid : PAL.ironDark)),
    'metallic_forged',
    42
  );

  // Decorative S-scroll wrought-iron filigree bracket reinforcing the gooseneck arch underside
  sweepCurve(
    g,
    [
      [CX + 2.0, 74, CZ],
      [CX + 7.5, 81, CZ],
      [CX + 11.0, 91, CZ],
      [CX + 9.5, 99.5, CZ],
    ],
    1.15,
    1.0,
    (s) => (s % 3 === 0 ? PAL.brassMid : PAL.ironDark),
    'metallic_forged',
    26
  );
  // Hammered brass suspension hook collar at gooseneck tip (y = 87..92)
  g.box(LX - 1, 87, CZ - 1, LX + 1, 92, CZ + 1, PAL.brassBright, 'metallic_forged');
  g.set(LX, 89, CZ - 1, PAL.ironDark, 'metallic_forged');
  g.set(LX, 89, CZ + 1, PAL.ironDark, 'metallic_forged');

  // =========================================================================
  // 3. SUSPENDED HEXAGONAL OPENWORK BRASS STORM-LANTERN (LX = CX + 17, y = 60..87)
  // =========================================================================
  // 3A. Stepped Hexagonal Vent Hood & Patinated Verdigris Roof (y = 79..87)
  const hoodRows = [
    { y: 87, r: 1.6 },
    { y: 86, r: 2.5 },
    { y: 85, r: 3.4 },
    { y: 84, r: 4.5 },
    { y: 83, r: 5.5 },
    { y: 82, r: 6.4 },
    { y: 81, r: 7.4 },
    { y: 80, r: 8.2 },
    { y: 79, r: 7.6 },
  ];
  for (const row of hoodRows) {
    const ri = Math.ceil(row.r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const hd = hexDist(dx, dz);
        if (hd > row.r) continue;
        // Smoke-vent louver cutouts at y = 84
        if (row.y === 84 && hd > 3.2 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) continue;
        let col = PAL.bronzeMid;
        if (row.y === 80 && hd > 6.8) col = PAL.giltEdge;
        else if (row.y === 82 || row.y === 83) col = ((dx + dz) & 1) === 0 ? PAL.verdigrisLight : PAL.verdigrisDark;
        else if (row.y >= 85) col = PAL.brassBright;
        else if (hd > row.r - 1.2) col = PAL.brassMid;
        g.set(LX + dx, row.y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // 3B. Hexagonal Brass Base Pan & Lower Drop Finial (y = 60..64)
  for (let y = 62; y <= 64; y += 1) {
    const r = y === 64 ? 7.4 : (y === 63 ? 6.4 : 4.8);
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const hd = hexDist(dx, dz);
        if (hd > r) continue;
        const col = y === 64 && hd > 6.0 ? PAL.brassBright : (y === 62 ? PAL.bronzeDark : PAL.brassMid);
        g.set(LX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }
  // Tapered brass drop finial below lantern pan
  g.box(LX - 1, 61, CZ - 1, LX + 1, 61, CZ + 1, PAL.bronzeMid, 'metallic_forged');
  g.set(LX, 60, CZ, PAL.giltEdge, 'metallic_forged');

  // 3C. Openwork Hexagonal Brass Cage & Explicitly Hollowed Interior via g.clear() (y = 65..78)
  // First clear the entire lantern interior cavity so no stray voxels block the 6 open windows
  for (let y = 65; y <= 78; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (hexDist(dx, dz) <= 6.2) {
          g.clear(LX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Six vertical forged-brass corner mullions around the hexagonal perimeter (r = 6.6)
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3 + Math.PI / 6;
    const mx = Math.round(LX + Math.cos(ang) * 6.5);
    const mz = Math.round(CZ + Math.sin(ang) * 6.5);
    for (let y = 64; y <= 79; y += 1) {
      const col = y === 71 || y === 72 ? PAL.giltEdge : (y % 3 === 0 ? PAL.brassBright : PAL.brassMid);
      g.set(mx, y, mz, col, 'metallic_forged');
      // Slightly thicken mullion inward on top & bottom shoulders
      if (y === 65 || y === 78) {
        g.set(Math.round(LX + Math.cos(ang) * 5.6), y, Math.round(CZ + Math.sin(ang) * 5.6), PAL.bronzeMid, 'metallic_forged');
      }
    }
  }
  // Delicate horizontal hexagonal brass guard ring at y = 65 & y = 78
  for (const ry of [65, 78]) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const hd = hexDist(dx, dz);
        if (hd >= 5.9 && hd <= 6.9) {
          g.set(LX + dx, ry, CZ + dz, ((dx + dz) & 1) === 0 ? PAL.brassBright : PAL.bronzeMid, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. WARM AMBER GUIDE-RUNE CRYSTAL CORE SEATED INSIDE LANTERN (y = 65..77)
  // =========================================================================
  // Bronze lotus crystal-holder pedestal rising solidly from lantern floor (y = 65..67)
  g.box(LX - 2, 65, CZ - 2, LX + 2, 65, CZ + 2, PAL.bronzeMid, 'metallic_forged');
  g.box(LX - 1, 66, CZ - 1, LX + 1, 67, CZ + 1, PAL.brassBright, 'metallic_forged');

  // Faceted glowing warm-amber guide-rune crystal (y = 67..77, centered at LY = 72)
  const LY = 72;
  for (let dy = -5; dy <= 5; dy += 1) {
    const r = Math.max(0.8, 3.3 * (1 - Math.abs(dy) / 5.6));
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const oct = Math.abs(dx) + Math.abs(dz);
        if (oct > r + 0.5) continue;
        if (oct <= 1.2 && Math.abs(dy) <= 3) {
          g.set(LX + dx, LY + dy, CZ + dz, Math.abs(dy) <= 1 ? PAL.flameWhite : PAL.amberGlow, 'emissive_rune');
        } else if (Math.abs(dy) <= 2 && oct <= 2.2) {
          g.set(LX + dx, LY + dy, CZ + dz, PAL.amberBright, 'emissive_rune');
        } else {
          const col = dy > 1 ? PAL.amberBright : (dy < -1 ? PAL.amberDeep : PAL.amberMid);
          g.set(LX + dx, LY + dy, CZ + dz, col, 'translucent_crystal');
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
  name: '迷雾引路提灯柱',
  nameEn: 'Fog Guide Lantern',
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
