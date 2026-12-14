/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/ruralLaborAndBuildingsSculptors.js
 * Group 3 (11 rural farmstead labor & creekside assets) for Round C10 `pack_c10_farmlands_pastures_and_fences`:
 *   - 9 grounded farmstead labor/creekside props (`category: 'prop'`, `bounds.min.y === 0`, `>= 12` colors)
 *   - 2 full rural structures (`category: 'building'`, `ArchitecturalBuildingBase`, `-2.25m` foundation skirt,
 *     `doorClearWidthM >= 1.6`, 10-layer 4-facade relief, `>= 24` exposed colors)
 */

import { RuralFarmlandVoxelVolume } from './farmlandVoxelEngine.js';

export const RURAL_BUILDING_FOUNDATION_MIN_Y = -2.25;
export const RURAL_BUILDING_VOXEL_SIZE = 0.25;

const RURAL_BUILDING_PALETTE = Object.freeze({
  foundation: [0x4b5563, 0x57534e, 0x64748b, 0x3f3f46],
  plinthTrim: 0x78716c,
  wallStone: [0x8a8175, 0x9c9284, 0x756d63, 0xa89f91],
  plasterInfill: [0xe5d9c3, 0xd6c7ad, 0xf0e6d2],
  quoinStone: 0x52525b,
  timberDark: 0x3f2718,
  timberWarm: [0x6e472b, 0x825534, 0x593820],
  thatchRoof: [0xb4823c, 0xc89648, 0x9a6b2d, 0xd9a856],
  roofRidge: 0x4a321f,
  sailCanvas: [0xf5efe2, 0xe2d6bf],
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

/**
 * Sculpts the 2 ten-layer 4-facade relief rural buildings (`木翼提水风车` & `农具茅草棚`)
 * with -2.25m submerged stone foundation skirts, >= 24 exposed colors, and unobstructed >= 1.75m doorways.
 */
export function sculptRuralLaborBuilding(spec) {
  const halfW = spec.halfW;
  const halfD = spec.halfD;
  const wallH = spec.wallHeightM;
  const maxTopY = spec.maxTopY;
  const vs = RURAL_BUILDING_VOXEL_SIZE;
  const sx = Math.round((halfW * 2) / vs);
  const sy = Math.round((maxTopY - RURAL_BUILDING_FOUNDATION_MIN_Y) / vs);
  const sz = Math.round((halfD * 2) / vs);

  const vol = new RuralFarmlandVoxelVolume(sx, sy, sz, vs, 3, RURAL_BUILDING_FOUNDATION_MIN_Y);
  const pal = RURAL_BUILDING_PALETTE;

  // 1. Submerged -2.25m dry-stone foundation skirt (-2.25m .. 0.00m)
  vol.worldBox(-halfW, RURAL_BUILDING_FOUNDATION_MIN_Y, -halfD, halfW, -1.0, halfD, pal.foundation, 1, 1);
  vol.worldBox(-halfW + 0.25, -1.0, -halfD + 0.25, halfW - 0.25, 0.0, halfD - 0.25, pal.foundation, 1, 2);
  vol.worldBox(-halfW, -0.25, -halfD, halfW, 0.0, halfD, pal.plinthTrim, 1, 3);

  // 2. Corner buttresses + moss pads + ashlar quoins (Layers 1, 2, 3)
  for (const sxSign of [-1, 1]) {
    for (const szSign of [-1, 1]) {
      const bx0 = sxSign < 0 ? -halfW : halfW - 0.75;
      const bx1 = sxSign < 0 ? -halfW + 0.75 : halfW;
      const bz0 = szSign < 0 ? -halfD : halfD - 0.75;
      const bz1 = szSign < 0 ? -halfD + 0.75 : halfD;
      vol.worldBox(bx0, 0.0, bz0, bx1, 1.75, bz1, pal.foundation, 1, 4);
      vol.worldBox(
        sxSign < 0 ? -halfW + 0.25 : halfW - 0.75,
        1.75,
        szSign < 0 ? -halfD + 0.25 : halfD - 0.75,
        sxSign < 0 ? -halfW + 0.75 : halfW - 0.25,
        wallH,
        szSign < 0 ? -halfD + 0.75 : halfD - 0.25,
        pal.quoinStone,
        1,
        5
      );
    }
  }
  vol.worldBox(-halfW, 0.0, halfD - 0.5, -halfW + 1.0, 0.5, halfD, pal.mossGreen, 1, 6);
  vol.worldBox(halfW - 1.0, 0.0, -halfD, halfW, 0.5, -halfD + 0.5, pal.vineGreen, 1, 7);

  // 3. Stepped stone dado + coursed half-timber/stone exterior walls (Layers 3, 4, 5)
  vol.worldBox(-halfW + 0.25, 0.0, -halfD + 0.25, halfW - 0.25, 0.5, halfD - 0.25, pal.foundation, 1, 8);
  vol.worldBox(-halfW + 0.5, 0.5, -halfD + 0.5, halfW - 0.5, 1.0, halfD - 0.5, pal.wallStone, 1, 9);
  vol.worldBox(-halfW + 0.75, 1.0, -halfD + 0.75, halfW - 0.75, wallH, halfD - 0.75, pal.wallStone, 1, 10);

  // Hollow walkable interior + plank ground floor + second story loft floor + timber stairs
  const inW = halfW - 1.5;
  const inD = halfD - 1.5;
  vol.clearWorldBox(-inW, 0.25, -inD, inW, wallH - 0.25, inD);
  vol.worldBox(-inW, 0.0, -inD, inW, 0.25, inD, pal.timberWarm, 1, 11);

  const loftY = spec.floorElevationsM[1];
  vol.worldBox(-inW, loftY - 0.25, -inD, inW, loftY, inD, pal.timberWarm, 1, 12);
  vol.clearWorldBox(-inW + 0.25, loftY - 0.25, -inD + 0.25, -inW + 1.25, loftY + 0.25, -inD + 2.25);
  for (let s = 0; s < 11; s += 1) {
    const sy0 = s * 0.25;
    const sz0 = -inD + 0.25 + Math.min(2.0, s * 0.2);
    vol.worldBox(-inW + 0.25, 0.25, sz0, -inW + 1.25, sy0 + 0.25, sz0 + 0.25, pal.timberDark, 1, 13);
  }

  // 4. Timber belt courses, facade pilasters, iron tie-anchors & flower/tool ledges on all 4 sides (Layers 2..6)
  vol.worldBox(-halfW + 0.5, 2.75, -halfD + 0.5, halfW - 0.5, 3.0, halfD - 0.5, pal.timberDark, 1, 14);
  for (const off of [-1.5, 1.5]) {
    vol.worldBox(off - 0.25, 0.5, -halfD + 0.5, off + 0.25, wallH, -halfD + 0.75, pal.timberDark, 1, 15);
    vol.worldBox(off - 0.25, 0.5, halfD - 0.75, off + 0.25, wallH, halfD - 0.5, pal.timberDark, 1, 16);
    vol.worldBox(-halfW + 0.5, 0.5, off - 0.25, -halfW + 0.75, wallH, off + 0.25, pal.timberDark, 1, 17);
    vol.worldBox(halfW - 0.75, 0.5, off - 0.25, halfW - 0.5, wallH, off + 0.25, pal.timberDark, 1, 18);

    vol.worldBox(off - 0.25, 2.25, halfD - 0.5, off, 2.5, halfD - 0.25, pal.ironDark, 2, 19);
    vol.worldBox(off - 0.25, 2.25, -halfD + 0.25, off, 2.5, -halfD + 0.5, pal.ironDark, 2, 20);
  }

  // 5. Recessed plaster infill panels & mullioned glowing windows + sills on all 4 facades (Layers 6, 7, 8)
  for (const wc of [-2.0, 2.0]) {
    // +Z & -Z windows
    vol.clearWorldBox(wc - 0.5, 1.5, halfD - 1.25, wc + 0.5, 2.5, halfD - 0.75);
    vol.worldBox(wc - 0.5, 1.5, halfD - 1.5, wc + 0.5, 2.5, halfD - 1.25, pal.lanternGlow, 3, 21);
    vol.worldBox(wc - 0.75, 1.25, halfD - 0.75, wc + 0.75, 1.5, halfD - 0.25, pal.plasterInfill, 1, 22);
    vol.worldBox(wc - 0.5, 1.5, halfD - 0.5, wc - 0.25, 1.75, halfD - 0.25, pal.flowerRed, 1, 23);

    vol.clearWorldBox(wc - 0.5, 1.5, -halfD + 0.75, wc + 0.5, 2.5, -halfD + 1.25);
    vol.worldBox(wc - 0.5, 1.5, -halfD + 1.25, wc + 0.5, 2.5, -halfD + 1.5, pal.lanternGlow, 3, 24);
    vol.worldBox(wc - 0.75, 1.25, -halfD + 0.25, wc + 0.75, 1.5, -halfD + 0.75, pal.plasterInfill, 1, 25);

    // -X & +X windows
    vol.clearWorldBox(-halfW + 0.75, 1.5, wc - 0.5, -halfW + 1.25, 2.5, wc + 0.5);
    vol.worldBox(-halfW + 1.25, 1.5, wc - 0.5, -halfW + 1.5, 2.5, wc + 0.5, pal.lanternGlow, 3, 26);
    vol.worldBox(-halfW + 0.25, 1.25, wc - 0.75, -halfW + 0.75, 1.5, wc + 0.75, pal.plasterInfill, 1, 27);

    vol.clearWorldBox(halfW - 1.25, 1.5, wc - 0.5, halfW - 0.75, 2.5, wc + 0.5);
    vol.worldBox(halfW - 1.5, 1.5, wc - 0.5, halfW - 1.25, 2.5, wc + 0.5, pal.lanternGlow, 3, 28);
    vol.worldBox(halfW - 0.75, 1.25, wc - 0.75, halfW - 0.25, 1.5, wc + 0.75, pal.plasterInfill, 1, 29);
  }

  // 6. Overhanging rafter tails + stepped golden-brown thatched roof + 4-way dormers (Layers 9 & 10)
  for (let gx = -halfW + 0.5; gx <= halfW - 0.75; gx += 1.0) {
    vol.worldBox(gx, wallH - 0.5, -halfD, gx + 0.25, wallH, -halfD + 0.75, pal.timberDark, 1, 30);
    vol.worldBox(gx, wallH - 0.5, halfD - 0.75, gx + 0.25, wallH, halfD, pal.timberDark, 1, 31);
  }
  for (let gz = -halfD + 0.5; gz <= halfD - 0.75; gz += 1.0) {
    vol.worldBox(-halfW, wallH - 0.5, gz, -halfW + 0.75, wallH, gz + 0.25, pal.timberDark, 1, 32);
    vol.worldBox(halfW - 0.75, wallH - 0.5, gz, halfW, wallH, gz + 0.25, pal.timberDark, 1, 33);
  }

  const roofTiers = Math.max(4, Math.round((spec.roofPeakY - wallH) / 0.25));
  for (let t = 0; t < roofTiers; t += 1) {
    const ry0 = wallH + t * 0.25;
    const inset = Math.min(halfW - 0.75, Math.min(halfD - 0.75, t * 0.25));
    vol.worldBox(
      -halfW + inset,
      ry0,
      -halfD + inset,
      halfW - inset,
      ry0 + 0.25,
      halfD - inset,
      t === roofTiers - 1 ? pal.roofRidge : pal.thatchRoof,
      1,
      40 + t
    );
  }

  // Cardinal dormers
  const dy = wallH + 0.25;
  vol.worldBox(-0.75, dy, halfD - 1.0, 0.75, dy + 0.75, halfD - 0.25, pal.timberDark, 1, 50);
  vol.worldBox(-0.25, dy + 0.25, halfD - 0.5, 0.25, dy + 0.5, halfD - 0.25, pal.lanternCore, 3, 51);
  vol.worldBox(-0.75, dy, -halfD + 0.25, 0.75, dy + 0.75, -halfD + 1.0, pal.timberDark, 1, 52);
  vol.worldBox(-halfW + 0.25, dy, -0.75, -halfW + 1.0, dy + 0.75, 0.75, pal.timberDark, 1, 53);
  vol.worldBox(halfW - 1.0, dy, -0.75, halfW - 0.25, dy + 0.75, 0.75, pal.timberDark, 1, 54);

  // Bespoke rural identity
  if (spec.id === 'c10_frm_timber_water_windmill') {
    // Upper wooden turret cap + horizontal wind-shaft + 4 canvas-sailed timber windmill blades + water flume trough
    vol.worldBox(-1.25, spec.roofPeakY - 0.5, -1.25, 1.25, spec.roofPeakY + 0.75, 1.25, pal.timberWarm, 1, 60);
    vol.worldBox(-0.25, spec.roofPeakY, 0.5, 0.25, spec.roofPeakY + 0.5, halfD - 0.5, pal.ironDark, 2, 61);
    // 4 stepped orthogonal canvas-and-timber wind sails within bounds
    const hubZ = halfD - 0.75;
    const hubY = spec.roofPeakY + 0.25;
    vol.worldBox(-0.25, hubY - 2.25, hubZ, 0.25, maxTopY, hubZ + 0.25, pal.timberDark, 1, 62);
    vol.worldBox(-2.75, hubY - 0.25, hubZ, 2.75, hubY + 0.25, hubZ + 0.25, pal.timberDark, 1, 63);
    vol.worldBox(0.25, hubY + 0.5, hubZ, 1.0, maxTopY - 0.25, hubZ + 0.25, pal.sailCanvas, 1, 64);
    vol.worldBox(-1.0, hubY - 2.0, hubZ, -0.25, hubY - 0.5, hubZ + 0.25, pal.sailCanvas, 1, 65);
    vol.worldBox(0.5, hubY - 1.0, hubZ, 2.5, hubY - 0.25, hubZ + 0.25, pal.sailCanvas, 1, 66);
    vol.worldBox(-2.5, hubY + 0.25, hubZ, -0.5, hubY + 1.0, hubZ + 0.25, pal.sailCanvas, 1, 67);
    // Side irrigation flume trough with flowing blue water
    vol.worldBox(-halfW, 0.0, -1.5, -halfW + 0.75, 0.75, 1.5, pal.timberDark, 1, 68);
    vol.worldBox(-halfW + 0.25, 0.5, -1.25, -halfW + 0.5, 0.75, 1.25, [pal.waterBlue, pal.waterFoam], 2, 69);
  } else {
    // 'c10_frm_tool_thatch_shed': hanging iron hoes/sickles, wooden wheelbarrow, seed sacks & brass lantern
    vol.worldBox(-2.0, 0.25, -1.25, -0.5, 1.0, -0.25, pal.sailCanvas, 1, 70);
    vol.worldBox(0.75, 0.25, -1.25, 2.25, 0.75, 0.0, pal.timberWarm, 1, 71);
    vol.worldBox(1.25, 0.25, 0.0, 1.75, 0.75, 0.5, pal.ironDark, 2, 72);
    vol.worldBox(-halfW + 0.25, 1.0, 1.25, -halfW + 0.5, 2.25, 1.5, pal.brassAccent, 2, 73);
    vol.worldBox(-0.5, spec.roofPeakY - 0.25, -0.5, 0.5, maxTopY, 0.5, pal.roofRidge, 1, 74);
    vol.worldBox(-halfW, 0.0, -1.0, -halfW + 0.5, 0.5, 0.0, [pal.waterBlue, pal.waterFoam], 2, 75);
  }

  // Entrance porch posts, brass lintel bracket, doorway lanterns, and unobstructed portal carve
  const halfDoor = spec.doorClearWidthM * 0.5;
  vol.worldBox(-halfDoor - 0.5, 0.0, halfD - 0.5, -halfDoor, spec.doorClearHeightM + 0.25, halfD, pal.timberDark, 1, 80);
  vol.worldBox(halfDoor, 0.0, halfD - 0.5, halfDoor + 0.5, spec.doorClearHeightM + 0.25, halfD, pal.timberDark, 1, 81);
  vol.worldBox(-halfDoor - 0.5, spec.doorClearHeightM, halfD - 0.5, halfDoor + 0.5, spec.doorClearHeightM + 0.25, halfD, pal.brassAccent, 2, 82);
  vol.worldBox(-halfDoor - 0.5, 2.0, halfD - 0.25, -halfDoor - 0.25, 2.25, halfD, pal.lanternCore, 3, 83);

  vol.clearWorldBox(-halfDoor, 0.25, halfD - 1.75, halfDoor, spec.doorClearHeightM, halfD + 0.25);
  vol.clearWorldBox(halfW - 1.75, 0.25, -0.875, halfW + 0.25, 2.75, 0.875);

  return vol;
}

/**
 * Sculpts the 9 grounded rural labor & creekside micro-scenes (`category: 'prop'`).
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
    // Timber pallet & turf base + central fir pole + 4 layered golden straw tiers + leaning wooden ladder & iron pitchfork
    vol.box(1, 0, 1, maxX - 1, 1, maxZ - 1, [p.turfA, p.earthBase, p.palletWood], 1, 1);
    vol.octagonalStack(cx, cz, 6, 2, 6, [p.strawDark, p.strawMid, p.strawGold], 1, 2);
    vol.octagonalStack(cx, cz, 5, 7, 11, [p.strawMid, p.strawGold, p.strawBright], 1, 3);
    vol.octagonalStack(cx, cz, 4, 12, 14, [p.strawGold, p.strawBright], 1, 4);
    vol.octagonalStack(cx, cz, 2, 15, 16, [p.strawBright, p.ropeBind], 1, 5);
    vol.box(cx, 2, cz, cx, 18, cz, p.poleFir, 1, 6);
    // Leaning wooden ladder + iron pitchfork resting against haystack
    vol.box(cx + 4, 1, cz - 2, cx + 5, 12, cz + 2, p.ladderWood, 1, 7);
    vol.box(cx - 5, 1, cz + 3, cx - 5, 9, cz + 3, p.poleFir, 1, 8);
    vol.box(cx - 6, 9, cz + 3, cx - 4, 11, cz + 3, p.ironFork, 2, 9);
    vol.set(2, 2, 2, p.wildRed, 1);
  } else if (id === 'c10_frm_creekside_wash_steps') {
    // Grassy creek bank + 3 wide bluestone steps descending into clear shallow water + mallet, basket & soapbox
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.creekBed, p.cobbleA], 1, 1);
    vol.box(0, 1, 8, maxX, 2, maxZ, [p.waterDeep, p.waterMid, p.waterFoam], 2, 2);
    vol.box(1, 2, 0, maxX - 1, 6, 3, [p.bankEarth, p.mossGreen, p.slateDark], 1, 3);
    vol.box(1, 2, 3, maxX - 1, 4, 6, [p.slateMid, p.slateLight], 1, 4);
    vol.box(1, 2, 6, maxX - 1, 3, 9, [p.slateLight, p.slateMid], 1, 5);
    // Bamboo laundry basket with linen + wooden laundry mallet + soapberry box
    vol.box(3, 5, 4, 6, 7, 5, [p.basketBamboo, p.clothWhite, p.clothBlue], 1, 6);
    vol.box(11, 4, 7, 13, 5, 8, p.malletWood, 1, 7);
    vol.box(13, 7, 1, 15, 8, 2, p.soapBoxIron, 2, 8);
  } else if (id === 'c10_frm_split_firewood_stack') {
    // Raised timber sleepers + tightly corded split logs + birch-bark roof + chopping stump & iron axe
    vol.box(0, 0, 1, maxX, 1, maxZ - 1, [p.earthBase, p.turfA, p.stoneFoot], 1, 1);
    vol.box(1, 1, 3, maxX - 6, 2, maxZ - 3, p.sleeperOak, 1, 2);
    vol.box(2, 3, 3, maxX - 7, 9, maxZ - 3, [p.heartPine, p.splitOak, p.barkDark, p.heartLight], 1, 3);
    vol.box(1, 2, 3, 1, 10, maxZ - 3, p.sleeperOak, 1, 4);
    vol.box(maxX - 6, 2, 3, maxX - 6, 10, maxZ - 3, p.sleeperOak, 1, 5);
    vol.box(1, 10, 2, maxX - 6, 11, maxZ - 2, [p.birchCover, p.barkDark], 1, 6);
    // Adjacent chopping stump + embedded forged iron axe with ash handle
    vol.octagonalStack(maxX - 3, cz, 2, 1, 5, [p.barkDark, p.heartLight], 1, 7);
    vol.box(maxX - 3, 6, cz, maxX - 2, 7, cz, p.axeSteel, 2, 8);
    vol.box(maxX - 2, 7, cz, maxX - 1, 10, cz, p.handleAsh, 1, 9);
    vol.set(3, 1, 2, p.mossGreen, 1);
  } else if (id === 'c10_frm_castiron_lever_pump_well') {
    // Coursed blue-brick well curb + deep-green cast-iron pump column + long lever, brass rod, spout & wooden bucket
    vol.box(1, 0, 1, maxX - 1, 2, maxZ - 1, [p.brickBlue, p.brickDark, p.mossGreen], 1, 1);
    vol.box(3, 3, 3, maxX - 3, 3, maxZ - 3, [p.slateCap, p.brickBlue], 1, 2);
    // Green cast-iron pump column + spout + curved iron lever handle + brass piston
    vol.box(cx - 1, 4, cz - 1, cx + 1, 11, cz + 1, [p.pumpGreen, p.pumpDeep], 2, 3);
    vol.box(cx - 2, 11, cz - 2, cx + 2, 12, cz + 2, p.pumpGreen, 2, 4);
    vol.box(cx, 12, cz, cx, 14, cz, p.brassRod, 2, 5);
    vol.box(cx - 5, 8, cz, cx, 13, cz, p.ironLever, 2, 6);
    vol.clearBox(cx - 4, 8, cz, cx - 1, 11, cz);
    vol.box(cx - 5, 7, cz, cx - 4, 12, cz, p.ironLever, 2, 7);
    vol.box(cx + 1, 8, cz, cx + 4, 9, cz, p.pumpDeep, 2, 8);
    // Wooden catch bucket filled with clear cold well water
    vol.box(cx + 2, 4, cz - 1, cx + 5, 7, cz + 1, [p.bucketOak, p.hoopIron], 1, 9);
    vol.set(cx + 3, 7, cz, p.waterClear, 2);
    vol.set(cx + 3, 8, cz, p.waterFoam, 2);
  } else if (id === 'c10_frm_thatched_beehive_rack') {
    // Clover meadow base + raised timber stand + 4 woven straw skeps + pitched thatch shelter roof
    vol.box(0, 0, 1, maxX, 1, maxZ - 1, [p.cloverGreen, p.turfDark, p.flowerWhite], 1, 1);
    for (const [px, pz] of [
      [2, 2],
      [maxX - 3, 2],
      [2, maxZ - 3],
      [maxX - 3, maxZ - 3],
    ]) {
      vol.box(px, 1, pz, px + 1, 11, pz + 1, p.standTimber, 1, 2);
    }
    vol.box(2, 4, 2, maxX - 2, 5, maxZ - 2, [p.plankWarm, p.standTimber], 1, 3);
    // 4 golden straw skep beehives with dark entrance slots & honey drips
    for (const hx of [4, 8, 12, 15]) {
      vol.box(hx, 5, cz - 2, hx + 2, 8, cz + 2, [p.skepStraw, p.skepGold], 1, hx);
      vol.set(hx + 1, 9, cz, p.honeyAmber, 2);
      vol.set(hx + 1, 6, cz + 2, p.slotDark, 1);
    }
    vol.box(1, 11, 1, maxX - 1, 12, maxZ - 1, [p.thatchA, p.thatchB], 1, 20);
    vol.box(2, 13, 3, maxX - 2, 14, maxZ - 3, [p.thatchB, p.ridgeWood], 1, 21);
  } else if (id === 'c10_frm_stone_roller_thresh_yard') {
    // Tamped lime-earth threshing floor + scattered golden sheaves + grooved bluestone roller in timber yoke + wooden shovel
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.limeEarthA, p.limeEarthB, p.stoneEdge], 1, 1);
    vol.box(2, 2, 2, maxX - 2, 2, maxZ - 2, [p.wheatGold, p.wheatBright, p.chaffTan], 1, 2);
    // Grooved bluestone threshing roller + iron axle pins + oak yoke frame
    vol.box(5, 2, cz - 2, 11, 6, cz + 2, [p.rollerStoneA, p.rollerStoneB], 1, 3);
    vol.box(4, 4, cz, 12, 4, cz, p.ironAxle, 2, 4);
    vol.box(4, 4, cz - 3, 12, 5, cz - 2, p.yokeOak, 1, 5);
    vol.box(7, 4, 1, 8, 5, cz - 3, p.yokeOak, 1, 6);
    // Wooden winnowing shovel & grain basket
    vol.box(14, 2, 9, 16, 5, 11, [p.basketReed, p.wheatBright], 1, 7);
    vol.box(14, 2, 4, 14, 10, 5, p.shovelWood, 1, 8);
  } else if (id === 'c10_frm_clay_rainwater_cistern') {
    // Blue-brick base + big-bellied terracotta rainwater jar + clear brim water + bamboo downspout & wooden ladle
    vol.box(1, 0, 1, maxX - 1, 2, maxZ - 1, [p.brickA, p.brickB, p.mossGreen], 1, 1);
    vol.octagonalStack(cx, cz, 4, 2, 4, [p.clayDark, p.clayTerra], 1, 2);
    vol.octagonalStack(cx, cz, 5, 5, 9, [p.clayTerra, p.clayGlaze], 1, 3);
    vol.octagonalStack(cx, cz, 4, 10, 11, [p.rimBrown, p.waterBlue, p.waterGlint], 2, 4);
    // Vertical bamboo gutter stand + tilted bamboo spout + wooden ladle
    vol.box(2, 2, cz, 3, 14, cz + 1, [p.bambooGreen, p.bambooGold], 1, 5);
    vol.box(3, 12, cz, cx, 13, cz + 1, p.bambooGold, 1, 6);
    vol.box(cx + 3, 10, cz + 1, cx + 5, 11, cz + 2, p.ladleWood, 1, 7);
    vol.set(2, 8, cz + 1, p.ironClamp, 2);
  } else if (id === 'c10_frm_stone_mill_grinding_deck') {
    // Octagonal bluestone platform + flour catch trough + twin grooved granite millstones + push-bar & bamboo broom
    vol.octagonalStack(cx, cz, 7, 0, 2, [p.deckStoneA, p.deckStoneB, p.mossGreen], 1, 1);
    vol.octagonalStack(cx, cz, 5, 3, 4, [p.troughSlate, p.flourWhite, p.flourCream], 1, 2);
    vol.octagonalStack(cx, cz, 4, 5, 7, [p.millGraniteA, p.millGraniteB], 1, 3);
    vol.octagonalStack(cx, cz, 3, 8, 10, [p.millGraniteB, p.grainHopper], 1, 4);
    vol.set(cx, 11, cz, p.ironPivot, 2);
    // Horizontal oak push-bar + hanging bamboo broom & flour sack
    vol.box(cx, 8, cz, maxX - 1, 9, cz + 1, p.pushOak, 1, 5);
    vol.box(2, 3, cz - 2, 4, 7, cz + 1, p.sackLinen, 1, 6);
    vol.box(maxX - 3, 3, 3, maxX - 2, 8, 4, p.broomBamboo, 1, 7);
  } else {
    // 'c10_frm_fieldside_waterjar_stand'
    // Flagstone pad + 4 bamboo awning poles + woven bamboo sunshade + wooden table with 2 herbal-tea clay jars & bowls
    vol.box(1, 0, 1, maxX - 1, 1, maxZ - 1, [p.stonePadA, p.stonePadB, p.turfGreen], 1, 1);
    for (const [px, pz] of [
      [2, 2],
      [maxX - 3, 2],
      [2, maxZ - 3],
      [maxX - 3, maxZ - 3],
    ]) {
      vol.box(px, 1, pz, px, 12, pz, p.bambooPole, 1, 2);
    }
    vol.box(1, 12, 1, maxX - 1, 13, maxZ - 1, [p.matBambooA, p.matBambooB], 1, 3);
    vol.box(3, 1, 4, maxX - 4, 5, maxZ - 5, [p.tableWoodA, p.tableWoodB], 1, 4);
    // Twin herbal-tea clay jars with red cloth covers + coarse porcelain bowls
    vol.box(4, 6, 5, 6, 9, 7, p.jarClay, 1, 5);
    vol.box(4, 10, 5, 6, 10, 7, p.clothRed, 1, 6);
    vol.box(8, 6, 5, 10, 9, 7, p.jarDark, 1, 7);
    vol.box(11, 6, 5, 12, 7, 7, [p.bowlWhite, p.teaAmber], 2, 8);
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
    voxelSizeMeters: 0.12,
    grid: { sx: 16, sy: 20, sz: 16 },
    declaredPrimitives: 22,
    declaredVertices: 1950,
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
    halfW: 4.0,
    halfD: 4.0,
    wallHeightM: 5.5,
    roofPeakY: 7.25,
    maxTopY: 10.0,
    stories: 2,
    floorElevationsM: [0, 3.0],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 210,
    declaredVertices: 16000,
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
    voxelSizeMeters: 0.1,
    grid: { sx: 18, sy: 10, sz: 14 },
    declaredPrimitives: 18,
    declaredVertices: 1650,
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
    voxelSizeMeters: 0.08,
    grid: { sx: 20, sy: 13, sz: 12 },
    declaredPrimitives: 22,
    declaredVertices: 1750,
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
    voxelSizeMeters: 0.08,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1700,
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
    voxelSizeMeters: 0.08,
    grid: { sx: 20, sy: 16, sz: 12 },
    declaredPrimitives: 24,
    declaredVertices: 1750,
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
    voxelSizeMeters: 0.1,
    grid: { sx: 18, sy: 12, sz: 14 },
    declaredPrimitives: 20,
    declaredVertices: 1650,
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
    halfW: 4.25,
    halfD: 3.75,
    wallHeightM: 5.25,
    roofPeakY: 7.0,
    maxTopY: 7.75,
    stories: 2,
    floorElevationsM: [0, 2.75],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 200,
    declaredVertices: 15500,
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
    voxelSizeMeters: 0.08,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 20,
    declaredVertices: 1750,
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
    voxelSizeMeters: 0.09,
    grid: { sx: 18, sy: 13, sz: 18 },
    declaredPrimitives: 20,
    declaredVertices: 1950,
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
    voxelSizeMeters: 0.08,
    grid: { sx: 16, sy: 15, sz: 14 },
    declaredPrimitives: 22,
    declaredVertices: 1650,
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
