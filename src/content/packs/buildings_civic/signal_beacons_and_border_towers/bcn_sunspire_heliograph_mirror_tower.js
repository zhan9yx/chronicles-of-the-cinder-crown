/**
 * @file src/content/packs/buildings_civic/signal_beacons_and_border_towers/bcn_sunspire_heliograph_mirror_tower.js
 * Desert Sun-Mirror Heliograph Tower (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 9.00m H x 5.40m D -> 108 x 180 x 108 vox):
 * - Stepped warm ochre sandstone podium with wind-drifted canyon sand pockets, turquoise
 *   ceramic mosaic risers (`glaze`), and terracotta desert agave/palm planters (`foliage`)
 * - Deeply recessed horseshoe Moorish doorway (1.30m clear width x 2.10m height) framed in
 *   cobalt-and-turquoise glazed alfiz mosaic tiling leading into a lit hollow vestibule
 * - Striped desert cloth shade canopy alcove on a carved cedar pergola flanking the east side
 * - Slender stepped ochre-and-lime-plaster semaphore spire banded with turquoise glazed tile
 *   friezes, glowing mashrabiya lattice slits, muqarnas corbel balconies, and saffron banners
 * - Articulated brass-ringed gimbal yoke holding a concave parabolic golden sun-mirror
 *   reflector tilted skyward/forward, iron rear lattice ribs, 4 brass spider struts suspending
 *   a blazing amber sun-prism crystal (`emissive_rune`), and brass meridian astrolabe finial
 *   peaking cleanly at 9.00m exact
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
  drawLine6,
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

export const entryId = 'bcn_sunspire_heliograph_mirror_tower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.3; // 26 vox unobstructed horseshoe portal (X = 43..68)
export const DOOR_CLEAR_HEIGHT_M = 2.1; // 42 vox unobstructed height (Y = 10..51)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'plaster',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

export const ALERT_ESCALATION = Object.freeze({
  channel: 'heliograph_sun_mirror',
  states: Object.freeze({
    quiet_watch: 'Mirror hooded at neutral zenith, calm steady sun-prism',
    caution: 'Slow horizon sweep, paired amber shutter flashes',
    high_alert: 'Locked relay beam toward neighboring watchtower',
    crisis_signal: 'Rapid triple-flash shutter cadence and full prism flare',
  }),
});

function drawDesertPlanter(g, cx, yBase, cz, potFn, soilFn, leafFn) {
  fillCylinder(g, cx, cz, yBase, yBase + 4, 4.2, potFn, 'tile');
  fillCylinder(g, cx, cz, yBase + 5, yBase + 6, 4.8, potFn, 'tile');
  fillCylinder(g, cx, cz, yBase + 6, yBase + 6, 3.8, soilFn, 'sand');
  // Spiky agave/date-palm fronds radiating upward cleanly (6-connected!)
  fillBox(g, cx - 1, yBase + 7, cz - 1, cx + 1, yBase + 13, cz + 1, leafFn, 'foliage');
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    drawLine6(
      g,
      cx, yBase + 8, cz,
      cx + Math.cos(a) * 5.2, yBase + 12 + (i % 2) * 2, cz + Math.sin(a) * 5.2,
      leafFn, 'foliage', 0.95
    );
  }
}

function buildGrid() {
  // Exact even..odd occupied bounds: X = 2..109 (108 = 5.40m), Y = 0..179 (180 = 9.00m), Z = 2..109 (108 = 5.40m)
  const g = new VoxelCraftGrid(112, 184, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 109;
  const zMin = 2;
  const zMax = 109;
  const cx = 56;
  const cz = 56;
  const tcz = 52;

  const canyonStone = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xa66b43,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x6b4128,
      variation: 0.08,
      seed: 7103,
    }),
    y, 0, 24, 0.82, 1.07
  );
  const ochreAshlar = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xd0a268,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x8f693e,
      variation: 0.07,
      seed: 7109,
    }),
    y, 10, 128, 0.88, 1.06
  );
  const ochreDeck = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc89a60,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x876238,
    variation: 0.07,
    seed: 7121,
  });
  const limePlaster = paint('plaster', 0xe6d4b2, { plane: 'xy', variance: 0.06 });
  const sandFn = makeToneNoise(0xd8ad6b, 0xecd099, 7127, 2);
  const cedarTimber = paint('timber', 0x6a4326, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const terracottaTile = paint('tile', 0xb65432, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 });
  const mosaicGlaze = (x, y, z) => {
    const checker = ((Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) & 1) === 0;
    return checker ? lerpColorHex(0x1f8fa0, 0x3bc2cc, hash3(x >> 1, y >> 1, z >> 1, 7129)) : lerpColorHex(0x1d4785, 0x346bc0, hash2(x >> 1, z >> 1, 7151));
  };
  const goldMirror = (x, y, z) => lerpColorHex(0xc99220, 0xf5d469, (Math.sin((x - cx) * 0.25 + (y - 151) * 0.22) * 0.5 + 0.5) * 0.72 + 0.18);
  const brassRich = (x, y, z) => lerpColorHex(0x9a6d25, 0xd9b04a, (Math.sin((x + y + z) * 0.22) * 0.5 + 0.5) * 0.65 + 0.2);
  const ironFn = paint('metal', 0x2b2c32, { variance: 0.06 });
  const sunPrism = (x, y, z) => lerpColorHex(0xff9b18, 0xfff08a, hash3(x >> 1, y >> 1, z >> 1, 7159));
  const saffronCloth = (x, y, z) => shadeColorHex(0xc97b1e, hash3(x >> 2, y >> 2, z >> 2, 7177) > 0.5 ? 1.08 : 0.90);
  const tealCloth = (x, y, z) => shadeColorHex(0x186a7a, hash3(x >> 2, y >> 2, z >> 2, 7187) > 0.5 ? 1.08 : 0.90);
  const creamStripe = makeToneNoise(0xe3d6bc, 0xefe5d0, 7193, 1);
  const canopyStripe = (x, y, z) => (Math.floor((z + 1) / 4) % 2 === 0 ? creamStripe(x, y, z) : shadeColorHex(0xb8462c, 1.0));
  const palmLeaf = makeToneNoise(0x2e6e3e, 0x569654, 7207, 1);

  // 1) Stepped Warm Ochre Sandstone Podium & Drifted Canyon Sand (Y = 0..9)
  for (let y = 0; y <= 9; y += 1) {
    const r = y < 4 ? 46 : y < 7 ? 42 : 38;
    fillOctPrism(g, cx, tcz, y, y, r, y === 9 ? ochreDeck : canyonStone, y < 6 ? 'stone' : 'ashlar');
  }
  // Glazed turquoise mosaic riser trim band wrapping upper podium
  fillOctPrism(g, cx, tcz, 8, 8, 39.2, mosaicGlaze, 'glaze', 36.8);
  // Pin exact even..odd bounds (X=2..109, Z=2..109) blended seamlessly inside stepped sandstone dune shelves
  for (const [sx, sz, rx, rz, h] of [
    [10, 56, 8, 12, 6],
    [101, 56, 8, 12, 6],
    [56, 10, 12, 8, 6],
    [18, 22, 11, 10, 6],
    [94, 24, 10, 11, 5],
    [16, 76, 10, 11, 5],
    [94, 86, 9, 9, 5],
    [22, 92, 9, 8, 4],
  ]) {
    fillEllipsoid(g, sx, 1, sz, rx, h * 0.85, rz, sandFn, 'sand');
    fillBox(g, sx - 2, 0, sz - 2, sx + 2, 2, sz + 2, sandFn, 'sand');
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, canyonStone, 'stone');
  // Front approach stairs rising cleanly to portal threshold (Y = 0..9)
  for (let s = 0; s < 3; s += 1) {
    const z0 = 109 - s * 8 - 8;
    const z1 = 109 - s * 8;
    fillBox(g, cx - 16, 0, z0, cx + 15, s * 3 + 2, z1, ochreAshlar, 'ashlar');
    fillBox(g, cx - 16, s * 3 + 3, z0, cx + 15, s * 3 + 3, z1, ochreDeck, 'ashlar');
  }
  // Terracotta oasis planters framing the stepped desert entry
  drawDesertPlanter(g, 30, 6, 86, terracottaTile, sandFn, palmLeaf);
  drawDesertPlanter(g, 82, 6, 86, terracottaTile, sandFn, palmLeaf);

  // 2) Striped Shade Canopy Alcove flanking East Shoulder (X = 82..105, Z = 36..72)
  // Raised shade bench alcove platform
  fillBox(g, 82, 0, 36, 105, 9, 72, canyonStone, 'stone');
  fillBox(g, 82, 10, 36, 105, 10, 72, ochreDeck, 'ashlar');
  // Cedar pergola columns anchored down into stone alcove floor
  for (const [px, pz] of [[102, 38], [102, 70], [88, 38], [88, 70]]) {
    fillBox(g, px - 1, 11, pz - 1, px + 1, 36, pz + 1, cedarTimber, 'timber');
    fillBox(g, px - 2, 11, pz - 2, px + 2, 13, pz + 2, ochreAshlar, 'ashlar');
    fillBox(g, px - 1, 34, pz - 1, px + 1, 35, pz + 1, brassRich, 'brass');
  }
  // Sloped cedar rafters & crisp cream-and-terracotta striped shade cloth awning!
  for (let i = 0; i <= 18; i += 1) {
    const x = 86 + i;
    const y = 39 - Math.floor(i * 0.25);
    fillBox(g, x, y, 36, x, y + 1, 72, canopyStripe, 'fabric');
    if (i % 6 === 0) {
      fillBox(g, x, y - 1, 36, x, y - 1, 72, cedarTimber, 'timber');
    }
  }
  // Valance fringe along outer east edge
  for (let z = 36; z <= 72; z += 1) {
    if ((z % 3) !== 0) fillBox(g, 104, 32, z, 104, 34, z, canopyStripe, 'fabric');
  }

  // 3) Slender Stepped Ochre Sandstone Semaphore Spire (Y = 10..116)
  // Lower Square Bastion Base (Y = 10..48) transitioning to tapering octagonal minaret shaft!
  for (let y = 10; y <= 48; y += 1) {
    const r = 28 - Math.max(0, (y - 36) * 0.16);
    fillBox(g, cx - Math.round(r), y, tcz - Math.round(r), cx + Math.round(r) - 1, y, tcz + Math.round(r) - 1, (y >= 20 && y <= 42) ? limePlaster : ochreAshlar, (y >= 20 && y <= 42) ? 'plaster' : 'ashlar');
  }
  // Hollow vestibule carved inside lower tower core so horseshoe portal opens deeply!
  g.clearBox(cx - 17, 10, tcz - 16, cx + 16, 51, tcz + 16);
  // Corner carved ochre pilaster buttresses on lower square block
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * 27;
      const pz = tcz + sz * 27;
      fillBox(g, px - 3, 10, pz - 3, px + 3, 50, pz + 3, ochreAshlar, 'ashlar');
      fillBox(g, px - 3, 48, pz - 3, px + 3, 49, pz + 3, mosaicGlaze, 'glaze');
    }
  }
  // Hanging pierced brass lamp glowing inside shaded vestibule
  fillBox(g, cx - 1, 43, tcz + 3, cx + 1, 51, tcz + 5, brassRich, 'brass');
  fillBox(g, cx - 2, 37, tcz + 2, cx + 2, 42, tcz + 6, sunPrism, 'emissive_rune');
  fillBox(g, cx - 3, 36, tcz + 1, cx + 3, 36, tcz + 7, brassRich, 'brass');

  // Mid octagonal transition collar + turquoise glazed frieze (Y = 48..57, solid core for full load transfer)
  fillOctPrism(g, cx, tcz, 48, 52, 29.0, ochreAshlar, 'ashlar');
  fillOctPrism(g, cx, tcz, 52, 54, 29.8, mosaicGlaze, 'glaze');
  fillOctPrism(g, cx, tcz, 55, 57, 28.0, brassRich, 'brass');

  // Upper Slender Tapering Octagonal Semaphore Shaft (Y = 57..116)
  for (let y = 57; y <= 116; y += 1) {
    const t = (y - 57) / 59;
    const outerR = 23.5 - t * 6.5;
    const innerR = outerR - 5.5;
    const usePlaster = (y >= 66 && y < 78) || (y >= 88 && y < 100);
    const isGlazeBand = y === 65 || y === 79 || y === 87 || y === 101 || y === 112;
    if (isGlazeBand) {
      fillOctPrism(g, cx, tcz, y, y + 1, outerR + 1.0, mosaicGlaze, 'glaze', innerR);
    } else if (y === 83 || y === 106) {
      fillOctPrism(g, cx, tcz, y, y + 1, outerR + 1.2, brassRich, 'brass', innerR);
    } else {
      fillOctPrism(g, cx, tcz, y, y, outerR, usePlaster ? limePlaster : ochreAshlar, usePlaster ? 'plaster' : 'ashlar', innerR);
    }
  }
  // Stepped mid-height semaphore lookout ledge (muqarnas corbel balcony at Y = 80..86)
  for (let y = 78; y <= 82; y += 1) {
    fillOctPrism(g, cx, tcz, y, y, 19.5 + (y - 77) * 1.4, ochreAshlar, 'ashlar', 14.0);
  }

  // 4) Recessed Horseshoe Moorish Doorway (+Z, exact 26 vox = 1.30m clear width X=43..68, Y=10..51)
  // Rectangular glazed mosaic alfiz surround frame
  fillBox(g, cx - 20, 10, 77, cx + 19, 55, 83, mosaicGlaze, 'glaze');
  fillBox(g, cx - 18, 10, 78, cx + 17, 53, 84, ochreAshlar, 'ashlar');
  // Clear main portal passage strictly unobstructed (X=43..68, Y=10..51, Z=60..109)
  g.clearBox(43, 10, 60, 68, 51, 109);
  // Subtle curved horseshoe arch spandrels sitting STRICTLY outside X=43..68 (decorative upper crown above Y=51!)
  for (let i = 0; i <= 5; i += 1) {
    fillBox(g, 40 + i, 52, 81, 43 + i, 52, 85, mosaicGlaze, 'glaze');
    fillBox(g, 68 - i, 52, 81, 71 - i, 52, 85, mosaicGlaze, 'glaze');
  }
  fillBox(g, 45, 53, 81, 66, 54, 85, ochreAshlar, 'ashlar');
  fillBox(g, 52, 54, 83, 59, 56, 86, brassRich, 'brass'); // Keystone solar medallion
  // Carved timber jamb leaves swung inward flush beside doorway
  fillBox(g, 41, 10, 77, 42, 48, 82, cedarTimber, 'timber');
  fillBox(g, 69, 10, 77, 70, 48, 82, cedarTimber, 'timber');
  // Hanging brass Moorish sconces flanking the alfiz frame
  drawWallSconce(g, 37, 26, 84, 'z', 1, ironFn, brassRich, sunPrism);
  drawWallSconce(g, 73, 26, 84, 'z', 1, ironFn, brassRich, sunPrism);

  // 5) Glowing Mashrabiya Lancet Slits & Saffron/Teal Semaphore Pennants
  drawLancetWindow(g, cx, 64, 76, 73, 'z', 1, 2, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');
  drawLancetWindow(g, cx, 32, 44, 24, 'z', -1, 3, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');
  drawLancetWindow(g, cx, 64, 76, 30, 'z', -1, 2, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');
  drawLancetWindow(g, cx, 64, 76, 77, 'x', 1, 2, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');
  drawLancetWindow(g, cx, 64, 76, 35, 'x', -1, 2, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');
  drawLancetWindow(g, cx, 30, 44, 28, 'x', -1, 3, ochreAshlar, cedarTimber, null, sunPrism, 'timber', 'glaze');

  // Saffron & teal desert semaphore banners projecting cleanly proud of tapered upper shaft (zero clipping!)
  drawHangingBanner(g, cx, 108, 72, 'z', 1, 4, 18, saffronCloth, mosaicGlaze, brassRich, 'fabric', 'brass');
  drawHangingBanner(g, cx, 108, 32, 'z', -1, 4, 18, tealCloth, creamStripe, brassRich, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 108, 76, 'x', 1, 4, 18, tealCloth, creamStripe, brassRich, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 108, 36, 'x', -1, 4, 18, saffronCloth, mosaicGlaze, brassRich, 'fabric', 'brass');
  // Decorative turquoise mosaic flanking pilasters on rear (-Z) and west (-X) lower bastion faces
  for (const ox of [-16, 15]) {
    fillBox(g, cx + ox - 2, 16, 23, cx + ox + 1, 42, 24, ochreAshlar, 'ashlar');
    fillBox(g, cx + ox - 1, 18, 22, cx + ox, 38, 23, mosaicGlaze, 'glaze');
  }
  for (const oz of [-14, 13]) {
    fillBox(g, 27, 16, tcz + oz - 2, 28, 42, tcz + oz + 1, ochreAshlar, 'ashlar');
    fillBox(g, 26, 18, tcz + oz - 1, 27, 38, tcz + oz, mosaicGlaze, 'glaze');
  }

  // 6) Muqarnas Corbeled Heliograph Observatory Deck (Y = 112..126, walkable SurfaceSpan!)
  for (let y = 112; y <= 119; y += 1) {
    const flare = (y - 111) * 2.1;
    fillOctPrism(g, cx, tcz, y, y, 17.0 + flare, y % 2 === 0 ? ochreAshlar : limePlaster, y % 2 === 0 ? 'ashlar' : 'plaster', 12.0);
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 22;
    const rz = tcz + Math.sin(a) * 22;
    fillBox(g, rx - 1, 110, rz - 1, rx + 1, 118, rz + 1, ochreAshlar, 'ashlar');
  }
  // Solid octagonal heliograph floor deck at Y = 120..122
  fillOctPrism(g, cx, tcz, 120, 122, 33.5, ochreDeck, 'ashlar');
  fillOctPrism(g, cx, tcz, 120, 121, 34.2, mosaicGlaze, 'glaze', 31.8);
  // Low crenellated desert parapet with turquoise inset tiles & brass rail finials
  for (let dz = -35; dz <= 35; dz += 1) {
    for (let dx = -35; dx <= 35; dx += 1) {
      const n = octNorm(dx, dz, 33.0);
      if (n < 0.93 || n > 1.02) continue;
      fillBox(g, cx + dx, 123, tcz + dz, cx + dx, 126, tcz + dz, ochreAshlar, 'ashlar');
      if ((Math.abs(dx) + Math.abs(dz)) % 6 < 2) {
        fillBox(g, cx + dx, 127, tcz + dz, cx + dx, 129, tcz + dz, brassRich, 'brass');
      }
    }
  }

  // 7) Articulated Brass Gimbal Yoke, Concave Parabolic Golden Sun-Mirror & Sun-Prism! (Y = 123..179)
  // Azimuth geared rotating drum pedestal
  fillCylinder(g, cx, tcz, 123, 130, 9.5, ironFn, 'iron');
  fillCylinder(g, cx, tcz, 126, 128, 11.2, brassRich, 'brass', 8.5);
  fillCylinder(g, cx, tcz, 131, 134, 7.6, brassRich, 'brass');
  // Base gimbal cross-beam spanning left/right trunnion arms
  fillBox(g, cx - 19, 132, tcz - 2, cx + 18, 135, tcz + 2, brassRich, 'brass');
  // Left & Right sweeping arched brass gimbal yoke arms up to trunnion hubs (Y = 151)
  for (const s of [-1, 1]) {
    drawBeam6(g, cx + s * 17, 134, tcz, cx + s * 18, 151, tcz, brassRich, 'brass', 2, 1, 2);
    // Trunnion bearing collar hub
    fillBox(g, cx + s * 16 - 1, 148, tcz - 3, cx + s * 19 + 1, 154, tcz + 3, ironFn, 'iron');
    fillBox(g, cx + s * 16, 149, tcz - 2, cx + s * 19, 153, tcz + 2, brassRich, 'brass');
  }
  // Articulated iron-and-brass elevation gear wheel on east hub
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const wy = 151 + Math.round(Math.sin(a) * 6.5);
    const wz = tcz + Math.round(Math.cos(a) * 6.5);
    fillBox(g, cx + 21, wy - 1, wz - 1, cx + 22, wy + 1, wz + 1, ironFn, 'iron');
  }
  drawLine6(g, cx + 21, 145, tcz, cx + 21, 157, tcz, brassRich, 'brass', 0.9);
  drawLine6(g, cx + 21, 151, tcz - 6, cx + 21, 151, tcz + 6, brassRich, 'brass', 0.9);

  // Concave Stepped Parabolic Golden Sun-Mirror Dish (tilted skyward/forward facing +Z!)
  const tilt = 0.28; // ~16 deg upward tilt
  const sinT = Math.sin(tilt);
  const cosT = Math.cos(tilt);
  const dishCenterX = cx;
  const dishCenterY = 151;
  const dishCenterZ = tcz - 4;
  const maxDishR = 16.0;

  for (let v = -17; v <= 17; v += 1) {
    for (let u = -17; u <= 17; u += 1) {
      const r = Math.hypot(u, v);
      if (r > maxDishR + 0.5) continue;
      // Parabolic concavity curve pushing outer rim forward toward focus!
      const d = 0.032 * r * r;
      const isOuterRim = r >= maxDishR - 1.5;
      for (let step = 0; step <= 4; step += 1) {
        const thick = step * 0.65;
        const localZ = d - thick;
        // Rotate (u, v, localZ) around X-axis by tilt upward (+Z -> +Y)
        const wy = Math.round(dishCenterY + v * cosT + localZ * sinT);
        const wz = Math.round(dishCenterZ - v * sinT + localZ * cosT);
        const wx = Math.round(dishCenterX + u);
        if (!g.inBounds(wx, wy, wz)) continue;
        if (step <= 1) {
          // Polished concave reflective golden dish interior + outer brass bezel ring
          const isGlint = r < 6.5 || (Math.abs(r - 11.0) < 0.9);
          g.set(wx, wy, wz, isOuterRim ? brassRich(wx, wy, wz) : isGlint ? sunPrism(wx, wy, wz) : goldMirror(wx, wy, wz), 'brass');
        } else if (step <= 2) {
          g.set(wx, wy, wz, brassRich(wx, wy, wz), 'brass');
        } else {
          // Dark forged-iron structural rear backing ribs for crisp back-angle contrast!
          const rib = (Math.abs(u) <= 1 || Math.abs(v) <= 1 || Math.abs(Math.abs(u) - Math.abs(v)) <= 1 || isOuterRim);
          g.set(wx, wy, wz, rib ? ironFn(wx, wy, wz) : brassRich(wx, wy, wz), rib ? 'iron' : 'brass');
        }
      }
    }
  }
  // Connect dish edges directly into left/right gimbal trunnions so assembly is 100% 6-connected!
  drawBeam6(g, cx - 18, 151, tcz, cx - 14, 151, dishCenterZ + 5, brassRich, 'brass', 2, 2, 2);
  drawBeam6(g, cx + 14, 151, dishCenterZ + 5, cx + 18, 151, tcz, brassRich, 'brass', 2, 2, 2);

  // Focal Blazing Amber Sun-Prism Crystal (`emissive_rune`) held squarely by 4 brass spider struts!
  const focusX = cx;
  const focusY = Math.round(dishCenterY + 13.5 * sinT + 1.0); // ~156
  const focusZ = Math.round(dishCenterZ + 13.5 * cosT + 4.0); // ~65 (well within Z <= 109!)
  for (let dy = -6; dy <= 6; dy += 1) {
    const span = Math.max(1, Math.round(5.6 * (1 - Math.abs(dy) / 6.8)));
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > span + 1) continue;
        g.set(focusX + dx, focusY + dy, focusZ + dz, sunPrism(focusX + dx, focusY + dy, focusZ + dz), 'emissive_rune');
      }
    }
  }
  // Brass bezel collars gripping top and bottom tips of the sun-prism
  fillBox(g, focusX - 2, focusY - 7, focusZ - 2, focusX + 2, focusY - 6, focusZ + 2, brassRich, 'brass');
  fillBox(g, focusX - 2, focusY + 6, focusZ - 2, focusX + 2, focusY + 7, focusZ + 2, brassRich, 'brass');
  // 4 thick 6-connected brass focal spider struts from dish cardinal rim directly to prism collars
  drawLine6(g, cx - 14, 151, dishCenterZ + 6, focusX - 2, focusY, focusZ, brassRich, 'brass', 1.05);
  drawLine6(g, cx + 14, 151, dishCenterZ + 6, focusX + 2, focusY, focusZ, brassRich, 'brass', 1.05);
  drawLine6(g, cx, 166, dishCenterZ + 2, focusX, focusY + 6, focusZ, brassRich, 'brass', 1.05);
  drawLine6(g, cx, 136, dishCenterZ + 10, focusX, focusY - 6, focusZ, brassRich, 'brass', 1.05);

  // Sweeping Overhead Brass Meridian Astrolabe Arch & Solar Finial (exact even..odd tip at Y = 179!)
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI;
    const ax = cx + Math.cos(a) * 18.5;
    const ay = 151 + Math.sin(a) * 21.5;
    fillBox(g, Math.round(ax) - 1, Math.round(ay) - 1, tcz - 1, Math.round(ax) + 1, Math.round(ay) + 1, tcz + 1, brassRich, 'brass');
  }
  // Finial solar disc & exact 2x2x2 tip anchored at Y = 178..179 (9.00m exact!)
  fillBox(g, cx - 3, 172, tcz - 1, cx + 2, 175, tcz, brassRich, 'brass');
  fillBox(g, cx - 1, 173, tcz - 1, cx, 179, tcz, brassRich, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_sandstone_podium`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 1.5,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_stairs`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 1.5,
      maxZ: 2.65,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_passage`,
      minX: -0.65,
      maxX: 0.65,
      minZ: 0.2,
      maxZ: 1.5,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_shade_alcove`,
      minX: 1.3,
      maxX: 2.45,
      minZ: -1.0,
      maxZ: 0.8,
      topY: 0.55,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_heliograph_deck`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.8,
      maxZ: 1.4,
      topY: 6.15,
      bottomY: 6.0,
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
  name: '日尖太阳镜回光信号塔',
  nameEn: 'Sunspire Heliograph Mirror Tower',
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
