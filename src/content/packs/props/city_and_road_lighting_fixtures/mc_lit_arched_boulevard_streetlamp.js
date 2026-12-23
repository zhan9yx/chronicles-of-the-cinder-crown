/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_arched_boulevard_streetlamp.js
 * Grand double-scroll boulevard streetlamp on chamfered limestone (ashlar) plinth
 * with twin arched iron arms and two hanging lanterns.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_arched_boulevard_streetlamp';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = [];

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_left',
    position: Object.freeze([-0.6, 3.0875, 0]),
    colorHex: '#ffbf66',
    radiusM: 8.5,
    energy: 2.3,
    flickerMode: 'gentle_flame',
  }),
  Object.freeze({
    id: 'lantern_right',
    position: Object.freeze([0.6, 3.0875, 0]),
    colorHex: '#ffbf66',
    radiusM: 8.5,
    energy: 2.3,
    flickerMode: 'gentle_flame',
  }),
]);

const PALETTE = Object.freeze({
  stoneSkirt: 0x5d6166,
  ashlarWarm: 0xc2b7a3,
  ashlarShade: 0xa49986,
  ashlarTrim: 0xd4c9b4,
  ironBase: 0x24282e,
  ironShaft: 0x333840,
  ironHighlight: 0x4b535e,
  brassGold: 0xc49543,
  copperRoof: 0x6f5542,
  glassCool: 0xe2f0ff,
  runeWarm: 0xffc65e,
  runeBright: 0xfff3bc,
});

function noise(x, y, z, seed = 3) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function chamferSquare(dx, dz, half, cut) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= half && az <= half && (ax + az) <= (half * 2 - cut);
}

