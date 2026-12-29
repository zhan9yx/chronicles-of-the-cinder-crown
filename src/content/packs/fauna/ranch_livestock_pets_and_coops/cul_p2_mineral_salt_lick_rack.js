/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/cul_p2_mineral_salt_lick_rack.js
 * Pack: pack_c8_ranch_livestock_pets_and_coops
 * Ranch mineral salt-lick shelter rack: rugged weathered pine timber frame reinforced
 * with forged-iron hoops and corner straps grounded on twin timber skids at gy = 0,
 * pitched overlapping wood-shingle rain canopy, mid-level slatted pine crib holding
 * crystalline pink-white and taupe mineral rock salt blocks sculpted with worn lick
 * hollows and mineral strata, and open host ports for salt blocks and ranch supplies.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_rnch_mineral_salt_lick_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '牧场矿盐舔砖架',
  category: 'furnishing',
  subCategory: 'ranch_feeder',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'salt_lick_rack',
  storageProfile: Object.freeze({ kind: 'feed_rack', slots: 4 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_salt_lick_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.52, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

const rawHostSpec = hostSpec(
  Object.freeze({
    id: 'salt_lick_crib_storage',
    kind: 'storage',
    socket: 'sock_salt_lick_rack_front',
    at: Object.freeze([0, 0.42, 0]),
    slots: 4,
    accepts: Object.freeze(['salt_block', 'feed', 'bowl', 'small_prop']),
  }),
  Object.freeze(
    displayPort(
      'salt_block_slot',
      'sock_salt_lick_rack_front',
      Object.freeze([0.132, 0.42, 0]),
      Object.freeze([0.20, 0.22, 0.20]),
      Object.freeze(['salt_block', 'feed', 'small_prop']),
      'surface'
    )
  ),
  Object.freeze(
    displayPort(
      'feed_tray_side',
      'sock_salt_lick_rack_front',
      Object.freeze([0.0, 0.228, 0.0]),
      Object.freeze([0.24, 0.24, 0.24]),
      Object.freeze(['bowl', 'pouch', 'cup', 'wooden_bucket']),
      'surface'
    )
  )
);

export const atomicSpec = Object.freeze({
  version: rawHostSpec.version,
  ports: Object.freeze(rawHostSpec.ports),
});

const VS = 0.012;
const GRID_W = 68;
const GRID_H = 88;
const GRID_D = 50;
const CX = 34;
const CZ = 25;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the grounded weathered pine sled skids (gy = 0..4), four corner posts,
 * diagonal knee braces, lower cross-stretchers, and forged-iron binding hoops.
 */
function buildTimberFrameAndIronHoops(g, pal, isLod1) {
  // 1. Grounded horizontal weathered pine base skids at gy = 0..4 (bufMinY = 0)
  for (const sideX of [-1, 1]) {
    const sx0 = CX + sideX * 21 - 3;
    const sx1 = CX + sideX * 21 + 3;
    for (let y = 0; y <= 4; y += 1) {
      const zHalf = y === 0 ? 15 : y === 1 ? 16 : 17;
      g.box(sx0, y, CZ - zHalf, sx1, y, CZ + zHalf, y <= 1 ? pal.pineDark : pal.pineMid, 'timber');
    }
    // Forged-iron skid end-caps
    for (const sideZ of [-1, 1]) {
      const ez = CZ + sideZ * 17;
      g.box(sx0, 2, ez, sx1, 4, ez, pal.ironDark, 'metal');
    }
  }

  // Lower horizontal pine cross-beams uniting the left & right skids (gy = 5..8 and gy = 16..18)
  g.box(CX - 23, 5, CZ - 11, CX + 23, 7, CZ - 9, pal.pineDark, 'timber');
  g.box(CX - 23, 5, CZ + 9, CX + 23, 7, CZ + 11, pal.pineDark, 'timber');
  g.box(CX - 22, 16, CZ - 1, CX + 22, 18, CZ + 1, pal.pineMid, 'timber');

  // 2. Four stout weathered pine corner posts rising from gy = 4 to gy = 68
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      const px = CX + sideX * 21;
      const pz = CZ + sideZ * 10;
      g.box(px - 2, 4, pz - 2, px + 2, 68, pz + 2, pal.pineMid, 'timber');

      // Diagonal timber knee-braces supporting the mid-trough & roof eaves
      strand(
        g,
        [
          [px, 22, pz],
          [px - sideX * 6, 33, pz],
        ],
        pal.pineDark,
        1.0,
        'timber'
      );
      strand(
        g,
        [
          [px, 54, pz],
          [px - sideX * 8, 65, pz],
        ],
        pal.pineDark,
        1.1,
        'timber'
      );

      // Forged-iron U-band hoops clamping each post at gy = 10..12, 33..35, 62..64
      for (const hy of [10, 33, 62]) {
        g.box(px - 3, hy, pz - 2, px + 3, hy + 1, pz + 2, pal.ironDark, 'metal');
        g.box(px - 2, hy, pz - 3, px + 2, hy + 1, pz + 3, pal.ironDark, 'metal');
        if (!isLod1) {
          g.set(px + sideX * 3, hy, pz, pal.ironHighlight(px + sideX * 3, hy, pz), 'metal');
          g.set(px, hy, pz + sideZ * 3, pal.ironHighlight(px, hy, pz + sideZ * 3), 'metal');
        }
      }
    }

    // Side pine rails connecting front & rear posts at gy = 16..18 and gy = 64..67
    const sx = CX + sideX * 21;
    g.box(sx - 1, 16, CZ - 10, sx + 1, 18, CZ + 10, pal.pineDark, 'timber');
    g.box(sx - 2, 64, CZ - 13, sx + 2, 67, CZ + 13, pal.pineLight, 'timber');
  }

  // Forged-iron halter tie-ring mounted on the left front post (-X, +Z)
  const ringX = CX - 25;
  const ringZ = CZ + 10;
  g.box(ringX + 1, 46, ringZ - 1, ringX + 2, 48, ringZ + 1, pal.ironMid, 'metal');
  strand(
    g,
    [
      [ringX, 47, ringZ - 2],
      [ringX, 43, ringZ - 2],
      [ringX, 42, ringZ],
      [ringX, 43, ringZ + 2],
      [ringX, 47, ringZ + 2],
    ],
    pal.ironHighlight,
    0.55,
    'metal'
  );
}

