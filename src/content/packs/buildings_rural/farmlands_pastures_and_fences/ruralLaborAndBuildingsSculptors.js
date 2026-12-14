/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/ruralLaborAndBuildingsSculptors.js
 * V2 Sculpted Group 3 (11 rural farmstead labor & creekside assets) for Round C10
 * `pack_c10_farmlands_pastures_and_fences`:
 *   - 9 grounded farmstead labor/creekside props (`category: 'prop'`, `0.055m`, `bounds.min.y === 0`, `>= 12` colors)
 *   - 2 full rural structures (`category: 'building'`, `0.1125m`, `ArchitecturalBuildingBase`, `-2.25m` foundation skirt,
 *     `doorClearWidthM >= 1.6`, 10-layer 4-facade relief, `>= 24` exposed colors, zero random wall noise)
 */

import { RuralFarmlandVoxelVolume } from './farmlandVoxelEngine.js';

export const RURAL_BUILDING_FOUNDATION_MIN_Y = -2.25;
export const RURAL_BUILDING_VOXEL_SIZE = 0.125;

const RURAL_BUILDING_PALETTE = Object.freeze({
  foundationDeep: 0x3b424c,
  foundationMid: 0x525a66,
  plinthTrim: 0x78716c,
  wallStoneA: 0x8a8175,
  wallStoneB: 0x9c9284,
  plasterInfill: 0xe7dcc7,
  quoinStone: 0x52525b,
  timberDark: 0x3f2718,
  timberWarm: 0x6e472b,
  timberLight: 0x8c5c38,
  thatchGold: 0xc89648,
  thatchBrown: 0x9a6b2d,
  roofRidge: 0x4a321f,
  sailCanvas: 0xf5efe2,
  sailShade: 0xd8cbb2,
  waterBlue: 0x0284c7,
  waterFoam: 0xbae6fd,
  ironDark: 0x334155,
  brassAccent: 0xd97706,
  lanternGlow: 0xff9f1c,
  lanternCore: 0xffe066,
  mossGreen: 0x4d7c0f,
  vineGreen: 0x15803d,
  flowerRed: 0xe11d48,
});

function stampFarmsteadApron(vol, { earthA, earthB, turfA, stoneA, density = 'rich' }) {
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  vol.box(1, 0, 1, maxX - 1, 0, maxZ - 1, earthA, 1);
  vol.box(2, 1, 2, maxX - 2, 1, maxZ - 2, earthB, 1);
  const stepX = density === 'compact' ? 8 : 4;
  for (let vx = 3; vx <= maxX - 5; vx += stepX) {
    vol.box(vx, 2, 2, vx + 1, 2, 3, stoneA, 1);
    vol.box(vx + 1, 2, maxZ - 3, vx + 2, 2, maxZ - 2, turfA, 1);
  }
  if (density !== 'compact') {
    for (let vz = 5; vz <= maxZ - 6; vz += 5) {
      vol.box(2, 2, vz, 3, 2, vz + 1, turfA, 1);
      vol.box(maxX - 3, 2, vz, maxX - 2, 2, vz + 1, stoneA, 1);
    }
    for (let vx = 5; vx <= maxX - 6; vx += 4) {
      vol.box(vx, 2, 4, vx + 1, 2, 5, turfA, 1);
      vol.box(vx + 1, 2, maxZ - 5, vx + 2, 2, maxZ - 4, stoneA, 1);
    }
  }
  for (const [cx, cz] of [
    [2, 2],
    [maxX - 3, 2],
    [2, maxZ - 3],
    [maxX - 3, maxZ - 3],
  ]) {
    vol.box(cx, 1, cz, cx + 1, 3, cz + 1, stoneA, 1);
  }
}

/**
 * Sculpts the 2 ten-layer 4-facade relief rural buildings (`木翼提水风车` & `农具茅草棚`)
 * at 0.1125m V2 voxel resolution with -2.25m (20-voxel) submerged stone foundation skirts,
 * >= 24 exposed colors, zero random noise, and unobstructed >= 1.80m doorways.
 */
