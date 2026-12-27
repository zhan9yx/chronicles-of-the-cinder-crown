/**
 * @file src/content/packs/props_civic/regional_guild_signposts_and_banners/signpostsA.js
 * Pure-JS 0.025m micro-voxel sculptors for diegetic town shop signposts 1-3:
 *   1. sgn_copperanvil_smithy_anvil_post    [commonwealth_copperanvil, lighting]
 *   2. sgn_mistfen_apothecary_mortar_post   [neutral_mistfen_apothecary_coven, lighting]
 *   3. sgn_morningstar_tavern_tankard_post  [kingdom_morningstar, lighting]
 *
 * Every signpost is 6-connected via forged iron/bronze chains and scroll brackets,
 * grounded at minY === 0 on stepped stone plinths, uses even-aligned occupied bounds
 * for <=2% (target 0.0%) LOD0-to-LOD1 drift, and emits zero matte/fluid materials.
 */

import {
  boxSafe,
  drawDisc,
  drawEllipsoid,
  drawEvenArcXY,
  drawEvenChain,
  drawEvenColumn,
  drawEvenTube,
  drawOctagon,
  drawStreetLantern,
  finishSignpostProp,
  hash2,
  makeSignpostGrid,
  makeSignpostPalettes,
  setSafe,
  stampEven2,
} from './signpostCraftHelpers.js';

// Helper to draw a sculpted anvil + hammer emblem on either front (+Z) or rear (-Z) face
function stampSmithyAnvilRelief(g, P, z0, z1, xCenter) {
  // Base flared feet (even-aligned, grounded low to leave crisp air gap beneath hammer)
  boxSafe(g, xCenter - 8, 50, z0, xCenter + 7, 51, z1, P.darkIron, 'iron');
  boxSafe(g, xCenter - 6, 52, z0, xCenter + 5, 55, z1, P.anvilBody, 'forged_metal');
  // Waisted anvil neck
  boxSafe(g, xCenter - 4, 56, z0, xCenter + 3, 59, z1, P.anvilBody, 'forged_metal');
  boxSafe(g, xCenter - 6, 60, z0, xCenter + 5, 61, z1, P.anvilBright, 'forged_metal');
  // Flat working face & left heel
  boxSafe(g, xCenter - 8, 62, z0, xCenter + 5, 65, z1, P.anvilBright, 'forged_metal');
  boxSafe(g, xCenter - 8, 64, z0, xCenter + 5, 65, z1, P.silverSteel, 'forged_metal');
  // Tapered right-pointing conical horn
  boxSafe(g, xCenter + 6, 62, z0, xCenter + 9, 65, z1, P.anvilBright, 'forged_metal');
  boxSafe(g, xCenter + 10, 64, z0, xCenter + 11, 65, z1, P.silverSteel, 'forged_metal');
  // Subtle brass maker mark rivet on anvil waist
  boxSafe(g, xCenter - 2, 54, z0, xCenter + 1, 55, z1, P.brass, 'brass');

  // Raised blacksmith hammer tilted cleanly above anvil face (2-vox crisp air gap at y=66..67!)
  boxSafe(g, xCenter - 6, 70, z0, xCenter + 1, 71, z1, P.oakLightXY, 'timber');
  boxSafe(g, xCenter + 2, 68, z0, xCenter + 5, 73, z1, P.silverSteel, 'forged_metal');
  boxSafe(g, xCenter + 4, 70, z0, xCenter + 5, 71, z1, P.silverBright, 'forged_metal');
  // Small glowing forge-spark rune diamond tucked left-under the anvil heel
  boxSafe(g, xCenter - 8, 56, z0, xCenter - 7, 57, z1, P.amberGlowCore, 'emissive_rune');
}

