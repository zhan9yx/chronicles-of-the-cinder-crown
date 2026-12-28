/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/sky_alpine_windtemple_bell_colonnade.js
 * Alpine Windtemple Bell Colonnade (`alpine_snowpeak`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 7.10m H x 6.00m D -> 144 x 142 x 120 vox):
 * - Windswept pale-granite alpine ridge plinth half-draped in sculpted snowdrifts & ice spears
 * - Weathered colonnade of fluted pale-granite pillars (outer columns fractured asymmetrically
 *   with fallen drum segments buried in snow) framing an unobstructed >= 1.80m central portal
 * - Monumental double-tier cantilevered sky-chime architrave & upturned slate temple eaves
 *   suspending five graduated bronze temple bells/wind-chimes on thick 2x2 forged-iron rods
 * - Sheltered central sanctuary dais inlaid with glowing ice-blue rune altar & crystalline cradle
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
  drawFlutedColumn,
  drawHangingBanner,
  drawIcicle,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishSkyRuinHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './sky_ruin_helpers.js';

export const entryId = 'sky_alpine_windtemple_bell_colonnade';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_snowpeak';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox unobstructed (X = 58..93)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // >= 52 vox clear under hanging wind-bells (Y = 8..60)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'snow',
  'ice',
  'silk',
  'timber',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawTempleBell(g, cx, yTop, cz, height, maxR, chainBotY, brassFn, ironFn, runeFn) {
  // Thick 2x2 forged-iron suspension rod straight down from solid architrave soffit
  drawBeam6(g, cx - 1, yTop, cz - 1, cx - 1, chainBotY, cz - 1, ironFn, 'forged_metal', 1, 0, 1);
  // Bell hanging crown loop
  fillBox(g, cx - 2, chainBotY - 2, cz - 2, cx + 2, chainBotY, cz + 2, brassFn, 'brass');
  // Flared hollow bronze temple bell shell
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const r = Math.max(1.5, maxR * (0.45 + 0.55 * Math.pow(t, 1.4)));
    const y = chainBotY - 3 - dy;
    const isBand = dy === 3 || dy === height - 3;
    fillCylinder(
      g, cx, cz, y, y, r,
      isBand ? runeFn : brassFn,
      isBand ? 'emissive_rune' : 'brass',
      dy > 2 ? r - 1.5 : -1
    );
  }
  // Solid internal bell clapper attached solidly near crown so zero floaters
  fillBox(g, cx - 1, chainBotY - height - 2, cz - 1, cx, chainBotY - 3, cz, ironFn, 'iron');
}

