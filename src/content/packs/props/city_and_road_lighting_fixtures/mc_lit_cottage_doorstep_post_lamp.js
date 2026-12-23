/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_cottage_doorstep_post_lamp.js
 * Rustic chamfered timber-and-copper rural cottage yard post lamp with stone footing,
 * knee-brace crossarm, hanging herb/flower planter accent, and copper-capped lantern.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_cottage_doorstep_post_lamp';
export const entryId = 'mc_lit_cottage_doorstep_post_lamp';
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'doorstep_copper_lamp',
    position: [0.35, 1.88, 0],
    color: '#ffbf6b',
    intensity: 1.6,
    radius: 7.5,
  }),
]);
export const vfxAnchors = Object.freeze([]);

const YARD_COLORS = Object.freeze({
  stoneFooting: '#6e7276',
  stoneLight: '#8a8e92',
  stoneDark: '#4f5357',
  soilPot: '#4c3c2e',
  timberCore: '#6b472b',
  timberWarm: '#855a37',
  timberDark: '#4a301c',
  ironBand: '#33363b',
  copperMain: '#a66844',
  copperLight: '#c48358',
  copperDark: '#73452d',
  patina: '#5c8577',
  leafDark: '#42663a',
  leafLight: '#5f8a4c',
  blossomWarm: '#d97a64',
  blossomGold: '#e3b55a',
  glassPane: '#e8ca94',
  flameCore: '#ffca70',
  flameBright: '#fff1c7',
});

function buildStoneFootingAndPost(grid, px, cz) {
  // Grounded octagonal stone footing plinth y 0..11
  for (let y = 0; y <= 11; y++) {
    const r = y <= 2 ? 9 : y <= 7 ? 7 : y <= 10 ? 6 : 5;
    const cut = y <= 2 ? 3 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r * 2 - cut) continue;
        const col = y === 0 ? YARD_COLORS.stoneDark : (y === 11 || y === 3 ? YARD_COLORS.stoneLight : YARD_COLORS.stoneFooting);
        grid.set(px + dx, y, cz + dz, shadeColorHex(col, 0.94 + ((dx + y * 2) & 3) * 0.03), y >= 8 ? 'ashlar' : 'stone');
      }
    }
  }

  // Iron base shoe anchoring timber post to stone y 12..14
  grid.box(px - 3, 12, cz - 3, px + 3, 14, cz + 3, YARD_COLORS.ironBand, 'iron');

  // Chamfered rustic timber post y 12..87 (2.175m)
  for (let y = 12; y <= 87; y++) {
    const r = y < 22 ? 3 : 3;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        // Chamfer corners on the main mid-shaft
        if (y >= 20 && y <= 74 && Math.abs(dx) === r && Math.abs(dz) === r) continue;
        const grain = ((y * 3 + dx * 7 + dz * 5) % 5) * 0.025 - 0.05;
        const col = shadeColorHex(YARD_COLORS.timberCore, 1.0 + grain);
        grid.set(px + dx, y, cz + dz, col, 'timber');
      }
    }
    // Iron collar straps along the post
    if (y === 24 || y === 58 || y === 78) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
          if (Math.abs(dx) < 3 && Math.abs(dz) < 3) continue;
          grid.set(px + dx, y, cz + dz, YARD_COLORS.ironBand, 'iron');
        }
      }
    }
  }

  // Copper post-top weather cap y 88..91 (~2.30m total at 0.025m/voxel)
  grid.box(px - 4, 88, cz - 4, px + 4, 88, cz + 4, YARD_COLORS.copperDark, 'brass');
  grid.box(px - 3, 89, cz - 3, px + 3, 89, cz + 3, YARD_COLORS.copperMain, 'brass');
  grid.box(px - 2, 90, cz - 2, px + 2, 90, cz + 2, YARD_COLORS.copperLight, 'brass');
  grid.set(px, 91, cz, YARD_COLORS.patina, 'brass');
}

function buildCrossarmAndKneeBrace(grid, px, cz) {
  // Primary timber crossarm extending +X from post (y 80..83)
  grid.box(px - 9, 80, cz - 1, px + 18, 83, cz + 1, YARD_COLORS.timberWarm, 'timber');
  // Chamfered scroll tip at far +X end
  grid.box(px + 18, 81, cz - 1, px + 19, 82, cz + 1, YARD_COLORS.timberDark, 'timber');
  // Copper flashing cap along top of crossarm
  grid.box(px - 9, 84, cz - 1, px + 18, 84, cz + 1, YARD_COLORS.copperMain, 'brass');

  // Diagonal timber knee-brace on +X side supporting the lamp arm
  for (let i = 0; i <= 11; i++) {
    const bx = px + 2 + i;
    const by = 68 + i;
    grid.box(bx, by, cz - 1, bx + 1, by + 1, cz + 1, YARD_COLORS.timberDark, 'timber');
  }
  // Small counter knee-brace on -X side under the planter arm
  for (let i = 0; i <= 5; i++) {
    const bx = px - 2 - i;
    const by = 74 + i;
    grid.box(bx - 1, by, cz - 1, bx, by + 1, cz + 1, YARD_COLORS.timberDark, 'timber');
  }

  // Iron bracket ring clamping the crossarm
  grid.box(px + 13, 79, cz - 1, px + 15, 84, cz + 1, YARD_COLORS.ironBand, 'iron');
  grid.box(px - 7, 79, cz - 1, px - 6, 84, cz + 1, YARD_COLORS.ironBand, 'iron');
}

