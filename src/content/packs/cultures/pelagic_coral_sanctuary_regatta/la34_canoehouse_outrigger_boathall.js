/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/la34_canoehouse_outrigger_boathall.js
 * Session 4 LA34 #7: `c4_pi_bld_canoehouse_outrigger_boathall` (八岛漂流巨木图腾竞舟大船棚).
 * Authentic 1-story pelagic coral-sanctuary regatta outrigger boathall (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with grounded volcanic basalt dock plinth, carved driftwood totem columns,
 * curved driftwood roof ribs and high-prow palm-thatch ridge finials, a real recessed dry-laid
 * stone canoe slipway canal (zero static water voxels, registered in `spec.waterBasin`) housing
 * a carved outrigger racing canoe on slipway skids, side oar racks and walkways, 18 clerestory
 * transparent glass windows, 14 sailcloth drapes and regatta pennants, and shell lanterns.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_pi_bld_canoehouse_outrigger_boathall';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 196;
const D = 188;

const A = 28;
const B = 196;
const C = 30;
const D_WALL = 142;
const MID = 112;
const MIDZ = 86;

const GRADE = 14;
const PLATE = 88; // Towering 1-story outrigger boathall 14..86 (72 cells = 4.5m)
const RIDGE_RISE = 46; // High-prow palm-thatch ridge at y = 134

// Recessed dry-laid stone slipway canal bounds (ZERO static water voxels)
const BASIN_X0 = MID - 22; // 90
const BASIN_X1 = MID + 22; // 134
const BASIN_Z0 = C + 18; // 48
const BASIN_Z1 = D_WALL + 22; // 164
const BASIN_FLOOR_Y = 4;
const BASIN_WATER_Y = 11;
const BASIN_RIM_Y = GRADE + 2; // 16

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canoehouse_outrigger_boathall',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: Object.freeze({
    kind: 'dry_stone_outrigger_slipway_canal',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.625m
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4), // +0.125m
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.1875m
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'lagoon_launch_mouth',
        x: 0,
        y: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
      }),
      Object.freeze({
        kind: 'rear_tidal_sluice',
        x: 0,
        y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Axis-aligned calm shaders for volcanic basalt, sun-bleached driftwood, and palm thatch.
function basaltDock(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function palmThatchRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.87);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function driftwoodPlank(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'outrigger_slipway_boathall',
        name: '八岛竞舟滑道大船棚厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'dry_stone_outrigger_slipway_canal',
          'carved_outrigger_racing_canoe',
          'side_regatta_oar_racks',
          'boatwright_rigging_walkways',
          'shell_hanging_lanterns',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_canoe_launch_arch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(44 * VS).toFixed(4),
        heightM: +(50 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_rigging_yard_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(20 * VS).toFixed(4),
        heightM: +(32 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addPelagicWindow(g, face, plane, uCenter, vBase, halfW, winH, darkDrift, paleDrift, tealTrim, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, paleDrift);
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 2, plane + dir * 4, darkDrift);
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, darkDrift);
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, darkDrift);
    g.box(u0 - 1, vTop + 2, plane + dir * 3, u1 + 1, vTop + 2, plane + dir * 4, tealTrim);
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, paleDrift);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, paleDrift);
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, paleDrift);
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 2, u1 + 2, darkDrift);
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, darkDrift);
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, darkDrift);
    g.box(plane + dir * 3, vTop + 2, u0 - 1, plane + dir * 4, vTop + 2, u1 + 1, tealTrim);
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, paleDrift);
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, paleDrift);
    glassRecords.push({
      face,
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addShellLantern(g, x, yTop, z, dropCells, shellIvory, cordColor) {
  g.box(x, yTop - dropCells, z, x, yTop, z, cordColor);
  g.box(x - 2, yTop - dropCells - 1, z - 2, x + 2, yTop - dropCells, z + 2, shellIvory);
  g.box(x - 2, yTop - dropCells - 5, z - 2, x + 2, yTop - dropCells - 4, z + 2, shellIvory);
  // Warm pearl-shell glow (`emissive_lamp`)
  g.box(x - 1, yTop - dropCells - 3, z - 1, x + 1, yTop - dropCells - 2, z + 1, 0xf7d288, 'emissive_lamp');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: dark volcanic basalt + coral limestone trim + sun-bleached driftwood + palm thatch + coral-red & lagoon-teal totem paint
  const basaltPlinth = paint('ashlar', 0x4a4f55); // volcanic_basalt_dock
  const coralTrim = paint('ashlar', 0xd0c6b4); // coral_limestone_trim
  const jointStone = paint('ashlar', 0x32363a); // basalt_joint_stone
  const driftwoodDark = paint('timber', 0x5c4330); // dark_driftwood_post
  const driftwoodMain = paint('timber', 0x886c51); // sun_bleached_driftwood
  const driftwoodPale = paint('timber', 0xb69c7c); // pale_driftwood_trim
  const wallWeave = paint('thatch', 0xcfc1a6); // woven_reed_wall
  const deckWood = paint('timber', 0x94795c); // slipway_plank_deck
  const palmRoof = paint('thatch', 0x8a7545); // pelagic_palm_thatch_roof
  const coralRed = paint('plaster', 0xb84638); // coral_red_totem_paint
  const lagoonTeal = paint('plaster', 0x357c7d); // lagoon_teal_totem_paint
  const shellIvory = paint('plaster', 0xe6dfd1); // carved_shell_ivory
  const canoeHull = paint('timber', 0x693a23); // carved_outrigger_hull

  const matByColor = new Map([
    [basaltPlinth, 'stone'],
    [coralTrim, 'ashlar'],
    [jointStone, 'stone'],
    [driftwoodDark, 'timber'],
    [driftwoodMain, 'timber'],
    [driftwoodPale, 'timber'],
    [wallWeave, 'thatch'],
    [deckWood, 'timber'],
    [palmRoof, 'thatch'],
    [coralRed, 'plaster'],
    [lagoonTeal, 'plaster'],
    [shellIvory, 'ashlar'],
    [canoeHull, 'timber'],
  ]);
  const resolveMat = (c, m) => (m === null || m === undefined || m === 1) ? (matByColor.get(c) ?? 'timber') : m;
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  g.set = (x, y, z, c, m) => rawSet(x, y, z, c, resolveMat(c, m));

  // 1. Grounded Volcanic Basalt Dock Plinth & Twin Slipway Quays (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, basaltPlinth);
  // Twin front basalt slipway quays flanking the central canoe launch mouth (`gy = 0..GRADE`)
  g.box(A + 2, 0, D_WALL + 4, BASIN_X0 - 2, GRADE, D_WALL + 22, basaltPlinth);
  g.box(BASIN_X1 + 2, 0, D_WALL + 4, B - 2, GRADE, D_WALL + 22, basaltPlinth);
  // Front stone boarding steps on west and east quays grounded to gy = 0
  g.box(A + 12, 0, D_WALL + 22, BASIN_X0 - 12, GRADE - 5, D_WALL + 27, basaltPlinth);
  g.box(BASIN_X1 + 12, 0, D_WALL + 22, B - 12, GRADE - 5, D_WALL + 27, basaltPlinth);
  // Rear rigging yard basalt terrace grounded to gy = 0
  g.box(MID - 24, 0, C - 14, MID + 24, GRADE, C - 4, basaltPlinth);

  // 2. Main 1-Story Driftwood Great Boathall Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 18, D_WALL, basaltPlinth);
  g.box(A, GRADE + 19, C, B, PLATE, D_WALL, wallWeave);

  // Carve towering walkable boathall interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Side driftwood walkways flanking the slipway canal
  g.box(A + 5, GRADE, C + 5, BASIN_X0 - 3, GRADE, D_WALL - 5, deckWood);
  g.box(BASIN_X1 + 3, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, deckWood);
  g.box(BASIN_X0 - 2, GRADE, C + 5, BASIN_X1 + 2, GRADE, BASIN_Z0 - 3, deckWood);

  // 3. TRUE RECESSED DRY-LAID STONE CANOE SLIPWAY CANAL (`干砌船渠`, ZERO STATIC WATER VOXELS!)
  g.box(BASIN_X0 - 4, 0, BASIN_Z0 - 4, BASIN_X1 + 4, GRADE, BASIN_Z1, basaltPlinth);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, PLATE - 2, BASIN_Z1 + 6);
  // Coral-limestone coping curb lining the slipway canal edges (`y = GRADE .. BASIN_RIM_Y`)
  g.box(BASIN_X0 - 3, GRADE, BASIN_Z0 - 3, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, coralTrim);
  g.box(BASIN_X1, GRADE, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z1, coralTrim);
  g.box(BASIN_X0 - 3, GRADE, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z0, coralTrim);

  // 4. Carved Pelagic Outrigger Racing Canoe (`竞舟支架独木舟`) Resting on Timber Slipway Rollers
  const hullCx = MID - 4;
  const hullZ0 = BASIN_Z0 + 10;
  const hullZ1 = D_WALL - 4;
  // Grounded timber slipway rollers on canal floor (`y = BASIN_FLOOR_Y .. BASIN_FLOOR_Y + 2`)
  for (const rz of [hullZ0 + 16, MIDZ, hullZ1 - 16]) {
    g.box(BASIN_X0 + 4, BASIN_FLOOR_Y, rz - 1, BASIN_X1 - 4, BASIN_FLOOR_Y + 2, rz + 1, driftwoodDark);
  }
  // Tapered main racing hull with upturned prow & stern (`y = BASIN_FLOOR_Y + 2 .. +12`)
  for (let z = hullZ0; z <= hullZ1; z += 1) {
    const t = Math.abs((z - (hullZ0 + hullZ1) * 0.5) / ((hullZ1 - hullZ0) * 0.5));
    const hw = Math.max(1, Math.round(7 * Math.sqrt(Math.max(0, 1 - t * t * 0.94))));
    const sheer = Math.round(t * t * 6);
    const topY = BASIN_FLOOR_Y + 10 + sheer;
    g.box(hullCx - hw, BASIN_FLOOR_Y + 2, z, hullCx + hw, topY, z, canoeHull);
    if (hw > 2 && t < 0.84) {
      g.clearBox(hullCx - hw + 2, BASIN_FLOOR_Y + 5, z, hullCx + hw - 2, topY + 1, z);
    }
  }
  // Coral-red & turquoise prow crest + twin bamboo cross-booms (`aka`) linking to starboard outrigger float (`ama`)
  g.box(hullCx - 1, BASIN_FLOOR_Y + 15, hullZ1 - 3, hullCx + 1, BASIN_FLOOR_Y + 21, hullZ1, coralRed);
  for (const bz of [MIDZ - 18, MIDZ + 18]) {
    g.box(hullCx + 3, BASIN_FLOOR_Y + 10, bz - 1, MID + 15, BASIN_FLOOR_Y + 11, bz + 1, driftwoodPale);
  }
  // Starboard outrigger float (`ama`)
  g.box(MID + 13, BASIN_FLOOR_Y + 3, hullZ0 + 14, MID + 16, BASIN_FLOOR_Y + 7, hullZ1 - 14, driftwoodMain);
  g.box(MID + 14, BASIN_FLOOR_Y + 7, MIDZ - 19, MID + 15, BASIN_FLOOR_Y + 10, MIDZ - 17, lagoonTeal);
  g.box(MID + 14, BASIN_FLOOR_Y + 7, MIDZ + 17, MID + 15, BASIN_FLOOR_Y + 10, MIDZ + 19, lagoonTeal);

  // 5. Four-Sided Wall Frames, Basalt Buttresses & Driftwood Framing
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 4, A + 36, BASIN_X0 - 4, BASIN_X1 + 4, B - 36, B - 4];
  const rearPiers = [A + 4, A + 40, A + 74, B - 74, B - 40, B - 4];
  const sidePiers = [C + 4, MIDZ - 22, MIDZ + 22, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, coralTrim);
    stamp(A, GRADE + 17, 0, B, GRADE + 19, 3, driftwoodDark);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, driftwoodDark);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: basaltPlinth, trim: coralTrim });
    steppedPier(frontStamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: driftwoodDark, trim: driftwoodPale });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: basaltPlinth, trim: coralTrim });
    steppedPier(rearStamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: driftwoodDark, trim: driftwoodPale });
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, coralTrim);
    stamp(C, GRADE + 17, 0, D_WALL, GRADE + 19, 3, driftwoodDark);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, driftwoodDark);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 18, half: 3, stone: basaltPlinth, trim: coralTrim });
      steppedPier(stamp, { center: u, base: GRADE + 19, spring: PLATE - 3, half: 2, stone: driftwoodDark, trim: driftwoodPale });
    }
  }

  // 6. Front Grand Canoe Launch Arch, Flanking Carved Totem Columns & Rear Workshop Door
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, D_WALL - 6, BASIN_X1, GRADE + 52, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 30,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: driftwoodDark,
    joint: coralRed,
    key: lagoonTeal,
  });
  // Four monumental carved Pelagic totem columns grounded solid to gy = 0 on front quays (`双侧图腾雕柱`)
  for (const tx of [A + 10, BASIN_X0 - 8, BASIN_X1 + 8, B - 10]) {
    g.box(tx - 3, 0, D_WALL + 14, tx + 3, GRADE + 6, D_WALL + 20, basaltPlinth);
    g.box(tx - 2, GRADE + 6, D_WALL + 15, tx + 2, PLATE - 10, D_WALL + 19, driftwoodDark);
    // Carved totem paint bands (coral-red, lagoon-teal, shell-ivory)
    g.box(tx - 3, GRADE + 16, D_WALL + 14, tx + 3, GRADE + 22, D_WALL + 20, coralRed);
    g.box(tx - 3, GRADE + 30, D_WALL + 14, tx + 3, GRADE + 36, D_WALL + 20, lagoonTeal);
    g.box(tx - 3, GRADE + 44, D_WALL + 14, tx + 3, GRADE + 50, D_WALL + 20, shellIvory);
  }
  // Twin front quay eaves canopies shading the totem walkways
  for (const [qx0, qx1] of [[A + 4, BASIN_X0 - 4], [BASIN_X1 + 4, B - 4]]) {
    g.box(qx0, PLATE - 12, D_WALL + 14, qx1, PLATE - 9, D_WALL + 20, driftwoodDark);
    for (let i = 0; i < 8; i += 1) {
      g.box(qx0 - 2, PLATE - 9 + i, D_WALL + 1, qx1 + 2, PLATE - 8 + i, D_WALL + 22 - i * 2, palmRoof);
    }
  }
  // Rear rigging yard doorway
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 32, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: driftwoodDark,
    joint: jointStone,
    key: lagoonTeal,
  });

  // 7. High Clerestory & Side Transparent Glass Windows (`glassPanes = 18 >= 16`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 4 clerestory windows flanking the grand boat arch
  for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
    addPelagicWindow(g, 'front', D_WALL, wx, GRADE + 26, 7, 26, driftwoodDark, driftwoodPale, lagoonTeal, glassRecords);
  }
  // Rear facade: 4 main windows + 1 upper transom above rear door = 5
  for (const wx of [A + 22, A + 56, B - 56, B - 22]) {
    addPelagicWindow(g, 'rear', C, wx, GRADE + 26, 7, 26, driftwoodDark, driftwoodPale, lagoonTeal, glassRecords);
  }
  addPelagicWindow(g, 'rear', C, MID, GRADE + 44, 8, 16, driftwoodDark, driftwoodPale, coralRed, glassRecords);
  // Left gable: 3 lower + 2 upper gable clerestory = 5
  for (const wz of [C + 20, MIDZ, D_WALL - 20]) {
    addPelagicWindow(g, 'left', A, wz, GRADE + 26, 7, 26, driftwoodDark, driftwoodPale, lagoonTeal, glassRecords);
  }
  for (const wz of [MIDZ - 16, MIDZ + 16]) {
    addPelagicWindow(g, 'left', A, wz, PLATE + 5, 6, 18, driftwoodDark, driftwoodPale, coralRed, glassRecords);
  }
  // Right gable: 3 lower + 1 upper gable clerestory = 4 -> total 18 glassPanes
  for (const wz of [C + 20, MIDZ, D_WALL - 20]) {
    addPelagicWindow(g, 'right', B, wz, GRADE + 26, 7, 26, driftwoodDark, driftwoodPale, lagoonTeal, glassRecords);
  }
  addPelagicWindow(g, 'right', B, MIDZ, PLATE + 5, 8, 18, driftwoodDark, driftwoodPale, coralRed, glassRecords);

  // 8. High-Prow Palm-Thatch Roof (`lockRoof`) + Curved Driftwood Arch Ribs & Canoe-Prow Ridge Finials
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 6,
    sag: 3,
    cover: palmRoof,
    wall: wallWeave,
    over: 10,
  });
  // Re-cut upper gable windows cleanly through gable wall fill
  for (const wz of [MIDZ - 16, MIDZ + 16]) {
    g.clearBox(A - 4, PLATE + 7, wz - 4, A + 5, PLATE + 21, wz + 4);
  }
  g.clearBox(B - 5, PLATE + 7, MIDZ - 6, B + 4, PLATE + 21, MIDZ + 6);

  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 16, ridgeY - 2, MIDZ - 3, B + 16, ridgeY + 3, MIDZ + 3, driftwoodDark);
  // Sweeping high-prow canoe ridge finials at both gable peaks (`高翘船首脊顶`)
  for (const [gx, dir] of [[A - 16, -1], [B + 16, 1]]) {
    for (let i = 0; i < 12; i += 1) {
      g.box(gx + dir * i, ridgeY + 1 + i, MIDZ - 2, gx + dir * (i + 1), ridgeY + 4 + i, MIDZ + 2, driftwoodDark);
    }
    g.box(gx + dir * 11, ridgeY + 13, MIDZ - 2, gx + dir * 13, ridgeY + 17, MIDZ + 2, coralRed);
    g.box(gx + dir * 9, ridgeY + 10, MIDZ - 3, gx + dir * 11, ridgeY + 12, MIDZ + 3, lagoonTeal);
  }
  // Curved external driftwood roof ribs straddling roof slopes (`弧肋漂流木`)
  for (const rx of [A + 24, A + 62, B - 62, B - 24]) {
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const ry = PLATE + 2 + Math.round(t * (RIDGE_RISE - 2));
      const zOff = Math.round(((D_WALL - C) * 0.5 + 4) * (1 - t));
      g.box(rx - 1, ry, MIDZ - zOff - 1, rx + 1, ry + 3, MIDZ - zOff + 1, driftwoodDark);
      g.box(rx - 1, ry, MIDZ + zOff - 1, rx + 1, ry + 3, MIDZ + zOff + 1, driftwoodDark);
    }
  }

  // 9. Walkable Interior: Heavy Driftwood Tie Beams, Side Regatta Oar Racks & Boatwright Bench
  for (const bx of [A + 40, A + 74, B - 74, B - 40]) {
    g.box(bx - 2, PLATE - 7, C + 5, bx + 2, PLATE - 3, D_WALL - 5, driftwoodDark);
  }
  // West & East wall painted regatta oar racks (`船桨支架`)
  for (const [ox, dir] of [[A + 7, 1], [B - 7, -1]]) {
    g.box(ox, GRADE + 1, MIDZ - 26, ox + dir * 4, GRADE + 28, MIDZ + 26, driftwoodDark);
    g.clearBox(ox + dir * 1, GRADE + 4, MIDZ - 23, ox + dir * 5, GRADE + 25, MIDZ + 23);
    for (const oy of [GRADE + 10, GRADE + 19]) {
      g.box(ox, oy, MIDZ - 25, ox + dir * 4, oy + 1, MIDZ + 25, driftwoodPale);
    }
    // Painted regatta oar blades resting across the rack
    for (let oz = MIDZ - 18; oz <= MIDZ + 18; oz += 12) {
      g.box(ox + dir * 2, GRADE + 11, oz - 2, ox + dir * 3, GRADE + 14, oz + 2, coralRed);
      g.box(ox + dir * 2, GRADE + 20, oz - 2, ox + dir * 3, GRADE + 23, oz + 2, lagoonTeal);
    }
  }

  // 10. Shell Hanging Lanterns (`贝壳提灯`, emissive_lamp)
  for (const lx of [A + 22, BASIN_X0 - 8, BASIN_X1 + 8, B - 22]) {
    addShellLantern(g, lx, PLATE - 12, D_WALL + 17, 10, shellIvory, driftwoodPale);
  }
  addShellLantern(g, MID, GRADE + 36, C - 5, 6, shellIvory, driftwoodPale);
  addShellLantern(g, A + 44, PLATE - 7, MIDZ, 16, shellIvory, driftwoodPale);
  addShellLantern(g, B - 44, PLATE - 7, MIDZ, 16, shellIvory, driftwoodPale);

  // 11. 14 Sailcloth Drapes & Regatta Pennants (`clothParts: 14 >= 12`, pin strictly 'top')
  const bannerAnchors = [
    // Front quay sailcloth awning drapes (4)
    { axis: 'z', x: A + 20, y: PLATE - 12, z: D_WALL + 19, w: 0.70, h: 1.50, tint: 0xe6decb, phase: 0.2 },
    { axis: 'z', x: A + 50, y: PLATE - 12, z: D_WALL + 19, w: 0.70, h: 1.50, tint: 0xd9cfb8, phase: 0.7 },
    { axis: 'z', x: B - 50, y: PLATE - 12, z: D_WALL + 19, w: 0.70, h: 1.50, tint: 0xd9cfb8, phase: 1.2 },
    { axis: 'z', x: B - 20, y: PLATE - 12, z: D_WALL + 19, w: 0.70, h: 1.50, tint: 0xe6decb, phase: 1.7 },
    // Front main facade vibrant regatta pennants (4)
    { axis: 'z', x: A + 36, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.5, tint: 0xc24838, phase: 2.2 },
    { axis: 'z', x: BASIN_X0 - 4, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.5, tint: 0x2f8284, phase: 2.7 },
    { axis: 'z', x: BASIN_X1 + 4, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.5, tint: 0x2f8284, phase: 3.2 },
    { axis: 'z', x: B - 36, y: PLATE - 6, z: D_WALL + 4, w: 0.56, h: 1.5, tint: 0xc24838, phase: 3.7 },
    // Rear facade regatta pennants (2)
    { axis: 'z', x: A + 40, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.48, tint: 0x2f8284, phase: 4.2 },
    { axis: 'z', x: B - 40, y: PLATE - 6, z: C - 4, w: 0.62, h: 1.48, tint: 0xc24838, phase: 4.7 },
    // Left & Right gable sailcloth banners (2 per side)
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ - 22, w: 0.62, h: 1.45, tint: 0xc24838, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 6, z: MIDZ + 22, w: 0.62, h: 1.45, tint: 0x2f8284, phase: 1.9 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ - 22, w: 0.62, h: 1.45, tint: 0x2f8284, phase: 3.1 },
    { axis: 'x', x: B + 4, y: PLATE - 6, z: MIDZ + 22, w: 0.62, h: 1.45, tint: 0xc24838, phase: 4.5 },
  ];

  // Physical driftwood crossbars mounting every banner
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, driftwoodPale);
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, driftwoodPale);
    }
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: 0xc5e3e4,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.12,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'pelagic',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    spec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    waterBasin: spec.waterBasin,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = [];

  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,8.625,9.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.6,"hz":3.85,"floorY":0,"ceiling":7.3312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":-2.5265,"z":0,"hx":3.0735,"hz":3.85,"floorY":0,"ceiling":7.3312},{"roomId":"main_zone_alcove","floorId":0,"floorY":0,"ceiling":7.3312,"kind":"alcove","x":3.1985,"z":0,"hx":2.4015,"hz":3.85}],"connectors":[{"id":"door_alt_main_zone_alcove","kind":"doorway","from":"main_zone","to":"main_zone_alcove","points":[[-0.6824,0,0],[1.7576,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-2.5265,0,0]},{"id":"main_zone_alcove_target","kind":"room","at":[3.1985,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dry_stone_outrigger_slipway_canal',
    closedShell: true,
    initialMass: 0,
    capacityL: 14953,
    spillRimY: 0.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'outrigger_slipway_canal_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.125, z: 1.25 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.25,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'boathall_launch_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'boathall_launch',
      kind: 'station',
      domain: 'canoe_launch',
      socket: 'boathall_launch_station',
      at: Object.freeze([0, 0, 3.5]),
    }),
  ]),
});

export function build(...args) {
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
    handle.fluidContainers = fluidContainers;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.kineticParts = [];
  }
  return handle;
}
export const buildVisual = build;
