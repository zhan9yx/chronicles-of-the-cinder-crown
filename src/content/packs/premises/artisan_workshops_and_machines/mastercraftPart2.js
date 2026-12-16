/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 08 Carbon-05 (Part 2 / 2 -> Full-Pack 32/32 Closeout):
 * `pack_c11_artisan_workshops_and_machines` (`domain: 'premises'`).
 *
 * Implements the remaining 16 bespoke V3 Mastercraft artisan machines & horological mechanisms
 * while preserving `mastercraftPart1.js` (first 16 entries) 100% intact:
 *   Group A - 15 Artisan Textile, Printing, Papermaking, Luthier, Sawmill, Tanning, Tailoring,
 *             Pottery, Winemaking, Malting, Oil-Milling, Sugar-Crushing, Dairy & Spice Machines
 *             (`furnishings_and_interiors`, `vs = 0.014m - 0.019m`, tight span >= 32x28x32):
 *      1. `c11_mch_treadle_shuttle_loom`
 *      2. `c11_mch_four_vat_stepped_dyeworks`
 *      3. `c11_mch_movable_lead_type_press`
 *      4. `c11_mch_bamboo_screen_paper_vat`
 *      5. `c11_mch_luthier_steam_rib_bender`
 *      6. `c11_mch_water_driven_rip_sawmill`
 *      7. `c11_mch_leather_tanning_tumbler`
 *      8. `c11_mch_tailor_steam_press_board`
 *      9. `c11_mch_pottery_kick_throw_wheel`
 *     10. `c11_mch_oak_screw_wine_press`
 *     11. `c11_mch_malt_roast_stir_kiln`
 *     12. `c11_mch_olive_stone_edge_press`
 *     13. `c11_mch_cane_iron_roller_crusher`
 *     14. `c11_mch_hand_crank_butter_churn`
 *     15. `c11_mch_spice_wind_winnow_sifter`
 *   Group B - 1 Monumental Clockwork Pinned-Barrel Carillon Chime Calibrator
 *             (`vehicles_ships_and_mechanisms`, `vs = 0.032m`, tight span >= 42x36x64):
 *     16. `c11_mch_clockwork_chime_calibrator`
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_01_bamboo_screen_paper_vat.js';
import * as _atFwMod1 from './at4_01_cane_iron_roller_crusher.js';
import * as _atFwMod2 from './at4_01_four_vat_stepped_dyeworks.js';
import * as _atFwMod3 from './at4_01_leather_tanning_tumbler.js';
import * as _atFwMod4 from './at4_02_luthier_steam_rib_bender.js';
import * as _atFwMod5 from './at4_02_movable_lead_type_press.js';
import * as _atFwMod6 from './at4_02_oak_screw_wine_press.js';
import * as _atFwMod7 from './at4_02_olive_stone_edge_press.js';
import * as _atFwMod8 from './at4_02_pottery_kick_throw_wheel.js';
import * as _atFwMod9 from './at4_02_spice_wind_winnow_sifter.js';
import * as _atFwMod10 from './at4_03_treadle_shuttle_loom.js';
import * as _atFwMod11 from './at4_03_water_driven_rip_sawmill.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_01_malt_roast_kiln.js';

const EMISSIVE_MAT = 'emissive_glow';

const P = Object.freeze({
  // Masonry, stone, millstones & brick
  graniteLight: paint('ashlar', 0xa8a296),
  graniteMid: paint('ashlar', 0x837d73),
  graniteDark: paint('ashlar', 0x5c5851),
  bluestone: paint('ashlar', 0x58626e),
  basaltDeep: paint('ashlar', 0x333740),
  redBrick: paint('ashlar', 0x9c422c),
  kilnBrickDark: paint('ashlar', 0x6e2b1c),
  flagPaving: paint('tile', 0x777268),
  darkPaving: paint('tile', 0x484b54),
  marbleSlab: paint('plaster', 0xe5dfd2),

  // Hardwoods, bamboo, fibers & leather
  oakDark: paint('timber', 0x472d1b),
  oakBeam: paint('timber', 0x6b4429),
  oakHoney: paint('timber', 0x9c6a3e),
  redOak: paint('timber', 0x7e4227),
  beechPale: paint('timber', 0xc49a66),
  walnutRich: paint('timber', 0x53331f),
  whitePine: paint('timber', 0xd8b887),
  spruceTone: paint('timber', 0xe4c998),
  cypressWood: paint('timber', 0xb68d58),
  bambooGreen: paint('timber', 0x6f8f44),
  bambooAged: paint('timber', 0xb9a25c),
  barkRough: paint('fur', 0x4a3221),
  logEndgrain: paint('endgrain', 0xc89256),
  hempRope: paint('thatch', 0xcfb47c),
  sawdustGold: paint('thatch', 0xdfb965),
  burlapSack: paint('thatch', 0xb29160),
  rattanWeave: paint('thatch', 0xc29b59),
  leatherRusset: paint('fur', 0x7c4324),
  leatherTan: paint('fur', 0xa36339),
  leatherDark: paint('fur', 0x4a2817),

  // Forged iron, steel, lead, brass, bronze & copper
  castIron: paint('metal', 0x282c34),
  wroughtIron: paint('metal', 0x3f4552),
  leadType: paint('metal', 0x565e6b),
  steelShaft: paint('metal', 0x737d8c),
  steelBright: paint('metal', 0xaab5c4),
  brassGear: paint('metal', 0xd49f38),
  brassBright: paint('metal', 0xefc659),
  bronzeBell: paint('metal', 0x8c6632),
  bronzePatina: paint('tile', 0x4c7e70),
  copperBody: paint('metal', 0xb85a30),
  copperBright: paint('metal', 0xde7b49),

  // Textiles, dyes, pulp, ceramics, brewing, oil, cane, dairy & fire
  linenRaw: paint('silk', 0xeee6d4),
  feltWhite: paint('plaster', 0xf3efe6),
  paperPulp: paint('plaster', 0xf6f3ea),
  parchment: paint('plaster', 0xe6d7b8),
  silkCrimson: paint('silk', 0xb92632),
  silkSaffron: paint('silk', 0xe59f28),
  silkIndigo: paint('silk', 0x26488c),
  silkEmerald: paint('silk', 0x2b8753),
  silkViolet: paint('silk', 0x6b3b9e),
  dyeCrimson: paint('glaze', 0xa81f2b),
  dyeSaffron: paint('glaze', 0xd98e1e),
  dyeIndigo: paint('glaze', 0x1e3b78),
  dyeEmerald: paint('glaze', 0x237347),
  tanninLiquor: paint('glaze', 0x5e341c),
  clayWet: paint('glaze', 0xa35c3b),
  terracottaJar: paint('glaze', 0xb55735),
  waterBlue: paint('glaze', 0x3682ad),
  steamPlume: paint('plaster', 0xeef5fa),
  emberRed: paint('glaze', 0xd13119),
  flameOrange: paint('glaze', 0xf5781f),
  flameCore: paint('glaze', 0xfff29e),
  grapeMust: paint('glaze', 0x6b1933),
  wineRuby: paint('glaze', 0x8f1d3f),
  maltGold: paint('thatch', 0xc98c32),
  maltRoast: paint('thatch', 0x875123),
  oliveGreen: paint('glaze', 0x6b8530),
  oliveDark: paint('glaze', 0x42384a),
  oliveOilGold: paint('glaze', 0xdca926),
  caneGreen: paint('timber', 0x75ad42),
  canePurple: paint('timber', 0x6b3a54),
  caneJuice: paint('glaze', 0xd8c86a),
  butterGold: paint('plaster', 0xf6d865),
  creamWhite: paint('glaze', 0xfaf3df),
  spicePepper: paint('thatch', 0x4c3b30),
  spiceChili: paint('glaze', 0xc23321),
});

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function setP(g, x, y, z, mat, chan = 1) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, chan);
}

/**
 * Guarantees a single 6-connected voxel component rooted at `(seedX, seedY, seedZ)`.
 * Always invoke BEFORE `drape()` so cloth/paper samples remain 100% intact.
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
    for (let y = 0; y < Math.min(Y, 32); y += 1) {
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
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      q[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      q[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      q[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      q[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      q[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      q[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/**
 * Stamps a solid or spoked mechanical wheel / toothed gear along X, Y, or Z axis.
 */
