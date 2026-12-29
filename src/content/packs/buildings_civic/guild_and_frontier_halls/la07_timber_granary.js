/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_timber_granary.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_homestead_timber_granary` (农庄谷仓 / Homestead Timber Granary).
 *
 * Kingdom of Morningstar two-story gambrel-roofed frontier timber granary raised on
 * rodent-proof stepped stone staddle plinth piers, featuring a cantilevered front gable
 * grain-hoist beam with spoked iron pulley wheel and suspended burlap sack, deeply
 * recessed louvered ventilation shutters, exterior 3D timber diagonal X-bracing, wide
 * open double barn doors, mullioned windows (glassPanes), harvest pennants (clothParts),
 * and a walkable two-story interior with grain-weighing station, sack bays, carved
 * timber staircase, and open upper loft loading hatch.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_homestead_timber_granary';

const VOXEL_M = 1 / 16;
const DIM_X = 160;
const DIM_Y = 156;
const DIM_Z = 144;

// Outer staddle foundation plinth bounds: X = 4..155 (9.50m), Z = 4..139 (8.50m)
const PLINTH_X0 = 4;
const PLINTH_X1 = 155;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 139;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 80
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 72

const GRADE = 12;
const FLOOR2_Y = 66;
const PLATE = 104;
const RIDGE_Y = 148;
const CUPOLA_TOP_Y = 154;

// Main timber granary wall planes:
// Leaves Z = 4..13 for rear stone staddle steps and buttresses,
// and Z = 123..139 for front stone loading ramp, wide double barn doors, and hoist overhang.
const A = 14;
const B = 146;
const C = 14;
const D = 122;
const MAIN_CX = 80;
const MAIN_CZ = 68;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_grain_weighing_and_sack_bay',
      name: 'Ground Grain-Weighing and Sack Storage Bay',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 19, y0: 13, z0: 19, x1: 141, y1: 62, z1: 117 }),
    }),
    Object.freeze({
      id: 'upper_hay_and_grain_loft',
      name: 'Upper Gambrel Hay and Grain Loft Deck',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 19, y0: 67, z0: 19, x1: 141, y1: 136, z1: 117 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_granary_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 122, y0: 13, z0: 26, x1: 139, y1: 66, z1: 82 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_double_barn_doors',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(52 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 58, y0: 13, z0: 116, x1: 102, y1: 64, z1: 125 }),
    }),
    Object.freeze({
      id: 'front_loft_loading_hatch',
      face: 'front',
      floor: 1,
      clearWidthMeters: round4(25 * VOXEL_M),
      clearHeightMeters: round4(33 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 68, y0: 68, z0: 116, x1: 92, y1: 100, z1: 125 }),
    }),
    Object.freeze({
      id: 'rear_service_sack_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(19 * VOXEL_M),
      clearHeightMeters: round4(36 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 71, y0: 13, z0: 11, x1: 89, y1: 48, z1: 20 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '农庄谷仓',
  nameEn: 'Homestead Timber Granary',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'granary_barn',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 9.5,
  footprintD: 8.5,
  wallHeightM: round4(PLATE * VOXEL_M),
  totalHeightM: round4((CUPOLA_TOP_Y + 1) * VOXEL_M),
  doorClearWidthM: round4(45 * VOXEL_M),
  doorClearHeightM: round4(52 * VOXEL_M),
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'agriculture', 'granary', 'domain_production']),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course fieldstone painter for grounded staddle piers and plinths.
function makeFieldstonePainter(baseHex, mossHex) {
  const dark = shiftHex(baseHex, -15);
  const mid = baseHex;
  const light = shiftHex(baseHex, 14);
  return (x, y, z) => {
    if (y <= 3 && ((x * 7 + z * 11) % 13 === 0)) return mossHex;
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course % 2) * 7) / 14);
    const idx = ((block * 3 + course) % 3 + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

// Vertical barn-red timber plank siding painter that greedy-meshes cleanly along Y.
function makeBarnSidingPainter(primaryHex, secondaryHex) {
  const tones = [shiftHex(secondaryHex, -10), secondaryHex, primaryHex, shiftHex(primaryHex, 10)];
  return (x, _y, z) => {
    const plank = Math.floor((x + z) / 6);
    const idx = ((plank * 5) % 4 + 4) % 4;
    return tones[idx];
  };
}

// Weathered wood-shake gambrel roof painter with staggered course variation.
function makeShakeRoofPainter(mainHex, altHex) {
  const dark = shiftHex(mainHex, -10);
  const mid = mainHex;
  const warm = altHex;
  const light = shiftHex(altHex, 12);
  return (x, y, z) => {
    const row = Math.floor(y / 4) % 2;
    const col = Math.floor((x + z + row * 5) / 9) % 4;
    return col === 0 ? dark : col === 1 ? mid : col === 2 ? warm : light;
  };
}

// Coarse burlap grain sack painter with subtle weave tones.
function makeBurlapPainter(baseHex) {
  const dark = shiftHex(baseHex, -14);
  const mid = baseHex;
  const light = shiftHex(baseHex, 10);
  return (x, y, z) => {
    const idx = ((Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) % 3 + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

// Golden wheat sheaf / hay bale painter.
function makeWheatPainter(baseHex) {
  const dark = shiftHex(baseHex, -18);
  const mid = baseHex;
  const bright = shiftHex(baseHex, 16);
  return (x, y, z) => {
    const band = Math.floor((x + z * 2 + y) / 4) % 3;
    return band === 0 ? dark : band === 1 ? mid : bright;
  };
}

function makePalette() {
  return {
    stone: makeFieldstonePainter(0x5e5c57, 0x596948),
    stoneDark: 0x4a4844,
    stoneCap: 0x87837b,
    stoneCapLight: 0x9c988f,
    stoneThreshold: 0x706d66,
    moss: 0x596948,
    wallPlank: makeBarnSidingPainter(0xa85644, 0x8c4435),
    wallBatten: 0x7a382b,
    wallTrimCream: 0xe3dac8,
    wallTrimShadow: 0xc9beaa,
    timberDark: 0x5c3e2b,
    timberMid: 0x785239,
    timberLight: 0x946b4b,
    timberGrain: paint('timber', 0x6b4831),
    floorA: 0xb89668,
    floorB: 0x94754d,
    shutterDark: 0x4d3322,
    shutterSlat: 0x6b4730,
    roofShake: makeShakeRoofPainter(0x59483b, 0x6e5949),
    roofRidge: 0x856d59,
    iron: 0x33302d,
    ironHighlight: 0x4f4b46,
    brass: 0xb89042,
    rope: 0xa6895b,
    burlap: makeBurlapPainter(0xc9a978),
    burlapDark: 0xa38558,
    wheat: makeWheatPainter(0xe6be5a),
    wheatBind: 0x9e6c34,
    awningA: 0x9e6c34,
    awningB: 0xebe0c7,
    lanternGlow: 0xffc44f,
    lanternCore: 0xffe49e,
    foliageGreen: 0x588542,
    foliageDark: 0x3b5c2b,
    glassTint: 0xe3be78,
  };
}

// Stamp a rodent-proof stepped stone staddle pier from y=2 to y=11 with overhanging capstone.
function stampStaddlePier(g, cx, cz, P) {
  // Broad base plinth on cobble pad
  g.box(cx - 4, 2, cz - 4, cx + 4, 4, cz + 4, P.stone);
  // Tapered middle shaft (rodent-deterrent undercut)
  g.box(cx - 3, 5, cz - 3, cx + 3, 9, cz + 3, P.stoneDark);
  // Wide overhanging mushroom staddle capstone
  g.box(cx - 5, 10, cz - 5, cx + 5, 11, cz + 5, P.stoneCap);
  g.box(cx - 4, 11, cz - 4, cx + 4, 11, cz + 4, P.stoneCapLight);
}

// Stamp a deeply recessed louvered ventilation shutter bay on any facade.
function stampLouveredShutterBay(g, face, plane, uCenter, vBase, halfW, height, P, glassPanes, addGlass) {
  const stamp = wallFrame(g, face, plane);
  const vTop = vBase + height;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // Carve deep recess through outer wall (leaving interior opening or recessed shadow pocket)
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const clearLocal = (lu0, lv0, ld0, lu1, lv1, ld1) => {
    const p0 = side ? [plane + sign * ld0, lv0, lu0] : [lu0, lv0, plane + sign * ld0];
    const p1 = side ? [plane + sign * ld1, lv1, lu1] : [lu1, lv1, plane + sign * ld1];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );
  };

  // Clear wall cavity for true deep recess
  clearLocal(u0, vBase, -5, u1, vTop, 1);

  // Projecting stone/timber sill (+3 voxels proud) and drip hood lintel (+3 voxels proud)
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.wallTrimCream);
  stamp(u0 - 2, vBase - 3, 1, u0, vBase - 2, 2, P.timberDark);
  stamp(u1, vBase - 3, 1, u1 + 2, vBase - 2, 2, P.timberDark);
  stamp(u0 - 3, vTop + 1, -2, u1 + 3, vTop + 3, 3, P.wallTrimCream);
  stamp(u0 - 4, vTop + 3, 0, u1 + 4, vTop + 4, 4, P.timberDark);

  // Deep jamb frames (+2 voxels proud)
  stamp(u0 - 2, vBase - 1, -3, u0 - 1, vTop + 1, 2, P.wallTrimCream);
  stamp(u1 + 1, vBase - 1, -3, u1 + 2, vTop + 1, 2, P.wallTrimCream);

  if (addGlass) {
    // Mullioned granary window with recessed wood muntins and glass pane
    stamp(uCenter, vBase, -2, uCenter, vTop, -2, P.wallTrimCream);
    const midV = Math.floor((vBase + vTop) * 0.5);
    stamp(u0, midV, -2, u1, midV, -2, P.wallTrimCream);
    // Open side louvered shutters flanking the window (+2 voxels proud)
    const shW = Math.min(6, Math.max(4, Math.floor(halfW * 0.75)));
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, vBase, 0, su1, vTop, 2, P.shutterDark);
      for (let ly = vBase + 2; ly <= vTop - 2; ly += 3) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 3, P.shutterSlat);
      }
      // Forged iron shutter hinges
      stamp(dir < 0 ? su1 : su0, vBase + 3, 2, dir < 0 ? su1 + 1 : su0 - 1, vBase + 4, 3, P.iron, 'forged_metal');
      stamp(dir < 0 ? su1 : su0, vTop - 4, 2, dir < 0 ? su1 + 1 : su0 - 1, vTop - 3, 3, P.iron, 'forged_metal');
    }

    const gp = side
      ? localPos(plane + sign * -2.5, (vBase + vTop) * 0.5, uCenter)
      : localPos(uCenter, (vBase + vTop) * 0.5, plane + sign * -2.5);
    const rotY = side ? Math.PI * 0.5 : 0;
    glassPanes.push({
      position: gp,
      rotation: [0, rotY, 0],
      size: [round4((u1 - u0 + 1) * VOXEL_M), round4((vTop - vBase + 1) * VOXEL_M)],
      tint: P.glassTint,
    });
  } else {
    // Deeply recessed grain-ventilation louvered shutter bay (slatted wooden louvers)
    stamp(u0, vBase, -4, u1, vTop, -4, P.timberDark);
    stamp(uCenter, vBase, -3, uCenter, vTop, -1, P.timberMid);
    for (let ly = vBase + 1; ly <= vTop - 1; ly += 3) {
      // Angled stepped louver slats creating crisp 3D horizontal shadow bands
      stamp(u0, ly, -3, u1, ly, -2, P.shutterDark);
      stamp(u0, ly + 1, -2, u1, ly + 1, -1, P.shutterSlat);
    }
    // Iron ventilation bar & catch
    stamp(uCenter - 1, Math.floor((vBase + vTop) * 0.5), -1, uCenter + 1, Math.floor((vBase + vTop) * 0.5) + 1, 0, P.iron, 'forged_metal');
  }
}

// Stamp a heavy 3D projecting exterior diagonal timber X-brace inside a wall bay.
function stampExteriorXBrace(g, face, plane, u0, v0, u1, v1, P) {
  const stamp = wallFrame(g, face, plane);
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  if (steps < 4) return;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ua = Math.round(u0 + (u1 - u0) * t);
    const ub = Math.round(u1 - (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(ua - 1, v - 1, 0, ua + 1, v + 1, 2, P.timberMid);
    stamp(ub - 1, v - 1, 0, ub + 1, v + 1, 2, P.timberMid);
  }
  // Central forged-iron X-brace gusset bolt plate
  const uMid = Math.round((u0 + u1) * 0.5);
  const vMid = Math.round((v0 + v1) * 0.5);
  stamp(uMid - 1, vMid - 1, 2, uMid + 1, vMid + 1, 3, P.iron, 'forged_metal');
}

// Stamp a tied burlap grain sack cluster at (cx, yBase, cz).
function stampGrainSack(g, cx, yBase, cz, h, rx, rz, P) {
  g.ellipsoid(cx, yBase + Math.floor(h * 0.45), cz, rx, h * 0.48, rz, P.burlap);
  // Flat grounded bottom so sack sits solidly on floor
  g.box(cx - rx + 1, yBase, cz - rz + 1, cx + rx - 1, yBase + 1, cz + rz - 1, P.burlapDark);
  // Tied neck and hemp cord
  g.box(cx - 1, yBase + h - 2, cz - 1, cx + 1, yBase + h - 1, cz + 1, P.rope);
  g.box(cx - 2, yBase + h, cz - 2, cx + 2, yBase + h + 1, cz + 2, P.burlap);
}

// Stamp a golden bound wheat sheaf or hay bale.
function stampWheatSheaf(g, cx, yBase, cz, P) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 11, cz + 3, P.wheat);
  g.box(cx - 2, yBase + 4, cz - 4, cx + 2, yBase + 6, cz + 4, P.wheatBind);
  g.box(cx - 4, yBase + 4, cz - 2, cx + 4, yBase + 6, cz + 2, P.wheatBind);
  g.box(cx - 4, yBase + 10, cz - 4, cx + 4, yBase + 13, cz + 4, P.wheat);
}

// Stamp a warm hanging barn lantern on a wrought-iron wall bracket.
function stampBarnLantern(g, x, y, z, outDx, outDz, P) {
  // Iron bracket arm from wall
  const x0 = Math.min(x, x - outDx * 4);
  const x1 = Math.max(x, x - outDx * 4);
  const z0 = Math.min(z, z - outDz * 4);
  const z1 = Math.max(z, z - outDz * 4);
  g.box(x0, y + 6, z0, x1, y + 7, z1, P.iron, 'forged_metal');
  // Lantern cap, glowing glass core, and iron base
  g.box(x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, P.iron, 'forged_metal');
  g.box(x - 1, y + 1, z - 1, x + 1, y + 3, z + 1, P.lanternGlow, 'emissive_glass');
  g.box(x, y + 2, z, x, y + 2, z, P.lanternCore, 'emissive_glass');
  g.box(x - 2, y, z - 2, x + 2, y, z + 2, P.iron, 'forged_metal');
}

function _attachSemanticMatResolver(g, matMap, fallback = 'timber') {
  const resolveMat = (col, mat) => {
    if (mat !== undefined && mat !== null && mat !== 1 && mat !== 'matte_voxel' && mat !== 'unknown_solid' && mat !== 'matte') {
      return mat;
    }
    return matMap.get(col) ?? fallback;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, mat));
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePalette();
  _attachSemanticMatResolver(g, new Map([
    [P.stone, 'stone'],
    [P.stoneDark, 'stone'],
    [P.stoneCap, 'ashlar'],
    [P.stoneCapLight, 'ashlar'],
    [P.stoneThreshold, 'ashlar'],
    [P.moss, 'foliage'],
    [P.wallPlank, 'timber'],
    [P.wallBatten, 'timber'],
    [P.wallTrimCream, 'plaster'],
    [P.wallTrimShadow, 'plaster'],
    [P.timberDark, 'timber'],
    [P.timberMid, 'timber'],
    [P.timberLight, 'timber'],
    [P.timberGrain, 'timber'],
    [P.floorA, 'timber'],
    [P.floorB, 'timber'],
    [P.shutterDark, 'timber'],
    [P.shutterSlat, 'timber'],
    [P.roofShake, 'tile'],
    [P.roofRidge, 'timber'],
    [P.iron, 'iron'],
    [P.ironHighlight, 'forged_metal'],
    [P.brass, 'brass'],
    [P.rope, 'fabric'],
    [P.burlap, 'fabric'],
    [P.burlapDark, 'fabric'],
    [P.wheat, 'thatch'],
    [P.wheatBind, 'fabric'],
    [P.awningA, 'fabric'],
    [P.awningB, 'fabric'],
    [P.lanternGlow, 'emissive_rune'],
    [P.lanternCore, 'emissive_rune'],
    [P.foliageGreen, 'foliage'],
    [P.foliageDark, 'foliage'],
    [P.glassTint, 'glass'],
  ]), 'timber');
  const glassPanes = [];
  const clothParts = [];

  // 1. Grounded Compacted Cobble Yard Pad & Rodent-Proof Stepped Stone Staddle Piers (y = 0..12)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 1, PLINTH_Z1, P.stone);
  // Moss-edged perimeter stone curb along yard pad
  g.box(PLINTH_X0, 2, PLINTH_Z0, PLINTH_X1, 2, PLINTH_Z0 + 2, P.stoneDark);
  g.box(PLINTH_X0, 2, PLINTH_Z1 - 2, PLINTH_X1, 2, PLINTH_Z1, P.stoneDark);
  g.box(PLINTH_X0, 2, PLINTH_Z0, PLINTH_X0 + 2, 2, PLINTH_Z1, P.stoneDark);
  g.box(PLINTH_X1 - 2, 2, PLINTH_Z0, PLINTH_X1, 2, PLINTH_Z1, P.stoneDark);

  // Grid of stepped stone staddle piers supporting the entire granary above ground
  const pierXs = [15, 42, 68, 92, 118, 145];
  const pierZs = [15, 42, 68, 94, 121];
  for (const px of pierXs) {
    for (const pz of pierZs) {
      stampStaddlePier(g, px, pz, P);
    }
  }

  // Heavy oak sill girders resting directly on staddle capstones (y = 11..13)
  for (const px of pierXs) {
    g.box(px - 2, 11, C - 1, px + 2, 12, D + 1, P.timberDark);
  }
  for (const pz of pierZs) {
    g.box(A - 1, 11, pz - 2, B + 1, 12, pz + 2, P.timberDark);
  }

  // Raised granary ground-floor heavy timber plank deck (y = 12)
  for (let z = C; z <= D; z += 1) {
    const col = Math.floor(z / 4) % 2 === 0 ? P.floorA : P.floorB;
    g.box(A, GRADE, z, B, GRADE, z, col);
  }
  // Exposed perimeter oak sill skirting beam (y = 11..14)
  g.box(A - 1, 11, C - 1, B + 1, 14, C + 1, P.timberDark);
  g.box(A - 1, 11, D - 1, B + 1, 14, D + 1, P.timberDark);
  g.box(A - 1, 11, C - 1, A + 1, 14, D + 1, P.timberDark);
  g.box(B - 1, 11, C - 1, B + 1, 14, D + 1, P.timberDark);

  // Front stone-and-timber wagon loading ramp and raised entry apron (Z = 123..139, X = 48..112)
  g.box(48, 2, 123, 112, 11, 129, P.stone);
  g.box(46, 11, 123, 114, 12, 130, P.stoneCap);
  // Stepped stone ramp descending from Z=130 to Z=139
  for (let step = 0; step < 5; step += 1) {
    const z0 = 130 + step * 2;
    const yTop = 10 - step * 2;
    if (yTop >= 2) {
      g.box(52, 2, z0, 108, yTop, z0 + 1, step % 2 === 0 ? P.stoneThreshold : P.stone);
    }
  }
  // Heavy stone ramp cheek walls on left and right of front approach
  g.box(48, 2, 123, 52, 14, 137, P.stone);
  g.box(47, 14, 123, 53, 15, 138, P.stoneCap);
  g.box(108, 2, 123, 112, 14, 137, P.stone);
  g.box(107, 14, 123, 113, 15, 138, P.stoneCap);

  // Rear stone service steps (Z = 5..13, X = 68..92)
  g.box(68, 2, 10, 92, 11, 13, P.stone);
  g.box(67, 11, 10, 93, 12, 13, P.stoneCap);
  g.box(70, 2, 7, 90, 7, 9, P.stoneThreshold);
  g.box(72, 2, 5, 88, 4, 6, P.stone);

  // 2. Two-Story Timber Granary Shell & Structural Framing (y = 13..104)
  // 5-voxel thick perimeter walls (A..A+4, B-4..B, C..C+4, D-4..D)
  g.box(A, GRADE + 1, C, B, PLATE, D, P.wallPlank);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE, D - 5);

  // Interior timber wainscoting on ground floor walls for clean interior craft
  g.box(A + 4, GRADE + 1, C + 5, A + 4, GRADE + 16, D - 5, P.timberMid);
  g.box(B - 4, GRADE + 1, C + 5, B - 4, GRADE + 16, D - 5, P.timberMid);
  g.box(A + 5, GRADE + 1, C + 4, B - 5, GRADE + 16, C + 4, P.timberMid);
  g.box(A + 5, GRADE + 1, D - 4, B - 5, GRADE + 16, D - 4, P.timberMid);

  // Vertical board-and-batten ribs (+2 voxels proud) on all 4 facades for crisp 3D wood relief
  for (let x = A + 6; x <= B - 6; x += 6) {
    g.box(x, GRADE + 2, C - 2, x + 1, PLATE - 1, C - 1, P.wallBatten);
    g.box(x, GRADE + 2, D + 1, x + 1, PLATE - 1, D + 2, P.wallBatten);
  }
  for (let z = C + 6; z <= D - 6; z += 6) {
    g.box(A - 2, GRADE + 2, z, A - 1, PLATE - 1, z + 1, P.wallBatten);
    g.box(B + 1, GRADE + 2, z, B + 2, PLATE - 1, z + 1, P.wallBatten);
  }

  // Mid-story projecting timber belt/girth course (y = 63..68, +3 voxels proud)
  g.box(A - 3, 63, C - 3, B + 3, 67, C + 1, P.wallTrimCream);
  g.box(A - 3, 63, D - 1, B + 3, 67, D + 3, P.wallTrimCream);
  g.box(A - 3, 63, C - 3, A + 1, 67, D + 3, P.wallTrimCream);
  g.box(B - 1, 63, C - 3, B + 3, 67, D + 3, P.wallTrimCream);
  // Dark shadow under-molding beneath belt course
  g.box(A - 2, 62, C - 2, B + 2, 62, C - 1, P.timberDark);
  g.box(A - 2, 62, D + 1, B + 2, 62, D + 2, P.timberDark);
  g.box(A - 2, 62, C - 2, A - 1, 62, D + 2, P.timberDark);
  g.box(B + 1, 62, C - 2, B + 2, 62, D + 2, P.timberDark);

  // Eave cornice frieze and wall-plate beam (y = 100..104, +3 voxels proud)
  g.box(A - 3, 100, C - 3, B + 3, 104, C + 1, P.wallTrimCream);
  g.box(A - 3, 100, D - 1, B + 3, 104, D + 3, P.wallTrimCream);
  g.box(A - 3, 100, C - 3, A + 1, 104, D + 3, P.wallTrimCream);
  g.box(B - 1, 100, C - 3, B + 3, 104, D + 3, P.wallTrimCream);

  // Heavy stepped corner piers & intermediate timber pilasters using ArchitecturalRelief.js
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const st of [frontStamp, rearStamp]) {
    steppedPier(st, { center: A + 3, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.stoneCap, trim: P.wallTrimCream });
    steppedPier(st, { center: B - 3, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.stoneCap, trim: P.wallTrimCream });
    // Upper story timber corner posts
    st(A + 1, FLOOR2_Y + 2, -1, A + 5, PLATE, 3, P.wallTrimCream);
    st(B - 5, FLOOR2_Y + 2, -1, B - 1, PLATE, 3, P.wallTrimCream);
    // Intermediate vertical bay posts
    for (const px of [52, 108]) {
      st(px - 2, GRADE + 1, -1, px + 2, PLATE, 3, P.wallTrimCream);
    }
  }
  for (const st of [leftStamp, rightStamp]) {
    steppedPier(st, { center: C + 3, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.stoneCap, trim: P.wallTrimCream });
    steppedPier(st, { center: D - 3, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: P.stoneCap, trim: P.wallTrimCream });
    st(C + 1, FLOOR2_Y + 2, -1, C + 5, PLATE, 3, P.wallTrimCream);
    st(D - 5, FLOOR2_Y + 2, -1, D - 1, PLATE, 3, P.wallTrimCream);
    // Intermediate bay posts dividing left/right walls into 3 balanced bays
    for (const pz of [50, 86]) {
      st(pz - 2, GRADE + 1, -1, pz + 2, PLATE, 3, P.wallTrimCream);
      // Lower stone-buttressed base on side intermediate piers
      steppedPier(st, { center: pz, base: GRADE, spring: GRADE + 20, half: 2, stone: P.stone, trim: P.stoneCap });
    }
  }

  // 3. Exterior 3D Timber Diagonal X-Bracing on All Four Facades
  // Front flanking bays (ground + upper)
  stampExteriorXBrace(g, 'front', D, A + 8, GRADE + 4, 48, 60, P);
  stampExteriorXBrace(g, 'front', D, 112, GRADE + 4, B - 8, 60, P);
  stampExteriorXBrace(g, 'front', D, A + 8, FLOOR2_Y + 4, 48, PLATE - 5, P);
  stampExteriorXBrace(g, 'front', D, 112, FLOOR2_Y + 4, B - 8, PLATE - 5, P);

  // Rear bays (ground flanking + upper 3 bays)
  stampExteriorXBrace(g, 'rear', C, A + 8, GRADE + 4, 48, 60, P);
  stampExteriorXBrace(g, 'rear', C, 112, GRADE + 4, B - 8, 60, P);
  stampExteriorXBrace(g, 'rear', C, A + 8, FLOOR2_Y + 4, 48, PLATE - 5, P);
  stampExteriorXBrace(g, 'rear', C, 56, FLOOR2_Y + 4, 104, PLATE - 5, P);
  stampExteriorXBrace(g, 'rear', C, 112, FLOOR2_Y + 4, B - 8, PLATE - 5, P);

  // Left and Right 3-bay exterior X-bracing (ground & upper)
  for (const face of ['left', 'right']) {
    const pl = face === 'left' ? A : B;
    stampExteriorXBrace(g, face, pl, C + 8, GRADE + 4, 46, 60, P);
    stampExteriorXBrace(g, face, pl, 54, GRADE + 4, 82, 60, P);
    stampExteriorXBrace(g, face, pl, 90, GRADE + 4, D - 8, 60, P);
    stampExteriorXBrace(g, face, pl, C + 8, FLOOR2_Y + 4, 46, PLATE - 5, P);
    stampExteriorXBrace(g, face, pl, 54, FLOOR2_Y + 4, 82, PLATE - 5, P);
    stampExteriorXBrace(g, face, pl, 90, FLOOR2_Y + 4, D - 8, PLATE - 5, P);
  }

  // 4. Deeply Recessed Louvered Ventilation Shutters & Mullioned Windows on All Four Sides
  // Front flanking bays: ground mullioned windows + upper louvered ventilation shutters
  stampLouveredShutterBay(g, 'front', D, 33, 28, 8, 22, P, glassPanes, true);
  stampLouveredShutterBay(g, 'front', D, 127, 28, 8, 22, P, glassPanes, true);
  stampLouveredShutterBay(g, 'front', D, 33, 74, 8, 18, P, glassPanes, false);
  stampLouveredShutterBay(g, 'front', D, 127, 74, 8, 18, P, glassPanes, false);

  // Rear facade: ground flanking mullioned windows + upper 3 louvered ventilation bays
  stampLouveredShutterBay(g, 'rear', C, 33, 28, 8, 22, P, glassPanes, true);
  stampLouveredShutterBay(g, 'rear', C, 127, 28, 8, 22, P, glassPanes, true);
  stampLouveredShutterBay(g, 'rear', C, 33, 74, 8, 18, P, glassPanes, false);
  stampLouveredShutterBay(g, 'rear', C, MAIN_CX, 74, 9, 18, P, glassPanes, false);
  stampLouveredShutterBay(g, 'rear', C, 127, 74, 8, 18, P, glassPanes, false);

  // Left and Right facades: 3 ground bays (center mullioned glass, outer louvered) + 3 upper louvered bays
  for (const face of ['left', 'right']) {
    const pl = face === 'left' ? A : B;
    stampLouveredShutterBay(g, face, pl, 32, 28, 8, 22, P, glassPanes, false);
    stampLouveredShutterBay(g, face, pl, MAIN_CZ, 28, 9, 22, P, glassPanes, true);
    stampLouveredShutterBay(g, face, pl, 104, 28, 8, 22, P, glassPanes, false);
    stampLouveredShutterBay(g, face, pl, 32, 74, 8, 18, P, glassPanes, false);
    stampLouveredShutterBay(g, face, pl, MAIN_CZ, 74, 9, 18, P, glassPanes, false);
    stampLouveredShutterBay(g, face, pl, 104, 74, 8, 18, P, glassPanes, false);
  }

  // 5. Wide Double Barn Doors (Front), Loft Loading Hatch (Front), and Rear Service Door
  // Carve wide double barn doorway: X = 58..102 (45 voxels = 2.8125m), y = 13..64 (52 voxels = 3.25m)
  g.clearBox(58, GRADE + 1, D - 6, 102, 64, D + 5);
  // Heavy portal jambs and lintel header
  frontStamp(54, GRADE + 1, -4, 57, 65, 3, P.wallTrimCream);
  frontStamp(103, GRADE + 1, -4, 106, 65, 3, P.wallTrimCream);
  frontStamp(53, 65, -4, 107, 68, 4, P.timberDark);
  // Subtle masonry/timber segmental arch accent above portal lintel
  archRing(frontStamp, {
    center: MAIN_CX,
    spring: 44,
    radius: 22,
    thickness: 3,
    depth: 3,
    stone: P.timberMid,
    joint: P.timberDark,
    key: P.wallTrimCream,
  });
  // Re-clear the rectangular barn doorway opening cleanly underneath the arch accent
  g.clearBox(58, GRADE + 1, D - 6, 102, 64, D + 5);
  // Forged iron barn-door header rail and rollers
  frontStamp(42, 66, 3, 118, 67, 4, P.iron, 'forged_metal');

  // Two wide cross-braced double barn door leaves swung open outward flanking the doorway
  for (const dir of [-1, 1]) {
    const dx0 = dir < 0 ? 38 : 103;
    const dx1 = dir < 0 ? 57 : 122;
    // Door leaf panel projecting at Z = D+2..D+4
    g.box(dx0, GRADE + 2, D + 2, dx1, 63, D + 4, P.wallPlank);
    // Cream perimeter frame on door leaf
    g.box(dx0, GRADE + 2, D + 4, dx1, GRADE + 4, D + 5, P.wallTrimCream);
    g.box(dx0, 61, D + 4, dx1, 63, D + 5, P.wallTrimCream);
    g.box(dx0, GRADE + 2, D + 4, dx0 + 2, 63, D + 5, P.wallTrimCream);
    g.box(dx1 - 2, GRADE + 2, D + 4, dx1, 63, D + 5, P.wallTrimCream);
    // Horizontal mid-rail
    g.box(dx0, 36, D + 4, dx1, 38, D + 5, P.wallTrimCream);
    // Diagonal X-brace on each barn door leaf
    for (let i = 0; i <= 18; i += 1) {
      const lx = dx0 + 1 + i;
      const lyA = GRADE + 5 + Math.round((i / 18) * 29);
      const lyB = 60 - Math.round((i / 18) * 21);
      g.box(lx, lyA, D + 4, lx, lyA + 1, D + 5, P.wallTrimCream);
      g.box(lx, lyB, D + 4, lx, lyB + 1, D + 5, P.wallTrimCream);
    }
    // Forged iron strap hinges anchored to doorway jamb
    const hingeX0 = dir < 0 ? 50 : 103;
    const hingeX1 = dir < 0 ? 58 : 111;
    g.box(hingeX0, GRADE + 10, D + 4, hingeX1, GRADE + 12, D + 6, P.iron, 'forged_metal');
    g.box(hingeX0, 52, D + 4, hingeX1, 54, D + 6, P.iron, 'forged_metal');
    // Iron pull ring handle
    const handleX = dir < 0 ? 41 : 119;
    g.box(handleX, 31, D + 5, handleX + 1, 35, D + 6, P.ironHighlight, 'forged_metal');
  }

  // Front 2nd-floor Loft Loading Hatch: X = 68..92, y = 68..100
  g.clearBox(68, FLOOR2_Y + 2, D - 6, 92, 100, D + 5);
  frontStamp(65, FLOOR2_Y + 1, -4, 67, 101, 3, P.wallTrimCream);
  frontStamp(93, FLOOR2_Y + 1, -4, 95, 101, 3, P.wallTrimCream);
  frontStamp(65, 101, -4, 95, 103, 3, P.wallTrimCream);
  // Projecting loft loading sill apron
  frontStamp(64, FLOOR2_Y, -2, 96, FLOOR2_Y + 2, 4, P.timberDark);
  // Swung-open double loft shutter doors flanking the hatch
  for (const dir of [-1, 1]) {
    const sx0 = dir < 0 ? 55 : 95;
    const sx1 = dir < 0 ? 65 : 105;
    g.box(sx0, FLOOR2_Y + 3, D + 2, sx1, 99, D + 4, P.shutterDark);
    g.box(sx0, FLOOR2_Y + 3, D + 4, sx1, FLOOR2_Y + 4, D + 5, P.wallTrimCream);
    g.box(sx0, 98, D + 4, sx1, 99, D + 5, P.wallTrimCream);
    g.box(sx0, 80, D + 4, sx1, 81, D + 5, P.wallTrimCream);
    const hx0 = dir < 0 ? 60 : 94;
    const hx1 = dir < 0 ? 66 : 100;
    g.box(hx0, FLOOR2_Y + 8, D + 4, hx1, FLOOR2_Y + 9, D + 5, P.iron, 'forged_metal');
    g.box(hx0, 92, D + 4, hx1, 93, D + 5, P.iron, 'forged_metal');
  }

  // Rear service sack doorway: X = 71..89, y = 13..48
  g.clearBox(71, GRADE + 1, C - 4, 89, 48, C + 6);
  rearStamp(68, GRADE + 1, -4, 70, 50, 3, P.wallTrimCream);
  rearStamp(90, GRADE + 1, -4, 92, 50, 3, P.wallTrimCream);
  rearStamp(67, 49, -4, 93, 52, 4, P.timberDark);
  // Half-open timber service door leaf on rear-west side
  g.box(60, GRADE + 2, C - 4, 70, 47, C - 2, P.shutterDark);
  g.box(65, GRADE + 10, C - 5, 71, GRADE + 11, C - 3, P.iron, 'forged_metal');
  g.box(65, 40, C - 5, 71, 41, C - 3, P.iron, 'forged_metal');

  // 6. Second Floor Loft Deck, Joists, Open Loading Hatch, and Carved Timber Staircase
  // Heavy transverse oak floor joists (y = 61..63)
  for (let jz = C + 12; jz <= D - 10; jz += 12) {
    g.box(A + 4, 61, jz - 1, B - 4, 63, jz + 1, P.timberDark);
  }
  // Longitudinal main support girders & sturdy interior oak posts flanking the central wagon aisle
  for (const gx of [54, 106]) {
    g.box(gx - 1, 59, C + 5, gx + 1, 63, D - 5, P.timberDark);
    for (const gz of [42, 68, 94]) {
      g.box(gx - 2, GRADE + 1, gz - 2, gx + 2, 62, gz + 2, P.timberMid);
      // Chamfered diagonal knee braces at post capitals
      g.box(gx - 4, 56, gz - 1, gx + 4, 59, gz + 1, P.timberDark);
      g.box(gx - 1, 56, gz - 4, gx + 1, 59, gz + 4, P.timberDark);
    }
  }

  // Loft plank floor (y = 64..66)
  for (let z = C + 5; z <= D - 5; z += 1) {
    const col = Math.floor(z / 4) % 2 === 0 ? P.floorA : P.floorB;
    g.box(A + 5, 65, z, B - 5, FLOOR2_Y, z, col);
  }

  // Open interior grain-drop / loading hatch in front loft floor (X = 70..90, Z = 96..114)
  g.clearBox(70, 60, 96, 90, FLOOR2_Y + 1, 114);
  // Safety timber hatch curb & guard rails on east/west/rear sides (front side open to loft doors)
  g.box(68, FLOOR2_Y + 1, 94, 70, FLOOR2_Y + 3, 115, P.timberDark);
  g.box(90, FLOOR2_Y + 1, 94, 92, FLOOR2_Y + 3, 115, P.timberDark);
  g.box(68, FLOOR2_Y + 1, 94, 92, FLOOR2_Y + 3, 96, P.timberDark);
  // Corner guardrail posts around interior hatch
  for (const hx of [69, 91]) {
    for (const hz of [95, 114]) {
      g.box(hx - 1, FLOOR2_Y + 1, hz - 1, hx + 1, FLOOR2_Y + 13, hz + 1, P.timberMid);
    }
    g.box(hx, FLOOR2_Y + 12, 95, hx, FLOOR2_Y + 13, 114, P.wallTrimCream);
  }

  // Carved timber staircase along East interior wall (X = 123..139, Z = 26..80, rising -Z from y=13 to y=66)
  g.clearBox(122, 60, 26, 140, FLOOR2_Y + 16, 76);
  const stairSteps = 18;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 1 + s * 3;
    const sz = 78 - s * 3;
    if (sy > FLOOR2_Y) break;
    // Thick oak tread and riser
    g.box(124, sy, sz - 2, 139, sy + 2, sz + 1, s % 2 === 0 ? P.timberMid : P.timberLight);
    // Solid stair carriage support under lower half, open timber stringers on upper half
    g.box(123, Math.max(GRADE + 1, sy - 4), sz - 2, 124, sy + 2, sz + 1, P.timberDark);
    g.box(139, Math.max(GRADE + 1, sy - 4), sz - 2, 140, sy + 2, sz + 1, P.timberDark);
    // Stair handrail post every 2nd step and continuous overlapping handrail
    if (s % 2 === 0) {
      g.box(123, sy + 3, sz, 124, sy + 14, sz + 1, P.timberDark);
    }
    g.box(123, sy + 12, sz - 2, 124, sy + 15, sz + 2, P.timberLight);
  }
  // Upper loft stairwell safety balustrade
  g.box(120, FLOOR2_Y + 1, 25, 122, FLOOR2_Y + 14, 77, P.timberDark);
  g.clearBox(120, FLOOR2_Y + 3, 28, 122, FLOOR2_Y + 11, 74);
  for (let bz = 32; bz <= 72; bz += 6) {
    g.box(121, FLOOR2_Y + 2, bz, 121, FLOOR2_Y + 12, bz + 1, P.timberMid);
  }
  g.box(120, FLOOR2_Y + 13, 25, 140, FLOOR2_Y + 14, 26, P.timberLight);

  // 7. Ground Floor Interior Props: Grain-Weighing Station, Sack Bays, Wheat Sheaves, Barrels
  // West Bay: Grain-weighing balance beam scale & miller's tally desk (X = 24..46, Z = 54..92)
  // Tally desk
  g.box(22, GRADE + 1, 56, 36, GRADE + 11, 74, P.timberDark);
  g.box(21, GRADE + 12, 55, 37, GRADE + 13, 75, P.timberLight);
  g.clearBox(25, GRADE + 1, 59, 35, GRADE + 10, 71);
  // Open parchment ledger on desk
  g.box(26, GRADE + 14, 62, 33, GRADE + 14, 69, P.awningB);
  // Heavy wooden balance-beam grain scale (X = 40..48, Z = 76..92)
  g.box(40, GRADE + 1, 82, 48, GRADE + 3, 88, P.timberDark);
  g.box(43, GRADE + 4, 84, 45, GRADE + 26, 86, P.timberMid);
  g.box(43, GRADE + 24, 76, 45, GRADE + 26, 94, P.iron, 'forged_metal');
  // Hanging weighing pans (connected via iron rods)
  g.box(44, GRADE + 12, 77, 44, GRADE + 24, 77, P.iron, 'forged_metal');
  g.box(41, GRADE + 10, 74, 47, GRADE + 12, 80, P.brass, 'forged_metal');
  g.box(44, GRADE + 12, 93, 44, GRADE + 24, 93, P.iron, 'forged_metal');
  g.box(41, GRADE + 10, 90, 47, GRADE + 12, 96, P.brass, 'forged_metal');

  // West-rear grain storage bin and stacked burlap grain sacks (leaving central aisle X=62..98 clear)
  g.box(20, GRADE + 1, 22, 48, GRADE + 16, 44, P.timberMid);
  g.clearBox(23, GRADE + 4, 25, 45, GRADE + 16, 41);
  g.box(23, GRADE + 4, 25, 45, GRADE + 13, 41, P.wheat);
  stampGrainSack(g, 28, GRADE + 1, 98, 12, 4, 4, P);
  stampGrainSack(g, 38, GRADE + 1, 102, 11, 4, 4, P);
  stampGrainSack(g, 32, GRADE + 1, 109, 10, 4, 4, P);
  stampGrainSack(g, 33, GRADE + 11, 102, 10, 3, 3, P);

  // East-front bay: stacked golden wheat sheaves & oak grain barrels
  stampWheatSheaf(g, 116, GRADE + 1, 92, P);
  stampWheatSheaf(g, 128, GRADE + 1, 96, P);
  stampWheatSheaf(g, 122, GRADE + 1, 108, P);
  // Two oak barrels with iron hoops near east front
  for (const [bx, bz] of [[112, 108], [134, 108]]) {
    g.ellipsoid(bx, GRADE + 8, bz, 4.5, 7, 4.5, P.timberMid);
    g.box(bx - 3, GRADE + 1, bz - 3, bx + 3, GRADE + 2, bz + 3, P.timberDark);
    g.box(bx - 4, GRADE + 4, bz - 4, bx + 4, GRADE + 5, bz + 4, P.iron, 'forged_metal');
    g.box(bx - 4, GRADE + 11, bz - 4, bx + 4, GRADE + 12, bz + 4, P.iron, 'forged_metal');
  }

  // Exterior front loading apron grain sacks & golden wheat sheaves flanking the open barn doors
  stampGrainSack(g, 36, 2, 132, 12, 4, 4, P);
  stampGrainSack(g, 43, 2, 134, 10, 4, 3, P);
  stampWheatSheaf(g, 120, 2, 132, P);
  stampWheatSheaf(g, 130, 2, 133, P);
  // Decorative harvest shrub clumps at plinth corners
  g.ellipsoid(12, 4, 133, 5, 3, 4, P.foliageDark);
  g.ellipsoid(14, 6, 132, 4, 2.5, 3, P.foliageGreen);
  g.ellipsoid(148, 4, 133, 5, 3, 4, P.foliageDark);
  g.ellipsoid(146, 6, 132, 4, 2.5, 3, P.foliageGreen);

  // 8. Second Floor Loft Interior: Hay Bales, Grain Hoppers, Exposed Tie-Beams
  // Stacked golden hay bales along west loft wall
  g.box(22, FLOOR2_Y + 1, 24, 44, FLOOR2_Y + 14, 50, P.wheat);
  g.box(24, FLOOR2_Y + 15, 28, 40, FLOOR2_Y + 25, 44, P.wheat);
  // Tied burlap sacks along west-front loft
  stampGrainSack(g, 28, FLOOR2_Y + 1, 66, 12, 4, 4, P);
  stampGrainSack(g, 38, FLOOR2_Y + 1, 68, 11, 4, 4, P);
  stampGrainSack(g, 32, FLOOR2_Y + 1, 78, 12, 4, 4, P);
  // Timber grain hopper bin on east-front loft
  g.box(106, FLOOR2_Y + 1, 88, 132, FLOOR2_Y + 16, 110, P.timberMid);
  g.clearBox(109, FLOOR2_Y + 4, 91, 129, FLOOR2_Y + 16, 107);
  g.box(109, FLOOR2_Y + 4, 91, 129, FLOOR2_Y + 13, 107, P.wheat);
  // Interior exposed loft tie-beams at plate level
  for (let tz = C + 18; tz <= D - 18; tz += 22) {
    g.box(A + 4, PLATE - 2, tz - 1, B - 4, PLATE, tz + 1, P.timberDark);
  }

  // 9. True Gambrel-Roofed Timber Structure (y = 104..148, Gables facing Front +Z and Rear -Z)
  const rx0 = A - 7;
  const rx1 = B + 7;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const lowerRise = 24; // y = 104..128 (steep lower gambrel slope)
  const upperRise = 20; // y = 128..148 (gentler upper gambrel slope)

  const gambrelInsetAt = (dy) => {
    if (dy <= lowerRise) {
      return Math.round(dy * 0.72);
    }
    const base = Math.round(lowerRise * 0.72);
    return base + Math.round((dy - lowerRise) * 2.8);
  };

  for (let dy = 0; dy <= lowerRise + upperRise; dy += 1) {
    const y = PLATE + dy;
    const insetX = gambrelInsetAt(dy);
    const x0 = rx0 + insetX;
    const x1 = rx1 - insetX;
    if (x0 > x1) break;

    // Outer gambrel shingle roof slopes (3-voxel thick stepped roof shell)
    g.box(x0, y, rz0, x1, y + 1, rz1, P.roofShake);
    // Hollow loft interior cavity under the gambrel roof
    if (x0 + 6 < x1 - 6) {
      g.clearBox(x0 + 6, y, C + 5, x1 - 6, y + 1, D - 5);
    }

    // Fill Front and Rear gambrel gable walls cleanly up to the roof slopes
    const gx0 = Math.max(A, x0 + 3);
    const gx1 = Math.min(B, x1 - 3);
    if (gx0 <= gx1) {
      g.box(gx0, y, C, gx1, y, C + 4, P.wallPlank);
      g.box(gx0, y, D - 4, gx1, y, D, P.wallPlank);
      // Exposed cream gable bargeboards at front and rear overhangs
      g.box(x0, y, rz0, x0 + 3, y + 1, rz0 + 2, P.wallTrimCream);
      g.box(x1 - 3, y, rz0, x1, y + 1, rz0 + 2, P.wallTrimCream);
      g.box(x0, y, rz1 - 2, x0 + 3, y + 1, rz1, P.wallTrimCream);
      g.box(x1 - 3, y, rz1 - 2, x1, y + 1, rz1, P.wallTrimCream);
    }
  }

  // Gambrel knuckle trim fascia at slope transition (y = 127..128)
  const knuckleInset = gambrelInsetAt(lowerRise);
  g.box(rx0 + knuckleInset - 1, PLATE + lowerRise, rz0 - 1, rx0 + knuckleInset + 1, PLATE + lowerRise + 1, rz1 + 1, P.wallTrimCream);
  g.box(rx1 - knuckleInset - 1, PLATE + lowerRise, rz0 - 1, rx1 - knuckleInset + 1, PLATE + lowerRise + 1, rz1 + 1, P.wallTrimCream);

  // Exposed oak rafter tails under east and west eaves
  for (let rz = rz0 + 4; rz <= rz1 - 4; rz += 8) {
    g.box(rx0, PLATE - 2, rz, A, PLATE, rz + 1, P.timberDark);
    g.box(B, PLATE - 2, rz, rx1, PLATE, rz + 1, P.timberDark);
  }

  // Heavy gambrel ridge beam and wood ridge cap
  g.box(MAIN_CX - 2, RIDGE_Y - 1, rz0, MAIN_CX + 2, RIDGE_Y, rz1, P.roofRidge);

  // Gable decorative timber king-posts, collar beams, and rear gable circular attic window
  for (const gz of [C - 1, D + 1]) {
    g.box(MAIN_CX - 2, PLATE + 2, gz, MAIN_CX + 2, RIDGE_Y - 4, gz, P.wallTrimCream);
    g.box(A + 22, PLATE + 20, gz, B - 22, PLATE + 22, gz, P.wallTrimCream);
  }
  // Rear gable upper ventilation louver window (centered at MAIN_CX, y = 112..126)
  g.clearBox(MAIN_CX - 6, 112, C - 1, MAIN_CX + 6, 124, C + 5);
  g.box(MAIN_CX - 7, 111, C - 2, MAIN_CX + 7, 112, C + 1, P.wallTrimCream);
  g.box(MAIN_CX - 7, 124, C - 2, MAIN_CX + 7, 125, C + 1, P.wallTrimCream);
  g.box(MAIN_CX - 7, 111, C - 2, MAIN_CX - 6, 125, C + 1, P.wallTrimCream);
  g.box(MAIN_CX + 6, 111, C - 2, MAIN_CX + 7, 125, C + 1, P.wallTrimCream);
  for (let ly = 114; ly <= 122; ly += 3) {
    g.box(MAIN_CX - 5, ly, C + 1, MAIN_CX + 5, ly, C + 2, P.shutterSlat);
  }

  // 10. Vented Timber Ridge Cupola & Iron Weathervane (y = 143..154)
  const cx0 = MAIN_CX - 8;
  const cx1 = MAIN_CX + 8;
  const cz0 = MAIN_CZ - 10;
  const cz1 = MAIN_CZ + 10;
  g.box(cx0, 143, cz0, cx1, 145, cz1, P.wallTrimCream);
  g.clearBox(cx0 + 2, 144, cz0 + 2, cx1 - 2, 150, cz1 - 2);
  // Corner cupola posts & slatted vents
  for (const px of [cx0, cx1 - 1]) {
    for (const pz of [cz0, cz1 - 1]) {
      g.box(px, 145, pz, px + 1, 150, pz + 1, P.wallTrimCream);
    }
  }
  for (const ly of [146, 148]) {
    g.box(cx0, ly, cz0 + 2, cx0, ly, cz1 - 2, P.shutterSlat);
    g.box(cx1, ly, cz0 + 2, cx1, ly, cz1 - 2, P.shutterSlat);
    g.box(cx0 + 2, ly, cz0, cx1 - 2, ly, cz0, P.shutterSlat);
    g.box(cx0 + 2, ly, cz1, cx1 - 2, ly, cz1, P.shutterSlat);
  }
  // Cupola pyramidal cap & iron weathervane finial
  g.box(cx0 - 2, 150, cz0 - 2, cx1 + 2, 150, cz1 + 2, P.roofShake);
  g.box(cx0, 151, cz0, cx1, 151, cz1, P.roofShake);
  g.box(MAIN_CX - 3, 152, MAIN_CZ - 4, MAIN_CX + 3, 152, MAIN_CZ + 4, P.roofRidge);
  g.box(MAIN_CX, 152, MAIN_CZ, MAIN_CX, CUPOLA_TOP_Y, MAIN_CZ, P.iron, 'forged_metal');
  g.box(MAIN_CX - 4, CUPOLA_TOP_Y - 1, MAIN_CZ, MAIN_CX + 4, CUPOLA_TOP_Y - 1, MAIN_CZ, P.brass, 'forged_metal');

  // 11. Cantilevered Front Gable Grain-Hoist Beam, Iron Pulley Wheel & Suspended Grain Sack
  // Continuous heavy oak hoist beam anchored inside loft (Z = 104..138, y = 135..139)
  g.box(MAIN_CX - 2, 135, 104, MAIN_CX + 2, 139, 138, P.timberDark);
  g.box(MAIN_CX - 1, 136, 104, MAIN_CX + 1, 138, 138, P.timberMid);
  // Diagonal timber knee-brace strut under cantilevered hoist beam (anchored solidly to front gable)
  for (let i = 0; i <= 10; i += 1) {
    const bz = D + i;
    const by = 125 + i;
    g.box(MAIN_CX - 1, by, bz, MAIN_CX + 1, by + 2, bz + 1, P.timberDark);
  }
  // Projecting peaked shingle hoist-hood rooflet sheltering the beam and pulley
  for (let dy = 0; dy <= 4; dy += 1) {
    const hw = 10 - dy * 2;
    g.box(MAIN_CX - hw, 141 + dy, D, MAIN_CX + hw, 141 + dy, 139, P.roofShake);
  }
  g.box(MAIN_CX - 1, 145, D, MAIN_CX + 1, 146, 139, P.roofRidge);

  // Forged iron pulley clevis bracket anchored to underside of hoist beam at Z = 134..136
  g.box(MAIN_CX - 2, 132, 133, MAIN_CX + 2, 135, 137, P.iron, 'forged_metal');
  g.box(MAIN_CX - 2, 127, 134, MAIN_CX - 2, 132, 136, P.iron, 'forged_metal');
  g.box(MAIN_CX + 2, 127, 134, MAIN_CX + 2, 132, 136, P.iron, 'forged_metal');
  // Solidly spoked circular iron pulley wheel (radius 3.5 voxels, centered at y = 128, Z = 135)
  g.box(MAIN_CX - 2, 128, 135, MAIN_CX + 2, 128, 135, P.ironHighlight, 'forged_metal');
  // Vertical and horizontal iron spokes joining axle to wheel rim
  g.box(MAIN_CX - 1, 125, 135, MAIN_CX + 1, 131, 135, P.ironHighlight, 'forged_metal');
  g.box(MAIN_CX - 1, 128, 132, MAIN_CX + 1, 128, 138, P.ironHighlight, 'forged_metal');
  // Continuous octagonal iron pulley rim
  g.box(MAIN_CX - 1, 125, 134, MAIN_CX + 1, 125, 136, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 131, 134, MAIN_CX + 1, 131, 136, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 127, 132, MAIN_CX + 1, 129, 132, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 127, 138, MAIN_CX + 1, 129, 138, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 126, 133, MAIN_CX + 1, 126, 134, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 126, 136, MAIN_CX + 1, 126, 137, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 130, 133, MAIN_CX + 1, 130, 134, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 130, 136, MAIN_CX + 1, 130, 137, P.iron, 'forged_metal');
  // Continuous taut hemp hoist rope descending from pulley groove to suspended grain sack
  g.box(MAIN_CX, 95, 135, MAIN_CX, 126, 135, P.rope);
  // Forged iron hoist hook & sling collar
  g.box(MAIN_CX - 1, 95, 134, MAIN_CX + 1, 97, 136, P.iron, 'forged_metal');
  // Suspended burlap grain sack bundle (solidly attached to rope/hook, zero floating voxels)
  stampGrainSack(g, MAIN_CX, 84, 135, 11, 4, 4, P);

  // 12. Warm Barn Lanterns Flanking the Front Double Barn Doors & Harvest Guild Banners (clothParts)
  stampBarnLantern(g, 53, 52, D + 5, 0, 1, P);
  stampBarnLantern(g, 107, 52, D + 5, 0, 1, P);
  // Interior ground lantern hanging from central beam
  g.box(MAIN_CX, 54, 68, MAIN_CX, 65, 68, P.iron, 'forged_metal');
  g.box(MAIN_CX - 1, 51, 67, MAIN_CX + 1, 53, 69, P.lanternGlow, 'emissive_glass');

  const bannerSpecs = [
    { x: 52, y: 80, z: D + 6, size: [0.5, 1.25], tint: P.awningA },
    { x: 108, y: 80, z: D + 6, size: [0.5, 1.25], tint: P.awningA },
    { x: 52, y: 80, z: C - 6, size: [0.48, 1.15], tint: P.awningB },
    { x: 108, y: 80, z: C - 6, size: [0.48, 1.15], tint: P.awningB },
  ];
  for (let i = 0; i < bannerSpecs.length; i += 1) {
    const bs = bannerSpecs[i];
    const dirZ = bs.z > MAIN_CZ ? 1 : -1;
    const zAnchor0 = Math.min(bs.z, bs.z - dirZ * 6);
    const zAnchor1 = Math.max(bs.z, bs.z - dirZ * 6);
    // Wrought-iron banner outrigger arm anchored solidly into wall
    g.box(bs.x - 1, bs.y + 10, zAnchor0, bs.x + 1, bs.y + 11, zAnchor1, P.iron, 'forged_metal');
    g.box(bs.x - 4, bs.y + 10, bs.z, bs.x + 4, bs.y + 11, bs.z, P.brass, 'forged_metal');
    clothParts.push({
      position: localPos(bs.x, bs.y, bs.z),
      size: bs.size,
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.055,
      phase: i * 1.1,
    });
  }

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9975,"y":0,"z":0.1125},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9975,"y":0,"z":-0.6375},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9975,"y":0,"z":0.1125},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9975,"y":0,"z":1.1325},"yaw":3.1416},"contactLocal":{"position":{"x":0.9975,"y":0,"z":0.3825},"yaw":3.1416},"exitLocal":{"position":{"x":0.9975,"y":0,"z":1.1325},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9975,"y":0,"z":-0.065},"yaw":3.1416},"contactLocal":{"position":{"x":0.9975,"y":0,"z":-0.765},"yaw":3.1416},"exitLocal":{"position":{"x":0.9975,"y":0,"z":-0.065},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9975,0,-0.6375],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9975,0,0.3825]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9975,0,-0.765],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3,10.4875,9.3],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0216,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.7328,"z":0,"hx":1.8772,"hz":3.23,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.9172,"z":0,"hx":1.6928,"hz":3.23,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.7942,0,0],[1.0708,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.7328,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.9172,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0216,"z":0,"hx":1.5884,"hz":3.23,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.6284,"z":0,"hx":1.9816,"hz":3.23,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2274,0,0],[0.6376,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0216,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.6284,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
