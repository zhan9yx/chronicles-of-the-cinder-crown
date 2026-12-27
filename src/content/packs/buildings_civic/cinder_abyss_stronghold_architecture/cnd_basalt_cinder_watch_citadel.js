/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/cnd_basalt_cinder_watch_citadel.js
 * Basalt Cinder Watch Citadel (`cinder_charred_thicket`, `cinder_abyss_cult`).
 *
 * Sculpted at VS = 0.05m (6.20m W x 7.20m H x 5.80m D):
 * - Jagged hexagonal columnar-basalt cliff skirt & stepped ashlar approach ramp
 * - Battered dark-basalt bastion tower with riveted forged-iron spine ribs & corner buttresses
 * - Horned forged-iron front archway (`1.20m` x `2.20m` honest clear walkthrough opening)
 *   and matching rear vaulted sally gate
 * - Tattered crimson cult banners flanking front and rear solid piers
 * - Cantilevered forged-iron ember-brazier battlements (`emissive_rune`, zero static fluids)
 * - Recessed upper lookout turret with caged ember signal beacon & horned crown spire (7.20m)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawEmberBrazier,
  drawHexBasaltColumn,
  drawLine6,
  drawPolylineTapered6,
  drawSkullReliefZ,
  drawTatteredBannerZ,
  finishStrongholdHandle,
  hash2,
  makeCinderPalettes,
  pinVolcanicFootprint,
} from './cinder_helpers.js';

