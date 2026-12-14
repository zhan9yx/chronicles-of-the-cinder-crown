/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-10): Full-pack 24/24 V3 Mastercraft architectural
 * resculpts for pack_c9_grand_capital_core_plazas across the four Grand Capitals:
 *   1. Dawncrest Royal Capital (6 entries)
 *   2. Whitebirch Sylvan Capital (6 entries)
 *   3. Ironvein Royal Hold (6 entries)
 *   4. Frostgate Citadel (6 entries)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero legacy metal jargon (uses Veinsilver / 青纹银), zero external IP terms, and
 *   zero module-top-level Three.js or VoxelCraftGrid allocations.
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.0625; // 1/16m binary-exact micro-voxel pitch

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_GLASS = 'emissive_glass';

/**
 * Running-bond ashlar masonry whose horizontal mortar beds (y % 5 === 0) use
 * directional tile coursing so exposed horizontal masonry shelves/plinths never
 * merge into >1.5m x 1.5m single-color quads.
 */
function masonry(baseHex, mortarCapHex = baseHex) {
  const wallFn = paint('ashlar', baseHex);
  const capFn = paint('tile', mortarCapHex);
  return (x, y, z) => (y % 5 === 0 ? capFn(x, y, z) : wallFn(x, y, z));
}

/* ============================================================================
 * 1. Four Starkly Contrasted Grand Capital Material Palettes
 * ========================================================================== */

const PALETTES = Object.freeze({
  dawncrest: {
    wall: masonry(0xe3d4b8, 0xcab693),
    accentStone: masonry(0xc8a572, 0xb5915e),
    plaster: paint('plaster', 0xf0e4cc),
    courtTile: paint('tile', 0xd5c3a1),
    paver: paint('tile', 0xbfa173),
    floorTile: paint('tile', 0xc9b18a),
    timber: paint('timber', 0x7a5132),
    plank: paint('timber', 0xb68452),
    roof: paint('tile', 0x2b4d8c),
    roofTrim: paint('tile', 0x3b63a8),
    metal: paint('metal', 0xe5b548),
    darkMetal: paint('metal', 0x997036),
    banner: paint('silk', 0xa9282c),
    clothAlt: paint('silk', 0xead8b5),
    glaze: paint('glaze', 0x3e8cb4),
    shutter: 0x2b4d8c,
    glow: 0xffd56e,
    ember: 0xff9b38,
  },
  whitebirch: {
    wall: paint('timber', 0xdcd8ce),
    accentStone: masonry(0x88a192, 0x738e7f),
    plaster: paint('plaster', 0xe5ece6),
    courtTile: paint('tile', 0x779383),
    paver: paint('tile', 0x62806f),
    floorTile: paint('tile', 0x95ab9b),
    timber: paint('timber', 0x89775d),
    plank: paint('timber', 0xb7a88b),
    roof: paint('tile', 0x286e57),
    roofTrim: paint('thatch', 0x3b8662),
    metal: paint('metal', 0xb8cac4),
    darkMetal: paint('metal', 0x617a73),
    banner: paint('silk', 0x458e8a),
    clothAlt: paint('silk', 0xd7e8e0),
    glaze: paint('glaze', 0x4ba89f),
    shutter: 0x2f755e,
    glow: 0x8cf2e2,
    ember: 0xc9fae8,
  },
  ironvein: {
    wall: masonry(0x494c55, 0x3d4048),
    accentStone: masonry(0x7c5647, 0x68473b),
    brick: masonry(0x8c4331, 0x733627),
    plaster: paint('plaster', 0x746d68),
    courtTile: paint('tile', 0x52555f),
    paver: paint('tile', 0x67534a),
    floorTile: paint('tile', 0x5d5856),
    timber: paint('timber', 0x4b3326),
    plank: paint('timber', 0x7f583c),
    roof: paint('tile', 0x346b62),
    roofTrim: paint('tile', 0x46505a),
    metal: paint('metal', 0xba653b),
    brass: paint('metal', 0xd6a03e),
    darkMetal: paint('metal', 0x313640),
    veinsilver: paint('glaze', 0x64c9de),
    banner: paint('silk', 0x9b3723),
    clothAlt: paint('silk', 0xc49c68),
    glaze: paint('glaze', 0xd96226),
    shutter: 0x356960,
    glow: 0xffb340,
    ember: 0xff6a21,
  },
  frostgate: {
    wall: masonry(0x5c6978, 0x4d5967),
    accentStone: masonry(0x424c58, 0x37404b),
    plaster: paint('plaster', 0xddd5c1),
    courtTile: paint('tile', 0x53606e),
    paver: paint('tile', 0x667483),
    snow: paint('tile', 0xdbe5ee),
    floorTile: paint('tile', 0x6b5c4e),
    timber: paint('timber', 0x453126),
    plank: paint('timber', 0x7c5b43),
    roof: paint('tile', 0x384655),
    roofTrim: paint('thatch', 0xc9d7e3),
    metal: paint('metal', 0x768597),
    darkMetal: paint('metal', 0x363f4b),
    fur: paint('fur', 0x6e5645),
    banner: paint('silk', 0x2e4e70),
    clothAlt: paint('silk', 0xc9bfa9),
    glaze: paint('glaze', 0x6ba7c4),
    shutter: 0x34495e,
    glow: 0xffc864,
    ember: 0xff842c,
  },
});

/* ============================================================================
 * 2. Shared Architectural & Detail Helpers
 * ========================================================================== */

function finishV3(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function buildCourtyardBase(g, W, D, pal, curbInset = 4) {
  g.box(0, 0, 0, W - 1, 1, D - 1, pal.courtTile);
  g.box(curbInset, 2, curbInset, W - 1 - curbInset, 2, D - 1 - curbInset, pal.paver);
  // Corner plinth bollards and subtle border trim anchoring the full [0..W-1] x [0..D-1] footprint
  for (const cx of [1, W - 4]) {
    for (const cz of [1, D - 4]) {
      g.box(cx, 2, cz, cx + 2, 9, cz + 2, pal.accentStone);
      g.box(cx, 10, cz, cx + 2, 11, cz + 2, pal.metal, MAT_METAL);
    }
  }
  for (let x = 8; x <= W - 10; x += 22) {
    g.box(x, 2, 1, x + 3, 4, 3, pal.accentStone);
    g.box(x, 2, D - 4, x + 3, 4, D - 2, pal.accentStone);
  }
  for (let z = 8; z <= D - 10; z += 22) {
    g.box(1, 2, z, 3, 4, z + 3, pal.accentStone);
    g.box(W - 4, 2, z, W - 2, 4, z + 3, pal.accentStone);
  }
}

function stampStreetLanternPost(g, x, y0, z, height, pal) {
  g.box(x - 1, y0, z - 1, x + 1, y0 + 4, z + 1, pal.accentStone);
  g.box(x, y0 + 5, z, x, y0 + height, z, pal.darkMetal, MAT_METAL);
  g.box(x, y0 + height - 2, z, x, y0 + height, z + 3, pal.darkMetal, MAT_METAL);
  g.box(x - 1, y0 + height - 7, z + 2, x + 1, y0 + height - 4, z + 4, pal.glow, MAT_GLOW);
  g.box(x - 2, y0 + height - 3, z + 1, x + 2, y0 + height - 2, z + 5, pal.metal, MAT_METAL);
}

function stampHangingBanner(g, x, yTop, yBot, z, halfW, alongZ, bannerPaint, trimPaint) {
  if (alongZ) {
    g.box(x, yTop, z - halfW - 1, x, yTop + 1, z + halfW + 1, trimPaint, MAT_METAL);
    for (let y = yBot; y <= yTop - 1; y += 1) {
      const taper = y < yBot + 6 ? 6 - (y - yBot) : 0;
      const hw = Math.max(1, halfW - Math.floor(taper * 0.5));
      g.box(x, y, z - hw, x, y, z + hw, bannerPaint);
    }
  } else {
    g.box(x - halfW - 1, yTop, z, x + halfW + 1, yTop + 1, z, trimPaint, MAT_METAL);
    for (let y = yBot; y <= yTop - 1; y += 1) {
      const taper = y < yBot + 6 ? 6 - (y - yBot) : 0;
      const hw = Math.max(1, halfW - Math.floor(taper * 0.5));
      g.box(x - hw, y, z, x + hw, y, z, bannerPaint);
    }
  }
}

function stampSideWindowX(g, wallX, y, z, side, pal) {
  const inX = side > 0 ? wallX - 3 : wallX + 3;
  const mulX = side > 0 ? wallX - 1 : wallX + 1;
  const sillX0 = Math.min(wallX - 1, wallX + side * 2);
  const sillX1 = Math.max(wallX + 1, wallX + side * 2);
  g.clearBox(Math.min(wallX - 2, wallX + side * 2), y, z - 6, Math.max(wallX + 2, wallX - side * 4), y + 14, z + 6);
  g.box(inX, y, z - 6, inX, y + 14, z + 6, pal.glow, MAT_GLASS);
  for (const dz of [-6, -2, 2, 6]) {
    g.box(mulX, y, z + dz, wallX, y + 14, z + dz, pal.timber);
  }
  for (const dy of [-1, 7, 15]) {
    g.box(sillX0, y + dy, z - 8, sillX1, y + dy + 1, z + 8, pal.timber);
  }
}

function stampOctagonDrumAndDome(g, cx, cz, yBase, rDrum, drumH, domeH, finialTopY, pal, domeCover = pal.metal, domeMat = 1) {
  for (let dz = -rDrum; dz <= rDrum; dz += 1) {
    for (let dx = -rDrum; dx <= rDrum; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct <= rDrum && oct >= rDrum - 4) {
        g.box(cx + dx, yBase, cz + dz, cx + dx, yBase + drumH, cz + dz, pal.wall);
      } else if (oct < rDrum - 4) {
        g.box(cx + dx, yBase, cz + dz, cx + dx, yBase + 2, cz + dz, pal.plank);
      }
      if (oct === rDrum + 1) {
        g.box(cx + dx, yBase + drumH - 2, cz + dz, cx + dx, yBase + drumH, cz + dz, pal.accentStone);
      }
    }
  }
  // Drum clerestory lit lancets
  for (const s of [-1, 1]) {
    g.box(cx + s * (rDrum - 1), yBase + 4, cz - 3, cx + s * rDrum, yBase + drumH - 4, cz + 3, pal.glow, MAT_GLASS);
    g.box(cx - 3, yBase + 4, cz + s * (rDrum - 1), cx + 3, yBase + drumH - 4, cz + s * rDrum, pal.glow, MAT_GLASS);
  }
  const yDome0 = yBase + drumH + 1;
  for (let y = 0; y <= domeH; y += 1) {
    const t = y / Math.max(1, domeH);
    const r = Math.max(2, Math.round((rDrum + 2) * Math.sqrt(Math.max(0.04, 1 - t * t * 0.92))));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && (dist >= r - 2.6 || y >= domeH - 2)) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          g.set(
            cx + dx,
            yDome0 + y,
            cz + dz,
            (isRib ? pal.metal : domeCover)(cx + dx, yDome0 + y, cz + dz),
            isRib ? MAT_METAL : domeMat
          );
        }
      }
    }
  }
  const ySpire0 = yDome0 + domeH;
  if (finialTopY >= ySpire0) {
    g.box(cx - 2, ySpire0 - 1, cz - 2, cx + 2, Math.min(finialTopY, ySpire0 + 3), cz + 2, pal.metal, MAT_METAL);
    g.box(cx - 1, ySpire0, cz - 1, cx + 1, Math.max(ySpire0, finialTopY - 3), cz + 1, pal.metal, MAT_METAL);
    g.box(cx, Math.max(ySpire0, finialTopY - 5), cz, cx, finialTopY, cz, pal.metal, MAT_METAL);
  }
}

function stampBrazier(g, cx, y0, cz, r, pal) {
  g.box(cx - r, y0, cz - r, cx + r, y0 + 3, cz + r, pal.accentStone);
  lathe(
    g,
    cx,
    cz,
    [
      [y0 + 3, Math.max(2, r - 1)],
      [y0 + 7, Math.max(2, r - 2)],
      [y0 + 11, r + 1],
      [y0 + 14, r + 2],
    ],
    pal.darkMetal,
    MAT_METAL
  );
  g.ellipsoid(cx, y0 + 15, cz, r, 2.2, r, pal.ember, MAT_GLOW);
  g.ellipsoid(cx, y0 + 18, cz, Math.max(1.5, r * 0.6), 3.2, Math.max(1.5, r * 0.6), pal.glow, MAT_GLOW);
}

function buildLadder(g, x, y0, y1, z, pal, alongX = false) {
  if (alongX) {
    g.box(x, y0, z - 3, x + 1, y1, z - 2, pal.timber);
    g.box(x, y0, z + 2, x + 1, y1, z + 3, pal.timber);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x, y, z - 2, x + 1, y, z + 2, pal.plank);
    }
  } else {
    g.box(x - 3, y0, z, x - 2, y1, z + 1, pal.timber);
    g.box(x + 2, y0, z, x + 3, y1, z + 1, pal.timber);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x - 2, y, z, x + 2, y, z + 1, pal.plank);
    }
  }
}

