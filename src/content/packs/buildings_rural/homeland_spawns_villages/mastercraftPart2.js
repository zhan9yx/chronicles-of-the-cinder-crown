/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 02 (Carbon-05): Part 2 / 2 V3 Mastercraft Finale (14 Entries)
 * completing `pack_c6_homeland_spawns_villages` (28 / 28 V3 Mastercraft).
 *
 * Covers:
 *  A. 7 Cultural Homeland Buildings (`buildings_and_architecture`, 0.0625m pitch):
 *     1. `c6_homeland_dragon_obsidian_ware_stall` (`plaza_pavilion_stall`)
 *     2. `c6_homeland_demon_slate_cottage` (2-story enterable `house`)
 *     3. `c6_homeland_demon_ravine_watchpost` (3-deck `tower_belfry_scaffold`, ~12.88m tall)
 *     4. `c6_homeland_demon_crystal_sundry_stall` (`plaza_pavilion_stall`)
 *     5. `c6_homeland_harbor_shipwood_cot` (2-story inverted-hull enterable `house`)
 *     6. `c6_homeland_harbor_hawser_waystation` (2-story quay crane enterable `house`)
 *     7. `c6_homeland_harbor_canvas_seafood_stall` (`plaza_pavilion_stall`)
 *  B. 7 Cultural Homeland Spawn Boundary Steles (`small_props_culinary_relics`, 0.0075m pitch):
 *     8. `c6_homeland_human_bluestone_stele` (~1.08m)
 *     9. `c6_homeland_dwarf_anvil_marker` (~0.96m)
 *    10. `c6_homeland_elf_moss_waystone` (~1.11m)
 *    11. `c6_homeland_orc_horn_totem_post` (~1.15m)
 *    12. `c6_homeland_dragon_scale_pillar` (~1.12m)
 *    13. `c6_homeland_demon_twinhorn_stele` (~1.14m)
 *    14. `c6_homeland_harbor_bronze_anchor_stele` (~1.07m)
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
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import * as la26DragonObsidianWareStall from './la26_dragon_obsidian_ware_stall.js';
import * as la26DemonSlateCottage from './la26_demon_slate_cottage.js';
import * as la26DemonRavineWatchpost from './la26_demon_ravine_watchpost.js';
import * as la26DemonCrystalSundryStall from './la26_demon_crystal_sundry_stall.js';
import * as la26HarborShipwoodCot from './la26_harbor_shipwood_cot.js';
import * as la26HarborHawserWaystation from './la26_harbor_hawser_waystation.js';
import * as la26HarborCanvasSeafoodStall from './la26_harbor_canvas_seafood_stall.js';

const BLD_VS = 1 / 16; // 0.0625m
const PROP_VS = 0.0075; // 7.5mm (<= 0.008m ceiling)
const GRADE = 4;

const P2 = {
  // Dragonkin Volcanic Obsidian & Molten Gold
  basaltAshlar: paint('ashlar', 0x4c4f59),
  deepBasalt: paint('ashlar', 0x31343c),
  basaltPaving: paint('tile', 0x373a43),
  obsidianScale: paint('tile', 0x1e222b),
  obsidianMetal: paint('metal', 0x222630),
  moltenCopper: paint('metal', 0xc97032),
  fireCanvasRed: paint('silk', 0x912e22),
  fireCanvasAsh: paint('silk', 0xbab4aa),
  sulfurGold: paint('glaze', 0xdba638),
  charredTimber: paint('timber', 0x38261c),

  // Demonfolk Mistfen Schist, Purple Slate & Crystal
  ravineSchist: paint('ashlar', 0x8d929c),
  darkSchist: paint('ashlar', 0x50545e),
  ravinePaving: paint('tile', 0x5c606b),
  purpleSlate: paint('tile', 0x544166),
  deepVioletTile: paint('tile', 0x3b2c4a),
  mistTimber: paint('timber', 0x3d2e2c),
  warmPlank: paint('timber', 0x99714b),
  violetSilk: paint('silk', 0x624278),
  silverSilk: paint('silk', 0xcac6d1),
  darkIron: paint('metal', 0x2a2930),
  purpleCopper: paint('metal', 0xa87c52),
  amethystGlaze: paint('glaze', 0x9659c4),
  wormwoodMoss: paint('thatch', 0x4d7343),

  // Greyharbor Coastal Coral-Stone, Shipwood & Sailcloth
  coralAshlar: paint('ashlar', 0xbec2b8),
  harborStone: paint('ashlar', 0x677373),
  harborPaving: paint('tile', 0x6c7878),
  tungShipwood: paint('timber', 0x735238),
  tarredOak: paint('timber', 0x453122),
  bleachedDeck: paint('timber', 0xb5956b),
  driftwoodTile: paint('tile', 0x7d6042),
  sailTeal: paint('silk', 0x2b6b68),
  sailCream: paint('silk', 0xe6e0d2),
  hempRope: paint('thatch', 0xc2a165),
  verdigrisBronze: paint('metal', 0x4c8c7e),
  harborBrass: paint('metal', 0xcca045),
  kelpGreen: paint('silk', 0x375e3d),
  mackerelScale: paint('scale', 0x7892a8),
  coralPrawn: paint('glaze', 0xd65c42),

  // Additional Homeland Stele Cultural Materials
  bluestone: paint('ashlar', 0x68747a),
  bluestoneDark: paint('ashlar', 0x4a5459),
  wheatGold: paint('glaze', 0xdba844),
  dwarfGranite: paint('ashlar', 0x7e838c),
  forgedCopper: paint('metal', 0xb86d35),
  elfWhiteStone: paint('plaster', 0xdce3d5),
  elfRootWood: paint('timber', 0x5e462d),
  steppePine: paint('timber', 0x4d3420),
  steppeEndgrain: paint('endgrain', 0xc49256),
  oxHornBone: paint('plaster', 0xe3dac4),
  tribalRed: paint('silk', 0x9e3424),
};

function pruneToMainComponent(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let start = sy * S + sz * X + sx;
  if (!cells[start]) {
    start = -1;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i]) {
        start = i;
        break;
      }
    }
    if (start < 0) return;
  }
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / S) | 0;
    const rem = cur - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function shiftGroundedHandle(h, yOffsetMeters = -0.25) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += yOffsetMeters;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y + yOffsetMeters).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + yOffsetMeters).toFixed(5);
  return h;
}

function windowBayX(g, xWall, y, z, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + side * d;
  for (let j = -8; j <= 8; j += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - j * j) * 0.5);
    g.clearBox(Math.min(X(-5), X(2)), y, z + j, Math.max(X(-5), X(2)), top, z + j);
    g.box(X(-4), y, z + j, X(-4), top, z + j, j === 0 ? framePaint : glassHex, j === 0 ? 1 : 'emissive_glass');
    g.box(Math.min(xWall, X(1)), top + 1, z + j, Math.max(xWall, X(1)), top + 2, z + j, framePaint);
    if (j % 4 === 0) g.box(X(-3), y, z + j, X(-3), top, z + j, framePaint);
  }
  for (const h of [5, 11]) g.box(X(-3), y + h, z - 8, X(-3), y + h, z + 8, framePaint);
  g.box(Math.min(X(-2), X(3)), y - 2, z - 10, Math.max(X(-2), X(3)), y - 1, z + 10, framePaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 9, Math.max(xWall, X(1)), y + 15, z + s * 10, framePaint);
    g.box(Math.min(xWall, X(1)), y, z + s * 11, Math.max(xWall, X(1)), y + 14, z + s * 15, shutterPaint);
  }
}

function windowBayZ(g, x, y, zWall, framePaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const Z = (d) => zWall + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - i * i) * 0.5);
    g.clearBox(x + i, y, Math.min(Z(-5), Z(2)), x + i, top, Math.max(Z(-5), Z(2)));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? framePaint : glassHex, i === 0 ? 1 : 'emissive_glass');
    g.box(x + i, top + 1, Math.min(zWall, Z(1)), x + i, top + 2, Math.max(zWall, Z(1)), framePaint);
    if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), framePaint);
  }
  for (const h of [5, 11]) g.box(x - 8, y + h, Z(-3), x + 8, y + h, Z(-3), framePaint);
  g.box(x - 10, y - 2, Math.min(Z(-2), Z(3)), x + 10, y - 1, Math.max(Z(-2), Z(3)), framePaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 9, y, Math.min(zWall, Z(1)), x + s * 10, y + 15, Math.max(zWall, Z(1)), framePaint);
    g.box(x + s * 11, y, Math.min(zWall, Z(1)), x + s * 15, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

function stampTwoStoryHouseCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 97,
    stairOnRight = false,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    plankPaint,
    shutterPaint,
    roofCover,
    roofRise = 40,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 7,
    hearthStone = plinthPaint,
    chimneyTop = 152,
    bedSilk = P2.sailTeal,
    glassHex = 0xffcf78,
    room0,
    room1,
    proceduralOnly = false,
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / BLD_VS) - 1;
  const treads = Math.round((floor - GRADE + 1) / 3);
  const sw = 18;
  const stairs = {
    x: stairOnRight ? b - 9 - sw : a + 9,
    z: d - 15,
    width: sw,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;
  const stairZ0 = sz - treads * 5 - 3;

  // 1. Ground & 2F slabs (>= 85% solid)
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, pavingPaint);
  g.box(a + 5, 3, c + 5, b - 5, 3, d - 5, plankPaint);
  g.box(a, floor - 2, c, b, floor, d, plankPaint);
  for (let z = c + 8; z < d - 6; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Stairwell & 16-17 treads with >= 2.0m clear headroom
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + sw + 1, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, i === 0 ? 3 : Math.max(GRADE, ty - 4), tz - 4, sx + sw - 1, ty, tz, plankPaint);
    g.box(sx, ty + 1, tz - 2, sx + 1, ty + 13, tz - 1, framePaint);
    g.box(sx + sw - 2, ty + 1, tz - 2, sx + sw - 1, ty + 13, tz - 1, framePaint);
    if (i > 0) {
      const py = GRADE - 1 + i * 3;
      const pz = sz - (i - 1) * 5;
      strand(g, [[sx, py + 12, pz - 1], [sx, ty + 12, tz - 1]], framePaint, 0);
      strand(g, [[sx + sw - 1, py + 12, pz - 1], [sx + sw - 1, ty + 12, tz - 1]], framePaint, 0);
    }
  }
  const guardX = stairOnRight ? sx - 1 : sx + sw;
  g.box(guardX, floor + 13, stairZ0, guardX, floor + 14, sz + 1, framePaint);
  for (let rz = stairZ0; rz <= sz + 1; rz += 6) {
    g.box(guardX, floor + 1, rz, guardX, floor + 13, rz + 1, framePaint);
  }

  // 3. Five-cell perimeter walls & ashlar/timber belts
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

  for (const y of [GRADE, GRADE + 6, floor - 2, plate - 3]) {
    const bm = y < GRADE + 12 ? plinthPaint : framePaint;
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 3, bm);
    g.box(a - 1, y, d - 3, b + 1, y + 2, d + 1, bm);
    g.box(a - 1, y, c - 1, a + 3, y + 2, d + 1, bm);
    g.box(b - 3, y, c - 1, b + 1, y + 2, d + 1, bm);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, framePaint);
      for (let y = 2; y < plate - 4; y += 11) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 3, cz + 3, plinthPaint);
      }
    }
  }

  // 4. Four-facade recessed mullion windows
  for (const wx of [a + 26, b - 26]) {
    for (const wy of [GRADE + 15, floor + 13]) {
      windowBayZ(g, wx, wy, d, framePaint, shutterPaint, 1, glassHex);
      windowBayZ(g, wx, wy, c, framePaint, shutterPaint, -1, glassHex);
    }
  }
  for (const wz of [c + 26, d - 26]) {
    for (const wy of [GRADE + 16, floor + 14]) {
      windowBayX(g, a, wy, wz, framePaint, shutterPaint, -1, glassHex);
      windowBayX(g, b, wy, wz, framePaint, shutterPaint, 1, glassHex);
    }
  }

  // 5. Hearth + chimney, craft table & 2F bunks
  const hx = stairOnRight ? mid - 12 : mid + 12;
  const hz = c + 5;
  g.box(hx - 13, GRADE, hz, hx + 13, floor - 4, hz + 11, hearthStone);
  g.clearBox(hx - 7, GRADE + 2, hz + 3, hx + 7, GRADE + 17, hz + 11);
  g.box(hx - 14, GRADE + 21, hz + 9, hx + 14, GRADE + 24, hz + 13, framePaint);
  g.box(hx - 6, GRADE + 2, hz + 5, hx + 6, GRADE + 3, hz + 9, 0xff6e1c, 'emissive_coal');
  g.ellipsoid(hx, GRADE + 5, hz + 7, 4, 3, 2, 0xffbf3d, 'emissive_coal');
  g.box(hx - 6, floor - 3, hz, hx + 6, chimneyTop, hz + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, hz - 2, hx + 8, chimneyTop + 1, hz + 12, plinthPaint);

  const tx = stairOnRight ? a + 28 : b - 28;
  const tz = Math.floor((c + d) / 2) + 6;
  const bx = stairOnRight ? a + 26 : b - 26;
  const bz = c + 16;
  if (!proceduralOnly) {
    g.box(tx - 11, GRADE, tz - 11, tx + 11, GRADE, tz + 11, bedSilk);
    for (const dx of [-8, 8]) {
      for (const dz of [-6, 6]) {
        g.box(tx + dx, GRADE + 1, tz + dz, tx + dx + 1, GRADE + 12, tz + dz + 1, framePaint);
      }
    }
    g.box(tx - 10, GRADE + 12, tz - 8, tx + 10, GRADE + 13, tz + 8, plankPaint);
    lathe(g, tx + 4, tz, [[GRADE + 14, 2], [GRADE + 17, 1], [GRADE + 20, 2]], 0xffc857, 'emissive_lamp');

    g.box(bx - 8, floor + 1, bz, bx + 8, floor + 7, bz + 30, framePaint);
    g.box(bx - 8, floor + 8, bz, bx + 8, floor + 10, bz + 30, bedSilk);
    g.box(bx - 7, floor + 11, bz + 2, bx + 7, floor + 13, bz + 9, P2.sailCream);
  }

  // 6. Front threshold, unobstructed 27x38 portal & entry canopy
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 13, pavingPaint);
  g.clearBox(mid - 13, GRADE, d - 7, mid + 13, GRADE + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, 0, d - 3, px + 2, GRADE + 40, d + 2, framePaint);
    g.box(px - 1, 0, d + 11, px + 1, GRADE + 38, d + 13, framePaint);
    strand(g, [[px, GRADE + 28, d + 12], [px, GRADE + 40, d + 2]], framePaint, 1);
  }
  g.box(mid - 17, GRADE + 39, d - 2, mid + 17, GRADE + 42, d + 3, framePaint);
  for (let i = 0; i <= 14; i += 1) {
    const py = GRADE + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + i, mid + 19, py + 2, d + i, roofCover);
  }
  g.box(mid + 19, GRADE + 34, d, mid + 20, GRADE + 36, d + 9, P2.darkIron);
  lathe(g, mid + 19, d + 9, [[GRADE + 27, 2], [GRADE + 31, 3], [GRADE + 34, 1]], 0xffc65c, 'emissive_lamp');

  // 7. Exposed rafters & airtight locked roof
  for (let rx = a; rx <= b; rx += 11) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, d + roofOver, framePaint);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  const story2M = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz, ...(proceduralOnly ? { reservedOnly: true } : {}) },
      { floor: 1, x: bx, z: bz, ...(proceduralOnly ? { reservedOnly: true } : {}) },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return {
    mid,
    floor,
    stairs,
    interiorMeta,
    recheckPassages() {
      g.box(mid - 14, 0, d - 6, mid + 14, GRADE - 1, d + 4, pavingPaint);
      g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
      for (let i = 0; i < treads; i += 1) {
        const ty = GRADE - 1 + (i + 1) * 3;
        const tz = sz - i * 5 - 2;
        g.clearBox(sx + 2, ty + 1, tz - 1, sx + sw - 3, ty + 33, tz + 1);
      }
    },
  };
}

