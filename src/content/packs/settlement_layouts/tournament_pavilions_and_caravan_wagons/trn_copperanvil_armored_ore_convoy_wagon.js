/**
 * @file src/content/packs/settlement_layouts/tournament_pavilions_and_caravan_wagons/trn_copperanvil_armored_ore_convoy_wagon.js
 * Copperanvil Armored Ore Convoy Wagon (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (4.60m W x 5.20m H x 7.20m D -> 92 x 104 x 144 vox):
 * - Terracotta canyon gravel convoy bed with twin wheel ruts & stone wheel chocks
 * - Four broad spoked forged-iron dwarven wheels with brass hub bolts & leaf springs
 * - Heavy riveted iron-and-oak armored chassis with sloped front cowcatcher & twin headlamp beacons (`emissive_rune`)
 * - Open vaulted armored cargo ribs revealing locked mithril bullion strongboxes & copper ore bins
 * - Stepped iron-ribbed rear loading ramp (>= 1.35m clear width, 1.40m probed!) & rear gate beacons
 * - Tall stepped brass exhaust chimney stack rising cleanly to 5.20m height
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawSpokedWheelYZ,
  finishTournamentHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './tournament_helpers.js';

export const entryId = 'trn_copperanvil_armored_ore_convoy_wagon';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox clear stepped loading ramp & armored vault aisle
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'sand',
  'iron',
  'forged_metal',
  'brass',
  'metal',
  'fabric',
  'glaze',
  'emissive_rune',
]);

// Unobstructed stepped loading ramp & open vaulted cargo aisle along Z across x in [36..63] (cx = 50 -> -14..+13 = 28 vox = 1.40m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 27,
  xMinOff: -14,
  xMaxOff: 13,
  minClearHeightVox: 36, // y = 28..63 (1.80m clear headroom under vaulted armored ribs!)
  zMinOff: -36, // z = 40..66 (inside open vaulted armored cargo hold past rear gate)
  zMaxOff: -10,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_ore_wagon_loading_ramp',
    kind: 'stair_ramp',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.9, y: 0.1, z: -3.5 }, max: { x: 0.9, y: 1.35, z: -1.9 } }),
    topY: 1.35,
  }),
  Object.freeze({
    id: 'span_ore_wagon_vault_aisle',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.7, y: 1.35, z: -1.9 }, max: { x: 0.7, y: 1.35, z: 1.3 } }),
    topY: 1.35,
  }),
  Object.freeze({
    id: 'span_ore_wagon_driver_deck',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.3, y: 1.45, z: 1.3 }, max: { x: 1.3, y: 1.45, z: 2.3 } }),
    topY: 1.45,
  }),
]);

function drawStrongbox(g, x0, y0, z0, x1, y1, z1, ironFn, brassFn, mithrilFn) {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onX = x === x0 || x === x1;
        const onY = y === y0 || y === y1;
        const onZ = z === z0 || z === z1;
        const edge = (onX ? 1 : 0) + (onY ? 1 : 0) + (onZ ? 1 : 0);
        if (edge >= 2) {
          g.set(x, y, z, brassFn(x, y, z), 'brass');
        } else if (y === y1 - 1 && !onX && !onZ) {
          g.set(x, y, z, mithrilFn(x, y, z), 'metal');
        } else {
          g.set(x, y, z, ironFn(x, y, z), 'iron');
        }
      }
    }
  }
  // Stacked bright mithril bullion ingot bar resting proud on the locked chest lid!
  const mx = Math.floor((x0 + x1) / 2);
  const mz = Math.floor((z0 + z1) / 2);
  g.box(mx - 2, y1 + 1, mz - 3, mx + 2, y1 + 2, mz - 1, mithrilFn, 'metal');
  g.box(mx - 2, y1 + 1, mz + 1, mx + 2, y1 + 2, mz + 3, mithrilFn, 'metal');
  g.box(mx - 1, y1 + 3, mz - 2, mx + 1, y1 + 4, mz + 2, mithrilFn, 'metal');
}

function buildGrid() {
  const dimX = 100;
  const dimY = 112;
  const dimZ = 152;
  const cx = 50;
  const cz = 76;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..95] = 92 vox = 4.60m, y: [0..103] = 104 vox = 5.20m, z: [4..147] = 144 vox = 7.20m
  const xMin = 4;
  const xMax = 95;
  const zMin = 4;
  const zMax = 147;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly canonical paint() presets)
  const mesaRock = (x, y, z) => {
    const layer = Math.floor(y / 2) % 3;
    const base = layer === 0 ? 0x7b452d : layer === 1 ? 0x9b5736 : 0x6e3d28;
    return y === 0 ? base : shadeColorHex(base, 0.90 + hash3(x >> 2, y, z >> 2, 801) * 0.18);
  };
  const canyonAshlar = paint('ashlar', 0xa66b48, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.08 });
  const gravelTrack = (x, y, z) => lerpColorHex(0x9a6a47, 0xb78459, hash2(x >> 3, z >> 3, 809));
  const darkOak = paint('timber', 0x4b3322, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.08 });
  const oakDeck = paint('timber', 0x61432b, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 });
  const oakEnd = (x, y, z) => lerpColorHex(0x8e6b48, 0xb89266, hash3(x, y, z, 811));
  const ironPlate = paint('metal', 0x353b44, { variance: 0.08 });
  const forgedIron = paint('metal', 0x242830, { variance: 0.075 });
  const brassCol = paint('metal', 0xd19f3a, { variance: 0.065 });
  const mithrilMetal = paint('metal', 0xb6c8d8, { variance: 0.06 });
  const oreGlaze = paint('glaze', 0xc97636, { variance: 0.09 });
  const tarpFabric = paint('silk', 0x6e5b44, { variance: 0.07 });
  const beaconGlow = (x, y, z) => {
    const p = Math.sin(x * 0.52 + y * 0.48 + z * 0.52) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0aa : p > 0.25 ? 0xffa82e : 0xdc5a18;
  };

  // ---------------------------------------------------------------------------
  // 1. Terracotta Canyon Gravel Convoy Track Apron (y = 0..1)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, mesaRock(x, 0, z), 'stone');
      const isSlab = x >= 24 && x <= 75 && z >= 12 && z <= 136 && ((Math.floor(z / 8) + Math.floor(x / 10)) & 1) === 0;
      g.set(x, 1, z, isSlab ? canyonAshlar(x, 1, z) : gravelTrack(x, 1, z), isSlab ? 'ashlar' : 'sand');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mesaRock, 'stone');

  // Corner terracotta scree rocks cradling the convoy bed
  for (const [rx, rz] of [[12, 14], [87, 14], [11, 80], [88, 78], [12, 136], [87, 136]]) {
    g.ellipsoid(rx, 2, rz, 4, 2, 4, mesaRock, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Four Broad Spoked Dwarven Iron Wheels & Suspension Axles
  // ---------------------------------------------------------------------------
  // Heavy rear wheels (center y = 16, r = 14, broad 5-vox tire halfWidth = 2 -> touches y = 2!)
  for (const wx of [16, 83]) {
    drawSpokedWheelYZ(g, wx, 16, 54, 14, {
      halfWidth: 2,
      tireThick: 2.2,
      felloeThick: 2.4,
      spokeCount: 8,
      spokeSpan: 1,
      tireFn: forgedIron,
      tireMat: 'forged_metal',
      felloeFn: ironPlate,
      felloeMat: 'iron',
      spokeFn: ironPlate,
      spokeMat: 'iron',
      hubFn: brassCol,
      hubMat: 'brass',
      studFn: brassCol,
      studMat: 'brass',
      hubR: 3.8,
      hubExtraW: 2,
    });
    // Heavy stone wheel-chocks resting flush against tire bottom!
    g.box(wx - 2, 1, 51, wx + 2, 4, 57, mesaRock, 'stone');
  }
  // Slightly smaller armored front wheels (center y = 14, r = 12, broad 5-vox tire!)
  for (const wx of [18, 81]) {
    drawSpokedWheelYZ(g, wx, 14, 106, 12, {
      halfWidth: 2,
      tireThick: 2.0,
      felloeThick: 2.2,
      spokeCount: 8,
      spokeSpan: 1,
      tireFn: forgedIron,
      tireMat: 'forged_metal',
      felloeFn: ironPlate,
      felloeMat: 'iron',
      spokeFn: ironPlate,
      spokeMat: 'iron',
      hubFn: brassCol,
      hubMat: 'brass',
      studFn: brassCol,
      studMat: 'brass',
      hubR: 3.5,
      hubExtraW: 2,
    });
    g.box(wx - 2, 1, 103, wx + 2, 4, 109, mesaRock, 'stone');
  }
  // Forged iron solid axle beams & heavy oak bolsters
  g.box(16, 14, 51, 83, 18, 57, forgedIron, 'forged_metal');
  g.box(18, 12, 103, 81, 16, 109, forgedIron, 'forged_metal');
  // Coiled dwarven leaf-spring arcs cradling the chassis above both axles
  for (const sx of [23, 75]) {
    drawBeam6(g, sx, 22, 42, sx, 17, 54, forgedIron, 'forged_metal', 1, 1, 1);
    drawBeam6(g, sx, 17, 54, sx, 22, 66, forgedIron, 'forged_metal', 1, 1, 1);
    drawBeam6(g, sx, 22, 95, sx, 15, 106, forgedIron, 'forged_metal', 1, 1, 1);
    drawBeam6(g, sx, 15, 106, sx, 22, 117, forgedIron, 'forged_metal', 1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // 3. Riveted Iron-and-Oak Armored Chassis, Front Cowcatcher & Headlamps (+Z)
  // ---------------------------------------------------------------------------
  // Heavy chassis I-beam rails (x: 20..79, z: 38..122, y = 22..27 -> floor deck y = 27)
  g.box(20, 22, 38, 79, 25, 122, forgedIron, 'forged_metal');
  g.box(20, 26, 38, 79, 27, 122, oakDeck, 'timber');
  // Brass rivet strips along lower chassis skirt
  for (let z = 40; z <= 120; z += 6) {
    g.box(19, 23, z, 20, 25, z + 1, brassCol, 'brass');
    g.box(79, 23, z, 80, 25, z + 1, brassCol, 'brass');
  }

  // Front armored dwarven driver's cab deck, chevron bull-bar & glowing headlamp beacons (+Z)
  g.box(20, 28, 104, 79, 31, 123, ironPlate, 'iron');
  g.box(22, 32, 106, 77, 39, 116, darkOak, 'timber');
  g.box(22, 40, 107, 77, 41, 115, tarpFabric, 'fabric'); // cushioned bench pad
  // Sloped riveted front armor glacis & bull-bar prow (z = 117..128)
  for (let dz = 0; dz <= 6; dz += 1) {
    const py = 40 - dz * 2;
    g.box(21, Math.max(22, py - 5), 118 + dz, 78, py, 118 + dz, forgedIron, 'forged_metal');
  }
  g.box(23, 25, 125, 76, 28, 127, brassCol, 'brass'); // riveted brass bumper bar
  // Twin heavy oak & iron hitch shafts extending to z = 147, resting on iron jack trestle!
  g.box(32, 18, 122, 35, 22, 147, darkOak, 'timber');
  g.box(64, 18, 122, 67, 22, 147, darkOak, 'timber');
  g.box(31, 18, 142, 68, 22, 147, forgedIron, 'forged_metal');
  g.box(46, 18, 142, 53, 22, 147, brassCol, 'brass');
  g.box(32, 1, 138, 35, 18, 141, forgedIron, 'forged_metal');
  g.box(64, 1, 138, 67, 18, 141, forgedIron, 'forged_metal');
  g.box(30, 1, 137, 69, 3, 142, ironPlate, 'iron');

  // Twin glowing front dwarven headlamp beacons (`emissive_rune` exposed cleanly through brass bezel!)
  for (const hx of [27, 72]) {
    g.box(hx - 4, 34, 118, hx + 4, 44, 124, forgedIron, 'forged_metal');
    // Hollow brass shroud bezel framing blazing amber core cleanly visible on +Z face!
    g.box(hx - 3, 35, 125, hx + 3, 43, 126, brassCol, 'brass');
    g.clearBox(hx - 2, 36, 125, hx + 2, 42, 126);
    g.box(hx - 2, 36, 125, hx + 2, 42, 126, beaconGlow, 'emissive_rune');
    // Subtle dark iron horizontal guard bar on outer center only (leaves luminous core vivid in LOD0 & LOD1!)
    g.box(hx - 2, 39, 126, hx + 2, 39, 126, forgedIron, 'forged_metal');
  }
  // Sloped front cowcatcher iron grate ribs
  for (let gx = 26; gx <= 73; gx += 6) {
    g.box(gx, 22, 124, gx + 1, 25, 127, ironPlate, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 4. Open Vaulted Armored Sides, Mithril Bullion Strongboxes & Ore Bins
  // ---------------------------------------------------------------------------
  // Heavy riveted half-height side armor coamings (y = 28..40) leaving wide vaulted open flanks!
  for (const sx of [20, 76]) {
    g.box(sx, 28, 38, sx + 3, 39, 103, ironPlate, 'iron');
    g.box(sx, 39, 38, sx + 3, 41, 103, oakEnd, 'endgrain');
    for (let z = 42; z <= 100; z += 12) {
      g.box(sx - (sx === 20 ? 1 : 0), 31, z, sx + (sx === 20 ? 3 : 4), 37, z + 2, brassCol, 'brass');
    }
  }
  // Solid armored front cargo bulkhead + closed arched barrel-roof lunette (z = 101..104)
  g.box(20, 28, 101, 79, 66, 104, ironPlate, 'iron');
  for (let x = 20; x <= 79; x += 1) {
    const t = (x - 49.5) / 30.0;
    const yArch = Math.round(62 + Math.sqrt(Math.max(0, 1 - t * t)) * 22);
    g.box(x, 63, 101, x, yArch, 104, forgedIron, 'forged_metal');
    if (Math.abs(x - 49.5) <= 22 && x % 6 === 0) {
      g.box(x, 64, 105, x + 1, yArch - 3, 105, ironPlate, 'iron');
    }
  }
  // Glowing recessed dwarven armored viewport slit across upper front lunette
  g.box(38, 66, 104, 61, 73, 105, brassCol, 'brass');
  g.box(40, 68, 105, 59, 71, 105, beaconGlow, 'emissive_rune');
  g.box(45, 68, 105, 46, 71, 105, forgedIron, 'forged_metal');
  g.box(53, 68, 105, 54, 71, 105, forgedIron, 'forged_metal');
  // Stepped gilded dwarven anvil emblem relief on front cab bulkhead (z = 105..106)
  g.box(40, 34, 105, 59, 54, 105, forgedIron, 'forged_metal');
  g.box(41, 35, 105, 58, 53, 105, brassCol, 'brass');
  g.box(42, 36, 105, 57, 52, 105, forgedIron, 'forged_metal');
  // Anvil silhouette in burnished brass (base -> waist -> horn + face!)
  g.box(44, 38, 106, 55, 40, 106, brassCol, 'brass');
  g.box(47, 41, 106, 52, 44, 106, brassCol, 'brass');
  g.box(43, 45, 106, 57, 48, 106, brassCol, 'brass');
  g.box(42, 46, 106, 43, 47, 106, brassCol, 'brass');
  g.box(46, 49, 105, 53, 50, 106, mithrilMetal, 'metal'); // gleaming mithril rivet bar!
  // Flanking copper/bronze vertical bulkhead pilasters + rivets
  for (const px of [24, 33, 65, 74]) {
    g.box(px, 32, 105, px + 2, 62, 105, forgedIron, 'forged_metal');
    for (let ry = 34; ry <= 60; ry += 6) {
      g.box(px + 1, ry, 106, px + 1, ry + 1, 106, brassCol, 'brass');
    }
  }

  // Arched forged-iron & brass structural vault ribs curving cleanly over cargo hold!
  const ribZList = [39, 55, 71, 87, 103];
  for (const rz of ribZList) {
    // Vertical stout iron pillars strictly outside x in [36..63]
    g.box(20, 41, rz - 1, 24, 62, rz + 2, forgedIron, 'forged_metal');
    g.box(75, 41, rz - 1, 79, 62, rz + 2, forgedIron, 'forged_metal');
    g.box(20, 56, rz - 1, 24, 58, rz + 2, brassCol, 'brass');
    g.box(75, 56, rz - 1, 79, 58, rz + 2, brassCol, 'brass');
    // Continuous curved vault arch spanning x = 20..79 at y = 62..84
    for (let x = 20; x <= 79; x += 1) {
      const t = (x - 49.5) / 30.0;
      const yArch = Math.round(62 + Math.sqrt(Math.max(0, 1 - t * t)) * 22);
      g.box(x, yArch - 2, rz - 1, x, yArch + 1, rz + 2, forgedIron, 'forged_metal');
    }
  }
  // Security iron side grilles across ONLY the upper corner arcs (keeping central flanks open to showcase bullion!)
  for (const z of [47, 63, 79, 95]) {
    g.box(21, 41, z, 22, 62, z + 1, ironPlate, 'iron');
    g.box(77, 41, z, 78, 62, z + 1, ironPlate, 'iron');
  }
  g.box(20, 52, 38, 22, 53, 103, brassCol, 'brass');
  g.box(77, 52, 38, 79, 53, 103, brassCol, 'brass');

  // Rear armored vault portal bulkhead (solid up to y=65 so brass lintel sits flush! Clear inside x:[36..63], y:[28..63]!)
  g.box(20, 28, 38, 35, 65, 41, forgedIron, 'forged_metal');
  g.box(64, 28, 38, 79, 65, 41, forgedIron, 'forged_metal');
  g.box(34, 64, 38, 65, 68, 41, brassCol, 'brass');
  // Continuous bolted iron roof gutter ledges anchoring outer barrel roof eaves (`x = 18..22` & `77..81`)
  g.box(18, 59, 36, 22, 62, 107, forgedIron, 'forged_metal');
  g.box(77, 59, 36, 81, 62, 107, forgedIron, 'forged_metal');
  // Underside cross-rib gusset beams & riveted frame brackets for deep chassis AO relief
  for (let z = 44; z <= 116; z += 12) {
    g.box(22, 19, z, 77, 22, z + 2, ironPlate, 'iron');
    g.box(20, 19, z + 1, 23, 21, z + 1, brassCol, 'brass');
    g.box(76, 19, z + 1, 79, 21, z + 1, brassCol, 'brass');
  }
  // Driver cab iron boarding step-ladder rungs along left & right flanks
  for (const sx of [18, 79]) {
    g.box(sx, 14, 114, sx + 2, 24, 116, forgedIron, 'forged_metal');
    g.box(sx - (sx === 18 ? 1 : 0), 15, 114, sx + (sx === 18 ? 2 : 3), 16, 116, brassCol, 'brass');
    g.box(sx - (sx === 18 ? 1 : 0), 20, 114, sx + (sx === 18 ? 2 : 3), 21, 116, brassCol, 'brass');
  }
  // Mounted dwarven iron pickaxe strapped flat on exterior front-right bulkhead cheek
  g.box(78, 30, 101, 80, 48, 103, darkOak, 'timber');
  g.box(78, 45, 97, 81, 47, 107, forgedIron, 'forged_metal');

  // Locked Mithril Bullion Strongboxes & Copper Ore Bins inside open vaulted sides (strictly outside x: [36..63]!)
  drawStrongbox(g, 24, 28, 72, 34, 38, 96, ironPlate, brassCol, mithrilMetal);
  drawStrongbox(g, 65, 28, 72, 75, 38, 96, ironPlate, brassCol, mithrilMetal);
  // Riveted iron ore bins piled with rich glazed copper/amber ore chunks
  for (const bx0 of [24, 65]) {
    g.box(bx0, 28, 46, bx0 + 10, 35, 66, ironPlate, 'iron');
    g.box(bx0, 35, 46, bx0 + 10, 36, 66, brassCol, 'brass');
    for (let z = 48; z <= 64; z += 4) {
      for (let x = bx0 + 2; x <= bx0 + 8; x += 3) {
        g.box(x, 36, z, x + 2, 38 + ((x + z) % 3), z + 2, oreGlaze, 'glaze');
      }
    }
  }
  // Rolled weathered canvas cargo tarps tucked up on front bulkhead brackets
  g.box(26, 56, 98, 40, 61, 100, tarpFabric, 'fabric');
  g.box(59, 56, 98, 73, 61, 100, tarpFabric, 'fabric');

  // ---------------------------------------------------------------------------
  // 5. Stepped Armored Rear Loading Ramp (-Z, 1.40m clear width!) & Gate Beacons
  // ---------------------------------------------------------------------------
  // Stepped iron-ribbed oak ramp descending from vault threshold (z=38, y=27) cleanly to road bed (z=6, y=2)
  const rampLen = 32;
  for (let dz = 0; dz <= rampLen; dz += 1) {
    const pz = 38 - dz;
    const py = Math.round(27 - (dz / rampLen) * 25);
    const stepTop = dz % 4 === 0 ? py : Math.round(27 - (Math.floor(dz / 4) * 4 / rampLen) * 25);
    g.box(30, Math.max(1, stepTop - 3), pz, 69, stepTop, pz, darkOak, 'timber');
    // Iron traction step cleats
    if (dz % 4 === 0) g.box(32, stepTop, pz, 67, stepTop, pz + 1, forgedIron, 'forged_metal');
    // Heavy riveted raised side curb rails (`x = 30..32` & `67..69`, clear inside `x = 33..66`!)
    g.box(30, stepTop + 1, pz, 32, stepTop + 4, pz, forgedIron, 'forged_metal');
    g.box(67, stepTop + 1, pz, 69, stepTop + 4, pz, forgedIron, 'forged_metal');
    if (dz % 8 === 0) {
      g.box(30, stepTop + 4, pz, 32, stepTop + 5, pz, brassCol, 'brass');
      g.box(67, stepTop + 4, pz, 69, stepTop + 5, pz, brassCol, 'brass');
    }
  }
  // Twin solid vertical ramp support props beneath mid-span (zero floating!)
  g.box(31, 1, 20, 34, 13, 23, forgedIron, 'forged_metal');
  g.box(65, 1, 20, 68, 13, 23, forgedIron, 'forged_metal');
  // Heavy taut 2x2x2 forged-brass stay-chains from rear arch shoulders to loading ramp
  drawBeam6(g, 26, 61, 39, 31, 18, 18, brassCol, 'brass', 1, 1, 1);
  drawBeam6(g, 72, 61, 39, 67, 18, 18, brassCol, 'brass', 1, 1, 1);

  // Twin rear gate amber beacon lamps mounted on the rear armored corner pillars
  for (const lx of [22, 77]) {
    g.box(lx - 2, 52, 34, lx + 2, 54, 38, brassCol, 'brass');
    g.box(lx - 1, 55, 35, lx + 1, 60, 37, beaconGlow, 'emissive_rune');
    g.box(lx - 2, 61, 34, lx + 2, 63, 38, forgedIron, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 6. Riveted Iron Barrel Roof, Beacon Cupola & Brass Exhaust Chimney (5.20m)
  // ---------------------------------------------------------------------------
  for (let z = 36; z <= 107; z += 1) {
    const isBrassBand = ((z - 36) % 16 === 0) || z <= 38 || z >= 105;
    for (let x = 18; x <= 81; x += 1) {
      const t = (x - 49.5) / 31.5;
      if (Math.abs(t) > 1.0) continue;
      const ySurf = Math.round(62 + Math.sqrt(Math.max(0, 1 - t * t)) * 23);
      for (let dy = 0; dy < 3; dy += 1) {
        const py = ySurf - dy;
        if (!g.inBounds(x, py, z)) continue;
        if (isBrassBand && dy === 0) {
          g.set(x, py, z, brassCol(x, py, z), 'brass');
        } else {
          const base = dy === 0 ? ironPlate(x, py, z) : forgedIron(x, py, z);
          g.set(x, py, z, base, dy === 0 ? 'iron' : 'forged_metal');
        }
      }
    }
  }
  // Armored ridge crest beam & dwarven brass studs
  g.box(46, 84, 36, 53, 87, 107, forgedIron, 'forged_metal');
  for (let z = 40; z <= 104; z += 8) {
    g.box(47, 88, z, 52, 89, z + 2, brassCol, 'brass');
  }

  // Tall stepped dwarven brass exhaust chimney stack rising cleanly to y = 103 (`5.20m` exact odd!)
  const chX = 63;
  const chZ = 93;
  g.box(chX - 4, 72, chZ - 4, chX + 4, 88, chZ + 4, forgedIron, 'forged_metal');
  g.box(chX - 3, 88, chZ - 3, chX + 3, 99, chZ + 3, brassCol, 'brass');
  g.box(chX - 4, 92, chZ - 4, chX + 4, 93, chZ + 4, forgedIron, 'forged_metal');
  g.box(chX - 4, 96, chZ - 4, chX + 4, 97, chZ + 4, forgedIron, 'forged_metal');
  // Stepped flared spark-arrestor crown (`y = 100..103`!)
  g.box(chX - 5, 100, chZ - 5, chX + 5, 101, chZ + 5, brassCol, 'brass');
  g.box(chX - 4, 102, chZ - 4, chX + 4, 103, chZ + 4, forgedIron, 'forged_metal');
  g.clearBox(chX - 2, 102, chZ - 2, chX + 2, 103, chZ + 2);

  // Front-left dwarven warning beacon cupola on roof front
  g.box(31, 74, 90, 39, 86, 98, forgedIron, 'forged_metal');
  g.box(32, 87, 91, 38, 88, 97, brassCol, 'brass');
  g.box(33, 89, 92, 37, 93, 96, beaconGlow, 'emissive_rune');
  g.box(32, 94, 91, 38, 95, 97, brassCol, 'brass');
  g.box(34, 96, 93, 36, 97, 95, forgedIron, 'forged_metal');

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTournamentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