function buildBalustrade(g, x0, x1, y, z0, z1, pal, gap = null) {
  const skip = (x, z) => gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;
  for (let x = x0; x <= x1; x += 1) {
    if (!skip(x, z0)) {
      if (x % 6 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 10, z0 + 1, pal.timber);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, pal.plank);
      g.box(x, y + 9, z0, x, y + 10, z0 + 1, pal.timber);
    }
    if (!skip(x, z1)) {
      if (x % 6 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 10, z1, pal.timber);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, pal.plank);
      g.box(x, y + 9, z1 - 1, x, y + 10, z1, pal.timber);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!skip(x0, z)) {
      if (z % 6 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 10, z, pal.timber);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, pal.plank);
      g.box(x0, y + 9, z, x0 + 1, y + 10, z, pal.timber);
    }
    if (!skip(x1, z)) {
      if (z % 6 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 10, z, pal.timber);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, pal.plank);
      g.box(x1 - 1, y + 9, z, x1, y + 10, z, pal.timber);
    }
  }
}

/**
 * Core 2-story enterable Grand Capital building builder satisfying all `house()` V3 checks:
 *  - grade = 4 (0.25m stepped plinth above y = 0 courtyard apron -> doorBaseY = 0.25 <= 0.6)
 *  - 16 or 18 internal treads (rise = 3, run = 5, width = 18) with guaranteed 2.0m clear headroom
 *  - >= 84% solid 1F & 2F floor slabs, >= 2.625m story clear heights
 *  - 5-cell masonry/timber walls, perimeter eave closures, `lockRoof` roofSeams
 *  - Unobstructed 29x40 (1.8125m x 2.5m) grand doorway with solid threshold
 *
 * Calls `decorateFn(g, info)` before final staircase & doorway clearance seals so bespoke
 * wings, domes, towers, hearths, and furnishings never accidentally block the stairwell or door.
 */
function buildCapitalTwoStoryHouse(id, ctx, cfg, decorateFn) {
  const {
    W,
    H,
    D,
    a,
    b,
    c,
    d,
    treads = 16,
    plate = 99,
    pal,
    hip = true,
    rise = 34,
    kick = 3,
    sag = 0,
    over = 6,
    rooms = ['主议事厅', '二层秘阁'],
  } = cfg;

  const g = grid(W, H, D, VS);
  const grade = 4;
  const secondFloorCells = treads * 3;
  const secondFloorM = +(secondFloorCells * VS).toFixed(4);
  const floor = grade + secondFloorCells - 1;
  const mid = Math.floor((a + b) / 2);

  // 1. Courtyard base & stepped house plinth (y = 0..3)
  buildCourtyardBase(g, W, D, pal, 3);
  g.box(Math.max(1, a - 4), 0, Math.max(1, c - 4), Math.min(W - 2, b + 4), 3, Math.min(D - 2, d + 4), pal.paver);
  g.box(a + 4, 0, c + 4, b - 4, 3, d - 4, pal.floorTile);

  // 2. Second floor structural joists & slab (y = floor - 2 .. floor)
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, pal.timber);
  }
  g.box(a, floor - 2, c, b, floor, d, pal.plank);

  // 3. Five-cell perimeter structural walls up to plate + 1
  g.box(a, 4, c, b, plate + 1, c + 4, pal.wall);
  g.box(a, 4, d - 4, b, plate + 1, d, pal.wall);
  g.box(a, 4, c, a + 4, plate + 1, d, pal.wall);
  g.box(b - 4, 4, c, b, plate + 1, d, pal.wall);

  // Architectural base dado, mid-story belt course, eave cornice, and corner quoins
  for (const yBand of [4, 11, floor - 2, plate - 4]) {
    const bandPaint = yBand < 16 ? pal.accentStone : pal.timber;
    g.box(a - 2, yBand, c - 2, b + 2, yBand + 2, c + 4, bandPaint);
    g.box(a - 2, yBand, d - 4, b + 2, yBand + 2, d + 2, bandPaint);
    g.box(a - 2, yBand, c - 2, a + 4, yBand + 2, d + 2, bandPaint);
    g.box(b - 4, yBand, c - 2, b + 2, yBand + 2, d + 2, bandPaint);
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, 3, qz - 2, qx + 2, plate + 1, qz + 2, pal.timber);
      for (let y = 4; y <= plate - 6; y += 10) {
        g.box(qx - 3, y, qz - 3, qx + 3, y + 4, qz + 3, pal.accentStone);
      }
    }
  }
  // Pilaster ribs along front & back walls
  for (const px of [mid - 26, mid + 26]) {
    if (px > a + 10 && px < b - 10) {
      g.box(px - 2, 4, c - 2, px + 2, plate, c + 1, pal.accentStone);
      g.box(px - 2, 4, d - 1, px + 2, plate, d + 2, pal.accentStone);
    }
  }

  // 4. Recessed mullioned windows on all 4 facades (strictly below plate - 7)
  const winY1 = 18;
  const winY2 = floor + 10;
  for (const wx of [a + 26, b - 26]) {
    windowBay(g, wx, winY1, d, pal.timber, pal.shutter, 1);
    windowBay(g, wx, winY2, d, pal.timber, pal.shutter, 1);
    windowBay(g, wx, winY1, c, pal.timber, pal.shutter, -1);
    windowBay(g, wx, winY2, c, pal.timber, pal.shutter, -1);
  }
  windowBay(g, mid, winY2, d, pal.timber, pal.shutter, 1);
  for (const wz of [c + 28, d - 28]) {
    stampSideWindowX(g, a, winY1, wz, -1, pal);
    stampSideWindowX(g, a, winY2, wz, -1, pal);
    stampSideWindowX(g, b, winY1, wz, 1, pal);
    stampSideWindowX(g, b, winY2, wz, 1, pal);
  }

  // 5. Eave rafters & locked main roof
  for (let x = a + 4; x <= b - 4; x += 12) {
    g.box(x, plate - 4, c - 5, x + 2, plate - 2, d + 5, pal.timber);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: pal.roof,
    wall: pal.wall,
    over,
  });

  // 6. Standard Base Interior Furnishings (away from west stairwell & front foyer)
  // Partition arch & council/guild tables on 1F & 2F east bays
  const deskX = Math.min(b - 28, mid + 28);
  const deskZ = Math.floor((c + d) * 0.5) - 8;
  for (const fy of [4, floor + 1]) {
    g.box(deskX - 16, fy, deskZ - 12, deskX + 16, fy, deskZ + 12, pal.banner);
    for (const lx of [deskX - 12, deskX + 10]) {
      for (const lz of [deskZ - 8, deskZ + 6]) {
        g.box(lx, fy + 1, lz, lx + 2, fy + 12, lz + 2, pal.timber);
      }
    }
    g.box(deskX - 14, fy + 12, deskZ - 10, deskX + 14, fy + 14, deskZ + 10, pal.plank);
    g.box(deskX - 6, fy + 15, deskZ - 4, deskX + 4, fy + 15, deskZ + 3, pal.clothAlt);
    lathe(g, deskX + 8, deskZ, [[fy + 15, 2], [fy + 18, 1.2], [fy + 21, 2.2]], pal.glow, MAT_GLOW);
    // North wall archive shelf / cabinet
    g.box(mid + 12, fy, c + 5, b - 10, fy + 32, c + 11, pal.timber);
    for (let sy = fy + 7; sy <= fy + 28; sy += 7) {
      g.box(mid + 13, sy, c + 6, b - 11, sy + 1, c + 12, pal.plank);
      for (let bx = mid + 15; bx <= b - 15; bx += 5) {
        g.box(bx, sy + 2, c + 6, bx + 3, sy + 6, c + 10, bx % 2 === 0 ? pal.banner : pal.clothAlt);
      }
    }
  }

  // 7. Grand front portico frame & stepped approach
  for (const s of [-1, 1]) {
    const px = mid + s * 18;
    g.box(px - 3, 3, d - 2, px + 3, 47, d + 4, pal.accentStone);
    g.box(px - 2, 2, d + 11, px + 2, 46, d + 15, pal.accentStone);
  }
  g.box(mid - 22, 45, d - 1, mid + 22, 49, d + 16, pal.accentStone);
  for (let i = 0; i <= 16; i += 1) {
    g.box(mid - 24, 53 - Math.floor(i / 3), d + i, mid + 24, 55 - Math.floor(i / 3), d + i, pal.roof);
  }
  g.box(mid - 20, 0, d + 1, mid + 20, 3, d + 15, pal.paver);
  g.box(mid - 22, 0, d + 15, mid + 22, 2, Math.min(D - 2, d + 21), pal.courtTile);

  const stairs = {
    x: a + 7,
    z: d - 14,
    width: 18,
    treads,
    run: 5,
    rise: 3,
  };

  // 8. Bespoke Capital Superstructures, Wings, Chimneys & Props
  if (typeof decorateFn === 'function') {
    decorateFn(g, { W, H, D, a, b, c, d, mid, grade, floor, plate, stairs, pal });
  }

  // 9. Seal perimeter eave ring [plate - 2 .. plate + 1] in case any exterior wing touched it
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, pal.wall(x, y, c));
      if (!g.get(x, y, d)) g.set(x, y, d, pal.wall(x, y, d));
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, pal.wall(a, y, z));
      if (!g.get(b, y, z)) g.set(b, y, z, pal.wall(b, y, z));
    }
  }

  // 10. Authoritative Internal Staircase & 2.0m Clear Headroom Guarantee
  g.clearBox(stairs.x, floor - 5, stairs.z - treads * 5 - 3, stairs.x + 16, floor + 1, stairs.z);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5;
    g.box(stairs.x, Math.max(3, ty - 5), tz - 5, stairs.x + 17, ty, tz, pal.plank);
    g.box(stairs.x, Math.max(3, ty - 7), tz - 5, stairs.x + 1, ty, tz, pal.timber);
    g.box(stairs.x + 16, Math.max(3, ty - 7), tz - 5, stairs.x + 17, ty, tz, pal.timber);
    g.box(stairs.x + 17, ty + 1, tz - 2, stairs.x + 17, ty + 12, tz - 1, pal.timber);
  }
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5 - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + 15, ty + 32, tz + 1);
  }
  // Guardrail along east side of stairwell opening on 2F
  g.box(stairs.x + 17, floor + 1, stairs.z - treads * 5 - 3, stairs.x + 18, floor + 13, stairs.z + 1, pal.timber);

  // 11. Authoritative Grand Front Doorway & Threshold Seal
  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, pal.paver);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 39, d + 4);

  const upperStoryM = +(((plate - floor) * VS)).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: deskX, z: deskZ },
      { floor: 1, x: mid + 18, z: c + 12 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 40 / 16 },
    doorBaseY: grade * VS,
    storyHeightsMeters: [secondFloorM, upperStoryM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+(((b - a - 9) * VS)).toFixed(4), +(((d - c - 9) * VS)).toFixed(4)],
  };

  return finishV3(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 3. Capital 1: Dawncrest Royal Capital (6 Entries)
 * ========================================================================== */

// 1. c9_cap_dc_sun_crown_chancery (212 x 196 x 166) — house()
function buildDcSunCrownChancery(id, ctx) {
  const pal = PALETTES.dawncrest;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 212,
      H: 196,
      D: 166,
      a: 26,
      b: 185,
      c: 18,
      d: 139,
      treads: 18,
      plate: 105,
      pal,
      hip: true,
      rise: 28,
      kick: 3,
      over: 6,
      rooms: ['金顶册封议政厅', '王室法典秘藏阁'],
    },
    (g, { mid, d, plate }) => {
      // Symmetrical flanking treaty colonnade wings (x = 2..25 and x = 186..209)
      for (const [wx0, wx1] of [
        [2, 25],
        [186, 209],
      ]) {
        g.box(wx0, 2, 28, wx1, 4, 128, pal.paver);
        for (let z = 32; z <= 122; z += 18) {
          g.box(wx0 + 2, 5, z, wx0 + 6, 48, z + 4, pal.accentStone);
          g.box(wx1 - 6, 5, z, wx1 - 2, 48, z + 4, pal.accentStone);
        }
        g.box(wx0 + 1, 49, 26, wx1 - 1, 53, 130, pal.wall);
        for (let i = 0; i <= 11; i += 1) {
          g.box(wx0 + i, 54 + Math.floor(i / 2), 26, wx1 - i, 56 + Math.floor(i / 2), 130, pal.roof);
        }
      }
      // Ribbed royal golden sun-crown dome & sun-halo finial reaching y = 195
      stampOctagonDrumAndDome(g, mid, 78, plate + 18, 28, 22, 34, 195, pal, pal.metal, MAT_METAL);
      // Radiant sun-crown halo ring at y = 186..193
      for (let ang = 0; ang < 12; ang += 1) {
        const rad = (ang / 12) * Math.PI * 2;
        const rx = mid + Math.round(Math.cos(rad) * 8);
        const ry = 187 + Math.round(Math.sin(rad) * 6);
        strand(g, [[mid, 187, 78], [rx, Math.min(195, Math.max(178, ry)), 78]], pal.metal, 0, MAT_METAL);
      }
      // Crimson royal banners & forecourt treaty fountains
      for (const bx of [48, 80, 132, 164]) {
        stampHangingBanner(g, bx, 96, 58, d + 2, 5, false, pal.banner, pal.metal);
      }
      for (const fx of [42, 170]) {
        g.box(fx - 10, 3, d + 8, fx + 10, 9, d + 22, pal.accentStone);
        g.box(fx - 7, 9, d + 11, fx + 7, 10, d + 19, pal.glaze);
        lathe(g, fx, d + 15, [[10, 3], [16, 1.5], [20, 4]], pal.metal, MAT_METAL);
      }
      stampStreetLanternPost(g, 14, 3, 156, 26, pal);
      stampStreetLanternPost(g, 197, 3, 156, 26, pal);
    }
  );
}

