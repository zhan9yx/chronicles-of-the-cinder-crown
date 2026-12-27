/**
 * @file src/content/packs/buildings_civic/regional_taverns_and_inns/inn_desert_silk_moon_teahouse.js
 * Desert Silk-Moon Oasis Teahouse (`amber_canyon_badlands`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 5.60m D x 5.60m H):
 * - Grounded sandstone courtyard terrace framed by wind-swept ochre sand drifts,
 *   plastered courtyard benches with woven cushions & low brass tea table
 * - Warm ochre-sandstone & cream-plaster two-tier flat-roofed oasis pavilion ringed
 *   by cobalt & turquoise glazed-tile mosaic friezes (`glaze`) & projecting cedar vigas
 * - Scalloped horseshoe entrance arch (`>= 24 vox = 1.20m` clear opening, >= 2.00m tall)
 *   framed in alternating cream stone & cobalt glazed voussoirs with hanging brass lantern
 * - Glowing carved cedar mashrabiya lattice windows (`emissive_rune` behind `glass`)
 * - Ribbed cobalt-and-turquoise glazed corner tea dome crowned by brass crescent finial (5.60m)
 * - Striped saffron-and-indigo woven rooftop sun-canopy perched on cedar pergola posts
 * - Clustered strictly DRY hollow glazed amphorae (`fluidContainers`, `initialMass: 0`,
 *   ZERO static water!), potted desert aloe planters & hanging brass moon signboard
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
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
  clamp01,
  drawBeam6,
  drawHollowAmphora,
  drawLantern,
  drawLine6,
  finishTavernHandle,
  hash2,
  pinFootprintBounds,
} from './tavern_helpers.js';

export const entryId = 'inn_desert_silk_moon_teahouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'glaze',
  'fabric',
  'brass',
  'foliage',
  'glass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'silk_moon_glazed_amphora_west_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'hollow_glazed_amphora',
    floorY: 0.35,
    rimY: 1.05,
  }),
  Object.freeze({
    id: 'silk_moon_glazed_amphora_east_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'hollow_glazed_amphora',
    floorY: 0.35,
    rimY: 1.15,
  }),
]);

/**
 * Draw a deeply recessed cedar mashrabiya lattice window with glowing amber backing.
 */
function drawMashrabiyaXY(g, cx, ySill, zOuter, dirZ, halfW, h, cedarFn, glowFn, glassCol, glazeTrimFn) {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = ySill + h;
  const zIn = zOuter - dirZ * 4;
  const zMin = Math.min(zOuter, zIn);
  const zMax = Math.max(zOuter, zIn);

  // Projecting glazed sill extending inward so emissive backing rests solidly on ySill
  g.box(x0 - 2, ySill - 1, Math.min(zOuter + dirZ * 2, zIn), x1 + 2, ySill, Math.max(zOuter + dirZ * 2, zIn), glazeTrimFn, 'glaze');
  g.clearBox(x0, ySill + 1, zMin, x1, yTop, zMax);

  // Outer carved cedar surround & pointed arch lintel frieze
  g.box(x0 - 2, ySill, zOuter - dirZ, x0 - 1, yTop + 1, zOuter + dirZ, cedarFn, 'timber');
  g.box(x1 + 1, ySill, zOuter - dirZ, x1 + 2, yTop + 1, zOuter + dirZ, cedarFn, 'timber');
  g.box(x0 - 2, yTop + 1, zOuter - dirZ, x1 + 2, yTop + 2, zOuter + dirZ * 2, glazeTrimFn, 'glaze');

  // Warm lantern-lit interior behind clear amber glass
  const zGlow = zOuter - dirZ * 3;
  const zGlass = zOuter - dirZ * 1;
  g.box(x0, ySill + 1, zGlow - dirZ, x1, yTop, zGlow, glowFn, 'emissive_rune');
  g.box(x0, ySill + 1, zGlass, x1, yTop, zGlass, glassCol, 'glass');

  // Pierced geometric mashrabiya cedar lattice bars (crisp balanced grid so warm glow shines clearly at LOD0 & LOD1)
  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const lx = x - x0;
      const ly = y - (ySill + 1);
      const isBorder = x === x0 || x === x1 || y === ySill + 1 || y === yTop;
      const isFrameCross = lx === Math.floor((x1 - x0) * 0.5) || ly === Math.floor((yTop - ySill) * 0.5);
      const isDiamond = ((lx + ly) % 7 === 0) || ((lx - ly + 70) % 7 === 0);
      if (isBorder || isFrameCross || isDiamond) {
        g.set(x, y, zOuter, cedarFn(x, y, zOuter), 'timber');
      }
    }
  }
}

