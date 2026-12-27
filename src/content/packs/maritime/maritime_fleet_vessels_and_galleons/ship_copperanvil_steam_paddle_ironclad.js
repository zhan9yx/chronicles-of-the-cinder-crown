/**
 * @file src/content/packs/maritime/maritime_fleet_vessels_and_galleons/ship_copperanvil_steam_paddle_ironclad.js
 * Wave 14A-2 Flagship Vessel 4/4: `ship_copperanvil_steam_paddle_ironclad`
 * (Copperanvil Steam Paddle Ironclad / 铜砧联邦明轮铁甲蒸汽舰)
 *
 * Sculpted at VS = 0.0625m (16 vox/m), bow oriented along +Z, stern along -Z:
 * - Grounded on dressed granite & oak river drydock keel cradle blocks (minY = 0).
 * - Broad low-profile sloped glacis armored hull riveted with iron & bronze belt strakes,
 *   heavy oak rub-rails, blunt bronze-capped barge ram prow, recessed stern rudder, and
 *   forward armored casemate gun embrasures.
 * - Twin iconic open-side arched bronze-and-iron sponson housings cradling massive spoked
 *   timber-and-iron paddlewheels with bolted oak float blades tied solidly into hull beams.
 * - Central riveted boiler deckhouse with bronze-rimmed portholes glowing warm amber inside,
 *   twin tall fluted cast-iron smokestacks ringed with bronze bands & sawtooth spark-arrestor
 *   crowns, cross-braces, and taut 6-connected guy wires.
 * - Elevated octagonal armored pilot wheelhouse with recessed observation slits, brass steam
 *   whistle, roof searchlight beacon, stern coal bunker hatch heaped with dry anthracite coal,
 *   cargo crane davit, and wide iron-cleated boarding gangplank.
 *
 * Pure JS, zero three imports, zero fallback matte, zero static fluids, zero emoji/middots.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  buildBoardingGangplank,
  buildDryBarrel,
  buildPedestalLantern,
  buildRopeCoil,
  buildTimberCradle,
  clamp,
  clearBoxSafe,
  drawLine6,
  drawTaperedBeam6,
  fillBox,
  fillCylinderX,
  fillCylinderY,
  fillEllipsoid,
  finishVesselHandle,
  makeDeckPlankColor,
  makeMottledColor,
  makeStrakeColor,
  smoothstep,
} from './vessel_helpers.js';

export const entryId = 'ship_copperanvil_steam_paddle_ironclad';
export const VOXEL_SIZE = VOXEL_SIZE_METERS;
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';

const DIM_X = 122;
const DIM_Y = 116;
const DIM_Z = 184;
const CX = 54;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'tile',
  'glass',
  'emissive_rune',
  'fabric',
  'thatch',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧联邦明轮铁甲蒸汽舰',
  nameEn: 'Copperanvil Steam Paddle Ironclad',
  lore: '铜砧联邦内河与深港重型铆接明轮铁甲舰，宽体斜面装甲舷侧挂装巨型木铁明轮，配备双联沟槽烟囱、八角装甲驾驶舱、煤仓舱口与重型登船跳板。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'docked_steam_ironclad',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: true,
  windowStyle: 'armored_slits_and_portholes',
  biomeIds: Object.freeze(['deepwell_salt_karst_darkriver', 'coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'maritime_fleet_vessels_and_galleons',
    'ironclad',
    'paddlewheel',
    'steamship',
    'copperanvil_holds',
    'deepwell_salt_karst_darkriver',
    'coastal_saltmarsh_harbor',
    'coastal_dunes_littoral',
    'estuary_salt_marsh',
    'commonwealth_copperanvil',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ironclad_gangplank',
    role: 'enter',
    portId: 'boarding_gangplank',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.2, y: 0.25, z: -2.65 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 1.75, z: -2.65 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.3, y: 0.25, z: -2.65 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_ironclad_coal',
    role: 'interact',
    portId: 'coal_bunker_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.8, z: -2.95 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.8, z: -3.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 1.8, z: -2.7 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ironclad_wheelhouse',
    role: 'interact',
    portId: 'pilot_wheelhouse',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 3.1, z: 1.55 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 3.1, z: 1.95 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.45, y: 3.1, z: 1.35 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'boarding_gangplank', kind: 'control', socket: 'sock_ironclad_gangplank', at: Object.freeze([1.4, 1.75, -2.65]) }),
    Object.freeze({ id: 'coal_bunker_hatch', kind: 'clue', socket: 'sock_ironclad_coal', at: Object.freeze([-0.45, 1.8, -3.3]) }),
    Object.freeze({ id: 'pilot_wheelhouse', kind: 'control', socket: 'sock_ironclad_wheelhouse', at: Object.freeze([-0.45, 3.1, 1.95]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_aft_coal_deck`,
    minX: -1.75,
    maxX: 0.95,
    minZ: -4.25,
    maxZ: -1.9,
    topY: 1.8125,
    bottomY: 0.45,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'iron',
  }),
  Object.freeze({
    id: `span_${entryId}_fore_armored_deck`,
    minX: -1.55,
    maxX: 0.75,
    minZ: 2.35,
    maxZ: 3.95,
    topY: 1.875,
    bottomY: 0.5,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'iron',
  }),
  Object.freeze({
    id: `span_${entryId}_boiler_roof_walkway`,
    minX: -1.5,
    maxX: 0.7,
    minZ: -1.85,
    maxZ: 2.35,
    topY: 3.125,
    bottomY: 1.8,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'iron',
  }),
]);

function hullHalfBeam(z, y) {
  const zStern = 24;
  const zBow = 158;
  if (z < zStern || z > zBow) return 0;
  const u = (z - zStern) / (zBow - zStern);
  // Broad rectangular river ironclad with sloped armored bow & rounded stern
  let lon = 1.0;
  if (u < 0.16) {
    lon = 0.78 + 0.22 * smoothstep(0.0, 0.16, u);
  } else if (u > 0.76) {
    const t = (u - 0.76) / 0.24;
    lon = Math.pow(Math.max(0.0, 1.0 - t * t * 0.92), 0.55);
  }
  const maxBeam = 24.0 * lon;
  const keelY = 8;
  const hy = (y - keelY) / 22;
  if (hy < 0) return 0;
  // Flat bottom + sloped glacis armor tumblehome above waterline
  if (hy < 0.28) return maxBeam * (0.78 + 0.22 * (hy / 0.28));
  if (hy < 0.6) return maxBeam;
  return maxBeam * (1.0 - clamp((hy - 0.6) / 0.55, 0, 1) * 0.16);
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE });

  // Copperanvil Holds riveted bronze, dark ironclad steel & kiln-red boilerhouse palette
  const stoneFn = paint('ashlar', 0x62666b, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const ashlarFn = paint('ashlar', 0x8d9299, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.08 });
  const coalFn = makeMottledColor(0x1b1d22, 0x33373f, 23, 0);
  const armorIronFn = paint('metal', 0x424852, { variance: 0.09 });
  const darkIronFn = makeMottledColor(0x262a30, 0x3c414a, 47, 1);
  const bronzeFn = paint('metal', 0xb87638, { variance: 0.1 });
  const brightBrassFn = paint('metal', 0xd9a742, { variance: 0.08 });
  const oakFn = makeStrakeColor(0x6b4528, 3, 20, 61, 0.09);
  const paddleOakFn = makeDeckPlankColor(0x8a5832, 2, 16, 79, 0.08);
  const endgrainFn = paint('endgrain', 0x7d5738, { variance: 0.09 });
  const tileRoofFn = paint('tile', 0x7d3b2d, { plane: 'xz', blockW: 6, courseH: 4, variance: 0.09 });
  const canvasFn = paint('silk', 0xc9b998, { variance: 0.08 });
  const ropeFn = makeMottledColor(0x8e744b, 0x685234, 127, 1);
  const glassFn = paint('glaze', 0x5c8da3, { variance: 0.08 });
  const glowFn = makeMottledColor(0xff9c34, 0xffe07a, 149, 1);

  // 1. Heavy dressed granite & oak drydock cradle (grounded y = 0..1)
  const cradleStations = [38, 64, 90, 118, 144];
  const cradleHalfs = cradleStations.map((zs) => Math.max(12, hullHalfBeam(zs, 14)));
  buildTimberCradle(g, CX, cradleStations, cradleHalfs, 9, {
    stoneFn,
    ashlarFn,
    timberFn: oakFn,
    endgrainFn,
    ironFn: darkIronFn,
    keelPadHalf: 12,
    hullRiseAtStation: () => 8,
  });

  // 2. Broad Flat-Bottom Sloped Glacis Ironclad Hull (z = 24..158, y = 8..31)
  for (let z = 24; z <= 158; z += 1) {
    const deckY = 28;
    const topY = z >= 132 || z <= 56 ? 33 : 30;
    for (let y = 8; y <= topY; y += 1) {
      const hb = hullHalfBeam(z, y);
      if (hb < 1) continue;
      const ihb = Math.round(hb);
      const isBronzeBelt = y === 17 || y === 18 || y === 27;
      const isRubRail = y === 21 || y === 22;
      const hullCol = isBronzeBelt ? bronzeFn : isRubRail ? oakFn : armorIronFn;
      const hullMat = isBronzeBelt ? 'brass' : isRubRail ? 'timber' : 'iron';

      for (const side of [-1, 1]) {
        const ox = CX + side * ihb;
        const ix = CX + side * Math.max(0, ihb - 3);
        fillBox(g, Math.min(ox, ix), y, z, Math.max(ox, ix), y, z, hullCol, hullMat);
        // Studded rivet relief bumps along straight midship bronze belt strakes
        if ((y === 18 || y === 27) && z >= 46 && z <= 126 && z % 8 === 0) {
          fillBox(g, ox + side, y, z, ox + side, y, z, brightBrassFn, 'brass');
        }
      }
      if (y === 8 || y === 9) {
        fillBox(g, CX - ihb, y, z, CX + ihb, y, z, darkIronFn, 'forged_metal');
      }
      if (y === deckY || y === deckY - 1) {
        fillBox(g, CX - Math.max(1, ihb - 1), y, z, CX + Math.max(1, ihb - 1), y, z, darkIronFn, 'iron');
      }
    }
    const capHb = Math.round(hullHalfBeam(z, topY));
    if (capHb >= 1) {
      fillBox(g, CX - capHb, topY, z, CX - capHb + 2, topY + 1, z, bronzeFn, 'brass');
      fillBox(g, CX + capHb - 2, topY, z, CX + capHb, topY + 1, z, bronzeFn, 'brass');
    }
  }
  // Solid aft & fore transverse bulkheads
  fillBox(g, CX - 19, 10, 24, CX + 19, 32, 26, armorIronFn, 'iron');
  fillBox(g, CX - 20, 28, 23, CX + 20, 30, 26, bronzeFn, 'brass');
  // Stern rudder blade
  fillBox(g, CX - 1, 8, 18, CX + 1, 25, 24, darkIronFn, 'forged_metal');
  fillBox(g, CX - 2, 13, 21, CX + 2, 14, 24, bronzeFn, 'brass');

  // Blunt armored bronze-capped river barge ram prow (z = 156..170)
  drawTaperedBeam6(g, [CX, 16, 152], [CX, 18, 169], 6.0, 2.2, darkIronFn, 'forged_metal');
  fillBox(g, CX - 4, 15, 164, CX + 4, 21, 169, bronzeFn, 'brass');
  fillBox(g, CX - 2, 16, 169, CX + 2, 20, 171, brightBrassFn, 'brass');
  // Twin deck anchor hawse rings & short forward crane davits
  for (const side of [-1, 1]) {
    fillBox(g, CX + side * 12, 24, 148, CX + side * 15, 27, 151, bronzeFn, 'brass');
    drawLine6(g, CX + side * 10, 29, 144, CX + side * 15, 42, 149, darkIronFn, 'forged_metal', 1.0);
    drawLine6(g, CX + side * 15, 42, 149, CX + side * 15, 28, 149, ropeFn, 'thatch', 0.85);
  }

  // 3. Twin Side Timber-and-Iron Paddlewheels & Arched Bronze Sponson Housings!
  const pwZ = 90;
  for (const side of [-1, 1]) {
    const xInner = CX + side * 23;
    const xWheel = CX + side * 32;
    const xOuter = CX + side * 41;
    // Heavy grounded sponson deck outriggers bridging hull solidly to wheel axle & arch
    fillBox(g, Math.min(xInner, xOuter), 24, pwZ - 22, Math.max(xInner, xOuter), 27, pwZ - 14, armorIronFn, 'iron');
    fillBox(g, Math.min(xInner, xOuter), 24, pwZ + 14, Math.max(xInner, xOuter), 27, pwZ + 22, armorIronFn, 'iron');
    fillBox(g, Math.min(xInner, xOuter), 25, pwZ - 21, Math.max(xInner, xOuter), 26, pwZ + 21, oakFn, 'timber');
    // Diagonal sponson braces tying underside cleanly into hull armor
    for (const bz of [pwZ - 18, pwZ + 18]) {
      drawLine6(g, xInner - side * 2, 14, bz, xOuter - side * 2, 24, bz, darkIronFn, 'forged_metal', 1.4);
    }
    // Lower iron drydock cradle crib props supporting heavy side paddlewheel sponsons solidly at y = 0..1!
    fillBox(g, xWheel - 6, 0, pwZ - 20, xWheel + 6, 1, pwZ - 14, stoneFn, 'stone');
    fillBox(g, xWheel - 5, 0, pwZ + 14, xWheel + 5, 1, pwZ + 20, stoneFn, 'stone');
    fillBox(g, xWheel - 3, 2, pwZ - 18, xWheel + 3, 24, pwZ - 16, oakFn, 'timber');
    fillBox(g, xWheel - 3, 2, pwZ + 16, xWheel + 3, 24, pwZ + 18, oakFn, 'timber');

    // Massive horizontal iron drive axle spanning from boiler hull out to outer housing frame
    fillCylinderX(g, 26, pwZ, Math.min(xInner - side * 3, xOuter), Math.max(xInner - side * 3, xOuter), 2.4, darkIronFn, 'forged_metal');
    fillBox(g, xOuter - side, 23, pwZ - 3, xOuter + side, 29, pwZ + 3, brightBrassFn, 'brass');

    // Giant Timber-and-Iron Paddlewheel (r = 16 vox -> 2.0m diameter!)
    const pwR = 16;
    const xW0 = Math.min(xWheel - 4, xWheel + 4);
    const xW1 = Math.max(xWheel - 4, xWheel + 4);
    for (let a = 0; a < 48; a += 1) {
      const ang = (a / 48) * Math.PI * 2;
      const py = Math.round(26 + Math.sin(ang) * pwR);
      const pz = Math.round(pwZ + Math.cos(ang) * pwR);
      if (py >= 10) {
        fillBox(g, xWheel - 4, py, pz, xWheel - 3, py + 1, pz + 1, darkIronFn, 'forged_metal');
        fillBox(g, xWheel + 3, py, pz, xWheel + 4, py + 1, pz + 1, darkIronFn, 'forged_metal');
      }
    }
    // 10 radial wheel spokes & bolted oak float paddle blades
    for (let s = 0; s < 10; s += 1) {
      const ang = (s / 10) * Math.PI * 2;
      const sy = Math.round(26 + Math.sin(ang) * pwR);
      const sz = Math.round(pwZ + Math.cos(ang) * pwR);
      drawLine6(g, xWheel - 3, 26, pwZ, xWheel - 3, sy, sz, darkIronFn, 'forged_metal', 0.95);
      drawLine6(g, xWheel + 3, 26, pwZ, xWheel + 3, sy, sz, darkIronFn, 'forged_metal', 0.95);
      // Bolted timber paddle float blade spanning full wheel width
      const by = Math.round(26 + Math.sin(ang) * (pwR - 1));
      const bz = Math.round(pwZ + Math.cos(ang) * (pwR - 1));
      fillBox(g, xW0, by - 1, bz - 1, xW1, by + 1, bz + 1, paddleOakFn, 'timber');
      fillBox(g, xW0, by, bz, xW1, by, bz, bronzeFn, 'brass');
    }

    // Open-side Arched Bronze-and-Iron Splash-Guard Paddlebox Housing
    for (let a = 0; a <= 36; a += 1) {
      const ang = (a / 36) * Math.PI; // Top semicircle arch
      const ay = Math.round(26 + Math.sin(ang) * (pwR + 4));
      const az = Math.round(pwZ + Math.cos(ang) * (pwR + 4));
      fillBox(g, Math.min(xInner, xOuter), ay, az - 1, Math.max(xInner, xOuter), ay + 2, az + 1, armorIronFn, 'iron');
      fillBox(g, xOuter, ay, az - 1, xOuter + side, ay + 2, az + 1, bronzeFn, 'brass');
      fillBox(g, Math.min(xInner, xOuter), ay + 2, az, Math.max(xInner, xOuter), ay + 2, az, tileRoofFn, 'tile');
    }
    // Outer horizontal arch tie-beams flanking hub (keeps wheel face proudly visible!)
    fillBox(g, xOuter - side, 25, pwZ - 20, xOuter + side, 28, pwZ + 20, bronzeFn, 'brass');
    fillBox(g, xOuter, 26, pwZ - 19, xOuter, 27, pwZ + 19, brightBrassFn, 'brass');
  }

  // 4. Riveted Boiler Deck Casemate & Glowing Bronze-Rimmed Portholes (z = 56..132, y = 29..49)
  for (let z = 56; z <= 132; z += 1) {
    for (let y = 29; y <= 49; y += 1) {
      const inset = Math.round(Math.max(0, y - 34) * 0.25);
      const cw = 21 - inset;
      const isBand = y === 31 || y === 40 || y === 48;
      const wallCol = isBand ? bronzeFn : armorIronFn;
      const wallMat = isBand ? 'brass' : 'iron';
      fillBox(g, CX - cw, y, z, CX - cw + 2, y, z, wallCol, wallMat);
      fillBox(g, CX + cw - 2, y, z, CX + cw, y, z, wallCol, wallMat);
      if (z === 56 || z === 132) {
        fillBox(g, CX - cw, y, z, CX + cw, y, z, wallCol, wallMat);
      }
      if (y === 48 || y === 49) {
        fillBox(g, CX - cw, y, z, CX + cw, y, z, tileRoofFn, 'tile');
      }
    }
  }
  // Forward armored gun embrasure turret dome on foredeck (z = 136..148)
  fillCylinderY(g, CX, 141, 29, 37, 7.5, darkIronFn, 'forged_metal');
  fillCylinderY(g, CX, 141, 37, 39, 6.2, bronzeFn, 'brass');
  drawTaperedBeam6(g, [CX - 3, 33, 145], [CX - 3, 34, 162], 1.65, 1.25, darkIronFn, 'forged_metal');
  drawTaperedBeam6(g, [CX + 3, 33, 145], [CX + 3, 34, 162], 1.65, 1.25, darkIronFn, 'forged_metal');
  fillBox(g, CX - 4, 33, 161, CX - 2, 35, 162, brightBrassFn, 'brass');
  fillBox(g, CX + 2, 33, 161, CX + 4, 35, 162, brightBrassFn, 'brass');

  // Bronze-rimmed round boiler portholes along port & starboard casemate walls
  for (const pz of [66, 114, 124]) {
    for (const side of [-1, 1]) {
      const px = CX + side * 19;
      fillBox(g, px - side * 2, 36, pz - 2, px + side * 1, 41, pz + 2, bronzeFn, 'brass');
      clearBoxSafe(g, px - side, 37, pz - 1, px + side, 40, pz + 1);
      fillBox(g, px - side * 2, 37, pz - 1, px - side * 2, 40, pz + 1, glowFn, 'emissive_rune');
      fillBox(g, px, 37, pz - 1, px, 40, pz + 1, glassFn, 'glass');
    }
  }
  // Boiler roof safety rail
  for (const [rx, z0, z1] of [[CX - 16, 58, 128], [CX + 16, 58, 128]]) {
    for (let rz = z0; rz <= z1; rz += 6) {
      fillBox(g, rx, 50, rz, rx, 55, rz, darkIronFn, 'forged_metal');
    }
    fillBox(g, rx, 55, z0, rx, 56, z1, bronzeFn, 'brass');
  }

  // 5. Dual Fluted Smokestacks with Bronze Expansion Bands & Spark-Arrestor Crowns!
  for (const sz of [76, 100]) {
    const rOuter = 5.4;
    fillCylinderY(g, CX, sz, 48, 54, rOuter + 1.2, bronzeFn, 'brass');
    for (let y = 55; y <= 104; y += 1) {
      const isBand = y === 68 || y === 82 || y === 94;
      fillCylinderY(g, CX, sz, y, y, isBand ? rOuter + 0.7 : rOuter, isBand ? bronzeFn : darkIronFn, isBand ? 'brass' : 'forged_metal', rOuter - 1.5);
      // Fluted vertical ribs around funnel circumference
      if (!isBand && y % 1 === 0) {
        for (const [fx, fz] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, -4], [-4, 4], [4, 4]]) {
          fillBox(g, CX + fx, y, sz + fz, CX + fx, y, sz + fz, armorIronFn, 'iron');
        }
      }
    }
    // Beveled flared brass spark-arrestor crown seated solidly on funnel rim
    fillCylinderY(g, CX, sz, 100, 102, rOuter + 0.9, bronzeFn, 'brass', rOuter - 1.4);
    fillCylinderY(g, CX, sz, 102, 104, rOuter + 1.6, brightBrassFn, 'brass', rOuter - 1.4);
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const cx2 = Math.round(CX + Math.cos(ang) * (rOuter + 0.6));
      const cz2 = Math.round(sz + Math.sin(ang) * (rOuter + 0.6));
      fillBox(g, cx2, 103, cz2, cx2, 105, cz2, bronzeFn, 'brass');
    }
    // Guy wires down to boiler deckhouse roof
    for (const side of [-1, 1]) {
      drawLine6(g, CX + side * 5, 92, sz, CX + side * 16, 50, sz, darkIronFn, 'forged_metal', 0.85);
    }
  }
  // Cross-brace steel struts joining twin smokestacks + brass steam whistle pipe
  fillBox(g, CX - 2, 74, 81, CX + 2, 76, 95, bronzeFn, 'brass');
  fillBox(g, CX - 2, 92, 81, CX + 2, 94, 95, darkIronFn, 'forged_metal');
  drawLine6(g, CX + 6, 49, 105, CX + 6, 68, 105, brightBrassFn, 'brass', 0.9);

  // 6. Elevated Octagonal Armored Pilot Wheelhouse (z = 112..132, y = 49..72)
  const whZ = 120;
  fillCylinderY(g, CX, whZ, 49, 66, 9.2, armorIronFn, 'iron');
  fillCylinderY(g, CX, whZ, 50, 52, 9.6, bronzeFn, 'brass');
  fillCylinderY(g, CX, whZ, 64, 66, 9.8, bronzeFn, 'brass');
  // Recessed glowing armored pilot observation slits all around front half
  for (let angDeg = -75; angDeg <= 75; angDeg += 30) {
    const rad = (angDeg * Math.PI) / 180;
    const vx = Math.round(CX + Math.sin(rad) * 9.0);
    const vz = Math.round(whZ + Math.cos(rad) * 9.0);
    fillBox(g, vx - 1, 57, vz - 1, vx + 1, 61, vz + 1, glassFn, 'glass');
    fillBox(g, Math.round(CX + Math.sin(rad) * 7.5), 58, Math.round(whZ + Math.cos(rad) * 7.5), Math.round(CX + Math.sin(rad) * 7.5), 60, Math.round(whZ + Math.cos(rad) * 7.5), glowFn, 'emissive_rune');
  }
  // Sloped cupola roof & brass searchlight beacon
  fillCylinderY(g, CX, whZ, 67, 68, 10.4, tileRoofFn, 'tile');
  fillCylinderY(g, CX, whZ, 69, 71, 6.5, darkIronFn, 'forged_metal');
  buildPedestalLantern(g, CX, 71, whZ + 3, 2, brightBrassFn, darkIronFn, glassFn, glowFn);
  // Rear wheelhouse copper banner pennant
  fillBox(g, CX - 1, 71, whZ - 4, CX + 1, 86, whZ - 3, darkIronFn, 'forged_metal');
  for (let i = 0; i <= 14; i += 1) {
    const py = 85 - Math.round(i * 0.2 + Math.sin(i * 0.5) * 1.0);
    fillBox(g, CX, py - 2, whZ - 4 - i, CX + 1, py + 2, whZ - 4 - i, i < 5 ? brightBrassFn : canvasFn, 'fabric');
  }

  // 7. Aft Deck Coal Bunker Hatch (dry faceted coal chunks!), Crane Davit & Gangplank
  // Starboard aft boarding gangplank (full air-clear corridor >= 1.06m!)
  const gpZCenter = 48;
  const gpHalfW = 10;
  const gpHullX = Math.round(CX + hullHalfBeam(gpZCenter, 30));
  clearBoxSafe(g, gpHullX - 5, 29, gpZCenter - gpHalfW, gpHullX + 3, 44, gpZCenter + gpHalfW);
  buildBoardingGangplank(g, gpHullX - 2, 29, 109, gpZCenter, gpHalfW, oakFn, darkIronFn, ropeFn, stoneFn);

  // Heavy iron-rimmed coal bunker hatch piled with dry anthracite coal chunks (ZERO fluids!)
  fillBox(g, CX - 9, 29, 34, CX + 9, 33, 50, darkIronFn, 'forged_metal');
  fillBox(g, CX - 8, 33, 35, CX + 8, 34, 49, bronzeFn, 'brass');
  fillEllipsoid(g, CX, 33, 42, 7.2, 4.2, 6.2, coalFn, 'stone');
  fillEllipsoid(g, CX - 3, 35, 40, 3.8, 3.0, 3.5, coalFn, 'stone');
  fillEllipsoid(g, CX + 3, 35, 44, 3.5, 2.8, 3.2, coalFn, 'stone');
  // Coiled mooring rope & dry oak oil-free utility barrels on aft deck
  buildRopeCoil(g, CX - 14, 29, 34, 3.2, ropeFn);
  buildDryBarrel(g, CX - 15, 29, 44, 6, 2.3, oakFn, darkIronFn);
  buildDryBarrel(g, CX - 13, 29, 50, 5, 2.0, oakFn, darkIronFn);
  // Stern cargo crane davit + warm deck lantern
  drawTaperedBeam6(g, [CX + 13, 29, 33], [CX + 13, 48, 33], 1.5, 1.2, darkIronFn, 'forged_metal');
  drawLine6(g, CX + 13, 48, 33, CX + 2, 44, 40, darkIronFn, 'forged_metal', 1.0);
  drawLine6(g, CX + 2, 44, 40, CX + 2, 37, 40, ropeFn, 'thatch', 0.85);
  buildPedestalLantern(g, CX - 12, 29, 28, 6, brightBrassFn, darkIronFn, glassFn, glowFn);

  // Access ladders up onto boiler deck roof
  for (const side of [-1, 1]) {
    drawLine6(g, CX + side * 12, 29, 52, CX + side * 12, 50, 57, darkIronFn, 'forged_metal', 0.95);
    drawLine6(g, CX + side * 16, 29, 52, CX + side * 16, 50, 57, darkIronFn, 'forged_metal', 0.95);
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
