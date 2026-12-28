/**
 * @file src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/civ_copperanvil_imperial_coin_mint_foundry.js
 * Copperanvil Imperial Coin Mint Foundry (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 8.60m H x 6.60m D -> 152 x 172 x 132 occupied vox):
 * - Fortified dressed basalt and riveted-bronze royal coin mint on a sandstone-dusted flagstone apron
 * - Stepped verdigris-patina & burnished copper dome crowned by a glowing amber lantern cupola
 * - Embossed gilded-coin pediment emblem over a sturdy vaulted doorway (1.70m W x 2.50m H clear)
 * - Glowing molten-amber furnace clerestory windows (emissive_rune, 2-vox deep) across all four sides
 * - Flanking iron bullion cart bay with rails, hoist crane arm, strapped crates, and wheeled bullion cart
 * - Rear bricked foundry smokestack banded in riveted iron straps (zero static fluids)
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
  clearRect,
  drawBannerZ,
  drawBeam6,
  drawCrate,
  drawDryBrazier,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  fillOctPrism,
  finishCivicServiceHandle,
  hash2,
  isInsideArch,
  pinFootprintBounds,
  tintHeight,
} from './civic_services_helpers.js';

export const entryId = 'civ_copperanvil_imperial_coin_mint_foundry';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'commonwealth_copperanvil';
export const CIVIC_ROLE = 'imperial_coin_mint_foundry';
export const RARITY_TIER = 3;
export const DOOR_CLEAR_WIDTH_M = 1.7; // 34 vox unobstructed (X = 47..80)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox unobstructed (Y = 6..55)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'glass',
  'fabric',
  'sand',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawGildedCoinPediment(g, cx, cy, zFace, goldFn, bronzeFn, darkFn) {
  // Deep dark recessed forged-basalt tympanum plaque for crisp coin contrast
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 9.6) {
        g.set(cx + dx, cy + dy, zFace, darkFn(cx + dx, cy + dy, zFace), 'forged_metal');
      }
      if (d <= 7.8) {
        const isRim = d >= 6.1;
        const isInnerRing = d >= 4.4 && d <= 5.0;
        const isAnvil = (dy >= -3 && dy <= -1 && Math.abs(dx) <= 3)
          || (dy >= -1 && dy <= 1 && Math.abs(dx) <= 1)
          || (dy >= 1 && dy <= 3 && Math.abs(dx) <= 4);
        const col = isRim ? goldFn : (isInnerRing || isAnvil) ? bronzeFn : goldFn;
        g.set(cx + dx, cy + dy, zFace + 1, col(cx + dx, cy + dy, zFace + 1), 'brass');
        if (isRim) {
          g.set(cx + dx, cy + dy, zFace + 2, goldFn(cx + dx, cy + dy, zFace + 2), 'brass');
        } else if (isAnvil) {
          g.set(cx + dx, cy + dy, zFace + 2, darkFn(cx + dx, cy + dy, zFace + 2), 'forged_metal');
        }
      }
    }
  }
}

function drawRivetedBronzePilasterZ(g, px, y0, y1, wallZ, dir, bronzeFn, goldFn) {
  fillBox(g, px - 2, y0, wallZ, px + 2, y1, wallZ + dir * 2, bronzeFn, 'brass');
  for (let y = y0 + 3; y <= y1 - 3; y += 6) {
    fillBox(g, px - 1, y, wallZ + dir * 3, px - 1, y + 1, wallZ + dir * 3, goldFn, 'brass');
    fillBox(g, px + 1, y, wallZ + dir * 3, px + 1, y + 1, wallZ + dir * 3, goldFn, 'brass');
  }
}

function drawBullionCart(g, cx, railTopY, cz, ironFn, forgedFn, woodFn, crateTrimFn, goldFn) {
  // Four flanged iron rail wheels grounded cleanly on the iron rails (y = railTopY + 1)
  for (const sx of [-6, 5]) {
    for (const sz of [-8, 7]) {
      fillBox(g, cx + sx, railTopY + 1, cz + sz - 2, cx + sx + 1, railTopY + 6, cz + sz + 2, ironFn, 'iron');
      fillBox(g, cx + sx, railTopY + 2, cz + sz - 3, cx + sx + 1, railTopY + 5, cz + sz + 3, forgedFn, 'forged_metal');
    }
  }
  // Heavy axles connecting left/right wheels
  fillBox(g, cx - 6, railTopY + 3, cz - 8, cx + 6, railTopY + 4, cz - 7, ironFn, 'iron');
  fillBox(g, cx - 6, railTopY + 3, cz + 7, cx + 6, railTopY + 4, cz + 8, ironFn, 'iron');
  // Riveted iron hopper chassis deck
  const dy = railTopY + 6;
  fillBox(g, cx - 8, dy, cz - 13, cx + 8, dy + 2, cz + 13, forgedFn, 'forged_metal');
  // Angled reinforced iron cart side walls
  fillBox(g, cx - 8, dy + 3, cz - 13, cx - 7, dy + 11, cz + 13, ironFn, 'iron');
  fillBox(g, cx + 7, dy + 3, cz - 13, cx + 8, dy + 11, cz + 13, ironFn, 'iron');
  fillBox(g, cx - 8, dy + 3, cz - 13, cx + 8, dy + 11, cz - 12, ironFn, 'iron');
  fillBox(g, cx - 8, dy + 3, cz + 12, cx + 8, dy + 11, cz + 13, ironFn, 'iron');
  // Bronze rivet ribs
  for (const rz of [-10, 0, 10]) {
    fillBox(g, cx - 9, dy + 2, cz + rz, cx - 9, dy + 11, cz + rz + 1, goldFn, 'brass');
    fillBox(g, cx + 9, dy + 2, cz + rz, cx + 9, dy + 11, cz + rz + 1, goldFn, 'brass');
  }
  // Strapped bullion crate + stacked gleaming gold ingot bars heaped inside cart!
  drawCrate(g, cx - 6, dy + 3, cz - 10, 12, 8, 9, woodFn, crateTrimFn, 'timber');
  for (let row = 0; row < 3; row += 1) {
    const by = dy + 3 + row * 3;
    for (let x = cx - 5 + row; x <= cx + 4 - row; x += 4) {
      fillBox(g, x, by, cz + 1, x + 2, by + 2, cz + 10, goldFn, 'brass');
    }
  }
}

function buildGrid() {
  // Exact occupied bounds: X = 4..155 (152 = 7.60m), Y = 0..171 (172 = 8.60m), Z = 4..135 (132 = 6.60m)
  const g = new VoxelCraftGrid(160, 180, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 135;
  const cx = 80;
  const cz = 70;

  // Cause-driven Copperanvil basalt, granite ashlar, oxidized copper/bronze, terracotta canyon dust, molten amber
  const canyonSandFn = (x, y, z) => lerpColorHex(
    0xbe7e55,
    0xd3986d,
    0.5 + 0.5 * Math.sin(x * 0.16 + z * 0.14) + (hash2(x >> 2, z >> 2, 1801) - 0.5) * 0.25
  );
  const apronXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c5b5d,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3b3838,
    variation: 0.08,
    seed: 1811,
  });
  const basaltXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x454952,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x2b2e35,
      variation: 0.08,
      seed: 1823,
    }),
    y, 0, 96, 0.78, 1.06
  );
  const basaltZY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x42464f,
      plane: 'zy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x292c33,
      variation: 0.08,
      seed: 1831,
    }),
    y, 0, 96, 0.78, 1.06
  );
  const graniteTrimFn = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6c707a,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x43464e,
    variation: 0.07,
    seed: 1847,
  });
  const bronzeFn = paint('metal', 0x9e6e3e, { variance: 0.08 });
  const goldFn = paint('metal', 0xdca83f, { variance: 0.07 });
  const copperDomeFn = (x, y, z) => {
    const patina = 0.5 + 0.5 * Math.sin(x * 0.12 - y * 0.08 + z * 0.12);
    return shadeColorHex(lerpColorHex(0x8e5736, 0x4d7e6f, patina * 0.72), y % 5 === 0 ? 0.88 : 1.02);
  };
  const ironFn = paint('metal', 0x30343b, { variance: 0.06 });
  const forgedFn = paint('metal', 0x21242a, { variance: 0.06 });
  const firebrickFn = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x8f432c,
      plane: 'xy',
      courseH: 4,
      blockW: 8,
      mortarHex: 0x4f2e24,
      variation: 0.1,
      seed: 1861,
    }),
    y, 6, 148, 0.84, 0.74
  );
  const oakFn = paint('timber', 0x5c402b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 });
  const crateFn = paint('timber', 0x845e3b, { plane: 'xy', plankW: 3, plankLen: 10, variance: 0.08 });
  const bannerFn = paint('silk', 0x873828, { variance: 0.07 });
  const glassFn = (x, y, z) => lerpColorHex(0x7c5a3c, 0xc79248, 0.5 + 0.5 * Math.sin(y * 0.25 + x * 0.2));
  const furnaceGlowFn = (x, y, z) => {
    const p = Math.sin(x * 0.38 + y * 0.36 + z * 0.32) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a3 : p > 0.25 ? 0xff9e2c : 0xd9480f;
  };

  // 1) Canyon sandstone-dusted basalt flagstone apron (y = 0..1)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, canyonSandFn, 'sand');
  fillBox(g, 8, 0, 8, 151, 1, 131, apronXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltXY, 'stone');

  // Heavy dressed basalt corner bollards along streetfront
  for (const bx of [14, 28, 100, 146]) {
    fillBox(g, bx - 2, 2, 128, bx + 2, 11, 132, graniteTrimFn, 'ashlar');
    fillBox(g, bx - 3, 10, 127, bx + 3, 12, 133, bronzeFn, 'brass');
  }

  // 2) Main Fortified Basalt Coin Mint Hall (X = 16..112, Z = 22..114, top cornice at y = 94)
  const wx0 = 16;
  const wx1 = 112;
  const wz0 = 22;
  const wz1 = 114;
  const hallCenterX = 64;
  const hallCenterZ = 68;
  const eavesY = 94;

  // Heavy stepped bastion podium (y = 2..14)
  fillBox(g, wx0 - 3, 2, wz0 - 3, wx1 + 3, 5, wz1 + 10, graniteTrimFn, 'ashlar');
  fillBox(g, 42, 2, wz1 + 11, 86, 3, wz1 + 16, apronXZ, 'ashlar');
  fillBox(g, wx0 - 2, 2, wz0 - 2, wx1 + 2, 14, wz1 + 2, basaltXY, 'stone');
  // Main dressed basalt fortress walls (y = 15..eavesY)
  fillBox(g, wx0, 15, wz0, wx1, eavesY, wz1, (x, y, z) => (
    x <= wx0 + 3 || x >= wx1 - 3 ? basaltZY(x, y, z) : basaltXY(x, y, z)
  ), 'stone');

  // Hollow minting hall interior (floor at y = 5)
  clearRect(g, wx0 + 6, 6, wz0 + 6, wx1 - 6, eavesY - 5, wz1 - 6);
  fillBox(g, wx0 + 5, 2, wz0 + 5, wx1 - 5, 5, wz1 - 5, apronXZ, 'ashlar');
  // Interior bullion display dais & stacked gold bars visible through vaulted doorway!
  fillBox(g, 44, 6, 36, 84, 10, 56, graniteTrimFn, 'ashlar');
  fillBox(g, 50, 11, 42, 58, 17, 50, goldFn, 'brass');
  fillBox(g, 70, 11, 42, 78, 17, 50, goldFn, 'brass');
  // Glowing dry crucible hearth backdrop against rear interior wall (ZERO static fluids!)
  fillBox(g, 52, 10, 29, 76, 40, 32, firebrickFn, 'tile');
  fillBox(g, 55, 12, 32, 73, 33, 35, furnaceGlowFn, 'emissive_rune');
  fillBox(g, 54, 10, 35, 74, 12, 37, forgedFn, 'forged_metal');
  fillBox(g, 51, 34, 30, 77, 38, 37, bronzeFn, 'brass');

  // Heavy battered corner bastion buttresses
  for (const [bx, bz] of [[wx0 - 4, wz0 - 4], [wx1 - 3, wz0 - 4], [wx0 - 4, wz1 - 3], [wx1 - 3, wz1 - 3]]) {
    fillBox(g, bx, 2, bz, bx + 7, 36, bz + 7, basaltXY, 'stone');
    fillBox(g, bx + 1, 37, bz + 1, bx + 6, 92, bz + 6, graniteTrimFn, 'ashlar');
    fillBox(g, bx, 93, bz, bx + 7, 96, bz + 7, bronzeFn, 'brass');
    fillBox(g, bx + 1, 97, bz + 1, bx + 6, 101, bz + 6, basaltXY, 'stone');
  }

  // Horizontal bronze stringcourse belt & riveted bronze pilasters across walls
  fillBox(g, wx0 - 2, 54, wz0 - 2, wx1 + 2, 57, wz1 + 2, bronzeFn, 'brass');
  // Re-hollow interior inside belt course so doorway & hall stay crisp!
  clearRect(g, wx0 + 6, 6, wz0 + 6, wx1 - 6, eavesY - 5, wz1 - 6);
  for (const px of [36, 92]) {
    drawRivetedBronzePilasterZ(g, px, 14, 92, wz1, 1, bronzeFn, goldFn);
    drawRivetedBronzePilasterZ(g, px, 14, 92, wz0, -1, bronzeFn, goldFn);
  }
  drawRivetedBronzePilasterZ(g, hallCenterX, 14, 92, wz0, -1, bronzeFn, goldFn);

  // Projecting classical cornice parapet + dentil brackets + dark basalt roof deck rimmed in bronze
  fillBox(g, wx0 - 3, eavesY - 2, wz0 - 3, wx1 + 3, eavesY + 2, wz1 + 3, graniteTrimFn, 'ashlar');
  fillBox(g, wx0 - 4, eavesY + 3, wz0 - 4, wx1 + 4, eavesY + 4, wz1 + 4, bronzeFn, 'brass');
  // Recessed cornice dentil corbels casting crisp architectural shadow lines on all 4 facades
  for (let x = wx0 + 4; x <= wx1 - 4; x += 6) {
    fillBox(g, x, eavesY - 5, wz1 + 1, x + 2, eavesY - 2, wz1 + 3, bronzeFn, 'brass');
    fillBox(g, x, eavesY - 5, wz0 - 3, x + 2, eavesY - 2, wz0 - 1, bronzeFn, 'brass');
    fillBox(g, x, 51, wz1 + 1, x + 2, 54, wz1 + 2, graniteTrimFn, 'ashlar');
    fillBox(g, x, 51, wz0 - 2, x + 2, 54, wz0 - 1, graniteTrimFn, 'ashlar');
  }
  for (let z = wz0 + 4; z <= wz1 - 4; z += 6) {
    fillBox(g, wx0 - 3, eavesY - 5, z, wx0 - 1, eavesY - 2, z + 2, bronzeFn, 'brass');
    fillBox(g, wx1 + 1, eavesY - 5, z, wx1 + 3, eavesY - 2, z + 2, bronzeFn, 'brass');
    fillBox(g, wx0 - 2, 51, z, wx0 - 1, 54, z + 2, graniteTrimFn, 'ashlar');
    fillBox(g, wx1 + 1, 51, z, wx1 + 2, 54, z + 2, graniteTrimFn, 'ashlar');
  }
  // Recessed ground-floor blind relief niches on front/rear flank bays & stepped inner sill moldings
  clearRect(g, 21, 18, wz1 - 1, 31, 42, wz1);
  clearRect(g, 97, 18, wz1 - 1, 107, 42, wz1);
  clearRect(g, 39, 18, wz0, 49, 42, wz0 + 1);
  clearRect(g, 79, 18, wz0, 89, 42, wz0 + 1);
  // Recessed dark dressed basalt paving inside roof parapet (breaks flat orange roof slab & boosts AO!)
  fillBox(g, wx0 + 2, eavesY + 3, wz0 + 2, wx1 - 2, eavesY + 4, wz1 - 2, apronXZ, 'stone');
  fillBox(g, wx0 + 1, eavesY + 4, wz0 + 1, wx1 - 1, eavesY + 6, wz0 + 3, graniteTrimFn, 'ashlar');
  fillBox(g, wx0 + 1, eavesY + 4, wz1 - 3, wx1 - 1, eavesY + 6, wz1 - 1, graniteTrimFn, 'ashlar');
  fillBox(g, wx0 + 1, eavesY + 4, wz0 + 1, wx0 + 3, eavesY + 6, wz1 - 1, graniteTrimFn, 'ashlar');
  fillBox(g, wx1 - 3, eavesY + 4, wz0 + 1, wx1 - 1, eavesY + 6, wz1 - 1, graniteTrimFn, 'ashlar');
  // Corner riveted bronze roof vents flanking the dome
  for (const [vx, vz] of [[wx0 + 10, wz0 + 10], [wx1 - 10, wz0 + 10], [wx0 + 10, wz1 - 10], [wx1 - 10, wz1 - 10]]) {
    fillBox(g, vx - 2, eavesY + 5, vz - 2, vx + 2, eavesY + 10, vz + 2, forgedFn, 'forged_metal');
    fillBox(g, vx - 3, eavesY + 10, vz - 3, vx + 3, eavesY + 11, vz + 3, bronzeFn, 'brass');
  }
  for (let x = wx0 - 2; x <= wx1 + 2; x += 10) {
    fillBox(g, x, eavesY + 5, wz1 + 1, x + 5, eavesY + 9, wz1 + 3, basaltXY, 'stone');
    fillBox(g, x, eavesY + 5, wz0 - 3, x + 5, eavesY + 9, wz0 - 1, basaltXY, 'stone');
  }
  for (let z = wz0 + 6; z <= wz1 - 6; z += 10) {
    fillBox(g, wx0 - 3, eavesY + 5, z, wx0 - 1, eavesY + 9, z + 5, basaltZY, 'stone');
    fillBox(g, wx1 + 1, eavesY + 5, z, wx1 + 3, eavesY + 9, z + 5, basaltZY, 'stone');
  }

  // 3) Glowing Amber Furnace Clerestory Windows on ALL 4 facades
  const clerOpts = {
    frameFn: bronzeFn,
    sillFn: graniteTrimFn,
    glowFn: furnaceGlowFn,
    glassFn,
    frameMat: 'brass',
    sillMat: 'ashlar',
    depth: 5,
    arch: 'round',
  };
  drawWindowZ(g, 22, 31, 66, 84, wz1, 1, clerOpts);
  drawWindowZ(g, 97, 106, 66, 84, wz1, 1, clerOpts);
  drawWindowZ(g, 42, 54, 66, 84, wz0, -1, clerOpts);
  drawWindowZ(g, 74, 86, 66, 84, wz0, -1, clerOpts);
  // Left & Right side clerestories (+ lower left foundry window)
  drawWindowX(g, 38, 52, 66, 84, wx0, -1, clerOpts);
  drawWindowX(g, 64, 78, 66, 84, wx0, -1, clerOpts);
  drawWindowX(g, 90, 104, 66, 84, wx0, -1, clerOpts);
  drawWindowX(g, 46, 62, 26, 46, wx0, -1, clerOpts);
  drawWindowX(g, 76, 92, 26, 46, wx0, -1, clerOpts);
  // Right wall above bullion cart bay roof (y >= 74 clears sloped bay roof!)
  drawWindowX(g, 42, 56, 75, 88, wx1, 1, clerOpts);
  drawWindowX(g, 70, 84, 75, 88, wx1, 1, clerOpts);

  // 4) Sturdy Vaulted Doorway (X = 47..80, Y = 6..55 clear!) & Embossed Gilded-Coin Pediment
  // Heavy bronze-bound projecting portal surround
  fillBox(g, 38, 5, wz1, 90, 58, wz1 + 7, basaltXY, 'stone');
  fillBox(g, 40, 5, wz1 + 6, 46, 56, wz1 + 8, bronzeFn, 'brass');
  fillBox(g, 82, 5, wz1 + 6, 88, 56, wz1 + 8, bronzeFn, 'brass');

  // Monumental triangular pediment crowning portal (y = 58..82)
  for (let y = 58; y <= 82; y += 1) {
    const t = (y - 58) / 24;
    const hw = Math.round(29 * (1 - t));
    fillBox(g, hallCenterX - hw, y, wz1, hallCenterX + hw, y, wz1 + 7, basaltXY, 'stone');
    fillBox(g, hallCenterX - hw - 1, y, wz1 + 6, hallCenterX - hw + 2, y + 1, wz1 + 8, bronzeFn, 'brass');
    fillBox(g, hallCenterX + hw - 2, y, wz1 + 6, hallCenterX + hw + 1, y + 1, wz1 + 8, bronzeFn, 'brass');
  }
  fillBox(g, hallCenterX - 30, 57, wz1, hallCenterX + 30, 59, wz1 + 9, bronzeFn, 'brass');
  // Embossed circular gilded coin emblem on the pediment tympanum!
  drawGildedCoinPediment(g, hallCenterX, 68, wz1 + 7, goldFn, bronzeFn, forgedFn);

  // Carve sturdy unobstructed vaulted doorway (X = 47..80, Y = 6..55, Z = 90..135)
  clearRect(g, 47, 6, 90, 80, 55, 135);
  // Vaulted bronze arch voussoirs tucked strictly outside X = 47..80, Y <= 55
  for (let y = 45; y <= 57; y += 1) {
    for (let x = 42; x <= 86; x += 1) {
      if (isInsideArch(x, y, 63.5, 17.0, 44, 56, false)) {
        if (y <= 55 && x >= 47 && x <= 80) continue;
      } else if (x >= 44 && x <= 83 && y >= 47) {
        fillBox(g, x, y, wz1 + 3, x, y, wz1 + 8, bronzeFn, 'brass');
      }
    }
  }
  // Thick riveted forged-iron vault doors swung open inside reveal (strictly X <= 46 & X >= 81)
  fillBox(g, 44, 6, 96, 46, 52, 108, ironFn, 'iron');
  fillBox(g, 81, 6, 96, 83, 52, 108, ironFn, 'iron');
  fillBox(g, 45, 20, 98, 46, 22, 106, bronzeFn, 'brass');
  fillBox(g, 81, 20, 98, 82, 22, 106, bronzeFn, 'brass');
  fillBox(g, 45, 36, 98, 46, 38, 106, bronzeFn, 'brass');
  fillBox(g, 81, 36, 98, 82, 38, 106, bronzeFn, 'brass');
  // Guarantee zero blocked cells in doorway lane
  clearRect(g, 47, 6, 90, 80, 55, 135);

  // Flanking dry forged-bronze torch braziers & mint guild banners (well clear of X=47..80)
  drawDryBrazier(g, 33, 5, wz1 + 10, forgedFn, 'forged_metal', bronzeFn, 'brass', furnaceGlowFn, 3.0, 8);
  drawDryBrazier(g, 95, 5, wz1 + 10, forgedFn, 'forged_metal', bronzeFn, 'brass', furnaceGlowFn, 3.0, 8);
  drawBannerZ(g, 26, 48, wz1, 1, 5, 22, bannerFn, goldFn, ironFn);
  drawBannerZ(g, 102, 48, wz1, 1, 5, 22, bannerFn, goldFn, ironFn);

  // 5) Stepped Copper Dome & Glowing Lantern Cupola (cx = 64, cz = 68, y = 95..171)
  // Solid octagonal drum seated firmly inside cornice
  fillOctPrism(g, hallCenterX, hallCenterZ, 91, 117, 29.0, basaltXY, 'stone');
  fillOctPrism(g, hallCenterX, hallCenterZ, 114, 118, 31.0, bronzeFn, 'brass');
  // 8 vertical bronze drum ribs & recessed glowing furnace drum slits
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(hallCenterX + Math.cos(a) * 28.5);
    const rz = Math.round(hallCenterZ + Math.sin(a) * 28.5);
    fillBox(g, rx - 1, 95, rz - 1, rx + 1, 116, rz + 1, bronzeFn, 'brass');
    const wa = a + Math.PI / 8;
    const wx = Math.round(hallCenterX + Math.cos(wa) * 27.5);
    const wz = Math.round(hallCenterZ + Math.sin(wa) * 27.5);
    fillBox(g, wx - 1, 100, wz - 1, wx + 1, 110, wz + 1, furnaceGlowFn, 'emissive_rune');
  }
  // Four crisp stepped copper dome tiers with raised gilded meridian ribs
  const tiers = [
    [119, 127, 28.5],
    [128, 136, 23.0],
    [137, 144, 17.0],
    [145, 150, 11.2],
  ];
  for (const [y0, y1, r] of tiers) {
    fillOctPrism(g, hallCenterX, hallCenterZ, y0, y1, r, copperDomeFn, 'brass');
    fillOctPrism(g, hallCenterX, hallCenterZ, y0, y0 + 1, r + 0.9, goldFn, 'brass');
    // Vertical meridian seams along cardinal/diagonal axes
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const sx = Math.round(hallCenterX + Math.cos(a) * (r - 0.3));
      const sz = Math.round(hallCenterZ + Math.sin(a) * (r - 0.3));
      fillBox(g, sx - 1, y0, sz - 1, sx + 1, y1, sz + 1, goldFn, 'brass');
    }
  }
  // Crown lantern cupola & gilded coin-anvil finial reaching exact y = 171 (0.00% drift!)
  fillOctPrism(g, hallCenterX, hallCenterZ, 151, 152, 8.2, bronzeFn, 'brass');
  fillBox(g, hallCenterX - 3, 153, hallCenterZ - 3, hallCenterX + 3, 159, hallCenterZ + 3, furnaceGlowFn, 'emissive_rune');
  for (const [ox, oz] of [[-5, -2], [4, -2], [-5, 2], [4, 2], [-2, -5], [2, -5], [-2, 4], [2, 4]]) {
    fillBox(g, hallCenterX + ox, 153, hallCenterZ + oz, hallCenterX + ox + 1, 159, hallCenterZ + oz + 1, forgedFn, 'forged_metal');
  }
  fillOctPrism(g, hallCenterX, hallCenterZ, 160, 163, 7.6, copperDomeFn, 'brass');
  fillBox(g, hallCenterX - 2, 164, hallCenterZ - 2, hallCenterX + 2, 166, hallCenterZ + 2, goldFn, 'brass');
  fillBox(g, hallCenterX - 1, 167, hallCenterZ - 1, hallCenterX, 171, hallCenterZ, goldFn, 'brass');
  // Subtle miniature golden coin disk finial silhouette near apex
  fillBox(g, hallCenterX - 3, 167, hallCenterZ - 1, hallCenterX + 2, 170, hallCenterZ, goldFn, 'brass');

  // 6) Flanking Iron Bullion Cart Bay (+X side: X = 112..151, Z = 36..108)
  fillBox(g, 112, 2, 36, 151, 4, 108, apronXZ, 'stone');
  // Steel guide rails running from bay toward front street apron
  fillBox(g, 125, 5, 42, 127, 5, 130, ironFn, 'iron');
  fillBox(g, 137, 5, 42, 139, 5, 130, ironFn, 'iron');
  // Heavy forged-iron corner stanchions & diagonal truss knee braces
  for (const pz of [38, 70, 104]) {
    fillBox(g, 146, 4, pz, 149, 56, pz + 3, forgedFn, 'forged_metal');
    drawBeam6(g, 146, 46, pz + 1, 138, 56, pz + 1, ironFn, 'iron', 1, 1, 1);
  }
  // Longitudinal iron eaves beam & pitched corrugated-iron/copper canopy roof (stays under y = 73!)
  fillBox(g, 145, 55, 36, 150, 58, 108, forgedFn, 'forged_metal');
  for (let x = 112; x <= 152; x += 1) {
    const t = (x - 112) / 40;
    const ry = Math.round(71 - 14 * t);
    fillBox(g, x, ry, 34, x, ry + 2, 110, x % 6 === 0 ? bronzeFn : ironFn, x % 6 === 0 ? 'brass' : 'iron');
  }
  // Detailed 4-wheeled iron bullion cart parked on the steel rails
  drawBullionCart(g, 132, 5, 74, ironFn, forgedFn, oakFn, crateFn, goldFn);
  // Grounded forged-iron hoist crane arm tied cleanly up into canopy roof beam (zero floating!)
  fillBox(g, 130, 52, 102, 133, 55, 116, forgedFn, 'forged_metal');
  fillBox(g, 130, 55, 102, 133, 66, 105, forgedFn, 'forged_metal');
  fillBox(g, 130, 55, 108, 133, 66, 110, forgedFn, 'forged_metal');
  fillBox(g, 131, 44, 113, 132, 52, 114, ironFn, 'iron');
  fillBox(g, 130, 42, 112, 133, 44, 115, goldFn, 'brass');

  // 7) Rear Bricked Foundry Smokestack (X = 18..34, Z = 8..22) & Rear Bullion Gate
  fillBox(g, 18, 2, 8, 36, 62, 24, firebrickFn, 'tile');
  fillBox(g, 20, 63, 10, 34, 128, 22, firebrickFn, 'tile');
  fillBox(g, 21, 129, 11, 33, 144, 21, firebrickFn, 'tile');
  // Riveted iron reinforcement bands wrapping smokestack
  for (const sy of [34, 60, 88, 116, 142]) {
    const xPad = sy < 62 ? 19 : 21;
    fillBox(g, xPad - 1, sy, sy < 62 ? 8 : 10, 54 - xPad + 1, sy + 2, sy < 62 ? 24 : 22, forgedFn, 'forged_metal');
  }
  fillBox(g, 19, 143, 9, 35, 146, 23, ironFn, 'iron');
  // Warm furnace vent glow recessed atop chimney mouth
  fillBox(g, 23, 145, 13, 31, 146, 19, furnaceGlowFn, 'emissive_rune');
  // Rear iron loading double-gate & stacked bronze pallets
  fillBox(g, 52, 6, wz0 - 2, 76, 44, wz0 + 1, forgedFn, 'forged_metal');
  fillBox(g, 54, 8, wz0 - 1, 74, 42, wz0, ironFn, 'iron');
  fillBox(g, 54, 20, wz0 - 2, 74, 22, wz0 - 1, bronzeFn, 'brass');
  drawCrate(g, 88, 2, wz0 - 12, 12, 10, 10, crateFn, oakFn, 'timber');
  fillBox(g, 90, 12, wz0 - 10, 98, 15, wz0 - 4, goldFn, 'brass');

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_apron_steps`,
      minX: -1.65,
      maxX: 0.35,
      minZ: 2.2,
      maxZ: 3.3,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vault_threshold`,
      minX: -1.65,
      maxX: 0.0,
      minZ: 1.0,
      maxZ: 2.25,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_coining_hall_floor`,
      minX: -2.9,
      maxX: 1.25,
      minZ: -2.15,
      maxZ: 1.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bullion_cart_bay`,
      minX: 1.6,
      maxX: 3.55,
      minZ: -1.7,
      maxZ: 1.9,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCivicServiceHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    civicRole: CIVIC_ROLE,
    rarityTier: RARITY_TIER,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '铜砧帝国铸币工坊',
  nameEn: 'Copperanvil Imperial Coin Mint Foundry',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  civicRole: CIVIC_ROLE,
  rarityTier: RARITY_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
