import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_silk_dye_tailor_house';

const VS = 1 / 16;
const GRADE = 14;
const FLOOR2 = 56; // GRADE(14) + 21 steps * 2 = 56
const PLATE = 116;

const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = 80;
const MID_Z = 80;

const GRID_W = 160;
const GRID_H = 172;
const GRID_D = 156;

// West terrace twin recessed stone dye basins (cell coordinates)
const VAT_X0 = 12;
const VAT_X1 = 24;
const VAT_Y0 = GRADE - 4; // 10
const VAT_Y1 = GRADE + 2; // 16
const VAT_N_Z0 = 52;
const VAT_N_Z1 = 74;
const VAT_S_Z0 = 86;
const VAT_S_Z1 = 108;

// Semantic material mapping (docs/architecture_research/semantic_material_table.json):
//   stone_ashlar_harbor -> ashlar, plaster_lime_warm -> plaster, timber_oak_dark / timber_cedar -> timber,
//   roof_terracotta_tile -> tile, metal_copper_teal / metal_brass_forged -> metal, fabric_silk_dyed -> silk
const PAL = Object.freeze({
  stoneWall: paint('ashlar', 0xb2aba0),
  stoneAlt: paint('ashlar', 0x9f988d),
  plinth: paint('ashlar', 0x60666e),
  plinthDark: paint('ashlar', 0x4f545c),
  quoin: paint('ashlar', 0xd0c9bc),
  plaster: paint('plaster', 0xe2d8c5),
  darkOak: paint('timber', 0x4c3422),
  warmCedar: paint('timber', 0x7c5534),
  floorTimber: paint('timber', 0x6e4d31),
  floorStone: paint('ashlar', 0xc2bbb0),
  roofTile: paint('tile', 0x9a4636),
  roofAlt: paint('tile', 0x82392b),
  tealCopper: paint('metal', 0x2d747e),
  brass: paint('metal', 0xd4a648),
  indigoSilk: paint('silk', 0x224c8c),
  crimsonSilk: paint('silk', 0xb02838),
  goldSilk: paint('silk', 0xd9a838),
  lamp: 0xffdfa0,
});

function addHarborLantern(g, x, y, z) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, PAL.brass, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, PAL.lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.brass, 'forged_metal');
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, PAL.darkOak);
  }
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameCol,
    mullionCol,
    tint = 0x8cc9e0,
    blindInterior = false,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const depth = blindInterior ? 2 : 5;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * depth;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameCol);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameCol);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameCol);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameCol);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mullionCol);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionCol);
    if (!blindInterior) {
      glassSpecs.push({
        yaw: 0,
        cellX: centerU + 0.5,
        cellY: (y0 + y1 + 1) * 0.5,
        cellZ: zPane + 0.5,
        wCells: halfU * 2 + 1,
        hCells: height + 1,
        tint,
      });
    }
  } else {
    const xIn = wallOuter + inwardSign * depth;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameCol);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, frameCol);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameCol);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameCol);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * (blindInterior ? 1 : 2);
    g.box(xPane, y0, centerU, xPane, y1, centerU, mullionCol);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionCol);
    if (!blindInterior) {
      glassSpecs.push({
        yaw: Math.PI / 2,
        cellX: xPane + 0.5,
        cellY: (y0 + y1 + 1) * 0.5,
        cellZ: centerU + 0.5,
        wCells: halfU * 2 + 1,
        hCells: height + 1,
        tint,
      });
    }
  }
}