function stampWheelOrGear(
  g,
  cx,
  cy,
  cz,
  axis,
  rOuter,
  rInner,
  halfThick,
  rimMat,
  spokeMat,
  toothCount = 0,
  toothMat = rimMat
) {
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
 * Stamps a round drum, shaft, or roller along the X, Y, or Z axis.
 */
function stampDrumAxis(g, cx, cy, cz, axis, len0, len1, radius, mat, hollowInnerR = 0, chan = 1) {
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

/* ==========================================================================
 * GROUP A: 15 ARTISAN WORKSHOP MACHINES (`furnishings_and_interiors`)
 * ========================================================================== */

/**
 * 1. 脚踏飞梭织机 (`c11_mch_treadle_shuttle_loom`) — vs = 0.017m
 * ~1.95m x 1.75m x 1.53m: Red-oak 4-post diagonally braced handloom, wound warp/cloth rollers,
 * diamond-twill woven woollen cloth plane, multi-shaft heddle frames, overhead fly-shuttle beater,
 * 4 beechwood foot treadles, and weaver's bench with shuttle trough.
 */
export function buildTreadleShuttleLoom(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(122, 108, 96, vs);

  // Heavy dark-oak floor skids uniting loom posts & front weaver's bench (x = 8..114, z = 6..90)
  g.box(14, 0, 6, 21, 5, 90, P.oakDark);
  g.box(101, 0, 6, 108, 5, 90, P.oakDark);
  g.box(14, 0, 10, 108, 4, 16, P.oakDark);
  g.box(14, 0, 64, 108, 4, 70, P.oakDark);
  g.box(14, 0, 79, 108, 5, 85, P.oakDark);

  // 4 stout red-oak corner posts with diagonal knee braces & side breast/warp rails (y = 5..98)
  for (const px of [15, 102]) {
    for (const pz of [10, 64]) {
      g.box(px, 5, pz, px + 5, 98, pz + 5, P.redOak);
    }
    g.box(px, 44, 10, px + 5, 49, 71, P.oakHoney);
    g.box(px, 93, 8, px + 5, 98, 72, P.redOak);
    strand(g, [[px + 2, 16, 15], [px + 2, 44, 34]], P.oakBeam, 1.8);
    strand(g, [[px + 2, 16, 64], [px + 2, 44, 45]], P.oakBeam, 1.8);
  }
  g.box(15, 94, 10, 107, 98, 15, P.redOak);
  g.box(15, 94, 64, 107, 98, 69, P.redOak);
  // Overhead harness castle cap beam (z = 34..46, y = 98..103) with wooden pulley sheaves
  g.box(12, 98, 35, 110, 103, 45, P.oakDark);
  for (const sx of [34, 61, 88]) {
    stampWheelOrGear(g, sx, 96, 38, 'z', 4, 2, 1, P.brassGear, P.oakHoney);
    stampWheelOrGear(g, sx, 96, 42, 'z', 4, 2, 1, P.brassGear, P.oakHoney);
  }

  // Rear wound indigo-and-ivory warp beam (z = 13, y = 46) & brass tension ratchet
  stampDrumAxis(g, 0, 46, 13, 'x', 21, 101, 6.2, P.linenRaw);
  stampDrumAxis(g, 0, 46, 13, 'x', 24, 98, 6.5, P.silkIndigo);
  stampWheelOrGear(g, 110, 46, 13, 'x', 8, 4, 1, P.brassGear, P.castIron, 10, P.brassBright);

  // 4 suspended beechwood heddle frames (z = 34, 37, 41, 44) & cordage
  for (let h = 0; h < 4; h += 1) {
    const hz = 34 + h * 3;
    const lift = (h % 2) * 3;
    g.box(24, 60 + lift, hz, 98, 62 + lift, hz + 1, P.beechPale);
    g.box(24, 36 + lift, hz, 98, 38 + lift, hz + 1, P.beechPale);
    for (let wx = 28; wx <= 94; wx += 4) {
      g.box(wx, 38 + lift, hz, wx, 60 + lift, hz, P.hempRope);
    }
    strand(g, [[38, 62 + lift, hz], [38, 96, hz]], P.hempRope);
    strand(g, [[84, 62 + lift, hz], [84, 96, hz]], P.hempRope);
  }

  // Pivoting overhead sley beater with steel reed & wide fly-shuttle boxes on both wings (x = 8..114, z = 53..56)
  for (const sx of [22, 99]) {
    strand(g, [[sx, 94, 52], [sx, 48, 54]], P.oakBeam, 1.5);
  }
  g.box(8, 45, 53, 114, 48, 57, P.beechPale); // fly-shuttle raceboard extending into side shuttle boxes!
  g.box(8, 48, 52, 22, 53, 57, P.walnutRich); // left shuttle box
  g.box(100, 48, 52, 114, 53, 57, P.walnutRich); // right shuttle box
  g.box(22, 56, 53, 100, 59, 56, P.oakDark);
  for (let rx = 25; rx <= 97; rx += 3) {
    g.box(rx, 48, 54, rx, 56, 54, P.steelBright);
  }
  // Weaver's central fly-shuttle jerk-cord handle hanging above breast beam
  strand(g, [[14, 51, 55], [61, 67, 61], [108, 51, 55]], P.hempRope, 0.9);
  g.ellipsoid(61, 64, 62, 2.2, 3.5, 2.2, P.redOak);

  // Taut warp yarn & crisp diamond-twill woven woollen cloth plane (y = 49, z = 15..68)
  for (let z = 15; z <= 68; z += 1) {
    for (let x = 24; x <= 98; x += 1) {
      let mat = x % 3 === 0 ? P.linenRaw : P.silkIndigo;
      if (z >= 54) {
        const dx = Math.abs(((x - 24) % 10) - 5);
        const dz = Math.abs(((z - 54) % 10) - 5);
        const d = dx + dz;
        mat = d === 5 ? P.silkSaffron : d === 2 ? P.silkCrimson : d < 5 ? P.silkIndigo : P.linenRaw;
      }
      setP(g, x, 49, z, mat);
    }
  }
  // Lower front cloth take-up roller (z = 67, y = 30)
  stampDrumAxis(g, 0, 30, 67, 'x', 21, 101, 5.2, P.silkIndigo);
  stampWheelOrGear(g, 110, 30, 67, 'x', 7, 3, 1, P.brassBright, P.brassGear, 10, P.brassBright);

  // 4 beechwood foot treadles pivoted at rear bar (y = 5..12, z = 16..62)
  for (let t = 0; t < 4; t += 1) {
    const tx = 44 + t * 10;
    const lift = (t % 2) * 3;
    g.box(tx, 5 + lift, 18, tx + 5, 7 + lift, 60, P.beechPale);
    g.box(tx, 4, 14, tx + 5, 7, 19, P.oakDark);
    strand(g, [[tx + 2, 7 + lift, 38], [tx + 2, 37, 34 + t * 3]], P.hempRope);
  }

  // Front weaver's bench with carved side shuttle-trough & brass-tipped walnut flying shuttles (z = 75..89)
  for (const bx of [26, 92]) {
    g.box(bx, 5, 77, bx + 5, 28, 87, P.redOak);
  }
  g.box(22, 28, 75, 100, 32, 89, P.oakHoney);
  // Carved shuttle pocket on right side of bench + spare bobbins & flying shuttle
  g.box(80, 32, 76, 99, 35, 88, P.walnutRich);
  g.clearBox(82, 33, 78, 97, 36, 86);
  g.ellipsoid(89, 34, 82, 6, 2, 2, P.beechPale);
  g.box(82, 34, 82, 84, 34, 82, P.steelBright);
  g.box(95, 34, 82, 97, 34, 82, P.steelBright);
  g.box(87, 35, 82, 91, 35, 82, P.silkCrimson);

  ensureSingleComponent(g, 17, 2, 40);

  // Continuous `drape` of freshly woven diamond-twill cloth rolling over breast beam down to cloth roller
  drape(
    g,
    74,
    19,
    (u, v) => [24 + u, 49 - v, 68 + (v > 4 && v < 15 ? 1 : 0)],
    (x, y, z) => {
      const d = Math.abs(((x - 24) % 10) - 5) + Math.abs(((49 - y) % 10) - 5);
      return d === 5 ? P.silkSaffron(x, y, z) : d === 2 ? P.silkCrimson(x, y, z) : P.silkIndigo(x, y, z);
    }
  );

  return finish(id, g, ctx);
}

function qP2(mat) {
  return (x, y, z) => mat(x & ~3, y & ~3, z & ~3);
}

/**
 * 2. c11_mch_four_vat_stepped_dyeworks (Four-Vat Stepped Botanical Dyeworks) -- vs = 0.0175m
 *    Quantized masonry & coopered vat surfaces (LOD0 <= 90,000v, LOD1 <= 33,000v) + central oak skein-sorting worktop.
 */
export function buildFourVatSteppedDyeworks(id, ctx = {}) {
  const vs = 0.0175;
  const g = grid(140, 106, 88, vs);

  const qBlue = qP2(P.bluestone);
  const qFlag = qP2(P.flagPaving);
  const qBrick = qP2(P.redBrick);
  const qGranMid = qP2(P.graniteMid);
  const qGranLt = qP2(P.graniteLight);
  const qOakBeam = qP2(P.oakBeam);
  const qOakDark = qP2(P.oakDark);
  const qOakHoney = qP2(P.oakHoney);
  const qBeech = qP2(P.beechPale);
  const qWrought = qP2(P.wroughtIron);
  const qBamboo = qP2(P.bambooGreen);

  // Two-tier stepped bluestone & kiln-brick masonry dyehouse platform (y = 0..23, x = 6..134, z = 8..80)
  g.box(6, 0, 8, 134, 12, 80, qBlue);
  g.box(8, 12, 44, 132, 13, 78, qFlag);
  g.box(6, 13, 8, 134, 22, 45, qBrick);
  g.box(8, 22, 10, 132, 23, 44, qBlue);
  g.box(6, 13, 46, 18, 17, 56, qGranMid);
  g.box(6, 13, 57, 18, 15, 66, qGranLt);

  // Central mortised oak skein-wringing & mordant worktop table between upper vats (x = 64..78, z = 17..40, y = 24..44)
  // Solid flat top at y = 44 (0.7875m height) with 0.77m unobstructed headroom up to overhead gantry!
  for (const lx of [65, 76]) {
    for (const lz of [18, 37]) {
      g.box(lx, 24, lz, lx + 1, 42, lz + 2, qOakDark);
    }
  }
  g.box(64, 42, 17, 78, 44, 40, qOakHoney);

  // 4 coopered iron-hooped oak round mordant dye vats (2 on upper tier, 2 on lower tier)
  const vats = [
    { cx: 44, cz: 26, baseY: 23, topY: 49, dye: qP2(P.dyeCrimson), silk: qP2(P.silkCrimson), hasPole: true },
    { cx: 98, cz: 26, baseY: 23, topY: 49, dye: qP2(P.dyeSaffron), silk: qP2(P.silkSaffron), hasPole: false },
    { cx: 44, cz: 61, baseY: 13, topY: 39, dye: qP2(P.dyeIndigo), silk: qP2(P.silkIndigo), hasPole: false },
    { cx: 98, cz: 61, baseY: 13, topY: 39, dye: qP2(P.dyeEmerald), silk: qP2(P.silkEmerald), hasPole: true },
  ];

  vats.forEach((v) => {
    lathe(g, v.cx, v.cz, [[v.baseY, 15], [v.baseY + 12, 16.5], [v.topY, 17]], qOakBeam);
    lathe(g, v.cx, v.cz, [[v.baseY + 6, 16.8], [v.baseY + 8, 16.8]], qWrought);
    lathe(g, v.cx, v.cz, [[v.topY - 5, 17.2], [v.topY - 3, 17.2]], qWrought);
    lathe(g, v.cx, v.cz, [[v.topY - 3, 14.5], [v.topY - 1, 14.5]], v.dye);
    lathe(g, v.cx, v.cz, [[v.topY - 1, 8.5], [v.topY, 4.5]], qP2(P.steamPlume));
    if (v.hasPole) {
      strand(g, [[v.cx - 4, v.topY - 2, v.cz], [v.cx - 16, v.topY + 24, v.cz + 8]], qBeech, 1.5);
    }
  });

  // Stone overflow mordant cascade channels connecting upper vats into lower vats (z = 41..47)
  for (const vx of [44, 98]) {
    g.box(vx - 3, 21, 41, vx + 3, 44, 47, qBlue);
    g.box(vx - 1, 38, 43, vx + 1, 46, 48, vx < 70 ? qP2(P.dyeCrimson) : qP2(P.dyeSaffron));
  }

  // Side mordant alum & dried-herb basket on right lower platform
  lathe(g, 124, 65, [[14, 5.5], [24, 6.8]], qP2(P.rattanWeave));
  g.ellipsoid(124, 25, 65, 5.5, 2.5, 5.5, qP2(P.silkSaffron));

  // Sturdy overhead mortised oak & green-bamboo drip-drying gantry frame (y = 23..100)
  for (const px of [18, 71, 124]) {
    g.box(px - 2, 23, 10, px + 2, 98, 14, qOakDark);
    g.box(px - 2, 13, 74, px + 2, 92, 78, qOakDark);
    strand(g, [[px, 97, 12], [px, 91, 76]], qOakBeam, 2.0);
  }
  g.box(14, 95, 24, 128, 98, 28, qBamboo);
  g.box(14, 90, 59, 128, 93, 63, qBamboo);

  ensureSingleComponent(g, 70, 4, 44);

  const qLinen = qP2(P.linenRaw);
  vats.forEach((v, idx) => {
    const railY = idx < 2 ? 97 : 92;
    const dropLen = idx < 2 ? 42 : 46;
    drape(
      g,
      18,
      dropLen,
      (iu, iv) => {
        const x = v.cx - 9 + iu;
        const y = railY - iv;
        const ripple = Math.round(Math.sin((iu / 18) * Math.PI * 2 + iv * 0.12) * 1.5);
        return [x, y, v.cz + ripple];
      },
      (x, y, z) => {
        const t = (railY - y) / dropLen;
        if (t < 0.28) return qLinen(x, y, z);
        if (t < 0.54) return (((x >> 1) + (y >> 1)) % 2 === 0 ? v.silk : qLinen)(x, y, z);
        return v.silk(x, y, z);
      }
    );
  });

  return finish(id, g, ctx);
}

/**
 * 3. 活字铅版印架 (`c11_mch_movable_lead_type_press`) — vs = 0.017m
 * ~1.97m x 1.94m x 1.36m: Cast-iron & walnut gantry toggle/screw printing press united with
 * an inclined 100-cell movable lead-type compositor case, rounce slide rails, marble ink table
 * with rollers, open tympan & frisket, and overhead line of freshly printed rubricated folios (`drape`).
 */
export function buildMovableLeadTypePress(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(122, 118, 86, vs);

  // Walnut & dark-stone workshop floor plinth uniting press gantry & compositor stand (y = 0..5, z = 6..80)
  g.box(6, 0, 6, 116, 5, 80, P.oakDark);
  g.box(8, 4, 8, 114, 5, 78, P.walnutRich);

  // Left Machine: Heavy H-frame walnut & cast-iron Platen Printing Press (x = 12..68, z = 16..74)
  for (const px of [16, 58]) {
    g.box(px, 6, 34, px + 6, 102, 42, P.castIron);
    g.box(px - 2, 6, 26, px + 8, 12, 52, P.castIron);
    strand(g, [[px + 3, 12, 20], [px + 3, 42, 35]], P.wroughtIron, 1.8);
  }
  // Massive cast-iron crown arch & central bronze triple-start pressure screw + counterweighted pull lever
  g.box(14, 96, 33, 66, 104, 43, P.castIron);
  g.box(22, 104, 35, 58, 109, 41, P.brassGear);
  lathe(g, 40, 38, [[62, 4.2], [96, 4.2], [112, 3.0]], P.brassBright);
  // Sweeping forged-steel impression pull-bar handle & cast-iron counterweight ball
  strand(g, [[40, 78, 38], [58, 76, 58], [70, 75, 66]], P.steelBright, 1.6);
  g.ellipsoid(71, 75, 67, 3.0, 3.0, 3.0, P.redOak);
  strand(g, [[40, 108, 38], [22, 112, 26]], P.wroughtIron, 1.6);
  g.ellipsoid(20, 112, 25, 4.2, 4.2, 4.2, P.castIron);

  // suspended cast-iron platen plate (y = 58..62) above sliding rounce bed rails (z = 14..74, y = 40..46)
  g.box(25, 58, 28, 55, 62, 48, P.castIron);
  for (const lx of [22, 54]) {
    g.box(lx, 6, 62, lx + 4, 40, 66, P.walnutRich);
    g.box(lx, 6, 16, lx + 4, 40, 20, P.walnutRich);
  }
  g.box(22, 40, 14, 58, 44, 74, P.walnutRich);
  g.box(25, 44, 15, 27, 46, 73, P.steelBright);
  g.box(53, 44, 15, 55, 46, 73, P.steelBright);
  // Hand-cranked rounce spit wheel on left side of track
  stampWheelOrGear(g, 13, 42, 52, 'x', 8, 5, 1, P.brassGear, P.wroughtIron);
  g.box(9, 42, 58, 13, 44, 60, P.beechPale);

  // Sliding type coffin positioned forward (z = 44..68) revealing matrix of movable lead type sorts!
  g.box(28, 46, 44, 52, 50, 68, P.oakDark);
  for (let tz = 46; tz <= 66; tz += 2) {
    for (let tx = 30; tx <= 50; tx += 2) {
      setP(g, tx, 51, tz, (tx + tz) % 4 === 0 ? P.castIron : P.leadType);
    }
  }
  // Hinged brass-framed parchment tympan tilted open at front of coffin (z = 68..77, y = 50..70)
  for (let s = 0; s <= 16; s += 1) {
    const ty = 50 + s;
    const tz = 68 + Math.round(s * 0.5);
    g.box(29, ty, tz, 51, ty + 1, tz + 1, s === 0 || s === 16 ? P.brassGear : P.parchment);
  }

  // Right Workstation: Compositor's cabinet, marble inking & galley-proof table extended across z = 48..77 (x = 72..112)
  g.box(72, 6, 20, 112, 44, 77, P.walnutRich);
  relief(g, 76, 12, 77, 32, 24, P.oakHoney);
  // Front white-marble inking & galley-proof slab (z = 62..76 bare proof table, 100% clear sky above!)
  g.box(72, 45, 48, 112, 47, 77, P.marbleSlab);
  g.box(76, 48, 52, 92, 48, 60, P.castIron); // spread pine-soot ink film
  stampDrumAxis(g, 0, 50, 56, 'x', 95, 107, 2.5, P.castIron);
  g.box(100, 52, 55, 102, 58, 57, P.redOak);

  // Inclined multi-grid wooden movable-lead-type compositor case (z = 18..47, y = 45..68)
  for (let cz = 18; cz <= 46; cz += 1) {
    const cy = 66 - Math.round(((cz - 18) / 28) * 20);
    g.box(71, 45, cz, 113, cy, cz, P.oakHoney);
    for (let cxT = 73; cxT <= 111; cxT += 4) {
      const isDivider = cxT % 8 === 1 || cz % 5 === 0;
      setP(g, cxT, cy + 1, cz, isDivider ? P.oakDark : P.leadType);
      setP(g, cxT + 1, cy + 1, cz, isDivider ? P.oakDark : P.steelShaft);
    }
  }

  // Overhead folio drying crossbar linking press crown to right upright post (x = 58..112, y = 98, z = 24)
  g.box(108, 45, 20, 112, 100, 24, P.walnutRich);
  g.box(58, 97, 21, 112, 100, 24, P.beechPale);

  ensureSingleComponent(g, 40, 2, 40);

  // Freshly printed crimson-and-black rubricated parchment broadsheets hung on overhead drying bar (`drape`)
  for (const fx of [66, 88]) {
    drape(
      g,
      14,
      22,
      (iu, iv) => [fx + iu, 98 - iv, 23 + (iv > 3 ? 1 : 0)],
      (x, y, z) => {
        if (x === fx || x === fx + 14 || y >= 96 || y <= 78) return P.parchment(x, y, z);
        if (y === 92 || y === 91) return P.silkCrimson(x, y, z);
        return y % 3 === 0 ? P.castIron(x, y, z) : P.parchment(x, y, z);
      }
    );
  }

  return finish(id, g, ctx);
}

/**
 * 4. 竹帘抄纸压槽 (`c11_mch_bamboo_screen_paper_vat`) — vs = 0.017m
 * ~2.18m x 1.65m x 1.36m: Thick cypress rectangular paper-pulp vat filled with creamy mulberry pulp,
 * fine green-bamboo couching screen lifting a wet sheet, companion twin-post wooden screw dewatering
 * press squeezing a wet paper-and-felt post stack, and rear pine paper-brushing drying board.
 */
export function buildBambooScreenPaperVat(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(134, 102, 86, vs);

  // Slatted cypress wet-floor duckboard plinth uniting pulp vat, screw press & drying board (y = 0..5, z = 6..80)
  g.box(6, 0, 6, 128, 4, 80, P.bluestone);
  for (let z = 8; z <= 78; z += 4) {
    g.box(8, 5, z, 126, 6, z + 2, P.oakHoney);
  }

  // Left Station: Thick coopered-cypress rectangular paper-pulp vat (x = 10..74, y = 7..44, z = 24..74)
  g.box(10, 7, 24, 74, 44, 74, P.cypressWood);
  // Exterior dove-tailed timber ribs & wrought-iron tie bands
  for (const ry of [14, 36]) {
    g.box(9, ry, 23, 75, ry + 2, 25, P.oakDark);
    g.box(9, ry, 73, 75, ry + 2, 75, P.oakDark);
    g.box(9, ry, 23, 11, ry + 2, 75, P.oakDark);
    g.box(73, ry, 23, 75, ry + 2, 75, P.oakDark);
  }
  // Hollow vat basin filled to y = 39 with milky-white mulberry bast paper pulp!
  g.clearBox(14, 14, 28, 70, 45, 70);
  g.box(14, 14, 28, 70, 39, 70, P.paperPulp);
  // Subtle swirling pulp ripples & wooden hog-paddle agitator stick on left rim
  relief(g, 22, 39, 36, 38, 1, P.feltWhite);
  strand(g, [[18, 38, 34], [12, 60, 26]], P.beechPale, 1.4);

  // Rest-bars & tilted fine-ribbed green-bamboo deckle screen (`抄纸竹帘框`) couching a fresh wet sheet (y = 44..56)
  g.box(8, 44, 34, 76, 46, 37, P.oakBeam);
  g.box(8, 44, 61, 76, 46, 64, P.oakBeam);
  for (let sz = 33; sz <= 65; sz += 1) {
    const sy = 46 + Math.round(((65 - sz) / 32) * 8);
    for (let sx = 22; sx <= 64; sx += 1) {
      const isFrame = sx <= 24 || sx >= 62 || sz <= 35 || sz >= 63;
      const mat = isFrame ? P.redOak : sz % 2 === 0 ? P.bambooGreen : P.paperPulp;
      setP(g, sx, sy, sz, mat);
    }
  }

  // Right Station: Twin-post heavy oak screw dewatering press (`螺旋压水桩`, x = 80..124, y = 7..96, z = 28..72)
  g.box(80, 7, 28, 124, 22, 72, P.oakDark);
  g.box(82, 22, 30, 122, 24, 70, P.bluestone); // stone drainage press bed with front water spout!
  g.box(100, 20, 70, 104, 23, 77, P.copperBody);
  lathe(g, 102, 75, [[7, 4.5], [16, 5.5]], P.oakHoney); // water drip bucket
  g.box(101, 16, 74, 103, 21, 76, P.waterBlue);

  // Layered post stack of wet handmade mulberry paper sheets & dark woollen felts (y = 25..49)
  for (let py = 25; py <= 48; py += 1) {
    const mat = py % 3 === 0 ? P.oakBeam : P.paperPulp;
    g.box(87, py, 35, 117, py, 65, mat);
  }
  // Thick oak pressing platen block, twin vertical cheek-posts, heavy crown nut-beam & turned wooden screw!
  g.box(85, 49, 33, 119, 54, 67, P.oakHoney);
  for (const px of [81, 118]) {
    g.box(px, 22, 46, px + 5, 88, 54, P.oakDark);
  }
  g.box(78, 82, 44, 126, 90, 56, P.oakDark);
  // Helical wooden press screw & iron-collared capstan lever bar (y = 54..96)
  for (let sy = 54; sy <= 96; sy += 1) {
    const r = sy % 3 === 0 ? 4.6 : 3.4;
    g.ellipsoid(102, sy, 50, r, 1.0, r, P.beechPale);
  }
  g.box(97, 56, 45, 107, 61, 55, P.wroughtIron);
  strand(g, [[84, 59, 66], [102, 59, 50], [122, 59, 36]], P.beechPale, 1.8);

  // Rear-Right Station: Cypress wet-sheet couching & sorting bench (x = 82..120, z = 10..24, y = 5..44, 100% clear sky above!)
  for (const lx of [83, 117]) {
    for (const lz of [11, 21]) {
      g.box(lx, 5, lz, lx + 2, 42, lz + 2, P.oakDark);
    }
  }
  g.box(82, 42, 10, 120, 44, 24, P.cypressWood);

  // Rear inclined smooth pine paper-brushing drying board (x = 18..74, z = 10..22, y = 7..86)
  for (let iy = 7; iy <= 84; iy += 1) {
    const bz = 10 + Math.round(((84 - iy) / 77) * 9);
    g.box(20, iy, bz, 72, iy, bz + 2, P.whitePine);
  }
  g.box(24, 7, 10, 28, 72, 13, P.oakDark);
  g.box(64, 7, 10, 68, 72, 13, P.oakDark);

  ensureSingleComponent(g, 60, 2, 44);

  // Smooth couched mulberry paper sheets brushed onto the rear pine drying board (`drape`)
  for (const sx of [26, 48]) {
    drape(
      g,
      16,
      36,
      (iu, iv) => {
        const y = 78 - iv;
        const bz = 13 + Math.round(((84 - y) / 77) * 9);
        return [sx + iu, y, bz];
      },
      (x, y, z) => P.feltWhite(x, y, z)
    );
  }

  return finish(id, g, ctx);
}

/**
 * 5. 制琴蒸木弯台 (`c11_mch_luthier_steam_rib_bender`) — vs = 0.0155m
 * ~1.77m x 1.44m x 0.96m: Master walnut luthier bench, glowing charcoal stove heating a riveted
 * copper steam generator & heated brass waist-bending iron pipe, spruce cello rib clamped around
 * a waisted C-bout wooden form with screw clamps, carved cello scroll, and rear luthier tool rack.
 */
export function buildLuthierSteamRibBender(id, ctx = {}) {
  const vs = 0.0155;
  const g = grid(120, 98, 68, vs);

  // 4 mortised walnut bench legs, lower tonewood storage shelf & front leg vise (x = 8..112, z = 8..60)
  for (const lx of [14, 100]) {
    for (const lz of [12, 50]) {
      g.box(lx, 0, lz, lx + 6, 48, lz + 6, P.walnutRich);
    }
    g.box(lx, 12, 18, lx + 6, 16, 50, P.oakDark);
  }
  g.box(14, 14, 16, 106, 17, 52, P.oakHoney);
  // Seasoned quarter-sawn spruce & flamed-maple tonewood billets stacked on lower shelf
  g.box(26, 18, 22, 56, 26, 44, P.spruceTone);
  g.box(62, 18, 22, 90, 25, 44, P.beechPale);

  // Thick oiled walnut luthier workbench slab with rear tool well & front twin-screw woodchop vise (y = 48..54)
  g.box(8, 48, 10, 112, 54, 58, P.walnutRich);
  g.box(22, 26, 58, 34, 53, 61, P.oakHoney);
  lathe(g, 28, 62, [[45, 2], [47, 2]], P.brassGear);
  g.box(22, 46, 63, 34, 48, 64, P.beechPale);

  // Left Apparatus (x = 14..52): Small brazier stove, riveted copper steam kettle, oak steam-hood & heated copper bending iron!
  g.box(14, 55, 22, 30, 62, 38, P.castIron);
  g.box(18, 57, 36, 26, 60, 39, P.flameOrange, EMISSIVE_MAT);
  lathe(g, 22, 30, [[62, 7.5], [70, 8.5], [76, 6.0], [79, 2.5]], P.copperBody);
  lathe(g, 22, 30, [[67, 8.8], [69, 8.8]], P.brassBright);
  // Copper steam conduit piping live steam into the vertical heated brass rib-bending horn (x = 42, z = 34)
  strand(g, [[24, 78, 30], [34, 82, 32], [42, 76, 34]], P.copperBright, 1.3);
  g.box(37, 55, 29, 47, 58, 39, P.castIron);
  lathe(g, 42, 34, [[58, 4.5], [75, 4.5], [77, 3.2]], P.copperBright);
  // Thin spruce rib strip being hand-bent in an S-curve around the hot copper bending horn + wisp of white steam!
  for (let t = -12; t <= 12; t += 1) {
    const rx = 42 + t;
    const rz = 39 + Math.round(Math.sin((t / 12) * Math.PI) * 5);
    g.box(rx, 61, rz, rx, 69, rz, P.spruceTone);
  }
  strand(g, [[42, 77, 34], [40, 84, 33], [43, 89, 35]], P.steamPlume, 1.3);

  // Right Apparatus (x = 58..106): Waisted cello body inner mold with spruce ribs locked by brass spool clamps!
  for (let dz = -15; dz <= 15; dz += 1) {
    const u = dz / 15;
    // Classic hourglass cello C-bout silhouette!
    const waist = 1 - 0.38 * Math.exp(-u * u * 7);
    const halfW = Math.round(16 * waist * Math.sqrt(Math.max(0.15, 1 - u * u * 0.45)));
    g.box(78 - halfW, 55, 36 + dz, 78 + halfW, 61, 36 + dz, P.oakHoney);
    // Thin pale-spruce cello rib band wrapping outer perimeter of the mold (y = 55..63)
    g.box(78 - halfW - 1, 55, 36 + dz, 78 - halfW, 63, 36 + dz, P.spruceTone);
    g.box(78 + halfW, 55, 36 + dz, 78 + halfW + 1, 63, 36 + dz, P.spruceTone);
  }
  // 6 brass-and-red-oak spool screw-clamps cinching the bent cello ribs onto the waisted mold
  for (const [cxC, czC] of [
    [62, 25],
    [94, 25],
    [67, 36],
    [89, 36],
    [61, 47],
    [95, 47],
  ]) {
    lathe(g, cxC, czC, [[55, 2.0], [66, 2.2]], P.brassBright);
    g.ellipsoid(cxC, 65, czC, 2.5, 1.5, 2.5, P.redOak);
  }
  // Carved maple cello scroll & pegbox + brass calipers resting at front-right corner (x = 96..109, z = 44..55)
  strand(g, [[98, 56, 44], [104, 57, 51], [107, 59, 54]], P.beechPale, 1.8);
  g.ellipsoid(107, 59, 54, 2.5, 2.5, 2.5, P.oakHoney);

  // Rear upright walnut luthier tool backboard with gouges, thumb-planes, F-hole templates & hide-glue pot (z = 10..14, y = 54..93)
  g.box(12, 54, 10, 108, 92, 13, P.oakDark);
  for (let tx = 20; tx <= 100; tx += 10) {
    g.box(tx, 70, 13, tx + 2, 86, 14, tx % 20 === 0 ? P.steelBright : P.brassGear);
    g.box(tx, 82, 13, tx + 2, 88, 15, P.redOak);
  }

  ensureSingleComponent(g, 60, 50, 34);
  return finish(id, g, ctx);
}

/**
 * 6. 水力圆锯剖台 (`c11_mch_water_driven_rip_sawmill`) — vs = 0.019m
 * ~2.77m x 1.96m x 1.37m (<= 4.0m): Heavy sleeper-timber carriage bed, rear stone flume & spoked
 * waterwheel driving an exposed wooden-tooth gear & crank-rod vertical steel gang-saw frame,
 * iron dog-clamps gripping a thick bark-clad pine log mid-rip into golden planks, and sawdust mound.
 */
export function buildWaterDrivenRipSawmill(id, ctx = {}) {
  const vs = 0.019;
  const g = grid(152, 108, 78, vs);

  // Heavy creosoted sleeper-timber foundation & sawdust pit (x = 6..146, y = 0..10, z = 8..70)
  g.box(6, 0, 8, 146, 6, 70, P.oakDark);
  for (let sx = 10; sx <= 142; sx += 12) {
    g.box(sx, 6, 22, sx + 5, 11, 68, P.walnutRich);
  }
  // Golden fresh sawdust mound heaped directly beneath the central saw pit (x = 58..92, z = 30..58)
  g.ellipsoid(75, 10, 44, 16, 7, 13, P.sawdustGold);

  // Rear stone millrace flume & spoked timber waterwheel + wooden-toothed master gear (z = 8..24)
  g.box(14, 6, 8, 96, 24, 22, P.bluestone);
  g.clearBox(18, 12, 11, 92, 25, 19);
  g.box(18, 11, 11, 92, 16, 19, P.waterBlue);
  stampWheelOrGear(g, 42, 30, 15, 'z', 18, 13, 3, P.oakBeam, P.oakHoney, 12, P.beechPale);
  // Cross drive-arbor connecting waterwheel to exposed wooden-tooth bull gear & pitman crank wheel!
  stampDrumAxis(g, 42, 30, 0, 'z', 12, 32, 2.2, P.steelShaft);
  stampWheelOrGear(g, 74, 26, 24, 'z', 13, 8, 2, P.brassGear, P.oakDark, 14, P.brassBright);
  // Forged steel pitman crank-rod linking bull gear up to reciprocating sash-saw frame
  strand(g, [[81, 20, 26], [75, 44, 28]], P.steelBright, 1.5);

  // Long longitudinal carriage trestle beams & polished steel V-rails (x = 8..144, y = 11..28, z = 28..62)
  for (const rz of [30, 58]) {
    g.box(8, 11, rz, 144, 25, rz + 4, P.oakBeam);
    g.box(8, 25, rz + 1, 144, 27, rz + 3, P.steelBright);
  }

  // Tall mortised oak vertical frame-saw gantry & reciprocating beechwood sash gang-saw (x = 68..82, y = 11..103)
  for (const gz of [25, 63]) {
    g.box(70, 11, gz, 80, 100, gz + 5, P.oakDark);
    strand(g, [[56, 25, gz + 2], [70, 68, gz + 2]], P.oakBeam, 2.0);
    strand(g, [[94, 25, gz + 2], [80, 68, gz + 2]], P.oakBeam, 2.0);
  }
  g.box(68, 97, 23, 82, 103, 67, P.oakDark);
  // Vertical reciprocating sash frame holding 4 serrated bright-steel gang-saw blades (y = 36..94, z = 34..56)
  g.box(73, 90, 31, 77, 94, 59, P.beechPale);
  g.box(73, 28, 31, 77, 32, 59, P.beechPale);
  g.box(73, 28, 31, 77, 94, 33, P.brassGear);
  g.box(73, 28, 57, 77, 94, 59, P.brassGear);
  for (const bz of [38, 43, 48, 53]) {
    for (let sy = 32; sy <= 90; sy += 1) {
      g.box(74 - (sy % 2), sy, bz, 76, sy, bz, P.steelBright);
    }
  }

  // Sliding timber log-carriage with forged iron dog-clamps gripping a massive bark-clad pine log!
  g.box(20, 27, 29, 134, 31, 61, P.walnutRich);
  g.clearBox(28, 27, 35, 126, 31, 55);
  // Left half (x = 24..75): Uncut round bark-clad pine log clamped by iron headblock dogs
  for (let lx = 24; lx <= 75; lx += 1) {
    for (let dy = -10; dy <= 10; dy += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist <= 10.3) {
          const mat = dist >= 8.5 ? P.barkRough : lx === 24 ? P.logEndgrain : P.whitePine;
          setP(g, lx, 42 + dy, 45 + dz, mat);
        }
      }
    }
  }
  // Right half (x = 76..130): Log cleanly ripped into 4 separated golden pine planks with visible kerf gaps!
  for (const [z0, z1] of [
    [35, 37],
    [39, 42],
    [44, 47],
    [49, 52],
    [54, 55],
  ]) {
    g.box(76, 33, z0, 130, 51, z1, P.whitePine);
  }
  // Forged iron log-dog clamps biting the butt & nose of the log carriage
  for (const dx of [26, 126]) {
    g.box(dx, 31, 32, dx + 3, 53, 35, P.castIron);
    g.box(dx, 50, 34, dx + 3, 53, 43, P.wroughtIron);
  }

  // Integrated rear-right mortised oak sawn-plank grading & tallying outfeed trestle table (x = 100..142, z = 10..24, y = 6..41)
  for (const lx of [102, 138]) {
    for (const lz of [11, 21]) {
      g.box(lx, 6, lz, lx + 2, 38, lz + 2, P.oakDark);
    }
  }
  g.box(100, 39, 10, 142, 41, 24, P.oakHoney);

  ensureSingleComponent(g, 75, 3, 44);
  return finish(id, g, ctx);
}

