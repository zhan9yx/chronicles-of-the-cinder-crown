/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_hidden_latch_bookcase_door.js
 * Phase 6B standalone hard-voxel prop module for `pack_c11_deepwell_traps_puzzles_and_camps`:
 * `c11_trp_hidden_latch_bookcase_door` (暗扣书架秘门 / Hidden Latch Bookcase Secret Door, Deepwell Floors 6-72).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : cutaway dungeon bluestone doorway jambs, granite lintel cornice & warm keystone
 * - `tile`         : grounded bluestone threshold apron slab
 * - `timber`       : iron-bound dark oak bookcase body, walnut pivot stiles & aged oak shelves
 * - `iron`         : wrought-iron sconce bracket, bookcase corner hinge straps & cam-bolt linkage
 * - `brass`        : curved floor pivot track, embossed false-spine latch plate & gilt tome bands
 * - `fabric`       : varied leather-bound codices (crimson, emerald, indigo, ochre) & vellum pages
 * - `crystal`      : warm amber wall-sconce lantern flame (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_hidden_latch_bookcase_door';

const VS = 0.014; // 0.014m per voxel (~1.76m x 2.10m x 1.04m)
const GRID_W = 126;
const GRID_H = 150;
const GRID_D = 74;
const CX = 63;
const CZ = 37;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '暗扣书架秘门',
  nameEn: 'Hidden Latch Bookcase Secret Door',
  category: 'prop',
  subCategory: 'deepwell_secret_door',
  polityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'tile',
    'timber',
    'iron',
    'brass',
    'fabric',
    'plaster',
    'emissive_rune',
  ]),
  puzzleMeta: Object.freeze({
    mechanismGroup: 'optical_runic_puzzle',
    deepwellFloorBand: Object.freeze([6, 72]),
    triggerAction: 'tilt_third_shelf_false_spine',
    revealTarget: 'hidden_stone_passage',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_bookcase_false_spine',
    role: 'control',
    label: '扳动第三格假书背脊青铜暗扣',
    approachLocal: Object.freeze({ position: toLocal(66, 8, 62) }),
    contactLocal: Object.freeze({ position: toLocal(66, 79, 48) }),
    exitLocal: Object.freeze({ position: toLocal(66, 8, 68) }),
  }),
  Object.freeze({
    id: 'sock_bookcase_floor_track_clue',
    role: 'clue',
    label: '查看门槛地面扇形青铜转轨磨痕',
    approachLocal: Object.freeze({ position: toLocal(82, 8, 62) }),
    contactLocal: Object.freeze({ position: toLocal(80, 9, 48) }),
    exitLocal: Object.freeze({ position: toLocal(84, 8, 68) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_hidden_latch_bookcase_door',
  mechanismGroup: 'optical_runic_puzzle',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'secret_bookcase_door',
  familyId: 'deepwell_traps_and_puzzles',
  variantId: 'p6b_hidden_latch_bookcase_door',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bookcase_latch_control',
      kind: 'control',
      socket: 'sock_bookcase_false_spine',
      at: toVec3(66, 79, 48),
    }),
    Object.freeze({
      id: 'port_bookcase_track_clue',
      kind: 'clue',
      socket: 'sock_bookcase_floor_track_clue',
      at: toVec3(80, 9, 48),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'ashlar') {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        if (!inBounds(g, x, y, z)) continue;
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    bluestoneTile: paint('tile', 0x4b5563),
    bluestoneAshlar: paint('ashlar', 0x566270),
    graniteAshlar: paint('ashlar', 0x6b7178),
    limestoneWarm: paint('ashlar', 0x9c927d),
    darkOak: paint('timber', 0x47301e),
    walnutBeam: paint('timber', 0x382416),
    agedOak: paint('timber', 0x69482d),
    darkIron: paint('metal', 0x2c313a),
    wroughtIron: paint('metal', 0x3b424d),
    agedBronze: paint('metal', 0x8a6b35),
    brightBrass: paint('metal', 0xd6ab4f),
    tomeCrimson: paint('silk', 0x8c2929),
    tomeEmerald: paint('silk', 0x2a6144),
    tomeIndigo: paint('silk', 0x2b3e73),
    tomeOchre: paint('silk', 0x9e712a),
    leatherHide: paint('silk', 0x694227),
    vellumPage: paint('plaster', 0xd9cfb4),
    lampGlow: paint('plaster', 0xffc65c),
  };

  // 1. Grounded dungeon stone threshold apron with curved brass pivot sweep groove (y = 0..8)
  fillBox(g, 6, 0, 8, 120, 7, 66, pal.bluestoneTile, 'tile');
  for (let i = 0; i <= 26; i += 1) {
    const a = (i * Math.PI * 0.42) / 26;
    const tx = 24 + Math.round(Math.cos(a) * 68);
    const tz = 30 + Math.round(Math.sin(a) * 32);
    fillBox(g, tx - 1, 7, tz - 1, tx + 1, 8, tz + 1, pal.agedBronze, 'brass');
  }

  // 2. Cutaway dungeon ashlar doorway jambs, lintel architrave & keystone (y = 8..147)
  fillBox(g, 8, 8, 14, 24, 142, 38, pal.bluestoneAshlar, 'ashlar');
  fillBox(g, 102, 8, 14, 118, 142, 38, pal.bluestoneAshlar, 'ashlar');
  // Base plinth blocks & carved jamb quoins
  fillBox(g, 6, 8, 12, 25, 16, 40, pal.graniteAshlar, 'ashlar');
  fillBox(g, 101, 8, 12, 120, 16, 40, pal.graniteAshlar, 'ashlar');
  if (!isLod1) {
    for (let qy = 24; qy <= 122; qy += 16) {
      fillBox(g, 7, qy, 37, 13, qy + 7, 39, pal.graniteAshlar, 'ashlar');
      fillBox(g, 113, qy, 37, 119, qy + 7, 39, pal.graniteAshlar, 'ashlar');
    }
  }
  fillBox(g, 6, 132, 12, 120, 146, 40, pal.graniteAshlar, 'ashlar');
  fillBox(g, 56, 130, 11, 70, 147, 41, pal.limestoneWarm, 'ashlar');

  // 3. Wall-mounted warm torch sconce lantern on west stone jamb (x = 13..19, y = 86..108)
  fillBox(g, 13, 86, 38, 19, 94, 44, pal.wroughtIron, 'iron');
  fillBox(g, 14, 94, 42, 18, 96, 46, pal.agedBronze, 'brass');
  fillBox(g, 15, 97, 43, 17, 104, 45, pal.lampGlow, 'emissive_rune');
  fillBox(g, 14, 105, 42, 18, 107, 46, pal.wroughtIron, 'iron');
  fillBox(g, 15, 108, 43, 17, 109, 45, pal.agedBronze, 'brass');

  // 4. Iron-bound dark oak secret bookcase (pivoted slightly ajar forward on east side)
  fillBox(g, 24, 8, 20, 98, 131, 24, pal.darkOak, 'timber'); // solid oak back panel
  fillBox(g, 24, 8, 20, 29, 131, 42, pal.walnutBeam, 'timber'); // west pivot stile
  fillBox(g, 93, 8, 22, 98, 131, 44, pal.walnutBeam, 'timber'); // east latch stile
  fillBox(g, 24, 8, 20, 98, 13, 43, pal.darkOak, 'timber'); // bottom plinth shelf
  fillBox(g, 24, 125, 20, 98, 131, 44, pal.darkOak, 'timber'); // top crown rail
  // Carved crown molding cornice strip
  fillBox(g, 23, 128, 43, 99, 131, 46, pal.walnutBeam, 'timber');

  // Four horizontal oak shelves + riveted iron hinge/corner straps
  const shelfYs = [13, 39, 67, 95];
  for (const sy of [37, 65, 93]) {
    fillBox(g, 28, sy, 23, 94, sy + 2, 43, pal.agedOak, 'timber');
  }
  for (const iy of [14, 123]) {
    fillBox(g, 24, iy, 41, 36, iy + 4, 44, pal.darkIron, 'iron');
    fillBox(g, 86, iy, 42, 98, iy + 4, 45, pal.darkIron, 'iron');
  }
  // West pivot iron pintle pin anchored into threshold & lintel
  fillBox(g, 25, 6, 28, 28, 10, 31, pal.agedBronze, 'brass');
  fillBox(g, 25, 130, 28, 28, 134, 31, pal.agedBronze, 'brass');

  // 5. Varied leather-bound codices & scrolls across all 4 shelves
  const bookPalettes = [
    pal.tomeCrimson,
    pal.tomeEmerald,
    pal.tomeIndigo,
    pal.tomeOchre,
    pal.leatherHide,
  ];
  for (const [sIdx, baseY] of shelfYs.entries()) {
    let x = 31;
    let bIdx = 0;
    while (x <= 87) {
      // Reserve x = 60..73 on 3rd shelf (sIdx === 2) for the tilted false-spine trigger tome
      if (sIdx === 2 && x >= 60 && x <= 73) {
        x = 74;
        continue;
      }
      const bw = 4 + ((bIdx + sIdx) % 3);
      const bh = 18 + ((bIdx * 3 + sIdx * 2) % 6);
      const zFront = 39 + ((bIdx + sIdx) % 3);
      const cover = bookPalettes[(bIdx + sIdx * 2) % bookPalettes.length];
      fillBox(g, x, baseY + 1, 24, x + bw, baseY + bh, zFront, cover, 'fabric');
      fillBox(g, x + 1, baseY + 2, 25, x + bw - 1, baseY + bh + 1, zFront - 1, pal.vellumPage, 'plaster');
      // Gilded brass spine bands
      if (!isLod1) {
        fillBox(g, x, baseY + 5, zFront, x + bw, baseY + 6, zFront, pal.brightBrass, 'brass');
        fillBox(g, x, baseY + bh - 4, zFront, x + bw, baseY + bh - 3, zFront, pal.brightBrass, 'brass');
      }
      x += bw + 1;
      bIdx += 1;
    }
  }

  // 6. 3rd-Shelf Tilted False-Spine Trigger Tome & Exposed Bronze Cam-Lever Bolt Linkage
  for (let h = 0; h <= 21; h += 1) {
    const tiltZ = Math.round(h * 0.42);
    fillBox(g, 63, 68 + h, 28 + tiltZ, 69, 68 + h, 41 + tiltZ, pal.tomeCrimson, 'fabric');
    fillBox(g, 64, 68 + h, 29 + tiltZ, 68, 68 + h, 40 + tiltZ, pal.vellumPage, 'plaster');
  }
  // Embossed brass false-spine latch plate & subtle indicator stud
  fillBox(g, 63, 74, 44, 69, 84, 49, pal.brightBrass, 'brass');
  fillBox(g, 65, 78, 49, 67, 80, 50, pal.lampGlow, 'emissive_rune');
  // Exposed bronze cam-lever & horizontal iron locking bolt extending into east jamb
  strand(g, [[69, 76, 36], [84, 76, 36], [96, 76, 38]], pal.agedBronze, 1.6, 'brass');
  fillBox(g, 93, 72, 34, 102, 80, 41, pal.darkIron, 'iron');
  fillBox(g, 97, 74, 36, 104, 78, 39, pal.brightBrass, 'brass');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.78,
      metalness: 0.24,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;
