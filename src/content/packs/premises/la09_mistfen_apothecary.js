/**
 * @file src/content/packs/premises/la09_mistfen_apothecary.js
 * Skill 15 Mastercraft standalone building module for LA09 Seat 5:
 * `c1_prem_mistfen_skylight_apothecary_lab` (雾沼采光百草炼金药房 / Mistfen Skylight Apothecary Lab).
 *
 * Mistfen botanical apothecary and alchemy lab architecture:
 * - L-wing massing on a solid grounded mossy carved stone plinth (y = 0..12) with
 *   stepped buttresses, blind drainage relieving arches, and stone entry steps.
 * - Bamboo and seasoned timber half-timber framing with diagonal struts, corbelled
 *   eave brackets, and continuous carved stone-and-timber stringcourses on all 4 facades.
 * - Recessed diamond-mullion glass windows and a pitched conservatory skylight lantern
 *   crowning the roof (`glassPanes`), plus woven botanical awnings (`clothParts`).
 * - Hanging forged-iron mortar-and-pestle signboard over the front porch and tiered
 *   bamboo herb drying racks with woven baskets along the front courtyard and eaves.
 * - North alembic distillation hearth and masonry chimney stack with a TRUE hollow
 *   unobstructed vertical flue (`interiorMeta.flueChannels`, zero static fire or smoke).
 * - Walkable 2-story interior: 1F apothecary shop and alchemy bench, carved east
 *   timber staircase, and 2F skylit herb drying loft.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_mistfen_skylight_apothecary_lab';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 171; // 10.6875m (~10.69m)
const DIM_Y = 156; // 9.75m
const DIM_Z = 145; // 9.0625m (~9.06m)

export const facadePlan = Object.freeze({
  a: 16,
  b: 154,
  c: 16,
  d: 122,
  grade: 12,
  plate: 100,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 58; // 3.625m (slab y = 56..58, 1F clear y = 13..55 = 2.6875m)
const PLATE_Y = facadePlan.plate; // 100 -> 6.25m (2F clear y = 59..99 = 2.5625m)
const WING_X1 = 88; // West L-wing projects to z = 122; East shopfront sits at z = 106
const EAST_FRONT_Z = 106;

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
      id: 'ground_apothecary_shop',
      name: '一楼百草药铺正厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 148, y0: 13, y1: 55, z0: 22, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_alchemy_wing_lab',
      name: '一楼西翼采光炼金台',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 82, y0: 13, y1: 55, z0: 100, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_herb_drying_loft',
      name: '二楼天窗百草晾晒阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 148, y0: 59, y1: 99, z0: 22, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_conservatory_alcove',
      name: '二楼西翼温室采光间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 82, y0: 59, y1: 99, z0: 100, z1: 116 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 132, x1: 148, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 86 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_shop_front_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 129, y0: 13, y1: 50, z0: 100, z1: 112 }),
    }),
    Object.freeze({
      id: 'rear_herb_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 112, x1: 131, y0: 13, y1: 48, z0: 12, z1: 22 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_alembic_retort_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 44, x1: 66, y0: 13, y1: 36, z0: 14, z1: 28 }),
      boundsVoxels: Object.freeze({ x0: 52, x1: 58, y0: 18, y1: 152, z0: 13, z1: 19 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼采光百草炼金药房',
  nameZh: '雾沼采光百草炼金药房',
  nameEn: 'Mistfen Skylight Apothecary Lab',
  lore: '雾沼草药结社营造的L翼高采光石木药房，青苔防潮勒脚搭配苍绿苦竹木构骨架，内凹菱格玻璃窗与屋顶温室天窗透出蒸馏器剪影，檐下悬药钵锻铁招牌并列百草晾晒药架。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  polityId: 'neutral_mistfen_apothecary_coven',
  stories: 2,
  footprintW: 10.69,
  footprintD: 9.06,
  wallHeightM: 9.75,
  roofStyle: 'skylight_pavilion',
  massingTopology: 'L_wing',
  signatureFeature: 'conservatory_skylight_and_alembic_flue',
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

// Coarse-quantized painter preserves tonal richness while keeping greedy meshing compact
function coarsePaint(kind, base, step = 18) {
  const s = Math.max(step, 18);
  const k = String(kind || 'ashlar');
  const shade = (hex, f) => {
    const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
    const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
    const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
    return (r << 16) | (g << 8) | b;
  };
  return (x, y, z) => {
    const bx = Math.floor(x / s);
    const by = Math.floor(y / s);
    const bz = Math.floor(z / s);
    const h = (((bx * 31 + by * 67 + bz * 131) ^ (bx * 13 + bz * 29)) & 7);
    if (k === 'tile') return shade(base, (by & 1) === 0 ? 1.0 : 0.94);
    if (k === 'timber') return shade(base, h === 0 ? 0.93 : h === 7 ? 1.05 : 1.0);
    return shade(base, h === 0 ? 0.95 : h === 7 ? 1.05 : 1.0);
  };
}

function addApothecaryLantern(g, cx, topY, cz, iron, copper, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, copper, 'forged_metal');
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 5, cz + 1, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, copper, 'forged_metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 10, cz, iron, 'forged_metal');
}

// Recessed diamond-mullion glass window with botanical shutters, carved stone sill, and bamboo lintel
function addDiamondWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, withShutters = true) {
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

  // Recessed botanical apothecary window glow at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Outer timber sash frame at d = -3..-2
  stamp(u0, vBase, -3, u0, v1, -2, P.timberDarkFlat);
  stamp(u1, vBase, -3, u1, v1, -2, P.timberDarkFlat);
  stamp(u0, vBase, -3, u1, vBase, -2, P.timberDarkFlat);
  stamp(u0, v1, -3, u1, v1, -2, P.timberDarkFlat);

  // True diamond-mullion lead/timber lattice across the recessed glazing (d = -3..-2)
  for (let v = vBase + 1; v < v1; v += 1) {
    for (let u = u0 + 1; u < u1; u += 1) {
      const du = u - uCenter;
      const dv = v - vBase;
      if (((du + dv) % 7 === 0) || (((du - dv) % 7 + 7) % 7 === 0)) {
        stamp(u, v, -3, u, v, -2, P.bambooDark);
      }
    }
  }
  // Central vertical and transom mullions for structural crispness
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.timberDarkFlat);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vMid, -3, u1, vMid, -2, P.timberDarkFlat);

  // Projecting carved stone jambs, sill, and mossy drip corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.quoinStone);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.quoinStone);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.quoinStone);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.mossTrim);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.mossTrim);

  // Arched stone hood or corbelled timber lintel
  if (halfW >= 8) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.mossTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.bambooGreen);
  }

  // Slatted botanical shutters with forged-iron hinges
  if (withShutters) {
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
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0x9ce3cc,
  });
}

// Bamboo-and-timber half-timbered botanical relief panel for non-window bays
function addHalfTimberBay(stamp, u0, u1, v0, v1, P) {
  // Border framing
  stamp(u0, v0, 1, u0 + 1, v1, 2, P.timberDarkFlat);
  stamp(u1 - 1, v0, 1, u1, v1, 2, P.timberDarkFlat);
  stamp(u0, v0, 1, u1, v0 + 1, 2, P.timberDarkFlat);
  stamp(u0, v1 - 1, 1, u1, v1, 2, P.timberDarkFlat);
  // Mid rail and vertical bamboo Mullion studs
  const vm = Math.round((v0 + v1) * 0.5);
  const um = Math.round((u0 + u1) * 0.5);
  stamp(u0, vm, 1, u1, vm + 1, 2, P.bambooGreen);
  stamp(um, v0, 1, um + 1, v1, 2, P.bambooGreen);
  // Stepped X-bracing struts inside the lower and upper panels
  const spanU = Math.max(4, Math.floor((u1 - u0) * 0.5) - 2);
  const spanV = Math.max(4, Math.floor((v1 - v0) * 0.5) - 2);
  const steps = Math.max(spanU, spanV);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const du = Math.round(t * spanU);
    const dv = Math.round(t * spanV);
    stamp(u0 + 2 + du, v0 + 2 + dv, 1, u0 + 2 + du, v0 + 3 + dv, 2, P.bambooDark);
    stamp(u1 - 2 - du, v0 + 2 + dv, 1, u1 - 2 - du, v0 + 3 + dv, 2, P.bambooDark);
  }
  // Hanging dried herb sprig plaque in upper bay
  stamp(um - 2, vm + 4, 2, um + 2, vm + 8, 3, P.foliageGreen);
  stamp(um - 1, vm + 5, 3, um + 1, vm + 7, 3, P.flowerBloom);
}

function addBambooStringcourse(stamp, u0, u1, y, P, corbels = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinStone);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.timberDarkFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 2, P.bambooGreen);
  if (corbels) {
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      stamp(u, y - 2, 1, u + 1, y, 3, P.timberDarkFlat);
    }
  }
}

function addMossyQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    const col = (y < y0 + 16 && longCourse) ? P.mossTrim : P.quoinStone;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, col);
  }
}

function addHerbDryingRack(g, x0, yBase, z0, lengthX, P) {
  // Bamboo A-frame drying rack with woven herb trays and hanging botanical bundles
  const x1 = x0 + lengthX;
  const z1 = z0 + 9;
  for (const rx of [x0, x1]) {
    clampBox(g, rx, yBase, z0, rx + 1, yBase + 22, z0 + 1, P.bambooGreen);
    clampBox(g, rx, yBase, z1, rx + 1, yBase + 22, z1 + 1, P.bambooGreen);
    clampBox(g, rx, yBase + 10, z0, rx + 1, yBase + 11, z1 + 1, P.timberDarkFlat);
    clampBox(g, rx, yBase + 21, z0, rx + 1, yBase + 22, z1 + 1, P.timberDarkFlat);
  }
  // Top ridge pole & slotted shelves
  clampBox(g, x0, yBase + 22, z0 + 4, x1 + 1, yBase + 23, z0 + 6, P.bambooLight);
  clampBox(g, x0 + 1, yBase + 10, z0 + 1, x1, yBase + 11, z1, P.wickerBasket);
  // Woven herb baskets sitting on shelf
  for (let bx = x0 + 3; bx <= x1 - 4; bx += 7) {
    clampBox(g, bx, yBase + 12, z0 + 2, bx + 4, yBase + 14, z1 - 1, P.wickerDark);
    clampBox(g, bx + 1, yBase + 14, z0 + 3, bx + 3, yBase + 16, z1 - 2, bx % 2 === 0 ? P.foliageGreen : P.herbGold);
    if (bx % 2 === 1) {
      clampBox(g, bx + 2, yBase + 16, z0 + 4, bx + 2, yBase + 17, z0 + 5, P.flowerBloom);
    }
  }
  // Hanging dried herb bunches from upper bamboo bar
  for (let hx = x0 + 4; hx <= x1 - 3; hx += 5) {
    clampBox(g, hx, yBase + 17, z0 + 4, hx + 1, yBase + 21, z0 + 5, hx % 2 === 0 ? P.foliageDark : P.herbSage);
    clampBox(g, hx, yBase + 16, z0 + 4, hx + 1, yBase + 17, z0 + 5, P.flowerBloom);
  }
}

function __arch46OrigBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x3e4742, 16),
    plinthStone: coarsePaint('ashlar', 0x4f5a54, 16),
    mossStone: coarsePaint('ashlar', 0x4b6b4c, 16),
    mossTrim: 0x4b6b4c,
    quoinStone: 0x77857c,
    mortarJoint: 0x3b443f,
    wallPrimary: coarsePaint('plaster', 0xcbcab9, 20),
    wallSecondary: coarsePaint('plaster', 0xb6b8a6, 18),
    wallSecondaryFlat: 0xaeb09f,
    floorTileA: coarsePaint('ashlar', 0xa7ad9b, 16),
    floorTileB: 0x7f8775,
    timberDark: coarsePaint('timber', 0x46523e, 16),
    timberDarkFlat: 0x46523e,
    timberWarm: coarsePaint('timber', 0x6e5338, 16),
    timberWarmFlat: 0x6e5338,
    timberPlank: coarsePaint('timber', 0x7c6144, 16),
    bambooGreen: 0x5c7c54,
    bambooLight: 0x7c9c6b,
    bambooDark: 0x3c5439,
    shutterGreen: 0x3b5949,
    shutterDark: 0x283e32,
    roofMain: 0x45594f,
    roofAlt: 0x566e62,
    roofRidge: 0x84998c,
    skylightFrame: 0x2f3b35,
    skylightGlass: 0x78c2ad,
    windowGlow: 0xdfee7a,
    lanternGlow: 0xebfa96,
    alembicGlow: 0x52b88a,
    copper: 0xb87344,
    copperBright: 0xd48e59,
    iron: 0x2e3833,
    emblemJade: 0x7ed4a6,
    awningGreen: 0x3d6e57,
    awningCream: 0xdbe0ce,
    foliageGreen: 0x488254,
    foliageDark: 0x2d5736,
    herbSage: 0x6c966a,
    herbGold: 0xc2a855,
    flowerBloom: 0x9b6bcc,
    wickerBasket: 0xa88b5a,
    wickerDark: 0x826840,
    potionBlue: 0x4e9ec4,
    potionAmber: 0xd99a3e,
    parchment: 0xe2d9be,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED MOSSY CARVED STONE PLINTH (y = 0..12, grounded at y = 0)
  // =========================================================================
  // Broad solid plinth apron spanning full target footprint (x = 2..168, z = 4..140)
  clampBox(g, 4, 0, 8, 166, 4, 130, P.plinthDark);
  clampBox(g, 10, 4, 12, 160, grade, 126, P.plinthStone);
  // Mossy carved stone ledges on west and east sides reaching x = 2 and x = 168
  clampBox(g, 2, 0, 14, 11, 5, 122, P.plinthDark);
  clampBox(g, 5, 5, 16, 15, 11, 120, P.mossStone);
  clampBox(g, 159, 0, 14, 168, 5, 122, P.plinthDark);
  clampBox(g, 155, 5, 16, 165, 11, 120, P.mossStone);
  // North herb-garden stone apron reaching z = 4
  clampBox(g, 14, 0, 4, 156, 5, 14, P.plinthDark);
  clampBox(g, 18, 5, 6, 152, 10, 16, P.mossStone);
  // Rear herb-garden stone steps (x = 110..133, z = 4..15)
  clampBox(g, 110, 0, 9, 133, 8, 15, P.plinthStone);
  clampBox(g, 112, 0, 4, 131, 4, 9, P.floorTileA);

  // Front L-wing mossy terrace and east shop entry steps reaching z = 142
  clampBox(g, 10, 0, 122, 92, 6, 132, P.mossStone);
  clampBox(g, 92, 0, 106, 158, 12, 126, P.plinthStone);
  clampBox(g, 96, 0, 126, 142, 8, 132, P.plinthStone);
  clampBox(g, 98, 0, 133, 140, 5, 137, P.plinthStone);
  clampBox(g, 100, 0, 138, 138, 2, 142, P.floorTileA);
  // Carved mossy cheek walls flanking the front shop steps
  for (const sx of [96, 136]) {
    clampBox(g, sx, 4, 124, sx + 4, 15, 138, P.quoinStone);
    clampBox(g, sx - 1, 16, 134, sx + 5, 17, 139, P.mossTrim);
  }

  // Carved drainage relieving arches cut into the plinth skirt on all 4 sides
  for (const ax of [32, 68]) {
    g.clearBox(ax - 6, 2, 124, ax + 6, 8, 133);
    clampBox(g, ax - 7, 8, 125, ax + 7, 10, 131, P.quoinStone);
  }
  for (const ax of [30, 84, 142]) {
    g.clearBox(ax - 6, 2, 5, ax + 6, 8, 14);
    clampBox(g, ax - 7, 8, 9, ax + 7, 10, 14, P.quoinStone);
  }
  for (const az of [36, 68, 100]) {
    g.clearBox(3, 2, az - 6, 14, 8, az + 6);
    clampBox(g, 8, 8, az - 7, 14, 10, az + 7, P.quoinStone);
    g.clearBox(156, 2, az - 6, 167, 8, az + 6);
    clampBox(g, 156, 8, az - 7, 162, 10, az + 7, P.quoinStone);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  // Main rectangular core: x = 16..154, z = 16..106, y = 12..100
  clampBox(g, a, grade, c, b, plate, EAST_FRONT_Z, P.wallPrimary);
  // Left L-wing projecting forward: x = 16..88, z = 100..122, y = 12..100
  clampBox(g, a, grade, EAST_FRONT_Z - 6, WING_X1, plate, d, P.wallPrimary);

  // Carve 1F walkable interior (main hall + L-wing alchemy alcove)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, EAST_FRONT_Z - 6);
  g.clearBox(a + 6, grade + 1, EAST_FRONT_Z - 6, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (drying loft + conservatory alcove)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, EAST_FRONT_Z - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, EAST_FRONT_Z - 6, WING_X1 - 6, plate - 1, d - 6);

  // 1F checkered slate-and-sage stone floor
  for (let z = c + 6; z <= d - 6; z += 6) {
    for (let x = a + 6; x <= b - 6; x += 6) {
      if (z > EAST_FRONT_Z - 6 && x > WING_X1 - 6) continue;
      const alt = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2) === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(z > EAST_FRONT_Z - 6 ? WING_X1 - 6 : b - 6, x + 5),
        grade,
        Math.min(d - 6, z + 5),
        alt ? P.floorTileA : P.floorTileB
      );
    }
  }

  // 2F seasoned timber plank floor slab (y = 56..58) & exposed ceiling beams
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, EAST_FRONT_Z - 6, P.timberPlank);
  clampBox(g, a + 6, FLOOR2_Y - 2, EAST_FRONT_Z - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    const maxZ = bx <= WING_X1 - 6 ? d - 6 : EAST_FRONT_Z - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, maxZ, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, maxZ, P.timberDarkFlat);
  }
  // Open central lightwell in 2F ceiling beams so the conservatory skylight pours down
  clampBox(g, 52, plate - 3, 44, 118, plate - 1, 78, P.timberDarkFlat);
  g.clearBox(56, plate - 3, 48, 114, plate + 1, 74);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (BAMBOO, TIMBER & MOSSY STONE)
  // =========================================================================
  const fFrontWing = wallFrame(g, 'front', d);
  const fFrontShop = wallFrame(g, 'front', EAST_FRONT_Z);
  const fWingInnerEast = wallFrame(g, 'right', WING_X1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous mossy dado, bamboo-timber belt courses, and corner quoins on every wall plane
  for (const [stamp, u0, u1] of [
    [fFrontWing, a, WING_X1],
    [fFrontShop, WING_X1, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, EAST_FRONT_Z],
  ]) {
    // Mossy stone damp-proof plinth dado (y = 12..19)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.mossStone);
    addBambooStringcourse(stamp, u0, u1, grade + 3, P, false);
    // Mid-1F and mid-2F bamboo girt rails
    stamp(u0, 32, 1, u1, 33, 2, P.bambooGreen);
    stamp(u0, 74, 1, u1, 75, 2, P.bambooGreen);
    // 1F-to-2F corbelled timber belt course (y = 54..58)
    addBambooStringcourse(stamp, u0, u1, 54, P, true);
    // Eave timber cornice with corbel brackets (y = 95..99)
    addBambooStringcourse(stamp, u0, u1, 95, P, true);
    // Corner quoins
    addMossyQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addMossyQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT (SOUTH) LEFT L-WING (z = 122, x = 16..88) ---
  for (const px of [24, 52, 80]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fFrontWing, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  // Wide botanical diamond-mullion windows in L-wing 1F & 2F
  addDiamondWindowBay(g, fFrontWing, 'front', d, 38, 22, 7, 25, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 66, 22, 7, 25, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 38, 66, 7, 22, P, glassSpecs, true);
  addDiamondWindowBay(g, fFrontWing, 'front', d, 66, 66, 7, 22, P, glassSpecs, true);

  // Inner L-wing east return wall (x = 88, z = 106..122)
  addHalfTimberBay(fWingInnerEast, 108, 120, 22, 50, P);
  addHalfTimberBay(fWingInnerEast, 108, 120, 64, 92, P);

  // --- FRONT (SOUTH) RIGHT SHOPFRONT (z = 106, x = 88..154) ---
  for (const px of [98, 138, 148]) {
    steppedPier(fFrontShop, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fFrontShop, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  // Main Ground Shop Portal (x = 106..129, y = 13..50, z = 100..112)
  g.clearBox(106, grade + 1, EAST_FRONT_Z - 6, 129, 50, EAST_FRONT_Z + 6);
  archRing(fFrontShop, {
    center: 118,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.emblemJade,
  });
  fFrontShop(103, grade + 1, -2, 105, 49, 3, P.timberDarkFlat);
  fFrontShop(130, grade + 1, -2, 132, 49, 3, P.timberDarkFlat);
  // 2F shopfront diamond window above entry
  addDiamondWindowBay(g, fFrontShop, 'front', EAST_FRONT_Z, 118, 65, 9, 23, P, glassSpecs, true);

  // Covered timber porch veranda over front-right entry courtyard (x = 92..154, z = 107..125)
  for (const [px, pz] of [[96, 122], [138, 122], [150, 122]]) {
    clampBox(g, px - 1, grade + 1, pz - 1, px + 1, 56, pz + 1, P.timberDarkFlat);
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.quoinStone);
    clampBox(g, px - 2, 52, pz - 2, px + 2, 54, pz + 2, P.bambooGreen);
  }
  // Porch eave beam and sloped lean-to roof over courtyard
  clampBox(g, 89, 54, 121, 154, 57, 124, P.timberDarkFlat);
  for (let z = 107; z <= 126; z += 1) {
    const h = 62 - Math.round(((z - 107) / 19) * 6);
    clampBox(g, 89, h - 1, z, 155, h, z, z % 4 === 0 ? P.roofAlt : P.roofMain);
  }
  // Hanging apothecary lanterns under the porch eave
  addApothecaryLantern(g, 106, 54, 121, P.iron, P.copper, P.lanternGlow);
  addApothecaryLantern(g, 130, 54, 121, P.iron, P.copper, P.lanternGlow);

  // --- REAR (NORTH) FACADE (z = 16, x = 16..154) ---
  for (const px of [24, 72, 102, 144]) {
    steppedPier(fRear, { center: px, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fRear, { center: px, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  // Rear herb-garden door (x = 112..131, y = 13..48)
  g.clearBox(112, grade + 1, c - 4, 131, 48, c + 6);
  archRing(fRear, {
    center: 122,
    spring: 38,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.mossTrim,
  });
  // Rear diamond windows & half-timber bays flanking the alembic chimney stack (x = 46..64)
  addDiamondWindowBay(g, fRear, 'rear', c, 87, 22, 7, 24, P, glassSpecs, true);
  addDiamondWindowBay(g, fRear, 'rear', c, 87, 65, 7, 22, P, glassSpecs, true);
  addDiamondWindowBay(g, fRear, 'rear', c, 122, 65, 8, 22, P, glassSpecs, true);
  addHalfTimberBay(fRear, 28, 43, 21, 51, P);
  addHalfTimberBay(fRear, 28, 43, 63, 92, P);

  // --- LEFT (WEST) FACADE (x = 16, z = 16..122) ---
  for (const pz of [24, 54, 84, 114]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fLeft, { center: pz, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  for (const wz of [39, 69, 99]) {
    addDiamondWindowBay(g, fLeft, 'left', a, wz, 22, 7, 25, P, glassSpecs, true);
    addDiamondWindowBay(g, fLeft, 'left', a, wz, 65, 7, 22, P, glassSpecs, true);
  }

  // --- RIGHT (EAST) FACADE (x = 154, z = 16..106) ---
  for (const pz of [24, 52, 78, 98]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 53, half: 3, stone: P.quoinStone, trim: P.mossTrim });
    steppedPier(fRight, { center: pz, base: 59, spring: 94, half: 3, stone: P.timberDarkFlat, trim: P.bambooGreen });
  }
  for (const wz of [38, 65]) {
    addDiamondWindowBay(g, fRight, 'right', b, wz, 22, 7, 25, P, glassSpecs, true);
    addDiamondWindowBay(g, fRight, 'right', b, wz, 65, 7, 22, P, glassSpecs, true);
  }
  addHalfTimberBay(fRight, 81, 95, 21, 51, P);
  addHalfTimberBay(fRight, 81, 95, 63, 92, P);

  // =========================================================================
  // 4. HANGING MORTAR-AND-PESTLE SIGNBOARD & EXTERIOR HERB DRYING RACKS
  // =========================================================================
  // Ornate wrought-iron bracket mounted on front-right porch corner (x = 150..167, y = 44..62, z = 122)
  clampBox(g, 149, 54, 121, 152, 62, 123, P.iron, 'forged_metal');
  clampBox(g, 150, 60, 122, 167, 61, 122, P.iron, 'forged_metal');
  // Diagonal iron scroll brace under bracket arm
  for (let i = 0; i <= 8; i += 1) {
    clampBox(g, 151 + i, 52 + i, 122, 152 + i, 53 + i, 122, P.iron, 'forged_metal');
  }
  // Vertical hanging chains connecting bracket to wooden signboard (zero floating voxels)
  clampBox(g, 155, 56, 122, 155, 59, 122, P.iron, 'forged_metal');
  clampBox(g, 164, 56, 122, 164, 59, 122, P.iron, 'forged_metal');
  // Carved timber signboard plaque with iron border
  clampBox(g, 153, 44, 121, 166, 56, 123, P.timberWarmFlat);
  clampBox(g, 153, 44, 121, 166, 44, 123, P.iron, 'forged_metal');
  clampBox(g, 153, 56, 121, 166, 56, 123, P.iron, 'forged_metal');
  clampBox(g, 153, 44, 121, 153, 56, 123, P.iron, 'forged_metal');
  clampBox(g, 166, 44, 121, 166, 56, 123, P.iron, 'forged_metal');
  // Sculpted jade-emerald mortar bowl and angled pestle emblem on both sides of the plaque
  for (const sz of [120, 124]) {
    clampBox(g, 156, 46, sz, 163, 47, sz, P.emblemJade);
    clampBox(g, 155, 48, sz, 164, 50, sz, P.emblemJade);
    clampBox(g, 157, 45, sz, 162, 45, sz, P.copper, 'forged_metal');
    // Angled pestle sticking out of the mortar
    clampBox(g, 160, 51, sz, 161, 52, sz, P.copperBright, 'forged_metal');
    clampBox(g, 162, 52, sz, 163, 54, sz, P.copperBright, 'forged_metal');
  }

  // Exterior bamboo herb drying racks & baskets along the front wing terrace and east yard
  addHerbDryingRack(g, 20, grade + 1, 124, 24, P);
  addHerbDryingRack(g, 56, grade + 1, 124, 24, P);
  // Mossy stone botanical planter boxes along west and rear edges
  for (const [px, pz] of [[10, 52], [10, 84], [158, 52], [86, 8]]) {
    clampBox(g, px - 3, grade, pz - 5, px + 3, grade + 5, pz + 5, P.quoinStone);
    clampBox(g, px - 2, grade + 6, pz - 4, px + 2, grade + 9, pz + 4, P.foliageGreen);
    clampBox(g, px - 1, grade + 9, pz - 2, px + 1, grade + 11, pz + 2, P.flowerBloom);
  }

  // =========================================================================
  // 5. INTERIOR STAIRCASE, ALEMBIC HEARTH & HOLLOW FLUE, & LAB FURNISHINGS
  // =========================================================================
  // Walkable east timber staircase (x = 134..148, z = 36..84, y = 12..58)
  g.clearBox(132, FLOOR2_Y - 2, 34, 148, FLOOR2_Y + 1, 86);
  const stairSteps = 23;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 134, FLOOR1_Y + 1, sz - 1, 148, sy, sz, P.timberPlank);
    clampBox(g, 133, sy + 1, sz, 134, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 133, sy + 10, sz - 1, 134, sy + 11, sz + 1, P.bambooLight);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 131, FLOOR2_Y + 1, 34, 132, FLOOR2_Y + 11, 86, P.timberDarkFlat);
  for (let z = 38; z <= 82; z += 6) {
    g.clearBox(131, FLOOR2_Y + 3, z, 132, FLOOR2_Y + 9, z + 3);
  }

  // North Alembic Distillation Hearth & Masonry Chimney with TRUE HOLLOW FLUE
  // Hearth breast (x = 44..66, y = 12..36, z = 11..28)
  clampBox(g, 44, grade + 1, 11, 66, 36, 28, P.plinthStone);
  // Open firebox/alembic alcove facing south into the 1F lab (NO static fire or smoke!)
  g.clearBox(49, grade + 2, 19, 61, 28, 29);
  // Copper alembic retort boiler & green glass condenser flask inside the alcove
  clampBox(g, 52, grade + 2, 21, 58, grade + 7, 26, P.copper, 'forged_metal');
  clampBox(g, 54, grade + 8, 22, 56, grade + 11, 25, P.copperBright, 'forged_metal');
  clampBox(g, 58, grade + 5, 22, 60, grade + 9, 25, P.alembicGlow, 'emissive_glass');
  // Carved stone mantelpiece
  clampBox(g, 42, 30, 18, 68, 33, 29, P.quoinStone);
  clampBox(g, 44, 34, 20, 66, 35, 28, P.mossTrim);

  // Masonry chimney stack rising through 2F and roof to y = 152
  clampBox(g, 48, 36, 10, 62, 148, 22, P.plinthStone);
  // Iron tension bands around chimney shaft
  for (const by of [76, 114, 138]) {
    clampBox(g, 47, by, 9, 63, by + 1, 23, P.iron, 'forged_metal');
  }
  // Stepped stone & copper chimney crown
  clampBox(g, 46, 147, 8, 64, 149, 24, P.quoinStone);
  clampBox(g, 47, 150, 9, 63, 152, 23, P.copper, 'forged_metal');
  // Carve TRUE hollow unobstructed vertical flue from hearth throat through sky crown
  g.clearBox(52, 18, 13, 58, 155, 19);

  // 1F Apothecary Shop Counter & Alchemy Workbench
  // East shop counter (x = 92..124, z = 62..72)
  clampBox(g, 92, grade + 1, 62, 124, grade + 10, 72, P.timberWarmFlat);
  clampBox(g, 91, grade + 11, 61, 125, grade + 11, 73, P.quoinStone);
  // Potion phials and brass apothecary balance on counter
  clampBox(g, 96, grade + 12, 65, 98, grade + 15, 67, P.potionBlue, 'emissive_glass');
  clampBox(g, 101, grade + 12, 65, 103, grade + 14, 67, P.potionAmber, 'emissive_glass');
  clampBox(g, 110, grade + 12, 66, 116, grade + 16, 67, P.copperBright, 'forged_metal');

  // West L-wing botanical alchemy bench (x = 30..74, z = 92..106)
  clampBox(g, 30, grade + 1, 92, 74, grade + 10, 104, P.timberDarkFlat);
  g.clearBox(34, grade + 1, 94, 70, grade + 7, 102);
  clampBox(g, 36, grade + 11, 95, 42, grade + 17, 101, P.copper, 'forged_metal');
  clampBox(g, 46, grade + 11, 96, 50, grade + 15, 100, P.alembicGlow, 'emissive_glass');
  clampBox(g, 56, grade + 11, 95, 66, grade + 11, 101, P.parchment);

  // Apothecary herb-drawer cabinets along west interior wall
  clampBox(g, 23, grade + 1, 32, 30, grade + 26, 76, P.timberWarmFlat);
  for (let dy = grade + 4; dy <= grade + 22; dy += 5) {
    clampBox(g, 30, dy, 34, 31, dy + 1, 74, P.copperBright, 'forged_metal');
  }

  // 2F Skylit Herb Drying Loft Furnishings (bamboo racks & suspended herb bundles)
  addHerbDryingRack(g, 32, FLOOR2_Y + 1, 34, 28, P);
  addHerbDryingRack(g, 32, FLOOR2_Y + 1, 72, 28, P);
  addHerbDryingRack(g, 76, FLOOR2_Y + 1, 34, 32, P);

  // =========================================================================
  // 6. PITCHED SLATE-GREEN ROOF & CONSERVATORY GLASS SKYLIGHT PAVILION
  // =========================================================================
  const over = 7;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = EAST_FRONT_Z + over;
  const rcz = (c + EAST_FRONT_Z) * 0.5; // 61
  const halfSpanZ = (EAST_FRONT_Z - c) * 0.5 + over; // 52
  const roofRise = 32; // Main roof ridge at y = 132

  // Exposed seasoned timber rafter tails under eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    if (x > WING_X1) {
      clampBox(g, x, plate - 2, EAST_FRONT_Z, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat);
    }
  }
  for (let z = rz0 + 4; z <= d + over - 4; z += 6) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDarkFlat);
  }

  // Main pitched roof (ridge along X at z = rcz = 61)
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      // Leave central opening for the conservatory skylight lantern (x = 50..120, z = 42..80)
      if (x >= 52 && x <= 118 && z >= 44 && z <= 78) continue;
      // Gable end wall infill at x = a..a+4 and x = b-4..b
      if ((x >= a && x <= a + 4) || (x >= b - 4 && x <= b)) {
        if (z >= c && z <= EAST_FRONT_Z && h > plate + 1) {
          clampBox(g, x, plate, z, x, h - 2, z, P.wallSecondary);
        }
      }
      const band = Math.floor(x / 16) % 2 === 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, band ? P.roofMain : P.roofAlt);
    }
  }
  // Roof ridge crest beams on west & east of skylight
  clampBox(g, rx0 + 2, plate + roofRise, rcz - 1, 52, plate + roofRise + 2, rcz + 1, P.roofRidge);
  clampBox(g, 118, plate + roofRise, rcz - 1, rx1 - 2, plate + roofRise + 2, rcz + 1, P.roofRidge);

  // Left L-wing cross-gable pitched roof (ridge along Z at x = 52, z = 61..129)
  const wcx = (a + WING_X1) * 0.5; // 52
  const wHalfX = (WING_X1 - a) * 0.5 + over; // 43
  const wRise = 28; // peaks at y = 128
  for (let z = rcz; z <= d + over; z += 1) {
    for (let x = a - over; x <= WING_X1 + over; x += 1) {
      const u = Math.abs(x - wcx) / wHalfX;
      const h = plate + Math.round(wRise * Math.max(0, 1 - u));
      // Front gable timber-and-plaster triangle at z = d - 4..d
      if (z >= d - 4 && z <= d && x >= a && x <= WING_X1 && h > plate + 1) {
        clampBox(g, x, plate, z, x, h - 2, z, P.wallSecondary);
      }
      const band = Math.floor(z / 16) % 2 === 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, band ? P.roofMain : P.roofAlt);
    }
  }
  // L-wing front gable decorative bamboo king-post truss & ridge finial
  clampBox(g, wcx - 1, plate + 2, d + 1, wcx + 1, plate + wRise - 2, d + 2, P.bambooGreen);
  clampBox(g, wcx - 12, plate + 10, d + 1, wcx + 12, plate + 11, d + 2, P.timberDarkFlat);
  clampBox(g, wcx - 1, plate + wRise, rcz, wcx + 1, plate + wRise + 2, d + over, P.roofRidge);

  // --- CONSERVATORY ROOF SKYLIGHT PAVILION (x = 50..120, z = 42..80, y = 114..148) ---
  const sx0 = 50;
  const sx1 = 120;
  const sz0 = 42;
  const sz1 = 80;
  const scz = (sz0 + sz1) * 0.5; // 61
  // Base curb wall anchoring skylight into main roof
  clampBox(g, sx0, plate + 12, sz0, sx1, plate + 20, sz1, P.skylightFrame);
  g.clearBox(sx0 + 3, plate + 12, sz0 + 3, sx1 - 3, plate + 20, sz1 - 3);
  // Clerestory glazed lantern walls (y = 121..133) with timber & wrought-iron mullions
  clampBox(g, sx0, 121, sz0, sx1, 133, sz1, P.skylightGlass, 'emissive_glass');
  g.clearBox(sx0 + 2, 121, sz0 + 2, sx1 - 2, 133, sz1 - 2);
  // Vertical skylight frame ribs every 10 voxels
  for (let x = sx0; x <= sx1; x += 10) {
    clampBox(g, x, 120, sz0, x + 1, 134, sz0 + 1, P.skylightFrame, 'forged_metal');
    clampBox(g, x, 120, sz1 - 1, x + 1, 134, sz1, P.skylightFrame, 'forged_metal');
  }
  for (let z = sz0; z <= sz1; z += 9) {
    clampBox(g, sx0, 120, z, sx0 + 1, 134, z + 1, P.skylightFrame, 'forged_metal');
    clampBox(g, sx1 - 1, 120, z, sx1, 134, z + 1, P.skylightFrame, 'forged_metal');
  }
  clampBox(g, sx0 - 1, 133, sz0 - 1, sx1 + 1, 134, sz1 + 1, P.skylightFrame, 'forged_metal');
  g.clearBox(sx0 + 2, 133, sz0 + 2, sx1 - 2, 134, sz1 - 2);

  // Pitched conservatory glass roof over the skylight lantern (y = 135..147)
  for (let z = sz0; z <= sz1; z += 1) {
    const v = Math.abs(z - scz) / ((sz1 - sz0) * 0.5);
    const h = 135 + Math.round(12 * Math.max(0, 1 - v));
    for (let x = sx0; x <= sx1; x += 1) {
      const isRib = (x === sx0 || x === sx1 || (x - sx0) % 10 === 0 || z === sz0 || z === sz1 || Math.abs(z - scz) <= 1);
      clampBox(
        g,
        x,
        h,
        z,
        x,
        h,
        z,
        isRib ? P.skylightFrame : P.skylightGlass,
        isRib ? 'forged_metal' : 'emissive_glass'
      );
    }
  }
  // Copper conservatory ridge crest & finial mast (y = 148..154)
  clampBox(g, sx0, 147, scz - 1, sx1, 148, scz + 1, P.copper, 'forged_metal');
  clampBox(g, 85, 149, scz, 85, 154, scz, P.iron, 'forged_metal');
  clampBox(g, 84, 154, scz - 1, 86, 154, scz + 1, P.copperBright, 'forged_metal');

  // Register conservatory clerestory & sloped skylight `glassPanes`
  glassSpecs.push(
    { face: 'front', plane: sz1, u: 85, v: 127, d: 0.4, size: [r3(68 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'rear', plane: sz0, u: 85, v: 127, d: 0.4, size: [r3(68 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'left', plane: sx0, u: scz, v: 127, d: 0.4, size: [r3(36 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)], tint: 0xa6ebd8 },
    { face: 'right', plane: sx1, u: scz, v: 127, d: 0.4, size: [r3(36 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)], tint: 0xa6ebd8 }
  );

  // Re-assert clear portals and TRUE hollow unobstructed vertical chimney flue
  g.clearBox(106, grade + 1, EAST_FRONT_Z - 6, 129, 50, EAST_FRONT_Z + 6);
  g.clearBox(112, grade + 1, c - 4, 131, 48, c + 6);
  g.clearBox(52, 18, 13, 58, 155, 19);

  // =========================================================================
  // 7. BOTANICAL AWNINGS & COVENANT PENNANT (`clothParts`)
  // =========================================================================
  // Striped botanical awnings over L-wing front windows and east porch eave
  for (const [idx, ax] of [38, 66].entries()) {
    clothSpecs.push({
      pos: [ax, 50, d + 4.5],
      size: [1.22, 0.62],
      rotation: [0.42, 0, 0],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  for (const [idx, vx] of [104, 120, 136].entries()) {
    clothSpecs.push({
      pos: [vx, 55, 127.5],
      size: [0.96, 0.54],
      rotation: [0.36, 0, 0],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Mistfen apothecary pennant on conservatory skylight mast
  clothSpecs.push({
    pos: [92, 151.5, scz],
    size: [0.88, 0.36],
    tint: P.awningGreen,
    pin: 'left',
    amplitude: 0.065,
  });

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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

  const glassPanes = Object.freeze([
    ...glassSpecs.map((gs) => {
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
    }),
    // Sloped conservatory roof skylight glass panes (south and north slopes)
    Object.freeze({
      position: local(85, 141.4, scz + 9.5),
      size: Object.freeze([r3(68 * VOXEL_SIZE), r3(22 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-1.01), 0, 0]),
      tint: 0xb0f2e0,
    }),
    Object.freeze({
      position: local(85, 141.4, scz - 9.5),
      size: Object.freeze([r3(68 * VOXEL_SIZE), r3(22 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(1.01), 0, 0]),
      tint: 0xb0f2e0,
    }),
  ]);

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

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});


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