/**
 * Builds the mid-level slatted weathered pine salt-lick crib (gy = 32..44) with
 * drainage slats, iron corner reinforcement straps, and an open grazing throat.
 */
function buildSaltLickCrib(g, pal) {
  // Lower ranch supply tray deck flush with side rails (gy = 17..18, top = 0.228m) for feed_tray_side
  g.box(CX - 18, 17, CZ - 10, CX + 18, 18, CZ + 10, pal.pineMid, 'timber');

  // Solid timber cradle floor (gy = 32..34, top = 0.420m)
  g.box(CX - 22, 32, CZ - 12, CX + 22, 33, CZ + 12, pal.pineDark, 'timber');
  g.box(CX - 22, 34, CZ - 12, CX + 22, 34, CZ + 12, pal.pineWeathered, 'timber');

  // Low front & back containment crib lips (gy = 35..40) leaving wide licking clearance above
  g.box(CX - 22, 35, CZ - 12, CX + 22, 40, CZ - 11, pal.pineLight, 'timber');
  g.box(CX - 22, 35, CZ + 11, CX + 22, 40, CZ + 12, pal.pineLight, 'timber');

  // Slatted left & right side walls of the crib (gy = 35..45)
  for (const sideX of [-1, 1]) {
    const wx = CX + sideX * 22;
    g.box(wx - 1, 35, CZ - 11, wx + 1, 38, CZ + 11, pal.pineMid, 'timber');
    g.box(wx - 1, 41, CZ - 11, wx + 1, 44, CZ + 11, pal.pineLight, 'timber');
  }

  // Central timber divider slat separating the two mineral salt blocks
  g.box(CX - 1, 35, CZ - 10, CX + 1, 39, CZ + 10, pal.pineDark, 'timber');

  // Forged-iron crib corner reinforcement brackets
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      const cx = CX + sideX * 22;
      const cz = CZ + sideZ * 12;
      g.box(cx - 2, 35, cz - 1, cx + 2, 40, cz + 1, pal.ironMid, 'metal');
    }
  }
}

/**
 * Sculpts two chunky crystalline mineral rock salt lick blocks (pink-white Himalayan
 * salt on the left, mineral taupe-grey salt on the right) with smooth concave
 * livestock lick hollows and stratified mineral veining.
 */
