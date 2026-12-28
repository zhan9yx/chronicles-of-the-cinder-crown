/**
 * @file src/content/packs/props_civic/adventurer_tavern_and_bounty_props/bountyPropsA.js
 * Hero furnishings 1-3 for `pack_adventurer_tavern_and_bounty_props` (vs = 0.025m):
 *   1. bty_guild_contract_bounty_kiosk           (display_shelf, kingdom_morningstar)
 *   2. bty_tavern_drake_skull_trophy_hearth      (cooking_hearth, marches_ironthorn)
 *   3. bty_adventurer_strategy_map_and_dice_table (dining_table, kingdom_greyharbor_south)
 */

import {
  boxSafe,
  clearBoxSafe,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenCandle,
  drawEvenTube,
  drawHangingLantern,
  drawPinnedContract,
  finishTavernProp,
  hash3,
  lerp,
  makeTavernGrid,
  makeTavernPalettes,
  setSafe,
} from './shared.js';

// ============================================================================
// 1. bty_guild_contract_bounty_kiosk (2.20 x 2.55 x 1.10m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..101 (102), z = 4..47 (44)
// ============================================================================
export function buildGuildContractBountyKiosk(ctx = {}) {
  const id = 'bty_guild_contract_bounty_kiosk';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'glass', 'glaze', 'iron', 'plaster', 'tile', 'timber',
  ];
  const g = makeTavernGrid(96, 106, 52, mats);
  const P = makeTavernPalettes();
  const cx = 48;

  // --- Grounded heavy-oak trestle sleeper feet with iron boot straps (y = 0..7) ---
  for (const px of [12, 78]) {
    // Broad solid front-to-back foot sled grounded flush at y = 0..1
    boxSafe(g, px - 2, 0, 6, px + 7, 5, 45, P.oakDarkZY, 'timber');
    // Beveled chamfered front & back toe caps (even-aligned!)
    boxSafe(g, px - 2, 0, 6, px + 7, 3, 9, P.oakDarkXY, 'timber');
    boxSafe(g, px - 2, 0, 42, px + 7, 3, 45, P.oakDarkXY, 'timber');
    // Forged-iron collar foot bands + bright brass rivet studs
    boxSafe(g, px - 2, 2, 14, px + 7, 5, 15, P.ironDark, 'forged_metal');
    boxSafe(g, px - 2, 2, 36, px + 7, 5, 37, P.ironDark, 'forged_metal');
    // Exposed sawn oak endgrain faces on foot ends
    boxSafe(g, px, 1, 6, px + 5, 2, 6, P.endgrainDark, 'endgrain');
    boxSafe(g, px, 1, 45, px + 5, 2, 45, P.endgrainDark, 'endgrain');

    // Angled knee-brace gussets linking sleeper feet solidly up into upright posts!
    drawEvenTube(g, [[px + 2, 4, 8], [px + 2, 14, 16], [px + 2, 22, 22]], P.oakDarkZY, 'timber');
    drawEvenTube(g, [[px + 2, 4, 42], [px + 2, 14, 34], [px + 2, 22, 28]], P.oakDarkZY, 'timber');
  }
  // Low heavy oak cross-stretcher tie beam uniting left & right bases (y = 6..11)
  boxSafe(g, 18, 6, 22, 77, 11, 27, P.oakDarkXY, 'timber');
  boxSafe(g, 20, 6, 20, 23, 11, 29, P.ironDark, 'iron');
  boxSafe(g, 72, 6, 20, 75, 11, 29, P.ironDark, 'iron');

  // --- Twin massive 6x6 chamfered guildhall oak posts (y = 4..81) ---
  for (const px of [12, 78]) {
    boxSafe(g, px, 4, 22, px + 5, 81, 27, P.oakZY, 'timber');
    // Forged-iron post banding collars + brass stud heads
    for (const cy of [20, 44, 70]) {
      boxSafe(g, px - 1, cy, 21, px + 6, cy + 1, 28, P.ironDark, 'forged_metal');
      boxSafe(g, px + 2, cy, 28, px + 3, cy + 1, 28, P.brassBright, 'brass');
      boxSafe(g, px + 2, cy, 21, px + 3, cy + 1, 21, P.brassBright, 'brass');
    }
    // Inner diagonal eave knee-braces supporting roof plate
    const dir = px < cx ? 1 : -1;
    drawEvenTube(g, [
      [px + (dir > 0 ? 4 : 0), 68, 24],
      [px + (dir > 0 ? 10 : -6), 74, 24],
      [px + (dir > 0 ? 16 : -12), 78, 24],
    ], P.oakDarkXY, 'timber');
  }

  // --- Solid double-sided framed oak noticeboard & cork panel (x = 18..77, y = 30..75) ---
  // Heavy outer dark-oak board frame rails & center mullion
  boxSafe(g, 18, 30, 21, 77, 35, 28, P.oakDarkXY, 'timber');
  boxSafe(g, 18, 70, 21, 77, 77, 28, P.oakDarkXY, 'timber');
  boxSafe(g, 18, 35, 22, 21, 70, 27, P.oakDarkZY, 'timber');
  boxSafe(g, 74, 35, 22, 77, 70, 27, P.oakDarkZY, 'timber');
  // Recessed warm oak/cork pinning panel (solid z = 24..25 -> clean separation from z=26..27 front posters & z=22..23 rear posters!)
  boxSafe(g, 22, 36, 24, 73, 69, 25, P.corkBoard, 'timber');
  // Subtle framed vertical oak plank strips visible behind posters on front & back
  boxSafe(g, 46, 36, 23, 47, 69, 23, P.oakDarkXY, 'timber');
  // Rear oak wainscot cross-battens + wrought-iron X-strap reinforcement (Back 3/4 craft!)
  drawEvenTube(g, [[20, 34, 22], [47, 52, 22], [75, 69, 22]], P.oakDarkXY, 'timber');
  drawEvenTube(g, [[75, 34, 22], [47, 52, 22], [20, 69, 22]], P.oakDarkXY, 'timber');

  // Corner brass reinforcing L-brackets on upper board frame
  for (const bx of [18, 74]) {
    boxSafe(g, bx, 70, 28, bx + 3, 73, 28, P.brass, 'brass');
    boxSafe(g, bx, 70, 21, bx + 3, 73, 21, P.brass, 'brass');
  }

  // Heraldic Morningstar Guild Rank Crest plaque centered along top header beam (x = 34..61, y = 71..79)
  boxSafe(g, 34, 70, 28, 61, 77, 29, P.walnutDarkXY, 'timber');
  boxSafe(g, 36, 71, 29, 59, 76, 29, P.cobaltRibbon, 'fabric');
  // Brass sunburst emblem centered at x = 47..48, y = 73..74
  boxSafe(g, 45, 72, 29, 50, 75, 30, P.brass, 'brass');
  boxSafe(g, 47, 73, 30, 48, 74, 30, P.brassBright, 'brass');
  boxSafe(g, 42, 73, 29, 44, 74, 29, P.brassBright, 'brass');
  boxSafe(g, 51, 73, 29, 53, 74, 29, P.brassBright, 'brass');

  // --- Front (+Z) layered 2-vox-deep crimson-sealed wanted posters & contracts (z = 26..27) ---
  // Note: cork panel stops at z=25 (odd), posters occupy z=26..27 (even..odd) so step=2 LOD1 is 100% pure parchment!
  // 1) Large Hero Wanted Poster (upper-left) with crimson banner & portrait sketch + big crimson wax seal
  drawPinnedContract(g, 24, 48, 37, 67, 26, 1, P.parchment, P, {
    headerColor: P.parchmentRedInk,
    headerMat: 'plaster',
    hasPortrait: true,
    hasRibbon: true,
    bigSeal: true,
  });
  // 2) Royal Guild Charter Decree (center) with cobalt ribbon & wax seal
  drawPinnedContract(g, 40, 46, 53, 67, 26, 1, P.parchmentWarm, P, {
    headerColor: P.cobaltRibbon,
    headerMat: 'fabric',
    cobalt: true,
    hasRibbon: true,
  });
  // 3) Wyvern-Slaying High Bounty Notice (right) aged warm parchment with crimson header, wyvern emblem & round wax seal
  drawPinnedContract(g, 56, 50, 71, 67, 26, 1, P.parchmentAged, P, {
    headerColor: P.crimsonRibbon,
    headerMat: 'fabric',
    hasPortrait: true,
    portraitKind: 'wyvern',
    hasRibbon: true,
    bigSeal: true,
  });
  // 4) Smaller layered caravan & herb contracts tucked neatly across lower tier
  drawPinnedContract(g, 26, 36, 35, 45, 26, 1, P.parchmentWarm, P);
  drawPinnedContract(g, 38, 36, 49, 43, 26, 1, P.parchment, P, { cobalt: true });
  drawPinnedContract(g, 54, 36, 63, 47, 26, 1, P.parchment, P, { hasRibbon: true });
  // Crisp bounty slip pinned at far-right lower tier (z = 26..27, pure parchment directly on corkboard!)
  drawPinnedContract(g, 64, 38, 71, 47, 26, 1, P.parchmentWarm, P, {
    headerColor: P.parchmentRedInk,
    headerMat: 'plaster',
  });
  // Hanging crimson guild-rank pennant ribbon below left header edge
  boxSafe(g, 36, 66, 28, 37, 70, 29, P.crimsonRibbon, 'fabric');
  boxSafe(g, 36, 64, 28, 37, 65, 29, P.brassBright, 'brass');

  // --- Rear (-Z) posted secondary notices (z = 20..21 -> pure parchment at LOD1!) ---
  drawPinnedContract(g, 26, 48, 39, 65, 20, -1, P.parchmentWarm, P, {
    headerColor: P.cobaltRibbon,
    headerMat: 'fabric',
    cobalt: true,
    hasRibbon: true,
  });
  drawPinnedContract(g, 54, 46, 69, 63, 20, -1, P.parchment, P, {
    headerColor: P.crimsonRibbon,
    headerMat: 'fabric',
    hasPortrait: true,
  });
  drawPinnedContract(g, 42, 38, 53, 53, 20, -1, P.parchmentAged, P, {
    hasRibbon: true,
  });
  // Rear low brass notice ledge rail for filed scrolls
  boxSafe(g, 22, 30, 18, 73, 33, 21, P.oakXZ, 'timber');
  // Small rolled parchment scroll tube seated on rear ledge
  boxSafe(g, 26, 34, 18, 37, 35, 21, P.parchment, 'plaster');
  boxSafe(g, 30, 34, 18, 31, 35, 21, P.crimsonRibbon, 'fabric');

  // --- Lower front wax-seal & ink desk ledge (y = 24..31, z = 28..41, supported on curved oak corbels!) ---
  boxSafe(g, 18, 28, 28, 77, 31, 41, P.oakXZ, 'timber');
  boxSafe(g, 18, 28, 40, 77, 29, 41, P.oakDarkXY, 'timber');
  boxSafe(g, 18, 30, 41, 77, 30, 41, P.brass, 'brass');
  // Solid carved oak corbel brackets dropping from desk underside into frame posts
  for (const kx of [18, 46, 74]) {
    boxSafe(g, kx, 16, 26, kx + 3, 27, 29, P.oakDarkZY, 'timber');
    boxSafe(g, kx, 22, 30, kx + 3, 27, 35, P.oakDarkZY, 'timber');
    boxSafe(g, kx, 25, 36, kx + 3, 27, 39, P.oakDarkZY, 'timber');
  }
  // Open parchment contract sheet flat on desk center (z = 31..38)
  boxSafe(g, 36, 32, 32, 55, 33, 39, P.parchment, 'plaster');
  boxSafe(g, 38, 33, 34, 49, 33, 35, P.parchmentInk, 'plaster');
  boxSafe(g, 38, 33, 37, 51, 33, 37, P.parchmentInk, 'plaster');
  // Crimson wax-seal signet stamp & seal sticks in wooden tray (right side of desk)
  boxSafe(g, 60, 32, 31, 71, 33, 38, P.oakDarkXZ, 'timber');
  boxSafe(g, 62, 34, 32, 65, 35, 37, P.crimsonWax, 'glaze');
  boxSafe(g, 67, 34, 32, 69, 35, 37, P.cobaltSeal, 'glaze');
  boxSafe(g, 62, 32, 39, 65, 35, 40, P.brass, 'brass'); // signet handle
  boxSafe(g, 63, 36, 39, 64, 37, 40, P.walnutDarkXY, 'timber');
  // Dark-iron inkwell + pale angled feather quill (left side of desk, even-safe!)
  boxSafe(g, 24, 32, 33, 27, 35, 36, P.ironDark, 'iron');
  boxSafe(g, 25, 36, 34, 26, 36, 35, P.brassBright, 'brass');
  drawEvenTube(g, [[24, 36, 34], [22, 40, 34], [20, 44, 34]], P.parchment, 'plaster');
  // Small stacked filed-contract bundle tied with crimson ribbon
  boxSafe(g, 22, 32, 29, 33, 35, 31, P.parchmentWarm, 'plaster');
  boxSafe(g, 26, 32, 29, 27, 35, 31, P.crimsonRibbon, 'fabric');

  // --- Side-mounted Hanging Brass Contract Bell (right iron scroll bracket, x = 78..89) ---
  // Heavy iron wall bracket arm projecting straight from right oak post at y = 66..71
  boxSafe(g, 78, 68, 24, 89, 69, 25, P.ironDark, 'forged_metal');
  boxSafe(g, 78, 62, 24, 81, 67, 25, P.ironDark, 'forged_metal');
  drawEvenTube(g, [[80, 62, 24], [84, 66, 24], [86, 68, 24]], P.iron, 'forged_metal');
  // Solid iron bell hook & flared cast-brass contract bell (even-aligned at x=84..89, z=22..27)
  boxSafe(g, 86, 64, 24, 87, 67, 25, P.ironDark, 'iron');
  boxSafe(g, 84, 62, 22, 89, 63, 27, P.brassDark, 'brass');
  boxSafe(g, 84, 58, 22, 89, 61, 27, P.brass, 'brass');
  boxSafe(g, 83, 56, 21, 90, 57, 28, P.brassBright, 'brass');
  // Bell clapper knob peeking below rim
  boxSafe(g, 86, 54, 24, 87, 55, 25, P.ironDark, 'iron');
  // Hanging crimson bell-pull cord anchored cleanly downward to bracket post or short tassel (keep attached to bell!)
  boxSafe(g, 86, 50, 24, 87, 53, 25, P.crimsonRibbon, 'fabric');

  // --- Hooded Warm Reading Lantern on front-left iron bracket (emissive_rune, illuminates posters!) ---
  // Sturdy iron bracket arm projecting forward from top-left rail (x=14..21, y=72..75, z=26..37)
  boxSafe(g, 14, 72, 26, 17, 75, 37, P.ironDark, 'forged_metal');
  drawEvenTube(g, [[15, 66, 28], [15, 70, 32], [15, 72, 36]], P.iron, 'forged_metal');
  // Lantern suspended down from y=71, hanging around y=56..68, well clear of posters!
  drawHangingLantern(g, 14, 71, 36, 4, P);

  // --- Companion small iron strap hook & lantern glow reflection balance on rear right ---
  // Keep outer left x >= 4 and outer right x <= 91! Check lantern max X: 14+4=18, min X: 14-3=11. Bell max X: 90 <= 91!

  // --- Gable shingled dark-slate canopy roof (y = 78..97, x = 4..91, z = 4..47) ---
  // Heavy perimeter oak eave beams supporting rafters (do NOT slice through corner posts!)
  boxSafe(g, 6, 76, 8, 89, 79, 43, P.oakDarkXZ, 'timber');
  // Hollow underside cleanly between posts only, keeping posts solidly tied y=4..81!
  clearBoxSafe(g, 19, 76, 12, 76, 77, 39);
  // Subtle exposed rafter tails jutting under eaves front & back
  for (let rx = 8; rx <= 88; rx += 8) {
    boxSafe(g, rx, 76, 6, rx + 1, 78, 9, P.oakDarkZY, 'timber');
    boxSafe(g, rx, 76, 42, rx + 1, 78, 45, P.oakDarkZY, 'timber');
  }
  // Pitched gabled roof sloping down toward -Z and +Z (center axis z = 25.5, span 22 vox each way!)
  for (let z = 4; z <= 47; z += 1) {
    const dist = Math.abs(z - 25.5);
    const ry = Math.round(95 - dist * 0.72);
    const isEdgeX = (x) => x <= 6 || x >= 89;
    for (let x = 4; x <= 91; x += 1) {
      // Solid 2-vox slate shingle roof slope
      const shadeFn = (Math.floor(z / 3) & 1) === 0 ? P.slateRoof : P.slateRoofDark;
      boxSafe(g, x, ry, z, x, ry + 1, z, isEdgeX(x) ? P.oakDarkZY : shadeFn, isEdgeX(x) ? 'timber' : 'tile');
      // Solid gable end oak fill triangles at x = 10..15 and x = 80..85 so roof is richly supported
      if ((x >= 10 && x <= 15) || (x >= 80 && x <= 85)) {
        if (ry > 79) {
          boxSafe(g, x, 79, z, x, ry - 1, z, P.oakZY, 'timber');
        }
      }
      // Scalloped dark-oak bargeboard fascia along left & right overhangs
      if ((x === 4 || x === 5 || x === 90 || x === 91) && ry >= 79) {
        boxSafe(g, x, ry - 2, z, x, ry - 1, z, P.oakDarkZY, 'timber');
      }
    }
    // Exposed sawn ridge beam endgrain inside gable peaks
    if (z >= 24 && z <= 27) {
      boxSafe(g, 8, 92, z, 9, 95, z, P.endgrain, 'endgrain');
      boxSafe(g, 86, 92, z, 87, 95, z, P.endgrain, 'endgrain');
    }
  }
  // Ornate brass roof ridge cresting + twin Morningstar peak finials reaching y = 101 exact (2.55m!)
  boxSafe(g, 4, 96, 24, 91, 97, 27, P.brass, 'brass');
  for (let fx = 16; fx <= 78; fx += 10) {
    boxSafe(g, fx, 98, 25, fx + 1, 99, 26, P.brassBright, 'brass');
  }
  for (const gx of [6, 88]) {
    boxSafe(g, gx, 98, 24, gx + 1, 101, 27, P.brassBright, 'brass');
  }

  return finishTavernProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 2. bty_tavern_drake_skull_trophy_hearth (2.30 x 2.90 x 1.20m, vs = 0.025m)
