/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_wilderness_trail_cairn_lantern.js
 * Organic stacked mossy trailhead stone cairn with soil base skirt and a
 * timber-and-iron sheltered niche housing a warm glowing candle lantern.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_wilderness_trail_cairn_lantern';
export const entryId = 'mc_lit_wilderness_trail_cairn_lantern';
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'cairn_candle',
    position: [0, 0.96, 0.06],
    color: '#ffb85c',
    intensity: 1.45,
    radius: 6.5,
  }),
]);
export const vfxAnchors = Object.freeze([]);

const TRAIL_PALETTE = Object.freeze({
  soilBase: '#4c3f30',
  soilRim: '#62523f',
  slateDark: '#565c61',
  slateMid: '#6e757a',
  slateLight: '#8a9095',
  mossDeep: '#406139',
  mossMid: '#567a48',
  mossLight: '#6e9458',
  timberDark: '#4f3723',
  timberMid: '#6d4c31',
  timberLight: '#866141',
  ironStrap: '#34373c',
  brassRing: '#b08642',
  candleWax: '#e8dec5',
  flameOuter: '#ffba59',
  flameInner: '#fff0be',
  glassTint: '#e8cc99',
});

function pseudoNoise(x, y, z) {
  let v = Math.imul(x + 7, 1597334677) ^ Math.imul(y + 13, 3812015801) ^ Math.imul(z + 29, 2798796415);
  v = (v ^ (v >>> 15)) >>> 0;
  return (v & 0xffff) / 65535;
}

function addOrganicStone(grid, cx, cy, cz, rx, ry, rz, baseHex, mossWeight) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.ceil(cy + ry + 1);
  const z0 = Math.floor(cz - rz - 1);
  const z1 = Math.ceil(cz + rz + 1);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        const wobble = (pseudoNoise(x, y, z) - 0.5) * 0.22;
        const d = nx * nx + ny * ny + nz * nz + wobble;
        if (d > 1.0) continue;

        const isTopFace = ny > 0.35;
        const mossChance = pseudoNoise(x * 2, y * 3, z * 2);
        if (isTopFace && mossChance < mossWeight) {
          const mCol = mossChance < mossWeight * 0.45 ? TRAIL_PALETTE.mossLight : TRAIL_PALETTE.mossMid;
          grid.set(x, y, z, mCol, 'foliage');
        } else {
          const sCol = shadeColorHex(baseHex, 0.88 + pseudoNoise(x, y, z) * 0.22);
          grid.set(x, y, z, sCol, 'stone');
        }
      }
    }
  }
}

function buildTrailheadSoilBase(grid, cx, cz) {
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const r = Math.hypot(dx * 0.94, dz * 1.06);
      const jitter = (pseudoNoise(dx, 0, dz) - 0.5) * 2.2;
      if (r + jitter > 13.6) continue;
      const h = r < 8.5 ? 3 : r < 11.2 ? 2 : 1;
      for (let y = 0; y <= h; y++) {
        const top = y === h;
        const p = pseudoNoise(dx, y + 4, dz);
        if (top && p > 0.56 && r > 7.0) {
          grid.set(cx + dx, y, cz + dz, p > 0.78 ? TRAIL_PALETTE.mossLight : TRAIL_PALETTE.mossDeep, 'foliage');
        } else {
          grid.set(cx + dx, y, cz + dz, y === 0 ? TRAIL_PALETTE.soilBase : TRAIL_PALETTE.soilRim, 'soil');
        }
      }
    }
  }
}

