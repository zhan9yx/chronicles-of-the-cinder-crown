/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/cul_p2_realm_chronicle_rack.js
 * Pack: pack_c8_guild_commissions_and_chronicles
 * Realm chronicle rack: deep walnut and brass-bound multi-tier chronicle archive display
 * rack grounded on a wide stepped plinth at gy = 0; lower shelves lined with leather-bound
 * chronicle volumes and wax-sealed parchment scrolls; mid-tier slanted lectern showcasing
 * an open illuminated parchment chronicle with silk bookmark ribbon, half-unrolled sealed
 * scroll, and bound ledger; crowned by a carved walnut cornice frieze with a brass plaque.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_chr_realm_chronicle_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '王域编年史书架',
  category: 'furnishing',
  subCategory: 'chronicle_rack',
  voxelSizeMeters: 0.015,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'chronicle_rack',
  storageProfile: Object.freeze({ kind: 'chronicle_rack', slots: 6 }),
  articulationMetadata: Object.freeze({
    readingDesk: 'fixed_slanted_lectern',
    pageState: 'open_chronicle_spread',
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chronicle_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    {
      id: 'chronicle_archive_storage',
      kind: 'storage',
      socket: 'sock_chronicle_rack_front',
      at: [0, 0.42, 0.02],
      slots: 6,
      accepts: ['book', 'scroll', 'wax_seal', 'clue', 'small_prop'],
    },
    displayPort(
      'chronicle_lectern_display',
      'sock_chronicle_rack_front',
      [0.26, 0.945, 0.08],
      [0.24, 0.22, 0.22],
      ['book', 'scroll', 'clue', 'small_prop'],
      'surface'
    ),
    {
      id: 'chronicle_clue_ledger',
      kind: 'clue',
      socket: 'sock_chronicle_rack_front',
      at: [-0.14, 0.96, 0.10],
    }
  )
);

const VS = 0.015;
const GRID_W = 76;
const GRID_H = 104;
const GRID_D = 38;
const CX = 38;
const CZ = 19;

/**
 * Builds the wide grounded walnut plinth (gy = 0..7, bufMinY = 0), side panels,
 * fluted front pilasters, back panel, lower shelves, carved cornice, and brass
 * corner brackets and top title plaque.
 */
