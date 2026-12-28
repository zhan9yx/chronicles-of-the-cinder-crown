/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/plz_sunspire_star_mosaic_courtyard_cistern.js
 * Sunspire Star-Mosaic Courtyard Cistern (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 5.20m H x 6.80m D -> 136 x 104 x 136 vox):
 * - Warm honey-sandstone stepped oasis courtyard plinth with wind-drifted desert sand accents,
 *   four wide cardinal approach stairs, and inlaid turquoise/cobalt glazed border paving
 * - Deeply recessed DRY octagonal turquoise-and-gold 8-pointed star-mosaic cistern basin
 *   (0.70m recessed drop, dry ceramic floor + central bronze rosette drain, zero static water!)
 *   with four carved dry inner steps and central dry sandstone lotus riser with 4 brass spouts
 * - Monumental four-sided shaded courtyard pergola with scalloped polylobed archways,
 *   rectangular alfiz mosaic moldings, dark-cedar latticed shade rafters, parapet merlons,
 *   four corner glazed-turquoise onion domelets, and sweeping crossed arch ribs crowned
 *   by a gilded-brass crescent-sun finial peaking at 5.20m exact
 * - Five hanging pierced brass lanterns (`emissive_rune`), paired dry glazed ceramic amphorae,
 *   and terracotta oasis shrub planters framing the sandstone piers
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, dry shell only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearOctPrism,
  drawAmphora,
  drawBeam6,
  drawHangingLantern,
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

export const entryId = 'plz_sunspire_star_mosaic_courtyard_cistern';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cistern_sunspire_oct_dry',
    kind: 'cistern_basin',
    fluidType: 'water',
    allowedKinds: Object.freeze(['water']),
    centerMeters: Object.freeze({ x: 0.0, y: 0.55, z: 0.0 }),
    floorY: 0.25,
    rimY: 0.9,
    spillRimY: 0.9,
    capacityLiters: 2400,
    capacityL: 2400,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    ports: Object.freeze([
      Object.freeze({
        id: 'cistern_sunspire_oct_dry_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 0.9, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.55,
      }),
    ]),
  }),
]);

function drawOnionDomelet(g, cx, cz, yBase, maxR, height, tileFn, brassFn) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const bulge = t < 0.36
      ? 0.72 + Math.sin((t / 0.36) * Math.PI * 0.5) * 0.28
      : Math.pow(Math.max(0, 1 - (t - 0.36) / 0.64), 1.15);
    const r = Math.max(0.8, maxR * bulge);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const rib = (Math.cos(Math.atan2(dz, dx) * 8) > 0.75) ? 1.07 : 0.94;
        g.set(cx + dx, yBase + dy, cz + dz, shadeColorHex(tileFn(cx + dx, yBase + dy, cz + dz), rib), 'glaze');
      }
    }
  }
  fillBox(g, cx - 1, yBase + height, cz - 1, cx + 1, yBase + height + 1, cz + 1, brassFn, 'brass');
  fillBox(g, cx, yBase + height + 2, cz, cx + 1, yBase + height + 6, cz + 1, brassFn, 'brass');
}