/* ============================================================================
 * 1. Dragonkin Obsidian Ware Stall (`c6_homeland_dragon_obsidian_ware_stall`) - PAVILION
 * ========================================================================== */
function buildDragonObsidianWareStall(id, ctx) {
  const g = grid(170, 128, 126, BLD_VS);
  const x0 = 10, x1 = 158, z0 = 10, z1 = 116;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  const roofAtZ = (z) => {
    const v = Math.abs(z - midZ) / 57;
    return 65 + Math.round(34 * Math.max(0, 1 - v * v) + 5 * Math.pow(Math.min(1, v), 3));
  };

  // Tiled volcanic basalt terrace with glowing gold-vein border
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, P2.basaltPaving);
  for (let x = x0 + 8; x <= x1 - 8; x += 18) {
    g.box(x, 5, z0 + 4, x + 2, 5, z1 - 4, P2.moltenCopper);
  }

  // Hexagonal-ribbed basalt & obsidian pillars rising directly into the arched roof shell!
  for (const [px, pz] of [
    [x0 + 8, z0 + 8],
    [midX, z0 + 8],
    [x1 - 8, z0 + 8],
    [x0 + 8, z1 - 10],
    [x1 - 8, z1 - 10],
  ]) {
    const topY = roofAtZ(pz);
    g.box(px - 3, 6, pz - 3, px + 3, topY, pz + 3, P2.deepBasalt);
    for (const cy of [12, 34, 58]) {
      g.box(px - 4, cy, pz - 4, px + 4, cy + 3, pz + 4, P2.moltenCopper);
    }
    strand(g, [[px, 48, pz], [px + (px < midX ? 10 : -10), 62, pz]], P2.obsidianMetal, 1.5);
  }
  g.box(x0 + 4, 61, z0 + 4, x1 - 4, 64, z0 + 10, P2.obsidianMetal);
  g.box(x0 + 4, 61, z1 - 12, x1 - 4, 64, z1 - 6, P2.obsidianMetal);
  // Gable arch tie-beams at x0+7..x0+9 and x1-9..x1-7 bridging ring beams up into arched roof!
  for (let z = z0 + 5; z <= z1 - 7; z += 1) {
    const ry = roofAtZ(z);
    g.box(x0 + 6, 61, z, x0 + 9, ry - 1, z, z % 10 < 2 ? P2.moltenCopper : P2.obsidianMetal);
    g.box(x1 - 9, 61, z, x1 - 6, ry - 1, z, z % 10 < 2 ? P2.moltenCopper : P2.obsidianMetal);
  }

  // Stepped Obsidian Dragon-Scale Arched Roof (y = 65..100) + Molten-Gold Spine Crest (y -> 121)
  for (let z = z0 - 4; z <= z1 + 4; z += 1) {
    const ry = roofAtZ(z);
    const prevRy = roofAtZ(z < midZ ? z - 1 : z + 1);
    const low = Math.min(ry - 2, prevRy);
    const mat = z % 8 === 0 ? P2.obsidianMetal : P2.obsidianScale;
    g.box(x0 - 2, low, z, x1 + 2, ry, z, mat);
  }
  g.box(x0 - 4, 98, midZ - 2, x1 + 4, 104, midZ + 2, P2.obsidianMetal);
  for (let fx = x0 + 6; fx <= x1 - 6; fx += 14) {
    for (let h = 0; h < 17; h += 1) {
      const hw = Math.max(0, 4 - Math.floor(h / 4));
      g.box(fx - hw, 104 + h, midZ - 1, fx + hw, 105 + h, midZ + 1, h > 11 ? P2.moltenCopper : P2.obsidianMetal);
    }
  }

  // Crimson Fireproof Canvas Sun-Valence (`drape`) anchored at z1 - 6
  drape(
    g,
    x1 - x0 - 16,
    11,
    (u, v) => [x0 + 8 + u, 61 - v, z1 - 6 + Math.round(v * 0.55)],
    (x) => (Math.floor(x / 7) % 2 === 0 ? P2.fireCanvasRed(x, 56, z1) : P2.fireCanvasAsh(x, 56, z1))
  );

  // Rear Volcanic Vault Wall & Obsidian Blade Rack
  g.box(x0 + 16, 6, z0 + 10, x1 - 16, 48, z0 + 24, P2.basaltAshlar);
  g.box(x0 + 14, 48, z0 + 8, x1 - 14, 51, z0 + 26, P2.moltenCopper);
  for (let bx = x0 + 24; bx <= x1 - 24; bx += 12) {
    strand(g, [[bx, 18, z0 + 25], [bx + 2, 34, z0 + 26], [bx, 42, z0 + 25]], P2.obsidianMetal, 1);
    g.set(bx, 17, z0 + 25, 0xeb8c34);
  }

  // East Basalt Display Counter with Refractory Crucibles, Obsidian Knives & Sulfur Flint Pouches
  g.box(midX + 6, 6, z0 + 40, x1 - 12, 21, z0 + 56, P2.deepBasalt);
  g.box(midX + 4, 21, z0 + 38, x1 - 10, 23, z0 + 58, P2.basaltAshlar);
  g.box(midX + 6, 13, z0 + 57, x1 - 12, 15, z0 + 57, 0xff6e1f, 'emissive_coal');
  for (let i = 0; i < 3; i += 1) {
    const cx = midX + 14 + i * 16;
    lathe(g, cx, z0 + 48, [[24, 3.5], [29, 5], [33, 4]], i === 1 ? P2.moltenCopper : P2.obsidianMetal);
    g.ellipsoid(cx, 33, z0 + 48, 3, 1.2, 3, i === 1 ? 0xff8424 : P2.sulfurGold, i === 1 ? 'emissive_coal' : 1);
  }
  for (const bx of [x0 + 16, x1 - 16]) {
    lathe(g, bx, z1 - 6, [[6, 5], [14, 3], [21, 6]], P2.obsidianMetal);
    g.ellipsoid(bx, 22, z1 - 6, 4.5, 2.2, 4.5, 0xff6a1a, 'emissive_coal');
  }

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 22, x1: midX - 2, y0: 6, y1: 45, z0: z0 + 40, z1: z1 - 10 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '铁荆龙裔黑曜鳞瓦赤帆器物摊亭与耐火坩埚石柜台',
    deck,
    clearPassage,
    canopyY: 63,
    focalBox: { x0: midX - 30, x1: midX + 30, y0: 64, y1: 120, z0: midZ - 16, z1: midZ + 16 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finishW03P2ElevatedCivic(id, g, ctx, civicStructureMeta, 0x353842);
}

/* ============================================================================
 * 2. Demonfolk Purple-Slate Cottage (`c6_homeland_demon_slate_cottage`) - HOUSE
 * ========================================================================== */
function buildDemonSlateCottage(id, ctx) {
  const g = grid(212, 190, 174, BLD_VS);
  const a = 18, b = 166, c = 18, d = 142;
  const core = stampTwoStoryHouseCore(g, {
    a,
    b,
    c,
    d,
    floor1M: 3.1875,
    plate: 100,
    stairOnRight: false,
    wallPaint: P2.ravineSchist,
    plinthPaint: P2.darkSchist,
    pavingPaint: P2.ravinePaving,
    framePaint: P2.mistTimber,
    plankPaint: P2.warmPlank,
    shutterPaint: P2.purpleSlate,
    roofCover: P2.purpleSlate,
    roofRise: 46,
    roofHip: false,
    roofKick: 6,
    roofOver: 7,
    hearthStone: P2.darkSchist,
    chimneyTop: 162,
    bedSilk: P2.violetSilk,
    glassHex: 0xf2bf6b,
    room0: '青灰片岩驱瘴药灶堂',
    room1: '紫瓦角楼通风寝阁',
    proceduralOnly: true,
  });

  const midZ = Math.floor((c + d) / 2);
  for (const [gx, dir] of [[a - 4, -1], [b + 4, 1]]) {
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [gx, 145, midZ + s * 2],
          [gx + dir * 5, 156, midZ + s * 7],
          [gx + dir * 8, 168, midZ + s * 10],
          [gx + dir * 4, 176, midZ + s * 6],
        ],
        P2.deepVioletTile,
        2
      );
    }
  }

  const tx = b + 14;
  const tz = c + 60;
  g.clearBox(b - 4, GRADE, tz - 10, b + 2, GRADE + 34, tz + 10);
  g.clearBox(b - 4, core.floor + 1, tz - 10, b + 2, core.floor + 33, tz + 10);
  for (let dx = -15; dx <= 15; dx += 1) {
    for (let dz = -18; dz <= 18; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 11);
      if (oct > 16) continue;
      g.box(tx + dx, 0, tz + dz, tx + dx, GRADE - 1, tz + dz, P2.ravinePaving);
      g.box(tx + dx, core.floor - 1, tz + dz, tx + dx, core.floor, tz + dz, P2.warmPlank);
      if (oct >= 13 && tx + dx > b) {
        g.box(tx + dx, GRADE, tz + dz, tx + dx, 136, tz + dz, P2.ravineSchist);
      }
      if (oct >= 13) {
        g.box(tx + dx, 102, tz + dz, tx + dx, 138, tz + dz, P2.darkSchist);
      }
    }
  }
  for (const ly of [112, 124]) {
    g.clearBox(tx + 11, ly, tz - 5, tx + 17, ly + 7, tz + 5);
    g.box(tx + 12, ly, tz - 4, tx + 12, ly + 7, tz + 4, 0x93db9b, 'emissive_glass');
  }
  for (let step = 0; step <= 40; step += 1) {
    const r = Math.max(1, 19 - step * 0.44);
    g.ellipsoid(tx, 138 + step, tz, r, 0.7, r, step % 7 === 0 ? P2.deepVioletTile : P2.purpleSlate);
  }
  lathe(g, tx, tz, [[178, 2.5], [182, 1], [185, 2]], P2.purpleCopper);

  for (const wx of [a + 26, b - 26]) {
    for (const wy of [GRADE + 15, core.floor + 13]) {
      g.box(wx - 10, wy - 6, d + 1, wx + 10, wy - 3, d + 6, P2.mistTimber);
      for (let k = -8; k <= 8; k += 4) {
        g.box(wx + k, wy - 2, d + 3, wx + k, wy + 2, d + 4, P2.wormwoodMoss);
        g.set(wx + k, wy + 3, d + 4, 0x8ef09e, 'emissive_lamp');
      }
    }
  }
  g.box(a, 0, d + 1, core.mid - 18, GRADE - 1, d + 18, P2.ravinePaving);
  lathe(g, a + 16, d + 11, [[GRADE, 6], [GRADE + 7, 7], [GRADE + 11, 5]], P2.darkSchist);
  g.ellipsoid(a + 16, GRADE + 12, d + 11, 4, 2, 4, P2.amethystGlaze);

  core.recheckPassages();
  pruneToMainComponent(g, core.mid, 2, midZ);
  return finishW03P2ElevatedHouse(id, g, ctx, core.interiorMeta, 0x50545e, ['demon_apothecary_hall_1f', 'demon_slate_turret_2f']);
}

/* ============================================================================
 * 3. Demonfolk Ravine Watchpost (`c6_homeland_demon_ravine_watchpost`) - TOWER
 * ========================================================================== */
function buildDemonRavineWatchpost(id, ctx) {
  const g = grid(148, 210, 144, BLD_VS);
  const cx = 74;
  const cz = 72;

  g.box(20, 0, 20, 128, 6, 124, P2.ravinePaving);

  for (const [px0, px1] of [[24, 54], [94, 124]]) {
    for (const [pz0, pz1] of [[24, 52], [92, 120]]) {
      g.box(px0, 7, pz0, px1, 60, pz1, P2.ravineSchist);
      g.box(px0 - 1, 7, pz0 - 1, px1 + 1, 14, pz1 + 1, P2.darkSchist);
      g.box(px0 - 1, 56, pz0 - 1, px1 + 1, 60, pz1 + 1, P2.mistTimber);
    }
  }
  g.box(54, 46, 26, 94, 60, 50, P2.darkSchist);
  g.box(54, 46, 94, 94, 60, 118, P2.darkSchist);
  g.box(26, 46, 52, 52, 60, 92, P2.darkSchist);
  g.box(96, 46, 52, 122, 60, 92, P2.darkSchist);

  g.box(98, 7, 56, 118, 19, 86, P2.darkSchist);
  g.box(102, 8, 66, 114, 11, 76, 0xff6e1c, 'emissive_coal');
  lathe(g, 108, 71, [[12, 5], [18, 6.5], [22, 5.5]], P2.purpleCopper);
  g.ellipsoid(108, 22, 71, 4.5, 1, 4.5, P2.wheatGold);

  g.box(26, 60, 26, 122, 62, 118, P2.warmPlank);
  for (const px of [28, 56, 92, 118]) {
    for (const pz of [28, 114]) {
      g.box(px, 63, pz, px + 3, 116, pz + 3, P2.mistTimber);
    }
  }
  g.box(26, 63, 26, 122, 73, 28, P2.mistTimber);
  g.box(26, 63, 116, 122, 73, 118, P2.mistTimber);
  g.box(26, 63, 26, 28, 73, 118, P2.mistTimber);
  g.box(120, 63, 26, 122, 73, 100, P2.mistTimber);
  g.box(34, 63, 34, 54, 69, 62, P2.violetSilk);
  g.box(35, 70, 36, 53, 72, 43, P2.silverSilk);

  for (let i = 0; i < 19; i += 1) {
    const sy = 7 + i * 3;
    const sz = 116 - i * 4;
    g.box(10, Math.max(6, sy - 3), sz - 3, 23, sy, sz, P2.warmPlank);
    if (i === 0) g.box(10, 0, sz - 4, 24, 6, sz + 2, P2.ravinePaving);
    g.box(10, sy + 1, sz - 1, 11, sy + 11, sz, P2.mistTimber);
  }
  g.box(10, 60, 26, 26, 62, 44, P2.warmPlank);
  for (let i = 0; i < 19; i += 1) {
    const sy = 63 + i * 3;
    const sx = 28 + i * 4;
    g.box(sx, sy - 3, 12, sx + 3, sy, 25, P2.warmPlank);
    g.box(sx + 1, sy + 1, 12, sx + 2, sy + 11, 13, P2.mistTimber);
  }
  g.box(100, 116, 12, 122, 118, 26, P2.warmPlank);

  g.box(18, 116, 18, 130, 118, 126, P2.warmPlank);
  for (const px of [28, 58, 90, 118]) {
    strand(g, [[px, 102, 28], [px, 116, 18]], P2.mistTimber, 1.5);
    strand(g, [[px, 102, 115], [px, 116, 126]], P2.mistTimber, 1.5);
  }
  for (const zSide of [18, 124]) g.box(18, 119, zSide, 130, 129, zSide + 2, P2.darkSchist);
  for (const xSide of [18, 128]) g.box(xSide, 119, 18, xSide + 2, 129, 126, P2.darkSchist);
  for (const [bx, bz] of [[22, 22], [124, 22], [22, 120], [124, 120]]) {
    g.box(bx, 119, bz, bx + 4, 160, bz + 4, P2.mistTimber);
  }
  lathe(g, cx, cz, [[119, 5], [125, 3], [130, 6]], P2.darkIron);
  g.ellipsoid(cx, 131, cz, 4.5, 2.5, 4.5, 0xffb338, 'emissive_lamp');

  for (let step = 0; step <= 38; step += 1) {
    const rx = Math.max(2, 62 - Math.floor(step * 1.55));
    const rz = Math.max(2, 60 - Math.floor(step * 1.5));
    const mat = step % 6 === 0 ? P2.deepVioletTile : P2.purpleSlate;
    g.box(cx - rx, 158 + step, cz - rz, cx + rx, 159 + step, cz + rz, mat);
  }
  lathe(g, cx, cz, [[196, 4], [201, 1.5], [205, 2.5]], P2.purpleCopper);

  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ex = cx + sx * 60;
    const ez = cz + sz * 58;
    strand(g, [[ex - sx * 4, 158, ez - sz * 4], [ex + sx * 6, 163, ez + sz * 6]], P2.darkIron, 1.2);
    strand(g, [[ex + sx * 6, 162, ez + sz * 6], [ex + sx * 6, 152, ez + sz * 6]], P2.darkIron, 0);
    g.ellipsoid(ex + sx * 6, 149, ez + sz * 6, 3.2, 4, 3.2, 0xffc44d, 'emissive_lamp');
  }

  const clearPassage = { x0: 58, x1: 89, y0: 7, y1: 44, z0: 24, z1: 120 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const platforms = [
    { x0: 30, x1: 92, z0: 54, z1: 90, y: 6 },
    { x0: 32, x1: 116, z0: 32, z1: 112, y: 62 },
    { x0: 26, x1: 120, z0: 26, z1: 118, y: 118 },
  ];

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '魔族幽谷三层悬挑防雾琥珀灯笼瞭望哨塔与信使驿道拱门',
    platforms,
    clearPassage,
  };

  pruneToMainComponent(g, 40, 3, 40);
  return finishW03P2ElevatedCivic(id, g, ctx, civicStructureMeta, 0x50545e);
}

