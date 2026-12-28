/**
 * @file src/content/packs/buildings_civic/regional_guildhalls_and_manors/ghl_copperanvil_artificers_hall.js
 * Copperanvil Artificers Hall (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.40m H x 5.60m D -> 140 x 128 x 112 vox):
 * - Heavy Dwarven dark-basalt & riveted-bronze Master Artificers Guildhall on canyon sand apron
 * - Proud 2-vox interlocking bronze gear facade relief (central 12-tooth master cog + twin
 *   meshing 8-tooth pinions with forged-iron hubs & amber rune core)
 * - Twin flanking glowing amber smelter lanterns mounted on riveted bronze & iron plinths
 * - Monumental bronze-banded vault arch (1.40m unobstructed clear width, 2.05m clear height)
 *   opening onto a dry forge-drafting hall interior with ember hearth, anvil & blueprint rack
 * - Ribbed copper-terracotta barrel roof banded with heavy forged-iron & bronze structural arches,
 *   glowing clerestory ridge monitor, twin rear smelter exhaust stacks & anvil crest finials (6.40m)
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
  drawHangingLantern,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  finishGuildhallHandle,
  hash2,
  pinFootprintBounds,
} from './guildhall_helpers.js';

export const entryId = 'ghl_copperanvil_artificers_hall';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed vault arch (x = 60..87)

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
 * Proud 2-vox thick interlocking brass cogwheel with forged-iron hub, radial spokes & teeth.
 */
function drawBronzeGear(g, gx, gy, zWall, outerR, innerR, teeth, phase, brassFn, ironFn, forgedFn, glowFn = null) {
  const zBack = zWall + 1;
  const zFront = zWall + 2;
  const zHub = zWall + 3;
  const toothDepth = 2.6;
  const maxR = outerR + toothDepth;

  for (let dy = -Math.ceil(maxR); dy <= Math.ceil(maxR); dy += 1) {
    for (let dx = -Math.ceil(maxR); dx <= Math.ceil(maxR); dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + phase;
      const toothWave = Math.cos(ang * teeth);
      const inRim = dist >= innerR && dist <= outerR;
      const inTooth = dist > outerR && dist <= maxR && toothWave > 0.25;
      const inSpoke = dist >= 2.2 && dist < innerR && Math.abs(Math.sin(ang * 2)) < 0.34;
      const inHub = dist < 3.6;

      if (inRim || inTooth) {
        fillBox(g, gx + dx, gy + dy, zBack, gx + dx, gy + dy, zFront, brassFn, 'brass');
        if (inTooth && dist >= outerR + 1.0) {
          g.set(gx + dx, gy + dy, zBack, brassFn(gx + dx, gy + dy, zBack), 'brass');
        }
      } else if (inSpoke) {
        fillBox(g, gx + dx, gy + dy, zBack, gx + dx, gy + dy, zBack, forgedFn, 'forged_metal');
      }
      if (inHub) {
        if (dist <= 1.7 && glowFn) {
          fillBox(g, gx + dx, gy + dy, zBack, gx + dx, gy + dy, zHub, glowFn, 'emissive_rune');
        } else {
          fillBox(g, gx + dx, gy + dy, zBack, gx + dx, gy + dy, zHub, dist < 2.2 ? brassFn : ironFn, dist < 2.2 ? 'brass' : 'iron');
        }
      }
    }
  }
}

/**
 * Heavy dwarven smelter lantern pedestal with glowing amber furnace core & hooded chimney cap.
 */
