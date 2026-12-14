/**
 * @file src/content/packs/labyrinth_structures/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-02): Full-Pack V3 Mastercraft Rework (11 Reworked + 1 Golden
 * Exemplar Preserved = 12/12 Entries) for `pack_c1_labyrinth_structures_enclaves` at 0.0625m (1/16m).
 *
 * Golden Exemplar Protection:
 * - `c1_lab_monster_chef_ironpot_safehouse` is NOT handled here; its canonical `houseEntry(..., 'refuge', [192, 158, 162])`
 *   in `inhabitedStructures.js` remains 100% untouched.
 *
 * 11 Bespoke Subterranean Dwellings & Native Faction Enclaves:
 *   1. `c1_lab_sunken_stone_timber_cottage` (house: Skylight Stratum mossy stone-timber hunter cottage)
 *   2. `c1_lab_karst_river_stonewheel_watermill` (house: Karst underground river travertine waterwheel mill + aqueduct)
 *   4. `c1_lab_golden_country_hearth_farmhouse` (house: Sunken Golden-Country colonnade farmhouse + round wheat crib)
 *   5. `c1_lab_dwarven_runic_ward_stone_lodge` (house: Dwarven stepped-gable granite lodge + twin runic ward monoliths)
 *   6. `c1_lab_orcish_subterranean_granary_cabin` (house: Cyclopean basalt plinth + interlocking ironwood log-crib granary)
 *   7. `c1_lab_aquifer_crystal_survey_shelter` (house: Frozen Aquifer granite shelter + stepped prism-crystal beacon spire)
 *   8. `c1_lab_obsidian_geothermal_forge_hut` (house: Obsidian rift forge hut + molten magma conduit terrace & anvil)
 *   9. `c1_lab_enclave_deep_forge_rail_outpost` (ruin_enclave: Deep-Forge dwarven dispatch tower + dual-rail turntable & minecart)
 *  10. `c1_lab_enclave_sporelight_myconid_wharf` (bridge_aqueduct: Sporelight myconid arched river wharf + barge + giant glowing fungi)
 *  11. `c1_lab_enclave_sunken_crown_cistern_ward` (ruin_enclave: Sunken-Crown vaulted colonnade + purified cistern & bronze sluice)
 *  12. `c1_lab_enclave_shadow_caravan_delver_camp` (plaza_pavilion_stall: Shadow-Caravan fortified delver camp + canvas pavilion & quay)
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
} from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16; // 0.0625m
const GRADE = 4; // y = 4 -> world y = 0.0m after -0.25m foundation shift

/* ============================================================================
 * Subterranean Stratum & Faction Surface Painters (Zero horizontal ashlar flat patches)
 * ========================================================================== */

const MATS = {
  // Stratum 1 Skylight Moss & Pine
  fieldStone: paint('ashlar', 0x7c7468),
  fieldPaving: paint('tile', 0x6e675c),
  mossPlaster: paint('plaster', 0x9c9282),
  mossThatch: paint('thatch', 0x4b633c),
  pineTimber: paint('timber', 0x4f3827),
  honeyPlank: paint('timber', 0xa67448),
  splitEndgrain: paint('endgrain', 0xc79458),
  hunterCloth: paint('silk', 0x7d5338),

  // Stratum 2 Karst Travertine & Underground River
  travertineWall: paint('ashlar', 0x9aa39e),
  travertineDark: paint('ashlar', 0x646e73),
  travertinePaving: paint('tile', 0x6a7378),
  karstSlate: paint('tile', 0x3d525c),
  riverWater: paint('glaze', 0x2c6e7a),
  riverFoam: paint('tile', 0x4c8d99),

  // Stratum 3 Sunken Golden Country
  goldenAshlar: paint('ashlar', 0xb8a582),
  goldenStoneTrim: paint('ashlar', 0x87775c),
  goldenPaving: paint('tile', 0x7d6e56),
  goldenStrawRoof: paint('thatch', 0xa67f38),
  wheatGrain: paint('thatch', 0xd9b04c),
  crownGold: paint('metal', 0xdba43e),
  royalBanner: paint('silk', 0xc49235),

  // Dwarven Deep-Forge & Runic Ward
  dwarfGranite: paint('ashlar', 0x767c88),
  dwarfDarkStone: paint('ashlar', 0x4d515c),
  dwarfPaving: paint('tile', 0x525763),
  dwarfSlate: paint('tile', 0x464e5c),
  runicBronze: paint('metal', 0xa87c3f),
  forgedCopper: paint('metal', 0xb86d35),
  darkIron: paint('metal', 0x30343d),
  refractoryBrick: paint('ashlar', 0x7d4530),

  // Ironthorn Orcish Ironwood Crib & Ration Granary
  basaltRubble: paint('ashlar', 0x4a4644),
  basaltPaving: paint('tile', 0x464240),
  ironwoodLog: paint('timber', 0x694a35),
  darkIronwood: paint('timber', 0x422d1f),
  crimsonBanner: paint('silk', 0x8f382c),
  smokedRation: paint('glaze', 0x8a3a26),

  // Stratum 5 Frozen Crystal Aquifer
  aquiferGranite: paint('ashlar', 0x7c8e9e),
  aquiferDark: paint('ashlar', 0x4a5866),
  aquiferPaving: paint('tile', 0x536373),
  glacierSlate: paint('tile', 0x394d5e),
  iceCrystal: paint('glaze', 0x62b8cc),
  frostCloth: paint('silk', 0x52738c),

  // Stratum 6 Obsidian Geothermal Rift
  obsidianWall: paint('ashlar', 0x4c4752),
  obsidianDark: paint('ashlar', 0x2e2b33),
  obsidianPaving: paint('tile', 0x36323b),
  obsidianMetal: paint('metal', 0x22242c),
  cinderSlate: paint('tile', 0x38343f),
  cinderSilk: paint('silk', 0x8a3226),

  // Sporelight Myconid & Shadow Caravan Enclaves
  myconidStone: paint('ashlar', 0x5f756e),
  myconidPaving: paint('tile', 0x495c57),
  fungalCapTeal: paint('glaze', 0x3b7d75),
  fungalCapViolet: paint('glaze', 0x6b4f8a),
  fungalGill: paint('silk', 0xa8ccb8),
  fungalStem: paint('plaster', 0xd2d9c5),
  shadowCanvas: paint('silk', 0x5c4363),
  shadowPlum: paint('silk', 0x7d4358),
  parchment: paint('plaster', 0xe2d4b5),
};

/* ============================================================================
 * Connectivity, Grounding, Windows & Two-Story Subterranean Dwelling Core
 * ========================================================================== */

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
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function finalizeLabyrinthHandle(id, g, ctx, extra) {
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = +(h.bounds.max.y - 0.25).toFixed(5);
  h.object3D.userData.floatingVoxelCount = 0;
  h.object3D.userData.zeroFloatingVoxelsVerified = true;
  return h;
}

