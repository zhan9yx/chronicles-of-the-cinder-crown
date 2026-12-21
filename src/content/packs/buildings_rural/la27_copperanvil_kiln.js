/**
 * @file src/content/packs/buildings_rural/la27_copperanvil_kiln.js
 * Skill 15 Mastercraft standalone architecture module for LA27 Buildings Rural:
 * `c1_rural_copperanvil_kiln_t_stonehouse` (铜砧山麓炭窑T型石砌工舍 / Copperanvil Foothill Charcoal Kiln T-Junction Stonehouse).
 *
 * Copperanvil foothill T-junction heavy-ashlar stonehouse and charcoal kiln:
 * - Grounded at y = 0 on a heavy basalt-and-cobble foothill terrace plinth with stepped
 *   workshop entry stoops, stacked hardwood charcoal log racks, and iron-hooped copper-ore baskets.
 * - Perpendicular T-junction massing: a 2-level east-west heavy-ashlar workshop crossbar wing
 *   with steep slate gable roof, iron-banded hardwood doors, and deep-set stone mullion windows
 *   (`glassPanes`), intersected on the south by a projecting charcoal-burning beehive kiln wing.
 * - Stone-arched beehive charcoal kiln reinforced with forged iron and copper compression hoops
 *   and crowned by a towering chimney stack with a TRUE hollow unobstructed vertical flue from
 *   the kiln chamber straight through the chimney crown (`interiorMeta.flueChannels`, zero baked
 *   static fire or smoke voxels).
 * - Walkable workshop interior, kiln charging vestibule, upper storage loft (`interiorMeta.rooms`),
 *   and hanging leather forge-apron plus Copperanvil guild pennants (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_copperanvil_kiln_t_stonehouse';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 220; // 13.75m
const DIM_Y = 156; // 9.75m
const DIM_Z = 188; // 11.75m

export const facadePlan = Object.freeze({
  a: 20,
  b: 200,
  c: 20,
  d: 172,
  grade: 10,
  plate: 94,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const LOFT_Y = 58; // 3.625m
const PLATE_Y = facadePlan.plate; // 94 -> 5.875m
const KILN_CX = 110;
const KILN_CZ = 144;
const CHIMNEY_TOP_Y = 151; // 9.4375m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((LOFT_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - LOFT_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_stonehouse_workshop',
      name: '铜砧石砌工舍底层工坊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 194, y0: 11, y1: 55, z0: 26, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'kiln_charging_vestibule',
      name: '炭窑装料衔接廊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 144, y0: 11, y1: 55, z0: 99, z1: 124 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_timber_charcoal_loft',
      name: '二层木构木炭储料阁楼',
      floor: 2,
      floorYMeters: r3(LOFT_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 194, y0: 59, y1: 93, z0: 26, z1: 98 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'workshop_east_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 174, x1: 192, y0: FLOOR1_Y + 1, y1: LOFT_Y, z0: 32, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'workshop_south_west_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 60, y0: 11, y1: 48, z0: 98, z1: 108 }),
    }),
    Object.freeze({
      id: 'kiln_south_stoke_mouth',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(28 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 122, y0: 11, y1: 38, z0: 162, z1: 174 }),
    }),
    Object.freeze({
      id: 'workshop_rear_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 97, x1: 123, y0: 11, y1: 48, z0: 16, z1: 26 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'beehive_charcoal_kiln_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 94, x1: 126, y0: 11, y1: 44, z0: 128, z1: 160 }),
      boundsVoxels: Object.freeze({ x0: 107, x1: 113, y0: 22, y1: CHIMNEY_TOP_Y, z0: 141, z1: 147 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧山麓炭窑T型石砌工舍',
  nameZh: '铜砧山麓炭窑T型石砌工舍',
  nameEn: 'Copperanvil Foothill Charcoal Kiln T-Junction Stonehouse',
  lore: '铜砧山麓重型条石砌筑的T型炭窑工舍，南翼砖石蜂窝炭窑外箍铁铜环带并直通中空高耸石烟囱，正翼木石工坊覆板岩人字坡顶，嵌深凹石窗棂与包铁硬木门，院侧堆放硬木炭材与铜矿石筐。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  footprintW: r3(216 * VOXEL_SIZE),
  footprintD: r3(184 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(152 * VOXEL_SIZE),
  roofStyle: 't_junction_slate_gable_and_beehive_kiln',
  massingTopology: 'T_junction_stonehouse_with_beehive_kiln',
  signatureFeature: 'stone_beehive_charcoal_kiln_and_hollow_flue',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['rural', 'copperanvil', 'kiln', 'charcoal', 'stonehouse', 'T_junction']),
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

// Coarse-quantized painter keeps masonry and timber variation crisp with compact greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Deep-set Copperanvil stone mullion window with warm workshop interior glow and glazing pane
function addStoneMullionWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm lantern-lit interior window glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');
  // Deep-set carved stone mullions & iron casement bars at d = -3..-1
  stamp(uCenter, vBase, -3, uCenter, v1, -1, P.stoneLight);
  stamp(u0, vBase + Math.floor(height * 0.5), -3, u1, vBase + Math.floor(height * 0.5), -1, P.stoneLight);
  for (const offset of [-Math.floor(halfW * 0.5), Math.floor(halfW * 0.5)]) {
    stamp(uCenter + offset, vBase + 1, -3, uCenter + offset, v1 - 1, -2, P.iron, 'forged_metal');
  }

  // Heavy chamfered stone jambs, projecting drip sill & copper-studded lintel
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.stoneLight);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.stoneLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneCap);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneLight);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneLight);

  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneLight,
      joint: P.mortarJoint,
      key: P.copper,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.stoneCap);
    stamp(u0 - 2, v1 + 1, 3, u0 - 1, v1 + 2, 3, P.copper, 'forged_metal');
    stamp(u1 + 1, v1 + 1, 3, u1 + 2, v1 + 2, 3, P.copper, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a2,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const len = Math.floor((y - y0) / 5) % 2 === 0 ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneLight);
  }
}

function addCopperBeltCourse(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneLight);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.stoneCap);
  for (let u = u0 + 4; u <= u1 - 4; u += 8) {
    stamp(u, y + 2, 3, u + 1, y + 3, 4, P.copper, 'forged_metal');
  }
}

function addHardwoodLogStack(g, x0, z0, lenX, rowsZ, tiersY, P) {
  // Timber end-posts cradling stacked seasoned hardwood charcoal logs
  clampBox(g, x0 - 2, FLOOR1_Y + 1, z0, x0 - 1, FLOOR1_Y + tiersY * 3 + 4, z0 + rowsZ * 3, P.timberDarkFlat);
  clampBox(g, x0 + lenX + 1, FLOOR1_Y + 1, z0, x0 + lenX + 2, FLOOR1_Y + tiersY * 3 + 4, z0 + rowsZ * 3, P.timberDarkFlat);
  // Sloped mini plank shelter cap over the log rack
  clampBox(g, x0 - 3, FLOOR1_Y + tiersY * 3 + 4, z0 - 1, x0 + lenX + 3, FLOOR1_Y + tiersY * 3 + 5, z0 + rowsZ * 3 + 1, P.slateRoof);
  for (let t = 0; t < tiersY; t += 1) {
    const ly = FLOOR1_Y + 1 + t * 3;
    for (let r = 0; r < rowsZ; r += 1) {
      const lz = z0 + 1 + r * 3;
      const col = (t + r) % 2 === 0 ? P.hardwoodLog : P.charcoalLog;
      clampBox(g, x0, ly, lz, x0 + lenX, ly + 1, lz + 1, col);
      // Light end-grain cut faces
      clampBox(g, x0, ly, lz, x0, ly + 1, lz + 1, P.logEndGrain);
      clampBox(g, x0 + lenX, ly, lz, x0 + lenX, ly + 1, lz + 1, P.logEndGrain);
    }
  }
}

function addCopperOreBasket(g, cx, cz, P) {
  // Woven hardwood & iron-hooped basket brimming with malachite-green and burnished copper ore
  clampBox(g, cx - 5, FLOOR1_Y + 1, cz - 5, cx + 5, FLOOR1_Y + 10, cz + 5, P.basketWood);
  clampBox(g, cx - 6, FLOOR1_Y + 3, cz - 6, cx + 6, FLOOR1_Y + 4, cz + 6, P.iron, 'forged_metal');
  clampBox(g, cx - 6, FLOOR1_Y + 8, cz - 6, cx + 6, FLOOR1_Y + 9, cz + 6, P.iron, 'forged_metal');
  // Heaped ore chunks rising above the rim
  clampBox(g, cx - 4, FLOOR1_Y + 10, cz - 4, cx + 4, FLOOR1_Y + 13, cz + 4, P.oreRock);
  clampBox(g, cx - 3, FLOOR1_Y + 12, cz - 2, cx - 1, FLOOR1_Y + 15, cz + 1, P.oreMalachite);
  clampBox(g, cx + 1, FLOOR1_Y + 12, cz - 3, cx + 3, FLOOR1_Y + 15, cz, P.copperBright, 'forged_metal');
  clampBox(g, cx - 1, FLOOR1_Y + 13, cz + 1, cx + 2, FLOOR1_Y + 15, cz + 3, P.oreMalachite);
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    terraceDark: 0x474a4f,
    plinthStone: coarsePaint('ashlar', 0x5c6168, 8),
    cobbleYard: 0x77797d,
    wallAshlar: coarsePaint('ashlar', 0x7d8084, 6),
    wallDark: coarsePaint('ashlar', 0x5e6268, 6),
    stoneLight: 0x9fa3a8,
    stoneCap: 0xb9bdc2,
    mortarJoint: 0x45494e,
    kilnBrick: 0x7a5748,
    kilnDark: 0x5a4036,
    kilnSoot: 0x353331,
    ashBed: 0x4f4e4c,
    timberDark: coarsePaint('timber', 0x4e3625, 4),
    timberDarkFlat: 0x4e3625,
    timberWarm: coarsePaint('timber', 0x7b563a, 4),
    timberPlank: coarsePaint('timber', 0x8f6746, 8),
    hardwoodLog: 0x61442e,
    charcoalLog: 0x2f2d2b,
    logEndGrain: 0xa8845c,
    basketWood: 0x997044,
    slateRoof: 0x444d57,
    slateAlt: 0x56606b,
    slateRidge: 0x343b43,
    iron: 0x323840,
    copper: 0xb8733d,
    copperBright: 0xd99455,
    oreRock: 0x585c61,
    oreMalachite: 0x3b8a6b,
    windowGlow: 0xffd880,
    apronLeather: 0x6e4328,
    guildBanner: 0x9e3d28,
    guildTrim: 0x2f536e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOOTHILL TERRACE PLINTH & WORKYARD APRON (y = 0..10)
  // =========================================================================
  // Full grounded base slab at y = 0..3 (occupied x = 2..217, z = 2..185)
  clampBox(g, 2, 0, 2, 217, 3, 185, P.terraceDark);
  // Stepped foothill masonry terrace under both T-junction wings
  clampBox(g, 10, 4, 10, 210, 7, 114, P.plinthStone);
  clampBox(g, 14, 8, 14, 206, grade, 110, P.cobbleYard);
  // South kiln & workyard terrace apron (z = 110..182)
  clampBox(g, 14, 4, 110, 206, 7, 180, P.plinthStone);
  clampBox(g, 18, 8, 110, 202, grade, 178, P.cobbleYard);
  // Stepped stone yard retaining curbs along perimeter
  clampBox(g, 14, 8, 178, 206, 11, 182, P.stoneLight);
  clampBox(g, 64, 4, 178, 156, 10, 185, P.plinthStone);
  clampBox(g, 92, 4, 180, 128, 7, 185, P.stoneCap);

  // =========================================================================
  // 2. MAIN EAST-WEST WORKSHOP CROSSBAR WING (x = 20..200, z = 20..104, y = 10..94)
  // =========================================================================
  const WX0 = a; // 20
  const WX1 = b; // 200
  const WZ0 = c; // 20
  const WZ1 = 104;

  clampBox(g, WX0, grade, WZ0, WX1, plate, WZ1, P.wallAshlar);
  // Carve 1F & 2F walkable workshop interiors
  g.clearBox(WX0 + 6, grade + 1, WZ0 + 6, WX1 - 6, LOFT_Y - 3, WZ1 - 6);
  g.clearBox(WX0 + 6, LOFT_Y + 1, WZ0 + 6, WX1 - 6, plate - 1, WZ1 - 6);
  // 2F structural timber loft floor slab & heavy ceiling beams
  clampBox(g, WX0 + 6, LOFT_Y - 2, WZ0 + 6, WX1 - 6, LOFT_Y, WZ1 - 6, P.timberPlank);
  for (let bx = WX0 + 22; bx <= WX1 - 22; bx += 22) {
    clampBox(g, bx - 1, LOFT_Y - 4, WZ0 + 6, bx + 1, LOFT_Y - 2, WZ1 - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, WZ0 + 6, bx + 1, plate - 1, WZ1 - 6, P.timberDarkFlat);
  }
  // Interior timber stair on east workshop wall (x = 174..192, z = 32..82)
  g.clearBox(174, LOFT_Y - 2, 32, 192, LOFT_Y + 1, 78);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 176, FLOOR1_Y + 1, sz - 1, 192, sy, sz, P.timberWarm);
  }
  // Interior stone workbench & Copperanvil iron anvil inside 1F workshop
  clampBox(g, 34, grade + 1, 46, 62, grade + 10, 62, P.timberDarkFlat);
  clampBox(g, 134, grade + 1, 52, 146, grade + 7, 64, P.plinthStone);
  clampBox(g, 136, grade + 8, 55, 144, grade + 12, 61, P.iron, 'forged_metal');
  clampBox(g, 134, grade + 12, 56, 146, grade + 14, 60, P.copper, 'forged_metal');

  // =========================================================================
  // 3. PERPENDICULAR SOUTH CHARCOAL BEEHIVE KILN WING (x = 68..152, z = 104..172)
  // =========================================================================
  const KX0 = 68;
  const KX1 = 152;
  const KZ0 = 104;
  const KZ1 = 128;

  // Kiln charging vestibule connecting main workshop to beehive kiln (z = 104..128)
  clampBox(g, KX0, grade, KZ0, KX1, 86, KZ1, P.wallAshlar);
  g.clearBox(KX0 + 8, grade + 1, KZ0 - 6, KX1 - 8, 55, KZ1 - 4);

  // Monumental Stone-Arched Beehive Charcoal Kiln Dome (centered at x = 110, z = 144, y = 10..94)
  for (let y = grade; y <= 94; y += 1) {
    // Stepped domed beehive profile tapering smoothly from R = 36 at y = 10 to R = 14 at y = 94
    const yCourse = Math.floor((y - grade) / 3) * 3;
    const t = Math.max(0, yCourse / (94 - grade));
    const outerR = Math.round(36 - 22 * Math.pow(t, 1.35));
    const innerR = Math.max(4, outerR - 8);
    const isHoop = y === 24 || y === 38 || y === 52 || y === 66 || y === 80;
    const isCopperBand = y === 38 || y === 66;
    for (let dz = -outerR - 2; dz <= outerR + 2; dz += 1) {
      for (let dx = -outerR - 2; dx <= outerR + 2; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (isHoop && dist >= outerR - 1 && dist <= outerR + 2) {
          clampBox(
            g,
            KILN_CX + dx,
            y,
            KILN_CZ + dz,
            KILN_CX + dx,
            y + 1,
            KILN_CZ + dz,
            isCopperBand ? P.copper : P.iron,
            'forged_metal'
          );
          continue;
        }
        if (dist <= outerR && dist >= innerR) {
          const col = y < 22 ? P.plinthStone : y % 7 === 0 ? P.kilnDark : P.kilnBrick;
          g.set(KILN_CX + dx, y, KILN_CZ + dz, typeof col === 'function' ? col(KILN_CX + dx, y, KILN_CZ + dz) : col, 1);
        }
      }
    }
  }
  // Cold dark charcoal-ash floor inside kiln chamber (ZERO static fire or smoke!)
  clampBox(g, KILN_CX - 26, grade, KILN_CZ - 26, KILN_CX + 26, grade, KILN_CZ + 26, P.ashBed);

  // Four heavy battered stone kiln buttress piers anchoring the beehive dome (NW, NE, SW, SE)
  for (const [bx, bz] of [
    [76, 130],
    [144, 130],
    [82, 166],
    [138, 166],
  ]) {
    clampBox(g, bx - 7, grade, bz - 7, bx + 7, 36, bz + 7, P.wallDark);
    clampBox(g, bx - 8, 37, bz - 8, bx + 8, 38, bz + 8, P.stoneCap);
    clampBox(g, bx - 5, 39, bz - 5, bx + 5, 62, bz + 5, P.wallAshlar);
    clampBox(g, bx - 6, 63, bz - 6, bx + 6, 64, bz + 6, P.stoneCap);
    clampBox(g, bx - 3, 65, bz - 3, bx + 3, 76, bz + 3, P.stoneLight);
  }

  // Projecting South Kiln Stoke-Mouth Portal (x = 92..128, z = 166..176, y = 10..48)
  clampBox(g, 92, grade, 162, 128, 48, 172, P.wallAshlar);
  g.clearBox(98, grade + 1, 152, 122, 38, 175);
  const fKilnFront = wallFrame(g, 'front', 172);
  archRing(fKilnFront, {
    center: KILN_CX,
    spring: 26,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  fKilnFront(93, grade + 1, -2, 97, 32, 3, P.stoneLight);
  fKilnFront(123, grade + 1, -2, 127, 32, 3, P.stoneLight);
  fKilnFront(91, 46, 0, 129, 48, 4, P.stoneCap);
  // Heavy iron-banded kiln stoke door swung open on east jamb
  clampBox(g, 123, grade + 1, 171, 125, 34, 181, P.iron, 'forged_metal');
  clampBox(g, 122, 18, 172, 126, 20, 180, P.copper, 'forged_metal');
  clampBox(g, 122, 28, 172, 126, 30, 180, P.copper, 'forged_metal');

  // Towering Kiln Chimney Stack rising from beehive crown (y = 92..151) with TRUE HOLLOW FLUE
  clampBox(g, KILN_CX - 11, 90, KILN_CZ - 11, KILN_CX + 11, 118, KILN_CZ + 11, P.kilnBrick);
  clampBox(g, KILN_CX - 9, 119, KILN_CZ - 9, KILN_CX + 9, 145, KILN_CZ + 9, P.wallAshlar);
  // Copper compression collars & corbelled stone chimney crown
  for (const cy of [96, 118, 134]) {
    clampBox(g, KILN_CX - 11, cy, KILN_CZ - 11, KILN_CX + 11, cy + 2, KILN_CZ + 11, P.copper, 'forged_metal');
  }
  clampBox(g, KILN_CX - 11, 146, KILN_CZ - 11, KILN_CX + 11, 148, KILN_CZ + 11, P.stoneCap);
  clampBox(g, KILN_CX - 10, 149, KILN_CZ - 10, KILN_CX + 10, CHIMNEY_TOP_Y, KILN_CZ + 10, P.kilnSoot);
  // Carve TRUE unobstructed hollow vertical flue straight through beehive crown & chimney cap
  g.clearBox(KILN_CX - 3, 22, KILN_CZ - 3, KILN_CX + 3, CHIMNEY_TOP_Y + 4, KILN_CZ + 3);

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF, DOORS & MULLION WINDOWS
  // =========================================================================
  const fMainFront = wallFrame(g, 'front', WZ1);
  const fMainRear = wallFrame(g, 'rear', WZ0);
  const fMainLeft = wallFrame(g, 'left', WX0);
  const fMainRight = wallFrame(g, 'right', WX1);
  const fStemLeft = wallFrame(g, 'left', KX0);
  const fStemRight = wallFrame(g, 'right', KX1);

  for (const [stamp, u0, u1] of [
    [fMainFront, WX0, WX1],
    [fMainRear, WX0, WX1],
    [fMainLeft, WZ0, WZ1],
    [fMainRight, WZ0, WZ1],
  ]) {
    stamp(u0, grade, 1, u1, grade + 4, 2, P.plinthStone);
    addCopperBeltCourse(stamp, u0, u1, grade + 4, P);
    addCopperBeltCourse(stamp, u0, u1, LOFT_Y - 4, P);
    addCopperBeltCourse(stamp, u0, u1, plate - 5, P);
    addCornerQuoins(stamp, u0, 1, grade + 9, plate - 6, P);
    addCornerQuoins(stamp, u1, -1, grade + 9, plate - 6, P);
  }

  // --- FRONT (SOUTH) WORKSHOP WINGS FLANKING THE KILN STEM ---
  for (const px of [28, 66, 154, 192]) {
    steppedPier(fMainFront, { center: px, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fMainFront, { center: px, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  // Iron-banded hardwood workshop door on southwest wing (x = 36..60, y = 11..48)
  g.clearBox(36, grade + 1, WZ1 - 6, 60, 48, WZ1 + 4);
  archRing(fMainFront, {
    center: 48,
    spring: 36,
    radius: 12,
    thickness: 3,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  // Half-open iron-banded hardwood door leaf inside doorway
  clampBox(g, 37, grade + 1, WZ1 - 16, 39, 44, WZ1 - 2, P.timberDark);
  clampBox(g, 36, 20, WZ1 - 15, 40, 22, WZ1 - 3, P.iron, 'forged_metal');
  clampBox(g, 36, 35, WZ1 - 15, 40, 37, WZ1 - 3, P.iron, 'forged_metal');
  // Deep-set mullion windows on flanking front wings (1F east + 2F west & east)
  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 174, 22, 8, 24, P, glassSpecs);
  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 48, 64, 7, 20, P, glassSpecs);
  addStoneMullionWindow(g, fMainFront, 'front', WZ1, 174, 64, 8, 20, P, glassSpecs);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 92, 128, 154, 192]) {
    steppedPier(fMainRear, { center: px, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    steppedPier(fMainRear, { center: px, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
  }
  // Rear delivery portal (x = 97..123, y = 11..48)
  g.clearBox(97, grade + 1, WZ0 - 4, 123, 48, WZ0 + 6);
  archRing(fMainRear, {
    center: 110,
    spring: 35,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: P.stoneLight,
    joint: P.mortarJoint,
    key: P.copper,
  });
  for (const wx of [47, 173]) {
    addStoneMullionWindow(g, fMainRear, 'rear', WZ0, wx, 22, 8, 24, P, glassSpecs);
    addStoneMullionWindow(g, fMainRear, 'rear', WZ0, wx, 64, 8, 20, P, glassSpecs);
  }
  addStoneMullionWindow(g, fMainRear, 'rear', WZ0, 110, 64, 8, 20, P, glassSpecs);

  // --- LEFT (WEST) & RIGHT (EAST) FACADES (WORKSHOP GABLES + KILN STEM FLANKS) ---
  for (const [stamp, face, plane] of [
    [fMainLeft, 'left', WX0],
    [fMainRight, 'right', WX1],
  ]) {
    for (const pz of [28, 62, 96]) {
      steppedPier(stamp, { center: pz, base: grade, spring: 53, half: 3, stone: P.stoneLight, trim: P.stoneCap });
      steppedPier(stamp, { center: pz, base: 59, spring: 88, half: 3, stone: P.stoneLight, trim: P.stoneCap });
    }
    addStoneMullionWindow(g, stamp, face, plane, 45, 22, 7, 24, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 79, 22, 7, 24, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 45, 64, 7, 20, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 79, 64, 7, 20, P, glassSpecs);
  }
  // Kiln stem side flanks (z = 104..128) relief piers & small vent windows
  for (const [stamp, face, plane] of [
    [fStemLeft, 'left', KX0],
    [fStemRight, 'right', KX1],
  ]) {
    addCopperBeltCourse(stamp, KZ0, KZ1, LOFT_Y - 4, P);
    addStoneMullionWindow(g, stamp, face, plane, 116, 24, 5, 18, P, glassSpecs);
    addStoneMullionWindow(g, stamp, face, plane, 116, 62, 5, 16, P, glassSpecs);
  }

  // =========================================================================
  // 5. T-JUNCTION SLATE PITCHED GABLE ROOFS (y = 86..136)
  // =========================================================================
  const midZ = Math.round((WZ0 + WZ1) * 0.5); // 62
  const halfZ = (WZ1 - WZ0) * 0.5 + 8; // 50
  const mainRise = 39; // peaks at y = 94 + 39 = 133

  // Solid West & East gable end masonry triangles
  for (let z = WZ0; z <= WZ1; z += 1) {
    const t = Math.abs(z - midZ) / ((WZ1 - WZ0) * 0.5);
    const gh = plate + Math.round((mainRise - 2) * Math.max(0, 1 - t));
    clampBox(g, WX0, plate, z, WX0 + 5, gh, z, P.wallAshlar);
    clampBox(g, WX1 - 5, plate, z, WX1, gh, z, P.wallAshlar);
  }
  // Gable attic lancet windows on West & East gable peaks
  addStoneMullionWindow(g, fMainLeft, 'left', WX0, midZ, 98, 6, 16, P, glassSpecs);
  addStoneMullionWindow(g, fMainRight, 'right', WX1, midZ, 98, 6, 16, P, glassSpecs);

  // Main East-West slate pitched gable roof (x = 12..208, z = 12..112)
  for (let x = WX0 - 8; x <= WX1 + 8; x += 1) {
    for (let z = WZ0 - 8; z <= WZ1 + 8; z += 1) {
      const v = Math.abs(z - midZ) / halfZ;
      if (v > 1.01) continue;
      const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate - 1, h - 2), z, x, h + rib, z, rib ? P.slateRoof : P.slateAlt);
    }
  }
  // Copper-riveted slate ridge spine on main gable roof (y = 133..137)
  clampBox(g, WX0 - 8, plate + mainRise, midZ - 2, WX1 + 8, plate + mainRise + 2, midZ + 2, P.slateRidge);
  clampBox(g, WX0 - 6, plate + mainRise + 3, midZ - 1, WX1 + 6, plate + mainRise + 3, midZ + 1, P.copper, 'forged_metal');

  // Perpendicular South T-Junction Stem Gable Roof (x = 62..158, z = 62..130, y = 86..120)
  const stemHalfX = (KX1 - KX0) * 0.5 + 6; // 48
  const stemRise = 33; // peaks at y = 86 + 33 = 119
  for (let z = midZ; z <= KZ1 + 2; z += 1) {
    for (let x = KX0 - 6; x <= KX1 + 6; x += 1) {
      const u = Math.abs(x - KILN_CX) / stemHalfX;
      if (u > 1.01) continue;
      const h = 86 + Math.round(stemRise * Math.max(0, 1 - u));
      const rib = Math.floor(z / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(85, h - 2), z, x, h + rib, z, rib ? P.slateRoof : P.slateAlt);
    }
  }
  clampBox(g, KILN_CX - 2, 86 + stemRise, midZ, KILN_CX + 2, 86 + stemRise + 2, KZ1 + 2, P.slateRidge);
  clampBox(g, KILN_CX - 1, 86 + stemRise + 3, midZ + 4, KILN_CX + 1, 86 + stemRise + 3, KZ1 + 1, P.copper, 'forged_metal');

  // =========================================================================
  // 6. STACKED HARDWOOD CHARCOAL LOGS, COPPER-ORE BASKETS & CLOTH PARTS
  // =========================================================================
  // Stacked hardwood charcoal log racks in both southwest & southeast workyard bays
  addHardwoodLogStack(g, 24, 128, 30, 4, 4, P);
  addHardwoodLogStack(g, 162, 126, 30, 4, 4, P);

  // Iron-hooped copper-ore baskets brimming with malachite & copper ore
  addCopperOreBasket(g, 28, 162, P);
  addCopperOreBasket(g, 46, 166, P);
  addCopperOreBasket(g, 174, 162, P);
  addCopperOreBasket(g, 190, 152, P);

  // Wrought-iron forge-apron rack beside southwest workshop entrance (x = 26, z = 112)
  clampBox(g, 24, grade + 1, 111, 24, grade + 20, 113, P.iron, 'forged_metal');
  clampBox(g, 34, grade + 1, 111, 34, grade + 20, 113, P.iron, 'forged_metal');
  clampBox(g, 23, grade + 19, 111, 35, grade + 20, 113, P.copper, 'forged_metal');

  // Hanging leather forge-apron + Copperanvil guild cloth pennants (`clothParts`)
  clothSpecs.push(
    {
      pos: [29, grade + 13, 112.5],
      size: [0.52, 0.78],
      tint: P.apronLeather,
      pin: 'top',
      amplitude: 0.035,
    },
    {
      pos: [158, 76, 116],
      size: [0.56, 1.15],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.guildBanner,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      pos: [62, 76, 116],
      size: [0.56, 1.15],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.guildTrim,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // Final re-assertion of TRUE unobstructed hollow beehive kiln flue & walkable portals
  g.clearBox(KILN_CX - 3, 22, KILN_CZ - 3, KILN_CX + 3, CHIMNEY_TOP_Y + 4, KILN_CZ + 3);
  g.clearBox(36, grade + 1, WZ1 - 6, 60, 48, WZ1 + 4);
  g.clearBox(97, grade + 1, WZ0 - 4, 123, 48, WZ0 + 6);
  g.clearBox(98, grade + 1, 152, 122, 38, 175);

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
        phase: r3(idx * 0.77),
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.5},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.6},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.5},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4175,"y":0,"z":-0.1125},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4175,"y":0,"z":-0.8625},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4175,"y":0,"z":-0.1125},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4175,"y":0,"z":-0.335},"yaw":3.1416},"contactLocal":{"position":{"x":1.4175,"y":0,"z":-1.035},"yaw":3.1416},"exitLocal":{"position":{"x":1.4175,"y":0,"z":-0.335},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.6]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4175,0,-0.8625],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4175,0,-1.035],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.3,10.3,12.3],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.8728,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.4624,"z":0,"hx":2.6676,"hz":4.37,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.7076,"z":0,"hx":2.4224,"hz":4.37,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.1286,0,0],[1.4964,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.4624,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.7076,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.8728,"z":0,"hx":2.2572,"hz":4.37,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.2972,"z":0,"hx":2.8328,"hz":4.37,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.7442,0,0],[0.8808,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.8728,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.2972,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
