/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_silvermirror_moon_pavilion.js
 * Session 4 LA05 Batch B - c9_cap_wb_silvermirror_moon_pavilion (映月临湖亭, 干净环亭映月池空腔无假水).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * octagonal white-stone lakeside moon-viewing terrace grounded to gy = 0, clean dry recessed
 * ring reflecting pool and central moon-mirror basin cavities (zero baked fake water voxels),
 * carved white-stone columns with crescent-moon arches and openwork leaf stone balustrades,
 * double-eave silver-bronze upturned swept dome with star-moon glass lantern cupola (16 real glass panes),
 * warm hanging silver-moon lanterns, and 8 silver-blue ceremonial veil banners.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_silvermirror_moon_pavilion';

const VS = 1 / 16;
const W = 168;
const H = 200;
const D = 168;

const A = 20;
const B = 148;
const C = 20;
const D_WALL = 148;
const MID = 84;
const GRADE = 14;
const DECK_Y = 22;
const PLATE = 92;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  ringMirrorPool: Object.freeze({
    shape: 'octagonal_annulus',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 64 * VS,
    outerRadiusMeters: 76 * VS,
    floorY: (10 - GRADE) * VS,
    rimY: (18 - GRADE) * VS,
    waterSurfaceY: (16 - GRADE) * VS,
  }),
  centralMoonBasin: Object.freeze({
    shape: 'circle',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 18 * VS,
    outerRadiusMeters: 22 * VS,
    floorY: (17 - GRADE) * VS,
    rimY: (24 - GRADE) * VS,
    waterSurfaceY: (22.5 - GRADE) * VS,
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'silvermirror_moon_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([(PLATE - DECK_Y) * VS]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: (DECK_Y - GRADE) * VS,
    z: (D_WALL - MID) * VS,
    widthMeters: 36 * VS,
    heightMeters: 56 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silvermirror_moon_viewing_court',
      name: '映月临湖赏月亭中庭',
      story: 1,
      floorY: (DECK_Y - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 8 - MID) * VS,
        maxX: (B - 8 - MID) * VS,
        minZ: (C + 8 - MID) * VS,
        maxZ: (D_WALL - 8 - MID) * VS,
      }),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildMoonLantern(wf, u, v, dOut, pal) {
  wf(u, v + 4, 1, u, v + 5, dOut, pal.silver, 'forged_metal');
  wf(u - 1, v + 2, dOut - 1, u + 1, v + 3, dOut + 1, pal.silver, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v + 1, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.gold, 'forged_metal');
}