/**
 * 7. 皮革鞣制转桶 (`c11_mch_leather_tanning_tumbler`) — vs = 0.017m
 * ~1.97m x 1.75m x 1.36m: Heavy iron-strapped A-frame oak trestles over a bluestone tannin catch-trough,
 * octagonal/staved iron-hooped rotary oak tanning drum with brass bull-gear, hand-crank pinion & bolted
 * inspection hatch, crushed oak-bark tannin sacks, and cured russet hides draped on a side horse (`drape`).
 */
export function buildLeatherTanningTumbler(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(122, 108, 86, vs);

  // Bluestone drainage plinth & recessed tannin-liquor catch trough (x = 6..116, y = 0..14, z = 8..78)
  g.box(6, 0, 8, 116, 6, 78, P.bluestone);
  g.box(16, 6, 18, 92, 15, 68, P.bluestone);
  g.clearBox(20, 9, 22, 88, 16, 64);
  g.box(20, 8, 22, 88, 12, 64, P.tanninLiquor);

  // Heavy iron-strapped A-frame oak bearing trestles (left x = 12..18, right x = 90..96, y = 6..66)
  for (const ax of [13, 91]) {
    strand(g, [[ax + 2, 6, 14], [ax + 2, 60, 42]], P.oakDark, 2.8);
    strand(g, [[ax + 2, 6, 72], [ax + 2, 60, 44]], P.oakDark, 2.8);
    g.box(ax, 34, 24, ax + 5, 39, 62, P.oakBeam);
    // Cast-iron trunnion pillow-block bearing at apex y = 56..66
    g.box(ax - 1, 56, 37, ax + 6, 66, 49, P.castIron);
    g.box(ax, 65, 39, ax + 5, 68, 47, P.brassBright);
  }

  // Master horizontal steel axle shaft & massive octagonal iron-hooped oak rotary tanning drum (x = 22..86, cy = 61, cz = 43)
  stampDrumAxis(g, 0, 61, 43, 'x', 8, 108, 3.2, P.steelShaft);
  for (let lx = 23; lx <= 85; lx += 1) {
    const isHoop = lx <= 26 || lx >= 82 || lx === 44 || lx === 64;
    const rad = isHoop ? 27 : 26;
    for (let dy = -28; dy <= 28; dy += 1) {
      for (let dz = -28; dz <= 28; dz += 1) {
        // Octagonal coopered stave cross-section!
        const oct = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.71);
        if (oct <= rad) {
          const isEndHead = lx === 23 || lx === 85;
          let mat = isHoop ? P.wroughtIron : isEndHead ? P.oakHoney : (dy + dz) % 7 === 0 ? P.oakDark : P.oakBeam;
          if (!isHoop && Math.abs(oct - rad) < 1.2 && (dy === 0 || dz === 0)) {
            mat = P.castIron; // stave seam ribs
          }
          setP(g, lx, 61 + dy, 43 + dz, mat);
        }
      }
    }
  }
  // Bolted brass-framed inspection hatch & locking dog-bar on front face of drum (x = 47..61, y = 54..68, z = 69..71)
  g.box(47, 54, 68, 61, 68, 71, P.walnutRich);
  relief(g, 47, 54, 71, 14, 14, P.brassGear);
  g.box(45, 60, 71, 63, 62, 73, P.wroughtIron);

  // Large exposed brass bull-gear band mounted on right drum head (x = 87..89) meshing with hand-crank pinion!
  stampWheelOrGear(g, 88, 61, 43, 'x', 26, 21, 1, P.brassGear, P.oakDark, 20, P.brassBright);
  // Companion pinion stand, reduction gear & wooden hand-crank at front-right (x = 92..112, z = 64..74)
  g.box(94, 6, 62, 100, 52, 68, P.castIron);
  stampDrumAxis(g, 0, 48, 65, 'x', 86, 108, 2.0, P.steelShaft);
  stampWheelOrGear(g, 88, 48, 65, 'x', 8, 4, 1, P.brassBright, P.brassGear, 10, P.brassBright);
  stampWheelOrGear(g, 106, 48, 65, 'x', 13, 10, 1, P.castIron, P.wroughtIron);
  g.box(107, 47, 76, 114, 49, 78, P.beechPale);

  // Burlap oak-bark tannin sacks (front-left) & wooden hide-draping horse on right platform (x = 100..114, z = 14..52)
  g.ellipsoid(12, 13, 66, 6, 7, 7, P.burlapSack);
  g.ellipsoid(12, 20, 66, 3.5, 2, 3.5, P.maltRoast);
  // Integrated rear-right beechwood hide-grading worktop (x = 98..114, z = 10..24, y = 6..46, clear above y = 46!)
  for (const lx of [99, 112]) {
    for (const lz of [11, 22]) {
      g.box(lx, 6, lz, lx + 2, 44, lz + 2, P.oakBeam);
    }
  }
  g.box(98, 44, 10, 114, 46, 24, P.beechPale);

  // Adjacent hide-draping horse on mid-right platform (x = 101..107, z = 24..53, y = 6..50)
  g.box(102, 6, 25, 106, 48, 29, P.oakBeam);
  g.box(102, 6, 48, 106, 48, 52, P.oakBeam);
  g.box(101, 46, 24, 107, 50, 53, P.beechPale);

  ensureSingleComponent(g, 54, 2, 43);

  // Supple tanned russet & saddle-tan hides draped smoothly over the drying horse (z = 26..50, leaving z = 10..24 clear!)
  drape(
    g,
    24,
    24,
    (iu, iv) => {
      const z = 26 + iu;
      const side = iv - 12;
      const x = 104 + Math.round(Math.sign(side) * Math.min(6, Math.abs(side) * 0.55));
      const y = 50 - Math.abs(side) * 2;
      return [x, y, z];
    },
    (x, y, z) => (z < 38 ? P.leatherRusset(x, y, z) : P.leatherTan(x, y, z))
  );

  return finish(id, g, ctx);
}

