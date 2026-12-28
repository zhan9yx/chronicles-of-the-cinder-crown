/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/plz_copperanvil_geothermal_bronze_basin.js
 * Copperanvil Geothermal Bronze Basin (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 4.80m H x 6.40m D -> 128 x 96 x 128 vox):
 * - Heavy stepped dark-basalt dwarven plaza foundation with inlaid brass expansion ribs,
 *   four cardinal chiselled approach stair flights, and terracotta canyon sand crevices
 * - Battered riveted basalt-and-bronze DRY octagonal stepped thermal basin (three concentric
 *   dry slate benches descending to an iron geothermal floor grate with faint recessed amber
 *   rune indicators on `emissive_rune` — strictly ZERO static fluid or molten voxels!)
 * - Four monumental corner steam-vent stacks clad in riveted copper-bronze bands and topped
 *   with signature blacksmith anvil crests (horn & heel profiles) reaching 4.80m exact
 * - Central bronze thermal drum column linked via overhead curved copper conduit pipes,
 *   mounted with four carved bronze dwarf-beard water spouts arching over the dry basin
 * - Four corner recessed hexagonal amber forge-lantern cages (`emissive_rune`), dry coal
 *   hoppers, and lichen tufts anchoring the dwarven stonework
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, dry shell only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearOctPrism,
  drawBeam6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishFountainHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
  tintHeight,
} from './fountain_helpers.js';

export const entryId = 'plz_copperanvil_geothermal_bronze_basin';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'tile',
  'timber',
  'brass',
  'forged_metal',
  'iron',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_copperanvil_thermal_dry',
    kind: 'thermal_basin',
    fluidType: 'water',
    allowedKinds: Object.freeze(['water']),
    centerMeters: Object.freeze({ x: 0.0, y: 0.85, z: 0.0 }),
    floorY: 0.45,
    rimY: 1.2,
    spillRimY: 1.2,
    capacityLiters: 1950,
    capacityL: 1950,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    ports: Object.freeze([
      Object.freeze({
        id: 'basin_copperanvil_thermal_dry_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.2, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
    ]),
  }),
]);

function drawDwarfAnvilCrest(g, cx, yBase, cz, dirX, dirZ, steelFn, brassFn) {
  // Orient horn outward along diagonal vector via axis-aligned heavy anvil aligned to X or Z
  const useX = Math.abs(dirX) >= Math.abs(dirZ);
  const s = useX ? (dirX >= 0 ? 1 : -1) : (dirZ >= 0 ? 1 : -1);
  const putAnvil = (fwd, lat, y0, y1, fn, mat) => {
    const x0 = cx + (useX ? s * fwd : lat);
    const z0 = cz + (useX ? lat : s * fwd);
    fillBox(g, x0, y0, z0, x0, y1, z0, fn, mat);
  };
  // Heavy flared anvil base feet
  for (let lat = -3; lat <= 3; lat += 1) {
    for (let fwd = -5; fwd <= 5; fwd += 1) {
      putAnvil(fwd, lat, yBase, yBase + 2, steelFn, 'forged_metal');
    }
  }
  // Waist neck
  for (let lat = -2; lat <= 2; lat += 1) {
    for (let fwd = -3; fwd <= 3; fwd += 1) {
      putAnvil(fwd, lat, yBase + 3, yBase + 5, steelFn, 'forged_metal');
    }
  }
  // Wide top anvil table with inlaid brass trim plate
  for (let lat = -3; lat <= 3; lat += 1) {
    for (let fwd = -6; fwd <= 4; fwd += 1) {
      putAnvil(fwd, lat, yBase + 6, yBase + 8, steelFn, 'forged_metal');
    }
    putAnvil(-6, lat, yBase + 7, yBase + 7, brassFn, 'brass');
  }
  // Tapered blacksmith horn pointing outward (2-vox thick apex for LOD1!)
  for (let fwd = 5; fwd <= 8; fwd += 1) {
    const spanLat = fwd === 5 ? 2 : fwd <= 7 ? 1 : 1;
    for (let lat = -spanLat; lat <= spanLat; lat += 1) {
      putAnvil(fwd, lat, yBase + 6, fwd === 8 ? yBase + 7 : yBase + 8, brassFn, 'brass');
    }
  }
  // Flat heel projection
  for (let lat = -2; lat <= 2; lat += 1) {
    for (let fwd = -8; fwd <= -7; fwd += 1) {
      putAnvil(fwd, lat, yBase + 7, yBase + 8, steelFn, 'forged_metal');
    }
  }
}