//    Occupied bounds: x = 4..95 (92), y = 0..115 (116), z = 4..51 (48)
// ============================================================================
export function buildTavernDrakeSkullTrophyHearth(ctx = {}) {
  const id = 'bty_tavern_drake_skull_trophy_hearth';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain',
    'forged_metal', 'iron', 'plaster', 'stone', 'timber',
  ];
  const g = makeTavernGrid(100, 120, 56, mats);
  const P = makeTavernPalettes();
  const cx = 48;

  // --- Broad rugged fieldstone hearth apron slab (y = 0..5, x = 4..95, z = 4..51) ---
  boxSafe(g, 4, 0, 4, 95, 3, 51, P.fieldstoneDark, 'stone');
  boxSafe(g, 4, 4, 4, 95, 5, 51, P.hearthSlabXZ, 'ashlar');
  // Soot-darkened stone patch centered before open firebox
  boxSafe(g, 24, 5, 14, 73, 5, 43, P.hearthSootXZ, 'ashlar');
  // Raised dressed fieldstone curb framing hearth apron front & corners
  boxSafe(g, 4, 4, 48, 95, 6, 51, P.fieldstoneLight, 'ashlar');
  boxSafe(g, 4, 6, 48, 17, 7, 51, P.fieldstoneXY, 'stone');
  boxSafe(g, 82, 6, 48, 95, 7, 51, P.fieldstoneXY, 'stone');
  // Forged-iron low hearth fender rail keeping tavern coals contained
  boxSafe(g, 22, 6, 45, 75, 7, 46, P.ironDark, 'forged_metal');
  for (const fx of [22, 34, 48, 62, 74]) {
    boxSafe(g, fx, 6, 45, fx + 1, 9, 46, P.iron, 'forged_metal');
  }
  boxSafe(g, 22, 9, 45, 75, 10, 46, P.brassDark, 'brass');

  // --- Massive battered fieldstone fireplace piers & chimney breast (y = 6..115) ---
  boxSafe(g, 8, 6, 4, 91, 47, 35, (x, y, z) => (
    z === 4 || z === 35 ? P.fieldstoneXY(x, y, z) : P.fieldstoneZY(x, y, z)
  ), 'ashlar');
  // Irregular stepped rough fieldstone corner quoins flanking piers
  for (let qy = 8; qy <= 44; qy += 6) {
    const out = ((qy / 6) & 1) === 0 ? 1 : 0;
    boxSafe(g, 6 - out, qy, 30, 10, qy + 3, 36, P.fieldstoneLight, 'stone');
    boxSafe(g, 89, qy, 30, 93 + out, qy + 3, 36, P.fieldstoneLight, 'stone');
    boxSafe(g, 6 - out, qy, 4, 10, qy + 3, 9, P.fieldstoneDark, 'stone');
    boxSafe(g, 89, qy, 4, 93 + out, qy + 3, 9, P.fieldstoneDark, 'stone');
  }

  // Tapered upper chimney breast rising behind halberds & wyvern skull (y = 52..105, z = 4..23!)
  boxSafe(g, 14, 52, 4, 85, 81, 23, (x, y, z) => (
    z === 4 || z === 23 ? P.fieldstoneXY(x, y, z) : P.fieldstoneZY(x, y, z)
  ), 'ashlar');
  boxSafe(g, 18, 82, 4, 81, 105, 21, (x, y, z) => (
    z === 4 || z === 21 ? P.fieldstoneXY(x, y, z) : P.fieldstoneZY(x, y, z)
  ), 'ashlar');
  // Corbeled Ironthorn stepped stone chimney crown peaking at y = 115 exact (2.90m!)
  boxSafe(g, 14, 106, 4, 85, 111, 23, P.fieldstoneLight, 'ashlar');
  boxSafe(g, 12, 112, 4, 87, 115, 25, P.fieldstoneDark, 'stone');
  boxSafe(g, 12, 109, 22, 87, 110, 23, P.ironDark, 'forged_metal');

  // Rear masonry soot clean-out hatch, iron damper lever & wrought-iron S-scroll wall anchor (Back 3/4!)
  boxSafe(g, 40, 12, 4, 57, 29, 5, P.ironDark, 'forged_metal');
  boxSafe(g, 38, 10, 4, 59, 11, 5, P.fieldstoneLight, 'stone');
  boxSafe(g, 38, 30, 4, 59, 31, 5, P.fieldstoneLight, 'stone');
  boxSafe(g, 42, 20, 4, 43, 21, 4, P.brassBright, 'brass');
  boxSafe(g, 64, 18, 4, 67, 25, 4, P.ironDark, 'iron');
  boxSafe(g, 65, 22, 4, 69, 23, 4, P.brass, 'brass');
  boxSafe(g, 46, 68, 4, 51, 83, 4, P.ironDark, 'iron');
  boxSafe(g, 42, 74, 4, 55, 77, 4, P.iron, 'iron');

  // --- Left recessed firewood storage cubby (x = 12..21, y = 6..21, z = 18..35) ---
  clearBoxSafe(g, 12, 6, 18, 21, 21, 36);
  // Stacked split oak hearth logs resting flush on y = 6 (hearth slab y = 5!)
  for (let row = 0; row < 3; row += 1) {
    const ly = 6 + row * 3;
    const count = row === 2 ? 2 : 3;
    for (let i = 0; i < count; i += 1) {
      const lx = 13 + i * 3 + (row === 2 ? 1 : 0);
      boxSafe(g, lx, ly, 20, lx + 1, ly + 2, 33, P.charredLog, 'timber');
      boxSafe(g, lx, ly, 34, lx + 1, ly + 2, 34, P.endgrain, 'endgrain');
    }
  }

  // --- Deep arched soot-lined firebox cavity (x = 26..73, y = 6..41, z = 12..36) ---
  clearBoxSafe(g, 26, 6, 12, 73, 34, 36);
  for (let x = 26; x <= 73; x += 1) {
    const nx = (x - 49.5) / 24;
    const archTop = 34 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.5);
    clearBoxSafe(g, x, 33, 12, x, archTop, 36);
  }
  boxSafe(g, 25, 6, 10, 74, 42, 11, P.fireboxSoot, 'stone');
  boxSafe(g, 24, 6, 11, 25, 36, 35, P.fireboxBrick, 'stone');
  boxSafe(g, 74, 6, 11, 75, 36, 35, P.fireboxBrick, 'stone');
  // Cast-iron heraldic fireback plate on rear firebox wall
  boxSafe(g, 40, 12, 12, 59, 30, 12, P.ironDark, 'forged_metal');
  drawDisc(g, 49.5, 22, 12.5, 4.0, P.iron, 'iron');
  // Carved fieldstone arch voussoirs framing firebox opening
  for (let x = 23; x <= 76; x += 1) {
    const nx = (x - 49.5) / 26.5;
    if (Math.abs(nx) <= 1.0) {
      const ay = 34 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 7.0);
      const isKey = Math.abs(x - 49.5) <= 2.5;
      boxSafe(g, x, ay + 1, 33, x, ay + (isKey ? 5 : 4), isKey ? 37 : 36, isKey ? P.fieldstoneLight : P.fieldstoneDark, 'ashlar');
    }
  }

  // --- Heavy charred-oak mantel beam (y = 44..51, x = 6..93, z = 4..41) ---
  // Carved stone corbels carrying mantel beam ends
  for (const kx of [10, 82]) {
    boxSafe(g, kx, 36, 33, kx + 7, 43, 39, P.fieldstoneLight, 'ashlar');
    boxSafe(g, kx, 40, 38, kx + 7, 43, 41, P.fieldstoneDark, 'stone');
  }
  boxSafe(g, 6, 44, 4, 93, 51, 41, P.oakDarkXZ, 'timber');
  boxSafe(g, 6, 44, 40, 93, 51, 41, P.oakXY, 'timber');
  // Hammered blackened-iron strap brackets & brass rivets across mantel lintel
  for (const sx of [16, 48, 80]) {
    boxSafe(g, sx, 44, 41, sx + 3, 51, 41, P.ironDark, 'forged_metal');
    boxSafe(g, sx + 1, 46, 41, sx + 2, 47, 41, P.brassBright, 'brass');
    boxSafe(g, sx + 1, 49, 41, sx + 2, 50, 41, P.brassBright, 'brass');
  }
  // Mantel surface accents: twin stout iron candleholders & dry pewter tankard
  for (const mx of [18, 76]) {
    drawEvenCandle(g, mx, 52, 34, 6, P, true);
  }
  // Heavy iron ash-poker & shovel stand grounded on right hearth apron (x = 82..89, z = 40..47)
  boxSafe(g, 82, 6, 40, 89, 7, 47, P.ironDark, 'forged_metal');
  boxSafe(g, 84, 8, 42, 85, 33, 43, P.iron, 'iron');
  boxSafe(g, 82, 30, 42, 87, 31, 46, P.brass, 'brass');
  boxSafe(g, 82, 8, 45, 83, 29, 46, P.ironDark, 'forged_metal');

  // --- Firebox interior: forged grate, oak logs & glowing hearth embers (ZERO static fluids!) ---
  for (const gx of [36, 46, 56, 64]) {
    boxSafe(g, gx, 6, 17, gx + 1, 10, 29, P.ironDark, 'forged_metal');
  }
  boxSafe(g, 34, 9, 17, 67, 10, 29, P.iron, 'forged_metal');
  // Thick charred split oak logs resting across grate
  for (let x = 36; x <= 65; x += 1) {
    boxSafe(g, x, 11, 20, x, 14, 23, (x <= 37 || x >= 64) ? P.emberLogEnd : P.charredLog, 'timber');
    boxSafe(g, x, 11, 24, x, 14, 27, (x <= 37 || x >= 64) ? P.endgrainDark : P.charredLog, 'endgrain');
  }
  // Rich glowing bed of dry oak hearth-embers (emissive_rune, even-safe!)
  boxSafe(g, 36, 10, 18, 65, 11, 29, P.emberCoal, 'emissive_rune');
  boxSafe(g, 40, 12, 20, 61, 13, 27, P.emberCoal, 'emissive_rune');
  // Dancing warm hearth flame tongues right beneath soup cauldron (2x2 aligned!)
  const flameCols = [
    [38, 22, 20],
    [44, 24, 22],
    [52, 22, 24],
    [58, 24, 22],
    [62, 22, 19],
  ];
  for (const [fx, fz, fTop] of flameCols) {
    const bx = Math.floor(fx / 2) * 2;
    const bz = Math.floor(fz / 2) * 2;
    boxSafe(g, bx, 12, bz, bx + 3, 16, bz + 3, P.flameBase, 'emissive_rune');
    boxSafe(g, bx, 16, bz, bx + 3, fTop - 2, bz + 1, P.flameMid, 'emissive_rune');
    boxSafe(g, bx, fTop - 2, bz, bx + 1, fTop - 1, bz + 1, P.flameTip, 'emissive_rune');
  }

  // --- Cast-iron soup cauldron hanging from swinging wrought-iron crane arm (dry hollow shell!) ---
  // Heavy hinge pintles anchored deep inside left firebox pier (x = 24..27, z = 24..27)
  boxSafe(g, 24, 18, 24, 27, 37, 27, P.ironDark, 'forged_metal');
  // Horizontal swinging crane arm projecting out over hearth coals (x = 26..51, y = 34..35)
  boxSafe(g, 26, 34, 24, 51, 35, 25, P.ironDark, 'forged_metal');
  // Diagonal brace strut uniting vertical hinge post & horizontal arm
  drawEvenTube(g, [[26, 22, 24], [32, 28, 24], [38, 34, 24]], P.iron, 'forged_metal');
  // Solid even-aligned pothook chain dropping straight to cauldron bail handle
  boxSafe(g, 48, 29, 24, 49, 34, 25, P.iron, 'iron');
  // Curved cauldron bail handle meeting rim ear lugs
  drawEvenTube(g, [[42, 28, 24], [48, 30, 24], [54, 28, 24]], P.ironDark, 'forged_metal');
  // Bulbous dry cast-iron soup cauldron belly (x = 41..56, y = 18..29, z = 19..30, ZERO static fluids!)
  drawEllipsoid(g, 48.5, 23, 24.5, 7.6, 5.2, 6.2, P.ironDark, 'iron');
  // Hollow dry upper rim & dark shadowed empty cauldron cavity
  drawDisc(g, 48.5, 28, 24.5, 6.8, P.iron, 'forged_metal');
  drawDisc(g, 48.5, 28, 24.5, 4.6, P.fireboxSoot, 'stone');
  // Subtle dry iron ladle handle leaning diagonally from inside cauldron rim
  drawEvenTube(g, [[46, 28, 24], [50, 32, 26], [54, 34, 28]], P.iron, 'iron');

  // --- Crossed Iron Halberds & Oak Trophy Plaque above mantel (y = 54..97, z = 24..27) ---
  // Left-to-right & right-to-left diagonal polearms anchored solidly against chimney breast (z = 24..25)
  drawEvenTube(g, [[22, 54, 24], [48, 76, 24], [74, 96, 24]], P.oakDarkXY, 'timber');
  drawEvenTube(g, [[74, 54, 24], [48, 76, 24], [22, 96, 24]], P.oakDarkXY, 'timber');
  // Brass polearm ferrules & butt caps at bottom ends
  boxSafe(g, 20, 52, 24, 23, 55, 25, P.brass, 'brass');
  boxSafe(g, 72, 52, 24, 75, 55, 25, P.brass, 'brass');
  // Forged steel halberd crescent axe-blades, spear points & rear spikes at upper ends!
  for (const side of [-1, 1]) {
    const bx = side < 0 ? 22 : 74;
    // Tall spear point seated solidly into shaft top
    boxSafe(g, bx - 1, 95, 24, bx + 1, 101, 25, P.iron, 'forged_metal');
    boxSafe(g, bx, 100, 24, bx, 103, 25, P.iron, 'forged_metal');
    // Broad curved outward axe blade joined seamlessly to shaft at bx + dir * 1
    const dir = side < 0 ? -1 : 1;
    boxSafe(g, bx + dir * 1, 88, 24, bx + dir * 7, 96, 25, P.iron, 'forged_metal');
    boxSafe(g, bx + dir * 6, 86, 24, bx + dir * 8, 97, 25, P.ironDark, 'forged_metal');
    // Rear armor-piercing fluke spike attached directly to shaft
    boxSafe(g, bx - dir * 1, 92, 24, bx - dir * 5, 93, 25, P.ironDark, 'forged_metal');
  }

  // Dark carved chamfered oak trophy shield plaque (x = 34..61, y = 58..89, z = 24..27)
  for (let y = 58; y <= 89; y += 1) {
    const t = (y - 58) / 31;
    const halfW = t < 0.35 ? Math.round(lerp(4, 13.5, t / 0.35)) : (t > 0.85 ? Math.round(lerp(13.5, 11, (t - 0.85) / 0.15)) : 14);
    boxSafe(g, cx - halfW, y, 24, cx + halfW - 1, y, 27, P.walnutDarkXY, 'timber');
    if (halfW > 4) {
      boxSafe(g, cx - halfW, y, 27, cx - halfW + 1, y, 27, P.ironDark, 'forged_metal');
      boxSafe(g, cx + halfW - 2, y, 27, cx + halfW - 1, y, 27, P.ironDark, 'forged_metal');
    }
  }
  boxSafe(g, cx - 14, 88, 26, cx + 13, 89, 27, P.brassDark, 'brass');
  // Four gilded plaque corner mounting studs
  for (const [sx, sy] of [[37, 84], [58, 84], [40, 68], [55, 68]]) {
    boxSafe(g, sx, sy, 28, sx + 1, sy + 1, 28, P.brassBright, 'brass');
  }

  // --- Dramatic carved pale-ivory mounted wyvern-skull trophy (y = 60..97, z = 28..47) ---
  // Back cranium plate fused deeply into oak plaque (zero floating risk!)
  boxSafe(g, 40, 68, 28, 55, 81, 35, P.boneCream, 'plaster');
  // Rounded upper cranial dome & fierce angled V-shaped supraorbital brow ridges
  drawEllipsoid(g, 47.5, 76, 33, 7.6, 5.8, 5.8, P.boneIvory, 'plaster');
  boxSafe(g, 38, 77, 32, 43, 79, 38, P.boneIvory, 'plaster');
  boxSafe(g, 52, 77, 32, 57, 79, 38, P.boneIvory, 'plaster');
  boxSafe(g, 42, 75, 35, 45, 77, 39, P.boneIvory, 'plaster');
  boxSafe(g, 50, 75, 35, 53, 77, 39, P.boneIvory, 'plaster');
  // Flared cheekbones (zygomatic arches) giving unmistakable predatory dragon silhouette!
  boxSafe(g, 36, 70, 30, 41, 74, 36, P.boneCream, 'plaster');
  boxSafe(g, 54, 70, 30, 59, 74, 36, P.boneCream, 'plaster');
  // Deep hollowed dark eye sockets framed under fierce V-brows
  boxSafe(g, 39, 72, 35, 43, 75, 38, P.fireboxSoot, 'stone');
  boxSafe(g, 52, 72, 35, 56, 75, 38, P.fireboxSoot, 'stone');
  // Sharp bone parietal crest fin rising along skull center crown
  boxSafe(g, 46, 80, 28, 49, 85, 35, P.boneIvory, 'plaster');
  boxSafe(g, 47, 84, 28, 48, 87, 31, P.boneShade, 'plaster');

  // Sweeping twin curved ribbed wyvern horns with smooth bone-to-charcoal gradient!
  for (const side of [-1, 1]) {
    const sx = side < 0 ? 40 : 54;
    const hornGrad = (x, y) => {
      const dist = Math.hypot(x - sx, y - 78);
      if (dist < 6) return P.boneIvory(x, y, 28);
      if (dist < 12) return P.boneCream(x, y, 28);
      if (dist < 18) return P.boneShade(x, y, 28);
      return P.hornRidge(x, y, 28);
    };
    drawEvenTube(g, [
      [sx, 78, 30],
      [sx + side * 6, 82, 28],
      [sx + side * 12, 86, 26],
      [sx + side * 16, 92, 26],
      [sx + side * 18, 96, 26],
    ], hornGrad, 'plaster');
    // Thick horn collar base + swept lower draconic cheek spike frills
    boxSafe(g, sx - (side < 0 ? 2 : 0), 76, 28, sx + (side < 0 ? 2 : 4), 81, 33, P.boneShade, 'plaster');
    drawEvenTube(g, [
      [sx + side * 2, 71, 30],
      [sx + side * 8, 72, 28],
      [sx + side * 12, 74, 28],
    ], P.boneCream, 'plaster');
  }

  // Sleek tapered triangular wyvern upper snout projecting forward to z = 47!
  for (let z = 36; z <= 47; z += 1) {
    const t = (z - 36) / 11;
    const halfW = Math.max(2, Math.round(lerp(6.8, 2.4, t)));
    const topY = Math.round(lerp(76, 73, t));
    const botY = Math.round(lerp(69, 68, t));
    boxSafe(g, cx - halfW, botY, z, cx + halfW - 1, topY, z, (x, y) => (y >= topY - 1 ? P.boneIvory(x, y, z) : P.boneCream(x, y, z)), 'plaster');
  }
  // Curved draconic nasal ridge spine & horn crest at tip of snout
  boxSafe(g, 46, 74, 38, 49, 76, 46, P.boneIvory, 'plaster');
  boxSafe(g, 47, 75, 44, 48, 78, 47, P.hornRidge, 'plaster');
  // Carved dark hollow nostrils near snout tip
  boxSafe(g, 46, 70, 46, 46, 71, 47, P.fireboxSoot, 'stone');
  boxSafe(g, 49, 70, 46, 49, 71, 47, P.fireboxSoot, 'stone');
  // Prominent curved upper ivory fangs flanking narrow snout
  for (const fx of [43, 51]) {
    boxSafe(g, fx, 66, 38, fx + 1, 69, 39, P.boneIvory, 'plaster');
    boxSafe(g, fx + (fx < 48 ? 1 : -1), 66, 44, fx + (fx < 48 ? 2 : 0), 69, 45, P.boneIvory, 'plaster');
  }
  // Tapered articulated lower jaw mandible anchored solidly back to plaque!
  boxSafe(g, 42, 61, 28, 53, 66, 34, P.boneShade, 'plaster');
  for (let z = 35; z <= 43; z += 1) {
    const t = (z - 35) / 8;
    const halfW = Math.max(2, Math.round(lerp(5.2, 2.2, t)));
    const jy = Math.round(lerp(63, 61, t));
    boxSafe(g, cx - halfW, jy - 1, z, cx + halfW - 1, jy + 1, z, P.boneCream, 'plaster');
  }
  // Lower jaw front tusks meeting mouth cavity
  boxSafe(g, 45, 62, 42, 46, 65, 43, P.boneIvory, 'plaster');
  boxSafe(g, 49, 62, 42, 50, 65, 43, P.boneIvory, 'plaster');

  return finishTavernProp(id, g, ctx, {
    polityId: 'marches_ironthorn',
  });
}