/* ============================================================================
 * 4. Demonfolk Crystal Sundry Stall (`c6_homeland_demon_crystal_sundry_stall`) - PAVILION
 * ========================================================================== */
function buildDemonCrystalSundryStall(id, ctx) {
  const g = grid(156, 142, 146, BLD_VS);
  const x0 = 10, x1 = 145, z0 = 10, z1 = 128;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, P2.ravinePaving);
  for (let z = z0 + 6; z <= z1 - 6; z += 14) {
    g.box(x0 + 4, 5, z, x1 - 4, 5, z + 6, P2.warmPlank);
  }

  for (const [px, pz] of [
    [x0 + 7, z0 + 7],
    [midX + 6, z0 + 7],
    [x1 - 7, z0 + 7],
    [x0 + 7, z1 - 8],
    [x1 - 7, z1 - 8],
  ]) {
    g.box(px - 2, 6, pz - 2, px + 3, 14, pz + 3, P2.darkSchist);
    g.box(px - 1, 14, pz - 1, px + 2, 63, pz + 2, P2.darkIron);
    strand(g, [[px, 50, pz], [px + (px < midX ? 10 : -10), 63, pz]], P2.purpleCopper, 1.2);
  }
  g.box(x0 + 4, 62, z0 + 4, x1 - 4, 65, z0 + 8, P2.mistTimber);
  g.box(x0 + 4, 62, z1 - 9, x1 - 4, 65, z1 - 5, P2.mistTimber);
  g.box(x0 + 4, 62, z0 + 4, x0 + 8, 65, z1 - 5, P2.mistTimber);
  g.box(x1 - 8, 62, z0 + 4, x1 - 4, 65, z1 - 5, P2.mistTimber);

  for (let step = 0; step <= 26; step += 1) {
    const ins = Math.floor(step * 1.6);
    if (x0 - 4 + ins > x1 + 4 - ins || z0 - 4 + ins > z1 + 4 - ins) break;
    g.box(
      x0 - 4 + ins,
      65 + step,
      z0 - 4 + ins,
      x1 + 4 - ins,
      66 + step,
      z1 + 4 - ins,
      step % 5 === 0 ? P2.deepVioletTile : P2.purpleSlate
    );
  }
  drape(
    g,
    x1 - x0 - 14,
    12,
    (u, v) => [x0 + 7 + u, 62 - Math.floor(v * 0.75), z1 - 5 + v],
    (x) => (Math.floor(x / 6) % 2 === 0 ? P2.violetSilk(x, 58, z1) : P2.silverSilk(x, 58, z1))
  );

  const mx = x1 - 14;
  const mz = z0 + 14;
  g.box(mx - 3, 65, mz - 3, mx + 3, 124, mz + 3, P2.darkIron);
  for (const s of [-1, 1]) {
    strand(g, [[mx, 108, mz], [mx + s * 12, 122, mz], [mx + s * 8, 135, mz]], P2.darkIron, 1.6);
    strand(g, [[mx + s * 11, 120, mz], [mx + s * 11, 108, mz]], P2.purpleCopper, 0);
    g.ellipsoid(mx + s * 11, 104, mz, 3.5, 5, 3.5, 0xb870ff, 'emissive_lamp');
  }
  g.ellipsoid(mx, 129, mz, 4, 7, 4, 0x7ef0a8, 'emissive_lamp');

  g.box(x0 + 14, 6, z0 + 10, x1 - 12, 48, z0 + 22, P2.mistTimber);
  for (const sy of [15, 26, 37]) {
    g.box(x0 + 16, sy, z0 + 12, x1 - 14, sy + 1, z0 + 23, P2.warmPlank);
    for (let jx = x0 + 20; jx <= x1 - 18; jx += 8) {
      g.ellipsoid(
        jx,
        sy + 4,
        z0 + 18,
        2.4,
        3.5,
        2.4,
        jx % 16 === 0 ? 0xa966f0 : 0x6fd996,
        'emissive_glass'
      );
    }
  }
  g.box(midX + 10, 6, z0 + 36, x1 - 12, 21, z1 - 18, P2.mistTimber);
  g.box(midX + 8, 21, z0 + 34, x1 - 10, 23, z1 - 16, P2.warmPlank);
  for (let kz = z0 + 44; kz <= z1 - 26; kz += 16) {
    lathe(g, midX + 20, kz, [[24, 4], [28, 5], [32, 3.5]], P2.amethystGlaze);
    g.ellipsoid(midX + 34, 25, kz, 4, 2, 4, P2.silverSilk);
  }

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 18, x1: midX + 2, y0: 6, y1: 45, z0: z0 + 38, z1: z1 - 12 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '魔族幽谷紫纹雨棚紫晶簇灯笼与矿晶酸菌山货杂货摊亭',
    deck,
    clearPassage,
    canopyY: 64,
    focalBox: { x0: mx - 15, x1: mx + 15, y0: 65, y1: 135, z0: mz - 8, z1: mz + 8 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finishW03P2ElevatedCivic(id, g, ctx, civicStructureMeta, 0x50545e);
}

/* ============================================================================
 * 5. Harbor Salvaged-Shipwood Fisher Cot (`c6_homeland_harbor_shipwood_cot`) - HOUSE
 * ========================================================================== */
function buildHarborShipwoodCot(id, ctx) {
  const g = grid(232, 168, 174, BLD_VS);
  const a = 24, b = 186, c = 18, d = 138;
  const core = stampTwoStoryHouseCore(g, {
    a,
    b,
    c,
    d,
    floor1M: 3.0,
    plate: 96,
    stairOnRight: true,
    wallPaint: P2.tungShipwood,
    plinthPaint: P2.harborStone,
    pavingPaint: P2.harborPaving,
    framePaint: P2.tarredOak,
    plankPaint: P2.bleachedDeck,
    shutterPaint: P2.sailTeal,
    roofCover: P2.driftwoodTile,
    roofRise: 42,
    roofHip: false,
    roofSag: 2,
    roofOver: 7,
    hearthStone: P2.coralAshlar,
    chimneyTop: 150,
    bedSilk: P2.sailTeal,
    glassHex: 0xffd175,
    room0: '桐油船木渔网灶堂',
    room1: '反扣船肋水手吊床阁',
  });

  const midZ = Math.floor((c + d) / 2);
  g.box(a - 10, 138, midZ - 2, b + 10, 143, midZ + 2, P2.tarredOak);
  for (const [px, dir] of [[a - 10, -1], [b + 10, 1]]) {
    strand(
      g,
      [
        [px, 140, midZ],
        [px + dir * 7, 148, midZ],
        [px + dir * 11, 159, midZ],
      ],
      P2.tarredOak,
      2.2
    );
    g.ellipsoid(px + dir * 11, 160, midZ, 2.5, 2.5, 2.5, P2.harborBrass);
  }
  for (let rx = a + 8; rx <= b - 8; rx += 18) {
    strand(
      g,
      [
        [rx, 95, c - 7],
        [rx, 118, c + 20],
        [rx, 141, midZ],
        [rx, 118, d - 20],
        [rx, 95, d + 7],
      ],
      P2.tarredOak,
      1.3
    );
  }
  for (const gx of [a, b]) {
    g.ellipsoid(gx, 114, midZ, 2, 6, 6, P2.harborBrass);
    g.ellipsoid(gx, 114, midZ, 2.2, 3.8, 3.8, 0xffe08a, 'emissive_glass');
  }

  // East & Front Stilt-Supported Fisher Boardwalk + Grounded Drying Rack Posts!
  g.box(b + 1, 0, c + 14, b + 28, GRADE - 1, d + 16, P2.harborPaving);
  for (const pz of [c + 18, c + 58, c + 98, d + 12]) {
    g.box(b + 24, GRADE, pz, b + 27, 52, pz + 3, P2.tarredOak);
  }
  g.box(b + 1, 48, c + 14, b + 27, 50, d + 16, P2.bleachedDeck);
  g.box(b + 25, 62, c + 14, b + 27, 64, d + 16, P2.tarredOak);
  for (let z = c + 16; z <= d + 14; z += 8) {
    g.box(b + 25, 51, z, b + 26, 62, z + 1, P2.hempRope);
  }
  // Sturdy posts anchoring the under-deck kelp/buoy drying beam (`y = 4..48`)!
  for (const pz of [c + 22, d + 4]) {
    g.box(b + 12, GRADE, pz, b + 14, 48, pz + 2, P2.tarredOak);
  }
  g.box(b + 12, 44, c + 22, b + 14, 46, d + 6, P2.tarredOak);
  for (let kz = c + 28; kz <= d - 2; kz += 12) {
    if (kz % 24 === 0) {
      strand(g, [[b + 13, 44, kz], [b + 13, 36, kz]], P2.hempRope, 0);
      g.ellipsoid(b + 13, 33, kz, 3.2, 3.2, 3.2, 0x5ed6c8, 'emissive_glass');
    } else {
      drape(g, 4, 18, (u, v) => [b + 11 + u, 44 - v, kz + Math.round(Math.sin(v * 0.35))], P2.kelpGreen);
    }
  }
  for (let aDeg = 0; aDeg < 16; aDeg += 1) {
    const rad = (aDeg / 16) * Math.PI * 2;
    const lx = Math.round(a + 44 + 6 * Math.cos(rad));
    const ly = Math.round(28 + 6 * Math.sin(rad));
    g.ellipsoid(lx, ly, d + 2, 1.8, 1.8, 1.4, aDeg % 4 < 2 ? P2.tribalRed : P2.sailCream);
  }
  for (const cx of [b + 8, b + 19]) {
    lathe(g, cx, c + 36, [[GRADE, 4], [GRADE + 7, 5.5], [GRADE + 12, 3]], P2.hempRope);
  }

  core.recheckPassages();
  pruneToMainComponent(g, core.mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta: core.interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 6. Harbor Old-Quay Hawser Waystation (`c6_homeland_harbor_hawser_waystation`) - HOUSE
 * ========================================================================== */
function buildHarborHawserWaystation(id, ctx) {
  const g = grid(206, 182, 184, BLD_VS);
  const a = 24, b = 184, c = 16, d = 144;
  const core = stampTwoStoryHouseCore(g, {
    a,
    b,
    c,
    d,
    floor1M: 3.1875,
    plate: 100,
    stairOnRight: false,
    wallPaint: P2.coralAshlar,
    plinthPaint: P2.harborStone,
    pavingPaint: P2.harborPaving,
    framePaint: P2.tarredOak,
    plankPaint: P2.bleachedDeck,
    shutterPaint: P2.sailTeal,
    roofCover: P2.driftwoodTile,
    roofRise: 40,
    roofHip: true,
    roofKick: 4,
    roofOver: 7,
    hearthStone: P2.harborStone,
    chimneyTop: 164,
    bedSilk: P2.sailTeal,
    glassHex: 0xffca6b,
    room0: '旧港船缆沥青补给堂与鱼汤灶',
    room1: '远航游商海图通铺阁',
  });

  const mid = core.mid;
  g.box(mid - 15, 100, d - 12, mid + 15, 128, d + 4, P2.tarredOak);
  g.box(mid - 12, 102, d - 10, mid + 12, 124, d + 3, P2.tungShipwood);
  for (let i = 0; i <= 17; i += 1) {
    const hw = Math.max(2, 17 - i);
    g.box(mid - hw, 126 + i, d - 14, mid + hw, 128 + i, d + 6, P2.driftwoodTile);
  }
  g.box(mid - 2, 128, d - 6, mid + 2, 132, d + 21, P2.tarredOak);
  strand(g, [[mid, 116, d + 4], [mid, 129, d + 16]], P2.tarredOak, 1.4);
  strand(g, [[mid, 128, d + 19], [mid, 92, d + 19]], P2.hempRope, 0);
  g.ellipsoid(mid, 90, d + 19, 4, 4, 4, P2.hempRope);

  const midZ = Math.floor((c + d) / 2);
  g.box(mid - 1, 138, midZ - 1, mid + 1, 173, midZ + 1, P2.verdigrisBronze);
  g.box(mid, 166, midZ, mid + 12, 171, midZ + 1, P2.harborBrass);

  g.box(8, 0, d + 1, b + 10, GRADE - 1, d + 24, P2.harborPaving);
  g.box(8, 0, c + 16, a - 1, GRADE - 1, d + 24, P2.harborPaving);
  for (const bx of [16, a + 12, b - 12, b + 4]) {
    lathe(g, bx, d + 20, [[GRADE, 4.5], [GRADE + 10, 4], [GRADE + 13, 5.5]], P2.tarredOak);
    for (let h = GRADE + 2; h <= GRADE + 9; h += 2) {
      g.ellipsoid(bx, h, d + 20, 5.5, 1, 5.5, P2.hempRope);
    }
  }
  strand(g, [[16, GRADE + 8, d + 20], [28, GRADE + 3, d + 20], [a + 12, GRADE + 8, d + 20]], P2.hempRope, 1.3);
  strand(g, [[mid - 22, 26, d + 4], [mid - 22, 38, d + 4]], P2.verdigrisBronze, 1.2);
  strand(g, [[mid - 27, 29, d + 4], [mid - 22, 25, d + 4], [mid - 17, 29, d + 4]], P2.verdigrisBronze, 1.2);
  for (let k = 0; k < 3; k += 1) {
    const bz = c + 30 + k * 24;
    lathe(g, 15, bz, [[GRADE, 5], [GRADE + 8, 6], [GRADE + 15, 5]], P2.tungShipwood);
    g.ellipsoid(15, GRADE + 15, bz, 4.2, 0.8, 4.2, k === 1 ? P2.obsidianMetal : P2.sailTeal);
  }

  core.recheckPassages();
  pruneToMainComponent(g, mid, 2, midZ);
  return shiftGroundedHandle(finish(id, g, ctx, { interiorMeta: core.interiorMeta, groundOffsetY: 0 }));
}

/* ============================================================================
 * 7. Harbor Canvas Seafood Stall (`c6_homeland_harbor_canvas_seafood_stall`) - PAVILION
 * ========================================================================== */
function buildHarborCanvasSeafoodStall(id, ctx) {
  const g = grid(176, 146, 124, BLD_VS);
  const x0 = 10, x1 = 165, z0 = 10, z1 = 112;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, P2.harborPaving);
  for (let x = x0 + 4; x <= x1 - 4; x += 10) {
    g.box(x, 5, z0 + 4, x + 6, 5, z1 - 4, P2.bleachedDeck);
  }

  for (const [px, pz] of [
    [x0 + 8, z0 + 8],
    [x1 - 8, z0 + 8],
    [x0 + 8, z1 - 10],
    [x1 - 8, z1 - 10],
  ]) {
    g.box(px - 2, 6, pz - 2, px + 2, 62, pz + 2, P2.tarredOak);
    for (let h = 10; h <= 20; h += 3) g.ellipsoid(px, h, pz, 3.2, 0.8, 3.2, P2.hempRope);
  }
  strand(g, [[midX - 6, 6, z0 + 20], [midX - 2, 140, z0 + 26]], P2.tarredOak, 3);
  g.ellipsoid(midX - 3, 114, z0 + 25, 7, 2, 7, P2.tungShipwood);
  strand(g, [[x0 + 14, 96, z0 + 18], [x1 - 10, 122, z0 + 34]], P2.bleachedDeck, 1.8);
  strand(g, [[midX - 2, 138, z0 + 26], [x0 + 8, 62, z0 + 8]], P2.hempRope, 0);
  strand(g, [[midX - 2, 138, z0 + 26], [x1 - 8, 62, z0 + 8]], P2.hempRope, 0);
  strand(g, [[midX - 2, 138, z0 + 26], [x1 - 8, 62, z1 - 10]], P2.hempRope, 0);
  drape(g, 18, 10, (u, v) => [midX - 1 + u, 137 - v, z0 + 26 + Math.round(Math.sin(u * 0.35))], P2.sailTeal);

  g.box(x0 + 6, 61, z0 + 6, x1 - 6, 63, z0 + 9, P2.tarredOak);
  g.box(x0 + 6, 61, z1 - 11, x1 - 6, 63, z1 - 8, P2.tarredOak);
  drape(
    g,
    x1 - x0 - 8,
    z1 - z0 - 10,
    (u, v) => {
      const arch = Math.round(18 * Math.sin((u / (x1 - x0 - 8)) * Math.PI) * Math.sin((v / (z1 - z0 - 10)) * Math.PI));
      const sag = Math.round(3 * Math.cos(u * 0.25));
      return [x0 + 4 + u, 63 + arch + sag, z0 + 5 + v];
    },
    (x) => (Math.floor(x / 8) % 2 === 0 ? P2.sailTeal(x, 70, midZ) : P2.sailCream(x, 70, midZ))
  );

  g.box(midX + 2, 6, z0 + 36, x1 - 12, 20, z0 + 56, P2.tungShipwood);
  g.box(midX, 20, z0 + 34, x1 - 10, 24, z0 + 58, P2.tarredOak);
  g.box(midX + 3, 22, z0 + 37, x1 - 13, 25, z0 + 55, 0xd9f2f7, 'emissive_glass');
  for (let fx = midX + 8; fx <= x1 - 18; fx += 9) {
    g.ellipsoid(fx, 26, z0 + 43, 2, 1.5, 5, P2.mackerelScale);
    g.ellipsoid(fx + 3, 26, z0 + 51, 1.8, 1.4, 3.2, P2.coralPrawn);
  }
  g.box(x0 + 14, 6, z0 + 12, x1 - 14, 20, z0 + 26, P2.tungShipwood);
  for (let bx = x0 + 24; bx <= x1 - 24; bx += 22) {
    g.ellipsoid(bx, 22, z0 + 19, 8, 1.5, 6, P2.hempRope);
    g.ellipsoid(bx, 24, z0 + 19, 6, 1.2, 4.5, P2.coralPrawn);
  }
  strand(g, [[x1 - 8, 52, z1 - 10], [x1 - 8, 38, z1 - 10]], P2.verdigrisBronze, 1.2);
  strand(g, [[x1 - 13, 42, z1 - 10], [x1 - 8, 37, z1 - 10], [x1 - 3, 42, z1 - 10]], P2.verdigrisBronze, 1.2);

  const deck = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2, y: 5 };
  const clearPassage = { x0: x0 + 16, x1: midX - 4, y0: 6, y1: 45, z0: z0 + 36, z1: z1 - 12 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '灰港桅杆斜桁青白船帆布海味集摊与碎冰鲜鱼木槽',
    deck,
    clearPassage,
    canopyY: 62,
    focalBox: { x0: midX - 16, x1: midX + 12, y0: 6, y1: 140, z0: z0 + 14, z1: z0 + 36 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finishW10P2ElevatedCivic(id, g, ctx, civicStructureMeta, 0x677373);
}

/* ============================================================================
 * PART B: 7 Homeland Spawn Boundary Steles (`small_props_culinary_relics`)
 * `vs = 0.0075m` (<= 0.008m), max dimension 0.96m - 1.15m (<= 1.20m), <= 3 DC
 * ========================================================================== */

// 8. Human Bluestone Wheat & Sundial Milestone Stele (`c6_homeland_human_bluestone_stele`, ~1.08m)
function buildHumanBluestoneStele(id, ctx) {
  const g = grid(84, 146, 70, PROP_VS);
  const cx = 40;
  const cz = 34;

  g.box(cx - 32, 0, cz - 26, cx + 32, 8, cz + 26, P2.bluestoneDark);
  g.box(cx - 26, 8, cz - 21, cx + 26, 16, cz + 21, P2.bluestone);
  g.box(cx - 20, 16, cz - 16, cx + 20, 23, cz + 16, P2.bluestoneDark);
  g.ellipsoid(cx - 24, 10, cz + 16, 6, 3, 5, P2.wormwoodMoss);
  lathe(g, cx + 21, cz + 14, [[9, 4], [14, 6], [19, 3.5], [22, 2]], P2.wheatGold);
  g.ellipsoid(cx + 21, 23, cz + 14, 2, 1.5, 2, P2.harborBrass, 'metal_trim');

  for (let y = 23; y <= 130; y += 1) {
    const tap = Math.floor((y - 23) / 42);
    g.box(cx - 15 + tap, y, cz - 9 + Math.floor(tap / 2), cx + 15 - tap, y, cz + 9 - Math.floor(tap / 2), P2.bluestone);
  }
  for (let dy = 0; dy <= 13; dy += 1) {
    const hw = Math.max(3, Math.round(Math.sqrt(Math.max(1, 169 - dy * dy))));
    g.box(cx - hw, 130 + dy, cz - 8, cx + hw, 130 + dy, cz + 8, P2.bluestoneDark);
  }

  relief(g, cx - 10, 34, cz + 9, 20, 56, P2.bluestoneDark);
  for (let row = 42; row <= 80; row += 8) {
    g.box(cx - 6, row, cz + 9, cx + 6, row + 2, cz + 9, P2.sailCream);
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 3, 88, cz + 10], [cx + s * 9, 102, cz + 10], [cx + s * 8, 118, cz + 10]], P2.wheatGold, 1.2);
    for (let k = 0; k < 4; k += 1) {
      g.ellipsoid(cx + s * (8 + (k % 2)), 98 + k * 5, cz + 10, 2, 2.8, 1.5, P2.wheatGold);
    }
  }
  g.ellipsoid(cx, 118, cz + 9, 6.5, 6.5, 2, P2.harborBrass, 'metal_trim');
  strand(g, [[cx, 118, cz + 11], [cx, 122, cz + 14]], P2.darkIron, 1, 'metal_trim');

  strand(
    g,
    [[cx + 13, 102, cz], [cx + 24, 110, cz], [cx + 32, 108, cz], [cx + 32, 98, cz]],
    P2.darkIron,
    1.5,
    'metal_trim'
  );
  strand(g, [[cx + 13, 92, cz], [cx + 23, 106, cz]], P2.darkIron, 1.2, 'metal_trim');
  lathe(g, cx + 32, cz, [[78, 3], [82, 6], [93, 6], [97, 2.5]], 0xffcf66, 'emissive_lamp');
  g.box(cx + 26, 93, cz - 6, cx + 38, 95, cz + 6, P2.darkIron, 'metal_trim');
  g.box(cx + 27, 77, cz - 5, cx + 37, 79, cz + 5, P2.darkIron, 'metal_trim');

  pruneToMainComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 9. Dwarf Copper-Anvil Territory Marker (`c6_homeland_dwarf_anvil_marker`, ~0.96m)
