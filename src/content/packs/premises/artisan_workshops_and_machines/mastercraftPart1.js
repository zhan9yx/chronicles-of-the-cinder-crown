/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 (Carbon-05): Part 1 / 2 V3 Mastercraft Rework (16 Entries)
 * for `pack_c11_artisan_workshops_and_machines` (`domain: 'premises'`).
 *
 * Covers:
 *  - Group A (2 Enterable 2-Story Workshop Buildings at 0.0625m with -2.25m foundation skirt):
 *      1. `c11_mch_twin_granite_stone_mill`
 *      2. `c11_mch_fruitwood_cured_smokehouse`
 *  - Group B (5 Precision Guild & Workshop Apparatuses at 0.0070m-0.0075m, longest edge <= 1.20m):
 *      3. `c11_mch_veinsilver_assay_crucible`
 *      4. `c11_mch_mint_screw_coining_press`
 *      5. `c11_mch_alchemy_copper_still_tower`
 *      6. `c11_mch_honey_spin_extractor_vat`
 *      7. `c11_mch_icehouse_pulley_hoist`
 *  - Group C (9 Heavy Industrial Workshop Machines at 0.0155m-0.0175m, tight span >= 32x28x32):
 *      8. `c11_mch_water_drop_forge_hammer`
 *      9. `c11_mch_twin_gear_bellows_forge`
 *     10. `c11_mch_redbrick_glass_kiln`
 *     11. `c11_mch_leadscrew_precision_lathe`
 *     12. `c11_mch_quench_fume_hood_trough`
 *     13. `c11_mch_copper_wire_drawbench`
 *     14. `c11_mch_gem_cutting_water_bench`
 *     15. `c11_mch_sheet_metal_flattener`
 *     16. `c11_mch_two_tier_jacquard_loom`
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la12FruitwoodCuredSmokehouse from './la12_fruitwood_cured_smokehouse.js';
import * as la12TwinGraniteStoneMill from './la12_twin_granite_stone_mill.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_01_copper_wire_drawbench.js';
import * as _atFwMod1 from './at4_01_gem_cutting_water_bench.js';
import * as _atFwMod2 from './at4_01_leadscrew_precision_lathe.js';
import * as _atFwMod3 from './at4_02_sheet_metal_flattener.js';
import * as _atFwMod4 from './at4_03_two_tier_jacquard_loom.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_02_quench_fume_hood_trough.js';
import * as _wtHmMod1 from './hm_01_redbrick_glass_kiln.js';
import * as _wtHmMod2 from './hm_01_twin_gear_bellows_forge.js';
import * as _wtHmMod3 from './hm_01_water_drop_forge_hammer.js';

const BLD_VS = 1 / 16; // 0.0625m exact
const BLD_GRADE = 36; // 36 * 0.0625m = 2.25m submerged foundation skirt
const BLD_SUBMERGED_M = 2.25;
const BLD_UPPER_FLOOR = 83; // 36 + 48 - 1 = 83 -> +3.00m upper floor
const BLD_PLATE = 128; // (128 - 83 - 1) * 0.0625 = 2.75m upper story height
const EMISSIVE_MAT = 'emissive_glow';

/* ============================================================================
 * Quantized Directional Workshop, Masonry, Timber & Metallurgy Surface Painters
 * ========================================================================== */

const P = Object.freeze({
  // Masonry, stone & roofing
  graniteLight: paint('ashlar', 0xa6a095),
  graniteMid: paint('ashlar', 0x847e74),
  graniteDark: paint('ashlar', 0x5c5851),
  basaltStone: paint('ashlar', 0x454852),
  basaltDeep: paint('ashlar', 0x2e3138),
  redBrick: paint('ashlar', 0x9c422c),
  kilnBrickDark: paint('ashlar', 0x6e2b1c),
  limePlaster: paint('plaster', 0xdcd1bc),
  warmPlaster: paint('plaster', 0xc9b79c),
  flagPaving: paint('tile', 0x767168),
  darkPaving: paint('tile', 0x4a4c54),
  brickPaving: paint('tile', 0x7d3c2b),
  slateBlue: paint('tile', 0x3b4859),
  slateCharcoal: paint('tile', 0x2d333d),
  terracottaTile: paint('tile', 0x9e4b31),
  mossTile: paint('thatch', 0x557544),

  // Hardwoods, planks, sawdust & cordage
  oakDark: paint('timber', 0x472d1b),
  oakBeam: paint('timber', 0x6b4429),
  oakHoney: paint('timber', 0x9c6a3e),
  beechPale: paint('timber', 0xc49a66),
  walnutRich: paint('timber', 0x543420),
  ashWood: paint('timber', 0xb58d5c),
  whitePine: paint('timber', 0xd6b482),
  logEndgrain: paint('endgrain', 0xc79055),
  appleEndgrain: paint('endgrain', 0xb57245),
  hempRope: paint('thatch', 0xcfb47c),
  sawdustGold: paint('thatch', 0xdcb868),
  burlapSack: paint('thatch', 0xb39262),
  leatherHide: paint('fur', 0x754025),
  leatherDark: paint('fur', 0x4d2a18),

  // Metals, gears, crucibles & ores
  castIron: paint('metal', 0x282c34),
  wroughtIron: paint('metal', 0x3f4552),
  steelShaft: paint('metal', 0x737d8c),
  steelBright: paint('metal', 0xa6b1bf),
  graphiteDark: paint('metal', 0x34383d),
  brassGear: paint('metal', 0xd49f38),
  brassBright: paint('metal', 0xedc45a),
  bronzeDark: paint('metal', 0x876230),
  copperBody: paint('metal', 0xb85a30),
  copperBright: paint('metal', 0xdc7b49),
  patinaGreen: paint('tile', 0x4a8275),
  veinsilver: paint('glaze', 0xd2e6f0),
  silverBright: paint('metal', 0xc8d4de),

  // Embers, molten glass, liquids, curing meats, gems & textiles
  coalChar: paint('ashlar', 0x1d1b1a),
  emberRed: paint('glaze', 0xd13119),
  flameOrange: paint('glaze', 0xf5781f),
  moltenGold: paint('glaze', 0xffcc47),
  flameCore: paint('glaze', 0xfff3a1),
  quenchOil: paint('glaze', 0x252c26),
  waterBlue: paint('glaze', 0x3482ad),
  waterFoam: paint('glaze', 0xa8dce8),
  iceCrystal: paint('glaze', 0xbce8fc),
  iceDeep: paint('glaze', 0x67b3de),
  glassCeladon: paint('glaze', 0x9ad1c6),
  glassCobalt: paint('glaze', 0x2b62ab),
  gemEmerald: paint('glaze', 0x22bd68),
  gemRuby: paint('glaze', 0xd62747),
  gemSapphire: paint('glaze', 0x2876d6),
  honeyAmber: paint('glaze', 0xe6951c),
  waxComb: paint('tile', 0xd9ad3b),
  wheatGrain: paint('thatch', 0xe3b646),
  flourCream: paint('plaster', 0xf0eadc),
  smokedHam: paint('glaze', 0x8f3226),
  curedBacon: paint('glaze', 0xb04a35),
  silkCrimson: paint('silk', 0xb82834),
  silkIndigo: paint('silk', 0x29488a),
  silkGold: paint('silk', 0xe3a52b),
  silkIvory: paint('silk', 0xede6d5),
});

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function setP(g, x, y, z, mat, chan = 1) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, chan);
}

/**
 * Guarantees a single 6-connected voxel component rooted at `(seedX, seedY, seedZ)`.
 */
function ensureSingleComponent(g, seedX, seedY, seedZ) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let seed =
    Math.max(0, Math.min(Y - 1, Math.round(seedY))) * S +
    Math.max(0, Math.min(Z - 1, Math.round(seedZ))) * X +
    Math.max(0, Math.min(X - 1, Math.round(seedX)));

  if (!cells[seed]) {
    seed = -1;
    let bestScore = Infinity;
    const cx = X * 0.5;
    const cz = Z * 0.5;
    for (let y = 0; y < Math.min(Y, 48); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        const row = y * S + z * X;
        for (let x = 0; x < X; x += 1) {
          if (cells[row + x]) {
            const sc = y * 50 + Math.abs(x - cx) + Math.abs(z - cz);
            if (sc < bestScore) {
              bestScore = sc;
              seed = row + x;
            }
          }
        }
      }
      if (seed >= 0) break;
    }
  }
  if (seed < 0) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[seed] = 1;
  q[tail++] = seed;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !vis[n]) {
        vis[n] = 1;
        q[tail++] = n;
      }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/**
 * Stamps a solid or spoked wheel / gear along the X, Y, or Z axis.
 */
function stampGearOrWheel(g, cx, cy, cz, axis, rOuter, rInner, halfThick, rimMat, spokeMat, toothCount = 0, toothMat = rimMat) {
  const rMax = rOuter + (toothCount > 0 ? 2 : 0);
  for (let u = -rMax; u <= rMax; u += 1) {
    for (let v = -rMax; v <= rMax; v += 1) {
      const dist = Math.hypot(u, v);
      if (dist > rMax + 0.35) continue;
      const ang = Math.atan2(v, u);
      const normAng = ang < 0 ? ang + Math.PI * 2 : ang;
      const inTooth =
        toothCount > 0 &&
        dist > rOuter - 0.3 &&
        dist <= rOuter + 1.8 &&
        Math.floor((normAng / (Math.PI * 2)) * toothCount * 2) % 2 === 0;
      const inRim = dist >= rInner && dist <= rOuter + 0.3;
      const inHub = dist <= Math.max(2, rInner * 0.36);
      const inSpoke =
        dist < rInner &&
        (Math.abs(u) <= 1 || Math.abs(v) <= 1 || Math.abs(Math.abs(u) - Math.abs(v)) <= 1);
      if (!inTooth && !inRim && !inHub && !inSpoke) continue;
      const mat = inTooth ? toothMat : inRim || inHub ? rimMat : spokeMat;
      for (let t = -halfThick; t <= halfThick; t += 1) {
        if (axis === 'x') setP(g, cx + t, cy + v, cz + u, mat);
        else if (axis === 'y') setP(g, cx + u, cy + t, cz + v, mat);
        else setP(g, cx + u, cy + v, cz + t, mat);
      }
    }
  }
}

/**
 * Stamps a horizontal cylindrical drum or roll along the X or Z axis.
 */
function stampCylinderAxis(g, cx, cy, cz, axis, len0, len1, radius, mat, hollowInnerR = 0, chan = 1) {
  const rCeil = Math.ceil(radius);
  for (let l = len0; l <= len1; l += 1) {
    for (let u = -rCeil; u <= rCeil; u += 1) {
      for (let v = -rCeil; v <= rCeil; v += 1) {
        const d = Math.hypot(u, v);
        if (d > radius + 0.25) continue;
        if (hollowInnerR > 0 && d < hollowInnerR) continue;
        if (axis === 'x') setP(g, cx + l, cy + v, cz + u, mat, chan);
        else if (axis === 'z') setP(g, cx + u, cy + v, cz + l, mat, chan);
        else setP(g, cx + u, cy + l, cz + v, mat, chan);
      }
    }
  }
}

/* ============================================================================
 * GROUP A: 2 ENTERABLE TWO-STORY WORKSHOP BUILDINGS (`0.0625m`, `-2.25m` skirt)
 * ========================================================================== */

function carveSideWindow(g, wallX, y, z, frameMat, glassMat) {
  g.clearBox(wallX - 5, y, z - 7, wallX + 5, y + 15, z + 7);
  g.box(wallX, y, z - 7, wallX, y + 15, z + 7, glassMat, EMISSIVE_MAT);
  for (const dz of [-7, 0, 7]) {
    g.box(wallX - 1, y, z + dz, wallX + 1, y + 15, z + dz, frameMat);
  }
  g.box(wallX - 2, y - 2, z - 9, wallX + 2, y - 1, z + 9, frameMat);
  g.box(wallX - 2, y + 7, z - 7, wallX + 2, y + 8, z + 7, frameMat);
  g.box(wallX - 2, y + 16, z - 9, wallX + 2, y + 17, z + 9, frameMat);
}

function carveFrontBackWindow(g, x, y, wallZ, outDir, frameMat, shutterMat, glassMat) {
  const zIn = wallZ - outDir * 4;
  const zOut = wallZ + outDir * 2;
  g.clearBox(x - 8, y, Math.min(zIn, zOut), x + 8, y + 15, Math.max(zIn, zOut));
  const gz = wallZ - outDir * 2;
  g.box(x - 8, y, gz, x + 8, y + 15, gz, glassMat, EMISSIVE_MAT);
  for (const dx of [-8, 0, 8]) {
    g.box(x + dx, y, gz - 1, x + dx, y + 15, gz + 1, frameMat);
  }
  g.box(x - 10, y - 2, wallZ - outDir, x + 10, y - 1, wallZ + outDir * 2, frameMat);
  g.box(x - 10, y + 16, wallZ - outDir, x + 10, y + 17, wallZ + outDir * 2, frameMat);
  for (const s of [-1, 1]) {
    g.box(x + s * 10, y, wallZ + outDir, x + s * 14, y + 15, wallZ + outDir, shutterMat);
  }
}

function buildTwoStoryWorkshopShell(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    pavingMat,
    foundationMat,
    groundWallMat,
    upperWallMat,
    timberMat,
    plankMat,
    shutterMat,
  } = cfg;
  const mid = Math.floor((a + b) / 2);

  // 1. Submerged foundation skirt: y=0..2 tile paving prevents >1.5m flat ashlar patches on underside!
  g.box(a - 4, 0, c - 4, b + 4, 2, d + 14, pavingMat);
  g.box(a - 3, 3, c - 3, b + 3, 18, d + 13, foundationMat);
  g.box(a - 1, 19, c - 1, b + 1, BLD_GRADE - 2, d + 11, foundationMat);
  // Stepped corner & mid-wall foundation buttresses for multi-plane relief
  for (const bx of [a - 4, mid - 26, mid + 26, b + 1]) {
    for (const bz of [c - 4, d - 2]) {
      g.box(bx, 3, bz, bx + 3, BLD_GRADE + 8, bz + 3, foundationMat);
    }
  }
  // Solid ground floor & porch threshold at y = BLD_GRADE - 1 (35)
  g.box(a, BLD_GRADE - 3, c, b, BLD_GRADE - 1, d + 11, plankMat);
  g.box(mid - 22, BLD_GRADE - 3, d - 7, mid + 22, BLD_GRADE - 1, d + 13, pavingMat);

  // 2. Upper floor slab at y = 81..83 with heavy exposed joists at y = 78..80
  for (let z = c + 6; z <= d - 6; z += 14) {
    g.box(a + 2, 78, z, b - 2, 80, z + 2, timberMat);
  }
  g.box(a, BLD_UPPER_FLOOR - 2, c, b, BLD_UPPER_FLOOR, d, plankMat);

  // 3. 16-tread walkable timber staircase (rise=3, run=5, width=18 -> 16*3 = 48 = 83 - 36 + 1)
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, 77, sz - 79, sx + 20, BLD_UPPER_FLOOR + 1, sz);
  for (let i = 0; i < 16; i += 1) {
    const ty = BLD_GRADE - 1 + (i + 1) * 3; // 38 .. 83
    const tz = sz - i * 5;
    g.box(sx, ty - 4, tz - 4, sx + 17, ty, tz, plankMat);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz - 1, timberMat);
    strand(g, [[sx + 18, ty + 12, tz], [sx + 18, ty + 15, tz - 5]], timberMat, 1);
  }
  // Upper stairwell guard rails seated outside cutout on solid y=83 slab
  for (const rx of [sx - 3, sx + 21]) {
    g.box(rx, BLD_UPPER_FLOOR + 13, sz - 79, rx + 1, BLD_UPPER_FLOOR + 14, sz + 1, timberMat);
    for (let rz = sz - 79; rz <= sz + 1; rz += 7) {
      g.box(rx, BLD_UPPER_FLOOR + 1, rz, rx + 1, BLD_UPPER_FLOOR + 13, rz + 1, timberMat);
    }
  }

  // 4. Exterior structural walls (ground story masonry + upper story craft masonry/half-timber)
  for (const wz of [c, d - 4]) {
    g.box(a, BLD_GRADE, wz, b, BLD_UPPER_FLOOR, wz + 4, groundWallMat);
    g.box(a, BLD_UPPER_FLOOR + 1, wz, b, BLD_PLATE, wz + 4, upperWallMat);
  }
  for (const wx of [a, b - 4]) {
    g.box(wx, BLD_GRADE, c, wx + 4, BLD_UPPER_FLOOR, d, groundWallMat);
    g.box(wx, BLD_UPPER_FLOOR + 1, c, wx + 4, BLD_PLATE, d, upperWallMat);
  }

  // 5. Belt courses, corner quoins, half-timber posts & diagonal braces on all 4 facades
  for (const by of [BLD_GRADE, BLD_GRADE + 12, BLD_UPPER_FLOOR - 1, BLD_PLATE - 3]) {
    const beltMat = by < BLD_UPPER_FLOOR - 2 ? foundationMat : timberMat;
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, beltMat);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, beltMat);
    g.box(a - 1, by, c - 1, a + 3, by + 2, d + 1, beltMat);
    g.box(b - 3, by, c - 1, b + 1, by + 2, d + 1, beltMat);
  }
  for (const qx of [a, b - 2]) {
    for (const qz of [c, d - 2]) {
      g.box(qx - 1, BLD_GRADE, qz - 1, qx + 3, BLD_PLATE, qz + 3, timberMat);
      for (let qy = BLD_GRADE + 2; qy < BLD_UPPER_FLOOR; qy += 9) {
        g.box(qx - 2, qy, qz - 2, qx + 4, qy + 3, qz + 4, foundationMat);
      }
    }
  }
  for (const fz of [c, d]) {
    for (const fx of [a + 28, mid - 20, mid + 20, b - 28]) {
      g.box(fx, BLD_UPPER_FLOOR + 1, fz - 1, fx + 2, BLD_PLATE, fz + 1, timberMat);
    }
    strand(g, [[a + 6, BLD_UPPER_FLOOR + 3, fz], [a + 26, BLD_PLATE - 4, fz]], timberMat, 1);
    strand(g, [[b - 6, BLD_UPPER_FLOOR + 3, fz], [b - 26, BLD_PLATE - 4, fz]], timberMat, 1);
  }

  // 6. Multi-story illuminated mullioned windows
  for (const wx of [a + 26, b - 26]) {
    carveFrontBackWindow(g, wx, BLD_GRADE + 14, d, 1, timberMat, shutterMat, P.moltenGold);
    carveFrontBackWindow(g, wx, BLD_UPPER_FLOOR + 14, d, 1, timberMat, shutterMat, P.moltenGold);
    carveFrontBackWindow(g, wx, BLD_UPPER_FLOOR + 14, c, -1, timberMat, shutterMat, P.moltenGold);
  }
  carveSideWindow(g, b - 2, BLD_GRADE + 15, Math.floor((c + d) / 2), timberMat, P.moltenGold);
  carveSideWindow(g, a + 2, BLD_UPPER_FLOOR + 15, Math.floor((c + d) / 2), timberMat, P.moltenGold);

  // 7. Unobstructed 1.875m x 2.375m main workshop portal (mid-16..mid+16, y=36..74) + canopy porch
  g.clearBox(mid - 16, BLD_GRADE, d - 7, mid + 16, BLD_GRADE + 38, d + 6);
  for (const s of [-1, 1]) {
    const px = mid + s * 18;
    g.box(px - 2, BLD_GRADE, d - 2, px + 2, BLD_GRADE + 41, d + 3, timberMat);
    g.box(px - 2, BLD_GRADE, d + 10, px + 2, BLD_GRADE + 38, d + 12, timberMat);
    strand(g, [[px, BLD_GRADE + 27, d + 11], [px, BLD_GRADE + 39, d + 2]], timberMat, 1);
  }
  g.box(mid - 20, BLD_GRADE + 39, d - 1, mid + 20, BLD_GRADE + 42, d + 4, timberMat);
  for (let i = 0; i <= 14; i += 1) {
    const py = BLD_GRADE + 44 - Math.floor(i / 3);
    g.box(mid - 22, py, d + i, mid + 22, py + 2, d + i, cfg.roofMat);
  }
  // Hanging guild workshop lease signboard & warm brass entrance lantern (outside doorway corridor!)
  g.box(mid + 22, BLD_GRADE + 33, d + 1, mid + 23, BLD_GRADE + 35, d + 11, P.castIron);
  g.box(mid + 20, BLD_GRADE + 24, d + 5, mid + 25, BLD_GRADE + 31, d + 10, plankMat);
  g.box(mid + 21, BLD_GRADE + 26, d + 11, mid + 24, BLD_GRADE + 29, d + 11, P.brassBright);
  g.box(mid - 23, BLD_GRADE + 26, d + 3, mid - 21, BLD_GRADE + 31, d + 5, P.flameOrange, EMISSIVE_MAT);
  g.box(mid - 24, BLD_GRADE + 32, d + 2, mid - 20, BLD_GRADE + 33, d + 6, P.castIron);

  // Interior partition half-arch on ground & upper floor (framing front & back bays)
  g.box(mid + 18, BLD_GRADE, c + 5, mid + 20, BLD_GRADE + 36, c + 38, plankMat);
  g.box(mid + 18, BLD_UPPER_FLOOR + 1, c + 5, mid + 20, BLD_UPPER_FLOOR + 35, c + 36, plankMat);

  // Projecting eave rafters & guaranteed watertight perimeter plate collar before lockRoof
  for (let rx = a; rx <= b; rx += 11) {
    g.box(rx, BLD_PLATE - 3, c - 6, rx + 2, BLD_PLATE - 1, d + 6, timberMat);
  }
  g.box(a, BLD_PLATE - 3, c, b, BLD_PLATE + 1, c + 4, upperWallMat);
  g.box(a, BLD_PLATE - 3, d - 4, b, BLD_PLATE + 1, d, upperWallMat);
  g.box(a, BLD_PLATE - 3, c, a + 4, BLD_PLATE + 1, d, upperWallMat);
  g.box(b - 4, BLD_PLATE - 3, c, b, BLD_PLATE + 1, d, upperWallMat);

  return { mid, stairs };
}

