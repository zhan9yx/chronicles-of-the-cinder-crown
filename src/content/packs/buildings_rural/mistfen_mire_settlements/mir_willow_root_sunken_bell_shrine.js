/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/mir_willow_root_sunken_bell_shrine.js
 * Willow-Root Sunken Bell Shrine (`mistfen_willow_mire`, `sunken_bell_order`).
 *
 * Sculpted at VS = 0.05m (exact target bounds 5.60m W x 5.60m H x 5.60m D):
 * - Half-sunken mossy peat crater & dry pale limestone shingle basin (ZERO static water!)
 * - Concentric weathered limestone bell-crypt plinth with stepped front approach stairs
 * - Carved limestone crypt archway (1.80m wide x 2.75m clear height, >= 1.30m target)
 *   backed by a romantic half-collapsed mossy apse ruin
 * - Ancient twisted weeping-willow root archway spiraling organically overhead to 5.60m,
 *   clasping weathered stone blocks tightly with sinuous strangler roots
 * - Cascading 2-vox weeping willow foliage drapes framing flanks while keeping arch & bell clear
 * - Hanging mossy verdigris bronze bell (`brass`) on iron-bound willow crossbeam with clapper
 * - Four carved stone pedestal braziers cradling pale-jade `emissive_rune` marsh-fire flames
 * - Giant terraced polypore shelf-fungi fans (`timber` caps + pale `sand` undersides)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  createMistfenPalette,
  drawBeam6,
  drawBracketFungus,
  drawLine6,
  drawMossDrape,
  drawPeatHummock,
  drawTaperedCurve6,
  drawVerdigrisBell,
  finishMistfenHandle,
  hash2,
  pinFootprintBounds,
} from './mistfen_helpers.js';

export const entryId = 'mir_willow_root_sunken_bell_shrine';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'sunken_bell_order';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'foliage',
  'brass',
  'iron',
  'emissive_rune',
  'fabric',
  'glass',
  'sand',
]);

function drawMarshFireBrazier(g, bx, yBase, bz, stoneFn, ironFn, fireFn, glassFn) {
  // Grounded carved mossy stone pedestal plinth
  g.box(bx - 4, yBase, bz - 4, bx + 4, yBase + 2, bz + 4, stoneFn, 'ashlar');
  g.box(bx - 3, yBase + 3, bz - 3, bx + 3, yBase + 11, bz + 3, stoneFn, 'ashlar');
  g.box(bx - 4, yBase + 12, bz - 4, bx + 4, yBase + 14, bz + 4, stoneFn, 'ashlar');
  // Dark forged-iron fire bowl cradle & corner prongs
  g.box(bx - 5, yBase + 15, bz - 5, bx + 5, yBase + 17, bz + 5, ironFn, 'iron');
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      g.box(bx + sx, yBase + 15, bz + sz, bx + sx, yBase + 21, bz + sz, ironFn, 'iron');
    }
  }
  // Grounded pale-jade spectral marsh-fire flame core behind translucent mist-glass rim
  g.box(bx - 3, yBase + 17, bz - 3, bx + 3, yBase + 22, bz + 3, fireFn, 'emissive_rune');
  g.box(bx - 2, yBase + 23, bz - 2, bx + 2, yBase + 26, bz + 2, fireFn, 'emissive_rune');
  g.box(bx - 1, yBase + 27, bz - 1, bx + 1, yBase + 29, bz + 1, fireFn, 'emissive_rune');
  // Low protective glass collar rim catching jade sheen
  g.box(bx - 4, yBase + 18, bz - 4, bx + 4, yBase + 20, bz - 4, glassFn, 'glass');
  g.box(bx - 4, yBase + 18, bz + 4, bx + 4, yBase + 20, bz + 4, glassFn, 'glass');
  g.box(bx - 4, yBase + 18, bz - 4, bx - 4, yBase + 20, bz + 4, glassFn, 'glass');
  g.box(bx + 4, yBase + 18, bz - 4, bx + 4, yBase + 20, bz + 4, glassFn, 'glass');
}

