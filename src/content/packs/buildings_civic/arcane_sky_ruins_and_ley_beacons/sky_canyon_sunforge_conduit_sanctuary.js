/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/sky_canyon_sunforge_conduit_sanctuary.js
 * Canyon Sunforge Conduit Sanctuary (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 7.50m H x 6.60m D -> 140 x 150 x 132 vox):
 * - Layered red-mesa sandstone outcrop & wind-swept amber sand drifts
 * - Three-tier stepped golden-sandstone & terracotta-inlaid pyramid sanctuary with
 *   weathered corner fractures, vertical bronze conduit channels, and glowing amber-gold
 *   energy lines ascending to the crown deck
 * - Monumental unobstructed corbelled trapezoidal solar vault portal (X = 58..89, 1.60m W x 2.25m H)
 * - Twin curved Zonai-style solar collector horns framing a towering blazing amber-gold
 *   crystal prism (`emissive_rune` + `glass`) physically tethered by forged-bronze cradle
 *   arms and waist halo ring (100% 6-connected to y = 0!)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearRect,
  drawArcaneBrazier,
  drawBeam6,
  drawCrystalPrism,
  drawCurve6,
  drawHangingBanner,
  drawLine6,
  drawTiltedRing6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishSkyRuinHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './sky_ruin_helpers.js';

