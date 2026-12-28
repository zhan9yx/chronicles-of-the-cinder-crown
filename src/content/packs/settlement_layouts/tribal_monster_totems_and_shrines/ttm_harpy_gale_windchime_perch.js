/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/ttm_harpy_gale_windchime_perch.js
 * Harpy Gale Windchime Perch (`alpine_snowpeak` / `snow_divide`, alpine harpy camp totem).
 *
 * Sculpted at VS = 0.05m (3.80m wide x 5.80m tall x 3.80m deep):
 * - Alpine slate talus ledge dusted with sculpted wind-drifted `snow` & jutting `ice` shards
 * - Dramatic wind-sculpted curving cliff rock spire pierced by a hollowed gale-arch wind-eye
 *   so light passes visibly through the silhouette from front & back!
 * - Wide projecting weathered driftwood perch spars lashed onto the upper shoulders
 * - Draped braided rawhide leather catenary cords (`fur`, 6-connected >= 2 vox!) suspending
 *   6 graduated carved pale ivory wind-flutes (`plaster`) ringed in hammered `brass`
 * - Sweeping crimson-and-ivory raptor feather streamers (`feather`) rippling in the alpine gale
 * - Woven driftwood-and-reed aerie nest crown ringed by 6 frost-crystal `ice` horns cradling
 *   a monumental pale-cyan storm-gem prism (`emissive_rune`, even 2x2 aligned, 5.80m apex!)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawTaperedCurve6,
  drawTaperedCylinder,
  drawThickPennant,
  finalizeTotemHandle,
  hash2,
  lerpColorHex,
  pinGroundAnchorsEven,
  shadeColorHex,
  stampEvenEmissiveBlock,
} from './totem_helpers.js';

export const entryId = 'ttm_harpy_gale_windchime_perch';
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const FACTION = 'harpy';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'snow',
  'ice',
  'timber',
  'thatch',
  'fur',
  'plaster',
  'feather',
  'brass',
  'emissive_rune',
]);

function drawWindFlute(g, fx, topY, fz, cordLen, fluteLen, leatherFn, ivoryFn, brassFn, featherFn) {
  // Thick 2-vox braided cord connecting flute cleanly into spar/cord above (0 pruned at LOD1!)
  drawBeam6(g, fx, topY, fz, fx, topY - cordLen, fz, leatherFn, 'fur', 1, 0, 1);
  const fTop = topY - cordLen;
  const fBot = fTop - fluteLen;
  // Carved pale ivory wind-flute cylinder (2x2 core with brass collars & dark finger holes)
  drawBeam6(g, fx, fTop, fz, fx, fBot, fz, ivoryFn, 'plaster', 1, 0, 1);
  g.box(fx, fTop - 2, fz, fx + 1, fTop - 1, fz + 1, brassFn, 'brass');
  g.box(fx, fBot, fz, fx + 1, fBot + 1, fz + 1, brassFn, 'brass');
  if (fluteLen >= 9) {
    const mid = Math.round((fTop + fBot) * 0.5);
    g.box(fx, mid, fz, fx + 1, mid, fz + 1, 0x3b3540, 'stone');
  }
  // Short crimson tail feather charm fluttering straight off flute bottom
  g.box(fx, fBot - 4, fz, fx + 1, fBot - 1, fz + 1, featherFn, 'feather');
}

