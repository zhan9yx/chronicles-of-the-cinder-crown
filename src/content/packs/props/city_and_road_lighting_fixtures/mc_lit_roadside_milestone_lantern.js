/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_roadside_milestone_lantern.js
 * Carved granite trunk-road milestone obelisk with mossy soil and cobble skirt,
 * chiseled chevron distance band, and recessed wrought-iron oil-lantern hood.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_roadside_milestone_lantern';
export const entryId = 'mc_lit_roadside_milestone_lantern';
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'oil_hood_core',
    position: [0, 1.56, 0],
    color: '#ffaa4a',
    intensity: 1.55,
    radius: 7.0,
  }),
]);
export const vfxAnchors = Object.freeze([]);

const STONE_COLORS = Object.freeze({
  soilDark: '#4a3d2f',
  soilLight: '#63513e',
  cobbleA: '#686b6e',
  cobbleB: '#7a7e82',
  graniteBody: '#7c8188',
  graniteLight: '#979ca2',
  graniteDark: '#595f66',
  chevronCarve: '#3f454c',
  chevronHighlight: '#b0b4b8',
  moss: '#4c6e42',
  mossBright: '#618753',
  ironBody: '#2f3237',
  ironEdge: '#484d55',
  brassPin: '#9e7738',
  amberGlass: '#dca45d',
  amberGlow: '#ffb454',
  amberHot: '#ffe9b0',
});

function hash2(x, z) {
  let n = Math.imul(x + 19, 374761393) + Math.imul(z + 31, 668265263);
  n = (n ^ (n >> 13)) >>> 0;
  return (n % 1000) / 1000;
}

function laySoilAndCobbleSkirt(grid, cx, cz) {
  // Irregular grounded earth mound y 0..3
  for (let dx = -14; dx <= 14; dx++) {
    for (let dz = -14; dz <= 14; dz++) {
      const dist = Math.hypot(dx * 0.96, dz * 1.04);
      const jitter = (hash2(dx, dz) - 0.5) * 1.8;
      if (dist + jitter > 12.8) continue;

      const topY = dist < 7.5 ? 3 : dist < 10.2 ? 2 : 1;
      for (let y = 0; y <= topY; y++) {
        const isTop = y === topY;
        const h = hash2(dx * 3 + y, dz * 5 - y);
        if (isTop && h > 0.62 && dist > 6.5) {
          grid.set(cx + dx, y, cz + dz, h > 0.8 ? STONE_COLORS.mossBright : STONE_COLORS.moss, 'foliage');
        } else if (isTop && h < 0.28 && dist > 7.2) {
          grid.set(cx + dx, y, cz + dz, h < 0.14 ? STONE_COLORS.cobbleA : STONE_COLORS.cobbleB, 'stone');
        } else {
          const soilCol = y === 0 ? STONE_COLORS.soilDark : shadeColorHex(STONE_COLORS.soilLight, 0.86 + h * 0.2);
          grid.set(cx + dx, y, cz + dz, soilCol, 'soil');
        }
      }
    }
  }

  // Distinct wedge cobbles circling the milestone collar
  const cobblePositions = [
    [-8, 3, -5], [-9, 2, 1], [-7, 3, 6], [0, 3, 8],
    [7, 3, 6], [9, 2, 0], [8, 3, -5], [0, 3, -8],
    [-4, 3, -7], [5, 3, -7], [-5, 3, 7], [4, 3, 7],
  ];
  for (const [ox, oy, oz] of cobblePositions) {
    grid.box(cx + ox - 1, oy, cz + oz - 1, cx + ox + 1, oy + 1, cz + oz + 1, STONE_COLORS.cobbleB, 'stone');
  }
}

function sculptMilestoneObelisk(grid, cx, cz) {
  // Tapered granite obelisk shaft y 4..50
  for (let y = 4; y <= 50; y++) {
    const t = (y - 4) / 46;
    const rx = Math.round(7.4 - t * 2.1);
    const rz = Math.round((7.4 - t * 2.1) * 0.88);
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Chamfered corners for carved milestone profile
        if (ax === rx && az === rz) continue;

        const x = cx + dx;
        const z = cz + dz;
        const n = hash2(x + y, z - y);

        // Moss creeping up the lower north/west corner
        const isMoss = y <= 15 && dx <= -2 && dz <= 0 && n > 0.62 - (15 - y) * 0.025;
        let col = shadeColorHex(STONE_COLORS.graniteBody, 0.90 + n * 0.16);
        let mat = y >= 22 && y <= 36 ? 'ashlar' : 'stone';

        if (isMoss) {
          col = STONE_COLORS.moss;
          mat = 'foliage';
        } else if (y === 22 || y === 36) {
          col = STONE_COLORS.chevronCarve;
        } else if (y === 23 || y === 35) {
          col = STONE_COLORS.chevronHighlight;
        } else if (y >= 25 && y <= 33 && az === rz && ax <= 4) {
          const band = (y - 25) - ax;
          if (band === 0 || band === 4) col = STONE_COLORS.chevronCarve;
          else if (band === 1 || band === 5) col = STONE_COLORS.chevronHighlight;
        } else if (y >= 26 && y <= 32 && ax === rx && az <= 2) {
          if (Math.abs(y - 29) + az === 2) col = STONE_COLORS.chevronCarve;
        }
        grid.set(x, y, z, col, mat);
      }
    }
  }

  // Chamfered obelisk shoulder cap y 51..54
  for (let y = 51; y <= 54; y++) {
    const rx = 6 - (y - 51);
    const rz = Math.max(3, 5 - (y - 51));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if (Math.abs(dx) === rx && Math.abs(dz) === rz) continue;
        grid.set(cx + dx, y, cz + dz, y === 54 ? STONE_COLORS.graniteLight : STONE_COLORS.graniteDark, 'ashlar');
      }
    }
  }
}

