/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/mon_copperanvil_first_runesmith_colossus.js
 * Copperanvil First Runesmith Colossus (`terracotta_canyon`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 9.40m H x 6.60m D -> 136 x 188 x 132 vox):
 * - Riveted dark-basalt stepped dwarven forge-plinth ziggurat with red terracotta-tile key-fret
 *   borders, ochre canyon sand pockets, glazed obsidian trim bands, and glowing amber corner braziers
 * - Recessed glowing amber rune inscription panels (`emissive_rune`, zero static `magma`!)
 * - Broad-shouldered carved-granite and bronze ancient dwarven master-smith with embossed
 *   leather forge-apron (`fur`), horned bronze pauldrons, winged brow-crown, braided clasped beard
 * - Giant bronze anvil resting on an iron-banded basalt stump, engraved with glowing amber runes,
 *   receiving a raised runic granite-and-bronze war-hammer swung overhead
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBezierTube6,
  drawBrazierPedestal,
  drawCapsule6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonumentHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './monument_helpers.js';

export const entryId = 'mon_copperanvil_first_runesmith_colossus';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'tile',
  'timber',
  'brass',
  'forged_metal',
  'iron',
  'fur',
  'glaze',
  'emissive_rune',
]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `${entryId}_lower_basalt_step`,
    kind: 'forge_terrace',
    walkable: true,
    topY: 0.3,
    bottomY: 0.0,
    minX: -3.3,
    maxX: 3.3,
    minZ: -3.2,
    maxZ: 3.2,
  }),
  Object.freeze({
    id: `${entryId}_mid_basalt_step`,
    kind: 'forge_terrace',
    walkable: true,
    topY: 0.6,
    bottomY: 0.3,
    minX: -2.7,
    maxX: 2.7,
    minZ: -2.6,
    maxZ: 2.6,
  }),
  Object.freeze({
    id: `${entryId}_upper_forge_court`,
    kind: 'plaza_deck',
    walkable: true,
    topY: 0.9,
    bottomY: 0.6,
    minX: -2.15,
    maxX: 2.15,
    minZ: -2.05,
    maxZ: 2.05,
  }),
]);

export const fluidContainers = Object.freeze([]);

function drawRunePanelZ(g, cx, y0, y1, wallZ, dirZ, halfW, brassFn, stoneFn, glowFn) {
  const fz = wallZ + dirZ;
  fillBox(g, cx - halfW - 2, y0 - 2, wallZ, cx + halfW + 2, y1 + 2, fz, brassFn, 'brass');
  fillBox(g, cx - halfW, y0, wallZ, cx + halfW, y1, fz, stoneFn, 'stone');
  // Bold geometric dwarven anvil-and-chevron runes (2-vox wide for LOD1 survival!)
  const midY = Math.round((y0 + y1) * 0.5);
  fillBox(g, cx - halfW + 2, y1 - 3, fz, cx + halfW - 2, y1 - 2, fz + dirZ, glowFn, 'emissive_rune');
  fillBox(g, cx - halfW + 2, y0 + 2, fz, cx + halfW - 2, y0 + 3, fz + dirZ, glowFn, 'emissive_rune');
  // Central glowing anvil sigil
  fillBox(g, cx - 5, midY + 1, fz, cx + 5, midY + 2, fz + dirZ, glowFn, 'emissive_rune');
  fillBox(g, cx - 2, midY - 3, fz, cx + 2, midY + 1, fz + dirZ, glowFn, 'emissive_rune');
  fillBox(g, cx - 4, midY - 4, fz, cx + 4, midY - 3, fz + dirZ, glowFn, 'emissive_rune');
  // Side diamond brackets
  for (const s of [-1, 1]) {
    const dx = cx + s * (halfW - 4);
    fillBox(g, dx - 1, midY - 2, fz, dx + 1, midY + 2, fz + dirZ, glowFn, 'emissive_rune');
  }
}

