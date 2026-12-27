/**
 * @file src/content/packs/buildings_civic/ancient_aqueducts_and_colonnades/run_silverwoods_moss_amphitheater_ring.js
 * Silverwoods Moss Amphitheater Ring (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 5.80m H x 7.00m D -> 152 x 116 x 140 vox):
 * - Semicircular tiered mossy limestone forest amphitheater ruins facing sunlit +Z opening
 * - Broken fluted pale-marble columns ringing the upper gallery (two crowned by surviving architrave)
 * - Tangled pale-bark living silver-birch roots gripping across the stone seating tiers down to soil
 * - Broad sunlit mossy stage terrace (`SurfaceSpans`) with unobstructed >= 1.80m approach passage
 * - Glowing emerald-jade moss-altar stone (`emissive_rune`) anchored squarely at center stage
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
  drawCurve6,
  drawFlutedColumn,
  drawHangingVine6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishAqueductHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './aqueduct_helpers.js';

export const entryId = 'run_silverwoods_moss_amphitheater_ring';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox unobstructed south stage entry (X = 62..97)
export const DOOR_CLEAR_HEIGHT_M = 2.6; // Open sky stage approach

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'soil',
  'foliage',
  'timber',
  'brass',
  'iron',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied target: X = 4..155 (152 = 7.60m), Y = 0..115 (116 = 5.80m), Z = 4..143 (140 = 7.00m)
  const g = new VoxelCraftGrid(160, 124, 148, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 143;
  const cx = 80;
  const cz = 74;
  const stageCZ = 76;

  // Material painters (strictly valid paint() presets only)
  const bedrockFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x7b8075,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x4f5449,
      variation: 0.09,
      seed: 7103,
    }),
    y, 0, 44, 0.78, 1.04
  );
  const ashlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbec0b0,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x777a6a,
    variation: 0.09,
    seed: 7121,
  });
  const marbleFn = (x, y, z) => tintHeight(
    paint('ashlar', 0xe2dfd2, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.06 })(x, y, z),
    y, 24, 114, 0.88, 1.05
  );
  const limeTrimFn = paint('plaster', 0xd6d2c2, { variance: 0.06 });
  const soilFn = paint('plaster', 0x5c4b37, { variance: 0.09 });
  const mossFn = makeToneNoise(0x3a6c3c, 0x629b4d, 7127, 2);
  const fernFn = makeToneNoise(0x4b8744, 0x7cb959, 7129, 1);
  const birchGoldFn = makeToneNoise(0xb8ba50, 0xdfcb62, 7151, 2);
  const birchBarkFn = (x, y, z) => {
    const streak = hash2((x >> 2) + (z >> 2), y, 7159);
    if (streak > 0.84) return 0x4d4a44; // Characteristic horizontal birch lenticels
    return lerpColorHex(0xd4cec0, 0xebe6d9, hash3(x >> 1, y >> 1, z >> 1, 7177));
  };
  const bronzeFn = paint('metal', 0xa68947, { variance: 0.08 });
  const ironFn = paint('metal', 0x494d50, { variance: 0.07 });
  const jadeGlazeFn = paint('glaze', 0x2f8f72, { variance: 0.08 });
  const jadeRuneFn = (x, y, z) => {
    const pulse = 0.5 + 0.5 * Math.sin(x * 0.28 + y * 0.22 - z * 0.2);
    return lerpColorHex(0x1cc97e, 0xa2ffd0, pulse * 0.72 + hash3(x >> 1, y >> 1, z >> 1, 7187) * 0.28);
  };

  // 1. Forest mossy soil knoll & limestone outcrop floor
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 74;
      const dz = (z - cz) / 68;
      const edge = 1.0 + Math.sin(x * 0.09 + 0.4) * 0.06 + Math.cos(z * 0.08) * 0.06;
      const dist = Math.hypot(dx, dz);
      if (dist > edge) continue;

      const isFrontPath = Math.abs(x - cx) <= 22 && z >= 82 && z <= 141;
      let h = 3 + Math.round((1.0 - dist / edge) * 4);
      if (isFrontPath) {
        h = z >= 134 ? 1 : z >= 126 ? 3 : 5;
      }
      for (let y = 0; y <= h; y += 1) {
        if (isFrontPath && y >= h - 1) {
          g.set(x, y, z, ashlarXZ(x, y, z), 'ashlar');
        } else if (y === h && !isFrontPath) {
          g.set(x, y, z, mossFn(x, y, z), 'foliage');
        } else if (y === h - 1) {
          g.set(x, y, z, soilFn(x, y, z), 'soil');
        } else {
          g.set(x, y, z, bedrockFn(x, y, z), 'stone');
        }
      }
    }
  }

  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, bedrockFn, 'stone');

  // 2. Broad sunlit mossy circular stage terrace (orchestra, Y = 0..6, r = 34)
  fillCylinder(g, cx, stageCZ, 0, 5, 34, ashlarXZ, 'ashlar');
  fillCylinder(g, cx, stageCZ, 5, 5, 30, limeTrimFn, 'plaster', 27.5);
  fillCylinder(g, cx, stageCZ, 5, 5, 21, jadeGlazeFn, 'glaze', 19.2);
  fillCylinder(g, cx, stageCZ, 5, 5, 13, bronzeFn, 'brass', 11.4);
  // Moss crevices creeping across weathered stage flagstones
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = -32; dx <= 32; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 32 || r < 10) continue;
      if (r > 24 && hash2((cx + dx) >> 2, (stageCZ + dz) >> 2, 7207) > 0.66) {
        g.set(cx + dx, 5, stageCZ + dz, mossFn(cx + dx, 5, stageCZ + dz), 'foliage');
      }
    }
  }
  // Broad stepped front approach ramp facing sunlit +Z opening (X = 60..100)
  fillBox(g, cx - 22, 0, 108, cx + 22, 5, 118, ashlarXZ, 'ashlar');
  fillBox(g, cx - 24, 0, 119, cx + 24, 3, 128, ashlarXZ, 'ashlar');
  fillBox(g, cx - 26, 0, 129, cx + 26, 1, 138, ashlarXZ, 'ashlar');

  // 3. Semicircular 4-tier mossy limestone seating bowl (curving across -Z behind stage)
  const tiers = [
    { r0: 32, r1: 40, h: 12 },
    { r0: 40, r1: 48, h: 20 },
    { r0: 48, r1: 56, h: 28 },
    { r0: 56, r1: 68, h: 36 },
  ];
  for (let dz = -69; dz <= 24; dz += 1) {
    for (let dx = -69; dx <= 69; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist < 32 || dist > 69) continue;
      // Leave generous sunlit southern opening facing +Z (ang in [0.42 .. PI-0.42] rad = +Z side)
      const ang = Math.atan2(dz, dx); // -PI..PI; -PI/2 is back (-Z), +PI/2 is front (+Z)
      const isBackArc = dz <= 16 && !(dz > 0 && Math.abs(ang - Math.PI * 0.5) < 1.15);
      if (!isBackArc) continue;
      // Asymmetric ruined outer-wing erosion on far east (+X) and far west (-X)
      const absAngFront = Math.abs(Math.atan2(dz, dx) - Math.PI * 0.5);
      const wingTaper = absAngFront < 1.48 ? (1.48 - absAngFront) * 1.4 : 0;
      const crumble = hash2((cx + dx) >> 2, (stageCZ + dz) >> 2, 7211);
      if (dist > 64 - wingTaper * 5 && crumble > 0.65) continue;

      // Two stepped radial stone aisles at ang = -PI*0.25 and -PI*0.75
      const inAisleL = Math.abs(ang + Math.PI * 0.72) < 0.11;
      const inAisleR = Math.abs(ang + Math.PI * 0.28) < 0.11;

      let tierH = 0;
      for (const t of tiers) {
        if (dist >= t.r0 && dist < t.r1) {
          tierH = t.h;
          break;
        }
      }
      if (tierH === 0) continue;
      // Cut aisle steps into intermediate risers
      if (inAisleL || inAisleR) {
        tierH = Math.max(8, tierH - 4 + (Math.floor(dist) % 4 < 2 ? 2 : 0));
      }
      // Slight east edge collapse for ancient silhouette
      if (dx > 40 && dz > -10) tierH = Math.max(8, tierH - Math.round((dx - 38) * 0.7));

      const px = cx + dx;
      const pz = stageCZ + dz;
      if (!g.inBounds(px, tierH, pz)) continue;

      for (let y = 0; y <= tierH; y += 1) {
        if (y === tierH) {
          const isMossCap = dist > 60 || hash2(px >> 1, pz >> 1, 7219) > 0.72;
          g.set(px, y, pz, isMossCap ? mossFn(px, y, pz) : ashlarXZ(px, y, pz), isMossCap ? 'foliage' : 'ashlar');
        } else if (y === tierH - 1 && dist > 61) {
          g.set(px, y, pz, soilFn(px, y, pz), 'soil');
        } else if (y <= 10 || y === 20 || y === 28) {
          g.set(px, y, pz, bedrockFn(px, y, pz), 'stone');
        } else {
          g.set(px, y, pz, marbleFn(px, y, pz), 'ashlar');
        }
      }
    }
  }
  // Radiating dressed stone exterior buttress ribs bracing the curved rear amphitheater wall
  for (let i = 0; i < 9; i += 1) {
    const ang = -Math.PI * 0.92 + (i / 8) * (Math.PI * 0.84);
    const bx = Math.round(cx + Math.cos(ang) * 67);
    const bz = Math.round(stageCZ + Math.sin(ang) * 67);
    fillBox(g, bx - 2, 0, bz - 2, bx + 2, 34, bz + 2, bedrockFn, 'stone');
    fillBox(g, bx - 1, 35, bz - 1, bx + 1, 36, bz + 1, ashlarXZ, 'ashlar');
  }
  // Low stone podium curb wall lining front edge of lower seating row
  for (let i = -36; i <= 36; i += 1) {
    const ang = -Math.PI * 0.5 + (i / 36) * (Math.PI * 0.58);
    const px = Math.round(cx + Math.cos(ang) * 32.5);
    const pz = Math.round(stageCZ + Math.sin(ang) * 32.5);
    fillBox(g, px - 1, 6, pz - 1, px + 1, 14, pz + 1, marbleFn, 'ashlar');
    if (i % 9 === 0) {
      fillBox(g, px - 1, 15, pz - 1, px + 1, 16, pz + 1, limeTrimFn, 'plaster');
    }
  }

  // 4. Upper Curved Colonnade of Broken & Intact Fluted Marble Columns (r = 59, base Y = 36)
  const colAngles = [
    { ang: -Math.PI * 0.88, top: 68, broken: true },
    { ang: -Math.PI * 0.74, top: 86, broken: true },
    { ang: -Math.PI * 0.58, top: 103, broken: false },
    { ang: -Math.PI * 0.42, top: 103, broken: false },
    { ang: -Math.PI * 0.28, top: 96, broken: true },
    { ang: -Math.PI * 0.14, top: 76, broken: true },
    { ang: 0.02, top: 54, broken: true },
  ];
  for (let i = 0; i < colAngles.length; i += 1) {
    const c = colAngles[i];
    const colX = Math.round(cx + Math.cos(c.ang) * 59);
    const colZ = Math.round(stageCZ + Math.sin(c.ang) * 59);
    // Ensure solid masonry podium reaches bedrock underneath eroded outer wing columns
    fillBox(g, colX - 6, 0, colZ - 6, colX + 6, 35, colZ + 6, bedrockFn, 'stone');
    fillBox(g, colX - 5, 34, colZ - 5, colX + 5, 35, colZ + 5, ashlarXZ, 'ashlar');
    drawFlutedColumn(g, colX, colZ, 36, c.top, 4.2, marbleFn, limeTrimFn, 'ashlar', 'plaster', 8, c.broken, 7253 + i * 19);
    if (!c.broken) {
      // Bronze necking collar band
      fillCylinder(g, colX, colZ, 94, 95, 4.6, bronzeFn, 'brass');
    }
  }
  // Surviving curved marble architrave & weathered cornice bridging the two tallest intact rear columns!
  const a0 = -Math.PI * 0.60;
  const a1 = -Math.PI * 0.40;
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const ang = a0 + (a1 - a0) * t;
    const rx = Math.round(cx + Math.cos(ang) * 59);
    const rz = Math.round(stageCZ + Math.sin(ang) * 59);
    const brokenEnd = (t < 0.08 || t > 0.92);
    const yHi = brokenEnd ? 111 : 113;
    fillBox(g, rx - 5, 104, rz - 5, rx + 5, yHi, rz + 5, marbleFn, 'ashlar');
    fillBox(g, rx - 6, 107, rz - 6, rx + 6, 108, rz + 6, bronzeFn, 'brass');
  }
  // Raised central keystone medallion crown reaching exact even-aligned Y = 115!
  fillBox(g, cx - 8, 112, stageCZ - 64, cx + 7, 115, stageCZ - 53, marbleFn, 'ashlar');
  fillBox(g, cx - 4, 113, stageCZ - 65, cx + 3, 115, stageCZ - 52, bronzeFn, 'brass');
  fillBox(g, cx - 2, 114, stageCZ - 65, cx + 1, 115, stageCZ - 64, jadeRuneFn, 'emissive_rune');
  // Draping moss vines hanging down from surviving rear architrave
  drawHangingVine6(g, cx - 12, 108, stageCZ - 54, 24, mossFn, 7307);
  drawHangingVine6(g, cx + 10, 108, stageCZ - 54, 28, fernFn, 7309);
  drawHangingVine6(g, cx - 2, 111, stageCZ - 64, 20, mossFn, 7321);

  // Fallen fluted column drums resting solidly across the east steps & stage edge
  fillCylinder(g, cx + 34, stageCZ - 6, 5, 11, 4.4, marbleFn, 'ashlar');
  fillBox(g, cx + 28, 0, stageCZ - 10, cx + 39, 5, stageCZ - 1, bedrockFn, 'stone');
  fillEllipsoid(g, cx + 36, 12, stageCZ - 6, 3.8, 1.8, 3.6, mossFn, 'foliage');

  fillCylinder(g, cx - 36, stageCZ + 14, 0, 11, 4.2, marbleFn, 'ashlar');
  fillEllipsoid(g, cx - 35, 12, stageCZ + 14, 3.5, 1.8, 3.5, fernFn, 'foliage');

  // 5. Glowing Emerald-Jade Moss-Altar Stone at Center Stage (cx = 80, cz = 76)
  fillOctPrism(g, cx, stageCZ, 5, 8, 9.5, bedrockFn, 'stone');
  fillOctPrism(g, cx, stageCZ, 9, 13, 6.5, marbleFn, 'ashlar');
  fillOctPrism(g, cx, stageCZ, 12, 14, 7.2, bronzeFn, 'brass');
  fillOctPrism(g, cx, stageCZ, 14, 15, 5.8, jadeGlazeFn, 'glaze');
  // Four corner iron cradle claws anchoring the jade monolith
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    fillBox(g, cx + ox, 14, stageCZ + oz, cx + ox + (ox < 0 ? 1 : -1), 22, stageCZ + oz + (oz < 0 ? 1 : -1), ironFn, 'iron');
  }
  // Towering faceted glowing emerald-jade moss-altar rune stone
  for (let y = 16; y <= 38; y += 1) {
    const t = (y - 16) / 22;
    const rx = Math.max(1.5, 4.2 * (1.0 - t * 0.48));
    const rz = Math.max(1.2, 2.8 * (1.0 - t * 0.52));
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) / rx + Math.abs(dz) / rz > 1.25) continue;
        const isRuneCore = Math.abs(dx) <= 1 && y >= 18 && y <= 34;
        const isMossWrap = y <= 21 && dz < 0 && hash2(dx + 5, y, 7331) > 0.45;
        const px = cx + dx;
        const pz = stageCZ + dz;
        g.set(
          px, y, pz,
          isRuneCore ? jadeRuneFn(px, y, pz) : isMossWrap ? mossFn(px, y, pz) : bedrockFn(px, y, pz),
          isRuneCore ? 'emissive_rune' : isMossWrap ? 'foliage' : 'stone'
        );
      }
    }
  }
  // Moss collar wrapped tightly around altar plinth
  fillEllipsoid(g, cx - 5, 10, stageCZ - 3, 4.5, 2.2, 3.8, mossFn, 'foliage');
  fillEllipsoid(g, cx + 6, 9, stageCZ + 2, 4.0, 2.0, 3.4, fernFn, 'foliage');

  // 6. Tangled Living Silver-Birch Roots Gripping the Stone Tiers + Leaning Birch Remnant
  // West gnarled birch stump rising off upper rim with sunlit canopy cluster
  fillCylinder(g, 24, 48, 0, 58, 5.2, birchBarkFn, 'timber');
  drawCurve6(g, [[24, 52, 48], [30, 68, 52], [38, 82, 58]], (t) => 3.2 - t * 1.4, birchBarkFn, 'timber');
  drawCurve6(g, [[24, 46, 48], [16, 62, 42], [12, 74, 38]], (t) => 2.8 - t * 1.3, birchBarkFn, 'timber');
  // Organic multi-lobe billowing silverwood birch canopies (zero flat pancake discs!)
  fillEllipsoid(g, 38, 86, 58, 10, 8, 9, birchGoldFn, 'foliage');
  fillEllipsoid(g, 43, 83, 55, 7, 6.5, 7, fernFn, 'foliage');
  fillEllipsoid(g, 34, 91, 60, 7, 5.5, 6.5, birchGoldFn, 'foliage');
  fillEllipsoid(g, 31, 82, 54, 8, 6.5, 8, fernFn, 'foliage');
  fillEllipsoid(g, 13, 77, 38, 7.5, 6.5, 7.5, birchGoldFn, 'foliage');
  fillEllipsoid(g, 16, 74, 42, 6, 5, 5.5, fernFn, 'foliage');
  fillEllipsoid(g, 11, 81, 36, 5, 4.5, 5, birchGoldFn, 'foliage');

  // Thick twisting birch roots pouring down across the tiered stone amphitheater steps (100% 6-connected!)
  const roots = [
    [[24, 39, 48], [34, 37, 56], [42, 29, 60], [50, 21, 63], [58, 13, 66], [66, 6, 68]],
    [[25, 36, 44], [36, 34, 40], [48, 28, 38], [56, 20, 46], [62, 12, 52], [66, 6, 56]],
    [[22, 34, 54], [28, 26, 66], [36, 18, 76], [44, 10, 82], [50, 5, 86]],
    [[126, 36, 52], [116, 29, 58], [106, 21, 62], [96, 13, 66], [88, 6, 68]],
    [[132, 30, 60], [124, 21, 70], [116, 13, 76], [108, 6, 80]],
    [[84, 38, 18], [86, 29, 28], [84, 21, 38], [82, 13, 46], [80, 6, 54]],
  ];
  for (let i = 0; i < roots.length; i += 1) {
    drawCurve6(g, roots[i], (t) => 2.5 - t * 1.15, birchBarkFn, 'timber');
  }
  // Small east root anchor boulder
  fillCylinder(g, 130, 56, 0, 38, 6.2, bedrockFn, 'stone');
  fillEllipsoid(g, 130, 40, 56, 8, 4.5, 7, fernFn, 'foliage');

  // Lush forest undergrowth shrubs framing the sunlit entrance wings
  for (const [sx, sz, sr] of [[42, 118, 7], [118, 118, 7], [22, 86, 6], [136, 86, 6], [56, 14, 7], [108, 16, 7]]) {
    fillCylinder(g, sx, sz, 0, 8, sr * 0.55, bedrockFn, 'stone');
    fillEllipsoid(g, sx, 9, sz, sr, 4.5, sr, sx % 4 === 0 ? fernFn : mossFn, 'foliage');
  }

  // Ground-flush twin mossy brazier plinths flanking stage entrance (clear of path X = 62..97!)
  for (const side of [-1, 1]) {
    const bx = cx + side * 24;
    const bz = 104;
    fillBox(g, bx - 3, 0, bz - 3, bx + 3, 14, bz + 3, bedrockFn, 'stone');
    fillBox(g, bx - 2, 15, bz - 2, bx + 2, 17, bz + 2, ironFn, 'iron');
    fillBox(g, bx - 1, 18, bz - 1, bx + 1, 21, bz + 1, jadeRuneFn, 'emissive_rune');
    drawLine6(g, bx, 18, bz, bx, 17, bz, bronzeFn, 'brass', 0.9);
  }

  // 7. Keep broad south approach unobstructed (X = 62..97 = 1.80m, Y = 7..60, Z = 90..143)
  clearRect(g, 62, 7, 90, 97, 60, 143);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_stage_terrace`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -1.2,
      maxZ: 1.6,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_south_approach`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.6,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lower_seating_tier`,
      minX: -1.8,
      maxX: 1.8,
      minZ: -2.0,
      maxZ: -1.3,
      topY: 0.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_upper_colonnade_walk`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -3.0,
      maxZ: -2.4,
      topY: 1.85,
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
  return finishAqueductHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '银林苔石剧场遗环',
  nameEn: 'Silverwoods Moss Amphitheater Ring',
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