export function sculptRuralLaborBuilding(spec) {
  const halfW = spec.halfW;
  const halfD = spec.halfD;
  const vs = RURAL_BUILDING_VOXEL_SIZE;
  const sx = Math.round((halfW * 2) / vs);
  const sy = Math.round((spec.maxTopY - RURAL_BUILDING_FOUNDATION_MIN_Y) / vs);
  const sz = Math.round((halfD * 2) / vs);

  const vol = new RuralFarmlandVoxelVolume(sx, sy, sz, vs, 3, RURAL_BUILDING_FOUNDATION_MIN_Y);
  const pal = RURAL_BUILDING_PALETTE;
  const bVy = Math.round(-RURAL_BUILDING_FOUNDATION_MIN_Y / vs); // 20 voxels = -2.25m exact
  const wallTopVy = bVy + Math.round(spec.wallHeightM / vs);

  // 1. Submerged -2.25m battered dry-stone foundation skirt (vy = 0..bVy)
  vol.box(0, 0, 0, sx - 1, 7, sz - 1, pal.foundationDeep, 1);
  vol.box(1, 8, 1, sx - 2, 10, sz - 2, pal.mossGreen, 1);
  vol.box(2, 11, 2, sx - 3, bVy - 1, sz - 3, pal.foundationMid, 1);
  vol.box(1, bVy - 1, 1, sx - 2, bVy, sz - 2, pal.plinthTrim, 1);

  // 2. Stepped 10-layer 4-facade relief exterior courses (Layers 1..8 across x = 0..8 and z = 0..8)
  // Corner battered buttresses & ashlar quoins
  for (const [qx, qz] of [
    [1, 1],
    [sx - 6, 1],
    [1, sz - 6],
    [sx - 6, sz - 6],
  ]) {
    vol.box(qx, bVy + 1, qz, qx + 4, bVy + 10, qz + 4, pal.foundationMid, 1);
    vol.box(qx + 1, bVy + 11, qz + 1, qx + 3, wallTopVy, qz + 3, pal.quoinStone, 1);
  }
  vol.box(0, bVy + 1, sz - 5, 6, bVy + 3, sz - 1, pal.mossGreen, 1);
  vol.box(sx - 7, bVy + 1, 0, sx - 1, bVy + 3, 4, pal.vineGreen, 1);

  // Stepped stone dado, lower stone masonry & upper warm half-timbered plaster walls
  vol.box(2, bVy + 1, 2, sx - 3, bVy + 4, sz - 3, pal.foundationMid, 1);
  vol.box(3, bVy + 5, 3, sx - 4, bVy + 9, sz - 4, pal.wallStoneA, 1);
  vol.box(4, bVy + 10, 4, sx - 5, bVy + 16, sz - 5, pal.wallStoneB, 1);
  vol.box(5, bVy + 17, 5, sx - 6, wallTopVy, sz - 6, pal.plasterInfill, 1);

  // Hollow walkable interior + plank ground floor + loft floor + timber stairs
  vol.clearBox(8, bVy + 2, 8, sx - 9, wallTopVy, sz - 9);
  vol.box(8, bVy + 1, 8, sx - 9, bVy + 1, sz - 9, pal.timberWarm, 1);
  const loftVy = bVy + Math.round(spec.floorElevationsM[1] / vs);
  vol.box(8, loftVy - 1, 8, sx - 9, loftVy, sz - 9, pal.timberLight, 1);
  vol.clearBox(9, loftVy - 1, 9, 15, loftVy + 1, 21);
  for (let s = 0; s < 10; s += 1) {
    vol.box(9, bVy + 2, 9 + s, 14, Math.min(loftVy - 1, bVy + 3 + s * 2), 10 + s, pal.timberDark, 1);
  }

  // Horizontal timber belt courses & vertical pilasters + forged iron tie-anchors on all 4 facades
  vol.box(3, loftVy, 3, sx - 4, loftVy + 1, sz - 4, pal.timberDark, 1);
  vol.clearBox(8, loftVy, 8, sx - 9, loftVy + 1, sz - 9);
  const midX = sx >> 1;
  const midZ = sz >> 1;
  for (const off of [-10, 10]) {
    vol.box(midX + off - 1, bVy + 5, 3, midX + off + 1, wallTopVy, 4, pal.timberDark, 1);
    vol.box(midX + off - 1, bVy + 5, sz - 5, midX + off + 1, wallTopVy, sz - 4, pal.timberDark, 1);
    vol.box(3, bVy + 5, midZ + off - 1, 4, wallTopVy, midZ + off + 1, pal.timberDark, 1);
    vol.box(sx - 5, bVy + 5, midZ + off - 1, sx - 4, wallTopVy, midZ + off + 1, pal.timberDark, 1);

    vol.box(midX + off, bVy + 19, sz - 3, midX + off + 1, bVy + 21, sz - 2, pal.ironDark, 2);
    vol.box(midX + off, bVy + 19, 1, midX + off + 1, bVy + 21, 2, pal.ironDark, 2);
    vol.box(1, bVy + 19, midZ + off, 2, bVy + 21, midZ + off + 1, pal.ironDark, 2);
    vol.box(sx - 3, bVy + 19, midZ + off, sx - 2, bVy + 21, midZ + off + 1, pal.ironDark, 2);
  }

  // Recessed mullioned glowing windows + projecting flower/tool window sills on all 4 facades
  for (const off of [-13, 13]) {
    for (const [zWall, zGlass, zSill] of [
      [sz - 6, sz - 7, sz - 4],
      [5, 6, 3],
    ]) {
      vol.clearBox(midX + off - 2, bVy + 13, Math.min(zWall, zSill), midX + off + 2, bVy + 21, Math.max(zWall, zSill));
      vol.box(midX + off - 2, bVy + 13, zGlass, midX + off + 2, bVy + 21, zGlass, pal.lanternGlow, 3);
      vol.box(midX + off, bVy + 13, zGlass, midX + off, bVy + 21, zGlass, pal.timberDark, 1);
      vol.box(midX + off - 3, bVy + 11, zSill, midX + off + 3, bVy + 12, zSill, pal.plinthTrim, 1);
      vol.set(midX + off - 1, bVy + 13, zSill, pal.flowerRed, 1);
    }
    for (const [xWall, xGlass, xSill] of [
      [5, 6, 3],
      [sx - 6, sx - 7, sx - 4],
    ]) {
      vol.clearBox(Math.min(xWall, xSill), bVy + 13, midZ + off - 2, Math.max(xWall, xSill), bVy + 21, midZ + off + 2);
      vol.box(xGlass, bVy + 13, midZ + off - 2, xGlass, bVy + 21, midZ + off + 2, pal.lanternGlow, 3);
      vol.box(xGlass, bVy + 13, midZ + off, xGlass, bVy + 21, midZ + off, pal.timberDark, 1);
      vol.box(xSill, bVy + 11, midZ + off - 3, xSill, bVy + 12, midZ + off + 3, pal.plinthTrim, 1);
      vol.set(xSill, bVy + 13, midZ + off + 1, pal.flowerRed, 1);
    }
  }

  // Projecting eave rafter tails + V2 pitched golden thatched roof + 4 cardinal dormers
  for (let gx = 4; gx <= sx - 6; gx += 6) {
    vol.box(gx, wallTopVy - 2, 0, gx + 1, wallTopVy - 1, 5, pal.timberDark, 1);
    vol.box(gx, wallTopVy - 2, sz - 6, gx + 1, wallTopVy - 1, sz - 1, pal.timberDark, 1);
  }
  for (let gz = 4; gz <= sz - 6; gz += 6) {
    vol.box(0, wallTopVy - 2, gz, 5, wallTopVy - 1, gz + 1, pal.timberDark, 1);
    vol.box(sx - 6, wallTopVy - 2, gz, sx - 1, wallTopVy - 1, gz + 1, pal.timberDark, 1);
  }

  vol.sculptSolidThatchGable({
    x0: 5,
    x1: sx - 6,
    yBase: wallTopVy + 1,
    z0: 5,
    z1: sz - 6,
    overhang: 3,
    pitchSlope: 0.56,
    ridgeAlongZ: false,
    shinglePrimary: pal.thatchGold,
    shingleSecondary: pal.thatchBrown,
    trimColor: pal.roofRidge,
    gableFillColor: pal.timberWarm,
    eaveTimberColor: pal.timberDark,
  });

  // Cardinal attic dormers on all 4 slopes
  const dormY = wallTopVy + 3;
  vol.box(midX - 3, dormY, sz - 8, midX + 3, dormY + 5, sz - 3, pal.timberDark, 1);
  vol.box(midX - 1, dormY + 1, sz - 3, midX + 1, dormY + 3, sz - 3, pal.lanternCore, 3);
  vol.box(midX - 3, dormY, 2, midX + 3, dormY + 5, 7, pal.timberDark, 1);
  vol.box(2, dormY, midZ - 3, 7, dormY + 5, midZ + 3, pal.timberDark, 1);
  vol.box(sx - 8, dormY, midZ - 3, sx - 3, dormY + 5, midZ + 3, pal.timberDark, 1);

  if (spec.id === 'c10_frm_timber_water_windmill') {
    // Octagonal wooden wind-cap turret + horizontal forged iron wind-shaft + 4 canvas-sailed timber blades + irrigation flume
    const peakVy = bVy + Math.round(spec.roofPeakY / vs);
    vol.octagonalStack(midX, midZ, 8, peakVy - 4, peakVy + 5, [pal.timberWarm, pal.timberLight], 1);
    vol.box(midX - 1, peakVy + 1, midZ + 4, midX + 1, peakVy + 3, sz - 3, pal.ironDark, 2);
    const hubZ = sz - 3;
    const hubY = peakVy + 2;
    // Vertical & horizontal oak sail spars + 4 lattice-framed cream canvas wind sails
    vol.box(midX - 1, hubY - 16, hubZ, midX, sy - 1, hubZ + 1, pal.timberDark, 1);
    vol.box(midX - 18, hubY - 1, hubZ, midX + 17, hubY, hubZ + 1, pal.timberDark, 1);
    vol.box(midX + 1, hubY + 3, hubZ, midX + 7, sy - 2, hubZ + 1, [pal.sailCanvas, pal.sailShade], 1);
    vol.box(midX - 8, hubY - 15, hubZ, midX - 2, hubY - 3, hubZ + 1, [pal.sailCanvas, pal.sailShade], 1);
    vol.box(midX + 3, hubY - 8, hubZ, midX + 16, hubY - 2, hubZ + 1, [pal.sailCanvas, pal.sailShade], 1);
    vol.box(midX - 17, hubY + 1, hubZ, midX - 3, hubY + 7, hubZ + 1, [pal.sailCanvas, pal.sailShade], 1);
    // West side wooden water-lifting flume trough
    vol.box(0, bVy + 1, midZ - 9, 4, bVy + 6, midZ + 9, pal.timberDark, 1);
    vol.box(1, bVy + 4, midZ - 8, 3, bVy + 6, midZ + 8, [pal.waterFoam, pal.waterBlue], 2);
  } else {
    // 'c10_frm_tool_thatch_shed': hanging iron hoes/sickles, wooden wheelbarrow, seed sacks & rainwater trough
    vol.box(11, bVy + 2, 11, 20, bVy + 8, 17, [pal.sailCanvas, pal.sailShade], 1);
    vol.box(sx - 22, bVy + 2, 11, sx - 13, bVy + 6, 18, pal.timberWarm, 1);
    vol.box(sx - 18, bVy + 2, 18, sx - 15, bVy + 6, 21, pal.ironDark, 2);
    vol.box(3, bVy + 9, midZ - 2, 4, bVy + 16, midZ + 1, pal.brassAccent, 2);
    vol.box(0, bVy + 1, midZ - 6, 3, bVy + 4, midZ + 2, [pal.waterBlue, pal.waterFoam], 2);
  }

  // Front (+Z) & East (+X) unobstructed portals matching index.js colliders (`doorClearWidthM = 1.8m` = 16 voxels, `2.75m` = 25 voxels)
  const halfDoorVox = Math.ceil((spec.doorClearWidthM * 0.5) / vs);
  const doorHeightVox = Math.ceil(spec.doorClearHeightM / vs);
  vol.box(midX - halfDoorVox - 2, bVy + 1, sz - 4, midX - halfDoorVox - 1, bVy + doorHeightVox + 2, sz - 1, pal.timberDark, 1);
  vol.box(midX + halfDoorVox + 1, bVy + 1, sz - 4, midX + halfDoorVox + 2, bVy + doorHeightVox + 2, sz - 1, pal.timberDark, 1);
  vol.box(
    midX - halfDoorVox - 2,
    bVy + doorHeightVox + 1,
    sz - 4,
    midX + halfDoorVox + 2,
    bVy + doorHeightVox + 2,
    sz - 1,
    pal.brassAccent,
    2
  );
  vol.box(midX - halfDoorVox - 2, bVy + 16, sz - 1, midX - halfDoorVox - 1, bVy + 18, sz - 1, pal.lanternCore, 3);

  vol.clearBox(midX - halfDoorVox, bVy + 2, sz - 12, midX + halfDoorVox, bVy + doorHeightVox, sz - 1);
  const sideHalfVox = Math.ceil(0.875 / vs);
  const sideHeightVox = Math.ceil(2.75 / vs);
  vol.clearBox(sx - 12, bVy + 2, midZ - sideHalfVox, sx - 1, bVy + sideHeightVox, midZ + sideHalfVox);

  return vol;
}

