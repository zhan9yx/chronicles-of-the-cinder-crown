/**
 * @file src/content/packs/subterranean/underdark_and_deepwell_props/underdarkPropsB.js
 * Remaining 2 Underdark & Deepwell subterranean props (vs = 0.03m):
 *   4. udk_karst_darkriver_lantern_piling  (52 x 88 x 52 -> 1.56 x 2.64 x 1.56m)
 *   5. udk_abyssal_obsidian_waymarker_totem (60 x 96 x 56 -> 1.80 x 2.88 x 1.68m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected (`rawPruned === 0`) and grounded `minY === 0` at LOD0 & LOD1.
 */

import {
  VOXEL_SIZE,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCylinderX,
  drawCylinderY,
  drawCylinderZ,
  drawDisc,
  drawEllipsoid,
  drawPolyline6,
  drawRoundedSlab,
  finishUdkProp,
  hash2,
  hash3,
  lerp,
  makeUdkGrid,
  makeUdkPalettes,
  setSafe,
} from './underdarkPropsA.js';

/**
 * Helper: sculpted calcified barnacle cluster (`plaster` shell cones + dark `stone` bore core)
 * clinging onto damp karst wharf stone or timber pilings.
 */
function drawBarnaclePatch(g, cx, cy, cz, normalAxis, normalSign, count, P, seed = 41) {
  for (let i = 0; i < count; i += 1) {
    const u = Math.round((hash2(i * 7, seed, 13) - 0.5) * 6);
    const v = Math.round((hash2(seed, i * 11, 29) - 0.5) * 5);
    const isTall = i % 2 === 0;
    let bx = cx;
    let by = cy;
    let bz = cz;
    if (normalAxis === 'x') {
      by += v;
      bz += u;
      boxSafe(g, bx, by, bz, bx + normalSign, by + 1, bz + 1, P.barnacleShell, 'plaster');
      if (isTall) setSafe(g, bx + normalSign, by, bz, P.barnacleCore, 'stone');
    } else if (normalAxis === 'z') {
      bx += u;
      by += v;
      boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + normalSign, P.barnacleShell, 'plaster');
      if (isTall) setSafe(g, bx, by, bz + normalSign, P.barnacleCore, 'stone');
    } else {
      bx += u;
      bz += v;
      boxSafe(g, bx, by, bz, bx + 1, by + normalSign, bz + 1, P.barnacleShell, 'plaster');
      if (isTall) setSafe(g, bx, by + normalSign, bz, P.barnacleCore, 'stone');
    }
  }
}

/**
 * Helper: open circular wrought-silver chime-ring suspended on a 2x2 chain link
 * so daylight shows cleanly through every ring at both LOD0 & LOD1.
 */
function drawChimeRing(g, cx, yAttach, cz, axis, ringR, P) {
  // 2x2 forged-metal link connecting bracket underside straight to ring crown
  boxSafe(g, cx, yAttach - 4, cz, cx + 1, yAttach, cz + 1, P.steel, 'forged_metal');
  const ringCY = yAttach - 4 - ringR;
  const segs = 28;
  for (let i = 0; i < segs; i += 1) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    if (axis === 'x') {
      drawBeam6(
        g,
        [cx + 0.5, ringCY + Math.sin(a0) * ringR, cz + 0.5 + Math.cos(a0) * ringR],
        [cx + 0.5, ringCY + Math.sin(a1) * ringR, cz + 0.5 + Math.cos(a1) * ringR],
        0.95,
        0.95,
        i % 3 === 0 ? P.silverBright : P.silver,
        'metal'
      );
    } else {
      drawBeam6(
        g,
        [cx + 0.5 + Math.cos(a0) * ringR, ringCY + Math.sin(a0) * ringR, cz + 0.5],
        [cx + 0.5 + Math.cos(a1) * ringR, ringCY + Math.sin(a1) * ringR, cz + 0.5],
        0.95,
        0.95,
        i % 3 === 0 ? P.silverBright : P.silver,
        'metal'
      );
    }
  }
  // Small suspended silver striker bead inside bottom arc (attached to inner ring rim!)
  boxSafe(g, cx, ringCY - ringR + 1, cz, cx + 1, ringCY - ringR + 2, cz + 1, P.silverBright, 'metal');
}