// 2. c9_cap_dc_sundial_obelisk_fountain (156 x 178 x 152) — plaza_pavilion_stall
function buildDcSundialObeliskFountain(id, ctx) {
  const pal = PALETTES.dawncrest;
  const W = 156;
  const H = 178;
  const D = 152;
  const g = grid(W, H, D, VS);
  const cx = 78;
  const cz = 74;

  buildCourtyardBase(g, W, D, pal, 3);
  // Broad elevated sunlit ceremonial plaza deck (y = 3..5)
  g.box(10, 2, 10, 145, 5, 141, pal.courtTile);
  g.box(18, 5, 18, 137, 5, 133, pal.paver);

  // Octagonal fountain curb & lapis-mosaic water basin around central pedestal
  for (let dz = -34; dz <= 34; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct <= 34 && oct >= 30) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 13, cz + dz, pal.wall);
        g.box(cx + dx, 14, cz + dz, cx + dx, 15, cz + dz, pal.accentStone);
      } else if (oct < 30 && oct >= 14) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 10, cz + dz, pal.glaze);
      } else if (oct < 14) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 24, cz + dz, pal.accentStone);
      }
    }
  }
  // 12 radial gilded bronze hour markers inlaid on plaza deck
  for (let hr = 0; hr < 12; hr += 1) {
    const rad = (hr / 12) * Math.PI * 2;
    const x1 = cx + Math.round(Math.cos(rad) * 36);
    const z1 = cz + Math.round(Math.sin(rad) * 36);
    const x2 = cx + Math.round(Math.cos(rad) * 44);
    const z2 = cz + Math.round(Math.sin(rad) * 44);
    strand(g, [[x1, 5, z1], [x2, 5, z2]], pal.metal, 0, MAT_METAL);
  }

  // Soaring tapered sandstone & limestone sundial obelisk + gilded pyramidion reaching y = 177
  for (let y = 25; y <= 156; y += 1) {
    const t = (y - 25) / 131;
    const hw = Math.max(4, Math.round(11 - t * 6.5));
    g.box(cx - hw, y, cz - hw, cx + hw, y, cz + hw, y % 16 < 2 ? pal.metal : pal.wall, y % 16 < 2 ? MAT_METAL : 1);
  }
  for (let y = 157; y <= 173; y += 1) {
    const hw = Math.max(1, Math.round(5 * (1 - (y - 157) / 17)));
    g.box(cx - hw, y, cz - hw, cx + hw, y, cz + hw, pal.metal, MAT_METAL);
  }
  g.box(cx, 174, cz, cx, 177, cz, pal.metal, MAT_METAL);
  // Projecting bronze gnomon spear & sun-ring
  strand(g, [[cx, 92, cz + 6], [cx, 104, cz + 24]], pal.darkMetal, 1, MAT_METAL);
  strand(g, [[cx, 78, cz + 7], [cx, 102, cz + 21]], pal.metal, 0, MAT_METAL);

  // Four gilded water-spout basins arcing into the octagonal pool
  for (const [sx, sz] of [
    [15, 0],
    [-15, 0],
    [0, 15],
    [0, -15],
  ]) {
    g.box(cx + sx - 2, 16, cz + sz - 2, cx + sx + 2, 20, cz + sz + 2, pal.metal, MAT_METAL);
    strand(
      g,
      [
        [cx + sx, 18, cz + sz],
        [cx + Math.round(sx * 1.45), 16, cz + Math.round(sz * 1.45)],
        [cx + Math.round(sx * 1.75), 10, cz + Math.round(sz * 1.75)],
      ],
      pal.glaze,
      1
    );
  }

  // Flanking East & West curved sandstone proclamation colonnades (x = 8..26 and x = 129..147)
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 14 : 138;
    for (let z = 26; z <= 118; z += 18) {
      g.box(baseX - 3, 6, z - 2, baseX + 3, 56, z + 2, pal.accentStone);
      g.box(baseX - 4, 55, z - 3, baseX + 4, 58, z + 3, pal.wall);
    }
    g.box(baseX - 5, 59, 24, baseX + 5, 65, 122, pal.wall);
    g.box(baseX - 6, 66, 22, baseX + 6, 70, 124, pal.roof);
    stampHangingBanner(g, baseX - side * 5, 56, 24, 53, 5, true, pal.banner, pal.metal);
    stampHangingBanner(g, baseX - side * 5, 56, 24, 89, 5, true, pal.banner, pal.metal);
  }
  stampStreetLanternPost(g, 28, 6, 132, 26, pal);
  stampStreetLanternPost(g, 127, 6, 132, 26, pal);

  const clearPassage = { x0: 52, x1: 103, y0: 6, y1: 45, z0: 112, z1: 137 };
  g.box(clearPassage.x0, 3, clearPassage.z0, clearPassage.x1, 5, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨曜王都八角叠水池与鎏金方尖日晷宣诏广场',
    deck: { x0: 18, x1: 137, z0: 18, z1: 133, y: 5 },
    clearPassage,
    focalBox: { x0: cx - 14, x1: cx + 14, y0: 6, y1: 177, z0: cz - 14, z1: cz + 14 },
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 3. c9_cap_dc_knights_concord_keep (192 x 154 x 160) — house()
function buildDcKnightsConcordKeep(id, ctx) {
  const pal = PALETTES.dawncrest;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 192,
      H: 154,
      D: 160,
      a: 24,
      b: 167,
      c: 16,
      d: 129,
      treads: 16,
      plate: 101,
      pal,
      hip: true,
      rise: 32,
      kick: 2,
      over: 6,
      rooms: ['骑士团纹章演武堂', '战略沙盘军议阁'],
    },
    (g, { a, b, mid, d }) => {
      // Twin projecting front octagonal heraldic bastion towers (y = 3..153)
      for (const tx of [a - 4, b + 4]) {
        const tz = d - 2;
        for (let dz = -14; dz <= 14; dz += 1) {
          for (let dx = -14; dx <= 14; dx += 1) {
            const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
            if (oct <= 14) {
              // Avoid intruding into the central doorway clear zone
              if (Math.abs(tx + dx - mid) <= 18) continue;
              g.box(tx + dx, 3, tz + dz, tx + dx, 134, tz + dz, oct >= 11 ? pal.wall : pal.plank);
            }
            if (oct === 15 && Math.abs(tx + dx - mid) > 18) {
              g.box(tx + dx, 130, tz + dz, tx + dx, 136, tz + dz, pal.accentStone);
              if ((dx + dz) % 4 === 0) {
                g.box(tx + dx, 137, tz + dz, tx + dx, 141, tz + dz, pal.wall);
              }
            }
          }
        }
        // Pointed lapis turret cap & golden lance finial reaching y = 153
        for (let y = 0; y <= 14; y += 1) {
          const r = Math.max(1, 13 - y);
          g.box(tx - r, 135 + y, tz - r, tx + r, 135 + y, tz + r, pal.roof);
        }
        g.box(tx, 149, tz, tx, 153, tz, pal.metal, MAT_METAL);
        stampHangingBanner(g, tx, 118, 62, tz + 15, 5, false, pal.banner, pal.metal);
      }
      // Forecourt lance racks & padded wooden training dummies
      for (const side of [-1, 1]) {
        const rx = mid + side * 52;
        g.box(rx - 10, 3, 142, rx + 10, 16, 145, pal.timber);
        for (let lx = rx - 8; lx <= rx + 8; lx += 4) {
          g.box(lx, 4, 143, lx, 34, 143, pal.plank);
          g.box(lx, 35, 143, lx, 38, 143, pal.metal, MAT_METAL);
        }
      }
    }
  );
}

// 4. c9_cap_dc_vaulted_grain_arcade (218 x 122 x 118) — plaza_pavilion_stall
function buildDcVaultedGrainArcade(id, ctx) {
  const pal = PALETTES.dawncrest;
  const W = 218;
  const H = 122;
  const D = 118;
  const g = grid(W, H, D, VS);

  buildCourtyardBase(g, W, D, pal, 3);
  g.box(10, 2, 12, 207, 6, 105, pal.paver);
  g.box(16, 6, 18, 201, 6, 99, pal.floorTile);

  // Six pairs of banded sandstone arcade piers & arched side colonnades
  const pierXs = [20, 56, 92, 125, 161, 197];
  for (const px of pierXs) {
    for (const pz of [18, 95]) {
      g.box(px - 4, 7, pz - 3, px + 4, 68, pz + 3, pal.accentStone);
      g.box(px - 5, 7, pz - 4, px + 5, 14, pz + 4, pal.wall);
      g.box(px - 5, 64, pz - 4, px + 5, 68, pz + 4, pal.wall);
    }
    // Transverse vaulted stone arch rib spanning z = 15..102 at y = 68..96
    for (let z = 15; z <= 102; z += 1) {
      const u = Math.abs(z - 58.5) / 44;
      const archY = 68 + Math.round(24 * (1 - u * u));
      g.box(px - 2, archY - 3, z, px + 2, archY + 2, z, pal.accentStone);
    }
  }
  // Continuous barrel-vaulted lapis roof & raised sunlit clerestory monitor reaching y = 121
  for (let z = 12; z <= 105; z += 1) {
    const u = Math.abs(z - 58.5) / 47;
    const yVault = 66 + Math.round(26 * (1 - u * u));
    g.box(12, yVault, z, 205, yVault + 3, z, pal.roof);
  }
  // Raised clerestory lantern gallery (z = 44..73, y = 92..118) + gilded cresting reaching y = 121
  g.box(24, 92, 44, 193, 106, 46, pal.wall);
  g.box(24, 92, 71, 193, 106, 73, pal.wall);
  for (let x = 34; x <= 182; x += 16) {
    g.box(x, 95, 45, x + 8, 103, 45, pal.glow, MAT_GLASS);
    g.box(x, 95, 72, x + 8, 103, 72, pal.glow, MAT_GLASS);
  }
  for (let z = 41; z <= 76; z += 1) {
    const ry = 107 + Math.round(11 * (1 - Math.abs(z - 58.5) / 18));
    g.box(20, ry - 2, z, 197, ry, z, pal.roofTrim);
  }
  g.box(106, 118, 57, 111, 121, 60, pal.metal, MAT_METAL);

  // Grain bins, burlap grain sacks with crimson seals, and brass weighbridge scale along side bays
  for (let bIdx = 0; bIdx < 4; bIdx += 1) {
    const bx = 34 + bIdx * 36;
    // North bay oak grain bins
    g.box(bx - 10, 7, 23, bx + 10, 20, 35, pal.timber);
    g.box(bx - 8, 20, 25, bx + 8, 22, 33, pal.metal);
    // South bay stacked grain sacks
    for (let s = -1; s <= 1; s += 1) {
      g.ellipsoid(bx + s * 6, 11, 86, 4.5, 4, 5, pal.clothAlt);
      g.set(bx + s * 6, 15, 86, pal.banner(bx, 15, 86));
    }
  }
  // Brass balance scale on stone counter at east end (x = 176..190, z = 25..37)
  g.box(174, 7, 24, 192, 20, 36, pal.accentStone);
  g.box(183, 21, 30, 184, 36, 31, pal.metal, MAT_METAL);
  g.box(177, 34, 30, 190, 35, 31, pal.metal, MAT_METAL);

  const clearPassage = { x0: 36, x1: 181, y0: 7, y1: 48, z0: 44, z1: 73 };
  g.box(clearPassage.x0, 4, clearPassage.z0, clearPassage.x1, 6, clearPassage.z1, pal.floorTile);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '晨曜王都双跨高窗石拱丰饶粮市廊与青铜公秤大厅',
    deck: { x0: 12, x1: 205, z0: 14, z1: 103, y: 6 },
    clearPassage,
    canopyY: 64,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 5. c9_cap_dc_belfry_tapestry_atelier (180 x 184 x 144) — house()
function buildDcBelfryTapestryAtelier(id, ctx) {
  const pal = PALETTES.dawncrest;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 180,
      H: 184,
      D: 144,
      a: 14,
      b: 147,
      c: 14,
      d: 121,
      treads: 16,
      plate: 99,
      pal,
      hip: false,
      rise: 30,
      kick: 2,
      sag: 2,
      over: 6,
      rooms: ['织机彩染工坊', '晒锦纹章画室'],
    },
    (g, { b, c, d, floor }) => {
      // Upright timber tapestry loom inside 1F & 2F
      for (const fy of [4, floor + 1]) {
        g.box(96, fy, 42, 98, fy + 34, 44, pal.timber);
        g.box(118, fy, 42, 120, fy + 34, 44, pal.timber);
        g.box(95, fy + 32, 41, 121, fy + 34, 45, pal.plank);
        g.box(99, fy + 10, 43, 117, fy + 31, 43, pal.banner);
      }
      // Tall square carillon clock-belfry tower rising from NE corner (x = 116..147, z = 14..45, y = 100..183)
      g.box(116, 98, 14, 147, 146, 45, pal.wall);
      for (const yBand of [112, 128, 145]) {
        g.box(114, yBand, 12, 149, yBand + 2, 47, pal.accentStone);
      }
      // Four gilded clock dials at y = 116..126
      g.ellipsoid(131, 121, 46, 5, 5, 1, pal.metal, MAT_METAL);
      g.ellipsoid(131, 121, 13, 5, 5, 1, pal.metal, MAT_METAL);
      g.ellipsoid(148, 121, 29, 1, 5, 5, pal.metal, MAT_METAL);
      // Open belfry lantern pillars & hanging bronze carillon bell (y = 147..164)
      for (const px of [117, 144]) {
        for (const pz of [15, 42]) {
          g.box(px, 147, pz, px + 3, 163, pz + 3, pal.accentStone);
        }
      }
      g.box(131, 159, 29, 132, 164, 30, pal.darkMetal, MAT_METAL);
      lathe(g, 131, 29, [[151, 5.5], [154, 4.5], [159, 2.5]], pal.metal, MAT_METAL);
      // Pointed lapis belfry spire & weathervane finial reaching y = 183
      for (let y = 0; y <= 16; y += 1) {
        const r = Math.max(1, 17 - y);
        g.box(131 - r, 164 + y, 29 - r, 132 + r, 164 + y, 30 + r, pal.roof);
      }
      g.box(131, 180, 29, 131, 183, 29, pal.metal, MAT_METAL);

      // East side dye-vat pergola & draped crimson/gold tapestries (x = 148..176, z = 28..112)
      g.box(148, 2, 26, 176, 4, 114, pal.paver);
      for (const pz of [30, 70, 110]) {
        g.box(171, 5, pz, 174, 54, pz + 3, pal.timber);
        g.box(147, 52, pz, 175, 55, pz + 3, pal.timber);
      }
      g.box(160, 55, 28, 163, 57, 113, pal.plank);
      // Parametric woven royal tapestry draped directly from solid crossbeam at x = 161, y = 55
      drape(
        g,
        24,
        24,
        (u, v) => [
          161 + Math.round(Math.sin(u * 0.4 + v * 0.25) * 1.4),
          55 - v,
          36 + u,
        ],
        pal.banner
      );
      drape(
        g,
        22,
        22,
        (u, v) => [
          161 + Math.round(Math.cos(u * 0.35 + v * 0.2) * 1.4),
          55 - v,
          76 + u,
        ],
        pal.clothAlt
      );
      // Stone dye vats below pergola
      lathe(g, 160, 50, [[5, 6], [12, 7]], pal.accentStone);
      g.ellipsoid(160, 12, 50, 5, 1, 5, pal.glaze);
      void b;
      void c;
      void d;
    }
  );
}