function buildMineralSaltBlocks(g, pal, isLod1) {
  const blocks = [
    {
      cx: CX - 10,
      cz: CZ,
      hx: 8.2,
      hy: 13.0,
      hz: 7.4,
      hollowX: -2.0,
      hollowY: 9.5,
      hollowZ: 6.2,
      hollowR: 5.6,
      isPink: true,
    },
    // Right crib bay intentionally kept clear for salt_block_slot host port
  ];

  for (const blk of blocks) {
    for (let dy = 0; dy <= Math.ceil(blk.hy) + 1; dy += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          // Chiseled crystalline rock-block silhouette with slightly beveled upper shoulders
          const bevel = dy > blk.hy - 3 ? 0.12 * (dy - (blk.hy - 3)) : 0;
          const nx = Math.abs(dx) / (blk.hx * (1 - bevel));
          const nz = Math.abs(dz) / (blk.hz * (1 - bevel));
          const ny = dy / blk.hy;
          const superDist = Math.pow(nx, 4) + Math.pow(nz, 4);
          if (superDist > 1.0 || ny > 1.0) continue;

          // Carve smooth concave livestock lick-hollow into the front-upper shoulder
          const hDist = Math.hypot(
            dx - blk.hollowX,
            (dy - blk.hollowY) * 1.05,
            (dz - blk.hollowZ) * 0.9
          );
          if (hDist < blk.hollowR) continue;

          // Slight secondary rear wear scoop so back view is equally detailed
          const rearWear = Math.hypot(dx + blk.hollowX * 0.6, dy - (blk.hollowY - 1.5), dz + blk.hollowZ);
          if (rearWear < blk.hollowR * 0.68) continue;

          const x = Math.round(blk.cx + dx);
          const y = 35 + dy;
          const z = Math.round(blk.cz + dz);

          // Layered sedimentary mineral strata + smooth glossy licked hollow shading
          const strata = Math.sin(dy * 0.62 + dx * 0.24 + dz * 0.18);
          const inHollowWall = hDist < blk.hollowR + 1.35;
          const h = hash2D(x * 3 + y, z * 5 - y, 59);

          let cFn;
          if (blk.isPink) {
            if (inHollowWall) {
              cFn = pal.saltPinkGloss;
            } else if (strata > 0.52) {
              cFn = pal.saltWhite;
            } else if (strata < -0.42) {
              cFn = pal.saltRoseDeep;
            } else {
              cFn = pal.saltPinkMid;
            }
          } else {
            if (inHollowWall) {
              cFn = pal.saltTaupeLight;
            } else if (strata > 0.48) {
              cFn = pal.saltWhite;
            } else if (strata < -0.45) {
              cFn = pal.saltMineralDark;
            } else {
              cFn = pal.saltTaupeMid;
            }
          }

          // Fine sparkling crystal facets on unworn edges (LOD0 only)
          if (!isLod1 && !inHollowWall && superDist > 0.72 && h > 0.88) {
            cFn = pal.saltCrystalGlint;
          }

          g.set(x, y, z, cFn(x, y, z), 'glaze');
        }
      }
    }
  }

  // Scattered coarse salt crumbs on the crib floor around the blocks (LOD0 only)
  if (!isLod1) {
    const crumbs = [
      [-18, 9],
      [-14, 10],
      [-5, 9],
      [4, 9],
      [15, 9],
      [18, 8],
      [-12, -9],
      [8, -9],
    ];
    for (let i = 0; i < crumbs.length; i += 1) {
      const [cdx, cdz] = crumbs[i];
      const cx = CX + cdx;
      const cz = CZ + cdz;
      g.set(cx, 35, cz, (i % 2 === 0 ? pal.saltWhite : pal.saltPinkGloss)(cx, 35, cz), 'glaze');
    }
  }
}

/**
 * Builds the pitched overlapping wood-shingle rain-shelter canopy roof (gy = 64..86)
 * with weathered moss touches, exposed pine rafters, and forged-iron ridge brackets.
 */
