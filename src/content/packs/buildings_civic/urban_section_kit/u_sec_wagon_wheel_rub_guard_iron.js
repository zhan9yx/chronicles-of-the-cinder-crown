import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_wagon_wheel_rub_guard_iron';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '拱门转角防轮毂刮擦铁护蹄',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U08',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([0.9, 0.85, 0.9]),
  zones: Object.freeze(['commercial', 'artisan', 'harbor']),
  dryShell: true,
});

const VOXEL_SIZE = 0.05;
const W = 18;
const H = 17;
const D = 18;

const STONE_LIGHT = 0xa09786;
const STONE_MID = 0x857d6e;
const STONE_DARK = 0x676156;
const STONE_DAMP = 0x4c4a43;
const MORTAR = 0x3f3c36;
const GRANITE_FOOT = 0x5c6062;
const GRANITE_FOOT_LT = 0x737778;
const MOSS_DARK = 0x3e5232;
const MOSS_MID = 0x526b3f;

const IRON_DARK = 0x202429;
const IRON_MID = 0x31373f;
const IRON_EDGE = 0x4d5661;
const IRON_SCUFF = 0x7b8591;
const IRON_BRIGHT = 0x9aa4b0;
const IRON_RUST = 0x633c29;
const BRASS_RIVET = 0xa68344;

const ashlarPaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 4, blockD: 6, variance: 0.06, mortar: true });
const footPaint = paint('ashlar', GRANITE_FOOT, { blockW: 5, courseH: 2, blockD: 5, variance: 0.05, mortar: false });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Grounded curb stone apron (y = 0..1)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Chamfer the exposed +X,+Z outer apron corner
      if (x + z > 31) continue;
      const isEdge = (x === 17 || z === 17 || x + z === 31);
      const joint = (x % 4 === 0 && z > 13) || (z % 4 === 0 && x > 13);
      const col = joint ? MORTAR : isEdge ? GRANITE_FOOT_LT : footPaint(x, 0, z);
      g.set(x, 0, z, col, 'stone');
      if (x <= 15 && z <= 15 && x + z <= 27) {
        g.set(x, 1, z, (x === 15 || z === 15) ? GRANITE_FOOT : STONE_DAMP, 'stone');
      }
    }
  }

  // Moss specks tucked along base footing
  for (const [mx, mz] of [[0, 15], [1, 16], [15, 0], [16, 1], [14, 14], [15, 13], [13, 15]]) {
    if (g.inBounds(mx, 1, mz)) {
      g.set(mx, 1, mz, ((mx + mz) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
    }
  }

  // 2. Heavy dressed stone corner plinth / archway pier base (y = 2..14)
  for (let y = 2; y <= 14; y++) {
    for (let z = 0; z <= 13; z++) {
      for (let x = 0; x <= 13; x++) {
        // Bevel outer +X,+Z corner behind the iron wheel guard
        if (x + z > 24) continue;
        // Back corner chamfers slightly subtle for crisp architectural profile
        if (x === 0 && z === 0) continue;

        const isOuterFace = x === 13 || z === 13 || x === 0 || z === 0 || x + z === 24;
        const isCourseLine = (y === 6 || y === 11);
        let col;
        if (y <= 3) {
          col = (x + z) % 3 === 0 ? STONE_DAMP : STONE_DARK;
        } else if (isCourseLine && isOuterFace) {
          col = STONE_DARK;
        } else {
          col = ashlarPaint(x, y, z);
          if ((x === 13 || z === 13 || x === 0 || z === 0) && y >= 9 && ((x + y + z) % 6 === 0)) {
            col = STONE_LIGHT;
          }
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Dressed corner quoin accents on the -X,+Z and +X,-Z jamb edges
  for (let y = 3; y <= 13; y += 4) {
    g.box(1, y, 13, 4, y + 1, 14, y > 6 ? STONE_LIGHT : STONE_MID, 'ashlar');
    g.box(13, y, 1, 14, y + 1, 4, y > 6 ? STONE_LIGHT : STONE_MID, 'ashlar');
  }

  // 3. Molded projecting cap stone (y = 15..16)
  for (let z = 0; z <= 14; z++) {
    for (let x = 0; x <= 14; x++) {
      if (x + z > 25) continue;
      if (x === 0 && z === 0) continue;
      const isRim = (x === 14 || z === 14 || x + z === 25);
      g.set(x, 15, z, isRim ? STONE_LIGHT : STONE_MID, 'ashlar');
    }
  }
  for (let z = 0; z <= 13; z++) {
    for (let x = 0; x <= 13; x++) {
      if (x + z > 24) continue;
      if (x === 0 && z === 0) continue;
      const isRim = (x === 13 || z === 13 || x + z === 24);
      g.set(x, 16, z, isRim ? STONE_LIGHT : STONE_MID, 'ashlar');
    }
  }

  // 4. Curved quarter-conical cast-iron wheel-hub deflector shoe (y = 0..13)
  // Smooth convex cone anchored on corner (cx=10, cz=10) sweeping outward into (+X, +Z)
  const cx = 10;
  const cz = 10;
  for (let y = 0; y <= 13; y++) {
    const t = y / 13;
    const rOuter = 7.2 - 3.4 * t - 0.6 * t * t;
    const rInner = Math.max(0, rOuter - 2.2);
    for (let z = 9; z < D; z++) {
      for (let x = 9; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx < -1 || dz < -1) continue;
        const dist = Math.hypot(Math.max(0, dx), Math.max(0, dz));
        if (dist <= rOuter && dist >= rInner) {
          const isOuterSkin = dist >= rOuter - 1.05;
          const diagDiff = Math.abs(dx - dz);
          let col = IRON_MID;
          let mat = 'iron';
          if (y === 0) {
            col = IRON_RUST;
          } else if (y === 1 && isOuterSkin) {
            col = IRON_DARK;
          } else if (y === 13) {
            col = IRON_EDGE;
            mat = 'forged_metal';
          } else if (isOuterSkin && (y === 4 || y === 6) && diagDiff <= 1.8) {
            // Crisp horizontal wheel-tire rub bands
            col = y === 4 ? IRON_BRIGHT : IRON_SCUFF;
            mat = 'forged_metal';
          } else if (isOuterSkin && y >= 2 && y <= 9 && diagDiff <= 2.3) {
            col = IRON_EDGE;
            mat = 'forged_metal';
          } else if (!isOuterSkin) {
            col = IRON_DARK;
          }
          g.set(x, y, z, col, mat);
        } else if (dist < rInner && (dx >= 0 && dz >= 0) && y <= 12) {
          // Solid core backing behind deflector so no hollow gaps appear
          g.set(x, y, z, y < 3 ? IRON_DARK : STONE_DAMP, y < 3 ? 'iron' : 'stone');
        }
      }
    }
  }

  // Lower cast-iron flared boot collar rib at y = 1..2
  strand(g, [[17, 1, 10], [16, 1, 13], [15, 1, 15], [13, 1, 16], [10, 1, 17]], IRON_EDGE, 0, 'forged_metal');

  // 5. Iron anchor straps & rivets locking the deflector shoe onto the stone plinth
  // Side straps along +Z face (x=9..12) and +X face (z=9..12)
  for (const ry of [3, 7, 11]) {
    // Strap on +Z wall
    g.box(9, ry, 14, 11, ry, 14, IRON_MID, 'iron');
    g.set(9, ry, 14, BRASS_RIVET, 'brass');
    // Strap on +X wall
    g.box(14, ry, 9, 14, ry, 11, IRON_MID, 'iron');
    g.set(14, ry, 9, BRASS_RIVET, 'brass');
  }
  // Vertical backing flange spines
  g.box(9, 1, 13, 9, 12, 13, IRON_DARK, 'iron');
  g.box(13, 1, 9, 13, 12, 9, IRON_DARK, 'iron');
  // Top forged cap finial bolt
  g.set(12, 13, 12, IRON_SCUFF, 'forged_metal');
  g.set(11, 14, 11, IRON_EDGE, 'forged_metal');
  g.set(11, 13, 13, BRASS_RIVET, 'brass');
  g.set(13, 13, 11, BRASS_RIVET, 'brass');

  // Extra scuff streak wrapping lower-right cheek
  strand(g, [[16, 4, 12], [15, 4, 14], [14, 5, 15], [12, 5, 16]], IRON_SCUFF, 0, 'forged_metal');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