function stackCairnBoulders(grid, cx, cz) {
  // Lower broad cairn stones forming the natural trailhead mass (y 3..28)
  const boulders = [
    { ox: -5, oy: 6, oz: -2, rx: 7.4, ry: 4.4, rz: 6.8, col: TRAIL_PALETTE.slateDark, moss: 0.34 },
    { ox: 5, oy: 6, oz: -3, rx: 7.0, ry: 4.2, rz: 6.6, col: TRAIL_PALETTE.slateMid, moss: 0.30 },
    { ox: 0, oy: 7, oz: 5, rx: 7.8, ry: 4.6, rz: 6.2, col: TRAIL_PALETTE.slateMid, moss: 0.28 },
    { ox: -4, oy: 12, oz: 3, rx: 6.2, ry: 3.8, rz: 5.8, col: TRAIL_PALETTE.slateLight, moss: 0.42 },
    { ox: 4, oy: 13, oz: 2, rx: 6.0, ry: 3.7, rz: 5.6, col: TRAIL_PALETTE.slateDark, moss: 0.32 },
    { ox: 0, oy: 14, oz: -4, rx: 6.6, ry: 4.2, rz: 5.5, col: TRAIL_PALETTE.slateMid, moss: 0.38 },
    { ox: -2, oy: 20, oz: -1, rx: 6.8, ry: 3.5, rz: 6.4, col: TRAIL_PALETTE.slateLight, moss: 0.40 },
    { ox: 3, oy: 21, oz: 1, rx: 5.2, ry: 3.2, rz: 5.2, col: TRAIL_PALETTE.slateMid, moss: 0.35 },
    // Flat shelf slab supporting the sheltered niche (y 24..28)
    { ox: 0, oy: 26, oz: 0, rx: 8.6, ry: 2.5, rz: 7.8, col: TRAIL_PALETTE.slateDark, moss: 0.24 },
  ];

  for (const b of boulders) {
    addOrganicStone(grid, cx + b.ox, b.oy, cz + b.oz, b.rx, b.ry, b.rz, b.col, b.moss);
  }

  // Secondary counterweight cap stones behind/beside the shelter
  addOrganicStone(grid, cx - 5, 29, cz - 4, 3.8, 2.4, 3.4, TRAIL_PALETTE.slateLight, 0.48);
  addOrganicStone(grid, cx + 6, 29, cz - 3, 3.2, 2.0, 3.0, TRAIL_PALETTE.slateMid, 0.45);
}