function finalizeSubmergedWorkshopBuilding(id, g, ctx, cfg, planInfo) {
  const { a, b, c, d, rooms, furnitureZones } = cfg;
  const { mid, stairs } = planInfo;
  ensureSingleComponent(g, mid, 1, Math.floor((c + d) / 2));

  const interiorMeta = {
    floors: [0, 3],
    rooms,
    stairwell: stairs,
    furnitureZones,
    ...(cfg.interiorMode ? { interiorMode: cfg.interiorMode } : {}),
    ...(cfg.shellSpec ? { shellSpec: cfg.shellSpec } : {}),
    doorClearanceMeters: { width: 30 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [2.625, 2.75],
    plan: { a, b, c, d, mid, grade: BLD_GRADE, plate: BLD_PLATE },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const extraHandle = {
    interiorMeta,
    groundOffsetY: 0,
    ...(cfg.shellSpec ? { shellSpec: cfg.shellSpec } : {}),
    ...(cfg.foundationMeta ? { foundationMeta: cfg.foundationMeta } : {}),
  };
  const h = finish(id, g, ctx, extraHandle);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= BLD_SUBMERGED_M;
    }
  }
  h.bounds.min.y = round4(h.bounds.min.y - BLD_SUBMERGED_M);
  h.bounds.max.y = round4(h.bounds.max.y - BLD_SUBMERGED_M);
  return h;
}

/**
 * 1. `c11_mch_twin_granite_stone_mill` (双盘花岗磨坊)
 */
function buildStoneMillShellSpec() {
  // Occupied voxel range of stone mill: X = 6..185 (centerVX = 96), Z = 11..145 (centerVZ = 78.5)
  // Main shell: a = 44..178 (interior x = 49..173), c = 18..128 (interior z = 23..123), mid = 111
  const centerVX = 96;
  const centerVZ = 78.5;
  const toRect = (x0, x1, z0, z1) =>
    Object.freeze({
      x: round4(((x0 + x1 + 1) * 0.5 - centerVX) * BLD_VS),
      z: round4(((z0 + z1 + 1) * 0.5 - centerVZ) * BLD_VS),
      hx: round4(((x1 - x0 + 1) * 0.5) * BLD_VS),
      hz: round4(((z1 - z0 + 1) * 0.5) * BLD_VS),
    });

  const roomRect = toRect(49, 173, 23, 123);
  const doorRect = toRect(96, 126, 124, 128);
  const stairRect = toRect(54, 71, 33, 112);
  const bevelGearFixedRect = toRect(49, 52, 26, 82);
  const millstoneWestFixedRect = toRect(104, 140, 42, 70);
  const millstoneEastFixedRect = toRect(138, 173, 68, 96);

  const groundWindows = Object.freeze([
    toRect(62, 78, 124, 128),
    toRect(144, 160, 124, 128),
    toRect(174, 178, 66, 80),
  ]);
  const upperWindows = Object.freeze([
    toRect(62, 78, 124, 128),
    toRect(144, 160, 124, 128),
    toRect(62, 78, 18, 22),
    toRect(144, 160, 18, 22),
    toRect(102, 120, 18, 22),
    toRect(44, 48, 66, 80),
  ]);

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        ...roomRect,
        floorId: 0,
        floorY: 0,
        ceiling: 2.625,
        kind: 'watermill_grinding_hall',
        doors: Object.freeze([doorRect]),
        windows: groundWindows,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([bevelGearFixedRect, millstoneWestFixedRect, millstoneEastFixedRect]),
      }),
      Object.freeze({
        ...roomRect,
        floorId: 1,
        floorY: 3.0,
        ceiling: 2.75,
        kind: 'grain_hoist_storage_loft',
        doors: Object.freeze([]),
        windows: upperWindows,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

const STONE_MILL_SHELL_SPEC = buildStoneMillShellSpec();
const STONE_MILL_FOUNDATION_META = Object.freeze({
  skirtDepthMeters: BLD_SUBMERGED_M,
  slopeAnchors: Object.freeze([
    Object.freeze({ x: -5.625, y: -BLD_SUBMERGED_M, z: -4.2188 }),
    Object.freeze({ x: 5.625, y: -BLD_SUBMERGED_M, z: -4.2188 }),
    Object.freeze({ x: -5.625, y: -BLD_SUBMERGED_M, z: 4.2188 }),
    Object.freeze({ x: 5.625, y: -BLD_SUBMERGED_M, z: 4.2188 }),
  ]),
});

/**
 * 1. c11_mch_twin_granite_stone_mill (Twin-Granite Overshot Stone Mill)
 *    2-story procedural shellSpec + 4-sided granite-and-timber buttresses & clerestory mill windows + -2.25m slope anchors.
 */
function buildTwinGraniteStoneMill(id, ctx) {
  const g = grid(216, 200, 166, BLD_VS);
  const cfg = {
    a: 44,
    b: 178,
    c: 18,
    d: 128,
    pavingMat: P.flagPaving,
    foundationMat: P.graniteDark,
    groundWallMat: P.graniteLight,
    upperWallMat: P.limePlaster,
    timberMat: P.oakDark,
    plankMat: P.oakHoney,
    shutterMat: P.slateBlue,
    roofMat: P.slateBlue,
    interiorMode: 'procedural',
    shellSpec: STONE_MILL_SHELL_SPEC,
    foundationMeta: STONE_MILL_FOUNDATION_META,
    rooms: ['双盘水轮磨粉主坊', '二层谷仓与滑轮吊装阁'],
    furnitureZones: [
      { floor: 0, x: 94, z: 44, reservedOnly: true },
      { floor: 1, x: 136, z: 62, reservedOnly: true },
    ],
  };

  const planInfo = buildTwoStoryWorkshopShell(g, cfg);
  const { a, b, c, d } = cfg;
  const { mid } = planInfo;

  // Steep slate gable roof with ridge beam & south grain-hoist dormer
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: BLD_PLATE,
    rise: 40,
    hip: false,
    kick: 4,
    sag: 0,
    cover: P.slateBlue,
    wall: P.limePlaster,
  });
  const cz = Math.floor((c + d) / 2);
  g.box(a - 7, BLD_PLATE + 41, cz - 1, b + 7, BLD_PLATE + 44, cz + 1, P.terracottaTile);

  // 4-sided stepped granite-and-oak architectural buttresses (North -Z, South +Z, East +X, West -X)
  for (const [bx, zBase, dirZ] of [
    [a + 40, c, -1],
    [b - 43, c, -1],
    [a + 40, d, 1],
    [b - 43, d, 1],
  ]) {
    const z0 = dirZ < 0 ? zBase - 3 : zBase + 1;
    const z1 = dirZ < 0 ? zBase - 1 : zBase + 3;
    const zMid = dirZ < 0 ? zBase - 2 : zBase + 1;
    g.box(bx, 3, z0, bx + 4, BLD_UPPER_FLOOR - 2, z1, P.graniteDark);
    g.box(bx - 1, BLD_GRADE + 18, z0, bx + 5, BLD_GRADE + 20, z1, P.graniteMid);
    g.box(bx + 1, BLD_UPPER_FLOOR - 1, Math.min(zBase, zMid), bx + 3, BLD_PLATE - 2, Math.max(zBase, zMid), P.oakDark);
    g.box(bx, BLD_PLATE - 6, z0, bx + 4, BLD_PLATE - 3, z1, P.oakBeam);
  }
  for (const [bz, xBase, dirX] of [
    [c + 20, b, 1],
    [d - 24, b, 1],
    [c + 18, a, -1],
    [d - 22, a, -1],
  ]) {
    const x0 = dirX < 0 ? xBase - 3 : xBase + 1;
    const x1 = dirX < 0 ? xBase - 1 : xBase + 3;
    const xMid = dirX < 0 ? xBase - 2 : xBase + 1;
    g.box(x0, 3, bz, x1, BLD_UPPER_FLOOR - 2, bz + 4, P.graniteDark);
    g.box(x0, BLD_GRADE + 18, bz - 1, x1, BLD_GRADE + 20, bz + 5, P.graniteMid);
    g.box(Math.min(xBase, xMid), BLD_UPPER_FLOOR - 1, bz + 1, Math.max(xBase, xMid), BLD_UPPER_FLOOR + 22, bz + 3, P.oakDark);
    g.box(x0, BLD_UPPER_FLOOR + 20, bz, x1, BLD_UPPER_FLOOR + 23, bz + 4, P.oakBeam);
  }

  // 4-sided high mill clerestory windows & gable louver reliefs (North upper clerestory, East/West gable clerestories, South dormer fanlight)
  carveFrontBackWindow(g, mid, BLD_UPPER_FLOOR + 16, c, -1, P.oakDark, P.slateBlue, P.moltenGold);
  g.box(mid - 11, BLD_UPPER_FLOOR + 13, c - 3, mid + 11, BLD_UPPER_FLOOR + 14, c - 1, P.graniteMid);
  for (const [gx, outX] of [
    [a + 2, -1],
    [b - 2, 1],
  ]) {
    const xFace = outX < 0 ? a - 1 : b + 1;
    const xHood = outX < 0 ? a - 2 : b + 2;
    g.box(gx, BLD_PLATE + 8, cz - 6, gx, BLD_PLATE + 20, cz + 6, P.moltenGold, EMISSIVE_MAT);
    for (const mz of [-6, 0, 6]) {
      g.box(Math.min(gx, xFace), BLD_PLATE + 8, cz + mz, Math.max(gx, xFace), BLD_PLATE + 20, cz + mz, P.oakDark);
    }
    g.box(Math.min(gx, xHood), BLD_PLATE + 6, cz - 8, Math.max(gx, xHood), BLD_PLATE + 7, cz + 8, P.graniteMid);
    g.box(Math.min(gx, xHood), BLD_PLATE + 21, cz - 8, Math.max(gx, xHood), BLD_PLATE + 22, cz + 8, P.oakDark);
    g.box(xFace, BLD_PLATE + 14, cz - 6, xFace, BLD_PLATE + 15, cz + 6, P.oakBeam);
  }

  // Projecting south gable hoist dormer & pulley tackle lifting a burlap grain sack
  g.box(mid - 11, BLD_PLATE + 2, d - 8, mid + 11, BLD_PLATE + 22, d + 4, P.limePlaster);
  g.box(mid - 12, BLD_PLATE + 2, d + 3, mid - 10, BLD_PLATE + 21, d + 5, P.graniteMid);
  g.box(mid + 10, BLD_PLATE + 2, d + 3, mid + 12, BLD_PLATE + 21, d + 5, P.graniteMid);
  for (let dz = d - 9; dz <= d + 6; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const dh = BLD_PLATE + 23 + Math.max(0, 9 - Math.floor(Math.abs(dx) * 0.7));
      g.box(mid + dx, dh - 2, dz, mid + dx, dh, dz, P.slateBlue);
    }
  }
  g.box(mid - 5, BLD_PLATE + 5, d + 2, mid + 5, BLD_PLATE + 16, d + 4, P.oakDark);
  g.box(mid - 4, BLD_PLATE + 17, d + 4, mid + 4, BLD_PLATE + 20, d + 4, P.moltenGold, EMISSIVE_MAT);
  g.box(mid - 1, BLD_PLATE + 18, d, mid + 1, BLD_PLATE + 20, d + 16, P.oakDark);
  stampGearOrWheel(g, mid, BLD_PLATE + 16, d + 14, 'x', 3, 1, 1, P.brassGear, P.castIron);
  g.box(mid, BLD_PLATE - 2, d + 14, mid, BLD_PLATE + 14, d + 14, P.hempRope);
  g.ellipsoid(mid, BLD_PLATE - 5, d + 14, 4, 5, 3, P.burlapSack);
  g.box(mid - 4, BLD_PLATE - 6, d + 4, mid + 4, BLD_PLATE - 4, d + 12, P.oakDark);

  // Western exterior stone millrace flume & 60-cell spoked overshot oak waterwheel (x = 8..43)
  g.box(6, 0, 26, 44, 2, 118, P.flagPaving);
  g.box(8, 3, 28, 43, BLD_GRADE - 1, 116, P.graniteDark);
  g.box(12, BLD_GRADE - 2, 46, 36, BLD_GRADE - 1, 112, P.waterBlue);
  for (let wz = 52; wz <= 106; wz += 9) {
    g.box(15, BLD_GRADE, wz, 33, BLD_GRADE, wz + 2, P.waterFoam, EMISSIVE_MAT);
  }
  for (const pz of [30, 50]) {
    g.box(10, BLD_GRADE, pz, 18, BLD_GRADE + 52, pz + 7, P.graniteMid);
    g.box(28, BLD_GRADE, pz, 36, BLD_GRADE + 52, pz + 7, P.graniteMid);
  }
  g.box(8, BLD_GRADE + 50, 28, 40, BLD_GRADE + 58, 66, P.graniteLight);
  g.box(12, BLD_GRADE + 54, 30, 36, BLD_GRADE + 57, 65, P.waterBlue);
  strand(g, [[23, BLD_GRADE + 55, 65], [23, BLD_GRADE + 44, 78], [23, BLD_GRADE + 14, 92], [23, BLD_GRADE, 96]], P.waterFoam, 2, EMISSIVE_MAT);

  // Giant overshot spoked wooden waterwheel (center y = BLD_GRADE + 28 = 64, z = 78, radius = 26)
  const wy = BLD_GRADE + 28;
  const wz = 78;
  stampGearOrWheel(g, 16, wy, wz, 'x', 26, 22, 1, P.oakDark, P.oakBeam, 16, P.oakHoney);
  stampGearOrWheel(g, 30, wy, wz, 'x', 26, 22, 1, P.oakDark, P.oakBeam, 16, P.oakHoney);
  for (let k = 0; k < 16; k += 1) {
    const ang = (k / 16) * Math.PI * 2;
    const py = wy + Math.round(Math.sin(ang) * 24);
    const pz = wz + Math.round(Math.cos(ang) * 24);
    g.box(16, py - 1, pz - 1, 30, py + 1, pz + 1, P.oakHoney);
  }
  stampCylinderAxis(g, 0, wy, wz, 'x', 12, 51, 3, P.castIron);
  g.box(11, BLD_GRADE, wz - 4, 15, wy + 4, wz + 4, P.graniteMid);

  // Built-in architectural millwork on Floor 0 (registered in shellSpec.rooms[0].fixed; loose sacks/bins decoupled for procedural mode!)
  stampGearOrWheel(g, 50, wy, wz, 'x', 9, 5, 1, P.brassGear, P.oakDark, 10, P.brassBright);
  g.box(49, wy, wz - 1, 51, BLD_GRADE + 33, wz + 1, P.oakDark);
  g.box(49, BLD_GRADE + 31, 26, 51, BLD_GRADE + 33, wz + 1, P.oakDark);
  for (const [mx, mz] of [
    [118, 56],
    [152, 82],
  ]) {
    lathe(g, mx, mz, [[BLD_GRADE, 14], [BLD_GRADE + 7, 14], [BLD_GRADE + 8, 13]], P.oakBeam);
    lathe(g, mx, mz, [[BLD_GRADE + 9, 12], [BLD_GRADE + 14, 12]], P.graniteLight);
    lathe(g, mx, mz, [[BLD_GRADE + 15, 11], [BLD_GRADE + 19, 11]], P.graniteMid);
    for (let dAng = 0; dAng < 8; dAng += 1) {
      const aRad = (dAng / 8) * Math.PI * 2;
      strand(
        g,
        [
          [mx + Math.round(Math.cos(aRad) * 3), BLD_GRADE + 19, mz + Math.round(Math.sin(aRad) * 3)],
          [mx + Math.round(Math.cos(aRad) * 10), BLD_GRADE + 19, mz + Math.round(Math.sin(aRad) * 10)],
        ],
        P.graniteDark
      );
    }
    g.box(mx - 1, BLD_GRADE + 19, mz - 1, mx + 1, BLD_GRADE + 32, mz + 1, P.steelShaft);
    for (const s of [-1, 1]) {
      g.box(mx + s * 11, BLD_GRADE + 8, mz - 1, mx + s * 12, BLD_GRADE + 29, mz + 1, P.oakDark);
    }
    g.box(mx - 12, BLD_GRADE + 28, mz - 2, mx + 12, BLD_GRADE + 29, mz + 2, P.oakDark);
    for (let h = 0; h < 7; h += 1) {
      const r = 3 + h;
      g.box(mx - r, BLD_GRADE + 23 + h, mz - r, mx + r, BLD_GRADE + 23 + h, mz + r, P.beechPale);
    }
    g.box(mx - 7, BLD_GRADE + 29, mz - 7, mx + 7, BLD_GRADE + 30, mz + 7, P.wheatGrain);
    g.box(mx + 11, BLD_GRADE + 9, mz - 2, mx + 16, BLD_GRADE + 11, mz + 2, P.oakHoney);
    lathe(g, mx + 17, mz, [[BLD_GRADE, 5], [BLD_GRADE + 7, 5]], P.oakBeam);
    g.ellipsoid(mx + 17, BLD_GRADE + 7, mz, 4, 2, 4, P.flourCream);
  }
  g.box(49, BLD_GRADE + 31, 26, 153, BLD_GRADE + 33, 28, P.oakDark);
  g.box(117, BLD_GRADE + 31, 26, 119, BLD_GRADE + 33, 57, P.oakDark);
  g.box(151, BLD_GRADE + 31, 26, 153, BLD_GRADE + 33, 83, P.oakDark);

  return finalizeSubmergedWorkshopBuilding(id, g, ctx, cfg, planInfo);
}

