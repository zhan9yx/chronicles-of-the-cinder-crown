import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_greengrocer_slanted_produce_bins';
export const entryId = id;
export const nameZh = '蔬果店斜坡木格菜筐';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

const W = 50;
const H = 26;
const D = 20;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  voxelSizeMeters,
  footprintM: Object.freeze([W * voxelSizeMeters, H * voxelSizeMeters, D * voxelSizeMeters]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'storefront_prop',
  zones: Object.freeze(['market', 'inner_city', 'plaza']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 311) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_PAD = [0x6d665c, 0x5f5950, 0x7a7267];
const CRATE_WOOD = [0x82603d, 0x916c46, 0x745434, 0x9e774f];
const FRAME_DARK = [0x4c3522, 0x583e29, 0x3e2a1a];
const ENDGRAIN = [0x9f7b55, 0x8d6c49];
const IRON = [0x2a2e34, 0x363b42];
const CHALK = [0xe4decb, 0xd4cdba];
const BRASS = [0xc29a48, 0xd4ac56];

// Produce palettes
const APPLE_RED = [0xa82422, 0xc42d2b, 0xd94336, 0x8a1c1a, 0xd98a36];
const CABBAGE = [0x3d6e2e, 0x52883e, 0x6ba150, 0x8cb86f, 0x2e5422];
const CARROT = [0xd65f1e, 0xeb7824, 0xf59233, 0xbf4d17];
const CARROT_TOP = [0x3b6e28, 0x4d8735, 0x2c571d];
const SQUASH = [0xc97b28, 0xde9335, 0xb5661f, 0xe8ab48, 0x8a8c50];
const ONION = [0xc49c64, 0xd6b47e, 0xae854f, 0xead5ad];
const SOIL_DUST = [0x3b2c1e, 0x4a3827];

const plankXY = paint('timber', 0x82603d, { plane: 'xy', plankW: 3, plankLen: 20, mortar: true, variance: 0.08 });
const plankZY = paint('timber', 0x775636, { plane: 'zy', plankW: 3, plankLen: 14, mortar: true, variance: 0.08 });

export function build(assetId = id, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Stone leveling blocks & grounded heavy timber frame flush at z = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const isCornerPad =
        ((x <= 4 || x >= 45 || (x >= 23 && x <= 26)) && (z <= 3 || (z >= 16 && z <= 19)));
      if (isCornerPad) {
        g.set(x, 0, z, STONE_PAD[Math.floor(hash3(x, 0, z, 11) * STONE_PAD.length)], 'stone');
      }
      // Ground stretcher rails
      if ((z === 0 || z === 1 || z === 17 || z === 18) && x >= 1 && x <= 48) {
        g.set(x, 1, z, FRAME_DARK[Math.floor(hash3(x, 1, z, 13) * FRAME_DARK.length)], 'timber');
      }
      if ((x === 1 || x === 2 || x === 24 || x === 25 || x === 47 || x === 48) && z >= 0 && z <= 18) {
        g.set(x, 1, z, FRAME_DARK[0], 'timber');
      }
    }
  }

  // Vertical trestle uprights (back uprights flush at z=0..1 reach y=25; front uprights at z=17..18 reach y=7)
  for (const [x0, x1] of [[1, 2], [24, 25], [47, 48]]) {
    for (let x = x0; x <= x1; x++) {
      for (let y = 0; y <= 24; y++) {
        g.set(x, y, 0, FRAME_DARK[y % FRAME_DARK.length], 'timber');
        g.set(x, y, 1, FRAME_DARK[(y + 1) % FRAME_DARK.length], 'timber');
      }
      // Mid upright support at z=9..10 reaching y=14
      for (let y = 0; y <= 14; y++) {
        g.set(x, y, 9, FRAME_DARK[0], 'timber');
        g.set(x, y, 10, FRAME_DARK[1], 'timber');
      }
      // Front upright support at z=17..18 reaching y=7
      for (let y = 0; y <= 7; y++) {
        g.set(x, y, 17, FRAME_DARK[0], 'timber');
        g.set(x, y, 18, FRAME_DARK[1], 'timber');
      }
    }
  }

  // 2. Back slatted riser wall flush at z = 0..1 (y = 19..24) + chalkboard price sign plaques
  for (let x = 2; x <= 47; x++) {
    for (let y = 19; y <= 24; y++) {
      if (y === 19 || y === 24 || y % 2 === 0) {
        g.set(x, y, 0, plankXY(x, y, 0), 'timber');
        if (y === 24) g.set(x, y, 1, ENDGRAIN[x % 2], 'endgrain');
      }
    }
  }
  // Two framed slate chalkboard price signs mounted at y=20..24, z=1..2
  for (const [sx0, sx1] of [[6, 19], [30, 43]]) {
    for (let x = sx0; x <= sx1; x++) {
      for (let y = 20; y <= 23; y++) {
        const border = x === sx0 || x === sx1 || y === 20 || y === 23;
        if (border) {
          g.set(x, y, 1, FRAME_DARK[0], 'timber');
        } else {
          const isChalk = ((x % 3 === 1 && y === 22) || (x % 4 === 2 && y === 21));
          g.set(x, y, 1, isChalk ? CHALK[x % 2] : IRON[0], isChalk ? 'plaster' : 'forged_metal');
        }
      }
    }
  }

  // 3. Helper to build a slanted wooden produce bin
  // Slopes forward from backY (at z0) down to frontY (at z1)
  const buildSlantedBin = (x0, x1, z0, z1, backY, frontY) => {
    for (let z = z0; z <= z1; z++) {
      const t = (z - z0) / Math.max(1, z1 - z0);
      const floorY = Math.round(backY + (frontY - backY) * t);
      const lipTop = floorY + 3;
      for (let x = x0; x <= x1; x++) {
        // Solid angled floor board
        g.set(x, floorY, z, CRATE_WOOD[Math.floor(hash3(x, floorY, z, 41) * CRATE_WOOD.length)], 'timber');
        g.set(x, floorY - 1, z, FRAME_DARK[0], 'timber');
        // Side slats & front/back lips
        const onSide = x === x0 || x === x1;
        const onBack = z === z0;
        const onFront = z === z1;
        if (onSide || onBack || onFront) {
          for (let y = floorY + 1; y <= lipTop; y++) {
            const isCorner = (onSide && (onBack || onFront));
            let c = onSide ? plankZY(x, y, z) : plankXY(x, y, z);
            let mat = 'timber';
            if (isCorner && y === lipTop) {
              c = IRON[0];
              mat = 'forged_metal';
            } else if (isCorner && y === floorY + 1) {
              c = BRASS[0];
              mat = 'brass';
            }
            g.set(x, y, z, c, mat);
          }
        }
      }
    }
  };

  // Upper row: z = 1..9, sloping from y=14 down to y=11
  buildSlantedBin(2, 24, 1, 9, 14, 11);   // Upper-left: Apples
  buildSlantedBin(25, 47, 1, 9, 14, 11);  // Upper-right: Cabbages

  // Lower row: z = 10..19, sloping from y=8 down to y=5
  buildSlantedBin(2, 24, 10, 19, 8, 5);   // Lower-left: Carrots
  buildSlantedBin(25, 47, 10, 19, 8, 5);  // Lower-right: Squash

  // 4. Fill Upper-Left Bin with clustered crisp red/russet Apples
  for (let z = 2; z <= 8; z++) {
    const t = (z - 1) / 8;
    const baseY = Math.round(14 + (11 - 14) * t) + 1;
    for (let x = 3; x <= 23; x++) {
      // Layer 1 (bed)
      const h1 = hash3(x, baseY, z, 101);
      g.set(x, baseY, z, APPLE_RED[Math.floor(h1 * APPLE_RED.length)], 'foliage');
      // Mound Layer 2
      const pileH = (z >= 3 && z <= 7 && x >= 4 && x <= 22) ? (h1 > 0.25 ? 2 : 1) : 1;
      for (let dy = 1; dy <= pileH; dy++) {
        const y = baseY + dy;
        const h2 = hash3(x, y, z, 109);
        if (dy === pileH && h2 < 0.25) continue;
        g.set(x, y, z, APPLE_RED[Math.floor(h2 * APPLE_RED.length)], 'foliage');
        if (dy === pileH && h2 > 0.88 && y + 1 < H) {
          g.set(x, y + 1, z, FRAME_DARK[0], 'timber'); // apple stem
        }
      }
    }
  }

  // 5. Fill Upper-Right Bin with round leafy Cabbages
  const cabCenters = [
    [29, 4], [35, 3], [42, 4],
    [32, 6], [39, 6], [44, 7],
    [28, 7],
  ];
  for (const [cx, cz] of cabCenters) {
    const t = (cz - 1) / 8;
    const baseY = Math.round(14 + (11 - 14) * t) + 1;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = 0; dy <= 3; dy++) {
          const x = cx + dx;
          const z = cz + dz;
          const y = baseY + dy;
          if (x < 26 || x > 46 || z < 2 || z > 8 || y >= H) continue;
          const d = Math.hypot(dx * 0.9, dz * 0.9, (dy - 1.2) * 0.95);
          if (d <= 2.05) {
            const hC = hash3(x, y, z, 131);
            const idx = Math.min(CABBAGE.length - 1, Math.floor((d / 2.1) * 2 + hC * 3));
            g.set(x, y, z, CABBAGE[idx], 'foliage');
          }
        }
      }
    }
  }
  // Fill gaps beneath cabbages with dark outer leaves so nothing floats
  for (let z = 2; z <= 8; z++) {
    const baseY = Math.round(14 + (11 - 14) * ((z - 1) / 8)) + 1;
    for (let x = 26; x <= 46; x++) {
      if (!g.isSolid(x, baseY, z)) g.set(x, baseY, z, CABBAGE[4], 'foliage');
    }
  }

  // 6. Fill Lower-Left Bin with bundled orange Carrots & feathery green tops
  for (let z = 11; z <= 18; z++) {
    const baseY = Math.round(8 + (5 - 8) * ((z - 10) / 9)) + 1;
    for (let x = 3; x <= 23; x++) {
      const bundleRow = Math.floor((x - 3) / 5);
      const localX = (x - 3) % 5;
      const isTopEdge = z === 11 || z === 12;
      const isOrange = !isTopEdge;
      const hK = hash3(x, baseY, z, 151);
      g.set(x, baseY, z, isOrange ? CARROT[Math.floor(hK * CARROT.length)] : CARROT_TOP[Math.floor(hK * CARROT_TOP.length)], 'foliage');
      // Heap bundled carrots slightly
      if (localX !== 4 && z >= 12 && z <= 17) {
        const y2 = baseY + 1;
        if (z <= 13) {
          g.set(x, y2, z, CARROT_TOP[bundleRow % CARROT_TOP.length], 'foliage');
          if (hK > 0.4) g.set(x, y2 + 1, z, CARROT_TOP[1], 'foliage');
        } else {
          g.set(x, y2, z, CARROT[Math.floor(hash3(x, y2, z, 157) * CARROT.length)], 'foliage');
          if (localX >= 1 && localX <= 2 && z >= 14 && z <= 16) {
            g.set(x, y2 + 1, z, CARROT[2], 'foliage');
          }
        }
      }
    }
  }

  // 7. Fill Lower-Right Bin with golden/terracotta Autumn Squash & ribbed Pumpkins
  const squashCenters = [
    [29, 13, 2.2], [36, 13, 2.4], [43, 13, 2.0],
    [32, 16, 2.1], [40, 16, 2.3],
  ];
  for (const [cx, cz, r] of squashCenters) {
    const baseY = Math.round(8 + (5 - 8) * ((cz - 10) / 9)) + 1;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = 0; dy <= 3; dy++) {
          const x = cx + dx;
          const z = cz + dz;
          const y = baseY + dy;
          if (x < 26 || x > 46 || z < 11 || z > 18 || y >= H) continue;
          const d = Math.hypot(dx * 0.9, dz * 0.95, (dy - 1.2) * 1.1);
          if (d <= r) {
            const hS = hash3(x, y, z, 179);
            const rib = (dx === 0 || dz === 0) ? 1 : 0;
            const c = SQUASH[(Math.floor(hS * 4) + rib) % SQUASH.length];
            g.set(x, y, z, c, 'foliage');
          }
        }
      }
    }
    // Woody stem top
    if (baseY + 3 < H) g.set(cx, baseY + 3, cz, FRAME_DARK[1], 'timber');
    if (baseY + 4 < H) g.set(cx, baseY + 4, cz, FRAME_DARK[0], 'timber');
  }
  for (let z = 11; z <= 18; z++) {
    const baseY = Math.round(8 + (5 - 8) * ((z - 10) / 9)) + 1;
    for (let x = 26; x <= 46; x++) {
      if (!g.isSolid(x, baseY, z)) g.set(x, baseY, z, SOIL_DUST[x % 2], 'soil');
    }
  }

  // 8. Grounded spare wooden onion/turnip crate tucked neatly beneath lower shelf (x=8..20, z=4..13, y=0..4)
  for (let z = 4; z <= 12; z++) {
    for (let x = 8; x <= 19; x++) {
      const onRim = x === 8 || x === 19 || z === 4 || z === 12;
      if (onRim) {
        for (let y = 0; y <= 3; y++) {
          g.set(x, y, z, CRATE_WOOD[y % CRATE_WOOD.length], 'timber');
        }
      } else {
        g.set(x, 0, z, FRAME_DARK[0], 'timber');
        g.set(x, 1, z, ONION[0], 'foliage');
        g.set(x, 2, z, ONION[Math.floor(hash3(x, 2, z, 193) * ONION.length)], 'foliage');
        if (hash3(x, 3, z, 197) > 0.45) {
          g.set(x, 3, z, ONION[Math.floor(hash3(x, 3, z, 199) * ONION.length)], 'foliage');
        }
      }
    }
  }

  return finish(assetId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(id, ctx);
}

export default build;