function buildShelteredTimberNiche(grid, cx, cz) {
  // Base deck sill y 28..29
  grid.box(cx - 6, 28, cz - 5, cx + 6, 29, cz + 5, TRAIL_PALETTE.timberDark, 'timber');

  // Four stout weathered timber posts y 30..45
  const posts = [
    [-5, -4], [5, -4], [-5, 4], [5, 4],
  ];
  for (const [px, pz] of posts) {
    grid.box(cx + px, 30, cz + pz, cx + px + (px < 0 ? 1 : -1), 45, cz + pz + (pz < 0 ? 1 : -1), TRAIL_PALETTE.timberMid, 'timber');
    // Iron strap bindings near top and base
    grid.box(cx + px, 32, cz + pz, cx + px + (px < 0 ? 1 : -1), 32, cz + pz + (pz < 0 ? 1 : -1), TRAIL_PALETTE.ironStrap, 'iron');
    grid.box(cx + px, 43, cz + pz, cx + px + (px < 0 ? 1 : -1), 43, cz + pz + (pz < 0 ? 1 : -1), TRAIL_PALETTE.ironStrap, 'iron');
  }

  // Rear stone-and-timber windbreak backing (-Z) so the lantern reads as a trailhead niche
  grid.box(cx - 4, 30, cz - 4, cx + 4, 44, cz - 3, TRAIL_PALETTE.timberDark, 'timber');
  // Small lattice side rails on +/-X
  for (const sx of [-5, 5]) {
    grid.box(cx + sx, 34, cz - 3, cx + sx, 35, cz + 3, TRAIL_PALETTE.timberLight, 'timber');
    grid.box(cx + sx, 40, cz - 3, cx + sx, 41, cz + 3, TRAIL_PALETTE.timberLight, 'timber');
  }

  // Iron hanger bar across the upper niche
  grid.box(cx - 4, 44, cz + 1, cx + 4, 44, cz + 1, TRAIL_PALETTE.ironStrap, 'iron');
  grid.box(cx, 42, cz + 1, cx, 43, cz + 1, TRAIL_PALETTE.brassRing, 'brass');

  // Candle lantern sitting on the niche floor + glowing flame core
  grid.box(cx - 2, 30, cz - 1, cx + 2, 31, cz + 3, TRAIL_PALETTE.ironStrap, 'iron');
  // Protective glass panes around the candle
  for (let y = 32; y <= 40; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        const ax = Math.abs(dx);
        const onEdge = ax === 2 || dz === -1 || dz === 3;
        const corner = ax === 2 && (dz === -1 || dz === 3);
        if (corner || (onEdge && y === 40)) {
          grid.set(cx + dx, y, cz + dz, TRAIL_PALETTE.ironStrap, 'iron');
        } else if (onEdge) {
          grid.set(cx + dx, y, cz + dz, TRAIL_PALETTE.glassTint, 'glass');
        }
      }
    }
  }
  grid.box(cx - 2, 41, cz - 1, cx + 2, 41, cz + 3, TRAIL_PALETTE.ironStrap, 'iron');
  // Wax stub and warm flame
  grid.box(cx, 32, cz + 1, cx, 35, cz + 1, TRAIL_PALETTE.candleWax, 'fabric');
  grid.ellipsoid(cx, 37.5, cz + 1, 1.5, 2.2, 1.5, TRAIL_PALETTE.flameOuter, 'emissive_rune');
  grid.set(cx, 37, cz + 1, TRAIL_PALETTE.flameInner, 'emissive_rune');

  // Timber eave tie-beams at y=45 bridging the corner posts out to the roof rafters
  grid.box(cx - 7, 45, cz - 5, cx + 7, 45, cz - 4, TRAIL_PALETTE.timberDark, 'timber');
  grid.box(cx - 7, 45, cz + 4, cx + 7, 45, cz + 5, TRAIL_PALETTE.timberDark, 'timber');
  grid.box(cx - 5, 45, cz - 5, cx - 4, 45, cz + 5, TRAIL_PALETTE.timberDark, 'timber');
  grid.box(cx + 4, 45, cz - 5, cx + 5, 45, cz + 5, TRAIL_PALETTE.timberDark, 'timber');

  // Steep pitched timber-and-moss shelter gable roof y 45..53
  for (let step = 0; step <= 7; step++) {
    const y = 45 + step;
    const halfX = 8 - step;
    const halfZ = 7;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const isEdge = Math.abs(dx) === halfX || Math.abs(dx) === halfX - 1;
        const isRafter = Math.abs(dz) === halfZ && (step === 0 || step === 3);
        if (!isEdge && !isRafter && step < 7) continue;

        const mChance = pseudoNoise(cx + dx, y, cz + dz);
        if (isEdge && mChance > 0.72 && step >= 1 && step <= 5) {
          grid.set(cx + dx, y, cz + dz, TRAIL_PALETTE.mossMid, 'foliage');
        } else {
          const col = step === 7 ? TRAIL_PALETTE.timberLight : (isEdge ? TRAIL_PALETTE.timberMid : TRAIL_PALETTE.timberDark);
          grid.set(cx + dx, y, cz + dz, col, 'timber');
        }
      }
    }
  }

  // Balancing summit cairn stones atop the ridge y 53..57 (~1.45m total at 0.025m/voxel)
  addOrganicStone(grid, cx, 53.5, cz, 3.0, 1.6, 2.6, TRAIL_PALETTE.slateLight, 0.35);
  addOrganicStone(grid, cx, 56.0, cz, 1.8, 1.3, 1.6, TRAIL_PALETTE.slateMid, 0.40);
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(36, 62, 36, {
    voxelSizeMeters,
    materialKeys: ['soil', 'stone', 'foliage', 'timber', 'iron', 'brass', 'fabric', 'glass', 'emissive_rune'],
  });
  const cx = 18;
  const cz = 18;

  buildTrailheadSoilBase(grid, cx, cz);
  stackCairnBoulders(grid, cx, cz);
  buildShelteredTimberNiche(grid, cx, cz);

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });

  handle.object3D.userData.lightSockets = lightSockets;
  handle.object3D.userData.vfxAnchors = vfxAnchors;
  handle.object3D.userData.mountMode = mountMode;
  return handle;
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