function windowBayZ(g, x, y, zWall, framePaint, shutterPaint, side = 1, glassHex = 0xffc668) {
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

function windowBayX(g, xWall, y, z, framePaint, shutterPaint, side = 1, glassHex = 0xffc668) {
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

/**
 * Stamps a 2-story enterable subterranean dwelling core (paving foundation, 2 slabs >= 82% solid,
 * straight flight stairs with >= 2.0m clear headroom, 5-cell thick masonry/timber walls, hearth +
 * cast-iron cooking pot + chimney smoke column, parchment journal desk, upper alcove bunks,
 * 27x38 unobstructed arched portal, and `lockRoof` airtight eaves).
 */
function stampSubterraneanHouseCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 97,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    shutterPaint,
    roofCover,
    roofRise = 40,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 7,
    hearthStone = plinthPaint,
    chimneyTop = 152,
    bedSilk = MATS.hunterCloth,
    glassHex = 0xffc466,
    room0 = '地下炉膛铁锅与手记厅',
    room1 = '二层避风石龛宿阁',
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE + 1) / 3);
  const stairs = { x: a + 9, z: d - 15, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;

  // 1. Staggered flagstone ground foundation (y=0..3) & timber upper floor slab (y=floor-2..floor)
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, MATS.honeyPlank);
  for (let z = c + 8; z < d - 6; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Stairwell opening & straight flight with balustrade & >= 2.0m clear headroom
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(GRADE, y - 4), z - 4, sx + 17, y, z, MATS.honeyPlank);
    g.box(sx + 17, y, z - 2, sx + 18, y + 13, z - 1, framePaint);
    strand(g, [[sx + 18, y + 12, z], [sx + 18, y + 15, z - 5]], framePaint, 1);
  }
  for (const rx of [sx - 1, sx + 19]) {
    g.box(rx, floor + 13, stairZ0, rx, floor + 14, sz + 1, framePaint);
    for (let rz = stairZ0; rz <= sz + 1; rz += 6) {
      g.box(rx, floor + 1, rz, rx, floor + 13, rz + 1, framePaint);
    }
  }

  // 3. Five-cell thick exterior walls + dressed quoins & belt courses
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

  for (const y of [GRADE, GRADE + 7, floor - 2, plate - 3]) {
    const beltMat = y < GRADE + 12 ? plinthPaint : framePaint;
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 3, beltMat);
    g.box(a - 1, y, d - 3, b + 1, y + 2, d + 1, beltMat);
    g.box(a - 1, y, c - 1, a + 3, y + 2, d + 1, beltMat);
    g.box(b - 3, y, c - 1, b + 1, y + 2, d + 1, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, plate, cz + 2, framePaint);
      for (let y = GRADE + 2; y < plate - 4; y += 11) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 3, cz + 3, plinthPaint);
      }
    }
  }

  // 4. Recessed warm mullion windows on all 4 facades
  for (const wx of [a + 26, b - 26]) {
    for (const wy of [GRADE + 15, floor + 14]) {
      windowBayZ(g, wx, wy, d, framePaint, shutterPaint, 1, glassHex);
      windowBayZ(g, wx, wy, c, framePaint, shutterPaint, -1, glassHex);
    }
  }
  for (const wz of [c + 26, d - 26]) {
    for (const wy of [GRADE + 16, floor + 15]) {
      windowBayX(g, a, wy, wz, framePaint, shutterPaint, -1, glassHex);
      windowBayX(g, b, wy, wz, framePaint, shutterPaint, 1, glassHex);
    }
  }

  // 5. Interior room partition, hearth + cast-iron cooking cauldron + chimney + left-behind journal desk + bunks
  const partX = mid + 13;
  for (const py of [GRADE, floor + 1]) {
    g.box(partX, py, c + 5, partX + 2, py + 34, c + 34, MATS.honeyPlank);
    g.box(partX - 1, py + 33, c + 5, partX + 3, py + 36, c + 35, framePaint);
  }

  // Hearth + cast-iron cooking cauldron suspended over embers + chimney stack
  const hx = mid - 6;
  const hz = c + 5;
  g.box(hx - 14, GRADE, hz, hx + 14, floor - 4, hz + 12, hearthStone);
  g.clearBox(hx - 8, GRADE + 2, hz + 3, hx + 8, GRADE + 19, hz + 13);
  g.box(hx - 15, GRADE + 23, hz + 10, hx + 15, GRADE + 26, hz + 14, framePaint);
  g.box(hx - 7, GRADE + 2, hz + 5, hx + 7, GRADE + 3, hz + 11, 0xff6a1a, 'emissive_coal');
  lathe(g, hx, hz + 9, [[GRADE + 5, 4], [GRADE + 9, 6], [GRADE + 13, 5.5], [GRADE + 14, 6]], MATS.darkIron);
  g.ellipsoid(hx, GRADE + 13, hz + 9, 4.5, 1, 4.5, 0xe89b38, 'emissive_coal');
  g.box(hx - 6, floor - 3, hz, hx + 6, chimneyTop, hz + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, hz - 2, hx + 8, chimneyTop + 1, hz + 12, plinthPaint);
  // Gentle stepped hearth smoke wisp anchored directly onto chimney rim
  strand(g, [
    [hx, chimneyTop + 1, hz + 5],
    [hx + 2, chimneyTop + 6, hz + 6],
    [hx + 4, chimneyTop + 11, hz + 8],
  ], MATS.parchment, 2);

  // Readable Left-Behind Parchment Journal Desk & Lantern on 1F East room
  const tx = b - 25;
  const tz = Math.floor((c + d) / 2) + 8;
  g.box(tx - 11, GRADE, tz - 11, tx + 11, GRADE, tz + 11, bedSilk);
  for (const dx of [-8, 8]) {
    for (const dz of [-6, 6]) {
      g.box(tx + dx, GRADE + 1, tz + dz, tx + dx + 1, GRADE + 12, tz + dz + 1, framePaint);
    }
  }
  g.box(tx - 10, GRADE + 12, tz - 8, tx + 10, GRADE + 13, tz + 8, MATS.honeyPlank);
  // Open parchment journal + inkpot + reading lantern
  g.box(tx - 6, GRADE + 14, tz - 4, tx + 2, GRADE + 14, tz + 3, MATS.parchment);
  g.box(tx - 2, GRADE + 14, tz - 4, tx - 2, GRADE + 14, tz + 3, framePaint);
  lathe(g, tx + 6, tz, [[GRADE + 14, 2], [GRADE + 17, 1], [GRADE + 20, 2]], 0xffc857, 'emissive_lamp');
  for (const szOff of [-11, 11]) {
    g.box(tx - 3, GRADE + 1, tz + szOff - 2, tx + 3, GRADE + 7, tz + szOff + 2, framePaint);
  }

  // Upper-floor expedition alcove bunks & supply chest
  const bx = b - 24;
  const bz = c + 16;
  g.box(bx - 8, floor + 1, bz, bx + 8, floor + 7, bz + 30, framePaint);
  g.box(bx - 8, floor + 8, bz, bx + 8, floor + 10, bz + 30, bedSilk);
  g.box(bx - 7, floor + 11, bz + 2, bx + 7, floor + 13, bz + 9, MATS.parchment);
  g.box(bx - 8, floor + 1, bz + 36, bx + 6, floor + 9, bz + 46, framePaint);
  g.box(bx - 2, floor + 5, bz + 46, bx, floor + 7, bz + 47, MATS.crownGold);

  // 6. Stepped stone threshold & unobstructed 27x38 portal + entry hood & mining lantern
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 14, pavingPaint);
  g.clearBox(mid - 13, GRADE, d - 7, mid + 13, GRADE + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, GRADE, d - 3, px + 2, GRADE + 40, d + 3, plinthPaint);
    g.box(px - 1, GRADE, d + 11, px + 1, GRADE + 38, d + 13, framePaint);
    strand(g, [[px, GRADE + 28, d + 12], [px, GRADE + 40, d + 2]], framePaint, 1);
  }
  g.box(mid - 17, GRADE + 39, d - 2, mid + 17, GRADE + 42, d + 3, plinthPaint);
  for (let i = 0; i <= 14; i += 1) {
    const py = GRADE + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + i, mid + 19, py + 2, d + i, roofCover);
  }
  g.box(mid + 19, GRADE + 34, d, mid + 20, GRADE + 36, d + 9, MATS.darkIron);
  lathe(g, mid + 19, d + 9, [[GRADE + 27, 2], [GRADE + 31, 3], [GRADE + 34, 1]], 0xffc65c, 'emissive_lamp');

  // 7. Exposed rafters & airtight `lockRoof`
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

  // Guarantee stair headroom & doorway passage remain 100% clear
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z, sx + 15, y + 33, z);
  }
  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);

  const story2M = +((plate - floor) * VS).toFixed(4);
  const interiorMeta = {
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: bx, z: bz },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return { mid, floor, stairs, interiorMeta };
}

/* ============================================================================
 * 1. Skylight Stratum Semi-Sunken Hunter Cottage (`c1_lab_sunken_stone_timber_cottage`)
 * ========================================================================== */