function measureOccupiedBounds(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (!g.get(x, y, z)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "indigo_dye_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "indigo_dye_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
  Object.freeze({
    id: "crimson_dye_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "crimson_dye_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const glassSpecs = [];

  const WT = 4;

  // 1. Solid Grounded Foundation Plinth (gy = 0..GRADE)
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 2, D + 2, PAL.plinthDark);
  g.box(A - 2, GRADE - 1, C - 2, B + 2, GRADE, D + 2, PAL.plinth);
  g.box(A + WT, GRADE, C + WT, B - WT, GRADE, D - WT, PAL.floorStone);

  // Front portico stone deck & approach steps grounded to gy = 0
  g.box(A - 2, 0, D + 2, B + 2, GRADE, D + 15, PAL.plinth);
  g.box(MID - 18, 0, D + 16, MID + 18, GRADE - 1, D + 18, PAL.quoin);
  g.box(MID - 18, 0, D + 19, MID + 18, GRADE - 3, D + 21, PAL.quoin);

  // 2. Main 2-Story Structural Shell (hollow walkable interior)
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT, PAL.stoneWall);
  g.box(A, GRADE + 1, D - WT, B, FLOOR2, D, PAL.stoneWall);
  g.box(A, GRADE + 1, C, A + WT, FLOOR2, D, PAL.stoneWall);
  g.box(B - WT, GRADE + 1, C, B, FLOOR2, D, PAL.stoneWall);
  for (let y = GRADE + 10; y < FLOOR2; y += 14) {
    g.box(A, y, C, B, y + 1, C + WT, PAL.stoneAlt);
    g.box(A, y, D - WT, B, y + 1, D, PAL.stoneAlt);
    g.box(A, y, C, A + WT, y + 1, D, PAL.stoneAlt);
    g.box(B - WT, y, C, B, y + 1, D, PAL.stoneAlt);
  }

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, PAL.plaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, PAL.plaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, PAL.plaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, PAL.plaster);

  // Exterior belt courses & corner stone pilasters / half-timber framing
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C - 1, PAL.darkOak);
  g.box(A - 2, FLOOR2 - 2, D + 1, B + 2, FLOOR2 + 1, D + 2, PAL.darkOak);
  g.box(A - 2, FLOOR2 - 2, C - 2, A - 1, FLOOR2 + 1, D + 2, PAL.darkOak);
  g.box(B + 1, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, PAL.darkOak);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, C - 1, PAL.darkOak);
  g.box(A - 2, PLATE - 2, D + 1, B + 2, PLATE + 1, D + 2, PAL.darkOak);
  g.box(A - 2, PLATE - 2, C - 2, A - 1, PLATE + 1, D + 2, PAL.darkOak);
  g.box(B + 1, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, PAL.darkOak);

  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, PAL.quoin);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, PAL.darkOak);
    }
  }
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, PAL.darkOak);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, PAL.darkOak);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, PAL.darkOak);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, PAL.darkOak);
  }
  g.box(A - 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, C - 1, PAL.darkOak);
  g.box(A - 1, FLOOR2 + 26, D + 1, B + 1, FLOOR2 + 28, D + 1, PAL.darkOak);
  g.box(A - 1, FLOOR2 + 26, C - 1, A - 1, FLOOR2 + 28, D + 1, PAL.darkOak);
  g.box(B + 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, D + 1, PAL.darkOak);

  // 3. True 2-Story Walkable Interior & Continuous Solid-Cribbed East-Bay Timber Staircase
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, PAL.floorTimber);

  // GRADE=14 -> FLOOR2=56 (deltaY = 42 = 21 steps * rise 2, run 3 => 63 cells along Z: z = 49..111)
  // East-bay staircase flush against inner east wall (x = 112..127, width = 16, even-aligned)
  const stairX0 = B - 20; // 112
  const stairX1 = B - 5; // 127
  const stairStartZ = 49; // north bottom landing z = 37..48 (12 cells deep)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 21
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 111 (south top landing z = 112..123, 12 cells deep)

  // Cut full stairwell opening through 2F slab & clear shaft + landings BEFORE building stairs
  g.clearBox(stairX0, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 2, stairEndZ);
  g.clearBox(stairX0 - 10, GRADE + 1, C + WT + 1, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 10, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, D - WT - 1);

  for (let i = 0; i < numSteps; i += 1) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    // Solid cedar-and-stone cribbing underneath each tread down to base floor
    g.box(stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, PAL.stoneAlt);
    g.box(stairX0, ty, sz0, stairX1, ty, sz1, PAL.warmCedar);
    g.box(stairX0, ty, sz0, stairX1, ty, sz0, PAL.darkOak);
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 2, ty + 48), sz1);
  }

  // 2F stairwell safety handrail strictly OUTSIDE tread width (west edge x = 111, north edge z = 48)
  g.box(stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX0 - 1, FLOOR2 + 2, stairEndZ, PAL.darkOak);
  g.box(stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX0 - 1, FLOOR2 + 10, stairEndZ, PAL.darkOak);
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    g.box(stairX0 - 1, FLOOR2 + 3, z, stairX0 - 1, FLOOR2 + 8, z + 1, PAL.warmCedar);
  }
  g.box(stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX1, FLOOR2 + 2, stairStartZ - 1, PAL.darkOak);
  g.box(stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX1, FLOOR2 + 10, stairStartZ - 1, PAL.darkOak);

  // 4 Interior timber columns supporting 2nd floor joists (clear of stairwell & central aisle)
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, FLOOR2 - 3, pz + 2, PAL.darkOak);
    }
  }

  // 1F Showroom Furnishings: West Silk Display Counter + Folded Silk Bolts & North Reception Desk
  g.box(A + 6, GRADE + 1, C + 16, A + 16, GRADE + 14, D - 18, PAL.warmCedar);
  g.box(A + 8, GRADE + 15, C + 20, A + 14, GRADE + 18, C + 32, PAL.indigoSilk);
  g.box(A + 8, GRADE + 15, C + 38, A + 14, GRADE + 18, C + 50, PAL.crimsonSilk);
  g.box(A + 8, GRADE + 15, C + 56, A + 14, GRADE + 18, C + 68, PAL.goldSilk);
  g.box(MID - 18, GRADE + 1, C + 8, MID + 10, GRADE + 15, C + 16, PAL.darkOak);

  // 2F Tailor Atelier Furnishings: Long Pattern-Cutting Table & Fitting Alcove
  g.box(A + 14, FLOOR2 + 1, MID_Z - 16, A + 42, FLOOR2 + 14, MID_Z + 16, PAL.warmCedar);
  g.box(A + 18, FLOOR2 + 15, MID_Z - 10, A + 38, FLOOR2 + 16, MID_Z + 10, PAL.crimsonSilk);
  g.box(A + 6, FLOOR2 + 1, C + 24, A + 26, FLOOR2 + 30, C + 26, PAL.darkOak);
  g.box(A + 24, FLOOR2 + 1, C + 6, A + 26, FLOOR2 + 30, C + 26, PAL.darkOak);

  // 4. Front Facade (South, z = D = 128): Open Portico, Arched Entry, Showcase Windows, 2F Bay Balcony
  const wfFront = wallFrame(g, 'front', D);
  const doorTop = GRADE + 38; // 52 (cleanly below FLOOR2-2 = 54)
  g.clearBox(MID - 12, GRADE + 1, D - 6, MID + 12, doorTop, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 26,
    radius: 12,
    thickness: 4,
    depth: 6,
    stone: PAL.quoin,
    joint: 0x5d5852,
    key: PAL.brass,
  });
  steppedPier(wfFront, { center: MID - 14, base: GRADE + 1, spring: GRADE + 26, half: 2, stone: PAL.quoin, trim: PAL.plinth });
  steppedPier(wfFront, { center: MID + 14, base: GRADE + 1, spring: GRADE + 26, half: 2, stone: PAL.quoin, trim: PAL.plinth });

  for (const su of [A + 20, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D, inwardSign: -1, centerU: su, y0: GRADE + 12, halfU: 9, height: 24,
      frameCol: PAL.quoin, mullionCol: PAL.darkOak,
    });
  }

  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 3, 0, D + 11, px + 3, GRADE + 6, D + 15, PAL.plinth);
    g.box(px - 2, GRADE + 6, D + 12, px + 2, FLOOR2 - 4, D + 14, PAL.darkOak);
    addKneeBrace(g, px, FLOOR2 - 14, D + 13, 0, 10, -10, 6);
  }
  g.box(A - 2, FLOOR2 - 6, D + 11, B + 2, FLOOR2 - 2, D + 15, PAL.darkOak);
  for (let i = 0; i < 16; i += 1) {
    const ay = FLOOR2 + 4 - Math.floor(i * 0.55);
    g.box(A - 3, ay, D + 1 + i, B + 3, ay + 1, D + 2 + i, PAL.tealCopper, 'forged_metal');
  }
  g.box(A + 4, FLOOR2 - 8, D + 16, A + 30, FLOOR2 - 6, D + 18, PAL.warmCedar);
  g.box(B - 30, FLOOR2 - 8, D + 16, B - 4, FLOOR2 - 6, D + 18, PAL.warmCedar);

  // 2F Projecting Timber Bay-Window Balcony
  g.box(MID - 28, FLOOR2 + 2, D + 1, MID + 28, FLOOR2 + 5, D + 10, PAL.darkOak);
  for (const bx of [MID - 24, MID - 8, MID + 8, MID + 24]) {
    addKneeBrace(g, bx, FLOOR2 - 8, D + 1, 0, 10, 8, 6);
  }
  g.box(MID - 28, FLOOR2 + 6, D + 9, MID + 28, FLOOR2 + 16, D + 10, PAL.warmCedar);
  g.box(MID - 28, FLOOR2 + 16, D + 8, MID + 28, FLOOR2 + 18, D + 11, PAL.darkOak);
  for (let bx = MID - 26; bx <= MID + 26; bx += 6) {
    g.clearBox(bx, FLOOR2 + 7, D + 9, bx + 2, FLOOR2 + 14, D + 10);
  }
  for (const bx of [MID - 27, MID + 27]) {
    g.box(bx - 1, FLOOR2 + 6, D + 8, bx + 1, PLATE - 4, D + 10, PAL.darkOak);
  }
  for (let i = 0; i < 11; i += 1) {
    const hy = PLATE + 2 - Math.floor(i * 0.5);
    g.box(MID - 30, hy, D + 1 + i, MID + 30, hy + 1, D + 2 + i, PAL.tealCopper, 'forged_metal');
  }

  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: D, inwardSign: -1, centerU: su, y0: FLOOR2 + 14, halfU: 8, height: 26,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });
  }
  addHarborLantern(g, MID - 16, GRADE + 30, D + 4);
  addHarborLantern(g, MID + 16, GRADE + 30, D + 4);
  addHarborLantern(g, MID - 27, FLOOR2 + 32, D + 12);
  addHarborLantern(g, MID + 27, FLOOR2 + 32, D + 12);

  // 5. Rear Facade (North, z = C = 32)
  const wfRear = wallFrame(g, 'rear', C);
  for (const bx of [A + 34, B - 34]) {
    steppedPier(wfRear, { center: bx, base: GRADE + 1, spring: FLOOR2 - 1, half: 3, stone: PAL.quoin, trim: PAL.plinth });
  }
  for (const su of [A + 18, MID, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: su, y0: GRADE + 12, halfU: 7, height: 22,
      frameCol: PAL.quoin, mullionCol: PAL.darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: su, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });
  }
  for (const rx of [A + 12, MID - 12, MID + 12, B - 12]) {
    g.box(rx - 1, PLATE - 10, C - 10, rx + 1, PLATE - 8, C - 1, PAL.darkOak);
    addKneeBrace(g, rx, PLATE - 18, C - 1, 0, 8, -8, 5);
  }
  g.box(A + 10, PLATE - 9, C - 10, B - 10, PLATE - 7, C - 8, PAL.warmCedar);
  for (let i = 0; i < 8; i += 1) {
    const ay = FLOOR2 + 1 - Math.floor(i * 0.5);
    g.box(MID - 24, ay, C - 1 - i, MID + 24, ay + 1, C - i, PAL.tealCopper, 'forged_metal');
  }
  addHarborLantern(g, MID - 22, GRADE + 30, C - 4);
  addHarborLantern(g, MID + 22, GRADE + 30, C - 4);

  // 6. West Wing: Twin Recessed Stone Dye Basins Terrace & Grounded Silk Drying Frame
  g.box(8, 0, 46, A, VAT_Y1, 114, PAL.plinth);
  g.box(9, VAT_Y1 - 1, 47, A - 1, VAT_Y1, 113, PAL.quoin);
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 2, VAT_N_Z1);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 2, VAT_S_Z1);
  g.box(VAT_X0 - 2, VAT_Y1, VAT_N_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_N_Z1 + 2, PAL.quoin);
  g.clearBox(VAT_X0, VAT_Y0, VAT_N_Z0, VAT_X1, VAT_Y1 + 3, VAT_N_Z1);
  g.box(VAT_X0 - 2, VAT_Y1, VAT_S_Z0 - 2, VAT_X1 + 2, VAT_Y1 + 2, VAT_S_Z1 + 2, PAL.quoin);
  g.clearBox(VAT_X0, VAT_Y0, VAT_S_Z0, VAT_X1, VAT_Y1 + 3, VAT_S_Z1);
  g.box(16, VAT_Y1 + 1, 78, 20, VAT_Y1 + 8, 82, PAL.brass, 'forged_metal');

  for (const rz of [48, 80, 112]) {
    g.box(8, 0, rz - 2, 12, GRADE + 6, rz + 2, PAL.plinth);
    g.box(9, GRADE + 6, rz - 1, 11, FLOOR2 + 24, rz + 1, PAL.darkOak);
    g.box(10, FLOOR2 - 4, rz - 1, A, FLOOR2 - 2, rz + 1, PAL.darkOak);
    g.box(10, FLOOR2 + 22, rz - 1, A, FLOOR2 + 24, rz + 1, PAL.darkOak);
    addKneeBrace(g, A - 1, FLOOR2 + 12, rz, -10, 10, 0, 6);
  }
  g.box(9, FLOOR2 - 4, 48, 11, FLOOR2 - 2, 112, PAL.warmCedar);
  g.box(9, FLOOR2 + 22, 48, 11, FLOOR2 + 24, 112, PAL.warmCedar);
  g.box(16, PLATE - 8, 48, 18, PLATE - 6, 112, PAL.warmCedar);
  for (const rz of [50, 80, 110]) {
    g.box(16, PLATE - 8, rz - 1, A, PLATE - 6, rz + 1, PAL.darkOak);
  }

  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: sz, y0: GRADE + 14, halfU: 7, height: 20,
      frameCol: PAL.quoin, mullionCol: PAL.darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: sz, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });
  }
  addHarborLantern(g, A - 4, GRADE + 32, MID_Z);

  // 7. East Wing: External Silk-Drying Verandah & Upper Gallery Balcony
  g.box(B, 0, 46, 152, GRADE, 114, PAL.plinth);
  g.box(B + 1, GRADE, 47, 151, GRADE + 1, 113, PAL.quoin);
  for (const ez of [48, 70, 90, 112]) {
    g.box(147, 0, ez - 2, 151, GRADE + 6, ez + 2, PAL.plinth);
    g.box(148, GRADE + 6, ez - 1, 150, PLATE - 4, ez + 1, PAL.darkOak);
    addKneeBrace(g, 149, FLOOR2 - 12, ez, -10, 10, 0, 6);
    addKneeBrace(g, 149, PLATE - 14, ez, -10, 10, 0, 6);
  }
  g.box(B + 1, FLOOR2 - 2, 47, 151, FLOOR2 + 1, 113, PAL.floorTimber);
  g.box(149, FLOOR2 + 2, 48, 151, FLOOR2 + 13, 112, PAL.warmCedar);
  for (let bz = 52; bz <= 108; bz += 6) {
    g.clearBox(149, FLOOR2 + 3, bz, 151, FLOOR2 + 11, bz + 2);
  }
  for (let i = 0; i < 22; i += 1) {
    const ry = PLATE + 2 - Math.floor(i * 0.45);
    g.box(B + 1 + i, ry, 45, B + 2 + i, ry + 1, 115, PAL.tealCopper, 'forged_metal');
  }
  g.box(148, FLOOR2 + 28, 48, 150, FLOOR2 + 30, 112, PAL.warmCedar);
  g.box(148, GRADE + 36, 48, 150, GRADE + 38, 112, PAL.warmCedar);

  for (const sz of [C + 26, D - 26]) {
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: sz, y0: GRADE + 14, halfU: 7, height: 20,
      frameCol: PAL.quoin, mullionCol: PAL.darkOak, blindInterior: true,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: sz, y0: FLOOR2 + 14, halfU: 7, height: 24,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });
  }
  addHarborLantern(g, 152, GRADE + 30, MID_Z);
  addHarborLantern(g, 152, FLOOR2 + 26, MID_Z);

  // 8. Pitched Coastal Terracotta Gable Roof, End Gables & 4 Gable Dormers
  const roofOverX = 4;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ;
  const roofRise = 40;

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), PAL.plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), PAL.plaster);
      if (i % 10 === 0) {
        g.box(A - 1, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), PAL.darkOak);
        g.box(B, ry, Math.max(C, zMin + 2), B + 1, ry + 1, Math.min(D, zMax - 2), PAL.darkOak);
      }
    }
    const tileCol = i % 5 === 0 ? PAL.roofAlt : PAL.roofTile;
    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, tileCol);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, tileCol);
    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, PAL.darkOak);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, PAL.darkOak);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, PAL.darkOak);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, PAL.darkOak);
  }

  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 3, MID_Z + 2, PAL.tealCopper, 'forged_metal');
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, PLATE + roofRise + 3, MID_Z - 1, fx + 1, PLATE + roofRise + 9, MID_Z + 1, PAL.brass, 'forged_metal');
  }

  cutWindow(g, glassSpecs, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: MID_Z, y0: PLATE + 10, halfU: 6, height: 14,
    frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: MID_Z, y0: PLATE + 10, halfU: 6, height: 14,
    frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
  });

  for (const dx of [A + 26, B - 26]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, PAL.plaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, PAL.tealCopper, 'forged_metal');
    }
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: zS, inwardSign: -1, centerU: dx, y0: PLATE + 7, halfU: 5, height: 11,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, PAL.plaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, PAL.tealCopper, 'forged_metal');
    }
    cutWindow(g, glassSpecs, {
      axis: 'z', wallOuter: zN, inwardSign: 1, centerU: dx, y0: PLATE + 7, halfU: 5, height: 11,
      frameCol: PAL.darkOak, mullionCol: PAL.warmCedar,
    });
  }

  // Final clearance guarantee on front portal & stairwell landings
  g.clearBox(MID - 12, GRADE + 1, D - 6, MID + 12, doorTop, D + 4);
  g.clearBox(stairX0 - 10, GRADE + 1, C + WT + 1, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 10, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, D - WT - 1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const glassPanes = glassSpecs.map((gs) => ({
    position: [lx(gs.cellX), ly(gs.cellY), lz(gs.cellZ)],
    size: [+(gs.wCells * VS).toFixed(4), +(gs.hCells * VS).toFixed(4)],
    rotation: [0, gs.yaw, 0],
    tint: gs.tint,
    opacity: 0.36,
  }));

  // 12 Richly Dyed Hanging Silk Drapes (clothParts)
  const clothParts = [
    { position: [lx(A + 17), ly(FLOOR2 - 20), lz(D + 17)], size: [0.85, 2.2], rotation: [0, 0, 0], tint: 0x1f4b8f, pin: 'top', amplitude: 0.13, phase: 0.1 },
    { position: [lx(B - 17), ly(FLOOR2 - 20), lz(D + 17)], size: [0.85, 2.2], rotation: [0, 0, 0], tint: 0xb02838, pin: 'top', amplitude: 0.13, phase: 0.9 },
    { position: [lx(10), ly(FLOOR2 + 8), lz(62)], size: [0.95, 2.4], rotation: [0, Math.PI / 2, 0], tint: 0x245aa6, pin: 'top', amplitude: 0.14, phase: 0.3 },
    { position: [lx(10), ly(FLOOR2 + 8), lz(96)], size: [0.95, 2.4], rotation: [0, Math.PI / 2, 0], tint: 0xc23242, pin: 'top', amplitude: 0.14, phase: 1.5 },
    { position: [lx(17), ly(PLATE - 22), lz(66)], size: [0.85, 2.2], rotation: [0, Math.PI / 2, 0], tint: 0xd8a638, pin: 'top', amplitude: 0.12, phase: 0.6 },
    { position: [lx(17), ly(PLATE - 22), lz(94)], size: [0.85, 2.2], rotation: [0, Math.PI / 2, 0], tint: 0x287c7c, pin: 'top', amplitude: 0.12, phase: 2.1 },
    { position: [lx(149), ly(FLOOR2 + 16), lz(60)], size: [0.9, 2.2], rotation: [0, Math.PI / 2, 0], tint: 0xb82c3c, pin: 'top', amplitude: 0.13, phase: 0.4 },
    { position: [lx(149), ly(FLOOR2 + 16), lz(80)], size: [0.9, 2.2], rotation: [0, Math.PI / 2, 0], tint: 0xdca83c, pin: 'top', amplitude: 0.13, phase: 1.2 },
    { position: [lx(149), ly(FLOOR2 + 16), lz(100)], size: [0.9, 2.2], rotation: [0, Math.PI / 2, 0], tint: 0x1e4e92, pin: 'top', amplitude: 0.13, phase: 1.9 },
    { position: [lx(149), ly(GRADE + 24), lz(80)], size: [0.85, 2.0], rotation: [0, Math.PI / 2, 0], tint: 0x6f2d6e, pin: 'top', amplitude: 0.11, phase: 2.5 },
    { position: [lx(MID - 22), ly(PLATE - 24), lz(C - 9)], size: [0.9, 2.3], rotation: [0, Math.PI, 0], tint: 0x1f4b8f, pin: 'top', amplitude: 0.13, phase: 0.8 },
    { position: [lx(MID + 22), ly(PLATE - 24), lz(C - 9)], size: [0.9, 2.3], rotation: [0, Math.PI, 0], tint: 0xd8a638, pin: 'top', amplitude: 0.13, phase: 1.7 },
  ];

  // WaterLayout v2 for the twin recessed stone dye vats (indigo & crimson)
  

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'silk_showroom_hall',
        name: 'Ground Silk Showroom and Dye Reception Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(A + WT + 1), floor1Y, lz(C + WT + 1)],
          max: [lx(B - WT - 1), ly(FLOOR2 - 2), lz(D - WT - 1)],
        },
      },
      {
        id: 'tailor_cutting_atelier',
        name: 'Upper Pattern-Cutting Atelier and Fitting Alcove',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(A + WT + 1), floor2Y, lz(C + WT + 1)],
          max: [lx(B - WT - 1), ly(PLATE - 2), lz(D - WT - 1)],
        },
      },
    ],
    portals: [
      {
        id: 'front_silk_portico_portal',
        position: [lx(MID), floor1Y, lz(D)],
        width: +(24 * VS).toFixed(4),
        height: +(38 * VS).toFixed(4),
        normal: [0, 0, 1],
      },
    ],
    stairs: [
      {
        id: 'east_bay_tailor_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)],
        end: [lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'freeport_silk_dye_tailor_house',
    frontAxis: '+z',
    stories: 2,
    features: [
      'twin_recessed_stone_dye_vats',
      'west_silk_drying_frame',
      'east_silk_drying_verandah',
      'front_display_portico_and_bay_balcony',
      'terracotta_gable_roof_with_dormers',
      'twelve_dyed_silk_drapes',
    ],
  };

  // Pure-data fluidContainer sidecar for twin empty closed dry-shell stone dye basins
  const fluidContainer = Object.freeze([
    Object.freeze({
      id: 'indigo_dye_vat',
      kind: 'dye_basin',
      dryShell: true,
      bounds: {
        min: [lx(VAT_X0), ly(VAT_Y0), lz(VAT_N_Z0)],
        max: [lx(VAT_X1 + 1), ly(VAT_Y1 - 1), lz(VAT_N_Z1 + 1)],
      },
      surfaceY: ly(VAT_Y1 - 1),
      tint: 0x1f4b8f,
    }),
    Object.freeze({
      id: 'crimson_dye_vat',
      kind: 'dye_basin',
      dryShell: true,
      bounds: {
        min: [lx(VAT_X0), ly(VAT_Y0), lz(VAT_S_Z0)],
        max: [lx(VAT_X1 + 1), ly(VAT_Y1 - 1), lz(VAT_S_Z1 + 1)],
      },
      surfaceY: ly(VAT_Y1 - 1),
      tint: 0xa62639,
    }),
  ]);

  return finish(entryId, g, ctx, {
    interiorMeta,
    facadePlan,
    glassPanes,
    clothParts,
    fluidContainer,
    groundOffsetY: 0,
  });
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,10.375,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.984,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.702,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.984,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.702,"z":0,"hx":1.823,"hz":2.96,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.843,"z":-1.3716,"hx":1.682,"hz":1.5884,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.843,"z":1.6084,"hx":1.682,"hz":1.3516,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.702,"z":0,"hx":1.823,"hz":2.96,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.843,"z":0,"hx":1.682,"hz":2.96,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6082,0,-1.3716],[0.8338,0,-1.3716]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.843,0,-0.4186],[1.843,0,0.7974]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6082,4.15,0],[0.8338,4.15,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.702,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.843,0,-1.3716]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.843,0,1.6084]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.702,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.843,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.984,"z":0,"hx":1.541,"hz":2.96,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.561,"z":-1.6084,"hx":1.964,"hz":1.3516,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.561,"z":1.3716,"hx":1.964,"hz":1.5884,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.984,"z":0,"hx":1.541,"hz":2.96,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.561,"z":0,"hx":1.964,"hz":2.96,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.0594,0,-1.6084],[0.3826,0,-1.6084]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.561,0,-0.7974],[1.561,0,0.4186]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.0594,4.15,0],[0.3826,4.15,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.984,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.561,0,-1.6084]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.561,0,1.3716]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.984,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.561,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const entryId = "c9_fpt_silk_dye_tailor_house";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":4.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9712,"y":0.9375,"z":0.15},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9712,"y":0.9375,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9712,"y":0.9375,"z":0.15},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9713,"y":0.9375,"z":1.11},"yaw":3.1416},"contactLocal":{"position":{"x":0.9713,"y":0.9375,"z":0.36},"yaw":3.1416},"exitLocal":{"position":{"x":0.9713,"y":0.9375,"z":1.11},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9713,"y":0.9375,"z":-0.02},"yaw":3.1416},"contactLocal":{"position":{"x":0.9713,"y":0.9375,"z":-0.72},"yaw":3.1416},"exitLocal":{"position":{"x":0.9713,"y":0.9375,"z":-0.02},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,3.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9712,0.9375,-0.6],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9713,0.9375,0.36]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9713,0.9375,-0.72],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
  }
  return handle;
}
export const buildVisual = build;
