/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/sky_silverwoods_celestial_astrolabe_pavilion.js
 * Silverwoods Celestial Astrolabe Pavilion (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 7.50m H x 6.80m D -> 136 x 150 x 136 vox):
 * - Mossy forest-floor mound straddled by six giant sinuous silverbark tree roots
 *   embracing an octagonal pale-stone & silver-bronze ruin pavilion
 * - Luminous concentric star-chart floor inlay (`emissive_rune` + `brass` meridians + `glass`)
 * - Eight fluted pale-stone columns (two gracefully fractured ruins draped in emerald canopy vines)
 *   rising into slender botanical ogee arches and openwork frieze ring
 * - Crowned by three tilted concentric silver-bronze armillary hoops anchored solidly via
 *   four cupola meridian ribs & central spindle holding a moon-star prism (`emissive_rune` + `glass`)
 * - Unobstructed >= 1.60m south portal opening (X = 56..87, Y = 12..62)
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
  drawBeam6,
  drawCrystalPrism,
  drawCurve6,
  drawFlutedColumn,
  drawHangingBanner,
  drawHangingVine6,
  drawLine6,
  drawTiltedRing6,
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

export const entryId = 'sky_silverwoods_celestial_astrolabe_pavilion';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 56..87)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox clear height (Y = 12..61)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'foliage',
  'brass',
  'iron',
  'silk',
  'glass',
  'tile',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied target: X = 4..139 (136 = 6.80m), Y = 0..149 (150 = 7.50m), Z = 4..139 (136 = 6.80m)
  const g = new VoxelCraftGrid(144, 156, 144, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 139;
  const cx = 72;
  const cz = 72;

  const paleAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdde3e0,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x9aa4a0,
    variation: 0.06,
    seed: 3109,
  });
  const paleAshlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xdbe2de,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x95a09c,
      variation: 0.06,
      seed: 3119,
    }),
    y, 0, 120, 0.85, 1.05
  );
  const forestStoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x76807c,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x4b5350,
      variation: 0.09,
      seed: 3121,
    }),
    y, 0, 20, 0.78, 1.04
  );
  const soilFn = paint('plaster', 0x564738, { variance: 0.09 });
  const silverBarkFn = paint('timber', 0x7a7066, { plane: 'xy', variance: 0.08 });
  const emeraldLeafFn = makeToneNoise(0x2f744c, 0x62ab70, 3137, 2);
  const silverMintFn = makeToneNoise(0x78b298, 0xa8d4be, 3163, 2);
  const silverBronzeFn = paint('metal', 0xbab49b, { variance: 0.07 });
  const goldBronzeFn = paint('metal', 0xcfa758, { variance: 0.08 });
  const darkIronFn = paint('metal', 0x4b5258, { variance: 0.06 });
  const tealTileFn = paint('tile', 0x3b6669, { plane: 'xz', courseH: 5, blockW: 8, variance: 0.08 });
  const silkIndigoFn = paint('silk', 0x3e527c, { variance: 0.07 });
  const silkIvoryFn = paint('silk', 0xdce0d8, { variance: 0.05 });
  const moonGlassFn = paint('glaze', 0x7fd2ec, { variance: 0.07 });
  const starRuneFn = (x, y, z) => {
    const pulse = 0.5 + 0.5 * Math.sin(x * 0.20 + y * 0.24 - z * 0.18);
    return lerpColorHex(0x47b9f5, 0xcff7ff, pulse * 0.68 + hash3(x >> 1, y >> 1, z >> 1, 3181) * 0.32);
  };

  // 1. Forest-floor mossy mound & stepped stone sub-foundation
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dist = Math.hypot(x - cx, z - cz);
      const waveEdge = 64 + Math.sin(Math.atan2(z - cz, x - cx) * 6.0) * 3.0;
      if (dist > waveEdge) continue;
      let h = Math.max(1, Math.min(8, Math.round((1.0 - dist / waveEdge) * 9)));
      if (dist < 46) h = 8;
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1 && dist > 45) {
          const isStone = hash2(x >> 2, z >> 2, 3187) > 0.72;
          g.set(x, y, z, isStone ? forestStoneFn(x, y, z) : emeraldLeafFn(x, y, z), isStone ? 'stone' : 'foliage');
        } else if (y === h - 2 && dist > 45 && h >= 2) {
          g.set(x, y, z, soilFn(x, y, z), 'soil');
        } else {
          g.set(x, y, z, forestStoneFn(x, y, z), 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, forestStoneFn, 'stone');

  // 2. Raised octagonal pale-stone pavilion dais (floor topY = 11 -> 0.60m)
  fillOctPrism(g, cx, cz, 0, 7, 50, forestStoneFn, 'stone');
  fillOctPrism(g, cx, cz, 8, 10, 47, paleAshlarXY, 'ashlar');
  fillOctPrism(g, cx, cz, 11, 11, 46, paleAshlarXZ, 'ashlar');
  // Ornate carved silver-bronze perimeter rim
  fillOctPrism(g, cx, cz, 11, 11, 47, silverBronzeFn, 'brass', 45.2);

  // Luminous star-chart floor inlay across octagonal deck (2-vox thick y = 10..11 for crisp LOD1 survival!)
  for (const iy of [10, 11]) {
    fillCylinder(g, cx, cz, iy, iy, 33, starRuneFn, 'emissive_rune', 30.8);
    fillCylinder(g, cx, cz, iy, iy, 30.6, silverBronzeFn, 'brass', 28.6);
    fillCylinder(g, cx, cz, iy, iy, 21, moonGlassFn, 'glass', 17.8);
    fillCylinder(g, cx, cz, iy, iy, 17.6, starRuneFn, 'emissive_rune', 15.2);
    fillCylinder(g, cx, cz, iy, iy, 9.8, goldBronzeFn, 'brass', 7.2);
    fillCylinder(g, cx, cz, iy, iy, 6.2, starRuneFn, 'emissive_rune');
    // Radial brass compass meridians on deck
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      drawLine6(
        g,
        cx + Math.cos(a) * 8, iy, cz + Math.sin(a) * 8,
        cx + Math.cos(a) * 38, iy, cz + Math.sin(a) * 38,
        i % 2 === 0 ? goldBronzeFn : silverBronzeFn,
        'brass',
        0.95
      );
      // Constellation star nodes
      const nx = Math.round(cx + Math.cos(a + 0.39) * 25);
      const nz = Math.round(cz + Math.sin(a + 0.39) * 25);
      fillBox(g, nx - 1, iy, nz - 1, nx + 1, iy, nz + 1, starRuneFn, 'emissive_rune');
    }
  }

  // Broad stepped front (+Z) and rear (-Z) pale-stone approach stairs
  for (const dir of [-1, 1]) {
    fillBox(g, cx - 18, 0, cz + dir * 46, cx + 18, 9, cz + dir * 51, paleAshlarXZ, 'ashlar');
    fillBox(g, cx - 20, 0, cz + dir * 52, cx + 20, 6, cz + dir * 57, paleAshlarXZ, 'ashlar');
    fillBox(g, cx - 22, 0, cz + dir * 58, cx + 22, 3, cz + dir * 63, paleAshlarXZ, 'ashlar');
    // Flanking carved stair cheek bollards with glowing rune caps
    for (const sx of [-20, 20]) {
      const bx = cx + sx;
      const bz = cz + dir * 52;
      fillBox(g, bx - 2, 0, bz - 2, bx + 2, 16, bz + 2, paleAshlarXY, 'ashlar');
      fillBox(g, bx - 3, 17, bz - 3, bx + 3, 18, bz + 3, silverBronzeFn, 'brass');
      fillBox(g, bx - 1, 19, bz - 1, bx + 1, 22, bz + 1, starRuneFn, 'emissive_rune');
      fillBox(g, bx - 2, 23, bz - 2, bx + 2, 24, bz + 2, goldBronzeFn, 'brass');
    }
  }

  // 3. Six giant sinuous silverbark tree-roots embracing & straddling the octagonal ruin plinth
  const rootAngles = [0.35, 1.05, 2.15, 2.75, 3.85, 5.15];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const p0 = [cx + cos * 62, 1, cz + sin * 62];
    const p1 = [cx + cos * 50, 14 + (i % 2) * 3, cz + sin * 50];
    const p2 = [cx + cos * 41, 20 + (i % 3) * 4, cz + sin * 41];
    const p3 = [cx + cos * 38, 12, cz + sin * 38];
    drawCurve6(g, [p0, p1, p2, p3], (t) => 3.4 - t * 1.1, silverBarkFn, 'timber');
    // Secondary tendril anchoring to lower forest stone
    const bAngle = a + (i % 2 === 0 ? 0.24 : -0.24);
    drawCurve6(
      g,
      [p1, [cx + Math.cos(bAngle) * 58, 7, cz + Math.sin(bAngle) * 58], [cx + Math.cos(bAngle) * 62, 1, cz + Math.sin(bAngle) * 62]],
      (t) => 2.1 - t * 0.5,
      silverBarkFn,
      'timber'
    );
    // Lush emerald & silver-mint moss pads riding over the arch of each root
    fillEllipsoid(g, p1[0], p1[1] + 3, p1[2], 5.5, 2.5, 5.5, i % 2 === 0 ? emeraldLeafFn : silverMintFn, 'foliage');
    fillEllipsoid(g, p2[0], p2[1] + 3, p2[2], 4.2, 2.2, 4.2, emeraldLeafFn, 'foliage');
  }

  // 4. Eight fluted octagonal ruin columns (shifted 22.5 deg so cardinal +Z/-Z/+X/-X faces stay wide open!)
  const colRadius = 38;
  const colPositions = [];
  for (let i = 0; i < 8; i += 1) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    colPositions.push([
      Math.round(cx + Math.cos(a) * colRadius),
      Math.round(cz + Math.sin(a) * colRadius),
      a,
      i,
    ]);
  }
  const friezeY = 74;
  // Two back-east / side columns fractured shorter for poetic ruin asymmetry, yet cupola remains 100% supported
  const brokenIdx = new Set([6]);
  for (const [colX, colZ, , i] of colPositions) {
    const isBroken = brokenIdx.has(i);
    const colTop = isBroken ? 48 : friezeY;
    drawFlutedColumn(
      g, colX, colZ, 12, colTop, 3.6,
      paleAshlarXY, silverBronzeFn, 'ashlar', 'brass', 8, isBroken, 3200 + i * 17
    );
    // Glowing moon-rune inlaid vertical niche strip on each intact pier pedestal
    fillBox(g, colX - 1, 18, colZ - 1, colX + 1, 24, colZ + 1, starRuneFn, 'emissive_rune');
    if (isBroken) {
      // Climbing emerald ivy cushion wrapping the snapped column top
      fillEllipsoid(g, colX, 50, colZ, 5.5, 3.5, 5.5, emeraldLeafFn, 'foliage');
      drawHangingVine6(g, colX + 2, 49, colZ + 2, 16, silverMintFn, 3251);
      // Grounded fallen drum beside broken column on deck
      fillCylinder(g, colX + 6, colZ - 4, 12, 16, 3.2, paleAshlarXY, 'ashlar');
    }
  }

  // Slender pointed botanical ogee arches bridging intact adjacent column pairs
  for (let i = 0; i < 8; i += 1) {
    const a0 = colPositions[i];
    const a1 = colPositions[(i + 1) % 8];
    const bothIntact = !brokenIdx.has(a0[3]) && !brokenIdx.has(a1[3]);
    if (!bothIntact) {
      // Graceful half-arch stub cantilevering toward the broken pier
      const intact = brokenIdx.has(a0[3]) ? a1 : a0;
      const other = brokenIdx.has(a0[3]) ? a0 : a1;
      const mx = intact[0] + (other[0] - intact[0]) * 0.36;
      const mz = intact[1] + (other[1] - intact[1]) * 0.36;
      drawCurve6(
        g,
        [[intact[0], friezeY - 12, intact[1]], [mx, friezeY - 2, mz]],
        2.1,
        silverBronzeFn,
        'brass'
      );
      continue;
    }
    const midX = (a0[0] + a1[0]) * 0.5;
    const midZ = (a0[1] + a1[1]) * 0.5;
    const peakY = friezeY + 1;
    drawCurve6(
      g,
      [
        [a0[0], friezeY - 14, a0[1]],
        [a0[0] * 0.65 + midX * 0.35, friezeY - 5, a0[1] * 0.65 + midZ * 0.35],
        [midX, peakY, midZ],
      ],
      1.9,
      paleAshlarXY,
      'ashlar'
    );
    drawCurve6(
      g,
      [
        [a1[0], friezeY - 14, a1[1]],
        [a1[0] * 0.65 + midX * 0.35, friezeY - 5, a1[1] * 0.65 + midZ * 0.35],
        [midX, peakY, midZ],
      ],
      1.9,
      paleAshlarXY,
      'ashlar'
    );
    // Silver-bronze keystone emblem on each arch peak
    fillBox(g, midX - 2, peakY - 2, midZ - 2, midX + 2, peakY + 2, midZ + 2, goldBronzeFn, 'brass');
    fillBox(g, midX - 1, peakY - 1, midZ - 1, midX + 1, peakY + 1, midZ + 1, starRuneFn, 'emissive_rune');
  }

  // Hanging sanctuary indigo-and-ivory silk streamers bolted onto intact West & East frieze faces
  drawHangingBanner(g, cz, friezeY + 1, cx - 40, 'x', -1, 4, 22, silkIndigoFn, silkIvoryFn, silverBronzeFn, 'silk', 'brass');
  drawHangingBanner(g, cz, friezeY + 1, cx + 40, 'x', 1, 4, 22, silkIndigoFn, silkIvoryFn, silverBronzeFn, 'silk', 'brass');

  // 5. Openwork octagonal cornice frieze ring (supported solidly by 7 intact columns!)
  fillOctPrism(g, cx, cz, friezeY + 1, friezeY + 5, 41, paleAshlarXY, 'ashlar', 34.5);
  fillOctPrism(g, cx, cz, friezeY + 6, friezeY + 7, 43, tealTileFn, 'tile', 33.5);
  fillOctPrism(g, cx, cz, friezeY + 4, friezeY + 5, 42, silverBronzeFn, 'brass', 39.5);
  fillOctPrism(g, cx, cz, friezeY + 2, friezeY + 3, 41.2, starRuneFn, 'emissive_rune', 39.8);
  // Corner teal eaves spire finials around frieze octagon
  for (const [colX, colZ, , i] of colPositions) {
    if (brokenIdx.has(i)) continue;
    fillBox(g, colX - 2, friezeY + 8, colZ - 2, colX + 2, friezeY + 11, colZ + 2, goldBronzeFn, 'brass');
    fillBox(g, colX - 1, friezeY + 12, colZ - 1, colX + 1, friezeY + 15, colZ + 1, starRuneFn, 'emissive_rune');
    fillBox(g, colX - 1, friezeY + 16, colZ - 1, colX, friezeY + 19, colZ, goldBronzeFn, 'brass');
  }

  // 6. Tilted concentric bronze armillary ring cupola (100% 6-connected via 4 meridian ribs & axial spindle!)
  const armCY = 114;
  // Four gracefully bowed silver-bronze cupola meridian ribs sweeping from intact frieze piers to apex crown!
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const r = 36 * Math.cos(t * Math.PI * 0.5);
      const y = (friezeY + 6) + Math.sin(t * Math.PI * 0.5) * 63;
      pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
    }
    drawCurve6(g, pts, (t) => 2.1 - t * 0.4, i % 2 === 0 ? silverBronzeFn : goldBronzeFn, 'brass');
  }

  // Three nested tilted concentric armillary hoops anchored straight onto the cupola meridian cage
  // Outer Equatorial Hoop (radius 30, tilted X +0.42, Z +0.28)
  drawTiltedRing6(g, cx, armCY, cz, 30, 1.85, 0.42, 0.25, 0.28, goldBronzeFn, 'brass', {
    runeEvery: 16,
    runeColor: starRuneFn,
  });
  // Middle Ecliptic Hoop (radius 24, tilted X -0.58, Z -0.32)
  drawTiltedRing6(g, cx, armCY, cz, 24, 1.65, -0.58, 0.55, -0.32, silverBronzeFn, 'brass', {
    runeEvery: 14,
    runeColor: starRuneFn,
  });
  // Inner Meridian Hoop (radius 17.5, steep tilt X +1.15)
  drawTiltedRing6(g, cx, armCY, cz, 17.5, 1.5, 1.15, -0.45, 0.18, darkIronFn, 'iron', {
    runeEvery: 12,
    runeColor: starRuneFn,
  });

  // Heavy axial meridian spindle & trunnion braces anchoring central star-prism firmly to cupola apex AND frieze bridge
  // Notice: keeps lower sanctuary head clearance huge (only descends to frieze Y + 6 = 80 = 4.00m!)
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    drawLine6(
      g,
      cx + Math.cos(ang) * 35, friezeY + 8, cz + Math.sin(ang) * 35,
      cx + Math.cos(ang) * 18, armCY - 12, cz + Math.sin(ang) * 18,
      silverBronzeFn, 'brass', 1.15
    );
    drawLine6(
      g,
      cx + Math.cos(ang) * 18, armCY - 12, cz + Math.sin(ang) * 18,
      cx, armCY - 10, cz,
      goldBronzeFn, 'brass', 1.25
    );
  }
  drawBeam6(g, cx - 1, armCY - 22, cz - 1, cx + 1, 143, cz + 1, silverBronzeFn, 'brass', 1, 1, 1);

  // Luminous central celestial star-prism core inside armillary sphere
  drawCrystalPrism(g, cx, armCY, cz, 8.2, 13.5, starRuneFn, moonGlassFn, 'emissive_rune', 'glass');

  // Apex starlight finial reaching exact Y = 149 (even-aligned 2x2x2 survival for LOD1!)
  fillCylinder(g, cx, cz, 138, 141, 4.5, tealTileFn, 'tile');
  fillBox(g, cx - 3, 141, cz - 3, cx + 2, 144, cz + 2, goldBronzeFn, 'brass');
  fillBox(g, cx - 1, 145, cz - 1, cx, 149, cz, goldBronzeFn, 'brass');
  fillBox(g, cx - 2, 145, cz - 2, cx + 1, 147, cz + 1, starRuneFn, 'emissive_rune');

  // Silverwoods botanical canopy garlands spilling gracefully over west/north-west frieze rim
  const vineGarlands = [
    [cx - 32, friezeY + 7, cz - 20, 26],
    [cx - 40, friezeY + 6, cz + 14, 22],
    [cx + 16, friezeY + 7, cz - 36, 20],
    [cx + 38, friezeY + 6, cz + 18, 18],
  ];
  for (let i = 0; i < vineGarlands.length; i += 1) {
    const [vx, vy, vz, vlen] = vineGarlands[i];
    fillEllipsoid(g, vx, vy + 2, vz, 6.5, 3.2, 6.5, i % 2 === 0 ? emeraldLeafFn : silverMintFn, 'foliage');
    drawHangingVine6(g, vx, vy, vz, vlen, emeraldLeafFn, 3301 + i * 19);
  }

  // 7. Carve strictly unobstructed south portal entrance corridor (X = 56..87 = 1.60m, Y = 12..61)
  clearRect(g, 56, 12, 88, 87, 61, 138);
  // Also keep inner octagon sanctuary completely open floor-to-frieze
  fillCylinder(g, cx, cz, 12, 12, 2.0, goldBronzeFn, 'brass'); // subtle low compass medallion flush? keep flat!
  clearRect(g, 56, 12, 54, 87, 60, 87);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_octagonal_star_deck`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -2.0,
      maxZ: 2.0,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_south_portal_threshold`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 1.4,
      maxZ: 2.4,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_front_stairs`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.4,
      maxZ: 3.15,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_stairs`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -3.1,
      maxZ: -2.35,
      topY: 0.35,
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
  name: '银林星盘穹顶遗亭',
  nameEn: 'Silverwoods Celestial Astrolabe Pavilion',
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