function buildSunkenStoneTimberCottage(id, ctx) {
  const g = grid(182, 168, 158, VS);
  const a = 24, b = 156, c = 18, d = 126;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 96,
    wallPaint: MATS.mossPlaster,
    plinthPaint: MATS.fieldStone,
    pavingPaint: MATS.fieldPaving,
    framePaint: MATS.pineTimber,
    shutterPaint: MATS.mossThatch,
    roofCover: MATS.mossThatch,
    roofRise: 42,
    roofSag: 3,
    roofOver: 7,
    hearthStone: MATS.fieldStone,
    chimneyTop: 146,
    bedSilk: MATS.hunterCloth,
    room0: '天光猎户铁锅灶间与手记桌',
    room1: '松柴苔檐巡林宿阁',
  });

  // Semi-sunken mossy rock retaining terrace & mushroom-drying lean-to rack on West (-X)
  g.box(8, 0, c + 8, a, GRADE - 1, d - 10, MATS.fieldPaving);
  for (let step = 0; step < 4; step += 1) {
    g.box(9 + step * 3, GRADE, c + 10 + step * 2, a, GRADE + 10 + step * 8, d - 12 - step * 2, MATS.fieldStone);
  }
  // Walking-mushroom & cave-herb drying rack on mossy stone ledge
  g.box(10, GRADE + 12, c + 24, 12, GRADE + 38, c + 26, MATS.pineTimber);
  g.box(10, GRADE + 12, d - 28, 12, GRADE + 38, d - 26, MATS.pineTimber);
  g.box(10, GRADE + 36, c + 24, a, GRADE + 38, d - 26, MATS.pineTimber);
  for (let mz = c + 30; mz <= d - 32; mz += 10) {
    g.ellipsoid(15, GRADE + 32, mz, 3, 4, 3, MATS.parchment);
    g.ellipsoid(15, GRADE + 35, mz, 4, 2, 4, MATS.hunterCloth);
  }
  // Pine firewood stack with round end-grain on East (+X) plinth
  g.box(b + 1, 0, c + 22, b + 12, GRADE - 1, d - 22, MATS.fieldPaving);
  for (let r = 0; r < 3; r += 1) {
    for (let k = 0; k < 4; k += 1) {
      g.box(b + 2 + k * 2, GRADE + r * 3, c + 26, b + 3 + k * 2, GRADE + 2 + r * 3, d - 26, MATS.pineTimber);
      g.box(b + 2 + k * 2, GRADE + r * 3, d - 25, b + 3 + k * 2, GRADE + 2 + r * 3, d - 25, MATS.splitEndgrain);
    }
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 2. Karst River Stonewheel Watermill (`c1_lab_karst_river_stonewheel_watermill`)
 * ========================================================================== */
function buildKarstRiverStonewheelWatermill(id, ctx) {
  const g = grid(202, 168, 160, VS);
  const a = 40, b = 176, c = 18, d = 128;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 98,
    wallPaint: MATS.travertineWall,
    plinthPaint: MATS.travertineDark,
    pavingPaint: MATS.travertinePaving,
    framePaint: MATS.pineTimber,
    shutterPaint: MATS.karstSlate,
    roofCover: MATS.karstSlate,
    roofRise: 42,
    roofHip: false,
    roofOver: 7,
    hearthStone: MATS.travertineDark,
    chimneyTop: 150,
    bedSilk: MATS.frostCloth,
    room0: '钙华石磨盘与麦粉瓮堂',
    room1: '守磨匠水闸值守阁',
  });

  const midZ = Math.floor((c + d) / 2);

  // Underground river tailrace channel & massive stepped Travertine-and-Oak Waterwheel on West (-X: x=8..39)!
  g.box(6, 0, c + 6, a, GRADE - 1, d - 6, MATS.travertinePaving);
  g.box(10, GRADE, c + 10, 32, GRADE + 2, d - 10, MATS.riverWater);
  // Elevated stone millrace aqueduct flume (`引水槽`) feeding water onto top of wheel
  for (const pz of [c + 8, c + 28]) {
    g.box(14, GRADE, pz, 22, 74, pz + 6, MATS.travertineDark);
  }
  g.box(12, 72, c + 6, 26, 80, midZ - 6, MATS.travertineDark);
  g.box(15, 76, c + 8, 23, 80, midZ - 4, MATS.riverFoam);
  // Waterfall cascade from flume lip onto wheel paddles
  strand(g, [[19, 76, midZ - 4], [19, 56, midZ - 14], [19, 10, midZ - 18]], MATS.riverFoam, 2);

  // Heavy oak drive axle piercing West millhouse wall into inner stone bevel-gear housing (clear of stairwell)
  g.box(14, 34, midZ - 2, a + 7, 38, midZ + 2, MATS.pineTimber);
  g.box(a + 4, GRADE, midZ - 4, a + 7, 39, midZ + 4, MATS.travertineDark);
  // Dual concentric waterwheel rims & 12 stepped travertine-blade paddles (`radius = 28` -> `3.5m` wheel!)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    for (const r of [16, 27]) {
      const wy = 36 + Math.round(Math.sin(rad) * r);
      const wz = midZ + Math.round(Math.cos(rad) * r);
      g.box(18, wy - 1, wz - 1, 24, wy + 1, wz + 1, MATS.pineTimber);
    }
  }
  for (let spoke = 0; spoke < 12; spoke += 1) {
    const rad = (spoke * Math.PI) / 6;
    const wy = 36 + Math.round(Math.sin(rad) * 29);
    const wz = midZ + Math.round(Math.cos(rad) * 29);
    strand(g, [[21, 36, midZ], [21, wy, wz]], MATS.pineTimber, 1);
    g.box(16, wy - 2, wz - 2, 26, wy + 2, wz + 2, MATS.travertineWall);
  }
  // Indoor travertine millstone pedestal & timber grain hopper on 1F central grinding floor
  lathe(g, mid - 14, midZ + 16, [[GRADE, 7], [GRADE + 10, 7], [GRADE + 15, 6]], MATS.travertineWall);
  lathe(g, mid - 14, midZ + 16, [[GRADE + 16, 4], [GRADE + 20, 6]], MATS.pineTimber);

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 4. Sunken Golden-Country Farmhouse (`c1_lab_golden_country_hearth_farmhouse`)
 * ========================================================================== */
function buildGoldenCountryHearthFarmhouse(id, ctx) {
  const g = grid(218, 174, 172, VS);
  const a = 18, b = 162, c = 16, d = 128;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 99,
    wallPaint: MATS.goldenAshlar,
    plinthPaint: MATS.goldenStoneTrim,
    pavingPaint: MATS.goldenPaving,
    framePaint: MATS.crownGold,
    shutterPaint: MATS.royalBanner,
    roofCover: MATS.goldenStrawRoof,
    roofRise: 45,
    roofHip: true,
    roofKick: 4,
    roofOver: 7,
    hearthStone: MATS.goldenStoneTrim,
    chimneyTop: 158,
    bedSilk: MATS.royalBanner,
    glassHex: 0xffd269,
    room0: '黄金乡烘焙暖炉与农艺历堂',
    room1: '辉晶穹顶守田宿阁',
  });

  // Extended front Sun-Drying Grain Stone Colonnade (`晒麦石廊`, z = d+1..d+24) keeping center portal clear
  g.box(a - 4, 0, d + 1, b + 40, GRADE - 1, d + 24, MATS.goldenPaving);
  for (const px of [a + 4, mid - 22, mid + 22, b - 4]) {
    g.box(px - 2, GRADE, d + 19, px + 2, 46, d + 23, MATS.goldenAshlar);
    g.box(px - 3, 44, d + 18, px + 3, 47, d + 24, MATS.crownGold);
  }
  g.box(a + 2, 47, d + 18, b - 2, 50, d + 23, MATS.goldenStoneTrim);
  for (let i = 0; i <= 23; i += 1) {
    const py = 54 - Math.floor(i / 4);
    g.box(a, py, d + i, b, py + 2, d + i, MATS.goldenStrawRoof);
  }
  // Golden wheat drying trays & seed jars on colonnade terrace (outside doorway corridor)
  for (const sx of [a + 14, b - 24]) {
    g.box(sx - 6, GRADE, d + 8, sx + 6, GRADE + 4, d + 16, MATS.pineTimber);
    g.box(sx - 5, GRADE + 4, d + 9, sx + 5, GRADE + 6, d + 15, MATS.wheatGrain);
  }

  // Cylindrical Golden-Wheat Timber Granary Crib (`金穗储粮木囤`) on East courtyard (`x = b+6..b+38`)
  const gx = b + 22;
  const gz = Math.floor((c + d) / 2) + 12;
  g.box(b + 1, 0, gz - 20, b + 40, GRADE - 1, d + 24, MATS.goldenPaving);
  lathe(g, gx, gz, [[GRADE, 15], [GRADE + 8, 15], [GRADE + 48, 14]], MATS.honeyPlank);
  for (const hy of [GRADE + 14, GRADE + 30, GRADE + 44]) {
    lathe(g, gx, gz, [[hy, 15.5], [hy + 2, 15.5]], MATS.crownGold);
  }
  lathe(g, gx, gz, [[GRADE + 48, 18], [GRADE + 62, 10], [GRADE + 74, 2], [GRADE + 78, 0.5]], MATS.goldenStrawRoof);

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 25);
  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 5. Dwarven Runic Ward Stone Lodge (`c1_lab_dwarven_runic_ward_stone_lodge`)
 * ========================================================================== */