// ============================================================================
// 4. udk_karst_darkriver_lantern_piling (52 x 88 x 52 -> 1.56 x 2.64 x 1.56m)
//    Barnacle-and-salt-encrusted limestone river wharf mooring bollard & timber
//    signal post holding coiled hemp dock rope, iron ring-hook & swinging teal
//    fluorite-crystal emissive_rune fog-beacon.
// ============================================================================
export function buildKarstDarkriverLanternPiling(ctx = {}) {
  const id = 'udk_karst_darkriver_lantern_piling';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
    'glass', 'iron', 'plaster', 'sand', 'stone', 'thatch', 'timber',
  ];
  const g = makeUdkGrid(56, 92, 56, mats, VOXEL_SIZE);
  const P = makeUdkPalettes();

  // 1. Stepped Barnacle-and-Salt-Encrusted Limestone Wharf Foundation (x=2..53, z=2..53, y=0..9)
  // Exact 52 x 52 footprint = 1.56 x 1.56m, grounded strictly at y = 0!
  drawRoundedSlab(g, 2, 2, 53, 53, 0, 5, 7, (x, y, z) => {
    const isEdge = x <= 4 || x >= 51 || z <= 4 || z >= 51;
    if (y <= 2) return isEdge ? P.karstWet(x, y, z) : P.karstDark(x, y, z);
    return Math.abs(x - 27) > Math.abs(z - 27) ? P.karstZY(x, y, z) : P.karstXY(x, y, z);
  }, 'stone');
  drawRoundedSlab(g, 4, 4, 51, 51, 6, 9, 6, (x, y, z) => (
    y === 9 ? P.karstXZ(x, y, z) : P.karstXY(x, y, z)
  ), 'ashlar');

  // Pale karst salt efflorescence crusts & dry wharf river-silt pockets (strictly on solid y=8 slab!)
  for (let z = 5; z <= 50; z += 1) {
    for (let x = 5; x <= 50; x += 1) {
      if (g.get(x, 8, z) === 0) continue;
      const n = hash2(x, z, 23);
      if (n > 0.85) {
        setSafe(g, x, 9, z, P.saltCrust, 'plaster');
      } else if (n < 0.14 && Math.hypot(x - 27, z - 27) > 10) {
        setSafe(g, x, 9, z, P.sand, 'sand');
      }
    }
  }
  // Distinct silt drift along front-right & rear-left corners so `sand` clearly survives LOD1
  drawEllipsoid(g, 44, 9.6, 12, 4.5, 1.3, 4.5, P.sand, 'sand');
  drawEllipsoid(g, 11, 9.6, 44, 4.2, 1.2, 4.2, P.sandWet, 'sand');
  boxSafe(g, 41, 8, 9, 46, 9, 14, P.sand, 'sand');
  boxSafe(g, 8, 8, 41, 13, 9, 46, P.sand, 'sand');
  // Thick calcified barnacle clusters clinging along wet lower wharf risers & corners
  drawBarnaclePatch(g, 14, 4, 52, 'z', 1, 7, P, 11);
  drawBarnaclePatch(g, 38, 5, 52, 'z', 1, 6, P, 19);
  drawBarnaclePatch(g, 52, 4, 24, 'x', 1, 6, P, 29);
  drawBarnaclePatch(g, 3, 5, 30, 'x', -1, 6, P, 37);
  drawBarnaclePatch(g, 26, 4, 3, 'z', -1, 6, P, 43);
  // Salt crust band along waterline step edge (y = 5..6)
  for (let x = 8; x <= 47; x += 4) {
    if (hash2(x, 5, 71) > 0.35) {
      boxSafe(g, x, 5, 51, x + 2, 6, 52, P.saltCrust, 'plaster');
      boxSafe(g, x, 5, 3, x + 2, 6, 4, P.saltCrust, 'plaster');
    }
  }

  // 2. Front-Left Carved Limestone Mooring Bollard (cx=17, cz=35, y=10..32) + Iron Ring-Hook!
  const bx = 17;
  const bz = 35;
  drawCylinderY(g, bx, 10, 14, bz, 6.2, 5.4, P.karstDark, 'stone');
  drawCylinderY(g, bx, 15, 25, bz, 4.9, 4.6, (x, y, z) => (
    hash3(x, y, z, 59) > 0.78 ? P.saltCrust(x, y, z) : P.karstXY(x, y, z)
  ), 'ashlar');
  // Bronze tide-gauge collar band & flaring mushroom bollard cap
  drawCylinderY(g, bx, 25, 26, bz, 5.3, 5.3, P.brass, 'brass');
  drawCylinderY(g, bx, 27, 29, bz, 5.8, 6.4, P.karstXY, 'ashlar');
  drawCylinderY(g, bx, 30, 32, bz, 5.8, 3.8, P.karstXZ, 'stone');
  // Barnacles clinging around bollard foot
  drawBarnaclePatch(g, bx - 5, 12, bz, 'x', -1, 5, P, 53);
  drawBarnaclePatch(g, bx, 13, bz - 5, 'z', -1, 4, P, 61);
  // Heavy bolted forged-iron ring plate & dangling iron mooring ring-hook facing +Z!
  boxSafe(g, bx - 2, 19, bz + 4, bx + 2, 24, bz + 5, P.iron, 'iron');
  boxSafe(g, bx - 1, 21, bz + 5, bx + 1, 23, bz + 7, P.steel, 'forged_metal');
  // Open forged-iron mooring ring hanging smoothly forward from staple
  for (let i = 0; i < 24; i += 1) {
    const a0 = (i / 24) * Math.PI * 2;
    const a1 = ((i + 1) / 24) * Math.PI * 2;
    drawBeam6(
      g,
      [bx + Math.cos(a0) * 2.8, 17.5 + Math.sin(a0) * 3.1, bz + 6.5],
      [bx + Math.cos(a1) * 2.8, 17.5 + Math.sin(a1) * 3.1, bz + 6.5],
      0.85,
      0.85,
      i % 2 === 0 ? P.steelBright : P.ironDark,
      'forged_metal'
    );
  }
  // Forged-iron mooring hook hanging beside the bollard (-X flank)
  drawPolyline6(g, [
    [bx - 5, 22, bz + 2, 1.05],
    [bx - 8, 22, bz + 2, 0.95],
    [bx - 9, 17, bz + 2, 0.95],
    [bx - 7, 14, bz + 2, 0.9],
    [bx - 5, 16, bz + 2, 0.85],
  ], P.steel, 'forged_metal');

  // 3. Coiled Hemp Dock Rope (wrapped around bollard waist + thick resting deck coil!)
  for (let ry = 14; ry <= 19; ry += 1) {
    const rOuter = ry % 2 === 0 ? 6.4 : 6.0;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 4.4 && d <= rOuter && !(dz > 3 && Math.abs(dx) <= 2)) {
          setSafe(g, bx + dx, ry, bz + dz, ry % 2 === 0 ? P.hempRope : P.hempDark, 'thatch');
        }
      }
    }
  }
  // Resting coil of heavy hemp hawser on front-right wharf deck (cx=39, cz=38, y=10..15)
  for (let ry = 10; ry <= 14; ry += 1) {
    const rMax = ry === 14 ? 5.8 : 6.8;
    const rMin = ry === 14 ? 2.8 : 2.0;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rMin && d <= rMax) {
          setSafe(g, 39 + dx, ry, 38 + dz, ry % 2 === 0 ? P.hempRope : P.hempDark, 'thatch');
        }
      }
    }
  }
  // Continuous 6-connected hemp hawser bridging bollard waist right into deck coil!
  drawPolyline6(g, [
    [bx + 5, 16, bz + 1, 1.15],
    [28, 12, 36, 1.1],
    [34, 11, 38, 1.15],
  ], P.hempRope, 'thatch');

  // 4. Tall Weathered Timber Signal Post (cx=28, cz=18, y=8..87 -> 2.64m exact!)
  const px = 28;
  const pz = 18;
  // Heavy iron mounting collar bolted onto limestone wharf deck
  boxSafe(g, px - 7, 10, pz - 7, px + 7, 15, pz + 7, P.ironDark, 'iron');
  boxSafe(g, px - 6, 16, pz - 6, px + 6, 18, pz + 6, P.brass, 'brass');
  // Main stout square-chamfered dark-timber piling shaft (y = 10..81)
  boxSafe(g, px - 4, 10, pz - 4, px + 4, 81, pz + 4, (x, y, z) => (
    y < 28 && hash3(x, y, z, 89) > 0.8 ? P.timberSalt(x, y, z)
      : (Math.abs(x - px) > 3 ? P.timberWharfZY(x, y, z) : P.timberWharfXY(x, y, z))
  ), 'timber');
  // Chamfered corner posts removed cleanly for octagonal piling look
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      clearBoxSafe(g, px + sx, 19, pz + sz, px + sx, 80, pz + sz);
    }
  }
  // Diagonal stout timber knee-struts anchoring post firmly onto wharf deck
  drawBeam6(g, [12, 10, pz], [px - 3, 28, pz], 1.55, 1.35, P.timberWharfXY, 'timber');
  drawBeam6(g, [44, 10, pz], [px + 3, 28, pz], 1.55, 1.35, P.timberWharfXY, 'timber');
  drawBeam6(g, [px, 10, 7], [px, 27, pz - 3], 1.55, 1.35, P.timberWharfZY, 'timber');
  // Iron base foot shoes on knee-struts + barnacles near wet base
  boxSafe(g, 10, 10, pz - 2, 15, 12, pz + 2, P.iron, 'iron');
  boxSafe(g, 41, 10, pz - 2, 46, 12, pz + 2, P.iron, 'iron');
  boxSafe(g, px - 2, 10, 5, px + 2, 12, 10, P.iron, 'iron');
  drawBarnaclePatch(g, px + 4, 22, pz, 'x', 1, 5, P, 83);
  drawBarnaclePatch(g, px, 23, pz + 4, 'z', 1, 4, P, 97);

  // Brass nautical depth-marker bands & forged iron wrap straps up the signal post
  for (const by of [32, 48, 64]) {
    boxSafe(g, px - 5, by, pz - 5, px + 5, by + 1, pz + 5, by === 48 ? P.brassBright : P.iron, by === 48 ? 'brass' : 'iron');
  }
  // Rear forged-iron horn cleat & coiled spare dock line so Back 3/4 view reads richly!
  boxSafe(g, px - 4, 38, pz - 6, px + 4, 40, pz - 4, P.iron, 'iron');
  boxSafe(g, px - 3, 36, pz - 6, px + 3, 37, pz - 5, P.hempRope, 'thatch');
  boxSafe(g, px - 2, 34, pz - 6, px + 2, 35, pz - 5, P.hempDark, 'thatch');
  // Cut endgrain timber top shoulders + overhanging brass cap + pointed iron weather finial (y = 87!)
  boxSafe(g, px - 4, 80, pz - 4, px + 4, 81, pz + 4, P.endgrain, 'endgrain');
  boxSafe(g, px - 5, 82, pz - 5, px + 5, 83, pz + 5, P.brass, 'brass');
  boxSafe(g, px - 3, 84, pz - 3, px + 3, 84, pz + 3, P.iron, 'iron');
  boxSafe(g, px - 1, 85, pz - 1, px + 1, 87, pz + 1, P.steelBright, 'forged_metal');

  // Side timber signal board / wharf marker paddle (left -X at y=58..68, facing river!)
  boxSafe(g, 11, 57, pz - 1, px - 4, 65, pz + 1, P.timberWharfXY, 'timber');
  boxSafe(g, 11, 57, pz - 2, 12, 65, pz + 2, P.endgrain, 'endgrain');
  boxSafe(g, 13, 59, pz + 1, 21, 63, pz + 2, P.brassBright, 'brass');
  boxSafe(g, 16, 60, pz + 2, 18, 62, pz + 2, P.tealGlow, 'emissive_rune');

  // 5. Cantilevered Timber & Iron Davit Arm (+Z over river quay to z=47)
  boxSafe(g, px - 2, 71, pz + 3, px + 2, 75, 48, P.timberWharfZY, 'timber');
  boxSafe(g, px - 2, 71, 47, px + 2, 75, 48, P.endgrain, 'endgrain');
  boxSafe(g, px - 2, 70, 40, px + 2, 76, 44, P.iron, 'iron');
  // Forged-iron upper tension stay rod + lower curved iron scroll brace (6-connected!)
  drawBeam6(g, [px, 80, pz + 3], [px, 75, 44], 0.95, 0.95, P.steel, 'forged_metal');
  drawBeam6(g, [px, 56, pz + 4], [px, 71, 35], 1.15, 1.05, P.iron, 'iron');
  // Riveted brass pulley sheave under davit tip
  boxSafe(g, px - 2, 67, 42, px + 2, 70, 45, P.brass, 'brass');
  drawCylinderX(g, px - 2, px + 2, 68, 43, 1.8, P.brassBright, 'brass');

  // 6. Swinging Teal Fluorite-Crystal Emissive Fog-Beacon (cx=28, cz=43, y=38..67!)
  const lx = px;
  const lz = 43;
  // Thick 2x2 swinging forged-iron chain links descending from brass pulley
  for (let cy = 59; cy <= 67; cy += 1) {
    boxSafe(g, lx - 1, cy, lz - 1, lx, cy, lz, cy % 2 === 0 ? P.steelBright : P.ironDark, 'forged_metal');
  }
  // Tarnished bronze pagoda lantern hood (y=55..59)
  boxSafe(g, lx - 2, 58, lz - 2, lx + 2, 59, lz + 2, P.brassBright, 'brass');
  boxSafe(g, lx - 4, 56, lz - 4, lx + 4, 57, lz + 4, P.brass, 'brass');
  boxSafe(g, lx - 6, 55, lz - 6, lx + 6, 55, lz + 6, P.verdigris, 'brass');
  // Open 4-post wrought-iron lantern cage + heavy bottom cradle & finial drop
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      boxSafe(g, lx + sx, 40, lz + sz, lx + sx, 55, lz + sz, P.iron, 'iron');
    }
  }
  boxSafe(g, lx - 5, 40, lz - 5, lx + 5, 41, lz + 5, P.ironDark, 'iron');
  boxSafe(g, lx - 3, 39, lz - 3, lx + 3, 39, lz + 3, P.brass, 'brass');
  boxSafe(g, lx - 1, 37, lz - 1, lx + 1, 38, lz + 1, P.steel, 'forged_metal');
  // Protective clear translucent glass lantern window panes between iron cage posts
  for (let y = 42; y <= 54; y += 1) {
    for (let d = -4; d <= 4; d += 1) {
      if (Math.abs(d) === 0 || Math.abs(d) === 4 || y === 48) {
        setSafe(g, lx + d, y, lz - 5, P.cyanGlass, 'glass');
        setSafe(g, lx + d, y, lz + 5, P.cyanGlass, 'glass');
        setSafe(g, lx - 5, y, lz + d, P.cyanGlass, 'glass');
        setSafe(g, lx + 5, y, lz + d, P.cyanGlass, 'glass');
      }
    }
  }
  // Dramatic Faceted Double-Terminated TEAL FLUORITE CRYSTAL core (4x12x4 -> survives LOD1!)
  for (let y = 42; y <= 54; y += 1) {
    const t = Math.abs(y - 48) / 6;
    const rad = lerp(3.4, 1.3, t * t);
    const ir = Math.ceil(rad + 0.3);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= rad + 0.9) {
          setSafe(
            g,
            lx + dx,
            y,
            lz + dz,
            (Math.abs(dx) + Math.abs(dz) <= 1.5 || t < 0.35) ? P.tealCore : P.tealGlow,
            'emissive_rune'
          );
        }
      }
    }
  }

  return finishUdkProp(id, g, ctx, {
    archetype: 'karst_darkriver_lantern_piling',
    biomeId: 'deepwell_salt_karst_darkriver',
    polityId: 'commonwealth_copperanvil',
  });
}