function drawSmelterLanternPillar(g, px, pz, baseY, basaltFn, brassFn, ironFn, forgedFn, amberGlow) {
  // Stepped battered basalt & bronze base
  fillBox(g, px - 5, baseY, pz - 5, px + 5, baseY + 6, pz + 5, basaltFn, 'ashlar');
  fillBox(g, px - 6, baseY + 6, pz - 6, px + 6, baseY + 8, pz + 6, brassFn, 'brass');
  fillBox(g, px - 4, baseY + 9, pz - 4, px + 4, baseY + 19, pz + 4, forgedFn, 'forged_metal');
  // Riveted bronze collar & lantern fire-basket floor
  fillBox(g, px - 5, baseY + 19, pz - 5, px + 5, baseY + 21, pz + 5, brassFn, 'brass');
  fillBox(g, px - 4, baseY + 22, pz - 4, px + 4, baseY + 22, pz + 4, ironFn, 'iron');
  // Four corner iron cage mullions enclosing glowing amber furnace core
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    fillBox(g, px + ox, baseY + 23, pz + oz, px + ox, baseY + 34, pz + oz, forgedFn, 'forged_metal');
  }
  fillBox(g, px - 4, baseY + 28, pz - 4, px + 4, baseY + 28, pz - 4, brassFn, 'brass');
  fillBox(g, px - 4, baseY + 28, pz + 4, px + 4, baseY + 28, pz + 4, brassFn, 'brass');
  // Luminous amber smelter core (grounded directly on baseY + 22 iron plate!)
  fillBox(g, px - 2, baseY + 23, pz - 2, px + 2, baseY + 33, pz + 2, amberGlow, 'emissive_rune');
  fillBox(g, px - 1, baseY + 34, pz - 1, px + 1, baseY + 35, pz + 1, amberGlow, 'emissive_rune');
  // Stepped hooded bronze chimney crown
  fillBox(g, px - 6, baseY + 35, pz - 6, px + 6, baseY + 37, pz + 6, brassFn, 'brass');
  fillBox(g, px - 4, baseY + 38, pz - 4, px + 4, baseY + 40, pz + 4, forgedFn, 'forged_metal');
  fillBox(g, px - 2, baseY + 41, pz - 2, px + 2, baseY + 43, pz + 2, brassFn, 'brass');
}

