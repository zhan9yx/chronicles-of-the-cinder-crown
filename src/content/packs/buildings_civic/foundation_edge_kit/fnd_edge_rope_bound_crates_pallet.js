import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_rope_bound_crates_pallet';
export const id = entryId;
export const nameZh = '木托盘绳捆货箱墙边堆垛';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Rope-Bound Crates on Timber Pallet',
  subGroup,
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['commercial', 'inner_city', 'harbor', 'artisan']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 1.2, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 24;
const D = 20;

// Quantized oak pallet, pine/spruce crate slats, endgrain, hemp rope, forged iron & brass palettes
const PALLET_OAK = [0x4c3a28, 0x56422d, 0x604a33, 0x423222, 0x685239];
const PALLET_DARK = [0x36281c, 0x3e2f21, 0x2e2217];
const CRATE_PINE = [0x8b6a44, 0x96734b, 0xa17d53, 0x7e5f3d, 0xab865b];
const CRATE_PINE_SHADE = [0x6e5234, 0x765838, 0x63492e];
const CRATE_SPRUCE = [0x7c6244, 0x866a4a, 0x70573c, 0x907452];
const CRATE_SPRUCE_DARK = [0x59452f, 0x624d35, 0x4f3d29];
const CRATE_INNER = [0x3b2c1e, 0x433222];
const ENDGRAIN_PAL = [0x9e794c, 0x8a6841, 0x735535];
const ROPE_PAL = [0xc2a36b, 0xb5955c, 0xa68750, 0xd0b27a, 0x967844];
const IRON_PAL = [0x2b2f35, 0x353a42, 0x414750, 0x23262b];
const BRASS_PAL = [0xa8863c, 0xbf9b4b, 0x8e7030];
const STENCIL_DARK = 0x282520;
const DUST_PAL = [0x6b5c46, 0x786850, 0x5c4f3c];

function hash2(a, b, seed = 17) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(pal, a, b, seed) {
  return pal[Math.floor(hash2(a, b, seed) * pal.length)];
}

