/**
 * @file src/content/packs/buildings_civic/regional_bazaar_pavilions_and_plazas/bzr_morningstar_covered_arcade_market.js
 * Morningstar Covered Arcade Market (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 6.00m H x 6.00m D -> 152 x 120 x 120 occupied vox):
 * - Open-arched cream-limestone and red-clay-tile covered civic market arcade
 * - Broad unobstructed central cobble promenade (`x = 56..99`, 44 vox = 2.20m clear!)
 * - Monumental triple front/rear arches with brass sunburst keystone & heraldic banners
 * - Twin recessed bays: West Pastry & Bakery stall and East Flower & Botanical stall
 * - Steep terracotta gable roof with twin ridge clerestory dormers, central bell cupola,
 *   and glowing overhead beam lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCornerQuoins,
  drawDryBarrel,
  drawFlowerPot,
  drawHangingLantern,
  drawPedestalBrazier,
  drawWallBanner,
  drawWallSconce,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishBazaarHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
} from './bazaar_helpers.js';

export const entryId = 'bzr_morningstar_covered_arcade_market';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 2.2; // 44 vox unobstructed central promenade (x = 56..99)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'brass',
  'iron',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawSunburstKeystone(g, cx, cy, zWall, dir, brassFn, stoneFn) {
  const z0 = Math.min(zWall, zWall + dir * 2);
  const z1 = Math.max(zWall, zWall + dir * 2);
  fillBox(g, cx - 3, cy - 3, z0, cx + 4, cy + 3, z1, stoneFn, 'ashlar');
  fillBox(g, cx - 2, cy - 2, z0, cx + 3, cy + 2, z1, brassFn, 'brass');
  fillBox(g, cx, cy - 5, zWall + dir * 2, cx + 1, cy + 5, zWall + dir * 2, brassFn, 'brass');
  fillBox(g, cx - 5, cy - 1, zWall + dir * 2, cx + 6, cy, zWall + dir * 2, brassFn, 'brass');
}

function drawPastryLoaf(g, x0, y0, z0, w, d, crustFn) {
  fillBox(g, x0, y0, z0, x0 + w - 1, y0 + 1, z0 + d - 1, crustFn, 'plaster');
  fillBox(g, x0 + 1, y0 + 2, z0 + 1, x0 + w - 2, y0 + 2, z0 + d - 2, shadeColorHex(0xe5ad57, 1.04), 'plaster');
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..119 (6.00m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(156, 124, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 121;
  const cx = 77.5;
  const cz = 61.5;

  // Cause-driven cream-limestone, warm red-clay tile, aged oak & heraldic crimson-gold palette
  const graniteXY = paint('ashlar', 0x676b72, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 });
  const graniteXZ = paint('ashlar', 0x70747b, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const limeXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xebe3d1,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb7aa92,
    variation: 0.07,
    seed: 1601,
  }), y <= 14 ? 0.91 : 1.0);
  const limeZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xe4dbc7,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb0a38b,
    variation: 0.07,
    seed: 1607,
  }), y <= 14 ? 0.91 : 1.0);
  const limeTrim = paint('ashlar', 0xf2ebdc, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.05 });
  const cobbleXZ = (x, y, z) => {
    const row = Math.floor(z / 5);
    const sx = x + (row & 1) * 3;
    const isMortar = (z % 5 === 0) || (sx % 6 === 0);
    if (isMortar) return 0x8f8779;
    const dist = Math.abs(x - cx) + Math.abs(z - cz);
    const diamond = Math.abs(x - cx) < 15 && ((dist % 14) <= 2);
    if (diamond) return 0xc36544;
    return lerpColorHex(0xd8cfc0, 0xc4b9a6, hash2(Math.floor(sx / 6), row, 1613));
  };
  const plasterFn = paint('plaster', 0xf1eadb, { plane: 'xy', variance: 0.05 });
  const oakFn = paint('timber', 0x6f4a2b, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
  const oakDarkFn = paint('timber', 0x4b311d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const endgrainFn = paint('endgrain', 0x9c7248, { variance: 0.07 });
  const clayTileFn = (x, y, z) => {
    // Authentic horizontal red-clay barrel tiles sloped along X
    const course = Math.floor(y / 3);
    const zRib = Math.abs(((z + (course & 1) * 2) % 4));
    const tone = hash3(x >> 2, course, z >> 2, 1619);
    const base = zRib === 0 ? 0x8c3525 : tone > 0.6 ? 0xc85538 : tone > 0.25 ? 0xb4462c : 0x9f3b26;
    return shadeColorHex(base, 0.92 + (y % 3) * 0.04);
  };
  const ridgeTileFn = paint('tile', 0x8a3122, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.07 });
  const crimsonCloth = (x, y, z) => (hash2(x >> 1, y >> 1, 1621) > 0.5 ? 0x9e212a : 0xb22c34);
  const awningStripeX = (x, y, z) => {
    const band = Math.floor(x / 4) % 2;
    return band === 0 ? 0x9f252c : 0xeadfc7;
  };
  const awningStripeZ = (x, y, z) => {
    const band = Math.floor(z / 4) % 2;
    return band === 0 ? 0x9f252c : 0xeadfc7;
  };
  const flourSack = paint('plaster', 0xe2d2b0, { variance: 0.06 });
  const pastryCrust = (x, y, z) => lerpColorHex(0xc98234, 0xe8b25c, hash3(x >> 1, y, z >> 1, 1627));
  const berryTart = (x, y, z) => lerpColorHex(0x8e2438, 0xc74056, hash2(x, z, 1637));
  const brassFn = (x, y, z) => lerpColorHex(0xc69630, 0xf2d16c, Math.sin(x * 0.3 + y * 0.28 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2d3238, { variance: 0.05 });
  const leafFn = makeToneNoise(0x36642b, 0x5c9640, 1657, 1);
  const soilFn = makeToneNoise(0x4c3726, 0x624833, 1663, 1);
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.38 + z * 0.32) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff3c8 : p > 0.28 ? 0xffbf50 : 0xe37d20;
  };

  // ---------------------------------------------------------------------------
  // 1. Cobblestone Market Plaza Apron & Cream-Limestone Floor (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, graniteXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXZ, 'stone');

  fillBox(g, 8, 2, 10, 147, 3, 113, graniteXY, 'stone');
  fillBox(g, 10, 4, 12, 145, 5, 111, cobbleXZ, 'ashlar');
  // Central promenade stepped entry curbs flanking front & rear approaches
  fillBox(g, 52, 2, 2, 103, 3, 121, graniteXZ, 'stone');
  fillBox(g, 54, 4, 4, 101, 5, 119, cobbleXZ, 'ashlar');
  // Low stone threshold ramps at z = 2..5 and z = 118..121
  fillBox(g, 54, 2, 2, 101, 3, 5, limeTrim, 'ashlar');
  fillBox(g, 54, 2, 118, 101, 3, 121, limeTrim, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Open-Arched Cream-Limestone Arcade Shell (x = 12..143, z = 16..107)
  // ---------------------------------------------------------------------------
  const wx0 = 12;
  const wx1 = 143;
  const wz0 = 16;
  const wz1 = 107;
  const plateY = 66;

  // Four stout masonry corner piers with rusticated quoins & dark granite plinth collars
  for (const [bx0, bx1, bz0, bz1, sx, sz] of [
    [wx0, wx0 + 8, wz0, wz0 + 8, 1, 1],
    [wx1 - 8, wx1, wz0, wz0 + 8, -1, 1],
    [wx0, wx0 + 8, wz1 - 8, wz1, 1, -1],
    [wx1 - 8, wx1, wz1 - 8, wz1, -1, -1],
  ]) {
    fillBox(g, bx0, 5, bz0, bx1, 14, bz1, graniteXY, 'stone');
    fillBox(g, bx0, 15, bz0, bx1, plateY, bz1, limeXY, 'ashlar');
    fillBox(g, bx0 - 1, plateY - 3, bz0 - 1, bx1 + 1, plateY, bz1 + 1, limeTrim, 'ashlar');
    const qx = sx > 0 ? bx0 - 1 : bx1 + 1;
    const qz = sz > 0 ? bz0 - 1 : bz1 + 1;
    drawCornerQuoins(g, qx, qz, sx, sz, 15, plateY - 4, limeTrim, 'ashlar');
  }

  // Twin inner monumental arcade piers flanking broad central promenade (`x = 56..99` 100% clear!)
  for (const [px0, px1] of [[48, 55], [100, 107]]) {
    const collarX0 = px0 === 100 ? px0 : px0 - 1;
    const collarX1 = px1 === 55 ? px1 : px1 + 1;
    for (const [pz0, pz1] of [[wz0, wz0 + 7], [wz1 - 7, wz1]]) {
      fillBox(g, collarX0, 5, pz0 - 1, collarX1, 13, pz1 + 1, graniteXY, 'stone');
      fillBox(g, px0, 14, pz0, px1, plateY, pz1, limeXY, 'ashlar');
      fillBox(g, collarX0, 50, pz0 - 1, collarX1, 53, pz1 + 1, limeTrim, 'ashlar');
      fillBox(g, collarX0, 13, pz0 - 1, collarX1, 15, pz1 + 1, limeTrim, 'ashlar');
    }
    // Mid-hall interior arcade pilasters supporting main roof tie-beams
    for (const mz of [45, 76]) {
      fillBox(g, px0, 5, mz, px1, 13, mz + 5, graniteXY, 'stone');
      fillBox(g, px0, 14, mz, px1, plateY, mz + 5, oakDarkFn, 'timber');
    }
  }

  // Front (+Z) & Rear (-Z) cream-limestone triple-arch entablatures
  for (const [z0, z1, dir] of [[wz0, wz0 + 7, -1], [wz1 - 7, wz1, 1]]) {
    const faceZ = dir > 0 ? z1 : z0;
    // Solid upper spandrel band above arches (`y = 44..plateY`)
    fillBox(g, wx0 + 8, 44, z0, 48, plateY, z1, limeXY, 'ashlar');
    fillBox(g, 107, 44, z0, wx1 - 8, plateY, z1, limeXY, 'ashlar');
    fillBox(g, 55, 52, z0, 100, plateY, z1, limeXY, 'ashlar');
    // Cream-plaster frieze inset + terracotta stringcourse & stone cornice
    fillBox(g, wx0 + 4, 62, faceZ + dir, wx1 - 4, 64, faceZ + dir, ridgeTileFn, 'tile');
    fillBox(g, wx0 - 1, plateY, z0 - 2, wx1 + 1, plateY + 2, z1 + 2, limeTrim, 'ashlar');

    // Carve side market stall arches (`x = 20..47` and `x = 108..135`)
    for (const [ax0, ax1] of [[20, 47], [108, 135]]) {
      const aMid = (ax0 + ax1) * 0.5;
      const aR = (ax1 - ax0 + 1) * 0.5;
      for (let y = 6; y <= 57; y += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const dx = x - aMid;
          if (y <= 43 || dx * dx + (y - 43) * (y - 43) * 1.15 <= aR * aR) {
            g.clearBox(x, y, z0 - 1, x, y, z1 + 1);
          }
        }
      }
      // Carved cream archivolt ring along top of side arch
      for (let y = 43; y <= 58; y += 1) {
        for (let x = ax0 - 2; x <= ax1 + 2; x += 1) {
          const dist = Math.hypot(x - aMid, (y - 43) * 1.07);
          if (dist >= aR - 0.1 && dist <= aR + 2.2) {
            g.set(x, y, faceZ + dir, limeTrim(x, y, faceZ + dir), 'ashlar');
          }
        }
      }
    }

    // Carve monumental central royal arch (`x = 56..99`, `y = 6..51` 100% clear rectangle!)
    for (let y = 52; y <= 65; y += 1) {
      for (let x = 56; x <= 99; x += 1) {
        const dx = x - cx;
        const t = Math.abs(dx) / 22.0;
        const archH = 52 + Math.round(11 * Math.sqrt(Math.max(0, 1 - t * t)));
        if (y <= archH) {
          g.clearBox(x, y, z0 - 1, x, y, z1 + 1);
        }
      }
    }
    // Moulded central stone archivolt framing segmental arch
    for (let x = 54; x <= 101; x += 1) {
      const dx = x - cx;
      const t = Math.abs(dx) / 22.0;
      const archH = t <= 1 ? 52 + Math.round(11 * Math.sqrt(Math.max(0, 1 - t * t))) : 51;
      for (let dy = 0; dy <= 2; dy += 1) {
        if (g.inBounds(x, archH + dy, faceZ + dir)) {
          g.set(x, archH + dy, faceZ + dir, limeTrim(x, archH + dy, faceZ + dir), 'ashlar');
        }
      }
    }
    // Proud gilded brass sunburst keystone crowning central royal arch
    drawSunburstKeystone(g, 77, 63, faceZ, dir, brassFn, limeTrim);

    // Heraldic crimson-and-gold Morningstar banners hung cleanly on the inner piers (never crossing promenade!)
    drawWallBanner(g, 51, 48, faceZ, dir, 2, 21, crimsonCloth, brassFn, ironFn, 'fabric');
    drawWallBanner(g, 104, 48, faceZ, dir, 2, 21, crimsonCloth, brassFn, ironFn, 'fabric');

    // Flanking corner wall sconces welcoming evening shoppers
    drawWallSconce(g, wx0 + 4, 34, faceZ, 0, dir, ironFn, 'iron', brassFn, warmGlow);
    drawWallSconce(g, wx1 - 4, 34, faceZ, 0, dir, ironFn, 'iron', brassFn, warmGlow);

    // Solid oak awning crossbars & striped red-and-cream stall valances under side arches (orientation-matched X stripes!)
    fillBox(g, 19, 42, faceZ, 48, 44, faceZ + dir * 2, oakDarkFn, 'timber');
    fillBox(g, 107, 42, faceZ, 136, 44, faceZ + dir * 2, oakDarkFn, 'timber');
    for (let x = 21; x <= 46; x += 1) {
      const drop = 4 + (Math.floor(x / 3) % 2) * 2;
      fillBox(g, x, 42 - drop, faceZ + dir, x, 43, faceZ + dir * 2, awningStripeX, 'fabric');
    }
    for (let x = 109; x <= 134; x += 1) {
      const drop = 4 + (Math.floor(x / 3) % 2) * 2;
      fillBox(g, x, 42 - drop, faceZ + dir, x, 43, faceZ + dir * 2, awningStripeX, 'fabric');
    }
  }

  // Side elevations (`-X`, `+X`): recessed low market parapet + twin airy arches with oak timber lintels
  for (const [x0, x1, dir] of [[wx0, wx0 + 5, -1], [wx1 - 5, wx1, 1]]) {
    const faceX = dir > 0 ? x1 : x0;
    // Knee wall plinth (`y = 6..19`) backing interior bakery/flower stalls cleanly
    fillBox(g, x0, 5, wz0 + 8, x1, 12, wz1 - 8, graniteXY, 'stone');
    fillBox(g, x0, 13, wz0 + 8, x1, 19, wz1 - 8, limeZY, 'ashlar');
    fillBox(g, x0 - (dir < 0 ? 1 : 0), 19, wz0 + 8, x1 + (dir > 0 ? 1 : 0), 21, wz1 - 8, limeTrim, 'ashlar');
    // Mid-wall limestone piers separating 3 side bays
    for (const pz of [43, 74]) {
      fillBox(g, x0, 20, pz, x1, plateY, pz + 7, limeZY, 'ashlar');
      fillBox(g, faceX + dir, 48, pz - 1, faceX + dir, 51, pz + 8, limeTrim, 'ashlar');
    }
    // Upper continuous frieze beam
    fillBox(g, x0, 55, wz0 + 8, x1, plateY, wz1 - 8, limeZY, 'ashlar');
    fillBox(g, x0 - (dir < 0 ? 1 : 0), 62, wz0 + 8, x1 + (dir > 0 ? 1 : 0), 64, wz1 - 8, ridgeTileFn, 'tile');
    // Side striped awning flaps above bays (orientation-matched Z stripes!)
    for (const [az0, az1] of [[25, 42], [51, 73], [82, 98]]) {
      for (let z = az0; z <= az1; z += 1) {
        const drop = 4 + (Math.floor(z / 3) % 2) * 2;
        fillBox(g, faceX + dir, 54 - drop, z, faceX + dir * 2, 54, z, awningStripeZ, 'fabric');
      }
      // Subtle oak shelf overhang along exterior bay sill
      fillBox(g, faceX + dir, 19, az0, faceX + dir * 3, 21, az1, oakFn, 'timber');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Overhead Oak Truss Beams, Red-Clay-Tile Gable Roof & Bell Cupola (y = 58..119)
  // ---------------------------------------------------------------------------
  // Longitudinal purlin beams & transverse tie-beams spanning arcade interior
  for (const [px0, px1] of [[48, 55], [100, 107]]) {
    fillBox(g, px0 + 1, 58, wz0 + 6, px1 - 1, 63, wz1 - 6, oakDarkFn, 'timber');
  }
  for (const tz of [20, 46, 76, 101]) {
    fillBox(g, 16, 58, tz, 139, 62, tz + 3, oakDarkFn, 'timber');
    // Exposed diagonal knee braces flanking central aisle
    drawBeam6(g, 54, 52, tz + 1, 64, 59, tz + 1, oakFn, 'timber', 1, 1, 1);
    drawBeam6(g, 100, 52, tz + 1, 90, 59, tz + 1, oakFn, 'timber', 1, 1, 1);
  }
  // Central ridge spine beam for overhead market lanterns
  fillBox(g, 76, 65, wz0 + 6, 79, 68, wz1 - 6, oakDarkFn, 'timber');
  for (const tz of [33, 61, 89]) {
    // Grounded 6-connected tie hanger connecting cross-beams to ridge spine
    fillBox(g, 76, 62, tz - 1, 79, 68, tz + 2, oakDarkFn, 'timber');
    // Ornate glowing overhead beam lanterns (bottom finial safely at y = 54 > 51!)
    drawHangingLantern(g, 77, 65, tz, 3, ironFn, 'iron', brassFn, warmGlow);
  }

  // Gable pediment walls (`+Z` and `-Z`) in cream half-timbered plaster with round rose-arch oculus
  for (const [z0, z1, dir] of [[wz0, wz0 + 5, -1], [wz1 - 5, wz1, 1]]) {
    const faceZ = dir > 0 ? z1 : z0;
    for (let y = plateY + 2; y <= 98; y += 1) {
      const t = (y - (plateY + 2)) / (98 - (plateY + 2));
      const halfSpan = Math.max(2, Math.round(64 * (1 - t)));
      fillBox(g, Math.round(cx - halfSpan), y, z0, Math.round(cx + halfSpan), y, z1, plasterFn, 'plaster');
      // Timber king-post & side studs in proud relief
      fillBox(g, 76, y, faceZ + dir, 79, y, faceZ + dir, oakDarkFn, 'timber');
      if (halfSpan > 24) {
        fillBox(g, 52, y, faceZ + dir, 54, y, faceZ + dir, oakDarkFn, 'timber');
        fillBox(g, 101, y, faceZ + dir, 103, y, faceZ + dir, oakDarkFn, 'timber');
      }
      if (y === 80) {
        fillBox(g, Math.round(cx - halfSpan + 1), y, faceZ + dir, Math.round(cx + halfSpan - 1), y + 1, faceZ + dir, oakDarkFn, 'timber');
      }
    }
    // Glowing arched rose oculus window nestled cleanly in front & rear gable pediments
    const glowZ = faceZ - dir;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          const px = Math.round(cx + dx);
          const py = 78 + dy;
          if (d >= 4.7) {
            fillBox(g, px, py, z0 - 1, px, py, z1 + 1, brassFn, 'brass');
          } else {
            g.clear(px, py, faceZ);
            g.clear(px, py, faceZ + dir);
            g.set(px, py, glowZ, warmGlow(px, py, glowZ), 'emissive_rune');
            if (Math.abs(dx) <= 0.7 || Math.abs(dy) <= 0.7) {
              g.set(px, py, faceZ, oakDarkFn(px, py, faceZ), 'timber');
            }
          }
        }
      }
    }
  }

  // Steep pitched terracotta red-clay-tile roof shell (slopes along X across z = 8..115)
  const rZ0 = 8;
  const rZ1 = 115;
  const eaveY = 63;
  const ridgeY = 100;
  for (let x = 6; x <= 149; x += 1) {
    const t = Math.abs(x - cx) / 71.5;
    const ry = Math.round(ridgeY - t * (ridgeY - eaveY));
    fillBox(g, x, ry, rZ0, x, ry + 3, rZ1, clayTileFn, 'tile');
    // Exposed oak rafter tails peeking under overhanging front & rear eaves
    if (x % 7 === 0 && x >= 10 && x <= 145) {
      fillBox(g, x, ry - 2, rZ0 + 1, x + 2, ry - 1, rZ0 + 7, endgrainFn, 'endgrain');
      fillBox(g, x, ry - 2, rZ1 - 7, x + 2, ry - 1, rZ1 - 1, endgrainFn, 'endgrain');
    }
  }
  // Carved oak gable verge bargeboards framing front & rear slopes
  drawBeam6(g, 6, eaveY + 1, rZ0, 77, ridgeY + 1, rZ0, oakDarkFn, 'timber', 1, 2, 2);
  drawBeam6(g, 148, eaveY + 1, rZ0, 77, ridgeY + 1, rZ0, oakDarkFn, 'timber', 1, 2, 2);
  drawBeam6(g, 6, eaveY + 1, rZ1 - 2, 77, ridgeY + 1, rZ1 - 2, oakDarkFn, 'timber', 1, 2, 2);
  drawBeam6(g, 148, eaveY + 1, rZ1 - 2, 77, ridgeY + 1, rZ1 - 2, oakDarkFn, 'timber', 1, 2, 2);
  // Dark-red ridge cap & iron cresting
  fillBox(g, 74, ridgeY + 1, rZ0, 81, ridgeY + 4, rZ1, ridgeTileFn, 'tile');
  for (let z = rZ0 + 4; z <= rZ1 - 4; z += 8) {
    if (Math.abs(z - cz) <= 18) continue;
    fillBox(g, 77, ridgeY + 5, z, 78, ridgeY + 8, z + 1, ironFn, 'iron');
    fillBox(g, 77, ridgeY + 9, z, 78, ridgeY + 9, z + 1, brassFn, 'brass');
  }

  // Twin side clerestory dormers flanking central cupola (breaking roofline silhouette!)
  for (const side of [-1, 1]) {
    const dx = Math.round(cx + side * 28);
    fillBox(g, dx - 6, 80, 48, dx + 6, 93, 74, limeXY, 'ashlar');
    fillBox(g, dx - 7, 92, 46, dx + 7, 94, 76, ridgeTileFn, 'tile');
    fillBox(g, dx - 5, 95, 48, dx + 5, 96, 74, ridgeTileFn, 'tile');
    // Glowing recessed dormer panes
    for (const wz of [56, 66]) {
      fillBox(g, dx + (side > 0 ? 6 : -6), 83, wz - 3, dx + (side > 0 ? 6 : -6), 89, wz + 2, warmGlow, 'emissive_rune');
    }
  }

  // Central timber-and-brass Market Bell Cupola peaking at exact y = 118..119 (6.00m!)
  fillBox(g, 68, 96, 52, 87, 104, 71, limeTrim, 'ashlar');
  fillBox(g, 67, 103, 51, 88, 105, 72, oakDarkFn, 'timber');
  for (const [bx, bz] of [[69, 53], [84, 53], [69, 68], [84, 68]]) {
    fillBox(g, bx, 105, bz, bx + 2, 111, bz + 2, oakDarkFn, 'timber');
  }
  // Glowing golden lantern core & miniature bronze bell silhouette inside cupola
  fillCylinder(g, 77.5, 61.5, 106, 109, 4.2, brassFn, 'brass');
  fillCylinder(g, 77.5, 61.5, 106, 108, 2.6, warmGlow, 'emissive_rune');
  // Pyramid brass-trimmed clay cupola cap
  for (let i = 0; i <= 6; i += 1) {
    const r = Math.max(2, 11 - i * 1.5);
    fillBox(g, Math.round(cx - r), 111 + i, Math.round(cz - r), Math.round(cx + r), 111 + i, Math.round(cz + r), i % 2 === 0 ? ridgeTileFn : brassFn, i % 2 === 0 ? 'tile' : 'brass');
  }
  // Exact even-odd crown finial pad (2x2x2 at y = 118..119)
  fillBox(g, 77, 116, 61, 78, 119, 62, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Twin Recessed Market Bays: West Pastry Stall & East Flower Stall
  // ---------------------------------------------------------------------------
  // WEST BAY (`x = 18..47`): Oak bakery counter, bread loaves, berry tarts, flour sacks
  fillBox(g, 19, 6, 30, 44, 21, 93, oakFn, 'timber');
  fillBox(g, 18, 21, 29, 46, 23, 94, oakDarkFn, 'timber');
  // Display counter pastry trays & golden crusted loaves / berry tarts
  for (let pz = 34; pz <= 86; pz += 11) {
    fillBox(g, 33, 24, pz, 43, 24, pz + 7, brassFn, 'brass');
    if ((pz / 11) % 2 < 1) {
      drawPastryLoaf(g, 34, 25, pz + 1, 8, 6, pastryCrust);
    } else {
      fillBox(g, 35, 25, pz + 1, 41, 26, pz + 6, berryTart, 'tile');
      fillBox(g, 36, 26, pz + 2, 40, 26, pz + 5, pastryCrust, 'plaster');
    }
  }
  // Rear tiered bakery wall shelf (`x = 19..26`)
  fillBox(g, 19, 24, 34, 26, 42, 88, oakDarkFn, 'timber');
  fillBox(g, 20, 28, 35, 27, 29, 87, oakFn, 'timber');
  fillBox(g, 20, 36, 35, 27, 37, 87, oakFn, 'timber');
  for (let pz = 37; pz <= 80; pz += 10) {
    drawPastryLoaf(g, 22, 30, pz, 5, 6, pastryCrust);
    drawPastryLoaf(g, 22, 38, pz + 1, 5, 5, pastryCrust);
  }
  // Plump tied flour sacks & dry storage barrel flanking west corner
  fillEllipsoid(g, 41, 9, 25, 3.2, 4.0, 3.2, flourSack, 'fabric');
  fillEllipsoid(g, 36, 8, 23, 2.8, 3.5, 2.8, flourSack, 'fabric');
  drawDryBarrel(g, 40, 6, 95, 13, 4.0, oakFn, ironFn);

  // EAST BAY (`x = 108..137`): Stepped flower benches overflowing with meadow blooms
  fillBox(g, 110, 6, 30, 136, 17, 93, oakFn, 'timber');
  fillBox(g, 120, 18, 32, 136, 25, 91, oakDarkFn, 'timber');
  fillBox(g, 128, 26, 34, 136, 33, 89, oakFn, 'timber');
  const bloomColors = [0xd94354, 0xf2b73b, 0x8d5cb8, 0xf4eee0, 0xe87b35];
  let bIdx = 0;
  for (let pz = 36; pz <= 86; pz += 10) {
    drawFlowerPot(g, 114, 18, pz, 3.1, 5, clayTileFn, soilFn, leafFn, bloomColors[bIdx % bloomColors.length]);
    drawFlowerPot(g, 124, 26, pz - 1, 3.0, 5, clayTileFn, soilFn, leafFn, bloomColors[(bIdx + 2) % bloomColors.length]);
    drawFlowerPot(g, 132, 34, pz, 2.8, 4, clayTileFn, soilFn, leafFn, bloomColors[(bIdx + 3) % bloomColors.length]);
    bIdx += 1;
  }

  // Front plaza corner bollards & overflowing corner flower boxes flanking outer arches
  drawPedestalBrazier(g, 16, 5, 112, 18, limeXY, 'ashlar', ironFn, brassFn, warmGlow);
  drawPedestalBrazier(g, 139, 5, 112, 18, limeXY, 'ashlar', ironFn, brassFn, warmGlow);
  drawFlowerPot(g, 16, 5, 10, 4.0, 7, clayTileFn, soilFn, leafFn, 0xd94354);
  drawFlowerPot(g, 139, 5, 10, 4.0, 7, clayTileFn, soilFn, leafFn, 0xf2b73b);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_central_promenade`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_pastry_bay`,
      minX: -3.2,
      maxX: -1.2,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_flower_bay`,
      minX: 1.2,
      maxX: 3.2,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -3.7,
      maxX: 3.7,
      minZ: 2.3,
      maxZ: 3.0,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBazaarHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '晨星拱廊集市厅',
  nameEn: 'Morningstar Covered Arcade Market',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
