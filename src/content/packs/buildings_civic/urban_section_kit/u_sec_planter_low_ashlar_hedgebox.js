import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_planter_low_ashlar_hedgebox';

const VOXEL_SIZE = 0.05;
const W = 56;
const H = 19;
const D = 22;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '方石矮墙街边修剪灌木花池',
  subGroup: 'greenbelt',
  waveId: 'BLD-URBAN-SECTION-32',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.8, 0.95, 1.1]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'street_prop',
  zones: Object.freeze(['plaza', 'inner_city', 'high_city']),
  dryShell: true,
});

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_LIGHT = [0xd1c4aa, 0xc7b99e, 0xd8cbb2];
const STONE_MID = [0xb3a488, 0xa8997e, 0xbdae92];
const STONE_PLINTH = [0x6e6659, 0x615a4e, 0x7a7162];
const MORTAR = 0x564e42;
const SOIL_PALETTE = [0x261c14, 0x33251a, 0x3e2d1f, 0x4b3826];
const BARK_PALETTE = [0x3d2a1b, 0x4c3523, 0x2e2014];
const PEBBLE_PALETTE = [0x7c766b, 0x686258];

// Multi-tier boxwood foliage palette (deep shadow -> mid -> sunlit lime-sage tips)
const FOLIAGE_DEEP = [0x1f361a, 0x274221, 0x2f4d27];
const FOLIAGE_MID = [0x3a5f2d, 0x446c34, 0x4d7739];
const FOLIAGE_SUN = [0x5e8a42, 0x6c994a, 0x79a653];
const FOLIAGE_BUD = [0xe8dcc2, 0xf0e4ca, 0xdcc0a8];
const MOSS_BASE = [0x3a5229, 0x496634];