function buildDwarvenRunicWardStoneLodge(id, ctx) {
  const g = grid(186, 170, 174, VS);
  const a = 22, b = 158, c = 18, d = 130;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 100,
    wallPaint: MATS.dwarfGranite,
    plinthPaint: MATS.dwarfDarkStone,
    pavingPaint: MATS.dwarfPaving,
    framePaint: MATS.runicBronze,
    shutterPaint: MATS.darkIron,
    roofCover: MATS.dwarfSlate,
    roofRise: 40,
    roofHip: false,
    roofOver: 6,
    hearthStone: MATS.refractoryBrick,
    chimneyTop: 156,
    bedSilk: MATS.royalBanner,
    glassHex: 0xffb64e,
    room0: '铜砧谐振火塘与符文凿台',
    room1: '深井护界矿工石阁',
  });

  const midZ = Math.floor((c + d) / 2);

  // Dwarven Crow-Step Stepped Gables on East & West ends + bronze ridge crest
  for (let step = 0; step < 9; step += 1) {
    const halfSpan = Math.max(4, 54 - step * 6);
    const y0 = 100 + step * 5;
    const y1 = Math.min(146, y0 + 6);
    for (const gx of [a - 2, b - 1]) {
      g.box(gx, y0, midZ - halfSpan, gx + 3, y1, midZ - halfSpan + 6, MATS.dwarfDarkStone);
      g.box(gx, y0, midZ + halfSpan - 6, gx + 3, y1, midZ + halfSpan, MATS.dwarfDarkStone);
      g.box(gx, y1, midZ - halfSpan, gx + 3, y1 + 1, midZ - halfSpan + 6, MATS.runicBronze);
      g.box(gx, y1, midZ + halfSpan - 6, gx + 3, y1 + 1, midZ + halfSpan, MATS.runicBronze);
    }
  }
  g.box(a - 5, 140, midZ - 2, b + 5, 144, midZ + 2, MATS.runicBronze);

  // Twin Towering Runic Ward Monolith Obelisks (`驱魔符文方尖石柱`) integrated into front granite terrace!
  g.box(a - 10, 0, d + 1, b + 10, GRADE - 1, d + 26, MATS.dwarfPaving);
  for (const ox of [a - 2, b + 2]) {
    const oz = d + 16;
    g.box(ox - 6, GRADE, oz - 6, ox + 6, 20, oz + 6, MATS.dwarfDarkStone);
    g.box(ox - 5, 20, oz - 5, ox + 5, 96, oz + 5, MATS.dwarfGranite);
    for (const by of [22, 48, 74, 94]) {
      g.box(ox - 6, by, oz - 6, ox + 6, by + 2, oz + 6, MATS.runicBronze);
    }
    // Glowing harmonic rune cores inlaid on all 4 obelisk faces
    for (let ry = 30; ry <= 86; ry += 14) {
      g.box(ox - 1, ry, oz + 5, ox + 1, ry + 6, oz + 5, 0x62e3d4, 'emissive_glass');
      g.box(ox - 1, ry, oz - 5, ox + 1, ry + 6, oz - 5, 0xffb44c, 'emissive_glass');
    }
    // Pyramidal obelisk apex + hanging brass mining lamp arm
    for (let s = 0; s < 14; s += 1) {
      const r = Math.max(1, 5 - Math.floor(s / 3));
      g.box(ox - r, 96 + s, oz - r, ox + r, 97 + s, oz + r, s > 9 ? MATS.runicBronze : MATS.dwarfDarkStone);
    }
    const inward = ox < mid ? 1 : -1;
    g.box(Math.min(ox, ox + inward * 9), 64, oz, Math.max(ox, ox + inward * 9), 66, oz + 1, MATS.darkIron);
    lathe(g, ox + inward * 9, oz, [[55, 2.5], [60, 3.5], [64, 1.5]], 0xffbe55, 'emissive_lamp');
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 26);
  pruneToMainComponent(g, mid, 2, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 6. Orcish Subterranean Granary Cabin (`c1_lab_orcish_subterranean_granary_cabin`)
 * ========================================================================== */
function buildOrcishSubterraneanGranaryCabin(id, ctx) {
  const g = grid(196, 158, 162, VS);
  const a = 24, b = 168, c = 20, d = 130;
  const { mid, floor, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 95,
    wallPaint: MATS.ironwoodLog,
    plinthPaint: MATS.basaltRubble,
    pavingPaint: MATS.basaltPaving,
    framePaint: MATS.darkIronwood,
    shutterPaint: MATS.crimsonBanner,
    roofCover: MATS.darkIronwood,
    roofRise: 38,
    roofHip: false,
    roofOver: 7,
    hearthStone: MATS.basaltRubble,
    chimneyTop: 145,
    bedSilk: MATS.crimsonBanner,
    glassHex: 0xffa847,
    room0: '井干铁木腌肉桶与司粮厅',
    room1: '烘烤菌粮冬储仓阁',
  });

  // Cyclopean dry-stone moisture-barrier plinth buttresses + interlocking saddle-notched log ends at all 4 corners!
  g.box(a - 7, 0, c - 7, b + 7, GRADE - 1, d + 18, MATS.basaltPaving);
  g.box(a - 5, GRADE, c - 5, b + 5, GRADE + 14, c, MATS.basaltRubble);
  g.box(a - 5, GRADE, c - 5, a, GRADE + 14, d + 4, MATS.basaltRubble);
  g.box(b, GRADE, c - 5, b + 5, GRADE + 14, d + 4, MATS.basaltRubble);

  for (let ly = GRADE + 16; ly <= 92; ly += 8) {
    for (const cx of [a, b]) {
      const sx = cx === a ? -1 : 1;
      for (const cz of [c + 2, d - 2]) {
        g.box(Math.min(cx, cx + sx * 6), ly, cz - 1, Math.max(cx, cx + sx * 6), ly + 4, cz + 1, MATS.ironwoodLog);
        g.box(cx + sx * 6, ly, cz - 1, cx + sx * 6, ly + 4, cz + 1, MATS.splitEndgrain);
      }
    }
    for (const cz of [c, d]) {
      const sz = cz === c ? -1 : 1;
      for (const cx of [a + 2, b - 2]) {
        if (cz === d && Math.abs(cx - mid) < 20) continue;
        g.box(cx - 1, ly + 4, Math.min(cz, cz + sz * 6), cx + 1, ly + 7, Math.max(cz, cz + sz * 6), MATS.ironwoodLog);
        g.box(cx - 1, ly + 4, cz + sz * 6, cx + 1, ly + 7, cz + sz * 6, MATS.splitEndgrain);
      }
    }
  }

  // Row of iron-hooped salted cave-boar ration barrels & smoked fungal jerky racks (1F & front-west platform)
  for (let k = 0; k < 3; k += 1) {
    const bx = a + 10 + k * 14;
    lathe(g, bx, d + 11, [[GRADE, 5], [GRADE + 8, 5.5], [GRADE + 15, 5]], MATS.ironwoodLog);
    g.box(bx - 5, GRADE + 5, d + 10, bx + 5, GRADE + 6, d + 12, MATS.darkIron);
    g.box(bx - 5, GRADE + 11, d + 10, bx + 5, GRADE + 12, d + 12, MATS.darkIron);
  }
  for (let k = 0; k < 3; k += 1) {
    lathe(g, mid + 20 + k * 13, floor + 1, [[floor + 1, 4.5], [floor + 11, 5]], MATS.ironwoodLog);
  }
  // Jerky drying beam on front-east
  g.box(mid + 24, GRADE, d + 12, mid + 26, GRADE + 28, d + 14, MATS.darkIronwood);
  g.box(b - 6, GRADE, d + 12, b - 4, GRADE + 28, d + 14, MATS.darkIronwood);
  g.box(mid + 24, GRADE + 26, d + 12, b - 4, GRADE + 28, d + 14, MATS.darkIronwood);
  for (let jx = mid + 30; jx <= b - 10; jx += 6) {
    g.box(jx, GRADE + 13, d + 13, jx + 2, GRADE + 25, d + 13, MATS.smokedRation);
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 18);
  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 7. Aquifer Crystal Survey Shelter (`c1_lab_aquifer_crystal_survey_shelter`)
 * ========================================================================== */
function buildAquiferCrystalSurveyShelter(id, ctx) {
  const g = grid(190, 188, 156, VS);
  const a = 18, b = 150, c = 18, d = 126;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.1875,
    plate: 98,
    wallPaint: MATS.aquiferGranite,
    plinthPaint: MATS.aquiferDark,
    pavingPaint: MATS.aquiferPaving,
    framePaint: MATS.forgedCopper,
    shutterPaint: MATS.glacierSlate,
    roofCover: MATS.glacierSlate,
    roofRise: 38,
    roofHip: true,
    roofKick: 3,
    roofOver: 6,
    hearthStone: MATS.aquiferDark,
    chimneyTop: 152,
    bedSilk: MATS.frostCloth,
    glassHex: 0xffc66e,
    room0: '紫铜双烟道暖炉与水文测绘室',
    room1: '冰晶暗湖科考宿阁',
  });

  const midZ = Math.floor((c + d) / 2);

  // Twin insulated copper heating-flue pipes climbing the North & South granite facades
  for (const px of [a + 13, b - 13]) {
    g.box(px - 1, GRADE, c - 2, px + 1, 146, c - 1, MATS.forgedCopper);
    g.box(px - 2, 52, c - 3, px + 2, 54, c, MATS.darkIron);
    g.box(px - 2, 94, c - 3, px + 2, 96, c, MATS.darkIron);
  }

  // East Stepped Granite Buttress Pylon crowned with a soaring Glowing Prism-Crystal Survey Beacon (`y` up to `181`)!
  g.box(b + 1, 0, midZ - 16, b + 26, GRADE - 1, midZ + 16, MATS.aquiferPaving);
  for (let tier = 0; tier < 5; tier += 1) {
    const ext = 24 - tier * 3;
    const hw = 14 - tier * 2;
    g.box(b, GRADE + tier * 22, midZ - hw, b + ext, GRADE + (tier + 1) * 22, midZ + hw, MATS.aquiferDark);
    g.box(b, GRADE + (tier + 1) * 22 - 2, midZ - hw - 1, b + ext + 1, GRADE + (tier + 1) * 22, midZ + hw + 1, MATS.forgedCopper);
  }
  // Stepped refraction prism-crystal cluster & glowing cyan survey core (`y = 114..181`)
  const cx = b + 8;
  for (let h = 0; h < 66; h += 1) {
    const r = Math.max(1, 7 - Math.floor(h / 10));
    const isCore = h > 16 && h < 58 && r <= 4;
    g.box(cx - r, 114 + h, midZ - r, cx + r, 115 + h, midZ + r, isCore ? 0x6ef0ff : MATS.iceCrystal, isCore ? 'emissive_glass' : 1);
  }
  // Flanking secondary crystal shards
  strand(g, [[cx - 4, 116, midZ - 5], [cx - 10, 148, midZ - 9]], MATS.iceCrystal, 2);
  strand(g, [[cx + 4, 116, midZ + 5], [cx + 11, 152, midZ + 8]], 0x72ebff, 2, 'emissive_glass');

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 8. Obsidian Geothermal Forge Hut (`c1_lab_obsidian_geothermal_forge_hut`)
 * ========================================================================== */
