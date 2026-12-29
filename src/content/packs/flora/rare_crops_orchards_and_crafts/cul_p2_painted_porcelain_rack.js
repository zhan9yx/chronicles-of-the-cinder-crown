/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/cul_p2_painted_porcelain_rack.js
 * Pack: pack_c9_rare_crops_orchards_and_crafts
 * Painted porcelain curio display rack: rosewood and jujube-wood boguge staggered curio
 * shelf with brass foot caps grounded flat at gy = 0, carved lower cabinet doors with
 * brass ring pulls, open side lattice rails, and empty asymmetrical display niches
 * ready for atomic mounting (strictly zero baked vases, plates, ewers, or tea bowls).
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c9_har_painted_porcelain_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '彩绘瓷器展架',
  category: 'furnishing',
  subCategory: 'porcelain_display_rack',
  voxelSizeMeters: 0.015,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'porcelain_display_rack',
  storageProfile: Object.freeze({ kind: 'display_rack', slots: 6 }),
  articulationMetadata: Object.freeze({
    cabinetStyle: 'open_boguge_curio_shelf',
    cabinetDoors: 'closed_carved_base_panels',
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_porcelain_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.90, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    {
      id: 'porcelain_rack_storage',
      kind: 'storage',
      socket: 'sock_porcelain_rack_front',
      at: [0, 0.56, 0],
      slots: 6,
      accepts: ['porcelain', 'vessel', 'bowl', 'plate', 'tea_tray', 'bottle', 'small_prop'],
    },
    displayPort(
      'porcelain_mid_niche',
      'sock_porcelain_rack_front',
      [0.345, 0.795, 0],
      [0.24, 0.24, 0.22],
      ['porcelain', 'vessel', 'bowl', 'plate', 'small_prop'],
      'surface'
    ),
    displayPort(
      'porcelain_upper_niche',
      'sock_porcelain_rack_front',
      [0.045, 1.125, 0],
      [0.22, 0.24, 0.22],
      ['porcelain', 'vessel', 'bottle', 'small_prop'],
      'surface'
    )
  )
);

const VS = 0.015;
const GRID_W = 78;
const GRID_H = 104;
const GRID_D = 32;
const CX = 39;
const CZ = 16;

/**
 * Builds the rosewood/jujube-wood boguge curio rack frame with grounded brass
 * foot caps (gy = 0, bufMinY = 0), lower double-door cabinet, staggered display
 * niches, carved corner frets, and upturned eaves crest.
 */
