/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p5d_siphon_copper_spiced_coffee_set.js
 * Session 5 Phase 5 (Wave P5F01 / Seat neon04) standalone dish_tableware module:
 * `c3_cw_dish_siphon_copper_spiced_coffee_set` (`pack_c3_culture_clockwork_relic_expedition`).
 *
 * Copper Vacuum-Siphon Spiced Coffee and Gear-Stamped Shortbread Set
 * (红铜虹吸壶配齿轮压花黄油饼干盘):
 * - Satin-lacquered dark walnut scholar's tray grounded strictly at y = 0 with
 *   riveted brass corner brackets (`glazed_ceramic` + `metallic_forged`).
 * - Red-copper & brass twin-pillar vacuum-siphon stand supporting an alcohol
 *   burner with a warm glowing orange-gold flame core (`emissive_glow`), dual
 *   glass siphon chambers (`translucent_crystal`) filled with rich amber spiced
 *   coffee, a central siphon tube, brass gasket collar, and domed red-copper lid.
 * - Paired with a glazed porcelain demitasse cup & saucer with brass spoon, plus
 *   a fluted spice-and-pastry dish holding two gear-stamped golden butter
 *   shortbread biscuits, rolled cinnamon sticks, and whole nutmeg spice.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c3_cw_dish_siphon_copper_spiced_coffee_set';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_clockwork_relic_expedition';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 38;
const TRAY_CX = 29;
const TRAY_CZ = 19;
const SIPHON_CX = 17;
const SIPHON_CZ = 19;
const CUP_CX = 41;
const CUP_CZ = 26;
const PLATE_CX = 41;
const PLATE_CZ = 12;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红铜虹吸壶配齿轮压花黄油饼干盘',
  nameEn: 'Copper Vacuum-Siphon Spiced Coffee and Gear-Stamped Shortbread Set',
  category: 'small_prop',
  subCategory: 'clockwork_tea_break_set',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.144 }),
  serving: Object.freeze({ portions: 2, style: 'vacuum_siphon_coffee_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'coffee',
      'siphon',
      'copper',
      'clockwork',
      'shortbread',
      'spiced',
      'tableware',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.25, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.25, 0.22]),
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
              // Prioritize emissive flame & ground contact so LOD1 retains full silhouette
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'emissive_glow') score += 8;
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
 * Stamps the dark-walnut scholar's serving tray grounded strictly at gy = 0..2
 * with riveted brass corner brackets and raised rim rail.
 */
function buildScholarTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 15.6 : 16.6;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.6);
        if (d > 0) continue;

        // Raised perimeter rail at gy = 2
        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isCornerClasp = y >= 1 && isRim && Math.abs(x - TRAY_CX) >= 21.5 && Math.abs(z - TRAY_CZ) >= 11.5;
        if (isCornerClasp) {
          g.set(x, y, z, y === 2 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z), 'metallic_forged');
          continue;
        }

        const grain = Math.floor(z + Math.sin(x * 0.16) * 1.2);
        let col = pal.walnutMid(x, y, z);
        if (y === 0 || isRim) col = pal.walnutDark(x, y, z);
        else if (grain % 4 === 0) col = pal.walnutGrain(x, y, z);
        else if (hash3D(x, y, z, 13) > 0.76) col = pal.walnutWarm(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps the hammered red-copper & brass vacuum-siphon stand, bottom alcohol
 * burner with glowing orange-gold flame core (`emissive_glow`), dual glass
 * siphon chambers (`translucent_crystal`) filled with spiced amber coffee,
 * central siphon tube, brass clamp collar, and domed copper lid.
 */
function buildCopperSiphonAndBurner(g, pal) {
  // 1. Stepped circular red-copper stand base (gy = 2..4)
  for (let y = 2; y <= 4; y += 1) {
    const rMax = y === 2 ? 9.6 : (y === 3 ? 8.8 : 7.8);
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        const isTrim = r >= rMax - 1.1;
        const col = isTrim ? pal.brassMid(x, y, z) : (y === 4 ? pal.copperBright(x, y, z) : pal.copperMid(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Alcohol burner lamp seated in the center of the stand base (gy = 5..8)
  for (let y = 5; y <= 8; y += 1) {
    const rLim = y === 8 ? 1.8 : (y === 7 ? 3.2 : 4.2);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        const col = y === 8 ? pal.brassBright(x, y, z) : (r > rLim - 1.1 ? pal.copperDark(x, y, z) : pal.brassMid(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Glowing warm-orange alcohol burner flame core (`emissive_glow`, gy = 9..13)
  for (let y = 9; y <= 13; y += 1) {
    const rLim = y === 9 ? 1.2 : (y === 10 ? 1.9 : (y === 11 ? 1.6 : (y === 12 ? 1.1 : 0.7)));
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        let col = pal.flameOrange(x, y, z);
        if (y === 10 && r <= 0.8) col = pal.flameCore(x, y, z);
        else if (y >= 11) col = pal.flameGold(x, y, z);
        g.set(x, y, z, col, 'emissive_glow');
      }
    }
  }

  // 4. Twin arched brass/copper support uprights flanking the globes (left & right along Z)
  for (const side of [-1, 1]) {
    const pts = [
      [SIPHON_CX, 4, SIPHON_CZ + side * 8],
      [SIPHON_CX, 12, SIPHON_CZ + side * 9],
      [SIPHON_CX, 21, SIPHON_CZ + side * 8],
      [SIPHON_CX, 24, SIPHON_CZ + side * 4],
    ];
    strand(
      g,
      pts,
      (x, y, z) => (y % 4 === 0 ? pal.brassBright(x, y, z) : pal.copperMid(x, y, z)),
      0,
      'metallic_forged',
    );
    // Reinforce pillar width by 1 voxel along X so it survives LOD1 cleanly
    const pts2 = pts.map(([px, py, pz]) => [px - 1, py, pz]);
    strand(
      g,
      pts2,
      (x, y, z) => pal.copperDark(x, y, z),
      0,
      'metallic_forged',
    );
  }

  // Curved red-copper pouring handle extending off the -X side of the siphon waist (gy = 18..29)
  const handlePts = [
    [SIPHON_CX - 4, 24, SIPHON_CZ],
    [SIPHON_CX - 9, 25, SIPHON_CZ],
    [SIPHON_CX - 11, 22, SIPHON_CZ],
    [SIPHON_CX - 10, 17, SIPHON_CZ],
    [SIPHON_CX - 7, 15, SIPHON_CZ],
  ];
  strand(g, handlePts, (x, y, z) => pal.copperBright(x, y, z), 0, 'metallic_forged');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py + 1, pz]),
    (x, y, z) => pal.copperDark(x, y, z),
    0,
    'metallic_forged',
  );

  // 5. Lower spherical glass boiling bulb (`translucent_crystal`, gy = 14..22)
  const lowerCenterY = 18.0;
  for (let y = 14; y <= 22; y += 1) {
    const dy = (y - lowerCenterY) / 4.4;
    const rOut = Math.sqrt(Math.max(0, 1 - dy * dy)) * 5.6;
    if (rOut < 1.2) continue;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        const isShell = r >= rOut - 1.15 || y === 14 || y === 22;
        if (y <= 18 && !isShell) {
          // Simmering spiced amber-mahogany coffee inside lower bulb
          const col = y === 18 ? pal.coffeeAmber(x, y, z) : pal.coffeeDeep(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isShell) {
          const col = y <= 17 ? pal.glassWarm(x, y, z) : pal.glassClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 6. Central brass clamping collar & sealing gasket at the siphon waist (gy = 23..25)
  for (let y = 23; y <= 25; y += 1) {
    const rOut = y === 24 ? 4.4 : 3.4;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        if (r <= 1.2) {
          // Inner glass siphon draw-tube carrying rising amber coffee
          g.set(x, y, z, pal.coffeeAmber(x, y, z), 'translucent_crystal');
        } else {
          const col = y === 24 ? pal.brassBright(x, y, z) : pal.copperMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 7. Upper glass brewing chamber (`translucent_crystal`, gy = 26..36)
  for (let y = 26; y <= 36; y += 1) {
    const t = (y - 26) / 10;
    const rOut = y <= 28 ? 3.2 + (y - 26) * 1.15 : (y <= 34 ? 5.5 + Math.sin(t * Math.PI) * 0.6 : 5.4);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        const isWall = r >= rOut - 1.1;

        if (r <= 1.0 && y <= 30) {
          // Brass filter stem rising into upper chamber
          g.set(x, y, z, pal.brassMid(x, y, z), 'metallic_forged');
        } else if (y >= 27 && y <= 33 && !isWall) {
          // Extracted spiced amber coffee with golden crema cap at y = 33
          const col = y === 33 ? pal.cremaGold(x, y, z) : (y >= 31 ? pal.coffeeAmber(x, y, z) : pal.coffeeDeep(x, y, z));
          g.set(x, y, z, col, y === 33 ? 'glazed_ceramic' : 'translucent_crystal');
        } else if (isWall) {
          g.set(x, y, z, y >= 34 ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 8. Domed hammered red-copper lid & brass finial crowning the upper chamber (gy = 37..40)
  for (let y = 37; y <= 40; y += 1) {
    const rOut = y === 37 ? 5.8 : (y === 38 ? 4.4 : (y === 39 ? 2.4 : 1.1));
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = SIPHON_CX + dx;
        const z = SIPHON_CZ + dz;
        const col = y >= 39 ? pal.brassBright(x, y, z)
          : (r >= rOut - 1.1 ? pal.copperDark(x, y, z) : pal.copperBright(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Stamps the small glazed porcelain demitasse coffee cup & saucer with dark
 * spiced coffee, nutmeg crema, and a slender brass stirring spoon.
 */
function buildPorcelainCupAndSaucer(g, pal) {
  // 1. Cream-glazed porcelain saucer with brass rim accent (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 6.4 : 7.6;
    const rIn = y === 2 ? 0 : 5.6;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CUP_CX + dx;
        const z = CUP_CZ + dz;
        const isGoldRim = y === 3 && r >= rOut - 0.9;
        const col = isGoldRim ? pal.brassBright(x, y, z) : pal.porcelainCream(x, y, z);
        g.set(x, y, z, col, isGoldRim ? 'metallic_forged' : 'glazed_ceramic');
      }
    }
  }

  // 2. Glazed porcelain demitasse cup body (gy = 3..9)
  for (let y = 3; y <= 9; y += 1) {
    const rOut = y <= 4 ? 3.8 : (y <= 7 ? 4.4 : 4.8);
    const rIn = y <= 4 ? 0 : rOut - 1.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CUP_CX + dx;
        const z = CUP_CZ + dz;
        if (r >= rIn) {
          const isCobaltBand = y === 8;
          const col = isCobaltBand ? pal.porcelainCobalt(x, y, z)
            : (y === 9 ? pal.porcelainLight(x, y, z) : pal.porcelainCream(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y === 8) {
          // Dark spiced coffee & golden-nutmeg crema inside cup
          const n = hash3D(x, y, z, 77);
          const col = n > 0.78 ? pal.nutmegDust(x, y, z)
            : (r < 2.2 ? pal.cremaGold(x, y, z) : pal.coffeeEspresso(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 5 && y <= 7) {
          g.set(x, y, z, pal.coffeeEspresso(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Delicate curved porcelain cup ear handle on +X side (gy = 5..8)
  const earPts = [
    [CUP_CX + 5, 8, CUP_CZ],
    [CUP_CX + 7, 7, CUP_CZ],
    [CUP_CX + 7, 5, CUP_CZ],
    [CUP_CX + 5, 5, CUP_CZ],
  ];
  strand(g, earPts, (x, y, z) => pal.porcelainCream(x, y, z), 0, 'glazed_ceramic');

  // 4. Small brass stirring spoon resting along the front-left saucer rim
  const spoonPts = [
    [CUP_CX - 6, 4, CUP_CZ + 4],
    [CUP_CX - 3, 4, CUP_CZ + 6],
    [CUP_CX + 1, 4, CUP_CZ + 6],
    [CUP_CX + 4, 4, CUP_CZ + 5],
  ];
  strand(g, spoonPts, (x, y, z) => pal.brassBright(x, y, z), 0, 'metallic_forged');

  // 5. Delicate rising coffee aroma wisp above the demitasse cup (`translucent_crystal`)
  const aromaPts = [
    [CUP_CX, 11, CUP_CZ],
    [CUP_CX + 1, 13, CUP_CZ - 1],
    [CUP_CX - 1, 15, CUP_CZ],
    [CUP_CX + 1, 17, CUP_CZ + 1],
  ];
  strand(g, aromaPts, (x, y, z) => pal.steamWisp(x, y, z), 0, 'translucent_crystal');
}

/**
 * Stamps one gear-stamped golden butter shortbread biscuit with toothed
 * cogwheel perimeter and recessed center hub.
 */
function stampGearShortbread(g, cx, cz, yBase, outerR, teethCount, pal) {
  const span = Math.ceil(outerR) + 1;
  for (let dy = 0; dy <= 2; dy += 1) {
    const y = yBase + dy;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const toothWave = Math.cos(angle * teethCount);
        const effR = outerR - (toothWave > 0.15 ? 0 : 0.85);
        if (r > effR) continue;
        // Recessed cogwheel center hub on top face
        if (dy === 2 && r < 1.1) continue;

        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        const isEdge = r >= effR - 0.9;
        const isStampedRing = dy === 2 && r >= 1.6 && r <= 2.4;
        const col = isEdge ? pal.shortbreadCrust(x, y, z)
          : (isStampedRing ? pal.shortbreadMid(x, y, z) : pal.shortbreadGold(x, y, z));
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps the fluted porcelain pastry & spice dish holding two gear-stamped
 * butter shortbread biscuits, rolled cinnamon sticks, and a whole nutmeg pod.
 */
function buildShortbreadAndSpiceDish(g, pal) {
  // 1. Fluted glazed ceramic oval/round pastry & spice dish (gy = 2..4)
  for (let y = 2; y <= 4; y += 1) {
    const rx = y === 2 ? 8.2 : (y === 3 ? 9.6 : 10.2);
    const rz = y === 2 ? 6.4 : (y === 3 ? 7.6 : 8.2);
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0) continue;
        if (y === 4 && ell < 0.84) continue;
        if (y === 3 && ell < 0.78) continue;

        const x = PLATE_CX + dx;
        const z = PLATE_CZ + dz;
        const isRim = y === 4;
        const col = isRim ? pal.porcelainCobalt(x, y, z)
          : (ell > 0.86 ? pal.porcelainLight(x, y, z) : pal.porcelainCream(x, y, z));
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Two overlapping gear-stamped golden butter shortbread biscuits
  stampGearShortbread(g, PLATE_CX - 3.2, PLATE_CZ - 0.5, 3, 4.1, 8, pal);
  stampGearShortbread(g, PLATE_CX + 2.5, PLATE_CZ + 1.5, 4, 3.8, 8, pal);

  // 3. Two rolled cinnamon sticks tucked along the back-right dish edge
  strand(
    g,
    [[PLATE_CX + 2, 4, PLATE_CZ - 4], [PLATE_CX + 7, 5, PLATE_CZ - 2]],
    (x, y, z) => pal.cinnamonBark(x, y, z),
    0,
    'glazed_ceramic',
  );
  strand(
    g,
    [[PLATE_CX + 1, 4, PLATE_CZ - 5], [PLATE_CX + 6, 5, PLATE_CZ - 4]],
    (x, y, z) => pal.cinnamonWarm(x, y, z),
    0,
    'glazed_ceramic',
  );

  // 4. Whole nutmeg spice pod & warm spice dust beside the shortbread
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) > 1.1) continue;
        const x = PLATE_CX - 6 + dx;
        const y = 3 + dy;
        const z = PLATE_CZ + 4 + dz;
        g.set(x, y, z, pal.nutmegPod(x, y, z), 'glazed_ceramic');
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
    walnutDark: paint('timber', 0x321d11),
    walnutMid: paint('timber', 0x4d2e1b),
    walnutGrain: paint('timber', 0x24130a),
    walnutWarm: paint('timber', 0x694228),

    copperDark: paint('metal', 0x7d361c),
    copperMid: paint('metal', 0xb8562b),
    copperBright: paint('metal', 0xde7a45),

    brassMid: paint('metal', 0xb88b2e),
    brassBright: paint('metal', 0xe6be56),

    flameOrange: paint('glaze', 0xff7315),
    flameGold: paint('glaze', 0xffb830),
    flameCore: paint('glaze', 0xfff2a6),

    glassClear: paint('glaze', 0xcce3ef),
    glassHighlight: paint('glaze', 0xe8f5fc),
    glassWarm: paint('glaze', 0xd9bfa0),

    coffeeDeep: paint('glaze', 0x3b180b),
    coffeeAmber: paint('glaze', 0x8a3e16),
    coffeeEspresso: paint('glaze', 0x261108),
    cremaGold: paint('plaster', 0xc78d4a),
    nutmegDust: paint('plaster', 0x7d4621),

    porcelainCream: paint('glaze', 0xede6d8),
    porcelainLight: paint('glaze', 0xfaf6ee),
    porcelainCobalt: paint('glaze', 0x2b4b7c),

    shortbreadGold: paint('plaster', 0xe3b868),
    shortbreadMid: paint('plaster', 0xc99642),
    shortbreadCrust: paint('plaster', 0x9c6525),

    cinnamonBark: paint('timber', 0x6e3518),
    cinnamonWarm: paint('timber', 0x944d25),
    nutmegPod: paint('timber', 0x4f2c1b),

    steamWisp: paint('silk', 0xe6f0f7),
  };

  // 1. Dark-walnut scholar's tray grounded strictly at gy = 0 with brass corners
  buildScholarTray(g, pal);

  // 2. Red-copper & brass vacuum-siphon stand, alcohol flame, and twin glass chambers
  buildCopperSiphonAndBurner(g, pal);

  // 3. Glazed porcelain demitasse cup, saucer, spiced coffee, and brass spoon
  buildPorcelainCupAndSaucer(g, pal);

  // 4. Fluted pastry & spice dish with gear-stamped shortbread biscuits and cinnamon
  buildShortbreadAndSpiceDish(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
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
  min: Object.freeze({ x: -0.165, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.165, y: 0.246, z: 0.105 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红铜虹吸壶配齿轮压花黄油饼干盘',
  nameEn: 'Copper Vacuum-Siphon Spiced Coffee and Gear-Stamped Shortbread Set',
  lore: '考工学者通宵校算齿轮传动比时的经典茶歇：酒精灯加热红铜双室真空虹吸壶萃取肉豆蔻香料黑咖啡，佐以齿轮模具压花的焦香黄油酥饼。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'coffee',
    'siphon',
    'copper',
    'clockwork',
    'shortbread',
    'spiced',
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
