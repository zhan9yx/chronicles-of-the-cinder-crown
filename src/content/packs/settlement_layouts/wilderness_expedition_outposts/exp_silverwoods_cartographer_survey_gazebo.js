/**
 * @file src/content/packs/settlement_layouts/wilderness_expedition_outposts/exp_silverwoods_cartographer_survey_gazebo.js
 * Silverwoods Cartographer Field Survey Gazebo (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 6.20m H x 6.40m D -> 128 x 124 x 128 vox):
 * - Moss-bordered forest clearing with humus soil, ferns, flagstone steps & glazed woodland toadstools
 * - Stepped hexagonal silver-ashlar plinth with broad front (+Z) and rear (-Z) stone staircases
 * - Six chamfered timber corner posts & curved botanical bracket arches (`1.60m` wide unobstructed bays!)
 * - Two-tier flared hexagonal leaf-shingle roof with celadon glaze ridge ribs & open clerestory cupola
 * - West alcove mounted brass theodolite telescope on mahogany surveyor tripod with glass optical lens
 * - East alcove A-frame pinned field-map easel with parchment contour chart & rolled chart baskets
 * - Glowing central jade survey lantern & twin front archway jade trail lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawGlazedJar,
  drawHangingLantern,
  finishExpeditionHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './expedition_helpers.js';

export const entryId = 'exp_silverwoods_cartographer_survey_gazebo';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed hexagonal front & rear archways
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'soil',
  'brass',
  'glass',
  'fabric',
  'glaze',
  'emissive_rune',
]);

// Open straight-through pavilion walkway runs along Z across x in [52..83] (cx = 68 -> -16..+15 = 32 vox = 1.60m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 7,
  xMinOff: -16,
  xMaxOff: 15,
  minClearHeightVox: 46, // y = 8..53 (2.30m clear headroom beneath carved arch lintels at y = 55)
  zMinOff: -32, // z = 36..100
  zMaxOff: 32,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_gazebo_front_steps',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.1, z: 1.85 }, max: { x: 0.9, y: 0.35, z: 2.55 } }),
    topY: 0.35,
  }),
  Object.freeze({
    id: 'span_gazebo_hex_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.8, y: 0.35, z: -1.7 }, max: { x: 1.8, y: 0.35, z: 1.7 } }),
    topY: 0.35,
  }),
  Object.freeze({
    id: 'span_gazebo_walk_bay',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.8, y: 0.35, z: -1.6 }, max: { x: 0.8, y: 0.35, z: 1.6 } }),
    topY: 0.35,
  }),
]);

/**
 * Signed hexagonal distance (flat edges parallel to X on +Z and -Z!).
 */
function hexNorm(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az / (radius * 0.8660254), (ax + az * 0.5773503) / radius);
}

function drawRolledChartBasket(g, cx, y0, cz, woodFn, rimFn, chartFn, bandFn) {
  const rad = 4.2;
  const h = 9;
  for (let dy = 0; dy < h; dy += 1) {
    const r = rad + (dy / h) * 0.6;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        if (dy > 1 && dy < h - 1 && d < r - 1.0) continue;
        const isRim = dy === h - 1;
        g.set(cx + dx, y0 + dy, cz + dz, isRim ? rimFn(cx + dx, y0 + dy, cz + dz) : woodFn(cx + dx, y0 + dy, cz + dz), isRim ? 'endgrain' : 'timber');
      }
    }
  }
  // 3 rolled parchment chart tubes sticking cleanly up out of the basket!
  const tubes = [
    [-1, -1, 13],
    [1, 0, 15],
    [0, 2, 11],
  ];
  for (const [ox, oz, th] of tubes) {
    g.box(cx + ox - 1, y0 + 2, cz + oz - 1, cx + ox, y0 + th, cz + oz, chartFn, 'fabric');
    g.box(cx + ox - 1, y0 + th - 4, cz + oz - 1, cx + ox, y0 + th - 3, cz + oz, bandFn, 'fabric');
  }
}

