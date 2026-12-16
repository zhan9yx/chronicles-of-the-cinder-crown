/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 11 (Carbon-05):
 * Part 2/2 (14 entries -> full pack 28/28 completion) of `pack_c6_labyrinth_floors_and_ff_crystals`:
 *  - Group A (5 micro-sculpted labyrinth mechanical traps, `small_props_culinary_relics`, vs <= 0.0075m)
 *  - Group B (9 subterranean fantasy strata & traversal hub platforms, `flora_and_landforms`, vs <= 0.035m)
 *
 * Strict hygiene:
 * - Zero smooth Three.js primitives, zero Unicode emoji, zero middle-dot characters, zero external IP names
 * - 100% zero-diff preservation of `mastercraftPart1.js`
 * - 100% 6-neighbor single-component connectivity (`0 DISCONNECTED`)
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const EMISSIVE = 'emissive_glass';

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

const P = {
  // Stones, slates, basalts, marbles & sandstones
  obsidian: paint('ashlar', 0x1f2230),
  basaltDark: paint('ashlar', 0x2c2f3f),
  basaltMid: paint('ashlar', 0x3e4357),
  ashlarSlate: paint('ashlar', 0x565c73),
  ashlarLight: paint('ashlar', 0x7a8199),
  bluestone: paint('ashlar', 0x4b586e),
  bluestoneTrim: paint('ashlar', 0x6e7e96),
  purpleSchist: paint('ashlar', 0x3b3359),
  purpleSlate: paint('ashlar', 0x554a7a),
  shaleTeal: paint('ashlar', 0x26434a),
  shaleMid: paint('ashlar', 0x385c63),
  magmaRockDark: paint('ashlar', 0x291a18),
  magmaRockMid: paint('ashlar', 0x452823),
  magmaRockTrim: paint('ashlar', 0x663b32),
  marbleCream: paint('ashlar', 0xdcd7c8),
  marbleWarm: paint('ashlar', 0xc2bcab),
  marbleShade: paint('ashlar', 0x9c9686),
  sandstoneDeep: paint('ashlar', 0x734d32),
  sandstoneOchre: paint('ashlar', 0xa67349),
  sandstoneGold: paint('ashlar', 0xcf9c6b),
  sandstonePale: paint('ashlar', 0xe3ba8c),
  swampSlate: paint('ashlar', 0x3a473c),
  sulfurCrust: paint('plaster', 0x8f8c38),

  // Woods, lacquers, moss & organic tissues
  oakDark: paint('timber', 0x4d3421),
  oakMid: paint('timber', 0x704d30),
  oakWarm: paint('timber', 0x8f6540),
  crimsonLacquer: paint('glaze', 0x8c2323),
  crimsonBright: paint('glaze', 0xb53333),
  mossDeep: paint('thatch', 0x335c42),
  mossBright: paint('thatch', 0x4e8258),
  myceliumIvory: paint('plaster', 0xd9d2c0),
  stalkCream: paint('plaster', 0xe6dfd0),
  capCobalt: paint('glaze', 0x2358d4),
  capEmerald: paint('glaze', 0x118c7e),
  capViolet: paint('glaze', 0x7033cc),
  canvasSail: paint('silk', 0xd8ceb8),

  // Forged metals, bronzes, coppers & brasses
  ironBlack: paint('metal', 0x272c36),
  ironForged: paint('metal', 0x414857),
  steelBright: paint('metal', 0x9aa4b5),
  steelEdge: paint('metal', 0xd6deeb),
  bronzePatina: paint('metal', 0x3d6e60),
  bronzeAged: paint('metal', 0x6e5938),
  copperRed: paint('metal', 0xa65835),
  copperBright: paint('metal', 0xc97649),
  brassDark: paint('metal', 0x8f6b2e),
  brassMain: paint('metal', 0xc2933e),
  brassGilt: paint('metal', 0xe6ba5a),

  // Water & emissive magical energies
  waterDeep: paint('glaze', 0x195e63),
  waterAqua: paint('glaze', 0x2ca39e),
  cyanCore: paint('glaze', 0x38bdf8),
  cyanIce: paint('glaze', 0xa5f3fc),
  violetGlow: paint('glaze', 0xb866ff),
  violetPale: paint('glaze', 0xf0abfc),
  venomGreen: paint('glaze', 0x4ade80),
  miasmaLime: paint('glaze', 0x9be827),
  amberFlame: paint('glaze', 0xff8c24),
  goldSolar: paint('glaze', 0xfacc15),
  crimsonCore: paint('glaze', 0xef4444),
  lavaRed: paint('glaze', 0xe83b14),
  lavaOrange: paint('glaze', 0xff7b19),
};

/**
 * Keep only the largest 6-connected voxel component so `DISCONNECTED` is strictly 0.
 */
function pruneSingleComponent(g) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Uint32Array(total);
  let compId = 0;
  let bestId = 0;
  let bestCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (!cells[i] || comp[i]) continue;
    compId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = compId;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % X;
      const y = (cur / S) | 0;
      const z = ((cur / X) | 0) % Z;
      if (x > 0) {
        const n = cur - 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (x + 1 < X) {
        const n = cur + 1;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = cur - X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (z + 1 < Z) {
        const n = cur + X;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = cur - S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
      if (y + 1 < Y) {
        const n = cur + S;
        if (cells[n] && !comp[n]) { comp[n] = compId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = compId;
    }
  }

  if (compId > 1) {
    for (let i = 0; i < total; i += 1) {
      if (cells[i] && comp[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function sweepTube(g, pts, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0, z0, rx0, ry0, rz0] = pts[i - 1];
    const [x1, y1, z1, rx1, ry1, rz1] = pts[i];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        rx0 + (rx1 - rx0) * t,
        ry0 + (ry1 - ry0) * t,
        rz0 + (rz1 - rz0) * t,
        color,
        mat
      );
    }
  }
}

function stampToothedGear(g, cx, cy, cz, r, thickness, axis, bodyPaint, rimPaint, hubPaint) {
  const halfT = Math.max(1, Math.floor(thickness / 2));
  for (let du = -r - 2; du <= r + 2; du += 1) {
    for (let dv = -r - 2; dv <= r + 2; dv += 1) {
      const dist = Math.hypot(du, dv);
      if (dist > r + 2) continue;
      const ang = Math.atan2(dv, du);
      const toothIdx = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 12) % 12;
      const toothPhase = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 12) - Math.round(((ang + Math.PI) / (Math.PI * 2)) * 12));
      const inTooth = dist > r - 0.5 && dist <= r + 1.8 && toothPhase < 0.24;
      const inRim = dist <= r && dist >= r - 2.4;
      const inHub = dist <= Math.max(2.2, r * 0.34);
      const inSpoke = dist < r - 2.2 && (Math.abs(du) <= 1 || Math.abs(dv) <= 1);
      if (!inTooth && !inRim && !inHub && !inSpoke) continue;
      const col = inHub ? hubPaint : (inTooth || inRim || toothIdx % 2 === 0) ? rimPaint : bodyPaint;
      for (let dt = -halfT; dt <= halfT; dt += 1) {
        if (axis === 'x') g.set(cx + dt, cy + du, cz + dv, col(cx + dt, cy + du, cz + dv));
        else if (axis === 'y') g.set(cx + du, cy + dt, cz + dv, col(cx + du, cy + dt, cz + dv));
        else g.set(cx + du, cy + dv, cz + dt, col(cx + du, cy + dv, cz + dt));
      }
    }
  }
}

function stampCrystalSpire(g, bx, by, bz, tx, ty, tz, rBase, deepFn, midFn, tipFn, collarFn) {
  if (collarFn) {
    g.ellipsoid(bx, by + 1, bz, rBase + 1.8, 2.2, rBase + 1.8, collarFn);
  }
  const steps = Math.max(4, Math.ceil(Math.hypot(tx - bx, ty - by, tz - bz)));
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const x = bx + (tx - bx) * t;
    const y = by + (ty - by) * t;
    const z = bz + (tz - bz) * t;
    const r = t < 0.76 ? rBase * (1 - t * 0.22) : Math.max(0.85, rBase * 0.83 * (1 - (t - 0.76) / 0.24));
    const paintFn = t < 0.34 ? deepFn : t < 0.78 ? midFn : tipFn;
    const rx = Math.ceil(r + 1);
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rx; dz <= rx; dz += 1) {
        // Hexagonal prism cross-section
        const hexDist = Math.max(Math.abs(dx), (Math.abs(dx) + Math.abs(dz) * 1.732) * 0.5);
        if (hexDist <= r) {
          const px = Math.round(x + dx);
          const py = Math.round(y);
          const pz = Math.round(z + dz);
          g.set(px, py, pz, paintFn(px, py, pz), EMISSIVE);
        }
      }
    }
  }
}

function stampOctagonalBlock(g, cx, cz, y0, y1, r, paintFn, mat = 1) {
  const cut = Math.round(r * 1.42);
  for (let y = y0; y <= y1; y += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > cut) continue;
        const px = cx + dx;
        const pz = cz + dz;
        g.set(px, y, pz, typeof paintFn === 'function' ? paintFn(px, y, pz) : paintFn, mat);
      }
    }
  }
}