// ============================================================================
// 1. sgn_copperanvil_smithy_anvil_post (commonwealth_copperanvil)
//    Riveted basalt-and-iron forge post, scrolled wrought-iron arm, dual-sided
//    forged-iron blacksmith anvil signboard, and hanging amber forge-lantern.
// ============================================================================
export function buildCopperanvilSmithyAnvilPost(ctx = {}) {
  const id = 'sgn_copperanvil_smithy_anvil_post';
  const mats = [
    'ashlar', 'brass', 'emissive_rune',
    'forged_metal', 'glass', 'iron', 'stone', 'timber',
  ];
  const g = makeSignpostGrid(76, 116, 40, mats);
  const P = makeSignpostPalettes();

  // --- Stepped Basalt & Iron-Clamped Plinth (y = 0..9, even bounds x=10..35, z=8..31) ---
  boxSafe(g, 10, 0, 8, 35, 1, 31, P.basaltXZ, 'stone');
  boxSafe(g, 12, 2, 10, 33, 5, 29, P.basaltXY, 'ashlar');
  boxSafe(g, 14, 6, 12, 31, 9, 27, P.basaltTrim, 'ashlar');
  // Forged iron corner shoes & copper-brass anchor bolts
  for (const sx of [12, 32]) {
    for (const sz of [10, 28]) {
      boxSafe(g, sx, 2, sz, sx + 1, 5, sz + 1, P.darkIron, 'iron');
      boxSafe(g, sx, 6, sz, sx + 1, 7, sz + 1, P.copperWarm, 'brass');
    }
  }
  // Basalt beveled collar & iron foot collar
  boxSafe(g, 16, 10, 14, 29, 11, 25, P.darkIron, 'iron');
  boxSafe(g, 18, 12, 16, 27, 13, 23, P.basaltXY, 'ashlar');
  boxSafe(g, 18, 14, 16, 27, 15, 23, P.darkIronHighlight, 'iron');

  // --- Riveted Stone-and-Iron Forge Column (x=20..25, z=16..21, y=16..95) ---
  boxSafe(g, 20, 16, 16, 25, 93, 21, P.basaltXY, 'ashlar');
  // Four riveted iron corner angle rails running up the shaft
  for (const sx of [18, 26]) {
    for (const sz of [16, 20]) {
      boxSafe(g, sx, 16, sz, sx + 1, 93, sz + 1, P.darkIron, 'iron');
    }
  }
  // Side basalt chamfer faces in Z
  boxSafe(g, 20, 16, 14, 25, 93, 15, P.basaltZY, 'ashlar');
  boxSafe(g, 20, 16, 22, 25, 93, 23, P.basaltZY, 'ashlar');

  // Horizontal forged iron bands with brass rivets along the post
  for (const by of [24, 42, 60, 78, 92]) {
    boxSafe(g, 18, by, 14, 27, by + 1, 23, P.darkIronHighlight, 'iron');
    for (const rx of [18, 22, 26]) {
      boxSafe(g, rx, by, 24, rx + 1, by + 1, 25, P.brass, 'brass');
      boxSafe(g, rx, by, 12, rx + 1, by + 1, 13, P.brass, 'brass');
    }
  }
  // Small glowing amber forge-hearth rune diamond on front face of lower pillar
  boxSafe(g, 22, 32, 22, 23, 35, 23, P.amberGlowCore, 'emissive_rune');
  boxSafe(g, 20, 32, 22, 21, 35, 23, P.brassDark, 'brass');
  boxSafe(g, 24, 32, 22, 25, 35, 23, P.brassDark, 'brass');

  // --- Stepped Cast-Iron Forge Cap & Miniature Anvil-Horn Crest Finial (y=94..109) ---
  boxSafe(g, 16, 94, 12, 29, 95, 25, P.darkIron, 'iron');
  boxSafe(g, 18, 96, 14, 27, 97, 23, P.basaltTrim, 'ashlar');
  boxSafe(g, 20, 98, 16, 25, 99, 21, P.copperWarm, 'brass');
  // Mini top forged anvil crest
  boxSafe(g, 20, 100, 18, 25, 103, 19, P.anvilBody, 'forged_metal');
  boxSafe(g, 18, 104, 18, 27, 107, 19, P.anvilBright, 'forged_metal');
  boxSafe(g, 28, 106, 18, 29, 107, 19, P.silverSteel, 'forged_metal');
  boxSafe(g, 22, 108, 18, 23, 109, 19, P.brassBright, 'brass');

  // --- Cantilevered Wrought-Iron Girder Arm (+X: 26..69) & Counter-Scroll (-X: 6..19) ---
  boxSafe(g, 6, 84, 18, 69, 87, 19, P.darkIron, 'iron');
  boxSafe(g, 26, 88, 18, 67, 89, 19, P.darkIronHighlight, 'iron');
  // Brass rivets along arm flange
  for (let rx = 28; rx <= 64; rx += 6) {
    boxSafe(g, rx, 86, 20, rx + 1, 87, 21, P.brass, 'brass');
    boxSafe(g, rx, 86, 16, rx + 1, 87, 17, P.brass, 'brass');
  }
  // Counter-scroll volute on -X side (x=6..19)
  drawEvenArcXY(g, 12, 81, 18, 5, 5, Math.PI * 0.4, Math.PI * 1.9, P.darkIronHighlight, 'iron', 24);
  boxSafe(g, 6, 84, 18, 7, 89, 19, P.copperWarm, 'brass');

  // Top diagonal tension stay rod from post cap to mid-arm
  drawEvenTube(g, [[26, 94, 18], [50, 88, 18]], P.darkIronHighlight, 'iron');
  stampEven2(g, 50, 88, 18, P.brass, 'brass');

  // Ornate scrolled wrought-iron S-brace under arm (6-connected)
  drawEvenTube(g, [
    [26, 64, 18],
    [30, 68, 18],
    [34, 74, 18],
    [40, 80, 18],
    [46, 84, 18],
  ], P.darkIronHighlight, 'iron');
  // Inner spiral C-volute connecting pillar to brace (welded with brass rosette hub)
  drawEvenArcXY(g, 31, 77, 18, 5, 5, -Math.PI * 0.3, Math.PI * 1.15, P.darkIron, 'iron', 22);
  boxSafe(g, 26, 76, 18, 31, 77, 19, P.copperWarm, 'brass');
  // Decorative tip scroll under end of arm
  boxSafe(g, 68, 82, 18, 69, 89, 19, P.copperWarm, 'brass');

  // --- Hanging Chains Supporting the Blacksmith Anvil Signboard ---
  drawEvenChain(g, 36, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');
  drawEvenChain(g, 52, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');
  stampEven2(g, 36, 76, 18, P.brass, 'brass');
  stampEven2(g, 52, 76, 18, P.brass, 'brass');

  // --- Riveted Oak & Forged-Iron Signboard Plaque (x=32..57, y=48..75, z=16..21) ---
  // Outer iron frame
  boxSafe(g, 32, 48, 16, 57, 75, 21, P.darkIron, 'iron');
  // Chamfered recessed dark-oak stave field (both faces)
  boxSafe(g, 34, 50, 16, 55, 73, 21, P.charredOakXY, 'timber');
  // Brass corner bosses & side straps
  for (const cx of [32, 56]) {
    for (const cy of [48, 74]) {
      boxSafe(g, cx, cy, 16, cx + 1, cy + 1, 21, P.brass, 'brass');
    }
  }
  // Bottom decorative iron pendant lugs (even-aligned)
  boxSafe(g, 34, 46, 18, 35, 47, 19, P.copperWarm, 'brass');
  boxSafe(g, 54, 46, 18, 55, 47, 19, P.copperWarm, 'brass');

  // Bold 2-vox proud Anvil + Hammer emblem on BOTH front (+Z) and rear (-Z)
  stampSmithyAnvilRelief(g, P, 22, 23, 44);
  stampSmithyAnvilRelief(g, P, 14, 15, 44);

  // --- Glowing Amber Forge-Lantern Hanging From Arm Tip (x=64..65, z=18..19) ---
  drawEvenChain(g, 64, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');
  drawStreetLantern(g, 64, 74, 18, {
    coreH: 8,
    half: 2,
    frameCol: P.darkIron,
    frameHi: P.darkIronHighlight,
    frameMat: 'iron',
    accentCol: P.copperWarm,
    accentMat: 'brass',
    glowCol: P.amberGlowCore,
    glassCol: P.amberGlass,
  });

  return finishSignpostProp(id, g, ctx);
}

// Helper to draw emerald-glazed apothecary Mortar & Pestle relief on front/rear faces
function stampMortarPestleRelief(g, P, z0, z1, xCenter) {
  // Mortar foot pedestal
  boxSafe(g, xCenter - 4, 50, z0, xCenter + 3, 51, z1, P.mortarStone, 'ashlar');
  // Rounded porcelain/stone mortar bowl body
  boxSafe(g, xCenter - 6, 52, z0, xCenter + 5, 57, z1, P.ivoryGlaze, 'glaze');
  boxSafe(g, xCenter - 8, 58, z0, xCenter + 7, 61, z1, P.ivoryGlaze, 'glaze');
  // Thick lipped mortar rim
  boxSafe(g, xCenter - 8, 62, z0, xCenter + 7, 63, z1, P.mortarLight, 'ashlar');
  // Subtle recessed dark bowl mouth shadow
  boxSafe(g, xCenter - 6, 62, z0, xCenter + 5, 63, z1, P.mortarStone, 'ashlar');
  // Bold angled pestle rising top-right
  boxSafe(g, xCenter - 2, 62, z0, xCenter + 1, 65, z1, P.mortarLight, 'ashlar');
  boxSafe(g, xCenter, 64, z0, xCenter + 3, 67, z1, P.ivoryGlaze, 'glaze');
  boxSafe(g, xCenter + 2, 66, z0, xCenter + 5, 69, z1, P.ivoryGlaze, 'glaze');
  boxSafe(g, xCenter + 4, 68, z0, xCenter + 7, 71, z1, P.mortarLight, 'ashlar');
  // Sprig of bright medicinal herb leaves flanking left side of mortar
  boxSafe(g, xCenter - 10, 56, z0, xCenter - 9, 61, z1, P.leafBright, 'foliage');
  boxSafe(g, xCenter - 8, 64, z0, xCenter - 7, 65, z1, P.leafBright, 'foliage');
  // Tiny luminous jade essence drop above left rim
  boxSafe(g, xCenter - 6, 66, z0, xCenter - 5, 67, z1, P.jadeGlowCore, 'emissive_rune');
}

// ============================================================================
// 2. sgn_mistfen_apothecary_mortar_post (neutral_mistfen_apothecary_coven)
//    Moss-base gnarled cedar pillar, vine wrap, curved bronze arm, emerald-
//    glazed mortar-and-pestle plaque, and glowing pale-jade herb vial lantern.
// ============================================================================
export function buildMistfenApothecaryMortarPost(ctx = {}) {
  const id = 'sgn_mistfen_apothecary_mortar_post';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
    'glass', 'glaze', 'stone', 'thatch', 'timber',
  ];
  const g = makeSignpostGrid(76, 114, 40, mats);
  const P = makeSignpostPalettes();

  // --- Mossy Marsh-Stone Plinth (y=0..9, even bounds x=10..35, z=8..31) ---
  boxSafe(g, 10, 0, 8, 35, 1, 31, P.mossCobbleXZ, 'stone');
  boxSafe(g, 12, 2, 10, 33, 5, 29, P.mossCobbleXY, 'ashlar');
  boxSafe(g, 14, 6, 12, 31, 7, 27, P.mossCobbleXZ, 'stone');
  // Creeping moss mounds & tufts clinging tightly around plinth edges
  for (const [mx, mz, rx, rz] of [
    [13, 11, 4, 3], [32, 11, 3, 4], [13, 28, 4, 3], [32, 28, 4, 3], [22, 29, 5, 2],
  ]) {
    boxSafe(g, mx - 1, 2, mz - 1, mx + 2, 3, mz + 2, P.mossDark, 'foliage');
    boxSafe(g, mx, 4, mz, mx + 1, 5, mz + 1, P.mossMid, 'foliage');
  }
  // Small pale-tan apothecary shelf fungi on plinth face
  boxSafe(g, 12, 6, 22, 13, 7, 25, P.mossMid, 'foliage');
  boxSafe(g, 14, 8, 22, 15, 9, 25, P.endgrain, 'endgrain');

  // Root-flared cedar base socket
  boxSafe(g, 16, 8, 14, 29, 13, 25, P.cedarDark, 'timber');
  boxSafe(g, 18, 14, 16, 27, 17, 23, P.cedarXY, 'timber');

  // --- Gnarled Cedar Sign-Pillar with Slight Organic Bend & Helical Vine (y=18..95) ---
  for (let y = 18; y <= 95; y += 2) {
    const t = (y - 18) / 77;
    const xShift = Math.round(Math.sin(t * Math.PI) * 1.4) * 2;
    const bx = 20 + (xShift > 0 ? 0 : 0);
    boxSafe(g, bx, y, 16, bx + 5, y + 1, 21, P.cedarXY, 'timber');
    boxSafe(g, bx, y, 14, bx + 5, y + 1, 15, P.cedarZY, 'timber');
    boxSafe(g, bx, y, 22, bx + 5, y + 1, 23, P.cedarZY, 'timber');
    // Subtle burl knot at y=36 and y=66
    if (y === 36 || y === 66) {
      boxSafe(g, bx - 2, y, 18, bx - 1, y + 3, 19, P.endgrain, 'endgrain');
    }
  }
  // Bronze & verdigris binding bands
  for (const by of [24, 52, 82]) {
    boxSafe(g, 18, by, 14, 27, by + 1, 23, by === 52 ? P.bronzePatina : P.bronze, 'brass');
  }
  // Helical climbing apothecary vine wrapping cleanly around the cedar shaft
  const vinePts = [];
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const ang = t * Math.PI * 4.5;
    const vy = 10 + t * 76;
    const vx = 22.5 + Math.cos(ang) * 4.5;
    const vz = 18.5 + Math.sin(ang) * 4.5;
    vinePts.push([vx, vy, vz]);
  }
  drawEvenTube(g, vinePts, P.mossMid, 'foliage');
  // Small bright herb leaves sprouting directly off vine nodes (6-connected)
  for (let i = 3; i < vinePts.length; i += 4) {
    const [vx, vy, vz] = vinePts[i];
    const bx = Math.floor(Math.round(vx) / 2) * 2;
    const by = Math.floor(Math.round(vy) / 2) * 2;
    const bz = Math.floor(Math.round(vz) / 2) * 2;
    const dir = i % 8 === 3 ? 2 : -2;
    stampEven2(g, bx + dir, by, bz, P.leafBright, 'foliage');
  }

  // Beveled cedar crown cap with carved endgrain rings & botanical bronze finial
  boxSafe(g, 18, 94, 14, 27, 97, 23, P.cedarDark, 'timber');
  boxSafe(g, 18, 98, 14, 27, 99, 23, P.endgrain, 'endgrain');
  boxSafe(g, 20, 100, 16, 25, 101, 21, P.bronze, 'brass');
  boxSafe(g, 22, 102, 18, 23, 105, 19, P.bronzeBright, 'brass');
  boxSafe(g, 22, 106, 18, 23, 107, 19, P.leafBright, 'foliage');

  // --- Curved Botanical Bronze Arm (+X: 26..69) & Herb-Bundle Twig Arm (-X: 6..19) ---
  drawEvenTube(g, [
    [26, 82, 18],
    [32, 86, 18],
    [40, 88, 18],
    [48, 88, 18],
    [56, 86, 18],
    [64, 84, 18],
    [68, 86, 18],
  ], P.bronze, 'brass');
  // Underside organic scroll brace
  drawEvenTube(g, [
    [26, 66, 18],
    [30, 72, 18],
    [36, 78, 18],
    [42, 84, 18],
    [46, 86, 18],
  ], P.bronzeDark, 'brass');
  drawEvenArcXY(g, 32, 79, 18, 4, 4, 0, Math.PI * 1.4, P.bronzePatina, 'brass', 18);
  // Subtle bronze leaf flourish welded straight onto top of arch
  stampEven2(g, 42, 90, 18, P.bronzeBright, 'brass');
  stampEven2(g, 42, 92, 18, P.leafBright, 'foliage');
  stampEven2(g, 44, 92, 18, P.leafBright, 'foliage');

  // Counter-balance -X twig bracket with hanging dried herb bundle
  drawEvenTube(g, [[18, 84, 18], [12, 84, 18], [8, 84, 18]], P.bronze, 'brass');
  drawEvenChain(g, 10, 18, 83, 76, P.hempRope, P.hempRopeDark, 'thatch');
  boxSafe(g, 10, 74, 18, 11, 75, 19, P.hempRope, 'thatch');
  // Hanging dried herb bundle (inverted flared foliage cone)
  boxSafe(g, 8, 68, 16, 13, 73, 21, P.herbDried, 'foliage');
  boxSafe(g, 8, 64, 16, 13, 67, 21, P.mossMid, 'foliage');
  boxSafe(g, 6, 64, 18, 7, 67, 19, P.herbDried, 'foliage');

  // --- Hanging Bronze Chains Supporting Emerald Mortar-and-Pestle Signboard ---
  drawEvenChain(g, 36, 18, 85, 76, P.bronzeDark, P.bronzeBright, 'brass');
  drawEvenChain(g, 52, 18, 85, 76, P.bronzeDark, P.bronzeBright, 'brass');

  // --- Emerald-Glazed Apothecary Plaque (x=32..57, y=46..75, z=16..21) ---
  // Antique bronze outer frame
  boxSafe(g, 32, 46, 16, 57, 75, 21, P.bronzeDark, 'brass');
  boxSafe(g, 34, 48, 16, 55, 73, 21, P.emeraldGlazeDeep, 'glaze');
  // Brighter emerald inner ceramic glaze field
  boxSafe(g, 36, 50, 16, 53, 71, 21, P.emeraldGlaze, 'glaze');
  boxSafe(g, 38, 52, 16, 51, 69, 21, P.emeraldGlazeBright, 'glaze');
  // Corner bronze filigree studs
  for (const cx of [32, 56]) {
    for (const cy of [46, 74]) {
      boxSafe(g, cx, cy, 16, cx + 1, cy + 1, 21, P.bronzeBright, 'brass');
    }
  }
  // Curved bronze pendant finial beneath plaque center
  boxSafe(g, 44, 44, 18, 45, 45, 19, P.bronzeBright, 'brass');

  // Bold 2-vox-thick Mortar & Pestle emblem on BOTH faces (+Z and -Z)
  stampMortarPestleRelief(g, P, 22, 23, 44);
  stampMortarPestleRelief(g, P, 14, 15, 44);

  // --- Hanging Pale-Jade Herb Vial Lantern (x=64..65, z=18..19) ---
  drawEvenChain(g, 64, 18, 83, 76, P.bronzeDark, P.bronzeBright, 'brass');
  // Cork/bronze bottle stopper collar + rounded flask silhouette
  boxSafe(g, 62, 74, 16, 67, 75, 21, P.endgrain, 'endgrain');
  boxSafe(g, 62, 70, 16, 67, 73, 21, P.bronze, 'brass');
  // Translucent jade glass neck collar
  boxSafe(g, 60, 68, 14, 69, 69, 23, P.jadeGlass, 'glass');
  // Glowing bulbous herb-potion flask chamber (even-aligned emissive_rune!)
  boxSafe(g, 60, 58, 14, 69, 67, 23, P.jadeGlowCore, 'emissive_rune');
  boxSafe(g, 62, 54, 16, 67, 57, 21, P.jadeGlowEdge, 'emissive_rune');
  // Bronze protective straps around vial corners (leaving 4 glowing jade windows wide open!)
  for (const sx of [58, 68]) {
    for (const sz of [14, 22]) {
      boxSafe(g, sx, 58, sz, sx + 1, 67, sz + 1, P.bronzeDark, 'brass');
    }
  }
  boxSafe(g, 60, 56, 14, 69, 57, 23, P.bronzePatina, 'brass');
  // Vial bottom brass base cup
  boxSafe(g, 62, 52, 16, 67, 53, 21, P.bronzeBright, 'brass');

  return finishSignpostProp(id, g, ctx);
}

// Helper to draw the cheerful foaming oak-and-brass tankard relief on both sign faces
function stampTavernTankardRelief(g, P, z0, z1, xCenter) {
  // Warm barrel-stave oak mug body
  boxSafe(g, xCenter - 6, 52, z0, xCenter + 3, 65, z1, P.tankardWood, 'timber');
  boxSafe(g, xCenter - 4, 52, z0, xCenter - 3, 65, z1, P.tankardShade, 'timber');
  boxSafe(g, xCenter, 52, z0, xCenter + 1, 65, z1, P.tankardShade, 'timber');
  // Gleaming brass barrel hoops binding the tankard
  boxSafe(g, xCenter - 6, 54, z0, xCenter + 3, 55, z1, P.brassBright, 'brass');
  boxSafe(g, xCenter - 6, 62, z0, xCenter + 3, 63, z1, P.brassBright, 'brass');
  // Bold curved mug handle on right side
  boxSafe(g, xCenter + 4, 62, z0, xCenter + 7, 63, z1, P.brass, 'brass');
  boxSafe(g, xCenter + 6, 54, z0, xCenter + 7, 61, z1, P.brass, 'brass');
  boxSafe(g, xCenter + 4, 54, z0, xCenter + 7, 55, z1, P.brass, 'brass');
  // Generous puffy overflowing cream ale foam crown!
  boxSafe(g, xCenter - 8, 66, z0, xCenter + 5, 69, z1, P.foamCream, 'plaster');
  boxSafe(g, xCenter - 6, 70, z0, xCenter + 3, 71, z1, P.foamCream, 'plaster');
  boxSafe(g, xCenter - 4, 72, z0, xCenter + 1, 73, z1, P.foamWarm, 'plaster');
  // Cute dripping foam curls down front-left lip of tankard
  boxSafe(g, xCenter - 8, 60, z0, xCenter - 7, 65, z1, P.foamCream, 'plaster');
  boxSafe(g, xCenter - 4, 62, z0, xCenter - 3, 65, z1, P.foamWarm, 'plaster');
}

// ============================================================================
// 3. sgn_morningstar_tavern_tankard_post (kingdom_morningstar)
//    Carved oak inn-corner signpost topped by pitched copper rain-cap,
//    cantilevered iron scroll holding foaming wooden-and-brass tankard sign,
//    and warm amber coach-lantern.
// ============================================================================
export function buildMorningstarTavernTankardPost(ctx = {}) {
  const id = 'sgn_morningstar_tavern_tankard_post';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
    'glaze', 'iron', 'plaster', 'stone', 'timber',
  ];
  const g = makeSignpostGrid(76, 118, 40, mats);
  const P = makeSignpostPalettes();

  // --- Dressed Cream-Limestone Curb Plinth (y=0..9, even bounds x=10..35, z=8..31) ---
  boxSafe(g, 10, 0, 8, 35, 1, 31, P.limeShade, 'stone');
  boxSafe(g, 12, 2, 10, 33, 5, 29, P.limeXY, 'ashlar');
  boxSafe(g, 14, 6, 12, 31, 7, 27, P.limeXZ, 'ashlar');
  // Small barrel-stave timber collar base strapped with iron hoop
  boxSafe(g, 16, 8, 14, 29, 13, 25, P.oakXY, 'timber');
  boxSafe(g, 16, 10, 14, 29, 11, 25, P.darkIron, 'iron');
  boxSafe(g, 18, 14, 16, 27, 15, 23, P.endgrain, 'endgrain');

  // --- Carved Oak Inn-Corner Signpost (y=16..95) ---
  boxSafe(g, 20, 16, 16, 25, 93, 21, P.oakXY, 'timber');
  boxSafe(g, 20, 16, 14, 25, 93, 15, P.oakZY, 'timber');
  boxSafe(g, 20, 16, 22, 25, 93, 23, P.oakZY, 'timber');
  // Turned chamfered oak dado collars & brass Morningstar trim rings
  for (const by of [24, 48, 72]) {
    boxSafe(g, 18, by, 14, 27, by + 1, 23, P.oakDarkXY, 'timber');
    boxSafe(g, 18, by + 2, 14, 27, by + 3, 23, P.brass, 'brass');
  }
  // Royal sapphire glazed enamel inn-band inlay around mid-shaft
  boxSafe(g, 18, 34, 16, 27, 37, 21, P.lapisGlaze, 'glaze');
  boxSafe(g, 18, 34, 14, 27, 37, 15, P.lapisGlazeBright, 'glaze');
  boxSafe(g, 18, 34, 22, 27, 37, 23, P.lapisGlazeBright, 'glaze');

  // --- Pitched Copper Rain-Cap & Golden Morningstar Finial (y=94..113) ---
  boxSafe(g, 14, 94, 10, 31, 95, 27, P.oakDarkXZ, 'timber');
  boxSafe(g, 12, 96, 8, 33, 97, 29, P.copperVerdigris, 'brass');
  boxSafe(g, 14, 98, 10, 31, 99, 27, P.copperWarm, 'brass');
  boxSafe(g, 16, 100, 12, 29, 101, 25, P.copperBright, 'brass');
  boxSafe(g, 18, 102, 14, 27, 103, 23, P.copperWarm, 'brass');
  boxSafe(g, 20, 104, 16, 25, 105, 21, P.copperVerdigris, 'brass');
  // Finial pedestal & golden orb
  boxSafe(g, 22, 106, 18, 23, 107, 19, P.brassDark, 'brass');
  boxSafe(g, 20, 108, 16, 25, 111, 21, P.brassBright, 'brass');
  boxSafe(g, 22, 112, 18, 23, 113, 19, P.brassBright, 'brass');

  // --- Cantilevered Wrought-Iron Scroll Arm (+X: 26..69) & Tail (-X: 6..19) ---
  boxSafe(g, 6, 84, 18, 69, 87, 19, P.darkIron, 'iron');
  drawEvenArcXY(g, 12, 81, 18, 5, 5, Math.PI * 0.4, Math.PI * 1.9, P.darkIronHighlight, 'iron', 22);
  stampEven2(g, 6, 88, 18, P.brassBright, 'brass');
  stampEven2(g, 68, 88, 18, P.brassBright, 'brass');
  // Upper graceful diagonal arch stay
  drawEvenTube(g, [[26, 92, 18], [46, 88, 18]], P.darkIronHighlight, 'iron');
  // Classic inn C-scroll underside bracket
  drawEvenTube(g, [
    [26, 64, 18],
    [32, 70, 18],
    [38, 78, 18],
    [46, 84, 18],
  ], P.darkIronHighlight, 'iron');
  drawEvenArcXY(g, 31, 76, 18, 5, 5, 0, Math.PI * 1.4, P.darkIron, 'iron', 22);
  boxSafe(g, 26, 76, 18, 31, 77, 19, P.brass, 'brass');

  // --- Hanging Chains Supporting the Foaming Tankard Signboard ---
  drawEvenChain(g, 36, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');
  drawEvenChain(g, 52, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');

  // --- Shaped Arched-Top Inn Signboard (x=32..57, y=46..75, z=16..21) ---
  boxSafe(g, 32, 46, 16, 57, 73, 21, P.darkIron, 'iron');
  boxSafe(g, 36, 74, 16, 53, 75, 21, P.darkIron, 'iron');
  // Deep slate-charcoal signboard field so warm oak/brass/cream tankard pops!
  boxSafe(g, 34, 48, 16, 55, 73, 21, P.slatePlaque, 'ashlar');
  boxSafe(g, 38, 74, 16, 51, 75, 21, P.oakDarkXY, 'timber');
  // Brass rivets at corners
  for (const cx of [32, 56]) {
    for (const cy of [46, 72]) {
      boxSafe(g, cx, cy, 16, cx + 1, cy + 1, 21, P.brassBright, 'brass');
    }
  }
  boxSafe(g, 44, 74, 18, 45, 75, 19, P.brassBright, 'brass');
  boxSafe(g, 44, 44, 18, 45, 45, 19, P.brass, 'brass');

  // Bold 2-vox-thick sculpted Foaming Tankard on BOTH front (+Z) and rear (-Z)
  stampTavernTankardRelief(g, P, 22, 23, 44);
  stampTavernTankardRelief(g, P, 14, 15, 44);

  // --- Warm Amber Coach-Lantern Hanging From Outer Arm Tip (x=64..65, z=18..19) ---
  drawEvenChain(g, 64, 18, 83, 76, P.darkIron, P.darkIronHighlight, 'iron');
  drawStreetLantern(g, 64, 74, 18, {
    coreH: 8,
    half: 2,
    frameCol: P.darkIron,
    frameHi: P.darkIronHighlight,
    frameMat: 'iron',
    accentCol: P.brassBright,
    accentMat: 'brass',
    glowCol: P.amberGlowCore,
    glassCol: P.amberGlass,
  });

  return finishSignpostProp(id, g, ctx);
}
