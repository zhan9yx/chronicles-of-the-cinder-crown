/**
 * @file src/content/packs/buildings_civic/regional_cathedrals_and_temples/tpl_copperanvil_ancestor_forge_temple.js
 * Copperanvil Ancestor Forge Temple (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 7.20m H x 6.60m D -> 152 x 144 x 132 vox):
 * - Monumental stepped basalt-and-bronze dwarven hall of ancestors on terracotta canyon base
 * - Twin colossal carved stone pillar-guardians with braided beards, glowing amber eyes &
 *   planted steel warhammers framing a stepped geometric bronze doorway (1.60m W x 2.35m H)
 * - Terraced basalt roof ridge with twin corner brazier chimneys & central bronze anvil crest
 *   peaking at exact 7.20m (y = 143)
 * - Glowing eternal amber hearth-altar visible within (`emissive_rune`, 2-vox+ deep, ZERO static `magma`!)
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
  drawBeam6,
  drawBrazierPedestal,
  drawLancetWindowX,
  drawWallBanner,
  fillBox,
  fillCylinder,
  finishTempleHandle,
  hash2,
  pinFootprintBounds,
} from './temple_helpers.js';

export const entryId = 'tpl_copperanvil_ancestor_forge_temple';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 64..95)
export const DOOR_CLEAR_HEIGHT_M = 2.35; // 47 vox clear height (y = 12..58)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'glass',
  'sand',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Monumental carved dwarven ancestor pillar-guardian holding a planted two-handed warhammer.
 * Grounded solidly from y = 10 up through y = 66 (100% 6-connected).
 */
