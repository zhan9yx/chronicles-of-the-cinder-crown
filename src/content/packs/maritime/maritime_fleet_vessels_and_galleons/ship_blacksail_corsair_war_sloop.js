/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/ship_blacksail_corsair_war_sloop.js
 * Wave 14A-2 Flagship Vessel 3/4: `ship_blacksail_corsair_war_sloop`
 * (Black Sail Corsair War Sloop / 黑帆海盗武装快帆船)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), bow oriented along +Z, stern along -Z:
 * - Grounded on dark charred drift-timber & rough cove stone careening cradle (minY = 0).
 * - Sleek razor-entry obsidian-tarred raider hull with deep crimson battle stripe, iron-strapped
 *   chainplates, low predator waist, flared bow sheer, and sharp rising stern tuck.
 * - Menacing spiked forged-iron triple-barbed bow ram projecting forward under a steep bowsprit.
 * - Foredeck rail-mounted brass-and-iron swivel deck cannon, twin boarding grapnel hooks hung on
 *   forged davits, coiled hemp ropes, slatted dry hold hatch, looted sea chest, racked broadside
 *   cannons, and jagged iron-cleated boarding gangplank.
 * - Raked stern transom with recessed crimson-lit cabin windows, bone-ash skull medallion motif,
 *   brass helm wheel, and iron cage stern lantern.
 * - Commanding aft-raked single mainmast carrying a massive tattered obsidian-dyed mainsail with
 *   crimson corsair stripes & scalloped wind-torn lower edges, iron-hooped crow's-nest lookout tub
 *   with signal lantern, long gaff boom, and ragged crimson-black corsair pennant.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildBoardingGangplank,
  buildCargoCrate,
  buildCrowsNest,
  buildDeckCannon,
  buildHelmWheelAndBinnacle,
  buildPedestalLantern,
  buildRopeCoil,
  buildShroudFan,
  buildTimberCradle,
  clamp,
  clearBoxSafe,
  drawLine6,
  drawTaperedBeam6,
  fillBox,
  fillCylinderY,
  fillEllipsoid,
  finishVesselHandle,
  makeDeckPlankColor,
  makeMottledColor,
  makeStrakeColor,
  smoothstep,
} from './vessel_helpers.js';

export const entryId = 'ship_blacksail_corsair_war_sloop';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'black_sail_brotherhood';

