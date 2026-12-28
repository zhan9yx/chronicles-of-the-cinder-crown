/**
 * @file src/content/packs/buildings_rural/roadside_waystations_and_shelters/wst_morningstar_coachroad_tea_pavilion.js
 * Morningstar Coachroad Tea Pavilion (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.20m H x 5.60m D -> 128 x 104 x 112 occupied vox):
 * - Hexagonal cobble & dressed ashlar rest terrace raised gently above wildflower border
 * - Six chamfered oak columns with diagonal knee braces & low cream-plaster dwarf wainscot bays
 * - Dramatic BotW-stable-inspired scalloped red-clay shingle hexagonal roof + vented cupola & brass spire
 * - Carved wooden benches with crimson woven cushions, central low cedar tea table & teapot props
 * - Exterior timber hitching rail + dry carved stone horse watering trough (`dryShell: true, initialMass: 0`)
 * - Cantilevered hanging brass tea-kettle signboard & glowing warm amber coach-lanterns (`emissive_rune`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawBench,
  drawBollardLantern,
  drawDryTrough,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillHexPrism,
  finishWaystationHandle,
  hash2,
  hash3,
  hexDist,
  pinFootprintBounds,
} from './waystation_helpers.js';

export const entryId = 'wst_morningstar_coachroad_tea_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed hexagonal road entry!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'plaster',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_morningstar_horse_water',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.35, y: 0.4, z: 0.35 }),
    rimY: 0.7,
    capacityLiters: 210,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawBrassKettleSign(g, postX, postZ, armY, dirX, oakFn, ironFn, brassFn) {
  const endX = postX + dirX * 16;
  // Bracket arm + diagonal brace attached firmly to front-right oak post
  drawBeam6(g, postX, armY, postZ, endX, armY, postZ, oakFn, 'timber', 1, 1, 1);
  drawBeam6(g, postX, armY - 8, postZ, postX + dirX * 9, armY, postZ, ironFn, 'iron', 1, 0, 1);
  // End iron finial cap
  fillBox(g, endX - 1, armY - 1, postZ - 1, endX + 2, armY + 2, postZ + 2, brassFn, 'brass');
  // Twin 2-vox hanging chains down to signboard bar
  const sX0 = Math.min(postX + dirX * 5, postX + dirX * 13);
  const sX1 = Math.max(postX + dirX * 5, postX + dirX * 13);
  const sMid = Math.round((sX0 + sX1) * 0.5);
  drawBeam6(g, sX0, armY, postZ, sX0, armY - 5, postZ, ironFn, 'iron', 1, 0, 1);
  drawBeam6(g, sX1, armY, postZ, sX1, armY - 5, postZ, ironFn, 'iron', 1, 0, 1);
  // Framed iron tea-house sign ring supporting sculpted brass kettle silhouette
  fillBox(g, sX0 - 1, armY - 6, postZ - 1, sX1 + 2, armY - 5, postZ + 2, ironFn, 'iron');
  // Chain stub into kettle lid knob
  drawBeam6(g, sMid, armY - 6, postZ, sMid, armY - 8, postZ, ironFn, 'iron', 1, 0, 1);
  // 3D Sculpted Brass Tea-Kettle (rounded belly, domed lid, curved spout, arched bail handle)
  fillEllipsoid(g, sMid + 0.5, armY - 13, postZ + 0.5, 4.4, 3.8, 2.8, brassFn, 'brass');
  fillBox(g, sMid - 1, armY - 9, postZ - 1, sMid + 2, armY - 8, postZ + 2, brassFn, 'brass');
  // Kettle spout curving out away from pavilion
  drawBeam6(g, sMid + dirX * 3, armY - 14, postZ, sMid + dirX * 6, armY - 10, postZ, brassFn, 'brass', 1, 1, 1);
  // Rear kettle handle loop
  drawBeam6(g, sMid - dirX * 3, armY - 15, postZ, sMid - dirX * 5, armY - 13, postZ, brassFn, 'brass', 1, 0, 1);
  drawBeam6(g, sMid - dirX * 5, armY - 13, postZ, sMid - dirX * 3, armY - 10, postZ, brassFn, 'brass', 1, 0, 1);
  // Flat foot ring on bottom of kettle
  fillBox(g, sMid - 2, armY - 17, postZ - 1, sMid + 3, armY - 16, postZ + 2, ironFn, 'iron');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..103 (104 = 5.20m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(136, 112, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 60;
  const fcx = 67.5;
  const fcz = 59.5;

  // Cause-driven architectural & botanical material painters
  const cobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9b9588,
    plane: 'xz',
    blockW: 6,
    blockD: 6,
    mortarHex: 0x5c574e,
    variation: 0.11,
    seed: 2101,
  });
  const ashlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc8bfa8,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x827968,
    variation: 0.08,
    seed: 2111,
  });
  const ashlarXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xc2b89f,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x7c7361,
    variation: 0.08,
    seed: 2113,
  }), y <= 6 ? 0.90 : 1.0);
  const troughStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8e897f,
    plane: 'xy',
    courseH: 4,
    blockW: 7,
    mortarHex: 0x5a564f,
    variation: 0.09,
    seed: 2129,
  });
  const oakBeam = paint('timber', 0x6b462a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const oakDeck = paint('timber', 0x8a613b, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 });
  const cedarTrim = paint('timber', 0x56361f, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.06 });
  const endgrainFn = paint('endgrain', 0xb68a5c, { variance: 0.08 });
  const plasterFn = paint('plaster', 0xede2cb, { plane: 'xy', variance: 0.05 });

  // Scalloped BotW-inspired warm red-clay shingle roof painter
  const shingleFn = (x, y, z) => {
    const dx = x - fcx;
    const dz = z - fcz;
    const ang = Math.atan2(dz, dx);
    // Six crisp radial ridge ribs + overlapping scalloped clay courses
    const hexAng = ((ang + Math.PI * 2) % (Math.PI / 3));
    const nearRib = Math.min(hexAng, Math.PI / 3 - hexAng) < 0.09;
    if (nearRib) return shadeColorHex(0x6e241b, 0.92 + (y % 3) * 0.05);
    const course = Math.floor(y / 3);
    const scallop = ((Math.round(Math.hypot(dx, dz) + ang * 18) + course * 3) % 6);
    if (y % 3 === 0) return 0x68271f; // deep course lip shadow
    const base = course % 2 === 0 ? 0xb8432f : 0xa53a29;
    const warmVar = scallop < 2 ? 0xc95539 : scallop === 5 ? 0x8a2f22 : base;
    return lerpColorHex(warmVar, 0x6f7f38, hash3(x >> 2, y >> 2, z >> 2, 2141) > 0.91 ? 0.38 : 0.0);
  };

  const ironFn = paint('metal', 0x2c3036, { variance: 0.05 });
  const brassFn = (x, y, z) => lerpColorHex(0xb88628, 0xf2cd68, Math.sin(x * 0.3 + y * 0.35 + z * 0.28) * 0.5 + 0.5);
  const bannerFabric = (x, y, z) => ((x + y) % 6 < 2 ? 0xe0b548 : 0x9f2c27);
  const cushionFabric = (x, y, z) => ((x + z) % 5 === 0 ? 0xd9a841 : 0x9e2f2b);
  const loamSoil = (x, y, z) => lerpColorHex(0x5b442d, 0x453220, hash2(x >> 1, z >> 1, 2153));
  const wildFoliage = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 2161);
    if (h > 0.93) return 0xf2d766; // golden meadow buttercup fleck
    if (h > 0.87) return 0xe9eef2; // white daisy fleck
    if (h > 0.58) return 0x5c8b39;
    if (h > 0.28) return 0x426f2b;
    return 0x2f5420;
  };
  const amberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.32 + y * 0.4 + z * 0.32) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff3c4 : p > 0.28 ? 0xffbf4d : 0xe37d1e;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Coachroad Yard Apron & Hexagonal Raised Terrace (y = 0..5)
  // ---------------------------------------------------------------------------
  // Soft compacted loam border reaching outer perimeter evenly for 0.00% LOD drift
  fillBox(g, xMin, 0, zMin, xMax, 0, zMax, loamSoil, 'soil');
  fillHexPrism(g, fcx, fcz, 0, 1, 51, 46, cobbleXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cobbleXZ, 'stone');
  // Natural multi-lobed wildflower meadow turf clusters hugging cobble apron edge
  for (const [fx, fz, rx, rz] of [
    [13, 18, 7, 5], [17, 13, 4, 4], [12, 92, 6, 6], [18, 99, 5, 4],
    [119, 15, 7, 5], [113, 12, 5, 4], [121, 102, 6, 5], [114, 106, 5, 4],
    [22, 107, 6, 4], [106, 108, 6, 4],
  ]) {
    fillEllipsoid(g, fx, 0, fz, rx, 2.2, rz, wildFoliage, 'foliage');
  }

  // Stepped hexagonal dressed ashlar plinth & plank interior deck
  fillHexPrism(g, fcx, fcz, 0, 3, 44, 38, ashlarXY, 'ashlar');
  fillHexPrism(g, fcx, fcz, 4, 5, 42, 36, ashlarXZ, 'ashlar');
  fillHexPrism(g, fcx, fcz, 5, 5, 36, 31, oakDeck, 'timber');
  // Center decorative compass-rose stone inlay on pavilion deck
  fillCylinder(g, fcx, fcz, 5, 5, 8.5, ashlarXZ, 'ashlar');
  fillCylinder(g, fcx, fcz, 5, 5, 3.2, brassFn, 'brass');

  // Front (+Z) & Rear (-Z) wide inviting stone approach steps (y = 0..5)
  fillBox(g, cx - 18, 0, 96, cx + 18, 1, 113, cobbleXZ, 'stone');
  fillBox(g, cx - 17, 2, 94, cx + 17, 3, 101, ashlarXZ, 'ashlar');
  fillBox(g, cx - 16, 0, 6, cx + 16, 1, 23, cobbleXZ, 'stone');
  fillBox(g, cx - 15, 2, 18, cx + 15, 3, 25, ashlarXZ, 'ashlar');

  // Side yard cobble pad extending east for horse hitching rail & dry trough
  fillBox(g, 98, 0, 34, 129, 1, 88, cobbleXZ, 'stone');
  fillBox(g, 102, 1, 38, 127, 1, 84, ashlarXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Six Chamfered Hexagonal Oak Columns, Plinths & Low Wainscot Bays
  // ---------------------------------------------------------------------------
  const postRadiusX = 41;
  const postRadiusZ = 32;
  const postCoords = [];
  for (let i = 0; i < 6; i += 1) {
    // 0, 60, 120, 180, 240, 300 deg -> wide unobstructed portals facing +Z (front) and -Z (rear)!
    const deg = i * 60;
    const rad = (deg * Math.PI) / 180;
    postCoords.push({
      x: Math.round(fcx + Math.cos(rad) * postRadiusX),
      z: Math.round(fcz + Math.sin(rad) * postRadiusZ),
      deg,
    });
  }

  for (const p of postCoords) {
    // Carved ashlar column footing plinth
    fillBox(g, p.x - 4, 4, p.z - 4, p.x + 3, 10, p.z + 3, ashlarXY, 'ashlar');
    fillBox(g, p.x - 4, 10, p.z - 4, p.x + 3, 11, p.z + 3, ironFn, 'iron');
    // Stout 6x6 chamfered oak timber column rising cleanly to ring beam at y = 48
    fillBox(g, p.x - 3, 11, p.z - 3, p.x + 2, 48, p.z + 2, oakBeam, 'timber');
    // Forged iron strap band & brass studs near column capital
    fillBox(g, p.x - 3, 39, p.z - 3, p.x + 2, 41, p.z + 2, ironFn, 'iron');
    fillBox(g, p.x - 4, 45, p.z - 4, p.x + 3, 47, p.z + 3, cedarTrim, 'timber');
  }

  // Low cream-plaster dwarf wainscot bays on East/West flanking sides ONLY
  // (Front +Z bay [1->2] and Rear -Z bay [4->5] stay 100% open & wide!)
  const closedBays = [[0, 1], [2, 3], [3, 4], [5, 0]];
  for (const [aIdx, bIdx] of closedBays) {
    const a = postCoords[aIdx];
    const b = postCoords[bIdx];
    // Stone base sill
    drawBeam6(g, a.x, 5, a.z, b.x, 5, b.z, ashlarXY, 'ashlar', 2, 2, 2);
    // Warm cream plaster panel infill up to waist height (y = 8..18)
    for (let ry = 8; ry <= 17; ry += 1) {
      drawBeam6(g, a.x, ry, a.z, b.x, ry, b.z, plasterFn, 'plaster', 1, 0, 1);
    }
    // Exposed oak sill cap rail & mid timber stile
    drawBeam6(g, a.x, 18, a.z, b.x, 18, b.z, oakBeam, 'timber', 2, 1, 2);
    const mx = Math.round((a.x + b.x) * 0.5);
    const mz = Math.round((a.z + b.z) * 0.5);
    fillBox(g, mx - 1, 6, mz - 1, mx + 1, 18, mz + 1, oakBeam, 'timber');
  }

  // Upper hexagonal ring beam & decorative curved knee braces on all 6 bays
  for (let i = 0; i < 6; i += 1) {
    const a = postCoords[i];
    const b = postCoords[(i + 1) % 6];
    drawBeam6(g, a.x, 46, a.z, b.x, 46, b.z, oakBeam, 'timber', 2, 3, 2);
    drawBeam6(g, a.x, 44, a.z, b.x, 44, b.z, cedarTrim, 'timber', 1, 1, 1);
    // Twin diagonal oak knee braces curving from columns toward mid-beam
    const mx1 = Math.round(a.x + (b.x - a.x) * 0.28);
    const mz1 = Math.round(a.z + (b.z - a.z) * 0.28);
    const mx2 = Math.round(a.x + (b.x - a.x) * 0.72);
    const mz2 = Math.round(a.z + (b.z - a.z) * 0.72);
    drawBeam6(g, a.x, 36, a.z, mx1, 46, mz1, cedarTrim, 'timber', 1, 1, 1);
    drawBeam6(g, b.x, 36, b.z, mx2, 46, mz2, cedarTrim, 'timber', 1, 1, 1);
  }

  // Hanging crimson-and-gold BotW-inspired roadside pennant valances tucked neatly above portal headroom
  for (const sideZ of [postCoords[1].z + 1, postCoords[4].z - 3]) {
    for (let bx = postCoords[2].x + 6; bx <= postCoords[1].x - 7; bx += 7) {
      const len = 3 + ((Math.abs(bx - cx) % 14) < 7 ? 1 : 0);
      fillBox(g, bx, 46 - len, sideZ, bx + 4, 46, sideZ + 1, bannerFabric, 'fabric');
    }
  }

  // Central vaulted oak ceiling tie-beams converging to lantern king-post
  for (const p of postCoords) {
    drawBeam6(g, p.x, 47, p.z, cx, 50, cz, oakBeam, 'timber', 1, 1, 1);
  }
  // Horizontal lantern hanger cross-beam anchored between front posts & central king-post
  drawBeam6(g, cx - 1, 47, cz, cx - 1, 47, cz + 17, oakBeam, 'timber', 2, 2, 0);
  drawBeam6(g, postCoords[2].x + 2, 47, cz + 14, postCoords[1].x - 2, 47, cz + 14, cedarTrim, 'timber', 0, 1, 1);
  fillBox(g, cx - 2, 47, cz - 2, cx + 2, 74, cz + 2, oakBeam, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Dramatic Scalloped Red-Clay Shingle Hexagonal Roof & Cupola (y = 46..103)
  // ---------------------------------------------------------------------------
  // Exposed timber rafter tails fanning around eaves
  for (let i = 0; i < 18; i += 1) {
    const rad = (i * Math.PI * 2) / 18;
    const rx0 = fcx + Math.cos(rad) * 28;
    const rz0 = fcz + Math.sin(rad) * 24;
    const rx1 = fcx + Math.cos(rad) * 51;
    const rz1 = fcz + Math.sin(rad) * 44;
    drawBeam6(g, rx0, 49, rz0, rx1, 45, rz1, endgrainFn, 'endgrain', 1, 1, 1);
  }

  // Main swooping concave hexagonal clay shingle roof (3-vox thick shell so LOD1 stays watertight!)
  const roofY0 = 46;
  const roofY1 = 75;
  for (let y = roofY0; y <= roofY1; y += 1) {
    const t = (y - roofY0) / (roofY1 - roofY0);
    // Graceful pagoda flare curve sweeping steep toward cupola neck
    const curve = Math.pow(1 - t, 1.32);
    const rx = 14 + 40 * curve;
    const rz = 12 + 34.5 * curve;
    const innerRatio = y < roofY0 + 3 ? 0.62 : Math.max(0.0, (rx - 4.8) / rx);
    fillHexPrism(g, fcx, fcz, y, y, rx, rz, shingleFn, 'tile', innerRatio);
    // Crisp timber ridge hips accentuating all 6 hexagon corners
    for (let k = 0; k < 6; k += 1) {
      const ang = (k * Math.PI) / 3;
      const hx = Math.round(fcx + Math.cos(ang) * (rx * 0.99));
      const hz = Math.round(fcz + Math.sin(ang) * (rz * 0.99));
      fillBox(g, hx - 1, y, hz - 1, hx + 1, y + 1, hz + 1, cedarTrim, 'timber');
    }
  }
  // Eave fascia trim collar & projecting sculpted corner dragon/scroll upturns
  fillHexPrism(g, fcx, fcz, roofY0, roofY0 + 1, 53.5, 46, oakBeam, 'timber', 0.91);
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const sx = fcx + Math.cos(ang) * 51;
    const sz = fcz + Math.sin(ang) * 44;
    const tx = fcx + Math.cos(ang) * 55;
    const tz = fcz + Math.sin(ang) * 47.5;
    drawBeam6(g, sx, roofY0 + 1, sz, tx, roofY0 + 4, tz, brassFn, 'brass', 1, 1, 1);
  }

  // Vented hexagonal mini-cupola clerestory & secondary flared clay cap (y = 73..96)
  fillHexPrism(g, fcx, fcz, 72, 76, 15.5, 13.5, oakBeam, 'timber', 0.65);
  // Warm amber clerestory glow peeking between dark timber louver posts
  fillHexPrism(g, fcx, fcz, 76, 80, 12.0, 10.5, amberGlow, 'emissive_rune', 0.62);
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const vx = Math.round(fcx + Math.cos(ang) * 13.2);
    const vz = Math.round(fcz + Math.sin(ang) * 11.4);
    fillBox(g, vx - 1, 74, vz - 1, vx + 1, 82, vz + 1, cedarTrim, 'timber');
  }
  for (let y = 81; y <= 95; y += 1) {
    const t = (y - 81) / 14;
    const c = Math.pow(1 - t, 1.2);
    const rx = 2.6 + 16.5 * c;
    const rz = 2.4 + 14.5 * c;
    fillHexPrism(g, fcx, fcz, y, y, rx, rz, shingleFn, 'tile');
  }
  // Ornate brass lotus finial spire reaching exact y = 102..103 (5.20m!)
  fillCylinder(g, fcx, fcz, 94, 96, 4.2, brassFn, 'brass');
  fillCylinder(g, fcx, fcz, 97, 99, 2.4, brassFn, 'brass');
  fillBox(g, cx - 1, 99, cz - 1, cx, 103, cz, brassFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Cozy Interior Tea-Stop Props (Benches, Cushions, Low Table & Tea Kettle)
  // ---------------------------------------------------------------------------
  // Left & Right curved-feel angled traveler benches with crimson cushions
  drawBench(g, 38, 6, 48, 45, 72, oakBeam, ironFn, cushionFabric, 'w');
  drawBench(g, 90, 6, 48, 97, 72, oakBeam, ironFn, cushionFabric, 'e');
  // Central low cedar tea table with woven runner & tiny brass kettle/cup set
  fillBox(g, cx - 8, 6, cz - 6, cx - 6, 11, cz - 4, cedarTrim, 'timber');
  fillBox(g, cx + 6, 6, cz - 6, cx + 8, 11, cz - 4, cedarTrim, 'timber');
  fillBox(g, cx - 8, 6, cz + 4, cx - 6, 11, cz + 6, cedarTrim, 'timber');
  fillBox(g, cx + 6, 6, cz + 4, cx + 8, 11, cz + 6, cedarTrim, 'timber');
  fillBox(g, cx - 10, 11, cz - 8, cx + 10, 13, cz + 8, oakDeck, 'timber');
  fillBox(g, cx - 10, 14, cz - 3, cx + 10, 14, cz + 3, bannerFabric, 'fabric');
  // Tabletop brass teapot & twin clay teacups
  fillEllipsoid(g, cx - 2, 16, cz, 2.4, 2.2, 2.4, brassFn, 'brass');
  fillBox(g, cx - 2, 18, cz - 1, cx - 1, 19, cz, brassFn, 'brass');
  fillBox(g, cx + 3, 14, cz - 1, cx + 5, 16, cz + 1, plasterFn, 'plaster');
  fillBox(g, cx + 3, 14, cz + 3, cx + 5, 16, cz + 5, plasterFn, 'plaster');

  // ---------------------------------------------------------------------------
  // 5. Exterior Hitching Rail, Dry Stone Horse Trough & Roadside Signage
  // ---------------------------------------------------------------------------
  // Timber hitching rail along east coach yard with forged iron tie rings
  for (const hz of [42, 60]) {
    fillBox(g, 118, 1, hz - 2, 122, 5, hz + 2, ashlarXY, 'ashlar');
    fillBox(g, 119, 5, hz - 1, 121, 21, hz + 1, oakBeam, 'timber');
    fillBox(g, 118, 21, hz - 2, 122, 22, hz + 2, endgrainFn, 'endgrain');
  }
  drawBeam6(g, 119, 17, 41, 119, 17, 61, oakBeam, 'timber', 2, 2, 0);
  for (const rz of [47, 55]) {
    fillBox(g, 117, 15, rz, 118, 18, rz + 2, ironFn, 'iron');
  }

  // Dry carved stone horse watering trough (`dryShell: true, initialMass: 0`!)
  drawDryTrough(g, 108, 1, 66, 126, 82, 12, troughStone, 'stone', ironFn);

  // Cantilevered hanging brass tea-kettle sign protruding off Front-Right column
  const frPost = postCoords[1];
  drawBrassKettleSign(g, frPost.x, frPost.z + 2, 40, 1, oakBeam, ironFn, brassFn);

  // Two rustic stone flower planters flanking front stone entrance steps + ivy on rear posts
  for (const px of [cx - 21, cx + 19]) {
    fillBox(g, px - 4, 1, 95, px + 4, 8, 103, ashlarXY, 'ashlar');
    fillBox(g, px - 3, 7, 96, px + 3, 8, 102, loamSoil, 'soil');
    fillEllipsoid(g, px, 11, 99, 4.2, 3.6, 4.2, wildFoliage, 'foliage');
  }
  // Climbing meadow ivy tendrils creeping up the rear columns
  for (const rp of [postCoords[3], postCoords[4], postCoords[5]]) {
    for (let y = 8; y <= 34; y += 3) {
      const ox = Math.round(Math.sin(y * 0.45 + rp.x) * 2.2);
      const oz = Math.round(Math.cos(y * 0.35 + rp.z) * 2.2);
      fillBox(g, rp.x + ox - 1, y, rp.z + oz - 1, rp.x + ox + 1, y + 2, rp.z + oz + 1, wildFoliage, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Warm Glowing Coach-Lanterns (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Center hanging tea-pavilion lantern anchored to front horizontal hanger tie-beam (above clear walk path!)
  drawHangingLantern(g, cx - 1, 47, cz + 14, 5, ironFn, 'iron', brassFn, amberGlow);
  // Front welcoming eave lanterns mounted outside clear doorway jambs on front columns
  drawHangingLantern(g, postCoords[2].x - 2, 45, postCoords[2].z + 1, 5, ironFn, 'iron', brassFn, amberGlow);
  drawHangingLantern(g, postCoords[1].x + 1, 45, postCoords[1].z + 1, 5, ironFn, 'iron', brassFn, amberGlow);
  // Grounded coachroad gate bollard lantern standing at front-left entrance corner
  drawBollardLantern(g, 38, 1, 104, 24, oakBeam, 'timber', ironFn, brassFn, amberGlow);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_hex_deck`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.65,
      maxZ: 1.65,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_front_approach`,
      minX: -0.95,
      maxX: 0.95,
      minZ: 1.65,
      maxZ: 2.7,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_approach`,
      minX: -0.85,
      maxX: 0.85,
      minZ: -2.7,
      maxZ: -1.65,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_hitching_yard`,
      minX: 1.5,
      maxX: 3.05,
      minZ: -1.3,
      maxZ: 1.4,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishWaystationHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '晨星驿道茶亭',
  nameEn: 'Morningstar Coachroad Tea Pavilion',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
