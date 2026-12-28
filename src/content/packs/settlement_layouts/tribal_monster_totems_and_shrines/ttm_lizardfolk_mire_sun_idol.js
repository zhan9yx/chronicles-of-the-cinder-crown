/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/ttm_lizardfolk_mire_sun_idol.js
 * Lizardfolk Mire Sun Idol (`mistfen_willow_mire` / `mist_marsh`, swamp lizardfolk shrine).
 *
 * Sculpted at VS = 0.05m (4.20m wide x 5.20m tall x 3.60m deep):
 * - Dry mossy peat marsh mound with gnarled cypress root knees, reeds & stepped
 *   Mesoamerican-style weathered limestone temple plinth (ZERO static water!)
 * - Monumental carved stepped-stone reptile sun-mask monolith with protruding brow,
 *   interlocking stone fang jaw chamber, emerald diamond `scale` cheek flanges,
 *   hammered brass ear-spools & even 2x2 glowing jade-turquoise eyes (`emissive_rune`)
 * - 11-ray radial solar crest fan bursting around the crown (5.20m tall!) combining
 *   dressed stone rays, turquoise scale inlays, brass sun-discs & teal/ochre plumes
 * - Richly carved rear elevation featuring stepped serpent buttress & coiled relief
 * - Flanking twin cypress poles flying thick woven golden reed banners (`thatch` + `scale`)
 * - Three hollowed DRY glazed ceramic offering bowls (`glaze`) filled with dry incense & beads
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawTaperedCylinder,
  finalizeTotemHandle,
  hash2,
  lerpColorHex,
  pinGroundAnchorsEven,
  shadeColorHex,
  stampEvenEmissiveBlock,
} from './totem_helpers.js';

export const entryId = 'ttm_lizardfolk_mire_sun_idol';
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const FACTION = 'lizardfolk';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'foliage',
  'timber',
  'thatch',
  'scale',
  'feather',
  'glaze',
  'brass',
  'emissive_rune',
]);

function drawDryOfferingBowl(g, bx, baseY, bz, rad, glazeFn, incenseCol, jadeCol) {
  // Grounded foot ring + curved flared hollow glazed ceramic bowl (strictly DRY!)
  drawTaperedCylinder(g, bx, baseY, bz, baseY + 1, rad * 0.62, rad * 0.72, glazeFn, 'glaze');
  drawTaperedCylinder(g, bx, baseY + 2, bz, baseY + 5, rad * 0.78, rad, glazeFn, 'glaze', { hollowThickness: 1.5 });
  // Dry heaped offerings: terracotta incense cone + turquoise jade beads
  g.ellipsoid(bx - 1, baseY + 3, bz, rad * 0.36, 1.8, rad * 0.36, incenseCol, 'thatch');
  g.ellipsoid(bx + 1.4, baseY + 3, bz + 0.6, 1.4, 1.2, 1.4, jadeCol, 'scale');
}

