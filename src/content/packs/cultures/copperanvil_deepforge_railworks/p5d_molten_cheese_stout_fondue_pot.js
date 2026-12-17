/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5d_molten_cheese_stout_fondue_pot.js
 * Session 5 Phase 5 (Wave P5F06 / Seat neon04) standalone dish_tableware module:
 * `c4_ca_dish_molten_cheese_stout_fondue_pot` (`pack_c4_culture_copperanvil_deepforge_railworks`).
 *
 * Brazier Copper Cauldron Stout and Molten Cave-Cheese Fondue
 * (小铜炉黑啤熔岩奶酪蘸锅):
 * - Heavy charred-oak tavern board strictly grounded at y = 0 (`matte_voxel`)
 *   with forged-iron corner rivets and an iron ash-guard plate supporting a
 *   miniature wrought-iron charcoal brazier stand (`metallic_forged`) filled
 *   with glowing orange-gold charcoal embers (`emissive_glow`).
 * - Hammered purple-copper double-eared fondue cauldron (`metallic_forged`)
 *   brimming with bubbling golden stout-and-cave-cheese fondue (`glazed_ceramic`),
 *   complete with stretching molten cheese strands and lip drips.
 * - Accompanied by two long-handled wrought-iron fondue forks skewering
 *   cheese-dipped toasted dark-rye bread cubes (`metallic_forged` + `matte_voxel`)
 *   and a rustic heap of hand-cut rye bread cubes on the right board ledge.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c4_ca_dish_molten_cheese_stout_fondue_pot';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_copperanvil_deepforge_railworks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 34;
const GRID_D = 42;
const TRAY_CX = 29;
const TRAY_CZ = 21;
const POT_CX = 20;
const POT_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '小铜炉黑啤熔岩奶酪蘸锅',
  nameEn: 'Brazier Copper Cauldron Stout and Molten Cave-Cheese Fondue',
  category: 'small_prop',
  subCategory: 'deepforge_fondue_brazier',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 2, style: 'copper_brazier_fondue_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'fondue',
      'cheese',
      'stout',
      'brazier',
      'copper',
      'rye_bread',
      'deepforge',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.2, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.2, 0.24]),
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
 * Stamps the heavy charred-oak hearth serving board grounded strictly at
 * gy = 0..2 with forged-iron corner rivets (`matte_voxel` + `metallic_forged`).
 */
function buildOakHearthBoard(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 17.0 : 18.0;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.6);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isIronCorner = y >= 1 && isRim && Math.abs(x - TRAY_CX) >= 21.5 && Math.abs(z - TRAY_CZ) >= 12.8;
        if (isIronCorner) {
          g.set(x, y, z, y === 2 ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z), 'metallic_forged');
          continue;
        }

        const grain = Math.floor(z + Math.sin(x * 0.14) * 1.4);
        let col = pal.oakMid(x, y, z);
        if (y === 0 || isRim) col = pal.oakDark(x, y, z);
        else if (grain % 4 === 0) col = pal.oakGrain(x, y, z);
        else if (hash3D(x, y, z, 17) > 0.74) col = pal.oakWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the miniature wrought-iron charcoal brazier stand (`metallic_forged`,
 * gy = 2..11) and glowing orange-gold charcoal embers (`emissive_glow`, gy = 5..9).
 */
