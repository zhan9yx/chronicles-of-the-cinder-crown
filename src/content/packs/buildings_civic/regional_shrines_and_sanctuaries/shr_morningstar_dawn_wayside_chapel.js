/**
 * @file src/content/packs/buildings_civic/regional_shrines_and_sanctuaries/shr_morningstar_dawn_wayside_chapel.js
 * Morningstar Dawn Wayside Chapel (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (4.40m W x 5.20m H x 3.80m D):
 * - Raised cobblestone meadow apron with two broad dressed-limestone front steps (+Z)
 * - Open-arched cream-limestone sanctuary pavilion with corner quoins, pilaster bays,
 *   side round-headed arches, grand front voussoir arch & carved gilded keystone boss
 * - Deep scalloped rear sanctuary alcove holding a gilded brass sun-rose relief
 *   set against dawn-blue glazed mosaic backing
 * - Two-tier stepped votive stone ledge with glowing beeswax candle bank (emissive_rune)
 * - Flanking lathe-profiled terracotta flower urns brimming with meadow blossoms
 * - Terracotta-tiled gable roof with exposed oak rafter tails, overhanging eaves,
 *   gilded dawn oculus & sunburst crest finial crowning exact 5.20m height
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  finishShrineHandle,
  hash2,
  pinFootprintBounds,
} from './shrine_helpers.js';

export const entryId = 'shr_morningstar_dawn_wayside_chapel';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'brass',
  'foliage',
  'soil',
  'glaze',
  'emissive_rune',
]);

function drawTerracottaUrn(g, ux, baseY, uz, terraFn, leafFn, petalFn) {
  // Lathe profile [dy, radius] for classic waisted Mediterranean/Morningstar urn
  const profile = [
    [0, 3.0], [1, 2.2], [2, 1.8], [3, 2.3], [4, 3.1], [5, 3.7],
    [6, 4.0], [7, 3.9], [8, 3.3], [9, 2.5], [10, 2.7], [11, 3.1],
  ];
  for (const [dy, r] of profile) {
    const y = baseY + dy;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Hollow lip interior on top two rows so potting soil shows cleanly
        if (dy >= 10 && d < r - 1.1) {
          g.set(ux + dx, y, uz + dz, 0x4b3b28, 'soil');
        } else {
          const band = dy === 6 ? 1.12 : dy === 11 ? 1.08 : 1.0;
          g.set(ux + dx, y, uz + dz, shadeColorHex(terraFn(ux + dx, y, uz + dz), band), 'tile');
        }
      }
    }
  }
  // Soil mound + cascading foliage crown + golden/rose meadow blossoms
  g.ellipsoid(ux, baseY + 12, uz, 2.8, 1.8, 2.8, leafFn, 'foliage');
  g.ellipsoid(ux, baseY + 14, uz, 3.4, 2.2, 3.4, leafFn, 'foliage');
  const petals = [
    [-2, 14, 1, 0xf2c85b], [2, 14, -1, 0xe88b98], [0, 15, 2, 0xf7e396],
    [1, 14, 2, 0xe97b62], [-2, 14, -2, 0xf2c85b], [2, 14, 1, 0xf4ece1],
    [0, 16, -1, 0xf2b544],
  ];
  for (const [px, py, pz, col] of petals) {
    g.ellipsoid(ux + px, baseY + py, uz + pz, 1.0, 0.9, 1.0, col || petalFn(ux + px, baseY + py, uz + pz), 'foliage');
  }
}

function buildGrid() {
  const dimX = 96;
  const dimY = 112;
  const dimZ = 84;
  const cx = 48;
  const cz = 41;

  // Exact target footprint: 88 x 104 x 76 voxels = 4.40m W x 5.20m H x 3.80m D
  const xMin = 4;
  const xMax = 91;
  const zMin = 4;
  const zMax = 79;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const limeXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe6dbc5,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0xafa188,
    variation: 0.06,
    seed: 101,
  });
  const limeZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xddd1b9,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0xa89980,
    variation: 0.06,
    seed: 107,
  });
  const limeXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe2d6be,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xa89c86,
    variation: 0.06,
    seed: 113,
  });
  const cobbleStone = (x, y, z) => {
    const cxCell = Math.floor(x / 4);
    const czCell = Math.floor(z / 4);
    const n = hash2(cxCell, czCell, 127);
    const isJoint = (x % 4 === 0 && (czCell & 1) === 0) || (z % 4 === 0);
    if (isJoint) return 0x7e7668;
    return n > 0.65 ? 0xbcb3a1 : n > 0.32 ? 0xa69d8c : 0x948c7d;
  };
  const creamPlasterXY = paint('plaster', 0xf0e7d4, { plane: 'xy', variance: 0.05 });
  const oakTimber = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 });
  const terraTile = (x, y, z) => {
    const row = Math.floor(z / 3);
    const waveCol = (Math.floor((x + (row & 1) * 2) / 3) * 19 + row * 7) % 11;
    const base = waveCol < 3 ? 0xb35233 : waveCol < 7 ? 0xc86440 : 0xd6774d;
    const ridge = (y % 3 === 0) ? 0.88 : 1.04;
    return shadeColorHex(base, ridge);
  };
  const terraUrn = paint('tile', 0xc2613f, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.06 });
  const guildGold = (x, y, z) => {
    const shimmer = Math.sin(x * 0.28 + y * 0.31 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0xb88628, 0xe8be53, shimmer * 0.72 + 0.2);
  };
  const dawnMosaic = paint('glaze', 0x2f5f91, { variance: 0.07 });
  const waxBody = paint('glaze', 0xe8d9b4, { variance: 0.04 });
  const meadowTurf = (x, y, z) => {
    const w = Math.sin(x * 0.17 + z * 0.19) + Math.cos(x * 0.11 - z * 0.23);
    return w > 0.6 ? 0x77a44d : w > -0.2 ? 0x588238 : 0x3e6229;
  };
  const flowerMix = (x, y, z) => {
    const n = hash2(x, z, 151);
    return n > 0.65 ? 0xf2c85b : n > 0.35 ? 0xe88b98 : 0xf4ece1;
  };
  const candleFlame = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.5 + z * 0.3) * 0.5 + 0.5;
    return p > 0.55 ? 0xfff0a3 : 0xffad38;
  };
  const soilDark = paint('plaster', 0x584430, { plane: 'xz', variance: 0.08 });

  // ---------------------------------------------------------------------------
  // 1. Meadow Turf Apron, Raised Cobblestone Terrace & Broad Approach Steps
  // ---------------------------------------------------------------------------
  const floorTopY = 10; // 0.50m sanctuary deck height
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = z - cz;
      const inOuterMargin = dx > 38 || dz < -31 || dz > 34;
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      const cornerCut = edgeX < 8 && edgeZ < 8 && (8 - edgeX) + (8 - edgeZ) > 10;
      if (cornerCut) continue;

      if (inOuterMargin) {
        const h = (dx > 41 || dz < -34 || dz > 35) ? 1 : 2;
        for (let y = 0; y <= h; y += 1) {
          g.set(x, y, z, y === h ? meadowTurf(x, y, z) : soilDark(x, y, z), y === h ? 'foliage' : 'soil');
        }
        // Scatter subtle wildflower buds on meadow border
        if (dx > 39 && dz > -28 && dz < 30 && hash2(x >> 1, z >> 1, 173) > 0.87) {
          g.set(x, h + 1, z, flowerMix(x, h + 1, z), 'foliage');
          g.set(x, h + 1, z + (z < cz ? 1 : -1), meadowTurf(x, h + 1, z), 'foliage');
        }
      } else {
        // Raised dressed-cobblestone foundation plinth
        g.set(x, 0, z, cobbleStone(x, 0, z), 'stone');
        g.set(x, 1, z, cobbleStone(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cobbleStone, 'stone');

  // Solid raised sanctuary plinth core (x: cx-34..cx+34, z: cz-28..cz+22, y: 2..10)
  for (let y = 2; y <= floorTopY; y += 1) {
    for (let z = cz - 28; z <= cz + 22; z += 1) {
      for (let x = cx - 34; x <= cx + 34; x += 1) {
        const isEdge = x === cx - 34 || x === cx + 34 || z === cz - 28 || z === cz + 22;
        if (y === floorTopY) {
          // Decorative sunburst medallion floor inlay inside chapel
          const r = Math.hypot(x - cx, z - (cz + 2));
          if (r < 9 && r >= 6) {
            g.set(x, y, z, guildGold(x, y, z), 'brass');
          } else if (r < 6) {
            g.set(x, y, z, dawnMosaic(x, y, z), 'glaze');
          } else {
            g.set(x, y, z, limeXZ(x, y, z), 'ashlar');
          }
        } else if (isEdge && y === floorTopY - 1) {
          g.set(x, y, z, shadeColorHex(limeXZ(x, y, z), 1.05), 'ashlar');
        } else if (isEdge) {
          g.set(x, y, z, x === cx - 34 || x === cx + 34 ? limeZY(x, y, z) : limeXY(x, y, z), y < 5 ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, cobbleStone(x, y, z), 'stone');
        }
      }
    }
  }

  // Broad raised cobblestone front steps (+Z) rising cleanly to floorTopY = 10
  for (let s = 0; s < 3; s += 1) {
    const syTop = 4 + s * 3;
    const sz1 = cz + 31 - s * 4;
    g.box(cx - 20, 2, cz + 22, cx + 20, syTop, sz1, cobbleStone, 'stone');
    g.box(cx - 20, syTop, sz1 - 3, cx + 20, syTop, sz1, limeXZ, 'ashlar');
  }
  // Low chamfered step cheek plinth walls anchoring terracotta flower urns
  for (const sx of [-1, 1]) {
    const px0 = sx < 0 ? cx - 32 : cx + 21;
    const px1 = sx < 0 ? cx - 21 : cx + 32;
    g.box(px0, 2, cz + 22, px1, 11, cz + 32, limeXY, 'ashlar');
    g.box(px0 - 1, 11, cz + 21, px1 + 1, 12, cz + 33, limeXZ, 'ashlar');
  }

  // Pair of sculpted terracotta flower urns on front cheek plinths
  drawTerracottaUrn(g, cx - 26, 13, cz + 27, terraUrn, meadowTurf, flowerMix);
  drawTerracottaUrn(g, cx + 26, 13, cz + 27, terraUrn, meadowTurf, flowerMix);

  // ---------------------------------------------------------------------------
  // 2. Open-Arched Cream-Limestone Sanctuary Walls, Columns & Corner Quoins
  // ---------------------------------------------------------------------------
  const wx0 = cx - 31;
  const wx1 = cx + 31;
  const wz0 = cz - 26;
  const wz1 = cz + 19;
  const wallTopY = 58;

  // Rear sanctuary wall (-Z, solid 7-vox-thick apse wall with projecting relief niches)
  for (let y = floorTopY + 1; y <= wallTopY; y += 1) {
    for (let z = wz0; z <= wz0 + 6; z += 1) {
      for (let x = wx0; x <= wx1; x += 1) {
        const isRearFace = z === wz0;
        const isFrontInner = z === wz0 + 6;
        const mat = (y >= floorTopY + 4 && y <= wallTopY - 4 && isFrontInner && Math.abs(x - cx) < 22) ? 'plaster' : 'ashlar';
        g.set(x, y, z, mat === 'plaster' ? creamPlasterXY(x, y, z) : limeXY(x, y, z), mat);
        if (isRearFace && (x <= wx0 + 4 || x >= wx1 - 4)) {
          // Alternating long-short corner quoins on rear elevation
          const quoin = (Math.floor(y / 5) % 2 === 0) ? 1.07 : 0.94;
          g.set(x, y, z - 1, shadeColorHex(limeXY(x, y, z), quoin), 'ashlar');
        }
      }
    }
  }
  // Rear exterior pilaster buttresses + arched blind medallion so back 360 view gleams
  for (const bx of [wx0 + 10, wx1 - 10]) {
    g.box(bx - 3, floorTopY + 1, wz0 - 4, bx + 3, floorTopY + 4, wz0, limeXZ, 'ashlar');
    g.box(bx - 2, floorTopY + 5, wz0 - 3, bx + 2, wallTopY - 2, wz0, limeZY, 'ashlar');
    g.box(bx - 3, wallTopY - 4, wz0 - 4, bx + 3, wallTopY - 1, wz0, limeXZ, 'ashlar');
  }
  // Exterior gilded morningstar rose emblem recessed on rear wall
  g.ellipsoid(cx, 38, wz0 - 1, 7.5, 7.5, 1.5, limeXY, 'ashlar');
  g.ellipsoid(cx, 38, wz0 - 2, 5.5, 5.5, 1.2, dawnMosaic, 'glaze');
  for (let a = 0; a < 8; a += 1) {
    const th = (a / 8) * Math.PI * 2;
    drawLine6(g, cx, 38, wz0 - 2, cx + Math.cos(th) * 5.2, 38 + Math.sin(th) * 5.2, wz0 - 2, guildGold, 'brass', 0.65);
  }
  g.ellipsoid(cx, 38, wz0 - 2, 2.0, 2.0, 1.4, guildGold, 'brass');

  // Four stout chamfered dressed-limestone corner piers with quoins, bases & molded capitals
  const piers = [
    [wx0, wz0 + 3], [wx1, wz0 + 3],
    [wx0, wz1],     [wx1, wz1],
  ];
  for (const [px, pz] of piers) {
    const bx0 = px === wx0 ? wx0 - 1 : wx1 - 7;
    const bx1 = px === wx0 ? wx0 + 7 : wx1 + 1;
    const bz0 = pz - 4;
    const bz1 = pz + 4;
    // Molded pedestal base
    g.box(bx0 - 1, floorTopY + 1, bz0 - 1, bx1 + 1, floorTopY + 6, bz1 + 1, limeXZ, 'ashlar');
    // Pier shaft with subtle corner quoin steps
    for (let y = floorTopY + 7; y <= wallTopY - 5; y += 1) {
      const qExpand = (Math.floor(y / 5) % 2 === 0) ? 1 : 0;
      g.box(bx0 - (px === wx0 ? qExpand : 0), y, bz0, bx1 + (px === wx1 ? qExpand : 0), y, bz1, limeXY, 'ashlar');
    }
    // Flared impost capital crowning pier
    g.box(bx0 - 2, wallTopY - 4, bz0 - 2, bx1 + 2, wallTopY, bz1 + 2, limeXZ, 'ashlar');
  }

  // Open side round-headed arches (-X and +X walls, wide airy walkthrough!)
  const sideArchCZ = Math.round((wz0 + 7 + wz1 - 4) * 0.5);
  const sideArchR = 14;
  const sideArchCY = 40;
  for (const sx of [wx0, wx1]) {
    const xInner = sx === wx0 ? wx0 : wx1 - 6;
    const xOuter = sx === wx0 ? wx0 + 6 : wx1;
    const outSign = sx === wx0 ? -1 : 1;
    // Low knee-high side curb sill flanking open passage (leave center clear!)
    for (let z = wz0 + 7; z <= wz1 - 5; z += 1) {
      if (Math.abs(z - sideArchCZ) < 11) continue;
      g.box(xInner, floorTopY + 1, z, xOuter, floorTopY + 9, z, limeZY, 'ashlar');
    }
    // Upper spandrel & semicircular arch ring
    for (let y = sideArchCY; y <= wallTopY; y += 1) {
      for (let z = wz0 + 7; z <= wz1 - 5; z += 1) {
        const d = Math.hypot(z - sideArchCZ, y - sideArchCY);
        if (d < sideArchR) continue;
        g.box(xInner, y, z, xOuter, y, z, limeZY, 'ashlar');
        if (d <= sideArchR + 3.2) {
          g.set(outSign < 0 ? xInner - 1 : xOuter + 1, y, z, shadeColorHex(limeZY(xInner, y, z), 1.07), 'ashlar');
        }
      }
    }
    // Carved gilded brass side keystone boss
    g.box(outSign < 0 ? xInner - 2 : xOuter + 1, sideArchCY + sideArchR, sideArchCZ - 2, outSign < 0 ? xInner - 1 : xOuter + 2, sideArchCY + sideArchR + 4, sideArchCZ + 2, guildGold, 'brass');
  }

  // Grand open front Romanesque archway (+Z facade) with proud voussoirs & gilded keystone
  const frontArchR = 22;
  const frontArchCY = 36;
  for (let y = frontArchCY; y <= wallTopY + 2; y += 1) {
    for (let x = wx0 + 7; x <= wx1 - 7; x += 1) {
      const dx = x - cx;
      const dy = y - frontArchCY;
      const d = Math.hypot(dx, dy);
      if (d < frontArchR) continue;
      g.box(x, y, wz1 - 4, x, y, wz1 + 4, limeXY, 'ashlar');
      if (d <= frontArchR + 4.2) {
        const ang = Math.atan2(dy, dx);
        const voussoir = (Math.floor((ang / Math.PI) * 11) % 2 === 0) ? 1.08 : 0.96;
        g.box(x, y, wz1 + 5, x, y, wz1 + 5, shadeColorHex(limeXY(x, y, wz1), voussoir), 'ashlar');
      }
    }
  }
  // Proud sculpted gilded sun-keystone boss hugging front arch crown seamlessly
  g.box(cx - 2, frontArchCY + frontArchR - 2, wz1 + 4, cx + 2, frontArchCY + frontArchR + 1, wz1 + 6, guildGold, 'brass');
  g.box(cx - 3, frontArchCY + frontArchR, wz1 + 5, cx + 3, frontArchCY + frontArchR + 3, wz1 + 6, guildGold, 'brass');
  g.box(cx - 1, frontArchCY + frontArchR + 3, wz1 + 5, cx + 1, frontArchCY + frontArchR + 4, wz1 + 6, guildGold, 'brass');
  // Continuous molded limestone stringcourse cornice wrapping all 4 eaves
  g.box(wx0 - 3, wallTopY - 2, wz0 - 3, wx1 + 3, wallTopY + 1, wz1 + 6, limeXZ, 'ashlar');
  g.clearBox(wx0 + 7, wallTopY - 2, wz0 + 7, wx1 - 7, wallTopY + 1, wz1 - 5);

  // ---------------------------------------------------------------------------
  // 3. Gilded Sun-Rose Relief Alcove & Glowing Beeswax Candle Bank
  // ---------------------------------------------------------------------------
  const alcCY = 37;
  const alcZ = wz0 + 7;
  // Projecting semicircular limestone alcove architrave frame on inner rear wall
  for (let y = 20; y <= 52; y += 1) {
    for (let x = cx - 15; x <= cx + 15; x += 1) {
      const dx = x - cx;
      const dy = y - alcCY;
      const d = Math.hypot(dx, dy);
      if (y >= alcCY && d > 15) continue;
      if (y >= alcCY && d < 12.2) continue;
      if (y < alcCY && Math.abs(dx) < 12.2) continue;
      g.box(x, y, alcZ, x, y, alcZ + 3, shadeColorHex(limeXY(x, y, alcZ), 1.05), 'ashlar');
    }
  }
  // Dawn-blue glazed mosaic backing behind sun-rose relief (clear recessed depth!)
  for (let y = 21; y <= alcCY + 12; y += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      const dx = x - cx;
      const dy = y - alcCY;
      if (y >= alcCY && Math.hypot(dx, dy) > 12.2) continue;
      g.set(x, y, alcZ - 1, dawnMosaic(x, y, alcZ - 1), 'glaze');
      g.set(x, y, alcZ, dawnMosaic(x, y, alcZ), 'glaze');
    }
  }
  // Gilded brass sun-rose relief: 12 radiating 2-vox solar rays + concentric petal rose
  for (let rIdx = 0; rIdx < 12; rIdx += 1) {
    const th = (rIdx / 12) * Math.PI * 2;
    const rayLen = rIdx % 2 === 0 ? 10.6 : 7.8;
    drawLine6(g, cx, alcCY, alcZ + 1, cx + Math.cos(th) * rayLen, alcCY + Math.sin(th) * rayLen, alcZ + 1, guildGold, 'brass', 0.7);
  }
  g.ellipsoid(cx, alcCY, alcZ + 2, 4.6, 4.6, 1.4, guildGold, 'brass');
  g.ellipsoid(cx, alcCY, alcZ + 3, 2.2, 2.2, 1.1, 0xffdf7a, 'emissive_rune');

  // Two-tier stepped votive altar candle ledge beneath alcove (y = 11..21)
  g.box(cx - 16, floorTopY + 1, alcZ, cx + 16, floorTopY + 7, alcZ + 9, limeXY, 'ashlar');
  g.box(cx - 17, floorTopY + 7, alcZ, cx + 17, floorTopY + 8, alcZ + 10, limeXZ, 'ashlar');
  g.box(cx - 14, floorTopY + 9, alcZ, cx + 14, floorTopY + 11, alcZ + 5, limeXZ, 'ashlar');

  // Glowing beeswax candle bank (staggered 2x2-vox wax pillars + luminous emissive_rune flames!)
  const candles = [
    [-11, floorTopY + 12, alcZ + 2, 5],
    [-7,  floorTopY + 12, alcZ + 2, 8],
    [-3,  floorTopY + 12, alcZ + 2, 6],
    [1,   floorTopY + 12, alcZ + 2, 9],
    [5,   floorTopY + 12, alcZ + 2, 7],
    [9,   floorTopY + 12, alcZ + 2, 5],
    [-9,  floorTopY + 9,  alcZ + 7, 4],
    [7,   floorTopY + 9,  alcZ + 7, 4],
    [0,   floorTopY + 9,  alcZ + 7, 6],
  ];
  for (const [ox, cy0, cz0, ch] of candles) {
    // Brass drip saucer seated flat on stone ledge
    g.box(cx + ox - 1, cy0 - 1, cz0 - 1, cx + ox + 1, cy0 - 1, cz0 + 1, guildGold, 'brass');
    // Thick ivory beeswax cylinder (2x2 footprint so LOD1 preserves cleanly)
    g.box(cx + ox, cy0, cz0, cx + ox + 1, cy0 + ch - 1, cz0 + 1, waxBody, 'glaze');
    // Glowing beeswax flame teardrop (2x2x2 core for warm LOD1 glow survival!)
    g.box(cx + ox, cy0 + ch, cz0, cx + ox + 1, cy0 + ch + 1, cz0 + 1, candleFlame, 'emissive_rune');
    g.set(cx + ox, cy0 + ch + 2, cz0, 0xfff3b5, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 4. Terracotta-Tiled Gable Roof, Exposed Rafters & Dawn Sun-Cross Finial
  // ---------------------------------------------------------------------------
  const roofBaseY = wallTopY - 2; // 56
  const roofPeakY = 92;           // 4.60m ridge crest (+ sunburst finial to 5.20m!)
  const roofRise = roofPeakY - roofBaseY;
  const roofSpanX = 40;           // Generous sheltering eaves overhang past piers
  const rz0 = wz0 - 6;
  const rz1 = wz1 + 8;

  // Cream-limestone triangular gable tympanums closing front & rear ends under pitched roof
  for (let y = wallTopY; y <= roofPeakY - 2; y += 1) {
    const t = clamp((y - roofBaseY) / roofRise, 0, 1);
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)) - 5);
    g.box(cx - hw, y, wz0, cx + hw, y, wz0 + 3, limeXY, 'ashlar');
    g.box(cx - hw, y, wz1 - 2, cx + hw, y, wz1 + 2, limeXY, 'ashlar');
    // Molded gable verge coping step
    if (hw >= 2) {
      g.box(cx - hw - 1, y, wz1 + 2, cx - hw + 1, y, wz1 + 3, shadeColorHex(limeXY(cx, y, wz1), 1.07), 'ashlar');
      g.box(cx + hw - 1, y, wz1 + 2, cx + hw + 1, y, wz1 + 3, shadeColorHex(limeXY(cx, y, wz1), 1.07), 'ashlar');
    }
  }
  // Small circular gilded dawn oculus set cleanly into front gable tympanum
  const ocY = 72;
  g.ellipsoid(cx, ocY, wz1 + 3, 5.2, 5.2, 1.3, guildGold, 'brass');
  g.ellipsoid(cx, ocY, wz1 + 4, 3.3, 3.3, 1.0, dawnMosaic, 'glaze');
  g.ellipsoid(cx, ocY, wz1 + 4, 1.4, 1.4, 1.1, 0xffdf7a, 'emissive_rune');

  // Sweeping sloped terracotta barrel-tile roof shells (solid 3-vox thickness, zero holes!)
  for (let y = roofBaseY; y <= roofPeakY; y += 1) {
    const t = (y - roofBaseY) / roofRise;
    const hw = Math.max(0, Math.round(roofSpanX * (1 - t)));
    const xL = cx - hw;
    const xR = cx + hw;
    for (let z = rz0; z <= rz1; z += 1) {
      const isBarge = z <= rz0 + 1 || z >= rz1 - 1;
      const isRafter = z % 7 === 0;
      if (isBarge || (isRafter && y <= roofBaseY + 6)) {
        g.box(xL, y - 2, z, Math.min(xL + 2, xR), y - 1, z, oakTimber, 'timber');
        g.box(Math.max(xR - 2, xL), y - 2, z, xR, y - 1, z, oakTimber, 'timber');
      }
      g.box(xL, y, z, Math.min(xL + 3, xR), y, z, terraTile, 'tile');
      g.box(Math.max(xR - 3, xL), y, z, xR, y, z, terraTile, 'tile');
    }
    // Rounded terracotta barrel ridge tiles crowning roof peak
    if (hw <= 2) {
      for (let z = rz0; z <= rz1; z += 1) {
        const capCol = (z % 4 === 0) ? 0x9b4528 : 0xd3714a;
        g.box(cx - 2, y, z, cx + 2, y + 1, z, capCol, 'tile');
      }
    }
  }
  // Exposed timber gable kingpost tie beams along front/rear overhanging verges
  drawBeam6(g, cx - 38, roofBaseY, rz1, cx, roofPeakY - 1, rz1, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 38, roofBaseY, rz1, cx, roofPeakY - 1, rz1, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, cx - 38, roofBaseY, rz0, cx, roofPeakY - 1, rz0, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 38, roofBaseY, rz0, cx, roofPeakY - 1, rz0, oakTimber, 'timber', 1, 1, 1);

  // Gilded brass dawn-cross sunburst finial crowning front peak (exact y = 103 -> 5.20m!)
  const finZ = wz1 + 2;
  g.box(cx - 2, roofPeakY, finZ - 1, cx + 2, roofPeakY + 2, finZ + 1, guildGold, 'brass');
  g.box(cx - 1, roofPeakY + 2, finZ - 1, cx + 1, 103, finZ, guildGold, 'brass');
  g.box(cx - 4, 98, finZ - 1, cx + 4, 99, finZ, guildGold, 'brass');
  // Small glowing dawn jewel at cross heart
  g.box(cx - 1, 98, finZ + 1, cx + 1, 99, finZ + 1, 0xffe68a, 'emissive_rune');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_steps`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.1,
      maxZ: 1.65,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_floor`,
      minX: -1.55,
      maxX: 1.55,
      minZ: -1.0,
      maxZ: 1.1,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_votive_ledge`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -1.05,
      maxZ: -0.55,
      topY: 1.05,
      bottomY: 0.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishShrineHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.10,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '晨星黎明路边礼拜堂',
  nameEn: 'Morningstar Dawn Wayside Chapel',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
