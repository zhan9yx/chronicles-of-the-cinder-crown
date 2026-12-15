/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 03 (Carbon-10): Part 1/2 V3 Mastercraft resculpts for
 * pack_c7_deepwell_biomes_and_living_npcs (24 entries):
 *   - Part A: 6 Subterranean Deepwell Safe-Zone Rest Camps (`buildings_and_architecture`, 0.0625m)
 *   - Part B: 18 People-First Living NPC Livelihood Encounter Vignettes (`small_props_culinary_relics`, 0.0065m-0.007m)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero legacy metal jargon (uses Veinsilver / 青纹银), zero external IP terms, and
 *   zero module-top-level Three.js or VoxelCraftGrid allocations.
 */

import {
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const BLDG_VS = 0.0625; // 1/16m binary-exact architectural pitch
const PROP_VS = 0.007; // 7mm miniature livelihood diorama pitch
const PROP_VS_FINE = 0.0065; // 6.5mm pitch for fine blades, slates, and silk vignettes

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_GLASS = 'emissive_glass';

/**
 * Running-bond ashlar masonry whose horizontal mortar courses (y % 5 === 0) use
 * directional tile coursing so exposed horizontal masonry shelves/plinths never
 * merge into >1.5m x 1.5m flat single-color quads.
 */
function masonry(baseHex, capHex = baseHex) {
  const wallFn = paint('ashlar', baseHex);
  const capFn = paint('tile', capHex);
  return (x, y, z) => (y % 5 === 0 ? capFn(x, y, z) : wallFn(x, y, z));
}

function finishV3(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ============================================================================
 * 1. Shared Architectural & Miniature Livelihood Material Painters
 * ========================================================================== */

const cavernRock = masonry(0x565450, 0x484642);
const basaltWall = masonry(0x42454e, 0x363941);
const slateAshlar = masonry(0x55616d, 0x47525c);
const mossStone = masonry(0x4e6156, 0x405248);
const fireBrick = masonry(0x8a4232, 0x723528);

const stonePaver = paint('tile', 0x67635b);
const darkFlagstone = paint('tile', 0x4b4e57);
const mossPaver = paint('tile', 0x576d60);
const slateRoof = paint('tile', 0x394654);
const mossTileRoof = paint('tile', 0x326352);
const rustTileRoof = paint('tile', 0x6f4333);

const darkTimber = paint('timber', 0x4c3322);
const mineOak = paint('timber', 0x734e33);
const pinePlank = paint('timber', 0xa7774c);
const bambooWood = paint('timber', 0x9b8f55);
const cutEndgrain = paint('endgrain', 0xc99c67);
const boneIvory = paint('endgrain', 0xebe0c9);

const campCanvas = paint('silk', 0xcab896);
const oliveTarp = paint('silk', 0x566b49);
const crimsonCloth = paint('silk', 0x8f2428);
const indigoSilk = paint('silk', 0x26437e);
const moonSilk = paint('silk', 0xe4e8f0);
const burlapWeave = paint('thatch', 0xb39464);
const goldenStraw = paint('thatch', 0xcfa044);
const greenMoss = paint('thatch', 0x3f752b);

const forgedIron = paint('metal', 0x343a45);
const darkSteel = paint('metal', 0x525b6a);
const brightSteel = paint('metal', 0x9aa6b6);
const chasedBrass = paint('metal', 0xd6a03d);
const copperMetal = paint('metal', 0xb8643a);
const bronzePatina = paint('metal', 0x4b7d6e);

const darkWater = paint('glaze', 0x286f82);
const fluoriteGlaze = paint('glaze', 0x52d9c0);
const indigoDyeGlaze = paint('glaze', 0x1d356b);
const honeyGlaze = paint('glaze', 0xe6a124);
const limePlaster = paint('plaster', 0xded5c3);
const saltCrystal = paint('plaster', 0xedf2f6);
const woolFur = paint('fur', 0xd9cfc0);

/* ============================================================================
 * 2. Part A Helpers & 6 Subterranean Deepwell Safe-Zone Rest Camps (0.0625m)
 * ========================================================================== */

function buildSubterraneanBase(g, W, D, floorPaint = stonePaver, rockPaint = cavernRock) {
  g.box(0, 0, 0, W - 1, 1, D - 1, floorPaint);
  g.box(4, 2, 4, W - 5, 2, D - 5, floorPaint);
  // Corner subterranean rock & brass-lantern bollards anchoring [0..W-1] x [0..D-1]
  for (const cx of [1, W - 5]) {
    for (const cz of [1, D - 5]) {
      g.box(cx, 2, cz, cx + 3, 10, cz + 3, rockPaint);
      g.box(cx + 1, 11, cz + 1, cx + 2, 13, cz + 2, 0xffc65c, MAT_GLOW);
    }
  }
}

function buildRail(g, x0, x1, y, z0, z1, gap = null) {
  const skip = (x, z) => gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;
  for (let x = x0; x <= x1; x += 1) {
    if (!skip(x, z0)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 10, z0 + 1, darkTimber);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, mineOak);
      g.box(x, y + 9, z0, x, y + 10, z0 + 1, darkTimber);
    }
    if (!skip(x, z1)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 10, z1, darkTimber);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, mineOak);
      g.box(x, y + 9, z1 - 1, x, y + 10, z1, darkTimber);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!skip(x0, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 10, z, darkTimber);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, mineOak);
      g.box(x0, y + 9, z, x0 + 1, y + 10, z, darkTimber);
    }
    if (!skip(x1, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 10, z, darkTimber);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, mineOak);
      g.box(x1 - 1, y + 9, z, x1, y + 10, z, darkTimber);
    }
  }
}

