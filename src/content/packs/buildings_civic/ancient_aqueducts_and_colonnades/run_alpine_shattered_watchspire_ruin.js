/**
 * @file src/content/packs/buildings_civic/ancient_aqueducts_and_colonnades/run_alpine_shattered_watchspire_ruin.js
 * Alpine Shattered Watchspire Ruin (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 7.50m H x 6.80m D -> 136 x 150 x 136 vox):
 * - Half-collapsed octagonal dark-granite mountain watchtower rising from craggy bedrock
 *   and wind-swept snowdrifts
 * - Dramatic sheared east/southeast wall revealing the fractured spiral interior staircase
 *   climbing cleanly around a stone newel column past snowdrifts to the broken parapet
 * - Honest unobstructed entryway passage (`>= 1.60m` W x `2.10m` H, X = 56..87, Y = 8..49)
 * - Hanging 2-vox-base icicles along overhanging lintels, broken stair edges & machicolations
 * - Faintly glowing frost-blue signal brazier (`emissive_rune`) on the intact NW crenellated parapet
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
  drawIcicle,
  drawLine6,
  drawRuneBrazier,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishAqueductHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
  tintHeight,
} from './aqueduct_helpers.js';

export const entryId = 'run_alpine_shattered_watchspire_ruin';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (X = 56..87)
export const DOOR_CLEAR_HEIGHT_M = 2.1; // 42 vox clear height (Y = 8..49)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'snow',
  'ice',
  'timber',
  'iron',
  'forged_metal',
  'brass',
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

  // Material painters (strictly valid paint() presets only)
  const cragFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x454c56,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x262b33,
      variation: 0.09,
      seed: 9103,
    }),
    y, 0, 32, 0.78, 1.06
  );
  const graniteXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x5d6470,
      plane: 'xy',
      courseH: 7,
      blockW: 13,
      mortarHex: 0x323740,
      variation: 0.08,
      seed: 9109,
    }),
    y, 6, 136, 0.82, 1.08
  );
  const graniteXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x676f7c,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x343a44,
    variation: 0.08,
    seed: 9127,
  });
  const slateTrimFn = paint('tile', 0x3d444e, { plane: 'xy', variance: 0.07 });
  const snowFn = makeToneNoise(0xd8e4f0, 0xf2f7fc, 9133, 2);
  const iceFn = (x, y, z) => lerpColorHex(0x88c8ec, 0xcbeafa, 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.2));
  const timberFn = paint('timber', 0x594230, { plane: 'xy', variance: 0.08 });
  const ironFn = paint('metal', 0x3f4348, { variance: 0.07 });
  const forgedFn = paint('metal', 0x2f333a, { variance: 0.07 });
  const brassFn = paint('metal', 0xa6894b, { variance: 0.08 });
  const frostRuneFn = (x, y, z) => {
    const pulse = 0.5 + 0.5 * Math.sin(x * 0.28 + y * 0.24 + z * 0.19);
    return lerpColorHex(0x46b8ff, 0xc4f2ff, pulse * 0.72 + hash3(x >> 1, y >> 1, z >> 1, 9151) * 0.28);
  };

  // 1. Craggy dark-granite alpine ridge plinth & wind-swept snowdrifts
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 67;
      const dz = (z - cz) / 67;
      const edge = 1.0 + Math.sin(x * 0.09) * 0.06 + Math.cos(z * 0.1) * 0.06;
      const dist = Math.hypot(dx, dz);
      if (dist > edge) continue;

      const inEntry = Math.abs(x - cx) <= 20 && z >= 82 && z <= 139;
      // Deeper snowdrifts banked against windward -X/-Z tower wall
      const driftBias = Math.max(0, (cx - x) / 60 + (cz - z) / 80) * 9.0;
      let h = 4 + Math.round((1.0 - dist / edge) * 6 + driftBias * (1.0 - dist * 0.4));
      if (inEntry) {
        h = z >= 132 ? 1 : z >= 122 ? 4 : 7;
      }
      h = Math.max(1, Math.min(20, h));

      for (let y = 0; y <= h; y += 1) {
        if (inEntry && y >= h - 1) {
          g.set(x, y, z, graniteXZ(x, y, z), 'ashlar');
        } else if (y >= h - 2 && !inEntry) {
          const driftWave = Math.sin(x * 0.14 + z * 0.11) * 0.5 + Math.cos(z * 0.17 - x * 0.08) * 0.5;
          const bareRock = dist > 0.85 && driftWave < 0.05;
          g.set(x, y, z, bareRock ? cragFn(x, y, z) : snowFn(x, y, z), bareRock ? 'stone' : 'snow');
        } else {
          g.set(x, y, z, cragFn(x, y, z), 'stone');
        }
      }
    }
  }

  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cragFn, 'stone');

  // Interior tower stone floor slab (Y = 0..7)
  fillOctPrism(g, cx, cz, 0, 7, 30, graniteXZ, 'ashlar');

  // 2. Half-Collapsed Octagonal Dark-Granite Watchtower (rOut = 32, rIn = 23, heavy battered plinth)
  const rOut = 32;
  const rIn = 23;
  const rPlinth = 36;
  const wallMaxY = (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const ang = Math.atan2(dz, dx); // +X = 0, +Z = +PI/2 (front), -X = PI, -Z = -PI/2 (back)
    // Intact tall NW/N/W walls (reach Y = 122..130); sheared SE/E facade drops steeply to Y = 34..42!
    let top = 124;
    // Shear open east-southeast quadrant cleanly so spiral staircase & interior read in 3/4 establishing shot
    if (dx > -4 && dz > -16) {
      const openness = Math.max(0, (dx + 4) / 36) * 0.72 + Math.max(0, (dz + 16) / 48) * 0.48;
      top = Math.round(122 - openness * 88);
    }
    // Raise NW parapet corner slightly to cradle the frost-blue watchfire brazier turret
    if (dx <= -8 && dz <= -4) top = 126;
    // Stepped jagged stone break jitter along collapse edge
    if (top < 118 && top > 20) {
      top += Math.round(Math.sin(ang * 9.0) * 5.0 + (hash2(x >> 2, z >> 2, 9161) - 0.5) * 6.0);
    }
    return Math.max(18, Math.min(128, top));
  };

  for (let y = 8; y <= 134; y += 1) {
    const isBattered = y <= 24;
    const curROut = isBattered ? rPlinth - Math.floor((y - 8) / 4) : rOut;
    const ir = Math.ceil(curROut + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dOut = octNorm(dx, dz, curROut);
        const dIn = octNorm(dx, dz, rIn);
        if (dOut > 1.0 || dIn < 1.0) continue;
        const px = cx + dx;
        const pz = cz + dz;
        const top = wallMaxY(px, pz);
        if (y > top) continue;

        // Crenellated merlons + machicolation corbels along surviving upper parapet (y >= 119)
        if (y >= 120) {
          const ang = Math.atan2(dz, dx);
          const isMerlon = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0;
          if (y >= 125 && !isMerlon) continue;
          if (y === 120 || y === 121) {
            if (dOut < 0.90) continue;
          }
        }

        // Narrow recessed arrow-slit embrasures on tall intact outer walls
        const isSlitW = (Math.abs(dz) <= 1 && dx < -22 && ((y >= 46 && y <= 58) || (y >= 82 && y <= 94)));
        const isSlitN = (Math.abs(dx) <= 1 && dz < -22 && ((y >= 54 && y <= 66) || (y >= 88 && y <= 100)));
        if (isSlitW || isSlitN) continue;

        const isBand = y === 24 || y === 68 || y === 116;
        // Place snow strictly on exposed horizontal top ledges (never painting vertical sheared stone white!)
        const isCapSnow = y === top && (top >= 122 || (y % 4 === 0 && hash2(px >> 2, pz >> 2, 9173) > 0.35));
        const col = isCapSnow ? snowFn : isBand ? slateTrimFn : (isBattered ? cragFn : graniteXY);
        const mat = isCapSnow ? 'snow' : isBand ? 'tile' : (isBattered ? 'stone' : 'ashlar');
        g.set(px, y, pz, col(px, y, pz), mat);
      }
    }
  }

  // Projecting stone machicolation corbels beneath intact upper parapet ring (Y = 114..120)
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 32.5);
    const rz = Math.round(cz + Math.sin(ang) * 32.5);
    if (wallMaxY(rx, rz) < 118) continue;
    fillBox(g, rx - 1, 114, rz - 1, rx + 1, 119, rz + 1, cragFn, 'stone');
    fillBox(g, rx - 2, 118, rz - 2, rx + 2, 121, rz + 2, slateTrimFn, 'tile');
  }
  // Iron reinforcement anchor straps on outer tall west/north walls
  fillBox(g, cx - 33, 52, cz - 8, cx - 32, 54, cz + 8, ironFn, 'iron');
  fillBox(g, cx - 8, 74, cz - 33, cx + 8, 76, cz - 32, ironFn, 'iron');

  // 3. Intact NW Parapet Platform Deck & Raised Turret Brazier Cradle (Y = 112..149)
  for (let dz = -28; dz <= 6; dz += 1) {
    for (let dx = -28; dx <= 6; dx += 1) {
      if (octNorm(dx, dz, 28) > 1.0) continue;
      // Keep open half-crescent balcony floor anchored firmly into intact NW/N/W walls
      if (dx > -2 && dz > -2) continue;
      fillBox(g, cx + dx, 112, cz + dz, cx + dx, 115, cz + dz, graniteXZ, 'ashlar');
      if (dx < -16 || dz < -16) {
        if (hash2((cx + dx) >> 1, (cz + dz) >> 1, 9181) > 0.48) {
          g.set(cx + dx, 116, cz + dz, snowFn(cx + dx, 116, cz + dz), 'snow');
        }
      }
    }
  }
  // Thick supporting timber rafters braced beneath NW parapet deck into granite wall
  drawBeam6(g, cx - 24, 108, cz - 10, cx - 4, 111, cz - 10, timberFn, 'timber', 1, 2, 1);
  drawBeam6(g, cx - 10, 108, cz - 24, cx - 10, 111, cz - 4, timberFn, 'timber', 1, 2, 1);
  // Broken weathered pine floor-joist stubs jutting into collapsed open east side
  drawBeam6(g, cx - 24, 67, cz + 6, cx - 10, 67, cz + 6, timberFn, 'timber', 1, 1, 1);
  drawBeam6(g, cx - 24, 67, cz - 6, cx - 6, 67, cz - 6, timberFn, 'timber', 1, 1, 1);

  // Faintly Glowing Frost-Blue Signal Brazier perched on intact NW corner deck (reaches exact even-aligned Y = 149!)
  fillOctPrism(g, cx - 14, cz - 14, 116, 128, 7.5, cragFn, 'stone');
  fillOctPrism(g, cx - 14, cz - 14, 129, 130, 8.2, slateTrimFn, 'tile');
  fillBox(g, cx - 18, 129, cz - 18, cx - 10, 131, cz - 10, snowFn, 'snow');
  drawRuneBrazier(g, cx - 14, 131, cz - 14, forgedFn, 'forged_metal', frostRuneFn, 3.6);
  // Ensure exact even-aligned top flame cluster at Y = 148..149 for 0.00% LOD1 drift
  fillBox(g, cx - 16, 146, cz - 16, cx - 13, 149, cz - 13, frostRuneFn, 'emissive_rune');
  fillBox(g, cx - 15, 131, cz - 15, cx - 13, 134, cz - 13, brassFn, 'brass');

  // 4. Rugged Central Stone Newel Column + Fractured Interior Spiral Staircase
  // Solid octagonal newel rising from ground (y=0) cleanly up through parapet deck (Y = 115)
  fillCylinder(g, cx, cz, 0, 108, 5.2, cragFn, 'stone');
  fillCylinder(g, cx, cz, 109, 115, 4.4, graniteXY, 'ashlar');
  fillBox(g, cx - 3, 116, cz - 3, cx + 2, 118, cz + 2, snowFn, 'snow');

  // Spiral steps winding counterclockwise upward from bottom right (Y = 8) to NW parapet (Y = 112)
  const stepCount = 26;
  for (let i = 0; i < stepCount; i += 1) {
    const stepY = 8 + i * 4;
    // Skip 2 broken mid-upper steps on open east side for dramatic ruined gap feel
    if (i === 17) continue;
    const ang0 = Math.PI * 0.15 - i * 0.25;
    const ang1 = ang0 + 0.34;
    const isSnowy = i >= 12 || i % 4 === 0;
    for (let r = 5; r <= 20; r += 1) {
      for (let s = 0; s <= 12; s += 1) {
        const ang = ang0 + (ang1 - ang0) * (s / 12);
        const px = Math.round(cx + Math.cos(ang) * r);
        const pz = Math.round(cz + Math.sin(ang) * r);
        // Solid cantilevered 4-vox tread block firmly bonded to central newel
        fillBox(g, px, stepY - 2, pz, px, stepY, pz, r > 17 ? timberFn : graniteXZ, r > 17 ? 'timber' : 'ashlar');
        if (isSnowy && r > 9 && hash2(px >> 1, pz >> 1, 9199 + i) > 0.55) {
          g.set(px, stepY + 1, pz, snowFn(px, stepY + 1, pz), 'snow');
        }
      }
    }
    // Small iron handrail post on intact inner turn steps
    if (i < 16 && i % 2 === 0) {
      const hx = Math.round(cx + Math.cos(ang0 + 0.16) * 19);
      const hz = Math.round(cz + Math.sin(ang0 + 0.16) * 19);
      fillBox(g, hx, stepY, hz, hx, stepY + 5, hz, ironFn, 'iron');
    }
  }
  // Sturdy solid stone brace connecting top step cleanly to NW parapet deck
  fillBox(g, cx - 18, 108, cz - 14, cx - 2, 113, cz - 2, graniteXZ, 'ashlar');

  // 5. Crisp hanging icicles along broken parapet overhangs, doorway lintel & stair lips
  const icicleSites = [
    [cx - 28, 118, cz - 14, 14], [cx - 22, 118, cz - 24, 16], [cx - 10, 118, cz - 30, 12],
    [cx + 6, 118, cz - 30, 15], [cx - 32, 118, cz + 2, 13], [cx - 28, 118, cz + 14, 11],
    [cx - 20, 111, cz - 8, 12], [cx - 8, 111, cz - 18, 10],
    [cx + 12, 50, cz + 31, 9], [cx - 10, 50, cz + 31, 10],
  ];
  for (const [ix, iy, iz, ilen] of icicleSites) {
    drawIcicle(g, ix, iy, iz, ilen, iceFn);
  }

  // 6. Fallen dark-granite crenellation rubble & frost drifts in SE snowbanks (grounded y = 0!)
  fillBox(g, cx + 32, 0, cz + 16, cx + 48, 14, cz + 32, cragFn, 'stone');
  fillBox(g, cx + 34, 12, cz + 18, cx + 46, 15, cz + 30, slateTrimFn, 'tile');
  fillEllipsoid(g, cx + 40, 16, cz + 24, 7, 3, 6, snowFn, 'snow');

  fillBox(g, cx + 38, 0, cz - 14, cx + 52, 10, cz + 2, graniteXY, 'ashlar');
  fillEllipsoid(g, cx + 44, 11, cz - 6, 6, 2.5, 6, snowFn, 'snow');

  // Sloped wind-banked snowdrift hugging smoothly from NW/N tower base down into crag plinth
  for (let z = cz - 54; z <= cz + 6; z += 1) {
    for (let x = cx - 54; x <= cx + 8; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dOct = octNorm(dx, dz, 32);
      if (dOct < 0.98) continue;
      const dBack = Math.hypot((dx + 24) / 30, (dz + 24) / 30);
      if (dBack > 1.0) continue;
      const slopeH = Math.round((1.0 - dBack) * 20 * Math.max(0, 1.0 - (dOct - 1.0) * 1.35));
      if (slopeH < 6) continue;
      const driftCap = Math.min(26, slopeH + Math.round(Math.sin(x * 0.14 - z * 0.12) * 2.0));
      for (let y = 5; y <= driftCap; y += 1) {
        g.set(x, y, z, snowFn(x, y, z), 'snow');
      }
    }
  }
  // Small ground-level alpine watch-lantern stub beside front path
  fillBox(g, cx - 22, 0, cz + 42, cx - 18, 18, cz + 46, cragFn, 'stone');
  fillBox(g, cx - 21, 19, cz + 43, cx - 19, 24, cz + 45, frostRuneFn, 'emissive_rune');
  fillBox(g, cx - 22, 25, cz + 42, cx - 18, 26, cz + 46, forgedFn, 'forged_metal');

  // 7. Carve honest unobstructed rounded entry archway on +Z wall (X = 56..87 = 1.60m, Y = 8..42 rect + arch to 54!)
  clearRect(g, 56, 8, 86, 87, 42, 139);
  for (let x = 54; x <= 89; x += 1) {
    const dx = x - 71.5;
    if (Math.abs(dx) <= 18) {
      const archY = Math.round(42 + Math.sqrt(Math.max(0, 18 * 18 - dx * dx)) * 0.65);
      fillBox(g, x, archY, 100, x, archY + 3, 106, slateTrimFn, 'tile');
      clearRect(g, x, 42, 86, x, archY - 1, 139);
    }
  }
  // Small ice stalactite hanging strictly clear of portal rectangle (Y >= 49)
  drawIcicle(g, 71, 53, 103, 4, iceFn);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_threshold`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.0,
      maxZ: 3.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_interior_floor`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.0,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_mid_stair_landing`,
      minX: -1.1,
      maxX: -0.3,
      minZ: -0.6,
      maxZ: 0.6,
      topY: 2.8,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_nw_parapet_deck`,
      minX: -1.35,
      maxX: -0.1,
      minZ: -1.35,
      maxZ: -0.1,
      topY: 5.8,
      bottomY: 5.6,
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
  name: '雪脊残塔烽火台遗迹',
  nameEn: 'Alpine Shattered Watchspire Ruin',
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