function buildWalnutRackFrame(g, pal, isLod1) {
  // 1. Wide grounded stepped walnut base plinth at gy = 0..7 (bufMinY = 0)
  g.box(CX - 34, 0, CZ - 16, CX + 34, 3, CZ + 16, pal.walnutDark);
  g.box(CX - 33, 4, CZ - 15, CX + 33, 6, CZ + 15, pal.walnutMid);
  g.box(CX - 31, 7, CZ - 14, CX + 31, 8, CZ + 13, pal.walnutLight);

  // Brass corner bumpers at the 4 grounded plinth corners (gy = 0..4)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx0 = sx < 0 ? CX - 34 : CX + 31;
      const bx1 = sx < 0 ? CX - 31 : CX + 34;
      const bz0 = sz < 0 ? CZ - 16 : CZ + 13;
      const bz1 = sz < 0 ? CZ - 13 : CZ + 16;
      g.box(bx0, 0, bz0, bx1, 4, bz1, pal.brassMid, 'gilded_trim');
    }
  }

  // 2. Vertical walnut side walls and back panel (gy = 7..90)
  g.box(CX - 32, 7, CZ - 14, CX - 30, 90, CZ + 12, pal.walnutMid);
  g.box(CX + 30, 7, CZ - 14, CX + 32, 90, CZ + 12, pal.walnutMid);
  g.box(CX - 30, 7, CZ - 14, CX + 30, 90, CZ - 13, pal.walnutDark);

  // Fluted front vertical pilasters framing the archive bays
  for (const sx of [-1, 1]) {
    const px0 = sx < 0 ? CX - 33 : CX + 29;
    const px1 = sx < 0 ? CX - 29 : CX + 33;
    g.box(px0, 7, CZ + 11, px1, 90, CZ + 14, pal.walnutDark);
    // Brass corner bands wrapping the pilasters at shelf transitions
    for (const by of [31, 56, 86]) {
      g.box(px0, by, CZ + 11, px1, by + 2, CZ + 14, pal.brassBright, 'gilded_trim');
    }
    // Decorative vertical brass rivets along pilasters (LOD0 only)
    if (!isLod1) {
      const rx = sx < 0 ? CX - 31 : CX + 31;
      for (let y = 14; y <= 82; y += 8) {
        g.set(rx, y, CZ + 14, pal.brassBright(rx, y, CZ + 14), 'gilded_trim');
      }
    }
  }

  // 3. Lower shelf (gy = 8..9) and mid-lower shelf (gy = 31..33) with central divider
  g.box(CX - 29, 31, CZ - 12, CX + 29, 33, CZ + 12, pal.walnutLight);
  // Central vertical divider on mid-lower tier separating stacked tomes & scroll cubbies
  g.box(CX - 1, 34, CZ - 12, CX + 1, 55, CZ + 10, pal.walnutDark);

  // 4. Mid-tier slanted exhibition lectern desk (gy = 56..66, z = CZ - 12..CZ + 16)
  for (let dz = -12; dz <= 15; dz += 1) {
    const t = (dz + 12) / 27;
    const surfY = Math.round(66 - t * 8);
    const z = CZ + dz;
    g.box(CX - 29, surfY - 2, z, CX + 29, surfY, z, (x, y, cz) =>
      y === surfY ? pal.walnutLight(x, y, cz) : pal.walnutMid(x, y, cz)
    );
  }
  // Carved walnut side brackets supporting the forward overhang of the lectern
  for (const sx of [-1, 1]) {
    const bx = sx < 0 ? CX - 31 : CX + 31;
    strand(
      g,
      [
        [bx, 48, CZ + 12],
        [bx, 54, CZ + 15],
        [bx, 58, CZ + 16],
      ],
      pal.walnutDark,
      1.0
    );
  }
  // Brass book-stop lip bar along the front edge of the slanted lectern (gy = 58..60)
  g.box(CX - 29, 58, CZ + 15, CX + 29, 60, CZ + 16, pal.brassMid, 'gilded_trim');
  g.box(CX - 29, 60, CZ + 16, CX + 29, 60, CZ + 16, pal.brassBright, 'gilded_trim');

  // 5. Carved top frieze cornice & arched pediment crown (gy = 87..102)
  // Upper frieze beam housing the brass plaque
  g.box(CX - 34, 88, CZ - 15, CX + 34, 95, CZ + 14, pal.walnutDark);
  // Carved corbel brackets under the cornice
  for (const cxOff of [-28, -14, 14, 28]) {
    g.box(CX + cxOff - 1, 85, CZ + 12, CX + cxOff + 1, 88, CZ + 14, pal.walnutLight);
  }
  // Stepped overhanging cornice molding (gy = 96..98)
  g.box(CX - 36, 96, CZ - 16, CX + 36, 97, CZ + 16, pal.walnutMid);
  g.box(CX - 35, 98, CZ - 15, CX + 35, 98, CZ + 15, pal.walnutLight);

  // Subtle central arched pediment crest (gy = 99..102)
  for (let dx = -16; dx <= 16; dx += 1) {
    const archH = Math.round(3.6 * Math.cos((dx / 16) * (Math.PI * 0.5)));
    if (archH <= 0) continue;
    g.box(CX + dx, 99, CZ - 4, CX + dx, 98 + archH, CZ + 13, pal.walnutDark);
    g.set(CX + dx, 99 + archH, CZ + 13, pal.brassMid(CX + dx, 99 + archH, CZ + 13), 'gilded_trim');
  }

  // Brass corner trims on the top cornice corners
  for (const sx of [-1, 1]) {
    const cx0 = sx < 0 ? CX - 36 : CX + 33;
    const cx1 = sx < 0 ? CX - 33 : CX + 36;
    g.box(cx0, 95, CZ + 13, cx1, 98, CZ + 16, pal.brassBright, 'gilded_trim');
  }

  // 6. Central embossed brass chronicle title plaque on the top frieze (gy = 90..94)
  g.box(CX - 14, 90, CZ + 14, CX + 14, 94, CZ + 15, pal.brassMid, 'gilded_trim');
  g.box(CX - 13, 91, CZ + 15, CX + 13, 93, CZ + 15, pal.brassBright, 'gilded_trim');
  // Recessed dark bronze engraved script lines on the brass plaque (LOD0 only)
  if (!isLod1) {
    for (let x = CX - 10; x <= CX + 10; x += 2) {
      g.set(x, 92, CZ + 15, pal.bronzeInk(x, 92, CZ + 15), 'gilded_trim');
    }
    for (const rx of [CX - 13, CX + 13]) {
      g.set(rx, 90, CZ + 15, pal.brassBright(rx, 90, CZ + 15), 'gilded_trim');
      g.set(rx, 94, CZ + 15, pal.brassBright(rx, 94, CZ + 15), 'gilded_trim');
    }
  }
}