// 6. c9_cap_dc_twin_arch_rivergate (204 x 142 x 132) — bridge_aqueduct
function buildDcTwinArchRivergate(id, ctx) {
  const pal = PALETTES.dawncrest;
  const W = 204;
  const H = 142;
  const D = 132;
  const g = grid(W, H, D, VS);

  // Canal bed & stone quay aprons spanning full 204x132 footprint
  g.box(0, 0, 0, W - 1, 2, D - 1, pal.courtTile);
  g.box(44, 2, 0, 159, 3, D - 1, pal.glaze);
  g.box(0, 2, 0, 43, 38, D - 1, pal.wall);
  g.box(160, 2, 0, W - 1, 38, D - 1, pal.wall);
  g.box(0, 38, 0, 43, 38, D - 1, pal.paver);
  g.box(160, 38, 0, W - 1, 38, D - 1, pal.paver);

  // Central cutwater stone pier between the twin canal barge arches (x = 95..108)
  g.box(95, 3, 24, 108, 38, 107, pal.accentStone);
  for (let i = 0; i < 10; i += 1) {
    g.box(95 + Math.floor(i / 2), 3, 14 + i, 108 - Math.floor(i / 2), 26, 14 + i, pal.accentStone);
    g.box(95 + Math.floor(i / 2), 3, 117 - i, 108 - Math.floor(i / 2), 26, 117 - i, pal.accentStone);
  }

  // Twin arched rivergate roadway deck (x = 28..175, z = 42..89, y = 39)
  for (let x = 28; x <= 175; x += 1) {
    const inArch1 = x >= 46 && x <= 93;
    const inArch2 = x >= 110 && x <= 157;
    let archBot = 3;
    if (inArch1) {
      const u = Math.abs(x - 69.5) / 24.5;
      archBot = 24 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    } else if (inArch2) {
      const u = Math.abs(x - 133.5) / 24.5;
      archBot = 24 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(archBot, 35), 38, x, 38, 93, pal.wall);
    g.box(x, 39, 42, x, 39, 89, pal.paver);
  }
  // Crenellated stone parapets OUTSIDE deck z = 42..89 (at z = 37..40 and z = 91..94)
  for (const pz of [37, 91]) {
    g.box(28, 39, pz, 175, 47, pz + 3, pal.accentStone);
    for (let x = 32; x <= 170; x += 10) {
      g.box(x, 48, pz, x + 5, 52, pz + 3, pal.wall);
    }
  }

  // Flanking river-toll watch turrets at West (x = 6..27) and East (x = 176..197) abutments reaching y = 141
  for (const [tx0, tx1] of [
    [6, 27],
    [176, 197],
  ]) {
    const tcx = Math.floor((tx0 + tx1) / 2);
    g.box(tx0, 39, 34, tx1, 108, 97, pal.wall);
    for (const yBand of [58, 82, 107]) {
      g.box(tx0 - 2, yBand, 32, tx1 + 2, yBand + 2, 99, pal.accentStone);
    }
    windowBay(g, tcx, 64, 97, pal.timber, pal.shutter, 1);
    windowBay(g, tcx, 64, 34, pal.timber, pal.shutter, -1);
    lockRoof(g, {
      x0: tx0,
      x1: tx1,
      z0: 34,
      z1: 97,
      plate: 108,
      rise: 24,
      hip: true,
      kick: 2,
      cover: pal.roof,
      wall: pal.wall,
      over: 4,
    });
    g.box(tcx - 1, 132, 65, tcx + 1, 141, 66, pal.metal, MAT_METAL);
    stampHangingBanner(g, tcx, 102, 62, 100, 5, false, pal.banner, pal.metal);
  }

  // Cantilevered timber barge-cargo crane on SW quay (x = 18..34, z = 104..124)
  g.box(22, 39, 104, 27, 84, 109, pal.timber);
  strand(g, [[24, 78, 106], [48, 96, 118]], pal.timber, 2);
  strand(g, [[24, 64, 106], [40, 88, 114]], pal.timber, 1);
  g.box(47, 56, 117, 48, 95, 118, pal.darkMetal, MAT_METAL);
  g.box(44, 48, 114, 51, 55, 121, pal.plank);

  const underVoid = { x0: 52, x1: 88, y0: 4, y1: 31, z0: 38, z1: 93 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);
  g.clearBox(115, 4, 38, 151, 31, 93);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '晨曜王都双拱运河水闸漕运城楼与起货悬臂吊机',
    archRiseCells: 4,
    deck: { x0: 28, x1: 175, z0: 42, z1: 89, y: 39 },
    underVoid,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * 4. Capital 2: Whitebirch Sylvan Capital (6 Entries)
 * ========================================================================== */

// 7. c9_cap_wb_rootwoven_council_spire (194 x 212 x 162) — house()
function buildWbRootwovenCouncilSpire(id, ctx) {
  const pal = PALETTES.whitebirch;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 194,
      H: 212,
      D: 162,
      a: 24,
      b: 169,
      c: 20,
      d: 137,
      treads: 18,
      plate: 104,
      pal,
      hip: true,
      rise: 30,
      kick: 4,
      over: 6,
      rooms: ['盘根长老议政堂', '树冠星露盟约阁'],
    },
    (g, { a, b, c, d, mid, plate }) => {
      const cz = Math.floor((c + d) / 2);
      // Eight sweeping organic living silver-birch root buttresses embracing the council hall
      const buttressAnchors = [
        [4, 8, a + 4, c + 4],
        [189, 8, b - 4, c + 4],
        [4, 153, a + 4, d - 4],
        [189, 153, b - 4, d - 4],
        [3, cz, a + 2, cz],
        [190, cz, b - 2, cz],
      ];
      for (const [x0, z0, x1, z1] of buttressAnchors) {
        strand(
          g,
          [
            [x0, 2, z0],
            [Math.round((x0 + x1) * 0.5), 42, Math.round((z0 + z1) * 0.5)],
            [x1, plate + 6, z1],
            [mid + Math.sign(x1 - mid) * 14, 154, cz + Math.sign(z1 - cz) * 10],
          ],
          pal.wall,
          2.5
        );
      }
      // Spiraling emerald-leaf & living-birch council spire rising from y = 128 to y = 211
      for (let y = 126; y <= 198; y += 1) {
        const t = (y - 126) / 72;
        const r = Math.max(2, Math.round(24 * (1 - t * 0.86)));
        g.ellipsoid(mid, y, cz, r, 1, r, y % 7 === 0 ? pal.wall : pal.roof);
      }
      // Woven birch ribs spiraling into luminous sea-glass crown orb at y = 200..211
      for (let k = 0; k < 4; k += 1) {
        const pts = [];
        for (let s = 0; s <= 12; s += 1) {
          const ang = (k * Math.PI) / 2 + s * 0.35;
          const r = Math.round(22 * (1 - s / 13));
          pts.push([mid + Math.round(Math.cos(ang) * r), 128 + s * 6, cz + Math.round(Math.sin(ang) * r)]);
        }
        strand(g, pts, pal.wall, 1.2);
      }
      g.ellipsoid(mid, 203, cz, 4.5, 5, 4.5, pal.glow, MAT_GLOW);
      g.box(mid - 1, 207, cz - 1, mid + 1, 211, cz + 1, pal.metal, MAT_METAL);
    }
  );
}

// 8. c9_cap_wb_canopy_lantern_bridge (224 x 128 x 110) — bridge_aqueduct
function buildWbCanopyLanternBridge(id, ctx) {
  const pal = PALETTES.whitebirch;
  const W = 224;
  const H = 128;
  const D = 110;
  const g = grid(W, H, D, VS);

  // Sylvan stream bed & mossy celadon riverbanks spanning 224 x 110
  g.box(0, 0, 0, W - 1, 2, D - 1, pal.courtTile);
  g.box(58, 2, 0, 165, 3, D - 1, pal.glaze);
  g.box(0, 2, 0, 57, 32, D - 1, pal.accentStone);
  g.box(166, 2, 0, W - 1, 32, D - 1, pal.accentStone);
  g.box(0, 33, 0, 57, 33, D - 1, pal.paver);
  g.box(166, 33, 0, W - 1, 33, D - 1, pal.paver);

  // Gracefully cambered silver-birch & moss-stone bridge deck (x = 16..207, z = 36..73, y = 34, rise <= 5)
  for (let x = 16; x <= 207; x += 1) {
    const u = Math.abs(x - 111.5) / 96;
    const topY = 33 + Math.round(5 * (1 - u * u));
    const inSpan = x >= 60 && x <= 163;
    const botY = inSpan ? topY - 4 : 3;
    g.box(x, botY, 34, x, topY - 1, 75, pal.accentStone);
    g.box(x, topY, 36, x, topY, 73, pal.plank);
    // Carved living-birch railings OUTSIDE deck z = 36..73 (at z = 33..35 and z = 74..76)
    if (x % 8 === 0) {
      g.box(x, topY + 1, 33, x + 1, topY + 10, 35, pal.wall);
      g.box(x, topY + 1, 74, x + 1, topY + 10, 76, pal.wall);
    }
    g.box(x, topY + 9, 33, x, topY + 10, 35, pal.timber);
    g.box(x, topY + 9, 74, x, topY + 10, 76, pal.timber);
  }

  // Living silver-birch bough pillars OUTSIDE deck (at z = 29..32 and z = 77..80) supporting high canopy >= y=78
  for (const px of [32, 74, 112, 150, 190]) {
    for (const pz of [30, 78]) {
      g.box(px - 2, 3, pz - 1, px + 2, 96, pz + 2, pal.wall);
      strand(g, [[px, 72, pz], [px, 116, 55]], pal.wall, 1.5);
    }
    // Sea-glass lanterns hung along outer eaves at z = 23 and z = 86 (outside deck!)
    for (const lz of [23, 86]) {
      strand(g, [[px, 86, lz > 55 ? 79 : 30], [px, 82, lz]], pal.timber, 1);
      g.box(px, 74, lz, px, 81, lz, pal.darkMetal, MAT_METAL);
      g.ellipsoid(px, 71, lz, 2.5, 3.5, 2.5, pal.glow, MAT_GLOW);
    }
  }

  // Sweeping emerald-leaf pitched canopy roof at y = 80..127 (>= 2.5m above deck topY=38 -> 100% clearCols!)
  for (let z = 22; z <= 87; z += 1) {
    const v = Math.abs(z - 54.5) / 33;
    const roofY = 82 + Math.round(36 * (1 - v) + 5 * Math.pow(v, 3));
    g.box(22, roofY - 2, z, 201, roofY, z, z % 6 === 0 ? pal.roofTrim : pal.roof);
  }
  // Central sylvan moon-crest spire at bridge apex reaching y = 127
  g.box(109, 118, 53, 114, 123, 56, pal.wall);
  g.ellipsoid(111, 125, 54, 2.5, 2.5, 2.5, pal.glow, MAT_GLOW);
  g.set(111, 127, 54, pal.metal(111, 127, 54), MAT_METAL);

  const underVoid = { x0: 68, x1: 155, y0: 4, y1: 29, z0: 34, z1: 75 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '白桦林都活木拱顶树冠提灯廊桥与林涧水道',
    archRiseCells: 5,
    deck: { x0: 16, x1: 207, z0: 36, z1: 73, y: 34 },
    underVoid,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 9. c9_cap_wb_lattice_flora_conservatory (186 x 168 x 154) — house()
function buildWbLatticeFloraConservatory(id, ctx) {
  const pal = PALETTES.whitebirch;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 186,
      H: 168,
      D: 154,
      a: 20,
      b: 165,
      c: 18,
      d: 131,
      treads: 16,
      plate: 98,
      pal,
      hip: true,
      rise: 24,
      kick: 3,
      over: 6,
      rooms: ['珍稀灵植温室厅', '花窗育种标本廊'],
    },
    (g, { mid, floor, plate }) => {
      // Irrigated celadon-stone botanical planting beds on East & West terraces
      for (const [bx0, bx1] of [
        [2, 18],
        [167, 183],
      ]) {
        g.box(bx0, 3, 24, bx1, 11, 124, pal.accentStone);
        g.box(bx0 + 3, 11, 27, bx1 - 3, 12, 121, pal.glaze);
        for (let z = 34; z <= 114; z += 16) {
          g.ellipsoid(Math.floor((bx0 + bx1) / 2), 16, z, 4, 5, 4, pal.roofTrim);
          g.ellipsoid(Math.floor((bx0 + bx1) / 2), 21, z, 2.5, 2, 2.5, pal.glow, MAT_GLOW);
        }
      }
      // Interior flowering conservatory planters on 1F & 2F
      for (const fy of [4, floor + 1]) {
        g.box(mid - 6, fy, 46, mid + 8, fy + 8, 60, pal.accentStone);
        g.box(mid, fy + 9, 53, mid + 2, fy + 24, 54, pal.timber);
        g.ellipsoid(mid + 1, fy + 26, 53, 7, 5, 7, pal.roofTrim);
      }
      // Faceted sea-glass & silver-birch rib botanical conservatory dome reaching y = 167
      stampOctagonDrumAndDome(g, mid, 74, plate + 14, 26, 16, 28, 167, pal, pal.banner, 1);
    }
  );
}

