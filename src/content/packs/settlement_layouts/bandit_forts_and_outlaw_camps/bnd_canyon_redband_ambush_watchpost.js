/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/bnd_canyon_redband_ambush_watchpost.js
 * Canyon Redband Ambush Watchpost (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 6.00m H x 4.60m D -> 136 x 120 x 92 vox):
 * - Wind-rippled amber-sand caravan trail with cart ruts & dry badlands sage scrub
 * - Honest 1.80m W x 2.30m H unobstructed central ambush passage under a corbeled terracotta-rock arch
 * - Stratified terracotta sandstone boulders & stacked red-mesa piers (`stone`, `ashlar`)
 * - Sun-bleached cedar plank lookout deck & cracked ochre adobe shelter hut
 * - Sweeping draped woven tattered crimson shade-cloth sails lashed to ridge poles
 * - Plump staggered burlap sandbag firing parapets on upper bridge & lower ambush blind
 * - Stolen spice barrels overflowing with saffron/paprika mounds, glazed amphorae & cargo bales
 * - Cantilevered timber gallows frame suspending a hammered-brass warning gong & striker mallet
 * - Signal mast flying tattered Redband pennant (`y = 119`) & glowing watch-beacon brazier (`emissive_rune`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBarrel,
  drawBeam6,
  drawBrazier,
  drawHangingLantern,
  finishOutlawHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bandit_helpers.js';

export const entryId = 'bnd_canyon_redband_ambush_watchpost';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear caravan trail
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

// Passage runs straight through Z across x in [54..89] (cx = 72 -> offsets -18..+17 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -18,
  xMaxOff: 17,
  minClearHeightVox: 46, // y = 3..48 (2.30m clear headroom under stacked rock arch bridge)
  zMinOff: -44,
  zMaxOff: 44,
});