function buildHangingBoulevardLantern(grid, lx, cz, topY) {
  // Hanger neck directly below arm tip
  for (let dy = 0; dy <= 2; dy += 1) {
    grid.box(lx - 1, topY - dy, cz - 1, lx + 1, topY - dy, cz + 1, PALETTE.brassGold, 'brass');
  }
  const hoodBase = topY - 8;
  for (let y = hoodBase; y <= topY - 3; y += 1) {
    const t = (y - hoodBase) / 5;
    const half = Math.max(1, Math.round(5.6 - t * 3.8));
    const cut = half >= 4 ? 2 : 1;
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        if (chamferSquare(dx, dz, half, cut)) {
          const mat = y >= topY - 4 ? 'brass' : 'forged_metal';
          const col = y >= topY - 4 ? PALETTE.copperRoof : (y === hoodBase ? PALETTE.ironBase : PALETTE.ironShaft);
          grid.set(lx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // Lantern collar rim
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (chamferSquare(dx, dz, 4, 2)) {
        grid.set(lx + dx, hoodBase - 1, cz + dz, PALETTE.brassGold, 'brass');
      }
    }
  }

  // Lantern glass body & iron cage corners (12 voxels tall)
  const glassTop = hoodBase - 2;
  const glassBot = glassTop - 10;
  for (let y = glassBot; y <= glassTop; y += 1) {
    const t = (y - glassBot) / 10;
    const outer = t < 0.35 ? 3 : 4;
    const inner = outer - 1;
    const cut = outer === 4 ? 2 : 1;
    for (let dz = -outer; dz <= outer; dz += 1) {
      for (let dx = -outer; dx <= outer; dx += 1) {
        if (chamferSquare(dx, dz, outer, cut) && !chamferSquare(dx, dz, inner, Math.max(0, cut - 1))) {
          const isCorner = (Math.abs(dx) >= outer - 1 && Math.abs(dz) >= outer - 1);
          const isMidBand = y === glassBot + 5;
          if (isCorner || isMidBand) {
            grid.set(lx + dx, y, cz + dz, PALETTE.ironBase, 'forged_metal');
          } else {
            grid.set(lx + dx, y, cz + dz, PALETTE.glassCool, 'glass');
          }
        }
      }
    }
  }

  // Bright emissive_rune core inside (connected to base cup & collar rim)
  for (let y = glassBot; y <= glassTop; y += 1) {
    const r = (y >= glassBot + 3 && y <= glassTop - 3) ? 2 : 1;
    const col = (y >= glassBot + 3 && y <= glassTop - 3) ? PALETTE.runeBright : PALETTE.runeWarm;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
          grid.set(lx + dx, y, cz + dz, col, 'emissive_rune');
        }
      }
    }
  }

  // Bottom brass bowl & drop finial
  for (let dy = 1; dy <= 5; dy += 1) {
    const y = glassBot - dy;
    const half = dy === 1 ? 3 : dy === 2 ? 2 : 1;
    if (dy <= 3) {
      grid.box(lx - half, y, cz - half, lx + half, y, cz + half, dy === 1 ? PALETTE.brassGold : PALETTE.ironBase, dy === 1 ? 'brass' : 'forged_metal');
    } else {
      grid.set(lx, y, cz, PALETTE.brassGold, 'brass');
    }
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 72;
  const dimY = 176;
  const dimZ = 36;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'glass', 'emissive_rune'],
  });

  const cx = 35;
  const cz = 17;

  // 1. Chamfered limestone (ashlar) plinth (y = 0..27)
  for (let y = 0; y <= 27; y += 1) {
    let half = 9;
    let cut = 3;
    let mat = 'ashlar';
    let col = PALETTE.ashlarWarm;

    if (y <= 4) {
      half = 10;
      cut = 3;
      mat = 'stone';
      col = PALETTE.stoneSkirt;
    } else if (y <= 7) {
      half = 9;
      cut = 3;
      col = PALETTE.ashlarTrim;
    } else if (y <= 21) {
      half = 7;
      cut = 2;
      col = PALETTE.ashlarWarm;
    } else if (y <= 24) {
      half = 8;
      cut = 2;
      col = PALETTE.ashlarTrim;
    } else {
      half = 6;
      cut = 2;
      col = PALETTE.stoneSkirt;
      mat = 'stone';
    }

    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        if (chamferSquare(dx, dz, half, cut)) {
          const isPanelRecess = y >= 10 && y <= 19 && ((Math.abs(dx) === half && Math.abs(dz) <= 3) || (Math.abs(dz) === half && Math.abs(dx) <= 3));
          const c = isPanelRecess ? PALETTE.ashlarShade : col;
          grid.set(cx + dx, y, cz + dz, shadeColorHex(c, 0.93 + noise(dx, y, dz, 31) * 0.12), mat);
        }
      }
    }
  }

  // Iron pedestal socket (y = 28..35)
  for (let y = 28; y <= 35; y += 1) {
    const half = y <= 30 ? 5 : y <= 33 ? 4 : 3;
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        if (chamferSquare(dx, dz, half, 2)) {
          grid.set(cx + dx, y, cz + dz, y === 31 ? PALETTE.ironHighlight : PALETTE.ironBase, 'forged_metal');
        }
      }
    }
  }

  // 2. Central tapered boulevard column (y = 36..126)
  for (let y = 36; y <= 126; y += 1) {
    const t = (y - 36) / 90;
    let rad = 3.1 - t * 1.1;
    let mat = 'iron';
    let col = PALETTE.ironShaft;
    if (y === 46 || y === 47 || y === 78 || y === 79 || y === 108 || y === 109 || y === 124 || y === 125) {
      rad += 1.05;
      mat = 'forged_metal';
      col = PALETTE.ironHighlight;
    } else if (y === 48 || y === 80 || y === 110 || y === 126) {
      rad += 0.7;
      mat = 'brass';
      col = PALETTE.brassGold;
    }
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(cx + dx, y, cz + dz, shadeColorHex(col, 0.94 + noise(dx, y, dz, 41) * 0.1), mat);
        }
      }
    }
  }

  // Central ornamental crown spire (y = 127..167)
  for (let y = 127; y <= 167; y += 1) {
    if (y >= 150 && y <= 156) {
      const dr = 1 - Math.abs(y - 153) / 4;
      const rad = 1.1 + dr * 1.4;
      const r = Math.ceil(rad);
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dz * dz <= rad * rad) {
            grid.set(cx + dx, y, cz + dz, PALETTE.brassGold, 'brass');
          }
        }
      }
    } else {
      const rad = y < 140 ? 1.4 : y < 150 ? 1.0 : y < 162 ? 0.8 : 0.4;
      const r = Math.ceil(rad);
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dz * dz <= rad * rad) {
            grid.set(cx + dx, y, cz + dz, y > 162 ? PALETTE.brassGold : PALETTE.ironBase, y > 162 ? 'brass' : 'forged_metal');
          }
        }
      }
    }
  }

  // 3. Twin arched iron arms & double-scroll brackets
  for (const side of [-1, 1]) {
    const lx = cx + side * 24;
    const mainArm = [
      { x: cx, y: 122, z: cz, rx: 1.4, ry: 1.4, rz: 1.4 },
      { x: cx + side * 5, y: 134, z: cz, rx: 1.25, ry: 1.25, rz: 1.25 },
      { x: cx + side * 12, y: 144, z: cz, rx: 1.15, ry: 1.15, rz: 1.15 },
      { x: cx + side * 19, y: 146, z: cz, rx: 1.05, ry: 1.05, rz: 1.05 },
      { x: lx, y: 140, z: cz, rx: 1.0, ry: 1.0, rz: 1.0 },
    ];
    grid.sculptTaperedSpine(mainArm, {
      matKey: 'forged_metal',
      color: PALETTE.ironBase,
      stepsPerSeg: 14,
    });

    const upperScroll = [
      { x: cx, y: 108, z: cz, rx: 0.9, ry: 0.9, rz: 0.9 },
      { x: cx + side * 7, y: 116, z: cz, rx: 0.8, ry: 0.8, rz: 0.8 },
      { x: cx + side * 12, y: 128, z: cz, rx: 0.75, ry: 0.75, rz: 0.75 },
      { x: cx + side * 11, y: 140, z: cz, rx: 0.75, ry: 0.75, rz: 0.75 },
    ];
    grid.sculptTaperedSpine(upperScroll, {
      matKey: 'iron',
      color: PALETTE.ironHighlight,
      stepsPerSeg: 12,
    });

    const lowerVolute = [
      { x: cx + side * 4, y: 112, z: cz, rx: 0.7, ry: 0.7, rz: 0.7 },
      { x: cx + side * 7, y: 120, z: cz, rx: 0.65, ry: 0.65, rz: 0.65 },
      { x: cx + side * 13, y: 122, z: cz, rx: 0.65, ry: 0.65, rz: 0.65 },
      { x: cx + side * 16, y: 128, z: cz, rx: 0.6, ry: 0.6, rz: 0.6 },
    ];
    grid.sculptTaperedSpine(lowerVolute, {
      matKey: 'brass',
      color: PALETTE.brassGold,
      stepsPerSeg: 10,
    });

    // Hanging grand lantern
    buildHangingBoulevardLantern(grid, lx, cz, 139);
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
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