/**
 * Populates the lower shelf with upright leather-bound chronicle tomes and
 * the mid-lower shelf with stacked ledgers and wax-sealed parchment scrolls.
 */
function buildLowerBooksAndScrolls(g, pal, isLod1) {
  const leatherPals = [
    pal.leatherCrimson,
    pal.leatherForest,
    pal.leatherIndigo,
    pal.leatherOchre,
    pal.leatherBurgundy,
  ];

  // 1. Lower shelf upright leather-bound chronicle volumes (gy = 9..28)
  const books = [
    { x0: CX - 28, w: 4, h: 17, c: 0 },
    { x0: CX - 23, w: 3, h: 15, c: 1 },
    { x0: CX - 19, w: 5, h: 18, c: 2 },
    { x0: CX - 13, w: 4, h: 16, c: 3 },
    { x0: CX - 8, w: 4, h: 18, c: 4 },
    { x0: CX - 3, w: 3, h: 14, c: 0 },
    { x0: CX + 2, w: 5, h: 18, c: 1 },
    { x0: CX + 8, w: 4, h: 16, c: 2 },
    { x0: CX + 13, w: 4, h: 17, c: 3 },
    { x0: CX + 18, w: 4, h: 15, c: 4 },
    { x0: CX + 23, w: 5, h: 18, c: 0 },
  ];

  for (const b of books) {
    const colFn = leatherPals[b.c];
    const yTop = 9 + b.h;
    // Leather cover and spine facing +Z
    g.box(b.x0, 9, CZ - 10, b.x0 + b.w - 1, yTop, CZ + 9, colFn);
    // Ivory parchment page block recessed slightly on top
    g.box(b.x0 + 1, 10, CZ - 9, b.x0 + b.w - 2, yTop, CZ + 8, pal.parchmentMid);
    // Spine gold-leaf banding at top and bottom of each chronicle volume
    g.box(b.x0, 12, CZ + 9, b.x0 + b.w - 1, 12, CZ + 9, pal.brassBright, 'gilded_trim');
    g.box(b.x0, yTop - 3, CZ + 9, b.x0 + b.w - 1, yTop - 3, CZ + 9, pal.brassBright, 'gilded_trim');
    if (!isLod1) {
      g.box(b.x0, Math.round((9 + yTop) / 2), CZ + 9, b.x0 + b.w - 1, Math.round((9 + yTop) / 2), CZ + 9, pal.brassMid, 'gilded_trim');
    }
  }

  // 2. Mid-lower shelf left bay: horizontally stacked leather chronicle ledgers (gy = 34..50)
  const stacks = [
    { x0: CX - 27, x1: CX - 4, y0: 34, y1: 38, z0: CZ - 9, z1: CZ + 9, c: 2 },
    { x0: CX - 25, x1: CX - 5, y0: 39, y1: 43, z0: CZ - 8, z1: CZ + 8, c: 0 },
    { x0: CX - 26, x1: CX - 7, y0: 44, y1: 47, z0: CZ - 7, z1: CZ + 7, c: 3 },
  ];
  for (const st of stacks) {
    g.box(st.x0, st.y0, st.z0, st.x1, st.y1, st.z1, leatherPals[st.c]);
    // Recessed cream page edges visible on the front face
    g.box(st.x0 + 1, st.y0 + 1, st.z1, st.x1 - 1, st.y1 - 1, st.z1, pal.parchmentLight);
    // Brass corner clasps on stacked ledgers
    g.box(st.x0, st.y0, st.z1, st.x0 + 1, st.y1, st.z1, pal.brassMid, 'gilded_trim');
    g.box(st.x1 - 1, st.y0, st.z1, st.x1, st.y1, st.z1, pal.brassMid, 'gilded_trim');
  }

  // 3. Mid-lower shelf right bay: bundled wax-sealed parchment chronicle scrolls (gy = 34..47)
  const scrollCoords = [
    { y: 36, z: CZ - 6 },
    { y: 36, z: CZ + 0 },
    { y: 36, z: CZ + 6 },
    { y: 41, z: CZ - 3 },
    { y: 41, z: CZ + 3 },
    { y: 46, z: CZ + 0 },
  ];
  for (let i = 0; i < scrollCoords.length; i += 1) {
    const sc = scrollCoords[i];
    // Rolled parchment cylinder running along X (x = CX + 4..CX + 26)
    g.box(CX + 5, sc.y - 2, sc.z - 2, CX + 25, sc.y + 2, sc.z + 2, pal.parchmentMid);
    g.box(CX + 5, sc.y - 1, sc.z - 2, CX + 25, sc.y + 1, sc.z + 2, pal.parchmentLight);
    // Brass scroll rod finials protruding at both ends
    g.box(CX + 4, sc.y - 1, sc.z - 1, CX + 4, sc.y + 1, sc.z + 1, pal.brassBright, 'gilded_trim');
    g.box(CX + 26, sc.y - 1, sc.z - 1, CX + 26, sc.y + 1, sc.z + 1, pal.brassBright, 'gilded_trim');
    // Crimson tie ribbon and wax seal centered on each scroll
    g.box(CX + 14, sc.y - 2, sc.z - 2, CX + 16, sc.y + 2, sc.z + 2, pal.ribbonCrimson);
    g.ellipsoid(CX + 15, sc.y, sc.z + 2.2, 1.3, 1.3, 0.8, pal.waxCrimson);
  }
}

