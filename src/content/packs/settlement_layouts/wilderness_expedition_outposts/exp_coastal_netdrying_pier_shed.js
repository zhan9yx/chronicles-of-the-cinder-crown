/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/exp_coastal_netdrying_pier_shed.js
 * Coastal Fisherman's Net-Drying Pier Shed (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 5.80m H x 4.80m D -> 140 x 116 x 96 vox):
 * - Dry coastal sandbank & cobble shoal with harbor boulders, shells & marsh sea-oats (ZERO static water)
 * - Barnacle-rimmed timber pier pilings supporting a salt-bleached plank deck & stepped shore ramp
 * - Honest 1.80m W x 2.20m H unobstructed central open work-bay through the A-frame pier shed
 * - Weathered saltmarsh reed-thatch gable roof, exposed rafters & crossed gable ridgepole
 * - Sweeping 6-connected hanging woven hemp fishing nets with cork floats & stone sinker weights
 * - Stacked domed wicker lobster traps, plank cleaning table, dry tub & glazed salt crocks
 * - Heavy oak mooring bollards wrapped with thick coiled hemp hawser ropes
 * - Elevated brass-hooded storm-beacon mast & hanging gable work-lantern (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBarrel,
  drawBeaconCage,
  drawBeam6,
  drawCrate,
  drawGlazedJar,
  drawHangingLantern,
  drawRopeCoil,
  drawRoundPost,
  finishExpeditionHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './expedition_helpers.js';

export const entryId = 'exp_coastal_netdrying_pier_shed';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear open pier work bay
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'glaze',
  'sand',
  'glass',
  'emissive_rune',
]);

// Open work bay runs straight through Z across x in [56..91] (cx = 74 -> -18..+17 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 17,
  xMinOff: -18,
  xMaxOff: 17,
  minClearHeightVox: 44, // y = 18..61 (2.20m clear headroom under tie-beams at y = 62)
  zMinOff: -30, // z = 22..78
  zMaxOff: 26,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_pier_shore_approach',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.1, z: 1.4 }, max: { x: 1.1, y: 0.85, z: 2.3 } }),
    topY: 0.85,
  }),
  Object.freeze({
    id: 'span_pier_main_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.0, y: 0.85, z: -1.7 }, max: { x: 3.0, y: 0.85, z: 1.4 } }),
    topY: 0.85,
  }),
  Object.freeze({
    id: 'span_pier_work_bay',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.85, z: -1.5 }, max: { x: 0.9, y: 0.85, z: 1.3 } }),
    topY: 0.85,
  }),
]);

function drawLobsterTrap(g, cx, y0, cz, slatsFn, frameFn, ropeFn) {
  // Arched slatted domed wicker creel trap oriented along X (len 16, width 10, height 9)
  const hx = 7;
  const hz = 4;
  const h = 8;
  // Base timber skids & floor slats
  g.box(cx - hx, y0, cz - hz, cx + hx, y0, cz + hz, frameFn, 'timber');
  for (let x = cx - hx; x <= cx + hx; x += 2) {
    g.box(x, y0 + 1, cz - hz, x, y0 + 1, cz + hz, slatsFn, 'thatch');
  }
  // Curved arched ribs & woven horizontal slats (6-connected across curvature steps!)
  const wByDy = Array.from({ length: h + 1 }, (_, dy) => (
    dy === 0 ? hz : Math.max(1, Math.round(hz * Math.sqrt(Math.max(0, 1 - (dy / h) * (dy / h) * 0.94))))
  ));
  for (let x = cx - hx; x <= cx + hx; x += 1) {
    const isRib = (x - (cx - hx)) % 3 === 0 || x === cx - hx || x === cx + hx;
    for (let dy = 1; dy <= h; dy += 1) {
      const wNow = wByDy[dy];
      const wPrev = wByDy[dy - 1];
      const isBand = dy % 2 === 0 || dy === h;
      if (isRib || isBand) {
        const col = isRib ? frameFn(x, y0 + dy, cz - wNow) : slatsFn(x, y0 + dy, cz - wNow);
        const mat = isRib ? 'timber' : 'thatch';
        const spanStart = isRib ? wNow : wNow;
        const spanEnd = isRib ? Math.max(wNow, wPrev) : wNow;
        for (let ww = spanStart; ww <= spanEnd; ww += 1) {
          g.set(x, y0 + dy, cz - ww, col, mat);
          g.set(x, y0 + dy, cz + ww, col, mat);
        }
        if (dy === h) {
          g.box(x, y0 + dy, cz - wNow, x, y0 + dy, cz + wNow, isRib ? frameFn : slatsFn, mat);
        }
      }
      // Solid end panels with woven dark funnel entry mouth
      if (x === cx - hx || x === cx + hx) {
        for (let dz = -wNow + 1; dz <= wNow - 1; dz += 1) {
          const isMouth = Math.abs(dz) <= 1 && dy >= 3 && dy <= 5;
          if (!isMouth) {
            g.set(x, y0 + dy, cz + dz, slatsFn(x, y0 + dy, cz + dz), 'thatch');
          } else {
            g.set(x, y0 + dy, cz + dz, ropeFn(x, y0 + dy, cz + dz), 'fabric');
            g.set(x + (x === cx - hx ? 1 : -1), y0 + dy, cz + dz, ropeFn(x, y0 + dy, cz + dz), 'fabric');
          }
        }
      }
    }
  }
  // Rope haul bridle bar across top
  g.box(cx - 2, y0 + h + 1, cz - 1, cx + 2, y0 + h + 1, cz, ropeFn, 'fabric');
  g.set(cx - 2, y0 + h, cz, ropeFn(cx - 2, y0 + h, cz), 'fabric');
  g.set(cx + 2, y0 + h, cz, ropeFn(cx + 2, y0 + h, cz), 'fabric');
}

