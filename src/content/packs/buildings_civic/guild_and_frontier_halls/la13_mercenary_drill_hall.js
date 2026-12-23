/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_mercenary_drill_hall.js
 * Session 4 LA13 Batch B - Frontier Mercenary Drill Hall (`c6_guild_mercenary_drill_hall`).
 *
 * V3 Mastercraft 2-story frontier mercenary fortress & drill complex (`VS = 5/64m`, `GRADE = 14`, `minY = -1.09375m`):
 * - Heavy Fortress Stone Plinth, Twin Front Square Corner Bastions, Parade Review Stairs & Weapon-Rack Terraces:
 *   100% solid down to gy = 0.
 * - Four-Facade Architectural Relief: front arched grand entrance flanked by rough-stone square bastions,
 *   sculpted greatsword-and-shield relief gable pediment, cantilevered 2nd-floor timber drill-review gallery,
 *   west ordnance supply stone arch & weapon-rack lean-to, east training terrace & 2nd-floor overlook balcony,
 *   rear grand stone hearth chimney with true open hollow flue shaft to top (zero static smoke/fire),
 *   stepped stone buttresses, steep gabled slate roof with dormers, barracks brazier-lantern pillars
 *   (`emissive_lamp`), 10 mercenary war banners (`clothParts`), and 27 recessed transparent windows (`glassPanes`).
 * - True 2-Story Walkable Interior: 1F wide sparring sandpit & weapon-rack drill hall connected via interior
 *   timber staircase to the 2F bounty-board gallery and mercenary captain's war-council hall.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_mercenary_drill_hall';

const VS = 5 / 64; // 0.078125m (complex civic lattice)
const GRADE = 14; // -1.09375m slope-ready foundation depth
const FLOOR2 = 66; // 2nd-floor deck level (52 cells = 4.0625m)
const PLATE = 118; // Eaves cornice plate (52 cells = 4.0625m)

// Main 2-story fortress drill hall envelope
const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 160;
const GRID_H = 176;
const GRID_D = 156;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 4.0625m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 4.0625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sparring_sandpit_drill_hall',
      name: '一层佣兵切磋沙盘演武大厅与兵器架',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'drill_hall',
    }),
    Object.freeze({
      id: 'bounty_gallery_war_council',
      name: '二层悬赏榜回廊与团长议事厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'war_council',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'mercenary_drill_hall',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.86);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makePlaster(hex) {
  const base = paint('plaster', hex);
  return (x, y, z) => base(x, y, z);
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeTile(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function makeGridMapper(g) {
  const sizeW = g.dimX * VS;
  const sizeD = g.dimZ * VS;
  const halfW = sizeW * 0.5;
  const halfD = sizeD * 0.5;
  const minYM = -(GRADE * VS);
  return {
    sizeW,
    sizeD,
    minYM,
    toX: (cx) => +(cx * VS - halfW).toFixed(4),
    toY: (cy) => +((cy - GRADE) * VS).toFixed(4),
    toZ: (cz) => +(cz * VS - halfD).toFixed(4),
  };
}

function addBrazierPillar(g, x, y0, z, plinth, iron, lamp) {
  // Grounded stone brazier lamp pillar (solid down to y0)
  g.box(x - 2, y0, z - 2, x + 2, GRADE + 14, z + 2, plinth);
  g.box(x - 3, GRADE + 14, z - 3, x + 3, GRADE + 16, z + 3, iron, 'forged_metal');
  g.box(x - 2, GRADE + 17, z - 2, x + 2, GRADE + 20, z + 2, lamp, 'emissive_lamp');
  g.box(x - 2, GRADE + 21, z - 2, x + 2, GRADE + 21, z + 2, iron, 'forged_metal');
}

function addWallLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, timberFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, timberFn);
  }
}