// 10. c9_cap_wb_silvermirror_moon_pavilion (148 x 138 x 148) — plaza_pavilion_stall
function buildWbSilvermirrorMoonPavilion(id, ctx) {
  const pal = PALETTES.whitebirch;
  const W = 148;
  const H = 138;
  const D = 148;
  const g = grid(W, H, D, VS);
  const cx = 74;
  const cz = 74;

  // Mirror-lake lily terrace & celadon moss-stone border
  buildCourtyardBase(g, W, D, pal, 3);
  g.box(8, 2, 8, 139, 4, 139, pal.glaze);
  // Floating lily pads & lotus blossoms on the mirror pool
  for (const [lx, lz] of [
    [22, 26],
    [124, 28],
    [24, 120],
    [122, 118],
  ]) {
    g.ellipsoid(lx, 5, lz, 6, 1, 6, pal.roofTrim);
    g.ellipsoid(lx, 6, lz, 2, 2, 2, pal.ember, MAT_GLOW);
  }

  // Raised octagonal silver-birch & celadon pavilion deck (x = 28..119, z = 28..119, y = 8 -> 0.5m <= 0.75m)
  g.box(28, 3, 28, 119, 8, 119, pal.accentStone);
  g.box(32, 8, 32, 115, 8, 115, pal.plank);
  // North & South celadon causeway bridges across the pool
  g.box(56, 3, 4, 91, 8, 28, pal.paver);
  g.box(56, 3, 119, 91, 8, 143, pal.paver);

  // Eight living silver-birch pavilion columns around perimeter
  const colCoords = [
    [34, 34],
    [113, 34],
    [34, 113],
    [113, 113],
    [74, 32],
    [74, 115],
    [32, 74],
    [115, 74],
  ];
  for (const [px, pz] of colCoords) {
    g.box(px - 2, 9, pz - 2, px + 2, 56, pz + 2, pal.wall);
  }
  buildBalustrade(g, 30, 117, 9, 30, 117, pal, { x0: 54, x1: 93, z0: 28, z1: 119 });

  // Double-eave upturned octagonal emerald leaf roof (tier 1: y = 54..78, clerestory drum: y = 78..94, tier 2: y = 94..137)
  for (let r = 56; r >= 26; r -= 1) {
    const t = (56 - r) / 30;
    const y = 54 + Math.round(t * 22 - 4 * Math.pow(1 - t, 3));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct === r || oct === r - 1) {
          g.box(cx + dx, Math.max(54, y), cz + dz, cx + dx, Math.max(54, y) + 2, cz + dz, pal.roof);
        }
      }
    }
  }
  // Upper lantern drum & upper sweeping roof + glowing moon-pearl finial reaching y = 137
  stampOctagonDrumAndDome(g, cx, cz, 74, 24, 16, 34, 137, pal, pal.roof, 1);
  g.ellipsoid(cx, 133, cz, 3.5, 3.5, 3.5, pal.glow, MAT_GLOW);

  // Low moon-viewing tea table on north bay (away from central-south clearPassage)
  g.box(64, 9, 40, 84, 15, 50, pal.timber);
  lathe(g, 74, 45, [[16, 2.5], [20, 1.5], [23, 2.5]], pal.glow, MAT_GLOW);

  const clearPassage = { x0: 54, x1: 93, y0: 9, y1: 48, z0: 62, z1: 112 };
  g.box(clearPassage.x0, 6, clearPassage.z0, clearPassage.x1, 8, clearPassage.z1, pal.plank);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '白桦林都镜湖重檐映月临湖亭与水榭琴席',
    deck: { x0: 28, x1: 119, z0: 28, z1: 119, y: 8 },
    clearPassage,
    canopyY: 54,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 11. c9_cap_wb_spring_lyric_stage (174 x 112 x 138) — plaza_pavilion_stall
