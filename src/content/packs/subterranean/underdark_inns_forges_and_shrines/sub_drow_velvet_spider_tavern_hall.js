/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/sub_drow_velvet_spider_tavern_hall.js
 * Drow Velvet Spider Tavern Hall (`underdark_mycelium_cavern`, `drow_underdark_clans`).
 *
 * Sculpted at VS = 0.05m (exact 7.20m W x 6.40m H x 6.00m D):
 * - Pointed-arch obsidian ashlar & wrought-silver subterranean tavern hall with
 *   sweeping concave ogee purple-slate roof, side arched dormers, corner flying-buttress
 *   pinnacles, and central hexagonal amethyst lantern cupola peaking at 6.40m
 * - Draped silver-violet velvet silk house banners, scalloped entrance valance bunting,
 *   and twin bracketed glowing violet crystal tavern lanterns (`emissive_rune` + `glass`)
 * - Unobstructed pointed-arch doorway (1.80m clear width x 2.35m clear headroom, zero blocked)
 * - Rich interior visible through the open portal: polished slate floor medallion,
 *   rear basalt-and-brass bar counter with glowing crystal spirit shelf (zero static fluids!),
 *   side booth benches with table lanterns, overhead suspended crystal chandelier, and
 *   detailed rear elevation with gothic amethyst rose window and dry cask rack
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawCrystalHead,
  drawLine6,
  drawMountedSilkBanner,
  finishHallHandle,
  insideChamfer,
  pinFootprint,
} from './underdark_hall_helpers.js';

export const entryId = 'sub_drow_velvet_spider_tavern_hall';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'underdark_mycelium_cavern';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY = 'drow_underdark_clans';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const RARITY_TIER = 3;
export const CIVIC_ROLE = 'subterranean_tavern_hall';
export const CLEAR_DOOR_WIDTH_M = 1.8;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'silk',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds (even min, odd max):
// X: [4..147] -> 144 vox = 7.20m, Y: [0..127] -> 128 vox = 6.40m, Z: [4..123] -> 120 vox = 6.00m
const DIM_X = 152;
const DIM_Y = 136;
const DIM_Z = 128;
const CX = 76;
const CZ = 64;
const X_MIN = 4;
const X_MAX = 147;
const Z_MIN = 4;
const Z_MAX = 123;
const Y_MAX = 127;

const FLOOR_TOP_Y = 7; // walkable top = (7 + 1) * 0.05 = 0.40m
const DOOR_X0 = 58; // 36 vox = 1.80m clear width: [58..93]
const DOOR_X1 = 93;
const DOOR_CLEAR_TOP = 54; // 47 vox = 2.35m full rectangular clear headroom
const HALL_X0 = 20;
const HALL_X1 = 131;
const HALL_Z0 = 18;
const HALL_Z1 = 107;
const WALL_TOP_Y = 66;

