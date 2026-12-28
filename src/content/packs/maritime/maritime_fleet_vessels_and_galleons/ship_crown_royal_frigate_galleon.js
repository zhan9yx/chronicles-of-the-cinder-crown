/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/ship_crown_royal_frigate_galleon.js
 * Wave 14A-2 Flagship Vessel 1/4: `ship_crown_royal_frigate_galleon`
 * (Crown Royal Frigate Galleon / 王室联盟三桅护卫大帆船)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), bow oriented along +Z, stern along -Z:
 * - Grounded on weathered oak & ashlar drydock keel blocks with transverse poppet shores (minY = 0).
 * - Classic tumblehome carvel hull painted royal mahogany, antifouling red-brown lower band,
 *   navy sheer strake, and gilded brass wale moldings with 5 recessed gunports per broadside
 *   (skipping the starboard boarding gangplank bay cleanly).
 * - Sweeping curved headrails framing a gilded sunburst figurehead below a long diagonal bowsprit.
 * - Multi-level walkable decks (forecastle, main waist deck, stepped quarterdeck, high stern poop
 *   castle), carved gilded helm wheel, compass binnacle, ship's bell belfry, broadside cannons,
 *   coiled hemp rope reels, dry empty ship barrels, and two-tier gilded stern gallery with
 *   recessed cabin windows and 3 stern poop lanterns.
 * - Three tall stepped masts (fore, main, mizzen) with grated crow's-nest fighting tops, yards
 *   bearing sculpted furled cream canvas sails with rope gaskets, thick 6-connected ratline shrouds,
 *   forestay/backstay rigging, spanker boom/gaff, and royal blue & gold swallowtail pennant.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildBoardingGangplank,
  buildCrowsNest,
  buildDeckCannon,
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
  safeSet,
  smoothstep,
} from './vessel_helpers.js';

export const entryId = 'ship_crown_royal_frigate_galleon';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_morningstar';