function drawPillarGuardian(g, cx, baseY, cz, faceDir, sideSign, basaltFn, graniteFn, bronzeFn, steelFn, oakFn, glowFn) {
  // Heavy stepped armored plinth & twin boots
  fillBox(g, cx - 7, baseY, cz - 6, cx + 7, baseY + 3, cz + 6, graniteFn, 'ashlar');
  fillBox(g, cx - 6, baseY + 4, cz - 4, cx - 1, baseY + 8, cz + 4, basaltFn, 'stone');
  fillBox(g, cx + 1, baseY + 4, cz - 4, cx + 6, baseY + 8, cz + 4, basaltFn, 'stone');
  fillBox(g, cx - 6, baseY + 4, cz + 4, cx - 1, baseY + 6, cz + 5, bronzeFn, 'brass');
  fillBox(g, cx + 1, baseY + 4, cz + 4, cx + 6, baseY + 6, cz + 5, bronzeFn, 'brass');

  // Layered stone tunic & bronze belt buckle
  fillBox(g, cx - 6, baseY + 9, cz - 5, cx + 6, baseY + 23, cz + 4, basaltFn, 'stone');
  fillBox(g, cx - 7, baseY + 22, cz - 5, cx + 7, baseY + 24, cz + 5, bronzeFn, 'brass');
  fillBox(g, cx - 2, baseY + 21, cz + 5, cx + 2, baseY + 25, cz + 6, bronzeFn, 'brass');

  // Broad dwarven torso & stepped pauldrons
  fillBox(g, cx - 7, baseY + 25, cz - 5, cx + 7, baseY + 39, cz + 5, basaltFn, 'stone');
  fillBox(g, cx - 9, baseY + 33, cz - 5, cx - 6, baseY + 40, cz + 5, graniteFn, 'ashlar');
  fillBox(g, cx + 6, baseY + 33, cz - 5, cx + 9, baseY + 40, cz + 5, graniteFn, 'ashlar');
  fillBox(g, cx - 9, baseY + 39, cz - 4, cx - 6, baseY + 41, cz + 4, bronzeFn, 'brass');
  fillBox(g, cx + 6, baseY + 39, cz - 4, cx + 9, baseY + 41, cz + 4, bronzeFn, 'brass');

  // Geometric stepped braided beard with bronze beard-rings
  for (let by = baseY + 19; by <= baseY + 37; by += 1) {
    const bw = by < baseY + 24 ? 3 : 4;
    const bz = by < baseY + 25 ? cz + 5 : cz + 6;
    fillBox(g, cx - bw, by, cz + 4, cx + bw, by, bz, graniteFn, 'ashlar');
    // Vertical braid grooves
    if (by % 4 === 0 && by <= baseY + 32) {
      fillBox(g, cx - 2, by, bz + 1, cx - 1, by + 1, bz + 1, bronzeFn, 'brass');
      fillBox(g, cx + 1, by, bz + 1, cx + 2, by + 1, bz + 1, bronzeFn, 'brass');
    }
  }

  // Carved stern head, brow helm & 2-vox deep glowing amber eyes!
  fillBox(g, cx - 5, baseY + 40, cz - 4, cx + 5, baseY + 49, cz + 5, basaltFn, 'stone');
  fillBox(g, cx - 6, baseY + 45, cz + 4, cx + 6, baseY + 47, cz + 6, graniteFn, 'ashlar');
  // Deep-set glowing amber ancestor eyes (2-vox deep)
  fillBox(g, cx - 3, baseY + 43, cz + 4, cx - 2, baseY + 44, cz + 5, glowFn, 'emissive_rune');
  fillBox(g, cx + 2, baseY + 43, cz + 4, cx + 3, baseY + 44, cz + 5, glowFn, 'emissive_rune');
  // Squared dwarven nose bridge
  fillBox(g, cx - 1, baseY + 41, cz + 5, cx + 1, baseY + 44, cz + 6, graniteFn, 'ashlar');

  // Crenellated geometric bronze dwarven crown
  fillBox(g, cx - 6, baseY + 49, cz - 5, cx + 6, baseY + 52, cz + 6, bronzeFn, 'brass');
  for (const ox of [-5, -1, 3]) {
    fillBox(g, cx + ox, baseY + 53, cz - 4, cx + ox + 2, baseY + 56, cz + 5, bronzeFn, 'brass');
  }
  fillBox(g, cx - 1, baseY + 50, cz + 6, cx + 1, baseY + 53, cz + 6, glowFn, 'emissive_rune');

  // Planted two-handed steel warhammer resting solidly on outer hand side down to y = baseY!
  const wx = cx + sideSign * 6;
  const wz = cz + faceDir * 6;
  fillBox(g, wx - 1, baseY, wz - 1, wx + 1, baseY + 38, wz + 1, oakFn, 'timber');
  // Heavy stone/steel warhammer head seated firmly on plinth at baseY..baseY+8
  fillBox(g, wx - 4, baseY + 1, wz - 3, wx + 4, baseY + 9, wz + 3, steelFn, 'forged_metal');
  fillBox(g, wx - 5, baseY + 2, wz - 2, wx + 5, baseY + 8, wz + 2, bronzeFn, 'brass');
  // Carved arms connecting torso shoulders solidly to haft!
  drawBeam6(g, cx + sideSign * 7, baseY + 34, cz + 3, wx - 1, baseY + 30, wz - 1, graniteFn, 'ashlar', 2, 2, 2);
  drawBeam6(g, cx - sideSign * 2, baseY + 30, cz + 5, wx - 1, baseY + 26, wz - 1, graniteFn, 'ashlar', 2, 2, 2);
}

