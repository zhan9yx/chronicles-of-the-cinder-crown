/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/dng_volcanic_abyssal_gate_maw.js
 * Volcanic Abyssal Gate Maw (`cinder_charred_thicket`, `cinder_abyss_cult`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 6.20m H x 5.20m D):
 * - Jagged black columnar-basalt volcanic dungeon mouth erupting from dry cinder ash talus
 *   (ZERO static `magma` / `water`!) with rear volcanic crater spine ridge & glowing fissures
 * - Colossal sweeping glossy-black obsidian horns (`glaze`) rising to exact 6.20m (`y = 123`),
 *   bound in forged-iron collars with tarnished brass rivets
 * - Recessed spiked iron fissure archway (`1.50m` W x `2.50m` H honest clear walkthrough)
 *   crowned by menacing upper fangs strictly above doorway clearance & a glowing skull keystone
 * - Heavy 2-vox forged iron catenary chains anchored solidly at both horn cuffs & pier shackles
 * - Four blazing amber-crimson `emissive_rune` ritual braziers flanking the stepped approach & cheeks
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCatenaryChain,
  drawHexBasaltColumn,
  drawLine6,
  drawPolylineTapered6,
  drawRitualBrazier,
  drawSkullCrestZ,
  finishPortalHandle,
  hash2,
  pinFootprintBounds,
} from './portal_helpers.js';

export const entryId = 'dng_volcanic_abyssal_gate_maw';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'cinder_abyss_cult';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'glaze',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'plaster',
  'tile',
  'emissive_rune',
]);

export const DOOR_PROBE = Object.freeze({
  floorYVox: 6,
  minClearHalfVox: 14, // 29..30 vox clear (>= 1.45m; actual carve is 30 vox = 1.50m)
  xMinOff: -15,
  xMaxOff: 14,
  minClearHeightVox: 48, // y = 7..54 (2.40m clear)
  zMinOff: -12,
  zMaxOff: 40,
});

