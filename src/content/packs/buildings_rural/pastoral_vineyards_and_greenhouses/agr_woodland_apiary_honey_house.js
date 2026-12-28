/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/agr_woodland_apiary_honey_house.js
 * Woodland Apiary Honey-House (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 5.20m H x 5.00m D -> 124 x 104 x 100 vox):
 * - Cozy mossy-shingle & pale-timber beekeeper's honey-house on dressed riverstone plinth
 * - Honest unobstructed 1.20m W x 2.10m H arched timber doorway (+Z) revealing warm
 *   honey-extraction bench, honeycomb crates & glowing wall sconce (`emissive_rune`)
 * - Covered front porch sheltering a golden glazed honey-jar display shelf (`glaze` jars
 *   in amber, wildflower-gold & clover-cream with brass lids) & glowing porch lantern
 * - Steep mossy-shingle gable roof with dormer vent, exposed oak rafters, birch firewood
 *   lean-to at the rear & mossy riverstone chimney peaking at 5.20m exact
 * - Flanked in a sunlit garden arc by 5 distinct woven-thatch domed skep beehives on
 *   stout timber benches, surrounded by blooming wild-clover beds (white/pink/lavender blooms)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawFootprintAnchors,
  drawHangingLantern,
  drawLine6,
  drawSkepHive,
  finishPastoralHandle,
  hash2,
  hash3,
} from './pastoral_helpers.js';

export const entryId = 'agr_woodland_apiary_honey_house';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.2; // 24 vox clear arched doorway!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'thatch',
  'tile',
  'brass',
  'iron',
  'foliage',
  'glaze',
  'emissive_rune',
]);

