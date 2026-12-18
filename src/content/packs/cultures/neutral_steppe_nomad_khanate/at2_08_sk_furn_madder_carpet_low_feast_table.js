/**
 * c3_sk_furn_madder_carpet_low_feast_table - 茜草纹毯矮脚宴席桌 (Steppe Madder Carpet and Walnut Low Feast Table)
 * AT2-08 Seat 7 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host steppe feast ensemble: zero baked roast lamb, kumis jugs, fruit platters, tea
 *   bowls, or daggers; all feast dishes and seated guests dock through atomicSpec ports
 * - Grounded madder-red geometric woven wool carpet (Y = 0.0m flush) with ochre-gold, cream-felt,
 *   and indigo fretwork borders plus woven cream fringe tassels along both ends
 * - Four surrounding embroidered saddle-leather low floor cushions on the North, South, West,
 *   and East sides for four seated guests
 * - Central dark-walnut low feast table with chased-brass corner guards, inlaid brass border
 *   trim, and brass-hinged folding legs (folding_table_legs) over a broad empty dining slab
 * - Full v1 atomicSpec validated by readAtomicSpec: four seat ports, central feast centerpiece
 *   display port, and twin side dining surface ports
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 140;
const H = 34;
const D = 104;

const CX = 70;
const CZ = 52;

const TABLE_TOP_Y = 26;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c3_sk_furn_madder_carpet_low_feast_table';

export const spec = Object.freeze({
  id: entryId,
  name: '茜草纹毯矮脚宴席桌',
  nameEn: 'Steppe Madder Carpet and Walnut Low Feast Table',
  category: 'furnishing',
  functionalSlotType: 'dining_table',
  lore: '草原游牧汗国待客专用的茜草红几何编织羊毛地毯与深胡桃木矮脚宴席桌组合，四面环摆刺绣皮革矮坐垫，桌面镶嵌雕花黄铜包角与铜嵌纹边，配可折叠黄铜铰链矮脚。',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: toWorldY(26),
  palette: Object.freeze({
    madderRed: 0x942e26,
    ochreGold: 0xc9923a,
    creamWool: 0xe9dfd0,
    indigoWeave: 0x294462,
    leatherSaddle: 0x7c4527,
    leatherEmbroid: 0xb55336,
    walnutDark: 0x3f2617,
    walnutRich: 0x623d26,
    brassGold: 0xdfb149,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(TABLE_TOP_Y),
  articulations: Object.freeze([
    Object.freeze({
      node: 'folding_table_legs',
      kind: 'hinge_fold',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(70), toWorldY(20), toWorldZ(52)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_seat_north',
      actionId: 'sit_steppe_feast_north',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.12 }),
      }),
      yawRad: 0,
    }),
    Object.freeze({
      id: 'sock_seat_south',
      actionId: 'sit_steppe_feast_south',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_seat_west',
      actionId: 'sit_steppe_feast_west',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.24, y: 0.0, z: 0.0 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.86, y: 0.0, z: 0.0 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.4, y: 0.0, z: 0.0 }),
      }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_seat_east',
      actionId: 'sit_steppe_feast_east',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.24, y: 0.0, z: 0.0 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.86, y: 0.0, z: 0.0 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.4, y: 0.0, z: 0.0 }),
      }),
      yawRad: -Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_feast_serve',
      actionId: 'serve_steppe_feast',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.72 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.22 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'cushion_seat_north',
      kind: 'seat',
      socket: 'sock_seat_north',
      at: [toWorldX(70), toWorldY(7), toWorldZ(16)],
    },
    {
      id: 'cushion_seat_south',
      kind: 'seat',
      socket: 'sock_seat_south',
      at: [toWorldX(70), toWorldY(7), toWorldZ(88)],
    },
    {
      id: 'cushion_seat_west',
      kind: 'seat',
      socket: 'sock_seat_west',
      at: [toWorldX(17), toWorldY(7), toWorldZ(52)],
    },
    {
      id: 'cushion_seat_east',
      kind: 'seat',
      socket: 'sock_seat_east',
      at: [toWorldX(123), toWorldY(7), toWorldZ(52)],
    },
    {
      id: 'feast_center_display',
      kind: 'display',
      socket: 'sock_feast_serve',
      at: [toWorldX(70), toWorldY(TABLE_TOP_Y), toWorldZ(52)],
      accepts: ['roast_platter', 'kumis_jug', 'fruit_bowl', 'brass_censer', 'feast_dish'],
      clearanceM: [0.56, 0.45, 0.42],
    },
    {
      id: 'feast_left_surface',
      kind: 'surface',
      socket: 'sock_seat_west',
      at: [toWorldX(47), toWorldY(TABLE_TOP_Y), toWorldZ(52)],
      accepts: ['tea_bowl', 'kumis_cup', 'feast_dish', 'fruit_bowl', 'dagger_sheath', 'bowl', 'wooden_bowl', 'kumis', 'cup', 'mug'],
      clearanceM: [0.34, 0.32, 0.52],
    },
    {
      id: 'feast_right_surface',
      kind: 'surface',
      socket: 'sock_seat_east',
      at: [toWorldX(93), toWorldY(TABLE_TOP_Y), toWorldZ(52)],
      accepts: ['tea_bowl', 'kumis_cup', 'feast_dish', 'fruit_bowl', 'dagger_sheath', 'bowl', 'wooden_bowl', 'kumis', 'cup', 'mug'],
      clearanceM: [0.34, 0.32, 0.52],
    },
  ],
};

function drawCushion(g, x0, z0, x1, z1, P, detailed) {
  // Grounded on top of carpet (y = 2..7)
  g.box(x0, 2, z0, x1, 5, z1, P.leatherSaddle, 'cloth');
  g.box(x0 + 1, 5, z0 + 1, x1 - 1, 6, z1 - 1, P.leatherEmbroid, 'cloth');
  if (detailed) {
    const mx = Math.floor((x0 + x1) / 2);
    const mz = Math.floor((z0 + z1) / 2);
    // Geometric embroidered steppe diamond motif & ochre piping
    g.box(x0 + 2, 6, z0 + 2, x1 - 2, 6, z0 + 2, P.ochreGold, 'cloth');
    g.box(x0 + 2, 6, z1 - 2, x1 - 2, 6, z1 - 2, P.ochreGold, 'cloth');
    g.box(mx - 3, 6, mz - 2, mx + 3, 7, mz + 2, P.indigoWeave, 'cloth');
    g.box(mx - 1, 7, mz - 1, mx + 1, 7, mz + 1, P.ochreGold, 'cloth');
    // Brass corner tassels
    for (const cx of [x0, x1]) {
      for (const cz of [z0, z1]) {
        g.set(cx, 3, cz, P.brassGold, 'metal');
      }
    }
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const detailed = lod === 0;

  const g = grid(W, H, D, VS);
  const P = spec.palette;

  // 1. Madder-red geometric woven wool carpet grounded flush at Y = 0..1 (x = 6..133, z = 6..97)
  g.box(6, 0, 6, 133, 1, 97, P.madderRed, 'cloth');
  // Outer ochre-gold weave border
  g.box(6, 1, 6, 133, 1, 9, P.ochreGold, 'cloth');
  g.box(6, 1, 94, 133, 1, 97, P.ochreGold, 'cloth');
  g.box(6, 1, 6, 9, 1, 97, P.ochreGold, 'cloth');
  g.box(130, 1, 6, 133, 1, 97, P.ochreGold, 'cloth');
  // Inner indigo-navy geometric frame
  g.box(12, 1, 12, 127, 1, 14, P.indigoWeave, 'cloth');
  g.box(12, 1, 89, 127, 1, 91, P.indigoWeave, 'cloth');
  g.box(12, 1, 12, 14, 1, 91, P.indigoWeave, 'cloth');
  g.box(125, 1, 12, 127, 1, 91, P.indigoWeave, 'cloth');
  if (detailed) {
    // Cream-wool stepped fretwork hairline & woven end fringe tassels (x = 2..5 and 134..137)
    g.box(10, 1, 10, 129, 1, 11, P.creamWool, 'cloth');
    g.box(10, 1, 92, 129, 1, 93, P.creamWool, 'cloth');
    g.box(10, 1, 10, 11, 1, 93, P.creamWool, 'cloth');
    g.box(128, 1, 10, 129, 1, 93, P.creamWool, 'cloth');
    for (let fz = 8; fz <= 95; fz += 4) {
      g.box(2, 0, fz, 5, 0, fz + 1, P.creamWool, 'cloth');
      g.box(134, 0, fz, 137, 0, fz + 1, P.creamWool, 'cloth');
    }
  }

  // 2. Four embroidered leather low floor cushions surrounding the table (y = 2..7)
  drawCushion(g, 52, 9, 88, 23, P, detailed); // North
  drawCushion(g, 52, 80, 88, 94, P, detailed); // South
  drawCushion(g, 10, 36, 25, 68, P, detailed); // West
  drawCushion(g, 114, 36, 129, 68, P, detailed); // East

  // 3. Central dark-walnut folding low feast table (x = 32..107, y = 2..25, z = 28..75)
  // Four carved folding walnut legs with brass feet & brass folding hinge knuckles
  for (const lx of [37, 98]) {
    for (const lz of [32, 67]) {
      g.box(lx, 2, lz, lx + 4, 4, lz + 4, P.brassGold, 'metal'); // brass foot shoe
      g.box(lx + 1, 5, lz + 1, lx + 3, 21, lz + 3, P.walnutDark, 'wood');
      if (detailed) {
        g.box(lx, 11, lz, lx + 4, 13, lz + 4, P.walnutRich, 'wood'); // carved collar
        g.box(lx, 18, lz, lx + 4, 20, lz + 4, P.brassGold, 'metal'); // folding hinge knuckle
      }
    }
    // Side lower folding leg stretcher bars
    g.box(lx + 1, 7, 36, lx + 3, 9, 67, P.walnutRich, 'wood');
  }
  // Longitudinal center stretcher bar
  g.box(41, 7, 50, 98, 9, 53, P.walnutDark, 'wood');

  // Under-table carved walnut apron frame (y = 18..21)
  g.box(36, 18, 31, 103, 21, 72, P.walnutDark, 'wood');
  g.clearBox(40, 18, 35, 99, 20, 68);
  if (detailed) {
    // Chased brass ornamental medallions along north and south aprons
    for (const ax of [48, 68, 88]) {
      g.box(ax, 19, 30, ax + 3, 20, 31, P.brassGold, 'metal');
      g.box(ax, 19, 72, ax + 3, 20, 73, P.brassGold, 'metal');
    }
  }

  // Wide empty dark-walnut feast tabletop (x = 32..107, y = 22..25, z = 28..75, top at 26 * VS = 0.416m)
  g.box(32, 22, 28, 107, 25, 75, P.walnutDark, 'wood');
  g.box(35, 25, 31, 104, 25, 72, P.walnutRich, 'wood');
  // Four chased-brass protective corner brackets on tabletop
  for (const [bx, bz] of [
    [32, 28],
    [103, 28],
    [32, 71],
    [103, 71],
  ]) {
    g.box(bx, 22, bz, bx + 4, 25, bz + 4, P.brassGold, 'metal');
  }
  if (detailed) {
    // Inlaid brass geometric border trim inset around the empty tabletop surface
    g.box(38, 25, 32, 101, 25, 32, P.brassGold, 'metal');
    g.box(38, 25, 71, 101, 25, 71, P.brassGold, 'metal');
    g.box(38, 25, 32, 38, 25, 71, P.brassGold, 'metal');
    g.box(101, 25, 32, 101, 25, 71, P.brassGold, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'folding_table_legs_hinge',
      targetNode: 'folding_table_legs',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(70), toWorldY(20), toWorldZ(52)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}