function buildGrid() {
  // Occupied target: X = 4..147 (144 = 7.20m), Y = 0..141 (142 = 7.10m), Z = 4..123 (120 = 6.00m)
  const g = new VoxelCraftGrid(152, 148, 128, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 123;
  const cx = 76;
  const cz = 64;

  const darkSlateStoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x626a74,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x3f454d,
      variation: 0.08,
      seed: 4111,
    }),
    y, 0, 24, 0.78, 1.05
  );
  const paleGraniteXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xcbd2d9,
      plane: 'xy',
      courseH: 10,
      blockW: 14,
      mortarHex: 0xaab2ba,
      variation: 0.05,
      seed: 4127,
    }),
    y, 6, 130, 0.86, 1.04
  );
  const paleGraniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbec6ce,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x818a93,
    variation: 0.07,
    seed: 4129,
  });
  const slateTileFn = paint('tile', 0x394858, { plane: 'xz', courseH: 5, blockW: 9, variance: 0.07 });
  const agedBronzeFn = paint('metal', 0xb39150, { variance: 0.08 });
  const forgedIronFn = paint('metal', 0x3e444c, { variance: 0.07 });
  const ironFn = paint('metal', 0x5d6670, { variance: 0.07 });
  const timberFn = paint('timber', 0x5a4c3e, { plane: 'xy', variance: 0.07 });
  const snowFn = makeToneNoise(0xd8e2ec, 0xf2f7fc, 4139, 2);
  const iceFn = paint('glaze', 0x9bd6ef, { variance: 0.08 });
  const silkBlueFn = paint('silk', 0x3a5d82, { variance: 0.07 });
  const silkFrostFn = paint('silk', 0xd7e4ef, { variance: 0.05 });
  const iceRuneFn = (x, y, z) => {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.24 + y * 0.18 + z * 0.21);
    return lerpColorHex(0x47c6ff, 0xd4f7ff, wave * 0.65 + hash3(x >> 1, y >> 1, z >> 1, 4153) * 0.35);
  };

  // 1. Stepped alpine granite ridge plinth with asymmetric windward snowdrifts
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 71;
      const dz = (z - cz) / 59;
      const dist = Math.hypot(dx, dz * 0.96);
      const edgeNoise = Math.sin(x * 0.08 + z * 0.06) * 0.07;
      if (dist > 1.03 + edgeNoise) continue;
      let h = Math.max(1, Math.min(7, Math.round((1.0 - dist * 0.72) * 8)));
      const onDeck = Math.abs(x - cx) <= 60 && Math.abs(z - cz) <= 44;
      if (onDeck) h = 7;
      const inApproach = Math.abs(x - cx) <= 22 && z >= 104 && z <= 122;
      if (inApproach) h = z <= 109 ? 5 : z <= 115 ? 3 : 1;

      for (let y = 0; y <= h; y += 1) {
        if (onDeck && y >= h - 1) {
          g.set(x, y, z, paleGraniteXZ(x, y, z), 'ashlar');
        } else if (inApproach && y === h) {
          g.set(x, y, z, paleGraniteXZ(x, y, z), 'ashlar');
        } else if (y === h && !onDeck && !inApproach && (z < cz + 12 || x < cx - 22 || hash2(x >> 2, z >> 2, 4159) > 0.38)) {
          g.set(x, y, z, snowFn(x, y, z), 'snow');
        } else {
          g.set(x, y, z, darkSlateStoneFn(x, y, z), 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, darkSlateStoneFn, 'stone');

  // Sculpted snowdrifts banking up windward (-X and -Z) plinth edges
  const drifts = [
    [18, 9, 32, 12, 4.5, 16], [24, 9, 88, 11, 3.8, 14],
    [130, 9, 30, 12, 4.2, 16], [54, 9, 18, 16, 4.2, 8],
    [98, 9, 18, 15, 3.8, 8], [134, 9, 92, 9, 3.0, 11],
  ];
  for (const [dx, dy, dz, rx, ry, rz] of drifts) {
    fillEllipsoid(g, dx, dy, dz, rx, ry, rz, snowFn, 'snow');
  }

  // Broad wind-cleared front stone approach steps (+Z) + glowing floor rune guide strip
  fillBox(g, cx - 24, 0, 108, cx + 24, 5, 113, paleGraniteXZ, 'ashlar');
  fillBox(g, cx - 26, 0, 114, cx + 26, 3, 119, paleGraniteXZ, 'ashlar');
  fillBox(g, cx - 2, 7, 56, cx + 2, 7, 107, iceRuneFn, 'emissive_rune');
  fillBox(g, cx - 24, 7, 26, cx + 24, 7, 94, paleGraniteXZ, 'ashlar');

  // Twin iron hearth braziers flanking front stair landing
  drawArcaneBrazier(g, cx - 26, 8, 103, forgedIronFn, 'forged_metal', iceRuneFn, 3.0);
  drawArcaneBrazier(g, cx + 26, 8, 103, forgedIronFn, 'forged_metal', iceRuneFn, 3.0);

  // 2. Fluted pale-granite colonnade (outer pairs dramatically broken ruins, central twin pairs intact!)
  const colSpecs = [
    // [x, z, yTop, broken, seed]
    [cx - 52, cz - 14, 46, true, 4201],
    [cx - 52, cz + 16, 62, true, 4211],
    [cx + 52, cz - 14, 54, true, 4217],
    [cx + 52, cz + 16, 36, true, 4219],
    // Four heroic intact sanctuary columns supporting the monumental chime architrave
    [cx - 28, cz - 24, 100, false, 4229],
    [cx + 28, cz - 24, 100, false, 4231],
    [cx - 28, cz + 24, 100, false, 4241],
    [cx + 28, cz + 24, 100, false, 4243],
  ];
  for (const [colX, colZ, yTop, isBroken, seed] of colSpecs) {
    drawFlutedColumn(g, colX, colZ, 8, yTop, 4.4, paleGraniteXY, agedBronzeFn, 'ashlar', 'brass', 8, isBroken, seed);
    if (isBroken) {
      // Sculpted snow caps perched organically atop snapped pillars
      fillEllipsoid(g, colX - 1, yTop, colZ - 1, 4.2, 2.2, 4.2, snowFn, 'snow');
    }
  }
  // Fallen fluted drum segments half-buried in snow near broken outer columns
  fillCylinder(g, cx - 50, cz + 32, 8, 14, 4.2, paleGraniteXY, 'ashlar');
  fillEllipsoid(g, cx - 52, 14, cz + 31, 4.5, 1.8, 3.8, snowFn, 'snow');
  fillCylinder(g, cx + 48, cz + 30, 8, 13, 4.0, paleGraniteXY, 'ashlar');
  fillEllipsoid(g, cx + 49, 13, cz + 29, 4.2, 1.6, 3.6, snowFn, 'snow');

  // Horizontal granite tie-beams connecting front/rear column pairs cleanly
  for (const sx of [-28, 28]) {
    fillBox(g, cx + sx - 5, 101, cz - 30, cx + sx + 5, 108, cz + 30, paleGraniteXY, 'ashlar');
    fillBox(g, cx + sx - 6, 104, cz - 28, cx + sx + 6, 105, cz + 28, agedBronzeFn, 'brass');
  }
  // Timber cross-joists supporting the sky-chime architrave
  fillBox(g, cx - 44, 101, cz - 29, cx + 44, 107, cz - 19, timberFn, 'timber');
  fillBox(g, cx - 44, 101, cz + 19, cx + 44, 107, cz + 29, timberFn, 'timber');

  // 3. Monumental cantilevered double-tier slate temple architrave & upturned wing eaves
  // Lower heavy stone entablature beam + ceiling deck (bridges all 4 intact columns to skirt eaves!)
  fillBox(g, cx - 50, 107, cz - 32, cx + 50, 113, cz + 32, paleGraniteXY, 'ashlar');
  fillBox(g, cx - 55, 112, cz - 37, cx + 55, 113, cz + 37, paleGraniteXZ, 'ashlar');
  fillBox(g, cx - 51, 109, cz - 33, cx + 51, 111, cz + 33, agedBronzeFn, 'brass');
  // Recessed glowing wind-rune frieze band around lower entablature
  fillBox(g, cx - 42, 110, cz + 32, cx + 42, 111, cz + 33, iceRuneFn, 'emissive_rune');
  fillBox(g, cx - 42, 110, cz - 33, cx + 42, 111, cz - 32, iceRuneFn, 'emissive_rune');

  // Lower sloped slate temple roof skirt (100% seated onto soffit slab!)
  for (let dy = 0; dy <= 10; dy += 1) {
    const shrink = dy * 1.4;
    const x0 = Math.round(cx - 56 + shrink);
    const x1 = Math.round(cx + 56 - shrink);
    const z0 = Math.round(cz - 38 + shrink * 0.9);
    const z1 = Math.round(cz + 38 - shrink * 0.9);
    const y = 113 + dy;
    fillBox(g, x0, y, z0, x1, y, z0 + 4, slateTileFn, 'tile');
    fillBox(g, x0, y, z1 - 4, x1, y, z1, slateTileFn, 'tile');
    fillBox(g, x0, y, z0, x0 + 4, y, z1, slateTileFn, 'tile');
    fillBox(g, x1 - 4, y, z0, x1, y, z1, slateTileFn, 'tile');
    // Windward snow accumulation across north/west upper slope edges
    if (dy % 2 === 0 && dy < 8) {
      fillBox(g, x0 + 1, y + 1, z0 + 1, x1 - 12, y + 1, z0 + 3, snowFn, 'snow');
      fillBox(g, x0 + 1, y + 1, z0 + 1, x0 + 3, y + 1, z1 - 10, snowFn, 'snow');
    }
  }
  // Solid roof collar deck uniting lower skirt straight into upper clerestory neck
  fillBox(g, cx - 44, 121, cz - 28, cx + 44, 123, cz + 28, paleGraniteXZ, 'ashlar');
  // Upturned winged bronze eaves corner horns!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawBeam6(
        g,
        cx + sx * 53, 113, cz + sz * 35,
        cx + sx * 60, 120, cz + sz * 40,
        agedBronzeFn, 'brass', 2, 1, 2
      );
    }
  }

  // Upper clerestory lantern neck + ridge beam reaching exact Y = 141 (even-aligned 2x2x2 survival!)
  fillBox(g, cx - 34, 123, cz - 19, cx + 34, 128, cz + 19, paleGraniteXY, 'ashlar');
  fillBox(g, cx - 30, 124, cz + 19, cx + 30, 126, cz + 20, iceRuneFn, 'emissive_rune');
  fillBox(g, cx - 30, 124, cz - 20, cx + 30, 126, cz - 19, iceRuneFn, 'emissive_rune');
  // Upper pitched gable slate roof with organic undulating windward snowdrifts
  for (let dy = 0; dy <= 9; dy += 1) {
    const zSpan = Math.max(2, Math.round(25 - dy * 2.4));
    const y = 128 + dy;
    fillBox(g, cx - 40 + Math.floor(dy * 0.4), y, cz - zSpan, cx + 40 - Math.floor(dy * 0.4), y, cz + zSpan, slateTileFn, 'tile');
    if (dy <= 7) {
      const rx0 = cx - 38 + Math.floor(dy * 0.4);
      const rx1 = cx + 36 - Math.floor(dy * 0.4);
      for (let x = rx0; x <= rx1; x += 1) {
        const driftWave = Math.sin(x * 0.14 + dy * 0.45) * 0.5 + Math.cos(x * 0.07 - dy * 0.2) * 0.5;
        if (driftWave > -0.18 + dy * 0.05) {
          fillBox(g, x, y + 1, cz - zSpan, x, y + 1, cz - zSpan + (driftWave > 0.35 ? 2 : 1), snowFn, 'snow');
        }
      }
    }
  }
  // Heavy bronze ridge spine & central wind-bell finial (Y = 138..141!)
  fillBox(g, cx - 37, 138, cz - 2, cx + 37, 139, cz + 2, agedBronzeFn, 'brass');
  fillBox(g, cx - 3, 138, cz - 3, cx + 2, 141, cz + 2, agedBronzeFn, 'brass');
  fillBox(g, cx - 1, 139, cz - 4, cx, 141, cz + 3, iceRuneFn, 'emissive_rune');
  // Twin dragon-horn gable finials capped strictly at Y = 141
  for (const sx of [-1, 1]) {
    drawBeam6(g, cx + sx * 36, 138, cz - 1, cx + sx * 40, 140, cz - 1, agedBronzeFn, 'brass', 1, 1, 2);
  }

  // Hanging translucent icicles anchored straight into lower architrave eaves (2-vox base for LOD1!)
  const icicles = [
    [cx - 50, cz + 36, 11], [cx - 38, cz + 36, 8], [cx + 42, cz + 36, 12],
    [cx - 50, cz - 36, 14], [cx - 18, cz - 36, 9], [cx + 22, cz - 36, 10],
    [cx + 50, cz - 36, 13],
  ];
  for (const [ix, iz, ilen] of icicles) {
    drawIcicle(g, ix, 113, iz, ilen, iceFn);
  }

  // 4. Five graduated bronze sky-chime temple bells suspended beneath the architrave (y >= 62 -> crystal clear headroom!)
  // Rear crossbeam holds flanking chimes, front crossbeam holds majestic central bell + outer twin chimes
  fillBox(g, cx - 26, 99, cz - 2, cx + 26, 106, cz + 2, forgedIronFn, 'forged_metal');
  drawTempleBell(g, cx, 100, cz + 24, 18, 6.2, 86, agedBronzeFn, ironFn, iceRuneFn);
  drawTempleBell(g, cx - 18, 100, cz + 24, 14, 3.8, 84, agedBronzeFn, ironFn, iceRuneFn);
  drawTempleBell(g, cx + 18, 100, cz + 24, 14, 3.8, 84, agedBronzeFn, ironFn, iceRuneFn);
  // Central sanctuary twin harmonic wind-chimes flanking high over the altar dais
  drawTempleBell(g, cx - 14, 100, cz, 16, 4.2, 82, agedBronzeFn, ironFn, iceRuneFn);
  drawTempleBell(g, cx + 14, 100, cz, 16, 4.2, 82, agedBronzeFn, ironFn, iceRuneFn);

  // Tattered slate-blue sanctuary prayer banners on outer tall column flanks (clear of central portal!)
  drawHangingBanner(g, cx - 34, 86, cz + 24, 'z', 1, 4, 24, silkBlueFn, silkFrostFn, agedBronzeFn, 'silk', 'brass');
  drawHangingBanner(g, cx + 34, 86, cz + 24, 'z', 1, 4, 24, silkBlueFn, silkFrostFn, agedBronzeFn, 'silk', 'brass');

  // 5. Sheltered central sanctuary dais & glowing ice-blue rune altar (set back at cz - 14 = 50 so spacious court in front!)
  const altarZ = cz - 14;
  fillOctPrism(g, cx, altarZ, 8, 11, 16, paleGraniteXY, 'ashlar');
  fillOctPrism(g, cx, altarZ, 12, 13, 12, paleGraniteXZ, 'ashlar');
  fillOctPrism(g, cx, altarZ, 13, 13, 12.2, agedBronzeFn, 'brass', 10.6);
  // Carved pedestal altar table with glowing ice-blue wind spiral glyphs
  fillBox(g, cx - 7, 14, altarZ - 5, cx + 7, 23, altarZ + 5, paleGraniteXY, 'ashlar');
  fillBox(g, cx - 8, 24, altarZ - 6, cx + 8, 26, altarZ + 6, paleGraniteXZ, 'ashlar');
  fillBox(g, cx - 5, 16, altarZ + 5, cx + 5, 22, altarZ + 6, iceRuneFn, 'emissive_rune');
  fillBox(g, cx - 5, 16, altarZ - 6, cx + 5, 22, altarZ - 5, iceRuneFn, 'emissive_rune');
  // Forged-iron claw cradle holding faceted ice-blue wind crystal shard (6-connected!)
  fillBox(g, cx - 4, 27, altarZ - 4, cx + 4, 28, altarZ + 4, forgedIronFn, 'forged_metal');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    drawBeam6(g, cx + ox, 28, altarZ + oz, cx + Math.sign(ox), 34, altarZ + Math.sign(oz), agedBronzeFn, 'brass', 1, 1, 1);
  }
  drawCrystalPrism(g, cx, 36, altarZ, 4.4, 8.2, iceRuneFn, iceFn, 'emissive_rune', 'ice');

  // Twin rear stone hearth lanterns framing the north sanctuary view
  drawArcaneBrazier(g, cx - 32, 8, cz - 34, forgedIronFn, 'forged_metal', iceRuneFn, 2.5);
  drawArcaneBrazier(g, cx + 32, 8, cz - 34, forgedIronFn, 'forged_metal', iceRuneFn, 2.5);

  // Dramatic crystal ice spire clusters jutting out of far-left and far-right plinth drifts
  drawCrystalPrism(g, 18, 17, 42, 4.2, 11.0, iceFn, iceRuneFn, 'ice', 'emissive_rune');
  drawCrystalPrism(g, 134, 16, 48, 3.8, 9.5, iceFn, iceRuneFn, 'ice', 'emissive_rune');

  // 6. Carve honest unobstructed front portal & colonnade approach (X = 58..93 = 1.80m, Y = 8..60 = 2.60m, Z = 72..123)
  clearRect(g, 58, 8, 72, 93, 60, 123);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_colonnade_deck`,
      minX: -2.9,
      maxX: 2.9,
      minZ: -2.1,
      maxZ: 2.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_corridor`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 0.4,
      maxZ: 2.2,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -1.25,
      maxX: 1.25,
      minZ: 2.2,
      maxZ: 2.9,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_altar_dais`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -1.45,
      maxZ: 0.05,
      topY: 0.7,
      bottomY: 0.4,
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
  name: '雪峰风神钟柱廊遗迹',
  nameEn: 'Alpine Windtemple Bell Colonnade',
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
