/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/cul_p2_realm_chronicle_rack.js
 * Pack: pack_c8_guild_commissions_and_chronicles
 * Realm chronicle rack: deep walnut and brass-bound multi-tier chronicle archive display
 * rack grounded on a wide stepped plinth at gy = 0; empty lower archive shelves with a
 * central divider, empty mid-tier slanted exhibition lectern with brass book-stop lip,
 * and a carved walnut cornice frieze with an embossed brass title plaque.
 * Strictly zero baked books, scrolls, or ledgers so atomic slots remain cleanly open.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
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
    pageState: 'empty_lectern_surface',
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
  g.box(CX - 34, 0, CZ - 16, CX + 34, 3, CZ + 16, pal.walnutDark, 'timber');
  g.box(CX - 33, 4, CZ - 15, CX + 33, 6, CZ + 15, pal.walnutMid, 'timber');
  g.box(CX - 31, 7, CZ - 14, CX + 31, 8, CZ + 13, pal.walnutLight, 'timber');

  // Brass corner bumpers at the 4 grounded plinth corners (gy = 0..4)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx0 = sx < 0 ? CX - 34 : CX + 31;
      const bx1 = sx < 0 ? CX - 31 : CX + 34;
      const bz0 = sz < 0 ? CZ - 16 : CZ + 13;
      const bz1 = sz < 0 ? CZ - 13 : CZ + 16;
      g.box(bx0, 0, bz0, bx1, 4, bz1, pal.brassMid, 'brass');
    }
  }

  // 2. Vertical walnut side walls and back panel (gy = 7..90)
  g.box(CX - 32, 7, CZ - 14, CX - 30, 90, CZ + 12, pal.walnutMid, 'timber');
  g.box(CX + 30, 7, CZ - 14, CX + 32, 90, CZ + 12, pal.walnutMid, 'timber');
  g.box(CX - 30, 7, CZ - 14, CX + 30, 90, CZ - 13, pal.walnutDark, 'timber');

  // Fluted front vertical pilasters framing the archive bays
  for (const sx of [-1, 1]) {
    const px0 = sx < 0 ? CX - 33 : CX + 29;
    const px1 = sx < 0 ? CX - 29 : CX + 33;
    g.box(px0, 7, CZ + 11, px1, 90, CZ + 14, pal.walnutDark, 'timber');
    // Brass corner bands wrapping the pilasters at shelf transitions
    for (const by of [31, 56, 86]) {
      g.box(px0, by, CZ + 11, px1, by + 2, CZ + 14, pal.brassBright, 'brass');
    }
    // Decorative vertical brass rivets along pilasters (LOD0 only)
    if (!isLod1) {
      const rx = sx < 0 ? CX - 31 : CX + 31;
      for (let y = 14; y <= 82; y += 8) {
        g.set(rx, y, CZ + 14, pal.brassBright(rx, y, CZ + 14), 'brass');
      }
    }
  }

  // 3. Empty lower shelf (gy = 8) and mid-lower shelf (gy = 31..33) with central divider
  g.box(CX - 29, 31, CZ - 12, CX + 29, 33, CZ + 12, pal.walnutLight, 'timber');
  // Thin brass front edge trim on lower and mid-lower shelves for crisp visual finish
  g.box(CX - 29, 8, CZ + 12, CX + 29, 8, CZ + 13, pal.brassMid, 'brass');
  g.box(CX - 29, 32, CZ + 12, CX + 29, 33, CZ + 12, pal.brassMid, 'brass');
  // Central vertical divider on mid-lower tier separating archive cubbies
  g.box(CX - 1, 34, CZ - 12, CX + 1, 55, CZ + 10, pal.walnutDark, 'timber');

  // 4. Mid-tier slanted exhibition lectern desk (gy = 56..66, z = CZ - 12..CZ + 16)
  for (let dz = -12; dz <= 15; dz += 1) {
    const t = (dz + 12) / 27;
    const surfY = Math.round(66 - t * 8);
    const z = CZ + dz;
    g.box(CX - 29, surfY - 2, z, CX + 29, surfY, z, (x, y, cz) =>
      y === surfY ? pal.walnutLight(x, y, cz) : pal.walnutMid(x, y, cz),
      'timber'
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
      1.0,
      'timber'
    );
  }
  // Brass book-stop lip bar along the front edge of the slanted lectern (gy = 58..60)
  g.box(CX - 29, 58, CZ + 15, CX + 29, 60, CZ + 16, pal.brassMid, 'brass');
  g.box(CX - 29, 60, CZ + 16, CX + 29, 60, CZ + 16, pal.brassBright, 'brass');

  // 5. Carved top frieze cornice & arched pediment crown (gy = 87..102)
  // Upper frieze beam housing the brass plaque
  g.box(CX - 34, 88, CZ - 15, CX + 34, 95, CZ + 14, pal.walnutDark, 'timber');
  // Carved corbel brackets under the cornice
  for (const cxOff of [-28, -14, 14, 28]) {
    g.box(CX + cxOff - 1, 85, CZ + 12, CX + cxOff + 1, 88, CZ + 14, pal.walnutLight, 'timber');
  }
  // Stepped overhanging cornice molding (gy = 96..98)
  g.box(CX - 36, 96, CZ - 16, CX + 36, 97, CZ + 16, pal.walnutMid, 'timber');
  g.box(CX - 35, 98, CZ - 15, CX + 35, 98, CZ + 15, pal.walnutLight, 'timber');

  // Subtle central arched pediment crest (gy = 99..102)
  for (let dx = -16; dx <= 16; dx += 1) {
    const archH = Math.round(3.6 * Math.cos((dx / 16) * (Math.PI * 0.5)));
    if (archH <= 0) continue;
    g.box(CX + dx, 99, CZ - 4, CX + dx, 98 + archH, CZ + 13, pal.walnutDark, 'timber');
    g.set(CX + dx, 99 + archH, CZ + 13, pal.brassMid(CX + dx, 99 + archH, CZ + 13), 'brass');
  }

  // Brass corner trims on the top cornice corners
  for (const sx of [-1, 1]) {
    const cx0 = sx < 0 ? CX - 36 : CX + 33;
    const cx1 = sx < 0 ? CX - 33 : CX + 36;
    g.box(cx0, 95, CZ + 13, cx1, 98, CZ + 16, pal.brassBright, 'brass');
  }

  // 6. Central embossed brass chronicle title plaque on the top frieze (gy = 90..94)
  g.box(CX - 14, 90, CZ + 14, CX + 14, 94, CZ + 15, pal.brassMid, 'brass');
  g.box(CX - 13, 91, CZ + 15, CX + 13, 93, CZ + 15, pal.brassBright, 'brass');
  // Recessed dark bronze engraved script lines on the brass plaque (LOD0 only)
  if (!isLod1) {
    for (let x = CX - 10; x <= CX + 10; x += 2) {
      g.set(x, 92, CZ + 15, pal.bronzeInk(x, 92, CZ + 15), 'brass');
    }
    for (const rx of [CX - 13, CX + 13]) {
      g.set(rx, 90, CZ + 15, pal.brassBright(rx, 90, CZ + 15), 'brass');
      g.set(rx, 94, CZ + 15, pal.brassBright(rx, 94, CZ + 15), 'brass');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDark: paint('timber', 0x3b2316),
    walnutMid: paint('timber', 0x54331f),
    walnutLight: paint('timber', 0x70452b),

    brassMid: paint('metal', 0xc49438),
    brassBright: paint('metal', 0xebd072),
    bronzeInk: paint('metal', 0x5c4218),
  };

  // Deep walnut multi-tier rack frame, plinth, slanted lectern & brass plaque (shelves cleanly open)
  buildWalnutRackFrame(g, pal, isLod1);

  const handle = finish(id, g, effectiveCtx, {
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