function buildSmokehouseShellSpec() {
  // Occupied voxel range of smokehouse: X = 11..186 (centerVX = 99), Z = 13..148 (centerVZ = 81)
  // Main shell: a = 18..150 (interior x = 23..145), c = 22..134 (interior z = 27..129), mid = 84
  const centerVX = 99;
  const centerVZ = 81;
  const toRect = (x0, x1, z0, z1) =>
    Object.freeze({
      x: round4(((x0 + x1 + 1) * 0.5 - centerVX) * BLD_VS),
      z: round4(((z0 + z1 + 1) * 0.5 - centerVZ) * BLD_VS),
      hx: round4(((x1 - x0 + 1) * 0.5) * BLD_VS),
      hz: round4(((z1 - z0 + 1) * 0.5) * BLD_VS),
    });

  const roomRect = toRect(23, 145, 27, 129);
  const doorRect = toRect(69, 99, 130, 134);
  const stairRect = toRect(28, 45, 39, 118);
  const hearthFixedRect = toRect(58, 118, 26, 42);

  const groundWindows = Object.freeze([
    toRect(36, 52, 130, 134),
    toRect(116, 132, 130, 134),
    toRect(146, 150, 71, 85),
  ]);
  const upperWindows = Object.freeze([
    toRect(36, 52, 130, 134),
    toRect(116, 132, 130, 134),
    toRect(36, 52, 22, 26),
    toRect(116, 132, 22, 26),
    toRect(18, 22, 71, 85),
  ]);

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        ...roomRect,
        floorId: 0,
        floorY: 0,
        ceiling: 2.625,
        kind: 'smokehouse_curing_hall',
        doors: Object.freeze([doorRect]),
        windows: groundWindows,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([hearthFixedRect]),
      }),
      Object.freeze({
        ...roomRect,
        floorId: 1,
        floorY: 3.0,
        ceiling: 2.75,
        kind: 'cured_meat_aging_loft',
        doors: Object.freeze([]),
        windows: upperWindows,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

const SMOKEHOUSE_SHELL_SPEC = buildSmokehouseShellSpec();
const SMOKEHOUSE_FOUNDATION_META = Object.freeze({
  skirtDepthMeters: BLD_SUBMERGED_M,
  slopeAnchors: Object.freeze([
    Object.freeze({ x: -5.5, y: -BLD_SUBMERGED_M, z: -4.25 }),
    Object.freeze({ x: 5.5, y: -BLD_SUBMERGED_M, z: -4.25 }),
    Object.freeze({ x: -5.5, y: -BLD_SUBMERGED_M, z: 4.25 }),
    Object.freeze({ x: 5.5, y: -BLD_SUBMERGED_M, z: 4.25 }),
  ]),
});

/**
 * 2. c11_mch_fruitwood_cured_smokehouse (Fruitwood-Cured Artisanal Smokehouse)
 *    2-story procedural shellSpec + 4-sided brick-and-timber louvered curing chimneys + -2.25m slope anchors.
 */
function buildFruitwoodCuredSmokehouse(id, ctx) {
  const g = grid(204, 208, 172, BLD_VS);
  const cfg = {
    a: 18,
    b: 150,
    c: 22,
    d: 134,
    pavingMat: P.darkPaving,
    foundationMat: P.basaltDeep,
    groundWallMat: P.redBrick,
    upperWallMat: P.warmPlaster,
    timberMat: P.walnutRich,
    plankMat: P.oakBeam,
    shutterMat: P.kilnBrickDark,
    roofMat: P.terracottaTile,
    interiorMode: 'procedural',
    shellSpec: SMOKEHOUSE_SHELL_SPEC,
    foundationMeta: SMOKEHOUSE_FOUNDATION_META,
    rooms: ['果木闷炉与盐渍主熏坊', '二层腊味风干陈化阁'],
    furnitureZones: [
      { floor: 0, x: 112, z: 72, reservedOnly: true },
      { floor: 1, x: 114, z: 68, reservedOnly: true },
    ],
  };

  const planInfo = buildTwoStoryWorkshopShell(g, cfg);
  const { a, b, c, d } = cfg;

  // Hipped terracotta & charred-slate smokehouse roof with roof ridge vent monitor
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate: BLD_PLATE,
    rise: 32,
    hip: true,
    kick: 5,
    sag: 0,
    cover: P.terracottaTile,
    wall: P.warmPlaster,
  });
  // Raised 4-sided louvered smoke-monitor cupola straddling roof crest
  g.box(68, BLD_PLATE + 28, 70, 100, BLD_PLATE + 40, 86, P.walnutRich);
  for (let ly = BLD_PLATE + 31; ly <= BLD_PLATE + 38; ly += 2) {
    g.box(71, ly, 69, 97, ly, 87, P.slateCharcoal);
    g.box(67, ly, 72, 101, ly, 84, P.slateCharcoal);
  }
  for (let z = 67; z <= 89; z += 1) {
    const rh = BLD_PLATE + 41 + Math.max(0, 6 - Math.floor(Math.abs(z - 78) * 0.5));
    g.box(65, rh - 1, z, 103, rh, z, P.slateCharcoal);
  }

  // Twin tall refractory-brick curing chimneys with 4-sided brick-and-timber louver reliefs & exhaust hoods
  for (const [cx, cz, topY] of [
    [38, 24, 196],
    [130, 24, 186],
  ]) {
    // Stepped brick shaft + corner kiln-brick quoins / pilasters for 4-sided masonry relief
    g.box(cx - 7, 3, cz - 7, cx + 7, topY - 24, cz + 7, P.redBrick);
    for (const dx of [-8, 6]) {
      for (const dz of [-8, 6]) {
        g.box(cx + dx, 3, cz + dz, cx + dx + 2, topY - 22, cz + dz + 2, P.kilnBrickDark);
      }
    }
    // Horizontal wrought-iron & corbelled brick belt courses around all 4 faces
    for (let bandY = BLD_GRADE + 14; bandY < topY - 26; bandY += 22) {
      g.box(cx - 9, bandY, cz - 9, cx + 9, bandY + 2, cz + 9, P.castIron);
      // Recessed vertical brick flue panels between belt courses on all 4 faces
      g.box(cx - 4, bandY + 5, cz - 8, cx + 4, bandY + 17, cz + 8, P.kilnBrickDark);
      g.box(cx - 8, bandY + 5, cz - 4, cx + 8, bandY + 17, cz + 4, P.kilnBrickDark);
    }

    // Corbelled brick neck & 4-sided walnut-timber framed louvered smoke-exhaust lantern (topY - 23 .. topY - 3)
    g.box(cx - 10, topY - 23, cz - 10, cx + 10, topY - 20, cz + 10, P.kilnBrickDark);
    // Corner walnut timber posts & central brick core with warm ember glow
    g.box(cx - 5, topY - 19, cz - 5, cx + 5, topY - 5, cz + 5, P.kilnBrickDark);
    g.box(cx - 4, topY - 16, cz - 4, cx + 4, topY - 8, cz + 4, P.emberRed, EMISSIVE_MAT);
    for (const dx of [-8, 6]) {
      for (const dz of [-8, 6]) {
        g.box(cx + dx, topY - 19, cz + dz, cx + dx + 2, topY - 4, cz + dz + 2, P.walnutRich);
      }
    }
    // Four-sided projecting timber-and-charcoal-slate louver blades on +Z, -Z, +X, -X faces
    for (let ly = topY - 18; ly <= topY - 6; ly += 3) {
      // North (-Z) and South (+Z) louver blades
      g.box(cx - 6, ly, cz - 9, cx + 6, ly, cz - 8, P.oakHoney);
      g.box(cx - 6, ly + 1, cz - 10, cx + 6, ly + 1, cz - 9, P.slateCharcoal);
      g.box(cx - 6, ly, cz + 8, cx + 6, ly, cz + 9, P.oakHoney);
      g.box(cx - 6, ly + 1, cz + 9, cx + 6, ly + 1, cz + 10, P.slateCharcoal);
      // West (-X) and East (+X) louver blades
      g.box(cx - 9, ly, cz - 6, cx - 8, ly, cz + 6, P.oakHoney);
      g.box(cx - 10, ly + 1, cz - 6, cx - 9, ly + 1, cz + 6, P.slateCharcoal);
      g.box(cx + 8, ly, cz - 6, cx + 9, ly, cz + 6, P.oakHoney);
      g.box(cx + 9, ly + 1, cz - 6, cx + 10, ly + 1, cz + 6, P.slateCharcoal);
    }
    // Stepped charcoal-slate & cast-iron chimney cap
    g.box(cx - 11, topY - 4, cz - 11, cx + 11, topY - 2, cz + 11, P.slateCharcoal);
    g.box(cx - 7, topY - 1, cz - 7, cx + 7, topY, cz + 7, P.kilnBrickDark);
    g.box(cx - 4, topY + 1, cz - 4, cx + 4, topY + 2, cz + 4, P.castIron);
  }

  // Eastern roofed fruitwood fuel shed wing (x = 151..186, z = 32..122) stacked with split applewood & cherrywood logs
  g.box(151, 0, 32, 186, 2, 122, P.darkPaving);
  g.box(151, 3, 34, 184, BLD_GRADE - 1, 120, P.basaltStone);
  for (const pz of [36, 76, 116]) {
    g.box(180, BLD_GRADE, pz, 183, BLD_GRADE + 36, pz + 3, P.walnutRich);
    strand(g, [[181, BLD_GRADE + 24, pz + 1], [151, BLD_GRADE + 44, pz + 1]], P.walnutRich, 1);
  }
  for (let sx = 150; sx <= 186; sx += 1) {
    const ry = BLD_GRADE + 52 - Math.floor((sx - 150) * 0.45);
    g.box(sx, ry - 2, 32, sx, ry, 122, P.slateCharcoal);
  }
  // Tightly stacked split applewood & cherrywood cordwood pile (zero hidden internal 1-cell air gaps)
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 155 + col * 4;
      const ly = BLD_GRADE + row * 4;
      g.box(lx, ly, 44, lx + 3, ly + 3, 72, (row + col) % 2 === 0 ? P.oakHoney : P.beechPale);
      g.box(lx, ly, 73, lx + 3, ly + 3, 73, P.appleEndgrain);
    }
  }
  lathe(g, 168, 98, [[BLD_GRADE, 7], [BLD_GRADE + 11, 7]], P.logEndgrain);

  // Built-in architectural masonry smolder hearth recess on north wall (registered in shellSpec.rooms[0].fixed;
  // movable curing tables, barrels & loose racks decoupled for procedural interior placement!)
  g.box(58, BLD_GRADE, c + 4, 118, BLD_GRADE + 22, c + 20, P.redBrick);
  g.clearBox(68, BLD_GRADE + 2, c + 8, 108, BLD_GRADE + 15, c + 21);
  g.box(70, BLD_GRADE + 2, c + 9, 106, BLD_GRADE + 5, c + 18, P.emberRed, EMISSIVE_MAT);
  g.box(64, BLD_GRADE + 22, c + 4, 112, BLD_GRADE + 26, c + 18, P.kilnBrickDark);

  return finalizeSubmergedWorkshopBuilding(id, g, ctx, cfg, planInfo);
}

/* ============================================================================
 * GROUP B: 5 PRECISION GUILD & WORKSHOP APPARATUSES (`0.0070m-0.0075m`, <= 1.20m)
 * ========================================================================== */

/**
 * 3. `c11_mch_veinsilver_assay_crucible` (青纹银精炼埚) — vs = 0.0076m
 */
function buildVeinsilverAssayCrucible(id, ctx) {
  const g = grid(110, 92, 84, 0.0076);

  // Cast-iron & firestone assay hearth tray with corner feet & brass guild assay plate
  for (const fx of [8, 96]) {
    for (const fz of [10, 68]) {
      g.box(fx, 0, fz, fx + 5, 4, fz + 5, P.castIron);
    }
  }
  g.box(7, 4, 9, 103, 9, 75, P.graniteDark);
  g.box(5, 8, 7, 105, 12, 10, P.castIron);
  g.box(5, 8, 74, 105, 12, 77, P.castIron);
  g.box(5, 8, 7, 8, 12, 77, P.castIron);
  g.box(102, 8, 7, 105, 12, 77, P.castIron);
  g.box(44, 9, 77, 66, 11, 78, P.brassBright);

  // Left: domed refractory red-brick miniature assay muffle furnace (center x=30, z=41)
  lathe(g, 30, 41, [[9, 18], [36, 18], [48, 14], [56, 8], [72, 5], [76, 7]], P.redBrick);
  for (const [hy, r] of [[18, 19], [33, 19], [46, 15], [65, 6]]) {
    stampCylinderAxis(g, 30, 0, 41, 'y', hy, hy + 1, r, P.castIron, r - 2);
  }
  g.box(30, 68, 41, 39, 69, 42, P.brassGear);
  // Arched glowing muffle chamber opening
  g.clearBox(22, 13, 40, 38, 30, 63);
  g.box(23, 12, 36, 37, 15, 57, P.coalChar);
  g.box(24, 15, 38, 36, 19, 55, P.emberRed, EMISSIVE_MAT);
  g.ellipsoid(30, 20, 46, 5, 3, 5, P.flameOrange, EMISSIVE_MAT);
  for (const cx of [27, 33]) {
    lathe(g, cx, 49, [[19, 2], [22, 2]], P.limePlaster);
    setP(g, cx, 23, 49, P.veinsilver, EMISSIVE_MAT);
  }

  // Center-right: wrought-iron trunnion pouring cradle & tilted graphite crucible (x=54..78)
  for (const sz of [26, 52]) {
    g.box(56, 9, sz, 60, 42, sz + 3, P.wroughtIron);
    g.box(54, 9, sz - 1, 62, 12, sz + 4, P.castIron);
  }
  g.box(57, 39, 25, 59, 41, 56, P.steelShaft);
  for (let h = 0; h <= 19; h += 1) {
    const cx = 63 + Math.round(h * 0.26);
    const cy = 28 + h;
    const r = 6 + Math.floor(h * 0.18);
    stampCylinderAxis(g, cx, 0, 40, 'y', cy, cy, r, P.graphiteDark, h > 4 ? r - 2.5 : 0);
  }
  stampCylinderAxis(g, 66, 0, 40, 'y', 38, 39, 10, P.castIron, 7.5);
  strand(g, [[64, 38, 31], [53, 33, 20], [42, 20, 15], [39, 10, 15]], P.wroughtIron, 1);
  strand(g, [[68, 38, 31], [57, 33, 22], [46, 20, 17], [43, 10, 17]], P.wroughtIron, 1);

  // Glowing molten veinsilver pool & unbroken silver stream pouring into 6-cavity ingot mold
  g.ellipsoid(68, 45, 40, 6, 2, 6, P.veinsilver, EMISSIVE_MAT);
  g.ellipsoid(70, 46, 40, 4, 1, 4, P.flameCore, EMISSIVE_MAT);
  strand(g, [[74, 46, 40], [79, 42, 40], [82, 30, 40], [83, 14, 40]], P.veinsilver, 1, EMISSIVE_MAT);

  // 6-cavity cast-iron ingot mold block (x=76..99, z=20..62) + cooled veinsilver bars
  g.box(76, 9, 20, 99, 16, 62, P.castIron);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const ix0 = 79 + col * 10;
      const iz0 = 23 + row * 13;
      g.clearBox(ix0, 13, iz0, ix0 + 7, 17, iz0 + 9);
      const colMat = row === 1 && col === 0 ? P.moltenGold : P.veinsilver;
      if (!(row === 2 && col === 0)) {
        g.box(ix0, 13, iz0, ix0 + 7, 15, iz0 + 9, colMat, EMISSIVE_MAT);
      }
    }
  }
  g.box(50, 9, 60, 62, 12, 67, P.silverBright);
  g.box(52, 12, 61, 64, 15, 68, P.veinsilver, EMISSIVE_MAT);
  g.box(66, 9, 61, 74, 12, 68, P.brassGear);

  ensureSingleComponent(g, 54, 6, 42);
  return finish(id, g, ctx);
}

function qP1(mat) {
  return (x, y, z) => mat(x & ~3, y & ~3, z & ~3);
}

/**
 * 4. c11_mch_mint_screw_coining_press (Fly-Weight Screw Coining Press) -- vs = 0.008m
 *    Compact high-craft mint screw press preserving granite plinth, closed cast-iron arch gantry,
 *    guided steel ram, helical brass leadscrew, S-curved fly-arm with twin brass-clad flyweights,
 *    leather pull-straps, feeder chute & coin tray (minY = 0, LOD0 <= 24,000v, LOD1 <= 8,500v, draws <= 2).
 */