const DIM_X = 98;
const DIM_Y = 148;
const DIM_Z = 200;
const CX = 46;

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
  'glass',
  'thatch',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '王室联盟三桅护卫大帆船',
  nameEn: 'Crown Royal Frigate Galleon',
  lore: '晨星王国海军舰队的标志性三桅高艉护卫大帆船，船首雕饰鎏金日芒撞饰，多层甲板配有船钟架、雕花舵轮、侧舷炮门、收卷奶油帆桁与登船舷梯。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'docked_war_frigate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 3,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'gilded_stern_gallery',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'maritime_fleet_vessels_and_galleons',
    'frigate',
    'galleon',
    'crown_alliance',
    'warship',
    'coastal_saltmarsh_harbor',
    'coastal_harbor',
    'coastal_dunes_littoral',
    'estuary_salt_marsh',
    'kingdom_morningstar',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crown_gangplank',
    role: 'enter',
    portId: 'boarding_gangplank',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.35, y: 0.25, z: 0.25 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 1.75, z: 0.25 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0.25, z: 0.25 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_crown_helm',
    role: 'interact',
    portId: 'helm_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 2.55, z: -2.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 2.55, z: -2.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 2.55, z: -1.9 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_crown_bell',
    role: 'interact',
    portId: 'ships_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.75, z: 0.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.75, z: 1.1 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.75, z: 0.7 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'boarding_gangplank', kind: 'control', socket: 'sock_crown_gangplank', at: Object.freeze([1.05, 1.75, 0.25]) }),
    Object.freeze({ id: 'helm_wheel', kind: 'control', socket: 'sock_crown_helm', at: Object.freeze([-0.45, 2.55, -2.45]) }),
    Object.freeze({ id: 'ships_bell', kind: 'clue', socket: 'sock_crown_bell', at: Object.freeze([-0.45, 1.75, 1.1]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

// Walkable decks expressed in centered world meters (synchronized after probe)
export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_waist_deck`,
    minX: -1.45,
    maxX: 0.65,
    minZ: -1.35,
    maxZ: 1.4,
    topY: 1.75,
    bottomY: 0.45,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_forecastle_deck`,
    minX: -1.3,
    maxX: 0.5,
    minZ: 1.35,
    maxZ: 2.95,
    topY: 2.375,
    bottomY: 1.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_quarterdeck`,
    minX: -1.45,
    maxX: 0.65,
    minZ: -3.45,
    maxZ: -1.3,
    topY: 2.5625,
    bottomY: 1.65,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_poop_deck`,
    minX: -1.32,
    maxX: 0.52,
    minZ: -5.05,
    maxZ: -3.35,
    topY: 3.3125,
    bottomY: 2.4,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
]);

function hullHalfBeam(z, y) {
  const zStern = 28;
  const zBow = 158;
  if (z < zStern || z > zBow) return 0;
  const u = (z - zStern) / (zBow - zStern); // 0 stern, 1 bow
  // Longitudinally rounded frigate profile: broad midships, tapered stern, sharp bow entry
  let lon = 1.0;
  if (u < 0.28) {
    lon = 0.78 + 0.22 * smoothstep(0.0, 0.28, u);
  } else if (u > 0.64) {
    const t = (u - 0.64) / 0.36;
    lon = Math.pow(Math.max(0.0, 1.0 - t * t * 0.96), 0.72);
  }
  const maxBeam = 19.5 * lon;
  // Sheer line rises at stern and bow
  const sheer = 4.0 * Math.pow(Math.max(0, 0.36 - u) / 0.36, 1.4) + 3.5 * Math.pow(Math.max(0, u - 0.66) / 0.34, 1.4);
  const keelY = 8 + Math.max(0, (u - 0.82) / 0.18) * 6 + Math.max(0, (0.14 - u) / 0.14) * 4;
  const hy = (y - keelY) / Math.max(1, 24 + sheer);
  if (hy < 0) return 0;
  // Cross section: full curved bilge widening to waterline then slight tumblehome above
  let cross;
  if (hy < 0.52) {
    cross = Math.pow(clamp(hy / 0.52, 0, 1), 0.44);
  } else {
    cross = 1.0 - clamp((hy - 0.52) / 0.72, 0, 1) * 0.14;
  }
  return maxBeam * cross;
}

function hullTopY(z) {
  const zStern = 28;
  const zBow = 158;
  const u = clamp((z - zStern) / (zBow - zStern), 0, 1);
  if (u < 0.22) return 48; // High stern castle bulwark
  if (u < 0.44) return 44; // Quarterdeck bulwark
  if (u > 0.78) return 41; // Forecastle bulwark
  return 34; // Waist bulwark
}

function hullDeckY(z) {
  if (z < 56) return 52; // Poop deck floor
  if (z < 88) return 40; // Quarterdeck floor
  if (z >= 129) return 37; // Forecastle floor
  return 27; // Main waist deck floor
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  // Curated Crown Alliance maritime palettes (valid paint() presets only!)
  const stoneFn = paint('ashlar', 0x7a7e82, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.09 });
  const ashlarFn = paint('ashlar', 0x9aa0a6, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.08 });
  const oakFn = makeStrakeColor(0x6e472c, 3, 22, 11, 0.09);
  const darkOakFn = makeStrakeColor(0x472d1c, 3, 18, 29, 0.08);
  const antiFoulFn = makeStrakeColor(0x6e2d24, 3, 20, 41, 0.09);
  const royalNavyFn = makeStrakeColor(0x213b61, 3, 18, 53, 0.08);
  const deckFn = makeDeckPlankColor(0xc2a174, 3, 20, 67, 0.07);
  const endgrainFn = paint('endgrain', 0x8f6b47, { variance: 0.09 });
  const ironFn = paint('metal', 0x353b42, { variance: 0.08 });
  const forgedFn = makeMottledColor(0x232830, 0x474f59, 89, 1);
  const brassFn = paint('metal', 0xd6a638, { variance: 0.1 });
  const sailCreamFn = paint('silk', 0xf0e6cf, { variance: 0.06 });
  const royalSilkFn = paint('silk', 0x264b82, { variance: 0.09 });
  const pennantGoldFn = paint('silk', 0xe0b545, { variance: 0.08 });
  const ropeFn = makeMottledColor(0xa68959, 0x7b603b, 131, 1);
  const tarredRopeFn = makeMottledColor(0x4f3e2c, 0x392c1f, 139, 1);
  const glassFn = paint('glaze', 0x628fa8, { variance: 0.08 });
  const glowFn = makeMottledColor(0xffbe4a, 0xffe48c, 151, 1);

  // 1. Drydock timber berthing cradle & stone keel blocks (grounded y = 0..1)
  const cradleStations = [42, 66, 92, 118, 142];
  const cradleHalfs = cradleStations.map((zs) => Math.max(8, hullHalfBeam(zs, 18)));
  buildTimberCradle(g, CX, cradleStations, cradleHalfs, 9, {
    stoneFn,
    ashlarFn,
    timberFn: darkOakFn,
    endgrainFn,
    ironFn,
    keelPadHalf: 8,
    hullRiseAtStation: () => 9,
  });

  // 2. Sculpted carvel tumblehome hull shell & internal deck floors
  for (let z = 28; z <= 158; z += 1) {
    const topY = hullTopY(z);
    const u = (z - 28) / 130;
    const keelY = Math.round(8 + Math.max(0, (u - 0.82) / 0.18) * 6 + Math.max(0, (0.14 - u) / 0.14) * 4);
    const deckY = hullDeckY(z);

    // Keel spine runs along centerline
    fillBox(g, CX - 1, Math.max(7, keelY - 2), z, CX + 1, keelY + 2, z, darkOakFn, 'timber');

    for (let y = keelY; y <= topY; y += 1) {
      const hb = hullHalfBeam(z, y);
      if (hb < 0.8) continue;
      const ihb = Math.round(hb);
      const thickness = y <= deckY ? 3 : 2;
      const isWaterlineBand = y <= 17;
      const isRoyalStrake = (y >= 29 && y <= 33) || (z < 56 && y >= 43 && y <= 46);
      const isGoldWale = y === 14 || y === 18 || y === 28 || y === 34 || (z < 56 && (y === 41 || y === 47));
      const hullCol = isGoldWale
        ? brassFn
        : isWaterlineBand
          ? antiFoulFn
          : isRoyalStrake
            ? royalNavyFn
            : oakFn;
      const hullMat = isGoldWale ? 'brass' : 'timber';

      for (let side = -1; side <= 1; side += 2) {
        const outerX = CX + side * ihb;
        const innerX = CX + side * Math.max(0, ihb - thickness);
        fillBox(g, Math.min(outerX, innerX), y, z, Math.max(outerX, innerX), y, z, hullCol, hullMat);
      }

      // Close lower hull bottom floor cleanly beneath deck so zero under-hull voids
      if (y === keelY || y === keelY + 1) {
        fillBox(g, CX - ihb, y, z, CX + ihb, y, z, antiFoulFn, 'timber');
      }
      // Solid deck planking spanning hull interior
      if (y === deckY || y === deckY - 1) {
        fillBox(g, CX - Math.max(1, ihb - 1), y, z, CX + Math.max(1, ihb - 1), y, z, deckFn, 'timber');
      }
      // Solid internal bulkhead floor closures under raised quarterdeck/poop/forecastle
      if ((z === 56 || z === 88 || z === 129) && y >= 27 && y <= deckY) {
        fillBox(g, CX - Math.max(1, ihb - 2), y, z, CX + Math.max(1, ihb - 2), y, z, darkOakFn, 'timber');
      }
    }
    // Cap gunwale top rail in dark oak / brass
    const capHb = Math.round(hullHalfBeam(z, topY));
    if (capHb >= 1) {
      fillBox(g, CX - capHb, topY, z, CX - capHb + 2, topY + 1, z, darkOakFn, 'timber');
      fillBox(g, CX + capHb - 2, topY, z, CX + capHb, topY + 1, z, darkOakFn, 'timber');
    }
  }

  // Stempost curved cutwater prow
  drawTaperedBeam6(g, [CX, 9, 155], [CX, 24, 162], 2.0, 1.8, darkOakFn, 'timber');
  drawTaperedBeam6(g, [CX, 24, 162], [CX, 40, 166], 1.8, 1.5, darkOakFn, 'timber');

  // Solid recessed cabin chamber under high stern poop deck (z = 28..56, y = 40..52)
  for (let z = 28; z <= 56; z += 1) {
    const hb = Math.round(hullHalfBeam(z, 46));
    if (hb < 3) continue;
    fillBox(g, CX - hb, 40, z, CX - hb + 2, 52, z, royalNavyFn, 'timber');
    fillBox(g, CX + hb - 2, 40, z, CX + hb, 52, z, royalNavyFn, 'timber');
    fillBox(g, CX - hb, 51, z, CX + hb, 52, z, deckFn, 'timber');
  }
  // Ornate high stern transom & two-tier gilded gallery (z = 26..29)
  const sternHb = Math.round(hullHalfBeam(29, 36));
  fillBox(g, CX - sternHb, 12, 27, CX + sternHb, 27, 29, darkOakFn, 'timber');
  fillBox(g, CX - sternHb, 27, 26, CX + sternHb, 56, 29, royalNavyFn, 'timber');
  // Gilded transom pilasters & horizontal cornice galleries
  for (const gy of [28, 39, 49, 56]) {
    fillBox(g, CX - sternHb - 1, gy, 25, CX + sternHb + 1, gy + 1, 29, brassFn, 'brass');
  }
  // Stern arched taffrail crown
  for (let dx = -sternHb; dx <= sternHb; dx += 1) {
    const archH = Math.round(4.5 * Math.cos((dx / Math.max(1, sternHb)) * Math.PI * 0.5));
    fillBox(g, CX + dx, 56, 26, CX + dx, 57 + archH, 29, royalNavyFn, 'timber');
    fillBox(g, CX + dx, 57 + archH, 25, CX + dx, 58 + archH, 29, brassFn, 'brass');
  }
  // Recessed stern cabin gallery windows (2 tiers, 5 glazed bays each)
  for (const tierY of [31, 42]) {
    for (const wxOff of [-10, -5, 0, 5, 10]) {
      clearBoxSafe(g, CX + wxOff - 1, tierY, 25, CX + wxOff + 1, tierY + 5, 27);
      fillBox(g, CX + wxOff - 1, tierY, 28, CX + wxOff + 1, tierY + 5, 28, glowFn, 'emissive_rune');
      fillBox(g, CX + wxOff - 1, tierY, 27, CX + wxOff + 1, tierY + 5, 27, glassFn, 'glass');
      fillBox(g, CX + wxOff, tierY, 26, CX + wxOff, tierY + 5, 26, brassFn, 'brass');
      fillBox(g, CX + wxOff - 1, tierY + 2, 26, CX + wxOff + 1, tierY + 2, 26, brassFn, 'brass');
    }
  }
  // Twin quarter-gallery projecting gilded stern balconies
  for (const side of [-1, 1]) {
    const qx = CX + side * (sternHb + 1);
    fillBox(g, qx - 1, 30, 29, qx + 1, 49, 39, royalNavyFn, 'timber');
    fillBox(g, qx - 1, 29, 28, qx + 1, 30, 40, brassFn, 'brass');
    fillBox(g, qx - 1, 49, 28, qx + 1, 50, 40, brassFn, 'brass');
    fillBox(g, qx + side, 33, 32, qx + side, 37, 36, glassFn, 'glass');
    fillBox(g, qx, 33, 32, qx, 37, 36, glowFn, 'emissive_rune');
    fillBox(g, qx + side, 42, 32, qx + side, 46, 36, glassFn, 'glass');
    fillBox(g, qx, 42, 32, qx, 46, 36, glowFn, 'emissive_rune');
  }
  // Three iconic gilded stern poop lanterns
  buildPedestalLantern(g, CX, 61, 27, 4, brassFn, ironFn, glassFn, glowFn);
  buildPedestalLantern(g, CX - 10, 58, 27, 3, brassFn, ironFn, glassFn, glowFn);
  buildPedestalLantern(g, CX + 10, 58, 27, 3, brassFn, ironFn, glassFn, glowFn);
  // Stern ensign staff & royal banner
  drawTaperedBeam6(g, [CX, 57, 29], [CX, 74, 21], 1.1, 0.95, darkOakFn, 'timber');
  for (let i = 0; i <= 14; i += 1) {
    const pz = 21 - i;
    const py = 72 - Math.round(i * 0.25 + Math.sin(i * 0.55) * 1.2);
    const col = Math.abs(i - 6) < 2 ? pennantGoldFn : royalSilkFn;
    fillBox(g, CX, py - 3, pz, CX + 1, py + 2, pz, col, 'silk');
  }

  // Stern rudder blade attached to keel & sternpost
  fillBox(g, CX - 1, 8, 23, CX + 1, 26, 27, darkOakFn, 'timber');
  for (const ry of [12, 18, 24]) {
    fillBox(g, CX - 1, ry, 23, CX + 1, ry + 1, 28, ironFn, 'iron');
  }

  // Quarterdeck arched cabin bulkhead doorway facing waist deck (+Z at z = 56 & z = 88)
  clearBoxSafe(g, CX - 4, 41, 55, CX + 4, 50, 59);
  fillBox(g, CX - 5, 41, 55, CX - 4, 51, 58, brassFn, 'brass');
  fillBox(g, CX + 4, 41, 55, CX + 5, 51, 58, brassFn, 'brass');
  fillBox(g, CX - 5, 51, 55, CX + 5, 52, 58, brassFn, 'brass');
  fillBox(g, CX - 3, 41, 54, CX + 3, 49, 54, darkOakFn, 'timber');
  // Twin glowing bulkhead flanking windows on quarterdeck cabin front
  for (const sx of [-9, 9]) {
    fillBox(g, CX + sx - 2, 44, 56, CX + sx + 2, 48, 56, glassFn, 'glass');
    fillBox(g, CX + sx - 1, 45, 55, CX + sx + 1, 47, 55, glowFn, 'emissive_rune');
  }

  // 3. Recessed timber gunports with lifted lids & projecting cannon muzzles
  const gunZList = [66, 80, 96, 126, 140];
  for (const gz of gunZList) {
    const portHb = Math.round(hullHalfBeam(gz, 22));
    for (const side of [-1, 1]) {
      // Skip starboard waist port near boarding gangplank notch
      if (side === 1 && gz >= 100 && gz <= 122) continue;
      const ox = CX + side * portHb;
      const x0 = Math.min(ox - side * 4, ox + side);
      const x1 = Math.max(ox - side * 4, ox + side);
      clearBoxSafe(g, x0, 21, gz - 2, x1, 25, gz + 2);
      // Hinged lifted gunport lid angled out above port
      fillBox(g, ox + side, 26, gz - 2, ox + side * 3, 27, gz + 2, royalNavyFn, 'timber');
      fillBox(g, ox + side, 26, gz - 1, ox + side * 2, 26, gz - 1, ironFn, 'iron');
      fillBox(g, ox + side, 26, gz + 1, ox + side * 2, 26, gz + 1, ironFn, 'iron');
      // Grounded gunport sill carriage block & cannon muzzle jutting through port
      fillBox(g, Math.min(ox - side * 4, ox + side), 20, gz - 2, Math.max(ox - side * 4, ox + side), 21, gz + 2, darkOakFn, 'timber');
      fillBox(g, ox - side * 3, 22, gz - 1, ox + side * 4, 24, gz + 1, ironFn, 'iron');
      fillBox(g, ox + side * 4, 22, gz - 1, ox + side * 4, 24, gz + 1, brassFn, 'brass');
    }
  }

  // 4. Stepped boarding gangplank notch on starboard waist (full air-clear >= 1.06m!)
  const gpZCenter = 112;
  const gpHalfW = 10; // 21 vox center-to-center; 17+ vox (1.0625m) air-clear inside rope radius!
  const gpHullX = Math.round(CX + hullHalfBeam(gpZCenter, 29));
  clearBoxSafe(g, gpHullX - 5, 28, gpZCenter - gpHalfW, gpHullX + 3, 46, gpZCenter + gpHalfW);
  buildBoardingGangplank(g, gpHullX - 2, 28, 89, gpZCenter, gpHalfW, oakFn, ironFn, ropeFn, stoneFn);

  // 5. Companionway stairs connecting waist deck -> quarterdeck & waist -> forecastle
  for (let s = 0; s < 13; s += 1) {
    // Twin stairs up to quarterdeck (z = 99 -> 87, y = 28 -> 40)
    fillBox(g, CX - 11, 27, 99 - s, CX - 6, 28 + s, 99 - s, oakFn, 'timber');
    fillBox(g, CX + 6, 27, 99 - s, CX + 11, 28 + s, 99 - s, oakFn, 'timber');
  }
  for (let s = 0; s < 10; s += 1) {
    // Center stair up to forecastle (z = 120 -> 129, y = 28 -> 37)
    fillBox(g, CX - 4, 27, 120 + s, CX + 4, 28 + s, 120 + s, oakFn, 'timber');
  }
  // Poop deck stair up from quarterdeck (z = 63 -> 55, y = 41 -> 52)
  for (let s = 0; s < 11; s += 1) {
    fillBox(g, CX - 10, 40, 64 - s, CX - 6, 41 + s, 64 - s, oakFn, 'timber');
    fillBox(g, CX + 6, 40, 64 - s, CX + 10, 41 + s, 64 - s, oakFn, 'timber');
  }
  // Quarterdeck & poop deck brass balustrade rails
  for (const [rx, z0, z1, yDeck] of [
    [CX - 14, 58, 87, 41],
    [CX + 14, 58, 87, 41],
    [CX - 13, 30, 55, 53],
    [CX + 13, 30, 55, 53],
  ]) {
    for (let rz = z0; rz <= z1; rz += 4) {
      fillBox(g, rx, yDeck, rz, rx, yDeck + 5, rz, darkOakFn, 'timber');
    }
    fillBox(g, rx, yDeck + 5, z0, rx, yDeck + 6, z1, brassFn, 'brass');
  }

  // 6. Deck props: helm wheel, binnacle, ship's bell belfry, hatches, cannons, barrels, ropes
  buildHelmWheelAndBinnacle(g, CX, 41, 70, darkOakFn, brassFn, glassFn, glowFn, { withBinnacle: true });
  // Waist cargo grating hatch
  fillBox(g, CX - 6, 28, 102, CX + 6, 30, 115, darkOakFn, 'timber');
  for (let gx = -4; gx <= 4; gx += 2) {
    for (let gz = 104; gz <= 113; gz += 2) {
      clearBoxSafe(g, CX + gx, 29, gz, CX + gx, 30, gz);
    }
  }
  // Ship's bell belfry forward of quarterdeck rail
  fillBox(g, CX - 4, 28, 118, CX - 3, 36, 119, darkOakFn, 'timber');
  fillBox(g, CX + 3, 28, 118, CX + 4, 36, 119, darkOakFn, 'timber');
  fillBox(g, CX - 5, 36, 117, CX + 5, 37, 120, darkOakFn, 'timber');
  fillBox(g, CX - 4, 37, 118, CX + 4, 38, 119, brassFn, 'brass');
  fillBox(g, CX - 2, 32, 117, CX + 2, 35, 120, brassFn, 'brass');
  fillBox(g, CX - 1, 31, 118, CX + 1, 31, 119, ironFn, 'iron');
  // Broadside deck carriage cannons on waist
  buildDeckCannon(g, CX - 10, 28, 108, -1, ironFn, brassFn, darkOakFn);
  buildDeckCannon(g, CX - 10, 28, 94, -1, ironFn, brassFn, darkOakFn);
  buildDeckCannon(g, CX + 10, 28, 94, 1, ironFn, brassFn, darkOakFn);
  // Forecastle capstan, anchor catheads, suspended iron fluke anchors, coiled ropes, dry barrels
  buildDryBarrel(g, CX - 12, 28, 116, 6, 2.3, oakFn, ironFn);
  buildDryBarrel(g, CX - 8, 28, 115, 6, 2.1, oakFn, ironFn);
  buildRopeCoil(g, CX - 9, 38, 142, 3.2, ropeFn);
  buildRopeCoil(g, CX + 9, 38, 142, 3.2, ropeFn);
  // Cathead beams & hung iron anchors on port & starboard bow cheeks
  for (const side of [-1, 1]) {
    const ax = CX + side * 14;
    fillBox(g, CX + side * 9, 39, 145, ax + side * 3, 41, 147, darkOakFn, 'timber');
    drawLine6(g, ax + side * 2, 39, 146, ax + side * 2, 24, 146, forgedFn, 'forged_metal', 1.0);
    // Anchor stock + curved flukes
    fillBox(g, ax + side * 2, 35, 143, ax + side * 2, 36, 149, darkOakFn, 'timber');
    drawLine6(g, ax + side * 2, 24, 146, ax + side * 2, 27, 141, forgedFn, 'forged_metal', 1.05);
    drawLine6(g, ax + side * 2, 24, 146, ax + side * 2, 27, 151, forgedFn, 'forged_metal', 1.05);
  }

  // 7. Gilded Sunburst Figurehead & Bowsprit Spar (z = 158..192)
  // Curved beakhead rails tying bowsprit base solidly to bow bulwarks
  for (const side of [-1, 1]) {
    drawCatenary6(g, [CX + side * 7, 39, 148], [CX + side * 2, 41, 168], -1.5, brassFn, 'brass', 0.95, 10);
    drawCatenary6(g, [CX + side * 5, 31, 153], [CX, 37, 167], 0.8, royalNavyFn, 'timber', 1.05, 10);
  }
  // Dramatic gilded sunburst crest medallion & radiating sun rays
  fillEllipsoid(g, CX, 38, 169, 3.2, 3.5, 2.5, brassFn, 'brass');
  fillEllipsoid(g, CX, 38, 171, 1.8, 2.0, 1.2, glowFn, 'emissive_rune');
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = CX + Math.cos(ang) * 6.0;
    const ry = 38 + Math.sin(ang) * 6.0;
    drawLine6(g, CX, 38, 168, rx, ry, 170, brassFn, 'brass', 0.9);
  }
  // Long diagonal bowsprit spar, dolphin striker, & spritsail yard
  drawTaperedBeam6(g, [CX, 39, 146], [CX, 57, 191], 2.0, 1.05, oakFn, 'timber');
  drawLine6(g, CX, 42, 167, CX, 32, 170, forgedFn, 'forged_metal', 0.95);
  buildFurledSailYard(g, CX, 47, 175, 13, 1.2, sailCreamFn, ropeFn, oakFn, { ironFn, brassFn, sailR: 1.75 });

  // 8. Three Stepped Masts, Crow's-Nests, Furled Cream Canvas Yards, & Rigging
  const masts = [
    {
      name: 'fore',
      z: 134,
      yBase: 27,
      yTop: 112,
      rBase: 2.8,
      nestY: 74,
      nestR: 6.2,
      yards: [
        { y: 63, halfSpan: 22, sparR: 1.5, sailR: 2.9 },
        { y: 92, halfSpan: 17, sparR: 1.2, sailR: 2.4 },
      ],
    },
    {
      name: 'main',
      z: 92,
      yBase: 27,
      yTop: 136,
      rBase: 3.3,
      nestY: 82,
      nestR: 7.4,
      yards: [
        { y: 67, halfSpan: 29, sparR: 1.75, sailR: 3.2 },
        { y: 98, halfSpan: 23, sparR: 1.35, sailR: 2.6 },
        { y: 120, halfSpan: 15, sparR: 1.05, sailR: 2.0 },
      ],
    },
    {
      name: 'mizzen',
      z: 56,
      yBase: 40,
      yTop: 106,
      rBase: 2.4,
      nestY: 74,
      nestR: 5.0,
      yards: [
        { y: 90, halfSpan: 14, sparR: 1.05, sailR: 1.9 },
      ],
    },
  ];

  for (const m of masts) {
    // Solid stepped mast trunk with iron mast hoops
    drawTaperedBeam6(g, [CX, m.yBase, m.z], [CX, m.yTop, m.z], m.rBase, 1.05, oakFn, 'timber');
    fillCylinderY(g, CX, m.z, m.yBase, m.yBase + 4, m.rBase + 1.0, ironFn, 'iron');
    for (let hy = m.yBase + 12; hy < m.nestY; hy += 12) {
      fillCylinderY(g, CX, m.z, hy, hy + 1, m.rBase - 0.15, ironFn, 'iron');
    }
    buildCrowsNest(g, CX, m.nestY, m.z, m.nestR, darkOakFn, ironFn, { railH: 4 });
    // Brass masthead truck cap
    fillBox(g, CX - 1, m.yTop, m.z - 1, CX + 1, m.yTop + 2, m.z + 1, brassFn, 'brass');
    // Furled cream canvas yards attached front of mast
    for (const yd of m.yards) {
      buildFurledSailYard(g, CX, yd.y, m.z + 3, yd.halfSpan, yd.sparR, sailCreamFn, tarredRopeFn, oakFn, {
        ironFn,
        brassFn,
        sailR: yd.sailR,
      });
    }
    // Shroud fans from hull chainwales up to fighting top
    const chainHb = Math.round(hullHalfBeam(m.z, hullTopY(m.z))) + 1;
    const chainY = hullTopY(m.z) - 2;
    for (const side of [-1, 1]) {
      fillBox(g, CX + side * (chainHb - 2), chainY - 1, m.z - 7, CX + side * (chainHb + 1), chainY, m.z + 7, darkOakFn, 'timber');
      buildShroudFan(
        g,
        CX + side * chainHb,
        chainY,
        m.z,
        CX + side * Math.round(m.nestR - 1),
        m.nestY,
        m.z,
        4,
        6,
        tarredRopeFn,
        'thatch'
      );
      // Upper topmast shrouds from nest rim to upper mast collar
      buildShroudFan(
        g,
        CX + side * Math.round(m.nestR - 1),
        m.nestY + 2,
        m.z,
        CX + side * 1,
        Math.min(m.yTop - 6, m.nestY + 28),
        m.z,
        2,
        3,
        tarredRopeFn,
        'thatch'
      );
    }
  }

  // Mizzen spanker boom & angled gaff spar with furled sail drape
  drawTaperedBeam6(g, [CX, 57, 56], [CX, 59, 32], 1.25, 0.95, oakFn, 'timber');
  drawTaperedBeam6(g, [CX, 72, 56], [CX, 84, 34], 1.15, 0.9, oakFn, 'timber');
  drawCatenary6(g, [CX, 70, 54], [CX, 60, 34], 2.2, sailCreamFn, 'fabric', 1.65, 12);
  drawLine6(g, CX, 59, 32, CX, 102, 56, tarredRopeFn, 'thatch', 0.85);
  drawLine6(g, CX, 84, 34, CX, 102, 56, tarredRopeFn, 'thatch', 0.85);

  // Standing forestays, inter-mast stays, and main backstay
  drawLine6(g, CX, 55, 187, CX, 76, 134, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 46, 173, CX, 108, 134, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 104, 134, CX, 82, 92, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 128, 92, CX, 76, 56, tarredRopeFn, 'thatch', 0.9);
  drawLine6(g, CX, 102, 56, CX, 57, 29, tarredRopeFn, 'thatch', 0.9);

  // Mainmast towering royal blue & gold swallowtail pennant (2-vox thick!)
  for (let i = 0; i <= 20; i += 1) {
    const pz = 92 - i;
    const py = 135 - Math.round(i * 0.2 + Math.sin(i * 0.42) * 1.4);
    const halfH = Math.max(0, Math.round(2.4 * (1 - i / 24)));
    const col = i < 6 ? pennantGoldFn : royalSilkFn;
    if (i > 16) {
      fillBox(g, CX, py + halfH, pz, CX + 1, py + halfH + 1, pz, col, 'silk');
      fillBox(g, CX, py - halfH - 1, pz, CX + 1, py - halfH, pz, col, 'silk');
    } else {
      fillBox(g, CX, py - halfH, pz, CX + 1, py + halfH, pz, col, 'silk');
    }
  }
  // Foremast & mizzen gold masthead streamers
  for (const [mz, my, len] of [[134, 111, 13], [56, 105, 12]]) {
    for (let i = 0; i <= len; i += 1) {
      const py = my - Math.round(Math.sin(i * 0.55) * 1.0 + i * 0.16);
      fillBox(g, CX, py - 1, mz - i, CX + 1, py + 1, mz - i, pennantGoldFn, 'silk');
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