function buildGrid() {
  const dimX = 144;
  const dimY = 128;
  const dimZ = 100;
  const cx = 72;
  const cz = 50;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..139] = 136 vox = 6.80m, y: [0..119] = 120 vox = 6.00m, z: [4..95] = 92 vox = 4.60m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 95;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stratified sedimentary terracotta-rock color function
  const mesaStrata = (x, y, z) => {
    const warp = Math.sin(x * 0.14 + z * 0.12) * 2.2 + Math.cos(z * 0.22) * 1.1;
    const band = Math.floor((y + warp) / 5);
    const palette = [0x8b3c25, 0xa84c2c, 0xc36538, 0xd4854c, 0x994227, 0xb55930];
    const base = palette[((band % palette.length) + palette.length) % palette.length];
    const grit = hash3(x >> 1, y >> 1, z >> 1, 307);
    return shadeColorHex(base, 0.92 + grit * 0.16);
  };
  const dressedSandstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc26e40,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0x7e3d21,
    variation: 0.09,
    seed: 311,
  });
  const dressedSandstoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb86438,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x76371d,
    variation: 0.09,
    seed: 313,
  });
  const sandFloor = (x, y, z) => {
    const ripple = Math.sin(z * 0.35 + Math.sin(x * 0.12) * 1.4) * 0.5 + 0.5;
    const n = hash2(x >> 1, z >> 1, 317);
    return lerpColorHex(0xc88d52, 0xe4ba7a, ripple * 0.55 + n * 0.45);
  };
  const saffronSpice = (x, y, z) => lerpColorHex(0xd47d1c, 0xf2b532, hash3(x, y, z, 331));
  const paprikaSpice = (x, y, z) => lerpColorHex(0x8e2418, 0xc43b24, hash3(x, y, z, 337));
  const adobeWall = paint('plaster', 0xd6a674, { plane: 'xy', variance: 0.075 });
  const adobeWallZY = paint('plaster', 0xc99866, { plane: 'zy', variance: 0.075 });
  const bleachedPlank = paint('timber', 0x9b7a55, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.085 });
  const bleachedWall = paint('timber', 0x8b6a48, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.085 });
  const darkCedar = paint('timber', 0x624328, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const clayAmphora = paint('tile', 0xb65432, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 });
  const ironCol = paint('metal', 0x2e2c2e, { variance: 0.07 });
  const brassGongCol = (x, y, z) => {
    const ring = Math.sin(Math.hypot(x - 116, y - 34) * 0.9) * 0.5 + 0.5;
    return lerpColorHex(0xb07c20, 0xf0c954, ring * 0.6 + hash3(x, y, z, 347) * 0.4);
  };
  const crimsonCloth = paint('silk', 0x9c2020, { variance: 0.085 });
  const indigoBorder = paint('silk', 0x24304a, { variance: 0.07 });
  const burlapBag = paint('plaster', 0xbca175, { plane: 'xz', variance: 0.075 });
  const desertSage = (x, y, z) => lerpColorHex(0x5d6e3e, 0x869254, hash3(x >> 1, y, z >> 1, 349));
  const emberGlow = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.55 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff09a : p > 0.30 ? 0xffa62e : 0xdc4a18;
  };

  const laneX0 = 54;
  const laneX1 = 89;
  const laneCX = 71.5;

  // ---------------------------------------------------------------------------
  // 1. Canyon Sand Trail, Wheel Tracks & Talus Apron (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inLane = x >= laneX0 && x <= laneX1;
      const wheelRut = inLane && Math.abs(Math.abs(x - laneCX) - 9.0) <= 2.0;
      g.set(x, 0, z, mesaStrata(x, 0, z), 'stone');
      g.set(x, 1, z, mesaStrata(x, 1, z), 'stone');
      if (inLane) {
        g.set(x, 2, z, wheelRut ? shadeColorHex(sandFloor(x, 2, z), 0.80) : sandFloor(x, 2, z), 'sand');
      } else {
        const rocky = hash2(x >> 1, z >> 1, 353) > 0.72 && (x < 20 || x > 122 || z < 20 || z > 80);
        g.set(x, 2, z, rocky ? mesaStrata(x, 2, z) : sandFloor(x, 2, z), rocky ? 'stone' : 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mesaStrata, 'stone');

  // Corner red-mesa talus boulders & dry desert sage scrub
  for (const [bx, bz, rx, ry, rz] of [
    [13, 14, 7, 5, 6],
    [14, 84, 6, 4, 5],
    [129, 15, 7, 5, 6],
    [131, 84, 6, 4, 5],
    [98, 84, 4, 3, 4],
  ]) {
    g.ellipsoid(bx, 3, bz, rx, ry, rz, mesaStrata, 'stone');
  }
  for (const [sx, sz, r] of [
    [18, 76, 3], [22, 20, 3], [122, 22, 3], [124, 76, 3], [46, 86, 2], [96, 16, 2],
  ]) {
    g.ellipsoid(sx, 3, sz, r + 1, 2, r + 1, desertSage, 'foliage');
    g.ellipsoid(sx, 5, sz, Math.max(1, r - 1), 2, Math.max(1, r - 1), desertSage, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 2. Stacked Terracotta-Rock Mesa Piers Flanking the Caravan Trail
  // ---------------------------------------------------------------------------
  // West main cliff pier (x: 12..53, z: 24..74, height up to y = 58)
  for (let y = 2; y <= 58; y += 1) {
    const stepIn = y > 36 ? Math.floor((y - 36) / 6) : 0;
    const pz0 = 24 + stepIn;
    const pz1 = 74 - stepIn;
    const px0 = 12 + Math.floor(stepIn * 1.4);
    const px1 = 53;
    for (let z = pz0; z <= pz1; z += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const roughEdge = Math.round(Math.sin(z * 0.25 + y * 0.17) * 1.4);
        if (x === px0 && roughEdge > 0) continue;
        const onOuter = x <= px0 + 2 || x >= px1 - 2 || z <= pz0 + 2 || z >= pz1 - 2 || y >= 55;
        if (!onOuter && y > 4) continue;
        // Patchwork stacked ashlar reinforcement inside rough rock corners
        const isDressed = (x >= 44 && (z <= 34 || z >= 64)) || (y >= 46 && y <= 54);
        if (isDressed) {
          g.set(x, y, z, x >= px1 - 2 ? dressedSandstoneZY(x, y, z) : dressedSandstone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, mesaStrata(x, y, z), 'stone');
        }
      }
    }
  }
  // Stepped rough-rock buttress ledges on west cliff outer flank
  g.ellipsoid(11, 14, 48, 5, 13, 14, mesaStrata, 'stone');
  g.ellipsoid(14, 29, 34, 4, 11, 8, mesaStrata, 'stone');
  // Recessed timber cribbing & carved sandstone pilaster ribs along west pier for rich desert AO depth
  for (let y = 16; y <= 40; y += 12) {
    g.box(16, y, 73, 50, y + 2, 76, darkCedar, 'timber');
    g.box(16, y, 22, 50, y + 2, 25, darkCedar, 'timber');
  }
  for (const px of [20, 30, 40]) {
    g.box(px, 4, 72, px + 3, 46, 75, dressedSandstone, 'ashlar');
    g.box(px, 4, 22, px + 3, 46, 25, dressedSandstone, 'ashlar');
  }

  // East lower ambush pier (x: 90..124, z: 26..72, height up to y = 50)
  for (let y = 2; y <= 50; y += 1) {
    const stepIn = y > 28 ? Math.floor((y - 28) / 7) : 0;
    const px0 = 90;
    const px1 = 122 - stepIn;
    const pz0 = 28 + stepIn;
    const pz1 = 72 - stepIn;
    for (let z = pz0; z <= pz1; z += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const onOuter = x <= px0 + 2 || x >= px1 - 2 || z <= pz0 + 2 || z >= pz1 - 2 || y >= 47;
        if (!onOuter && y > 4) continue;
        const isDressed = (x <= 99 && (z <= 37 || z >= 61)) || y >= 43;
        if (isDressed) {
          g.set(x, y, z, x <= px0 + 2 ? dressedSandstoneZY(x, y, z) : dressedSandstone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, mesaStrata(x, y, z), 'stone');
        }
      }
    }
  }
  g.ellipsoid(125, 10, 48, 6, 9, 13, mesaStrata, 'stone');
  // Stepped masonry buttress ribs & cribbing beam on east pier front/rear faces
  for (const px of [98, 110]) {
    g.box(px, 4, 69, px + 3, 42, 72, dressedSandstone, 'ashlar');
    g.box(px, 4, 27, px + 3, 42, 30, dressedSandstone, 'ashlar');
  }
  g.box(94, 24, 71, 120, 26, 74, darkCedar, 'timber');
  g.box(94, 24, 25, 120, 26, 28, darkCedar, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Corbeled Terracotta Arch & Plank Catwalk Span (strictly y >= 49!)
  // ---------------------------------------------------------------------------
  for (let z = 32; z <= 68; z += 1) {
    for (let x = 49; x <= 95; x += 1) {
      const dx = x - laneCX;
      const archCurve = Math.round(52 + Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(dx) / 22) ** 2)) * 5);
      for (let y = archCurve; y <= 58; y += 1) {
        if (y < 49) continue;
        const isFace = z <= 35 || z >= 65;
        if (isFace) {
          g.set(x, y, z, dressedSandstone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, mesaStrata(x, y, z), 'stone');
        }
      }
    }
  }
  // Sun-bleached plank walkway deck spanning west pier -> arch -> east lookout (y=59..60)
  g.box(22, 59, 30, 118, 60, 70, bleachedPlank, 'timber');
  // Exposed driftwood deck beam ends overhanging front & back
  for (let x = 28; x <= 114; x += 7) {
    g.box(x, 57, 28, x + 2, 58, 72, darkCedar, 'timber');
  }
  // Diagonal timber arch braces on front & rear faces (strictly above y=49!)
  drawBeam6(g, 50, 49, 68, 60, 58, 68, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 92, 49, 68, 82, 58, 68, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 50, 49, 32, 60, 58, 32, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 92, 49, 32, 82, 58, 32, darkCedar, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 4. Sandbag Firing Parapets (Upper Bridge & Lower East Ambush Blind)
  // ---------------------------------------------------------------------------
  const drawSandbagRow = (x0, x1, y0, z0, rows = 3) => {
    for (let r = 0; r < rows; r += 1) {
      const y = y0 + r * 3;
      const offset = (r % 2) * 3;
      for (let x = x0 + offset; x <= x1 - 4; x += 6) {
        g.box(x, y, z0, x + 4, y + 2, z0 + 3, burlapBag, 'fabric');
        // Subtle seam shadow rounding top edge
        g.box(x + 1, y + 2, z0 + 1, x + 3, y + 2, z0 + 2, shadeColorHex(0xbca175, 1.07), 'fabric');
      }
    }
  };
  // Upper front & rear firing parapets across the ambush bridge
  drawSandbagRow(52, 114, 61, 66, 3);
  drawSandbagRow(52, 114, 61, 31, 2);
  // Lower ground ambush sandbag blind on the +Z east approach shoulder
  drawSandbagRow(92, 118, 3, 76, 3);
  // Low sandbag cluster on west +Z approach shoulder
  drawSandbagRow(24, 48, 3, 76, 3);

  // ---------------------------------------------------------------------------
  // 5. West Adobe & Sun-Bleached Plank Lookout Hut + Tall Signal Mast (y up to 119!)
  // ---------------------------------------------------------------------------
  // Hollow ochre mud-plaster watchroom on west pier (x:18..50, z:34..66, y:61..88)
  for (let y = 61; y <= 88; y += 1) {
    for (let z = 34; z <= 66; z += 1) {
      for (let x = 18; x <= 50; x += 1) {
        const onOuter = x <= 20 || x >= 48 || z <= 36 || z >= 64;
        if (!onOuter) continue;
        g.set(x, y, z, x <= 20 || x >= 48 ? adobeWallZY(x, y, z) : adobeWall(x, y, z), 'plaster');
      }
    }
  }
  // Rough stone corner pilaster caps & cedar roof beams poking out (characteristic adobe style!)
  for (const px of [17, 49]) {
    for (const pz of [33, 65]) {
      g.box(px, 60, pz, px + 2, 92, pz + 2, darkCedar, 'timber');
    }
  }
  // Projecting weathered cedar viga beam-ends along front & back walls
  for (let x = 23; x <= 45; x += 5) {
    g.box(x, 85, 31, x + 1, 86, 69, darkCedar, 'timber');
  }
  // Flat stepped adobe roof deck + battlement lip
  g.box(18, 88, 34, 50, 89, 66, bleachedPlank, 'timber');
  g.box(18, 90, 34, 50, 93, 36, adobeWall, 'plaster');
  g.box(18, 90, 64, 50, 93, 66, adobeWall, 'plaster');
  g.box(18, 90, 34, 20, 93, 66, adobeWallZY, 'plaster');
  // Deep carved lookout window slits facing +Z road and +X bridge
  g.clearBox(27, 71, 63, 41, 79, 67);
  g.box(26, 70, 64, 42, 71, 67, bleachedWall, 'timber'); // thick sill
  g.box(26, 79, 64, 42, 81, 67, darkCedar, 'timber'); // lintel
  g.box(33, 71, 64, 34, 79, 66, darkCedar, 'timber'); // central mullion
  // Shuttered propped-open plank awning over the lookout window
  drawBeam6(g, 26, 81, 66, 26, 77, 73, bleachedWall, 'timber', 1, 0, 0);
  drawBeam6(g, 41, 81, 66, 41, 77, 73, bleachedWall, 'timber', 1, 0, 0);
  g.box(25, 78, 67, 43, 79, 73, bleachedPlank, 'timber');
  // Open archway doorway from hut onto east catwalk deck
  g.clearBox(47, 61, 46, 51, 78, 54);
  g.box(47, 78, 45, 51, 80, 55, darkCedar, 'timber');
  // Rear timber access ladder climbing the west cliff back (-Z)
  drawBeam6(g, 28, 2, 17, 28, 61, 28, darkCedar, 'timber', 1, 0, 1);
  drawBeam6(g, 34, 2, 17, 34, 61, 28, darkCedar, 'timber', 1, 0, 1);
  for (let i = 0; i <= 11; i += 1) {
    const t = i / 11;
    const ry = Math.round(5 + t * 53);
    const rz = Math.round(18 + t * 10);
    g.box(29, ry, rz, 34, ry + 1, rz + 1, bleachedWall, 'timber');
  }

  // Tall Redband lookout flagpole anchored squarely on west hut roof (x:24..25, z:44..45)
  g.box(24, 88, 44, 25, 117, 45, darkCedar, 'timber');
  g.box(23, 89, 43, 26, 92, 46, ironCol, 'iron');
  // Even-aligned brass crescent/finial apex pinned at EXACT y = 118..119 (6.00m!)
  g.box(24, 118, 44, 25, 119, 45, brassGongCol, 'brass');
  // Stepped masonry stringcourse ledge & timber framing belt around adobe watchroom for crisp AO depth
  g.box(17, 68, 33, 51, 69, 67, dressedSandstone, 'ashlar');
  g.box(17, 82, 33, 51, 83, 67, darkCedar, 'timber');
  // Recessed blind decorative arches on rear adobe face (-Z) so rear view reads richly sculpted
  g.clearBox(26, 72, 34, 32, 79, 35);
  g.clearBox(37, 72, 34, 43, 79, 35);
  // Sweeping crimson Redband mast pennant (3-vox wave band, strictly 6-connected with zero floaters)
  for (let dx = 1; dx <= 21; dx += 1) {
    const waveZ = dx <= 7 ? 0 : dx <= 14 ? 1 : 0;
    const droop = Math.floor(dx / 7);
    const hHalf = Math.max(2, 5 - Math.floor(dx / 6));
    const cy = 107 - droop;
    for (let y = cy - hHalf; y <= cy + hHalf; y += 1) {
      // Clean stepped trailing swallowtail cut strictly preserving upper & lower 2-vox ribbons
      if (dx >= 18 && y === cy) continue;
      const isEdge = y === cy - hHalf || y === cy + hHalf;
      const isStripe = Math.abs(y - cy) <= 1 && dx >= 3 && dx <= 13;
      g.box(25 + dx, y, 44 + waveZ, 25 + dx, y, 46 + waveZ, (isEdge || isStripe) ? indigoBorder : crimsonCloth, 'fabric');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Draped Woven Tattered Crimson Shade-Cloth Canopy Over Arch Deck
  // ---------------------------------------------------------------------------
  // Tall lashed cedar ridge poles standing along east side (x:110..112) & mid bridge (x:50..52)
  g.box(109, 60, 34, 111, 86, 36, darkCedar, 'timber');
  g.box(109, 60, 64, 111, 86, 66, darkCedar, 'timber');
  g.box(50, 86, 34, 112, 87, 36, darkCedar, 'timber'); // rear ridge pole
  g.box(50, 86, 64, 112, 87, 66, darkCedar, 'timber'); // front ridge pole
  // Catenary sagging woven crimson shade-cloth sail spanning x:50..110, z:34..66 (2 vox thick!)
  for (let x = 50; x <= 110; x += 1) {
    const ux = (x - 50) / 60;
    const sagX = Math.sin(ux * Math.PI) * 3.8;
    const cy = Math.round(86 - sagX);
    // Transverse cedar purlin poles supporting the canopy underneath for realistic shadow ribs
    if (x % 15 === 0) {
      g.box(x, cy - 2, 34, x + 1, cy - 1, 66, darkCedar, 'timber');
    }
    for (let z = 34; z <= 66; z += 1) {
      // Clean woven desert awning longitudinal stripes running perpendicular to sag (no contour moire!)
      const isBorder = z <= 36 || z >= 64 || x <= 52 || x >= 108;
      const isStripe = Math.floor((z - 34) / 5) % 2 === 1 && z > 36 && z < 64;
      const baseCloth = isBorder ? indigoBorder : isStripe ? shadeColorHex(0xb32e24, 1.06) : crimsonCloth;
      g.box(x, cy, z, x, cy + 1, z, baseCloth, 'fabric');
    }
  }
  // Organic wind-shredded crimson & indigo tattered drape tabs along front overhang
  for (const [tx, tw, drop, isDark] of [
    [52, 4, 7, false], [58, 3, 4, true], [63, 5, 9, false], [70, 3, 5, true],
    [76, 4, 8, false], [83, 4, 3, false], [89, 3, 7, true], [95, 5, 10, false],
    [102, 4, 5, true], [107, 2, 6, false],
  ]) {
    g.box(tx, 85 - drop, 65, tx + tw, 85, 66, isDark ? indigoBorder : crimsonCloth, 'fabric');
    // Narrower tapered tip for authentic shredded cloth silhouette
    g.box(tx + 1, 83 - drop, 65, Math.max(tx + 1, tx + tw - 1), 84 - drop, 66, isDark ? indigoBorder : crimsonCloth, 'fabric');
  }

  // ---------------------------------------------------------------------------
  // 7. Hanging Brass Warning Gong on East Mesa Shoulder (x:108..134, z:44..56)
  // ---------------------------------------------------------------------------
  // Sturdy timber gallows frame seated right on the east rock shelf/ground
  g.box(126, 2, 39, 128, 44, 41, darkCedar, 'timber');
  g.box(126, 2, 57, 128, 44, 59, darkCedar, 'timber');
  // Diagonal buttress struts anchoring frame into ground boulders
  drawBeam6(g, 134, 2, 40, 127, 22, 40, darkCedar, 'timber', 1, 1, 1);
  drawBeam6(g, 134, 2, 58, 127, 22, 58, darkCedar, 'timber', 1, 1, 1);
  // Heavy overhead crossbar spanning across (z:38..60)
  g.box(125, 42, 38, 129, 45, 60, darkCedar, 'timber');
  g.box(124, 41, 48, 130, 46, 50, ironCol, 'iron');
  // Two thick 2x2 iron hanging chains dropping to the brass warning gong
  g.box(126, 33, 44, 127, 42, 45, ironCol, 'iron');
  g.box(126, 33, 53, 127, 42, 54, ironCol, 'iron');
  // Large concentric hammered-brass warning gong disc facing +Z/-Z & +X (radius 8!)
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > 8.2) continue;
      const isBoss = d <= 2.6;
      const isRim = d >= 6.8;
      const gX0 = isBoss ? 125 : 126;
      const gX1 = isBoss ? 129 : 128;
      g.box(gX0, 27 + dy, 49 + dz, gX1, 27 + dy, 49 + dz, isRim ? ironCol : brassGongCol, isRim ? 'iron' : 'brass');
    }
  }
  // Striker mallet resting horizontally between frame legs right below gong
  g.box(125, 16, 42, 128, 18, 56, darkCedar, 'timber');
  g.box(125, 14, 52, 129, 19, 55, burlapBag, 'fabric');

  // ---------------------------------------------------------------------------
  // 8. Stolen Spice Barrels, Sealed Clay Amphorae & Silk Cargo Bales
  // ---------------------------------------------------------------------------
  // Left ground ambush stash with overflowing saffron & paprika spice cones
  drawBarrel(g, 34, 3, 82, { radius: 3.4, height: 11, woodFn: darkCedar, ironFn: ironCol, topFn: saffronSpice, topMat: 'sand', openTop: true });
  g.ellipsoid(34, 14, 82, 2.7, 2.2, 2.7, saffronSpice, 'sand');
  drawBarrel(g, 43, 3, 81, { radius: 3.2, height: 10, woodFn: darkCedar, ironFn: ironCol, topFn: paprikaSpice, topMat: 'sand', openTop: true });
  g.ellipsoid(43, 13, 81, 2.5, 2.0, 2.5, paprikaSpice, 'sand');
  // East ground spice barrels & clay terracotta amphorae tucked beside rock pier
  drawBarrel(g, 102, 3, 82, { radius: 3.5, height: 11, woodFn: darkCedar, ironFn: ironCol, topFn: saffronSpice, topMat: 'sand', openTop: true });
  g.ellipsoid(102, 14, 82, 2.8, 2.2, 2.8, saffronSpice, 'sand');
  drawBarrel(g, 111, 3, 81, { radius: 3.2, height: 10, woodFn: darkCedar, ironFn: ironCol, topFn: paprikaSpice, topMat: 'sand', openTop: true });
  g.ellipsoid(111, 13, 81, 2.5, 2.0, 2.5, paprikaSpice, 'sand');
  // Tall glazed terracotta spice amphorae (`tile`)
  for (const [ax, az, h] of [[104, 18, 13], [112, 19, 11], [28, 82, 12]]) {
    for (let dy = 0; dy < h; dy += 1) {
      const t = dy / h;
      const r = t < 0.25 ? 2.2 + t * 4 : t < 0.65 ? 3.2 + Math.sin((t - 0.25) * 4) * 0.7 : Math.max(1.4, 3.0 - (t - 0.65) * 4.5);
      g.ellipsoid(ax, 3 + dy, az, r, 0.7, r, clayAmphora, 'tile');
    }
    g.ellipsoid(ax, 3 + h, az, 2.0, 0.8, 2.0, indigoBorder, 'fabric'); // cloth-tied lid
  }
  // Tied caravan silk cargo bales stacked on the rear west alcove
  g.box(16, 3, 14, 26, 9, 22, crimsonCloth, 'fabric');
  g.box(18, 3, 14, 19, 9, 22, burlapBag, 'fabric');
  g.box(23, 3, 14, 24, 9, 22, burlapBag, 'fabric');

  // ---------------------------------------------------------------------------
  // 9. Amber Warning Brazier Beacon & Hanging Arch Lanterns (`emissive_rune`)
  // ---------------------------------------------------------------------------
  // Rooftop warning beacon brazier perched atop west adobe hut!
  drawBrazier(g, 42, 90, 56, ironCol, emberGlow, { bowlY: 97, radius: 5, flameHeight: 5, legSpread: 4 });
  // Ground sentry watch-brazier flanking east caravan lane approach (+Z)
  drawBrazier(g, 95, 3, 88, ironCol, emberGlow, { bowlY: 10, radius: 4, flameHeight: 4, legSpread: 4 });
  // Hanging passage warning lanterns tucked outside x=[54..89]
  g.box(46, 44, 67, 50, 46, 75, darkCedar, 'timber');
  drawHangingLantern(g, 49, 36, 74, 44, {
    frameFn: ironCol,
    capFn: brassGongCol,
    glowFn: emberGlow,
    halfW: 2,
    halfH: 3,
  });
  g.box(92, 44, 67, 96, 46, 75, darkCedar, 'timber');
  drawHangingLantern(g, 94, 36, 74, 44, {
    frameFn: ironCol,
    capFn: brassGongCol,
    glowFn: emberGlow,
    halfW: 2,
    halfH: 3,
  });

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_caravan_trail_lane`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -2.2,
      maxZ: 2.2,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_arch_watch_deck`,
      minX: -1.1,
      maxX: 2.3,
      minZ: -0.8,
      maxZ: 0.8,
      topY: 3.05,
      bottomY: 2.95,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_gong_terrace`,
      minX: 1.5,
      maxX: 3.0,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutlawHandle(entryId, g, ctx, {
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
  name: '赤峡红巾伏击哨关',
  nameEn: 'Canyon Redband Ambush Watchpost',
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