function buildWbSpringLyricStage(id, ctx) {
  const pal = PALETTES.whitebirch;
  const W = 174;
  const H = 112;
  const D = 138;
  const g = grid(W, H, D, VS);
  const cx = 87;

  buildCourtyardBase(g, W, D, pal, 3);
  // Acoustic spring-water moat channel framing the performance deck
  g.box(12, 2, 12, 161, 4, 125, pal.glaze);
  g.box(20, 3, 20, 153, 7, 117, pal.accentStone);
  g.box(24, 7, 24, 149, 7, 113, pal.plank);
  g.box(68, 3, 117, 105, 7, 132, pal.paver);

  // Soaring curved shell-ribbed birch & emerald acoustic sounding-hood over rear half (z = 20..74, y = 8..111)
  for (let z = 20; z <= 76; z += 1) {
    const t = (z - 20) / 56;
    const halfSpan = Math.round(52 + t * 12);
    const crownY = Math.round(78 + t * 28);
    for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
      const u = Math.abs(dx) / Math.max(1, halfSpan);
      const yArch = Math.round(crownY - 34 * u * u);
      if (z <= 24 || u >= 0.9) {
        g.box(cx + dx, 8, z, cx + dx, Math.max(14, yArch), z, u >= 0.9 ? pal.wall : pal.plank);
      }
      if (yArch >= 50) {
        g.box(cx + dx, yArch, z, cx + dx, yArch + 3, z, dx % 9 === 0 ? pal.wall : pal.roof);
      }
    }
  }
  // Crest finial atop sounding shell reaching y = 111
  g.box(cx - 3, 106, 72, cx + 3, 109, 75, pal.wall);
  g.ellipsoid(cx, 110, 73, 2, 1.5, 2, pal.glow, MAT_GLOW);
  g.set(cx, 111, 73, pal.metal(cx, 111, 73), MAT_METAL);

  // Carved silver-birch wind-harp focal sculpture on rear center stage (z = 30..46, y = 8..72)
  g.box(cx - 14, 8, 32, cx + 14, 14, 44, pal.accentStone);
  strand(g, [[cx - 12, 14, 38], [cx - 15, 48, 38], [cx - 4, 68, 38]], pal.wall, 2);
  strand(g, [[cx + 12, 14, 38], [cx + 15, 48, 38], [cx + 4, 68, 38]], pal.wall, 2);
  g.box(cx - 12, 65, 37, cx + 12, 68, 39, pal.timber);
  for (let sx = cx - 9; sx <= cx + 9; sx += 3) {
    g.box(sx, 15, 38, sx, 65, 38, pal.metal, MAT_METAL);
  }

  // Flanking luthier colonnade posts & hanging sea-glass stage lanterns
  for (const side of [-1, 1]) {
    const px = cx + side * 56;
    for (const pz of [82, 106]) {
      g.box(px - 2, 8, pz - 2, px + 2, 46, pz + 2, pal.wall);
      g.ellipsoid(px, 48, pz, 2.5, 3, 2.5, pal.glow, MAT_GLOW);
    }
  }

  const clearPassage = { x0: 58, x1: 115, y0: 8, y1: 46, z0: 66, z1: 110 };
  g.box(clearPassage.x0, 5, clearPassage.z0, clearPassage.x1, 7, clearPassage.z1, pal.plank);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '白桦林都活水回音濠沟清泉吟唱台与风鸣竖琴台',
    deck: { x0: 20, x1: 153, z0: 20, z1: 117, y: 7 },
    clearPassage,
    canopyY: 50,
    focalBox: { x0: cx - 15, x1: cx + 15, y0: 8, y1: 68, z0: 30, z1: 45 },
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 12. c9_cap_wb_living_bough_gatehouse (164 x 150 x 114) — subterranean_portal_stair (mode: 'portal')
function buildWbLivingBoughGatehouse(id, ctx) {
  const pal = PALETTES.whitebirch;
  const W = 164;
  const H = 150;
  const D = 114;
  const g = grid(W, H, D, VS);
  const cx = 82;

  buildCourtyardBase(g, W, D, pal, 3);
  // Mossy celadon approach plaza deck (x = 12..151, z = 10..103, y = 5)
  g.box(12, 2, 10, 151, 5, 103, pal.paver);
  g.box(58, 5, 6, 105, 5, 107, pal.floorTile);

  // Twin entwined living-birch & moss-stone gatehouse bastions (x = 22..61 and x = 102..141, z = 32..81)
  for (const [bx0, bx1] of [
    [22, 61],
    [102, 141],
  ]) {
    g.box(bx0, 6, 32, bx1, 96, 81, pal.accentStone);
    for (const qx of [bx0, bx1 - 4]) {
      g.box(qx, 6, 30, qx + 4, 98, 83, pal.wall);
    }
    const bcx = Math.floor((bx0 + bx1) / 2);
    windowBay(g, bcx, 24, 81, pal.timber, pal.shutter, 1);
    windowBay(g, bcx, 64, 81, pal.timber, pal.shutter, 1);
    windowBay(g, bcx, 64, 32, pal.timber, pal.shutter, -1);
  }

  // Solid interwoven living-bough arch & upper canopy watch-hall spanning directly over clearPassage (y = 50..104)
  g.box(24, 50, 34, 139, 98, 79, pal.wall);
  g.box(22, 50, 32, 141, 56, 81, pal.accentStone);
  windowBay(g, cx, 66, 79, pal.timber, pal.shutter, 1);
  windowBay(g, cx, 66, 34, pal.timber, pal.shutter, -1);

  // Steep emerald-leaf gable roof over the entire gatehouse + living bough crest reaching y = 149
  lockRoof(g, {
    x0: 22,
    x1: 141,
    z0: 32,
    z1: 81,
    plate: 98,
    rise: 38,
    hip: true,
    kick: 4,
    cover: pal.roof,
    wall: pal.wall,
    over: 6,
  });
  // Intertwined living-bough crown arch above ridge reaching y = 149
  strand(g, [[66, 132, 56], [cx, 148, 56], [98, 132, 56]], pal.wall, 2);
  g.ellipsoid(cx, 143, 56, 3, 3, 3, pal.glow, MAT_GLOW);
  g.set(cx, 149, 56, pal.roofTrim(cx, 149, 56));

  // Side pilgrim tea shelter & hitching post on East plaza apron
  g.box(116, 6, 86, 146, 14, 98, pal.timber);
  stampStreetLanternPost(g, 52, 6, 94, 24, pal);
  stampStreetLanternPost(g, 111, 6, 94, 24, pal);

  const clearPassage = { x0: 64, x1: 99, y0: 6, y1: 49, z0: 32, z1: 81 };
  g.box(clearPassage.x0, 3, clearPassage.z0, clearPassage.x1, 5, clearPassage.z1, pal.floorTile);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: '白桦林都活木编枝迎客城门与茶歇驿廊',
    deck: { x0: 12, x1: 151, z0: 10, z1: 103, y: 5 },
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * 5. Capital 3: Ironvein Royal Hold (6 Entries)
 * ========================================================================== */

function stampSpokedWaterwheel(g, cx, cy, z0, z1, radius, pal) {
  // Axle
  g.box(cx - 3, cy - 3, z0 - 3, cx + 3, cy + 3, z1 + 3, pal.darkMetal, MAT_METAL);
  // Outer and inner rims
  const steps = 64;
  for (let i = 0; i < steps; i += 1) {
    const a0 = (i / steps) * Math.PI * 2;
    const a1 = ((i + 1) / steps) * Math.PI * 2;
    for (const r of [radius, radius - 5]) {
      strand(
        g,
        [
          [cx + Math.round(Math.cos(a0) * r), cy + Math.round(Math.sin(a0) * r), z0],
          [cx + Math.round(Math.cos(a1) * r), cy + Math.round(Math.sin(a1) * r), z1],
        ],
        r === radius ? pal.brass : pal.darkMetal,
        1.2,
        MAT_METAL
      );
    }
  }
  // 8 heavy spokes & brass paddles
  for (let sp = 0; sp < 8; sp += 1) {
    const ang = (sp / 8) * Math.PI * 2;
    const rx = cx + Math.round(Math.cos(ang) * (radius + 3));
    const ry = cy + Math.round(Math.sin(ang) * (radius + 3));
    strand(g, [[cx, cy, Math.floor((z0 + z1) / 2)], [rx, ry, Math.floor((z0 + z1) / 2)]], pal.timber, 1.4);
    g.box(rx - 1, ry - 1, z0 - 1, rx + 1, ry + 1, z1 + 1, pal.brass, MAT_METAL);
  }
}

// 13. c9_cap_iv_waterwheel_furnace_arch (214 x 148 x 124) — bridge_aqueduct
function buildIvWaterwheelFurnaceArch(id, ctx) {
  const pal = PALETTES.ironvein;
  const W = 214;
  const H = 148;
  const D = 124;
  const g = grid(W, H, D, VS);

  buildCourtyardBase(g, W, D, pal, 3);
  // Millrace tailwater troughs along front & rear of piers
  g.box(24, 2, 14, 189, 5, 28, pal.veinsilver);
  g.box(24, 2, 95, 189, 5, 109, pal.veinsilver);

  // Heavy basalt furnace piers (x = 24..73 and x = 140..189, z = 32..91)
  g.box(24, 3, 32, 73, 44, 91, pal.wall);
  g.box(140, 3, 32, 189, 44, 91, pal.wall);

  // Arched furnace bridge span & elevated unobstructed deck (x = 26..187, z = 44..79, y = 45)
  for (let x = 26; x <= 187; x += 1) {
    const inArch = x >= 74 && x <= 139;
    let botY = 3;
    if (inArch) {
      const u = Math.abs(x - 106.5) / 33.5;
      botY = 30 + Math.round(11 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(botY, 41), 34, x, 44, 89, pal.accentStone);
    g.box(x, 45, 44, x, 45, 79, pal.paver);
  }
  // Overhead glowing slag/water flume channel OUTSIDE deck z = 44..79 (at z = 34..42 and parapet at z = 81..88)
  g.box(26, 46, 34, 187, 53, 42, pal.darkMetal, MAT_METAL);
  g.box(28, 51, 36, 185, 53, 40, pal.glaze, MAT_GLOW);
  g.box(26, 46, 81, 187, 54, 88, pal.wall);
  for (let x = 32; x <= 180; x += 14) {
    g.box(x, 55, 81, x + 6, 59, 88, pal.metal, MAT_METAL);
  }

  // Twin giant spoked brass-blade waterwheels flanking the arch on South & North faces
  stampSpokedWaterwheel(g, 52, 46, 93, 99, 34, pal);
  stampSpokedWaterwheel(g, 161, 46, 93, 99, 34, pal);
  stampSpokedWaterwheel(g, 52, 46, 24, 30, 30, pal);
  stampSpokedWaterwheel(g, 161, 46, 24, 30, 30, pal);

  // Twin copper-hooded blast-furnace abutment towers (x = 4..25 and x = 188..209) reaching y = 147
  for (const [tx0, tx1] of [
    [4, 25],
    [188, 209],
  ]) {
    const tcx = Math.floor((tx0 + tx1) / 2);
    g.box(tx0, 3, 30, tx1, 110, 93, pal.wall);
    g.box(tx0 - 1, 56, 28, tx1 + 1, 59, 95, pal.metal, MAT_METAL);
    g.box(tx0 - 1, 92, 28, tx1 + 1, 95, 95, pal.metal, MAT_METAL);
    // Furnace hearth glow window
    g.box(tcx - 4, 18, 93, tcx + 4, 34, 94, pal.ember, MAT_GLOW);
    lockRoof(g, {
      x0: tx0,
      x1: tx1,
      z0: 30,
      z1: 93,
      plate: 110,
      rise: 24,
      hip: true,
      kick: 2,
      cover: pal.roof,
      wall: pal.wall,
      over: 3,
    });
    // Flaring copper furnace brazier stack reaching y = 147
    lathe(g, tcx, 61, [[132, 6], [139, 4], [144, 7]], pal.metal, MAT_METAL);
    g.ellipsoid(tcx, 146, 61, 4, 2, 4, pal.ember, MAT_GLOW);
    g.set(tcx, 147, 61, pal.glow);
  }

  const underVoid = { x0: 78, x1: 135, y0: 4, y1: 37, z0: 34, z1: 89 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '铁脉王堡双水轮鼓风凯旋熔炉拱桥与导流高架槽',
    archRiseCells: 4,
    deck: { x0: 26, x1: 187, z0: 44, z1: 79, y: 45 },
    underVoid,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

function stampToothedGear(g, cx, cy, z, radius, axisZ, pal) {
  for (let dy = -radius - 3; dy <= radius + 3; dy += 1) {
    for (let dx = -radius - 3; dx <= radius + 3; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.sin(ang * 12) > 0.25 && dist <= radius + 3 && dist > radius;
      const rim = (dist <= radius && dist >= radius - 4) || dist <= 4;
      const spoke = dist < radius - 4 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (tooth || rim || spoke) {
        if (axisZ) {
          g.box(cx + dx, cy + dy, z, cx + dx, cy + dy, z + 2, tooth ? pal.metal : pal.brass, MAT_METAL);
        } else {
          g.box(z, cy + dy, cx + dx, z + 2, cy + dy, cx + dx, tooth ? pal.metal : pal.brass, MAT_METAL);
        }
      }
    }
  }
}

// 14. c9_cap_iv_brass_gear_clocktower (134 x 218 x 128) — tower_belfry_scaffold
function buildIvBrassGearClocktower(id, ctx) {
  const pal = PALETTES.ironvein;
  const W = 134;
  const H = 218;
  const D = 128;
  const g = grid(W, H, D, VS);
  const cx = 67;
  const cz = 64;

  buildCourtyardBase(g, W, D, pal, 3);
  g.box(14, 2, 14, 119, 4, 113, pal.paver);

  // Massive battered basalt ground base (x = 24..109, z = 22..105, y = 4..50) with through archway
  g.box(24, 4, 22, 109, 50, 105, pal.wall);
  for (const qx of [24, 103]) {
    for (const qz of [22, 99]) {
      g.box(qx - 2, 4, qz - 2, qx + 7, 52, qz + 7, pal.accentStone);
    }
  }

  // Platform 1 (y = 52), Platform 2 (y = 96), Platform 3 (y = 140) — open corner-column clockwork frame!
  const p1 = { x0: 28, x1: 105, z0: 26, z1: 101, y: 52 };
  const p2 = { x0: 32, x1: 101, z0: 30, z1: 97, y: 96 };
  const p3 = { x0: 36, x1: 97, z0: 34, z1: 93, y: 140 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, pal.plank);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, pal.darkMetal, MAT_METAL);
    buildBalustrade(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, pal);
  }
  // Four heavy riveted iron-and-granite corner columns rising from y = 51 to cupola floor y = 172
  for (const px of [36, 92]) {
    for (const pz of [34, 88]) {
      g.box(px, 51, pz, px + 5, 173, pz + 5, pal.accentStone);
      g.box(px + 1, 51, pz + 1, px + 4, 173, pz + 4, pal.darkMetal, MAT_METAL);
    }
  }
  // Exterior copper steam pipes & ladders
  g.box(22, 5, 58, 25, 168, 61, pal.metal, MAT_METAL);
  g.box(108, 5, 58, 111, 168, 61, pal.metal, MAT_METAL);
  buildLadder(g, 67, 52, 96, 31, pal);
  buildLadder(g, 67, 96, 140, 35, pal);

  // Exposed interlocking toothed brass gear train mounted on the outer facades (outside platform volumes!)
  stampToothedGear(g, cx, 74, 102, 16, true, pal);
  stampToothedGear(g, cx - 18, 118, 98, 14, true, pal);
  stampToothedGear(g, cx + 14, 122, 98, 11, true, pal);
  stampToothedGear(g, cz, 82, 106, 15, false, pal);
  stampToothedGear(g, cz, 120, 25, 14, false, pal);

  // Upper clock belfry chamber (y = 172..196 — strictly above p3.y + 29 = 169!)
  g.box(34, 172, 32, 99, 195, 95, pal.wall);
  g.box(32, 171, 30, 101, 173, 97, pal.metal, MAT_METAL);
  // Four luminous brass-rimmed clock dials
  for (const czFace of [31, 96]) {
    g.ellipsoid(cx, 184, czFace, 10, 10, 1, pal.brass, MAT_METAL);
    g.ellipsoid(cx, 184, czFace, 7.5, 7.5, 1.2, pal.glow, MAT_GLOW);
    g.box(cx, 184, czFace - 1, cx, 190, czFace + 1, pal.darkMetal, MAT_METAL);
    g.box(cx, 184, czFace - 1, cx + 5, 184, czFace + 1, pal.darkMetal, MAT_METAL);
  }
  for (const cxFace of [33, 100]) {
    g.ellipsoid(cxFace, 184, cz, 1, 10, 10, pal.brass, MAT_METAL);
    g.ellipsoid(cxFace, 184, cz, 1.2, 7.5, 7.5, pal.glow, MAT_GLOW);
  }
  // Verdigris copper spire & brass steam-whistle finial reaching y = 217
  lockRoof(g, {
    x0: 34,
    x1: 99,
    z0: 32,
    z1: 95,
    plate: 195,
    rise: 16,
    hip: true,
    kick: 2,
    cover: pal.roof,
    wall: pal.wall,
    over: 4,
  });
  lathe(g, cx, cz, [[210, 4], [214, 2], [217, 0.8]], pal.brass, MAT_METAL);
  g.set(cx, 217, cz, pal.brass(cx, 217, cz), MAT_METAL);

  const clearPassage = { x0: 52, x1: 81, y0: 5, y1: 44, z0: 22, z1: 105 };
  g.box(clearPassage.x0, 2, clearPassage.z0, clearPassage.x1, 4, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '铁脉王堡外露黄铜齿轮组与紫铜蒸汽管报时钟塔',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 15. c9_cap_iv_redanvil_prime_forge (208 x 176 x 172) — house()
function buildIvRedanvilPrimeForge(id, ctx) {
  const pal = PALETTES.ironvein;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 208,
      H: 176,
      D: 172,
      a: 28,
      b: 179,
      c: 20,
      d: 137,
      treads: 16,
      plate: 100,
      pal,
      hip: false,
      rise: 34,
      kick: 2,
      over: 6,
      rooms: ['赤铜重锤主锻殿', '铸模图谱司炉阁'],
    },
    (g, { mid, d }) => {
      // Twin towering copper-banded refractory brick blast-furnace chimneys flanking the hall (y = 3..175)
      for (const cx of [14, 193]) {
        g.box(cx - 10, 3, 46, cx + 10, 86, 86, pal.brick);
        g.box(cx - 8, 87, 50, cx + 8, 144, 82, pal.brick);
        g.box(cx - 6, 145, 54, cx + 6, 171, 78, pal.wall);
        for (const bandY of [36, 72, 108, 142, 168]) {
          g.box(cx - 9, bandY, 49, cx + 9, bandY + 2, 83, pal.metal, MAT_METAL);
        }
        // Glowing furnace tuyere & crown ember glow reaching y = 175
        g.box(cx - 4, 14, 86, cx + 4, 28, 87, pal.ember, MAT_GLOW);
        g.ellipsoid(cx, 173, 66, 4, 2.5, 4, pal.ember, MAT_GLOW);
        g.set(cx, 175, 66, pal.glow);
      }
      // Ceremonial runed red-iron Prime Anvil on stepped forecourt dais (x = mid + 38, z = 152)
      const ax = mid + 40;
      const az = d + 18;
      g.box(ax - 16, 3, az - 10, ax + 16, 8, az + 10, pal.accentStone);
      g.box(ax - 9, 9, az - 5, ax + 9, 16, az + 5, pal.darkMetal, MAT_METAL);
      g.box(ax - 13, 17, az - 6, ax + 11, 23, az + 6, pal.metal, MAT_METAL);
      // Horn of the anvil & glowing Veinsilver rune seam
      for (let h = 0; h < 8; h += 1) {
        g.box(ax + 12 + h, 19 + Math.floor(h / 3), az - 4 + Math.floor(h / 2), ax + 12 + h, 22, az + 4 - Math.floor(h / 2), pal.metal, MAT_METAL);
      }
      g.box(ax - 8, 20, az + 6, ax + 6, 21, az + 6, pal.glow, MAT_GLOW);
      stampBrazier(g, mid - 44, 3, d + 18, 5, pal);
    }
  );
}

// 16. c9_cap_iv_veinsilver_assay_vault (170 x 160 x 146) — house()
function buildIvVeinsilverAssayVault(id, ctx) {
  const pal = PALETTES.ironvein;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 170,
      H: 160,
      D: 146,
      a: 18,
      b: 151,
      c: 16,
      d: 125,
      treads: 16,
      plate: 99,
      pal,
      hip: true,
      rise: 24,
      kick: 2,
      over: 6,
      rooms: ['青纹银验金宝库', '矿脉契券封存阁'],
    },
    (g, { a, b, mid, d, plate }) => {
      // Luminous Veinsilver (青纹银) mineral-vein chevron inlays etched into front & side basalt walls
      for (const side of [-1, 1]) {
        const vx = mid + side * 38;
        strand(
          g,
          [
            [vx - 8, 44, d + 1],
            [vx, 56, d + 1],
            [vx + 8, 44, d + 1],
          ],
          pal.veinsilver,
          1,
          MAT_GLOW
        );
      }
      // Circular brass-bolted armored vault door inside 1F north wall
      g.ellipsoid(mid - 10, 24, 24, 13, 13, 2, pal.darkMetal, MAT_METAL);
      g.ellipsoid(mid - 10, 24, 26, 9, 9, 1.5, pal.brass, MAT_METAL);
      // Ribbed verdigris-copper armored vault dome & Veinsilver beacon spire reaching y = 159
      stampOctagonDrumAndDome(g, mid, 70, plate + 14, 24, 14, 24, 159, pal, pal.roof, 1);
      g.ellipsoid(mid, 155, 70, 3, 3, 3, pal.veinsilver, MAT_GLOW);
      // Minecart assay bumper buffer behind rear wall
      g.box(a + 20, 3, 4, b - 20, 6, 8, pal.darkMetal, MAT_METAL);
    }
  );
}

