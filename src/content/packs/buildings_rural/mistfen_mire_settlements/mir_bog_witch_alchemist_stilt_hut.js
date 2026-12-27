/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/mir_bog_witch_alchemist_stilt_hut.js
 * Bog-Witch Alchemist Stilt Hut (`mistfen_willow_mire`, `neutral_mistfen_apothecary_coven`).
 *
 * Sculpted at VS = 0.05m (exact target bounds 6.40m W x 5.80m H x 5.60m D):
 * - Grounded mossy peat hummock & dry marsh shingle apron (ZERO static water)
 * - Crooked mossy cypress pilings with flared roots & diagonal cross-braces
 * - Elevated wrap-around plank deck & broad 1.20m-wide cleated plank ramp
 * - Wattle-and-daub apothecary cottage with crooked timber framing & rear lean-to alcove
 * - Honest unobstructed 1.10m x 1.90m arched doorway opening into glowing potion chamber
 * - Glowing pale-teal potion windows (`emissive_rune`) behind clear `glass` & 2-vox mullions
 * - Steep peaked bowed mossy-thatch witch-hat gable roof with weeping moss & carved finial
 * - Hanging catenary drying herb garlands across front eaves & porch
 * - Crooked mossy stone chimney peaking at exact 5.80m (`y = 115`)
 * - Strictly DRY hollow cast-iron cauldron on porch (`fluidContainers` dryShell: true)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  createMistfenPalette,
  drawBeam6,
  drawBracketFungus,
  drawDryCauldron,
  drawHangingLantern,
  drawHerbGarland,
  drawLine6,
  drawMossDrape,
  drawPeatHummock,
  drawReedBundle,
  drawTaperedCurve6,
  drawWindowXY,
  drawWindowZY,
  finishMistfenHandle,
  hash2,
  pinFootprintBounds,
} from './mistfen_helpers.js';