function buildDeepwellTwoStoryLodge(id, ctx, cfg, decorateFn) {
  const { W, H, D, a, b, c, d, plate, wallPaint, roofPaint, floorPaint, rooms, glowHex } = cfg;
  const g = grid(W, H, D, BLDG_VS);
  const grade = 4;
  const treads = 16;
  const floor = 51; // grade(4) + 48 - 1 = 51 -> floors: [0, 3.0]
  const mid = Math.floor((a + b) / 2);

  buildSubterraneanBase(g, W, D, floorPaint, wallPaint);
  g.box(Math.max(1, a - 4), 0, Math.max(1, c - 4), Math.min(W - 2, b + 4), 3, Math.min(D - 2, d + 4), floorPaint);
  g.box(a + 4, 0, c + 4, b - 4, 3, d - 4, pinePlank);

  // Second floor joists & plank deck
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, darkTimber);
  }
  g.box(a, floor - 2, c, b, floor, d, pinePlank);

  // Five-cell masonry walls & timber belt courses
  g.box(a, 4, c, b, plate + 1, c + 4, wallPaint);
  g.box(a, 4, d - 4, b, plate + 1, d, wallPaint);
  g.box(a, 4, c, a + 4, plate + 1, d, wallPaint);
  g.box(b - 4, 4, c, b, plate + 1, d, wallPaint);

  for (const yb of [4, 12, floor - 2, plate - 4]) {
    const bp = yb < 16 ? basaltWall : darkTimber;
    g.box(a - 2, yb, c - 2, b + 2, yb + 2, c + 4, bp);
    g.box(a - 2, yb, d - 4, b + 2, yb + 2, d + 2, bp);
    g.box(a - 2, yb, c - 2, a + 4, yb + 2, d + 2, bp);
    g.box(b - 4, yb, c - 2, b + 2, yb + 2, d + 2, bp);
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, 3, qz - 2, qx + 2, plate + 1, qz + 2, darkTimber);
    }
  }

  // Recessed windows on front, back & east/west flanks
  for (const wx of [a + 26, b - 26]) {
    windowBay(g, wx, 18, d, darkTimber, 0x355e54, 1);
    windowBay(g, wx, floor + 10, d, darkTimber, 0x355e54, 1);
    windowBay(g, wx, floor + 10, c, darkTimber, 0x355e54, -1);
  }
  windowBay(g, mid, floor + 10, d, darkTimber, 0x355e54, 1);
  for (const wz of [c + 26, d - 28]) {
    for (const [wallX, side] of [
      [a, -1],
      [b, 1],
    ]) {
      const inX = side > 0 ? wallX - 3 : wallX + 3;
      g.clearBox(Math.min(wallX - 2, wallX + side * 2), 20, wz - 6, Math.max(wallX + 2, wallX - side * 4), 34, wz + 6);
      g.box(inX, 20, wz - 6, inX, 34, wz + 6, glowHex, MAT_GLASS);
      g.box(wallX - 1, 19, wz - 7, wallX + 1, 20, wz + 7, darkTimber);
      g.box(wallX - 1, 34, wz - 7, wallX + 1, 35, wz + 7, darkTimber);
    }
  }

  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 32,
    hip: false,
    kick: 2,
    sag: 2,
    cover: roofPaint,
    wall: wallPaint,
    over: 6,
  });

  // Front expedition porch canopy & storm lanterns
  for (const s of [-1, 1]) {
    const px = mid + s * 18;
    g.box(px - 2, 3, d + 11, px + 2, 46, d + 14, darkTimber);
    g.box(px - 1, 34, d + 15, px + 1, 38, d + 17, glowHex, MAT_GLOW);
  }
  for (let i = 0; i <= 15; i += 1) {
    g.box(mid - 22, 50 - Math.floor(i / 3), d + i, mid + 22, 52 - Math.floor(i / 3), d + i, roofPaint);
  }

  const stairs = { x: a + 7, z: d - 14, width: 18, treads, run: 5, rise: 3 };

  if (typeof decorateFn === 'function') {
    decorateFn(g, { W, H, D, a, b, c, d, mid, grade, floor, plate, stairs });
  }

  // Seal perimeter eave ring [plate - 2 .. plate + 1]
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, wallPaint(x, y, c));
      if (!g.get(x, y, d)) g.set(x, y, d, wallPaint(x, y, d));
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, wallPaint(a, y, z));
      if (!g.get(b, y, z)) g.set(b, y, z, wallPaint(b, y, z));
    }
  }

  // Connected 16-tread internal staircase & 2.0m clear headroom
  g.clearBox(stairs.x, floor - 5, stairs.z - treads * 5 - 3, stairs.x + 16, floor + 1, stairs.z);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5;
    g.box(stairs.x, Math.max(3, ty - 5), tz - 5, stairs.x + 17, ty, tz, pinePlank);
    g.box(stairs.x + 17, ty + 1, tz - 2, stairs.x + 17, ty + 12, tz - 1, darkTimber);
  }
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5 - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + 15, ty + 32, tz + 1);
  }
  g.box(stairs.x + 17, floor + 1, stairs.z - treads * 5 - 3, stairs.x + 18, floor + 12, stairs.z + 1, darkTimber);

  // Unobstructed 29x40 front doorway & solid threshold
  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, floorPaint);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 39, d + 4);

  const interiorMeta = {
    floors: [0, 3.0],
    rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 24, z: c + 28 },
      { floor: 1, x: mid + 24, z: c + 24 },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 40 / 16 },
    doorBaseY: grade * BLDG_VS,
    storyHeightsMeters: [3.0, +(((plate - floor) * BLDG_VS)).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+(((b - a - 9) * BLDG_VS)).toFixed(4), +(((d - c - 9) * BLDG_VS)).toFixed(4)],
  };

  return finishV3(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

// A1. c7_dw_camp_outpost_pavilion (176 x 114 x 140) — plaza_pavilion_stall
function buildDwCampOutpostPavilion(id, ctx) {
  const W = 176;
  const H = 114;
  const D = 140;
  const g = grid(W, H, D, BLDG_VS);

  buildSubterraneanBase(g, W, D, stonePaver, cavernRock);
  // Low dry-stone retaining perimeter & flagstone camp deck (x = 16..159, z = 16..123, y = 6)
  g.box(14, 2, 14, 161, 6, 125, stonePaver);
  g.box(14, 7, 14, 161, 14, 18, cavernRock);
  g.box(14, 7, 14, 18, 14, 108, cavernRock);
  g.box(157, 7, 14, 161, 14, 108, cavernRock);

  // Heavy mine-timber & slate + waxed-canvas command pavilion shelter (x = 24..151, z = 20..92, y = 50..113)
  for (const px of [28, 72, 104, 147]) {
    for (const pz of [24, 86]) {
      if ((px === 72 || px === 104) && pz === 86) continue;
      g.box(px - 2, 7, pz - 2, px + 2, 68, pz + 2, darkTimber);
      strand(g, [[px, 44, pz], [px, 56, pz === 24 ? 34 : 76]], mineOak, 1.2);
    }
  }
  for (let z = 18; z <= 92; z += 1) {
    const v = Math.abs(z - 55) / 37;
    const ry = 54 + Math.round(46 * (1 - v));
    const cover = z % 9 < 4 ? campCanvas : slateRoof;
    g.box(22, ry - 3, z, 153, ry, z, cover);
  }
  // Skylight beacon mast & brass wind-vane at pavilion ridge reaching y = 113
  g.box(86, 99, 54, 89, 108, 56, darkTimber);
  g.ellipsoid(87, 110, 55, 2.5, 2.5, 2.5, 0xffcd62, MAT_GLOW);
  g.set(87, 113, 55, chasedBrass(87, 113, 55), MAT_METAL);

  // Deepwell map sand-table, coiled climbing-rope rack & boiling march-soup cauldron under pavilion
  g.box(40, 7, 36, 76, 18, 58, mineOak);
  g.box(38, 19, 34, 78, 20, 60, pinePlank);
  g.box(44, 21, 38, 72, 22, 56, fluoriteGlaze);
  // Soup firepit & iron cauldron on east bay
  g.box(116, 7, 36, 138, 12, 58, fireBrick);
  g.box(121, 11, 41, 133, 13, 53, 0xff7424, MAT_GLOW);
  lathe(g, 127, 47, [[13, 6], [19, 8], [24, 7]], forgedIron, MAT_METAL);
  g.ellipsoid(127, 24, 47, 6, 1, 6, honeyGlaze);

  const clearPassage = { x0: 62, x1: 113, y0: 7, y1: 46, z0: 84, z1: 121 };
  g.box(clearPassage.x0, 4, clearPassage.z0, clearPassage.x1, 6, clearPassage.z1, stonePaver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '深井浅层台地石木帆布前哨指挥凉亭与行军汤锅营',
    deck: { x0: 16, x1: 159, z0: 16, z1: 123, y: 6 },
    clearPassage,
    canopyY: 52,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// A2. c7_dw_camp_cliff_lee_shelter (196 x 146 x 156) — 2-story cliffside house()
function buildDwCampCliffLeeShelter(id, ctx) {
  return buildDeepwellTwoStoryLodge(
    id,
    ctx,
    {
      W: 196,
      H: 146,
      D: 156,
      a: 20,
      b: 163,
      c: 26,
      d: 133,
      plate: 98,
      wallPaint: slateAshlar,
      roofPaint: slateRoof,
      floorPaint: darkFlagstone,
      rooms: ['暖炕烘靴避风石堂', '防落石吊床休整阁'],
      glowHex: 0xffb852,
    },
    (g, { mid, c, floor }) => {
      // Towering overhanging subterranean cavern rock cliff behind north wall (z = 2..25, y = 2..145)
      for (let x = 6; x <= 189; x += 1) {
        const cragTop = 116 + Math.round(18 * Math.sin(x * 0.06) + 10 * Math.cos(x * 0.13));
        const depth = 22 + Math.round(3 * Math.sin(x * 0.09));
        g.box(x, 2, 2, x, Math.min(144, cragTop), depth, cavernRock);
      }
      g.box(88, 120, 6, 98, 145, 16, cavernRock);
      // Warm stone-kang heated sleeping platform, roaring hearth & boot-drying rack on 1F
      g.box(mid + 8, 4, c + 6, 154, 15, c + 30, fireBrick);
      g.box(mid + 10, 16, c + 8, 152, 17, c + 28, burlapWeave);
      g.box(mid - 14, 4, c + 5, mid + 6, 46, c + 16, fireBrick);
      g.box(mid - 9, 6, c + 11, mid + 1, 16, c + 16, 0xff6e22, MAT_GLOW);
      // Suspended canvas hammocks & patrol gear chests on 2F
      for (const hz of [c + 18, c + 44]) {
        strand(g, [[mid + 12, floor + 14, hz], [mid + 34, floor + 9, hz], [154, floor + 14, hz]], campCanvas, 2.2);
      }
      // East side covered firewood & piton rack shed (x = 164..191)
      g.box(164, 3, 36, 191, 44, 118, darkTimber);
      g.box(166, 4, 40, 188, 22, 114, cutEndgrain);
    }
  );
}

// A3. c7_dw_camp_dark_river_boatyard (216 x 128 x 124) — bridge_aqueduct
function buildDwCampDarkRiverBoatyard(id, ctx) {
  const W = 216;
  const H = 128;
  const D = 124;
  const g = grid(W, H, D, BLDG_VS);

  buildSubterraneanBase(g, W, D, darkFlagstone, mossStone);
  // Bioluminescent underground river channel flowing north-south (x = 56..159)
  g.box(56, 2, 0, 159, 3, D - 1, darkWater);
  g.box(0, 2, 0, 55, 34, D - 1, mossStone);
  g.box(160, 2, 0, W - 1, 34, D - 1, mossStone);

  // Heavy timber-and-stone boatyard trestle bridge deck (x = 22..193, z = 40..81, y = 36, rise <= 4)
  for (let x = 22; x <= 193; x += 1) {
    const inChannel = x >= 58 && x <= 157;
    const u = Math.abs(x - 107.5) / 86;
    const topY = 35 + Math.round(3 * (1 - u * u));
    const botY = inChannel ? topY - 4 : 3;
    g.box(x, botY, 36, x, topY - 1, 85, inChannel ? darkTimber : mossStone);
    g.box(x, topY, 40, x, topY, 81, pinePlank);
  }
  // Timber guardrails & tung-oil caulking racks OUTSIDE deck z = 40..81 (at z = 36..38 and z = 83..85)
  buildRail(g, 22, 193, 37, 36, 85, { x0: 88, x1: 126, z0: 82, z1: 86 });

  // Moored flat-bottomed subterranean exploration skiff in front slipway cove (x = 76..136, z = 92..114)
  for (let x = 76; x <= 136; x += 1) {
    const t = Math.abs(x - 106) / 30;
    const hw = Math.max(3, Math.round(10 * (1 - t * t * 0.72)));
    g.box(x, 4, 103 - hw, x, 6, 103 + hw, darkTimber);
    g.box(x, 7, 103 - hw, x, 11, 103 - hw + 1, mineOak);
    g.box(x, 7, 103 + hw - 1, x, 11, 103 + hw, mineOak);
  }
  g.box(134, 7, 100, 138, 12, 106, forgedIron, MAT_METAL); // iron-clad bow prow

  // Boatwright gantry hoist tower on West quay (x = 6..25, z = 32..89, y = 35..127)
  g.box(6, 35, 32, 25, 92, 89, mossStone);
  lockRoof(g, {
    x0: 6,
    x1: 25,
    z0: 32,
    z1: 89,
    plate: 92,
    rise: 24,
    hip: true,
    kick: 2,
    cover: mossTileRoof,
    wall: mossStone,
    over: 3,
  });
  // Projecting timber boat-hoist crane jib & glowing river beacon reaching y = 127
  strand(g, [[22, 88, 60], [52, 118, 60]], darkTimber, 2.2);
  strand(g, [[22, 72, 60], [44, 108, 60]], mineOak, 1.4);
  g.box(51, 96, 59, 53, 127, 61, forgedIron, MAT_METAL);
  g.ellipsoid(52, 93, 60, 3, 3.5, 3, 0x7ef5d8, MAT_GLOW);

  const underVoid = { x0: 66, x1: 149, y0: 4, y1: 30, z0: 36, z1: 85 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, underVoid.z1);

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '深井地下暗河跨水修船木栈坞与龙门吊船滑车台',
    archRiseCells: 4,
    deck: { x0: 22, x1: 193, z0: 40, z1: 81, y: 36 },
    underVoid,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// A4. c7_dw_camp_adit_supply_hearth (164 x 124 x 132) — plaza_pavilion_stall
function buildDwCampAditSupplyHearth(id, ctx) {
  const W = 164;
  const H = 124;
  const D = 132;
  const g = grid(W, H, D, BLDG_VS);
  const cx = 82;

  buildSubterraneanBase(g, W, D, darkFlagstone, basaltWall);
  g.box(12, 2, 12, 151, 6, 119, darkFlagstone);
  g.box(16, 6, 16, 147, 6, 115, stonePaver);

  // Twin-chamber red-brick coal hearth & tall iron-banded chimney stack at rear center (y = 7..123)
  g.box(cx - 26, 7, 20, cx + 26, 48, 44, fireBrick);
  // Left anthracite tool-repair forge chamber + right slow-simmer bean-stew hearth
  g.box(cx - 20, 9, 38, cx - 6, 22, 45, 0xff641e, MAT_GLOW);
  g.box(cx + 6, 9, 38, cx + 20, 22, 45, 0xffa638, MAT_GLOW);
  lathe(g, cx + 13, 47, [[10, 6], [17, 7], [21, 6]], forgedIron, MAT_METAL);
  g.box(cx - 12, 49, 24, cx + 12, 118, 40, fireBrick);
  for (const by of [68, 92, 114]) {
    g.box(cx - 13, by, 23, cx + 13, by + 2, 41, forgedIron, MAT_METAL);
  }
  g.ellipsoid(cx, 121, 32, 5, 2.5, 5, 0xff8528, MAT_GLOW);
  g.set(cx, 123, 32, 0xffd26a);

  // Vaulted basalt & timber adit supply canopy covering rear 60% of deck (z = 16..76, y = 52..98)
  for (const px of [20, 52, 112, 143]) {
    for (const pz of [20, 72]) {
      g.box(px - 3, 7, pz - 3, px + 3, 66, pz + 3, basaltWall);
    }
  }
  for (let z = 16; z <= 76; z += 1) {
    const u = Math.abs(z - 46) / 31;
    const vy = 54 + Math.round(32 * (1 - u * u));
    g.box(18, vy - 3, z, 145, vy, z, rustTileRoof);
  }

  // Anvil & pickaxe repair bench on west bay; narrow-gauge iron minecart rail spur & ore cart on east bay
  g.box(28, 7, 48, 44, 17, 58, forgedIron, MAT_METAL);
  g.box(122, 7, 46, 124, 8, 112, darkSteel, MAT_METAL);
  g.box(136, 7, 46, 138, 8, 112, darkSteel, MAT_METAL);
  g.box(120, 10, 52, 140, 24, 72, forgedIron, MAT_METAL);
  g.box(122, 24, 54, 138, 27, 70, chasedBrass, MAT_METAL);

  const clearPassage = { x0: 54, x1: 109, y0: 7, y1: 46, z0: 78, z1: 113 };
  g.box(clearPassage.x0, 4, clearPassage.z0, clearPassage.x1, 6, clearPassage.z1, stonePaver);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '深井矿道交汇玄武岩双膛红砖暖炉补给站与矿车端台',
    deck: { x0: 16, x1: 147, z0: 16, z1: 115, y: 6 },
    clearPassage,
    canopyY: 52,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

// A5. c7_dw_camp_glowmoss_apothecary (184 x 162 x 148) — MUST use 2-story house() (matches /apothecary/)!
function buildDwCampGlowmossApothecary(id, ctx) {
  return buildDeepwellTwoStoryLodge(
    id,
    ctx,
    {
      W: 184,
      H: 162,
      D: 148,
      a: 18,
      b: 161,
      c: 16,
      d: 125,
      plate: 99,
      wallPaint: mossStone,
      roofPaint: mossTileRoof,
      floorPaint: mossPaver,
      rooms: ['萤石百草蒸馏配药堂', '净麻绷带伤员休养阁'],
      glowHex: 0x72f5d0,
    },
    (g, { mid, c, d, floor }) => {
      // 1F copper herbal distillation alembic, herb drawer wall & antidote counter
      g.box(mid + 12, 4, c + 6, 150, 34, c + 12, darkTimber);
      g.box(mid + 14, 4, c + 28, 146, 18, c + 38, mineOak);
      lathe(g, mid + 26, c + 33, [[19, 5], [25, 6], [30, 2.5]], copperMetal, MAT_METAL);
      strand(g, [[mid + 26, 30, c + 33], [mid + 38, 26, c + 33], [mid + 38, 19, c + 33]], copperMetal, 1, MAT_METAL);

      // 2F clean linen recovery cots & fluorite bedside lamps
      for (const bx of [mid + 10, mid + 36]) {
        g.box(bx, floor + 1, c + 14, bx + 18, floor + 8, c + 48, mineOak);
        g.box(bx + 1, floor + 9, c + 15, bx + 17, floor + 11, c + 47, moonSilk);
        g.box(bx + 2, floor + 12, c + 16, bx + 16, floor + 13, c + 23, crimsonCloth);
      }

      // Glowing bioluminescent moss patches & soaring octagonal fluorite crystal cluster atop roof reaching y = 161
      for (let gx = 36; gx <= 144; gx += 18) {
        g.ellipsoid(gx, 118, 52, 7, 2.5, 6, greenMoss);
        g.ellipsoid(gx + 4, 120, 88, 6, 2.5, 5, fluoriteGlaze, MAT_GLOW);
      }
      // Roof fluorite lantern spire at center (mid, 70) reaching y = 161
      g.box(mid - 8, 126, 63, mid + 8, 140, 77, mossStone);
      for (let y = 141; y <= 161; y += 1) {
        const r = Math.max(1, Math.round(7 * (1 - (y - 141) / 21)));
        g.box(mid - r, y, 70 - r, mid + r, y, 70 + r, 0x6ef7d4, MAT_GLOW);
      }
      // Raised fluorite herb planter beds flanking front courtyard
      for (const px of [6, 166]) {
        g.box(px, 3, 28, px + 11, 11, 112, mossStone);
        g.box(px + 2, 12, 32, px + 9, 15, 108, greenMoss);
        g.ellipsoid(px + 5, 17, 70, 3, 4, 3, 0x7ef7d8, MAT_GLOW);
      }
      void d;
    }
  );
}

// A6. c7_dw_camp_winch_cage_station (148 x 198 x 136) — tower_belfry_scaffold
function buildDwCampWinchCageStation(id, ctx) {
  const W = 148;
  const H = 198;
  const D = 136;
  const g = grid(W, H, D, BLDG_VS);
  const cx = 74;
  const cz = 64;

  buildSubterraneanBase(g, W, D, darkFlagstone, basaltWall);
  g.box(14, 2, 14, 133, 4, 121, darkFlagstone);

  // Heavy iron-riveted basalt lower hoist base (x = 26..121, z = 20..105, y = 4..50)
  g.box(26, 4, 20, 121, 50, 105, basaltWall);
  for (const qx of [26, 115]) {
    for (const qz of [20, 99]) {
      g.box(qx - 2, 4, qz - 2, qx + 7, 52, qz + 7, forgedIron, MAT_METAL);
    }
  }

  // Three stepped hoist-inspection platforms (y = 52, y = 96, y = 140) with open corner columns
  const p1 = { x0: 30, x1: 117, z0: 24, z1: 99, y: 52 };
  const p2 = { x0: 34, x1: 113, z0: 28, z1: 95, y: 96 };
  const p3 = { x0: 38, x1: 109, z0: 32, z1: 91, y: 140 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, pinePlank);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, forgedIron, MAT_METAL);
    buildRail(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, { x0: cx - 10, x1: cx + 10, z0: p.z1 - 2, z1: p.z1 + 1 });
  }
  // Four riveted iron-and-timber headframe columns rising to winch crown deck y = 172 (above p3.y + 29 = 169!)
  for (const px of [38, 103]) {
    for (const pz of [32, 85]) {
      g.box(px, 51, pz, px + 6, 173, pz + 6, forgedIron, MAT_METAL);
      g.box(px + 1, 51, pz + 1, px + 5, 173, pz + 5, darkTimber);
    }
  }
  // Ladders linking p1 -> p2 -> p3
  for (const [y0, y1, lz] of [
    [52, 96, 29],
    [96, 140, 33],
  ]) {
    g.box(cx - 3, y0, lz, cx - 2, y1, lz + 1, darkTimber);
    g.box(cx + 2, y0, lz, cx + 3, y1, lz + 1, darkTimber);
    for (let y = y0 + 3; y < y1; y += 4) g.box(cx - 2, y, lz, cx + 2, y, lz + 1, pinePlank);
  }
  // Timber ratchet brake lever & brass signal bell on p1
  strand(g, [[46, 53, 84], [46, 67, 92]], mineOak, 1.5);
  lathe(g, 102, 86, [[62, 3.5], [66, 2.5], [68, 1.5]], chasedBrass, MAT_METAL);
  g.box(102, 53, 86, 103, 69, 87, darkTimber);

  // Upper cast-iron winch drum & giant toothed gear wheel at y = 172..197 + suspended iron hoist cage on south shaft!
  g.box(36, 172, 30, 111, 176, 114, forgedIron, MAT_METAL);
  for (let x = 52; x <= 95; x += 1) {
    g.ellipsoid(x, 183, 74, 1, 8, 8, x % 5 === 0 ? chasedBrass : darkSteel, MAT_METAL);
  }
  // Giant toothed cast-iron gear wheel reaching y = 197
  for (let dy = -14; dy <= 14; dy += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 14 && (d >= 10 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
        g.box(50, 183 + dy, 74 + dz, 52, 183 + dy, 74 + dz, chasedBrass, MAT_METAL);
      }
    }
  }
  g.set(51, 197, 74, chasedBrass(51, 197, 74), MAT_METAL);

  // Heavy iron hoist chain dropping from cantilevered headframe beam (z = 112) to suspended iron-bar freight cage!
  g.box(cx - 1, 98, 111, cx + 1, 172, 113, forgedIron, MAT_METAL);
  // Suspended iron cage (x = 58..90, y = 62..97, z = 102..122 — completely outside platforms & clearPassage!)
  g.box(58, 62, 102, 90, 64, 122, pinePlank);
  g.box(58, 95, 102, 90, 97, 122, forgedIron, MAT_METAL);
  for (const cxBar of [58, 66, 74, 82, 90]) {
    g.box(cxBar, 64, 102, cxBar, 95, 102, forgedIron, MAT_METAL);
    g.box(cxBar, 64, 122, cxBar, 95, 122, forgedIron, MAT_METAL);
  }
  g.ellipsoid(cx, 92, 112, 2.5, 3, 2.5, 0xffc658, MAT_GLOW);

  const clearPassage = { x0: 56, x1: 91, y0: 5, y1: 44, z0: 20, z1: 98 };
  g.box(clearPassage.x0, 2, clearPassage.z0, clearPassage.x1, 4, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);
  void cz;

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '深井百层竖井铸铁巨轮绞盘塔与悬吊铁笼升降站',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finishV3(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * 3. Part B Helpers & 18 Living NPC Livelihood Vignettes (0.0065m - 0.007m)
 * ========================================================================== */

function buildVignetteBase(g, cx, cz, rx, rz, h, rimPaint, topPaint) {
  for (let y = 0; y <= h; y += 1) {
    const arx = rx - (y >= h - 1 ? 1 : 0);
    const arz = rz - (y >= h - 1 ? 1 : 0);
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const u = Math.abs(dx) / Math.max(1, arx);
        const v = Math.abs(dz) / Math.max(1, arz);
        if (u <= 1 && v <= 1 && u + v <= 1.56) {
          const isEdge = u > 0.86 || v > 0.86 || u + v > 1.42 || y <= 2;
          const fn = isEdge ? rimPaint : topPaint;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
        }
      }
    }
  }
}

function sculptCurve(g, pts, colorFn, matKey = 1) {
  for (let s = 0; s < pts.length - 1; s += 1) {
    const a = pts[s];
    const b = pts[s + 1];
    const steps = Math.max(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      if (r <= 0.85) {
        g.set(Math.round(x), Math.round(y), Math.round(z), typeof colorFn === 'function' ? colorFn(Math.round(x), Math.round(y), Math.round(z)) : colorFn, matKey);
      } else {
        g.ellipsoid(x, y, z, r, r, r, colorFn, matKey);
      }
    }
  }
}

// B7. c7_dw_npc_mill_water_dispute — 磨坊争水案
function buildNpcMillWaterDispute(id, ctx) {
  const g = grid(88, 72, 78, PROP_VS);
  buildVignetteBase(g, 44, 39, 36, 31, 7, cavernRock, stonePaver);

  // Stone millrace flume walls, flowing upper stream & dry downstream vegetable ditch
  g.box(14, 8, 22, 74, 22, 27, slateAshlar);
  g.box(14, 8, 49, 74, 22, 54, slateAshlar);
  g.box(14, 8, 28, 42, 15, 48, darkWater);
  g.box(46, 8, 28, 74, 9, 48, burlapWeave); // parched silt bed downstream

  // Timber sluice gate posts, brass water-level gauge ruler & notched oak sluice gate board
  g.box(41, 8, 20, 46, 62, 25, darkTimber);
  g.box(41, 8, 51, 46, 62, 56, darkTimber);
  g.box(40, 58, 20, 47, 63, 56, mineOak);
  g.box(43, 10, 27, 44, 46, 49, pinePlank); // dropped sluice gate blocking flow
  g.box(42, 46, 36, 45, 58, 39, forgedIron, MAT_METAL); // lifting screw rod
  // Engraved brass water-depth gauge strip on north pier
  g.box(38, 9, 28, 39, 36, 29, chasedBrass, MAT_METAL);

  // Qin Granny's wooden water bucket & carrying pole waiting on the dry bank (+Z)
  lathe(g, 60, 62, [[8, 6], [14, 7], [21, 7.5]], mineOak);
  lathe(g, 60, 62, [[12, 7.3], [13, 7.3]], forgedIron, MAT_METAL);
  strand(g, [[54, 21, 62], [60, 27, 62], [66, 21, 62]], forgedIron, 0.9, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B8. c7_dw_npc_smith_dowry_blade — 铁匠嫁女礼
function buildNpcSmithDowryBlade(id, ctx) {
  const g = grid(90, 52, 74, PROP_VS_FINE);
  buildVignetteBase(g, 45, 37, 37, 29, 6, darkTimber, mineOak);

  // Open crimson-velvet lined walnut dowry presentation box (x = 16..74, z = 22..48)
  g.box(16, 7, 22, 74, 15, 48, darkTimber);
  g.box(19, 13, 25, 71, 16, 45, crimsonCloth);
  // Tilted open lid at rear (-Z) with brass corner clasps
  for (let h = 0; h <= 20; h += 1) {
    const zLid = 21 - Math.floor(h * 0.35);
    g.box(16, 15 + h, zLid, 74, 16 + h, zLid + 2, darkTimber);
    if (h >= 3 && h <= 17) g.box(20, 15 + h, zLid + 2, 70, 15 + h, zLid + 2, crimsonCloth);
  }
  for (const bx of [16, 72]) {
    g.box(bx, 13, 47, bx + 2, 16, 49, chasedBrass, MAT_METAL);
  }

  // Masterwork Veinsilver-edged dowry chef's cleaver & paring knife resting on the velvet pad
  g.box(23, 17, 33, 35, 20, 36, darkTimber);
  g.box(35, 17, 32, 36, 21, 37, chasedBrass, MAT_METAL);
  g.box(37, 17, 29, 64, 19, 39, brightSteel, MAT_METAL);
  g.box(37, 18, 39, 64, 18, 40, 0x7ef6ff, MAT_GLOW); // glowing Veinsilver cutting edge!

  // Dual-grit sharpening whetstone block & two silver earnest ingots on front apron (+Z)
  g.box(22, 7, 53, 44, 12, 61, slateAshlar);
  g.box(22, 12, 53, 44, 14, 61, limePlaster);
  for (const ix of [56, 66]) {
    lathe(g, ix, 57, [[7, 3.5], [10, 2.5], [12, 4.2]], brightSteel, MAT_METAL);
  }
  return finishV3(id, g, ctx);
}

// B9. c7_dw_npc_lost_salt_packtrain — 走失驮盐队
function buildNpcLostSaltPacktrain(id, ctx) {
  const g = grid(88, 76, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 7, cavernRock, stonePaver);

  // Broken timber pack-mule saddle frame & torn leather cinch resting on rocky trail
  strand(g, [[22, 8, 28], [32, 28, 34], [42, 8, 28]], mineOak, 2.2);
  strand(g, [[22, 8, 48], [32, 28, 44], [42, 8, 48]], mineOak, 2.2);
  g.box(28, 24, 28, 36, 27, 49, pinePlank);
  strand(g, [[25, 16, 38], [16, 8, 52]], darkTimber, 1.4);

  // Two bulging burlap rock-salt sacks + spilled white salt crystal mound
  g.ellipsoid(52, 16, 34, 11, 9, 9, burlapWeave);
  g.ellipsoid(52, 25, 34, 4, 2.5, 4, crimsonCloth);
  g.ellipsoid(48, 14, 53, 10, 7.5, 8.5, burlapWeave);
  g.ellipsoid(60, 10, 56, 8, 3.5, 7, saltCrystal);
  g.ellipsoid(63, 12, 57, 3, 3, 3, 0xd8f6ff, MAT_GLOW);

  // Wooden trail signpost hung with a chased-brass mule caravan bell
  g.box(68, 8, 24, 72, 68, 28, darkTimber);
  g.box(54, 58, 25, 73, 62, 27, mineOak);
  g.box(58, 52, 26, 59, 58, 26, forgedIron, MAT_METAL);
  lathe(g, 58, 26, [[44, 5], [48, 4], [52, 2]], chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B10. c7_dw_npc_hunter_takes_pupil — 老猎人收徒
function buildNpcHunterTakesPupil(id, ctx) {
  const g = grid(86, 86, 76, PROP_VS);
  buildVignetteBase(g, 43, 38, 35, 30, 6, darkTimber, greenMoss);

  // Tripod timber stand & concentric woven-straw archery target disc
  strand(g, [[24, 7, 24], [38, 68, 32]], darkTimber, 2.0);
  strand(g, [[52, 7, 24], [38, 68, 32]], darkTimber, 2.0);
  strand(g, [[38, 7, 16], [38, 68, 32]], darkTimber, 2.0);

  for (let dy = -18; dy <= 18; dy += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 18) {
        const fn = r <= 4 ? crimsonCloth : r <= 9 ? moonSilk : r <= 14 ? indigoSilk : goldenStraw;
        g.box(38 + dx, 46 + dy, 33, 38 + dx, 46 + dy, 37, fn);
      }
    }
  }
  // Two white-fletched practice arrows embedded in bullseye & inner ring
  for (const [ax, ay] of [
    [38, 46],
    [43, 50],
  ]) {
    g.box(ax, ay, 37, ax, ay, 55, pinePlank);
    g.box(ax - 2, ay, 52, ax + 2, ay + 1, 55, moonSilk);
  }

  // Leather quiver with arrows, recurve hunting bow & pine stump with skinning knife
  lathe(g, 64, 34, [[7, 5.5], [22, 6], [34, 6.5]], mineOak);
  for (const qx of [62, 65, 67]) {
    g.box(qx, 34, 33, qx, 48, 35, moonSilk);
  }
  sculptCurve(g, [[17, 8, 44, 1.5], [13, 34, 48, 2.0], [18, 60, 44, 1.5]], mineOak);
  strand(g, [[17, 9, 44], [18, 59, 44]], burlapWeave, 0.8);
  lathe(g, 63, 54, [[7, 7], [18, 6.5]], cutEndgrain);
  g.box(63, 19, 54, 64, 29, 56, brightSteel, MAT_METAL);
  g.box(63, 29, 54, 64, 34, 56, darkTimber);
  return finishV3(id, g, ctx);
}

// B11. c7_dw_npc_tavern_tab_slate — 酒馆欠账单
function buildNpcTavernTabSlate(id, ctx) {
  const g = grid(88, 76, 72, PROP_VS_FINE);
  buildVignetteBase(g, 44, 36, 36, 28, 7, darkTimber, pinePlank);

  // Upright oak-framed black-slate chalk tab board scored with white chalk tally marks
  g.box(16, 8, 22, 54, 68, 27, darkTimber);
  g.box(19, 12, 25, 51, 64, 28, basaltWall);
  for (let row = 20; row <= 56; row += 9) {
    g.box(23, row, 28, 35, row + 1, 29, saltCrystal);
    for (let t = 39; t <= 47; t += 2) {
      g.box(t, row - 1, 28, t, row + 3, 29, saltCrystal);
    }
  }

  // Wooden merchant abacus (算盘) lying on counter front-left (x = 18..48, z = 40..56)
  g.box(18, 8, 40, 48, 11, 56, darkTimber);
  g.box(20, 9, 42, 46, 9, 54, mineOak);
  for (let rx = 22; rx <= 44; rx += 4) {
    g.box(rx, 10, 42, rx, 10, 54, bambooWood);
    g.box(rx - 1, 10, 44, rx + 1, 11, 45, chasedBrass, MAT_METAL);
    g.box(rx - 1, 10, 49, rx + 1, 11, 52, chasedBrass, MAT_METAL);
  }

  // Hammered copper ale flagon, foaming wooden mug & spiked paper IOU bill spindle
  lathe(g, 66, 30, [[8, 7], [16, 9], [28, 6], [35, 7]], copperMetal, MAT_METAL);
  strand(g, [[73, 16, 30], [78, 23, 30], [72, 31, 30]], copperMetal, 1.2, MAT_METAL);
  lathe(g, 60, 50, [[8, 5.5], [20, 5.5]], mineOak);
  g.ellipsoid(60, 21, 50, 5, 2, 5, saltCrystal);
  g.box(71, 8, 48, 77, 10, 54, darkTimber);
  g.box(74, 11, 51, 74, 28, 51, chasedBrass, MAT_METAL);
  g.box(71, 13, 48, 77, 17, 54, limePlaster);
  return finishV3(id, g, ctx);
}

// B12. c7_dw_npc_blighted_seed_grain — 歉收麦种荒
function buildNpcBlightedSeedGrain(id, ctx) {
  const g = grid(92, 54, 78, PROP_VS);
  buildVignetteBase(g, 46, 39, 38, 31, 6, darkTimber, pinePlank);

  // Two woven bamboo winnowing trays side by side: golden plump wheat vs damp blighted seed
  for (const [cx, cz, grainFn] of [
    [28, 40, honeyGlaze],
    [62, 40, basaltWall],
  ]) {
    lathe(g, cx, cz, [[7, 13], [10, 15], [13, 15.5]], bambooWood);
    g.ellipsoid(cx, 12, cz, 12.5, 3.5, 12.5, grainFn);
  }
  // Open burlap seed sack behind left tray & stoneware wood-ash desiccant jar behind right
  g.ellipsoid(28, 20, 20, 10, 13, 8, burlapWeave);
  g.ellipsoid(28, 32, 20, 7, 2.5, 6, goldenStraw);
  lathe(g, 66, 20, [[7, 7], [16, 9.5], [24, 6.5], [27, 7.5]], fireBrick);
  g.ellipsoid(66, 27, 20, 6, 1.5, 6, limePlaster);

  // Brass-rimmed seed-inspection magnifying glass resting between the two trays
  g.box(45, 13, 55, 47, 15, 65, darkTimber);
  for (let a = 0; a < 24; a += 1) {
    const rad = (a / 24) * Math.PI * 2;
    g.box(46 + Math.round(Math.cos(rad) * 6), 14, 48 + Math.round(Math.sin(rad) * 6), 46 + Math.round(Math.cos(rad) * 6), 16, 48 + Math.round(Math.sin(rad) * 6), chasedBrass, MAT_METAL);
  }
  g.ellipsoid(46, 15, 48, 5, 1, 5, 0xbaf6ff, MAT_GLOW);
  return finishV3(id, g, ctx);
}

// B13. c7_dw_npc_boatwright_hull_plank — 船工修舱木
function buildNpcBoatwrightHullPlank(id, ctx) {
  const g = grid(96, 60, 76, PROP_VS);
  buildVignetteBase(g, 48, 38, 40, 30, 6, mossStone, stonePaver);

  // Twin heavy timber steam-bending saw-horses & curved golden-teak hull strake plank clamped in iron C-clamps
  for (const sx of [26, 70]) {
    strand(g, [[sx - 2, 7, 24], [sx, 24, 34], [sx + 2, 7, 44]], darkTimber, 2.2);
    g.box(sx - 3, 22, 24, sx + 3, 25, 44, darkTimber);
  }
  for (let x = 14; x <= 82; x += 1) {
    const u = (x - 48) / 34;
    const archY = 26 + Math.round(9 * (1 - u * u));
    g.box(x, archY, 27, x, archY + 3, 41, pinePlank);
  }
  // Iron C-clamps locking the bent hull strake to the jigs
  for (const cx of [26, 48, 70]) {
    const ay = cx === 48 ? 35 : 29;
    g.box(cx - 1, ay - 7, 25, cx + 1, ay + 6, 27, forgedIron, MAT_METAL);
    g.box(cx - 1, ay + 5, 25, cx + 1, ay + 7, 32, chasedBrass, MAT_METAL);
  }

  // Coopered tung-oil bucket, hemp oakum caulking coil & boatwright's wooden caulking mallet
  lathe(g, 28, 56, [[7, 6.5], [16, 7.5], [22, 8]], mineOak);
  g.ellipsoid(28, 21, 56, 6.5, 1.5, 6.5, honeyGlaze);
  lathe(g, 50, 56, [[7, 7], [12, 7.5]], goldenStraw);
  g.clearBox(47, 9, 53, 53, 14, 59);
  g.box(68, 7, 50, 70, 9, 63, pinePlank);
  g.box(64, 7, 48, 74, 13, 53, darkTimber);
  return finishV3(id, g, ctx);
}

// B14. c7_dw_npc_apothecary_herb_shortage — 药铺断货潮
function buildNpcApothecaryHerbShortage(id, ctx) {
  const g = grid(88, 82, 74, PROP_VS_FINE);
  buildVignetteBase(g, 44, 37, 36, 29, 6, darkTimber, pinePlank);

  // Multi-drawer wooden apothecary herb cabinet with pulled-out empty drawers & white shortage tags
  g.box(16, 7, 18, 58, 72, 34, darkTimber);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const dx = 19 + col * 13;
      const dy = 12 + row * 14;
      const pulledOut = (row + col) % 2 === 0;
      const zOut = pulledOut ? 41 : 35;
      g.box(dx, dy, 32, dx + 10, dy + 10, zOut, mineOak);
      if (pulledOut) {
        g.clearBox(dx + 2, dy + 3, 34, dx + 8, dy + 10, zOut - 2); // visibly empty herb drawer!
        g.box(dx + 3, dy + 3, zOut, dx + 7, dy + 8, zOut + 1, saltCrystal);
      } else {
        g.box(dx + 4, dy + 5, zOut, dx + 6, dy + 6, zOut + 1, chasedBrass, MAT_METAL);
      }
    }
  }

  // Heavy brass mortar & pestle, urgent herb-bounty notice placard, and last tied green herb bundle
  lathe(g, 30, 54, [[7, 6], [12, 5], [19, 8], [22, 8.5]], chasedBrass, MAT_METAL);
  strand(g, [[30, 16, 54], [36, 30, 58]], chasedBrass, 1.8, MAT_METAL);
  g.box(66, 7, 22, 70, 58, 26, darkTimber);
  g.box(60, 34, 27, 76, 56, 29, pinePlank);
  g.box(62, 37, 29, 74, 53, 30, limePlaster);
  sculptCurve(g, [[54, 9, 54, 4.0], [68, 13, 56, 5.0], [75, 15, 57, 2.5]], greenMoss);
  g.box(61, 8, 52, 64, 15, 59, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B15. c7_dw_npc_apprentice_lost_hammer — 学徒丢铁锤
function buildNpcApprenticeLostHammer(id, ctx) {
  const g = grid(86, 54, 80, PROP_VS);
  buildVignetteBase(g, 43, 40, 35, 32, 8, slateAshlar, cavernRock);

  // Drainage culvert stone channel, iron grate bars & wild grass clumps
  g.clearBox(24, 5, 28, 62, 10, 50);
  g.box(24, 4, 28, 62, 5, 50, darkWater);
  for (let gx = 28; gx <= 58; gx += 6) {
    g.box(gx, 6, 28, gx + 1, 16, 30, forgedIron, MAT_METAL);
  }
  g.ellipsoid(22, 13, 24, 8, 6, 7, greenMoss);
  g.ellipsoid(66, 12, 56, 7, 5, 6, greenMoss);

  // Master machinist's octagonal brass-collared pin-hammer wedged from culvert floor up against the iron grate & stone lip!
  strand(g, [[25, 5, 47], [52, 25, 31]], mineOak, 2.4);
  // Heavy octagonal iron hammerhead with gleaming chased-brass collar bands resting on north culvert wall (z = 24..38)
  g.box(46, 19, 24, 57, 31, 38, forgedIron, MAT_METAL);
  g.box(48, 19, 29, 55, 31, 33, chasedBrass, MAT_METAL);

  // Apprentice's dropped leather tool pouch & forged iron horseshoe on the culvert bank
  g.box(20, 9, 54, 38, 20, 65, darkTimber);
  g.box(27, 15, 65, 31, 18, 66, chasedBrass, MAT_METAL);
  for (let a = 0; a <= 16; a += 1) {
    const rad = (a / 16) * Math.PI * 1.3 - 0.3;
    g.box(55 + Math.round(Math.cos(rad) * 7), 9, 58 + Math.round(Math.sin(rad) * 7), 56 + Math.round(Math.cos(rad) * 7), 11, 59 + Math.round(Math.sin(rad) * 7), darkSteel, MAT_METAL);
  }
  return finishV3(id, g, ctx);
}

// B16. c7_dw_npc_shepherd_dog_pups — 牧犬护幼崽
function buildNpcShepherdDogPups(id, ctx) {
  const g = grid(88, 78, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 6, fireBrick, stonePaver);

  // Old brick-kiln corner wall shelter (-Z/-X) + woven willow-wicker whelping basket
  g.box(14, 7, 16, 46, 38, 22, fireBrick);
  g.box(14, 7, 16, 20, 34, 44, fireBrick);

  // Woven wicker basket lined with golden straw & plaid crimson/wool puppy blanket
  lathe(g, 46, 44, [[7, 15], [13, 17], [20, 18]], goldenStraw);
  g.ellipsoid(46, 15, 44, 14, 4, 14, woolFur);
  g.ellipsoid(42, 17, 42, 9, 3, 8, crimsonCloth);
  // Two curled sleeping puppy silhouettes nestled on the wool blanket!
  g.ellipsoid(41, 20, 41, 4.5, 3.5, 5.5, mineOak);
  g.ellipsoid(51, 20, 46, 4.5, 3.5, 5.0, woolFur);

  // Glazed ceramic puppy milk bowl & shepherd's crooked ash staff with brass herding whistle
  lathe(g, 25, 56, [[7, 5.5], [12, 7]], fluoriteGlaze);
  g.ellipsoid(25, 11, 56, 5, 1, 5, saltCrystal);
  sculptCurve(g, [[68, 7, 30, 2.0], [66, 58, 32, 1.9], [60, 71, 32, 1.8], [55, 65, 32, 1.4]], mineOak);
  g.box(65, 48, 33, 67, 53, 35, chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B17. c7_dw_npc_tea_caravan_rain_halt — 茶商避雨夜
function buildNpcTeaCaravanRainHalt(id, ctx) {
  const g = grid(90, 68, 82, PROP_VS);
  buildVignetteBase(g, 45, 41, 37, 33, 6, cavernRock, pinePlank);

  // Stacked bamboo-woven spring-tea chests draped under a pleated olive rain tarpaulin
  g.box(18, 7, 22, 42, 27, 46, bambooWood);
  g.box(43, 7, 24, 65, 25, 46, bambooWood);
  g.box(26, 28, 25, 52, 46, 45, bambooWood);
  // Waxed rain tarpaulin hooded over the upper tea chests & tied with hemp cord
  for (let x = 16; x <= 66; x += 1) {
    const topY = x >= 24 && x <= 54 ? 48 : 28;
    const pleat = Math.round(Math.sin(x * 0.4) * 1.2);
    g.box(x, topY - 2, 21, x, topY, 47 + pleat, oliveTarp);
    g.box(x, 16, 47 + pleat, x, topY, 48 + pleat, oliveTarp);
  }
  g.box(17, 20, 20, 65, 21, 49, crimsonCloth);

  // Glowing clay charcoal stove boiling a copper ginger-tea kettle & woven bamboo rain-hat (斗笠)
  lathe(g, 28, 60, [[7, 6.5], [15, 7.5], [18, 6.5]], fireBrick);
  g.box(25, 10, 66, 31, 14, 68, 0xff6e22, MAT_GLOW);
  lathe(g, 28, 60, [[19, 6], [25, 7], [29, 4]], copperMetal, MAT_METAL);
  strand(g, [[22, 25, 60], [28, 33, 60], [34, 25, 60]], forgedIron, 1.0, MAT_METAL);

  // Conical woven bamboo rain-hat leaning on right corner
  for (let r = 13; r >= 1; r -= 1) {
    lathe(g, 64, 58, [[7 + (13 - r), r], [8 + (13 - r), Math.max(1, r - 1)]], goldenStraw);
  }
  return finishV3(id, g, ctx);
}

// B18. c7_dw_npc_mason_sprained_wrist — 石匠伤手事
function buildNpcMasonSprainedWrist(id, ctx) {
  const g = grid(88, 72, 78, PROP_VS);
  buildVignetteBase(g, 44, 39, 36, 31, 6, slateAshlar, stonePaver);

  // Half-carved limestone guardian-beast bridge baluster capital (rough quarry block left, carved relief right!)
  g.box(22, 7, 22, 54, 15, 50, limePlaster);
  g.box(24, 16, 24, 52, 48, 48, limePlaster);
  // Rough quarry tooth marks on left half; carved architectural volutes & lion brow on right half
  g.box(23, 22, 23, 36, 46, 49, cavernRock);
  g.ellipsoid(43, 36, 48, 7, 8, 5, limePlaster);
  g.ellipsoid(46, 48, 38, 6, 6, 6, boneIvory);
  relief(g, 37, 18, 49, 14, 14, slateAshlar);

  // Mason's round wooden mallet, steel stone-chisel, ceramic medicinal liniment bottle & linen splint roll
  g.box(62, 7, 24, 65, 22, 27, mineOak);
  lathe(g, 63, 25, [[22, 6.5], [32, 6.5]], darkTimber);
  g.box(58, 7, 38, 76, 9, 41, brightSteel, MAT_METAL);

  lathe(g, 66, 56, [[7, 5], [16, 6.5], [23, 2.5], [27, 3]], fluoriteGlaze);
  g.box(65, 27, 55, 67, 29, 57, crimsonCloth);
  lathe(g, 28, 59, [[7, 4.5], [16, 4.5]], moonSilk);
  g.box(34, 7, 56, 48, 9, 62, bambooWood); // bamboo wrist splints
  return finishV3(id, g, ctx);
}

// B19. c7_dw_npc_beekeeper_hive_move — 蜂农迁箱忙
function buildNpcBeekeeperHiveMove(id, ctx) {
  const g = grid(88, 74, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 6, darkTimber, greenMoss);

  // Slatted wooden beehive box tied with hemp transport rope & protective gauze veil corner
  g.box(18, 7, 22, 52, 44, 50, pinePlank);
  for (const hy of [18, 31, 43]) {
    g.box(17, hy, 21, 53, hy + 2, 51, mineOak);
  }
  g.box(30, 10, 50, 40, 12, 52, darkTimber); // hive flight entrance board
  g.box(16, 45, 20, 54, 50, 52, goldenStraw);
  g.box(33, 7, 20, 36, 51, 52, burlapWeave);

  // Lifted wooden honeycomb frame dripping golden honey + copper bellows bee-smoker & wildflower pot
  g.box(56, 7, 24, 72, 38, 28, mineOak);
  g.box(58, 10, 25, 70, 35, 27, honeyGlaze);
  g.ellipsoid(64, 24, 28, 3, 4, 1.5, 0xffcf48, MAT_GLOW);

  lathe(g, 64, 52, [[7, 6], [22, 6], [28, 2.5]], copperMetal, MAT_METAL);
  g.box(55, 9, 48, 58, 21, 56, darkTimber); // smoker bellows
  lathe(g, 26, 60, [[7, 5], [15, 6.5]], fireBrick);
  g.ellipsoid(26, 19, 60, 6, 5, 6, greenMoss);
  g.ellipsoid(24, 23, 59, 2.5, 2, 2.5, 0xffd24c, MAT_GLOW);
  g.ellipsoid(29, 22, 62, 2.5, 2, 2.5, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B20. c7_dw_npc_widow_leaky_thatch — 寡妇修漏屋
function buildNpcWidowLeakyThatch(id, ctx) {
  const g = grid(92, 80, 78, PROP_VS);
  buildVignetteBase(g, 46, 39, 38, 31, 6, cavernRock, pinePlank);

  // Two bound golden reed-thatch sheaves & leaning bamboo roof-repair ladder section
  for (const [sz, topY] of [
    [28, 22],
    [40, 20],
  ]) {
    sculptCurve(g, [[16, 12, sz, 6.5], [36, topY, sz, 7.0], [54, 11, sz, 5.0]], goldenStraw);
    g.box(33, 8, sz - 7, 36, topY + 6, sz + 7, crimsonCloth);
  }
  // Angled bamboo repair ladder rising to y = 73
  strand(g, [[52, 7, 52], [68, 72, 22]], bambooWood, 2.0);
  strand(g, [[66, 7, 52], [80, 72, 22]], bambooWood, 2.0);
  for (let s = 1; s <= 5; s += 1) {
    const t = s / 6;
    const yRung = Math.round(7 + 65 * t);
    const zRung = Math.round(52 - 30 * t);
    const x0 = Math.round(52 + 16 * t);
    g.box(x0, yRung, zRung - 1, x0 + 13, yRung + 1, zRung + 1, bambooWood);
  }

  // Hammered copper rain-catching basin brimming with rippled water + wooden thatching needle & twine
  lathe(g, 30, 56, [[7, 9], [11, 11], [15, 12]], copperMetal, MAT_METAL);
  g.ellipsoid(30, 13, 56, 10, 1.5, 10, darkWater);
  g.ellipsoid(30, 14, 56, 3, 1, 3, 0x9ef4ff, MAT_GLOW);
  return finishV3(id, g, ctx);
}

// B21. c7_dw_npc_watchman_lamp_oil — 巡夜缺灯油
function buildNpcWatchmanLampOil(id, ctx) {
  const g = grid(86, 84, 76, PROP_VS_FINE);
  buildVignetteBase(g, 43, 38, 35, 30, 7, slateAshlar, darkFlagstone);

  // Brass-and-iron windproof storm lantern awaiting oil refill
  g.box(20, 8, 26, 38, 13, 44, forgedIron, MAT_METAL);
  for (const lx of [21, 36]) {
    for (const lz of [27, 42]) {
      g.box(lx, 14, lz, lx + 1, 42, lz + 1, chasedBrass, MAT_METAL);
    }
  }
  g.box(23, 14, 29, 35, 38, 41, fluoriteGlaze);
  g.ellipsoid(29, 20, 35, 2.5, 3.5, 2.5, 0xffaa38, MAT_GLOW); // low flickering last-drop wick!
  lathe(g, 29, 35, [[42, 10], [48, 6], [53, 3]], forgedIron, MAT_METAL);
  strand(g, [[23, 48, 35], [29, 59, 35], [35, 48, 35]], chasedBrass, 1.0, MAT_METAL);

  // Dark-iron whale-oil pouring kettle with long curved spout
  lathe(g, 58, 32, [[8, 9], [18, 11], [27, 7], [30, 5]], forgedIron, MAT_METAL);
  sculptCurve(g, [[50, 18, 32, 2.2], [41, 31, 34, 1.3]], forgedIron, MAT_METAL);
  strand(g, [[58, 30, 25], [58, 38, 32], [58, 30, 39]], chasedBrass, 1.2, MAT_METAL);

  // Night-watchman's timber rack suspending a patinated bronze watch-gong (铜梆锣) & wooden striker
  g.box(46, 8, 54, 49, 76, 57, darkTimber);
  g.box(70, 8, 54, 73, 76, 57, darkTimber);
  g.box(44, 73, 53, 75, 77, 58, mineOak);
  g.box(59, 64, 55, 60, 73, 56, crimsonCloth);
  g.ellipsoid(59, 53, 55, 10, 10, 2, chasedBrass, MAT_METAL);
  g.ellipsoid(59, 53, 56, 4, 4, 2.2, bronzePatina, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B22. c7_dw_npc_fisher_mudflat_stakes — 渔家争滩涂
function buildNpcFisherMudflatStakes(id, ctx) {
  const g = grid(90, 82, 82, PROP_VS);
  buildVignetteBase(g, 45, 41, 37, 33, 8, cavernRock, mossPaver);

  // Glistening tidal water pools & white clam shells scattered in the mudflat
  g.box(18, 8, 22, 48, 9, 46, darkWater);
  for (const [sx, sz] of [
    [26, 32],
    [38, 28],
    [33, 54],
    [52, 60],
  ]) {
    g.ellipsoid(sx, 10, sz, 2.5, 1.5, 2.0, saltCrystal);
  }

  // Two rival angled bamboo boundary stakes tied with colored cloth pennants + woven bamboo clam creel
  sculptCurve(g, [[28, 8, 36, 2.2], [22, 75, 32, 1.6]], bambooWood);
  g.box(23, 62, 32, 34, 72, 33, crimsonCloth);
  sculptCurve(g, [[46, 8, 38, 2.2], [53, 72, 42, 1.6]], bambooWood);
  g.box(53, 59, 42, 64, 69, 43, indigoSilk);

  // Woven bamboo clam creel basket, coiled net with cork floats & wooden clam bucket with oyster knife
  lathe(g, 64, 32, [[9, 8], [18, 10], [28, 7], [33, 8]], bambooWood);
  g.ellipsoid(32, 13, 58, 11, 5, 9, bronzePatina);
  lathe(g, 64, 58, [[9, 7.5], [22, 8.5]], mineOak);
  g.ellipsoid(64, 22, 58, 7, 2.5, 7, saltCrystal);
  g.box(64, 23, 50, 65, 31, 56, brightSteel, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B23. c7_dw_npc_dyehouse_stained_silk — 染坊串色赔
function buildNpcDyehouseStainedSilk(id, ctx) {
  const g = grid(90, 86, 78, PROP_VS_FINE);
  buildVignetteBase(g, 45, 39, 37, 31, 6, slateAshlar, stonePaver);

  // Overflowing wooden indigo dye vat & spilled indigo dye puddle on courtyard flagstones
  lathe(g, 28, 46, [[7, 12], [18, 13], [26, 13.5]], darkTimber);
  lathe(g, 28, 46, [[13, 13.4], [14, 13.4], [22, 13.8]], forgedIron, MAT_METAL);
  g.ellipsoid(28, 25, 46, 12, 1.8, 12, indigoDyeGlaze);
  g.ellipsoid(44, 7, 52, 11, 1, 8, indigoDyeGlaze);

  // Tall bamboo drying rack with draped moon-white silk bolt splashed along the lower hem with indigo blooms!
  g.box(46, 7, 22, 49, 78, 25, bambooWood);
  g.box(74, 7, 22, 77, 78, 25, bambooWood);
  g.box(43, 74, 22, 80, 77, 25, bambooWood);

  for (let y = 20; y <= 75; y += 1) {
    const waveZ = 24 + Math.round(Math.sin(y * 0.22) * 2.2);
    for (let x = 51; x <= 71; x += 1) {
      const splashed = y < 38 && ((x - 56) * (x - 56) + (y - 28) * (y - 28) < 58 || (x + y) % 7 === 0);
      const fn = splashed ? indigoSilk : moonSilk;
      g.box(x, y, waveZ, x, y, waveZ + 1, fn);
    }
  }
  // Wooden soapberry washing beater club & dye swatch board on front right
  g.box(62, 7, 46, 65, 11, 62, mineOak);
  g.box(58, 12, 44, 72, 32, 46, pinePlank);
  g.box(60, 22, 46, 70, 29, 47, indigoSilk);
  g.box(60, 14, 46, 70, 20, 47, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B24. c7_dw_npc_veteran_stony_field — 老兵垦荒田
function buildNpcVeteranStonyField(id, ctx) {
  const g = grid(92, 68, 82, PROP_VS);
  const plowedSoil = paint('tile', 0x4e3928);
  buildVignetteBase(g, 46, 41, 38, 33, 8, cavernRock, plowedSoil);

  // Plowed potato ridges sprouting young green shoots + half-buried boulder & rusted ancient legionary armor shard
  for (const rz of [24, 38, 52]) {
    g.box(16, 9, rz - 3, 52, 12, rz + 3, plowedSoil);
    for (let sx = 20; sx <= 48; sx += 8) {
      g.box(sx, 13, rz, sx + 1, 18, rz + 1, greenMoss);
    }
  }
  g.ellipsoid(46, 15, 42, 11, 8, 9, cavernRock);
  // Unearthed ancient rusted iron cuirass plate & bronze crest boss wedged under the boulder
  g.box(36, 12, 48, 52, 23, 51, copperMetal, MAT_METAL);
  g.ellipsoid(44, 18, 51, 3.5, 3.5, 1.5, chasedBrass, MAT_METAL);

  // Veteran's heavy iron mattock/pickaxe, woven field-stone clearing basket & old military canteen
  strand(g, [[48, 12, 34], [62, 60, 32]], mineOak, 2.2);
  sculptCurve(g, [[50, 56, 32, 2.8], [62, 60, 32, 3.2], [75, 53, 32, 1.4]], forgedIron, MAT_METAL);

  lathe(g, 68, 52, [[9, 10], [18, 12], [24, 12.5]], bambooWood);
  for (const [cx, cz] of [
    [65, 50],
    [71, 53],
    [67, 56],
  ]) {
    g.ellipsoid(cx, 24, cz, 4.5, 3.5, 4.5, slateAshlar);
  }
  g.ellipsoid(24, 14, 62, 6.5, 6.5, 3.5, darkSteel, MAT_METAL);
  g.box(23, 20, 61, 25, 23, 63, chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}

/* ============================================================================
 * 4. Measured V3 Mastercraft Spec Registry & Upgrade Adapter (24 / 24 Part 1)
 * ========================================================================== */

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  // Part A: 6 Subterranean Deepwell Safe-Zone Rest Camps (buildings_and_architecture)
  c7_dw_camp_outpost_pavilion: { vs: BLDG_VS, span: [176, 114, 140], build: buildDwCampOutpostPavilion },
  c7_dw_camp_cliff_lee_shelter: { vs: BLDG_VS, span: [196, 146, 156], build: buildDwCampCliffLeeShelter },
  c7_dw_camp_dark_river_boatyard: { vs: BLDG_VS, span: [216, 128, 124], build: buildDwCampDarkRiverBoatyard },
  c7_dw_camp_adit_supply_hearth: { vs: BLDG_VS, span: [164, 124, 132], build: buildDwCampAditSupplyHearth },
  c7_dw_camp_glowmoss_apothecary: { vs: BLDG_VS, span: [184, 162, 148], build: buildDwCampGlowmossApothecary },
  c7_dw_camp_winch_cage_station: { vs: BLDG_VS, span: [148, 198, 136], build: buildDwCampWinchCageStation },

  // Part B: 18 People-First Living NPC Livelihood Vignettes (small_props_culinary_relics)
  c7_dw_npc_mill_water_dispute: { vs: PROP_VS, span: [73, 64, 63], build: buildNpcMillWaterDispute },
  c7_dw_npc_smith_dowry_blade: { vs: PROP_VS_FINE, span: [75, 37, 59], build: buildNpcSmithDowryBlade },
  c7_dw_npc_lost_salt_packtrain: { vs: PROP_VS, span: [73, 69, 65], build: buildNpcLostSaltPacktrain },
  c7_dw_npc_hunter_takes_pupil: { vs: PROP_VS, span: [71, 71, 61], build: buildNpcHunterTakesPupil },
  c7_dw_npc_tavern_tab_slate: { vs: PROP_VS_FINE, span: [73, 69, 57], build: buildNpcTavernTabSlate },
  c7_dw_npc_blighted_seed_grain: { vs: PROP_VS, span: [77, 35, 63], build: buildNpcBlightedSeedGrain },
  c7_dw_npc_boatwright_hull_plank: { vs: PROP_VS, span: [81, 43, 61], build: buildNpcBoatwrightHullPlank },
  c7_dw_npc_apothecary_herb_shortage: { vs: PROP_VS_FINE, span: [73, 73, 59], build: buildNpcApothecaryHerbShortage },
  c7_dw_npc_apprentice_lost_hammer: { vs: PROP_VS, span: [71, 32, 65], build: buildNpcApprenticeLostHammer },
  c7_dw_npc_shepherd_dog_pups: { vs: PROP_VS, span: [73, 73, 65], build: buildNpcShepherdDogPups },
  c7_dw_npc_tea_caravan_rain_halt: { vs: PROP_VS, span: [75, 49, 67], build: buildNpcTeaCaravanRainHalt },
  c7_dw_npc_mason_sprained_wrist: { vs: PROP_VS, span: [73, 55, 63], build: buildNpcMasonSprainedWrist },
  c7_dw_npc_beekeeper_hive_move: { vs: PROP_VS, span: [73, 52, 65], build: buildNpcBeekeeperHiveMove },
  c7_dw_npc_widow_leaky_thatch: { vs: PROP_VS, span: [77, 75, 63], build: buildNpcWidowLeakyThatch },
  c7_dw_npc_watchman_lamp_oil: { vs: PROP_VS_FINE, span: [71, 78, 61], build: buildNpcWatchmanLampOil },
  c7_dw_npc_fisher_mudflat_stakes: { vs: PROP_VS, span: [75, 77, 67], build: buildNpcFisherMudflatStakes },
  c7_dw_npc_dyehouse_stained_silk: { vs: PROP_VS_FINE, span: [75, 79, 63], build: buildNpcDyehouseStainedSilk },
  c7_dw_npc_veteran_stony_field: { vs: PROP_VS, span: [77, 64, 67], build: buildNpcVeteranStonyField },
});

export function upgradeDeepwellPart1Entry(entry) {
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