function buildMintScrewCoiningPress(id, ctx) {
  const vs = 0.008;
  const g = grid(70, 70, 44, vs);
  const cx = 35;
  const cz = 22;

  const qOak = qP1(P.oakDark);
  const qCast = qP1(P.castIron);
  const qWrought = qP1(P.wroughtIron);
  const qGranite = qP1(P.graniteMid);
  const qBrass = qP1(P.brassGear);
  const qBrassBr = qP1(P.brassBright);
  const qBronze = qP1(P.bronzeDark);
  const qSteel = qP1(P.steelShaft);
  const qSteelBr = qP1(P.steelBright);
  const qWalnut = qP1(P.walnutRich);
  const qLeather = qP1(P.leatherHide);

  // Iron-strapped oak & granite bolster plinth sitting cleanly at y = 0 (minY = 0)
  g.box(13, 0, 8, 57, 4, 36, qOak);
  g.box(12, 1, 7, 58, 3, 37, qCast);
  g.box(16, 4, 10, 54, 11, 34, qGranite);
  for (const bx of [15, 52]) {
    for (const bz of [9, 32]) {
      g.box(bx, 4, bz, bx + 2, 12, bz + 2, qBrass);
    }
  }

  // Closed-arch twin-column cast-iron press gantry (x = 20..50, y = 11..48)
  for (const s of [-1, 1]) {
    const px = cx + s * 11;
    g.box(px - 3, 11, cz - 4, px + 3, 43, cz + 4, qCast);
    g.box(px - 4, 11, cz - 1, px + 4, 42, cz + 1, qWrought);
    g.box(px - s * 3, 16, cz - 2, px - s * 3, 35, cz + 2, qBronze);
  }
  // Sculpted upper arch yoke & bronze master nut housing (y = 40..54)
  g.box(cx - 14, 40, cz - 5, cx + 14, 46, cz + 5, qCast);
  g.box(cx - 10, 46, cz - 5, cx + 10, 49, cz + 5, qCast);
  g.box(cx - 5, 40, cz - 5, cx + 5, 54, cz + 5, qBrass);
  g.box(cx - 4, 43, cz + 5, cx + 4, 47, cz + 6, qBrassBr);

  // Lower hardened-steel die anvil, coin collar, guided ram & vertical brass leadscrew
  g.box(cx - 5, 11, cz - 5, cx + 5, 15, cz + 5, qSteel);
  g.box(cx - 3, 15, cz - 3, cx + 3, 18, cz + 3, qSteelBr);
  g.box(cx - 8, 21, cz - 3, cx + 8, 26, cz + 3, qWrought);
  g.box(cx - 3, 19, cz - 3, cx + 3, 21, cz + 3, qSteelBr);
  g.box(cx - 2, 26, cz - 2, cx + 2, 58, cz + 2, qBronze);
  for (let y = 28; y <= 56; y += 4) {
    g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 2, qBrassBr);
    g.box(cx - 2, y + 2, cz - 3, cx + 2, y + 2, cz + 3, qBrassBr);
  }

  // Overhead S-curved forged-iron fly-arm (x = 6..64) & twin heavy brass-clad lead flyweight spheres
  g.box(cx - 4, 57, cz - 3, cx + 4, 61, cz + 3, qCast);
  g.box(cx - 2, 61, cz - 2, cx + 2, 65, cz + 2, qBrassBr);
  for (let dx = -28; dx <= 28; dx += 2) {
    const curveZ = cz + Math.round(Math.sin((dx / 28) * Math.PI * 0.5) * 7);
    const dropY = 59 - Math.floor((Math.abs(dx) / 28) * 2);
    g.box(cx + dx - 1, dropY - 1, curveZ - 1, cx + dx + 1, dropY + 1, curveZ + 1, qWrought);
  }
  for (const [bx, bz] of [
    [cx - 28, cz - 7],
    [cx + 28, cz + 7],
  ]) {
    g.box(bx - 4, 53, bz - 4, bx + 4, 60, bz + 4, qBrass);
    g.box(bx - 5, 55, bz - 3, bx + 5, 58, bz + 3, qBrassBr);
    g.box(bx - 3, 55, bz - 5, bx + 3, 58, bz + 5, qBrassBr);
    // Hanging leather pull-handle strap connected cleanly
    g.box(bx, 45, bz, bx + 1, 53, bz + 1, qLeather);
  }

  // Front coin-feeder chute & walnut mint tray brimming with freshly struck gold & veinsilver coins
  strand(g, [[cx + 3, 17, cz + 2], [cx + 7, 14, cz + 9], [cx + 8, 12, cz + 13]], qBrass, 0.9);
  g.box(22, 11, 27, 49, 13, 35, qWalnut);
  for (const [sx, sz, col, chan] of [
    [26, 31, P.moltenGold, EMISSIVE_MAT],
    [32, 30, qBrassBr, 1],
    [38, 31, P.veinsilver, EMISSIVE_MAT],
    [44, 30, P.moltenGold, EMISSIVE_MAT],
  ]) {
    g.box(sx - 1, 13, sz - 1, sx + 1, 15, sz + 1, col, chan);
  }

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/**
 * 5. c11_mch_alchemy_copper_still_tower (Alchemical Copper Fractionating Still) -- vs = 0.008m
 *    Compact high-craft tabletop fractionating still with swan-neck alembic arch, minY = 0,
 *    LOD0 <= 24,000v, LOD1 <= 8,500v, draws <= 2.
 */
function buildAlchemyCopperStillTower(id, ctx) {
  const vs = 0.008;
  const g = grid(58, 68, 38, vs);

  const qBasalt = qP1(P.basaltStone);
  const qPaving = qP1(P.darkPaving);
  const qCopper = qP1(P.copperBody);
  const qCopperBr = qP1(P.copperBright);
  const qBrick = qP1(P.redBrick);
  const qIron = qP1(P.castIron);
  const qBrass = qP1(P.brassGear);
  const qBrassBr = qP1(P.brassBright);
  const qOakDark = qP1(P.oakDark);
  const qOakBeam = qP1(P.oakBeam);
  const qOakHoney = qP1(P.oakHoney);
  const qWalnut = qP1(P.walnutRich);
  const qWater = qP1(P.waterBlue);

  // Stepped acid-proof slate base plinth with riveted copper trim at y = 0 (minY = 0)
  g.box(4, 0, 6, 53, 2, 31, qCopper);
  g.box(5, 2, 7, 52, 4, 30, qBasalt);
  g.box(7, 4, 9, 50, 5, 28, qPaving);

  // Left: red-brick firebox furnace, glowing ember hearth mouth & rear cast-iron flue (center x = 17, z = 18)
  const bx = 17;
  const bz = 18;
  g.box(bx - 8, 5, bz - 7, bx + 8, 15, bz + 7, qBrick);
  g.box(bx - 9, 5, bz - 6, bx + 9, 14, bz + 6, qBrick);
  g.box(bx - 6, 5, bz - 8, bx + 6, 14, bz + 8, qBrick);
  g.clearBox(bx - 3, 6, bz + 4, bx + 3, 11, bz + 9);
  g.box(bx - 3, 6, bz + 3, bx + 3, 8, bz + 8, P.emberRed, EMISSIVE_MAT);
  g.box(bx - 2, 8, bz + 5, bx + 2, 10, bz + 7, P.flameOrange, EMISSIVE_MAT);
  g.box(bx - 8, 12, bz - 7, bx - 5, 27, bz - 4, qIron);
  g.box(bx - 9, 27, bz - 8, bx - 4, 28, bz - 3, qCopper);

  // Bellied burnished-copper alembic boiler pot & front brass pressure gauge (y = 15..29)
  lathe(g, bx, bz, [[15, 7.2], [20, 8.8], [24, 8.2], [28, 5.5]], qCopper);
  g.box(bx - 9, 20, bz - 7, bx + 9, 21, bz + 7, qBrass);
  g.box(bx + 4, 22, bz + 6, bx + 7, 27, bz + 9, qBrassBr);
  setP(g, bx + 5, 25, bz + 9, P.flourCream);

  // 3-stage flanged copper fractionating column with sight-glasses & reflux U-tubes (y = 29..53)
  for (let stage = 0; stage < 3; stage += 1) {
    const y0 = 29 + stage * 8;
    g.box(bx - 4, y0, bz - 4, bx + 4, y0 + 7, bz + 4, qCopper);
    g.box(bx - 5, y0, bz - 5, bx + 5, y0 + 1, bz + 5, qBrass);
    g.box(bx - 2, y0 + 3, bz + 4, bx + 2, y0 + 5, bz + 5, qBrassBr);
    setP(g, bx, y0 + 4, bz + 5, stage === 2 ? P.glassCeladon : P.moltenGold, EMISSIVE_MAT);
    g.box(bx - 6, y0 + 2, bz - 1, bx - 4, y0 + 6, bz + 1, qCopperBr);
  }

  // Alembic onion helmet & sweeping curved swan-neck condenser gooseneck (y = 53..64)
  g.box(bx - 4, 53, bz - 4, bx + 4, 56, bz + 4, qCopperBr);
  g.box(bx - 2, 56, bz - 2, bx + 2, 59, bz + 2, qCopperBr);
  strand(
    g,
    [
      [bx, 59, bz],
      [bx + 5, 63, bz],
      [bx + 13, 64, bz],
      [bx + 21, 58, bz],
      [39, 48, bz],
      [39, 40, bz],
    ],
    qCopperBr,
    1.3
  );

  // Right: oak stand, copper-hooped cooling worm tub & twin glowing distillate flasks (center x = 39, z = 17)
  const cx = 39;
  const cz = 17;
  for (const [lx, lz] of [
    [cx - 6, cz - 5],
    [cx + 4, cz - 5],
    [cx - 6, cz + 4],
    [cx + 4, cz + 4],
  ]) {
    g.box(lx, 5, lz, lx + 2, 18, lz + 2, qOakDark);
  }
  g.box(cx - 7, 18, cz - 6, cx + 7, 20, cz + 6, qOakBeam);
  lathe(g, cx, cz, [[20, 7.2], [39, 7.5]], qOakHoney);
  for (const hy of [23, 30, 37]) {
    g.box(cx - 8, hy, cz - 6, cx + 8, hy, cz + 6, qCopper);
    g.box(cx - 6, hy, cz - 8, cx + 6, hy, cz + 8, qCopper);
  }
  lathe(g, cx, cz, [[39, 6.2], [40, 6.2]], qWater);
  for (const [wx, wy, wz] of [
    [cx - 2, 41, cz - 2],
    [cx + 2, 42, cz - 2],
    [cx + 2, 43, cz + 2],
  ]) {
    g.box(wx - 1, wy, wz - 1, wx + 1, wy, wz + 1, qBrassBr);
  }

  // Distillate manifold & twin celadon / cobalt receiving flasks
  g.box(cx + 2, 15, cz + 6, cx + 4, 23, cz + 10, qBrassBr);
  g.box(cx - 5, 15, cz + 9, cx + 4, 17, cz + 10, qCopper);
  for (const [fx, fz, liq] of [
    [cx + 3, cz + 10, P.glassCeladon],
    [cx - 5, cz + 10, P.glassCobalt],
  ]) {
    g.box(fx - 3, 5, fz - 2, fx + 3, 6, fz + 3, qWalnut);
    g.box(fx - 2, 6, fz - 2, fx + 2, 12, fz + 2, liq, EMISSIVE_MAT);
    g.box(fx - 1, 12, fz - 1, fx + 1, 15, fz + 1, liq, EMISSIVE_MAT);
  }

  ensureSingleComponent(g, 28, 3, 18);
  return finish(id, g, ctx);
}

/**
 * 6. `c11_mch_honey_spin_extractor_vat` (蜂蜜离心摇机) — vs = 0.0076m
 */
function buildHoneySpinExtractorVat(id, ctx) {
  const g = grid(96, 118, 92, 0.0076);
  const cx = 48;
  const cz = 41;

  // Timber base platform & 3 splayed iron-bolted oak legs
  g.box(18, 0, 14, 78, 4, 82, P.oakDark);
  for (const [lx, lz] of [[cx - 21, cz - 18], [cx + 18, cz - 18], [cx - 2, cz + 20]]) {
    strand(g, [[lx, 4, lz], [cx + Math.sign(lx - cx) * 17, 28, cz + Math.sign(lz - cz) * 16]], P.oakBeam, 2);
    g.box(lx - 2, 4, lz - 2, lx + 2, 8, lz + 2, P.castIron);
  }
  stampCylinderAxis(g, cx, 0, cz, 'y', 25, 29, 20, P.oakDark, 15);

  // Cylindrical white-pine extractor drum bound with 3 copper hoops (y=29..81, r=18.5)
  lathe(g, cx, cz, [[29, 18.5], [32, 18.5]], P.oakHoney);
  stampCylinderAxis(g, cx, 0, cz, 'y', 32, 81, 18.5, P.whitePine, 15.5);
  for (const hy of [35, 56, 77]) {
    stampCylinderAxis(g, cx, 0, cz, 'y', hy, hy + 2, 19.2, P.copperBody, 16.5);
  }
  lathe(g, cx, cz, [[32, 15.5], [38, 15.5]], P.honeyAmber, EMISSIVE_MAT);

  // Internal 4-frame radial rotary brass-wire basket loaded with golden beeswax honeycomb frames!
  stampCylinderAxis(g, cx, 0, cz, 'y', 33, 95, 1.6, P.steelShaft);
  for (const wy of [40, 71]) {
    stampGearOrWheel(g, cx, wy, cz, 'y', 13, 11, 1, P.brassGear, P.brassGear);
  }
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    for (let r = 4; r <= 13; r += 1) {
      const fx = cx + Math.round(dx * r);
      const fz = cz + Math.round(dz * r);
      g.box(fx, 41, fz, fx, 70, fz, r === 4 || r === 13 ? P.beechPale : P.waxComb);
      if ((r + k) % 3 === 0) {
        g.box(fx, 44, fz, fx, 67, fz, P.honeyAmber, EMISSIVE_MAT);
      }
    }
  }

  // Half-closed semicircular oak lid + raised hinged lid leaf
  for (let z = cz - 18; z <= cz - 2; z += 1) {
    for (let x = cx - 18; x <= cx + 18; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 18.8) setP(g, x, 82, z, P.oakHoney);
    }
  }
  for (let h = 0; h <= 11; h += 1) {
    g.box(cx - 13, 83 + h, cz - 3 - Math.floor(h * 0.45), cx + 13, 84 + h, cz - 2 - Math.floor(h * 0.45), P.oakBeam);
  }

  // Overhead cast-iron gear bridge, exposed meshing brass bevel gears & wooden hand crank
  g.box(cx - 20, 82, cz - 2, cx + 20, 86, cz + 2, P.castIron);
  g.box(cx - 4, 86, cz - 3, cx + 4, 98, cz + 3, P.castIron);
  stampGearOrWheel(g, cx, 90, cz, 'y', 6, 2, 1, P.brassBright, P.brassGear, 8, P.brassBright);
  stampGearOrWheel(g, cx + 7, 95, cz, 'x', 7, 3, 1, P.brassGear, P.brassBright, 10, P.brassBright);
  g.box(cx + 7, 94, cz - 1, cx + 20, 96, cz + 1, P.steelShaft);
  g.box(cx + 19, 95, cz - 1, cx + 21, 109, cz + 1, P.wroughtIron);
  g.box(cx + 20, 107, cz - 1, cx + 30, 110, cz + 1, P.ashWood);

  // Bottom front brass honey-gate tap pouring golden honey stream into stoneware jar
  g.box(cx - 2, 32, cz + 17, cx + 2, 38, cz + 23, P.brassGear);
  g.box(cx + 1, 36, cz + 22, cx + 3, 44, cz + 24, P.brassBright);
  strand(g, [[cx, 32, cz + 22], [cx, 22, cz + 26], [cx, 15, cz + 27]], P.honeyAmber, 1, EMISSIVE_MAT);
  lathe(g, cx, cz + 27, [[4, 7.5], [12, 9], [18, 6.5], [21, 7.5]], P.terracottaTile);
  lathe(g, cx, cz + 27, [[15, 5.5], [18, 5.5]], P.honeyAmber, EMISSIVE_MAT);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/**
 * 7. `c11_mch_icehouse_pulley_hoist` (冰窖滑轮吊机) — vs = 0.0078m
 */