function buildGrid() {
  const dimX = 84;
  const dimY = 124;
  const dimZ = 84;
  const cx = 42;
  const cz = 42;
  // Exact even bounds: [4..79] (76 vox = 3.80m) x [0..115] (116 vox = 5.80m) x [4..79] (76 vox = 3.80m)
  const minX = 4;
  const maxX = 79;
  const minZ = 4;
  const maxZ = 79;
  const maxY = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const alpineSlate = (x, y, z) => {
    const warp = Math.sin(x * 0.1 + z * 0.08) * 1.9;
    const strata = Math.floor((y + warp) / 4) % 4;
    const cols = [0x4c5869, 0x627185, 0x3e4959, 0x738296];
    const micro = (hash2(x >> 1, z >> 1, 613 + strata) - 0.5) * 0.08;
    return shadeColorHex(cols[strata], 1 + micro);
  };
  const slateAshlar = paint('ashlar', 0x738296, { variance: 0.09, courseH: 5, blockW: 9, blockD: 9 });
  const snowPaint = (x, y, z) => {
    const drift = Math.sin(x * 0.18 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0xd4e2f2, 0xf2f7fc, drift);
  };
  const frostIce = paint('glaze', 0x6ab4d8, { variance: 0.14 });
  const driftwood = paint('timber', 0x7c6855, { variance: 0.11, plankW: 3, plankLen: 18 });
  const nestReed = paint('thatch', 0xa88f59, { variance: 0.1, courseH: 3, blockW: 5 });
  const braidedLeather = (x, y, z) => {
    const twist = (Math.floor(x + y + z) % 2 === 0) ? 1.08 : 0.85;
    return shadeColorHex(paint('fur', 0x5d3d28, { variance: 0.09 })(x, y, z), twist);
  };
  const ivoryFlute = (x, y, z) => {
    const ring = (y % 4 === 0) ? 0.94 : 1.02;
    return shadeColorHex(paint('plaster', 0xe6dcc8, { variance: 0.07 })(x, y, z), ring);
  };
  const crimsonFeather = (x, y, z, u = 0, v = 0) => {
    // Rich flowing crimson-to-ivory banded raptor plumage (zero noisy checkerboards!)
    const t = Math.sin(x * 0.14 + z * 0.16) * 0.5 + 0.5;
    if (v > 6 || t > 0.84) return 0xe8dfd0;
    if (t > 0.45) return 0xb8282b;
    return 0x8a1c24;
  };
  const brassCol = paint('metal', 0xc49c46, { variance: 0.09 });
  const stormCyanGlow = (x, y, z) => {
    const pulse = Math.sin(x * 0.45 + y * 0.42 - z * 0.4) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xe0ffff;
    if (pulse > 0.32) return 0x5cf2ff;
    return 0x1ea8e8;
  };

  // ---------------------------------------------------------------------------
  // 1. Snow-Dusted Alpine Slate Talus Base & Ice Prism Shards (y = 0..18)
  // ---------------------------------------------------------------------------
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 36, dz / 35);
      const crag = Math.sin(Math.atan2(dz, dx) * 5.0 + 0.3) * 0.08 + Math.cos(Math.atan2(dz, dx) * 8.0) * 0.04;
      if (nd > 1.0 + crag) continue;
      const h = Math.max(
        1,
        Math.round(13.5 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.35) + Math.sin(dx * 0.16) * Math.cos(dz * 0.15) * 1.6)
      );
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1 && nd > 0.3 && Math.sin(dx * 0.14 + dz * 0.14) > -0.1) {
          g.set(x, y, z, snowPaint(x, y, z), 'snow');
        } else {
          g.set(x, y, z, alpineSlate(x, y, z), 'stone');
        }
      }
    }
  }
  pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, alpineSlate, 'stone');

  // Jutting frost-ice crystal shards emerging around the talus pedestal
  for (const [ix, iz, tx, ty, tz, r0] of [
    [cx - 24, cz + 14, cx - 30, 24, cz + 19, 2.8],
    [cx + 25, cz - 12, cx + 31, 27, cz - 17, 3.0],
    [cx - 20, cz - 20, cx - 26, 22, cz - 26, 2.4],
    [cx + 20, cz + 18, cx + 25, 21, cz + 24, 2.5],
  ]) {
    drawTaperedCurve6(g, [[ix, 0, iz], [tx, ty, tz]], frostIce, 'ice', r0, 1.0, 14);
  }

  // ---------------------------------------------------------------------------
  // 2. Dramatic Pinched-Waist Hoodoo Alpine Spire Pierced by Tall Gale-Arch Eye
  // ---------------------------------------------------------------------------
  for (let y = 8; y <= 84; y += 1) {
    const t = (y - 8) / 76;
    const shiftX = Math.sin(t * Math.PI * 1.1) * 5.0;
    const shiftZ = Math.cos(t * Math.PI * 0.8) * 1.8;
    let baseR;
    if (y < 36) baseR = 21.0 - ((y - 8) / 28) * 9.5; // Wide craggy root tapering strongly
    else if (y < 60) baseR = 11.5 + Math.sin(((y - 36) / 24) * Math.PI * 0.5) * 3.0; // Dramatic narrow waist!
    else baseR = 14.5 + Math.pow((y - 60) / 24, 0.72) * 11.0; // Bold cantilevered mesa hoodoo cap!

    const ri = Math.ceil(baseR + 5);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ridge = Math.sin(ang * 4.0 + y * 0.05) * 2.4 + Math.cos(ang * 7.0 - y * 0.03) * 1.2;
        if (Math.hypot(dx * 0.9, dz * 1.2) > baseR + ridge) continue;
        // Tall sculpted lancet gale-arch wind-eye right through the pinched spire waist!
        const archD = Math.hypot(dx / 6.2, (y - 40) / 14.0);
        if (archD < 1.0 && Math.abs(dz) < 16) continue;
        const wx = Math.round(cx + shiftX + dx);
        const wz = Math.round(cz + shiftZ + dz);
        const isLedgeTop = (y >= 77 && Math.hypot(dx, dz) > baseR - 2.6);
        const isSnowCap = (y >= 78 && y <= 83 && Math.hypot(dx, dz) > baseR - 1.3 && dz > -8);
        if (isSnowCap) g.set(wx, y, wz, snowPaint(wx, y, wz), 'snow');
        else if (isLedgeTop) g.set(wx, y, wz, slateAshlar(wx, y, wz), 'ashlar');
        else g.set(wx, y, wz, alpineSlate(wx, y, wz), 'stone');
      }
    }
  }
  // Sculpted asymmetric sweeping cliff fin ribs anchoring spire dramatically
  drawTaperedCurve6(g, [[cx - 24, 0, cz + 4], [cx - 17, 22, cz + 2], [cx - 9, 48, cz]], alpineSlate, 'stone', 5.0, 2.4, 18);
  drawTaperedCurve6(g, [[cx + 23, 0, cz - 4], [cx + 19, 24, cz - 2], [cx + 13, 52, cz]], alpineSlate, 'stone', 4.6, 2.4, 18);

  // ---------------------------------------------------------------------------
  // 3. Projecting Driftwood Perch Spars, Braided Leather Cords & Ivory Wind-Flutes
  // ---------------------------------------------------------------------------
  // Wide twin curved driftwood spars lashed straight through upper rock shoulders (y = 70..75)
  drawTaperedCurve6(g, [[cx - 33, 66, cz - 2], [cx - 14, 71, cz], [cx + 3, 73, cz + 1]], driftwood, 'timber', 1.65, 2.2, 18);
  drawTaperedCurve6(g, [[cx + 33, 68, cz + 2], [cx + 15, 73, cz + 1], [cx + 2, 74, cz + 1]], driftwood, 'timber', 1.65, 2.2, 18);
  // Secondary diagonal lower perch strut anchoring both spars solidly to spire waist
  drawLine6(g, cx - 8, 56, cz, cx - 22, 68, cz - 1, driftwood, 'timber', 1.45);
  drawLine6(g, cx + 12, 56, cz, cx + 24, 70, cz + 1, driftwood, 'timber', 1.45);
  // Brass spar binding collars
  g.box(cx - 20, 67, cz - 3, cx - 17, 72, cz + 2, brassCol, 'brass');
  g.box(cx + 17, 69, cz - 2, cx + 20, 74, cz + 3, brassCol, 'brass');

  // Draped braided leather catenary cords looping gracefully beneath spars (6-connected thick!)
  drawTaperedCurve6(g, [[cx - 31, 66, cz - 2], [cx - 20, 56, cz + 2], [cx - 10, 68, cz + 3]], braidedLeather, 'fur', 1.15, 1.15, 18);
  drawTaperedCurve6(g, [[cx + 31, 68, cz + 2], [cx + 22, 58, cz + 4], [cx + 11, 70, cz + 3]], braidedLeather, 'fur', 1.15, 1.15, 18);
  // Sweeping leather cord wrapping down around gale-arch shoulder
  drawTaperedCurve6(g, [[cx - 16, 69, cz + 3], [cx - 18, 44, cz + 7], [cx - 14, 18, cz + 6]], braidedLeather, 'fur', 1.15, 1.1, 22);

  // 6 graduated carved pale ivory wind-flutes hung cleanly from spars & braided cords
  drawWindFlute(g, cx - 30, 65, cz - 2, 4, 15, braidedLeather, ivoryFlute, brassCol, crimsonFeather);
  drawWindFlute(g, cx - 24, 62, cz + 1, 3, 12, braidedLeather, ivoryFlute, brassCol, crimsonFeather);
  drawWindFlute(g, cx - 17, 60, cz + 2, 4, 9, braidedLeather, ivoryFlute, brassCol, crimsonFeather);
  drawWindFlute(g, cx + 18, 62, cz + 3, 3, 10, braidedLeather, ivoryFlute, brassCol, crimsonFeather);
  drawWindFlute(g, cx + 25, 64, cz + 3, 4, 14, braidedLeather, ivoryFlute, brassCol, crimsonFeather);
  drawWindFlute(g, cx + 31, 67, cz + 2, 4, 18, braidedLeather, ivoryFlute, brassCol, crimsonFeather);

  // Sweeping crimson raptor feather streamers trailing vigorously along gale vector (+X/+Z)!
  drawThickPennant(g, cx - 32, 67, cz - 1, 0.52, 0.85, 19, 10, 1.8, 0.28, crimsonFeather, 'feather', {
    forkDepth: 5,
    thickness: 2,
    tatterSeed: 109,
    dropSlope: 0.025,
  });
  drawThickPennant(g, cx + 28, 70, cz + 1, 0.12, 0.99, 20, 11, 2.0, 0.26, crimsonFeather, 'feather', {
    forkDepth: 6,
    thickness: 2,
    tatterSeed: 127,
    dropSlope: 0.025,
  });
  // Secondary banner plume streaming off mid rock shoulder
  drawThickPennant(g, cx + 16, 56, cz - 2, 0.72, 0.69, 15, 8, 1.6, 0.3, crimsonFeather, 'feather', {
    forkDepth: 4,
    thickness: 2,
    tatterSeed: 149,
    dropSlope: 0.03,
  });

  // ---------------------------------------------------------------------------
  // 4. Woven Storm-Gem Nest Crown & Pale-Cyan Crystal Core (y = 81..115 -> 5.80m!)
  // ---------------------------------------------------------------------------
  const nestCY = 82;
  for (let y = 80; y <= 92; y += 1) {
    const t = (y - 80) / 12;
    const outerR = 16.5 + t * 5.2;
    const innerR = y <= 84 ? 0 : (t - 0.18) * 14.5;
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const weave = Math.sin(ang * 12.0 + y * 0.55) * 1.4;
        const d = Math.hypot(dx, dz);
        if (d > outerR + weave || d < innerR) continue;
        const isFeather = y >= 90 && d > outerR - 4.0 && Math.sin(ang * 6.0) > 0.45;
        const isWood = d > outerR - 2.8 && Math.sin(ang * 8 - y * 0.4) > 0.15;
        if (isFeather) g.set(cx + dx, y, cz + dz, 0xa8242a, 'feather');
        else if (isWood) g.set(cx + dx, y, cz + dz, driftwood(cx + dx, y, cz + dz), 'timber');
        else g.set(cx + dx, y, cz + dz, nestReed(cx + dx, y, cz + dz), 'thatch');
      }
    }
  }
  // Jutting radial driftwood nest twigs around rim
  for (let k = 0; k < 10; k += 1) {
    const ang = (k / 10) * Math.PI * 2 + 0.15;
    drawLine6(
      g,
      cx + Math.cos(ang - 0.3) * 13,
      83,
      cz + Math.sin(ang - 0.3) * 13,
      cx + Math.cos(ang + 0.3) * 24,
      90 + (k % 2) * 3,
      cz + Math.sin(ang + 0.3) * 24,
      driftwood,
      'timber',
      1.25
    );
  }
  // Six angled frost-crystal `ice` horns cradling the central storm-gem prism
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2 + 0.52;
    drawTaperedCurve6(
      g,
      [
        [cx + Math.cos(ang) * 8.5, 84, cz + Math.sin(ang) * 8.5],
        [cx + Math.cos(ang) * 13.5, 95, cz + Math.sin(ang) * 13.5],
        [cx + Math.cos(ang) * 11.2, 105, cz + Math.sin(ang) * 11.2],
      ],
      frostIce,
      'ice',
      2.2,
      1.05,
      16
    );
  }
  // Brass claw pedestal seating the giant glowing pale-cyan storm-gem prism (y = 85..115 -> 5.80m!)
  drawTaperedCylinder(g, cx, 84, cz, 89, 5.2, 6.2, brassCol, 'brass');
  for (let y = 88; y <= maxY; y += 2) {
    const t = (y - 88) / (maxY - 88);
    // Crisp faceted diamond bipyramid crystal silhouette snapped to even 2x2 blocks!
    const rad = t < 0.42
      ? 2 + Math.round((t / 0.42) * 5.2)
      : 7.2 - Math.round(((t - 0.42) / 0.58) * 6.0);
    const ri = Math.max(1, Math.floor(rad / 2) * 2);
    stampEvenEmissiveBlock(g, cx - ri, y, cz - ri, cx + ri - 1, y + 1, cz + ri - 1, stormCyanGlow);
  }
  void nestCY;

  // Strict clip to even bounding box [4..79] x [0..115] x [4..79]
  g.clearBox(0, maxY + 1, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minX > 0) g.clearBox(0, 0, 0, minX - 1, dimY - 1, dimZ - 1);
  if (maxX < dimX - 1) g.clearBox(maxX + 1, 0, 0, dimX - 1, dimY - 1, dimZ - 1);
  if (minZ > 0) g.clearBox(0, 0, 0, dimX - 1, dimY - 1, minZ - 1);
  if (maxZ < dimZ - 1) g.clearBox(0, 0, maxZ + 1, dimX - 1, dimY - 1, dimZ - 1);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_talus_ledge`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 0.75,
      maxZ: 1.65,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'snow',
    }),
    Object.freeze({
      id: `span_${entryId}_aerie_crown`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -0.75,
      maxZ: 0.75,
      topY: 4.25,
      bottomY: 4.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'thatch',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  return finalizeTotemHandle(entryId, buildGrid(), ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    faction: FACTION,
    lairTier: LAIR_TIER,
    surfaceSpans: SURFACE_SPANS,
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
  name: '鹰身人疾风风铃栖柱',
  nameEn: 'Harpy Gale Windchime Perch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  faction: FACTION,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