function buildGrid() {
  // Occupied exact bounds: X = 4..155 (152 = 7.60m), Y = 0..143 (144 = 7.20m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(160, 150, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 135;
  const cx = 80;
  const cz = 70;

  // Orthogonal cause-driven Dwarven basalt, granite & burnished bronze painters
  const podiumXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3b3f47,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x22252b,
    variation: 0.06,
    seed: 4101,
  });
  const basaltXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3c414a,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x22262c,
    variation: 0.06,
    seed: 4107,
  });
  const basaltZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x373c44,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x202329,
    variation: 0.06,
    seed: 4111,
  });
  const graniteXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x707782,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x484e57,
    variation: 0.05,
    seed: 4117,
  });
  const bronzeFn = (x, y, z) => {
    const b = Math.floor(y / 5) % 2 === 0 ? 0 : 0.16;
    return lerpColorHex(0x8c5a28, 0xe0a84c, clamp(0.45 + b + 0.18 * Math.sin(x * 0.25 + z * 0.2), 0, 1));
  };
  const ironFn = paint('metal', 0x262930, { variance: 0.04 });
  const steelFn = paint('metal', 0x8a95a3, { variance: 0.05 });
  const firebrick = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 4129);
    return shadeColorHex(h < 0.5 ? 0x8a3824 : 0x712b1a, course % 2 === 0 ? 0.94 : 1.06);
  };
  const ironwoodFn = paint('timber', 0x402a1d, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const endgrainFn = (x, y, z) => lerpColorHex(0x6e4a2e, 0x996d46, hash2(x >> 1, y >> 1, 4139));
  const screeSand = (x, y, z) => lerpColorHex(0x9e5332, 0xc7774c, hash2(x >> 2, z >> 2, 4153));
  const bannerRed = (x, y) => shadeColorHex(0x861c1e, (Math.floor(y / 5) & 1) === 0 ? 0.94 : 1.06);
  const glassFn = (x, y) => lerpColorHex(0xd99b4c, 0xffe49c, 0.45 + 0.3 * Math.sin(y * 0.28 + x * 0.2));
  const hearthGlow = (x, y, z) => {
    const h = hash2(x >> 1, (y + z) >> 1, 4177);
    const t = clamp((y - 24) / 22 + h * 0.25, 0, 1);
    if (t > 0.72) return 0xfff0a0;
    if (t > 0.36) return 0xffa624;
    return 0xe05514;
  };
  const runeGlow = (x, y) => lerpColorHex(0xe87b1a, 0xffd256, Math.sin(y * 0.35) * 0.5 + 0.5);

  // ---------------------------------------------------------------------------
  // 1. Terraced Canyon Basalt Podium, Scree & Broad Steps (y = 0..11)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, podiumXZ, 'stone');
  fillBox(g, xMin + 8, 4, zMin + 8, xMax - 8, 7, zMax - 8, basaltXY, 'stone');
  fillBox(g, 16, 8, 12, 143, 11, 120, graniteXY, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltXY, 'stone');

  // Terracotta canyon scree drifts banked along lower outer side walls
  for (const [sx0, sx1] of [[xMin, 18], [141, xMax]]) {
    for (let z = 12; z <= 118; z += 1) {
      for (let x = sx0; x <= sx1; x += 1) {
        const edgeDist = x < cx ? (x - sx0) : (sx1 - x);
        const h = Math.round(1 + edgeDist * 0.45 + hash2(x >> 2, z >> 2, 4181) * 2.2);
        fillBox(g, x, 0, z, x, Math.min(7, h), z, screeSand, 'sand');
      }
    }
  }
  // Monumental bronze-trimmed stepped entrance stairs hitting exact zMax
  fillBox(g, 52, 0, 118, 107, 3, zMax, podiumXZ, 'stone');
  fillBox(g, 55, 4, 118, 104, 7, 130, basaltXY, 'stone');
  fillBox(g, 58, 8, 118, 101, 11, 124, graniteXY, 'ashlar');
  fillBox(g, 52, 3, zMax - 1, 107, 3, zMax, bronzeFn, 'brass');
  fillBox(g, 55, 7, 129, 104, 7, 130, bronzeFn, 'brass');
  fillBox(g, 58, 11, 123, 101, 11, 124, bronzeFn, 'brass');

  // ---------------------------------------------------------------------------
  // 2. Massive Stepped Basalt Temple Hall & Interior Sanctum (y = 12..82)
  // ---------------------------------------------------------------------------
  // Lower monumental hall shell
  fillBox(g, 20, 12, 20, 139, 58, 107, basaltXY, 'stone');
  // Upper recessed clerestory tier
  fillBox(g, 32, 59, 28, 127, 84, 99, basaltZY, 'stone');
  // Carve hollow grand ancestor interior hall
  g.clearBox(30, 12, 28, 129, 54, 100);
  g.clearBox(40, 55, 36, 119, 77, 92);

  // Geometric bronze belt courses & firebrick frieze bands
  fillBox(g, 19, 12, 19, 140, 15, 108, graniteXY, 'ashlar');
  g.clearBox(30, 12, 28, 129, 15, 100);
  fillBox(g, 19, 48, 19, 140, 51, 108, firebrick, 'tile');
  fillBox(g, 18, 52, 18, 141, 56, 109, graniteXY, 'ashlar');
  fillBox(g, 18, 57, 18, 141, 58, 109, bronzeFn, 'brass');
  g.clearBox(30, 48, 28, 129, 54, 100);

  fillBox(g, 30, 76, 26, 129, 79, 101, firebrick, 'tile');
  fillBox(g, 29, 80, 25, 130, 84, 102, graniteXY, 'ashlar');
  fillBox(g, 29, 83, 25, 130, 84, 102, bronzeFn, 'brass');
  g.clearBox(40, 76, 36, 119, 77, 92);

  // Granite interior floor & 2-vox deep bronze-trimmed ancestor aisle runner (survives LOD1!)
  fillBox(g, 30, 10, 28, 129, 11, 104, graniteXY, 'ashlar');
  fillBox(g, cx - 8, 10, 48, cx + 7, 11, 122, bannerRed, 'fabric');
  fillBox(g, cx - 9, 10, 48, cx - 9, 11, 122, bronzeFn, 'brass');
  fillBox(g, cx + 8, 10, 48, cx + 8, 11, 122, bronzeFn, 'brass');
  // Carved ancestor side benches along interior nave walls
  for (const bz of [62, 74, 86]) {
    fillBox(g, 38, 12, bz, 56, 16, bz + 4, ironwoodFn, 'timber');
    fillBox(g, 38, 12, bz, 40, 16, bz + 4, endgrainFn, 'endgrain');
    fillBox(g, 103, 12, bz, 121, 16, bz + 4, ironwoodFn, 'timber');
    fillBox(g, 119, 12, bz, 121, 16, bz + 4, endgrainFn, 'endgrain');
  }

  // Heavy battered buttress piers along side walls with glowing vertical rune slits!
  for (const bz of [34, 58, 82, 98]) {
    for (const side of [-1, +1]) {
      const px0 = side < 0 ? 14 : 140;
      const px1 = px0 + 5;
      fillBox(g, px0, 0, bz - 3, px1, 56, bz + 3, graniteXY, 'ashlar');
      fillBox(g, px0, 57, bz - 2, px1, 61, bz + 2, bronzeFn, 'brass');
      // 2-vox deep glowing carved dwarven rune channel on outer pier face!
      const rx = side < 0 ? px0 : px1 - 1;
      fillBox(g, rx, 20, bz - 1, rx + 1, 44, bz, runeGlow, 'emissive_rune');
    }
  }
  // Side wall carved granite pilasters, recessed blind geometric niches & cornice dentils
  for (const pz of [46, 70, 90]) {
    for (const side of [-1, +1]) {
      const xFace = side < 0 ? 18 : 140;
      fillBox(g, xFace, 16, pz - 6, xFace + 1, 50, pz - 5, graniteXY, 'ashlar');
      fillBox(g, xFace, 16, pz + 4, xFace + 1, 50, pz + 5, graniteXY, 'ashlar');
      // Stepped mid-wall geometric basalt-and-bronze band molding
      fillBox(g, xFace, 22, pz - 5, xFace + 1, 23, pz + 4, bronzeFn, 'brass');
      fillBox(g, xFace, 44, pz - 5, xFace + 1, 45, pz + 4, bronzeFn, 'brass');
    }
  }
  // Carved stepped ashlar rustication channels along wide lower wall flanks
  for (let y = 18; y <= 46; y += 6) {
    fillBox(g, 19, y, 22, 19, y + 1, 105, basaltZY, 'stone');
    fillBox(g, 140, y, 22, 140, y + 1, 105, basaltZY, 'stone');
    fillBox(g, 22, y, 19, 137, y + 1, 19, basaltXY, 'stone');
  }
  // Projecting stone dentil corbels under lower hall cornice (front, rear, sides)
  for (let x = 22; x <= 137; x += 5) {
    fillBox(g, x, 48, 17, x + 2, 52, 19, graniteXY, 'ashlar');
    fillBox(g, x, 48, 108, x + 2, 52, 110, graniteXY, 'ashlar');
  }
  for (let z = 22; z <= 105; z += 5) {
    fillBox(g, 17, 48, z, 19, 52, z + 2, graniteXY, 'ashlar');
    fillBox(g, 140, 48, z, 142, 52, z + 2, graniteXY, 'ashlar');
  }
  // Upper clerestory dentil corbels, stepped blind panels & vertical carved stone ribs
  for (let x = 34; x <= 125; x += 5) {
    fillBox(g, x, 76, 25, x + 2, 80, 27, graniteXY, 'ashlar');
    fillBox(g, x, 76, 100, x + 2, 80, 102, graniteXY, 'ashlar');
  }
  for (let x = 36; x <= 123; x += 8) {
    fillBox(g, x, 59, 26, x + 2, 79, 28, graniteXY, 'ashlar');
    fillBox(g, x, 59, 99, x + 2, 79, 101, graniteXY, 'ashlar');
    fillBox(g, x + 3, 64, 27, x + 5, 72, 27, bronzeFn, 'brass');
    fillBox(g, x + 3, 64, 100, x + 5, 72, 100, bronzeFn, 'brass');
  }
  for (let z = 32; z <= 95; z += 5) {
    fillBox(g, 29, 76, z, 31, 80, z + 2, graniteXY, 'ashlar');
    fillBox(g, 128, 76, z, 130, 80, z + 2, graniteXY, 'ashlar');
  }
  // Recessed bronze-bordered key-pattern frieze strips around lower podium walls
  for (let x = 18; x <= 141; x += 6) {
    fillBox(g, x, 5, 11, x + 2, 7, 13, bronzeFn, 'brass');
    fillBox(g, x, 5, 127, x + 2, 7, 129, bronzeFn, 'brass');
  }
  // Carve recessed geometric blind arches on rear wall flanking rune stele
  for (const [bx0, bx1] of [[24, 34], [38, 48], [111, 121], [125, 135]]) {
    g.clearBox(bx0 + 2, 20, 20, bx1 - 2, 42, 22);
    fillBox(g, bx0, 18, 18, bx1, 19, 21, graniteXY, 'ashlar');
    fillBox(g, bx0, 43, 18, bx1, 45, 21, graniteXY, 'ashlar');
    fillBox(g, bx0, 20, 18, bx0 + 1, 42, 21, graniteXY, 'ashlar');
    fillBox(g, bx1 - 1, 20, 18, bx1, 42, 21, graniteXY, 'ashlar');
  }
  // Carve clean masonry relief ribs on exterior lower hall & side walls
  for (let z = 24; z <= 104; z += 6) {
    fillBox(g, 19, 16, z, 19, 47, z + 1, graniteXY, 'ashlar');
    fillBox(g, 140, 16, z, 140, 47, z + 1, graniteXY, 'ashlar');
  }
  // Rear wall massive stepped diamond-anvil rune stele relief & ancestor crest
  fillBox(g, cx - 22, 12, 16, cx + 21, 56, 20, graniteXY, 'ashlar');
  fillBox(g, cx - 12, 20, 15, cx + 11, 48, 17, basaltXY, 'stone');
  // Distinct geometric dwarven diamond-frame forge rune (not a cross!)
  for (let dy = -10; dy <= 10; dy += 1) {
    const hw = 10 - Math.abs(dy);
    if (hw >= 0) {
      fillBox(g, cx - hw, 34 + dy, 14, cx - hw + 1, 34 + dy, 15, runeGlow, 'emissive_rune');
      fillBox(g, cx + hw - 1, 34 + dy, 14, cx + hw, 34 + dy, 15, runeGlow, 'emissive_rune');
    }
  }
  fillBox(g, cx - 4, 30, 14, cx + 3, 38, 15, bronzeFn, 'brass');
  fillBox(g, cx - 2, 32, 14, cx + 1, 36, 15, hearthGlow, 'emissive_rune');
  // Rear bronze anvil relief plaque & carved flanking pillars
  fillBox(g, cx - 10, 44, 14, cx + 9, 47, 16, bronzeFn, 'brass');
  for (const sx of [-26, 23]) {
    fillBox(g, cx + sx, 12, 15, cx + sx + 3, 55, 19, graniteXY, 'ashlar');
    fillBox(g, cx + sx - 1, 52, 14, cx + sx + 4, 55, 19, bronzeFn, 'brass');
  }

  // Side & clerestory slotted amber stained-glass lancet windows
  const winOpts = {
    frameFn: graniteXY,
    sillFn: bronzeFn,
    glassFn,
    glowFn: runeGlow,
    sillMat: 'brass',
    frameMat: 'ashlar',
    pointed: false,
    depth: 4,
    trimFn: bronzeFn,
    trimMat: 'brass',
  };
  for (const wz of [46, 70]) {
    drawLancetWindowX(g, wz - 4, wz + 3, 24, 42, 20, -1, winOpts);
    drawLancetWindowX(g, wz - 4, wz + 3, 24, 42, 139, +1, winOpts);
    drawLancetWindowX(g, wz - 4, wz + 3, 62, 72, 32, -1, winOpts);
    drawLancetWindowX(g, wz - 4, wz + 3, 62, 72, 127, +1, winOpts);
  }

  // ---------------------------------------------------------------------------
  // 3. Eternal Amber Hearth-Altar Inside Hall (ZERO static `magma`!)
  // ---------------------------------------------------------------------------
  // Raised basalt dais squarely on portal sightline!
  fillBox(g, cx - 18, 12, 30, cx + 17, 15, 50, basaltXY, 'stone');
  fillBox(g, cx - 14, 16, 32, cx + 13, 19, 48, graniteXY, 'ashlar');
  // Huge stepped firebrick hearth hood + bronze flue rising solidly to ceiling
  fillBox(g, cx - 13, 20, 29, cx + 12, 24, 43, firebrick, 'tile');
  fillBox(g, cx - 14, 24, 30, cx + 13, 25, 44, bronzeFn, 'brass');
  fillBox(g, cx - 11, 20, 30, cx + 10, 42, 42, basaltXY, 'stone');
  g.clearBox(cx - 8, 22, 33, cx + 7, 38, 43);
  // Sloped bronze-banded chimney hood linking to ceiling
  fillBox(g, cx - 10, 43, 31, cx + 9, 54, 42, firebrick, 'tile');
  fillBox(g, cx - 7, 55, 32, cx + 6, 86, 41, basaltXY, 'stone');
  // Blazing eternal AMBER HEARTH-ALTARS (2-vox+ deep `emissive_rune`, NO magma!)
  fillBox(g, cx - 6, 20, 34, cx + 5, 29, 40, hearthGlow, 'emissive_rune');
  fillBox(g, cx - 4, 30, 35, cx + 3, 36, 39, hearthGlow, 'emissive_rune');
  fillBox(g, cx - 2, 37, 36, cx + 1, 41, 38, 0xfff4ad, 'emissive_rune');
  // Ceremonial forged-steel altar anvil seated right in front of the glowing flame!
  fillBox(g, cx - 5, 20, 43, cx + 4, 22, 47, ironFn, 'iron');
  fillBox(g, cx - 3, 23, 44, cx + 2, 26, 46, ironFn, 'iron');
  fillBox(g, cx - 6, 27, 43, cx + 6, 29, 47, steelFn, 'forged_metal');
  // Twin bronze ancestor braziers flanking the hearth dais
  drawBrazierPedestal(g, cx - 16, 16, 48, 9, graniteXY, bronzeFn, ironFn, hearthGlow, 'ashlar');
  drawBrazierPedestal(g, cx + 15, 16, 48, 9, graniteXY, bronzeFn, ironFn, hearthGlow, 'ashlar');

  // ---------------------------------------------------------------------------
  // 4. Monumental Geometric Bronze Doorway & Twin Pillar-Guardians!
  // ---------------------------------------------------------------------------
  const doorX0 = 64;
  const doorX1 = 95;
  const doorBotY = 12;
  const doorTopY = 58;
  // Stepped geometric bronze-and-granite gateway portal surround (classic dwarven ziggurat arch)
  fillBox(g, doorX0 - 8, 12, 102, doorX1 + 8, 66, 114, basaltXY, 'stone');
  fillBox(g, doorX0 - 6, 12, 111, doorX1 + 6, 63, 115, bronzeFn, 'brass');
  fillBox(g, doorX0 - 4, 12, 112, doorX1 + 4, 60, 116, graniteXY, 'ashlar');
  // Heavy iron studs/rivets running along bronze lintel frame
  for (let x = doorX0 - 5; x <= doorX1 + 5; x += 6) {
    fillBox(g, x, 61, 115, x + 1, 62, 116, ironFn, 'iron');
  }
  // Bronze chevron crest crowning the portal lintel
  fillBox(g, cx - 12, 66, 108, cx + 11, 71, 116, bronzeFn, 'brass');
  fillBox(g, cx - 8, 72, 109, cx + 7, 76, 115, graniteXY, 'ashlar');
  fillBox(g, cx - 3, 68, 116, cx + 2, 74, 117, runeGlow, 'emissive_rune');

  // Strictly clear unobstructed rectangular bronze doorway straight into eternal hearth!
  g.clearBox(doorX0, doorBotY, 92, doorX1, doorTopY, zMax);
  // Restore stepped floor threshold strictly below y = 12 (2-vox thick runner at y=10..11!)
  fillBox(g, 58, 8, 104, 101, 11, 124, graniteXY, 'ashlar');
  fillBox(g, 55, 4, 118, 104, 7, 130, basaltXY, 'stone');
  fillBox(g, 52, 0, 118, 107, 3, zMax, podiumXZ, 'stone');
  fillBox(g, cx - 8, 10, 100, cx + 7, 11, 122, bannerRed, 'fabric');
  fillBox(g, cx - 9, 10, 100, cx - 9, 11, 122, bronzeFn, 'brass');
  fillBox(g, cx + 8, 10, 100, cx + 8, 11, 122, bronzeFn, 'brass');

  // Twin colossal carved stone PILLAR-GUARDIANS flanking doorway (x = 46 & 113!)
  drawPillarGuardian(g, 46, 10, 112, +1, -1, basaltXY, graniteXY, bronzeFn, steelFn, ironwoodFn, runeGlow);
  drawPillarGuardian(g, 113, 10, 112, +1, +1, basaltXY, graniteXY, bronzeFn, steelFn, ironwoodFn, runeGlow);

  // Grounded stair cheek pylons supporting outer front brazier pedestals solidly down to y = 0!
  fillBox(g, 46, 0, 124, 54, 11, 134, basaltXY, 'stone');
  fillBox(g, 45, 9, 123, 55, 11, 135, graniteXY, 'ashlar');
  fillBox(g, 45, 11, 123, 55, 11, 135, bronzeFn, 'brass');
  fillBox(g, 105, 0, 124, 113, 11, 134, basaltXY, 'stone');
  fillBox(g, 104, 9, 123, 114, 11, 135, graniteXY, 'ashlar');
  fillBox(g, 104, 11, 123, 114, 11, 135, bronzeFn, 'brass');
  drawBrazierPedestal(g, 50, 12, 129, 7, graniteXY, bronzeFn, ironFn, hearthGlow, 'ashlar');
  drawBrazierPedestal(g, 109, 12, 129, 7, graniteXY, bronzeFn, ironFn, hearthGlow, 'ashlar');
  drawWallBanner(g, 26, 46, 108, +1, 4, 24, bannerRed, bronzeFn, ironFn, 'fabric');
  drawWallBanner(g, 133, 46, 108, +1, 4, 24, bannerRed, bronzeFn, ironFn, 'fabric');

  // Stepped geometric front bastion relief panels flanking banners
  for (const [rx0, rx1] of [[21, 32], [127, 138]]) {
    fillBox(g, rx0, 16, 107, rx1, 20, 109, graniteXY, 'ashlar');
    fillBox(g, rx0 + 1, 21, 108, rx1 - 1, 22, 109, bronzeFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Terraced Stone Roof Ridge, Twin Brazier Chimneys & Bronze Anvil Crest!
  // ---------------------------------------------------------------------------
  // Three stepped dwarven basalt roof terraces (y = 85..112)
  const terraces = [
    { x0: 36, x1: 123, z0: 32, z1: 95, y0: 85, y1: 93 },
    { x0: 46, x1: 113, z0: 38, z1: 89, y0: 94, y1: 102 },
    { x0: 56, x1: 103, z0: 45, z1: 82, y0: 103, y1: 111 },
  ];
  for (const t of terraces) {
    fillBox(g, t.x0, t.y0, t.z0, t.x1, t.y1 - 2, t.z1, basaltXY, 'stone');
    fillBox(g, t.x0 - 1, t.y1 - 1, t.z0 - 1, t.x1 + 1, t.y1, t.z1 + 1, graniteXY, 'ashlar');
    fillBox(g, t.x0 - 1, t.y1, t.z0 - 1, t.x1 + 1, t.y1, t.z1 + 1, bronzeFn, 'brass');
    // Subtle firebrick inset roof cap strips & carved dwarven step dentils
    fillBox(g, t.x0 + 3, t.y1, t.z0 + 3, t.x1 - 3, t.y1, t.z1 - 3, firebrick, 'tile');
    for (let x = t.x0 + 2; x <= t.x1 - 2; x += 8) {
      fillBox(g, x, t.y1 - 3, t.z0 - 1, x + 2, t.y1 - 1, t.z0, graniteXY, 'ashlar');
      fillBox(g, x, t.y1 - 3, t.z1, x + 2, t.y1 - 1, t.z1 + 1, graniteXY, 'ashlar');
    }
    for (let z = t.z0 + 2; z <= t.z1 - 2; z += 8) {
      fillBox(g, t.x0 - 1, t.y1 - 3, z, t.x0, t.y1 - 1, z + 2, graniteXY, 'ashlar');
      fillBox(g, t.x1, t.y1 - 3, z, t.x1 + 1, t.y1 - 1, z + 2, graniteXY, 'ashlar');
    }
  }
  // Notched dwarven crenellations across front & rear terrace rims
  for (let x = 38; x <= 121; x += 10) {
    fillBox(g, x, 94, 94, x + 4, 97, 96, graniteXY, 'ashlar');
    fillBox(g, x, 94, 31, x + 4, 97, 33, graniteXY, 'ashlar');
  }

  // Twin monumental corner brazier chimneys rising from hall flanks (y = 58..126)
  for (const side of [-1, +1]) {
    const chX = cx + side * 48;
    const chZ = 54;
    fillBox(g, chX - 7, 56, chZ - 7, chX + 6, 108, chZ + 6, basaltXY, 'stone');
    fillBox(g, chX - 8, 92, chZ - 8, chX + 7, 95, chZ + 7, bronzeFn, 'brass');
    fillBox(g, chX - 8, 109, chZ - 8, chX + 7, 112, chZ + 7, graniteXY, 'ashlar');
    fillBox(g, chX - 7, 113, chZ - 7, chX + 6, 114, chZ + 6, bronzeFn, 'brass');
    // Open iron-and-bronze brazier cage crowning each chimney
    for (const [ox, oz] of [[-5, -5], [4, -5], [-5, 4], [4, 4]]) {
      fillBox(g, chX + ox, 115, chZ + oz, chX + ox + 1, 123, chZ + oz + 1, ironFn, 'iron');
    }
    fillBox(g, chX - 6, 122, chZ - 6, chX + 5, 124, chZ + 5, bronzeFn, 'brass');
    g.clearBox(chX - 4, 122, chZ - 4, chX + 3, 124, chZ + 3);
    // 2x4x2+ eternal amber brazier flame core (`emissive_rune`, NO magma!)
    fillBox(g, chX - 3, 115, chZ - 3, chX + 2, 123, chZ + 2, hearthGlow, 'emissive_rune');
    fillBox(g, chX - 2, 124, chZ - 2, chX + 1, 127, chZ + 1, 0xfff09a, 'emissive_rune');
  }

  // Grand Central Bronze Ancestor Anvil-and-Flame Crest (exact y = 143 -> 7.20m H, 2x2 aligned!)
  fillBox(g, cx - 10, 112, 58, cx + 9, 117, 70, graniteXY, 'ashlar');
  // Monumental roof anvil sculpture
  fillBox(g, cx - 8, 118, 61, cx + 7, 122, 67, bronzeFn, 'brass');
  fillBox(g, cx - 5, 123, 62, cx + 4, 128, 66, ironFn, 'iron');
  fillBox(g, cx - 13, 129, 60, cx + 12, 134, 68, bronzeFn, 'brass');
  // Stepped steel anvil face & horned prow
  fillBox(g, cx - 17, 131, 61, cx - 12, 134, 67, steelFn, 'forged_metal');
  fillBox(g, cx + 12, 130, 62, cx + 17, 133, 66, steelFn, 'forged_metal');
  // Glowing golden-amber eternal crown-ring spire above anvil hitting exact y = 143!
  fillCylinder(g, cx, 64, 135, 139, 4.2, hearthGlow, 'emissive_rune');
  fillBox(g, cx - 2, 135, 62, cx + 1, 143, 65, bronzeFn, 'brass');
  fillBox(g, cx - 1, 138, 63, cx, 143, 64, 0xfff0a0, 'emissive_rune');
  // Ensure exact odd maxY = 143 with solid 2x2 even-aligned cap [80..81] x [142..143] x [64..65]
  fillBox(g, cx, 140, 64, cx + 1, 143, 65, bronzeFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_podium`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_threshold`,
      minX: -1.6,
      maxX: 1.6,
      minZ: 1.9,
      maxZ: 2.8,
      topY: 0.6,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_ancestor_hall_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.6,
      maxZ: 1.9,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_hearth_dais`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.1,
      maxZ: -1.1,
      topY: 1.0,
      bottomY: 0.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTempleHandle(entryId, g, ctx, {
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
  name: '铜砧先祖熔炉圣殿',
  nameEn: 'Copperanvil Ancestor Forge Temple',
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
