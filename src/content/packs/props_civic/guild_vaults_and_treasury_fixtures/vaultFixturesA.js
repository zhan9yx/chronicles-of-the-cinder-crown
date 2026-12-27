/**
 * @file src/content/packs/props_civic/guild_vaults_and_treasury_fixtures/vaultFixturesA.js
 * Pure-JS 0.025m micro-voxel sculptors for guild vaults & treasury fixtures 1-3:
 *   1. vlt_morningstar_royal_charter_safe      [kingdom_morningstar, storage_chest]
 *   2. vlt_copperanvil_runelock_mithril_vault  [commonwealth_copperanvil, storage_chest]
 *   3. vlt_sunspire_spice_and_gem_counting_desk [sunspire_sultanate, counter]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0,
 * LOD1 & downsampled grid, even-aligned for 0.00% drift, drawCalls <= 12,
 * zero matte_voxel, zero static fluids, RGB <= 0xf0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenChainVertical,
  drawEvenColumn,
  drawEvenDiscXY,
  drawEvenOctagonSlab,
  drawEvenTube,
  drawSpokedVaultWheelXY,
  drawToothedGearXY,
  drawTreasuryLantern,
  finishVaultProp,
  hash2,
  makeVaultGrid,
  makeVaultPalettes,
  setSafe,
  stampEven2,
} from './vaultCraftHelpers.js';

// Shared helper: stack of shimmering gold sovereign rolls + loose coin mound
function drawGoldSovereignRolls(g, P, x0, yBase, z0) {
  // Bottom row: 3 side-by-side paper/brass banded coin rolls (6x2x8 each? no, 4x4x8 even-aligned)
  for (let i = 0; i < 3; i += 1) {
    const rx = x0 + i * 4;
    boxSafe(g, rx, yBase, z0, rx + 3, yBase + 3, z0 + 7, P.goldMid, 'brass');
    // Ribbed bright coin rims along sides & front faces
    boxSafe(g, rx + 1, yBase + 1, z0 + 7, rx + 2, yBase + 2, z0 + 7, P.goldBright, 'brass');
    boxSafe(g, rx, yBase + 1, z0 + 2, rx + 3, yBase + 2, z0 + 3, P.brassDark, 'brass');
    boxSafe(g, rx, yBase + 2, z0 + 5, rx + 3, yBase + 3, z0 + 6, P.goldBright, 'brass');
  }
  // Upper stacked roll nestled over left pair
  boxSafe(g, x0 + 2, yBase + 4, z0, x0 + 5, yBase + 7, z0 + 7, P.goldBright, 'brass');
  boxSafe(g, x0 + 2, yBase + 5, z0 + 2, x0 + 5, yBase + 6, z0 + 3, P.brassDark, 'brass');
  // Small stepped coin stack next to it
  boxSafe(g, x0 + 8, yBase + 4, z0 + 2, x0 + 11, yBase + 5, z0 + 5, P.goldBright, 'brass');
  boxSafe(g, x0 + 8, yBase + 6, z0 + 2, x0 + 9, yBase + 7, z0 + 3, P.goldMid, 'brass');
}

// ============================================================================
// 1. vlt_morningstar_royal_charter_safe (kingdom_morningstar)
//    Fluted ivory-marble & riveted iron royal charter safe with spoked gilded
//    vault wheel, crimson velvet seal cushions, stacked gold sovereign rolls,
//    and warm sanctuary brass lantern (emissive_rune).
//    Exact occupied bounds: x:4..75 (72 -> 1.80m), y:0..87 (88 -> 2.20m), z:6..49 (44 -> 1.10m)
// ============================================================================
export function buildMorningstarRoyalCharterSafe(ctx = {}) {
  const id = 'vlt_morningstar_royal_charter_safe';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'iron', 'silk', 'stone', 'tile', 'timber',
  ];
  const g = makeVaultGrid(80, 96, 56, mats);
  const P = makeVaultPalettes();

  // --- Stepped Royal Ivory-Marble & Dark-Slate Plinth (y=0..5, x:4..75, z:6..49) ---
  boxSafe(g, 4, 0, 6, 75, 1, 49, P.ivoryDarkBase, 'stone');
  // Chamfered corner accent bevels carved subtly along top lip while keeping base bounds 4..75, 6..49
  boxSafe(g, 6, 2, 8, 73, 3, 47, P.ivoryPlinthXY, 'ashlar');
  boxSafe(g, 8, 4, 10, 71, 5, 45, P.ivoryMarbleXZ, 'ashlar');
  // Subtle crimson marble inlay runner along front apron step
  boxSafe(g, 14, 2, 46, 53, 3, 47, P.royalTileCrimson, 'tile');
  // Brass kick-plate rivets along front plinth
  for (let x = 10; x <= 68; x += 6) {
    boxSafe(g, x, 2, 47, x + 1, 2, 47, P.brassMid, 'brass');
  }

  // --- Main Ivory-Marble Safe Vault Carcass (x:8..53, y:6..61, z:10..41) ---
  boxSafe(g, 10, 6, 12, 51, 59, 39, P.ivoryMarbleXY, 'ashlar');
  // Side and rear marble panels with orthogonal face grain
  boxSafe(g, 10, 6, 12, 11, 59, 39, P.ivoryMarbleZY, 'ashlar');
  boxSafe(g, 50, 6, 12, 51, 59, 39, P.ivoryMarbleZY, 'ashlar');
  // Dark-slate base skirt band wrapped around the safe
  boxSafe(g, 8, 6, 10, 53, 9, 41, P.ivoryPlinthXY, 'stone');
  // Corner riveted iron armor straps framing all four edges
  for (const cx of [8, 50]) {
    for (const cz of [10, 38]) {
      boxSafe(g, cx, 6, cz, cx + 3, 59, cz + 3, P.dwarfIron, 'iron');
      // Fluted ivory marble pilasters flanking front/back inner faces
      const innerX = cx === 8 ? 12 : 46;
      boxSafe(g, innerX, 10, cz, innerX + 3, 57, cz + 3, P.ivoryMarbleXY, 'ashlar');
      // Gilded brass pilaster base collar & Corinthian-style capital
      boxSafe(g, innerX, 10, cz, innerX + 3, 11, cz + 3, P.brassMid, 'brass');
      boxSafe(g, innerX, 56, cz, innerX + 3, 57, cz + 3, P.brassBright, 'brass');
    }
  }
  // Raised brass rivet studs running up all four corner iron straps
  for (let y = 12; y <= 54; y += 6) {
    for (const rx of [9, 52]) {
      setSafe(g, rx, y, 41, P.brassBright, 'brass');
      setSafe(g, rx, y, 10, P.brassMid, 'brass');
    }
    for (const rz of [11, 40]) {
      setSafe(g, 8, y, rz, P.brassBright, 'brass');
      setSafe(g, 53, y, rz, P.brassMid, 'brass');
    }
  }

  // Horizontal wrought-iron binding bands wrapping 360 degrees
  for (const by of [18, 48]) {
    boxSafe(g, 8, by, 10, 53, by + 1, 41, P.dwarfIronMid, 'iron');
  }

  // --- Side Wall Iron Carry Handles & Brass Seal Plates (welded flush into x=10 wall!) ---
  boxSafe(g, 6, 30, 22, 10, 35, 29, P.brassDark, 'brass');
  boxSafe(g, 6, 32, 24, 9, 33, 27, P.goldBright, 'brass');
  boxSafe(g, 8, 28, 22, 10, 37, 29, P.dwarfIron, 'iron');
  // Rear iron X-brace straps & recessed brass louver vents for 360 silhouette richness
  boxSafe(g, 14, 16, 10, 47, 51, 11, P.dwarfIronVoid, 'iron');
  boxSafe(g, 16, 18, 11, 45, 49, 11, P.ivoryMarbleXY, 'ashlar');
  for (let vy = 22; vy <= 44; vy += 4) {
    boxSafe(g, 22, vy, 11, 39, vy + 1, 11, P.brassDark, 'brass');
  }
  drawEvenTube(g, [[14, 16, 10], [46, 48, 10]], P.dwarfIronHi, 'iron');
  drawEvenTube(g, [[46, 16, 10], [14, 48, 10]], P.dwarfIronHi, 'iron');
  // Central rear gilded lock medallion anchoring X-brace intersection
  boxSafe(g, 28, 30, 10, 33, 35, 11, P.brassMid, 'brass');
  boxSafe(g, 30, 32, 10, 31, 33, 10, P.goldBright, 'brass');
  // Crimson heraldic banner tile inset on left flank wall
  boxSafe(g, 10, 24, 20, 10, 42, 31, P.royalTileCrimson, 'tile');
  boxSafe(g, 10, 30, 24, 10, 36, 27, P.goldBright, 'brass');

  // --- Deep Recessed Front Vault Door & Iron Jambs (z=38..45) ---
  // Thick riveted iron door surround
  boxSafe(g, 14, 10, 40, 47, 55, 43, P.dwarfIron, 'iron');
  clearBoxSafe(g, 18, 14, 42, 43, 51, 43);
  // Recessed dark-steel door leaf with beveled gilded inner trim
  boxSafe(g, 18, 14, 40, 43, 51, 41, P.dwarfIronMid, 'iron');
  boxSafe(g, 18, 14, 42, 43, 15, 42, P.brassMid, 'brass');
  boxSafe(g, 18, 50, 42, 43, 51, 42, P.brassMid, 'brass');
  boxSafe(g, 18, 14, 42, 19, 51, 42, P.brassMid, 'brass');
  boxSafe(g, 42, 14, 42, 43, 51, 42, P.brassMid, 'brass');
  // 3 heavy external iron barrel hinges along right jamb
  for (const hy of [18, 32, 46]) {
    boxSafe(g, 44, hy, 42, 47, hy + 5, 45, P.dwarfIronHi, 'iron');
    boxSafe(g, 44, hy + 2, 45, 47, hy + 3, 45, P.goldBright, 'brass');
  }
  // Horizontal steel locking bolts engaging into left jamb recesses
  for (const by of [20, 32, 44]) {
    boxSafe(g, 16, by, 42, 19, by + 1, 43, P.mithrilBright, 'iron');
  }
  // Brass dial plate & royal keyhole escutcheon above-right of wheel
  boxSafe(g, 34, 42, 42, 39, 47, 43, P.brassBright, 'brass');
  boxSafe(g, 36, 44, 43, 37, 45, 43, P.dwarfIronVoid, 'iron');
  // Spoked gilded vault wheel (8-spoke turning wheel protruding at z=44..47)
  drawSpokedVaultWheelXY(g, 30, 32, 44, 8, P.goldBright, P.brassBright, P.goldMid, 'brass');
  // Crimson velvet inlay backing ring inside vault wheel hub
  boxSafe(g, 26, 28, 42, 35, 37, 42, P.royalVelvet, 'silk');
  // Twin vertical brass crest trims flanking door bottom
  boxSafe(g, 20, 16, 42, 23, 19, 43, P.goldMid, 'brass');
  boxSafe(g, 38, 16, 42, 41, 19, 43, P.goldMid, 'brass');

  // --- Stepped Marble Cornice & Arched Royal Pediment Crest (y=60..79) ---
  boxSafe(g, 6, 60, 8, 55, 63, 43, P.ivoryMarbleXZ, 'ashlar');
  boxSafe(g, 8, 64, 10, 53, 65, 41, P.brassMid, 'brass');
  // Sculpted classical cornice dentils along front face
  for (let x = 10; x <= 50; x += 4) {
    boxSafe(g, x, 60, 44, x + 1, 61, 44, P.ivoryMarbleXY, 'ashlar');
  }
  // Arched pediment gable with gilded sunburst shield & glowing rune keystone
  boxSafe(g, 12, 66, 12, 49, 69, 39, P.ivoryMarbleXY, 'ashlar');
  boxSafe(g, 16, 70, 14, 45, 73, 37, P.ivoryMarbleXY, 'ashlar');
  boxSafe(g, 20, 74, 16, 41, 77, 35, P.brassMid, 'brass');
  boxSafe(g, 26, 78, 22, 35, 81, 29, P.goldBright, 'brass');
  // Front royal heraldic shield inside pediment
  boxSafe(g, 24, 66, 40, 37, 73, 41, P.goldBright, 'brass');
  boxSafe(g, 26, 66, 42, 35, 71, 42, P.royalVelvet, 'silk');
  // Luminous crown jewel emblem inside royal crest (survives LOD1!)
  boxSafe(g, 28, 68, 40, 33, 71, 43, P.sanctuaryGlow, 'emissive_rune');
  // Twin walnut-and-brass finial urns crowning safe corners
  for (const fx of [10, 50]) {
    boxSafe(g, fx, 66, 22, fx + 3, 67, 25, P.brassDark, 'brass');
    boxSafe(g, fx, 68, 22, fx + 3, 71, 25, P.goldBright, 'brass');
  }

  // --- Right Treasury Display Table: Velvet Seal Cushion, Charter & Gold Rolls (x:54..73, z:14..45, y:4..33) ---
  // Carved dark-walnut cabinet legs & endgrain drawer pulls
  boxSafe(g, 54, 4, 14, 57, 27, 17, P.walnutTrimXY, 'timber');
  boxSafe(g, 70, 4, 14, 73, 27, 17, P.walnutTrimXY, 'timber');
  boxSafe(g, 54, 4, 42, 57, 27, 45, P.walnutTrimXY, 'timber');
  boxSafe(g, 70, 4, 42, 73, 27, 45, P.walnutTrimXY, 'timber');
  // Closed walnut treasury apron cabinet housing brass-ringed ledger drawers
  boxSafe(g, 54, 12, 16, 73, 27, 43, P.walnutTrimXY, 'timber');
  // Recessed side & rear walnut panel framing with brass rail trim
  boxSafe(g, 73, 14, 18, 73, 25, 41, P.walnutEnd, 'endgrain');
  boxSafe(g, 73, 18, 22, 73, 21, 37, P.brassDark, 'brass');
  boxSafe(g, 56, 14, 16, 71, 25, 16, P.walnutEnd, 'endgrain');
  boxSafe(g, 56, 14, 44, 71, 19, 44, P.walnutEnd, 'endgrain');
  boxSafe(g, 56, 21, 44, 71, 25, 44, P.walnutEnd, 'endgrain');
  boxSafe(g, 62, 16, 45, 65, 17, 45, P.goldBright, 'brass');
  boxSafe(g, 62, 22, 45, 65, 23, 45, P.goldBright, 'brass');
  // Stepped marble-trimmed walnut display tabletop (y=28..31)
  boxSafe(g, 54, 28, 14, 73, 29, 45, P.walnutTrimXZ, 'timber');
  boxSafe(g, 54, 30, 14, 73, 31, 45, P.ivoryMarbleXZ, 'ashlar');
  boxSafe(g, 54, 30, 44, 73, 31, 45, P.brassMid, 'brass');

  // Crimson velvet seal cushion with golden tassel corners (x:56..71, y:32..35, z:30..43)
  boxSafe(g, 56, 32, 30, 71, 33, 43, P.royalVelvetDeep, 'silk');
  boxSafe(g, 58, 34, 32, 69, 35, 41, P.royalVelvetBright, 'silk');
  for (const tx of [56, 70]) {
    for (const tz of [30, 42]) {
      boxSafe(g, tx, 32, tz, tx + 1, 33, tz + 1, P.goldBright, 'brass');
    }
  }
  // Rolled royal parchment charter scroll resting on velvet cushion with wax seal
  boxSafe(g, 58, 36, 34, 69, 39, 39, P.parchmentRoll, 'fabric');
  boxSafe(g, 62, 36, 34, 65, 39, 39, P.royalVelvet, 'silk');
  boxSafe(g, 62, 38, 40, 65, 39, 41, P.waxSealRed, 'silk');
  // Exposed dark-walnut endgrain scroll knobs
  boxSafe(g, 56, 36, 36, 57, 39, 37, P.walnutEnd, 'endgrain');
  boxSafe(g, 70, 36, 36, 71, 39, 37, P.walnutEnd, 'endgrain');

  // Stacked gold sovereign rolls & coin pile at rear-right of display desk
  drawGoldSovereignRolls(g, P, 56, 32, 18);

  // Small terracotta-tiled official seal stamp stand beside coin rolls
  boxSafe(g, 68, 32, 20, 71, 35, 23, P.royalTileCrimson, 'tile');
  boxSafe(g, 68, 36, 20, 71, 39, 23, P.goldBright, 'brass');

  // --- Sanctuary Brass Lantern Bracket Mounted to Right Side of Safe (y:4..87) ---
  // Sturdy iron & brass standard rising straight from marble tabletop corner
  drawEvenColumn(g, 70, 32, 85, 16, P.dwarfIron, 'iron');
  boxSafe(g, 68, 32, 14, 73, 35, 19, P.brassMid, 'brass');
  boxSafe(g, 68, 60, 14, 73, 63, 19, P.brassMid, 'brass');
  // Brace tie-beam welding lantern mast back to safe stone cornice for double grounding
  drawEvenTube(g, [[52, 60, 16], [70, 60, 16]], P.dwarfIronMid, 'iron');
  // Arched brass crane arm & decorative palace knee-brace sweeping forward to (64, 84, 28)
  drawEvenTube(g, [
    [70, 78, 16],
    [68, 80, 18],
    [66, 84, 22],
  ], P.brassMid, 'brass');
  drawEvenTube(g, [
    [70, 84, 16],
    [68, 86, 18],
    [64, 86, 24],
    [64, 84, 28],
  ], P.goldBright, 'brass');
  // Warm sanctuary brass lantern with amber glass corner beads & luminous emissive_rune core
  drawTreasuryLantern(g, 64, 82, 28, {
    coreH: 8,
    half: 2,
    frameCol: P.brassMid,
    frameHi: P.goldBright,
    frameMat: 'brass',
    accentCol: P.dwarfIronHi,
    accentMat: 'iron',
    glowCol: P.sanctuaryGlow,
    glassCol: P.amberGlass,
  });

  // Extra even-aligned glass display cloche corner beads on side desk so 'glass' survives LOD1 crisply
  boxSafe(g, 56, 32, 16, 57, 33, 17, P.amberGlass, 'glass');

  return finishVaultProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    hasEmissive: true,
  });
}

// ============================================================================
// 2. vlt_copperanvil_runelock_mithril_vault (commonwealth_copperanvil)
//    Heavy dark-iron & hammered bronze dwarven runelock treasury vault with
//    interlocking brass gear-tumblers, blazing amber runic keystone seal
//    (emissive_rune), and flanking riveted mithril ingot crate.
//    Exact occupied bounds: x:2..85 (84 -> 2.10m), y:0..83 (84 -> 2.10m), z:6..49 (44 -> 1.10m)
// ============================================================================
export function buildCopperanvilRunelockMithrilVault(ctx = {}) {
  const id = 'vlt_copperanvil_runelock_mithril_vault';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
    'glass', 'iron', 'metal', 'stone', 'tile', 'timber',
  ];
  const g = makeVaultGrid(88, 88, 56, mats);
  const P = makeVaultPalettes();

  // --- Dwarven Basalt & Forged-Iron Stepped Foundation Apron (y=0..5, x:2..85, z:6..49) ---
  boxSafe(g, 2, 0, 6, 85, 1, 49, P.basaltDeep, 'stone');
  boxSafe(g, 4, 2, 8, 83, 3, 47, P.basaltXY, 'ashlar');
  boxSafe(g, 6, 4, 10, 59, 5, 45, P.basaltXZ, 'ashlar');
  // Subtle red dwarven forge-brick threshold trim inlaid in front apron
  boxSafe(g, 12, 2, 46, 49, 3, 47, P.terraTile, 'tile');
  // Bronze tie-down corner bollards
  for (const bx of [4, 82]) {
    boxSafe(g, bx, 2, 46, bx + 1, 5, 47, P.bronzeBody, 'brass');
  }

  // --- Heavy Dark-Iron & Hammered Bronze Vault Body (x:4..57, y:6..71, z:8..43) ---
  // Battered lower armor skirt (wider footprint y=6..17)
  boxSafe(g, 4, 6, 8, 57, 17, 43, P.dwarfIron, 'forged_metal');
  boxSafe(g, 6, 18, 10, 55, 65, 41, P.dwarfIronMid, 'iron');
  // Hammered bronze angled buttress ribs gripping left, right & rear sides
  for (const px of [4, 52]) {
    boxSafe(g, px, 6, 8, px + 5, 67, 13, P.bronzeBody, 'brass');
    boxSafe(g, px, 6, 38, px + 5, 67, 43, P.bronzeBody, 'brass');
    // Forged steel armor shoulder plates on side faces
    boxSafe(g, px, 22, 14, px + 5, 57, 37, P.dwarfIron, 'forged_metal');
    // Raised dwarven geometric stepped bronze chevrons on side armor
    boxSafe(g, px, 38, 18, px + 5, 41, 33, P.bronzeBright, 'brass');
    boxSafe(g, px, 32, 22, px + 5, 47, 29, P.bronzeBright, 'brass');
  }
  // Stepped dwarven crenellated brow crown (y=66..75)
  boxSafe(g, 4, 66, 8, 57, 69, 43, P.dwarfIron, 'forged_metal');
  boxSafe(g, 6, 70, 10, 55, 73, 41, P.bronzeBody, 'brass');
  // Top roof vault escape/inspection hatch + bronze rib strap breaking flat bronze top plane
  boxSafe(g, 22, 74, 18, 39, 75, 33, P.dwarfIron, 'forged_metal');
  boxSafe(g, 24, 74, 20, 37, 76, 31, P.dwarfIronMid, 'forged_metal');
  boxSafe(g, 28, 76, 24, 33, 77, 27, P.bronzeBright, 'brass');
  // Crenellated iron merlons across crown
  for (let x = 6; x <= 52; x += 10) {
    boxSafe(g, x, 74, 10, x + 5, 77, 15, P.dwarfIronMid, 'forged_metal');
    boxSafe(g, x, 74, 36, x + 5, 77, 41, P.dwarfIronMid, 'forged_metal');
  }
  // Twin horned dwarven anvil-spire finials crowning front-left & front-right (y=78..83)
  for (const ax of [8, 48]) {
    boxSafe(g, ax, 74, 22, ax + 5, 79, 27, P.dwarfIronHi, 'forged_metal');
    boxSafe(g, ax - 2, 80, 22, ax + 7, 83, 27, P.bronzeBright, 'brass');
  }
  // Terracotta forge-brick recessed thermal liner strip visible inside rear vent bay
  boxSafe(g, 16, 12, 10, 45, 59, 11, P.terraTile, 'tile');
  // Twin forged-iron exhaust flue stacks behind crown with glowing pressure ports
  for (const fx of [14, 42]) {
    boxSafe(g, fx, 66, 8, fx + 5, 79, 13, P.dwarfIron, 'forged_metal');
    boxSafe(g, fx, 78, 8, fx + 5, 79, 13, P.bronzeBright, 'brass');
    boxSafe(g, fx + 2, 50, 8, fx + 3, 55, 9, P.runelockAmber, 'emissive_rune');
  }
  // Heavy bronze X-brace rivets on rear face
  drawEvenTube(g, [[12, 18, 10], [48, 56, 10]], P.bronzeBody, 'brass');
  drawEvenTube(g, [[48, 18, 10], [12, 56, 10]], P.bronzeBody, 'brass');

  // --- Front Armored Vault Arch, Rune Channels & Interlocking Gear-Tumblers (z=40..47) ---
  // Heavy bronze arch ring framing recessed door cavity
  boxSafe(g, 12, 10, 42, 49, 63, 45, P.dwarfIron, 'forged_metal');
  clearBoxSafe(g, 16, 14, 44, 45, 53, 45);
  // Deep recessed door leaf
  boxSafe(g, 16, 14, 42, 45, 53, 43, P.dwarfIronVoid, 'forged_metal');
  // Twin vertical blazing amber rune channels flanking the door (survives LOD1 brightly!)
  for (const rx of [12, 48]) {
    boxSafe(g, rx, 18, 42, rx + 1, 51, 45, P.runelockAmber, 'emissive_rune');
    // Glass prism guard bars at top/bottom of each rune channel
    boxSafe(g, rx, 14, 44, rx + 1, 17, 45, P.amberGlass, 'glass');
    boxSafe(g, rx, 52, 44, rx + 1, 55, 45, P.amberGlass, 'glass');
  }
  // Interlocking Brass Gear-Tumblers recessed inside front door
  // Large primary bronze gear (lower-left center)
  drawToothedGearXY(g, 26, 28, 42, 45, 9, 10, P.bronzeBody, P.bronzeBright, P.dwarfIronHi, 'brass');
  // Smaller meshing upper-right brass pinion gear
  drawToothedGearXY(g, 38, 40, 42, 45, 6, 8, P.goldMid, P.goldBright, P.dwarfIronHi, 'brass');
  // Sliding horizontal mithril locking bars engaged from gear casing into door frame
  boxSafe(g, 14, 26, 44, 17, 29, 45, P.mithrilBright, 'metal');
  boxSafe(g, 42, 26, 44, 47, 29, 45, P.mithrilBright, 'metal');
  // Heavy vertical T-bar turn lever welded at bottom-right of door
  boxSafe(g, 38, 18, 44, 41, 23, 47, P.bronzeBright, 'brass');
  boxSafe(g, 36, 18, 46, 43, 19, 47, P.dwarfIronHi, 'forged_metal');

  // --- Blazing Amber Runic Keystone Seal Crowning the Vault Arch (x:22..39, y:54..69, z:42..47) ---
  // Octagonal hammered bronze collar framing a geometric dwarven diamond rune (distinct from an eye!)
  boxSafe(g, 22, 56, 42, 39, 67, 45, P.bronzeBody, 'brass');
  boxSafe(g, 24, 54, 42, 37, 69, 45, P.bronzeBody, 'brass');
  boxSafe(g, 24, 56, 44, 37, 67, 47, P.dwarfIron, 'forged_metal');
  // Stepped diamond blazing amber runestone core
  boxSafe(g, 26, 60, 44, 35, 63, 47, P.runelockAmber, 'emissive_rune');
  boxSafe(g, 28, 58, 44, 33, 65, 47, P.runelockAmber, 'emissive_rune');
  boxSafe(g, 30, 56, 44, 31, 67, 47, P.runelockAmber, 'emissive_rune');
  // Flanking brass chevron wedges framing the diamond rune
  boxSafe(g, 24, 58, 47, 25, 59, 47, P.bronzeBright, 'brass');
  boxSafe(g, 36, 58, 47, 37, 59, 47, P.bronzeBright, 'brass');
  boxSafe(g, 24, 64, 47, 25, 65, 47, P.bronzeBright, 'brass');
  boxSafe(g, 36, 64, 47, 37, 65, 47, P.bronzeBright, 'brass');
  // Corner amber glass bevel prism guards
  boxSafe(g, 24, 56, 46, 25, 57, 47, P.amberGlass, 'glass');
  boxSafe(g, 36, 56, 46, 37, 57, 47, P.amberGlass, 'glass');

  // --- Flanking Riveted Mithril Ingot Crate (x:60..85, y:2..33, z:14..45) ---
  // Heavy timber crate skid feet (minY seated directly on basalt plinth y=2..3)
  boxSafe(g, 60, 4, 16, 85, 7, 19, P.crateOakXY, 'timber');
  boxSafe(g, 60, 4, 40, 85, 7, 43, P.crateOakXY, 'timber');
  // Thick planked oak crate body with open top cavity holding stacked bullion
  boxSafe(g, 60, 8, 14, 85, 25, 45, P.crateOakXY, 'timber');
  boxSafe(g, 60, 8, 14, 61, 25, 45, P.crateOakZY, 'timber');
  boxSafe(g, 84, 8, 14, 85, 25, 45, P.crateOakZY, 'timber');
  // Hollow crate interior recessed cleanly so mithril ingots nest inside rim
  clearBoxSafe(g, 62, 20, 16, 83, 25, 43);
  // Endgrain corner mortise plugs & exposed oak slats (2 vox deep in Z so LOD1 keeps endgrain!)
  boxSafe(g, 62, 10, 44, 83, 13, 45, P.crateOakEnd, 'endgrain');
  boxSafe(g, 62, 18, 44, 83, 21, 45, P.crateOakEnd, 'endgrain');
  // Heavy side-wall endgrain slat + iron diagonal brace on +X flank
  boxSafe(g, 84, 10, 20, 85, 13, 39, P.crateOakEnd, 'endgrain');
  boxSafe(g, 84, 18, 20, 85, 21, 39, P.crateOakEnd, 'endgrain');
  drawEvenTube(g, [[84, 10, 18], [84, 22, 40]], P.dwarfIronMid, 'iron');
  // Riveted iron corner straps binding the crate
  for (const cx of [60, 82]) {
    for (const cz of [14, 42]) {
      boxSafe(g, cx, 8, cz, cx + 3, 25, cz + 3, P.dwarfIron, 'iron');
      boxSafe(g, cx, 10, cz, cx + 3, 11, cz + 3, P.bronzeBright, 'brass');
      boxSafe(g, cx, 22, cz, cx + 3, 23, cz + 3, P.bronzeBright, 'brass');
    }
  }
  // Stacked silver-blue Mithril Ingots brimming above the crate rim in alternating cross-layers
  for (let row = 0; row < 3; row += 1) {
    const ix = 64 + row * 6;
    boxSafe(g, ix, 20, 18, ix + 5, 27, 29, P.mithrilEdge, 'metal');
    boxSafe(g, ix + 1, 26, 19, ix + 4, 27, 28, P.mithrilBright, 'metal');
    boxSafe(g, ix, 20, 31, ix + 5, 27, 41, P.mithrilEdge, 'metal');
    boxSafe(g, ix + 1, 26, 32, ix + 4, 27, 40, P.mithrilBright, 'metal');
  }
  // Cross-stacked hero top ingots catching crisp specular sheen
  boxSafe(g, 66, 28, 22, 79, 31, 27, P.mithrilBright, 'metal');
  boxSafe(g, 66, 28, 32, 79, 31, 37, P.mithrilBright, 'metal');
  boxSafe(g, 68, 32, 26, 77, 35, 33, P.mithrilBright, 'metal');
  // Upright stamped brass assay plaque on front of crate
  boxSafe(g, 68, 12, 46, 77, 19, 47, P.bronzeBright, 'brass');
  boxSafe(g, 70, 14, 47, 75, 17, 47, P.dwarfIron, 'forged_metal');

  // --- Side Dwarven Rune Assay Beacon Bollard Balancing Silhouette (x:80, z:16, y:16..63) ---
  drawEvenColumn(g, 80, 16, 47, 16, P.dwarfIron, 'forged_metal');
  boxSafe(g, 78, 26, 14, 83, 29, 19, P.bronzeBody, 'brass');
  boxSafe(g, 78, 46, 14, 83, 47, 19, P.bronzeBright, 'brass');
  // Curved forged-iron lantern arm swinging forward over crate corner
  drawEvenTube(g, [
    [80, 48, 16],
    [80, 62, 16],
    [80, 64, 20],
    [80, 64, 24],
    [80, 62, 26],
  ], P.dwarfIronHi, 'forged_metal');
  // Open-air rune lantern hanging freely at (80, 60, 26)
  drawTreasuryLantern(g, 80, 60, 26, {
    coreH: 8,
    half: 2,
    frameCol: P.dwarfIron,
    frameHi: P.bronzeBright,
    frameMat: 'forged_metal',
    accentCol: P.bronzeBright,
    accentMat: 'brass',
    glowCol: P.runelockAmber,
    glassCol: P.amberGlass,
  });

  return finishVaultProp(id, g, ctx, {
    polityId: 'commonwealth_copperanvil',
    hasEmissive: true,
  });
}

// ============================================================================
// 3. vlt_sunspire_spice_and_gem_counting_desk (sunspire_sultanate)
//    Carved cedar-and-zellige merchant guild counting desk with twin hanging
//    brass balance scales, velvet gem-sorting trays (ruby/sapphire/emerald
//    glaze), abacus frame, and glowing overhead desert banker's lantern
//    (emissive_rune).
//    Exact occupied bounds: x:4..83 (80 -> 2.00m), y:0..91 (92 -> 2.30m), z:6..45 (40 -> 1.00m)
// ============================================================================
export function buildSunspireSpiceAndGemCountingDesk(ctx = {}) {
  const id = 'vlt_sunspire_spice_and_gem_counting_desk';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
    'glass', 'glaze', 'sand', 'silk', 'stone', 'timber',
  ];
  const g = makeVaultGrid(88, 96, 52, mats);
  const P = makeVaultPalettes();

  // --- Sandstone & Zellige Mosaic-Bordered Dais (y=0..3, x:4..83, z:6..45) ---
  boxSafe(g, 4, 0, 6, 83, 1, 45, P.sandstoneDeep, 'stone');
  boxSafe(g, 6, 2, 8, 81, 3, 43, P.sandstoneXZ, 'ashlar');
  // Alternating turquoise, ivory & gold zellige border tiles inlaid along front dais edge
  for (let x = 8; x <= 78; x += 2) {
    const idx = Math.floor((x - 8) / 2) % 3;
    const col = idx === 0 ? P.zelligeTurquoise : (idx === 1 ? P.zelligeIvory : P.zelligeGold);
    boxSafe(g, x, 2, 42, x + 1, 3, 43, col, 'glaze');
  }

  // --- Carved Cedar & Zellige Guild Counting Desk Carcass (x:6..81, y:4..39, z:12..41) ---
  // Heavy carved cedar frame core
  boxSafe(g, 6, 4, 12, 81, 35, 41, P.cedarXY, 'timber');
  boxSafe(g, 6, 4, 12, 7, 35, 41, P.cedarZY, 'timber');
  boxSafe(g, 80, 4, 12, 81, 35, 41, P.cedarZY, 'timber');
  // Recessed dark base kickboard
  boxSafe(g, 6, 4, 12, 81, 7, 41, P.cedarDark, 'timber');
  // Endgrain structural beam ends & slim vertical zellige diamond medallions on both sides
  for (const ez of [14, 38]) {
    boxSafe(g, 6, 12, ez, 7, 15, ez + 1, P.cedarEnd, 'endgrain');
    boxSafe(g, 80, 12, ez, 81, 15, ez + 1, P.cedarEnd, 'endgrain');
    boxSafe(g, 6, 30, ez, 7, 33, ez + 1, P.cedarEnd, 'endgrain');
    boxSafe(g, 80, 30, ez, 81, 33, ez + 1, P.cedarEnd, 'endgrain');
  }
  for (const sx of [6, 80]) {
    for (let y = 14; y <= 29; y += 2) {
      for (let z = 20; z <= 33; z += 2) {
        const md = Math.abs(y + 1 - 22) + Math.abs(z + 1 - 27);
        if (md <= 8) {
          const zcol = md <= 2 ? P.zelligeGold : (md <= 5 ? P.zelligeTurqBright : P.zelligeCobalt);
          boxSafe(g, sx, y, z, sx + 1, y + 1, z + 1, zcol, 'glaze');
        }
      }
    }
  }

  // Front Arcade of 3 Recessed Zellige Glazed Mosaic Panels framed by Brass Colonnettes
  const panelXs = [10, 34, 58];
  for (const px of panelXs) {
    // Frame surround recessed cleanly
    clearBoxSafe(g, px, 10, 40, px + 19, 31, 41);
    // Zellige diamond mosaic inlay pattern
    for (let y = 10; y <= 31; y += 2) {
      for (let x = px; x <= px + 19; x += 2) {
        const dx = Math.abs(x + 1 - (px + 10));
        const dy = Math.abs(y + 1 - 21);
        const manh = dx + dy;
        let col = P.zelligeCobalt;
        if (manh <= 4) col = P.zelligeGold;
        else if (manh <= 8) col = P.zelligeTurqBright;
        else if (manh <= 10) col = P.zelligeIvory;
        else if ((dx + dy) % 4 === 0) col = P.zelligeTurquoise;
        boxSafe(g, x, y, 40, x + 1, y + 1, 40, col, 'glaze');
      }
    }
    // Carved cedar arch spandrel corners framing each panel
    boxSafe(g, px, 30, 41, px + 3, 31, 41, P.cedarDark, 'timber');
    boxSafe(g, px + 16, 30, 41, px + 19, 31, 41, P.cedarDark, 'timber');
    boxSafe(g, px, 28, 41, px + 1, 29, 41, P.cedarDark, 'timber');
    boxSafe(g, px + 18, 28, 41, px + 19, 29, 41, P.cedarDark, 'timber');
  }
  // Slender turned brass dividing colonnettes across front facade (smooth gold, no zebra bands!)
  for (const cx of [8, 30, 54, 78]) {
    boxSafe(g, cx, 8, 40, cx + 1, 33, 41, P.smoothBrass, 'brass');
    boxSafe(g, cx, 8, 42, cx + 1, 9, 42, P.smoothBrassHi, 'brass');
    boxSafe(g, cx, 32, 42, cx + 1, 33, 42, P.smoothBrassHi, 'brass');
  }
  // Rear teller kneehole recess + cedar merchant drawers facing clerk side (-Z)
  clearBoxSafe(g, 24, 8, 12, 63, 31, 21);
  boxSafe(g, 24, 8, 22, 63, 31, 23, P.cedarDark, 'timber');
  for (const dx of [10, 66]) {
    boxSafe(g, dx, 14, 12, dx + 11, 21, 13, P.cedarEnd, 'endgrain');
    boxSafe(g, dx, 24, 12, dx + 11, 31, 13, P.cedarEnd, 'endgrain');
    boxSafe(g, dx + 4, 17, 11, dx + 7, 18, 11, P.smoothBrassHi, 'brass');
    boxSafe(g, dx + 4, 27, 11, dx + 7, 28, 11, P.smoothBrassHi, 'brass');
  }

  // Overhanging Stepped Cedar Countertop with Brass Corner Guards (y=36..39, z:10..43)
  boxSafe(g, 6, 36, 10, 81, 37, 43, P.cedarDark, 'timber');
  boxSafe(g, 4, 38, 10, 83, 39, 43, P.cedarXZ, 'timber');
  // Brass corner protectors & lip trim
  for (const bx of [4, 80]) {
    boxSafe(g, bx, 38, 10, bx + 3, 39, 13, P.smoothBrassHi, 'brass');
    boxSafe(g, bx, 38, 40, bx + 3, 39, 43, P.smoothBrassHi, 'brass');
  }
  // Inlaid emerald silk counting mat across central work area
  boxSafe(g, 18, 39, 20, 69, 39, 39, P.emeraldMat, 'silk');

  // --- Countertop Left-Front: Open Merchant Ledger, Brass Inkwell & Taller Feather Quill ---
  boxSafe(g, 10, 40, 28, 21, 41, 39, P.cedarDark, 'timber');
  boxSafe(g, 10, 42, 28, 21, 43, 39, P.quillWhite, 'fabric');
  // Gilded spine ridge & crimson silk ribbon marker
  boxSafe(g, 15, 42, 28, 16, 43, 39, P.brassDark, 'brass');
  boxSafe(g, 16, 42, 39, 17, 43, 41, P.waxSealRed, 'silk');
  // Brass inkwell + proud curved white-plume feather quill
  boxSafe(g, 10, 40, 22, 13, 43, 25, P.smoothBrassHi, 'brass');
  drawEvenTube(g, [[12, 44, 22], [12, 48, 22], [10, 52, 22], [10, 56, 22]], P.quillWhite, 'feather');
  boxSafe(g, 10, 44, 22, 11, 45, 23, P.quillTip, 'feather');

  // --- Countertop Left-Rear: Twin Hanging Brass Balance Scales (x=26, y:40..67, z=26) ---
  // Stepped circular brass pedestal & sleek un-striped pillar
  drawEvenOctagonSlab(g, 26, 40, 41, 26, 5, 5, P.brassDark, 'brass');
  boxSafe(g, 24, 42, 24, 27, 43, 27, P.smoothBrass, 'brass');
  drawEvenColumn(g, 26, 44, 65, 26, P.smoothBrassHi, 'brass');
  // Cross-beam balance arm spanning x:14..39
  boxSafe(g, 14, 64, 26, 39, 65, 27, P.smoothBrassHi, 'brass');
  boxSafe(g, 24, 66, 26, 29, 67, 27, P.smoothBrassHi, 'brass');
  // Left hanging chain & slightly LOWER weighing pan (heavier gold bullion stack)
  drawEvenChainVertical(g, 14, 26, 63, 48, P.brassDark, P.smoothBrassHi, 'brass');
  drawEvenOctagonSlab(g, 14, 46, 47, 26, 4, 4, P.smoothBrass, 'brass');
  boxSafe(g, 12, 48, 24, 15, 50, 27, P.smoothBrassHi, 'brass');
  // Right hanging chain & slightly HIGHER weighing pan (saffron spice mound)
  drawEvenChainVertical(g, 38, 26, 63, 54, P.brassDark, P.smoothBrassHi, 'brass');
  drawEvenOctagonSlab(g, 38, 52, 53, 26, 4, 4, P.smoothBrass, 'brass');
  boxSafe(g, 36, 54, 24, 39, 55, 27, P.saffronSpice, 'sand');

  // --- Countertop Center-Front: Partitioned Velvet Gem-Sorting Trays & Spice Bowl ---
  // Carved cedar outer gem tray frame (x:32..63, y:40..43, z:30..41)
  boxSafe(g, 32, 40, 30, 63, 41, 41, P.cedarDark, 'timber');
  boxSafe(g, 32, 42, 30, 63, 43, 31, P.cedarHi, 'timber');
  boxSafe(g, 32, 42, 40, 63, 43, 41, P.cedarHi, 'timber');
  boxSafe(g, 32, 42, 30, 33, 43, 41, P.cedarHi, 'timber');
  boxSafe(g, 62, 42, 30, 63, 43, 41, P.cedarHi, 'timber');
  // Deep navy velvet lining inside 3 gem sorting bays
  boxSafe(g, 34, 42, 32, 61, 42, 39, P.navyVelvet, 'silk');
  // Dividers separating ruby, sapphire & emerald trays
  boxSafe(g, 42, 42, 32, 43, 43, 39, P.smoothBrass, 'brass');
  boxSafe(g, 52, 42, 32, 53, 43, 39, P.smoothBrass, 'brass');
  // Multi-stepped faceted Ruby gem cluster (left bay)
  boxSafe(g, 36, 43, 34, 39, 44, 37, P.gemRuby, 'glaze');
  stampEven2(g, 36, 45, 34, P.gemRubyHi, 'glaze');
  stampEven2(g, 38, 44, 36, P.gemRuby, 'glaze');
  // Multi-stepped faceted Sapphire gem cluster (center bay)
  boxSafe(g, 46, 43, 34, 49, 44, 37, P.gemSapphire, 'glaze');
  stampEven2(g, 46, 45, 36, P.gemSapphireHi, 'glaze');
  stampEven2(g, 48, 44, 34, P.gemSapphire, 'glaze');
  // Multi-stepped faceted Emerald gem cluster (right bay)
  boxSafe(g, 56, 43, 34, 59, 44, 37, P.gemEmerald, 'glaze');
  stampEven2(g, 56, 45, 34, P.gemEmeraldHi, 'glaze');
  stampEven2(g, 58, 44, 36, P.gemEmerald, 'glaze');

  // Ceramic saffron spice bowl resting behind right gem tray
  drawEvenOctagonSlab(g, 54, 40, 43, 22, 4, 4, P.zelligeIvory, 'glaze');
  boxSafe(g, 52, 44, 20, 55, 45, 23, P.saffronSpice, 'sand');
  boxSafe(g, 52, 46, 20, 53, 47, 21, P.saffronSpice, 'sand');

  // --- Countertop Right: Standing Cedar & Brass Merchant Abacus (x:66..79, y:40..57, z:20..27) ---
  boxSafe(g, 66, 40, 22, 79, 41, 25, P.cedarDark, 'timber');
  boxSafe(g, 66, 42, 22, 67, 57, 25, P.cedarHi, 'timber');
  boxSafe(g, 78, 42, 22, 79, 57, 25, P.cedarHi, 'timber');
  boxSafe(g, 66, 56, 22, 79, 57, 25, P.brassBright, 'brass');
  // 3 horizontal brass abacus rods filled with glazed beads
  const beadCols = [P.gemRuby, P.zelligeGold, P.zelligeTurqBright];
  for (let r = 0; r < 3; r += 1) {
    const ry = 44 + r * 4;
    boxSafe(g, 68, ry, 22, 77, ry + 1, 23, P.brassMid, 'brass');
    // Contrasting beads slid cleanly left/right
    stampEven2(g, 68, ry, 22, beadCols[r], 'glaze');
    stampEven2(g, 72 + (r === 1 ? 2 : 0), ry, 22, P.zelligeIvory, 'glaze');
  }

  // --- Arching Rear Crane Bracket & Glowing Desert Banker's Lantern (y:40..91, z:12..28) ---
  boxSafe(g, 40, 40, 10, 47, 45, 15, P.brassDark, 'brass');
  drawEvenColumn(g, 44, 42, 87, 12, P.cedarDark, 'timber');
  // Brass reinforcing collar rings wrapping crane mast
  for (const cy of [54, 68, 82]) {
    boxSafe(g, 42, cy, 10, 47, cy + 1, 15, P.brassBright, 'brass');
  }
  // Pointed horseshoe-arched crane arm sweeping forward to hang lantern centered above gem tray
  drawEvenTube(g, [
    [44, 86, 12],
    [44, 90, 16],
    [44, 90, 22],
    [44, 88, 26],
  ], P.brassBright, 'brass');
  // Vertical brass hanging chain + pierced octagonal Moroccan desert lantern
  drawEvenChainVertical(g, 44, 26, 87, 82, P.brassDark, P.brassBright, 'brass');
  drawTreasuryLantern(g, 44, 82, 26, {
    coreH: 8,
    half: 2,
    frameCol: P.brassMid,
    frameHi: P.goldBright,
    frameMat: 'brass',
    accentCol: P.zelligeTurquoise,
    accentMat: 'glaze',
    glowCol: P.bankerLampGlow,
    glassCol: P.amberGlass,
  });
  // Solidify even-aligned amber glass prism bead pair beside inkwell so 'glass' survives LOD1
  boxSafe(g, 14, 40, 18, 17, 41, 21, P.amberGlass, 'glass');

  return finishVaultProp(id, g, ctx, {
    polityId: 'sunspire_sultanate',
    hasEmissive: true,
  });
}