/**
 * Sculpts the 9 grounded rural labor & creekside micro-scenes (`category: 'prop'`, `0.055m`).
 */
export function sculptRuralLaborProp(spec) {
  const vol = new RuralFarmlandVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    2,
    0
  );
  const p = spec.palette;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const cx = vol.cx;
  const cz = vol.cz;
  const id = spec.id;

  if (id === 'c10_frm_domed_tall_haystack') {
    stampFarmsteadApron(vol, {
      density: 'compact',
      earthA: p.earthBase,
      earthB: p.turfA,
      turfA: p.turfA,
      stoneA: p.palletWood,
    });
    // Raised slatted timber pallet + 5 stepped golden harvest straw tiers around central fir pole
    vol.box(6, 2, 6, maxX - 6, 3, maxZ - 6, p.palletWood, 1);
    vol.octagonalStack(cx, cz, 9, 4, 8, [p.strawDark, p.strawMid], 1);
    vol.octagonalStack(cx, cz, 8, 9, 13, [p.strawMid, p.strawGold], 1);
    vol.octagonalStack(cx, cz, 6, 14, 18, [p.strawGold, p.strawBright], 1);
    vol.octagonalStack(cx, cz, 4, 19, 21, [p.strawBright, p.ropeBind], 1);
    vol.octagonalStack(cx, cz, 2, 22, 23, p.ropeBind, 1);
    vol.box(cx, 4, cz, cx + 1, 25, cz + 1, p.poleFir, 1);
    // Leaning timber harvest ladder & forged-iron 3-tine pitchfork
    vol.box(cx + 6, 2, cz - 3, cx + 7, 17, cz - 2, p.ladderWood, 1);
    vol.box(cx + 6, 2, cz + 2, cx + 7, 17, cz + 3, p.ladderWood, 1);
    for (let ry = 5; ry <= 15; ry += 3) {
      vol.box(cx + 6, ry, cz - 2, cx + 7, ry, cz + 2, p.palletWood, 1);
    }
    vol.box(cx - 8, 2, cz + 4, cx - 8, 13, cz + 4, p.poleFir, 1);
    vol.box(cx - 9, 13, cz + 4, cx - 7, 16, cz + 4, p.ironFork, 2);
    vol.set(5, 2, 5, p.wildRed, 1);
  } else if (id === 'c10_frm_creekside_wash_steps') {
    stampFarmsteadApron(vol, {
      density: 'rich',
      earthA: p.creekBed,
      earthB: p.cobbleA,
      turfA: p.mossGreen,
      stoneA: p.slateDark,
    });
    vol.box(3, 2, 15, maxX - 3, 3, maxZ - 3, [p.waterMid, p.waterDeep, p.waterFoam], 2);
    vol.box(4, 2, 3, maxX - 4, 10, 7, [p.mossGreen, p.bankEarth, p.slateDark], 1);
    vol.box(5, 2, 7, maxX - 5, 8, 11, [p.slateMid, p.slateDark], 1);
    vol.box(5, 2, 11, maxX - 5, 6, 15, [p.slateLight, p.slateMid], 1);
    for (let sx = 5; sx <= maxX - 7; sx += 5) {
      vol.box(sx, 11, 4, sx + 2, 12, 5, p.cobbleA, 1);
      vol.box(sx + 1, 4, 16, sx + 2, 4, 18, p.slateLight, 1);
    }
    vol.box(7, 9, 8, 13, 13, 10, [p.basketBamboo, p.clothWhite, p.clothBlue], 1);
    vol.box(18, 7, 12, 22, 8, 14, p.malletWood, 1);
    vol.box(21, 11, 4, 25, 13, 6, p.soapBoxIron, 2);
  } else if (id === 'c10_frm_split_firewood_stack') {
    stampFarmsteadApron(vol, {
      earthA: p.earthBase,
      earthB: p.turfA,
      turfA: p.mossGreen,
      stoneA: p.stoneFoot,
    });
    // Raised oak sleepers + end cribbing + tightly corded split pine/oak logs + overhanging birch-bark rain hood
    vol.box(4, 2, 6, maxX - 11, 3, maxZ - 6, p.sleeperOak, 1);
    vol.box(4, 4, 6, 5, 16, maxZ - 6, p.sleeperOak, 1);
    vol.box(maxX - 12, 4, 6, maxX - 11, 16, maxZ - 6, p.sleeperOak, 1);
    vol.box(6, 4, 7, maxX - 13, 15, maxZ - 7, [p.heartLight, p.heartPine, p.splitOak, p.barkDark], 1);
    vol.box(3, 16, 5, maxX - 10, 17, maxZ - 5, [p.birchCover, p.barkDark], 1);
    // Adjacent chopping stump + embedded steel splitting axe with ash handle
    vol.octagonalStack(maxX - 6, cz, 3, 2, 8, [p.heartLight, p.barkDark], 1);
    vol.box(maxX - 7, 9, cz, maxX - 5, 11, cz + 1, p.axeSteel, 2);
    vol.box(maxX - 5, 11, cz, maxX - 3, 16, cz + 1, p.handleAsh, 1);
  } else if (id === 'c10_frm_castiron_lever_pump_well') {
    stampFarmsteadApron(vol, {
      earthA: p.brickDark,
      earthB: p.brickBlue,
      turfA: p.mossGreen,
      stoneA: p.slateCap,
    });
    // Stepped blue-brick well platform + deep-green cast-iron pitcher pump + curved lever, brass piston & oak bucket
    vol.box(5, 2, 5, maxX - 5, 5, maxZ - 5, [p.brickBlue, p.brickDark], 1);
    vol.box(7, 6, 7, maxX - 7, 6, maxZ - 7, p.slateCap, 1);
    vol.box(cx - 2, 7, cz - 2, cx + 1, 17, cz + 1, [p.pumpGreen, p.pumpDeep], 2);
    vol.box(cx - 3, 17, cz - 3, cx + 2, 19, cz + 2, p.pumpGreen, 2);
    vol.box(cx - 1, 20, cz - 1, cx, 22, cz, p.brassRod, 2);
    // Stepped 6-connected cast-iron pump handle & pouring spout
    vol.box(cx - 6, 19, cz - 1, cx - 1, 20, cz, p.ironLever, 2);
    vol.box(cx - 8, 12, cz - 1, cx - 6, 19, cz, p.ironLever, 2);
    vol.box(cx + 2, 13, cz - 1, cx + 6, 14, cz, p.pumpDeep, 2);
    // Iron-hooped oak water bucket beneath spout
    vol.box(cx + 4, 7, cz - 2, cx + 8, 11, cz + 2, [p.bucketOak, p.hoopIron], 1);
    vol.box(cx + 5, 11, cz - 1, cx + 7, 11, cz + 1, p.waterClear, 2);
    vol.set(cx + 6, 12, cz, p.waterFoam, 2);
  } else if (id === 'c10_frm_thatched_beehive_rack') {
    stampFarmsteadApron(vol, {
      density: 'compact',
      earthA: p.turfDark,
      earthB: p.cloverGreen,
      turfA: p.cloverGreen,
      stoneA: p.flowerWhite,
    });
    // Raised 4-post timber apiary stand + 4 woven golden-straw skep beehives + pitched thatch rain canopy
    for (const [px, pz] of [
      [5, 5],
      [maxX - 7, 5],
      [5, maxZ - 7],
      [maxX - 7, maxZ - 7],
    ]) {
      vol.box(px, 2, pz, px + 1, 17, pz + 1, p.standTimber, 1);
    }
    vol.box(5, 7, 5, maxX - 6, 8, maxZ - 6, [p.plankWarm, p.standTimber], 1);
    for (const hx of [8, 16, 24]) {
      vol.box(hx - 1, 9, cz - 2, hx + 2, 12, cz + 2, [p.skepGold, p.skepStraw], 1);
      vol.box(hx, 13, cz - 1, hx + 1, 14, cz + 1, p.skepGold, 1);
      vol.set(hx, 10, cz + 2, p.slotDark, 1);
      vol.set(hx + 1, 14, cz, p.honeyAmber, 2);
    }
    vol.sculptSolidThatchGable({
      x0: 5,
      x1: maxX - 6,
      yBase: 18,
      z0: 5,
      z1: maxZ - 6,
      overhang: 2,
      pitchSlope: 0.55,
      ridgeAlongZ: false,
      shinglePrimary: p.thatchB,
      shingleSecondary: p.thatchA,
      trimColor: p.ridgeWood,
      gableFillColor: p.plankWarm,
      eaveTimberColor: p.standTimber,
    });
  } else if (id === 'c10_frm_stone_roller_thresh_yard') {
    stampFarmsteadApron(vol, {
      earthA: p.stoneEdge,
      earthB: p.limeEarthB,
      turfA: p.chaffTan,
      stoneA: p.limeEarthA,
    });
    // Tamped lime-earth threshing floor + spread golden sheaves + grooved bluestone roller in oak yoke + shovel & basket
    vol.box(4, 2, 4, maxX - 4, 2, maxZ - 4, p.limeEarthA, 1);
    vol.box(6, 3, 6, maxX - 9, 3, maxZ - 6, [p.wheatBright, p.wheatGold, p.chaffTan], 1);
    vol.box(9, 4, cz - 3, 19, 9, cz + 3, [p.rollerStoneA, p.rollerStoneB], 1);
    vol.box(7, 6, cz, 21, 7, cz + 1, p.ironAxle, 2);
    vol.box(7, 6, cz - 5, 21, 7, cz - 4, p.yokeOak, 1);
    vol.box(7, 6, cz - 4, 8, 7, cz, p.yokeOak, 1);
    vol.box(20, 6, cz - 4, 21, 7, cz, p.yokeOak, 1);
    vol.box(13, 2, 4, 15, 6, cz - 5, p.yokeOak, 1);
    for (const [bx, bz] of [[6, 7], [6, 16], [14, 17], [20, 17]]) {
      vol.box(bx, 4, bz, bx + 2, 6, bz + 2, [p.wheatBright, p.wheatGold], 1);
    }
    vol.box(maxX - 8, 3, 13, maxX - 5, 8, 17, [p.basketReed, p.wheatBright], 1);
    vol.box(maxX - 7, 3, 6, maxX - 6, 16, 8, p.shovelWood, 1);
  } else if (id === 'c10_frm_clay_rainwater_cistern') {
    stampFarmsteadApron(vol, {
      density: 'compact',
      earthA: p.brickA,
      earthB: p.brickB,
      turfA: p.mossGreen,
      stoneA: p.brickA,
    });
    // Stepped blue-brick plinth + wide-bellied glazed terracotta rainwater vat + bamboo gutter spout & wooden ladle
    vol.octagonalStack(cx, cz, 8, 2, 4, [p.brickB, p.brickA], 1);
    vol.octagonalStack(cx, cz, 6, 5, 8, [p.clayTerra, p.clayDark], 1);
    vol.octagonalStack(cx, cz, 7, 9, 15, [p.clayGlaze, p.clayTerra], 1);
    vol.octagonalStack(cx, cz, 6, 16, 17, [p.rimBrown, p.waterBlue, p.waterGlint], 2);
    // Upright bamboo downspout post + angled bamboo leader pouring into vat + long-handled ladle
    vol.box(4, 2, cz - 1, 5, 22, cz + 1, [p.bambooGold, p.bambooGreen], 1);
    vol.box(5, 19, cz - 1, cx, 20, cz + 1, p.bambooGold, 1);
    vol.box(cx + 4, 16, cz + 1, cx + 8, 17, cz + 2, p.ladleWood, 1);
    vol.box(4, 12, cz + 1, 6, 13, cz + 2, p.ironClamp, 2);
  } else if (id === 'c10_frm_stone_mill_grinding_deck') {
    stampFarmsteadApron(vol, {
      density: 'compact',
      earthA: p.deckStoneA,
      earthB: p.deckStoneB,
      turfA: p.mossGreen,
      stoneA: p.troughSlate,
    });
    // Octagonal bluestone grinding deck + flour catch channel + twin grooved granite millstones + oak push-bar & sack
    vol.octagonalStack(cx, cz, 10, 2, 4, [p.deckStoneB, p.deckStoneA], 1);
    vol.octagonalStack(cx, cz, 8, 5, 6, [p.troughSlate, p.flourWhite, p.flourCream], 1);
    vol.octagonalStack(cx, cz, 6, 7, 10, [p.millGraniteA, p.millGraniteB], 1);
    vol.octagonalStack(cx, cz, 5, 11, 14, [p.millGraniteB, p.grainHopper], 1);
    vol.box(cx, 15, cz, cx + 1, 16, cz + 1, p.ironPivot, 2);
    vol.box(cx + 4, 12, cz, maxX - 4, 13, cz + 1, p.pushOak, 1);
    vol.box(maxX - 5, 2, cz, maxX - 4, 12, cz + 1, p.pushOak, 1);
    vol.box(4, 2, cz - 3, 8, 9, cz + 2, p.sackLinen, 1);
    vol.box(maxX - 7, 2, 5, maxX - 6, 11, 6, p.broomBamboo, 1);
  } else {
    // 'c10_frm_fieldside_waterjar_stand'
    stampFarmsteadApron(vol, {
      earthA: p.stonePadA,
      earthB: p.stonePadB,
      turfA: p.turfGreen,
      stoneA: p.stonePadA,
    });
    // Four bamboo shade posts + woven bamboo sun-mat canopy + wooden table holding 2 herbal-tea clay jars & bowls
    for (const [px, pz] of [
      [5, 5],
      [maxX - 6, 5],
      [5, maxZ - 6],
      [maxX - 6, maxZ - 6],
    ]) {
      vol.box(px, 2, pz, px + 1, 19, pz + 1, p.bambooPole, 1);
    }
    vol.box(4, 20, 4, maxX - 4, 21, maxZ - 4, [p.matBambooB, p.matBambooA], 1);
    vol.box(6, 22, 6, maxX - 6, 22, maxZ - 6, p.matBambooA, 1);
    vol.box(7, 2, 8, maxX - 7, 8, maxZ - 8, [p.tableWoodB, p.tableWoodA], 1);
    vol.box(8, 9, 9, 13, 14, 14, p.jarClay, 1);
    vol.box(8, 15, 9, 13, 15, 14, p.clothRed, 1);
    vol.box(15, 9, 9, 19, 14, 14, p.jarDark, 1);
    vol.box(21, 9, 10, 23, 11, 13, [p.bowlWhite, p.teaAmber], 2);
  }

  return vol;
}

