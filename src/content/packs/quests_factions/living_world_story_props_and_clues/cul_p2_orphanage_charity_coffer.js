/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/cul_p2_orphanage_charity_coffer.js
 * Session 4 Phase 2 Wave P2C11 (seat neon04):
 * Warm honey-oak orphanage charity alms box on a flat grounded stepped oak plinth;
 * gently sloped lid with a brass-bound top coin-drop slot and rear brass hinges,
 * front brass clasp with small brass padlock, painted ivory-and-sky-blue front
 * wooden sign panel featuring a warm golden sun-and-sprout charity emblem, folded
 * linen ribbon tied to the left side handle, and a tiny wooden ledger clip holding
 * a parchment tally sheet mounted on the right side.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_sty_orphanage_charity_coffer';

export const spec = Object.freeze({
  id: entryId,
  name: '孤儿院募捐箱',
  category: 'furnishing',
  subCategory: 'story_coffer',
  voxelSizeMeters: 0.008,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'charity_coffer',
  storageProfile: Object.freeze({ kind: 'donation_coffer', slots: 4 }),
  articulationMetadata: Object.freeze({ lidHinge: 'rear_top_edge', coinSlot: 'top_center' }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_charity_coffer_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0.16 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'coffer_vault',
    kind: 'storage',
    socket: 'sock_charity_coffer_front',
    at: [0, 0.28, 0],
    slots: 4,
    accepts: ['coin_pouch', 'small_prop', 'curio'],
  },
  {
    id: 'coffer_plaque',
    kind: 'text',
    socket: 'sock_charity_coffer_front',
    at: [0, 0.34, 0.14],
  }
);

const VS = 0.008;

function stampPlinthAndCofferBody(g, pal, isLod1) {
  // Strictly flat grounded flared stepped oak plinth at gy = 0..7
  g.box(3, 0, 4, 50, 2, 39, pal.oakDark, 'timber');
  g.box(5, 3, 6, 48, 5, 37, pal.oakHoney, 'timber');
  g.box(7, 6, 8, 46, 7, 35, pal.oakWarm, 'timber');

  // Main warm honey-oak alms box chest body (y = 8..49, x = 8..45, z = 9..34)
  g.box(8, 8, 9, 45, 49, 34, pal.oakHoney, 'timber');

  // Corner vertical oak pilasters for crisp woodworking relief
  for (const [cx0, cx1] of [[8, 10], [43, 45]]) {
    for (const [cz0, cz1] of [[9, 11], [32, 34]]) {
      g.box(cx0, 8, cz0, cx1, 49, cz1, pal.oakWarm, 'timber');
    }
  }

  // Subtle recessed back & side decorative dado rails
  g.box(11, 10, 9, 42, 12, 9, pal.oakDark, 'timber');
  g.box(11, 45, 9, 42, 47, 9, pal.oakDark, 'timber');

  // Burnished brass corner-binding L-brackets at lower (y=8..11) and upper (y=46..49) corners
  const corners = [
    [8, 9, 1, 1],
    [45, 9, -1, 1],
    [8, 34, 1, -1],
    [45, 34, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (const [y0, y1] of [[8, 11], [46, 49]]) {
      g.box(cx, y0, cz, cx + sx * 4, y1, cz, pal.brassMid, 'brass');
      g.box(cx, y0, cz, cx, y1, cz + sz * 4, pal.brassMid, 'brass');
      if (!isLod1) {
        g.set(cx + sx * 3, y0 + 1, cz, pal.brassBright(cx, y0 + 1, cz), 'brass');
        g.set(cx, y0 + 1, cz + sz * 3, pal.brassBright(cx, y0 + 1, cz), 'brass');
      }
    }
  }
}

function stampSlopedLidAndCoinSlot(g, pal, isLod1) {
  // Gently sloped honey-oak lid overhanging the body (x = 6..47, z = 7..36)
  // Slopes smoothly from rear y = 58 (z = 7) down to front y = 51 (z = 36)
  for (let z = 7; z <= 36; z += 1) {
    const t = (z - 7) / 29;
    const topY = Math.round(58 - t * 7.0);
    const botY = Math.max(49, topY - 3);
    // Seal body-to-lid gap so the locked coffer has no open rear/side cavity
    if (z >= 9 && z <= 34 && botY > 50) {
      g.box(8, 50, z, 45, botY - 1, z, pal.oakHoney, 'timber');
    }
    g.box(6, botY, z, 47, topY, z, pal.oakWarm, 'timber');
    // Darker edge trim along left, right, front, and rear lid fascia
    g.box(6, botY, z, 7, topY, z, pal.oakDark, 'timber');
    g.box(46, botY, z, 47, topY, z, pal.oakDark, 'timber');
    if (z === 7 || z === 36) {
      g.box(6, botY, z, 47, topY, z, pal.oakDark, 'timber');
    }
  }

  // Rear brass strap hinges on rear top edge (z = 7..8, y = 46..57)
  for (const hx of [14, 37]) {
    g.box(hx, 45, 8, hx + 3, 56, 8, pal.brassMid, 'brass');
    g.box(hx, 55, 7, hx + 3, 57, 7, pal.brassBright, 'brass');
    if (!isLod1) {
      g.set(hx + 1, 47, 8, pal.brassDark(hx + 1, 47, 8), 'brass');
      g.set(hx + 2, 53, 8, pal.brassDark(hx + 2, 53, 8), 'brass');
    }
  }

  // Brass-bound top coin-drop slot centered on the sloped lid (x = 20..33, z = 19..24)
  for (let z = 19; z <= 24; z += 1) {
    const t = (z - 7) / 29;
    const lidY = Math.round(58 - t * 7.0);
    for (let x = 20; x <= 33; x += 1) {
      const isBorder = x <= 21 || x >= 32 || z <= 20 || z >= 23;
      const isSlot = x >= 22 && x <= 31 && z === 21;
      if (isSlot) {
        g.set(x, lidY, z, pal.slotDark(x, lidY, z), 'iron');
        g.set(x, lidY - 1, z, pal.slotDark(x, lidY - 1, z), 'iron');
      } else if (isBorder) {
        g.set(x, lidY + 1, z, pal.brassBright(x, lidY + 1, z), 'brass');
        g.set(x, lidY, z, pal.brassMid(x, lidY, z), 'brass');
      } else {
        g.set(x, lidY + 1, z, pal.brassMid(x, lidY + 1, z), 'brass');
      }
    }
  }

  if (!isLod1) {
    // Four tiny corner rivets on the coin-slot brass plate
    for (const [rx, rz] of [[20, 19], [33, 19], [20, 24], [33, 24]]) {
      const ly = Math.round(58 - ((rz - 7) / 29) * 7.0) + 1;
      g.set(rx, ly, rz, pal.brassDark(rx, ly, rz), 'brass');
    }
  }
}

function stampFrontClaspAndPadlock(g, pal, isLod1) {
  // Hinged brass hasp descending from front lid lip (z = 35..36, y = 46..52)
  g.box(25, 47, 35, 28, 52, 36, pal.brassMid, 'brass');
  g.box(26, 48, 36, 27, 51, 36, pal.brassBright, 'brass');

  // Brass staple loop
  g.box(26, 46, 35, 27, 47, 37, pal.brassDark, 'brass');

  // Small brass padlock hanging from the staple (x = 24..29, y = 40..45, z = 35..37)
  g.box(24, 40, 35, 29, 44, 37, pal.brassMid, 'brass');
  g.box(25, 41, 37, 28, 43, 37, pal.brassBright, 'brass');
  // Shackle arch
  strand(g, [[25, 45, 36], [25, 46, 36], [28, 46, 36], [28, 45, 36]], pal.brassDark, 0, 'brass');
  if (!isLod1) {
    // Keyhole slot on padlock face
    g.set(26, 42, 37, pal.slotDark(26, 42, 37), 'iron');
    g.set(27, 41, 37, pal.slotDark(27, 41, 37), 'iron');
  }
}

function stampFrontSignPanel(g, pal, isLod1) {
  // Painted ivory-and-sky-blue front wooden sign panel (x = 12..41, y = 13..38, z = 34..35).
  // Backing z = 34 matches z = 35 so LOD1 2x2x2 downsampling (which picks even z) keeps the plaque intact.
  // Carved wooden frame border
  g.box(12, 13, 34, 41, 38, 35, pal.oakDark, 'timber');
  // Ivory painted inner field
  g.box(14, 15, 34, 39, 36, 35, pal.signIvory, 'plaster');

  // Sky-blue painted header & lower accent trim bands
  g.box(14, 33, 34, 39, 36, 35, pal.signBlue, 'plaster');
  g.box(14, 15, 34, 39, 17, 35, pal.signBlueLight, 'plaster');

  // Subtle decorative ivory header dots in LOD0
  if (!isLod1) {
    for (let x = 17; x <= 36; x += 3) {
      g.set(x, 34, 35, pal.signIvory(x, 34, 35), 'plaster');
    }
  }

  // Warm golden sun-and-sprout charity emblem centered at (26.5, 25.5)
  const ex = 26.5;
  const ey = 25.5;
  for (let y = 19; y <= 32; y += 1) {
    for (let x = 19; x <= 34; x += 1) {
      const dx = x - ex;
      const dy = y - ey;
      const d = Math.hypot(dx, dy);
      if (d <= 4.3) {
        const col = d <= 2.4 ? pal.emblemBright : pal.emblemGold;
        const hex = col(x, y, 35);
        g.set(x, y, 34, hex, 'glaze');
        g.set(x, y, 35, hex, 'glaze');
      } else if (!isLod1 && d > 4.8 && d <= 6.6) {
        // Radiant golden sunbeams (8 rays) in LOD0
        const a = Math.atan2(dy, dx);
        const ray = Math.abs(Math.sin(a * 4));
        if (ray < 0.22) {
          g.set(x, y, 35, pal.emblemGold(x, y, 35), 'glaze');
        }
      }
    }
  }

  // Tender emerald-green twin-leaf sprout rising from bottom of golden sun
  strand(g, [[26, 18, 36], [26, 22, 36], [27, 25, 36]], pal.sproutGreen, 0, 'silk');
  // Left & right sprout leaves
  strand(g, [[26, 23, 36], [24, 24, 36], [23, 25, 36]], pal.sproutBright, 0, 'silk');
  strand(g, [[27, 23, 36], [29, 24, 36], [30, 25, 36]], pal.sproutBright, 0, 'silk');
  if (!isLod1) {
    g.set(24, 23, 36, pal.sproutGreen(24, 23, 36), 'silk');
    g.set(29, 23, 36, pal.sproutGreen(29, 23, 36), 'silk');
  }
}

function stampLeftHandleAndLinenRibbon(g, pal, isLod1) {
  // Forged brass carry handle on left side wall (x = 5..8, y = 29..33, z = 18..25)
  g.box(7, 30, 18, 8, 33, 20, pal.brassDark, 'brass');
  g.box(7, 30, 23, 8, 33, 25, pal.brassDark, 'brass');
  strand(
    g,
    [
      [7, 31, 19],
      [5, 31, 20],
      [5, 31, 23],
      [7, 31, 24],
    ],
    pal.brassMid,
    0.75,
    'brass'
  );

  // Folded linen ribbon tied in a knot around the side handle & draping downward
  g.ellipsoid(5.2, 31, 21.5, 1.3, 1.4, 1.6, pal.linenWhite, 'fabric');
  // Soft bow loops flanking the knot
  g.ellipsoid(5.0, 32.2, 19.6, 0.9, 1.1, 1.3, pal.ribbonBlue, 'silk');
  g.ellipsoid(5.0, 32.2, 23.4, 0.9, 1.1, 1.3, pal.ribbonBlue, 'silk');

  // Two folded draped linen ribbon tails hanging down the left wall
  strand(
    g,
    [
      [5, 30, 21],
      [5, 26, 20],
      [6, 22, 19],
      [6, 19, 19],
    ],
    pal.linenWhite,
    0.7,
    'fabric'
  );
  strand(
    g,
    [
      [5, 30, 22],
      [5, 25, 23],
      [6, 21, 24],
      [6, 17, 24],
    ],
    pal.linenShade,
    0.7,
    'fabric'
  );
  if (!isLod1) {
    // Subtle sky-blue ribbon hem trim at tail tips
    g.set(6, 19, 19, pal.ribbonBlue(6, 19, 19), 'silk');
    g.set(6, 17, 24, pal.ribbonBlue(6, 17, 24), 'silk');
  }
}

function stampRightLedgerClip(g, pal, isLod1) {
  // Tiny wooden ledger clipboard mounted on the right side wall (x = 46..48, y = 20..37, z = 16..27)
  g.box(46, 20, 16, 47, 36, 27, pal.oakDark, 'timber');
  // Cream parchment donation tally sheet pinned on the board
  g.box(47, 22, 18, 47, 34, 25, pal.parchment, 'fabric');

  // Tiny brass spring clip at top of ledger board (y = 34..37, z = 20..23)
  g.box(47, 34, 20, 48, 37, 23, pal.brassMid, 'brass');
  g.box(48, 35, 21, 48, 36, 22, pal.brassBright, 'brass');

  // Small turned wooden pencil resting in a side loop via lathe
  lathe(g, 48, 17, [[22, 0.6], [31, 0.6], [33, 0.3]], pal.oakWarm, 'timber');

  // LOD0 only: faint horizontal ink tally lines on the parchment ledger sheet
  if (!isLod1) {
    for (const ly of [32, 29, 26, 24]) {
      for (let z = 19; z <= 24; z += 1) {
        if (z !== 22) {
          g.set(47, ly, z, pal.inkLine(47, ly, z), 'fabric');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(54, 62, 44, VS);

  const pal = {
    oakDark: paint('timber', 0x6b4726),
    oakHoney: paint('timber', 0xa8743c),
    oakWarm: paint('timber', 0xc48e4d),
    brassDark: paint('metal', 0x7d5d22),
    brassMid: paint('metal', 0xc4953b),
    brassBright: paint('metal', 0xe8c366),
    slotDark: paint('metal', 0x1e1915),
    signIvory: paint('plaster', 0xf4ecd8),
    signBlue: paint('plaster', 0x4f93c4),
    signBlueLight: paint('plaster', 0x7cb8e0),
    emblemGold: paint('glaze', 0xe8ab2a),
    emblemBright: paint('glaze', 0xf7cf52),
    sproutGreen: paint('silk', 0x3a8c3c),
    sproutBright: paint('silk', 0x62b853),
    linenWhite: paint('silk', 0xede6d5),
    linenShade: paint('silk', 0xd4cab4),
    ribbonBlue: paint('silk', 0x5c9ac7),
    parchment: paint('silk', 0xf2e6c9),
    inkLine: paint('silk', 0x45392e),
  };

  // 1. Grounded stepped oak plinth base & warm honey-oak coffer body
  stampPlinthAndCofferBody(g, pal, isLod1);

  // 2. Gently sloped oak lid, rear brass hinges & brass-bound coin-drop slot
  stampSlopedLidAndCoinSlot(g, pal, isLod1);

  // 3. Front brass clasp & small brass padlock
  stampFrontClaspAndPadlock(g, pal, isLod1);

  // 4. Painted ivory-and-sky-blue front sign panel with golden sun-and-sprout emblem
  stampFrontSignPanel(g, pal, isLod1);

  // 5. Left side handle with folded linen ribbon tied around it
  stampLeftHandleAndLinenRibbon(g, pal, isLod1);

  // 6. Right side tiny wooden ledger clip with parchment tally sheet
  stampRightLedgerClip(g, pal, isLod1);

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
