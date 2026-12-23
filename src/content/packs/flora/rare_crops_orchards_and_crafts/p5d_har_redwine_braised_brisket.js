/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_redwine_braised_brisket.js
 * Session 5 Phase 5 (Wave P5F13 / Seat neon04) standalone dish_tableware module:
 * `c9_har_redwine_braised_brisket` (`pack_c9_rare_crops_orchards_and_crafts`).
 *
 * Vintage Red-Wine Braised Brisket (红烩软牛腩):
 * - Slatted walnut-oak heat-insulating wooden trivet strictly grounded at y = 0 (semantic culinary/tableware materials).
 * - Heavy-wall deep-crimson enameled cast-iron Dutch oven (`glazed_ceramic`) with seasoned
 *   cast-iron foot ring, lip rim, and twin forged loop ear handles (`metallic_forged`),
 *   paired with an open leaning enameled lid crowned by a turned copper knob (`metallic_forged`).
 * - Brimming with glossy ruby-mahogany red-wine and tomato reduction (`glazed_ceramic`),
 *   chunky braised beef brisket slabs with gelatinous tendon marbling (semantic culinary/tableware materials +
 *   `glazed_ceramic`), beveled braised carrot chunks, pearl onions, and arching thyme sprigs.
 * - Accompanied by a long-handled olive-wood serving ladle with a brass collar (`metallic_forged`)
 *   and a glistening spoonful of crimson braising gravy resting on the trivet.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c9_har_redwine_braised_brisket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 30;
const GRID_D = 42;
const TRIVET_CX = 29;
const TRIVET_CZ = 21;
const POT_CX = 21;
const POT_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红烩软牛腩',
  nameEn: 'Vintage Red-Wine Braised Brisket',
  category: 'small_prop',
  subCategory: 'cast_iron_braised_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 3, style: 'enameled_cast_iron_dutch_oven' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'culinary',
      'brisket',
      'stew',
      'red_wine',
      'cast_iron',
      'dutch_oven',
      'braised_beef',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'enamel_cast_iron_lid',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.075, 0.048, -0.036]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.048,
    description: 'Leaning deep-crimson enameled cast-iron Dutch oven lid with copper knob',
  }),
]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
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
        let chosenMatKey = 'matte_organic';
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
              const matKey = src.materialKeys[matId] || 'matte_organic';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'metallic_forged') score += 5;
              else if (matKey === 'glazed_ceramic') score += 3;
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
 * Sculpts the slatted walnut-oak wooden heat-insulating trivet strictly
 * grounded flush at gy = 0..2.
 */
function buildWoodenTrivet(g, pal) {
  const halfX = 25.2;
  const halfZ = 16.4;
  const cornerR = 4.6;

  for (let z = 3; z <= 39; z += 1) {
    for (let x = 2; x <= 56; x += 1) {
      const d = roundedRectSDF(x, z, TRIVET_CX, TRIVET_CZ, halfX, halfZ, cornerR);
      if (d > 0) continue;

      const isOuterRail = d > -2.0;
      const isEndBar = Math.abs(x - TRIVET_CX) >= halfX - 3.6;
      const slatSlot = ((z - 5) % 4) === 0;

      // Ground contact layer gy = 0 (solid base rails & slats so min.y === 0)
      const col0 = isOuterRail || isEndBar ? pal.trivetDark(x, 0, z) : pal.trivetMid(x, 0, z);
      g.set(x, 0, z, col0, 'matte_organic');

      // Core body layer gy = 1
      const col1 = isOuterRail || isEndBar ? pal.trivetDark(x, 1, z)
        : (slatSlot ? pal.trivetGroove(x, 1, z) : pal.trivetMid(x, 1, z));
      g.set(x, 1, z, col1, 'matte_organic');

      // Top beveled slatted surface gy = 2
      if (d <= -0.6) {
        if (!isOuterRail && !isEndBar && slatSlot) continue;
        const col2 = isOuterRail ? pal.trivetRim(x, 2, z)
          : (isEndBar ? pal.trivetMid(x, 2, z) : pal.trivetLight(x, 2, z));
        g.set(x, 2, z, col2, 'matte_organic');
      }
    }
  }
}