function buildCopperCappedLantern(grid, lx, cz) {
  // Iron chain stem dropping from crossarm (y 74..79)
  for (let y = 74; y <= 79; y++) {
    grid.set(lx, y, cz, y % 2 === 0 ? YARD_COLORS.ironBand : YARD_COLORS.copperDark, 'iron');
  }

  // Copper domed lantern roof y 68..73
  const capTiers = [
    { y: 73, r: 2, col: YARD_COLORS.patina },
    { y: 72, r: 3, col: YARD_COLORS.copperLight },
    { y: 71, r: 4, col: YARD_COLORS.copperMain },
    { y: 70, r: 5, col: YARD_COLORS.copperMain },
    { y: 69, r: 6, col: YARD_COLORS.copperLight },
    { y: 68, r: 7, col: YARD_COLORS.copperDark },
  ];
  for (const t of capTiers) {
    for (let dx = -t.r; dx <= t.r; dx++) {
      for (let dz = -t.r; dz <= t.r; dz++) {
        if (Math.abs(dx) === t.r && Math.abs(dz) === t.r && t.r >= 4) continue;
        grid.set(lx + dx, t.y, cz + dz, t.col, 'brass');
      }
    }
  }

  // Lantern glass body y 56..67
  for (let y = 56; y <= 67; y++) {
    const r = y >= 62 ? 5 : 4;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onEdge = ax === r || az === r;
        const corner = ax === r && az === r;
        if (corner || (onEdge && (y === 56 || y === 67))) {
          grid.set(lx + dx, y, cz + dz, YARD_COLORS.copperDark, 'brass');
        } else if (onEdge) {
          const isWarmCenter = y >= 58 && y <= 65 && Math.min(ax, az) <= r - 2;
          grid.set(
            lx + dx,
            y,
            cz + dz,
            isWarmCenter ? YARD_COLORS.flameCore : YARD_COLORS.glassPane,
            isWarmCenter ? 'emissive_rune' : 'glass'
          );
        }
      }
    }
  }

  // Solid copper base plate bonding outer cage frame, candle stem, and lower drop finial
  grid.box(lx - 4, 56, cz - 4, lx + 4, 56, cz + 4, YARD_COLORS.copperMain, 'brass');
  grid.box(lx, 56, cz, lx, 59, cz, YARD_COLORS.ironBand, 'iron');
  // Copper candle holder & wick stem seated on lantern floor (y=56..59) + glowing emissive_rune core (y=59..64)
  grid.box(lx - 1, 56, cz - 1, lx + 1, 57, cz + 1, YARD_COLORS.copperMain, 'brass');
  grid.box(lx, 58, cz, lx, 59, cz, YARD_COLORS.copperDark, 'brass');
  grid.box(lx - 1, 59, cz - 1, lx + 1, 64, cz + 1, YARD_COLORS.flameCore, 'emissive_rune');
  grid.box(lx, 60, cz, lx, 63, cz, YARD_COLORS.flameBright, 'emissive_rune');

  // Tapered copper bottom bowl & drop finial y 52..55
  grid.box(lx - 3, 55, cz - 3, lx + 3, 55, cz + 3, YARD_COLORS.copperMain, 'brass');
  grid.box(lx - 2, 54, cz - 2, lx + 2, 54, cz + 2, YARD_COLORS.copperDark, 'brass');
  grid.set(lx, 53, cz, YARD_COLORS.ironBand, 'iron');
  grid.set(lx, 52, cz, YARD_COLORS.copperLight, 'brass');
}

function buildHangingHerbPlanter(grid, hx, cz) {
  // Short iron hanging chain y 72..78 on the -X counter-arm
  for (let y = 72; y <= 78; y++) {
    grid.set(hx, y, cz, YARD_COLORS.ironBand, 'iron');
  }
  // Copper planter bowl with iron suspension rim y 65..71
  for (let y = 65; y <= 71; y++) {
    const r = y >= 69 ? 4 : y >= 67 ? 3 : 2;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && r >= 3) continue;
        if (y === 71 && Math.abs(dx) < r && Math.abs(dz) < r) {
          grid.set(hx + dx, y, cz + dz, YARD_COLORS.soilPot, 'soil');
        } else if (y === 70) {
          grid.set(hx + dx, y, cz + dz, YARD_COLORS.ironBand, 'iron');
        } else {
          grid.set(hx + dx, y, cz + dz, YARD_COLORS.copperMain, 'brass');
        }
      }
    }
  }
  // Trailing herbs and blossoms spilling over the copper rim
  grid.ellipsoid(hx, 72.5, cz, 3.6, 2.2, 3.6, YARD_COLORS.leafDark, 'foliage');
  grid.ellipsoid(hx + 1, 73.5, cz + 1, 2.4, 1.8, 2.4, YARD_COLORS.leafLight, 'foliage');
  // Small cottage blossoms
  const blossoms = [
    [-2, 74, 1, YARD_COLORS.blossomWarm],
    [2, 74, -1, YARD_COLORS.blossomGold],
    [0, 75, 2, YARD_COLORS.blossomWarm],
    [-1, 72, -3, YARD_COLORS.leafLight],
    [3, 71, 2, YARD_COLORS.leafDark],
  ];
  for (const [bx, by, bz, col] of blossoms) {
    grid.set(hx + bx, by, cz + bz, col, 'foliage');
  }
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(44, 96, 28, {
    voxelSizeMeters,
    materialKeys: ['stone', 'ashlar', 'timber', 'iron', 'brass', 'soil', 'foliage', 'glass', 'emissive_rune'],
  });
  const px = 16;
  const cz = 14;

  buildStoneFootingAndPost(grid, px, cz);
  buildCrossarmAndKneeBrace(grid, px, cz);
  buildCopperCappedLantern(grid, px + 14, cz);
  buildHangingHerbPlanter(grid, px - 7, cz);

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
