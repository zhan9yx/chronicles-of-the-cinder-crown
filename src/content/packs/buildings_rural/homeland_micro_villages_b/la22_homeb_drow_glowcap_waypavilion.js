/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la22_homeb_drow_glowcap_waypavilion.js
 * Session 4 LA22 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_drow_glowcap_waypavilion` (Obsidian Glowcap Wayfinder Pavilion / 卓尔萤冠行旅凉亭)
 *
 * Subterranean crossroads wayfinder pavilion featuring a deep grounded octagonal black-basalt
 * stepped plinth with four-way cardinal entry stairs, an eight-column fluted obsidian and
 * veinsilver colonnade with four open pointed archways, a double-tiered bioluminescent
 * indigo-and-cyan giant glowcap fungal dome canopy with radial gill ribs and luminous spore
 * freckles, a central carved fluorite navigation obelisk, four diagonal basalt traveler rest
 * benches, a dry carved stone drip-spring basin (strictly zero baked water voxels, with exact
 * floorY, rimY, waterLevelY, bounds, and outlet registered in spec.waterBasin and
 * interiorMeta.waterBasins), hanging bioluminescent crystal cage lanterns, and silver-trimmed
 * deep-violet silk drapes.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, metal, silk, emissive_lamp via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_drow_glowcap_waypavilion';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded basalt plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 20; // West bounding plane
const PLAN_B = 148; // East bounding plane (128 voxels = 8.0m octagonal pavilion span)
const PLAN_C = 20; // North bounding plane
const PLAN_D = 148; // South bounding plane (128 voxels = 8.0m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 84
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 84
const PLATE = 88; // Colonnade ring-beam & lower glowcap spring height = 4.5m above deck

const STORY_METERS = +((PLATE - GRADE) * VS).toFixed(4); // 4.5m
const ARCH_HALF = 18; // 36 voxels = 2.25m clear cardinal passage width
const ARCH_H = 54; // 54 voxels = 3.375m clear pointed-arch height

// Dry carved drip-spring stone basin elevations (strictly zero baked water voxels)
const BASIN_FLOOR_Y_M = +(((GRADE + 3) - GRADE) * VS).toFixed(4); // +0.1875m
const BASIN_WATER_Y_M = +(((GRADE + 7) - GRADE) * VS).toFixed(4); // +0.4375m
const BASIN_RIM_Y_M = +(((GRADE + 9) - GRADE) * VS).toFixed(4); // +0.5625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '卓尔萤冠行旅凉亭',
  nameEn: 'Obsidian Glowcap Wayfinder Pavilion',
  buildingRole: 'drow_wayfinder_pavilion',
  tier: 1,
  isW01: true,
  isHouse: false,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 0,
  origin: Object.freeze([10, 10]),
  span: Object.freeze([148, 178, 148]),
  minY: ORIGIN_Y,
  doorW: (ARCH_HALF * 2) * VS,
  doorH: ARCH_H * VS,
  waterBasin: Object.freeze({
    id: 'pavilion_drip_spring_stone_basin',
    dryCarved: true,
    floorY: BASIN_FLOOR_Y_M,
    rimY: BASIN_RIM_Y_M,
    waterLevelY: BASIN_WATER_Y_M,
    outlet: Object.freeze({ x: 2.125, y: BASIN_FLOOR_Y_M, z: -1.125 }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0]),
  rooms: Object.freeze([
    'octagonal_wayfinder_colonnade_pavilion',
    'central_fluorite_beacon_dais',
    'northeast_drip_spring_rest_alcove',
  ]),
  storyHeightsMeters: Object.freeze([STORY_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (ARCH_HALF * 2) * VS,
    height: ARCH_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'pavilion_drip_spring_stone_basin',
      dryCarved: true,
      floorY: BASIN_FLOOR_Y_M,
      rimY: BASIN_RIM_Y_M,
      waterLevelY: BASIN_WATER_Y_M,
      outlet: Object.freeze({ x: 2.125, y: BASIN_FLOOR_Y_M, z: -1.125 }),
    }),
  ]),
});

function slateBand(baseA, baseB, tile = 8) {
  return (x, y, z) => {
    const cx = Math.floor(x / tile);
    const cz = Math.floor((z + (cx & 1) * Math.floor(tile * 0.5)) / tile);
    return ((cx + cz + (y >> 3)) & 1) === 0 ? baseA : baseB;
  };
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Deep black basalt, dark obsidian & silver-veined slate
    basaltDeep: 0x1e222e,
    basaltMid: coarse ? 0x2d3242 : slateBand(0x2d3242, 0x252a38, 10),
    obsidian: coarse ? 0x3b4257 : paint('ashlar', 0x3b4257),
    slateDeck: coarse ? 0x4b546b : paint('ashlar', 0x4b546b),
    veinSilver: 0x9aa9c2,
    ironDark: 0x242834,

    // Bioluminescent giant glowcap dome & gill underside
    capIndigo: coarse ? 0x2e4378 : paint('tile', 0x2e4378),
    capTeal: coarse ? 0x2d7b8c : paint('tile', 0x2d7b8c),
    fungalGill: 0x7bc2c7,
    fungalStem: 0x5c758a,
    glowCyan: 0x52ffea,
    glowAqua: 0x45d6f5,

    // Silver-embroidered violet drapes & crystal accents
    violetSilk: 0x5c3c85,
    silverSilk: 0xcbd5e8,
    basinFloor: 0x343d4f,
  };
}

function fillOctagon(g, cx, cz, y0, y1, r, cut, col, mat) {
  for (let z = cz - r; z <= cz + r; z += 1) {
    const dz = Math.abs(z - cz);
    const maxDx = Math.min(r, r + (r - cut) - dz);
    if (maxDx >= 0) {
      g.box(cx - maxDx, y0, z, cx + maxDx, y1, z, col, mat);
    }
  }
}

function addGlowLantern(g, panes, cx, yTop, cz, P) {
  g.box(cx, yTop - 4, cz, cx, yTop, cz, P.veinSilver, MAT_METAL);
  g.box(cx - 2, yTop - 6, cz - 2, cx + 2, yTop - 5, cz + 2, P.obsidian);
  g.box(cx - 1, yTop - 12, cz - 1, cx + 1, yTop - 7, cz + 1, P.glowCyan, MAT_LAMP);
  g.box(cx - 2, yTop - 13, cz - 2, cx + 2, yTop - 13, cz + 2, P.veinSilver, MAT_METAL);
  g.box(cx - 2, yTop - 12, cz - 2, cx - 2, yTop - 7, cz - 2, P.ironDark, MAT_METAL);
  g.box(cx + 2, yTop - 12, cz - 2, cx + 2, yTop - 7, cz - 2, P.ironDark, MAT_METAL);
  g.box(cx - 2, yTop - 12, cz + 2, cx - 2, yTop - 7, cz + 2, P.ironDark, MAT_METAL);
  g.box(cx + 2, yTop - 12, cz + 2, cx + 2, yTop - 7, cz + 2, P.ironDark, MAT_METAL);

  panes.push(
    { gx: cx, gy: yTop - 9.5, gz: cz + 2.2, rot: [0, 0, 0], size: [0.25, 0.375], tint: 0x62f2ec },
    { gx: cx + 2.2, gy: yTop - 9.5, gz: cz, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.25, 0.375], tint: 0x62f2ec },
  );
}

function addGlowcapDome(g, cx, cz, yBase, rMax, rise, topCol, P, coarse) {
  const stepY = coarse ? 4 : 2;
  for (let dy = 0; dy <= rise; dy += stepY) {
    const t = dy / rise;
    // Graceful bell-shaped mushroom umbrella profile
    const rOuter = Math.max(3, Math.round(rMax * Math.cos(t * Math.PI * 0.48)));
    const rInner = dy < rise - 6 ? Math.max(0, rOuter - 5) : 0;
    const y0 = yBase + dy;
    const y1 = Math.min(yBase + rise, y0 + stepY - 1);

    // Fill annular mushroom dome shell cleanly by horizontal chords for fast greedy meshing
    for (let dz = -rOuter; dz <= rOuter; dz += 2) {
      const dxMax = Math.floor(Math.sqrt(Math.max(0, rOuter * rOuter - dz * dz)));
      const dxIn = rInner > 0 && Math.abs(dz) < rInner
        ? Math.floor(Math.sqrt(Math.max(0, rInner * rInner - dz * dz)))
        : -1;
      const z0 = cz + dz;
      const z1 = Math.min(cz + rOuter, z0 + 1);
      if (dxIn < 0) {
        g.box(cx - dxMax, y0, z0, cx + dxMax, y1, z1, topCol);
      } else {
        g.box(cx - dxMax, y0, z0, cx - dxIn, y1, z1, topCol);
        g.box(cx + dxIn, y0, z0, cx + dxMax, y1, z1, topCol);
      }
    }

    // Radial pale-teal underside gill ribs near the cap rim
    if (dy <= 10) {
      for (let k = 0; k < 8; k += 1) {
        const ang = (k * Math.PI) / 4;
        const gx = Math.round(cx + Math.cos(ang) * (rOuter - 4));
        const gz = Math.round(cz + Math.sin(ang) * (rOuter - 4));
        g.box(gx - 1, y0 - 1, gz - 1, gx + 1, y0, gz + 1, P.fungalGill);
      }
    }
  }

  // Bioluminescent cyan-aqua spore freckles studding the fungal cap exterior
  for (const [ringT, count] of [[0.24, 12], [0.52, 8], [0.76, 4]]) {
    const ry = yBase + Math.round(rise * ringT);
    const rr = Math.round(rMax * Math.cos(ringT * Math.PI * 0.48));
    for (let k = 0; k < count; k += 1) {
      const ang = (k * 2 * Math.PI) / count + ringT;
      const sx = Math.round(cx + Math.cos(ang) * rr);
      const sz = Math.round(cz + Math.sin(ang) * rr);
      g.box(sx - 1, ry, sz - 1, sx + 1, ry + 1, sz + 1, k % 2 === 0 ? P.glowCyan : P.glowAqua, MAT_LAMP);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const coarse = lodLevel >= 1;
  const P = createPalette(lodLevel);
  const g = grid(168, 184, 168, VS);

  const a = PLAN_A; // 20
  const b = PLAN_B; // 148
  const c = PLAN_C; // 20
  const d = PLAN_D; // 148
  const cx = CX; // 84
  const cz = CZ; // 84

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. DEEP GROUNDED OCTAGONAL BLACK-BASALT PLINTH & FOUR-WAY ENTRY STAIRS
  // =========================================================================
  fillOctagon(g, cx, cz, 0, 6, 68, 26, P.basaltDeep);
  fillOctagon(g, cx, cz, 7, GRADE - 2, 66, 25, P.basaltMid);
  fillOctagon(g, cx, cz, GRADE - 1, GRADE, 65, 25, P.slateDeck);
  // Inlaid concentric veinsilver & cyan compass floor ring
  fillOctagon(g, cx, cz, GRADE, GRADE, 38, 15, P.obsidian);
  fillOctagon(g, cx, cz, GRADE, GRADE, 34, 13, P.veinSilver);
  fillOctagon(g, cx, cz, GRADE, GRADE, 31, 12, P.slateDeck);
  g.box(cx - 2, GRADE, c + 4, cx + 2, GRADE, d - 4, P.obsidian);
  g.box(a + 4, GRADE, cz - 2, b - 4, GRADE, cz + 2, P.obsidian);

  // Four wide cardinal stone stairways (2.25m wide, completely unobstructed)
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 1 - s * 2;
    g.box(cx - ARCH_HALF - s, 0, d + 1 + s * 2, cx + ARCH_HALF + s, sy, d + 2 + s * 2, P.obsidian);
    g.box(cx - ARCH_HALF - s, 0, c - 2 - s * 2, cx + ARCH_HALF + s, sy, c - 1 - s * 2, P.obsidian);
    g.box(b + 1 + s * 2, 0, cz - ARCH_HALF - s, b + 2 + s * 2, sy, cz + ARCH_HALF + s, P.obsidian);
    g.box(a - 2 - s * 2, 0, cz - ARCH_HALF - s, a - 1 - s * 2, sy, cz + ARCH_HALF + s, P.obsidian);
  }

  // =========================================================================
  // 2. EIGHT FLUTED OBSIDIAN COLUMNS, FOUR POINTED ARCHWAYS & STEPPED PIERS
  // =========================================================================
  const stampFront = wallFrame(g, 'front', d - 4);
  const stampRear = wallFrame(g, 'rear', c + 4);
  const stampLeft = wallFrame(g, 'left', a + 4);
  const stampRight = wallFrame(g, 'right', b - 4);

  const pierCfg = (center) => ({
    center,
    base: 0,
    spring: PLATE - 6,
    half: 3,
    stone: P.obsidian,
    trim: P.veinSilver,
  });
  // Flanking paired piers around all 4 cardinal archways -> high true 3D relief on all 4 facades
  for (const st of [stampFront, stampRear, stampLeft, stampRight]) {
    steppedPier(st, pierCfg(cx - ARCH_HALF - 5));
    steppedPier(st, pierCfg(cx + ARCH_HALF + 5));
    // Pointed/semicircular obsidian & veinsilver arch ring spanning each cardinal portal
    archRing(st, {
      center: cx,
      spring: GRADE + ARCH_H - 14,
      radius: ARCH_HALF,
      thickness: 5,
      depth: 5,
      stone: P.obsidian,
      joint: P.basaltMid,
      key: P.veinSilver,
    });
    // Upper spandrel entablature bar & glowing cyan keystone crystal
    st(cx - ARCH_HALF - 10, PLATE - 6, -2, cx + ARCH_HALF + 10, PLATE - 2, 3, P.basaltMid);
    st(cx - ARCH_HALF - 12, PLATE - 2, -2, cx + ARCH_HALF + 12, PLATE, 4, P.veinSilver);
    st(cx - 2, GRADE + ARCH_H + 5, 2, cx + 2, GRADE + ARCH_H + 10, 4, P.glowCyan, MAT_LAMP);
  }

  // 4 Diagonal corner basalt-and-obsidian ribbed buttress columns + carved low parapet screens
  const diagOffset = 42;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = cx + sx * diagOffset;
    const pz = cz + sz * diagOffset;
    g.box(px - 4, GRADE + 1, pz - 4, px + 4, GRADE + 10, pz + 4, P.basaltMid);
    g.box(px - 3, GRADE + 11, pz - 3, px + 3, PLATE - 2, pz + 3, P.obsidian);
    g.box(px - 1, GRADE + 14, pz - 4, px + 1, PLATE - 6, pz + 4, P.veinSilver);
    g.box(px - 4, GRADE + 14, pz - 1, px + 4, PLATE - 6, pz + 1, P.veinSilver);
    // Curved diagonal cap-support rib reaching up to the lower glowcap dome
    g.box(px - 3, PLATE - 4, pz - 3, px + 3, PLATE + 4, pz + 3, P.veinSilver);
    // Low basalt traveler rest bench tucked cleanly inside each diagonal bay (except NE basin bay)
    if (!(sx > 0 && sz < 0)) {
      const bx = cx + sx * 30;
      const bz = cz + sz * 30;
      g.box(bx - 7, GRADE + 1, bz - 3, bx + 7, GRADE + 7, bz + 3, P.basaltMid);
      g.box(bx - 8, GRADE + 7, bz - 4, bx + 8, GRADE + 8, bz + 4, P.veinSilver);
    }
  }

  // Octagonal upper colonnade ring-beam & cross tie beams
  fillOctagon(g, cx, cz, PLATE - 4, PLATE, 56, 22, P.obsidian);
  fillOctagon(g, cx, cz, PLATE - 4, PLATE, 46, 18, 0);
  g.box(cx - 50, PLATE - 3, cz - 2, cx + 50, PLATE, cz + 2, P.basaltMid);
  g.box(cx - 2, PLATE - 3, cz - 50, cx + 2, PLATE, cz + 50, P.basaltMid);

  // =========================================================================
  // 3. DOUBLE-TIERED BIOLUMINESCENT GIANT GLOWCAP DOME CANOPY (y = 86..176)
  // =========================================================================
  // Lower giant indigo-cobalt glowcap dome (R = 66, rise = 38)
  addGlowcapDome(g, cx, cz, PLATE - 2, 66, 38, P.capIndigo, P, coarse);

  // Fluted pale-slate fungal stem neck rising between lower and upper tiers (y = 122..136)
  fillOctagon(g, cx, cz, PLATE + 34, PLATE + 46, 20, 8, P.fungalStem);
  for (const [dx, dz] of [[-18, 0], [18, 0], [0, -18], [0, 18]]) {
    g.box(cx + dx - 1, PLATE + 36, cz + dz - 1, cx + dx + 1, PLATE + 44, cz + dz + 1, P.glowAqua, MAT_LAMP);
  }

  // Upper luminous turquoise-cyan crown glowcap dome (R = 44, rise = 42)
  addGlowcapDome(g, cx, cz, PLATE + 42, 44, 42, P.capTeal, P, coarse);

  // Crown spire finial with glowing fluorite beacon crystal (y = 170..180)
  g.box(cx - 3, 170, cz - 3, cx + 3, 173, cz + 3, P.veinSilver, MAT_METAL);
  g.box(cx - 1, 174, cz - 1, cx + 1, 180, cz + 1, P.glowCyan, MAT_LAMP);

  // =========================================================================
  // 4. CENTRAL FLUORITE WAYFINDER OBELISK & DRY CARVED DRIP-SPRING BASIN
  //    (STRICTLY ZERO BAKED WATER VOXELS - DRY CARVED STONE CAVITY ONLY)
  // =========================================================================
  // Central Fluorite Navigation Obelisk (compact r = 5, leaves > 2.2m annular aisle!)
  fillOctagon(g, cx, cz, GRADE + 1, GRADE + 8, 7, 3, P.basaltMid);
  g.box(cx - 4, GRADE + 9, cz - 4, cx + 4, GRADE + 11, cz + 4, P.veinSilver);
  g.box(cx - 3, GRADE + 12, cz - 3, cx + 3, GRADE + 48, cz + 3, P.obsidian);
  // Four-sided glowing cyan fluorite wayfinder runes inlaid in obelisk shaft
  g.box(cx - 1, GRADE + 18, cz + 3, cx + 1, GRADE + 42, cz + 4, P.glowCyan, MAT_LAMP);
  g.box(cx - 1, GRADE + 18, cz - 4, cx + 1, GRADE + 42, cz - 3, P.glowCyan, MAT_LAMP);
  g.box(cx + 3, GRADE + 18, cz - 1, cx + 4, GRADE + 42, cz + 1, P.glowCyan, MAT_LAMP);
  g.box(cx - 4, GRADE + 18, cz - 1, cx - 3, GRADE + 42, cz + 1, P.glowCyan, MAT_LAMP);
  g.box(cx - 2, GRADE + 49, cz - 2, cx + 2, GRADE + 54, cz + 2, P.veinSilver, MAT_METAL);
  g.box(cx - 1, GRADE + 55, cz - 1, cx + 1, GRADE + 60, cz + 1, P.glowAqua, MAT_LAMP);

  // NE Diagonal Bay: Dry Carved Basalt Drip-Spring Basin (ZERO WATER VOXELS)
  const bX0 = cx + 24; // 108
  const bX1 = cx + 40; // 124
  const bZ0 = cz - 38; // 46
  const bZ1 = cz - 22; // 62
  g.box(bX0, GRADE + 1, bZ0, bX1, GRADE + 9, bZ1, P.obsidian);
  g.box(bX0 - 1, GRADE + 8, bZ0 - 1, bX1 + 1, GRADE + 9, bZ1 + 1, P.veinSilver);
  // Carve clean dry empty interior stone basin cavity
  g.clearBox(bX0 + 3, GRADE + 4, bZ0 + 3, bX1 - 3, GRADE + 12, bZ1 - 3);
  g.box(bX0 + 3, GRADE + 3, bZ0 + 3, bX1 - 3, GRADE + 3, bZ1 - 3, P.basinFloor);
  // Silver carved fungal drip-spout & iron bottom drain grate
  g.box(bX1 - 2, GRADE + 10, bZ0 + 7, bX1 + 1, GRADE + 15, bZ0 + 9, P.veinSilver, MAT_METAL);
  g.box(bX0 + 7, GRADE + 3, bZ0 + 7, bX0 + 9, GRADE + 3, bZ0 + 9, P.ironDark, MAT_METAL);

  // =========================================================================
  // 5. HANGING BIOLUMINESCENT CAGE LANTERNS (glassPanes) & VIOLET DRAPES (clothParts)
  // =========================================================================
  // 4 Corner diagonal eave hanging fungal crystal lanterns + 4 cardinal inner arch lanterns
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const lx0 = cx + sx * 48;
    const lz0 = cz + sz * 48;
    g.box(lx0 - sx * 6, PLATE - 3, lz0 - sz * 6, lx0, PLATE - 1, lz0, P.ironDark, MAT_METAL);
    addGlowLantern(g, panes, lx0, PLATE - 3, lz0, P);
  }
  addGlowLantern(g, panes, cx, GRADE + ARCH_H + 2, d - 12, P);
  addGlowLantern(g, panes, cx, GRADE + ARCH_H + 2, c + 12, P);
  addGlowLantern(g, panes, b - 12, GRADE + ARCH_H + 2, cz, P);
  addGlowLantern(g, panes, a + 12, GRADE + ARCH_H + 2, cz, P);

  // 8 Silver-trimmed deep-violet silk drapes & fluttering wayfinder pennants
  clothRaw.push(
    // 4 Cardinal archway upper silk valances
    { gx: cx, gy: PLATE - 8, gz: d - 1, size: [1.9, 0.95], tint: P.violetSilk, amplitude: 0.08, phase: 0.2 },
    { gx: cx, gy: PLATE - 8, gz: c + 1, size: [1.9, 0.95], tint: P.violetSilk, amplitude: 0.08, phase: 1.0 },
    { gx: b - 1, gy: PLATE - 8, gz: cz, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [1.9, 0.95], tint: P.violetSilk, amplitude: 0.08, phase: 1.8 },
    { gx: a + 1, gy: PLATE - 8, gz: cz, rot: [0, -(Math.PI * 0.5).toFixed(6), 0], size: [1.9, 0.95], tint: P.violetSilk, amplitude: 0.08, phase: 2.6 },
    // 4 Slender silver-lavender corner streamers flanking the colonnade piers
    { gx: cx - ARCH_HALF - 5, gy: PLATE - 18, gz: d + 1.5, size: [0.55, 1.85], tint: P.silverSilk, amplitude: 0.09, phase: 0.5 },
    { gx: cx + ARCH_HALF + 5, gy: PLATE - 18, gz: d + 1.5, size: [0.55, 1.85], tint: P.silverSilk, amplitude: 0.09, phase: 1.3 },
    { gx: cx - ARCH_HALF - 5, gy: PLATE - 18, gz: c - 1.5, size: [0.55, 1.85], tint: P.silverSilk, amplitude: 0.09, phase: 2.1 },
    { gx: cx + ARCH_HALF + 5, gy: PLATE - 18, gz: c - 1.5, size: [0.55, 1.85], tint: P.silverSilk, amplitude: 0.09, phase: 2.9 },
  );

  // Mandatory root grid inspection hook
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let minY = g.dimY;
    let minZ = g.dimZ;
    let maxX = -1;
    let maxY = -1;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      minY,
      minZ,
      maxX,
      maxY,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const builtWaterBasins = Object.freeze([
    Object.freeze({
      id: 'pavilion_drip_spring_stone_basin',
      dryCarved: true,
      floorY: BASIN_FLOOR_Y_M,
      rimY: BASIN_RIM_Y_M,
      waterLevelY: BASIN_WATER_Y_M,
      bounds: Object.freeze({
        minX: lx(bX0 + 3),
        maxX: lx(bX1 - 3),
        minZ: lz(bZ0 + 3),
        maxZ: lz(bZ1 - 3),
      }),
      outlet: Object.freeze({ x: lx(bX0 + 8), y: BASIN_FLOOR_Y_M, z: lz(bZ0 + 8) }),
    }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'octagonal_wayfinder_colonnade_pavilion',
        kind: 'rural_wayfinder_pavilion',
        floorId: 0,
        floorY: 0,
        ceiling: STORY_METERS,
        x: lx(cx),
        z: lz(cz),
        hx: +(((PLAN_B - PLAN_A - 16) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 16) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(cx), z: lz(d - 4), hx: +(ARCH_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
          Object.freeze({ x: lx(cx), z: lz(c + 4), hx: +(ARCH_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
          Object.freeze({ x: lx(b - 4), z: lz(cz), hx: +(4 * VS).toFixed(4), hz: +(ARCH_HALF * VS).toFixed(4) }),
          Object.freeze({ x: lx(a + 4), z: lz(cz), hx: +(4 * VS).toFixed(4), hz: +(ARCH_HALF * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0x62f2ec,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    waterBasins: builtWaterBasins,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(cx), z: lz(cz + 22), tag: 'south_wayfinder_crossing_lane', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(cx - 26), z: lz(cz - 26), tag: 'northwest_traveller_bench_zone', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex buffers directly along Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}