/**
 * 8. 裁缝蒸汽熨台 (`c11_mch_tailor_steam_press_board`) — vs = 0.0165m
 * ~1.95m x 1.53m x 0.99m: Thick white cotton-felt covered arched-nose tailor pressing buck
 * draped with a tailored ceremonial jacket (`drape`), paired with a riveted burnished-copper
 * pressurized steam boiler with pressure gauge, flexible steam hose & heavy brass steam iron.
 */
export function buildTailorSteamPressBoard(id, ctx = {}) {
  const vs = 0.0165;
  const g = grid(124, 98, 66, vs);

  // Pegged walnut tailor's floor platform uniting steam boiler, pressing trestle & front chalking counter (x = 6..118, y = 0..4, z = 6..63)
  g.box(6, 0, 6, 118, 4, 63, P.walnutRich);
  g.box(8, 4, 8, 116, 5, 61, P.oakHoney);
  for (const lx of [39, 71]) {
    for (const lz of [51, 58]) {
      g.box(lx, 6, lz, lx + 2, 44, lz + 2, P.walnutRich);
    }
  }
  g.box(38, 45, 50, 74, 47, 61, P.beechPale);

  // Left Unit (x = 12..36, z = 18..48): Brick hearth base & riveted copper vertical steam boiler with brass gauge!
  lathe(g, 24, 33, [[6, 12], [18, 12]], P.redBrick);
  g.box(20, 9, 43, 28, 15, 46, P.flameOrange, EMISSIVE_MAT);
  lathe(g, 24, 33, [[19, 10.5], [54, 10.5], [61, 8.0], [66, 3.5]], P.copperBody);
  // Riveted brass girth straps, water sight-glass & circular brass pressure-gauge dial!
  lathe(g, 24, 33, [[25, 10.9], [27, 10.9]], P.brassGear);
  lathe(g, 24, 33, [[48, 10.9], [50, 10.9]], P.brassGear);
  g.box(23, 30, 44, 25, 45, 45, P.steamPlume); // glass water-level gauge
  g.box(23, 66, 32, 25, 84, 34, P.copperBright); // exhaust stack & whistle valve
  g.ellipsoid(16, 63, 40, 4.2, 4.2, 1.8, P.brassBright);
  g.ellipsoid(16, 63, 41, 2.8, 2.8, 1.2, P.feltWhite);

  // Right Unit (x = 40..116, z = 20..52): X-braced beechwood trestle & arched-nose cotton-felt pressing board!
  strand(g, [[52, 6, 26], [92, 48, 26]], P.oakBeam, 2.2);
  strand(g, [[92, 6, 26], [52, 48, 26]], P.oakBeam, 2.2);
  strand(g, [[52, 6, 44], [92, 48, 44]], P.oakBeam, 2.2);
  strand(g, [[92, 6, 44], [52, 48, 44]], P.oakBeam, 2.2);
  g.box(50, 26, 25, 94, 29, 45, P.oakHoney); // under-board cloth & iron shelf

  // Long tapered arched-nose pressing board covered in thick white cotton felt (x = 42..115, y = 48..53)
  for (let bx = 42; bx <= 115; bx += 1) {
    const noseT = bx > 94 ? (bx - 94) / 21 : 0;
    const halfD = Math.max(3, Math.round(13 * (1 - noseT * noseT * 0.72)));
    g.box(bx, 48, 35 - halfD, bx, 50, 35 + halfD, P.beechPale);
    g.box(bx, 51, 35 - halfD, bx, 53, 35 + halfD, P.feltWhite);
  }
  // Elevated miniature tailor's sleeve-buck mounted at square left end of pressing board (x = 44..62, y = 54..62)
  g.box(48, 54, 32, 52, 60, 38, P.oakDark);
  g.box(43, 60, 31, 64, 62, 39, P.feltWhite);

  // Heavy brass-and-iron goose tailor's steam iron on trivet + braided steam supply hose from boiler!
  g.box(68, 54, 26, 80, 55, 36, P.wroughtIron); // iron rest trivet
  for (let ix = 69; ix <= 79; ix += 1) {
    const hw = Math.max(1, Math.round(((79 - ix) / 10) * 4));
    g.box(ix, 56, 31 - hw, ix, 59, 31 + hw, P.brassGear);
  }
  strand(g, [[70, 59, 31], [71, 64, 31], [77, 64, 31], [78, 59, 31]], P.walnutRich, 1.1);
  // Flexible braided steam conduit arcing from boiler crown valve to steam iron heel!
  strand(g, [[28, 60, 34], [48, 76, 32], [69, 61, 31]], P.hempRope, 1.1);

  // Rear tailor's notions rack holding colorful silk thread spools, brass shears & tape measure (z = 10..16, x = 48..108)
  g.box(48, 6, 11, 52, 92, 15, P.walnutRich);
  g.box(104, 6, 11, 108, 92, 15, P.walnutRich);
  g.box(46, 68, 10, 110, 71, 16, P.oakHoney);
  g.box(46, 88, 10, 110, 92, 16, P.oakHoney);
  const spoolColors = [P.silkCrimson, P.silkGold || P.silkSaffron, P.silkIndigo, P.silkEmerald, P.silkViolet, P.linenRaw];
  for (let s = 0; s < 6; s += 1) {
    lathe(g, 56 + s * 8, 13, [[72, 2.2], [79, 2.2]], spoolColors[s]);
  }

  ensureSingleComponent(g, 60, 2, 33);

  // Tailored indigo-and-crimson ceremonial coat half-finished & draped smoothly over the pressing board (`drape`)
  drape(
    g,
    24,
    26,
    (iu, iv) => {
      const x = 80 + iu;
      const z = 27 + iv;
      if (z <= 45) {
        return [x, 54, z];
      }
      const drop = z - 45;
      return [x, 54 - drop * 2, 46 + Math.min(4, Math.floor(drop / 2))];
    },
    (x, y, z) => (x <= 84 || y <= 38 ? P.brassBright(x, y, z) : z < 33 ? P.silkCrimson(x, y, z) : P.silkIndigo(x, y, z))
  );

  return finish(id, g, ctx);
}

/**
 * 9. 陶艺脚踏坯轮 (`c11_mch_pottery_kick_throw_wheel`) — vs = 0.0155m
 * ~1.58m x 1.29m x 1.15m: Curved-crib birch & oak potter's throwing frame with attached saddle seat,
 * heavy bluestone momentum kick-flywheel coaxially driving an upper brass wheel-head spinning a
 * freshly thrown wet-clay high-necked amphora, plus wedged clay loaves, slip water bowl & bamboo tools.
 */