function buildGrid() {
  const dimX = 136;
  const dimY = 100;
  const dimZ = 136;
  const cx = 68;
  const cz = 68;
  // Even-aligned outer bounds:
  // x: [4..131] = 128 vox (6.40m), y: [0..95] = 96 vox (4.80m), z: [4..131] = 128 vox (6.40m)
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const basaltXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x454952,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x24272d,
    variation: 0.06,
    seed: 601,
  });
  const basaltZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3e424b,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x202329,
    variation: 0.06,
    seed: 603,
  });
  const basaltWall = (x, y, z) => (
    Math.abs(x - cx) >= Math.abs(z - cz) ? basaltZY(x, y, z) : basaltXY(x, y, z)
  );
  const slateFloor = paint('ashlar', 0x565c66, { plane: 'xz', courseH: 5, blockW: 10, variance: 0.05 });
  const terracottaSlab = paint('tile', 0x8f4c38, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.05 });
  const canyonSand = makeToneNoise(0xb8764b, 0x9b5d3a, 59, 1);
  const antiqueBronze = (x, y, z) => tintHeight(
    paint('metal', 0xc27f3c, { variance: 0.05 })(x, y, z),
    y,
    6,
    95,
    0.82,
    1.12
  );
  const darkCopper = paint('metal', 0x7d4c25, { variance: 0.05 });
  const forgedSteel = paint('metal', 0x626973, { variance: 0.06 });
  const darkIron = paint('metal', 0x2a2e34, { variance: 0.05 });
  const oakTrim = paint('timber', 0x543826, { variance: 0.05 });
  const gaugeGlaze = paint('glaze', 0xe2e7ee, { variance: 0.03 });
  const canyonLichen = makeToneNoise(0x4c6b42, 0x6e854d, 13, 1);
  const forgeAmber = (x, y, z) => lerpColorHex(0xff8e2b, 0xffd263, hash3(x, y, z, 37));

  // 1. Heavy stepped octagonal basalt dwarven plaza foundation
  fillOctPrism(g, cx, cz, 0, 3, 63.0, (x, y, z) => (
    octNorm(x - cx, z - cz, 63.0) > 0.94 ? basaltWall(x, y, z) : slateFloor(x, y, z)
  ), 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltWall, 'stone');
  // Step 2 plinth deck (y = 4..7)
  fillOctPrism(g, cx, cz, 4, 7, 56.5, (x, y, z) => (
    octNorm(x - cx, z - cz, 56.5) > 0.92 ? basaltWall(x, y, z) : slateFloor(x, y, z)
  ), 'ashlar');
  // Terracotta geometric dwarven floor key-inlays & bronze riveted expansion strips
  for (let i = 39; i <= 54; i += 1) {
    fillBox(g, cx - 1, 7, cz + i, cx + 1, 7, cz + i, antiqueBronze, 'brass');
    fillBox(g, cx - 1, 7, cz - i, cx + 1, 7, cz - i, antiqueBronze, 'brass');
    fillBox(g, cx + i, 7, cz - 1, cx + i, 7, cz + 1, antiqueBronze, 'brass');
    fillBox(g, cx - i, 7, cz - 1, cx - i, 7, cz + 1, antiqueBronze, 'brass');
  }
  // Cardinal dwarven stair treads + stubby bronze flank bollards
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const isZ = dz !== 0;
    for (let s = 0; s < 2; s += 1) {
      const yTop = 4 + s * 3;
      const dist = 62 - s * 4;
      fillBox(
        g,
        isZ ? cx - 15 : cx + dx * (dist - 4),
        0,
        isZ ? cz + dz * (dist - 4) : cz - 15,
        isZ ? cx + 15 : cx + dx * dist,
        yTop,
        isZ ? cz + dz * dist : cz + 15,
        basaltWall,
        'stone'
      );
    }
    for (const lat of [-16, 16]) {
      const bx = isZ ? cx + lat : cx + dx * 56;
      const bz = isZ ? cz + dz * 56 : cz + lat;
      fillBox(g, bx - 2, 4, bz - 2, bx + 2, 13, bz + 2, basaltWall, 'ashlar');
      fillBox(g, bx - 2, 14, bz - 2, bx + 2, 16, bz + 2, antiqueBronze, 'brass');
    }
  }
  // Subtle canyon terracotta grit wedges hugging the stepped base corner risers & dark basalt boulders
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    fillBox(g, cx + sx * 42, 4, cz + sz * 42, cx + sx * 46, 5, cz + sz * 45, canyonSand, 'sand');
    fillEllipsoid(g, cx + sx * 44, 5, cz + sz * 43, 3.2, 2.0, 2.6, basaltWall, 'stone');
    fillEllipsoid(g, cx + sx * 48, 4, cz + sz * 40, 2.8, 1.4, 2.6, canyonLichen, 'foliage');
  }

  // 2. Heavy battered octagonal DRY thermal basin (outer rim y = 24 -> 1.20m, dry floor y = 8 -> 0.45m!)
  fillOctPrism(g, cx, cz, 8, 8, 39.5, slateFloor, 'ashlar');
  for (let y = 8; y <= 23; y += 1) {
    const t = (y - 8) / 15;
    const outerR = 40.5 - t * 3.0;
    const isBronzeBand = y === 12 || y === 13 || y === 21 || y === 22;
    fillOctPrism(
      g,
      cx,
      cz,
      y,
      y,
      outerR,
      isBronzeBand ? antiqueBronze : basaltWall,
      isBronzeBand ? 'brass' : 'ashlar',
      31.8
    );
  }
  // Raised iron rivet studs circling the lower & upper bronze armor bands
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 38.6);
    const rz = Math.round(cz + Math.sin(a) * 38.6);
    fillBox(g, rx - 1, 12, rz - 1, rx + 1, 13, rz + 1, forgedSteel, 'forged_metal');
    const rx2 = Math.round(cx + Math.cos(a) * 37.8);
    const rz2 = Math.round(cz + Math.sin(a) * 37.8);
    fillBox(g, rx2 - 1, 21, rz2 - 1, rx2 + 1, 22, rz2 + 1, forgedSteel, 'forged_metal');
  }
  // Thick overhanging forged-bronze & basalt coping lip (y = 23..24)
  fillOctPrism(g, cx, cz, 23, 24, 39.6, slateFloor, 'ashlar', 30.8);
  fillOctPrism(g, cx, cz, 24, 24, 38.4, antiqueBronze, 'brass', 36.8);
  // Clear dry interior fully
  clearOctPrism(g, cx, cz, 9, 26, 31.2);

  // Three concentric DRY stepped slate benches inside the basin
  fillOctPrism(g, cx, cz, 9, 17, 31.2, slateFloor, 'ashlar', 26.8);
  fillOctPrism(g, cx, cz, 9, 13, 26.8, slateFloor, 'ashlar', 21.8);
  fillOctPrism(g, cx, cz, 9, 10, 21.8, terracottaSlab, 'tile', 16.0);
  // Subtle brass edge trims on inner step risers
  fillOctPrism(g, cx, cz, 17, 17, 27.6, antiqueBronze, 'brass', 26.5);
  fillOctPrism(g, cx, cz, 13, 13, 22.6, antiqueBronze, 'brass', 21.5);
  // Sunken dry circular geothermal floor grate + faint recessed amber heat-runes (NO magma!)
  fillCylinder(g, cx, cz, 8, 8, 16.0, darkIron, 'iron');
  fillCylinder(g, cx, cz, 8, 8, 14.2, forgeAmber, 'emissive_rune', 12.6);
  // Heavy iron grate crossbars across the recessed rune channels so it clearly reads dry stone/metal
  for (let o = -14; o <= 14; o += 4) {
    fillBox(g, cx + o, 8, cz - 14, cx + o + 1, 9, cz + 14, darkIron, 'iron');
    fillBox(g, cx - 14, 8, cz + o, cx + 14, 9, cz + o + 1, darkIron, 'iron');
  }
  fillCylinder(g, cx, cz, 8, 9, 11.8, slateFloor, 'ashlar');

  // 3. Central dwarven bronze thermal drum column (y = 9..59)
  fillOctPrism(g, cx, cz, 9, 15, 12.8, basaltWall, 'ashlar');
  fillOctPrism(g, cx, cz, 16, 18, 11.4, antiqueBronze, 'brass');
  fillOctPrism(g, cx, cz, 19, 44, 9.6, darkCopper, 'brass');
  // Riveted forged-iron vertical straps & mid-drum pressure bands
  for (const yBand of [22, 30, 38, 44]) {
    fillOctPrism(g, cx, cz, yBand, yBand + 1, 10.6, forgedSteel, 'forged_metal', 8.8);
  }
  // Pressure dial gauges inset on the 4 upper cardinal column faces (glaze dial + brass rim!)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const gx = cx + dx * 10;
    const gz = cz + dz * 10;
    const isX = dx !== 0;
    fillBox(g, isX ? gx : gx - 2, 40, isX ? gz - 2 : gz, isX ? gx : gx + 2, 44, isX ? gz + 2 : gz, antiqueBronze, 'brass');
    fillBox(g, isX ? gx + dx : gx - 1, 41, isX ? gz - 1 : gz + dz, isX ? gx + dx : gx + 1, 43, isX ? gz + 1 : gz + dz, gaugeGlaze, 'glaze');
    fillBox(g, isX ? gx + dx : gx, 42, isX ? gz : gz + dz, isX ? gx + dx : gx, 43, isX ? gz : gz + dz, darkIron, 'iron');
  }
  // Dome boiler crown + steam whistle valve finial
  fillOctPrism(g, cx, cz, 45, 47, 11.4, basaltWall, 'ashlar');
  fillCylinder(g, cx, cz, 48, 52, 8.8, antiqueBronze, 'brass');
  fillCylinder(g, cx, cz, 53, 56, 6.2, antiqueBronze, 'brass');
  fillCylinder(g, cx, cz, 57, 61, 3.8, forgedSteel, 'forged_metal');
  fillBox(g, cx - 2, 62, cz - 2, cx + 2, 64, cz + 2, antiqueBronze, 'brass');
  fillBox(g, cx - 1, 65, cz - 1, cx + 1, 68, cz + 1, antiqueBronze, 'brass');

  // Four carved bronze dwarf-beard water spouts on cardinal faces (projecting out over dry basin!)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const isX = dx !== 0;
    const put = (fwd, lat, y0, y1, fn, mat) => {
      const px = cx + (isX ? dx * fwd : lat);
      const pz = cz + (isX ? lat : dz * fwd);
      fillBox(g, px, y0, pz, px, y1, pz, fn, mat);
    };
    // Angular armored dwarven mask helm & stern brow ridge
    for (let lat = -4; lat <= 4; lat += 1) {
      put(10, lat, 32, 37, forgedSteel, 'forged_metal');
      put(11, lat, 34, 37, antiqueBronze, 'brass');
      // Heavy protruding dwarven brow
      put(12, lat, 35, 36, antiqueBronze, 'brass');
    }
    // Deep-set glowing rune/ember eyes flanking broad angular nose
    put(11, -2, 34, 34, forgeAmber, 'emissive_rune');
    put(11, 2, 34, 34, forgeAmber, 'emissive_rune');
    put(12, 0, 32, 35, antiqueBronze, 'brass');
    put(13, 0, 32, 34, antiqueBronze, 'brass');
    // Braided geometric stepped beard cascade framing open square spout trough
    for (const s of [-3, -2, 2, 3]) {
      put(11, s, 26, 33, antiqueBronze, 'brass');
      put(12, s, 27, 32, darkCopper, 'brass');
    }
    // Outward riveted square bronze water trough extending over the dry stepped slate benches
    for (let fwd = 11; fwd <= 19; fwd += 1) {
      put(fwd, -1, 28, 28, antiqueBronze, 'brass');
      put(fwd, 0, 28, 28, darkCopper, 'brass');
      put(fwd, 1, 28, 28, antiqueBronze, 'brass');
      put(fwd, -1, 29, 30, antiqueBronze, 'brass');
      put(fwd, 1, 29, 30, antiqueBronze, 'brass');
      put(fwd, 0, 29, 29, darkIron, 'iron');
    }
    put(19, -1, 27, 28, forgedSteel, 'forged_metal');
    put(19, 1, 27, 28, forgedSteel, 'forged_metal');
  }

  // 4. Four monumental anvil-crested steam-vent stacks at the 4 diagonal corners (reaching y = 95 -> 4.80m!)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = cx + sx * 35;
    const tz = cz + sz * 35;
    // Heavy battered basalt pedestal base tower rising out of courtyard deck (y = 8..46)
    fillOctPrism(g, tx, tz, 8, 20, 10.6, basaltWall, 'ashlar');
    fillOctPrism(g, tx, tz, 21, 23, 11.2, antiqueBronze, 'brass');
    fillOctPrism(g, tx, tz, 24, 44, 8.8, basaltWall, 'ashlar');
    // Recessed hexagonal amber forge-lantern cage bolted right onto the outer corner face!
    const lx = tx + sx * 9;
    const lz = tz + sz * 9;
    fillBox(g, lx - 3, 27, lz - 3, lx + 3, 29, lz + 3, forgedSteel, 'forged_metal');
    fillBox(g, lx - 2, 30, lz - 2, lx + 2, 38, lz + 2, forgeAmber, 'emissive_rune');
    for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      fillBox(g, lx + ox, 30, lz + oz, lx + ox, 38, lz + oz, forgedSteel, 'forged_metal');
    }
    fillBox(g, lx - 3, 39, lz - 3, lx + 3, 41, lz + 3, antiqueBronze, 'brass');
    fillBox(g, lx - 2, 42, lz - 2, lx + 2, 43, lz + 2, forgedSteel, 'forged_metal');
    // Heavy anchor bracket connecting lantern housing into corner pier
    drawBeam6(g, tx, 28, tz, lx, 28, lz, forgedSteel, 'forged_metal', 1, 1, 1);
    drawBeam6(g, tx, 40, tz, lx, 40, lz, forgedSteel, 'forged_metal', 1, 1, 1);

    // Tall riveted octagonal copper-bronze steam-vent stack rising y = 45..86
    fillOctPrism(g, tx, tz, 45, 48, 9.8, forgedSteel, 'forged_metal');
    fillCylinder(g, tx, tz, 49, 78, 6.2, darkCopper, 'brass');
    for (const yb of [54, 62, 70, 77]) {
      fillCylinder(g, tx, tz, yb, yb + 2, 7.2, forgedSteel, 'forged_metal', 5.4);
    }
    // Vent louvre hood collar with dry recessed vent slits
    fillCylinder(g, tx, tz, 79, 85, 7.6, forgedSteel, 'forged_metal', 4.4);
    clearOctPrism(g, tx, tz, 80, 83, 4.2);
    // Solid crown cap supporting signature blacksmith anvil crest (exact y = 95!)
    fillOctPrism(g, tx, tz, 85, 86, 8.2, antiqueBronze, 'brass');
    drawDwarfAnvilCrest(g, tx, 87, tz, sx, sz, forgedSteel, antiqueBronze);

    // Engineered horizontal-elbow flanged bronze steam manifold pipe linking stack to central boiler drum
    const ex = tx - sx * 12;
    const ez = tz - sz * 12;
    drawBeam6(g, tx - sx * 4, 58, tz - sz * 4, ex, 58, ez, antiqueBronze, 'brass', 2, 2, 2);
    fillBox(g, ex - 1, 57, ez - 1, ex + 3, 61, ez + 3, forgedSteel, 'forged_metal');
    drawBeam6(g, ex, 58, ez, ex, 46, ez, darkCopper, 'brass', 2, 2, 2);
    fillBox(g, ex - 1, 45, ez - 1, ex + 3, 49, ez + 3, forgedSteel, 'forged_metal');
    drawBeam6(g, ex, 46, ez, cx + sx * 9, 46, cz + sz * 9, antiqueBronze, 'brass', 2, 2, 2);
    // Lower flanged elbow exhaust pipe feeding from stack into dry basin base wall
    drawLine6(g, tx - sx * 6, 18, tz - sz * 6, cx + sx * 23, 16, cz + sz * 23, darkCopper, 'brass', 2.0);
  }

  // Timber tool-rack / keg accents perched along two outer basalt benches
  for (const [sx, sz] of [[-1, 1], [1, -1]]) {
    const kx = cx + sx * 48;
    const kz = cz + sz * 22;
    fillCylinder(g, kx, kz, 8, 17, 4.2, oakTrim, 'timber');
    fillCylinder(g, kx, kz, 10, 11, 4.5, darkIron, 'iron', 3.6);
    fillCylinder(g, kx, kz, 15, 16, 4.5, darkIron, 'iron', 3.6);
    fillCylinder(g, kx, kz, 18, 18, 3.6, forgedSteel, 'forged_metal');
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_plaza_lower`,
      minX: -3.1,
      maxX: 3.1,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_plaza_deck`,
      minX: -2.7,
      maxX: 2.7,
      minZ: -2.7,
      maxZ: 2.7,
      topY: 0.4,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_south`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 2.0,
      maxZ: 3.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_basin_dry_floor`,
      minX: -1.35,
      maxX: 1.35,
      minZ: -1.35,
      maxZ: 1.35,
      topY: 0.45,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFountainHandle(entryId, g, ctx, {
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
  name: '铜砧地热青铜干石泉池',
  nameEn: 'Copperanvil Geothermal Bronze Basin',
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