function buildGrid() {
  const dimX = 140;
  const dimY = 132;
  const dimZ = 112;
  const cx = 70;
  const cz = 56;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..135] = 132 vox = 6.60m, y: [0..123] = 124 vox = 6.20m, z: [4..107] = 104 vox = 5.20m
  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 107;
  const yMax = 123;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const basaltRaw = (x, y, z) => {
    const w = Math.sin(x * 0.14 + z * 0.15) * 0.5 + 0.5;
    const h = Math.sin(y * 0.22 - x * 0.08) * 0.5 + 0.5;
    const base = lerpColorHex(0x1f212a, 0x424654, w * 0.62 + h * 0.38);
    return Math.floor(y / 9) % 2 === 0 ? shadeColorHex(base, 0.94) : shadeColorHex(base, 1.05);
  };
  const basaltAshlarXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x353742,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x16181f,
    variation: 0.08,
    seed: 607,
  });
  const basaltXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x2c2e38,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x14161c,
    variation: 0.08,
    seed: 613,
  });
  const obsidianHorn = (x, y, z) => {
    const streak = Math.sin(x * 0.18 - y * 0.15 + z * 0.2) * 0.5 + 0.5;
    const glint = Math.cos(x * 0.12 + z * 0.14 + y * 0.24) > 0.7 ? 0.28 : 0;
    return lerpColorHex(0x120f1c, 0x423863, clamp(streak * 0.64 + glint, 0, 1));
  };
  const forgedIron = paint('metal', 0x22252e, { plane: 'xy', variance: 0.08 });
  const ironCharred = paint('metal', 0x3b3f4a, { plane: 'zy', variance: 0.08 });
  const brassTarnished = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.21 + z * 0.18) * 0.5 + 0.5;
    return lerpColorHex(0x7d5722, 0xdaa549, s * 0.72 + 0.2);
  };
  const ashSoil = paint('plaster', 0x2d2220, { plane: 'xz', variance: 0.12 });
  const boneAsh = (x, y, z) => lerpColorHex(0xb8a88f, 0xe4dac3, Math.sin(x * 0.24 + y * 0.19) * 0.5 + 0.5);
  const darkSlateTile = (x, y, z) => {
    const row = Math.floor(y / 4);
    const col = Math.floor((x + z + (row & 1) * 3) / 6);
    return lerpColorHex(0x28212b, 0x473540, hash2(col, row, 619));
  };
  const abyssEmber = (x, y, z, heat = 0.78) => {
    const n = Math.sin(x * 0.36 + y * 0.3 + z * 0.32) * 0.5 + 0.5;
    const t = clamp(heat * 0.65 + n * 0.42, 0, 1);
    if (t > 0.78) return 0xffe484;
    if (t > 0.5) return 0xff7b1f;
    if (t > 0.24) return 0xd92c10;
    return 0x87120c;
  };

  // ---------------------------------------------------------------------------
  // 1. Cinder Ash Talus Apron & Grounded Basalt Causeway (ZERO static magma!)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = Math.abs(dx) / 62;
      const nz = Math.abs(dz) / 48;
      const edge = Math.max(nx, nz, (nx + nz) * 0.68);
      const keepCardinal = (Math.abs(dx) >= 60 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 46 && Math.abs(dx) <= 7);
      if (!keepCardinal && edge > 1.03) continue;
      const isRoad = Math.abs(dx) <= 22 && dz >= 12;
      const isSoil = !isRoad && edge > 0.72 && hash2(x >> 2, z >> 2, 623) > 0.36;
      g.set(x, 0, z, isSoil ? ashSoil(x, 0, z) : basaltXZ(x, 0, z), isSoil ? 'soil' : 'stone');
      g.set(x, 1, z, isSoil ? ashSoil(x, 1, z) : basaltXZ(x, 1, z), isSoil ? 'soil' : 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltRaw, 'stone');

  // Raised scorched basalt threshold deck & stepped approach stair (floorY = 6 -> 0.35m)
  const floorY = 6;
  g.box(cx - 24, 2, cz - 28, cx + 24, floorY, cz + 24, basaltXZ, 'stone');
  for (let s = 0; s < 4; s += 1) {
    const z0 = cz + 25 + s * 6;
    const yTop = Math.max(2, floorY - s - 1);
    const hw = 20 + s * 2;
    g.box(cx - hw, 1, z0, cx + hw, yTop, Math.min(zMax - 2, z0 + 5), basaltAshlarXY, 'ashlar');
    // Subtle forged-iron step edge binding
    g.box(cx - hw, yTop, z0 + 4, cx + hw, yTop, z0 + 5, forgedIron, 'forged_metal');
    // Subtle glowing amber rune fissure crack bisecting stair flank!
    g.box(cx - hw + 2, yTop, z0 + 2, cx - hw + 4, yTop, z0 + 3, abyssEmber, 'emissive_rune');
    g.box(cx + hw - 4, yTop, z0 + 2, cx + hw - 2, yTop, z0 + 3, abyssEmber, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 2. Jagged Hexagonal Columnar-Basalt Volcanic Crater Mouth (y = 2..100)
  // ---------------------------------------------------------------------------
  // Core basalt mountain backing around the recessed maw
  for (let z = zMin + 4; z <= cz + 14; z += 1) {
    for (let x = xMin + 6; x <= xMax - 6; x += 1) {
      const dx = x - cx;
      const dz = z - (cz - 14);
      const radial = Math.hypot(dx / 55, dz / 35);
      if (radial > 1.04) continue;
      const topH = Math.round(92 * Math.pow(clamp(1 - radial * 0.72, 0, 1), 0.78) + Math.sin(dx * 0.17) * 4 + Math.cos(dz * 0.16) * 3);
      if (topH < 4) continue;
      for (let y = 2; y <= topH; y += 1) {
        g.set(x, y, z, basaltRaw(x, y, z), 'stone');
      }
    }
  }
  // Dramatic sweeping clusters of hexagonal columnar-basalt organ pipes framing flanks & rear spine!
  const columns = [
    // Tall flank shoulders framing portal jaw
    [-34, 8, 86, 8.2, 0.16, -0.08], [34, 8, 88, 8.2, -0.16, -0.08],
    [-44, 4, 72, 7.6, 0.2, -0.1], [44, 4, 70, 7.6, -0.2, -0.1],
    [-52, -4, 54, 7.0, 0.18, 0.06], [52, -4, 56, 7.0, -0.18, 0.06],
    [-48, 18, 46, 6.2, 0.15, -0.12], [48, 18, 44, 6.2, -0.15, -0.12],
    // Rear volcanic crown organ-pipe ridge (-Z)
    [0, -34, 98, 9.0, 0.04, 0.2],
    [-16, -32, 92, 8.2, 0.12, 0.18], [16, -32, 90, 8.2, -0.12, 0.18],
    [-32, -26, 82, 7.6, 0.14, 0.15], [32, -26, 80, 7.6, -0.14, 0.15],
    [-46, -20, 62, 7.0, 0.16, 0.12], [46, -20, 60, 7.0, -0.16, 0.12],
    // Low aggressive basal fang teeth hugging approach sides
    [-56, 12, 26, 5.8, 0.22, -0.1], [56, 12, 28, 5.8, -0.22, -0.1],
    [-32, 28, 22, 5.4, 0.15, -0.15], [32, 28, 20, 5.4, -0.15, -0.15],
  ];
  for (const [ox, oz, h, r, tx, tz] of columns) {
    drawHexBasaltColumn(g, cx + ox, cz + oz, 1, h, r, basaltRaw, 'stone', tx, tz);
  }
  // Rear iron fortification bracing truss + glowing fissure vent crack on -Z spine
  g.box(cx - 18, 18, zMin + 7, cx + 18, 24, zMin + 12, forgedIron, 'forged_metal');
  g.box(cx - 14, 52, zMin + 10, cx + 14, 57, zMin + 15, forgedIron, 'forged_metal');
  drawLine6(g, cx - 14, 22, zMin + 9, cx + 12, 54, zMin + 12, ironCharred, 'iron', 1.2);
  drawLine6(g, cx + 14, 22, zMin + 9, cx - 12, 54, zMin + 12, ironCharred, 'iron', 1.2);
  g.box(cx - 3, 18, zMin + 6, cx + 3, 66, zMin + 9, (x, y, z) => abyssEmber(x, y, z, 0.85), 'emissive_rune');
  g.box(cx - 1, 20, zMin + 5, cx + 1, 64, zMin + 6, forgedIron, 'forged_metal');
  // Sloped volcanic slate armor plates + jagged obsidian dorsal crest fins breaking up roof silhouette
  for (let i = 0; i < 6; i += 1) {
    g.box(cx - 28 + i * 2, 74 + i * 3, cz - 26 + i, cx + 28 - i * 2, 77 + i * 3, cz + 14 - i, darkSlateTile, 'tile');
  }
  for (const [fx, fz, fh] of [[-12, -16, 106], [0, -14, 114], [12, -16, 104], [-20, -6, 98], [20, -6, 96]]) {
    drawPolylineTapered6(g, [[cx + fx, 82, cz + fz], [cx + fx, fh - 4, cz + fz - 4], [cx + fx, fh, cz + fz - 7]], [3.4, 2.5, 1.6], obsidianHorn, 'glaze');
  }
  // Low craggy stepped basalt toes anchoring the rear (-Z) cliff base visually
  for (const [ox, oz, h, r] of [[-26, -40, 22, 6.2], [-12, -43, 18, 5.5], [12, -43, 19, 5.5], [26, -40, 23, 6.2]]) {
    drawHexBasaltColumn(g, cx + ox, cz + oz, 1, h, r, basaltRaw, 'stone', 0.08, -0.14);
  }

  // ---------------------------------------------------------------------------
  // 3. Colossal Sweeping Obsidian Horns (glaze, rising to exact y = 123 = 6.20m!)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const mainHorn = [
      [cx + sx * 24, 54, cz + 14],
      [cx + sx * 42, 68, cz + 18],
      [cx + sx * 50, 88, cz + 14],
      [cx + sx * 42, 108, cz + 8],
      [cx + sx * 26, yMax - 2, cz + 4], // ends solidly >= 2 vox thick at y = 123!
    ];
    drawPolylineTapered6(g, mainHorn, [5.8, 4.8, 3.8, 2.8, 2.1], obsidianHorn, 'glaze');
    // Secondary lower sweeping jaw tusk horn curving forward beside portal
    const cheekHorn = [
      [cx + sx * 26, 20, cz + 16],
      [cx + sx * 38, 32, cz + 26],
      [cx + sx * 35, 48, cz + 30],
    ];
    drawPolylineTapered6(g, cheekHorn, [3.8, 2.8, 1.8], obsidianHorn, 'glaze');
    // Forged-iron collar cuffs & brass rivets binding horns to basalt cheeks
    g.ellipsoid(cx + sx * 36, 62, cz + 16, 6.2, 3.0, 6.2, forgedIron, 'forged_metal');
    g.ellipsoid(cx + sx * 36, 64, cz + 16, 6.4, 1.3, 6.4, brassTarnished, 'brass');
    g.ellipsoid(cx + sx * 47, 86, cz + 15, 4.6, 2.2, 4.6, forgedIron, 'forged_metal');
    g.ellipsoid(cx + sx * 47, 87, cz + 15, 4.8, 1.0, 4.8, brassTarnished, 'brass');
    // Clamp upper obsidian horn tip cleanly to exact yMax = 123 (6.20m)
    g.box(cx + sx * 24, yMax - 3, cz + 2, cx + sx * 28, yMax, cz + 6, obsidianHorn, 'glaze');
  }
  g.clearBox(0, yMax + 1, 0, dimX - 1, dimY - 1, dimZ - 1);

  // ---------------------------------------------------------------------------
  // 4. Recessed Spiked Iron Fissure Archway (Clear 1.50m W x 2.50m H!)
  // ---------------------------------------------------------------------------
  const portalZ = cz + 18;
  // Build thick jagged basalt & forged-iron portal jamb piers flanking 30-vox opening
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? cx - 26 : cx + 15;
    const x1 = sx < 0 ? cx - 16 : cx + 25;
    g.box(x0, floorY + 1, cz - 14, x1, 66, portalZ + 4, basaltAshlarXY, 'ashlar');
    g.box(sx < 0 ? cx - 21 : cx + 15, floorY + 1, portalZ - 4, sx < 0 ? cx - 16 : cx + 20, 64, portalZ + 7, forgedIron, 'forged_metal');
    // Horizontal brass rivet collars up each iron jamb
    for (const by of [18, 34, 50, 62]) {
      g.box(x0 - 1, by, portalZ - 2, x1 + 1, by + 2, portalZ + 8, brassTarnished, 'brass');
    }
    // Glowing recessed vertical rune veins down the jamb faces!
    for (let ry = 12; ry <= 58; ry += 1) {
      if (ry % 6 < 4) {
        g.box(cx + sx * 23, ry, portalZ + 4, cx + sx * 24, ry, portalZ + 5, abyssEmber, 'emissive_rune');
      }
    }
    // Lower iron chain shackle anchor ring on outer pier
    g.box(cx + sx * 24, 24, portalZ + 6, cx + sx * 28, 28, portalZ + 10, ironCharred, 'iron');
    g.box(cx + sx * 25, 25, portalZ + 7, cx + sx * 27, 27, portalZ + 9, brassTarnished, 'brass');
  }

  // Heavy spiked pointed iron fissure arch hood (strictly ABOVE y = 56 clear height!)
  for (let dx = -24; dx <= 24; dx += 1) {
    const s = clamp(Math.abs(dx) / 24, 0, 1);
    const botY = Math.round(57 + (1 - s * 0.65) * 10);
    g.box(cx + dx, botY, cz - 10, cx + dx, botY + 10, portalZ + 7, forgedIron, 'forged_metal');
    // Upper serrated obsidian-and-iron ridge spikes
    if (Math.abs(dx) % 5 === 0) {
      g.box(cx + dx - 1, botY + 10, portalZ + 2, cx + dx + 1, botY + 16, portalZ + 6, obsidianHorn, 'glaze');
    }
  }
  // Menacing downward forged-iron archway fang teeth welded solidly UP into hood (stop cleanly at y = 57!)
  for (let dx = -14; dx <= 12; dx += 4) {
    const s = clamp(Math.abs(dx) / 24, 0, 1);
    const hoodBot = Math.round(57 + (1 - s * 0.65) * 10);
    g.box(cx + dx, 57, portalZ + 2, cx + dx + 1, hoodBot + 6, portalZ + 5, ironCharred, 'iron');
    if (dx === -2 || dx === 2) {
      g.set(cx + dx, 57, portalZ + 5, 0xffaa30, 'emissive_rune');
    }
  }

  // Scorched bone skull keystone crest blazing with amber-crimson eyes at crown!
  g.box(cx - 6, 68, portalZ + 4, cx + 6, 79, portalZ + 10, forgedIron, 'forged_metal');
  drawSkullCrestZ(g, cx, 73, portalZ + 11, 1, boneAsh, ironCharred, abyssEmber, 'plaster');
  g.box(cx - 2, 73, portalZ + 11, cx - 2, 74, portalZ + 11, 0xffb838, 'emissive_rune');
  g.box(cx + 2, 73, portalZ + 11, cx + 2, 74, portalZ + 11, 0xffb838, 'emissive_rune');

  // Clear honest unobstructed walkthrough doorway: x in [cx-15..cx+14] (30 vox = 1.50m!), y in [7..56] (2.50m!)
  g.clearBox(cx - 15, floorY + 1, cz - 14, cx + 14, 56, zMax - 1);
  // Dark vaulted fissure hall lining & rear black wall with glowing hairline rune seam
  g.box(cx - 17, 2, cz - 24, cx + 16, 59, cz - 15, obsidianHorn, 'glaze');
  g.box(cx - 17, 2, cz - 18, cx + 16, floorY, portalZ + 6, basaltXZ, 'stone');
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 15, floorY + 1, cz - 10, cx + sx * 15, floorY + 2, portalZ, (x, y, z) => abyssEmber(x, y, z, 0.9), 'emissive_rune');
  }
  // Faint ember-glowing vertical rift crack on deep dark back wall beckoning player inside
  g.box(cx - 1, 12, cz - 15, cx, 46, cz - 14, (x, y, z) => abyssEmber(x, y, z, 0.92), 'emissive_rune');
  // Re-clear exact doorway corridor guarantee
  g.clearBox(cx - 15, floorY + 1, cz - 12, cx + 14, 56, zMax - 1);

  // ---------------------------------------------------------------------------
  // 5. Heavy 2-Vox Forged Iron Catenary Chains (Highlighted Steel Links, Anchored Both Ends!)
  // ---------------------------------------------------------------------------
  const chainSteelHi = paint('metal', 0x737988, { plane: 'xy', variance: 0.08 });
  const chainIronDark = paint('metal', 0x353944, { plane: 'xy', variance: 0.08 });
  for (const sx of [-1, 1]) {
    // Upper outer catenary chain: horn collar cuff -> cheek pier shackle (proud in +Z for bold readability!)
    drawCatenaryChain(
      g,
      [cx + sx * 44, 83, cz + 17],
      [cx + sx * 26, 26, portalZ + 10],
      11,
      chainIronDark,
      chainSteelHi
    );
    // Secondary taut chain: cheek horn base -> lower flank iron ring post
    drawCatenaryChain(
      g,
      [cx + sx * 36, 46, cz + 29],
      [cx + sx * 44, 16, cz + 34],
      6,
      chainIronDark,
      chainSteelHi
    );
  }

  // ---------------------------------------------------------------------------
  // 6. Four Blazing Amber-Crimson Ritual Braziers (ZERO static magma!)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    // Twin colossal forecourt ritual braziers flanking the stepped approach
    const bx = cx + sx * 38;
    const bz = cz + 36;
    g.box(bx - 6, 0, bz - 6, bx + 6, 4, bz + 6, basaltAshlarXY, 'ashlar');
    g.box(bx - 5, 5, bz - 5, bx + 5, 10, bz + 5, basaltRaw, 'stone');
    drawRitualBrazier(g, bx, 11, bz, 4, ironCharred, forgedIron, brassTarnished, abyssEmber, {
      plinthH: 6,
      addCage: true,
    });
    // Ground iron ring anchor tie-in for cheek horn chains
    g.box(cx + sx * 42, 0, cz + 32, cx + sx * 46, 17, cz + 36, forgedIron, 'forged_metal');

    // Upper elevated cheek brazier sconces sitting cleanly atop basalt shoulders
    const ubx = cx + sx * 44;
    const ubz = cz + 4;
    drawRitualBrazier(g, ubx, 70, ubz, 3, ironCharred, forgedIron, brassTarnished, abyssEmber, {
      plinthH: 3,
      addCage: false,
    });
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_stairs`,
      minX: -1.15,
      maxX: 1.15,
      minZ: 1.25,
      maxZ: 2.45,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_maw_threshold`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.15,
      maxZ: 1.25,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_fissure_interior`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -0.7,
      maxZ: 0.15,
      topY: 0.35,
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
  return finishPortalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '火山深渊巨口黑曜门',
  nameEn: 'Volcanic Abyssal Gate Maw',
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