function buildDwarfAnvilMarker(id, ctx) {
  const g = grid(84, 132, 70, PROP_VS);
  const cx = 40;
  const cz = 35;

  g.box(cx - 30, 0, cz - 26, cx + 30, 10, cz + 26, P2.darkSchist);
  g.box(cx - 24, 10, cz - 20, cx + 24, 20, cz + 20, P2.dwarfGranite);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 23 - 2, 8, cz + sz * 19 - 2, cx + sx * 23 + 2, 22, cz + sz * 19 + 2, P2.forgedCopper, 'metal_trim');
    }
  }

  g.box(cx - 16, 20, cz - 14, cx + 16, 96, cz + 14, P2.dwarfGranite);
  for (const hy of [24, 56, 90]) {
    g.box(cx - 18, hy, cz - 16, cx + 18, hy + 4, cz + 16, P2.forgedCopper, 'metal_trim');
  }
  g.ellipsoid(cx, 58, cz + 15, 11, 14, 2.5, P2.forgedCopper, 'metal_trim');
  g.ellipsoid(cx, 58, cz + 16, 8.5, 11, 2, P2.darkIron, 'metal_trim');
  strand(g, [[cx - 5, 51, cz + 18], [cx + 5, 65, cz + 18]], P2.harborBrass, 1.2, 'metal_trim');
  strand(g, [[cx + 5, 51, cz + 18], [cx - 5, 65, cz + 18]], P2.harborBrass, 1.2, 'metal_trim');

  g.box(cx - 15, 96, cz - 11, cx + 15, 103, cz + 11, P2.darkIron, 'metal_trim');
  g.box(cx - 9, 103, cz - 8, cx + 9, 113, cz + 8, P2.obsidianMetal, 'metal_trim');
  g.box(cx - 18, 113, cz - 10, cx + 14, 125, cz + 10, P2.darkIron, 'metal_trim');
  g.box(cx - 18, 124, cz - 10, cx + 14, 127, cz + 10, P2.forgedCopper, 'metal_trim');
  for (let hx = 14; hx <= 29; hx += 1) {
    const r = Math.max(1.2, 7.5 - (hx - 14) * 0.4);
    g.ellipsoid(cx + hx, 120, cz, 1.2, r * 0.75, r, P2.darkIron, 'metal_trim');
  }

  g.box(cx - 31, 78, cz - 2, cx - 17, 82, cz + 2, P2.forgedCopper, 'metal_trim');
  strand(g, [[cx - 17, 68, cz], [cx - 28, 79, cz]], P2.forgedCopper, 1.3, 'metal_trim');
  lathe(g, cx - 29, cz, [[56, 3.5], [61, 6], [71, 6], [76, 3]], 0xffb84d, 'emissive_lamp');
  g.box(cx - 35, 72, cz - 6, cx - 23, 74, cz + 6, P2.forgedCopper, 'metal_trim');

  pruneToMainComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

// 10. Elf Moss-Carved Crescent Fluorite Waystone (`c6_homeland_elf_moss_waystone`, ~1.11m)
function buildElfMossWaystone(id, ctx) {
  const g = grid(84, 150, 72, PROP_VS);
  const cx = 42;
  const cz = 36;

  g.ellipsoid(cx, 6, cz, 32, 7, 26, P2.elfWhiteStone);
  g.ellipsoid(cx - 12, 11, cz + 10, 14, 5, 11, P2.wormwoodMoss);
  g.ellipsoid(cx + 15, 10, cz - 9, 13, 5, 10, P2.kelpGreen);
  for (let k = 0; k < 5; k += 1) {
    const ang = (k / 5) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.round(28 * Math.cos(ang)), 2, cz + Math.round(23 * Math.sin(ang))],
        [cx + Math.round(18 * Math.cos(ang + 0.3)), 16, cz + Math.round(15 * Math.sin(ang + 0.3))],
        [cx + Math.round(12 * Math.cos(ang + 0.5)), 34, cz + Math.round(10 * Math.sin(ang + 0.5))],
      ],
      P2.elfRootWood,
      2.4
    );
  }

  for (let y = 10; y <= 146; y += 1) {
    const t = (y - 10) / 136;
    const rx = Math.max(4, Math.round(21 * (1 - t * 0.62) + 3 * Math.sin(t * Math.PI)));
    const rz = Math.max(3, Math.round(13 * (1 - t * 0.55)));
    const sway = Math.round(3 * Math.sin(t * Math.PI));
    g.ellipsoid(cx + sway, y, cz, rx, 1, rz, y > 118 && y % 9 < 3 ? P2.wormwoodMoss : P2.elfWhiteStone);
  }

  for (let y = 68; y <= 110; y += 1) {
    const dy = (y - 89) / 21;
    const halfW = Math.round(10 * Math.sqrt(Math.max(0, 1 - dy * dy)));
    if (halfW > 1) {
      g.clearBox(cx - halfW + 3, y, cz - 16, cx + halfW + 1, y, cz + 16);
    }
  }
  g.box(cx - 5, 67, cz - 5, cx + 7, 71, cz + 5, P2.verdigrisBronze, 'metal_trim');
  strand(g, [[cx + 1, 71, cz], [cx - 1, 88, cz + 1]], 0x7ef5a6, 2.8, 'emissive_lamp');
  strand(g, [[cx + 3, 71, cz - 1], [cx + 6, 83, cz - 2]], 0x9effc2, 2.0, 'emissive_lamp');
  strand(g, [[cx + 1, 28, cz + 11], [cx + 2, 58, cz + 10]], P2.harborBrass, 1, 'metal_trim');
  strand(g, [[cx + 1, 42, cz + 11], [cx - 8, 50, cz + 10]], P2.harborBrass, 1, 'metal_trim');
  strand(g, [[cx + 2, 46, cz + 11], [cx + 10, 54, cz + 10]], P2.harborBrass, 1, 'metal_trim');

  pruneToMainComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 11. Orc Double-Horn Painted Wolf Totem Post (`c6_homeland_orc_horn_totem_post`, ~1.15m)
