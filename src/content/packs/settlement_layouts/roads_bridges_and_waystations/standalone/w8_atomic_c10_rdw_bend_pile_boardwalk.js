/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/standalone/w8_atomic_c10_rdw_bend_pile_boardwalk.js
 * Wave S2W8D-AN05 Standalone Mastercraft Prop:
 * `c10_rdw_bend_pile_boardwalk` - River-Bend Pile Boardwalk.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_rdw_bend_pile_boardwalk';

const VS = 0.02;
const DIM_X = 144; // 2.88m wide
const DIM_Y = 72;  // 1.44m tall (<= 256)
const DIM_Z = 108; // 2.16m deep

const DECK_Y = 26;

export const spec = Object.freeze({
  id: entryId,
  name: '河湾木栈道',
  nameEn: 'River-Bend Pile Boardwalk',
  lore: '沿河湾弧线架设的圆桩木栈道，交错铺设风化厚木板，两侧设防滑挡轮木槛与麻绳系船桩。',
  category: 'prop',
  domain: 'roads_bridges',
  functionalSlotType: 'boardwalk_segment',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'road_network', 'boardwalk', 'pilings', 'river_bend', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'boardwalk_post_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: 0.72 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0.96, z: 0.14 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.96, y: 0, z: 0.84 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'boardwalk_curb_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0, z: 0.64 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0.56, z: 0.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0, z: 0.78 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'boardwalk_mooring_clue',
      kind: 'clue',
      socket: 'boardwalk_post_inspect',
      at: Object.freeze([-0.96, 0.96, 0.1]),
    }),
    Object.freeze({
      id: 'boardwalk_edge_seat',
      kind: 'seat',
      socket: 'boardwalk_curb_seat',
      at: Object.freeze([0.12, 0.56, 0.2]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  pileDark: 0x453020,
  pileMid: 0x63452d,
  endgrainLight: 0x99734c,
  plankDark: 0x5c422c,
  plankMid: 0x7d5c3e,
  plankLight: 0x9b7958,
  curbTimber: 0x4c3623,
  ironBand: 0x32373e,
  ropeTan: 0xc4a774,
  stonePad: 0x666b70,
});

function drawLine(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
  }
}

function curveCenterZ(x) {
  const t = x / (DIM_X - 1);
  return Math.round(36 + Math.sin(t * Math.PI) * 34);
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'endgrain', 'iron', 'fabric', 'stone'],
  });

  // 1. Round timber pilings grounded at y = 0 with river-bed stone collars
  const postXs = [14, 42, 72, 102, 130];
  const outerPostTops = [];
  const innerPostTops = [];
  for (let i = 0; i < postXs.length; i += 1) {
    const px = postXs[i];
    const cz = curveCenterZ(px);
    for (const side of [-1, 1]) {
      const pz = cz + side * 22;
      const topY = side === 1 ? 58 : 48;
      // Stone collar footing at y = 0..3
      g.box(px - 6, 0, pz - 6, px + 6, 2, pz + 6, PALETTE.stonePad, 'stone');
      // Round piling shaft
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dz) <= 4.2) {
            g.box(px + dx, 0, pz + dz, px + dx, topY - 1, pz + dz,
              (dx + dz) % 2 === 0 ? PALETTE.pileDark : PALETTE.pileMid, 'timber');
            g.set(px + dx, topY, pz + dz, PALETTE.endgrainLight, 'endgrain');
          }
        }
      }
      // Iron band near top of piling
      g.box(px - 5, topY - 6, pz - 5, px + 5, topY - 4, pz + 5, PALETTE.ironBand, 'iron');
      if (side === 1) outerPostTops.push([px, topY - 5, pz]);
      else innerPostTops.push([px, topY - 5, pz]);
    }
    // Cross-beam sleeper spanning between inner & outer pilings
    g.box(px - 3, DECK_Y - 6, cz - 24, px + 3, DECK_Y - 2, cz + 24, PALETTE.pileDark, 'timber');
    if (hi && i < postXs.length - 1) {
      const nPx = postXs[i + 1];
      const nCz = curveCenterZ(nPx);
      drawLine(g, px, 6, cz - 20, nPx, DECK_Y - 4, nCz - 20, 1, PALETTE.pileDark, 'timber');
      drawLine(g, px, 6, cz + 20, nPx, DECK_Y - 4, nCz + 20, 1, PALETTE.pileDark, 'timber');
    }
  }

  // 2. Curved staggered weathered timber deck planks (x = 4..139)
  for (let x = 4; x <= DIM_X - 5; x += 1) {
    const cz = curveCenterZ(x);
    const isGap = hi && (x % 6 === 0);
    const plankTone = (Math.floor(x / 6) % 3 === 0) ? PALETTE.plankDark
      : (Math.floor(x / 6) % 3 === 1 ? PALETTE.plankMid : PALETTE.plankLight);
    if (!isGap) {
      const overhang = ((Math.floor(x / 6) % 2) === 0) ? 1 : 0;
      g.box(x, DECK_Y - 2, cz - 23 - overhang, x, DECK_Y, cz + 23 + overhang, plankTone, 'timber');
    } else {
      // Lower stringer beams visible through plank gaps
      g.box(x, DECK_Y - 4, cz - 18, x, DECK_Y - 2, cz - 14, PALETTE.pileDark, 'timber');
      g.box(x, DECK_Y - 4, cz + 14, x, DECK_Y - 2, cz + 18, PALETTE.pileDark, 'timber');
    }
    // Side wheel-guard curbs along both curved edges
    g.box(x, DECK_Y + 1, cz - 23, x, DECK_Y + 4, cz - 20, PALETTE.curbTimber, 'timber');
    g.box(x, DECK_Y + 1, cz + 20, x, DECK_Y + 4, cz + 23, PALETTE.curbTimber, 'timber');
  }

  // 3. Rope-strung railings connecting mooring posts with natural catenary sag
  for (const row of [outerPostTops, innerPostTops]) {
    for (let i = 0; i < row.length - 1; i += 1) {
      const a = row[i];
      const b = row[i + 1];
      const segs = 20;
      for (let s = 0; s < segs; s += 1) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const sag0 = Math.sin(t0 * Math.PI) * 7;
        const sag1 = Math.sin(t1 * Math.PI) * 7;
        drawLine(
          g,
          a[0] + (b[0] - a[0]) * t0,
          a[1] + (b[1] - a[1]) * t0 - sag0,
          a[2] + (b[2] - a[2]) * t0,
          a[0] + (b[0] - a[0]) * t1,
          a[1] + (b[1] - a[1]) * t1 - sag1,
          a[2] + (b[2] - a[2]) * t1,
          hi ? 1 : 0,
          PALETTE.ropeTan,
          'fabric',
        );
      }
    }
  }

  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGrid(lodLevel);
  safeCtx.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, { lodLevel });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
