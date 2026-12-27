/**
 * @file src/content/packs/buildings_civic/martial_dojos_and_training_arenas/trn_sunspire_scimitar_courtyard_dojo.js
 * Sunspire Curved-Blade Courtyard Dojo (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 5.60m H x 6.60m D -> 152 x 112 x 132 occupied vox):
 * - Warm ochre sandstone desert courtyard with stepped merlons & turquoise zellige dado bands
 * - Monumental scalloped multifoil front portal (`x = 58..97`, 40 vox = 2.00m clear >= 1.80m)
 * - Four octagonal corner buttress turrets capped with ribbed turquoise-glazed miniature domes
 * - Indigo-and-gold striped sailcloth canopies framing a sunlit central open oculus above an
 *   intricate dry inlaid 8-pointed sun-star sparring court (ZERO static fluid!)
 * - East & West cedar racks displaying curved brass Sunspire practice scimitars & round bucklers
 * - Clusters of dry sand-filled conditioning striking jars & hanging pierced brass lamps (`emissive_rune`)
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
  drawBeam6,
  drawHangingLantern,
  drawRoundShield,
  drawSandStrikingJar,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishDojoHandle,
  hash2,
  pinFootprintBounds,
} from './dojo_helpers.js';

export const entryId = 'trn_sunspire_scimitar_courtyard_dojo';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed scalloped portal & sparring court (x = 58..97)

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'tile',
  'fabric',
  'silk',
  'timber',
  'brass',
  'iron',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawScimitarRack(g, cx, baseY, cz, dirX, cedarFn, brassFn, ironFn, silkFn) {
  // Carved dark-cedar vertical rack displaying 4 curved brass Sunspire practice scimitars
  fillBox(g, cx - 2, baseY, cz - 14, cx + 2, baseY + 3, cz + 14, cedarFn, 'timber');
  for (const rz of [cz - 13, cz + 12]) {
    fillBox(g, cx - 2, baseY + 3, rz, cx + 2, baseY + 32, rz + 1, cedarFn, 'timber');
    fillBox(g, cx - 2, baseY + 33, rz - 1, cx + 2, baseY + 35, rz + 2, brassFn, 'brass');
  }
  fillBox(g, cx - 1, baseY + 14, cz - 12, cx + 1, baseY + 16, cz + 12, cedarFn, 'timber');
  fillBox(g, cx - 1, baseY + 26, cz - 12, cx + 1, baseY + 28, cz + 12, cedarFn, 'timber');
  // Four crescent-curved brass scimitar practice blades mounted vertically across bars
  const bx = cx + dirX * 2;
  for (const sz of [cz - 9, cz - 3, cz + 3, cz + 9]) {
    // Recurved hilt + brass pommel + iron crossguard
    fillBox(g, bx, baseY + 8, sz, bx + dirX, baseY + 12, sz + 1, cedarFn, 'timber');
    fillBox(g, bx, baseY + 6, sz, bx + dirX, baseY + 7, sz + 1, brassFn, 'brass');
    fillBox(g, bx, baseY + 13, sz - 2, bx + dirX, baseY + 14, sz + 3, ironFn, 'iron');
    // Authentic crescent-curved scimitar blade arc rising to baseY + 31
    drawBeam6(g, bx, baseY + 15, sz, bx, baseY + 24, sz + 2, brassFn, 'brass', 0, 0, 1);
    drawBeam6(g, bx, baseY + 24, sz + 2, bx, baseY + 32, sz - 1, brassFn, 'brass', 0, 0, 1);
  }
  // Ornate round brass-rimmed sparring buckler hung against side of rack
  drawRoundShield(g, cx + dirX * 3, baseY + 18, cz + 14, 4.5, 'x', dirX, silkFn, brassFn, brassFn, brassFn, 'brass', 'silk');
}

function drawSailCanopy(g, x0, x1, z0, z1, yEdge, yHigh, dirX, stripeFn, cedarFn, brassFn) {
  const span = Math.max(1, x1 - x0);
  for (let x = x0; x <= x1; x += 1) {
    const t = dirX > 0 ? (x - x0) / span : (x1 - x) / span;
    const sag = Math.sin(t * Math.PI) * 3.4;
    const cy = Math.round(yHigh + (yEdge - yHigh) * t - sag);
    fillBox(g, x, cy, z0, x, cy + 2, z1, stripeFn, 'fabric');
  }
  // Hanging scalloped indigo-gold silk valance along inner courtyard oculus edge
  const hemX = dirX > 0 ? x1 : x0;
  const hemIn = dirX > 0 ? hemX - 1 : hemX + 1;
  for (let z = z0; z <= z1; z += 1) {
    const drop = 4 + ((Math.floor(z / 3) % 2) * 2);
    fillBox(g, Math.min(hemX, hemIn), yEdge - drop, z, Math.max(hemX, hemIn), yEdge + 1, z, stripeFn, 'silk');
  }
  // Continuous cedar edge bar + sturdy corner posts grounded down to courtyard deck (`y = 5`)
  drawBeam6(g, hemX, yEdge - 1, z0, hemX, yEdge - 1, z1, cedarFn, 'timber', 1, 1, 0);
  for (const pz of [z0 + 2, z1 - 4]) {
    fillBox(g, hemX - 2, 5, pz - 1, hemX + 2, 10, pz + 3, brassFn, 'stone');
    fillBox(g, hemX - 1, 11, pz, hemX + 1, yEdge + 1, pz + 2, cedarFn, 'timber');
    fillBox(g, hemX - 2, 10, pz - 1, hemX + 2, 12, pz + 3, brassFn, 'brass');
    fillBox(g, hemX - 2, yEdge + 1, pz - 1, hemX + 2, yEdge + 4, pz + 3, brassFn, 'brass');
    drawBeam6(g, x0, yEdge, pz, x1, yEdge, pz, cedarFn, 'timber', 0, 1, 1);
  }
}

function drawCornerTurret(g, tx, tz, baseH, turretR, stoneFn, sandstoneFn, glazeFn, brassFn, isHero) {
  fillOctagon(g, tx, tz, 2, 12, turretR + 0.6, stoneFn, 'stone');
  fillOctagon(g, tx, tz, 13, baseH, turretR, sandstoneFn, 'ashlar');
  // Turquoise zellige glazed collar frieze beneath dome
  fillOctagon(g, tx, tz, baseH - 7, baseH - 3, turretR + 0.3, glazeFn, 'glaze');
  fillOctagon(g, tx, tz, baseH + 1, baseH + 3, turretR + 0.8, sandstoneFn, 'ashlar');
  // Ribbed glazed turquoise miniature onion dome (`glaze` + brass ribs)
  const domeH = isHero ? 24 : 16;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const bulge = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const r = Math.max(1.4, (turretR - 0.2) * (0.28 + bulge * 0.8) * (1 - t * 0.62));
    fillCylinder(g, tx, tz, baseH + 4 + dy, baseH + 4 + dy, r, glazeFn, 'glaze');
  }
  // Compact proportional brass lotus & crescent finial (never tall skinny poles!)
  const finBase = baseH + 4 + domeH + 1;
  fillBox(g, tx - 2, finBase, tz - 2, tx + 2, finBase + 1, tz + 2, brassFn, 'brass');
  fillBox(g, tx - 1, finBase + 2, tz - 1, tx + 1, finBase + 5, tz + 1, brassFn, 'brass');
  if (isHero) {
    // Graceful compact crescent crown reaching exact y = 111
    fillBox(g, tx - 2, finBase + 5, tz, tx + 2, finBase + 7, tz + 1, brassFn, 'brass');
    fillBox(g, tx - 3, finBase + 7, tz, tx - 2, 111, tz + 1, brassFn, 'brass');
    fillBox(g, tx + 2, finBase + 7, tz, tx + 3, 111, tz + 1, brassFn, 'brass');
    fillBox(g, tx - 1, 108, tz - 1, tx + 1, 111, tz + 1, brassFn, 'brass');
  } else {
    fillBox(g, tx - 2, finBase + 5, tz, tx + 2, finBase + 6, tz + 1, brassFn, 'brass');
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..111 (5.60m), z: 2..133 (6.60m)
  const g = new VoxelCraftGrid(156, 120, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 133;
  const cx = 77.5;
  const cz = 67.5;

  // Warm ochre sandstone, turquoise zellige tile, royal indigo & gold sailcloth, hammered brass
  const sandFn = (x, y, z) => lerpColorHex(0xe2b776, 0xc7914e, hash2(x >> 1, z >> 1, 2411));
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa4663c,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x6a3c22,
    variation: 0.08,
    seed: 2417,
  });
  const sandstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xdca769,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x996836,
    variation: 0.08,
    seed: 2423,
  }), y <= 14 ? 0.9 : 1.0);
  const sandstoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xd8a365,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x946433,
    variation: 0.08,
    seed: 2429,
  }), y <= 14 ? 0.9 : 1.0);
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe3b67a,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x9e7142,
    variation: 0.06,
    seed: 2437,
  });
  const plasterFn = paint('plaster', 0xedd6b0, { plane: 'xy', variance: 0.05 });
  const zelligeFn = (x, y, z) => {
    const p = (Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) % 3;
    return p === 0 ? 0x1e8a92 : p === 1 ? 0x19477d : 0xdcb044;
  };
  const turqGlaze = paint('glaze', 0x1d8a92, { variance: 0.07 });
  const clayJarFn = paint('tile', 0xb66238, { variance: 0.08 });
  const indigoGoldX = (x, y, z) => {
    const band = Math.floor(x / 6) % 2;
    return band === 0 ? lerpColorHex(0x1f3670, 0x2a468a, hash2(x >> 1, z >> 1, 2441)) : lerpColorHex(0xd49d3a, 0xe8b84e, hash2(x >> 1, z >> 1, 2447));
  };
  const indigoGoldZ = (x, y, z) => {
    const band = Math.floor(z / 6) % 2;
    return band === 0 ? lerpColorHex(0x1f3670, 0x2a468a, hash2(x >> 1, z >> 1, 2459)) : lerpColorHex(0xd49d3a, 0xe8b84e, hash2(x >> 1, z >> 1, 2467));
  };
  const rugFn = (x, y, z) => {
    const edge = Math.min(Math.abs(x - 77.5), Math.abs(z - 21));
    if (edge > 18) return 0x1f3168;
    if ((Math.floor(x / 3) + Math.floor(z / 3)) % 2 === 0) return 0x9e252a;
    return 0xe0aa38;
  };
  const cedarFn = paint('timber', 0x5c3a22, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.08 });
  const brassFn = (x, y, z) => lerpColorHex(0xc8952e, 0xf5d672, Math.sin(x * 0.28 + y * 0.26 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2f3034, { variance: 0.05 });
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.38 + z * 0.32) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff3c6 : p > 0.28 ? 0xffba48 : 0xe0761a;
  };

  // ---------------------------------------------------------------------------
  // 1. Desert Sand Apron & Sun-Star Inlaid Sparring Court (y = 0..4, DRY!)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, sandFn, 'sand');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthStone, 'stone');
  fillBox(g, 8, 2, 8, 147, 4, 127, sandstoneXZ, 'ashlar');
  fillBox(g, 54, 2, 126, 101, 4, zMax, sandstoneXZ, 'ashlar');
  fillBox(g, 56, 2, zMax - 3, 99, 3, zMax, plinthStone, 'stone');

  // Intricate dry 8-pointed turquoise, cobalt, ivory & ochre inlaid sun-star mosaic (`y = 4`)
  for (let z = 36; z <= 104; z += 1) {
    for (let x = 44; x <= 111; x += 1) {
      const dx = x - cx;
      const dz = z - 70;
      const r = Math.hypot(dx, dz);
      if (r <= 27 && r >= 25) {
        g.set(x, 4, z, 0x19477d, 'glaze');
      } else if (r < 25 && r >= 21.5) {
        g.set(x, 4, z, 0x1e8a92, 'glaze');
      } else if (r < 21.5) {
        const ang = Math.atan2(dz, dx);
        const star = 11.5 + Math.abs(Math.cos(ang * 4)) * 8.5;
        if (r <= star && r >= star - 2.2) {
          g.set(x, 4, z, 0xe2ad3b, 'glaze');
        } else if (r <= 7.5) {
          g.set(x, 4, z, r <= 3.6 ? 0x1e8a92 : 0xedd6b0, r <= 3.6 ? 'glaze' : 'plaster');
        } else if (Math.abs(Math.cos(ang * 4)) > 0.72 && r < star) {
          g.set(x, 4, z, 0x19477d, 'glaze');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Warm Ochre Courtyard Walls, Zellige Dado & Stepped Desert Merlons
  // ---------------------------------------------------------------------------
  const wx0 = 10;
  const wx1 = 145;
  const wz0 = 10;
  const wz1 = 123;
  // Side & rear walls (`y = 5..46`) with orthogonal ZY masonry on flanks (zero barcode striping!)
  fillBox(g, wx0, 5, wz0, wx0 + 6, 46, wz1, sandstoneZY, 'ashlar');
  fillBox(g, wx1 - 6, 5, wz0, wx1, 46, wz1, sandstoneZY, 'ashlar');
  fillBox(g, wx0, 5, wz0, wx1, 50, wz0 + 7, sandstoneXY, 'ashlar');
  // Front wall wings flanking monumental scalloped entry portal (`x = 46..109`)
  fillBox(g, wx0, 5, wz1 - 6, 47, 46, wz1, sandstoneXY, 'ashlar');
  fillBox(g, 108, 5, wz1 - 6, wx1, 46, wz1, sandstoneXY, 'ashlar');
  // Rusticated base plinth & turquoise zellige dado band circling courtyard interior & exterior
  fillBox(g, wx0 - 1, 5, wz0 - 1, wx1 + 1, 11, wz0 + 8, plinthStone, 'stone');
  fillBox(g, wx0 - 1, 12, wz0 - 1, wx1 + 1, 17, wz0 + 8, zelligeFn, 'glaze');
  fillBox(g, wx0 - 1, 12, wz0, wx0 + 7, 17, wz1, zelligeFn, 'glaze');
  fillBox(g, wx1 - 7, 12, wz0, wx1 + 1, 17, wz1, zelligeFn, 'glaze');
  // Recessed interior plaster panels + exterior scalloped relief pilasters on West/East walls
  for (const bz of [40, 72, 102]) {
    fillBox(g, wx0 + 6, 18, bz - 8, wx0 + 7, 36, bz + 8, plasterFn, 'plaster');
    fillBox(g, wx1 - 7, 18, bz - 8, wx1 - 6, 36, bz + 8, plasterFn, 'plaster');
    // Exterior blind arch trim & pilasters facing street (`SIDE (+X)` polish!)
    fillBox(g, wx0 - 1, 18, bz - 9, wx0, 42, bz - 7, sandstoneZY, 'ashlar');
    fillBox(g, wx1, 18, bz - 9, wx1 + 1, 42, bz - 7, sandstoneZY, 'ashlar');
    fillBox(g, wx0 - 1, 20, bz - 5, wx0 - 1, 36, bz + 5, plasterFn, 'plaster');
    fillBox(g, wx1 + 1, 20, bz - 5, wx1 + 1, 36, bz + 5, plasterFn, 'plaster');
    for (let dx = -6; dx <= 6; dx += 1) {
      const topArch = 36 + Math.round(Math.sqrt(Math.max(0, 36 - dx * dx)) * 0.7);
      fillBox(g, wx0 + 7, 36, bz + dx, wx0 + 7, topArch, bz + dx, zelligeFn, 'glaze');
      fillBox(g, wx1 - 7, 36, bz + dx, wx1 - 7, topArch, bz + dx, zelligeFn, 'glaze');
      if (Math.abs(dx) <= 5) {
        fillBox(g, wx0 - 1, 35, bz + dx, wx0 - 1, topArch - 1, bz + dx, zelligeFn, 'glaze');
        fillBox(g, wx1 + 1, 35, bz + dx, wx1 + 1, topArch - 1, bz + dx, zelligeFn, 'glaze');
      }
    }
  }
  // Stepped desert merlons crowning courtyard walls (`y = 47..53`)
  for (let z = 24; z <= 108; z += 10) {
    for (const mx of [wx0, wx1 - 4]) {
      fillBox(g, mx, 47, z, mx + 4, 50, z + 5, sandstoneXY, 'ashlar');
      fillBox(g, mx + 1, 51, z + 1, mx + 3, 53, z + 4, sandstoneXY, 'ashlar');
    }
  }
  for (let x = 22; x <= 40; x += 9) {
    fillBox(g, x, 47, wz1 - 5, x + 5, 50, wz1, sandstoneXY, 'ashlar');
    fillBox(g, x + 1, 51, wz1 - 4, x + 4, 53, wz1 - 1, sandstoneXY, 'ashlar');
  }
  for (let x = 112; x <= 130; x += 9) {
    fillBox(g, x, 47, wz1 - 5, x + 5, 50, wz1, sandstoneXY, 'ashlar');
    fillBox(g, x + 1, 51, wz1 - 4, x + 4, 53, wz1 - 1, sandstoneXY, 'ashlar');
  }

  // Four octagonal corner buttress turrets with ribbed turquoise glazed cupolas (`y = 111` rear!)
  drawCornerTurret(g, 14, 14, 72, 8.6, plinthStone, sandstoneXY, turqGlaze, brassFn, true);
  drawCornerTurret(g, 141, 14, 72, 8.6, plinthStone, sandstoneXY, turqGlaze, brassFn, true);
  drawCornerTurret(g, 14, 118, 56, 7.8, plinthStone, sandstoneXY, turqGlaze, brassFn, false);
  drawCornerTurret(g, 141, 118, 56, 7.8, plinthStone, sandstoneXY, turqGlaze, brassFn, false);

  // ---------------------------------------------------------------------------
  // 3. Monumental Scalloped Multifoil Entry Portal (`x = 58..97` Clear!)
  // ---------------------------------------------------------------------------
  const pz0 = wz1 - 7;
  const pz1 = wz1 + 2;
  fillBox(g, 46, 5, pz0, 109, 76, pz1, sandstoneXY, 'ashlar');
  fillBox(g, 45, 76, pz0 - 1, 110, 80, pz1 + 1, sandstoneXY, 'ashlar');
  fillBox(g, 48, 70, pz1 + 1, 107, 75, pz1 + 1, zelligeFn, 'glaze');
  // Brass crescent sunburst medallion centered above portal arch
  fillCylinder(g, 77.5, pz1 + 1, 66, 68, 4.5, brassFn, 'brass');
  fillBox(g, 73, 66, pz1 + 1, 82, 68, pz1 + 2, brassFn, 'brass');
  // Carve wide unobstructed scalloped multifoil arch (`x = 58..97`, clear y = 5..59!)
  for (let y = 5; y <= 62; y += 1) {
    for (let x = 58; x <= 97; x += 1) {
      const dx = x - cx;
      const t = Math.abs(dx) / 20;
      const scallop = y >= 48 ? Math.abs(Math.sin(Math.atan2(y - 48, dx) * 5)) * 2.2 : 0;
      const archTop = 49 + 11 * Math.pow(Math.max(0, 1 - t * t), 0.72) + scallop;
      if (y <= archTop) {
        g.clearBox(x, y, pz0 - 2, x, y, pz1 + 2);
      }
    }
  }
  // Carved turquoise-and-gold arch rim molding outlining multifoil portal
  for (let x = 56; x <= 99; x += 1) {
    const dx = x - cx;
    const t = Math.abs(dx) / 20.5;
    if (t > 1.02) continue;
    const ay = Math.round(49 + 12.5 * Math.pow(Math.max(0, 1 - t * t), 0.72));
    fillBox(g, x, ay, pz1 + 1, x, ay + 2, pz1 + 2, zelligeFn, 'glaze');
  }
  // Hanging pierced brass lamp suspended cleanly in scalloped portal peak (`bottom y >= 50` -> clear!)
  drawHangingLantern(g, 77, 63, pz0 + 4, 2, ironFn, 'iron', brassFn, glowFn, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Rear Master's Iwan Arch, Woven Sparring Rug & Crossed Scimitar Crest
  // ---------------------------------------------------------------------------
  fillBox(g, 48, 5, wz0, 107, 68, wz0 + 20, sandstoneXY, 'ashlar');
  fillBox(g, 46, 68, wz0 - 1, 109, 72, wz0 + 21, zelligeFn, 'glaze');
  // Exterior rear sandstone relief & twin blind arches closing rear iwan cleanly
  fillBox(g, 48, 50, wz0 - 1, 107, 67, wz0, sandstoneXY, 'ashlar');
  fillBox(g, 60, 22, wz0 - 1, 95, 48, wz0 - 1, plasterFn, 'plaster');
  fillBox(g, 74, 28, wz0 - 1, 81, 42, wz0 - 1, zelligeFn, 'glaze');
  for (let y = 6; y <= 60; y += 1) {
    for (let x = 56; x <= 99; x += 1) {
      const t = Math.abs(x - cx) / 22;
      const archTop = 44 + 15 * Math.pow(Math.max(0, 1 - t * t), 0.75);
      if (y <= archTop) {
        g.clearBox(x, y, wz0 + 7, x, y, wz0 + 22);
      }
    }
  }
  // Woven indigo/madder/gold dojo mat inside iwan alcove
  fillBox(g, 58, 5, wz0 + 8, 97, 5, wz0 + 22, rugFn, 'silk');
  // Crossed ceremonial brass scimitars emblem mounted on iwan plaster back wall (`z = wz0 + 8`)
  fillBox(g, 60, 18, wz0 + 7, 95, 42, wz0 + 7, plasterFn, 'plaster');
  drawBeam6(g, 68, 22, wz0 + 8, 87, 39, wz0 + 8, brassFn, 'brass', 1, 1, 1);
  drawBeam6(g, 87, 22, wz0 + 8, 68, 39, wz0 + 8, brassFn, 'brass', 1, 1, 1);
  fillCylinder(g, 77.5, wz0 + 8, 29, 32, 3.6, brassFn, 'brass');
  drawHangingLantern(g, 77, 59, wz0 + 15, 3, ironFn, 'iron', brassFn, glowFn, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Indigo-and-Gold Striped Sailcloth Canopies (Open Central Sunlit Oculus!)
  // ---------------------------------------------------------------------------
  drawSailCanopy(g, 16, 48, 24, 112, 48, 55, 1, indigoGoldZ, cedarFn, brassFn);
  drawSailCanopy(g, 107, 139, 24, 112, 48, 55, -1, indigoGoldZ, cedarFn, brassFn);
  // Rear shaded apron linking iwan alcove seamlessly to courtyard sails
  for (let z = 24; z <= 38; z += 1) {
    const t = (z - 24) / 14;
    const cy = Math.round(56 - Math.sin(t * Math.PI) * 2.5 - t * 4);
    fillBox(g, 49, cy, z, 106, cy + 2, z, indigoGoldX, 'fabric');
  }
  drawBeam6(g, 49, 51, 38, 106, 51, 38, cedarFn, 'timber', 0, 1, 1);
  // Two hanging pierced brass lamps under shaded left & right courtyard canopies
  drawHangingLantern(g, 38, 49, 68, 3, ironFn, 'iron', brassFn, glowFn, 'brass');
  drawHangingLantern(g, 116, 49, 68, 3, ironFn, 'iron', brassFn, glowFn, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Brass Practice-Blade Racks, Sand-Filled Striking Jars & Rolled Mats
  // ---------------------------------------------------------------------------
  drawScimitarRack(g, 24, 5, 68, 1, cedarFn, brassFn, ironFn, indigoGoldZ);
  drawScimitarRack(g, 131, 5, 68, -1, cedarFn, brassFn, ironFn, indigoGoldZ);
  // Rolled woven practice mats tucked neatly beside racks
  for (const [mx, mz] of [[24, 92], [131, 92]]) {
    fillBox(g, mx - 2, 5, mz - 7, mx + 2, 9, mz + 7, indigoGoldZ, 'silk');
    fillBox(g, mx - 2, 5, mz - 6, mx + 2, 9, mz - 5, brassFn, 'brass');
    fillBox(g, mx - 2, 5, mz + 5, mx + 2, 9, mz + 6, brassFn, 'brass');
  }
  // **Grounded dry sand-filled conditioning striking jars** (ZERO static fluid!)
  for (const [jx, jz, h, r] of [
    [32, 104, 18, 5.2], [41, 98, 14, 4.4],
    [123, 104, 18, 5.2], [114, 98, 14, 4.4],
    [38, 36, 16, 4.8], [117, 36, 16, 4.8],
  ]) {
    drawSandStrikingJar(g, jx, 5, jz, h, r, clayJarFn, 'tile', sandFn, brassFn);
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_portal_entry_lane`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.5,
      maxZ: 3.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_inlaid_sparring_court`,
      minX: -2.2,
      maxX: 2.2,
      minZ: -1.3,
      maxZ: 2.1,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_iwan_mat_dais`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -2.5,
      maxZ: -1.6,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'silk',
    }),
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: 2.8,
      maxZ: 3.3,
      topY: 0.1,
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
  return finishDojoHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '日尖弯刀庭院武馆',
  nameEn: 'Sunspire Curved-Blade Courtyard Dojo',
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
