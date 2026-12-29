/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_appraisal_hall.js
 * Standalone Skill 15 Mastercraft building module for LA07 (pack_c6_guild_and_frontier_halls):
 * c6_guild_appraisal_counter_hall (鉴定柜台厅 / Relic Appraisal Counter Hall).
 *
 * Architectural specification:
 * - Footprint ~12.0m x 9.6m, height ~10.8m at 1/16m (0.0625m) micro-voxel resolution.
 * - Grounded dressed stone plinth (y = 0..8) with water-table molding and moss base accents.
 * - Two-story stone-and-timber jettied massing: rusticated ashlar ground story with
 *   stepped piers and projecting brass-grilled assay bay windows, jettied half-timbered
 *   second story with arched gallery windows, and pitched blue-slate pavilion roof.
 * - Tall central clerestory lantern skylight well illuminating the two-story interior.
 * - Recessed arched stone main portal with sculpted brass balance-scale crest and guild pennants.
 * - Rear iron-bound stone relic vault wing with reinforced vault door and lockboxes.
 * - East stone assay furnace hearth rising into a true continuous hollow flue channel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_appraisal_counter_hall';

const VOXEL_SIZE = 1 / 16; // 0.0625m exact ceiling for building category
const DIM_X = 200;
const DIM_Y = 178;
const DIM_Z = 162;

export const facadePlan = Object.freeze({
  a: 12,
  b: 188,
  c: 18,
  d: 142,
  grade: 8,
  plate: 122,
});

const MID_X = 100;
const MID_Z = 80;
const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m
const FLOOR2_Y = 66; // 4.125m

// Central lightwell opening in 2nd-floor scholar gallery (directly under clerestory lantern)
const WELL_X0 = 66;
const WELL_X1 = 134;
const WELL_Z0 = 62;
const WELL_Z1 = 104;

// Rear iron-bound relic vault bounds
const VAULT_X0 = 68;
const VAULT_X1 = 132;
const VAULT_Z0 = 6;
const VAULT_Z1 = 52;

// East assay furnace hearth & continuous hollow flue bounds
const FLUE_SHAFT = Object.freeze({
  x0: 186,
  x1: 189,
  y0: 18,
  y1: 162,
  z0: 52,
  z1: 56,
});

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 3 - FLOOR1_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_appraisal_hall',
      name: '一层采光鉴定大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 182, y0: 9, y1: 62, z0: 54, z1: 136 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_rear_relic_vault',
      name: '后室铁门古物库',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 74, x1: 126, y0: 9, y1: 58, z0: 12, z1: 49 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_scholar_gallery',
      name: '二层学者采光回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 182, y0: 67, y1: 120, z0: 24, z1: 136 }),
      lightwellVoidVoxels: Object.freeze({ x0: WELL_X0, x1: WELL_X1, z0: WELL_Z0, z1: WELL_Z1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_west_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 20, x1: 46, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 26, z1: 72 }),
      direction: 'north_then_east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VOXEL_SIZE), // 2.75m >= 2.5m
      clearHeightMeters: r3(54 * VOXEL_SIZE), // 3.375m >= 3.2m
      boundsVoxels: Object.freeze({ x0: 78, x1: 121, y0: 9, y1: 62, z0: 136, z1: 156 }),
    }),
    Object.freeze({
      id: 'rear_vault_iron_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE), // 1.50m
      clearHeightMeters: r3(38 * VOXEL_SIZE), // 2.375m
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 9, y1: 46, z0: 49, z1: 55 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'east_assay_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 174, x1: 186, y0: 9, y1: 28, z0: 48, z1: 60 }),
      shaftBoundsVoxels: FLUE_SHAFT,
      hollow: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '鉴定柜台厅',
  nameEn: 'Relic Appraisal Counter Hall',
  lore:
    '装有高窗采光井与黄铜天平柜台的石木厅堂，老鉴定师戴着单片放大镜查验迷宫矿石成色，后室铁柜锁着未定级古物。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_appraisal_hall',
  windowStyle: 'arched_brass',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 2,
  roofStyle: 'skylight_pavilion',
  massingTopology: 'jettied_upper',
  signatureFeature: 'appraisal_skylight',
  footprintW: 12.0,
  footprintD: 9.6,
  heightM: 10.8,
  doorClearWidthM: 2.75,
  doorClearHeightM: 3.375,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'adventurer_guild', 'appraisal', 'sub_profession']),
});