function drawRunePanelX(g, cz, y0, y1, wallX, dirX, halfW, brassFn, stoneFn, glowFn) {
  const fx = wallX + dirX;
  fillBox(g, wallX, y0 - 2, cz - halfW - 2, fx, y1 + 2, cz + halfW + 2, brassFn, 'brass');
  fillBox(g, wallX, y0, cz - halfW, fx, y1, cz + halfW, stoneFn, 'stone');
  const midY = Math.round((y0 + y1) * 0.5);
  fillBox(g, fx, y1 - 3, cz - halfW + 2, fx + dirX, y1 - 2, cz + halfW - 2, glowFn, 'emissive_rune');
  fillBox(g, fx, y0 + 2, cz - halfW + 2, fx + dirX, y0 + 3, cz + halfW - 2, glowFn, 'emissive_rune');
  fillBox(g, fx, midY - 1, cz - 5, fx + dirX, midY + 2, cz + 5, glowFn, 'emissive_rune');
  fillBox(g, fx, midY - 4, cz - 2, fx + dirX, midY + 1, cz + 2, glowFn, 'emissive_rune');
}

function buildGrid() {
  const dimX = 144;
  const dimY = 196;
  const dimZ = 144;
  const cx = 71.5;
  const cz = 71.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dwarven basalt, carved grey granite, burnished bronze, terracotta & glowing amber runes (zero magma!)
  const basaltDark = paint('ashlar', 0x3b3d44, { plane: 'xz', courseH: 4, blockW: 12, blockD: 12, variance: 0.08 });
  const basaltWall = paint('ashlar', 0x45474f, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.08 });
  const graniteBody = paint('ashlar', 0x7e838c, { variance: 0.08 });
  const graniteLight = paint('ashlar', 0x9aa0aa, { variance: 0.07 });
  const terracottaTile = paint('tile', 0xa84b34, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.08 });
  const canyonSand = makeToneNoise(0xc78958, 0xdca06c, 53, 2);
  const bronzeRich = paint('metal', 0xc98734, { variance: 0.08 });
  const bronzeBright = paint('metal', 0xe6b458, { variance: 0.06 });
  const forgedSteel = paint('metal', 0x383e48, { variance: 0.07 });
  const darkIron = paint('metal', 0x262a31, { variance: 0.06 });
  const leatherApron = paint('fur', 0x6b3c22, { variance: 0.08 });
  const oakHaft = paint('timber', 0x5c3822, { plane: 'xy', variance: 0.07 });
  const cobaltGlaze = paint('glaze', 0x21586e, { variance: 0.07 });
  const amberRune = (x, y, z) => lerpColorHex(0xff7f1a, 0xffe066, Math.min(1, 0.35 + ((y % 6) / 5) * 0.4 + hash3(x, y, z, 17) * 0.25));

  // Helper for chamfered square prism
  const fillBeveledBox = (x0, x1, z0, z1, y0, y1, chamfer, colFn, matKey) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dCorner = Math.min(
            (x - x0) + (z - z0),
            (x1 - x) + (z - z0),
            (x - x0) + (z1 - z),
            (x1 - x) + (z1 - z)
          );
          if (dCorner < chamfer) continue;
          g.set(x, y, z, colFn(x, y, z), matKey);
        }
      }
    }
  };

  // =========================================================================
  // 1. Riveted Basalt Stepped Forge-Plinth Ziggurat (y = 0..17)
  // =========================================================================
  // Step 1 (y = 0..5) covering x: 4..139 (6.80m), z: 6..137 (6.60m)
  fillBeveledBox(4, 139, 6, 137, 0, 5, 16, (x, y, z) => tintHeight(basaltDark(x, y, z), y, 0, 5, 0.85, 1.02), 'stone');
  // Red terracotta-tile geometric key-fret border inlay around Step 1 deck
  for (let z = 10; z <= 133; z += 1) {
    for (let x = 8; x <= 135; x += 1) {
      const edgeX = x <= 13 || x >= 130;
      const edgeZ = z <= 15 || z >= 128;
      if ((edgeX || edgeZ) && Math.min((x - 4) + (z - 6), (139 - x) + (z - 6), (x - 4) + (137 - z), (139 - x) + (137 - z)) >= 20) {
        g.set(x, 5, z, terracottaTile(x, 5, z), 'tile');
      }
    }
  }
  // Ochre canyon sand drift pockets at chamfered terrace bases
  for (const [sx, sz] of [[18, 22], [125, 22], [18, 121], [125, 121]]) {
    fillEllipsoid(g, sx, 6, sz, 6.0, 1.4, 5.2, canyonSand, 'sand');
  }

  // Step 2 (y = 6..11)
  fillBeveledBox(16, 127, 18, 125, 6, 11, 14, (x, y, z) => tintHeight(basaltWall(x, y, z), y, 6, 11, 0.88, 1.04), 'stone');
  fillBeveledBox(18, 125, 20, 123, 11, 11, 13, (x, y, z) => {
    const edge = x <= 21 || x >= 122 || z <= 23 || z >= 120;
    return edge ? bronzeRich(x, y, z) : basaltDark(x, y, z);
  }, 'stone');
  // Explicit bronze trim ring around Step 2
  fillBox(g, 20, 11, 19, 123, 11, 20, bronzeRich, 'brass');
  fillBox(g, 20, 11, 123, 123, 11, 124, bronzeRich, 'brass');
  fillBox(g, 17, 11, 22, 18, 11, 121, bronzeRich, 'brass');
  fillBox(g, 125, 11, 22, 126, 11, 121, bronzeRich, 'brass');

  // Step 3 (y = 12..17)
  fillBeveledBox(28, 115, 30, 113, 12, 17, 12, (x, y, z) => tintHeight(basaltDark(x, y, z), y, 12, 17, 0.9, 1.05), 'stone');
  // Turquoise-obsidian ceramic glaze frieze inset on Step 3 riser
  fillBox(g, 38, 14, 113, 105, 15, 114, cobaltGlaze, 'glaze');
  fillBox(g, 38, 14, 29, 105, 15, 30, cobaltGlaze, 'glaze');
  fillBox(g, 27, 14, 40, 28, 15, 103, cobaltGlaze, 'glaze');
  fillBox(g, 115, 14, 40, 116, 15, 103, cobaltGlaze, 'glaze');

  // Recessed grand front ceremonial stairs (+Z)
  fillBox(g, 54, 0, 125, 89, 5, 137, basaltDark, 'stone');
  fillBox(g, 56, 6, 114, 87, 11, 127, basaltDark, 'stone');
  fillBox(g, 58, 12, 104, 85, 17, 116, basaltDark, 'stone');

  // Exact even-odd aligned footprint pins guaranteeing 0.00% drift & minY === 0
  pinFootprintBounds(g, 4, 139, 6, 137, cx, cz, basaltDark, 'stone');

  // Four monumental squat corner forge braziers (glowing amber `emissive_rune`, zero magma!)
  for (const [bx, bz] of [[34, 110], [109, 110], [34, 34], [109, 34]]) {
    drawBrazierPedestal(g, bx, 6, bz, 19, basaltWall, bronzeRich, forgedSteel, amberRune, 'stone');
  }

  // =========================================================================
  // 2. Massive Riveted Basalt Forge-Pedestal & Glowing Rune Panels (y = 18..67)
  // =========================================================================
  fillBox(g, 42, 18, 42, 101, 24, 101, basaltDark, 'stone');
  fillBox(g, 43, 25, 43, 100, 26, 100, bronzeRich, 'brass');
  fillBox(g, 45, 27, 45, 98, 56, 98, (x, y, z) => tintHeight(basaltWall(x, y, z), y, 27, 56, 0.88, 1.04), 'stone');

  // Heavy riveted corner forged-metal buttresses + protruding iron bolts
  for (const [bx0, bx1] of [[43, 47], [96, 100]]) {
    for (const [bz0, bz1] of [[43, 47], [96, 100]]) {
      fillBox(g, bx0, 25, bz0, bx1, 57, bz1, forgedSteel, 'forged_metal');
      for (let ry = 29; ry <= 54; ry += 6) {
        const rx = bx0 < cx ? bx0 - 1 : bx1 + 1;
        const rz = bz0 < cz ? bz0 - 1 : bz1 + 1;
        fillBox(g, rx, ry, bz0 + 1, rx, ry + 1, bz1 - 1, darkIron, 'iron');
        fillBox(g, bx0 + 1, ry, rz, bx1 - 1, ry + 1, rz, darkIron, 'iron');
      }
    }
  }

  // Four glowing amber dwarven rune panels on pedestal faces
  drawRunePanelZ(g, 71, 32, 51, 98, 1, 13, bronzeRich, basaltDark, amberRune);
  drawRunePanelZ(g, 71, 32, 51, 45, -1, 13, bronzeRich, basaltDark, amberRune);
  drawRunePanelX(g, 71, 32, 51, 98, 1, 13, bronzeRich, basaltDark, amberRune);
  drawRunePanelX(g, 71, 32, 51, 45, -1, 13, bronzeRich, basaltDark, amberRune);

  // Heavy stepped anvil-style pedestal cornice (y = 57..67)
  fillBox(g, 43, 57, 43, 100, 59, 100, cobaltGlaze, 'glaze');
  for (let x = 44; x <= 98; x += 5) {
    fillBox(g, x, 60, 42, x + 2, 61, 101, bronzeRich, 'brass');
  }
  fillBox(g, 40, 62, 40, 103, 64, 103, basaltWall, 'stone');
  fillBox(g, 41, 65, 41, 102, 67, 102, basaltDark, 'stone');
  fillBox(g, 42, 66, 42, 101, 66, 101, bronzeBright, 'brass');

  // =========================================================================
  // 3. Giant Bronze Anvil & Glowing Ingot on Basalt Stump (y = 68..106)
  // =========================================================================
  // Positioned forward-right of center so the runesmith strikes it dramatically
  const anX = 72;
  const anZ = 87;
  // Iron-banded carved basalt anvil stump
  fillCylinder(g, anX, anZ, 68, 82, 11.5, basaltDark, 'stone');
  fillCylinder(g, anX, anZ, 71, 72, 12.2, darkIron, 'iron', 10.5);
  fillCylinder(g, anX, anZ, 78, 79, 12.2, darkIron, 'iron', 10.5);
  // Giant sculpted bronze anvil body
  fillBox(g, anX - 10, 83, anZ - 8, anX + 10, 86, anZ + 8, bronzeRich, 'brass'); // wide splayed feet
  fillBox(g, anX - 6, 87, anZ - 5, anX + 6, 94, anZ + 5, bronzeRich, 'brass'); // pinched waist
  fillBox(g, anX - 11, 95, anZ - 6, anX + 10, 102, anZ + 6, bronzeBright, 'brass'); // thick flat body & heel
  // Sweeping conical bronze anvil horn extending along +X
  drawCapsule6(g, [anX + 9, 99, anZ], [anX + 21, 99, anZ], 4.2, 1.4, bronzeBright, 'brass', 0.9, 1.0);
  // Glowing amber rune inscriptions etched along front & rear flanks of the giant bronze anvil!
  for (let x = anX - 8; x <= anX + 6; x += 4) {
    fillBox(g, x, 97, anZ + 6, x + 1, 99, anZ + 7, amberRune, 'emissive_rune');
    fillBox(g, x, 97, anZ - 7, x + 1, 99, anZ - 6, amberRune, 'emissive_rune');
  }
  // White-hot glowing forged rune-ingot resting squarely on the anvil face + dark hardy hole
  fillBox(g, anX - 9, 102, anZ - 2, anX - 7, 102, anZ + 1, darkIron, 'iron');
  fillBox(g, anX - 5, 103, anZ - 2, anX + 4, 104, anZ + 2, (x, y, z) => lerpColorHex(0xff5e12, 0xffe46b, Math.abs(x - anX) <= 2 ? 0.9 : 0.35), 'emissive_rune');

  // =========================================================================
  // 4. Broad-Shouldered Carved-Granite & Bronze First Runesmith (y = 68..187)
  // =========================================================================
  const smZ = 60;
  // Massive wide planted granite & bronze sabatons
  for (const side of [-1, 1]) {
    const fx = Math.round(cx + side * 12);
    const fz = smZ + (side > 0 ? 4 : -2);
    fillBox(g, fx - 5, 68, fz - 6, fx + 5, 73, fz + 8, forgedSteel, 'forged_metal');
    fillBox(g, fx - 4, 74, fz - 5, fx + 4, 75, fz + 6, bronzeRich, 'brass');
    // Pillar-strong muscular legs & bronze knee-plates
    drawCapsule6(g, [fx, 74, fz], [cx + side * 10, 96, smZ], 6.4, 7.2, graniteBody, 'ashlar');
    fillEllipsoid(g, cx + side * 10.5, 86, smZ + 5.8, 4.2, 4.2, 2.5, bronzeBright, 'brass');
  }
  // Pelvis & wide embossed leather smithing apron (`fur`) hanging solidly down to y = 78
  fillBox(g, 56, 95, 51, 87, 104, 69, graniteBody, 'ashlar');
  fillBox(g, 57, 102, 50, 86, 106, 70, bronzeRich, 'brass'); // wide belt
  fillBox(g, 66, 101, 69, 77, 107, 72, bronzeBright, 'brass'); // ornate anvil belt buckle
  for (let y = 78; y <= 101; y += 1) {
    const t = (101 - y) / 23;
    const hw = Math.round(10 + t * 3.5);
    const zFront = Math.round(70 + t * 4.5);
    fillBox(g, Math.round(cx - hw), y, zFront - 3, Math.round(cx + hw), y, zFront, (x, yy, z) => {
      const isTrim = Math.abs(x - cx) >= hw - 1 || yy <= 80;
      return isTrim ? bronzeRich(x, yy, z) : leatherApron(x, yy, z);
    }, 'fur');
    // Bronze rivets along apron edges
    if (y % 5 === 0) {
      g.set(Math.round(cx - hw + 1), y, zFront + 1, bronzeBright(cx, y, zFront), 'brass');
      g.set(Math.round(cx + hw - 1), y, zFront + 1, bronzeBright(cx, y, zFront), 'brass');
    }
  }
  // Weld leather apron rear solidly into knees/legs
  fillBox(g, 61, 79, 63, 82, 95, 70, leatherApron, 'fur');

  // Imposing dwarven carved-granite barrel chest & bronze harness
  fillEllipsoid(g, cx, 122, smZ, 19.5, 16.5, 12.8, graniteBody, 'ashlar');
  fillEllipsoid(g, cx, 126, smZ + 3, 18.0, 12.0, 10.5, graniteLight, 'ashlar');
  // Crossed bronze chest harness straps & glowing center hearth-medallion
  drawLine6(g, cx - 15, 136, smZ + 9, cx + 12, 105, smZ + 11, bronzeRich, 'brass', 2.0);
  drawLine6(g, cx + 15, 136, smZ + 9, cx - 12, 105, smZ + 11, bronzeRich, 'brass', 2.0);
  fillEllipsoid(g, cx, 126, smZ + 13.0, 4.2, 4.2, 1.8, bronzeBright, 'brass');
  fillEllipsoid(g, cx, 126, smZ + 14.0, 2.2, 2.2, 1.2, amberRune, 'emissive_rune');

  // Carved granite back mantle & monumental gear-and-anvil emblem (`-Z` museum detail!)
  fillBox(g, 55, 92, 47, 88, 134, 52, basaltWall, 'stone');
  for (let deg = 0; deg < 360; deg += 12) {
    const rad = (deg * Math.PI) / 180;
    const gx = Math.round(cx + Math.cos(rad) * 10);
    const gy = Math.round(118 + Math.sin(rad) * 10);
    fillBox(g, gx - 1, gy - 1, 45, gx + 1, gy + 1, 47, bronzeRich, 'brass');
  }
  fillBox(g, 66, 115, 45, 77, 122, 47, bronzeBright, 'brass');

  // Massive faceted horned bronze pauldrons on both broad shoulders
  for (const side of [-1, 1]) {
    fillEllipsoid(g, cx + side * 22.5, 131, smZ + 1, 8.2, 7.6, 8.2, bronzeRich, 'brass');
    fillEllipsoid(g, cx + side * 25.5, 128, smZ + 1, 5.4, 5.0, 6.2, forgedSteel, 'forged_metal');
    drawCapsule6(g, [cx + side * 25, 136, smZ + 1], [cx + side * 31, 144, smZ + 3], 2.5, 1.2, bronzeBright, 'brass');
  }

  // Monumental sculpted dwarven granite head, glowing eyes & winged craftsman brow-crown
  fillCylinder(g, cx, smZ + 2, 136, 141, 8.8, graniteBody, 'ashlar'); // thick heroic neck
  fillEllipsoid(g, cx, 149, smZ + 3, 9.8, 10.6, 9.4, graniteLight, 'ashlar');
  // Stern protruding granite brow ridge & nose
  fillBox(g, 64, 151, smZ + 10, 79, 154, smZ + 13, graniteBody, 'ashlar');
  fillBox(g, 69, 145, smZ + 11, 74, 152, smZ + 15, graniteLight, 'ashlar');
  // Deep glowing amber eyes (`emissive_rune`, 2-vox wide for LOD1!)
  fillBox(g, 65, 148, smZ + 11, 67, 150, smZ + 13, amberRune, 'emissive_rune');
  fillBox(g, 76, 148, smZ + 11, 78, 150, smZ + 13, amberRune, 'emissive_rune');
  // Bronze winged craftsman helm-crown
  fillCylinder(g, cx, smZ + 3, 154, 158, 10.4, bronzeRich, 'brass', 7.2);
  fillBox(g, 68, 155, smZ + 12, 75, 162, smZ + 14, bronzeBright, 'brass');
  fillBox(g, 70, 157, smZ + 13, 73, 160, smZ + 15, amberRune, 'emissive_rune');
  for (const side of [-1, 1]) {
    drawBezierTube6(g, [cx + side * 9.5, 156, smZ + 2], [cx + side * 14.5, 160, smZ - 1], [cx + side * 16.5, 166, smZ - 4], [cx + side * 13.5, 170, smZ - 6], 2.2, 1.2, bronzeBright, 'brass', 12);
  }

  // Epic cascading three-braid sculpted beard with crisp shadowed clefts & proud bronze clasps!
  // Carved mustache sweeping beneath the nose
  drawCapsule6(g, [cx - 1.5, 144, smZ + 13], [cx - 8.5, 140, smZ + 12], 2.1, 1.5, graniteLight, 'ashlar');
  drawCapsule6(g, [cx + 1.5, 144, smZ + 13], [cx + 8.5, 140, smZ + 12], 2.1, 1.5, graniteLight, 'ashlar');
  // Recessed dark basalt backing behind braids so 3-braid separation reads vividly
  fillBox(g, 63, 102, smZ + 8, 80, 141, smZ + 11, basaltDark, 'stone');
  for (const [ox, len, rStart] of [[-7.2, 38, 3.3], [0, 48, 4.2], [7.2, 38, 3.3]]) {
    drawBezierTube6(
      g,
      [cx + ox, 142, smZ + 11.5],
      [cx + ox * 1.05, 129, smZ + 15.0],
      [cx + ox * 0.92, 114, smZ + 15.5],
      [cx + ox * 0.72, 144 - len, smZ + 13.5],
      rStart,
      2.1,
      (x, y, z) => (y % 4 === 0 ? graniteBody(x, y, z) : graniteLight(x, y, z)),
      'ashlar',
      18
    );
    // Proud gleaming bronze beard-clasps wrapping braids
    for (const cy of [130, 115]) {
      if (cy >= 144 - len + 3) {
        fillEllipsoid(g, cx + ox, cy, smZ + 15.2, rStart + 0.6, 2.1, 3.6, bronzeBright, 'brass');
      }
    }
  }

  // Left arm braced forward holding giant iron tongs steadying the glowing hot ingot!
  const lSh = [cx - 21, 129, smZ + 2];
  const lEl = [cx - 24, 114, smZ + 14];
  const lWr = [anX - 16, 108, anZ - 6];
  drawCapsule6(g, lSh, lEl, 6.2, 5.2, graniteBody, 'ashlar');
  drawCapsule6(g, lEl, lWr, 5.2, 4.6, leatherApron, 'fur');
  fillEllipsoid(g, lWr[0], lWr[1], lWr[2], 4.2, 3.8, 4.2, bronzeRich, 'brass'); // armored gauntlet
  // Giant forged-iron smithing tongs gripping the ingot
  drawLine6(g, lWr[0], lWr[1], lWr[2], anX - 4, 104, anZ, forgedSteel, 'forged_metal', 1.4);
  drawLine6(g, lWr[0] + 2, lWr[1] - 2, lWr[2] + 2, anX - 4, 103, anZ + 2, darkIron, 'iron', 1.2);

  // Right arm raised heroically overhead wielding colossal beveled runic war-hammer!
  const rSh = [cx + 21, 129, smZ + 2];
  const rEl = [cx + 29, 139, smZ + 9];
  const rWr = [cx + 27, 154, smZ + 16];
  drawCapsule6(g, rSh, rEl, 6.2, 5.2, graniteBody, 'ashlar');
  drawCapsule6(g, rEl, rWr, 5.2, 4.6, leatherApron, 'fur');
  fillEllipsoid(g, rWr[0], rWr[1], rWr[2], 4.4, 4.0, 4.4, bronzeRich, 'brass'); // gauntleted grip

  // Colossal iron-bound oak hammer haft rising clearly from gauntleted fist into hammerhead
  const hBot = [rWr[0] + 2, rWr[1] - 12, rWr[2] - 6];
  const hTop = [rWr[0] - 8, 179, rWr[2] + 7];
  drawCapsule6(g, hBot, hTop, 2.3, 2.6, oakHaft, 'timber');
  fillEllipsoid(g, hBot[0], hBot[1], hBot[2], 3.2, 2.6, 3.2, bronzeBright, 'brass');

  // Sculpted chamfered octagonal granite-and-bronze war-hammerhead (peak odd y = 187 = 9.40m!)
  const hx0 = 78;
  const hx1 = 104;
  const hy0 = 169;
  const hy1 = 185;
  const hz0 = 75;
  const hz1 = 91;
  for (let y = hy0; y <= hy1; y += 1) {
    for (let z = hz0; z <= hz1; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        const dyEdge = Math.min(y - hy0, hy1 - y);
        const dzEdge = Math.min(z - hz0, hz1 - z);
        if (dyEdge + dzEdge < 3) continue; // chamfered octagonal hammer cross-section!
        const isEndCap = x <= hx0 + 2 || x >= hx1 - 2;
        const isBand = (x >= hx0 + 3 && x <= hx0 + 5) || (x >= hx1 - 5 && x <= hx1 - 3);
        const mat = isEndCap ? 'forged_metal' : isBand ? 'brass' : 'ashlar';
        const col = isEndCap ? forgedSteel(x, y, z) : isBand ? bronzeRich(x, y, z) : graniteBody(x, y, z);
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Flared forged-steel striking collars on -X and +X faces
  fillBox(g, hx0 - 2, hy0 + 3, hz0 + 3, hx0, hy1 - 3, hz1 - 3, forgedSteel, 'forged_metal');
  fillBox(g, hx1, hy0 + 3, hz0 + 3, hx1 + 2, hy1 - 3, hz1 - 3, forgedSteel, 'forged_metal');
  // Intricate glowing amber diamond-and-anvil runes etched into front & rear hammer faces
  for (const rz of [hz0 - 1, hz1 + 1]) {
    fillBox(g, 87, 178, rz, 95, 179, rz, amberRune, 'emissive_rune');
    fillBox(g, 89, 174, rz, 93, 178, rz, amberRune, 'emissive_rune');
    fillBox(g, 87, 173, rz, 95, 174, rz, amberRune, 'emissive_rune');
    fillBox(g, 90, 180, rz, 92, 182, rz, amberRune, 'emissive_rune');
  }
  // Exact even-odd aligned stepped bronze crown finial capping odd y = 187 (9.40m!)
  fillBox(g, 88, 185, 80, 93, 187, 85, bronzeBright, 'brass');

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonumentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}
