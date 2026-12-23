/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_tide_clock_arch.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_bronze_tide_clock_arch` (Bronze Tide-Clock Harbor Archway).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_bronze_tide_clock_arch';

const VOXEL_M = 1 / 16;
const DIM_X = 210;
const DIM_Y = 180;
const DIM_Z = 172;

// Grounded outer plinth bounds X=4..205, Z=4..167 establish bottom-center pivot at (105, 0, 86).
const PLINTH_X0 = 4;
const PLINTH_X1 = 205;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 167;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 105
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 86

const GRADE = 8;
const FLOOR2_Y = 76;
const PLATE = 128;

export const facadePlan = Object.freeze({
  a: 14,
  b: 196,
  c: 22,
  d: 150,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    Number(((FLOOR2_Y - GRADE) * VOXEL_M).toFixed(4)),
    Number(((PLATE - FLOOR2_Y) * VOXEL_M).toFixed(4)),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_harbor_archway_passage',
      name: 'Central Through-Archway Harbor Passage',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 22, x1: 132, y1: 67, z1: 150 }),
    }),
    Object.freeze({
      id: 'west_customs_guard_hall',
      name: 'West Customs Guard and Stair Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 20, y0: 9, z0: 28, x1: 72, y1: 71, z1: 144 }),
    }),
    Object.freeze({
      id: 'east_harbormaster_customs_room',
      name: 'East Harbormaster Customs Inspection Room',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 138, y0: 9, z0: 28, x1: 190, y1: 71, z1: 144 }),
    }),
    Object.freeze({
      id: 'clockwork_gear_gallery',
      name: 'Upper Clockwork Gear-Room Gallery',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 20, y0: 77, z0: 28, x1: 190, y1: 127, z1: 144 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_pier_clockwork_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 21, y0: 9, z0: 42, x1: 43, y1: 76, z1: 128 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_harbor_triumphal_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: Number((55 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((62 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 144, x1: 132, y1: 67, z1: 156 }),
    }),
    Object.freeze({
      id: 'rear_harbor_triumphal_arch',
      face: 'rear',
      floor: 0,
      clearWidthMeters: Number((55 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((62 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 78, y0: 6, z0: 16, x1: 132, y1: 67, z1: 28 }),
    }),
    Object.freeze({
      id: 'west_pier_customs_arch',
      face: 'interior',
      floor: 0,
      clearWidthMeters: Number((25 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((42 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 72, y0: 9, z0: 74, x1: 78, y1: 50, z1: 98 }),
    }),
    Object.freeze({
      id: 'east_pier_customs_arch',
      face: 'interior',
      floor: 0,
      clearWidthMeters: Number((25 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((42 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 132, y0: 9, z0: 74, x1: 138, y1: 50, z1: 98 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '青铜潮汐钟拱',
  nameEn: 'Bronze Tide-Clock Harbor Archway',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'clock_archway',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.2,
  wallHeightM: 7.8,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.6,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function localPos(x, y, z) {
  return [(x - ORIGIN_X) * VOXEL_M, y * VOXEL_M, (z - ORIGIN_Z) * VOXEL_M];
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    plinthDark: paint('ashlar', pal.foundationA),
    plinthMid: paint('ashlar', pal.foundationB),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: paint('ashlar', pal.wallPrimary),
    wallMid: paint('ashlar', pal.wallSecondary),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: paint('timber', pal.timberFrame),
    plank: paint('timber', pal.timberPlank),
    plankLight: pal.timberLight,
    shutter: pal.shutterHex,
    roof: paint('tile', pal.roofPrimary),
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    ridge: pal.roofRidge,
    iron: pal.metalDark,
    bronze: paint('metal', pal.bronzeMid),
    bronzeSolid: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: paint('tile', pal.verdigrisHex),
    verdigrisSolid: pal.verdigrisHex,
    awningTeal: pal.awningA,
    awningIvory: pal.awningB,
    bannerRed: pal.bannerAccent,
    glow: pal.windowGlow,
    lamp: pal.lanternCore,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 7) {
    const top = Math.min(y1, y + 5);
    const col = Math.floor((y - y0) / 7) % 2 === 0 ? P.wall : P.wallMid;
    stamp(u0, y + 1, 1, u1, top, 2, col);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 9 : 5;
    const lenZ = longX ? 5 : 9;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col);
  }
}

function stampGlazedWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Molded stone sill and twin bracket corbels
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight);
  }

  // Jambs, stepped hood lintel, and keystone
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.pilaster);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight);
  stamp(uCenter - 2, yBase + height + 1, 2, uCenter + 2, yBase + height + 5, 5, P.bronzeSolid, 'forged_metal');

  // Recessed bronze mullions and horizontal transom bars
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    stamp(uCenter + du, yBase, -2, uCenter + du, yBase + height, -1, P.bronzeSolid, 'forged_metal');
  }
  for (const dy of [Math.floor(height * 0.35), Math.floor(height * 0.7)]) {
    stamp(uCenter - halfW, yBase + dy, -2, uCenter + halfW, yBase + dy, -1, P.gilt, 'forged_metal');
  }

  // Register translucent glass pane behind mullions
  const wM = (halfW * 2 + 1) * VOXEL_M;
  const hM = (height + 1) * VOXEL_M;
  const yMid = yBase + height * 0.5;
  if (isSide) {
    glassPanes.push({
      position: localPos(plane - sign * 3, yMid, uCenter),
      rotation: [0, Math.PI * 0.5, 0],
      size: [wM, hM],
      tint: 0x7daeb8,
    });
  } else {
    glassPanes.push({
      position: localPos(uCenter, yMid, plane - sign * 3),
      size: [wM, hM],
      tint: 0x7daeb8,
    });
  }
}

function stampLanternAlcove(g, face, plane, uCenter, yBase, P) {
  const stamp = wallFrame(g, face, plane);
  // Recessed stone niche carved 4 voxels deep into bastion masonry
  const halfW = 7;
  const height = 28;
  for (let du = -halfW; du <= halfW; du += 1) {
    const archTop = yBase + height - 6 + Math.round(Math.sqrt(Math.max(0, halfW * halfW - du * du)));
    stamp(uCenter + du, yBase, -3, uCenter + du, archTop, 2, 0);
  }
  // Niche backplate in dark slate-limestone shadow
  stamp(uCenter - halfW, yBase, -4, uCenter + halfW, yBase + height, -4, P.wallShadow);
  // Projecting stone sill and corbel apron
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice);
  stamp(uCenter - halfW - 1, yBase - 6, 1, uCenter + halfW + 1, yBase - 4, 3, P.quoinDark);
  // Fluted side piers and molded arch hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -2, uCenter + s * (halfW + 3), yBase + height - 4, 3, P.pilaster);
  }
  archRing(stamp, {
    center: uCenter,
    spring: yBase + height - 6,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: P.cornice,
    joint: P.quoinDark,
    key: P.gilt,
  });

  // Suspended windproof bronze whale-oil harbor lantern inside alcove
  stamp(uCenter, yBase + 19, -2, uCenter, yBase + height - 1, -1, P.iron, 'forged_metal');
  stamp(uCenter - 4, yBase + 17, -3, uCenter + 4, yBase + 19, 1, P.bronzeSolid, 'forged_metal');
  stamp(uCenter - 3, yBase + 20, -2, uCenter + 3, yBase + 21, 0, P.verdigrisSolid);
  stamp(uCenter - 3, yBase + 7, -2, uCenter + 3, yBase + 16, 0, P.lamp, 'emissive_lamp');
  // Bronze protective cage bars around glowing whale-oil core
  for (const s of [-3, 3]) {
    stamp(uCenter + s, yBase + 7, -3, uCenter + s, yBase + 16, 1, P.iron, 'forged_metal');
  }
  stamp(uCenter - 4, yBase + 5, -3, uCenter + 4, yBase + 6, 1, P.bronzeSolid, 'forged_metal');
  stamp(uCenter - 2, yBase + 3, -2, uCenter + 2, yBase + 4, 0, P.gilt, 'forged_metal');
}

function stampWallLantern(g, face, plane, uCenter, yBase, P) {
  const stamp = wallFrame(g, face, plane);
  // Wrought-iron wall bracket projecting outward
  stamp(uCenter - 1, yBase + 8, 1, uCenter + 1, yBase + 10, 6, P.iron, 'forged_metal');
  stamp(uCenter, yBase + 5, 1, uCenter, yBase + 7, 4, P.iron, 'forged_metal');
  // Bronze cap, glowing whale-oil core, and base finial
  stamp(uCenter - 3, yBase + 7, 4, uCenter + 3, yBase + 8, 8, P.bronzeSolid, 'forged_metal');
  stamp(uCenter - 2, yBase + 2, 5, uCenter + 2, yBase + 6, 7, P.lamp, 'emissive_lamp');
  stamp(uCenter - 3, yBase, 4, uCenter + 3, yBase + 1, 8, P.iron, 'forged_metal');
}

function stampTideClockDial(g, face, plane, uCenter, yCenter, P) {
  const stamp = wallFrame(g, face, plane);
  const outerR = 21;
  const bezelR = 19;
  const dialR = 16;

  // Sculpted square-to-round stone clock surround frame with verdigris spandrels
  stamp(uCenter - outerR - 3, yCenter - outerR - 2, 0, uCenter + outerR + 3, yCenter + outerR + 2, 2, P.pilaster);
  stamp(uCenter - outerR - 4, yCenter - outerR - 4, 0, uCenter + outerR + 4, yCenter - outerR - 2, 4, P.cornice);
  stamp(uCenter - outerR - 4, yCenter + outerR + 2, 0, uCenter + outerR + 4, yCenter + outerR + 4, 5, P.cornice);

  // Corner verdigris & gilt bronze tide-scroll bosses
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      stamp(
        uCenter + sx * 17 - 2,
        yCenter + sy * 17 - 2,
        2,
        uCenter + sx * 17 + 2,
        yCenter + sy * 17 + 2,
        4,
        P.verdigrisSolid
      );
      stamp(
        uCenter + sx * 17 - 1,
        yCenter + sy * 17 - 1,
        4,
        uCenter + sx * 17 + 1,
        yCenter + sy * 17 + 1,
        5,
        P.gilt,
        'forged_metal'
      );
    }
  }

  // Circular recessed dial well, bronze geared bezel, and tidal ring
  for (let dy = -outerR; dy <= outerR; dy += 1) {
    for (let du = -outerR; du <= outerR; du += 1) {
      const r = Math.hypot(du, dy);
      if (r > outerR) continue;
      const angle = Math.atan2(dy, du);
      if (r >= bezelR - 0.5) {
        // Monumental bronze gear rim with 16 sculpted perimeter teeth
        const tooth = Math.cos(angle * 16) > 0.25;
        stamp(
          uCenter + du,
          yCenter + dy,
          1,
          uCenter + du,
          yCenter + dy,
          tooth ? 5 : 3,
          tooth ? P.gilt : P.bronze,
          'forged_metal'
        );
      } else if (r >= dialR) {
        // Inner verdigris patina ring with 12 gilt hour/tide chapter bosses
        const hourBoss = Math.cos(angle * 12) > 0.72;
        stamp(
          uCenter + du,
          yCenter + dy,
          0,
          uCenter + du,
          yCenter + dy,
          hourBoss ? 4 : 2,
          hourBoss ? P.gilt : P.verdigrisSolid,
          hourBoss ? 'forged_metal' : undefined
        );
      } else {
        // Deeply recessed midnight-slate tidal dial face
        stamp(uCenter + du, yCenter + dy, -2, uCenter + du, yCenter + dy, 0, P.roofDark);
        // Inner tidal wave ring & moon-phase glow ring
        if (Math.abs(r - 10.5) < 1.0) {
          stamp(uCenter + du, yCenter + dy, 0, uCenter + du, yCenter + dy, 1, P.bronzeSolid, 'forged_metal');
        } else if (Math.abs(r - 6.0) < 0.85 && dy > 0) {
          stamp(uCenter + du, yCenter + dy, 0, uCenter + du, yCenter + dy, 1, P.glow, 'emissive_lamp');
        }
      }
    }
  }

  // Cardinal tide-stage glowing markers (High, Ebb, Low, Flood)
  for (const [du, dy] of [[0, 14], [14, 0], [0, -14], [-14, 0]]) {
    stamp(uCenter + du - 1, yCenter + dy - 1, 1, uCenter + du + 1, yCenter + dy + 1, 2, P.lamp, 'emissive_lamp');
  }

  // Sculpted bronze tide hand (pointing upper-right at ~2 o'clock) and ebb hand (pointing ~10 o'clock)
  for (let i = 0; i <= 14; i += 1) {
    const hx = Math.round(i * 0.82);
    const hy = Math.round(i * 0.52);
    stamp(uCenter + hx - 1, yCenter + hy, 1, uCenter + hx, yCenter + hy + 1, 3, P.gilt, 'forged_metal');
  }
  for (let i = 0; i <= 11; i += 1) {
    const mx = Math.round(-i * 0.75);
    const my = Math.round(i * 0.65);
    stamp(uCenter + mx, yCenter + my, 1, uCenter + mx + 1, yCenter + my + 1, 3, P.bronzeSolid, 'forged_metal');
  }
  // Raised central bronze gear-hub cap
  stamp(uCenter - 2, yCenter - 2, 1, uCenter + 2, yCenter + 2, 5, P.gilt, 'forged_metal');
}

function stampInteriorGear(g, gx, gy, gz, radius, halfThick, P) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > radius) continue;
      const angle = Math.atan2(dy, dx);
      const isRim = r >= radius - 3;
      const isTooth = r >= radius - 1.5 && Math.cos(angle * 12) < 0;
      if (isTooth) continue;
      const isHub = r <= 3.5;
      const isSpoke = !isRim && !isHub && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isRim || isHub || isSpoke) {
        g.box(
          gx + dx,
          gy + dy,
          gz - halfThick,
          gx + dx,
          gy + dy,
          gz + halfThick,
          isHub ? P.gilt : P.bronzeSolid,
          'forged_metal'
        );
      }
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  const { a, b, c, d, grade, plate } = facadePlan;
  const cx = Math.round((a + b) * 0.5); // 105
  const cz = Math.round((c + d) * 0.5); // 86

  const archX0 = 78;
  const archX1 = 132;
  const archSpringY = 40;
  const archRadius = 27;

  // 1. Grounded Quay Plinth & Harbor Thoroughfare Deck (y = 0..grade)
  // Full solid base from y=0 to y=5 across entire footprint for 100% grounded stability
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, 5, PLINTH_Z1 - 2, P.plinthMid);
  // Raised pier bastion foundations (west and east) up to grade=8
  g.box(a - 5, 6, c - 5, archX0, grade, d + 5, P.plinthTrim);
  g.box(archX1, 6, c - 5, b + 5, grade, d + 5, P.plinthTrim);

  // Cobblestone harbor thoroughfare paving and bronze drainage grates through central archway
  for (let z = PLINTH_Z0 + 2; z <= PLINTH_Z1 - 2; z += 6) {
    g.box(archX0 + 1, 5, z, archX1 - 1, 5, Math.min(PLINTH_Z1 - 2, z + 4), z % 12 === 0 ? P.wallMid : P.plinthTrim);
  }
  for (const gx of [86, 124]) {
    g.box(gx - 1, 5, c - 4, gx + 1, 5, d + 4, P.iron, 'forged_metal');
  }
  // Low harbor bollards flanking front and rear archway approaches
  for (const bz of [PLINTH_Z0 + 6, PLINTH_Z1 - 6]) {
    for (const bx of [archX0 - 4, archX1 + 4]) {
      g.box(bx - 2, 6, bz - 2, bx + 2, 13, bz + 2, P.iron, 'forged_metal');
      g.box(bx - 3, 14, bz - 3, bx + 3, 15, bz + 3, P.bronzeSolid, 'forged_metal');
    }
  }

  // Coastal tide moss along lower plinth mortar lines
  for (let x = PLINTH_X0; x <= PLINTH_X1; x += 13) {
    g.box(x, 0, PLINTH_Z0, Math.min(PLINTH_X1, x + 5), 2, PLINTH_Z0 + 1, x % 26 === 0 ? P.mossA : P.mossB);
    g.box(x, 0, PLINTH_Z1 - 1, Math.min(PLINTH_X1, x + 5), 2, PLINTH_Z1, x % 26 === 0 ? P.mossB : P.mossA);
  }
  for (let z = PLINTH_Z0; z <= PLINTH_Z1; z += 13) {
    g.box(PLINTH_X0, 0, z, PLINTH_X0 + 1, 2, Math.min(PLINTH_Z1, z + 5), P.mossA);
    g.box(PLINTH_X1 - 1, 0, z, PLINTH_X1, 2, Math.min(PLINTH_Z1, z + 5), P.mossB);
  }

  // 2. Main Limestone Ashlar Masonry Shell (y = grade+1..plate)
  // West and East Pier Bastions (ground + 2nd floor)
  g.box(a, grade + 1, c, archX0, plate, d, P.wall);
  g.box(archX1, grade + 1, c, b, plate, d, P.wall);
  // Central Bridge Mass above barrel vault (y = archSpringY..plate)
  g.box(archX0, archSpringY, c, archX1, plate, d, P.wall);

  // Carve true vaulted central through-archway (z = c..d, x = 78..132, clear height y = 6..67)
  g.clearBox(archX0 + 1, 6, c - 1, archX1 - 1, archSpringY, d + 1);
  for (let dx = -archRadius + 1; dx <= archRadius - 1; dx += 1) {
    const topY = archSpringY + Math.floor(Math.sqrt(archRadius * archRadius - dx * dx));
    g.clearBox(cx + dx, archSpringY, c - 1, cx + dx, topY, d + 1);
  }

  // Coffered stone & bronze transverse arch ribs inside the through-archway barrel vault
  for (const rz of [c + 6, c + 34, cz, d - 34, d - 6]) {
    for (let dx = -archRadius; dx <= archRadius; dx += 1) {
      const yInner = archSpringY + Math.floor(Math.sqrt(archRadius * archRadius - dx * dx));
      g.box(cx + dx, yInner - 1, rz - 2, cx + dx, yInner + 1, rz + 2, P.cornice);
    }
    // Pier respond shafts supporting vault ribs
    g.box(archX0, 6, rz - 2, archX0 + 2, archSpringY, rz + 2, P.pilaster);
    g.box(archX1 - 2, 6, rz - 2, archX1, archSpringY, rz + 2, P.pilaster);
    // Molded bronze impost band at arch spring line
    g.box(archX0, archSpringY - 2, rz - 3, archX0 + 3, archSpringY, rz + 3, P.bronzeSolid, 'forged_metal');
    g.box(archX1 - 3, archSpringY - 2, rz - 3, archX1, archSpringY, rz + 3, P.bronzeSolid, 'forged_metal');
  }
  // Hanging bronze harbor lanterns suspended from vault crown
  for (const lz of [c + 34, cz, d - 34]) {
    g.box(cx, 62, lz, cx, 67, lz, P.iron, 'forged_metal');
    g.box(cx - 3, 60, lz - 3, cx + 3, 61, lz + 3, P.bronzeSolid, 'forged_metal');
    g.box(cx - 2, 55, lz - 2, cx + 2, 59, lz + 2, P.lamp, 'emissive_lamp');
    g.box(cx - 3, 54, lz - 3, cx + 3, 54, lz + 3, P.iron, 'forged_metal');
  }

  // Carve true 2-story walkable interiors
  // Ground-floor West Customs Guard & Stair Hall
  g.clearBox(a + 6, grade + 1, c + 6, archX0 - 6, FLOOR2_Y - 5, d - 6);
  // Ground-floor East Harbormaster Customs Room
  g.clearBox(archX1 + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 5, d - 6);
  // 2nd-floor Spanning Clockwork Gear-Room Gallery across both piers and central bridge
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // Ground-floor flagged stone pavements in both pier rooms
  g.box(a + 6, grade, c + 6, archX0 - 6, grade, d - 6, P.plinthTrim);
  g.box(archX1 + 6, grade, c + 6, b - 6, grade, d - 6, P.plinthTrim);

  // 2nd-floor oak plank deck and heavy supporting joists above ground rooms and barrel vault
  g.box(a + 6, FLOOR2_Y - 1, c + 6, b - 6, FLOOR2_Y, d - 6, P.plank);
  for (let z = c + 10; z <= d - 10; z += 12) {
    g.box(a + 6, FLOOR2_Y - 4, z - 1, archX0 - 6, FLOOR2_Y - 2, z + 1, P.oak);
    g.box(archX1 + 6, FLOOR2_Y - 4, z - 1, b - 6, FLOOR2_Y - 2, z + 1, P.oak);
  }
  // Open stairwell shaft in west pier connecting ground floor to 2nd floor
  g.clearBox(21, FLOOR2_Y - 5, 42, 43, FLOOR2_Y + 1, 128);

  // Arched interior customs doorways opening from central passage into West and East piers
  for (const dxDoor of [archX0 - 6, archX1]) {
    g.clearBox(dxDoor, grade + 1, cz - 12, dxDoor + 6, 42, cz + 12);
    for (let dz = -12; dz <= 12; dz += 1) {
      const topY = 42 + Math.floor(Math.sqrt(144 - dz * dz) * 0.72);
      g.clearBox(dxDoor, 42, cz + dz, dxDoor + 6, topY, cz + dz);
    }
    // Oak door frames and bronze thresholds
    g.box(dxDoor, grade, cz - 12, dxDoor + 6, grade, cz + 12, P.bronzeSolid, 'forged_metal');
    g.box(dxDoor, grade + 1, cz - 13, dxDoor + 6, 44, cz - 13, P.oak);
    g.box(dxDoor, grade + 1, cz + 13, dxDoor + 6, 44, cz + 13, P.oak);
  }

  // 3. Wrap-Around Stone Architecture: Quoins, Belt Course, and Heavy Dentil Cornice
  for (const [qx, sx] of [[a, -1], [b, 1]]) {
    for (const [qz, sz] of [[c, -1], [d, 1]]) {
      stampQuoins(g, qx, qz, sx, sz, grade + 1, plate - 4, P);
    }
  }

  // Molded 2nd-story stringcourse belt wrapping all 4 facades (y = 72..77)
  g.box(a - 3, 72, c - 3, b + 3, 73, d + 3, P.quoinLight);
  g.box(a - 4, 74, c - 4, b + 4, 76, d + 4, P.cornice);
  g.box(a - 3, 77, c - 3, b + 3, 77, d + 3, P.bronzeSolid, 'forged_metal');
  // Re-clear interior and central arch clearance where belt wraps around
  g.clearBox(a + 6, 72, c + 6, b - 6, 75, d - 6);
  g.box(a + 6, 75, c + 6, b - 6, 76, d - 6, P.plank);
  g.clearBox(21, 72, 42, 43, 77, 128);

  // Heavy projecting classical cornice with dentil blocks wrapping all 4 faces (y = 123..128)
  g.box(a - 3, 123, c - 3, b + 3, 124, d + 3, P.quoinLight);
  g.box(a - 5, 125, c - 5, b + 5, 127, d + 5, P.cornice);
  g.box(a - 6, 128, c - 6, b + 6, 128, d + 6, P.cornice);
  g.clearBox(a + 6, 123, c + 6, b - 6, 127, d - 6);
  // Dentil corbel teeth around perimeter at y = 122..124
  for (let x = a - 2; x <= b + 2; x += 6) {
    g.box(x, 121, d + 1, x + 2, 124, d + 4, P.cornice);
    g.box(x, 121, c - 4, x + 2, 124, c - 1, P.cornice);
  }
  for (let z = c - 2; z <= d + 2; z += 6) {
    g.box(a - 4, 121, z, a - 1, 124, z + 2, P.cornice);
    g.box(b + 1, 121, z, b + 4, 124, z + 2, P.cornice);
  }

  // 4. Front (z = d) and Rear (z = c) Monumental Clock-Archway Facades
  for (const [face, plane, sign] of [['front', d, 1], ['rear', c, -1]]) {
    const stamp = wallFrame(g, face, plane);

    // Rusticated lower bastion courses flanking the central archway
    stampRusticatedCourse(stamp, a + 4, archX0 - 4, grade + 2, 70, P);
    stampRusticatedCourse(stamp, archX1 + 4, b - 4, grade + 2, 70, P);

    // Upper story rusticated ashlar bands
    stampRusticatedCourse(stamp, a + 4, 78, 79, 120, P);
    stampRusticatedCourse(stamp, 132, b - 4, 79, 120, P);

    // Monumental stepped triumphal piers flanking the central through-archway
    for (const px of [archX0 - 3, archX1 + 3]) {
      steppedPier(stamp, {
        center: px,
        base: grade,
        spring: archSpringY,
        half: 4,
        stone: P.pilaster,
        trim: P.cornice,
      });
      // Upper-story paired triumphal pilasters framing the central tide-clock drum
      steppedPier(stamp, {
        center: px,
        base: 77,
        spring: 122,
        half: 4,
        stone: P.pilaster,
        trim: P.cornice,
      });
    }

    // Outer bastion pilasters framing the lantern alcoves and upper windows
    for (const px of [a + 8, b - 8]) {
      steppedPier(stamp, {
        center: px,
        base: grade,
        spring: 71,
        half: 3,
        stone: P.pilaster,
        trim: P.cornice,
      });
      steppedPier(stamp, {
        center: px,
        base: 77,
        spring: 122,
        half: 3,
        stone: P.pilaster,
        trim: P.cornice,
      });
    }

    // Grand central triumphal arch ring with stepped voussoirs and gilt keystone
    archRing(stamp, {
      center: cx,
      spring: archSpringY,
      radius: archRadius,
      thickness: 6,
      depth: 5,
      stone: P.cornice,
      joint: P.quoinDark,
      key: P.gilt,
    });

    // Spandrel relief medallions in bronze & verdigris flanking the main arch crown
    for (const sx of [-1, 1]) {
      const mx = cx + sx * 24;
      stamp(mx - 4, 58, 1, mx + 4, 66, 2, P.verdigrisSolid);
      stamp(mx - 2, 60, 2, mx + 2, 64, 4, P.gilt, 'forged_metal');
    }

    // Twin recessed whale-oil lantern alcoves in ground-floor pier bastions
    stampLanternAlcove(g, face, plane, 46, 22, P);
    stampLanternAlcove(g, face, plane, 164, 22, P);

    // Glazed 2nd-floor clock-chamber windows flanking the central clock entablature
    stampGlazedWindow(g, face, plane, 46, 86, 26, 9, false, sign, P, glassPanes);
    stampGlazedWindow(g, face, plane, 164, 86, 26, 9, false, sign, P, glassPanes);

    // Giant recessed bronze geared tidal clock dial centered at (cx = 105, y = 101)
    stampTideClockDial(g, face, plane, cx, 101, P);

    // Nautical teal and ivory harbor banners (clothParts) hung from bronze crossbars on piers
    const bannerXs = [28, 64, 146, 182];
    const bannerTints = [P.pal.awningA, P.pal.awningB, P.pal.awningB, P.pal.awningA];
    for (let i = 0; i < bannerXs.length; i += 1) {
      const bx = bannerXs[i];
      stamp(bx - 5, 114, 1, bx + 5, 115, 6, P.gilt, 'forged_metal');
      stamp(bx - 6, 114, 5, bx - 6, 115, 6, P.bronzeSolid, 'forged_metal');
      stamp(bx + 6, 114, 5, bx + 6, 115, 6, P.bronzeSolid, 'forged_metal');
      clothParts.push({
        position: localPos(bx, 96, plane + sign * 5.5),
        size: [0.62, 2.2],
        tint: bannerTints[i],
        pin: 'top',
        amplitude: 0.06,
        phase: i * 0.85 + (sign > 0 ? 0 : 1.4),
      });
    }
  }

  // 5. Left (x = a) and Right (x = b) Side Facades: 3-Bay Customs Arcade & Clock Windows
  const sideBays = [46, cz, 126];
  const sidePiers = [c + 6, 66, 106, d - 6];
  for (const [face, plane, sign] of [['left', a, -1], ['right', b, 1]]) {
    const stamp = wallFrame(g, face, plane);

    // Deep rusticated ashlar courses across ground and 2nd stories
    stampRusticatedCourse(stamp, c + 4, d - 4, grade + 2, 70, P);
    stampRusticatedCourse(stamp, c + 4, d - 4, 79, 120, P);

    // Four vertical stepped pilasters dividing the 3 rhythmic bays
    for (const pz of sidePiers) {
      steppedPier(stamp, {
        center: pz,
        base: grade,
        spring: 71,
        half: 3,
        stone: P.pilaster,
        trim: P.cornice,
      });
      steppedPier(stamp, {
        center: pz,
        base: 77,
        spring: 122,
        half: 3,
        stone: P.pilaster,
        trim: P.cornice,
      });
    }

    // Three bays: ground-floor arched customs windows + 2nd-floor glazed clock-chamber windows
    for (const bz of sideBays) {
      stampGlazedWindow(g, face, plane, bz, 22, 28, 9, true, sign, P, glassPanes);
      archRing(stamp, {
        center: bz,
        spring: 48,
        radius: 10,
        thickness: 3,
        depth: 3,
        stone: P.cornice,
        joint: P.quoinDark,
        key: P.gilt,
      });
      stampGlazedWindow(g, face, plane, bz, 86, 26, 8, true, sign, P, glassPanes);
    }

    // Projecting bronze whale-oil wall lanterns mounted on inner side pilasters
    for (const lz of [66, 106]) {
      stampWallLantern(g, face, plane, lz, 58, P);
    }
  }

  // 6. Walkable 2-Story Interior Craftsmanship: West Staircase, Customs Desks, Clockwork Gears
  // Carved stone-and-oak staircase inside West Pier (ascending from z=126 at y=9 to z=44 at y=76)
  const stepCount = 22;
  for (let i = 0; i < stepCount; i += 1) {
    const sy = grade + 1 + Math.round((i * (FLOOR2_Y - grade)) / stepCount);
    const sz1 = 126 - i * 3;
    const sz0 = Math.max(44, sz1 - 4);
    g.box(21, grade + 1, sz0, 41, sy, sz1, i % 2 === 0 ? P.wallMid : P.plinthTrim);
    g.box(21, sy, sz0, 41, sy, sz1, P.plankLight);
    // Oak handrail and balusters along inner stair edge (x = 41..42)
    g.box(41, sy + 1, sz0, 42, sy + 11, sz0 + 1, P.oak);
    g.box(41, sy + 11, sz0, 42, sy + 13, sz1, P.plankLight);
  }
  // 2nd-floor stairwell safety balustrade
  g.box(42, FLOOR2_Y + 1, 42, 44, FLOOR2_Y + 13, 128, P.oak);
  for (let z = 46; z <= 124; z += 6) {
    g.clearBox(42, FLOOR2_Y + 3, z, 44, FLOOR2_Y + 10, z + 3);
  }

  // Ground-floor West Customs Guard Desk & East Harbormaster Inspection Counter
  g.box(50, grade + 1, 42, 64, grade + 12, 62, P.oak);
  g.box(49, grade + 13, 41, 65, grade + 14, 63, P.plankLight);
  g.box(148, grade + 1, 52, 162, grade + 12, 118, P.oak);
  g.box(147, grade + 13, 51, 163, grade + 14, 119, P.plankLight);
  // Bronze customs strongbox in east room
  g.box(172, grade + 1, 38, 184, grade + 10, 48, P.iron, 'forged_metal');
  g.box(172, grade + 5, 38, 184, grade + 6, 48, P.gilt, 'forged_metal');

  // 2nd-floor Spanning Clockwork Gear-Room Gallery: monumental bronze drive gears & main shaft
  // Main horizontal bronze drive shaft connecting front and rear giant tide-clock dials
  g.box(cx - 2, 99, c + 5, cx + 2, 103, d - 5, P.bronzeSolid, 'forged_metal');
  // Interlocking monumental escapement gears inside the central clock gallery
  stampInteriorGear(g, cx, 101, cz - 18, 16, 2, P);
  stampInteriorGear(g, cx, 101, cz + 18, 16, 2, P);
  stampInteriorGear(g, cx - 22, 96, cz, 12, 2, P);
  stampInteriorGear(g, cx + 22, 96, cz, 12, 2, P);
  // Heavy oak timber clockwork gantry frame supporting the drive shaft
  for (const gz of [cz - 26, cz + 26]) {
    g.box(cx - 16, FLOOR2_Y + 1, gz - 2, cx - 12, 116, gz + 2, P.oak);
    g.box(cx + 12, FLOOR2_Y + 1, gz - 2, cx + 16, 116, gz + 2, P.oak);
    g.box(cx - 18, 114, gz - 2, cx + 18, 118, gz + 2, P.oak);
  }
  // East 2nd-floor tidal-chart drafting table
  g.box(152, FLOOR2_Y + 1, 70, 174, FLOOR2_Y + 11, 102, P.oak);
  g.box(151, FLOOR2_Y + 12, 69, 175, FLOOR2_Y + 13, 103, P.awningIvory);

  // Warm interior hanging chandeliers in ground rooms and 2nd-floor clock gallery
  for (const [lx, ly, lz] of [[56, 62, cz], [164, 62, cz], [68, 118, cz], [142, 118, cz]]) {
    g.box(lx, ly + 4, lz, lx, ly + 8, lz, P.iron, 'forged_metal');
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronzeSolid, 'forged_metal');
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lamp, 'emissive_lamp');
  }

  // 7. Blue-Slate Hipped Flanking Pavilion Roofs (y = 129..152)
  const roofH = 23;
  for (const [rx0, rx1] of [[a - 5, archX0 + 2], [archX1 - 2, b + 5]]) {
    const rz0 = c - 5;
    const rz1 = d + 5;
    for (let dy = 0; dy <= roofH; dy += 1) {
      const ix = Math.round(dy * 1.15);
      const iz = Math.round(dy * 1.7);
      const x0 = rx0 + ix;
      const x1 = rx1 - ix;
      const z0 = rz0 + iz;
      const z1 = rz1 - iz;
      if (x0 >= x1 || z0 >= z1) break;
      const y = plate + 1 + dy;
      g.box(x0, y, z0, x1, y, z1, dy % 3 === 0 ? P.roofSub : P.roof);
      if (dy > 1 && x1 - x0 > 10 && z1 - z0 > 10) {
        g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
      }
      // Bronze hip-ridge ribs at the 4 corners
      g.box(x0, y, z0, x0 + 2, y + 1, z0 + 2, P.ridge, 'forged_metal');
      g.box(x1 - 2, y, z0, x1, y + 1, z0 + 2, P.ridge, 'forged_metal');
      g.box(x0, y, z1 - 2, x0 + 2, y + 1, z1, P.ridge, 'forged_metal');
      g.box(x1 - 2, y, z1 - 2, x1, y + 1, z1, P.ridge, 'forged_metal');
    }
    // Bronze ridge crest and twin verdigris roof finials on each pavilion
    const rcx = Math.round((rx0 + rx1) * 0.5);
    g.box(rcx - 2, plate + roofH + 1, cz - 24, rcx + 2, plate + roofH + 2, cz + 24, P.gilt, 'forged_metal');
    for (const fz of [cz - 22, cz + 22]) {
      g.box(rcx - 1, plate + roofH + 3, fz - 1, rcx + 1, plate + roofH + 7, fz + 1, P.verdigrisSolid);
      g.box(rcx, plate + roofH + 8, fz, rcx, plate + roofH + 10, fz, P.gilt, 'forged_metal');
    }
  }

  // 8. Central Clock Attic Parapet, Bronze-Ribbed Bell Belfry, and Sea-Compass Finial (y = 129..178)
  // Central clock-entablature attic drum bridging the two pavilion roofs
  g.box(archX0 - 2, plate + 1, c - 2, archX1 + 2, plate + 10, d + 2, P.wallMid);
  g.clearBox(archX0 + 4, plate + 1, c + 4, archX1 - 4, plate + 8, d - 4);
  g.box(archX0 - 4, plate + 11, c - 4, archX1 + 4, plate + 13, d + 4, P.cornice);
  g.box(archX0 - 2, plate + 14, c - 2, archX1 + 2, plate + 14, d + 2, P.verdigris);

  // Sculpted front and rear central triumphal crest pediments above the tide clocks
  for (const pz of [c - 3, d + 1]) {
    for (let dy = 0; dy <= 8; dy += 1) {
      const hw = 24 - dy * 2;
      g.box(cx - hw, plate + 1 + dy, pz, cx + hw, plate + 1 + dy, pz + 2, dy === 8 ? P.gilt : P.cornice);
    }
    g.box(cx - 5, plate + 2, pz - 1, cx + 5, plate + 6, pz + 3, P.bronzeSolid, 'forged_metal');
  }

  // Corner bronze-capped stone urns on the central attic terrace
  for (const ux of [archX0 + 2, archX1 - 2]) {
    for (const uz of [c + 2, d - 2]) {
      g.box(ux - 2, plate + 15, uz - 2, ux + 2, plate + 19, uz + 2, P.pilaster);
      g.box(ux - 1, plate + 20, uz - 1, ux + 1, plate + 22, uz + 1, P.gilt, 'forged_metal');
    }
  }

  // Open 4-Arched Bronze-Ribbed Bell Belfry (x = 87..123, z = 68..104, y = 142..163)
  const bx0 = cx - 18;
  const bx1 = cx + 18;
  const bz0 = cz - 18;
  const bz1 = cz + 18;
  // Belfry plinth pedestal
  g.box(bx0 - 2, 141, bz0 - 2, bx1 + 2, 144, bz1 + 2, P.cornice);
  // Four corner stone-and-bronze belfry piers
  for (const [px0, px1] of [[bx0, bx0 + 6], [bx1 - 6, bx1]]) {
    for (const [pz0, pz1] of [[bz0, bz0 + 6], [bz1 - 6, bz1]]) {
      g.box(px0, 145, pz0, px1, 161, pz1, P.pilaster);
      g.box(px0 - 1, 145, pz0 - 1, px1 + 1, 147, pz1 + 1, P.bronzeSolid, 'forged_metal');
      g.box(px0 - 1, 159, pz0 - 1, px1 + 1, 161, pz1 + 1, P.gilt, 'forged_metal');
    }
  }
  // Belfry entablature cornice & verdigris frieze
  g.box(bx0 - 2, 161, bz0 - 2, bx1 + 2, 163, bz1 + 2, P.cornice);
  g.clearBox(bx0 + 4, 145, bz0 + 4, bx1 - 4, 160, bz1 - 4);
  // Belfry oak bell-yoke beam and suspended monumental bronze harbor tide bell
  g.box(bx0 + 4, 159, cz - 2, bx1 - 4, 161, cz + 2, P.oak);
  g.box(cx - 2, 156, cz - 2, cx + 2, 159, cz + 2, P.iron, 'forged_metal');
  g.box(cx - 5, 152, cz - 5, cx + 5, 156, cz + 5, P.bronzeSolid, 'forged_metal');
  g.box(cx - 7, 148, cz - 7, cx + 7, 152, cz + 7, P.bronze, 'forged_metal');
  g.box(cx - 8, 146, cz - 8, cx + 8, 148, cz + 8, P.gilt, 'forged_metal');
  g.box(cx - 2, 145, cz - 2, cx + 2, 147, cz + 2, P.iron, 'forged_metal');

  // Verdigris copper dome with 4 sweeping gilt-bronze ribs (y = 164..172)
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = Math.max(2, Math.round(18 * Math.cos((dy / 8) * Math.PI * 0.46)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.3) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.box(
            cx + dx,
            164 + dy,
            cz + dz,
            cx + dx,
            164 + dy,
            cz + dz,
            isRib ? P.gilt : P.verdigris,
            isRib ? 'forged_metal' : undefined
          );
        }
      }
    }
  }

  // Sea-Compass Finial Mast & 4 Cardinal Compass Arms (y = 172..178)
  g.box(cx - 1, 172, cz - 1, cx + 1, 177, cz + 1, P.gilt, 'forged_metal');
  // Cardinal compass rose crossbars (N-S and E-W)
  g.box(cx - 9, 175, cz, cx + 9, 175, cz, P.bronzeSolid, 'forged_metal');
  g.box(cx, 175, cz - 9, cx, 175, cz + 9, P.bronzeSolid, 'forged_metal');
  // Glowing sea-beacon orb at finial tip (y = 177..178)
  g.box(cx - 1, 177, cz - 1, cx + 1, 178, cz + 1, P.lamp, 'emissive_lamp');

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.085},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1362,"y":0.9,"z":-0.615},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.085},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3256,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.3256,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.3256,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1362,0.9,-0.615]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3256,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.425,11.9875,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6866,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3028,"z":0,"hx":2.4947,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.5347,"z":0,"hx":2.2628,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0554,0,0],[1.4033,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3028,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.5347,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6866,"z":0,"hx":2.1109,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1509,"z":0,"hx":2.6466,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.6311,0,0],[0.8276,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6866,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1509,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
