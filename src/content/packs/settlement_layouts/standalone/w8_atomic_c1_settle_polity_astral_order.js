/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_astral_order.js
 * Wave S2W8D-AN04 standalone atomic polity monument:
 * `c1_settle_polity_astral_order` (星陨观星修会).
 *
 * Stepped octagonal observatory marble plinth crowned with a brass tripod cradle,
 * tilted three-ring armillary sphere with glowing star core, and angled front
 * star-chart stone tablet lectern.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c1_settle_polity_astral_order';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['ashlar', 'stone', 'brass', 'emissive_rune', 'glass']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 64;
const DIM_Y = 96;
const DIM_Z = 64;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'astral_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.42 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.16, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.52 }) }),
  }),
  Object.freeze({
    id: 'star_chart_text_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.42 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'astral_clue',
      kind: 'clue',
      socket: 'astral_clue_socket',
      at: Object.freeze([0, 1.16, 0]),
    }),
    Object.freeze({
      id: 'star_chart_text',
      kind: 'text',
      socket: 'star_chart_text_socket',
      at: Object.freeze([0, 0.56, 0.42]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '星陨观星修会',
  nameEn: 'Astral Order Observatory Monument',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'astral_order', 'clue', 'text', 'atomic']),
});

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function drawRing(g, cx, cy, cz, r, rx, ry, rz, color, mat) {
  const crx = Math.cos(rx);
  const srx = Math.sin(rx);
  const cry = Math.cos(ry);
  const sry = Math.sin(ry);
  const crz = Math.cos(rz);
  const srz = Math.sin(rz);
  for (let deg = 0; deg < 360; deg += 4) {
    const a = (deg * Math.PI) / 180;
    let x = Math.cos(a) * r;
    let y = Math.sin(a) * r;
    let z = 0;
    // Rotate X
    let ny = y * crx - z * srx;
    let nz = y * srx + z * crx;
    y = ny; z = nz;
    // Rotate Y
    let nx = x * cry + z * sry;
    nz = -x * sry + z * cry;
    x = nx; z = nz;
    // Rotate Z
    nx = x * crz - y * srz;
    ny = x * srz + y * crz;
    x = nx; y = ny;
    boxClamped(g, cx + x, cy + y, cz + z, cx + x + 1, cy + y + 1, cz + z + 1, color, mat);
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    marblePale: 0xe6e8eb,
    marbleMid: 0xcbd1d9,
    marbleDark: 0x8f98a6,
    slateDeep: 0x3f4a5c,
    brassDark: 0x9b7832,
    brassMid: 0xc99f44,
    brassBright: 0xebd078,
    starCore: 0xffefc0,
    starRune: 0x8ad8ff,
    glassLens: 0xc8e4f5,
  };

  const cx = 32;
  const cz = 30;

  // 1. Stepped octagonal marble observatory plinth grounded at y = 0 (y = 0..24)
  const tiers = [
    { y0: 0, y1: 5, r: 24, col: P.marbleDark },
    { y0: 6, y1: 11, r: 19, col: P.marbleMid },
    { y0: 12, y1: 21, r: 13, col: P.marblePale },
    { y0: 22, y1: 24, r: 15, col: P.brassMid },
  ];
  for (const tier of tiers) {
    for (let z = cz - tier.r; z <= cz + tier.r; z += 1) {
      for (let x = cx - tier.r; x <= cx + tier.r; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Octagonal chamfer test
        if (dx <= tier.r && dz <= tier.r && dx + dz <= tier.r * 1.42) {
          const isMatBrass = tier.y0 === 22;
          boxClamped(g, x, tier.y0, z, x, tier.y1, z, tier.col, isMatBrass ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Recessed celestial meridian rune strip on middle marble shaft
  for (let y = 13; y <= 20; y += 1) {
    boxClamped(g, cx - 1, y, cz + 12, cx + 1, y, cz + 13, P.starRune, 'emissive_rune');
    boxClamped(g, cx - 1, y, cz - 13, cx + 1, y, cz - 12, P.starRune, 'emissive_rune');
  }

  // 2. Sculpted three-legged brass tripod cradle rising from plinth (y = 25..38)
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
    for (let t = 0; t <= 16; t += 1) {
      const f = t / 16;
      const rad = 11 - f * 8;
      const tx = cx + Math.cos(a) * rad;
      const tz = cz + Math.sin(a) * rad;
      const ty = 25 + Math.round(f * 13);
      boxClamped(g, tx - 1, ty, tz - 1, tx + 1, ty + 1, tz + 1, f > 0.7 ? P.brassBright : P.brassDark, 'brass');
    }
  }
  boxClamped(g, cx - 3, 35, cz - 3, cx + 3, 39, cz + 3, P.brassMid, 'brass');
  // Central brass cradle stem & curved meridian fork rising solidly to grip the outer armillary rings
  boxClamped(g, cx - 2, 39, cz - 2, cx + 2, 44, cz + 2, P.brassBright, 'brass');
  for (let deg = -52; deg <= 52; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const fx = cx + Math.sin(rad) * 18.5;
    const fy = 59 - Math.cos(rad) * 18.5;
    boxClamped(g, fx - 1, fy - 1, cz - 1, fx + 1, fy + 1, cz + 1, P.brassDark, 'brass');
  }

  // 3. Large tilted three-ring brass armillary sphere (center y = 59, R = 19)
  const sy = 59;
  drawRing(g, cx, sy, cz, 19, Math.PI / 2, 0.3, 0, P.brassMid, 'brass');        // equatorial ring
  drawRing(g, cx, sy, cz, 18, 0.45, 0, 0.35, P.brassBright, 'brass');           // ecliptic meridian
  drawRing(g, cx, sy, cz, 14, -0.55, 0.85, 0, P.brassDark, 'brass');            // inner colure ring

  // Diagonal celestial axis pointer spear piercing the sphere, coupled to outer cradle & rings
  for (let s = -24; s <= 26; s += 1) {
    const px = cx + Math.round(s * 0.48);
    const py = sy + Math.round(s * 0.88);
    if (py >= 37 && py <= 91) {
      boxClamped(g, px, py, cz, px + 1, py + 1, cz + 1, Math.abs(s) > 20 ? P.brassBright : P.brassDark, 'brass');
    }
  }
  // Slender horizontal & vertical brass gimbal struts anchoring the star core solidly to the armillary rings
  boxClamped(g, cx - 19, sy, cz, cx + 19, sy + 1, cz + 1, P.brassDark, 'brass');
  boxClamped(g, cx, sy - 18, cz, cx + 1, sy + 18, cz + 1, P.brassDark, 'brass');
  // Glowing star core mounted in the gimbal heart of the armillary sphere (>= 4x4x4)
  boxClamped(g, cx - 3, sy - 3, cz - 3, cx + 3, sy + 3, cz + 3, P.starCore, 'emissive_rune');
  boxClamped(g, cx - 2, sy - 2, cz - 2, cx + 2, sy + 2, cz + 2, P.starRune, 'emissive_rune');

  // 4. Angled star-chart stone tablet lectern resting on front plinth apron (+Z)
  boxClamped(g, cx - 5, 6, cz + 14, cx + 5, 19, cz + 21, P.marbleDark, 'stone');
  for (let i = 0; i <= 8; i += 1) {
    const ty = 19 + i;
    const tz = cz + 22 - Math.round(i * 0.65);
    boxClamped(g, cx - 7, ty, tz - 1, cx + 7, ty, tz + 1, i === 0 || i === 8 ? P.brassMid : P.slateDeep, i === 0 || i === 8 ? 'brass' : 'stone');
    if (i > 1 && i < 7 && i % 2 === 0) {
      boxClamped(g, cx - 4, ty, tz + 1, cx + 4, ty, tz + 1, P.starRune, 'emissive_rune');
    }
  }

  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid();
  opts.inspectGrid?.(g, 'root');
  const meshed = g.meshWithBakedAO({ lodStep: lodLevel >= 1 ? 2 : 1 });
  const stats = {
    ...meshed.stats,
    vertexCount: meshed.stats?.vertexCount ?? 0,
    solidVoxels: meshed.stats?.solidVoxels ?? g.countSolid(),
    voxelSizeMeters: meshed.stats?.voxelSizeMeters ?? (BASE_VOXEL_SIZE * (lodLevel >= 1 ? 2 : 1)),
    drawCalls: meshed.stats?.drawCalls ?? Math.max(1, meshed.buffers?.length ?? 1),
    distinctColorCount: meshed.stats?.distinctColorCount ?? 0,
  };
  return {
    ...meshed,
    id: ITEM_ID,
    entryId: ITEM_ID,
    stats,
    atomicSpec,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