function drawReedBanner(g, px, pz, side, timberFn, reedFn, scaleFn, featherFn, brassFn) {
  // Tall bamboo/cypress pole rooted deep into marsh plinth (y = 0..76)
  drawTaperedCylinder(g, px, 0, pz, 74, 2.3, 1.7, timberFn, 'timber');
  // Brass cap finial + horizontal lashed banner crossbar
  g.box(px - 2, 74, pz - 2, px + 2, 77, pz + 2, brassFn, 'brass');
  const armDir = side > 0 ? -1 : 1; // Banner hangs gracefully inward/outward with crossbar
  const bx0 = Math.min(px - 1, px + side * 8);
  const bx1 = Math.max(px + 1, px + side * 8);
  drawBeam6(g, bx0, 68, pz - 1, bx1, 68, pz + 1, timberFn, 'timber', 0, 2, 1);
  // Extra crossbar brace straight back to pole
  drawLine6(g, px, 58, pz, px + side * 6, 68, pz, timberFn, 'timber', 1.15);
  // Thick 2-vox woven golden reed banner hanging from crossbar (y = 38..67)
  const uStart = side > 0 ? px + 1 : px - 8;
  const uEnd = side > 0 ? px + 8 : px - 1;
  for (let y = 38; y <= 67; y += 1) {
    const swayZ = Math.round(Math.sin((67 - y) * 0.16) * 1.4);
    // Pointed bottom pennant notch
    const bottomTrim = y < 44 ? Math.floor((44 - y) * 0.6) : 0;
    for (let x = uStart + bottomTrim; x <= uEnd - bottomTrim; x += 1) {
      const isBorder = x === uStart + bottomTrim || x === uEnd - bottomTrim || y >= 65;
      const chevron = Math.abs(((x - uStart) - 3.5)) === Math.abs((y % 8) - 4);
      const isScale = isBorder || (chevron && y > 45 && y < 63);
      for (let dz = 0; dz <= 1; dz += 1) {
        const wz = pz + swayZ + dz;
        g.set(x, y, wz, isScale ? scaleFn(x, y, wz) : reedFn(x, y, wz), isScale ? 'scale' : 'thatch');
      }
    }
  }
  // Hanging teal/ochre feather tassels anchored at bottom of banner (2-vox thick!)
  const midX = Math.round((uStart + uEnd) * 0.5);
  g.box(midX - 1, 33, pz + 1, midX + 1, 39, pz + 2, featherFn, 'feather');
  void armDir;
}