function buildIcehousePulleyHoist(id, ctx) {
  const g = grid(102, 126, 90, 0.0078);
  const cx = 50;
  const cz = 45;

  // Frost-stone & oak-curbed icehouse pit hatch frame bedded with golden pine sawdust
  g.box(10, 0, 12, 90, 7, 78, P.graniteDark);
  g.box(14, 7, 16, 86, 13, 74, P.oakDark);
  g.clearBox(22, 5, 24, 78, 14, 66);
  g.box(22, 5, 24, 78, 9, 66, P.sawdustGold);
  for (let i = 0; i <= 15; i += 1) {
    g.box(cx - 8, 9 + Math.floor(i * 0.9), 23 + i, cx + 8, 11 + Math.floor(i * 0.9), 25 + i, P.oakHoney);
  }
  g.box(15, 13, 18, 28, 23, 31, P.iceDeep);
  g.box(16, 22, 19, 27, 24, 30, P.sawdustGold);

  // Heavy iron-strapped timber A-frame sheerlegs derrick
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 29;
      const bz = cz + sz * 24;
      const tx = cx + sx * 6;
      const tz = cz + sz * 5;
      g.box(bx - 3, 7, bz - 3, bx + 3, 15, bz + 3, P.castIron);
      strand(g, [[bx, 14, bz], [tx, 112, tz]], P.oakBeam, 2);
    }
    const midX = cx + sx * 19;
    g.box(midX - 2, 56, cz - 16, midX + 2, 59, cz + 16, P.oakDark);
    strand(g, [[cx + sx * 26, 22, cz - 20], [cx + sx * 13, 74, cz + 12]], P.oakDark, 1);
  }
  g.box(cx - 12, 110, cz - 8, cx + 12, 117, cz + 8, P.castIron);
  g.box(cx - 3, 117, cz - 3, cx + 3, 121, cz + 3, P.brassGear);

  // Side geared hand-winch drum & ratchet wheel
  stampCylinderAxis(g, cx + 19, 41, 0, 'z', cz - 14, cz + 14, 4, P.oakHoney);
  stampGearOrWheel(g, cx + 19, 41, cz + 15, 'z', 7, 3, 1, P.brassGear, P.castIron, 10, P.brassBright);
  g.box(cx + 18, 40, cz + 17, cx + 31, 42, cz + 19, P.wroughtIron);
  g.box(cx + 29, 40, cz + 18, cx + 31, 42, cz + 26, P.ashWood);
  strand(g, [[cx + 19, 45, cz], [cx + 3, 105, cz]], P.hempRope, 1);

  // Dual brass fixed & movable pulley tackle blocks + taut multi-fall hemp ropes
  g.box(cx - 3, 98, cz - 4, cx + 3, 110, cz + 4, P.wroughtIron);
  stampGearOrWheel(g, cx, 103, cz, 'x', 5, 2, 1, P.brassBright, P.brassGear);
  g.box(cx - 3, 70, cz - 3, cx + 3, 81, cz + 3, P.wroughtIron);
  stampGearOrWheel(g, cx, 75, cz, 'x', 4, 2, 1, P.brassBright, P.brassGear);
  for (const dz of [-2, 2]) {
    strand(g, [[cx, 103, cz + dz], [cx, 75, cz + dz]], P.hempRope, 1);
  }

  // Self-locking forged-steel scissor eagle-claw ice tongs gripping translucent frost-blue square ice block!
  g.box(cx - 2, 63, cz - 2, cx + 2, 71, cz + 2, P.castIron);
  for (const s of [-1, 1]) {
    strand(g, [[cx, 65, cz], [cx + s * 12, 56, cz], [cx + s * 14, 43, cz], [cx + s * 10, 36, cz]], P.steelShaft, 1);
    g.box(cx + s * 8, 35, cz - 3, cx + s * 12, 38, cz + 3, P.steelBright);
  }
  g.box(cx - 10, 22, cz - 10, cx + 10, 47, cz + 10, P.iceDeep);
  g.box(cx - 8, 24, cz - 8, cx + 8, 45, cz + 8, P.iceCrystal, EMISSIVE_MAT);
  for (const ky of [30, 39]) {
    g.box(cx - 10, ky, cz - 10, cx + 10, ky, cz + 10, P.waterFoam, EMISSIVE_MAT);
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP C: 9 HEAVY WORKSHOP MACHINES (`0.0155m-0.0175m`, tight span >= 32x28x32)
 * ========================================================================== */

/**
 * 8. `c11_mch_water_drop_forge_hammer` (水力重落锻锤) — vs = 0.0175m
 */
function buildWaterDropForgeHammer(id, ctx) {
  const g = grid(144, 114, 92, 0.0175);
  const cz = 46;

  // Massive dressed-stone & iron-bolted oak shock-bed foundation (x=6..138, z=10..82)
  g.box(6, 0, 10, 138, 8, 82, P.graniteDark);
  g.box(10, 8, 14, 134, 16, 78, P.oakDark);
  for (let bx = 16; bx <= 128; bx += 22) {
    g.box(bx, 6, 12, bx + 3, 18, 80, P.castIron);
  }

  // Left drive machinery: spoked water-power drive wheel, heavy shaft & 4-lobe brass cam wiper drum (x=14..50)
  for (const sz of [20, 70]) {
    g.box(22, 16, sz, 34, 56, sz + 6, P.oakBeam);
    g.box(24, 54, sz, 32, 60, sz + 6, P.castIron);
  }
  stampCylinderAxis(g, 28, 54, 0, 'z', 8, 84, 4, P.steelShaft);
  // Large spoked wooden-and-iron drive wheel on rear flank (z=10..16)
  stampGearOrWheel(g, 28, 54, 12, 'z', 34, 29, 2, P.castIron, P.oakBeam, 16, P.oakHoney);
  // Central toothed brass 4-cam wiper drum lifting the hammer tail (z=42..50)
  stampCylinderAxis(g, 28, 54, 0, 'z', 38, 54, 12, P.bronzeDark);
  stampCylinderAxis(g, 28, 54, 0, 'z', 40, 52, 13, P.brassGear);
  for (const [dx, dy] of [
    [15, 0],
    [-15, 0],
    [0, 15],
    [0, -15],
  ]) {
    g.box(28 + dx - 3, 54 + dy - 3, 42, 28 + dx + 3, 54 + dy + 3, 50, P.brassBright);
  }

  // Center heavy A-frame hurst trunnion standards + overhead ashwood rebound spring beam (x=54..80)
  for (const sz of [24, 64]) {
    strand(g, [[54, 16, sz + 2], [66, 94, sz + 2]], P.oakDark, 4);
    strand(g, [[78, 16, sz + 2], [66, 94, sz + 2]], P.oakDark, 4);
    g.box(61, 56, sz - 1, 71, 66, sz + 5, P.castIron);
  }
  g.box(62, 90, 20, 70, 98, 72, P.oakDark);
  // Overhead elastic ashwood spring-rebound beam deflecting hammer upward for rapid blows
  g.box(48, 84, cz - 4, 116, 89, cz + 4, P.ashWood);
  g.box(62, 82, cz - 5, 70, 91, cz + 5, P.castIron);

  // Iron-banded ashwood helve hammer arm (x=36..118) + massive faceted steel drop-hammer tup!
  g.box(64, 59, 22, 68, 63, 70, P.steelShaft);
  for (let hx = 38; hx <= 114; hx += 1) {
    const hy = 58 + Math.round((hx - 66) * 0.12);
    g.box(hx, hy - 4, cz - 5, hx, hy + 4, cz + 5, P.oakHoney);
    if (hx % 14 === 0) {
      g.box(hx - 1, hy - 5, cz - 6, hx + 1, hy + 5, cz + 6, P.castIron);
    }
  }
  // Massive forged-steel striker tup head (x=104..120, y=42..68)
  g.box(104, 46, cz - 7, 120, 68, cz + 7, P.wroughtIron);
  g.box(106, 42, cz - 6, 118, 46, cz + 6, P.steelBright);

  // Right: iron-hooped oak anvil stump, stepped cast-iron anvil block, glowing steel billet & quench tub
  lathe(g, 112, cz, [[16, 15], [28, 14]], P.oakBeam);
  stampCylinderAxis(g, 112, 0, cz, 'y', 20, 22, 15.5, P.castIron, 13);
  g.box(101, 28, cz - 9, 123, 35, cz + 9, P.castIron);
  g.box(103, 35, cz - 7, 121, 39, cz + 7, P.steelShaft);
  // Glowing white-orange hot steel billet gripped on anvil by blacksmith tongs + scale tray
  g.box(106, 39, cz - 4, 120, 42, cz + 4, P.flameOrange, EMISSIVE_MAT);
  g.box(109, 40, cz - 2, 117, 42, cz + 2, P.flameCore, EMISSIVE_MAT);
  strand(g, [[118, 40, cz + 4], [126, 38, cz + 10], [130, 26, cz + 12], [130, 17, cz + 12]], P.wroughtIron, 1);

  // Integrated front-right blacksmith billet-staging & caliper bench (x = 98..128, z = 62..78, y = 17..42, clear sky above!)
  for (const lx of [99, 125]) {
    for (const lz of [63, 75]) {
      g.box(lx, 17, lz, lx + 2, 39, lz + 2, P.oakDark);
    }
  }
  g.box(98, 38, 62, 128, 40, 78, P.oakBeam);
  g.box(98, 41, 62, 128, 42, 78, P.steelShaft);

  // Side wooden quench bucket filled with water
  lathe(g, 86, 70, [[16, 7], [28, 8]], P.oakHoney);
  lathe(g, 86, 70, [[25, 6], [27, 6]], P.waterBlue);

  ensureSingleComponent(g, 72, 4, cz);
  return finish(id, g, ctx);
}

/**
 * 9. `c11_mch_twin_gear_bellows_forge` (双齿风箱熔炉) — vs = 0.0175m
 */
function buildTwinGearBellowsForge(id, ctx) {
  const g = grid(130, 120, 90, 0.0175);

  // Continuous basalt & oak hearth/machinery foundation platform (x=6..124, z=10..80)
  g.box(6, 0, 10, 124, 8, 80, P.basaltDeep);
  g.box(8, 8, 12, 66, 12, 78, P.basaltStone);
  g.box(67, 8, 14, 122, 11, 76, P.oakDark);

  // Left: arched refractory redbrick & basalt blacksmith forge hearth + pyramidal smoke hood (x=8..66)
  g.box(8, 12, 14, 64, 44, 76, P.redBrick);
  // Arched ash pit opening below hearth
  g.clearBox(24, 12, 54, 48, 26, 78);
  g.box(26, 12, 52, 46, 15, 66, P.coalChar);
  // Corner stone pilasters & thick hearth table rim
  for (const px of [8, 60]) {
    for (const pz of [14, 72]) {
      g.box(px, 12, pz, px + 4, 48, pz + 4, P.basaltStone);
    }
  }
  g.box(6, 42, 12, 66, 46, 78, P.basaltStone);
  // Recessed glowing coal bed & white-hot blast core
  g.box(16, 45, 24, 56, 48, 66, P.coalChar);
  g.ellipsoid(36, 49, 45, 14, 4, 13, P.emberRed, EMISSIVE_MAT);
  g.ellipsoid(38, 51, 45, 9, 3, 8, P.flameOrange, EMISSIVE_MAT);
  g.ellipsoid(40, 52, 45, 5, 2, 5, P.flameCore, EMISSIVE_MAT);

  // Corner wrought-iron hood columns, riveted pyramidal smoke hood & chimney stack (y=46..116)
  for (const [hx, hz] of [
    [10, 16],
    [60, 16],
    [10, 72],
    [60, 72],
  ]) {
    g.box(hx, 46, hz, hx + 3, 74, hz + 3, P.castIron);
  }
  for (let h = 0; h <= 24; h += 1) {
    const pad = Math.floor(h * 0.72);
    g.box(8 + pad, 74 + h, 14 + pad, 64 - pad, 75 + h, 76 - pad, h % 6 === 0 ? P.copperBody : P.castIron);
  }
  g.box(28, 98, 36, 44, 116, 54, P.castIron);
  g.box(26, 114, 34, 46, 117, 56, P.copperBody);

  // Side iron tool bar hanging forged tongs & cross-peen hammer on -X wall
  g.box(4, 36, 24, 7, 38, 66, P.castIron);
  for (const tz of [32, 46, 60]) {
    g.box(4, 18, tz, 5, 37, tz + 2, tz === 46 ? P.ashWood : P.wroughtIron);
    if (tz === 46) g.box(2, 16, 44, 7, 20, 49, P.steelShaft);
  }

  // Right: oak gear frame, meshing large/small brass cogwheels & twin stacked pleated cowhide bellows (x=68..122)
  for (const fz of [18, 70]) {
    g.box(70, 11, fz, 75, 76, fz + 4, P.oakBeam);
    g.box(112, 11, fz, 117, 76, fz + 4, P.oakBeam);
    g.box(70, 72, fz, 117, 76, fz + 4, P.oakDark);
  }

  // Twin stacked teardrop pleated leather bellows (lower y=22..40, upper y=48..66) feeding copper manifold!
  for (const [baseY, tilt] of [
    [22, 3],
    [50, -2],
  ]) {
    for (let bx = 68; bx <= 108; bx += 1) {
      const t = (bx - 68) / 40;
      const halfZ = Math.round(5 + t * 13);
      const topY = baseY + 11 + Math.round(t * (6 + tilt));
      // Bottom & top oak bellows boards
      g.box(bx, baseY, 45 - halfZ, bx, baseY + 2, 45 + halfZ, P.oakHoney);
      g.box(bx, topY, 45 - halfZ, bx, topY + 2, 45 + halfZ, P.oakHoney);
      // Pleated accordion cowhide ribs between boards
      for (let py = baseY + 3; py < topY; py += 1) {
        const pleat = py % 3 === 0 ? 1 : 0;
        g.box(bx, py, 45 - halfZ + pleat, bx, py, 45 + halfZ - pleat, py % 3 === 0 ? P.leatherDark : P.leatherHide);
      }
    }
    // Copper nozzle & manifold pipe feeding straight into forge tuyere!
    strand(g, [[68, baseY + 5, 45], [60, 45, 45]], P.copperBright, 3);
  }

  // Front meshing large brass master cogwheel + twin brass pinion gears & crank linkage (z=75..82)
  stampGearOrWheel(g, 96, 44, 77, 'z', 16, 11, 2, P.brassGear, P.castIron, 16, P.brassBright);
  stampGearOrWheel(g, 113, 60, 77, 'z', 8, 4, 2, P.brassBright, P.brassGear, 10, P.brassBright);
  stampGearOrWheel(g, 113, 28, 77, 'z', 8, 4, 2, P.brassBright, P.brassGear, 10, P.brassBright);
  g.box(95, 43, 72, 97, 45, 84, P.steelShaft);
  g.box(96, 43, 83, 110, 45, 85, P.wroughtIron);
  g.box(108, 43, 84, 110, 45, 89, P.ashWood);
  // Connecting crank-rods driving upper and lower bellows paddles
  strand(g, [[113, 60, 70], [106, 65, 56]], P.steelShaft, 1);
  strand(g, [[113, 28, 70], [106, 36, 56]], P.steelShaft, 1);

  ensureSingleComponent(g, 54, 4, 45);
  return finish(id, g, ctx);
}

/**
 * 10. `c11_mch_redbrick_glass_kiln` (红砖吹玻璃窑) — vs = 0.0175m
 */
function buildRedbrickGlassKiln(id, ctx) {
  const g = grid(126, 126, 106, 0.0175);
  const kx = 52;
  const kz = 44;

  // Firestone workshop hearth apron bridging beehive kiln, side annealing lehr & front marver bench
  g.box(8, 0, 10, 118, 7, 98, P.graniteDark);
  g.box(10, 7, 12, 116, 9, 96, P.brickPaving);

  // Domed refractory redbrick beehive glory-hole kiln bound with wrought-iron hoops (center x=52, z=44)
  lathe(
    g,
    kx,
    kz,
    [
      [9, 34],
      [48, 34],
      [64, 30],
      [78, 22],
      [90, 13],
      [118, 9],
      [122, 11],
    ],
    P.redBrick
  );
  // Wrought-iron tension hoops & turnbuckle lugs
  for (const [hy, hr] of [
    [18, 35],
    [38, 35],
    [56, 32.5],
    [72, 25.5],
    [104, 10],
  ]) {
    stampCylinderAxis(g, kx, 0, kz, 'y', hy, hy + 2, hr, P.castIron, hr - 2.2);
  }

  // Arched front glory-hole working port (+Z) glowing radiant molten gold-white inside!
  for (let dx = -12; dx <= 12; dx += 1) {
    const archTop = 44 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.85);
    g.clearBox(kx + dx, 28, kz + 8, kx + dx, archTop, kz + 38);
    g.box(kx + dx, archTop + 1, kz + 31, kx + dx, archTop + 3, kz + 36, P.kilnBrickDark);
  }
  // Internal melting pot brimming with blazing molten glass + refractory sill shelf
  lathe(g, kx, kz + 12, [[24, 14], [33, 15]], P.graphiteDark);
  g.ellipsoid(kx, 34, kz + 12, 12, 3, 12, P.flameOrange, EMISSIVE_MAT);
  g.ellipsoid(kx, 36, kz + 14, 9, 3, 9, P.moltenGold, EMISSIVE_MAT);
  g.ellipsoid(kx, 37, kz + 15, 6, 2, 6, P.flameCore, EMISSIVE_MAT);
  g.box(kx - 16, 25, kz + 30, kx + 16, 28, kz + 40, P.graniteLight);

  // Lower firebox stoke-door on -X flank
  g.clearBox(kx - 36, 11, kz - 7, kx - 22, 23, kz + 7);
  g.box(kx - 31, 11, kz - 6, kx - 22, 15, kz + 6, P.emberRed, EMISSIVE_MAT);

  // Right side: brick annealing lehr chamber (x=82..114, z=20..66) cooling emerald & cobalt blown vases!
  g.box(80, 9, 20, 114, 52, 66, P.kilnBrickDark);
  for (let z = 19; z <= 67; z += 1) {
    const vault = Math.round(8 * (1 - Math.pow((z - 43) / 25, 2)));
    g.box(80, 52, z, 114, 53 + Math.max(0, vault), z, P.redBrick);
  }
  g.clearBox(86, 22, 46, 108, 44, 68);
  g.box(86, 20, 44, 108, 22, 66, P.castIron);
  // Cooling blown-glass vessels inside annealing chamber
  lathe(g, 92, 55, [[22, 3], [29, 5], [35, 2], [38, 3]], P.glassCobalt, EMISSIVE_MAT);
  lathe(g, 102, 55, [[22, 3], [28, 4], [34, 2], [36, 3]], P.glassCeladon, EMISSIVE_MAT);

  // Front glassblower's iron blowpipe yoke + polished steel marver bench & long blowpipe with glowing parison!
  // Twin-fork iron yoke at z = 72
  g.box(kx - 3, 9, 70, kx + 3, 31, 73, P.castIron);
  g.box(kx - 7, 30, 70, kx - 5, 36, 73, P.castIron);
  g.box(kx + 5, 30, 70, kx + 7, 36, 73, P.castIron);
  // Steel marvering slab table on oak legs (x=34..92, z=78..94)
  for (const [lx, lz] of [
    [36, 79],
    [88, 79],
    [36, 91],
    [88, 91],
  ]) {
    g.box(lx, 9, lz, lx + 4, 26, lz + 4, P.oakDark);
  }
  g.box(34, 26, 78, 92, 29, 95, P.oakBeam);
  g.box(36, 29, 80, 72, 31, 93, P.steelBright);
  // Long steel blowpipe resting across marver bench & yoke into glory-hole with glowing molten glass gob!
  strand(g, [[kx, 34, 94], [kx, 33, 71], [kx, 34, 48]], P.steelShaft, 1);
  g.ellipsoid(kx, 34, 46, 5, 4, 6, P.flameOrange, EMISSIVE_MAT);
  g.ellipsoid(kx, 35, 45, 3, 3, 4, P.moltenGold, EMISSIVE_MAT);
  // Shaping jacks & finished emerald glass carafe on bench right end
  lathe(g, 82, 86, [[29, 4], [35, 5], [40, 2], [43, 3]], P.gemEmerald, EMISSIVE_MAT);

  ensureSingleComponent(g, kx, 4, 54);
  return finish(id, g, ctx);
}

/**
 * 11. c11_mch_leadscrew_precision_lathe (Leadscrew Precision Turning Lathe) -- vs = 0.0160m
 *     Quantized surface quads keeping LOD0 <= 90,000v & LOD1 <= 33,000v + integrated machinist gauge table shelf.
 */
