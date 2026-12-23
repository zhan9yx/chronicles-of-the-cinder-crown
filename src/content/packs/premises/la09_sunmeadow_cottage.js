/**
 * @file src/content/packs/premises/la09_sunmeadow_cottage.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises:
 * `c1_prem_sunmeadow_walled_courtyard_cottage` (晴野青砖合院静居小筑 / Sunmeadow Walled Brick Courtyard Cottage).
 *
 * Blue-grey brick walled courtyard cottage architecture:
 * - Grounded at y = 0 with a moss-washed stone plinth, cobbled garden path, and front low
 *   blue-grey brick courtyard wall punctuated by dressed-stone piers, iron lanterns, and
 *   lush courtyard flowerbeds.
 * - Vine-draped dark-oak timber porch with stone steps, chamfered posts, knee braces,
 *   sloped porch roof, and cascading climbing ivy with blossoms.
 * - Main two-story blue-grey brick cottage with limestone corner quoins, stepped brick
 *   pilasters, molded brick-and-stone stringcourses, shuttered timber-mullioned windows
 *   with overflowing flower boxes on all four facades, and a steep pitched roof with
 *   front and rear gable dormers.
 * - West masonry fireplace firebox connecting directly to a TRUE hollow unobstructed
 *   vertical chimney flue straight through the roof exterior (`interiorMeta.flueChannels`),
 *   with ZERO static fire, ember, or smoke voxels baked inside.
 * - Walkable two-story interior with hearth parlor, east timber staircase, sunlit upper
 *   bedroom loft, reading alcove, and pet resting cushion.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_sunmeadow_walled_courtyard_cottage';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 152; // occupied 0..150 -> 151 voxels = 9.4375m (~9.44m)
const DIM_Y = 144; // occupied 0..140 -> 141 voxels = 8.8125m (~8.8m)
const DIM_Z = 166; // occupied 0..163 -> 164 voxels = 10.25m

export const facadePlan = Object.freeze({
  a: 14,
  b: 137,
  c: 12,
  d: 104,
  grade: 6,
  plate: 96,
});

const FLOOR1_Y = facadePlan.grade; // 6 -> 0.375m
const FLOOR2_Y = 52; // 3.25m (slab y = 50..52, clear 1F height y = 7..49 = 2.6875m)
const PLATE_Y = facadePlan.plate; // 96 -> 6.0m (clear 2F height y = 53..95 = 2.6875m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_parlor',
      name: '一楼壁炉起居客厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 131, y0: 7, y1: 49, z0: 18, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_sunlit_loft',
      name: '二楼老虎窗静居卧房',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 131, y0: 53, y1: 95, z0: 18, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_flower_courtyard',
      name: '前院青砖花木合院',
      floor: 1,
      floorYMeters: r3(2 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 6, x1: 144, y0: 3, y1: 44, z0: 105, z1: 157 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 112, x1: 130, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 24, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'courtyard_front_gate',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(26 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 87, y0: 3, y1: 28, z0: 156, z1: 164 }),
    }),
    Object.freeze({
      id: 'main_porch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(35 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 65, x1: 86, y0: 7, y1: 41, z0: 98, z1: 110 }),
    }),
    Object.freeze({
      id: 'rear_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(33 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 115, y0: 7, y1: 39, z0: 8, z1: 18 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_cottage_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 14, x1: 25, y0: 7, y1: 25, z0: 52, z1: 64 }),
      boundsVoxels: Object.freeze({ x0: 13, x1: 17, y0: 14, y1: 140, z0: 56, z1: 60 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晴野青砖合院静居小筑',
  nameZh: '晴野青砖合院静居小筑',
  nameEn: 'Sunmeadow Walled Brick Courtyard Cottage',
  lore: '位于晴野内街的青砖围院静居小筑，前设矮墙石柱花木合院与爬藤门廊，主屋配百叶花箱内凹木棂窗与采光老虎窗，契约明定仅供居家休整与爱宠栖居，不得开设喧闹商铺。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 9.44,
  footprintD: 10.25,
  wallHeightM: 8.8,
  roofStyle: 'gable_pitched_with_dormer',
  massingTopology: 'courtyard_cloister',
  signatureFeature: 'walled_flower_courtyard_vine_porch_dormer',
  voxelSizeMeters: VOXEL_SIZE,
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich architectural tonal variation while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addGardenLantern(g, cx, baseY, cz, bronze, iron, glow) {
  clampBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + 1, cz + 1, iron, 'forged_metal');
  clampBox(g, cx - 1, baseY + 2, cz - 1, cx + 1, baseY + 5, cz + 1, glow, 'emissive_glass');
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      clampBox(g, cx + dx, baseY + 2, cz + dz, cx + dx, baseY + 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, baseY + 6, cz - 2, cx + 2, baseY + 6, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, baseY + 7, cz, cx, baseY + 8, cz, iron, 'forged_metal');
}

function addHangingLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 1, topY - 3, cz - 1, cx + 1, topY - 3, cz + 1, bronze, 'forged_metal');
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, glow, 'emissive_glass');
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 8, cz + 1, iron, 'forged_metal');
}

// Recessed timber-mullioned cottage window with sage-green louvered shutters and timber flower box
function addShutteredFlowerWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm interior window glow at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Timber mullions and transoms at d = -3..-2
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }

  // Dressed stone window jambs & projecting sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.quoinStone);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.quoinStone);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.quoinStone);

  // Timber flower box mounted under sill on stone corbel brackets
  stamp(u0 - 2, vBase - 6, 1, u0, vBase - 3, 4, P.quoinStone);
  stamp(u1, vBase - 6, 1, u1 + 2, vBase - 3, 4, P.quoinStone);
  stamp(u0 - 2, vBase - 4, 2, u1 + 2, vBase - 1, 5, P.timberLightFlat);
  stamp(u0 - 2, vBase - 2, 5, u1 + 2, vBase - 2, 5, P.timberDarkFlat);
  // Overflowing greenery and flowers in the window box
  stamp(u0 - 1, vBase, 2, u1 + 1, vBase + 2, 5, P.foliageDark);
  stamp(u0, vBase + 1, 3, u1, vBase + 3, 6, P.foliageGreen);
  for (let fu = u0 + 1; fu <= u1 - 1; fu += 4) {
    stamp(fu, vBase + 2, 5, fu + 1, vBase + 3, 6, bloomColor);
  }

  // Arched brick-and-stone lintel or stepped keystone header
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.brickTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.quoinStone);
    stamp(uCenter - 1, v1 + 1, 2, uCenter + 1, v1 + 3, 4, P.brickTrim);
  }

  // Flanking sage-green louvered shutters with forged iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });
}

// Recessed brick blind arch panel with timber trellis and climbing vine accents
function addBrickTrellisBay(stamp, uCenter, vBase, halfW, height, P, withVine = true) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.quoinStone);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.quoinStone);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.quoinStone);
  // Recessed timber lattice trellis
  for (let u = u0 + 1; u <= u1 - 1; u += 4) {
    stamp(u, vBase + 1, 1, u, v1 - 1, 2, P.timberDarkFlat);
  }
  for (let v = vBase + 3; v <= v1 - 2; v += 4) {
    stamp(u0, v, 1, u1, v, 2, P.timberLightFlat);
  }
  if (withVine) {
    for (let v = vBase + 2; v <= v1 - 3; v += 4) {
      const shift = Math.round(Math.sin(v * 0.45) * (halfW - 2));
      stamp(uCenter + shift - 1, v, 2, uCenter + shift + 1, v + 2, 3, P.foliageGreen);
      if (v % 8 === 2) {
        stamp(uCenter + shift, v + 1, 3, uCenter + shift + 1, v + 2, 4, P.bloomRose);
      }
    }
  }
  if (halfW >= 5) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 2,
      depth: 3,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.brickTrim,
    });
  }
}

// Molded blue-grey brick & limestone belt course with dentils for crisp horizontal relief
function addBrickBeltCourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.brickTrim);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.quoinStone);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.mortarJoint);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.quoinStone);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinStone);
  }
}

// Vertical brick-and-stone pilaster band with alternating depth rustication
function addRusticatedBrickBand(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 4) {
    stamp(u0, y, 1, u1, Math.min(y1, y + 1), 2, P.brickDarkFlat);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthStone: coarsePaint('ashlar', 0x5f656d, 4),
    plinthDark: coarsePaint('ashlar', 0x4c5159, 4),
    mossStone: coarsePaint('ashlar', 0x5c7053, 4),
    cobblePath: coarsePaint('ashlar', 0x8e939a, 4),
    cobbleDark: 0x6b7178,
    soilBed: coarsePaint('ashlar', 0x5a4636, 4),
    brickPrimary: coarsePaint('ashlar', 0x6e7b86, 4),
    brickSecondary: coarsePaint('ashlar', 0x5c6873, 4),
    brickDarkFlat: 0x55606b,
    brickTrim: 0x828f9b,
    quoinStone: 0xc9c2b2,
    mortarJoint: 0x4a525b,
    plasterWarm: coarsePaint('plaster', 0xe2dbcd, 6),
    timberDark: coarsePaint('timber', 0x543b27, 4),
    timberDarkFlat: 0x543b27,
    timberLight: coarsePaint('timber', 0x7d5839, 4),
    timberLightFlat: 0x7d5839,
    timberPlank: coarsePaint('timber', 0xa6835c, 4),
    timberFloorAlt: 0x91704c,
    roofSlate: coarsePaint('tile', 0x625049, 4),
    roofSlateAlt: coarsePaint('tile', 0x776158, 4),
    roofRidge: 0x948178,
    shutterGreen: 0x4f705b,
    shutterDark: 0x385242,
    awningGreen: 0x5a7d5a,
    awningCream: 0xeae3d2,
    windowGlow: 0xffe094,
    lanternGlow: 0xf7c65e,
    iron: 0x343940,
    bronze: 0xb88c44,
    sootStone: 0x393d42,
    foliageGreen: 0x528547,
    foliageDark: 0x365c2e,
    foliageBright: 0x70a356,
    bloomRose: 0xe67e8b,
    bloomGold: 0xf2c95c,
    bloomLavender: 0xa68ad4,
    rugSage: 0x5e7d68,
    rugCream: 0xdfd5be,
    quiltRose: 0xb85e68,
    petCushion: 0xc79c63,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOUNDATION PLINTH & FRONT WALLED FLOWER COURTYARD (y = 0..24)
  // =========================================================================
  // Full grounded base apron for main house & side garden walks (x = 4..147, z = 0..108)
  clampBox(g, 4, 0, 0, 147, 2, 108, P.plinthDark);
  clampBox(g, 8, 2, 4, 143, grade, 106, P.plinthStone);
  // Moss-washed stone foundation border around the rear & sides
  clampBox(g, 6, 2, 2, 145, 4, 8, P.mossStone);
  clampBox(g, 5, 2, 8, 12, 5, 106, P.mossStone);
  clampBox(g, 139, 2, 8, 146, 5, 106, P.mossStone);

  // Courtyard ground slab (x = 0..150, z = 105..163, y = 0..2) -> occupied X=151, Z=164
  clampBox(g, 0, 0, 105, 150, 1, 163, P.plinthDark);
  clampBox(g, 2, 2, 106, 148, 2, 161, P.cobblePath);

  // Decorative central cobbled walkway from courtyard gate (z=163) to porch steps (z=125)
  for (let z = 126; z <= 162; z += 4) {
    for (let x = 66; x <= 84; x += 6) {
      clampBox(g, x, 2, z, x + 4, 2, z + 2, P.quoinStone);
    }
  }
  clampBox(g, 63, 2, 125, 64, 3, 162, P.cobbleDark);
  clampBox(g, 87, 2, 125, 88, 3, 162, P.cobbleDark);

  // Low blue-grey brick courtyard walls (west x=0..4, east x=146..150, front z=159..163)
  // West courtyard wall
  clampBox(g, 0, 0, 105, 4, 5, 163, P.plinthStone);
  clampBox(g, 1, 6, 106, 4, 16, 162, P.brickPrimary);
  clampBox(g, 0, 17, 105, 5, 18, 163, P.quoinStone);
  // East courtyard wall
  clampBox(g, 146, 0, 105, 150, 5, 163, P.plinthStone);
  clampBox(g, 146, 6, 106, 149, 16, 162, P.brickPrimary);
  clampBox(g, 145, 17, 105, 150, 18, 163, P.quoinStone);
  // Front courtyard low walls (left x=0..63, right x=88..150; central gate clear x=64..87)
  clampBox(g, 0, 0, 159, 63, 5, 163, P.plinthStone);
  clampBox(g, 1, 6, 160, 62, 16, 162, P.brickPrimary);
  clampBox(g, 0, 17, 159, 63, 18, 163, P.quoinStone);
  clampBox(g, 88, 0, 159, 150, 5, 163, P.plinthStone);
  clampBox(g, 89, 6, 160, 149, 16, 162, P.brickPrimary);
  clampBox(g, 88, 17, 159, 150, 18, 163, P.quoinStone);

  // Carved relief recesses along the exterior of the front courtyard wall
  for (const rx of [16, 32, 48, 104, 120, 136]) {
    g.clearBox(rx - 4, 8, 162, rx + 4, 14, 163);
    clampBox(g, rx - 5, 14, 162, rx + 5, 15, 163, P.quoinStone);
  }

  // Dressed-stone courtyard piers with pyramidal limestone caps and wrought-iron garden lanterns
  const courtyardPiers = [
    [3, 161, true],
    [32, 161, false],
    [60, 161, true],
    [91, 161, true],
    [119, 161, false],
    [147, 161, true],
    [3, 133, false],
    [147, 133, false],
  ];
  for (const [px, pz, hasLantern] of courtyardPiers) {
    clampBox(g, px - 3, 0, pz - 3, px + 3, 6, pz + 3, P.plinthDark);
    clampBox(g, px - 2, 7, pz - 2, px + 2, 22, pz + 2, P.quoinStone);
    clampBox(g, px - 3, 23, pz - 3, px + 3, 24, pz + 3, P.quoinStone);
    clampBox(g, px - 2, 25, pz - 2, px + 2, 26, pz + 2, P.brickTrim);
    if (hasLantern) {
      addGardenLantern(g, px, 27, pz, P.bronze, P.iron, P.lanternGlow);
    } else {
      clampBox(g, px - 1, 27, pz - 1, px + 1, 28, pz + 1, P.quoinStone);
    }
  }

  // Wrought-iron low gate leaves swung inward beside the gate piers (central passage x=64..87 stays clear!)
  for (const [gx, dir] of [[64, 1], [87, -1]]) {
    clampBox(g, gx, 4, 153, gx, 18, 160, P.iron, 'forged_metal');
    for (let z = 154; z <= 159; z += 2) {
      g.clearBox(gx, 6, z, gx, 16, z);
    }
    clampBox(g, gx, 19, 153, gx, 20, 153, P.bronze, 'forged_metal');
    clampBox(g, gx + dir, 12, 156, gx + dir, 13, 157, P.bronze, 'forged_metal');
  }

  // Raised stone-edged flowerbeds inside the courtyard (left & right of cobbled path)
  for (const [fx0, fx1] of [[7, 56], [95, 143]]) {
    clampBox(g, fx0, 2, 130, fx1, 6, 156, P.quoinStone);
    clampBox(g, fx0 + 2, 3, 132, fx1 - 2, 6, 154, P.soilBed);
    // Layered courtyard shrubs and meadow flowers
    for (let x = fx0 + 4; x <= fx1 - 4; x += 8) {
      for (let z = 134; z <= 152; z += 8) {
        const h = 4 + ((x + z) % 5);
        clampBox(g, x - 2, 7, z - 2, x + 2, 7 + h, z + 2, P.foliageDark);
        clampBox(g, x - 1, 8, z - 1, x + 2, 8 + h, z + 1, P.foliageGreen);
        clampBox(g, x, 9 + h, z, x + 1, 9 + h, z + 1, P.foliageBright);
        const bloom = ((x + z) % 3 === 0) ? P.bloomRose : ((x + z) % 3 === 1 ? P.bloomGold : P.bloomLavender);
        clampBox(g, x - 1, 8 + h, z + 1, x, 9 + h, z + 2, bloom);
      }
    }
  }
  // Cozy stone birdbath on west courtyard edge & timber garden bench on east edge
  clampBox(g, 30, 7, 138, 34, 15, 142, P.quoinStone);
  clampBox(g, 28, 16, 136, 36, 17, 144, P.quoinStone);
  clampBox(g, 114, 7, 134, 132, 11, 139, P.timberDarkFlat);
  clampBox(g, 114, 12, 134, 132, 16, 135, P.timberLightFlat);

  // =========================================================================
  // 2. MAIN TWO-STORY BLUE-GREY BRICK SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  // Exterior walls (thickness = 6 voxels: outer planes a=14, b=137, c=12, d=104)
  clampBox(g, a, grade, c, b, plate, d, P.brickPrimary);
  // Carve 1F walkable interior (x = 20..131, y = 7..49, z = 18..98)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (x = 20..131, y = 53..95, z = 18..98)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // Interior warm oak plank floor on 1F (y = 6) & woven sage-cream living room rug
  for (let z = c + 6; z <= d - 6; z += 4) {
    const col = ((z / 4) % 2 === 0) ? P.timberPlank : P.timberFloorAlt;
    clampBox(g, a + 6, grade, z, b - 6, grade, Math.min(d - 6, z + 3), col);
  }
  clampBox(g, 42, grade, 42, 92, grade, 78, P.rugSage);
  clampBox(g, 46, grade, 46, 88, grade, 74, P.rugCream);
  clampBox(g, 52, grade, 50, 82, grade, 70, P.rugSage);

  // 2F timber floor slab (y = 50..52) and exposed dark oak ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 16; bx <= b - 16; bx += 20) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (relief >= 0.45, blankM <= 2.5)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Rusticated plinth cap & lower brick dado courses (y = 6..15)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    addBrickBeltCourse(stamp, u0, u1, grade + 3, P, false);
    // Horizontal molded sill & transom relief bands
    stamp(u0, 26, 1, u1, 27, 2, P.quoinStone);
    stamp(u0, 68, 1, u1, 69, 2, P.quoinStone);
    // Primary 1F-to-2F molded brick-and-stone stringcourse with dentils (y = 48..52)
    addBrickBeltCourse(stamp, u0, u1, 48, P, true);
    // Upper corbelled stone eave cornice (y = 91..95)
    addBrickBeltCourse(stamp, u0, u1, 91, P, true);
    // Corner quoins at both edges
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
    // Subtle vertical brick relief ribs between openings
    addRusticatedBrickBand(stamp, u0 + 8, u1 - 8, 38, 45, P);
    addRusticatedBrickBand(stamp, u0 + 8, u1 - 8, 82, 88, P);
  }

  // --- FRONT (SOUTH) FACADE: Arched cottage entry, stepped piers, shuttered flower windows ---
  for (const px of [22, 58, 93, 129]) {
    steppedPier(fFront, { center: px, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fFront, { center: px, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  // Main Front Portal (clear x = 65..86, y = 7..41, z = 98..110)
  g.clearBox(65, grade + 1, d - 6, 86, 41, d + 6);
  archRing(fFront, {
    center: 76,
    spring: 30,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.brickTrim,
  });
  fFront(62, grade + 1, -2, 64, 40, 3, P.quoinStone);
  fFront(87, grade + 1, -2, 89, 40, 3, P.quoinStone);
  // Front 1F & 2F shuttered windows with flower boxes
  addShutteredFlowerWindow(g, fFront, 'front', d, 40, 18, 7, 22, P, glassSpecs, P.bloomRose);
  addShutteredFlowerWindow(g, fFront, 'front', d, 111, 18, 7, 22, P, glassSpecs, P.bloomGold);
  addShutteredFlowerWindow(g, fFront, 'front', d, 40, 62, 7, 21, P, glassSpecs, P.bloomLavender);
  addShutteredFlowerWindow(g, fFront, 'front', d, 111, 62, 7, 21, P, glassSpecs, P.bloomRose);
  // Central 2F double cottage casement window above porch roof
  addShutteredFlowerWindow(g, fFront, 'front', d, 76, 62, 8, 21, P, glassSpecs, P.bloomGold);

  // --- REAR (NORTH) FACADE: Rear garden door, shuttered flower windows, climbing trellis ---
  for (const px of [22, 56, 88, 129]) {
    steppedPier(fRear, { center: px, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fRear, { center: px, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  // Rear garden door (clear x = 96..115, y = 7..39)
  g.clearBox(96, grade + 1, c - 4, 115, 39, c + 6);
  archRing(fRear, {
    center: 106,
    spring: 29,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.brickTrim,
  });
  // Rear timber weather hood over garden door
  fRear(93, 41, 1, 118, 43, 6, P.timberDarkFlat);
  fRear(94, 44, 1, 117, 45, 4, P.roofSlate);
  // Rear 1F & 2F shuttered windows & trellis bay
  addShutteredFlowerWindow(g, fRear, 'rear', c, 39, 18, 7, 22, P, glassSpecs, P.bloomGold);
  addBrickTrellisBay(fRear, 72, 16, 6, 26, P, true);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 39, 62, 7, 21, P, glassSpecs, P.bloomRose);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 72, 62, 6, 21, P, glassSpecs, P.bloomLavender);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 108, 62, 7, 21, P, glassSpecs, P.bloomGold);

  // --- LEFT (WEST) FACADE: Exterior stepped brick chimney breast + flanking shuttered windows ---
  for (const pz of [20, 44, 72, 96]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fLeft, { center: pz, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  for (const wz of [32, 84]) {
    addShutteredFlowerWindow(g, fLeft, 'left', a, wz, 18, 6, 22, P, glassSpecs, P.bloomRose);
    addShutteredFlowerWindow(g, fLeft, 'left', a, wz, 62, 6, 21, P, glassSpecs, P.bloomLavender);
  }

  // --- RIGHT (EAST) FACADE: 3-bay cottage facade with flower windows & vine trellis alcove ---
  for (const pz of [20, 45, 71, 96]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fRight, { center: pz, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  for (const wz of [32, 84]) {
    addShutteredFlowerWindow(g, fRight, 'right', b, wz, 18, 6, 22, P, glassSpecs, P.bloomGold);
    addShutteredFlowerWindow(g, fRight, 'right', b, wz, 62, 6, 21, P, glassSpecs, P.bloomRose);
  }
  addBrickTrellisBay(fRight, 58, 16, 6, 26, P, true);
  addShutteredFlowerWindow(g, fRight, 'right', b, 58, 62, 6, 21, P, glassSpecs, P.bloomLavender);

  // =========================================================================
  // 4. VINE-DRAPED TIMBER PORCH (FRONT SOUTH, z = 105..124, x = 48..103)
  // =========================================================================
  const px0 = 48;
  const px1 = 103;
  const pz0 = d + 1; // 105
  const pz1 = 124; // 20 voxels = 1.25m deep timber porch

  // Grounded stone porch plinth & front stone entry steps (z = 125..131)
  clampBox(g, px0, 0, pz0, px1, grade, pz1, P.plinthStone);
  clampBox(g, px0 + 1, grade, pz0, px1 - 1, grade, pz1 - 1, P.timberPlank);
  clampBox(g, 62, 0, 125, 89, 5, 127, P.quoinStone);
  clampBox(g, 62, 0, 128, 89, 3, 130, P.quoinStone);
  // Flanking porch step cheek blocks
  clampBox(g, 59, 0, 124, 61, 8, 130, P.quoinStone);
  clampBox(g, 90, 0, 124, 92, 8, 130, P.quoinStone);

  // Four chamfered dark-oak porch posts with stone bases & diagonal knee braces
  for (const postX of [px0 + 2, 62, 89, px1 - 2]) {
    clampBox(g, postX - 2, grade + 1, pz1 - 3, postX + 2, grade + 5, pz1 + 1, P.quoinStone);
    clampBox(g, postX - 1, grade + 6, pz1 - 2, postX + 1, 44, pz1, P.timberDarkFlat);
    // Top capital & knee braces
    clampBox(g, postX - 2, 42, pz1 - 3, postX + 2, 44, pz1 + 1, P.timberLightFlat);
    for (let s = 0; s < 6; s += 1) {
      clampBox(g, postX - 1, 36 + s, pz1 - 2 - s, postX + 1, 37 + s, pz1 - 1 - s, P.timberDarkFlat);
    }
  }
  // Porch side railings (west & east wings, leaving center entry x = 64..87 clear)
  for (const [rx0, rx1] of [[px0 + 4, 60], [91, px1 - 4]]) {
    clampBox(g, rx0, grade + 1, pz1 - 1, rx1, grade + 2, pz1 - 1, P.timberDarkFlat);
    clampBox(g, rx0, grade + 12, pz1 - 1, rx1, grade + 13, pz1 - 1, P.timberLightFlat);
    for (let x = rx0 + 1; x <= rx1 - 1; x += 3) {
      clampBox(g, x, grade + 3, pz1 - 1, x, grade + 11, pz1 - 1, P.timberLightFlat);
    }
  }
  for (const sx of [px0 + 2, px1 - 2]) {
    clampBox(g, sx, grade + 1, pz0 + 1, sx, grade + 2, pz1 - 3, P.timberDarkFlat);
    clampBox(g, sx, grade + 12, pz0 + 1, sx, grade + 13, pz1 - 3, P.timberLightFlat);
    for (let z = pz0 + 3; z <= pz1 - 4; z += 3) {
      clampBox(g, sx, grade + 3, z, sx, grade + 11, z, P.timberLightFlat);
    }
  }

  // Porch eave header beam & sloped slate porch roof (y = 44..53, z = 104..127)
  clampBox(g, px0, 44, pz1 - 2, px1, 46, pz1, P.timberDarkFlat);
  clampBox(g, px0, 44, pz0, px0 + 2, 46, pz1, P.timberDarkFlat);
  clampBox(g, px1 - 2, 44, pz0, px1, 46, pz1, P.timberDarkFlat);
  for (let z = d; z <= pz1 + 3; z += 1) {
    const t = (z - d) / (pz1 + 3 - d);
    const ry = Math.round(53 - t * 8);
    const rib = Math.floor(z / 3) % 2 === 0 ? 1 : 0;
    clampBox(g, px0 - 3, ry - 1, z, px1 + 3, ry + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
  }
  // Porch timber fascia & hanging brass porch lanterns
  clampBox(g, px0 - 3, 44, pz1 + 3, px1 + 3, 45, pz1 + 3, P.timberLightFlat);
  addHangingLantern(g, 64, 44, 118, P.bronze, P.iron, P.lanternGlow);
  addHangingLantern(g, 87, 44, 118, P.bronze, P.iron, P.lanternGlow);

  // Lush climbing ivy & wisteria vines draping up the porch posts and across the front eave
  strand(g, [[px0 + 1, 10, pz1 + 1], [px0 + 3, 22, pz1 + 1], [px0 + 1, 34, pz1 + 1], [px0 + 3, 44, pz1 + 1], [66, 44, pz1 + 2]], P.foliageDark, 1);
  strand(g, [[px1 - 1, 10, pz1 + 1], [px1 - 3, 22, pz1 + 1], [px1 - 1, 34, pz1 + 1], [px1 - 3, 44, pz1 + 1], [85, 44, pz1 + 2]], P.foliageDark, 1);
  for (let vx = px0; vx <= px1; vx += 4) {
    const drop = 2 + Math.abs(Math.round(Math.sin(vx * 0.28) * 5));
    clampBox(g, vx, 44 - drop, pz1 + 1, vx + 2, 45, pz1 + 2, P.foliageGreen);
    if (vx % 8 === 0) {
      clampBox(g, vx + 1, 43 - drop, pz1 + 2, vx + 2, 45 - drop, pz1 + 3, P.bloomLavender);
    } else if (vx % 8 === 4) {
      clampBox(g, vx, 44 - drop, pz1 + 2, vx + 1, 45 - drop, pz1 + 3, P.bloomRose);
    }
  }

  // =========================================================================
  // 5. WEST FIREPLACE & TRUE HOLLOW CHIMNEY FLUE (ZERO FIRE OR SMOKE VOXELS!)
  // =========================================================================
  // Grounded masonry chimney breast on West facade (x = 8..24, z = 48..68, y = 0..50)
  clampBox(g, 8, 0, 48, 24, 50, 68, P.brickSecondary);
  // Decorative stone quoins and stepped weatherings on exterior chimney face
  clampBox(g, 7, 0, 47, 13, 6, 69, P.plinthDark);
  clampBox(g, 7, 26, 48, 13, 27, 68, P.quoinStone);
  clampBox(g, 7, 48, 48, 14, 51, 68, P.quoinStone);
  // 2F stepped-in chimney breast (x = 9..21, z = 50..66, y = 51..102)
  clampBox(g, 9, 51, 50, 21, 102, 66, P.brickPrimary);
  clampBox(g, 8, 74, 50, 14, 75, 66, P.quoinStone);
  clampBox(g, 8, 96, 50, 14, 98, 66, P.quoinStone);
  // Tall brick chimney stack piercing roof to y = 140 (x = 10..20, z = 52..64)
  clampBox(g, 10, 103, 52, 20, 138, 64, P.brickPrimary);
  // Corbelled brick-and-stone chimney crown (y = 136..140)
  clampBox(g, 9, 136, 51, 21, 138, 65, P.brickTrim);
  clampBox(g, 8, 139, 50, 22, 140, 66, P.quoinStone);

  // Clean masonry firebox opening facing East into 1F parlor (ZERO fire, ember, or smoke!)
  g.clearBox(14, grade + 1, 52, 25, 25, 64);
  // Dark soot-washed stone hearth pad & backplate (strictly non-emissive stone)
  clampBox(g, 14, grade, 51, 27, grade, 65, P.sootStone);
  clampBox(g, 13, grade + 1, 52, 13, 24, 64, P.sootStone);
  // Carved limestone mantelpiece & shelf over firebox
  clampBox(g, 20, 26, 49, 26, 28, 67, P.quoinStone);
  clampBox(g, 21, 29, 50, 25, 30, 66, P.timberDarkFlat);

  // Carve TRUE hollow unobstructed vertical chimney flue straight through roof exterior
  g.clearBox(13, 14, 56, 17, 143, 60);

  // =========================================================================
  // 6. WALKABLE INTERIOR STAIRCASE & COZY COTTAGE FURNISHINGS
  // =========================================================================
  // East timber staircase (x = 114..130, z = 24..80, y = 6..52)
  g.clearBox(112, FLOOR2_Y - 2, 24, 131, FLOOR2_Y + 1, 78);
  const stairSteps = 23;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 114, FLOOR1_Y + 1, sz - 1, 130, sy, sz, P.timberPlank);
    clampBox(g, 113, sy + 1, sz, 114, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 113, sy + 10, sz - 1, 114, sy + 11, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 111, FLOOR2_Y + 1, 24, 112, FLOOR2_Y + 11, 78, P.timberDarkFlat);
  for (let z = 28; z <= 74; z += 6) {
    g.clearBox(111, FLOOR2_Y + 3, z, 112, FLOOR2_Y + 9, z + 3);
  }

  // 1F cottage dining table & wooden benches (center-east)
  clampBox(g, 58, grade + 1, 48, 78, grade + 8, 62, P.timberLightFlat);
  g.clearBox(61, grade + 1, 51, 75, grade + 6, 59);
  clampBox(g, 60, grade + 1, 41, 76, grade + 5, 44, P.timberDarkFlat);
  clampBox(g, 60, grade + 1, 66, 76, grade + 5, 69, P.timberDarkFlat);
  // 1F kitchen cupboard along north-west wall
  clampBox(g, 34, grade + 1, 19, 54, grade + 18, 25, P.timberDarkFlat);
  clampBox(g, 36, grade + 10, 25, 52, grade + 11, 26, P.timberLightFlat);
  // Cozy pet resting cushion near the west hearth (honoring cottage lore)
  clampBox(g, 30, grade + 1, 68, 40, grade + 3, 76, P.petCushion);
  clampBox(g, 32, grade + 3, 70, 38, grade + 4, 74, P.rugCream);

  // 2F timber bed with rose quilt (west bay) & dormer reading desk (south bay)
  clampBox(g, 26, FLOOR2_Y + 1, 24, 48, FLOOR2_Y + 7, 50, P.timberDarkFlat);
  clampBox(g, 26, FLOOR2_Y + 8, 24, 48, FLOOR2_Y + 14, 26, P.timberDarkFlat);
  clampBox(g, 28, FLOOR2_Y + 7, 27, 46, FLOOR2_Y + 9, 48, P.quiltRose);
  clampBox(g, 29, FLOOR2_Y + 9, 27, 45, FLOOR2_Y + 10, 32, P.awningCream);
  // Reading desk under front dormer alcove
  clampBox(g, 64, FLOOR2_Y + 1, 86, 88, FLOOR2_Y + 8, 95, P.timberLightFlat);
  g.clearBox(67, FLOOR2_Y + 1, 88, 85, FLOOR2_Y + 6, 94);

  // =========================================================================
  // 7. STEEP PITCHED GABLE ROOF WITH FRONT & REAR DORMER WINDOWS
  // =========================================================================
  const overX = 7;
  const overZ = 6;
  const rx0 = a - overX; // 7
  const rx1 = b + overX; // 144
  const rz0 = c - overZ; // 6
  const rz1 = d + overZ; // 110
  const rcz = (c + d) * 0.5; // 58
  const halfSpanZ = (d - c) * 0.5 + overZ; // 52
  const roofRise = 40; // ridge at y = 96 + 40 = 136, crest 137..138

  // Exposed dark-oak rafter tails under north & south eaves
  for (let x = rx0 + 3; x <= rx1 - 3; x += 5) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat);
  }

  // East & West brick gable triangle walls rising from plate=96 to ridge=135
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const gableH = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (gableH > plate) {
      clampBox(g, a, plate, z, a + 5, gableH - 1, z, P.brickPrimary);
      clampBox(g, b - 5, plate, z, b, gableH - 1, z, P.brickPrimary);
    }
  }
  // Decorative timber gable truss & attic rose vent on East & West gable peaks
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, 114, rcz - 18, gx, 115, rcz + 18, P.timberDarkFlat);
    clampBox(g, gx, 116, rcz - 1, gx, 132, rcz + 1, P.timberDarkFlat);
    clampBox(g, gx, 119, rcz - 4, gx, 125, rcz + 4, P.quoinStone);
    clampBox(g, gx, 120, rcz - 3, gx, 124, rcz + 3, P.timberDarkFlat);
  }

  // Main steep pitched slate roof slopes
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    const courseRib = Math.floor(z / 4) % 2 === 0 ? 1 : 0;
    for (let x = rx0; x <= rx1; x += 1) {
      const tileCol = ((Math.floor(x / 6) + Math.floor(z / 4)) % 2 === 0) ? P.roofSlate : P.roofSlateAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + courseRib, z, tileCol);
    }
  }
  // Carved timber bargeboards along West & East roof gable edges
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, rx0, Math.max(plate - 1, h - 3), z, rx0 + 1, h + 1, z, P.timberDarkFlat);
    clampBox(g, rx1 - 1, Math.max(plate - 1, h - 3), z, rx1, h + 1, z, P.timberDarkFlat);
  }
  // Stone-and-bronze ridge tiles along main roof spine (y = 136..139)
  clampBox(g, rx0, 136, rcz - 2, rx1, 138, rcz + 2, P.roofRidge);
  for (const fx of [rx0 + 2, 76, rx1 - 2]) {
    clampBox(g, fx - 1, 138, rcz - 1, fx + 1, 140, rcz + 1, P.bronze, 'forged_metal');
  }

  // --- FRONT GABLE DORMER WINDOW (采光老虎窗: x = 60..91, z = 88..112, y = 97..125) ---
  const dx0 = 60;
  const dx1 = 91;
  const dzFront = 110;
  const dcx = 76;
  // Dormer side cheeks & front wall
  clampBox(g, dx0, 97, 86, dx1, 114, dzFront, P.plasterWarm);
  // Carve hollow interior dormer alcove
  g.clearBox(dx0 + 3, 97, 84, dx1 - 3, 112, dzFront - 3);
  // Dormer timber corner posts & window recess
  clampBox(g, dx0, 97, dzFront - 1, dx0 + 2, 114, dzFront + 1, P.timberDarkFlat);
  clampBox(g, dx1 - 2, 97, dzFront - 1, dx1, 114, dzFront + 1, P.timberDarkFlat);
  g.clearBox(67, 100, dzFront - 4, 84, 112, dzFront + 2);
  clampBox(g, 68, 101, dzFront - 2, 83, 111, dzFront - 2, P.windowGlow, 'emissive_glass');
  // Dormer timber mullions
  for (const mx of [67, 72, 76, 80, 84]) {
    clampBox(g, mx, 100, dzFront - 1, mx, 112, dzFront, P.timberDarkFlat);
  }
  clampBox(g, 67, 106, dzFront - 1, 84, 106, dzFront, P.timberDarkFlat);
  // Dormer green shutters & mini flower box
  clampBox(g, 62, 100, dzFront + 1, 66, 112, dzFront + 1, P.shutterGreen);
  clampBox(g, 85, 100, dzFront + 1, 89, 112, dzFront + 1, P.shutterGreen);
  clampBox(g, 66, 97, dzFront + 1, 85, 99, dzFront + 3, P.timberLightFlat);
  clampBox(g, 67, 100, dzFront + 1, 84, 101, dzFront + 3, P.foliageGreen);
  clampBox(g, 70, 101, dzFront + 2, 72, 102, dzFront + 3, P.bloomRose);
  clampBox(g, 79, 101, dzFront + 2, 81, 102, dzFront + 3, P.bloomGold);
  glassSpecs.push({
    face: 'front',
    plane: dzFront,
    u: dcx,
    v: 106,
    d: -1.5,
    size: [r3(16 * VOXEL_SIZE), r3(11 * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });
  // Dormer steep mini gable roof
  for (let x = dx0 - 3; x <= dx1 + 3; x += 1) {
    const du = Math.abs(x - dcx) / ((dx1 - dx0) * 0.5 + 3);
    const dh = 114 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 82, x, dh, dzFront + 3, P.roofSlate);
    if (x >= dx0 && x <= dx1 && dh > 114) {
      clampBox(g, x, 114, dzFront - 1, x, dh - 2, dzFront, P.plasterWarm);
    }
  }
  clampBox(g, dcx - 1, 125, 82, dcx + 1, 126, dzFront + 4, P.roofRidge);
  clampBox(g, dcx, 126, dzFront + 3, dcx, 129, dzFront + 3, P.bronze, 'forged_metal');

  // --- REAR MINI DORMER (z = 8..28, x = 64..87, y = 97..122) ---
  clampBox(g, 64, 97, 8, 87, 112, 28, P.plasterWarm);
  g.clearBox(69, 100, 7, 82, 110, 12);
  clampBox(g, 70, 101, 10, 81, 109, 10, P.windowGlow, 'emissive_glass');
  for (const mx of [69, 75, 82]) {
    clampBox(g, mx, 100, 8, mx, 110, 9, P.timberDarkFlat);
  }
  clampBox(g, 69, 105, 8, 82, 105, 9, P.timberDarkFlat);
  for (let x = 62; x <= 89; x += 1) {
    const du = Math.abs(x - 75.5) / 13.5;
    const dh = 112 + Math.round(9 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 6, x, dh, 30, P.roofSlateAlt);
  }
  glassSpecs.push({
    face: 'rear',
    plane: 8,
    u: 75.5,
    v: 105,
    d: -1.5,
    size: [r3(12 * VOXEL_SIZE), r3(9 * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });

  // =========================================================================
  // 8. RE-ASSERT OPEN PORTALS, FIREBOX, AND UNOBSTRUCTED HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.clearBox(64, 3, 156, 87, 28, 164); // Front courtyard gate opening
  g.clearBox(65, grade + 1, d - 6, 86, 41, d + 6); // Main front cottage door
  g.clearBox(96, grade + 1, c - 4, 115, 39, c + 6); // Rear garden door
  g.clearBox(14, grade + 1, 52, 25, 25, 64); // Clean masonry firebox (zero fire/smoke)
  g.clearBox(13, 14, 56, 17, 143, 60); // Unobstructed vertical flue straight to sky

  // =========================================================================
  // 9. COTTAGE GARDEN AWNINGS & CURTAIN VALANCES (`clothParts`)
  // =========================================================================
  for (const ax of [40, 111]) {
    clothSpecs.push({
      pos: [ax - 4, 43, d + 4.5],
      size: [0.55, 0.58],
      rotation: [0.42, 0, 0],
      tint: P.awningGreen,
      pin: 'top',
      amplitude: 0.035,
    });
    clothSpecs.push({
      pos: [ax + 4, 43, d + 4.5],
      size: [0.55, 0.58],
      rotation: [0.42, 0, 0],
      tint: P.awningCream,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  clothSpecs.push({
    pos: [b + 4.5, 43, 32],
    size: [0.95, 0.56],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningGreen,
    pin: 'top',
    amplitude: 0.035,
  });
  clothSpecs.push({
    pos: [b + 4.5, 43, 84],
    size: [0.95, 0.56],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningCream,
    pin: 'top',
    amplitude: 0.035,
  });

  // =========================================================================
  // 10. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.73),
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
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cottage_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'courtyard_cottage',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cottage_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'cottage_entrance_threshold',
      at: Object.freeze([0, 0, 4.2]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.44,8.82,10.32],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hearth_parlor","floorId":0,"floorY":0,"ceiling":3,"kind":"cottage","x":0,"z":0,"hx":3.4,"hz":3.4}],"connectors":[],"targets":[{"id":"target_cottage_hearth","kind":"shelter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hearth_parlor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hearth_parlor","floorId":0,"floorY":0,"ceiling":3,"kind":"cottage","x":-1.5585,"z":0,"hx":1.8415,"hz":3.4},{"roomId":"ground_hearth_parlor_alcove","floorId":0,"floorY":0,"ceiling":3,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":3.4}],"connectors":[{"id":"door_alt_ground_hearth_parlor_alcove","kind":"doorway","from":"ground_hearth_parlor","to":"ground_hearth_parlor_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_cottage_hearth","kind":"shelter","at":[-1.5585,0,0]},{"id":"ground_hearth_parlor_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hearth_parlor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
