import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_crossroads_notice_board_lamp';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

// Lantern center in grid coords: (32, 70, 29)
// With pivotOrigin: 'feet_bottom_center' on grid (64, 90, 36) at 0.03125m/voxel:
// X offset = (32 - 32) * 0.03125 = 0.0
// Y offset = 70 * 0.03125 = 2.1875
// Z offset = (29 - 18) * 0.03125 = 0.34375
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'lantern_socket_0',
    position: Object.freeze([0.0, 2.1875, 0.34375]),
    color: '#ffbe66',
    intensity: 1.5,
    range: 7.0,
    type: 'point',
  }),
]);

const MAT_KEYS = ['stone', 'ashlar', 'timber', 'tile', 'forged_metal', 'brass', 'iron', 'fabric', 'glass', 'emissive_rune'];

function boardHash(a, b, c) {
  let v = Math.imul(a + 7, 19349663) ^ Math.imul(b + 23, 83492791) ^ Math.imul(c + 41, 73856093);
  v = Math.imul(v ^ (v >>> 13), 2246822519);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967295;
}

function pinParchmentNote(grid, x0, y0, x1, y1, zFace, normalDir, paperHex, tackMat) {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      const n = boardHash(x, y, zFace);
      const isInkRow = (y - y0) % 3 === 1 && x > x0 + 1 && x < x1 - 1 && (y < y1 - 1);
      const isTitle = y === y1 - 2 && x > x0 + 1 && x < x1 - 1;
      const col = isTitle
        ? '#5b4836'
        : isInkRow && (x + y) % 5 !== 0
          ? '#6f5c48'
          : shadeColorHex(paperHex, 0.94 + n * 0.10);
      grid.set(x, y, zFace, col, 'fabric');
    }
  }
  // Pin tack centered near top of notice
  const tx = Math.round((x0 + x1) / 2);
  grid.set(tx, y1 - 1, zFace + normalDir, '#b9934c', tackMat);
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(64, 90, 36, {
    voxelSizeMeters,
    materialKeys: MAT_KEYS,
  });

  const cx = 32;
  const cz = 16; // Slightly back-centered so front wrought-iron lamp bracket projects cleanly forward (+Z)
  const leftPostX = 12;
  const rightPostX = 50;

  // 1. Grounded stone threshold plinth & heavy stone-footed post collars
  grid.box(7, 0, cz - 5, 57, 3, cz + 5, '#7c776d', 'stone');
  for (const px of [leftPostX, rightPostX]) {
    for (let x = px - 3; x <= px + 5; x++) {
      for (let z = cz - 5; z <= cz + 5; z++) {
        for (let y = 0; y <= 10; y++) {
          const n = boardHash(x, y, z);
          const taper = y > 7 ? (x === px - 3 || x === px + 5 || z === cz - 5 || z === cz + 5) : false;
          if (taper) continue;
          const isCap = y === 10 || y === 9;
          grid.set(x, y, z, shadeColorHex(isCap ? '#a09887' : '#807a6f', 0.90 + n * 0.16), isCap ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // 2. Twin heavy upright timber posts with iron strap bands
  for (const px of [leftPostX, rightPostX]) {
    grid.box(px - 1, 9, cz - 2, px + 3, 68, cz + 2, '#5a3d24', 'timber');
    for (const bandY of [18, 42, 62]) {
      grid.box(px - 2, bandY, cz - 3, px + 4, bandY + 1, cz + 3, '#3b4047', 'iron');
    }
  }

  // Heavy lower crossbeam & upper header beam
  grid.box(leftPostX - 2, 26, cz - 2, rightPostX + 4, 29, cz + 2, '#4d331d', 'timber');
  grid.box(leftPostX - 3, 60, cz - 3, rightPostX + 5, 64, cz + 3, '#4d331d', 'timber');

  // Decorative knee braces under upper header beam
  grid.sculptCapsule([leftPostX + 3, 50, cz], [leftPostX + 11, 61, cz], 1.1, 1.0, { color: '#5c3f26', mat: 'timber' });
  grid.sculptCapsule([rightPostX - 1, 50, cz], [rightPostX - 9, 61, cz], 1.1, 1.0, { color: '#5c3f26', mat: 'timber' });

  // 3. Recessed horizontal-plank notice backboard framed on both front and back
  for (let x = leftPostX + 3; x <= rightPostX - 1; x++) {
    for (let y = 29; y <= 60; y++) {
      const plankSeam = y % 5 === 0;
      const n = boardHash(x, y, cz);
      const col = plankSeam ? '#49311c' : shadeColorHex('#6f4f32', 0.90 + n * 0.14);
      grid.set(x, y, cz - 1, col, 'timber');
      grid.set(x, y, cz, col, 'timber');
      grid.set(x, y, cz + 1, col, 'timber');
    }
  }

  // Outer molding frame around notice board
  grid.box(leftPostX + 3, 29, cz + 2, rightPostX - 1, 30, cz + 2, '#4a311c', 'timber');
  grid.box(leftPostX + 3, 59, cz + 2, rightPostX - 1, 60, cz + 2, '#4a311c', 'timber');
  grid.box(leftPostX + 3, 29, cz - 2, rightPostX - 1, 30, cz - 2, '#4a311c', 'timber');
  grid.box(leftPostX + 3, 59, cz - 2, rightPostX - 1, 60, cz - 2, '#4a311c', 'timber');

  // 4. Crisp pinned parchment notices on FRONT (+Z)
  pinParchmentNote(grid, 17, 45, 25, 56, cz + 2, 1, '#efe4c8', 'brass');
  pinParchmentNote(grid, 28, 42, 36, 55, cz + 2, 1, '#e6d7b5', 'brass');
  pinParchmentNote(grid, 39, 46, 46, 56, cz + 2, 1, '#f3ebd4', 'brass');
  pinParchmentNote(grid, 19, 32, 27, 42, cz + 2, 1, '#e8dab9', 'brass');
  pinParchmentNote(grid, 31, 32, 43, 40, cz + 2, 1, '#f0e5cb', 'brass');

  // Also pin notices on BACK (-Z) so the reverse view is richly detailed
  pinParchmentNote(grid, 18, 44, 29, 55, cz - 2, -1, '#ebe0c2', 'brass');
  pinParchmentNote(grid, 34, 41, 45, 54, cz - 2, -1, '#e4d5b2', 'brass');
  pinParchmentNote(grid, 24, 32, 37, 40, cz - 2, -1, '#f2e8d0', 'brass');

  // 5. Pitched shingled gable rain-hood roof (tile) protecting the notice board
  const tilePal = ['#454c54', '#505760', '#3e444c', '#596069'];
  const roofX0 = 5;
  const roofX1 = 59;
  const roofBaseY = 64;
  const roofHalfDepth = 11;

  for (let x = roofX0; x <= roofX1; x++) {
    for (let dz = -roofHalfDepth; dz <= roofHalfDepth; dz++) {
      const slopeY = roofBaseY + (roofHalfDepth - Math.abs(dz)) * 1.15;
      const yInt = Math.round(slopeY);
      const n = boardHash(x, yInt, cz + dz);
      const shadeCol = tilePal[Math.floor((x / 3 + Math.abs(dz) / 2 + n * 2)) % tilePal.length];
      grid.set(x, yInt, cz + dz, shadeColorHex(shadeCol, 0.90 + n * 0.16), 'tile');
      grid.set(x, yInt + 1, cz + dz, shadeColorHex(shadeCol, 0.96 + n * 0.14), 'tile');
      if (Math.abs(dz) % 3 === 1) {
        grid.set(x, yInt + 2, cz + dz, shadeColorHex(shadeCol, 0.88 + n * 0.12), 'tile');
      }
      // Solid gable end bargeboards
      if (x === roofX0 || x === roofX1) {
        grid.set(x, yInt - 1, cz + dz, '#422c19', 'timber');
      }
    }
    // Fill gable triangle under roof ends
    if (x === leftPostX + 1 || x === rightPostX + 1) {
      for (let dz = -8; dz <= 8; dz++) {
        const yTop = Math.round(roofBaseY + (roofHalfDepth - Math.abs(dz)) * 1.15);
        for (let y = roofBaseY; y < yTop; y++) {
          grid.set(x, y, cz + dz, '#624429', 'timber');
        }
      }
    }
  }
  // Ridge cap timber + brass end finials
  const ridgeY = Math.round(roofBaseY + roofHalfDepth * 1.15) + 2;
  grid.box(roofX0 - 1, ridgeY, cz - 1, roofX1 + 1, ridgeY + 1, cz + 1, '#3d2917', 'timber');
  grid.box(roofX0 - 1, ridgeY + 2, cz - 1, roofX0, ridgeY + 4, cz + 1, '#c59e4f', 'brass');
  grid.box(roofX1, ridgeY + 2, cz - 1, roofX1 + 1, ridgeY + 4, cz + 1, '#c59e4f', 'brass');

  // 6. Overhead wrought-iron scroll bracket extending forward from front ridge/header
  const lampZ = 29;
  const lampY = 70;
  // Bracket mounting plate at header/gable face (front face)
  grid.box(cx - 1, 74, cz + 2, cx + 1, 78, cz + 3, '#33373d', 'forged_metal');
  // Main horizontal cantilevered iron arm
  grid.box(cx - 1, 76, cz + 3, cx + 1, 77, lampZ + 1, '#393e45', 'forged_metal');
  // Angled support scroll strut under arm
  grid.sculptCapsule([cx, 66, cz + 5], [cx, 76, lampZ - 3], 0.85, 0.75, { color: '#393e45', mat: 'forged_metal' });
  // Small vertical suspension chain
  grid.box(cx, 74, lampZ, cx, 75, lampZ, '#4a5058', 'iron');

  // 7. Hanging lantern with forged-metal cage, brass cap, glass panes, warm emissive_rune core
  // Brass lantern finial & dome cap
  grid.set(cx, 74, lampZ, '#c7a04e', 'brass');
  grid.box(cx - 2, 73, lampZ - 2, cx + 2, 73, lampZ + 2, '#b99345', 'brass');
  grid.box(cx - 3, 72, lampZ - 3, cx + 3, 72, lampZ + 3, '#393e45', 'forged_metal');

  // Corner iron cage bars (Y: 66..71)
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      grid.box(cx + dx, 66, lampZ + dz, cx + dx, 71, lampZ + dz, '#33373d', 'forged_metal');
    }
  }
  // Translucent glass shell (Y: 67..71)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const onWall = Math.abs(dx) === 2 || Math.abs(dz) === 2;
      if (onWall) {
        for (let y = 67; y <= 71; y++) {
          grid.set(cx + dx, y, lampZ + dz, '#ffd98f', 'glass');
        }
      }
    }
  }
  // Warm glowing emissive_rune core inside glass cage
  grid.box(cx - 1, 68, lampZ - 1, cx + 1, 70, lampZ + 1, '#ffcf6b', 'emissive_rune');
  grid.set(cx, 71, lampZ, '#ffe59c', 'emissive_rune');

  // Iron base dish
  grid.box(cx - 3, 66, lampZ - 3, cx + 3, 66, lampZ + 3, '#393e45', 'forged_metal');
  grid.box(cx - 1, 65, lampZ - 1, cx + 1, 65, lampZ + 1, '#b99345', 'brass');

  grid.pruneFloatingVoxels({ anchorY0: true });

  return buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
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