function buildLeadscrewPrecisionLathe(id, ctx) {
  const g = grid(138, 96, 66, 0.016);
  const cz = 33;

  const qCast = qP1(P.castIron);
  const qWrought = qP1(P.wroughtIron);
  const qSteel = qP1(P.steelShaft);
  const qSteelBr = qP1(P.steelBright);
  const qBrass = qP1(P.brassGear);
  const qBrassBr = qP1(P.brassBright);
  const qBronze = qP1(P.bronzeDark);
  const qOak = qP1(P.oakBeam);
  const qWalnut = qP1(P.walnutRich);
  const qLeather = qP1(P.leatherHide);
  const qOil = qP1(P.quenchOil);

  // Splayed twin cast-iron cabinet legs spanning wide Z footprint (z = 6..60 -> 55 cells >= 32)
  for (const lx of [16, 114]) {
    g.box(lx - 6, 0, 6, lx + 8, 5, 60, qCast);
    for (const sz of [10, 52]) {
      strand(g, [[lx + 1, 5, sz], [lx + 1, 46, cz + (sz < cz ? -9 : 9)]], qCast, 4);
    }
    g.box(lx - 4, 22, 12, lx + 6, 26, 54, qWrought);
    g.box(lx - 5, 44, 18, lx + 7, 50, 48, qCast);
  }

  // Foot-treadle bar across front (z = 53..58), lower crank axle & spoked cast-iron flywheel + leather drive belt
  g.box(22, 6, 53, 110, 8, 58, qOak);
  for (const px of [28, 72, 104]) {
    g.box(px, 6, 46, px + 2, 8, 55, qWrought);
  }
  stampCylinderAxis(g, 0, 24, cz - 2, 'x', 16, 116, 2, qSteel);
  stampGearOrWheel(g, 34, 24, cz - 2, 'x', 17, 13, 2, qCast, qWrought);
  for (const bz of [cz - 15, cz + 11]) {
    strand(g, [[34, 24, bz], [34, 66, bz * 0.65 + cz * 0.35]], qLeather, 1);
  }

  // Full-length flanged chip & coolant pan + precision ground twin V-way lathe bed (x = 10..128)
  g.box(10, 47, 12, 128, 50, 54, qWrought);
  g.box(12, 49, 14, 126, 50, 52, qOil);
  // Integrated flat walnut machinist's caliper & gauge worktop deck on rear-right bed wing (x = 96..126, z = 12..20, y = 48..51)
  // Completely solid at y = 51 and 100% unobstructed above (y = 52..95 -> 0.70m clear headroom!)
  g.box(96, 48, 12, 126, 51, 20, qWalnut);

  for (const sx of [58, 66, 74, 82]) {
    g.box(sx, 50, 34, sx + 2, 51, 37, qBrassBr);
  }
  for (const wz of [22, 40]) {
    g.box(12, 50, wz, 126, 58, wz + 4, qCast);
    g.box(12, 58, wz + 1, 126, 60, wz + 3, qSteelBr);
  }
  for (let tx = 20; tx <= 120; tx += 16) {
    g.box(tx, 52, 26, tx + 3, 57, 40, qCast);
  }
  // Front trapezoidal brass leadscrew & feed rod running full length of bed (z = 46)
  stampCylinderAxis(g, 0, 54, 46, 'x', 14, 124, 1.6, qBrassBr);
  for (let x = 18; x <= 122; x += 6) {
    g.box(x, 53, 45, x + 1, 55, 47, qBrass);
  }

  // Left headstock casting (x = 12..47): 3-stepped cone pulley, meshing brass change-gears & 3-jaw scroll chuck
  g.box(14, 60, 19, 22, 78, 45, qCast);
  g.box(40, 60, 19, 47, 78, 45, qCast);
  stampCylinderAxis(g, 0, 70, cz, 'x', 10, 52, 3, qSteel);
  g.box(17, 79, cz - 1, 19, 83, cz + 1, P.brassBright, EMISSIVE_MAT);
  g.box(43, 79, cz - 1, 45, 83, cz + 1, P.brassBright, EMISSIVE_MAT);
  stampCylinderAxis(g, 0, 70, cz, 'x', 24, 28, 11, qBronze);
  stampCylinderAxis(g, 0, 70, cz, 'x', 29, 33, 9, qBrass);
  stampCylinderAxis(g, 0, 70, cz, 'x', 34, 38, 7, qBronze);
  stampGearOrWheel(g, 9, 70, cz, 'x', 8, 4, 1, qBrassBr, qBrass, 8, qBrassBr);
  stampGearOrWheel(g, 9, 59, cz + 8, 'x', 7, 3, 1, qBrass, qBrassBr, 8, qBrassBr);
  stampGearOrWheel(g, 9, 54, 46, 'x', 5, 2, 1, qBrassBr, qBrass, 6, qBrassBr);
  stampCylinderAxis(g, 0, 70, cz, 'x', 48, 54, 8, qSteel);
  for (const [jy, jz] of [
    [77, cz],
    [66, cz - 6],
    [66, cz + 6],
  ]) {
    g.box(52, jy - 2, jz - 2, 56, jy + 2, jz + 2, qSteelBr);
  }
  stampCylinderAxis(g, 0, 70, cz, 'x', 55, 76, 4, qBrass);
  stampCylinderAxis(g, 0, 70, cz, 'x', 77, 98, 2.6, P.brassBright, 0, EMISSIVE_MAT);

  // Center sliding carriage saddle, apron handwheels & toolpost cutting bit (x = 66..84)
  g.box(66, 59, 21, 84, 63, 50, qCast);
  g.box(67, 51, 45, 83, 60, 50, qWrought);
  stampGearOrWheel(g, 72, 55, 53, 'z', 5, 3, 1, qBrassBr, qCast);
  g.box(71, 54, 49, 73, 56, 54, qSteel);
  stampGearOrWheel(g, 79, 63, 55, 'z', 4, 2, 1, qBrassBr, qBrass);
  g.box(78, 62, 49, 80, 64, 56, qSteel);
  g.box(72, 63, 35, 81, 69, 46, qWrought);
  g.box(75, 69, 36, 78, 75, 42, qCast);
  g.box(75, 69, 33, 77, 71, 38, qSteelBr);

  // Right tailstock casting (z = 22..45, leaving rear walnut gauge shelf z = 12..20 100% clear!)
  g.box(102, 60, 22, 118, 73, 45, qCast);
  stampCylinderAxis(g, 0, 70, cz, 'x', 98, 121, 3, qSteelBr);
  g.box(109, 73, cz - 1, 111, 80, cz + 5, qBrass);
  stampGearOrWheel(g, 124, 70, cz, 'x', 6, 3, 1, qBrassBr, qCast);
  g.box(121, 69, cz - 1, 125, 71, cz + 1, qSteel);

  ensureSingleComponent(g, 68, 48, cz);
  return finish(id, g, ctx);
}

/**
 * 12. `c11_mch_quench_fume_hood_trough` (淬火导烟油槽) — vs = 0.0170m
 */
function buildQuenchFumeHoodTrough(id, ctx) {
  const g = grid(124, 126, 66, 0.017);

  // Dressed firestone plinth & riveted dual-chamber iron quench tank (x=10..114, z=8..58 -> 51 Z cells >= 32!)
  g.box(10, 0, 8, 114, 8, 58, P.graniteDark);
  g.box(12, 8, 10, 112, 34, 56, P.castIron);
  // Copper rivet straps & rolled iron top angle-curb
  for (const hy of [11, 22, 32]) {
    g.box(11, hy, 9, 113, hy + 2, 57, hy === 32 ? P.copperBody : P.wroughtIron);
  }
  // Hollow out left oil quench bay (x=16..54) & right cooling-water bay (x=70..108), framing a wide central steel blade-tempering deck (x=55..69)!
  g.clearBox(16, 12, 14, 54, 35, 52);
  g.clearBox(70, 12, 14, 108, 35, 52);
  g.box(55, 32, 14, 69, 35, 52, P.steelShaft);

  // Left bay: dark mineral quenching oil + glowing cherry-gold sword blade gripped by quench tongs!
  g.box(16, 12, 14, 54, 29, 52, P.quenchOil);
  // Glowing ripples around plunged hot sword blade
  g.ellipsoid(38, 29, 33, 8, 1, 5, P.flameOrange, EMISSIVE_MAT);
  // Forged greatsword blade & crossguard angled into oil bath + iron tongs resting across front curb
  for (let i = 0; i <= 22; i += 1) {
    const bx = 30 + Math.round(i * 0.5);
    const by = 22 + i;
    const mat = i < 11 ? P.flameOrange : i < 16 ? P.emberRed : P.steelBright;
    const chan = i < 16 ? EMISSIVE_MAT : 1;
    g.box(bx - 1, by, 31, bx + 1, by + 1, 35, mat, chan);
  }
  g.box(40, 44, 27, 43, 46, 39, P.brassBright);
  g.box(41, 46, 32, 44, 54, 34, P.leatherHide);
  strand(g, [[41, 42, 35], [41, 34, 56], [41, 28, 62]], P.wroughtIron, 1);

  // Right bay: clear cooling water + submerged serpentine copper heat-exchanger coil & front brass drain valve
  g.box(70, 12, 14, 108, 29, 52, P.waterBlue);
  for (let cx = 73; cx <= 102; cx += 8) {
    strand(g, [[cx, 31, 16], [cx + 4, 31, 48]], P.copperBright, 1);
  }
  g.box(86, 14, 56, 90, 18, 61, P.brassGear);
  g.box(85, 19, 59, 91, 20, 61, P.brassBright);

  // 4 heavy corner angle-iron columns supporting overhanging riveted-iron & copper fume exhaust hood (y=34..122)
  for (const [px, pz] of [
    [13, 11],
    [109, 11],
    [13, 53],
    [109, 53],
  ]) {
    g.box(px, 34, pz, px + 3, 74, pz + 3, P.wroughtIron);
    // Diagonal gusset brackets under hood skirt
    strand(g, [[px + 1, 62, pz + 1], [px + (px < 60 ? 10 : -10), 74, pz + 1]], P.castIron, 1);
  }
  // Overhanging hood apron (y=72..77, x=6..118, z=4..62) + stepped pyramidal riveted iron & copper hood
  g.box(6, 72, 4, 118, 76, 62, P.copperBody);
  for (let h = 0; h <= 24; h += 1) {
    const padX = Math.floor(h * 1.55);
    const padZ = Math.floor(h * 0.78);
    const mat = h % 6 === 0 ? P.copperBright : P.castIron;
    g.box(8 + padX, 77 + h, 6 + padZ, 116 - padX, 78 + h, 60 - padZ, mat);
  }
  // Upper cylindrical exhaust flue duct, damper handle & rain cap (y=101..123)
  lathe(g, 62, 33, [[101, 11], [118, 11]], P.castIron);
  stampCylinderAxis(g, 62, 0, 33, 'y', 108, 110, 12, P.copperBody, 9);
  g.box(62, 109, 33, 78, 110, 34, P.brassBright);
  lathe(g, 62, 33, [[121, 14], [124, 6]], P.copperBody);
  for (const s of [-9, 9]) {
    g.box(62 + s, 117, 32, 62 + s, 121, 34, P.wroughtIron);
  }

  // Side rack of tempering tongs & hardness test files on right column
  g.box(112, 52, 20, 116, 54, 46, P.brassGear);
  for (const fz of [25, 33, 41]) {
    g.box(115, 35, fz, 116, 53, fz + 2, fz === 33 ? P.steelBright : P.wroughtIron);
  }

  ensureSingleComponent(g, 62, 4, 33);
  return finish(id, g, ctx);
}

/**
 * 13. `c11_mch_copper_wire_drawbench` (铜丝拉拔绞机) — vs = 0.0165m
 */
function buildCopperWireDrawbench(id, ctx) {
  const g = grid(156, 86, 62, 0.0165);
  const cz = 31;

  // Heavy mortised H-frame English oak drawbench on 6 splayed legs with lower die-storage stretcher shelf
  for (const lx of [14, 76, 134]) {
    for (const [lzTop, lzBot] of [
      [18, 10],
      [42, 50],
    ]) {
      g.box(lx - 2, 0, lzBot - 2, lx + 4, 4, lzBot + 4, P.castIron);
      strand(g, [[lx + 1, 4, lzBot + 1], [lx + 1, 38, lzTop + 1]], P.oakDark, 3);
    }
    g.box(lx - 1, 16, 13, lx + 3, 20, 49, P.oakBeam);
  }
  g.box(14, 18, 22, 136, 20, 40, P.oakHoney);
  // Beeswax tallow lubrication pot & spare draw-die plates on lower shelf
  lathe(g, 56, 31, [[20, 5], [27, 6]], P.terracottaTile);
  lathe(g, 56, 31, [[26, 4], [27, 4]], P.waxComb);
  g.box(88, 20, 26, 102, 23, 36, P.steelShaft);

  // Twin thick oak drawbench bed beams with central chain guide slot (x=8..146, y=38..46)
  g.box(8, 38, 16, 146, 46, 27, P.oakBeam);
  g.box(8, 38, 35, 146, 46, 46, P.oakBeam);
  g.box(8, 38, 27, 146, 42, 35, P.oakDark);
  for (let bx = 12; bx <= 142; bx += 20) {
    g.box(bx, 39, 15, bx + 2, 45, 47, P.castIron);
  }

  // Left feed end (x=8..42): vertical spool stand with coiled raw red-copper rod & steel multi-bore draw-die plate!
  for (const sz of [19, 41]) {
    g.box(14, 46, sz, 18, 66, sz + 3, P.oakDark);
  }
  stampCylinderAxis(g, 16, 62, 0, 'z', 17, 45, 2, P.steelShaft);
  stampCylinderAxis(g, 16, 62, 0, 'z', 23, 39, 10, P.copperBody);
  for (let r = 24; r <= 38; r += 3) {
    stampCylinderAxis(g, 16, 62, 0, 'z', r, r + 1, 11, P.copperBright, 9);
  }
  // Heavy iron die-abutment cheeks & hardened-steel multi-bore draw die block at x=38..44
  g.box(37, 46, 17, 45, 62, 25, P.castIron);
  g.box(37, 46, 37, 45, 62, 45, P.castIron);
  g.box(39, 46, 23, 43, 60, 39, P.steelBright);
  for (const hz of [27, 31, 35]) {
    g.box(38, 53, hz, 44, 54, hz, P.castIron);
  }

  // Raw thick copper rod entering die (x=16..39) -> bright drawn fine copper wire (x=43..84) gripped by pincer carriage!
  strand(g, [[24, 56, cz], [39, 53, cz]], P.copperBody, 2);
  strand(g, [[43, 53, cz], [82, 52, cz]], P.copperBright, 1, EMISSIVE_MAT);

  // Forged-iron dog-pincer draw carriage (x=80..94) + heavy forged link draw-chain running to windlass drum!
  g.box(80, 43, 23, 94, 49, 39, P.castIron);
  strand(g, [[80, 52, cz - 1], [87, 53, cz - 4], [93, 50, cz - 1]], P.wroughtIron, 1);
  strand(g, [[80, 52, cz + 1], [87, 53, cz + 4], [93, 50, cz + 1]], P.wroughtIron, 1);
  for (let cx = 94; cx <= 126; cx += 4) {
    const odd = Math.floor((cx - 94) / 4) % 2 === 0;
    g.box(cx, odd ? 50 : 51, odd ? cz - 2 : cz - 1, cx + 3, odd ? 54 : 53, odd ? cz + 2 : cz + 1, P.wroughtIron);
  }

  // Right capstan winch end (x=122..150): iron-strapped standards, windlass drum, brass ratchet gear & 4-spoke star capstan!
  for (const sz of [16, 44]) {
    g.box(126, 46, sz, 134, 66, sz + 4, P.oakDark);
    g.box(127, 62, sz, 133, 67, sz + 4, P.castIron);
  }
  stampCylinderAxis(g, 130, 58, 0, 'z', 8, 56, 3, P.steelShaft);
  stampCylinderAxis(g, 130, 58, 0, 'z', 21, 41, 8, P.oakHoney);
  // Brass ratchet wheel & iron safety pawl on back flank
  stampGearOrWheel(g, 130, 58, 13, 'z', 11, 5, 1, P.brassGear, P.castIron, 12, P.brassBright);
  g.box(118, 62, 12, 126, 64, 14, P.wroughtIron);
  // Dramatic 4-spoke long ashwood star-capstan turnstile on front flank (z=52..57, spanning wide X & Y!)
  g.box(126, 54, 51, 134, 62, 57, P.castIron);
  strand(g, [[108, 36, 54], [152, 80, 54]], P.ashWood, 2);
  strand(g, [[108, 80, 54], [152, 36, 54]], P.ashWood, 2);

  ensureSingleComponent(g, 76, 18, cz);
  return finish(id, g, ctx);
}

/**
 * 14. `c11_mch_gem_cutting_water_bench` (宝石水轮磨台) — vs = 0.0155m
 */
