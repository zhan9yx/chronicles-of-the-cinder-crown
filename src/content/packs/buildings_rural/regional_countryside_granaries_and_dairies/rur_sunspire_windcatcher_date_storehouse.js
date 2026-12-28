/**
 * @file src/content/packs/buildings_rural/regional_countryside_granaries_and_dairies/rur_sunspire_windcatcher_date_storehouse.js
 * Sunspire Windcatcher Date Storehouse (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 6.90m H x 5.20m D -> 128 x 138 x 104 occupied vox):
 * - Authentic desert badgir wind-catcher cooling tower with pierced turquoise-glazed air vents
 * - Warm ochre adobe date & spice storehouse with protruding cedar toron poles & stepped merlons
 * - Deep shaded arched cedar porch with unobstructed ogee doorway (1.55m W clear) & canvas awning
 * - Wicker date baskets, dry stacked terracotta amphorae & dry cooling basin (initialMass: 0)
 * - Glowing pierced bronze porch lanterns (emissive_rune) & rooftop date-drying reed terrace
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
  drawAmphora,
  drawBeam6,
  drawBracketLantern,
  drawBurlapSack,
  drawDryRectBasin,
  drawHangingLantern,
  drawWickerBasket,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishGranaryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './granary_helpers.js';

export const entryId = 'rur_sunspire_windcatcher_date_storehouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const RARITY_TIER = 2;
export const ECONOMY_ROLE = 'desert_date_and_spice_storage';
export const DOOR_CLEAR_WIDTH_M = 1.55; // 31 vox unobstructed shaded cedar doorway

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'glaze',
  'timber',
  'fabric',
  'iron',
  'brass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'amphora_sunspire_date_syrup_a',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.5, y: 0.4, z: 1.15 }),
    rimY: 0.85,
    capacityLiters: 48,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'amphora_sunspire_date_syrup_b',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.85, y: 0.35, z: 0.85 }),
    rimY: 0.7,
    capacityLiters: 36,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_windcatcher_dry_cooling',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.4, y: 0.4, z: -0.7 }),
    rimY: 0.65,
    capacityLiters: 110,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawDesertPalmPot(g, cx, baseY, cz, clayFn, glazeFn, leafFn) {
  drawAmphora(g, cx, baseY, cz, 8, 3.3, clayFn, 'tile', glazeFn, 'glaze', false);
  const y0 = baseY + 7;
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    drawBeam6(g, cx, y0, cz, cx + dx * 4, y0 + 5, cz + dz * 4, leafFn, 'foliage', 1, 0, 1);
  }
  fillBox(g, cx - 1, y0, cz - 1, cx + 1, y0 + 7, cz + 1, leafFn, 'foliage');
}

function buildGrid() {
  // Occupied target: X = 4..131 (128 = 6.40m), Y = 0..137 (138 = 6.90m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 142, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Warm red-mesa sandstone, ochre sun-baked adobe, turquoise faience & cedar timber
  const canyonSand = (x, y, z) => {
    const r = Math.sin(x * 0.25 + Math.cos(z * 0.22) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xc88d52, 0xe4b578, r * 0.75 + hash3(x >> 2, y, z >> 2, 6113) * 0.25);
  };
  const sandstone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xb77848,
    plane: 'xy',
    courseH: 4,
    blockW: 8,
    mortarHex: 0x6f4325,
    variation: 0.11,
    seed: 6121,
  }), y <= 6 ? 0.87 : 1.0);
  const courtyardSlab = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd0a272,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x8a613b,
    variation: 0.08,
    seed: 6131,
  });
  const ochreAdobeXY = paint('plaster', 0xddb176, { plane: 'xy', variance: 0.07 });
  const ochreAdobeZY = paint('plaster', 0xd4a468, { plane: 'zy', variance: 0.07 });
  const adobeFace = (x0, x1) => (x, y, z) => (
    x <= x0 + 3 || x >= x1 - 3 ? ochreAdobeZY(x, y, z) : ochreAdobeXY(x, y, z)
  );
  const turquoiseTile = paint('glaze', 0x1e8f95, { variance: 0.07 });
  const lapisTile = paint('glaze', 0x20598f, { variance: 0.06 });
  const dateMahogany = paint('tile', 0x5c2c16, { variance: 0.09 });
  const terracotta = paint('tile', 0xb95c34, { variance: 0.08 });
  const cedarXY = paint('timber', 0x693e22, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const cedarXZ = paint('timber', 0x80502e, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 });
  const wickerFn = paint('timber', 0xb38246, { plane: 'xy', plankW: 2, plankLen: 6, variance: 0.09 });
  const wickerRimFn = paint('timber', 0x8d5e2c, { variance: 0.07 });
  const clothCream = paint('silk', 0xede0c2, { variance: 0.05 });
  const clothCrimson = paint('silk', 0xa6322b, { variance: 0.07 });
  const spiceSaffron = paint('tile', 0xe5a722, { variance: 0.06 });
  const spiceSumac = paint('tile', 0x9b2d34, { variance: 0.06 });
  const ironFn = paint('metal', 0x2d3138, { variance: 0.06 });
  const bronzeFn = (x, y, z) => lerpColorHex(0xa86f24, 0xebc460, Math.sin(x * 0.34 + y * 0.28 + z * 0.32) * 0.5 + 0.5);
  const palmLeaf = (x, y, z) => lerpColorHex(0x4c7c3d, 0x7aa44e, hash3(x >> 1, y >> 1, z >> 1, 6163));
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.38) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a2 : p > 0.25 ? 0xffaa38 : 0xdc5e16;
  };

  // ---------------------------------------------------------------------------
  // 1. Rippled Canyon Sand Apron & Warm Sandstone Courtyard (y = 0..2)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, canyonSand, 'sand');
  fillBox(g, 10, 0, 10, 125, 2, 95, courtyardSlab, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, courtyardSlab, 'stone');
  // Front caravan stone path reaching exact zMax with low stepped sandstone curb edging
  for (let z = 96; z <= 107; z += 1) {
    fillBox(g, 28, 0, z, 60, 1, z, courtyardSlab, 'ashlar');
    fillBox(g, 25, 0, z, 27, 2, z, sandstone, 'stone');
    fillBox(g, 61, 0, z, 63, 2, z, sandstone, 'stone');
  }
  // Low carved sandstone courtyard border edging framing front and rear apron edges
  fillBox(g, 10, 2, 10, 125, 3, 11, sandstone, 'stone');
  fillBox(g, 10, 2, 10, 11, 3, 95, sandstone, 'stone');
  fillBox(g, 124, 2, 10, 125, 3, 95, sandstone, 'stone');
  // Stepped low courtyard garden curbing outside caravan path (clear of x=29..59 doorway)
  for (const [bx0, bx1] of [[10, 24], [64, 125]]) {
    fillBox(g, bx0, 2, 95, bx1, 3, 96, sandstone, 'stone');
  }
  // Low sand-dusted caravan stepping borders flanking outer front corners
  fillBox(g, 7, 2, 98, 22, 3, 100, sandstone, 'ashlar');
  fillBox(g, 7, 2, 100, 9, 3, 105, sandstone, 'ashlar');
  fillBox(g, 112, 2, 98, 127, 3, 100, sandstone, 'ashlar');
  fillBox(g, 125, 2, 100, 127, 3, 105, sandstone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Main Ochre Adobe Storehouse Volume (x = 14..108, z = 12..68, y = 2..52)
  // ---------------------------------------------------------------------------
  const wx0 = 14;
  const wx1 = 108;
  const wz0 = 12;
  const wz1 = 68;
  // Battered sandstone plinth base
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 12, wz1 + 1, sandstone, 'stone');
  // Sun-baked ochre adobe walls
  fillBox(g, wx0, 13, wz0, wx1, 52, wz1, adobeFace(wx0, wx1), 'plaster');
  // Hollow cool vaulted interior
  g.clearBox(wx0 + 5, 4, wz0 + 5, wx1 - 5, 48, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 3, wz1 - 4, courtyardSlab, 'ashlar');

  // Turquoise faience glazed cornice frieze running around entire upper wall
  fillBox(g, wx0 - 1, 48, wz0 - 1, wx1 + 1, 51, wz1 + 1, (x, y, z) => (
    ((x + z) >> 2) % 2 === 0 ? turquoiseTile(x, y, z) : lapisTile(x, y, z)
  ), 'glaze');
  fillBox(g, wx0 - 2, 52, wz0 - 2, wx1 + 2, 54, wz1 + 2, sandstone, 'ashlar');
  // Clear terrace floor so parapet forms a real recessed rooftop drying deck
  g.clearBox(wx0 + 3, 53, wz0 + 3, wx1 - 3, 68, wz1 - 3);
  fillBox(g, wx0 + 3, 51, wz0 + 3, wx1 - 3, 52, wz1 - 3, ochreAdobeXY, 'plaster');

  // Iconic desert stepped merlons crowning parapet walls (skipping tower footprint)
  for (let x = wx0 - 1; x <= wx1 + 1; x += 8) {
    if (x < 62) {
      fillBox(g, x, 55, wz1 - 1, x + 4, 59, wz1 + 1, ochreAdobeXY, 'plaster');
      fillBox(g, x + 1, 60, wz1 - 1, x + 3, 62, wz1 + 1, turquoiseTile, 'glaze');
    }
    fillBox(g, x, 55, wz0 - 1, x + 4, 59, wz0 + 1, ochreAdobeXY, 'plaster');
    fillBox(g, x + 1, 60, wz0 - 1, x + 3, 62, wz0 + 1, turquoiseTile, 'glaze');
  }
  for (let z = wz0 + 6; z <= wz1 - 6; z += 8) {
    fillBox(g, wx0 - 1, 55, z, wx0 + 1, 59, z + 4, ochreAdobeZY, 'plaster');
    fillBox(g, wx0 - 1, 60, z + 1, wx0 + 1, 62, z + 3, turquoiseTile, 'glaze');
    if (z >= 56 || z <= wz0 + 6) {
      fillBox(g, wx1 - 1, 55, z, wx1 + 1, 59, z + 4, ochreAdobeZY, 'plaster');
      fillBox(g, wx1 - 1, 60, z + 1, wx1 + 1, 62, z + 3, turquoiseTile, 'glaze');
    }
  }
  // Carved sandstone cornice dentil corbels around upper adobe overhang
  for (let x = wx0; x <= wx1; x += 4) {
    fillBox(g, x, 50, wz0 - 2, x + 1, 51, wz0 - 1, sandstone, 'ashlar');
    fillBox(g, x, 50, wz1 + 1, x + 1, 51, wz1 + 2, sandstone, 'ashlar');
  }
  for (let z = wz0; z <= wz1; z += 4) {
    fillBox(g, wx0 - 2, 50, z, wx0 - 1, 51, z + 1, sandstone, 'ashlar');
    fillBox(g, wx1 + 1, 50, z, wx1 + 2, 51, z + 1, sandstone, 'ashlar');
  }

  // Protruding horizontal cedar *toron* scaffold beams (classic vernacular adobe relief!)
  for (let x = wx0 + 8; x <= wx1 - 8; x += 12) {
    fillBox(g, x, 43, wz0 - 4, x + 1, 44, wz0, cedarXY, 'timber');
    fillBox(g, x, 43, wz1, x + 1, 44, wz1 + 4, cedarXY, 'timber');
  }
  for (let z = wz0 + 8; z <= wz1 - 8; z += 12) {
    fillBox(g, wx0 - 4, 43, z, wx0, 44, z + 1, cedarXY, 'timber');
    fillBox(g, wx1, 43, z, wx1 + 4, 44, z + 1, cedarXY, 'timber');
  }

  // Rooftop woven date-drying reed mats resting cleanly on West terrace deck (x=20..58)
  fillBox(g, 20, 53, 20, 54, 53, 38, wickerFn, 'timber');
  fillEllipsoid(g, 37, 54, 29, 13, 1.4, 6, dateMahogany, 'tile');
  fillBox(g, 22, 53, 44, 52, 53, 58, wickerFn, 'timber');
  fillEllipsoid(g, 37, 54, 51, 10, 1.4, 4.5, spiceSaffron, 'tile');

  // West wall wooden roof-maintenance ladder grounded cleanly at y = 2 -> parapet y = 56
  fillBox(g, wx0 - 3, 2, 34, wx0 - 2, 56, 35, cedarXY, 'timber');
  fillBox(g, wx0 - 3, 2, 42, wx0 - 2, 56, 43, cedarXY, 'timber');
  for (let ly = 7; ly <= 53; ly += 6) {
    fillBox(g, wx0 - 3, ly, 36, wx0 - 2, ly + 1, 41, cedarXY, 'timber');
  }

  // Rear blind arched adobe niches & recessed turquoise cooling lattice vents
  for (const nx of [30, 56, 84]) {
    fillBox(g, nx - 6, 18, wz0 - 1, nx + 6, 38, wz0 + 1, sandstone, 'ashlar');
    g.clearBox(nx - 4, 20, wz0 - 1, nx + 4, 34, wz0 + 2);
    fillBox(g, nx - 4, 20, wz0 + 2, nx + 4, 34, wz0 + 3, nx === 56 ? lanternGlow : turquoiseTile, nx === 56 ? 'emissive_rune' : 'glaze');
    fillBox(g, nx - 1, 20, wz0, nx + 1, 34, wz0, cedarXY, 'timber');
    fillBox(g, nx - 4, 27, wz0, nx + 4, 28, wz0, cedarXY, 'timber');
  }
  // Molded sandstone plinth cap drip-course & corner buttress pilasters for crisp desert relief
  fillBox(g, wx0 - 2, 11, wz0 - 2, wx1 + 2, 12, wz1 + 2, sandstone, 'ashlar');
  for (const [px0, px1] of [[wx0 - 1, wx0 + 2], [wx1 - 2, wx1 + 1]]) {
    fillBox(g, px0, 13, wz0 - 2, px1, 47, wz0 + 1, ochreAdobeZY, 'plaster');
    fillBox(g, px0, 13, wz1 - 1, px1, 47, wz1 + 2, ochreAdobeZY, 'plaster');
  }
  // Mid-wall carved adobe rib bands & recessed turquoise lattice niches on West wall
  for (const nz of [23, 56]) {
    fillBox(g, wx0 - 1, 17, nz - 6, wx0 + 1, 37, nz + 6, sandstone, 'ashlar');
    g.clearBox(wx0 - 1, 19, nz - 4, wx0 + 2, 33, nz + 4);
    fillBox(g, wx0 + 2, 19, nz - 4, wx0 + 3, 33, nz + 4, turquoiseTile, 'glaze');
    fillBox(g, wx0, 19, nz - 1, wx0, 33, nz + 1, cedarXY, 'timber');
    fillBox(g, wx0, 25, nz - 4, wx0, 26, nz + 4, cedarXY, 'timber');
    // Stepped sill molding & corbel hood
    fillBox(g, wx0 - 2, 16, nz - 7, wx0 + 1, 17, nz + 7, sandstone, 'ashlar');
    fillBox(g, wx0 - 2, 36, nz - 7, wx0 + 1, 38, nz + 7, sandstone, 'ashlar');
  }
  // Recessed cooling lattice niche & cedar shutter ribs on exposed North-East wall bay
  fillBox(g, wx1 - 1, 18, 17, wx1 + 1, 37, 29, sandstone, 'ashlar');
  g.clearBox(wx1 - 2, 20, 19, wx1 + 1, 33, 27);
  fillBox(g, wx1 - 3, 20, 19, wx1 - 2, 33, 27, lapisTile, 'glaze');
  fillBox(g, wx1, 20, 22, wx1, 33, 24, cedarXY, 'timber');
  fillBox(g, wx1, 26, 19, wx1, 27, 27, cedarXY, 'timber');
  // Molded sandstone sills & hoods along rear blind arches
  for (const nx of [30, 56, 84]) {
    fillBox(g, nx - 7, 17, wz0 - 2, nx + 7, 18, wz0 + 1, sandstone, 'ashlar');
    fillBox(g, nx - 7, 37, wz0 - 2, nx + 7, 39, wz0 + 1, sandstone, 'ashlar');
  }
  // Horizontal carved turquoise & ochre relief belt tying rear & side adobe bays together
  fillBox(g, wx0 - 1, 39, wz0 - 1, wx1 + 1, 40, wz0 + 1, turquoiseTile, 'glaze');
  fillBox(g, wx0 - 1, 39, wz0 - 1, wx0 + 1, 40, wz1 + 1, turquoiseTile, 'glaze');
  fillBox(g, wx1 - 1, 39, wz0 - 1, wx1 + 1, 40, wz1 + 1, turquoiseTile, 'glaze');
  // Low mudbrick parapet planter ledges on West roof terrace for extra stepped shadow relief
  fillBox(g, 19, 53, 19, 55, 55, 20, sandstone, 'ashlar');
  fillBox(g, 19, 53, 39, 55, 54, 42, sandstone, 'ashlar');
  fillBox(g, 21, 53, 59, 53, 55, 60, sandstone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 3. Towering Desert Badgir Windcatcher Cooling Tower (y = 52..137!)
  // ---------------------------------------------------------------------------
  const tx0 = 64;
  const tx1 = 104;
  const tz0 = 14;
  const tz1 = 54;
  const tcx = 84;
  const tcz = 34;

  // Solid base plinth anchoring windcatcher cleanly onto main adobe roof slab
  fillBox(g, tx0, 48, tz0, tx1, 62, tz1, adobeFace(tx0, tx1), 'plaster');
  fillBox(g, tx0 - 1, 61, tz0 - 1, tx1 + 1, 64, tz1 + 1, turquoiseTile, 'glaze');

  // Four stout corner adobe pilasters carrying pierced louvered cooling shaft (y = 65..122)
  for (const [px0, px1] of [[tx0, tx0 + 6], [tx1 - 6, tx1]]) {
    for (const [pz0, pz1] of [[tz0, tz0 + 6], [tz1 - 6, tz1]]) {
      fillBox(g, px0, 65, pz0, px1, 122, pz1, ochreAdobeXY, 'plaster');
    }
  }
  // Cross-baffle interior cooling walls meeting at tower heart (authentic X-baffle badgir!)
  fillBox(g, tcx - 1, 62, tz0 + 3, tcx + 1, 118, tz1 - 3, ochreAdobeZY, 'plaster');
  fillBox(g, tx0 + 3, 62, tcz - 1, tx1 - 3, 118, tcz + 1, ochreAdobeXY, 'plaster');
  // Deep cool vertical turquoise-glazed louver ribs piercing all 4 windcatcher faces!
  for (let lx = tx0 + 10; lx <= tx1 - 10; lx += 5) {
    fillBox(g, lx, 65, tz0, lx + 1, 118, tz0 + 2, turquoiseTile, 'glaze');
    fillBox(g, lx, 65, tz1 - 2, lx + 1, 118, tz1, turquoiseTile, 'glaze');
  }
  for (let lz = tz0 + 10; lz <= tz1 - 10; lz += 5) {
    fillBox(g, tx0, 65, lz, tx0 + 2, 118, lz + 1, turquoiseTile, 'glaze');
    fillBox(g, tx1 - 2, 65, lz, tx1, 118, lz + 1, turquoiseTile, 'glaze');
  }
  // Horizontal turquoise mid-collar tie rings keeping louvers visually crisp at LOD1
  for (const cy of [82, 102]) {
    fillBox(g, tx0 - 1, cy, tz0 - 1, tx1 + 1, cy + 2, tz0 + 2, lapisTile, 'glaze');
    fillBox(g, tx0 - 1, cy, tz1 - 2, tx1 + 1, cy + 2, tz1 + 1, lapisTile, 'glaze');
    fillBox(g, tx0 - 1, cy, tz0 - 1, tx0 + 2, cy + 2, tz1 + 1, lapisTile, 'glaze');
    fillBox(g, tx1 - 2, cy, tz0 - 1, tx1 + 1, cy + 2, tz1 + 1, lapisTile, 'glaze');
  }
  // Stepped sandstone collar dentils underneath windcatcher crown cornice
  for (let dx = tx0; dx <= tx1; dx += 4) {
    fillBox(g, dx, 117, tz0 - 2, dx + 1, 118, tz0 - 1, sandstone, 'ashlar');
    fillBox(g, dx, 117, tz1 + 1, dx + 1, 118, tz1 + 2, sandstone, 'ashlar');
  }
  for (let dz = tz0; dz <= tz1; dz += 4) {
    fillBox(g, tx0 - 2, 117, dz, tx0 - 1, 118, dz + 1, sandstone, 'ashlar');
    fillBox(g, tx1 + 1, 117, dz, tx1 + 2, 118, dz + 1, sandstone, 'ashlar');
  }
  // Iconic protruding horizontal cedar wind-perch poles jutting symmetrically out from tower
  for (const py of [76, 94, 112]) {
    for (const px of [tx0 + 2, tx1 - 3]) {
      fillBox(g, px, py, tz0 - 5, px + 1, py + 1, tz0 + 1, cedarXY, 'timber');
      fillBox(g, px, py, tz1 - 1, px + 1, py + 1, tz1 + 5, cedarXY, 'timber');
    }
    for (const pz of [tz0 + 2, tz1 - 3]) {
      fillBox(g, tx0 - 5, py, pz, tx0 + 1, py + 1, pz + 1, cedarXY, 'timber');
      fillBox(g, tx1 - 1, py, pz, tx1 + 5, py + 1, pz + 1, cedarXY, 'timber');
    }
  }
  // Crown cornice, scalloped turquoise-gold collar & brass spire finial (y = 119..137, even-aligned!)
  fillBox(g, tx0 - 2, 119, tz0 - 2, tx1 + 2, 123, tz1 + 2, ochreAdobeXY, 'plaster');
  fillBox(g, tx0 - 3, 124, tz0 - 3, tx1 + 3, 126, tz1 + 3, turquoiseTile, 'glaze');
  fillBox(g, tx0 + 4, 127, tz0 + 4, tx1 - 4, 129, tz1 - 4, lapisTile, 'glaze');
  fillBox(g, tx0 + 10, 130, tz0 + 10, tx1 - 10, 132, tz1 - 10, bronzeFn, 'brass');
  fillBox(g, tcx - 3, 133, tcz - 3, tcx + 4, 135, tcz + 4, turquoiseTile, 'glaze');
  // Even-odd aligned brass finial pin (exact height 138 vox = 6.90m, 0.00% drift!)
  fillBox(g, tcx, 135, tcz, tcx + 1, 137, tcz + 1, bronzeFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Shaded Arched Cedar Porch (+Z) & Unobstructed Ogee Doorway (1.55m W!)
  // ---------------------------------------------------------------------------
  const doorCX = 44;
  // Sandstone porch deck floor (y = 2..3)
  fillBox(g, wx0, 2, wz1 - 1, wx1, 3, 94, courtyardSlab, 'ashlar');
  // Cedar porch columns (outside doorway clear span x=29..59!)
  for (const colX of [16, 26, 62, 84, 105]) {
    fillBox(g, colX - 2, 2, 89, colX + 2, 8, 93, sandstone, 'ashlar');
    fillBox(g, colX - 1, 9, 90, colX + 1, 44, 92, cedarXY, 'timber');
    fillBox(g, colX - 2, 40, 89, colX + 2, 44, 93, cedarXY, 'timber');
  }
  // Overhead cedar pergola rafters spanning from main wall to porch fascia beam
  fillBox(g, wx0, 44, 89, wx1, 47, 94, cedarXY, 'timber');
  fillBox(g, wx0, 45, wz1, wx1, 47, wz1 + 2, cedarXY, 'timber');
  for (let rx = wx0 + 2; rx <= wx1 - 2; rx += 5) {
    fillBox(g, rx, 45, wz1, rx + 2, 47, 95, cedarXZ, 'timber');
  }
  // Lightweight slatted shade screen resting solidly across top of pergola beams
  for (let sz = wz1 + 3; sz <= 90; sz += 4) {
    fillBox(g, wx0 + 1, 48, sz, wx1 - 1, 48, sz + 1, wickerFn, 'timber');
  }

  // Grand pointed ogee arch tile surround framing unobstructed doorway (x = 29..59 -> 31 vox = 1.55m!)
  fillBox(g, 24, 4, wz1 - 1, 28, 39, wz1 + 2, turquoiseTile, 'glaze');
  fillBox(g, 60, 4, wz1 - 1, 64, 39, wz1 + 2, turquoiseTile, 'glaze');
  for (let x = 23; x <= 65; x += 1) {
    const dx = Math.abs(x - doorCX);
    const outer = Math.round(47 - dx * 0.52);
    const inner = dx <= 15 ? Math.round(44 - dx * 0.35) : 0;
    if (dx >= 16 && dx <= 21) {
      fillBox(g, x, 37, wz1 - 1, x, outer, wz1 + 2, turquoiseTile, 'glaze');
    } else if (dx < 16) {
      fillBox(g, x, inner + 1, wz1 - 1, x, outer, wz1 + 2, lapisTile, 'glaze');
    }
  }
  // Clear unobstructed doorway straight through into cool vaulted storehouse!
  g.clearBox(29, 4, wz1 - 7, 59, 39, wz1 + 20);
  for (let x = 29; x <= 59; x += 1) {
    const dx = Math.abs(x - doorCX);
    const innerTop = Math.round(44 - dx * 0.35);
    if (innerTop >= 40) g.clearBox(x, 40, wz1 - 7, x, innerTop, wz1 + 8);
  }
  // Swung-open carved cedar doors tucked neatly inside reveal walls
  fillBox(g, 27, 4, wz1 - 13, 28, 37, wz1 - 6, cedarXZ, 'timber');
  fillBox(g, 60, 4, wz1 - 13, 61, 37, wz1 - 6, cedarXZ, 'timber');
  // Interior glowing hanging lantern & cedar spice shelves glimpsed through wide ogee arch
  drawHangingLantern(g, 44, 48, 42, 6, ironFn, 'iron', bronzeFn, lanternGlow, 'brass');
  fillBox(g, 26, 4, 20, 62, 14, 27, cedarXY, 'timber');
  drawAmphora(g, 34, 15, 24, 9, 2.7, terracotta, 'tile', turquoiseTile, 'glaze', false);
  drawAmphora(g, 46, 15, 24, 10, 3.0, terracotta, 'tile', lapisTile, 'glaze', false);
  drawAmphora(g, 56, 15, 24, 8, 2.4, dateMahogany, 'tile', bronzeFn, 'brass', false);

  // Two ornate hanging bronze porch lanterns (strictly outside x=29..59 doorway!)
  drawHangingLantern(g, 20, 46, 80, 4, ironFn, 'iron', bronzeFn, lanternGlow, 'brass');
  drawHangingLantern(g, 72, 46, 80, 4, ironFn, 'iron', bronzeFn, lanternGlow, 'brass');
  // Glowing wall sconce beside East porch arch
  drawBracketLantern(g, 68, 28, wz1 + 1, 1, ironFn, 'iron', bronzeFn, lanternGlow, 'brass');

  // ---------------------------------------------------------------------------
  // 5. East Striped Sun-Shade Awning, Wicker Date Baskets & Terracotta Amphorae
  // ---------------------------------------------------------------------------
  // Grounded cedar posts supporting East spice-bay striped canvas awning (x=108..126)
  for (const lz of [34, 78]) {
    fillBox(g, 122, 2, lz, 124, 31, lz + 2, cedarXY, 'timber');
  }
  fillBox(g, 122, 29, 34, 124, 31, 80, cedarXY, 'timber');
  for (let x = 109; x <= 126; x += 1) {
    const t = (x - 109) / 17;
    const ay = Math.round(42 - t * 11);
    for (let z = 34; z <= 80; z += 1) {
      const stripe = Math.floor((z - 34) / 5) % 2 === 0;
      fillBox(g, x, ay, z, x, ay + 1, z, stripe ? clothCrimson : clothCream, 'fabric');
    }
    if (x === 126) {
      for (let z = 34; z <= 80; z += 1) {
        const drop = (z % 4 < 2) ? 3 : 2;
        fillBox(g, x, ay - drop, z, x, ay, z, z % 8 < 4 ? clothCrimson : clothCream, 'fabric');
      }
    }
  }

  // Wicker harvest baskets brimming with glossy mahogany desert dates!
  drawWickerBasket(g, 74, 4, 80, 8, 4.4, wickerFn, wickerRimFn, dateMahogany, 'tile', 2.8);
  drawWickerBasket(g, 87, 4, 81, 7, 3.8, wickerFn, wickerRimFn, dateMahogany, 'tile', 2.4);
  drawWickerBasket(g, 114, 3, 66, 8, 4.2, wickerFn, wickerRimFn, dateMahogany, 'tile', 2.6);
  // Open saffron & sumac linen spice sacks beside West porch column
  drawBurlapSack(g, 20, 4, 78, 3.8, 10, 3.6, clothCream, cedarXY, 'fabric', spiceSaffron, 'tile');
  drawBurlapSack(g, 18, 4, 86, 3.4, 8, 3.4, clothCream, cedarXY, 'fabric', spiceSumac, 'tile');
  // Stacked dry terracotta date-syrup amphorae (fluidContainers, initialMass: 0!)
  drawAmphora(g, 97, 4, 78, 13, 3.8, terracotta, 'tile', turquoiseTile, 'glaze', true);
  drawAmphora(g, 104, 4, 73, 11, 3.2, terracotta, 'tile', lapisTile, 'glaze', true);
  drawAmphora(g, 114, 3, 54, 12, 3.4, terracotta, 'tile', bronzeFn, 'brass', true);
  // Dry sandstone cooling cistern shell resting under East awning (initialMass: 0!)
  drawDryRectBasin(g, 110, 2, 38, 121, 49, 10, sandstone, 'stone', turquoiseTile, 'glaze', ironFn);
  // Potted desert agave/date-palm planters flanking courtyard corners
  drawDesertPalmPot(g, 12, 2, 92, terracotta, turquoiseTile, palmLeaf);
  drawDesertPalmPot(g, 120, 2, 88, terracotta, lapisTile, palmLeaf);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_storehouse_floor`,
      minX: -2.5,
      maxX: 1.8,
      minZ: -1.9,
      maxZ: 0.45,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_shaded_porch`,
      minX: -2.5,
      maxX: 2.0,
      minZ: 0.55,
      maxZ: 1.9,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_spice_bay`,
      minX: 2.0,
      maxX: 2.85,
      minZ: -1.1,
      maxZ: 1.4,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_roof_drying_terrace`,
      minX: -2.35,
      maxX: -0.5,
      minZ: -1.8,
      maxZ: 0.35,
      topY: 2.65,
      bottomY: 2.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishGranaryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    economyRole: ECONOMY_ROLE,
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
  name: '日尖风塔枣香库',
  nameEn: 'Sunspire Windcatcher Date Storehouse',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  economyRole: ECONOMY_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