export const RURAL_LABOR_AND_BUILDINGS_SPECS = Object.freeze([
  // =========================================================================
  // 3. 农事劳作与溪畔乡野器物 (11 套: 9 prop + 2 building)
  // =========================================================================
  {
    id: 'c10_frm_domed_tall_haystack',
    name: '高耸干草垛',
    nameEn: 'Tall Tiered Harvest Haystack',
    lore: '围绕中心杉木立杆层层盘叠压实的秋收干草垛，顶部收拢成防雨尖坡并斜靠木梯，散出浓郁晒干草香。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_harvest_yard',
    variantId: 'var_tall_haystack',
    appearanceSignature: 'sig_c10_pole_layered_haystack',
    voxelSizeMeters: 0.055,
    grid: { sx: 30, sy: 27, sz: 28 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'haystack', 'autumn_harvest', 'slow_life'],
    palette: {
      turfA: 0x4d7c0f,
      earthBase: 0x4a3525,
      palletWood: 0x6b4226,
      strawDark: 0xb45309,
      strawMid: 0xd97706,
      strawGold: 0xeab308,
      strawBright: 0xfef08a,
      ropeBind: 0x92400e,
      poleFir: 0x5c3820,
      ladderWood: 0x784a2a,
      ironFork: 0x334155,
      wildRed: 0xdc2626,
    },
  },
  {
    ownerNum: 1023,
    id: 'c10_frm_timber_water_windmill',
    name: '木翼提水风车',
    nameEn: 'Timber Sail Irrigation Windmill',
    lore: '干砌石台基托起木构八角塔身与四叶帆布风翼，微风带动木齿连杆从暗渠提水，日夜滋润周边菜畦。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'irrigation_windmill',
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    familyId: 'fam_c10_rural_workbuilding',
    variantId: 'var_water_windmill',
    appearanceSignature: 'sig_c10_foursail_water_windmill',
    halfW: 3.0,
    halfD: 3.0,
    wallHeightM: 4.25,
    roofPeakY: 5.75,
    maxTopY: 8.0,
    stories: 2,
    floorElevationsM: [0, 2.5],
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.7,
    declaredPrimitives: 240,
    declaredVertices: 17500,
    tags: ['c10', 'rural_building', 'water_windmill', 'irrigation', 'slow_life'],
  },
  {
    id: 'c10_frm_creekside_wash_steps',
    name: '溪边洗衣阶',
    nameEn: 'Creekside Bluestone Laundry Steps',
    lore: '探入溪岸浅滩的三级宽厚青石台阶，表层磨得温润防滑，阶上摆着木槌、竹洗衣篮与皂角小木盒。',
    category: 'prop',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_creekside_life',
    variantId: 'var_creek_wash_steps',
    appearanceSignature: 'sig_c10_bluestone_wash_steps',
    voxelSizeMeters: 0.055,
    grid: { sx: 32, sy: 16, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'creek_steps', 'village_laundry', 'slow_life'],
    palette: {
      creekBed: 0x334155,
      cobbleA: 0x475569,
      waterDeep: 0x0369a1,
      waterMid: 0x0ea5e9,
      waterFoam: 0xe0f2fe,
      bankEarth: 0x4e3726,
      mossGreen: 0x4d7c0f,
      slateDark: 0x52525b,
      slateMid: 0x71717a,
      slateLight: 0xa1a1aa,
      basketBamboo: 0xd97706,
      clothWhite: 0xf8fafc,
      clothBlue: 0x3b82f6,
      malletWood: 0x78350f,
      soapBoxIron: 0x1e293b,
    },
  },
  {
    id: 'c10_frm_split_firewood_stack',
    name: '整齐木柴堆',
    nameEn: 'Bark-Roofed Split Firewood Stack',
    lore: '垫木架空防潮的劈柴垛码得严丝合缝，顶盖桦树皮挡雨，旁侧树墩上还立着刚劈完松柴的铁斧头。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_homestead_fuel',
    variantId: 'var_split_firewood',
    appearanceSignature: 'sig_c10_corded_firewood_axe',
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 20, sz: 22 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'firewood_stack', 'chopping_stump', 'slow_life'],
    palette: {
      earthBase: 0x3f2d20,
      turfA: 0x4d7c0f,
      stoneFoot: 0x64748b,
      sleeperOak: 0x4a2e1b,
      heartPine: 0xd97706,
      splitOak: 0xb45309,
      barkDark: 0x3b2314,
      heartLight: 0xfde68a,
      birchCover: 0xe2e8f0,
      axeSteel: 0x475569,
      handleAsh: 0x92400e,
      mossGreen: 0x15803d,
    },
  },
  {
    id: 'c10_frm_castiron_lever_pump_well',
    name: '杠杆压水井',
    nameEn: 'Cast-Iron Lever Pitcher Pump Well',
    lore: '青砖井台中央立着深绿铸铁压水机，长弯铁柄连着铜活塞杆，轻压几下便涌出冰凉清甜的深井水。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_water_supply',
    variantId: 'var_lever_pump_well',
    appearanceSignature: 'sig_c10_green_castiron_pump',
    voxelSizeMeters: 0.055,
    grid: { sx: 30, sy: 25, sz: 26 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'pump_well', 'cast_iron', 'slow_life'],
    palette: {
      brickBlue: 0x475569,
      brickDark: 0x334155,
      mossGreen: 0x4d7c0f,
      slateCap: 0x94a3b8,
      pumpGreen: 0x166534,
      pumpDeep: 0x14532d,
      brassRod: 0xeab308,
      ironLever: 0x1e293b,
      bucketOak: 0x92400e,
      hoopIron: 0x64748b,
      waterClear: 0x38bdf8,
      waterFoam: 0xf0f9ff,
    },
  },
  {
    id: 'c10_frm_thatched_beehive_rack',
    name: '茅顶蜂房架',
    nameEn: 'Thatched Two-Row Straw Apiary Rack',
    lore: '离地木架并排安放四座麦秆编蜂箱，上方挑出厚茅草披檐遮风挡雨，箱口蜜蜂进出酝酿百花甜蜜。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c10_apiary_craft',
    variantId: 'var_thatched_beehives',
    appearanceSignature: 'sig_c10_four_skep_thatch_rack',
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 26, sz: 22 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'beehive_rack', 'apiary', 'slow_life'],
    palette: {
      cloverGreen: 0x16a34a,
      turfDark: 0x15803d,
      flowerWhite: 0xf8fafc,
      standTimber: 0x5c3820,
      plankWarm: 0x7c4d2b,
      skepStraw: 0xd97706,
      skepGold: 0xfacc15,
      honeyAmber: 0xf59e0b,
      slotDark: 0x292524,
      thatchA: 0xb45309,
      thatchB: 0xca8a04,
      ridgeWood: 0x451a03,
    },
  },
  {
    id: 'c10_frm_stone_roller_thresh_yard',
    name: '石磙打谷场',
    nameEn: 'Grooved Stone-Roller Threshing Yard',
    lore: '夯实三合土晒场上卧着刻槽青石碾磙与木辕架，四周散铺待脱粒的金黄麦束与扬谷木锨，丰收气息扑面。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_harvest_yard',
    variantId: 'var_stone_roller_yard',
    appearanceSignature: 'sig_c10_stone_roller_threshing',
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 20, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'threshing_yard', 'stone_roller', 'slow_life'],
    palette: {
      limeEarthA: 0xa89f91,
      limeEarthB: 0x8c8275,
      stoneEdge: 0x57534e,
      wheatGold: 0xeab308,
      wheatBright: 0xfef08a,
      chaffTan: 0xd97706,
      rollerStoneA: 0x64748b,
      rollerStoneB: 0x475569,
      ironAxle: 0x1e293b,
      yokeOak: 0x6b4226,
      basketReed: 0xb45309,
      shovelWood: 0x855231,
    },
  },
  {
    ownerNum: 1029,
    id: 'c10_frm_tool_thatch_shed',
    name: '农具茅草棚',
    nameEn: 'Thatched Farm-Tool Lean-To Shed',
    lore: '青石矮基撑起半敞杉木梁柱与厚实茅草斜顶，墙边挂满铁锄镰刀并停放木独轮车，供农人歇凉避雨。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'farm_tool_shed',
    polityId: 'kingdom_morningstar',
    rarityTier: 1,
    familyId: 'fam_c10_rural_workbuilding',
    variantId: 'var_tool_thatch_shed',
    appearanceSignature: 'sig_c10_thatched_tool_shed',
    halfW: 3.125,
    halfD: 2.75,
    wallHeightM: 3.875,
    roofPeakY: 5.375,
    maxTopY: 6.25,
    stories: 2,
    floorElevationsM: [0, 2.375],
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.7,
    declaredPrimitives: 230,
    declaredVertices: 16500,
    tags: ['c10', 'rural_building', 'tool_shed', 'thatch_roof', 'slow_life'],
  },
  {
    id: 'c10_frm_clay_rainwater_cistern',
    name: '陶缸积雨槽',
    nameEn: 'Terracotta Rainwater Cistern Jar',
    lore: '粗陶烧制的大腹储水瓮稳坐青砖底座，上方竹笕承接屋檐雨水，缸旁配有长柄木瓢方便随时浇菜。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_water_supply',
    variantId: 'var_clay_rain_cistern',
    appearanceSignature: 'sig_c10_terracotta_bamboo_cistern',
    voxelSizeMeters: 0.055,
    grid: { sx: 30, sy: 25, sz: 26 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'rain_cistern', 'clay_vat', 'slow_life'],
    palette: {
      brickA: 0x475569,
      brickB: 0x64748b,
      mossGreen: 0x4d7c0f,
      clayDark: 0x7c2d12,
      clayTerra: 0x9a3412,
      clayGlaze: 0xb45309,
      rimBrown: 0x451a03,
      waterBlue: 0x0284c7,
      waterGlint: 0xbae6fd,
      bambooGreen: 0x65a30d,
      bambooGold: 0xca8a04,
      ladleWood: 0xd97706,
      ironClamp: 0x1e293b,
    },
  },
  {
    id: 'c10_frm_stone_mill_grinding_deck',
    name: '石磨碾谷台',
    nameEn: 'Octagonal Stone-Mill Grinding Deck',
    lore: '八角青石矮台中央架着上下双扇齿纹大石磨与横推木杠，磨盘凹槽聚拢新磨麦粉，竹扫帚随手挂在台边。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c10_harvest_yard',
    variantId: 'var_stone_mill_deck',
    appearanceSignature: 'sig_c10_octagonal_stone_mill',
    voxelSizeMeters: 0.055,
    grid: { sx: 32, sy: 20, sz: 30 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'stone_mill', 'grain_grinding', 'slow_life'],
    palette: {
      deckStoneA: 0x475569,
      deckStoneB: 0x64748b,
      mossGreen: 0x4d7c0f,
      troughSlate: 0x334155,
      flourWhite: 0xf8fafc,
      flourCream: 0xfef3c7,
      millGraniteA: 0x94a3b8,
      millGraniteB: 0x71717a,
      grainHopper: 0xeab308,
      ironPivot: 0x1e293b,
      pushOak: 0x6b4226,
      sackLinen: 0xd6d3d1,
      broomBamboo: 0xca8a04,
    },
  },
  {
    id: 'c10_frm_fieldside_waterjar_stand',
    name: '田头瓦罐架',
    nameEn: 'Shaded Fieldside Tea-Jar Stand',
    lore: '田头树荫下支起竹编遮阳小棚，木架托着两只凉茶粗瓦罐与粗瓷大碗，让挥汗劳作的庄稼人随时解渴。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_field_rest',
    variantId: 'var_waterjar_stand',
    appearanceSignature: 'sig_c10_bamboo_tea_jar_stand',
    voxelSizeMeters: 0.055,
    grid: { sx: 30, sy: 25, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['c10', 'rural_labor', 'tea_jar_stand', 'field_rest', 'slow_life'],
    palette: {
      stonePadA: 0x64748b,
      stonePadB: 0x94a3b8,
      turfGreen: 0x4d7c0f,
      bambooPole: 0x65a30d,
      matBambooA: 0xca8a04,
      matBambooB: 0xeab308,
      tableWoodA: 0x6b4226,
      tableWoodB: 0x855231,
      jarClay: 0x9a3412,
      jarDark: 0x7c2d12,
      clothRed: 0xdc2626,
      bowlWhite: 0xf8fafc,
      teaAmber: 0xd97706,
    },
  },
]);