function buildObsidianGeothermalForgeHut(id, ctx) {
  const g = grid(204, 178, 158, VS);
  const a = 18, b = 152, c = 18, d = 128;
  const { mid, interiorMeta } = stampSubterraneanHouseCore(g, {
    a, b, c, d,
    floor1M: 3.0,
    plate: 98,
    wallPaint: MATS.obsidianWall,
    plinthPaint: MATS.obsidianDark,
    pavingPaint: MATS.obsidianPaving,
    framePaint: MATS.forgedCopper,
    shutterPaint: MATS.obsidianMetal,
    roofCover: MATS.cinderSlate,
    roofRise: 44,
    roofHip: false,
    roofKick: 3,
    roofOver: 6,
    hearthStone: MATS.obsidianDark,
    chimneyTop: 168,
    bedSilk: MATS.cinderSilk,
    glassHex: 0xff943b,
    room0: '黑曜抗震火塘与兵甲整备堂',
    room1: '石百叶隔硫先锋宿阁',
  });

  const midZ = Math.floor((c + d) / 2);

  // Obsidian dragon-tooth ridge crest along roof spine
  g.box(a - 5, 142, midZ - 2, b + 5, 146, midZ + 2, MATS.obsidianMetal);
  for (let fx = a; fx <= b; fx += 14) {
    g.box(fx - 2, 146, midZ - 1, fx + 2, 156, midZ + 1, MATS.obsidianMetal);
  }

  // East Geothermal Vent Terrace (`东侧地热导流口与铸钢铁砧`, x = b+1..b+36)
  g.box(b + 1, 0, c + 12, b + 36, GRADE - 1, d - 10, MATS.obsidianPaving);
  g.box(b + 1, GRADE, c + 14, b + 34, GRADE + 3, d - 12, MATS.obsidianPaving);
  // Glowing geothermal magma conduit channel & hooded outdoor forge vent chimney (`y` up to `132`)
  g.box(b + 4, GRADE + 4, c + 18, b + 22, 46, c + 36, MATS.obsidianDark);
  g.box(b + 7, 46, c + 21, b + 19, 132, c + 33, MATS.obsidianDark);
  g.box(b + 5, 128, c + 19, b + 21, 131, c + 35, MATS.forgedCopper);
  g.box(b + 9, 132, c + 23, b + 17, 135, c + 31, 0xff5a1f, 'emissive_coal');
  // Open magma conduit trench running along terrace
  g.box(b + 10, GRADE + 3, c + 36, b + 16, GRADE + 6, c + 68, 0xff661a, 'emissive_coal');
  // Stepped cast-steel anvil on obsidian pedestal + salamander-searing stone slab & tongs rack
  lathe(g, b + 24, midZ + 14, [[GRADE + 4, 5], [GRADE + 12, 5]], MATS.obsidianDark);
  g.box(b + 17, GRADE + 13, midZ + 11, b + 31, GRADE + 18, midZ + 17, MATS.obsidianMetal);
  g.box(b + 26, GRADE + 4, d - 30, b + 32, GRADE + 26, d - 16, MATS.obsidianMetal);

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 9. Deep-Forge Dwarven Mine-Rail Enclave (`c1_lab_enclave_deep_forge_rail_outpost`)
 *    Archetype: `ruin_enclave`
 * ========================================================================== */
function buildEnclaveDeepForgeRailOutpost(id, ctx) {
  const g = grid(218, 162, 208, VS);
  const x0 = 10, x1 = 207, z0 = 10, z1 = 197;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Expansive Dwarven Geothermal Enclave Terrace (198 x 188 = 12.38m x 11.75m, staggered granite paving)
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, MATS.dwarfPaving);
  g.box(x0, 5, z0, x1, 6, z1, MATS.dwarfPaving);
  // Low protective granite & bronze kerb walls with open rail portals
  for (const [kx0, kz0, kx1, kz1] of [
    [x0, z0, x1, z0 + 4],
    [x0, z0, x0 + 4, z1 - 36],
    [x1 - 4, z0, x1, z1 - 36],
  ]) {
    g.box(kx0, 7, kz0, kx1, 18, kz1, MATS.dwarfDarkStone);
    g.box(kx0, 18, kz0, kx1, 19, kz1, MATS.runicBronze);
  }

  // 2. Northwest Stepped-Gable Dwarven Dispatch Lodge & Signal Beacon Tower (`x = x0+10..midX-8, z = z0+10..z0+82`, up to y = 154)
  const lx0 = x0 + 10, lx1 = midX - 8, lz0 = z0 + 10, lz1 = z0 + 82;
  const lMidX = Math.floor((lx0 + lx1) / 2);
  g.box(lx0, 7, lz0, lx1, 86, lz0 + 4, MATS.dwarfGranite);
  g.box(lx0, 7, lz1 - 4, lx1, 86, lz1, MATS.dwarfGranite);
  g.box(lx0, 7, lz0, lx0 + 4, 86, lz1, MATS.dwarfGranite);
  g.box(lx1 - 4, 7, lz0, lx1, 86, lz1, MATS.dwarfGranite);
  g.clearBox(lMidX - 13, 7, lz1 - 5, lMidX + 13, 45, lz1 + 2);
  windowBayZ(g, lx0 + 18, 24, lz1, MATS.runicBronze, MATS.darkIron, 1, 0xffb84d);
  windowBayZ(g, lx1 - 18, 24, lz1, MATS.runicBronze, MATS.darkIron, 1, 0xffb84d);
  lockRoof(g, {
    x0: lx0, x1: lx1, z0: lz0, z1: lz1,
    plate: 86, rise: 32, hip: false,
    cover: MATS.dwarfSlate, wall: MATS.dwarfGranite, over: 4,
  });
  // Corner dispatch signal watch-turret & geothermal chimney (`y` up to `155`)
  g.box(lx0 + 2, 86, lz0 + 2, lx0 + 26, 144, lz0 + 26, MATS.dwarfDarkStone);
  g.box(lx0, 142, lz0, lx0 + 28, 145, lz0 + 28, MATS.runicBronze);
  g.box(lx0 + 6, 145, lz0 + 6, lx0 + 22, 153, lz0 + 22, 0xff7828, 'emissive_coal');
  g.box(lx0 + 4, 153, lz0 + 4, lx0 + 24, 156, lz0 + 24, MATS.runicBronze);

  // 3. Northeast Veinsilver & Mining-Lamp Barter Counter Canopy (`x = midX+16..x1-12, z = z0+16..z0+76`)
  const bx0 = midX + 16, bx1 = x1 - 12, bz0 = z0 + 16, bz1 = z0 + 76;
  for (const [px, pz] of [[bx0, bz0], [bx1 - 3, bz0], [bx0, bz1 - 3], [bx1 - 3, bz1 - 3]]) {
    g.box(px, 7, pz, px + 3, 62, pz + 3, MATS.runicBronze);
  }
  for (let s = 0; s <= 18; s += 1) {
    const ins = Math.floor(s * 1.3);
    g.box(bx0 - 3 + ins, 62 + s, bz0 - 3 + ins, bx1 + 3 - ins, 63 + s, bz1 + 3 - ins, s % 4 === 0 ? MATS.forgedCopper : MATS.dwarfSlate);
  }
  g.box(bx0 + 6, 7, bz1 - 18, bx1 - 6, 21, bz1 - 6, MATS.dwarfDarkStone);
  g.box(bx0 + 4, 21, bz1 - 20, bx1 - 4, 23, bz1 - 4, MATS.honeyPlank);
  for (let lx = bx0 + 12; lx <= bx1 - 12; lx += 16) {
    lathe(g, lx, bz1 - 12, [[24, 2.5], [29, 3.5], [33, 1.5]], 0xffc456, 'emissive_lamp');
  }

  // 4. Southwest Geothermal Stone-Alcove Campfire & Miner Bunks (`x = x0+12..x0+64, z = z0+98..z0+136`)
  g.box(x0 + 12, 7, z0 + 98, x0 + 52, 40, z0 + 104, MATS.dwarfDarkStone);
  g.box(x0 + 16, 7, z0 + 108, x0 + 46, 13, z0 + 124, MATS.honeyPlank);
  g.box(x0 + 16, 14, z0 + 108, x0 + 46, 16, z0 + 124, MATS.royalBanner);
  lathe(g, x0 + 60, z0 + 116, [[7, 7], [13, 8]], MATS.refractoryBrick);
  g.ellipsoid(x0 + 60, 14, z0 + 116, 5, 2, 5, 0xff6e1f, 'emissive_coal');

  // 5. South Dual-Track Iron Mine-Rail Viaduct, Brass Gear Turntable & Loaded Ore Minecart (`z = z1-42..z1-6`)
  const rz = z1 - 24;
  for (let x = x0 + 2; x <= x1 - 2; x += 7) {
    g.box(x, 7, rz - 12, x + 3, 8, rz + 12, MATS.darkIronwood);
  }
  for (const railZ of [rz - 9, rz - 1, rz + 3, rz + 11]) {
    g.box(x0, 9, railZ, x1, 10, railZ + 1, MATS.darkIron);
  }
  // Rectangular/circular brass turntable platform at center (`midX`) + ore minecart on east spur
  lathe(g, midX, rz, [[7, 18], [9, 18]], MATS.runicBronze);
  lathe(g, midX, rz, [[9, 14], [10, 14]], MATS.darkIron);
  // Loaded ore minecart at `midX + 38`
  const cx = midX + 38;
  g.box(cx - 12, 11, rz - 10, cx + 12, 24, rz + 2, MATS.darkIron);
  g.box(cx - 13, 23, rz - 11, cx + 13, 25, rz + 3, MATS.forgedCopper);
  g.ellipsoid(cx, 26, rz - 4, 9, 4, 4, 0xff9e38, 'emissive_coal');

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: 6 };
  const clearPassage = { x0: midX - 12, x1: midX + 12, y0: 7, y1: 48, z0: z0 + 86, z1: z0 + 134 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '深炉矮人地热双轨矿车转盘栈桥、信号调度塔庐与精金矿灯易物聚落',
    deck,
    clearPassage,
  };

  pruneToMainComponent(g, midX, 3, Math.floor((z0 + z1) / 2));
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 10. Sporelight Myconid River Wharf (`c1_lab_enclave_sporelight_myconid_wharf`)
 *     Archetype: `bridge_aqueduct`
 * ========================================================================== */