function buildOrcHornTotemPost(id, ctx) {
  const g = grid(94, 154, 72, PROP_VS);
  const cx = 47;
  const cz = 36;

  g.ellipsoid(cx, 6, cz, 30, 7, 26, P2.ravinePaving);
  for (const [ox, oz, r] of [[-18, 12, 8], [19, 10, 9], [-16, -13, 8], [17, -11, 7]]) {
    g.ellipsoid(cx + ox, 8, cz + oz, r, 6, r, P2.harborStone);
  }
  lathe(g, cx, cz, [[4, 15], [24, 13.5], [136, 11.5], [148, 9]], P2.steppePine);
  g.ellipsoid(cx, 149, cz, 8.5, 1.5, 8.5, P2.steppeEndgrain);
  for (const iy of [18, 52, 126]) {
    lathe(g, cx, cz, [[iy, 14.5], [iy + 3, 14.5]], P2.darkIron, 'metal_trim');
  }

  g.ellipsoid(cx, 92, cz + 10, 12, 15, 8, P2.tungShipwood);
  g.box(cx - 7, 76, cz + 12, cx + 7, 88, cz + 22, P2.steppePine);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 9, 104, cz + 9], [cx + s * 13, 116, cz + 8]], P2.steppePine, 2.4);
    g.ellipsoid(cx + s * 5, 95, cz + 16, 2.4, 2, 2, 0xffaa2b, 'emissive_lamp');
    g.box(cx + s * 4, 72, cz + 19, cx + s * 5, 77, cz + 21, P2.oxHornBone);
  }
  strand(g, [[cx - 11, 88, cz + 13], [cx - 6, 90, cz + 16]], P2.tribalRed, 1.2);
  strand(g, [[cx + 11, 88, cz + 13], [cx + 6, 90, cz + 16]], P2.tribalRed, 1.2);

  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 10, 118, cz + 2],
        [cx + s * 24, 120, cz + 4],
        [cx + s * 36, 131, cz + 3],
        [cx + s * 41, 146, cz],
      ],
      P2.oxHornBone,
      3.5
    );
    strand(g, [[cx + s * 36, 131, cz + 3], [cx + s * 42, 150, cz - 1]], P2.tribalRed, 2.2);
    drape(
      g,
      8,
      38,
      (u, v) => [cx + s * (20 + u), 118 - v, cz + 4 + Math.round(Math.sin(v * 0.25))],
      P2.tribalRed
    );
  }

  pruneToMainComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

// 12. Dragonkin Hexagonal Obsidian-Scale Torch Pillar (`c6_homeland_dragon_scale_pillar`, ~1.12m)
function buildDragonScalePillar(id, ctx) {
  const g = grid(78, 150, 76, PROP_VS);
  const cx = 39;
  const cz = 38;

  // Stepped Octagonal/Hexagonal Basalt Plinth with Clean Banded Courses (`y = 0..23`)
  g.box(cx - 27, 0, cz - 23, cx + 27, 8, cz + 23, P2.deepBasalt);
  g.box(cx - 23, 0, cz - 27, cx + 23, 8, cz + 27, P2.deepBasalt);
  g.box(cx - 21, 9, cz - 18, cx + 21, 16, cz + 18, P2.basaltAshlar);
  g.box(cx - 18, 9, cz - 21, cx + 18, 16, cz + 21, P2.basaltAshlar);
  g.box(cx - 16, 17, cz - 15, cx + 16, 23, cz + 15, P2.obsidianMetal, 'metal_trim');

  // Chamfered Hexagonal Basalt Column (`y = 24..118`) + Overlapping Obsidian-and-Gold Dragon Scales!
  g.box(cx - 13, 24, cz - 10, cx + 13, 118, cz + 10, P2.basaltAshlar);
  g.box(cx - 10, 24, cz - 13, cx + 10, 118, cz + 13, P2.deepBasalt);

  for (let tier = 0; tier < 6; tier += 1) {
    const sy = 30 + tier * 14;
    for (let side = 0; side < 6; side += 1) {
      const ang = (side / 6) * Math.PI * 2 + (tier % 2) * 0.52;
      const sx = cx + Math.round(13 * Math.cos(ang));
      const sz = cz + Math.round(13 * Math.sin(ang));
      g.ellipsoid(sx, sy, sz, 3.8, 4.8, 3.8, tier % 2 === 0 ? P2.moltenCopper : P2.obsidianMetal, 'metal_trim');
    }
    if (tier % 2 === 1) {
      g.box(cx - 14, sy + 6, cz - 6, cx + 14, sy + 7, cz + 6, 0xff7320, 'emissive_coal');
      g.box(cx - 6, sy + 6, cz - 14, cx + 6, sy + 7, cz + 14, 0xff7320, 'emissive_coal');
    }
  }

  // Six-Clawed Wrought-Iron Brazier Bowl & Glowing Volcanic Ember Mound (`y = 118..148`)
  lathe(g, cx, cz, [[118, 15], [124, 11], [132, 20], [138, 22]], P2.obsidianMetal, 'metal_trim');
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.round(14 * Math.cos(ang)), 120, cz + Math.round(14 * Math.sin(ang))],
        [cx + Math.round(23 * Math.cos(ang)), 134, cz + Math.round(23 * Math.sin(ang))],
        [cx + Math.round(21 * Math.cos(ang)), 142, cz + Math.round(21 * Math.sin(ang))],
      ],
      P2.moltenCopper,
      1.6,
      'metal_trim'
    );
  }
  g.ellipsoid(cx, 138, cz, 16, 5, 16, 0xff6418, 'emissive_coal');
  g.ellipsoid(cx, 143, cz, 9.5, 5.5, 9.5, 0xffbe3d, 'emissive_coal');

  pruneToMainComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

// 13. Demonfolk Twin-Horn Amethyst Boundary Stele (`c6_homeland_demon_twinhorn_stele`, ~1.14m)
function buildDemonTwinhornStele(id, ctx) {
  const g = grid(88, 152, 72, PROP_VS);
  const cx = 44;
  const cz = 36;

  g.box(cx - 32, 0, cz - 24, cx + 32, 9, cz + 24, P2.darkSchist);
  g.box(cx - 25, 9, cz - 19, cx + 25, 18, cz + 19, P2.ravineSchist);
  g.ellipsoid(cx - 24, 11, cz + 16, 8, 4, 6, P2.wormwoodMoss);
  g.ellipsoid(cx + 23, 11, cz - 15, 7, 4, 6, P2.wormwoodMoss);

  for (let y = 18; y <= 98; y += 1) {
    const w = 18 - Math.floor((y - 18) / 26);
    g.box(cx - w, y, cz - 9, cx + w, y, cz + 9, P2.darkSchist);
  }
  g.box(cx - 11, 34, cz + 9, cx + 11, 74, cz + 10, P2.purpleCopper, 'metal_trim');
  relief(g, cx - 12, 33, cz + 10, 24, 42, P2.darkIron);
  strand(g, [[cx, 42, cz + 11], [cx, 66, cz + 11]], 0xc782ff, 1, 'emissive_lamp');
  strand(g, [[cx - 7, 54, cz + 11], [cx + 7, 54, cz + 11]], 0xc782ff, 1, 'emissive_lamp');

  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 13, 88, cz],
        [cx + s * 27, 104, cz],
        [cx + s * 31, 124, cz],
        [cx + s * 21, 141, cz],
        [cx + s * 9, 148, cz],
      ],
      P2.purpleSlate,
      4.2
    );
    strand(g, [[cx + s * 26, 118, cz], [cx + s * 9, 118, cz]], P2.darkIron, 1.6, 'metal_trim');
  }
  lathe(g, cx, cz, [[97, 8], [104, 3.5], [109, 5]], P2.darkIron, 'metal_trim');
  for (let y = 107; y <= 134; y += 1) {
    const dy = Math.abs(y - 120.5) / 14;
    const r = Math.max(1.5, 10 * (1 - dy * 0.82));
    g.ellipsoid(cx, y, cz, r, 1, r * 0.85, y % 4 === 0 ? P2.amethystGlaze : 0xb96eff, 'emissive_lamp');
  }

  pruneToMainComponent(g, cx, 5, cz);
  return finish(id, g, ctx);
}

// 14. Harbor Bronze-Anchor & Reef Coastal Stele (`c6_homeland_harbor_bronze_anchor_stele`, ~1.07m)
function buildHarborBronzeAnchorStele(id, ctx) {
  const g = grid(86, 144, 78, PROP_VS);
  const cx = 42;
  const cz = 36;

  g.ellipsoid(cx, 7, cz, 32, 8, 27, P2.harborStone);
  g.box(cx - 24, 6, cz - 18, cx + 22, 18, cz + 16, P2.coralAshlar);
  g.ellipsoid(cx - 22, 14, cz + 14, 6, 5, 5, P2.coralPrawn);
  g.ellipsoid(cx + 22, 12, cz - 12, 6, 4, 6, P2.kelpGreen);

  for (let y = 18; y <= 118; y += 1) {
    const w = 16 - Math.floor((y - 18) / 38);
    g.box(cx - w, y, cz - 10, cx + w, y, cz + 6, P2.coralAshlar);
  }
  for (let ty = 28; ty <= 76; ty += 8) {
    g.box(cx - 13, ty, cz + 6, cx - 7, ty + 1, cz + 7, P2.sailTeal);
  }
  g.ellipsoid(cx + 3, 94, cz + 7, 7, 7, 2, P2.harborBrass, 'metal_trim');
  g.box(cx - 15, 117, cz - 11, cx + 15, 121, cz + 7, P2.harborStone);
  lathe(g, cx, cz - 2, [[121, 5], [126, 7], [135, 7], [139, 3]], 0xffd269, 'emissive_lamp');
  g.box(cx - 8, 135, cz - 10, cx + 8, 137, cz + 6, P2.verdigrisBronze, 'metal_trim');
  lathe(g, cx, cz - 2, [[137, 5], [142, 1]], P2.harborBrass, 'metal_trim');

  strand(g, [[cx + 2, 22, cz + 19], [cx + 2, 84, cz + 9]], P2.verdigrisBronze, 2.8, 'metal_trim');
  strand(g, [[cx - 14, 74, cz + 11], [cx + 18, 74, cz + 11]], P2.tungShipwood, 2.4);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + 2, 22, cz + 19],
        [cx + 2 + s * 14, 27, cz + 20],
        [cx + 2 + s * 21, 41, cz + 18],
      ],
      P2.verdigrisBronze,
      2.6,
      'metal_trim'
    );
    g.ellipsoid(cx + 2 + s * 21, 42, cz + 18, 3.5, 4, 2, P2.verdigrisBronze, 'metal_trim');
  }
  const ropePts = [];
  for (let k = 0; k <= 18; k += 1) {
    const t = k / 18;
    const ang = t * Math.PI * 3.5;
    ropePts.push([
      Math.round(cx + 2 + 5 * Math.cos(ang)),
      Math.round(82 - t * 62),
      Math.round(cz + 10 + t * 9 + 4 * Math.sin(ang)),
    ]);
  }
  strand(g, ropePts, P2.hempRope, 1.5);

  pruneToMainComponent(g, cx, 6, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * V3.2 Wave W03 (Carbon-09 / L029) Part 2 Slope Plinth & Procedural Shell Helpers
 * ========================================================================== */

const PLINTH_DY_P2 = 10;
const MIN_Y_P2 = -0.875;

function makeW03P2CoursePaint(baseHex, gx = 16, gy = 12, gz = 16) {
  const bucket = shadeColorHex(baseHex, 1.0) & 0xf8f8f8;
  const stops = [
    bucket | 0x010101,
    bucket | 0x040404,
    bucket | 0x070707,
  ];
  return (x, y, z) => {
    const idx = ((Math.floor(x / gx) + Math.floor(y / gy) + Math.floor(z / gz)) % 3 + 3) % 3;
    return stops[idx];
  };
}

function measureW03P2Occupied(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, minY = Y, minZ = Z;
  let maxX = -1, maxY = -1, maxZ = -1;
  for (let y = 0, i = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      for (let x = 0; x < X; x += 1, i += 1) {
        if (cells[i]) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    origin: [minX, minZ],
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function makeW03P2SlopeFoundationMeta(span, minY = MIN_Y_P2) {
  const halfW = +((span[0] * BLD_VS) * 0.5).toFixed(5);
  const halfD = +((span[2] * BLD_VS) * 0.5).toFixed(5);
  const reqY = +(0.16 - 0.06 * Math.max(span[0], span[2]) * BLD_VS).toFixed(5);
  const anchorY = Math.min(minY, reqY);
  return Object.freeze({
    skirtDepthMeters: Math.abs(anchorY),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: anchorY, z: -halfD }),
      Object.freeze({ x: halfW, y: anchorY, z: -halfD }),
      Object.freeze({ x: -halfW, y: anchorY, z: halfD }),
      Object.freeze({ x: halfW, y: anchorY, z: halfD }),
    ]),
  });
}

function elevateW03P2Grid(src, dy, plinthBaseHex) {
  const dst = new VoxelCraftGrid(src.dimX, src.dimY + dy, src.dimZ, {
    voxelSizeMeters: src.voxelSizeMeters,
    materialKeys: src.materialKeys,
  });
  const S = src._strideY;
  dst.cells.set(src.cells, dy * S);
  const plinthPaint = makeW03P2CoursePaint(plinthBaseHex, 16, 12, 16);
  for (let z = 0; z < src.dimZ; z += 1) {
    const row = z * src.dimX;
    for (let x = 0; x < src.dimX; x += 1) {
      if (src.cells[row + x]) {
        for (let y = 0; y < dy; y += 1) {
          dst.cells[y * S + row + x] = (1 << 24) | plinthPaint(x, y, z);
        }
      }
    }
  }
  if (src.drapes?.length) {
    dst.drapes = src.drapes.map((sheet) => sheet.map((idx) => idx + dy * S));
  }
  if (src.roofSeams?.length) {
    dst.roofSeams = src.roofSeams.map(([x, z, y0, y1]) => [x, z, y0 + dy, y1 + dy]);
  }
  return dst;
}

function finishW03P2ElevatedCivic(id, srcGrid, ctx, rawCivicMeta, plinthBaseHex) {
  const g = elevateW03P2Grid(srcGrid, PLINTH_DY_P2, plinthBaseHex);
  const occ = measureW03P2Occupied(g);
  const civicStructureMeta = {
    ...rawCivicMeta,
    ...(rawCivicMeta.deck ? { deck: { ...rawCivicMeta.deck, y: rawCivicMeta.deck.y + PLINTH_DY_P2 } } : {}),
    ...(rawCivicMeta.platforms
      ? { platforms: rawCivicMeta.platforms.map((p) => ({ ...p, y: p.y + PLINTH_DY_P2 })) }
      : {}),
    clearPassage: {
      ...rawCivicMeta.clearPassage,
      y0: rawCivicMeta.clearPassage.y0 + PLINTH_DY_P2,
      y1: rawCivicMeta.clearPassage.y1 + PLINTH_DY_P2,
    },
    ...(Number.isInteger(rawCivicMeta.canopyY) ? { canopyY: rawCivicMeta.canopyY + PLINTH_DY_P2 } : {}),
    ...(rawCivicMeta.focalBox
      ? {
          focalBox: {
            ...rawCivicMeta.focalBox,
            y0: rawCivicMeta.focalBox.y0 + PLINTH_DY_P2,
            y1: rawCivicMeta.focalBox.y1 + PLINTH_DY_P2,
          },
        }
      : {}),
  };
  const foundationMeta = makeW03P2SlopeFoundationMeta(occ.span, MIN_Y_P2);
  const h = shiftGroundedHandle(
    finish(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 }),
    MIN_Y_P2
  );
  h._w03Occ = occ;
  return h;
}

