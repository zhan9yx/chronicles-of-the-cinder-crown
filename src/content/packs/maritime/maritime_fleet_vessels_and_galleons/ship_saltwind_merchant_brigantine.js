/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/ship_saltwind_merchant_brigantine.js
 * Wave 14A-2 Flagship Vessel 2/4: `ship_saltwind_merchant_brigantine`
 * (Saltwind Merchant Brigantine / 盐风自由港双桅商贸双桅帆船)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), bow oriented along +Z, stern along -Z:
 * - Full-bodied round-bellied merchant hull grounded on wharf-oak crib sleepers & ashlar
 *   ballast pads (minY = 0), honey-oak/cedar planking, ivory sheer band, crimson boot-top,
 *   heavy rub rails, hemp docking fenders, and brass hawse rings.
 * - Twin cargo hatches with slatted coaming & folded tarpaulin corner, stowed iron-banded
 *   trade crates, dry spice barrels, glazed ceramic amphora jars, and bound silk bales
 *   along midships leaving a clear walkable boarding lane.
 * - Foredeck coiled anchor capstan with 4 radial spoked capstan bars, twin catheads, and
 *   carved seabird scrollwork prow under a stout bowsprit.
 * - Raised quarterdeck with skylight deckhouse glazing, brass compass binnacle, spoked helm
 *   wheel, twin stern lanterns, and Saltwind teal-and-gold nameplate transom.
 * - Twin masts: square-rigged foremast + fore-and-aft gaff/boom mainmast bearing distinctive
 *   alternating crimson & ivory striped furled canvas sail rolls bound with dark rope gaskets.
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
  buildDryBarrel,
  buildFurledSailYard,
  buildHelmWheelAndBinnacle,
  buildPedestalLantern,
  buildRopeCoil,
  buildShroudFan,
  buildTimberCradle,
  clamp,
  clearBoxSafe,
  drawCatenary6,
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

export const entryId = 'ship_saltwind_merchant_brigantine';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';