export function buildPotteryKickThrowWheel(id, ctx = {}) {
  const vs = 0.0155;
  const g = grid(108, 88, 80, vs);

  // Heavy mortised oak-and-birch potter's crib base & floor stretchers (x = 8..100, y = 0..6, z = 8..72)
  g.box(8, 0, 8, 100, 5, 72, P.oakDark);
  g.box(10, 5, 10, 98, 6, 70, P.oakHoney);

  // 4 main throwing-frame posts & potter's straddle bench on front (+Z) side (x = 14..70, z = 14..68)
  for (const px of [14, 66]) {
    for (const pz of [14, 52]) {
      g.box(px, 6, pz, px + 5, 48, pz + 5, P.beechPale);
    }
    g.box(px, 18, 14, px + 5, 22, 66, P.oakBeam);
  }
  // Angled potter's straddle bench & footrest bars at front (z = 54..69, y = 6..38)
  g.box(26, 6, 62, 31, 35, 67, P.oakBeam);
  g.box(53, 6, 62, 58, 35, 67, P.oakBeam);
  g.box(22, 35, 55, 62, 39, 69, P.beechPale);

  // Heavy lower bluestone momentum kick-flywheel (center x = 42, z = 34, y = 10..17, r = 21)
  g.box(38, 6, 30, 46, 10, 38, P.castIron); // thrust step bearing
  lathe(g, 42, 34, [[10, 21], [16, 21]], P.bluestone);
  lathe(g, 42, 34, [[16, 18], [17, 6]], P.graniteLight);
  // Coaxial vertical forged-steel drive spindle linking kick-stone to upper throwing head (y = 10..54)
  lathe(g, 42, 34, [[10, 2.5], [54, 2.2]], P.steelBright);

  // Semi-enclosed birch splash crib pan around the throwing wheel (x = 16..68, y = 42..55, z = 12..52)
  for (let z = 12; z <= 52; z += 1) {
    for (let x = 16; x <= 68; x += 1) {
      const r = Math.hypot(x - 42, z - 34);
      if (r <= 24) {
        g.box(x, 42, z, x, 45, z, P.beechPale);
        if (r >= 20 && z <= 48) {
          g.box(x, 46, z, x, 55, z, P.cypressWood); // curved anti-splash rim open toward potter!
        } else {
          setP(g, x, 46, z, P.clayWet); // clay slip splatter inside pan
        }
      }
    }
  }

  // Gleaming concentric-ringed brass throwing wheel-head (y = 51..53, r = 13) & wet terracotta amphora on center!
  lathe(g, 42, 34, [[51, 13], [53, 13]], P.brassBright);
  lathe(
    g,
    42,
    34,
    [
      [54, 7.5],
      [60, 10.5],
      [68, 11.0],
      [74, 5.5],
      [79, 4.5],
      [83, 6.2],
    ],
    P.clayWet
  );
  // Hollow wet-thrown mouth & glistening ceramic water highlight band
  g.clearBox(40, 77, 32, 44, 84, 36);
  lathe(g, 42, 34, [[66, 11.3], [68, 11.3]], P.terracottaJar);

  // Right-side wedging & tool shelf table extended to z = 70 (front z = 56..69 bare beechwood wedging top!)
  g.box(70, 6, 16, 96, 48, 68, P.oakBeam);
  g.clearBox(74, 12, 20, 92, 43, 69);
  g.box(68, 48, 14, 98, 51, 70, P.beechPale);
  // Kneaded raw terracotta clay loaves, ceramic slip-water bowl & upright bamboo trimming-knife rack!
  g.ellipsoid(81, 55, 45, 6.5, 4.5, 5.0, P.clayWet);
  g.ellipsoid(90, 54, 49, 4.5, 3.5, 4.0, P.terracottaJar);
  lathe(g, 83, 33, [[52, 6.5], [58, 8.0]], P.marbleSlab);
  lathe(g, 83, 33, [[56, 6.5], [57, 6.5]], P.waterBlue);
  // Bamboo rib scrapers & wire toggle cutter rack at rear right (z = 17..23, y = 52..72)
  g.box(74, 52, 17, 94, 62, 22, P.walnutRich);
  for (let bx = 77; bx <= 91; bx += 4) {
    g.box(bx, 62, 19, bx + 1, 73, 20, bx % 8 === 1 ? P.bambooGreen : P.bambooAged);
  }

  ensureSingleComponent(g, 42, 2, 34);
  return finish(id, g, ctx);
}

/**
 * 10. 橡木螺旋榨机 (`c11_mch_oak_screw_wine_press`) — vs = 0.0175m
 * ~1.78m x 2.15m x 1.44m: Carved granite catch-channel plinth, twin heavy oak cheek posts & crown
 * beam threading a stout trapezoidal press screw & half-moon platen down into a slatted oak-stave
 * basket cage packed with crushed purple grapes, pouring ruby must into a copper-hooped catch tub.
 */
export function buildOakScrewWinePress(id, ctx = {}) {
  const vs = 0.0175;
  const g = grid(108, 128, 88, vs);
  const cx = 46;
  const cz = 44;

  // Stepped granite floor slab uniting press stone bed & right-side copper must-receiving tub (x = 8..102, z = 8..80)
  g.box(8, 0, 8, 102, 6, 80, P.graniteDark);

  // Massive dressed white-granite circular press bed with carved juice runnel & right-side pouring spout (y = 7..20)
  lathe(g, cx, cz, [[7, 32], [18, 32], [20, 33]], P.graniteLight);
  lathe(g, cx, cz, [[18, 29], [20, 29]], P.wineRuby); // juice collection moat filled with ruby grape must!
  lathe(g, cx, cz, [[18, 25], [21, 25]], P.graniteMid);
  // Carved granite pouring spout channeling ruby grape juice into copper-bound oak receiving vat (x = 76..100)
  g.box(74, 15, cz - 4, 86, 20, cz + 4, P.graniteLight);
  g.box(75, 18, cz - 2, 87, 20, cz + 2, P.wineRuby);
  g.box(85, 11, cz - 1, 87, 19, cz + 1, P.wineRuby);
  lathe(g, 89, cz, [[7, 10.5], [22, 12.0]], P.oakBeam);
  lathe(g, 89, cz, [[11, 11.6], [13, 11.6]], P.copperBright);
  lathe(g, 89, cz, [[18, 12.2], [20, 12.2]], P.copperBright);
  lathe(g, 89, cz, [[19, 10.0], [20, 10.0]], P.wineRuby);

  // Slatted coopered-oak cylindrical press basket cage (y = 22..66, r = 22) packed with crushed purple grape must!
  lathe(g, cx, cz, [[22, 19.5], [58, 19.5]], P.grapeMust);
  // Vertical oak basket slats spaced around circumference with ruby juice weeping through gaps + 3 iron hinge bands
  for (let k = 0; k < 24; k += 1) {
    const ang = (k * Math.PI * 2) / 24;
    const sx = cx + Math.round(Math.cos(ang) * 21);
    const sz = cz + Math.round(Math.sin(ang) * 21);
    g.box(sx - 1, 22, sz - 1, sx + 1, 66, sz + 1, k % 2 === 0 ? P.oakHoney : P.oakBeam);
  }
  for (const hy of [26, 44, 61]) {
    lathe(g, cx, cz, [[hy, 22.6], [hy + 2, 22.6]], P.wroughtIron);
  }

  // Heavy half-moon oak pressing blocks & crosshead cribbing sitting atop the crushed grape cake (y = 59..72)
  lathe(g, cx, cz, [[59, 18.5], [63, 18.5]], P.oakDark);
  g.box(cx - 14, 64, cz - 14, cx + 14, 68, cz + 14, P.oakHoney);
  g.box(cx - 16, 69, cz - 5, cx + 16, 74, cz + 5, P.oakDark);

  // Twin monumental mortised oak cheek-posts & triple-beam crown headframe (y = 7..104)
  for (const pz of [11, 77]) {
    g.box(cx - 5, 7, pz - 3, cx + 5, 104, pz + 3, P.oakDark);
    g.box(cx - 6, 20, pz - 4, cx + 6, 24, pz + 4, P.wroughtIron);
  }
  g.box(cx - 7, 92, 8, cx + 7, 103, 80, P.oakDark);
  g.box(cx - 8, 95, 36, cx + 8, 105, 52, P.walnutRich);

  // Thick trapezoidal carved oak/steel central press screw (y = 74..123) & capstan hub with long beech turn-bars!
  for (let sy = 74; sy <= 123; sy += 1) {
    const rad = sy % 4 <= 1 ? 5.2 : 3.8;
    g.ellipsoid(cx, sy, cz, rad, 1.0, rad, P.beechPale);
  }
  lathe(g, cx, cz, [[74, 8.5], [81, 8.5]], P.castIron);
  // Long double-ended beechwood capstan lever pole passing through iron ratchet collar
  strand(g, [[12, 78, 66], [cx, 78, cz], [82, 78, 22]], P.beechPale, 2.0);

  // Integrated front-right oak bottle & crate staging counter on stone slab (x = 76..100, z = 58..78, y = 7..42, clear sky above!)
  for (const lx of [77, 97]) {
    for (const lz of [59, 75]) {
      g.box(lx, 7, lz, lx + 2, 39, lz + 2, P.oakDark);
    }
  }
  g.box(76, 39, 58, 100, 42, 78, P.oakHoney);

  // Wicker harvest grape basket filled with purple grape clusters on front-left corner of stone slab
  lathe(g, 18, 68, [[7, 6.5], [17, 8.2]], P.rattanWeave);
  g.ellipsoid(18, 19, 68, 6.5, 3.5, 6.5, P.silkViolet);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/**
 * 11. 麦芽烘焙翻炉 (`c11_mch_malt_roast_stir_kiln`) — vs = 0.0175m
 * ~1.96m x 1.87m x 1.44m: Domed/cylindrical red-brick arched-hearth roasting kiln with rear brick flue,
 * wide cast-iron roasting pan brimming with golden-brown caramelized barley malt, overhead bevel-gear
 * hand-cranked 4-arm wooden stirring rake, and side woven-bamboo malt cooling tray.
 */
export function buildMaltRoastStirKiln(id, ctx = {}) {
  const vs = 0.0175;
  const g = grid(118, 112, 88, vs);
  const cx = 50;
  const cz = 46;

  // Brick-paved brewhouse hearth apron uniting kiln, flue & cooling stand (x = 6..112, y = 0..5, z = 6..82)
  g.box(6, 0, 6, 112, 5, 82, P.darkPaving);

  // Round red-brick firebox kiln drum (y = 6..44, r = 32) with iron tension bands & front glowing fire arch!
  lathe(g, cx, cz, [[6, 33], [12, 32], [38, 31], [44, 33]], P.redBrick);
  lathe(g, cx, cz, [[18, 31.8], [20, 31.8]], P.wroughtIron);
  lathe(g, cx, cz, [[34, 31.8], [36, 31.8]], P.wroughtIron);
  // Arched front stoking firebox mouth (z = 68..79, y = 6..26) revealing glowing coals & orange fire
  g.box(cx - 10, 6, 68, cx + 10, 26, 79, P.kilnBrickDark);
  g.box(cx - 7, 7, 66, cx + 7, 22, 78, P.emberRed, EMISSIVE_MAT);
  g.ellipsoid(cx, 12, 74, 5, 4, 4, P.flameCore, EMISSIVE_MAT);

  // Rear red-brick draft chimney stack with cast-iron damper cap (x = 42..58, z = 8..18, y = 6..106)
  g.box(42, 6, 8, 58, 102, 19, P.redBrick);
  g.box(40, 99, 6, 60, 103, 21, P.bluestone);
  g.box(44, 103, 10, 56, 107, 17, P.castIron);

  // Wide flanged cast-iron malt roasting pan atop kiln (y = 44..54, r = 33) filled with fragrant roasted malt!
  lathe(g, cx, cz, [[44, 33.5], [53, 34.5]], P.castIron);
  lathe(g, cx, cz, [[48, 30.5], [51, 30.5]], P.maltGold);
  // Concentric raked furrows of golden & dark-caramel roasted malt grains inside the iron pan
  for (const rFurrow of [8, 15, 22, 28]) {
    lathe(g, cx, cz, [[51, rFurrow], [52, rFurrow - 1.2]], rFurrow % 2 === 0 ? P.maltRoast : P.maltGold);
  }

  // Overhead oak & cast-iron bridge frame spanning the roasting pan (y = 53..78) with meshing brass bevel gears!
  g.box(15, 53, cz - 4, 21, 76, cz + 4, P.castIron);
  g.box(79, 53, cz - 4, 85, 76, cz + 4, P.castIron);
  g.box(14, 72, cz - 5, 92, 77, cz + 5, P.oakDark);

  // Vertical central steel stirrer shaft + 4-blade angled beechwood malt-turning paddles (y = 51..82)
  lathe(g, cx, cz, [[50, 2.5], [84, 2.5]], P.steelShaft);
  for (let arm = 0; arm < 4; arm += 1) {
    const ang = (arm * Math.PI) / 2 + 0.35;
    const ex = cx + Math.round(Math.cos(ang) * 26);
    const ez = cz + Math.round(Math.sin(ang) * 26);
    strand(g, [[cx, 56, cz], [ex, 56, ez]], P.wroughtIron, 1.3);
    // Angled wooden rake flights dipping into the roasted malt bed
    for (const frac of [0.4, 0.7, 0.95]) {
      const px = cx + Math.round(Math.cos(ang) * 26 * frac);
      const pz = cz + Math.round(Math.sin(ang) * 26 * frac);
      g.box(px - 2, 51, pz - 1, px + 2, 56, pz + 1, P.beechPale);
    }
  }

  // Horizontal bevel-gear drive shaft extending to right-hand spoked crank wheel (x = 50..104, y = 80)
  stampWheelOrGear(g, cx, 80, cz, 'y', 9, 4, 1, P.brassGear, P.castIron, 12, P.brassBright);
  stampDrumAxis(g, 0, 82, cz, 'x', cx, 102, 1.8, P.steelBright);
  stampWheelOrGear(g, cx + 9, 82, cz, 'x', 7, 3, 1, P.brassBright, P.brassGear, 10, P.brassBright);
  // Outboard bearing post & hand-crank flywheel at x = 96..108
  g.box(92, 6, cz - 3, 97, 84, cz + 3, P.oakDark);
  stampWheelOrGear(g, 102, 82, cz, 'x', 13, 9, 1, P.castIron, P.wroughtIron);
  g.box(103, 81, cz + 10, 110, 83, cz + 12, P.beechPale);

  // Side wooden trestle holding a wide round woven-bamboo malt cooling tray (`散热竹匾`, x = 86..110, z = 14..38)
  g.box(88, 6, 18, 106, 30, 36, P.oakBeam);
  lathe(g, 97, 27, [[31, 13], [34, 14]], P.bambooAged);
  lathe(g, 97, 27, [[33, 11.5], [34, 11.5]], P.maltGold);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/**
 * 12. 橄榄石碾油槽 (`c11_mch_olive_stone_edge_press`) — vs = 0.018m
 * ~1.98m x 1.78m x 1.87m: Heavy grooved octagonal/circular bluestone crushing basin filled with
 * crushed green olives & golden virgin oil, central vertical kingpost & horizontal wooden push-sweep
 * rolling a massive upright white-granite edge-runner millstone, plus brass filter spout & terracotta oil jar.
 */
export function buildOliveStoneEdgePress(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(116, 104, 110, vs);
  const cx = 56;
  const cz = 52;

  // Stone mill-floor apron uniting crushing basin & front-right terracotta amphora plinth (x = 8..108, z = 6..104)
  g.box(10, 0, 8, 104, 5, 102, P.flagPaving);

  // Heavy grooved circular/octagonal bluestone crushing basin (y = 6..28, r = 42) stamped via direct voxel writes (zero per-column g.box bloat!)
  for (let z = cz - 44; z <= cz + 44; z += 1) {
    for (let x = cx - 44; x <= cx + 44; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      const r = Math.hypot(dx, dz);
      if (oct <= 42) {
        for (let y = 6; y <= 19; y += 1) {
          setP(g, x, y, z, P.bluestone);
        }
        if (r >= 35 || r <= 11) {
          const curbMat = r <= 11 ? P.graniteMid : P.bluestone;
          for (let y = 20; y <= 28; y += 1) {
            setP(g, x, y, z, curbMat);
          }
        } else {
          const pomaceMat = (x * 3 + z * 5) % 4 === 0 ? P.oliveOilGold : (x + z) % 3 === 0 ? P.oliveDark : P.oliveGreen;
          for (let y = 20; y <= 23; y += 1) {
            setP(g, x, y, z, pomaceMat);
          }
        }
      }
    }
  }

  // Integrated front-left oak olive-basket & oil-jug staging counter (x = 12..34, z = 84..100, y = 6..42, 100% clear sky above!)
  for (const lx of [13, 31]) {
    for (const lz of [85, 97]) {
      g.box(lx, 6, lz, lx + 2, 39, lz + 2, P.oakDark);
    }
  }
  g.box(12, 39, 84, 34, 42, 100, P.oakHoney);

  // Overhead mortised timber yoke gantry anchoring top of rotating kingpost (x = 12..100, y = 6..96)
  for (const px of [13, 99]) {
    g.box(px - 3, 6, cz - 4, px + 3, 92, cz + 4, P.oakDark);
    strand(g, [[px, 68, cz - 14], [px, 90, cz]], P.oakBeam, 1.8);
    strand(g, [[px, 68, cz + 14], [px, 90, cz]], P.oakBeam, 1.8);
    g.box(px - 2, 6, cz - 16, px + 2, 70, cz - 12, P.oakBeam);
    g.box(px - 2, 6, cz + 12, px + 2, 70, cz + 16, P.oakBeam);
  }
  g.box(10, 90, cz - 5, 102, 96, cz + 5, P.oakDark);

  // Central turned hardwood kingpost spindle rotating inside brass journal collars (y = 28..98)
  lathe(g, cx, cz, [[28, 6.5], [34, 5.5], [56, 6.0], [88, 4.5], [98, 3.5]], P.oakHoney);
  lathe(g, cx, cz, [[29, 6.8], [32, 6.8]], P.brassGear);
  lathe(g, cx, cz, [[88, 5.0], [90, 5.0]], P.brassGear);

  // Horizontal stout beechwood sweep-beam & operator push-bar passing through kingpost along Z (z = 14..98, y = 45)
  stampDrumAxis(g, cx, 45, 0, 'z', 14, 98, 2.8, P.beechPale);
  g.box(cx - 10, 44, 96, cx + 10, 46, 99, P.redOak); // cross push-handle bar at +Z!

  // Massive Vertical Dressed White-Granite Edge-Runner Millstone (`立式白花岗岩大石碾轮`, rolling at cz - 22, y = 23..67, r = 22)!
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dy = -22; dy <= 22; dy += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 22.3) {
          const isHub = dist <= 5.5;
          const isChiselGroove = dist > 9 && Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0 && Math.abs(dz) === 7;
          const mat = isHub ? P.wroughtIron : isChiselGroove ? P.graniteMid : P.graniteLight;
          setP(g, cx + dx, 45 + dy, cz - 22 + dz, mat);
        }
      }
    }
  }
  // Curved iron-shod wooden pomace-scraper arm mounted on the opposite (+Z) side of the kingpost (z = cz + 18..28)
  strand(g, [[cx, 40, cz + 6], [cx + 12, 25, cz + 22], [cx + 4, 24, cz + 27]], P.oakDark, 1.6);

  // Side burnished-brass oil filter spout & glazed terracotta olive-oil amphora catching golden oil stream (x = 80, z = 88)
  g.box(74, 18, 79, 80, 22, 89, P.brassBright);
  g.box(77, 17, 88, 79, 21, 90, P.oliveOilGold);
  lathe(g, 78, 92, [[6, 6.5], [13, 9.5], [18, 6.0], [20, 7.2]], P.terracottaJar);
  lathe(g, 78, 92, [[18, 5.0], [19, 5.0]], P.oliveOilGold);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/**
 * 13. 甘蔗铁辊榨机 (`c11_mch_cane_iron_roller_crusher`) — vs = 0.016m
 * ~1.66m x 1.65m x 1.15m: Bolted heavy-oak stand, sloped burnished-copper juice catch pan & chute,
 * 3 vertical fluted cast-iron crushing rollers synchronized by 3 intermeshing top brass bull gears &
 * overhead sweep crank, inclined wooden feed trough stuffed with green/purple sugarcane stalks, and juice tub.
 */