function buildGemCuttingWaterBench(id, ctx) {
  const g = grid(106, 96, 66, 0.0155);

  // 4 mortised walnut legs, foot-treadle bar & lower splash-drain shelf (x=16..98, z=8..58 -> 51 Z cells >= 32!)
  for (const lx of [22, 92]) {
    for (const lz of [10, 52]) {
      g.box(lx, 0, lz, lx + 5, 48, lz + 5, P.walnutRich);
      g.box(lx - 1, 0, lz - 1, lx + 6, 3, lz + 6, P.brassGear);
    }
    g.box(lx, 14, 15, lx + 5, 18, 52, P.oakBeam);
  }
  g.box(22, 14, 18, 96, 17, 46, P.oakHoney);
  // Foot treadle pedal & lower horizontal drive pulley under bench
  g.box(36, 4, 48, 82, 6, 54, P.beechPale);
  g.box(38, 4, 38, 41, 6, 50, P.wroughtIron);
  stampCylinderAxis(g, 54, 0, 33, 'y', 17, 54, 2, P.steelShaft);
  stampGearOrWheel(g, 54, 24, 33, 'y', 11, 6, 1, P.brassGear, P.walnutRich);

  // Side copper-bladed miniature water-impulse wheel & belt drive housing on left flank (x=6..21)
  g.box(6, 0, 18, 23, 18, 48, P.graniteMid);
  g.box(9, 14, 21, 20, 18, 45, P.waterBlue);
  stampCylinderAxis(g, 0, 32, 33, 'x', 8, 25, 2, P.steelShaft);
  stampGearOrWheel(g, 13, 32, 33, 'x', 15, 11, 2, P.copperBody, P.oakBeam, 12, P.copperBright);
  // Gut drive belt linking side waterwheel shaft pulley to vertical lap spindle
  strand(g, [[23, 32, 33], [54, 24, 24]], P.hempRope, 1);
  strand(g, [[23, 32, 35], [54, 24, 42]], P.hempRope, 1);

  // Waterproof copper-lined walnut lapidary workbench top (x=18..98, y=48..55, z=8..58)
  g.box(18, 48, 8, 98, 53, 58, P.walnutRich);
  g.box(18, 53, 8, 98, 56, 11, P.oakBeam);
  g.box(18, 53, 55, 98, 56, 58, P.oakBeam);
  g.box(18, 53, 8, 21, 56, 58, P.oakBeam);
  g.box(95, 53, 8, 98, 56, 58, P.oakBeam);
  g.box(21, 53, 11, 95, 54, 55, P.copperBody);

  // Recessed circular splash pan & horizontal rotary copper/lead diamond-charged lap disc (center x=54, z=33)
  stampCylinderAxis(g, 54, 0, 33, 'y', 54, 60, 17, P.copperBright, 15);
  lathe(g, 54, 33, [[55, 14], [57, 14]], P.steelShaft);
  lathe(g, 54, 33, [[58, 13], [58, 9]], P.copperBright);
  lathe(g, 54, 33, [[58, 8], [59, 2]], P.brassBright);

  // Precision indexed brass quadrant jam-peg & dop-stick faceting an emerald crystal against the lap!
  lathe(g, 76, 36, [[54, 4], [74, 2], [77, 3]], P.brassGear);
  // Perforated brass index-angle quadrant arc
  for (let a = 0; a <= 12; a += 1) {
    const qx = 76 - Math.round(Math.sin((a / 12) * 1.2) * 8);
    const qy = 63 + Math.round(Math.cos((a / 12) * 1.2) * 8);
    g.box(qx, qy, 35, qx + 1, qy + 1, 37, P.brassBright);
  }
  // Angled brass dop-arm pressing glowing green emerald onto lap disc
  strand(g, [[76, 68, 36], [61, 60, 34]], P.brassBright, 1);
  g.ellipsoid(60, 59, 34, 3, 2, 3, P.gemEmerald, EMISSIVE_MAT);

  // Elevated swan-neck copper water-dripper cistern pot & cooling water thread (rear left, x=32, z=18)
  g.box(30, 54, 15, 33, 84, 18, P.wroughtIron);
  lathe(g, 36, 20, [[74, 6], [86, 7], [90, 5], [92, 6]], P.copperBody);
  strand(g, [[39, 75, 23], [48, 68, 29], [50, 59, 30]], P.waterFoam, 1, EMISSIVE_MAT);

  // Articulated brass jeweler's oil/lens lamp (rear right) + crimson velvet gem tray holding cut rubies & sapphires!
  g.box(84, 54, 16, 87, 78, 19, P.brassGear);
  strand(g, [[85, 78, 18], [72, 82, 26]], P.brassBright, 1);
  lathe(g, 70, 27, [[77, 5], [82, 2]], P.copperBright);
  g.ellipsoid(70, 76, 27, 3, 2, 3, P.flameCore, EMISSIVE_MAT);

  g.box(76, 54, 42, 93, 57, 53, P.oakDark);
  g.box(78, 57, 44, 91, 58, 51, P.silkCrimson);
  g.ellipsoid(81, 59, 47, 2, 2, 2, P.gemRuby, EMISSIVE_MAT);
  g.ellipsoid(85, 59, 48, 2, 2, 2, P.gemSapphire, EMISSIVE_MAT);
  g.ellipsoid(89, 59, 47, 2, 2, 2, P.gemEmerald, EMISSIVE_MAT);

  ensureSingleComponent(g, 54, 50, 33);
  return finish(id, g, ctx);
}

/**
 * 15. `c11_mch_sheet_metal_flattener` (金属板碾平辊) — vs = 0.0160m
 */
function buildSheetMetalFlattener(id, ctx) {
  const g = grid(108, 100, 68, 0.016);
  const cz = 34;

  // Heavy iron-strapped oak foundation bed timbers (x=14..96, z=10..58 -> 49 Z cells >= 32!)
  g.box(14, 0, 10, 96, 10, 58, P.oakDark);
  g.box(12, 2, 8, 98, 5, 60, P.castIron);
  for (const bx of [20, 54, 88]) {
    g.box(bx, 10, 12, bx + 4, 13, 56, P.wroughtIron);
  }

  // Twin ribbed cast-iron A-frame rolling-mill housings (left x=22..34, right x=76..88)
  for (const hx of [22, 76]) {
    g.box(hx, 10, 16, hx + 12, 78, 52, P.castIron);
    // Central roll-chock window & bronze journal bearing blocks
    g.clearBox(hx + 2, 26, 26, hx + 10, 66, 42);
    g.box(hx - 1, 10, 31, hx + 13, 76, 37, P.wroughtIron);
    g.box(hx + 2, 28, 27, hx + 10, 38, 41, P.bronzeDark);
    g.box(hx + 2, 50, 27, hx + 10, 60, 41, P.bronzeDark);
    g.box(hx - 2, 76, 22, hx + 14, 82, 46, P.castIron);
  }
  // Overhead tie-bars uniting left and right mill housings
  for (const tz of [20, 48]) {
    stampCylinderAxis(g, 0, 74, tz, 'x', 19, 91, 2, P.steelShaft);
  }

  // Three polished hardened-steel flattening & pinch rolls (x=20..90): twin lower rolls + heavy top pressure roll!
  stampCylinderAxis(g, 0, 34, cz - 5, 'x', 14, 90, 5.5, P.steelShaft);
  stampCylinderAxis(g, 0, 34, cz + 5, 'x', 14, 90, 5.5, P.steelShaft);
  stampCylinderAxis(g, 0, 48, cz, 'x', 12, 98, 7.2, P.steelBright);

  // Left flank (x=8..20): exposed meshing brass synchronizing spur gears!
  stampGearOrWheel(g, 13, 48, cz, 'x', 10, 5, 2, P.brassBright, P.brassGear, 12, P.brassBright);
  stampGearOrWheel(g, 13, 34, cz - 7, 'x', 7, 3, 2, P.brassGear, P.brassBright, 9, P.brassBright);
  stampGearOrWheel(g, 13, 34, cz + 7, 'x', 7, 3, 2, P.brassGear, P.brassBright, 9, P.brassBright);

  // Right flank (x=92..104): large spoked cast-iron master hand-crank flywheel & twin ashwood handles
  stampGearOrWheel(g, 96, 48, cz, 'x', 22, 18, 2, P.castIron, P.wroughtIron);
  g.box(98, 47, cz + 17, 105, 49, cz + 19, P.ashWood);
  g.box(98, 47, cz - 19, 105, 49, cz - 17, P.ashWood);

  // Twin top vertical brass screwdown spindles & spoked brass pressure-adjustment handwheels (y=82..97)
  for (const sx of [28, 82]) {
    lathe(g, sx, cz, [[60, 3], [94, 3]], P.brassGear);
    stampGearOrWheel(g, sx, 94, cz, 'y', 11, 8, 1, P.brassBright, P.brassGear);
    g.box(sx + 10, 95, cz - 1, sx + 12, 99, cz + 1, P.ashWood);
  }

  // Front & rear sheet-feed roller tables + wide gleaming golden-brass sheet being rolled mirror-flat!
  for (const [z0, z1] of [
    [6, 20],
    [48, 62],
  ]) {
    g.box(34, 37, z0, 37, 40, z1, P.wroughtIron);
    g.box(73, 37, z0, 76, 40, z1, P.wroughtIron);
    for (const sy of [10, 38]) {
      g.box(34, sy, z0 < 30 ? 7 : 59, 37, 39, z0 < 30 ? 10 : 62, P.wroughtIron);
      g.box(73, sy, z0 < 30 ? 7 : 59, 76, 39, z0 < 30 ? 10 : 62, P.wroughtIron);
    }
  }
  // Rear slightly wavy raw hammered copper-brass sheet curling into roll bite (z=6..34)
  for (let z = 6; z <= 34; z += 1) {
    const waveY = 40 + Math.round(Math.sin((34 - z) * 0.25) * (z < 26 ? 2 : 0));
    g.box(39, waveY, z, 71, waveY + 1, z, z % 4 === 0 ? P.copperBright : P.brassGear);
  }
  // Front crisp mirror-flat rolled golden-brass sheet emerging onto oak-backed exit gauge table (z=35..64, ySolid=41)
  g.box(37, 37, 48, 73, 39, 63, P.oakBeam);
  g.box(39, 40, 35, 71, 41, 64, P.brassBright, EMISSIVE_MAT);

  ensureSingleComponent(g, 55, 4, cz);
  return finish(id, g, ctx);
}

/**
 * 16. `c11_mch_two_tier_jacquard_loom` (双层木提花机) — vs = 0.0175m
 */
function buildTwoTierJacquardLoom(id, ctx) {
  const g = grid(128, 138, 100, 0.0175);

  // Base floor skids connecting all 4 main loom posts & front weaver's bench (x=14..114, z=8..94)
  g.box(18, 0, 8, 25, 5, 94, P.oakDark);
  g.box(98, 0, 8, 105, 5, 94, P.oakDark);
  g.box(18, 0, 10, 105, 4, 16, P.oakDark);
  g.box(18, 0, 68, 105, 4, 74, P.oakDark);
  g.box(18, 0, 82, 105, 4, 88, P.oakDark);

  // 4 tall mortised honey-beechwood corner posts rising to mid-tier & upper Jacquard superstructure (y=5..104)
  for (const px of [19, 99]) {
    for (const pz of [10, 68]) {
      g.box(px, 5, pz, px + 5, 104, pz + 5, P.beechPale);
    }
    // Lower, mid-tier breast/warp girts & upper cap rails
    g.box(px, 42, 10, px + 5, 47, 75, P.oakHoney);
    g.box(px, 98, 8, px + 5, 104, 76, P.oakHoney);
  }
  for (const gy of [42, 98]) {
    g.box(19, gy, 10, 104, gy + 5, 15, P.oakHoney);
    g.box(19, gy, 68, 104, gy + 5, 73, P.oakHoney);
  }

  // Upper Jacquard head-gantry (x=30..92, y=104..134, z=24..58) with needle-box, brass prism & lever arm!
  for (const gx of [32, 88]) {
    g.box(gx, 103, 26, gx + 4, 132, 30, P.oakBeam);
    g.box(gx, 103, 52, gx + 4, 132, 56, P.oakBeam);
    g.box(gx, 128, 24, gx + 4, 133, 58, P.oakDark);
  }
  g.box(32, 128, 26, 92, 133, 56, P.oakBeam);
  // Internal hook & needle matrix box + square brass card-turning cylinder on left side
  g.box(38, 108, 31, 86, 124, 51, P.walnutRich);
  relief(g, 40, 110, 51, 44, 12, P.brassGear);
  g.box(22, 114, 34, 38, 120, 48, P.brassBright);
  // Overhead rocker lever linked down to foot treadle
  strand(g, [[62, 133, 41], [108, 136, 41]], P.oakDark, 2);
  strand(g, [[106, 135, 41], [102, 12, 41]], P.hempRope, 1);

  // Cascading perforated wooden Jacquard punch-card chain draping down the left gantry flank (x=10..26)!
  drape(
    g,
    20,
    56,
    (u, v) => {
      const dropY = 117 - v;
      const swayX = 22 - Math.round(6 * Math.sin((v / 56) * Math.PI)) - (v % 6 === 0 ? 1 : 0);
      return [swayX, dropY, 31 + u];
    },
    (x, y, z) => ((y % 5 === 0 || (z + y) % 4 === 0) ? P.oakDark(x, y, z) : P.whitePine(x, y, z))
  );
  // Tie punch-card loop cleanly back into mid-tier card cradle at y=60
  g.box(14, 58, 29, 24, 62, 53, P.oakBeam);

  // Fanning bundle of taut linen harness cords descending from Jacquard hooks through comber-board to 4 heddle frames!
  g.box(34, 96, 33, 90, 98, 49, P.beechPale);
  for (let hx = 38; hx <= 86; hx += 6) {
    for (const hz of [36, 41, 46]) {
      strand(g, [[52 + Math.round((hx - 62) * 0.45), 108, 41], [hx, 97, hz], [hx, 64, hz]], P.hempRope);
    }
  }
  // 4 suspended wooden heddle shafts & swinging reed beater batten (z=34..54, y=46..68)
  for (const hz of [36, 41, 46]) {
    g.box(30, 62, hz, 94, 64, hz + 1, P.oakDark);
    g.box(30, 38, hz, 94, 40, hz + 1, P.oakDark);
  }
  // Pivoting overhead sley / reed beater batten at z=55
  g.box(24, 50, 54, 99, 98, 56, P.oakDark);
  g.clearBox(27, 56, 53, 96, 95, 57);
  for (let rx = 28; rx <= 94; rx += 3) {
    g.box(rx, 46, 55, rx, 55, 55, P.steelShaft);
  }

  // Rear wound silk warp beam (z=14) -> stretched warp threads -> rich crimson/indigo/gold brocade cloth -> front cloth roll (z=70)!
  stampCylinderAxis(g, 0, 46, 14, 'x', 24, 98, 6, P.silkIvory);
  stampGearOrWheel(g, 106, 46, 14, 'x', 8, 4, 1, P.brassGear, P.castIron, 10, P.brassBright);
  // Taut warp sheet & woven imperial brocade textile plane (y=49..50, z=16..70)
  for (let z = 16; z <= 70; z += 1) {
    for (let x = 28; x <= 95; x += 1) {
      let mat = (x + z) % 3 === 0 ? P.silkCrimson : P.silkIvory;
      if (z >= 52) {
        const motif = (Math.floor((x - 28) / 5) + Math.floor((z - 52) / 4)) % 4;
        mat = motif === 0 ? P.silkGold : motif === 1 ? P.silkCrimson : motif === 2 ? P.silkIndigo : P.silkIvory;
      }
      setP(g, x, 49, z, mat);
    }
  }
  // Woven brocade cloth draping down onto lower front cloth take-up roller (z=70, y=30..49)
  drape(g, 67, 19, (u, v) => [28 + u, 49 - v, 70], (x, y) => ((x + y) % 4 === 0 ? P.silkGold(x, y, 70) : P.silkCrimson(x, y, 70)));
  stampCylinderAxis(g, 0, 30, 69, 'x', 24, 98, 5, P.silkCrimson);
  stampGearOrWheel(g, 106, 30, 69, 'x', 7, 3, 1, P.brassBright, P.brassGear, 10, P.brassBright);

  // 6 wooden foot-treadle levers below heddles (y=5..12) linked up to heddle frames
  for (let t = 0; t < 6; t += 1) {
    const tx = 38 + t * 9;
    const lift = (t % 2) * 3;
    g.box(tx, 5 + lift, 20, tx + 4, 7 + lift, 62, P.beechPale);
    g.box(tx, 4, 16, tx + 4, 7, 21, P.oakDark);
    strand(g, [[tx + 2, 7 + lift, 41], [tx + 2, 38, 41]], P.hempRope);
  }

  // Front weaver's bench (z=78..92) connected via floor skids, with wooden boat-shuttle & gold bobbin!
  for (const bx of [30, 88]) {
    g.box(bx, 4, 80, bx + 5, 28, 90, P.oakBeam);
  }
  g.box(26, 28, 78, 96, 32, 92, P.beechPale);
  // Boat shuttle with gold thread bobbin resting on bench
  g.ellipsoid(62, 33, 84, 7, 2, 2, P.walnutRich);
  g.box(59, 34, 84, 65, 35, 84, P.silkGold);

  ensureSingleComponent(g, 21, 2, 40);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 V3 REGISTRY & ENTRY UPGRADER (16 Entries; Part 2 Untouched)
 * ========================================================================== */

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: round4(minX), y: round4(minY), z: round4(minZ) }),
      max: Object.freeze({ x: round4(maxX), y: round4(maxY), z: round4(maxZ) }),
    }),
  });
}

function la12WorkshopBuildingSpec(mod, span) {
  return {
    isLa12: true,
    span,
    minY: +(mod.spec.minY ?? -(mod.spec.grade * BLD_VS)).toFixed(5),
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: (id = mod.entryId, ctx = {}) => {
      const handle = mod.build(id, ctx);
      handle.groundOffsetY = 0;
      if (!handle.spec && mod.spec) handle.spec = mod.spec;
      if (!handle.facadePlan && mod.facadePlan) handle.facadePlan = mod.facadePlan;
      if (!handle.interiorMeta && mod.interiorMeta) handle.interiorMeta = mod.interiorMeta;
      return handle;
    },
  };
}

const PART1_BUILDING_SPECS = Object.freeze({
  c11_mch_twin_granite_stone_mill: la12WorkshopBuildingSpec(la12TwinGraniteStoneMill, [187, 163, 161]),
  c11_mch_fruitwood_cured_smokehouse: la12WorkshopBuildingSpec(la12FruitwoodCuredSmokehouse, [153, 203, 129]),
});

const PART1_OBJECT_SPECS = Object.freeze({
  // Group B: 5 Precision Guild & Workshop Props
  c11_mch_veinsilver_assay_crucible: {
    build: buildVeinsilverAssayCrucible,
    vs: 0.0076,
    span: [101, 77, 72],
  },
  c11_mch_mint_screw_coining_press: {
    build: buildMintScrewCoiningPress,
    vs: 0.008,
    span: [59, 66, 31],
  },
  c11_mch_alchemy_copper_still_tower: {
    build: buildAlchemyCopperStillTower,
    vs: 0.008,
    span: [58, 77, 30],
  },
  c11_mch_honey_spin_extractor_vat: {
    build: buildHoneySpinExtractorVat,
    vs: 0.0076,
    span: [61, 111, 69],
  },
  c11_mch_icehouse_pulley_hoist: {
    build: buildIcehousePulleyHoist,
    vs: 0.0078,
    span: [81, 122, 67],
  },

  // Group C: 9 Heavy Industrial Workshop Furnishings
  c11_mch_water_drop_forge_hammer: {
    build: buildWaterDropForgeHammer,
    vs: 0.0175,
    span: [139, 99, 77],
  },
  c11_mch_twin_gear_bellows_forge: {
    build: buildTwinGearBellowsForge,
    vs: 0.0175,
    span: [123, 118, 80],
  },
  c11_mch_redbrick_glass_kiln: {
    build: buildRedbrickGlassKiln,
    vs: 0.0175,
    span: [111, 123, 90],
  },
  c11_mch_leadscrew_precision_lathe: {
    build: buildLeadscrewPrecisionLathe,
    vs: 0.016,
    span: [121, 84, 55],
  },
  c11_mch_quench_fume_hood_trough: {
    build: buildQuenchFumeHoodTrough,
    vs: 0.017,
    span: [113, 125, 60],
  },
  c11_mch_copper_wire_drawbench: {
    build: buildCopperWireDrawbench,
    vs: 0.0165,
    span: [150, 83, 50],
  },
  c11_mch_gem_cutting_water_bench: {
    build: buildGemCuttingWaterBench,
    vs: 0.0155,
    span: [93, 93, 51],
  },
  c11_mch_sheet_metal_flattener: {
    build: buildSheetMetalFlattener,
    vs: 0.016,
    span: [95, 100, 59],
  },
  c11_mch_two_tier_jacquard_loom: {
    build: buildTwoTierJacquardLoom,
    vs: 0.0175,
    span: [97, 138, 90],
  },
});