const DIM_X = 100;
const DIM_Y = 136;
const DIM_Z = 182;
const CX = 46;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'silk',
  'thatch',
  'glaze',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '盐风自由港双桅商贸船',
  nameEn: 'Saltwind Merchant Brigantine',
  lore: '往来盐风自由港与灰港南岸的宽体双桅贸易帆船，收卷的绯红与象牙白条纹船帆辨识度极高，甲板满载货箱、彩釉双耳陶罐、丝绸捆包、绞盘缆绳与黄铜罗经箱。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'docked_merchant_brigantine',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'skylight_and_transom',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'maritime_fleet_vessels_and_galleons',
    'brigantine',
    'merchant_ship',
    'saltwind_freeports',
    'trade_vessel',
    'coastal_saltmarsh_harbor',
    'coastal_harbor',
    'coastal_dunes_littoral',
    'estuary_salt_marsh',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_saltwind_gangplank',
    role: 'enter',
    portId: 'boarding_gangplank',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.55, y: 0.25, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 1.65, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.65, y: 0.25, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_saltwind_capstan',
    role: 'interact',
    portId: 'anchor_capstan',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.1, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.1, z: 2.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.1, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_saltwind_binnacle',
    role: 'interact',
    portId: 'compass_binnacle',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.35, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.35, z: -1.95 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 2.35, z: -2.4 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'boarding_gangplank', kind: 'control', socket: 'sock_saltwind_gangplank', at: Object.freeze([1.25, 1.65, 0.0]) }),
    Object.freeze({ id: 'anchor_capstan', kind: 'control', socket: 'sock_saltwind_capstan', at: Object.freeze([-0.25, 2.1, 2.45]) }),
    Object.freeze({ id: 'compass_binnacle', kind: 'clue', socket: 'sock_saltwind_binnacle', at: Object.freeze([-0.25, 2.35, -1.95]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_cargo_main_deck`,
    minX: -1.6,
    maxX: 0.9,
    minZ: -1.75,
    maxZ: 1.65,
    topY: 1.6875,
    bottomY: 0.45,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_foredeck_capstan`,
    minX: -1.35,
    maxX: 0.65,
    minZ: 1.6,
    maxZ: 3.15,
    topY: 2.125,
    bottomY: 1.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_quarterdeck_helm`,
    minX: -1.55,
    maxX: 0.85,
    minZ: -3.75,
    maxZ: -1.7,
    topY: 2.375,
    bottomY: 1.6,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
]);

function hullHalfBeam(z, y) {
  const zStern = 26;
  const zBow = 144;
  if (z < zStern || z > zBow) return 0;
  const u = (z - zStern) / (zBow - zStern);
  // Plump, rounded cargo merchant profile
  let lon = 1.0;
  if (u < 0.25) {
    lon = 0.8 + 0.2 * smoothstep(0.0, 0.25, u);
  } else if (u > 0.68) {
    const t = (u - 0.68) / 0.32;
    lon = Math.pow(Math.max(0.0, 1.0 - t * t * 0.96), 0.62);
  }
  const maxBeam = 22.0 * lon;
  const sheer = 3.2 * Math.pow(Math.max(0, 0.34 - u) / 0.34, 1.3) + 2.8 * Math.pow(Math.max(0, u - 0.68) / 0.32, 1.3);
  const keelY = 8 + Math.max(0, (u - 0.82) / 0.18) * 5 + Math.max(0, (0.14 - u) / 0.14) * 4;
  const hy = (y - keelY) / Math.max(1, 22 + sheer);
  if (hy < 0) return 0;
  let cross;
  if (hy < 0.45) {
    cross = Math.pow(clamp(hy / 0.45, 0, 1), 0.38);
  } else {
    cross = 1.0 - clamp((hy - 0.45) / 0.85, 0, 1) * 0.1;
  }
  return maxBeam * cross;
}

function hullTopY(z) {
  const u = clamp((z - 26) / 118, 0, 1);
  if (u < 0.28) return 44; // Quarterdeck bulwark
  if (u > 0.78) return 38; // Foredeck bulwark
  return 34; // Cargo waist rail
}

function hullDeckY(z) {
  if (z < 60) return 37; // Raised quarterdeck
  if (z >= 116) return 33; // Foredeck
  return 26; // Main cargo deck
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  // Saltwind Freeports warm coastal trade palette
  const stoneFn = paint('ashlar', 0x82847e, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const ashlarFn = paint('ashlar', 0xb3a896, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.08 });
  const honeyOakFn = makeStrakeColor(0x9a6b3e, 3, 20, 17, 0.09);
  const darkCedarFn = makeStrakeColor(0x5b3b24, 3, 18, 37, 0.08);
  const crimsonBootFn = makeStrakeColor(0x8f2d28, 3, 18, 53, 0.08);
  const deckFn = makeDeckPlankColor(0xcfb184, 3, 20, 73, 0.07);
  const endgrainFn = paint('endgrain', 0xa88255, { variance: 0.09 });
  const ironFn = paint('metal', 0x3b4047, { variance: 0.08 });
  const brassFn = paint('metal', 0xd6a53a, { variance: 0.09 });
  const ivoryStripeFn = paint('silk', 0xefe6d2, { variance: 0.06 });
  const stripedSailFn = (x, y, z) => {
    const band = Math.floor(Math.abs(x - CX) / 4) & 1;
    const base = band === 0 ? 0xb43030 : 0xefe5ce;
    return shadeColorHex(base, (Math.floor(z / 2) & 1) ? 0.95 : 1.04);
  };
  const tealSilkFn = paint('silk', 0x2c7a7b, { variance: 0.09 });
  const goldSilkFn = paint('silk', 0xdba83e, { variance: 0.08 });
  const crimsonSilkFn = paint('silk', 0xb43030, { variance: 0.09 });
  const ropeFn = makeMottledColor(0xa68959, 0x7b603b, 113, 1);
  const tarredRopeFn = makeMottledColor(0x4d3c2b, 0x382b1e, 127, 1);
  const glazeBlueFn = paint('glaze', 0x3b7899, { variance: 0.1 });
  const glazeOchreFn = paint('glaze', 0xc77e38, { variance: 0.1 });
  const glassFn = paint('glaze', 0x78a5bd, { variance: 0.08 });
  const glowFn = makeMottledColor(0xffc04c, 0xffe490, 149, 1);

  // 1. Wharf-oak crib sleeper cradle & ballast pads (y = 0..1 grounded)
  const cradleStations = [40, 64, 88, 112, 132];
  const cradleHalfs = cradleStations.map((zs) => Math.max(9, hullHalfBeam(zs, 17)));
  buildTimberCradle(g, CX, cradleStations, cradleHalfs, 9, {
    stoneFn,
    ashlarFn,
    timberFn: darkCedarFn,
    endgrainFn,
    ironFn,
    keelPadHalf: 9,
    hullRiseAtStation: () => 9,
  });

  // 2. Plump round-bellied merchant hull shell & deck floors
  for (let z = 26; z <= 144; z += 1) {
    const topY = hullTopY(z);
    const u = (z - 26) / 118;
    const keelY = Math.round(8 + Math.max(0, (u - 0.82) / 0.18) * 5 + Math.max(0, (0.14 - u) / 0.14) * 4);
    const deckY = hullDeckY(z);

    fillBox(g, CX - 1, Math.max(7, keelY - 2), z, CX + 1, keelY + 2, z, darkCedarFn, 'timber');

    for (let y = keelY; y <= topY; y += 1) {
      const hb = hullHalfBeam(z, y);
      if (hb < 0.8) continue;
      const ihb = Math.round(hb);
      const thick = y <= deckY ? 3 : 2;
      const isCrimsonBoot = y <= 17;
      const isIvoryBand = y >= 27 && y <= 29;
      const isBrassTrim = y === 30 || (z < 60 && y === 39);
      const hullCol = isBrassTrim
        ? brassFn
        : isIvoryBand
          ? ivoryStripeFn
          : isCrimsonBoot
            ? crimsonBootFn
            : honeyOakFn;
      const hullMat = isBrassTrim ? 'brass' : isIvoryBand ? 'fabric' : 'timber';

      for (const side of [-1, 1]) {
        const ox = CX + side * ihb;
        const ix = CX + side * Math.max(0, ihb - thick);
        fillBox(g, Math.min(ox, ix), y, z, Math.max(ox, ix), y, z, hullCol, hullMat);
      }

      if (y === keelY || y === keelY + 1) {
        fillBox(g, CX - ihb, y, z, CX + ihb, y, z, crimsonBootFn, 'timber');
      }
      if (y === deckY || y === deckY - 1) {
        fillBox(g, CX - Math.max(1, ihb - 1), y, z, CX + Math.max(1, ihb - 1), y, z, deckFn, 'timber');
      }
      if ((z === 60 || z === 116) && y >= 26 && y <= deckY) {
        fillBox(g, CX - Math.max(1, ihb - 2), y, z, CX + Math.max(1, ihb - 2), y, z, darkCedarFn, 'timber');
      }
    }
    const capHb = Math.round(hullHalfBeam(z, topY));
    if (capHb >= 1) {
      fillBox(g, CX - capHb, topY, z, CX - capHb + 2, topY + 1, z, darkCedarFn, 'timber');
      fillBox(g, CX + capHb - 2, topY, z, CX + capHb, topY + 1, z, darkCedarFn, 'timber');
    }
  }

  // Heavy external rub-rails & hanging hemp docking fenders along sides
  for (const side of [-1, 1]) {
    for (const fz of [72, 102, 122]) {
      if (side === 1 && fz >= 78 && fz <= 98) continue;
      const fhb = Math.round(hullHalfBeam(fz, 26)) + 1;
      fillCylinderY(g, CX + side * fhb, fz, 20, 26, 1.5, ropeFn, 'thatch');
      drawLine6(g, CX + side * fhb, 26, fz, CX + side * (fhb - 2), 34, fz, ropeFn, 'thatch', 0.8);
    }
  }

  // Stempost, carved seabird scrollwork figurehead & stout bowsprit
  drawTaperedBeam6(g, [CX, 9, 142], [CX, 22, 148], 2.0, 1.7, darkCedarFn, 'timber');
  drawTaperedBeam6(g, [CX, 22, 148], [CX, 37, 152], 1.7, 1.4, darkCedarFn, 'timber');
  fillEllipsoid(g, CX, 34, 155, 2.5, 3.0, 3.0, brassFn, 'brass');
  drawLine6(g, CX, 35, 154, CX - 4, 38, 152, ivoryStripeFn, 'fabric', 0.95);
  drawLine6(g, CX, 35, 154, CX + 4, 38, 152, ivoryStripeFn, 'fabric', 0.95);
  drawTaperedBeam6(g, [CX, 34, 134], [CX, 49, 174], 2.1, 1.1, honeyOakFn, 'timber');
  buildFurledSailYard(g, CX, 41, 160, 12, 1.15, stripedSailFn, ropeFn, honeyOakFn, { ironFn, brassFn, sailR: 1.8 });

  // Stern transom, nameplate, rudder, cabin bulkhead, skylight & twin lanterns
  const sternHb = Math.round(hullHalfBeam(27, 34));
  fillBox(g, CX - sternHb, 12, 25, CX + sternHb, 46, 27, darkCedarFn, 'timber');
  fillBox(g, CX - sternHb - 1, 36, 24, CX + sternHb + 1, 38, 27, brassFn, 'brass');
  fillBox(g, CX - sternHb - 1, 45, 24, CX + sternHb + 1, 46, 27, brassFn, 'brass');
  // Recessed stern cabin windows
  for (const wx of [-9, -3, 3, 9]) {
    clearBoxSafe(g, CX + wx - 1, 30, 24, CX + wx + 1, 34, 26);
    fillBox(g, CX + wx - 1, 30, 26, CX + wx + 1, 34, 26, glowFn, 'emissive_rune');
    fillBox(g, CX + wx - 1, 30, 25, CX + wx + 1, 34, 25, glassFn, 'glass');
    fillBox(g, CX + wx, 30, 24, CX + wx, 34, 24, brassFn, 'brass');
  }
  // Stern nameplate inlaid teal silk crest panel
  fillBox(g, CX - 6, 40, 24, CX + 6, 43, 25, tealSilkFn, 'silk');
  fillBox(g, CX - 2, 41, 24, CX + 2, 42, 24, goldSilkFn, 'silk');
  // Twin stern poop lanterns
  buildPedestalLantern(g, CX - 11, 46, 26, 3, brassFn, ironFn, glassFn, glowFn);
  buildPedestalLantern(g, CX + 11, 46, 26, 3, brassFn, ironFn, glassFn, glowFn);
  // Rudder blade
  fillBox(g, CX - 1, 8, 21, CX + 1, 26, 25, darkCedarFn, 'timber');
  fillBox(g, CX - 1, 14, 21, CX + 1, 15, 26, ironFn, 'iron');
  fillBox(g, CX - 1, 21, 21, CX + 1, 22, 26, ironFn, 'iron');

  // Quarterdeck doorway & stairs from cargo deck
  for (let s = 0; s < 11; s += 1) {
    fillBox(g, CX - 12, 26, 70 - s, CX - 7, 27 + s, 70 - s, honeyOakFn, 'timber');
    fillBox(g, CX + 7, 26, 70 - s, CX + 12, 27 + s, 70 - s, honeyOakFn, 'timber');
  }
  // Foredeck stair
  for (let s = 0; s < 7; s += 1) {
    fillBox(g, CX - 4, 26, 110 + s, CX + 4, 27 + s, 110 + s, honeyOakFn, 'timber');
  }
  // Quarterdeck brass rails
  for (const [rx, z0, z1] of [[CX - 16, 29, 59], [CX + 16, 29, 59]]) {
    for (let rz = z0; rz <= z1; rz += 5) {
      fillBox(g, rx, 38, rz, rx, 43, rz, darkCedarFn, 'timber');
    }
    fillBox(g, rx, 43, z0, rx, 44, z1, brassFn, 'brass');
  }

  // 3. Starboard Boarding Gangplank (full air-clear corridor >= 1.06m!)
  const gpZCenter = 88;
  const gpHalfW = 10;
  const gpHullX = Math.round(CX + hullHalfBeam(gpZCenter, 28));
  clearBoxSafe(g, gpHullX - 5, 27, gpZCenter - gpHalfW, gpHullX + 3, 42, gpZCenter + gpHalfW);
  buildBoardingGangplank(g, gpHullX - 2, 27, 91, gpZCenter, gpHalfW, honeyOakFn, ironFn, ropeFn, stoneFn);

  // 4. Quarterdeck skylight trunk, brass compass binnacle & spoked helm wheel
  fillBox(g, CX - 6, 38, 38, CX + 6, 42, 48, darkCedarFn, 'timber');
  fillBox(g, CX - 5, 42, 39, CX + 5, 44, 47, glowFn, 'emissive_rune');
  fillBox(g, CX - 5, 43, 39, CX + 5, 44, 47, glassFn, 'glass');
  fillBox(g, CX - 6, 43, 42, CX + 6, 45, 44, brassFn, 'brass');
  fillBox(g, CX - 1, 43, 38, CX + 1, 45, 48, brassFn, 'brass');
  buildHelmWheelAndBinnacle(g, CX, 38, 51, darkCedarFn, brassFn, glassFn, glowFn, { withBinnacle: true });

  // 5. Foredeck coiled anchor capstan with 4 spoked capstan bars + catheads
  const capZ = 128;
  fillCylinderY(g, CX, capZ, 34, 36, 4.4, darkCedarFn, 'timber');
  fillCylinderY(g, CX, capZ, 36, 42, 3.0, ropeFn, 'thatch');
  fillCylinderY(g, CX, capZ, 42, 44, 3.8, brassFn, 'brass');
  fillCylinderY(g, CX, capZ, 44, 45, 2.2, darkCedarFn, 'timber');
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    drawLine6(g, CX, 43, capZ, CX + Math.cos(ang) * 8.5, 43, capZ + Math.sin(ang) * 8.5, honeyOakFn, 'timber', 0.9);
  }
  // Twin catheads & hung fluke anchors
  for (const side of [-1, 1]) {
    const ax = CX + side * 14;
    fillBox(g, CX + side * 9, 36, 134, ax + side * 3, 38, 136, darkCedarFn, 'timber');
    drawLine6(g, ax + side * 2, 36, 135, ax + side * 2, 23, 135, ironFn, 'iron', 1.0);
    drawLine6(g, ax + side * 2, 23, 135, ax + side * 2, 26, 130, ironFn, 'iron', 1.0);
    drawLine6(g, ax + side * 2, 23, 135, ax + side * 2, 26, 140, ironFn, 'iron', 1.0);
  }

  // 6. Cargo Deck Hatches & Rich Stowed Merchant Wares (clear starboard walkway preserved!)
  // Forward cargo hatch (z = 92..106)
  fillBox(g, CX - 7, 27, 92, CX + 7, 30, 105, darkCedarFn, 'timber');
  fillBox(g, CX - 5, 30, 94, CX + 5, 31, 103, ivoryStripeFn, 'fabric');
  fillBox(g, CX - 5, 31, 99, CX + 5, 31, 103, tealSilkFn, 'silk');
  // Aft cargo hatch (z = 74..85)
  fillBox(g, CX - 7, 27, 74, CX + 7, 30, 85, darkCedarFn, 'timber');
  for (let gx = -5; gx <= 5; gx += 2) {
    for (let gz = 76; gz <= 83; gz += 2) {
      clearBoxSafe(g, CX + gx, 29, gz, CX + gx, 30, gz);
    }
  }
  // Port-side stacked trade crates, dry spice barrels, glazed ceramic amphorae, silk bales
  buildCargoCrate(g, CX - 16, 27, 82, 7, 6, 7, honeyOakFn, ironFn);
  buildCargoCrate(g, CX - 15, 33, 83, 5, 5, 5, darkCedarFn, brassFn);
  buildCargoCrate(g, CX - 16, 27, 91, 6, 5, 8, honeyOakFn, ironFn);
  buildDryBarrel(g, CX - 13, 27, 75, 6, 2.3, honeyOakFn, ironFn);
  buildDryBarrel(g, CX - 12, 27, 103, 6, 2.2, darkCedarFn, ironFn);
  // Glazed ceramic trade amphora jars on deck
  for (const [ax, az, col] of [[CX + 11, 74, glazeBlueFn], [CX + 14, 76, glazeOchreFn], [CX + 10, 102, glazeOchreFn]]) {
    fillCylinderY(g, ax, az, 27, 29, 1.5, col, 'glaze');
    fillCylinderY(g, ax, az, 29, 32, 2.1, col, 'glaze');
    fillCylinderY(g, ax, az, 32, 34, 1.2, col, 'glaze');
    fillCylinderY(g, ax, az, 34, 34, 1.6, col, 'glaze');
  }
  // Bound crimson & teal silk merchant bales stacked neatly port-forward
  fillBox(g, CX - 15, 27, 106, CX - 10, 31, 111, crimsonSilkFn, 'silk');
  fillBox(g, CX - 15, 28, 106, CX - 10, 29, 111, ropeFn, 'thatch');
  fillBox(g, CX - 14, 31, 107, CX - 9, 35, 112, tealSilkFn, 'silk');
  buildRopeCoil(g, CX + 11, 27, 106, 3.0, ropeFn);

  // 7. Twin Masts with Striped Crimson/Ivory Furled Sails
  // Foremast (square-rigged trade mast, z = 112)
  const fz = 112;
  drawTaperedBeam6(g, [CX, 26, fz], [CX, 118, fz], 3.0, 1.05, honeyOakFn, 'timber');
  fillCylinderY(g, CX, fz, 26, 31, 4.0, ironFn, 'iron');
  buildCrowsNest(g, CX, 76, fz, 6.6, darkCedarFn, ironFn, { railH: 4 });
  buildFurledSailYard(g, CX, 64, fz + 3, 25, 1.6, stripedSailFn, tarredRopeFn, honeyOakFn, { ironFn, brassFn, sailR: 3.1 });
  buildFurledSailYard(g, CX, 95, fz + 3, 19, 1.25, stripedSailFn, tarredRopeFn, honeyOakFn, { ironFn, brassFn, sailR: 2.5 });
  fillBox(g, CX - 1, 118, fz - 1, CX + 1, 120, fz + 1, brassFn, 'brass');

  // Mainmast (brigantine tall gaff/boom mainmast, z = 64)
  const mz = 64;
  drawTaperedBeam6(g, [CX, 26, mz], [CX, 127, mz], 3.2, 1.05, honeyOakFn, 'timber');
  fillCylinderY(g, CX, mz, 26, 31, 4.2, ironFn, 'iron');
  buildCrowsNest(g, CX, 80, mz, 7.0, darkCedarFn, ironFn, { railH: 4 });
  buildFurledSailYard(g, CX, 101, mz + 3, 21, 1.35, stripedSailFn, tarredRopeFn, honeyOakFn, { ironFn, brassFn, sailR: 2.65 });
  // Sweeping fore-and-aft main boom & angled gaff carrying striped furled sail
  drawTaperedBeam6(g, [CX, 48, mz], [CX, 50, 32], 1.45, 1.05, honeyOakFn, 'timber');
  drawTaperedBeam6(g, [CX, 72, mz], [CX, 88, 34], 1.25, 0.95, honeyOakFn, 'timber');
  drawCatenary6(g, [CX, 51, mz - 2], [CX, 52, 34], -1.6, stripedSailFn, 'fabric', 2.25, 14);
  drawLine6(g, CX, 50, 32, CX, 114, mz, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 88, 34, CX, 114, mz, tarredRopeFn, 'thatch', 0.9);
  fillBox(g, CX - 1, 127, mz - 1, CX + 1, 129, mz + 1, brassFn, 'brass');

  // Shrouds & ratlines for both masts
  for (const [mzz, mTop, nY, nR] of [[fz, 118, 76, 6.6], [mz, 127, 80, 7.0]]) {
    const chHb = Math.round(hullHalfBeam(mzz, hullTopY(mzz))) + 1;
    const chY = hullTopY(mzz) - 2;
    for (const side of [-1, 1]) {
      fillBox(g, CX + side * (chHb - 2), chY - 1, mzz - 7, CX + side * (chHb + 1), chY, mzz + 7, darkCedarFn, 'timber');
      buildShroudFan(g, CX + side * chHb, chY, mzz, CX + side * Math.round(nR - 1), nY, mzz, 4, 6, tarredRopeFn, 'thatch');
      buildShroudFan(g, CX + side * Math.round(nR - 1), nY + 2, mzz, CX + side * 1, Math.min(mTop - 6, nY + 28), mzz, 2, 3, tarredRopeFn, 'thatch');
    }
  }

  // Forestays, inter-mast stays, backstays & Saltwind teal-gold pennants
  drawLine6(g, CX, 47, 170, CX, 78, fz, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 41, 158, CX, 112, fz, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 110, fz, CX, 82, mz, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 120, mz, CX, 46, 28, tarredRopeFn, 'thatch', 0.9);

  for (const [pz0, py0, len, colA, colB] of [
    [mz, 126, 19, tealSilkFn, goldSilkFn],
    [fz, 117, 13, crimsonSilkFn, goldSilkFn],
  ]) {
    for (let i = 0; i <= len; i += 1) {
      const py = py0 - Math.round(i * 0.2 + Math.sin(i * 0.45) * 1.2);
      const halfH = Math.max(0, Math.round(2.1 * (1 - i / (len + 4))));
      fillBox(g, CX, py - halfH, pz0 - i, CX + 1, py + halfH, pz0 - i, i < 6 ? colB : colA, 'silk');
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