// ============================================================================
// 5. udk_abyssal_obsidian_waymarker_totem (60 x 96 x 56 -> 1.80 x 2.88 x 1.68m)
//    Chiseled faceted black-obsidian cavern trail cairn inlaid with 2-vox deep
//    directional violet-cyan emissive_rune glyph arrows, chained silver
//    chime-rings & glowing shelf-mushroom cluster.
// ============================================================================
export function buildAbyssalObsidianWaymarkerTotem(ctx = {}) {
  const id = 'udk_abyssal_obsidian_waymarker_totem';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glaze',
    'metal', 'plaster', 'sand', 'scale', 'soil', 'stone',
  ];
  const g = makeUdkGrid(64, 100, 60, mats, VOXEL_SIZE);
  const P = makeUdkPalettes();
  const cx = 32; // occupied X: 2..61 = 60 vox = 1.80m
  const cz = 30; // occupied Z: 2..57 = 56 vox = 1.68m

  // 1. Multi-Layered Stacked Faceted Obsidian Cairn Dais (y = 0..16, exact 60 x 56!)
  drawRoundedSlab(g, 2, 2, 61, 57, 0, 5, 11, (x, y, z) => (
    y <= 2 ? P.obsRoughXY(x, y, z) : P.obsRoughXZ(x, y, z)
  ), 'stone');
  // Cohesive cavern loam & pale karst gravel drift patches hugging cairn boulders (`soil`, `sand`)
  drawEllipsoid(g, 13, 5.1, 45, 7.5, 1.3, 6.5, P.sand, 'sand');
  drawEllipsoid(g, 49, 5.1, 14, 7.0, 1.2, 6.0, P.soil, 'soil');
  drawEllipsoid(g, 48, 5.1, 46, 6.5, 1.2, 5.8, P.soilSpore, 'soil');
  drawEllipsoid(g, 15, 5.0, 14, 5.8, 1.0, 5.2, P.sandWet, 'sand');
  boxSafe(g, 9, 4, 42, 17, 5, 49, P.sand, 'sand');
  boxSafe(g, 45, 4, 10, 53, 5, 17, P.soil, 'soil');
  boxSafe(g, 44, 4, 42, 52, 5, 49, P.soilSpore, 'soil');

  // Second angular stepped obsidian plinth layer with glossy volcanic-glass bevels
  drawRoundedSlab(g, 10, 10, 53, 49, 6, 11, 9, (x, y, z) => (
    Math.abs(x - cx) > Math.abs(z - cz) ? P.obsAshlarZY(x, y, z) : P.obsAshlarXY(x, y, z)
  ), 'ashlar');
  drawRoundedSlab(g, 15, 15, 48, 44, 12, 16, 7, P.obsTrim, 'stone');

  // Stacked angular obsidian cairn boulders ringing dais corners (grounding silhouette!)
  const cairnRocks = [
    [13, 8, 17, 5.5, 4.2, 5.0],
    [49, 8, 41, 5.8, 4.5, 5.2],
    [48, 8, 17, 4.8, 3.8, 4.6],
    [14, 7, 41, 4.6, 3.5, 4.8],
    [29, 7, 48, 4.2, 3.0, 3.6],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of cairnRocks) {
    drawEllipsoid(g, rx, ry, rz, sx, sy, sz, (x, y, z) => (
      y > ry + 1 ? P.obsGlaze(x, y, z) : P.obsRoughXY(x, y, z)
    ), rx % 2 === 0 ? 'glaze' : 'stone');
  }

  // 2. Soaring Chiseled Faceted Black-Obsidian Monolith Spire (y = 14..95 -> 2.88m exact!)
  const halfAtY = (y) => {
    const t = Math.max(0, Math.min(1, (y - 14) / 70));
    return Math.round(lerp(11.0, 6.2, t));
  };
  for (let y = 14; y <= 84; y += 1) {
    const hw = halfAtY(y);
    const hz = Math.max(5, hw - 1);
    const bevel = y > 68 ? 3 : 4;
    for (let dz = -hz; dz <= hz; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hz - bevel) continue;
        const onOuter = Math.abs(dx) === hw || Math.abs(dz) === hz || Math.abs(dx) + Math.abs(dz) >= hw + hz - bevel - 1;
        const isNotch = y === 30 || y === 50 || y === 70;
        if (isNotch && onOuter && (Math.abs(dx) === hw || Math.abs(dz) === hz)) continue;
        const isGlossFacet = Math.abs(dx) + Math.abs(dz) >= hw + hz - bevel - 2;
        if (isGlossFacet && y % 8 < 5) {
          setSafe(g, cx + dx, y, cz + dz, P.obsGlaze, 'glaze');
        } else if (onOuter) {
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            Math.abs(dx) > Math.abs(dz) ? P.obsAshlarZY : P.obsAshlarXY,
            'ashlar'
          );
        } else {
          setSafe(g, cx + dx, y, cz + dz, P.obsRoughXY, 'stone');
        }
      }
    }
  }
  // Dramatic asymmetric chiseled double-pointed obsidian blade crown (y = 85..95 -> 2.88m exact!)
  for (let i = 0; i <= 11; i += 1) {
    const y = 84 + i;
    const hw = Math.max(1, Math.round(lerp(6, 1, i / 11)));
    const hz = Math.max(1, Math.round(lerp(5, 1, i / 11)));
    boxSafe(g, cx - hw, y, cz - hz, cx + hw, y, cz + hz, i > 6 ? P.obsGlaze : P.obsEdge, i > 6 ? 'glaze' : 'stone');
  }
  // Twin side obsidian crystal shoulder horns framing the blade crown
  drawBeam6(g, [cx - 5, 80, cz], [cx - 9, 89, cz], 2.0, 0.9, P.obsGlaze, 'glaze');
  drawBeam6(g, [cx + 5, 80, cz], [cx + 9, 88, cz], 2.0, 0.9, P.obsGlaze, 'glaze');
  // Tip highlight crest at y = 95
  boxSafe(g, cx - 1, 93, cz - 1, cx + 1, 95, cz + 1, P.obsGlaze, 'glaze');

  // 3. Wrought-Silver Chime Collar Bands & Horned Brackets + Chained Silver Chime-Rings!
  for (const bandY of [38, 59]) {
    const hw = halfAtY(bandY);
    const hz = Math.max(5, hw - 1);
    boxSafe(g, cx - hw - 1, bandY, cz - hz - 1, cx + hw + 1, bandY + 2, cz + hz + 1, P.silver, 'metal');
    boxSafe(g, cx - hw - 1, bandY + 1, cz - 2, cx + hw + 1, bandY + 1, cz + 2, P.steel, 'forged_metal');
  }
  // Upper symmetrical horned wrought-silver chime arms (-X and +X) carrying open chime rings!
  for (const sx of [-1, 1]) {
    const hw = halfAtY(60);
    const ax0 = cx + sx * (hw + 1);
    const ax1 = cx + sx * (hw + 14);
    drawPolyline6(g, [
      [ax0, 60, cz, 1.35],
      [ax0 + sx * 6, 63, cz, 1.15],
      [ax1, 61, cz, 1.05],
    ], P.silverBright, 'metal');
    // Brace bar underneath
    drawBeam6(g, [ax0, 54, cz], [ax0 + sx * 9, 62, cz], 0.95, 0.9, P.steel, 'forged_metal');
    // Suspended chained open silver chime-ring (daylight visible through ring!)
    drawChimeRing(g, ax1 - (sx > 0 ? 1 : 0), 60, cz - 1, 'z', 4.5, P);

    // Lower diagonal side-arm chimes on front-facing/side angle (y = 39)
    const hwLow = halfAtY(39);
    const lx0 = cx + sx * (hwLow + 1);
    const lx1 = cx + sx * (hwLow + 10);
    drawBeam6(g, [lx0, 40, cz], [lx1, 39, cz], 1.15, 0.95, P.silver, 'metal');
    drawChimeRing(g, lx1 - (sx > 0 ? 1 : 0), 38, cz - 1, 'z', 3.4, P);
  }

  // Front Brass Directional Compass-Rose Medallion bolted onto base plinth (+Z, y=16..24)
  drawCylinderZ(g, cx, 20, cz + 9, cz + 11, 4.4, P.brass, 'brass');
  boxSafe(g, cx - 1, 16, cz + 11, cx + 1, 24, cz + 12, P.brassBright, 'brass');
  boxSafe(g, cx - 4, 19, cz + 11, cx + 4, 21, cz + 12, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 19, cz + 12, cx + 1, 21, cz + 12, P.cyanCore, 'emissive_rune');

  // 4. 2-Vox-Deep Directional Violet-Cyan Emissive Glyph Arrows on ALL 4 Faces!
  // Strictly even-aligned & 2 voxels deep into the obsidian face so LOD1 preserves every arrow crisply!
  const stampFrontBack = (signZ, u0, y0, u1, y1, colFn) => {
    for (let y = y0; y <= y1; y += 1) {
      const hz = Math.max(5, halfAtY(y) - 1);
      const zOut = cz + signZ * hz;
      const zIn = cz + signZ * (hz - 1);
      boxSafe(g, cx + u0, y, Math.min(zIn, zOut), cx + u1, y, Math.max(zIn, zOut), colFn, 'emissive_rune');
    }
  };
  const stampLeftRight = (signX, u0, y0, u1, y1, colFn) => {
    for (let y = y0; y <= y1; y += 1) {
      const hw = halfAtY(y);
      const xOut = cx + signX * hw;
      const xIn = cx + signX * (hw - 1);
      boxSafe(g, Math.min(xIn, xOut), y, cz + u0, Math.max(xIn, xOut), y, cz + u1, colFn, 'emissive_rune');
    }
  };

  // Front (+Z) & Back (-Z): Bold upward directional trail arrow + violet shaft + cyan tip
  for (const sZ of [1, -1]) {
    // Lower violet waymarker diamond (y=26..33)
    stampFrontBack(sZ, -1, 26, 0, 33, P.violetGlow);
    stampFrontBack(sZ, -3, 28, 2, 31, P.violetCore);
    // Middle trail shaft (y=43..55)
    stampFrontBack(sZ, -1, 43, 0, 55, P.violetGlow);
    // Upper blazing cyan directional arrowhead with crisp wide arrow barbs (y=65..78)
    stampFrontBack(sZ, -1, 65, 0, 78, P.cyanCore);
    stampFrontBack(sZ, -3, 70, -1, 72, P.cyanGlow);
    stampFrontBack(sZ, 0, 70, 2, 72, P.cyanGlow);
    stampFrontBack(sZ, -2, 73, 1, 75, P.cyanCore);
    stampFrontBack(sZ, -4, 67, -2, 69, P.cyanGlow);
    stampFrontBack(sZ, 1, 67, 3, 69, P.cyanGlow);
    stampFrontBack(sZ, -5, 65, -3, 67, P.cyanCore);
    stampFrontBack(sZ, 2, 65, 4, 67, P.cyanCore);
  }
  // Right (+X): Bold right-pointing fork chevron glyph (y=44..55 and y=66..76)
  stampLeftRight(1, -2, 44, -1, 55, P.violetGlow);
  stampLeftRight(1, -1, 48, 2, 51, P.cyanCore);
  stampLeftRight(1, -2, 66, -1, 76, P.cyanGlow);
  stampLeftRight(1, 0, 68, 2, 74, P.cyanCore);
  // Left (-X): Bold abyssal diamond warning rune + directional chevron
  stampLeftRight(-1, -1, 44, 0, 55, P.violetCore);
  stampLeftRight(-1, -3, 48, 2, 51, P.violetGlow);
  stampLeftRight(-1, -1, 66, 0, 76, P.cyanCore);
  stampLeftRight(-1, -2, 69, 1, 72, P.cyanGlow);

  // 5. Glowing Shelf-Mushroom Clusters sprouting from obsidian cairn fissures!
  const drawShelfMushroom = (sx, sy, sz, rx, rz, dirX, dirZ) => {
    const irx = Math.ceil(rx + 0.5);
    const irz = Math.ceil(rz + 0.5);
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        // Fan bias projecting outward away from monolith trunk
        if (dirX !== 0 && dx * dirX < -rx * 0.45) continue;
        if (dirZ !== 0 && dz * dirZ < -rz * 0.45) continue;
        const dist = Math.hypot(dx / rx, dz / rz);
        // Dark plum-indigo mushroom cap (`scale`)
        setSafe(g, sx + dx, sy + 1, sz + dz, dist > 0.65 ? P.shelfCapMid : P.shelfCapDark, 'scale');
        // Pale ribbed mycelium underside (`plaster`)
        setSafe(g, sx + dx, sy, sz + dz, P.myceliumGill, 'plaster');
        // Bold bioluminescent violet-cyan rim along outer fan lip (`emissive_rune`)
        if (dist >= 0.64) {
          setSafe(g, sx + dx, sy, sz + dz, (dx + dz) % 2 === 0 ? P.cyanCore : P.violetGlow, 'emissive_rune');
        }
      }
    }
    // Thick mycelium shelf root bracket locking firmly into obsidian wall
    boxSafe(g, sx - 1, sy - 1, sz - 1, sx + 1, sy + 1, sz + 1, P.myceliumWarm, 'plaster');
  };

  // Prominent tiered cluster on front-left & side obsidian trunk (survives LOD1!)
  drawShelfMushroom(cx - 10, 18, cz + 4, 7.6, 6.4, -1, 1);
  drawShelfMushroom(cx - 11, 25, cz + 2, 6.4, 5.4, -1, 0);
  drawShelfMushroom(cx - 10, 32, cz + 3, 5.2, 4.4, -1, 1);
  // Secondary cluster on rear-right fissure so Back 3/4 view glows vibrantly!
  drawShelfMushroom(cx + 10, 17, cz - 4, 7.2, 6.0, 1, -1);
  drawShelfMushroom(cx + 10, 24, cz - 3, 5.8, 5.0, 1, -1);
  drawShelfMushroom(cx + 9, 31, cz - 5, 4.6, 4.2, 1, -1);
  // Small glowing button mushrooms sprouting on dais soil pockets
  for (const [mx, mz, mh, col] of [
    [13, 44, 10, P.cyanCore],
    [16, 46, 8, P.violetCore],
    [49, 13, 10, P.violetGlow],
    [45, 11, 8, P.cyanGlow],
  ]) {
    boxSafe(g, mx, 5, mz, mx + 1, mh - 1, mz + 1, P.myceliumPale, 'plaster');
    drawEllipsoid(g, mx + 0.5, mh, mz + 0.5, 2.3, 1.5, 2.3, col, 'emissive_rune');
  }

  return finishUdkProp(id, g, ctx, {
    archetype: 'abyssal_obsidian_waymarker_totem',
    biomeId: 'underdark_mycelium_cavern',
    polityId: 'underdark_drow_enclave',
  });
}

export const UNDERDARK_PROPS_B_BUILDERS = Object.freeze({
  udk_karst_darkriver_lantern_piling: buildKarstDarkriverLanternPiling,
  udk_abyssal_obsidian_waymarker_totem: buildAbyssalObsidianWaymarkerTotem,
});