function buildGrid() {
  const dimX = 144;
  const dimY = 108;
  const dimZ = 144;
  const cx = 72;
  const cz = 72;
  // Even-aligned outer bounds:
  // x: [4..139] = 136 vox (6.80m), y: [0..103] = 104 vox (5.20m), z: [4..139] = 136 vox (6.80m)
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 139;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdfb982,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x9b7a4f,
    variation: 0.06,
    seed: 501,
  });
  const sandstoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd8b179,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x947349,
    variation: 0.06,
    seed: 503,
  });
  const sandstoneWall = (x, y, z) => (
    Math.abs(x - cx) >= Math.abs(z - cz) ? sandstoneZY(x, y, z) : sandstoneXY(x, y, z)
  );
  const sandstoneFloor = paint('ashlar', 0xe2c391, { plane: 'xz', courseH: 6, blockW: 10, variance: 0.05 });
  const sandstoneBase = paint('ashlar', 0xb68a56, { plane: 'xz', courseH: 5, blockW: 10, variance: 0.06 });
  const warmPlaster = paint('plaster', 0xf0dfc0, { variance: 0.04 });
  const desertSand = makeToneNoise(0xe3bd7e, 0xcfa05c, 43, 1);
  const terracottaTile = paint('tile', 0xb95f3c, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 });
  const turquoiseGlaze = paint('glaze', 0x1c9b94, { variance: 0.05 });
  const lapisGlaze = paint('glaze', 0x1a4882, { variance: 0.06 });
  const ivoryGlaze = paint('glaze', 0xeee2c6, { variance: 0.03 });
  const cedarTimber = paint('timber', 0x5c3621, { variance: 0.05 });
  const gildedBrass = (x, y, z) => tintHeight(
    paint('metal', 0xd6a63f, { variance: 0.05 })(x, y, z),
    y,
    4,
    103,
    0.85,
    1.12
  );
  const antiqueBrass = paint('metal', 0x9c7227, { variance: 0.05 });
  const darkIron = paint('metal', 0x332e2c, { variance: 0.05 });
  const oasisLeaf = makeToneNoise(0x3a6f3d, 0x5e9652, 83, 1);
  const amberGlow = (x, y, z) => lerpColorHex(0xffb23f, 0xffe48c, hash3(x, y, z, 61));

  // 1. Stepped sandstone oasis courtyard plinth (y = 0..9)
  //    Leave outer extent exact [4..139]
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, sandstoneBase, 'stone');
  fillBox(g, xMin, 0, zMin + 14, xMax, 3, zMax - 14, sandstoneBase, 'stone');
  fillBox(g, xMin + 14, 0, zMin, xMax - 14, 3, zMax, sandstoneBase, 'stone');
  // Ground-pin outer cardinal 4x2x4 pads so LOD1 holds exact 6.80m bounds & minY = 0
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandstoneBase, 'stone');
  // Step 2 (y = 4..6)
  fillBox(g, xMin + 8, 4, zMin + 8, xMax - 8, 6, zMax - 8, sandstoneFloor, 'ashlar');
  // Step 3 upper courtyard deck (y = 7..9)
  fillBox(g, xMin + 12, 7, zMin + 12, xMax - 12, 9, zMax - 12, sandstoneFloor, 'ashlar');
  // Inlaid turquoise/cobalt perimeter runner bands in deck paving
  fillBox(g, xMin + 15, 9, zMin + 15, xMax - 15, 9, zMin + 16, turquoiseGlaze, 'glaze');
  fillBox(g, xMin + 15, 9, zMax - 16, xMax - 15, 9, zMax - 15, turquoiseGlaze, 'glaze');
  fillBox(g, xMin + 15, 9, zMin + 15, xMin + 16, 9, zMax - 15, turquoiseGlaze, 'glaze');
  fillBox(g, xMax - 16, 9, zMin + 15, xMax - 15, 9, zMax - 15, turquoiseGlaze, 'glaze');

  // Wide cardinal stepped stairs leading from plaza ground (y = 0) up to deck (y = 9)
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const isZ = dz !== 0;
    for (let step = 0; step < 3; step += 1) {
      const yTop = 3 + step * 3;
      const distOut = 66 - step * 4;
      const x0 = isZ ? cx - 16 : cx + dx * (distOut - 4);
      const x1 = isZ ? cx + 16 : cx + dx * distOut;
      const z0 = isZ ? cz + dz * (distOut - 4) : cz - 16;
      const z1 = isZ ? cz + dz * distOut : cz + 16;
      fillBox(g, x0, 0, z0, x1, yTop, z1, sandstoneWall, 'ashlar');
    }
  }

  // Wind-drifted golden canyon sand pockets tucked organically into base step corners
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    fillEllipsoid(g, cx + sx * 54, 1, cz + sz * 54, 9.5, 2.8, 7.5, desertSand, 'sand');
    fillEllipsoid(g, cx + sx * 50, 4, cz + sz * 56, 6.0, 1.8, 4.5, desertSand, 'sand');
  }

  // 2. Deeply recessed DRY octagonal star-mosaic cistern basin
  //    Carve cleanly down to y = 4 (dry floor top at y = 4, outer rim curb at y = 18 -> 14 vox = 0.70m deep!)
  clearOctPrism(g, cx, cz, 5, 24, 30.8);
  // Crisp geometric 8-pointed Sunspire Girih star-mosaic floor (y = 0..4 solid slab)
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = -32; dx <= 32; dx += 1) {
      if (octNorm(dx, dz, 32.0) > 1.0) continue;
      const px = cx + dx;
      const pz = cz + dz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Superposed 8-pointed star equations
      const starA = Math.abs(Math.cos(ang * 4));
      const starB = Math.abs(Math.sin(ang * 4));
      const starRad1 = 15.5 + 5.5 * starA;
      const starRad2 = 22.0 + 4.8 * starB;
      // Solid foundation beneath dry mosaic
      fillBox(g, px, 0, pz, px, 3, pz, sandstoneBase, 'stone');
      if (r < 4.5) {
        g.set(px, 4, pz, darkIron(px, 4, pz), 'iron');
      } else if (r < 6.0) {
        g.set(px, 4, pz, gildedBrass(px, 4, pz), 'brass');
      } else if (r < 11.5) {
        g.set(px, 4, pz, (starA > 0.72 ? gildedBrass : lapisGlaze)(px, 4, pz), starA > 0.72 ? 'brass' : 'glaze');
      } else if (Math.abs(r - starRad1) < 1.35 || Math.abs(r - starRad2) < 1.2) {
        g.set(px, 4, pz, gildedBrass(px, 4, pz), 'brass');
      } else if (r < starRad1) {
        g.set(px, 4, pz, turquoiseGlaze(px, 4, pz), 'glaze');
      } else if (r < starRad2) {
        g.set(px, 4, pz, ((Math.floor(dx / 3) + Math.floor(dz / 3)) & 1) === 0 ? ivoryGlaze(px, 4, pz) : lapisGlaze(px, 4, pz), 'glaze');
      } else {
        g.set(px, 4, pz, turquoiseGlaze(px, 4, pz), 'glaze');
      }
    }
  }
  // Raised gilded bronze central star rosette ring around dry drain
  fillCylinder(g, cx, cz, 4, 4, 5.2, antiqueBrass, 'brass', 2.8);
  fillCylinder(g, cx, cz, 4, 4, 2.5, darkIron, 'iron');

  // Lined octagonal cistern interior walls (turquoise/lapis horizontal courses) & low carved coping rim
  fillOctPrism(g, cx, cz, 5, 14, 34.8, (x, y, z) => (
    y === 9 || y === 14 ? gildedBrass(x, y, z) : (y % 4 < 2 ? turquoiseGlaze(x, y, z) : lapisGlaze(x, y, z))
  ), 'glaze', 30.8);
  fillOctPrism(g, cx, cz, 10, 16, 37.8, sandstoneWall, 'ashlar', 33.4);
  // Overhanging scalloped sandstone & turquoise glazed coping curb (y = 16..18)
  fillOctPrism(g, cx, cz, 16, 17, 38.6, sandstoneFloor, 'ashlar', 29.8);
  fillOctPrism(g, cx, cz, 18, 18, 37.6, (x, y, z) => (
    octNorm(x - cx, z - cz, 37.6) > 0.94 || octNorm(x - cx, z - cz, 31.2) < 1.0
      ? gildedBrass(x, y, z)
      : turquoiseGlaze(x, y, z)
  ), 'glaze', 30.4);
  // Carve subtle 4 cardinal recessed step ledges descending inward to the dry cistern floor
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const isZ = dz !== 0;
    for (let s = 0; s < 3; s += 1) {
      const syTop = 15 - s * 4;
      const dist = 30 - s * 3;
      fillBox(
        g,
        isZ ? cx - 6 : cx + dx * (dist - 3),
        5,
        isZ ? cz + dz * (dist - 3) : cz - 6,
        isZ ? cx + 6 : cx + dx * dist,
        syTop,
        isZ ? cz + dz * dist : cz + 6,
        sandstoneWall,
        'ashlar'
      );
      fillBox(
        g,
        isZ ? cx - 5 : cx + dx * (dist - 3),
        syTop,
        isZ ? cz + dz * (dist - 3) : cz - 5,
        isZ ? cx + 5 : cx + dx * dist,
        syTop,
        isZ ? cz + dz * dist : cz + 5,
        turquoiseGlaze,
        'glaze'
      );
    }
  }

  // Central delicate DRY lotus pedestal riser & 4 slim cardinal brass spouts
  fillOctPrism(g, cx, cz, 5, 8, 9.2, sandstoneWall, 'ashlar');
  fillOctPrism(g, cx, cz, 9, 10, 7.6, turquoiseGlaze, 'glaze');
  fillOctPrism(g, cx, cz, 11, 18, 5.8, warmPlaster, 'plaster');
  fillOctPrism(g, cx, cz, 19, 21, 8.8, sandstoneFloor, 'ashlar');
  fillOctPrism(g, cx, cz, 21, 22, 9.2, gildedBrass, 'brass', 6.8);
  clearOctPrism(g, cx, cz, 21, 23, 6.2);
  fillOctPrism(g, cx, cz, 20, 23, 3.0, gildedBrass, 'brass');
  fillBox(g, cx - 1, 24, cz - 1, cx + 1, 27, cz + 1, gildedBrass, 'brass');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawLine6(g, cx + dx * 5, 16, cz + dz * 5, cx + dx * 12, 18, cz + dz * 12, gildedBrass, 'brass', 0.85);
    drawLine6(g, cx + dx * 12, 18, cz + dz * 12, cx + dx * 14, 16, cz + dz * 14, antiqueBrass, 'brass', 0.7);
  }

  // 3. Monumental 4-sided shaded courtyard pergola with carved scalloped archways
  const pierOff = 42;
  const pierH = 66;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = cx + sx * pierOff;
    const pz = cz + sz * pierOff;
    // Chamfered sandstone pier plinth base
    fillBox(g, px - 7, 10, pz - 7, px + 7, 16, pz + 7, sandstoneBase, 'stone');
    fillBox(g, px - 6, 17, pz - 6, px + 6, 19, pz + 6, gildedBrass, 'brass');
    // Main pier shaft with recessed turquoise niche inlays
    fillBox(g, px - 5, 20, pz - 5, px + 5, 58, pz + 5, sandstoneWall, 'ashlar');
    fillBox(g, px - 2, 25, pz + sz * 5, px + 2, 48, pz + sz * 5, lapisGlaze, 'glaze');
    fillBox(g, px + sx * 5, 25, pz - 2, px + sx * 5, 48, pz + 2, turquoiseGlaze, 'glaze');
    // Subtle gold collar rings
    fillBox(g, px - 6, 36, pz - 6, px + 6, 37, pz + 6, antiqueBrass, 'brass');
    // Carved muqarnas-style stepped corbelled capital
    fillBox(g, px - 6, 59, pz - 6, px + 6, 61, pz + 6, sandstoneWall, 'ashlar');
    fillBox(g, px - 7, 62, pz - 7, px + 7, 64, pz + 7, warmPlaster, 'plaster');
    fillBox(g, px - 8, 65, pz - 8, px + 8, 67, pz + 8, sandstoneFloor, 'ashlar');
  }

  // Four scalloped polylobed Sunspire archways spanning between corner piers
  const buildScallopedArchSide = (axis, sign) => {
    const pos = (axis === 'z' ? cz : cx) + sign * pierOff;
    const centerU = axis === 'z' ? cx : cz;
    for (let u = centerU - pierOff + 6; u <= centerU + pierOff - 6; u += 1) {
      const du = u - centerU;
      const t = Math.abs(du) / 36;
      // Pointed horseshoe arch profile with crisp polylobed scallops along intrados!
      const archBase = 40;
      const archRise = 23 * Math.pow(Math.max(0, 1 - t * t), 0.78);
      const lobe = t < 0.92 ? Math.abs(Math.sin(t * Math.PI * 5.0)) * 2.4 : 0;
      const archY = Math.round(archBase + archRise - lobe);
      for (let y = archY; y <= 69; y += 1) {
        const isVoussoir = y - archY <= 3;
        const isAlfizTop = y === 67 || y === 68;
        const isAlfizMid = y === 64 || y === 65;
        for (let d = -4; d <= 4; d += 1) {
          const px = axis === 'z' ? u : pos + d;
          const pz = axis === 'z' ? pos + d : u;
          let mat = 'ashlar';
          let col = sandstoneWall(px, y, pz);
          if (isAlfizTop) {
            mat = 'glaze';
            col = Math.abs(du) % 6 < 3 ? turquoiseGlaze(px, y, pz) : lapisGlaze(px, y, pz);
          } else if (isAlfizMid && Math.abs(d) >= 3) {
            mat = 'brass';
            col = gildedBrass(px, y, pz);
          } else if (isVoussoir) {
            const band = Math.floor(Math.abs(du) / 5) & 1;
            mat = band === 0 ? 'tile' : 'ashlar';
            col = band === 0 ? terracottaTile(px, y, pz) : warmPlaster(px, y, pz);
          }
          g.set(px, y, pz, col, mat);
        }
      }
    }
    // Hanging pierced brass lantern suspended directly inside each archway apex
    const lx = axis === 'z' ? cx : pos;
    const lz = axis === 'z' ? pos : cz;
    drawHangingLantern(g, lx, 52, lz, 64, {
      frameFn: darkIron,
      frameMat: 'iron',
      capFn: gildedBrass,
      capMat: 'brass',
      glowFn: amberGlow,
      halfW: 2,
      halfH: 3,
      pierced: true,
    });
  };
  buildScallopedArchSide('z', 1);
  buildScallopedArchSide('z', -1);
  buildScallopedArchSide('x', 1);
  buildScallopedArchSide('x', -1);

  // 4. Shaded dark-cedar pergola roof deck, parapet crenellations, corner onion domelets & flying ribs
  const rOut = pierOff + 8;
  // Perimeter entablature cornice beam & stepped merlon battlements
  fillBox(g, cx - rOut, 68, cz - rOut, cx + rOut, 71, cz - rOut + 9, sandstoneWall, 'ashlar');
  fillBox(g, cx - rOut, 68, cz + rOut - 9, cx + rOut, 71, cz + rOut, sandstoneWall, 'ashlar');
  fillBox(g, cx - rOut, 68, cz - rOut, cx - rOut + 9, 71, cz + rOut, sandstoneWall, 'ashlar');
  fillBox(g, cx + rOut - 9, 68, cz - rOut, cx + rOut, 71, cz + rOut, sandstoneWall, 'ashlar');
  // Gold frieze trim band around outer cornice
  fillBox(g, cx - rOut - 1, 70, cz - rOut - 1, cx + rOut + 1, 71, cz - rOut + 1, gildedBrass, 'brass');
  fillBox(g, cx - rOut - 1, 70, cz + rOut - 1, cx + rOut + 1, 71, cz + rOut + 1, gildedBrass, 'brass');
  fillBox(g, cx - rOut - 1, 70, cz - rOut - 1, cx - rOut + 1, 71, cz + rOut + 1, gildedBrass, 'brass');
  fillBox(g, cx + rOut - 1, 70, cz - rOut - 1, cx + rOut + 1, 71, cz + rOut + 1, gildedBrass, 'brass');
  // Stepped Sultanate crenellated merlon teeth around the four pergola sides
  for (let u = -30; u <= 30; u += 10) {
    for (const side of [-rOut + 2, rOut - 2]) {
      fillBox(g, cx + u - 2, 72, cz + side - 1, cx + u + 2, 74, cz + side + 1, sandstoneWall, 'ashlar');
      fillBox(g, cx + u - 1, 75, cz + side - 1, cx + u + 1, 76, cz + side + 1, terracottaTile, 'tile');
      fillBox(g, cx + side - 1, 72, cz + u - 2, cx + side + 1, 74, cz + u + 2, sandstoneWall, 'ashlar');
      fillBox(g, cx + side - 1, 75, cz + u - 1, cx + side + 1, 76, cz + u + 1, terracottaTile, 'tile');
    }
  }

  // Dark-cedar shaded pergola lattice rafters crossing over the courtyard (open sunlit oculus center!)
  for (let u = -36; u <= 36; u += 8) {
    if (Math.abs(u) >= 16) {
      fillBox(g, cx - 39, 69, cz + u - 1, cx + 39, 71, cz + u + 1, cedarTimber, 'timber');
      fillBox(g, cx + u - 1, 69, cz - 39, cx + u + 1, 71, cz + 39, cedarTimber, 'timber');
    } else {
      // Stop rafters cleanly at the central octagonal oculus frame
      fillBox(g, cx - 39, 69, cz + u - 1, cx - 18, 71, cz + u + 1, cedarTimber, 'timber');
      fillBox(g, cx + 18, 69, cz + u - 1, cx + 39, 71, cz + u + 1, cedarTimber, 'timber');
      fillBox(g, cx + u - 1, 69, cz - 39, cx + u + 1, 71, cz - 18, cedarTimber, 'timber');
      fillBox(g, cx + u - 1, 69, cz + 18, cx + u + 1, 71, cz + 39, cedarTimber, 'timber');
    }
  }
  // Open octagonal cedar & brass oculus ring beam framing the cistern skylight
  fillOctPrism(g, cx, cz, 69, 72, 22.0, cedarTimber, 'timber', 17.5);
  fillOctPrism(g, cx, cz, 72, 72, 22.6, gildedBrass, 'brass', 20.4);

  // Four corner glazed-turquoise onion domelets perched solidly above the masonry piers
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const dx = cx + sx * pierOff;
    const dz = cz + sz * pierOff;
    fillBox(g, dx - 6, 72, dz - 6, dx + 6, 74, dz + 6, sandstoneWall, 'ashlar');
    drawOnionDomelet(g, dx, dz, 75, 6.2, 13, turquoiseGlaze, gildedBrass);
  }

  // Four sweeping curved bronze & sandstone crown arch ribs rising over oculus to gilded finial (y = 103 -> 5.20m!)
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let prev = [cx + sx * 20, 72, cz + sz * 20];
    for (let i = 1; i <= 14; i += 1) {
      const t = i / 14;
      const rad = 20 * Math.cos(t * Math.PI * 0.5);
      const y = 72 + Math.sin(t * Math.PI * 0.5) * 20;
      const cur = [cx + sx * rad, y, cz + sz * rad];
      drawBeam6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], gildedBrass, 'brass', 1, 1, 1);
      prev = cur;
    }
  }
  // Diagonal secondary slender ribs locking the crown ring
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawLine6(g, cx + sx * 14, 72, cz + sz * 14, cx + sx * 4, 89, cz + sz * 4, antiqueBrass, 'brass', 0.9);
  }
  // Crown ring & turquoise jewel lantern finial reaching exact y = 103 (5.20m!)
  fillCylinder(g, cx, cz, 89, 92, 4.6, turquoiseGlaze, 'glaze');
  fillCylinder(g, cx, cz, 92, 94, 3.2, gildedBrass, 'brass');
  fillBox(g, cx - 1, 95, cz - 1, cx + 1, 102, cz + 1, gildedBrass, 'brass');
  // Stylized 2-vox thick crescent-sun crest cradling a warm glowing sun-bead (0 LOD1 disconnects!)
  drawBeam6(g, cx - 1, 97, cz - 1, cx - 5, 99, cz - 1, gildedBrass, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 1, 97, cz - 1, cx + 4, 99, cz - 1, gildedBrass, 'brass', 1, 1, 1);
  drawBeam6(g, cx - 5, 99, cz - 1, cx - 4, 102, cz - 1, gildedBrass, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 4, 99, cz - 1, cx + 3, 102, cz - 1, gildedBrass, 'brass', 1, 1, 1);
  fillBox(g, cx - 1, 99, cz - 1, cx + 1, 101, cz + 1, amberGlow, 'emissive_rune');
  fillBox(g, cx - 1, 102, cz - 1, cx + 1, 103, cz + 1, gildedBrass, 'brass');

  // Central hanging pierced brass lantern descending smoothly from the crown ring right above the lotus riser
  drawHangingLantern(g, cx, 50, cz, 89, {
    frameFn: darkIron,
    frameMat: 'iron',
    capFn: gildedBrass,
    capMat: 'brass',
    glowFn: amberGlow,
    halfW: 3,
    halfH: 4,
    pierced: true,
  });

  // 5. Dry ceramic amphorae & oasis shrub terracotta planters inside the shaded corner bays
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = cx + sx * 33;
    const pz = cz + sz * 33;
    // Tall turquoise-trimmed dry terracotta amphora
    drawAmphora(g, px, 10, pz, 16, 4.5, terracottaTile, turquoiseGlaze, 'glaze');
    // Companion smaller gilded-ivory amphora
    drawAmphora(g, px - sx * 7, 10, pz + sz * 3, 11, 3.2, ivoryGlaze, antiqueBrass, 'glaze');
    // Outer courtyard corner desert shrub planter
    const fx = cx + sx * 51;
    const fz = cz + sz * 33;
    fillOctPrism(g, fx, fz, 10, 16, 5.2, terracottaTile, 'tile');
    fillOctPrism(g, fx, fz, 16, 17, 5.6, gildedBrass, 'brass', 4.4);
    fillEllipsoid(g, fx, 21, fz, 5.2, 4.8, 5.2, oasisLeaf, 'foliage');
    fillEllipsoid(g, fx + sx * 2, 24, fz - sz, 3.2, 3.4, 3.2, oasisLeaf, 'foliage');
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_deck`,
      minX: -2.8,
      maxX: 2.8,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_stairs_south`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 2.5,
      maxZ: 3.3,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_stairs_north`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -3.3,
      maxZ: -2.5,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_cistern_dry_floor`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -1.4,
      maxZ: 1.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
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
  name: '日尖星纹釉砖庭院干水池',
  nameEn: 'Sunspire Star-Mosaic Courtyard Cistern',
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