function finishW03P2ElevatedHouse(id, srcGrid, ctx, rawInteriorMeta, plinthBaseHex, roomKinds) {
  const g = elevateW03P2Grid(srcGrid, PLINTH_DY_P2, plinthBaseHex);
  const occ = measureW03P2Occupied(g);
  const [xMin, zMin] = occ.origin;
  const { span } = occ;
  const plan = {
    ...rawInteriorMeta.plan,
    grade: rawInteriorMeta.plan.grade + PLINTH_DY_P2,
    plate: rawInteriorMeta.plan.plate + PLINTH_DY_P2,
  };
  const { a, b, c, d, mid, grade, plate } = plan;
  const floor1M = rawInteriorMeta.floors[1];
  const floor = grade + Math.round(floor1M / BLD_VS) - 1;
  const lx = (gx) => +(((gx - xMin - span[0] * 0.5) * BLD_VS)).toFixed(4);
  const lz = (gz) => +(((gz - zMin - span[2] * 0.5) * BLD_VS)).toFixed(4);

  const roomX = +(((lx(a + 5) + lx(b - 4)) * 0.5)).toFixed(4);
  const roomZ = +(((lz(c + 5) + lz(d - 4)) * 0.5)).toFixed(4);
  const roomHx = +((Math.max(1.8, (b - a - 10) * BLD_VS * 0.5))).toFixed(4);
  const roomHz = +((Math.max(1.6, (d - c - 10) * BLD_VS * 0.5))).toFixed(4);
  const ceil1 = +((Math.max(2.65, (floor - grade - 3) * BLD_VS))).toFixed(4);
  const ceil2 = +((Math.max(2.65, (plate - floor - 1) * BLD_VS))).toFixed(4);

  const st = rawInteriorMeta.stairwell;
  const stairEndZ = st.z - st.treads * st.run;
  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 2),
    hx: +((13.5 * BLD_VS)).toFixed(4),
    hz: +((3 * BLD_VS)).toFixed(4),
  });
  const stairRect = Object.freeze({
    x: +(((lx(st.x) + lx(st.x + st.width)) * 0.5)).toFixed(4),
    z: +(((lz(stairEndZ) + lz(st.z)) * 0.5)).toFixed(4),
    hx: +((st.width * BLD_VS * 0.5)).toFixed(4),
    hz: +(((st.treads * st.run * BLD_VS) * 0.5)).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(a + 26), z: lz(d - 1), hx: 0.4, hz: 0.16 }),
    Object.freeze({ x: lx(b - 26), z: lz(d - 1), hx: 0.4, hz: 0.16 }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft_2f',
        kind: roomKinds[1],
        floorId: 1,
        floorY: floor1M,
        ceiling: ceil2,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const foundationMeta = makeW03P2SlopeFoundationMeta(span, MIN_Y_P2);
  const interiorMeta = {
    ...rawInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    plan,
  };
  const h = shiftGroundedHandle(
    finish(id, g, ctx, {
      interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
    }),
    MIN_Y_P2
  );
  h._w03Occ = occ;
  return h;
}

/* ============================================================================
 * V3.2 Wave W10 (Carbon-09 / L029) Part 2 Coastal Reworks:
 * - Harbor Canvas Seafood Stall deepened to dy = 12 -> minY = -1.00m <= -0.95m + slopeAnchors
 * - Harbor Shipwood Cot & Hawser Waystation deepened to GRADE_W10_P2 = 17 -> minY = -1.0625m <= -1.0m,
 *   procedural 2-floor shellSpec, 4-facade (+Z, -Z, -X, +X) 3D stone-timber column pedestals,
 *   window lintels/hoods, projecting eave brackets & exterior chimney relief,
 *   with shell-bucket-aligned course painters keeping LOD0 <= 215k, LOD1 <= 92k, shell <= [35k, 4k].
 * ========================================================================== */

const PLINTH_DY_W10_P2_STALL = 12; // GRADE 4 -> 16 => minY = -1.00m <= -0.95m
const MIN_Y_W10_P2_STALL = -1.0;
const GRADE_W10_P2 = 17; // 17 * 0.0625m = 1.0625m => minY = -1.0625m <= -1.0m
const MIN_Y_W10_P2_HOUSE = -1.0625;

function setBoxFastP2(g, x0, y0, z0, x1, y1, z1, paintOrHex, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof paintOrHex === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? paintOrHex(x, y, z) : paintOrHex, mat);
      }
    }
  }
}

function lockW10CleanRoofP2(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        setBoxFastP2(g, x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      setBoxFastP2(g, x, low, z, x, h, z, cover);
    }
  }
}

function finishW10P2ElevatedCivic(id, srcGrid, ctx, rawCivicMeta, plinthBaseHex) {
  const g = elevateW03P2Grid(srcGrid, PLINTH_DY_W10_P2_STALL, plinthBaseHex);
  const occ = measureW03P2Occupied(g);
  const civicStructureMeta = {
    ...rawCivicMeta,
    ...(rawCivicMeta.deck ? { deck: { ...rawCivicMeta.deck, y: rawCivicMeta.deck.y + PLINTH_DY_W10_P2_STALL } } : {}),
    clearPassage: {
      ...rawCivicMeta.clearPassage,
      y0: rawCivicMeta.clearPassage.y0 + PLINTH_DY_W10_P2_STALL,
      y1: rawCivicMeta.clearPassage.y1 + PLINTH_DY_W10_P2_STALL,
    },
    ...(Number.isInteger(rawCivicMeta.canopyY) ? { canopyY: rawCivicMeta.canopyY + PLINTH_DY_W10_P2_STALL } : {}),
    ...(rawCivicMeta.focalBox
      ? {
          focalBox: {
            ...rawCivicMeta.focalBox,
            y0: rawCivicMeta.focalBox.y0 + PLINTH_DY_W10_P2_STALL,
            y1: rawCivicMeta.focalBox.y1 + PLINTH_DY_W10_P2_STALL,
          },
        }
      : {}),
  };
  const foundationMeta = makeW03P2SlopeFoundationMeta(occ.span, MIN_Y_W10_P2_STALL);
  const h = shiftGroundedHandle(
    finish(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 }),
    MIN_Y_W10_P2_STALL
  );
  h._w03Occ = occ;
  return h;
}

function stampW10P2WindowZ(g, x, y, zWall, framePaint, plinthPaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const Z = (d) => zWall + side * d;
  g.clearBox(x - 6, y, Math.min(Z(-4), Z(1)), x + 6, y + 14, Math.max(Z(-4), Z(1)));
  g.box(x - 6, y, Z(-3), x + 6, y + 14, Z(-3), glassHex, 'emissive_glass');
  g.box(x, y, Z(-2), x, y + 14, Z(-2), framePaint);
  g.box(x - 6, y + 7, Z(-2), x + 6, y + 7, Z(-2), framePaint);
  g.box(x - 9, y - 2, Math.min(Z(-1), Z(2)), x + 9, y - 1, Math.max(Z(-1), Z(2)), plinthPaint);
  for (const bx of [x - 7, x + 7]) {
    g.box(bx, y - 4, Math.min(zWall, Z(1)), bx + 1, y - 3, Math.max(zWall, Z(1)), framePaint);
  }
  g.box(x - 9, y + 15, Math.min(zWall, Z(2)), x + 9, y + 16, Math.max(zWall, Z(2)), framePaint);
  g.box(x - 7, y + 17, Math.min(zWall, Z(1)), x + 7, y + 17, Math.max(zWall, Z(1)), plinthPaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 7, y, Math.min(zWall, Z(1)), x + s * 10, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

function stampW10P2WindowX(g, xWall, y, z, framePaint, plinthPaint, shutterPaint, side = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + side * d;
  g.clearBox(Math.min(X(-4), X(1)), y, z - 6, Math.max(X(-4), X(1)), y + 14, z + 6);
  g.box(X(-3), y, z - 6, X(-3), y + 14, z + 6, glassHex, 'emissive_glass');
  g.box(X(-2), y, z, X(-2), y + 14, z, framePaint);
  g.box(X(-2), y + 7, z - 6, X(-2), y + 7, z + 6, framePaint);
  g.box(Math.min(X(-1), X(2)), y - 2, z - 9, Math.max(X(-1), X(2)), y - 1, z + 9, plinthPaint);
  for (const bz of [z - 7, z + 7]) {
    g.box(Math.min(xWall, X(1)), y - 4, bz, Math.max(xWall, X(1)), y - 3, bz + 1, framePaint);
  }
  g.box(Math.min(xWall, X(2)), y + 15, z - 9, Math.max(xWall, X(2)), y + 16, z + 9, framePaint);
  g.box(Math.min(xWall, X(1)), y + 17, z - 7, Math.max(xWall, X(1)), y + 17, z + 7, plinthPaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 7, Math.max(xWall, X(1)), y + 14, z + s * 10, shutterPaint);
  }
}

function buildW10ProceduralTwoStoryCoreP2(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 109,
    stairOnRight = false,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    plankPaint,
    shutterPaint,
    roofCover,
    roofRise = 38,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 5,
    hearthStone = plinthPaint,
    chimneyTop = 160,
    glassHex = 0xffcf78,
    room0,
    room1,
    roomKinds = ['harbor_hall_1f', 'harbor_loft_2f'],
    skip1FWestSide = false,
    skip1FEastSide = false,
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  const floor = GRADE_W10_P2 + Math.round(floor1M / BLD_VS) - 1;
  const treads = Math.round((floor - GRADE_W10_P2 + 1) / 3);
  const sw = 18;
  const stairs = {
    x: stairOnRight ? b - 9 - sw : a + 9,
    z: d - 15,
    width: sw,
    treads,
    run: 5,
    rise: 3,
  };
  const { x: sx, z: sz } = stairs;
  const stairZ0 = sz - treads * 5 - 3;

  // 1. Deep stepped slope-ready seawall plinth (y = 0 .. GRADE_W10_P2 - 1 => -1.0625m) & 2F plank slab
  g.box(a - 3, 0, c - 3, b + 3, 5, d + 3, plinthPaint);
  g.box(a - 2, 6, c - 2, b + 2, GRADE_W10_P2 - 1, d + 2, plinthPaint);
  g.box(a + 4, GRADE_W10_P2 - 1, c + 4, b - 4, GRADE_W10_P2 - 1, d - 4, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, plankPaint);
  for (let z = c + 12; z < d - 10; z += 18) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Straight stairwell with >= 2.0m clear headroom
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + sw + 1, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE_W10_P2 - 1 + (i + 1) * 3;
    const tz = sz - i * 5;
    g.box(sx, Math.max(GRADE_W10_P2 - 1, ty - 4), tz - 4, sx + sw - 1, ty, tz, plankPaint);
  }
  const guardX = stairOnRight ? sx - 1 : sx + sw;
  g.box(guardX, floor + 1, stairZ0, guardX, floor + 13, sz + 1, framePaint);

  // 3. Five-cell perimeter walls & 4-facade 3D stone-timber column pedestals + pilasters
  g.box(a, GRADE_W10_P2, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE_W10_P2, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE_W10_P2, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE_W10_P2, c, b, plate, d, wallPaint);

  for (const [by, bm] of [
    [GRADE_W10_P2, plinthPaint],
    [floor - 2, framePaint],
    [plate - 3, framePaint],
  ]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bm);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bm);
    g.box(a - 1, by, c - 1, a + 3, by + 2, d + 1, bm);
    g.box(b - 3, by, c - 1, b + 1, by + 2, d + 1, bm);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, GRADE_W10_P2 + 7, cz + 3, plinthPaint);
      g.box(cx - 2, GRADE_W10_P2 + 8, cz - 2, cx + 2, plate - 1, cz + 2, framePaint);
      g.box(cx - 3, floor - 3, cz - 3, cx + 3, floor, cz + 3, plinthPaint);
    }
  }
  for (const px of [a + 44, b - 46]) {
    g.box(px - 1, 0, c - 3, px + 3, GRADE_W10_P2 + 6, c - 1, plinthPaint);
    g.box(px, GRADE_W10_P2 + 7, c - 2, px + 2, plate - 3, c - 1, framePaint);
    g.box(px - 1, plate - 6, c - 3, px + 3, plate - 4, c - 1, framePaint);

    g.box(px - 1, 0, d + 1, px + 3, GRADE_W10_P2 + 6, d + 3, plinthPaint);
    g.box(px, GRADE_W10_P2 + 7, d + 1, px + 2, plate - 3, d + 2, framePaint);
    g.box(px - 1, plate - 6, d + 1, px + 3, plate - 4, d + 3, framePaint);
  }
  for (const pz of [midZ - 2]) {
    if (!skip1FWestSide) g.box(a - 3, 0, pz - 1, a - 1, GRADE_W10_P2 + 6, pz + 3, plinthPaint);
    g.box(a - 2, floor - 2, pz, a - 1, plate - 3, pz + 2, framePaint);
    g.box(a - 3, plate - 6, pz - 1, a - 1, plate - 4, pz + 3, framePaint);

    if (!skip1FEastSide) g.box(b + 1, 0, pz - 1, b + 3, GRADE_W10_P2 + 6, pz + 3, plinthPaint);
    g.box(b + 1, floor - 2, pz, b + 2, plate - 3, pz + 2, framePaint);
    g.box(b + 1, plate - 6, pz - 1, b + 3, plate - 4, pz + 3, framePaint);
  }

  // 4. Four-Facade 3D Window Surrounds & Overhanging Lintels (+Z, -Z, -X, +X)
  const win1F = [];
  const win2F = [];
  for (const wx of [a + 24, b - 24]) {
    stampW10P2WindowZ(g, wx, floor + 13, d, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    stampW10P2WindowZ(g, wx, floor + 13, c, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win2F.push([wx - 6, wx + 6, d - 3, d], [wx - 6, wx + 6, c, c + 3]);

    stampW10P2WindowZ(g, wx, GRADE_W10_P2 + 14, d, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    stampW10P2WindowZ(g, wx, GRADE_W10_P2 + 14, c, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win1F.push([wx - 6, wx + 6, d - 3, d], [wx - 6, wx + 6, c, c + 3]);
  }
  for (const wz of [c + 24, d - 24]) {
    stampW10P2WindowX(g, a, floor + 14, wz, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    stampW10P2WindowX(g, b, floor + 14, wz, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    win2F.push([a, a + 3, wz - 6, wz + 6], [b - 3, b, wz - 6, wz + 6]);
  }
  if (!skip1FWestSide) {
    stampW10P2WindowX(g, a, GRADE_W10_P2 + 15, c + 24, framePaint, plinthPaint, shutterPaint, -1, glassHex);
    win1F.push([a, a + 3, c + 18, c + 30]);
  }
  if (!skip1FEastSide) {
    stampW10P2WindowX(g, b, GRADE_W10_P2 + 15, d - 24, framePaint, plinthPaint, shutterPaint, 1, glassHex);
    win1F.push([b - 3, b, d - 30, d - 18]);
  }

  // 5. Exterior-Expressed Rear (-Z) 3D Stepped Masonry Chimney Breast & Flue Relief
  const hx = stairOnRight ? mid - 12 : mid + 12;
  g.box(hx - 9, 0, c - 4, hx + 9, floor, c + 9, hearthStone);
  g.clearBox(hx - 5, GRADE_W10_P2 + 2, c + 3, hx + 5, GRADE_W10_P2 + 15, c + 10);
  g.box(hx - 4, GRADE_W10_P2 + 2, c + 4, hx + 4, GRADE_W10_P2 + 3, c + 8, 0xff6e1c, 'emissive_coal');
  g.box(hx - 6, floor + 1, c - 3, hx + 6, chimneyTop, c + 7, hearthStone);
  g.box(hx - 3, GRADE_W10_P2 + 10, c - 4, hx + 3, floor - 4, c - 4, plinthPaint);
  for (const cy of [GRADE_W10_P2 + 6, floor, plate, chimneyTop - 14]) {
    g.box(hx - 7, cy, c - 4, hx + 7, cy + 2, c + 8, plinthPaint);
  }
  g.box(hx - 8, chimneyTop - 2, c - 5, hx + 8, chimneyTop, c + 8, plinthPaint);
  for (const px of [hx - 3, hx + 2]) {
    g.box(px, chimneyTop + 1, c, px + 2, chimneyTop + 4, c + 3, framePaint);
  }

  // 6. Front doorway threshold, 3D portal surround & porch canopy
  g.box(mid - 18, 0, d - 6, mid + 18, GRADE_W10_P2 - 1, d + 12, pavingPaint);
  g.clearBox(mid - 13, GRADE_W10_P2, d - 6, mid + 13, GRADE_W10_P2 + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, 0, d + 1, px + 2, GRADE_W10_P2 + 40, d + 3, framePaint);
    g.box(px - 2, GRADE_W10_P2 + 28, d + 3, px + 2, GRADE_W10_P2 + 39, d + 10, framePaint);
  }
  g.box(mid - 18, GRADE_W10_P2 + 39, d - 2, mid + 18, GRADE_W10_P2 + 42, d + 4, framePaint);
  for (let i = 0; i <= 11; i += 1) {
    const py = GRADE_W10_P2 + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + 1 + i, mid + 19, py + 2, d + 1 + i, roofCover);
  }

  // 7. Four-Facade Projecting Eave Rafter Tails & Verge Brackets (+Z, -Z, -X, +X) + Airtight Roof
  for (let rx = a + 4; rx <= b - 4; rx += 14) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, c - 1, framePaint);
    g.box(rx, plate - 3, d + 1, rx + 2, plate - 1, d + roofOver, framePaint);
  }
  for (let rz = c + 8; rz <= d - 8; rz += 16) {
    g.box(a - roofOver, plate - 3, rz, a - 1, plate - 1, rz + 2, framePaint);
    g.box(b + 1, plate - 3, rz, b + roofOver, plate - 1, rz + 2, framePaint);
  }
  g.box(a, plate - 2, c, b, plate + 1, c + 4, wallPaint);
  g.box(a, plate - 2, d - 4, b, plate + 1, d, wallPaint);
  g.box(a, plate - 2, c, a + 4, plate + 1, d, wallPaint);
  g.box(b - 4, plate - 2, c, b, plate + 1, d, wallPaint);

  lockW10CleanRoofP2(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  const recheck = () => {
    g.box(mid - 14, 0, d - 6, mid + 14, GRADE_W10_P2 - 1, d + 4, pavingPaint);
    g.clearBox(mid - 13, GRADE_W10_P2, d - 6, mid + 13, GRADE_W10_P2 + 38, d + 4);
    for (let i = 0; i < treads; i += 1) {
      const ty = GRADE_W10_P2 - 1 + (i + 1) * 3;
      const tz = sz - i * 5 - 2;
      g.clearBox(sx + 2, ty + 1, tz - 1, sx + sw - 3, ty + 33, tz + 1);
    }
  };
  recheck();

  const story2M = +(((plate - floor - 1) * BLD_VS)).toFixed(4);
  const plan = { a, b, c, d, mid, grade: GRADE_W10_P2, plate };
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: stairOnRight ? a + 28 : b - 28, z: midZ + 4, reservedOnly: true },
      { floor: 1, x: stairOnRight ? a + 26 : b - 26, z: c + 26, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan,
    footprintMeters: [+(((b - a - 9) * BLD_VS)).toFixed(4), +(((d - c - 9) * BLD_VS)).toFixed(4)],
  };

  return {
    mid,
    midZ,
    floor,
    stairs,
    plan,
    interiorMeta,
    recheck,
    roomKinds,
    hearthRectGrid: [hx - 9, hx + 9, c + 4, c + 9],
    win1F,
    win2F,
  };
}

function finalizeW10HouseP2(id, g, ctx, core) {
  core.recheck();
  pruneToMainComponent(g, core.mid, GRADE_W10_P2 - 2, core.midZ);
  const occ = measureW03P2Occupied(g);
  const [xMin, zMin] = occ.origin;
  const { span } = occ;
  const { a, b, c, d, mid, grade, plate } = core.plan;
  const floor1M = core.interiorMeta.floors[1];
  const floor = grade + Math.round(floor1M / BLD_VS) - 1;
  const toRect = (x0, x1, z0, z1) =>
    Object.freeze({
      x: +((((x0 + x1 + 1) * 0.5 - xMin - span[0] * 0.5) * BLD_VS)).toFixed(4),
      z: +((((z0 + z1 + 1) * 0.5 - zMin - span[2] * 0.5) * BLD_VS)).toFixed(4),
      hx: +((Math.max(1, (x1 - x0 + 1) * 0.5) * BLD_VS)).toFixed(4),
      hz: +((Math.max(1, (z1 - z0 + 1) * 0.5) * BLD_VS)).toFixed(4),
    });

  const roomRect = toRect(a + 5, b - 5, c + 5, d - 5);
  const doorRect = toRect(mid - 13, mid + 13, d - 4, d);
  const st = core.stairs;
  const stairRect = toRect(st.x, st.x + st.width - 1, st.z - st.treads * st.run, st.z);
  const hearthFixed = toRect(...core.hearthRectGrid);
  const ceil1 = +((Math.max(2.65, (floor - grade - 3) * BLD_VS))).toFixed(4);
  const ceil2 = +((Math.max(2.65, (plate - floor - 1) * BLD_VS))).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: core.roomKinds[0],
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        ...roomRect,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze(core.win1F.map((w) => toRect(...w))),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([hearthFixed]),
      }),
      Object.freeze({
        id: 'upper_loft_2f',
        kind: core.roomKinds[1],
        floorId: 1,
        floorY: floor1M,
        ceiling: ceil2,
        ...roomRect,
        doors: Object.freeze([]),
        windows: Object.freeze(core.win2F.map((w) => toRect(...w))),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });

  const foundationMeta = makeW03P2SlopeFoundationMeta(span, MIN_Y_W10_P2_HOUSE);
  core.interiorMeta.shellSpec = shellSpec;
  const h = shiftGroundedHandle(
    finish(id, g, ctx, {
      interiorMeta: core.interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
    }),
    MIN_Y_W10_P2_HOUSE
  );
  h._w03Occ = occ;
  return h;
}