function buildGrid() {
  const dimX = 148;
  const dimY = 124;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..115] = 116 vox = 5.80m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural material painters (strictly canonical paint() presets)
  const bleachedDeckXZ = paint('timber', 0x8b7e69, { plane: 'xz', plankW: 3, plankLen: 22, grainAxis: 'x', variance: 0.09 });
  const bleachedWallXY = paint('timber', 0x7c705d, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.085 });
  const bleachedWallZY = paint('timber', 0x756856, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.085 });
  const driftwoodDark = (x, y, z) => {
    const grain = Math.sin(x * 0.7 + z * 0.7) * 0.5 + 0.5;
    return lerpColorHex(0x4b4338, 0x6f6554, grain * 0.45 + hash3(x >> 1, y >> 2, z >> 1, 101) * 0.55);
  };
  const sawnEndgrain = (x, y, z) => {
    const ring = Math.sin(Math.hypot((x % 7) - 3, (z % 7) - 3) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0x9a8866, 0xc9b489, ring * 0.58 + hash3(x, y, z, 107) * 0.42);
  };
  const coastalStone = paint('ashlar', 0x707474, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const barnacleShell = (x, y, z) => lerpColorHex(0xa8a79c, 0xd8d4c5, hash3(x, y, z, 113));
  const drySand = (x, y, z) => {
    const ripple = Math.sin(z * 0.45 + Math.sin(x * 0.14) * 1.8) * 0.5 + 0.5;
    return lerpColorHex(0x9a8d6e, 0xc4b58f, ripple * 0.45 + hash2(x >> 1, z >> 1, 127) * 0.55);
  };
  const dampSand = (x, y, z) => lerpColorHex(0x6d634d, 0x897c60, hash2(x >> 1, z >> 1, 131));
  const reedThatch = paint('thatch', 0x9c8952, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.10 });
  const wickerTrap = paint('thatch', 0xa68348, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 });
  const seaGrass = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 137);
    if (h > 0.88) return 0xb8a464; // sea-oat dry tip
    return lerpColorHex(0x3a6440, 0x5c8954, hash2(x, z, 139));
  };
  const kelpMoss = (x, y, z) => lerpColorHex(0x2e4e34, 0x486d42, hash3(x, y, z, 149));
  const hempNetCol = (x, y, z) => {
    const diamond = ((x + y + z) & 3) === 0 || ((x - y + z) & 3) === 0;
    const base = diamond ? 0x6f7f76 : 0x546760;
    return lerpColorHex(base, 0x9ba898, hash3(x >> 1, y >> 1, z >> 1, 151) * 0.42);
  };
  const hawserRope = (x, y, z) => lerpColorHex(0x988156, 0xc3a875, hash3(x, y, z, 157));
  const ironCol = paint('metal', 0x2f353c, { variance: 0.075 });
  const brassCol = paint('metal', 0xc99c3c, { variance: 0.065 });
  const glazeCobalt = paint('glaze', 0x2f6c88, { variance: 0.08 });
  const glazeTerracotta = paint('glaze', 0x9e5c3e, { variance: 0.07 });
  const lanternGlass = (x, y, z) => lerpColorHex(0xcbe0da, 0xe2ece8, hash3(x, y, z, 163));
  const beaconGlow = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.45 + z * 0.5) * 0.5 + 0.5;
    return p > 0.60 ? 0xffeb96 : p > 0.25 ? 0xffb236 : 0xe37620;
  };
  const buoyCork = (x, y, z) => lerpColorHex(0xa86f3e, 0xc9945a, hash3(x, y, z, 167));

  // ---------------------------------------------------------------------------
  // 1. Coastal Dry Sandbank, Cobble Shoal, Boulders & Marsh Tufts (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const isRearBank = z < 44;
      const isShoreLine = z >= 44 && z <= 64;
      const sandFn = isRearBank ? dampSand : drySand;
      // Uniform sand tint on y=0 underside avoids invisible quad bloat while keeping warm LOD1 sand
      g.set(x, 0, z, isRearBank ? 0x7b6f57 : 0xb0a07c, 'sand');
      g.set(x, 1, z, sandFn(x, 1, z), 'sand');

      const pebble = hash2(x >> 1, z >> 1, 173);
      if (isShoreLine && pebble > 0.80) {
        g.set(x, 2, z, barnacleShell(x, 2, z), 'stone');
      } else if (!isRearBank && pebble > 0.42) {
        g.set(x, 2, z, drySand(x, 2, z), 'sand');
      } else if (z > 78 && pebble > 0.28) {
        g.set(x, 2, z, drySand(x, 2, z), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, coastalStone, 'stone');

  // Rounded harbor boulders & coastal driftwood edges (no static water!)
  for (const [bx, bz, rx, ry, rz] of [
    [12, 24, 5, 4, 5],
    [13, 84, 6, 4, 5],
    [135, 22, 6, 5, 5],
    [135, 86, 5, 3, 5],
    [32, 92, 4, 3, 4],
    [114, 92, 5, 3, 4],
  ]) {
    g.ellipsoid(bx, 2, bz, rx, ry, rz, coastalStone, 'stone');
  }

  // Coastal saltmarsh sea-oat grass clumps tucked along outer bank corners
  for (const [tx, tz, rad, h] of [
    [14, 72, 4, 8], [20, 90, 4, 10], [132, 74, 4, 9], [126, 90, 4, 8],
    [18, 12, 4, 7], [128, 12, 4, 7],
  ]) {
    for (let dy = 0; dy < h; dy += 1) {
      const rNow = Math.max(1, Math.round(rad * (1 - dy / (h + 2))));
      for (let dz = -rNow; dz <= rNow; dz += 1) {
        for (let dx = -rNow; dx <= rNow; dx += 1) {
          if (Math.hypot(dx, dz) > rNow + 0.15) continue;
          const py = 2 + dy;
          if (dy > 2 && g.get(tx + dx, py - 1, tz + dz) === 0) continue;
          if (dy > 2 && hash3(tx + dx, py, tz + dz, 179) < 0.25) continue;
          g.set(tx + dx, py, tz + dz, seaGrass(tx + dx, py, tz + dz), 'foliage');
        }
      }
    }
    g.box(tx - 1, 2, tz - 1, tx + 1, 3, tz + 1, kelpMoss, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Barnacle-Rimmed Timber Pier Pilings & Cross-Stringers (y = 0..17)
  // ---------------------------------------------------------------------------
  const pileXs = [18, 42, 62, 86, 106, 130];
  const pileZs = [22, 40, 58, 76];
  for (const px of pileXs) {
    for (const pz of pileZs) {
      drawRoundPost(g, px, pz, 0, 16, 2.7, driftwoodDark, sawnEndgrain, {
        dampHeight: 9,
        dampFactor: 0.68,
        barnacleFn: barnacleShell,
        barnacleY0: 2,
        barnacleY1: 10,
      });
      // Algae / kelp collar tuft right at the damp base
      if (hash2(px, pz, 181) > 0.35) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            const d = Math.hypot(dx, dz);
            if (d >= 2.3 && d <= 3.3 && hash2(px + dx, pz + dz, 191) > 0.42) {
              g.set(px + dx, 2, pz + dz, kelpMoss(px + dx, 2, pz + dz), 'foliage');
              if (hash2(px + dx, pz + dz, 193) > 0.55) {
                g.set(px + dx, 3, pz + dz, kelpMoss(px + dx, 3, pz + dz), 'foliage');
              }
            }
          }
        }
      }
    }
  }

  // Heavy under-deck stringer beams connecting pilings along X & Z
  for (const pz of pileZs) {
    g.box(14, 12, pz - 2, 134, 14, pz + 2, driftwoodDark, 'timber');
  }
  for (const px of pileXs) {
    g.box(px - 1, 11, 18, px + 1, 13, 80, driftwoodDark, 'timber');
  }
  // Diagonal under-pier cross-bracing visible from front & sides (6-connected 2x2)
  drawBeam6(g, 18, 4, 76, 42, 13, 76, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, 106, 4, 76, 130, 13, 76, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, 18, 4, 22, 42, 13, 22, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, 106, 4, 22, 130, 13, 22, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, 18, 4, 22, 18, 13, 58, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, 130, 4, 22, 130, 13, 58, driftwoodDark, 'timber', 1, 1, 1);

  // Salt-bleached pier plank deck (y = 15..17) with recessed seam rhythm
  g.box(14, 15, 18, 134, 16, 80, bleachedDeckXZ, 'timber');
  for (let z = 18; z <= 80; z += 1) {
    if (z % 4 === 0 && z > 18 && z < 80) continue; // subtle plank groove
    for (let x = 14; x <= 134; x += 1) {
      g.set(x, 17, z, bleachedDeckXZ(x, 17, z), 'timber');
    }
  }
  // Fill subtle seam floor solidly so AO highlights plank joints
  g.box(14, 16, 18, 134, 16, 80, driftwoodDark, 'timber');
  // Edge curb rails flanking outer pier deck (clear of central stair opening x: 52..95)
  g.box(14, 18, 79, 51, 19, 80, driftwoodDark, 'timber');
  g.box(96, 18, 79, 134, 19, 80, driftwoodDark, 'timber');
  g.box(14, 18, 18, 51, 19, 19, driftwoodDark, 'timber');
  g.box(96, 18, 18, 134, 19, 19, driftwoodDark, 'timber');

  // Solid front stepped boarding stairs climbing cleanly from shore (z = 98) up to deck (z = 81)
  const stairX0 = 52;
  const stairX1 = 95;
  for (let step = 0; step < 6; step += 1) {
    const z0 = 81 + step * 3;
    const z1 = z0 + 2;
    const yTop = 15 - step * 2;
    g.box(stairX0, 1, z0, stairX1, yTop, z1, bleachedDeckXZ, 'timber');
    // Flanking heavy stair stringer curbs
    g.box(stairX0 - 2, 1, z0, stairX0 - 1, yTop + 3, z1, driftwoodDark, 'timber');
    g.box(stairX1 + 1, 1, z0, stairX1 + 2, yTop + 3, z1, driftwoodDark, 'timber');
  }
  // Short stubby handrail posts flanking stair base (strictly outside x: 56..91)
  g.box(stairX0 - 2, 1, 95, stairX0 - 1, 24, 98, driftwoodDark, 'timber');
  g.box(stairX1 + 1, 1, 95, stairX1 + 2, 24, 98, driftwoodDark, 'timber');
  drawBeam6(g, stairX0 - 2, 24, 96, stairX0 - 2, 34, 78, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, stairX1 + 1, 24, 96, stairX1 + 1, 34, 78, driftwoodDark, 'timber', 1, 1, 1);
  g.box(stairX0 - 2, 17, 77, stairX0 - 1, 35, 79, driftwoodDark, 'timber');
  g.box(stairX1 + 1, 17, 77, stairX1 + 2, 35, 79, driftwoodDark, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Open-Bay Timber Pier Shed Frame & Reed-Thatch Gable Roof
  // ---------------------------------------------------------------------------
  // Shed spans x: [44..103], z: [22..76] -> interior clear x: [48..99] (contains probe [56..91]!)
  const shedPostsX = [44, 100];
  const shedPostsZ = [22, 48, 72];
  for (const sx of shedPostsX) {
    for (const sz of shedPostsZ) {
      g.box(sx, 17, sz, sx + 3, 66, sz + 3, bleachedWallZY, 'timber');
      // Iron post base brackets
      g.box(sx - 1, 18, sz - 1, sx + 4, 21, sz + 4, ironCol, 'iron');
    }
  }
  // Longitudinal top plate beams (y = 63..66)
  g.box(43, 63, 18, 48, 66, 78, driftwoodDark, 'timber');
  g.box(99, 63, 18, 104, 66, 78, driftwoodDark, 'timber');
  // Cross tie-beams strictly at y = 63..66 (headroom below y = 62 -> 2.20m clear!)
  for (const tz of [22, 48, 72]) {
    g.box(44, 63, tz, 103, 66, tz + 3, bleachedWallXY, 'timber');
    // Diagonal knee braces tucked tightly near outer posts (strictly clear of x: 56..91!)
    drawBeam6(g, 47, 52, tz + 1, 53, 63, tz + 1, driftwoodDark, 'timber', 1, 1, 1);
    drawBeam6(g, 99, 52, tz + 1, 93, 63, tz + 1, driftwoodDark, 'timber', 1, 1, 1);
  }
  // Low windbreak waist planking on west bay (x = 44..46) & partial upper louver behind bench
  g.box(44, 18, 26, 46, 36, 47, bleachedWallZY, 'timber');
  // Open side window framing with translucent pane on west wall middle bay (z = 31..42)
  g.clearBox(44, 38, 31, 46, 52, 42);
  g.box(45, 37, 30, 45, 53, 43, lanternGlass, 'glass');
  g.box(44, 36, 30, 47, 37, 43, driftwoodDark, 'timber'); // sill
  g.box(44, 53, 30, 47, 54, 43, driftwoodDark, 'timber'); // lintel

  // Pitched A-frame timber rafters & thick weathered saltmarsh reed-thatch roof
  const ridgeX = 73.5;
  const roofZ0 = 15;
  const roofZ1 = 80;
  const eaveHalfX = 41; // spans x = 32..115
  const eaveY = 60;
  const ridgeY = 93;

  // Solid gable truss king posts & collar ties at front (z = 72) and rear (z = 22)
  for (const gz of [22, 48, 72]) {
    g.box(72, 66, gz, 75, ridgeY - 2, gz + 3, bleachedWallXY, 'timber');
    drawBeam6(g, 44, 65, gz + 1, 72, ridgeY - 3, gz + 1, driftwoodDark, 'timber', 1, 1, 1);
    drawBeam6(g, 102, 65, gz + 1, 75, ridgeY - 3, gz + 1, driftwoodDark, 'timber', 1, 1, 1);
  }
  // Heavy longitudinal ridgepole extending proudly past both gables with sawn endgrain caps
  g.box(72, ridgeY - 4, roofZ0 - 2, 75, ridgeY - 1, roofZ1 + 2, driftwoodDark, 'timber');
  g.box(72, ridgeY - 4, roofZ0 - 2, 75, ridgeY - 1, roofZ0 - 2, sawnEndgrain, 'endgrain');
  g.box(72, ridgeY - 4, roofZ1 + 2, 75, ridgeY - 1, roofZ1 + 2, sawnEndgrain, 'endgrain');

  // Sweeping concave reed-thatch roof slope (4 vox thick so zero holes & rich overhanging eaves)
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const isBarge = z === roofZ0 || z === roofZ1;
    for (let x = Math.round(ridgeX - eaveHalfX); x <= Math.round(ridgeX + eaveHalfX); x += 1) {
      const t = Math.abs(x - ridgeX) / eaveHalfX;
      // Subtle organic thatch sway near eaves
      const sag = Math.pow(t, 1.15) * (ridgeY - eaveY);
      const ySurf = Math.round(ridgeY - sag);
      const thick = t < 0.12 ? 5 : 4;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        if (dy === thick - 1) {
          g.set(x, py, z, bleachedDeckXZ(x, py, z), 'timber');
        } else if (isBarge && dy <= 1) {
          g.set(x, py, z, driftwoodDark(x, py, z), 'timber');
        } else {
          // Layered reed shingle step-tone
          const col = dy === 0 ? reedThatch(x, py, z) : shadeColorHex(reedThatch(x, py, z), 0.84);
          g.set(x, py, z, col, 'thatch');
        }
      }
      // Subtle exposed rafter tails along lower overhang
      if ((z - roofZ0) % 8 === 0 && t > 0.78) {
        g.box(x, ySurf - 5, z, x, ySurf - 4, z + 1, driftwoodDark, 'timber');
      }
    }
  }
  // Crossed timber gable ridge horns (classic BotW coastal fishing hut silhouette!)
  for (const gz of [roofZ0 + 1, roofZ1 - 1]) {
    drawBeam6(g, 66, ridgeY + 5, gz, 77, ridgeY - 3, gz, driftwoodDark, 'timber', 1, 1, 1);
    drawBeam6(g, 80, ridgeY + 5, gz, 69, ridgeY - 3, gz, driftwoodDark, 'timber', 1, 1, 1);
    g.box(65, ridgeY + 5, gz, 67, ridgeY + 6, gz + 1, sawnEndgrain, 'endgrain');
    g.box(79, ridgeY + 5, gz, 81, ridgeY + 6, gz + 1, sawnEndgrain, 'endgrain');
  }
  // Thick woven thatch ridge cap bolster
  g.box(71, ridgeY + 1, roofZ0, 76, ridgeY + 3, roofZ1, (x, y, z) => shadeColorHex(reedThatch(x, y, z), 0.78), 'thatch');
  for (let z = roofZ0 + 6; z <= roofZ1 - 6; z += 12) {
    g.box(70, ridgeY + 1, z, 77, ridgeY + 4, z + 1, driftwoodDark, 'timber'); // weighted wind-saddle poles
  }

  // ---------------------------------------------------------------------------
  // 4. Hanging Woven Hemp Fishing Nets (6-Connected, LOD1-Safe!)
  // ---------------------------------------------------------------------------
  // East drying rack standing solidly on the pier deck (x = 120, z = 24..68)
  const netX = 120;
  drawRoundPost(g, netX, 24, 17, 64, 2.2, driftwoodDark, sawnEndgrain, { capEndgrain: true });
  drawRoundPost(g, netX, 68, 17, 64, 2.2, driftwoodDark, sawnEndgrain, { capEndgrain: true });
  // Diagonal braces anchoring drying frame posts onto deck
  drawBeam6(g, netX - 10, 18, 24, netX - 1, 36, 24, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, netX - 10, 18, 68, netX - 1, 36, 68, driftwoodDark, 'timber', 1, 1, 1);
  // Top hanging yardarm & bottom weighted spreader rail (anchored cleanly into BOTH posts!)
  g.box(netX - 2, 59, 22, netX + 2, 62, 70, driftwoodDark, 'timber');
  g.box(netX - 1, 25, 25, netX + 1, 27, 67, driftwoodDark, 'timber');

  // Sweeping scalloped woven hemp net (2-vox thick 6-connected diamond relief so LOD1 stays 100% solid!)
  for (let z = 26; z <= 66; z += 1) {
    const t = (z - 26) / 40;
    const sag = Math.round(Math.sin(t * Math.PI) * 5);
    const yBot = 26 + sag;
    const bulgeX = Math.round(Math.sin(t * Math.PI) * 3);
    for (let y = yBot; y <= 59; y += 1) {
      const vt = (y - yBot) / Math.max(1, 59 - yBot);
      const waveX = Math.round(Math.sin(vt * Math.PI) * bulgeX);
      const nx = netX + waveX;
      // Solid inner core + carved woven diamond ridges for authentic net texture at close range
      const isCord = ((z + y) % 4 === 0) || ((z - y + 64) % 4 === 0) || y <= yBot + 1 || y >= 57;
      g.set(nx, y, z, isCord ? shadeColorHex(hempNetCol(nx, y, z), 1.15) : shadeColorHex(hempNetCol(nx, y, z), 0.72), 'fabric');
      g.set(nx + 1, y, z, isCord ? shadeColorHex(hempNetCol(nx + 1, y, z), 1.08) : shadeColorHex(hempNetCol(nx + 1, y, z), 0.65), 'fabric');
      // Cork floats strung along the top yardarm
      if (y === 58 && z % 5 === 0) {
        g.box(nx - 1, 57, z - 1, nx + 2, 59, z + 1, buoyCork, 'endgrain');
      }
      // Stone sinker weights lashed along the lower scalloped hem
      if (y === yBot && z % 6 === 0) {
        g.box(nx - 1, yBot - 2, z - 1, nx + 2, yBot, z + 1, coastalStone, 'stone');
      }
    }
  }
  // Vertical tie lines keeping lower curved hem connected to spreader rail every 4 vox
  for (let z = 28; z <= 64; z += 6) {
    const t = (z - 26) / 40;
    const sag = Math.round(Math.sin(t * Math.PI) * 5);
    g.box(netX - 1, 26, z, netX + 1, 26 + sag, z + 1, hawserRope, 'fabric');
  }

  // Second compact casting net draped over a horizontal peg bar on the west shed side (x = 43)
  g.box(38, 49, 28, 44, 51, 44, driftwoodDark, 'timber');
  for (let z = 29; z <= 43; z += 1) {
    const drapeH = 16 + Math.round(Math.sin(((z - 29) / 14) * Math.PI) * 6);
    for (let dy = 0; dy <= drapeH; dy += 1) {
      const py = 49 - dy;
      const col = ((z + dy) % 3 === 0 || (z - dy + 32) % 3 === 0)
        ? shadeColorHex(hempNetCol(40, py, z), 1.12)
        : shadeColorHex(hempNetCol(40, py, z), 0.72);
      g.set(40, py, z, col, 'fabric');
      g.set(41, py, z, col, 'fabric');
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Stacked Wicker Lobster Traps, Prep Table, Dry Tub & Mooring Bollards
  // ---------------------------------------------------------------------------
  // Stacked trio of domed wicker lobster traps on the west pier bay (clearly silhouetted!)
  drawLobsterTrap(g, 28, 18, 42, wickerTrap, driftwoodDark, hawserRope);
  drawLobsterTrap(g, 28, 18, 54, wickerTrap, driftwoodDark, hawserRope);
  drawLobsterTrap(g, 28, 27, 48, wickerTrap, driftwoodDark, hawserRope);

  // Fisherman's worktable tucked cleanly under the east side of the shed (x = 104..113, z = 28..56)
  // Strictly clear of open work bay x in [56..91]!
  g.box(104, 18, 28, 106, 30, 30, driftwoodDark, 'timber');
  g.box(111, 18, 28, 113, 30, 30, driftwoodDark, 'timber');
  g.box(104, 18, 54, 106, 30, 56, driftwoodDark, 'timber');
  g.box(111, 18, 54, 113, 30, 56, driftwoodDark, 'timber');
  g.box(103, 30, 26, 114, 32, 58, bleachedDeckXZ, 'timber');
  // Glazed ceramic salt jars & oil flask on table (dry vessels, zero static fluids!)
  drawGlazedJar(g, 108, 33, 33, 9, 2.7, glazeCobalt, (x, y, z) => shadeColorHex(glazeCobalt(x, y, z), 1.2));
  drawGlazedJar(g, 108, 33, 41, 7, 2.2, glazeTerracotta, (x, y, z) => shadeColorHex(glazeTerracotta(x, y, z), 1.15));
  // Brass weighing scale stand
  g.box(107, 33, 49, 110, 34, 52, brassCol, 'brass');
  g.box(108, 35, 50, 109, 41, 51, brassCol, 'brass');
  g.box(108, 40, 46, 109, 41, 55, brassCol, 'brass');

  // Empty dry wooden fish tub & supply crate on rear-west bay corner
  drawBarrel(g, 36, 18, 66, {
    radius: 3.4,
    height: 8,
    woodFn: bleachedWallZY,
    hoopFn: ironCol,
    topFn: driftwoodDark,
    openTop: true,
  });
  drawCrate(g, 20, 18, 62, 31, 27, 73, bleachedWallXY, sawnEndgrain, ironCol);

  // Heavy mooring bollards + coiled mooring hawser ropes on front pier corners
  drawRoundPost(g, 22, 74, 17, 27, 2.6, driftwoodDark, sawnEndgrain, { capEndgrain: true });
  g.box(19, 25, 73, 25, 26, 75, ironCol, 'iron'); // cleat cross-pin
  drawRopeCoil(g, 22, 18, 74, 5.2, 4, hawserRope, 'fabric', 2.4);

  drawRoundPost(g, 126, 74, 17, 27, 2.6, driftwoodDark, sawnEndgrain, { capEndgrain: true });
  g.box(123, 25, 73, 129, 26, 75, ironCol, 'iron');
  drawRopeCoil(g, 126, 18, 74, 5.2, 4, hawserRope, 'fabric', 2.4);

  // Extra loose coiled hawser beside lobster traps
  drawRopeCoil(g, 36, 18, 28, 4.4, 3, hawserRope, 'fabric', 1.7);

  // ---------------------------------------------------------------------------
  // 6. Glowing Brass Storm-Beacon Mast (y = 0..115) & Hanging Gable Lantern
  // ---------------------------------------------------------------------------
  const mastX = 20;
  const mastZ = 24;
  // Solid mast anchored straight down to ground y = 0 through the pier deck!
  drawRoundPost(g, mastX, mastZ, 0, 96, 2.8, driftwoodDark, sawnEndgrain, {
    dampHeight: 10,
    dampFactor: 0.68,
    barnacleFn: barnacleShell,
    barnacleY0: 2,
    barnacleY1: 10,
  });
  // Diagonal timber mast braces resting squarely on pier deck
  drawBeam6(g, mastX + 10, 18, mastZ, mastX + 1, 44, mastZ, driftwoodDark, 'timber', 1, 1, 1);
  drawBeam6(g, mastX, 18, mastZ + 10, mastX, 44, mastZ + 1, driftwoodDark, 'timber', 1, 1, 1);
  // Iron banding rings along mast
  for (const by of [32, 54, 78, 92]) {
    g.box(mastX - 3, by, mastZ - 3, mastX + 3, by + 1, mastZ + 3, ironCol, 'iron');
  }
  // Elevated brass beacon bracket deck & glowing caged storm-beacon (`y = 97..115`, odd top!)
  g.box(mastX - 5, 96, mastZ - 5, mastX + 5, 97, mastZ + 5, driftwoodDark, 'timber');
  drawBeaconCage(g, mastX, 98, mastZ, {
    capFn: brassCol,
    capMat: 'brass',
    frameFn: ironCol,
    frameMat: 'iron',
    glowFn: beaconGlow,
    glassFn: lanternGlass,
    halfW: 3,
    coreH: 8, // yCore0 = 100..107, yCap = 108..111, finial = 112..114
  });
  // Crisp even-odd 2x2x2 brass finial tip at y = 114..115 (exact 5.80m total height!)
  g.box(mastX - 1, 112, mastZ - 1, mastX, 115, mastZ, brassCol, 'brass');

  // Hanging brass work-lantern under front gable apex (clear above y = 61 headroom!)
  drawHangingLantern(g, 73, 73, 74, 89, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: beaconGlow,
    glassFn: lanternGlass,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });

  // Secondary warm pier lantern shifted onto outer west deck corner so lobster traps read clearly
  g.box(14, 18, 76, 17, 46, 79, driftwoodDark, 'timber');
  g.box(14, 45, 79, 17, 47, 83, ironCol, 'iron');
  drawHangingLantern(g, 16, 38, 82, 46, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: beaconGlow,
    halfW: 2,
    halfH: 2,
    chainMat: 'iron',
  });
  // Rear-west dock supply crate & glazed crock for rich back 3/4 storytelling
  drawCrate(g, 29, 18, 22, 39, 25, 32, bleachedWallXY, sawnEndgrain, ironCol);
  drawGlazedJar(g, 34, 26, 27, 7, 2.1, glazeCobalt);

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishExpeditionHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