// 17. c9_cap_iv_granite_twin_causeway (236 x 134 x 116) — bridge_aqueduct
function buildIvGraniteTwinCauseway(id, ctx) {
  const pal = PALETTES.ironvein;
  const W = 236;
  const H = 134;
  const D = 116;
  const g = grid(W, H, D, VS);

  buildCourtyardBase(g, W, D, pal, 3);
  // Mountain gorge floor & rock abutments
  g.box(0, 2, 0, 64, 41, D - 1, pal.accentStone);
  g.box(171, 2, 0, W - 1, 41, D - 1, pal.accentStone);

  // Heavy rust-granite & basalt arched causeway span (x = 30..205, z = 36..79, y = 43)
  for (let x = 30; x <= 205; x += 1) {
    const inGorge = x >= 65 && x <= 170;
    let botY = 3;
    if (inGorge) {
      const u = Math.abs(x - 117.5) / 53.5;
      botY = 26 + Math.round(13 * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    g.box(x, Math.min(botY, 39), 30, x, 42, 85, pal.wall);
    g.box(x, 43, 36, x, 43, 79, pal.paver);
  }
  // Crenellated basalt parapets, iron suspension chains & Veinsilver bollards OUTSIDE deck z = 36..79
  for (const pz of [30, 81]) {
    g.box(30, 43, pz, 205, 51, pz + 4, pal.accentStone);
    for (let x = 36; x <= 198; x += 16) {
      g.box(x, 52, pz, x + 7, 57, pz + 4, pal.wall);
      g.box(x + 2, 58, pz + 1, x + 4, 60, pz + 3, pal.veinsilver, MAT_GLOW);
    }
  }
  strand(g, [[29, 86, 31], [118, 56, 31], [206, 86, 31]], pal.darkMetal, 1.2, MAT_METAL);
  strand(g, [[29, 86, 84], [118, 56, 84], [206, 86, 84]], pal.darkMetal, 1.2, MAT_METAL);

  // Twin copper-plated granite gatehouse bastions at West (x = 4..29) and East (x = 206..231) reaching y = 133
  for (const [tx0, tx1] of [
    [4, 29],
    [206, 231],
  ]) {
    const tcx = Math.floor((tx0 + tx1) / 2);
    g.box(tx0, 42, 24, tx1, 102, 91, pal.wall);
    for (const bandY of [60, 82, 101]) {
      g.box(tx0 - 2, bandY, 22, tx1 + 2, bandY + 2, 93, pal.metal, MAT_METAL);
    }
    windowBay(g, tcx, 66, 91, pal.timber, pal.shutter, 1);
    lockRoof(g, {
      x0: tx0,
      x1: tx1,
      z0: 24,
      z1: 91,
      plate: 102,
      rise: 22,
      hip: true,
      kick: 2,
      cover: pal.roof,
      wall: pal.wall,
      over: 3,
    });
    stampBrazier(g, tcx, 115, 57, 4, pal);
    g.set(tcx, 133, 57, pal.glow);
  }

  const underVoid = { x0: 84, x1: 151, y0: 4, y1: 35, z0: 30, z1: 85 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '铁脉王堡双塔包铜花岗岩跨谷重型关栈桥',
    archRiseCells: 4,
    deck: { x0: 30, x1: 205, z0: 36, z1: 79, y: 43 },
    underVoid,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 18. c9_cap_iv_stone_vault_alehall (220 x 142 x 180) — house() [hall === true: 10.5m x 8.5m inner!]
function buildIvStoneVaultAlehall(id, ctx) {
  const pal = PALETTES.ironvein;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 220,
      H: 142,
      D: 180,
      a: 12,
      b: 189,
      c: 14,
      d: 159,
      treads: 16,
      plate: 98,
      pal,
      hip: false,
      rise: 36,
      kick: 2,
      over: 6,
      rooms: ['紫铜巨釜酿酒宴厅', '石穹麦酒雅座长廊'],
    },
    (g, { mid, c, d }) => {
      // Roaring charcoal roast hearth & stone chimney inside north hall (without piercing perimeter roofSeams)
      g.box(mid - 16, 4, c + 5, mid + 12, 46, c + 16, pal.accentStone);
      g.box(mid - 9, 6, c + 10, mid + 5, 16, c + 16, pal.ember, MAT_GLOW);
      // Giant polished copper brew-kettles & condenser pipes in East L-wing brew-house (x = 190..216)
      g.box(190, 3, 30, 216, 48, 134, pal.accentStone);
      for (let i = 0; i <= 13; i += 1) {
        g.box(190, 54 - Math.floor(i / 2), 28, 190 + i * 2, 56 - Math.floor(i / 2), 136, pal.roof);
      }
      for (const kz of [54, 96]) {
        lathe(g, 203, kz, [[5, 8], [14, 11], [26, 10], [34, 5]], pal.metal, MAT_METAL);
        strand(g, [[203, 34, kz], [203, 44, kz], [189, 44, kz]], pal.brass, 1.5, MAT_METAL);
      }
      // Coopered oak ale casks stacked outside forecourt & brass tankard guild sign
      for (let k = 0; k < 3; k += 1) {
        lathe(g, 38 + k * 14, d + 12, [[3, 4.5], [9, 5.5], [15, 4.5]], pal.plank);
      }
      g.box(mid + 24, 38, d, mid + 25, 40, d + 14, pal.darkMetal, MAT_METAL);
      lathe(g, mid + 24, d + 11, [[26, 4], [34, 4.5], [36, 4]], pal.brass, MAT_METAL);
      // Copper ridge ventilator cupola reaching y = 141
      g.box(mid - 8, 132, 82, mid + 8, 138, 90, pal.metal, MAT_METAL);
      g.box(mid - 2, 139, 85, mid + 2, 141, 87, pal.brass, MAT_METAL);
    }
  );
}

/* ============================================================================
 * 6. Capital 4: Frostgate Citadel (6 Entries)
 * ========================================================================== */

// 19. c9_cap_fg_basalt_muster_platform (188 x 118 x 142) — plaza_pavilion_stall
function buildFgBasaltMusterPlatform(id, ctx) {
  const pal = PALETTES.frostgate;
  const W = 188;
  const H = 118;
  const D = 142;
  const g = grid(W, H, D, VS);
  const cx = 94;

  buildCourtyardBase(g, W, D, pal, 3);
  // Broad elevated iron-studded basalt & snow-trimmed muster platform deck (y = 8 -> 0.5m <= 0.75m)
  g.box(14, 2, 14, 173, 8, 127, pal.accentStone);
  g.box(18, 8, 18, 169, 8, 123, pal.paver);
  // Front review staircase
  for (let s = 0; s < 4; s += 1) {
    g.box(56, 2 + s * 2, 124 + s * 3, 131, 3 + s * 2, 127 + s * 3, pal.courtTile);
  }

  // Four roaring iron-caged corner fire braziers & tall Frostgate war-standards
  for (const bx of [24, 163]) {
    for (const bz of [24, 117]) {
      stampBrazier(g, bx, 9, bz, 6, pal);
    }
  }
  for (const sx of [38, 149]) {
    g.box(sx, 9, 116, sx + 1, 86, 117, pal.timber);
    g.box(sx, 87, 116, sx + 1, 91, 117, pal.metal, MAT_METAL);
    stampHangingBanner(g, sx, 84, 46, 118, 6, false, pal.banner, pal.metal);
  }

  // Heavy dark-larch & snow-draped command canopy shelter across rear half (z = 18..72, y = 52..117)
  for (const px of [24, 58, 94, 130, 163]) {
    for (const pz of [22, 68]) {
      if (px === 94 && pz === 68) continue;
      g.box(px - 2, 9, pz - 2, px + 2, 72, pz + 2, pal.timber);
    }
  }
  // Tactical map podium & weapon rack under rear command shelter
  g.box(cx - 16, 9, 34, cx + 16, 21, 48, pal.accentStone);
  g.box(cx - 18, 22, 32, cx + 18, 23, 50, pal.plank);
  g.box(34, 9, 26, 52, 28, 30, pal.timber);

  for (let z = 14; z <= 75; z += 1) {
    const v = Math.abs(z - 44.5) / 31;
    const roofY = 54 + Math.round(44 * (1 - v));
    g.box(16, roofY - 3, z, 171, roofY, z, (z + 2) % 7 < 3 ? pal.snow : pal.roof);
  }
  // Ironthorn command crest finial reaching y = 117
  g.box(cx - 4, 98, 43, cx + 4, 110, 46, pal.darkMetal, MAT_METAL);
  g.box(cx - 1, 111, 44, cx + 1, 117, 45, pal.metal, MAT_METAL);

  const clearPassage = { x0: 56, x1: 131, y0: 9, y1: 47, z0: 76, z1: 118 };
  g.box(clearPassage.x0, 6, clearPassage.z0, clearPassage.x1, 8, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜关要塞四角燃铁火盆黑岩检阅台与指挥木棚',
    deck: { x0: 18, x1: 169, z0: 18, z1: 123, y: 8 },
    clearPassage,
    canopyY: 52,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 20. c9_cap_fg_beast_hunt_monument (140 x 166 x 136) — plaza_pavilion_stall
function buildFgBeastHuntMonument(id, ctx) {
  const pal = PALETTES.frostgate;
  const W = 140;
  const H = 166;
  const D = 136;
  const g = grid(W, H, D, VS);
  const cx = 70;
  const cz = 60;

  buildCourtyardBase(g, W, D, pal, 3);
  // Snow-rimmed frost-slate memorial court deck (x = 14..125, z = 14..121, y = 6)
  g.box(14, 2, 14, 125, 6, 121, pal.paver);
  g.box(14, 6, 14, 22, 7, 121, pal.snow);
  g.box(117, 6, 14, 125, 7, 121, pal.snow);

  // Massive stepped basalt & frost-slate oath-stele monolith (x = 52..87, z = 46..73, y = 7..146)
  g.box(46, 7, 40, 93, 20, 79, pal.accentStone);
  g.box(52, 21, 46, 87, 96, 73, pal.wall);
  g.box(56, 97, 50, 83, 142, 69, pal.accentStone);
  // Glowing frost-rune oath inscription carved down front face
  relief(g, 60, 32, 74, 20, 52, pal.metal);
  for (let ry = 40; ry <= 76; ry += 8) {
    g.box(65, ry, 74, 75, ry + 2, 74, pal.glow, MAT_GLOW);
  }

  // Sweeping crossed ivory megafauna tusks/horns & iron summit fire bowl reaching y = 165
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 10, 108, cz],
        [cx + s * 28, 124, cz + 4],
        [cx + s * 34, 146, cz + 2],
        [cx + s * 22, 165, cz],
      ],
      pal.plaster,
      2.6
    );
    strand(
      g,
      [
        [cx + s * 8, 72, cz + 12],
        [cx + s * 22, 84, cz + 18],
        [cx + s * 26, 98, cz + 14],
      ],
      pal.plaster,
      1.8
    );
  }
  stampBrazier(g, cx, 143, cz, 6, pal);
  g.set(cx, 165, cz, pal.glow);

  // Flanking pelt-draped offering racks & corner braziers
  for (const side of [-1, 1]) {
    const rx = cx + side * 42;
    g.box(rx - 6, 7, 48, rx + 6, 32, 50, pal.timber);
    g.box(rx - 5, 16, 51, rx + 5, 29, 52, pal.fur);
    stampBrazier(g, rx, 7, 98, 4, pal);
  }

  const clearPassage = { x0: 46, x1: 93, y0: 7, y1: 45, z0: 84, z1: 117 };
  g.box(clearPassage.x0, 4, clearPassage.z0, clearPassage.x1, 6, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '霜关要塞巨兽骨角誓约纪念碑与猎团祭火台',
    deck: { x0: 14, x1: 125, z0: 14, z1: 121, y: 6 },
    clearPassage,
    focalBox: { x0: 48, x1: 91, y0: 7, y1: 165, z0: 44, z1: 75 },
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 21. c9_cap_fg_three_tier_beacon_keep (160 x 204 x 156) — tower_belfry_scaffold
function buildFgThreeTierBeaconKeep(id, ctx) {
  const pal = PALETTES.frostgate;
  const W = 160;
  const H = 204;
  const D = 156;
  const g = grid(W, H, D, VS);
  const cx = 80;
  const cz = 78;

  buildCourtyardBase(g, W, D, pal, 3);
  g.box(16, 2, 16, 143, 5, 139, pal.paver);

  // Heavy battered frost-slate & iron-studded basalt lower bastion (x = 28..131, z = 26..129, y = 5..52)
  g.box(28, 5, 26, 131, 52, 129, pal.wall);
  for (const qx of [28, 124]) {
    for (const qz of [26, 122]) {
      g.box(qx - 3, 5, qz - 3, qx + 8, 54, qz + 8, pal.accentStone);
    }
  }

  // Three stepped battlemented watch decks (y = 54, y = 98, y = 142) with open corner piers for >= 85% headroom!
  const p1 = { x0: 32, x1: 127, z0: 30, z1: 125, y: 54 };
  const p2 = { x0: 38, x1: 121, z0: 36, z1: 119, y: 98 };
  const p3 = { x0: 44, x1: 115, z0: 42, z1: 113, y: 142 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, pal.plank);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, pal.accentStone);
    buildBalustrade(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, pal);
    // Snow-dusted corner merlons outside platform edge
    for (const mx of [p.x0 - 2, p.x1 - 2]) {
      for (const mz of [p.z0 - 2, p.z1 - 2]) {
        g.box(mx, p.y + 1, mz, mx + 4, p.y + 11, mz + 4, pal.accentStone);
        g.box(mx, p.y + 12, mz, mx + 4, p.y + 12, mz + 4, pal.snow);
      }
    }
  }

  // Four heavy dark-larch & iron-banded corner piers rising from y = 53 to summit beacon cradle y = 174
  for (const px of [44, 109]) {
    for (const pz of [42, 107]) {
      g.box(px, 53, pz, px + 6, 175, pz + 6, pal.accentStone);
      g.box(px + 1, 53, pz + 1, px + 5, 175, pz + 5, pal.timber);
    }
  }
  buildLadder(g, cx, 54, 98, 37, pal);
  buildLadder(g, cx, 98, 142, 43, pal);

  // Signal horn rack & banners on exterior faces
  strand(g, [[117, 108, cz], [134, 116, cz], [138, 124, cz]], pal.plaster, 2);
  stampHangingBanner(g, cx, 94, 58, 128, 6, false, pal.banner, pal.metal);

  // Colossal iron-ribbed summit signal-fire basket at y = 174..203 (strictly above p3.y + 29 = 171!)
  g.box(42, 174, 40, 117, 177, 115, pal.accentStone);
  lathe(
    g,
    cx,
    cz,
    [
      [178, 12],
      [184, 16],
      [192, 19],
    ],
    pal.darkMetal,
    MAT_METAL
  );
  g.ellipsoid(cx, 194, cz, 14, 5, 14, pal.ember, MAT_GLOW);
  g.ellipsoid(cx, 199, cz, 8, 4.5, 8, pal.glow, MAT_GLOW);
  g.set(cx, 203, cz, pal.glow);

  const clearPassage = { x0: 62, x1: 97, y0: 6, y1: 46, z0: 26, z1: 129 };
  g.box(clearPassage.x0, 3, clearPassage.z0, clearPassage.x1, 5, clearPassage.z1, pal.paver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '霜关要塞三层退台黑岩烽火瞭望堡与巨型铁笼信火台',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// 22. c9_cap_fg_heavy_timber_hunters_hall (232 x 172 x 188) — house() [hall === true: 11.0m x 8.75m inner!]
function buildFgHeavyTimberHuntersHall(id, ctx) {
  const pal = PALETTES.frostgate;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 232,
      H: 172,
      D: 188,
      a: 14,
      b: 199,
      c: 16,
      d: 165,
      treads: 18,
      plate: 105,
      pal,
      hip: false,
      rise: 44,
      kick: 3,
      sag: 2,
      over: 6,
      rooms: ['巨兽战利烤火大殿', '猎团毛皮通铺长阁'],
    },
    (g, { mid, c, d }) => {
      // Roaring northern hunter's hearth & pelt-covered sleeping bunks inside
      g.box(mid - 18, 4, c + 5, mid + 10, 48, c + 16, pal.accentStone);
      g.box(mid - 10, 6, c + 10, mid + 2, 17, c + 16, pal.ember, MAT_GLOW);
      // Curved ivory megafauna ribs straddling the X-axis roof ridge (cz = 90, ridge y = 151) + crossed gable horns reaching y = 171
      const rcz = Math.floor((c + d) / 2);
      for (let rx = 30; rx <= 184; rx += 22) {
        strand(
          g,
          [
            [rx, 136, rcz - 18],
            [rx, 158, rcz],
            [rx, 136, rcz + 18],
          ],
          pal.plaster,
          1.6
        );
      }
      for (const gx of [20, 193]) {
        for (const s of [-1, 1]) {
          strand(
            g,
            [
              [gx, 148, rcz],
              [gx, 160, rcz + s * 13],
              [gx, 171, rcz + s * 19],
            ],
            pal.plaster,
            1.8
          );
        }
      }
      g.set(mid, 171, rcz, pal.plaster(mid, 171, rcz));
      strand(g, [[mid, 150, rcz], [mid, 171, rcz]], pal.darkMetal, 1, MAT_METAL);
      // East side pelt-drying tannery rack wing (x = 200..228, z = 30..146)
      g.box(200, 3, 30, 228, 5, 146, pal.paver);
      for (const pz of [36, 72, 108, 140]) {
        g.box(222, 6, pz, 225, 48, pz + 3, pal.timber);
        g.box(199, 46, pz, 226, 49, pz + 3, pal.timber);
      }
      for (const pz of [44, 80, 116]) {
        g.box(212, 14, pz, 214, 45, pz + 18, pal.fur);
      }
      stampBrazier(g, mid - 46, 3, d + 14, 5, pal);
      stampBrazier(g, mid + 46, 3, d + 14, 5, pal);
    }
  );
}

