/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_bridge_parapet_stone_lamp.js
 * Bridge coping stone lantern pier with chamfered ashlar plinth, recessed Gothic relief panels,
 * molded stone cornice, and bronze four-pane storm lantern with pyramidal cap.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_bridge_parapet_stone_lamp';
export const entryId = 'mc_lit_bridge_parapet_stone_lamp';
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_core',
    position: [0, 1.50, 0],
    color: '#ffbe66',
    intensity: 1.65,
    radius: 7.5,
  }),
]);
export const vfxAnchors = Object.freeze([]);

const PALETTE = Object.freeze({
  ashlarBase: '#6f747b',
  ashlarLight: '#858b92',
  ashlarDark: '#52575e',
  stoneTrim: '#93979c',
  stoneRecess: '#43484f',
  mossAccent: '#4f6d47',
  brassMain: '#a67b3b',
  brassLight: '#c4984e',
  brassDark: '#6e5025',
  ironDark: '#36393e',
  glassWarm: '#e6c387',
  flameCore: '#ffd27a',
  flameHot: '#fff0c4',
});

function hasCornerCut(dx, dz, halfSpan, cut) {
  return Math.abs(dx) + Math.abs(dz) > halfSpan * 2 - cut;
}

function buildBridgePierPlinth(grid, cx, cz) {
  // Grounded bridge parapet coping slab (y 0..6)
  for (let y = 0; y <= 6; y++) {
    const r = y <= 1 ? 13 : y <= 3 ? 12 : 11;
    const cut = y === 0 ? 1 : y <= 3 ? 2 : 3;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (hasCornerCut(dx, dz, r, cut)) continue;
        const onEdge = Math.abs(dx) === r || Math.abs(dz) === r;
        let col = PALETTE.ashlarBase;
        if (y === 0) col = PALETTE.ashlarDark;
        else if (y === 6) col = PALETTE.stoneTrim;
        else if (onEdge) col = shadeColorHex(PALETTE.ashlarLight, 0.96 + ((dx + dz) & 1) * 0.05);
        else col = shadeColorHex(PALETTE.ashlarBase, 0.94 + ((y + dx * 3 + dz) & 3) * 0.025);
        grid.set(cx + dx, y, cz + dz, col, y === 6 ? 'ashlar' : 'stone');
      }
    }
  }

  // Ogee chamfered molding ring (y 7..9)
  for (let y = 7; y <= 9; y++) {
    const r = y === 7 ? 10 : y === 8 ? 9 : 8;
    const cut = 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (hasCornerCut(dx, dz, r, cut)) continue;
        const shade = y === 8 ? 0.92 : 1.04;
        grid.set(cx + dx, y, cz + dz, shadeColorHex(PALETTE.ashlarLight, shade), 'ashlar');
      }
    }
  }

  // Subtle lichen/moss tufts at plinth corners
  const mossSpots = [
    [-11, 1, 10], [11, 1, -10], [-10, 2, -10], [10, 1, 10],
    [-12, 1, 3], [12, 1, -4],
  ];
  for (const [mx, my, mz] of mossSpots) {
    grid.set(cx + mx, my, cz + mz, shadeColorHex(PALETTE.mossAccent, 0.92), 'foliage');
    grid.set(cx + mx, my + 1, cz + mz, shadeColorHex(PALETTE.mossAccent, 1.05), 'foliage');
  }
}