function buildWroughtIronHood(grid, cx, cz) {
  // Solid iron mounting saddle plate y 55..57 bonding cage posts to obelisk
  grid.box(cx - 4, 55, cz - 4, cx + 4, 55, cz + 4, STONE_COLORS.ironBody, 'iron');
  grid.box(cx - 5, 56, cz - 5, cx + 5, 56, cz + 5, STONE_COLORS.ironEdge, 'iron');
  grid.box(cx - 4, 57, cz - 4, cx + 4, 57, cz + 4, STONE_COLORS.ironBody, 'iron');

  // Corner iron straps anchoring down onto the obelisk shoulders
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      grid.box(cx + sx * 4, 51, cz + sz * 3, cx + sx * 4, 55, cz + sz * 3, STONE_COLORS.ironBody, 'iron');
      grid.set(cx + sx * 4, 52, cz + sz * 3, STONE_COLORS.brassPin, 'brass');
    }
  }

  // Open recessed iron oil-lantern cage y 57..68
  for (let y = 57; y <= 68; y++) {
    const r = y >= 65 ? 5 : 4;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onOuter = ax === r || az === r;
        const corner = ax === r && az === r;
        if (corner || (onOuter && (y === 57 || y === 65 || y === 68))) {
          grid.set(cx + dx, y, cz + dz, y === 68 ? STONE_COLORS.ironEdge : STONE_COLORS.ironBody, 'iron');
        } else if (y === 65 && (ax === 4 || az === 4) && ax <= 4 && az <= 4) {
          // Overlap step collar bonding lower r=4 cage to upper r=5 hood seat
          grid.set(cx + dx, y, cz + dz, STONE_COLORS.ironBody, 'iron');
        } else if (onOuter && y > 57 && y < 68) {
          // Recessed protective iron bar on side edges, translucent amber pane inside
          const isBar = (ax === 2 || az === 2) && y % 5 === 0;
          if (isBar) {
            grid.set(cx + dx, y, cz + dz, STONE_COLORS.ironBody, 'iron');
          } else {
            grid.set(cx + dx, y, cz + dz, STONE_COLORS.amberGlass, 'glass');
          }
        }
      }
    }
  }

  // Warm oil burner dish, grounded wick stem, and glowing amber flame
  grid.box(cx - 2, 57, cz - 2, cx + 2, 58, cz + 2, STONE_COLORS.brassPin, 'brass');
  grid.box(cx, 58, cz, cx, 60, cz, STONE_COLORS.ironBody, 'iron');
  grid.ellipsoid(cx, 62.5, cz, 1.9, 2.7, 1.9, STONE_COLORS.amberGlow, 'emissive_rune');
  grid.ellipsoid(cx, 62.5, cz, 1.0, 1.4, 1.0, STONE_COLORS.amberHot, 'emissive_rune');

  // Heavy overhanging wrought-iron hood y 69..75
  const hoodRows = [
    { y: 69, rx: 7, rz: 7, col: STONE_COLORS.ironBody },
    { y: 70, rx: 6, rz: 6, col: STONE_COLORS.ironEdge },
    { y: 71, rx: 5, rz: 5, col: STONE_COLORS.ironBody },
    { y: 72, rx: 4, rz: 4, col: STONE_COLORS.ironEdge },
    { y: 73, rx: 3, rz: 3, col: STONE_COLORS.ironBody },
    { y: 74, rx: 2, rz: 2, col: STONE_COLORS.ironEdge },
  ];
  for (const row of hoodRows) {
    for (let dx = -row.rx; dx <= row.rx; dx++) {
      for (let dz = -row.rz; dz <= row.rz; dz++) {
        if (Math.abs(dx) === row.rx && Math.abs(dz) === row.rz && row.rx >= 4) continue;
        grid.set(cx + dx, row.y, cz + dz, row.col, 'iron');
      }
    }
  }

  // Chimney cap and hanging ring finial y 75..79 (~2.0m tall at 0.025m/voxel)
  grid.box(cx - 1, 75, cz - 1, cx + 1, 76, cz + 1, STONE_COLORS.ironBody, 'iron');
  grid.set(cx, 77, cz, STONE_COLORS.brassPin, 'brass');
  grid.set(cx - 1, 78, cz, STONE_COLORS.ironEdge, 'iron');
  grid.set(cx + 1, 78, cz, STONE_COLORS.ironEdge, 'iron');
  grid.set(cx, 79, cz, STONE_COLORS.ironEdge, 'iron');
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(36, 84, 36, {
    voxelSizeMeters,
    materialKeys: ['soil', 'stone', 'ashlar', 'foliage', 'iron', 'brass', 'glass', 'emissive_rune'],
  });
  const cx = 18;
  const cz = 18;

  laySoilAndCobbleSkirt(grid, cx, cz);
  sculptMilestoneObelisk(grid, cx, cz);
  buildWroughtIronHood(grid, cx, cz);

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