/**
 * Sculpts the heavy-wall deep-crimson enameled cast-iron Dutch oven with
 * twin forged iron ear handles and a leaning open lid with a copper knob.
 */
function buildCastIronDutchOvenAndLid(g, pal) {
  // 1. Seasoned cast-iron base foot ring & bottom plate (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 12.2) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const isFootRing = r >= 9.4;
        const col = isFootRing ? pal.ironDark(x, y, z) : pal.ironMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Heavy-wall deep-crimson enameled Dutch oven body (gy = 4..15)
  for (let y = 4; y <= 15; y += 1) {
    const t = (y - 4) / 11;
    const outerR = y === 15 ? 13.8 : 12.6 + Math.sin(t * Math.PI * 0.75) * 1.1;
    const innerR = 10.6;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        if (r <= innerR) {
          // Cream enameled interior floor at gy = 4, explicitly clear cavity above
          if (y === 4) {
            g.set(x, y, z, pal.creamEnamel(x, y, z), 'glazed_ceramic');
          } else {
            g.clear(x, y, z);
          }
          continue;
        }

        // Exposed seasoned matte-black cast-iron top lip rim at gy = 15
        if (y === 15 && r >= innerR + 0.4) {
          const isRimOuter = r >= outerR - 0.9;
          const col = isRimOuter ? pal.ironHighlight(x, y, z) : pal.ironDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }

        // Inner wall lining in warm cream enamel, outer wall in rich crimson glaze
        if (r <= innerR + 1.0) {
          g.set(x, y, z, pal.creamEnamel(x, y, z), 'glazed_ceramic');
        } else {
          const isHighlightBand = y >= 10 && y <= 13 && (dx < -4 || dz < -4);
          const col = y <= 6 ? pal.enamelDeep(x, y, z)
            : (isHighlightBand ? pal.enamelBright(x, y, z) : pal.enamelMid(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Twin forged cast-iron loop ear handles on -Z and +Z sides (gy = 11..14)
  for (const side of [-1, 1]) {
    const baseZ = POT_CZ + side * 13;
    for (let y = 11; y <= 14; y += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        for (let k = 0; k <= 4; k += 1) {
          const isGripHole = y >= 12 && y <= 13 && Math.abs(dx) <= 2 && k >= 1 && k <= 2;
          if (isGripHole) continue;
          const isCornerTrim = Math.abs(dx) === 4 && k === 4;
          if (isCornerTrim) continue;
          const x = POT_CX + dx;
          const z = baseZ + side * k;
          if (z < 2 || z >= GRID_D - 2) continue;
          const col = y === 14 || k >= 3 ? pal.ironHighlight(x, y, z) : pal.ironDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 4. Leaning open enameled cast-iron lid with turned copper knob (right-back of trivet)
  const lidCx = 42.0;
  const lidCy = 8.4;
  const lidCz = 15.0;
  const tilt = 0.65; // tilted toward pot (-X)
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  for (let u = -10; u <= 10; u += 1) {
    for (let v = -10; v <= 10; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 10.2) continue;
      // Classic concentric stepped French Dutch-oven dome
      let dome = 1.4;
      if (r <= 7.6) dome = 2.2;
      if (r <= 4.8) dome = 2.8;
      if (r <= 2.3) dome = 4.6; // turned copper knob

      for (let th = 0; th <= Math.ceil(dome); th += 1) {
        const localY = th;
        const wx = Math.round(lidCx + u * cosT + localY * sinT);
        const wy = Math.round(lidCy - u * sinT + localY * cosT);
        const wz = Math.round(lidCz + v);
        if (wx < 2 || wx >= GRID_W - 2 || wy < 2 || wy >= GRID_H - 2 || wz < 2 || wz >= GRID_D - 2) continue;

        const isKnob = r <= 2.3 && th >= 3;
        const isRim = r >= 9.0;
        const isStepRing = Math.abs(r - 7.5) < 0.7 || Math.abs(r - 4.7) < 0.7;

        if (isKnob) {
          const col = th >= 4 ? pal.copperBright(wx, wy, wz) : pal.copperMid(wx, wy, wz);
          g.set(wx, wy, wz, col, 'metallic_forged');
        } else if (isRim) {
          g.set(wx, wy, wz, pal.ironDark(wx, wy, wz), 'metallic_forged');
        } else {
          const col = isStepRing ? pal.enamelBright(wx, wy, wz)
            : (r >= 6.0 ? pal.enamelDeep(wx, wy, wz) : pal.enamelMid(wx, wy, wz));
          g.set(wx, wy, wz, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps the rich glossy red-wine & tomato reduction gravy, chunky braised
 * brisket slabs with gelatinous tendon seams, carrot chunks, pearl onions,
 * and fresh thyme sprigs.
 */
function buildRedWineBrisketStew(g, pal) {
  // 1. Thick glossy ruby-mahogany red-wine & tomato reduction gravy (gy = 10..13)
  for (let y = 10; y <= 13; y += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 10.5) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        if (y === 13) {
          const swirl = Math.sin(r * 0.9 + Math.atan2(dz, dx) * 2.5);
          const col = swirl > 0.45 ? pal.gravyBright(x, y, z)
            : (swirl < -0.35 ? pal.gravyDeep(x, y, z) : pal.gravyRuby(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else {
          g.set(x, y, z, pal.gravyDeep(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Hearty braised beef brisket chunks with caramelized bark & gelatinous tendon seams
  const brisketChunks = [
    { cx: POT_CX - 4, cz: POT_CZ - 3, rx: 3.6, rz: 2.6, topY: 16, angle: 0.25 },
    { cx: POT_CX + 3, cz: POT_CZ - 4, rx: 3.3, rz: 2.5, topY: 16, angle: -0.35 },
    { cx: POT_CX - 3, cz: POT_CZ + 4, rx: 3.5, rz: 2.4, topY: 15, angle: -0.2 },
    { cx: POT_CX + 4, cz: POT_CZ + 3, rx: 3.2, rz: 2.5, topY: 16, angle: 0.4 },
    { cx: POT_CX, cz: POT_CZ + 0, rx: 3.0, rz: 2.3, topY: 16, angle: 0.1 },
  ];

  for (let i = 0; i < brisketChunks.length; i += 1) {
    const ch = brisketChunks[i];
    const cosA = Math.cos(ch.angle);
    const sinA = Math.sin(ch.angle);
    for (let y = 12; y <= ch.topY; y += 1) {
      const shrink = y === ch.topY ? 0.78 : (y === ch.topY - 1 ? 0.94 : 1.0);
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const lx = dx * cosA - dz * sinA;
          const lz = dx * sinA + dz * cosA;
          const ell = Math.hypot(lx / (ch.rx * shrink), lz / (ch.rz * shrink));
          if (ell > 1.0) continue;
          const x = Math.round(ch.cx + dx);
          const z = Math.round(ch.cz + dz);
          if (Math.hypot(x - POT_CX, z - POT_CZ) > 10.2) continue;

          // Gelatinous tendon seam slicing across the brisket grain
          const isTendonSeam = Math.abs(lz - 0.35) < 0.55 && y >= 14;
          const isGlazedTop = y === ch.topY && hash3D(x, y, z, 31 + i) > 0.52;
          if (isTendonSeam) {
            g.set(x, y, z, pal.tendonGlaze(x, y, z), 'glazed_ceramic');
          } else if (isGlazedTop) {
            g.set(x, y, z, pal.beefGlaze(x, y, z), 'glazed_ceramic');
          } else {
            const col = ell > 0.74 ? pal.beefBark(x, y, z) : pal.beefBraised(x, y, z);
            g.set(x, y, z, col, 'matte_organic');
          }
        }
      }
    }
  }

  // 3. Chunky beveled braised carrot medallions (`胡萝卜块`)
  const carrots = [
    [POT_CX - 7, 14, POT_CZ + 1],
    [POT_CX + 7, 14, POT_CZ - 1],
    [POT_CX - 1, 14, POT_CZ - 7],
    [POT_CX + 1, 14, POT_CZ + 7],
    [POT_CX - 6, 14, POT_CZ - 5],
    [POT_CX + 6, 14, POT_CZ + 5],
  ];
  for (let c = 0; c < carrots.length; c += 1) {
    const [cx, cy, cz] = carrots[c];
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 1 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const x = cx + dx;
          const y = cy + dy;
          const z = cz + dz;
          if (Math.hypot(x - POT_CX, z - POT_CZ) > 10.1) continue;
          const col = dy === 1 ? pal.carrotBright(x, y, z) : pal.carrotDeep(x, y, z);
          g.set(x, y, z, col, dy === 1 && dx === 0 && dz === 0 ? 'glazed_ceramic' : 'matte_organic');
        }
      }
    }
  }

  // 4. Wine-kissed pearl onions (`小洋葱`) nestled in the gravy
  const onions = [
    [POT_CX + 1, 14, POT_CZ - 2],
    [POT_CX - 6, 14, POT_CZ + 5],
    [POT_CX + 6, 14, POT_CZ - 5],
    [POT_CX - 2, 14, POT_CZ + 7],
  ];
  for (const [ox, oy, oz] of onions) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > 1.15) continue;
          const x = ox + dx;
          const y = oy + dy;
          const z = oz + dz;
          const col = dy === 1 ? pal.onionCream(x, y, z) : pal.onionBlush(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 5. Fresh green thyme sprigs (`百里香枝`, semantic culinary/tableware materials) arching over the brisket
  const thymeSprigs = [
    [[POT_CX - 5, 16, POT_CZ - 1], [POT_CX - 2, 17, POT_CZ - 1], [POT_CX + 2, 17, POT_CZ - 2], [POT_CX + 5, 16, POT_CZ - 3]],
    [[POT_CX - 1, 16, POT_CZ + 4], [POT_CX + 1, 17, POT_CZ + 2], [POT_CX + 4, 17, POT_CZ + 1]],
    [[POT_CX - 4, 15, POT_CZ - 5], [POT_CX - 2, 16, POT_CZ - 4], [POT_CX + 1, 16, POT_CZ - 5]],
  ];
  for (let s = 0; s < thymeSprigs.length; s += 1) {
    const pts = thymeSprigs[s];
    strand(g, pts, (x, y, z) => pal.thymeStem(x, y, z), 0, 'foliage_herb');
    for (let k = 1; k < pts.length; k += 1) {
      const [px, py, pz] = pts[k];
      g.set(px, py, pz + 1, pal.thymeLeaf(px, py, pz + 1), 'foliage_herb');
      g.set(px + 1, py, pz - 1, pal.thymeLight(px + 1, py, pz - 1), 'foliage_herb');
    }
  }
}

/**
 * Sculpts the long-handled olive-wood ladle resting on the front-right of
 * the trivet, holding a glistening pool of crimson braising sauce.
 */
function buildWoodenLadle(g, pal) {
  // Ladle bowl at (37, 3..5, 31)
  const bowlCx = 37;
  const bowlCz = 31;
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx / 3.2, dz / 2.7);
      if (r > 1.0) continue;
      const x = bowlCx + dx;
      const z = bowlCz + dz;
      g.set(x, 3, z, pal.ladleDark(x, 3, z), 'timber_walnut');
      if (r >= 0.58) {
        g.set(x, 4, z, pal.ladleMid(x, 4, z), 'timber_walnut');
        if (r >= 0.78) {
          g.set(x, 5, z, pal.ladleLight(x, 5, z), 'timber_walnut');
        }
      } else {
        // Glistening red-wine gravy pool inside the hollowed ladle bowl
        g.set(x, 4, z, pal.gravyBright(x, 4, z), 'glazed_ceramic');
      }
    }
  }

  // Forged brass/copper ferrule collar at the bowl-handle junction
  for (let dz = -1; dz <= 0; dz += 1) {
    g.set(41, 4, bowlCz + dz, pal.copperMid(41, 4, bowlCz + dz), 'metallic_forged');
    g.set(41, 5, bowlCz + dz, pal.copperBright(41, 5, bowlCz + dz), 'metallic_forged');
  }

  // Gently rising tapered olive-wood handle (x = 42..52)
  const handlePts = [
    [42, 4, bowlCz],
    [45, 5, bowlCz],
    [48, 6, bowlCz - 1],
    [52, 7, bowlCz - 1],
  ];
  strand(g, handlePts, (x, y, z) => pal.ladleLight(x, y, z), 0, 'timber_walnut');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz - 1]),
    (x, y, z) => pal.ladleMid(x, y, z),
    0,
    'timber_walnut',
  );
  // Small hanging eyelet knob at handle tip
  g.set(52, 7, bowlCz - 1, pal.copperBright(52, 7, bowlCz - 1), 'metallic_forged');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    trivetDark: paint('timber', 0x4d311c),
    trivetMid: paint('timber', 0x734b2b),
    trivetLight: paint('timber', 0x94643b),
    trivetRim: paint('timber', 0x3b2414),
    trivetGroove: paint('timber', 0x2e1b0f),

    ironDark: paint('metal', 0x222326),
    ironMid: paint('metal', 0x36383d),
    ironHighlight: paint('metal', 0x52555c),

    enamelDeep: paint('glaze', 0x5c1118),
    enamelMid: paint('glaze', 0x8f1a24),
    enamelBright: paint('glaze', 0xb82834),
    creamEnamel: paint('glaze', 0xe8dfd0),

    copperMid: paint('metal', 0xb86f34),
    copperBright: paint('metal', 0xe09a52),

    gravyDeep: paint('glaze', 0x4a0e12),
    gravyRuby: paint('glaze', 0x7d191e),
    gravyBright: paint('glaze', 0xb32d26),

    beefBark: paint('plaster', 0x3b1d12),
    beefBraised: paint('plaster', 0x5e2c1c),
    beefGlaze: paint('glaze', 0x87261d),
    tendonGlaze: paint('glaze', 0xd6b089),

    carrotDeep: paint('plaster', 0xc95518),
    carrotBright: paint('glaze', 0xeb7a28),

    onionBlush: paint('glaze', 0xd4a9a3),
    onionCream: paint('glaze', 0xf0e4d8),

    thymeStem: paint('timber', 0x3d5426),
    thymeLeaf: paint('plaster', 0x4f782e),
    thymeLight: paint('plaster', 0x73a142),

    ladleDark: paint('timber', 0x6b4523),
    ladleMid: paint('timber', 0x996838),
    ladleLight: paint('timber', 0xbd8951),
  };

  // 1. Slatted walnut-oak heat-insulating trivet grounded flush at gy = 0
  buildWoodenTrivet(g, pal);

  // 2. Heavy-wall deep-crimson enameled cast-iron Dutch oven, handles & leaning lid
  buildCastIronDutchOvenAndLid(g, pal);

  // 3. Glossy red-wine gravy, brisket chunks with tendon seams, carrots, onions & thyme
  buildRedWineBrisketStew(g, pal);

  // 4. Long-handled olive-wood ladle with brass collar & sauce pool
  buildWoodenLadle(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving silhouettes & grounding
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.156, y: 0.132, z: 0.102 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红烩软牛腩',
  nameEn: 'Vintage Red-Wine Braised Brisket',
  lore: '厚壁铸铁锅以红酒、番茄与胡萝卜小火慢焖牛腩，汤汁收得浓稠红亮，牛肉酥烂入味连筋带肉入口即化。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'brisket',
    'stew',
    'red_wine',
    'cast_iron',
    'dutch_oven',
    'braised_beef',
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
