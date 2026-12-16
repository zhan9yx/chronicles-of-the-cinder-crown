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

export function build(id = entryId, ctx = {}) {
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
