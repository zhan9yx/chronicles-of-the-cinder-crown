/**
 * @file src/content/packs/buildings_civic/signal_beacons_and_border_towers/bcn_coastal_fogbell_reef_tower.js
 * Coastal Fog-Bell Reef Tower (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 8.80m H x 5.40m D -> 108 x 176 x 108 vox):
 * - Dry sea-weathered limestone tide-reef plinth with salt-crusted lower boulders, moss tufts,
 *   and heavy oak mooring bollards (ZERO static water pre-baked anywhere!)
 * - Timber boat-landing stairs projecting forward with oak pilings grounded at y=0, endgrain
 *   cut caps, and walkable SurfaceSpan stair/landing treads rising cleanly to the entry sill
 * - Open arched limestone portal (1.20m unobstructed clear width x 2.00m height) into a
 *   hollow lit vestibule flanked by nautical iron/brass ship lanterns
 * - Soaring tapered octagonal reef beacon banded in alternating weathered white and deep
 *   maritime navy stucco, framed by limestone stringcourses, circular brass portholes,
 *   recessed lancet stair-slits, iron tension hoops, and navy/crimson alert pennants
 * - Corbeled octagonal gallery deck with cantilevered oak-and-iron fog-bell gantry framing a
 *   large flared tarnished bronze fog-bell (clapper firmly anchored internally, rawPruned === 0)
 * - Blazing amber Fresnel lantern storm-glass cupola with helical brass astragal mullions,
 *   oxidized verdigris dome (`brass`), vented smoke-ball, and compass finial peaking at 8.80m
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
  clearOctPrism,
  drawBeam6,
  drawHangingBanner,
  drawLancetWindow,
  drawLine6,
  drawPortholeWindow,
  drawWallSconce,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishBeaconHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
  tintHeight,
} from './beacon_helpers.js';

export const entryId = 'bcn_coastal_fogbell_reef_tower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.2; // 24 vox unobstructed portal (X = 44..67)
export const DOOR_CLEAR_HEIGHT_M = 2.0; // 40 vox unobstructed height (Y = 12..51)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'brass',
  'iron',
  'glass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

export const ALERT_ESCALATION = Object.freeze({
  channel: 'fogbell_and_fresnel_lantern',
  states: Object.freeze({
    quiet_watch: 'Steady amber Fresnel sweep, silent bell cradle',
    caution: 'Slow double-toll fog bell, shuttered warm lantern pulses',
    high_alert: 'Rapid bronze bell cadence, bright flared Fresnel beam',
    crisis_signal: 'Continuous alarm toll, crimson-amber storm shutter flash',
  }),
});

function buildGrid() {
  // Occupied exact even..odd bounds: X = 2..109 (108 = 5.40m), Y = 0..175 (176 = 8.80m), Z = 2..109 (108 = 5.40m)
  const g = new VoxelCraftGrid(112, 180, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 109;
  const zMin = 2;
  const zMax = 109;
  const cx = 56;
  const cz = 56;
  const tcz = 50; // Tower shaft center set slightly back for projecting boat-landing & bell gable

  // Material painters (strictly valid paint() presets + dressedBlockColor + canonical semantic keys)
  const reefStone = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: y < 8 ? 0x56605a : 0x747b76,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x3b423f,
      variation: 0.09,
      seed: 5101,
    });
    const salt = y >= 5 && y <= 13 && hash2(x >> 2, y, 5107) > 0.68;
    return salt ? lerpColorHex(base, 0xc9ceca, 0.42) : tintHeight(base, y, 0, 26, 0.80, 1.06);
  };
  const reefTop = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x828983,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x4c534e,
    variation: 0.08,
    seed: 5113,
  });
  const limestoneAshlar = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xb6b2a6,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x6f6c64,
      variation: 0.07,
      seed: 5119,
    }),
    y, 12, 134, 0.86, 1.05
  );
  const limestoneDeck = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa6a49a,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x64625b,
    variation: 0.07,
    seed: 5129,
  });
  const whiteStucco = paint('plaster', 0xdcd9cf, { plane: 'xy', variance: 0.07 });
  const navyStucco = paint('plaster', 0x223b5c, { plane: 'xy', variance: 0.08 });
  const shipOak = paint('timber', 0x5c422c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const dockOakXZ = paint('timber', 0x6b4d34, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 18, variance: 0.08 });
  const oakEndgrain = paint('endgrain', 0x8f6c47, { variance: 0.08 });
  const slateTile = paint('tile', 0x2b3a4a, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const brassBright = (x, y, z) => lerpColorHex(0x9b722e, 0xd8b154, (Math.sin((x + y + z) * 0.25) * 0.5 + 0.5) * 0.65 + 0.22);
  // Tarnished bronze bell & oxidized verdigris cupola authored on canonical 'brass'
  const bellBronze = (x, y, z) => {
    const patina = hash3(x >> 2, y >> 2, z >> 2, 5147);
    const band = Math.sin(y * 0.55) * 0.5 + 0.5;
    return patina > 0.74
      ? lerpColorHex(0x4d8a78, 0x82b8a4, band)
      : lerpColorHex(0x7c5c2e, 0xd4a44a, band * 0.78 + 0.18);
  };
  const verdigrisDome = (x, y, z) => {
    const h = hash3(x >> 2, y >> 2, z >> 2, 5153);
    const seam = Math.cos(Math.atan2(z - tcz, x - cx) * 8) > 0.80 ? 0.84 : 1.04;
    return shadeColorHex(lerpColorHex(0x3a7d72, 0x7cc8b7, h * 0.75 + 0.15), seam);
  };
  const ironFn = paint('metal', 0x282f38, { variance: 0.06 });
  const stormGlass = (x, y, z) => lerpColorHex(0xaad0dc, 0xebf5f7, hash2(x >> 1, y >> 1, 5167));
  const amberCore = (x, y, z) => lerpColorHex(0xff8e1c, 0xffe87d, hash3(x >> 1, y >> 1, z >> 1, 5171));
  const prismHot = (x, y, z) => lerpColorHex(0xffb432, 0xfff4ae, hash3(x >> 1, y >> 1, z >> 1, 5179));
  const navyCloth = (x, y, z) => shadeColorHex(0x183459, hash3(x >> 2, y >> 2, z >> 2, 5189) > 0.5 ? 1.09 : 0.90);
  const crimsonCloth = (x, y, z) => shadeColorHex(0xa02832, hash3(x >> 2, y >> 2, z >> 2, 5197) > 0.5 ? 1.09 : 0.90);
  const ivoryStripe = makeToneNoise(0xcfcab9, 0xe6e2d5, 5209, 1);
  const seaMoss = makeToneNoise(0x355c3c, 0x628a58, 5227, 1);

  // 1) Stepped Dry Limestone Tide-Reef Foundation (Y = 0..11, ZERO static water!)
  for (let y = 0; y <= 11; y += 1) {
    const r = y < 4 ? 48 : y < 8 ? 43 : 38;
    fillOctPrism(g, cx, tcz, y, y, r, y === 11 ? reefTop : reefStone, 'stone');
  }
  // Irregular stepped reef boulders clutching the dry base corners
  for (const [bx, bz, rx, rz, h] of [
    [18, 22, 11, 10, 10],
    [94, 24, 10, 11, 9],
    [16, 68, 9, 12, 8],
    [96, 66, 10, 11, 9],
    [34, 14, 12, 9, 8],
    [78, 14, 11, 9, 7],
    [26, 86, 8, 8, 7],
    [86, 86, 8, 8, 7],
  ]) {
    fillEllipsoid(g, bx, Math.floor(h * 0.45), bz, rx, h * 0.72, rz, reefStone, 'stone');
    fillBox(g, bx - 2, 0, bz - 2, bx + 2, 2, bz + 2, reefStone, 'stone');
  }
  // Ground-pin exact even..odd outer bounds (X=2..109, Z=2..109) blended inside jagged reef rock shelves
  for (const [rx, rz, wx, wz, h] of [
    [9, 56, 7, 10, 6], [102, 56, 7, 10, 7], [56, 9, 11, 7, 6],
  ]) {
    fillEllipsoid(g, rx, 2, rz, wx, h * 0.7, wz, reefStone, 'stone');
    fillBox(g, rx - 3, 0, rz - 3, rx + 3, 2, rz + 3, reefStone, 'stone');
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, reefStone, 'stone');
  // Reef sea-moss / salt-thrift pockets on dry stone ledges
  for (const [mx, my, mz, mr] of [
    [20, 9, 26, 4.5],
    [92, 8, 28, 4.2],
    [20, 7, 68, 3.8],
    [92, 8, 66, 4.0],
    [36, 12, 18, 3.6],
    [76, 12, 18, 3.6],
  ]) {
    fillEllipsoid(g, mx, my, mz, mr, 1.8, mr, seaMoss, 'foliage');
  }
  // Iron mooring bollards on outer reef shoulders
  for (const [bx, bz] of [[24, 92], [88, 92], [18, 52], [94, 52]]) {
    fillBox(g, bx - 1, 0, bz - 1, bx + 2, 10, bz + 2, shipOak, 'timber');
    fillBox(g, bx - 1, 11, bz - 1, bx + 2, 11, bz + 2, oakEndgrain, 'endgrain');
    fillBox(g, bx - 2, 8, bz - 2, bx + 3, 9, bz + 3, ironFn, 'iron');
  }

  // 2) Projecting Timber Boat-Landing Steps (+Z, z = 82..109, rising cleanly y = 0..11)
  // Support pilings grounded straight down to y = 0 with endgrain caps above rail height
  for (const px of [38, 74]) {
    for (const pz of [88, 97, 106]) {
      const topY = pz === 106 ? 11 : pz === 97 ? 15 : 19;
      fillBox(g, px - 1, 0, pz - 1, px + 1, topY - 1, pz + 1, shipOak, 'timber');
      fillBox(g, px - 1, topY, pz - 1, px + 1, topY, pz + 1, oakEndgrain, 'endgrain');
      fillBox(g, px - 1, 6, pz - 1, px + 1, 7, pz + 1, ironFn, 'iron');
    }
    // Sloped rope/timber stair handrail beams spanning pilings
    drawBeam6(g, px, 18, 86, px, 11, 105, shipOak, 'timber', 1, 1, 1);
  }
  // Solid oak boat-landing tread flights (28 vox wide = 1.40m comfortable stair width)
  const stepFlights = [
    { z0: 102, z1: 109, yTop: 2 },
    { z0: 96, z1: 102, yTop: 5 },
    { z0: 90, z1: 96, yTop: 8 },
    { z0: 80, z1: 90, yTop: 11 },
  ];
  for (const fl of stepFlights) {
    fillBox(g, cx - 16, 0, fl.z0, cx + 15, fl.yTop - 1, fl.z1, reefStone, 'stone');
    fillBox(g, cx - 16, fl.yTop, fl.z0, cx + 15, fl.yTop, fl.z1, dockOakXZ, 'timber');
    fillBox(g, cx - 16, fl.yTop, fl.z1, cx + 15, fl.yTop, fl.z1, oakEndgrain, 'endgrain');
  }
  // Iron tie cleats along pier edges
  for (const side of [-1, 1]) {
    fillBox(g, cx + side * 14, 12, 85, cx + side * 15, 13, 89, ironFn, 'iron');
  }

  // 3) Soaring Tapered Octagonal Banded Reef Beacon Tower (Y = 12..114)
  // Hollow core so portal opens into a genuine stone-lined vestibule!
  for (let y = 12; y <= 114; y += 1) {
    const t = (y - 12) / 102;
    const batter = y < 28 ? Math.pow((28 - y) / 16, 1.35) * 6.0 : 0;
    const outerR = 30.5 - t * 9.5 + batter;
    const innerR = y < 56 ? outerR - 7.5 : outerR - 6.0;

    let colFn = limestoneAshlar;
    let mat = 'ashlar';
    if (y >= 24 && y < 40) { colFn = whiteStucco; mat = 'plaster'; }
    else if (y >= 40 && y < 56) { colFn = navyStucco; mat = 'plaster'; }
    else if (y >= 56 && y < 74) { colFn = whiteStucco; mat = 'plaster'; }
    else if (y >= 74 && y < 90) { colFn = navyStucco; mat = 'plaster'; }
    else if (y >= 90 && y < 106) { colFn = whiteStucco; mat = 'plaster'; }
    else if (y >= 106 && y < 112) { colFn = navyStucco; mat = 'plaster'; }

    // Dressed limestone stringcourse moldings separating stucco bands
    const isBand = y === 23 || y === 40 || y === 56 || y === 73 || y === 90 || y === 106;
    if (isBand) {
      fillOctPrism(g, cx, tcz, y, y, outerR + 1.4, limestoneAshlar, 'ashlar', innerR);
    } else {
      fillOctPrism(g, cx, tcz, y, y, outerR, colFn, mat, innerR);
    }
    // Forged iron structural compression hoops wrapped cleanly around upper bands
    if (y === 39 || y === 72 || y === 105) {
      fillOctPrism(g, cx, tcz, y, y + 1, outerR + 0.9, ironFn, 'iron', outerR - 0.5);
    }
  }
  // Solid interior stone floors inside vestibule and upper tower core
  fillOctPrism(g, cx, tcz, 8, 11, 29.0, limestoneDeck, 'ashlar');
  fillOctPrism(g, cx, tcz, 52, 54, 24.5, limestoneDeck, 'ashlar');
  // Warm amber lantern hanging inside the hollow vestibule ceiling so portal glows invitingly
  fillBox(g, cx - 1, 44, tcz + 3, cx + 1, 51, tcz + 5, ironFn, 'iron');
  fillBox(g, cx - 2, 38, tcz + 2, cx + 2, 43, tcz + 6, amberCore, 'emissive_rune');
  fillBox(g, cx - 2, 37, tcz + 2, cx + 2, 37, tcz + 6, brassBright, 'brass');
  // Interior winding stair treads visible right through open portal
  for (let i = 0; i < 6; i += 1) {
    fillBox(g, cx - 10 + i * 2, 12 + i * 2, tcz - 10, cx - 4 + i * 2, 13 + i * 2, tcz - 2, shipOak, 'timber');
  }

  // 4) Open Arched Limestone Entry Portal (+Z, exact 24 vox = 1.20m clear width X=44..67, Y=12..51)
  const archSpring = 39;
  const doorHalf = 12;
  // Projecting rusticated portal surround frame (kept strictly outside X=44..67)
  fillBox(g, cx - 18, 12, 73, cx - 13, 46, 84, limestoneAshlar, 'ashlar');
  fillBox(g, cx + 12, 12, 73, cx + 17, 46, 84, limestoneAshlar, 'ashlar');
  fillBox(g, cx - 19, 46, 73, cx + 18, 52, 85, limestoneAshlar, 'ashlar');
  // Arched portal pitched slate weather-hood
  for (let h = 0; h < 6; h += 1) {
    fillBox(g, cx - 18 + h * 2, 53 + h, 75, cx + 17 - h * 2, 53 + h, 86 - h, slateTile, 'tile');
  }
  // Carved brass anchor crest above portal lintel
  fillBox(g, cx - 1, 47, 86, cx, 52, 86, brassBright, 'brass');
  fillBox(g, cx - 4, 51, 86, cx + 3, 51, 86, brassBright, 'brass');
  fillBox(g, cx - 4, 47, 86, cx + 3, 48, 86, brassBright, 'brass');
  // Clear unobstructed rectangular-plus-arched portal cavity (X=44..67, Y=12..51, Z=62..109)
  // NOTE: verify X=44..67 gives exact 24 vox = 1.20m clear width across full door height!
  g.clearBox(44, 12, 62, 67, 51, 109);
  // Crisp stepped voussoir stone arch molding sitting STRICTLY above Y = 51!
  for (let dx = -doorHalf - 3; dx <= doorHalf + 3; dx += 1) {
    const px = cx + dx - 0.5;
    if (Math.abs(dx) > doorHalf + 1) {
      fillBox(g, Math.round(px), 44, 83, Math.round(px), 51, 85, limestoneAshlar, 'ashlar');
    }
  }
  for (let i = 0; i <= 4; i += 1) {
    fillBox(g, 42 + i, 52, 83, 44 + i, 52, 85, limestoneAshlar, 'ashlar');
    fillBox(g, 67 - i, 52, 83, 69 - i, 52, 85, limestoneAshlar, 'ashlar');
  }
  // Flanking brass-and-iron nautical ship sconces framing the portal jambs
  drawWallSconce(g, 40, 26, 84, 'z', 1, ironFn, brassBright, amberCore);
  drawWallSconce(g, 70, 26, 84, 'z', 1, ironFn, brassBright, amberCore);

  // 5) Spiral Brass Portholes, Lancet Slits & Maritime Signal Banners on Tower Shaft
  drawPortholeWindow(g, cx, 66, 75, 'z', 1, 3.8, brassBright, stormGlass, amberCore);
  drawPortholeWindow(g, cx, 84, 73, 'z', 1, 3.4, brassBright, stormGlass, amberCore);
  drawPortholeWindow(g, cx, 66, 25, 'z', -1, 3.6, brassBright, stormGlass, amberCore);
  drawPortholeWindow(g, cx, 94, 28, 'z', -1, 3.2, brassBright, stormGlass, amberCore);
  drawPortholeWindow(g, cx, 50, 82, 'x', 1, 3.6, brassBright, stormGlass, amberCore);
  drawPortholeWindow(g, cx, 80, 30, 'x', -1, 3.6, brassBright, stormGlass, amberCore);

  drawLancetWindow(g, cx, 26, 44, 20, 'z', -1, 3, limestoneAshlar, brassBright, stormGlass, amberCore, 'brass', 'glass');
  drawLancetWindow(g, cx, 60, 78, 81, 'x', 1, 3, limestoneAshlar, brassBright, stormGlass, amberCore, 'brass', 'glass');
  drawLancetWindow(g, cx, 32, 50, 27, 'x', -1, 3, limestoneAshlar, brassBright, stormGlass, amberCore, 'brass', 'glass');
  drawLancetWindow(g, cx, 88, 102, 78, 'x', 1, 2, limestoneAshlar, brassBright, stormGlass, amberCore, 'brass', 'glass');
  drawLancetWindow(g, cx, 88, 102, 34, 'x', -1, 2, limestoneAshlar, brassBright, stormGlass, amberCore, 'brass', 'glass');

  // Maritime alert swallowtail banners on iron/brass brackets (-X, +X, -Z)
  drawHangingBanner(g, tcz, 74, 80, 'x', 1, 4, 22, navyCloth, ivoryStripe, brassBright, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 74, 32, 'x', -1, 4, 22, crimsonCloth, ivoryStripe, brassBright, 'fabric', 'brass');
  drawHangingBanner(g, cx, 84, 26, 'z', -1, 4, 22, crimsonCloth, ivoryStripe, brassBright, 'fabric', 'brass');

  // 6) Projecting Corbeled Stone Gallery Deck (Y = 108..122, walkable SurfaceSpan!)
  for (let y = 108; y <= 113; y += 1) {
    const flare = (y - 107) * 2.2;
    fillOctPrism(g, cx, tcz, y, y, 21.5 + flare, limestoneAshlar, 'ashlar', 14.0);
  }
  // Radial heavy stone corbel ribs casting crisp shadow pockets beneath gallery
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 24;
    const rz = tcz + Math.sin(a) * 24;
    fillBox(g, rx - 1, 106, rz - 1, rx + 1, 112, rz + 1, limestoneAshlar, 'ashlar');
  }
  // Solid walkable gallery floor deck at Y = 114..116
  fillOctPrism(g, cx, tcz, 114, 116, 33.5, limestoneDeck, 'ashlar');
  // Forged iron & brass gallery railing balustrade around octagon (Y = 117..125)
  const ir = 35;
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const n = octNorm(dx, dz, 33.0);
      if (n < 0.94 || n > 1.02) continue;
      // Leave front fog-bell gantry alcove open for clear sightline to the bronze bell!
      if (dz > 20 && Math.abs(dx) <= 13) continue;
      fillBox(g, cx + dx, 124, tcz + dz, cx + dx, 125, tcz + dz, brassBright, 'brass');
      fillBox(g, cx + dx, 117, tcz + dz, cx + dx, 118, tcz + dz, ironFn, 'iron');
      if ((Math.abs(dx) + Math.abs(dz)) % 5 === 0) {
        fillBox(g, cx + dx, 117, tcz + dz, cx + dx, 124, tcz + dz, ironFn, 'iron');
      }
    }
  }
  // Four corner railing newel posts topped with tiny brass finials
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const nx = Math.round(cx + Math.cos(a) * 31.8);
    const nz = Math.round(tcz + Math.sin(a) * 31.8);
    fillBox(g, nx - 1, 117, nz - 1, nx + 1, 126, nz + 1, ironFn, 'iron');
    fillBox(g, nx - 1, 127, nz - 1, nx + 1, 128, nz + 1, brassBright, 'brass');
  }

  // 7) Iconic Cantilevered Fog-Bell Timber Gantry & Tarnished Bronze Bell (+Z Gallery Projection!)
  // Heavy braced oak platform projecting smoothly from Z = 76..97 (well within zMax = 109)
  fillBox(g, cx - 15, 113, 76, cx + 14, 116, 97, dockOakXZ, 'timber');
  // Diagonal timber knee-braces tying cantilevered bell deck cleanly back into tower wall
  for (const sx of [-12, 11]) {
    drawBeam6(g, cx + sx, 92, 71, cx + sx, 114, 94, shipOak, 'timber', 2, 2, 2);
    // Upright stout gantry A-frame posts
    fillBox(g, cx + sx - 1, 117, 89, cx + sx + 2, 142, 92, shipOak, 'timber');
    fillBox(g, cx + sx - 1, 117, 79, cx + sx + 2, 142, 82, shipOak, 'timber');
    // Iron collar bolts on gantry legs
    fillBox(g, cx + sx - 2, 128, 78, cx + sx + 3, 130, 83, ironFn, 'iron');
    fillBox(g, cx + sx - 2, 128, 88, cx + sx + 3, 130, 93, ironFn, 'iron');
    // Side angled braces to bell yoke
    drawBeam6(g, cx + sx, 126, 80, cx + sx, 140, 89, shipOak, 'timber', 1, 1, 1);
  }
  // Pitched dark-slate bell gable canopy with crisp brass verge trim strictly at front/rear gable ends
  fillBox(g, cx - 16, 140, 77, cx + 15, 142, 94, shipOak, 'timber');
  for (let h = 0; h < 8; h += 1) {
    fillBox(g, cx - 17 + h * 2, 143 + h, 75, cx + 16 - h * 2, 143 + h, 96, slateTile, 'tile');
    fillBox(g, cx - 17 + h * 2, 143 + h, 75, cx - 15 + h * 2, 143 + h, 76, brassBright, 'brass');
    fillBox(g, cx + 14 - h * 2, 143 + h, 75, cx + 16 - h * 2, 143 + h, 76, brassBright, 'brass');
    fillBox(g, cx - 17 + h * 2, 143 + h, 95, cx - 15 + h * 2, 143 + h, 96, brassBright, 'brass');
    fillBox(g, cx + 14 - h * 2, 143 + h, 95, cx + 16 - h * 2, 143 + h, 96, brassBright, 'brass');
  }
  fillBox(g, cx - 1, 151, 75, cx + 1, 152, 96, brassBright, 'brass');
  // Heavy iron headstock yoke beam + suspended hollow tarnished bronze fog-bell (rawPruned === 0!)
  fillBox(g, cx - 12, 137, 84, cx + 11, 141, 87, ironFn, 'iron');
  fillBox(g, cx - 3, 132, 83, cx + 2, 139, 88, ironFn, 'iron'); // Heavy crown suspension block
  for (let dy = 0; dy <= 14; dy += 1) {
    const y = 135 - dy;
    const t = dy / 14;
    const outerR = t < 0.25 ? 4.4 + t * 4.0 : t < 0.72 ? 5.4 + (t - 0.25) * 4.8 : 7.65 + (t - 0.72) * 8.2;
    const innerR = y > 131 ? -1 : Math.max(1.5, outerR - 2.3);
    fillCylinder(g, cx, 85.5, y, y, outerR, bellBronze, 'brass', innerR);
  }
  // Ornate brass sound-bow trim band around bottom flared lip of bell
  fillCylinder(g, cx, 85.5, 121, 122, 10.2, brassBright, 'brass', 7.8);
  // Heavy internal iron clapper rod firmly anchored from bell crown inside down to clapper ball
  fillBox(g, cx - 1, 118, 85, cx, 133, 86, ironFn, 'iron');
  fillEllipsoid(g, cx, 118, 85.5, 2.2, 2.2, 2.2, ironFn, 'iron');
  // Striker hammer arm pivoted on right gantry leg
  drawLine6(g, cx + 11, 126, 86, cx + 9, 121, 86, ironFn, 'iron', 0.9);
  fillBox(g, cx + 7, 119, 84, cx + 10, 122, 87, brassBright, 'brass');

  // 8) Brass Watchroom Drum, Storm-Glass Fresnel Lantern Room & Oxidized Verdigris Cupola (Y = 117..175)
  fillOctPrism(g, cx, tcz, 117, 126, 19.5, navyStucco, 'plaster', 13.0);
  fillOctPrism(g, cx, tcz, 127, 128, 21.0, brassBright, 'brass', 12.5);
  // Solid floor plate of Fresnel lantern room
  fillOctPrism(g, cx, tcz, 126, 128, 19.8, ironFn, 'iron');

  // Storm-glass lantern chamber (Y = 129..151): crystal-clear glass shell framed by 8 sturdy iron/brass mullions
  for (let y = 129; y <= 151; y += 1) {
    fillOctPrism(g, cx, tcz, y, y, 17.5, stormGlass, 'glass', 15.6);
  }
  // 8 sturdy corner astragal mullions (2-vox thick for crisp LOD1 retention)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const mx = Math.round(cx + Math.cos(a) * 17.0);
    const mz = Math.round(tcz + Math.sin(a) * 17.0);
    fillBox(g, mx - 1, 128, mz - 1, mx + 1, 152, mz + 1, ironFn, 'iron');
  }
  // Horizontal lantern ring bands
  fillOctPrism(g, cx, tcz, 136, 137, 18.2, brassBright, 'brass', 16.0);
  fillOctPrism(g, cx, tcz, 144, 145, 18.2, brassBright, 'brass', 16.0);
  fillOctPrism(g, cx, tcz, 151, 153, 19.8, brassBright, 'brass', 12.0);

  // Blazing Concentric Multi-Ring Fresnel Amber Beacon Core (bright bullseye lenses visible across storm-glass!)
  fillCylinder(g, cx, tcz, 129, 133, 6.2, ironFn, 'iron'); // Rotating gear pedestal
  fillCylinder(g, cx, tcz, 134, 148, 10.5, amberCore, 'emissive_rune');
  fillEllipsoid(g, cx, 141, tcz, 13.8, 7.2, 13.8, prismHot, 'emissive_rune');
  // Stepped bullseye Fresnel lens hotspots projecting right to glass interior for unmistakable glow!
  for (const [ox, oz] of [[0, 14], [0, -14], [14, 0], [-14, 0]]) {
    fillEllipsoid(g, cx + ox, 141, tcz + oz, ox === 0 ? 5.2 : 3.4, 5.2, oz === 0 ? 5.2 : 3.4, prismHot, 'emissive_rune');
  }
  fillCylinder(g, cx, tcz, 136, 136, 14.2, brassBright, 'brass', 11.4);
  fillCylinder(g, cx, tcz, 145, 145, 14.2, brassBright, 'brass', 11.4);
  fillCylinder(g, cx, tcz, 148, 151, 6.5, ironFn, 'iron'); // Chimney flue anchoring core to cupola ceiling

  // Sweeping Oxidized Verdigris-Patina Domed Cupola (`brass`, Y = 152..165)
  for (let dy = 0; dy <= 12; dy += 1) {
    const t = dy / 12;
    const r = Math.max(2.2, Math.sqrt(Math.max(0, 1 - t * t * 0.92)) * 18.8);
    fillCylinder(g, cx, tcz, 153 + dy, 153 + dy, r, verdigrisDome, 'brass');
  }
  // Vented Brass Smoke-Ball, Lightning Spire & Cross-Arm Compass Finial (exact even..odd tip at Y = 175!)
  fillCylinder(g, cx, tcz, 165, 167, 4.2, brassBright, 'brass');
  fillEllipsoid(g, cx, 169, tcz, 3.4, 3.0, 3.4, brassBright, 'brass');
  // Compass cardinal cross-arms (2-vox thick 6-connected)
  fillBox(g, cx - 10, 171, tcz - 1, cx + 9, 172, tcz, brassBright, 'brass');
  fillBox(g, cx - 1, 171, tcz - 10, cx, 172, tcz + 9, brassBright, 'brass');
  // Final lightning spike tip (2x2x2 anchored cleanly at Y=174..175!)
  fillBox(g, cx - 1, 170, tcz - 1, cx, 175, tcz, brassBright, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_reef_plinth`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 1.5,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_boat_landing_steps`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 1.6,
      maxZ: 2.65,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_passage`,
      minX: -0.6,
      maxX: 0.6,
      minZ: 0.3,
      maxZ: 1.6,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_gallery_catwalk`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.8,
      maxZ: 1.6,
      topY: 5.85,
      bottomY: 5.65,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBeaconHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    alertEscalation: ALERT_ESCALATION,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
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
  name: '海岸雾钟礁石灯塔',
  nameEn: 'Coastal Fog-Bell Reef Tower',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  alertEscalation: ALERT_ESCALATION,
  buildVisual,
  build,
});

export default entry;