function drawCrate(g, x0, y0, z0, x1, y1, z1, slatPal, trimPal, innerPal, seed = 1) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edges = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);

        if (edges === 0) {
          g.set(x, y, z, innerPal[(x + y + z) % innerPal.length], 'timber');
          continue;
        }

        // Solid corner & perimeter framing battens
        const nearX = x <= x0 + 1 || x >= x1 - 1;
        const nearY = y <= y0 + 1 || y >= y1 - 1;
        const nearZ = z <= z0 + 1 || z >= z1 - 1;
        const isFrame = (onX && (nearY || nearZ)) || (onZ && (nearX || nearY)) || (onY && (nearX || nearZ));

        if (isFrame) {
          const isEnd = (onZ && z === z1 && (x === x0 || x === x1)) || (onX && y === y1 && (z === z0 || z === z1));
          const c = isEnd ? pick(ENDGRAIN_PAL, x, y + z, seed + 5) : pick(trimPal, x >> 1, (y >> 1) + z, seed + 11);
          g.set(x, y, z, c, isEnd ? 'endgrain' : 'timber');
          continue;
        }

        // Recessed plank seam bands on faces
        if (onZ || onX) {
          const plankIdx = Math.floor((y - y0) / 3);
          const isSeam = (y - y0) % 3 === 2;
          if (isSeam) {
            g.set(x, y, z, pick(innerPal, x, plankIdx + z, seed + 19), 'timber');
          } else {
            g.set(x, y, z, pick(slatPal, onZ ? x >> 2 : z >> 2, plankIdx, seed + 23), 'timber');
          }
        } else {
          // Top/bottom plank slats along X
          const plankIdx = Math.floor((z - z0) / 3);
          const isSeam = (z - z0) % 3 === 2;
          const c = isSeam ? pick(innerPal, x, plankIdx, seed + 29) : pick(slatPal, x >> 2, plankIdx, seed + 31);
          g.set(x, y, z, c, 'timber');
        }
      }
    }
  }

  // Diagonal bracing strut on front (+Z) and side faces
  const spanX = x1 - x0 - 2;
  const spanY = y1 - y0 - 2;
  if (spanX >= 5 && spanY >= 5) {
    for (let i = 1; i <= spanY - 1; i++) {
      const bx = x0 + 1 + Math.round((i / spanY) * spanX);
      const by = y0 + 1 + i;
      if (bx > x0 + 1 && bx < x1 - 1) {
        g.set(bx, by, z1, pick(trimPal, bx, by, seed + 41), 'timber');
      }
    }
  }

  // Forged iron corner L-brackets at outer bottom & top corners
  const corners = [
    [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
    [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [cx, cy, cz] = corners[i];
    g.set(cx, cy, cz, IRON_PAL[i % IRON_PAL.length], 'forged_metal');
    const dx = cx === x0 ? 1 : -1;
    const dy = cy === y0 ? 1 : -1;
    if (cz === z1) {
      g.set(cx + dx, cy, cz, IRON_PAL[(i + 1) % IRON_PAL.length], 'iron');
      g.set(cx, cy + dy, cz, IRON_PAL[(i + 2) % IRON_PAL.length], 'iron');
    }
  }
}

export function build(reqId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Heavy timber pallet base (y = 0..2), rear edge flush at z = 0
  const runners = [[1, 3], [14, 17], [28, 30]];
  for (const [rx0, rx1] of runners) {
    for (let z = 0; z <= 18; z++) {
      for (let x = rx0; x <= rx1; x++) {
        for (let y = 0; y <= 1; y++) {
          const isEnd = z === 18 || z === 0;
          const c = isEnd ? pick(ENDGRAIN_PAL, x, y, 7) : pick(PALLET_DARK, x, z >> 2, 13 + y * 3);
          g.set(x, y, z, c, isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }
  // Subtle dry dust/sawdust grounding strips on y=0 under pallet gaps
  for (let z = 0; z <= 17; z++) {
    for (let x = 0; x < W; x++) {
      if (g.get(x, 0, z)) continue;
      if (z === 0 || (z <= 16 && hash2(x, z, 37) < 0.28)) {
        g.set(x, 0, z, pick(DUST_PAL, x, z, 43), 'soil');
      }
    }
  }
  // Pallet deck slats across X at y = 2 (with realistic 1-voxel gaps)
  const deckRanges = [[0, 2], [4, 6], [8, 10], [12, 14], [16, 18]];
  for (let r = 0; r < deckRanges.length; r++) {
    const [z0, z1] = deckRanges[r];
    for (let z = z0; z <= z1; z++) {
      for (let x = 0; x <= 31; x++) {
        const isEnd = x === 0 || x === 31;
        const c = isEnd ? pick(ENDGRAIN_PAL, z, r, 51) : pick(PALLET_OAK, x >> 3, r + z, 59);
        g.set(x, 2, z, c, isEnd ? 'endgrain' : 'timber');
      }
    }
    // Iron nail heads where deck slats cross runners
    for (const [rx0, rx1] of runners) {
      g.set(rx0 + 1, 2, z0 + 1, IRON_PAL[0], 'iron');
      if (rx1 - rx0 >= 3) g.set(rx1 - 1, 2, z0 + 1, IRON_PAL[1], 'iron');
    }
  }

  // 2. Large main slatted pine crate (left-back, flush to z = 0)
  drawCrate(g, 1, 3, 0, 16, 16, 12, CRATE_PINE, CRATE_PINE_SHADE, CRATE_INNER, 101);
  // Stencil band & shipping marks on front face (z = 12)
  for (let x = 5; x <= 12; x++) {
    if (x !== 8 && x !== 9) g.set(x, 12, 12, STENCIL_DARK, 'iron');
  }
  g.set(6, 11, 12, STENCIL_DARK, 'iron');
  g.set(11, 11, 12, STENCIL_DARK, 'iron');

  // 3. Crossed hemp rope lashings on large crate (seated tightly on faces)
  const ropeXs = [5, 12];
  for (const rx of ropeXs) {
    for (let y = 3; y <= 16; y++) {
      g.set(rx, y, 13, pick(ROPE_PAL, rx, y, 201), 'fabric');
      g.set(rx, y, 0, pick(ROPE_PAL, rx, y, 203), 'fabric');
    }
    for (let z = 0; z <= 13; z++) {
      g.set(rx, 17, z, pick(ROPE_PAL, rx, z, 207), 'fabric');
    }
  }
  // Horizontal waist rope band around large crate at y = 9
  for (let x = 0; x <= 17; x++) {
    g.set(x, 9, 13, pick(ROPE_PAL, x, 9, 211), 'fabric');
    g.set(x, 9, 0, pick(ROPE_PAL, x, 9, 213), 'fabric');
  }
  for (let z = 0; z <= 13; z++) {
    g.set(0, 9, z, pick(ROPE_PAL, 0, z, 217), 'fabric');
    g.set(17, 9, z, pick(ROPE_PAL, 17, z, 219), 'fabric');
  }
  // Raised rope knot & trailing tail at front intersection
  g.set(5, 9, 14, ROPE_PAL[3], 'fabric');
  g.set(5, 8, 14, ROPE_PAL[2], 'fabric');
  g.set(12, 9, 14, ROPE_PAL[3], 'fabric');
  g.set(12, 8, 14, ROPE_PAL[2], 'fabric');
  g.set(12, 7, 14, ROPE_PAL[0], 'fabric');

  // 4. Medium spruce shipping crate (right-back, flush to z = 0)
  drawCrate(g, 18, 3, 0, 30, 12, 11, CRATE_SPRUCE, CRATE_SPRUCE_DARK, CRATE_INNER, 301);
  // Single crossed rope band on medium crate
  for (let y = 3; y <= 12; y++) {
    g.set(24, y, 12, pick(ROPE_PAL, 24, y, 311), 'fabric');
    g.set(24, y, 0, pick(ROPE_PAL, 24, y, 313), 'fabric');
  }
  for (let z = 0; z <= 12; z++) {
    g.set(24, 13, z, pick(ROPE_PAL, 24, z, 317), 'fabric');
  }
  for (let x = 18; x <= 31; x++) {
    g.set(x, 8, 12, pick(ROPE_PAL, x, 8, 319), 'fabric');
  }
  for (let z = 0; z <= 12; z++) {
    g.set(31, 8, z, pick(ROPE_PAL, 31, z, 323), 'fabric');
  }
  g.set(24, 8, 13, ROPE_PAL[3], 'fabric');

  // 5. Smaller top crate stacked squarely on large crate (flush to z = 0)
  drawCrate(g, 3, 17, 0, 14, 23, 8, CRATE_SPRUCE, PALLET_DARK, CRATE_INNER, 401);
  // Brass clasp & latch on front of top crate
  g.set(8, 20, 9, BRASS_PAL[1], 'brass');
  g.set(9, 20, 9, BRASS_PAL[0], 'brass');
  g.set(8, 19, 9, IRON_PAL[0], 'iron');
  g.set(9, 19, 9, IRON_PAL[1], 'iron');
  // Rope lash over top crate (anchored flush to y=17)
  for (let z = 0; z <= 9; z++) {
    g.set(6, 23, z, pick(ROPE_PAL, 6, z, 409), 'fabric');
    g.set(11, 23, z, pick(ROPE_PAL, 11, z, 411), 'fabric');
  }
  for (let y = 17; y <= 23; y++) {
    g.set(6, y, 9, pick(ROPE_PAL, 6, y, 413), 'fabric');
    g.set(11, y, 9, pick(ROPE_PAL, 11, y, 415), 'fabric');
  }

  // 6. Spare coiled hemp rope resting solidly on pallet front-right (y = 3..4)
  const coilCoords = [
    [22, 14], [23, 14], [24, 14], [25, 14],
    [21, 15], [22, 15], [25, 15], [26, 15],
    [21, 16], [22, 16], [25, 16], [26, 16],
    [22, 17], [23, 17], [24, 17], [25, 17],
  ];
  for (let i = 0; i < coilCoords.length; i++) {
    const [cx, cz] = coilCoords[i];
    g.set(cx, 3, cz, ROPE_PAL[i % ROPE_PAL.length], 'fabric');
    if (i % 3 !== 0) g.set(cx, 4, cz, ROPE_PAL[(i + 2) % ROPE_PAL.length], 'fabric');
  }
  // Inner coil wrap
  g.set(23, 3, 15, ROPE_PAL[2], 'fabric');
  g.set(24, 3, 15, ROPE_PAL[4], 'fabric');
  g.set(23, 3, 16, ROPE_PAL[1], 'fabric');
  g.set(24, 3, 16, ROPE_PAL[3], 'fabric');

  // 7. Forged iron pry-bar leaning solidly from pallet deck (y=3, z=16) to medium crate (y=11, z=12)
  const barSteps = [
    [28, 3, 16], [28, 4, 15], [28, 5, 15], [28, 6, 14],
    [28, 7, 14], [28, 8, 13], [28, 9, 13], [28, 10, 12],
    [28, 11, 12],
  ];
  for (let i = 0; i < barSteps.length; i++) {
    const [bx, by, bz] = barSteps[i];
    g.set(bx, by, bz, i === 0 || i === barSteps.length - 1 ? IRON_PAL[2] : IRON_PAL[1], 'forged_metal');
  }
  g.set(28, 3, 17, IRON_PAL[0], 'forged_metal');

  return finish(reqId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
