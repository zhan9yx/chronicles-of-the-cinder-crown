import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_hay_wain_roadside_cart';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MAT_KEYS = ['timber', 'iron', 'forged_metal', 'foliage', 'fabric', 'stone'];

function wheelNoise(x, y, z) {
  let k = Math.imul(x + 11, 1597334677) ^ Math.imul(y + 29, 3812015801) ^ Math.imul(z + 43, 2798796415);
  k = Math.imul(k ^ (k >>> 16), 2146121005);
  return ((k ^ (k >>> 15)) >>> 0) / 4294967295;
}

function drawSpokedWheel(grid, cx, cy, cz, radius, width) {
  const z0 = Math.round(cz - width / 2);
  const z1 = z0 + width - 1;

  // Outer iron tire + wooden felloe rim
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= radius + 0.35 && dist >= radius - 0.85) {
        for (let z = z0; z <= z1; z++) {
          const ironHex = shadeColorHex('#3c4047', 0.90 + wheelNoise(cx + dx, cy + dy, z) * 0.16);
          grid.set(cx + dx, cy + dy, z, ironHex, 'iron');
        }
      } else if (dist < radius - 0.85 && dist >= radius - 2.6) {
        for (let z = z0; z <= z1; z++) {
          const rimHex = shadeColorHex('#6e4c2e', 0.88 + wheelNoise(cx + dx, cy + dy, z) * 0.18);
          grid.set(cx + dx, cy + dy, z, rimHex, 'timber');
        }
      }
    }
  }

  // Heavy central timber hub + iron axle cap
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      if (Math.hypot(dx, dy) <= 3.1) {
        for (let z = z0 - 1; z <= z1 + 1; z++) {
          const isCap = z === z0 - 1 || z === z1 + 1;
          if (isCap && Math.hypot(dx, dy) <= 2.1) {
            grid.set(cx + dx, cy + dy, z, '#454a52', 'forged_metal');
          } else if (!isCap) {
            grid.set(cx + dx, cy + dy, z, shadeColorHex('#5d3e24', 0.92 + wheelNoise(dx, dy, z) * 0.14), 'timber');
          }
        }
      }
    }
  }

  // 8 thick continuous spokes connecting hub to felloe
  const spokeCount = 8;
  const spokeZ = Math.round((z0 + z1) / 2);
  for (let s = 0; s < spokeCount; s++) {
    const ang = (s * Math.PI * 2) / spokeCount;
    grid.sculptCapsule(
      [cx + Math.cos(ang) * 2.2, cy + Math.sin(ang) * 2.2, spokeZ],
      [cx + Math.cos(ang) * (radius - 1.5), cy + Math.sin(ang) * (radius - 1.5), spokeZ],
      1.05,
      0.95,
      { color: '#7c5635', mat: 'timber' },
    );
  }
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(116, 68, 56, {
    voxelSizeMeters,
    materialKeys: MAT_KEYS,
  });

  const zCenter = 28;
  const rearWheelX = 28;
  const frontWheelX = 68;
  const rearR = 14;
  const frontR = 11;
  const wheelZLeft = 8;
  const wheelZRight = 47;

  // 1. Four spoked wheels resting cleanly on y = 0
  drawSpokedWheel(grid, rearWheelX, rearR, wheelZLeft, rearR, 4);
  drawSpokedWheel(grid, rearWheelX, rearR, wheelZRight, rearR, 4);
  drawSpokedWheel(grid, frontWheelX, frontR, wheelZLeft, frontR, 4);
  drawSpokedWheel(grid, frontWheelX, frontR, wheelZRight, frontR, 4);

  // 2. Heavy timber axles & iron wheel-lock brackets
  grid.box(rearWheelX - 2, rearR - 1, wheelZLeft, rearWheelX + 2, rearR + 2, wheelZRight, '#563920', 'timber');
  grid.box(frontWheelX - 2, frontR - 1, wheelZLeft, frontWheelX + 2, frontR + 2, wheelZRight, '#563920', 'timber');

  // Axles risers supporting wagon bed at y = 18
  const bedY = 18;
  grid.box(rearWheelX - 2, rearR + 2, 13, rearWheelX + 2, bedY - 1, 42, '#624227', 'timber');
  grid.box(frontWheelX - 2, frontR + 2, 13, frontWheelX + 2, bedY - 1, 42, '#624227', 'timber');

  // Longitudinal chassis reach beams
  grid.box(14, bedY - 2, 14, 78, bedY - 1, 17, '#4f351e', 'timber');
  grid.box(14, bedY - 2, 38, 78, bedY - 1, 41, '#4f351e', 'timber');
  grid.box(24, frontR, zCenter - 2, frontWheelX + 2, bedY - 2, zCenter + 1, '#4f351e', 'timber');

  // 3. Resting front hitch shafts sloping forward down to wooden rest block at y = 0
  for (const sz of [18, 37]) {
    grid.sculptCapsule(
      [76, bedY - 1, sz],
      [110, 4, sz],
      1.35,
      1.15,
      { color: '#6b492c', mat: 'timber' },
    );
    grid.set(110, 4, sz, '#454a52', 'iron');
    grid.set(111, 4, sz, '#454a52', 'iron');
  }
  // Crossbar whiffletree between hitch shafts
  grid.box(85, 13, 16, 87, 15, 39, '#5e3f25', 'timber');
  // Small iron towing ring at crossbar center
  grid.box(88, 13, zCenter - 1, 89, 15, zCenter + 1, '#40454d', 'forged_metal');
  // Front shaft support chock/prop resting firmly on y = 0
  grid.box(101, 0, 17, 104, 6, 19, '#5b4029', 'timber');
  grid.box(101, 0, 36, 104, 6, 38, '#5b4029', 'timber');

  // 4. Slatted timber wagon bed (X: 11..79, Z: 12..43, Y: bedY..bedY+1)
  for (let x = 11; x <= 79; x++) {
    const seam = x % 5 === 0;
    const baseHex = seam ? '#533821' : '#7a5534';
    for (let z = 12; z <= 43; z++) {
      const n = wheelNoise(x, bedY, z);
      grid.set(x, bedY, z, shadeColorHex(baseHex, 0.90 + n * 0.16), 'timber');
      grid.set(x, bedY + 1, z, shadeColorHex('#825c39', 0.90 + n * 0.14), 'timber');
    }
  }

  // Side ladder stakes, horizontal rails, and iron corner straps
  for (let sx = 12; sx <= 78; sx += 11) {
    for (const sz of [12, 42]) {
      grid.box(sx, bedY + 1, sz, sx + 1, bedY + 15, sz + 1, '#5e3f25', 'timber');
    }
  }
  for (const ry of [bedY + 6, bedY + 11, bedY + 15]) {
    grid.box(12, ry, 12, 79, ry + 1, 13, '#725031', 'timber');
    grid.box(12, ry, 42, 79, ry + 1, 43, '#725031', 'timber');
  }
  // Front & rear headboards
  grid.box(11, bedY + 2, 12, 12, bedY + 14, 43, '#67472a', 'timber');
  grid.box(78, bedY + 2, 12, 79, bedY + 14, 43, '#67472a', 'timber');
  // Iron corner binding straps
  for (const cx of [11, 78]) {
    for (const cz of [12, 42]) {
      grid.box(cx, bedY, cz, cx + 1, bedY + 3, cz + 1, '#3e434a', 'iron');
      grid.box(cx, bedY + 12, cz, cx + 1, bedY + 14, cz + 1, '#3e434a', 'iron');
    }
  }

  // 5. Heaped golden straw & bound hay bale load (foliage + twine bands in fabric)
  const hayTones = ['#d8b24c', '#cca33d', '#e1be5a', '#bf9534'];
  const bales = [
    { x0: 14, y0: bedY + 2, z0: 14, x1: 37, y1: bedY + 16, z1: 41 },
    { x0: 38, y0: bedY + 2, z0: 14, x1: 60, y1: bedY + 16, z1: 41 },
    { x0: 61, y0: bedY + 2, z0: 14, x1: 77, y1: bedY + 15, z1: 41 },
    { x0: 18, y0: bedY + 17, z0: 15, x1: 44, y1: bedY + 28, z1: 40 },
    { x0: 45, y0: bedY + 17, z0: 15, x1: 73, y1: bedY + 27, z1: 40 },
  ];
  for (const b of bales) {
    for (let x = b.x0; x <= b.x1; x++) {
      for (let y = b.y0; y <= b.y1; y++) {
        for (let z = b.z0; z <= b.z1; z++) {
          const n = wheelNoise(x, y, z);
          const isEdge = x === b.x0 || x === b.x1 || y === b.y1 || z === b.z0 || z === b.z1;
          const isTwine = isEdge && (x === b.x0 + 6 || x === b.x1 - 6);
          if (isTwine) {
            grid.set(x, y, z, shadeColorHex('#8f6f47', 0.90 + n * 0.14), 'fabric');
          } else {
            const hex = hayTones[Math.floor(n * hayTones.length) % hayTones.length];
            const lift = y > bedY + 22 ? 1.04 : 0.92;
            grid.set(x, y, z, shadeColorHex(hex, lift + (n - 0.5) * 0.14, 0.04), 'foliage');
          }
        }
      }
    }
  }

  // Softly rounded loose golden hay crown heaped above bales
  for (let x = 19; x <= 70; x++) {
    for (let z = 15; z <= 40; z++) {
      const dx = (x - 45) / 26;
      const dz = (z - zCenter) / 13.5;
      const mound = 1 - dx * dx - dz * dz;
      if (mound > 0) {
        const extraH = Math.round(mound * 7.5 + (wheelNoise(x, 40, z) - 0.4) * 1.6);
        for (let dy = 0; dy < extraH; dy++) {
          const n = wheelNoise(x, bedY + 27 + dy, z);
          grid.set(x, bedY + 27 + dy, z, shadeColorHex('#e0bc56', 0.92 + n * 0.18, 0.04), 'foliage');
        }
      }
    }
  }

  // 6. Arched weathered canvas tarp cover draped cleanly over the main rear/mid cargo
  for (let x = 16; x <= 62; x++) {
    const fold = Math.sin(x * 0.45) * 0.35;
    for (let z = 13; z <= 42; z++) {
      const nz = (z - zCenter) / 14.5;
      if (Math.abs(nz) > 1.04) continue;
      const archY = Math.round(bedY + 37 - nz * nz * 15 + fold);
      // Clear any stray hay voxels above archY - 2 under the tarp so nothing pokes through
      for (let cy = archY + 1; cy < 66; cy++) {
        grid.clear(x, cy, z);
      }
      const isHem = x === 16 || x === 62 || z <= 14 || z >= 41;
      const n = wheelNoise(x, archY, z);
      const canvasHex = isHem
        ? shadeColorHex('#b6a889', 0.88 + n * 0.12)
        : shadeColorHex('#d4c7a9', 0.92 + n * 0.14);
      grid.set(x, archY, z, canvasHex, 'fabric');
      grid.set(x, archY - 1, z, shadeColorHex('#c2b494', 0.86 + n * 0.12), 'fabric');
      // Draped side skirt flaps anchored toward the side rails
      if (z === 13 || z === 42) {
        for (let dy = archY - 1; dy >= bedY + 13; dy--) {
          if (x % 7 !== 0 || dy > bedY + 15) {
            grid.set(x, dy, z, shadeColorHex('#bdb08f', 0.86 + wheelNoise(x, dy, z) * 0.12), 'fabric');
          }
        }
      }
    }
  }

  // Rope tie-downs from tarp edge to rail posts
  for (const tx of [23, 39, 55]) {
    grid.sculptCapsule([tx, bedY + 20, 13], [tx, bedY + 14, 12], 0.65, 0.65, { color: '#7e6340', mat: 'fabric' });
    grid.sculptCapsule([tx, bedY + 20, 42], [tx, bedY + 14, 43], 0.65, 0.65, { color: '#7e6340', mat: 'fabric' });
  }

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
