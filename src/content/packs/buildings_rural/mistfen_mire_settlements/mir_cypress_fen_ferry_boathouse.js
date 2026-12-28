/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/mir_cypress_fen_ferry_boathouse.js
 * Cypress Fen Ferry Boathouse (`mistfen_willow_mire`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (exact target bounds 6.60m W x 5.20m H x 5.40m D):
 * - Dry peat-and-shingle slipway with weathered cypress roller skids (ZERO static water!)
 * - Mossy stone-and-piling piers framing open-arched front & rear timber boat portals
 *   (2.20m wide x 2.30m+ clear arch height, exceeding >= 1.60m requirement)
 * - Sculpted flat-bottomed dry cypress ferry pole-punt resting on skid logs inside arch
 * - Twin interior boarding jetties with bollards & stone corner steps
 * - Weathered cypress upper gable loft with projecting hoist beam, pulley & glowing windows
 * - Draped 2-vox diagonal-mesh fishing nets (`fabric`) on side drying rack & pier posts
 * - Glowing caged bog-lanterns (`emissive_rune`) flanking both arches
 * - Stacked dried reed bundles (`thatch` + twine) under side lean-to rack
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  createMistfenPalette,
  drawBeam6,
  drawBracketFungus,
  drawHangingLantern,
  drawLine6,
  drawMossDrape,
  drawPeatHummock,
  drawReedBundle,
  drawWindowZY,
  finishMistfenHandle,
  hash2,
  pinFootprintBounds,
} from './mistfen_helpers.js';

export const entryId = 'mir_cypress_fen_ferry_boathouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

function drawDrapedFishingNet(g, x0, z0, z1, yTop, dropLen, netFn, corkFn, sinkerFn) {
  // Horizontal top head-rope anchored cleanly between posts
  drawBeam6(g, x0, yTop, z0, x0, yTop, z1, corkFn, 'timber', 1, 1, 0);
  // Cork wooden floats along top rope
  for (let z = z0 + 3; z <= z1 - 3; z += 7) {
    g.box(x0 - 1, yTop - 1, z, x0 + 2, yTop + 1, z + 2, corkFn, 'endgrain');
  }
  // Chunky 2-vox diagonal lattice mesh draping in catenary swag so LOD1 stays crisp
  const span = z1 - z0;
  for (let d = 1; d <= dropLen; d += 1) {
    const tY = d / dropLen;
    const zMin = Math.round(z0 + 1 + tY * 2);
    const zMax = Math.round(z1 - 1 - tY * 2);
    for (let z = zMin; z <= zMax; z += 1) {
      const sagLimit = Math.round(dropLen * (0.58 + 0.42 * Math.sin(((z - z0) / Math.max(1, span)) * Math.PI)));
      if (d > sagLimit) continue;
      // 2-vox diagonal lattice crossing (every 5 voxels) + solid top/bottom border ropes
      const isMesh = d <= 2 || d >= sagLimit - 1 || ((z + d) % 5 <= 1) || ((z - d + 100) % 5 <= 1);
      if (!isMesh) continue;
      const swayX = Math.round(Math.sin(tY * Math.PI) * 1.1);
      g.box(x0 + swayX, yTop - d, z, x0 + swayX + 1, yTop - d, z, netFn, 'fabric');
      // Bottom stone sinker weights along lower hem
      if (d === sagLimit && (z % 8 === 0)) {
        g.box(x0 + swayX - 1, yTop - d - 1, z - 1, x0 + swayX + 1, yTop - d + 1, z + 1, sinkerFn, 'stone');
      }
    }
  }
}