function buildIronBrazierAndEmbers(g, pal) {
  // 1. Circular forged-iron ash catch pan seated on the oak board (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 10.6 : 11.2;
    const rIn = y === 2 ? 0 : 9.4;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = y === 3 ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Vented wrought-iron fire-basket & four sturdy support legs (gy = 3..11)
  for (let y = 3; y <= 11; y += 1) {
    const isUpperRing = y >= 10;
    const isLowerBowl = y === 4;
    const rOut = isUpperRing ? 10.6 : (y <= 5 ? 9.6 : 10.2);
    const rIn = isLowerBowl ? 0 : (isUpperRing ? 8.6 : 8.2);

    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        // Open draft windows in the brazier walls (gy = 5..9) to reveal glowing embers
        if (y >= 5 && y <= 9) {
          const ang = Math.atan2(dz, dx);
          const isPillar = Math.abs(Math.cos(ang * 2)) < 0.36;
          if (!isPillar) continue;
        }
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = isUpperRing || r >= rOut - 1.0 ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Bed of dark charcoal lumps & glowing molten-orange embers (`emissive_glow`, gy = 5..9)
  for (let y = 5; y <= 9; y += 1) {
    const rLim = y <= 6 ? 7.6 : (y === 7 ? 6.6 : (y === 8 ? 5.0 : 3.2));
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const n = hash3D(x * 3, y * 5, z * 7, 53);

        // Mix charred coal crusts on the outer edge with radiant glowing ember cores
        const isHotCore = y >= 6 && (r <= rLim * 0.72 || n > 0.42);
        if (isHotCore) {
          let col = pal.emberRed(x, y, z);
          if (y >= 8 && r <= 2.4) col = pal.emberCore(x, y, z);
          else if (n > 0.5) col = pal.emberOrange(x, y, z);
          g.set(x, y, z, col, 'emissive_glow');
        } else {
          g.set(x, y, z, pal.charcoal(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Stamps the hammered purple-copper double-eared fondue cauldron (`metallic_forged`,
 * gy = 10..21) brimming with bubbling golden stout-and-cave-cheese fondue (`glazed_ceramic`).
 */
function buildCopperFondueCauldron(g, pal) {
  // 1. Solid copper cauldron bottom (gy = 10..12)
  const baseProfile = [
    [10, 8.8],
    [11, 10.4],
    [12, 11.6],
  ];
  for (const [y, rOut] of baseProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = r >= rOut - 1.3 ? pal.copperDark(x, y, z) : pal.copperMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Curved hammered purple-copper cauldron walls (gy = 13..21)
  const wallProfile = [
    [13, 12.2, 9.8],
    [14, 12.6, 10.3],
    [15, 12.8, 10.5],
    [16, 12.8, 10.6],
    [17, 12.6, 10.5],
    [18, 12.4, 10.4],
    [19, 12.3, 10.4],
    [20, 12.6, 10.6],
    [21, 12.8, 10.9],
  ];

  for (const [y, rOut, rIn] of wallProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;

        const isBrassWaist = y === 16 && r >= rOut - 1.0;
        const isRolledLip = y >= 20;
        const isHammered = (x + y * 2 + z) % 5 === 0;
        let col = pal.copperMid(x, y, z);
        if (isBrassWaist) col = pal.brassBright(x, y, z);
        else if (isRolledLip) col = pal.copperBright(x, y, z);
        else if (r <= rIn + 1.0) col = pal.copperDark(x, y, z);
        else if (isHammered) col = pal.copperBright(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Twin arched forged-iron & copper ear-handles on -Z and +Z sides (gy = 16..20)
  for (const side of [-1, 1]) {
    const baseZ = POT_CZ + side * 12;
    for (let y = 16; y <= 20; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let k = 0; k <= 3; k += 1) {
          const isHole = y >= 17 && y <= 18 && Math.abs(dx) <= 1 && k >= 1 && k <= 2;
          if (isHole) continue;
          const x = POT_CX + dx;
          const z = baseZ + side * k;
          if (z < 2 || z >= GRID_D - 2) continue;
          const col = k >= 2 ? pal.ironSheen(x, y, z) : pal.copperBright(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // 4. Bubbling molten golden cave-cheese & dark-stout fondue (`glazed_ceramic`, gy = 17..20)
  for (let y = 17; y <= 19; y += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 10.3) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        if (y === 19) {
          const swirl = Math.sin(r * 0.75 + Math.atan2(dz, dx) * 2.0);
          const n = hash3D(x, y, z, 71);
          let col = pal.cheeseGold(x, y, z);
          if (swirl > 0.68) col = pal.stoutSwirl(x, y, z);
          else if (n > 0.72) col = pal.cheeseBright(x, y, z);
          else if (r > 8.6) col = pal.cheeseAmber(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else {
          g.set(x, y, z, pal.cheeseAmber(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Raised simmering cheese bubbles on the fondue surface (gy = 20)
  const bubbles = [
    [POT_CX - 3, POT_CZ + 3, 2.0],
    [POT_CX + 4, POT_CZ - 3, 2.2],
    [POT_CX - 5, POT_CZ - 4, 1.6],
  ];
  for (const [bx, bz, br] of bubbles) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > br) continue;
        const x = bx + dx;
        const z = bz + dz;
        g.set(x, 20, z, pal.cheeseBright(x, 20, z), 'glazed_ceramic');
      }
    }
  }

  // Glossy melted cheese drips trailing over the cauldron lip
  strand(
    g,
    [[POT_CX + 11, 21, POT_CZ + 4], [POT_CX + 12, 19, POT_CZ + 4], [POT_CX + 12, 17, POT_CZ + 4]],
    (x, y, z) => pal.cheeseGold(x, y, z),
    0,
    'glazed_ceramic',
  );
}

/**
 * Stamps one chunky toasted dark-rye bread cube (`matte_voxel`), optionally
 * half-dipped in glossy molten golden cheese (`glazed_ceramic`).
 */
function stampRyeBreadCube(g, cx, cy, cz, halfW, halfH, cheeseDipped, pal) {
  for (let dy = -halfH; dy <= halfH; dy += 1) {
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        if (x < 2 || x >= GRID_W - 2 || y < 2 || y >= GRID_H - 2 || z < 2 || z >= GRID_D - 2) continue;

        if (cheeseDipped && dy <= 0) {
          const col = dy === -halfH ? pal.cheeseBright(x, y, z) : pal.cheeseGold(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
          continue;
        }
        const isCrust = dy === halfH || Math.abs(dx) === halfW || Math.abs(dz) === halfW;
        const n = hash3D(x, y, z, 107);
        const col = isCrust ? pal.ryeCrust(x, y, z)
          : (n > 0.55 ? pal.ryeCrumbLight(x, y, z) : pal.ryeCrumbMid(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the two long-handled wrought-iron fondue forks skewering cheese-dipped
 * rye bread cubes (with stretching molten cheese strings) and the pile of
 * toasted dark-rye bread cubes on the right board ledge.
 */
function buildFondueForksAndRyeBread(g, pal) {
  // 1. Fork 1: lifting a cheese-coated rye bread cube above the fondue pot with stretching cheese strings
  const fork1Pts = [
    [POT_CX - 2, 23, POT_CZ - 2],
    [POT_CX - 7, 26, POT_CZ - 4],
    [POT_CX - 12, 29, POT_CZ - 7],
    [POT_CX - 16, 31, POT_CZ - 9],
  ];
  strand(g, fork1Pts, (x, y, z) => pal.ironSheen(x, y, z), 0, 'metallic_forged');
  // Copper pommel cap at Fork 1 handle end
  g.set(POT_CX - 16, 31, POT_CZ - 9, pal.copperBright(POT_CX - 16, 31, POT_CZ - 9), 'metallic_forged');
  g.set(POT_CX - 16, 32, POT_CZ - 9, pal.brassBright(POT_CX - 16, 32, POT_CZ - 9), 'metallic_forged');

  // Cheese-dipped rye bread cube skewered on Fork 1
  stampRyeBreadCube(g, POT_CX - 2, 23, POT_CZ - 2, 2, 1, true, pal);

  // Two glossy stretching molten cheese strings pulling from the fondue up to Fork 1's bread cube
  strand(
    g,
    [[POT_CX - 2, 19, POT_CZ - 2], [POT_CX - 2, 22, POT_CZ - 2]],
    (x, y, z) => pal.cheeseBright(x, y, z),
    0,
    'glazed_ceramic',
  );
  strand(
    g,
    [[POT_CX - 1, 19, POT_CZ - 1], [POT_CX - 1, 22, POT_CZ - 2]],
    (x, y, z) => pal.cheeseGold(x, y, z),
    0,
    'glazed_ceramic',
  );

  // 2. Fork 2: resting diagonally across the right cauldron rim with a skewered rye bread cube
  const fork2Pts = [
    [POT_CX + 4, 21, POT_CZ + 3],
    [POT_CX + 10, 23, POT_CZ + 5],
    [POT_CX + 16, 26, POT_CZ + 7],
    [POT_CX + 22, 29, POT_CZ + 10],
  ];
  strand(g, fork2Pts, (x, y, z) => pal.ironSheen(x, y, z), 0, 'metallic_forged');
  g.set(POT_CX + 22, 29, POT_CZ + 10, pal.copperBright(POT_CX + 22, 29, POT_CZ + 10), 'metallic_forged');
  g.set(POT_CX + 22, 30, POT_CZ + 10, pal.brassBright(POT_CX + 22, 30, POT_CZ + 10), 'metallic_forged');

  stampRyeBreadCube(g, POT_CX + 4, 21, POT_CZ + 3, 2, 1, true, pal);

  // 3. Rustic heap of hand-cut toasted dark-rye bread cubes on the right oak ledge (gy = 2..10)
  const breadCubes = [
    { x: 40, y: 3, z: 16, hw: 2, hh: 1 },
    { x: 46, y: 3, z: 17, hw: 2, hh: 1 },
    { x: 41, y: 3, z: 23, hw: 2, hh: 1 },
    { x: 47, y: 3, z: 24, hw: 2, hh: 1 },
    { x: 43, y: 3, z: 29, hw: 2, hh: 1 },
    { x: 43, y: 6, z: 19, hw: 2, hh: 1 },
    { x: 45, y: 6, z: 25, hw: 2, hh: 1 },
    { x: 44, y: 9, z: 22, hw: 2, hh: 1 },
  ];
  for (const bc of breadCubes) {
    stampRyeBreadCube(g, bc.x, bc.y, bc.z, bc.hw, bc.hh, false, pal);
  }

  // 4. Small forged-iron salt & cracked-pepper pinch dish on the back-right corner (gy = 2..4)
  const sx = 45;
  const sz = 10;
  for (let y = 2; y <= 4; y += 1) {
    const rOut = y === 2 ? 3.2 : 3.8;
    const rIn = y === 2 ? 0 : 2.6;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        g.set(sx + dx, y, sz + dz, y === 4 ? pal.ironSheen(sx + dx, y, sz + dz) : pal.ironDark(sx + dx, y, sz + dz), 'metallic_forged');
      }
    }
  }
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) > 2.2) continue;
      const x = sx + dx;
      const z = sz + dz;
      const col = hash3D(x, 3, z, 149) > 0.35 ? pal.saltCrystal(x, 3, z) : pal.charcoal(x, 3, z);
      g.set(x, 3, z, col, 'matte_voxel');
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
    oakDark: paint('timber', 0x331f12),
    oakMid: paint('timber', 0x52341e),
    oakGrain: paint('timber', 0x26160c),
    oakWarm: paint('timber', 0x6e472b),

    ironDark: paint('metal', 0x1d2026),
    ironSheen: paint('metal', 0x454b57),

    copperDark: paint('metal', 0x6e2b1d),
    copperMid: paint('metal', 0xa6462e),
    copperBright: paint('metal', 0xd66c47),
    brassBright: paint('metal', 0xe3ba54),

    charcoal: paint('ashlar', 0x222021),
    emberRed: paint('glaze', 0xe63912),
    emberOrange: paint('glaze', 0xff7b1a),
    emberCore: paint('glaze', 0xffde66),

    cheeseAmber: paint('glaze', 0xc97f18),
    cheeseGold: paint('glaze', 0xeba928),
    cheeseBright: paint('glaze', 0xffd55c),
    stoutSwirl: paint('glaze', 0x592d11),

    ryeCrust: paint('plaster', 0x4d2a16),
    ryeCrumbMid: paint('plaster', 0x8c5c38),
    ryeCrumbLight: paint('plaster', 0xb58359),
    saltCrystal: paint('plaster', 0xede8dc),
  };

  // 1. Heavy charred-oak hearth serving board grounded strictly at gy = 0
  buildOakHearthBoard(g, pal);

  // 2. Miniature wrought-iron charcoal brazier stand & glowing embers
  buildIronBrazierAndEmbers(g, pal);

  // 3. Hammered purple-copper double-eared cauldron & bubbling molten cheese fondue
  buildCopperFondueCauldron(g, pal);

  // 4. Two long-handled iron fondue forks, stretching cheese strings & rye bread pile
  buildFondueForksAndRyeBread(g, pal);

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
  min: Object.freeze({ x: -0.159, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.159, y: 0.198, z: 0.108 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '小铜炉黑啤熔岩奶酪蘸锅',
  nameEn: 'Brazier Copper Cauldron Stout and Molten Cave-Cheese Fondue',
  lore: '架于微型炭火铁座上的紫铜双耳小锅，将铜砧黑麦烈啤与陈年岩洞硬酪慢融成金黄拉丝浓浆，附双支长柄铁叉串烤黑麦面包块。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'fondue',
    'cheese',
    'stout',
    'brazier',
    'copper',
    'rye_bread',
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