function carveSideTransomBay(g, face, plane, wf, u0, u1, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  // Openwork elven leaf-pattern stone balustrade (y = DECK_Y+1 .. DECK_Y+15).
  wf(u0, DECK_Y + 1, -1, u1, DECK_Y + 3, 2, pal.trim);
  wf(u0, DECK_Y + 13, -1, u1, DECK_Y + 15, 2, pal.trim);
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    wf(u, DECK_Y + 4, 0, u + 1, DECK_Y + 12, 1, pal.stone);
    // Diagonal carved leaf-scroll filigree nodes.
    wf(u + 1, DECK_Y + 7, 0, u + 2, DECK_Y + 9, 2, pal.silver, 'forged_metal');
  }

  // Upper crescent-lattice clerestory transom (y = 68..88) with real starlight glass pane.
  wf(u0 - 1, 66, -1, u1 + 1, 68, 3, pal.trim);
  archRing(wf, {
    center: uMid,
    spring: 74,
    radius: Math.floor((u1 - u0) / 2),
    thickness: 3,
    depth: 4,
    stone: pal.trim,
    joint: pal.stoneDark,
    key: pal.silver,
  });
  // Delicate silver-bronze crescent tracery mullion inside transom.
  wf(uMid, 69, -1, uMid, 85, 0, pal.silver, 'forged_metal');
  wf(u0 + 2, 75, -1, u1 - 2, 75, 0, pal.silver, 'forged_metal');

  const spanW = (u1 - u0 - 2) * VS;
  const spanH = 16 * VS;
  const depthPlane = plane - sign * 1;
  if (isSide) {
    pushPane(panes, depthPlane, 77, uMid, spanW, spanH, Math.PI / 2, 0xc2dff5);
  } else {
    pushPane(panes, uMid, 77, depthPlane, spanW, spanH, 0, 0xc2dff5);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0xc9d0d6,
    stone: paint('ashlar', 0xe6ebf0),
    stoneDark: paint('ashlar', 0xbec7d0),
    trim: 0xf4f7fa,
    basinFloor: 0x9aa6b2,
    basinWall: 0xd5dde5,
    floorLight: 0xe3e8ee,
    floorInlay: 0xb7c4d1,
    silver: 0x9eb2c2,
    silverBronze: 0x627c8c,
    bronzeDark: 0x445a68,
    patina: 0x5c8b89,
    gold: 0xdcc27a,
    lamp: 0xfff0c2,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. OUTER RING REFLECTING POOL BASIN (CLEAN DRY STONE CAVITY, 100% GROUNDED TO gy = 0).
  // Outer octagonal retaining rim (r = 76..80) + recessed stone pool bed (y = 0..10), empty cavity y = 11..18.
  const outerR = 80;
  const poolOutR = 76;
  const poolInR = 64;
  for (let x = MID - outerR; x <= MID + outerR; x++) {
    const ax = Math.abs(x - MID);
    for (let z = MID - outerR; z <= MID + outerR; z++) {
      const az = Math.abs(z - MID);
      const oct = Math.max(ax, az, Math.round((ax + az) * 0.7071));
      if (oct > outerR) continue;
      if (oct > poolOutR) {
        // Outer carved white-stone pool coping wall grounded to gy = 0.
        g.box(x, 0, z, x, 17, z, pal.basinWall);
        g.set(x, 18, z, pal.trim);
      } else if (oct > poolInR) {
        // Recessed stone mirror-pool basin floor (y = 0..10), clean dry air cavity above (zero fake water!).
        g.box(x, 0, z, x, 9, z, pal.plinth);
        g.set(x, 10, z, pal.basinFloor);
      } else {
        // Inner white-stone octagonal pavilion terrace grounded 100% to gy = 0 .. DECK_Y (22).
        g.box(x, 0, z, x, DECK_Y - 1, z, pal.plinth);
        const isRing = oct >= poolInR - 2 || ((ax + az) % 10 === 0);
        g.set(x, DECK_Y, z, isRing ? pal.floorInlay : pal.floorLight);
      }
    }
  }

  // Molded terrace edge cornice around the inner pavilion deck.
  g.box(A - 2, DECK_Y - 2, C - 2, B + 2, DECK_Y, D_WALL + 2, pal.trim);

  // 2. CENTRAL SUNKEN CIRCULAR MOON-MIRROR BASIN CAVITY (CLEAN DRY MARBLE BASIN, ZERO FAKE WATER).
  for (let x = MID - 23; x <= MID + 23; x++) {
    const dx = x - MID;
    for (let z = MID - 23; z <= MID + 23; z++) {
      const dz = z - MID;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r <= 18) {
        // Clean recessed dry cavity from y = 18..24 with carved moonstone bed at y = 17.
        g.clearBox(x, 18, z, x, 25, z);
        g.set(x, 17, z, (Math.round(r) % 5 === 0) ? pal.floorInlay : pal.basinFloor);
      } else if (r <= 22) {
        // Carved white-marble circular basin lip (y = 22..24) with silver-gilt inlay rim.
        g.box(x, DECK_Y, z, x, 24, z, pal.trim);
        if (r >= 19.5 && r <= 20.8) {
          g.set(x, 24, z, pal.silver, 'forged_metal');
        }
      }
    }
  }

  // 3. FRONT (SOUTH) & REAR (NORTH) ARCHED LAKESIDE ENTRY BRIDGES & STEPS GROUNDED TO gy = 0.
  for (const dir of [1, -1]) {
    const zNear = MID + dir * (poolInR - 2);
    const zFar = MID + dir * (outerR + 2);
    const zMin = Math.min(zNear, zFar);
    const zMax = Math.max(zNear, zFar);
    // Solid stone bridge abutments grounded to gy = 0 at both ends + stepped white-stone deck.
    g.box(MID - 16, 0, zMin, MID + 16, 17, zMax, pal.plinth);
    g.box(MID - 15, 18, zMin, MID + 15, 20, zMax, pal.trim);
    // Arched water-passage culvert under the bridge connecting the ring mirror pool!
    const zMidB = Math.round((zMin + zMax) / 2);
    g.clearBox(MID - 16, 11, zMidB - 3, MID + 16, 16, zMidB + 3);
    // Step up onto the pavilion terrace.
    const zStep = MID + dir * (poolInR + 2);
    g.box(MID - 15, 21, Math.min(zNear, zStep), MID + 15, DECK_Y, Math.max(zNear, zStep), pal.trim);
    // Low carved stone bridge parapets with silver-moon corner bollards.
    for (const bx of [MID - 15, MID + 15]) {
      g.box(bx - 1, 20, zMin, bx + 1, 25, zMax, pal.trim);
      g.box(bx - 2, 20, zFar - dir * 2, bx + 2, 30, zFar + dir * 1, pal.trim);
      g.box(bx - 1, 31, zFar - dir * 1, bx + 1, 33, zFar, pal.lamp, 'emissive_lamp');
    }
  }

  // 4. FOUR-FACE CARVED WHITE-STONE COLONNADE, CRESCENT ARCHES, LEAF BALUSTRADES & VEIL BANNERS.
  // Continuous upper entablature frieze & cornice band around the pavilion at y = 86..93.
  g.box(A - 2, 86, C - 2, B + 2, 92, D_WALL + 2, pal.stone);
  g.clearBox(A + 5, 86, C + 5, B - 5, 92, D_WALL - 5);
  g.box(A - 4, 88, C - 4, B + 4, 90, D_WALL + 4, pal.trim);
  g.box(A - 5, 91, C - 5, B + 5, 93, D_WALL + 5, pal.silverBronze, 'forged_metal');

  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [face, plane, wf] of [
    ['front', D_WALL, frontW],
    ['rear', C, rearW],
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const isSide = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;

    // 4 sculpted white-stone columns per face (8 shared corner + 8 flanking piers) with carved capitals.
    for (const pu of [28, 62, 106, 140]) {
      steppedPier(wf, {
        center: pu,
        base: DECK_Y + 1,
        spring: 85,
        half: 3,
        stone: pal.stone,
        trim: pal.trim,
      });
      // Silver-bronze astragal ring & warm moon lantern on each column.
      wf(pu - 3, 81, -2, pu + 3, 83, 4, pal.silver, 'forged_metal');
      buildMoonLantern(wf, pu, 73, 6, pal);
    }

    // Center bay (u = 66..102): soaring open Crescent-Moon Arch + hanging silver-moon lantern!
    archRing(wf, {
      center: MID,
      spring: 64,
      radius: 18,
      thickness: 4,
      depth: 5,
      stone: pal.trim,
      joint: pal.stoneDark,
      key: pal.gold,
    });
    // Silver crescent-moon crest ornament crowning the central arch apex.
    wf(MID - 4, 85, 2, MID + 4, 86, 5, pal.gold, 'forged_metal');
    wf(MID - 5, 87, 2, MID - 3, 89, 5, pal.gold, 'forged_metal');
    wf(MID + 3, 87, 2, MID + 5, 89, 5, pal.gold, 'forged_metal');
    // Hanging warm moon lantern suspended from the central arch intrados.
    wf(MID, 76, -1, MID, 82, 0, pal.silver, 'forged_metal');
    wf(MID - 2, 70, -2, MID + 2, 75, 1, pal.lamp, 'emissive_lamp');
    wf(MID - 2, 69, -2, MID + 2, 69, 1, pal.gold, 'forged_metal');

    // Left & Right flanking bays: carved openwork leaf stone balustrades + starlight glass transoms (8 panes).
    carveSideTransomBay(g, face, plane, wf, 32, 58, pal, rawPanes, pushPane);
    carveSideTransomBay(g, face, plane, wf, 110, 136, pal, rawPanes, pushPane);

    // 2 Silver-Blue Ceremonial Veil Banners per face (total 8 clothParts >= 4).
    for (const [bu, col] of [[62, 0x5c8ab8], [106, 0x7da4cc]]) {
      wf(bu - 3, 66, 2, bu + 3, 67, 8, pal.silver, 'forged_metal');
      if (isSide) {
        pushCloth(rawCloths, plane + sign * 8, 54, bu, 0.72, 1.85, col, 0.065);
      } else {
        pushCloth(rawCloths, bu, 54, plane + sign * 8, 0.72, 1.85, col, 0.065);
      }
    }
  }

  // 5. DOUBLE-EAVE SILVER-BRONZE UPTURNED SWEPT-TIP OCTAGONAL DOME (y = 94..166).
  // Lower sweeping upturned eave tier (y = 94..116).
  for (let y = 94; y <= 116; y++) {
    const t = (y - 94) / 22;
    const rad = Math.round(74 * Math.pow(1 - t * 0.42, 1.15));
    const inner = Math.max(32, rad - 5);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isRib ? pal.silver : (y % 4 === 0 ? pal.patina : pal.silverBronze);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }
  // Upturned flying eave tips (飞檐) at the 8 outer corners of the lower roof!
  for (const [dx, dz] of [[70, 30], [70, -30], [-70, 30], [-70, -30], [30, 70], [-30, 70], [30, -70], [-30, -70]]) {
    g.box(MID + dx - 2, 95, MID + dz - 2, MID + dx + 2, 99, MID + dz + 2, pal.silver, 'forged_metal');
    g.box(MID + dx - 1, 100, MID + dz - 1, MID + dx + 1, 102, MID + dz + 1, pal.gold, 'forged_metal');
  }

  // Mid Starlight Clerestory Drum (y = 117..135) with 8 ribbed piers & 4 glass panes.
  const drumR = 39;
  for (const [dx, dz] of [
    [drumR, 0], [-drumR, 0], [0, drumR], [0, -drumR],
    [28, 28], [-28, 28], [28, -28], [-28, -28],
  ]) {
    g.box(MID + dx - 2, 116, MID + dz - 2, MID + dx + 2, 136, MID + dz + 2, pal.trim);
  }
  g.box(MID - drumR - 2, 134, MID - drumR - 2, MID + drumR + 2, 136, MID + drumR + 2, pal.silver, 'forged_metal');
  g.clearBox(MID - drumR + 4, 134, MID - drumR + 4, MID + drumR - 4, 136, MID + drumR - 4);
  // 4 Clerestory Glass Panes (+4 = 12 panes).
  pushPane(rawPanes, MID, 125, MID + drumR - 1, 3.0, 1.1, 0, 0xcce8fa);
  pushPane(rawPanes, MID, 125, MID - drumR + 1, 3.0, 1.1, 0, 0xcce8fa);
  pushPane(rawPanes, MID - drumR + 1, 125, MID, 3.0, 1.1, Math.PI / 2, 0xcce8fa);
  pushPane(rawPanes, MID + drumR - 1, 125, MID, 3.0, 1.1, Math.PI / 2, 0xcce8fa);

  // Upper Swept Silver-Bronze Pavilion Dome (y = 137..166).
  for (let y = 137; y <= 166; y++) {
    const t = (y - 137) / 29;
    const rad = Math.max(12, Math.round(48 * Math.pow(1 - t * 0.72, 1.25)));
    const inner = Math.max(8, rad - 4);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isRib ? pal.gold : (y % 4 === 0 ? pal.silver : pal.silverBronze);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // 6. SUMMIT STAR-MOON GLASS LANTERN CUPOLA & CRESCENT FINIAL (y = 167..197).
  const cupR = 12;
  const cupBase = 167;
  const cupTop = 180;
  g.box(MID - cupR, cupBase, MID - cupR, MID + cupR, cupBase + 1, MID + cupR, pal.trim);
  g.clearBox(MID - cupR + 3, cupBase, MID - cupR + 3, MID + cupR - 3, cupBase + 1, MID + cupR - 3);
  for (const [dx, dz] of [
    [-cupR + 1, -cupR + 1], [cupR - 1, -cupR + 1], [-cupR + 1, cupR - 1], [cupR - 1, cupR - 1],
    [0, -cupR], [0, cupR], [-cupR, 0], [cupR, 0],
  ]) {
    g.box(MID + dx - 1, cupBase + 1, MID + dz - 1, MID + dx + 1, cupTop, MID + dz + 1, pal.silver, 'forged_metal');
  }
  // 4 Summit Star-Moon Glass Skylight Lantern Panes (+4 = 16 total glassPanes >= 10).
  pushPane(rawPanes, MID, cupBase + 7, MID + cupR - 1, 1.35, 0.85, 0, 0xd9f0ff);
  pushPane(rawPanes, MID, cupBase + 7, MID - cupR + 1, 1.35, 0.85, 0, 0xd9f0ff);
  pushPane(rawPanes, MID - cupR + 1, cupBase + 7, MID, 1.35, 0.85, Math.PI / 2, 0xd9f0ff);
  pushPane(rawPanes, MID + cupR - 1, cupBase + 7, MID, 1.35, 0.85, Math.PI / 2, 0xd9f0ff);

  // Glowing moon-lantern beacon inside cupola + crown spire + carved gilt crescent-moon finial.
  g.box(MID - 2, cupBase + 5, MID - 2, MID + 2, cupBase + 10, MID + 2, pal.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 7; dy++) {
    const r = Math.max(1, Math.round((cupR + 1) * (1 - dy / 7)));
    g.box(MID - r, cupTop + dy, MID - r, MID + r, cupTop + dy, MID + r, dy % 2 === 0 ? pal.silver : pal.silverBronze, 'forged_metal');
  }
  // Vertical crescent-moon finial at top (y = 188..197).
  g.box(MID - 1, 188, MID - 1, MID + 1, 191, MID + 1, pal.gold, 'forged_metal');
  g.box(MID - 4, 191, MID - 1, MID + 4, 192, MID + 1, pal.gold, 'forged_metal');
  g.box(MID - 5, 192, MID - 1, MID - 3, 196, MID + 1, pal.gold, 'forged_metal');
  g.box(MID + 3, 192, MID - 1, MID + 5, 196, MID + 1, pal.gold, 'forged_metal');
  g.set(MID, 195, MID, pal.lamp, 'emissive_lamp');

  // Compute exact occupied center for glassPanes & clothParts alignment.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    (gy - GRADE) * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 1,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin,
    finialHeightMeters: (197 - GRADE) * VS,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0.
  if (handle.buffers) {
    for (const buf of Object.values(handle.buffers)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
  }

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.5,"z":5.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.5,"z":5.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.5,"z":5.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0566,"y":0.5,"z":-0.0328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0566,"y":0.5,"z":-0.7828},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0566,"y":0.5,"z":-0.0328},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0566,"y":0.5,"z":1.2197},"yaw":3.1416},"contactLocal":{"position":{"x":1.0566,"y":0.5,"z":0.4697},"yaw":3.1416},"exitLocal":{"position":{"x":1.0566,"y":0.5,"z":1.2197},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7547,"y":1.35,"z":-0.0828},"yaw":3.1416},"contactLocal":{"position":{"x":0.7547,"y":1.35,"z":-0.7828},"yaw":3.1416},"exitLocal":{"position":{"x":0.7547,"y":1.35,"z":-0.0828},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.9,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.9,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.9,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.1,"z":4.8688},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.1,"z":4.0188},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.1,"z":4.8688},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.5,5.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0566,0.5,-0.7828],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0566,0.5,0.4697]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7547,1.35,-0.7828]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.9,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,1.1,4.0188]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,13.1125,11.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":3.9663,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":3.9663,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8412,0,0],[1.1307,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.8354,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.0284,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":3.9663,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":3.9663,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.3001,0,0],[0.6717,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.1413,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.7224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c9_cap_wb_silvermirror_moon_pavilion_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c9_cap_wb_silvermirror_moon_pavilion_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