export const entryId = 'cnd_basalt_cinder_watch_citadel';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'cinder_abyss_cult';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'fabric',
  'soil',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 132;
  const dimY = 152;
  const dimZ = 124;
  const cx = 66;
  const cz = 62;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..127] = 124 vox = 6.20m, y: [0..143] = 144 vox = 7.20m, z: [4..119] = 116 vox = 5.80m
  const xMin = 4;
  const xMax = 127;
  const zMin = 4;
  const zMax = 119;
  const yMax = 143;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeCinderPalettes(101);

  // ---------------------------------------------------------------------------
  // 1. Cinder Talus Apron & Hexagonal Columnar Basalt Skirt (y = 0..28)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = Math.abs(dx) / 56;
      const nz = Math.abs(dz) / 52;
      const edge = Math.max(nx, nz, (nx + nz) * 0.68);
      const keepToe = (Math.abs(dx) >= 57 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 53 && Math.abs(dx) <= 7);
      if (edge > 1.03 && !keepToe) continue;
      const isRoad = Math.abs(dx) <= 17 && dz >= 24;
      const isRearRoad = Math.abs(dx) <= 16 && dz <= -24;
      const isSoil = !isRoad && !isRearRoad && edge > 0.84 && hash2(x >> 1, z >> 1, 107) > 0.36;
      g.set(x, 0, z, isSoil ? p.ashSoil(x, 0, z) : p.basaltXZ(x, 0, z), isSoil ? 'soil' : 'stone');
      g.set(x, 1, z, isSoil ? p.ashSoil(x, 1, z) : p.basaltXZ(x, 1, z), isSoil ? 'soil' : 'stone');
    }
  }
  pinVolcanicFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.basaltRaw, 'stone');

  // Solid broad rocky plinth foundation beneath the tower (y = 2..15 -> vaulted floor y = 15)
  const floorY = 15; // 0.80m top surface
  g.box(cx - 40, 2, cz - 36, cx + 40, floorY, cz + 36, p.basaltXZ, 'stone');
  // Subtle slag-iron edge framing around plinth lip
  g.box(cx - 41, 2, cz - 37, cx + 41, 4, cz + 37, p.basaltRaw, 'stone');
  g.box(cx - 40, floorY - 1, cz - 36, cx + 40, floorY - 1, cz + 36, p.forgedIron, 'forged_metal');

  // Broad stepped front (+Z) and rear (-Z) basalt approach stairs leading to gate threshold
  for (const dir of [1, -1]) {
    for (let s = 0; s < 5; s += 1) {
      const yTop = 4 + s * 2 + (s === 4 ? 3 : 0);
      const zStart = cz + dir * (36 + (4 - s) * 4);
      const zEnd = cz + dir * (36 + (5 - s) * 4 - 1);
      const z0 = Math.min(zStart, zEnd);
      const z1 = Math.max(zStart, zEnd);
      const halfW = 19 + (4 - s) * 1;
      g.box(cx - halfW, 2, z0, cx + halfW, yTop, z1, p.ashlarDark, 'ashlar');
      // Brass-riveted iron stair cheek curbs
      g.box(cx - halfW - 3, 2, z0, cx - halfW - 1, yTop + 2, z1, p.forgedIron, 'forged_metal');
      g.box(cx + halfW + 1, 2, z0, cx + halfW + 3, yTop + 2, z1, p.forgedIron, 'forged_metal');
    }
  }

  // Jagged clusters of hexagonal basalt columns erupting around all four corners & flanks
  const basaltCols = [
    // Front-left & front-right clusters
    [-46, 26, 26, 7.2, 0.14, -0.09], [-50, 14, 19, 6.2, -0.1, 0.11], [-39, 36, 22, 6.5, 0.1, 0.12],
    [46, 26, 28, 7.2, -0.12, -0.1], [50, 14, 18, 6.2, 0.1, 0.11], [39, 36, 23, 6.5, -0.11, 0.1],
    // Rear-left & rear-right clusters
    [-46, -26, 29, 7.5, 0.12, 0.1], [-50, -13, 21, 6.2, 0.08, -0.12], [-39, -36, 24, 6.6, -0.1, -0.08],
    [46, -26, 25, 7.4, -0.13, 0.09], [50, -13, 20, 6.2, -0.09, -0.1], [39, -36, 22, 6.6, 0.11, -0.08],
    // Outer low flank teeth
    [-53, 0, 13, 5.2, 0.14, 0.04], [53, 0, 14, 5.2, -0.14, 0.05],
    [-48, 38, 12, 4.8, 0.12, 0.14], [48, 38, 11, 4.8, -0.12, 0.14],
    [-48, -38, 13, 4.8, 0.11, -0.13], [48, -38, 12, 4.8, -0.11, -0.13],
  ];
  for (const [ox, oz, h, r, tx, tz] of basaltCols) {
    drawHexBasaltColumn(g, cx + ox, cz + oz, 1, h, r, p.basaltRaw, 'stone', tx, tz);
  }
  // Low outer ash-drifted perimeter basalt boulders reaching near cardinal bounds
  for (const [ox, oz, rx, ry, rz] of [
    [-55, 8, 5, 4, 5], [55, -8, 5, 4, 5], [-54, -18, 5, 5, 4], [54, 18, 5, 4, 4],
    [-31, 48, 5, 3, 4], [31, 48, 5, 3, 4], [-31, -48, 5, 4, 4], [31, -48, 5, 3, 4],
  ]) {
    g.ellipsoid(cx + ox, 1, cz + oz, rx, ry, rz, p.basaltRaw, 'stone');
  }

  // ---------------------------------------------------------------------------
  // 2. Battered Bastion Tower Core & Riveted Iron Buttresses (y = 16..96)
  // ---------------------------------------------------------------------------
  const battY = 96; // bottom of corbelled battlement deck
  for (let y = floorY + 1; y <= battY; y += 1) {
    const t = clamp((y - 16) / (battY - 16), 0, 1);
    const halfX = Math.round(35 - t * 4); // 35 -> 31
    const halfZ = Math.round(31 - t * 4); // 31 -> 27
    const isBand = (y === 30 || y === 31 || y === 58 || y === 59 || y === 78 || y === 79 || y === 92 || y === 93);

    // Outer battered shell (hollow interior for honest walkthrough gate vault!)
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // Chamfer tower corners by 6 voxels for crisp octagonal silhouette
        if (ax + az > halfX + halfZ - 6) continue;
        const onOuter = ax >= halfX - 4 || az >= halfZ - 4 || (ax + az >= halfX + halfZ - 10);
        if (!onOuter && y < 68) continue; // vaulted lower hall clear
        if (!onOuter && y >= 68 && y <= 70) {
          g.set(x, y, z, p.basaltXZ(x, y, z), 'stone'); // solid 2nd-floor ceiling slab
          continue;
        }
        if (!onOuter && y > 70 && y < 95) continue;

        if (isBand) {
          g.set(x, y, z, p.forgedIron(x, y, z), 'forged_metal');
        } else {
          const isSideFace = ax >= halfX - 2 && az < halfZ - 4;
          const col = isSideFace ? p.basaltZY(x, y, z) : p.basaltStone(x, y, z);
          const mat = (ax + az >= halfX + halfZ - 7) ? 'ashlar' : 'stone';
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Stepped corner iron-bound basalt buttress piers (4 corners)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let y = 14; y <= battY - 2; y += 1) {
        const t = clamp((y - 14) / (battY - 16), 0, 1);
        const px = cx + sx * Math.round(31 - t * 4);
        const pz = cz + sz * Math.round(27 - t * 4);
        const pr = y < 44 ? 6 : 5;
        g.box(px - pr, y, pz - pr, px + pr, y, pz + pr, (y % 14 === 0 || y % 14 === 1) ? p.ironCharred : p.ashlarDark, (y % 14 === 0 || y % 14 === 1) ? 'iron' : 'ashlar');
        // Vertical forged-iron spine rib down outer buttress diagonal
        const rx = px + sx * pr;
        const rz = pz + sz * pr;
        g.box(rx - 1, y, rz - 1, rx + 1, y, rz + 1, p.forgedIron, 'forged_metal');
        if (y % 14 === 0) {
          g.box(rx - 1, y, rz - 1, rx + 1, y + 1, rz + 1, p.brassTarnished, 'brass');
        }
      }
    }
  }

  // Glowing vertical cult embrasure slits recessed into left/right walls (-X/+X) & upper front/rear
  for (const sx of [-1, 1]) {
    for (const oz of [-10, 10]) {
      g.clearBox(cx + sx * 27, 40, cz + oz - 2, cx + sx * 36, 56, cz + oz + 2);
      // Recessed glowing slit inside wall cavity
      const slitX = cx + sx * 28;
      g.box(slitX, 40, cz + oz - 1, slitX + sx, 55, cz + oz + 1, (x, y, z) => p.emberGlow(x, y, z, 0.85), 'emissive_rune');
      // Forged iron sill, lintel & vertical grate bars
      g.box(cx + sx * 29, 38, cz + oz - 3, cx + sx * 35, 39, cz + oz + 3, p.forgedIron, 'forged_metal');
      g.box(cx + sx * 29, 56, cz + oz - 3, cx + sx * 35, 57, cz + oz + 3, p.forgedIron, 'forged_metal');
      g.box(cx + sx * 33, 40, cz + oz, cx + sx * 33, 55, cz + oz, p.ironCharred, 'iron');
    }
    // Upper lancet glowing embrasure slits (y = 70..84)
    g.clearBox(cx + sx * 25, 72, cz - 3, cx + sx * 33, 86, cz + 3);
    g.box(cx + sx * 27, 72, cz - 2, cx + sx * 28, 85, cz + 2, (x, y, z) => p.emberGlow(x, y, z, 0.9), 'emissive_rune');
    g.box(cx + sx * 31, 72, cz, cx + sx * 31, 85, cz, p.ironCharred, 'iron');
    g.box(cx + sx * 28, 86, cz - 4, cx + sx * 33, 88, cz + 4, p.brassTarnished, 'brass');
  }

  // Upper front & rear glowing rose-diamond rune vents above archway lintels
  for (const dir of [1, -1]) {
    g.clearBox(cx - 5, 74, cz + dir * 21, cx + 5, 86, cz + dir * 32);
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) <= 5) {
          g.set(cx + dx, 80 + dy, cz + dir * 24, p.emberGlow(cx + dx, 80 + dy, cz + dir * 24, 0.95), 'emissive_rune');
          g.set(cx + dx, 80 + dy, cz + dir * 23, p.emberGlow(cx + dx, 80 + dy, cz + dir * 23, 0.85), 'emissive_rune');
        }
      }
    }
    // Iron diamond grate frame
    drawLine6(g, cx - 6, 80, cz + dir * 27, cx, 86, cz + dir * 27, p.forgedIron, 'forged_metal', 0.85);
    drawLine6(g, cx, 86, cz + dir * 27, cx + 6, 80, cz + dir * 27, p.forgedIron, 'forged_metal', 0.85);
    drawLine6(g, cx + 6, 80, cz + dir * 27, cx, 74, cz + dir * 27, p.forgedIron, 'forged_metal', 0.85);
    drawLine6(g, cx, 74, cz + dir * 27, cx - 6, 80, cz + dir * 27, p.forgedIron, 'forged_metal', 0.85);
    g.box(cx - 1, 74, cz + dir * 27, cx + 1, 86, cz + dir * 27, p.ironCharred, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 3. Horned Forged-Iron Archways (Front +Z & Rear -Z, Clear 1.20m x 2.20m!)
  // ---------------------------------------------------------------------------
  // Carve generous vault hallway right through the lower tower (y = 16..59, x = cx-12..cx+11 -> 24 vox = 1.20m!)
  const doorHalf = 12; // x in [cx-12 .. cx+11] => 24 voxels clear = 1.20m; let's carve cx-12..cx+12 = 25 vox = 1.25m!
  const doorTopClear = 59; // 44 vox above floorY=15 => 2.20m clear!
  g.clearBox(cx - doorHalf, floorY + 1, cz - 38, cx + doorHalf, doorTopClear, cz + 38);
  // Pointed gothic arch vault carved higher at center
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const s = Math.abs(dx) / doorHalf;
    const archH = Math.round(doorTopClear + (1 - s) * 8);
    g.clearBox(cx + dx, doorTopClear, cz - 38, cx + dx, archH, cz + 38);
  }
  // Ensure vaulted interior hallway floor stays continuous and clean
  g.box(cx - 16, floorY - 1, cz - 36, cx + 16, floorY, cz + 36, p.basaltXZ, 'stone');

  // Heavy horned iron gate surrounds on both front (+Z) and rear (-Z)
  for (const dir of [1, -1]) {
    const faceZ = cz + dir * 32;
    const pierZ0 = Math.min(cz + dir * 27, faceZ + dir * 4);
    const pierZ1 = Math.max(cz + dir * 27, faceZ + dir * 4);
    // Gate jamb piers flanking the 25-vox opening
    for (const sx of [-1, 1]) {
      const px0 = sx < 0 ? cx - doorHalf - 7 : cx + doorHalf + 1;
      const px1 = sx < 0 ? cx - doorHalf - 1 : cx + doorHalf + 7;
      g.box(px0, floorY + 1, pierZ0, px1, 63, pierZ1, p.forgedIron, 'forged_metal');
      g.box(px0 + 1, floorY + 1, pierZ0 + 1, px1 - 1, 61, pierZ1 - 1, p.ironCharred, 'iron');
      // Brass collar bands
      for (const by of [28, 44, 58]) {
        g.box(px0 - 1, by, pierZ0 - 1, px1 + 1, by + 1, pierZ1 + 1, p.brassTarnished, 'brass');
      }
      // Dramatic sweeping forged-iron archway horn projecting forward & curving up!
      if (dir === 1) {
        drawPolylineTapered6(
          g,
          [
            [cx + sx * (doorHalf + 4), 56, faceZ + 2],
            [cx + sx * (doorHalf + 10), 62, faceZ + 9],
            [cx + sx * (doorHalf + 13), 72, faceZ + 12],
            [cx + sx * (doorHalf + 9), 81, faceZ + 9],
          ],
          [2.4, 2.0, 1.5, 1.0],
          p.forgedIron,
          'forged_metal'
        );
        // Tarnished brass collar ring at horn base
        g.ellipsoid(cx + sx * (doorHalf + 6), 58, faceZ + 5, 2.6, 2.2, 2.6, p.brassTarnished, 'brass');
      }
    }

    // Thick pointed iron arch hood over the portal
    for (let dx = -doorHalf - 6; dx <= doorHalf + 6; dx += 1) {
      const s = clamp(Math.abs(dx) / (doorHalf + 6), 0, 1);
      const yBot = Math.round(doorTopClear + 1 + (1 - s) * 8);
      if (Math.abs(dx) >= doorHalf + 1) continue;
      g.box(cx + dx, yBot, pierZ0, cx + dx, yBot + 5, pierZ1, p.forgedIron, 'forged_metal');
      if (Math.abs(dx) % 4 === 0) {
        g.set(cx + dx, yBot + 2, faceZ + dir * 4, 0xd8a24a, 'brass');
      }
    }
    // Raised iron portcullis spikes hanging solidly from the iron arch hood above clear doorTopClear!
    for (let dx = -doorHalf + 2; dx <= doorHalf - 2; dx += 4) {
      const sSpike = clamp(Math.abs(dx) / (doorHalf + 6), 0, 1);
      const hoodBot = Math.round(doorTopClear + 1 + (1 - sSpike) * 8);
      g.box(cx + dx, doorTopClear + 1, faceZ + dir * 1, cx + dx + 1, hoodBot + 3, faceZ + dir * 2, p.ironCharred, 'iron');
    }
    // Glowing rune keystone & skull crest on front gatehouse arch
    const crestY = 70;
    if (dir === 1) {
      g.box(cx - 5, crestY - 4, faceZ + 1, cx + 5, crestY + 5, faceZ + 5, p.forgedIron, 'forged_metal');
      drawSkullReliefZ(g, cx, crestY, faceZ + 6, 1, p.boneScorched, p.ironCharred, p.emberGlow);
      // Reinforce bright glowing eye cores so they read boldly from full tower framing
      g.box(cx - 2, crestY, faceZ + 6, cx - 2, crestY + 1, faceZ + 6, 0xffaa28, 'emissive_rune');
      g.box(cx + 2, crestY, faceZ + 6, cx + 2, crestY + 1, faceZ + 6, 0xffaa28, 'emissive_rune');
    } else {
      g.box(cx - 3, crestY - 2, faceZ - 5, cx + 3, crestY + 3, faceZ - 1, p.forgedIron, 'forged_metal');
      g.box(cx - 1, crestY - 1, faceZ - 6, cx + 1, crestY + 2, faceZ - 4, (x, y, z) => p.emberGlow(x, y, z, 0.9), 'emissive_rune');
    }

    // Re-carve inner clear rectangle guarantee (25 vox x 44 vox)
    g.clearBox(cx - doorHalf, floorY + 1, cz - 38, cx + doorHalf, doorTopClear, cz + 38);
  }

  // Subtle glowing runic fire bowls recessed in interior vault floor flanks (zero water/magma!)
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 13, floorY, cz - 6, cx + sx * 16, floorY + 3, cz + 6, p.forgedIron, 'forged_metal');
    g.box(cx + sx * 14, floorY + 2, cz - 4, cx + sx * 15, floorY + 4, cz + 4, (x, y, z) => p.emberGlow(x, y, z, 0.85), 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 4. Tattered Crimson Cult Banners on Solid Flanking Bastion Piers
  // ---------------------------------------------------------------------------
  // Front (+Z) twin crimson banners mounted high on piers outside the archway
  for (const sx of [-1, 1]) {
    drawTatteredBannerZ(
      g,
      cx + sx * 21,
      cz + 29,
      1,
      86,
      26,
      4,
      p.crimsonCloth,
      p.goldTrim,
      p.forgedIron,
      p.brassTarnished,
      sx < 0 ? 11 : 23
    );
    // Rear (-Z) matching weathered banners
    drawTatteredBannerZ(
      g,
      cx + sx * 21,
      cz - 29,
      -1,
      86,
      24,
      4,
      p.crimsonCloth,
      p.goldTrim,
      p.forgedIron,
      p.brassTarnished,
      sx < 0 ? 31 : 47
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Cantilevered Forged-Iron Battlements & Corner Ember Braziers (y = 92..126)
  // ---------------------------------------------------------------------------
  const deckY = 100; // parapet floor surface (5.05m)
  // Stepped corbelled machicolations flaring outward
  for (let i = 0; i < 4; i += 1) {
    const y = 94 + i * 2;
    const ox = 31 + i * 3; // flares to 40
    const oz = 27 + i * 3; // flares to 36
    g.box(cx - ox, y, cz - oz, cx + ox, y + 1, cz + oz, i % 2 === 0 ? p.forgedIron : p.ashlarDark, i % 2 === 0 ? 'forged_metal' : 'ashlar');
  }
  // Broad solid battlement parapet deck slab
  g.box(cx - 41, deckY - 1, cz - 37, cx + 41, deckY, cz + 37, p.basaltXZ, 'stone');
  g.box(cx - 41, deckY - 1, cz - 37, cx + 41, deckY - 1, cz + 37, p.forgedIron, 'forged_metal');

  // Crenellated dark-iron & slate merlons along all 4 battlement edges
  for (let x = cx - 41; x <= cx + 41; x += 1) {
    const ax = Math.abs(x - cx);
    const isMerlon = (Math.floor((x - (cx - 41)) / 6) % 2 === 0) || ax >= 34;
    const topM = isMerlon ? deckY + 12 : deckY + 5;
    for (const sz of [-1, 1]) {
      g.box(x, deckY + 1, cz + sz * 35, x, topM, cz + sz * 37, p.ironCharred, 'iron');
      if (isMerlon && topM > deckY + 10) {
        g.set(x, topM + 1, cz + sz * 36, 0x3b3545, 'tile');
        if (Math.abs(x - cx) % 12 === 0) {
          g.set(x, deckY + 9, cz + sz * 37, 0xd8a24a, 'brass');
        }
      }
    }
  }
  for (let z = cz - 37; z <= cz + 37; z += 1) {
    const az = Math.abs(z - cz);
    const isMerlon = (Math.floor((z - (cz - 37)) / 6) % 2 === 0) || az >= 30;
    const topM = isMerlon ? deckY + 12 : deckY + 5;
    for (const sx of [-1, 1]) {
      g.box(cx + sx * 39, deckY + 1, z, cx + sx * 41, topM, z, p.ironCharred, 'iron');
      if (isMerlon && topM > deckY + 10) {
        g.set(cx + sx * 40, topM + 1, z, 0x3b3545, 'tile');
      }
    }
  }

  // Four cantilevered corner ember-braziers jutting out diagonally on steel trusses!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const armBaseX = cx + sx * 34;
      const armBaseZ = cz + sz * 30;
      const bx = cx + sx * 48;
      const bz = cz + sz * 44;
      const brazBaseY = deckY + 2;
      // Heavy diagonal lower knee-strut anchored cleanly back into corner buttress
      drawBeam6(g, cx + sx * 29, 86, cz + sz * 25, bx - sx * 1, brazBaseY + 1, bz - sz * 1, p.forgedIron, 'forged_metal', 1, 1, 1);
      // Horizontal cantilevered support arm from parapet deck
      drawBeam6(g, armBaseX, brazBaseY, armBaseZ, bx, brazBaseY, bz, p.ironCharred, 'iron', 1, 1, 1);
      drawEmberBrazier(g, bx, brazBaseY + 1, bz, 4, p.ironCharred, p.forgedIron, p.brassTarnished, p.emberGlow, true);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Upper Lookout Turret, Glowing Signal Cage & Horned Crown Spire (y = 101..143)
  // ---------------------------------------------------------------------------
  const turretHalf = 19;
  // Sloped dark slate tile skirt apron transitioning from deck to turret
  for (let i = 0; i < 6; i += 1) {
    const r = turretHalf + 6 - i;
    g.box(cx - r, deckY + 1 + i, cz - r, cx + r, deckY + 1 + i, cz + r, p.slateTile, 'tile');
  }
  // Upper hollow turret chamber with 4 chunky corner piers (open arched beacon views!)
  const tBot = deckY + 7; // 107
  const tTop = 128;
  g.box(cx - turretHalf, tBot, cz - turretHalf, cx + turretHalf, tBot + 2, cz + turretHalf, p.basaltXZ, 'stone');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * (turretHalf - 3);
      const pz = cz + sz * (turretHalf - 3);
      g.box(px - 3, tBot, pz - 3, px + 3, tTop, pz + 3, p.ashlarDark, 'ashlar');
      g.box(px - 4, 118, pz - 4, px + 4, 119, pz + 4, p.brassTarnished, 'brass');
      // Towering inward-swept forged-iron turret horns!
      drawPolylineTapered6(
        g,
        [
          [px + sx * 2, tTop, pz + sz * 2],
          [px + sx * 6, tTop + 7, pz + sz * 6],
          [px + sx * 4, yMax - 4, pz + sz * 4],
        ],
        [2.2, 1.8, 1.4],
        p.forgedIron,
        'forged_metal'
      );
    }
  }
  // Glowing central watch-beacon fire core seated solidly on stone hearth plinth!
  g.box(cx - 5, tBot + 3, cz - 5, cx + 5, tBot + 6, cz + 5, p.forgedIron, 'forged_metal');
  g.box(cx - 4, tBot + 7, cz - 4, cx + 4, tBot + 7, cz + 4, p.brassTarnished, 'brass');
  g.ellipsoid(cx, tBot + 13, cz, 4.4, 6.2, 4.4, (x, y, z) => {
    const hT = clamp((y - (tBot + 7)) / 13, 0, 1);
    return p.emberGlow(x, y, z, hT);
  }, 'emissive_rune');
  // Four arched iron cage bars flanking the glowing beacon (radius 1.15 for LOD1 integrity)
  for (const [ox, oz] of [[0, turretHalf - 3], [0, -(turretHalf - 3)], [turretHalf - 3, 0], [-(turretHalf - 3), 0]]) {
    drawLine6(g, cx + ox, tBot + 3, cz + oz, cx + ox * 0.4, tTop + 2, cz + oz * 0.4, p.ironCharred, 'iron', 1.15);
  }
  // Stepped dark slate pyramidal roof crown & iron spire hitting exact yMax = 143 (7.20m!)
  for (let i = 0; i < 8; i += 1) {
    const y = tTop + i;
    const r = Math.max(4, turretHalf - i * 2);
    g.box(cx - r, y, cz - r, cx + r, y, cz + r, i % 3 === 0 ? p.forgedIron : p.slateTile, i % 3 === 0 ? 'forged_metal' : 'tile');
  }
  g.box(cx - 3, tTop + 8, cz - 3, cx + 3, tTop + 10, cz + 3, p.brassTarnished, 'brass');
  // 2x2-minimum thick lightning finial spire hitting exact yMax = 143 so LOD1 stays 7.20m!
  g.box(cx - 2, tTop + 11, cz - 2, cx + 1, yMax - 3, cz + 1, p.forgedIron, 'forged_metal');
  g.box(cx - 1, yMax - 2, cz - 1, cx, yMax, cz, p.ironCharred, 'iron');
  // Tiny collar cross-spikes below tip
  g.box(cx - 3, yMax - 5, cz - 1, cx + 2, yMax - 4, cz, p.brassTarnished, 'brass');
  g.box(cx - 1, yMax - 5, cz - 3, cx, yMax - 4, cz + 2, p.brassTarnished, 'brass');

  // Final safeguard: confirm front-to-rear portal remains strictly unobstructed
  g.clearBox(cx - doorHalf, floorY + 1, cz - 38, cx + doorHalf, doorTopClear, cz + 38);

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_front_ramp`,
    minX: -1.0,
    maxX: 1.0,
    minZ: 1.8,
    maxZ: 2.8,
    topY: 0.75,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_vault_gate_floor`,
    minX: -0.6,
    maxX: 0.6,
    minZ: -1.8,
    maxZ: 1.8,
    topY: 0.8,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_battlement_parapet`,
    minX: -1.9,
    maxX: 1.9,
    minZ: -1.7,
    maxZ: 1.7,
    topY: 5.05,
    bottomY: 4.8,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishStrongholdHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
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
  name: '玄武岩灰烬守望堡',
  nameEn: 'Basalt Cinder Watch Citadel',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
