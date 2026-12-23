/**
 * @file src/content/packs/buildings_civic/la04_griffin_basin_fountain_plaza_pavilion.js
 * Session 4 LA04 Batch A - c5_civ_griffin_basin_fountain_plaza_pavilion (八角石栏涌泉广场饮水凉亭).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * 8-pier open stone arcade with carved balustrades, clean two-tier hollow griffin fountain
 * basin cavities (zero baked fake water voxels), double-eave octagonal copper-tile spire roof,
 * 8-sided true glass clerestory cupola, warm pavilion lanterns, and 4 plaza pennant banners.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_griffin_basin_fountain_plaza_pavilion';

const VS = 1 / 16;
const W = 160;
const H = 188;
const D = 160;

const A = 20;
const B = 140;
const C = 20;
const D_WALL = 140;
const MID = 80;
const GRADE = 14;
const PLATE = 86;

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
  lowerBasin: Object.freeze({
    shape: 'octagon',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 19 * VS,
    outerRadiusMeters: 24 * VS,
    floorY: (20 - GRADE) * VS,
    rimY: (30 - GRADE) * VS,
    waterSurfaceY: (28 - GRADE) * VS,
  }),
  upperBasin: Object.freeze({
    shape: 'octagon',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 10 * VS,
    outerRadiusMeters: 13 * VS,
    floorY: (47 - GRADE) * VS,
    rimY: (53 - GRADE) * VS,
    waterSurfaceY: (51 - GRADE) * VS,
  }),
  spouts: Object.freeze([
    Object.freeze({ id: 'griffin_crown_spout', position: Object.freeze([0, (61 - GRADE) * VS, 3 * VS]), target: 'upperBasin' }),
    Object.freeze({ id: 'spout_north', position: Object.freeze([0, (44 - GRADE) * VS, -8 * VS]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_south', position: Object.freeze([0, (44 - GRADE) * VS, 8 * VS]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_west', position: Object.freeze([-8 * VS, (44 - GRADE) * VS, 0]), target: 'lowerBasin' }),
    Object.freeze({ id: 'spout_east', position: Object.freeze([8 * VS, (44 - GRADE) * VS, 0]), target: 'lowerBasin' }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'griffin_basin_fountain_plaza_pavilion',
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
  storyHeightsMeters: Object.freeze([4.5]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 4 * VS,
    z: (D_WALL - MID) * VS,
    widthMeters: 36 * VS,
    heightMeters: 58 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'octagonal_griffin_fountain_court',
      name: '八角狮鹫涌泉凉亭中庭',
      story: 1,
      floorY: 4 * VS,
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

function fillOctagon(g, cx, cz, y0, y1, radius, color, mat = 1, hollowInner = 0) {
  const octOuter = Math.round(radius * 1.414);
  const octInner = hollowInner > 0 ? Math.round(hollowInner * 1.414) : 0;
  for (let x = cx - radius; x <= cx + radius; x++) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z++) {
      const az = Math.abs(z - cz);
      if (ax + az > octOuter) continue;
      if (hollowInner > 0 && ax < hollowInner && az < hollowInner && ax + az < octInner) continue;
      g.box(x, y0, z, x, y1, z, color, mat);
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, radius) {
  const oct = Math.round(radius * 1.414);
  for (let x = cx - radius; x <= cx + radius; x++) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z++) {
      const az = Math.abs(z - cz);
      if (ax + az > oct) continue;
      g.clearBox(x, y0, z, x, y1, z);
    }
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.bronze, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.bronze, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.gold, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.bronze, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x716c66,
    granite: 0x938d84,
    stone: paint('ashlar', 0xd4c7b0),
    stoneDark: paint('ashlar', 0xa69984),
    trim: 0xeee3ce,
    griffinStone: 0xc2b6a1,
    timber: 0x5c3c28,
    copper: 0x3f7b6d,
    copperLight: 0x529282,
    bronze: 0x3b352e,
    gold: 0xd4a444,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8d0de) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid octagonal foundation & 2-step plaza terrace (gy = 0 .. 18, 100% grounded to gy = 0).
  fillOctagon(g, MID, MID, 0, GRADE, 64, pal.plinth);
  fillOctagon(g, MID, MID, GRADE + 1, GRADE + 2, 61, pal.granite);
  fillOctagon(g, MID, MID, GRADE + 3, GRADE + 4, 58, pal.trim);

  // Subtle inlaid stone floor medallion inside pavilion terrace (y = 18).
  fillOctagon(g, MID, MID, GRADE + 4, GRADE + 4, 42, pal.stoneDark);
  fillOctagon(g, MID, MID, GRADE + 4, GRADE + 4, 30, pal.trim);

  // 2. Four cardinal stone arcades (front/rear/left/right) with stepped piers, open archways & eaves cornice.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const wf of [frontW, rearW, leftW, rightW]) {
    // Flanking stepped piers at u = 56, 104 (forming the 8 octagonal corner piers).
    steppedPier(wf, { center: 56, base: GRADE + 5, spring: 60, half: 4, stone: pal.stone, trim: pal.trim });
    steppedPier(wf, { center: 104, base: GRADE + 5, spring: 60, half: 4, stone: pal.stone, trim: pal.trim });
    // Open stone arch ring spanning between the piers (clear walk-in portal).
    archRing(wf, { center: MID, spring: 60, radius: 19, thickness: 4, depth: 6, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
    // Spandrel infill masonry above the arch haunches up to the eaves cornice.
    for (let u = 56; u <= 104; u++) {
      const du = u - MID;
      const archTop = du * du <= 23 * 23 ? 60 + Math.round(Math.sqrt(23 * 23 - du * du)) : 60;
      if (archTop < 82) {
        wf(u, archTop, -4, u, 82, 0, pal.stone);
      }
    }
    // Carved eaves frieze, dentil corbels, and molded cornice.
    wf(50, 81, -4, 110, 83, 2, pal.stoneDark);
    wf(48, 84, -5, 112, 86, 5, pal.trim);
    for (let u = 52; u <= 108; u += 7) {
      wf(u - 1, 78, 0, u + 1, 82, 3, pal.trim);
    }
    // Warm pavilion arch lanterns on both piers.
    buildLantern(wf, 56, 52, 5, pal);
    buildLantern(wf, 104, 52, 5, pal);
  }

  // 4 flowing heraldic civic plaza banners suspended from forged-bronze arms on the 4 cardinal faces.
  frontW(51, 74, 2, 61, 75, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 56, 61, D_WALL + 8, 0.65, 1.65, 0x264b7a, 0.06);
  rearW(99, 74, 2, 109, 75, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 104, 61, C - 8, 0.65, 1.65, 0x264b7a, 0.06);
  leftW(51, 74, 2, 61, 75, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, A - 8, 61, 56, 0.65, 1.65, 0x9b2e3b, 0.06);
  rightW(99, 74, 2, 109, 75, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, B + 8, 61, 104, 0.65, 1.65, 0x9b2e3b, 0.06);

  // 3. Diagonal octagonal stone balustrades, pierced balusters & upper spandrel beams connecting the 8 piers.
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    // Diagonal span from (MID + sx*24, MID + sz*56) to (MID + sx*56, MID + sz*24).
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const gx = Math.round(MID + sx * (24 + t * 32));
      const gz = Math.round(MID + sz * (56 - t * 32));
      // Grounded stone plinth under diagonal balustrade down to gy = 0.
      g.box(gx - 2, 0, gz - 2, gx + 2, GRADE + 6, gz + 2, pal.plinth);
      // Lower balustrade curb & upper molded coping rail.
      g.box(gx - 2, GRADE + 5, gz - 2, gx + 2, GRADE + 8, gz + 2, pal.stoneDark);
      g.box(gx - 2, GRADE + 19, gz - 2, gx + 2, GRADE + 21, gz + 2, pal.trim);
      // Pierced stone balusters spaced every 5 steps (open sightlines into fountain!).
      if (i % 5 === 0) {
        g.box(gx - 1, GRADE + 9, gz - 1, gx + 1, GRADE + 18, gz + 1, pal.stone);
      }
      // Upper diagonal stone architrave & eaves cornice connecting piers at y = 76..86.
      g.box(gx - 2, 76, gz - 2, gx + 2, 83, gz + 2, pal.stone);
      g.box(gx - 3, 84, gz - 3, gx + 3, 86, gz + 3, pal.trim);
    }
  }

  // 4. TWO-TIER SCULPTED GRIFFIN FOUNTAIN BASIN CAVITIES (100% DRY HOLLOW CAVITIES, ZERO FAKE WATER!).
  // 4a. Lower Octagonal Main Basin (outer r = 24, hollow inner cavity r = 19, floor y = 20, rim y = 30).
  fillOctagon(g, MID, MID, 0, 20, 25, pal.plinth);
  fillOctagon(g, MID, MID, 19, 20, 24, pal.stoneDark);
  fillOctagon(g, MID, MID, 21, 29, 24, pal.stone, 1, 19);
  // Molded overhanging coping lip around lower basin rim (y = 29..30).
  fillOctagon(g, MID, MID, 29, 30, 25, pal.trim, 1, 19);
  // Guarantee clean empty lower basin cavity (y = 21..30, inner r = 18).
  clearOctagon(g, MID, MID, 21, 32, 18);

  // 4b. Central Fluted Pedestal & 4 Winged Griffin Relief Brackets (y = 20..46).
  fillOctagon(g, MID, MID, 20, 24, 9, pal.stoneDark);
  fillOctagon(g, MID, MID, 25, 44, 6, pal.griffinStone);
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    // Sculpted griffin pilaster bracket & brass drinking spout projecting toward lower basin.
    g.box(MID + dx * 6 - 2, 26, MID + dz * 6 - 2, MID + dx * 6 + 2, 43, MID + dz * 6 + 2, pal.griffinStone);
    g.box(MID + dx * 8 - 1, 43, MID + dz * 8 - 1, MID + dx * 8 + 1, 45, MID + dz * 8 + 1, pal.gold, 'forged_metal');
  }

  // 4c. Upper Catch Basin Dish (outer r = 13, hollow inner cavity r = 10, floor y = 47, rim y = 53).
  fillOctagon(g, MID, MID, 45, 47, 13, pal.stone);
  fillOctagon(g, MID, MID, 48, 52, 13, pal.stone, 1, 10);
  fillOctagon(g, MID, MID, 52, 53, 14, pal.trim, 1, 10);
  // Guarantee clean empty upper basin cavity (y = 48..55, inner r = 9).
  clearOctagon(g, MID, MID, 48, 55, 9);

  // 4d. Central Heraldic Griffin Statue & Spout Finial rising from center of upper basin (y = 47..66).
  g.box(MID - 3, 47, MID - 3, MID + 3, 55, MID + 3, pal.griffinStone);
  g.box(MID - 2, 56, MID - 2, MID + 2, 63, MID + 2, pal.griffinStone);
  // Swept stone griffin wings (left & right).
  for (const s of [-1, 1]) {
    g.box(MID + s * 3, 55, MID - 2, MID + s * 5, 61, MID + 1, pal.trim);
    g.box(MID + s * 5, 58, MID - 3, MID + s * 7, 65, MID, pal.trim);
  }
  // Forward griffin beak spout (bronze/gold).
  g.box(MID - 1, 60, MID + 2, MID + 1, 62, MID + 4, pal.gold, 'forged_metal');

  // 5. Exposed coffered octagonal timber ceiling beams at y = 84..87.
  for (const [dx, dz] of [[0, 1], [1, 0]]) {
    g.box(MID - (dx ? 54 : 2), 84, MID - (dz ? 54 : 2), MID + (dx ? 54 : 2), 87, MID + (dz ? 54 : 2), pal.timber);
  }
  fillOctagon(g, MID, MID, 84, 86, 26, pal.timber, 1, 22);

  // 6. Lower Octagonal Copper-Tile Roof (y = 87..126, sweeping eave kick, hollow underside).
  for (let y = 87; y <= 126; y++) {
    const t = (y - 87) / 39;
    const kick = Math.pow(1 - t, 3) * 5;
    const rad = Math.max(24, Math.round(62 - t * 38 + kick));
    const inner = Math.max(20, rad - 4);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isHip = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isHip ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // 7. Octagonal True-Glass Clerestory Lantern Cupola (y = 127..152) with 8+ true glassPanes.
  const cupR = 23;
  fillOctagon(g, MID, MID, 126, 128, cupR + 2, pal.trim, 1, cupR - 3);
  fillOctagon(g, MID, MID, 150, 152, cupR + 2, pal.trim, 1, cupR - 3);

  // 8 corner bronze-and-stone mullions around the clerestory lantern drum.
  const cupCorners = [
    [MID - 22, MID - 9], [MID - 22, MID + 9],
    [MID + 22, MID - 9], [MID + 22, MID + 9],
    [MID - 9, MID - 22], [MID + 9, MID - 22],
    [MID - 9, MID + 22], [MID + 9, MID + 22],
  ];
  for (const [cx, cz] of cupCorners) {
    g.box(cx - 1, 128, cz - 1, cx + 1, 150, cz + 1, pal.bronze, 'forged_metal');
  }
  // Horizontal mid-transom bar around cupola.
  fillOctagon(g, MID, MID, 139, 139, cupR, pal.bronze, 'forged_metal', cupR - 1);

  // Register 8 true glass panes around all 8 facets of the octagonal clerestory cupola.
  const paneH = 21 * VS;
  const paneW = 18 * VS;
  const cupMidY = 139;
  // 4 cardinal facets (N, S, W, E).
  pushPane(rawPanes, MID, cupMidY, MID + cupR - 1, paneW, paneH, 0, 0xb2d8e6);
  pushPane(rawPanes, MID, cupMidY, MID - cupR + 1, paneW, paneH, 0, 0xb2d8e6);
  pushPane(rawPanes, MID - cupR + 1, cupMidY, MID, paneW, paneH, Math.PI / 2, 0xb2d8e6);
  pushPane(rawPanes, MID + cupR - 1, cupMidY, MID, paneW, paneH, Math.PI / 2, 0xb2d8e6);
  // 4 diagonal facets (NW, NE, SW, SE).
  const diagOff = 15.5;
  pushPane(rawPanes, MID - diagOff, cupMidY, MID - diagOff, paneW, paneH, Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID + diagOff, cupMidY, MID - diagOff, paneW, paneH, -Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID - diagOff, cupMidY, MID + diagOff, paneW, paneH, -Math.PI / 4, 0xb2d8e6);
  pushPane(rawPanes, MID + diagOff, cupMidY, MID + diagOff, paneW, paneH, Math.PI / 4, 0xb2d8e6);

  // 4 warm cupola beacon lanterns on the 4 cardinal piers of the clerestory.
  for (const [lx, lz] of [[MID, MID + cupR + 1], [MID, MID - cupR - 1], [MID - cupR - 1, MID], [MID + cupR + 1, MID]]) {
    g.box(lx - 1, 146, lz - 1, lx + 1, 148, lz + 1, pal.lamp, 'emissive_lamp');
  }

  // 8. Upper Octagonal Copper-Tile Spire Roof & Gilt Orb Finial (y = 153..184).
  for (let y = 153; y <= 176; y++) {
    const t = (y - 153) / 23;
    const rad = Math.max(2, Math.round(27 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    fillOctagon(g, MID, MID, y, y, rad, y % 4 === 0 ? pal.copperLight : pal.copper, 'forged_metal', inner);
  }
  // Crowning gilt orb and spire finial.
  g.box(MID - 2, 177, MID - 2, MID + 2, 180, MID + 2, pal.gold, 'forged_metal');
  g.box(MID - 1, 181, MID - 1, MID + 1, 185, MID + 1, pal.gold, 'forged_metal');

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":5.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":5.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8991,"y":0.25,"z":0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8991,"y":0.25,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8991,"y":0.25,"z":0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8991,"y":0.25,"z":1.1353},"yaw":3.1416},"contactLocal":{"position":{"x":0.8991,"y":0.25,"z":0.3853},"yaw":3.1416},"exitLocal":{"position":{"x":0.8991,"y":0.25,"z":1.1353},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.6422,"y":1.1,"z":0.0578},"yaw":3.1416},"contactLocal":{"position":{"x":0.6422,"y":1.1,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":0.6422,"y":1.1,"z":0.0578},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.9313},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":3.0813},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.9313},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8991,0.25,-0.6422],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8991,0.25,0.3853]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.6422,1.1,-0.6422]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,3.0813]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.3626,12.425,9.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.8221,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.5618,"z":0,"hx":1.692,"hz":3.2538,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.732,"z":0,"hx":1.5218,"hz":3.2538,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.7158,0,0],[0.9711,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.5618,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.732,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.8221,"z":0,"hx":1.4317,"hz":3.2538,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.4717,"z":0,"hx":1.7822,"hz":3.2538,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.1063,0,0],[0.5806,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.8221,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.4717,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_civ_griffin_basin_fountain_plaza_pavilion_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_civ_griffin_basin_fountain_plaza_pavilion_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