// 23. c9_cap_fg_heated_stone_stables (200 x 134 x 148) — house()
function buildFgHeatedStoneStables(id, ctx) {
  const pal = PALETTES.frostgate;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 200,
      H: 134,
      D: 148,
      a: 12,
      b: 149,
      c: 14,
      d: 125,
      treads: 16,
      plate: 97,
      pal,
      hip: false,
      rise: 30,
      kick: 2,
      over: 6,
      rooms: ['地热暖壁驯马厩舍', '干草鞍具储藏阁'],
    },
    (g, { mid, c, floor }) => {
      // Geothermal stone heating flue & warm ember grates along interior north wall + hayloft bales on 2F
      g.box(mid - 14, 4, c + 5, mid + 10, 34, c + 12, pal.accentStone);
      g.box(mid - 8, 8, c + 12, mid + 4, 14, c + 12, pal.ember, MAT_GLOW);
      g.box(mid + 16, floor + 1, 44, mid + 38, floor + 16, 66, pal.roofTrim);
      // Warm stone chimney vent atop ridge reaching y = 133
      g.box(mid - 5, 122, 66, mid + 5, 132, 74, pal.accentStone);
      g.set(mid, 133, 70, pal.ember);

      // Attached outdoor timber-fenced mount training paddock on East flank (x = 150..197, z = 18..134)
      g.box(150, 2, 18, 197, 3, 134, pal.floorTile);
      buildBalustrade(g, 150, 197, 4, 18, 134, pal, { x0: 166, x1: 184, z0: 132, z1: 135 });
      // Covered timber hay manger & heated stone water trough inside paddock
      g.box(176, 4, 26, 193, 14, 52, pal.timber);
      g.box(178, 13, 28, 191, 16, 50, pal.roofTrim);
      g.box(176, 4, 68, 193, 12, 92, pal.accentStone);
      g.box(178, 11, 70, 191, 12, 90, pal.glaze);
    }
  );
}

// 24. c9_cap_fg_thickwall_supply_armory (178 x 148 x 156) — house()
function buildFgThickwallSupplyArmory(id, ctx) {
  const pal = PALETTES.frostgate;
  return buildCapitalTwoStoryHouse(
    id,
    ctx,
    {
      W: 178,
      H: 148,
      D: 156,
      a: 18,
      b: 159,
      c: 16,
      d: 129,
      treads: 16,
      plate: 101,
      pal,
      hip: false,
      rise: 38,
      kick: 2,
      over: 6,
      rooms: ['重甲破城军械库', '悬臂滑轮防寒粮仓'],
    },
    (g, { a, b, mid, d, floor }) => {
      // Heavy battered basalt & iron buttresses flanking 1F walls + jettied dark-larch upper timber gallery
      for (const bx of [a - 4, b + 1]) {
        for (const bz of [28, 64, 100]) {
          g.box(bx, 3, bz, bx + 4, 52, bz + 8, pal.accentStone);
        }
      }
      g.box(a - 4, floor - 2, 22, a - 1, floor + 14, d - 6, pal.timber);
      g.box(b + 1, floor - 2, 22, b + 4, floor + 14, d - 6, pal.timber);

      // Projecting gable cargo hoist beam, iron pulley chain & suspended supply crate (x = mid + 34, z = d + 1..d + 16)
      const hx = mid + 36;
      g.box(hx - 2, 92, d - 4, hx + 2, 96, d + 16, pal.timber);
      strand(g, [[hx, 80, d], [hx, 93, d + 12]], pal.timber, 1);
      g.box(hx, 34, d + 13, hx, 92, d + 14, pal.darkMetal, MAT_METAL);
      g.box(hx - 6, 22, d + 8, hx + 6, 33, d + 19, pal.plank);
      g.box(hx - 6, 22, d + 8, hx + 6, 24, d + 19, pal.darkMetal, MAT_METAL);

      // Iron banner pike atop front gable reaching y = 147
      g.box(mid - 1, 139, 72, mid + 1, 147, 73, pal.metal, MAT_METAL);
    }
  );
}

/* ============================================================================
 * 7. Measured V3 Mastercraft Spec Registry & Upgrade Adapter (24 / 24)
 * ========================================================================== */

export const CAPITAL_MASTERCRAFT_SPECS = Object.freeze({
  // 1. Dawncrest Royal Capital (6)
  c9_cap_dc_sun_crown_chancery: { vs: VS, span: [212, 196, 166], build: buildDcSunCrownChancery },
  c9_cap_dc_sundial_obelisk_fountain: { vs: VS, span: [156, 178, 152], build: buildDcSundialObeliskFountain },
  c9_cap_dc_knights_concord_keep: { vs: VS, span: [192, 154, 160], build: buildDcKnightsConcordKeep },
  c9_cap_dc_vaulted_grain_arcade: { vs: VS, span: [218, 122, 118], build: buildDcVaultedGrainArcade },
  c9_cap_dc_belfry_tapestry_atelier: { vs: VS, span: [180, 184, 144], build: buildDcBelfryTapestryAtelier },
  c9_cap_dc_twin_arch_rivergate: { vs: VS, span: [204, 142, 132], build: buildDcTwinArchRivergate },

  // 2. Whitebirch Sylvan Capital (6)
  c9_cap_wb_rootwoven_council_spire: { vs: VS, span: [194, 212, 162], build: buildWbRootwovenCouncilSpire },
  c9_cap_wb_canopy_lantern_bridge: { vs: VS, span: [224, 128, 110], build: buildWbCanopyLanternBridge },
  c9_cap_wb_lattice_flora_conservatory: { vs: VS, span: [186, 168, 154], build: buildWbLatticeFloraConservatory },
  c9_cap_wb_silvermirror_moon_pavilion: { vs: VS, span: [148, 138, 148], build: buildWbSilvermirrorMoonPavilion },
  c9_cap_wb_spring_lyric_stage: { vs: VS, span: [174, 112, 138], build: buildWbSpringLyricStage },
  c9_cap_wb_living_bough_gatehouse: { vs: VS, span: [164, 150, 114], build: buildWbLivingBoughGatehouse },

  // 3. Ironvein Royal Hold (6)
  c9_cap_iv_waterwheel_furnace_arch: { vs: VS, span: [214, 148, 124], build: buildIvWaterwheelFurnaceArch },
  c9_cap_iv_brass_gear_clocktower: { vs: VS, span: [134, 218, 128], build: buildIvBrassGearClocktower },
  c9_cap_iv_redanvil_prime_forge: { vs: VS, span: [208, 176, 172], build: buildIvRedanvilPrimeForge },
  c9_cap_iv_veinsilver_assay_vault: { vs: VS, span: [170, 160, 146], build: buildIvVeinsilverAssayVault },
  c9_cap_iv_granite_twin_causeway: { vs: VS, span: [236, 134, 116], build: buildIvGraniteTwinCauseway },
  c9_cap_iv_stone_vault_alehall: { vs: VS, span: [220, 142, 180], build: buildIvStoneVaultAlehall },

  // 4. Frostgate Citadel (6)
  c9_cap_fg_basalt_muster_platform: { vs: VS, span: [188, 118, 142], build: buildFgBasaltMusterPlatform },
  c9_cap_fg_beast_hunt_monument: { vs: VS, span: [140, 166, 136], build: buildFgBeastHuntMonument },
  c9_cap_fg_three_tier_beacon_keep: { vs: VS, span: [160, 204, 156], build: buildFgThreeTierBeaconKeep },
  c9_cap_fg_heavy_timber_hunters_hall: { vs: VS, span: [232, 172, 188], build: buildFgHeavyTimberHuntersHall },
  c9_cap_fg_heated_stone_stables: { vs: VS, span: [200, 134, 148], build: buildFgHeatedStoneStables },
  c9_cap_fg_thickwall_supply_armory: { vs: VS, span: [178, 148, 156], build: buildFgThickwallSupplyArmory },
});

export function upgradeCapitalMastercraftEntry(entry) {
  const spec = CAPITAL_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
