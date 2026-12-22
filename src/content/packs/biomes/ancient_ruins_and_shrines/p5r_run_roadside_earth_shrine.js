/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_roadside_earth_shrine.js
 * Session 5 Phase 5 (Wave P5F15 / Seat neon04) standalone Part R relic module:
 * `c10_run_roadside_earth_shrine` (`pack_c10_ancient_ruins_and_shrines`).
 *
 * Tiled Roadside Earth-Keeper Wayshrine (路边土地龛):
 * - Mossy stepped cobblestone and bluestone plinth base strictly grounded at y = 0
 *   (`timber_oak`), supporting a compact carved-stone alcove with pitched corrugated
 *   clay-tile gable roof and upturned glazed ridge finials (`clay_terracotta` + `glazed_ceramic`).
 * - Inside the hollowed alcove sits a folk-clay Earth-Keeper deity idol in weathered
 *   robes holding a bronze ingot (`stone_ashlar` + `glazed_ceramic` + `metallic_forged`),
 *   illuminated by twin red tallow candles in brass candlesticks (`metallic_forged` +
 *   `glazed_ceramic` + `emissive_glow`) and a small bronze incense bowl.
 * - On the protruding front stone offering sill rest fresh traveler offerings: three
 *   glossy crimson orchard apples (`glazed_ceramic`) and two stacked golden baked
 *   wheat-cakes (`stone_ashlar`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c10_run_roadside_earth_shrine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 64;
const GRID_D = 42;
const CX = 24;
const CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '路边土地龛',
  nameEn: 'Tiled Roadside Earth-Keeper Wayshrine',
  category: 'relic',
  subCategory: 'roadside_wayshrine',
  voxelSizeMeters: VOXEL_SIZE,
  shrineSillHeightMeters: 0.45,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'shrine_front_offer',
      kind: 'pray_shrine',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.88 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shrine_offering_ledge',
      kind: 'surface',
      socket: 'shrine_front_offer',
      at: Object.freeze([0, 0.45, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['offering', 'fruit', 'food', 'incense', 'small_prop']),
      clearanceM: Object.freeze([0.46, 0.28, 0.24]),
    }),
    Object.freeze({
      id: 'shrine_red_candles',
      kind: 'light',
      socket: 'shrine_front_offer',
      at: Object.freeze([0, 0.65, 0.10]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, candle flames, and metallic detail.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 'stone_ashlar';
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 'stone_ashlar';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'emissive_glow') score += 16;
              else if (matKey === 'metallic_forged') score += 6;
              else if (matKey === 'glazed_ceramic') score += 4;
              if (oy === 1) score += 1;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Sculpts the mossy stepped cobblestone and carved bluestone plinth base
 * strictly grounded flush at gy = 0..17, with an extended front offering sill.
 */
function buildMossyStonePlinth(g, pal) {
  // 1. Broad lower cobblestone footing (gy = 0..4), strictly grounded at gy = 0
  for (let y = 0; y <= 4; y += 1) {
    const shrink = y >= 3 ? 1 : 0;
    const x0 = 5 + shrink;
    const x1 = 43 - shrink;
    const z0 = 5 + shrink;
    const z1 = 36 - shrink;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (y >= 2 && (x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        const h = hash3D(x, y, z, 11);
        const onOuter = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
        const isMoss = y >= 2 && onOuter && h > 0.64;
        const col = isMoss
          ? (h > 0.82 ? pal.mossBright(x, y, z) : pal.mossMid(x, y, z))
          : (y <= 1 ? pal.stoneDamp(x, y, z) : (h > 0.5 ? pal.stoneMid(x, y, z) : pal.stoneDark(x, y, z)));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 2. Central carved bluestone pedestal shaft (gy = 5..14)
  for (let y = 5; y <= 14; y += 1) {
    for (let z = 8; z <= 32; z += 1) {
      for (let x = 9; x <= 39; x += 1) {
        const isFrontBack = z === 8 || z === 32;
        const isSide = x === 9 || x === 39;
        // Recessed stone panel inset on front and sides
        const frontRecess = z === 32 && y >= 7 && y <= 12 && x >= 14 && x <= 34;
        const sideRecess = isSide && y >= 7 && y <= 12 && z >= 13 && z <= 27;
        if (frontRecess || sideRecess) continue;

        const h = hash3D(x, y, z, 23);
        const isMossCreep = (isFrontBack || isSide) && y <= 9 && h > 0.70;
        const col = isMossCreep
          ? pal.mossDark(x, y, z)
          : (isFrontBack || isSide ? pal.stoneMid(x, y, z) : pal.stoneDark(x, y, z));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 3. Overhanging chamfered stone altar sill & offering deck (gy = 15..17)
  for (let y = 15; y <= 17; y += 1) {
    const x0 = y === 15 ? 8 : 7;
    const x1 = y === 15 ? 40 : 41;
    const z0 = y === 15 ? 7 : 6;
    const z1 = y === 15 ? 34 : 35;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (y === 17 && (x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        const onEdge = x === x0 || x === x1 || z === z0 || z === z1;
        const h = hash3D(x, y, z, 31);
        const isEdgeMoss = onEdge && y === 17 && h > 0.72;
        const col = isEdgeMoss ? pal.mossMid(x, y, z)
          : (y === 17 ? pal.stoneLight(x, y, z) : pal.stoneMid(x, y, z));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 4. Lush moss cushions tucked into plinth base corners (gy = 0..5)
  const mossClumps = [
    { cx: 7, cz: 34, rx: 3.2, rz: 2.8, topY: 4 },
    { cx: 41, cz: 34, rx: 3.4, rz: 2.8, topY: 4 },
    { cx: 8, cz: 8, rx: 3.0, rz: 3.0, topY: 4 },
    { cx: 40, cz: 9, rx: 3.2, rz: 2.8, topY: 3 },
  ];
  for (let i = 0; i < mossClumps.length; i += 1) {
    const mc = mossClumps[i];
    for (let y = 0; y <= mc.topY; y += 1) {
      const shrink = 1 - y * 0.18;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx / (mc.rx * shrink), dz / (mc.rz * shrink)) > 1.0) continue;
          const x = mc.cx + dx;
          const z = mc.cz + dz;
          if (x < 2 || x >= GRID_W - 2 || z < 2 || z >= GRID_D - 2) continue;
          const h = hash3D(x, y, z, 53 + i);
          const col = h > 0.6 ? pal.mossBright(x, y, z) : (h > 0.25 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z));
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }
}

/**
 * Sculpts the compact carved-stone wayshrine alcove (gy = 18..41) with
 * framed pilasters, arched doorway opening, hollowed interior niche, and
 * weathered wooden-bronze lintel plaque.
 */
function buildStoneAlcove(g, pal) {
  for (let y = 18; y <= 41; y += 1) {
    for (let z = 8; z <= 27; z += 1) {
      for (let x = 11; x <= 37; x += 1) {
        const isInterior = x >= 15 && x <= 33 && z >= 12 && z <= 26 && y <= 37;
        // Arched front doorway opening (x = 16..32, z = 25..27, y = 18..35)
        const dxCenter = Math.abs(x - CX);
        const archTop = y <= 31 ? 8 : Math.round(Math.sqrt(Math.max(0, 64 - (y - 31) * (y - 31) * 2.1)));
        const isDoorway = z >= 24 && dxCenter <= archTop && y >= 18 && y <= 36;

        if (isInterior || isDoorway) {
          g.clear(x, y, z);
          continue;
        }

        // Front framed pilasters flanking the doorway
        const isPilaster = z === 27 && ((x >= 12 && x <= 15) || (x >= 33 && x <= 36));
        const isBackWall = z <= 11;
        const h = hash3D(x, y, z, 67);
        const isMoss = y <= 23 && (x === 11 || x === 37 || z === 8) && h > 0.74;
        const col = isMoss ? pal.mossMid(x, y, z)
          : (isPilaster ? pal.stoneLight(x, y, z)
            : (isBackWall ? pal.stoneDark(x, y, z) : pal.stoneMid(x, y, z)));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // Carved horizontal shrine name plaque above the doorway (gy = 37..39, z = 28)
  for (let y = 37; y <= 39; y += 1) {
    for (let x = 18; x <= 30; x += 1) {
      const isBorder = y === 37 || y === 39 || x === 18 || x === 30;
      if (isBorder) {
        g.set(x, y, 28, pal.bronzeMid(x, y, 28), 'metallic_forged');
      } else {
        const isGlyph = x === 21 || x === 23 || x === 25 || x === 27;
        g.set(x, y, 28, isGlyph ? pal.bronzeBright(x, y, 28) : pal.woodPlaque(x, y, 28),
          isGlyph ? 'metallic_forged' : 'stone_ashlar');
      }
    }
  }
}

/**
 * Sculpts the overhanging pitched folk clay-tile gable roof (gy = 39..61)
 * with corrugated tile ribs, weathered moss flecks, and upturned ceramic
 * ridge finials.
 */
function buildTiledGableRoof(g, pal) {
  const ridgeZ = 18;
  const maxSpanZ = 15; // eaves span z = 3..33

  for (let z = 3; z <= 33; z += 1) {
    const distRidge = Math.abs(z - ridgeZ);
    // Gentle concave folk-roof curve (slightly upturned eaves)
    const t = distRidge / maxSpanZ;
    const roofBaseY = Math.round(56 - t * 14.5 + (t * t) * 1.8);

    for (let x = 4; x <= 44; x += 1) {
      const isGableEnd = x <= 6 || x >= 42;
      const isTileRib = (x % 3) === 0;
      const roofTopY = roofBaseY + (isTileRib ? 2 : 1) + (isGableEnd ? 1 : 0);

      for (let y = roofBaseY - 1; y <= roofTopY; y += 1) {
        if (y < 39 || y >= GRID_H - 1) continue;
        // Solid wooden eave rafter underside
        if (y === roofBaseY - 1) {
          if (x >= 7 && x <= 41 && z >= 6 && z <= 30) {
            g.set(x, y, z, pal.woodPlaque(x, y, z), 'timber_oak');
          }
          continue;
        }
        const h = hash3D(x, y, z, 97);
        const isRoofMoss = y === roofTopY && distRidge >= 6 && h > 0.84;
        const col = isRoofMoss ? pal.mossDark(x, y, z)
          : (isTileRib ? pal.tileLight(x, y, z) : (y === roofTopY ? pal.tileMid(x, y, z) : pal.tileDark(x, y, z)));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // Triangular stone gable pediment walls tucked under the roof slopes (x = 11..12, 36..37)
  for (const gx of [11, 12, 36, 37]) {
    for (let z = 8; z <= 27; z += 1) {
      const t = Math.abs(z - ridgeZ) / maxSpanZ;
      const peakY = Math.round(55 - t * 14.5);
      for (let y = 41; y <= peakY; y += 1) {
        g.set(gx, y, z, pal.stoneMid(gx, y, z), 'stone_ashlar');
      }
    }
  }

  // Glazed ceramic main ridge beam (`正脊`, gy = 56..59) with upturned end finials
  for (let x = 4; x <= 44; x += 1) {
    const isEndCap = x <= 6 || x >= 42;
    const isTip = x === 4 || x === 44;
    const topY = isTip ? 61 : (isEndCap ? 60 : 58);
    for (let y = 56; y <= topY; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (y >= 59 && dz !== 0) continue;
        const z = ridgeZ + dz;
        const col = y >= 59 ? pal.ridgeGlazeBright(x, y, z) : pal.ridgeGlazeDark(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the ancient folk-clay Earth-Keeper deity idol seated inside the
 * alcove on a lotus-clay dais, wearing weathered robes and holding a bronze ingot.
 */
function buildClayEarthIdol(g, pal) {
  const ix = CX;
  const iz = 16;

  // 1. Stepped clay dais inside the alcove (gy = 18..20)
  for (let y = 18; y <= 20; y += 1) {
    const r = y === 18 ? 4.8 : (y === 19 ? 4.2 : 3.6);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(ix + dx, y, iz + dz, y === 20 ? pal.clayLight(ix + dx, y, iz + dz) : pal.clayDark(ix + dx, y, iz + dz), 'clay_terracotta');
      }
    }
  }

  // 2. Seated folk-clay deity torso & draped robes (gy = 21..27)
  for (let y = 21; y <= 27; y += 1) {
    const t = (y - 21) / 6;
    const rx = 3.8 - t * 1.1;
    const rz = 3.1 - t * 0.8;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const x = ix + dx;
        const z = iz + dz;
        const isTrim = (Math.abs(dx) <= 1 && z >= iz + 1) || y === 21;
        if (isTrim) {
          g.set(x, y, z, pal.robeGlaze(x, y, z), 'glazed_ceramic');
        } else {
          g.set(x, y, z, y >= 25 ? pal.clayLight(x, y, z) : pal.clayMid(x, y, z), 'clay_terracotta');
        }
      }
    }
  }

  // 3. Folded hands holding a gleaming bronze fortune ingot (`元宝`, gy = 24..25)
  for (let dx = -2; dx <= 2; dx += 1) {
    g.set(ix + dx, 24, iz + 3, pal.bronzeMid(ix + dx, 24, iz + 3), 'metallic_forged');
    if (Math.abs(dx) <= 1) {
      g.set(ix + dx, 25, iz + 3, pal.bronzeBright(ix + dx, 25, iz + 3), 'metallic_forged');
    }
  }

  // 4. Kindly weathered clay head & long white sculpted beard (gy = 28..31)
  for (let y = 28; y <= 31; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > 2.2) continue;
        const x = ix + dx;
        const z = iz + dz;
        g.set(x, y, z, pal.clayFace(x, y, z), 'clay_terracotta');
      }
    }
  }
  // Long white beard cascading down the chest (gy = 25..28, z = iz + 2)
  for (let y = 25; y <= 28; y += 1) {
    const bw = y >= 27 ? 1 : 0;
    for (let dx = -bw; dx <= bw; dx += 1) {
      g.set(ix + dx, y, iz + 2, pal.beardWhite(ix + dx, y, iz + 2), 'foliage_moss');
    }
  }

  // 5. Classic winged folk official cap (`员外帽`, gy = 32..34)
  for (let y = 32; y <= 34; y += 1) {
    const r = y === 34 ? 1.8 : 2.3;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(ix + dx, y, iz + dz, pal.capDark(ix + dx, y, iz + dz), 'clay_terracotta');
      }
    }
  }
  // Cap side wings at gy = 32
  for (const side of [-1, 1]) {
    g.set(ix + side * 3, 32, iz, pal.capDark(ix + side * 3, 32, iz), 'clay_terracotta');
    g.set(ix + side * 4, 32, iz, pal.capDark(ix + side * 4, 32, iz), 'clay_terracotta');
  }
}

/**
 * Sculpts the pair of brass candlesticks with glowing red tallow candles
 * flanking the alcove threshold, plus a small central bronze incense bowl.
 */
function buildCandlesAndIncenseBowl(g, pal) {
  const candlePositions = [
    [17, 23],
    [31, 23],
  ];

  for (const [cx, cz] of candlePositions) {
    // Brass candlestick foot & drip pan (gy = 18..20)
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        g.set(cx + dx, 18, cz + dz, pal.bronzeDark(cx + dx, 18, cz + dz), 'metallic_forged');
        g.set(cx + dx, 20, cz + dz, pal.bronzeBright(cx + dx, 20, cz + dz), 'metallic_forged');
      }
    }
    g.set(cx, 19, cz, pal.bronzeMid(cx, 19, cz), 'metallic_forged');

    // Red tallow wax candle shaft (gy = 21..25, `glazed_ceramic`)
    for (let y = 21; y <= 25; y += 1) {
      g.set(cx, y, cz, y >= 24 ? pal.candleBright(cx, y, cz) : pal.candleDeep(cx, y, cz), 'glazed_ceramic');
    }
    // Warm flickering red-amber candle flame core (gy = 26..27, `emissive_glow`)
    g.set(cx, 26, cz, pal.flameCore(cx, 26, cz), 'emissive_glow');
    g.set(cx, 27, cz, pal.flameTip(cx, 27, cz), 'emissive_glow');
  }

  // Central small bronze incense bowl (cx = 24, cz = 24, gy = 18..20)
  for (let y = 18; y <= 20; y += 1) {
    const r = y === 18 ? 1.8 : 2.3;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y === 20 && d <= 1.2) {
          g.set(CX + dx, y, 24 + dz, pal.ashGrey(CX + dx, y, 24 + dz), 'ash_ember');
        } else {
          g.set(CX + dx, y, 24 + dz, y === 20 ? pal.bronzeBright(CX + dx, y, 24 + dz) : pal.bronzeDark(CX + dx, y, 24 + dz), 'metallic_forged');
        }
      }
    }
  }
  // Three slender incense sticks with tiny warm glowing tips
  for (const ox of [-1, 0, 1]) {
    g.set(CX + ox, 21, 24, pal.woodPlaque(CX + ox, 21, 24), 'timber_oak');
    g.set(CX + ox, 22, 24, pal.woodPlaque(CX + ox, 22, 24), 'timber_oak');
    g.set(CX + ox, 23, 24, pal.flameCore(CX + ox, 23, 24), 'emissive_glow');
  }
}

/**
 * Sculpts fresh traveler offerings on the protruding front stone sill:
 * three glossy crimson apples and a pair of stacked golden baked wheat-cakes.
 */
function buildTravelerOfferings(g, pal) {
  // 1. Three glossy crimson orchard apples on the left side of the sill (gy = 18..21)
  const apples = [
    [16, 18, 31],
    [20, 18, 31],
    [18, 19, 29],
  ];
  for (const [ax, ay, az] of apples) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 2 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const x = ax + dx;
          const y = ay + dy;
          const z = az + dz;
          const col = dy === 2 ? pal.appleBright(x, y, z) : pal.appleDeep(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
    // Tiny brown stem & fresh green leaf on top
    g.set(ax, ay + 3, az, pal.woodPlaque(ax, ay + 3, az), 'timber_oak');
    g.set(ax + 1, ay + 3, az, pal.mossBright(ax + 1, ay + 3, az), 'foliage_moss');
  }

  // 2. Pair of stacked golden baked wheat-cakes (`麦饼`) on the right side of the sill (gy = 18..20)
  const cakes = [
    { cx: 30, baseY: 18, cz: 31, r: 3.1 },
    { cx: 31, baseY: 19, cz: 30, r: 2.8 },
  ];
  for (const ck of cakes) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > ck.r) continue;
          const x = ck.cx + dx;
          const y = ck.baseY + dy;
          const z = ck.cz + dz;
          const isScored = dy === 1 && ((dx === 0) || (dz === 0));
          const isCrust = d >= ck.r - 0.85;
          const col = isCrust ? pal.cakeCrust(x, y, z)
            : (isScored ? pal.cakeToasted(x, y, z) : pal.cakeGolden(x, y, z));
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneDamp: paint('ashlar', 0x454d52),
    stoneDark: paint('ashlar', 0x596269),
    stoneMid: paint('ashlar', 0x737d85),
    stoneLight: paint('ashlar', 0x919ba3),

    mossDark: paint('plaster', 0x304f26),
    mossMid: paint('plaster', 0x4b7534),
    mossBright: paint('plaster', 0x6fa148),

    tileDark: paint('tile', 0x3b4047),
    tileMid: paint('tile', 0x525963),
    tileLight: paint('tile', 0x6e7682),
    ridgeGlazeDark: paint('glaze', 0x3f4c59),
    ridgeGlazeBright: paint('glaze', 0x617385),

    woodPlaque: paint('timber', 0x4f311d),

    clayDark: paint('ashlar', 0x6e4f3a),
    clayMid: paint('ashlar', 0x966e52),
    clayLight: paint('ashlar', 0xb58b6b),
    clayFace: paint('plaster', 0xc9a383),
    beardWhite: paint('plaster', 0xe6e1d8),
    capDark: paint('plaster', 0x2a2b30),
    robeGlaze: paint('glaze', 0x3b5873),

    bronzeDark: paint('metal', 0x5e4626),
    bronzeMid: paint('metal', 0x947039),
    bronzeBright: paint('metal', 0xc79b52),

    candleDeep: paint('glaze', 0x9e191e),
    candleBright: paint('glaze', 0xd62b2b),
    flameCore: paint('glaze', 0xff6f1f),
    flameTip: paint('glaze', 0xffc847),
    ashGrey: paint('plaster', 0xbab5ad),

    appleDeep: paint('glaze', 0xa61c21),
    appleBright: paint('glaze', 0xe03431),

    cakeCrust: paint('plaster', 0x9e632b),
    cakeToasted: paint('plaster', 0xbd7d3a),
    cakeGolden: paint('plaster', 0xdca55b),
  };

  // 1. Mossy stepped cobblestone and bluestone plinth base (gy = 0..17)
  buildMossyStonePlinth(g, pal);

  // 2. Compact carved stone wayshrine alcove & lintel plaque (gy = 18..41)
  buildStoneAlcove(g, pal);

  // 3. Overhanging pitched clay-tile gable roof & glazed ridge finials (gy = 39..61)
  buildTiledGableRoof(g, pal);

  // 4. Folk-clay Earth-Keeper deity idol inside the alcove (gy = 18..34)
  buildClayEarthIdol(g, pal);

  // 5. Twin brass candlesticks with glowing red candles & bronze incense bowl
  buildCandlesAndIncenseBowl(g, pal);

  // 6. Fresh traveler offerings: glossy red apples & stacked wheat-cakes
  buildTravelerOfferings(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & flames
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.525, y: 0, z: -0.425 }),
  max: Object.freeze({ x: 0.525, y: 1.55, z: 0.425 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '路边土地龛',
  nameEn: 'Tiled Roadside Earth-Keeper Wayshrine',
  lore: '青苔石座托起披瓦小巧石龛，龛内微亮红烛映着古朴泥塑，龛前摆着旅人新献的红苹果与麦饼。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'shrine',
    'wayshrine',
    'earth_keeper',
    'tiled_roof',
    'candle',
    'offering',
    'ruins',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