function buildShingleRoof(g, pal, isLod1) {
  const halfX = 28;
  const halfZ = 18;

  // Exposed gable end rafters & central ridge beam
  g.box(CX - halfX + 1, 82, CZ - 1, CX + halfX - 1, 83, CZ + 1, pal.pineDark, 'timber');
  for (const rdx of [-21, 0, 21]) {
    strand(
      g,
      [
        [CX + rdx, 65, CZ - halfZ + 1],
        [CX + rdx, 82, CZ],
        [CX + rdx, 65, CZ + halfZ - 1],
      ],
      pal.pineDark,
      1.0,
      'timber'
    );
  }

  // Overlapping split wood-shingle roof slopes (front +Z and back -Z)
  for (let dx = -halfX; dx <= halfX; dx += 1) {
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      const adz = Math.abs(dz);
      const slopeY = 84.0 - adz * 0.88;
      // Stepped overlapping shingle courses every 4 voxels along slope
      const courseIdx = Math.floor(adz / 4);
      const yTop = Math.round(slopeY);

      const x = CX + dx;
      const z = CZ + dz;
      const shingleCol = Math.floor((dx + 40 + (courseIdx % 2) * 3) / 5);
      const isSeam = (dx + 40 + (courseIdx % 2) * 3) % 5 === 0;
      const h = hash2D(shingleCol, courseIdx + (dz < 0 ? 17 : 0), 77);

      let roofFn =
        shingleCol % 3 === 0
          ? pal.shingleWarm
          : shingleCol % 3 === 1
            ? pal.shingleMid
            : pal.shingleDark;
      let roofMat = 'thatch';
      if (isSeam) {
        roofFn = pal.shingleSeam;
        roofMat = 'timber';
      } else if (dz < -4 && h > 0.78) {
        // Subtle weathered moss & lichen on the shaded rear roof slope
        roofFn = pal.roofMoss;
        roofMat = 'plaster';
      } else if (adz >= halfZ - 1) {
        roofFn = pal.pineLight;
        roofMat = 'timber';
      }

      g.set(x, yTop, z, roofFn(x & ~3, yTop, z & ~1), roofMat);
      g.set(x, yTop - 1, z, 0x4d3a28, 'timber');
    }
  }

  // Weathered timber ridge cap & forged-iron ridge straps at gy = 85..86
  g.box(CX - halfX, 85, CZ - 1, CX + halfX, 85, CZ + 1, pal.shingleDark, 'thatch');
  for (const bdx of [-21, 0, 21]) {
    g.box(CX + bdx - 1, 85, CZ - 2, CX + bdx + 1, 86, CZ + 2, pal.ironDark, 'metal');
    if (!isLod1) {
      g.set(CX + bdx, 86, CZ, pal.ironHighlight(CX + bdx, 86, CZ), 'metal');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Rugged weathered pine timber frame
    pineDark: paint('timber', 0x5c422c),
    pineMid: paint('timber', 0x7d5c3e),
    pineLight: paint('timber', 0x9c7854),
    pineWeathered: paint('timber', 0x8a7965),

    // Split wood-shingle rain canopy & shaded moss patina
    shingleWarm: paint('thatch', 0x8c6340),
    shingleMid: paint('thatch', 0x735135),
    shingleDark: paint('thatch', 0x593e28),
    shingleSeam: paint('timber', 0x3d2a1b),
    roofMoss: paint('plaster', 0x5d7354),

    // Forged-iron reinforcement hoops, straps, bolts & halter ring
    ironDark: paint('metal', 0x2b2f36),
    ironMid: paint('metal', 0x454c57),
    ironHighlight: paint('metal', 0x6b7482),

    // Crystalline pink-white & taupe mineral rock salt lick blocks
    saltWhite: paint('glaze', 0xf7f2ee),
    saltCrystalGlint: paint('glaze', 0xffffff),
    saltPinkGloss: paint('glaze', 0xf5d6d0),
    saltPinkMid: paint('glaze', 0xe6b4ab),
    saltRoseDeep: paint('glaze', 0xc98b81),
    saltTaupeLight: paint('glaze', 0xe3d4c3),
    saltTaupeMid: paint('glaze', 0xc7b39d),
    saltMineralDark: paint('glaze', 0x9c8670),
  };

  // 1. Grounded pine sled skids, corner posts, knee-braces & forged-iron hoops
  buildTimberFrameAndIronHoops(g, pal, isLod1);

  // 2. Mid-level slatted pine salt-lick crib with iron corner brackets
  buildSaltLickCrib(g, pal);

  // 3. Crystalline pink-white & taupe mineral rock salt blocks with lick hollows
  buildMineralSaltBlocks(g, pal, isLod1);

  // 4. Pitched overlapping wood-shingle rain-shelter canopy roof
  buildShingleRoof(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