function buildGrid() {
  // Exact occupied target: X = 4..115 (112 vox = 5.60m), Y = 0..111 (112 vox = 5.60m), Z = 4..115 (112 vox = 5.60m)
  const dimX = 120;
  const dimY = 116;
  const dimZ = 120;
  const xMin = 4;
  const xMax = 115;
  const zMin = 4;
  const zMax = 115;
  const cx = 60;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const pal = createMistfenPalette();

  // ---------------------------------------------------------------------------
  // 1. Half-Sunken Peat Crater, Dry Pale Shingle Basin & Bell-Crypt Plinth (y = 0..14)
  // ---------------------------------------------------------------------------
  drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz, 55, 55, 5, pal.peatXZ, pal.shingleXZ, pal.mossGreen, 73);
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, pal.peatXZ, 'soil');

  // Stepped circular/octagonal weathered limestone bell-crypt plinth (y = 1..12)
  for (let dz = -44; dz <= 44; dz += 1) {
    for (let dx = -44; dx <= 44; dx += 1) {
      const d = Math.hypot(dx, dz);
      // Slight romantic sinking tilt along X
      const sink = Math.round(((dx + 44) / 88) * 1.5);
      if (d <= 44 && d >= 34) {
        g.box(cx + dx, 0, cz + dz, cx + dx, Math.max(2, 7 - sink), cz + dz, pal.mossyStone, 'stone');
      } else if (d < 34 && d >= 25) {
        g.box(cx + dx, 0, cz + dz, cx + dx, Math.max(4, 11 - sink), cz + dz, pal.limestone, 'ashlar');
      } else if (d < 25) {
        // Dry half-sunken silt & pale limestone shingle bowl floor directly beneath bell!
        g.box(cx + dx, 0, cz + dz, cx + dx, 4, cz + dz, pal.dryShingleSand, 'sand');
        if (hash2(cx + dx, cz + dz, 503) > 0.72) {
          g.set(cx + dx, 5, cz + dz, pal.mossGreen(cx + dx, 5, cz + dz), 'foliage');
        }
      }
    }
  }
  // Broad weathered mossy limestone steps ascending front (+Z) entrance
  for (let s = 0; s < 4; s += 1) {
    g.box(cx - 19, 0, cz + 43 - s * 4, cx + 19, 3 + s * 2, cz + 47 - s * 4, pal.limestone, 'ashlar');
  }
  // Dry flagstone sanctuary stepping path through arch center
  g.box(cx - 15, 0, cz - 24, cx + 15, 5, cz + 26, pal.dryShingleSand, 'sand');
  g.box(cx - 11, 5, cz - 20, cx + 11, 6, cz + 22, pal.limestone, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Weathered Limestone Bell-Crypt Archway & Broken Rear Apse Ruin
  // ---------------------------------------------------------------------------
  const archHalfW = 18; // 36 vox = 1.80m clear arch width (>= 1.30m!)
  const archSpringY = 44;
  const archTopY = 66;  // 2.75m+ clear apex over plinth!
  const archZ = cz + 8;

  // Massive carved stone crypt piers flanking open arch
  for (const sx of [-1, 1]) {
    const px = cx + sx * (archHalfW + 5);
    g.box(px - 6, 4, archZ - 7, px + 6, archSpringY + 2, archZ + 7, pal.limestone, 'ashlar');
    // Stepped stone cornice springer caps
    g.box(px - 8, archSpringY, archZ - 9, px + 8, archSpringY + 4, archZ + 9, pal.mossyStone, 'stone');
    // Recessed glowing pale-jade rune tablet glyph inlaid in front pier faces!
    g.box(px - 2, 18, archZ + 6, px + 2, 34, archZ + 7, pal.paleJadeFire, 'emissive_rune');
    // Moss creeping up weathered pier flanks
    for (let my = 8; my <= 38; my += 6) {
      if (hash2(px, my, 509) > 0.35) {
        g.box(px + sx * 6, my, archZ - 3, px + sx * 7, my + 4, archZ + 2, pal.mossGreen, 'foliage');
      }
    }
  }
  // Curved weathered stone arch voussoir ring over bell sanctuary
  for (let y = archSpringY; y <= archTopY + 8; y += 1) {
    for (let x = cx - archHalfW - 9; x <= cx + archHalfW + 9; x += 1) {
      const d = Math.hypot((x - cx) / archHalfW, (y - archSpringY) / (archTopY - archSpringY));
      if (d >= 0.98 && d <= 1.34) {
        g.box(x, y, archZ - 6, x, y, archZ + 6, (y > archTopY + 2 ? pal.mossyStone : pal.limestone), 'ashlar');
      }
    }
  }
  // Carve central stone arch & clear sightline strictly open (X = 42..78, Y = 7..65)
  for (let y = 7; y <= archTopY; y += 1) {
    for (let x = cx - archHalfW; x <= cx + archHalfW; x += 1) {
      if (y > archSpringY) {
        const nx = (x - cx) / archHalfW;
        const ny = (y - archSpringY) / (archTopY - archSpringY);
        if (nx * nx + ny * ny > 1.0) continue;
      }
      g.clearBox(x, y, cz - 14, x, y, cz + 26);
    }
  }
  // Restored flat stone sanctuary floor cleanly at y = 5..6
  g.box(cx - 14, 4, cz - 20, cx + 14, 6, cz + 22, pal.limestone, 'ashlar');

  // Romantic half-collapsed rear limestone apse wall (Z = cz - 29 .. cz - 20)
  for (let a = -1.1; a <= 1.1; a += 0.05) {
    const rx = Math.round(cx + Math.sin(a) * 32);
    const rz = Math.round(cz - Math.cos(a) * 28);
    // Ruined stepped parapet profile higher at center flank, jaggedly broken near top
    const ruinH = Math.round(30 + Math.cos(a * 1.4) * 18 + (hash2(rx, rz, 521) - 0.5) * 9);
    g.box(rx - 3, 4, rz - 3, rx + 3, ruinH, rz + 3, pal.limestone, 'ashlar');
    if (hash2(rx, ruinH, 523) > 0.42) {
      g.box(rx - 2, ruinH, rz - 2, rx + 2, ruinH + 2, rz + 2, pal.mossGreen, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Ancient Twisted Weeping-Willow Root Archway (peaking cleanly at y = 111!)
  // ---------------------------------------------------------------------------
  // Massive left (-X) weeping willow trunk spiraling upward & embracing arch!
  const leftTrunk = [
    [18, 0, 56], [20, 18, 52], [24, 38, 60], [28, 58, 66], [38, 76, 62],
    [52, 90, 58], [66, 98, 56], [78, 92, 60],
  ];
  drawTaperedCurve6(g, leftTrunk, 7.2, 2.8, pal.willowBark, 'timber', 'endgrain', pal.endgrain);

  // Massive right (+X) ancient willow trunk counter-spiraling & braiding overhead!
  const rightTrunk = [
    [102, 0, 62], [100, 18, 66], [96, 38, 58], [92, 58, 54], [80, 76, 58],
    [66, 90, 62], [52, 98, 64], [40, 92, 60],
  ];
  drawTaperedCurve6(g, rightTrunk, 7.0, 2.8, pal.willowBark, 'timber', 'endgrain', pal.endgrain);

  // Sinuous thick strangler roots clasping limestone plinth & crypt piers firmly into peat!
  const roots = [
    [[18, 12, 56], [10, 4, 42], [14, 0, 28]],
    [[18, 16, 56], [14, 6, 76], [20, 0, 92]],
    [[24, 24, 60], [34, 14, 70], [38, 4, 80]],
    [[24, 34, 60], [38, 22, 46], [42, 8, 34]],
    [[102, 12, 62], [110, 4, 44], [104, 0, 28]],
    [[102, 18, 62], [106, 6, 80], [98, 0, 94]],
    [[96, 26, 58], [86, 14, 70], [82, 4, 80]],
    [[96, 34, 58], [84, 20, 44], [78, 8, 34]],
  ];
  for (const rPts of roots) {
    drawTaperedCurve6(g, rPts, 3.6, 1.5, pal.willowBark, 'timber');
  }

  // Sweeping upper crown canopy limbs reaching cleanly to y = 109..111 (5.60m!)
  const crownBranches = [
    [[52, 90, 58], [40, 102, 50], [26, 98, 44]],
    [[66, 98, 56], [60, 107, 60], [48, 106, 70]],
    [[66, 90, 62], [78, 103, 52], [92, 98, 46]],
    [[52, 98, 64], [62, 108, 56], [76, 104, 72]],
  ];
  for (const bPts of crownBranches) {
    drawTaperedCurve6(g, bPts, 3.0, 1.4, pal.willowBark, 'timber');
  }
  // Lush rounded weeping willow crown leaf clusters peaking naturally at y = 111 (5.60m!)
  const canopyPuffs = [
    [60, 104, 60, 15, 7, 14], [40, 100, 52, 13, 6, 13], [80, 100, 56, 13, 6, 13],
    [28, 96, 48, 12, 6, 12], [92, 95, 50, 12, 6, 12], [58, 101, 74, 12, 6, 10],
    [60, 100, 44, 12, 6, 10], [44, 98, 70, 10, 5, 10], [76, 98, 70, 10, 5, 10],
    [24, 94, 64, 9, 5, 10], [94, 94, 66, 9, 5, 10],
  ];
  for (const [px, py, pz, rx, ry, rz] of canopyPuffs) {
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const lobe = 0.08 * Math.sin(dx * 0.45 + dz * 0.35);
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) + lobe;
          if (d > 1.0) continue;
          const qy = Math.min(111, py + dy);
          if (g.inBounds(px + dx, qy, pz + dz)) {
            g.set(px + dx, qy, pz + dz, pal.willowLeaf(px + dx, qy, pz + dz), 'foliage');
          }
        }
      }
    }
  }
  // Cascading weeping willow foliage curtains anchored directly into solid canopy puffs!
  // (Keep center front archway X = 43..77 clear so bell silhouette shines brightly!)
  const curtainAnchors = [
    [22, 96, 48, 36], [26, 96, 56, 32], [32, 98, 44, 28], [24, 95, 66, 30], [18, 94, 58, 26],
    [96, 95, 48, 36], [92, 96, 56, 32], [86, 97, 46, 28], [94, 95, 66, 30], [100, 94, 60, 26],
    [54, 101, 38, 30], [66, 101, 38, 32], [44, 99, 44, 26], [76, 99, 44, 26],
    [40, 98, 72, 24], [80, 98, 72, 24], [32, 96, 68, 22], [88, 96, 68, 22],
  ];
  for (const [fx, fy, fz, len] of curtainAnchors) {
    // Guarantee solid 6-connected stem upward into canopy core before draping down
    g.box(fx, fy, fz, fx + 1, fy + 4, fz + 1, pal.willowLeaf, 'foliage');
    drawMossDrape(g, fx, fy, fz, len, pal.willowLeaf, fx + fz);
  }

  // ---------------------------------------------------------------------------
  // 4. Hanging Mossy Verdigris Bronze Bell & Iron Cross-Yoke (centerpiece!)
  // ---------------------------------------------------------------------------
  // Heavy iron-bound gnarled willow yoke beam anchored cleanly into both arch sides
  drawBeam6(g, 30, 74, archZ - 2, 90, 74, archZ - 2, pal.willowBark, 'timber', 2, 3, 3);
  g.box(cx - 5, 72, archZ - 4, cx + 5, 78, archZ + 3, pal.ironDark, 'iron');
  // Dramatic hanging verdigris bronze bell centered cleanly in archway (X=60, Y=40..66, Z=66)
  drawVerdigrisBell(g, cx, 40, archZ - 1, 24, 11.2, pal.verdigrisBronze, pal.ironDark, pal.mossGreen, true);
  // Connect bell crown yoke up solidly to heavy iron-bound willow beam
  g.box(cx - 3, 64, archZ - 3, cx + 3, 74, archZ + 2, pal.ironDark, 'iron');
  // Tattered slate/ivory Sunken Bell Order ceremonial prayer ribbon hanging visibly beside yoke
  g.box(cx + 12, 73, archZ - 2, cx + 16, 76, archZ + 4, pal.ironDark, 'iron');
  for (let dy = 0; dy < 24; dy += 1) {
    const sway = Math.round(Math.sin(dy * 0.3) * 1.1);
    const col = (x, y, z) => (dy === 3 || dy === 14 ? 0xb59c5b : pal.clothSlate(x, y, z));
    g.box(cx + 12 + sway, 73 - dy, archZ + 2, cx + 16 + sway, 73 - dy, archZ + 4, col, 'fabric');
  }

  // ---------------------------------------------------------------------------
  // 5. Four Glowing Pale-Jade `emissive_rune` Marsh-Fire Braziers
  // ---------------------------------------------------------------------------
  const braziers = [
    [cx - 29, 5, cz + 38],
    [cx + 29, 5, cz + 38],
    [cx - 31, 6, cz - 26],
    [cx + 31, 6, cz - 26],
  ];
  for (const [bx, by, bz] of braziers) {
    drawMarshFireBrazier(g, bx, by, bz, pal.limestone, pal.ironDark, pal.paleJadeFire, pal.mistGlass);
  }

  // ---------------------------------------------------------------------------
  // 6. Giant Terraced Bracket Shelf-Fungi Fans (`timber` caps + pale `sand` gills)
  // ---------------------------------------------------------------------------
  drawBracketFungus(g, 15, 22, 54, -1, 0, 8.2, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, 16, 30, 58, -1, 1, 6.2, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, 20, 44, 62, -1, 0, 5.4, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, 105, 20, 62, 1, 0, 8.4, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, 104, 29, 66, 1, 1, 6.0, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, 99, 43, 56, 1, 0, 5.2, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  // Small shelf fungi clustering on weathered crypt pier corners
  drawBracketFungus(g, cx - 29, 16, archZ + 2, -1, 1, 4.6, pal.fungiTop, pal.fungiGill, 'timber', 'sand');
  drawBracketFungus(g, cx + 29, 14, archZ + 2, 1, 1, 4.8, pal.fungiTop, pal.fungiGill, 'timber', 'sand');

  // Swamp ferns encircling the half-sunken peat rim
  for (const [fx, fz] of [[12, 22], [108, 22], [14, 96], [106, 98], [40, 14], [82, 14]]) {
    for (let b = 0; b < 4; b += 1) {
      const a = b * 1.57 + hash2(fx, fz, b) * 0.5;
      drawLine6(g, fx, 2, fz, fx + Math.round(Math.cos(a) * 4), 7 + (b % 3), fz + Math.round(Math.sin(a) * 4), pal.mossGreen, 'foliage', 0.9);
    }
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_peat_crater_rim`,
      minX: -2.8,
      maxX: 2.8,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
    Object.freeze({
      id: `span_${entryId}_limestone_steps`,
      minX: -0.95,
      maxX: 0.95,
      minZ: 1.4,
      maxZ: 2.35,
      topY: 0.5,
      bottomY: 0.05,
      normal: Object.freeze({ x: 0, y: 0.85, z: 0.52 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_plinth`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -1.65,
      maxZ: 1.65,
      topY: 0.35,
      bottomY: 0.05,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMistfenHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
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
  name: '柳根沉钟沼祠',
  nameEn: 'Willow-Root Sunken Bell Shrine',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