/**
 * Displays an open illuminated parchment chronicle book, a half-unrolled
 * wax-sealed scroll, and a bound chronicle ledger on the mid-tier slanted lectern.
 */
function buildSlantedLecternDisplay(g, pal, isLod1) {
  const deskY = (dz) => Math.round(66 - ((dz + 12) / 27) * 8);

  // 1. Open illuminated parchment chronicle tome on left-center of the slanted lectern
  const bx = CX - 9;
  for (let dz = -8; dz <= 11; dz += 1) {
    const sy = deskY(dz);
    const z = CZ + dz;
    // Crimson leather cover boards beneath the open pages
    g.box(bx - 16, sy + 1, z, bx + 15, sy + 1, z, pal.leatherCrimson);

    // Arched left and right parchment pages with recessed central spine gutter
    for (let dx = -15; dx <= 14; dx += 1) {
      const distGutter = Math.abs(dx + 0.5);
      const arch = distGutter < 1.5
        ? 0
        : Math.round(2.4 * Math.sin(Math.min(1, (distGutter - 1) / 13.5) * Math.PI));
      const py = sy + 2 + arch;
      const x = bx + dx;

      // Solid page stack beneath top sheet
      for (let y = sy + 2; y < py; y += 1) {
        g.set(x, y, z, pal.parchmentShade(x, y, z));
      }

      // Illuminated manuscript top sheet detail
      const isGutter = distGutter < 1.2;
      const isInitialCap = dx >= -13 && dx <= -10 && dz >= -6 && dz <= -3;
      const isGoldSeal = dx >= 6 && dx <= 10 && dz >= 3 && dz <= 7 && Math.hypot(dx - 8, dz - 5) <= 2.3;
      const isInkLine = !isLod1 && !isGutter && Math.abs(dx) >= 3 && Math.abs(dx) <= 13 && dz % 3 === 0 && dz >= -6 && dz <= 9;

      let col = pal.parchmentLight(x, py, z);
      let mat = 1;
      if (isGutter) {
        col = pal.parchmentShade(x, py, z);
      } else if (isInitialCap) {
        col = pal.waxCrimson(x, py, z);
      } else if (isGoldSeal) {
        col = pal.brassBright(x, py, z);
        mat = 'gilded_trim';
      } else if (isInkLine) {
        col = pal.inkDark(x, py, z);
      }
      g.set(x, py, z, col, mat);
    }
  }

  // Crimson silk bookmark ribbon draping from the chronicle gutter over the front brass lip
  strand(
    g,
    [
      [bx, deskY(-6) + 2, CZ - 6],
      [bx, deskY(2) + 2, CZ + 2],
      [bx, deskY(11) + 2, CZ + 11],
      [bx, deskY(14) + 2, CZ + 15],
      [bx, 58, CZ + 16],
      [bx, 54, CZ + 16],
    ],
    pal.ribbonCrimson,
    0
  );

  // 2. Half-unrolled wax-sealed parchment scroll on the right side of the lectern
  const sx = CX + 17;
  for (let dz = -7; dz <= 9; dz += 1) {
    const sy = deskY(dz) + 1;
    const z = CZ + dz;
    const isScrollRoll = dz <= -5 || dz >= 7;
    if (isScrollRoll) {
      g.box(sx - 6, sy, z, sx + 6, sy + 2, z, pal.parchmentMid);
      g.set(sx - 7, sy + 1, z, pal.brassBright(sx - 7, sy + 1, z), 'gilded_trim');
      g.set(sx + 7, sy + 1, z, pal.brassBright(sx + 7, sy + 1, z), 'gilded_trim');
    } else {
      for (let dx = -5; dx <= 5; dx += 1) {
        const isInk = !isLod1 && dz % 3 === 0 && Math.abs(dx) <= 3;
        g.set(sx + dx, sy, z, isInk ? pal.inkDark(sx + dx, sy, z) : pal.parchmentLight(sx + dx, sy, z));
      }
    }
  }
  // Crimson wax seal stamped on the lower half of the unrolled scroll
  const sealZ = CZ + 4;
  const sealY = deskY(4) + 2;
  g.ellipsoid(sx + 2, sealY, sealZ, 1.5, 0.8, 1.5, pal.waxCrimson);

  // 3. Small standing brass candle-free chronicle seal weight (turned brass finial) on back-right
  lathe(
    g,
    CX + 23,
    CZ - 9,
    [
      [67, 2.2],
      [68, 1.6],
      [70, 1.2],
      [72, 1.7],
      [73, 1.0],
    ],
    pal.brassBright,
    'gilded_trim'
  );
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDark: paint('timber', 0x3b2316),
    walnutMid: paint('timber', 0x54331f),
    walnutLight: paint('timber', 0x70452b),

    brassMid: paint('metal', 0xc49438),
    brassBright: paint('metal', 0xebd072),
    bronzeInk: paint('metal', 0x5c4218),

    leatherCrimson: paint('plaster', 0x7d2224),
    leatherForest: paint('plaster', 0x265238),
    leatherIndigo: paint('plaster', 0x263e6e),
    leatherOchre: paint('plaster', 0x854e24),
    leatherBurgundy: paint('plaster', 0x591e2e),

    parchmentLight: paint('silk', 0xf2e6c9),
    parchmentMid: paint('plaster', 0xe0cfa8),
    parchmentShade: paint('plaster', 0xc2af88),

    ribbonCrimson: paint('silk', 0xa82020),
    waxCrimson: paint('glaze', 0xbd2622),
    inkDark: paint('ashlar', 0x2c2520),
  };

  // 1. Deep walnut multi-tier rack frame, plinth, slanted lectern & brass plaque
  buildWalnutRackFrame(g, pal, isLod1);

  // 2. Lower shelves with leather-bound chronicle volumes & wax-sealed scrolls
  buildLowerBooksAndScrolls(g, pal, isLod1);

  // 3. Slanted lectern display with open illuminated chronicle & sealed scroll
  buildSlantedLecternDisplay(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