/* ============================================================================
 * W10 #6: Harbor Salvaged-Shipwood Fisher Cot (c6_homeland_harbor_shipwood_cot)
 * ========================================================================== */
function buildHarborShipwoodCotW10(id, ctx) {
  const g = grid(218, 178, 162, BLD_VS);
  const tungShipwood = makeW03P2CoursePaint(0x735238, 16, 12, 16);
  const harborStone = makeW03P2CoursePaint(0x677373, 16, 12, 16);
  const harborPaving = makeW03P2CoursePaint(0x5b6767, 16, 12, 16);
  const coralAshlar = makeW03P2CoursePaint(0xbec2b8, 16, 12, 16);
  const tarredOak = makeW03P2CoursePaint(0x453122, 16, 12, 16);
  const bleachedDeck = makeW03P2CoursePaint(0xb5956b, 16, 12, 16);
  const driftwoodTile = makeW03P2CoursePaint(0x7d6042, 16, 10, 16);
  const sailTeal = makeW03P2CoursePaint(0x2b6b68, 14, 10, 14);
  const hempRope = makeW03P2CoursePaint(0xc2a165, 12, 10, 12);
  const kelpGreen = makeW03P2CoursePaint(0x375e3d, 10, 10, 10);
  const harborBrass = makeW03P2CoursePaint(0xcca045, 10, 10, 10);
  const tribalRed = makeW03P2CoursePaint(0x9e3424, 10, 10, 10);

  const a = 20, b = 164, c = 18, d = 128;
  const core = buildW10ProceduralTwoStoryCoreP2(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 109,
    stairOnRight: true,
    wallPaint: tungShipwood,
    plinthPaint: harborStone,
    pavingPaint: harborPaving,
    framePaint: tarredOak,
    plankPaint: bleachedDeck,
    shutterPaint: sailTeal,
    roofCover: driftwoodTile,
    roofRise: 40,
    roofHip: false,
    roofSag: 2,
    roofOver: 5,
    hearthStone: coralAshlar,
    chimneyTop: 162,
    glassHex: 0xffd175,
    room0: '桐油船木渔网灶堂',
    room1: '反扣船肋水手吊床阁',
    roomKinds: ['harbor_shipwood_fisher_1f', 'harbor_inverted_hull_2f'],
    skip1FEastSide: true,
  });

  // Inverted Ship-Hull Keel Spine, Prow/Stern Stems, External Ship-Rib Rafters & Brass Gable Portholes (-X & +X)
  g.box(a - 8, 149, core.midZ - 2, b + 8, 153, core.midZ + 2, tarredOak);
  for (const [px, dir] of [[a - 8, -1], [b + 8, 1]]) {
    strand(g, [[px, 151, core.midZ], [px + dir * 8, 166, core.midZ]], tarredOak, 1.8);
    g.box(px + dir * 7, 166, core.midZ - 1, px + dir * 9, 169, core.midZ + 1, harborBrass);
  }
  for (let rx = a + 14; rx <= b - 14; rx += 26) {
    strand(
      g,
      [
        [rx, 108, c - 5],
        [rx, 130, c + 20],
        [rx, 151, core.midZ],
        [rx, 130, d - 20],
        [rx, 108, d + 5],
      ],
      tarredOak,
      1.0
    );
  }
  for (const gx of [a - 1, b + 1]) {
    g.box(gx, 121, core.midZ - 6, gx, 133, core.midZ + 6, harborBrass);
    g.box(gx, 123, core.midZ - 4, gx, 131, core.midZ + 4, 0xffe08a, 'emissive_glass');
  }

  // East Stilt-Supported Fisher Boardwalk Deck + Hanging Kelp/Buoy Drying Rack & Lobster Pots
  g.box(b + 1, 0, c + 16, b + 28, GRADE_W10_P2 - 1, d + 12, harborStone);
  for (const pz of [c + 18, core.midZ, d + 8]) {
    g.box(b + 24, GRADE_W10_P2, pz, b + 27, core.floor, pz + 3, tarredOak);
  }
  g.box(b + 1, core.floor - 2, c + 16, b + 27, core.floor, d + 12, bleachedDeck);
  g.box(b + 25, core.floor + 12, c + 16, b + 27, core.floor + 14, d + 12, tarredOak);
  for (let z = c + 20; z <= d + 8; z += 10) {
    g.box(b + 25, core.floor + 1, z, b + 26, core.floor + 12, z + 1, hempRope);
  }
  g.box(b + 12, GRADE_W10_P2, c + 24, b + 14, core.floor - 2, c + 26, tarredOak);
  g.box(b + 12, GRADE_W10_P2, d - 4, b + 14, core.floor - 2, d - 2, tarredOak);
  g.box(b + 12, GRADE_W10_P2 + 34, c + 24, b + 14, GRADE_W10_P2 + 36, d - 2, tarredOak);
  for (let kz = c + 32; kz <= d - 12; kz += 16) {
    g.box(b + 12, GRADE_W10_P2 + 16, kz, b + 14, GRADE_W10_P2 + 33, kz + 4, kelpGreen);
  }
  g.box(b + 7, GRADE_W10_P2, c + 34, b + 17, GRADE_W10_P2 + 10, c + 44, hempRope);

  // Front-West Painted Lifebuoy Relief & Net Crate
  g.box(a + 32, GRADE_W10_P2 + 18, d + 1, a + 42, GRADE_W10_P2 + 28, d + 2, tribalRed);
  g.clearBox(a + 35, GRADE_W10_P2 + 21, d + 1, a + 39, GRADE_W10_P2 + 25, d + 3);

  return finalizeW10HouseP2(id, g, ctx, core);
}

/* ============================================================================
 * W10 #5: Harbor Old-Quay Hawser Waystation (c6_homeland_harbor_hawser_waystation)
 * ========================================================================== */
function buildHarborHawserWaystationW10(id, ctx) {
  const g = grid(206, 192, 174, BLD_VS);
  const coralAshlar = makeW03P2CoursePaint(0xbec2b8, 16, 12, 16);
  const harborStone = makeW03P2CoursePaint(0x677373, 16, 12, 16);
  const harborPaving = makeW03P2CoursePaint(0x5b6767, 16, 12, 16);
  const tungShipwood = makeW03P2CoursePaint(0x735238, 16, 12, 16);
  const tarredOak = makeW03P2CoursePaint(0x453122, 16, 12, 16);
  const bleachedDeck = makeW03P2CoursePaint(0xb5956b, 16, 12, 16);
  const driftwoodTile = makeW03P2CoursePaint(0x7d6042, 16, 10, 16);
  const sailTeal = makeW03P2CoursePaint(0x2b6b68, 14, 10, 14);
  const hempRope = makeW03P2CoursePaint(0xc2a165, 12, 10, 12);
  const verdigrisBronze = makeW03P2CoursePaint(0x4c8c7e, 10, 10, 10);
  const harborBrass = makeW03P2CoursePaint(0xcca045, 10, 10, 10);

  const a = 32, b = 176, c = 18, d = 132;
  const core = buildW10ProceduralTwoStoryCoreP2(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 112,
    stairOnRight: false,
    wallPaint: coralAshlar,
    plinthPaint: harborStone,
    pavingPaint: harborPaving,
    framePaint: tarredOak,
    plankPaint: bleachedDeck,
    shutterPaint: sailTeal,
    roofCover: driftwoodTile,
    roofRise: 38,
    roofHip: true,
    roofKick: 4,
    roofOver: 5,
    hearthStone: harborStone,
    chimneyTop: 168,
    glassHex: 0xffca6b,
    room0: '旧港船缆沥青补给堂与鱼汤灶',
    room1: '远航游商海图通铺阁',
    roomKinds: ['harbor_hawser_chandlery_1f', 'harbor_chart_bunk_loft_2f'],
    skip1FWestSide: true,
  });

  // Prominent Front 2F Quay Cargo-Crane Gable Dormer lifting a coiled hemp hawser bundle
  g.box(core.mid - 14, 112, d - 10, core.mid + 14, 136, d + 4, tarredOak);
  g.box(core.mid - 11, 114, d - 8, core.mid + 11, 133, d + 3, tungShipwood);
  for (let i = 0; i <= 15; i += 1) {
    const hw = Math.max(2, 16 - i);
    g.box(core.mid - hw, 135 + i, d - 12, core.mid + hw, 137 + i, d + 6, driftwoodTile);
  }
  g.box(core.mid - 2, 137, d - 4, core.mid + 2, 141, d + 19, tarredOak);
  strand(g, [[core.mid, 126, d + 4], [core.mid, 138, d + 15]], tarredOak, 1.2);
  g.box(core.mid, 106, d + 17, core.mid, 137, d + 17, hempRope);
  g.box(core.mid - 3, 100, d + 14, core.mid + 3, 106, d + 20, hempRope);

  // Roof Crest Verdigris-Bronze & Brass Weathervane Mast
  g.box(core.mid - 1, 150, core.midZ - 1, core.mid + 1, 182, core.midZ + 1, verdigrisBronze);
  g.box(core.mid, 175, core.midZ, core.mid + 11, 180, core.midZ + 1, harborBrass);

  // Asymmetric West & Front-West Stone Quay Apron with Mooring Bollards, Tar Barrels & Bronze Anchor Relief
  g.box(10, 0, c + 16, a - 1, GRADE_W10_P2 - 1, d + 20, harborStone);
  g.box(a, 0, d + 1, core.mid - 19, GRADE_W10_P2 - 1, d + 20, harborStone);
  for (const bx of [16, a + 10]) {
    g.box(bx - 3, GRADE_W10_P2, d + 13, bx + 3, GRADE_W10_P2 + 12, d + 19, tarredOak);
    g.box(bx - 4, GRADE_W10_P2 + 4, d + 12, bx + 4, GRADE_W10_P2 + 8, d + 20, hempRope);
  }
  strand(g, [[16, GRADE_W10_P2 + 8, d + 16], [28, GRADE_W10_P2 + 3, d + 16], [a + 10, GRADE_W10_P2 + 8, d + 16]], hempRope, 1.0);
  for (const bz of [c + 32, c + 64]) {
    g.box(13, GRADE_W10_P2, bz, 23, GRADE_W10_P2 + 14, bz + 10, tungShipwood);
    g.box(14, GRADE_W10_P2 + 14, bz + 1, 22, GRADE_W10_P2 + 15, bz + 9, sailTeal);
  }
  // Bronze anchor wall relief beside portal
  g.box(core.mid - 23, GRADE_W10_P2 + 16, d + 1, core.mid - 21, GRADE_W10_P2 + 30, d + 2, verdigrisBronze);
  g.box(core.mid - 27, GRADE_W10_P2 + 16, d + 1, core.mid - 17, GRADE_W10_P2 + 18, d + 2, verdigrisBronze);

  return finalizeW10HouseP2(id, g, ctx, core);
}

