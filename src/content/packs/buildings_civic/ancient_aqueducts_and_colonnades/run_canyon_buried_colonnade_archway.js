/**
 * @file src/content/packs/buildings_civic/ancient_aqueducts_and_colonnades/run_canyon_buried_colonnade_archway.js
 * Canyon Buried Colonnade Archway (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 7.10m H x 5.80m D -> 160 x 142 x 116 vox):
 * - Half-sunken wind-carved ochre sandstone imperial triumphal colonnade rising out of
 *   sculpted rolling desert dunes & red-mesa bedrock
 * - Engaged & flanking fluted classical sandstone pillars (western pair half-buried in dunes)
 * - Weathered bronze relief frieze (`brass` + `tile`) framed by double dentil cornices
 * - Honest unobstructed sand-swept archway (`>= 1.70m` W x `2.50m` H, X = 68..101, Y = 8..58)
 * - Amber-glowing ancient waypoint lantern niche (`emissive_rune`) recessed inside the east pier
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
  drawDentilCornice,
  drawFlutedColumn,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishAqueductHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  sculptRomanesqueArch,
  tintHeight,
} from './aqueduct_helpers.js';

export const entryId = 'run_canyon_buried_colonnade_archway';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.7; // 34 vox unobstructed (X = 68..101)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox clear height (Y = 8..57)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'tile',
  'brass',
  'iron',
  'timber',
  'foliage',
  'silk',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawWeatheredBanner(g, cx, topY, faceZ, halfW, height, fabricFn, trimFn) {
  const rodZ = faceZ + 2;
  fillBox(g, cx - halfW - 1, topY, rodZ, cx + halfW + 1, topY + 1, rodZ, trimFn, 'brass');
  fillBox(g, cx - halfW + 1, topY, faceZ, cx - halfW + 1, topY + 1, rodZ, trimFn, 'brass');
  fillBox(g, cx + halfW - 1, topY, faceZ, cx + halfW - 1, topY + 1, rodZ, trimFn, 'brass');
  for (let dy = 0; dy < height; dy += 1) {
    const y = topY - 1 - dy;
    const t = dy / Math.max(1, height - 1);
    const curW = t > 0.72 ? Math.max(1, Math.round(halfW * (1.0 - (t - 0.72) * 1.4))) : halfW;
    for (let dx = -curW; dx <= curW; dx += 1) {
      if (t > 0.65 && Math.abs(dx) < (t - 0.65) * halfW * 1.6) continue;
      const isTrim = Math.abs(dx) === curW || dy === 0;
      fillBox(g, cx + dx, y, rodZ - 1, cx + dx, y, rodZ, isTrim ? trimFn : fabricFn, isTrim ? 'brass' : 'silk');
    }
  }
}

function buildGrid() {
  // Occupied target: X = 4..163 (160 = 8.00m), Y = 0..141 (142 = 7.10m), Z = 4..119 (116 = 5.80m)
  const g = new VoxelCraftGrid(168, 148, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 163;
  const zMin = 4;
  const zMax = 119;
  const cx = 84;
  const cz = 62;

  // Material painters (strictly valid paint() presets only)
  const mesaStoneFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xa45735,
      plane: 'xy',
      courseH: 6,
      blockW: 14,
      mortarHex: 0x67321d,
      variation: 0.09,
      seed: 8101,
    }),
    y, 0, 32, 0.78, 1.05
  );
  const ochreXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xdfb16b,
      plane: 'xy',
      courseH: 7,
      blockW: 14,
      mortarHex: 0x9b6d3c,
      variation: 0.08,
      seed: 8111,
    }),
    y, 6, 138, 0.85, 1.06
  );
  const ochreZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xd4a45f,
      plane: 'zy',
      courseH: 7,
      blockW: 12,
      mortarHex: 0x8e6334,
      variation: 0.08,
      seed: 8117,
    }),
    y, 6, 138, 0.85, 1.05
  );
  const ochreXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd3a562,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x8c6233,
    variation: 0.08,
    seed: 8123,
  });
  const sandFn = (x, y, z) => {
    const ripple = 0.5 + 0.5 * Math.sin(x * 0.14 + z * 0.22 + Math.sin(z * 0.07) * 1.4);
    return lerpColorHex(0xc99658, 0xebd09a, ripple * 0.72 + hash3(x >> 2, y >> 1, z >> 2, 8147) * 0.28);
  };
  const terracottaFn = paint('tile', 0xb65436, { plane: 'xy', variance: 0.08 });
  const bronzeFn = paint('metal', 0xbe8d42, { variance: 0.09 });
  const verdigrisBronzeFn = makeToneNoise(0x7c8f78, 0xa29050, 8161, 2);
  const ironFn = paint('metal', 0x4b4744, { variance: 0.07 });
  const timberFn = paint('timber', 0x765839, { plane: 'xy', variance: 0.08 });
  const scrubFn = makeToneNoise(0x647942, 0x899a56, 8167, 1);
  const bannerRedFn = paint('silk', 0x9b3e2e, { variance: 0.08 });
  const runeAmberFn = (x, y, z) => {
    const pulse = 0.5 + 0.5 * Math.sin(x * 0.26 + y * 0.21 + z * 0.18);
    return lerpColorHex(0xea8b24, 0xffe48b, pulse * 0.7 + hash3(x >> 1, y >> 1, z >> 1, 8171) * 0.3);
  };

  // 1. Rolling wind-carved desert dunes burying the western colonnade flank deeper than the east
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 79;
      const dz = (z - cz) / 57;
      const edge = 1.0 + Math.sin(x * 0.08) * 0.05 + Math.cos(z * 0.1) * 0.05;
      const dist = Math.hypot(dx, dz);
      if (dist > edge) continue;

      const inPassage = x >= 66 && x <= 103 && z >= 8 && z <= 116;
      // High sweeping dune ridge climbing west wing (X < 62 -> up to Y = 30!)
      const westDune = Math.max(0, (66 - x) / 60);
      const wave = Math.sin(z * 0.08 + x * 0.04) * 4.5 + Math.cos(x * 0.06 - z * 0.05) * 3.0;
      let h = 4 + Math.round(westDune * westDune * 24 + Math.max(0, wave) * (1.0 - dist * 0.4));
      // Small secondary drift against far-east flank
      if (x > 122) h += Math.round(((x - 122) / 40) * 9);
      if (inPassage) {
        h = (z <= 12 || z >= 112) ? 1 : (z <= 20 || z >= 104) ? 4 : 7;
      }
      h = Math.max(1, Math.min(34, h));

      for (let y = 0; y <= h; y += 1) {
        if (inPassage && y === h) {
          const isDrift = hash2(x >> 2, z >> 2, 8179) > 0.56;
          g.set(x, y, z, isDrift ? sandFn(x, y, z) : ochreXZ(x, y, z), isDrift ? 'sand' : 'ashlar');
        } else if (y >= h - 7 && !inPassage) {
          g.set(x, y, z, sandFn(x, y, z), 'sand');
        } else if (y >= 4 && dist > 0.88 && !inPassage) {
          g.set(x, y, z, sandFn(x, y, z), 'sand');
        } else {
          g.set(x, y, z, mesaStoneFn(x, y, z), 'stone');
        }
      }
    }
  }

  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mesaStoneFn, 'stone');

  // Paved imperial threshold peeking cleanly under wind-blown sand inside archway
  fillBox(g, cx - 26, 0, 24, cx + 26, 7, 100, ochreXZ, 'ashlar');
  fillBox(g, cx - 1, 7, 26, cx + 1, 7, 98, bronzeFn, 'brass');

  // 2. Monumental Central Imperial Triumphal Archway Piers (X = 48..67 and X = 102..121, Z = 44..80)
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? 48 : 102;
    const px1 = side < 0 ? 67 : 121;
    fillBox(g, px0 - 2, 0, 42, px1 + 2, 14, 82, mesaStoneFn, 'stone');
    fillBox(g, px0, 15, 44, px1, 73, 80, ochreXY, 'ashlar');
    // Terracotta recessed belt bands around piers
    fillBox(g, px0 - 1, 30, 43, px1 + 1, 33, 81, terracottaFn, 'tile');
    fillBox(g, px0 - 1, 56, 43, px1 + 1, 59, 81, terracottaFn, 'tile');
    // Molded impost capitals at springline
    fillBox(g, px0 - 2, 39, 42, px1 + 2, 42, 82, ochreXZ, 'ashlar');
    // Engaged fluted capital columns flanking BOTH front (+Z) and back (-Z) faces
    const colX = side < 0 ? 55 : 114;
    drawFlutedColumn(g, colX, 82, 8, 72, 4.0, ochreXY, bronzeFn, 'ashlar', 'brass', 8, false, 8209 + side);
    drawFlutedColumn(g, colX, 42, 8, 72, 4.0, ochreXY, bronzeFn, 'ashlar', 'brass', 8, false, 8219 + side);
  }

  // Amber-glowing ancient waypoint lantern niche recessed cleanly inside East front pier (X = 107..113)
  clearRect(g, 106, 18, 75, 114, 38, 84);
  fillBox(g, 105, 17, 74, 115, 19, 81, ochreXZ, 'ashlar');
  fillBox(g, 105, 39, 74, 115, 41, 81, bronzeFn, 'brass');
  fillBox(g, 108, 20, 77, 112, 33, 80, runeAmberFn, 'emissive_rune');
  // Iron lantern cage mullions framing glowing amber waypoint beacon
  fillBox(g, 107, 19, 80, 107, 38, 81, ironFn, 'iron');
  fillBox(g, 113, 19, 80, 113, 38, 81, ironFn, 'iron');
  fillBox(g, 107, 26, 80, 113, 27, 81, ironFn, 'iron');
  fillBox(g, 107, 34, 80, 113, 35, 81, bronzeFn, 'brass');
  // Secondary matching smaller glowing waypoint niche on West front pier inner cheek (seated firmly on stone sill!)
  clearRect(g, 56, 22, 76, 61, 34, 84);
  fillBox(g, 56, 21, 75, 61, 22, 81, bronzeFn, 'brass');
  fillBox(g, 57, 23, 76, 60, 32, 79, runeAmberFn, 'emissive_rune');
  fillBox(g, 56, 32, 76, 61, 33, 81, bronzeFn, 'brass');

  // 3. Central Triumphal Arch Vault (cx = 84.5 -> 85, innerR = 17 -> clear X = 68..101 = 1.70m!)
  sculptRomanesqueArch(g, 85, 41, 44, 80, 17, 73, {
    stoneFn: ochreXY,
    voussoirFn: (x, y, z) => paint('ashlar', 0xe8c483, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.06 })(x, y, z),
    keystoneFn: bronzeFn,
    matKey: 'ashlar',
    voussoirMat: 'ashlar',
    keystoneMat: 'brass',
    ringThick: 5,
    reliefOut: 2,
    voussoirCount: 11,
    coffer: true,
  });

  // 4. Lower Dentil Cornice, Weathered Bronze Relief Frieze & Upper Cornice (Y = 74..96)
  drawDentilCornice(g, 46, 123, 74, 42, 82, ochreXZ, ochreXY, 'ashlar', 'ashlar', 2);
  // Entablature frieze core
  fillBox(g, 48, 78, 44, 121, 91, 80, ochreXY, 'ashlar');
  // Terracotta background band + proud weathered bronze relief sunburst & desert fretwork!
  fillBox(g, 50, 80, 43, 119, 89, 44, terracottaFn, 'tile');
  fillBox(g, 50, 80, 80, 119, 89, 81, terracottaFn, 'tile');
  for (let x = 52; x <= 116; x += 1) {
    const isPillar = ((x - 52) % 12 <= 1);
    const isChevron = (Math.floor(x / 4) % 2 === 0);
    for (let y = 80; y <= 89; y += 1) {
      const distSun = Math.hypot(x - 85, y - 84.5);
      const isSunRing = distSun >= 3.2 && distSun <= 5.6;
      const putRelief = isPillar || isSunRing || (y === 81 || y === 88) || (isChevron && Math.abs(y - 84.5) < 2.2);
      if (putRelief) {
        const useVerdigris = !isSunRing && hash3(x >> 2, y >> 2, 82, 8231) > 0.78;
        const cFn = useVerdigris ? verdigrisBronzeFn : bronzeFn;
        g.set(x, y, 81, cFn(x, y, 81), 'brass');
        g.set(x, y, 43, cFn(x, y, 43), 'brass');
      }
    }
  }
  drawDentilCornice(g, 46, 123, 92, 42, 82, ochreXZ, verdigrisBronzeFn, 'ashlar', 'brass', 3);

  // 5. Half-Buried Flanking Wing Colonnades (West sunk deep in dune, East weathered & broken)
  // West Wing (2 fluted columns sunk in towering dune + surviving lintel bridging inner column to main arch!)
  drawFlutedColumn(g, 30, 62, 18, 72, 4.4, ochreXY, bronzeFn, 'ashlar', 'brass', 8, false, 8237);
  drawFlutedColumn(g, 14, 62, 12, 58, 4.4, ochreXY, bronzeFn, 'ashlar', 'brass', 8, true, 8243);
  // Surviving lintel architrave bridging West inner column (X = 30) to Main Arch Pier (X = 48)
  fillBox(g, 25, 73, 56, 49, 82, 68, ochreZY, 'ashlar');
  fillBox(g, 26, 75, 55, 48, 79, 69, bronzeFn, 'brass');
  drawDentilCornice(g, 24, 48, 83, 55, 69, ochreXZ, ochreXY, 'ashlar', 'ashlar', 2);

  // East Wing (2 fluted columns on lower mesa bedrock + jagged cantilevered entablature stub)
  drawFlutedColumn(g, 138, 62, 4, 72, 4.4, ochreXY, bronzeFn, 'ashlar', 'brass', 8, false, 8263);
  drawFlutedColumn(g, 152, 62, 4, 46, 4.2, ochreXY, bronzeFn, 'ashlar', 'brass', 8, true, 8269);
  fillBox(g, 120, 73, 56, 144, 82, 68, ochreZY, 'ashlar');
  fillBox(g, 121, 75, 55, 140, 79, 69, terracottaFn, 'tile');
  fillBox(g, 121, 83, 55, 135, 86, 69, bronzeFn, 'brass');
  // Jagged sand-sculpted fallen column drum buried in east dune
  fillCylinder(g, 148, 86, 0, 12, 4.3, ochreXY, 'ashlar');
  fillEllipsoid(g, 148, 12, 86, 3.8, 1.5, 3.8, sandFn, 'sand');

  // 6. Shattered Asymmetric Imperial Attic Crown (Y = 96..141, exact even-aligned Y = 141!)
  for (let y = 96; y <= 141; y += 1) {
    for (let x = 52; x <= 117; x += 1) {
      // Stepped classical attic peak centered near X = 80, eroded jaggedly on far east edge
      const distCenter = Math.abs(x - 82);
      let maxY = 120;
      if (distCenter < 20) maxY = 135 - Math.round(distCenter * 0.45);
      if (distCenter < 9) maxY = 141;
      // Dramatic diagonal ruin fracture shearing off the east attic corner
      if (x > 96) maxY -= Math.round((x - 96) * 0.95);
      if (x < 58) maxY -= Math.round((58 - x) * 0.65);
      maxY += Math.round((hash2(x >> 2, 19, 8273) - 0.5) * 4);
      if (y > maxY) continue;
      for (let z = 47; z <= 77; z += 1) {
        const isEdge = z <= 48 || z >= 76;
        const isMedallion = isEdge && Math.hypot(x - 84, y - 114) <= 9.5;
        const isSunCore = isEdge && Math.hypot(x - 84, y - 114) <= 4.0;
        const col = isSunCore ? runeAmberFn : isMedallion ? bronzeFn : (y > maxY - 3 ? ochreXZ : ochreXY);
        const mat = isSunCore ? 'emissive_rune' : isMedallion ? 'brass' : 'ashlar';
        g.set(x, y, z, col(x, y, z), mat);
      }
    }
  }
  // Ensure clean even-aligned 4x2x4 top cap block at Y = 140..141 for 0.00% LOD1 drift
  fillBox(g, 80, 138, 59, 87, 141, 65, bronzeFn, 'brass');
  fillBox(g, 82, 136, 57, 85, 141, 67, ochreXY, 'ashlar');
  // Small drifting sand cap nestled in flat upper ledges
  fillEllipsoid(g, 60, 97, 68, 8, 2.2, 7, sandFn, 'sand');
  fillEllipsoid(g, 114, 97, 56, 7, 2.0, 6, sandFn, 'sand');

  // 7. Storytelling props: Sultanate banner hanging cleanly from East wing colonnade lintel, timber sign-post, desert scrub
  drawWeatheredBanner(g, 129, 72, 68, 4, 24, bannerRedFn, bronzeFn);
  // Half-buried timber expedition post + iron bracket grounded firmly to y = 0 inside dune
  drawLine6(g, 42, 0, 94, 44, 34, 94, timberFn, 'timber', 1.2);
  drawBeam6(g, 44, 28, 93, 52, 28, 94, timberFn, 'timber', 0, 2, 1);
  // Desert canyon scrub bushes tucked inside sheltered stone angles
  for (const [bx, bz, bh] of [[126, 88, 7], [150, 42, 6], [24, 96, 22], [116, 24, 8]]) {
    const baseY = bx < 40 ? 18 : 4;
    fillCylinder(g, bx, bz, 0, baseY + 2, 2.5, mesaStoneFn, 'stone');
    fillEllipsoid(g, bx, baseY + 4, bz, 5.5, 3.2, 5.5, scrubFn, 'foliage');
    if (bh > 10) fillEllipsoid(g, bx + 2, baseY + 6, bz - 1, 3.5, 2.5, 3.5, scrubFn, 'foliage');
  }

  // 8. Re-clear strictly unobstructed >= 1.70m sand-swept archway corridor:
  // Full rectangular passage below springline (Y = 8..41), TRUE round triumphal arch curve above (Y = 41..58)!
  clearRect(g, 68, 8, 10, 101, 41, 116);
  for (let y = 41; y <= 59; y += 1) {
    const dy = y - 41;
    for (let x = 68; x <= 101; x += 1) {
      if (Math.hypot(x - 85, dy) < 16.85) {
        g.clearBox(x, y, 10, x, y, 116);
      }
    }
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_arch_passage`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_east_forecourt`,
      minX: 1.0,
      maxX: 3.1,
      minZ: -1.6,
      maxZ: 1.8,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_west_dune_slope`,
      minX: -3.2,
      maxX: -1.2,
      minZ: -1.6,
      maxZ: 1.6,
      topY: 1.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0.2, y: 0.98, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_colonnade_apron`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -2.8,
      maxZ: -1.8,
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
  name: '赤峡沙埋凯旋柱廊拱门',
  nameEn: 'Canyon Buried Colonnade Archway',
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