export function buildCaneIronRollerCrusher(id, ctx = {}) {
  const vs = 0.016;
  const g = grid(110, 108, 78, vs);

  // Grounded stone & oak floor runners uniting crusher stand and front juice bucket (x = 8..102, y = 0..5, z = 8..72)
  g.box(10, 0, 8, 100, 5, 72, P.oakDark);

  // 4 heavy bolted-oak trestle legs & cross-braced machinery table (x = 20..88, y = 6..42, z = 14..56)
  for (const lx of [22, 82]) {
    for (const lz of [16, 50]) {
      g.box(lx, 6, lz, lx + 6, 42, lz + 6, P.oakBeam);
      g.box(lx - 1, 20, lz - 1, lx + 7, 23, lz + 7, P.wroughtIron);
    }
    strand(g, [[lx + 3, 10, 20], [lx + 3, 40, 50]], P.oakHoney, 1.6);
  }
  g.box(18, 40, 14, 90, 45, 58, P.oakDark);

  // Sloped burnished-copper juice collection bedpan & forward pouring lip into oak juice tub (z = 56..70)
  g.box(22, 45, 18, 86, 48, 56, P.copperBody);
  g.box(48, 42, 55, 60, 47, 66, P.copperBright);
  g.box(52, 24, 64, 56, 45, 66, P.caneJuice); // streaming golden-green cane juice!
  lathe(g, 54, 63, [[6, 8.5], [22, 10.0]], P.oakHoney);
  lathe(g, 54, 63, [[11, 9.6], [13, 9.6]], P.wroughtIron);
  lathe(g, 54, 63, [[20, 8.5], [21, 8.5]], P.caneJuice);

  // Three vertical fluted cast-iron crushing rollers arranged in tight triangular nip (y = 48..84)
  const rollers = [
    { x: 40, z: 36, r: 9.0, gearR: 10 },
    { x: 56, z: 32, r: 9.5, gearR: 11, master: true },
    { x: 71, z: 36, r: 9.0, gearR: 10 },
  ];
  rollers.forEach((rl) => {
    for (let ry = 48; ry <= 83; ry += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const dist = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          const flute = Math.cos(ang * 14) * 0.7;
          if (dist <= rl.r + flute) {
            const mat = dist >= rl.r - 0.5 ? P.steelShaft : P.castIron;
            setP(g, rl.x + dx, ry, rl.z + dz, mat);
          }
        }
      }
    }
    // Top steel journal neck & meshing horizontal brass bull gear at y = 87..91!
    lathe(g, rl.x, rl.z, [[84, 3.5], [93, 3.5]], P.steelBright);
    stampWheelOrGear(g, rl.x, 89, rl.z, 'y', rl.gearR, 5, 2, P.brassGear, P.castIron, 14, P.brassBright);
  });

  // Cast-iron top entablature bridge clamping all 3 roller journals (x = 24..86, y = 83..86, z = 24..48)
  g.box(24, 83, 25, 86, 86, 46, P.castIron);
  g.box(25, 48, 25, 29, 84, 46, P.wroughtIron);
  g.box(81, 48, 25, 85, 84, 46, P.wroughtIron);

  // Master king-shaft rising to overhead arched sweep-crank lever & counterweight (y = 93..104)
  lathe(g, 56, 32, [[93, 3.2], [102, 3.2]], P.steelBright);
  strand(g, [[22, 98, 46], [56, 101, 32], [94, 96, 18]], P.redOak, 2.0);
  g.box(20, 88, 45, 23, 98, 48, P.beechPale); // vertical hand-grip drop handle

  // Left-side inclined wooden cane feed chute stuffed with jointed green & purple sugarcane stalks (x = 8..36)
  for (let fx = 10; fx <= 34; fx += 1) {
    const fy = 66 - Math.round(((fx - 10) / 24) * 8);
    g.box(fx, fy, 28, fx, fy + 4, 44, P.beechPale);
  }
  for (const [czS, caneMat, yOff] of [
    [31, P.caneGreen, 2],
    [35, P.canePurple, 4],
    [39, P.caneGreen, 3],
    [42, P.canePurple, 1],
  ]) {
    strand(g, [[8, 72 + yOff, czS], [38, 60, czS]], caneMat, 1.6);
  }
  // Integrated front-right oak cane-staging & jar counter (x = 68..98, z = 50..70, y = 5..45, 100% clear sky above!)
  for (const lx of [70, 94]) {
    for (const lz of [52, 66]) {
      g.box(lx, 5, lz, lx + 3, 42, lz + 3, P.oakBeam);
    }
  }
  g.box(68, 42, 50, 98, 48, 70, P.oakDark);

  // Right-side crushed pale fibrous bagasse exit chute (x = 76..100)
  for (let bx = 76; bx <= 98; bx += 1) {
    const by = 56 - Math.round(((bx - 76) / 22) * 8);
    g.box(bx, by, 30, bx, by + 3, 42, bx > 82 ? P.sawdustGold : P.beechPale);
  }

  ensureSingleComponent(g, 54, 2, 36);
  return finish(id, g, ctx);
}

/**
 * 14. 黄油手摇搅桶 (`c11_mch_hand_crank_butter_churn`) — vs = 0.014m
 * ~1.37m x 1.46m x 0.95m: Clean white-pine A-frame cradle suspending a rotatable brass-hooped oak
 * barrel butter churn with brass bevel-gear hand crank, paired with a linen-draped dairy molding table
 * stacked with stamped golden butter bricks, wooden butter paddles, and ceramic cream pitcher.
 */
export function buildHandCrankButterChurn(id, ctx = {}) {
  const vs = 0.014;
  const g = grid(104, 110, 74, vs);

  // Scrubbed white-pine dairy base board uniting churn trestle & butter-molding table (x = 6..98, y = 0..5, z = 6..68)
  g.box(6, 0, 6, 98, 4, 68, P.oakHoney);
  g.box(8, 4, 8, 96, 5, 66, P.whitePine);

  // Left Machine (x = 10..62, z = 12..62): Sturdy white-pine A-frame cradle suspending rotary barrel churn!
  for (const ax of [12, 56]) {
    strand(g, [[ax + 2, 6, 14], [ax + 2, 64, 36]], P.whitePine, 2.5);
    strand(g, [[ax + 2, 6, 60], [ax + 2, 64, 38]], P.whitePine, 2.5);
    g.box(ax, 28, 22, ax + 4, 32, 52, P.beechPale);
    g.box(ax - 1, 60, 33, ax + 5, 68, 41, P.brassGear); // brass trunnion bearing block
  }

  // Horizontal trunnion shaft & brass-hooped coopered oak barrel churn (center x = 36, y = 64, z = 37)
  stampDrumAxis(g, 0, 64, 37, 'x', 6, 66, 2.0, P.steelBright);
  lathe(
    g,
    36,
    37,
    [
      [38, 13.5],
      [50, 17.5],
      [64, 18.5],
      [78, 17.5],
      [90, 14.0],
    ],
    P.oakHoney
  );
  // Gleaming polished brass barrel hoops, latched cream lid & brass sight-glass bung!
  for (const hy of [43, 55, 73, 85]) {
    const hr = hy === 43 || hy === 85 ? 15.2 : 18.2;
    lathe(g, 36, 37, [[hy, hr], [hy + 2, hr]], P.brassBright);
  }
  lathe(g, 36, 37, [[91, 14.5], [94, 12.0]], P.whitePine);
  g.box(34, 94, 35, 38, 103, 39, P.brassBright); // top lid clamp screw & vent valve

  // Left-flank mechanical advantage brass gear & spoked hand-crank wheel (x = 6..11, y = 64, z = 37)
  stampWheelOrGear(g, 9, 64, 37, 'x', 13, 8, 1, P.brassGear, P.castIron, 14, P.brassBright);
  g.box(5, 63, 47, 10, 65, 49, P.redOak); // turned wooden crank grip

  // Right Dairy Molding Table extended cleanly across z = 14..66 (front z = 54..65 bare scrubbed beechwood worktop!)
  for (const lx of [66, 90]) {
    for (const lz of [16, 60]) {
      g.box(lx, 6, lz, lx + 4, 48, lz + 4, P.whitePine);
    }
  }
  g.box(64, 48, 14, 96, 51, 66, P.beechPale);

  // Pyramid of golden embossed butter bricks, ridged wooden butter-scotching paddles & cream pitcher!
  g.box(70, 53, 38, 80, 58, 52, P.butterGold);
  g.box(82, 53, 38, 92, 58, 52, P.butterGold);
  g.box(75, 59, 40, 86, 64, 50, P.butterGold);
  relief(g, 77, 64, 42, 6, 1, P.silkSaffron); // embossed wheat-stamp impression on top butter brick!

  // Pair of grooved wooden butter paddles (`木拍板`) & glazed white ceramic buttermilk pitcher
  g.box(68, 53, 24, 76, 55, 32, P.oakHoney);
  g.box(71, 53, 32, 73, 55, 36, P.redOak);
  lathe(g, 86, 24, [[53, 5.0], [63, 6.2], [68, 4.0], [71, 4.8]], P.feltWhite);
  lathe(g, 86, 24, [[69, 3.8], [70, 3.8]], P.creamWhite);

  ensureSingleComponent(g, 48, 2, 37);

  // Clean crisp linen dairy cloth draping across the butter-molding side table (`drape`)
  drape(
    g,
    30,
    18,
    (iu, iv) => {
      const z = 22 + iu;
      if (iv <= 14) {
        return [66 + iv * 2, 52, z];
      }
      return [96, 52 - (iv - 14) * 3, z];
    },
    (x, y, z) => ((z % 6 === 0) ? P.silkIndigo(x, y, z) : P.linenRaw(x, y, z))
  );

  return finish(id, g, ctx);
}

/**
 * 15. 香料风选筛机 (`c11_mch_spice_wind_winnow_sifter`) — vs = 0.017m
 * ~1.97m x 1.75m x 1.09m: Mortised wood rotary-fan winnower with circular coopered fan drum & belt-pulley
 * hand crank on the left, flared top walnut spice hopper, inclined dual-deck woven-bamboo oscillating
 * riddle sieves in the belly, and twin clean-grain / chaff discharge chutes feeding box & rattan basket.
 */