function upgradeWorkshopBuildingEntry(entry, spec) {
  const [w, hTotal, d] = spec.span.map((n) => +(n * BLD_VS).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: round4(-w / 2), y: -BLD_SUBMERGED_M, z: round4(-d / 2) }),
    max: Object.freeze({ x: round4(w / 2), y: round4(hTotal - BLD_SUBMERGED_M), z: round4(d / 2) }),
  });

  const centerVX = (spec.minVX + spec.maxVX + 1) * 0.5;
  const centerVZ = (spec.minVZ + spec.maxVZ + 1) * 0.5;
  const mid = Math.floor((spec.a + spec.b) / 2);

  const westX = round4((spec.a - centerVX) * BLD_VS);
  const eastX = round4((spec.b + 1 - centerVX) * BLD_VS);
  const backZ = round4((spec.c - centerVZ) * BLD_VS);
  const frontZ = round4((spec.d + 1 - centerVZ) * BLD_VS);
  const doorX = round4((mid + 0.5 - centerVX) * BLD_VS);

  const wallT = 0.3125;
  const wallTopY = 5.75;
  const doorClearWidthM = 1.875; // 30 / 16 >= 1.8m
  const doorHalfM = doorClearWidthM * 0.5; // 0.9375m > 0.85m corridor probe!
  const doorClearHeightM = 2.375; // 38 / 16 >= 2.25m

  const colliders = Object.freeze([
    makeAabbCollider(`${entry.id}_col_back`, entry.id, 0, 'exterior_wall_back', westX, 0, backZ, eastX, wallTopY, backZ + wallT),
    makeAabbCollider(`${entry.id}_col_west`, entry.id, 0, 'exterior_wall_west', westX, 0, backZ + wallT, westX + wallT, wallTopY, frontZ - wallT),
    makeAabbCollider(`${entry.id}_col_east`, entry.id, 0, 'exterior_wall_east', eastX - wallT, 0, backZ + wallT, eastX, wallTopY, frontZ - wallT),
    makeAabbCollider(`${entry.id}_col_front_west`, entry.id, 0, 'exterior_wall_front_west', westX, 0, frontZ - wallT, doorX - doorHalfM, wallTopY, frontZ),
    makeAabbCollider(`${entry.id}_col_front_east`, entry.id, 0, 'exterior_wall_front_east', doorX + doorHalfM, 0, frontZ - wallT, eastX, wallTopY, frontZ),
    makeAabbCollider(`${entry.id}_col_front_lintel`, entry.id, 0, 'exterior_door_lintel', doorX - doorHalfM, doorClearHeightM, frontZ - wallT, doorX + doorHalfM, wallTopY, frontZ),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      ...entry.buildingMeta.portals[0],
      center: Object.freeze({ x: doorX, y: 1.1875, z: frontZ }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
    }),
    Object.freeze({
      ...entry.buildingMeta.portals[1],
      center: Object.freeze({ x: doorX, y: 1.1875, z: round4((backZ + frontZ) * 0.5) }),
    }),
  ]);

  const baseFloor = entry.buildingMeta.floors[0];
  const floors = Object.freeze([
    baseFloor,
    Object.freeze({
      ...baseFloor,
      id: baseFloor.id + 1,
      floorId: 1,
      bottomY: 2.8125,
      topY: 3.0,
    }),
  ]);

  const buildingMeta = Object.freeze({
    ...entry.buildingMeta,
    stories: 2,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return upgrade(entry, spec.build, BLD_VS, spec.span, {
    bounds,
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
  });
}

const W08_PART1_FURN_WORKTOP_SPECS = Object.freeze({
  c11_mch_leadscrew_precision_lathe: {
    // Solid walnut machinist gauge shelf x = 96..126, z = 12..20 at ySolid = 51
    rectsGrid: [[98, 124, 13, 19]],
    ySolid: 51,
  },
  c11_mch_copper_wire_drawbench: {
    // Solid oak drawbench bed beams x = 48..76, z = 36..45 and z = 17..26 at ySolid = 46 (between iron straps 32 & 72? Wait: strap at bx = 52! So use x = 55..70!)
    rectsGrid: [
      [55, 70, 36, 45],
      [55, 70, 17, 26],
    ],
    ySolid: 46,
  },
  c11_mch_gem_cutting_water_bench: {
    // Solid copper-lined walnut lapidary worktop x = 23..35, z = 34..53 at ySolid = 54
    rectsGrid: [[24, 34, 35, 53]],
    ySolid: 54,
  },
  c11_mch_quench_fume_hood_trough: {
    // Solid forged-steel central blade-tempering worktop x = 55..69, z = 14..52 at ySolid = 35 (0.612m clear under y=72 hood!)
    rectsGrid: [[56, 68, 16, 50]],
    ySolid: 35,
  },
  c11_mch_water_drop_forge_hammer: {
    // Solid steel-clad blacksmith billet-staging worktop x = 98..128, z = 62..78 at ySolid = 42
    rectsGrid: [[100, 126, 64, 76]],
    ySolid: 42,
  },
  c11_mch_sheet_metal_flattener: {
    // Solid rolled-sheet exit inspection table x = 39..71, z = 48..63 at ySolid = 41
    rectsGrid: [[41, 69, 50, 62]],
    ySolid: 41,
  },
  c11_mch_two_tier_jacquard_loom: {
    // Solid beechwood front weaver's bench wings flanking center boat shuttle at ySolid = 32
    rectsGrid: [
      [29, 51, 80, 90],
      [73, 93, 80, 90],
    ],
    ySolid: 32,
  },
});

const W08_PART1_META_CACHE = new Map();

function makePart1SocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);
  const ident = Math.abs(yawRad) < 1e-6;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: ident ? Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix: Object.freeze([cosYaw, 0, -sinYaw, 0, 0, 1, 0, 0, sinYaw, 0, cosYaw, 0, px, py, pz, 1]),
  });
}

function buildErgonomicFrontSocketsPart1(entry, w, d) {
  const baseSock = entry.interactionSockets?.[0];
  const actionBase = baseSock?.actionId || 'operate_workshop_machine';
  const rolePrefix = entry.furnishingMeta?.functionalSlotType || 'workbench_anvil';
  const xOff = round4(Math.min(0.28, w * 0.2));
  const contactZ0 = round4(d * 0.5 + 0.18);
  const approachZ0 = round4(d * 0.5 + 0.46);
  const exitZ0 = round4(d * 0.5 + 0.62);
  const contactZ1 = round4(d * 0.5 + 0.22);
  const approachZ1 = round4(d * 0.5 + 0.50);
  const exitZ1 = round4(d * 0.5 + 0.66);

  return Object.freeze([
    Object.freeze({
      id: `sock_${entry.id}_operator`,
      socketRole: `${rolePrefix}_operator`,
      entityId: entry.id,
      floorId: 0,
      actionId: actionBase,
      approachLocal: makePart1SocketTransform(`sock_${entry.id}_operator_approach`, { x: -xOff, y: 0, z: approachZ0 }, Math.PI),
      contactLocal: makePart1SocketTransform(`sock_${entry.id}_operator_contact`, { x: -xOff, y: 0, z: contactZ0 }, Math.PI),
      exitLocal: makePart1SocketTransform(`sock_${entry.id}_operator_exit`, { x: -xOff, y: 0, z: exitZ0 }, Math.PI),
      actorAnchor: 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.38,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `sock_${entry.id}_assistant`,
      socketRole: `${rolePrefix}_assistant`,
      entityId: entry.id,
      floorId: 0,
      actionId: `${actionBase}_inspect`,
      approachLocal: makePart1SocketTransform(`sock_${entry.id}_assistant_approach`, { x: xOff, y: 0, z: approachZ1 }, Math.PI),
      contactLocal: makePart1SocketTransform(`sock_${entry.id}_assistant_contact`, { x: xOff, y: 0, z: contactZ1 }, Math.PI),
      exitLocal: makePart1SocketTransform(`sock_${entry.id}_assistant_exit`, { x: xOff, y: 0, z: exitZ1 }, Math.PI),
      actorAnchor: 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.38,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function getMeasuredPart1Meta(id, oSpec) {
  if (W08_PART1_META_CACHE.has(id)) return W08_PART1_META_CACHE.get(id);
  let capturedGrid = null;
  const h = oSpec.build(id, {
    lodLevel: 0,
    inspectGrid: (g, name = 'root') => {
      if (name === 'root') capturedGrid = g;
    },
  });
  const g = capturedGrid;
  const vs = g.voxelSizeMeters;
  let ax = g.dimX;
  let bx = -1;
  let az = g.dimZ;
  let bz = -1;
  let ay = g.dimY;
  let by = -1;
  const S = g.dimX * g.dimZ;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / S);
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (z < az) az = z;
    if (z > bz) bz = z;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  h.dispose?.();
  const span = [bx - ax + 1, by - ay + 1, bz - az + 1];
  const cx = (ax + bx + 1) * 0.5;
  const cz = (az + bz + 1) * 0.5;
  const wt = W08_PART1_FURN_WORKTOP_SPECS[id];
  let surfaceTopY = null;
  let supportRects = null;
  if (wt) {
    surfaceTopY = +((wt.ySolid + 1 - ay) * vs).toFixed(5);
    supportRects = Object.freeze(
      wt.rectsGrid.map(([rx0, rx1, rz0, rz1]) =>
        Object.freeze({
          x: +(((rx0 + rx1 + 1) * 0.5 - cx) * vs).toFixed(6),
          z: +(((rz0 + rz1 + 1) * 0.5 - cz) * vs).toFixed(6),
          hx: +(((rx1 - rx0 + 1) * 0.5) * vs).toFixed(6),
          hz: +(((rz1 - rz0 + 1) * 0.5) * vs).toFixed(6),
        })
      )
    );
  }
  const meta = { vs, span, surfaceTopY, supportRects };
  W08_PART1_META_CACHE.set(id, meta);
  return meta;
}


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c11_mch_copper_wire_drawbench: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([94, 63, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0, z: -0.35 }), max: Object.freeze({ x: 0.94, y: 1.26, z: 0.35 }) }), oneArg: false }),
  c11_mch_gem_cutting_water_bench: Object.freeze({ mod: _atFwMod1, vs: 0.02, span: Object.freeze([76, 63, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0, z: -0.39 }), max: Object.freeze({ x: 0.76, y: 1.26, z: 0.39 }) }), oneArg: false }),
  c11_mch_leadscrew_precision_lathe: Object.freeze({ mod: _atFwMod2, vs: 0.02, span: Object.freeze([86, 59, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.86, y: 0, z: -0.29 }), max: Object.freeze({ x: 0.86, y: 1.18, z: 0.29 }) }), oneArg: false }),
  c11_mch_sheet_metal_flattener: Object.freeze({ mod: _atFwMod3, vs: 0.02, span: Object.freeze([60, 68, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0, z: -0.46 }), max: Object.freeze({ x: 0.6, y: 1.36, z: 0.46 }) }), oneArg: false }),
  c11_mch_two_tier_jacquard_loom: Object.freeze({ mod: _atFwMod4, vs: 0.02, span: Object.freeze([81, 107, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.81, y: 0, z: -0.52 }), max: Object.freeze({ x: 0.81, y: 2.14, z: 0.52 }) }), oneArg: false }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c11_mch_quench_fume_hood_trough: Object.freeze({ mod: _wtHmMod0, vs: 0.016, span: Object.freeze([103, 124, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0, z: -0.48 }), max: Object.freeze({ x: 0.824, y: 1.984, z: 0.48 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "mineral_oil_quench_pool", outlineXZ: Object.freeze([Object.freeze([-0.552, -0.272]), Object.freeze([0.52, -0.272]), Object.freeze([0.52, 0.256]), Object.freeze([-0.552, 0.256])]), bottomY: 0.288, levelY: 0.688, rimY: 0.768, waveM: 0.006 })]), flows: Object.freeze([]) }) }),
  c11_mch_redbrick_glass_kiln: Object.freeze({ mod: _wtHmMod1, vs: 0.02, span: Object.freeze([108, 132, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.88 }), max: Object.freeze({ x: 1.08, y: 2.64, z: 0.88 }) }) }),
  c11_mch_twin_gear_bellows_forge: Object.freeze({ mod: _wtHmMod2, vs: 0.02, span: Object.freeze([118, 132, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -1.18, y: 0, z: -0.74 }), max: Object.freeze({ x: 1.18, y: 2.64, z: 0.74 }) }) }),
  c11_mch_water_drop_forge_hammer: Object.freeze({ mod: _wtHmMod3, vs: 0.02, span: Object.freeze([120, 124, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0, z: -0.88 }), max: Object.freeze({ x: 1.2, y: 2.48, z: 0.88 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "forge_stone_quench_basin", outlineXZ: Object.freeze([Object.freeze([0.69, 0.25]), Object.freeze([1.03, 0.25]), Object.freeze([1.03, 0.63]), Object.freeze([0.69, 0.63])]), bottomY: 0.22, levelY: 0.42, rimY: 0.52, waveM: 0.008 })]), flows: Object.freeze([]) }) }),
});

export function upgradeArtisanWorkshopPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const bSpec = PART1_BUILDING_SPECS[entry.id];
  if (bSpec) {
    if (bSpec.isLa12) {
      const [w, hTotal, d] = bSpec.span.map((n) => +(n * BLD_VS).toFixed(5));
      const minY = bSpec.minY;
      const halfW = round4(w / 2);
      const halfD = round4(d / 2);
      const maxY = round4(hTotal + minY);
      const bounds = Object.freeze({
        min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
        max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
      });
      const doorW = bSpec.spec.doorW ?? 2;
      const doorH = bSpec.spec.doorH ?? 2.5;
      const wallT = 0.3125;
      const wallTopY = Math.min(maxY, 5.75);
      const doorHalfM = doorW * 0.5;
      const colliders = Object.freeze([
        makeAabbCollider(`${entry.id}_col_plinth`, entry.id, 0, 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
        makeAabbCollider(`${entry.id}_col_back`, entry.id, 0, 'exterior_wall_back', -halfW, 0, -halfD, halfW, wallTopY, -halfD + wallT),
        makeAabbCollider(`${entry.id}_col_west`, entry.id, 0, 'exterior_wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTopY, halfD - wallT),
        makeAabbCollider(`${entry.id}_col_east`, entry.id, 0, 'exterior_wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallTopY, halfD - wallT),
        makeAabbCollider(`${entry.id}_col_front_west`, entry.id, 0, 'exterior_wall_front_west', -halfW, 0, halfD - wallT, -doorHalfM, wallTopY, halfD),
        makeAabbCollider(`${entry.id}_col_front_east`, entry.id, 0, 'exterior_wall_front_east', doorHalfM, 0, halfD - wallT, halfW, wallTopY, halfD),
        makeAabbCollider(`${entry.id}_col_front_lintel`, entry.id, 0, 'exterior_door_lintel', -doorHalfM, doorH, halfD - wallT, doorHalfM, wallTopY, halfD),
      ]);
      const portals = Object.freeze(
        entry.buildingMeta.portals.map((p, idx) =>
          Object.freeze({
            ...p,
            center: Object.freeze({ x: 0, y: round4(doorH * 0.5), z: idx === 0 ? halfD : 0 }),
            ...(idx === 0 ? { width: doorW, height: doorH, thresholdY: 0 } : {}),
          })
        )
      );
      const buildingMeta = Object.freeze({
        ...entry.buildingMeta,
        stories: 2,
        doorClearWidthM: doorW,
        doorClearHeightM: doorH,
        colliders,
        portals,
        zeroFloatingVoxelsVerified: true,
      });
      const foundationMeta = Object.freeze({
        plinthDepthM: round4(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      });
      return upgrade(entry, bSpec.build, BLD_VS, bSpec.span, {
        bounds,
        colliders,
        buildingMeta,
        foundationMeta,
        allowSubmergedBelowZero: true,
        interiorMode: 'procedural',
        spec: bSpec.spec,
        facadePlan: bSpec.facadePlan,
        interiorMeta: bSpec.interiorMeta,
      });
    }
    const upgradedBld = upgradeWorkshopBuildingEntry(entry, bSpec);
    const isSmokehouse = entry.id === 'c11_mch_fruitwood_cured_smokehouse';
    return Object.freeze({
      ...upgradedBld,
      interiorMode: 'procedural',
      shellSpec: isSmokehouse ? SMOKEHOUSE_SHELL_SPEC : STONE_MILL_SHELL_SPEC,
      foundationMeta: isSmokehouse ? SMOKEHOUSE_FOUNDATION_META : STONE_MILL_FOUNDATION_META,
    });
  }
  const oSpec = PART1_OBJECT_SPECS[entry.id];
  if (oSpec) {
    if (entry.id === 'c11_mch_alchemy_copper_still_tower' || entry.id === 'c11_mch_mint_screw_coining_press') {
      const m = getMeasuredPart1Meta(entry.id, oSpec);
      return upgrade(entry, oSpec.build, m.vs, m.span);
    }
    if (entry.id === 'c11_mch_redbrick_glass_kiln' || entry.id === 'c11_mch_twin_gear_bellows_forge') {
      const m = getMeasuredPart1Meta(entry.id, oSpec);
      const base = upgrade(entry, oSpec.build, m.vs, m.span);
      const w = +(base.bounds.max.x - base.bounds.min.x).toFixed(5);
      const d = +(base.bounds.max.z - base.bounds.min.z).toFixed(5);
      const interactionSockets = buildErgonomicFrontSocketsPart1(base, w, d);
      return Object.freeze({
        ...base,
        interactionSockets,
        furnishingMeta: Object.freeze({ ...base.furnishingMeta, interactionSockets }),
      });
    }
    if (W08_PART1_FURN_WORKTOP_SPECS[entry.id]) {
      const m = getMeasuredPart1Meta(entry.id, oSpec);
      const base = upgrade(entry, oSpec.build, m.vs, m.span);
      const w = +(base.bounds.max.x - base.bounds.min.x).toFixed(5);
      const d = +(base.bounds.max.z - base.bounds.min.z).toFixed(5);
      const interactionSockets = buildErgonomicFrontSocketsPart1(base, w, d);
      const supportSurface = Object.freeze({
        surfaceTopY: m.surfaceTopY,
        clearHeight: 0.28,
        rectangles: m.supportRects,
      });
      const furnishingMeta = Object.freeze({
        ...base.furnishingMeta,
        interactionSockets,
        supportsClutter: true,
        surfaceTopY: m.surfaceTopY,
        supportRects: m.supportRects,
        supportSurface,
      });
      return Object.freeze({
        ...base,
        interactionSockets,
        furnishingMeta,
      });
    }
    return upgrade(entry, oSpec.build, oSpec.vs, oSpec.span);
  }
  return entry;
}

export const ARTISAN_WORKSHOP_PART1_IDS = Object.freeze([
  ...Object.keys(PART1_BUILDING_SPECS),
  ...Object.keys(PART1_OBJECT_SPECS),
]);