const ashlarXY = paint('ashlar', 0xbcae92, { plane: 'xy', courseH: 3, blockW: 9, mortar: true, variance: 0.08 });
const ashlarZY = paint('ashlar', 0xbcae92, { plane: 'zy', courseH: 3, blockD: 7, mortar: true, variance: 0.08 });
const copingXZ = paint('ashlar', 0xc9bba0, { plane: 'xz', blockW: 10, blockD: 6, mortar: true, variance: 0.07 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Dressed ashlar planter trough (y = 0..9)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const edgeX = Math.min(x, W - 1 - x);
      const edgeZ = Math.min(z, D - 1 - z);
      const edgeDist = Math.min(edgeX, edgeZ);
      const isCornerPilaster = edgeX < 4 && edgeZ < 4;
      const isMidPilaster = (x >= 26 && x <= 29) && (edgeZ === 0 || edgeZ === 1);
      const isPilaster = isCornerPilaster || isMidPilaster;

      // Grounded plinth course y = 0..1
      if (edgeDist < 4) {
        for (let y = 0; y <= 1; y++) {
          const hP = hash3(x, y, z, 13);
          let c = STONE_PLINTH[Math.floor(hP * STONE_PLINTH.length)];
          if (y === 0 && edgeDist === 0 && hP < 0.22) c = MOSS_BASE[0];
          g.set(x, y, z, c, y === 0 ? 'stone' : 'ashlar');
        }
      }

      // Main trough walls y = 2..7 (recessed 1 voxel between proud pilasters)
      if (edgeDist < 4) {
        const minWallEdge = isPilaster ? 0 : 1;
        if (edgeDist >= minWallEdge) {
          for (let y = 2; y <= 7; y++) {
            const onSide = edgeX < edgeZ;
            let c = onSide ? ashlarZY(x, y, z) : ashlarXY(x, y, z);
            const hW = hash3(x, y, z, 23);

            if (isPilaster && edgeDist === 0) {
              c = y === 7 ? STONE_LIGHT[0] : (hW < 0.3 ? STONE_LIGHT[1] : STONE_MID[0]);
            } else if (edgeDist === 1 && y === 2 && hW < 0.16) {
              c = MOSS_BASE[Math.floor(hW * 12) % MOSS_BASE.length];
            } else if (edgeDist === 1) {
              const alongPanel = onSide ? z : x;
              const courseStagger = y >= 5 ? 4 : 0;
              if (y === 4 || (alongPanel + courseStagger) % 8 === 0) {
                c = MORTAR;
              }
            }
            g.set(x, y, z, c, 'ashlar');
          }
        }
      }

      // Overhanging chamfered stone coping rim y = 8..9
      if (edgeDist < 4) {
        const along = (edgeX < 4) ? z : x;
        const isJoint = !isCornerPilaster && along % 10 === 0;
        for (let y = 8; y <= 9; y++) {
          if (y === 9 && (edgeDist === 0 || (edgeX === 3 && edgeZ < 4) || (edgeZ === 3 && edgeX < 4))) {
            continue;
          }
          let c = copingXZ(x, y, z);
          if (isJoint) c = MORTAR;
          else if (y === 8 && edgeDist === 0) c = STONE_MID[1];
          else if (y === 9 && hash3(x, y, z, 31) < 0.35) c = STONE_LIGHT[0];
          g.set(x, y, z, c, 'ashlar');
        }
      }

      // 2. Interior solid soil cavity (x in 4..51, z in 4..17, y = 0..8)
      if (edgeX >= 4 && edgeZ >= 4) {
        for (let y = 0; y <= 7; y++) {
          const s = SOIL_PALETTE[Math.floor(hash3(x, y, z, 53) * SOIL_PALETTE.length)];
          g.set(x, y, z, s, 'soil');
        }
        const hTop = hash3(x, 8, z, 61);
        g.set(x, 8, z, SOIL_PALETTE[Math.floor(hTop * SOIL_PALETTE.length)], 'soil');
        if (hTop < 0.09) {
          g.set(x, 9, z, PEBBLE_PALETTE[Math.floor(hash3(x, 9, z, 67) * PEBBLE_PALETTE.length)], 'stone');
        } else if (hTop >= 0.09 && hTop < 0.19 && (edgeX === 4 || edgeZ === 4)) {
          g.set(x, 9, z, MOSS_BASE[Math.floor(hash3(x, 9, z, 71) * MOSS_BASE.length)], 'foliage');
        }
      }
    }
  }

  // 3. Woody inner boxwood stems rooted into the soil (y = 8..12)
  const stemXs = [9, 15, 22, 28, 34, 41, 47];
  for (const sx of stemXs) {
    for (let dy = 8; dy <= 12; dy++) {
      const sz = 10 + (sx % 2 === 0 ? 1 : 0);
      const bC = BARK_PALETTE[Math.floor(hash3(sx, dy, sz, 83) * BARK_PALETTE.length)];
      g.set(sx, dy, sz, bC, 'timber');
      g.set(sx, dy, sz - 1, bC, 'timber');
    }
    // Root flare at y = 9
    g.set(sx - 1, 9, 10, BARK_PALETTE[0], 'timber');
    g.set(sx + 1, 9, 11, BARK_PALETTE[1], 'timber');
  }

  // 4. Trimmed yet organic micro-voxel boxwood hedge (x = 5..50, z = 5..16, y = 10..17 + crest bumps to 18)
  for (let z = 4; z <= 17; z++) {
    for (let x = 4; x <= 51; x++) {
      for (let y = 10; y <= 18; y++) {
        const inCoreX = x >= 5 && x <= 50;
        const inCoreZ = z >= 5 && z <= 16;
        const inCoreY = y >= 10 && y <= 17;

        const isOuterX = x === 4 || x === 51;
        const isOuterZ = z === 4 || z === 17;
        const isTopBump = y === 18;

        const hF = hash3(x, y, z, 109);

        // Trim corner bevels slightly for a manicured topiary silhouette
        const isCornerCut =
          (x <= 5 || x >= 50) &&
          (z <= 5 || z >= 16) &&
          (y === 17 || y === 10);

        if (isCornerCut) continue;

        let place = false;
        if (inCoreX && inCoreZ && inCoreY) {
          // Small organic clipped-leaf dimples on outer faces
          const onFace = x === 5 || x === 50 || z === 5 || z === 16 || y === 17;
          if (!onFace || hF > 0.12) {
            place = true;
          }
        } else if (isTopBump && x >= 6 && x <= 49 && z >= 6 && z <= 15) {
          // Subtle tufted crown leaves rising cleanly to H - 1 = 18
          if (hF > 0.68 && g.isSolid(x, 17, z)) {
            place = true;
          }
        } else if ((isOuterX && inCoreZ && y >= 11 && y <= 16) || (isOuterZ && inCoreX && y >= 11 && y <= 16)) {
          // Occasional protruding clipped leaf clusters breaking straight lines
          if (hF > 0.72) {
            place = true;
          }
        }

        if (!place) continue;

        // Vertical sunlit-to-shaded leaf layering + subtle flowering buds
        let c;
        if (y >= 17) {
          c = hF > 0.94 ? FOLIAGE_BUD[Math.floor(hash3(x, y, z, 131) * FOLIAGE_BUD.length)]
            : FOLIAGE_SUN[Math.floor(hash3(x, y, z, 137) * FOLIAGE_SUN.length)];
        } else if (y >= 14) {
          if (hF > 0.95 && (isOuterZ || isOuterX)) {
            c = FOLIAGE_BUD[Math.floor(hash3(x, y, z, 139) * FOLIAGE_BUD.length)];
          } else {
            c = hF > 0.62 ? FOLIAGE_SUN[Math.floor(hash3(x, y, z, 149) * FOLIAGE_SUN.length)]
              : FOLIAGE_MID[Math.floor(hash3(x, y, z, 151) * FOLIAGE_MID.length)];
          }
        } else if (y >= 12) {
          c = hF > 0.35 ? FOLIAGE_MID[Math.floor(hash3(x, y, z, 157) * FOLIAGE_MID.length)]
            : FOLIAGE_DEEP[Math.floor(hash3(x, y, z, 163) * FOLIAGE_DEEP.length)];
        } else {
          c = FOLIAGE_DEEP[Math.floor(hash3(x, y, z, 167) * FOLIAGE_DEEP.length)];
        }

        g.set(x, y, z, c, 'foliage');
      }
    }
  }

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
