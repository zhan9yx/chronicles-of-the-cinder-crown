/**
 * @file src/content/packs/buildings_civic/cultural_pavilions_and_clocktowers/pav_silverwoods_harpbough_amphitheater.js
 * Silverwoods Harp-Bough Amphitheater (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 7.40m H x 6.80m D -> 160 x 148 x 136 vox):
 * - Soaring pale-birch and mossy-limestone open-air woodland concert shell
 * - Curved mirrored harp-wing ribs framing a parabolic leaf-shingled acoustic canopy
 *   and taut golden brass harp strings surviving LOD1 cleanly
 * - Semicircular stepped marquetry birch stage with 2.00m unobstructed front approach
 * - Nine cupped glowing star-blossom footlights (`emissive_rune`), flanking helical
 *   ivy-draped acoustic columns with moon-silk pennants & hanging woodland lanterns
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
  clamp,
  clearBox,
  drawBeam6,
  drawCurve6,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishPavilionHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './pavilion_helpers.js';

export const entryId = 'pav_silverwoods_harpbough_amphitheater';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed (x = 64..103)
export const DOOR_CLEAR_HEIGHT_M = 3.0; // 60 vox unobstructed sky approach

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'brass',
  'iron',
  'fabric',
  'silk',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied exact bounds: X = 4..163 (160 = 8.00m), Y = 0..147 (148 = 7.40m), Z = 4..139 (136 = 6.80m)
  const g = new VoxelCraftGrid(168, 154, 144, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 163;
  const zMin = 4;
  const zMax = 139;
  const cx = 84;
  const cz = 60; // Stage arc center shifted toward rear so audience apron opens cleanly toward +Z

  const mossStoneXZ = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x9fa396,
      plane: 'xz',
      blockW: 9,
      blockD: 9,
      mortarHex: 0x626b5c,
      variation: 0.06,
      seed: 3401,
    });
    const m = hash2(x >> 2, z >> 2, 3407);
    return m > 0.72 ? lerpColorHex(base, 0x4b7540, 0.36) : base;
  };
  const limeXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd8d7c6,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x969984,
    variation: 0.05,
    seed: 3413,
  });
  const birchBark = (x, y, z) => {
    const base = lerpColorHex(0xe8e2d3, 0xd4cbb8, hash2(x >> 2, y >> 3, 3419));
    // Crisp horizontal silver-birch lenticel markings (organic, never confetti)
    const band = ((y % 9 === 0) && hash2(x >> 1, y, 3421) > 0.45) || ((y % 14 === 0) && hash2(z >> 1, y, 3423) > 0.55);
    return band ? 0x524c44 : base;
  };
  const stageBirch = (x, y, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const ray = Math.floor((ang + Math.PI) * 7.5);
    const ring = Math.floor(r / 8);
    const isLine = Math.abs((ang + Math.PI) * 7.5 - ray) < 0.08 || (r % 8 < 0.8);
    return isLine
      ? 0x7a5c3a
      : lerpColorHex(0xd4b282, 0xc09964, (hash2(ray, ring, 3431) * 0.8 + 0.1));
  };
  const soundboardSlats = (x, y, z) => {
    const slat = Math.floor(x / 3);
    const isGroove = (x % 3) === 0;
    const course = Math.floor(y / 14);
    if (isGroove) return 0x87673f;
    return shadeColorHex(
      lerpColorHex(0xdfc08e, 0xc9a36a, hash2(slat, course, 3437)),
      (slat & 1) === 0 ? 0.96 : 1.05
    );
  };
  const endgrainFn = paint('endgrain', 0xb68b58, { variance: 0.06 });
  const leafShingle = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 3433);
    const base = h < 0.3 ? 0x2f6336 : h < 0.68 ? 0x417c42 : 0x578f4b;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.07);
  };
  const ivyFn = makeToneNoise(0x2d642e, 0x5f9c46, 3449, 2);
  const blossomFn = makeToneNoise(0xd8e8dc, 0xf2f7e8, 3457, 1);
  const silverBrass = (x, y, z) => {
    const t = clamp(0.42 + 0.25 * Math.sin(x * 0.2 + y * 0.18), 0, 1);
    return lerpColorHex(0x9e8c5c, 0xf0dc92, t);
  };
  const darkIron = paint('metal', 0x303638, { variance: 0.04 });
  const moonSilk = (x, y) => lerpColorHex(0xcbe8e0, 0x8bc9be, clamp((y % 18) / 18, 0, 1));
  const sashFabric = (x, y) => shadeColorHex(0x2e6659, ((x + y) % 5 === 0) ? 0.94 : 1.06);
  const glassTint = (x, y) => lerpColorHex(0xc4f5ec, 0xe8fffb, 0.4 + 0.35 * Math.sin(x * 0.25 + y * 0.25));
  const starGlow = (x, y, z) => lerpColorHex(0x88f0db, 0xfff8c8, clamp(0.35 + 0.5 * Math.sin(x * 0.4 + y * 0.4), 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Mossy-Limestone Amphitheater Ground Terrace & Forest Borders (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, mossStoneXZ, 'stone');
  fillCylinder(g, cx, cz + 14, 0, 4, 62, mossStoneXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz + 8, limeXY, 'stone');

  // Lush mossy-fern woodland borders along rear & side apron rims
  for (let i = 0; i < 40; i += 1) {
    const ang = Math.PI + (i / 39) * Math.PI;
    const fx = Math.round(cx + Math.cos(ang) * 60);
    const fz = Math.round(cz + Math.sin(ang) * 48);
    if (g.inBounds(fx, 6, fz)) {
      fillEllipsoid(g, fx, 5, fz, 5.2, 3.2, 5.2, ivyFn, 'foliage');
      if (i % 4 === 0) fillBox(g, fx - 1, 8, fz - 1, fx + 1, 9, fz + 1, blossomFn, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Semicircular Stepped Marquetry Stage & Flanking Seating Crescents (y = 5..15)
  // ---------------------------------------------------------------------------
  fillCylinder(g, cx, cz, 4, 9, 48, mossStoneXZ, 'ashlar');
  fillCylinder(g, cx, cz, 10, 14, 41, limeXY, 'ashlar');
  // Clip straight front apron edge clean at z = 96 so central stair approach sits crisply
  clearBox(g, 20, 4, 97, 148, 15, 139);
  // Warm radiating birch marquetry stage floor (y = 14..15)
  fillCylinder(g, cx, cz, 14, 15, 39, stageBirch, 'timber');
  fillCylinder(g, cx, cz, 15, 15, 39.5, endgrainFn, 'endgrain', 36.5);
  // Central inlaid acoustic star-blossom medallion (flush at y = 15)
  fillCylinder(g, cx, cz + 4, 14, 15, 8, silverBrass, 'brass');
  fillCylinder(g, cx, cz + 4, 14, 15, 4.5, starGlow, 'emissive_rune');
  // Re-clip front lip edge & build wide 2.00m central approach stair steps (x = 64..103!)
  clearBox(g, 20, 10, 93, 148, 15, 139);
  fillBox(g, 60, 0, 93, 107, 12, 101, mossStoneXZ, 'ashlar');
  fillBox(g, 60, 0, 102, 107, 9, 109, mossStoneXZ, 'ashlar');
  fillBox(g, 60, 0, 110, 107, 6, 117, mossStoneXZ, 'ashlar');
  fillBox(g, 60, 0, 118, 107, 3, 139, mossStoneXZ, 'stone');

  // Curved mossy-limestone audience bench crescents on left & right wings (clear of center!)
  for (const side of [-1, 1]) {
    for (let deg = 12; deg <= 46; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const bx = Math.round(cx + side * (Math.cos(rad) * 56));
      const bz = Math.round(cz + 22 + Math.sin(rad) * 44);
      fillBox(g, bx - 4, 4, bz - 4, bx + 4, 8, bz + 4, limeXY, 'ashlar');
      fillBox(g, bx - 4, 9, bz - 4, bx + 4, 10, bz + 4, endgrainFn, 'endgrain');
    }
  }

  // Nine cupped glowing star-blossom footlights lining curved front stage rim (clear of x = 64..103!)
  const footlightAngles = [-1.18, -0.94, -0.70, -0.46, 0.46, 0.70, 0.94, 1.18];
  for (const a of footlightAngles) {
    const fx = Math.round(cx + Math.sin(a) * 43);
    const fz = Math.round(cz + Math.cos(a) * 33);
    if (fx >= 62 && fx <= 105) continue; // Keep central 2.00m stair approach 100% unobstructed
    fillBox(g, fx - 2, 10, fz - 2, fx + 1, 12, fz + 1, ivyFn, 'foliage');
    fillBox(g, fx - 1, 12, fz - 1, fx, 15, fz, starGlow, 'emissive_rune');
    fillBox(g, fx - 2, 11, fz - 2, fx + 1, 11, fz + 1, silverBrass, 'brass');
  }
  // Twin flanking star-blossom plinth lamps right outside the 2.00m stair cheek edges (x=57, x=110)
  for (const fx of [56, 111]) {
    fillBox(g, fx - 2, 10, 96, fx + 1, 15, 99, limeXY, 'ashlar');
    fillBox(g, fx - 3, 15, 95, fx + 2, 17, 100, ivyFn, 'foliage');
    fillBox(g, fx - 1, 17, 97, fx, 21, 98, starGlow, 'emissive_rune');
    fillBox(g, fx - 2, 16, 96, fx + 1, 16, 99, silverBrass, 'brass');
  }

  // Graceful woodland harpist lectern / conductor stand tucked at rear center of stage
  fillCylinder(g, cx, 42, 15, 17, 4.0, birchBark, 'timber');
  fillBox(g, cx - 1, 18, 41, cx + 1, 29, 43, birchBark, 'timber');
  fillBox(g, cx - 5, 29, 40, cx + 5, 33, 44, silverBrass, 'brass');
  fillBox(g, cx - 4, 30, 41, cx + 4, 32, 43, stageBirch, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Parabolic Rear Leaf-Shingled Acoustic Canopy Shell (y = 14..142)
  // ---------------------------------------------------------------------------
  for (let y = 14; y <= 141; y += 1) {
    const t = (y - 14) / 127;
    // Arch narrows gracefully like a sweeping musical shell toward crest apex
    const halfSpan = Math.max(5, 52 * Math.pow(1 - Math.pow(t, 1.55), 0.65));
    // Forward lean projects sound cleanly up to the harp crest at z = 46!
    const roofBackZ = Math.round(16 + Math.pow(t, 1.15) * 30);
    const roofRadiusZ = Math.max(6, 38 * (1 - 0.62 * t));
    const samples = Math.max(24, Math.ceil(halfSpan * 2.2));
    for (let i = 0; i <= samples; i += 1) {
      const ang = Math.PI + (i / samples) * Math.PI; // Rear semicircle (-Z behind stage)
      const x = Math.round(cx + Math.cos(ang) * halfSpan);
      const z = Math.round(roofBackZ + Math.sin(ang) * roofRadiusZ * 0.42 + (1 - Math.abs(Math.cos(ang))) * 10 * t);
      if (z < 6) continue;
      // Outer emerald leaf-shingled roof layer
      fillBox(g, x - 2, y, z - 2, x + 2, y, z, leafShingle, 'tile');
      // Inner warm fluted vertical honey-birch soundboard reflector layer
      fillBox(g, x - 1, y, z + 1, x + 1, y, z + 2, soundboardSlats, 'timber');
    }
    // Exterior gilded-birch dorsal spine ribs climbing the leaf-shingled rear shell
    for (const frac of [0.22, 0.5, 0.78]) {
      const ang = Math.PI + frac * Math.PI;
      const rx = Math.round(cx + Math.cos(ang) * halfSpan);
      const rz = Math.round(roofBackZ + Math.sin(ang) * roofRadiusZ * 0.42 + (1 - Math.abs(Math.cos(ang))) * 10 * t) - 2;
      if (rz >= 6) {
        fillBox(g, rx - 1, y, rz - 1, rx + 1, y, rz, frac === 0.5 ? silverBrass : birchBark, frac === 0.5 ? 'brass' : 'timber');
      }
    }
    // Horizontal gilded acoustic bracing ribs every 16 voxels (both inner and outer trim)
    if (y % 16 === 0 && y < 134) {
      const ptsIn = [];
      const ptsOut = [];
      for (let i = 0; i <= 16; i += 1) {
        const ang = Math.PI + (i / 16) * Math.PI;
        const x = Math.round(cx + Math.cos(ang) * (halfSpan - 1));
        const zBase = Math.round(roofBackZ + Math.sin(ang) * roofRadiusZ * 0.42 + (1 - Math.abs(Math.cos(ang))) * 10 * t);
        ptsIn.push([x, y, Math.max(8, zBase + 2)]);
        ptsOut.push([x, y, Math.max(6, zBase - 3)]);
      }
      drawCurve6(g, ptsIn, silverBrass, 'brass', 1, 1, 1);
      drawCurve6(g, ptsOut, silverBrass, 'brass', 1, 1, 0);
    }
  }

  // Grounded rear mossy-limestone foundation skirt hugging exact shell bottom
  for (let i = 0; i <= 28; i += 1) {
    const ang = Math.PI + (i / 28) * Math.PI;
    const x = Math.round(cx + Math.cos(ang) * 52);
    const z = Math.round(18 + Math.sin(ang) * 14);
    fillBox(g, x - 3, 0, Math.max(4, z - 3), x + 3, 18, Math.max(8, z + 3), limeXY, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 4. Soaring Mirrored Harp-Wing Ribs & Golden Harp Strings (y = 14..147!)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    // Sweeping outer curved birch harp-wing arch frame meeting at apex (84, 146..147, 46)
    const wingPts = [];
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 22;
      const wx = Math.round(cx + side * (56 * (1 - t) + 18 * Math.sin(t * Math.PI * 0.9)));
      const wy = Math.min(144, Math.round(14 + Math.pow(t, 0.84) * 130));
      const wz = Math.round(62 - t * 14 + Math.sin(t * Math.PI) * 16);
      wingPts.push([wx, wy, wz]);
    }
    wingPts.push([cx, 144, 46]);
    drawCurve6(g, wingPts, birchBark, 'timber', 2, 2, 2);

    // Parallel gilded brass crest trim tracing outer harp edge
    const trimPts = wingPts.map(([px, py, pz]) => [px, Math.min(146, py + 1), pz + 2]);
    drawCurve6(g, trimPts, silverBrass, 'brass', 1, 1, 1);

    // 6 graduated inner harp-bough ribs & taut golden acoustic harp strings!
    for (let r = 1; r <= 6; r += 1) {
      const f = r / 7;
      const baseX = Math.round(cx + side * (22 + f * 30));
      const baseZ = Math.round(28 + f * 34);
      const topIdx = Math.min(wingPts.length - 1, Math.round(8 + (1 - f) * 12));
      const [tx, ty, tz] = wingPts[topIdx];

      // Solid mossy-limestone anchor pedestal beneath rib foot
      fillBox(g, baseX - 3, 0, baseZ - 3, baseX + 3, 16, baseZ + 3, limeXY, 'ashlar');
      // Curved harp-wing birch rib linking base upward to outer arch
      const midX = Math.round((baseX + tx) * 0.5 + side * 6);
      const midY = Math.round((16 + ty) * 0.5 + 8);
      const midZ = Math.round((baseZ + tz) * 0.5 + 4);
      drawCurve6(g, [[baseX, 14, baseZ], [midX, midY, midZ], [tx, ty, tz]], birchBark, 'timber', 1, 1, 1);

      // Taut vertical gilded-bronze harp string spanning rib -> stage rim/arch (2-vox thick!)
      const sx = Math.round(cx + side * (16 + f * 30));
      const sz = Math.round(32 + f * 28);
      const stringTopY = Math.min(ty, 134);
      drawBeam6(g, sx, 14, sz, sx, stringTopY, sz, silverBrass, 'brass', 1, 0, 1);
      // Tie string top horizontally into nearest outer wing arch node for 6-connectedness!
      drawBeam6(g, sx, stringTopY, sz, tx, stringTopY, tz, silverBrass, 'brass', 1, 1, 1);
    }

    // Lush emerald canopy drape & pale blossom crest tucked across rear wing shoulder
    for (let k = 0; k < 5; k += 1) {
      const idx = 5 + k * 3;
      const [fx, fy, fz] = wingPts[idx];
      fillEllipsoid(g, fx, fy - 2, fz - 4, 6.2, 4.2, 4.8, ivyFn, 'foliage');
      if (k % 2 === 0) fillBox(g, fx - 1, fy + 1, fz - 1, fx + 1, fy + 3, fz + 1, blossomFn, 'foliage');
    }
  }

  // Exact 2x2 even-odd aligned crest apex medallion hitting y = 147 (7.40m exact!)
  fillBox(g, cx - 2, 140, 44, cx + 1, 147, 47, silverBrass, 'brass');
  fillBox(g, cx - 1, 142, 45, cx, 145, 48, starGlow, 'emissive_rune');
  fillBox(g, cx - 1, 144, 45, cx, 147, 46, (x, y, z) => shadeColorHex(silverBrass(x, y, z), 1.12), 'brass');

  // ---------------------------------------------------------------------------
  // 5. Flanking Ivy-Draped Acoustic Columns, Moon-Silk Banners & Lanterns
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const colX = cx + side * 56;
    const colZ = 82;
    fillCylinder(g, colX, colZ, 0, 10, 8.2, limeXY, 'stone');
    fillCylinder(g, colX, colZ, 11, 16, 6.8, limeXY, 'ashlar');
    fillCylinder(g, colX, colZ, 17, 74, 4.8, birchBark, 'timber');
    fillCylinder(g, colX, colZ, 73, 76, 6.8, silverBrass, 'brass');
    fillCylinder(g, colX, colZ, 77, 81, 5.2, glassTint, 'glass', 3.0);
    fillBox(g, colX - 2, 77, colZ - 2, colX + 1, 82, colZ + 1, starGlow, 'emissive_rune');
    fillCylinder(g, colX, colZ, 83, 86, 6.4, leafShingle, 'tile');
    fillBox(g, colX - 1, 87, colZ - 1, colX, 90, colZ, silverBrass, 'brass');

    // Continuous helical climbing emerald ivy vines (polar sine wave, never checkerboards!)
    for (let y = 12; y <= 72; y += 1) {
      const ang = y * 0.24 + (side > 0 ? 0 : Math.PI);
      const vx = Math.round(colX + Math.cos(ang) * 5.2);
      const vz = Math.round(colZ + Math.sin(ang) * 5.2);
      fillBox(g, vx - 1, y, vz - 1, vx + 1, y + 1, vz + 1, ivyFn, 'foliage');
      if (y % 13 === 0) fillBox(g, vx, y + 1, vz, vx + 1, y + 2, vz + 1, blossomFn, 'foliage');
    }

    // Scrolled birch bough arm extending inward with hanging silvan lantern
    const armX = colX - side * 12;
    drawBeam6(g, colX, 70, colZ, armX, 70, colZ, birchBark, 'timber', 1, 1, 1);
    drawHangingLantern(g, armX, 70, colZ, 5, darkIron, 'iron', silverBrass, starGlow);

    // Moon-silk acoustic pennant hanging down outer flank of column
    const banX = colX + side * 6;
    fillBox(g, colX, 64, colZ - 1, banX, 65, colZ + 1, darkIron, 'iron');
    for (let dy = 0; dy < 24; dy += 1) {
      const y = 63 - dy;
      const w = dy >= 19 ? Math.max(0, 3 - (dy - 19)) : 3;
      for (let dz = -w; dz <= w; dz += 1) {
        const isTrim = Math.abs(dz) === w || dy === 0;
        g.set(
          banX,
          y,
          colZ + dz,
          isTrim ? sashFabric(banX, y) : moonSilk(banX, y),
          isTrim ? 'fabric' : 'silk'
        );
      }
    }
  }

  // Final safety sweep enforcing unobstructed 2.00m wide central stage approach
  clearBox(g, 64, 16, 62, 103, 90, 139);
  clearBox(g, 64, 13, 93, 103, 90, 139);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_terrace_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: -3.0,
      maxZ: 3.4,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_front_approach`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.2,
      maxZ: 3.5,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_concert_stage`,
      minX: -1.8,
      maxX: 1.8,
      minZ: -1.7,
      maxZ: 1.2,
      topY: 0.8,
      bottomY: 0.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPavilionHandle(entryId, g, ctx, {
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
  name: '银林竖琴林荫剧场亭',
  nameEn: 'Silverwoods Harp-Bough Amphitheater',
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