function buildPalette() {
  const base = {
    foundation: 0x4f545e,
    foundationAlt: 0x3d414a,
    mossPlinth: 0x4b5c52,
    quoin: 0x7d8391,
    quoinLight: 0x979eab,
    wallPrimary: 0xd9d4c7,
    wallSecondary: 0xbdb6a6,
    wallWarm: 0xcbc3b2,
    wallShadow: 0x8f887a,
    plasterWarm: 0xe4decb,
    plasterShade: 0xcfc7b4,
    timberDark: 0x4f3b2b,
    timberMid: 0x6e4e32,
    timberLight: 0x8f6b47,
    floorA: 0xa89b87,
    floorB: 0x807462,
    threshold: 0x8c7248,
    shutter: 0x374c5e,
    shutterLight: 0x4a657a,
    awningNavy: 0x2f4d69,
    awningCream: 0xe6decb,
    lanternGlow: 0xffca57,
    emberGlow: 0xff7b29,
    foliageGreen: 0x497852,
    foliageDark: 0x2f5236,
    brassBright: 0xe0b24c,
    brassAntique: 0xa8894c,
    brassDark: 0x7a6234,
    roofMain: 0x3f4a5c,
    roofAlt: 0x505e73,
    roofDeep: 0x2d3544,
    iron: 0x2a2e36,
    ironLight: 0x464c59,
    vaultStone: 0x616773,
    parchment: 0xeee4c8,
    relicRuby: 0xb83838,
    relicSapphire: 0x3b7ec2,
    relicEmerald: 0x3c9c6b,
    bookCrimson: 0x7d2924,
    bookIndigo: 0x2b3e5e,
    glassTint: 0x82c4d9,
  };

  // Quantized course-based stone painter for crisp ashlar and low greedy-mesh vertex count
  const ashlarShades = [base.wallPrimary, base.wallWarm, base.wallSecondary, base.plasterShade];
  const wallAshlar = (x, y, z) => {
    const course = Math.floor(y / 10);
    if (y % 10 === 0) return base.wallShadow;
    const block = Math.floor((x + z + (course % 2) * 9) / 20);
    return ashlarShades[((block * 3 + course * 5) % 4 + 4) % 4];
  };

  const plinthShades = [base.foundation, base.foundationAlt, base.vaultStone];
  const plinthStone = (x, y, z) => {
    if (y <= 2 && ((x + z) % 13 === 0 || (x * 3 + z) % 19 === 0)) return base.mossPlinth;
    const course = Math.floor(y / 4);
    const blk = Math.floor((x + z + (course % 2) * 7) / 14);
    return plinthShades[((blk + course) % 3 + 3) % 3];
  };

  const roofShades = [base.roofMain, base.roofAlt, base.roofDeep];
  const roofSlate = (x, y, z) => {
    const row = Math.floor(y / 4);
    const col = Math.floor((x + z + (row % 2) * 5) / 10);
    return roofShades[((col + row * 2) % 3 + 3) % 3];
  };

  const floorCheck = (x, y, z) => {
    const tx = Math.floor(x / 8);
    const tz = Math.floor(z / 8);
    if (x % 8 === 0 || z % 8 === 0) return base.foundationAlt;
    return (tx + tz) % 2 === 0 ? base.floorA : base.floorB;
  };

  const oakPlank = (x, y, z) => {
    const lane = Math.floor(x / 6);
    if (x % 6 === 0) return base.timberDark;
    return lane % 2 === 0 ? base.timberMid : base.timberLight;
  };

  return {
    ...base,
    wallAshlar,
    plinthStone,
    roofSlate,
    floorCheck,
    oakPlank,
    ashlarDetail: paint('ashlar', base.quoin),
    timberGrain: paint('timber', base.timberMid),
    brassMetal: paint('metal', base.brassBright),
    plasterCoat: paint('plaster', base.plasterWarm),
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

/**
 * Carves a recessed arched brass-grilled assay window bay on any wall face.
 * Adds projecting stone sill, side jambs, archRing voussoirs, brass security grille,
 * optional timber shutters, and registers a translucent glassPane entry.
 */
function buildAssayWindow(g, glassSpecs, {
  face,
  plane,
  uCenter,
  yBottom,
  halfW,
  rectH,
  wallThick,
  P,
  projectingBay = false,
  shutters = false,
  tint = 0x82c4d9,
}) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Helper to clear interior-to-exterior opening in local wall coordinates
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(
      Math.min(p0[0], p1[0]),
      Math.min(p0[1], p1[1]),
      Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]),
      Math.max(p0[1], p1[1]),
      Math.max(p0[2], p1[2])
    );
  };

  const spring = yBottom + rectH;
  const archR = halfW;

  // Clear rectangular lower window + semicircular arch opening
  clearLocal(uCenter - halfW, yBottom, -wallThick, uCenter + halfW, spring, projectingBay ? 4 : 2);
  for (let du = -archR; du <= archR; du += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, archR * archR - du * du)));
    if (h > 0) {
      clearLocal(uCenter + du, spring, -wallThick, uCenter + du, spring + h, projectingBay ? 4 : 2);
    }
  }

  // Projecting bay box cheeks and corbelled apron if projectingBay
  const outD = projectingBay ? 4 : 1;
  if (projectingBay) {
    // Corbelled stone apron beneath bay
    stamp(uCenter - halfW - 3, yBottom - 5, 1, uCenter + halfW + 3, yBottom - 4, 2, P.quoin);
    stamp(uCenter - halfW - 4, yBottom - 3, 1, uCenter + halfW + 4, yBottom - 1, 5, P.quoinLight);
    // Bay side cheeks
    for (const s of [-1, 1]) {
      stamp(
        uCenter + s * (halfW + 1),
        yBottom,
        0,
        uCenter + s * (halfW + 3),
        spring + 2,
        outD,
        P.quoin
      );
      stamp(
        uCenter + s * (halfW + 1),
        yBottom,
        outD,
        uCenter + s * (halfW + 2),
        spring + 1,
        outD + 1,
        P.timberDark
      );
    }
    // Bay pent hood cap
    stamp(
      uCenter - halfW - 4,
      spring + archR + 3,
      1,
      uCenter + halfW + 4,
      spring + archR + 5,
      outD + 2,
      P.roofMain
    );
    stamp(
      uCenter - halfW - 3,
      spring + archR + 6,
      1,
      uCenter + halfW + 3,
      spring + archR + 7,
      outD,
      P.brassAntique,
      'forged_metal'
    );
  } else {
    // Molded stone sill + corbel lugs
    stamp(uCenter - halfW - 3, yBottom - 3, 0, uCenter + halfW + 3, yBottom - 1, 3, P.quoinLight);
    stamp(uCenter - halfW - 2, yBottom - 5, 1, uCenter - halfW, yBottom - 4, 2, P.quoin);
    stamp(uCenter + halfW, yBottom - 5, 1, uCenter + halfW + 2, yBottom - 4, 2, P.quoin);
    // Moulded stone jambs
    for (const s of [-1, 1]) {
      stamp(
        uCenter + s * (halfW + 1),
        yBottom,
        -1,
        uCenter + s * (halfW + 2),
        spring,
        2,
        P.quoin
      );
    }
  }

  // Arched stone voussoir ring around window crown
  archRing(stamp, {
    center: uCenter,
    spring,
    radius: archR,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.wallShadow,
    key: P.brassAntique,
  });

  // Brass security grille & mullions (signature assay hall detail)
  const grilleD = projectingBay ? 2 : 0;
  // Vertical brass bars
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    const topH = Math.floor(Math.sqrt(Math.max(0, archR * archR - du * du)));
    stamp(
      uCenter + du,
      yBottom,
      grilleD,
      uCenter + du,
      spring + Math.max(0, topH - 1),
      grilleD,
      P.brassBright,
      'forged_metal'
    );
  }
  // Horizontal brass transoms
  for (const vy of [yBottom + Math.floor(rectH * 0.45), spring]) {
    stamp(uCenter - halfW, vy, grilleD, uCenter + halfW, vy, grilleD + 1, P.brassAntique, 'forged_metal');
  }
  // Central iron security crossbar
  stamp(
    uCenter - halfW,
    yBottom + Math.floor(rectH * 0.22),
    grilleD + 1,
    uCenter + halfW,
    yBottom + Math.floor(rectH * 0.22),
    grilleD + 1,
    P.iron,
    'forged_metal'
  );

  // Optional carved wooden shutters flanking the window
  if (shutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 8 : uCenter + halfW + 3;
      const su1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 8;
      stamp(su0, yBottom, 1, su1, spring, 2, P.shutter);
      // Louver slats + iron strap hinges
      for (let ly = yBottom + 3; ly <= spring - 2; ly += 4) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 2, P.shutterLight);
      }
      stamp(su0, yBottom + 4, 2, su1, yBottom + 5, 3, P.iron, 'forged_metal');
      stamp(su0, spring - 5, 2, su1, spring - 4, 3, P.iron, 'forged_metal');
    }
  }

  // Register translucent glass pane recessed behind the brass grille
  const totalH = rectH + Math.round(archR * 0.72);
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: yBottom + totalH * 0.5,
    d: grilleD - 1.5,
    size: [r3(halfW * 2 * VOXEL_SIZE), r3(totalH * VOXEL_SIZE)],
    tint,
  });
}

/**
 * Stamps a wrought-iron wall lantern with warm glowing glass core.
 */
function buildWallLantern(g, face, plane, u, y, dOut, P) {
  const stamp = wallFrame(g, face, plane);
  // Wall backplate & bracket arm
  stamp(u - 1, y - 2, 1, u + 1, y + 6, 2, P.iron, 'forged_metal');
  stamp(u, y + 5, 2, u, y + 6, dOut + 2, P.iron, 'forged_metal');
  stamp(u, y + 3, 2, u, y + 4, dOut, P.iron, 'forged_metal');
  // Lantern hood & base
  stamp(u - 2, y + 2, dOut, u + 2, y + 3, dOut + 4, P.brassDark, 'forged_metal');
  stamp(u - 1, y + 4, dOut + 1, u + 1, y + 4, dOut + 3, P.brassAntique, 'forged_metal');
  stamp(u - 2, y - 3, dOut, u + 2, y - 2, dOut + 4, P.iron, 'forged_metal');
  // Glowing lantern glass
  stamp(u - 1, y - 1, dOut + 1, u + 1, y + 1, dOut + 3, P.lanternGlow, 'emissive_glass');
}

/**
 * Stamps a brass balance scale on a counter or pedestal.
 */
