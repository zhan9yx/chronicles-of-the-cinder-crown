/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_single_arm_iron_streetlamp.js
 * Curved forged-iron streetlamp on octagonal stone/iron plinth with scrollwork bracket
 * and faceted glass lantern housing an emissive rune core.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_single_arm_iron_streetlamp';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = [];

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_main',
    position: Object.freeze([0.3, 2.7253, 0]),
    colorHex: '#ffb85c',
    radiusM: 7.5,
    energy: 2.2,
    flickerMode: 'gentle_flame',
  }),
]);

const PALETTE = Object.freeze({
  stoneDark: 0x4b5158,
  stoneMid: 0x626970,
  ashlarLight: 0x858a8e,
  ironDark: 0x26292e,
  ironMid: 0x353a42,
  forgedEdge: 0x474e58,
  brassTrim: 0xb88b42,
  copperCap: 0x7c5a44,
  copperPatina: 0x5c7f72,
  glassTint: 0xdbeeff,
  runeCore: 0xffc864,
  runeHot: 0xfff0b0,
});

function octagonMask(dx, dz, radius, bevel = 1.42) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= radius && az <= radius && (ax + az) <= radius * bevel;
}

function hashTone(x, y, z, seed = 7) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function fillOctagonLayer(grid, cx, cz, y, radius, colorFn, matKey, bevel = 1.42) {
  const r = Math.ceil(radius);
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (octagonMask(dx, dz, radius, bevel)) {
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        const col = typeof colorFn === 'function' ? colorFn(vx, y, vz, dx, dz) : colorFn;
        grid.set(vx, y, vz, col, matKey);
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 48;
  const dimY = 148;
  const dimZ = 32;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'glass', 'emissive_rune'],
  });

  const cx = 14;
  const cz = 15;

  // 1. Octagonal stone and ashlar stepped plinth (y = 0..17)
  for (let y = 0; y <= 17; y += 1) {
    let rad = 7.4;
    let mat = 'stone';
    let baseCol = PALETTE.stoneDark;
    if (y <= 3) {
      rad = 7.6;
      baseCol = PALETTE.stoneDark;
    } else if (y <= 5) {
      rad = 6.6;
      mat = 'ashlar';
      baseCol = PALETTE.stoneMid;
    } else if (y <= 13) {
      rad = 5.4;
      mat = 'ashlar';
      baseCol = PALETTE.ashlarLight;
    } else if (y <= 15) {
      rad = 6.0;
      mat = 'stone';
      baseCol = PALETTE.stoneMid;
    } else {
      rad = 5.0;
      mat = 'stone';
      baseCol = PALETTE.stoneDark;
    }
    fillOctagonLayer(
      grid,
      cx,
      cz,
      y,
      rad,
      (x, yy, z) => shadeColorHex(baseCol, 0.92 + hashTone(x, yy, z, 11) * 0.14),
      mat
    );
  }

  // Iron base flange and corner anchor bolts (y = 18..25)
  for (let y = 18; y <= 25; y += 1) {
    const rad = y <= 19 ? 4.4 : y <= 22 ? 3.5 : 2.8;
    fillOctagonLayer(
      grid,
      cx,
      cz,
      y,
      rad,
      (x, yy, z) => shadeColorHex(y === 22 ? PALETTE.forgedEdge : PALETTE.ironDark, 0.95 + hashTone(x, yy, z, 19) * 0.1),
      'forged_metal'
    );
  }
  const boltOffsets = [
    [-3, -2], [3, -2], [-3, 2], [3, 2],
    [-2, -3], [2, -3], [-2, 3], [2, 3],
  ];
  for (const [bx, bz] of boltOffsets) {
    grid.set(cx + bx, 20, cz + bz, PALETTE.brassTrim, 'brass');
  }

  // 2. Tapered forged-iron shaft with decorative collar rings (y = 26..96)
  for (let y = 26; y <= 96; y += 1) {
    const t = (y - 26) / 70;
    let rad = 2.4 - t * 0.9;
    let col = PALETTE.ironMid;
    let mat = 'iron';

    if (y === 34 || y === 35 || y === 58 || y === 59 || y === 82 || y === 83 || y === 94 || y === 95) {
      rad += 0.95;
      col = PALETTE.forgedEdge;
      mat = 'forged_metal';
    } else if (y === 60 || y === 96) {
      rad += 0.65;
      col = PALETTE.brassTrim;
      mat = 'brass';
    }

    fillOctagonLayer(
      grid,
      cx,
      cz,
      y,
      rad,
      (x, yy, z, dx, dz) => {
        const flute = (Math.abs(dx) === Math.abs(dz) && y > 36 && y < 81) ? 0.88 : 1.02;
        return shadeColorHex(col, flute * (0.94 + hashTone(x, yy, z, 23) * 0.1));
      },
      mat
    );
  }

  // Top shaft spear finial behind the gooseneck (y = 97..110)
  for (let y = 97; y <= 104; y += 1) {
    const rad = y <= 99 ? 1.55 : y <= 102 ? 1.15 : 0.7;
    fillOctagonLayer(grid, cx, cz, y, rad, PALETTE.ironDark, 'forged_metal');
  }
  grid.set(cx, 105, cz, PALETTE.brassTrim, 'brass');
  grid.set(cx, 106, cz, PALETTE.brassTrim, 'brass');
  grid.set(cx, 107, cz, PALETTE.copperCap, 'brass');
  grid.set(cx, 108, cz, PALETTE.brassTrim, 'brass');

  // 3. Swept gooseneck iron arm curving to lantern center (lx = 36, cz = 15)
  const lx = 36;
  const armPoints = [
    { x: cx, y: 95, z: cz, rx: 1.35, ry: 1.35, rz: 1.35 },
    { x: cx + 2, y: 106, z: cz, rx: 1.25, ry: 1.25, rz: 1.25 },
    { x: cx + 6, y: 118, z: cz, rx: 1.15, ry: 1.15, rz: 1.15 },
    { x: cx + 12, y: 127, z: cz, rx: 1.05, ry: 1.05, rz: 1.05 },
    { x: cx + 18, y: 130, z: cz, rx: 1.0, ry: 1.0, rz: 1.0 },
    { x: lx, y: 127, z: cz, rx: 0.95, ry: 0.95, rz: 0.95 },
    { x: lx, y: 122, z: cz, rx: 0.9, ry: 0.9, rz: 0.9 },
  ];
  grid.sculptTaperedSpine(armPoints, {
    matKey: 'forged_metal',
    color: PALETTE.ironDark,
    stepsPerSeg: 14,
  });

  // Scrollwork bracket connecting shaft to gooseneck arm
  const bracePoints = [
    { x: cx, y: 80, z: cz, rx: 0.85, ry: 0.85, rz: 0.85 },
    { x: cx + 4, y: 86, z: cz, rx: 0.75, ry: 0.75, rz: 0.75 },
    { x: cx + 9, y: 96, z: cz, rx: 0.7, ry: 0.7, rz: 0.7 },
    { x: cx + 12, y: 108, z: cz, rx: 0.7, ry: 0.7, rz: 0.7 },
    { x: cx + 11, y: 121, z: cz, rx: 0.75, ry: 0.75, rz: 0.75 },
  ];
  grid.sculptTaperedSpine(bracePoints, {
    matKey: 'iron',
    color: PALETTE.forgedEdge,
    stepsPerSeg: 12,
  });

  // Inner C-scroll curl volute under the arch
  const curlPoints = [
    { x: cx + 6, y: 92, z: cz, rx: 0.65, ry: 0.65, rz: 0.65 },
    { x: cx + 4, y: 98, z: cz, rx: 0.6, ry: 0.6, rz: 0.6 },
    { x: cx + 7, y: 103, z: cz, rx: 0.6, ry: 0.6, rz: 0.6 },
    { x: cx + 11, y: 101, z: cz, rx: 0.6, ry: 0.6, rz: 0.6 },
  ];
  grid.sculptTaperedSpine(curlPoints, {
    matKey: 'brass',
    color: PALETTE.brassTrim,
    stepsPerSeg: 10,
  });

  // 4. Hanging faceted lantern (centered at lx = 36, cz = 15, y = 98..122)
  // Hanger neck & copper dome cap
  fillOctagonLayer(grid, lx, cz, 121, 1.3, PALETTE.brassTrim, 'brass');
  fillOctagonLayer(grid, lx, cz, 120, 2.0, PALETTE.copperPatina, 'brass');
  fillOctagonLayer(grid, lx, cz, 119, 2.8, PALETTE.copperCap, 'brass');
  fillOctagonLayer(grid, lx, cz, 118, 3.8, PALETTE.ironDark, 'forged_metal');
  fillOctagonLayer(grid, lx, cz, 117, 4.9, PALETTE.ironMid, 'forged_metal');
  fillOctagonLayer(grid, lx, cz, 116, 5.6, PALETTE.forgedEdge, 'forged_metal');
  fillOctagonLayer(grid, lx, cz, 115, 5.9, PALETTE.ironDark, 'forged_metal');

  // Brass rim below hood
  fillOctagonLayer(grid, lx, cz, 114, 4.5, PALETTE.brassTrim, 'brass');

  // Faceted glass body with forged-iron corner mullions (y = 104..113)
  for (let y = 104; y <= 113; y += 1) {
    const t = (y - 104) / 9;
    const outerR = 3.2 + t * 1.15;
    const innerR = outerR - 0.9;
    const r = Math.ceil(outerR);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octagonMask(dx, dz, outerR, 1.4) && !octagonMask(dx, dz, innerR, 1.4)) {
          const isCorner = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && (Math.abs(dx) >= 2 || Math.abs(dz) >= 2);
          const isBand = y === 108;
          if (isCorner || isBand) {
            grid.set(lx + dx, y, cz + dz, PALETTE.ironDark, 'forged_metal');
          } else {
            grid.set(lx + dx, y, cz + dz, PALETTE.glassTint, 'glass');
          }
        }
      }
    }
  }

  // Glowing emissive_rune flame core (y = 105..112)
  for (let y = 105; y <= 112; y += 1) {
    const rad = y === 105 || y === 112 ? 1.2 : y === 106 || y === 111 ? 1.65 : 2.0;
    const coreCol = (y >= 107 && y <= 110) ? PALETTE.runeHot : PALETTE.runeCore;
    fillOctagonLayer(grid, lx, cz, y, rad, coreCol, 'emissive_rune');
  }

  // Lantern bottom cup & brass drop finial (y = 99..103)
  fillOctagonLayer(grid, lx, cz, 103, 3.3, PALETTE.brassTrim, 'brass');
  fillOctagonLayer(grid, lx, cz, 102, 2.5, PALETTE.ironDark, 'forged_metal');
  fillOctagonLayer(grid, lx, cz, 101, 1.6, PALETTE.ironMid, 'forged_metal');
  fillOctagonLayer(grid, lx, cz, 100, 0.9, PALETTE.brassTrim, 'brass');
  grid.set(lx, 99, cz, PALETTE.brassTrim, 'brass');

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