// ============================================================================
// 3. bty_adventurer_strategy_map_and_dice_table (2.20 x 1.25 x 2.00m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..49 (50), z = 4..83 (80)
// ============================================================================
export function buildAdventurerStrategyMapAndDiceTable(ctx = {}) {
  const id = 'bty_adventurer_strategy_map_and_dice_table';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'glaze', 'iron', 'plaster', 'timber',
  ];
  const g = makeTavernGrid(96, 54, 88, mats);
  const P = makeTavernPalettes();
  const cx = 47.5;
  const cz = 43.5;

  // --- Helper: grounded sturdy oak tavern stool (even-safe bounds!) ---
  function drawOakStool(sx, sz, hasCushion = false) {
    const bx = Math.floor(sx / 2) * 2;
    const bz = Math.floor(sz / 2) * 2;
    // 4 slightly splayed solid oak legs grounded flush at y = 0..1
    for (const [ox, oz] of [[-6, -6], [4, -6], [-6, 4], [4, 4]]) {
      boxSafe(g, bx + ox, 0, bz + oz, bx + ox + 1, 5, bz + oz + 1, P.oakDarkZY, 'timber');
      boxSafe(g, bx + ox, 0, bz + oz, bx + ox + 1, 1, bz + oz + 1, P.ironDark, 'iron');
      drawEvenTube(g, [
        [bx + ox, 4, bz + oz],
        [bx + Math.round(ox * 0.7), 12, bz + Math.round(oz * 0.7)],
        [bx + Math.round(ox * 0.5), 17, bz + Math.round(oz * 0.5)],
      ], P.oakDarkXY, 'timber');
    }
    // Cross-stretchers uniting stool legs solidly at y = 6..7
    boxSafe(g, bx - 4, 6, bz - 4, bx + 5, 7, bz - 3, P.oakDarkXY, 'timber');
    boxSafe(g, bx - 4, 6, bz + 4, bx + 5, 7, bz + 5, P.oakDarkXY, 'timber');
    boxSafe(g, bx - 4, 6, bz - 4, bx - 3, 7, bz + 5, P.oakDarkZY, 'timber');
    boxSafe(g, bx + 4, 6, bz - 4, bx + 5, 7, bz + 5, P.oakDarkZY, 'timber');
    // Thick circular scarred oak seat (y = 18..20, radius 8.0 + outer even rim trim!)
    drawCylinder(g, bx + 0.5, 18, 20, bz + 0.5, 8.2, 8.2, P.oakXZ, 'timber');
    boxSafe(g, bx - 8, 18, bz - 2, bx + 9, 20, bz + 3, P.oakXZ, 'timber');
    boxSafe(g, bx - 2, 18, bz - 8, bx + 3, 20, bz + 9, P.oakXZ, 'timber');
    drawDisc(g, bx + 0.5, 20, bz + 0.5, 6.0, P.endgrain, 'endgrain');
    if (hasCushion) {
      drawCylinder(g, bx + 0.5, 21, 22, bz + 0.5, 6.4, 5.8, P.benchCushion, 'fabric');
      drawDisc(g, bx + 0.5, 22, bz + 0.5, 4.8, P.crimsonVelvet, 'fabric');
    }
  }

  // --- Central heavy scarred-oak pedestal & 4 arched trestle feet (y = 0..27) ---
  drawCylinder(g, cx, 6, 26, cz, 7.2, 6.0, P.oakDarkZY, 'timber');
  drawCylinder(g, cx, 10, 12, cz, 8.4, 8.4, P.ironDark, 'forged_metal');
  drawCylinder(g, cx, 22, 24, cz, 8.0, 8.0, P.oakDarkXY, 'timber');

  // 4 broad cardinal buttress legs radiating out from central hub grounded at y = 0..1!
  const footDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of footDirs) {
    // Broad solid forged-iron claw shoe foot pad grounded on y = 0..1
    const fx = Math.round(cx + dx * 20);
    const fz = Math.round(cz + dz * 20);
    boxSafe(g, fx - 2, 0, fz - 2, fx + 3, 1, fz + 3, P.ironDark, 'forged_metal');
    boxSafe(g, fx - 1, 2, fz - 1, fx + 2, 5, fz + 2, P.oakDarkXY, 'timber');
    // Heavy diagonal arched oak trestle leg curving up into tabletop underside!
    drawEvenTube(g, [
      [fx, 4, fz],
      [Math.round(cx + dx * 12), 10, Math.round(cz + dz * 12)],
      [Math.round(cx + dx * 6), 14, Math.round(cz + dz * 6)],
      [Math.round(cx + dx * 4), 24, Math.round(cz + dz * 4)],
    ], P.oakDarkXY, 'timber');
    // Supporting apron bracket strut projecting outward under tabletop rim
    drawEvenTube(g, [
      [Math.round(cx + dx * 4), 16, Math.round(cz + dz * 4)],
      [Math.round(cx + dx * 14), 22, Math.round(cz + dz * 14)],
      [Math.round(cx + dx * 22), 25, Math.round(cz + dz * 22)],
    ], P.oakZY, 'timber');
  }

  // --- Thick round scarred-oak guild strategy tabletop (radius 29, y = 26..29!) ---
  // Ending tabletop at ODD y=29 places the parchment map at EVEN y=30 (dy=0), so step=2 LOD1 preserves 100% of the map!
  drawCylinder(g, cx, 26, 29, cz, 29.0, 29.2, P.oakXZ, 'timber');
  for (let z = Math.floor(cz - 28); z <= Math.ceil(cz + 28); z += 1) {
    for (let x = Math.floor(cx - 28); x <= Math.ceil(cx + 28); x += 1) {
      const dist = Math.hypot(x - cx, z - cz);
      if (dist > 27.6 && dist <= 29.5) {
        boxSafe(g, x, 27, z, x, 29, z, P.ironDark, 'forged_metal');
        if (Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * 8)) > 0.96) {
          setSafe(g, x, 28, z, P.brassBright, 'brass');
        }
      } else if (dist <= 27.6) {
        if (hash3(x, 29, z, 55) > 0.975) {
          setSafe(g, x, 29, z, P.oakDarkXZ, 'timber');
        }
      }
    }
  }
  drawCylinder(g, cx, 25, 25, cz, 27.2, 27.2, P.oakDarkXZ, 'timber');

  // --- Unrolled regional parchment map draped across tabletop (y = 30 -> EVEN dy=0 = 100% LOD1 survival!) ---
  const mX0 = 28;
  const mX1 = 65;
  const mZ0 = 26;
  const mZ1 = 59;
  for (let z = mZ0; z <= mZ1; z += 1) {
    for (let x = mX0; x <= mX1; x += 1) {
      const isEdge = x <= mX0 + 1 || x >= mX1 - 1 || z <= mZ0 + 1 || z >= mZ1 - 1;
      const coastX = 36 + Math.sin(z * 0.22) * 3.2;
      let colFn = P.parchmentTop;
      let matKey = 'plaster';
      if (isEdge) {
        colFn = P.parchmentWarm;
      } else if (x < coastX) {
        colFn = P.mapSeaPigment;
        matKey = 'glaze';
      } else if (z < 36 && x > 48) {
        colFn = P.mapMountain;
      } else if (x > 42 && z > 44 && z < 53) {
        colFn = P.mapLandGreen;
      }
      const roadZ = 42 + Math.sin((x - 36) * 0.18) * 3.8;
      if (!isEdge && x >= coastX && Math.abs(z - roadZ) < 0.9) {
        colFn = P.mapRoadInk;
        matKey = 'plaster';
      }
      const routeZ = 50 - (x - 40) * 0.55;
      if (!isEdge && x >= 40 && x <= 58 && Math.abs(z - routeZ) < 0.8 && (x % 3 !== 0)) {
        colFn = P.mapRouteRed;
        matKey = 'plaster';
      }
      if (x >= 30 && x <= 33 && z >= 52 && z <= 55 && (x === 31 || z === 53)) {
        colFn = P.brassBright;
        matKey = 'brass';
      }
      setSafe(g, x, 30, z, colFn, matKey);
    }
  }
  // Curled thick rolled map scroll edges along north (-Z) and south (+Z) borders!
  boxSafe(g, mX0, 30, mZ0 - 2, mX1, 32, mZ0 + 1, P.parchmentWarm, 'plaster');
  boxSafe(g, mX0, 30, mZ1 - 1, mX1, 32, mZ1 + 2, P.parchmentWarm, 'plaster');
  boxSafe(g, mX0 - 1, 30, mZ0 - 1, mX0, 32, mZ0, P.endgrain, 'endgrain');
  boxSafe(g, mX1, 30, mZ0 - 1, mX1 + 1, 32, mZ0, P.endgrain, 'endgrain');
  boxSafe(g, mX0 - 1, 30, mZ1, mX0, 32, mZ1 + 1, P.endgrain, 'endgrain');
  boxSafe(g, mX1, 30, mZ1, mX1 + 1, 32, mZ1 + 1, P.endgrain, 'endgrain');
  // Red wax quest marker miniature spire resting firmly on eastern ridge!
  boxSafe(g, 56, 30, 39, 57, 34, 40, P.crimsonWaxBright, 'glaze');
  boxSafe(g, 50, 30, 43, 51, 32, 44, P.brassBright, 'brass');

  // --- Two brass-hilted map daggers weighting down parchment corners ---
  boxSafe(g, 28, 31, 26, 31, 32, 33, P.ironDark, 'iron'); // grip
  boxSafe(g, 26, 31, 30, 33, 32, 31, P.brassBright, 'brass'); // crossguard
  boxSafe(g, 28, 31, 24, 31, 32, 25, P.brassBright, 'brass'); // pommel
  boxSafe(g, 29, 31, 32, 30, 31, 41, P.steelBright, 'forged_metal'); // blade
  drawEvenTube(g, [[60, 30, 54], [64, 30, 58]], P.steel, 'forged_metal');
  boxSafe(g, 62, 31, 54, 67, 32, 55, P.brassBright, 'brass');
  boxSafe(g, 64, 31, 58, 65, 32, 61, P.oakDarkZY, 'timber');
  boxSafe(g, 64, 31, 60, 65, 32, 61, P.brassBright, 'brass');

  // --- Painted oak & crimson-velvet dice tray with 3 ivory bone dice (south-west side, even y=30!) ---
  boxSafe(g, 26, 30, 46, 39, 31, 57, P.walnutDarkXZ, 'timber');
  boxSafe(g, 28, 31, 48, 37, 31, 55, P.crimsonVelvet, 'fabric');
  boxSafe(g, 26, 32, 46, 39, 33, 47, P.walnutXY, 'timber');
  boxSafe(g, 26, 32, 56, 39, 33, 57, P.walnutXY, 'timber');
  boxSafe(g, 26, 32, 46, 27, 33, 57, P.walnutZY, 'timber');
  boxSafe(g, 38, 32, 46, 39, 33, 57, P.walnutZY, 'timber');
  for (const [tx, tz] of [[26, 46], [38, 46], [26, 56], [38, 56]]) {
    boxSafe(g, tx, 32, tz, tx + 1, 33, tz + 1, P.brass, 'brass');
  }
  for (const [dx, dz] of [[30, 50], [34, 50], [32, 53]]) {
    boxSafe(g, dx, 32, dz, dx + 1, 33, dz + 1, P.diceIvory, 'plaster');
    setSafe(g, dx, 33, dz, P.ironDark, 'iron');
  }

  // --- Two stave-built dry oak & brass-hooped tavern tankards ---
  for (const [tx, tz] of [[56, 52], [38, 22]]) {
    drawCylinder(g, tx, 30, 36, tz, 2.5, 2.4, P.oakXY, 'timber');
    drawCylinder(g, tx, 31, 31, tz, 2.7, 2.7, P.ironDark, 'iron');
    drawCylinder(g, tx, 35, 35, tz, 2.7, 2.7, P.brass, 'brass');
    drawDisc(g, tx, 36, tz, 1.5, P.oakDarkXZ, 'timber'); // dry shadowed empty mug!
    boxSafe(g, tx + 3, 31, tz, tx + 4, 35, tz + 1, P.oakDarkZY, 'timber');
  }

  // --- Glowing beeswax candle cluster on brass saucer (peaking at y = 49 exact = 1.25m!) ---
  drawCylinder(g, 60, 30, 31, 30, 5.2, 5.4, P.brass, 'brass');
  drawEvenCandle(g, 58, 30, 28, 14, P, false); // tall center-left candle -> peaks y = 49 exact!
  drawEvenCandle(g, 62, 30, 30, 10, P, false); // medium right candle
  drawEvenCandle(g, 58, 30, 32, 6, P, false);  // stubby melted front candle

  // --- Two neatly tucked sturdy oak tavern stools (diagonal asymmetric pairing!) ---
  // Exact even-aligned outer bounds x = 4..91 (88=2.20m), z = 6..77 (72=1.80m)!
  drawOakStool(12, 68, true);   // south-west tucked stool with warm burgundy cushion!
  drawOakStool(82, 14, false);  // north-east stool ready for tavern strategist!

  return finishTavernProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
  });
}

export const BOUNTY_A_BUILDERS = Object.freeze({
  bty_guild_contract_bounty_kiosk: buildGuildContractBountyKiosk,
  bty_tavern_drake_skull_trophy_hearth: buildTavernDrakeSkullTrophyHearth,
  bty_adventurer_strategy_map_and_dice_table: buildAdventurerStrategyMapAndDiceTable,
});