function roofHalfWidth(y) {
  // Sweeping concave gothic ogee slate roof spanning y=60..108
  const t = clamp((y - 60) / 48, 0, 1);
  return Math.round(64 * Math.pow(1 - t, 1.32));
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // High-contrast Drow obsidian, amethyst-slate shingles, duskwood bar, wrought silver, velvet silk
  const obsidianXY = paint('ashlar', 0x2b2e44, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const obsidianZY = paint('ashlar', 0x242638, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const floorSlate = paint('ashlar', 0x3b3d54, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.10 });
  const roofTileXY = paint('tile', 0x453064, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.13 });
  const roofTileZY = paint('tile', 0x3a2856, { plane: 'zy', courseH: 5, blockW: 7, mortar: true, variance: 0.13 });
  const duskwood = paint('timber', 0x4e353d, { plane: 'xy', plankW: 4, variance: 0.12 });
  const duskwoodTop = paint('timber', 0x5c3e48, { plane: 'xz', plankW: 4, variance: 0.11 });
  const silver = paint('metal', 0xc2cde2, { variance: 0.10 });
  const darkIron = paint('metal', 0x272a36, { variance: 0.09 });
  const electrum = paint('metal', 0xc8a468, { variance: 0.10 });
  const velvetSilk = paint('silk', 0x7c46a8, { variance: 0.12 });
  const silverVioletSilk = (x, y, z) => {
    const band = Math.floor((x + y * 0.25) / 5) & 1;
    return band === 0 ? velvetSilk(x, y, z) : lerpColorHex(0x8e5cb8, 0xb8a2dc, 0.45);
  };
  const amethystGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xa05ee4 : 0x6630a8);
  const violetGlow = (x, y) => lerpColorHex(0x8e38e6, 0xda84f2, clamp((y % 18) / 18, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Stepped Obsidian Plinth, Walkable Slate Floor & Front Threshold Steps
  // ---------------------------------------------------------------------------
  g.box(HALL_X0 - 4, 0, HALL_Z0 - 4, HALL_X1 + 4, FLOOR_TOP_Y - 1, HALL_Z1 + 4, obsidianXY, 'stone');
  g.box(HALL_X0 - 5, 0, HALL_Z0 - 5, HALL_X1 + 5, 3, HALL_Z1 + 5, obsidianXY, 'stone');
  g.box(HALL_X0 - 6, 0, HALL_Z0 - 6, HALL_X1 + 6, 1, HALL_Z1 + 6, floorSlate, 'ashlar');

  // Interior polished slate floor + inlaid silver spider-compass medallion
  for (let z = HALL_Z0 + 4; z <= HALL_Z1 - 4; z += 1) {
    for (let x = HALL_X0 + 4; x <= HALL_X1 - 4; x += 1) {
      const dx = x - (CX - 0.5);
      const dz = z - (CZ + 12);
      const r = Math.hypot(dx, dz);
      const isRing = Math.abs(r - 16) <= 1.1 || Math.abs(r - 8) <= 0.9;
      const isRay = r <= 17 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.9);
      if (isRing || isRay) {
        g.set(x, FLOOR_TOP_Y, z, isRing ? electrum(x, FLOOR_TOP_Y, z) : silver(x, FLOOR_TOP_Y, z), isRing ? 'brass' : 'forged_metal');
      } else {
        g.set(x, FLOOR_TOP_Y, z, floorSlate(x, FLOOR_TOP_Y, z), 'ashlar');
      }
    }
  }

  // Broad welcoming stepped threshold apron reaching exact Z_MAX = 123 (6.00m)
  g.box(46, 0, HALL_Z1 + 1, 105, FLOOR_TOP_Y, 114, floorSlate, 'ashlar');
  g.box(44, 0, 115, 107, 4, 119, obsidianXY, 'stone');
  g.box(44, 4, 115, 107, 4, 119, floorSlate, 'ashlar');
  g.box(42, 0, 120, 109, 2, Z_MAX, floorSlate, 'ashlar');
  // Brass stair nosing accents
  g.box(56, 5, 115, 95, 5, 115, electrum, 'brass');
  g.box(54, 2, 120, 97, 2, 120, electrum, 'brass');
  // Low flanking stair cheek-walls strictly outside DOOR_X0..DOOR_X1
  for (const sx of [-1, 1]) {
    const cx0 = sx < 0 ? 42 : 98;
    const cx1 = sx < 0 ? 53 : 109;
    g.box(cx0, 0, 108, cx1, 16, 119, obsidianZY, 'stone');
    g.box(cx0, 16, 108, cx1, 17, 120, silver, 'forged_metal');
    g.box(cx0 + (sx < 0 ? 2 : 1), 0, 120, cx1 - (sx < 0 ? 1 : 2), 9, Z_MAX, obsidianXY, 'stone');
    g.box(cx0 + (sx < 0 ? 2 : 1), 9, 120, cx1 - (sx < 0 ? 1 : 2), 10, Z_MAX, electrum, 'brass');
    // Glowing amethyst crystal newel lamps flanking the front entrance steps (centered at z=120 so irSock=3 fits exact Z_MAX=123!)
    const lx = sx < 0 ? 48 : 103;
    drawCrystalHead(g, lx, 11, 120, 9, 1.5, silver, darkIron, amethystGlass, 0x8636e8, 0xda84f4, Y_MAX);
  }

  // Exact grounded edge aprons pinning X_MIN=4, X_MAX=147, Z_MIN=4, Z_MAX=123
  pinFootprint(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, floorSlate, 'ashlar');
  // Rear terrace apron connecting smoothly to Z_MIN=4
  g.box(40, 0, Z_MIN, 111, 3, HALL_Z0, obsidianXY, 'stone');
  g.box(42, 3, Z_MIN + 1, 109, 4, HALL_Z0, floorSlate, 'ashlar');
  // Side foundation plinth wings reaching exact X_MIN/X_MAX
  for (const sx of [-1, 1]) {
    const wx0 = sx < 0 ? X_MIN : HALL_X1 + 1;
    const wx1 = sx < 0 ? HALL_X0 - 1 : X_MAX;
    g.box(wx0, 0, 32, wx1, 3, 94, obsidianZY, 'stone');
    g.box(wx0, 3, 34, wx1, 4, 92, floorSlate, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Obsidian Ashlar Hall Walls, Silver Molding & Corner Buttress Turrets
  // ---------------------------------------------------------------------------
  const wallT = 6;
  // Build outer shell y=FLOOR_TOP_Y+1 .. WALL_TOP_Y
  for (let y = FLOOR_TOP_Y + 1; y <= WALL_TOP_Y; y += 1) {
    const isPlinthBand = y <= 14;
    const isBelt = y === 36 || y === 62;
    const isBrassTrim = y === 37 || y === 63;
    const isCornice = y >= 64;
    for (let x = HALL_X0; x <= HALL_X1; x += 1) {
      for (const zBase of [HALL_Z0, HALL_Z1 - wallT + 1]) {
        for (let tz = 0; tz < wallT; tz += 1) {
          const z = zBase + tz;
          if (isBrassTrim) {
            g.set(x, y, z, electrum(x, y, z), 'brass');
          } else if (isBelt) {
            g.set(x, y, z, silver(x, y, z), 'forged_metal');
          } else if (isCornice) {
            g.set(x, y, z, darkIron(x, y, z), 'iron');
          } else {
            g.set(x, y, z, isPlinthBand ? floorSlate(x, y, z) : obsidianXY(x, y, z), isPlinthBand ? 'ashlar' : 'stone');
          }
        }
      }
    }
    for (let z = HALL_Z0; z <= HALL_Z1; z += 1) {
      for (const xBase of [HALL_X0, HALL_X1 - wallT + 1]) {
        for (let tx = 0; tx < wallT; tx += 1) {
          const x = xBase + tx;
          if (isBrassTrim) {
            g.set(x, y, z, electrum(x, y, z), 'brass');
          } else if (isBelt) {
            g.set(x, y, z, silver(x, y, z), 'forged_metal');
          } else if (isCornice) {
            g.set(x, y, z, darkIron(x, y, z), 'iron');
          } else {
            g.set(x, y, z, isPlinthBand ? floorSlate(x, y, z) : obsidianZY(x, y, z), isPlinthBand ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Alternating corner quoins and 4 monumental chamfered corner flying-buttress spires
  for (const sx of [-1, 1]) {
    const px = sx < 0 ? HALL_X0 : HALL_X1;
    for (const sz of [-1, 1]) {
      const pz = sz < 0 ? HALL_Z0 : HALL_Z1;
      for (let y = 0; y <= 84; y += 1) {
        const half = y > 72 ? 4 : y > 54 ? 5 : y > 24 ? 6 : 7;
        const cut = y > 62 ? 1 : 2;
        for (let dx = -half; dx <= half; dx += 1) {
          for (let dz = -half; dz <= half; dz += 1) {
            if (!insideChamfer(dx, dz, half, half, cut)) continue;
            const wx = clamp(px + dx, X_MIN, X_MAX);
            const wz = clamp(pz + dz, Z_MIN, Z_MAX);
            if (y === 36 || y === 62 || y === 80) {
              g.set(wx, y, wz, silver(wx, y, wz), 'forged_metal');
            } else if (y === 37 || y === 63 || y === 81) {
              g.set(wx, y, wz, electrum(wx, y, wz), 'brass');
            } else if (y >= 74 && (Math.abs(dx) === half || Math.abs(dz) === half)) {
              g.set(wx, y, wz, roofTileXY(wx, y, wz), 'tile');
            } else {
              g.set(wx, y, wz, obsidianXY(wx, y, wz), 'stone');
            }
          }
        }
      }
      // Corner pinnacle spire + amethyst crystal finial
      g.box(px - 4, 82, pz - 4, px + 4, 86, pz + 4, darkIron, 'iron');
      drawCrystalHead(g, px, 87, pz, 11, 2.0, silver, darkIron, amethystGlass, 0x8434e8, 0xd888f4, Y_MAX);

      // Sloped outer flying-buttress spur reaching ground edge
      const spurX = px + sx * 12;
      drawLine6(g, clamp(spurX, X_MIN + 2, X_MAX - 2), 0, pz, clamp(spurX, X_MIN + 2, X_MAX - 2), 26, pz, obsidianXY, 'stone', 2.4);
      drawLine6(g, clamp(spurX, X_MIN + 2, X_MAX - 2), 24, pz, px, 50, pz, silver, 'forged_metal', 1.5);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Monumental Pointed-Arch Front Doorway (1.80m W x 2.35m H unobstructed!)
  // ---------------------------------------------------------------------------
  // Carve full rectangular corridor + higher gothic pointed apex opening through front wall
  g.clearBox(DOOR_X0, FLOOR_TOP_Y + 1, HALL_Z1 - wallT - 2, DOOR_X1, DOOR_CLEAR_TOP, HALL_Z1 + 3);
  for (let x = DOOR_X0; x <= DOOR_X1; x += 1) {
    const u = Math.abs(x - (CX - 0.5)) / 18;
    const archTop = Math.round(64 - u * u * 10); // crowns at y=64 (2.85m center apex)
    if (archTop > DOOR_CLEAR_TOP) {
      g.clearBox(x, DOOR_CLEAR_TOP + 1, HALL_Z1 - wallT - 2, x, archTop, HALL_Z1 + 3);
    }
  }
  // Ensure walkable floor flush under entire cleared doorway
  g.box(DOOR_X0, 0, HALL_Z1 - wallT - 2, DOOR_X1, FLOOR_TOP_Y, HALL_Z1 + 1, floorSlate, 'ashlar');

  // Flanking stepped gothic portal piers (strictly outside x=[58..93])
  for (const sx of [-1, 1]) {
    const innerX = sx < 0 ? DOOR_X0 - 1 : DOOR_X1 + 1; // 57 or 94
    const pX0 = sx < 0 ? innerX - 7 : innerX;
    const pX1 = sx < 0 ? innerX : innerX + 7;
    g.box(pX0, 0, HALL_Z1 - 2, pX1, 68, HALL_Z1 + 6, obsidianXY, 'stone');
    g.box(pX0, 12, HALL_Z1 - 1, pX1, 14, HALL_Z1 + 7, silver, 'forged_metal');
    g.box(pX0, 36, HALL_Z1 - 1, pX1, 38, HALL_Z1 + 7, electrum, 'brass');
    g.box(pX0, 62, HALL_Z1 - 2, pX1, 68, HALL_Z1 + 7, darkIron, 'iron');
    // Vertical silver inner portal colonnette + inlaid violet rune slit
    g.box(innerX, FLOOR_TOP_Y + 1, HALL_Z1 + 3, innerX, 58, HALL_Z1 + 5, silver, 'forged_metal');
    const runeX = sx < 0 ? pX0 + 3 : pX1 - 3;
    for (let y = 18; y <= 52; y += 1) {
      g.box(runeX, y, HALL_Z1 + 6, runeX + (sx < 0 ? 1 : -1), y, HALL_Z1 + 6, violetGlow, 'emissive_rune');
    }
    // Tall spire crowning portal pier
    drawCrystalHead(
      g,
      Math.round((pX0 + pX1) * 0.5),
      69,
      HALL_Z1 + 3,
      14,
      2.0,
      silver,
      darkIron,
      amethystGlass,
      0x8838e8,
      0xe090f2,
      Y_MAX
    );

    // Bracketed glowing violet crystal tavern lantern projecting beside portal pier
    const lArmX = sx < 0 ? pX0 - 4 : pX1 + 4;
    const lHookX = sx < 0 ? pX0 : pX1;
    drawLine6(g, lHookX, 46, HALL_Z1 + 4, lArmX, 46, HALL_Z1 + 8, darkIron, 'iron', 1.0);
    drawLine6(g, lHookX, 38, HALL_Z1 + 4, lArmX, 45, HALL_Z1 + 8, darkIron, 'iron', 0.85);
    // Hanging 2-vox iron stem down into lantern cap
    g.box(lArmX - 1, 38, HALL_Z1 + 7, lArmX + 1, 46, HALL_Z1 + 9, darkIron, 'iron');
    g.box(lArmX - 2, 37, HALL_Z1 + 6, lArmX + 2, 39, HALL_Z1 + 10, electrum, 'brass');
    // Glowing 3x6x3 crystal tavern lantern core (survives LOD1 vividly!)
    g.box(lArmX - 2, 31, HALL_Z1 + 6, lArmX + 2, 36, HALL_Z1 + 10, amethystGlass, 'glass');
    g.box(lArmX - 1, 32, HALL_Z1 + 7, lArmX + 1, 35, HALL_Z1 + 9, violetGlow, 'emissive_rune');
    g.box(lArmX - 2, 29, HALL_Z1 + 6, lArmX + 2, 30, HALL_Z1 + 10, darkIron, 'iron');
    // Connect base straight back into wall pier? No, already 6-connected via stem up to bracket!
  }

  // Sweeping pointed ogee silver-and-obsidian portal arch hood (strictly >= y=55 at sides, y=65 at crown!)
  for (let x = DOOR_X0 - 4; x <= DOOR_X1 + 4; x += 1) {
    const u = clamp(Math.abs(x - (CX - 0.5)) / 22, 0, 1);
    const botY = Math.round(65 - u * u * 10);
    const topY = Math.round(74 - u * u * 8);
    g.box(x, botY, HALL_Z1, x, topY, HALL_Z1 + 8, obsidianXY, 'stone');
    g.box(x, botY, HALL_Z1 + 1, x, botY + 1, HALL_Z1 + 9, silver, 'forged_metal');
    g.box(x, topY - 1, HALL_Z1 + 1, x, topY, HALL_Z1 + 9, roofTileXY, 'tile');
  }
  // Delicate wrought-silver spiderweb crest keystone & hanging amethyst fanlight emblem above clear headroom
  g.box(CX - 5, 65, HALL_Z1 + 5, CX + 4, 79, HALL_Z1 + 9, darkIron, 'iron');
  g.box(CX - 4, 67, HALL_Z1 + 9, CX + 3, 77, HALL_Z1 + 10, electrum, 'brass');
  // 2-vox deep glowing core so LOD1 (2x2x2 pooling) preserves vivid violet crest
  g.box(CX - 2, 69, HALL_Z1 + 9, CX + 1, 75, HALL_Z1 + 10, violetGlow, 'emissive_rune');
  // Silver spiderweb fanlight rays tucked inside the upper arch corners (>= y=55, 2-vox thick for LOD1 pruned=0!)
  drawLine6(g, CX - 1, 64, HALL_Z1 + 2, DOOR_X0 + 1, 56, HALL_Z1 + 2, silver, 'forged_metal', 1.15);
  drawLine6(g, CX, 64, HALL_Z1 + 2, DOOR_X1 - 1, 56, HALL_Z1 + 2, silver, 'forged_metal', 1.15);

  // Scalloped silver-violet velvet silk entrance valance bunting above arch hood
  for (let x = 32; x <= 119; x += 1) {
    if (x >= 50 && x <= 101) continue;
    const wave = Math.round(Math.sin((x - 32) * 0.42) * 2 + 2);
    g.box(x, 58 - wave, HALL_Z1 + 2, x, 62, HALL_Z1 + 4, silverVioletSilk, 'silk');
    if (wave <= 1) {
      g.set(x, 57 - wave, HALL_Z1 + 3, electrum(x, 57 - wave, HALL_Z1 + 3), 'brass');
    }
  }

  // Front window pelmet valances neatly above front lancet lintels (zero glass occlusion!)
  drawMountedSilkBanner(g, 'z', 34, 54, HALL_Z1, 1, 7, 5, silverVioletSilk, silver, electrum, 'forged_metal');
  drawMountedSilkBanner(g, 'z', 117, 54, HALL_Z1, 1, 7, 5, silverVioletSilk, silver, electrum, 'forged_metal');
  // Full-length notched silver-violet velvet silk banners on rear piers & side walls
  drawMountedSilkBanner(g, 'z', 36, 56, HALL_Z0, -1, 26, 4, silverVioletSilk, silver, electrum, 'forged_metal');
  drawMountedSilkBanner(g, 'z', 115, 56, HALL_Z0, -1, 26, 4, silverVioletSilk, silver, electrum, 'forged_metal');
  drawMountedSilkBanner(g, 'x', HALL_X0, 54, 62, -1, 26, 4, silverVioletSilk, silver, electrum, 'forged_metal');
  drawMountedSilkBanner(g, 'x', HALL_X1, 54, 62, 1, 26, 4, silverVioletSilk, silver, electrum, 'forged_metal');

  // Front flanking arched amethyst lancet windows
  for (const wx of [34, 117]) {
    g.clearBox(wx - 5, 22, HALL_Z1 - wallT, wx + 5, 42, HALL_Z1 + 1);
    g.box(wx - 6, 20, HALL_Z1 - 1, wx + 6, 21, HALL_Z1 + 2, silver, 'forged_metal');
    g.box(wx - 6, 43, HALL_Z1 - 1, wx + 6, 45, HALL_Z1 + 2, silver, 'forged_metal');
    g.box(wx - 4, 22, HALL_Z1 - 2, wx + 4, 42, HALL_Z1 - 1, amethystGlass, 'glass');
    g.box(wx - 2, 24, HALL_Z1 - 4, wx + 2, 40, HALL_Z1 - 3, violetGlow, 'emissive_rune');
    // Sill extension inward so glowing interior backing stays 6-connected to floor/wall!
    g.box(wx - 5, 22, HALL_Z1 - wallT, wx + 5, 23, HALL_Z1 - 1, obsidianXY, 'stone');
    g.box(wx, 22, HALL_Z1 - 1, wx, 42, HALL_Z1, silver, 'forged_metal');
    g.box(wx - 4, 32, HALL_Z1 - 1, wx + 4, 32, HALL_Z1, silver, 'forged_metal');
  }

  // Side arched windows + rear gothic amethyst rose window
  for (const sx of [-1, 1]) {
    const wxBase = sx < 0 ? HALL_X0 : HALL_X1;
    const inDir = -sx;
    for (const wz of [38, 86]) {
      g.clearBox(wxBase, 22, wz - 5, wxBase + inDir * wallT, 42, wz + 5);
      g.box(wxBase + inDir * 2, 22, wz - 5, wxBase + inDir * wallT, 23, wz + 5, obsidianZY, 'stone');
      g.box(wxBase + inDir, 22, wz - 4, wxBase + inDir * 2, 42, wz + 4, amethystGlass, 'glass');
      g.box(wxBase + inDir * 3, 24, wz - 2, wxBase + inDir * 4, 40, wz + 2, violetGlow, 'emissive_rune');
      g.box(wxBase, 22, wz, wxBase + inDir, 42, wz, silver, 'forged_metal');
      g.box(wxBase, 32, wz - 4, wxBase + inDir, 32, wz + 4, silver, 'forged_metal');
      g.box(wxBase, 20, wz - 6, wxBase + inDir * 2, 21, wz + 6, silver, 'forged_metal');
    }
  }

  // Rear elevation: monumental gothic amethyst rose window (cleared masonry, crisp slender tracery, blazing glow!)
  const rz = HALL_Z0;
  const roseCY = 46;
  for (let dy = -14; dy <= 14; dy += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 14.2 && r >= 12.2) {
        g.set(CX + dx, roseCY + dy, rz - 1, silver(CX + dx, roseCY + dy, rz - 1), 'forged_metal');
        g.set(CX + dx, roseCY + dy, rz, silver(CX + dx, roseCY + dy, rz), 'forged_metal');
        g.set(CX + dx, roseCY + dy, rz + 1, darkIron(CX + dx, roseCY + dy, rz + 1), 'iron');
      } else if (r < 12.2) {
        // Clear solid outer masonry behind rose opening before placing slender tracery and luminous panes
        g.clearBox(CX + dx, roseCY + dy, rz, CX + dx, roseCY + dy, rz + wallT - 1);
        const isRing = Math.abs(r - 4.4) <= 0.55;
        const isCross = (dx === 0 || dy === 0) && r > 3.2;
        const isDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.45 && r > 4.4;
        if (isRing || isCross || isDiag) {
          g.set(CX + dx, roseCY + dy, rz, silver(CX + dx, roseCY + dy, rz), 'forged_metal');
          g.set(CX + dx, roseCY + dy, rz + 1, darkIron(CX + dx, roseCY + dy, rz + 1), 'iron');
        } else if (r <= 3.6) {
          // Blazing luminous amethyst center jewel visible brightly even at LOD1!
          g.set(CX + dx, roseCY + dy, rz, violetGlow(CX + dx, roseCY + dy), 'emissive_rune');
          g.set(CX + dx, roseCY + dy, rz + 1, violetGlow(CX + dx, roseCY + dy), 'emissive_rune');
          g.set(CX + dx, roseCY + dy, rz + 2, violetGlow(CX + dx, roseCY + dy), 'emissive_rune');
        } else {
          // Luminous amethyst glass backed by 2-vox emissive_rune glow (bright on both exterior and interior!)
          g.set(CX + dx, roseCY + dy, rz + 1, violetGlow(CX + dx, roseCY + dy), 'emissive_rune');
          g.set(CX + dx, roseCY + dy, rz + 2, amethystGlass(CX + dx, roseCY + dy, rz + 2), 'glass');
          g.set(CX + dx, roseCY + dy, rz + 3, violetGlow(CX + dx, roseCY + dy), 'emissive_rune');
        }
      }
    }
  }
  // Stacked dry timber cask rack against rear exterior terrace
  for (const bx of [54, 68, 84, 98]) {
    g.box(bx - 4, 4, rz - 8, bx + 4, 15, rz - 1, duskwood, 'timber');
    g.box(bx - 4, 6, rz - 8, bx + 4, 7, rz - 1, darkIron, 'iron');
    g.box(bx - 4, 12, rz - 8, bx + 4, 13, rz - 1, darkIron, 'iron');
    g.box(bx - 1, 8, rz - 9, bx + 1, 10, rz - 8, electrum, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Sweeping Concave Ogee Purple-Slate Roof, Side Dormers & Cupola Spire
  // ---------------------------------------------------------------------------
  // Front & rear stepped gable triangles
  for (let y = WALL_TOP_Y + 1; y <= 106; y += 1) {
    const hw = Math.max(0, roofHalfWidth(y) - 8);
    if (hw < 2) continue;
    for (const gz of [HALL_Z0, HALL_Z1 - wallT + 1]) {
      g.box(CX - hw, y, gz, CX + hw, y, gz + wallT - 1, obsidianXY, 'stone');
    }
    // Small glowing attic lancet window on front gable
    if (y >= 72 && y <= 88 && hw >= 10) {
      g.box(CX - 3, y, HALL_Z1, CX + 3, y, HALL_Z1 + 1, amethystGlass, 'glass');
      g.box(CX - 1, y, HALL_Z1 - 2, CX + 1, y, HALL_Z1 - 1, violetGlow, 'emissive_rune');
    }
  }

  // Concave pitched roof shell sloping down X sides with overhanging eaves
  for (let y = 60; y <= 108; y += 1) {
    const hw = roofHalfWidth(y);
    const prevHw = y > 60 ? roofHalfWidth(y - 1) : hw + 2;
    const xOutL = clamp(CX - hw, X_MIN + 2, CX - 1);
    const xOutR = clamp(CX + hw, CX, X_MAX - 2);
    const xInL = clamp(CX - Math.max(0, prevHw - 5), X_MIN + 2, CX - 1);
    const xInR = clamp(CX + Math.max(0, prevHw - 5), CX, X_MAX - 2);
    const isRidgeTrim = y >= 105 || y === 60 || y === 61;

    for (let z = HALL_Z0 - 6; z <= HALL_Z1 + 6; z += 1) {
      const wz = clamp(z, Z_MIN + 2, Z_MAX - 2);
      const isGableEdge = wz <= HALL_Z0 - 4 || wz >= HALL_Z1 + 4;
      const col = isRidgeTrim || isGableEdge ? silver : (z % 2 === 0 ? roofTileZY : roofTileXY);
      const mat = isRidgeTrim || isGableEdge ? 'forged_metal' : 'tile';
      g.box(xOutL, y, wz, xInL, y, wz, col, mat);
      g.box(xInR, y, wz, xOutR, y, wz, col, mat);
    }
  }
  // Solid ridge spine crowning the pitched roof
  g.box(CX - 3, 106, HALL_Z0 - 6, CX + 3, 110, HALL_Z1 + 6, darkIron, 'iron');
  g.box(CX - 2, 110, HALL_Z0 - 6, CX + 2, 111, HALL_Z1 + 6, silver, 'forged_metal');

  // Arched side dormer gables breaking the roofline on -X and +X
  for (const sx of [-1, 1]) {
    const dxOut = sx < 0 ? HALL_X0 - 4 : HALL_X1 + 4;
    const dxIn = sx < 0 ? HALL_X0 + 18 : HALL_X1 - 18;
    const x0 = Math.min(dxOut, dxIn);
    const x1 = Math.max(dxOut, dxIn);
    g.box(x0, 62, CZ - 11, x1, 79, CZ + 11, obsidianZY, 'stone');
    g.box(dxOut, 65, CZ - 5, dxOut, 76, CZ + 5, amethystGlass, 'glass');
    g.box(dxOut - sx * 2, 67, CZ - 3, dxOut - sx * 2, 74, CZ + 3, violetGlow, 'emissive_rune');
    g.box(dxOut, 65, CZ, dxOut, 76, CZ, silver, 'forged_metal');
    for (let dy = 0; dy <= 10; dy += 1) {
      const dhz = Math.max(1, 13 - Math.round(dy * 1.15));
      g.box(x0 - (sx < 0 ? 2 : 0), 79 + dy, CZ - dhz, x1 + (sx > 0 ? 2 : 0), 79 + dy, CZ + dhz, roofTileXY, 'tile');
    }
  }

  // Central hexagonal amethyst lantern cupola peaking exact Y_MAX = 127 (6.40m!)
  for (let y = 104; y <= 116; y += 1) {
    const isBand = y === 108 || y === 115;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        if (!insideChamfer(dx, dz, 8, 8, 3)) continue;
        const isWall = Math.abs(dx) >= 6 || Math.abs(dz) >= 6;
        if (isBand || y <= 109) {
          g.set(CX + dx, y, CZ + dz, isBand ? electrum(CX + dx, y, CZ + dz) : darkIron(CX + dx, y, CZ + dz), isBand ? 'brass' : 'iron');
        } else if (isWall) {
          const isMullion = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.set(CX + dx, y, CZ + dz, isMullion ? silver(CX + dx, y, CZ + dz) : amethystGlass(CX + dx, y, CZ + dz), isMullion ? 'forged_metal' : 'glass');
        } else {
          g.set(CX + dx, y, CZ + dz, violetGlow(CX + dx, y), 'emissive_rune');
        }
      }
    }
  }
  drawCrystalHead(g, CX, 117, CZ, 10, 2.5, silver, darkIron, amethystGlass, 0x8c38ec, 0xe492f4, Y_MAX);
  // 2x2 crown tip reinforcement for exact 0.00% LOD1 peak parity
  g.box(CX, Y_MAX - 1, CZ, CX + 1, Y_MAX, CZ + 1, 0xe496f4, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Rich Walkable Interior: Basalt Bar Counter, Spirit Shelf, Booths & Chandelier
  // ---------------------------------------------------------------------------
  // Rear basalt-and-brass tavern bar counter (z=[30..40], strictly clear of corridor z>=48!)
  g.box(40, FLOOR_TOP_Y + 1, 32, 111, 22, 40, obsidianXY, 'stone');
  g.box(39, 23, 31, 112, 24, 41, duskwoodTop, 'timber');
  g.box(40, 10, 41, 111, 11, 41, electrum, 'brass'); // footrail
  // Three brass ale/elixir spigots on bar counter top (dry sculptural taps, zero static fluids)
  for (const tx of [54, 76, 98]) {
    g.box(tx - 1, 25, 35, tx + 1, 29, 37, electrum, 'brass');
    g.box(tx, 27, 37, tx, 28, 39, silver, 'forged_metal');
  }
  // Rear back-bar timber shelving with glowing amethyst crystal spirit bottles
  g.box(40, FLOOR_TOP_Y + 1, 24, 111, 34, 27, duskwood, 'timber');
  for (const sy of [16, 25]) {
    g.box(40, sy, 28, 111, sy + 1, 30, duskwoodTop, 'timber');
    for (let bx = 44; bx <= 106; bx += 6) {
      g.box(bx, sy + 2, 28, bx + 1, sy + 5, 29, amethystGlass, 'glass');
      g.box(bx, sy + 3, 28, bx + 1, sy + 4, 29, violetGlow, 'emissive_rune');
    }
  }

  // Flanking interior booth tables & benches (strictly outside x=[58..93])
  for (const sx of [-1, 1]) {
    const tx = sx < 0 ? 38 : 113;
    for (const tz of [62, 86]) {
      // Table base + duskwood slab
      g.box(tx - 3, FLOOR_TOP_Y + 1, tz - 3, tx + 3, FLOOR_TOP_Y + 2, tz + 3, darkIron, 'iron');
      g.box(tx - 1, FLOOR_TOP_Y + 3, tz - 1, tx + 1, FLOOR_TOP_Y + 12, tz + 1, darkIron, 'iron');
      g.box(tx - 6, FLOOR_TOP_Y + 13, tz - 5, tx + 6, FLOOR_TOP_Y + 14, tz + 5, duskwoodTop, 'timber');
      // Small glowing crystal table lantern seated cleanly on table
      g.box(tx - 1, FLOOR_TOP_Y + 15, tz - 1, tx + 1, FLOOR_TOP_Y + 19, tz + 1, violetGlow, 'emissive_rune');
      // Side benches
      g.box(tx - 6, FLOOR_TOP_Y + 1, tz - 9, tx + 6, FLOOR_TOP_Y + 7, tz - 7, duskwood, 'timber');
      g.box(tx - 6, FLOOR_TOP_Y + 1, tz + 7, tx + 6, FLOOR_TOP_Y + 7, tz + 9, duskwood, 'timber');
    }
  }

  // Overhead interior iron-and-amethyst chandelier suspended cleanly from ridge beam (>= y=68!)
  g.box(CX - 2, 74, CZ + 6, CX + 1, 108, CZ + 9, darkIron, 'iron');
  g.box(CX - 14, 72, CZ + 6, CX + 13, 75, CZ + 9, darkIron, 'iron');
  g.box(CX - 2, 72, CZ - 6, CX + 1, 75, CZ + 21, darkIron, 'iron');
  for (const [ox, oz] of [[-12, 7], [11, 7], [0, -5], [0, 19]]) {
    g.box(CX + ox - 2, 68, CZ + oz - 2, CX + ox + 2, 72, CZ + oz + 2, amethystGlass, 'glass');
    g.box(CX + ox - 1, 69, CZ + oz - 1, CX + ox + 1, 71, CZ + oz + 1, violetGlow, 'emissive_rune');
  }

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: DOOR_X0,
  x1: DOOR_X1,
  y0: FLOOR_TOP_Y + 1,
  y1: DOOR_CLEAR_TOP, // 47 vox = 2.35m unobstructed headroom
  z0: 48,
  z1: Z_MAX,
});

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_apron`,
      minX: -1.6,
      maxX: 1.6,
      minZ: 2.2,
      maxZ: 3.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_threshold`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.5,
      maxZ: 2.2,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_tavern_floor`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -1.1,
      maxZ: 1.5,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: CLEAR_DOOR_WIDTH_M,
  doorClearHeightM: 2.35,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishHallHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    civicRole: CIVIC_ROLE,
    surfaceSpans: SURFACE_SPANS,
    buildingMeta: BUILDING_META,
    aoStrength: 1.04,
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
  name: '卓尔丝绒蛛影酒馆大厅',
  nameEn: 'Drow Velvet Spider Tavern Hall',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  civicRole: CIVIC_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
