/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_cliff_cantilever_trestle.js
 * Skill 15 Mastercraft standalone architecture module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_cliff_cantilever_trestle` (山崖挑栈桥 / Cliffside Cantilever Timber Trestle).
 *
 * Monumental mountain cliffside cantilever timber trestle:
 * - Grounded at y = 0 with a massive stepped stratified stone cliff-retaining wall along the
 *   rear face, reinforced by battered masonry piers, rock ledges, fissures, and talus footings.
 * - Deep recessed rock-cut beam sockets anchored into the cliff wall at two structural tiers,
 *   bearing heavy horizontal cantilever pine girders and diagonal pine knee-brace struts with
 *   forged iron bolt straps and sway bracing.
 * - Heavy transverse timber plank roadway with wheel-guard curbs, twin cliff-cut trailhead
 *   portal abutments, and a sturdy outer timber safety balustrade with pierced balusters.
 * - Overhanging mono-pitch rockfall-shelter shingled gallery roof with cliff flashing hood,
 *   exposed rafter tails, carved wooden corbels, and forged iron trail lantern brackets with
 *   warm recessed glazing.
 */

import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_cliff_cantilever_trestle';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.00m along cliffside mountain trail
const DIM_Y = 120; // 7.50m vertical envelope
const DIM_Z = 104; // 6.50m cliff-to-chasm depth

const CX = 112;
const CZ = 52;
const DECK_Y = 47; // Walkable timber plank roadway surface (2.938m above cliff base)

export const facadePlan = Object.freeze({
  a: 6,
  b: 217,
  c: 6,
  d: 97,
  grade: 6,
  plate: 104,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(40 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cliff_cantilever_gallery_deck',
      name: '山崖挑栈桥覆棚栈道',
      floor: 1,
      floorYMeters: r3((DECK_Y + 1) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 16, x1: 208, y0: DECK_Y + 1, y1: 86, z0: 42, z1: 86 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_cliff_portal_approach',
      name: '西栈口石砌门槛引道',
      floor: 1,
      floorYMeters: r3((DECK_Y + 1) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 2, x1: 16, y0: DECK_Y + 1, y1: 86, z0: 42, z1: 86 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_cliff_portal_approach',
      name: '东栈口石砌门槛引道',
      floor: 1,
      floorYMeters: r3((DECK_Y + 1) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 208, x1: 221, y0: DECK_Y + 1, y1: 86, z0: 42, z1: 86 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'west_gallery_portal',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(42 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 4, x1: 18, y0: DECK_Y + 1, y1: 84, z0: 43, z1: 85 }),
    }),
    Object.freeze({
      id: 'east_gallery_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(42 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 206, x1: 220, y0: DECK_Y + 1, y1: 84, z0: 43, z1: 85 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '山崖挑栈桥',
  nameZh: '山崖挑栈桥',
  nameEn: 'Cliffside Cantilever Timber Trestle',
  lore: '深凿层状崖壁石孔以嵌粗大松木悬挑大梁，下置双层斜撑木柱与锻铁抱箍承力，上铺厚重横木栈道与护栏，顶覆斜坡防落石木瓦长廊与雕花挑檐斗拱，外悬铁架山路风灯。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(220 * VOXEL_SIZE),
  footprintD: r3(100 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(116 * VOXEL_SIZE),
  roofStyle: 'mono_pitch_rockfall_shingle_gallery',
  massingTopology: 'cliff_anchored_cantilever_trestle_gallery',
  signatureFeature: 'rock_cut_sockets_diagonal_knee_braces_and_shingled_shelter',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['trestle', 'cliff', 'cantilever', 'timber', 'bridge', 'waystation']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'ashlar') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter preserves rich stone/timber/shingle tonal variation while aiding greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Stepped diagonal timber knee-brace strut between (y0, z0) and (y1, z1) centered on x = cx
function addDiagonalStrut(g, cx, halfX, y0, z0, y1, z1, thickY, thickZ, color, strapColor) {
  const steps = Math.max(Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, cx - halfX, y - thickY, z - thickZ, cx + halfX, y + thickY, z + thickZ, color, 'timber');
  }
  // Forged iron collar straps near lower and upper thrust joints
  for (const frac of [0.18, 0.82]) {
    const sy = Math.round(y0 + (y1 - y0) * frac);
    const sz = Math.round(z0 + (z1 - z0) * frac);
    clampBox(
      g,
      cx - halfX - 1,
      sy - thickY - 1,
      sz - thickZ,
      cx + halfX + 1,
      sy + thickY + 1,
      sz + thickZ,
      strapColor,
      'forged_metal'
    );
  }
}

// Forged iron trail lantern bracket cantilevered from outer gallery column
function addTrailLanternBracket(g, cx, baseY, colZ, P, glassSpecs) {
  // Wall/column iron mounting backplate
  clampBox(g, cx - 1, baseY - 2, colZ, cx + 1, baseY + 8, colZ + 1, P.iron, 'forged_metal');
  // Outward cantilevered iron arm (z = colZ+1..colZ+10)
  clampBox(g, cx - 1, baseY + 6, colZ + 1, cx + 1, baseY + 7, colZ + 10, P.iron, 'forged_metal');
  // Curved scroll brace under the iron arm
  clampBox(g, cx, baseY + 1, colZ + 2, cx, baseY + 3, colZ + 4, P.iron, 'forged_metal');
  clampBox(g, cx, baseY + 3, colZ + 4, cx, baseY + 5, colZ + 6, P.iron, 'forged_metal');
  clampBox(g, cx, baseY + 5, colZ + 6, cx, baseY + 6, colZ + 8, P.bronze, 'forged_metal');
  // Hanging chain link
  const lanZ = colZ + 8;
  clampBox(g, cx, baseY + 4, lanZ, cx, baseY + 5, lanZ, P.iron, 'forged_metal');
  // Tiered bronze/iron lantern hood
  clampBox(g, cx - 2, baseY + 2, lanZ - 2, cx + 2, baseY + 3, lanZ + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 3, baseY + 1, lanZ - 3, cx + 3, baseY + 1, lanZ + 3, P.iron, 'forged_metal');
  // Warm glowing trail lantern chamber with iron corner bars
  clampBox(g, cx - 2, baseY - 5, lanZ - 2, cx + 2, baseY, lanZ + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, baseY - 5, lanZ + dz, cx + dx, baseY, lanZ + dz, P.iron, 'forged_metal');
    }
  }
  // Bottom lantern pan & bronze finial drop
  clampBox(g, cx - 2, baseY - 6, lanZ - 2, cx + 2, baseY - 6, lanZ + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 1, baseY - 7, lanZ - 1, cx + 1, baseY - 7, lanZ + 1, P.bronze, 'forged_metal');

  glassSpecs.push({
    face: 'front',
    plane: lanZ + 2,
    u: cx,
    v: baseY - 2,
    d: 0.4,
    size: [r3(4 * VOXEL_SIZE), r3(5 * VOXEL_SIZE)],
    tint: 0xffe296,
  });
}

// Carved stepped wooden corbel / dougong bracket assembly at the top of a gallery column
function addCarvedCorbel(g, cx, baseY, colZ, dirZ, P) {
  // Stepped bracket arms projecting along Z (outward/inward) and X (along eaves beam)
  clampBox(g, cx - 3, baseY, colZ - 2, cx + 3, baseY + 2, colZ + 2, P.pineDarkFlat, 'timber');
  clampBox(
    g,
    cx - 5,
    baseY + 3,
    Math.min(colZ - 2, colZ + dirZ * 5),
    cx + 5,
    baseY + 5,
    Math.max(colZ + 2, colZ + dirZ * 5),
    P.timberTrim,
    'timber',
  );
  clampBox(
    g,
    cx - 7,
    baseY + 6,
    Math.min(colZ - 3, colZ + dirZ * 8),
    cx + 7,
    baseY + 8,
    Math.max(colZ + 3, colZ + dirZ * 8),
    P.pineLight,
    'timber',
  );
  // Carved stepped volute blocks under the bracket tips
  clampBox(g, cx - 6, baseY + 4, colZ - 1, cx - 4, baseY + 5, colZ + 1, P.carvedOchre, 'timber');
  clampBox(g, cx + 4, baseY + 4, colZ - 1, cx + 6, baseY + 5, colZ + 1, P.carvedOchre, 'timber');
  clampBox(g, cx - 1, baseY + 5, colZ + dirZ * 6, cx + 1, baseY + 7, colZ + dirZ * 7, P.carvedOchre, 'timber');
}

// Roof slope height profile (mono-pitch rockfall shelter sloping from cliff z = 26 down to eave z = 101)
function roofTopYAt(z) {
  const clamped = Math.max(26, Math.min(101, z));
  const t = (clamped - 26) / 75;
  // Gentle concave flare near the outer eave to shoot falling scree clear of the gallery
  return Math.round(112 - 26 * t + 3 * t * t);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    bedrockDark: coarsePaint('ashlar', 0x3b4046, 4),
    bedrockDeep: 0x2c3136,
    cliffStrataDark: coarsePaint('ashlar', 0x4d5359, 4),
    cliffStrataMid: coarsePaint('ashlar', 0x626970, 4),
    cliffStrataLight: coarsePaint('ashlar', 0x7a8187, 4),
    cliffCapLight: 0x90979d,
    masonryTrim: 0x858d94,
    socketShadow: 0x22262a,
    mossDark: 0x455f42,
    mossBright: 0x5d7c54,
    pineDeep: 0x4a311e,
    pineDark: coarsePaint('timber', 0x5e3e26, 4),
    pineDarkFlat: 0x5e3e26,
    pineBody: coarsePaint('timber', 0x7b5334, 4),
    pineBodyFlat: 0x7b5334,
    timberTrim: 0x946640,
    pineLight: 0xaa7b51,
    carvedOchre: 0xc2935e,
    deckPlank: coarsePaint('timber', 0x866142, 4),
    deckGroove: 0x523925,
    shingleDark: coarsePaint('tile', 0x454f56, 4),
    shingleMid: coarsePaint('tile', 0x58636b, 4),
    shingleRidge: 0x707b82,
    iron: 0x30363c,
    bronze: 0xb58842,
    bronzeBright: 0xd4a855,
    lanternGlow: 0xffe498,
    pennantRed: 0x8e3b2e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  const BENT_XS = [18, 46, 74, 102, 130, 158, 186, 206];

  // =========================================================================
  // 1. GROUNDED BEDROCK FOOTING & STEPPED STRATIFIED CLIFF-RETAINING WALL
  // =========================================================================
  // Full grounded base talus & cliff bedrock footing at y = 0 (x = 2..221, z = 2..46)
  clampBox(g, 2, 0, 2, 221, 5, 44, P.bedrockDark, 'ashlar');
  // Forward talus rock shelf extending to z = 54 under the cliff face for natural grounding
  clampBox(g, 6, 0, 45, 217, 3, 52, P.cliffStrataDark, 'ashlar');
  for (let x = 10; x <= 212; x += 14) {
    const h = 4 + ((x * 7) % 6);
    const ext = 52 + ((x * 3) % 8);
    clampBox(g, x, 0, 44, x + 9, h, ext, x % 28 === 0 ? P.cliffStrataMid : P.bedrockDark, 'ashlar');
  }

  // Main stratified cliff-retaining wall mass (z = 10..38, y = 6..113)
  // Built in distinct stepped geological strata bands so front, rear, left & right have rich relief
  const strataBands = [
    { y0: 6, y1: 15, zBack: 4, zFront: 40, col: P.bedrockDark },
    { y0: 16, y1: 24, zBack: 6, zFront: 38, col: P.cliffStrataDark },
    { y0: 25, y1: 33, zBack: 5, zFront: 39, col: P.cliffStrataMid },
    { y0: 34, y1: 42, zBack: 7, zFront: 38, col: P.cliffStrataDark },
    { y0: 43, y1: 52, zBack: 6, zFront: 39, col: P.cliffStrataMid },
    { y0: 53, y1: 62, zBack: 8, zFront: 37, col: P.cliffStrataLight },
    { y0: 63, y1: 72, zBack: 6, zFront: 38, col: P.cliffStrataDark },
    { y0: 73, y1: 82, zBack: 9, zFront: 37, col: P.cliffStrataMid },
    { y0: 83, y1: 93, zBack: 7, zFront: 38, col: P.cliffStrataLight },
    { y0: 94, y1: 103, zBack: 10, zFront: 36, col: P.cliffStrataDark },
    { y0: 104, y1: 113, zBack: 12, zFront: 34, col: P.cliffStrataMid },
  ];

  for (const band of strataBands) {
    clampBox(g, 2, band.y0, band.zBack, 221, band.y1, band.zFront, band.col, 'ashlar');
    // Crisp projecting sedimentary ledge rim at the top of each stratum on both front & rear
    clampBox(g, 2, band.y1, band.zBack - 1, 221, band.y1, band.zBack, P.cliffCapLight, 'ashlar');
  }

  // Sculpt bold vertical geological crag buttresses, masonry reinforcement ribs & recessed clefts
  // across the REAR face (z = 2..14) so rear relief is deeply articulated with zero flat expanses
  for (let x = 6; x <= 214; x += 16) {
    const cragH = 88 + ((x * 5) % 24);
    const cragZ = x % 32 === 6 ? 2 : 4;
    // Projecting stepped rock/masonry buttress rib on rear cliff face
    clampBox(g, x, 6, cragZ, x + 6, Math.min(110, cragH), 11, P.cliffStrataDark, 'ashlar');
    clampBox(g, x + 1, 6, Math.max(2, cragZ - 1), x + 5, Math.min(106, cragH - 6), cragZ + 1, P.cliffStrataLight, 'ashlar');
    // Horizontal stone tie-course bands wrapping the rear buttress
    for (let cy = 18; cy <= Math.min(98, cragH - 4); cy += 14) {
      clampBox(g, x - 1, cy, Math.max(2, cragZ - 1), x + 7, cy + 2, 11, P.cliffCapLight, 'ashlar');
    }
    // Deep recessed vertical drainage cleft between buttresses
    if (x + 11 <= 216) {
      g.clearBox(x + 9, 14, 2, x + 12, 98, 9);
      clampBox(g, x + 9, 14, 10, x + 12, 98, 10, P.bedrockDeep, 'ashlar');
      // Horizontal stone lintel tie-blocks bridging the cleft every 16 voxels
      for (let ly = 24; ly <= 90; ly += 16) {
        clampBox(g, x + 8, ly, 6, x + 13, ly + 3, 10, P.masonryTrim, 'ashlar');
      }
    }
  }

  // Sculpt stepped geological strata ledges, rock-cut retaining ribs & vertical fissures
  // across the WEST (x = 2..8) and EAST (x = 215..221) cliff cross-section end-faces
  for (const isWest of [true, false]) {
    const outerX = isWest ? 2 : 221;
    const dir = isWest ? 1 : -1;
    for (let i = 0; i < strataBands.length; i += 1) {
      const band = strataBands[i];
      // Alternate recessed strata bands inward by 3 voxels on the west/east cliff end-faces
      if (i % 2 === 1) {
        g.clearBox(outerX, band.y0, band.zBack, outerX + dir * 2, band.y1, band.zFront);
      } else {
        // Projecting stepped rock-cut ledge cap along the stratum top
        clampBox(
          g,
          outerX,
          band.y1 - 1,
          band.zBack,
          outerX + dir * 2,
          band.y1,
          band.zFront,
          P.cliffCapLight,
          'ashlar',
        );
      }
      // Vertical cliff fracture clefts & projecting masonry buttress ribs along Z (z = 8..36)
      for (let rz = 9; rz <= 33; rz += 8) {
        if ((i + Math.floor(rz / 8)) % 2 === 0) {
          g.clearBox(outerX, band.y0 + 1, rz, outerX + dir * 3, band.y1 - 1, rz + 3);
          clampBox(g, outerX + dir * 4, band.y0 + 1, rz, outerX + dir * 4, band.y1 - 1, rz + 3, P.bedrockDeep, 'ashlar');
        } else {
          clampBox(g, outerX, band.y0, rz, outerX + dir * 2, band.y1, rz + 3, P.masonryTrim, 'ashlar');
        }
      }
    }
  }

  // Mossy mountain ledges and weathered rock shelves along cliff face & base
  for (let x = 14; x <= 208; x += 22) {
    clampBox(g, x, 14, 39, x + 8, 16, 42, P.mossDark, 'foliage');
    clampBox(g, x + 2, 16, 39, x + 6, 17, 41, P.mossBright, 'foliage');
    clampBox(g, x + 4, 52, 38, x + 10, 54, 40, P.mossDark, 'foliage');
    clampBox(g, x + 3, 33, 4, x + 9, 35, 6, P.mossBright, 'foliage');
    clampBox(g, x + 5, 72, 5, x + 11, 74, 7, P.mossDark, 'foliage');
  }

  // =========================================================================
  // 2. RECESSED ROCK-CUT BEAM SOCKETS & CLIFF-SIDE MASONRY PILASTERS
  // =========================================================================
  const fCliffFront = (s => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar'))(wallFrame(g, 'front', 38));

  for (const bx of BENT_XS) {
    // Battered stone anchor pier grounding each trestle bent into the cliff foot (y = 0..15)
    clampBox(g, bx - 6, 0, 38, bx + 6, 10, 47, P.bedrockDark, 'ashlar');
    clampBox(g, bx - 5, 11, 38, bx + 5, 15, 45, P.cliffStrataMid, 'ashlar');
    clampBox(g, bx - 6, 15, 38, bx + 6, 16, 46, P.cliffCapLight, 'ashlar');

    // Lower rock-cut thrust socket for diagonal knee-brace (y = 16..24, recessed to z = 31)
    g.clearBox(bx - 4, 17, 31, bx + 4, 24, 40);
    clampBox(g, bx - 4, 17, 30, bx + 4, 24, 31, P.socketShadow, 'ashlar');
    // Carved granite bearing corbel & socket surround
    clampBox(g, bx - 5, 16, 35, bx + 5, 17, 42, P.cliffCapLight, 'ashlar');
    clampBox(g, bx - 5, 25, 35, bx + 5, 26, 41, P.masonryTrim, 'ashlar');
    clampBox(g, bx - 5, 17, 36, bx - 4, 24, 40, P.masonryTrim, 'ashlar');
    clampBox(g, bx + 4, 17, 36, bx + 5, 24, 40, P.masonryTrim, 'ashlar');

    // Upper rock-cut main cantilever girder socket (y = 38..46, recessed to z = 29)
    g.clearBox(bx - 5, 39, 29, bx + 5, 46, 40);
    clampBox(g, bx - 5, 39, 28, bx + 5, 46, 29, P.socketShadow, 'ashlar');
    // Molded stone socket lintel & corbel sill
    clampBox(g, bx - 6, 37, 35, bx + 6, 38, 42, P.cliffCapLight, 'ashlar');
    clampBox(g, bx - 6, 46, 35, bx + 6, 47, 41, P.masonryTrim, 'ashlar');

    // Inner cliff-anchored stepped stone pilaster rising behind the gallery (y = 48..84)
    steppedPier(fCliffFront, {
      center: bx,
      base: 48,
      spring: 84,
      half: 3,
      stone: P.cliffStrataMid,
      trim: P.cliffCapLight,
    });
  }

  // Carved drainage weep-holes and stone retaining courses between bents on cliff front
  for (let i = 0; i < BENT_XS.length - 1; i += 1) {
    const midX = Math.round((BENT_XS[i] + BENT_XS[i + 1]) * 0.5);
    // Lower arched weep-hole niche (y = 24..31)
    g.clearBox(midX - 3, 25, 34, midX + 3, 30, 40);
    clampBox(g, midX - 3, 25, 33, midX + 3, 30, 33, P.socketShadow, 'ashlar');
    clampBox(g, midX - 4, 24, 37, midX + 4, 24, 41, P.cliffCapLight, 'ashlar');
    clampBox(g, midX - 4, 31, 37, midX + 4, 32, 41, P.masonryTrim, 'ashlar');
    // Upper gallery wall stone relief niche with bronze cliff-trail marker plaque (y = 56..70)
    g.clearBox(midX - 4, 57, 34, midX + 4, 69, 39);
    clampBox(g, midX - 4, 57, 33, midX + 4, 69, 33, P.bedrockDeep, 'ashlar');
    clampBox(g, midX - 5, 55, 36, midX + 5, 56, 40, P.cliffCapLight, 'ashlar');
    clampBox(g, midX - 5, 70, 36, midX + 5, 71, 40, P.cliffCapLight, 'ashlar');
    if (i % 2 === 1) {
      clampBox(g, midX - 2, 60, 34, midX + 2, 66, 35, P.bronze, 'forged_metal');
    }
  }

  // =========================================================================
  // 3. CANTILEVER GIRDERS, DIAGONAL PINE KNEE-BRACE STRUTS & SWAY BRACING
  // =========================================================================
  for (const bx of BENT_XS) {
    // Heavy main horizontal cantilever pine girder anchored deep in rock socket (z = 30..96, y = 40..44)
    clampBox(g, bx - 3, 40, 30, bx + 3, 44, 94, P.pineDark, 'timber');
    // Chamfered projecting cantilever beam nose & carved iron-capped end (z = 95..97)
    clampBox(g, bx - 2, 41, 95, bx + 2, 44, 96, P.timberTrim, 'timber');
    clampBox(g, bx - 2, 42, 97, bx + 2, 43, 97, P.carvedOchre, 'timber');
    clampBox(g, bx - 3, 40, 91, bx + 3, 44, 92, P.iron, 'forged_metal');

    // Secondary lower horizontal timber bolster beam (z = 33..68, y = 36..39)
    clampBox(g, bx - 2, 36, 33, bx + 2, 39, 68, P.pineBody, 'timber');
    clampBox(g, bx - 3, 36, 65, bx + 3, 39, 66, P.iron, 'forged_metal');

    // Primary outer diagonal pine knee-brace strut: cliff socket (y = 19, z = 34) -> outer beam (y = 40, z = 88)
    addDiagonalStrut(g, bx, 2, 19, 34, 40, 88, 2, 2, P.pineBody, P.iron);

    // Secondary inner diagonal pine knee-brace strut: cliff face (y = 26, z = 35) -> mid bolster (y = 38, z = 64)
    addDiagonalStrut(g, bx, 1, 26, 35, 38, 64, 1, 1, P.pineDarkFlat, P.iron);

    // Heavy timber thrust wedge block seated inside lower rock-cut socket
    clampBox(g, bx - 3, 18, 32, bx + 3, 23, 39, P.pineDeep, 'timber');
    clampBox(g, bx - 4, 18, 38, bx + 4, 23, 39, P.iron, 'forged_metal');
  }

  // Longitudinal timber deck stringers & under-deck sway bracing connecting all 8 bents along X
  for (const sz of [46, 64, 82, 90]) {
    clampBox(g, 4, 43, sz - 2, 219, 45, sz + 2, sz === 90 ? P.pineDark : P.pineBody, 'timber');
  }
  // Longitudinal sway-beam tying the diagonal knee-brace midpoints together (y = 29..32, z = 60..64)
  clampBox(g, 16, 29, 60, 208, 32, 64, P.pineDark, 'timber');
  // Diagonal X-sway cross-braces between bents under the outer edge (z = 84..86, y = 35..43)
  for (let i = 0; i < BENT_XS.length - 1; i += 1) {
    const x0 = BENT_XS[i] + 3;
    const x1 = BENT_XS[i + 1] - 3;
    const mid = Math.round((x0 + x1) * 0.5);
    clampBox(g, x0, 39, 88, x1, 41, 90, P.timberTrim, 'timber');
    // Decorative under-eave timber knee-brackets along outer fascia beam
    clampBox(g, x0, 35, 88, x0 + 4, 38, 90, P.pineDarkFlat, 'timber');
    clampBox(g, x1 - 4, 35, 88, x1, 38, 90, P.pineDarkFlat, 'timber');
    clampBox(g, mid - 2, 38, 89, mid + 2, 41, 91, P.bronze, 'forged_metal');
  }

  // =========================================================================
  // 4. HEAVY TIMBER PLANK ROADWAY & WEST/EAST TRAILHEAD PORTALS
  // =========================================================================
  // Transverse timber roadway planks (x = 2..221, z = 39..91, y = 46..47)
  for (let x = 2; x <= 221; x += 1) {
    const isJoint = x % 4 === 0;
    clampBox(g, x, 46, 39, x, 47, 91, isJoint ? P.deckGroove : P.deckPlank, 'timber');
    // Outer fascia drip molding along plank edge (z = 92..93)
    clampBox(g, x, 45, 92, x, 47, 93, x % 8 < 4 ? P.timberTrim : P.pineDarkFlat, 'timber');
  }
  // Longitudinal wheel-guard timber curbs flanking the walkable deck (z = 40..42 and z = 85..87)
  clampBox(g, 4, 48, 40, 219, 49, 42, P.pineDark, 'timber');
  clampBox(g, 4, 48, 85, 219, 49, 87, P.pineDark, 'timber');

  // Twin cliff-cut trailhead stone-and-timber portal abutments at West (x = 2..15) and East (x = 208..221)
  // Provides strong grounded architectural framing and rich left/right face relief!
  for (const isWest of [true, false]) {
    const px0 = isWest ? 2 : 209;
    const px1 = isWest ? 14 : 221;
    const outerX = isWest ? 2 : 221;
    const signX = isWest ? -1 : 1;

    // Grounded outer stone-and-timber trestle end-pier supporting the west/east threshold (y = 0..46, z = 44..92)
    clampBox(g, px0 + 2, 0, 44, px1 - 2, 12, 92, P.bedrockDark, 'ashlar');
    clampBox(g, px0 + 3, 13, 46, px1 - 3, 28, 90, P.cliffStrataDark, 'ashlar');
    clampBox(g, px0 + 4, 29, 48, px1 - 4, 45, 88, P.cliffStrataMid, 'ashlar');
    // Stepped stone buttress caps on the left/right outer face
    clampBox(g, px0 + 1, 12, 43, px1 - 1, 13, 93, P.cliffCapLight, 'ashlar');
    clampBox(g, px0 + 2, 28, 45, px1 - 2, 29, 91, P.cliffCapLight, 'ashlar');
    // Recessed arched under-pier drainage passage through the end-pier (z = 56..78, y = 6..26)
    g.clearBox(px0, 6, 56, px1, 25, 78);
    clampBox(g, px0 + 2, 26, 55, px1 - 2, 27, 79, P.masonryTrim, 'ashlar');
    // Carved vertical stone pilasters flanking the drainage arch on left/right faces
    for (const pz of [50, 84]) {
      clampBox(g, outerX, 4, pz - 3, outerX - signX * 3, 45, pz + 3, P.cliffStrataLight, 'ashlar');
      for (let qy = 8; qy <= 40; qy += 8) {
        clampBox(g, outerX, qy, pz - 4, outerX - signX * 2, qy + 2, pz + 4, P.cliffCapLight, 'ashlar');
      }
    }

    // Timber portal frame rising above deck at trailhead entrance (y = 48..88)
    const gateX = isWest ? 10 : 213;
    // Outer & inner portal columns
    clampBox(g, gateX - 2, 48, 86, gateX + 2, 86, 91, P.pineDark, 'timber');
    clampBox(g, gateX - 2, 48, 39, gateX + 2, 88, 44, P.pineDark, 'timber');
    // Carved stone column plinth bases
    clampBox(g, gateX - 3, 48, 85, gateX + 3, 52, 92, P.cliffCapLight, 'ashlar');
    clampBox(g, gateX - 3, 48, 38, gateX + 3, 52, 45, P.cliffCapLight, 'ashlar');
    // Overhead carved timber portal lintel & lattice transom spanning z = 39..91
    clampBox(g, gateX - 2, 80, 39, gateX + 2, 85, 92, P.timberTrim, 'timber');
    clampBox(g, gateX - 3, 85, 38, gateX + 3, 87, 94, P.pineLight, 'timber');
    // Carved wooden portal crest plaque in the center of the transom (z = 60..72)
    clampBox(g, gateX - 3, 76, 58, gateX + 3, 84, 74, P.pineDeep, 'timber');
    clampBox(g, gateX - 3, 78, 60, gateX + 3, 82, 72, P.bronze, 'forged_metal');
    // Pierced transom spindles flanking the plaque
    for (let tz = 46; tz <= 84; tz += 5) {
      if (tz >= 57 && tz <= 75) continue;
      clampBox(g, gateX - 1, 76, tz, gateX + 1, 80, tz + 1, P.carvedOchre, 'timber');
    }
    clampBox(g, gateX - 1, 75, 44, gateX + 1, 76, 86, P.pineDarkFlat, 'timber');

    // Wayfarer cloth trail pennant hanging from portal eave
    clothSpecs.push({
      pos: [isWest ? gateX - 2.5 : gateX + 2.5, 72, 93],
      size: [0.42, 0.96],
      rotation: [0, isWest ? -Math.PI * 0.5 : Math.PI * 0.5, 0],
      tint: P.pennantRed,
      pin: 'top',
      amplitude: 0.05,
    });
  }

  // =========================================================================
  // 5. STURDY TIMBER SAFETY BALUSTRADE, GALLERY COLUMNS & CARVED CORBELS
  // =========================================================================
  // Outer timber safety balustrade along the chasm edge (x = 14..209, z = 88..92, y = 48..65)
  for (let x = 14; x <= 209; x += 1) {
    // Bottom timber sill rail (y = 48..51)
    clampBox(g, x, 48, 88, x, 51, 91, P.pineDarkFlat, 'timber');
    // Mid horizontal rail (y = 56..57)
    clampBox(g, x, 56, 89, x, 57, 90, P.timberTrim, 'timber');
    // Broad chamfered top handrail (y = 63..65)
    clampBox(g, x, 63, 87, x, 65, 92, P.pineLight, 'timber');
    // Pierced vertical balusters (2 voxels solid, 3 voxels open void)
    const mod = (x - 14) % 5;
    if (mod === 0 || mod === 1) {
      clampBox(g, x, 52, 89, x, 62, 90, P.pineBodyFlat, 'timber');
      if (mod === 0) {
        clampBox(g, x, 58, 88, x, 60, 91, P.carvedOchre, 'timber');
      }
    }
  }

  // Tall outer gallery timber columns & carved wooden corbels at all 8 bents
  for (const bx of BENT_XS) {
    // Stone plinth shoe on outer column
    clampBox(g, bx - 3, 48, 86, bx + 3, 52, 92, P.cliffCapLight, 'ashlar');
    // Chamfered cedar column shaft (y = 53..83, z = 87..91)
    clampBox(g, bx - 2, 53, 87, bx + 2, 83, 91, P.pineDark, 'timber');
    // Iron column banding collar
    clampBox(g, bx - 3, 64, 86, bx + 3, 65, 92, P.iron, 'forged_metal');

    // Carved wooden corbel / dougong bracket assembly supporting outer eaves purlin
    addCarvedCorbel(g, bx, 76, 89, 1, P);

    // Inner cliff-side half-column & corbel supporting upper roof tie-beam
    clampBox(g, bx - 2, 48, 39, bx + 2, 92, 43, P.pineDark, 'timber');
    addCarvedCorbel(g, bx, 84, 41, -1, P);

    // Overhead transverse timber tie-beam & queen-post roof truss spanning z = 39..92
    clampBox(g, bx - 2, 84, 39, bx + 2, 87, 92, P.pineBody, 'timber');
    // Diagonal timber roof strut from tie-beam up to rafters
    addDiagonalStrut(g, bx, 1, 87, 68, 102, 42, 1, 1, P.timberTrim, P.iron);
    clampBox(g, bx - 2, 87, 56, bx + 2, 96, 60, P.pineDarkFlat, 'timber');
  }

  // Longitudinal outer eaves fascia beam & carved wooden frieze band (y = 80..85, z = 88..93)
  clampBox(g, 8, 82, 88, 215, 85, 92, P.pineDark, 'timber');
  clampBox(g, 8, 80, 90, 215, 81, 93, P.timberTrim, 'timber');
  for (let x = 24; x <= 200; x += 14) {
    clampBox(g, x - 3, 78, 90, x + 3, 81, 94, P.carvedOchre, 'timber');
  }

  // Forged iron trail lantern brackets mounted along the outer gallery columns
  for (const lx of [32, 74, 112, 150, 192]) {
    const colX = lx === 74 ? 74 : lx === 112 ? 102 : lx === 150 ? 158 : lx === 32 ? 46 : 186;
    addTrailLanternBracket(g, colX, 72, 91, P, glassSpecs);
  }

  // =========================================================================
  // 6. OVERHANGING ROCKFALL-SHELTER SHINGLED GALLERY ROOF (y = 85..115)
  // =========================================================================
  // Heavy stone rockfall-deflector flashing hood anchoring roof crest to cliff (z = 24..34, y = 109..115)
  clampBox(g, 4, 109, 24, 219, 113, 33, P.cliffStrataDark, 'ashlar');
  clampBox(g, 6, 114, 26, 217, 115, 31, P.cliffCapLight, 'ashlar');
  for (let x = 12; x <= 212; x += 16) {
    clampBox(g, x - 2, 110, 22, x + 2, 115, 34, P.masonryTrim, 'ashlar');
  }

  // Mono-pitch layered shingled roof deck (x = 4..219, z = 26..101)
  for (let z = 26; z <= 101; z += 1) {
    const topY = roofTopYAt(z);
    const prevY = roofTopYAt(Math.max(26, z - 1));
    const lowY = Math.min(topY - 2, prevY - 1);
    const courseIdx = Math.floor((z - 26) / 6);
    const isLapStep = (z - 26) % 6 === 0;
    const roofCol = courseIdx % 2 === 0 ? P.shingleDark : P.shingleMid;

    // Timber roof sheathing underside
    clampBox(g, 6, lowY - 1, z, 217, lowY, z, P.pineDark, 'timber');
    // Shingle layer with crisp overlapping course ridges
    clampBox(g, 4, lowY + 1, z, 219, topY + (isLapStep ? 1 : 0), z, isLapStep ? P.shingleRidge : roofCol, 'tile');
  }

  // Longitudinal timber roof battens / standing seam ribs along the roof slope (every 14 voxels along X)
  for (let x = 10; x <= 214; x += 14) {
    for (let z = 28; z <= 100; z += 1) {
      const topY = roofTopYAt(z);
      clampBox(g, x - 1, topY + 1, z, x, topY + 2, z, P.pineDeep, 'timber');
    }
  }

  // Exposed projecting rafter tails under the outer rockfall-shelter eave (z = 93..101)
  for (let x = 8; x <= 216; x += 7) {
    const eaveY = roofTopYAt(98);
    clampBox(g, x - 1, eaveY - 4, 92, x + 1, eaveY - 2, 101, P.timberTrim, 'timber');
    clampBox(g, x, eaveY - 3, 100, x, eaveY - 2, 101, P.carvedOchre, 'timber');
  }

  // Carved gable bargeboards & timber eave fascia framing West (x = 4..7) and East (x = 216..219) ends
  for (const isWest of [true, false]) {
    const bx0 = isWest ? 3 : 217;
    const bx1 = isWest ? 6 : 220;
    for (let z = 26; z <= 101; z += 1) {
      const topY = roofTopYAt(z);
      clampBox(g, bx0, topY - 4, z, bx1, topY + 2, z, P.timberTrim, 'timber');
      if (z % 8 === 0) {
        clampBox(g, bx0, topY - 5, z - 1, bx1, topY - 3, z + 1, P.carvedOchre, 'timber');
      }
    }
    // Carved bronze-capped eave finial at outer corner of bargeboard
    const cornerY = roofTopYAt(101);
    clampBox(g, bx0, cornerY + 1, 99, bx1, cornerY + 4, 101, P.bronze, 'forged_metal');
    clampBox(g, bx0, cornerY + 5, 100, bx1, cornerY + 6, 101, P.bronzeBright, 'forged_metal');
  }

  // Re-assert clear walkable gallery corridor (x = 12..211, y = 48..75, z = 44..84)
  g.clearBox(12, DECK_Y + 1, 44, 211, 75, 84);

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cliff_trestle_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_cliff_trestle_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cliff_cantilever_trestle_station',
      kind: 'station',
      domain: 'cliff_trestle',
      socket: 'sock_cliff_trestle_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_cantilever_gallery_deck","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.4,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"cliff_cantilever_gallery_deck"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_cantilever_gallery_deck","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.4,"floorY":0,"ceiling":3.5},{"roomId":"cliff_cantilever_gallery_deck_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.4}],"connectors":[{"id":"door_alt_cliff_cantilever_gallery_deck_alcove","kind":"doorway","from":"cliff_cantilever_gallery_deck","to":"cliff_cantilever_gallery_deck_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"cliff_cantilever_gallery_deck_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"cliff_cantilever_gallery_deck"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