function drawMashrabiyaZY(g, xOuter, dirX, ySill, cz, halfW, h, cedarFn, glowFn, glassCol, glazeTrimFn) {
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  const yTop = ySill + h;
  const xIn = xOuter - dirX * 4;
  const xMin = Math.min(xOuter, xIn);
  const xMax = Math.max(xOuter, xIn);

  g.box(Math.min(xOuter + dirX * 2, xIn), ySill - 1, z0 - 2, Math.max(xOuter + dirX * 2, xIn), ySill, z1 + 2, glazeTrimFn, 'glaze');
  g.clearBox(xMin, ySill + 1, z0, xMax, yTop, z1);

  g.box(xOuter - dirX, ySill, z0 - 2, xOuter + dirX, yTop + 1, z0 - 1, cedarFn, 'timber');
  g.box(xOuter - dirX, ySill, z1 + 1, xOuter + dirX, yTop + 1, z1 + 2, cedarFn, 'timber');
  g.box(xOuter - dirX, yTop + 1, z0 - 2, xOuter + dirX * 2, yTop + 2, z1 + 2, glazeTrimFn, 'glaze');

  const xGlow = xOuter - dirX * 3;
  const xGlass = xOuter - dirX * 1;
  g.box(xGlow - dirX, ySill + 1, z0, xGlow, yTop, z1, glowFn, 'emissive_rune');
  g.box(xGlass, ySill + 1, z0, xGlass, yTop, z1, glassCol, 'glass');

  for (let y = ySill + 1; y <= yTop; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const lz = z - z0;
      const ly = y - (ySill + 1);
      const isBorder = z === z0 || z === z1 || y === ySill + 1 || y === yTop;
      const isFrameCross = lz === Math.floor((z1 - z0) * 0.5) || ly === Math.floor((yTop - ySill) * 0.5);
      const isDiamond = ((lz + ly) % 7 === 0) || ((lz - ly + 70) % 7 === 0);
      if (isBorder || isFrameCross || isDiamond) {
        g.set(xOuter, y, z, cedarFn(xOuter, y, z), 'timber');
      }
    }
  }
}

