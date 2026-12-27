/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/kst_greyharbor_admiralty_sea_fort.js
 * Greyharbor Admiralty Sea Fort (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.80m H x 6.40m D -> 140 x 136 x 128 vox):
 * - Dry salt-weathered octagonal granite harbor breakwater plinth with oak mooring pilings
 *   (ZERO static water pre-baked anywhere!)
 * - Octagonal artillery bastion drum housing bronze coastal cannons peeking out of
 *   deeply recessed stone embrasures on timber gun-carriages, cannonball pyramids, & capstan
 * - Monumental rusticated arched dock-gate portal (1.40m unobstructed clear width x 2.00m height)
 *   with hanging amber ship-lanterns and admiralty anchor crest
 * - Central command keep crowned with an oxidized verdigris cupola (authored on canonical `brass`),
 *   blazing amber lighthouse beacon (`emissive_rune`), and tall admiralty navy flagstaff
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
  drawHangingBanner,
  drawLancetWindow,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishCastleHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './castle_helpers.js';

export const entryId = 'kst_greyharbor_admiralty_sea_fort';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed dock-gate arch (X = 60..87)
export const DOOR_CLEAR_HEIGHT_M = 2.0; // 40 vox clear height (Y = 6..45)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'glass',
  'fabric',
  'silk',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawCoastalCannon(g, baseX, baseY, baseZ, dirX, dirZ, oakFn, bronzeFn, ironFn, steelFn) {
  // Timber carriage cheeks
  fillBox(g, baseX - 3, baseY, baseZ - 3, baseX + 3, baseY + 3, baseZ + 3, oakFn, 'timber');
  // Four iron truck wheels
  for (const [wx, wz] of [[-2, -3], [2, -3], [-2, 3], [2, 3]]) {
    fillBox(g, baseX + wx, baseY, baseZ + wz, baseX + wx + 1, baseY + 2, baseZ + wz + 1, ironFn, 'iron');
  }
  // Cast-bronze tapering barrel projecting cleanly along embrasure direction
  for (let s = -4; s <= 11; s += 1) {
    const px = baseX + dirX * s;
    const pz = baseZ + dirZ * s;
    const rad = s < 0 ? 2 : s < 7 ? 1 : s === 11 ? 2 : 1;
    const isRing = s === -3 || s === 4 || s === 10;
    const col = isRing ? steelFn : bronzeFn;
    const mat = isRing ? 'forged_metal' : 'brass';
    if (dirX !== 0) {
      fillBox(g, px, baseY + 4 - rad, pz - rad, px, baseY + 4 + rad, pz + rad, col, mat);
    } else {
      fillBox(g, px - rad, baseY + 4 - rad, pz, px + rad, baseY + 4 + rad, pz, col, mat);
    }
  }
  // Breech cascabel knob
  fillBox(g, baseX - dirX * 5, baseY + 3, baseZ - dirZ * 5, baseX - dirX * 5 + 1, baseY + 5, baseZ - dirZ * 5 + 1, bronzeFn, 'brass');
}