function buildGrid() {
  // Occupied exact bounds: X = 4..143 (140 = 7.00m), Y = 0..127 (128 = 6.40m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(148, 134, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 115;
  const cx = 74;
  const cz = 60;

  // Orthogonal Dwarven Copperanvil painters (quantized blocks for AO >= 0.25)
  const canyonSand = (x, y, z) => {
    const w = Math.sin(x * 0.14 + z * 0.12) * 0.5 + 0.5;
    const h = hash2(x >> 2, z >> 2, 1301);
    return lerpColorHex(0xb4683e, 0xd8935c, clamp(w * 0.5 + h * 0.5, 0, 1));
  };
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x454a54,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x22262e,
    variation: 0.06,
    seed: 1307,
  });
  const basaltXY = (x, y, z) => {
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0x3b4049,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x1e2127,
      variation: 0.06,
      seed: 1311,
    });
    return y < 14 ? lerpColorHex(block, 0x995a38, Math.floor((14 - y) / 4) * 0.08) : block;
  };
  const basaltZY = (x, y, z) => {
    const block = dressedBlockColor(x, y, z, {
      baseHex: 0x363b44,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x1c1f24,
      variation: 0.06,
      seed: 1317,
    });
    return y < 14 ? lerpColorHex(block, 0x915435, Math.floor((14 - y) / 4) * 0.08) : block;
  };
  const ashlarTrim = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c626e,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x2a2f36,
    variation: 0.05,
    seed: 1321,
  });
  const copperTile = (x, y, z) => {
    const rib = Math.floor(x / 6);
    const course = Math.floor((y + z) / 4);
    const h = hash2(rib, course, 1327);
    const base = h < 0.34 ? 0x8f4128 : h < 0.72 ? 0xa85334 : 0x6f3926;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.05);
  };
  const bronzeFn = (x, y, z) => {
    const band = Math.floor(y / 6) % 2 === 0 ? 0 : 0.22;
    const sheen = Math.floor(((Math.sin((x + z) * 0.14) * 0.5 + 0.5) * 3)) / 3;
    return lerpColorHex(0xa87028, 0xe8bc5c, clamp(sheen * 0.65 + band, 0, 1));
  };
  const forgedFn = paint('metal', 0x3b414b, { variance: 0.04 });
  const ironFn = paint('metal', 0x22262d, { variance: 0.04 });
  const oakFn = paint('timber', 0x543826, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const endgrainFn = (x, y, z) => lerpColorHex(0x7c5434, 0xa8794e, hash2(x >> 1, y >> 1, 1331));
  const blueprintFn = paint('plaster', 0x2d5e8a, { plane: 'xy', variance: 0.04 });
  const parchmentFn = paint('plaster', 0xe5d4ae, { plane: 'xy', variance: 0.04 });
  const amberGlass = (x, y) => lerpColorHex(0xd69644, 0xf2d084, 0.45 + 0.3 * Math.sin(y * 0.3 + x * 0.2));
  const amberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.32 + y * 0.36 + z * 0.3) * 0.5 + 0.5;
    return p > 0.7 ? 0xffcb58 : p > 0.32 ? 0xe07b20 : 0xa64412;
  };
  const hallFloorXZ = (x, y, z) => {
    const tx = Math.floor(x / 8);
    const tz = Math.floor(z / 8);
    return (tx + tz) % 2 === 0 ? 0x454a54 : 0x373c45;
  };

  // ---------------------------------------------------------------------------
  // 1. Octagonal Terracotta Canyon Apron & Battered Basalt Plinth (y = 0..7)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 10 && ez < 10 && ex + ez < 10) continue;
      const isDust = ex < 6 || ez < 6;
      g.set(x, 0, z, isDust ? canyonSand(x, 0, z) : basaltXZ(x, 0, z), isDust ? 'sand' : 'stone');
      g.set(x, 1, z, isDust ? canyonSand(x, 1, z) : basaltXZ(x, 1, z), isDust ? 'sand' : 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltXZ, 'stone');

  const wx0 = 20;
  const wx1 = 128;
  const wz0 = 18;
  const wz1 = 88;
  const floorY = 7;

  // Heavy battered plinth base
  fillBox(g, wx0 - 4, 2, wz0 - 4, wx1 + 4, floorY, wz1 + 4, ashlarTrim, 'ashlar');
  fillBox(g, wx0 - 4, floorY, wz0 - 4, wx1 + 4, floorY, wz1 + 4, basaltXZ, 'ashlar');
  // Grand bronze-nosed ceremonial approach steps (+Z)
  for (let step = 0; step < 3; step += 1) {
    const sy = 2 + step * 2;
    const szMax = wz1 + 14 - step * 3;
    fillBox(g, cx - 24, 2, wz1 + 4, cx + 24, sy, szMax, basaltXZ, 'ashlar');
    fillBox(g, cx - 24, sy, szMax - 1, cx + 24, sy, szMax, bronzeFn, 'brass');
  }

  // Twin Glowing Amber Smelter Lantern Pillars flanking main ceremonial steps!
  drawSmelterLanternPillar(g, cx - 36, wz1 + 12, 2, ashlarTrim, bronzeFn, ironFn, forgedFn, amberGlow);
  drawSmelterLanternPillar(g, cx + 36, wz1 + 12, 2, ashlarTrim, bronzeFn, ironFn, forgedFn, amberGlow);

  // ---------------------------------------------------------------------------
  // 2. Dwarven Basalt Hall, Battered Buttresses & Riveted Bronze Bands (y = 8..84)
  // ---------------------------------------------------------------------------
  const wallTop = 84;
  fillBox(g, wx0, 8, wz0, wx1, wallTop, wz1, (x, y, z) => (
    (x === wx0 || x === wx1) ? basaltZY(x, y, z) : basaltXY(x, y, z)
  ), 'stone');
  g.clearBox(wx0 + 5, 8, wz0 + 5, wx1 - 5, wallTop - 2, wz1 - 5);
  fillBox(g, wx0 + 5, floorY, wz0 + 5, wx1 - 5, floorY, wz1 - 5, hallFloorXZ, 'ashlar');
  // Decorative inlaid brass compass channel across hall floor
  fillBox(g, cx - 2, floorY, wz0 + 18, cx + 2, floorY, wz1 - 2, bronzeFn, 'brass');

  // Corner battered stone-and-bronze buttress towers
  for (const [bx, bz] of [[wx0 - 2, wz0 - 2], [wx1 + 2, wz0 - 2], [wx0 - 2, wz1 + 2], [wx1 + 2, wz1 + 2]]) {
    fillBox(g, bx - 5, 2, bz - 5, bx + 5, 36, bz + 5, ashlarTrim, 'ashlar');
    fillBox(g, bx - 4, 37, bz - 4, bx + 4, 68, bz + 4, ashlarTrim, 'ashlar');
    fillBox(g, bx - 3, 69, bz - 3, bx + 3, wallTop + 2, bz + 3, ashlarTrim, 'ashlar');
    // Riveted bronze collar rings wrapping each buttress step
    for (const ry of [18, 36, 54, 68, wallTop + 1]) {
      const hw = ry <= 36 ? 6 : ry <= 68 ? 5 : 4;
      fillBox(g, bx - hw, ry, bz - hw, bx + hw, ry + 1, bz + hw, bronzeFn, 'brass');
    }
  }

  // Horizontal riveted-bronze belt courses wrapping all 4 facades (y = 22, 52, 82)
  for (const by of [22, 52, 82]) {
    fillBox(g, wx0 - 1, by, wz0 - 1, wx1 + 1, by + 2, wz0 + 1, bronzeFn, 'brass');
    fillBox(g, wx0 - 1, by, wz1 - 1, wx1 + 1, by + 2, wz1 + 1, bronzeFn, 'brass');
    fillBox(g, wx0 - 1, by, wz0 - 1, wx0 + 1, by + 2, wz1 + 1, bronzeFn, 'brass');
    fillBox(g, wx1 - 1, by, wz0 - 1, wx1 + 1, by + 2, wz1 + 1, bronzeFn, 'brass');
    // Square dark forged-iron rivet bosses along bronze band
    for (let rx = wx0 + 6; rx <= wx1 - 6; rx += 8) {
      g.set(rx, by + 1, wz1 + 2, ironFn(rx, by + 1, wz1 + 2), 'iron');
      g.set(rx, by + 1, wz0 - 2, ironFn(rx, by + 1, wz0 - 2), 'iron');
    }
    for (let rz = wz0 + 6; rz <= wz1 - 6; rz += 8) {
      g.set(wx0 - 2, by + 1, rz, ironFn(wx0 - 2, by + 1, rz), 'iron');
      g.set(wx1 + 2, by + 1, rz, ironFn(wx1 + 2, by + 1, rz), 'iron');
    }
  }

  // Interior Artificers Forge Hall props visible through open vault arch
  // Dry forge ember hearth against rear wall (ZERO static magma fluid!)
  fillBox(g, cx - 12, 8, wz0 + 5, cx + 12, 24, wz0 + 13, basaltXY, 'stone');
  g.clearBox(cx - 8, 10, wz0 + 7, cx + 8, 20, wz0 + 14);
  fillBox(g, cx - 7, 9, wz0 + 7, cx + 7, 13, wz0 + 10, amberGlow, 'emissive_rune');
  fillBox(g, cx - 8, 10, wz0 + 12, cx + 8, 10, wz0 + 13, bronzeFn, 'brass');
  // Master Anvil on oak block right behind portal
  fillCylinder(g, cx, wz0 + 26, 8, 13, 3.6, endgrainFn, 'endgrain');
  fillBox(g, cx - 4, 14, wz0 + 24, cx + 4, 16, wz0 + 28, forgedFn, 'forged_metal');
  fillBox(g, cx - 6, 17, wz0 + 23, cx + 7, 18, wz0 + 29, forgedFn, 'forged_metal');
  // Artificer drafting workbench with blue schematic sheet on right interior flank
  fillBox(g, cx + 16, 8, wz0 + 22, cx + 38, 15, wz0 + 30, oakFn, 'timber');
  fillBox(g, cx + 15, 16, wz0 + 21, cx + 39, 17, wz0 + 31, endgrainFn, 'endgrain');
  fillBox(g, cx + 20, 18, wz0 + 23, cx + 32, 18, wz0 + 29, blueprintFn, 'fabric');
  // Structural forged-iron ceiling tie beam spanning the vault hall to anchor chandelier
  fillBox(g, wx0 + 4, wallTop - 4, cz + 5, wx1 - 4, wallTop - 2, cz + 8, forgedFn, 'forged_metal');
  // Hanging heavy forged-bronze chandelier inside hall
  drawHangingLantern(g, cx, wallTop - 4, cz + 6, 14, forgedFn, 'forged_metal', bronzeFn, amberGlow);

  // Monumental bronze-banded VAULT ARCH: unobstructed clear box x = 60..87 (28 vox = 1.40m!), y = 8..48 (2.05m!)
  const doorX0 = 60;
  const doorX1 = 87;
  const doorTopY = 48;
  g.clearBox(doorX0, 8, wz1 - 5, doorX1, doorTopY, wz1 + 5);
  // Heavy stepped bronze-and-iron trapezoidal arch framing strictly outside clear opening
  fillBox(g, doorX0 - 6, 8, wz1 - 1, doorX0 - 1, 48, wz1 + 4, ashlarTrim, 'ashlar');
  fillBox(g, doorX1 + 1, 8, wz1 - 1, doorX1 + 6, 48, wz1 + 4, ashlarTrim, 'ashlar');
  fillBox(g, doorX0 - 4, 8, wz1 + 4, doorX0 - 1, 49, wz1 + 5, bronzeFn, 'brass');
  fillBox(g, doorX1 + 1, 8, wz1 + 4, doorX1 + 4, 49, wz1 + 5, bronzeFn, 'brass');
  // Heavy horizontal vault lintel & keystone anvil crest
  fillBox(g, doorX0 - 7, doorTopY + 1, wz1 - 1, doorX1 + 7, doorTopY + 5, wz1 + 5, ashlarTrim, 'ashlar');
  fillBox(g, doorX0 - 5, doorTopY + 1, wz1 + 4, doorX1 + 5, doorTopY + 4, wz1 + 6, bronzeFn, 'brass');
  fillBox(g, cx - 4, doorTopY + 2, wz1 + 5, cx + 4, doorTopY + 7, wz1 + 7, forgedFn, 'forged_metal');
  // Open thick riveted double vault doors swung flush inside hall walls
  fillBox(g, doorX0 - 1, 8, wz1 - 18, doorX0 - 1, 44, wz1 - 4, forgedFn, 'forged_metal');
  fillBox(g, doorX1 + 1, 8, wz1 - 18, doorX1 + 1, 44, wz1 - 4, forgedFn, 'forged_metal');
  fillBox(g, doorX0 - 1, 18, wz1 - 16, doorX0 - 1, 21, wz1 - 6, bronzeFn, 'brass');
  fillBox(g, doorX1 + 1, 18, wz1 - 16, doorX1 + 1, 21, wz1 - 6, bronzeFn, 'brass');
  g.clearBox(doorX0, 8, wz1 - 6, doorX1, doorTopY, wz1 + 6);

  // Recessed amber-glowing lancet forge windows across ALL 4 walls
  const winOpts = {
    frameFn: forgedFn,
    sillFn: ashlarTrim,
    glassFn: amberGlass,
    glowFn: amberGlow,
    sillMat: 'ashlar',
    frameMat: 'forged_metal',
    arched: true,
    depth: 4,
    trimCol: bronzeFn,
    trimMat: 'brass',
  };
  // Front flanking lancets (1F)
  drawWindowZ(g, 33, 44, 27, 47, wz1, 1, winOpts);
  drawWindowZ(g, 104, 115, 27, 47, wz1, 1, winOpts);
  // Side elevations (3 stately buttressed lancet bays)
  for (const [wzA, wzB] of [[30, 39], [48, 58], [67, 76]]) {
    drawWindowX(g, wzA, wzB, 27, 47, wx0, -1, winOpts);
    drawWindowX(g, wzA, wzB, 57, 77, wx0, -1, winOpts);
    drawWindowX(g, wzA, wzB, 27, 47, wx1, 1, winOpts);
    drawWindowX(g, wzA, wzB, 57, 77, wx1, 1, winOpts);
  }
  // Rear elevation (tall lancets + heavy service vault hatch)
  drawWindowZ(g, 33, 44, 27, 47, wz0, -1, winOpts);
  drawWindowZ(g, 104, 115, 27, 47, wz0, -1, winOpts);
  drawWindowZ(g, 33, 44, 57, 77, wz0, -1, winOpts);
  drawWindowZ(g, 104, 115, 57, 77, wz0, -1, winOpts);
  fillBox(g, 64, 8, wz0 - 1, 84, 34, wz0 + 3, forgedFn, 'forged_metal');
  fillBox(g, 62, 8, wz0 - 2, 64, 36, wz0 + 1, bronzeFn, 'brass');
  fillBox(g, 84, 8, wz0 - 2, 86, 36, wz0 + 1, bronzeFn, 'brass');
  fillBox(g, 62, 36, wz0 - 2, 86, 38, wz0 + 1, bronzeFn, 'brass');
  fillBox(g, 73, 12, wz0 - 2, 75, 32, wz0 - 2, bronzeFn, 'brass');
  // Twin glowing amber brazier sconces flanking rear service vault hatch
  for (const sx of [59, 89]) {
    fillBox(g, sx - 1, 22, wz0 - 1, sx + 1, 23, wz0 - 3, forgedFn, 'forged_metal');
    fillBox(g, sx - 1, 24, wz0 - 2, sx + 1, 28, wz0 - 3, amberGlow, 'emissive_rune');
    fillBox(g, sx - 2, 29, wz0 - 1, sx + 2, 30, wz0 - 3, bronzeFn, 'brass');
  }

  // Side cargo stack (ingot bars + blueprint crate on left terrace)
  fillBox(g, wx0 - 12, 2, cz - 14, wx0 - 5, 8, cz - 6, oakFn, 'timber');
  fillBox(g, wx0 - 11, 9, cz - 13, wx0 - 6, 9, cz - 7, parchmentFn, 'fabric');
  fillBox(g, wx0 - 12, 2, cz + 2, wx0 - 6, 5, cz + 8, bronzeFn, 'brass');
  fillBox(g, wx0 - 11, 6, cz + 3, wx0 - 7, 8, cz + 7, forgedFn, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 3. PROUD 2-VOX INTERLOCKING BRONZE GEAR FACADE RELIEF (+Z upper face!)
  // ---------------------------------------------------------------------------
  // Recessed dark forged-iron relief bay framing the meshing clockwork mechanism
  fillBox(g, cx - 34, 57, wz1, cx + 34, 81, wz1 + 1, forgedFn, 'forged_metal');
  fillBox(g, cx - 35, 56, wz1 + 1, cx + 35, 57, wz1 + 2, bronzeFn, 'brass');
  fillBox(g, cx - 35, 81, wz1 + 1, cx + 35, 82, wz1 + 2, bronzeFn, 'brass');
  // Central master 12-tooth bronze cog + two meshing flanking 8-tooth pinions!
  drawBronzeGear(g, cx, 69, wz1, 10.5, 6.8, 12, 0.0, bronzeFn, ironFn, forgedFn, amberGlow);
  drawBronzeGear(g, cx - 20, 68, wz1, 6.8, 4.0, 8, Math.PI / 8, bronzeFn, ironFn, forgedFn, null);
  drawBronzeGear(g, cx + 20, 68, wz1, 6.8, 4.0, 8, Math.PI / 8, bronzeFn, ironFn, forgedFn, null);

  // Rear gable bronze medallion mirroring clockwork motif
  drawBronzeGear(g, cx, 69, wz0 - 1, 9.0, 5.8, 10, 0.15, bronzeFn, ironFn, forgedFn, amberGlow);

  // ---------------------------------------------------------------------------
  // 4. Twin Rear Basalt Forge Smokestacks (-Z, flanking rear vault wall)
  // ---------------------------------------------------------------------------
  for (const sx of [54, 94]) {
    fillBox(g, sx - 5, 2, wz0 - 8, sx + 5, 114, wz0 + 1, basaltXY, 'stone');
    for (const ry of [38, 66, 92, 110]) {
      fillBox(g, sx - 6, ry, wz0 - 9, sx + 6, ry + 2, wz0 + 2, bronzeFn, 'brass');
    }
    // Glowing amber spark vent inside top brazier cage
    fillBox(g, sx - 3, 114, wz0 - 6, sx + 3, 116, wz0 - 1, amberGlow, 'emissive_rune');
    for (const [ox, oz] of [[-4, -7], [4, -7], [-4, 0], [4, 0]]) {
      fillBox(g, sx + ox, 114, wz0 + oz, sx + ox, 121, wz0 + oz, forgedFn, 'forged_metal');
    }
    fillBox(g, sx - 5, 121, wz0 - 8, sx + 5, 122, wz0 + 1, bronzeFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Ribbed Dwarven Barrel Roof, Skylight Monitor & Anvil Finials (exact y = 127 -> 6.40m!)
  // ---------------------------------------------------------------------------
  const barrelBaseY = wallTop; // 84
  const barrelRise = 26; // crown = 110
  const halfX = (wx1 - wx0) * 0.5 + 4; // 58
  // Fill gable end semicircular vault walls (Z = wz0, wz1)
  for (let i = 0; i <= barrelRise; i += 1) {
    const t = 1 - i / barrelRise;
    const dxMax = Math.round(halfX * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))));
    const y = barrelBaseY + i;
    fillBox(g, cx - dxMax, y, wz0, cx + dxMax, y, wz0 + 3, basaltXY, 'stone');
    fillBox(g, cx - dxMax, y, wz1 - 3, cx + dxMax, y, wz1, basaltXY, 'stone');
  }
  // Curved barrel roof shell using watertight sqrt profile
  for (let z = wz0 - 3; z <= wz1 + 3; z += 1) {
    const isRib = (z - wz0) % 14 === 0 || (z - wz0) % 14 === 1 || z <= wz0 - 1 || z >= wz1 + 1;
    for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx += 1) {
      const tx = dx / halfX;
      if (Math.abs(tx) > 1) continue;
      const ySurf = Math.round(barrelBaseY + barrelRise * Math.sqrt(Math.max(0, 1 - tx * tx)));
      const yBot = Math.max(barrelBaseY, ySurf - 3);
      if (isRib) {
        fillBox(g, cx + dx, yBot, z, cx + dx, ySurf + 2, z, forgedFn, 'forged_metal');
        if (Math.abs(dx) % 8 <= 1) {
          g.set(cx + dx, ySurf + 2, z, bronzeFn(cx + dx, ySurf + 2, z), 'brass');
        }
      } else {
        fillBox(g, cx + dx, yBot, z, cx + dx, ySurf, z, copperTile, 'tile');
      }
    }
  }
  // Decorative front bronze barrel-arch brow trim echoing gear geometry
  for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx += 1) {
    const tx = dx / halfX;
    if (Math.abs(tx) > 1) continue;
    const ySurf = Math.round(barrelBaseY + barrelRise * Math.sqrt(Math.max(0, 1 - tx * tx)));
    fillBox(g, cx + dx, ySurf - 1, wz1 + 2, cx + dx, ySurf + 2, wz1 + 3, bronzeFn, 'brass');
    fillBox(g, cx + dx, ySurf - 1, wz0 - 3, cx + dx, ySurf + 2, wz0 - 2, bronzeFn, 'brass');
  }

  // Raised bronze-louvered glowing skylight ridge monitor (y = 109..118)
  const monZ0 = wz0 + 16;
  const monZ1 = wz1 - 16;
  fillBox(g, cx - 11, 108, monZ0, cx + 11, 117, monZ1, forgedFn, 'forged_metal');
  // Glowing amber clerestory slots along East & West monitor sides
  for (let z = monZ0 + 4; z <= monZ1 - 4; z += 8) {
    fillBox(g, cx - 11, 111, z, cx - 11, 114, z + 4, amberGlow, 'emissive_rune');
    fillBox(g, cx + 11, 111, z, cx + 11, 114, z + 4, amberGlow, 'emissive_rune');
  }
  // Stepped riveted-bronze monitor cap
  fillBox(g, cx - 13, 117, monZ0 - 2, cx + 13, 119, monZ1 + 2, bronzeFn, 'brass');
  fillBox(g, cx - 8, 120, monZ0, cx + 8, 121, monZ1, copperTile, 'tile');
  fillBox(g, cx - 4, 121, monZ0, cx + 4, 122, monZ1, forgedFn, 'forged_metal');

  // Twin monumental bronze Anvil-Crest Finials reaching exact y = 127 (6.40m!)
  for (const fz of [wz1 - 18, wz0 + 18]) {
    fillBox(g, cx - 2, 119, fz - 2, cx + 2, 124, fz + 2, bronzeFn, 'brass');
    fillBox(g, cx - 5, 125, fz - 3, cx + 5, 127, fz + 3, bronzeFn, 'brass');
    fillBox(g, cx - 2, 126, fz - 1, cx + 2, 127, fz + 1, forgedFn, 'forged_metal');
  }

  // Front barrel apex gear finial tying facade crest to skyline
  drawBeam6(g, cx, 108, wz1 + 1, cx, 119, wz1 + 1, bronzeFn, 'brass', 1, 1, 1);
  fillBox(g, cx - 2, 119, wz1, cx + 3, 121, wz1 + 2, forgedFn, 'forged_metal');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_canyon_apron`,
      minX: -3.4,
      maxX: 3.4,
      minZ: -2.7,
      maxZ: 2.7,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_vault_steps`,
      minX: -1.2,
      maxX: 1.2,
      minZ: 1.45,
      maxZ: 2.15,
      topY: 0.4,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_artificers_hall_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.85,
      maxZ: 1.15,
      topY: 0.4,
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
  return finishGuildhallHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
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
  name: '铜砧工匠行会大厅',
  nameEn: 'Copperanvil Artificers Hall',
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