// Arched honey-house door centered at x = 44 (x = 32..55 -> 24 vox = 1.20m clear!)
// With cx = 66 -> xMinOff = -34, xMaxOff = -11
export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  xMinOff: -34,
  xMaxOff: -11,
  minClearHeightVox: 40, // y = 5..44 -> 2.00m rectangular clear (higher at arch crown!)
  zMinOff: 4,            // z = 58..98 clear from interior extraction room through front porch
  zMaxOff: 44,
});

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  const dimX = 132;
  const dimY = 108;
  const dimZ = 108;
  const cx = 66;
  const cz = 54;

  // Even-aligned bounds -> 0.00% drift at LOD0 & LOD1:
  // x: [4..127] = 124 vox = 6.20m, y: [0..103] = 104 vox = 5.20m, z: [4..103] = 100 vox = 5.00m
  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 103;
  const yMax = 103;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cozy woodland silver-birch, mossy riverstone & golden honeycomb painters
  const riverStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8f9089,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x575b53,
    variation: 0.085,
    seed: 411,
  });
  const riverStoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x898a82,
    plane: 'zy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x52564e,
    variation: 0.085,
    seed: 413,
  });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb6b09e,
    plane: 'xz',
    blockW: 7,
    blockD: 8,
    mortarHex: 0x6f7062,
    variation: 0.08,
    seed: 419,
  });
  const creamPlasterXY = paint('plaster', 0xebe2cc, { plane: 'xy', variance: 0.045 });
  const creamPlasterZY = paint('plaster', 0xe4dabf, { plane: 'zy', variance: 0.045 });
  const paleTimber = paint('timber', 0x9b7a52, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.075 });
  const warmOak = paint('timber', 0x725030, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.075 });
  const porchPlank = paint('timber', 0x8a6640, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.07 });
  const birchEndgrain = paint('endgrain', 0xc9b08e, { variance: 0.065 });
  const strawSkep = (x, y, z) => lerpColorHex(0xc89a42, 0xe8c468, hash2(x >> 1, y >> 1, 421));
  const darkIron = paint('metal', 0x2c3036, { variance: 0.06 });
  const warmBrass = (x, y, z) => lerpColorHex(0xb48426, 0xebbf50, (Math.sin(x * 0.35 + y * 0.3) * 0.5 + 0.5) * 0.65 + 0.2);

  // Mossy cedar-slate shingle roof courses (quantized horizontally, lush emerald moss dapple!)
  const mossyShingle = (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((z + (row & 1) * 3) / 6);
    const h = hash2(col, row + x >> 2, 431);
    let tone = lerpColorHex(0x4c5442, 0x6f7054, h);
    if (hash2(col + Math.floor(x / 6), row, 433) > 0.58) {
      tone = lerpColorHex(tone, 0x4c823a, 0.58);
    }
    return y % 3 === 0 ? shadeColorHex(tone, 0.82) : tone;
  };
  const ridgeTile = (x, y, z) => lerpColorHex(0x526146, 0x76855c, hash2(x >> 1, z >> 1, 439));
  const cloverBed = (x, y, z) => {
    const patch = hash2(x >> 2, z >> 2, 443);
    const bloom = hash2(x >> 1, z >> 1, 447);
    if (patch > 0.72 && bloom > 0.62) return 0xf2eef2; // clustered white clover
    if (patch > 0.56 && patch <= 0.72 && bloom > 0.65) return 0xe88ca8; // clustered pink clover
    if (patch > 0.44 && patch <= 0.56 && bloom > 0.68) return 0xb28ce0; // clustered lavender
    if (patch > 0.36 && patch <= 0.44 && bloom > 0.72) return 0xf2ce48; // buttercup clump
    return lerpColorHex(0x3a702e, 0x629642, hash2(x >> 2, z >> 2, 449));
  };
  const mossTuft = (x, y, z) => lerpColorHex(0x3d7330, 0x6da142, hash2(x >> 1, z >> 1, 457));
  const honeyGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.38 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff2ab : p > 0.25 ? 0xffba3c : 0xe4801e;
  };
  const honeyJarAmber = (x, y, z) => {
    const b = Math.sin(y * 0.5) * 0.5 + 0.5;
    return lerpColorHex(0xd48216, 0xf2c242, b * 0.65 + 0.2);
  };
  const honeyJarWild = (x, y, z) => lerpColorHex(0xb85e18, 0xe89a2c, (y % 4) / 4);
  const honeyJarClover = (x, y, z) => lerpColorHex(0xd8b454, 0xf0df96, (y % 4) / 4);

  const hX0 = 14;
  const hX1 = 74;
  const hZ0 = 16;
  const hZ1 = 68;
  const floorY = 4;
  const eaveY = 54;
  const ridgeY = 91;
  const doorCX = 44; // 24 vox clear doorway: x = [32..55]

  // ---------------------------------------------------------------------------
  // 1. Woodland Riverstone Pad, Stepping Path & Wild-Clover Garden Beds (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inHouse = x >= hX0 - 2 && x <= hX1 + 2 && z >= hZ0 - 2 && z <= hZ1 + 2;
      const inPorch = x >= hX0 - 2 && x <= hX1 + 2 && z >= hZ1 && z <= 84;
      const inPath = x >= doorCX - 14 && x <= doorCX + 14 && z >= 80 && z <= zMax;
      const inHiveYard = x >= hX1 && x <= 121 && z >= 20 && z <= 94;

      g.set(x, 0, z, riverStoneXY(x, 0, z), 'stone');
      g.set(x, 1, z, riverStoneXY(x, 1, z), 'stone');

      if (inHouse) {
        g.set(x, 2, z, riverStoneXY(x, 2, z), 'stone');
        g.set(x, 3, z, flagstoneXZ(x, 3, z), 'ashlar');
        g.set(x, floorY, z, porchPlank(x, floorY, z), 'timber');
      } else if (inPorch || inPath) {
        g.set(x, 2, z, riverStoneXY(x, 2, z), 'stone');
        g.set(x, 3, z, riverStoneXY(x, 3, z), 'stone');
        g.set(x, floorY, z, flagstoneXZ(x, floorY, z), 'ashlar');
      } else if (inHiveYard) {
        g.set(x, 2, z, mossTuft(x, 2, z), 'foliage');
        if (hash2(x >> 2, z >> 2, 461) > 0.58) {
          g.set(x, 3, z, flagstoneXZ(x, 3, z), 'ashlar');
        } else {
          g.set(x, 3, z, cloverBed(x, 3, z), 'foliage');
        }
      } else {
        g.set(x, 2, z, mossTuft(x, 2, z), 'foliage');
        g.set(x, 3, z, cloverBed(x, 3, z), 'foliage');
      }
    }
  }
  drawFootprintAnchors(g, xMin, xMax, zMin, zMax, cx, cz, riverStoneXY, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Cozy Honey-House Walls, Half-Timber Framing & Honest 1.20m Arched Door
  // ---------------------------------------------------------------------------
  const doorX0 = 32; // 24 vox = 1.20m!
  const doorX1 = 55;
  const doorSpringY = 44; // full 2.00m clear rectangular opening (y=5..44) before arch curves!
  const doorRad = 12;

  for (let y = floorY + 1; y <= eaveY; y += 1) {
    // West (-X) and East (+X) walls
    for (let z = hZ0; z <= hZ1; z += 1) {
      const isCorner = z <= hZ0 + 3 || z >= hZ1 - 3;
      const isPost = isCorner || Math.abs(z - 42) <= 1;
      const isBelt = y === 17 || y === 18 || y >= eaveY - 2;
      for (const wx of [hX0, hX1]) {
        const sgn = wx === hX0 ? 1 : -1;
        for (let t = 0; t <= 2; t += 1) {
          const px = wx + sgn * t;
          if (y <= 15) {
            g.set(px, y, z, riverStoneZY(px, y, z), 'stone');
          } else if (isPost || isBelt) {
            g.set(px, y, z, warmOak(px, y, z), 'timber');
          } else {
            g.set(px, y, z, creamPlasterZY(px, y, z), 'plaster');
          }
        }
      }
    }
    // North (-Z) and South (+Z) walls
    for (let x = hX0; x <= hX1; x += 1) {
      const isCorner = x <= hX0 + 3 || x >= hX1 - 3;
      const isPost = isCorner || Math.abs(x - doorX0 + 2) <= 1 || Math.abs(x - doorX1 - 2) <= 1;
      const isBelt = y === 17 || y === 18 || y >= eaveY - 2;

      // North rear wall
      for (let t = 0; t <= 2; t += 1) {
        const pz = hZ0 + t;
        if (y <= 15) {
          g.set(x, y, pz, riverStoneXY(x, y, pz), 'stone');
        } else if (isPost || isBelt) {
          g.set(x, y, pz, paleTimber(x, y, pz), 'timber');
        } else {
          g.set(x, y, pz, creamPlasterXY(x, y, pz), 'plaster');
        }
      }

      // South front wall with honest open arched doorway!
      const inDoorRect = x >= doorX0 && x <= doorX1 && y <= doorSpringY;
      const dxA = x - (doorX0 + doorX1) * 0.5;
      const dyA = y - doorSpringY;
      const inDoorArch = y > doorSpringY && Math.hypot(dxA, dyA) <= doorRad - 0.1;
      if (!inDoorRect && !inDoorArch) {
        const isArchFrame = x >= doorX0 - 3 && x <= doorX1 + 3 && (
          (y <= doorSpringY && (x < doorX0 || x > doorX1)) ||
          (y > doorSpringY && Math.hypot(dxA, dyA) <= doorRad + 2.6)
        );
        for (let t = 0; t <= 2; t += 1) {
          const pz = hZ1 - t;
          if (isArchFrame) {
            g.set(x, y, pz, paleTimber(x, y, pz), 'timber');
          } else if (y <= 15) {
            g.set(x, y, pz, riverStoneXY(x, y, pz), 'stone');
          } else if (isPost || isBelt) {
            g.set(x, y, pz, paleTimber(x, y, pz), 'timber');
          } else {
            g.set(x, y, pz, creamPlasterXY(x, y, pz), 'plaster');
          }
        }
      }
    }
  }
  // Curved diagonal half-timber braces flanking front door & side bays
  drawBeam6(g, hX0 + 3, 22, hZ1, hX0 + 13, 47, hZ1, paleTimber, 'timber', 1, 1, 1);
  drawBeam6(g, hX1 - 3, 22, hZ1, hX1 - 13, 47, hZ1, paleTimber, 'timber', 1, 1, 1);
  drawBeam6(g, hX1, 22, hZ0 + 4, hX1, 46, hZ0 + 18, warmOak, 'timber', 1, 1, 1);
  drawBeam6(g, hX1, 22, hZ1 - 4, hX1, 46, hZ1 - 18, warmOak, 'timber', 1, 1, 1);

  // Swung-open honey-oak door leaf resting cleanly beside west jamb (ZERO blocking of 32..55!)
  g.box(doorX0 - 4, floorY + 1, hZ1 + 1, doorX0 - 2, 37, hZ1 + 8, paleTimber, 'timber');
  g.box(doorX0 - 4, 15, hZ1 + 2, doorX0 - 1, 16, hZ1 + 7, darkIron, 'iron');
  g.box(doorX0 - 4, 30, hZ1 + 2, doorX0 - 1, 31, hZ1 + 7, darkIron, 'iron');
  // Golden brass honey-bee emblem plaque above doorway arch
  g.box(doorCX - 5, 51, hZ1 + 1, doorCX + 5, 55, hZ1 + 2, warmOak, 'timber');
  g.box(doorCX - 2, 52, hZ1 + 2, doorCX + 2, 54, hZ1 + 2, warmBrass, 'brass');

  // Warm recessed mullioned side windows (glowing honey-amber interior panes!)
  const addWindow = (axis, plane, u0, v0, u1, v1) => {
    for (let v = v0; v <= v1; v += 1) {
      for (let u = u0; u <= u1; u += 1) {
        const isFrame = u === u0 || u === u1 || v === v0 || v === v1 || u === Math.round((u0 + u1) * 0.5) || v === Math.round((v0 + v1) * 0.5);
        if (axis === 'z') {
          if (isFrame) g.set(u, v, plane, paleTimber(u, v, plane), 'timber');
          else {
            g.set(u, v, plane, honeyGlow(u, v, plane), 'emissive_rune');
            g.clear(u, v, plane + 1);
          }
        } else {
          if (isFrame) g.set(plane, v, u, warmOak(plane, v, u), 'timber');
          else {
            g.set(plane, v, u, honeyGlow(plane, v, u), 'emissive_rune');
          }
        }
      }
    }
    if (axis === 'z') {
      g.box(u0 - 1, v0 - 1, plane - 1, u1 + 1, v0, plane + 1, riverStoneXY, 'ashlar');
    } else {
      g.box(plane - 1, v0 - 1, u0 - 1, plane + 1, v0, u1 + 1, riverStoneZY, 'ashlar');
    }
  };
  // East garden window overlooking hives & rear window + west side window
  addWindow('x', hX1, 30, 26, 44, 42);
  addWindow('x', hX0, 30, 26, 44, 42);
  addWindow('z', hZ0, 36, 26, 52, 42);

  // ---------------------------------------------------------------------------
  // 3. Steep Mossy-Shingle Gable Roof, Dormer Vent & Riverstone Chimney (yMax=103)
  // ---------------------------------------------------------------------------
  const hCX = (hX0 + hX1) * 0.5; // 44
  const halfSpanX = (hX1 - hX0) * 0.5; // 30
  for (let z = hZ0 - 5; z <= hZ1 + 5; z += 1) {
    for (let x = hX0 - 6; x <= hX1 + 6; x += 1) {
      const tx = Math.abs(x - hCX) / (halfSpanX + 6);
      const yRoof = Math.round(eaveY - 4 + (1 - Math.min(1, tx)) * (ridgeY - eaveY + 4));
      // Thick 3-vox mossy-shingle slope shell
      g.box(x, yRoof - 2, z, x, yRoof, z, mossyShingle, 'tile');
      // Subtle lush emerald moss tufts hugging shaded roof courses
      if (tx > 0.25 && tx < 0.85 && hash2(x >> 2, z >> 2, 463) > 0.72) {
        g.set(x, yRoof + 1, z, mossTuft(x, yRoof + 1, z), 'foliage');
      }
      // Carved ridge cresting
      if (Math.abs(x - hCX) <= 1.2) {
        g.box(x, yRoof + 1, z, x, yRoof + 2, z, ridgeTile, 'tile');
      }
    }
    // Exposed rafters protruding beneath gable overhangs
    if ((z - hZ0) % 8 === 0) {
      g.box(hX0 - 5, eaveY - 5, z, hX0 - 1, eaveY - 3, z + 1, birchEndgrain, 'endgrain');
      g.box(hX1 + 1, eaveY - 5, z, hX1 + 5, eaveY - 3, z + 1, birchEndgrain, 'endgrain');
    }
  }
  // Fill front & rear gable triangles in warm cream plaster + pale-timber framing
  for (let y = eaveY; y < ridgeY; y += 1) {
    const hw = Math.floor((1 - (y - eaveY) / (ridgeY - eaveY)) * halfSpanX);
    for (const gz of [hZ0, hZ1]) {
      const sgn = gz === hZ0 ? 1 : -1;
      for (let x = hCX - hw; x <= hCX + hw; x += 1) {
        const isTrim = Math.abs(x - hCX) <= 1 || x === hCX - hw || x === hCX + hw || y === eaveY || y === 68;
        g.box(x, y, gz, x, y, gz + sgn * 2, isTrim ? paleTimber : creamPlasterXY, isTrim ? 'timber' : 'plaster');
      }
    }
  }
  // Carved timber ridge finials on front & rear gables + warm attic roundel window on front gable
  for (const fz of [hZ0 - 4, hZ1 + 4]) {
    g.box(hCX - 1, ridgeY, fz, hCX + 1, ridgeY + 5, fz + 1, warmBrass, 'brass');
  }
  // Cute round amber attic window + brass ring framing upper front gable
  g.box(hCX - 4, 65, hZ1, hCX + 4, 73, hZ1 + 1, paleTimber, 'timber');
  g.box(hCX - 3, 66, hZ1 + 1, hCX + 3, 72, hZ1 + 1, warmBrass, 'brass');
  g.box(hCX - 2, 67, hZ1 + 1, hCX + 2, 71, hZ1 + 1, honeyGlow, 'emissive_rune');
  // Cute peaked beekeeper dormer vent on east roof slope facing hive yard!
  g.box(54, 58, 36, 72, 74, 48, creamPlasterZY, 'plaster');
  g.box(60, 62, 38, 72, 72, 46, paleTimber, 'timber');
  g.box(71, 63, 40, 72, 70, 44, honeyGlow, 'emissive_rune');
  for (let z = 34; z <= 50; z += 1) {
    const tz = Math.abs(z - 42) / 8;
    const dy = Math.round(73 + (1 - Math.min(1, tz)) * 9);
    g.box(53, dy - 2, z, 74, dy, z, mossyShingle, 'tile');
  }

  // Sturdy mossy riverstone chimney on west-north flank peaking exact yMax = 103 (5.20m!)
  g.box(10, floorY, 20, 21, 96, 33, riverStoneXY, 'stone');
  g.box(9, 96, 19, 22, 99, 34, riverStoneXY, 'ashlar');
  g.box(11, 100, 21, 20, 101, 32, riverStoneXY, 'stone');
  g.box(12, 102, 22, 19, yMax, 31, riverStoneXY, 'ashlar');
  g.clearBox(14, 99, 24, 17, yMax + 1, 29);

  // ---------------------------------------------------------------------------
  // 4. Covered Front Porch, Honey-Jar Display Shelf & Glowing Porch Lantern
  // ---------------------------------------------------------------------------
  const porchZ = 82;
  // Pale-timber porch posts flanking doorway & east shelf bay (plinth bases strictly outside x=32..55!)
  for (const px of [18, 28, 59, 72]) {
    g.box(px - 1, floorY + 1, porchZ - 1, px + 1, 46, porchZ + 1, paleTimber, 'timber');
    g.box(px - 2, floorY + 1, porchZ - 2, px + 2, floorY + 4, porchZ + 2, riverStoneXY, 'ashlar');
  }
  g.box(16, 45, porchZ - 1, 74, 48, porchZ + 2, paleTimber, 'timber');
  // Sloped mossy-shingle porch awning roof (anchored solidly into south wall at y=54, well above y=44 doorway!)
  for (let z = hZ1; z <= porchZ + 4; z += 1) {
    const t = (z - hZ1) / (porchZ + 4 - hZ1);
    const ry = Math.round(54 - t * 6);
    g.box(14, ry - 1, z, 76, ry, z, mossyShingle, 'tile');
  }
  // Glowing amber porch lantern hung securely beside front arched door (x=58, clear of door!)
  g.box(56, 42, porchZ + 1, 59, 44, porchZ + 4, darkIron, 'iron');
  drawHangingLantern(g, 58, 35, porchZ + 4, 42, {
    frameFn: darkIron,
    frameMat: 'iron',
    capFn: warmBrass,
    capMat: 'brass',
    glowFn: honeyGlow,
    halfW: 2,
    halfH: 3,
  });

  // Golden Glazed Honey-Jar Display Shelf under porch east bay (x = 59..72, z = 72..78)
  const shX0 = 59;
  const shX1 = 72;
  const shZ0 = 70;
  const shZ1 = 76;
  g.box(shX0, floorY + 1, shZ0, shX1, 34, shZ0 + 1, warmOak, 'timber');
  g.box(shX0, floorY + 1, shZ0, shX0 + 1, 34, shZ1, warmOak, 'timber');
  g.box(shX1 - 1, floorY + 1, shZ0, shX1, 34, shZ1, warmOak, 'timber');
  for (const sy of [11, 20, 29]) {
    g.box(shX0, sy, shZ0, shX1, sy + 1, shZ1, paleTimber, 'timber');
  }
  // Gleaming plump honey jars (r = 1.6..2.0 so amber/gold glazes sparkle at LOD0 & LOD1!)
  const jarFns = [honeyJarAmber, honeyJarWild, honeyJarClover];
  let jIdx = 0;
  for (const sy of [13, 22]) {
    for (const jx of [62, 66, 70]) {
      const jf = jarFns[jIdx % jarFns.length];
      g.box(jx - 1, sy, 72, jx + 1, sy + 4, 75, jf, 'glaze');
      g.box(jx - 1, sy + 5, 72, jx + 1, sy + 5, 75, warmBrass, 'brass');
      jIdx += 1;
    }
  }
  // Small potted clover windowbox on west porch corner
  g.box(17, floorY + 1, 71, 28, 10, 77, warmOak, 'timber');
  g.ellipsoid(22, 13, 74, 5, 4, 3, cloverBed, 'foliage');

  // ---------------------------------------------------------------------------
  // 5. Interior Visible Through Open Arched Door + Rear Birch Firewood Lean-to
  // ---------------------------------------------------------------------------
  // Honey-extraction wooden bench & golden honeycomb crate against rear interior wall
  g.box(24, floorY + 1, 24, 62, 15, 34, warmOak, 'timber');
  g.box(28, 16, 26, 36, 22, 32, strawSkep, 'thatch');
  g.box(42, 16, 26, 48, 22, 32, honeyJarAmber, 'glaze');
  g.box(52, 16, 27, 56, 21, 31, honeyJarWild, 'glaze');
  // Interior ceiling tie-beam anchoring hanging sconce lantern cleanly into side walls
  g.box(hX0 + 1, 48, 33, hX1 - 1, 50, 35, warmOak, 'timber');
  // Warm interior hanging wall sconce glowing out through arched door
  drawHangingLantern(g, doorCX, 32, 34, 48, {
    frameFn: darkIron,
    frameMat: 'iron',
    capFn: warmBrass,
    capMat: 'brass',
    glowFn: honeyGlow,
    halfW: 2,
    halfH: 3,
  });

  // Rear elevation: sheltered firewood rack opened OUTWARD (-Z) showing stacked birch endgrain logs!
  g.box(20, floorY, 6, 56, 24, 15, paleTimber, 'timber');
  g.clearBox(22, floorY + 1, 6, 54, 21, 13);
  g.box(18, 23, 5, 58, 25, 16, mossyShingle, 'tile');
  for (let ly = floorY + 3; ly <= 18; ly += 4) {
    for (let lx = 24; lx <= 50; lx += 5) {
      g.box(lx, ly - 1, 8, lx + 3, ly + 1, 14, warmOak, 'timber');
      g.box(lx, ly - 1, 7, lx + 3, ly + 1, 7, birchEndgrain, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. 5 Distinct Woven-Thatch Domed Skep Beehives on Timber Benches & Clover Beds
  // ---------------------------------------------------------------------------
  // Bench 1 (East sunny garden bench): 3 skep beehives facing +Z / sunny yard
  const b1Y = 12;
  g.box(82, 4, 26, 121, 11, 40, warmOak, 'timber');
  g.clearBox(85, 4, 27, 118, 9, 39);
  g.box(81, b1Y, 25, 122, b1Y + 1, 41, porchPlank, 'timber');
  drawSkepHive(g, 89, b1Y + 2, 33, 5.2, 13, strawSkep, darkIron, paleTimber, false, 1);
  drawSkepHive(g, 102, b1Y + 2, 33, 5.5, 14, strawSkep, darkIron, paleTimber, true, 1);
  drawSkepHive(g, 115, b1Y + 2, 33, 5.0, 12, strawSkep, darkIron, paleTimber, false, 1);

  // Bench 2 (Front-east lower bench): 2 skep beehives facing +Z with clean spacing
  const b2Y = 11;
  g.box(83, 4, 62, 120, 10, 76, warmOak, 'timber');
  g.clearBox(86, 4, 63, 117, 8, 75);
  g.box(82, b2Y, 61, 121, b2Y + 1, 77, porchPlank, 'timber');
  drawSkepHive(g, 91, b2Y + 2, 69, 5.4, 14, strawSkep, darkIron, paleTimber, true, 1);
  drawSkepHive(g, 111, b2Y + 2, 69, 5.2, 13, strawSkep, darkIron, paleTimber, false, 1);

  // Blooming wild-clover garden beds framing benches & front walkway
  for (const [bx, bz, rx, ry, rz] of [
    [88, 50, 7, 3.6, 5], [108, 52, 8, 4.0, 5], [102, 86, 9, 3.8, 5],
    [12, 88, 6, 4.2, 6], [12, 56, 4, 4.0, 9], [116, 15, 6, 4.2, 5],
    [18, 96, 6, 3.5, 4], [76, 95, 7, 3.5, 4],
  ]) {
    g.ellipsoid(bx, 4, bz, rx, ry, rz, cloverBed, 'foliage');
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_porch`,
      minX: -2.4,
      maxX: 0.4,
      minZ: 0.8,
      maxZ: 2.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_interior_floor`,
      minX: -2.4,
      maxX: 0.2,
      minZ: -1.7,
      maxZ: 0.7,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_apiary_garden`,
      minX: 0.6,
      maxX: 2.8,
      minZ: -1.8,
      maxZ: 2.0,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'foliage',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPastoralHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    heightGroundShade: 0.11,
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
  name: '林间养蜂蜂蜜小屋',
  nameEn: 'Woodland Apiary Honey-House',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