function buildGrid() {
  // Exact occupied bounds target: X = 4..143 (140 = 7.00m), Y = 0..135 (136 = 6.80m), Z = 4..131 (128 = 6.40m)
  const g = new VoxelCraftGrid(148, 144, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 131;
  const cx = 74;
  const cz = 68;
  const fcz = 62;

  // Salt-weathered coastal granite, tarred ship-oak, bronze & verdigris cupola painters
  const seawallGraniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f7673,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x454c49,
    variation: 0.09,
    seed: 4111,
  });
  const seawallGraniteXY = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: y < 14 ? 0x5d6760 : 0x7a807c,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x404744,
      variation: 0.09,
      seed: 4127,
    });
    // Salt-crust pale mineral flecking near waterline height (dry stone only!)
    const salt = y >= 6 && y <= 14 && hash2(x >> 2, y, 4129) > 0.72;
    return salt ? lerpColorHex(base, 0xbfc5c0, 0.45) : tintHeight(base, y, 0, 56, 0.80, 1.05);
  };
  const seaAshlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x9aa09a,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x5c635d,
      variation: 0.07,
      seed: 4133,
    }),
    y, 8, 92, 0.86, 1.04
  );
  const seaAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8d948f,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x545b57,
    variation: 0.07,
    seed: 4139,
  });
  const shipOak = paint('timber', 0x4f3827, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const navySlate = (x, y, z) => shadeColorHex(hash2(x >> 2, (y >> 2) + (z >> 2), 4153) < 0.48 ? 0x263445 : 0x35495f, Math.floor(y / 3) % 2 === 0 ? 0.90 : 1.06);
  const bronzeGun = (x, y, z) => lerpColorHex(0x8a6530, 0xcca04e, (Math.sin((x + y + z) * 0.25) * 0.5 + 0.5) * 0.65 + 0.2);
  // Verdigris oxidized copper patina authored on canonical 'brass' key!
  const verdigrisCupola = (x, y, z) => {
    const h = hash3(x >> 2, y >> 2, z >> 2, 4157);
    return lerpColorHex(0x3a7d71, 0x76cdb9, h * 0.78 + 0.14);
  };
  const ironFn = paint('metal', 0x262c34, { variance: 0.06 });
  const steelFn = (x, y, z) => lerpColorHex(0x1f252c, 0x49535e, hash2(x >> 1, y >> 1, 4159));
  const navyFabric = (x, y, z) => shadeColorHex(0x163158, hash3(x >> 2, y >> 2, z >> 2, 4177) > 0.5 ? 1.09 : 0.90);
  const ivoryStripe = makeToneNoise(0xd2cfc4, 0xe8e4d8, 4201, 1);
  const crimsonSilk = makeToneNoise(0x982430, 0xc73c46, 4211, 1);
  const seaGlass = (x, y, z) => lerpColorHex(0xa8c8d4, 0xedf6f8, hash2(x >> 1, y >> 1, 4217));
  const amberBeacon = (x, y, z) => lerpColorHex(0xff941a, 0xffe878, hash3(x >> 1, y >> 1, z >> 1, 4219));
  const seaMoss = makeToneNoise(0x32573c, 0x5c8256, 4229, 1);

  // 1) Dry breakwater granite plinth (Y = 0..5, grounded cleanly across full bounds — ZERO static water!)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dxEdge = Math.min(x - xMin, xMax - x);
      const dzEdge = Math.min(z - zMin, zMax - z);
      if (dxEdge + dzEdge < 14) continue;
      fillBox(g, x, 0, z, x, 4, z, seawallGraniteXY, 'stone');
      fillBox(g, x, 5, z, x, 5, z, seawallGraniteXZ, 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, seawallGraniteXY, 'stone');

  // Dry dock ramp steps rising cleanly to dock-gate sill
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, cx - 22 + s * 2, s * 2, zMax - s * 3 - 2, cx + 22 - s * 2, s * 2 + 1, zMax - s * 3, seaAshlarXZ, 'ashlar');
  }
  // Tarred ship-oak dock fender pilings & iron mooring bollards flanking seawall shoulders
  for (const [px, pz] of [[24, 118], [38, 124], [110, 124], [124, 118], [14, 78], [134, 78]]) {
    fillBox(g, px - 2, 0, pz - 2, px + 2, 16, pz + 2, shipOak, 'timber');
    fillBox(g, px - 2, 14, pz - 2, px + 2, 15, pz + 2, ironFn, 'iron');
  }
  // Saltmarsh sea-thrift moss clumps hugging dry granite plinth pockets
  for (const [mx, mz, mr] of [[18, 108, 5], [130, 108, 5], [20, 22, 5], [128, 22, 5], [14, 58, 4]]) {
    fillEllipsoid(g, mx, 6, mz, mr, 2.2, mr, seaMoss, 'foliage');
  }

  // 2) Main Octagonal Granite Artillery Bastion Drum (cx = 74, fcz = 62, r = 49, Y = 5..54)
  for (let y = 5; y <= 50; y += 1) {
    const batter = y < 22 ? (22 - y) * 0.25 : 0;
    const r = 48 + batter;
    fillOctPrism(g, cx, fcz, y, y, r, y < 18 ? seawallGraniteXY : seaAshlarXY, y < 18 ? 'stone' : 'ashlar', r - 8.5);
  }
  // Heavy solid stone gun-deck floor & coping cornice
  fillOctPrism(g, cx, fcz, 48, 50, 49.5, seaAshlarXZ, 'ashlar');
  // Hollow central stairwell/courtyard well floor at Y = 5
  fillOctPrism(g, cx, fcz, 0, 5, 44, seawallGraniteXZ, 'stone');
  // Outer octagonal crenellated artillery parapet (Y = 51..61)
  fillOctPrism(g, cx, fcz, 51, 56, 49.8, seaAshlarXY, 'ashlar', 45.2);
  fillOctPrism(g, cx, fcz, 57, 57, 50.6, seaAshlarXZ, 'ashlar', 44.6);
  // Crisp corner spur merlons with bronze cannon-cap trims
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const mx = Math.round(cx + Math.cos(a) * 47.0);
    const mz = Math.round(fcz + Math.sin(a) * 47.0);
    fillBox(g, mx - 4, 57, mz - 4, mx + 4, 61, mz + 4, seaAshlarXY, 'ashlar');
    fillBox(g, mx - 4, 62, mz - 4, mx + 4, 62, mz + 4, seaAshlarXZ, 'ashlar');
  }

  // 3) Deeply Recessed Bronze Coastal Cannon Embrasures (cardinal East/West/Rear + Upper Gun-Deck!)
  // West casemate cannons (pointing -X)
  for (const bz of [48, 74]) {
    g.clearBox(20, 22, bz - 6, 36, 36, bz + 6);
    fillBox(g, 24, 21, bz - 7, 36, 22, bz + 7, seaAshlarXZ, 'ashlar');
    fillBox(g, 24, 36, bz - 7, 36, 38, bz + 7, seaAshlarXY, 'ashlar');
    drawCoastalCannon(g, 31, 23, bz, -1, 0, shipOak, bronzeGun, ironFn, steelFn);
  }
  // East casemate cannons (pointing +X)
  for (const bz of [48, 74]) {
    g.clearBox(112, 22, bz - 6, 128, 36, bz + 6);
    fillBox(g, 112, 21, bz - 7, 124, 22, bz + 7, seaAshlarXZ, 'ashlar');
    fillBox(g, 112, 36, bz - 7, 124, 38, bz + 7, seaAshlarXY, 'ashlar');
    drawCoastalCannon(g, 117, 23, bz, 1, 0, shipOak, bronzeGun, ironFn, steelFn);
  }
  // Rear North casemate cannons (pointing -Z)
  for (const bx of [58, 90]) {
    g.clearBox(bx - 6, 22, 8, bx + 6, 36, 24);
    fillBox(g, bx - 7, 21, 12, bx + 7, 22, 24, seaAshlarXZ, 'ashlar');
    fillBox(g, bx - 7, 36, 12, bx + 7, 38, 24, seaAshlarXY, 'ashlar');
    drawCoastalCannon(g, bx, 23, 19, 0, -1, shipOak, bronzeGun, ironFn, steelFn);
  }
  // Upper deck deck-guns flanking front-left and front-right embrasures (pointing +Z)
  for (const gx of [48, 100]) {
    g.clearBox(gx - 5, 52, 99, gx + 5, 62, 115);
    drawCoastalCannon(g, gx, 51, 100, 0, 1, shipOak, bronzeGun, ironFn, steelFn);
  }
  // Triangular iron cannonball pyramids seated neatly on gun-deck
  for (const [qx, qz] of [[38, 92], [110, 92]]) {
    fillBox(g, qx - 3, 51, qz - 3, qx + 3, 53, qz + 3, steelFn, 'forged_metal');
    fillBox(g, qx - 2, 54, qz - 2, qx + 2, 55, qz + 2, ironFn, 'iron');
    fillBox(g, qx - 1, 56, qz - 1, qx + 1, 57, qz + 1, steelFn, 'forged_metal');
  }

  // 4) Central Admiralty Command Citadel Keep (cx = 74, fcz = 60, r = 27, Y = 50..88)
  fillOctPrism(g, cx, 60, 50, 86, 27, seaAshlarXY, 'ashlar', 21);
  fillOctPrism(g, cx, 60, 68, 70, 28.5, seaAshlarXZ, 'ashlar', 24);
  fillOctPrism(g, cx, 60, 85, 87, 29.2, seaAshlarXZ, 'ashlar');
  // Admiral's cabin mullioned warm glowing bay windows on all 4 cardinal sides
  drawLancetWindow(g, cx, 58, 74, 87, 'z', 1, 4, seaAshlarXY, bronzeGun, seaGlass, amberBeacon);
  drawLancetWindow(g, cx, 58, 74, 33, 'z', -1, 4, seaAshlarXY, bronzeGun, seaGlass, amberBeacon);
  drawLancetWindow(g, 60, 58, 74, cx - 27, 'x', -1, 4, seaAshlarXY, bronzeGun, seaGlass, amberBeacon);
  drawLancetWindow(g, 60, 58, 74, cx + 27, 'x', 1, 4, seaAshlarXY, bronzeGun, seaGlass, amberBeacon);

  // Dark slate-blue maritime sloped octagonal eaves roof (Y = 87..96)
  for (let dy = 0; dy <= 9; dy += 1) {
    const r = 30.5 - dy * 1.15;
    fillOctPrism(g, cx, 60, 87 + dy, 87 + dy, r, navySlate, 'tile');
  }

  // 5) Oxidized Verdigris Lookout Cupola (canonical `brass`) & Blazing Amber Beacon (Y = 96..135 = 6.80m!)
  fillCylinder(g, cx, 60, 96, 102, 16.5, verdigrisCupola, 'brass');
  fillCylinder(g, cx, 60, 103, 104, 18.2, bronzeGun, 'brass');
  // Open 8-pillar lantern watch-room with blazing amber coastal beacon core visible through glass bays!
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 13.5);
    const pz = Math.round(60 + Math.sin(a) * 13.5);
    fillBox(g, px - 1, 105, pz - 1, px + 1, 117, pz + 1, bronzeGun, 'brass');
  }
  fillCylinder(g, cx, 60, 105, 116, 11.4, (x, y, z) => lerpColorHex(0xffc966, 0xe8f4f8, 0.35), 'glass', 10.6);
  fillCylinder(g, cx, 60, 105, 107, 8.6, ironFn, 'iron');
  fillCylinder(g, cx, 60, 108, 115, 7.8, amberBeacon, 'emissive_rune');
  fillCylinder(g, cx, 60, 117, 119, 17.5, bronzeGun, 'brass');
  // Verdigris domed copper cupola roof curving smoothly to anchor weathervane apex at Y = 135!
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const r = Math.max(1.8, 15.6 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
    fillCylinder(g, cx, 60, 120 + dy, 120 + dy, r, verdigrisCupola, 'brass');
  }
  // Forged iron lighthouse spire & admiralty anchor finial pinned cleanly at EXACT Y = 135!
  fillBox(g, cx - 1, 129, 59, cx + 1, 134, 61, steelFn, 'forged_metal');
  fillBox(g, cx - 4, 132, 59, cx + 4, 132, 60, steelFn, 'forged_metal');
  fillBox(g, cx - 1, 134, 59, cx + 1, 135, 60, steelFn, 'forged_metal');

  // 6) Tall Admiralty Navy Flagstaff & Yardarm on Northeast Parapet (strictly inside X <= 143, Z >= 4, Y <= 135!)
  const mx = 112;
  const mz = 40;
  fillBox(g, mx - 4, 50, mz - 4, mx + 4, 56, mz + 4, seaAshlarXY, 'ashlar');
  fillBox(g, mx - 1, 56, mz - 1, mx + 1, 130, mz + 1, shipOak, 'timber');
  fillBox(g, mx - 1, 131, mz - 1, mx + 1, 133, mz + 1, bronzeGun, 'brass');
  // Cross yardarm + balanced 6-connected iron shrouds
  fillBox(g, mx - 10, 112, mz - 1, mx + 10, 113, mz + 1, shipOak, 'timber');
  drawBeam6(g, mx - 8, 112, mz, mx - 3, 56, mz, ironFn, 'iron', 1, 0, 1);
  drawBeam6(g, mx + 8, 112, mz, mx + 3, 56, mz, ironFn, 'iron', 1, 0, 1);
  // Large billowing Admiralty navy & crimson signal flag flying westward/inward so bounds stay exact!
  for (let i = 0; i < 20; i += 1) {
    const fx = mx - 2 - i;
    const fz = mz + Math.round(Math.sin(i * 0.35) * 1.4);
    const halfH = i < 12 ? 6 : 6 - Math.floor((i - 12) * 0.5);
    for (let dy = -halfH; dy <= halfH; dy += 1) {
      if (i > 14 && Math.abs(dy) < i - 14) continue; // swallowtail fork
      const isBand = Math.abs(dy) <= 1;
      const isEdge = Math.abs(dy) === halfH;
      const col = isEdge ? crimsonSilk : isBand ? ivoryStripe : navyFabric;
      fillBox(g, fx, 123 + dy, fz, fx, 123 + dy, fz + 1, col, isEdge ? 'silk' : 'fabric');
    }
  }

  // 7) Monumental Rusticated Arched Dock-Gate Portal (X = 60..87 -> 1.40m wide x Y = 6..45 -> 2.00m tall!)
  const gx0 = 52;
  const gx1 = 96;
  const gz0 = 96;
  const gz1 = 120;
  fillBox(g, gx0, 5, gz0, gx1, 56, gz1, seaAshlarXY, 'ashlar');
  fillBox(g, gx0 - 1, 55, gz0, gx1 + 1, 57, gz1 + 1, seaAshlarXZ, 'ashlar');
  // Gatehouse crenellated merlons
  for (const mx0 of [51, 61, 71, 81, 91]) {
    fillBox(g, mx0, 58, gz1 - 3, mx0 + 5, 63, gz1 + 1, seaAshlarXY, 'ashlar');
  }
  // Carve HONEST unobstructed dock-gate tunnel straight through gatehouse into bastion interior!
  g.clearBox(60, 6, 62, 87, 45, 128);
  // Graceful arched keystone crown strictly ABOVE Y = 45!
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.round(13.5 * Math.sqrt(Math.max(0, 1 - (dy / 7.5) ** 2)));
    g.clearBox(cx - span, 46 + dy, gz0 - 6, cx + span, 46 + dy, gz1 + 4);
  }
  // Rusticated stone arch ring voussoirs strictly outside X=60..87 portal opening
  for (let a = 0; a <= 180; a += 4) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 17.2);
    const vy = Math.round(46 + Math.sin(rad) * 9.0);
    if (vy <= 45 && vx >= 59 && vx <= 88) continue;
    fillBox(g, vx - 1, vy - 1, gz1, vx + 1, vy + 1, gz1 + 2, (a % 16 < 8) ? seawallGraniteXY : seaAshlarXY, 'ashlar');
  }
  // Final safety carve guaranteeing 0 blocked cells inside X=60..87 x Y=6..45
  g.clearBox(60, 6, 92, 87, 45, 126);
  // Heavy tarred open oak dock-gate leaves folded flush inside jambs
  fillBox(g, 57, 6, 100, 59, 44, 116, shipOak, 'timber');
  fillBox(g, 88, 6, 100, 90, 44, 116, shipOak, 'timber');
  // Solid ground floor threshold running smoothly through portal
  fillBox(g, 56, 0, 52, 92, 5, 126, seawallGraniteXZ, 'stone');
  // Brass Admiralty Anchor Heraldic Crest above dock-gate keystone
  fillBox(g, cx - 1, 48, gz1 + 1, cx + 1, 56, gz1 + 2, bronzeGun, 'brass');
  fillBox(g, cx - 4, 53, gz1 + 1, cx + 4, 54, gz1 + 2, bronzeGun, 'brass');
  fillBox(g, cx - 4, 49, gz1 + 1, cx + 4, 50, gz1 + 2, bronzeGun, 'brass');
  fillBox(g, cx - 4, 50, gz1 + 1, cx - 3, 52, gz1 + 2, bronzeGun, 'brass');
  fillBox(g, cx + 3, 50, gz1 + 1, cx + 4, 52, gz1 + 2, bronzeGun, 'brass');

  // 8) Hanging Admiralty Navy Banners & Glowing Brass Ship-Lanterns flanking Dock-Gate
  drawHangingBanner(g, 53, 44, gz1, 'z', 1, 3, 22, navyFabric, ivoryStripe, bronzeGun, 'fabric');
  drawHangingBanner(g, 95, 44, gz1, 'z', 1, 3, 22, navyFabric, ivoryStripe, bronzeGun, 'fabric');
  for (const lx of [56, 91]) {
    fillBox(g, lx, 22, gz1, lx + 1, 23, gz1 + 4, ironFn, 'iron');
    fillBox(g, lx - 1, 24, gz1 + 3, lx + 2, 25, gz1 + 6, bronzeGun, 'brass');
    fillBox(g, lx, 26, gz1 + 4, lx + 1, 30, gz1 + 5, amberBeacon, 'emissive_rune');
    fillBox(g, lx - 1, 31, gz1 + 3, lx + 2, 31, gz1 + 6, verdigrisCupola, 'brass');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_breakwater_plinth`,
      minX: -3.4,
      maxX: 3.4,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_dock_gate_passage`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.0,
      maxZ: 3.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_artillery_gun_deck`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -2.4,
      maxZ: 1.8,
      topY: 2.55,
      bottomY: 2.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_citadel_roof_deck`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.4,
      maxZ: 0.6,
      topY: 4.4,
      bottomY: 4.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCastleHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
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
  name: '灰港海军部海防要塞',
  nameEn: 'Greyharbor Admiralty Sea Fort',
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
