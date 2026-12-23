import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_stacked_cordwood_shelter';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MAT_KEYS = ['stone', 'ashlar', 'timber', 'tile', 'iron', 'forged_metal', 'soil'];

function grainHash(u, v, w) {
  let s = Math.imul(u + 3, 2654435761) ^ Math.imul(v + 19, 1597334677) ^ Math.imul(w + 31, 3812015801);
  s = Math.imul(s ^ (s >>> 14), 1274126177);
  return ((s ^ (s >>> 16)) >>> 0) / 4294967295;
}

function addCordwoodLog(grid, cx, cy, z0, z1, r, seed) {
  const barkPal = ['#4a3525', '#543c29', '#3f2d1f'];
  const heartPal = ['#c9a16b', '#b88b54', '#d4b07c', '#aa7c47'];
  const barkBase = barkPal[Math.floor(seed * barkPal.length) % barkPal.length];
  const heartBase = heartPal[Math.floor((seed * 7.3) % heartPal.length)];
  const zOffset = seed > 0.65 ? 1 : seed < 0.25 ? -1 : 0;

  for (let dx = -r; dx <= r; dx++) {
    for (let dy = -r; dy <= r; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist > r + 0.25) continue;
      const isOuter = dist >= r - 0.85;
      for (let z = z0 + zOffset; z <= z1 + zOffset; z++) {
        const isCutEnd = z === z0 + zOffset || z === z1 + zOffset;
        if (isCutEnd && !isOuter) {
          const ringShade = dist < 1.1 ? 0.84 : (Math.floor(dist) % 2 === 0 ? 1.04 : 0.94);
          grid.set(cx + dx, cy + dy, z, shadeColorHex(heartBase, ringShade + (grainHash(cx + dx, cy + dy, z) - 0.5) * 0.12), 'timber');
        } else {
          grid.set(cx + dx, cy + dy, z, shadeColorHex(barkBase, 0.86 + grainHash(cx + dx, cy + dy, z) * 0.22), 'timber');
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(90, 68, 46, {
    voxelSizeMeters,
    materialKeys: MAT_KEYS,
  });

  // Shed footprint: X 6..66 (~1.9m shed + chopping stump zone up to X 85 => ~2.5m total)
  const sx0 = 6;
  const sx1 = 64;
  const sz0 = 8;
  const sz1 = 36;

  // 1. Stone foundation pads at corners and center under posts
  const postXs = [sx0, 35, sx1];
  const postZs = [sz0, sz1];
  for (const px of postXs) {
    for (const pz of postZs) {
      for (let x = px - 2; x <= px + 3; x++) {
        for (let z = pz - 2; z <= pz + 3; z++) {
          for (let y = 0; y <= 4; y++) {
            const n = grainHash(x, y, z);
            const mat = y === 4 ? 'ashlar' : 'stone';
            const hex = y === 4 ? '#9e9788' : '#7b766c';
            grid.set(x, y, z, shadeColorHex(hex, 0.88 + n * 0.18), mat);
          }
        }
      }
    }
  }

  // Subtle compacted earth patch beneath shed & stump so everything feels grounded
  for (let x = 3; x <= 86; x++) {
    for (let z = 5; z <= 40; z++) {
      const n = grainHash(x, 0, z);
      const edgeX = x < 6 || x > 82;
      const edgeZ = z < 8 || z > 37;
      if ((edgeX || edgeZ) && n < 0.45) continue;
      grid.set(x, 0, z, shadeColorHex('#5d4c38', 0.84 + n * 0.22), 'soil');
    }
  }

  // 2. Raised slatted timber floor deck (y = 4..5) keeping cordwood dry
  for (let x = sx0; x <= sx1 + 1; x++) {
    const gap = x % 6 === 0;
    for (let z = sz0 + 1; z <= sz1; z++) {
      if (!gap || z === sz0 + 1 || z === sz1) {
        const n = grainHash(x, 5, z);
        grid.set(x, 4, z, shadeColorHex('#4f3822', 0.90 + n * 0.14), 'timber');
        grid.set(x, 5, z, shadeColorHex('#6d4d30', 0.90 + n * 0.16), 'timber');
      }
    }
  }

  // 3. Heavy timber frame posts (taller in front Z=sz1 for dramatic open view, lower in back Z=sz0)
  const frontTopY = 53;
  const backTopY = 39;
  for (const px of postXs) {
    grid.box(px, 4, sz1 - 2, px + 2, frontTopY, sz1, '#5d4026', 'timber');
    grid.box(px, 4, sz0, px + 2, backTopY, sz0 + 2, '#513720', 'timber');
  }
  // Top wall plates
  grid.box(sx0 - 1, frontTopY - 2, sz1 - 2, sx1 + 3, frontTopY, sz1, '#4c341e', 'timber');
  grid.box(sx0 - 1, backTopY - 2, sz0, sx1 + 3, backTopY, sz0 + 2, '#4c341e', 'timber');

  // Slatted windbreak side walls + diagonal knee braces
  for (const sideX of [sx0, sx1]) {
    for (let z = sz0 + 3; z <= sz1 - 3; z += 4) {
      grid.box(sideX, 8, z, sideX + 2, backTopY - 3, z + 1, '#715133', 'timber');
    }
    grid.sculptCapsule([sideX + 1, frontTopY - 12, sz1 - 2], [sideX + 1, frontTopY - 2, sz1 - 10], 0.9, 0.9, { color: '#583d25', mat: 'timber' });
  }
  // Slatted rear backboard
  for (let y = 8; y <= backTopY - 3; y += 5) {
    grid.box(sx0 + 2, y, sz0 + 1, sx1, y + 3, sz0 + 2, '#694a2d', 'timber');
  }

  // 4. Neatly stacked rows of split cordwood logs (2 bays, 5 vertical rows)
  const bayRanges = [
    [sx0 + 6, 31],
    [40, sx1 - 3],
  ];
  for (const [bx0, bx1] of bayRanges) {
    let rowY = 9;
    for (let row = 0; row < 5; row++) {
      const xShift = row % 2 === 0 ? 0 : 2;
      for (let lx = bx0 + xShift; lx <= bx1 - xShift; lx += 5) {
        const seed = grainHash(lx, rowY, row);
        addCordwoodLog(grid, lx, rowY, sz0 + 4, sz1 - 3, 2, seed);
      }
      rowY += 5;
    }
  }

  // 5. Slanted shingled roof (tile) sloping downward from front (Z=sz1+4) to back (Z=sz0-4)
  const tilePal = ['#4c4d52', '#5b564f', '#464a4f', '#645c53'];
  const rx0 = sx0 - 4;
  const rx1 = sx1 + 6;
  const rz0 = sz0 - 4;
  const rz1 = sz1 + 5;

  // Exposed roof rafters beneath shingles
  for (let x = rx0 + 3; x <= rx1 - 3; x += 9) {
    for (let z = rz0 + 1; z <= rz1 - 1; z++) {
      const t = (z - rz0) / (rz1 - rz0);
      const yR = Math.round(backTopY - 2 + t * (frontTopY - backTopY + 5));
      grid.box(x, yR - 2, z, x + 1, yR - 1, z, '#4a331e', 'timber');
    }
  }

  // Overlapping shingle courses
  for (let z = rz0; z <= rz1; z++) {
    const t = (z - rz0) / (rz1 - rz0);
    const yBase = Math.round(backTopY - 1 + t * (frontTopY - backTopY + 5));
    const courseOverlap = ((z - rz0) % 4 === 0) ? 1 : 0;
    for (let x = rx0; x <= rx1; x++) {
      const n = grainHash(x, yBase, z);
      const col = tilePal[Math.floor((x / 3 + z / 4 + n * 2)) % tilePal.length];
      grid.set(x, yBase, z, shadeColorHex(col, 0.90 + n * 0.16), 'tile');
      grid.set(x, yBase + 1, z, shadeColorHex(col, 0.96 + n * 0.14), 'tile');
      if (courseOverlap) {
        grid.set(x, yBase + 2, z, shadeColorHex(col, 0.88 + n * 0.12), 'tile');
      }
    }
    // Side fascia trim boards
    grid.box(rx0, yBase - 1, z, rx0, yBase + 1, z, '#422d1a', 'timber');
    grid.box(rx1, yBase - 1, z, rx1, yBase + 1, z, '#422d1a', 'timber');
  }
  // Front drip trim board
  grid.box(rx0, frontTopY + 2, rz1, rx1, frontTopY + 4, rz1, '#442f1b', 'timber');

  // 6. Chopping stump on the right side (+X) with embedded iron splitting axe
  const stX = 78;
  const stZ = 24;
  for (let y = 0; y <= 16; y++) {
    const flare = y < 4 ? 1.18 : 1.0;
    const rad = Math.round(6.5 * flare);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          const isTop = y === 16 && d < rad - 0.8;
          const n = grainHash(stX + dx, y, stZ + dz);
          const hex = isTop
            ? shadeColorHex('#c8a26e', 0.94 + (d < 2 ? -0.10 : 0.06) + n * 0.10)
            : shadeColorHex('#4e3824', 0.84 + n * 0.22);
          grid.set(stX + dx, y, stZ + dz, hex, 'timber');
        }
      }
    }
  }

  // Splitting axe embedded securely into stump top
  grid.box(stX - 1, 15, stZ - 1, stX + 2, 22, stZ, '#3f444b', 'forged_metal');
  grid.box(stX - 2, 16, stZ - 1, stX - 2, 20, stZ, '#6b727c', 'iron');
  grid.sculptCapsule([stX + 1, 20, stZ], [stX + 6, 36, stZ + 2], 1.05, 0.95, { color: '#9c7244', mat: 'timber' });

  // Small split wood wedges resting on ground against stump base
  grid.box(71, 0, 31, 75, 4, 33, '#be955c', 'timber');
  grid.box(72, 0, 34, 76, 3, 36, '#523922', 'timber');
  grid.box(82, 0, 30, 85, 5, 33, '#b58950', 'timber');

  grid.pruneFloatingVoxels({ anchorY0: true });

  return buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
