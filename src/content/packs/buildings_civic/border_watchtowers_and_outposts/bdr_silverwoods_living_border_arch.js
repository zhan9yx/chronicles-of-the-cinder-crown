/**
 * @file src/content/packs/buildings_civic/border_watchtowers_and_outposts/bdr_silverwoods_living_border_arch.js
 * Silverwoods Living Border Arch (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 6.20m H x 4.60m D -> 128 x 124 x 92 vox):
 * - Mossy forest duff trail with pale limestone stepping flagstones & mossy root boulders
 * - Intertwined pale-birch living archway with horizontal dark lenticel bark striping
 *   framing an honest 1.90m W x 2.30m H unobstructed trail passage (3.30m Gothic arch crown)
 * - Elevated mossy timber scout platform cradled in braided birch boughs with woven leaf parapet
 * - Layered sunlit emerald-jade-silver canopy crowns reaching exact 6.20m height (6-connected)
 * - Wooden archer quiver rack with fletched arrows, carved moonstone boundary tablet,
 *   leaf-green Concord pennant, rear-east root access ladder & 4 hanging emerald-gold ward lanterns
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  drawPolylineTapered6,
  finishBorderHandle,
  hash2,
  pinFootprintBounds,
} from './border_helpers.js';

export const entryId = 'bdr_silverwoods_living_border_arch';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.9; // 38 vox clear forest trail span!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'timber',
  'endgrain',
  'foliage',
  'plaster',
  'brass',
  'iron',
  'fabric',
  'emissive_rune',
]);

// Centered forest trail passage: x in [49..86] (cx = 68 -> offsets -19..+18 = 38 vox = 1.90m clear!)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -19,
  xMaxOff: 18,
  minClearHeightVox: 46, // y = 3..48 (2.30m rectangular headroom, rising to 3.30m pointed birch crown!)
  zMinOff: -44,
  zMaxOff: 44,
});

function buildGrid() {
  const dimX = 136;
  const dimY = 132;
  const dimZ = 100;
  const cx = 68;
  const cz = 50;

  // Even-aligned bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..131] = 128 vox = 6.40m, y: [0..123] = 124 vox = 6.20m, z: [4..95] = 92 vox = 4.60m
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 95;
  const yMax = 123;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Pale silvery-birch bark with natural horizontal dark lenticels
  const birchBark = (x, y, z) => {
    const lenticel = Math.sin(y * 1.1 + Math.atan2(z - cz, x - cx) * 3.0) > 0.84 && hash2(x >> 1, y, 307) > 0.35;
    if (lenticel) return lerpColorHex(0x3a3732, 0x565048, hash2(x, z, 311));
    const sheen = Math.sin(y * 0.14 + x * 0.12 + z * 0.1) * 0.5 + 0.5;
    return lerpColorHex(0xd2cfc6, 0xebe8df, sheen * 0.72 + hash2(x >> 1, z >> 1, 313) * 0.28);
  };
  const heartTimber = paint('timber', 0x62462d, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const endgrainCol = (x, y, z) => lerpColorHex(0x9a754e, 0xc9a374, (Math.sin(Math.hypot(x - cx, z - cz) * 1.2) * 0.5 + 0.5));
  const forestSoil = paint('plaster', 0x4b3826, { plane: 'xz', variance: 0.1 });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xaab0a8,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x4f5a46,
    variation: 0.09,
    seed: 317,
  });
  const mossyRock = (x, y, z) => {
    const n = hash2(x >> 1, y >> 1, 331);
    return lerpColorHex(0x5d645e, 0x868c82, n);
  };
  const moonstone = (x, y, z) => lerpColorHex(0xd2dad4, 0xebefe8, Math.sin(y * 0.22 + x * 0.18) * 0.5 + 0.5);
  const emeraldLeaf = (x, y, z) => {
    const sun = (y - 60) / 64;
    const wave = Math.sin(x * 0.22 + z * 0.2 + y * 0.18) * 0.5 + 0.5;
    if (sun > 0.65 && wave > 0.62) return 0x8ac964;
    if (sun > 0.35 && wave > 0.45) return 0x4f9a44;
    if (wave > 0.3) return 0x357435;
    return 0x225128;
  };
  const blossomLeaf = (x, y, z) => {
    const n = hash2(x >> 1, y >> 1, 337);
    if (n > 0.9) return 0xf2df8e; // subtle pale-gold silverwoods blossom
    if (n > 0.83) return 0xd2ebdc;
    return emeraldLeaf(x, y, z);
  };
  const mossColor = (x, y, z) => lerpColorHex(0x3a6a32, 0x679948, hash2(x >> 1, z >> 1, 347));
  const bronzeCol = (x, y, z) => lerpColorHex(0x8e6b2e, 0xd9b35c, Math.sin(x * 0.25 + y * 0.25) * 0.5 + 0.5);
  const ironCol = paint('metal', 0x2d3538, { variance: 0.07 });
  const concordCloth = (x, y, z) => lerpColorHex(0x215b43, 0x388462, Math.sin(y * 0.24 + x * 0.16) * 0.5 + 0.5);
  const wardLantern = (x, y, z) => {
    const d = Math.sin(x * 0.42 + y * 0.45 + z * 0.38) * 0.5 + 0.5;
    if (d > 0.66) return 0xf4f09a; // warm pale-gold core
    if (d > 0.3) return 0x62f2aa; // luminous emerald halo
    return 0x1fb878;
  };

  // Trail spans x in [49..86] (38 vox = 1.90m clear!)
  const laneX0 = 49;
  const laneX1 = 86;

  // ---------------------------------------------------------------------------
  // 1. Forest Duff Apron, Stepping-Stone Trail & Mossy Root Boulders (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const norm = Math.hypot(dx / 62, dz / 45);
      const keepCardinal = (Math.abs(dx) >= 60 && Math.abs(dz) <= 5) || (Math.abs(dz) >= 42 && Math.abs(dx) <= 5);
      if (!keepCardinal && norm > 1.03) continue;

      const inTrail = x >= laneX0 && x <= laneX1;
      if (inTrail) {
        g.set(x, 0, z, forestSoil(x, 0, z), 'soil');
        g.set(x, 1, z, forestSoil(x, 1, z), 'soil');
        // Irregular pale-limestone stepping flagstones centered cleanly along trail
        const wave = Math.sin(z * 0.16) * 3.5;
        const isStone = Math.abs(dx - wave) < 13 && ((z + Math.floor(Math.sin(x * 0.3) * 2)) % 9 < 7) && hash2(x >> 2, z >> 2, 349) > 0.16;
        g.set(x, 2, z, isStone ? flagstoneXZ(x, 2, z) : mossColor(x, 2, z), isStone ? 'ashlar' : 'foliage');
      } else {
        g.set(x, 0, z, forestSoil(x, 0, z), 'soil');
        g.set(x, 1, z, hash2(x >> 1, z >> 1, 353) > 0.35 ? mossColor(x, 1, z) : forestSoil(x, 1, z), hash2(x >> 1, z >> 1, 353) > 0.35 ? 'foliage' : 'soil');
        if (hash2(x >> 2, z >> 2, 359) > 0.56 && norm < 0.94) {
          g.set(x, 2, z, mossColor(x, 2, z), 'foliage');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mossyRock, 'stone');

  // Mossy boulders cradling buttress roots outside the 1.90m clear trail!
  for (const [bx, bz, rx, ry, rz] of [
    [22, 36, 9, 6, 8], [26, 66, 8, 5, 7],
    [114, 34, 9, 6, 8], [110, 68, 8, 5, 8],
    [18, 50, 7, 4, 6], [118, 50, 7, 4, 6],
  ]) {
    g.ellipsoid(bx, 3, bz, rx, ry, rz, mossyRock, 'stone');
    g.ellipsoid(bx, 3 + ry * 0.72, bz, rx * 0.85, 2.2, rz * 0.85, mossColor, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Intertwined Pale-Birch Living Archway (Braided Twin Trunks Both Sides!)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    // Primary gnarled front trunk sweeping inward into pointed Gothic arch crown
    const trunkF = [
      [cx + sx * 38, 1, cz + 14],
      [cx + sx * 34, 18, cz + 13],
      [cx + sx * 30, 36, cz + 11],
      [cx + sx * 24, 52, cz + 9],
      [cx + sx * 12, 64, cz + 6],
      [cx + sx * 2, 69, cz + 4],
    ];
    drawPolylineTapered6(g, trunkF, [5.8, 4.8, 4.3, 3.9, 3.4, 3.0], birchBark, 'timber');

    // Secondary braided rear trunk intertwining upward & crossing past front trunk
    const trunkB = [
      [cx + sx * 42, 1, cz - 14],
      [cx + sx * 36, 20, cz - 11],
      [cx + sx * 29, 38, cz - 8],
      [cx + sx * 23, 52, cz - 6],
      [cx + sx * 10, 64, cz - 4],
      [cx + sx * 2, 69, cz - 2],
    ];
    drawPolylineTapered6(g, trunkB, [5.4, 4.5, 4.1, 3.7, 3.2, 3.0], birchBark, 'timber');

    // Helical side-weaving living boughs tying front & rear trunks into a living tower!
    const braidA = [
      [cx + sx * 36, 12, cz - 10],
      [cx + sx * 39, 28, cz],
      [cx + sx * 33, 44, cz + 10],
      [cx + sx * 30, 62, cz + 14],
      [cx + sx * 26, 76, cz + 10],
    ];
    drawPolylineTapered6(g, braidA, [3.0, 2.7, 2.6, 2.5, 2.3], birchBark, 'timber');

    const braidB = [
      [cx + sx * 35, 16, cz + 12],
      [cx + sx * 40, 32, cz],
      [cx + sx * 34, 48, cz - 10],
      [cx + sx * 30, 64, cz - 14],
      [cx + sx * 25, 76, cz - 10],
    ];
    drawPolylineTapered6(g, braidB, [2.8, 2.6, 2.5, 2.4, 2.2], birchBark, 'timber');

    // Sweeping surface buttress roots anchoring smoothly into y = 0..1 soil (clear of lane!)
    for (const [rx, rz] of [
      [sx * 54, 24],
      [sx * 56, -2],
      [sx * 52, -26],
      [sx * 39, 34],
      [sx * 38, -32],
    ]) {
      drawPolylineTapered6(g, [
        [cx + sx * 37, 14, cz + (rz > 0 ? 10 : -10)],
        [cx + (sx * 37 + rx) * 0.5, 5, cz + rz * 0.58],
        [cx + rx, 1, cz + rz],
      ], [3.1, 2.4, 1.9], birchBark, 'timber');
    }

    // Upper canopy support branches rising smoothly into leaf crown underside (no poke-through!)
    drawPolylineTapered6(g, [
      [cx + sx * 28, 64, cz - 6],
      [cx + sx * 35, 82, cz - 6],
      [cx + sx * 26, 94, cz],
      [cx + sx * 12, 99, cz + 2],
    ], [3.0, 2.5, 2.1, 1.7], birchBark, 'timber');

    drawPolylineTapered6(g, [
      [cx + sx * 27, 66, cz + 8],
      [cx + sx * 33, 81, cz + 11],
      [cx + sx * 20, 91, cz + 9],
      [cx + sx * 8, 96, cz + 2],
    ], [2.8, 2.3, 1.9, 1.6], birchBark, 'timber');

    // Central keystone intertwining crown arch ribs rising into scout floor
    drawPolylineTapered6(g, [
      [cx + sx * 20, 56, cz],
      [cx + sx * 8, 66, cz],
      [cx, 70, cz],
    ], [2.8, 2.5, 2.4], birchBark, 'timber');
  }

  // Final safety carve guaranteeing honest 38 x 46 vox unobstructed forest trail!
  g.clearBox(laneX0, 3, zMin, laneX1, 48, zMax);

  // ---------------------------------------------------------------------------
  // 3. Elevated Mossy Timber Scout Platform & Woven Leaf Parapet (y = 68..84)
  // ---------------------------------------------------------------------------
  const platX0 = cx - 34; // 34
  const platX1 = cx + 34; // 102
  const platZ0 = cz - 19; // 31
  const platZ1 = cz + 19; // 69
  const platY = 68;

  // Heavy cantilevered support cross-beams showing golden endgrain rings!
  for (let x = platX0 + 4; x <= platX1 - 4; x += 12) {
    g.box(x - 1, platY - 3, platZ0 - 2, x + 1, platY - 1, platZ1 + 2, heartTimber, 'timber');
    g.box(x - 1, platY - 3, platZ0 - 2, x + 1, platY - 1, platZ0 - 2, endgrainCol, 'endgrain');
    g.box(x - 1, platY - 3, platZ1 + 2, x + 1, platY - 1, platZ1 + 2, endgrainCol, 'endgrain');
  }
  // Heartwood planked scout deck floor with subtle mossy edges
  g.box(platX0, platY, platZ0, platX1, platY + 2, platZ1, heartTimber, 'timber');
  // Living woven leaf & vine parapet encircling platform!
  for (let x = platX0; x <= platX1; x += 1) {
    const waveH = platY + 9 + Math.round(Math.sin(x * 0.25) * 1.5);
    g.box(x, platY + 3, platZ0, x, waveH, platZ0 + 2, blossomLeaf, 'foliage');
    g.box(x, platY + 3, platZ1 - 2, x, waveH, platZ1, blossomLeaf, 'foliage');
    // Slender inner timber handrail tying woven parapet structurally
    g.box(x, platY + 8, platZ0 + 2, x, platY + 9, platZ0 + 2, heartTimber, 'timber');
    g.box(x, platY + 8, platZ1 - 2, x, platY + 9, platZ1 - 2, heartTimber, 'timber');
  }
  for (let z = platZ0; z <= platZ1; z += 1) {
    const waveH = platY + 9 + Math.round(Math.cos(z * 0.28) * 1.5);
    g.box(platX0, platY + 3, z, platX0 + 2, waveH, z, blossomLeaf, 'foliage');
    g.box(platX1 - 2, platY + 3, z, platX1, waveH, z, blossomLeaf, 'foliage');
  }
  // Draped weeping moss & vine tendrils curling down edges of the platform deck
  for (let x = platX0 + 5; x <= platX1 - 5; x += 9) {
    const len = 5 + Math.round(hash2(x, 1, 367) * 5);
    g.box(x, platY - len, platZ1 + 1, x + 1, platY + 4, platZ1 + 2, emeraldLeaf, 'foliage');
    g.box(x, platY - len + 1, platZ0 - 2, x + 1, platY + 4, platZ0 - 1, emeraldLeaf, 'foliage');
  }
  // Corner carved timber lookout posts reaching upward into canopy branches
  for (const [px, pz] of [
    [platX0 + 2, platZ0 + 2], [platX1 - 2, platZ0 + 2],
    [platX0 + 2, platZ1 - 2], [platX1 - 2, platZ1 - 2],
  ]) {
    g.box(px - 1, platY + 2, pz - 1, px + 1, 90, pz + 1, birchBark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 4. Layered Organic Birch-and-Emerald Canopy Crown (y = 88..123 = 6.20m!)
  // ---------------------------------------------------------------------------
  // Central supporting bough stem anchoring highest crown pad solidly inside foliage
  drawPolylineTapered6(g, [
    [cx - 10, 74, cz - 14],
    [cx - 4, 89, cz - 8],
    [cx, 100, cz],
    [cx + 1, 106, cz + 1],
  ], [2.8, 2.5, 2.2, 1.8], birchBark, 'timber');
  drawPolylineTapered6(g, [
    [cx + 12, 74, cz - 14],
    [cx + 8, 88, cz - 6],
    [cx + 2, 99, cz - 2],
  ], [2.7, 2.3, 2.0], birchBark, 'timber');

  // Rich asymmetric multi-cluster emerald canopy pads (connected & overlapping!)
  for (const [ox, oy, oz, rx, ry, rz] of [
    [0, 104, 0, 26, 9, 20],
    [-26, 96, -2, 22, 9, 17],
    [28, 98, 2, 22, 9, 17],
    [-14, 111, 4, 19, 8, 16],
    [16, 110, -4, 19, 8, 16],
    [0, 116, 1, 15, 7, 13],
    [-38, 86, 6, 14, 8, 13],
    [39, 87, -6, 14, 8, 13],
    [-6, 95, 16, 17, 7, 11],
    [8, 94, -16, 17, 7, 11],
  ]) {
    g.ellipsoid(cx + ox, oy, cz + oz, rx, ry, rz, blossomLeaf, 'foliage');
  }
  // Crown apex finial leaf spray hitting exact yMax = 123 (6.20m!)
  g.ellipsoid(cx, 119, cz, 8, 4, 8, blossomLeaf, 'foliage');
  g.box(cx - 2, 121, cz - 2, cx + 1, yMax, cz + 1, emeraldLeaf, 'foliage');

  // ---------------------------------------------------------------------------
  // 5. Archer Quiver Rack, Boundary Tablet, Concord Banner, Ladder & Ward Lanterns
  // ---------------------------------------------------------------------------
  // Archer Quiver Rack on scout platform front-center (+Z)
  const qx = cx - 10;
  const qy = platY + 3;
  const qz = platZ1 - 6;
  g.box(qx - 6, qy, qz, qx - 4, qy + 11, qz + 2, heartTimber, 'timber');
  g.box(qx + 4, qy, qz, qx + 6, qy + 11, qz + 2, heartTimber, 'timber');
  g.box(qx - 6, qy + 5, qz, qx + 6, qy + 6, qz + 2, heartTimber, 'timber');
  g.box(qx - 6, qy + 10, qz, qx + 6, qy + 11, qz + 2, heartTimber, 'timber');
  // 3 bundled upright arrows with visible pale fletching & steel arrowheads peeking above leaf parapet
  for (const ox of [-3, 0, 3]) {
    g.box(qx + ox, qy + 1, qz + 1, qx + ox, qy + 16, qz + 1, birchBark, 'timber');
    g.box(qx + ox - 1, qy + 17, qz, qx + ox + 1, qy + 18, qz + 2, concordCloth, 'fabric');
    g.set(qx + ox, qy + 19, qz + 1, ironCol(qx + ox, qy + 19, qz + 1), 'iron');
  }

  // Second Grounded Warden Quiver Rack tucked beside west buttress plinth
  g.box(34, 2, cz + 23, 44, 4, cz + 29, heartTimber, 'timber');
  g.box(34, 5, cz + 24, 36, 15, cz + 26, heartTimber, 'timber');
  g.box(42, 5, cz + 24, 44, 15, cz + 26, heartTimber, 'timber');
  g.box(34, 14, cz + 24, 44, 16, cz + 26, heartTimber, 'timber');
  for (const ox of [37, 39, 41]) {
    g.box(ox, 5, cz + 25, ox, 19, cz + 25, birchBark, 'timber');
    g.set(ox, 20, cz + 25, ironCol(ox, 20, cz + 25), 'iron');
  }

  // Carved Pale Moonstone Boundary Waymarker flanking east trail entrance (+Z)
  const msX = 95;
  const msZ = cz + 26;
  g.box(msX - 4, 2, msZ - 3, msX + 4, 5, msZ + 3, mossyRock, 'stone');
  g.box(msX - 3, 6, msZ - 2, msX + 3, 21, msZ + 2, moonstone, 'plaster');
  g.box(msX - 2, 22, msZ - 2, msX + 2, 25, msZ + 1, moonstone, 'plaster');
  g.box(msX - 1, 26, msZ - 1, msX + 1, 27, msZ + 1, moonstone, 'plaster');
  g.box(msX - 1, 12, msZ + 2, msX + 1, 19, msZ + 2, wardLantern, 'emissive_rune');

  // Concord of the Emerald Bough vertical leaf-green banner hanging from scout edge
  const bnX = cx + 15;
  const bnZ = platZ1 + 3;
  g.box(bnX - 4, platY + 1, platZ1, bnX + 4, platY + 2, bnZ + 1, bronzeCol, 'brass');
  for (let y = platY - 19; y <= platY; y += 1) {
    const wave = Math.round(Math.sin((platY - y) * 0.25) * 1.0);
    const half = y < platY - 14 ? Math.max(1, Math.round(3 * ((y - (platY - 20)) / 6))) : 3;
    for (let dx = -half; dx <= half; dx += 1) {
      const isGold = Math.abs(dx) === half || (dx === 0 && y >= platY - 10 && y <= platY - 4);
      g.box(bnX + dx, y, bnZ + wave, bnX + dx, y, bnZ + wave + 1, isGold ? bronzeCol : concordCloth, isGold ? 'brass' : 'fabric');
    }
  }

  // Carved wooden warden access ladder ascending rear-east (+X, -Z) trunk to scout deck
  const ladX = 104;
  const ladZ = cz - 14;
  drawBeam6(g, ladX, 2, ladZ - 6, platX1 - 2, platY + 3, platZ0 + 2, heartTimber, 'timber', 1, 1, 1);
  drawBeam6(g, ladX + 4, 2, ladZ - 6, platX1 - 2, platY + 3, platZ0 + 6, heartTimber, 'timber', 1, 1, 1);
  for (let s = 1; s <= 9; s += 1) {
    const t = s / 10;
    const rx = Math.round(ladX + ((platX1 - 2) - ladX) * t);
    const ry = Math.round(2 + (platY + 1) * t);
    const rz = Math.round((ladZ - 6) + ((platZ0 + 4) - (ladZ - 6)) * t);
    drawBeam6(g, rx, ry, rz - 2, rx + 4, ry, rz + 2, heartTimber, 'timber', 0, 1, 0);
  }

  // Four Hanging Emerald-Gold Ward Lanterns suspended safely outside the 1.90m trail!
  for (const dir of [-1, 1]) {
    const lz = cz + dir * 22;
    for (const sx of [-1, 1]) {
      const lx = cx + sx * 24;
      // Curved living birch support branch anchored solidly into arch trunk & scout platform
      g.box(lx - 1, 56, cz + dir * 4, lx + 1, 58, lz + dir, birchBark, 'timber');
      g.box(lx - 1, 56, cz + dir * 10, lx + 1, 69, cz + dir * 12, birchBark, 'timber');
      // Soft living moss cushion crowning the elbow so branch reads organic rather than cut beam
      g.box(lx - 1, 59, cz + dir * 13, lx + 1, 59, lz - dir * 2, mossColor, 'foliage');
      drawHangingLantern(g, lx, 48, lz, 56, {
        frameFn: bronzeCol,
        frameMat: 'brass',
        capFn: ironCol,
        capMat: 'iron',
        glowFn: wardLantern,
        halfW: 2,
        halfH: 3,
        chainMat: 'brass',
      });
    }
  }

  // Final safety carve guaranteeing honest 38 x 46 vox unobstructed trail corridor!
  g.clearBox(laneX0, 3, zMin, laneX1, 48, zMax);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_forest_trail_pass`,
      minX: -0.95,
      maxX: 0.95,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_elevated_scout_platform`,
      minX: -1.65,
      maxX: 1.65,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 3.55,
      bottomY: 3.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_waymarker_apron`,
      minX: 1.0,
      maxX: 2.1,
      minZ: 0.9,
      maxZ: 1.85,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBorderHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '银木森活枝边境拱门',
  nameEn: 'Silverwoods Living Border Arch',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