function drawDryFerryPunt(g, cx, yBase, cz, halfLen, halfW, woodFn, endFn, poleFn) {
  // Flat-bottomed fenland pole-punt hull resting squarely on skid rollers (ZERO water!)
  for (let dz = -halfLen; dz <= halfLen; dz += 1) {
    const t = Math.abs(dz) / halfLen;
    // Tapered punt bow/stern & gentle upward rocker shear at ends
    const w = Math.max(2, Math.round(halfW * (t > 0.68 ? 1 - (t - 0.68) * 2.1 : 1.0)));
    const lift = t > 0.62 ? Math.round((t - 0.62) * 11) : 0;
    const z = cz + dz;
    // Bottom hull plank floor (2 vox thick)
    g.box(cx - w, yBase + lift, z, cx + w, yBase + lift + 1, z, woodFn, 'timber');
    // Raised gunwale side strakes
    const gunH = 5 + (t > 0.72 ? 2 : 0);
    g.box(cx - w, yBase + lift + 1, z, cx - w + 1, yBase + lift + gunH, z, woodFn, 'timber');
    g.box(cx + w - 1, yBase + lift + 1, z, cx + w, yBase + lift + gunH, z, woodFn, 'timber');
    // Flat transom bow/stern boards
    if (Math.abs(dz) >= halfLen - 1) {
      g.box(cx - w, yBase + lift + 1, z, cx + w, yBase + lift + gunH, z, endFn, 'endgrain');
    }
  }
  // Two interior timber bench thwarts
  for (const bz of [-11, 11]) {
    g.box(cx - halfW + 1, yBase + 4, cz + bz - 2, cx + halfW - 1, yBase + 5, cz + bz + 2, woodFn, 'timber');
  }
  // Long cypress ferryman punt-pole resting diagonally inside boat
  drawLine6(g, cx - 3, yBase + 2, cz - halfLen + 4, cx + 4, yBase + 10, cz + halfLen + 4, poleFn, 'timber', 0.9);
}

