/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_sizzling_ironplate_venison.js
 * Session 5 Phase 4 (Wave P4F29 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_sizzling_ironplate_venison` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sizzling Ironplate Venison (铁板滋滋鹿肉排):
 * - Carved dark-oak oval under-tray strictly grounded at y = 0 (`glazed_ceramic`
 *   with warm varnished timber grain), cradling an oval black cast-iron sizzling
 *   steak plate with twin side ear-lugs and sear-ribbed floor (`metallic_forged`).
 * - Loaded with three thick seared ruby-crusted venison medallions drizzled in
 *   glossy dark berry-peppercorn jus, caramelized golden-amber onion strips,
 *   roasted forest mushrooms, and a fresh pine-green rosemary sprig (`glazed_ceramic`),
 *   crowned by curling wisps of hot sizzle steam (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_sizzling_ironplate_venison';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 28;
const GRID_D = 42;
const CX = 31;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁板滋滋鹿肉排',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 1, style: 'cast_iron_sizzle_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'banquet',
      'venison',
      'ironplate',
      'sizzle',
      'mushrooms',
      'berry_jus',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.16, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.16, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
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
        let chosenMatKey = 1;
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
              const matKey = src.materialKeys[matId] || 1;
              const score = dy === 0 ? (2 - oy) : (oy + 1);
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
 * Stamps the carved dark-oak oval under-tray strictly grounded at gy = 0..3
 * (`glazed_ceramic` satin-oiled wood) and the nested black cast-iron sizzling
 * steak plate with twin side ear-lugs (`metallic_forged`, gy = 2..6).
 */
function buildOakTrayAndCastIronPlate(g, pal) {
  // 1. Carved dark-oak oval under-tray (gy = 0..3)
  for (let y = 0; y <= 3; y += 1) {
    const rx = y === 0 ? 27.2 : (y === 3 ? 28.0 : 28.6);
    const rz = y === 0 ? 17.0 : (y === 3 ? 17.8 : 18.4);

    for (let z = 1; z <= GRID_D - 2; z += 1) {
      const dz = z - CZ;
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const dx = x - CX;
        const ell = Math.hypot(dx / rx, dz / rz);

        // Carved wooden side grip ears extending on left & right ends
        const isEndGrip = Math.abs(dx) >= 24.5 && Math.abs(dx) <= 29.4 && Math.abs(dz) <= 6.2 && y <= 2;
        if (ell > 1.0 && !isEndGrip) continue;

        // Recessed oval cradle pocket at gy = 2..3 for the cast-iron plate
        const pocketEll = Math.hypot(dx / 23.0, dz / 13.8);
        if (y >= 2 && pocketEll < 1.0) continue;

        // Subtle thumb groove indentation on the wooden side grips at gy = 2
        if (y === 2 && isEndGrip && Math.abs(dx) >= 26.8 && Math.abs(dz) <= 3.2) continue;

        const isOuterBevel = ell >= 0.91 || y === 0;
        const grainWave = Math.floor(z + Math.sin(x * 0.14) * 1.4);
        let col = pal.oakMid(x, y, z);
        if (isOuterBevel) col = pal.oakDark(x, y, z);
        else if (grainWave % 4 === 0) col = pal.oakGrain(x, y, z);
        else if (hash3D(x, y, z, 17) > 0.74) col = pal.oakWarm(x, y, z);

        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Oval black cast-iron sizzling steak plate (`metallic_forged`, gy = 2..6)
  for (let z = 5; z <= GRID_D - 6; z += 1) {
    const dz = z - CZ;
    for (let x = 4; x <= GRID_W - 5; x += 1) {
      const dx = x - CX;
      const baseEll = Math.hypot(dx / 22.3, dz / 13.2);

      // Solid cast-iron base floor at gy = 2..3 with subtle sear-rib ridges
      if (baseEll <= 1.0) {
        g.set(x, 2, z, pal.ironDeep(x, 2, z), 'metallic_forged');
        const isRib = (x + Math.floor(z * 0.5)) % 4 === 0 && baseEll < 0.86;
        const floorCol = isRib ? pal.ironSheen(x, 3, z) : pal.ironMid(x, 3, z);
        g.set(x, 3, z, floorCol, 'metallic_forged');
      }

      // Flared raised cast-iron rim wall (gy = 4..6)
      for (let y = 4; y <= 6; y += 1) {
        const flare = (y - 4) * 0.45;
        const outEll = Math.hypot(dx / (22.8 + flare), dz / (13.6 + flare * 0.8));
        const inEll = Math.hypot(dx / (21.1 + flare * 0.6), dz / (12.0 + flare * 0.5));
        if (outEll <= 1.0 && inEll >= 1.0) {
          // Subtle glowing cherry-red heated ironplate rim seam at gy = 4..5 for sizzling heat source
          const isHeatSeam = y === 4 && outEll > 0.94 && ((x * 5 + z * 7) & 3) !== 0;
          const isSizzlePip = y === 5 && inEll <= 1.06 && ((x * 11 + z * 13) & 7) === 0;
          if (isHeatSeam) {
            g.set(x, y, z, ((x + z) & 1) === 0 ? 0xff5a18 : 0xd43012, 'emissive_glow');
          } else if (isSizzlePip) {
            g.set(x, y, z, 0xff8c28, 'emissive_glow');
          } else {
            const rimCol = y === 6 ? pal.ironSheen(x, y, z) : pal.ironDeep(x, y, z);
            g.set(x, y, z, rimCol, 'metallic_forged');
          }
        }
      }

      // Twin cast-iron ear-lug lifting handles on left & right ends (gy = 5..6)
      const absDx = Math.abs(dx);
      const absDz = Math.abs(dz);
      if (absDx >= 22.0 && absDx <= 26.2 && absDz <= 4.0) {
        const isSlot = absDx >= 23.4 && absDx <= 24.8 && absDz <= 1.8;
        if (!isSlot) {
          g.set(x, 5, z, pal.ironDeep(x, 5, z), 'metallic_forged');
          g.set(x, 6, z, pal.ironSheen(x, 6, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Stamps the glossy dark berry-peppercorn jus pool (`gy = 4`) and bed of
 * golden-amber caramelized onion strips across the sizzling plate floor.
 */
function buildJusPoolAndCaramelizedOnions(g, pal) {
  // 1. Glossy dark berry-peppercorn jus pool covering the inner sizzle surface
  for (let z = 10; z <= GRID_D - 11; z += 1) {
    const dz = z - CZ;
    for (let x = 11; x <= GRID_W - 12; x += 1) {
      const dx = x - CX;
      const wobble = Math.sin(x * 0.25) * 0.04 + Math.cos(z * 0.31) * 0.04;
      const ell = Math.hypot(dx / 19.8, dz / 10.9) + wobble;
      if (ell > 0.96) continue;

      const n = hash3D(x, 4, z, 43);
      let col = pal.jusDeep(x, 4, z);
      if (n > 0.91) col = pal.peppercorn(x, 4, z);
      else if (n > 0.74) col = pal.jusRuby(x, 4, z);
      else if (ell > 0.82 && n > 0.45) col = pal.jusRim(x, 4, z);
      g.set(x, 4, z, col, 'glazed_ceramic');
    }
  }

  // 2. Sweeping ribbons of caramelized onion strips nestled under & around the steaks
  const onionPaths = [
    [[14, 5, 16], [19, 5, 14], [25, 5, 15], [30, 5, 14]],
    [[16, 5, 25], [22, 5, 27], [29, 5, 26], [35, 5, 27]],
    [[34, 5, 15], [40, 5, 14], [45, 5, 16], [47, 5, 20]],
    [[24, 5, 17], [31, 6, 16], [38, 5, 17]],
    [[19, 5, 23], [26, 6, 25], [33, 5, 24], [41, 5, 26]],
    [[13, 5, 21], [17, 5, 24], [21, 5, 26]],
    [[42, 5, 25], [46, 5, 23], [48, 5, 19]],
  ];

  for (let p = 0; p < onionPaths.length; p += 1) {
    const pts = onionPaths[p];
    const colFn = p % 2 === 0 ? pal.onionAmber : pal.onionCaramel;
    strand(
      g,
      pts,
      (x, y, z) => (hash3D(x, y, z, 61 + p) > 0.65 ? pal.onionHighlight(x, y, z) : colFn(x, y, z)),
      0,
      'glazed_ceramic',
    );
  }
}

/**
 * Stamps one thick seared ruby-crusted venison medallion with glossy dark
 * berry-peppercorn jus drizzle ribbons across the top.
 */
function stampVenisonMedallion(g, cfg, pal) {
  const { cx, cz, yBase, rx, rz, height, yaw, seed } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  for (let dy = 0; dy <= height; dy += 1) {
    const gy = yBase + dy;
    if (gy < 4 || gy >= GRID_H - 1) continue;
    const taper = dy === 0 ? 0.92 : (dy === height ? 0.84 : (dy === height - 1 ? 0.95 : 1.0));

    for (let v = -Math.ceil(rz) - 1; v <= Math.ceil(rz) + 1; v += 1) {
      for (let u = -Math.ceil(rx) - 1; u <= Math.ceil(rx) + 1; u += 1) {
        const ell = Math.hypot(u / (rx * taper), v / (rz * taper));
        if (ell > 1.0) continue;

        const gx = Math.round(cx + u * cosY - v * sinY);
        const gz = Math.round(cz + u * sinY + v * cosY);
        if (gx < 6 || gx >= GRID_W - 6 || gz < 6 || gz >= GRID_D - 6) continue;

        const n = hash3D(gx * 3, gy * 5, gz * 7, seed);
        // Diagonal glossy berry-peppercorn jus drizzle across the crown
        const drizzleWave = Math.sin((u * 0.65 - v * 0.85) + seed * 0.4);
        const isJusDrizzle = dy >= height - 1 && drizzleWave > 0.56;
        // Charred sear cross-marks on the top crust
        const isSearStripe = dy === height && Math.sin((u + v * 0.6) * 1.4) > 0.72;

        let col;
        if (isJusDrizzle) {
          col = n > 0.82 ? pal.peppercorn(gx, gy, gz)
            : (n > 0.42 ? pal.jusRuby(gx, gy, gz) : pal.jusDeep(gx, gy, gz));
        } else if (isSearStripe) {
          col = pal.venisonChar(gx, gy, gz);
        } else if (dy === height) {
          // Ruby-crusted top face with peppered sear richness
          col = n > 0.65 ? pal.venisonRubyCrust(gx, gy, gz) : pal.venisonSear(gx, gy, gz);
        } else if (ell >= 0.82 && dy >= 1 && dy <= height - 1) {
          // Juicy seared ruby-red interior edge band peeking on the medallion sides
          col = n > 0.55 ? pal.venisonRuby(gx, gy, gz) : pal.venisonSear(gx, gy, gz);
        } else {
          col = n > 0.5 ? pal.venisonSear(gx, gy, gz) : pal.venisonChar(gx, gy, gz);
        }

        g.set(gx, gy, gz, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps chunky roasted forest mushrooms with blistered umber-bronze caps and
 * plump golden-cream stems tucked around the venison medallions.
 */
function buildRoastedForestMushrooms(g, pal) {
  const mushrooms = [
    { cx: 16.5, cz: 15.0, rCap: 2.6, yBase: 4, tiltX: -0.35, tiltZ: -0.2 },
    { cx: 14.5, cz: 22.5, rCap: 2.4, yBase: 4, tiltX: -0.25, tiltZ: 0.3 },
    { cx: 23.0, cz: 26.8, rCap: 2.5, yBase: 4, tiltX: 0.15, tiltZ: 0.35 },
    { cx: 36.5, cz: 14.8, rCap: 2.6, yBase: 4, tiltX: 0.25, tiltZ: -0.28 },
    { cx: 45.5, cz: 17.5, rCap: 2.5, yBase: 4, tiltX: 0.32, tiltZ: -0.15 },
    { cx: 44.0, cz: 24.8, rCap: 2.3, yBase: 4, tiltX: 0.28, tiltZ: 0.28 },
  ];

  for (let i = 0; i < mushrooms.length; i += 1) {
    const m = mushrooms[i];
    // Plump mushroom stem (gy = yBase..yBase+2)
    for (let dy = 0; dy <= 2; dy += 1) {
      const sx = m.cx - m.tiltX * (2 - dy) * 1.4;
      const sz = m.cz - m.tiltZ * (2 - dy) * 1.4;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > 1.25) continue;
          const gx = Math.round(sx + dx);
          const gz = Math.round(sz + dz);
          const gy = m.yBase + dy;
          const col = dy === 0 ? pal.shroomGill(gx, gy, gz) : pal.shroomStem(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }

    // Domed roasted mushroom cap (gy = yBase+2..yBase+4)
    for (let dy = 2; dy <= 4; dy += 1) {
      const capR = dy === 4 ? m.rCap * 0.62 : (dy === 3 ? m.rCap * 0.95 : m.rCap * 0.85);
      const capCx = m.cx + m.tiltX * (dy - 2) * 0.6;
      const capCz = m.cz + m.tiltZ * (dy - 2) * 0.6;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist > capR) continue;
          const gx = Math.round(capCx + dx);
          const gz = Math.round(capCz + dz);
          const gy = m.yBase + dy;
          if (gx < 7 || gx >= GRID_W - 7 || gz < 7 || gz >= GRID_D - 7) continue;

          const n = hash3D(gx, gy, gz, 97 + i);
          let col;
          if (dy === 2) col = pal.shroomGill(gx, gy, gz);
          else if (dy === 4 && n > 0.52) col = pal.shroomHighlight(gx, gy, gz);
          else col = n > 0.45 ? pal.shroomCapMid(gx, gy, gz) : pal.shroomCapDark(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps a fresh pine-green rosemary sprig arching across the seared medallions.
 */
function buildRosemarySprig(g, pal) {
  const stemPts = [
    [25, 10, 17],
    [28, 11, 18],
    [32, 11, 19],
    [36, 11, 20],
    [40, 10, 21],
  ];
  strand(g, stemPts, (x, y, z) => pal.rosemaryStem(x, y, z), 0, 'glazed_ceramic');

  // Alternating pine-green rosemary needles fanning along the stem
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const bx = 26 + t * 14;
    const by = 10.6 + Math.sin(t * Math.PI) * 0.8;
    const bz = 17.3 + t * 3.5;
    const side = i % 2 === 0 ? 1 : -1;

    const tipX = bx + 1.4;
    const tipY = by + 1.1;
    const tipZ = bz + side * 2.2;
    strand(
      g,
      [
        [Math.round(bx), Math.round(by), Math.round(bz)],
        [Math.round(tipX), Math.round(tipY), Math.round(tipZ)],
      ],
      (x, y, z) => (hash3D(x, y, z, 131 + i) > 0.55
        ? pal.rosemaryBright(x, y, z)
        : pal.rosemaryDeep(x, y, z)),
      0,
      'glazed_ceramic',
    );
  }
}

/**
 * Stamps curling wisps of hot translucent sizzle steam rising above the venison
 * and cast-iron plate (`translucent_crystal`, gy = 12..25).
 */
function buildSizzleSteam(g, pal) {
  const plumes = [
    { x0: 21, z0: 19, y0: 12, y1: 23, ampX: 1.8, ampZ: 1.3, phase: 0.2 },
    { x0: 31, z0: 20, y0: 13, y1: 25, ampX: 2.1, ampZ: 1.5, phase: 1.7 },
    { x0: 40, z0: 22, y0: 12, y1: 22, ampX: 1.6, ampZ: 1.4, phase: 3.1 },
    { x0: 27, z0: 25, y0: 11, y1: 20, ampX: 1.4, ampZ: 1.1, phase: 4.5 },
  ];

  for (let p = 0; p < plumes.length; p += 1) {
    const pl = plumes[p];
    const pts = [];
    for (let y = pl.y0; y <= pl.y1; y += 2) {
      const t = (y - pl.y0) / Math.max(1, pl.y1 - pl.y0);
      const angle = t * Math.PI * 1.9 + pl.phase;
      const sx = Math.round(pl.x0 + Math.sin(angle) * pl.ampX * (0.4 + t * 0.8));
      const sz = Math.round(pl.z0 + Math.cos(angle * 0.85) * pl.ampZ * (0.4 + t * 0.8));
      pts.push([sx, y, sz]);
    }
    strand(
      g,
      pts,
      (x, y, z) => (y > 19 ? pal.steamLight(x, y, z) : pal.steamMid(x, y, z)),
      0,
      'translucent_crystal',
    );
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
    oakDark: paint('timber', 0x3b2314),
    oakMid: paint('timber', 0x56351f),
    oakGrain: paint('timber', 0x2d190d),
    oakWarm: paint('timber', 0x6f472a),

    ironDeep: paint('metal', 0x1b1d21),
    ironMid: paint('metal', 0x282b31),
    ironSheen: paint('metal', 0x454a54),

    jusDeep: paint('glaze', 0x2b0d14),
    jusRuby: paint('glaze', 0x5c1424),
    jusRim: paint('glaze', 0x7d2331),
    peppercorn: paint('glaze', 0x1e1918),

    onionAmber: paint('glaze', 0xc97b2c),
    onionCaramel: paint('glaze', 0x8f4917),
    onionHighlight: paint('glaze', 0xe5a44d),

    venisonChar: paint('glaze', 0x361812),
    venisonSear: paint('glaze', 0x5e251b),
    venisonRubyCrust: paint('glaze', 0x7c2026),
    venisonRuby: paint('glaze', 0xa62432),

    shroomCapDark: paint('glaze', 0x4d3423),
    shroomCapMid: paint('glaze', 0x785338),
    shroomHighlight: paint('glaze', 0xa67c56),
    shroomStem: paint('plaster', 0xd8c3a5),
    shroomGill: paint('plaster', 0x3a261a),

    rosemaryStem: paint('timber', 0x5c472e),
    rosemaryDeep: paint('glaze', 0x235927),
    rosemaryBright: paint('glaze', 0x438a3f),

    steamMid: paint('silk', 0xd9e4ee),
    steamLight: paint('silk', 0xf2f7fb),
  };

  // 1. Carved dark-oak under-tray grounded at gy = 0 & nested oval cast-iron plate
  buildOakTrayAndCastIronPlate(g, pal);

  // 2. Glossy dark berry-peppercorn jus pool & caramelized onion strip bed
  buildJusPoolAndCaramelizedOnions(g, pal);

  // 3. Three thick seared ruby-crusted venison medallions with berry-peppercorn jus drizzle
  stampVenisonMedallion(
    g,
    { cx: 21.5, cz: 19.5, yBase: 5, rx: 5.2, rz: 4.4, height: 5, yaw: 0.22, seed: 211 },
    pal,
  );
  stampVenisonMedallion(
    g,
    { cx: 30.8, cz: 20.8, yBase: 5, rx: 5.5, rz: 4.6, height: 5, yaw: 0.14, seed: 223 },
    pal,
  );
  stampVenisonMedallion(
    g,
    { cx: 39.8, cz: 22.0, yBase: 5, rx: 5.0, rz: 4.3, height: 5, yaw: 0.08, seed: 239 },
    pal,
  );

  // 4. Roasted forest mushrooms nestled around the medallions
  buildRoastedForestMushrooms(g, pal);

  // 5. Fresh pine-green rosemary sprig draped over the seared medallions
  buildRosemarySprig(g, pal);

  // 6. Curling translucent sizzle steam wisps rising from the hot ironplate
  buildSizzleSteam(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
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
  min: Object.freeze({ x: -0.177, y: 0, z: -0.111 }),
  max: Object.freeze({ x: 0.177, y: 0.156, z: 0.111 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '铁板滋滋鹿肉排',
  nameEn: 'Sizzling Ironplate Venison',
  lore: '雕花深橡木托盘稳贴桌面，内嵌带双耳的椭圆黑铁滋滋烤盘，三块外焦里嫩的宝石红煎鹿肉排淋满浓亮黑莓胡椒肉汁，佐以焦糖洋葱丝、烤林间蘑菇与鲜迷迭香枝，盘面升起袅袅半透热汽。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'banquet',
    'venison',
    'ironplate',
    'sizzle',
    'mushrooms',
    'berry_jus',
    'small_prop',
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
