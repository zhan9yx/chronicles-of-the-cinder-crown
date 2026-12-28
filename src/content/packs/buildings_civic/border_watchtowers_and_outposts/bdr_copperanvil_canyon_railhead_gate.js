/**
 * @file src/content/packs/buildings_civic/border_watchtowers_and_outposts/bdr_copperanvil_canyon_railhead_gate.js
 * Copperanvil Canyon Railhead Gate (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 6.00m H x 4.80m D -> 136 x 120 x 96 vox):
 * - Stratified terracotta sandstone canyon scree apron with dust soil & wind-blown sand
 * - Straight narrow-gauge iron ore-wagon railway on recessed timber sleepers through an
 *   honest 1.70m W x 2.30m H rectangular clearance (rising to 3.10m beveled dwarven vault crown)
 * - Twin battered dark-basalt pylons reinforced with forged-metal blast bands & brass rivets
 * - Elevated bridge gallery deck topped by a riveted-bronze armored semaphore turret
 *   with two crisp crimson-and-cream mechanical signal blades reaching exact 6.00m height
 * - Twin oversized glowing amber railway signal lamps (`emissive_rune`) & stacked copper ingots
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  finishBorderHandle,
  hash2,
  hash3,
  octNorm,
  pinFootprintBounds,
} from './border_helpers.js';

export const entryId = 'bdr_copperanvil_canyon_railhead_gate';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.7; // 34 vox clear railhead portal!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'sand',
  'soil',
  'plaster',
  'emissive_rune',
]);

// Centered railhead passage: x in [55..88] (cx = 72 -> offsets -17..+16 = 34 vox = 1.70m clear!)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3, // Rail tops at y = 3 -> clear air begins y = 4!
  xMinOff: -17,
  xMaxOff: 16,
  minClearHeightVox: 46, // y = 4..49 (2.30m clear rectangular portal, 3.10m vaulted crown!)
  zMinOff: -46,
  zMaxOff: 46,
});

function buildGrid() {
  const dimX = 144;
  const dimY = 128;
  const dimZ = 104;
  const cx = 72;
  const cz = 52;

  // Even-aligned bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..139] = 136 vox = 6.80m, y: [0..119] = 120 vox = 6.00m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 99;
  const yMax = 119;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dwarven dark-basalt & canyon sandstone painters
  const basaltXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3b414a,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x1d2026,
    variation: 0.075,
    seed: 201,
  });
  const basaltZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x353b44,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x1a1d22,
    variation: 0.075,
    seed: 203,
  });
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x454c56,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x22262d,
    variation: 0.07,
    seed: 207,
  });
  const bevelStone = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 211);
    return n > 0.65 ? 0x5c6470 : n > 0.3 ? 0x4a515d : 0x3a404a;
  };
  const canyonRock = (x, y, z) => {
    const warp = Math.sin(x * 0.09 + z * 0.08) * 1.8;
    const band = Math.floor((y + warp) / 7) % 4;
    if (band === 0) return lerpColorHex(0x8e422a, 0xb85f38, hash2(x >> 1, z >> 1, 223));
    if (band === 1) return lerpColorHex(0xa85232, 0xd47d47, hash2(x >> 1, z >> 1, 227));
    if (band === 2) return lerpColorHex(0x703424, 0x994930, hash2(x >> 1, z >> 1, 229));
    return lerpColorHex(0xb46c3c, 0xdc9d62, hash2(x >> 1, z >> 1, 233));
  };
  const bronzePlate = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.24 + z * 0.18) * 0.5 + 0.5;
    return lerpColorHex(0x8c5c26, 0xd89f48, s * 0.72 + 0.2);
  };
  const copperIngot = (x, y, z) => {
    const s = Math.sin(x * 0.35 + y * 0.3 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0xc8662c, 0xf2a252, s * 0.68 + 0.24);
  };
  const forgedIron = paint('metal', 0x252932, { variance: 0.075 });
  const railSteel = (x, y, z) => lerpColorHex(0x7e8896, 0xb4bfcc, Math.sin(z * 0.4 + x * 0.2) * 0.5 + 0.5);
  const sleeperOak = paint('timber', 0x4b3322, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.085 });
  const signalRed = (x, y, z) => lerpColorHex(0x9a2a24, 0xc84334, hash2(x >> 1, y >> 1, 239));
  const signalCream = () => 0xe5dac2;
  const sandScree = paint('plaster', 0xc98b54, { plane: 'xz', variance: 0.09 });
  const dustSoil = paint('plaster', 0x6a412c, { plane: 'xz', variance: 0.095 });
  const amberSignal = (x, y, z) => {
    const p = Math.sin(x * 0.45 + y * 0.42 + z * 0.38) * 0.5 + 0.5;
    return p > 0.68 ? 0xfff0aa : p > 0.32 ? 0xff9d28 : 0xd85814;
  };

  // Passage spans x in [55..88] (34 vox = 1.70m clear!)
  const laneX0 = 55;
  const laneX1 = 88;
  const laneCX = 71.5;
  const gateZ0 = cz - 24; // 28
  const gateZ1 = cz + 24; // 76

  // ---------------------------------------------------------------------------
  // 1. Terracotta Canyon Scree Apron & Narrow-Gauge Iron Ore Railway (y = 0..3)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 8) continue;

      const inRoadbed = x >= laneX0 - 2 && x <= laneX1 + 2;
      const inYard = Math.abs(x - cx) <= 58 && Math.abs(z - cz) <= 34;

      if (inRoadbed) {
        g.set(x, 0, z, dustSoil(x, 0, z), 'soil');
        g.set(x, 1, z, basaltXZ(x, 1, z), 'stone');
        // Recessed ballast gravel & dark basalt center between sleepers
        const isSleeper = ((z - zMin) % 6 <= 2) && x >= laneX0 + 2 && x <= laneX1 - 2;
        if (isSleeper) {
          g.set(x, 2, z, sleeperOak(x, 2, z), 'timber');
        } else {
          g.set(x, 2, z, hash2(x, z, 241) > 0.45 ? dustSoil(x, 2, z) : sandScree(x, 2, z), hash2(x, z, 241) > 0.45 ? 'soil' : 'sand');
        }
      } else if (inYard) {
        g.set(x, 0, z, canyonRock(x, 0, z), 'stone');
        g.set(x, 1, z, dustSoil(x, 1, z), 'soil');
        g.set(x, 2, z, basaltXZ(x, 2, z), 'ashlar');
      } else {
        const isSand = edgeX < 12 || edgeZ < 10;
        g.set(x, 0, z, canyonRock(x, 0, z), 'stone');
        g.set(x, 1, z, isSand ? sandScree(x, 1, z) : canyonRock(x, 1, z), isSand ? 'sand' : 'stone');
        if (hash2(x >> 2, z >> 2, 251) > 0.62 && edgeX > 3 && edgeZ > 3) {
          g.set(x, 2, z, isSand ? sandScree(x, 2, z) : canyonRock(x, 2, z), isSand ? 'sand' : 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonRock, 'stone');

  // Twin Iron Ore-Wagon Rails (2-vox wide so LOD1 retains razor-sharp tracks!)
  for (const rx of [laneCX - 9.5, laneCX + 9.5]) {
    const r0 = Math.floor(rx);
    const r1 = r0 + 1;
    for (let z = zMin + 1; z <= zMax - 1; z += 1) {
      g.box(r0, 3, z, r1, 3, z, railSteel, 'iron');
      // Subtle iron spike plates on every sleeper
      if ((z - zMin) % 6 === 1) {
        g.set(r0 - 1, 2, z, forgedIron(r0 - 1, 2, z), 'forged_metal');
        g.set(r1 + 1, 2, z, forgedIron(r1 + 1, 2, z), 'forged_metal');
      }
    }
  }

  // Stratified sandstone outcrop shoulders hugging outer apron corners
  for (const [ox, oz, rx, ry, rz] of [
    [-55, -31, 9, 8, 8], [55, -30, 8, 9, 8],
    [-58, 28, 7, 5, 7], [58, 29, 7, 6, 7],
  ]) {
    g.ellipsoid(cx + ox, 3, cz + oz, rx, ry, rz, canyonRock, 'stone');
    g.ellipsoid(cx + ox * 0.96, 8, cz + oz * 0.96, rx * 0.65, ry * 0.6, rz * 0.65, canyonRock, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Battered Dwarven Basalt & Riveted-Bronze Gate Pylons
  // ---------------------------------------------------------------------------
  const galleryFloorY = 70;
  for (const sx of [-1, 1]) {
    const px0 = sx < 0 ? 18 : laneX1 + 1;
    const px1 = sx < 0 ? laneX0 - 1 : 126;
    const pMidX = Math.round((px0 + px1) * 0.5);

    for (let y = 3; y <= galleryFloorY; y += 1) {
      const batter = y < 24 ? Math.round(((24 - y) / 21) * 4) : 0;
      const bx0 = sx < 0 ? px0 - batter : px0;
      const bx1 = sx < 0 ? px1 : px1 + batter;
      const bz0 = gateZ0 - batter;
      const bz1 = gateZ1 + batter;

      for (let z = bz0; z <= bz1; z += 1) {
        for (let x = bx0; x <= bx1; x += 1) {
          // Octagonal chamfered outer corners for classic dwarven geometry
          const nearOuterX = sx < 0 ? (x - bx0 < 5) : (bx1 - x < 5);
          const nearOuterZ = (z - bz0 < 5) || (bz1 - z < 5);
          if (nearOuterX && nearOuterZ) {
            const dxC = sx < 0 ? 5 - (x - bx0) : 5 - (bx1 - x);
            const dzC = Math.min(z - bz0, bz1 - z);
            if (dxC + (5 - dzC) > 6) continue;
          }
          const nearShell = x <= bx0 + 3 || x >= bx1 - 3 || z <= bz0 + 3 || z >= bz1 - 3;
          if (!nearShell && y > 5 && y < galleryFloorY - 2) continue;

          const isBand = y === 24 || y === 25 || y === 46 || y === 47 || y >= 67;
          if (isBand) {
            g.set(x, y, z, bevelStone(x, y, z), 'ashlar');
          } else if (x === bx0 || x === bx1) {
            g.set(x, y, z, basaltZY(x, y, z), y < 18 ? 'stone' : 'ashlar');
          } else {
            g.set(x, y, z, basaltXY(x, y, z), y < 18 ? 'stone' : 'ashlar');
          }
        }
      }

      // Riveted forged-metal structural straps & terracotta relief panel insets
      if (y === 34 || y === 35 || y === 58 || y === 59) {
        g.box(bx0 - 1, y, gateZ0 - 1, bx1 + 1, y, gateZ0 - 1, forgedIron, 'forged_metal');
        g.box(bx0 - 1, y, gateZ1 + 1, bx1 + 1, y, gateZ1 + 1, forgedIron, 'forged_metal');
        const outX = sx < 0 ? bx0 - 1 : bx1 + 1;
        g.box(outX, y, gateZ0 + 4, outX, y, gateZ1 - 4, forgedIron, 'forged_metal');
      }
    }

    // Terracotta-tiled recessed clan shields flanking front & rear pylons
    for (const dir of [-1, 1]) {
      const fz = dir > 0 ? gateZ1 + 1 : gateZ0 - 1;
      g.box(pMidX - 8, 38, fz, pMidX + 8, 54, fz + dir, bronzePlate, 'brass');
      g.box(pMidX - 6, 40, fz + dir, pMidX + 6, 52, fz + dir, signalRed, 'tile');
      g.box(pMidX - 2, 43, fz + dir, pMidX + 2, 49, fz + dir, amberSignal, 'emissive_rune');
      // Brass rivets across forged belt bands
      for (let rx = pMidX - 10; rx <= pMidX + 10; rx += 5) {
        g.box(rx, 34, fz + dir, rx + 1, 35, fz + dir, bronzePlate, 'brass');
        g.box(rx, 58, fz + dir, rx + 1, 59, fz + dir, bronzePlate, 'brass');
      }
    }

    // Heavy riveted-bronze flank buttresses & sandstone wheel-bumpers
    const outFace = sx < 0 ? px0 - 2 : px1 + 2;
    for (let ry = 26; ry <= 62; ry += 12) {
      g.box(outFace - 1, ry, gateZ0 + 10, outFace + 1, ry + 3, gateZ1 - 10, bronzePlate, 'brass');
    }
    // Glowing recessed inspection slit facing outer canyon flank
    const slitX = sx < 0 ? px0 : px1;
    const inDir = sx < 0 ? 1 : -1;
    g.clearBox(slitX, 40, cz - 3, slitX + inDir * 4, 54, cz + 3);
    g.box(slitX + inDir * 3, 40, cz - 3, slitX + inDir * 4, 54, cz + 3, amberSignal, 'emissive_rune');
    g.box(slitX, 40, cz, slitX + inDir, 54, cz, forgedIron, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 3. Beveled Octagonal Dwarven Railhead Portal Span (Clear 1.70m x 2.30m+!)
  // ---------------------------------------------------------------------------
  // Full rectangular passage clear y = 4..49 (46 vox = 2.30m), vaulted octagonal rise to y = 62!
  const archSpringY = 48;
  const archCrownY = 62;
  for (let y = archSpringY; y <= galleryFloorY; y += 1) {
    for (let z = gateZ0; z <= gateZ1; z += 1) {
      for (let x = laneX0 - 2; x <= laneX1 + 2; x += 1) {
        const dx = Math.abs(x - laneCX);
        const dy = y - archSpringY;
        // Octagonal chamfered arch ceiling starting above y = 49!
        if (y < archCrownY && dx <= Math.max(0, 17 - Math.max(0, dy - 2) * 1.15)) continue;
        const isFront = z === gateZ0 || z === gateZ1;
        const isRim = (z <= gateZ0 + 2 || z >= gateZ1 - 2) && y <= archCrownY + 4 && dx <= 20;
        if (isRim && dy >= 2) {
          g.set(x, y, z, bronzePlate(x, y, z), 'brass');
          if (z === gateZ0) g.set(x, y, gateZ0 - 1, forgedIron(x, y, z), 'forged_metal');
          if (z === gateZ1) g.set(x, y, gateZ1 + 1, forgedIron(x, y, z), 'forged_metal');
        } else if (isFront) {
          g.set(x, y, z, basaltXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, bevelStone(x, y, z), 'stone');
        }
      }
    }
  }
  // Gear-tooth bronze frieze across upper lintel on front & rear
  for (const dir of [-1, 1]) {
    const fz = dir > 0 ? gateZ1 + 2 : gateZ0 - 2;
    for (let gx = laneX0 - 4; gx <= laneX1 + 4; gx += 6) {
      g.box(gx, 63, fz - dir, gx + 3, 68, fz, bronzePlate, 'brass');
    }
    // Keystone anvil bronze crest above portal center
    g.box(cx - 5, 61, fz - dir, cx + 5, 67, fz + dir, forgedIron, 'forged_metal');
    g.box(cx - 3, 63, fz, cx + 3, 65, fz + dir, amberSignal, 'emissive_rune');
  }

  // Final safety carve guaranteeing honest 34 x 46 vox unobstructed ore-rail passage!
  g.clearBox(laneX0, 4, zMin, laneX1, 49, zMax);

  // ---------------------------------------------------------------------------
  // 4. Upper Bridge Gallery Deck, Parapet & Armored Semaphore Turret (y = 70..119)
  // ---------------------------------------------------------------------------
  // Solid basalt & bronze-trimmed gallery platform spanning across both pylons
  g.box(16, galleryFloorY, gateZ0 - 2, 128, galleryFloorY + 2, gateZ1 + 2, basaltXZ, 'ashlar');
  g.box(15, galleryFloorY + 1, gateZ0 - 3, 129, galleryFloorY + 2, gateZ0 - 2, bronzePlate, 'brass');
  g.box(15, galleryFloorY + 1, gateZ1 + 2, 129, galleryFloorY + 2, gateZ1 + 3, bronzePlate, 'brass');

  // Crenellated forged-iron & basalt bridge parapet walls
  for (let x = 16; x <= 128; x += 1) {
    const isMerlon = Math.floor((x - 16) / 8) % 2 === 0;
    const wH = isMerlon ? galleryFloorY + 13 : galleryFloorY + 9;
    g.box(x, galleryFloorY + 3, gateZ0 - 2, x, wH, gateZ0, bevelStone, 'ashlar');
    g.box(x, galleryFloorY + 3, gateZ1, x, wH, gateZ1 + 2, bevelStone, 'ashlar');
    if (isMerlon) {
      g.box(x, wH + 1, gateZ0 - 3, x, wH + 2, gateZ0 + 1, bronzePlate, 'brass');
      g.box(x, wH + 1, gateZ1 - 1, x, wH + 2, gateZ1 + 3, bronzePlate, 'brass');
    }
  }
  for (let z = gateZ0 - 2; z <= gateZ1 + 2; z += 1) {
    const isMerlon = Math.floor((z - gateZ0) / 8) % 2 === 0;
    const wH = isMerlon ? galleryFloorY + 13 : galleryFloorY + 9;
    g.box(16, galleryFloorY + 3, z, 18, wH, z, bevelStone, 'ashlar');
    g.box(126, galleryFloorY + 3, z, 128, wH, z, bevelStone, 'ashlar');
    if (isMerlon) {
      g.box(15, wH + 1, z, 19, wH + 2, z, bronzePlate, 'brass');
      g.box(125, wH + 1, z, 129, wH + 2, z, bronzePlate, 'brass');
    }
  }

  // Armored Riveted-Bronze Octagonal Semaphore Turret (East-Center, y = 73..119!)
  const turX = 96;
  const turZ = cz;
  for (let y = galleryFloorY + 3; y <= 100; y += 1) {
    const rad = y < 94 ? 17 : 18;
    for (let z = turZ - rad; z <= turZ + rad; z += 1) {
      for (let x = turX - rad; x <= turX + rad; x += 1) {
        const d = octNorm(x - turX, z - turZ, rad);
        if (d > 1.0) continue;
        if (d < 0.72 && y > galleryFloorY + 4 && y < 98) continue;
        const isBelt = y === 82 || y === 93 || y >= 98;
        if (isBelt) {
          g.set(x, y, z, bronzePlate(x, y, z), 'brass');
        } else if (d > 0.91 && (Math.abs(x - turX) % 6 === 0 || Math.abs(z - turZ) % 6 === 0)) {
          g.set(x, y, z, forgedIron(x, y, z), 'forged_metal');
        } else {
          g.set(x, y, z, basaltXY(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Glowing turret observation slit windows on front, rear, and west faces
  g.box(turX - 6, 85, turZ + 14, turX + 6, 90, turZ + 17, amberSignal, 'emissive_rune');
  g.box(turX - 6, 85, turZ - 17, turX + 6, 90, turZ - 14, amberSignal, 'emissive_rune');
  g.box(turX - 17, 85, turZ - 5, turX - 14, 90, turZ + 5, amberSignal, 'emissive_rune');
  // Riveted bronze dome turret roof (y = 100..108)
  for (let i = 0; i <= 8; i += 1) {
    const r = Math.max(4, Math.round(18 * Math.cos((i / 9) * (Math.PI * 0.44))));
    for (let z = turZ - r; z <= turZ + r; z += 1) {
      for (let x = turX - r; x <= turX + r; x += 1) {
        if (octNorm(x - turX, z - turZ, r) <= 1.0) {
          g.set(x, 100 + i, z, i % 3 === 0 ? forgedIron(x, 100 + i, z) : bronzePlate(x, 100 + i, z), i % 3 === 0 ? 'forged_metal' : 'brass');
        }
      }
    }
  }
  // Tall steel semaphore mast + glowing summit beacon reaching exact yMax = 119 (6.00m!)
  g.box(turX - 2, 107, turZ - 2, turX + 2, 114, turZ + 2, forgedIron, 'forged_metal');
  g.box(turX - 3, 114, turZ - 3, turX + 3, 117, turZ + 3, amberSignal, 'emissive_rune');
  g.box(turX - 2, 118, turZ - 2, turX + 2, yMax, turZ + 2, bronzePlate, 'brass');

  // Twin Mechanical Semaphore Signal Arms! (2-vox thick, crisp crimson & cream blades!)
  // Left arm extending straight horizontal-west (CLEAR / PROCEED!)
  drawBeam6(g, turX - 2, 112, turZ + 2, turX - 28, 115, turZ + 2, forgedIron, 'forged_metal', 1, 1, 1);
  for (let bx = turX - 28; bx <= turX - 10; bx += 1) {
    const by = Math.round(115 + (bx - (turX - 28)) * -0.15);
    const stripe = Math.floor((bx - (turX - 28)) / 5) % 2 === 0;
    g.box(bx, by - 2, turZ + 1, bx, by + 2, turZ + 3, stripe ? signalRed : signalCream, stripe ? 'tile' : 'plaster');
  }
  // Right arm raised boldly diagonal-east! (tip kept strictly <= yMax = 119 -> exact 6.000m!)
  drawBeam6(g, turX + 2, 110, turZ + 2, turX + 22, yMax - 2, turZ + 2, forgedIron, 'forged_metal', 1, 1, 1);
  for (let i = 0; i <= 14; i += 1) {
    const rx = turX + 8 + i;
    const ry = Math.min(yMax - 3, Math.round(112 + i * 0.36));
    const stripe = Math.floor(i / 4) % 2 === 0;
    g.box(rx, ry - 1, turZ + 1, rx, ry + 2, turZ + 3, stripe ? signalRed : signalCream, stripe ? 'tile' : 'plaster');
  }
  // Brass pivot hub on mast with glowing amber indicator lens
  g.box(turX - 3, 110, turZ + 1, turX + 3, 114, turZ + 4, bronzePlate, 'brass');
  g.box(turX - 1, 111, turZ + 4, turX + 1, 113, turZ + 4, amberSignal, 'emissive_rune');

  // Secondary West-side dwarven exhaust vent stack balancing skyline silhouette
  g.box(30, galleryFloorY + 3, cz - 8, 44, 96, cz + 6, basaltXY, 'ashlar');
  g.box(29, 95, cz - 9, 45, 98, cz + 7, bronzePlate, 'brass');
  g.box(28, 99, cz - 10, 46, 102, cz + 8, signalRed, 'tile');
  g.box(31, 103, cz - 7, 43, 105, cz + 5, forgedIron, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Twin Oversized Amber Signal Lamps & Stacked Copper Ingots on Loading Plinths
  // ---------------------------------------------------------------------------
  // Heavy iron bracket signal lamps flanking front & rear archways
  for (const dir of [-1, 1]) {
    const fz = dir > 0 ? gateZ1 : gateZ0;
    for (const sx of [-1, 1]) {
      const lx = sx < 0 ? 48 : 96;
      g.box(lx - 1, 52, fz + (dir > 0 ? 1 : -8), lx + 1, 54, fz + (dir > 0 ? 8 : -1), forgedIron, 'forged_metal');
      drawHangingLantern(g, lx, 44, fz + dir * 7, 52, {
        frameFn: forgedIron,
        frameMat: 'forged_metal',
        capFn: bronzePlate,
        capMat: 'brass',
        glowFn: amberSignal,
        halfW: 3,
        halfH: 4,
      });
    }
  }

  // Stacked Burnished Copper Ingots resting on masonry apron plinths flanking front railhead!
  const ingotStack = (sx0, sz0) => {
    // Low stone loading pallet
    g.box(sx0, 2, sz0, sx0 + 18, 4, sz0 + 11, sleeperOak, 'timber');
    // Bottom tier: 3x2 trapezoidal copper ingots
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const ix = sx0 + 1 + c * 6;
        const iz = sz0 + 1 + r * 5;
        g.box(ix, 5, iz, ix + 4, 6, iz + 3, copperIngot, 'brass');
        g.box(ix + 1, 7, iz + 1, ix + 3, 7, iz + 2, copperIngot, 'brass');
      }
    }
    // Second cross-stacked tier
    for (let c = 0; c < 2; c += 1) {
      const ix = sx0 + 4 + c * 6;
      g.box(ix, 8, sz0 + 3, ix + 4, 9, sz0 + 7, copperIngot, 'brass');
      g.box(ix + 1, 10, sz0 + 4, ix + 3, 10, sz0 + 6, copperIngot, 'brass');
    }
    // Top crown ingot
    g.box(sx0 + 7, 11, sz0 + 3, sx0 + 11, 12, sz0 + 7, copperIngot, 'brass');
  };
  ingotStack(22, gateZ1 + 5);
  ingotStack(102, gateZ1 + 5);

  // Iron-banded timber supply crate with bright bronze corner straps & winch bollard on rear (-Z) yard
  g.box(24, 3, gateZ0 - 15, 38, 15, gateZ0 - 4, sleeperOak, 'timber');
  g.box(24, 3, gateZ0 - 15, 38, 4, gateZ0 - 4, bronzePlate, 'brass');
  g.box(24, 14, gateZ0 - 15, 38, 15, gateZ0 - 4, bronzePlate, 'brass');
  for (const cxB of [24, 37]) {
    for (const czB of [gateZ0 - 15, gateZ0 - 5]) {
      g.box(cxB, 3, czB, cxB + 1, 15, czB + 1, forgedIron, 'forged_metal');
    }
  }
  g.box(106, 3, gateZ0 - 14, 114, 13, gateZ0 - 6, basaltXY, 'ashlar');
  g.box(105, 11, gateZ0 - 15, 115, 13, gateZ0 - 5, bronzePlate, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_railhead_passage`,
      minX: -0.85,
      maxX: 0.85,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_signal_gallery`,
      minX: -2.75,
      maxX: 2.75,
      minZ: -1.25,
      maxZ: 1.25,
      topY: 3.65,
      bottomY: 2.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_loading_apron`,
      minX: -2.7,
      maxX: -0.9,
      minZ: 1.25,
      maxZ: 2.15,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBorderHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.14,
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
  name: '铜砧峡谷铁轨边关门',
  nameEn: 'Copperanvil Canyon Railhead Gate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