/* ============================================================================
 * Measured Tight-AABB Span & Upgrade Dispatch Table for the 14 Part 2 Entries
 * ========================================================================== */

const HSP2_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const r4LaP2 = (n) => +n.toFixed(4);

function collectHsp2ChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

function finalizeLaHomelandP2Handle(handle, mod) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const buffers = handle.object3D?.buffers;
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && Array.isArray(buffers) && buffers.length > 0) {
    let bufMinY = Infinity;
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
      const seen = new Set();
      for (const buf of buffers) {
        const pos = buf?.positions;
        if (!pos || seen.has(pos)) continue;
        seen.add(pos);
        for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        if (buf.bounds?.min && buf.bounds?.max && buf.bounds.min.y > -0.01) {
          buf.bounds.min.y = +(buf.bounds.min.y + targetMinY).toFixed(5);
          buf.bounds.max.y = +(buf.bounds.max.y + targetMinY).toFixed(5);
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + targetMinY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + targetMinY).toFixed(5);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seen.has(arr)) {
          seen.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && bb.min.y > -0.01) {
          bb.min.y = +(bb.min.y + targetMinY).toFixed(5);
          bb.max.y = +(bb.max.y + targetMinY).toFixed(5);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = collectHsp2ChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && HSP2_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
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
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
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
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laHomelandP2Spec(mod, span) {
  const vs = mod.spec.voxelSizeMeters ?? BLD_VS;
  const gradeCells = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 14;
  return {
    isLa: true,
    vs,
    gradeCells,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaHomelandP2Handle(mod.build(id, ctx), mod),
  };
}

export const PART2_BUILDING_CONFIGS = {
  // Dragonkin, Demonfolk & Harbor (LA26)
  c6_homeland_dragon_obsidian_ware_stall: laHomelandP2Spec(la26DragonObsidianWareStall, [199, 137, 145]),
  c6_homeland_demon_slate_cottage: laHomelandP2Spec(la26DemonSlateCottage, [154, 185, 132]),
  c6_homeland_demon_ravine_watchpost: laHomelandP2Spec(la26DemonRavineWatchpost, [163, 195, 128]),
  c6_homeland_demon_crystal_sundry_stall: laHomelandP2Spec(la26DemonCrystalSundryStall, [159, 145, 148]),
  c6_homeland_harbor_shipwood_cot: laHomelandP2Spec(la26HarborShipwoodCot, [197, 138, 142]),
  c6_homeland_harbor_hawser_waystation: laHomelandP2Spec(la26HarborHawserWaystation, [161, 194, 124]),
  c6_homeland_harbor_canvas_seafood_stall: laHomelandP2Spec(la26HarborCanvasSeafoodStall, [151, 133, 122]),
};

export const PART2_PROP_CONFIGS = {
  c6_homeland_human_bluestone_stele: {
    build: buildHumanBluestoneStele,
    vs: PROP_VS,
    span: [71, 144, 53],
  },
  c6_homeland_dwarf_anvil_marker: {
    build: buildDwarfAnvilMarker,
    vs: PROP_VS,
    span: [66, 128, 53],
  },
  c6_homeland_elf_moss_waystone: {
    build: buildElfMossWaystone,
    vs: PROP_VS,
    span: [65, 148, 53],
  },
  c6_homeland_orc_horn_totem_post: {
    build: buildOrcHornTotemPost,
    vs: PROP_VS,
    span: [89, 153, 53],
  },
  c6_homeland_dragon_scale_pillar: {
    build: buildDragonScalePillar,
    vs: PROP_VS,
    span: [55, 149, 55],
  },
  c6_homeland_demon_twinhorn_stele: {
    build: buildDemonTwinhornStele,
    vs: PROP_VS,
    span: [71, 152, 49],
  },
  c6_homeland_harbor_bronze_anchor_stele: {
    build: buildHarborBronzeAnchorStele,
    vs: PROP_VS,
    span: [65, 143, 55],
  },
};

function makeSocketTransform(socketId, x, y, z) {
  const r2 = (n) => Math.round(n * 100) / 100;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: r2(x), y: r2(y), z: r2(z) }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const W03_P2_META_CACHE = new Map();
function getW03P2CachedMeta(id, cfg) {
  if (!W03_P2_META_CACHE.has(id)) {
    const probe = cfg.build(id, { lodLevel: 0 });
    const meta = {
      ...(probe.foundationMeta ? { foundationMeta: probe.foundationMeta } : {}),
      ...(probe.shellSpec ? { shellSpec: probe.shellSpec } : {}),
      ...(probe.interiorMode ? { interiorMode: probe.interiorMode } : {}),
      ...(probe.clothParts ? { clothParts: probe.clothParts } : {}),
    };
    probe.dispose();
    W03_P2_META_CACHE.set(id, meta);
  }
  return W03_P2_META_CACHE.get(id);
}

function upgradeHomelandPart2Building(entry, cfg) {
  if (cfg.isLa) {
    const voxelM = cfg.vs ?? BLD_VS;
    const minY = r4LaP2(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
    const [w, h, d] = cfg.span.map((n) => +(n * voxelM).toFixed(5));
    const halfW = r4LaP2(w * 0.5);
    const halfD = r4LaP2(d * 0.5);
    const maxY = r4LaP2(h + minY);
    const baseBm = entry.buildingMeta;
    const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm.doorClearWidthM ?? 1.875;
    const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm.doorClearHeightM ?? 2.5;
    const wallT = 0.3125;
    const wallTop = Math.min(maxY, 5.8);
    const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
    const baseCol = entry.colliders?.[0] ?? baseBm.colliders[0];
    const colliders = [];
    const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
      colliders.push(
        Object.freeze({
          ...baseCol,
          id: `${entry.id}_v3_${colliders.length}`,
          tag,
          isTrigger: false,
          bounds: Object.freeze({
            min: Object.freeze({ x: r4LaP2(x0), y: r4LaP2(y0), z: r4LaP2(z0) }),
            max: Object.freeze({ x: r4LaP2(x1), y: r4LaP2(y1), z: r4LaP2(z1) }),
          }),
        })
      );
    };
    addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
    addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
    addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
    addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
    addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
    addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
    if (doorH < wallTop - 0.1) {
      addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
    }
    const frozenColliders = Object.freeze(colliders);
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) =>
        idx === 0
          ? Object.freeze({
              ...p,
              center: Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(3), z: halfD }),
              width: doorW,
              height: doorH,
              thresholdY: 0,
            })
          : p
      )
    );
    const floor0 = baseBm.floors?.[0];
    const floors = floor0
      ? Object.freeze([
          Object.freeze({
            ...floor0,
            bounds: Object.freeze({
              min: Object.freeze({ x: r4LaP2(-halfW + wallT), y: minY, z: r4LaP2(-halfD + wallT) }),
              max: Object.freeze({ x: r4LaP2(halfW - wallT), y: 0, z: r4LaP2(halfD - wallT) }),
            }),
            baseY: 0,
            bottomY: minY,
            topY: 0,
          }),
        ])
      : Object.freeze([]);
    const buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders: frozenColliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
    const clampZ = (z) => Math.max(-halfD + 0.2, Math.min(halfD - 0.2, z));
    const interactionSockets = Object.freeze(
      (entry.interactionSockets || []).map((sock, idx) =>
        idx === 0
          ? Object.freeze({
              ...sock,
              approachLocal: makeSocketTransform(`${entry.id}_door_approach`, 0, 0, clampZ(halfD + 0.65)),
              contactLocal: makeSocketTransform(`${entry.id}_door_contact`, 0, 0, clampZ(halfD + 0.15)),
              exitLocal: makeSocketTransform(`${entry.id}_door_exit`, 0, 0, clampZ(halfD - 0.8)),
            })
          : Object.freeze({
              ...sock,
              approachLocal: makeSocketTransform(`${entry.id}_svc_approach`, 0, 0, 0.45),
              contactLocal: makeSocketTransform(`${entry.id}_svc_contact`, 0, 0, 0),
              exitLocal: makeSocketTransform(`${entry.id}_svc_exit`, 0, 0, 0.6),
            })
      )
    );
    const foundationMeta = Object.freeze({
      plinthDepthM: r4LaP2(-minY),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: -halfW, y: minY, z: -halfD }),
        Object.freeze({ x: halfW, y: minY, z: -halfD }),
        Object.freeze({ x: -halfW, y: minY, z: halfD }),
        Object.freeze({ x: halfW, y: minY, z: halfD }),
      ]),
    });
    const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
      allowSubmergedBelowZero: true,
      colliders: frozenColliders,
      interactionSockets,
      buildingMeta,
      foundationMeta,
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    });
    return Object.freeze({
      ...upgraded,
      bounds: Object.freeze({
        min: Object.freeze({ ...upgraded.bounds.min, y: minY }),
        max: Object.freeze({ ...upgraded.bounds.max, y: r4LaP2(upgraded.bounds.max.y + minY) }),
      }),
    });
  }

  const { span, origin } = cfg;
  const minY = cfg.minY ?? -0.25;
  const [xMin, zMin] = origin;
  const X = (i) => +((i - xMin - span[0] / 2) * BLD_VS).toFixed(5);
  const Z = (i) => +((i - zMin - span[2] / 2) * BLD_VS).toFixed(5);

  const base = entry.buildingMeta;
  const baseCol = base.colliders[0];
  const floor0 = base.floors[0];
  const colliders = [];

  const pushCollider = (tag, x0, z0, x1, z1, y0 = 0, y1 = 5.5) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_v3_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(x0), X(x1)), y: y0, z: Math.min(Z(z0), Z(z1)) }),
          max: Object.freeze({ x: Math.max(X(x0), X(x1)), y: y1, z: Math.max(Z(z0), Z(z1)) }),
        }),
      })
    );
  };

  let doorWorldX = 0;
  let doorWorldZ = 2.5;
  let stories = 1;
  let floors = [];

  if (cfg.kind === 'house') {
    const [a, b, c, d] = cfg.plan;
    const mid = Math.floor((a + b) / 2);
    doorWorldX = X(mid + 0.5);
    doorWorldZ = Z(d + 1);
    stories = 2;

    if (cfg.w03Upgraded) {
      pushCollider('foundation_plinth', a - 2, c - 2, b + 2, d + 2, minY, 0);
    }
    pushCollider('wall_masonry', a, c, b + 1, c + 5, 0, 5.8);
    pushCollider('wall_masonry', a, c, a + 5, d + 1, 0, 5.8);
    pushCollider('wall_masonry', b - 4, c, b + 1, d + 1, 0, 5.8);
    pushCollider('wall_masonry', a, d - 4, mid - 14, d + 1, 0, 5.8);
    pushCollider('wall_masonry', mid + 15, d - 4, b + 1, d + 1, 0, 5.8);
    pushCollider('door_lintel', mid - 14, d - 4, mid + 15, d + 1, 38 / 16, 5.8);

    floors = [
      Object.freeze({
        ...floor0,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(a + 5), y: minY, z: Z(c + 5) }),
          max: Object.freeze({ x: X(b - 5), y: 0, z: Z(d - 5) }),
        }),
        baseY: 0,
        bottomY: minY,
        topY: 0,
      }),
      Object.freeze({
        ...floor0,
        id: `${entry.id}_floor_1`,
        floorId: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(a + 5), y: +(cfg.floor1M - 0.1875).toFixed(4), z: Z(c + 5) }),
          max: Object.freeze({ x: X(b - 5), y: cfg.floor1M, z: Z(d - 5) }),
        }),
        baseY: cfg.floor1M,
        bottomY: +(cfg.floor1M - 0.1875).toFixed(4),
        topY: cfg.floor1M,
      }),
    ];
  } else {
    const [dx, dz] = cfg.doorGrid;
    doorWorldX = X(dx);
    doorWorldZ = Z(dz - 4);
    stories = cfg.kind === 'tower' ? 3 : 1;

    if (cfg.w03Upgraded) {
      pushCollider('foundation_plinth', xMin + 2, zMin + 2, xMin + span[0] - 2, zMin + span[2] - 2, minY, 0);
    }
    pushCollider('wall_masonry', xMin + 6, zMin + 6, xMin + 24, zMin + 22, 0, 3.2);

    floors = [
      Object.freeze({
        ...floor0,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(xMin + 6), y: minY, z: Z(zMin + 6) }),
          max: Object.freeze({ x: X(xMin + span[0] - 6), y: 0.125, z: Z(zMin + span[2] - 6) }),
        }),
        baseY: 0,
        bottomY: minY,
        topY: 0.125,
      }),
    ];
  }

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: doorWorldX, y: 0, z: doorWorldZ }),
        width: 27 / 16,
        height: 38 / 16,
        thresholdY: 0,
      })
    )
  );

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: 27 / 16,
    doorClearHeightM: 38 / 16,
    floors: Object.freeze(floors),
    colliders: frozenColliders,
    portals,
  });

  const maxZ = +(span[2] * BLD_VS * 0.5).toFixed(5);
  const clampZ = (z) => Math.max(-maxZ + 0.2, Math.min(maxZ - 0.2, z));
  const interactionSockets = Object.freeze(
    entry.interactionSockets.map((sock, idx) =>
      idx === 0
        ? Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform(`${entry.id}_door_approach`, doorWorldX, 0, clampZ(doorWorldZ + 0.65)),
            contactLocal: makeSocketTransform(`${entry.id}_door_contact`, doorWorldX, 0, clampZ(doorWorldZ + 0.15)),
            exitLocal: makeSocketTransform(`${entry.id}_door_exit`, doorWorldX, 0, clampZ(doorWorldZ + 0.75)),
          })
        : Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform(`${entry.id}_svc_approach`, 0, 0, 0.45),
            contactLocal: makeSocketTransform(`${entry.id}_svc_contact`, 0, 0, 0),
            exitLocal: makeSocketTransform(`${entry.id}_svc_exit`, 0, 0, 0.6),
          })
    )
  );

  const w03Extra = cfg.w03Upgraded ? getW03P2CachedMeta(entry.id, cfg) : {};
  const upgraded = upgrade(entry, cfg.build, BLD_VS, span, {
    allowSubmergedBelowZero: true,
    colliders: frozenColliders,
    interactionSockets,
    buildingMeta,
    ...w03Extra,
  });
  upgraded.bounds.min.y = minY;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y + minY).toFixed(5);
  return upgraded;
}

export function upgradeHomelandPart2Entry(entry) {
  const bldCfg = PART2_BUILDING_CONFIGS[entry.id];
  if (bldCfg) {
    return upgradeHomelandPart2Building(entry, bldCfg);
  }
  const propCfg = PART2_PROP_CONFIGS[entry.id];
  if (propCfg) {
    const frontZ = +((propCfg.span[2] * propCfg.vs) * 0.5).toFixed(4);
    const interactionSockets = Object.freeze(
      entry.interactionSockets.map((sock) =>
        Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(`${entry.id}_inspect_approach`, 0, 0, frontZ + 0.45),
          contactLocal: makeSocketTransform(`${entry.id}_inspect_contact`, 0, 0, frontZ + 0.15),
          exitLocal: makeSocketTransform(`${entry.id}_inspect_exit`, 0, 0, frontZ + 0.55),
        })
      )
    );
    return upgrade(entry, propCfg.build, propCfg.vs, propCfg.span, { interactionSockets });
  }
  return entry;
}
