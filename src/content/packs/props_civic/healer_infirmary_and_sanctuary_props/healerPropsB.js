/**
 * @file src/content/packs/props_civic/healer_infirmary_and_sanctuary_props/healerPropsB.js
 * Pure-JS 0.025m micro-voxel sculptors for regional healer, infirmary & sanctuary props 4-5:
 *   4. hlr_copperanvil_brass_tonic_sterilizer     [commonwealth_copperanvil, cooking_hearth]
 *   5. hlr_greyharbor_ships_surgeon_chest_desk    [kingdom_greyharbor_south, storage_chest]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0, LOD1,
 * and downsampled LOD1 grid, even-aligned for 0.00% bounds drift, drawCalls <= 12,
 * zero static fluids, zero matte_voxel, and emissive_rune surviving LOD0 & LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBandageRoll,
  drawElixirPhial,
  drawEvenColumn,
  drawEvenOctagonSlab,
  drawEvenTube,
  finishHealerProp,
  makeHealerGrid,
  makeHealerPalettes,
  setSafe,
  stampEven2,
} from './healerCraftHelpers.js';

// ============================================================================
// 4. hlr_copperanvil_brass_tonic_sterilizer (commonwealth_copperanvil)
//    Riveted dark-iron & polished-brass dwarven field-medic boiler chest on
//    cast-iron legs with dry copper pressure dome, circular dial gauge, glowing
//    amber spirit-burner hearth box, and cantilevered brass surgical tray.
//    Grid: 72 x 76 x 48 @ 0.025m -> 1.80m W x 1.90m H x 1.20m D (0.00% drift)
// ============================================================================
export function buildCopperanvilBrassTonicSterilizer(ctx = {}) {
  const id = 'hlr_copperanvil_brass_tonic_sterilizer';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'glass', 'glaze', 'iron', 'stone', 'timber',
  ];
  const g = makeHealerGrid(72, 76, 48, mats);
  const P = makeHealerPalettes();

  // --- Low Cast-Iron Legs with Flared Claw Pads on Basalt Foot-Blocks (y=0..11) ---
  // Four thick riveted boiler legs spanning x=2..47, z=2..43
  const legPos = [[4, 4], [42, 4], [4, 38], [42, 38]];
  for (const [lx, lz] of legPos) {
    // Grounded basalt hearth-pad foot block (y=0..1, slightly wider so sturdy!)
    boxSafe(g, lx - 2, 0, lz - 2, lx + 7, 1, lz + 7, P.basaltXZ, 'stone');
    boxSafe(g, lx - 2, 0, lz - 2, lx + 7, 1, lz - 1, P.basaltXY, 'ashlar');
    // Cast-iron flared foot collar & sturdy leg column (y=2..11)
    boxSafe(g, lx, 2, lz, lx + 5, 5, lz + 5, P.darkIronDeep, 'iron');
    boxSafe(g, lx, 6, lz, lx + 5, 11, lz + 5, P.darkIron, 'iron');
    // Brass ankle ring collar
    boxSafe(g, lx, 6, lz, lx + 5, 7, lz + 5, P.brassDark, 'brass');
  }
  // Low forged-iron ash-catch stretcher shelf bridging the 4 boiler legs (y=4..7)
  boxSafe(g, 8, 4, 8, 43, 5, 39, P.darkIronDeep, 'iron');
  boxSafe(g, 10, 6, 10, 41, 7, 37, P.forgedSteelDark, 'forged_metal');
  // Recessed ash-tray lip facing front
  boxSafe(g, 12, 6, 36, 39, 7, 39, P.darkIronHi, 'iron');
  // Stacked dry cordwood/charcoal hearth briquettes resting cleanly on lower ash shelf
  for (const [bx, bz] of [[14, 18], [22, 16], [30, 18]]) {
    boxSafe(g, bx, 8, bz, bx + 5, 10, bz + 9, P.darkIronDeep, 'iron');
  }

  // --- Heavy Riveted Dark-Iron Boiler Chest (y=12..41, x=4..47, z=4..41) ---
  boxSafe(g, 4, 12, 4, 47, 41, 41, P.darkIron, 'iron');
  // Raised chamfered iron & brass reinforcement corner armor strips
  for (const [cx, cz] of [[4, 4], [44, 4], [4, 38], [44, 38]]) {
    boxSafe(g, cx, 12, cz, cx + 3, 41, cz + 3, P.forgedSteelDark, 'forged_metal');
    for (let ry = 14; ry <= 38; ry += 6) {
      boxSafe(g, cx, ry, cz, cx + 3, ry + 1, cz + 3, P.brass, 'brass');
    }
  }
  // Heavy riveted horizontal steel straps wrapping all 4 chest faces
  for (const sy of [12, 26, 40]) {
    boxSafe(g, 2, sy, 2, 49, sy + 1, 43, P.forgedSteel, 'forged_metal');
    // Bright brass rivets evenly spaced across front & rear bands
    for (let rx = 6; rx <= 44; rx += 6) {
      setSafe(g, rx, sy, 43, P.brassBright, 'brass');
      setSafe(g, rx, sy, 2, P.brassBright, 'brass');
    }
    for (let rz = 8; rz <= 38; rz += 6) {
      setSafe(g, 2, sy, rz, P.brassBright, 'brass');
      setSafe(g, 49, sy, rz, P.brassBright, 'brass');
    }
  }
  // Rear boiler service backplate & maker's brass plaque (rich back view!)
  boxSafe(g, 14, 18, 2, 37, 35, 3, P.darkIronDeep, 'iron');
  boxSafe(g, 18, 28, 1, 33, 33, 2, P.brass, 'brass');
  boxSafe(g, 20, 29, 1, 31, 32, 1, P.brassDark, 'brass');
  // Rear flanged exhaust cleanout cover with bolt ring
  boxSafe(g, 22, 16, 0, 29, 23, 2, P.forgedSteel, 'forged_metal');
  boxSafe(g, 24, 18, 0, 27, 21, 0, P.brassBright, 'brass');

  // --- Front Spirit-Burner Hearth Box (recessed deep at y=14..25, z=36..43!) ---
  boxSafe(g, 14, 14, 40, 37, 25, 43, P.forgedSteelDark, 'forged_metal');
  clearBoxSafe(g, 16, 16, 36, 35, 23, 43);
  // Warm roaring amber spirit-burner ember glow core (20x8x4 even-aligned!)
  boxSafe(g, 16, 16, 36, 35, 23, 39, P.emberCoreGlow, 'emissive_rune');
  // Vertical cast-iron hearth grate bars spanning front opening cleanly (y=16..23)
  for (const gx of [18, 22, 26, 30, 34]) {
    boxSafe(g, gx, 16, 42, gx + 1, 23, 43, P.darkIronDeep, 'iron');
  }
  // Flared brass hearth-door latch bar & hinge knuckles
  boxSafe(g, 12, 16, 42, 13, 23, 43, P.brass, 'brass');
  boxSafe(g, 38, 18, 42, 39, 21, 45, P.brassBright, 'brass');

  // Glowing side draft-vent louver slits (-X flank) so side views radiate warmth
  boxSafe(g, 4, 16, 16, 7, 21, 29, P.emberCoreGlow, 'emissive_rune');
  for (let lz = 18; lz <= 26; lz += 4) {
    boxSafe(g, 2, 16, lz, 3, 21, lz + 1, P.darkIronDeep, 'iron');
  }
  // Brass left-side carrying bail handle reaching x=0..1 (exact 0.00% width!)
  boxSafe(g, 0, 28, 16, 3, 31, 29, P.brass, 'brass');
  boxSafe(g, 0, 29, 18, 1, 30, 27, P.brassBright, 'brass');

  // Upper front boiler chest brass inspection hatch & dry spigot valve
  boxSafe(g, 14, 29, 42, 37, 37, 43, P.brassDark, 'brass');
  boxSafe(g, 16, 30, 42, 35, 36, 43, P.copper, 'brass');
  // Central brass hatch boss + iron spoke handwheel reaching z=46..47 (exact 0.00% depth!)
  boxSafe(g, 24, 32, 44, 27, 35, 45, P.brassBright, 'brass');
  boxSafe(g, 20, 30, 46, 31, 37, 47, P.darkIronHi, 'iron');
  clearBoxSafe(g, 22, 32, 46, 23, 35, 47);
  clearBoxSafe(g, 28, 32, 46, 29, 35, 47);
  boxSafe(g, 24, 32, 46, 27, 35, 47, P.brassBright, 'brass');
  // Side dry brass drain valve spigot (ZERO static liquid!)
  boxSafe(g, 10, 32, 42, 13, 35, 45, P.brass, 'brass');
  boxSafe(g, 10, 30, 44, 11, 31, 45, P.brassDark, 'brass');

  // --- Dry Hammered-Copper Pressure Dome & Rear Riveted Flue Stack (y=42..75) ---
  // Stepped bolted square-chamfered flange collar atop chest (cx=22, cz=22)
  drawEvenOctagonSlab(g, 22, 42, 43, 22, 13, 13, P.forgedSteel, 'forged_metal');
  // 8 even-aligned brass flange bolts seated squarely on octagon perimeter (0 pruned!)
  for (const [bx, bz] of [
    [16, 10], [28, 10], [16, 34], [28, 34],
    [10, 16], [34, 16], [10, 28], [34, 28],
  ]) {
    stampEven2(g, bx, 44, bz, P.brassBright, 'brass');
  }
  // Bulging dry hammered-copper boiler pressure dome (y=44..59)
  drawEvenOctagonSlab(g, 22, 44, 49, 22, 11, 11, P.copper, 'brass');
  drawEvenOctagonSlab(g, 22, 50, 53, 22, 10, 10, P.copperBright, 'brass');
  drawEvenOctagonSlab(g, 22, 54, 57, 22, 8, 8, P.copper, 'brass');
  drawEvenOctagonSlab(g, 22, 58, 59, 22, 5, 5, P.brassBright, 'brass');
  // Flared brass seam band + patinated accent patch
  drawEvenOctagonSlab(g, 22, 48, 49, 22, 12, 12, P.brassDark, 'brass');
  setSafe(g, 12, 46, 28, P.copperPatina, 'brass');
  // Top brass safety-relief whistle stack
  drawEvenColumn(g, 22, 60, 65, 22, P.brassBright, 'brass');
  boxSafe(g, 20, 64, 20, 25, 65, 25, P.brass, 'brass');
  stampEven2(g, 22, 66, 22, P.copperBright, 'brass');

  // Curved bent copper steam transfer pipe arching to right side condenser fitting
  drawEvenTube(g, [
    [30, 54, 22],
    [36, 56, 22],
    [40, 54, 22],
    [42, 48, 22],
    [42, 42, 22],
  ], P.copperBright, 'brass');

  // Tall rear upright riveted dark-iron exhaust flue stack peaking at y=75 (1.90m!)
  drawEvenOctagonSlab(g, 10, 42, 45, 10, 4, 4, P.forgedSteel, 'forged_metal');
  boxSafe(g, 8, 46, 8, 13, 69, 13, P.darkIron, 'iron');
  for (const fy of [52, 62, 68]) {
    boxSafe(g, 6, fy, 6, 15, fy + 1, 15, P.brassDark, 'brass');
  }
  // Stepped pagoda iron flue rain hood peaking cleanly at y=74..75
  boxSafe(g, 6, 70, 6, 15, 71, 15, P.forgedSteelDark, 'forged_metal');
  boxSafe(g, 8, 72, 8, 13, 73, 13, P.forgedSteel, 'forged_metal');
  boxSafe(g, 8, 74, 8, 13, 75, 13, P.darkIronHi, 'iron');
  // Open flue collar bars supporting hood (even-aligned 2x2)
  for (const [fx, fz] of [[8, 8], [12, 8], [8, 12], [12, 12]]) {
    boxSafe(g, fx, 68, fz, fx + 1, 71, fz + 1, P.darkIronDeep, 'iron');
  }

  // --- Hero Circular Brass Dial Gauge Facing +Z (x=30..45, y=46..61, z=32..41) ---
  // Sturdy angled brass mounting stem welded directly onto chest top (y=42..49)
  drawEvenColumn(g, 38, 42, 49, 34, P.brassDark, 'brass');
  // Stepped octagonal brass bezel ring
  boxSafe(g, 32, 48, 34, 43, 59, 39, P.brass, 'brass');
  boxSafe(g, 30, 50, 34, 45, 57, 39, P.brassBright, 'brass');
  boxSafe(g, 32, 46, 34, 43, 61, 39, P.brassBright, 'brass');
  // Bright cream porcelain dial face inset cleanly inside bezel
  boxSafe(g, 32, 50, 38, 43, 57, 39, P.dialIvory, 'fabric');
  boxSafe(g, 34, 48, 38, 41, 59, 39, P.dialIvory, 'fabric');
  // Crisp even-aligned brass hub & bold angled dial needle surviving LOD1 sharply!
  boxSafe(g, 36, 52, 39, 39, 55, 40, P.brassDark, 'brass');
  boxSafe(g, 38, 54, 40, 39, 55, 40, P.darkIronDeep, 'iron');
  boxSafe(g, 40, 56, 40, 41, 57, 40, P.copperDark, 'brass');
  // Cardinal dial tick marks (top 12, bottom 6, left 9, right 3 red-zone)
  boxSafe(g, 37, 58, 39, 38, 59, 39, P.darkIron, 'iron');
  boxSafe(g, 37, 48, 39, 38, 49, 39, P.darkIron, 'iron');
  boxSafe(g, 32, 53, 39, 33, 54, 39, P.darkIron, 'iron');
  boxSafe(g, 42, 53, 39, 43, 54, 39, P.copper, 'brass');
  // Clear protective glass lens cover corners
  for (const gx of [32, 43]) {
    for (const gy of [48, 59]) {
      setSafe(g, gx, gy, 40, P.clearGlass, 'glass');
    }
  }

  // --- Right Cantilevered Brass Surgical Instrument Tray & Sterile Towel Bar ---
  // Heavy riveted forged-steel triangular truss gussets welded into chest flank (x=48..71)
  boxSafe(g, 48, 28, 8, 71, 31, 39, P.darkIron, 'iron');
  for (const gz of [10, 34]) {
    boxSafe(g, 48, 16, gz, 51, 27, gz + 3, P.forgedSteelDark, 'forged_metal');
    boxSafe(g, 52, 20, gz, 57, 27, gz + 3, P.forgedSteel, 'forged_metal');
    boxSafe(g, 58, 24, gz, 65, 27, gz + 3, P.forgedSteel, 'forged_metal');
    stampEven2(g, 66, 26, gz + 1, P.brass, 'brass');
  }
  // Raised-rim polished brass surgical instrument tray (y=32..35, x=48..71!)
  boxSafe(g, 48, 32, 8, 71, 33, 39, P.brass, 'brass');
  // Raised lip walls around perimeter of tray
  boxSafe(g, 48, 34, 8, 71, 35, 9, P.brassBright, 'brass');
  boxSafe(g, 48, 34, 38, 71, 35, 39, P.brassBright, 'brass');
  boxSafe(g, 70, 34, 8, 71, 35, 39, P.brassBright, 'brass');
  // Warm oak & endgrain butcher-prep inset board on rear half of side shelf
  boxSafe(g, 50, 34, 10, 67, 34, 19, P.oakXZ, 'timber');
  boxSafe(g, 50, 34, 18, 67, 34, 19, P.endgrainOak, 'endgrain');
  // Surgical instruments neatly laid out inside brass tray:
  // 1. Forged steel forceps / surgical shears
  boxSafe(g, 52, 34, 22, 65, 34, 23, P.forgedSteelHi, 'forged_metal');
  boxSafe(g, 60, 34, 24, 65, 34, 25, P.forgedSteel, 'forged_metal');
  // 2. Oak-handled scalpel blade
  boxSafe(g, 52, 34, 28, 57, 34, 29, P.oakHi, 'timber');
  boxSafe(g, 58, 34, 28, 63, 34, 29, P.forgedSteelHi, 'forged_metal');
  // 3. Folded crisp sterile white gauze pads
  drawBandageRoll(g, P, 52, 34, 32, { len: 8, tieCol: P.crimsonRibbon });
  // 4. Two dry emerald & amber ceramic tonic flasks resting on rear board
  drawElixirPhial(g, P, 52, 35, 12, P.elixirEmerald, { tall: true, label: true, stopperCol: P.brassBright, stopperMat: 'brass' });
  drawElixirPhial(g, P, 58, 35, 12, P.elixirAmber, { wide: true, label: true, stopperCol: P.brassBright, stopperMat: 'brass' });

  // Lower brass towel rail hanging a softly pleated clean sterile linen towel
  boxSafe(g, 68, 28, 12, 71, 29, 35, P.brassBright, 'brass');
  boxSafe(g, 68, 16, 16, 71, 27, 31, P.linenWhite, 'fabric');
  boxSafe(g, 70, 16, 20, 71, 27, 21, P.linenCream, 'fabric');
  boxSafe(g, 70, 16, 26, 71, 27, 27, P.linenCream, 'fabric');
  boxSafe(g, 68, 18, 16, 71, 19, 31, P.crimsonRibbon, 'fabric');
  boxSafe(g, 68, 22, 16, 71, 22, 31, P.crimsonRibbon, 'fabric');

  return finishHealerProp(id, g, ctx);
}

// ============================================================================
// 5. hlr_greyharbor_ships_surgeon_chest_desk (kingdom_greyharbor_south)
//    Brass-bound teak naval surgeon's fold-out sea-chest desk with racked
//    amber-glass tonic bottles, neatly tied gauze spools, open medical logbook,
//    brass pocket magnifier, and glowing gimbaled storm-lamp.
//    Grid: 72 x 68 x 44 @ 0.025m -> 1.80m W x 1.70m H x 1.10m D (0.00% drift)
// ============================================================================
export function buildGreyharborShipsSurgeonChestDesk(ctx = {}) {
  const id = 'hlr_greyharbor_ships_surgeon_chest_desk';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
  ];
  const g = makeHealerGrid(72, 68, 44, mats);
  const P = makeHealerPalettes();

  // --- Solid Teak Naval Campaign Sea-Chest Base (y=0..33, x=4..67, z=2..27) ---
  // Corner brass-bound plinth blocks grounded cleanly at y=0..3
  boxSafe(g, 4, 0, 2, 67, 3, 27, P.teakDeep, 'timber');
  boxSafe(g, 4, 0, 2, 7, 3, 5, P.brassDark, 'brass');
  boxSafe(g, 64, 0, 2, 67, 3, 5, P.brassDark, 'brass');
  boxSafe(g, 4, 0, 24, 7, 3, 27, P.brassDark, 'brass');
  boxSafe(g, 64, 0, 24, 67, 3, 27, P.brassDark, 'brass');
  // Main teak sea-chest cabinet carcass
  boxSafe(g, 4, 4, 2, 67, 33, 27, P.teakXY, 'timber');
  // Heavy riveted brass naval corner strapping & dark-iron banding straps
  for (const cx of [4, 64]) {
    boxSafe(g, cx, 0, 2, cx + 3, 33, 5, P.brass, 'brass');
    boxSafe(g, cx, 0, 24, cx + 3, 33, 27, P.brass, 'brass');
  }
  for (const bx of [20, 50]) {
    boxSafe(g, bx, 0, 2, bx + 1, 33, 3, P.darkIron, 'iron');
  }
  // Paneled rear sea-chest face (z=2..3) with brass campaign nameplate
  for (const rx of [8, 28, 48]) {
    boxSafe(g, rx, 6, 2, rx + 15, 27, 2, P.teakDeep, 'timber');
    boxSafe(g, rx + 2, 8, 2, rx + 13, 25, 2, P.teakZY, 'timber');
  }
  // Braided hemp-rope carrying handles on left & right flanks (reaching x=0..3 and x=68..71!)
  for (const [hx, ox] of [[2, 0], [68, 70]]) {
    boxSafe(g, hx, 16, 10, hx + 1, 21, 19, P.brass, 'brass');
    boxSafe(g, ox, 16, 10, ox + 1, 19, 19, P.hempRope, 'thatch');
    boxSafe(g, ox, 18, 12, ox + 1, 19, 17, P.hempRopeDark, 'thatch');
  }

  // Lower recessed teak apothecary drawers (y=6..27, front face z=26..27, even-aligned brass pulls!)
  for (const [dy0, dy1] of [[6, 15], [18, 27]]) {
    for (const [dx0, dx1] of [[8, 33], [38, 63]]) {
      boxSafe(g, dx0, dy0, 26, dx1, dy1, 27, P.teakDeep, 'timber');
      boxSafe(g, dx0 + 1, dy0 + 1, 26, dx1 - 1, dy1 - 1, 27, P.teakHi, 'timber');
      const midX = Math.floor(((dx0 + dx1) / 2) / 2) * 2;
      const midY = Math.floor(((dy0 + dy1) / 2) / 2) * 2;
      // Full 2-voxel-deep even-aligned naval brass flush campaign pull (100% LOD1 survival!)
      boxSafe(g, midX - 2, midY, 26, midX + 3, midY + 1, 27, P.brassBright, 'brass');
      boxSafe(g, midX - 2, midY + 2, 26, midX + 3, midY + 2, 27, P.brassDark, 'brass');
      setSafe(g, midX, midY, 27, P.teakDeep, 'timber');
    }
  }
  // Central brass keyhole escutcheon plate on upper chest lock rail
  boxSafe(g, 34, 28, 26, 37, 29, 27, P.brassBright, 'brass');
  setSafe(g, 35, 29, 27, P.darkIronDeep, 'iron');

  // --- Fold-Out Teak Campaign Writing Desk Leaf & Brass-Shod Front Legs (z=20..43!) ---
  // Thick teak desk top leaf extending frontward to z=43 (exact 0.00% depth!)
  boxSafe(g, 4, 30, 20, 67, 33, 43, P.teakXZ, 'timber');
  boxSafe(g, 4, 30, 42, 67, 31, 43, P.teakDeep, 'timber');
  boxSafe(g, 4, 30, 22, 5, 33, 41, P.endgrainTeak, 'endgrain');
  boxSafe(g, 66, 30, 22, 67, 33, 41, P.endgrainTeak, 'endgrain');
  // Brass corner binding brackets capping outer front leaf edges
  boxSafe(g, 4, 30, 40, 7, 33, 43, P.brassBright, 'brass');
  boxSafe(g, 64, 30, 40, 67, 33, 43, P.brassBright, 'brass');

  // Twin turned teak front trestle legs grounded solidly at y=0..29 with brass sabots
  for (const lx of [6, 62]) {
    boxSafe(g, lx, 0, 38, lx + 3, 3, 41, P.brassDark, 'brass');
    boxSafe(g, lx, 4, 38, lx + 3, 29, 41, P.teakZY, 'timber');
    boxSafe(g, lx, 16, 38, lx + 3, 17, 41, P.brass, 'brass');
    // Stretcher bar tying front leg back securely into sea-chest base
    boxSafe(g, lx, 6, 26, lx + 3, 9, 39, P.teakDeep, 'timber');
    // Angled solid brass fold-down quadrant stay brace
    drawEvenTube(g, [[lx, 20, 28], [lx, 24, 32], [lx, 28, 36]], P.brassBright, 'brass');
  }

  // Recessed forest-teal naval desk blotter inlaid flush on writing leaf
  boxSafe(g, 14, 33, 24, 51, 33, 40, P.navalBlotter, 'fabric');
  boxSafe(g, 14, 33, 24, 51, 33, 24, P.navalBlotterTrim, 'fabric');
  boxSafe(g, 14, 33, 40, 51, 33, 40, P.navalBlotterTrim, 'fabric');

  // --- Upper Open Propped Chest Lid & Pigeonhole Apothecary Rack (y=34..63, z=2..19) ---
  // Back lid shell propped vertically with riveted arched brass trunk ribs
  boxSafe(g, 4, 34, 2, 67, 61, 5, P.teakXY, 'timber');
  boxSafe(g, 6, 62, 2, 65, 63, 7, P.teakDeep, 'timber');
  for (const rx of [4, 24, 46, 64]) {
    boxSafe(g, rx, 34, 0, rx + 3, 61, 2, P.brass, 'brass');
    for (let ry = 40; ry <= 56; ry += 8) {
      boxSafe(g, rx + 1, ry, 0, rx + 2, ry + 1, 0, P.brassBright, 'brass');
    }
  }
  // Decorative horizontal brass rear nameplate bridging center trunk ribs
  boxSafe(g, 28, 48, 1, 45, 53, 2, P.brassBright, 'brass');
  boxSafe(g, 30, 49, 1, 43, 52, 1, P.teakDeep, 'timber');
  // Lower brass toe-kick accent along chest back base
  boxSafe(g, 8, 2, 2, 63, 3, 3, P.brassDark, 'brass');
  // Hinged dark-iron trunk straps bridging chest back & upright lid
  for (const hx of [16, 52]) {
    boxSafe(g, hx, 28, 0, hx + 3, 41, 2, P.darkIron, 'iron');
    boxSafe(g, hx, 32, 0, hx + 3, 35, 2, P.brassBright, 'brass');
  }
  // Side lid wing cheeks framing pigeonhole cubbies (x=4..5, x=66..67)
  boxSafe(g, 4, 34, 4, 7, 59, 19, P.teakZY, 'timber');
  boxSafe(g, 64, 34, 4, 67, 59, 19, P.teakZY, 'timber');
  // Lid shelf tiers & bay partitions (y=46..47, x=24, x=44)
  boxSafe(g, 8, 46, 6, 63, 47, 19, P.teakXZ, 'timber');
  boxSafe(g, 24, 34, 6, 25, 59, 19, P.teakZY, 'timber');
  boxSafe(g, 44, 34, 6, 45, 59, 19, P.teakZY, 'timber');

  // Protective naval brass FIDDLE-RAILS across bottle shelves (stop bottles rolling at sea!)
  for (const ry of [38, 51]) {
    boxSafe(g, 8, ry, 18, 43, ry, 19, P.brassBright, 'brass');
    // Brass rail anchor stanchions
    for (const sx of [12, 28, 40]) {
      boxSafe(g, sx, ry - 4, 18, sx + 1, ry, 19, P.brassDark, 'brass');
    }
  }

  // --- Racked Amber, Emerald & Sea-Blue Tonic Bottles Behind Fiddle-Rails ---
  // Bottom-left cubby (y=34)
  drawElixirPhial(g, P, 10, 34, 10, P.elixirAmber, { tall: true, label: true, stopperCol: P.brass, stopperMat: 'brass' });
  drawElixirPhial(g, P, 14, 34, 10, P.elixirAmber, { tall: false });
  drawElixirPhial(g, P, 18, 34, 10, P.elixirSeaGreen, { tall: true, label: true });
  // Bottom-center cubby (y=34)
  drawElixirPhial(g, P, 28, 34, 10, P.elixirAmber, { wide: true, label: true });
  drawElixirPhial(g, P, 34, 34, 10, P.elixirCobalt, { tall: true });
  drawElixirPhial(g, P, 38, 34, 10, P.elixirAmber, { tall: false, label: true });
  // Bottom-right cubby: neatly tied gauze spools & white ceramic salve crock
  boxSafe(g, 48, 34, 8, 53, 41, 13, P.ceramicIvory, 'plaster');
  boxSafe(g, 48, 40, 8, 53, 41, 13, P.ceramicRim, 'plaster');
  boxSafe(g, 49, 42, 9, 52, 42, 12, P.hempRope, 'thatch');
  drawBandageRoll(g, P, 55, 34, 10, { len: 6, tieCol: P.hempRope, tieMat: 'thatch' });
  drawBandageRoll(g, P, 55, 37, 10, { len: 6, tieCol: P.crimsonRibbon });

  // Upper-left cubby (y=48)
  drawElixirPhial(g, P, 10, 48, 10, P.elixirRuby, { tall: true, label: true });
  drawElixirPhial(g, P, 14, 48, 10, P.elixirAmber, { tall: true });
  drawElixirPhial(g, P, 18, 48, 10, P.elixirEmerald, { tall: false, label: true });
  // Upper-center cubby (y=48)
  drawElixirPhial(g, P, 28, 48, 10, P.elixirAmber, { tall: true, label: true });
  drawElixirPhial(g, P, 32, 48, 10, P.elixirSeaGreen, { wide: true, label: true });
  drawElixirPhial(g, P, 38, 48, 10, P.elixirAmber, { tall: false });
  // Upper-right cubby: stacked gauze spools + dried sea-rosemary sprig
  drawBandageRoll(g, P, 48, 48, 10, { len: 8, tieCol: P.hempRope, tieMat: 'thatch' });
  drawBandageRoll(g, P, 48, 51, 10, { len: 6, tieCol: P.hempRopeDark, tieMat: 'thatch' });
  boxSafe(g, 58, 48, 10, 61, 51, 13, P.ceramicIvory, 'plaster');
  boxSafe(g, 58, 52, 10, 61, 55, 13, P.sageLeaf, 'foliage');

  // --- Open Writing Desk Tableau (y=34..43, z=22..41) ---
  // 1. Center: Open Medical Logbook with splayed cream pages, crisp ink script & crimson bookmark
  boxSafe(g, 24, 34, 26, 45, 34, 37, P.navyCover, 'fabric');
  boxSafe(g, 25, 35, 27, 34, 36, 36, P.parchment, 'fabric');
  boxSafe(g, 36, 35, 27, 44, 36, 36, P.parchment, 'fabric');
  boxSafe(g, 34, 35, 27, 35, 35, 39, P.crimsonRibbon, 'fabric'); // trailing ribbon bookmark!
  // Crisp thin ink script lines (avoiding heavy dark blotches at LOD1!)
  for (const lz of [29, 32, 34]) {
    boxSafe(g, 27, 36, lz, 32, 36, lz, P.parchmentEdge, 'fabric');
    boxSafe(g, 37, 36, lz, 42, 36, lz, P.parchmentEdge, 'fabric');
  }
  setSafe(g, 27, 36, 29, P.inkDark, 'iron');
  setSafe(g, 37, 36, 29, P.inkDark, 'iron');
  // Brass inkstand & graceful feathered quill beside logbook
  boxSafe(g, 46, 34, 25, 49, 36, 28, P.brassDark, 'brass');
  boxSafe(g, 47, 37, 26, 48, 39, 27, P.linenWhite, 'fabric');
  boxSafe(g, 48, 40, 26, 49, 42, 27, P.linenWhite, 'fabric');

  // 2. Left-front: Brass Pocket Magnifier (turned teak handle + circular brass lens ring)
  boxSafe(g, 8, 34, 35, 13, 35, 36, P.teakHi, 'timber');
  boxSafe(g, 14, 34, 31, 19, 35, 36, P.brassBright, 'brass');
  clearBoxSafe(g, 15, 34, 32, 18, 35, 35);
  boxSafe(g, 15, 34, 32, 18, 34, 35, P.clearGlass, 'glass');
  // Extra gauze spool & tonic phial resting near left corner
  drawBandageRoll(g, P, 8, 34, 24, { len: 6, tieCol: P.hempRope, tieMat: 'thatch' });
  drawElixirPhial(g, P, 48, 34, 32, P.elixirAmber, { tall: false, label: true });

  // --- Right Corner Tall Gimbaled Brass Storm-Lamp (x=52..65, y=34..67, z=22..35!) ---
  // Stepped weighted naval brass base bolted to desk corner (y=34..37)
  drawEvenOctagonSlab(g, 58, 34, 35, 28, 5, 5, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 58, 36, 37, 28, 4, 4, P.brass, 'brass');
  // Curved upright brass gimbal U-yoke arms embracing the swinging lamp
  boxSafe(g, 52, 36, 28, 53, 47, 29, P.brassBright, 'brass');
  boxSafe(g, 64, 36, 28, 65, 47, 29, P.brassBright, 'brass');
  boxSafe(g, 52, 36, 28, 65, 37, 29, P.brassBright, 'brass');
  // Horizontal octagonal gimbal ring welded into both yoke pivots at y=46..47
  boxSafe(g, 54, 46, 22, 63, 47, 35, P.brassBright, 'brass');
  clearBoxSafe(g, 56, 46, 24, 61, 47, 33);
  // Central brass lamp reservoir seated squarely inside gimbal ring (y=40..45)
  drawEvenOctagonSlab(g, 58, 40, 45, 28, 4, 4, P.brass, 'brass');
  drawEvenOctagonSlab(g, 58, 44, 45, 28, 5, 5, P.brassDark, 'brass');
  // Bright glowing warm-amber storm-lamp core (6x6x8 even-aligned emissive_rune!)
  boxSafe(g, 56, 46, 26, 61, 55, 31, P.stormLampGlow, 'emissive_rune');
  // Clear glass hurricane corner panes & brass protective cage bars
  for (const [gx, gz] of [[54, 24], [62, 24], [54, 32], [62, 32]]) {
    boxSafe(g, gx, 46, gz, gx + 1, 55, gz + 1, P.clearGlass, 'glass');
  }
  boxSafe(g, 54, 46, 28, 55, 55, 29, P.brassDark, 'brass');
  boxSafe(g, 62, 46, 28, 63, 55, 29, P.brassDark, 'brass');
  // Stepped brass pagoda storm chimney & bail ring peaking cleanly at y=67 (1.70m exact!)
  boxSafe(g, 54, 56, 24, 63, 57, 33, P.brass, 'brass');
  drawEvenOctagonSlab(g, 58, 58, 61, 28, 4, 4, P.brassBright, 'brass');
  drawEvenOctagonSlab(g, 58, 62, 63, 28, 3, 3, P.brassDark, 'brass');
  boxSafe(g, 58, 64, 28, 59, 67, 29, P.brassBright, 'brass');
  // Re-stamp yoke lock into reservoir base so lamp assembly is rock-solid 6-connected
  boxSafe(g, 54, 40, 28, 63, 41, 29, P.brassDark, 'brass');

  return finishHealerProp(id, g, ctx);
}