function buildGrid() {
  // Exact occupied target: X = 4..143 (140 vox = 7.00m), Z = 4..115 (112 vox = 5.60m), Y = 0..111 (112 vox = 5.60m)
  const dimX = 148;
  const dimY = 116;
  const dimZ = 120;
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 115;
  const cx = 74;
  const cz = 60;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Warm oasis ochre sandstone, cobalt/turquoise glazed tiles, cedar & saffron-indigo fabric
  const sandstoneXZ = paint('ashlar', 0xcfa97a, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.06 });
  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd9a870,
    plane: 'xy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0xa67c4e,
    variation: 0.06,
    seed: 503,
  });
  const sandstoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xcf9e66,
    plane: 'zy',
    courseH: 5,
    blockW: 11,
    mortarHex: 0x9c7246,
    variation: 0.06,
    seed: 509,
  });
  const warmPlasterXY = (x, y, z) => {
    const base = paint('plaster', 0xe2b682, { plane: 'xy', variance: 0.05 })(x, y, z);
    return y < 13 ? lerpColorHex(0xb98552, base, clamp01((y - 5) / 8)) : base;
  };
  const creamStone = paint('ashlar', 0xede0c4, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.04 });
  const desertSand = (x, y, z) => {
    const r = Math.sin(x * 0.14 + Math.cos(z * 0.13) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0xd4ab76, 0xe7c99b, r);
  };

  const cobaltGlaze = (x, y, z) => {
    const w = hash2(Math.floor(x / 2), Math.floor(y / 2) + Math.floor(z / 2), 521);
    return lerpColorHex(0x1b4c9c, 0x2a72d4, w);
  };
  const turquoiseGlaze = (x, y, z) => {
    const w = hash2(Math.floor(x / 2), Math.floor(y / 2) + Math.floor(z / 2), 523);
    return lerpColorHex(0x218d94, 0x36b5b8, w);
  };
  const mosaicFrieze = (x, y, z) => {
    const p = (Math.floor(x / 2) + Math.floor(z / 2) + Math.floor(y / 2)) % 4;
    if (p === 0) return 0x1d52a8;
    if (p === 1) return 0x2ea7aa;
    if (p === 2) return 0xebe0c4;
    return 0xd69638;
  };
  const terracotta = paint('tile', 0xb95a38, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.06 });
  const cedarBeam = paint('timber', 0x5c3c24, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.05 });
  const vigaEnd = paint('endgrain', 0x9b7048, { variance: 0.07 });
  const saffronIndigoCanopy = (x, y, z) => {
    const band = Math.floor(x / 5) % 4;
    if (band === 0) return 0x1e3f78; // deep indigo
    if (band === 2) return 0xdc932b; // rich saffron gold
    return 0xeadbc0; // warm woven ivory
  };
  const cushionFabric = (x, y, z) => ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? 0xa8382c : 0x224c8c;
  const desertBrass = (x, y, z) => {
    const s = 0.5 + 0.5 * Math.sin(x * 0.25 + y * 0.28 + z * 0.22);
    return lerpColorHex(0xc49435, 0xebc45c, s * 0.72 + 0.2);
  };
  const aloeLeaf = (x, y, z) => lerpColorHex(0x3a6e44, 0x6ea162, hash2(x, y + z, 541));
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf8e5b4 : 0xe4bc6c;
  const teaGlow = (x, y, z) => (y % 4 === 0 ? 0xffaa3a : 0xffe291);

  // Structural layout
  const floorY = 5;    // 0.30m walkable sandstone terrace
  const hallX0 = 18;
  const hallX1 = 128;
  const hallZ0 = 14;
  const hallZ1 = 76;
  const hallTopY = 56;
  const parapetY = 63;

  // ---------------------------------------------------------------------------
  // 1. Grounded Sandstone Courtyard Terrace & Wind-Swept Sand Apron (y = 0..5)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const inMainPad = x >= 10 && x <= 137 && z >= 10 && z <= 109;
      const inRim = x <= 12 || x >= 135 || z <= 12 || z >= 107;
      for (let y = 0; y <= (inMainPad ? floorY : 2); y += 1) {
        if (inRim && y === 0) {
          g.set(x, y, z, desertSand(x, y, z), 'sand');
        } else if (y === floorY && x >= 12 && x <= 135 && z >= 12 && z <= 107) {
          g.set(x, y, z, sandstoneXZ(x, y, z), 'stone');
        } else {
          g.set(x, y, z, inRim ? desertSand(x, y, z) : sandstoneXY(x, y, z), inRim ? 'sand' : 'stone');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, desertSand, 'sand');
  g.box(xMin, 0, 14, 12, 2, 102, desertSand, 'sand');
  g.box(135, 0, 14, xMax, 2, 102, desertSand, 'sand');
  g.box(14, 0, zMin, 132, 2, 12, desertSand, 'sand');
  g.box(14, 0, 107, 132, 2, zMax, desertSand, 'sand');
  // Broad stepped front courtyard welcome carpet strip inlaid in cobalt & saffron stone
  g.box(58, floorY, 76, 90, floorY, 108, mosaicFrieze, 'glaze');

  // ---------------------------------------------------------------------------
  // 2. Warm Ochre-Sandstone Main Teahouse Hall & Mosaic Parapets (y = 6..63)
  // ---------------------------------------------------------------------------
  for (let y = floorY + 1; y <= hallTopY; y += 1) {
    const isFrieze = y >= 48 && y <= 53;
    const isBand = y === 47 || y === 54;
    for (let x = hallX0; x <= hallX1; x += 1) {
      const fn = isFrieze ? mosaicFrieze : isBand ? creamStone : sandstoneXY;
      const mat = isFrieze ? 'glaze' : 'stone';
      g.box(x, y, hallZ0, x, y, hallZ0 + 3, fn, mat);
      g.box(x, y, hallZ1 - 3, x, y, hallZ1, fn, mat);
    }
    for (let z = hallZ0; z <= hallZ1; z += 1) {
      const fn = isFrieze ? mosaicFrieze : isBand ? creamStone : sandstoneZY;
      const mat = isFrieze ? 'glaze' : 'stone';
      g.box(hallX0, y, z, hallX0 + 3, y, z, fn, mat);
      g.box(hallX1 - 3, y, z, hallX1, y, z, fn, mat);
    }
  }
  // Flat sandstone roof deck + parapet wall with stepped desert merlons
  g.box(hallX0 + 2, hallTopY - 2, hallZ0 + 2, hallX1 - 2, hallTopY, hallZ1 - 2, sandstoneXZ, 'stone');
  for (let y = hallTopY + 1; y <= parapetY; y += 1) {
    g.box(hallX0, y, hallZ0, hallX1, y, hallZ0 + 2, warmPlasterXY, 'plaster');
    g.box(hallX0, y, hallZ1 - 2, hallX1, y, hallZ1, warmPlasterXY, 'plaster');
    g.box(hallX0, y, hallZ0, hallX0 + 2, y, hallZ1, warmPlasterXY, 'plaster');
    g.box(hallX1 - 2, y, hallZ0, hallX1, y, hallZ1, warmPlasterXY, 'plaster');
  }
  // Cobalt glazed coping cap + stepped merlon crenellations
  g.box(hallX0 - 1, parapetY, hallZ0 - 1, hallX1 + 1, parapetY + 1, hallZ0 + 2, cobaltGlaze, 'glaze');
  g.box(hallX0 - 1, parapetY, hallZ1 - 2, hallX1 + 1, parapetY + 1, hallZ1 + 1, cobaltGlaze, 'glaze');
  g.box(hallX0 - 1, parapetY, hallZ0 - 1, hallX0 + 2, parapetY + 1, hallZ1 + 1, cobaltGlaze, 'glaze');
  g.box(hallX1 - 2, parapetY, hallZ0 - 1, hallX1 + 1, parapetY + 1, hallZ1 + 1, cobaltGlaze, 'glaze');
  for (let x = hallX0 + 6; x <= hallX1 - 6; x += 14) {
    for (const pz of [hallZ0, hallZ1 - 1]) {
      g.box(x - 2, parapetY + 2, pz, x + 2, parapetY + 3, pz + 1, creamStone, 'stone');
      g.box(x - 1, parapetY + 4, pz, x + 1, parapetY + 4, pz + 1, turquoiseGlaze, 'glaze');
    }
  }
  // Projecting cedar viga roof beams exposing endgrain tips along +Z & -Z walls
  for (let x = hallX0 + 8; x <= hallX1 - 8; x += 10) {
    g.box(x - 1, 54, hallZ1 - 1, x + 1, 56, hallZ1 + 4, cedarBeam, 'timber');
    g.box(x - 1, 54, hallZ1 + 4, x + 1, 56, hallZ1 + 4, vigaEnd, 'endgrain');
    g.box(x - 1, 54, hallZ0 - 4, x + 1, 56, hallZ0 + 1, cedarBeam, 'timber');
    g.box(x - 1, 54, hallZ0 - 4, x + 1, 56, hallZ0 - 4, vigaEnd, 'endgrain');
  }
  // Projecting dry terracotta canales roof drain spouts
  for (const cxSp of [54, 108]) {
    g.box(cxSp - 1, 56, hallZ0 - 7, cxSp + 1, 57, hallZ0 + 1, terracotta, 'tile');
    g.clearBox(cxSp, 57, hallZ0 - 7, cxSp, 57, hallZ0);
  }

  // Interior warm teahouse floor, serving counter & lantern glow visible through horseshoe arch
  g.box(hallX0 + 4, floorY, hallZ0 + 4, hallX1 - 4, floorY, hallZ1 - 4, sandstoneXZ, 'stone');
  g.box(58, floorY + 1, 40, 92, floorY + 14, 46, mosaicFrieze, 'glaze');
  g.box(56, floorY + 15, 39, 94, floorY + 16, 47, desertBrass, 'brass');
  g.box(60, floorY + 1, 35, 88, 37, 37, cedarBeam, 'timber');
  g.box(62, floorY + 17, 36, 86, 35, 38, teaGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 3. Scalloped Horseshoe Entrance Arch (+Z, honest >= 24 vox wide x 42 vox tall!)
  // ---------------------------------------------------------------------------
  // Outer projecting framed portal pishtaq (X = 52..96, Z = hallZ1..hallZ1+6, y = 6..62)
  const portX0 = 52;
  const portX1 = 96;
  const portZ = hallZ1 + 5;
  g.box(portX0, floorY + 1, hallZ1, portX1, 63, portZ, sandstoneXY, 'stone');
  g.box(portX0 - 1, floorY + 1, portZ - 1, portX1 + 1, 63, portZ, mosaicFrieze, 'glaze');
  // Recessed inner cream stone panel framing horseshoe arch
  g.box(portX0 + 3, floorY + 1, portZ - 2, portX1 - 3, 59, portZ, creamStone, 'stone');
  // Carve generous Moorish HORSESHOE archway opening (clear width >= 25 vox = 1.25m, >= 1.90m under lantern!)
  const archCY = 41;
  const archR = 14;
  const openHalfBase = 13; // 61..86 = 26 clear vox at doorway threshold!
  for (let y = floorY + 1; y <= archCY + archR; y += 1) {
    for (let x = cx - archR; x <= cx + archR; x += 1) {
      if (y < archCY - 3) {
        if (Math.abs(x - cx) >= openHalfBase) continue;
      } else {
        const dx = x - (cx - 0.5);
        const dy = y - archCY;
        if (dx * dx + dy * dy > archR * archR) continue;
      }
      g.clearBox(x, y, hallZ1 - 6, x, y, portZ + 2);
    }
  }
  // Alternating cobalt/cream scalloped voussoir teeth ringing horseshoe curve!
  for (let y = archCY - 6; y <= archCY + archR + 4; y += 1) {
    for (let x = cx - archR - 4; x <= cx + archR + 4; x += 1) {
      const dx = x - (cx - 0.5);
      const dy = y - archCY;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (dy < -4 && Math.abs(dx) < openHalfBase + 0.5) continue;
      if (d >= archR - 0.2 && d <= archR + 3.2) {
        const scallop = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18);
        const isCobalt = (scallop & 1) === 0;
        g.box(x, y, portZ - 1, x, y, portZ + 1, isCobalt ? cobaltGlaze : creamStone, isCobalt ? 'glaze' : 'stone');
        if (isCobalt && d <= archR + 1.1 && dy > -3) {
          g.set(x, y, portZ + 1, turquoiseGlaze(x, y, portZ + 1), 'glaze');
        }
      }
    }
  }
  // Cobalt mosaic arch spandrel medallions
  for (const sx of [cx - 15, cx + 15]) {
    g.ellipsoid(sx, 53, portZ, 2.5, 2.5, 1.0, turquoiseGlaze, 'glaze');
    g.set(sx, 53, portZ + 1, desertBrass(sx, 53, portZ + 1), 'brass');
  }
  // Pierced brass lantern hanging high inside horseshoe arch crown (bottom finial y = 41 -> 2.05m headroom!)
  drawBeam6(g, cx - 1, archCY + archR - 2, portZ - 2, cx - 1, archCY + archR + 2, portZ - 2, desertBrass, 'brass', 1, 0, 1);
  drawLine6(g, cx, archCY + archR - 2, portZ - 2, cx, archCY + 9, portZ - 2, desertBrass, 'brass', 0.7);
  drawLantern(g, cx, archCY + 1, portZ - 2, desertBrass, 'brass', teaGlow, amberGlass, 2, 6);

  // Rear arched service doorway (-Z, honest 20 vox wide)
  g.clearBox(cx - 10, floorY + 1, hallZ0 - 2, cx + 9, 40, hallZ0 + 5);
  g.box(cx - 12, floorY + 1, hallZ0 - 2, cx - 11, 41, hallZ0 + 1, cedarBeam, 'timber');
  g.box(cx + 10, floorY + 1, hallZ0 - 2, cx + 11, 41, hallZ0 + 1, cedarBeam, 'timber');
  g.box(cx - 13, 41, hallZ0 - 2, cx + 12, 43, hallZ0 + 2, cobaltGlaze, 'glaze');

  // Glowing carved cedar mashrabiya windows on ALL elevations
  for (const wx of [36, 110]) {
    drawMashrabiyaXY(g, wx, 18, hallZ1, 1, 8, 19, cedarBeam, teaGlow, amberGlass, turquoiseGlaze);
    drawMashrabiyaXY(g, wx, 18, hallZ0, -1, 8, 18, cedarBeam, teaGlow, amberGlass, cobaltGlaze);
  }
  drawMashrabiyaZY(g, hallX1, 1, 19, 45, 9, 18, cedarBeam, teaGlow, amberGlass, turquoiseGlaze);
  drawMashrabiyaZY(g, hallX0, -1, 19, 45, 8, 18, cedarBeam, teaGlow, amberGlass, cobaltGlaze);

  // ---------------------------------------------------------------------------
  // 4. Cobalt-and-Turquoise Ribbed Oasis Dome Tower (-X side, exact y = 111 = 5.60m!)
  // ---------------------------------------------------------------------------
  const dCX = 42;
  const dCZ = 40;
  const drumR = 16;
  // Octagonal sandstone/mosaic drum rising from roof deck (y = 56..77)
  for (let y = hallTopY; y <= 77; y += 1) {
    const isBand = y >= 72 && y <= 75;
    for (let z = dCZ - drumR - 1; z <= dCZ + drumR + 1; z += 1) {
      for (let x = dCX - drumR - 1; x <= dCX + drumR + 1; x += 1) {
        const d = Math.hypot(x - dCX, z - dCZ);
        if (d <= drumR && d >= drumR - 3.2) {
          const isWin = y >= 61 && y <= 69 && (Math.abs(x - dCX) <= 3 || Math.abs(z - dCZ) <= 3);
          if (isWin) {
            g.set(x, y, z, teaGlow(x, y, z), 'emissive_rune');
          } else {
            g.set(x, y, z, isBand ? mosaicFrieze(x, y, z) : creamStone(x, y, z), isBand ? 'glaze' : 'stone');
          }
        }
      }
    }
  }
  // Ribbed glazed-tile onion/pointed oasis dome (y = 77..102)
  for (let y = 77; y <= 102; y += 1) {
    const t = (y - 77) / 25;
    // Graceful slight bulbous swell at t=0.22 tapering to crisp pointed ogee peak
    const r = t < 0.22
      ? drumR * (0.98 + Math.sin((t / 0.22) * Math.PI * 0.5) * 0.08)
      : drumR * 1.06 * Math.pow(1 - (t - 0.22) / 0.78, 0.78);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.2) continue;
        if (d < r - 2.6 && t < 0.85) continue;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 8) > 0.35;
        const col = rib ? turquoiseGlaze(dCX + dx, y, dCZ + dz) : cobaltGlaze(dCX + dx, y, dCZ + dz);
        g.set(dCX + dx, y, dCZ + dz, col, 'glaze');
      }
    }
  }
  // Solid turned brass finial spire & 6-connected crescent moon reaching exact y = 111 (5.60m!)
  g.box(dCX - 1, 99, dCZ - 1, dCX + 1, 107, dCZ + 1, desertBrass, 'brass');
  g.ellipsoid(dCX, 104, dCZ, 2.2, 2.0, 2.2, desertBrass, 'brass');
  // Crescent moon opening upward, facing +Z, anchored firmly into finial shaft
  let prevMX = null;
  let prevMY = null;
  for (let i = 0; i <= 14; i += 1) {
    const a = -Math.PI * 0.72 + (i / 14) * Math.PI * 1.44;
    const mx = Math.round(dCX + Math.sin(a) * 3.5);
    const my = Math.min(111, Math.round(108 - Math.cos(a) * 3.0));
    if (prevMX !== null) {
      drawLine6(g, prevMX, prevMY, dCZ, mx, my, dCZ, desertBrass, 'brass', 0.75);
    }
    prevMX = mx;
    prevMY = my;
  }
  g.box(dCX - 1, 105, dCZ - 1, dCX + 1, 111, dCZ + 1, desertBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Striped Saffron-and-Indigo Rooftop Sun-Canopy Pergola (+X side roof)
  // ---------------------------------------------------------------------------
  const pX0 = 70;
  const pX1 = 122;
  const pZ0 = 20;
  const pZ1 = 68;
  for (const [px, pz] of [[pX0, pZ0], [pX1, pZ0], [pX0, pZ1], [pX1, pZ1]]) {
    g.box(px - 1, hallTopY + 1, pz - 1, px + 1, 83, pz + 1, cedarBeam, 'timber');
  }
  g.box(pX0 - 1, 81, pZ0 - 1, pX1 + 1, 83, pZ0 + 1, cedarBeam, 'timber');
  g.box(pX0 - 1, 81, pZ1 - 1, pX1 + 1, 83, pZ1 + 1, cedarBeam, 'timber');
  g.box(pX0 - 1, 81, pZ0 - 1, pX0 + 1, 83, pZ1 + 1, cedarBeam, 'timber');
  g.box(pX1 - 1, 81, pZ0 - 1, pX1 + 1, 83, pZ1 + 1, cedarBeam, 'timber');
  // Smooth billowing striped saffron-and-indigo woven canopy (continuous thick slab for crisp LOD0 & LOD1!)
  for (let z = pZ0 - 2; z <= pZ1 + 2; z += 1) {
    for (let x = pX0 - 2; x <= pX1 + 2; x += 1) {
      const tx = clamp01((x - pX0) / (pX1 - pX0));
      const tz = clamp01((z - pZ0) / (pZ1 - pZ0));
      const drape = Math.sin(tx * Math.PI) * 2.5 - Math.sin(tz * Math.PI) * 1.6;
      const cy = Math.round(83 + drape);
      g.box(x, cy - 1, z, x, cy + 1, z, saffronIndigoCanopy, 'fabric');
      // Continuous crisp scalloped valance edge along perimeter
      if (x === pX0 - 2 || x === pX1 + 2 || z === pZ0 - 2 || z === pZ1 + 2) {
        const drop = ((Math.floor((x + z) / 4)) & 1) === 0 ? 4 : 2;
        g.box(x, cy - drop, z, x, cy - 1, z, saffronIndigoCanopy, 'fabric');
      }
    }
  }
  // Corner brass canopy tassels anchored solidly into canopy corner frame (y = 75..83)
  for (const [tx, tz] of [[pX0 - 2, pZ0 - 2], [pX1 + 2, pZ0 - 2], [pX0 - 2, pZ1 + 2], [pX1 + 2, pZ1 + 2]]) {
    g.box(tx, 75, tz, tx, 83, tz, desertBrass, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 6. Courtyard Benches, Dry Hollow Glazed Amphorae, Tea Table & Aloe Planters
  // ---------------------------------------------------------------------------
  // Plastered courtyard benches flanking entry with colorful woven cushions
  for (const [bx0, bx1] of [[20, 50], [98, 126]]) {
    g.box(bx0, floorY + 1, 80, bx1, floorY + 8, 92, warmPlasterXY, 'plaster');
    g.box(bx0 + 1, floorY + 9, 81, bx1 - 1, floorY + 11, 91, cushionFabric, 'fabric');
  }
  // Low brass octagonal tea table (dry, no static liquids!) seated on front east terrace
  g.ellipsoid(112, floorY + 7, 98, 6.2, 1.2, 6.2, desertBrass, 'brass');
  g.box(110, floorY + 1, 96, 114, floorY + 6, 100, cedarBeam, 'timber');
  // Small hollow brass teapot silhouette + two tiny dry ceramic cups
  g.ellipsoid(112, floorY + 9, 98, 2.0, 1.8, 2.0, desertBrass, 'brass');
  g.box(112, floorY + 10, 98, 112, floorY + 12, 98, desertBrass, 'brass');
  g.box(108, floorY + 8, 98, 109, floorY + 9, 99, turquoiseGlaze, 'glaze');
  g.box(115, floorY + 8, 99, 116, floorY + 9, 100, cobaltGlaze, 'glaze');

  // Dry Hollow Wheel-Thrown Glazed Amphorae (ZERO static water!)
  drawHollowAmphora(g, 52, floorY + 1, 99, 15, 5.2, cobaltGlaze, 'glaze', 0xede0c4, true);
  drawHollowAmphora(g, 96, floorY + 1, 99, 17, 5.6, turquoiseGlaze, 'glaze', 0xede0c4, true);
  drawHollowAmphora(g, 32, floorY + 1, 100, 12, 4.4, terracotta, 'tile', 0xdca064, false);
  // Potted desert aloe fronds in glazed cobalt courtyard urns
  for (const [ax, az] of [[18, 99], [128, 99]]) {
    drawHollowAmphora(g, ax, floorY + 1, az, 10, 4.6, cobaltGlaze, 'glaze', 0xede0c4, false);
    for (let i = 0; i < 7; i += 1) {
      const ang = (i / 7) * Math.PI * 2;
      drawLine6(g, ax, floorY + 9, az, ax + Math.cos(ang) * 5.2, floorY + 15 + (i % 2) * 3, az + Math.sin(ang) * 5.2, aloeLeaf, 'foliage', 0.9);
    }
  }

  // Hanging Brass Crescent-Moon Sign Bracket projecting off +X/+Z hall corner
  g.box(hallX1, 40, hallZ1 - 2, hallX1 + 2, 47, hallZ1 + 2, desertBrass, 'brass');
  drawBeam6(g, hallX1 + 1, 44, hallZ1 - 1, xMax - 2, 44, hallZ1 - 1, desertBrass, 'brass', 1, 1, 1);
  drawLine6(g, hallX1 + 1, 36, hallZ1, 136, 44, hallZ1, desertBrass, 'brass', 0.8);
  g.box(134, 34, hallZ1 - 1, 135, 44, hallZ1, desertBrass, 'brass');
  // Pierced hanging cobalt-and-gold moon plaque
  g.box(130, 22, hallZ1 - 2, 141, 34, hallZ1 + 1, cobaltGlaze, 'glaze');
  g.box(130, 22, hallZ1 - 2, 141, 23, hallZ1 + 1, desertBrass, 'brass');
  g.box(130, 33, hallZ1 - 2, 141, 34, hallZ1 + 1, desertBrass, 'brass');
  for (const fz of [hallZ1 - 3, hallZ1 + 2]) {
    for (let i = 0; i <= 10; i += 1) {
      const a = -Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      const mx = Math.round(135 + Math.sin(a) * 3.2);
      const my = Math.round(28 + Math.cos(a) * 3.2);
      g.set(mx, my, fz, desertBrass(mx, my, fz), 'brass');
      g.set(mx + 1, my, fz, desertBrass(mx + 1, my, fz), 'brass');
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_terrace`,
      minX: -3.0,
      maxX: 3.0,
      minZ: 1.0,
      maxZ: 2.6,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_teahouse_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.1,
      maxZ: 1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rooftop_canopy_deck`,
      minX: -0.2,
      maxX: 2.4,
      minZ: -2.0,
      maxZ: 0.5,
      topY: 2.85,
      bottomY: 2.7,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_court`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: -2.1,
      topY: 0.3,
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
  return finishTavernHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    fluidContainers,
    heightGroundShade: 0.10,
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
  name: '沙漠丝月绿洲茶馆',
  nameEn: 'Desert Silk-Moon Oasis Teahouse',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
