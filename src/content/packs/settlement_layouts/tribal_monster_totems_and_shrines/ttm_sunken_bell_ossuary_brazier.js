/**
 * @file src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/ttm_sunken_bell_ossuary_brazier.js
 * Sunken Bell Ossuary Brazier (`whispering_forest` / `silverwoods`, undead necropolis way-altar).
 *
 * Sculpted at VS = 0.05m (4.00m wide x 5.60m tall x 3.60m deep):
 * - Mossy woodland loam & cracked stepped limestone necropolis plinth with fallen stone flags
 * - Gothic cracked limestone ossuary altar base with recessed arched reliquary niches on ALL
 *   4 sides holding neatly stacked bleached skulls (`plaster`) behind wrought-iron bars (`iron`)
 * - Twin flying-buttressed Gothic piers rising into a soaring lancet pointed stone arch,
 *   wrought-iron scroll tracery, tattered mourning cloth swags (`fabric`) & iron finial crest
 *   reaching exact 5.60m apex!
 * - Suspended cracked verdigris-bronze funerary bell (`brass` patina over antique bronze!)
 *   hanging from an iron yoke & thick 2-vox forged chain links, featuring a jagged carved crack
 *   and attached wrought-iron clapper bead
 * - Dry wrought-iron clawed tripod censer seated flush on the altar table directly below the
 *   bell lip, glowing with eerie even 2x2 pale-teal spectral flame (`emissive_rune`, ZERO fluids!)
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
  drawTribalSkull,
  finalizeTotemHandle,
  hash2,
  lerpColorHex,
  pinGroundAnchorsEven,
  shadeColorHex,
  stampEvenEmissiveBlock,
} from './totem_helpers.js';

export const entryId = 'ttm_sunken_bell_ossuary_brazier';
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const FACTION = 'undead';
export const LAIR_TIER = 'T3_stronghold';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'foliage',
  'plaster',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'emissive_rune',
]);

function drawOssuaryNicheFrontBack(g, cx, y0, cz, dirZ, darkCol, boneFn, ironFn) {
  const zOuter = cz + dirZ * 15;
  const zInner = cz + dirZ * 11;
  g.clearBox(cx - 10, y0, Math.min(zOuter, zInner), cx + 10, y0 + 11, Math.max(zOuter, zInner));
  // Dark shadowed reliquary backwall
  g.box(cx - 10, y0, zInner, cx + 10, y0 + 11, zInner, darkCol, 'stone');
  // Row of 3 bleached skulls tucked behind slender wrought-iron grating
  for (const sx of [-6, 0, 6]) {
    drawTribalSkull(g, cx + sx, y0 + 3, zInner + dirZ * 2, 0, dirZ, 0.85, boneFn, darkCol);
  }
  // Vertical 2-vox iron prison bars flush at outer niche opening (safe at LOD1!)
  for (const bx of [-9, -3, 3, 9]) {
    drawBeam6(g, cx + bx, y0, zOuter, cx + bx, y0 + 11, zOuter, ironFn, 'iron', 0, 0, 0);
  }
  // Sturdy horizontal iron cross-strap tying bars to stone walls
  g.box(cx - 11, y0 + 6, zOuter, cx + 11, y0 + 6, zOuter, ironFn, 'iron');
}

function drawOssuaryNicheSide(g, cx, y0, cz, dirX, darkCol, boneFn, ironFn) {
  const xOuter = cx + dirX * 19;
  const xInner = cx + dirX * 15;
  g.clearBox(Math.min(xOuter, xInner), y0, cz - 7, Math.max(xOuter, xInner), y0 + 11, cz + 7);
  g.box(xInner, y0, cz - 7, xInner, y0 + 11, cz + 7, darkCol, 'stone');
  for (const sz of [-4, 4]) {
    drawTribalSkull(g, xInner + dirX * 2, y0 + 3, cz + sz, dirX, 0, 0.82, boneFn, darkCol);
  }
  for (const bz of [-6, 0, 6]) {
    drawBeam6(g, xOuter, y0, cz + bz, xOuter, y0 + 11, cz + bz, ironFn, 'iron', 0, 0, 0);
  }
  g.box(xOuter, y0 + 6, cz - 8, xOuter, y0 + 6, cz + 8, ironFn, 'iron');
}

function buildGrid() {
  const dimX = 88;
  const dimY = 120;
  const dimZ = 80;
  const cx = 44;
  const cz = 40;
  // Exact even bounds: [4..83] (80 vox = 4.00m) x [0..111] (112 vox = 5.60m) x [4..75] (72 vox = 3.60m)
  const minX = 4;
  const maxX = 83;
  const minZ = 4;
  const maxZ = 75;
  const maxY = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const loamSoil = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 709);
    return lerpColorHex(0x282623, 0x453d32, n);
  };
  const gothicLimestone = (x, y, z) => {
    const base = paint('ashlar', 0x707578, { variance: 0.12, courseH: 5, blockW: 10, blockD: 10, mortar: true })(x, y, z);
    const lichen = Math.sin(x * 0.21 + z * 0.19 - y * 0.08) * 0.5 + 0.5;
    if (y < 44 && lichen > 0.62) {
      return lerpColorHex(base, 0x425c46, clamp((44 - y) / 48, 0.14, 0.44));
    }
    return base;
  };
  const crackedStone = paint('ashlar', 0x52575c, { variance: 0.14, courseH: 4, blockW: 8, blockD: 8, mortar: true });
  const darkRecess = 0x26292e;
  const forestMoss = (x, y, z) => {
    const w = Math.sin(x * 0.26 + z * 0.2) + Math.cos(y * 0.24 - x * 0.15);
    if (w > 0.7) return 0x4f7848;
    if (w > 0.0) return 0x355436;
    return 0x223b26;
  };
  const boneIvory = paint('plaster', 0xd6cdb8, { variance: 0.08 });
  const wroughtIron = paint('metal', 0x2c3038, { variance: 0.11 });
  const forgedSteel = paint('metal', 0x5f6873, { variance: 0.1 });
  const verdigrisBell = (x, y, z) => {
    // Rich oxidized turquoise-green verdigris patina streaking naturally down tarnished bronze
    const streak = Math.sin(Math.atan2(z - cz, x - cx) * 4.5 + y * 0.08) * 0.5 + 0.5;
    const drip = Math.sin(x * 0.45 - z * 0.38) * 0.5 + 0.5;
    const lipPatina = y <= 61 ? 0.28 : 0.0;
    const shoulderPatina = y >= 72 ? 0.32 : 0.0;
    if (y === 64 || y === 65 || y === 75 || y === 76) {
      return lerpColorHex(0x755f38, 0xa88a4f, streak); // Raised hammered bronze bands
    }
    if (streak * 0.52 + drip * 0.3 + lipPatina + shoulderPatina > 0.62) {
      return lerpColorHex(0x3f8c78, 0x6ec2a4, drip); // Oxidized verdigris patina
    }
    return lerpColorHex(0x52452f, 0x76623e, streak); // Antique bronze undermetal
  };
  const mourningCloth = (x, y, z) => (y % 6 === 0 ? 0x6b7078 : 0x362d42);
  const spectralTeal = (x, y, z) => {
    const pulse = Math.sin(x * 0.5 + y * 0.42 + z * 0.45) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xcffff6;
    if (pulse > 0.32) return 0x45f5dc;
    return 0x12a69a;
  };

  // ---------------------------------------------------------------------------
  // 1. Mossy Forest Necropolis Stepped Plinth & Loam (y = 0..14)
  // ---------------------------------------------------------------------------
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 38, dz / 35);
      const lobe = Math.sin(Math.atan2(dz, dx) * 6.0) * 0.05;
      if (nd > 1.0 + lobe) continue;
      const h = Math.max(1, Math.round(4.6 * Math.pow(clamp(1 - nd * 0.88, 0, 1), 1.3)));
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - 1 && nd > 0.45 && hash2(x >> 1, z >> 1, 743) > 0.32) {
          g.set(x, y, z, forestMoss(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, loamSoil(x, y, z), 'soil');
        }
      }
    }
  }
  pinGroundAnchorsEven(g, minX, maxX, minZ, maxZ, cx, cz, crackedStone, 'stone');

  // Stepped gothic limestone podium slabs + front approach steps (+Z)
  g.box(cx - 28, 0, cz - 22, cx + 28, 6, cz + 22, crackedStone, 'stone');
  g.box(cx - 24, 6, cz - 19, cx + 24, 12, cz + 19, gothicLimestone, 'ashlar');
  g.box(cx - 10, 0, cz + 22, cx + 10, 4, cz + 28, crackedStone, 'stone');
  // Fallen chipped coping stone fragments + moss blankets framing plinth corners
  g.box(cx - 33, 0, cz + 18, cx - 28, 4, cz + 23, crackedStone, 'stone');
  g.ellipsoid(cx + 31, 2, cz - 19, 4.5, 2.8, 4.2, crackedStone, 'stone');
  g.ellipsoid(cx + 31, 4, cz - 19, 3.2, 1.4, 3.0, forestMoss, 'foliage');

  // ---------------------------------------------------------------------------
  // 2. Gothic Cracked Limestone Ossuary Altar Base (y = 12..36)
  // ---------------------------------------------------------------------------
  g.box(cx - 19, 12, cz - 15, cx + 19, 33, cz + 15, gothicLimestone, 'ashlar');
  // Carved recessed ossuary reliquary niches packed with skulls on ALL 4 faces!
  drawOssuaryNicheFrontBack(g, cx, 16, cz, 1, darkRecess, boneIvory, wroughtIron);
  drawOssuaryNicheFrontBack(g, cx, 16, cz, -1, darkRecess, boneIvory, wroughtIron);
  drawOssuaryNicheSide(g, cx, 16, cz, -1, darkRecess, boneIvory, wroughtIron);
  drawOssuaryNicheSide(g, cx, 16, cz, 1, darkRecess, boneIvory, wroughtIron);

  // Heavy cracked overhanging chamfered altar cornice slab (y = 33..37)
  g.box(cx - 22, 33, cz - 17, cx + 22, 36, cz + 17, gothicLimestone, 'ashlar');
  g.box(cx - 21, 36, cz - 16, cx + 21, 37, cz + 16, crackedStone, 'stone');
  // Intentional Gothic weathered corner chip + cascading moss tuft
  g.clearBox(cx + 19, 34, cz + 14, cx + 22, 37, cz + 17);
  drawBeam6(g, cx - 20, 35, cz + 16, cx - 20, 24, cz + 16, forestMoss, 'foliage', 1, 0, 1);

  // ---------------------------------------------------------------------------
  // 3. Twin Flying-Buttressed Piers & Lancet Gothic Pointed Belfry Arch (y = 34..111)
  // ---------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    // Main clustered Gothic pier shafts grounded straight down through altar plinth to y = 0!
    g.box(cx + s * 17 - 3, 0, cz - 6, cx + s * 17 + 3, 78, cz + 6, gothicLimestone, 'ashlar');
    // Outer vertical chamfered colonnette ribs
    g.box(cx + s * 20 - 1, 34, cz - 3, cx + s * 20 + 1, 74, cz + 3, crackedStone, 'stone');
    // Stepped stone flying buttresses grounding outer flanks cleanly down onto plinth
    drawTaperedCurve6(
      g,
      [[cx + s * 28, 6, cz], [cx + s * 26, 32, cz], [cx + s * 18, 58, cz]],
      crackedStone,
      'stone',
      3.0,
      2.2,
      18
    );
    g.box(cx + s * 28 - 3, 0, cz - 4, cx + s * 28 + 3, 18, cz + 4, gothicLimestone, 'ashlar');
    // Carved gothic pier pinnacle spirelets with wrought-iron caps
    drawTaperedCylinder(g, cx + s * 20, 74, cz, 86, 3.0, 1.4, crackedStone, 'ashlar');
    g.box(cx + s * 20 - 1, 86, cz - 1, cx + s * 20 + 1, 89, cz + 1, wroughtIron, 'iron');
    // Bleached skull corbel tucked into upper pier impost
    drawTribalSkull(g, cx + s * 13, 66, cz + 5, -s * 0.4, 0.9, 0.9, boneIvory, darkRecess);
    // Longer tattered gothic mourning cloth banners draped between pier and flying buttress (2 vox thick!)
    for (let u = 0; u <= 8; u += 1) {
      const px = cx + s * (19 + u);
      const drop = 16 - Math.abs(u - 4) * 1.4;
      g.box(px, Math.round(52 - drop), cz, px, 53, cz + 1, mourningCloth, 'fabric');
    }
  }

  // Soaring Gothic lancet pointed arch spanning between the twin piers (y = 72..98)
  for (const s of [-1, 1]) {
    drawTaperedCurve6(
      g,
      [
        [cx + s * 17, 72, cz],
        [cx + s * 15, 86, cz],
        [cx + s * 8, 95, cz],
        [cx, 99, cz],
      ],
      gothicLimestone,
      'ashlar',
      3.3,
      2.9,
      22
    );
    // Inner recessed wrought-iron scroll tracery lining arch soffit
    drawTaperedCurve6(
      g,
      [
        [cx + s * 14, 72, cz],
        [cx + s * 11, 84, cz],
        [cx + s * 5, 91, cz],
        [cx, 94, cz],
      ],
      wroughtIron,
      'iron',
      1.35,
      1.2,
      18
    );
  }
  // Keystone skull medallion crowning arch apex + wrought-iron necropolis finial cross (y = 111!)
  drawTribalSkull(g, cx, 95, cz + 4, 0, 1, 1.0, boneIvory, darkRecess);
  drawBeam6(g, cx - 1, 96, cz - 1, cx, maxY, cz, wroughtIron, 'iron', 1, 0, 1);
  // Finial cross arms & iron diamond ring
  drawBeam6(g, cx - 7, 105, cz - 1, cx + 7, 105, cz, wroughtIron, 'iron', 0, 1, 1);
  drawLine6(g, cx - 4, 102, cz, cx + 4, 108, cz, forgedSteel, 'forged_metal', 1.0);
  drawLine6(g, cx + 4, 102, cz, cx - 4, 108, cz, forgedSteel, 'forged_metal', 1.0);

  // ---------------------------------------------------------------------------
  // 4. Suspended Cracked Verdigris-Bronze Funerary Bell (y = 58..88)
  //    Connected solidly to heavy iron yoke beam anchored into BOTH stone piers!
  // ---------------------------------------------------------------------------
  drawBeam6(g, cx - 17, 83, cz - 2, cx + 17, 83, cz + 2, wroughtIron, 'iron', 0, 3, 4);
  // Thick solid wrought-iron suspension cannon & collar anchoring bell crown to yoke (survives LOD1!)
  g.box(cx - 3, 77, cz - 2, cx + 3, 86, cz + 2, wroughtIron, 'iron');
  g.box(cx - 5, 81, cz - 1, cx + 5, 85, cz + 1, forgedSteel, 'forged_metal');

  // Sculpted hollow flared verdigris-bronze funerary bell (y = 58..79)
  const bellBot = 58;
  const bellTop = 79;
  for (let y = bellBot; y <= bellTop; y += 1) {
    const t = (y - bellBot) / (bellTop - bellBot); // 0 = wide bottom lip, 1 = shoulder dome
    const outerR = t < 0.25
      ? 10.6 - (t / 0.25) * 2.4
      : t < 0.82
        ? 8.2 - ((t - 0.25) / 0.57) * 2.6
        : 5.6 * Math.sqrt(Math.max(0.08, 1 - Math.pow((t - 0.82) / 0.18, 2)));
    const innerR = y >= bellTop - 2 ? 0 : Math.max(2.0, outerR - 2.3);
    const ri = Math.ceil(outerR + 1);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > outerR || d < innerR) continue;
        // Dramatic jagged dark crack slicing visibly up front-right bell flank!
        const ang = Math.atan2(dz, dx);
        const crackAng = 1.05 + Math.sin((y - bellBot) * 0.52) * 0.12;
        if (Math.abs(ang - crackAng) < 0.14 && y >= bellBot && y <= 73) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        g.set(wx, y, wz, verdigrisBell(wx, y, wz), 'brass');
      }
    }
  }
  // Sturdy attached wrought-iron clapper rod + heavy ball hanging right inside bell mouth
  // (connected all the way up to solid bell crown y=78 so zero floating voxels!)
  drawBeam6(g, cx - 1, 56, cz - 1, cx, 78, cz, wroughtIron, 'iron', 1, 0, 1);
  g.ellipsoid(cx, 57, cz, 2.5, 2.1, 2.5, forgedSteel, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Dry Wrought-Iron Censer & Pale-Teal Spectral Flame (y = 37..52)
  //    Clean 6-vox open air gap between spectral flame tips (51) & bell lip (58)!
  // ---------------------------------------------------------------------------
  // Grounded clawed iron tripod legs bolted straight onto altar slab (y = 36..44)
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + 0.78;
    drawLine6(g, cx + Math.cos(a) * 8.2, 36, cz + Math.sin(a) * 7.8, cx + Math.cos(a) * 5.4, 42, cz + Math.sin(a) * 5.2, wroughtIron, 'iron', 1.35);
  }
  drawTaperedCylinder(g, cx, 40, cz, 45, 5.2, 8.8, wroughtIron, 'iron');
  drawTaperedCylinder(g, cx, 44, cz, 46, 8.8, 9.2, forgedSteel, 'forged_metal', { hollowThickness: 1.8 });
  g.clearBox(cx - 5, 44, cz - 5, cx + 5, 47, cz + 5);
  // Dry dark ash mound + sculpted asymmetric swirling pale-teal spectral flame wisps (even 2x2!)
  g.ellipsoid(cx, 44, cz, 5.8, 1.8, 5.8, crackedStone, 'stone');
  stampEvenEmissiveBlock(g, cx - 4, 44, cz - 4, cx + 3, 47, cz + 3, spectralTeal);
  stampEvenEmissiveBlock(g, cx - 2, 48, cz - 2, cx + 1, 51, cz + 1, spectralTeal);
  // Two flickering curling side-wisp tongues keeping clean air gap beneath bell lip (y=58)
  stampEvenEmissiveBlock(g, cx, 52, cz, cx + 1, 53, cz + 1, spectralTeal);
  stampEvenEmissiveBlock(g, cx - 4, 48, cz + 2, cx - 3, 49, cz + 3, spectralTeal);
  stampEvenEmissiveBlock(g, cx + 2, 48, cz - 4, cx + 3, 49, cz - 3, spectralTeal);

  // Strict clip to even bounding box [4..83] x [0..111] x [4..75]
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
      id: `span_${entryId}_plinth_apron`,
      minX: -1.3,
      maxX: 1.3,
      minZ: 0.9,
      maxZ: 1.45,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_altar_table`,
      minX: -1.05,
      maxX: 1.05,
      minZ: -0.8,
      maxZ: 0.8,
      topY: 1.9,
      bottomY: 1.65,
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
  name: '幽钟骸骨祭坛火盆',
  nameEn: 'Sunken Bell Ossuary Brazier',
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