function buildGothicPierShaft(grid, cx, cz) {
  // Shaft y 10..39 with recessed pointed-arch Gothic relief panels on all 4 sides
  for (let y = 10; y <= 39; y++) {
    const r = 8;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Chamfered corner colonnettes
        if (ax === r && az === r) continue;

        const isCornerPier = ax >= 6 && az >= 6;
        const isCourseLine = y === 10 || y === 20 || y === 30 || y === 39;

        // Pointed-arch panel carve test on each face
        let inPanel = false;
        let inArchFrame = false;
        if (y >= 13 && y <= 35) {
          const panelY = y - 13;
          // Arch narrows gracefully above y=28
          const halfW = panelY <= 15 ? 4 : Math.max(0, 4 - Math.floor((panelY - 15) * 0.6));
          if (az === r && ax <= halfW) inPanel = true;
          if (ax === r && az <= halfW) inPanel = true;
          if (az === r && (ax === halfW + 1 || (panelY === 0 && ax <= 4))) inArchFrame = true;
          if (ax === r && (az === halfW + 1 || (panelY === 0 && az <= 4))) inArchFrame = true;
        }

        // Hollow out the recessed panel outer layer
        if (inPanel) continue;

        // Inside backing of recessed panel: darker ashlar with thin central lancet rib
        const isRecessBack = y >= 13 && y <= 35 && (
          (az === r - 1 && ax <= 4) || (ax === r - 1 && az <= 4)
        );

        let col = PALETTE.ashlarBase;
        let mat = 'ashlar';
        if (isCornerPier) {
          col = shadeColorHex(PALETTE.ashlarLight, (ax === r || az === r) ? 1.02 : 0.94);
        } else if (inArchFrame) {
          col = PALETTE.stoneTrim;
        } else if (isRecessBack) {
          const isCentralRib = (az === r - 1 && ax === 0) || (ax === r - 1 && az === 0);
          col = isCentralRib ? PALETTE.ashlarBase : PALETTE.stoneRecess;
          mat = 'stone';
        } else if (isCourseLine) {
          col = shadeColorHex(PALETTE.stoneTrim, 0.95);
        } else {
          const blockNoise = ((Math.floor(y / 5) + Math.floor((dx + 10) / 4) + Math.floor((dz + 10) / 4)) % 3) - 1;
          col = shadeColorHex(PALETTE.ashlarBase, 1.0 + blockNoise * 0.045);
        }
        grid.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Carved trefoil boss studs in the upper recess of each face
  for (const [sx, sz] of [[0, 7], [0, -7], [7, 0], [-7, 0]]) {
    grid.set(cx + sx, 29, cz + sz, PALETTE.stoneTrim, 'ashlar');
    grid.set(cx + sx, 30, cz + sz, PALETTE.ashlarLight, 'ashlar');
  }
}

function buildMoldedCornice(grid, cx, cz) {
  // Stepped classical/Gothic cornice y 40..46
  const tiers = [
    { y: 40, r: 9, cut: 2, col: PALETTE.ashlarLight },
    { y: 41, r: 10, cut: 2, col: PALETTE.stoneTrim },
    { y: 42, r: 11, cut: 2, col: PALETTE.ashlarLight },
    { y: 43, r: 11, cut: 2, col: PALETTE.stoneTrim },
    { y: 44, r: 10, cut: 3, col: PALETTE.ashlarBase },
    { y: 45, r: 8, cut: 2, col: PALETTE.ashlarDark },
    { y: 46, r: 7, cut: 2, col: PALETTE.brassDark },
  ];

  for (const t of tiers) {
    for (let dx = -t.r; dx <= t.r; dx++) {
      for (let dz = -t.r; dz <= t.r; dz++) {
        if (hasCornerCut(dx, dz, t.r, t.cut)) continue;
        // Dentil blocks under main overhang at y=41
        if (t.y === 41 && (Math.abs(dx) === t.r || Math.abs(dz) === t.r)) {
          if (((dx + dz) & 1) === 1 && Math.abs(dx) < t.r - 1 && Math.abs(dz) < t.r - 1) continue;
        }
        const mat = t.y === 46 ? 'brass' : 'ashlar';
        grid.set(cx + dx, t.y, cz + dz, t.col, mat);
      }
    }
  }
}

function buildBronzeStormLantern(grid, cx, cz) {
  // Bronze collar seat y 47..49
  for (let y = 47; y <= 49; y++) {
    const r = y === 47 ? 6 : 5;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const col = y === 48 ? PALETTE.brassMain : PALETTE.brassDark;
        grid.set(cx + dx, y, cz + dz, col, 'brass');
      }
    }
  }

  // Solid brass floor slab bonding the entire lantern cage and candle pedestal to the pier collar
  grid.box(cx - 5, 50, cz - 5, cx + 5, 50, cz + 5, PALETTE.brassDark, 'brass');
  grid.box(cx - 4, 51, cz - 4, cx + 4, 51, cz + 4, PALETTE.ironDark, 'iron');

  // Lantern cage y 51..64 (slightly flaring upward with solid brass mid-collar for 6-connectivity)
  for (let y = 51; y <= 64; y++) {
    const r = y >= 59 ? 6 : 5;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isPost = (ax === r && az === r) || (ax === r && az === r - 1 && y <= 51) || (az === r && ax === r - 1 && y <= 51);
        const isTransom = y === 58 || y === 59 || y === 64;
        const isWall = ax === r || az === r;

        if (isPost || (isTransom && isWall)) {
          const isDiagBand = isTransom && (ax === r || az === r);
          grid.set(cx + dx, y, cz + dz, isDiagBand ? PALETTE.brassLight : PALETTE.brassMain, 'brass');
        } else if (y === 59 && (ax === 5 || az === 5) && ax <= 5 && az <= 5) {
          // Overlap step collar bonding lower r=5 frame to upper r=6 frame
          grid.set(cx + dx, y, cz + dz, PALETTE.brassDark, 'brass');
        } else if (isWall && ax < r && az < r && y > 50 && y < 64) {
          // Four-pane leaded glass window with central vertical muntin
          const isMuntin = ax === 0 || az === 0;
          if (isMuntin) {
            grid.set(cx + dx, y, cz + dz, PALETTE.ironDark, 'iron');
          } else {
            grid.set(cx + dx, y, cz + dz, PALETTE.glassWarm, 'glass');
          }
        }
      }
    }
  }

  // Inner brass candle holder, grounded wax stem, and glowing warm flame core
  for (let y = 52; y <= 54; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        grid.set(cx + dx, y, cz + dz, PALETTE.brassLight, 'brass');
      }
    }
  }
  grid.box(cx, 54, cz, cx, 56, cz, PALETTE.ironDark, 'iron');
  grid.ellipsoid(cx, 57.5, cz, 2.2, 2.8, 2.2, PALETTE.flameCore, 'emissive_rune');
  grid.ellipsoid(cx, 57.5, cz, 1.2, 1.6, 1.2, PALETTE.flameHot, 'emissive_rune');

  // Pyramidal bronze storm cap y 65..71 with eaves overhang
  const capTiers = [
    { y: 65, r: 8, mat: 'brass', col: PALETTE.brassDark },
    { y: 66, r: 7, mat: 'brass', col: PALETTE.brassMain },
    { y: 67, r: 6, mat: 'brass', col: PALETTE.brassLight },
    { y: 68, r: 5, mat: 'brass', col: PALETTE.brassMain },
    { y: 69, r: 4, mat: 'brass', col: PALETTE.brassDark },
    { y: 70, r: 3, mat: 'iron', col: PALETTE.ironDark },
    { y: 71, r: 2, mat: 'brass', col: PALETTE.brassMain },
  ];
  for (const t of capTiers) {
    for (let dx = -t.r; dx <= t.r; dx++) {
      for (let dz = -t.r; dz <= t.r; dz++) {
        if (Math.abs(dx) === t.r && Math.abs(dz) === t.r && t.r >= 5) continue;
        const seam = dx === 0 || dz === 0;
        const col = seam && t.mat === 'brass' ? PALETTE.brassLight : t.col;
        grid.set(cx + dx, t.y, cz + dz, col, t.mat);
      }
    }
  }

  // Vent collar and tapered finial spire y 72..75 (~1.90m total at 0.025m/voxel)
  grid.box(cx - 1, 72, cz - 1, cx + 1, 72, cz + 1, PALETTE.brassLight, 'brass');
  grid.set(cx, 73, cz, PALETTE.brassMain, 'brass');
  grid.set(cx, 74, cz, PALETTE.brassLight, 'brass');
  grid.set(cx, 75, cz, PALETTE.brassLight, 'brass');
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(36, 80, 36, {
    voxelSizeMeters,
    materialKeys: ['ashlar', 'stone', 'brass', 'iron', 'glass', 'emissive_rune', 'foliage'],
  });
  const cx = 18;
  const cz = 18;

  buildBridgePierPlinth(grid, cx, cz);
  buildGothicPierShaft(grid, cx, cz);
  buildMoldedCornice(grid, cx, cz);
  buildBronzeStormLantern(grid, cx, cz);

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