export function buildSpiceWindWinnowSifter(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(122, 108, 70, vs);
  const cz = 35;

  // Grounded hardwood skids uniting winnower legs, front spice chest, chaff basket & spice-weighing counter (x = 8..116, z = 8..64)
  g.box(8, 0, 8, 116, 4, 64, P.oakDark);
  for (const lx of [85, 111]) {
    for (const lz of [53, 60]) {
      g.box(lx, 5, lz, lx + 2, 41, lz + 2, P.walnutRich);
    }
  }
  g.box(84, 42, 52, 114, 45, 63, P.beechPale);

  // 4 mortised oak winnower posts & enclosed wind-tunnel body (x = 20..98, y = 5..74, z = 18..52)
  for (const px of [22, 54, 92]) {
    for (const pz of [18, 48]) {
      g.box(px, 5, pz, px + 4, 74, pz + 4, P.oakBeam);
    }
  }
  // Side wooden wind-tunnel panels with open central inspection window revealing dual oscillating bamboo sieves!
  g.box(46, 26, 19, 96, 72, 21, P.oakHoney);
  g.box(46, 26, 49, 96, 72, 51, P.oakHoney);
  g.clearBox(56, 34, 48, 88, 62, 52); // cut away front wind-chamber window to expose the twin bamboo sieves!

  // Left Circular Coopered-Wood Rotary Fan Housing (`圆形木鼓风壳`, center x = 32, y = 48, z = 18..52, r = 22)
  for (let z = 18; z <= 52; z += 1) {
    for (let dy = -22; dy <= 22; dy += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 22.3) {
          const isSideFace = z === 18 || z === 52;
          const isIntakeOpen = isSideFace && dist < 10;
          if (isIntakeOpen) {
            // Internal radial wooden fan paddles visible through the air intake port!
            if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) setP(g, 32 + dx, 48 + dy, z, P.beechPale);
          } else {
            const mat = dist >= 20.5 ? P.oakDark : isSideFace ? P.walnutRich : P.oakHoney;
            setP(g, 32 + dx, 48 + dy, z, mat);
          }
        }
      }
    }
  }
  // Front belt-pulley & geared hand-crank driving the rotary fan axle (z = 53..60)
  stampDrumAxis(g, 32, 48, 0, 'z', 15, 58, 2.0, P.steelShaft);
  stampWheelOrGear(g, 32, 48, 55, 'z', 11, 7, 1, P.brassGear, P.oakDark, 12, P.brassBright);
  // Leather belt linking fan drive wheel to eccentric sieve-shaker pulley at x = 56!
  stampWheelOrGear(g, 56, 44, 55, 'z', 6, 3, 1, P.brassBright, P.castIron);
  strand(g, [[32, 58, 55], [56, 49, 55]], P.leatherDark, 1.0);
  strand(g, [[32, 38, 55], [56, 39, 55]], P.leatherDark, 1.0);
  g.box(22, 47, 57, 32, 49, 61, P.redOak); // wooden crank handle

  // Top deck frame seating the flared hopper solidly onto all wind-tunnel posts
  g.box(46, 71, 18, 96, 74, 52, P.oakDark);

  // Top Inverted-Trapezoid Flared Walnut Spice Feed Hopper (`顶置倒梯形进料大木斗`, x = 48..84, y = 73..103)
  for (let hy = 73; hy <= 102; hy += 1) {
    const flare = Math.round(((hy - 73) / 29) * 11);
    g.box(58 - flare, hy, 26 - Math.floor(flare * 0.5), 76 + flare, hy, 44 + Math.floor(flare * 0.5), P.walnutRich);
    if (hy >= 80 && hy <= 97) {
      g.box(
        60 - flare,
        hy,
        28 - Math.floor(flare * 0.5),
        74 + flare,
        hy,
        42 + Math.floor(flare * 0.5),
        hy % 3 === 0 ? P.spiceChili : hy % 2 === 0 ? P.silkSaffron : P.spicePepper
      );
    }
  }
  g.box(64, 72, 48, 70, 82, 53, P.brassBright); // brass feed-rate slide gate

  // Inclined Dual-Layer Woven-Bamboo & Brass-Mesh Oscillating Riddle Sieves inside belly (x = 52..96, y = 34..62)
  for (const yBase of [46, 58]) {
    for (let sx = 52; sx <= 96; sx += 1) {
      const sy = yBase - Math.round(((sx - 52) / 44) * 10);
      for (let sz = 22; sz <= 48; sz += 1) {
        const isEdge = sz <= 23 || sz >= 47;
        const mat = isEdge ? P.redOak : (sx + sz) % 2 === 0 ? P.bambooAged : P.brassGear;
        setP(g, sx, sy, sz, mat);
      }
    }
  }

  // Dual Discharge Outlets:
  // 1) Lower front clean-spice inclined chute pouring graded whole spices into a brass-bound walnut chest (z = 48..62)
  for (let dz = 36; dz <= 55; dz += 1) {
    const cy = 28 - Math.round(((dz - 36) / 19) * 10);
    g.box(64, cy, dz, 76, cy + 3, dz, P.walnutRich);
  }
  g.box(60, 5, 50, 80, 17, 62, P.walnutRich);
  relief(g, 62, 7, 62, 16, 8, P.brassGear);
  g.box(63, 17, 52, 77, 19, 60, P.silkSaffron);

  // 2) Right-end blown-chaff wind hood & woven rattan chaff basket catching light spice husks (x = 96..115)
  g.box(96, 38, 22, 106, 62, 48, P.oakHoney);
  lathe(g, 106, 35, [[5, 8.5], [22, 10.5]], P.rattanWeave);
  g.ellipsoid(106, 23, 35, 8.5, 3.0, 8.5, P.sawdustGold);

  ensureSingleComponent(g, 60, 2, cz);
  return finish(id, g, ctx);
}

/* ==========================================================================
 * GROUP B: 1 MONUMENTAL HOROLOGICAL CARILLON CHIME CALIBRATOR (`0.032m`)
 * Category: `vehicles_ships_and_mechanisms` (`vs <= 0.040m`, span >= 42x36x64, longest >= 1.5m)
 * ========================================================================== */

/**
 * 16. 钟表齿轮校架 (`c11_mch_clockwork_chime_calibrator`) — vs = 0.032m
 * ~2.46m x 2.88m x 2.27m (`77 x 90 x 71 >= 42 x 36 x 64`, longest edge 2.88m >= 1.5m):
 * Heavy brass-bound walnut acoustic resonance podium with front pitch-tuning console & rear soundbox
 * ensuring Z span = 71 (>= 64!), soaring twin carved walnut & fluted-steel gantry towers,
 * graduated rank of 8 cast-bronze carillon bells & 8 burnished-copper resonator organ pipes,
 * central pinned brass clockwork cam barrel actuating 8 bright-steel striking hammers,
 * exposed meshing brass escapement gear train, and a large spoked brass balance-wheel metronome.
 */