function buildDeskScale(g, x, y, z, P) {
  g.box(x - 2, y, z - 2, x + 2, y, z + 2, P.brassDark, 'forged_metal');
  g.box(x, y + 1, z, x, y + 7, z, P.brassBright, 'forged_metal');
  g.box(x - 5, y + 6, z, x + 5, y + 6, z, P.brassBright, 'forged_metal');
  // Left & right hanging pans
  for (const sx of [-5, 5]) {
    g.box(x + sx, y + 3, z, x + sx, y + 5, z, P.brassAntique, 'forged_metal');
    g.box(x + sx - 1, y + 2, z - 1, x + sx + 1, y + 2, z + 1, P.brassBright, 'forged_metal');
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  {
    const matByFn = new Map([
      [P.wallAshlar, 'ashlar'],
      [P.plinthStone, 'stone'],
      [P.roofSlate, 'tile'],
      [P.floorCheck, 'ashlar'],
      [P.oakPlank, 'timber'],
      [P.ashlarDetail, 'ashlar'],
      [P.timberGrain, 'timber'],
      [P.brassMetal, 'brass'],
      [P.plasterCoat, 'plaster'],
    ]);
    const matByHex = new Map([
      [P.foundation, 'stone'], [P.foundationAlt, 'stone'], [P.mossPlinth, 'foliage'],
      [P.quoin, 'ashlar'], [P.quoinLight, 'ashlar'], [P.vaultStone, 'stone'],
      [P.wallPrimary, 'ashlar'], [P.wallSecondary, 'ashlar'], [P.wallWarm, 'ashlar'], [P.wallShadow, 'ashlar'],
      [P.plasterWarm, 'plaster'], [P.plasterShade, 'plaster'],
      [P.timberDark, 'timber'], [P.timberMid, 'timber'], [P.timberLight, 'timber'], [P.threshold, 'timber'],
      [P.floorA, 'ashlar'], [P.floorB, 'ashlar'],
      [P.shutter, 'timber'], [P.shutterLight, 'timber'],
      [P.awningNavy, 'fabric'], [P.awningCream, 'fabric'],
      [P.lanternGlow, 'emissive_rune'], [P.emberGlow, 'emissive_rune'],
      [P.foliageGreen, 'foliage'], [P.foliageDark, 'foliage'],
      [P.brassBright, 'brass'], [P.brassAntique, 'brass'], [P.brassDark, 'brass'],
      [P.roofMain, 'tile'], [P.roofAlt, 'tile'], [P.roofDeep, 'tile'],
      [P.iron, 'iron'], [P.ironLight, 'forged_metal'],
      [P.parchment, 'fabric'],
      [P.relicRuby, 'glaze'], [P.relicSapphire, 'glaze'], [P.relicEmerald, 'glaze'],
      [P.bookCrimson, 'fabric'], [P.bookIndigo, 'fabric'],
      [P.glassTint, 'glass'],
    ]);
    const paletteRgb = [...matByHex.entries()].map(([h, m]) => [(h >> 16) & 255, (h >> 8) & 255, h & 255, m]);
    const pickHex = (h) => {
      const k = h & 0xffffff;
      const exact = matByHex.get(k);
      if (exact) return exact;
      const r = (k >> 16) & 255, gr = (k >> 8) & 255, b = k & 255;
      let best = 'ashlar', bestD = Infinity;
      for (const [pr, pg, pb, m] of paletteRgb) {
        const d = (r - pr) ** 2 + (gr - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    };
    const isDefaultMat = (m) => m == null || m === 1;
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        const resolved = typeof colorHex === 'function' ? (matByFn.get(colorHex) || 'ashlar') : pickHex(colorHex);
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        return origSet(x, y, z, colorHex, activeMat || pickHex(colorHex));
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }
  const { a, b, c, d, grade, plate } = facadePlan;

  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED STONE FOUNDATION PLINTH (y = 0..grade, minY === 0)
  // =========================================================================
  // Main building solid stone podium
  g.box(a - 3, 0, c - 2, b + 3, grade, d + 3, P.plinthStone);
  // Water-table chamfered cap along all 4 sides
  g.box(a - 2, grade, c - 1, b + 2, grade + 1, d + 2, P.quoin);
  // Rear iron-bound relic vault solid foundation wing (z = 6..18)
  g.box(VAULT_X0 - 2, 0, VAULT_Z0, VAULT_X1 + 2, grade, c, P.plinthStone);
  g.box(VAULT_X0 - 1, grade, VAULT_Z0 + 1, VAULT_X1 + 1, grade + 1, c, P.quoin);
  // East assay furnace hearth & chimney solid stone footing (x = 182..195)
  g.box(182, 0, 44, 195, grade, 66, P.plinthStone);
  // Front stepped entry stone terrace & wide stairs (z = 143..156)
  g.box(MID_X - 30, 0, d + 1, MID_X + 30, grade, d + 8, P.plinthStone);
  g.box(MID_X - 28, 0, d + 9, MID_X + 28, 6, d + 10, P.foundation);
  g.box(MID_X - 26, 0, d + 11, MID_X + 26, 4, d + 12, P.quoin);
  g.box(MID_X - 24, 0, d + 13, MID_X + 24, 2, d + 14, P.quoinLight);
  // Stone cheek pedestals flanking front entry steps
  for (const sx of [-1, 1]) {
    const cx0 = sx < 0 ? MID_X - 32 : MID_X + 25;
    const cx1 = sx < 0 ? MID_X - 25 : MID_X + 32;
    g.box(cx0, 0, d + 2, cx1, 14, d + 14, P.foundation);
    g.box(cx0 - 1, 14, d + 1, cx1 + 1, 15, d + 15, P.quoinLight);
    // Brass finial urn on each cheek pedestal
    g.box(cx0 + 2, 16, d + 10, cx1 - 2, 18, d + 13, P.brassAntique, 'forged_metal');
    g.box(cx0 + 3, 19, d + 11, cx1 - 3, 21, d + 12, P.brassBright, 'forged_metal');
  }

  // =========================================================================
  // 2. GROUND FLOOR SHELL & REAR RELIC VAULT WING (y = 8..65)
  // =========================================================================
  const WALL_T = 6;
  // Exterior ground-floor ashlar walls
  g.box(a, grade + 1, d - WALL_T + 1, b, FLOOR2_Y - 1, d, P.wallAshlar);
  g.box(a, grade + 1, c, b, FLOOR2_Y - 1, c + WALL_T - 1, P.wallAshlar);
  g.box(a, grade + 1, c, a + WALL_T - 1, FLOOR2_Y - 1, d, P.wallAshlar);
  g.box(b - WALL_T + 1, grade + 1, c, b, FLOOR2_Y - 1, d, P.wallAshlar);

  // Checkered flagstone floor across main hall + rear vault
  g.box(a + WALL_T, grade, c + WALL_T, b - WALL_T, grade, d - WALL_T, P.floorCheck);
  g.box(VAULT_X0 + 6, grade, VAULT_Z0 + 6, VAULT_X1 - 6, grade, VAULT_Z1, P.floorCheck);
  // Brass threshold inlay at main south portal
  g.box(MID_X - 22, grade, d - WALL_T + 1, MID_X + 22, grade, d + 4, P.threshold);
  // Central brass compass-rose floor medallion directly under the skylight well
  g.box(MID_X - 16, grade, MID_Z - 14, MID_X + 16, grade, MID_Z + 14, P.quoinLight);
  g.box(MID_X - 13, grade, MID_Z - 11, MID_X + 13, grade, MID_Z + 11, P.floorB);
  g.box(MID_X - 10, grade, MID_Z - 1, MID_X + 10, grade, MID_Z + 1, P.brassAntique, 'forged_metal');
  g.box(MID_X - 1, grade, MID_Z - 10, MID_X + 1, grade, MID_Z + 10, P.brassAntique, 'forged_metal');
  g.box(MID_X - 4, grade, MID_Z - 4, MID_X + 4, grade, MID_Z + 4, P.brassBright, 'forged_metal');

  // Projecting rear iron-bound relic vault wing (z = 6..18, y = 8..64)
  g.box(VAULT_X0, grade + 1, VAULT_Z0, VAULT_X1, FLOOR2_Y - 2, c + 2, P.vaultStone);
  g.clearBox(VAULT_X0 + 6, grade + 1, VAULT_Z0 + 6, VAULT_X1 - 6, 58, VAULT_Z1 - 2);
  // Vault sloped stone roof cap & iron-bound battlement cornice (y = 58..66)
  g.box(VAULT_X0 - 2, 59, VAULT_Z0 - 1, VAULT_X1 + 2, 62, c + 1, P.foundation);
  g.box(VAULT_X0 - 1, 63, VAULT_Z0, VAULT_X1 + 1, 65, c, P.roofMain);
  g.box(VAULT_X0, 66, VAULT_Z0 + 2, VAULT_X1, 68, c, P.roofAlt);
  // Heavy 2-voxel-deep iron reinforcement bands & riveted corner plates on the rear vault exterior
  for (const vy of [14, 26, 38, 50, 58]) {
    g.box(VAULT_X0 - 2, vy, VAULT_Z0 - 2, VAULT_X1 + 2, vy + 2, VAULT_Z0, P.iron, 'forged_metal');
    g.box(VAULT_X0 - 2, vy, VAULT_Z0, VAULT_X0, vy + 2, c, P.iron, 'forged_metal');
    g.box(VAULT_X1, vy, VAULT_Z0, VAULT_X1 + 2, vy + 2, c, P.iron, 'forged_metal');
  }
  for (const vx of [VAULT_X0 + 4, VAULT_X0 + 18, MID_X, VAULT_X1 - 18, VAULT_X1 - 4]) {
    g.box(vx - 1, grade + 1, VAULT_Z0 - 2, vx + 1, 58, VAULT_Z0, P.ironLight, 'forged_metal');
  }
  // Central forged brass vault seal medallion on rear facade
  g.box(MID_X - 5, 22, VAULT_Z0 - 3, MID_X + 5, 34, VAULT_Z0 - 1, P.brassAntique, 'forged_metal');
  g.box(MID_X - 3, 24, VAULT_Z0 - 3, MID_X + 3, 32, VAULT_Z0 - 2, P.brassBright, 'forged_metal');
  // Recessed high vault ventilation slits with iron bars
  for (const vx of [VAULT_X0 + 17, VAULT_X1 - 17]) {
    g.clearBox(vx - 2, 34, VAULT_Z0, vx + 2, 50, VAULT_Z0 + 6);
    g.box(vx - 3, 33, VAULT_Z0 - 1, vx + 3, 34, VAULT_Z0 + 1, P.quoinLight);
    g.box(vx - 3, 50, VAULT_Z0 - 1, vx + 3, 51, VAULT_Z0 + 1, P.quoinLight);
    g.box(vx, 34, VAULT_Z0 + 1, vx, 50, VAULT_Z0 + 1, P.brassBright, 'forged_metal');
  }

  // Interior reinforced stone partition wall separating main hall from rear relic vault (z = 50..54)
  g.box(VAULT_X0, grade + 1, 50, VAULT_X1, 58, 54, P.vaultStone);
  // Vault side walls extending into ground floor (x = 68..73 and 127..132, z = 18..54)
  g.box(VAULT_X0, grade + 1, c, VAULT_X0 + 5, 58, 54, P.vaultStone);
  g.box(VAULT_X1 - 5, grade + 1, c, VAULT_X1, 58, 54, P.vaultStone);
  // Clear arched doorway into rear relic vault (x = 88..111, y = 9..46, z = 49..55)
  g.clearBox(88, grade + 1, 49, 111, 46, 55);
  // Iron-studded vault archway frame
  g.box(85, grade + 1, 49, 87, 48, 55, P.iron, 'forged_metal');
  g.box(112, grade + 1, 49, 114, 48, 55, P.iron, 'forged_metal');
  g.box(85, 47, 49, 114, 50, 55, P.iron, 'forged_metal');
  g.box(96, 48, 55, 104, 52, 56, P.brassBright, 'forged_metal'); // brass vault crest lockplate
  // Open heavy iron-bound vault door leaf swung inward into the vault (left side, walkable)
  g.box(85, grade + 1, 30, 87, 45, 48, P.iron, 'forged_metal');
  g.box(88, 22, 33, 88, 30, 41, P.brassBright, 'forged_metal'); // spoked vault wheel handle

  // =========================================================================
  // 3. JETTIED SECOND STORY SHELL & HALF-TIMBERED FRAMING (y = 66..122)
  // =========================================================================
  // Heavy stone stringcourse + projecting timber jetty corbel band at y = 61..66
  g.box(a - 2, 61, c - 2, b + 2, 63, d + 2, P.quoin);
  g.box(a - 3, 64, c - 2, b + 3, 66, d + 3, P.timberDark);
  // Carved timber jetty corbel brackets under the overhang
  for (let ux = a + 4; ux <= b - 4; ux += 12) {
    front(ux - 1, 58, 1, ux + 1, 63, 4, P.timberMid);
    rear(ux - 1, 58, 1, ux + 1, 63, 3, P.timberMid);
  }
  for (let uz = c + 4; uz <= d - 4; uz += 12) {
    left(uz - 1, 58, 1, uz + 1, 63, 4, P.timberMid);
    right(uz - 1, 58, 1, uz + 1, 63, 4, P.timberMid);
  }

  // Second floor timber deck (y = 64..66) with central lightwell void (WELL_X0..WELL_X1, WELL_Z0..WELL_Z1)
  g.box(a + 5, 64, c + 5, b - 5, FLOOR2_Y, d - 5, P.oakPlank);
  g.clearBox(WELL_X0, 62, WELL_Z0, WELL_X1, 67, WELL_Z1);
  // Stairwell void in west wing so player climbs cleanly from Floor 1 to Floor 2
  g.clearBox(20, 62, 26, 46, 67, 56);

  // Second story exterior plaster walls (jettied 1 voxel outward on front/left/right)
  const U_T = 5;
  g.box(a - 1, FLOOR2_Y + 1, d - U_T + 1, b + 1, plate, d + 1, P.plasterCoat);
  g.box(a - 1, FLOOR2_Y + 1, c - 1, b + 1, plate, c + U_T - 1, P.plasterCoat);
  g.box(a - 1, FLOOR2_Y + 1, c - 1, a + U_T - 1, plate, d + 1, P.plasterCoat);
  g.box(b - U_T + 1, FLOOR2_Y + 1, c - 1, b + 1, plate, d + 1, P.plasterCoat);

  // Molded timber eave cornice & frieze band at y = 117..122
  g.box(a - 3, 117, c - 3, b + 3, 119, d + 3, P.timberDark);
  g.box(a - 4, 120, c - 4, b + 4, plate, d + 4, P.timberMid);
  for (let ux = a; ux <= b; ux += 10) {
    front(ux - 1, 113, 2, ux + 1, 119, 5, P.timberDark);
    rear(ux - 1, 113, 2, ux + 1, 119, 5, P.timberDark);
  }
  for (let uz = c; uz <= d; uz += 10) {
    left(uz - 1, 113, 2, uz + 1, 119, 5, P.timberDark);
    right(uz - 1, 113, 2, uz + 1, 119, 5, P.timberDark);
  }

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, TIMBERWORK & ASSAY WINDOWS
  // =========================================================================
  // Rusticated stone corner quoins on ground floor (all 4 corners)
  for (let y = grade + 2; y <= 58; y += 6) {
    const longX = (Math.floor(y / 6) % 2 === 0) ? 7 : 4;
    const longZ = (Math.floor(y / 6) % 2 === 0) ? 4 : 7;
    // SW, SE, NW, NE corners
    g.box(a - 2, y, d - longZ, a + longX, y + 4, d + 2, P.quoin);
    g.box(b - longX, y, d - longZ, b + 2, y + 4, d + 2, P.quoin);
    g.box(a - 2, y, c - 2, a + longX, y + 4, c + longZ, P.quoin);
    g.box(b - longX, y, c - 2, b + 2, y + 4, c + longZ, P.quoin);
  }

  // Horizontal rusticated stone belt courses on ground story for rich depth rhythm
  for (const by of [20, 44]) {
    front(a + 2, by, 1, b - 2, by + 1, 2, P.quoinLight);
    rear(a + 2, by, 1, b - 2, by + 1, 2, P.quoinLight);
    left(c + 2, by, 1, d - 2, by + 1, 2, P.quoinLight);
    right(c + 2, by, 1, d - 2, by + 1, 2, P.quoinLight);
  }

  // --- 4A. FRONT (SOUTH) FACADE: RECESSED ARCHED PORTAL + BRASS SCALE CREST + ASSAY BAYS ---
  // Stepped stone piers framing front bays
  for (const px of [20, 66, 134, 180]) {
    steppedPier(front, { center: px, base: grade + 1, spring: 58, half: 3, stone: P.quoin, trim: P.quoinLight });
  }
  // Projecting stone portal cheeks (x = 71..77 and 122..128, z = d..d+7)
  front(71, grade + 1, 0, 77, 63, 7, P.quoin);
  front(122, grade + 1, 0, 128, 63, 7, P.quoin);
  front(69, 60, 0, 130, 64, 8, P.quoinLight); // portico entablature cornice
  front(71, 65, 1, 128, 67, 7, P.brassAntique, 'forged_metal');

  // Clear main south portal opening (x = 78..121, y = 9..62, z = 136..156)
  // ClearWidth = 44 voxels = 2.75m (>= 2.5m), ClearHeight = 54 voxels = 3.375m (>= 3.2m)
  g.clearBox(78, grade + 1, d - WALL_T, 121, 62, d + 14);

  // Double recessed stone archRing framing the grand portal
  const portalFront = wallFrame(g, 'front', d + 5);
  archRing(portalFront, {
    center: MID_X,
    spring: 42,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.quoinLight,
    joint: P.foundation,
    key: P.brassBright,
  });
  // Keep lower portal rectangle completely clear after archRing
  g.clearBox(78, grade + 1, d - WALL_T, 121, 62, d + 14);
  // Restore decorative arch crown above y = 62 (from y = 63..68)
  for (let dx = -24; dx <= 24; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 26 * 26 - dx * dx)));
    if (42 + h >= 63) {
      portalFront(MID_X + dx, Math.max(63, 42 + Math.round(Math.sqrt(Math.max(0, 22 * 22 - dx * dx)))), -4,
        MID_X + dx, 42 + h, 2, Math.abs(dx) <= 2 ? P.brassBright : P.quoinLight);
    }
  }

  // Sculpted Brass Balance Scale Crest above the portal (y = 68..88, z = d+2..d+6)
  front(MID_X - 18, 68, 2, MID_X + 18, 86, 3, P.timberDark); // dark oak crest backing shield
  front(MID_X - 16, 70, 3, MID_X + 16, 84, 3, P.awningNavy); // deep guild navy inlay
  // Central brass balance pillar & finial
  front(MID_X - 1, 69, 4, MID_X + 1, 86, 5, P.brassBright, 'forged_metal');
  front(MID_X - 3, 69, 4, MID_X + 3, 71, 5, P.brassAntique, 'forged_metal');
  // Horizontal balance beam
  front(MID_X - 13, 82, 4, MID_X + 13, 83, 5, P.brassBright, 'forged_metal');
  // Left & right hanging chains and weighing pans
  for (const sx of [-11, 11]) {
    front(MID_X + sx, 74, 4, MID_X + sx, 81, 4, P.brassAntique, 'forged_metal');
    front(MID_X + sx - 3, 72, 4, MID_X + sx + 3, 73, 5, P.brassBright, 'forged_metal');
    front(MID_X + sx - 2, 71, 4, MID_X + sx + 2, 71, 5, P.brassDark, 'forged_metal');
  }

  // Front ground floor projecting brass-grilled assay bay windows (x = 43 and x = 157)
  for (const wx of [43, 157]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'front',
      plane: d,
      uCenter: wx,
      yBottom: 20,
      halfW: 11,
      rectH: 20,
      wallThick: WALL_T,
      P,
      projectingBay: true,
    });
  }
  // Front wall lanterns flanking the portal
  buildWallLantern(g, 'front', d + 5, 74, 44, 3, P);
  buildWallLantern(g, 'front', d + 5, 125, 44, 3, P);

  // Front 2nd-story half-timbered framing + arched scholar gallery windows
  const frontUpper = wallFrame(g, 'front', d + 1);
  // Vertical timber posts
  for (const ux of [14, 28, 58, 74, 126, 142, 172, 186]) {
    frontUpper(ux - 1, FLOOR2_Y + 1, 0, ux + 1, plate - 3, 2, P.timberDark);
  }
  // Horizontal timber rails
  for (const ry of [76, 94, 112]) {
    frontUpper(a, ry, 0, b, ry + 1, 2, P.timberDark);
  }
  // Diagonal timber braces on outer bays
  for (let i = 0; i < 12; i += 1) {
    frontUpper(16 + i, 78 + i, 1, 17 + i, 79 + i, 2, P.timberMid);
    frontUpper(184 - i, 78 + i, 1, 183 - i, 79 + i, 2, P.timberMid);
    frontUpper(60 + i, 96 + i, 1, 61 + i, 97 + i, 2, P.timberMid);
    frontUpper(140 - i, 96 + i, 1, 139 - i, 97 + i, 2, P.timberMid);
  }
  // Front 2nd-story arched brass windows (flanking center crest + central upper rose/arch window)
  for (const wx of [43, 157]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'front',
      plane: d + 1,
      uCenter: wx,
      yBottom: 78,
      halfW: 9,
      rectH: 18,
      wallThick: U_T + 1,
      P,
      shutters: true,
    });
  }
  // Central upper arched window above the brass scale crest
  buildAssayWindow(g, glassSpecs, {
    face: 'front',
    plane: d + 1,
    uCenter: MID_X,
    yBottom: 90,
    halfW: 10,
    rectH: 12,
    wallThick: U_T + 1,
    P,
  });
  // Striped guild canvas awning over front bay windows (wooden valance + cloth valence accents)
  for (const wx of [43, 157]) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const stripe = Math.floor((dx + 14) / 4) % 2 === 0 ? P.awningNavy : P.awningCream;
      front(wx + dx, 54, 1, wx + dx, 55, 6, stripe);
      front(wx + dx, 52, 5, wx + dx, 53, 7, stripe);
    }
  }

  // --- 4B. LEFT (WEST) FACADE: STEPPED PIERS, BRASS BAY WINDOWS & HALF-TIMBER GALLERY ---
  for (const pz of [26, 54, 80, 106, 134]) {
    steppedPier(left, { center: pz, base: grade + 1, spring: 58, half: 3, stone: P.quoin, trim: P.quoinLight });
  }
  // Left ground-floor assay windows (between piers)
  for (const wz of [40, 67, 93, 120]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'left',
      plane: a,
      uCenter: wz,
      yBottom: 20,
      halfW: 7,
      rectH: 20,
      wallThick: WALL_T,
      P,
      projectingBay: wz === 67 || wz === 93,
    });
  }
  // Left 2nd-story timber framing + arched windows
  const leftUpper = wallFrame(g, 'left', a - 1);
  for (const uz of [22, 34, 54, 80, 106, 126, 138]) {
    leftUpper(uz - 1, FLOOR2_Y + 1, 0, uz + 1, plate - 3, 2, P.timberDark);
  }
  for (const ry of [76, 94, 112]) {
    leftUpper(c, ry, 0, d, ry + 1, 2, P.timberDark);
  }
  for (let i = 0; i < 10; i += 1) {
    leftUpper(24 + i, 78 + i, 1, 25 + i, 79 + i, 2, P.timberMid);
    leftUpper(136 - i, 78 + i, 1, 135 - i, 79 + i, 2, P.timberMid);
  }
  for (const wz of [44, 67, 93, 116]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'left',
      plane: a - 1,
      uCenter: wz,
      yBottom: 78,
      halfW: 7,
      rectH: 18,
      wallThick: U_T + 1,
      P,
      shutters: wz === 67 || wz === 93,
    });
  }
  // Left exterior lantern & planter boxes
  buildWallLantern(g, 'left', a, 80, 44, 3, P);

  // --- 4C. RIGHT (EAST) FACADE: ASSAY FURNACE CHIMNEY STACK + BAY WINDOWS + TIMBER GALLERY ---
  for (const pz of [26, 74, 104, 134]) {
    steppedPier(right, { center: pz, base: grade + 1, spring: 58, half: 3, stone: P.quoin, trim: P.quoinLight });
  }
  // Right ground-floor assay windows (south & north of the furnace chimney at z = 44..66)
  for (const wz of [89, 119]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'right',
      plane: b,
      uCenter: wz,
      yBottom: 20,
      halfW: 8,
      rectH: 20,
      wallThick: WALL_T,
      P,
      projectingBay: wz === 89,
    });
  }
  // Compact arched window north of chimney
  buildAssayWindow(g, glassSpecs, {
    face: 'right',
    plane: b,
    uCenter: 35,
    yBottom: 24,
    halfW: 5,
    rectH: 16,
    wallThick: WALL_T,
    P,
  });

  // Right 2nd-story timber framing + arched windows
  const rightUpper = wallFrame(g, 'right', b + 1);
  for (const uz of [22, 42, 72, 104, 134, 138]) {
    rightUpper(uz - 1, FLOOR2_Y + 1, 0, uz + 1, plate - 3, 2, P.timberDark);
  }
  for (const ry of [76, 94, 112]) {
    rightUpper(c, ry, 0, d, ry + 1, 2, P.timberDark);
  }
  for (let i = 0; i < 10; i += 1) {
    rightUpper(24 + i, 96 + i, 1, 25 + i, 97 + i, 2, P.timberMid);
    rightUpper(134 - i, 96 + i, 1, 133 - i, 97 + i, 2, P.timberMid);
  }
  for (const wz of [32, 88, 118]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'right',
      plane: b + 1,
      uCenter: wz,
      yBottom: 78,
      halfW: 7,
      rectH: 18,
      wallThick: U_T + 1,
      P,
      shutters: wz === 88,
    });
  }
  buildWallLantern(g, 'right', b, 104, 44, 3, P);

  // --- 4D. REAR (NORTH) FACADE: IRON-BOUND VAULT WING + FLANKING BAYS + UPPER GALLERY ---
  for (const px of [22, 58, 142, 178]) {
    steppedPier(rear, { center: px, base: grade + 1, spring: 58, half: 3, stone: P.quoin, trim: P.quoinLight });
  }
  // Rear ground-floor windows flanking the central relic vault wing
  for (const wx of [40, 160]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'rear',
      plane: c,
      uCenter: wx,
      yBottom: 20,
      halfW: 8,
      rectH: 20,
      wallThick: WALL_T,
      P,
      shutters: true,
    });
  }
  // Rear 2nd-story half-timbered gallery overlooking the vault roof
  const rearUpper = wallFrame(g, 'rear', c - 1);
  for (const ux of [16, 30, 56, 78, 100, 122, 144, 170, 184]) {
    rearUpper(ux - 1, FLOOR2_Y + 1, 0, ux + 1, plate - 3, 2, P.timberDark);
  }
  for (const ry of [76, 94, 112]) {
    rearUpper(a, ry, 0, b, ry + 1, 2, P.timberDark);
  }
  for (let i = 0; i < 10; i += 1) {
    rearUpper(18 + i, 78 + i, 1, 19 + i, 79 + i, 2, P.timberMid);
    rearUpper(182 - i, 78 + i, 1, 181 - i, 79 + i, 2, P.timberMid);
  }
  // Four upper rear arched windows across the full rear facade
  for (const wx of [43, 84, 116, 157]) {
    buildAssayWindow(g, glassSpecs, {
      face: 'rear',
      plane: c - 1,
      uCenter: wx,
      yBottom: 78,
      halfW: 7,
      rectH: 18,
      wallThick: U_T + 1,
      P,
      shutters: wx === 43 || wx === 157,
    });
  }

  // =========================================================================
  // 5. EAST ASSAY FURNACE HEARTH & TRUE HOLLOW FLUE CHANNEL (y = 8..166)
  // =========================================================================
  // Exterior projecting stone chimney breast (steps inward as it rises)
  g.box(182, grade + 1, 45, 195, 65, 65, P.vaultStone);
  g.box(181, 64, 44, 196, 66, 66, P.quoinLight); // stepped drip cap
  g.box(183, 67, 47, 194, 122, 63, P.vaultStone);
  g.box(182, 120, 46, 195, 123, 64, P.quoinLight);
  g.box(183, 124, 49, 193, 162, 60, P.vaultStone);
  // Decorative stone & iron bands on the chimney shaft
  for (const cy of [34, 52, 86, 106, 138, 152]) {
    g.box(182, cy, 46, 195, cy + 2, 64, cy < 124 ? P.quoin : P.iron, cy < 124 ? undefined : 'forged_metal');
  }
  // Chimney crown cornice + wrought-iron spark arrestor cowl (leaving flue top open)
  g.box(182, 159, 48, 194, 162, 61, P.quoinLight);
  for (const cx of [184, 191]) {
    for (const cz of [50, 58]) {
      g.box(cx, 163, cz, cx, 166, cz, P.iron, 'forged_metal');
    }
  }
  g.box(183, 166, 49, 192, 167, 59, P.iron, 'forged_metal');

  // Interior stone assay crucible furnace firebox open to ground hall (x = 174..185, z = 48..60)
  g.box(173, grade + 1, 46, 185, 34, 62, P.vaultStone);
  g.clearBox(173, grade + 1, 49, 186, 26, 59); // open crucible firebox arch
  g.box(172, 27, 45, 185, 30, 63, P.quoinLight); // carved mantel shelf
  g.box(173, 31, 48, 185, 42, 60, P.vaultStone); // tapered hood
  // Glowing assay crucible coals & brass bellows bracket on hearth bed
  g.box(178, grade + 1, 51, 184, grade + 2, 57, P.emberGlow, 'emissive_glass');
  g.box(180, grade + 3, 53, 182, grade + 5, 55, P.iron, 'forged_metal'); // iron crucible pot
  // Carve the continuous TRUE HOLLOW assay flue from firebox through chimney top (y = 18..162)
  g.clearBox(FLUE_SHAFT.x0, FLUE_SHAFT.y0, FLUE_SHAFT.z0, FLUE_SHAFT.x1, FLUE_SHAFT.y1, FLUE_SHAFT.z1);

  // =========================================================================
  // 6. PITCHED BLUE-SLATE PAVILION ROOF & TALL CLERESTORY LANTERN SKYLIGHT WELL
  // =========================================================================
  // Hip/pavilion roof sloping up from eaves (y = 122) to central lantern curb (y = 148)
  const OVER = 5;
  const rx0 = a - OVER;
  const rx1 = b + OVER;
  const rz0 = c - OVER;
  const rz1 = d + OVER;
  const rcx = MID_X;
  const rcz = MID_Z;

  for (let step = 0; step <= 24; step += 1) {
    const y = plate + step;
    const insetX = Math.round(step * 1.45);
    const insetZ = Math.round(step * 1.15);
    const x0 = rx0 + insetX;
    const x1 = rx1 - insetX;
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (x0 >= x1 || z0 >= z1) break;
    // Roof shell ring (thickness 3 so underside is clean and interior ceiling is vaulted)
    g.box(x0, y, z0, x1, y, z0 + 3, P.roofSlate);
    g.box(x0, y, z1 - 3, x1, y, z1, P.roofSlate);
    g.box(x0, y, z0, x0 + 3, y, z1, P.roofSlate);
    g.box(x1 - 3, y, z0, x1, y, z1, P.roofSlate);
    // Brass hip ridge trim at the 4 corners of each roof tier
    g.box(x0, y + 1, z0, x0 + 1, y + 1, z0 + 1, P.brassAntique, 'forged_metal');
    g.box(x1 - 1, y + 1, z0, x1, y + 1, z0 + 1, P.brassAntique, 'forged_metal');
    g.box(x0, y + 1, z1 - 1, x0 + 1, y + 1, z1, P.brassAntique, 'forged_metal');
    g.box(x1 - 1, y + 1, z1 - 1, x1, y + 1, z1, P.brassAntique, 'forged_metal');
  }
  // Solid roof collar deck around the central skylight lantern curb (y = 145..147)
  g.box(WELL_X0 - 6, 145, WELL_Z0 - 6, WELL_X1 + 6, 147, WELL_Z1 + 6, P.roofDeep);

  // TALL CLERESTORY LANTERN SKYLIGHT WELL (x = 64..136, z = 60..106, y = 122..176)
  // Interior timber shaft framing the skylight well down to plate
  const LX0 = WELL_X0 - 2;
  const LX1 = WELL_X1 + 2;
  const LZ0 = WELL_Z0 - 2;
  const LZ1 = WELL_Z1 + 2;
  // Lantern walls rising above the pavilion roof (y = 144..166)
  g.box(LX0, 144, LZ0, LX1, 165, LZ0 + 3, P.timberDark);
  g.box(LX0, 144, LZ1 - 3, LX1, 165, LZ1, P.timberDark);
  g.box(LX0, 144, LZ0, LX0 + 3, 165, LZ1, P.timberDark);
  g.box(LX1 - 3, 144, LZ0, LX1, 165, LZ1, P.timberDark);
  // Clear central skylight air shaft all the way down to Floor 1!
  g.clearBox(WELL_X0 + 1, 122, WELL_Z0 + 1, WELL_X1 - 1, 166, WELL_Z1 - 1);
  // Keep chimney flue clear through roof overhang
  g.clearBox(FLUE_SHAFT.x0, FLUE_SHAFT.y0, FLUE_SHAFT.z0, FLUE_SHAFT.x1, FLUE_SHAFT.y1, FLUE_SHAFT.z1);

  // Brass-mullioned clerestory windows on all 4 faces of the skylight lantern (y = 148..162)
  // South & North lantern clerestory windows (3 bays each)
  for (const lz of [LZ1, LZ0]) {
    const face = lz === LZ1 ? 'front' : 'rear';
    for (const bx of [LX0 + 14, MID_X, LX1 - 14]) {
      g.clearBox(bx - 8, 148, lz - 3, bx + 8, 162, lz + 3);
      // Brass mullions
      g.box(bx, 148, lz, bx, 162, lz, P.brassBright, 'forged_metal');
      g.box(bx - 8, 155, lz, bx + 8, 155, lz, P.brassAntique, 'forged_metal');
      g.box(bx - 9, 147, lz - 1, bx + 9, 147, lz + 1, P.brassAntique, 'forged_metal');
      glassSpecs.push({
        face,
        plane: lz,
        u: bx + 0.5,
        v: 155,
        d: 0,
        size: [r3(16 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)],
        tint: P.glassTint,
      });
    }
  }
  // West & East lantern clerestory windows (2 bays each)
  for (const lx of [LX0, LX1]) {
    const face = lx === LX0 ? 'left' : 'right';
    for (const bz of [LZ0 + 13, LZ1 - 13]) {
      g.clearBox(lx - 3, 148, bz - 7, lx + 3, 162, bz + 7);
      g.box(lx, 148, bz, lx, 162, bz, P.brassBright, 'forged_metal');
      g.box(lx, 155, bz - 7, lx, 155, bz + 7, P.brassAntique, 'forged_metal');
      g.box(lx - 1, 147, bz - 8, lx + 1, 147, bz + 8, P.brassAntique, 'forged_metal');
      glassSpecs.push({
        face,
        plane: lx,
        u: bz + 0.5,
        v: 155,
        d: 0,
        size: [r3(14 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)],
        tint: P.glassTint,
      });
    }
  }

  // Stepped lantern pavilion cap (y = 165..173) + tall brass compass finial (y = 174..176)
  for (let s = 0; s <= 7; s += 1) {
    const y = 165 + s;
    const x0 = LX0 - 2 + s * 4;
    const x1 = LX1 + 2 - s * 4;
    const z0 = LZ0 - 2 + s * 3;
    const z1 = LZ1 + 2 - s * 3;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, y, z0, x1, y, z1, s % 2 === 0 ? P.roofMain : P.roofAlt);
  }
  // Brass crest ridge & spire finial
  g.box(MID_X - 10, 173, rcz - 1, MID_X + 10, 173, rcz + 1, P.brassAntique, 'forged_metal');
  g.box(MID_X - 1, 173, rcz - 1, MID_X + 1, 176, rcz + 1, P.brassBright, 'forged_metal');

  // =========================================================================
  // 7. WALKABLE 2-STORY INTERIOR: COUNTERS, VAULT LOCKBOXES, STAIRS & GALLERY
  // =========================================================================
  // 7A. Ground Floor Twin Brass-Trimmed Relic Appraisal Counters
  for (const sideX of [-1, 1]) {
    const cx0 = sideX < 0 ? 34 : 138;
    const cx1 = sideX < 0 ? 62 : 166;
    const cz0 = 76;
    const cz1 = 114;
    // Counter base cabinetry (oak + brass corner bands)
    g.box(cx0, grade + 1, cz0, cx1, grade + 14, cz1, P.timberDark);
    g.box(cx0 + 2, grade + 3, cz0 + 2, cx1 - 2, grade + 12, cz1 - 2, P.timberMid);
    // Polished marble/stone appraisal tabletop (y = 23..24)
    g.box(cx0 - 1, grade + 15, cz0 - 1, cx1 + 1, grade + 16, cz1 + 1, P.plasterWarm);
    // Brass edge molding along customer-facing counter edge
    const brassX = sideX < 0 ? cx1 + 1 : cx0 - 1;
    g.box(brassX, grade + 15, cz0 - 1, brassX, grade + 16, cz1 + 1, P.brassBright, 'forged_metal');
    // Brass balance scales, relic ore specimens, and parchment ledgers on counter
    buildDeskScale(g, Math.floor((cx0 + cx1) / 2), grade + 17, 88, P);
    buildDeskScale(g, Math.floor((cx0 + cx1) / 2), grade + 17, 104, P);
    // Ore specimens (ruby, sapphire, emerald crystals) & parchment ledger
    g.box(cx0 + 6, grade + 17, 80, cx0 + 10, grade + 18, 84, P.parchment);
    g.box(cx1 - 8, grade + 17, 95, cx1 - 6, grade + 19, 97, sideX < 0 ? P.relicRuby : P.relicSapphire);
    g.box(cx0 + 8, grade + 17, 108, cx0 + 10, grade + 19, 110, P.relicEmerald);
  }

  // Ground Floor Interior Structural Timber Columns supporting 2nd-floor lightwell rim
  for (const px of [WELL_X0 - 2, WELL_X1 + 2]) {
    for (const pz of [WELL_Z0 - 2, WELL_Z1 + 2]) {
      g.box(px - 2, grade + 1, pz - 2, px + 2, grade + 5, pz + 2, P.quoin);
      g.box(px - 1, grade + 6, pz - 1, px + 1, FLOOR2_Y - 1, pz + 1, P.timberDark);
      g.box(px - 2, FLOOR2_Y - 4, pz - 2, px + 2, FLOOR2_Y - 1, pz + 2, P.timberMid);
    }
  }

  // 7B. Rear Iron-Bound Relic Vault Interior (x = 74..126, z = 12..49)
  // Row of iron-bound relic lockboxes along north vault wall (z = 12..20)
  for (let bx = 76; bx <= 118; bx += 14) {
    g.box(bx, grade + 1, 13, bx + 11, grade + 24, 21, P.iron, 'forged_metal');
    g.box(bx + 1, grade + 3, 21, bx + 10, grade + 22, 22, P.ironLight, 'forged_metal');
    // Brass lock escutcheons & shelf handles
    for (const sy of [grade + 6, grade + 13, grade + 20]) {
      g.box(bx + 4, sy, 22, bx + 7, sy + 1, 23, P.brassBright, 'forged_metal');
    }
  }
  // Central stone relic pedestal with locked ungraded chest in the vault
  g.box(MID_X - 6, grade + 1, 30, MID_X + 6, grade + 11, 40, P.quoin);
  g.box(MID_X - 7, grade + 12, 29, MID_X + 7, grade + 13, 41, P.quoinLight);
  g.box(MID_X - 5, grade + 14, 31, MID_X + 5, grade + 20, 39, P.timberDark);
  g.box(MID_X - 5, grade + 16, 31, MID_X + 5, grade + 17, 39, P.brassBright, 'forged_metal');
  g.box(MID_X - 1, grade + 15, 40, MID_X + 1, grade + 18, 40, P.relicRuby); // wax seal / gem lock

  // 7C. Carved West-Wing Staircase (Floor 1 -> Mid Landing -> Floor 2)
  // Flight 1: rises northward along west wall (x = 20..34, z = 70 down to z = 42, y = 9..37)
  for (let s = 0; s < 28; s += 1) {
    const sy = grade + 1 + s;
    const sz = 70 - s;
    g.box(20, grade + 1, sz, 34, sy, sz, s % 2 === 0 ? P.timberMid : P.timberLight);
  }
  // Mid-landing (x = 20..34, z = 27..41, y = 36..37)
  g.box(20, grade + 1, 27, 34, 37, 41, P.timberDark);
  g.box(20, 37, 27, 34, 37, 41, P.timberLight);
  // Flight 2: turns east along north-west wall (x = 35..63, z = 27..41, y = 38..66)
  for (let s = 0; s < 29; s += 1) {
    const sy = 38 + s;
    const sx = 35 + s;
    g.box(sx, 36, 27, sx, sy, 41, s % 2 === 0 ? P.timberMid : P.timberLight);
  }
  // Carved stair handrail posts
  g.box(34, grade + 1, 70, 35, grade + 16, 71, P.timberDark);
  g.box(34, grade + 16, 70, 35, grade + 18, 71, P.brassBright, 'forged_metal');
  // Clear headroom above Flight 2 in 2nd-floor slab
  g.clearBox(35, 62, 27, 64, 67, 41);

  // 7D. Second Floor Scholar Gallery Balustrade & Reading Cabinets
  // Carved oak-and-brass railing encircling the central lightwell (y = 67..79)
  const railY0 = FLOOR2_Y + 1;
  const railY1 = FLOOR2_Y + 13;
  // Top rail & bottom curb around lightwell
  g.box(WELL_X0 - 1, railY0, WELL_Z0 - 1, WELL_X1 + 1, railY0 + 1, WELL_Z0, P.timberDark);
  g.box(WELL_X0 - 1, railY0, WELL_Z1, WELL_X1 + 1, railY0 + 1, WELL_Z1 + 1, P.timberDark);
  g.box(WELL_X0 - 1, railY0, WELL_Z0, WELL_X0, railY0 + 1, WELL_Z1, P.timberDark);
  g.box(WELL_X1, railY0, WELL_Z0, WELL_X1 + 1, railY0 + 1, WELL_Z1, P.timberDark);

  g.box(WELL_X0 - 1, railY1 - 1, WELL_Z0 - 1, WELL_X1 + 1, railY1, WELL_Z0, P.timberMid);
  g.box(WELL_X0 - 1, railY1 - 1, WELL_Z1, WELL_X1 + 1, railY1, WELL_Z1 + 1, P.timberMid);
  g.box(WELL_X0 - 1, railY1 - 1, WELL_Z0, WELL_X0, railY1, WELL_Z1, P.timberMid);
  g.box(WELL_X1, railY1 - 1, WELL_Z0, WELL_X1 + 1, railY1, WELL_Z1, P.timberMid);

  // Turned balusters & brass corner newel finials
  for (let bx = WELL_X0 + 4; bx <= WELL_X1 - 4; bx += 6) {
    g.box(bx, railY0 + 2, WELL_Z0 - 1, bx + 1, railY1 - 2, WELL_Z0, P.timberLight);
    g.box(bx, railY0 + 2, WELL_Z1, bx + 1, railY1 - 2, WELL_Z1 + 1, P.timberLight);
  }
  for (let bz = WELL_Z0 + 4; bz <= WELL_Z1 - 4; bz += 6) {
    g.box(WELL_X0 - 1, railY0 + 2, bz, WELL_X0, railY1 - 2, bz + 1, P.timberLight);
    g.box(WELL_X1, railY0 + 2, bz, WELL_X1 + 1, railY1 - 2, bz + 1, P.timberLight);
  }
  for (const nx of [WELL_X0 - 1, WELL_X1]) {
    for (const nz of [WELL_Z0 - 1, WELL_Z1]) {
      g.box(nx, railY0, nz, nx + 1, railY1 + 2, nz + 1, P.timberDark);
      g.box(nx, railY1 + 3, nz, nx + 1, railY1 + 4, nz + 1, P.brassBright, 'forged_metal');
    }
  }

  // Second-floor scholar bookshelves & mineral specimen cases along north gallery wall
  for (let sx = 72; sx <= 126; sx += 26) {
    g.box(sx, FLOOR2_Y + 1, 24, sx + 18, FLOOR2_Y + 34, 30, P.timberDark);
    for (const sy of [FLOOR2_Y + 6, FLOOR2_Y + 15, FLOOR2_Y + 24]) {
      g.box(sx + 2, sy, 25, sx + 16, sy + 1, 29, P.timberLight);
      // Colored reference tomes & mineral samples
      g.box(sx + 3, sy + 2, 26, sx + 7, sy + 6, 29, P.bookCrimson);
      g.box(sx + 9, sy + 2, 26, sx + 13, sy + 6, 29, P.bookIndigo);
      g.box(sx + 14, sy + 2, 26, sx + 16, sy + 6, 29, P.parchment);
    }
  }
  // Suspended brass chandelier hanging down into the central lightwell from the skylight curb
  g.box(MID_X, 92, MID_Z, MID_X, 146, MID_Z, P.brassDark, 'forged_metal');
  g.box(MID_X - 8, 90, MID_Z - 8, MID_X + 8, 92, MID_Z + 8, P.brassAntique, 'forged_metal');
  g.clearBox(MID_X - 6, 90, MID_Z - 6, MID_X + 6, 92, MID_Z + 6);
  for (const [lx, lz] of [[MID_X - 8, MID_Z], [MID_X + 8, MID_Z], [MID_X, MID_Z - 8], [MID_X, MID_Z + 8]]) {
    g.box(lx - 1, 93, lz - 1, lx + 1, 95, lz + 1, P.lanternGlow, 'emissive_glass');
  }

  // Exterior herb/flower stone planter boxes flanking front bay windows
  for (const px of [30, 170]) {
    front(px - 6, grade + 1, 1, px + 6, grade + 7, 5, P.quoin);
    front(px - 5, grade + 8, 2, px + 5, grade + 11, 4, P.foliageDark);
    front(px - 4, grade + 10, 2, px + 4, grade + 13, 4, P.foliageGreen);
  }

  // =========================================================================
  // 8. HANGING GUILD PENNANTS (clothParts) & WORLD-SPACE SURFACE MAPPING
  // =========================================================================
  // Front facade hanging navy & gold appraisal guild banners flanking the portal crest
  for (const bx of [74, 126]) {
    frontUpper(bx - 4, 108, 2, bx + 4, 109, 6, P.brassAntique, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 95, d + 7.5],
      size: [0.64, 1.8],
      tint: bx === 74 ? P.awningNavy : P.brassBright,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Left & right side facade guild pennants
  leftUpper(MID_Z - 4, 108, 2, MID_Z + 4, 109, 6, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [a - 7.5, 95, MID_Z + 0.5],
    size: [0.60, 1.72],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.awningNavy,
    pin: 'top',
    amplitude: 0.058,
  });
  rightUpper(104 - 4, 108, 2, 104 + 4, 109, 6, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [b + 7.5, 95, 104.5],
    size: [0.60, 1.72],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.brassBright,
    pin: 'top',
    amplitude: 0.058,
  });
  // Rear gallery banner above the relic vault
  rearUpper(MID_X - 4, 108, 2, MID_X + 4, 109, 6, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [MID_X + 0.5, 95, c - 7.5],
    size: [0.62, 1.75],
    tint: P.bookCrimson,
    pin: 'top',
    amplitude: 0.055,
  });

  // Final safety clearance for main south portal & hollow assay flue
  g.clearBox(78, grade + 1, d - WALL_T, 121, 62, d + 14);
  g.clearBox(FLUE_SHAFT.x0, FLUE_SHAFT.y0, FLUE_SHAFT.z0, FLUE_SHAFT.x1, FLUE_SHAFT.y1, FLUE_SHAFT.z1);

  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      +((x - cx) * VOXEL_SIZE).toFixed(4),
      +((y - minVY) * VOXEL_SIZE).toFixed(4),
      +((z - cz) * VOXEL_SIZE).toFixed(4),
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
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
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
        phase: +(idx * 0.79).toFixed(3),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.26,"y":0,"z":0.0234},"yaw":3.1416},"contactLocal":{"position":{"x":-1.26,"y":0,"z":-0.7266},"yaw":3.1416},"exitLocal":{"position":{"x":-1.26,"y":0,"z":0.0234},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.26,"y":0,"z":1.1859},"yaw":3.1416},"contactLocal":{"position":{"x":1.26,"y":0,"z":0.4359},"yaw":3.1416},"exitLocal":{"position":{"x":1.26,"y":0,"z":1.1859},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.26,"y":0,"z":-0.1719},"yaw":3.1416},"contactLocal":{"position":{"x":1.26,"y":0,"z":-0.8719},"yaw":3.1416},"exitLocal":{"position":{"x":1.26,"y":0,"z":-0.1719},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.26,0,-0.7266],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.26,0,0.4359]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.26,0,-0.8719],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8,11.8625,10.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5536,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.1888,"z":0,"hx":2.3712,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.4112,"z":0,"hx":2.1488,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.0032,0,0],[1.3368,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.1888,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.4112,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.5536,"z":0,"hx":2.0064,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.0464,"z":0,"hx":2.5136,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.5504,0,0],[0.7896,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.5536,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.0464,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