function buildGrid() {
  const dimX = 136;
  const dimY = 128;
  const dimZ = 136;
  const cx = 68;
  const cz = 68;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..131] = 128 vox = 6.40m, y: [0..123] = 124 vox = 6.20m, z: [4..131] = 128 vox = 6.40m
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural material painters (strictly canonical paint() presets)
  const humusSoil = (x, y, z) => lerpColorHex(0x3e3124, 0x574531, hash2(x >> 1, z >> 1, 401));
  const mossGreen = (x, y, z) => {
    const patch = Math.sin(x * 0.14 + z * 0.13) * 0.5 + 0.5;
    return lerpColorHex(0x3b6a35, 0x6ea04c, patch * 0.55 + hash3(x >> 1, y >> 1, z >> 1, 409) * 0.45);
  };
  const silverStone = paint('ashlar', 0x9aa09a, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.075 });
  const silverWall = paint('ashlar', 0x8e958e, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const roughStone = paint('ashlar', 0x6f756f, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const cedarTimber = paint('timber', 0x765536, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const darkMahogany = paint('timber', 0x4d3120, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.075 });
  const paleEndgrain = (x, y, z) => {
    const ring = Math.sin(Math.hypot((x % 7) - 3, (z % 7) - 3) * 1.45) * 0.5 + 0.5;
    return lerpColorHex(0xa88a5d, 0xd4b986, ring * 0.6 + hash3(x, y, z, 419) * 0.4);
  };
  const leafTile = paint('tile', 0x356958, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const celadonGlaze = paint('glaze', 0x5ea391, { variance: 0.08 });
  const toadstoolGlaze = paint('glaze', 0xc97b42, { variance: 0.08 });
  const brassCol = paint('metal', 0xcda03d, { variance: 0.065 });
  const optGlass = (x, y, z) => lerpColorHex(0x88ccd4, 0xc2e6e8, hash3(x, y, z, 421));
  const parchment = paint('silk', 0xdfd3b6, { variance: 0.05 });
  const crimsonWax = paint('silk', 0xa23333, { variance: 0.06 });
  const emeraldInk = paint('silk', 0x3a7048, { variance: 0.07 });
  const jadeGlow = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.5 + z * 0.5) * 0.5 + 0.5;
    return p > 0.60 ? 0xaeffd6 : p > 0.25 ? 0x4ee3a4 : 0x22a67a;
  };

  // ---------------------------------------------------------------------------
  // 1. Moss-Bordered Forest Clearing, Flagstones & Woodland Mushrooms
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r > 63.5) continue;

      g.set(x, 0, z, roughStone(x, 0, z), 'stone');
      const isOuter = r > 55;
      g.set(x, 1, z, isOuter ? humusSoil(x, 1, z) : mossGreen(x, 1, z), isOuter ? 'soil' : 'foliage');

      const mossPatch = hash2(x >> 1, z >> 1, 431);
      if (r > 47 && mossPatch > 0.36) {
        g.set(x, 2, z, mossGreen(x, 2, z), 'foliage');
      } else if (r <= 47) {
        g.set(x, 2, z, humusSoil(x, 2, z), 'soil');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Stepping flagstones leading up to front & rear entrances
  for (const [fx, fz, rad] of [
    [64, 121, 5], [72, 123, 5], [68, 114, 6],
    [64, 15, 5], [72, 13, 5], [68, 22, 6],
  ]) {
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (Math.hypot(dx, dz) > rad * 0.88) continue;
        g.box(fx + dx, 1, fz + dz, fx + dx, 2, fz + dz, silverStone, 'ashlar');
      }
    }
  }
  // Lush fern tufts & mossy forest boulders framing the pavilion clearing
  for (const [bx, bz, rad, h] of [
    [22, 26, 6, 9], [114, 26, 6, 8], [22, 110, 6, 9], [114, 110, 6, 8],
    [14, 68, 5, 7], [122, 68, 5, 7],
  ]) {
    g.ellipsoid(bx, 2, bz, rad - 1, 3, rad - 1, roughStone, 'stone');
    for (let dy = 0; dy < h; dy += 1) {
      const rNow = Math.max(1, Math.round(rad * (1 - dy / (h + 2))));
      for (let dz = -rNow; dz <= rNow; dz += 1) {
        for (let dx = -rNow; dx <= rNow; dx += 1) {
          if (Math.hypot(dx, dz) > rNow + 0.1) continue;
          const py = 2 + dy;
          if (dy > 2 && g.get(bx + dx, py - 1, bz + dz) === 0) continue;
          if (dy > 2 && hash3(bx + dx, py, bz + dz, 439) < 0.25) continue;
          g.set(bx + dx, py, bz + dz, mossGreen(bx + dx, py, bz + dz), 'foliage');
        }
      }
    }
  }
  // Tiny glazed amber woodland toadstools tucked near mossy stones
  for (const [mx, mz] of [[30, 102], [108, 104], [32, 34], [106, 36]]) {
    g.box(mx, 2, mz, mx + 1, 4, mz + 1, parchment, 'fabric');
    g.box(mx - 1, 5, mz - 1, mx + 2, 6, mz + 2, toadstoolGlaze, 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 2. Stepped Hexagonal Silver-Ashlar Plinth & Broad North/South Stairs
  // ---------------------------------------------------------------------------
  const plinthR = 48;
  for (let z = 18; z <= 118; z += 1) {
    for (let x = 18; x <= 118; x += 1) {
      const hn = hexNorm(x - cx, z - cz, plinthR);
      if (hn > 1.03) continue;
      if (hn <= 0.96) {
        g.box(x, 1, z, x, 6, z, silverWall, 'ashlar');
        // Decorative celadon compass ring inlay on y=6..7 (even-odd pair survives LOD1 downsample!)
        const dist = Math.hypot(x - cx, z - cz);
        const onRing = (dist >= 16 && dist <= 18) || (dist >= 32 && dist <= 34);
        const onAxis = Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1;
        const isInlay = onRing || (onAxis && dist <= 34);
        if (isInlay) {
          g.box(x, 6, z, x, 7, z, celadonGlaze, 'glaze');
        } else {
          g.set(x, 7, z, silverStone(x, 7, z), 'ashlar');
        }
      } else {
        // Lower stepped plinth border (y = 1..4)
        g.box(x, 1, z, x, 4, z, roughStone, 'stone');
      }
    }
  }
  // Front (+Z) and Rear (-Z) wide stepped stone entry stairs aligned with x: [50..85]
  g.box(50, 2, 108, 85, 5, 112, silverStone, 'ashlar');
  g.box(50, 2, 113, 85, 3, 116, silverStone, 'ashlar');
  g.box(50, 2, 24, 85, 5, 28, silverStone, 'ashlar');
  g.box(50, 2, 20, 85, 3, 23, silverStone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 3. Six Chamfered Timber Corner Posts, Open Archways & Waist Balustrades
  // ---------------------------------------------------------------------------
  const postR = 40;
  // Exact flat-front/flat-back hex vertices (wide bays on +Z and -Z!)
  const posts = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return [Math.round(cx + Math.cos(a) * postR), Math.round(cz + Math.sin(a) * postR)];
  });
  // Post indices: 0:(108,68 E), 1:(88,103 SE), 2:(48,103 SW), 3:(28,68 W), 4:(48,33 NW), 5:(88,33 NE)
  for (const [px, pz] of posts) {
    // Dressed stone plinth shoe
    g.box(px - 3, 7, pz - 3, px + 3, 13, pz + 3, silverWall, 'ashlar');
    // Brass base & capital collars
    g.box(px - 3, 14, pz - 3, px + 3, 15, pz + 3, brassCol, 'brass');
    g.box(px - 2, 16, pz - 2, px + 2, 65, pz + 2, cedarTimber, 'timber');
    g.box(px - 3, 60, pz - 3, px + 3, 62, pz + 3, brassCol, 'brass');
  }

  // Ring header lintel beams around all 6 sides (y = 60..64 -> clear above y = 53!)
  for (let i = 0; i < 6; i += 1) {
    const [x0, z0] = posts[i];
    const [x1, z1] = posts[(i + 1) % 6];
    drawBeam6(g, x0, 61, z0, x1, 61, z1, darkMahogany, 'timber', 2, 3, 2);
    // Curved diagonal corner knee brackets (tucked tightly near posts so clear bay stays 32 vox!)
    const dx = x1 - x0;
    const dz = z1 - z0;
    drawBeam6(g, x0, 49, z0, Math.round(x0 + dx * 0.16), 60, Math.round(z0 + dz * 0.16), cedarTimber, 'timber', 1, 1, 1);
    drawBeam6(g, x1, 49, z1, Math.round(x1 - dx * 0.16), 60, Math.round(z1 - dz * 0.16), cedarTimber, 'timber', 1, 1, 1);

    // Waist balustrades on the 4 diagonal sides ONLY (keep +Z bay i=1 and -Z bay i=4 wide open!)
    const isDoorBay = i === 1 || i === 4;
    if (!isDoorBay) {
      drawBeam6(g, x0, 22, z0, x1, 22, z1, darkMahogany, 'timber', 1, 2, 1);
      drawBeam6(g, x0, 10, z0, x1, 10, z1, cedarTimber, 'timber', 1, 1, 1);
      // Botanical vertical balusters spaced cleanly
      for (let t = 0.18; t <= 0.84; t += 0.16) {
        const bx = Math.round(x0 + dx * t);
        const bz = Math.round(z0 + dz * t);
        g.box(bx, 11, bz, bx + 1, 22, bz + 1, cedarTimber, 'timber');
        g.box(bx, 15, bz, bx + 1, 17, bz + 1, brassCol, 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Two-Tier Sweeping Hexagonal Leaf-Shingle Roof & Clerestory Cupola
  // ---------------------------------------------------------------------------
  const lowerEaveR = 54;
  const lowerTopR = 17;
  for (let z = 12; z <= 124; z += 1) {
    for (let x = 12; x <= 124; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const hn = hexNorm(dx, dz, lowerEaveR);
      if (hn > 1.01) continue;
      const innerCut = hexNorm(dx, dz, lowerTopR);
      if (innerCut < 0.88) continue;

      const t = clamp01((hn - 0.31) / 0.70);
      // Graceful concave pagoda-inspired botanical flare!
      const ySurf = Math.round(88 - Math.pow(t, 0.82) * 29);

      // Highlight the 6 hexagonal ridge hip ribs with celadon glazed tiles!
      const angle = Math.atan2(dz, dx);
      const deg = ((angle * 180) / Math.PI + 360) % 60;
      const isHipRib = deg <= 4.2 || deg >= 55.8;

      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        if (dy === 2) {
          g.set(x, py, z, darkMahogany(x, py, z), 'timber');
        } else if (isHipRib && dy === 0) {
          g.set(x, py + 1, z, celadonGlaze(x, py + 1, z), 'glaze');
          g.set(x, py, z, celadonGlaze(x, py, z), 'glaze');
        } else {
          g.set(x, py, z, dy === 0 ? leafTile(x, py, z) : shadeColorHex(leafTile(x, py, z), 0.82), 'tile');
        }
      }
      // Subtle brass upturned corner tip accents at the 6 roof points
      if (isHipRib && hn > 0.96) {
        g.box(x, ySurf, z, x, ySurf + 2, z, brassCol, 'brass');
      }
    }
  }
  // Exposed radial interior rafters converging into central cupola collar ring
  for (const [px, pz] of posts) {
    drawBeam6(g, px, 61, pz, Math.round(cx + (px - cx) * 0.35), 86, Math.round(cz + (pz - cz) * 0.35), darkMahogany, 'timber', 1, 1, 1);
  }

  // Open glazed clerestory cupola tier (y = 85..100, radius 16)
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const vx = Math.round(cx + Math.cos(a) * 15);
    const vz = Math.round(cz + Math.sin(a) * 15);
    g.box(vx - 1, 84, vz - 1, vx + 1, 100, vz + 1, darkMahogany, 'timber');
    const aNext = ((i + 1) * Math.PI) / 3;
    const nx = Math.round(cx + Math.cos(aNext) * 15);
    const nz = Math.round(cz + Math.sin(aNext) * 15);
    drawBeam6(g, vx, 85, vz, nx, 85, nz, brassCol, 'brass', 1, 1, 1);
    drawBeam6(g, vx, 99, vz, nx, 99, nz, darkMahogany, 'timber', 1, 1, 1);
    // Translucent cupola glass panes wrapping interior lantern chamber
    drawBeam6(g, vx, 87, vz, nx, 87, nz, optGlass, 'glass', 0, 10, 0);
  }
  // Upper cupola ring beam anchoring central survey lantern solidly into cupola posts!
  g.box(cx - 15, 91, cz - 1, cx + 15, 93, cz + 1, darkMahogany, 'timber');
  g.box(cx - 1, 91, cz - 15, cx + 1, 93, cz + 15, darkMahogany, 'timber');

  // Sweeping upper hexagonal cupola cap (y = 99..113) + brass compass finial spire (y = 123!)
  for (let z = 44; z <= 92; z += 1) {
    for (let x = 44; x <= 92; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const hn = hexNorm(dx, dz, 22);
      if (hn > 1.0) continue;
      const ySurf = Math.round(113 - hn * 14);
      const deg = (((Math.atan2(dz, dx) * 180) / Math.PI) + 360) % 60;
      const isHip = deg <= 6 || deg >= 54;
      g.box(x, ySurf - 2, z, x, ySurf - 1, z, leafTile, 'tile');
      g.set(x, ySurf, z, isHip ? celadonGlaze(x, ySurf, z) : leafTile(x, ySurf, z), isHip ? 'glaze' : 'tile');
    }
  }
  // Crisp brass compass finial spire (`y = 113..123`, even-odd 2x2 top!)
  g.box(cx - 2, 113, cz - 2, cx + 1, 115, cz + 1, brassCol, 'brass');
  g.box(cx - 1, 116, cz - 1, cx, 123, cz, brassCol, 'brass');
  g.box(cx - 6, 118, cz - 1, cx + 5, 119, cz, brassCol, 'brass');
  g.box(cx - 1, 118, cz - 6, cx, 119, cz + 5, brassCol, 'brass');

  // ---------------------------------------------------------------------------
  // 5. West Alcove: Mounted Brass Theodolite Telescope on Surveyor Tripod
  //    (strictly at x <= 49 -> clear of unobstructed walkway x in [52..83]!)
  // ---------------------------------------------------------------------------
  const thX = 41;
  const thZ = 68;
  // 3 sturdy grounded mahogany tripod legs converging onto brass tribrach plate (y = 32)
  drawBeam6(g, thX - 7, 8, thZ - 6, thX, 32, thZ, darkMahogany, 'timber', 1, 1, 1);
  drawBeam6(g, thX - 7, 8, thZ + 6, thX, 32, thZ, darkMahogany, 'timber', 1, 1, 1);
  drawBeam6(g, thX + 6, 8, thZ, thX, 32, thZ, darkMahogany, 'timber', 1, 1, 1);
  // Central brass leveling column & plumb stabilizer brace
  g.box(thX - 1, 18, thZ - 1, thX + 1, 32, thZ + 1, brassCol, 'brass');
  drawBeam6(g, thX - 4, 18, thZ - 3, thX, 18, thZ, darkMahogany, 'timber', 0, 1, 0);
  drawBeam6(g, thX - 4, 18, thZ + 3, thX, 18, thZ, darkMahogany, 'timber', 0, 1, 0);
  drawBeam6(g, thX + 3, 18, thZ, thX, 18, thZ, darkMahogany, 'timber', 0, 1, 0);
  // Brass tribrach leveling disk & vertical azimuth ring
  g.box(thX - 3, 32, thZ - 3, thX + 3, 34, thZ + 3, brassCol, 'brass');
  g.box(thX - 1, 35, thZ - 3, thX + 1, 41, thZ + 3, brassCol, 'brass');
  // Stepped angled brass spyglass tube aiming gently skyward/west with optical glass lens!
  drawBeam6(g, thX + 5, 38, thZ, thX - 9, 44, thZ, brassCol, 'brass', 1, 2, 2);
  g.box(thX - 10, 44, thZ - 1, thX - 9, 46, thZ + 2, optGlass, 'glass'); // front objective lens
  g.box(thX + 5, 38, thZ, thX + 7, 39, thZ + 1, darkMahogany, 'timber'); // eyepiece cuff

  // ---------------------------------------------------------------------------
  // 6. East Alcove: Pinned Field-Map Easel, Rolled Chart Baskets & Tea Stool
  //    (strictly at x >= 85 -> clear of unobstructed walkway x in [52..83]!)
  // ---------------------------------------------------------------------------
  const eaX = 92;
  const eaZ = 64;
  // Grounded A-frame wooden easel legs & rear prop strut
  drawBeam6(g, eaX - 2, 8, eaZ - 6, eaX + 2, 41, eaZ - 3, cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, eaX - 2, 8, eaZ + 6, eaX + 2, 41, eaZ + 3, cedarTimber, 'timber', 1, 1, 1);
  drawBeam6(g, eaX + 9, 8, eaZ, eaX + 2, 34, eaZ, darkMahogany, 'timber', 1, 1, 1);
  // Tilted map backing board & crisp pinned field-map canvas (`fabric` contour ridges + crimson compass!)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dy = 0; dy <= 16; dy += 1) {
      const px = eaX - 2 + Math.round(dy * 0.22);
      const py = 20 + dy;
      const pz = eaZ + dz;
      g.set(px + 1, py, pz, darkMahogany(px + 1, py, pz), 'timber');
      const isPin = (dy === 1 || dy === 15) && (Math.abs(dz) === 7);
      if (isPin) {
        g.set(px, py, pz, brassCol(px, py, pz), 'brass');
        continue;
      }
      const isStar = Math.abs(dy - 4) + Math.abs(dz + 4) <= 2;
      const isRidge = Math.abs(dy - (9 + Math.round(Math.sin(dz * 0.4) * 3))) <= 1;
      const isPath = Math.abs(dz - Math.round((dy - 8) * 0.35)) <= 0 && dy > 2 && dy < 15;
      const col = isStar ? crimsonWax(px, py, pz) : isRidge ? emeraldInk(px, py, pz) : isPath ? toadstoolGlaze(px, py, pz) : parchment(px, py, pz);
      g.set(px, py, pz, col, isPath ? 'glaze' : 'fabric');
    }
  }
  // Wooden chalk/pen ledge underneath the map board
  g.box(eaX - 4, 19, eaZ - 9, eaX - 1, 20, eaZ + 9, darkMahogany, 'timber');

  // Woven rolled chart baskets filled with crimson-banded scroll tubes!
  drawRolledChartBasket(g, 92, 8, 82, cedarTimber, paleEndgrain, parchment, crimsonWax);
  drawRolledChartBasket(g, 46, 8, 46, cedarTimber, paleEndgrain, parchment, crimsonWax);

  // Small scholar corner stool & celadon glazed field tea flask
  g.box(92, 8, 46, 98, 17, 52, cedarTimber, 'timber');
  g.box(91, 17, 45, 99, 18, 53, darkMahogany, 'timber');
  drawGlazedJar(g, 95, 19, 49, 7, 2.2, celadonGlaze);

  // ---------------------------------------------------------------------------
  // 7. Glowing Central Jade Survey Lantern & Twin Front Archway Jade Lanterns
  // ---------------------------------------------------------------------------
  // Center chandelier lantern suspended from cupola ring beam (y = 91 -> bottom y=56, clear above y=53!)
  drawHangingLantern(g, cx, 61, cz, 91, {
    frameFn: darkMahogany,
    frameMat: 'timber',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: jadeGlow,
    glassFn: optGlass,
    halfW: 3,
    halfH: 4,
    chainMat: 'brass',
  });
  // Twin jade survey trail lanterns hanging outside the front SW & SE corner posts
  for (const lx of [48, 88]) {
    g.box(lx - 1, 56, 103, lx + 1, 58, 111, darkMahogany, 'timber');
    drawHangingLantern(g, lx, 49, 110, 57, {
      frameFn: brassCol,
      frameMat: 'brass',
      capFn: brassCol,
      capMat: 'brass',
      glowFn: jadeGlow,
      glassFn: optGlass,
      halfW: 2,
      halfH: 2,
      chainMat: 'brass',
    });
  }

  return g;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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