function buildGrid() {
  const dimX = 92;
  const dimY = 112;
  const dimZ = 80;
  const cx = 46;
  const cz = 40;
  // Exact even bounds: [4..87] (84 vox = 4.20m) x [0..103] (104 vox = 5.20m) x [4..75] (72 vox = 3.60m)
  const minX = 4;
  const maxX = 87;
  const minZ = 4;
  const maxZ = 75;
  const maxY = 103;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const peatSoil = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 503);
    return lerpColorHex(0x332b20, 0x524533, clamp(n * 0.65 + (Math.sin(x * 0.2 + z * 0.17) * 0.5 + 0.5) * 0.35, 0, 1));
  };
  const mossyLimestone = (x, y, z) => {
    const base = paint('ashlar', 0x70776d, { variance: 0.12, courseH: 5, blockW: 10, blockD: 10, mortar: true })(x, y, z);
    const damp = clamp(1 - y / 28, 0, 0.42);
    const streak = Math.sin(x * 0.22 - z * 0.15) * 0.5 + 0.5;
    if (streak > 0.52 && y < 64) {
      return lerpColorHex(base, 0x3f6336, clamp(damp + 0.22, 0, 0.52));
    }
    return base;
  };
  const carvedStone = (x, y, z) => shadeColorHex(mossyLimestone(x, y, z), 1.08);
  const darkStone = paint('ashlar', 0x454c46, { variance: 0.1, courseH: 4, blockW: 8, blockD: 8 });
  const swampMoss = (x, y, z) => {
    const w = Math.sin(x * 0.24 + y * 0.22) + Math.cos(z * 0.21 - x * 0.15);
    if (w > 0.8) return 0x719644;
    if (w > 0.0) return 0x4a6c31;
    return 0x2f4b23;
  };
  const cypressWood = paint('timber', 0x594835, { variance: 0.11, plankW: 4, plankLen: 20 });
  const wovenReed = (x, y, z) => {
    const weave = ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0) ? 1.06 : 0.89;
    return shadeColorHex(paint('thatch', 0xb69c58, { variance: 0.09 })(x, y, z), weave);
  };
  const emeraldScale = (x, y, z) => {
    const dia = Math.abs((x + y) % 4 - 2) + Math.abs((z - y) % 4 - 2);
    return dia <= 1 ? 0x2c8c78 : 0x1b5952;
  };
  const plumeCol = (x, y, z) => {
    const band = Math.floor((x + y) / 3) % 3;
    if (band === 0) return 0x2c9480;
    if (band === 1) return 0xd49635;
    return 0xc75c28;
  };
  const celadonGlaze = paint('glaze', 0x5ca090, { variance: 0.11 });
  const terracottaGlaze = paint('glaze', 0xb85e38, { variance: 0.1 });
  const goldBrass = paint('metal', 0xc99c3e, { variance: 0.1 });
  const jadeGlow = (x, y, z) => {
    const pulse = Math.sin(x * 0.45 + y * 0.45 + z * 0.35) * 0.5 + 0.5;
    if (pulse > 0.7) return 0xb8fff0;
    if (pulse > 0.32) return 0x2ef2cf;
    return 0x14b8a6;
  };

  // ---------------------------------------------------------------------------
  // 1. Dry Peat Marsh Hummock & 3-Tier Stepped Temple Plinth (y = 0..22)
  // ---------------------------------------------------------------------------
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 41, dz / 35);
      const lobe = Math.sin(Math.atan2(dz, dx) * 4.0 + 0.5) * 0.05;
      if (nd > 1.0 + lobe) continue;
      const h = Math.max(1, Math.round(5.4 * Math.pow(clamp(1 - nd * 0.9, 0, 1), 1.3)));
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1 && nd > 0.42 && hash2(x >> 1, z >> 1, 521) > 0.25) {
          g.set(x, y, z, swampMoss(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, peatSoil(x, y, z), 'soil');
        }
      }
    }
  }
  pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, mossyLimestone, 'stone');

  // Three stepped Mesoamerican temple stone plinth tiers
  g.box(cx - 28, 0, cz - 22, cx + 28, 9, cz + 22, mossyLimestone, 'ashlar');
  g.box(cx - 24, 9, cz - 18, cx + 24, 15, cz + 18, carvedStone, 'ashlar');
  g.box(cx - 19, 15, cz - 14, cx + 19, 21, cz + 14, mossyLimestone, 'ashlar');
  // Front stepped ritual staircase (+Z) with side serpent balustrades
  g.box(cx - 11, 0, cz + 14, cx + 11, 4, cz + 31, darkStone, 'stone');
  g.box(cx - 11, 4, cz + 14, cx + 11, 9, cz + 26, carvedStone, 'ashlar');
  g.box(cx - 10, 9, cz + 14, cx + 10, 15, cz + 21, carvedStone, 'ashlar');
  for (const s of [-1, 1]) {
    drawBeam6(g, cx + s * 12, 0, cz + 30, cx + s * 12, 16, cz + 15, mossyLimestone, 'ashlar', 2, 3, 2);
    g.box(cx + s * 12 - 1, 16, cz + 15, cx + s * 12 + 1, 19, cz + 17, goldBrass, 'brass');
  }

  // Mossy swamp cattail reeds framing rear/side marsh edges (strictly DRY, 2-vox thick!)
  for (const [rx, rz, rh] of [
    [cx - 35, cz - 18, 22], [cx - 31, cz - 24, 18], [cx + 34, cz - 16, 20],
    [cx + 30, cz - 25, 25], [cx - 36, cz + 16, 16], [cx + 36, cz + 16, 17],
  ]) {
    drawBeam6(g, rx, 0, rz, rx, rh, rz, swampMoss, 'foliage', 1, 0, 1);
    g.box(rx - 1, rh - 5, rz - 1, rx + 1, rh - 1, rz + 1, cypressWood, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 2. Carved Stepped-Stone Crested Reptile Sun-Mask Monolith (y = 20..82)
  // ---------------------------------------------------------------------------
  // Core broad monolith stele slab
  g.box(cx - 15, 20, cz - 10, cx + 15, 76, cz + 8, mossyLimestone, 'ashlar');
  // Tapered stepped shoulder ledges & recessed carved temple framing borders
  g.box(cx - 19, 34, cz - 8, cx + 19, 68, cz + 6, carvedStone, 'ashlar');
  g.box(cx - 22, 46, cz - 6, cx + 22, 62, cz + 5, emeraldScale, 'scale');

  // Sculpted Reptile Sun-Mask Relief on Front Face (+Z, cz+7..cz+14)
  // Lower jaw & stepped interlocking stone fangs flanking open dark mouth cavity
  g.box(cx - 13, 24, cz + 7, cx + 13, 33, cz + 13, carvedStone, 'ashlar');
  g.clearBox(cx - 8, 29, cz + 8, cx + 8, 39, cz + 14);
  // Dark recessed mouth backing holding glowing jade sun-tablet core!
  g.box(cx - 8, 29, cz + 5, cx + 8, 39, cz + 7, darkStone, 'stone');
  stampEvenEmissiveBlock(g, cx - 2, 32, cz + 6, cx + 1, 35, cz + 9, jadeGlow);
  // Interlocking carved reptile stone fangs (upper & lower, 2-vox thick for LOD1!)
  for (const fxOff of [-7, -3, 3, 7]) {
    g.box(cx + fxOff - 1, 36, cz + 10, cx + fxOff, 39, cz + 12, carvedStone, 'ashlar');
    g.box(cx + fxOff - 1, 29, cz + 10, cx + fxOff, 31, cz + 12, carvedStone, 'ashlar');
  }
  // Upper reptile muzzle bridge & flared nostrils
  g.box(cx - 14, 39, cz + 7, cx + 14, 48, cz + 14, carvedStone, 'ashlar');
  g.box(cx - 5, 41, cz + 13, cx + 5, 56, cz + 16, emeraldScale, 'scale');
  g.box(cx - 2, 44, cz + 15, cx + 2, 54, cz + 17, goldBrass, 'brass');
  g.box(cx - 4, 40, cz + 14, cx - 3, 42, cz + 15, darkStone, 'stone');
  g.box(cx + 3, 40, cz + 14, cx + 4, 42, cz + 15, darkStone, 'stone');

  // Heavy overhanging stepped stone brow ridge framing fiercely slitted glowing jade eyes!
  g.box(cx - 16, 48, cz + 6, cx + 16, 62, cz + 11, mossyLimestone, 'ashlar');
  g.box(cx - 17, 57, cz + 7, cx + 17, 64, cz + 14, carvedStone, 'ashlar');
  g.box(cx - 11, 63, cz + 8, cx + 11, 69, cz + 13, emeraldScale, 'scale');
  // Recessed dark eye sockets + symmetric EVEN 2x2 glowing jade-turquoise stone eyes!
  for (const s of [-1, 1]) {
    const ex = cx + s * 8;
    g.box(ex - 4, 50, cz + 9, ex + 4, 57, cz + 12, darkStone, 'stone');
    stampEvenEmissiveBlock(g, ex - 2, 52, cz + 10, ex + 1, 55, cz + 13, jadeGlow);
  }
  // Forehead glowing jade diamond sun-gem!
  stampEvenEmissiveBlock(g, cx - 2, 64, cz + 10, cx + 1, 67, cz + 13, jadeGlow);

  // Hammered brass serpent ear-spools projecting from both cheek flanges
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 52, cz + 5, 3.6, 5.2, 4.2, goldBrass, 'brass');
    g.ellipsoid(cx + s * 20, 52, cz + 6, 1.8, 2.8, 2.8, emeraldScale, 'scale');
  }

  // Richly carved REAR elevation (coiled serpent spine relief + stepped stone buttress!)
  g.box(cx - 12, 20, cz - 14, cx + 12, 62, cz - 9, darkStone, 'stone');
  for (let y = 24; y <= 66; y += 6) {
    const off = (Math.floor(y / 6) % 2 === 0) ? -4 : 4;
    g.box(cx - 8 + off, y, cz - 15, cx + 8 + off, y + 3, cz - 12, emeraldScale, 'scale');
  }
  stampEvenEmissiveBlock(g, cx - 2, 50, cz - 15, cx + 1, 55, cz - 12, jadeGlow);
  g.box(cx - 5, 62, cz - 13, cx + 5, 68, cz - 10, goldBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Monumental 11-Ray Radial Solar Crest Fan (y = 66..103 -> 5.20m apex!)
  // ---------------------------------------------------------------------------
  g.ellipsoid(cx, 72, cz, 16.0, 9.0, 8.2, carvedStone, 'ashlar');
  g.ellipsoid(cx, 73, cz + 2, 11.5, 6.5, 7.2, goldBrass, 'brass');
  const rayCount = 11;
  for (let i = 0; i < rayCount; i += 1) {
    const frac = i / (rayCount - 1);
    const ang = Math.PI * 0.08 + frac * Math.PI * 0.84; // Full dramatic crown fan arc
    const isMajor = i % 2 === 1;
    const len = isMajor ? 28 + (i === 5 ? 2 : 0) : 21;
    const rx = cx + Math.cos(ang) * len;
    const ry = 72 + Math.sin(ang) * len;
    const rayMat = i === 5 ? 'brass' : (isMajor ? 'ashlar' : 'scale');
    const rayCol = i === 5 ? goldBrass : (isMajor ? carvedStone : emeraldScale);
    drawLine6(g, cx + Math.cos(ang) * 9, 71 + Math.sin(ang) * 6, cz, rx, ry, cz, rayCol, rayMat, isMajor ? 2.15 : 1.75);
    // Feather plume crest tips fanning outward from major rays
    if (isMajor) {
      drawLine6(
        g,
        rx,
        ry,
        cz,
        cx + Math.cos(ang) * (len + 4),
        Math.min(maxY - 1, 72 + Math.sin(ang) * (len + 4)),
        cz,
        plumeCol,
        'feather',
        1.5
      );
    }
  }
  // Sculpted stepped diamond solar disc crowning apex y = 103 (5.20m!)
  g.box(cx - 2, 95, cz - 2, cx + 2, 103, cz + 2, goldBrass, 'brass');
  g.box(cx - 4, 97, cz - 2, cx + 4, 101, cz + 2, goldBrass, 'brass');
  g.box(cx - 1, 98, cz - 2, cx + 1, 100, cz + 2, emeraldScale, 'scale');

  // ---------------------------------------------------------------------------
  // 4. Flanking Woven Reed Banners (left & right temple flanks)
  // ---------------------------------------------------------------------------
  drawReedBanner(g, cx - 31, cz + 4, -1, cypressWood, wovenReed, emeraldScale, plumeCol, goldBrass);
  drawReedBanner(g, cx + 31, cz + 4, 1, cypressWood, wovenReed, emeraldScale, plumeCol, goldBrass);
  // Connecting mossy stone flag bridges from temple plinth to banner poles
  drawBeam6(g, cx - 31, 4, cz + 4, cx - 26, 4, cz + 4, mossyLimestone, 'stone', 1, 3, 2);
  drawBeam6(g, cx + 26, 4, cz + 4, cx + 31, 4, cz + 4, mossyLimestone, 'stone', 1, 3, 2);

  // ---------------------------------------------------------------------------
  // 5. Three Dry Glazed Ceramic Offering Bowls (`glaze`, ZERO water!)
  //    Elevated cleanly atop tier-1/tier-2 stone altar ledges so all 3 read clearly!
  // ---------------------------------------------------------------------------
  drawDryOfferingBowl(g, cx, 10, cz + 21, 4.4, celadonGlaze, wovenReed, emeraldScale);
  drawDryOfferingBowl(g, cx - 20, 15, cz + 14, 4.0, terracottaGlaze, wovenReed, emeraldScale);
  drawDryOfferingBowl(g, cx + 20, 15, cz + 14, 4.0, celadonGlaze, wovenReed, emeraldScale);

  // Draped hanging swamp moss curtains clinging to temple shoulder corners
  for (const [mx, mz, len] of [
    [cx - 17, cz + 6, 15], [cx + 17, cz + 6, 13], [cx - 15, cz - 10, 14], [cx + 15, cz - 10, 12],
  ]) {
    drawBeam6(g, mx, 64, mz, mx, 64 - len, mz, swampMoss, 'foliage', 1, 0, 1);
  }

  // Strict clip to even bounding box [4..87] x [0..103] x [4..75]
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
      id: `span_${entryId}_ritual_steps`,
      minX: -0.65,
      maxX: 0.65,
      minZ: 0.9,
      maxZ: 1.6,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_offering_terrace`,
      minX: -1.3,
      maxX: 1.3,
      minZ: -0.9,
      maxZ: 0.95,
      topY: 0.8,
      bottomY: 0.45,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '蜥人泽日石雕神像',
  nameEn: 'Lizardfolk Mire Sun Idol',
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