function buildBogugeWoodFrame(g, pal, isLod1) {
  const legXs = [CX - 34, CX + 31];
  const legZs = [CZ - 12, CZ + 9];

  // 1. Four sturdy legs grounded flat at gy = 0 with gleaming brass foot caps (gy = 0..4)
  for (const lx of legXs) {
    for (const lz of legZs) {
      g.box(lx, 0, lz, lx + 3, 4, lz + 3, pal.brassMid, 'brass');
      g.box(lx, 4, lz, lx + 3, 4, lz + 3, pal.brassBright, 'brass');
      g.box(lx, 5, lz, lx + 3, 97, lz + 3, pal.rosewoodDark, 'timber');
    }
  }

  // Lower stretchers and carved front apron connecting the legs (gy = 5..8)
  g.box(CX - 34, 6, CZ - 12, CX + 34, 8, CZ + 12, pal.rosewoodDark, 'timber');
  g.box(CX - 30, 5, CZ + 10, CX + 30, 6, CZ + 12, pal.rosewoodMid, 'timber');

  // 2. Lower rosewood base cabinet with recessed double doors (gy = 9..26)
  g.box(CX - 33, 9, CZ - 11, CX + 33, 25, CZ + 11, pal.rosewoodMid, 'timber');
  // Subtle recessed door panel frames on the front face
  g.box(CX - 28, 12, CZ + 11, CX - 3, 22, CZ + 11, pal.rosewoodLight, 'timber');
  g.box(CX + 3, 12, CZ + 11, CX + 28, 22, CZ + 11, pal.rosewoodLight, 'timber');
  g.box(CX - 1, 10, CZ + 11, CX + 1, 24, CZ + 12, pal.rosewoodDark, 'timber');
  // Brass circular cabinet escutcheon plates and twin ring pulls
  g.box(CX - 5, 16, CZ + 12, CX - 2, 19, CZ + 12, pal.brassBright, 'brass');
  g.box(CX + 2, 16, CZ + 12, CX + 5, 19, CZ + 12, pal.brassBright, 'brass');
  // Cabinet top deck (gy = 26..27)
  g.box(CX - 35, 26, CZ - 12, CX + 35, 27, CZ + 12, pal.rosewoodLight, 'timber');

  // 3. Staggered asymmetrical boguge shelf dividers and horizontal decks (gy = 28..96)
  // Left-center main vertical mullion (x = CX - 8..-6, gy = 28..96)
  g.box(CX - 8, 28, CZ - 10, CX - 6, 96, CZ + 10, pal.rosewoodDark, 'timber');
  // Right-lower vertical mullion (x = CX + 14..16, gy = 28..52)
  g.box(CX + 14, 28, CZ - 10, CX + 16, 52, CZ + 10, pal.rosewoodDark, 'timber');
  // Upper-right vertical accent post (x = CX + 12..14, gy = 74..96)
  g.box(CX + 12, 74, CZ - 10, CX + 14, 96, CZ + 10, pal.rosewoodDark, 'timber');

  // Staggered horizontal shelves:
  // Mid-right deck at gy = 51..52 (x = CX - 6..CX + 34)
  g.box(CX - 6, 51, CZ - 11, CX + 34, 52, CZ + 11, pal.rosewoodLight, 'timber');
  // Mid-left high deck at gy = 64..65 (x = CX - 34..CX - 6)
  g.box(CX - 34, 64, CZ - 11, CX - 6, 65, CZ + 11, pal.rosewoodLight, 'timber');
  // Upper-right deck at gy = 73..74 (x = CX - 6..CX + 34)
  g.box(CX - 6, 73, CZ - 11, CX + 34, 74, CZ + 11, pal.rosewoodLight, 'timber');

  // Open decorative side lattice rails on left and right ends
  for (const sx of [CX - 33, CX + 32]) {
    for (const ry of [42, 60, 82]) {
      g.box(sx, ry, CZ - 10, sx + 1, ry + 1, CZ + 10, pal.rosewoodMid, 'timber');
    }
  }

  // Carved key-fret corner brackets tucked inside shelf corners (LOD0 detail)
  if (!isLod1) {
    const corners = [
      [CX - 30, 62, 1],
      [CX - 10, 62, -1],
      [CX - 4, 49, 1],
      [CX + 12, 49, -1],
      [CX - 4, 71, 1],
      [CX + 29, 71, -1],
      [CX - 30, 94, 1],
      [CX + 29, 94, -1],
    ];
    for (const [cx0, cy0, dir] of corners) {
      g.box(cx0, cy0, CZ + 9, cx0 + dir * 3, cy0 + 1, CZ + 10, pal.rosewoodLight, 'timber');
      g.box(cx0, cy0 - 2, CZ + 9, cx0, cy0, CZ + 10, pal.rosewoodLight, 'timber');
    }
  }

  // 4. Top carved cornice beam with upturned scroll eaves (gy = 96..101)
  g.box(CX - 36, 96, CZ - 12, CX + 36, 98, CZ + 12, pal.rosewoodDark, 'timber');
  g.box(CX - 37, 98, CZ - 11, CX + 37, 99, CZ + 11, pal.rosewoodMid, 'timber');
  // Upturned cloud-scroll eaves tips at both ends (gy = 99..101)
  for (const side of [-1, 1]) {
    const ex = CX + side * 36;
    g.box(ex - 1, 99, CZ - 10, ex + 1, 101, CZ + 10, pal.rosewoodLight, 'timber');
    g.box(ex - 1, 101, CZ - 9, ex + 1, 101, CZ + 9, pal.brassMid, 'brass');
  }
  // Small brass corner brackets on the top beam front face
  g.box(CX - 35, 96, CZ + 11, CX - 31, 98, CZ + 12, pal.brassBright, 'brass');
  g.box(CX + 31, 96, CZ + 11, CX + 35, 98, CZ + 12, pal.brassBright, 'brass');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    rosewoodDark: paint('timber', 0x451d17),
    rosewoodMid: paint('timber', 0x632b20),
    rosewoodLight: paint('timber', 0x823c2c),

    brassMid: paint('metal', 0xc49438),
    brassBright: paint('metal', 0xedd276),
  };

  // Grounded rosewood boguge frame, brass foot caps, base cabinet & cornice (niches cleanly open)
  buildBogugeWoodFrame(g, pal, isLod1);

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
