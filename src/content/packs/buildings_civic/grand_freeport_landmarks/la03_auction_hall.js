/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_auction_hall.js
 * Standalone Skill 15 Mastercraft building module for LA03 Grand Freeport Landmarks:
 * Three-Story Octagonal Auction Hall (c9_fpt_octagonal_auction_hall).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_octagonal_auction_hall';

const VS = 0.075;
const DIM_X = 216;
const DIM_Y = 224;
const DIM_Z = 210;
const CX = 108;
const CZ = 105;

const GRADE = 8;
const FLOOR2 = 60;
const FLOOR3 = 108;
const PLATE = 154;

const RX = 88;
const RZ = 84;
const R_DIAG = 124;
const CHAMFER_STEP = 4;

export const facadePlan = Object.freeze({
  a: CX - RX,
  b: CX + RX,
  c: CZ - RZ,
  d: CZ + RZ,
  grade: GRADE,
  plate: PLATE,
});

const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2 - GRADE) * VS),
    r4((FLOOR3 - FLOOR2) * VS),
    r4((PLATE - FLOOR3) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      kind: 'auction_rotunda',
      floorY: r4(GRADE * VS),
      ceilingY: r4((FLOOR2 - 2) * VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * VS),
      hz: r4((RZ - 8) * VS),
    }),
    Object.freeze({
      roomId: 2,
      floorId: 1,
      kind: 'vip_box_gallery',
      floorY: r4(FLOOR2 * VS),
      ceilingY: r4((FLOOR3 - 2) * VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * VS),
      hz: r4((RZ - 8) * VS),
      atriumRadiusM: r4(42 * VS),
    }),
    Object.freeze({
      roomId: 3,
      floorId: 2,
      kind: 'clerestory_upper_gallery',
      floorY: r4(FLOOR3 * VS),
      ceilingY: r4((PLATE - 2) * VS),
      x: 0,
      z: 0,
      hx: r4((RX - 8) * VS),
      hz: r4((RZ - 8) * VS),
      atriumRadiusM: r4(48 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_nw_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4(-46 * VS),
      z: r4(-42 * VS),
      widthM: r4(14 * VS),
      runM: r4(48 * VS),
    }),
    Object.freeze({
      id: 'stair_ne_1_to_2',
      fromFloor: 0,
      toFloor: 1,
      x: r4(46 * VS),
      z: r4(-42 * VS),
      widthM: r4(14 * VS),
      runM: r4(48 * VS),
    }),
    Object.freeze({
      id: 'stair_nw_2_to_3',
      fromFloor: 1,
      toFloor: 2,
      x: r4(-46 * VS),
      z: r4(-42 * VS),
      widthM: r4(14 * VS),
      runM: r4(44 * VS),
    }),
    Object.freeze({
      id: 'stair_ne_2_to_3',
      fromFloor: 1,
      toFloor: 2,
      x: r4(46 * VS),
      z: r4(-42 * VS),
      widthM: r4(14 * VS),
      runM: r4(44 * VS),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      x: 0,
      y: r4(GRADE * VS),
      z: r4((RZ + 10) * VS),
      clearWidthM: r4(40 * VS),
      clearHeightM: r4(50 * VS),
    }),
    Object.freeze({
      id: 'rear_escrow_arch',
      face: 'rear',
      x: 0,
      y: r4(GRADE * VS),
      z: r4(-(RZ + 10) * VS),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(38 * VS),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '八角大拍卖厅',
  nameEn: 'Three-Story Octagonal Auction Hall',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'octagonal_rotunda',
  stories: 3,
  footprintW: 15.6,
  footprintD: 15.0,
  wallHeightM: 11.4,
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.6,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

// Quantized octagonal half-width at offset dz for greedy-efficient stepped ashlar chamfers
function octHalfX(dz, rx, rz, diag, step = CHAMFER_STEP) {
  const az = Math.abs(dz);
  if (az > rz) return -1;
  const qz = Math.floor(az / step) * step;
  const rawMaxX = Math.min(rx, diag - qz);
  if (rawMaxX < 0) return -1;
  return Math.min(rx, Math.floor(rawMaxX / step) * step + (step - 1));
}

function createMaterials() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthA: pal.foundationA,
    plinthB: pal.foundationB,
    plinthTrim: pal.foundationTrim,
    wallMain: pal.wallPrimary,
    wallWarm: pal.wallSecondary,
    wallDeep: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    oakLight: pal.timberLight,
    shutter: pal.shutterHex,
    domeMain: pal.roofPrimary,
    domeSub: pal.roofSecondary,
    domeLight: pal.roofLight,
    domeDark: pal.roofDark,
    ridge: pal.roofRidge,
    verdigris: pal.verdigrisHex,
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    crimson: pal.awningA,
    creamSilk: pal.awningB,
    bannerBlue: pal.bannerAccent,
    rosewood: 0x59241e,
    marbleLight: 0xf2eadc,
    marbleDark: 0x857867,
    lanternGlow: pal.lanternCore,
    windowWarm: pal.windowGlow,
    // Surface-crafted painters used on focal portal piers & pediment medallion
    pilasterCraft: paint('plaster', pal.pilasterStone),
    metalCraft: paint('metal', pal.bronzeMid),
  };
}

function fillOctagonLayer(g, y0, y1, rx, rz, diag, colorFn, matKey = 1, step = CHAMFER_STEP) {
  const isFn = typeof colorFn === 'function';
  for (let dz = -rz; dz <= rz; dz++) {
    const maxX = octHalfX(dz, rx, rz, diag, step);
    if (maxX < 0) continue;
    const z = CZ + dz;
    if (!isFn) {
      g.box(CX - maxX, y0, z, CX + maxX, y1, z, colorFn, matKey);
    } else {
      for (let y = y0; y <= y1; y++) {
        for (let dx = -maxX; dx <= maxX; dx++) {
          const x = CX + dx;
          g.set(x, y, z, colorFn(x, y, z), matKey);
        }
      }
    }
  }
}

function fillOctagonRing(g, y0, y1, rxOut, rzOut, diagOut, rxIn, rzIn, diagIn, colorFn, matKey = 1, step = CHAMFER_STEP) {
  const isFn = typeof colorFn === 'function';
  for (let dz = -rzOut; dz <= rzOut; dz++) {
    const maxX = octHalfX(dz, rxOut, rzOut, diagOut, step);
    if (maxX < 0) continue;
    const z = CZ + dz;
    const inMaxX = octHalfX(dz, rxIn, rzIn, diagIn, step);
    if (!isFn) {
      if (inMaxX < 0) {
        g.box(CX - maxX, y0, z, CX + maxX, y1, z, colorFn, matKey);
      } else {
        if (-maxX <= -inMaxX - 1) g.box(CX - maxX, y0, z, CX - inMaxX - 1, y1, z, colorFn, matKey);
        if (inMaxX + 1 <= maxX) g.box(CX + inMaxX + 1, y0, z, CX + maxX, y1, z, colorFn, matKey);
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        for (let dx = -maxX; dx <= maxX; dx++) {
          if (inMaxX >= 0 && Math.abs(dx) <= inMaxX) continue;
          const x = CX + dx;
          g.set(x, y, z, colorFn(x, y, z), matKey);
        }
      }
    }
  }
}

function buildPlinthAndFloors(g, m) {
  // Grounded stepped octagonal plinth from y=0 to y=GRADE
  fillOctagonLayer(g, 0, 2, RX + 4, RZ + 4, R_DIAG + 6, m.plinthA);
  fillOctagonLayer(g, 3, 5, RX + 2, RZ + 2, R_DIAG + 3, m.plinthB);
  fillOctagonLayer(g, 6, GRADE - 1, RX, RZ, R_DIAG, m.plinthTrim);

  // Checkerboard limestone & marble rotunda floor at y=GRADE (16x16 tiles for crisp greedy merging)
  fillOctagonLayer(g, GRADE, GRADE, RX - 1, RZ - 1, R_DIAG - 1, (x, y, z) => {
    const tile = ((Math.floor((x - CX) / 16) + Math.floor((z - CZ) / 16)) & 1) === 0;
    return tile ? m.marbleLight : m.wallWarm;
  });

  // Crimson carpet runner from South grand portal to central auction dais
  g.box(CX - 9, GRADE, CZ + 20, CX + 9, GRADE, CZ + RZ + 12, m.crimson);
  g.box(CX - 9, GRADE, CZ + 20, CX - 8, GRADE, CZ + RZ + 12, m.gilt);
  g.box(CX + 8, GRADE, CZ + 20, CX + 9, GRADE, CZ + RZ + 12, m.gilt);

  // Cardinal pavilion plinth pads seated solidly to y=0
  g.box(CX - 46, 0, CZ + RZ - 4, CX + 46, GRADE, CZ + RZ + 14, m.plinthB);
  g.box(CX - 48, 0, CZ + RZ + 12, CX + 48, 3, CZ + RZ + 19, m.plinthA);
  for (let step = 0; step < 4; step++) {
    const y = step * 2;
    g.box(CX - 28, y, CZ + RZ + 14 + (3 - step) * 2, CX + 28, y + 1, CZ + RZ + 15 + (3 - step) * 2, m.cornice);
  }

  // North Rear Escrow Loading Porch plinth
  g.box(CX - 42, 0, CZ - RZ - 14, CX + 42, GRADE, CZ - RZ + 4, m.plinthB);
  g.box(CX - 44, 0, CZ - RZ - 17, CX + 44, 4, CZ - RZ - 13, m.plinthA);

  // East & West Balcony Loggia plinths seated solidly to y=0
  g.box(CX - RX - 14, 0, CZ - 38, CX - RX + 4, GRADE, CZ + 38, m.plinthB);
  g.box(CX + RX - 4, 0, CZ - 38, CX + RX + 14, GRADE, CZ + 38, m.plinthB);
  g.box(CX - RX - 16, 0, CZ - 40, CX - RX - 13, 4, CZ + 40, m.plinthA);
  g.box(CX + RX + 13, 0, CZ - 40, CX + RX + 16, 4, CZ + 40, m.plinthA);
}

function buildOctagonalShell(g, m) {
  const wallT = 6;
  // Story 1 walls (y = GRADE+1 .. FLOOR2)
  fillOctagonRing(g, GRADE + 1, GRADE + 10, RX, RZ, R_DIAG, RX - wallT, RZ - wallT, R_DIAG - 8, m.plinthTrim);
  fillOctagonRing(g, GRADE + 11, FLOOR2 - 2, RX, RZ, R_DIAG, RX - wallT, RZ - wallT, R_DIAG - 8, m.wallMain);
  fillOctagonRing(g, FLOOR2 - 1, FLOOR2, RX, RZ, R_DIAG, RX - wallT, RZ - wallT, R_DIAG - 8, m.cornice);

  // Story 2 walls (y = FLOOR2+1 .. FLOOR3)
  fillOctagonRing(g, FLOOR2 + 1, FLOOR3 - 2, RX, RZ, R_DIAG, RX - wallT, RZ - wallT, R_DIAG - 8, m.wallMain);
  fillOctagonRing(g, FLOOR3 - 1, FLOOR3, RX, RZ, R_DIAG, RX - wallT, RZ - wallT, R_DIAG - 8, m.cornice);

  // Story 3 walls stepped in for tiered colonnaded drum silhouette (y = FLOOR3+1 .. PLATE)
  fillOctagonRing(g, FLOOR3 + 1, PLATE - 3, RX - 2, RZ - 2, R_DIAG - 4, RX - wallT - 2, RZ - wallT - 2, R_DIAG - 12, m.wallWarm);
  fillOctagonRing(g, PLATE - 2, PLATE, RX - 2, RZ - 2, R_DIAG - 4, RX - wallT - 2, RZ - wallT - 2, R_DIAG - 12, m.cornice);

  // Projecting horizontal stringcourses & gilt belt moldings around entire octagon
  for (const [bandY, ext, col] of [
    [FLOOR2 - 2, 3, m.cornice],
    [FLOOR2 + 1, 2, m.gilt],
    [FLOOR3 - 2, 3, m.cornice],
    [FLOOR3 + 1, 2, m.gilt],
    [PLATE - 3, 4, m.cornice],
    [PLATE, 5, m.gilt],
  ]) {
    fillOctagonRing(
      g,
      bandY,
      bandY + 1,
      RX + ext,
      RZ + ext,
      R_DIAG + Math.round(ext * 1.4),
      RX - 1,
      RZ - 1,
      R_DIAG - 2,
      col
    );
  }

  // Stepped corner buttress pilasters at all 8 octagonal vertices (full height y=0..PLATE+15)
  const verts = [
    [RX, R_DIAG - RX],
    [RX, -(R_DIAG - RX)],
    [-RX, R_DIAG - RX],
    [-RX, -(R_DIAG - RX)],
    [R_DIAG - RZ, RZ],
    [-(R_DIAG - RZ), RZ],
    [R_DIAG - RZ, -RZ],
    [-(R_DIAG - RZ), -RZ],
  ];
  for (const [vx, vz] of verts) {
    const px = CX + vx;
    const pz = CZ + vz;
    g.box(px - 4, 0, pz - 4, px + 4, GRADE + 10, pz + 4, m.quoinDark);
    g.box(px - 3, GRADE + 11, pz - 3, px + 3, FLOOR2 - 3, pz + 3, m.pilaster);
    g.box(px - 3, FLOOR2 - 2, pz - 3, px + 3, FLOOR2 + 1, pz + 3, m.quoinLight);
    g.box(px - 3, FLOOR2 + 2, pz - 3, px + 3, FLOOR3 - 3, pz + 3, m.pilaster);
    g.box(px - 3, FLOOR3 - 2, pz - 3, px + 3, FLOOR3 + 1, pz + 3, m.quoinLight);
    g.box(px - 3, FLOOR3 + 2, pz - 3, px + 3, PLATE + 2, pz + 3, m.pilaster);
    // Bronze capital & finial urn atop each corner pier
    g.box(px - 4, PLATE + 3, pz - 4, px + 4, PLATE + 5, pz + 4, m.cornice);
    g.box(px - 2, PLATE + 6, pz - 2, px + 2, PLATE + 11, pz + 2, m.bronze);
    g.box(px - 1, PLATE + 12, pz - 1, px + 1, PLATE + 15, pz + 1, m.gilt);
  }

  // Solid paneled classical parapet wall with bronze coping at roof plate (y = PLATE+1 .. PLATE+8)
  fillOctagonRing(g, PLATE + 1, PLATE + 2, RX + 2, RZ + 2, R_DIAG + 4, RX - 1, RZ - 1, R_DIAG - 1, m.cornice);
  fillOctagonRing(g, PLATE + 3, PLATE + 6, RX + 1, RZ + 1, R_DIAG + 2, RX - 1, RZ - 1, R_DIAG - 1, m.wallDeep);
  fillOctagonRing(g, PLATE + 7, PLATE + 8, RX + 2, RZ + 2, R_DIAG + 4, RX - 1, RZ - 1, R_DIAG - 1, m.bronze);
}

function carveDiagonalFacetWindows(g, m, glassSpecList) {
  // Carve one monumental tall arched window per story on each of the 4 diagonal octagonal facets
  const signs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  const stories = [
    { y0: GRADE + 14, h: 32, wHalf: 10, isUpper: false },
    { y0: FLOOR2 + 12, h: 30, wHalf: 10, isUpper: true },
    { y0: FLOOR3 + 10, h: 28, wHalf: 9, isUpper: true },
  ];

  for (const [sx, sz] of signs) {
    const mx = CX + sx * 62;
    const mz = CZ + sz * 62;
    for (const st of stories) {
      const radius = st.wHalf;
      const spring = st.y0 + st.h - radius;

      for (let t = -radius; t <= radius; t++) {
        const archTop = spring + Math.round(Math.sqrt(Math.max(0, radius * radius - t * t)));
        for (let d = -9; d <= 3; d++) {
          const vx = mx + sx * t + sx * d;
          const vz = mz - sz * t + sz * d;
          g.clearBox(vx, st.y0, vz, vx, archTop, vz);
        }
        // Stone sill & gilt drip hood
        for (let d = 0; d <= 3; d++) {
          const vx = mx + sx * t + sx * d;
          const vz = mz - sz * t + sz * d;
          g.set(vx, st.y0 - 2, vz, m.cornice);
          g.set(vx, st.y0 - 1, vz, m.gilt);
          g.set(vx, archTop + 1, vz, m.pilaster);
          g.set(vx, archTop + 2, vz, m.bronze);
        }
        if (t === 0) {
          g.box(mx, st.y0, mz, mx, archTop, mz, m.oakDark);
        }
      }

      // Flanking stepped pilasters on diagonal facet
      for (const sideT of [-radius - 3, radius + 3]) {
        const px = mx + sx * sideT + sx * 2;
        const pz = mz - sz * sideT + sz * 2;
        g.box(px - 1, st.y0 - 2, pz - 1, px + 1, spring + 2, pz + 1, m.pilaster);
      }

      const rotY = sx * sz > 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
      glassSpecList.push({
        vx: mx - sx * 1.5,
        vy: st.y0 + st.h * 0.48,
        vz: mz - sz * 1.5,
        wVox: radius * 2 * Math.SQRT2 * 0.92,
        hVox: st.h * 0.94,
        rotY,
        tint: st.isUpper ? 0xd9c28c : 0x9ec4cf,
      });
    }
  }
}

function buildCardinalPavilions(g, m, glassSpecList, clothSpecList) {
  // 1. FRONT (+Z, South) GRAND DOUBLE-ARCH PORTICO
  const frontPlane = CZ + RZ;
  const frontFrame = wallFrame(g, 'front', frontPlane);

  for (const px of [CX - 42, CX - 22, CX + 22, CX + 42]) {
    steppedPier(frontFrame, {
      center: px,
      base: 0,
      spring: FLOOR2 - 4,
      half: 4,
      stone: m.pilasterCraft,
      trim: m.cornice,
    });
    g.box(px - 4, 0, frontPlane + 6, px + 4, GRADE + 6, frontPlane + 14, m.quoinDark);
    g.box(px - 3, GRADE + 7, frontPlane + 7, px + 3, FLOOR2 - 6, frontPlane + 13, m.pilaster);
    g.box(px - 4, FLOOR2 - 5, frontPlane + 6, px + 4, FLOOR2 - 1, frontPlane + 14, m.cornice);
    g.box(px - 3, FLOOR2 - 3, frontPlane + 13, px + 3, FLOOR2 - 2, frontPlane + 14, m.gilt);
  }

  // Clear grand main portal (40 vox wide = 3.0m >= 2.8m, 50 vox high = 3.75m >= 3.6m)
  g.clearBox(CX - 20, GRADE + 1, frontPlane - 12, CX + 20, GRADE + 50, frontPlane + 8);
  archRing(frontFrame, {
    center: CX,
    spring: GRADE + 32,
    radius: 20,
    thickness: 5,
    depth: 10,
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.gilt,
  });
  const porticoOut = wallFrame(g, 'front', frontPlane + 11);
  archRing(porticoOut, {
    center: CX,
    spring: GRADE + 34,
    radius: 18,
    thickness: 4,
    depth: 4,
    stone: m.cornice,
    joint: m.quoinDark,
    key: m.gilt,
  });
  g.box(CX - 46, FLOOR2 - 2, frontPlane, CX + 46, FLOOR2 + 4, frontPlane + 15, m.cornice);
  g.box(CX - 46, FLOOR2 + 1, frontPlane + 14, CX + 46, FLOOR2 + 2, frontPlane + 15, m.gilt);

  // Portico 2nd-floor balustrade terrace
  g.box(CX - 44, FLOOR2 + 5, frontPlane + 12, CX + 44, FLOOR2 + 6, frontPlane + 14, m.cornice);
  g.box(CX - 44, FLOOR2 + 13, frontPlane + 12, CX + 44, FLOOR2 + 14, frontPlane + 14, m.cornice);
  for (let x = CX - 42; x <= CX + 42; x += 8) {
    g.box(x - 1, FLOOR2 + 7, frontPlane + 13, x + 1, FLOOR2 + 12, frontPlane + 14, m.pilaster);
  }

  // 2nd & 3rd floor front arched gallery windows + stepped piers
  for (const [storyBase, winH, winR] of [
    [FLOOR2 + 8, 30, 10],
    [FLOOR3 + 6, 28, 9],
  ]) {
    for (const px of [CX - 34, CX - 13, CX + 13, CX + 34]) {
      steppedPier(frontFrame, {
        center: px,
        base: storyBase - 4,
        spring: storyBase + winH - 2,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
    }
    for (const wx of [CX - 23, CX, CX + 23]) {
      const r = wx === CX ? winR : winR - 2;
      const spring = storyBase + winH - r;
      g.clearBox(wx - r, storyBase, frontPlane - 10, wx + r, spring, frontPlane + 4);
      for (let dx = -r; dx <= r; dx++) {
        const top = spring + Math.round(Math.sqrt(Math.max(0, r * r - dx * dx)));
        g.clearBox(wx + dx, spring, frontPlane - 10, wx + dx, top, frontPlane + 4);
      }
      archRing(frontFrame, {
        center: wx,
        spring,
        radius: r,
        thickness: 3,
        depth: 5,
        stone: m.cornice,
        joint: m.quoinDark,
        key: m.gilt,
      });
      g.box(wx, storyBase, frontPlane - 2, wx, spring + r - 1, frontPlane - 2, m.oakDark);
      g.box(wx - r + 1, storyBase + Math.floor(winH * 0.45), frontPlane - 2, wx + r - 1, storyBase + Math.floor(winH * 0.45), frontPlane - 2, m.oakDark);
      glassSpecList.push({
        vx: wx,
        vy: storyBase + winH * 0.48,
        vz: frontPlane - 2.5,
        wVox: r * 2 - 1,
        hVox: winH - 1,
        rotY: 0,
        tint: 0xd9c28c,
      });
    }
  }
  // Sculpted classical pediment crown above front portico at PLATE
  for (let step = 0; step <= 14; step += 2) {
    const hw = 40 - step * 2;
    g.box(CX - hw, PLATE + 2 + step, frontPlane - 2, CX + hw, PLATE + 3 + step, frontPlane + 6, m.wallWarm);
    g.box(CX - hw, PLATE + 2 + step, frontPlane + 4, CX - hw + 3, PLATE + 3 + step, frontPlane + 6, m.cornice);
    g.box(CX + hw - 3, PLATE + 2 + step, frontPlane + 4, CX + hw, PLATE + 3 + step, frontPlane + 6, m.cornice);
  }
  g.box(CX - 40, PLATE + 2, frontPlane + 4, CX + 40, PLATE + 4, frontPlane + 7, m.cornice);
  g.box(CX - 6, PLATE + 5, frontPlane + 6, CX + 6, PLATE + 11, frontPlane + 8, m.metalCraft);
  g.box(CX - 2, PLATE + 7, frontPlane + 7, CX + 2, PLATE + 9, frontPlane + 9, m.lanternGlow, 'emissive_lantern');

  clothSpecList.push(
    { vx: CX, vy: FLOOR2 - 3, vz: frontPlane + 17, wM: 3.8, hM: 1.5, rot: [-0.46, 0, 0], tint: m.pal.awningA, pin: 'top', amp: 0.08 },
    { vx: CX - 29, vy: FLOOR2 - 14, vz: frontPlane + 15.5, wM: 0.95, hM: 2.8, rot: [0, 0, 0], tint: m.pal.bannerAccent, pin: 'top', amp: 0.11 },
    { vx: CX + 29, vy: FLOOR2 - 14, vz: frontPlane + 15.5, wM: 0.95, hM: 2.8, rot: [0, 0, 0], tint: m.pal.bannerAccent, pin: 'top', amp: 0.11 }
  );

  // 2. REAR (-Z, North) VAULTED ESCROW LOADING PORCH
  const rearPlane = CZ - RZ;
  const rearFrame = wallFrame(g, 'rear', rearPlane);

  for (const px of [CX - 38, CX - 18, CX + 18, CX + 38]) {
    steppedPier(rearFrame, {
      center: px,
      base: 0,
      spring: FLOOR2 - 4,
      half: 4,
      stone: m.pilaster,
      trim: m.cornice,
    });
    g.box(px - 3, 0, rearPlane - 12, px + 3, FLOOR2 - 3, rearPlane - 6, m.pilaster);
    g.box(px - 4, FLOOR2 - 4, rearPlane - 13, px + 4, FLOOR2 + 1, rearPlane - 5, m.cornice);
  }
  g.clearBox(CX - 15, GRADE + 1, rearPlane - 6, CX + 15, GRADE + 38, rearPlane + 10);
  archRing(rearFrame, {
    center: CX,
    spring: GRADE + 24,
    radius: 15,
    thickness: 4,
    depth: 9,
    stone: m.pilaster,
    joint: m.quoinDark,
    key: m.bronze,
  });
  for (let gx = CX - 12; gx <= CX + 12; gx += 6) {
    g.box(gx, GRADE + 28, rearPlane - 1, gx, GRADE + 38, rearPlane - 1, m.iron);
  }
  g.box(CX - 15, GRADE + 28, rearPlane - 1, CX + 15, GRADE + 29, rearPlane - 1, m.bronze);

  g.box(CX - 42, FLOOR2 - 1, rearPlane - 13, CX + 42, FLOOR2 + 3, rearPlane, m.cornice);
  g.box(CX - 40, FLOOR2 + 4, rearPlane - 12, CX + 40, FLOOR2 + 5, rearPlane - 10, m.cornice);
  g.box(CX - 40, FLOOR2 + 11, rearPlane - 12, CX + 40, FLOOR2 + 12, rearPlane - 10, m.cornice);
  for (let x = CX - 38; x <= CX + 38; x += 8) {
    g.box(x - 1, FLOOR2 + 6, rearPlane - 12, x + 1, FLOOR2 + 10, rearPlane - 11, m.pilaster);
  }

  for (const [storyBase, winH, winR] of [
    [FLOOR2 + 8, 28, 9],
    [FLOOR3 + 6, 26, 8],
  ]) {
    for (const px of [CX - 34, CX - 13, CX + 13, CX + 34]) {
      steppedPier(rearFrame, {
        center: px,
        base: storyBase - 4,
        spring: storyBase + winH - 2,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
    }
    for (const wx of [CX - 23, CX, CX + 23]) {
      const r = wx === CX ? winR : winR - 2;
      const spring = storyBase + winH - r;
      g.clearBox(wx - r, storyBase, rearPlane - 4, wx + r, spring, rearPlane + 10);
      for (let dx = -r; dx <= r; dx++) {
        const top = spring + Math.round(Math.sqrt(Math.max(0, r * r - dx * dx)));
        g.clearBox(wx + dx, spring, rearPlane - 4, wx + dx, top, rearPlane + 10);
      }
      archRing(rearFrame, {
        center: wx,
        spring,
        radius: r,
        thickness: 3,
        depth: 5,
        stone: m.cornice,
        joint: m.quoinDark,
        key: m.bronze,
      });
      g.box(wx, storyBase, rearPlane + 2, wx, spring + r - 1, rearPlane + 2, m.oakDark);
      glassSpecList.push({
        vx: wx,
        vy: storyBase + winH * 0.48,
        vz: rearPlane + 2.5,
        wVox: r * 2 - 1,
        hVox: winH - 1,
        rotY: Math.PI,
        tint: 0x9ec4cf,
      });
    }
  }
  for (let step = 0; step <= 10; step += 2) {
    const hw = 32 - step * 2;
    g.box(CX - hw, PLATE + 2 + step, rearPlane - 4, CX + hw, PLATE + 3 + step, rearPlane + 2, m.cornice);
  }
  clothSpecList.push({
    vx: CX,
    vy: FLOOR2 - 3,
    vz: rearPlane - 15.5,
    wM: 3.2,
    hM: 1.35,
    rot: [-0.44, Math.PI, 0],
    tint: m.pal.awningB,
    pin: 'top',
    amp: 0.08,
  });

  // 3. EAST (+X) & WEST (-X) STEPPED BALCONY LOGGIAS
  for (const [faceName, sign] of [
    ['left', -1],
    ['right', 1],
  ]) {
    const plane = CX + sign * RX;
    const sideFrame = wallFrame(g, faceName, plane);
    const rotY = sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;

    for (const pz of [CZ - 34, CZ - 12, CZ + 12, CZ + 34]) {
      steppedPier(sideFrame, {
        center: pz,
        base: 0,
        spring: FLOOR2 - 4,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      const xOut0 = sign > 0 ? plane + 6 : plane - 12;
      const xOut1 = sign > 0 ? plane + 12 : plane - 6;
      g.box(xOut0, 0, pz - 3, xOut1, FLOOR2 - 2, pz + 3, m.pilaster);
      g.box(xOut0 - 1, FLOOR2 - 4, pz - 4, xOut1 + 1, FLOOR2 + 1, pz + 4, m.cornice);
    }

    for (const wz of [CZ - 23, CZ, CZ + 23]) {
      const r = wz === CZ ? 9 : 7;
      const spring = GRADE + 26;
      const x0 = Math.min(plane - sign * 8, plane + sign * 3);
      const x1 = Math.max(plane - sign * 8, plane + sign * 3);
      g.clearBox(x0, GRADE + 12, wz - r, x1, spring, wz + r);
      for (let dz = -r; dz <= r; dz++) {
        const top = spring + Math.round(Math.sqrt(Math.max(0, r * r - dz * dz)));
        g.clearBox(x0, spring, wz + dz, x1, top, wz + dz);
      }
      archRing(sideFrame, {
        center: wz,
        spring,
        radius: r,
        thickness: 3,
        depth: 5,
        stone: m.cornice,
        joint: m.quoinDark,
        key: m.gilt,
      });
      g.box(plane - sign * 2, GRADE + 12, wz, plane - sign * 2, spring + r - 1, wz, m.oakDark);
      glassSpecList.push({
        vx: plane - sign * 2.5,
        vy: GRADE + 12 + (spring + r - (GRADE + 12)) * 0.48,
        vz: wz,
        wVox: r * 2 - 1,
        hVox: spring + r - (GRADE + 12) - 1,
        rotY,
        tint: 0x9ec4cf,
      });
    }

    const bx0 = sign > 0 ? plane : plane - 13;
    const bx1 = sign > 0 ? plane + 13 : plane;
    g.box(bx0, FLOOR2 - 1, CZ - 38, bx1, FLOOR2 + 3, CZ + 38, m.cornice);
    const railX0 = sign > 0 ? plane + 10 : plane - 12;
    const railX1 = sign > 0 ? plane + 12 : plane - 10;
    g.box(railX0, FLOOR2 + 4, CZ - 36, railX1, FLOOR2 + 5, CZ + 36, m.cornice);
    g.box(railX0, FLOOR2 + 12, CZ - 36, railX1, FLOOR2 + 13, CZ + 36, m.cornice);
    for (let z = CZ - 34; z <= CZ + 34; z += 8) {
      g.box(railX0, FLOOR2 + 6, z - 1, railX1, FLOOR2 + 11, z + 1, m.pilaster);
    }

    for (const [storyBase, winH, winR] of [
      [FLOOR2 + 6, 30, 9],
      [FLOOR3 + 6, 26, 8],
    ]) {
      for (const pz of [CZ - 34, CZ - 12, CZ + 12, CZ + 34]) {
        steppedPier(sideFrame, {
          center: pz,
          base: storyBase - 4,
          spring: storyBase + winH - 2,
          half: 3,
          stone: m.pilaster,
          trim: m.cornice,
        });
      }
      for (const wz of [CZ - 23, CZ, CZ + 23]) {
        const r = wz === CZ ? winR : winR - 2;
        const spring = storyBase + winH - r;
        const x0 = Math.min(plane - sign * 10, plane + sign * 4);
        const x1 = Math.max(plane - sign * 10, plane + sign * 4);
        g.clearBox(x0, storyBase, wz - r, x1, spring, wz + r);
        for (let dz = -r; dz <= r; dz++) {
          const top = spring + Math.round(Math.sqrt(Math.max(0, r * r - dz * dz)));
          g.clearBox(x0, spring, wz + dz, x1, top, wz + dz);
        }
        archRing(sideFrame, {
          center: wz,
          spring,
          radius: r,
          thickness: 3,
          depth: 5,
          stone: m.cornice,
          joint: m.quoinDark,
          key: m.gilt,
        });
        if (!(storyBase === FLOOR2 + 6 && wz === CZ)) {
          g.box(plane - sign * 2, storyBase, wz, plane - sign * 2, spring + r - 1, wz, m.oakDark);
          glassSpecList.push({
            vx: plane - sign * 2.5,
            vy: storyBase + winH * 0.48,
            vz: wz,
            wVox: r * 2 - 1,
            hVox: winH - 1,
            rotY,
            tint: 0xd9c28c,
          });
        }
      }
    }

    for (let step = 0; step <= 10; step += 2) {
      const hw = 30 - step * 2;
      g.box(plane - 2, PLATE + 2 + step, CZ - hw, plane + 2, PLATE + 3 + step, CZ + hw, m.cornice);
    }

    clothSpecList.push({
      vx: plane + sign * 15,
      vy: FLOOR2 - 3,
      vz: CZ,
      wM: 3.4,
      hM: 1.4,
      rot: [-0.44, rotY, 0],
      tint: sign > 0 ? m.pal.awningA : m.pal.awningB,
      pin: 'top',
      amp: 0.09,
    });
  }
}

function buildExteriorLanterns(g, m) {
  const spots = [
    [CX - 25, GRADE + 30, CZ + RZ + 14],
    [CX + 25, GRADE + 30, CZ + RZ + 14],
    [CX - 20, GRADE + 26, CZ - RZ - 13],
    [CX + 20, GRADE + 26, CZ - RZ - 13],
    [CX - RX - 13, GRADE + 28, CZ - 12],
    [CX - RX - 13, GRADE + 28, CZ + 12],
    [CX + RX + 13, GRADE + 28, CZ - 12],
    [CX + RX + 13, GRADE + 28, CZ + 12],
  ];
  for (const [lx, ly, lz] of spots) {
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly + 4, lz + 1, m.bronze);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, m.lanternGlow, 'emissive_lantern');
    g.set(lx, ly + 5, lz, m.gilt);
  }
}

function buildInteriorRotunda(g, m) {
  // 1. Central Stepped Rosewood & Gilt-Bronze Auction Dais (y = GRADE+1 .. GRADE+6)
  for (let tier = 0; tier < 3; tier++) {
    const r = 22 - tier * 4;
    const diag = Math.round(r * 1.42);
    fillOctagonLayer(g, GRADE + 1 + tier * 2, GRADE + 2 + tier * 2, r, r, diag, m.rosewood);
    fillOctagonRing(g, GRADE + 2 + tier * 2, GRADE + 2 + tier * 2, r, r, diag, r - 2, r - 2, diag - 2, m.gilt);
  }
  g.box(CX - 5, GRADE + 7, CZ - 9, CX + 5, GRADE + 18, CZ - 3, m.oakDark);
  g.box(CX - 6, GRADE + 18, CZ - 10, CX + 6, GRADE + 20, CZ - 2, m.gilt);
  g.box(CX - 4, GRADE + 7, CZ + 4, CX + 4, GRADE + 14, CZ + 10, m.crimson);
  g.box(CX - 3, GRADE + 15, CZ + 5, CX + 3, GRADE + 16, CZ + 9, m.gilt);

  // 2. Eight monumental interior columns supporting the 2nd & 3rd floor ring galleries
  const colR = 46;
  for (let i = 0; i < 8; i++) {
    const ang = (i + 0.5) * (Math.PI / 4);
    const colX = CX + Math.round(Math.cos(ang) * colR);
    const colZ = CZ + Math.round(Math.sin(ang) * colR);
    g.box(colX - 3, GRADE, colZ - 3, colX + 3, GRADE + 6, colZ + 3, m.quoinDark);
    g.box(colX - 2, GRADE + 7, colZ - 2, colX + 2, PLATE - 2, colZ + 2, m.pilaster);
    for (const capY of [FLOOR2 - 4, FLOOR3 - 4, PLATE - 5]) {
      g.box(colX - 3, capY, colZ - 3, colX + 3, capY + 2, colZ + 3, m.gilt);
    }
  }

  // 3. 2nd Floor Ring VIP Viewing Balcony (y = FLOOR2-2 .. FLOOR2)
  fillOctagonRing(g, FLOOR2 - 2, FLOOR2 - 1, RX - 6, RZ - 6, R_DIAG - 8, 42, 40, 58, m.oakDark);
  fillOctagonRing(g, FLOOR2, FLOOR2, RX - 6, RZ - 6, R_DIAG - 8, 42, 40, 58, m.oakPlank);
  fillOctagonRing(g, FLOOR2 + 1, FLOOR2 + 11, 44, 42, 62, 40, 38, 56, m.oakDark);
  fillOctagonRing(g, FLOOR2 + 12, FLOOR2 + 13, 44, 42, 62, 40, 38, 56, m.gilt);

  // 4. 3rd Floor Upper Ring Gallery (y = FLOOR3-2 .. FLOOR3)
  fillOctagonRing(g, FLOOR3 - 2, FLOOR3 - 1, RX - 8, RZ - 8, R_DIAG - 10, 48, 46, 66, m.oakDark);
  fillOctagonRing(g, FLOOR3, FLOOR3, RX - 8, RZ - 8, R_DIAG - 10, 48, 46, 66, m.oakPlank);
  fillOctagonRing(g, FLOOR3 + 1, FLOOR3 + 11, 50, 48, 70, 46, 44, 64, m.oakDark);
  fillOctagonRing(g, FLOOR3 + 12, FLOOR3 + 13, 50, 48, 70, 46, 44, 64, m.gilt);

  // 5. Dual Symmetrical Carved Stepped Grand Staircases (NW & NE quadrants)
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? CX - 64 : CX + 50;
    const x1 = sx < 0 ? CX - 50 : CX + 64;
    const steps1 = 26;
    for (let i = 0; i < steps1; i++) {
      const sy = GRADE + 1 + i * 2;
      const sz = CZ - 14 - Math.round(i * 1.8);
      g.clearBox(x0, sy + 2, sz - 2, x1, Math.min(FLOOR2 + 24, sy + 30), sz + 2);
      g.box(x0, Math.max(GRADE, sy - 3), sz - 1, x1, sy, sz + 1, m.wallWarm);
      g.box(x0, sy + 1, sz - 1, x1, sy + 1, sz + 1, m.oakPlank);
      const railX = sx < 0 ? x1 : x0;
      g.box(railX, sy + 2, sz, railX, sy + 10, sz, m.gilt);
    }

    const steps2 = 24;
    for (let i = 0; i < steps2; i++) {
      const sy = FLOOR2 + 1 + i * 2;
      const sz = CZ - 56 + Math.round(i * 1.8);
      const ux0 = sx < 0 ? CX - 72 : CX + 60;
      const ux1 = sx < 0 ? CX - 60 : CX + 72;
      g.clearBox(ux0, sy + 2, sz - 2, ux1, Math.min(FLOOR3 + 22, sy + 28), sz + 2);
      g.box(ux0, Math.max(FLOOR2, sy - 3), sz - 1, ux1, sy, sz + 1, m.oakDark);
      g.box(ux0, sy + 1, sz - 1, ux1, sy + 1, sz + 1, m.oakPlank);
      const railX = sx < 0 ? ux1 : ux0;
      g.box(railX, sy + 2, sz, railX, sy + 10, sz, m.gilt);
    }
  }
}

function buildDomeAndOculusLantern(g, m, glassSpecList) {
  // 1. Stepped Ribbed Octagonal Dome in 3-voxel vertical courses (y = PLATE .. PLATE + 42 = 196)
  const domeH = 42;
  const baseRx = RX - 4;
  const baseRz = RZ - 4;
  const topR = 20;

  for (let dy = 0; dy <= domeH; dy += 3) {
    const t = dy / domeH;
    const curve = Math.cos(t * Math.PI * 0.48);
    const rx = Math.max(topR, Math.round((topR + (baseRx - topR) * Math.pow(curve, 0.85)) / 4) * 4);
    const rz = Math.max(topR, Math.round((topR + (baseRz - topR) * Math.pow(curve, 0.85)) / 4) * 4);
    const diag = Math.round(((rx + rz) * 0.71) / 4) * 4;
    const y0 = PLATE + dy;
    const y1 = Math.min(PLATE + domeH, y0 + 2);

    const rxIn = Math.max(topR - 4, rx - 6);
    const rzIn = Math.max(topR - 4, rz - 6);
    const diagIn = Math.max(Math.round((topR - 4) * 1.41), diag - 8);

    const courseCol = dy % 12 === 0 ? m.verdigris : dy % 6 === 0 ? m.domeSub : m.domeMain;
    fillOctagonRing(g, y0, y1, rx, rz, diag, rxIn, rzIn, diagIn, courseCol);

    // 4 cardinal gilt-bronze structural ribs + 8 vertex ribs projecting proud
    g.box(CX - 2, y0, CZ - rz - 1, CX + 2, y1, CZ - rz + 2, m.gilt);
    g.box(CX - 2, y0, CZ + rz - 2, CX + 2, y1, CZ + rz + 1, m.gilt);
    g.box(CX - rx - 1, y0, CZ - 2, CX - rx + 2, y1, CZ + 2, m.gilt);
    g.box(CX + rx - 2, y0, CZ - 2, CX + rx + 1, y1, CZ + 2, m.gilt);

    const vxOff = Math.max(0, diag - rz);
    const vzOff = Math.max(0, diag - rx);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        g.box(CX + sx * rx - 1, y0, CZ + sz * vzOff - 1, CX + sx * rx + 1, y1, CZ + sz * vzOff + 1, m.gilt);
        g.box(CX + sx * vxOff - 1, y0, CZ + sz * rz - 1, CX + sx * vxOff + 1, y1, CZ + sz * rz + 1, m.gilt);
      }
    }
  }

  // Stepped collar ring at crown of dome (y = 194 .. 197)
  fillOctagonRing(g, 194, 196, 24, 24, 32, 16, 16, 22, m.cornice);
  fillOctagonRing(g, 197, 197, 24, 24, 32, 16, 16, 22, m.gilt);

  // 2. Octagonal Glazed Oculus Lantern (y = 198 .. 212)
  const lR = 18;
  const lDiag = 25;
  const lanternVerts = [
    [lR, lDiag - lR],
    [lR, -(lDiag - lR)],
    [-lR, lDiag - lR],
    [-lR, -(lDiag - lR)],
    [lDiag - lR, lR],
    [-(lDiag - lR), lR],
    [lDiag - lR, -lR],
    [-(lDiag - lR), -lR],
  ];
  for (const [vx, vz] of lanternVerts) {
    g.box(CX + vx - 1, 197, CZ + vz - 1, CX + vx + 1, 212, CZ + vz + 1, m.pilaster);
    g.set(CX + vx, 211, CZ + vz, m.gilt);
  }
  for (let i = 0; i < 8; i++) {
    const ang = i * (Math.PI / 4);
    const px = CX + Math.sin(ang) * (lR - 1);
    const pz = CZ + Math.cos(ang) * (lR - 1);
    glassSpecList.push({
      vx: px,
      vy: 204.5,
      vz: pz,
      wVox: 12,
      hVox: 13,
      rotY: ang,
      tint: 0xffe4a8,
    });
  }

  // Lantern cornice & mini verdigris cupola (y = 212 .. 218)
  fillOctagonLayer(g, 212, 213, 20, 20, 28, m.cornice);
  for (let dy = 0; dy <= 4; dy += 2) {
    const r = Math.max(4, 16 - dy * 3);
    fillOctagonLayer(g, 214 + dy, 215 + dy, r, r, Math.round(r * 1.4), dy % 4 === 0 ? m.verdigris : m.bronze);
  }

  // Gilt-bronze spire & finial orb (y = 219 .. 223)
  g.box(CX - 2, 219, CZ - 2, CX + 2, 220, CZ + 2, m.bronze);
  g.box(CX - 1, 221, CZ - 1, CX + 1, 222, CZ + 1, m.gilt);
  g.set(CX, 223, CZ, m.lanternGlow, 'emissive_lantern');

  // 3. Suspended Gilt-Bronze & Lantern Chandelier hanging into the central atrium
  g.box(CX, 126, CZ, CX, 212, CZ, m.bronze);
  fillOctagonRing(g, 122, 126, 16, 16, 22, 12, 12, 16, m.gilt);
  for (let i = 0; i < 8; i++) {
    const ang = i * (Math.PI / 4);
    const lx = CX + Math.round(Math.cos(ang) * 14);
    const lz = CZ + Math.round(Math.sin(ang) * 14);
    g.box(lx - 1, 127, lz - 1, lx + 1, 130, lz + 1, m.lanternGlow, 'emissive_lantern');
  }
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y++) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z++) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x++) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const offX = -((minX + maxX + 1) * 0.5) * VS;
  const offY = -(minY * VS);
  const offZ = -((minZ + maxZ + 1) * 0.5) * VS;
  return { offX, offY, offZ };
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndFloors(g, m);
  buildOctagonalShell(g, m);
  carveDiagonalFacetWindows(g, m, glassSpecs);
  buildCardinalPavilions(g, m, glassSpecs, clothSpecs);
  buildExteriorLanterns(g, m);
  buildInteriorRotunda(g, m);
  buildDomeAndOculusLantern(g, m, glassSpecs);

  const { offX, offY, offZ } = measureOffsets(g);
  const mX = (vx) => r4((vx + 0.5) * VS + offX);
  const mY = (vy) => r4(vy * VS + offY);
  const mZ = (vz) => r4((vz + 0.5) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) => {
      const item = {
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * VS), r4(p.hVox * VS)]),
        tint: p.tint,
      };
      if (p.rotY) item.rotation = Object.freeze([0, r4(p.rotY), 0]);
      return Object.freeze(item);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.09,
      })
    )
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.6,"z":8.475},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.6,"z":7.575},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.6,"z":8.475},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-2.1,"y":0.6,"z":-0.675},"yaw":3.1416},"contactLocal":{"position":{"x":-2.1,"y":0.6,"z":-1.425},"yaw":3.1416},"exitLocal":{"position":{"x":-2.1,"y":0.6,"z":-0.675},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":2.1,"y":0.6,"z":1.605},"yaw":3.1416},"contactLocal":{"position":{"x":2.1,"y":0.6,"z":0.855},"yaw":3.1416},"exitLocal":{"position":{"x":2.1,"y":0.6,"z":1.605},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":2.1,"y":0.6,"z":-1.01},"yaw":3.1416},"contactLocal":{"position":{"x":2.1,"y":0.6,"z":-1.71},"yaw":3.1416},"exitLocal":{"position":{"x":2.1,"y":0.6,"z":-1.01},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.6,7.575]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-2.1,0.6,-1.425],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[2.1,0.6,0.855]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[2.1,0.6,-1.71],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.475,17.6,16.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.3356,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.8591,0.5,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.3356,0.5,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.8591,"z":0,"hx":3.0974,"hz":5.871,"floorY":0.5,"ceiling":3.85},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":3.1374,"z":0,"hx":2.8191,"hz":5.871,"floorY":0.5,"ceiling":3.85},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.8591,"z":0,"hx":3.0974,"hz":5.871,"floorY":4.5,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":3.1374,"z":0,"hx":2.8191,"hz":5.871,"floorY":4.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3104,0.5,0],[1.7279,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.3104,4.5,0],[1.7279,4.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.8591,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[3.1374,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.8591,4.5,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[3.1374,4.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.3356,"z":0,"hx":2.6209,"hz":5.871,"floorY":0.5,"ceiling":3.85},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.6609,"z":0,"hx":3.2957,"hz":5.871,"floorY":0.5,"ceiling":3.85},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.3356,"z":0,"hx":2.6209,"hz":5.871,"floorY":4.5,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.6609,"z":0,"hx":3.2957,"hz":5.871,"floorY":4.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-2.0251,0.5,0],[1.013,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-2.0251,4.5,0],[1.013,4.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.3356,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.6609,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.3356,4.5,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.6609,4.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