const DIM_X = 96;
const DIM_Y = 142;
const DIM_Z = 190;
const CX = 45;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'silk',
  'thatch',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑帆海盗武装快帆船',
  nameEn: 'Black Sail Corsair War Sloop',
  lore: '黑帆兄弟会出没于隐秘礁湾的掠袭单桅战船，黑焦漆面修长船体配备三叉锻铁撞角、船首旋转炮、登船抓钩、高耸瞭望斗与撕裂边角的黑曜石染布主帆。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'docked_corsair_sloop',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'crimson_stern_gallery',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'maritime_fleet_vessels_and_galleons',
    'war_sloop',
    'corsair',
    'pirate_ship',
    'black_sail_brotherhood',
    'coastal_saltmarsh_harbor',
    'coastal_harbor',
    'coastal_dunes_littoral',
    'estuary_salt_marsh',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_corsair_gangplank',
    role: 'enter',
    portId: 'boarding_gangplank',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0.25, z: 0.65 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 1.6, z: 0.65 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.25, z: 0.65 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_corsair_swivel',
    role: 'interact',
    portId: 'swivel_cannon',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 2.05, z: 2.3 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 2.05, z: 2.65 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 2.05, z: 2.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_corsair_chest',
    role: 'interact',
    portId: 'corsair_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 1.6, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 1.6, z: -0.55 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 1.6, z: 0.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'boarding_gangplank', kind: 'control', socket: 'sock_corsair_gangplank', at: Object.freeze([1.05, 1.6, 0.65]) }),
    Object.freeze({ id: 'swivel_cannon', kind: 'control', socket: 'sock_corsair_swivel', at: Object.freeze([-0.2, 2.05, 2.65]) }),
    Object.freeze({ id: 'corsair_chest', kind: 'clue', socket: 'sock_corsair_chest', at: Object.freeze([-0.5, 1.6, -0.55]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_raider_main_deck`,
    minX: -1.35,
    maxX: 0.72,
    minZ: -2.55,
    maxZ: 1.25,
    topY: 1.625,
    bottomY: 0.45,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_foredeck_ram`,
    minX: -1.15,
    maxX: 0.52,
    minZ: 1.2,
    maxZ: 2.95,
    topY: 2.0625,
    bottomY: 1.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_stern_helm_deck`,
    minX: -1.25,
    maxX: 0.62,
    minZ: -4.25,
    maxZ: -2.5,
    topY: 2.25,
    bottomY: 1.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
]);

function hullHalfBeam(z, y) {
  const zStern = 24;
  const zBow = 148;
  if (z < zStern || z > zBow) return 0;
  const u = (z - zStern) / (zBow - zStern);
  // Sleek narrow razor-entry corsair hull
  let lon = 1.0;
  if (u < 0.28) {
    lon = 0.72 + 0.28 * smoothstep(0.0, 0.28, u);
  } else if (u > 0.56) {
    const t = (u - 0.56) / 0.44;
    lon = Math.pow(Math.max(0.0, 1.0 - t * t * 0.98), 0.82);
  }
  const maxBeam = 18.0 * lon;
  const sheer = 3.8 * Math.pow(Math.max(0, 0.32 - u) / 0.32, 1.45) + 4.4 * Math.pow(Math.max(0, u - 0.62) / 0.38, 1.4);
  const keelY = 8 + Math.max(0, (u - 0.78) / 0.22) * 6 + Math.max(0, (0.14 - u) / 0.14) * 5;
  const hy = (y - keelY) / Math.max(1, 21 + sheer);
  if (hy < 0) return 0;
  let cross;
  if (hy < 0.56) {
    cross = Math.pow(clamp(hy / 0.56, 0, 1), 0.56);
  } else {
    cross = 1.0 - clamp((hy - 0.56) / 0.7, 0, 1) * 0.16;
  }
  return maxBeam * cross;
}

function hullTopY(z) {
  const u = clamp((z - 24) / 124, 0, 1);
  if (u < 0.26) return 42;
  if (u > 0.76) return 40;
  return 32;
}

function hullDeckY(z) {
  if (z < 56) return 35;
  if (z >= 115) return 32;
  return 25;
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  // Black Sail Corsairs dark-charred oak, blood-crimson & obsidian palette
  const stoneFn = paint('ashlar', 0x454a52, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.1 });
  const boneFn = paint('ashlar', 0xd6cdb8, { plane: 'xy', blockW: 6, courseH: 4, variance: 0.06 });
  const charredHullFn = makeStrakeColor(0x383230, 3, 20, 19, 0.11);
  const darkTimberFn = makeStrakeColor(0x47362c, 3, 18, 41, 0.09);
  const crimsonBandFn = makeStrakeColor(0x96242a, 3, 16, 61, 0.09);
  const deckFn = makeDeckPlankColor(0x66503e, 3, 18, 83, 0.08);
  const endgrainFn = paint('endgrain', 0x574132, { variance: 0.1 });
  const ironFn = paint('metal', 0x38404a, { variance: 0.09 });
  const forgedFn = makeMottledColor(0x22262e, 0x4a525e, 107, 1);
  const brassFn = paint('metal', 0xcc9b3b, { variance: 0.1 });
  const obsidianSailFn = (x, y, z) => {
    const stripe = Math.abs(y - 78) <= 3 || Math.abs(x - CX) <= 2;
    return shadeColorHex(stripe ? 0x912228 : 0x262b34, (Math.floor(x / 3) & 1) ? 0.92 : 1.08);
  };
  const crimsonSilkFn = paint('silk', 0x9e252c, { variance: 0.1 });
  const ropeFn = makeMottledColor(0x786448, 0x52422d, 137, 1);
  const tarredRopeFn = makeMottledColor(0x403428, 0x2e251c, 143, 1);
  const glassFn = paint('glaze', 0x6b2f35, { variance: 0.09 });
  const glowFn = makeMottledColor(0xff7828, 0xffd264, 157, 1);

  // 1. Cove careening cradle (dark stone & charred oak grounded at y = 0..1)
  const cradleStations = [40, 64, 88, 114, 134];
  const cradleHalfs = cradleStations.map((zs) => Math.max(7, hullHalfBeam(zs, 17)));
  buildTimberCradle(g, CX, cradleStations, cradleHalfs, 9, {
    stoneFn,
    ashlarFn: stoneFn,
    timberFn: darkTimberFn,
    endgrainFn,
    ironFn: forgedFn,
    keelPadHalf: 7,
    hullRiseAtStation: () => 9,
  });

  // 2. Sleek obsidian-tarred raider hull shell
  for (let z = 24; z <= 148; z += 1) {
    const topY = hullTopY(z);
    const u = (z - 24) / 124;
    const keelY = Math.round(8 + Math.max(0, (u - 0.78) / 0.22) * 6 + Math.max(0, (0.14 - u) / 0.14) * 5);
    const deckY = hullDeckY(z);

    fillBox(g, CX - 1, Math.max(7, keelY - 2), z, CX + 1, keelY + 2, z, forgedFn, 'forged_metal');

    for (let y = keelY; y <= topY; y += 1) {
      const hb = hullHalfBeam(z, y);
      if (hb < 0.8) continue;
      const ihb = Math.round(hb);
      const thick = y <= deckY ? 3 : 2;
      const isCrimsonStripe = y === 26 || y === 27 || (z < 56 && (y === 36 || y === 37));
      const isIronStrake = y === 17 || y === 28 || (z < 56 && y === 38);
      const hullCol = isIronStrake ? ironFn : isCrimsonStripe ? crimsonBandFn : charredHullFn;
      const hullMat = isIronStrake ? 'iron' : 'timber';

      for (const side of [-1, 1]) {
        const ox = CX + side * ihb;
        const ix = CX + side * Math.max(0, ihb - thick);
        fillBox(g, Math.min(ox, ix), y, z, Math.max(ox, ix), y, z, hullCol, hullMat);
      }

      if (y === keelY || y === keelY + 1) {
        fillBox(g, CX - ihb, y, z, CX + ihb, y, z, charredHullFn, 'timber');
      }
      if (y === deckY || y === deckY - 1) {
        fillBox(g, CX - Math.max(1, ihb - 1), y, z, CX + Math.max(1, ihb - 1), y, z, deckFn, 'timber');
      }
      if ((z === 56 || z === 115) && y >= 25 && y <= deckY) {
        fillBox(g, CX - Math.max(1, ihb - 2), y, z, CX + Math.max(1, ihb - 2), y, z, darkTimberFn, 'timber');
      }
    }
    const capHb = Math.round(hullHalfBeam(z, topY));
    if (capHb >= 1) {
      fillBox(g, CX - capHb, topY, z, CX - capHb + 2, topY + 1, z, ironFn, 'iron');
      fillBox(g, CX + capHb - 2, topY, z, CX + capHb, topY + 1, z, ironFn, 'iron');
    }
  }

  // Broadside battle shields lashed along bulwarks
  for (const side of [-1, 1]) {
    for (const sz of [62, 72, 82, 122, 130]) {
      const shb = Math.round(hullHalfBeam(sz, 31)) + 1;
      fillEllipsoid(g, CX + side * shb, 31, sz, 0.8, 2.8, 2.8, crimsonBandFn, 'timber');
      fillBox(g, CX + side * (shb + 1), 30, sz - 1, CX + side * (shb + 1), 32, sz + 1, brassFn, 'brass');
    }
  }

  // 3. Spiked Forged-Iron Triple-Barbed Bow Ram & Steep Bowsprit
  drawTaperedBeam6(g, [CX, 12, 145], [CX, 22, 152], 2.2, 1.8, forgedFn, 'forged_metal');
  // Central armored ram beak (z = 148..178)
  drawTaperedBeam6(g, [CX, 21, 147], [CX, 24, 177], 2.7, 1.0, forgedFn, 'forged_metal');
  // Riveted brass collar & sweeping side iron barbs
  fillBox(g, CX - 3, 19, 153, CX + 3, 25, 156, brassFn, 'brass');
  drawTaperedBeam6(g, [CX, 22, 156], [CX, 30, 171], 1.3, 0.9, ironFn, 'iron');
  drawTaperedBeam6(g, [CX, 22, 156], [CX, 17, 169], 1.3, 0.9, ironFn, 'iron');
  for (const side of [-1, 1]) {
    drawLine6(g, CX + side * 4, 24, 147, CX + side * 2, 23, 163, ironFn, 'iron', 1.0);
  }
  // Steeply angled black-oak bowsprit
  drawTaperedBeam6(g, [CX, 34, 134], [CX, 57, 180], 1.85, 1.0, darkTimberFn, 'timber');
  drawLine6(g, CX, 38, 151, CX, 25, 162, forgedFn, 'forged_metal', 0.95);

  // 4. Raked Stern Transom with Skull Motif, Crimson Cabin Windows & Iron Cage Lantern
  const sternHb = Math.round(hullHalfBeam(25, 34));
  fillBox(g, CX - sternHb, 12, 23, CX + sternHb, 44, 25, charredHullFn, 'timber');
  fillBox(g, CX - sternHb - 1, 35, 22, CX + sternHb + 1, 36, 25, ironFn, 'iron');
  fillBox(g, CX - sternHb - 1, 43, 22, CX + sternHb + 1, 45, 25, forgedFn, 'forged_metal');
  // Bone-ash skull crest & crossed bone relief on stern transom
  fillEllipsoid(g, CX, 40, 22, 3.2, 2.8, 1.2, boneFn, 'ashlar');
  fillBox(g, CX - 2, 37, 22, CX + 2, 38, 22, boneFn, 'ashlar');
  fillBox(g, CX - 2, 40, 22, CX - 1, 41, 22, forgedFn, 'forged_metal');
  fillBox(g, CX + 1, 40, 22, CX + 2, 41, 22, forgedFn, 'forged_metal');
  drawLine6(g, CX - 5, 37, 22, CX + 5, 42, 22, boneFn, 'ashlar', 0.55);
  drawLine6(g, CX + 5, 37, 22, CX - 5, 42, 22, boneFn, 'ashlar', 0.55);
  // Crimson recessed stern cabin windows
  for (const wx of [-8, 0, 8]) {
    clearBoxSafe(g, CX + wx - 1, 28, 22, CX + wx + 1, 33, 24);
    fillBox(g, CX + wx - 1, 28, 24, CX + wx + 1, 33, 24, glowFn, 'emissive_rune');
    fillBox(g, CX + wx - 1, 28, 23, CX + wx + 1, 33, 23, glassFn, 'glass');
    fillBox(g, CX + wx, 28, 22, CX + wx, 33, 22, ironFn, 'iron');
  }
  // Stern iron cage lantern & rudder
  buildPedestalLantern(g, CX, 45, 24, 4, brassFn, forgedFn, glassFn, glowFn);
  fillBox(g, CX - 1, 8, 19, CX + 1, 26, 23, darkTimberFn, 'timber');
  fillBox(g, CX - 1, 13, 19, CX + 1, 14, 24, forgedFn, 'forged_metal');
  fillBox(g, CX - 1, 21, 19, CX + 1, 22, 24, forgedFn, 'forged_metal');

  // 5. Starboard Boarding Gangplank forward of mainmast (full air-clear >= 1.06m!)
  const gpZCenter = 104;
  const gpHalfW = 10;
  const gpHullX = Math.round(CX + hullHalfBeam(gpZCenter, 26));
  clearBoxSafe(g, gpHullX - 5, 26, gpZCenter - gpHalfW, gpHullX + 3, 40, gpZCenter + gpHalfW);
  buildBoardingGangplank(g, gpHullX - 2, 26, 87, gpZCenter, gpHalfW, darkTimberFn, forgedFn, ropeFn, stoneFn);

  // 6. Foredeck Swivel Cannon, Boarding Grapnels, Waist Hatch, Loot Chest & Broadside Cannons
  // Stairs
  for (let s = 0; s < 10; s += 1) {
    fillBox(g, CX - 9, 25, 65 - s, CX - 4, 26 + s, 65 - s, darkTimberFn, 'timber');
    fillBox(g, CX + 4, 25, 65 - s, CX + 9, 26 + s, 65 - s, darkTimberFn, 'timber');
  }
  for (let s = 0; s < 7; s += 1) {
    fillBox(g, CX - 4, 25, 108 + s, CX + 4, 26 + s, 108 + s, darkTimberFn, 'timber');
  }
  // Helm wheel on raised quarterdeck
  buildHelmWheelAndBinnacle(g, CX, 36, 44, darkTimberFn, brassFn, glassFn, glowFn, { withBinnacle: false });
  // Rail-mounted foredeck brass & iron swivel deck cannon
  fillCylinderY(g, CX, 134, 33, 39, 1.4, forgedFn, 'forged_metal');
  fillBox(g, CX - 2, 39, 132, CX + 2, 41, 135, brassFn, 'brass');
  drawTaperedBeam6(g, [CX, 41, 130], [CX, 42, 144], 1.35, 1.0, forgedFn, 'forged_metal');
  fillBox(g, CX - 1, 41, 143, CX + 1, 43, 144, brassFn, 'brass');
  drawLine6(g, CX, 41, 130, CX, 39, 126, ironFn, 'iron', 0.95);

  // Twin iron boarding grapnels suspended on bow cheek davits
  for (const side of [-1, 1]) {
    const gx = CX + side * 12;
    fillBox(g, CX + side * 8, 36, 126, gx + side * 2, 38, 128, forgedFn, 'forged_metal');
    drawLine6(g, gx + side * 1, 36, 127, gx + side * 1, 27, 127, ropeFn, 'thatch', 0.85);
    // 4-prong forged grapnel hook
    fillBox(g, gx + side * 1, 24, 126, gx + side * 1, 27, 128, forgedFn, 'forged_metal');
    for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      drawLine6(g, gx + side * 1, 24, 127, gx + side * 1 + ox, 26, 127 + oz, forgedFn, 'forged_metal', 0.95);
    }
  }

  // Broadside cannons, grating hatch & gilded loot chest on main deck
  buildDeckCannon(g, CX - 8, 26, 72, -1, forgedFn, brassFn, darkTimberFn);
  buildDeckCannon(g, CX + 8, 26, 72, 1, forgedFn, brassFn, darkTimberFn);
  buildDeckCannon(g, CX - 8, 26, 86, -1, forgedFn, brassFn, darkTimberFn);
  // Slatted hold hatch
  fillBox(g, CX - 5, 26, 88, CX + 5, 28, 97, charredHullFn, 'timber');
  for (let gx = -3; gx <= 3; gx += 2) {
    for (let gz = 90; gz <= 95; gz += 2) {
      clearBoxSafe(g, CX + gx, 27, gz, CX + gx, 28, gz);
    }
  }
  // Iron-and-brass loot sea chest
  buildCargoCrate(g, CX - 10, 26, 62, 6, 4, 4, darkTimberFn, brassFn);
  buildRopeCoil(g, CX + 9, 26, 62, 2.8, ropeFn);

  // 7. Towering Aft-Raked Single Mainmast, Crow's-Nest, & Tattered Obsidian Mainsail
  const mzBase = 84;
  const mzTop = 74;
  const mYTop = 134;
  drawTaperedBeam6(g, [CX, 25, mzBase], [CX, mYTop, mzTop], 3.3, 1.05, darkTimberFn, 'timber');
  for (let hy = 30; hy < 92; hy += 12) {
    const mzHere = mzBase + (mzTop - mzBase) * ((hy - 25) / (mYTop - 25));
    fillCylinderY(g, CX, mzHere, hy, hy + 1, 3.3, forgedFn, 'forged_metal');
  }
  // Iron-hooped crow's-nest lookout tub + signal lantern
  const nestY = 94;
  const nestZ = Math.round(mzBase + (mzTop - mzBase) * ((nestY - 25) / (mYTop - 25)));
  buildCrowsNest(g, CX, nestY, nestZ, 6.8, charredHullFn, forgedFn, { railH: 5 });
  fillBox(g, CX - 1, nestY + 5, nestZ + 5, CX + 1, nestY + 7, nestZ + 7, glowFn, 'emissive_rune');
  fillBox(g, CX - 1, nestY + 8, nestZ + 5, CX + 1, nestY + 8, nestZ + 7, forgedFn, 'forged_metal');
  fillBox(g, CX - 1, mYTop, mzTop - 1, CX + 1, mYTop + 2, mzTop + 1, brassFn, 'brass');

  // Huge obsidian-dyed cross-yard & partially unfurled tattered sail (2-vox thick!)
  const ydY = 86;
  const ydZ = Math.round(mzBase + (mzTop - mzBase) * ((ydY - 25) / (mYTop - 25))) + 3;
  const ydHalf = 28;
  drawTaperedBeam6(g, [CX - ydHalf, ydY + 2, ydZ], [CX + ydHalf, ydY - 2, ydZ], 1.55, 1.55, darkTimberFn, 'timber');
  fillBox(g, CX - 2, ydY - 2, ydZ - 2, CX + 2, ydY + 2, ydZ + 2, forgedFn, 'forged_metal');

  // Sculpted wind-billowed tattered obsidian mainsail dropping directly from yardarm
  for (let dx = -24; dx <= 24; dx += 1) {
    const u = dx / 24;
    const yardLineY = ydY - u * 1.8;
    // Dramatic wind-torn scalloped bottom length (deeper at wings & center rip)
    const tearWave = Math.sin(u * Math.PI * 3.5) * 4.5 + Math.cos(u * Math.PI * 7) * 2.2;
    const drop = Math.max(8, Math.round(24 + tearWave - Math.abs(u) * 5));
    let prevZ = ydZ;
    for (let dy = 0; dy <= drop; dy += 1) {
      const v = dy / drop;
      const sx = CX + dx;
      const sy = Math.round(yardLineY - dy);
      const bellyZ = ydZ + Math.round(Math.sin(v * Math.PI) * 9.0 * (1 - u * u * 0.42));
      // Leave clean tattered notches only near the bottom edge so every voxel stays 6-connected!
      if (v > 0.85 && Math.abs((dx + 100) % 7) < 2) continue;
      fillBox(g, sx, sy, Math.min(prevZ, bellyZ), sx, sy, Math.max(prevZ, bellyZ) + 1, obsidianSailFn, 'fabric');
      prevZ = bellyZ;
    }
  }
  // Upper topsail yardarm furled compactly
  const topYdY = 116;
  const topYdZ = Math.round(mzBase + (mzTop - mzBase) * ((topYdY - 25) / (mYTop - 25))) + 3;
  drawTaperedBeam6(g, [CX - 16, topYdY, topYdZ], [CX + 16, topYdY, topYdZ], 1.1, 1.1, darkTimberFn, 'timber');
  for (let dx = -13; dx <= 13; dx += 1) {
    const sag = Math.round(1.4 * (1 - (dx / 13) * (dx / 13)));
    fillEllipsoid(g, CX + dx, topYdY - 2 - sag, topYdZ + 1, 1.2, 1.9, 1.8, obsidianSailFn, 'fabric');
  }

  // Long aft gaff & lower boom for sloop predator profile with diagonal masthead lifts
  drawTaperedBeam6(g, [CX, 45, mzBase], [CX, 48, 30], 1.35, 1.0, darkTimberFn, 'timber');
  drawTaperedBeam6(g, [CX, 66, mzBase - 2], [CX, 80, 32], 1.15, 0.9, darkTimberFn, 'timber');
  drawLine6(g, CX, 48, 30, CX, 120, mzTop + 1, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 80, 32, CX, 120, mzTop + 1, tarredRopeFn, 'thatch', 0.9);

  // Shrouds & stays
  const chHb = Math.round(hullHalfBeam(mzBase, hullTopY(mzBase))) + 1;
  const chY = hullTopY(mzBase) - 2;
  for (const side of [-1, 1]) {
    fillBox(g, CX + side * (chHb - 2), chY - 1, mzBase - 7, CX + side * (chHb + 1), chY, mzBase + 7, ironFn, 'iron');
    buildShroudFan(g, CX + side * chHb, chY, mzBase, CX + side * 6, nestY, nestZ, 4, 6, tarredRopeFn, 'thatch');
    buildShroudFan(g, CX + side * 6, nestY + 3, nestZ, CX + side * 1, 124, mzTop + 1, 2, 3, tarredRopeFn, 'thatch');
  }
  drawLine6(g, CX, 55, 176, CX, 96, nestZ + 2, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 46, 162, CX, 128, mzTop, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 129, mzTop, CX, 47, 26, tarredRopeFn, 'thatch', 0.9);

  // Ragged crimson-and-black corsair masthead pennant (LOD1-safe 2x2 connected!)
  for (let i = 0; i <= 22; i += 1) {
    const py = mYTop - 1 - Math.round(i * 0.2 + Math.sin(i * 0.35) * 1.1);
    const halfH = Math.max(1, Math.round(2.5 * (1 - i / 28)));
    const col = i % 5 < 2 ? crimsonSilkFn : obsidianSailFn;
    if (i > 18) {
      fillBox(g, CX, py + 1, mzTop - i, CX + 1, py + 2, mzTop - i, col, 'silk');
      fillBox(g, CX, py - 2, mzTop - i, CX + 1, py - 1, mzTop - i, col, 'silk');
    } else {
      fillBox(g, CX, py - halfH, mzTop - i, CX + 1, py + halfH, mzTop - i, col, 'silk');
    }
  }

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finishVesselHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
  });
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  MATERIAL_KEYS,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  buildGrid,
  build,
  buildVisual,
  buildAtomicBuffers,
});