export const entryId = 'mir_bog_witch_alchemist_stilt_hut';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'plaster',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cauldron_bog_witch_porch',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.85, y: 1.75, z: 0.95 }),
    rimY: 2.0,
    capacityLiters: 85,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function buildGrid() {
  // Exact occupied target: X = 4..131 (128 vox = 6.40m), Y = 0..115 (116 vox = 5.80m), Z = 4..115 (112 vox = 5.60m)
  const dimX = 136;
  const dimY = 120;
  const dimZ = 120;
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const pal = createMistfenPalette();

  // Structural metrics
  const deckY = 24;   // 1.25m elevated porch surface (topY = 1.25m)
  const hutX0 = 32;
  const hutX1 = 94;
  const hutZ0 = 26;
  const hutZ1 = 74;
  const wallTopY = 62;
  const roofCenterZ = 50;
  const ridgeBaseY = 104;

  // ---------------------------------------------------------------------------
  // 1. Dry Mossy Peat Hummock & Marsh Shingle Base (y = 0..5)
  // ---------------------------------------------------------------------------
  drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz - 4, 62, 54, 4, pal.peatXZ, pal.shingleXZ, pal.mossGreen, 31);
  // Extra dry shingle stepping-stone apron in front of plank ramp (+Z)
  for (const [sx, sz, sr] of [[58, 108, 7], [68, 104, 8], [76, 109, 6], [48, 100, 6]]) {
    for (let dz = -sr; dz <= sr; dz += 1) {
      for (let dx = -sr; dx <= sr; dx += 1) {
        if (Math.hypot(dx, dz) > sr) continue;
        const qz = Math.min(zMax, sz + dz);
        g.box(sx + dx, 0, qz, sx + dx, 1, qz, pal.shingleXZ, 'stone');
      }
    }
  }
  // Smoothly blend east/west/south/north cardinal hummock edges so pinned toes read organically
  drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz, 63.5, 55.5, 2, pal.peatXZ, pal.shingleXZ, pal.mossGreen, 37);
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, pal.peatXZ, 'soil');

  // ---------------------------------------------------------------------------
  // 2. Crooked Mossy Cypress Pilings & Sub-Deck Cross-Bracing (y = 0..24)
  // ---------------------------------------------------------------------------
  const pilings = [
    [28, 22, 0, 1], [62, 22, -1, 0], [96, 22, 1, -1], [118, 24, 1, 1],
    [28, 52, -1, 0], [96, 52, 1, 1], [118, 54, 0, -1],
    [28, 84, -1, 1], [52, 84, 1, 0], [76, 84, -1, -1], [98, 84, 1, 0], [118, 84, 0, 1],
  ];
  for (const [px, pz, leanX, leanZ] of pilings) {
    // Flared cypress knee roots gripping peat hummock
    for (let k = 0; k < 4; k += 1) {
      const a = (k * Math.PI) / 2 + hash2(px, pz, k + 3) * 0.6;
      const rx = px + Math.round(Math.cos(a) * 6);
      const rz = pz + Math.round(Math.sin(a) * 6);
      drawTaperedCurve6(g, [[rx, 0, rz], [px + Math.round(Math.cos(a) * 3), 5, pz + Math.round(Math.sin(a) * 3)], [px, 10, pz]], 1.4, 2.0, pal.cypressBark, 'timber');
    }
    drawTaperedCurve6(g, [[px, 0, pz], [px + leanX, 12, pz + leanZ], [px, deckY + 1, pz]], 2.4, 2.0, pal.cypressBark, 'timber');
    // Iron binding collar below deck
    g.box(px - 2, deckY - 4, pz - 2, px + 2, deckY - 3, pz + 2, pal.ironDark, 'iron');
    // Bracket fungi growing on damp front/side pilings
    if (hash2(px, pz, 43) > 0.45) {
      drawBracketFungus(g, px + (px < cx ? -2 : 2), 9 + Math.floor(hash2(px, pz, 53) * 7), pz, px < cx ? -1 : 1, 0, 4.2, pal.fungiTop, pal.fungiGill, 'timber', 'endgrain');
    }
  }
  // Sub-deck diagonal cypress cross-braces tying pilings rigidly together
  drawBeam6(g, 28, 6, 84, 52, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 52, 6, 84, 28, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 76, 6, 84, 98, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 98, 6, 84, 118, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 118, 6, 24, 118, deckY - 2, 54, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 118, 6, 54, 118, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 28, 6, 22, 28, deckY - 2, 52, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 28, 6, 52, 28, deckY - 2, 84, pal.cypressBark, 'timber', 1, 1, 1);

  // Heavy deck joist beams under boardwalk
  for (let bz = 22; bz <= 84; bz += 15) {
    g.box(24, deckY - 3, bz - 1, 122, deckY - 1, bz + 1, pal.cypressBark, 'timber');
  }
  for (let bx = 28; bx <= 118; bx += 22) {
    g.box(bx - 1, deckY - 3, 20, bx + 1, deckY - 1, 88, pal.cypressBark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Wrap-Around Elevated Stilt Porch Deck & Broad Plank Ramp (y = 24)
  // ---------------------------------------------------------------------------
  g.box(24, deckY - 1, 20, 122, deckY, 88, pal.cypressDeckXZ, 'timber');
  // Exposed log ends poking out deck front & sides
  for (let ex = 28; ex <= 118; ex += 18) {
    g.box(ex - 1, deckY - 3, 87, ex + 1, deckY - 1, 90, pal.endgrain, 'endgrain');
    g.box(ex - 1, deckY - 3, 18, ex + 1, deckY - 1, 21, pal.endgrain, 'endgrain');
  }
  // Porch corner posts (front + side veranda awning supports)
  const porchPosts = [
    [26, 86, 56], [49, 86, 56], [79, 86, 56], [98, 86, 58], [120, 86, 58],
    [120, 56, 58], [120, 22, 58], [26, 22, 42], [26, 54, 42],
  ];
  for (const [px, pz, topY] of porchPosts) {
    g.box(px - 1, deckY, pz - 1, px + 1, topY, pz + 1, pal.cypressBark, 'timber');
    g.box(px - 1, topY, pz - 1, px + 1, topY + 1, pz + 1, pal.ironDark, 'iron');
  }
  // Rustic crooked porch railings (leaving ramp opening X = 51..77 completely clear!)
  const rails = [
    [26, 86, 49, 86], [79, 86, 120, 86], [120, 22, 120, 86], [26, 22, 26, 86],
  ];
  for (const [x0, z0, x1, z1] of rails) {
    drawBeam6(g, x0, deckY + 14, z0, x1, deckY + 14, z1, pal.cypressBark, 'timber', 1, 1, 1);
    drawBeam6(g, x0, deckY + 6, z0, x1, deckY + 6, z1, pal.cypressBark, 'timber', 1, 1, 1);
    const len = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    const steps = Math.max(2, Math.floor(len / 8));
    for (let i = 1; i < steps; i += 1) {
      const f = i / steps;
      const bx = Math.round(x0 + (x1 - x0) * f);
      const bz = Math.round(z0 + (z1 - z0) * f);
      g.box(bx, deckY, bz, bx + 1, deckY + 14, bz + 1, pal.cypressBark, 'timber');
    }
  }
  // Broad 24-vox-wide (1.20m) cleated plank ramp descending from Z=88 (y=24) to Z=113 (y=2)
  const rampX0 = 52;
  const rampX1 = 75;
  for (let s = 0; s <= 25; s += 1) {
    const rz = 88 + s;
    const ry = Math.max(1, Math.round(deckY - s * 0.88));
    g.box(rampX0, 0, rz, rampX0 + 2, ry, rz, pal.cypressBark, 'timber');
    g.box(rampX1 - 2, 0, rz, rampX1, ry, rz, pal.cypressBark, 'timber');
    // Raised traction cleat every 4 voxels
    const cleat = (s % 4 === 0) ? 1 : 0;
    g.box(rampX0, Math.max(1, ry - 1), rz, rampX1, ry + cleat, rz, pal.cypressDeckXZ, 'timber');
  }
  // Crooked handrails flanking plank ramp
  for (const rx of [rampX0, rampX1 - 1]) {
    drawBeam6(g, rx, deckY + 14, 86, rx, 14, 112, pal.cypressBark, 'timber', 1, 1, 1);
    g.box(rx, 1, 111, rx + 1, 15, 113, pal.cypressBark, 'timber');
    g.box(rx, 6, 99, rx + 1, 22, 100, pal.cypressBark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 4. Crooked Apothecary Cottage Walls & Rear Lean-To Alcove (y = 25..62)
  // ---------------------------------------------------------------------------
  for (let y = deckY + 1; y <= wallTopY; y += 1) {
    // Subtle fairy-tale jetty flare on upper walls!
    const flare = y >= 48 ? 1 : 0;
    const x0 = hutX0 - flare;
    const x1 = hutX1 + flare;
    const z0 = hutZ0 - flare;
    const z1 = hutZ1 + flare;
    // Front (+Z) & rear (-Z) wattle-and-daub plaster walls (3 vox thick)
    g.box(x0, y, z1 - 2, x1, y, z1, pal.bogPlaster, 'plaster');
    g.box(x0, y, z0, x1, y, z0 + 2, pal.bogPlaster, 'plaster');
    // Side walls (-X, +X)
    g.box(x0, y, z0, x0 + 2, y, z1, pal.bogPlaster, 'plaster');
    g.box(x1 - 2, y, z0, x1, y, z1, pal.bogPlaster, 'plaster');
  }
  // Solid interior timber floor & shadowed potion shelves (visible through doorway!)
  g.box(hutX0 + 1, deckY, hutZ0 + 1, hutX1 - 1, deckY + 1, hutZ1 - 1, pal.cypressDeckXZ, 'timber');
  // Apothecary interior potion shelf against back wall (away from windows)
  g.box(46, deckY + 2, hutZ0 + 3, 76, deckY + 34, hutZ0 + 7, pal.cypressXY, 'timber');
  for (let sy = deckY + 10; sy <= deckY + 28; sy += 9) {
    for (let sx = 49; sx <= 73; sx += 5) {
      const bottleCol = hash2(sx, sy, 307) > 0.45 ? pal.paleTealGlow : pal.amberLanternGlow;
      g.box(sx, sy, hutZ0 + 6, sx + 2, sy + 4, hutZ0 + 8, bottleCol, 'emissive_rune');
    }
  }
  // Interior apothecary worktable & glowing mortar flask
  g.box(76, deckY + 2, 48, 88, deckY + 12, 60, pal.cypressDeckXZ, 'timber');
  g.box(80, deckY + 13, 52, 83, deckY + 18, 55, pal.paleTealGlow, 'emissive_rune');
  // Rear herb-storage lean-to alcove (X = 48..84, Z = 13..26) for rich back elevation
  g.box(48, deckY + 1, 14, 84, 42, 26, pal.cypressXY, 'timber');
  g.clearBox(52, deckY + 2, 16, 80, 39, 25);
  // Sloping lean-to mossy thatch roof over rear alcove
  for (let s = 0; s <= 15; s += 1) {
    const rz = 27 - s;
    const ry = Math.round(48 - s * 0.72);
    g.box(45, ry, rz, 87, ry + 2, rz + 1, pal.marshThatch, 'thatch');
    if (s > 3 && hash2(s, 7, 311) > 0.35) {
      g.box(47 + (s % 5) * 7, ry + 2, rz, 54 + (s % 5) * 7, ry + 3, rz + 1, pal.mossGreen, 'foliage');
    }
  }
  // Lean-to timber corner posts resting on peat-anchored stone blocks
  for (const lx of [48, 82]) {
    g.box(lx, 0, 14, lx + 2, 39, 16, pal.cypressBark, 'timber');
    g.box(lx - 1, 0, 13, lx + 3, 5, 17, pal.mossyStone, 'stone');
  }

  // Timber frame corner posts, belt rail & diagonal half-timber braces
  const hutCorners = [
    [hutX0, hutZ0], [hutX1 - 2, hutZ0], [hutX0, hutZ1 - 2], [hutX1 - 2, hutZ1 - 2],
  ];
  for (const [hx, hz] of hutCorners) {
    g.box(hx - 1, deckY, hz - 1, hx + 3, wallTopY + 1, hz + 3, pal.cypressBark, 'timber');
  }
  g.box(hutX0 - 2, 46, hutZ0 - 2, hutX1 + 2, 48, hutZ1 + 2, pal.cypressBark, 'timber');
  g.clearBox(hutX0 + 3, 46, hutZ0 + 3, hutX1 - 3, 48, hutZ1 - 3);
  g.box(hutX0 - 2, wallTopY - 1, hutZ0 - 2, hutX1 + 2, wallTopY + 2, hutZ1 + 2, pal.cypressBark, 'timber');
  g.clearBox(hutX0 + 3, wallTopY - 1, hutZ0 + 3, hutX1 - 3, wallTopY + 2, hutZ1 - 3);
  // Half-timber crooked X-braces on visible front/side plaster bays
  drawBeam6(g, hutX0 + 1, 26, hutZ1, hutX0 + 15, 45, hutZ1, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, hutX0 + 1, 26, hutZ0 - 1, hutX0 + 15, 45, hutZ0 - 1, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, hutX1 - 1, 26, hutZ1, hutX1 - 15, 45, hutZ1, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, hutX1, 26, hutZ0 + 2, hutX1, 45, hutZ0 + 16, pal.cypressBark, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 5. Honest Open 1.10m (22-vox) Arched Doorway (+Z, X = 53..74, Y = 25..62)
  // ---------------------------------------------------------------------------
  const doorX0 = 53;
  const doorX1 = 74;
  const doorCx = 64;
  const doorTopY = 58;
  // Clear full doorway opening through front wall & belt rail!
  for (let y = deckY + 1; y <= doorTopY; y += 1) {
    for (let x = doorX0; x <= doorX1; x += 1) {
      if (y > doorTopY - 6) {
        const dx = (x - doorCx) / 11;
        const dy = (y - (doorTopY - 6)) / 6;
        if (dx * dx + dy * dy > 1.0) continue;
      }
      g.clearBox(x, y, hutZ1 - 4, x, y, hutZ1 + 3);
    }
  }
  // Heavy crooked cypress arched doorframe & threshold slab
  g.box(doorX0 - 3, deckY + 1, hutZ1 - 2, doorX0 - 1, doorTopY - 5, hutZ1 + 2, pal.cypressBark, 'timber');
  g.box(doorX1 + 1, deckY + 1, hutZ1 - 2, doorX1 + 3, doorTopY - 5, hutZ1 + 2, pal.cypressBark, 'timber');
  for (let y = doorTopY - 6; y <= doorTopY + 3; y += 1) {
    for (let x = doorX0 - 3; x <= doorX1 + 3; x += 1) {
      const d = Math.hypot((x - doorCx) / 11, (y - (doorTopY - 6)) / 6);
      if (d >= 0.94 && d <= 1.25) {
        g.box(x, y, hutZ1 - 2, x, y, hutZ1 + 2, pal.cypressBark, 'timber');
      }
    }
  }
  // Open wooden door leaf swung inward inside -X jamb (never blocking opening!)
  g.box(doorX0, deckY + 2, hutZ1 - 16, doorX0 + 2, doorTopY - 6, hutZ1 - 3, pal.cypressZY, 'timber');
  g.box(doorX0 + 2, deckY + 14, hutZ1 - 13, doorX0 + 3, deckY + 17, hutZ1 - 10, pal.agedBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Glowing Pale-Teal Potion Windows (`emissive_rune` + `glass` + mullions)
  // ---------------------------------------------------------------------------
  // Front-left small apothecary casement
  drawWindowXY(g, 42, 34, hutZ1, 1, 5, 11, {
    frameFn: pal.cypressBark,
    sillFn: pal.cypressDeckXZ,
    glowFn: pal.paleTealGlow,
    glassFn: pal.mistGlass,
    arched: true,
  });
  // Front-right large bay potion window
  drawWindowXY(g, 85, 33, hutZ1, 1, 5, 12, {
    frameFn: pal.cypressBark,
    sillFn: pal.cypressDeckXZ,
    glowFn: pal.paleTealGlow,
    glassFn: pal.mistGlass,
    arched: true,
  });
  // Side +X potion window overlooking cauldron porch
  drawWindowZY(g, hutX1, 1, 34, 52, 6, 13, {
    frameFn: pal.cypressBark,
    sillFn: pal.cypressDeckXZ,
    glowFn: pal.paleTealGlow,
    glassFn: pal.mistGlass,
    arched: true,
  });
  // Side -X round-ish upper potion loft window
  drawWindowZY(g, hutX0, -1, 36, 48, 5, 11, {
    frameFn: pal.cypressBark,
    sillFn: pal.cypressDeckXZ,
    glowFn: pal.paleTealGlow,
    glassFn: pal.mistGlass,
    arched: true,
  });
  // Rear upper attic potion glow window (X = 63, Z = hutZ0)
  drawWindowXY(g, 63, 49, hutZ0, -1, 5, 9, {
    frameFn: pal.cypressBark,
    sillFn: pal.cypressDeckXZ,
    glowFn: pal.paleTealGlow,
    glassFn: pal.mistGlass,
    arched: true,
  });

  // Fill front/rear gable plaster triangles cleanly
  for (let y = wallTopY; y <= ridgeBaseY - 4; y += 1) {
    const t = (y - wallTopY) / Math.max(1, ridgeBaseY - 4 - wallTopY);
    const halfSpan = Math.max(0, Math.round(24 * (1 - t * 0.94)));
    g.box(hutX0 + 1, y, roofCenterZ - halfSpan, hutX0 + 3, y, roofCenterZ + halfSpan, pal.bogPlaster, 'plaster');
    g.box(hutX1 - 3, y, roofCenterZ - halfSpan, hutX1 - 1, y, roofCenterZ + halfSpan, pal.bogPlaster, 'plaster');
  }
  // Enrich +X and -X upper gable plaster triangles with crooked half-timber studs & glowing attic loft window!
  for (const gx of [hutX0 + 1, hutX1 - 1]) {
    const dir = gx > cx ? 1 : -1;
    // Vertical king-post & collar tie across gable plaster
    g.box(gx - 1, wallTopY, roofCenterZ - 1, gx + 1, ridgeBaseY - 8, roofCenterZ + 1, pal.cypressBark, 'timber');
    g.box(gx - 1, wallTopY + 12, roofCenterZ - 15, gx + 1, wallTopY + 14, roofCenterZ + 15, pal.cypressBark, 'timber');
    // Diagonal queen braces framing gable peak
    drawBeam6(g, gx, wallTopY + 1, roofCenterZ - 18, gx, wallTopY + 12, roofCenterZ - 10, pal.cypressBark, 'timber', 1, 1, 1);
    drawBeam6(g, gx, wallTopY + 1, roofCenterZ + 18, gx, wallTopY + 12, roofCenterZ + 10, pal.cypressBark, 'timber', 1, 1, 1);
    // Glowing arched apothecary attic window in +X gable triangle
    if (dir > 0) {
      drawWindowZY(g, hutX1 - 1, 1, wallTopY + 15, roofCenterZ, 5, 10, {
        frameFn: pal.cypressBark,
        sillFn: pal.cypressDeckXZ,
        glowFn: pal.paleTealGlow,
        glassFn: pal.mistGlass,
        arched: true,
      });
    }
  }
  // Bowed overhanging thatch slopes running along X axis with organic witch-hat sag
  const roofX0 = 20;
  const roofX1 = 104;
  for (let x = roofX0; x <= roofX1; x += 1) {
    const tx = (x - (roofX0 + roofX1) * 0.5) / ((roofX1 - roofX0) * 0.5);
    // Charming bowed swoop: slightly taller at crooked gables, dipped subtly in middle
    const ridgeY = Math.round(ridgeBaseY - 3 + tx * tx * 5);
    const eaveY = 57;
    const steps = 38;
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      const y = Math.round(ridgeY - (ridgeY - eaveY) * Math.pow(f, 0.84));
      const zSpread = Math.round(f * 34 + f * f * 5); // flared scalloped eaves!
      const thatchThick = 4;
      for (const side of [-1, 1]) {
        const rz = roofCenterZ + side * zSpread;
        g.box(x, y, rz - (side > 0 ? 1 : 2), x, y + thatchThick, rz + (side > 0 ? 2 : 1), pal.marshThatch, 'thatch');
        // Lush moss pillows clinging to shady thatch courses
        const mossChance = hash2(x >> 2, rz >> 2, 347) + (side < 0 ? 0.16 : 0) + (f > 0.55 ? 0.12 : 0);
        if (mossChance > 0.68) {
          g.box(x, y + thatchThick, rz - 1, x, y + thatchThick + 1 + (mossChance > 0.86 ? 1 : 0), rz + 1, pal.mossGreen, 'foliage');
        }
      }
    }
    // Thick braided thatch ridge cap
    g.box(x, ridgeY + 2, roofCenterZ - 3, x, ridgeY + 6, roofCenterZ + 3, pal.marshThatch, 'thatch');
    if (hash2(x >> 1, roofCenterZ, 353) > 0.48) {
      g.box(x, ridgeY + 6, roofCenterZ - 2, x, ridgeY + 7, roofCenterZ + 2, pal.mossGreen, 'foliage');
    }
  }
  // Exposed timber rafter tails underneath front/rear roof eaves
  for (let rx = roofX0 + 4; rx <= roofX1 - 4; rx += 10) {
    drawBeam6(g, rx, 58, roofCenterZ + 30, rx, 56, roofCenterZ + 37, pal.cypressBark, 'timber', 1, 1, 0);
    drawBeam6(g, rx, 58, roofCenterZ - 30, rx, 56, roofCenterZ - 37, pal.cypressBark, 'timber', 1, 1, 0);
  }
  // Carved crooked gable bargeboards & finial at +X & -X peaks
  for (const gx of [roofX0 + 1, roofX1 - 1]) {
    drawBeam6(g, gx, 56, roofCenterZ - 38, gx, ridgeBaseY + 3, roofCenterZ, pal.cypressBark, 'timber', 1, 2, 2);
    drawBeam6(g, gx, 56, roofCenterZ + 38, gx, ridgeBaseY + 3, roofCenterZ, pal.cypressBark, 'timber', 1, 2, 2);
    // Crossed crooked ridge finial horns
    drawLine6(g, gx, ridgeBaseY + 3, roofCenterZ, gx + (gx < cx ? -3 : 3), ridgeBaseY + 10, roofCenterZ - 2, pal.cypressBark, 'timber', 1.1);
  }
  // Veranda sloping awning roof sheltering front & +X cauldron porch
  for (let z = 74; z <= 88; z += 1) {
    const f = (z - 74) / 14;
    const ay = Math.round(64 - f * 8);
    g.box(24, ay, z, 122, ay + 2, z, pal.marshThatch, 'thatch');
    if (hash2(z >> 1, 9, 367) > 0.5) {
      g.box(28 + (z % 4) * 20, ay + 2, z, 36 + (z % 4) * 20, ay + 3, z, pal.mossGreen, 'foliage');
    }
  }
  for (let x = 94; x <= 122; x += 1) {
    const f = (x - 94) / 28;
    const ay = Math.round(66 - f * 9);
    g.box(x, ay, 20, x, ay + 2, 86, pal.marshThatch, 'thatch');
  }

  // ---------------------------------------------------------------------------
  // 8. Crooked Mossy Stone Chimney (-X flank rising cleanly to exact y = 115)
  // ---------------------------------------------------------------------------
  const chX = 25;
  const chZ = 40;
  // Grounded stone hearth pier anchoring straight down to peat hummock
  g.box(chX - 6, 0, chZ - 7, chX + 8, 28, chZ + 7, pal.mossyStone, 'stone');
  g.box(chX - 5, 28, chZ - 6, chX + 6, 56, chZ + 6, pal.mossyStone, 'stone');
  // Crooked tapered chimney shaft bending gently as it clears the mossy eaves!
  for (let y = 56; y <= 112; y += 1) {
    const t = (y - 56) / 56;
    const bendX = Math.round(Math.sin(t * Math.PI * 1.1) * -3);
    const bendZ = Math.round(t * 2);
    const hw = Math.max(3, Math.round(5 - t * 1.6));
    g.box(chX + bendX - hw, y, chZ + bendZ - hw, chX + bendX + hw, y, chZ + bendZ + hw, pal.mossyStone, 'stone');
    if (y < 96 && hash2(y, chZ, 373) > 0.62) {
      g.box(chX + bendX - hw - 1, y, chZ + bendZ - 2, chX + bendX - hw, y + 2, chZ + bendZ + 1, pal.mossGreen, 'foliage');
    }
  }
  // Corbeled chimney crown peaking at exact y = 115 (5.80m!) with hollow soot flue
  const crownX = chX - 1;
  const crownZ = chZ + 2;
  g.box(crownX - 5, 111, crownZ - 5, crownX + 5, 113, crownZ + 5, pal.mossyStone, 'stone');
  g.box(crownX - 4, 114, crownZ - 4, crownX + 4, 115, crownZ + 4, pal.mossyStone, 'stone');
  g.clearBox(crownX - 2, 112, crownZ - 2, crownX + 2, 115, crownZ + 2);
  // Dark iron spark-band around chimney neck
  g.box(crownX - 4, 107, crownZ - 4, crownX + 4, 108, crownZ + 4, pal.ironDark, 'iron');

  // ---------------------------------------------------------------------------
  // 9. Hanging Herb Garlands, Weeping Moss, Dry Cauldron & Swamp Props
  // ---------------------------------------------------------------------------
  const herbPalette = [0x4c7a46, 0x8d729c, 0xc99c42, 0x5c8b52, 0x9c4c48];
  // Front veranda herb garland left & right of ramp entry
  drawHerbGarland(g, 28, 56, 86, 49, 56, 86, 5, pal.netCord, herbPalette.slice(0, 3));
  drawHerbGarland(g, 79, 56, 86, 98, 56, 86, 5, pal.netCord, herbPalette.slice(1, 4));
  // Side (+X) porch herb drying garland
  drawHerbGarland(g, 119, 57, 25, 119, 57, 55, 6, pal.netCord, herbPalette);
  drawHerbGarland(g, 119, 57, 57, 119, 57, 84, 5, pal.netCord, [0xc99c42, 0x5c8b52, 0x8d729c]);

  // Weeping moss drapes along mossy thatch eaves
  for (let mx = 26; mx <= 118; mx += 11) {
    drawMossDrape(g, mx, 55, 88, 6 + Math.floor(hash2(mx, 88, 389) * 8), pal.mossGreen, mx);
  }
  for (let mz = 24; mz <= 80; mz += 12) {
    drawMossDrape(g, 121, 56, mz, 5 + Math.floor(hash2(121, mz, 397) * 7), pal.mossGreen, mz);
  }

  // Strictly DRY hollow cast-iron cauldron on +X porch (centerMeters ~ {x: 1.85, y: 1.75, z: 0.95})
  drawDryCauldron(g, 105, deckY + 1, 72, 6.2, 12, pal.ironDark, pal.mossyStone, 0x3b3d3a, pal.cypressBark);

  // Hanging pale-teal potion lanterns flanking ramp entry & +X corner
  drawHangingLantern(g, 48, 56, 90, pal.agedBrass, 'brass', pal.paleTealGlow, pal.mistGlass, 2, 6, 4);
  drawHangingLantern(g, 80, 56, 90, pal.agedBrass, 'brass', pal.paleTealGlow, pal.mistGlass, 2, 6, 4);
  drawHangingLantern(g, 118, 57, 87, pal.ironDark, 'iron', pal.paleTealGlow, pal.mistGlass, 2, 5, 4);

  // Leaning reed bundles, herb root sacks & apothecary crates
  drawReedBundle(g, 33, deckY + 1, 80, -3, -2, 22, pal.reedScreen, pal.netCord);
  drawReedBundle(g, 92, 2, 92, 2, -4, 24, pal.reedScreen, pal.netCord);
  // Tied root sack on porch beside door
  for (let dy = 0; dy <= 11; dy += 1) {
    const t = dy / 11;
    const r = t < 0.72 ? 3.8 * (0.85 + Math.sin(t * Math.PI) * 0.25) : 1.9 + (t - 0.72) * 3.0;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(42 + dx, deckY + 1 + dy, 79 + dz, shadeColorHex(0x8c7b5c, 0.9 + 0.14 * (1 - t)), 'fabric');
        }
      }
    }
  }
  // Wooden apothecary crate stack near +X back porch corner
  g.box(102, deckY + 1, 30, 113, deckY + 11, 41, pal.cypressXY, 'timber');
  g.box(104, deckY + 12, 32, 111, deckY + 18, 39, pal.cypressZY, 'timber');

  // Swamp ferns & moss tufts around peat hummock edge
  for (const [fx, fz] of [[18, 42], [114, 16], [108, 98], [22, 96], [14, 72], [44, 18]]) {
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
      id: `span_${entryId}_peat_apron`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
    Object.freeze({
      id: `span_${entryId}_plank_ramp`,
      minX: -0.8,
      maxX: 0.4,
      minZ: 1.4,
      maxZ: 2.65,
      topY: 1.25,
      bottomY: 0.05,
      normal: Object.freeze({ x: 0, y: 0.76, z: 0.65 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_stilt_porch_deck`,
      minX: -2.2,
      maxX: 2.7,
      minZ: -2.0,
      maxZ: 1.4,
      topY: 1.25,
      bottomY: 1.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_interior_apothecary_floor`,
      minX: -1.75,
      maxX: 1.25,
      minZ: -1.65,
      maxZ: 0.65,
      topY: 1.3,
      bottomY: 1.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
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
    fluidContainers,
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
  name: '泥沼巫医高脚药庐',
  nameEn: 'Bog-Witch Alchemist Stilt Hut',
  biomeId: BIOME_ID,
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