export const entryId = 'sky_canyon_sunforge_conduit_sanctuary';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 58..89)
export const DOOR_CLEAR_HEIGHT_M = 2.2; // 44 vox clear height (Y = 8..51)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'glass',
  'silk',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied target: X = 4..143 (140 = 7.00m), Y = 0..149 (150 = 7.50m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(148, 154, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 135;
  const cx = 74;
  const cz = 66;

  const mesaStoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xa65836,
      plane: 'xy',
      courseH: 6,
      blockW: 14,
      mortarHex: 0x69341e,
      variation: 0.08,
      seed: 5107,
    }),
    y, 0, 26, 0.78, 1.05
  );
  const goldSandstoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xdcb06d,
      plane: 'xy',
      courseH: 6,
      blockW: 14,
      mortarHex: 0x9b6e35,
      variation: 0.07,
      seed: 5119,
    }),
    y, 0, 148, 0.85, 1.05
  );
  const goldSandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd2a460,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x91672f,
    variation: 0.07,
    seed: 5147,
  });
  const sandFn = makeToneNoise(0xd4a465, 0xe8c488, 5153, 2);
  const terracottaTileFn = paint('tile', 0x9e3f27, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 });
  const brightBronzeFn = paint('metal', 0xd5a446, { variance: 0.08 });
  const forgedBronzeIronFn = paint('metal', 0x4b3c32, { variance: 0.07 });
  const ironFn = paint('metal', 0x5c534c, { variance: 0.07 });
  const silkCrimsonFn = paint('silk', 0xa63128, { variance: 0.07 });
  const silkGoldFn = paint('silk', 0xddb254, { variance: 0.06 });
  const desertSageFn = makeToneNoise(0x5d7244, 0x869a5c, 5167, 2);
  const amberGlassFn = paint('glaze', 0xf0aa34, { variance: 0.08 });
  const amberRuneFn = (x, y, z) => {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.20 + y * 0.26 + z * 0.18);
    return lerpColorHex(0xff9b1f, 0xfff3a3, wave * 0.72 + hash3(x >> 1, y >> 1, z >> 1, 5171) * 0.28);
  };

  // 1. Layered amber red-mesa bedrock plinth + wind-swept sand dunes
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 70;
      const dz = (z - cz) / 67;
      const d = Math.max(Math.abs(dx) * 0.92 + Math.abs(dz) * 0.2, Math.abs(dz) * 0.92 + Math.abs(dx) * 0.2, Math.hypot(dx, dz) * 0.96);
      if (d > 1.02 + Math.sin(x * 0.09) * 0.06) continue;
      let h = Math.max(1, Math.min(7, Math.round((1.0 - d * 0.65) * 8)));
      if (Math.abs(x - cx) <= 58 && Math.abs(z - cz) <= 52) h = 7;
      if (Math.abs(x - cx) <= 22 && z >= 114 && z <= 134) {
        h = z <= 120 ? 5 : z <= 127 ? 3 : 1;
      }
      for (let y = 0; y <= h; y += 1) {
        if (Math.abs(x - cx) <= 58 && Math.abs(z - cz) <= 52 && y >= h - 1) {
          g.set(x, y, z, goldSandstoneXZ(x, y, z), 'ashlar');
        } else if (y === h && d > 0.72) {
          const sandSweep = Math.sin(x * 0.11 + z * 0.08) * 0.5 + 0.5;
          const useSand = sandSweep > 0.44 || hash2(x >> 3, z >> 3, 5179) > 0.65;
          g.set(x, y, z, useSand ? sandFn(x, y, z) : mesaStoneFn(x, y, z), useSand ? 'sand' : 'stone');
        } else {
          g.set(x, y, z, mesaStoneFn(x, y, z), 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mesaStoneFn, 'stone');

  // Sweeping sand dune drifts against canyon corners
  fillEllipsoid(g, 20, 8, 108, 12, 3.8, 14, sandFn, 'sand');
  fillEllipsoid(g, 128, 8, 28, 13, 4.2, 13, sandFn, 'sand');
  fillEllipsoid(g, 128, 8, 106, 11, 3.5, 13, sandFn, 'sand');
  fillEllipsoid(g, 22, 8, 26, 11, 4.0, 12, sandFn, 'sand');

  // Hardy desert sage shrubs tucked in sunlit canyon crevices
  for (const [sx, sz, r] of [[24, 116, 4.5], [122, 114, 5.0], [18, 34, 4.2], [126, 36, 4.4]]) {
    fillEllipsoid(g, sx, 10, sz, r, 3.0, r, desertSageFn, 'foliage');
  }

  // 2. Three-tier stepped golden-sandstone pyramid ziggurat
  // Tier 1 (base sanctuary hall, y = 8..32)
  fillBox(g, cx - 50, 8, cz - 44, cx + 50, 32, cz + 44, goldSandstoneXY, 'ashlar');
  fillBox(g, cx - 51, 29, cz - 45, cx + 51, 32, cz + 45, terracottaTileFn, 'tile');
  fillBox(g, cx - 52, 32, cz - 46, cx + 52, 34, cz + 46, goldSandstoneXZ, 'ashlar');
  // Battered corner buttresses on Tier 1
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillBox(g, cx + sx * 46 - 6, 8, cz + sz * 40 - 6, cx + sx * 46 + 6, 35, cz + sz * 40 + 6, mesaStoneFn, 'stone');
      fillBox(g, cx + sx * 46 - 7, 22, cz + sz * 40 - 7, cx + sx * 46 + 7, 25, cz + sz * 40 + 7, brightBronzeFn, 'brass');
      fillBox(g, cx + sx * 46 - 5, 36, cz + sz * 40 - 5, cx + sx * 46 + 5, 39, cz + sz * 40 + 5, brightBronzeFn, 'brass');
      fillBox(g, cx + sx * 46 - 2, 40, cz + sz * 40 - 2, cx + sx * 46 + 2, 44, cz + sz * 40 + 2, amberRuneFn, 'emissive_rune');
    }
  }

  // Tier 2 (middle stepped deck, y = 33..56)
  fillBox(g, cx - 38, 33, cz - 34, cx + 38, 56, cz + 34, goldSandstoneXY, 'ashlar');
  fillBox(g, cx - 39, 53, cz - 35, cx + 39, 56, cz + 35, terracottaTileFn, 'tile');
  fillBox(g, cx - 40, 56, cz - 36, cx + 40, 58, cz + 36, goldSandstoneXZ, 'ashlar');

  // Tier 3 (upper solar-forge crown podium, y = 57..74)
  fillBox(g, cx - 26, 57, cz - 24, cx + 26, 74, cz + 24, goldSandstoneXY, 'ashlar');
  fillBox(g, cx - 27, 70, cz - 25, cx + 27, 73, cz + 25, forgedBronzeIronFn, 'forged_metal');
  fillBox(g, cx - 28, 74, cz - 26, cx + 28, 75, cz + 26, brightBronzeFn, 'brass');

  // Carved ancient erosion chip on NW corner of Tier 2 + fallen sandstone blocks resting in sand below
  clearRect(g, cx - 39, 44, cz - 36, cx - 30, 58, cz - 28);
  fillBox(g, cx - 58, 0, cz - 42, cx - 46, 12, cz - 30, goldSandstoneXY, 'ashlar');
  fillBox(g, cx - 54, 10, cz - 38, cx - 48, 13, cz - 32, terracottaTileFn, 'tile');

  // Continuous glowing bronze solar conduit channels ascending all 4 pyramid faces
  for (const sx of [-1, 1]) {
    // East/West side vertical conduits feeding straight into the twin horns
    fillBox(g, cx + sx * 50, 8, cz - 3, cx + sx * 51, 33, cz + 3, brightBronzeFn, 'brass');
    fillBox(g, cx + sx * 51, 10, cz - 1, cx + sx * 52, 32, cz + 1, amberRuneFn, 'emissive_rune');
    fillBox(g, cx + sx * 38, 34, cz - 3, cx + sx * 49, 36, cz + 3, brightBronzeFn, 'brass');
    fillBox(g, cx + sx * 38, 35, cz - 3, cx + sx * 39, 57, cz + 3, brightBronzeFn, 'brass');
    fillBox(g, cx + sx * 39, 36, cz - 1, cx + sx * 40, 56, cz + 1, amberRuneFn, 'emissive_rune');
    fillBox(g, cx + sx * 26, 58, cz - 3, cx + sx * 37, 60, cz + 3, brightBronzeFn, 'brass');
    fillBox(g, cx + sx * 26, 59, cz - 3, cx + sx * 27, 74, cz + 3, brightBronzeFn, 'brass');
    fillBox(g, cx + sx * 27, 60, cz - 1, cx + sx * 28, 73, cz + 1, amberRuneFn, 'emissive_rune');
  }
  // Rear (-Z) conduit channel
  fillBox(g, cx - 4, 8, cz - 45, cx + 4, 33, cz - 44, brightBronzeFn, 'brass');
  fillBox(g, cx - 2, 10, cz - 46, cx + 2, 31, cz - 45, amberRuneFn, 'emissive_rune');
  fillBox(g, cx - 4, 34, cz - 35, cx + 4, 57, cz - 34, brightBronzeFn, 'brass');
  fillBox(g, cx - 2, 36, cz - 36, cx + 2, 55, cz - 35, amberRuneFn, 'emissive_rune');
  fillBox(g, cx - 4, 58, cz - 25, cx + 4, 74, cz - 24, brightBronzeFn, 'brass');
  fillBox(g, cx - 2, 60, cz - 26, cx + 2, 72, cz - 25, amberRuneFn, 'emissive_rune');

  // Grand ceremonial approach stairs (+Z), cheek balustrades & sun-braziers
  fillBox(g, cx - 24, 0, 114, cx + 24, 5, 120, goldSandstoneXZ, 'ashlar');
  fillBox(g, cx - 26, 0, 121, cx + 26, 3, 127, goldSandstoneXZ, 'ashlar');
  fillBox(g, cx - 28, 0, 128, cx + 28, 1, 134, goldSandstoneXZ, 'ashlar');
  // Stepped low cheek-walls framing stairs
  for (const sx of [-1, 1]) {
    fillBox(g, cx + sx * 25 - 1, 0, 114, cx + sx * 25 + 1, 8, 121, mesaStoneFn, 'stone');
    fillBox(g, cx + sx * 27 - 1, 0, 121, cx + sx * 27 + 1, 5, 128, mesaStoneFn, 'stone');
  }
  fillBox(g, cx - 2, 7, 90, cx + 2, 7, 113, amberRuneFn, 'emissive_rune');
  drawArcaneBrazier(g, cx - 24, 8, 113, brightBronzeFn, 'brass', amberRuneFn, 3.2);
  drawArcaneBrazier(g, cx + 24, 8, 113, brightBronzeFn, 'brass', amberRuneFn, 3.2);

  // Monumental corbelled projecting solar portal frame (+Z front face)
  fillBox(g, cx - 24, 8, cz + 44, cx - 16, 54, cz + 50, mesaStoneFn, 'stone');
  fillBox(g, cx + 16, 8, cz + 44, cx + 24, 54, cz + 50, mesaStoneFn, 'stone');
  fillBox(g, cx - 26, 51, cz + 44, cx + 26, 57, cz + 51, brightBronzeFn, 'brass');
  fillBox(g, cx - 20, 52, cz + 51, cx + 20, 55, cz + 52, amberRuneFn, 'emissive_rune');
  // Corbelled gold chevron hood above portal lintel
  for (let s = 0; s < 5; s += 1) {
    fillBox(g, cx - 22 + s * 3, 57 + s * 2, cz + 38, cx + 22 - s * 3, 58 + s * 2, cz + 48 - s, terracottaTileFn, 'tile');
  }
  // Vertical glowing rune portal jamb inlays
  fillBox(g, cx - 21, 12, cz + 50, cx - 19, 48, cz + 51, amberRuneFn, 'emissive_rune');
  fillBox(g, cx + 19, 12, cz + 50, cx + 21, 48, cz + 51, amberRuneFn, 'emissive_rune');

  // Crimson-and-gold Sunspire sanctuary banners flanking portal (outside 1.60m passage!)
  drawHangingBanner(g, cx - 32, 32, cz + 44, 'z', 1, 4, 20, silkCrimsonFn, silkGoldFn, brightBronzeFn, 'silk', 'brass');
  drawHangingBanner(g, cx + 32, 32, cz + 44, 'z', 1, 4, 20, silkCrimsonFn, silkGoldFn, brightBronzeFn, 'silk', 'brass');

  // 3. Monumental twin curved solar collector horns cradling the blazing prism!
  for (const side of [-1, 1]) {
    // Stepped sandstone/bronze horn root sockets grounded straight onto Tier 3 podium (y = 74)
    const bx = cx + side * 20;
    fillBox(g, bx - 7, 72, cz - 7, bx + 7, 82, cz + 7, mesaStoneFn, 'stone');
    fillBox(g, bx - 6, 78, cz - 6, bx + 6, 85, cz + 6, brightBronzeFn, 'brass');

    // Outer sandstone spine curve sweeping out to ±48 and curving inward to ±22 at Y = 149
    const spinePts = [
      [cx + side * 20, 78, cz],
      [cx + side * 34, 90, cz],
      [cx + side * 46, 108, cz],
      [cx + side * 47, 125, cz],
      [cx + side * 38, 138, cz],
      [cx + side * 23, 145, cz],
    ];
    drawCurve6(g, spinePts, (t) => 5.6 - t * 2.8, goldSandstoneXY, 'ashlar');

    // Inner forged-bronze mirror collector face curving alongside the spine
    const mirrorPts = [
      [cx + side * 18, 81, cz],
      [cx + side * 30, 92, cz],
      [cx + side * 41, 109, cz],
      [cx + side * 42, 124, cz],
      [cx + side * 34, 136, cz],
      [cx + side * 21, 144, cz],
    ];
    drawCurve6(g, mirrorPts, (t) => 3.2 - t * 1.1, brightBronzeFn, 'brass');

    // Continuous blazing amber-gold emissive conduit strip on inner focal rim + front/rear horn faces
    const runePts = [
      [cx + side * 16, 83, cz],
      [cx + side * 27, 94, cz],
      [cx + side * 38, 110, cz],
      [cx + side * 39, 123, cz],
      [cx + side * 31, 134, cz],
      [cx + side * 20, 142, cz],
    ];
    drawCurve6(g, runePts, () => 1.75, amberRuneFn, 'emissive_rune');
    drawCurve6(g, runePts.map(([px, py, pz]) => [px, py, pz + 2.5]), () => 1.05, amberRuneFn, 'emissive_rune');
    drawCurve6(g, runePts.map(([px, py, pz]) => [px, py, pz - 2.5]), () => 1.05, amberRuneFn, 'emissive_rune');

    // Forged-iron collar bands wrapping horn at key joints
    for (const [hx, hy] of [[34, 91], [46, 108], [46, 125], [36, 138]]) {
      fillBox(g, cx + side * hx - 5, hy - 2, cz - 6, cx + side * hx + 5, hy + 2, cz + 6, forgedBronzeIronFn, 'forged_metal');
    }
    // Reinforced 2x2x2 tip cap pinned exactly to Y = 149 (even-aligned LOD1 survival!)
    fillBox(g, cx + side * 21 - 2, 146, cz - 2, cx + side * 21 + 2, 149, cz + 2, brightBronzeFn, 'brass');
  }

  // 4. Blazing tethered amber-gold crystal prism (100% 6-CONNECTED via pedestal, side cradles & halo!)
  const prismCY = 114;
  // Central stepped summit bronze pedestal rising up into prism lower tip
  fillCylinder(g, cx, cz, 75, 80, 11, forgedBronzeIronFn, 'forged_metal');
  fillCylinder(g, cx, cz, 81, 86, 7.5, brightBronzeFn, 'brass');
  fillCylinder(g, cx, cz, 87, 93, 4.2, ironFn, 'iron');
  fillBox(g, cx - 2, 92, cz - 2, cx + 2, 98, cz + 2, brightBronzeFn, 'brass');
  // Forged-bronze lower cup prongs cradling prism belly
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    drawBeam6(
      g,
      cx + Math.cos(ang) * 7, 84, cz + Math.sin(ang) * 7,
      cx + Math.cos(ang) * 11, 102, cz + Math.sin(ang) * 11,
      forgedBronzeIronFn, 'forged_metal', 1, 1, 1
    );
  }
  // Horizontal heavy bronze energy-tether struts bridging horn mid-curves straight into prism waist halo!
  drawBeam6(g, cx - 39, prismCY - 1, cz - 1, cx + 39, prismCY - 1, cz - 1, brightBronzeFn, 'brass', 0, 2, 2);
  drawLine6(g, cx - 37, prismCY, cz, cx + 37, prismCY, cz, amberRuneFn, 'emissive_rune', 1.15);
  // Tilted equatorial bronze containment halo around crystal prism waist (anchored directly on tether struts!)
  drawTiltedRing6(g, cx, prismCY, cz, 19.5, 1.85, 0.22, 0.0, 0.0, brightBronzeFn, 'brass', {
    runeEvery: 14,
    runeColor: amberRuneFn,
  });
  drawTiltedRing6(g, cx, prismCY, cz, 19.5, 1.55, -0.34, 0.0, 0.0, forgedBronzeIronFn, 'forged_metal');

  // Towering faceted amber-gold solar crystal prism (Y = 96..132!)
  drawCrystalPrism(g, cx, prismCY, cz, 10.6, 18.5, amberRuneFn, amberGlassFn, 'emissive_rune', 'glass');

  // 5. Carve honest unobstructed trapezoidal solar vault portal chamber (X = 58..89 = 1.60m, Y = 8..51 = 2.20m)
  clearRect(g, 58, 8, cz + 18, 89, 51, 134);
  // Subtle recessed sanctuary glowing altar wall deep inside chamber (Z = cz + 17)
  fillBox(g, cx - 9, 10, cz + 15, cx + 9, 32, cz + 17, forgedBronzeIronFn, 'forged_metal');
  fillBox(g, cx - 5, 13, cz + 17, cx + 5, 29, cz + 18, amberRuneFn, 'emissive_rune');
  fillBox(g, cx - 8, 8, cz + 18, cx + 8, 12, cz + 25, brightBronzeFn, 'brass');
  fillBox(g, cx - 3, 13, cz + 20, cx + 3, 19, cz + 24, amberRuneFn, 'emissive_rune');
  // Re-ensure portal corridor Z >= cz + 26 is 100% spotless clear!
  clearRect(g, 58, 8, cz + 26, 89, 51, 134);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_vestibule_terrace`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 1.2,
      maxZ: 2.5,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_chamber`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -0.2,
      maxZ: 2.2,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tier2_terrace`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.7,
      maxZ: -1.2,
      topY: 2.95,
      bottomY: 2.8,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -1.3,
      maxX: 1.3,
      minZ: 2.5,
      maxZ: 3.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishSkyRuinHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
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
  name: '赤峡烈阳导能金字塔圣殿',
  nameEn: 'Canyon Sunforge Conduit Sanctuary',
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