/* ============================================================================
 * GROUP A: 5 MICRO-SCULPTED LABYRINTH MECHANICAL TRAPS (`rule.index === 1`)
 * ========================================================================== */

// 1. `c6_lab_poison_dart_wall` (毒箭射孔墙 — `0.0075m`, max <= 1.15m)
function buildPoisonDartWall(id, ctx) {
  const g = grid(132, 136, 102, 0.0075);
  const cx = 66;

  // Stepped bluestone flagstone apron & recessed linkage channel (y = 0..13)
  g.box(8, 0, 10, 123, 8, 91, P.basaltDark);
  g.box(12, 8, 14, 119, 13, 87, P.bluestone);
  g.box(16, 13, 46, 115, 14, 84, P.ashlarSlate);
  // Moss growth along damp floor mortar joints
  g.ellipsoid(20, 14, 80, 7, 2.2, 5, P.mossDeep);
  g.ellipsoid(110, 14, 78, 8, 2.2, 5, P.mossBright);

  // Recessed central pressure-rod slot & brass bell-crank linkage bar running to wall base
  g.clearBox(61, 10, 44, 70, 14, 76);
  g.box(63, 10, 40, 68, 12, 75, P.brassMain);
  g.box(62, 11, 72, 69, 15, 76, P.brassGilt);

  // Twin turned brass tripwire bollards at ankle height + taut braided copper tripwire (z = 74)
  for (const bx of [22, 109]) {
    lathe(g, bx, 74, [[13, 5.5], [16, 4.5], [24, 3.0], [28, 4.2], [31, 2.4]], P.brassMain);
    g.ellipsoid(bx, 27, 74, 4.5, 1.5, 4.5, P.brassGilt);
  }
  strand(g, [[23, 24, 74], [65, 23, 74], [108, 24, 74]], P.copperBright, 1.15);

  // Fluted pilastered bluestone alcove wall & stepped cornice entablature (z = 14..45, y = 13..128)
  g.box(10, 13, 16, 121, 116, 42, P.bluestone);
  // Flanking fluted stone pilasters & carved capitals
  for (const [px0, px1] of [[10, 26], [105, 121]]) {
    g.box(px0, 13, 14, px1, 116, 46, P.bluestoneTrim);
    for (const fx of [px0 + 4, px0 + 11]) {
      g.clearBox(fx, 22, 45, fx + 1, 106, 46);
    }
    g.box(px0 - 2, 108, 13, px1 + 2, 116, 48, P.ashlarLight);
  }
  // Stepped classical cornice & carved relief frame
  g.box(8, 116, 12, 123, 123, 50, P.bluestoneTrim);
  g.box(12, 123, 14, 119, 128, 47, P.ashlarLight);
  relief(g, 30, 22, 42, 71, 86, P.brassDark);

  // Rear copper pneumatic pressure manifold & venom reservoir flask behind stone wall (z = 10..16)
  g.box(34, 38, 12, 97, 42, 16, P.copperRed);
  g.box(34, 80, 12, 97, 84, 16, P.copperRed);
  g.box(63, 20, 11, 68, 86, 16, P.copperBright);
  lathe(g, 28, 15, [[14, 6], [20, 8], [34, 8], [40, 4.5], [44, 5.5]], P.bronzePatina);

  // 6 Carved bronze serpent-beast blowgun embrasures (2 rows x 3 cols) with copper blowdarts & venom drips
  const rowsY = [42, 82];
  const colsX = [40, 66, 92];
  for (const ry of rowsY) {
    for (const rx of colsX) {
      // Recessed dark stone embrasure pocket
      g.clearBox(rx - 7, ry - 7, 37, rx + 7, ry + 7, 43);
      // Patinated bronze beast-head muzzle escutcheon & brow ridge
      g.ellipsoid(rx, ry, 42, 9.5, 9.5, 4.5, P.bronzePatina);
      g.ellipsoid(rx, ry + 5, 44, 7.5, 3.2, 4.0, P.brassMain);
      g.clearBox(rx - 3, ry - 3, 39, rx + 3, ry + 3, 47);
      // Copper blowgun tube & quenched emerald-poisoned dart tip projecting forward
      sweepTube(
        g,
        [
          [rx, ry, 34, 2.4, 2.4, 2.4],
          [rx, ry, 51, 2.1, 2.1, 2.1],
        ],
        P.copperBright
      );
      sweepTube(
        g,
        [
          [rx, ry, 51, 1.8, 1.8, 1.8],
          [rx, ry, 58, 0.8, 0.8, 0.8],
        ],
        P.venomGreen,
        EMISSIVE
      );
      // Weeping violet-green venom stain beneath muzzle
      strand(
        g,
        [[rx - 2, ry - 5, 44], [rx - 3, ry - 11, 43]],
        (rx + ry) % 4 === 0 ? P.violetGlow : P.venomGreen,
        1.0,
        EMISSIVE
      );
    }
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 2. `c6_lab_flip_spike_grate` (翻转地刺格 — `0.0076m`, Y >= 40, max <= 1.15m)
function buildFlipSpikeGrate(id, ctx) {
  const g = grid(112, 78, 108, 0.0076);
  const cz = 54;

  // Bevelled ashlar pit curbing & recessed spike-pit floor (y = 0..18)
  g.box(8, 0, 8, 103, 18, 99, P.ashlarSlate);
  g.box(10, 17, 10, 101, 20, 97, P.ashlarLight);
  g.clearBox(20, 5, 20, 91, 21, 87);
  g.box(20, 3, 20, 91, 5, 87, P.obsidian);
  for (const [ax, az] of [[10, 10], [96, 10], [10, 92], [96, 92]]) {
    g.box(ax, 19, az, ax + 5, 21, az + 5, P.ironForged);
    g.set(ax + 2, 22, az + 2, P.brassGilt(ax, 22, az));
  }
  g.ellipsoid(15, 20, 28, 4, 1.6, 6, P.mossDeep);
  g.ellipsoid(96, 20, 78, 4, 1.6, 6, P.mossBright);

  // 3x3 array of cold-iron pit spikes on the sunken floor with venom-glinting tips
  for (const sx of [32, 56, 80]) {
    for (const sz of [32, 54, 76]) {
      sweepTube(g, [[sx, 5, sz, 2.8, 1.2, 2.8], [sx, 14, sz, 1.3, 1.2, 1.3]], P.ironForged);
      sweepTube(g, [[sx, 14, sz, 1.2, 1.0, 1.2], [sx, 18, sz, 0.7, 0.9, 0.7]], P.venomGreen, EMISSIVE);
    }
  }

  // Twin brass pillow-block bearings, central trunnion axle (y = 24, z = 54) & toothed escapement gears
  for (const px of [12, 95]) {
    g.box(px, 19, cz - 6, px + 4, 27, cz + 6, P.brassDark);
  }
  sweepTube(g, [[12, 24, cz, 2.0, 2.0, 2.0], [99, 24, cz, 2.0, 2.0, 2.0]], P.brassMain);
  stampToothedGear(g, 17, 24, cz, 9, 3, 'x', P.brassDark, P.brassMain, P.brassGilt);
  stampToothedGear(g, 94, 24, cz, 9, 3, 'x', P.brassDark, P.brassMain, P.brassGilt);

  // Underslung cast-iron & brass counterweight block hanging into front half of pit
  strand(g, [[38, 24, cz + 2], [38, 13, cz + 14]], P.ironBlack, 1.5);
  strand(g, [[74, 24, cz + 2], [74, 13, cz + 14]], P.ironBlack, 1.5);
  g.box(35, 9, cz + 11, 77, 15, cz + 19, P.ironBlack);
  g.box(37, 11, cz + 10, 75, 14, cz + 20, P.brassDark);

  // Half-flipped (~45 deg) cold-iron spiked grate panel rising to y ~ 64 (Y-span >= 64 >= 40!)
  const tilt = 0.78;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const gratePoint = (x, s, nOff = 0) => [
    x,
    24 - s * sinT + nOff * cosT,
    cz + s * cosT + nOff * sinT,
  ];

  for (const bx of [24, 37, 49, 62, 75, 87]) {
    strand(g, [gratePoint(bx, -45, 0), gratePoint(bx, 18, 0)], P.ironForged, 1.4);
  }
  for (const cs of [-43, -29, -15, -3, 9, 17]) {
    const paintBar = cs === -43 || cs === 17 ? P.brassMain : P.ironBlack;
    strand(g, [gratePoint(23, cs, 0), gratePoint(88, cs, 0)], paintBar, 1.5);
  }
  for (const bx of [30, 46, 62, 78]) {
    for (const cs of [-38, -24, -10]) {
      const basePt = gratePoint(bx, cs, 1.4);
      const midPt = gratePoint(bx, cs, 8.5);
      const tipPt = gratePoint(bx, cs, 13.0);
      sweepTube(g, [[...basePt, 2.0, 2.0, 2.0], [...midPt, 1.1, 1.1, 1.1]], P.steelBright);
      sweepTube(g, [[...midPt, 1.0, 1.0, 1.0], [...tipPt, 0.7, 0.7, 0.7]], P.steelEdge);
    }
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 3. `c6_lab_rune_chain_pillar` (符文锁链柱 — `0.0076m`, max <= 1.18m)
function buildRuneChainPillar(id, ctx) {
  const g = grid(94, 128, 94, 0.0076);
  const cx = 47;
  const cz = 47;

  // Two-tier octagonal basalt ward plinth (y = 0..14)
  stampOctagonalBlock(g, cx, cz, 0, 7, 34, P.obsidian);
  stampOctagonalBlock(g, cx, cz, 8, 13, 28, P.basaltDark);
  const corners = [
    [cx - 24, cz - 24],
    [cx + 24, cz - 24],
    [cx - 24, cz + 24],
    [cx + 24, cz + 24],
  ];
  for (const [bx, bz] of corners) {
    g.box(bx - 3, 7, bz - 3, bx + 3, 10, bz + 3, P.brassDark);
    lathe(g, bx, bz, [[10, 3.2], [18, 2.4], [22, 3.2], [24, 1.8]], P.ironBlack);
  }

  // Squat octagonal rune-carved dark-basalt bollard shaft (y = 14..92)
  stampOctagonalBlock(g, cx, cz, 14, 90, 16, P.basaltMid);
  stampOctagonalBlock(g, cx, cz, 14, 19, 18, P.ashlarSlate);
  stampOctagonalBlock(g, cx, cz, 86, 92, 18, P.ashlarSlate);

  // Glowing arcane violet-cyan sealing rune channels inlaid on 4 cardinal faces & 3 horizontal bands
  for (const ry of [30, 52, 74]) {
    stampOctagonalBlock(g, cx, cz, ry, ry + 1, 17, P.violetGlow, EMISSIVE);
  }
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let y = 22; y <= 82; y += 1) {
      const px = cx + dx * 16;
      const pz = cz + dz * 16;
      g.set(px, y, pz, y % 8 < 5 ? P.violetPale(px, y, pz) : P.cyanCore(px, y, pz), EMISSIVE);
      if (y % 12 === 0) {
        for (let w = -3; w <= 3; w += 1) {
          const wx = px + (dz !== 0 ? w : 0);
          const wz = pz + (dx !== 0 ? w : 0);
          g.set(wx, y, wz, P.violetGlow(wx, y, wz), EMISSIVE);
        }
      }
    }
  }

  // Criss-crossing heavy black-iron chains wrapping shaft & anchored to 4 corner bollards
  const chainA = [];
  const chainB = [];
  for (let s = 0; s <= 28; s += 1) {
    const t = s / 28;
    const angA = t * Math.PI * 3.0;
    const angB = -t * Math.PI * 3.0 + Math.PI * 0.5;
    const y = 21 + t * 62;
    chainA.push([cx + Math.cos(angA) * 18, y, cz + Math.sin(angA) * 18]);
    chainB.push([cx + Math.cos(angB) * 18, y, cz + Math.sin(angB) * 18]);
  }
  strand(g, chainA, P.ironBlack, 1.7);
  strand(g, chainB, P.ironForged, 1.7);
  for (const [bx, bz] of corners) {
    const sx = cx + Math.sign(bx - cx) * 16;
    const sz = cz + Math.sign(bz - cz) * 16;
    strand(g, [[bx, 20, bz], [(bx + sx) / 2, 31, (bz + sz) / 2], [sx, 44, sz]], P.ironBlack, 1.7);
  }

  // Engraved brass & glowing-core padlock locking the front chain crossover (+Z)
  g.box(cx - 5, 38, cz + 17, cx + 5, 50, cz + 22, P.brassMain);
  relief(g, cx - 4, 39, cz + 22, 8, 10, P.brassGilt);
  strand(g, [[cx - 3, 50, cz + 19], [cx, 55, cz + 19], [cx + 3, 50, cz + 19]], P.steelBright, 1.4);
  g.box(cx - 1, 42, cz + 22, cx + 1, 46, cz + 23, P.cyanCore, EMISSIVE);

  // Gilded brass crown collar & multi-faceted crimson-amber ward crystal spire (y = 93..120)
  stampOctagonalBlock(g, cx, cz, 93, 97, 14, P.brassMain);
  stampCrystalSpire(g, cx, 97, cz, cx, 120, cz, 8.5, P.crimsonCore, P.amberFlame, P.goldSolar, P.brassGilt);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 4. `c6_lab_miasma_vent_nozzle` (毒雾喷发口 — `0.0075m`, max <= 1.10m)
function buildMiasmaVentNozzle(id, ctx) {
  const g = grid(96, 104, 92, 0.0075);
  const cx = 46;
  const cz = 45;

  // Fissured swamp-slate & sulfur-encrusted rocky vent plinth (y = 0..14)
  g.box(cx - 30, 0, cz - 28, cx + 30, 5, cz + 28, P.swampSlate);
  stampOctagonalBlock(g, cx, cz, 5, 11, 27, P.basaltDark);
  g.ellipsoid(cx + 8, 10, cz - 5, 18, 4.5, 16, P.sulfurCrust);
  strand(g, [[cx - 23, 6, cz + 12], [cx - 10, 11, cz + 9], [cx, 12, cz]], P.miasmaLime, 1.2, EMISSIVE);
  strand(g, [[cx + 22, 6, cz - 12], [cx + 10, 11, cz - 8], [cx, 12, cz]], P.violetGlow, 1.2, EMISSIVE);

  // Bolted red-copper base flange & 8 brass hex rivets (y = 12..18)
  lathe(g, cx, cz, [[11, 21], [16, 21], [18, 13]], P.copperRed);
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 17);
    const rz = Math.round(cz + Math.sin(a) * 17);
    g.box(rx - 1, 16, rz - 1, rx + 1, 18, rz + 1, P.brassGilt);
  }

  // Riveted red-copper bulbous ball-valve body with equatorial brass flange (y = 18..52)
  lathe(
    g,
    cx,
    cz,
    [
      [18, 11.5],
      [24, 11],
      [30, 16.5],
      [36, 18.5],
      [42, 16.5],
      [48, 11],
      [52, 12],
    ],
    P.copperBright
  );
  lathe(g, cx, cz, [[35, 20], [38, 20]], P.brassMain);

  // East side spoked brass shutoff handwheel & valve stem (x = cx+17..cx+31, y = 36)
  sweepTube(g, [[cx + 16, 36, cz, 2.4, 2.4, 2.4], [cx + 29, 36, cz, 2.2, 2.2, 2.2]], P.brassDark);
  stampToothedGear(g, cx + 30, 36, cz, 9, 2, 'x', P.copperRed, P.brassMain, P.brassGilt);

  // Front (+Z) brass pressure gauge dial with cream face & crimson needle (z = cz+17..cz+27, y = 40)
  sweepTube(g, [[cx, 38, cz + 16, 2.2, 2.2, 2.2], [cx, 42, cz + 25, 2.2, 2.2, 2.2]], P.brassDark);
  g.ellipsoid(cx, 43, cz + 26, 7.2, 7.2, 2.4, P.brassGilt);
  g.ellipsoid(cx, 43, cz + 28, 5.4, 5.4, 1.2, P.stalkCream);
  strand(g, [[cx, 43, cz + 29], [cx + 3, 46, cz + 29]], P.crimsonCore, 0, EMISSIVE);

  // Flaring perforated lotus-pod bronze miasma shower head (y = 52..78)
  lathe(
    g,
    cx,
    cz,
    [
      [52, 11.5],
      [58, 15],
      [65, 21],
      [71, 22.5],
      [75, 18],
      [78, 12],
    ],
    P.bronzePatina
  );
  lathe(g, cx, cz, [[69, 23.5], [71, 23.5]], P.sulfurCrust);

  // 8 outer lotus-pod nozzle ports + central rising miasma plume
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    const px = cx + Math.cos(a) * 15.5;
    const pz = cz + Math.sin(a) * 15.5;
    g.ellipsoid(px, 76, pz, 2.4, 2.0, 2.4, P.ironBlack);
    g.ellipsoid(px, 78, pz, 1.8, 2.0, 1.8, p % 2 === 0 ? P.violetGlow : P.miasmaLime, EMISSIVE);
  }
  sweepTube(
    g,
    [
      [cx, 76, cz, 4.5, 2.0, 4.5],
      [cx + 2, 85, cz - 1, 3.2, 2.5, 3.2],
      [cx - 1, 95, cz + 1, 1.8, 2.0, 1.8],
    ],
    (x, y, z) => (y > 87 ? P.violetPale(x, y, z) : P.miasmaLime(x, y, z)),
    EMISSIVE
  );

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 5. `c6_lab_trap_decoy_chest` (机关诱饵箱 — `0.0075m`, max <= 1.10m)
function buildTrapDecoyChest(id, ctx) {
  const g = grid(106, 92, 92, 0.0075);

  // Carved dungeon flagstone plinth & rear scout-telltale poison-needle exhaust box (y = 0..10)
  g.box(8, 0, 8, 97, 6, 83, P.basaltDark);
  g.box(11, 6, 11, 94, 10, 80, P.ashlarSlate);
  g.box(36, 10, 13, 69, 25, 22, P.ironForged);
  for (const lx of [41, 50, 59]) {
    g.box(lx, 15, 12, lx + 3, 21, 13, P.venomGreen, EMISSIVE);
  }
  strand(g, [[52, 17, 13], [52, 10, 9], [74, 10, 9]], P.steelBright, 1.2);

  // Crimson-lacquered oak chest lower body (x = 18..87, y = 10..40, z = 22..72)
  g.box(18, 10, 22, 87, 40, 72, P.crimsonLacquer);
  g.clearBox(23, 17, 27, 82, 41, 67);
  g.box(16, 10, 20, 89, 14, 74, P.brassDark);
  g.clearBox(23, 14, 27, 82, 41, 67);
  for (const sx of [18, 51, 84]) {
    g.box(sx, 10, 21, sx + 3, 40, 73, P.brassMain);
    g.clearBox(23, 17, 27, 82, 41, 67);
  }
  // Side carry rings & oversized gilded false front lock escutcheon (+Z)
  strand(g, [[17, 28, 41], [13, 23, 47], [17, 28, 53]], P.brassGilt, 1.3);
  strand(g, [[88, 28, 41], [92, 23, 47], [88, 28, 53]], P.brassGilt, 1.3);
  g.box(46, 26, 72, 59, 39, 76, P.brassGilt);
  g.clearBox(51, 30, 74, 54, 35, 77);

  // Interior decoy gold coin heap, glowing ruby/emerald lure gems & armed serrated brass spring-jaw trap!
  g.ellipsoid(53, 19, 49, 24, 5, 15, P.goldSolar);
  g.ellipsoid(36, 22, 54, 5, 3.5, 5, P.crimsonCore, EMISSIVE);
  g.ellipsoid(69, 22, 52, 5, 3.5, 5, P.venomGreen, EMISSIVE);
  g.ellipsoid(53, 23, 58, 4, 3.2, 4, P.cyanCore, EMISSIVE);

  for (const sx of [27, 78]) {
    lathe(g, sx, 46, [[18, 4.2], [36, 4.2]], P.copperBright);
  }
  for (let x = 28; x <= 77; x += 1) {
    const bow = Math.round(Math.sin(((x - 28) / 49) * Math.PI) * 10);
    g.box(x, 36, 52 + bow, x, 39, 54 + bow, P.brassMain);
    g.box(x, 45, 50 + bow, x, 48, 52 + bow, P.brassMain);
    if (x % 6 === 0) {
      sweepTube(g, [[x, 39, 53 + bow, 1.4, 1.2, 1.4], [x, 44, 53 + bow, 0.7, 1.0, 0.7]], P.steelEdge);
      sweepTube(g, [[x + 3, 45, 51 + bow, 1.4, 1.2, 1.4], [x + 3, 40, 51 + bow, 0.7, 1.0, 0.7]], P.steelEdge);
    }
  }
  strand(g, [[32, 36, 46], [32, 51, 38]], P.ironForged, 1.3);
  strand(g, [[73, 36, 46], [73, 51, 38]], P.ironForged, 1.3);

  // Slightly-ajar (~27 deg) barrel-vaulted crimson-and-gold chest lid hinged along rear (y = 40, z = 23)
  const lidTilt = 0.46;
  const cL = Math.cos(lidTilt);
  const sL = Math.sin(lidTilt);
  for (let u = 0; u <= 46; u += 1) {
    const archH = Math.round(Math.sin((u / 46) * Math.PI) * 10);
    for (let x = 18; x <= 87; x += 1) {
      const isBand = x <= 20 || x >= 85 || (x >= 51 && x <= 54) || u <= 2 || u >= 44;
      const thickness = isBand ? 3 : 2;
      for (let th = 0; th < thickness; th += 1) {
        const localY = archH + th;
        const wy = Math.round(40 + u * sL + localY * cL);
        const wz = Math.round(23 + u * cL - localY * sL);
        const colFn = isBand ? P.brassGilt : P.crimsonBright;
        g.set(x, wy, wz, colFn(x, wy, wz));
      }
    }
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 9 SUBTERRANEAN STRATA & TRAVERSAL HUB PLATFORMS (`rule.index === 4`)
 * ========================================================================== */

// 6. `c6_lab_crystal_vein_stratum` (晶石矿脉层 — `0.035m`)
function buildCrystalVeinStratum(id, ctx) {
  const g = grid(132, 104, 128, 0.035);

  // Stratified 3-layer geological bedrock cross-section (basal obsidian, mid purple schist, upper mining terrace)
  g.box(6, 0, 6, 125, 10, 121, P.obsidian);
  g.box(8, 10, 8, 123, 20, 119, P.purpleSchist);
  // Stepped NW & E elevated amethyst-slate mining benches exposing geological fault face
  g.box(8, 20, 8, 68, 34, 66, P.purpleSlate);
  g.box(10, 34, 10, 52, 44, 52, P.ashlarSlate);
  g.box(78, 20, 12, 122, 30, 58, P.purpleSlate);

  // Glowing starlight-blue crystal ore veins slicing diagonally across the exposed stratum cliffs
  strand(g, [[10, 14, 67], [38, 24, 67], [68, 31, 66], [69, 22, 40]], P.cyanCore, 2.2, EMISSIVE);
  strand(g, [[78, 16, 59], [98, 24, 59], [120, 28, 58]], P.violetGlow, 2.0, EMISSIVE);

  // Dwarven oak sleepers & forged-iron minecart rail curving across the lower quarry floor (y = 20..23)
  for (let x = 14; x <= 116; x += 8) {
    const zOff = Math.round(Math.sin(x * 0.035) * 6);
    g.box(x, 20, 82 + zOff, x + 3, 21, 102 + zOff, P.oakDark);
  }
  const railA = [];
  const railB = [];
  for (let x = 12; x <= 118; x += 6) {
    const zOff = Math.round(Math.sin(x * 0.035) * 6);
    railA.push([x, 22, 86 + zOff]);
    railB.push([x, 22, 98 + zOff]);
  }
  strand(g, railA, P.steelBright, 1.2);
  strand(g, railB, P.steelBright, 1.2);

  // Brass miner assay lantern post & ore cart bumper stop beside track
  g.box(112, 20, 83, 118, 28, 101, P.oakMid);
  g.box(100, 20, 72, 103, 44, 75, P.ironForged);
  strand(g, [[101, 43, 73], [101, 45, 81], [101, 41, 81]], P.brassMain, 1.2);
  g.ellipsoid(101, 38, 81, 3.2, 4.0, 3.2, P.goldSolar, EMISSIVE);

  // Monumental canted hexagonal starlight-cyan & amethyst crystal clusters bursting from rock collars
  stampCrystalSpire(g, 30, 44, 30, 22, 96, 24, 10, P.cyanCore, P.cyanCore, P.cyanIce, P.brassDark);
  stampCrystalSpire(g, 42, 44, 36, 52, 82, 44, 7.5, P.violetGlow, P.violetGlow, P.violetPale, P.purpleSchist);
  stampCrystalSpire(g, 98, 30, 34, 108, 86, 28, 9, P.cyanCore, P.cyanIce, P.cyanIce, P.brassDark);
  stampCrystalSpire(g, 88, 30, 42, 78, 68, 50, 6.5, P.violetGlow, P.violetPale, P.cyanIce, P.purpleSchist);
  stampCrystalSpire(g, 28, 20, 106, 20, 60, 112, 6.5, P.cyanCore, P.cyanCore, P.cyanIce, P.basaltMid);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 7. `c6_lab_inverted_belfry_stratum` (倒悬钟楼层 — `0.035m`)
function buildInvertedBelfryStratum(id, ctx) {
  const g = grid(132, 114, 128, 0.035);
  const cx = 66;
  const cz = 64;

  // Split canyon rock floor & sunken dark fissure (y = 0..22)
  g.box(6, 0, 6, 125, 8, 121, P.obsidian);
  g.box(8, 8, 8, 38, 22, 119, P.basaltMid);
  g.box(94, 8, 8, 123, 22, 119, P.basaltMid);

  // Raised ashlar causeway bridge spanning N-S across the chasm (x = 48..84, z = 8..119, y = 16..24)
  for (const py of [8, 12]) {
    g.box(50, py, 20, 82, py + 4, 36, P.basaltDark);
    g.box(50, py, 92, 82, py + 4, 108, P.basaltDark);
  }
  g.box(48, 16, 8, 84, 22, 119, P.ashlarSlate);
  g.box(48, 22, 8, 52, 28, 119, P.ashlarLight);
  g.box(80, 22, 8, 84, 28, 119, P.ashlarLight);
  // 4 wrought-iron amber bridge lantern posts
  for (const lz of [20, 106]) {
    for (const lx of [50, 82]) {
      g.box(lx - 1, 28, lz - 1, lx + 1, 38, lz + 1, P.ironBlack);
      g.ellipsoid(lx, 40, lz, 2.5, 3.2, 2.5, P.amberFlame, EMISSIVE);
    }
  }

  // Twin monumental gothic-ashlar canyon piers rising into a full-span vaulted ceiling arch (y = 22..108)
  for (const [px0, px1] of [[12, 32], [100, 120]]) {
    g.box(px0, 22, 42, px1, 92, 86, P.ashlarSlate);
    g.box(px0 - 2, 54, 40, px1 + 2, 60, 88, P.ashlarLight);
    g.box(px0 - 2, 86, 40, px1 + 2, 92, 88, P.brassDark);
  }
  // Curved stone arch ribs & coffered ceiling vault joining West & East piers solidly overhead
  for (let x = 12; x <= 120; x += 1) {
    const u = (x - cx) / 54;
    const archY = Math.round(92 + (1 - u * u) * 14);
    g.box(x, Math.max(88, archY - 6), 44, x, 108, 84, P.ashlarSlate);
  }
  g.box(10, 104, 40, 122, 109, 88, P.basaltDark);

  // Inverted cut-stone belfry turret hanging directly downward from the ceiling vault keystone (y = 66..96)
  g.box(cx - 16, 70, cz - 15, cx + 16, 98, cz + 15, P.ashlarLight);
  g.clearBox(cx - 10, 68, cz - 16, cx + 10, 88, cz + 16);
  g.clearBox(cx - 17, 68, cz - 10, cx + 17, 88, cz + 10);
  g.box(cx - 19, 68, cz - 18, cx + 19, 72, cz + 18, P.brassMain);

  // Interlocking stepped brass escapement gears mounted on the belfry spandrel (+Z face)
  stampToothedGear(g, cx - 15, 84, cz + 17, 10, 3, 'z', P.brassDark, P.brassMain, P.brassGilt);
  stampToothedGear(g, cx + 4, 80, cz + 17, 8, 3, 'z', P.ironForged, P.brassGilt, P.brassMain);

  // Heavy forged-iron suspension chain & fractured patinated bronze bell hanging at y = 40..68 (100% connected!)
  strand(g, [[cx, 96, cz], [cx, 62, cz]], P.ironBlack, 2.4);
  lathe(
    g,
    cx,
    cz,
    [
      [44, 15],
      [47, 13],
      [54, 10.5],
      [61, 9],
      [65, 5],
    ],
    P.bronzePatina
  );
  // Hollow bell interior + fractured jagged notch + glowing gilded clapper ball
  lathe(g, cx, cz, [[43, 11.5], [52, 8.0], [59, 6.0]], 0);
  g.clearBox(cx + 6, 43, cz + 6, cx + 16, 51, cz + 16);
  lathe(g, cx, cz, [[45, 15.5], [47, 15.5]], P.brassGilt);
  strand(g, [[cx, 62, cz], [cx + 2, 41, cz + 1]], P.ironForged, 1.6);
  g.ellipsoid(cx + 2, 40, cz + 1, 3.6, 3.6, 3.6, P.goldSolar, EMISSIVE);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 8. `c6_lab_glow_fungal_stratum` (荧光菌林层 — `0.034m`)
function buildGlowFungalStratum(id, ctx) {
  const g = grid(132, 104, 128, 0.034);

  // Stratified damp teal-shale bedrock, bioluminescent stream channel & mossy stepped terraces
  g.box(6, 0, 6, 125, 9, 121, P.shaleTeal);
  g.box(8, 9, 8, 48, 22, 119, P.shaleMid);
  g.box(82, 9, 8, 123, 20, 119, P.shaleMid);
  g.box(10, 22, 10, 42, 32, 56, P.mossDeep);
  g.box(86, 20, 68, 120, 28, 116, P.mossDeep);
  // Glowing aqua-teal subterranean stream flowing between the shale banks
  g.box(49, 9, 10, 81, 12, 118, P.waterDeep);
  g.box(55, 12, 12, 75, 13, 116, P.cyanCore, EMISSIVE);

  // Intertwined ivory-mycelium & flagstone arch bridge spanning the glowing stream (z = 48..76)
  for (let x = 44; x <= 86; x += 1) {
    const u = (x - 65) / 21;
    const archY = Math.round(16 + (1 - u * u) * 9);
    g.box(x, archY, 52, x, archY + 4, 72, (x + archY) % 5 === 0 ? P.ashlarLight : P.myceliumIvory);
  }
  strand(g, [[38, 22, 54], [65, 25, 51], [90, 20, 55]], P.myceliumIvory, 2.2);
  strand(g, [[38, 22, 70], [65, 25, 73], [90, 20, 69]], P.myceliumIvory, 2.2);

  // Helper to sculpt a giant sinuous bioluminescent umbrella mushroom with ribbed glowing gills & spots
  const buildGiantMushroom = (bx, by, bz, tx, ty, tz, capR, capPaint, gillPaint, spotPaint) => {
    const mx = (bx + tx) * 0.5 + (tx - bx) * 0.35;
    const mz = (bz + tz) * 0.5 - (tz - bz) * 0.25;
    // Mycelium root buttress & curved stalk
    g.ellipsoid(bx, by + 2, bz, 10, 4, 10, P.myceliumIvory);
    sweepTube(
      g,
      [
        [bx, by + 2, bz, 6.2, 4.0, 6.2],
        [mx, (by + ty) * 0.5, mz, 4.4, 4.0, 4.4],
        [tx, ty - 4, tz, 5.2, 4.0, 5.2],
      ],
      P.stalkCream
    );
    // Glowing gill under-plate (`EMISSIVE`)
    g.ellipsoid(tx, ty - 2, tz, capR * 0.88, 3.2, capR * 0.88, gillPaint, EMISSIVE);
    // Multi-layered domed fungal cap
    g.ellipsoid(tx, ty + 2, tz, capR, capR * 0.42, capR, capPaint);
    g.ellipsoid(tx, ty + capR * 0.28, tz, capR * 0.58, capR * 0.28, capR * 0.58, capPaint);
    // Bioluminescent cap warts
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2;
      const sx = tx + Math.cos(a) * capR * 0.56;
      const sz = tz + Math.sin(a) * capR * 0.56;
      g.ellipsoid(sx, ty + capR * 0.26, sz, 2.8, 2.0, 2.8, spotPaint, EMISSIVE);
    }
  };

  buildGiantMushroom(25, 32, 30, 29, 88, 34, 21, P.capCobalt, P.cyanCore, P.cyanIce);
  buildGiantMushroom(102, 20, 32, 96, 82, 36, 19, P.capEmerald, P.venomGreen, P.cyanIce);
  buildGiantMushroom(102, 28, 94, 98, 74, 90, 16, P.capViolet, P.violetGlow, P.violetPale);
  buildGiantMushroom(24, 22, 94, 28, 58, 90, 13, P.capEmerald, P.venomGreen, P.goldSolar);

  // Grounded glowing spore-lantern buds along the mossy ledges
  for (const [sx, sy, sz] of [[38, 22, 78], [88, 20, 48], [44, 32, 46]]) {
    strand(g, [[sx, sy, sz], [sx, sy + 7, sz]], P.mossBright, 1.4);
    g.ellipsoid(sx, sy + 9, sz, 2.6, 3.0, 2.6, P.goldSolar, EMISSIVE);
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 9. `c6_lab_magma_ironbridge_stratum` (熔岩铁桥层 — `0.035m`, deep submerged basalt piers minY = -0.42m <= -0.35m)
const MAGMA_BRIDGE_SUB_CELLS = 12;
const MAGMA_BRIDGE_SUB_SHIFT_M = +(MAGMA_BRIDGE_SUB_CELLS * 0.035).toFixed(5);

function buildMagmaIronbridgeStratum(id, ctx) {
  const RY = MAGMA_BRIDGE_SUB_CELLS;
  const g = grid(136, 94 + RY, 128, 0.035);
  const cx = 68;

  g.box(10, 0, 10, 125, 5, 39, P.magmaRockDark);
  g.box(10, 0, 89, 125, 5, 117, P.magmaRockDark);
  g.box(8, 5, 8, 127, RY, 41, P.magmaRockDark);
  g.box(8, 5, 87, 127, RY, 119, P.magmaRockDark);
  g.box(14, 4, 38, 121, RY, 90, P.magmaRockDark);
  for (const [tx, tz] of [[48, 34], [88, 34], [48, 94], [88, 94]]) {
    g.box(tx - 8, 0, tz - 8, tx + 8, RY + 4, tz + 8, P.obsidian);
  }

  g.box(6, RY, 6, 129, RY + 8, 121, P.magmaRockDark);
  g.box(8, RY + 8, 40, 127, RY + 11, 88, P.lavaRed, EMISSIVE);
  g.box(8, RY + 11, 48, 127, RY + 12, 80, P.lavaOrange, EMISSIVE);
  g.box(8, RY + 12, 56, 127, RY + 13, 72, P.goldSolar, EMISSIVE);

  g.box(8, RY + 8, 8, 127, RY + 26, 41, P.magmaRockMid);
  g.box(8, RY + 8, 87, 127, RY + 26, 119, P.magmaRockMid);
  const basaltCols = [
    [20, 20, 56], [34, 26, 44], [104, 20, 62], [116, 28, 48],
    [22, 104, 52], [36, 98, 40], [102, 106, 58], [116, 98, 46],
  ];
  for (const [bx, bz, bh] of basaltCols) {
    stampOctagonalBlock(g, bx, bz, RY + 24, RY + bh, 8, P.magmaRockDark);
    stampOctagonalBlock(g, bx, bz, RY + bh + 1, RY + bh + 3, 7, P.magmaRockTrim);
  }
  for (const [fx, fz] of [[42, 18], [94, 108]]) {
    lathe(g, fx, fz, [[RY + 26, 6], [RY + 33, 3.5]], P.sulfurCrust);
    g.ellipsoid(fx, RY + 34, fz, 2.4, 2.2, 2.4, P.goldSolar, EMISSIVE);
  }

  const towerCoords = [
    [48, 34], [88, 34],
    [48, 94], [88, 94],
  ];
  for (const [tx, tz] of towerCoords) {
    g.box(tx - 5, RY + 10, tz - 5, tx + 5, RY + 68, tz + 5, P.ironBlack);
    g.box(tx - 6, RY + 44, tz - 6, tx + 6, RY + 48, tz + 6, P.brassDark);
    g.box(tx - 6, RY + 68, tz - 6, tx + 6, RY + 72, tz + 6, P.ironForged);
    g.ellipsoid(tx, RY + 75, tz, 4.0, 4.5, 4.0, P.amberFlame, EMISSIVE);
  }
  g.box(44, RY + 60, 31, 92, RY + 65, 37, P.ironForged);
  g.box(44, RY + 60, 91, 92, RY + 65, 97, P.ironForged);

  g.box(52, RY + 26, 24, 84, RY + 30, 104, P.ironBlack);
  g.box(56, RY + 30, 24, 80, RY + 31, 104, P.ironForged);
  for (const rx of [52, 84]) {
    g.box(rx - 1, RY + 31, 36, rx + 1, RY + 41, 92, P.ironBlack);
    g.clearBox(rx - 2, RY + 33, 39, rx + 2, RY + 38, 89);
    for (let z = 42; z <= 86; z += 11) {
      g.box(rx - 1, RY + 31, z, rx + 1, RY + 42, z + 2, P.brassMain);
    }
  }
  for (const cxChain of [49, 87]) {
    const catPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const z = 34 + t * 60;
      const sagY = RY + 67 - Math.sin(t * Math.PI) * 24;
      catPts.push([cxChain, sagY, z]);
      if (s === 3 || s === 6 || s === 9) {
        strand(g, [[cxChain, sagY, z], [cxChain < cx ? 52 : 84, RY + 39, z]], P.ironForged, 1.1);
      }
    }
    strand(g, catPts, P.steelBright, 1.5);
  }

  pruneSingleComponent(g);
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= MAGMA_BRIDGE_SUB_SHIFT_M;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - MAGMA_BRIDGE_SUB_SHIFT_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - MAGMA_BRIDGE_SUB_SHIFT_M).toFixed(5);
  return h;
}

// 10. `c6_lab_sunken_temple_stratum` (淹没神殿层 — `0.034m`)
function buildSunkenTempleStratum(id, ctx) {
  const g = grid(132, 96, 128, 0.034);
  const cx = 66;

  // Subterranean spring bedrock & jade-turquoise flooded courtyard basin (y = 0..15)
  g.box(6, 0, 6, 125, 8, 121, P.shaleTeal);
  g.box(8, 8, 38, 123, 14, 119, P.waterDeep);
  g.box(16, 13, 46, 115, 15, 112, P.waterAqua);
  // Half-submerged carved marble pavement causeway & flooded steps (x = 50..82, z = 40..116)
  g.box(50, 8, 40, 82, 16, 116, P.marbleShade);
  g.box(53, 16, 40, 79, 18, 98, P.marbleWarm);

  // Elevated North white-marble temple stylobate terrace & mossy relief frieze (z = 10..44, y = 8..28)
  g.box(12, 8, 10, 120, 22, 44, P.marbleWarm);
  g.box(16, 22, 12, 116, 28, 40, P.marbleCream);
  relief(g, 22, 11, 44, 24, 9, P.brassDark);
  relief(g, 86, 11, 44, 24, 9, P.brassDark);
  g.ellipsoid(24, 28, 38, 10, 2.5, 5, P.mossDeep);
  g.ellipsoid(104, 28, 37, 12, 2.5, 5, P.mossBright);

  // 3 Intact fluted white-marble North colonnade pillars + moss-draped broken entablature beam (y = 28..88)
  for (const px of [28, 66, 104]) {
    lathe(g, px, 24, [[28, 8.5], [32, 7.0], [74, 6.2], [78, 8.5]], P.marbleCream);
    g.box(px - 8, 78, 16, px + 8, 81, 32, P.marbleWarm);
    g.ellipsoid(px + 3, 33, 28, 5, 4, 4, P.mossDeep);
  }
  // Broken Classical architrave & cornice spanning from West through Center column (x = 18..82, y = 81..89)
  g.box(18, 81, 16, 82, 88, 32, P.marbleCream);
  g.box(16, 87, 14, 78, 90, 34, P.marbleWarm);
  g.ellipsoid(48, 90, 24, 14, 3, 8, P.mossBright);

  // 2 Half-shattered flooded columns rising out of the turquoise spring + 1 fallen column drum across water
  lathe(g, 28, 78, [[12, 8.5], [16, 7.0], [46, 6.5]], P.marbleWarm);
  g.ellipsoid(28, 46, 78, 6.5, 3.0, 6.5, P.mossDeep);
  lathe(g, 104, 78, [[12, 8.5], [16, 7.0], [54, 6.4]], P.marbleWarm);
  sweepTube(
    g,
    [
      [84, 17, 94, 6.2, 6.2, 6.2],
      [104, 22, 104, 6.0, 6.0, 6.0],
    ],
    P.marbleShade
  );

  // Gilded bronze & glowing cyan water-sanctum chalice altar on the upper marble stylobate
  g.box(cx - 8, 28, 30, cx + 8, 36, 38, P.brassDark);
  lathe(g, cx, 34, [[36, 5.5], [40, 3.0], [45, 7.0]], P.brassGilt);
  g.ellipsoid(cx, 47, 34, 5.0, 3.5, 5.0, P.cyanCore, EMISSIVE);

  // Floating mossy lotus pads on the turquoise spring water
  for (const [lx, lz] of [[34, 102], [40, 60], [92, 62]]) {
    g.ellipsoid(lx, 15, lz, 6, 1.5, 6, P.mossBright);
    g.ellipsoid(lx, 17, lz, 2.2, 1.8, 2.2, P.violetPale, EMISSIVE);
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 11. `c6_lab_skywind_erosion_stratum` (浮空风蚀层 — `0.035m`, 100% single-component grounded arches!)
function buildSkywindErosionStratum(id, ctx) {
  const g = grid(134, 106, 128, 0.035);

  // Wind-scoured stratified sandstone canyon floor & twin natural bedrock pedestals (y = 0..26)
  g.box(6, 0, 6, 127, 8, 121, P.sandstoneDeep);
  g.ellipsoid(38, 14, 84, 30, 12, 28, P.sandstoneOchre);
  g.ellipsoid(94, 16, 42, 32, 14, 28, P.sandstoneOchre);
  // Wind-carved erosion fenestration tunnel through the lower East sandstone pedestal
  g.clearBox(86, 8, 34, 102, 19, 50);

  // Upper West mesa deck (y = 26..36) & tall upper East mesa plateau (y = 30..48)
  g.ellipsoid(36, 30, 84, 24, 6, 22, P.sandstoneGold);
  g.box(18, 31, 68, 54, 35, 100, P.sandstonePale);

  g.ellipsoid(94, 36, 42, 26, 10, 24, P.sandstoneGold);
  g.box(74, 42, 24, 114, 47, 60, P.sandstonePale);

  // Sweeping perforated wind-eroded natural sandstone arch bridge linking SW & NE mesas (100% solid 6-connected!)
  const archPts = [];
  for (let s = 0; s <= 16; s += 1) {
    const t = s / 16;
    const x = 44 + t * 42;
    const z = 74 - t * 24;
    const y = 33 + t * 12 + Math.sin(t * Math.PI) * 14;
    const r = 6.5 - Math.sin(t * Math.PI) * 1.8;
    archPts.push([x, y, z, r, r * 0.65, r]);
  }
  sweepTube(g, archPts, (x, y, z) => (y % 7 < 3 ? P.sandstoneGold(x, y, z) : P.sandstonePale(x, y, z)));

  // Secondary lower wind-arch rib & taut iron anchor chain stabilizing a cantilevered NW wind-rune crag
  sweepTube(
    g,
    [
      [28, 22, 72, 6.0, 5.0, 6.0],
      [28, 42, 46, 5.2, 4.5, 5.2],
      [34, 50, 32, 9.0, 5.5, 9.0],
    ],
    P.sandstoneOchre
  );
  g.box(25, 51, 24, 43, 54, 40, P.sandstonePale);
  strand(g, [[34, 51, 40], [34, 35, 68]], P.ironForged, 1.5);
  stampCrystalSpire(g, 34, 54, 32, 34, 78, 32, 5.5, P.cyanCore, P.cyanCore, P.cyanIce, P.brassMain);

  // Ruined cylindrical sandstone & brass wind-mill / wind-vane tower atop the East mesa (y = 47..100)
  lathe(g, 96, 40, [[47, 13], [52, 11.5], [78, 10], [84, 12]], P.sandstoneGold);
  lathe(g, 96, 40, [[64, 11.5], [67, 11.5]], P.brassMain);
  // Conical brass-ribbed dome cap & horizontal wind-rotor axle with 4 canvas-and-timber wind blades!
  lathe(g, 96, 40, [[84, 12], [91, 7], [96, 2.5]], P.brassDark);
  sweepTube(g, [[96, 76, 36, 2.5, 2.5, 2.5], [96, 76, 58, 2.5, 2.5, 2.5]], P.brassGilt);
  const bladeDirs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (const [dx, dy] of bladeDirs) {
    strand(g, [[96, 76, 57], [96 + dx * 18, 76 + dy * 18, 59]], P.oakMid, 1.4);
    strand(g, [[96 + dx * 5, 76 + dy * 5, 58], [96 + dx * 17, 76 + dy * 17, 59]], P.canvasSail, 2.4);
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 12. `c6_lab_teleport_rune_pad` (迷宫传送盘 — `0.028m`, Y >= 50!)
function buildTeleportRunePad(id, ctx) {
  const g = grid(116, 90, 116, 0.028);
  const cx = 58;
  const cz = 58;

  // Three-tier stepped octagonal obsidian & ashlar ceremonial dais (y = 0..22)
  stampOctagonalBlock(g, cx, cz, 0, 7, 50, P.obsidian);
  stampOctagonalBlock(g, cx, cz, 8, 15, 42, P.basaltDark);
  stampOctagonalBlock(g, cx, cz, 16, 22, 34, P.basaltMid);

  // 4 Cardinal stepped ceremonial stone stairs with gilded brass nosings
  for (let st = 0; st < 4; st += 1) {
    const yTop = 5 + st * 4;
    const dist = 48 - st * 4;
    g.box(cx - 10, 0, cz + dist - 3, cx + 10, yTop, cz + dist, P.ashlarSlate);
    g.box(cx - 10, 0, cz - dist, cx + 10, yTop, cz - dist + 3, P.ashlarSlate);
    g.box(cx + dist - 3, 0, cz - 10, cx + dist, yTop, cz + 10, P.ashlarSlate);
    g.box(cx - dist, 0, cz - 10, cx - dist + 3, yTop, cz + 10, P.ashlarSlate);
  }

  // Twin concentric brass & glowing veinsilver astrolabe rings inlaid on the upper altar floor (y = 22..24)
  for (let dx = -30; dx <= 30; dx += 1) {
    for (let dz = -30; dz <= 30; dz += 1) {
      const r = Math.hypot(dx, dz);
      const px = cx + dx;
      const pz = cz + dz;
      if ((r >= 25 && r <= 27.5) || (r >= 14 && r <= 16.5)) {
        g.set(px, 23, pz, P.brassGilt(px, 23, pz));
      } else if ((r >= 22 && r < 25) || (r >= 11 && r < 14) || r <= 4.5) {
        g.set(px, 23, pz, r < 14 ? P.cyanIce(px, 23, pz) : P.cyanCore(px, 23, pz), EMISSIVE);
      } else if (r < 28 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1)) {
        g.set(px, 23, pz, P.cyanCore(px, 23, pz), EMISSIVE);
      }
    }
  }

  // 4 Towering corner obelisk rune pylons (y = 8..84, ensuring Y-span >= 84 >= 50!)
  const obelisks = [
    [cx - 32, cz - 32],
    [cx + 32, cz - 32],
    [cx - 32, cz + 32],
    [cx + 32, cz + 32],
  ];
  for (const [ox, oz] of obelisks) {
    g.box(ox - 6, 8, oz - 6, ox + 6, 24, oz + 6, P.ashlarSlate);
    // Tapered square stone obelisk shaft with brass bands & glowing vertical rune groove
    for (let y = 24; y <= 66; y += 1) {
      const r = y < 46 ? 5 : 4;
      const paintShaft = y === 38 || y === 56 ? P.brassMain : P.basaltMid;
      g.box(ox - r, y, oz - r, ox + r, y, oz + r, paintShaft);
    }
    const inX = ox - Math.sign(ox - cx) * 4;
    const inZ = oz - Math.sign(oz - cz) * 4;
    g.box(inX, 28, inZ, inX, 62, inZ, P.cyanCore, EMISSIVE);
    // Low carved stone buttress linking obelisk base cleanly to the central astrolabe dais
    strand(
      g,
      [[ox, 22, oz], [cx + Math.sign(ox - cx) * 24, 22, cz + Math.sign(oz - cz) * 24]],
      P.brassDark,
      2.4
    );
    // Inward-canted positioning crystal spire crowning each obelisk (rising to y = 84)
    stampCrystalSpire(
      g,
      ox,
      67,
      oz,
      ox - Math.sign(ox - cx) * 5,
      84,
      oz - Math.sign(oz - cz) * 5,
      4.5,
      P.cyanCore,
      P.cyanIce,
      P.violetPale,
      P.brassGilt
    );
  }

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 13. `c6_lab_gear_lift_platform` (齿轮升降台 — `0.028m`, Y >= 55!)
function buildGearLiftPlatform(id, ctx) {
  const g = grid(112, 108, 112, 0.028);
  const cx = 56;
  const cz = 56;

  // Deep masonry elevator shaft curb & pit bumper base (y = 0..18)
  g.box(10, 0, 10, 101, 16, 101, P.basaltDark);
  g.box(12, 14, 12, 99, 18, 99, P.ashlarSlate);
  g.clearBox(24, 6, 24, 87, 19, 87);
  // Pit floor iron buffer springs
  for (const [bx, bz] of [[34, 34], [78, 34], [34, 78], [78, 78]]) {
    lathe(g, bx, bz, [[6, 4.5], [16, 3.5]], P.copperRed);
  }

  // 4 Tall iron-banded ashlar corner guide columns + vertical toothed brass rack-rails (y = 18..96)
  const posts = [
    [20, 20],
    [92, 20],
    [20, 92],
    [92, 92],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 5, 18, pz - 5, px + 5, 96, pz + 5, P.ashlarSlate);
    for (const by of [34, 56, 78]) {
      g.box(px - 6, by, pz - 6, px + 6, by + 3, pz + 6, P.ironForged);
    }
    // Vertical toothed brass rack bar facing inward along Z
    const rackZ = pz < cz ? pz + 6 : pz - 6;
    for (let y = 20; y <= 92; y += 1) {
      const tooth = y % 4 < 2 ? 1 : 0;
      g.box(px - 2, y, rackZ - tooth, px + 2, y, rackZ + tooth, P.brassMain);
    }
  }

  // Overhead riveted black-iron headframe girder ring & central hoist sheave beam (y = 94..104, Y >= 104 >= 55!)
  g.box(14, 94, 14, 98, 100, 25, P.ironBlack);
  g.box(14, 94, 87, 98, 100, 98, P.ironBlack);
  g.box(14, 94, 14, 25, 100, 98, P.ironBlack);
  g.box(87, 94, 14, 98, 100, 98, P.ironBlack);
  g.box(51, 96, 16, 61, 102, 96, P.ironForged);
  stampToothedGear(g, cx, 100, cz, 8, 3, 'x', P.ironForged, P.brassMain, P.brassGilt);

  // Mid-shaft oak-plank & brass-trimmed elevator carriage (y = 46..52, x = 25..87, z = 25..87)
  g.box(25, 46, 25, 87, 50, 87, P.ironBlack);
  g.box(27, 50, 27, 85, 52, 85, P.oakMid);
  // 4 Large interlocking brass drive gears biting directly into the 4 corner rack-rails!
  for (const [px, pz] of posts) {
    const gz = pz < cz ? pz + 9 : pz - 9;
    stampToothedGear(g, px, 50, gz, 8, 3, 'x', P.brassDark, P.brassMain, P.brassGilt);
    g.box(Math.min(px, px < cx ? 27 : 85), 48, gz - 2, Math.max(px, px < cx ? 27 : 85), 52, gz + 2, P.ironForged);
  }

  // Wrought-iron safety handrails (leaving front/back boarding gates open) + 4 taut hoist chains to headframe
  for (const rx of [27, 85]) {
    g.box(rx - 1, 52, 28, rx + 1, 64, 84, P.brassDark);
    g.clearBox(rx - 2, 54, 32, rx + 2, 61, 80);
    strand(g, [[rx, 64, 34], [54, 96, 34]], P.ironForged, 1.3);
    strand(g, [[rx, 64, 78], [58, 96, 78]], P.ironForged, 1.3);
  }

  // Central mana-crystal battery control pedestal on carriage deck
  g.box(cx - 5, 52, cz - 5, cx + 5, 63, cz + 5, P.ironForged);
  g.box(cx - 6, 62, cz - 6, cx + 6, 64, cz + 6, P.brassGilt);
  stampCrystalSpire(g, cx, 64, cz, cx, 75, cz, 3.8, P.cyanCore, P.cyanIce, P.cyanIce, null);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

// 14. `c6_lab_broken_bridge_springpad` (断桥跳板台 — `0.028m`, Y >= 48!)
function buildBrokenBridgeSpringpad(id, ctx) {
  const g = grid(112, 88, 124, 0.028);
  const cx = 56;

  // Chasm bedrock apron (y = 0..8) & shattered masonry bridge abutment on South half (z = 54..116, y = 8..30)
  g.box(10, 0, 10, 101, 8, 115, P.obsidian);
  g.box(14, 8, 54, 97, 26, 113, P.ashlarSlate);
  g.box(16, 26, 58, 95, 30, 111, P.ashlarLight);
  // Jagged broken stone arch voussoirs jutting out over the North chasm (z = 36..56)
  for (const [vx0, vx1] of [[18, 34], [78, 94]]) {
    for (let s = 0; s < 16; s += 1) {
      g.box(vx0, 10 + Math.floor(s * 0.6), 54 - s, vx1, 24, 55 - s, P.basaltMid);
    }
  }
  g.ellipsoid(24, 30, 96, 8, 2.5, 8, P.mossDeep);
  g.ellipsoid(88, 30, 92, 9, 2.5, 7, P.mossBright);

  // Twin tall carved wind-rune stone guide pylons flanking the launch approach (y = 26..80, Y >= 80 >= 48!)
  for (const px of [23, 89]) {
    g.box(px - 6, 26, 72, px + 6, 70, 84, P.ashlarSlate);
    g.box(px - 7, 48, 71, px + 7, 52, 85, P.brassDark);
    g.box(px - 7, 68, 71, px + 7, 72, 85, P.ashlarLight);
    // Glowing cyan wind-rune slot on inner face & brass wind-vane finial
    const innerX = px < cx ? px + 6 : px - 6;
    g.box(innerX, 34, 76, innerX, 64, 80, P.cyanCore, EMISSIVE);
    lathe(g, px, 78, [[72, 4.0], [82, 1.8]], P.brassGilt);
    g.ellipsoid(px, 80, 75, 1.8, 2.5, 4.5, P.cyanIce, EMISSIVE);
  }

  // Riveted iron hinge cradle (z = 82..96) & heavy twin coiled copper clockwork mainsprings (z = 44..64)
  g.box(36, 30, 80, 76, 35, 96, P.ironBlack);
  sweepTube(g, [[34, 34, 88, 2.6, 2.6, 2.6], [78, 34, 88, 2.6, 2.6, 2.6]], P.brassMain);

  // Twin coiled red-copper helical mainspring drums + glowing compressed wind-rune crystal core (z = 48..62)
  g.box(36, 26, 44, 76, 30, 64, P.ironForged);
  for (const sx of [43, 69]) {
    for (let y = 30; y <= 45; y += 3) {
      lathe(g, sx, 54, [[y, 6.5], [y + 1, 6.5]], P.copperBright);
      lathe(g, sx, 54, [[y + 2, 4.5]], P.brassDark);
    }
  }
  // Glowing cyan wind-pressure crystal core housed between the springs & connected solidly to ramp underside
  g.box(51, 30, 49, 61, 46, 59, P.cyanCore, EMISSIVE);
  g.box(53, 32, 47, 59, 44, 61, P.cyanIce, EMISSIVE);

  // Upward-cantilevered (~24 deg) oak-and-brass springboard launch ramp (z = 88 -> 18, y = 35 -> 63)
  for (let s = 0; s <= 70; s += 1) {
    const t = s / 70;
    const z = Math.round(88 - s);
    const y = Math.round(35 + t * 28);
    const isTrim = s <= 3 || s >= 65 || s % 14 === 0;
    for (let x = 38; x <= 74; x += 1) {
      const edgeRail = x <= 40 || x >= 72;
      const paintFn = edgeRail || isTrim ? P.brassGilt : P.oakWarm;
      g.box(x, y, z, x, y + (edgeRail ? 4 : 3), z, paintFn);
    }
  }
  // Side forged-iron check-chains tethering the raised springboard lip back to the guide pylons
  strand(g, [[39, 60, 26], [30, 48, 52], [25, 50, 72]], P.ironBlack, 1.4);
  strand(g, [[73, 60, 26], [82, 48, 52], [87, 50, 72]], P.ironBlack, 1.4);

  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 REGISTRY & UPGRADER (14 Upgraded; Sibling Entries Protected!)
 * ========================================================================== */

export const PART2_LABYRINTH_V3_SPECS = Object.freeze({
  // Group A: 5 Micro-Sculpted Mechanical Traps (`rule.index === 1`)
  c6_lab_poison_dart_wall: {
    vs: 0.0075,
    build: buildPoisonDartWall,
    span: [116, 129, 85],
  },
  c6_lab_flip_spike_grate: {
    vs: 0.0076,
    build: buildFlipSpikeGrate,
    span: [96, 61, 92],
  },
  c6_lab_rune_chain_pillar: {
    vs: 0.0076,
    build: buildRuneChainPillar,
    span: [69, 121, 69],
  },
  c6_lab_miasma_vent_nozzle: {
    vs: 0.0075,
    build: buildMiasmaVentNozzle,
    span: [62, 98, 58],
  },
  c6_lab_trap_decoy_chest: {
    vs: 0.0075,
    build: buildTrapDecoyChest,
    span: [90, 65, 76],
  },

  // Group B: 9 Subterranean Strata & Hub Platforms (`rule.index === 4`)
  c6_lab_crystal_vein_stratum: {
    vs: 0.035,
    build: buildCrystalVeinStratum,
    span: [120, 97, 116],
  },
  c6_lab_inverted_belfry_stratum: {
    vs: 0.035,
    build: buildInvertedBelfryStratum,
    span: [120, 110, 116],
  },
  c6_lab_glow_fungal_stratum: {
    vs: 0.034,
    build: buildGlowFungalStratum,
    span: [120, 100, 116],
  },
  c6_lab_magma_ironbridge_stratum: {
    vs: 0.035,
    build: buildMagmaIronbridgeStratum,
    span: [124, 92, 116],
    submergedShiftM: MAGMA_BRIDGE_SUB_SHIFT_M,
  },
  c6_lab_sunken_temple_stratum: {
    vs: 0.034,
    build: buildSunkenTempleStratum,
    span: [120, 94, 116],
  },
  c6_lab_skywind_erosion_stratum: {
    vs: 0.035,
    build: buildSkywindErosionStratum,
    span: [122, 97, 116],
  },
  c6_lab_teleport_rune_pad: {
    vs: 0.028,
    build: buildTeleportRunePad,
    span: [101, 85, 101],
  },
  c6_lab_gear_lift_platform: {
    vs: 0.028,
    build: buildGearLiftPlatform,
    span: [92, 108, 92],
  },
  c6_lab_broken_bridge_springpad: {
    vs: 0.028,
    build: buildBrokenBridgeSpringpad,
    span: [92, 83, 106],
  },
});

export const PART2_TARGET_IDS = Object.freeze(Object.keys(PART2_LABYRINTH_V3_SPECS));

let _labPart2ScopeSeq = 0;

export function upgradeLabyrinthPart2Entry(entry) {
  if (!entry) return entry;
  const cfg = PART2_LABYRINTH_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const overrides = {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = cfg.build(entry.id, ctx);
      if (ctx.scope) {
        _labPart2ScopeSeq += 1;
        const handleId = `v3_p2_${entry.id}_${_labPart2ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }
      return handle;
    },
  };

  if (cfg.submergedShiftM) {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: -cfg.submergedShiftM, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h - cfg.submergedShiftM).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const scalePoint = (p) =>
      Object.freeze(
        Object.fromEntries(
          ['x', 'y', 'z'].map((k) => [
            k,
            +(
              bounds.min[k] +
              ((p[k] - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) /
                (entry.bounds.max[k] - entry.bounds.min[k])
            ).toFixed(5),
          ])
        )
      );
    const colliders = entry.colliders?.map((c) =>
      c.bounds ? Object.freeze({ ...c, bounds: Object.freeze({ min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) }) }) : c
    );
    Object.assign(overrides, {
      bounds,
      colliders: colliders ? Object.freeze(colliders) : entry.colliders,
      allowSubmergedBelowZero: true,
    });
  }

  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