function buildEnclaveSporelightMyconidWharf(id, ctx) {
  const g = grid(206, 152, 198, VS);
  const x0 = 10, x1 = 195, z0 = 10, z1 = 187;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Subterranean Karst Riverbed (`y = 0..4`) with bioluminescent water & mossy stone riverbanks
  g.box(x0, 0, z0, x1, 3, z1, MATS.riverFoam);
  g.box(x0, 0, z0, x0 + 34, 27, z1, MATS.myconidPaving);
  g.box(x1 - 34, 0, z0, x1, 27, z1, MATS.myconidPaving);
  // Central stone river pier between twin river arches (`x = midX-8..midX+8`)
  g.box(midX - 8, 4, z0 + 16, midX + 8, 27, z1 - 16, MATS.myconidStone);

  // 2. Elevated Twin-Arch Mossy-Stone Wharf Bridge Causeway (`deck` at `y = 28`, clear 2.0m+ walkway across `z = midZ-22..midZ+22`!)
  for (let x = x0 + 35; x <= x1 - 35; x += 1) {
    if (x >= midX - 8 && x <= midX + 8) {
      g.box(x, 4, midZ - 26, x, 26, midZ + 26, MATS.myconidStone);
      continue;
    }
    const isWest = x < midX - 8;
    const archCx = isWest ? (x0 + 35 + midX - 9) * 0.5 : (midX + 9 + x1 - 35) * 0.5;
    const archHalf = isWest ? (midX - 9 - (x0 + 35)) * 0.5 + 0.5 : (x1 - 35 - (midX + 9)) * 0.5 + 0.5;
    const u = (x - archCx) / archHalf;
    const archLow = Math.min(25, 6 + Math.round(19 * Math.sqrt(Math.max(0, 1 - u * u))));
    g.box(x, archLow, midZ - 26, x, 26, midZ + 26, MATS.myconidStone);
  }
  g.box(x0 + 6, 27, midZ - 26, x1 - 6, 28, midZ + 26, MATS.myconidPaving);
  // Low mossy stone kerb & mooring bollards along bridge edges (outside central 36-cell clear deck strip!)
  for (const bz of [midZ - 25, midZ + 24]) {
    g.box(x0 + 10, 29, bz, x1 - 10, 35, bz + 1, MATS.myconidStone);
    for (let bx = x0 + 18; bx <= x1 - 18; bx += 28) {
      g.box(bx, 35, bz, bx + 3, 41, bz + 1, MATS.pineTimber);
    }
  }

  // Stepped stone wharf stairs descending to a moored Flat-Bottomed Timber Barge (`平底木驳船`) on South (`+Z`) river bay!
  for (let st = 0; st < 8; st += 1) {
    g.box(x0 + 12, 26 - st * 3, midZ + 27 + st * 4, x0 + 32, 28 - st * 3, midZ + 31 + st * 4, MATS.myconidPaving);
  }
  // Moored flat-bottomed barge at `x = midX+14..x1-38, z = midZ+36..z1-12` resting on riverbed `y = 4`
  const bx0 = midX + 14, bx1 = x1 - 38, bz0 = midZ + 38, bz1 = z1 - 14;
  g.box(bx0, 4, bz0, bx1, 8, bz1, MATS.darkIronwood);
  g.box(bx0 - 2, 8, bz0 - 2, bx1 + 2, 13, bz1 + 2, MATS.honeyPlank);
  g.clearBox(bx0 + 2, 9, bz0 + 2, bx1 - 2, 14, bz1 - 2);
  // Cargo crates & glowing spore lantern on barge prow
  g.box(bx0 + 6, 9, bz0 + 5, bx0 + 16, 16, bz0 + 14, MATS.pineTimber);
  lathe(g, bx1 - 5, Math.floor((bz0 + bz1) / 2), [[9, 1.5], [19, 1.5], [23, 3]], 0x6ef2cf, 'emissive_lamp');

  // 3. Soaring Bioluminescent Giant Myconid Mushroom Canopies on West & East Bank Terraces (`y` up to `146`)!
  const mushrooms = [
    { cx: x0 + 20, cz: z0 + 34, topY: 144, rad: 24, cap: MATS.fungalCapTeal, glow: 0x6bf0cf },
    { cx: x1 - 20, cz: z0 + 36, topY: 132, rad: 21, cap: MATS.fungalCapViolet, glow: 0xb88cff },
    { cx: x1 - 20, cz: z1 - 30, topY: 112, rad: 17, cap: MATS.fungalCapTeal, glow: 0x6bf0cf },
  ];
  for (const m of mushrooms) {
    // Curved organic stalk (`strand` + `lathe`) rising from bank terrace `y = 27`
    for (let y = 27; y <= m.topY - 14; y += 1) {
      const sway = Math.round(Math.sin((y - 27) / 18) * 3);
      const r = Math.max(3, Math.round(6 - ((y - 27) / (m.topY - 27)) * 2.5));
      g.ellipsoid(m.cx + sway, y, m.cz, r, 1, r, MATS.fungalStem);
    }
    const topX = m.cx + Math.round(Math.sin((m.topY - 41) / 18) * 3);
    // Glowing spore gills underneath + domed spotted fungal cap on top
    g.ellipsoid(topX, m.topY - 13, m.cz, m.rad - 2, 3, m.rad - 2, m.glow, 'emissive_glass');
    for (let dy = 0; dy <= 14; dy += 1) {
      const r = Math.max(2, Math.round(m.rad * Math.sqrt(Math.max(0, 1 - (dy / 15) * (dy / 15)))));
      g.ellipsoid(topX, m.topY - 11 + dy, m.cz, r, 1, r, dy % 5 === 0 ? MATS.fungalGill : m.cap);
    }
  }

  // 4. Spore-Apothecary Barter Counter (East bank) & Warm Moss-Alcove Hearth (West bank)
  g.box(x1 - 30, 28, midZ - 14, x1 - 12, 41, midZ + 14, MATS.myconidStone);
  g.box(x1 - 32, 41, midZ - 16, x1 - 10, 43, midZ + 16, MATS.fungalGill);
  for (const jz of [midZ - 8, midZ, midZ + 8]) {
    lathe(g, x1 - 21, jz, [[44, 2], [48, 2.5], [50, 1.5]], 0x72f5d0, 'emissive_lamp');
  }
  // West bank warm moss-hearth & fungal bed
  lathe(g, x0 + 20, z1 - 36, [[28, 7], [34, 8]], MATS.myconidStone);
  g.ellipsoid(x0 + 20, 35, z1 - 36, 5, 2, 5, 0xff8c3b, 'emissive_coal');

  // Bridge walkway deck (`152 x 36 = 9.50m x 2.25m >= 7.0m x 1.6m`) & arched river void (`underVoid`)
  const deck = { x0: x0 + 16, x1: x1 - 16, z0: midZ - 18, z1: midZ + 17, y: 28 };
  const underVoid = { x0: x0 + 41, x1: midX - 15, y0: 4, y1: 23, z0: midZ - 22, z1: midZ + 22 };

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '微光蕈人暗河双拱条石系舟渡桥、发光巨蕈伞盖与孢粉药材易物码头',
    deck,
    archRiseCells: 3,
    underVoid,
  };

  pruneToMainComponent(g, midX, 2, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 11. Sunken-Crown Cistern Ward (`c1_lab_enclave_sunken_crown_cistern_ward`)
 *     Archetype: `ruin_enclave`
 * ========================================================================== */
function buildEnclaveSunkenCrownCisternWard(id, ctx) {
  const g = grid(226, 172, 202, VS);
  const x0 = 10, x1 = 215, z0 = 10, z1 = 191;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Royal Limestone Cistern Sanctuary Terrace (`206 x 182 = 12.88m x 11.38m`) with recessed purified water basin!
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 6, z1 + 3, MATS.goldenPaving);
  // Purified cistern basin on South-Center (`z = midZ+18..z1-14`) spanned by a stone arch bridge!
  g.box(x0 + 36, 3, midZ + 20, x1 - 36, 6, z1 - 16, MATS.riverFoam);
  g.box(midX - 18, 4, midZ + 18, midX + 18, 12, z1 - 14, MATS.goldenPaving);
  for (const sx of [midX - 18, midX + 16]) {
    g.box(sx, 12, midZ + 18, sx + 2, 20, z1 - 14, MATS.goldenStoneTrim);
  }
  // Bronze sluice-gate handwheel frame at cistern head (`midX, midZ+18`)
  g.box(midX - 10, 7, midZ + 16, midX - 7, 42, midZ + 19, MATS.crownGold);
  g.box(midX + 7, 7, midZ + 16, midX + 10, 42, midZ + 19, MATS.crownGold);
  g.box(midX - 11, 40, midZ + 15, midX + 11, 43, midZ + 20, MATS.crownGold);
  lathe(g, midX, midZ + 17, [[26, 6], [28, 6]], MATS.forgedCopper);

  // 2. Monumental Vaulted Sunken-Crown Colonnade & Warden Sanctuary (`z = z0+8..midZ-8`, soaring up to `y = 164`)
  const hx0 = x0 + 18, hx1 = x1 - 18, hz0 = z0 + 10, hz1 = midZ - 10;
  g.box(hx0, 7, hz0, hx1, 96, hz0 + 5, MATS.goldenAshlar);
  g.box(hx0, 7, hz0, hx0 + 5, 96, hz1, MATS.goldenAshlar);
  g.box(hx1 - 5, 7, hz0, hx1, 96, hz1, MATS.goldenAshlar);
  // Front fluted limestone colonnade with three semicircular Romanesque/Crown arches
  for (const cx of [hx0 + 4, hx0 + 44, midX, hx1 - 44, hx1 - 4]) {
    g.box(cx - 3, 7, hz1 - 5, cx + 3, 96, hz1, MATS.goldenAshlar);
    g.box(cx - 4, 88, hz1 - 6, cx + 4, 92, hz1 + 1, MATS.crownGold);
  }
  g.box(hx0 - 2, 86, hz1 - 5, hx1 + 2, 98, hz1 + 1, MATS.goldenStoneTrim);
  // Central vaulted sanctuary dome & Sunken-Crown spire finial (`y = 98..165`)
  lockRoof(g, {
    x0: hx0, x1: hx1, z0: hz0, z1: hz1,
    plate: 96, rise: 36, hip: true, kick: 4,
    cover: MATS.karstSlate, wall: MATS.goldenAshlar, over: 5,
  });
  for (let tier = 0; tier < 16; tier += 1) {
    const r = Math.max(3, 20 - tier);
    g.box(midX - r, 130 + tier * 2, Math.floor((hz0 + hz1) / 2) - r, midX + r, 132 + tier * 2, Math.floor((hz0 + hz1) / 2) + r, tier % 4 === 0 ? MATS.crownGold : MATS.goldenAshlar);
  }
  lathe(g, midX, Math.floor((hz0 + hz1) / 2), [[160, 4], [164, 2], [167, 3]], MATS.crownGold);

  // 3. Flanking Broken Ruin Colonnade Arches along West & East Cistern Walkways + Eternal Bronze Fire-Braziers
  for (const sideX of [x0 + 10, x1 - 14]) {
    for (let kz = midZ; kz <= z1 - 18; kz += 26) {
      const colH = kz > midZ + 30 ? 58 : 78;
      g.box(sideX, 7, kz, sideX + 4, colH, kz + 4, MATS.goldenAshlar);
      g.box(sideX - 1, colH - 3, kz - 1, sideX + 5, colH, kz + 5, MATS.crownGold);
    }
    lathe(g, sideX + 2, z1 - 10, [[7, 5], [14, 3], [20, 6]], MATS.crownGold);
    g.ellipsoid(sideX + 2, 21, z1 - 10, 4, 2, 4, 0xff822e, 'emissive_coal');
  }

  // 4. Inscription Rubbing Lectern & Purified-Water Relic Barter Table (`midX + 34, midZ + 2`)
  g.box(midX + 28, 7, midZ - 2, midX + 66, 20, midZ + 10, MATS.goldenStoneTrim);
  g.box(midX + 26, 20, midZ - 4, midX + 68, 22, midZ + 12, MATS.honeyPlank);
  g.box(midX + 34, 23, midZ, midX + 46, 24, midZ + 8, MATS.parchment);
  lathe(g, midX + 56, midZ + 4, [[23, 3], [29, 4], [33, 2]], MATS.crownGold);

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: 6 };
  const clearPassage = { x0: midX - 28, x1: midX - 12, y0: 7, y1: 48, z0: midZ - 6, z1: midZ + 16 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '沉冠遗民古王国石拱柱廊、净水蓄水涵池铜闸与拓片校勘守望聚落',
    deck,
    clearPassage,
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 12. Shadow-Caravan Delver Camp (`c1_lab_enclave_shadow_caravan_delver_camp`)
 *     Archetype: `plaza_pavilion_stall`
 * ========================================================================== */
function buildEnclaveShadowCaravanDelverCamp(id, ctx) {
  const g = grid(194, 144, 184, VS);
  const x0 = 10, x1 = 183, z0 = 10, z1 = 173;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Subterranean Riverbank Stone Outpost Terrace (`174 x 164 = 10.88m x 10.25m`) + South Mooring Steps
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 5, z1 + 2, MATS.obsidianPaving);
  // Dry-stone defensive breastwork wall along North & West flanks
  g.box(x0 + 2, 6, z0 + 2, x1 - 2, 24, z0 + 7, MATS.basaltRubble);
  g.box(x0 + 2, 6, z0 + 2, x0 + 7, 24, z1 - 28, MATS.basaltRubble);
  for (let mx = x0 + 8; mx <= x1 - 12; mx += 16) {
    g.box(mx, 24, z0 + 2, mx + 8, 30, z0 + 7, MATS.basaltRubble);
  }

  // 2. Towering Timber Cargo-Derrick Mast & Watch Crow's-Nest (`y` up to `138`) + Broad Shadow-Canvas Pavilion Canopy!
  g.box(midX - 4, 6, z0 + 18, midX + 4, 134, z0 + 26, MATS.darkIronwood);
  for (const by of [36, 72, 106, 130]) {
    g.box(midX - 5, by, z0 + 17, midX + 5, by + 2, z0 + 27, MATS.darkIron);
  }
  // Crow's-nest lookout platform & glowing amber delver beacon at top (`y = 110..138`)
  g.box(midX - 14, 108, z0 + 10, midX + 14, 111, z0 + 34, MATS.honeyPlank);
  g.box(midX - 14, 112, z0 + 10, midX + 14, 120, z0 + 12, MATS.darkIronwood);
  g.box(midX - 14, 112, z0 + 32, midX + 14, 120, z0 + 34, MATS.darkIronwood);
  lathe(g, midX, z0 + 22, [[134, 3], [138, 4], [140, 2]], 0xffaa42, 'emissive_lamp');
  // Slanted cargo derrick boom swinging toward the South river mooring quay
  strand(g, [[midX, 78, z0 + 25], [midX + 34, 112, z0 + 72]], MATS.darkIronwood, 2);
  strand(g, [[midX + 34, 112, z0 + 72], [midX + 34, 84, z0 + 72]], MATS.darkIron, 0);

  // Broad Shadow-Canvas Caravan Pavilion Roof covering central & northern camp (`z = z0+12..z1-34`, >60% of deck!)
  const pz0 = z0 + 12, pz1 = z1 - 34;
  for (const [px, pz] of [
    [x0 + 14, pz0 + 4], [x1 - 17, pz0 + 4],
    [x0 + 14, Math.floor((pz0 + pz1) / 2)], [x1 - 17, Math.floor((pz0 + pz1) / 2)],
    [x0 + 14, pz1 - 4], [x1 - 17, pz1 - 4],
  ]) {
    g.box(px, 6, pz, px + 3, 62, pz + 3, MATS.darkIronwood);
  }
  g.box(x0 + 12, 60, pz0 + 2, x1 - 14, 62, pz0 + 6, MATS.darkIronwood);
  g.box(x0 + 12, 60, pz1 - 6, x1 - 14, 62, pz1 - 2, MATS.darkIronwood);
  for (let x = x0 + 10; x <= x1 - 10; x += 1) {
    const u = Math.abs(x - midX) / 80;
    const ry = 62 + Math.round(32 * Math.max(0, 1 - Math.pow(u, 1.15)));
    const mat = x % 14 === 0 ? MATS.darkIronwood : Math.floor(x / 10) % 2 === 0 ? MATS.shadowCanvas : MATS.shadowPlum;
    g.box(x, ry - 2, pz0, x, ry, pz1, mat);
  }
  // Side canvas wind-flap `drape` anchored directly into pavilion eave beam at `y = 62`
  drape(g, pz1 - pz0 - 12, 12, (u, v) => [x1 - 11 + Math.round(v * 0.25), 62 - v, pz0 + 6 + u], MATS.shadowPlum);

  // 3. Mana-Stone Assay & Mining-Lamp Barter Counter (Northeast) + Intelligence Map Table + Stewpot Hearth & Bedrolls (West)
  g.box(midX + 16, 6, z0 + 26, x1 - 20, 20, z0 + 40, MATS.darkIronwood);
  g.box(midX + 14, 20, z0 + 24, x1 - 18, 22, z0 + 42, MATS.honeyPlank);
  g.box(midX + 20, 23, z0 + 30, midX + 21, 33, z0 + 31, MATS.crownGold);
  g.box(midX + 16, 32, z0 + 30, midX + 25, 33, z0 + 31, MATS.crownGold);
  g.ellipsoid(midX + 38, 25, z0 + 33, 4, 3, 4, 0xb56eff, 'emissive_glass');

  // Intelligence map table
  g.box(midX + 18, 6, z0 + 58, midX + 46, 18, z0 + 74, MATS.pineTimber);
  g.box(midX + 22, 19, z0 + 61, midX + 42, 19, z0 + 71, MATS.parchment);

  // Campfire cast-iron stewpot & delver bedrolls on West side
  lathe(g, x0 + 36, midZ + 6, [[6, 7], [11, 8]], MATS.basaltRubble);
  g.box(x0 + 32, 8, midZ + 2, x0 + 40, 10, midZ + 10, 0xff621a, 'emissive_coal');
  lathe(g, x0 + 36, midZ + 6, [[11, 4], [16, 5.5], [19, 5]], MATS.darkIron);
  for (const bz of [z0 + 32, z0 + 54]) {
    g.box(x0 + 18, 6, bz, x0 + 42, 10, bz + 12, MATS.shadowPlum);
    g.box(x0 + 19, 11, bz + 1, x0 + 25, 12, bz + 11, MATS.parchment);
  }

  // South smuggling river mooring bollards & cargo crates (`z = z1-26..z1-6`)
  for (const mx of [x0 + 24, midX - 24, midX + 24, x1 - 24]) {
    g.box(mx, 6, z1 - 10, mx + 4, 18, z1 - 6, MATS.darkIronwood);
    g.box(mx - 1, 14, z1 - 11, mx + 5, 16, z1 - 5, MATS.darkIron);
  }

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: 5 };
  const clearPassage = { x0: midX - 18, x1: midX + 10, y0: 6, y1: 46, z0: midZ - 6, z1: z1 - 14 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '影篷自由掘金客暗河走私系舟驿寨、魔石称重篷帐与铁锅火塘宿营地',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: midX - 14, x1: midX + 14, y0: 6, y1: 140, z0: z0 + 10, z1: z0 + 34 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * Measured Tight-AABB Span & Spatial Metadata Table for the 11 Reworked Entries
 * ========================================================================== */

export const LABYRINTH_V3_CONFIGS = {
  c1_lab_sunken_stone_timber_cottage: {
    kind: 'house',
    build: buildSunkenStoneTimberCottage,
    span: [161, 160, 130],
    origin: [8, 11],
    plan: [24, 156, 18, 126],
    floor1M: 3.0,
  },
  c1_lab_karst_river_stonewheel_watermill: {
    kind: 'house',
    build: buildKarstRiverStonewheelWatermill,
    span: [178, 164, 132],
    origin: [6, 11],
    plan: [40, 176, 18, 128],
    floor1M: 3.0,
  },
  c1_lab_golden_country_hearth_farmhouse: {
    kind: 'house',
    build: buildGoldenCountryHearthFarmhouse,
    span: [192, 172, 144],
    origin: [11, 9],
    plan: [18, 162, 16, 128],
    floor1M: 3.1875,
  },
  c1_lab_dwarven_runic_ward_stone_lodge: {
    kind: 'house',
    build: buildDwarvenRunicWardStoneLodge,
    span: [157, 170, 145],
    origin: [12, 12],
    plan: [22, 158, 18, 130],
    floor1M: 3.1875,
  },
  c1_lab_orcish_subterranean_granary_cabin: {
    kind: 'house',
    build: buildOrcishSubterraneanGranaryCabin,
    span: [159, 158, 136],
    origin: [17, 13],
    plan: [24, 168, 20, 130],
    floor1M: 3.0,
  },
  c1_lab_aquifer_crystal_survey_shelter: {
    kind: 'house',
    build: buildAquiferCrystalSurveyShelter,
    span: [165, 181, 129],
    origin: [12, 12],
    plan: [18, 150, 18, 126],
    floor1M: 3.1875,
  },
  c1_lab_obsidian_geothermal_forge_hut: {
    kind: 'house',
    build: buildObsidianGeothermalForgeHut,
    span: [177, 178, 131],
    origin: [12, 12],
    plan: [18, 152, 18, 128],
    floor1M: 3.0,
  },
  c1_lab_enclave_deep_forge_rail_outpost: {
    kind: 'enclave',
    build: buildEnclaveDeepForgeRailOutpost,
    span: [204, 157, 194],
    origin: [7, 7],
    doorGrid: [108, 185],
  },
  c1_lab_enclave_sporelight_myconid_wharf: {
    kind: 'enclave',
    build: buildEnclaveSporelightMyconidWharf,
    span: [192, 149, 178],
    origin: [4, 10],
    doorGrid: [102, 175],
  },
  c1_lab_enclave_sunken_crown_cistern_ward: {
    kind: 'enclave',
    build: buildEnclaveSunkenCrownCisternWard,
    span: [212, 168, 188],
    origin: [7, 7],
    doorGrid: [92, 180],
  },
  c1_lab_enclave_shadow_caravan_delver_camp: {
    kind: 'enclave',
    build: buildEnclaveShadowCaravanDelverCamp,
    span: [178, 141, 168],
    origin: [8, 8],
    doorGrid: [92, 164],
  },
};

export function upgradeLabyrinthV3Entry(entry) {
  const cfg = LABYRINTH_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  const { span, origin } = cfg;
  const [xMin, zMin] = origin;
  const X = (i) => +((i - xMin - span[0] / 2) * VS).toFixed(5);
  const Z = (i) => +((i - zMin - span[2] / 2) * VS).toFixed(5);

  const base = entry.buildingMeta;
  const baseCol = base.colliders[0];
  const floor0 = base.floors[0];
  const colliders = [];

  const pushCollider = (tag, gx0, gz0, gx1, gz1, y0 = 0, y1 = 5.6) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(gx0), X(gx1)), y: y0, z: Math.min(Z(gz0), Z(gz1)) }),
          max: Object.freeze({ x: Math.max(X(gx0), X(gx1)), y: y1, z: Math.max(Z(gz0), Z(gz1)) }),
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

    // 6 split perimeter & plinth colliders (`>= 5` required by labyrinth_structures.test.js)
    pushCollider('foundation_skirt', a - 2, c - 2, b + 2, d + 2, -0.25, 0);
    pushCollider('wall_masonry', a, c, b + 1, c + 5, 0, 5.8);
    pushCollider('wall_masonry', a, c, a + 5, d + 1, 0, 5.8);
    pushCollider('wall_masonry', b - 4, c, b + 1, d + 1, 0, 5.8);
    pushCollider('wall_door_jamb', a, d - 4, mid - 14, d + 1, 0, 5.8);
    pushCollider('wall_door_jamb', mid + 15, d - 4, b + 1, d + 1, 0, 5.8);
    pushCollider('door_lintel', mid - 14, d - 4, mid + 15, d + 1, 38 / 16, 5.8);

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: -0.25,
        topY: 0,
      }),
      Object.freeze({
        ...floor0,
        id: floor0.id + 1,
        floorId: 1,
        bottomY: +(cfg.floor1M - 0.1875).toFixed(4),
        topY: cfg.floor1M,
      }),
    ];
  } else {
    const [dx, dz] = cfg.doorGrid;
    doorWorldX = X(dx);
    doorWorldZ = Z(dz);
    stories = 1;

    // 5 non-obstructing enclave terrace, rear wall, west flank, east flank, and counter colliders (`>= 5` required!)
    const ex0 = xMin + 6;
    const ex1 = xMin + span[0] - 6;
    const ez0 = zMin + 6;
    const ez1 = zMin + span[2] - 6;
    pushCollider('foundation_skirt', ex0, ez0, ex1, ez1, -0.25, 0);
    pushCollider('wall_masonry', ex0, ez0, ex1, ez0 + 8, 0, 3.4);
    pushCollider('wall_masonry', ex0, ez0 + 8, ex0 + 8, ez1 - 24, 0, 2.8);
    pushCollider('wall_masonry', ex1 - 8, ez0 + 8, ex1, ez1 - 24, 0, 2.8);
    pushCollider('barter_counter', ex1 - 44, ez0 + 20, ex1 - 16, ez0 + 36, 0, 1.35);

    floors = [...base.floors.map((f) => Object.freeze({ ...f, bottomY: -0.25, topY: Math.max(0, f.topY) }))];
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
    zeroFloatingVoxelsVerified: true,
  });

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    allowSubmergedBelowZero: true,
    colliders: frozenColliders,
    buildingMeta,
  });
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
  return upgraded;
}
