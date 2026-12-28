/**
 * @file src/content/packs/buildings_civic/regional_monasteries_and_libraries/mon_silverwoods_living_canopy_scriptorium.js
 * Silverwoods Living Canopy Scriptorium (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.80m H x 5.60m D -> 128 x 116 x 112 vox):
 * - Root-cradled mossy stepping-stone forest plinth with pale-birch root buttresses & fern beds
 * - Pale-birch arched botanical scriptorium with pointed leaf-rib entrance (1.25m unobstructed clear width!),
 *   central illuminated codex lectern, and sheltered open reading alcoves lined with bound codices
 * - Sweeping mossy-shingle gable roof with front botanical cross-gable, climbing helical ivy,
 *   pastel wild blossoms, and glowing emerald-gold dew-lanterns
 * - Rear polygonal botanical apse bay with curved bench, dry mossy offering basin & stacked birch logs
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
  drawBookRow,
  drawDryBasin,
  drawHangingLantern,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonasteryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './monastery_helpers.js';

export const entryId = 'mon_silverwoods_living_canopy_scriptorium';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.25; // 25 vox unobstructed arched birch doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'plaster',
  'fabric',
  'silk',
  'brass',
  'iron',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Exact occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..115 (116 = 5.80m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(136, 124, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 115;
  const cx = 68;
  const cz = 60;

  // Orthogonal cause-driven Elven Silverwoods painters
  const forestStone = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1, 503);
    const base = n > 0.65 ? 0x868c82 : n > 0.3 ? 0x6a7166 : 0x52584f;
    return hash2(x >> 2, z >> 2, 509) > 0.7 ? lerpColorHex(base, 0x4b6c43, 0.36) : base;
  };
  const silverFlagXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xaab0a4,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x56644c,
    variation: 0.08,
    seed: 521,
  });
  const paleBirchXY = (x, y, z) => {
    // Signature white-silver birch bark with horizontal dark lenticel bands!
    const band = Math.sin(y * 0.42 + x * 0.06) * 0.5 + 0.5;
    const lenticel = hash2(Math.floor(x / 3), Math.floor(y / 2), 541);
    if (lenticel > 0.89 && (y % 4 === 1)) return 0x48443d;
    return lerpColorHex(0xc8c2b4, 0xebe6d9, band * 0.75 + 0.18);
  };
  const paleBirchZY = (x, y, z) => {
    const band = Math.sin(y * 0.42 + z * 0.06) * 0.5 + 0.5;
    const lenticel = hash2(Math.floor(z / 3), Math.floor(y / 2), 547);
    if (lenticel > 0.89 && (y % 4 === 1)) return 0x48443d;
    return lerpColorHex(0xc2bcad, 0xe5e0d2, band * 0.75 + 0.18);
  };
  const heartwoodXZ = paint('timber', 0x7e6446, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.07 });
  const shelfWood = paint('timber', 0x674e36, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const birchEndgrain = (x, y, z) => {
    const r = Math.hypot((x % 5) - 2, (y % 5) - 2);
    return r < 1.2 ? 0x9b7e58 : lerpColorHex(0xb89c74, 0xdfcba6, (Math.sin(r * 3.1) * 0.5 + 0.5));
  };
  const vellumPlasterXY = paint('plaster', 0xede5d2, { plane: 'xy', variance: 0.05 });
  const vellumPlasterZY = paint('plaster', 0xe4dcc8, { plane: 'zy', variance: 0.05 });
  const mossyShingle = (x, y, z) => {
    const row = Math.floor(z / 3);
    const col = Math.floor((x + (row & 1) * 2) / 4);
    const h = hash2(col, row, 577);
    const moss = Math.sin(x * 0.16 + z * 0.19) + Math.cos(x * 0.09 - z * 0.14);
    const base = moss > 0.72
      ? (h > 0.5 ? 0x4d7341 : 0x61874f)
      : (h < 0.35 ? 0x3b4d3e : h < 0.7 ? 0x4f6148 : 0x636f50);
    return shadeColorHex(base, (y % 3 === 0) ? 0.87 : 1.04);
  };
  const ivyGreen = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 593);
    return h > 0.65 ? 0x4d8242 : h > 0.3 ? 0x356431 : 0x244722;
  };
  const blossomColor = (x, y, z) => {
    const cluster = Math.floor((x + y + z) / 5);
    const h = hash2(cluster, Math.floor(y / 3), 607);
    if (h < 0.32) return 0xe89eb4; // soft wild rose pink
    if (h < 0.6) return 0xcab2e6;  // silverwood lavender
    if (h < 0.84) return 0xefe8c8; // cream hawthorn blossom
    return 0xecc96c;               // golden meadow star
  };
  const giltLeaf = (x, y, z) => lerpColorHex(0xb38a2e, 0xe8ca66, 0.5 + 0.42 * Math.sin(x * 0.25 + y * 0.3 + z * 0.22));
  const ironFn = paint('metal', 0x333938, { variance: 0.06 });
  const dewGlow = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.36 + z * 0.34) * 0.5 + 0.5;
    return p > 0.65 ? 0xebffbe : p > 0.3 ? 0x86ea7e : 0x48b86a;
  };
  const parchmentFn = paint('plaster', 0xecdfc0, { plane: 'xy', variance: 0.05 });

  // ---------------------------------------------------------------------------
  // 1. Root-Cradled Mossy Stepping-Stone Forest Plinth (y = 0..7)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 63;
      const dz = (z - cz) / 55;
      const r = Math.hypot(dx, dz);
      const wave = 0.07 * Math.sin(Math.atan2(dz, dx) * 6);
      const keepCardinal = (Math.abs(x - cx) >= 60 && Math.abs(z - cz) <= 7) || (Math.abs(z - cz) >= 52 && Math.abs(x - cx) <= 7);
      if (r > 1.0 + wave && !keepCardinal) continue;

      g.set(x, 0, z, forestStone(x, 0, z), 'stone');
      g.set(x, 1, z, forestStone(x, 1, z), 'stone');

      if (r > 0.78) {
        const edgeMoss = hash2(x >> 1, z >> 1, 613);
        const isPath = z > 88 && Math.abs(x - cx) < 18;
        if (isPath) {
          g.set(x, 2, z, silverFlagXZ(x, 2, z), 'ashlar');
        } else if (edgeMoss > 0.64) {
          fillBox(g, x, 2, z, x, 3, z, ivyGreen, 'foliage');
          if (edgeMoss > 0.86 && z < 98) g.set(x, 4, z, blossomColor(x, 4, z), 'foliage');
        }
      } else {
        fillBox(g, x, 2, z, x, 5, z, forestStone, 'stone');
        g.set(x, 6, z, silverFlagXZ(x, 6, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, forestStone, 'stone');

  // Scriptorium floor interior (y = 6..7 -> topY = 0.40m)
  const wx0 = 26;
  const wx1 = 110;
  const wz0 = 28;
  const wz1 = 90;
  const floorY = 7;
  const yPlate = 52;
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 6, wz1 + 1, forestStone, 'stone');
  fillBox(g, wx0 + 2, 6, wz0 + 2, wx1 - 2, floorY, wz1 - 2, heartwoodXZ, 'timber');
  // Front stepping-stone approach leading up to open birch arch threshold
  fillBox(g, cx - 18, 2, wz1 + 1, cx + 18, 4, wz1 + 9, silverFlagXZ, 'ashlar');
  fillBox(g, cx - 15, 4, wz1 + 1, cx + 15, floorY, wz1 + 5, silverFlagXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Arched Pale-Birch Botanical Hall & Sheltered Reading Alcoves
  // ---------------------------------------------------------------------------
  // Vellum-plaster inner back walls (sheltered alcoves on front flanks & rear apse open gracefully!)
  fillBox(g, wx0, floorY + 1, wz0, wx1, yPlate, wz0 + 3, vellumPlasterXY, 'plaster');
  fillBox(g, wx0, floorY + 1, wz0, wx0 + 3, yPlate, wz1, vellumPlasterZY, 'plaster');
  fillBox(g, wx1 - 3, floorY + 1, wz0, wx1, yPlate, wz1, vellumPlasterZY, 'plaster');
  fillBox(g, wx0, floorY + 1, wz1 - 3, wx1, yPlate, wz1, vellumPlasterXY, 'plaster');
  // Hollow main chamber cleanly
  g.clearBox(wx0 + 4, floorY + 1, wz0 + 4, wx1 - 4, yPlate, wz1 - 4);

  // Carved low stone dado plinth around perimeter (y = 8..16)
  fillBox(g, wx0 - 1, floorY, wz0 - 1, wx1 + 1, 15, wz0 + 3, forestStone, 'stone');
  fillBox(g, wx0 - 1, floorY, wz1 - 3, wx1 + 1, 15, wz1 + 1, forestStone, 'stone');
  fillBox(g, wx0 - 1, floorY, wz0 - 1, wx0 + 3, 15, wz1 + 1, forestStone, 'stone');
  fillBox(g, wx1 - 3, floorY, wz0 - 1, wx1 + 1, 15, wz1 + 1, forestStone, 'stone');

  // Living Pale-Birch Corner Trunks with flaring organic root buttresses gripping the stone plinth!
  const corners = [
    { x: wx0 + 1, z: wz0 + 1, sx: -1, sz: -1 },
    { x: wx1 - 1, z: wz0 + 1, sx: 1, sz: -1 },
    { x: wx0 + 1, z: wz1 - 1, sx: -1, sz: 1 },
    { x: wx1 - 1, z: wz1 - 1, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    fillCylinder(g, c.x, c.z, 2, yPlate + 4, 3.8, paleBirchXY, 'timber');
    // Flaring pale-birch roots gripping outer forest stones
    drawBeam6(g, c.x, 12, c.z, c.x + c.sx * 11, 2, c.z + c.sz * 9, paleBirchXY, 'timber', 2, 1, 2);
    drawBeam6(g, c.x, 9, c.z, c.x + c.sx * 14, 2, c.z + c.sz * 3, paleBirchXY, 'timber', 1, 1, 1);
    drawBeam6(g, c.x, 9, c.z, c.x + c.sx * 3, 2, c.z + c.sz * 13, paleBirchZY, 'timber', 1, 1, 1);
    // Decorative upper gilded leaf-collar capital
    fillCylinder(g, c.x, c.z, yPlate - 2, yPlate, 4.4, giltLeaf, 'brass');
  }

  // Front Wall (+Z): Soaring Pointed Pale-Birch Arch Entrance (dx = 56..80 -> 25 vox = 1.25m clear!)
  const dx0 = 56;
  const dx1 = 80;
  const dy0 = floorY + 1;
  const dy1 = 48; // 41 vox = 2.05m clear height!
  g.clearBox(dx0, dy0, wz1 - 5, dx1, dy1 - 6, wz1 + 4);
  // Pointed elven arch crown clearing
  for (let x = dx0; x <= dx1; x += 1) {
    const t = Math.abs(x - cx) / ((dx1 - dx0) * 0.5);
    const archH = Math.round(dy1 - t * t * 6);
    g.clearBox(x, dy0, wz1 - 5, x, archH, wz1 + 4);
  }
  // Sculpted pale-birch framing pillars flanking doorway + curved pointed arch ribs
  for (const px of [dx0 - 2, dx1 + 2]) {
    fillCylinder(g, px, wz1, floorY, 42, 2.3, paleBirchXY, 'timber');
    fillCylinder(g, px, wz1, 41, 42, 2.8, giltLeaf, 'brass');
  }
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const xL = dx0 - 2 + t * 14;
    const xR = dx1 + 2 - t * 14;
    const ay = 42 + Math.sin(t * Math.PI * 0.5) * 9.5;
    drawBeam6(g, xL, ay, wz1 - 1, xL, ay + 1, wz1 + 2, paleBirchXY, 'timber', 1, 1, 1);
    drawBeam6(g, xR, ay, wz1 - 1, xR, ay + 1, wz1 + 2, paleBirchXY, 'timber', 1, 1, 1);
  }
  // Gilded keystone emblem above pointed doorway
  fillEllipsoid(g, cx, 52, wz1 + 2, 2.8, 3.2, 1.5, giltLeaf, 'brass');
  fillBox(g, cx - 1, 51, wz1 + 3, cx, 53, wz1 + 3, dewGlow, 'emissive_rune');

  // Sheltered Open Front Reading Alcoves (x = 31..49 and x = 87..105) lined with bound codices!
  for (const [ax0, ax1, side] of [[31, 49, -1], [87, 105, 1]]) {
    const aCX = Math.floor((ax0 + ax1) * 0.5);
    // Clear graceful open arched reading alcove opening straight onto the sheltered porch
    g.clearBox(ax0, 16, wz1 - 5, ax1, 41, wz1 + 2);
    for (let x = ax0; x <= ax1; x += 1) {
      const t = Math.abs(x - aCX) / ((ax1 - ax0) * 0.5);
      const topY = Math.round(45 - t * t * 5);
      g.clearBox(x, 38, wz1 - 5, x, topY, wz1 + 2);
    }
    // Birch arch surround & curved mullions
    fillBox(g, ax0 - 2, 15, wz1 - 1, ax0 - 1, 42, wz1 + 1, paleBirchXY, 'timber');
    fillBox(g, ax1 + 1, 15, wz1 - 1, ax1 + 2, 42, wz1 + 1, paleBirchXY, 'timber');
    fillBox(g, ax0 - 2, 14, wz1 - 3, ax1 + 2, 15, wz1 + 3, silverFlagXZ, 'ashlar');
    for (let x = ax0; x <= ax1; x += 1) {
      const t = Math.abs(x - aCX) / ((ax1 - ax0) * 0.5);
      const ay = Math.round(46 - t * t * 5);
      fillBox(g, x, ay, wz1 - 1, x, ay + 2, wz1 + 1, paleBirchXY, 'timber');
    }
    // Grounded reading bench along the outside sheltered sill + carved codex bookcase behind left/right side
    fillBox(g, ax0 - 1, 7, wz1 + 1, ax1 + 1, 12, wz1 + 8, shelfWood, 'timber');
    fillBox(g, ax0 - 2, 13, wz1 + 1, ax1 + 2, 13, wz1 + 9, heartwoodXZ, 'timber');
    // Interior arched bookcase visible clearly through the open reading alcove!
    const shZ0 = wz1 - 11;
    fillBox(g, ax0, floorY + 1, shZ0, ax1, 34, shZ0 + 5, shelfWood, 'timber');
    for (const sy of [15, 24]) {
      g.clearBox(ax0 + 2, sy, shZ0 + 1, ax1 - 2, sy + 6, shZ0 + 5);
      drawBookRow(g, ax0 + 2, ax1 - 2, sy, shZ0 + 2, shZ0 + 5, giltLeaf, 'x', side < 0 ? 1 : 4);
    }
  }

  // Side Wall Open Botanical Arched Windows & Interior Reading Benches (+/-X)
  for (const [wx, dir] of [[wx0, -1], [wx1, 1]]) {
    const wzA = 43;
    const wzB = 75;
    const wCZ = 59;
    g.clearBox(Math.min(wx, wx - dir * 4), 16, wzA, Math.max(wx, wx - dir * 4), 40, wzB);
    for (let z = wzA; z <= wzB; z += 1) {
      const t = Math.abs(z - wCZ) / 16;
      const topY = Math.round(45 - t * t * 6);
      g.clearBox(Math.min(wx, wx - dir * 4), 38, z, Math.max(wx, wx - dir * 4), topY, z);
    }
    fillBox(g, wx - dir * 2, 14, wzA - 2, wx + dir * 2, 15, wzB + 2, silverFlagXZ, 'ashlar');
    // Birch mullion tracery forming delicate Y-branch botanical arch ribs
    fillBox(g, wx, 16, wCZ - 1, wx, 45, wCZ + 1, paleBirchZY, 'timber');
    drawBeam6(g, wx, 28, wCZ, wx, 41, wzA + 3, paleBirchZY, 'timber', 1, 1, 1);
    drawBeam6(g, wx, 28, wCZ, wx, 41, wzB - 3, paleBirchZY, 'timber', 1, 1, 1);
    // Low interior curved bookcase flanking the rear corner inside wall
    const bx = dir < 0 ? wx + 5 : wx - 11;
    fillBox(g, bx, floorY + 1, 33, bx + 6, 36, 46, shelfWood, 'timber');
    drawBookRow(g, bx + 1, bx + 5, 14, 34, 44, giltLeaf, 'z', dir < 0 ? 2 : 5);
    drawBookRow(g, bx + 1, bx + 5, 25, 34, 44, giltLeaf, 'z', dir < 0 ? 0 : 3);
    // Grounded exterior mossy stump & fern accent
    fillCylinder(g, wx + dir * 9, 76, 2, 8, 3.8, birchEndgrain, 'endgrain');
    fillCylinder(g, wx + dir * 9, 76, 3, 7, 4.1, paleBirchZY, 'timber', 3.3);
  }

  // Central Interior Illuminated Codex Lectern (visible directly through open doorway!)
  fillCylinder(g, cx, 57, floorY + 1, 19, 3.6, paleBirchXY, 'timber');
  fillBox(g, cx - 5, 20, 53, cx + 5, 22, 61, shelfWood, 'timber');
  fillBox(g, cx - 4, 22, 54, cx + 4, 23, 60, giltLeaf, 'brass');
  fillBox(g, cx - 3, 23, 55, cx + 3, 24, 59, parchmentFn, 'fabric'); // open illuminated codex!
  fillBox(g, cx, 23, 55, cx, 24, 60, 0x9e2b36, 'silk'); // silk bookmark ribbon
  // Stacked interior codex tables flanking aisle
  for (const sx of [-1, 1]) {
    fillBox(g, cx + sx * 22 - 4, floorY + 1, 44, cx + sx * 22 + 4, 17, 68, shelfWood, 'timber');
    drawBookRow(g, cx + sx * 22 - 2, cx + sx * 22 + 2, 18, 46, 66, giltLeaf, 'z', sx < 0 ? 1 : 6);
  }

  // ---------------------------------------------------------------------------
  // 3. Rear Polygonal Botanical Apse Bay (-Z) with Dry Mossy Basin & Birch Logs
  // ---------------------------------------------------------------------------
  const apseZ0 = 14;
  fillBox(g, cx - 18, 2, apseZ0, cx + 18, floorY, wz0, forestStone, 'stone');
  fillBox(g, cx - 18, floorY + 1, apseZ0, cx + 18, 44, apseZ0 + 3, vellumPlasterXY, 'plaster');
  fillBox(g, cx - 18, floorY + 1, apseZ0, cx - 15, 44, wz0, vellumPlasterZY, 'plaster');
  fillBox(g, cx + 15, floorY + 1, apseZ0, cx + 18, 44, wz0, vellumPlasterZY, 'plaster');
  g.clearBox(cx - 14, floorY + 1, apseZ0 + 4, cx + 14, 42, wz0 + 4);
  // Open rear apse reading arch
  g.clearBox(cx - 10, 15, apseZ0 - 1, cx + 10, 38, apseZ0 + 4);
  fillBox(g, cx - 11, 14, apseZ0 - 2, cx + 11, 15, apseZ0 + 3, silverFlagXZ, 'ashlar');
  fillCylinder(g, cx - 11, apseZ0 + 1, floorY, 44, 2.3, paleBirchXY, 'timber');
  fillCylinder(g, cx + 11, apseZ0 + 1, floorY, 44, 2.3, paleBirchXY, 'timber');
  fillBox(g, cx - 12, 39, apseZ0 - 1, cx + 12, 42, apseZ0 + 2, paleBirchXY, 'timber');
  // Apse mini-gable mossy shingle roof
  for (let z = apseZ0 - 4; z <= wz0 + 2; z += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const ry = Math.round(58 - (Math.abs(dx) / 21) * 14);
      g.set(cx + dx, ry, z, mossyShingle(cx + dx, ry, z), 'tile');
      g.set(cx + dx, ry - 1, z, mossyShingle(cx + dx, ry - 1, z), 'tile');
    }
  }
  for (let y = 44; y <= 56; y += 1) {
    const hw = Math.round((1 - (y - 44) / 14) * 18);
    if (hw > 0) fillBox(g, cx - hw, y, apseZ0, cx + hw, y, apseZ0 + 2, vellumPlasterXY, 'plaster');
  }
  // Low interior illuminated codex credenza tucked inside rear apse framing front lectern warmly
  fillBox(g, cx - 12, floorY + 1, apseZ0 + 6, cx + 12, 24, apseZ0 + 10, shelfWood, 'timber');
  g.clearBox(cx - 10, 14, apseZ0 + 7, cx + 10, 21, apseZ0 + 10);
  drawBookRow(g, cx - 9, cx + 9, 14, apseZ0 + 7, apseZ0 + 9, giltLeaf, 'x', 2);
  fillBox(g, cx - 12, 25, apseZ0 + 6, cx + 12, 26, apseZ0 + 11, heartwoodXZ, 'timber');
  // Rear outdoor storytelling: Dry mossy stone offering basin & neatly stacked birch firewood logs!
  drawDryBasin(g, 33, 2, 17, 6, 4.4, forestStone, 'stone', silverFlagXZ, 'ashlar');
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4 - row; col += 1) {
      const lx = 94 + col * 3 + row * 1;
      const ly = 3 + row * 3;
      fillBox(g, lx, ly, 16, lx + 2, ly + 2, 24, (px, py, pz) => (
        pz === 16 || pz === 24 ? birchEndgrain(px, py, pz) : paleBirchZY(px, py, pz)
      ), (row + col) % 2 === 0 ? 'endgrain' : 'timber');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Sweeping Mossy Shingle Gable Roof + Front Cross-Gable Dormer (y = 48..115)
  // ---------------------------------------------------------------------------
  const roofX0 = wx0 - 9;
  const roofX1 = wx1 + 9;
  const roofHalfZ = 39;
  const yRidge = 104;

  // Fill left & right (-X / +X) vellum-plaster gable pediments
  for (let y = yPlate + 1; y <= yRidge - 2; y += 1) {
    const t = (y - yPlate) / (yRidge - yPlate);
    const hw = Math.round(Math.pow(1 - t, 0.88) * ((wz1 - wz0) * 0.5));
    if (hw <= 0) break;
    fillBox(g, wx0, y, cz - hw, wx0 + 3, y, cz + hw, vellumPlasterZY, 'plaster');
    fillBox(g, wx1 - 3, y, cz - hw, wx1, y, cz + hw, vellumPlasterZY, 'plaster');
  }
  // Curved sway-backed elven mossy shingle roof running East-West!
  for (let x = roofX0; x <= roofX1; x += 1) {
    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      const adz = Math.abs(dz);
      const t = adz / roofHalfZ;
      // Graceful concave elven curve kicking gently outward at the eaves
      const ry = Math.round(yRidge - Math.pow(t, 0.82) * 56 + (t > 0.78 ? Math.pow((t - 0.78) / 0.22, 1.5) * 4.5 : 0));
      const rz = cz + dz;
      const isBarge = x <= roofX0 + 1 || x >= roofX1 - 1;
      for (let th = 0; th < 3; th += 1) {
        const yy = ry - th;
        if (isBarge) {
          g.set(x, yy, rz, paleBirchZY(x, yy, rz), 'timber');
        } else {
          g.set(x, yy, rz, th === 2 ? heartwoodXZ(x, yy, rz) : mossyShingle(x, yy, rz), th === 2 ? 'timber' : 'tile');
        }
      }
      // Exposed pale-birch rafter tails under overhanging eaves
      if (adz >= roofHalfZ - 6 && (x % 7 === 0 || x % 7 === 1)) {
        g.set(x, ry - 3, rz, paleBirchXY(x, ry - 3, rz), 'timber');
      }
    }
  }
  // Carved timber ridge spine + lush moss blanket along crest
  fillBox(g, roofX0, yRidge - 1, cz - 2, roofX1, yRidge + 2, cz + 2, paleBirchXY, 'timber');
  for (let x = roofX0 + 4; x <= roofX1 - 4; x += 1) {
    const mWave = Math.sin(x * 0.22) * 0.5 + 0.5;
    if (mWave > 0.25) {
      fillBox(g, x, yRidge + 2, cz - 2, x, yRidge + 3 + (mWave > 0.7 ? 1 : 0), cz + 2, ivyGreen, 'foliage');
    }
  }

  // Dramatic Front-Facing Botanical Cross-Gable above Entrance (+Z)
  const dmX0 = 49;
  const dmX1 = 87;
  const dmZF = wz1 + 7;
  fillBox(g, dmX0, yPlate + 1, wz1 - 4, dmX1, yPlate + 22, dmZF - 4, vellumPlasterXY, 'plaster');
  for (let z = cz - 2; z <= dmZF + 2; z += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const t = Math.abs(dx) / 22;
      const ry = Math.round(yRidge + 3 - Math.pow(t, 0.85) * 34 + (t > 0.8 ? 2.5 : 0));
      const isBarge = z >= dmZF;
      for (let th = 0; th < 3; th += 1) {
        g.set(cx + dx, ry - th, z, isBarge ? paleBirchXY(cx + dx, ry - th, z) : mossyShingle(cx + dx, ry - th, z), isBarge ? 'timber' : 'tile');
      }
    }
  }
  for (let y = yPlate + 21; y <= yRidge; y += 1) {
    const hw = Math.round((1 - (y - (yPlate + 20)) / 32) * 18);
    if (hw > 0) fillBox(g, cx - hw, y, dmZF - 5, cx + hw, y, dmZF - 3, vellumPlasterXY, 'plaster');
  }
  // Ornate circular rose-trellis attic window in front cross-gable glowing softly with dewlight!
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 7.2 && d >= 5.5) {
        g.set(cx + dx, 68 + dy, dmZF - 2, giltLeaf(cx + dx, 68 + dy, dmZF - 2), 'brass');
      } else if (d < 5.5) {
        const spoke = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
        g.set(cx + dx, 68 + dy, dmZF - 3, spoke ? giltLeaf(cx + dx, 68 + dy, dmZF - 3) : dewGlow(cx + dx, 68 + dy, dmZF - 3), spoke ? 'brass' : 'emissive_rune');
      }
    }
  }
  // Intertwining pale-birch bough finial crowning exact y = 115 (5.80m!)
  drawBeam6(g, cx - 3, yRidge + 2, dmZF, cx + 2, 113, dmZF, paleBirchXY, 'timber', 1, 1, 1);
  drawBeam6(g, cx + 3, yRidge + 2, dmZF, cx - 2, 113, dmZF, paleBirchXY, 'timber', 1, 1, 1);
  fillBox(g, cx - 1, 110, dmZF - 1, cx + 1, 115, dmZF + 1, giltLeaf, 'brass');
  fillBox(g, cx, 111, dmZF - 1, cx + 1, 113, dmZF + 1, dewGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Climbing Helical Ivy, Wild Blossoms & Glowing Emerald-Gold Dew-Lanterns
  // ---------------------------------------------------------------------------
  for (const c of corners) {
    for (let y = 10; y <= yPlate + 4; y += 1) {
      const ang = y * 0.24 + (c.sx + c.sz) * 0.7;
      const vx = Math.round(c.x + Math.cos(ang) * 4.5);
      const vz = Math.round(c.z + Math.sin(ang) * 4.5);
      fillEllipsoid(g, vx, y, vz, 1.8, 1.6, 1.8, ivyGreen, 'foliage');
      if (y % 6 === 0) {
        fillEllipsoid(g, vx + c.sx, y + 1, vz + c.sz, 1.7, 1.4, 1.7, blossomColor, 'foliage');
      }
    }
  }
  // Cascading rooftop ivy & wildflower garlands draped gently over front, rear & side eave soffits!
  for (const [gx, gz, len, attachY] of [
    [35, wz1 + 7, 14, 54], [47, wz1 + 7, 11, 54], [89, wz1 + 7, 12, 54], [102, wz1 + 7, 15, 54],
    [38, wz0 - 6, 13, 54], [96, wz0 - 6, 14, 54], [wx0 - 4, 56, 12, 54], [wx1 + 4, 62, 13, 54],
  ]) {
    const startY = (gx < wx0 || gx > wx1) ? 50 : attachY;
    // Bridge side vines strictly sideways into side stone/birch cornice wall so no stripe climbs the gable!
    if (gx < wx0) drawBeam6(g, wx0, 50, gz, gx, 50, gz, ivyGreen, 'foliage', 1, 1, 1);
    if (gx > wx1) drawBeam6(g, wx1, 50, gz, gx, 50, gz, ivyGreen, 'foliage', 1, 1, 1);
    drawBeam6(g, gx, startY, gz, gx, startY - len, gz, ivyGreen, 'foliage', 1, 0, 1);
    for (let k = 0; k < len; k += 4) {
      fillEllipsoid(g, gx, startY - k, gz, 2.2, 1.8, 2.0, k % 8 === 0 ? blossomColor : ivyGreen, 'foliage');
    }
  }

  // Four ornate glowing emerald-gold Dew-Lanterns hung 6-connected off porch & rear eave brackets!
  for (const [lx, lz, anchorX, anchorZ, yMount] of [
    [51, wz1 + 5, 54, wz1 + 1, 46],
    [85, wz1 + 5, 82, wz1 + 1, 46],
    [cx - 14, apseZ0 - 4, cx - 12, apseZ0 + 1, 41],
    [cx + 14, apseZ0 - 4, cx + 12, apseZ0 + 1, 41],
  ]) {
    drawBeam6(g, anchorX, yMount, anchorZ, lx, yMount, lz, ironFn, 'iron', 1, 1, 1);
    drawBeam6(g, anchorX, yMount - 5, anchorZ, lx, yMount, lz, ironFn, 'iron', 1, 0, 1);
    drawHangingLantern(g, lx, yMount, lz, 4, ironFn, 'iron', giltLeaf, dewGlow);
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_garden_plinth`,
      minX: -3.0,
      maxX: 3.0,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_scriptorium_floor`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.55,
      maxZ: 1.5,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_reading_alcoves`,
      minX: -1.9,
      maxX: 1.9,
      minZ: 1.4,
      maxZ: 1.95,
      topY: 0.7,
      bottomY: 0.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonasteryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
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
  name: '银林活木穹顶抄经馆',
  nameEn: 'Silverwoods Living Canopy Scriptorium',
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