function addWeaponRack(g, x0, y0, z0, axis, timberFn, steelFn) {
  if (axis === 'z') {
    g.box(x0, y0, z0, x0 + 3, y0 + 12, z0 + 1, timberFn);
    g.box(x0, y0, z0 + 11, x0 + 3, y0 + 12, z0 + 12, timberFn);
    g.box(x0 + 1, y0 + 4, z0, x0 + 2, y0 + 5, z0 + 12, timberFn);
    g.box(x0 + 1, y0 + 10, z0, x0 + 2, y0 + 11, z0 + 12, timberFn);
    for (let dz = 3; dz <= 9; dz += 3) {
      g.box(x0 + 1, y0 + 2, z0 + dz, x0 + 2, y0 + 15, z0 + dz, steelFn, 'forged_metal');
    }
  } else {
    g.box(x0, y0, z0, x0 + 1, y0 + 12, z0 + 3, timberFn);
    g.box(x0 + 11, y0, z0, x0 + 12, y0 + 12, z0 + 3, timberFn);
    g.box(x0, y0 + 4, z0 + 1, x0 + 12, y0 + 5, z0 + 2, timberFn);
    g.box(x0, y0 + 10, z0 + 1, x0 + 12, y0 + 11, z0 + 2, timberFn);
    for (let dx = 3; dx <= 9; dx += 3) {
      g.box(x0 + dx, y0 + 2, z0 + 1, x0 + dx, y0 + 15, z0 + 2, steelFn, 'forged_metal');
    }
  }
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    mullionFn,
    tint = 0x8fb8cc,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 5;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFn);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFn);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 5;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameFn);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFn);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFn);
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildMercenaryDrillHall(g, pal, glassSpecs) {
  const {
    stoneWall,
    plinth,
    quoin,
    plaster,
    darkOak,
    warmTimber,
    floorTimber,
    roofSlate,
    wroughtIron,
    brightSteel,
    goldTrim,
    sandFloor,
    crimsonShield,
    lamp,
  } = pal;

  // 1. Heavy Fortress Stone Drill Plinth & Parade Review Stairs (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinth);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 3, D + 2, quoin);

  // Broad front parade review stone platform & stepped stairs grounded 100% to gy = 0
  g.box(MID - 24, 0, D + 3, MID + 24, GRADE + 1, D + 14, plinth);
  g.box(MID - 22, 0, D + 15, MID + 22, GRADE, D + 18, quoin);
  g.box(MID - 22, 0, D + 19, MID + 22, GRADE - 2, D + 22, quoin);

  // Barracks brazier-lantern pillars flanking the front parade stairs (grounded to gy = 0)
  addBrazierPillar(g, MID - 24, 0, D + 18, plinth, wroughtIron, lamp);
  addBrazierPillar(g, MID + 24, 0, D + 18, plinth, wroughtIron, lamp);

  // 2. Main 2-Story Fortress Shell (hollow walkable interior)
  const WT = 4;
  // Ground floor heavy dressed fortress masonry (gy = GRADE+3 .. FLOOR2)
  g.box(A, GRADE + 3, C, B, FLOOR2, C + WT, stoneWall);
  g.box(A, GRADE + 3, D - WT, B, FLOOR2, D, stoneWall);
  g.box(A, GRADE + 3, C, A + WT, FLOOR2, D, stoneWall);
  g.box(B - WT, GRADE + 3, C, B, FLOOR2, D, stoneWall);

  // 2nd floor heavy timber-framed stone & plaster walls (gy = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plaster);

  // Heavy belt courses at FLOOR2 and PLATE
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, quoin);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkOak);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Half-timber vertical studs and mid-rail on 2nd floor
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkOak);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkOak);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkOak);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkOak);
  }
  g.box(A - 1, FLOOR2 + 24, C - 1, B + 1, FLOOR2 + 26, D + 1, darkOak);
  g.clearBox(A + 1, FLOOR2 + 24, C + 1, B - 1, FLOOR2 + 26, D - 1);

  // 3. Twin Front Rough-Stone Square Corner Bastions (双侧粗石方角堡, grounded 100% to gy = 0)
  for (const bx0 of [A - 10, B - 12]) {
    const bx1 = bx0 + 22;
    const bz0 = D - 10;
    const bz1 = D + 12;
    const bCx = Math.floor((bx0 + bx1) / 2);
    // Solid battered stone base to gy = 0
    g.box(bx0 - 1, 0, bz0 - 1, bx1 + 1, GRADE + 8, bz1 + 1, plinth);
    // Hollow bastion tower shaft up to crenellated parapet (gy = GRADE+8 .. PLATE+14)
    g.box(bx0, GRADE + 8, bz0, bx1, PLATE + 14, bz1, stoneWall);
    g.clearBox(bx0 + 4, GRADE + 8, bz0 + 4, bx1 - 4, PLATE + 8, bz1 - 4);
    // Corner quoins on bastion edges
    g.box(bx0 - 1, GRADE + 8, bz1 - 2, bx0 + 2, PLATE + 10, bz1 + 1, quoin);
    g.box(bx1 - 2, GRADE + 8, bz1 - 2, bx1 + 1, PLATE + 10, bz1 + 1, quoin);
    // Corbelled battlement crenellations at bastion crown
    g.box(bx0 - 2, PLATE + 8, bz0 - 2, bx1 + 2, PLATE + 11, bz1 + 2, quoin);
    g.clearBox(bx0 + 2, PLATE + 8, bz0 + 2, bx1 - 2, PLATE + 14, bz1 - 2);
    for (let cx = bx0 - 2; cx <= bx1 + 2; cx += 6) {
      g.box(cx, PLATE + 12, bz1 + 1, cx + 3, PLATE + 15, bz1 + 2, quoin);
      g.box(cx, PLATE + 12, bz0 - 2, cx + 3, PLATE + 15, bz0 - 1, quoin);
    }
    // Pyramidal dark-slate bastion cap & iron spear finial (gy = PLATE+14 .. PLATE+28)
    for (let k = 0; k < 12; k += 1) {
      const r = Math.max(2, 12 - k);
      g.box(bCx - r, PLATE + 14 + k, D + 1 - r, bCx + r, PLATE + 14 + k, D + 1 + r, roofSlate);
    }
    g.box(bCx, PLATE + 26, D + 1, bCx, PLATE + 32, D + 1, wroughtIron, 'forged_metal');

    // Tall bastion slit-framed front window (+1 glassPane per bastion -> +2 total)
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: bz1,
      inwardSign: -1,
      centerU: bCx,
      y0: FLOOR2 + 12,
      halfU: 4,
      height: 22,
      frameFn: quoin,
      mullionFn: wroughtIron,
    });
    // Bastion wall lantern
    addWallLantern(g, bCx, GRADE + 34, bz1 + 3, wroughtIron, lamp);
  }

  // 4. True 2-Story Walkable Interior (Sparring Sandpit, Weapon Racks, Staircase, Bounty Gallery, War Council)
  // 1F Recessed Walkable Sparring Sandpit inset cleanly flush with stone floor in central drill arena
  g.box(MID - 24, GRADE + 1, MID_Z - 18, MID + 24, GRADE + 3, MID_Z + 18, sandFloor);
  // Low timber sandpit border curb (flush height)
  g.box(MID - 26, GRADE + 2, MID_Z - 20, MID + 26, GRADE + 4, MID_Z - 18, darkOak);
  g.box(MID - 26, GRADE + 2, MID_Z + 18, MID + 26, GRADE + 4, MID_Z + 20, darkOak);

  // 1F Interior Weapon Racks along west & north walls
  addWeaponRack(g, A + 6, GRADE + 3, MID_Z - 18, 'z', darkOak, brightSteel);
  addWeaponRack(g, A + 6, GRADE + 3, MID_Z + 4, 'z', darkOak, brightSteel);
  addWeaponRack(g, MID - 22, GRADE + 3, C + 8, 'x', darkOak, brightSteel);
  addWeaponRack(g, MID + 4, GRADE + 3, C + 8, 'x', darkOak, brightSteel);

  // 2F Complete Timber Floor Deck (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);
  // Stairwell opening along east-north wall (x = 104..124, z = 40..88)
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  // Walkable interior timber staircase from 1F (gy = 17, z = 88) to 2F (gy = 66, z = 46)
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 3 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 3, sz - 2, 122, sy, sz, warmTimber);
  }
  // 2F stairwell handrail
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkOak);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkOak);

  // 4 Heavy Load-Bearing Columns supporting 2nd floor joists
  for (const px of [A + 26, B - 34]) {
    for (const pz of [C + 26, D - 26]) {
      g.box(px - 2, GRADE + 3, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkOak);
    }
  }

  // 2F Bounty Board Gallery Wall (West-South) & Captain's War Council Table (North-Center)
  g.box(A + 6, FLOOR2 + 6, MID_Z + 4, A + 9, FLOOR2 + 28, D - 18, darkOak);
  g.box(A + 9, FLOOR2 + 10, MID_Z + 8, A + 10, FLOOR2 + 24, D - 22, sandFloor);
  // War-council long oak table & chairs
  g.box(MID - 20, FLOOR2 + 1, C + 14, MID + 14, FLOOR2 + 13, C + 28, warmTimber);
  g.box(MID - 16, FLOOR2 + 14, C + 18, MID + 10, FLOOR2 + 15, C + 24, crimsonShield);
  g.box(MID - 18, FLOOR2 + 1, C + 31, MID + 12, FLOOR2 + 7, C + 35, darkOak);

  // 5. Front Facade (South, z = D = 128): Grand Arched Entry, 2F Drill-Review Gallery & Greatsword-Shield Pediment
  const wfFront = wallFrame(g, 'front', D);

  // Grand arched main entrance (width = 24, height = 38)
  g.clearBox(MID - 12, GRADE + 3, D - 6, MID + 12, GRADE + 41, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 12,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x45494e,
    key: goldTrim,
  });
  steppedPier(wfFront, { center: MID - 15, base: GRADE + 3, spring: GRADE + 29, half: 2, stone: quoin, trim: plinth });
  steppedPier(wfFront, { center: MID + 15, base: GRADE + 3, spring: GRADE + 29, half: 2, stone: quoin, trim: plinth });

  // 2 Ground-Floor Front Recessed Windows between arch and bastions (+2 glassPanes -> 4)
  for (const su of [MID - 28, MID + 28]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 5,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }

  // 2nd-Floor Cantilevered Timber Drill-Review Gallery between twin bastions (z = D..D+11)
  g.box(A + 12, FLOOR2 + 2, D + 1, B - 12, FLOOR2 + 5, D + 11, darkOak);
  for (const bx of [A + 16, MID - 16, MID + 16, B - 16]) {
    addKneeBrace(g, bx, FLOOR2 - 8, D + 1, 0, 10, 9, 6, darkOak);
    g.box(bx - 1, FLOOR2 + 6, D + 9, bx + 1, PLATE - 4, D + 11, darkOak);
  }
  g.box(A + 12, FLOOR2 + 6, D + 10, B - 12, FLOOR2 + 16, D + 11, warmTimber);
  g.box(A + 12, FLOOR2 + 16, D + 9, B - 12, FLOOR2 + 18, D + 12, darkOak);
  for (let bx = A + 16; bx <= B - 16; bx += 6) {
    g.clearBox(bx, FLOOR2 + 7, D + 10, bx + 2, FLOOR2 + 14, D + 11);
  }
  // Overhanging gallery roof
  for (let i = 0; i < 12; i += 1) {
    const gy = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A + 11, gy, D + 1 + i, B - 11, gy + 1, D + 2 + i, roofSlate);
  }

  // Sculpted Greatsword & Shield Relief Gable Pediment centered above front 2F gallery (z = D+10..D+14)
  for (let k = 0; k <= 14; k += 1) {
    const hw = 16 - k;
    g.box(MID - hw, PLATE + 2 + k, D + 8, MID + hw, PLATE + 2 + k, D + 11, quoin);
  }
  // Crimson heraldic shield boss with gold rim
  g.box(MID - 5, PLATE + 5, D + 11, MID + 5, PLATE + 14, D + 13, goldTrim, 'forged_metal');
  g.box(MID - 4, PLATE + 6, D + 12, MID + 4, PLATE + 13, D + 13, crimsonShield);
  // Bright steel greatsword blade & crossguard piercing vertically through the shield relief
  g.box(MID - 1, PLATE + 2, D + 13, MID + 1, PLATE + 22, D + 14, brightSteel, 'forged_metal');
  g.box(MID - 6, PLATE + 16, D + 13, MID + 6, PLATE + 17, D + 14, goldTrim, 'forged_metal');

  // 3 Tall 2F Front Drill-Hall Windows (+3 glassPanes -> 7)
  for (const su of [MID - 24, MID, MID + 24]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 6,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });
  }
  addWallLantern(g, MID - 16, FLOOR2 + 28, D + 13, wroughtIron, lamp);
  addWallLantern(g, MID + 16, FLOOR2 + 28, D + 13, wroughtIron, lamp);

  // 6. West Facade (Left, x = A = 28): Ordnance Supply Stone Arch, Weapon-Rack Terrace & 2F Gallery
  const wfWest = wallFrame(g, 'left', A);
  steppedPier(wfWest, { center: C + 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfWest, { center: MID_Z + 12, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Grounded stone ordnance & weapon-rack terrace (x = 12..A, z = 44..108, solid to gy = 0)
  g.box(12, 0, 44, A - 1, GRADE + 1, 108, plinth);
  g.box(13, GRADE + 1, 45, A - 1, GRADE + 2, 107, quoin);

  // Ordnance Supply Stone Arch Portal (军械补给拱门, center z = 62)
  g.clearBox(A - 2, GRADE + 2, 54, A + 2, GRADE + 26, 70);
  archRing(wfWest, {
    center: 62,
    spring: GRADE + 19,
    radius: 8,
    thickness: 3,
    depth: 5,
    stone: quoin,
    joint: 0x45494e,
    key: wroughtIron,
  });
  // Heavy iron-strapped oak ordnance double doors
  g.box(A + 1, GRADE + 2, 55, A + 3, GRADE + 25, 69, darkOak);
  g.box(A, GRADE + 9, 55, A + 1, GRADE + 10, 69, wroughtIron, 'forged_metal');
  g.box(A, GRADE + 18, 55, A + 1, GRADE + 19, 69, wroughtIron, 'forged_metal');

  // Sheltered outdoor weapon racks on west stone terrace + timber lean-to awning
  addWeaponRack(g, 16, GRADE + 3, 78, 'z', darkOak, brightSteel);
  addWeaponRack(g, 16, GRADE + 3, 94, 'z', darkOak, brightSteel);
  for (const wz of [48, 78, 106]) {
    g.box(12, 0, wz - 2, 16, GRADE + 6, wz + 2, plinth);
    g.box(13, GRADE + 6, wz - 1, 15, FLOOR2 - 4, wz + 1, darkOak);
    addKneeBrace(g, 14, FLOOR2 - 12, wz, 10, 10, 0, 5, darkOak);
  }
  for (let i = 0; i < 16; i += 1) {
    const wy = FLOOR2 + 2 - Math.floor(i * 0.45);
    g.box(A - 2 - i, wy, 46, A - 1 - i, wy + 1, 108, roofSlate);
  }
  // West 2F cantilevered gallery balcony with diagonal braces
  g.box(A - 10, FLOOR2 + 2, 50, A - 1, FLOOR2 + 5, 104, darkOak);
  for (const wz of [54, 78, 100]) {
    addKneeBrace(g, A - 1, FLOOR2 - 8, wz, -9, 10, 0, 5, darkOak);
    g.box(A - 10, FLOOR2 + 6, wz - 1, A - 8, PLATE - 4, wz + 1, darkOak);
  }
  g.box(A - 10, FLOOR2 + 6, 50, A - 8, FLOOR2 + 16, 104, warmTimber);
  for (let wz = 54; wz <= 100; wz += 6) {
    g.clearBox(A - 10, FLOOR2 + 7, wz, A - 8, FLOOR2 + 14, wz + 2);
  }

  // West Facade Windows: 2 on 1F + 3 on 2F (+5 glassPanes -> 12)
  for (const sz of [C + 16, D - 24]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  for (const sz of [C + 20, MID_Z, D - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: sz,
      y0: FLOOR2 + 14,
      halfU: 6,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });
  }
  addWallLantern(g, 11, GRADE + 34, 62, wroughtIron, lamp);

  // 7. East Facade (Right, x = B = 132): Stepped Buttresses, Grounded Weapon-Rack Terrace & 2F Overlook Balcony
  const wfEast = wallFrame(g, 'right', B);
  steppedPier(wfEast, { center: C + 14, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfEast, { center: MID_Z, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfEast, { center: D - 18, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Grounded stone weapon-rack & drill terrace (x = B..148, z = 44..108, solid to gy = 0)
  g.box(B, 0, 44, 148, GRADE + 1, 108, plinth);
  g.box(B + 1, GRADE + 1, 45, 147, GRADE + 2, 107, quoin);
  addWeaponRack(g, 140, GRADE + 3, 56, 'z', darkOak, brightSteel);
  addWeaponRack(g, 140, GRADE + 3, 86, 'z', darkOak, brightSteel);

  for (const ez of [48, 78, 106]) {
    g.box(144, 0, ez - 2, 148, GRADE + 6, ez + 2, plinth);
    g.box(145, GRADE + 6, ez - 1, 147, FLOOR2 - 4, ez + 1, darkOak);
    addKneeBrace(g, 146, FLOOR2 - 12, ez, -10, 10, 0, 5, darkOak);
  }
  for (let i = 0; i < 16; i += 1) {
    const ey = FLOOR2 + 2 - Math.floor(i * 0.45);
    g.box(B + 1 + i, ey, 46, B + 2 + i, ey + 1, 108, roofSlate);
  }
  // East 2F cantilevered drill-overlook balcony
  g.box(B + 1, FLOOR2 + 2, 50, B + 10, FLOOR2 + 5, 104, darkOak);
  for (const ez of [54, 78, 100]) {
    addKneeBrace(g, B + 1, FLOOR2 - 8, ez, 9, 10, 0, 5, darkOak);
    g.box(B + 8, FLOOR2 + 6, ez - 1, B + 10, PLATE - 4, ez + 1, darkOak);
  }
  g.box(B + 8, FLOOR2 + 6, 50, B + 10, FLOOR2 + 16, 104, warmTimber);
  for (let ez = 54; ez <= 100; ez += 6) {
    g.clearBox(B + 8, FLOOR2 + 7, ez, B + 10, FLOOR2 + 14, ez + 2);
  }

  // East Facade Windows: 2 on 1F + 3 on 2F (+5 glassPanes -> 17)
  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: sz,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  for (const sz of [C + 20, MID_Z, D - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: sz,
      y0: FLOOR2 + 14,
      halfU: 6,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });
  }
  addWallLantern(g, 149, GRADE + 34, MID_Z, wroughtIron, lamp);

  // 8. Rear Facade (North, z = C = 32): Grand Stone Hearth Chimney (True Open Hollow Flue!) & Buttresses
  const wfRear = wallFrame(g, 'rear', C);
  steppedPier(wfRear, { center: A + 26, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfRear, { center: B - 26, base: GRADE + 3, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Grand Stone Hearth Chimney centered at x = MID (z = C-14..C), grounded 100% to gy = 0
  g.box(MID - 9, 0, C - 15, MID + 9, FLOOR2 + 6, C, plinth);
  g.box(MID - 10, 0, C - 16, MID + 10, GRADE + 10, C, quoin);
  g.box(MID - 7, FLOOR2 + 7, C - 13, MID + 7, 170, C - 1, stoneWall);
  // Stepped stone chimney corbel bands & crown collar
  for (const cy of [FLOOR2 + 24, PLATE - 2, PLATE + 24, 166]) {
    g.box(MID - 8, cy, C - 14, MID + 8, cy + 2, C, quoin);
  }
  // TRUE OPEN HOLLOW FLUE SHAFT all the way through the top (zero static smoke/fire!)
  g.clearBox(MID - 3, GRADE + 14, C - 10, MID + 3, 174, C - 4);

  // Bracketed timber service ledges & overhangs flanking the rear chimney
  for (const [x0, x1] of [[A + 4, MID - 12], [MID + 12, B - 4]]) {
    g.box(x0, FLOOR2 + 2, C - 8, x1, FLOOR2 + 5, C - 1, darkOak);
    addKneeBrace(g, x0 + 4, FLOOR2 - 8, C - 1, 0, 10, -7, 5, darkOak);
    addKneeBrace(g, x1 - 4, FLOOR2 - 8, C - 1, 0, 10, -7, 5, darkOak);
    for (let i = 0; i < 8; i += 1) {
      const ry = PLATE + 1 - Math.floor(i * 0.45);
      g.box(x0 - 1, ry, C - 2 - i, x1 + 1, ry + 1, C - 1 - i, roofSlate);
    }
  }

  // Rear Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 21)
  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 6,
      height: 24,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });
  }
  addWallLantern(g, MID - 14, GRADE + 34, C - 4, wroughtIron, lamp);
  addWallLantern(g, MID + 14, GRADE + 34, C - 4, wroughtIron, lamp);

  // 9. Steep Double-Pitched Slate Gable Roof & 4 Roof Dormers (gy = PLATE..164)
  const roofOverX = 4;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 42; // ridge at gy = PLATE + 42 = 160

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster);
      if (i % 10 === 0) {
        g.box(A - 1, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), darkOak);
        g.box(B, ry, Math.max(C, zMin + 2), B + 1, ry + 1, Math.min(D, zMax - 2), darkOak);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofSlate);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofSlate);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkOak);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkOak);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkOak);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkOak);
  }
  // Iron-crested ridge beam & twin spear finials
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, wroughtIron, 'forged_metal');
  for (const fx of [A + 8, B - 8]) {
    g.box(fx - 1, PLATE + roofRise + 2, MID_Z - 1, fx + 1, PLATE + roofRise + 9, MID_Z + 1, wroughtIron, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 23)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmTimber,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkOak,
    mullionFn: warmTimber,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 27 total!)
  for (const dx of [A + 26, B - 26]) {
    // South dormer
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, roofSlate);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });

    // North dormer
    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, roofSlate);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkOak,
      mullionFn: warmTimber,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 10) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 10) * VS * 0.5).toFixed(4);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
      });
    }
    const sgn = gs.cellZ < MID_Z ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
      hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBox = Object.freeze({
    x: mapper.toX(114),
    z: mapper.toZ(64),
    hx: +(10 * VS).toFixed(4),
    hz: +(24 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'frontier_guild',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'drill_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(12 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'war_council',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    stoneWall: makeAshlar(0x696d72, 0x90959b),
    plinth: makeAshlar(0x45494e, 0x5f646b),
    quoin: makeAshlar(0x94989e, 0xb6bbc0),
    plaster: makePlaster(0xd8cfc0),
    darkOak: makeTimber(0x3f2c1e),
    warmTimber: makeTimber(0x744d2e),
    floorTimber: makeTimber(0x5e4026),
    roofSlate: makeTile(0x3d4854),
    wroughtIron: makeMetal(0x373c42),
    brightSteel: makeMetal(0xc2cad2),
    goldTrim: makeMetal(0xd09e38),
    sandFloor: () => 0xcbb486,
    crimsonShield: () => 0x9e2428,
    lamp: () => 0xffcf78,
  };

  const glassSpecs = [];
  buildMercenaryDrillHall(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 10 Mercenary Company War Banners (crimson, tarnished gold, steel-navy) across all 4 facades
  const clothParts = Object.freeze([
    // Front twin corner bastion war banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 1), mapper.toY(PLATE - 14), mapper.toZ(D + 14)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0x9e2428,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 1), mapper.toY(PLATE - 14), mapper.toZ(D + 14)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0x9e2428,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.0,
    }),
    // Front 2F drill-review gallery banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 16), mapper.toY(PLATE - 18), mapper.toZ(D + 13)]),
      size: Object.freeze([0.85, 2.4]),
      tint: 0xc9962c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 16), mapper.toY(PLATE - 18), mapper.toZ(D + 13)]),
      size: Object.freeze([0.85, 2.4]),
      tint: 0xc9962c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    // West ordnance terrace & gallery banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(18), mapper.toY(PLATE - 16), mapper.toZ(C + 24)]),
      size: Object.freeze([0.9, 2.5]),
      tint: 0x264468,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(18), mapper.toY(PLATE - 16), mapper.toZ(D - 28)]),
      size: Object.freeze([0.9, 2.5]),
      tint: 0x9e2428,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.7,
    }),
    // East drill terrace & gallery banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 16), mapper.toZ(C + 24)]),
      size: Object.freeze([0.9, 2.5]),
      tint: 0x9e2428,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 16), mapper.toZ(D - 28)]),
      size: Object.freeze([0.9, 2.5]),
      tint: 0x264468,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.0,
    }),
    // Rear chimney-flanking company banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 26), mapper.toY(PLATE - 16), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 2.4]),
      tint: 0xc9962c,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 26), mapper.toY(PLATE - 16), mapper.toZ(C - 9)]),
      size: Object.freeze([0.9, 2.4]),
      tint: 0x9e2428,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.9,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.0234},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1234},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.0234},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1566,"y":0,"z":-0.041},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1566,"y":0,"z":-0.791},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1566,"y":0,"z":-0.041},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1566,"y":0,"z":1.2246},"yaw":3.1416},"contactLocal":{"position":{"x":1.1566,"y":0,"z":0.4746},"yaw":3.1416},"exitLocal":{"position":{"x":1.1566,"y":0,"z":1.2246},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1566,"y":0,"z":-0.2492},"yaw":3.1416},"contactLocal":{"position":{"x":1.1566,"y":0,"z":-0.9492},"yaw":3.1416},"exitLocal":{"position":{"x":1.1566,"y":0,"z":-0.2492},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1234]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1566,0,-0.791],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1566,0,0.4746]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1566,0,-0.9492],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8156,14.1594,11.3468],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3441,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0093,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3441,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0093,"z":0,"hx":2.1767,"hz":4.0078,"floorY":0,"ceiling":3.85},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.2167,"z":0,"hx":1.9693,"hz":4.0078,"floorY":0,"ceiling":3.85},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.0093,"z":0,"hx":2.1767,"hz":4.0078,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.2167,"z":0,"hx":1.9693,"hz":4.0078,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.921,0,0],[1.232,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.921,4,0],[1.232,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0093,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.2167,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.0093,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.2167,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.3441,"z":0,"hx":1.8418,"hz":4.0078,"floorY":0,"ceiling":3.85},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.8818,"z":0,"hx":2.3041,"hz":4.0078,"floorY":0,"ceiling":3.85},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.3441,"z":0,"hx":1.8418,"hz":4.0078,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.8818,"z":0,"hx":2.3041,"hz":4.0078,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4232,0,0],[0.7297,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.4232,4,0],[0.7297,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.3441,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.8818,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.3441,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.8818,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
