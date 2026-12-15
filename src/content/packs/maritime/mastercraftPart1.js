/**
 * @file src/content/packs/maritime/mastercraftPart1.js
 * Session 2 Wave 11 Carbon-04 Full-Pack V3 Mastercraft Closure (14/14 entries)
 * for `pack_c2_maritime_vessels_islands`:
 *   A. 8 Archipelago Islands, Coral Wreck Shoals & Pelagic Encounters (flora_and_landforms, vs = 0.040m)
 *   B. 6 Multicultural River & Ocean Seafaring Vessels (vehicles_ships_and_mechanisms, vs = 0.028m..0.032m)
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { MASTER, drape, finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

const ISLAND_VS = 0.040;
const ISLAND_Y_OFFSET = -1.20; // 30 cells * 0.040m = 1.20m submerged reef & ocean swell base

function strataPaint(hexList, bandHeight = 5) {
  const fns = hexList.map((hex, i) => paint(i % 2 === 0 ? 'ashlar' : 'plaster', hex));
  return (x, y, z) => {
    const warp = Math.round(Math.sin(x * 0.08 + z * 0.06) * 2.2);
    const idx = Math.abs(Math.floor((y + warp) / bandHeight)) % fns.length;
    return fns[idx](x, y, z);
  };
}

function oceanWavePaint(deepHex, midHex, crestHex) {
  const deep = paint('glaze', deepHex);
  const mid = paint('glaze', midHex);
  const crest = paint('ashlar', crestHex);
  return (x, y, z) => {
    const swell = Math.sin(x * 0.14 + z * 0.19 + Math.sin(x * 0.07) * 1.8);
    if (y >= 30 && swell > 0.58) return crest(x, y, z);
    return swell > -0.1 ? mid(x, y, z) : deep(x, y, z);
  };
}

function shipPlankPaint(baseHex, seamHex) {
  const plank = paint('timber', baseHex);
  const seam = paint('timber', seamHex);
  return (x, y, z) => ((y % 4 === 0) ? seam(x, y, z) : plank(x, y, z));
}

function shiftHandleY(h, yOffset) {
  if (!yOffset) return h;
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + yOffset).toFixed(5);
    }
  }
  const shifted = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yOffset).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yOffset).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shifted;
  h.object3D.bounds = shifted;
  return h;
}

function finalizeSubmergedV3(id, g, ctx, yOffset) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  return shiftHandleY(h, yOffset);
}

// ============================================================================
// Section A: 8 Offshore Islands, Sunken Wrecks & Open-Sea Encounters (vs = 0.040m)
// ============================================================================

function sculptOceanPlatform(g, {
  waterVy = 30,
  reefHexes = [0x2b3e4a, 0x3b5361, 0x4c6875],
  deepSea = 0x16425b,
  midSea = 0x226885,
  foamHex = 0xe6f7fa,
  margin = 4,
} = {}) {
  const reefFn = strataPaint(reefHexes, 6);
  const seaFn = oceanWavePaint(deepSea, midSea, foamHex);
  const cx = (g.dimX - 1) * 0.5;
  const cz = (g.dimZ - 1) * 0.5;
  const rx = cx - margin;
  const rz = cz - margin;

  for (let z = margin; z < g.dimZ - margin; z += 1) {
    for (let x = margin; x < g.dimX - margin; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const lobe = 1.0 + 0.07 * Math.sin(Math.atan2(nz, nx) * 5 + 0.6);
      const d = Math.hypot(nx, nz) / lobe;
      if (d > 1.0) continue;
      const swell = Math.round(Math.sin(x * 0.13 + z * 0.17) * 1.4);
      const topY = Math.max(8, Math.round(waterVy - Math.max(0, d - 0.82) * 45) + swell);
      const rockTop = Math.max(3, topY - 4);
      g.box(x, 0, z, x, rockTop, z, reefFn);
      g.box(x, rockTop + 1, z, x, topY, z, seaFn);
    }
  }
}

function growTropicalPalm(g, trunkPts, frondLen, frondCount, barkFn, deepFn, brightFn, fruitHex = null) {
  const crown = trunkPts[trunkPts.length - 1];
  strand(g, trunkPts, barkFn, 3.0);
  g.ellipsoid(crown[0], crown[1] - 2, crown[2], 4, 2.5, 4, barkFn);
  if (fruitHex) {
    for (let b = 0; b < 3; b += 1) {
      const a = b * 2.1;
      g.ellipsoid(crown[0] + Math.round(Math.cos(a) * 3), crown[1] - 3, crown[2] + Math.round(Math.sin(a) * 3), 2.4, 3.2, 2.4, fruitHex);
    }
  }
  for (let i = 0; i < frondCount; i += 1) {
    const a = (i / frondCount) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const px = -sa;
    const pz = ca;
    let prev = crown;
    for (let s = 1; s <= 7; s += 1) {
      const t = s / 7;
      const r = frondLen * t;
      const cur = [
        Math.round(crown[0] + ca * r),
        Math.round(crown[1] + Math.sin(t * Math.PI * 0.78) * 7 - t * t * 10),
        Math.round(crown[2] + sa * r),
      ];
      strand(g, [prev, cur], i % 2 === 0 ? brightFn : deepFn, 1.0);
      if (s >= 2 && s <= 6) {
        const pin = Math.max(2, Math.round(5 * Math.sin(t * Math.PI)));
        strand(g, [cur, [Math.round(cur[0] + px * pin), cur[1] - 2, Math.round(cur[2] + pz * pin)]], deepFn, 0);
        strand(g, [cur, [Math.round(cur[0] - px * pin), cur[1] - 2, Math.round(cur[2] - pz * pin)]], brightFn, 0);
      }
      prev = cur;
    }
  }
}

// 1. c2_sea_island_whitegull_freshwater_cove
function buildWhitegullFreshwaterCoveV3(id, ctx) {
  const g = grid(148, 122, 144, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x39585c, 0x4e7375, 0x678d8c],
    deepSea: 0x16536e,
    midSea: 0x26859e,
    foamHex: 0xe8fafa,
  });

  const whiteSand = paint('tile', 0xede3c4);
  const wetSand = paint('plaster', 0xc9bc96);
  const limestone = strataPaint([0x9e9889, 0xbab3a2, 0xd4cebe, 0x878274], 6);
  const turf = paint('thatch', 0x5c8a42);
  const moss = paint('thatch', 0x3d7338);
  const bark = paint('timber', 0x6e4b30);
  const frondDeep = paint('thatch', 0x2d6b34);
  const frondBright = paint('thatch', 0x5ca344);
  const springWater = paint('glaze', 0x5cd6f5);
  const foam = paint('ashlar', 0xf0fcff);

  // Crescent white-sand beach encircling sheltered turquoise southern cove (z = 40..118)
  for (let z = 30; z <= 116; z += 1) {
    for (let x = 24; x <= 124; x += 1) {
      const dOuter = Math.hypot((x - 74) / 48, (z - 68) / 42);
      const dCove = Math.hypot((x - 74) / 25, (z - 94) / 22);
      if (dOuter <= 1.0 && dCove >= 0.85) {
        const h = 31 + Math.round((1 - dOuter) * 10);
        g.box(x, 26, z, x, h, z, h <= 33 ? wetSand : whiteSand);
      } else if (dCove < 0.85) {
        g.box(x, 26, z, x, 30, z, paint('glaze', 0x36b5bf));
      }
    }
  }

  // Terraced northern limestone headland bluff & emerald meadow (vy = 34..84)
  for (let y = 34; y <= 82; y += 1) {
    const t = (y - 34) / 48;
    const rx = Math.round(36 * (1 - t * 0.36));
    const rz = Math.round(24 * (1 - t * 0.34));
    g.ellipsoid(72, y, 52, rx, 1.2, rz, y >= 79 ? turf : limestone);
  }

  // Summit artesian freshwater spring pool & two-tier foaming waterfall tumbling into cove
  g.box(67, 79, 50, 77, 83, 60, springWater);
  g.box(69, 56, 62, 75, 81, 70, springWater);
  g.box(66, 53, 66, 78, 57, 76, limestone);
  g.box(70, 31, 73, 75, 56, 80, springWater);
  strand(g, [[72, 81, 61], [72, 56, 71], [72, 32, 80]], foam, 2.0);
  g.ellipsoid(64, 57, 70, 6, 3, 5, moss);
  g.ellipsoid(81, 57, 70, 6, 3, 5, moss);

  // Leaning coconut palms & summit navigation cairn flag + perched white gulls
  growTropicalPalm(g, [[54, 78, 48], [48, 94, 45], [43, 114, 42]], 22, 9, bark, frondDeep, frondBright, 0xd9822b);
  growTropicalPalm(g, [[92, 74, 54], [98, 88, 58], [103, 104, 62]], 19, 8, bark, frondDeep, frondBright, 0xd9822b);
  growTropicalPalm(g, [[40, 35, 82], [35, 48, 86], [31, 64, 90]], 17, 8, bark, frondDeep, frondBright);

  g.box(75, 82, 42, 77, 118, 44, bark);
  g.box(76, 110, 34, 77, 117, 43, paint('silk', 0xd9a13b));
  for (const [gx, gy, gz] of [[78, 80, 54], [60, 57, 70], [96, 33, 84]]) {
    g.box(gx - 1, gy - 2, gz - 2, gx + 1, gy + 2, gz + 2, foam);
    g.set(gx, gy + 2, gz + 3, 0xf59e0b);
  }

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 2. c2_sea_island_astral_basalt_pillar_atoll
function buildAstralBasaltPillarAtollV3(id, ctx) {
  const g = grid(148, 132, 148, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x222633, 0x2f3547, 0x3e465c],
    deepSea: 0x132c47,
    midSea: 0x1e4d73,
    foamHex: 0xd9f2ff,
  });

  const basaltDark = strataPaint([0x242834, 0x323847, 0x41495c], 7);
  const basaltCap = paint('ashlar', 0x5c667d);
  const alabaster = paint('ashlar', 0xe6e3da);
  const brass = paint('metal', 0xc99f49);
  const starLagoon = paint('glaze', 0x38bdf8);

  // Glowing astral inner lagoon & floating star-crystal reef nodes (vy = 27..33)
  for (let z = 44; z <= 104; z += 1) {
    for (let x = 44; x <= 104; x += 1) {
      const d = Math.hypot((x - 74) / 28, (z - 74) / 28);
      if (d <= 1.0) {
        g.box(x, 26, z, x, 30, z, starLagoon);
      }
    }
  }
  for (const [cx, cz] of [[66, 70], [82, 76], [73, 86]]) {
    g.box(cx - 2, 29, cz - 2, cx + 2, 34, cz + 2, 0x80f5ff, 'emissive_glass');
  }

  // Stamp hexagonal basalt sea-stack columns around the astral lagoon
  const stampHexColumn = (cx, cz, radius, topY) => {
    const rCeil = Math.ceil(radius + 1);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const hexDist = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
        if (hexDist <= radius) {
          g.box(cx + dx, 22, cz + dz, cx + dx, topY - 2, cz + dz, basaltDark);
          g.box(cx + dx, topY - 1, cz + dz, cx + dx, topY, cz + dz, basaltCap);
        }
      }
    }
  };

  const columns = [
    [74, 52, 16, 108],
    [54, 56, 11, 84],
    [94, 56, 12, 92],
    [44, 74, 11, 68],
    [104, 74, 11, 74],
    [52, 94, 10, 56],
    [96, 94, 10, 60],
    [74, 104, 9, 46],
    [62, 40, 9, 64],
    [86, 40, 9, 70],
    [36, 56, 8, 54],
    [112, 56, 8, 58],
    [38, 92, 8, 48],
    [110, 92, 8, 52],
    [60, 108, 7, 42],
    [88, 108, 7, 44],
  ];
  for (const [cx, cz, r, ty] of columns) {
    stampHexColumn(cx, cz, r, ty);
  }

  // Arched alabaster monastic stair-bridge ascending from SE pillar to central summit observatory
  strand(g, [[96, 61, 94], [102, 75, 74], [94, 93, 56], [78, 109, 52]], alabaster, 3.2);

  // Summit alabaster observatory dais, brass armillary arches & glowing starfall crystal core (vy = 109..130)
  g.box(63, 109, 41, 85, 113, 63, alabaster);
  for (let deg = 0; deg <= 180; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const u = Math.round(Math.cos(rad) * 11);
    const v = Math.round(Math.sin(rad) * 15);
    g.box(74 + u - 1, 114 + v - 1, 51, 74 + u + 1, 114 + v + 1, 53, brass);
    g.box(73, 114 + v - 1, 52 + u - 1, 75, 114 + v + 1, 52 + u + 1, brass);
  }
  g.box(71, 114, 49, 77, 125, 55, 0x99f6ff, 'emissive_glass');

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 3. c2_sea_island_spice_caldera_lagoon
function buildSpiceCalderaLagoonV3(id, ctx) {
  const g = grid(150, 122, 148, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x3d3532, 0x524640, 0x69594f],
    deepSea: 0x144e63,
    midSea: 0x227c8f,
    foamHex: 0xe6fafa,
  });

  const tuff = strataPaint([0x4a3d36, 0x635147, 0x7a6456], 6);
  const coralSand = paint('tile', 0xe6d6ad);
  const spiceSlope = paint('thatch', 0x4e7d3c);
  const spiceCanopy = paint('thatch', 0x6ca348);
  const bark = paint('timber', 0x6e472b);
  const lagoonJade = paint('glaze', 0x26a69a);
  const teak = paint('timber', 0x7d583a);

  // Breached horseshoe volcanic caldera ridge encircling warm emerald lagoon (south breach along +Z)
  for (let z = 24; z <= 124; z += 1) {
    for (let x = 22; x <= 128; x += 1) {
      const dx = (x - 75) / 48;
      const dz = (z - 72) / 46;
      const r = Math.hypot(dx, dz);
      if (r > 1.04) continue;
      const ang = Math.atan2(dz, dx); // +PI/2 is +Z south channel mouth
      const inBreach = Math.abs(ang - Math.PI * 0.5) < 0.36;
      if (r < 0.52 || (inBreach && r < 0.96)) {
        g.box(x, 25, z, x, 30, z, lagoonJade);
      } else {
        const rimProfile = Math.sin(Math.min(1, (r - 0.48) / 0.54) * Math.PI);
        const crestBoost = 1.0 - 0.32 * Math.sin(ang);
        const topY = 31 + Math.round(rimProfile * 56 * crestBoost);
        const fn = topY <= 35 ? coralSand : topY >= 64 ? spiceSlope : tuff;
        g.box(x, 27, z, x, topY, z, fn);
      }
    }
  }

  // Geothermal turquoise steam-spring vents inside lagoon + timber spice-loading jetty
  g.box(71, 29, 64, 79, 32, 72, 0x7ff7ee, 'emissive_glass');
  g.box(50, 31, 74, 65, 34, 80, teak);
  g.box(63, 34, 75, 65, 43, 77, teak);
  g.box(63, 41, 78, 65, 44, 80, 0xffc266, 'emissive_lamp');

  // Terraced nutmeg & cinnamon spice trees & tropical palms crowning the caldera ridge (up to vy = 120)
  growTropicalPalm(g, [[75, 82, 34], [75, 100, 31], [75, 116, 29]], 20, 9, bark, spiceSlope, spiceCanopy, 0xd96b27);
  growTropicalPalm(g, [[40, 72, 62], [35, 88, 60], [32, 102, 58]], 17, 8, bark, spiceSlope, spiceCanopy, 0xd96b27);
  for (const [tx, ty, tz] of [[108, 76, 62], [54, 78, 42], [96, 80, 44]]) {
    strand(g, [[tx, ty - 6, tz], [tx, ty + 12, tz]], bark, 2.5);
    g.ellipsoid(tx, ty + 16, tz, 11, 7, 11, spiceCanopy);
    g.ellipsoid(tx + 3, ty + 20, tz - 2, 8, 5, 8, paint('thatch', 0x94c454));
  }

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 4. c2_sea_island_frost_drift_ice_seal_skerries
function buildFrostDriftIceSealSkerriesV3(id, ctx) {
  const g = grid(148, 120, 144, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x2b3340, 0x3b4554, 0x4d596b],
    deepSea: 0x102e45,
    midSea: 0x1d4e6e,
    foamHex: 0xe6f4ff,
  });

  const granite = strataPaint([0x464e5c, 0x5c6575, 0x707b8c], 6);
  const snow = paint('ashlar', 0xeef5fc);
  const blueIce = paint('glaze', 0xa8d5f7);
  const driftTimber = paint('timber', 0x594230);
  const iron = paint('metal', 0x525c69);
  const sealFur = paint('fur', 0x6b6761);

  // Main jagged northern granite skerry & snowcap + snowmelt freshwater hollow (vy = 30..82)
  for (let y = 28; y <= 80; y += 1) {
    const t = (y - 28) / 52;
    const rx = Math.max(8, Math.round(32 * (1 - t * 0.62)));
    const rz = Math.max(7, Math.round(26 * (1 - t * 0.58)));
    g.ellipsoid(68, y, 60, rx, 1.3, rz, y >= 66 ? snow : granite);
  }
  g.ellipsoid(42, 42, 54, 15, 16, 13, granite);
  g.ellipsoid(42, 54, 54, 10, 5, 9, snow);
  g.ellipsoid(102, 38, 66, 13, 13, 12, granite);
  g.ellipsoid(102, 48, 66, 9, 4, 8, snow);
  g.box(64, 77, 58, 73, 81, 66, 0x7dd3fc, 'emissive_glass');

  // 5 stepped tabular blue-white drift-ice floes resting on the icy sea base (vy = 27..41)
  const floes = [
    [104, 86, 20, 16, 39],
    [40, 96, 18, 14, 37],
    [106, 48, 16, 13, 36],
    [74, 106, 17, 12, 36],
    [28, 68, 13, 11, 35],
  ];
  for (const [fx, fz, rx, rz, topY] of floes) {
    g.ellipsoid(fx, 31, fz, rx, 4, rz, blueIce);
    g.ellipsoid(fx, topY - 2, fz, rx - 2, 3, rz - 2, snow);
    strand(g, [[fx - Math.round(rx * 0.6), topY - 1, fz - 3], [fx + Math.round(rx * 0.5), topY + 3, fz + 3]], blueIce, 1.8);
  }

  // Dry-stone navigation cairn & braced driftwood storm-lantern beacon mast (vy = 80..118)
  g.box(62, 80, 48, 72, 90, 56, granite);
  g.box(66, 90, 51, 68, 118, 53, driftTimber);
  g.box(66, 112, 51, 75, 114, 53, iron);
  g.box(73, 105, 50, 76, 111, 54, 0xffa83b, 'emissive_lamp');

  // Resting grey harbor seals lounging on gravel ledges & drift-ice floes
  for (const [sx, sy, sz, dir] of [[98, 39, 86, 1], [44, 37, 95, -1], [86, 34, 76, 1]]) {
    strand(g, [[sx - dir * 5, sy, sz], [sx, sy + 2, sz + 2], [sx + dir * 4, sy + 4, sz + 4]], sealFur, 2.4);
  }

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 5. c2_sea_wreck_sunken_treasure_galleon_shoal
function buildSunkenTreasureGalleonShoalV3(id, ctx) {
  const g = grid(144, 126, 158, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x6e6450, 0x8c8067, 0xa89b7d],
    deepSea: 0x16546e,
    midSea: 0x2692a6,
    foamHex: 0xe8fafa,
  });

  const shoalSand = paint('tile', 0xd6c79e);
  const hullOak = shipPlankPaint(0x543b28, 0x3b281a);
  const ribWood = paint('timber', 0x6e4e35);
  const brass = paint('metal', 0xc99c42);
  const tatteredSail = paint('silk', 0xcfc7b4);

  // Shallow razor-coral sandbar & colorful staghorn coral heads (vy = 27..38)
  g.ellipsoid(72, 30, 79, 44, 5, 52, shoalSand);
  for (const [cx, cz, hex] of [
    [38, 56, 0xd95f76], [106, 68, 0xe38b3b], [42, 104, 0x45b89c],
    [102, 108, 0x9b6be3], [58, 124, 0xe06358], [88, 42, 0x4fb3bf],
    [34, 80, 0xe36b8d], [110, 88, 0x47bf9f], [92, 126, 0xe6a13c],
  ]) {
    g.ellipsoid(cx, 34, cz, 7, 5, 7, paint('thatch', hex));
    strand(g, [[cx, 33, cz], [cx - 3, 41, cz + 2]], hex, 1.5);
    strand(g, [[cx, 33, cz], [cx + 4, 40, cz - 2]], hex, 1.5);
  }

  // Listing aft galleon sterncastle section (z = 26..72, canted portward)
  for (let z = 26; z <= 72; z += 1) {
    const t = (z - 26) / 46;
    const hw = Math.round(12 + t * 8);
    const topY = z < 44 ? 66 : 48;
    for (let y = 24; y <= topY; y += 1) {
      const tiltX = Math.round((y - 24) * 0.22);
      const cx = 68 - tiltX;
      if (y <= 38) {
        g.box(cx - hw, y, z, cx + hw, y, z, hullOak);
      } else {
        g.box(cx - hw, y, z, cx - hw + 2, y, z, hullOak);
        g.box(cx + hw - 2, y, z, cx + hw, y, z, hullOak);
        if (z <= 28 || z === 43 || y === 48 || y === 65) {
          g.box(cx - hw, y, z, cx + hw, y, z, z <= 28 && y >= 54 ? brass : ribWood);
        }
      }
    }
  }
  // Exposed broken midships oak ribs (z = 64..82)
  for (let rz = 64; rz <= 82; rz += 6) {
    strand(g, [[52, 31, rz], [45, 47, rz]], ribWood, 1.6);
    strand(g, [[86, 31, rz], [91, 45, rz]], ribWood, 1.6);
  }

  // Grounded forward galleon bow & broken bowsprit (z = 90..136)
  for (let z = 90; z <= 132; z += 1) {
    const t = (z - 90) / 42;
    const hw = Math.max(2, Math.round(18 * (1 - t * 0.85)));
    g.box(74 - hw, 26, z, 74 + hw, 42 + Math.round(t * 10), z, hullOak);
  }
  strand(g, [[74, 48, 128], [76, 62, 148]], ribWood, 2.2);

  // Snapped leaning octagonal mainmast, yardarm & wind-torn continuous drape sail (vy = 32..124)
  strand(g, [[66, 32, 58], [60, 82, 58], [56, 123, 58]], ribWood, 3.0);
  strand(g, [[34, 96, 60], [82, 102, 60]], ribWood, 2.0);
  drape(
    g,
    34,
    28,
    (u, v) => {
      const tu = u / 34;
      const tv = v / 28;
      const x = Math.round(40 + tu * 36 - tv * 3);
      const y = Math.round(96 + tu * 5 - tv * (24 + Math.sin(tu * Math.PI * 3) * 5));
      const z = Math.round(60 + Math.sin(tv * Math.PI) * 5 + Math.sin(tu * Math.PI) * 2);
      return [x, y, z];
    },
    tatteredSail
  );

  // Barnacle-encrusted bronze cannons & anchor resting in the coral breach
  for (const cz of [48, 58, 102, 112]) {
    g.box(50, 30, cz, 58, 35, cz + 3, brass);
    g.box(84, 30, cz, 92, 35, cz + 3, brass);
  }
  // Spilled ironbound treasure chest & gleaming sunken gold hoard in the coral breach (z = 74..88)
  g.box(68, 33, 77, 78, 41, 84, hullOak);
  g.box(68, 39, 77, 78, 42, 84, brass);
  g.ellipsoid(73, 34, 86, 8, 3, 6, 0xfbbf24, 'emissive_lamp');

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 6. c2_sea_encounter_humpback_whale_spout_pod
function buildHumpbackWhaleSpoutPodV3(id, ctx) {
  const g = grid(148, 130, 160, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x122a40, 0x193954, 0x214969],
    deepSea: 0x123859,
    midSea: 0x1e5c87,
    foamHex: 0xe6f7ff,
  });

  const whaleBack = paint('scale', 0x2c3847);
  const whaleFlank = paint('scale', 0x415166);
  const baleenBelly = paint('ashlar', 0xcfd9e6);
  const spray = paint('ashlar', 0xf0f9ff);

  // Surfacing colossal adult humpback whale arching above rolling whitecap swells (z = 22..136)
  strand(
    g,
    [
      [64, 38, 22],
      [64, 33, 46],
      [64, 44, 82],
      [64, 40, 114],
      [64, 33, 134],
    ],
    whaleBack,
    13.5
  );
  // Grooved pale ventral baleen throat pleats & whitewater breach collar
  strand(g, [[64, 29, 76], [64, 31, 128]], baleenBelly, 10.5);
  g.ellipsoid(64, 31, 90, 22, 3, 44, spray);

  // Long scalloped humpback pectoral flippers sweeping port & starboard
  strand(g, [[52, 34, 92], [30, 31, 78], [14, 33, 66]], whaleFlank, 4.0);
  strand(g, [[52, 33, 94], [28, 30, 80], [14, 32, 68]], baleenBelly, 2.4);
  strand(g, [[76, 34, 92], [94, 30, 80], [106, 29, 70]], whaleFlank, 3.8);

  // Broad notched tail flukes lifting out of stern surf spray (z = 12..28)
  strand(g, [[64, 39, 22], [44, 48, 14], [32, 51, 10]], whaleFlank, 3.2);
  strand(g, [[64, 39, 22], [84, 48, 14], [96, 51, 10]], whaleFlank, 3.2);
  g.ellipsoid(64, 32, 22, 16, 4, 10, spray);

  // Accompanying whale calf surfacing along starboard swell (x = 104, z = 54..112)
  strand(g, [[106, 33, 54], [106, 38, 82], [106, 33, 108]], whaleFlank, 7.5);
  strand(g, [[106, 33, 54], [98, 39, 46]], baleenBelly, 2.2);
  strand(g, [[106, 33, 54], [114, 39, 46]], baleenBelly, 2.2);

  // Towering flared blowhole waterspout column & sunlit spray crown (vy = 52..128)
  for (let y = 52; y <= 126; y += 1) {
    const t = (y - 52) / 74;
    const r = 3.2 + Math.pow(t, 1.8) * 13;
    g.ellipsoid(64, y, 102, r, 1.2, r, y > 112 ? 0xe0f7ff : spray, y > 116 ? 'emissive_glass' : 1);
  }

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 7. c2_sea_encounter_free_league_floating_bazaar
function buildFreeLeagueFloatingBazaarV3(id, ctx) {
  const g = grid(154, 124, 150, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x1c3b4f, 0x264e66, 0x32627d],
    deepSea: 0x154b66,
    midSea: 0x247794,
    foamHex: 0xe6fafa,
  });

  const teakHull = shipPlankPaint(0x694830, 0x4d3320);
  const oakDeck = paint('timber', 0x8f6d4a);
  const saffronCloth = paint('silk', 0xd99b38);
  const tealCloth = paint('silk', 0x2f7585);
  const crimsonCloth = paint('silk', 0xb84435);
  const brass = paint('metal', 0xc99b42);

  // Moored customer supply sampan tied alongside outer starboard channel (x = 135, z = 56..94)
  for (let z = 56; z <= 94; z += 1) {
    const u = Math.abs(z - 75) / 19;
    const hw = Math.max(2, Math.round(5 * (1 - u * u * 0.72)));
    g.box(135 - hw, 22, z, 135 + hw, 34, z, teakHull);
  }
  g.box(124, 32, 72, 135, 35, 78, oakDeck);
  // Bow dock stacked cargo crates, mooring bollards & silk pennant arch (z = 96..112)
  for (const [kx, kz] of [[44, 100], [54, 102], [98, 100], [108, 102], [68, 44], [86, 44], [66, 60], [88, 60], [66, 88], [88, 88]]) {
    g.box(kx - 3, 40, kz - 3, kx + 3, 46, kz + 3, teakHull);
    g.box(kx - 3, 46, kz - 3, kx + 3, 47, kz + 3, brass);
  }

  // Twin wide-beam teak merchant pontoons (x = 34 and x = 118) + forward bow pontoon raft
  for (const bx of [36, 118]) {
    for (let z = 24; z <= 126; z += 1) {
      const u = Math.abs(z - 75) / 51;
      const hw = Math.max(3, Math.round(14 * (1 - Math.pow(u, 2.2) * 0.78)));
      g.box(bx - hw, 24, z, bx + hw, 36, z, teakHull);
      g.box(bx - hw + 1, 37, z, bx + hw - 1, 37, z, oakDeck);
    }
  }

  // Heavy elevated catamaran market plaza deck & gangplank boardwalk bridging both barges (vy = 36..39)
  g.box(34, 36, 36, 120, 39, 114, oakDeck);
  g.box(34, 40, 36, 120, 43, 38, teakHull);
  g.box(34, 40, 112, 62, 43, 114, teakHull);
  g.box(92, 40, 112, 120, 43, 114, teakHull);

  // Timber market stall posts & twin billowing continuous drape market awnings (vy = 40..70)
  for (const px of [38, 72, 82, 116]) {
    for (const pz of [42, 76, 108]) {
      g.box(px - 1, 40, pz - 1, px + 1, 64, pz + 1, teakHull);
    }
  }
  drape(
    g,
    34,
    66,
    (u, v) => [
      38 + u,
      64 + Math.round(Math.sin((u / 34) * Math.PI) * 7 - Math.sin((v / 66) * Math.PI) * 2),
      42 + v,
    ],
    (x, y, z) => (((z >> 3) & 1) === 0 ? saffronCloth(x, y, z) : crimsonCloth(x, y, z))
  );
  drape(
    g,
    34,
    66,
    (u, v) => [
      82 + u,
      64 + Math.round(Math.sin((u / 34) * Math.PI) * 7 - Math.sin((v / 66) * Math.PI) * 2),
      42 + v,
    ],
    (x, y, z) => (((z >> 3) & 1) === 0 ? tealCloth(x, y, z) : saffronCloth(x, y, z))
  );

  // Trade counters, spice display racks, ceramic amphorae, hooped casks & warm festival lanterns
  g.box(44, 40, 48, 66, 47, 56, teakHull);
  g.box(88, 40, 48, 110, 47, 56, teakHull);
  g.box(44, 40, 66, 66, 46, 74, teakHull);
  g.box(88, 40, 66, 110, 46, 74, teakHull);
  for (const [ax, az, col] of [[48, 52, 0xd96b38], [56, 52, 0x3b8c88], [62, 52, 0xd9a638], [92, 52, 0xc44536], [100, 52, 0x3b8c88], [106, 52, 0xd99b38]]) {
    g.ellipsoid(ax, 50, az, 2.6, 3.8, 2.6, paint('glaze', col));
  }
  for (let z = 46; z <= 102; z += 14) {
    g.box(36, 58, z, 39, 64, z + 6, crimsonCloth);
    g.box(115, 58, z, 118, 64, z + 6, tealCloth);
  }
  for (const [cx, cz] of [[48, 88], [58, 92], [96, 88], [106, 92]]) {
    g.ellipsoid(cx, 44, cz, 4.5, 5.5, 4.5, oakDeck);
    g.box(cx - 4, 44, cz - 4, cx + 4, 45, cz + 4, brass);
  }
  for (const [lx, lz] of [[38, 108], [116, 108], [72, 108], [82, 108]]) {
    g.box(lx - 1, 56, lz + 2, lx + 1, 60, lz + 4, 0xffc45e, 'emissive_lamp');
  }

  // Central octagonal Free League signal mast, crow's nest & trade pennant (vy = 40..122)
  g.box(76, 40, 74, 79, 121, 77, teakHull);
  g.box(73, 94, 71, 82, 99, 80, oakDeck);
  drape(
    g,
    24,
    10,
    (u, v) => [77 + Math.round(Math.sin(u * 0.35) * 2), 111 + v, 75 - u],
    saffronCloth
  );

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// 8. c2_sea_encounter_black_sail_razor_reef
function buildBlackSailRazorReefV3(id, ctx) {
  const g = grid(148, 128, 146, ISLAND_VS);
  sculptOceanPlatform(g, {
    waterVy: 30,
    reefHexes: [0x1c1e26, 0x282c38, 0x363b4a],
    deepSea: 0x102436,
    midSea: 0x1c3f59,
    foamHex: 0xdfeff7,
  });

  const obsidianRock = strataPaint([0x1f222b, 0x2d3240, 0x3f4659], 6);
  const darkTimber = paint('timber', 0x4a3525);
  const plank = paint('timber', 0x694c35);
  const iron = paint('metal', 0x56606e);
  const blackCloth = paint('silk', 0x23262e);
  const boneSkull = paint('ashlar', 0xe3ded3);

  // Jagged obsidian razor-fang sea stacks flanking a treacherous narrow ambush strait
  const fangs = [
    [42, 72, 18, 102, 6],
    [106, 74, 17, 94, -5],
    [32, 46, 13, 72, 4],
    [114, 48, 13, 68, -4],
    [48, 104, 12, 62, 3],
    [100, 102, 12, 64, -3],
    [66, 48, 8, 46, 2],
    [84, 96, 8, 44, -2],
  ];
  for (const [bx, bz, r0, topY, leanX] of fangs) {
    for (let y = 24; y <= topY; y += 1) {
      const t = (y - 24) / Math.max(1, topY - 24);
      const r = Math.max(1.5, r0 * Math.pow(1 - t, 0.78));
      const cx = bx + Math.round(t * leanX);
      g.ellipsoid(cx, y, bz, r, 1.2, r * 0.85, obsidianRock);
    }
  }

  // Lashed corsair suspension plank catwalk spanning between West & East sea fangs (vy = 72..78)
  for (let x = 44; x <= 104; x += 1) {
    const sag = Math.round(Math.sin(((x - 44) / 60) * Math.PI) * 4);
    const y = 74 - sag;
    g.box(x, y, 68, x, y + 1, 78, plank);
    if (x % 6 === 0) {
      g.box(x, y + 2, 68, x, y + 7, 68, darkTimber);
      g.box(x, y + 2, 78, x, y + 7, 78, darkTimber);
    }
  }
  strand(g, [[44, 81, 68], [74, 77, 68], [104, 81, 68]], darkTimber, 1.0);
  strand(g, [[44, 81, 78], [74, 77, 78], [104, 81, 78]], darkTimber, 1.0);

  // Corsair swivel-ballista platform & flaring orange decoy wrecking-brazier
  g.box(68, 72, 71, 80, 77, 79, darkTimber);
  strand(g, [[74, 78, 74], [74, 80, 88]], iron, 1.5);
  strand(g, [[65, 79, 83], [74, 79, 86], [83, 79, 83]], iron, 1.2);
  g.box(100, 94, 71, 108, 97, 77, iron);
  g.box(101, 98, 72, 107, 103, 76, 0xff5e21, 'emissive_lamp');

  // Splintered black-sail pirate signal mast & skull banner atop West fang (vy = 100..126) + wrecked hull planks below
  g.box(46, 100, 71, 48, 125, 73, darkTimber);
  drape(
    g,
    22,
    13,
    (u, v) => [47 + Math.round(Math.sin(u * 0.3) * 2), 111 + v, 71 - u],
    (x, y, z) => (Math.hypot(z - 60, y - 117) < 3.6 ? boneSkull(x, y, z) : blackCloth(x, y, z))
  );
  strand(g, [[58, 31, 82], [68, 38, 92]], plank, 2.0);

  return finalizeSubmergedV3(id, g, ctx, ISLAND_Y_OFFSET);
}

// ============================================================================
// Section B: 6 Multicultural River & Ocean Seafaring Vessels (rule.index === 6, vs <= 0.032m)
// ============================================================================

function sculptCarvelShipHull(g, {
  cx,
  zStern,
  zBow,
  deckVy,
  bulwarkVy,
  waterlineVy,
  maxHalfBeam,
  lowerHullFn,
  bootStripeFn,
  upperHullFn,
  deckFn,
  trimFn,
  keelFn,
  sternCastleZ1 = 0,
  sternCastleTopVy = 0,
  foreCastleZ0 = 9999,
  foreCastleTopVy = 0,
  openCockpit = false,
}) {
  const len = Math.max(10, zBow - zStern);

  // Projecting full-length keel shoe, sternpost rudder & curved prow stempost
  g.box(cx - 1, 0, zStern + 3, cx + 1, 3, zBow - 4, keelFn);
  g.box(cx - 1, 2, Math.max(1, zStern - 4), cx + 1, deckVy + 2, zStern + 2, trimFn);
  strand(
    g,
    [
      [cx, 1, zBow - 6],
      [cx, Math.round(deckVy * 0.55), zBow],
      [cx, bulwarkVy + 5, Math.min(g.dimZ - 3, zBow + 5)],
    ],
    keelFn,
    1.8
  );

  for (let z = zStern; z <= zBow; z += 1) {
    const t = (z - zStern) / len;
    let beamProfile;
    if (t < 0.22) {
      beamProfile = 0.56 + 0.44 * Math.sin((t / 0.22) * Math.PI * 0.5);
    } else if (t <= 0.62) {
      beamProfile = 1.0;
    } else {
      beamProfile = Math.max(0.06, Math.pow(1 - (t - 0.62) / 0.38, 1.25));
    }

    const sheer = Math.round(Math.pow(Math.max(0, 0.28 - t) / 0.28, 2) * 4 + Math.pow(Math.max(0, t - 0.68) / 0.32, 2) * 5);
    const curDeck = deckVy + sheer;
    const curTop = bulwarkVy + sheer;

    for (let y = 2; y <= curTop; y += 1) {
      const vt = Math.min(1, (y - 2) / Math.max(1, curDeck - 2));
      const flare = 0.24 + 0.76 * Math.pow(vt, 0.54);
      const hw = Math.max(1, Math.round(maxHalfBeam * beamProfile * flare));
      const hullFn = Math.abs(y - waterlineVy) <= 1
        ? bootStripeFn
        : y < waterlineVy
          ? lowerHullFn
          : upperHullFn;

      if (openCockpit && y > Math.max(5, Math.round(deckVy * 0.48)) && z > zStern + 5 && z < zBow - 6 && hw > 3) {
        g.box(cx - hw, y, z, cx - hw + 2, y, z, y === curTop ? trimFn : hullFn);
        g.box(cx + hw - 2, y, z, cx + hw, y, z, y === curTop ? trimFn : hullFn);
      } else if (y < curDeck) {
        g.box(cx - hw, y, z, cx + hw, y, z, hullFn);
      } else if (y === curDeck) {
        g.box(cx - hw, y, z, cx + hw, y, z, deckFn);
        g.box(cx - hw, y, z, cx - hw + 1, y, z, trimFn);
        g.box(cx + hw - 1, y, z, cx + hw, y, z, trimFn);
      } else {
        const isTransomOrStem = z <= zStern + 1 || z >= zBow - 1;
        if (isTransomOrStem) {
          g.box(cx - hw, y, z, cx + hw, y, z, y === curTop ? trimFn : hullFn);
        } else {
          g.box(cx - hw, y, z, cx - hw + 1, y, z, y === curTop ? trimFn : hullFn);
          g.box(cx + hw - 1, y, z, cx + hw, y, z, y === curTop ? trimFn : hullFn);
        }
      }
    }

    if (sternCastleTopVy > curTop && z <= sternCastleZ1) {
      const scHw = Math.max(3, Math.round(maxHalfBeam * beamProfile * 0.88));
      g.box(cx - scHw, curDeck + 1, z, cx + scHw, sternCastleTopVy - 1, z, upperHullFn);
      g.box(cx - scHw, sternCastleTopVy, z, cx + scHw, sternCastleTopVy, z, deckFn);
      g.box(cx - scHw, sternCastleTopVy + 1, z, cx - scHw + 1, sternCastleTopVy + 3, z, trimFn);
      g.box(cx + scHw - 1, sternCastleTopVy + 1, z, cx + scHw, sternCastleTopVy + 3, z, trimFn);
    }

    if (foreCastleTopVy > curTop && z >= foreCastleZ0) {
      const fcHw = Math.max(2, Math.round(maxHalfBeam * beamProfile * 0.9));
      g.box(cx - fcHw, curDeck + 1, z, cx + fcHw, foreCastleTopVy - 1, z, upperHullFn);
      g.box(cx - fcHw, foreCastleTopVy, z, cx + fcHw, foreCastleTopVy, z, deckFn);
    }
  }
}

function stampShipWheel(g, cx, baseY, z, r, woodFn, brassFn) {
  g.box(cx - 1, baseY, z - 1, cx + 1, baseY + r + 2, z + 1, woodFn);
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.round(Math.cos(rad) * r);
    const dy = Math.round(Math.sin(rad) * r);
    g.set(cx + dx, baseY + r + 2 + dy, z + 2, woodFn(cx + dx, baseY + dy, z));
  }
  for (let s = 0; s < 4; s += 1) {
    const rad = (s * Math.PI) / 4;
    const dx = Math.round(Math.cos(rad) * (r + 1));
    const dy = Math.round(Math.sin(rad) * (r + 1));
    strand(g, [[cx - dx, baseY + r + 2 - dy, z + 2], [cx + dx, baseY + r + 2 + dy, z + 2]], woodFn, 0);
  }
  g.ellipsoid(cx, baseY + r + 2, z + 2, 1.5, 1.5, 1.2, brassFn);
}

// 9. c2_sea_vessel_river_twin_oar_skiff (draft = 0.45m, vs = 0.028m)
function buildRiverTwinOarSkiffV3(id, ctx) {
  const vs = 0.028;
  const g = grid(94, 62, 152, vs);
  const cx = 47;
  const spruce = shipPlankPaint(0x7c5a3e, 0x5c402b);
  const bootTeal = paint('glaze', 0x2b6b78);
  const ashWood = paint('timber', 0xa68158);
  const darkOak = paint('timber', 0x4a3322);
  const brass = paint('metal', 0xc7963e);
  const rope = paint('thatch', 0xb89c6b);

  sculptCarvelShipHull(g, {
    cx,
    zStern: 14,
    zBow: 138,
    deckVy: 18,
    bulwarkVy: 24,
    waterlineVy: 16,
    maxHalfBeam: 16,
    lowerHullFn: darkOak,
    bootStripeFn: bootTeal,
    upperHullFn: spruce,
    deckFn: ashWood,
    trimFn: darkOak,
    keelFn: darkOak,
    openCockpit: true,
  });

  // Curved interior oak hull ribs, floorboards & 3 seasoned ash rowing thwart benches
  g.box(cx - 10, 9, 26, cx + 10, 10, 124, ashWood);
  for (let rz = 28; rz <= 122; rz += 12) {
    g.box(cx - 13, 10, rz, cx + 13, 12, rz + 1, darkOak);
  }
  for (const [bz, hw] of [[42, 13], [74, 15], [104, 12]]) {
    g.box(cx - hw, 18, bz, cx + hw, 20, bz + 6, ashWood);
  }

  // Stern rudder tiller, coiled hemp bow rope, wicker fish-creel basket, cargo crate & freshwater keg
  strand(g, [[cx, 25, 12], [cx, 27, 30]], ashWood, 1.2);
  g.ellipsoid(cx - 5, 14, 58, 4.5, 4.0, 4.5, darkOak);
  g.box(cx - 9, 14, 57, cx - 1, 15, 59, brass);
  g.box(cx + 2, 11, 54, cx + 10, 18, 63, spruce);
  g.box(cx - 7, 11, 86, cx + 7, 17, 96, rope);
  g.ellipsoid(cx, 13, 116, 6, 2.5, 6, rope);

  // Aft arched ash-hoop sun-shelter canopy over stern cockpit (z = 24..50, vy = 24..43)
  for (const hz of [26, 38, 48]) {
    for (const side of [-1, 1]) {
      g.box(cx + side * 12, 22, hz, cx + side * 13, 34, hz + 1, darkOak);
    }
  }
  drape(
    g,
    26,
    24,
    (u, v) => [
      cx - 13 + u,
      34 + Math.round(Math.sin((u / 26) * Math.PI) * 8),
      26 + v,
    ],
    paint('silk', 0xe6dcc5)
  );

  // Twin brass oarlocks & long tapered ash oars extending outward port & starboard (x = 4..90)
  for (const side of [-1, 1]) {
    const lockX = cx + side * 16;
    g.box(lockX - 1, 24, 75, lockX + 1, 27, 78, brass);
    strand(
      g,
      [
        [cx + side * 5, 27, 76],
        [lockX, 26, 76],
        [cx + side * 34, 15, 73],
        [cx + side * 42, 10, 71],
      ],
      ashWood,
      1.3
    );
    g.box(cx + side * 38 - 2, 8, 68, cx + side * 43 + 2, 11, 74, spruce);
  }

  // Bow copper navigation lantern mast & fluttering river pennant (vy up to 60)
  g.box(cx - 1, 16, 128, cx + 1, 59, 130, darkOak);
  g.box(cx - 1, 56, 130, cx + 1, 58, 137, brass);
  g.box(cx - 2, 49, 135, cx + 2, 55, 139, 0xffc65c, 'emissive_lamp');
  drape(g, 14, 6, (u, v) => [cx + Math.round(Math.sin(u * 0.4) * 2), 53 + v, 128 - u], paint('silk', 0xc2382b));

  return finalizeSubmergedV3(id, g, ctx, -0.45);
}

// 10. c2_sea_vessel_greyharbor_lateen_caravel (draft = 1.35m, vs = 0.030m)
function buildGreyharborLateenCaravelV3(id, ctx) {
  const vs = 0.030;
  const g = grid(74, 144, 174, vs);
  const cx = 37;
  const teak = shipPlankPaint(0x6e4d34, 0x4f3623);
  const lowerOak = shipPlankPaint(0x473222, 0x332317);
  const seaTeal = paint('glaze', 0x356978);
  const deckWood = paint('timber', 0x997752);
  const darkTrim = paint('timber', 0x3d291b);
  const brass = paint('metal', 0xc79a44);
  const creamSail = paint('silk', 0xe8dfc8);
  const tealTrim = paint('silk', 0x386c7a);

  sculptCarvelShipHull(g, {
    cx,
    zStern: 14,
    zBow: 152,
    deckVy: 49,
    bulwarkVy: 56,
    waterlineVy: 45,
    maxHalfBeam: 23,
    lowerHullFn: lowerOak,
    bootStripeFn: seaTeal,
    upperHullFn: teak,
    deckFn: deckWood,
    trimFn: darkTrim,
    keelFn: darkTrim,
    sternCastleZ1: 50,
    sternCastleTopVy: 66,
    foreCastleZ0: 132,
    foreCastleTopVy: 59,
  });

  // Glowing stern cabin gallery windows, quarterdeck helm wheel, cargo hatch & bowsprit
  g.box(cx - 9, 55, 13, cx + 9, 61, 15, 0xffc86b, 'emissive_lamp');
  g.box(cx - 11, 62, 13, cx + 11, 63, 15, brass);
  stampShipWheel(g, cx, 67, 42, 4, darkTrim, brass);
  g.box(cx - 7, 50, 74, cx + 7, 53, 90, darkTrim);
  g.box(cx - 6, 53, 75, cx + 6, 54, 89, deckWood);
  strand(g, [[cx, 57, 146], [cx, 69, 170]], darkTrim, 1.8);

  // Mainmast (z = 98, vy = 49..141) with crow's nest lookout basket + Mizzenmast (z = 44, vy = 66..118)
  g.box(cx - 1, 49, 97, cx + 1, 141, 99, darkTrim);
  g.box(cx - 5, 112, 94, cx + 5, 117, 102, deckWood);
  g.box(cx - 1, 66, 43, cx + 1, 118, 45, darkTrim);

  // Helper building a diagonal lateen yardarm + continuous billowing triangular lateen drape sail
  const mountLateenSail = (zAft, yAft, zFore, yFore, footDrop, stepsU, stepsV) => {
    strand(g, [[cx, yAft, zAft], [cx, yFore, zFore]], darkTrim, 1.5);
    drape(
      g,
      stepsU,
      stepsV,
      (u, v) => {
        const tu = u / stepsU;
        const tv = v / stepsV;
        const sparY = yAft + (yFore - yAft) * tu;
        const sparZ = zAft + (zFore - zAft) * tu;
        const footY = yAft - 4 + tu * 6;
        const footZ = zAft + (zFore - zAft) * Math.pow(tu, 0.78);
        const belly = Math.sin(tu * Math.PI) * Math.sin(tv * Math.PI) * 9;
        const sx = Math.round(cx + belly);
        const sy = Math.round(sparY * (1 - tv) + Math.min(sparY, footY + (1 - tu) * footDrop * 0.15) * tv);
        const sz = Math.round(sparZ * (1 - tv) + footZ * tv);
        return [sx, sy, sz];
      },
      (x, y, z) => (y % 17 === 0 ? tealTrim(x, y, z) : creamSail(x, y, z))
    );
  };

  mountLateenSail(64, 72, 138, 134, 20, 46, 30);
  mountLateenSail(20, 72, 66, 112, 14, 30, 22);

  // Shroud rigging lines anchoring mainmast to bulwarks
  for (const side of [-1, 1]) {
    strand(g, [[cx + side * 19, 55, 94], [cx + side * 4, 112, 98]], darkTrim, 0);
    strand(g, [[cx + side * 19, 55, 102], [cx + side * 4, 112, 98]], darkTrim, 0);
  }

  return finalizeSubmergedV3(id, g, ctx, -1.35);
}

// 11. c2_sea_vessel_morningstar_royal_square_brig (draft = 2.55m, vs = 0.032m)
function buildMorningstarRoyalSquareBrigV3(id, ctx) {
  const vs = 0.032;
  const g = grid(82, 166, 182, vs);
  const cx = 41;
  const royalOak = shipPlankPaint(0x5e422d, 0x452f1f);
  const darkKeel = shipPlankPaint(0x3b281a, 0x291b11);
  const royalBlue = paint('glaze', 0x2c4c73);
  const deckWood = paint('timber', 0x9c7b56);
  const gold = paint('metal', 0xd4a647);
  const bronze = paint('metal', 0x8c6d3b);
  const creamSail = paint('silk', 0xede5d3);
  const blueSail = paint('silk', 0x315580);

  sculptCarvelShipHull(g, {
    cx,
    zStern: 14,
    zBow: 152,
    deckVy: 84,
    bulwarkVy: 92,
    waterlineVy: 80,
    maxHalfBeam: 23,
    lowerHullFn: darkKeel,
    bootStripeFn: royalBlue,
    upperHullFn: royalOak,
    deckFn: deckWood,
    trimFn: gold,
    keelFn: darkKeel,
    sternCastleZ1: 52,
    sternCastleTopVy: 102,
    foreCastleZ0: 130,
    foreCastleTopVy: 96,
  });

  // Royal blue & gold gunwale heraldic frieze + broadside bronze cannon barrels
  for (let z = 58; z <= 114; z += 14) {
    for (const side of [-1, 1]) {
      const x0 = Math.min(cx + side * 14, cx + side * 25);
      const x1 = Math.max(cx + side * 14, cx + side * 25);
      g.box(x0, 86, z, x1, 88, z + 2, bronze);
    }
  }
  // Ornate gilded stern gallery windows, triple lanterns & spoked royal helm wheel
  g.box(cx - 11, 90, 13, cx + 11, 97, 15, 0xffca6b, 'emissive_lamp');
  g.box(cx - 13, 98, 12, cx + 13, 100, 15, gold);
  for (const lx of [cx - 9, cx, cx + 9]) {
    g.box(lx, 100, 12, lx, 103, 15, gold);
    g.box(lx - 1, 103, 11, lx + 1, 108, 14, 0xffd075, 'emissive_lamp');
  }
  stampShipWheel(g, cx, 103, 44, 4, royalOak, gold);

  // Gilded Morningstar winged-sun figurehead & long raked bowsprit (z = 150..178)
  strand(g, [[cx, 95, 148], [cx, 109, 178]], royalOak, 2.0);
  g.ellipsoid(cx, 93, 156, 4, 4, 6, gold);
  strand(g, [[cx, 93, 155], [cx - 8, 98, 150]], gold, 1.3);
  strand(g, [[cx, 93, 155], [cx + 8, 98, 150]], gold, 1.3);

  // Mainmast (z = 74, vy = 84..164) & Foremast (z = 118, vy = 84..156) with fighting tops
  g.box(cx - 1, 84, 73, cx + 1, 163, 75, royalOak);
  g.box(cx - 6, 124, 70, cx + 6, 126, 78, deckWood);
  g.box(cx - 1, 84, 117, cx + 1, 155, 119, royalOak);
  g.box(cx - 5, 120, 114, cx + 5, 122, 122, deckWood);

  // Helper mounting a horizontal yardarm + wind-bellied continuous drape square sail + sheet lines
  const mountSquareSail = (mastZ, yTop, yBot, halfW, heraldicBand = false) => {
    g.box(cx - halfW - 2, yTop, mastZ - 1, cx + halfW + 2, yTop + 1, mastZ + 1, royalOak);
    const wSteps = halfW * 2;
    const hSteps = yTop - yBot;
    drape(
      g,
      wSteps,
      hSteps,
      (u, v) => {
        const tu = u / wSteps;
        const tv = v / hSteps;
        const archBottom = Math.round(Math.sin(tu * Math.PI) * 3 * tv);
        const bellyZ = Math.round(Math.sin(tv * Math.PI) * 7 + Math.sin(tu * Math.PI) * 2);
        return [cx - halfW + u, yTop - v + archBottom, mastZ + 1 + bellyZ];
      },
      (x, y, z) => (heraldicBand && Math.abs(y - Math.round((yTop + yBot) * 0.5)) <= 4 ? blueSail(x, y, z) : creamSail(x, y, z))
    );
    strand(g, [[cx - halfW, yBot, mastZ + 2], [cx - 20, 92, mastZ - 10]], royalOak, 0);
    strand(g, [[cx + halfW, yBot, mastZ + 2], [cx + 20, 92, mastZ - 10]], royalOak, 0);
  };

  mountSquareSail(74, 121, 98, 22, true);
  mountSquareSail(74, 154, 130, 17, false);
  mountSquareSail(118, 117, 96, 20, true);
  mountSquareSail(118, 148, 126, 15, false);

  // Standing shroud rigging & forestays
  for (const [mz, topY] of [[74, 124], [118, 120]]) {
    for (const side of [-1, 1]) {
      strand(g, [[cx + side * 21, 91, mz - 4], [cx + side * 5, topY, mz]], royalOak, 0);
      strand(g, [[cx + side * 21, 91, mz + 4], [cx + side * 5, topY, mz]], royalOak, 0);
    }
  }
  strand(g, [[cx, 153, 118], [cx, 108, 176]], royalOak, 0);

  return finalizeSubmergedV3(id, g, ctx, -2.55);
}

// 12. c2_sea_vessel_copperanvil_paddlewheel_ironclad (draft = 1.85m, vs = 0.032m)
function buildCopperanvilPaddlewheelIroncladV3(id, ctx) {
  const vs = 0.032;
  const g = grid(96, 136, 172, vs);
  const cx = 48;
  const armorSteel = paint('metal', 0x454c57);
  const darkIron = paint('metal', 0x2d323b);
  const copperBelt = paint('metal', 0xb86e3b);
  const brass = paint('metal', 0xd19c45);
  const deckTimber = paint('timber', 0x6e5038);

  sculptCarvelShipHull(g, {
    cx,
    zStern: 12,
    zBow: 158,
    deckVy: 62,
    bulwarkVy: 69,
    waterlineVy: 58,
    maxHalfBeam: 22,
    lowerHullFn: darkIron,
    bootStripeFn: copperBelt,
    upperHullFn: armorSteel,
    deckFn: deckTimber,
    trimFn: copperBelt,
    keelFn: darkIron,
    sternCastleZ1: 46,
    sternCastleTopVy: 74,
    foreCastleZ0: 136,
    foreCastleTopVy: 72,
  });

  // Heavy transverse steel paddle-shaft & port/starboard spoked red-copper paddlewheels + armored sponsons (z = 66..106)
  g.box(8, 56, 84, 88, 60, 88, darkIron);
  for (const [wx0, wx1, boxX0, boxX1] of [[8, 22, 6, 25], [74, 88, 71, 90]]) {
    const midW = Math.round((wx0 + wx1) * 0.5);
    // 8 radial iron spokes, outer rims & oak paddle floats
    for (let s = 0; s < 8; s += 1) {
      const a = (s * Math.PI) / 4;
      const dy = Math.round(Math.sin(a) * 18);
      const dz = Math.round(Math.cos(a) * 18);
      strand(g, [[wx0, 58, 86], [wx0, 58 + dy, 86 + dz]], brass, 1);
      strand(g, [[wx1, 58, 86], [wx1, 58 + dy, 86 + dz]], brass, 1);
      g.box(wx0, 58 + dy - 1, 86 + dz - 1, wx1, 58 + dy + 1, 86 + dz + 1, copperBelt);
    }
    for (let s = 0; s < 8; s += 1) {
      const a0 = (s * Math.PI) / 4;
      const a1 = ((s + 1) * Math.PI) / 4;
      const y0 = 58 + Math.round(Math.sin(a0) * 17);
      const z0 = 86 + Math.round(Math.cos(a0) * 17);
      const y1 = 58 + Math.round(Math.sin(a1) * 17);
      const z1 = 86 + Math.round(Math.cos(a1) * 17);
      strand(g, [[wx0, y0, z0], [wx0, y1, z1]], darkIron, 0);
      strand(g, [[wx1, y0, z0], [wx1, y1, z1]], darkIron, 0);
    }
    // Arched upper copper half-drum paddle-box guard joined solidly into hull flank
    for (let deg = 0; deg <= 180; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const dz = Math.round(Math.cos(rad) * 20);
      const dy = Math.round(Math.sin(rad) * 20);
      g.box(boxX0, 60 + dy, 86 + dz - 1, boxX1, 62 + dy, 86 + dz + 1, deg % 24 === 0 ? brass : copperBelt);
    }
    g.box(midW - 4, 60, 65, midW + 4, 63, 107, armorSteel);
  }

  // Central riveted copper steam boiler housing, glowing firebox grate & twin tall copper-banded smokestacks
  g.box(cx - 11, 63, 72, cx + 11, 82, 104, armorSteel);
  g.box(cx - 12, 74, 74, cx + 12, 77, 102, copperBelt);
  g.box(cx - 5, 65, 104, cx + 5, 72, 106, 0xff6e24, 'emissive_lamp');
  for (const sx of [cx - 6, cx + 6]) {
    for (let y = 82; y <= 133; y += 1) {
      const band = y >= 124 && y <= 129;
      g.ellipsoid(sx, y, 88, band ? 4.4 : 3.8, 0.8, band ? 4.4 : 3.8, band ? copperBelt : darkIron);
    }
  }
  // Aft armored pilothouse bridge, glowing amber view-slits & brass helm wheel
  g.box(cx - 10, 75, 32, cx + 10, 91, 52, armorSteel);
  g.box(cx - 11, 91, 31, cx + 11, 93, 53, copperBelt);
  g.box(cx - 7, 84, 52, cx + 7, 87, 53, 0xffb84d, 'emissive_lamp');
  stampShipWheel(g, cx, 75, 22, 4, darkIron, brass);

  return finalizeSubmergedV3(id, g, ctx, -1.85);
}

// 13. c2_sea_vessel_emeraldbough_heartwood_trimaran (draft = 0.95m, vs = 0.030m)
function buildEmeraldboughHeartwoodTrimaranV3(id, ctx) {
  const vs = 0.030;
  const g = grid(114, 138, 170, vs);
  const cx = 57;
  const heartwood = shipPlankPaint(0x7d5d3f, 0x5e442c);
  const silverAsh = paint('timber', 0xd6cfc0);
  const mossJade = paint('glaze', 0x3b7a62);
  const veinsilver = paint('metal', 0x9ec4b0);
  const leafSail = paint('silk', 0xdff0d8);
  const leafEdge = paint('silk', 0x4b8f69);

  // Slender living-cedar central vaka hull (z = 12..156, waterline vy = 32)
  sculptCarvelShipHull(g, {
    cx,
    zStern: 12,
    zBow: 156,
    deckVy: 38,
    bulwarkVy: 44,
    waterlineVy: 32,
    maxHalfBeam: 14,
    lowerHullFn: heartwood,
    bootStripeFn: mossJade,
    upperHullFn: heartwood,
    deckFn: silverAsh,
    trimFn: veinsilver,
    keelFn: heartwood,
    sternCastleZ1: 40,
    sternCastleTopVy: 48,
  });

  // Twin sleek outrigger ama floats (x = 12 and x = 102) joined by two sweeping arched living-wood aka cross-beams
  for (const fx of [12, 102]) {
    for (let z = 34; z <= 134; z += 1) {
      const u = Math.abs(z - 84) / 50;
      const hw = Math.max(1, Math.round(5.5 * (1 - Math.pow(u, 1.8) * 0.84)));
      g.box(fx - hw, 22, z, fx + hw, 34, z, heartwood);
      g.box(fx - hw, 35, z, fx + hw, 36, z, mossJade);
    }
  }
  for (const bz of [56, 110]) {
    for (let x = 12; x <= 102; x += 1) {
      const arch = Math.round(Math.sin(((x - 12) / 90) * Math.PI) * 7);
      const y = 35 + arch;
      g.box(x, y, bz - 2, x, y + 2, bz + 2, heartwood);
      g.box(x, y + 3, bz - 1, x, y + 3, bz + 1, veinsilver);
    }
  }

  // Carved silver-ash helm wheel & glowing moonstone bow figurehead spire
  stampShipWheel(g, cx, 49, 32, 4, mossJade, veinsilver);
  g.box(cx - 2, 45, 154, cx + 2, 53, 160, 0x7ffce8, 'emissive_glass');

  // Sweeping organic living-heartwood mast & continuous leaf-veined wing-sail drape (vy = 38..135)
  const mastCurve = (t) => [
    cx,
    Math.round(38 + t * 96),
    Math.round(92 + Math.sin(t * Math.PI * 0.65) * 10 - t * 22),
  ];
  strand(g, [mastCurve(0), mastCurve(0.35), mastCurve(0.7), mastCurve(1.0)], heartwood, 2.2);

  drape(
    g,
    36,
    46,
    (u, v) => {
      const tv = v / 46; // 0 along mast, 1 at trailing leaf-tip edge
      const tu = u / 36; // 0 at lower boom, 1 at top apex
      const [mx, my, mz] = mastCurve(0.14 + tu * 0.84);
      const leafWidth = Math.sin(Math.pow(tu, 0.72) * Math.PI) * 54;
      const bellyX = Math.sin(tv * Math.PI) * Math.sin(tu * Math.PI) * 11;
      return [
        Math.round(mx + bellyX),
        Math.round(my - tv * 8 * (1 - tu * 0.5)),
        Math.round(mz - tv * leafWidth),
      ];
    },
    (x, y, z) => ((y + z) % 16 === 0 ? leafEdge(x, y, z) : leafSail(x, y, z))
  );

  return finalizeSubmergedV3(id, g, ctx, -0.95);
}

// 14. c2_sea_vessel_ironthorn_icebreaker_longship (draft = 1.65m, vs = 0.032m)
function buildIronthornIcebreakerLongshipV3(id, ctx) {
  const vs = 0.032;
  const g = grid(84, 142, 184, vs);
  const cx = 42;
  const bogOak = shipPlankPaint(0x523e30, 0x3b2c22);
  const ironArmor = paint('metal', 0x383e4a);
  const frostSteel = paint('metal', 0x8793a3);
  const deckPine = paint('timber', 0x7d634b);
  const crimsonShield = paint('glaze', 0x9e2a25);
  const sailRed = paint('silk', 0xa82924);
  const sailIvory = paint('silk', 0xe8e2d3);

  sculptCarvelShipHull(g, {
    cx,
    zStern: 16,
    zBow: 156,
    deckVy: 55,
    bulwarkVy: 62,
    waterlineVy: 52,
    maxHalfBeam: 21,
    lowerHullFn: ironArmor,
    bootStripeFn: frostSteel,
    upperHullFn: bogOak,
    deckFn: deckPine,
    trimFn: ironArmor,
    keelFn: ironArmor,
    sternCastleZ1: 44,
    sternCastleTopVy: 67,
  });

  // Riveted steel icebreaker ramming prow spur & towering iron-horned beast-head stempost (z = 152..180)
  strand(g, [[cx, 6, 150], [cx, 36, 164], [cx, 54, 174], [cx, 88, 178]], ironArmor, 2.8);
  g.ellipsoid(cx, 91, 178, 4.5, 4.5, 6.0, ironArmor);
  strand(g, [[cx - 3, 93, 176], [cx - 7, 102, 170]], frostSteel, 1.3);
  strand(g, [[cx + 3, 93, 176], [cx + 7, 102, 170]], frostSteel, 1.3);
  // Sweeping dragon-tail sternpost
  strand(g, [[cx, 64, 16], [cx, 84, 7], [cx, 94, 11]], bogOak, 2.2);

  // 14 overlapping round iron-bossed buckler shields mounted along port & starboard gunwales
  for (let i = 0; i < 7; i += 1) {
    const sz = 52 + i * 13;
    const faceFn = i % 2 === 0 ? crimsonShield : ironArmor;
    for (const side of [-1, 1]) {
      const sx = cx + side * 21;
      const bx0 = Math.min(cx + side * 6, sx);
      const bx1 = Math.max(cx + side * 6, sx);
      g.box(bx0, 60, sz - 1, bx1, 62, sz + 1, ironArmor);
      g.ellipsoid(sx, 61, sz, 1.5, 4.5, 4.5, faceFn);
      g.set(sx + side, 61, sz, frostSteel(sx, 61, sz));
    }
  }

  // Quarterdeck helm wheel & flaming iron frost-ward brazier
  stampShipWheel(g, cx, 68, 36, 4, ironArmor, frostSteel);
  g.box(cx - 3, 68, 24, cx + 3, 72, 30, ironArmor);
  g.box(cx - 2, 73, 25, cx + 2, 77, 29, 0xff7b24, 'emissive_lamp');

  // Heavy central oak mast (z = 92, vy = 55..140) + crimson-and-ivory striped billowing Viking square sail
  g.box(cx - 2, 55, 91, cx + 2, 139, 93, bogOak);
  g.box(cx - 28, 124, 91, cx + 28, 126, 93, bogOak);
  drape(
    g,
    52,
    46,
    (u, v) => {
      const tu = u / 52;
      const tv = v / 46;
      const bellyZ = Math.round(Math.sin(tv * Math.PI) * 9 + Math.sin(tu * Math.PI) * 2);
      const archBot = Math.round(Math.sin(tu * Math.PI) * 3 * tv);
      return [cx - 26 + u, 124 - v + archBot, 93 + bellyZ];
    },
    (x, y, z) => ((Math.floor((x - (cx - 26)) / 7) & 1) === 0 ? sailRed(x, y, z) : sailIvory(x, y, z))
  );
  for (const side of [-1, 1]) {
    strand(g, [[cx + side * 26, 78, 95], [cx + side * 19, 62, 72]], bogOak, 0);
    strand(g, [[cx + side * 20, 61, 88], [cx + side * 2, 126, 92]], bogOak, 0);
    strand(g, [[cx + side * 20, 61, 96], [cx + side * 2, 126, 92]], bogOak, 0);
  }
  drape(g, 18, 7, (u, v) => [cx + Math.round(Math.sin(u * 0.35) * 2), 132 + v, 91 - u], sailRed);

  return finalizeSubmergedV3(id, g, ctx, -1.65);
}

// ============================================================================
// Mastercraft Registry, Precomputed Bounds & Entry Upgrader (14/14 Full Pack)
// ============================================================================

const V3_MARITIME_SPECS = Object.freeze({
  // A. 8 Offshore Islands, Wrecks & Encounters (flora_and_landforms)
  c2_sea_island_whitegull_freshwater_cove: Object.freeze({ vs: ISLAND_VS, build: buildWhitegullFreshwaterCoveV3 }),
  c2_sea_island_astral_basalt_pillar_atoll: Object.freeze({ vs: ISLAND_VS, build: buildAstralBasaltPillarAtollV3 }),
  c2_sea_island_spice_caldera_lagoon: Object.freeze({ vs: ISLAND_VS, build: buildSpiceCalderaLagoonV3 }),
  c2_sea_island_frost_drift_ice_seal_skerries: Object.freeze({ vs: ISLAND_VS, build: buildFrostDriftIceSealSkerriesV3 }),
  c2_sea_wreck_sunken_treasure_galleon_shoal: Object.freeze({ vs: ISLAND_VS, build: buildSunkenTreasureGalleonShoalV3 }),
  c2_sea_encounter_humpback_whale_spout_pod: Object.freeze({ vs: ISLAND_VS, build: buildHumpbackWhaleSpoutPodV3 }),
  c2_sea_encounter_free_league_floating_bazaar: Object.freeze({ vs: ISLAND_VS, build: buildFreeLeagueFloatingBazaarV3 }),
  c2_sea_encounter_black_sail_razor_reef: Object.freeze({ vs: ISLAND_VS, build: buildBlackSailRazorReefV3 }),

  // B. 6 Multicultural Seafaring Vessels (vehicles_ships_and_mechanisms, all vs <= 0.032m)
  c2_sea_vessel_river_twin_oar_skiff: Object.freeze({ vs: 0.028, build: buildRiverTwinOarSkiffV3 }),
  c2_sea_vessel_greyharbor_lateen_caravel: Object.freeze({ vs: 0.030, build: buildGreyharborLateenCaravelV3 }),
  c2_sea_vessel_morningstar_royal_square_brig: Object.freeze({ vs: 0.032, build: buildMorningstarRoyalSquareBrigV3 }),
  c2_sea_vessel_copperanvil_paddlewheel_ironclad: Object.freeze({ vs: 0.032, build: buildCopperanvilPaddlewheelIroncladV3 }),
  c2_sea_vessel_emeraldbough_heartwood_trimaran: Object.freeze({ vs: 0.030, build: buildEmeraldboughHeartwoodTrimaranV3 }),
  c2_sea_vessel_ironthorn_icebreaker_longship: Object.freeze({ vs: 0.032, build: buildIronthornIcebreakerLongshipV3 }),
});

const V3_MARITIME_PRECOMPUTED_BOUNDS = Object.freeze({
  "c2_sea_vessel_river_twin_oar_skiff": {
    "min": {
      "x": -1.246,
      "y": -0.45,
      "z": -1.89
    },
    "max": {
      "x": 1.246,
      "y": 1.23,
      "z": 1.89
    }
  },
  "c2_sea_vessel_greyharbor_lateen_caravel": {
    "min": {
      "x": -0.705,
      "y": -1.35,
      "z": -2.43
    },
    "max": {
      "x": 0.705,
      "y": 2.91,
      "z": 2.43
    }
  },
  "c2_sea_vessel_morningstar_royal_square_brig": {
    "min": {
      "x": -0.816,
      "y": -2.55,
      "z": -2.736
    },
    "max": {
      "x": 0.816,
      "y": 2.698,
      "z": 2.736
    }
  },
  "c2_sea_vessel_copperanvil_paddlewheel_ironclad": {
    "min": {
      "x": -1.36,
      "y": -1.85,
      "z": -2.512
    },
    "max": {
      "x": 1.36,
      "y": 2.438,
      "z": 2.512
    }
  },
  "c2_sea_vessel_emeraldbough_heartwood_trimaran": {
    "min": {
      "x": -1.545,
      "y": -0.95,
      "z": -2.325
    },
    "max": {
      "x": 1.545,
      "y": 3.16,
      "z": 2.325
    }
  },
  "c2_sea_vessel_ironthorn_icebreaker_longship": {
    "min": {
      "x": -0.912,
      "y": -1.65,
      "z": -2.864
    },
    "max": {
      "x": 0.912,
      "y": 2.83,
      "z": 2.864
    }
  },
  "c2_sea_island_whitegull_freshwater_cove": {
    "min": {
      "x": -2.8,
      "y": -1.2,
      "z": -2.7
    },
    "max": {
      "x": 2.8,
      "y": 3.6,
      "z": 2.7
    }
  },
  "c2_sea_island_astral_basalt_pillar_atoll": {
    "min": {
      "x": -2.8,
      "y": -1.2,
      "z": -2.78
    },
    "max": {
      "x": 2.8,
      "y": 4.04,
      "z": 2.78
    }
  },
  "c2_sea_island_spice_caldera_lagoon": {
    "min": {
      "x": -2.84,
      "y": -1.2,
      "z": -2.78
    },
    "max": {
      "x": 2.84,
      "y": 3.68,
      "z": 2.78
    }
  },
  "c2_sea_island_frost_drift_ice_seal_skerries": {
    "min": {
      "x": -2.8,
      "y": -1.2,
      "z": -2.7
    },
    "max": {
      "x": 2.8,
      "y": 3.56,
      "z": 2.7
    }
  },
  "c2_sea_wreck_sunken_treasure_galleon_shoal": {
    "min": {
      "x": -2.72,
      "y": -1.2,
      "z": -2.98
    },
    "max": {
      "x": 2.72,
      "y": 3.84,
      "z": 2.98
    }
  },
  "c2_sea_encounter_humpback_whale_spout_pod": {
    "min": {
      "x": -2.8,
      "y": -1.2,
      "z": -3.02
    },
    "max": {
      "x": 2.8,
      "y": 3.92,
      "z": 3.02
    }
  },
  "c2_sea_encounter_free_league_floating_bazaar": {
    "min": {
      "x": -2.92,
      "y": -1.2,
      "z": -2.82
    },
    "max": {
      "x": 2.92,
      "y": 3.68,
      "z": 2.82
    }
  },
  "c2_sea_encounter_black_sail_razor_reef": {
    "min": {
      "x": -2.8,
      "y": -1.2,
      "z": -2.74
    },
    "max": {
      "x": 2.8,
      "y": 3.84,
      "z": 2.74
    }
  }
});
const _boundsCache = new Map();

function resolveMaritimeBounds(id, spec) {
  if (V3_MARITIME_PRECOMPUTED_BOUNDS[id]) return V3_MARITIME_PRECOMPUTED_BOUNDS[id];
  if (_boundsCache.has(id)) return _boundsCache.get(id);
  const sample = spec.build(id, {});
  const bounds = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  sample.dispose();
  _boundsCache.set(id, bounds);
  return bounds;
}

export function upgradeMaritimeEntry(entry) {
  const spec = V3_MARITIME_SPECS[entry.id];
  if (!spec) return entry;
  const bounds = resolveMaritimeBounds(entry.id, spec);

  const scaleAxis = (val, k) => {
    const oldSpan = entry.bounds.max[k] - entry.bounds.min[k];
    if (Math.abs(oldSpan) < 1e-6) return val;
    return +(bounds.min[k] + ((val - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) / oldSpan).toFixed(5);
  };
  const scaleVec = (p) => ({
    x: scaleAxis(p.x, 'x'),
    y: scaleAxis(p.y, 'y'),
    z: scaleAxis(p.z, 'z'),
  });

  const colliders = entry.colliders?.map((c) =>
    c.bounds ? Object.freeze({ ...c, bounds: Object.freeze({ min: scaleVec(c.bounds.min), max: scaleVec(c.bounds.max) }) }) : c
  );

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget: Object.freeze({
      ...entry.budget,
      voxelSizeMeters: spec.vs,
    }),
    budgetVariant: entry,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx && ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        const origDispose = handle.dispose.bind(handle);
        const cancel = ctx.scope.onDispose(origDispose);
        handle.dispose = () => {
          cancel?.();
          origDispose();
        };
      }
      return handle;
    },
  });
}
