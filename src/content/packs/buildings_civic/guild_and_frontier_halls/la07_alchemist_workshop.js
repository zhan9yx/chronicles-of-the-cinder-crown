/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_alchemist_workshop.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_alchemist_retort_workshop` (炼金工坊 / Alchemist Retort Workshop).
 *
 * Two-story damp-proof ashlar-and-terracotta alchemist retort workshop featuring:
 * - Sculpted curved verdigris-copper exhaust retort pipes rising through the pitched terracotta roof
 * - Octagonal two-story glazed herb-drying bay turret on the east flank
 * - Arched stone potion-dispensing portico (>= 2.5m x 3.2m clear portal) with guild banners
 * - True hollow vertical distillation furnace flue shaft (interiorMeta.flueChannels)
 * - Clean carved stone herb-wash basin cavities (interiorMeta.waterCavities, zero baked water planes)
 * - Walkable two-story interior with ground distillation hall, carved staircase, and upper manuscript loft
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_alchemist_retort_workshop';

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 174;
const DIM_Z = 162;

// Outer grounded plinth bounds X=4..207, Z=4..157 give bottom-center pivot at (106, 0, 81).
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 157;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 81

const GRADE = 8;
const FLOOR2_Y = 68;
const PLATE = 118;

// Main building structural wall planes
const A = 20;
const B = 168;
const C = 22;
const D = 136;
const MAIN_CX = 94;
const MAIN_CZ = 79;

// East octagonal glazed herb-drying bay turret geometry
const TURRET_CX = 178;
const TURRET_CZ = 79;
const TURRET_R = 24;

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
      id: 'ground_distillation_mortar_hall',
      name: 'Ground Distillation and Mortar Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 26, y0: 9, z0: 28, x1: 162, y1: 63, z1: 130 }),
    }),
    Object.freeze({
      id: 'herb_drying_manuscript_loft',
      name: 'Herb-Drying and Manuscript Loft',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 26, y0: 68, z0: 28, x1: 162, y1: 117, z1: 130 }),
    }),
    Object.freeze({
      id: 'octagonal_herb_drying_turret',
      name: 'Octagonal Glazed Herb-Drying Turret',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 162, y0: 68, z0: 59, x1: 196, y1: 117, z1: 99 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_loft_staircase',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 28, y0: 9, z0: 84, x1: 45, y1: 68, z1: 126 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_dispensing_portico_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(54 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 72, y0: 9, z0: 136, x1: 116, y1: 62, z1: 155 }),
    }),
    Object.freeze({
      id: 'front_workshop_main_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(54 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 72, y0: 9, z0: 130, x1: 116, y1: 62, z1: 137 }),
    }),
    Object.freeze({
      id: 'rear_herb_yard_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(23 * VOXEL_M),
      clearHeightMeters: round4(42 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 42, y0: 9, z0: 21, x1: 64, y1: 50, z1: 28 }),
    }),
    Object.freeze({
      id: 'east_turret_loft_arch',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(29 * VOXEL_M),
      clearHeightMeters: round4(42 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 162, y0: 68, z0: 65, x1: 169, y1: 109, z1: 93 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'interior_stone_herb_wash_basin',
      kind: 'herb_wash_basin',
      bedY: round4(11 * VOXEL_M),
      lipY: round4(19 * VOXEL_M),
      surfaceY: round4(16.5 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 36, y0: 11, z0: 58, x1: 52, y1: 18, z1: 74 }),
      min: Object.freeze(localPos(36, 11, 58)),
      max: Object.freeze(localPos(53, 19, 75)),
    }),
    Object.freeze({
      id: 'west_exterior_rainwater_rinse_trough',
      kind: 'rainwater_rinse_trough',
      bedY: round4(6 * VOXEL_M),
      lipY: round4(13 * VOXEL_M),
      surfaceY: round4(10.5 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 8, y0: 6, z0: 66, x1: 16, y1: 12, z1: 92 }),
      min: Object.freeze(localPos(8, 6, 66)),
      max: Object.freeze(localPos(17, 13, 93)),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_distillation_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 91, y0: 14, z0: 15, x1: 97, y1: 156, z1: 21 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '炼金工坊',
  nameEn: 'Alchemist Retort Workshop',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'apothecary_lab',
  weeklyRentGp: 68,
  landlordNpcId: 'npc_mistfen_alchemist_warden',
  polityId: 'neutral_mistfen_apothecary_coven',
  silhouetteType: 'alchemist_retort_workshop',
  stories: 2,
  footprintW: 12.75,
  footprintD: 9.625,
  wallHeightM: 7.375,
  totalHeightM: 10.375,
  doorClearWidthM: 2.8125,
  doorClearHeightM: 3.375,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course damp-proof ashlar painter for crisp greedy meshing
function makeBroadAshlarPainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Kiln-fired terracotta tile roof painter with clean overlapping rows
function makeTerracottaTilePainter(hex) {
  const dark = shiftHex(hex, -16);
  const mid = hex;
  const light = shiftHex(hex, 14);
  return (x, y, z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + z + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

// Kiln-fired brick painter for the distillation furnace chimney
function makeFurnaceBrickPainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -12);
  const b = baseHex;
  const c = shiftHex(baseHex, 12);
  return (x, y, z) => {
    if (y > 142 && ((x + z + y) % 5 === 0)) return sootHex;
    const course = Math.floor(y / 4);
    const brick = Math.floor((x + z + (course % 2) * 4) / 8);
    const idx = ((brick * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

function makePainters() {
  return {
    // Damp-proof Mistfen ashlar stone & mossy plinth
    plinthDark: makeBroadAshlarPainter(0x46544d),
    plinthMid: makeBroadAshlarPainter(0x55665d),
    plinthTrim: 0x71857a,
    mossA: 0x446e49,
    mossB: 0x2f5737,

    // Warm sage-limestone ashlar lower walls & light lime-plaster upper walls
    wallAshlar: makeBroadAshlarPainter(0xc6cbb8),
    wallPlaster: makeBroadAshlarPainter(0xdadcc9),
    pilaster: 0x8d9b8f,
    cornice: 0xaab5a5,
    mortarJoint: 0x67736a,

    // Terracotta masonry, voussoirs, and tiled roof
    terracottaRoof: makeTerracottaTilePainter(0xb55d3d),
    terracottaSub: 0x9c4d31,
    terracottaTrim: 0xc9704b,
    furnaceBrick: makeFurnaceBrickPainter(0xa34e35, 0x3b3532),

    // Dark weathered workshop timber & interior oak planks
    timberDark: 0x3d4a3a,
    timberMid: 0x57614e,
    oakBeam: paint('timber', 0x6b523b),
    oakFlat: 0x5e4631,
    plankLight: 0x8f6f4c,
    plankDark: 0x70553a,

    // Interior damp-proof slate floor tiles
    floorA: 0x8e9985,
    floorB: 0x6a7564,

    // Verdigris copper retorts, aged brass/bronze, forged iron
    verdigris: 0x4c9e87,
    verdigrisDark: 0x357a67,
    verdigrisBright: 0x69baa3,
    copperRaw: 0xb86d42,
    brass: 0xc29848,
    brassBright: 0xdeb662,
    iron: 0x28332e,

    // Shutters, guild cloth, herbs, and luminous alchemical accents
    shutter: 0x2f5746,
    bannerEmerald: 0x2b694e,
    bannerCream: 0xdce0cc,
    bannerPlum: 0x6e447d,
    herbGreen: 0x408552,
    herbDark: 0x285935,
    herbSage: 0x7fa36f,
    potionEmerald: 0x4be09b,
    potionAmethyst: 0x9e63cc,
    potionAmber: 0xf0a83c,
    lanternGlow: 0xffe07a,
    furnaceGlow: 0xff8c2b,
    parchment: 0xe8dec3,
    codexRed: 0x8a3a32,
  };
}

// Helper: octagonal mask test in XZ plane
function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

// Helper: paint a smooth 3D tube along a list of [x, y, z, radius] control points
function stampPipeCurve(g, points, bodyColor, bandColor, matKey = 'forged_metal') {
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0, z0, r0] = points[i - 1];
    const [x1, y1, z1, r1] = points[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.3));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      const cz = Math.round(z0 + (z1 - z0) * t);
      const r = r0 + (r1 - r0) * t;
      const isBand = s === 0 || s === steps;
      const rr = isBand ? r + 0.8 : r;
      const col = isBand ? bandColor : bodyColor;
      g.ellipsoid(cx, cy, cz, rr, rr, rr, col, matKey);
    }
  }
}

// Helper: recessed mullioned workshop window with stone sill, shutters, optional arch, and glassPane
function stampWorkshopWindow(g, face, plane, uCenter, vBase, height, halfW, arched, P, glassPanes) {
  const f = wallFrame(g, face, plane);
  const top = vBase + height;

  // Clear deep window opening through 6-voxel wall
  {
    const _side = face === 'left' || face === 'right';
    const _sign = face === 'left' || face === 'rear' ? -1 : 1;
    const _d0 = plane + _sign * -6;
    const _d1 = plane + _sign * 2;
    if (_side) g.clearBox(Math.min(_d0, _d1), vBase, uCenter - halfW, Math.max(_d0, _d1), top, uCenter + halfW);
    else g.clearBox(uCenter - halfW, vBase, Math.min(_d0, _d1), uCenter + halfW, top, Math.max(_d0, _d1));
  }

  // Projecting stone sill & corbel brackets
  f(uCenter - halfW - 3, vBase - 2, -2, uCenter + halfW + 3, vBase - 1, 3, P.cornice);
  f(uCenter - halfW - 2, vBase - 4, 1, uCenter - halfW, vBase - 3, 2, P.pilaster);
  f(uCenter + halfW, vBase - 4, 1, uCenter + halfW + 2, vBase - 3, 2, P.pilaster);

  // Stone jambs
  f(uCenter - halfW - 2, vBase, -2, uCenter - halfW - 1, top, 2, P.pilaster);
  f(uCenter + halfW + 1, vBase, -2, uCenter + halfW + 2, top, 2, P.pilaster);

  if (arched) {
    archRing(f, {
      center: uCenter,
      spring: top - 2,
      radius: halfW + 1,
      thickness: 3,
      depth: 4,
      stone: P.terracottaTrim,
      joint: P.mortarJoint,
      key: P.cornice,
    });
  } else {
    // Timber lintel & projecting terracotta hood mold
    f(uCenter - halfW - 3, top + 1, -2, uCenter + halfW + 3, top + 2, 2, P.timberDark);
    f(uCenter - halfW - 4, top + 3, 1, uCenter + halfW + 4, top + 4, 3, P.terracottaTrim);
  }

  // Recessed reflective / selective warm emissive glazing behind mullions (d=-3)
  const _isWarm = ((uCenter + vBase) % 3 !== 0);
  f(uCenter - halfW, vBase, -3, uCenter + halfW, top, -3, _isWarm ? 0xffd27a : 0x5c8594, _isWarm ? 'emissive_lamp' : 'glass');

  // Timber mullions (recessed at d=-2)
  f(uCenter, vBase, -2, uCenter, top, -2, P.timberDark);
  const midV = vBase + Math.floor(height * 0.5);
  f(uCenter - halfW, midV, -2, uCenter + halfW, midV, -2, P.timberDark);

  // Flanking louvered apothecary shutters (d=1..2)
  const sw = 4;
  f(uCenter - halfW - 2 - sw, vBase + 1, 1, uCenter - halfW - 3, top - 1, 2, P.shutter);
  f(uCenter + halfW + 3, vBase + 1, 1, uCenter + halfW + 2 + sw, top - 1, 2, P.shutter);
  for (const hy of [vBase + 4, top - 4]) {
    f(uCenter - halfW - 2 - sw, hy, 2, uCenter - halfW - 2, hy, 2, P.iron, 'forged_metal');
    f(uCenter + halfW + 2, hy, 2, uCenter + halfW + 2 + sw, hy, 2, P.iron, 'forged_metal');
  }

  // Register real translucent glassPane
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const dGlass = plane + sign * (-2.5);
  const gx = side ? dGlass : uCenter;
  const gz = side ? uCenter : dGlass;
  const gy = vBase + height * 0.5;
  glassPanes.push({
    position: localPos(gx, gy, gz),
    rotation: [0, side ? Math.PI * 0.5 : 0, 0],
    size: [round4((halfW * 2 + 1) * VOXEL_M), round4((height + 1) * VOXEL_M)],
    tint: 0x8cd9b8,
  });
}

// Helper: half-timbered 2nd-story bay framing with projecting timber posts and diagonal braces
function stampHalfTimberBay(f, u0, u1, v0, v1, P) {
  // Bottom sill & top wall plate beams (projecting d=1..2)
  f(u0, v0, 1, u1, v0 + 2, 2, P.timberDark);
  f(u0, v1 - 2, 1, u1, v1, 2, P.timberDark);
  // Mid rail
  const vMid = Math.floor((v0 + v1) * 0.5);
  f(u0, vMid, 1, u1, vMid + 1, 2, P.timberMid);
  // Left & right vertical posts
  f(u0, v0, 1, u0 + 2, v1, 2, P.timberDark);
  f(u1 - 2, v0, 1, u1, v1, 2, P.timberDark);
  // Diagonal corner braces in lower half
  const span = Math.min(10, Math.floor((u1 - u0) * 0.25));
  for (let i = 0; i <= span; i += 1) {
    f(u0 + 2 + i, v0 + 2 + i, 1, u0 + 3 + i, v0 + 3 + i, 2, P.timberDark);
    f(u1 - 3 - i, v0 + 2 + i, 1, u1 - 2 - i, v0 + 3 + i, 2, P.timberDark);
  }
}

// Helper: carved wall lantern on wrought-iron bracket
function stampWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y + 4, z, x + dx * 3, y + 5, z + dz * 3, P.iron, 'forged_metal');
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y + 3, lz - 1, lx + 1, y + 3, lz + 1, P.brass, 'forged_metal');
  g.box(lx - 1, y, lz - 1, lx + 1, y + 2, lz + 1, P.lanternGlow, 'emissive_lamp');
  g.box(lx - 1, y - 1, lz - 1, lx + 1, y - 1, lz + 1, P.iron, 'forged_metal');
}

// Helper: small herb planter box mounted below an upper window
function stampHerbBox(f, uCenter, vBase, halfW, P) {
  f(uCenter - halfW, vBase - 5, 2, uCenter + halfW, vBase - 2, 5, P.oakFlat);
  for (let u = uCenter - halfW + 1; u <= uCenter + halfW - 1; u += 2) {
    const h = (u % 4 === 0) ? 2 : 1;
    f(u, vBase - 1, 2, u + 1, vBase - 1 + h, 4, u % 3 === 0 ? P.herbSage : P.herbGreen);
  }
}

// Helper: octagonal 2-story glazed herb-drying bay turret on the East flank
function stampOctagonalTurret(g, P, glassPanes) {
  const cx = TURRET_CX;
  const cz = TURRET_CZ;
  const rOut = TURRET_R;
  const rIn = rOut - 5;

  // 1. Solid grounded octagonal stone plinth (y = 0..GRADE)
  for (let y = 0; y <= GRADE; y += 1) {
    const r = y <= 3 ? rOut + 3 : y < GRADE ? rOut + 2 : rOut + 1;
    const col = y <= 3 ? P.plinthDark : y < GRADE ? P.plinthMid : P.plinthTrim;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (cx + dx < B - 4 || cx + dx > PLINTH_X1) continue;
        if (inOctagon(dx, dz, r)) {
          g.set(cx + dx, y, cz + dz, typeof col === 'function' ? col(cx + dx, y, cz + dz) : col);
        }
      }
    }
  }

  // 2. Ground & 2nd floor octagonal turret shell (y = GRADE+1..PLATE)
  for (let y = GRADE + 1; y <= PLATE; y += 1) {
    const isBelt = (y >= FLOOR2_Y - 2 && y <= FLOOR2_Y + 2) || (y >= PLATE - 2 && y <= PLATE);
    const isSill = y === 24 || y === 78;
    const rOuterCur = isBelt ? rOut + 2 : isSill ? rOut + 1 : rOut;
    const wallPainter = isBelt
      ? P.terracottaTrim
      : isSill
        ? P.cornice
        : y < FLOOR2_Y
          ? P.wallAshlar
          : P.wallPlaster;

    for (let dz = -rOuterCur; dz <= rOuterCur; dz += 1) {
      for (let dx = -rOuterCur; dx <= rOuterCur; dx += 1) {
        if (cx + dx < B - 2) continue;
        if (inOctagon(dx, dz, rOuterCur) && !inOctagon(dx, dz, rIn)) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, typeof wallPainter === 'function' ? wallPainter(x, y, z) : wallPainter);
        }
      }
    }
  }

  // 3. Interior turret floors (ground stone & 2nd-floor timber deck)
  for (let dz = -rIn; dz <= rIn; dz += 1) {
    for (let dx = -rIn; dx <= rIn; dx += 1) {
      if (cx + dx < B - 5) continue;
      if (inOctagon(dx, dz, rIn)) {
        const x = cx + dx;
        const z = cz + dz;
        const tile = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? P.floorA : P.floorB;
        g.set(x, GRADE, z, tile);
        for (let fy = FLOOR2_Y - 4; fy <= FLOOR2_Y - 1; fy += 1) {
          g.set(x, fy, z, fy === FLOOR2_Y - 1 ? P.plankLight : P.oakFlat);
        }
      }
    }
  }

  // Clear interior turret walk-through openings into both floors of the main workshop
  g.clearBox(B - 6, GRADE + 1, cz - 14, B + 2, 54, cz + 14);
  g.clearBox(B - 6, FLOOR2_Y, cz - 14, B + 2, FLOOR2_Y + 42, cz + 14);
  // Timber arch trim around upper turret entrance
  g.box(B - 6, FLOOR2_Y + 42, cz - 15, B + 1, FLOOR2_Y + 44, cz + 15, P.timberDark);

  // 4. Corner pilasters at octagonal vertices (adds crisp vertical relief)
  const corners = [
    [rOut, 10], [rOut, -10],
    [10, rOut], [10, -rOut],
  ];
  for (const [cdx, cdz] of corners) {
    g.box(cx + cdx - 1, GRADE + 1, cz + cdz - 1, cx + cdx + 2, FLOOR2_Y - 3, cz + cdz + 2, P.pilaster);
    g.box(cx + cdx - 1, FLOOR2_Y + 3, cz + cdz - 1, cx + cdx + 2, PLATE - 3, cz + cdz + 2, P.timberDark);
  }

  // 5. Tall glazed casement windows on East, North, South, and NE/SE diagonal facets
  // East facet (+X face at x = cx + rOut)
  g.clearBox(cx + rIn, 26, cz - 7, cx + rOut + 2, 56, cz + 7);
  g.box(cx + rOut - 2, 26, cz, cx + rOut - 2, 56, cz, P.timberDark);
  g.box(cx + rOut - 2, 41, cz - 7, cx + rOut - 2, 41, cz + 7, P.timberDark);
  glassPanes.push({
    position: localPos(cx + rOut - 2.5, 41, cz),
    rotation: [0, Math.PI * 0.5, 0],
    size: [round4(15 * VOXEL_M), round4(31 * VOXEL_M)],
    tint: 0x8cd9b8,
  });
  // East upper solarium tall window
  g.clearBox(cx + rIn, 80, cz - 8, cx + rOut + 2, 111, cz + 8);
  g.box(cx + rOut - 2, 80, cz, cx + rOut - 2, 111, cz, P.verdigrisDark, 'forged_metal');
  g.box(cx + rOut - 2, 95, cz - 8, cx + rOut - 2, 95, cz + 8, P.verdigrisDark, 'forged_metal');
  glassPanes.push({
    position: localPos(cx + rOut - 2.5, 95.5, cz),
    rotation: [0, Math.PI * 0.5, 0],
    size: [round4(17 * VOXEL_M), round4(32 * VOXEL_M)],
    tint: 0x9ce8c7,
  });

  // North (-Z) & South (+Z) facets of turret (at z = cz +/- rOut)
  for (const s of [-1, 1]) {
    const zFace = cz + s * rOut;
    const zMin = Math.min(cz + s * rIn, zFace + s * 2);
    const zMax = Math.max(cz + s * rIn, zFace + s * 2);
    // Ground lancet
    g.clearBox(cx - 5, 26, zMin, cx + 6, 56, zMax);
    g.box(cx, 26, zFace - s * 2, cx, 56, zFace - s * 2, P.timberDark);
    glassPanes.push({
      position: localPos(cx + 0.5, 41, zFace - s * 2.5),
      rotation: [0, 0, 0],
      size: [round4(12 * VOXEL_M), round4(31 * VOXEL_M)],
      tint: 0x8cd9b8,
    });
    // Upper glazed herb-drying solarium window
    g.clearBox(cx - 6, 80, zMin, cx + 7, 111, zMax);
    g.box(cx, 80, zFace - s * 2, cx, 111, zFace - s * 2, P.verdigrisDark, 'forged_metal');
    g.box(cx - 6, 95, zFace - s * 2, cx + 7, 95, zFace - s * 2, P.verdigrisDark, 'forged_metal');
    glassPanes.push({
      position: localPos(cx + 0.5, 95.5, zFace - s * 2.5),
      rotation: [0, 0, 0],
      size: [round4(14 * VOXEL_M), round4(32 * VOXEL_M)],
      tint: 0x9ce8c7,
    });
  }

  // NE and SE 45-degree diagonal facets (upper glazed solarium slits for authentic octagonal look)
  for (const s of [-1, 1]) {
    for (let k = -4; k <= 4; k += 1) {
      const dx = 17 + Math.round(k * 0.7);
      const dz = s * (17 - Math.round(k * 0.7));
      g.clearBox(cx + dx - 3, 82, cz + dz - 3, cx + dx + 3, 109, cz + dz + 3);
    }
    glassPanes.push({
      position: localPos(cx + 15.5, 95.5, cz + s * 15.5),
      rotation: [0, s * Math.PI * 0.25, 0],
      size: [round4(12 * VOXEL_M), round4(28 * VOXEL_M)],
      tint: 0x9ce8c7,
    });
  }

  // 6. Interior Herb-Drying Copper Racks & Hanging Bundles inside upper turret
  g.box(cx - 10, 106, cz - 10, cx + 12, 107, cz - 10, P.copperRaw, 'forged_metal');
  g.box(cx - 10, 106, cz + 10, cx + 12, 107, cz + 10, P.copperRaw, 'forged_metal');
  for (let hx = cx - 6; hx <= cx + 10; hx += 4) {
    for (const hz of [cz - 10, cz + 10]) {
      const col = (hx % 8 === 0) ? P.herbSage : P.herbGreen;
      g.box(hx, 97, hz, hx + 1, 105, hz, col);
      g.box(hx, 95, hz, hx + 1, 96, hz, P.herbDark);
    }
  }
  // Central stone herb-sorting table in turret
  g.box(cx - 2, FLOOR2_Y, cz - 6, cx + 8, FLOOR2_Y + 11, cz + 6, P.oakFlat);
  g.box(cx - 3, FLOOR2_Y + 12, cz - 7, cx + 9, FLOOR2_Y + 13, cz + 7, P.cornice);
  g.box(cx + 1, FLOOR2_Y + 14, cz - 2, cx + 5, FLOOR2_Y + 16, cz + 2, P.herbGreen);

  // 7. Steep Octagonal Terracotta-and-Verdigris Spire Roof (y = PLATE+1..152) + Brass Alembic Finial
  const spireH = 34;
  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const rCur = Math.max(1, Math.round((rOut + 4) * (1 - t)));
    const y = PLATE + 1 + dy;
    const isCopperBand = dy === 0 || dy === 1 || dy >= spireH - 6;
    const col = isCopperBand ? P.verdigris : P.terracottaRoof;
    for (let dz = -rCur; dz <= rCur; dz += 1) {
      for (let dx = -rCur; dx <= rCur; dx += 1) {
        if (inOctagon(dx, dz, rCur)) {
          const x = cx + dx;
          const z = cz + dz;
          // Hollow inside spire below upper cap
          if (dy < spireH - 4 && inOctagon(dx, dz, Math.max(0, rCur - 3))) continue;
          g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col);
        }
      }
    }
  }
  // Brass alembic finial at turret peak (y = 153..160)
  g.ellipsoid(cx, 155, cz, 2.5, 2.5, 2.5, P.brass, 'forged_metal');
  g.box(cx, 157, cz, cx, 161, cz, P.brassBright, 'forged_metal');
  g.box(cx - 3, 159, cz, cx + 3, 159, cz, P.verdigrisBright, 'forged_metal');
}

// Helper: Rear Distillation Furnace Chimney Stack with 100% hollow vertical flue shaft
function stampDistillationChimney(g, P) {
  const cx = MAIN_CX; // 94
  const cz = 18;
  // Grounded stone chimney plinth (y = 0..GRADE)
  g.box(cx - 12, 0, 4, cx + 12, 3, C, P.plinthDark);
  g.box(cx - 11, 4, 6, cx + 11, GRADE, C, P.plinthMid);

  // Lower stone breastwork (y = GRADE+1..68)
  g.box(cx - 10, GRADE + 1, 9, cx + 10, 68, 25, P.wallAshlar);
  // Stepped stone shoulders & iron tie bands
  g.box(cx - 11, 42, 8, cx + 11, 44, 26, P.cornice);
  g.box(cx - 11, 66, 8, cx + 11, 69, 26, P.terracottaTrim);

  // Upper kiln-fired firebrick chimney stack (y = 69..152)
  g.box(cx - 8, 69, 10, cx + 8, 152, 24, P.furnaceBrick);
  for (const bandY of [92, 118, 138]) {
    g.box(cx - 9, bandY, 9, cx + 9, bandY + 1, 25, P.iron, 'forged_metal');
  }
  // Corbelled stone & terracotta chimney crown (y = 153..157)
  g.box(cx - 10, 153, 8, cx + 10, 154, 26, P.cornice);
  g.box(cx - 9, 155, 9, cx + 9, 156, 25, P.terracottaTrim);

  // Four corner verdigris-copper fume cowl posts + raised cap above flue exit (leaves flue 100% open up to y=156)
  for (const dx of [-5, 5]) {
    for (const dz of [-5, 5]) {
      g.box(cx + dx, 157, cz + dz, cx + dx + (dx > 0 ? 1 : -1), 163, cz + dz + (dz > 0 ? 1 : -1), P.verdigrisDark, 'forged_metal');
    }
  }
  g.box(cx - 7, 164, cz - 7, cx + 7, 165, cz + 7, P.verdigris, 'forged_metal');
  g.box(cx - 4, 166, cz - 4, cx + 4, 167, cz + 4, P.brass, 'forged_metal');

  // Carve TRUE HOLLOW FLUE SHAFT from hearth (y=14) straight up to crown exit (y=156)
  // Matches interiorMeta.flueChannels[0]: x0: 91, y0: 14, z0: 15, x1: 97, y1: 156, z1: 21
  g.clearBox(91, 14, 15, 97, 156, 21);
  // Open horizontal throat into ground distillation furnace firebox
  g.clearBox(91, 14, 21, 97, 30, 29);
}

// Helper: Sculpted Curved Verdigris-Copper Exhaust Retort Pipes rising through the roof
function stampCurvedRetortPipes(g, P) {
  // West Gooseneck Retort Exhaust Pipe (rises through rear-west roof slope, swells into condensation bulb, curves over ridge)
  const westPipe = [
    [66, 126, 62, 4.2],
    [66, 138, 62, 4.0],
    [66, 148, 63, 4.8],
    [66, 154, 65, 6.2], // plump copper condensation bulb
    [66, 160, 68, 4.2],
    [66, 164, 74, 3.6],
    [66, 164, 82, 3.4],
    [66, 160, 88, 4.2], // flared downward-angled fume vent cowl
  ];
  stampPipeCurve(g, westPipe, P.verdigris, P.brass, 'forged_metal');
  // Hollow vent mouth tip on west retort cowl
  g.clearBox(64, 157, 87, 68, 161, 92);

  // East Gooseneck Retort Exhaust Pipe (paired asymmetrical retort pipe curving toward the east turret)
  const eastPipe = [
    [122, 126, 62, 4.2],
    [122, 139, 62, 4.0],
    [122, 149, 64, 5.8], // alembic condensation bulb
    [123, 157, 67, 4.0],
    [126, 162, 72, 3.5],
    [132, 163, 77, 3.4],
    [138, 159, 80, 4.2],
  ];
  stampPipeCurve(g, eastPipe, P.verdigris, P.brass, 'forged_metal');
  g.clearBox(137, 156, 78, 142, 160, 82);

  // Horizontal copper condenser manifold linking west & east retort risers to rear furnace chimney shoulder
  const westBridge = [
    [66, 144, 60, 2.4],
    [74, 146, 44, 2.2],
    [85, 146, 26, 2.4],
  ];
  const eastBridge = [
    [122, 144, 60, 2.4],
    [114, 146, 44, 2.2],
    [103, 146, 26, 2.4],
  ];
  stampPipeCurve(g, westBridge, P.verdigrisDark, P.brassBright, 'forged_metal');
  stampPipeCurve(g, eastBridge, P.verdigrisDark, P.brassBright, 'forged_metal');

  // Roof collar flashing plates where retort pipes pierce the terracotta roof
  for (const px of [66, 122]) {
    g.box(px - 6, 130, 56, px + 6, 133, 68, P.verdigrisDark, 'forged_metal');
    g.box(px - 5, 134, 57, px + 5, 135, 67, P.brass, 'forged_metal');
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  // 1. Solid Grounded Damp-Proof Stone Foundation Plinth (y = 0..GRADE)
  // Main building plinth
  g.box(A - 8, 0, C - 8, B + 8, 3, D + 8, P.plinthDark);
  g.box(A - 6, 4, C - 6, B + 6, GRADE - 1, D + 6, P.plinthMid);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, P.plinthTrim);

  // Front portico grounded plinth & stepped entrance stairs (reaches Z = PLINTH_Z1 = 157)
  g.box(60, 0, D, 128, 3, PLINTH_Z1, P.plinthDark);
  g.box(62, 4, D, 126, GRADE - 1, PLINTH_Z1 - 3, P.plinthMid);
  g.box(64, GRADE, D, 124, GRADE, PLINTH_Z1 - 5, P.plinthTrim);
  // Carved stone entrance steps stepping cleanly down to y = 0
  g.box(74, 4, 153, 114, 6, 155, P.cornice);
  g.box(74, 0, 155, 114, 3, 157, P.plinthTrim);

  // West exterior rainwater herb-rinse apron plinth (reaches X = PLINTH_X0 = 4)
  g.box(PLINTH_X0, 0, 58, A, 3, 100, P.plinthDark);
  g.box(PLINTH_X0 + 2, 4, 60, A, GRADE - 1, 98, P.plinthMid);

  // Damp-proof Mistfen moss accents along foundation base
  for (let x = A; x <= B; x += 20) {
    g.box(x, 1, C - 8, x + 5, 3, C - 7, x % 40 === 0 ? P.mossA : P.mossB);
    g.box(x + 4, 1, D + 7, x + 9, 3, D + 8, x % 40 === 0 ? P.mossB : P.mossA);
  }

  // 2. Main 2-Story Structural Masonry Shell (X = A..B, Z = C..D, Y = GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, FLOOR2_Y, D, P.wallAshlar);
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, D, P.wallPlaster);
  // Hollow out true 2-story interior cavity (wall thickness = 6 voxels)
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Checkered damp-proof slate/limestone ground floor deck (y = 7..8)
  for (let z = C + 6; z <= D - 6; z += 1) {
    for (let x = A + 6; x <= B - 6; x += 1) {
      const tile = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0) ? P.floorA : P.floorB;
      g.set(x, GRADE, z, tile);
    }
  }

  // Second-floor structural timber deck (y = 64..67, walkable top at y = FLOOR2_Y = 68)
  g.box(A + 6, FLOOR2_Y - 4, C + 6, B - 6, FLOOR2_Y - 2, D - 6, P.oakFlat);
  for (let x = A + 6; x <= B - 6; x += 1) {
    const plank = (x % 4 === 0) ? P.plankDark : P.plankLight;
    g.box(x, FLOOR2_Y - 1, C + 6, x, FLOOR2_Y - 1, D - 6, plank);
  }
  // Exposed ground-floor ceiling joists
  for (let z = C + 14; z <= D - 14; z += 14) {
    g.box(A + 6, FLOOR2_Y - 6, z - 1, B - 6, FLOOR2_Y - 5, z + 1, P.timberDark);
  }
  // Carve stairwell opening in 2nd-floor deck for west loft staircase
  g.clearBox(27, FLOOR2_Y - 6, 84, 46, FLOOR2_Y, 126);

  // Horizontal exterior stringcourses & corbelled eaves cornice on all 4 facades
  const fFront = wallFrame(g, 'front', D);
  const fRear = wallFrame(g, 'rear', C);
  const fLeft = wallFrame(g, 'left', A);
  const fRight = wallFrame(g, 'right', B);

  for (const [f, u0, u1] of [
    [fFront, A, B],
    [fRear, A, B],
    [fLeft, C, D],
    [fRight, C, D],
  ]) {
    // Damp-proof water-table plinth molding
    f(u0, GRADE + 1, 1, u1, GRADE + 3, 2, P.plinthTrim);
    // Mid-story stone & terracotta belt course
    f(u0, FLOOR2_Y - 3, 1, u1, FLOOR2_Y - 2, 2, P.cornice);
    f(u0, FLOOR2_Y - 1, 1, u1, FLOOR2_Y + 1, 3, P.terracottaTrim);
    // Corbelled eaves cornice
    f(u0, PLATE - 3, 1, u1, PLATE - 2, 2, P.timberDark);
    f(u0, PLATE - 1, 1, u1, PLATE, 3, P.cornice);
    for (let u = u0 + 4; u <= u1 - 4; u += 10) {
      f(u, PLATE - 5, 1, u + 2, PLATE - 3, 3, P.oakFlat);
    }
    // Corner quoins (alternating projecting stone blocks on ground floor)
    for (let qy = GRADE + 4; qy < FLOOR2_Y - 4; qy += 8) {
      const longQ = ((qy - GRADE) % 16) < 8 ? 5 : 3;
      f(u0, qy, 1, u0 + longQ, qy + 5, 2, P.pilaster);
      f(u1 - longQ, qy, 1, u1, qy + 5, 2, P.pilaster);
    }
  }

  // 3. Front (+Z) Facade: Arched Stone Potion-Dispensing Portico + Apothecary Windows + Banners
  // Flanking ground-floor stepped piers
  for (const px of [28, 60, 128, 160]) {
    steppedPier(fFront, { center: px, base: GRADE + 1, spring: 52, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  // Flanking ground-floor arched apothecary display windows
  stampWorkshopWindow(g, 'front', D, 44, 24, 26, 7, true, P, glassPanes);
  stampWorkshopWindow(g, 'front', D, 144, 24, 26, 7, true, P, glassPanes);

  // Central Arched Stone Potion-Dispensing Portico (X = 64..124, Z = 136..153, y = 9..72)
  // Clear main workshop portal through front wall (X = 72..116, y = 9..62 => 2.8125m x 3.375m)
  g.clearBox(72, GRADE + 1, D - 7, 116, 62, D + 2);
  // Inner portal carved stone arch ring
  archRing(fFront, {
    center: MAIN_CX,
    spring: 44,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.terracottaTrim,
    joint: P.mortarJoint,
    key: P.cornice,
  });

  // Outer projecting portico stone side cheeks & front arch piers (Z = 137..153)
  g.box(64, GRADE + 1, D + 1, 71, 66, 152, P.wallAshlar);
  g.box(117, GRADE + 1, D + 1, 124, 66, 152, P.wallAshlar);
  // Recessed potion-dispensing counter niches in portico side cheeks
  g.clearBox(66, 24, 140, 71, 46, 149);
  g.clearBox(117, 24, 140, 122, 46, 149);
  g.box(65, 22, 139, 72, 23, 150, P.cornice);
  g.box(116, 22, 139, 123, 23, 150, P.cornice);
  // Glowing glass potion bottles resting on dispensing counters
  g.box(68, 24, 142, 69, 28, 143, P.potionEmerald, 'emissive_lamp');
  g.box(68, 24, 146, 69, 27, 147, P.potionAmethyst, 'emissive_lamp');
  g.box(119, 24, 142, 120, 28, 143, P.potionAmber, 'emissive_lamp');
  g.box(119, 24, 146, 120, 27, 147, P.potionEmerald, 'emissive_lamp');

  // Front portico outer piers & dramatic carved stone arch at Z = 152
  const fPortico = wallFrame(g, 'front', 152);
  steppedPier(fPortico, { center: 68, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  steppedPier(fPortico, { center: 120, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  g.box(64, 63, 148, 124, 68, 153, P.wallAshlar);
  archRing(fPortico, {
    center: MAIN_CX,
    spring: 44,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.terracottaTrim,
    joint: P.mortarJoint,
    key: P.cornice,
  });
  // Ensure portico passage is 100% unobstructed from Z = 136..155, X = 72..116, Y = 9..62
  g.clearBox(72, GRADE + 1, D + 1, 116, 62, 155);

  // Portico pitched terracotta canopy roof (y = 68..80, Z = 136..155)
  for (let dy = 0; dy <= 10; dy += 1) {
    const zBack = D + 1;
    const zFront = 155 - Math.round(dy * 1.6);
    if (zFront < zBack) break;
    g.box(62, 68 + dy, zBack, 126, 69 + dy, zFront, P.terracottaRoof);
  }
  g.box(62, 68, 154, 126, 69, 155, P.verdigrisDark, 'forged_metal');

  // Hanging wrought-iron alembic guild sign & flanking portico lanterns
  g.box(MAIN_CX - 1, 64, 153, MAIN_CX + 1, 66, 157, P.iron, 'forged_metal');
  g.box(MAIN_CX - 4, 56, 156, MAIN_CX + 4, 63, 156, P.brass, 'forged_metal');
  g.box(MAIN_CX - 2, 58, 156, MAIN_CX + 2, 61, 156, P.potionEmerald, 'emissive_lamp');
  stampWallLantern(g, 66, 46, 153, 0, 1, P);
  stampWallLantern(g, 122, 46, 153, 0, 1, P);

  // Front 2nd-story half-timbered panels & 4 tall mullioned loft windows with herb boxes
  stampHalfTimberBay(fFront, A + 6, 56, 70, 114, P);
  stampHalfTimberBay(fFront, 56, 94, 78, 114, P);
  stampHalfTimberBay(fFront, 94, 132, 78, 114, P);
  stampHalfTimberBay(fFront, 132, B - 6, 70, 114, P);
  stampWorkshopWindow(g, 'front', D, 41, 80, 24, 6, false, P, glassPanes);
  stampWorkshopWindow(g, 'front', D, 75, 84, 21, 6, false, P, glassPanes);
  stampWorkshopWindow(g, 'front', D, 113, 84, 21, 6, false, P, glassPanes);
  stampWorkshopWindow(g, 'front', D, 147, 80, 24, 6, false, P, glassPanes);
  for (const [hx, hy] of [[41, 80], [147, 80]]) {
    stampHerbBox(fFront, hx, hy, 7, P);
  }

  // Apothecary Coven Guild Banners (clothParts) on front portico & upper eaves
  const bannerSpecs = [
    { x: 64, y: 44, z: 155.5, tint: P.bannerEmerald, size: [0.58, 1.9] },
    { x: 124, y: 44, z: 155.5, tint: P.bannerEmerald, size: [0.58, 1.9] },
    { x: 56, y: 96, z: D + 4.5, tint: P.bannerPlum, size: [0.54, 1.75] },
    { x: 132, y: 96, z: D + 4.5, tint: P.bannerPlum, size: [0.54, 1.75] },
  ];
  for (let i = 0; i < bannerSpecs.length; i += 1) {
    const bs = bannerSpecs[i];
    const zBar = Math.round(bs.z);
    g.box(bs.x - 4, bs.y + 15, zBar - 2, bs.x + 4, bs.y + 16, zBar, P.brass, 'forged_metal');
    clothParts.push({
      position: localPos(bs.x, bs.y, bs.z),
      size: bs.size,
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: i * 1.15,
    });
  }

  // 4. Rear (-Z) Facade: Distillation Furnace Chimney + Rear Herb-Yard Door + Windows
  for (const px of [28, 76, 112, 160]) {
    steppedPier(fRear, { center: px, base: GRADE + 1, spring: 52, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  // Rear herb-yard service door (X = 42..64, y = 9..50 => 1.44m x 2.625m)
  g.clearBox(42, GRADE + 1, C - 2, 64, 50, C + 6);
  archRing(fRear, {
    center: 53,
    spring: 39,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.terracottaTrim,
    joint: P.mortarJoint,
    key: P.cornice,
  });
  g.box(40, GRADE, C - 4, 66, GRADE, C, P.cornice);
  stampWallLantern(g, 38, 42, C - 1, 0, -1, P);

  // Rear east ground arched window & 2nd-story half-timbered bays + windows
  stampWorkshopWindow(g, 'rear', C, 136, 24, 26, 7, true, P, glassPanes);
  stampHalfTimberBay(fRear, A + 6, 78, 70, 114, P);
  stampHalfTimberBay(fRear, 110, B - 6, 70, 114, P);
  stampWorkshopWindow(g, 'rear', C, 52, 80, 24, 7, false, P, glassPanes);
  stampWorkshopWindow(g, 'rear', C, 136, 80, 24, 7, false, P, glassPanes);
  stampHerbBox(fRear, 52, 80, 7, P);
  stampHerbBox(fRear, 136, 80, 7, P);

  // 5. Left (West, -X) Facade: 4 Stepped Buttresses + Exterior Rainwater Herb-Rinse Trough + Windows
  for (const pz of [28, 60, 98, 130]) {
    steppedPier(fLeft, { center: pz, base: GRADE + 1, spring: 52, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  // North & South ground arched windows
  stampWorkshopWindow(g, 'left', A, 44, 24, 26, 6, true, P, glassPanes);
  stampWorkshopWindow(g, 'left', A, 114, 24, 26, 6, true, P, glassPanes);
  // Center bay arched window above exterior rainwater rinse trough
  stampWorkshopWindow(g, 'left', A, 79, 28, 24, 6, true, P, glassPanes);

  // Exterior Carved Stone Rainwater Herb-Rinse Basin Cavity (waterCavities[1], ZERO baked water plane!)
  g.box(6, 5, 64, 18, 13, 94, P.wallAshlar);
  g.box(6, 13, 64, 18, 13, 94, P.cornice);
  // Carve 100% empty recessed basin cavity matching waterCavities[1]: x0:8, y0:6, z0:66, x1:16, y1:12, z1:92
  g.clearBox(8, 6, 66, 16, 12, 92);
  // Verdigris-copper rainwater downspout & curved bronze spout feeding the rinse trough
  g.box(A - 3, 20, 62, A - 1, PLATE - 2, 64, P.verdigrisDark, 'forged_metal');
  g.box(14, 18, 62, A - 1, 20, 64, P.brass, 'forged_metal');
  g.box(14, 15, 62, 16, 18, 64, P.brassBright, 'forged_metal');

  // West facade carved stone dado & impost stringcourses + wall lanterns for crisp 3D relief
  fLeft(C + 4, 18, 1, D - 4, 20, 2, P.cornice);
  fLeft(C + 4, 56, 1, D - 4, 58, 2, P.pilaster);
  fRear(112, 18, 1, B - 4, 20, 2, P.cornice);
  fRear(A + 4, 56, 1, B - 4, 58, 2, P.pilaster);
  stampWallLantern(g, A - 1, 44, 60, -1, 0, P);
  stampWallLantern(g, A - 1, 44, 98, -1, 0, P);

  // West 2nd-story half-timbered bays + 3 mullioned windows + herb boxes
  stampHalfTimberBay(fLeft, C + 6, 60, 70, 114, P);
  stampHalfTimberBay(fLeft, 60, 98, 70, 114, P);
  stampHalfTimberBay(fLeft, 98, D - 6, 70, 114, P);
  for (const wz of [44, 79, 114]) {
    stampWorkshopWindow(g, 'left', A, wz, 80, 24, 6, false, P, glassPanes);
    stampHerbBox(fLeft, wz, 80, 7, P);
  }

  // 6. Right (East, +X) Facade: Flanking Bays + Octagonal Glazed Herb-Drying Bay Turret
  for (const pz of [28, 52, 106, 130]) {
    steppedPier(fRight, { center: pz, base: GRADE + 1, spring: 52, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  stampWorkshopWindow(g, 'right', B, 40, 24, 24, 5, true, P, glassPanes);
  stampWorkshopWindow(g, 'right', B, 118, 24, 24, 5, true, P, glassPanes);
  stampHalfTimberBay(fRight, C + 6, 52, 70, 114, P);
  stampHalfTimberBay(fRight, 106, D - 6, 70, 114, P);
  stampWorkshopWindow(g, 'right', B, 40, 80, 24, 5, false, P, glassPanes);
  stampWorkshopWindow(g, 'right', B, 118, 80, 24, 5, false, P, glassPanes);

  // Stamp the signature Octagonal 2-Story Glazed Herb-Drying Bay Turret on the East flank
  stampOctagonalTurret(g, P, glassPanes);

  // 7. Walkable 2-Story Interior Furnishings, Distillation Furnace, Wash Basin Cavity & Staircase
  // 7a. Ground Distillation Furnace Hearth against rear wall (X = 82..106, Z = 28..42, y = 9..46)
  g.box(82, GRADE + 1, 28, 106, 44, 42, P.furnaceBrick);
  // Arched brick hood tapering toward flue
  g.box(84, 45, 28, 104, 54, 38, P.furnaceBrick);
  g.box(86, 55, 28, 102, 63, 35, P.wallAshlar);
  // Carve firebox chamber & glowing alchemical ember bed
  g.clearBox(88, 13, 30, 100, 30, 43);
  g.box(89, 13, 31, 99, 14, 39, P.furnaceGlow, 'emissive_lamp');
  // Copper distillation retort cauldron seated over firebox
  g.ellipsoid(94, 24, 36, 5, 4, 5, P.copperRaw, 'forged_metal');
  g.box(93, 28, 35, 95, 34, 37, P.verdigris, 'forged_metal');

  // 7b. Interior Carved Stone Herb-Wash Basin Cavity (waterCavities[0], ZERO baked water plane!)
  g.box(32, GRADE + 1, 54, 56, 19, 78, P.wallAshlar);
  g.box(32, 19, 54, 56, 19, 78, P.cornice);
  // Carve 100% empty recessed basin cavity matching waterCavities[0]: x0:36, y0:11, z0:58, x1:52, y1:18, z1:74
  g.clearBox(36, 11, 58, 52, 18, 74);
  // Bronze swan-neck feed spigot on west rim of interior basin
  g.box(33, 20, 65, 35, 26, 67, P.brass, 'forged_metal');
  g.box(35, 25, 65, 39, 26, 67, P.brassBright, 'forged_metal');

  // 7c. Long Alchemist Retort & Mortar Workbench (X = 72..126, Z = 76..92, y = 9..22)
  for (const lx of [74, 98, 124]) {
    g.box(lx, GRADE + 1, 77, lx + 2, 20, 79, P.oakFlat);
    g.box(lx, GRADE + 1, 89, lx + 2, 20, 91, P.oakFlat);
  }
  g.box(72, 21, 76, 126, 22, 92, P.cornice);
  // Boiling glass retorts on brass stands & stone mortars along workbench
  for (const [rx, rz, col] of [
    [80, 84, P.potionEmerald],
    [94, 84, P.potionAmber],
    [108, 84, P.potionAmethyst],
  ]) {
    g.box(rx - 2, 23, rz - 2, rx + 2, 24, rz + 2, P.brass, 'forged_metal');
    g.ellipsoid(rx, 28, rz, 2.5, 3, 2.5, col, 'emissive_lamp');
    g.box(rx, 31, rz, rx + 3, 33, rz, P.verdigrisBright, 'forged_metal');
  }
  // Carved stone mortar & pestle on workbench east end
  g.box(118, 23, 82, 122, 26, 86, P.plinthTrim);
  g.clearBox(119, 25, 83, 121, 26, 85);
  g.box(120, 25, 84, 121, 29, 84, P.cornice);

  // 7d. Ground-Floor Apothecary Reagent Shelving against east-south interior wall
  g.box(144, GRADE + 1, 108, 158, 48, 124, P.oakFlat);
  g.clearBox(144, 12, 110, 155, 45, 122);
  for (const sy of [20, 30, 40]) {
    g.box(145, sy, 110, 156, sy, 122, P.plankLight);
    g.box(147, sy + 1, 112, 149, sy + 4, 114, P.potionEmerald, 'emissive_lamp');
    g.box(147, sy + 1, 117, 149, sy + 4, 119, P.potionAmethyst, 'emissive_lamp');
  }

  // 7e. Carved Timber Staircase along west interior wall (X = 28..45, Z = 84..126, y = 9..68)
  const stepCount = 20;
  for (let i = 0; i < stepCount; i += 1) {
    const sy = GRADE + 1 + i * 3;
    const sz = 124 - i * 2;
    g.box(28, sy, sz - 2, 44, Math.min(FLOOR2_Y - 1, sy + 2), sz, i % 2 === 0 ? P.oakFlat : P.plankDark);
    if (i % 2 === 0) {
      g.box(45, sy, sz, 45, sy + 11, sz, P.oakFlat);
    }
    g.box(44, sy + 12, sz - 2, 46, sy + 13, sz, P.plankLight);
  }
  // 2nd-floor stairwell safety balustrade
  g.box(46, FLOOR2_Y, 84, 47, FLOOR2_Y + 12, 126, P.plankLight);
  g.clearBox(46, FLOOR2_Y + 1, 86, 47, FLOOR2_Y + 10, 124);
  for (let bz = 88; bz <= 122; bz += 6) {
    g.box(46, FLOOR2_Y, bz, 47, FLOOR2_Y + 11, bz, P.oakFlat);
  }

  // 7f. Second-Floor Manuscript & Herb-Drying Loft Furnishings
  // Manuscript codex desk & lectern
  g.box(64, FLOOR2_Y, 44, 92, FLOOR2_Y + 11, 58, P.oakFlat);
  g.box(63, FLOOR2_Y + 12, 43, 93, FLOOR2_Y + 13, 59, P.plankLight);
  g.box(72, FLOOR2_Y + 14, 48, 82, FLOOR2_Y + 15, 54, P.parchment);
  g.box(86, FLOOR2_Y + 14, 49, 89, FLOOR2_Y + 17, 52, P.brassBright, 'forged_metal');
  // Tall codex bookcase along north-east loft wall
  g.box(116, FLOOR2_Y, 30, 146, FLOOR2_Y + 38, 38, P.oakFlat);
  g.clearBox(118, FLOOR2_Y + 3, 32, 144, FLOOR2_Y + 35, 39);
  for (const by of [FLOOR2_Y + 12, FLOOR2_Y + 24]) {
    g.box(118, by, 32, 144, by, 37, P.plankLight);
    for (let bx = 120; bx <= 142; bx += 4) {
      const bookCol = bx % 8 === 0 ? P.codexRed : bx % 12 === 0 ? P.bannerEmerald : P.bannerPlum;
      g.box(bx, by + 1, 33, bx + 2, by + 7, 36, bookCol);
    }
  }
  // Overhead hanging herb-drying rack in 2nd-floor loft
  g.box(68, 108, 92, 124, 109, 94, P.copperRaw, 'forged_metal');
  for (let hx = 72; hx <= 120; hx += 8) {
    g.box(hx, 99, 93, hx + 2, 107, 93, hx % 16 === 0 ? P.herbSage : P.herbGreen);
  }
  // Warm hanging brass-and-iron chandeliers in both stories
  for (const [lx, ly, lz] of [[MAIN_CX, 55, 104], [94, 110, 76], [TURRET_CX, 110, TURRET_CZ]]) {
    g.box(lx, ly + 4, lz, lx, ly + 7, lz, P.iron, 'forged_metal');
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.brass, 'forged_metal');
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, 'emissive_lamp');
  }

  // 8. Pitched Terracotta Gable Roof (ridge along X at MAIN_CZ = 79, y = 119..145)
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const gableRise = 26;

  for (let dy = 0; dy <= gableRise; dy += 1) {
    const insetZ = Math.round((dy / gableRise) * (MAIN_CZ - rz0 - 2));
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 > z1) break;
    const y = PLATE + 1 + dy;
    // Terracotta front & rear roof slopes
    g.box(rx0, y, z0, rx1, y + 1, Math.min(z1, z0 + 5), P.terracottaRoof);
    g.box(rx0, y, Math.max(z0, z1 - 5), rx1, y + 1, z1, P.terracottaRoof);
    // West & East gable pediment masonry infill
    const gz0 = Math.max(C, z0 + 3);
    const gz1 = Math.min(D, z1 - 3);
    if (gz0 < gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, P.wallPlaster);
      g.box(B - 5, y, gz0, B, y, gz1, P.wallPlaster);
      // Exposed timber bargeboards at overhangs
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.timberDark);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.timberDark);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.timberDark);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.timberDark);
    }
    // Exposed interior timber roof trusses
    if (dy % 6 === 0 && gz0 + 4 < gz1 - 4) {
      for (const tx of [48, 76, 112, 140]) {
        g.box(tx - 1, y, gz0 + 2, tx + 1, y + 1, gz0 + 5, P.oakFlat);
        g.box(tx - 1, y, gz1 - 5, tx + 1, y + 1, gz1 - 2, P.oakFlat);
      }
    }
  }
  // Verdigris-copper ridge cresting & gable king-posts
  g.box(rx0 - 1, PLATE + gableRise + 1, MAIN_CZ - 1, rx1 + 1, PLATE + gableRise + 2, MAIN_CZ + 1, P.verdigris, 'forged_metal');
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + gableRise - 1, MAIN_CZ + 2, P.timberDark);
    g.box(gx, PLATE + 8, MAIN_CZ - 14, gx, PLATE + 10, MAIN_CZ + 14, P.timberDark);
    g.box(gx, PLATE + 12, MAIN_CZ - 4, gx, PLATE + 17, MAIN_CZ + 4, P.verdigrisDark, 'forged_metal');
  }

  // Front Gable Roof Dormer above Portico (X = 78..110, Z = 114..138, y = 119..142)
  g.box(78, PLATE + 1, 114, 110, 134, 136, P.wallPlaster);
  g.clearBox(82, PLATE + 1, 112, 106, 132, 134);
  for (let dy = 0; dy <= 9; dy += 1) {
    const ix = Math.round(dy * 1.8);
    g.box(76 + ix, 134 + dy, 112, 112 - ix, 135 + dy, 139, P.terracottaRoof);
  }
  // Dormer glazed louver window
  g.clearBox(86, PLATE + 3, 132, 102, 131, 138);
  g.box(94, PLATE + 3, 135, 94, 131, 135, P.timberDark);
  glassPanes.push({
    position: localPos(94, 126, 134.5),
    rotation: [0, 0, 0],
    size: [round4(17 * VOXEL_M), round4(11 * VOXEL_M)],
    tint: 0x9ce8c7,
  });

  // 9. Stamp Rear Distillation Chimney (after roof so hollow vertical flue shaft stays 100% open!)
  stampDistillationChimney(g, P);

  // 10. Stamp Sculpted Curved Verdigris-Copper Exhaust Retort Pipes rising through roof
  stampCurvedRetortPipes(g, P);

  // Final safety guarantee: ensure hollow flue & both stone water cavities remain 100% empty
  g.clearBox(91, 14, 15, 97, 156, 21);
  g.clearBox(36, 11, 58, 52, 18, 74);
  g.clearBox(8, 6, 66, 16, 12, 92);

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x71857a, 'ashlar'], [0x8d9b8f, 'ashlar'], [0xaab5a5, 'ashlar'], [0x67736a, 'stone'],
      [0x8e9985, 'ashlar'], [0x6a7564, 'stone'],
      [0x446e49, 'foliage'], [0x2f5737, 'foliage'], [0x408552, 'foliage'], [0x285935, 'foliage'], [0x7fa36f, 'foliage'],
      [0x9c4d31, 'tile'], [0xc9704b, 'tile'], [0x8a3a32, 'tile'],
      [0x3d4a3a, 'timber'], [0x57614e, 'timber'], [0x6b523b, 'timber'], [0x5e4631, 'timber'],
      [0x8f6f4c, 'timber'], [0x70553a, 'timber'], [0x2f5746, 'timber'],
      [0x4c9e87, 'metal'], [0x357a67, 'metal'], [0x69baa3, 'metal'],
      [0xb86d42, 'brass'], [0xc29848, 'brass'], [0xdeb662, 'brass'],
      [0x28332e, 'iron'],
      [0x2b694e, 'fabric'], [0xdce0cc, 'fabric'], [0x6e447d, 'fabric'], [0xe8dec3, 'plaster'],
      [0x4be09b, 'glass'], [0x9e63cc, 'glass'], [0xf0a83c, 'glass'],
      [0xffe07a, 'emissive_rune'], [0xff8c2b, 'emissive_rune'],
    ];
    const _cache = new Map();
    const _matId = (k) => {
      if (!g._matIndexByKey.has(k)) {
        g.materialKeys.push(k);
        g._matIndexByKey.set(k, g.materialKeys.length);
      }
      return g._matIndexByKey.get(k);
    };
    const cells = g.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c || (c >>> 24) !== 1) continue;
      const rgb = c & 0xffffff;
      let id = _cache.get(rgb);
      if (id === undefined) {
        const r = (rgb >> 16) & 255, gg = (rgb >> 8) & 255, b = rgb & 255;
        let best = 'stone', bestD = 1e12;
        for (let p = 0; p < _pal.length; p++) {
          const ph = _pal[p][0];
          const dr = r - ((ph >> 16) & 255), dg = gg - ((ph >> 8) & 255), db = b - (ph & 255);
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) { bestD = d; best = _pal[p][1]; }
        }
        id = _matId(best);
        _cache.set(rgb, id);
      }
      cells[i] = ((id & 0xff) << 24) | rgb;
    }
  }

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3322,"y":0,"z":0.0281},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3322,"y":0,"z":-0.7219},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3322,"y":0,"z":0.0281},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3322,"y":0,"z":1.1831},"yaw":3.1416},"contactLocal":{"position":{"x":1.3322,"y":0,"z":0.4331},"yaw":3.1416},"exitLocal":{"position":{"x":1.3322,"y":0,"z":1.1831},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3322,"y":0,"z":-0.1662},"yaw":3.1416},"contactLocal":{"position":{"x":1.3322,"y":0,"z":-0.8662},"yaw":3.1416},"exitLocal":{"position":{"x":1.3322,"y":0,"z":-0.1662},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3322,0,-0.7219],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3322,0,0.4331]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3322,0,-0.8662],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.4876,11.3625,10.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6999,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.3142,"z":0,"hx":2.5071,"hz":3.6575,"floorY":0,"ceiling":3.25},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.5471,"z":0,"hx":2.2742,"hz":3.6575,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.0607,0,0],[1.41,0,0]]}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.3142,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.5471,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.6999,"z":0,"hx":2.1214,"hz":3.6575,"floorY":0,"ceiling":3.25},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.1614,"z":0,"hx":2.6599,"hz":3.6575,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.6392,0,0],[0.8315,0,0]]}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.6999,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.1614,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