function buildGrid() {
  // Exact occupied target: X = 4..135 (132 vox = 6.60m), Y = 0..103 (104 vox = 5.20m), Z = 4..111 (108 vox = 5.40m)
  const dimX = 140;
  const dimY = 108;
  const dimZ = 116;
  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 111;
  const cx = 70;
  const cz = 58;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const pal = createMistfenPalette();

  // Structural layout
  const pierX0 = 26;
  const pierX1 = 114;
  const boatZ0 = 16;
  const boatZ1 = 100;
  const archHalfW = 22;   // 44 vox = 2.20m wide open ferry boat tunnel!
  const archSpringY = 30;
  const archTopY = 52;    // 2.40m+ apex clearance over dry slipway!
  const wallTopY = 66;
  const ridgeY = 98;

  // ---------------------------------------------------------------------------
  // 1. Dry Peat-Shingle Slipway & Cypress Roller Skids (y = 0..4, ZERO static water!)
  // ---------------------------------------------------------------------------
  drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz, 64, 52, 3, pal.peatXZ, pal.shingleXZ, pal.mossGreen, 61);
  // Central sunken dry pebble-and-shingle slipway apron running cleanly front-to-back
  g.box(cx - 26, 0, zMin, cx + 26, 2, zMax, pal.shingleXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, pal.peatXZ, 'soil');

  // Weathered cypress boat-roller skid logs laid across the dry slipway
  for (let rz = 12; rz <= 102; rz += 12) {
    g.box(cx - 18, 2, rz - 1, cx + 18, 4, rz + 1, pal.cypressBark, 'timber');
    g.box(cx - 19, 2, rz - 1, cx - 18, 4, rz + 1, pal.endgrain, 'endgrain');
    g.box(cx + 18, 2, rz - 1, cx + 19, 4, rz + 1, pal.endgrain, 'endgrain');
  }

  // ---------------------------------------------------------------------------
  // 2. Mossy Stone-and-Piling Piers Framing Open-Arched Tunnel (y = 0..54)
  // ---------------------------------------------------------------------------
  // Solid lower pier blocks flanking slipway (leaving X = 48..92 wide open!)
  g.box(pierX0, 0, boatZ0, cx - archHalfW - 1, 22, boatZ1, pal.mossyStone, 'stone');
  g.box(cx + archHalfW + 1, 0, boatZ0, pierX1, 22, boatZ1, pal.mossyStone, 'stone');
  // Dressed limestone pier corner quoins & waterline plinth cap
  for (const px of [pierX0, cx - archHalfW - 4, cx + archHalfW + 1, pierX1 - 3]) {
    for (const pz of [boatZ0, boatZ1 - 4]) {
      g.box(px, 0, pz, px + 3, 24, pz + 4, pal.limestone, 'ashlar');
    }
  }
  // Cypress bumper pilings flanking front & rear arches with iron bands & endgrain caps
  for (const px of [cx - archHalfW - 3, cx + archHalfW + 3]) {
    for (const pz of [boatZ0 - 3, boatZ1 + 3]) {
      g.box(px - 3, 0, pz - 3, px + 3, 30, pz + 3, pal.cypressBark, 'timber');
      g.box(px - 2, 31, pz - 2, px + 2, 32, pz + 2, pal.endgrain, 'endgrain');
      g.box(px - 3, 22, pz - 3, px + 3, 24, pz + 3, pal.ironDark, 'iron');
      g.box(px - 3, 12, pz - 3, px + 3, 14, pz + 3, pal.ironDark, 'iron');
      drawBracketFungus(g, px + (px < cx ? -3 : 3), 10, pz, px < cx ? -1 : 1, 0, 4.0, pal.fungiTop, pal.fungiGill, 'timber', 'endgrain');
    }
  }
  // Flanking boardwalk timber walkways crowning piers (y = 22..23)
  g.box(pierX0 - 2, 22, boatZ0 - 2, cx - archHalfW, 23, boatZ1 + 2, pal.cypressDeckXZ, 'timber');
  g.box(cx + archHalfW, 22, boatZ0 - 2, pierX1 + 2, 23, boatZ1 + 2, pal.cypressDeckXZ, 'timber');
  // Front-left & front-right stepped stone approach stairs up to side walkways (staying within zMax=111)
  for (const side of [-1, 1]) {
    const sx0 = side < 0 ? pierX0 + 1 : pierX1 - 14;
    const sx1 = sx0 + 13;
    for (let s = 0; s < 5; s += 1) {
      g.box(sx0, 0, boatZ1 + 1 + s * 2, sx1, Math.max(2, 18 - s * 4), Math.min(zMax, boatZ1 + 3 + s * 2), pal.limestone, 'ashlar');
    }
  }

  // Timber-framed upper boathouse walls & gable end arches (y = 24..66)
  for (let y = 24; y <= wallTopY; y += 1) {
    // Side walls (-X, +X)
    g.box(pierX0, y, boatZ0, pierX0 + 3, y, boatZ1, pal.cypressZY, 'timber');
    g.box(pierX1 - 3, y, boatZ0, pierX1, y, boatZ1, pal.cypressZY, 'timber');
    // Front (+Z) & rear (-Z) walls
    g.box(pierX0, y, boatZ0, pierX1, y, boatZ0 + 3, pal.cypressXY, 'timber');
    g.box(pierX0, y, boatZ1 - 3, pierX1, y, boatZ1, pal.cypressXY, 'timber');
  }
  // Heavy cypress corner posts & belt beam framing both boat arches
  for (const px of [pierX0, pierX1 - 3]) {
    for (const pz of [boatZ0, boatZ1 - 3]) {
      g.box(px - 1, 22, pz - 1, px + 4, wallTopY + 1, pz + 4, pal.cypressBark, 'timber');
    }
  }
  // Interior upper loft timber floor (sitting above arch apex at y = 55!)
  g.box(pierX0 + 3, 54, boatZ0 + 3, pierX1 - 3, 55, boatZ1 - 3, pal.cypressDeckXZ, 'timber');

  // Carve wide monumental open-arched boat portals straight through front (+Z) & rear (-Z)
  for (let y = 3; y <= archTopY; y += 1) {
    for (let x = cx - archHalfW; x <= cx + archHalfW; x += 1) {
      if (y > archSpringY) {
        const nx = (x - cx) / archHalfW;
        const ny = (y - archSpringY) / (archTopY - archSpringY);
        if (nx * nx + ny * ny > 1.0) continue;
      }
      g.clearBox(x, y, boatZ0 - 2, x, y, boatZ1 + 2);
    }
  }
  // Re-lay roller skids cleanly inside tunnel just in case clearing grazed top voxels
  for (let rz = 12; rz <= 102; rz += 12) {
    g.box(cx - 18, 2, rz - 1, cx + 18, 4, rz + 1, pal.cypressBark, 'timber');
    g.box(cx - 19, 2, rz - 1, cx - 18, 4, rz + 1, pal.endgrain, 'endgrain');
    g.box(cx + 18, 2, rz - 1, cx + 19, 4, rz + 1, pal.endgrain, 'endgrain');
  }
  // Bold curved timber arch ribs framing front & rear ferry tunnel portals
  for (const pz of [boatZ0, boatZ1 - 2]) {
    for (let y = archSpringY; y <= archTopY + 4; y += 1) {
      for (let x = cx - archHalfW - 4; x <= cx + archHalfW + 4; x += 1) {
        const d = Math.hypot((x - cx) / archHalfW, (y - archSpringY) / (archTopY - archSpringY));
        if (d >= 0.96 && d <= 1.18) {
          g.box(x, y, pz - 1, x, y, pz + 3, pal.cypressBark, 'timber');
        }
      }
    }
    // Iron arch keystone clamp at apex
    g.box(cx - 3, archTopY + 1, pz - 2, cx + 3, archTopY + 5, pz + 4, pal.ironDark, 'iron');
  }

  // Sculpted dry cypress ferry pole-punt resting on skid logs inside arch!
  drawDryFerryPunt(g, cx, 5, cz + 2, 34, 10, pal.cypressDeckXZ, pal.endgrain, pal.cypressBark);

  // Side mullioned glowing bog-lantern windows lifted cleanly above exterior fishing-net crossbar (y = 40)
  for (const wz of [38, 76]) {
    drawWindowZY(g, pierX1, 1, 43, wz, 5, 10, {
      frameFn: pal.cypressBark,
      sillFn: pal.limestone,
      sillMat: 'ashlar',
      glowFn: pal.amberLanternGlow,
      glassFn: pal.amberGlass,
      arched: true,
    });
    drawWindowZY(g, pierX0, -1, 43, wz, 5, 10, {
      frameFn: pal.cypressBark,
      sillFn: pal.limestone,
      sillMat: 'ashlar',
      glowFn: pal.amberLanternGlow,
      glassFn: pal.amberGlass,
      arched: true,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Steep Mossy-Thatch Gable Roof, Loft Hoist Beam & Rear Gable (y = 62..103)
  // ---------------------------------------------------------------------------
  // Fill front & rear upper gable cypress triangles cleanly
  for (let y = wallTopY; y <= ridgeY - 3; y += 1) {
    const t = (y - wallTopY) / Math.max(1, ridgeY - 3 - wallTopY);
    const halfSpan = Math.max(0, Math.round(44 * (1 - t * 0.96)));
    g.box(cx - halfSpan, y, boatZ0, cx + halfSpan, y, boatZ0 + 3, pal.cypressXY, 'timber');
    g.box(cx - halfSpan, y, boatZ1 - 3, cx + halfSpan, y, boatZ1, pal.cypressXY, 'timber');
  }
  // Upper front gable arched loft gear hatch framed in pale cut endgrain + iron hinge straps
  g.box(cx - 9, 68, boatZ1 - 3, cx + 9, 86, boatZ1 + 1, pal.endgrain, 'endgrain');
  g.box(cx - 6, 70, boatZ1 + 1, cx + 6, 84, boatZ1 + 2, pal.cypressZY, 'timber');
  g.box(cx - 6, 73, boatZ1 + 2, cx - 1, 75, boatZ1 + 3, pal.ironDark, 'iron');
  g.box(cx + 1, 73, boatZ1 + 2, cx + 6, 75, boatZ1 + 3, pal.ironDark, 'iron');
  // Small glowing pale-teal ferryman signal window above rear gable so rear reads warm & lively
  g.box(cx - 5, 72, boatZ0 - 1, cx + 5, 81, boatZ0 + 1, pal.endgrain, 'endgrain');
  g.box(cx - 3, 74, boatZ0 - 1, cx + 3, 79, boatZ0, pal.paleTealGlow, 'emissive_rune');
  // Projecting ridge hoist beam with hanging iron pulley hook rope
  g.box(cx - 2, 88, boatZ1 - 4, cx + 2, 91, boatZ1 + 11, pal.cypressBark, 'timber');
  drawLine6(g, cx, 88, boatZ1 + 9, cx, 66, boatZ1 + 9, pal.netCord, 'fabric', 0.65);
  g.box(cx - 2, 64, boatZ1 + 7, cx + 2, 67, boatZ1 + 11, pal.ironDark, 'iron');

  // Steep mossy thatch roof running along Z axis with deep overhanging eaves
  const roofZ0 = 10;
  const roofZ1 = 106;
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const steps = 42;
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      const y = Math.round(ridgeY - (ridgeY - 58) * Math.pow(f, 0.90));
      const xSpread = Math.round(f * 50);
      for (const side of [-1, 1]) {
        const rx = cx + side * xSpread;
        g.box(rx - (side > 0 ? 1 : 2), y, z, rx + (side > 0 ? 2 : 1), y + 4, z, pal.marshThatch, 'thatch');
        const mossChance = hash2(rx >> 2, z >> 2, 461) + (side < 0 ? 0.14 : 0) + (f > 0.5 ? 0.12 : 0);
        if (mossChance > 0.67) {
          const mossTop = Math.min(103, y + 5 + (mossChance > 0.85 ? 1 : 0));
          g.box(rx - 1, y + 4, z, rx + 1, mossTop, z, pal.mossGreen, 'foliage');
        }
      }
    }
    // Braided ridge cap peaking cleanly at exact y = 103 (5.20m!)
    g.box(cx - 3, ridgeY + 2, z, cx + 3, ridgeY + 5, z, pal.marshThatch, 'thatch');
    if (hash2(cx, z >> 1, 467) > 0.48) {
      g.box(cx - 2, ridgeY + 5, z, cx + 2, ridgeY + 5, z, pal.mossGreen, 'foliage');
    }
  }
  // Exposed timber rafters & gable bargeboards (capped cleanly at y = 103 -> 5.20m)
  for (let rz = roofZ0 + 6; rz <= roofZ1 - 6; rz += 12) {
    drawBeam6(g, cx - 44, 62, rz, cx - 51, 57, rz, pal.cypressBark, 'timber', 1, 1, 1);
    drawBeam6(g, cx + 44, 62, rz, cx + 51, 57, rz, pal.cypressBark, 'timber', 1, 1, 1);
  }
  for (const gz of [roofZ0 + 1, roofZ1 - 1]) {
    drawBeam6(g, cx - 51, 57, gz, cx, ridgeY + 2, gz, pal.cypressBark, 'timber', 2, 2, 1);
    drawBeam6(g, cx + 51, 57, gz, cx, ridgeY + 2, gz, pal.cypressBark, 'timber', 2, 2, 1);
  }
  // Re-ensure roof hoist beam stays within zMax=111
  g.clearBox(cx - 2, 88, zMax + 1, cx + 2, 92, dimZ - 1);
  // Weeping moss drapes along overhanging roof eaves
  for (let mz = 14; mz <= 102; mz += 12) {
    drawMossDrape(g, cx - 50, 57, mz, 5 + Math.floor(hash2(cx - 50, mz, 479) * 8), pal.mossGreen, mz);
    drawMossDrape(g, cx + 49, 57, mz, 5 + Math.floor(hash2(cx + 49, mz, 487) * 8), pal.mossGreen, mz + 5);
  }

  // ---------------------------------------------------------------------------
  // 4. Exterior Fishing-Net Drying Rack (+X), Reed Storage Lean-To (-X) & Bog-Lanterns
  // ---------------------------------------------------------------------------
  // +X exterior timber net-drying rack grounded firmly on peat-and-shingle apron
  const netX = 128;
  g.box(netX - 2, 0, 26, netX + 2, 42, 30, pal.cypressBark, 'timber');
  g.box(netX - 2, 0, 86, netX + 2, 42, 90, pal.cypressBark, 'timber');
  drawBeam6(g, pierX1, 40, 28, netX, 40, 28, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, pierX1, 40, 88, netX, 40, 88, pal.cypressBark, 'timber', 1, 1, 1);
  drawDrapedFishingNet(g, netX, 29, 87, 40, 27, pal.netCord, pal.endgrain, pal.mossyStone);

  // Small draped fishing net across front-left pier posts too for front silhouette interest
  drawDrapedFishingNet(g, pierX0 - 4, 24, 58, 34, 18, pal.netCord, pal.endgrain, pal.mossyStone);

  // -X side lean-to reed storage rack loaded with stacked golden marsh reed bundles
  for (const lz of [22, 62, 92]) {
    g.box(10, 0, lz - 2, 13, 30, lz + 2, pal.cypressBark, 'timber');
  }
  for (let x = 8; x <= pierX0; x += 1) {
    const f = (x - 8) / (pierX0 - 8);
    const ly = Math.round(30 + f * 12);
    g.box(x, ly, 18, x, ly + 2, 96, pal.marshThatch, 'thatch');
  }
  drawReedBundle(g, 16, 2, 34, 2, 2, 24, pal.reedScreen, pal.netCord);
  drawReedBundle(g, 16, 2, 48, 3, -1, 22, pal.reedScreen, pal.netCord);
  drawReedBundle(g, 16, 2, 74, 2, 1, 23, pal.reedScreen, pal.netCord);
  drawReedBundle(g, 16, 2, 84, 3, -2, 21, pal.reedScreen, pal.netCord);

  // Glowing bog-lanterns flanking BOTH front (+Z) and rear (-Z) ferry arches!
  for (const [lx, lz] of [[cx - archHalfW - 3, boatZ1 + 3], [cx + archHalfW + 3, boatZ1 + 3], [cx - archHalfW - 3, boatZ0 - 3], [cx + archHalfW + 3, boatZ0 - 3]]) {
    // Crooked lantern davit post rising solidly from piling cap, projecting outward beside arch
    g.box(lx - 1, 31, lz - 1, lx + 1, 50, lz + 1, pal.cypressBark, 'timber');
    const armDir = lx < cx ? -1 : 1;
    g.box(Math.min(lx, lx + armDir * 6), 48, lz - 1, Math.max(lx, lx + armDir * 6), 50, lz + 1, pal.cypressBark, 'timber');
    drawHangingLantern(g, lx + armDir * 5, 48, lz, pal.verdigrisBronze, 'brass', pal.paleTealGlow, pal.mistGlass, 2, 6, 4);
  }

  // Swamp ferns hugging peat bank corners
  for (const [fx, fz] of [[12, 102], [128, 102], [128, 14], [12, 12]]) {
    for (let b = 0; b < 4; b += 1) {
      const a = b * 1.57 + hash2(fx, fz, b) * 0.5;
      drawLine6(g, fx, 2, fz, fx + Math.round(Math.cos(a) * 4), 7 + (b % 3), fz + Math.round(Math.sin(a) * 4), pal.mossGreen, 'foliage', 0.9);
    }
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_dry_slipway`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.7,
      maxZ: 2.7,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_west_pier_walkway`,
      minX: -2.3,
      maxX: -1.1,
      minZ: -2.1,
      maxZ: 2.1,
      topY: 1.2,
      bottomY: 1.05,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_pier_walkway`,
      minX: 1.1,
      maxX: 2.3,
      minZ: -2.1,
      maxZ: 2.1,
      topY: 1.2,
      bottomY: 1.05,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_punt_deck`,
      minX: -0.5,
      maxX: 0.5,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 0.4,
      bottomY: 0.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMistfenHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '柏木泽渡船坞屋',
  nameEn: 'Cypress Fen Ferry Boathouse',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
