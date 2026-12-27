/**
 * @file src/content/packs/buildings_civic/regional_courtyard_fountains_and_wells/plz_silverwoods_moss_arch_wishing_well.js
 * Silverwoods Moss-Arch Wishing Well (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (5.60m W x 5.40m H x 5.60m D -> 112 x 108 x 112 vox):
 * - Mossy circular woodland flagstone clearing apron with recessed soil seams, fern clumps,
 *   glowing dew-blossom clusters, and even-aligned cardinal stepping stones (`minY === 0`)
 * - Enchanted mossy fieldstone circular wishing well with deeply recessed DRY stone shaft
 *   (1.05m drop!) bottomed in rounded glazed river pebbles & glinting brass wish-coins
 *   — strictly ZERO static water voxels!
 * - Braided pale-birch living-arch rafters (creamy white bark with horizontal dark lenticels)
 *   rising from flared root claws strapped with elven brass clasps
 * - Swooping upturned leaf-shingled cupola roof with woven thatch under-eave soffit lining,
 *   layered emerald/sage leaf courses, and crescent-leaf brass spire finial peaking at 5.40m
 * - Working brass crank winch with coiled hemp rope (`thatch`) descending continuously straight
 *   down into an iron-hooped suspended oak bucket hovered clearly inside/above the well mouth
 * - Four delicate hanging jade firefly-lanterns (`emissive_rune`) caged in brass leaf-ribs
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, dry shell only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearCylinder,
  drawBeam6,
  drawHangingLantern,
  drawLine6,
  drawPolylineTapered6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishFountainHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './fountain_helpers.js';

export const entryId = 'plz_silverwoods_moss_arch_wishing_well';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'brass',
  'iron',
  'soil',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'well_silverwoods_dry_shaft',
    kind: 'well_shaft',
    fluidType: 'water',
    allowedKinds: Object.freeze(['water']),
    centerMeters: Object.freeze({ x: 0.0, y: 0.78, z: 0.0 }),
    floorY: 0.25,
    rimY: 1.3,
    spillRimY: 1.3,
    capacityLiters: 1450,
    capacityL: 1450,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    ports: Object.freeze([
      Object.freeze({
        id: 'well_silverwoods_dry_shaft_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.3, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.78,
      }),
    ]),
  }),
]);

function buildGrid() {
  const dimX = 120;
  const dimY = 112;
  const dimZ = 120;
  const cx = 60;
  const cz = 60;
  // Exact even-aligned outer footprint:
  // x: [4..115] = 112 vox (5.60m), y: [0..107] = 108 vox (5.40m), z: [4..115] = 112 vox (5.60m)
  const xMin = 4;
  const xMax = 115;
  const zMin = 4;
  const zMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const fieldstoneWall = (x, y, z) => {
    const wy = y + ((Math.floor(x / 6) + Math.floor(z / 6)) & 1);
    const course = Math.floor(wy / 4);
    const sx = x + z + course * 5;
    const isMortar = (wy % 4 === 0) || (Math.abs(sx) % 8 === 0);
    const base = lerpColorHex(0x8e9591, 0xb5bbb3, hash3(x >> 2, y >> 2, z >> 2, 17));
    return isMortar ? 0x565c58 : base;
  };
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xaab0a8,
    plane: 'xz',
    courseH: 6,
    blockW: 9,
    mortarHex: 0x4b5b3c,
    variation: 0.08,
    seed: 701,
  });
  // Authentic creamy pale-birch bark with sparse horizontal dark lenticel bands (zero checkerboard!)
  const birchBark = (x, y, z) => {
    const h = hash2(Math.floor(x / 3) + Math.floor(z / 3), Math.floor(y / 3), 23);
    const band = (y % 7 === 0 || y % 11 === 0) && h > 0.42;
    if (band) return 0x4b473e;
    return lerpColorHex(0xdfd9cb, 0xf2ede0, hash3(x >> 2, y >> 2, z >> 2, 31));
  };
  const oakWood = paint('timber', 0x6f4a2d, { variance: 0.06 });
  const oakEnd = paint('endgrain', 0x9b734e, { variance: 0.05 });
  const hempRope = paint('thatch', 0xb6955a, { variance: 0.05 });
  const leafSoffit = paint('thatch', 0x6e6243, { variance: 0.06 });
  const elvenBrass = (x, y, z) => tintHeight(
    paint('metal', 0xd5af50, { variance: 0.05 })(x, y, z),
    y,
    4,
    107,
    0.85,
    1.12
  );
  const darkIron = paint('metal', 0x343a40, { variance: 0.05 });
  const forestSoil = makeToneNoise(0x46392c, 0x5c4c39, 41, 1);
  const mossGreen = makeToneNoise(0x3a6f33, 0x609844, 53, 1);
  const shingleLeaf = (x, y, z) => {
    const course = Math.floor(y / 3);
    const base = (course & 1) === 0 ? 0x2f6840 : 0x448248;
    const mod = 0.90 + 0.18 * hash3(x >> 1, course, z >> 1, 79);
    return shadeColorHex(base, mod);
  };
  const pebbleGlaze = (x, y, z) => {
    const h = hash2(x >> 1, z >> 1, 89);
    return h < 0.33 ? 0x697882 : h < 0.66 ? 0x8d897c : 0x4d5d63;
  };
  const blossomPearl = (x, y, z) => lerpColorHex(0xe5f0ea, 0xbfead5, hash3(x, y, z, 19));
  const jadeGlow = (x, y, z) => lerpColorHex(0x3ee89e, 0xa8ffd2, hash3(x, y, z, 67));

  // 1. Organic mossy circular woodland flagstone clearing apron (radius 55 -> exact 4..115 = 5.60m!)
  fillCylinder(g, cx, cz, 0, 2, 54.5, (x, y, z) => {
    const d = Math.hypot(x - cx, z - cz);
    if (d > 48.0 && hash2(x >> 1, z >> 1, 37) > 0.72) return mossGreen(x, y, z);
    return flagstoneXZ(x, y, z);
  }, 'ashlar');
  // Re-tag mossy grass edge pockets & recessed soil beds
  for (let dz = -55; dz <= 55; dz += 1) {
    for (let dx = -55; dx <= 55; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d < 28 || d > 54.5) continue;
      const px = cx + dx;
      const pz = cz + dz;
      const noise = hash2(dx >> 1, dz >> 1, 47);
      if (d > 46 && noise > 0.62) {
        g.set(px, 2, pz, mossGreen(px, 2, pz), 'foliage');
        if (noise > 0.8) g.set(px, 3, pz, mossGreen(px, 3, pz), 'foliage');
      } else if (d > 34 && noise < 0.14) {
        g.set(px, 2, pz, forestSoil(px, 2, pz), 'soil');
      }
    }
  }
  // Ground-pin cardinal footprint pads at y = 0..1 for exact LOD0/LOD1 bounds & minY = 0
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, flagstoneXZ, 'stone');
  // Inner elevated dry stone deck around well base (y = 3..4)
  fillCylinder(g, cx, cz, 3, 4, 34.0, flagstoneXZ, 'ashlar');
  // Four broad stepped woodland walkway slabs at N/E/S/W
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const isZ = dz !== 0;
    fillBox(
      g,
      isZ ? cx - 10 : cx + dx * 34,
      0,
      isZ ? cz + dz * 34 : cz - 10,
      isZ ? cx + 10 : cx + dx * 52,
      3,
      isZ ? cz + dz * 52 : cz + 10,
      flagstoneXZ,
      'ashlar'
    );
  }

  // Soft fern sprays & tiny glowing pearl-blossom clusters framing clearing perimeter
  for (const [fx, fz] of [[-38, 28], [39, 26], [-34, -34], [36, -30], [-20, 42], [22, -41]]) {
    fillEllipsoid(g, cx + fx, 4, cz + fz, 5.2, 2.5, 4.8, mossGreen, 'foliage');
    fillEllipsoid(g, cx + fx + 2, 6, cz + fz - 1, 2.8, 2.6, 2.8, mossGreen, 'foliage');
    fillBox(g, cx + fx - 1, 5, cz + fz + 2, cx + fx, 6, cz + fz + 3, blossomPearl, 'glaze');
    fillBox(g, cx + fx + 2, 4, cz + fz - 3, cx + fx + 3, 5, cz + fz - 2, jadeGlow, 'emissive_rune');
  }

  // 2. Enchanted mossy fieldstone circular wishing well (outer r = 24, inner shaft r = 15, rim y = 26)
  //    Deep DRY stone shaft down to pebble bed y = 4..5 (21 vox = 1.05m deep dry drop!)
  fillCylinder(g, cx, cz, 0, 4, 24.5, fieldstoneWall, 'stone');
  fillCylinder(g, cx, cz, 5, 23, 24.2, fieldstoneWall, 'stone', 15.2);
  // Darkened wet-look inner well lining stones (strictly dry stone!)
  fillCylinder(g, cx, cz, 5, 16, 16.5, (x, y, z) => shadeColorHex(fieldstoneWall(x, y, z), 0.72), 'stone', 15.0);
  // Clear dry well shaft cleanly
  clearCylinder(g, cx, cz, 6, 28, 15.0);
  // Rich DRY river-pebble bed at bottom of shaft (y = 5) with glinting golden brass wish-coins!
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      if (Math.hypot(dx, dz) > 15.0) continue;
      const px = cx + dx;
      const pz = cz + dz;
      const h = hash2(dx, dz, 93);
      if (h > 0.94) {
        g.set(px, 5, pz, elvenBrass(px, 5, pz), 'brass');
      } else if (h > 0.35) {
        g.set(px, 5, pz, pebbleGlaze(px, 5, pz), 'glaze');
      } else {
        g.set(px, 5, pz, forestSoil(px, 5, pz), 'soil');
      }
    }
  }
  // Thick overhanging mossy fieldstone coping ring (y = 24..26)
  fillCylinder(g, cx, cz, 24, 26, 26.8, fieldstoneWall, 'ashlar', 14.5);
  // Subtle rounded mossy pads draping asymmetrically along outer rim & fieldstone wall
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + 0.25;
    if (hash2(i, 3, 101) < 0.38) continue;
    const mx = Math.round(cx + Math.cos(a) * 24.8);
    const mz = Math.round(cz + Math.sin(a) * 24.8);
    const dropLen = 4 + Math.round(hash2(i, 7, 103) * 10);
    fillEllipsoid(g, mx, 25, mz, 3.6, 2.0, 3.6, mossGreen, 'foliage');
    drawLine6(g, mx, 24, mz, mx + Math.round(Math.cos(a)), 24 - dropLen, mz + Math.round(Math.sin(a)), mossGreen, 'foliage', 0.95);
  }

  // Low mossy stone bucket-rest bench nestled beside the +Z well apron
  fillBox(g, cx - 10, 4, cz + 25, cx + 10, 12, cz + 32, fieldstoneWall, 'stone');
  fillBox(g, cx - 11, 13, cz + 24, cx + 11, 14, cz + 33, oakWood, 'timber');
  fillBox(g, cx - 11, 13, cz + 24, cx + 11, 14, cz + 24, oakEnd, 'endgrain');

  // 3. Braided pale-birch living-arch rafters anchored solidly right into terrace apron!
  for (const side of [-1, 1]) {
    const tx = cx + side * 26;
    // Flared mossy root claws gripping terrace apron & outer well wall
    drawPolylineTapered6(g, [[tx + side * 8, 2, cz + 8], [tx + side * 3, 6, cz + 4], [tx, 14, cz]], [2.2, 2.6, 3.2], birchBark, 'timber');
    drawPolylineTapered6(g, [[tx + side * 7, 2, cz - 8], [tx + side * 2, 6, cz - 4], [tx, 14, cz]], [2.0, 2.5, 3.2], birchBark, 'timber');
    drawPolylineTapered6(g, [[tx - side * 4, 4, cz + 4], [tx - side * 2, 16, cz]], [2.2, 2.6], birchBark, 'timber');
    // Massive gnarled pale-birch side trunk rising y = 4..50
    drawPolylineTapered6(g, [[tx, 3, cz], [tx + side * 2, 22, cz], [tx, 46, cz]], [4.0, 3.5, 3.1], birchBark, 'timber');
    // Twin braided birch strands sweeping gracefully upward & twisting helically to cupola crown
    for (const braid of [-1, 1]) {
      const pts = [];
      const rads = [];
      for (let i = 0; i <= 12; i += 1) {
        const t = i / 12;
        const x = tx * (1 - t * 0.92) + cx * (t * 0.92) + side * Math.sin(t * Math.PI) * 5.0;
        const y = 42 + Math.sin(t * Math.PI * 0.5) * 40;
        const z = cz + Math.sin(t * Math.PI * 2.5) * 4.5 * braid;
        pts.push([x, y, z]);
        rads.push(2.3 - t * 0.9);
      }
      drawPolylineTapered6(g, pts, rads, birchBark, 'timber');
    }
    // Elven brass vine clasp collars binding braided trunks at waist & arch shoulder
    fillCylinder(g, tx, cz, 26, 28, 4.1, elvenBrass, 'brass', 2.8);
    fillCylinder(g, tx, cz, 45, 47, 3.9, elvenBrass, 'brass', 2.6);
  }
  // Slender transverse birch arches linking N/S eaves across the braided crest
  for (const sideZ of [-1, 1]) {
    const pts = [];
    const rads = [];
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const z = cz + sideZ * (26 * (1 - t));
      const y = 63 + Math.sin(t * Math.PI * 0.5) * 19;
      pts.push([cx, y, z]);
      rads.push(1.8 - t * 0.45);
    }
    drawPolylineTapered6(g, pts, rads, birchBark, 'timber');
    // Vertical living-branch support strut anchoring N/S arch edge cleanly down into outer well wall!
    drawPolylineTapered6(
      g,
      [[cx, 25, cz + sideZ * 23], [cx, 44, cz + sideZ * 26], [cx, 64, cz + sideZ * 25]],
      [1.8, 1.5, 1.6],
      birchBark,
      'timber'
    );
  }

  // 4. Swooping upturned leaf-shingled cupola roof (y = 63..107, peaking cleanly at 5.40m exact!)
  const roofBaseY = 63;
  const roofH = 34;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    // Graceful elven pagoda/bell-curve swoop flaring out cleanly at eaves
    const outerR = Math.max(2.2, 34.5 * Math.pow(1 - t, 1.38) + (t < 0.22 ? (0.22 - t) * 26 : 0));
    const innerR = Math.max(0, outerR - 3.6);
    const y = roofBaseY + dy;
    const ir = Math.ceil(outerR + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Subtle 6-petal leaf scallop along roof perimeter!
        const ang = Math.atan2(dz, dx);
        const petal = Math.cos(ang * 6) * (t < 0.35 ? 2.4 * (1 - t * 2) : 0.7);
        if (d > outerR + petal || (dy < roofH - 3 && d < innerR + petal * 0.6)) continue;
        const px = cx + dx;
        const pz = cz + dz;
        // Woven warm thatch under-eave soffit lining vs. layered emerald leaf shingles on top
        const isSoffit = dy <= 10 && d < outerR + petal - 1.5;
        if (isSoffit) {
          g.set(px, y, pz, leafSoffit(px, y, pz), 'thatch');
        } else if (dy > 0 && dy <= 24 && dy % 8 === 0 && d > outerR + petal - 1.1) {
          g.set(px, y, pz, elvenBrass(px, y, pz), 'brass');
        } else {
          g.set(px, y, pz, shingleLeaf(px, y, pz), 'foliage');
        }
      }
    }
  }
  // Six raised gilded-brass leaf-rib seams cascading down cupola ridges
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    let prev = [cx + Math.cos(a) * 34, roofBaseY + 2, cz + Math.sin(a) * 34];
    for (let s = 1; s <= 10; s += 1) {
      const t = s / 10;
      const r = 34 * Math.pow(1 - t, 1.38) + (t < 0.22 ? (0.22 - t) * 26 : 0);
      const cur = [cx + Math.cos(a) * r, roofBaseY + t * roofH, cz + Math.sin(a) * r];
      drawLine6(g, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], elvenBrass, 'brass', 0.9);
      prev = cur;
    }
  }
  // Silver-birch & brass crescent-leaf botanical spire finial (exact top y = 107 -> 5.40m!)
  fillCylinder(g, cx, cz, 95, 98, 3.8, elvenBrass, 'brass');
  fillBox(g, cx - 1, 98, cz - 1, cx + 1, 107, cz + 1, elvenBrass, 'brass');
  // Twin curved botanical leaf-wings cradling a tiny glowing jade bud (2-vox thick for LOD1)
  drawBeam6(g, cx - 1, 100, cz - 1, cx - 5, 104, cz - 1, elvenBrass, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 1, 100, cz - 1, cx + 5, 104, cz - 1, elvenBrass, 'brass', 1, 1, 1);
  fillBox(g, cx - 1, 101, cz - 1, cx + 1, 103, cz + 1, jadeGlow, 'emissive_rune');

  // 5. Working brass crank winch, coiled hemp rope & suspended oak bucket!
  //    Axle spanning right between the twin pale-birch side trunks at y = 41
  fillBox(g, cx - 28, 40, cz - 1, cx + 29, 42, cz + 1, darkIron, 'iron');
  // Ornate brass bearing collars pinned through birch trunks
  fillBox(g, cx - 28, 39, cz - 2, cx - 24, 43, cz + 2, elvenBrass, 'brass');
  fillBox(g, cx + 24, 39, cz - 2, cx + 28, 43, cz + 2, elvenBrass, 'brass');
  // Wooden winch roller drum wrapped in coiled hemp rope (`thatch`)
  for (let x = cx - 9; x <= cx + 9; x += 1) {
    const isRope = Math.abs(x - cx) <= 6;
    const isEnd = Math.abs(x - cx) >= 7;
    const rad = isEnd ? 4.2 : (isRope ? (3.2 + (Math.abs(x) % 2 === 0 ? 0.5 : 0)) : 2.6);
    const ir = Math.ceil(rad);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) > rad) continue;
        if (isEnd) g.set(x, 41 + dy, cz + dz, elvenBrass(x, 41 + dy, cz + dz), 'brass');
        else if (isRope) g.set(x, 41 + dy, cz + dz, hempRope(x, 41 + dy, cz + dz), 'thatch');
        else g.set(x, 41 + dy, cz + dz, oakWood(x, 41 + dy, cz + dz), 'timber');
      }
    }
  }
  // S-curved forged brass crank handle & turned oak grip outside +X trunk
  drawBeam6(g, cx + 29, 41, cz, cx + 32, 41, cz, elvenBrass, 'brass', 1, 1, 1);
  drawBeam6(g, cx + 31, 41, cz, cx + 31, 49, cz, elvenBrass, 'brass', 1, 1, 1);
  fillBox(g, cx + 32, 48, cz - 1, cx + 38, 50, cz + 1, oakWood, 'timber');
  fillBox(g, cx + 38, 48, cz - 1, cx + 38, 50, cz + 1, oakEnd, 'endgrain');

  // Continuous 2x2 hemp rope drop descending dead-center into the open well mouth
  fillBox(g, cx - 1, 31, cz - 1, cx, 40, cz, hempRope, 'thatch');
  // Curved iron/brass bail handle anchored cleanly onto rope end & oak bucket sides
  drawLine6(g, cx, 32, cz, cx - 4, 28, cz, elvenBrass, 'brass', 0.65);
  drawLine6(g, cx, 32, cz, cx + 4, 28, cz, elvenBrass, 'brass', 0.65);
  // Suspended staved oak bucket (dry hollow interior, bound with twin iron hoops!)
  for (let y = 20; y <= 28; y += 1) {
    const t = (y - 20) / 8;
    const r = 3.2 + t * 1.1;
    const isHoop = y === 22 || y === 27;
    fillCylinder(g, cx, cz, y, y, r, isHoop ? darkIron : oakWood, isHoop ? 'iron' : 'timber', y === 20 ? -1 : r - 1.15);
  }
  fillCylinder(g, cx, cz, 20, 20, 3.0, oakEnd, 'endgrain');

  // 6. Four glowing jade firefly-lanterns hanging solidly from cupola eaves
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const lx = cx + sx * 21;
    const lz = cz + sz * 21;
    drawHangingLantern(g, lx, 52, lz, 66, {
      frameFn: elvenBrass,
      frameMat: 'brass',
      capFn: elvenBrass,
      capMat: 'brass',
      glowFn: jadeGlow,
      halfW: 2,
      halfH: 3,
      pierced: true,
    });
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_apron_circle`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_well_deck`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 0.25,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_south`,
      minX: -0.5,
      maxX: 0.5,
      minZ: 1.7,
      maxZ: 2.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_well_dry_pebbles`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -0.7,
      maxZ: 0.7,
      topY: 0.3,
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
  name: '银林苔石编桦许愿井',
  nameEn: 'Silverwoods Moss-Arch Wishing Well',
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