export function buildClockworkChimeCalibrator(id, ctx = {}) {
  const vs = 0.032;
  const g = grid(84, 96, 78, vs);
  const cx = 42;
  const cz = 39;

  // 1. Deep Brass-Bound Walnut Acoustic Resonance Podium & Front/Rear Consoles (x = 4..80, y = 0..16, z = 4..74 -> spanZ = 71 >= 64!)
  g.box(4, 0, 4, 80, 5, 74, P.oakDark);
  g.box(6, 5, 6, 78, 14, 72, P.walnutRich);
  // Brass corner mouldings & acoustic F-hole soundboard vents along podium sides
  g.box(5, 4, 5, 79, 6, 7, P.brassGear);
  g.box(5, 4, 71, 79, 6, 73, P.brassGear);
  g.box(5, 13, 5, 79, 15, 7, P.brassBright);
  g.box(5, 13, 71, 79, 15, 73, P.brassBright);
  relief(g, 16, 7, 72, 52, 5, P.brassGear);

  // Front Horologist's Pitch-Vernier & Manual Test-Key Console Desk (x = 16..68, y = 14..25, z = 56..72)
  g.box(16, 14, 56, 68, 22, 71, P.walnutRich);
  g.box(18, 22, 58, 66, 24, 70, P.brassGear);
  // 8 ivory-and-ebony calibration test keys & 3 circular engraved brass degree dials on console slope!
  for (let k = 0; k < 8; k += 1) {
    const kx = 21 + k * 6;
    g.box(kx, 24, 62, kx + 3, 25, 69, P.marbleSlab);
    g.box(kx + 3, 25, 60, kx + 4, 26, 65, P.castIron);
  }
  for (const dx of [26, 42, 58]) {
    g.ellipsoid(dx, 26, 58, 3.5, 3.5, 1.5, P.brassBright);
    setP(g, dx, 27, 59, P.silkCrimson);
  }

  // Rear Acoustic Bellows & Mahogany Soundbox Cabinet (x = 14..70, y = 14..34, z = 6..22)
  g.box(14, 14, 6, 70, 32, 22, P.redOak);
  relief(g, 18, 17, 6, 48, 12, P.brassGear);

  // 2. Rank of 8 Graduated Burnished-Copper Acoustic Resonator Pipes rising from rear soundbox (z = 16, y = 32..78)
  for (let p = 0; p < 8; p += 1) {
    const px = 19 + p * 6 + (p >= 4 ? 2 : 0);
    const pipeTop = 76 - p * 4;
    lathe(g, px, 16, [[32, 2.2], [pipeTop, 2.2], [pipeTop + 2, 2.8]], p % 2 === 0 ? P.copperBright : P.copperBody);
    g.box(px - 1, 37, 18, px + 1, 39, 19, P.castIron); // organ pipe lip mouth
  }

  // 3. Soaring Twin Carved-Walnut & Fluted-Steel Gantry Towers (left x = 10..16, right x = 68..74, y = 15..84)
  for (const tx of [10, 68]) {
    g.box(tx, 15, 28, tx + 6, 82, 48, P.walnutRich);
    // Fluted bright-steel guide pillars flanking each gantry upright
    lathe(g, tx + 1, 27, [[15, 1.8], [82, 1.8]], P.steelBright);
    lathe(g, tx + 5, 49, [[15, 1.8], [82, 1.8]], P.steelBright);
    g.box(tx - 1, 46, 26, tx + 7, 50, 50, P.brassGear);
    g.box(tx - 1, 78, 26, tx + 7, 83, 50, P.brassBright);
  }

  // Carved Double-Tier Architrave Crown Beam & Central Escapement Crest Wheel (y = 80..93, z = 30..46)
  g.box(8, 81, 30, 76, 86, 46, P.walnutRich);
  g.box(14, 86, 33, 70, 89, 43, P.redOak);
  stampWheelOrGear(g, cx, 88, 38, 'z', 7, 4, 2, P.brassBright, P.brassGear, 12, P.brassBright);

  // 4. Graduated Rank of 8 Cast-Bronze & Verdigris Carillon Chime Bells suspended from upper rack (y = 54..80, z = 38)
  for (let b = 0; b < 8; b += 1) {
    const bx = 20 + b * 6 + (b >= 4 ? 2 : 0);
    const bellR = Math.max(2.4, 4.6 - b * 0.28);
    const bellBot = 56 + Math.floor(b * 1.4);
    g.box(bx, 76, 38, bx, 81, 38, P.wroughtIron); // iron suspension shackle
    lathe(
      g,
      bx,
      38,
      [
        [bellBot, bellR],
        [bellBot + 3, bellR * 0.84],
        [73, bellR * 0.65],
        [76, bellR * 0.38],
      ],
      b % 3 === 0 ? P.bronzePatina : P.bronzeBell
    );
    lathe(g, bx, 38, [[bellBot + 1, bellR + 0.3], [bellBot + 2, bellR + 0.2]], P.brassBright);
  }

  // 5. Central Horizontal Pinned Brass Clockwork Cam Barrel (`满布拨钉的黄铜发条音乐滚筒`, x = 16..68, cy = 36, cz = 42, r = 8)
  stampDrumAxis(g, 0, 36, 42, 'x', 13, 71, 2.5, P.steelShaft);
  stampDrumAxis(g, 0, 36, 42, 'x', 18, 66, 7.5, P.brassGear);
  // Helical rows of gleaming bright-steel & gold trip-pins protruding around the brass cam barrel!
  for (let px = 20; px <= 64; px += 3) {
    const pinAng = px * 0.85;
    const py = 36 + Math.round(Math.sin(pinAng) * 8.5);
    const pz = 42 + Math.round(Math.cos(pinAng) * 8.5);
    setP(g, px, py, pz, P.steelBright);
    const py2 = 36 + Math.round(Math.sin(pinAng + 2.1) * 8.5);
    const pz2 = 42 + Math.round(Math.cos(pinAng + 2.1) * 8.5);
    setP(g, px, py2, pz2, P.brassBright);
  }

  // Bank of 8 Pivoted Bright-Steel Chime Hammers linking cam-barrel trip levers up to the 8 bronze bells!
  g.box(16, 46, 47, 68, 48, 49, P.steelShaft); // common hammer pivot arbor
  for (let h = 0; h < 8; h += 1) {
    const hx = 20 + h * 6 + (h >= 4 ? 2 : 0);
    const bellBot = 56 + Math.floor(h * 1.4);
    const swingZ = h % 3 === 1 ? 42 : 44;
    // Follower cam-shoe touching barrel + rising steel hammer shank + brass striker head poised at bell rim!
    strand(g, [[hx, 40, 48], [hx, 47, 48], [hx, bellBot + 1, swingZ]], P.steelBright, 0.9);
    g.box(hx - 1, bellBot, swingZ - 1, hx + 1, bellBot + 2, swingZ + 1, P.brassBright);
  }

  // 6. Left Tower Exposed Coiled Mainspring Drum & Multi-Stage Brass Gear Train (`x = 5..14`)
  stampDrumAxis(g, 0, 28, 38, 'x', 5, 11, 8.5, P.copperBody);
  stampWheelOrGear(g, 6, 36, 42, 'x', 11, 7, 1, P.brassGear, P.castIron, 16, P.brassBright);
  stampWheelOrGear(g, 6, 52, 36, 'x', 8, 4, 1, P.brassBright, P.brassGear, 12, P.brassBright);
  // Winding crank handle on left mainspring arbor
  g.box(3, 27, 37, 6, 29, 47, P.steelBright);
  g.box(1, 27, 45, 4, 29, 47, P.redOak);

  // 7. Right Tower Large Spoked Brass Balance-Wheel & Jewel-Bearing Escapement Metronome (`x = 75..79`, cy = 48, cz = 38)
  stampDrumAxis(g, 0, 48, 38, 'x', 71, 78, 2.0, P.steelBright);
  stampWheelOrGear(g, 77, 48, 38, 'x', 13, 10, 1, P.brassBright, P.brassGear, 16, P.brassBright);
  // Ruby jewel-bearing cap & vertical metronome pendulum rod with sliding brass tempo weight
  g.ellipsoid(79, 48, 38, 1.5, 2.0, 2.0, P.silkCrimson, EMISSIVE_MAT);
  strand(g, [[76, 48, 38], [76, 20, 42]], P.steelBright, 1.0);
  g.box(75, 25, 40, 78, 30, 44, P.brassBright);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & ENTRY UPGRADER (16 Entries -> Full Pack 32/32 PASS)
 * ========================================================================== */

export const PART2_OBJECT_SPECS = Object.freeze({
  // Group A: 15 Artisan Workshop Machines (`furnishings_and_interiors`)
  c11_mch_treadle_shuttle_loom: {
    build: buildTreadleShuttleLoom,
    vs: 0.017,
    span: [107, 104, 85],
  },
  c11_mch_four_vat_stepped_dyeworks: {
    build: buildFourVatSteppedDyeworks,
    vs: 0.0175,
    span: [129, 100, 73],
  },
  c11_mch_movable_lead_type_press: {
    build: buildMovableLeadTypePress,
    vs: 0.017,
    span: [111, 117, 75],
  },
  c11_mch_bamboo_screen_paper_vat: {
    build: buildBambooScreenPaperVat,
    vs: 0.017,
    span: [123, 98, 75],
  },
  c11_mch_luthier_steam_rib_bender: {
    build: buildLuthierSteamRibBender,
    vs: 0.0155,
    span: [105, 93, 55],
  },
  c11_mch_water_driven_rip_sawmill: {
    build: buildWaterDrivenRipSawmill,
    vs: 0.019,
    span: [142, 104, 63],
  },
  c11_mch_leather_tanning_tumbler: {
    build: buildLeatherTanningTumbler,
    vs: 0.017,
    span: [111, 89, 71],
  },
  c11_mch_tailor_steam_press_board: {
    build: buildTailorSteamPressBoard,
    vs: 0.0165,
    span: [113, 93, 55],
  },
  c11_mch_pottery_kick_throw_wheel: {
    build: buildPotteryKickThrowWheel,
    vs: 0.0155,
    span: [93, 84, 65],
  },
  c11_mch_oak_screw_wine_press: {
    build: buildOakScrewWinePress,
    vs: 0.0175,
    span: [95, 125, 75],
  },
  c11_mch_malt_roast_stir_kiln: {
    build: buildMaltRoastStirKiln,
    vs: 0.0175,
    span: [107, 108, 77],
  },
  c11_mch_olive_stone_edge_press: {
    build: buildOliveStoneEdgePress,
    vs: 0.018,
    span: [95, 99, 95],
  },
  c11_mch_cane_iron_roller_crusher: {
    build: buildCaneIronRollerCrusher,
    vs: 0.016,
    span: [94, 104, 66],
  },
  c11_mch_hand_crank_butter_churn: {
    build: buildHandCrankButterChurn,
    vs: 0.014,
    span: [94, 104, 63],
  },
  c11_mch_spice_wind_winnow_sifter: {
    build: buildSpiceWindWinnowSifter,
    vs: 0.017,
    span: [109, 103, 56],
  },

  // Group B: 1 Monumental Clockwork Chime Calibrator (`vehicles_ships_and_mechanisms`)
  c11_mch_clockwork_chime_calibrator: {
    build: buildClockworkChimeCalibrator,
    vs: 0.032,
    span: [80, 96, 71],
  },
});

function round4P2(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

const W08_PART2_FURN_WORKTOP_SPECS = Object.freeze({
  c11_mch_four_vat_stepped_dyeworks: {
    // Solid oak skein-wringing worktop x = 64..78, z = 17..40 at ySolid = 44
    rectsGrid: [[65, 77, 18, 39]],
    ySolid: 44,
  },
  c11_mch_bamboo_screen_paper_vat: {
    // Solid cypress couching bench x = 82..120, z = 10..24 at ySolid = 44
    rectsGrid: [[84, 118, 11, 23]],
    ySolid: 44,
  },
  c11_mch_leather_tanning_tumbler: {
    // Solid beechwood hide-grading worktop x = 98..114, z = 10..24 at ySolid = 46
    rectsGrid: [[99, 113, 11, 23]],
    ySolid: 46,
  },
  c11_mch_cane_iron_roller_crusher: {
    // Solid oak cane-staging counter x = 68..98, z = 57..70 at ySolid = 48
    rectsGrid: [[70, 96, 58, 69]],
    ySolid: 48,
  },
  c11_mch_hand_crank_butter_churn: {
    // Solid scrubbed-beechwood front butter-packaging worktop x = 64..96, z = 54..66 at ySolid = 51
    rectsGrid: [[66, 94, 54, 65]],
    ySolid: 51,
  },
  c11_mch_movable_lead_type_press: {
    // Solid white-marble galley-proof tabletop x = 72..112, z = 62..77 at ySolid = 47
    rectsGrid: [[74, 110, 62, 75]],
    ySolid: 47,
  },
  c11_mch_luthier_steam_rib_bender: {
    // Solid oiled-walnut luthier workbench front-left deck x = 10..53, z = 46..57 at ySolid = 54
    rectsGrid: [[11, 52, 46, 56]],
    ySolid: 54,
  },
  c11_mch_pottery_kick_throw_wheel: {
    // Solid beechwood clay-wedging tabletop x = 68..98, z = 55..70 at ySolid = 51
    rectsGrid: [[70, 96, 56, 69]],
    ySolid: 51,
  },
  c11_mch_oak_screw_wine_press: {
    // Solid oak bottle & harvest-crate staging counter x = 76..100, z = 58..78 at ySolid = 42
    rectsGrid: [[78, 98, 60, 76]],
    ySolid: 42,
  },
  c11_mch_olive_stone_edge_press: {
    // Solid oak olive-basket & oil-jug staging counter x = 12..34, z = 84..100 at ySolid = 42
    rectsGrid: [[14, 32, 86, 98]],
    ySolid: 42,
  },
  c11_mch_treadle_shuttle_loom: {
    // Solid honey-oak front weaver's bench worktop left of shuttle pocket at ySolid = 32
    rectsGrid: [[25, 76, 77, 87]],
    ySolid: 32,
  },
  c11_mch_water_driven_rip_sawmill: {
    // Solid honey-oak sawn-plank grading outfeed trestle table x = 100..142, z = 10..24 at ySolid = 41
    rectsGrid: [[102, 140, 11, 23]],
    ySolid: 41,
  },
  c11_mch_tailor_steam_press_board: {
    // Solid scrubbed-beechwood front tailor chalking & shears counter x = 38..74, z = 50..61 at ySolid = 47
    rectsGrid: [[40, 72, 51, 60]],
    ySolid: 47,
  },
  c11_mch_spice_wind_winnow_sifter: {
    // Solid beechwood front-right spice-weighing & jar-packing counter x = 84..114, z = 52..63 at ySolid = 45
    rectsGrid: [[86, 112, 53, 62]],
    ySolid: 45,
  },
});

const W08_PART2_META_CACHE = new Map();

function makePart2SocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4P2(Math.sin(halfYaw));
  const cosHalf = round4P2(Math.cos(halfYaw));
  const cosYaw = round4P2(Math.cos(yawRad));
  const sinYaw = round4P2(Math.sin(yawRad));
  const px = round4P2(position.x);
  const py = round4P2(position.y);
  const pz = round4P2(position.z);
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

function buildErgonomicFrontSocketsPart2(entry, w, d) {
  const baseSock = entry.interactionSockets?.[0];
  const actionBase = baseSock?.actionId || 'operate_workshop_machine';
  const rolePrefix = entry.furnishingMeta?.functionalSlotType || 'workbench_anvil';
  const xOff = round4P2(Math.min(0.28, w * 0.2));
  const contactZ0 = round4P2(d * 0.5 + 0.18);
  const approachZ0 = round4P2(d * 0.5 + 0.46);
  const exitZ0 = round4P2(d * 0.5 + 0.62);
  const contactZ1 = round4P2(d * 0.5 + 0.22);
  const approachZ1 = round4P2(d * 0.5 + 0.50);
  const exitZ1 = round4P2(d * 0.5 + 0.66);

  return Object.freeze([
    Object.freeze({
      id: `sock_${entry.id}_operator`,
      socketRole: `${rolePrefix}_operator`,
      entityId: entry.id,
      floorId: 0,
      actionId: actionBase,
      approachLocal: makePart2SocketTransform(`sock_${entry.id}_operator_approach`, { x: -xOff, y: 0, z: approachZ0 }, Math.PI),
      contactLocal: makePart2SocketTransform(`sock_${entry.id}_operator_contact`, { x: -xOff, y: 0, z: contactZ0 }, Math.PI),
      exitLocal: makePart2SocketTransform(`sock_${entry.id}_operator_exit`, { x: -xOff, y: 0, z: exitZ0 }, Math.PI),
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
      approachLocal: makePart2SocketTransform(`sock_${entry.id}_assistant_approach`, { x: xOff, y: 0, z: approachZ1 }, Math.PI),
      contactLocal: makePart2SocketTransform(`sock_${entry.id}_assistant_contact`, { x: xOff, y: 0, z: contactZ1 }, Math.PI),
      exitLocal: makePart2SocketTransform(`sock_${entry.id}_assistant_exit`, { x: xOff, y: 0, z: exitZ1 }, Math.PI),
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

function getMeasuredPart2Meta(id, spec) {
  if (W08_PART2_META_CACHE.has(id)) return W08_PART2_META_CACHE.get(id);
  let capturedGrid = null;
  const h = spec.build(id, {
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
  const wt = W08_PART2_FURN_WORKTOP_SPECS[id];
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
  W08_PART2_META_CACHE.set(id, meta);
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
  c11_mch_bamboo_screen_paper_vat: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([92, 82, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.92, y: 0, z: -0.43 }), max: Object.freeze({ x: 0.92, y: 1.64, z: 0.43 }) }), oneArg: false }),
  c11_mch_cane_iron_roller_crusher: Object.freeze({ mod: _atFwMod1, vs: 0.02, span: Object.freeze([66, 69, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.66, y: 0, z: -0.52 }), max: Object.freeze({ x: 0.66, y: 1.38, z: 0.52 }) }), oneArg: false }),
  c11_mch_four_vat_stepped_dyeworks: Object.freeze({ mod: _atFwMod2, vs: 0.02, span: Object.freeze([114, 85, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -1.14, y: 0, z: -0.4 }), max: Object.freeze({ x: 1.14, y: 1.7, z: 0.4 }) }), oneArg: false }),
  c11_mch_leather_tanning_tumbler: Object.freeze({ mod: _atFwMod3, vs: 0.02, span: Object.freeze([102, 71, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -0.51 }), max: Object.freeze({ x: 1.02, y: 1.42, z: 0.51 }) }), oneArg: false }),
  c11_mch_luthier_steam_rib_bender: Object.freeze({ mod: _atFwMod4, vs: 0.02, span: Object.freeze([70, 59, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7, y: 0, z: -0.38 }), max: Object.freeze({ x: 0.7, y: 1.18, z: 0.38 }) }), oneArg: false }),
  c11_mch_movable_lead_type_press: Object.freeze({ mod: _atFwMod5, vs: 0.02, span: Object.freeze([91, 99, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0, z: -0.47 }), max: Object.freeze({ x: 0.91, y: 1.98, z: 0.47 }) }), oneArg: false }),
  c11_mch_oak_screw_wine_press: Object.freeze({ mod: _atFwMod6, vs: 0.02, span: Object.freeze([72, 85, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0, z: -0.52 }), max: Object.freeze({ x: 0.72, y: 1.7, z: 0.52 }) }), oneArg: false }),
  c11_mch_olive_stone_edge_press: Object.freeze({ mod: _atFwMod7, vs: 0.02, span: Object.freeze([115, 81, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -1.15, y: 0, z: -0.67 }), max: Object.freeze({ x: 1.15, y: 1.62, z: 0.67 }) }), oneArg: false }),
  c11_mch_pottery_kick_throw_wheel: Object.freeze({ mod: _atFwMod8, vs: 0.02, span: Object.freeze([74, 50, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.74, y: 0, z: -0.35 }), max: Object.freeze({ x: 0.74, y: 1, z: 0.35 }) }), oneArg: false }),
  c11_mch_spice_wind_winnow_sifter: Object.freeze({ mod: _atFwMod9, vs: 0.02, span: Object.freeze([74, 70, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.74, y: 0, z: -0.39 }), max: Object.freeze({ x: 0.74, y: 1.4, z: 0.39 }) }), oneArg: false }),
  c11_mch_treadle_shuttle_loom: Object.freeze({ mod: _atFwMod10, vs: 0.02, span: Object.freeze([96, 89, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -0.96, y: 0, z: -0.69 }), max: Object.freeze({ x: 0.96, y: 1.78, z: 0.69 }) }), oneArg: false }),
  c11_mch_water_driven_rip_sawmill: Object.freeze({ mod: _atFwMod11, vs: 0.02, span: Object.freeze([89, 59, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.89, y: 0, z: -0.47 }), max: Object.freeze({ x: 0.89, y: 1.18, z: 0.47 }) }), oneArg: false }),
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
  c11_mch_malt_roast_stir_kiln: Object.freeze({ mod: _wtHmMod0, vs: 0.02, span: Object.freeze([108, 132, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.88 }), max: Object.freeze({ x: 1.08, y: 2.64, z: 0.88 }) }) }),
});

export function upgradeArtisanWorkshopPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = PART2_OBJECT_SPECS[entry.id];
  if (spec) {
    if (entry.id === 'c11_mch_malt_roast_stir_kiln') {
      const m = getMeasuredPart2Meta(entry.id, spec);
      const base = upgrade(entry, spec.build, m.vs, m.span);
      const w = +(base.bounds.max.x - base.bounds.min.x).toFixed(5);
      const d = +(base.bounds.max.z - base.bounds.min.z).toFixed(5);
      const interactionSockets = buildErgonomicFrontSocketsPart2(base, w, d);
      return Object.freeze({
        ...base,
        interactionSockets,
        furnishingMeta: Object.freeze({ ...base.furnishingMeta, interactionSockets }),
      });
    }
    if (W08_PART2_FURN_WORKTOP_SPECS[entry.id]) {
      const m = getMeasuredPart2Meta(entry.id, spec);
      const base = upgrade(entry, spec.build, m.vs, m.span);
      const w = +(base.bounds.max.x - base.bounds.min.x).toFixed(5);
      const d = +(base.bounds.max.z - base.bounds.min.z).toFixed(5);
      const interactionSockets = buildErgonomicFrontSocketsPart2(base, w, d);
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
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  return entry;
}

export const ARTISAN_WORKSHOP_PART2_IDS = Object.freeze(Object.keys(PART2_OBJECT_SPECS));
