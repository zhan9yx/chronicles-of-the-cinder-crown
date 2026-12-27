/**
 * @file src/content/packs/props_civic/adventurer_tavern_and_bounty_props/bountyPropsB.js
 * Hero furnishings 4-5 for `pack_adventurer_tavern_and_bounty_props` (vs = 0.025m):
 *   4. bty_innkeeper_keyrack_and_ledger_counter (counter, kingdom_morningstar)
 *   5. bty_wayfarer_cloak_stand_and_boot_bench  (storage_chest, concord_emerald_bough)
 */

import {
  boxSafe,
  clearBoxSafe,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  drawHangingLantern,
  finishTavernProp,
  lerp,
  makeTavernGrid,
  makeTavernPalettes,
  setSafe,
} from './shared.js';

// ============================================================================
// 4. bty_innkeeper_keyrack_and_ledger_counter (2.40 x 2.05 x 1.20m, vs = 0.025m)
//    Occupied bounds: x = 4..99 (96), y = 0..81 (82), z = 4..51 (48)
// ============================================================================
export function buildInnkeeperKeyrackAndLedgerCounter(ctx = {}) {
  const id = 'bty_innkeeper_keyrack_and_ledger_counter';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'fur', 'glass', 'glaze', 'iron', 'plaster', 'timber',
  ];
  const g = makeTavernGrid(104, 88, 56, mats);
  const P = makeTavernPalettes();
  const cx = 51.5;

  // --- Helper: gentle bow curve along front guest edge of curved walnut counter ---
  function frontZAtX(x) {
    const nx = (x - cx) / 48;
    // Bows outward cleanly from z = 43 at sides up to z = 49 in the center!
    return Math.round(49 - nx * nx * 6);
  }

  // --- Grounded dark-walnut plinth base & sweeping curved reception counter (y = 0..41) ---
  for (let x = 6; x <= 97; x += 1) {
    const fz = frontZAtX(x);
    const isSide = x <= 11 || x >= 92;
    // Broad solid plinth at y = 0..3
    boxSafe(g, x, 0, 26, x, 3, fz - 1, P.walnutDarkXY, 'timber');
    // Curved outer front wall apron (4 vox thick!) leaving innkeeper knee recess behind!
    boxSafe(g, x, 4, fz - 5, x, 37, fz - 1, P.walnutXY, 'timber');
    // Brass baseboard kickplate gleaming along guest side bottom
    boxSafe(g, x, 1, fz - 1, x, 3, fz, P.brassDark, 'brass');
    // Recessed paneled molding frames along curved guest facade
    if (x >= 16 && x <= 87) {
      const panelMod = (x - 16) % 18;
      if (panelMod >= 2 && panelMod <= 14) {
        boxSafe(g, x, 9, fz - 1, x, 31, fz - 1, P.walnutDarkXY, 'timber');
        if (panelMod === 2 || panelMod === 14) {
          boxSafe(g, x, 9, fz, x, 31, fz, P.walnutXY, 'timber');
        }
        boxSafe(g, x, 9, fz, x, 9, fz, P.brass, 'brass');
        boxSafe(g, x, 31, fz, x, 31, fz, P.brass, 'brass');
      }
      // Subtle molded pilaster ribs between arched walnut coffers
      if (panelMod === 0 || panelMod === 17) {
        boxSafe(g, x, 6, fz, x, 35, fz, P.walnutDarkZY, 'timber');
      }
    }
    // Solid curved side return wings linking front counter smoothly to rear keyrack wall!
    if (isSide) {
      boxSafe(g, x, 0, 6, x, 38, fz - 1, P.walnutZY, 'timber');
      boxSafe(g, x, 38, 6, x, 41, fz + 1, P.walnutPolishedXZ, 'timber');
    }
    // Thick overhanging varnished-walnut bartop counter slab (y = 38..41, projecting to fz + 2!)
    const topFront = Math.min(51, fz + 2);
    boxSafe(g, x, 38, 25, x, 40, topFront, P.walnutPolishedXZ, 'timber');
    boxSafe(g, x, 41, 25, x, 41, topFront, P.walnutXZ, 'timber');
    // Gleaming antique brass edge trim bead framing guest counter edge
    boxSafe(g, x, 39, topFront, x, 40, topFront, P.brassBright, 'brass');
  }
  // Curved solid brass guest foot-rail mounted along low front edge (y = 5..6, 2-vox deep so zero diagonal breaks!)
  for (let x = 14; x <= 89; x += 1) {
    const fz = frontZAtX(x);
    const rZ = Math.min(50, fz);
    boxSafe(g, x, 5, rZ, x, 6, rZ + 1, P.brass, 'brass');
    if (x % 18 === 14) {
      boxSafe(g, x, 0, fz - 2, x + 1, 6, rZ + 1, P.brassDark, 'brass');
    }
  }
  // Squared walnut corner end caps bounding exact x = 4..99
  boxSafe(g, 4, 0, 6, 7, 41, 45, P.walnutDarkZY, 'timber');
  boxSafe(g, 96, 0, 6, 99, 41, 45, P.walnutDarkZY, 'timber');
  boxSafe(g, 4, 38, 4, 99, 41, 19, P.walnutPolishedXZ, 'timber');
  // Exposed sawn oak endgrain trims on counter outer return cheeks
  boxSafe(g, 4, 39, 42, 4, 40, 44, P.endgrain, 'endgrain');
  boxSafe(g, 99, 39, 42, 99, 40, 44, P.endgrain, 'endgrain');

  // --- Innkeeper's rear (-Z) functional cubby shelf, drawers & coin strongbox ---
  // Left & right under-counter drawer cabinets flanking center knee space (z = 26..42)
  for (const dx of [12, 72]) {
    boxSafe(g, dx, 4, 28, dx + 19, 37, 41, P.walnutDarkXY, 'timber');
    boxSafe(g, dx + 2, 26, 27, dx + 17, 34, 28, P.walnutXY, 'timber');
    boxSafe(g, dx + 8, 29, 26, dx + 11, 31, 27, P.brassBright, 'brass');
    boxSafe(g, dx + 2, 14, 27, dx + 17, 23, 28, P.walnutXY, 'timber');
    boxSafe(g, dx + 8, 17, 26, dx + 11, 19, 27, P.brassBright, 'brass');
  }
  // Folded inn linen towels & ceramic spare ink jar tucked under right rear shelf
  boxSafe(g, 36, 4, 34, 47, 9, 41, P.linenTowel, 'fabric');
  boxSafe(g, 36, 10, 34, 45, 13, 41, P.crimsonRibbon, 'fabric');
  // Heavy iron-bound walnut coin strongbox grounded inside under-counter knee space
  boxSafe(g, 54, 4, 34, 67, 11, 41, P.walnutDarkXZ, 'timber');
  boxSafe(g, 54, 4, 34, 55, 11, 41, P.ironDark, 'forged_metal');
  boxSafe(g, 66, 4, 34, 67, 11, 41, P.ironDark, 'forged_metal');
  boxSafe(g, 60, 7, 33, 61, 9, 34, P.brassBright, 'brass');

  // --- Rear tiered brass room-key cubby board wall (x = 4..99, y = 0..81, z = 4..17) ---
  // Solid lower wainscot cabinet base supporting keyrack wall from y = 0..37
  boxSafe(g, 6, 0, 4, 97, 37, 17, P.walnutDarkXY, 'timber');
  // Decorative rear paneled wainscot + forged-iron wall cleat straps (Back 3/4 craft!)
  for (let bx = 14; bx <= 86; bx += 18) {
    boxSafe(g, bx, 8, 4, bx + 11, 32, 5, P.walnutXY, 'timber');
    boxSafe(g, bx, 46, 4, bx + 11, 66, 5, P.walnutXY, 'timber');
  }
  // Brass house-rules crest plaque centered on back panel with inked text lines!
  boxSafe(g, 42, 48, 4, 61, 61, 4, P.brassDark, 'brass');
  boxSafe(g, 44, 50, 4, 59, 59, 4, P.parchment, 'plaster');
  for (const ly of [57, 55, 53, 51]) {
    boxSafe(g, 46, ly, 4, 57, ly, 4, P.parchmentInk, 'plaster');
  }
  // Forged iron corner bracket straps along rear top rail
  boxSafe(g, 8, 68, 4, 15, 71, 5, P.ironDark, 'iron');
  boxSafe(g, 88, 68, 4, 95, 71, 5, P.ironDark, 'iron');

  // Upper tiered keyrack pigeonhole frame casing (x = 10..93, y = 42..73, z = 6..17)
  boxSafe(g, 10, 42, 6, 93, 73, 17, P.walnutZY, 'timber');
  // Carve recessed warm oak interior backwall for 3 rows x 6 cols = 18 numbered room cubbies!
  clearBoxSafe(g, 14, 44, 10, 89, 71, 18);
  boxSafe(g, 14, 44, 8, 89, 71, 9, P.walnutDarkXY, 'timber');

  // Vertical & horizontal cubby dividers (6 cols x 3 rows!)
  for (let col = 0; col <= 6; col += 1) {
    const dx = 14 + col * 12;
    boxSafe(g, dx, 44, 9, dx + 1, 71, 17, P.walnutXY, 'timber');
  }
  for (let row = 0; row <= 3; row += 1) {
    const dy = 44 + row * 9;
    boxSafe(g, 14, dy, 9, 89, dy + 1, 17, P.walnutXZ, 'timber');
  }
  // Fill cubbies with brass number tags, gleaming hanging brass room keys & parchment notes!
  for (let r = 0; r < 3; r += 1) {
    const yBase = 46 + r * 9;
    for (let c = 0; c < 6; c += 1) {
      const xL = 16 + c * 12;
      // Brass room-number nameplate flush on upper lintel edge (yBase + 6..7)
      boxSafe(g, xL + 3, yBase + 6, 17, xL + 6, yBase + 6, 17, P.brassBright, 'brass');
      // Even-safe brass room key hanging straight down from lintel ceiling (zero floating voxels!)
      const hasKey = ((r * 5 + c * 3) % 4 !== 0);
      if (hasKey) {
        const kx = Math.floor((xL + 4) / 2) * 2;
        boxSafe(g, kx, yBase + 2, 12, kx + 1, yBase + 6, 13, P.brassBright, 'brass');
        // Hanging red/cobalt room fob tag on key base
        if ((r + c) % 3 === 0) {
          boxSafe(g, kx, yBase, 12, kx + 1, yBase + 1, 13, P.crimsonRibbon, 'fabric');
        }
      } else {
        // Rolled white parchment guest message tucked firmly against cubby floor
        boxSafe(g, xL + 2, yBase, 10, xL + 7, yBase + 1, 15, P.parchment, 'plaster');
        boxSafe(g, xL + 4, yBase, 11, xL + 5, yBase + 1, 15, P.crimsonWax, 'glaze');
      }
    }
  }
  // Rear shelf small ceramic ale/ink bottles & stacked ledger box seated between counter & rack
  boxSafe(g, 18, 42, 19, 25, 47, 24, P.ceramicBrown, 'glaze');
  boxSafe(g, 20, 48, 21, 23, 50, 22, P.ceramicCream, 'glaze');

  // --- Arched Morningstar walnut pediment & brass crown finials peaking at y = 81 exact (2.05m!) ---
  boxSafe(g, 8, 72, 4, 95, 75, 19, P.walnutXZ, 'timber');
  boxSafe(g, 8, 74, 18, 95, 75, 19, P.brass, 'brass');
  for (let x = 28; x <= 75; x += 1) {
    const nx = (x - 51.5) / 24;
    const archH = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.5);
    boxSafe(g, x, 75, 6, x, 75 + archH, 17, P.walnutDarkXY, 'timber');
    if (archH > 1) {
      boxSafe(g, x, 74 + archH, 17, x, 75 + archH, 18, P.brassBright, 'brass');
    }
  }
  // Gilded Morningstar sunburst emblem centered on keyrack crest arch
  drawDisc(g, cx, 77, 17.5, 2.8, P.brassBright, 'brass');
  boxSafe(g, 50, 76, 18, 53, 79, 18, P.cobaltRibbon, 'fabric');
  // Twin corner finial orbs & center crest cap at y = 81 exact!
  for (const fx of [10, 50, 92]) {
    const fTop = fx === 50 ? 81 : 79;
    boxSafe(g, fx, 75, 10, fx + 1, fTop, 11, P.brassBright, 'brass');
  }
  boxSafe(g, 48, 79, 10, 55, 81, 13, P.brass, 'brass');

  // --- Countertop storytelling hero props (y = 42..61) ---
  // 1) Burnished brass reception service bell (left-center, x = 22..29, z = 34..41)
  drawCylinder(g, 25.5, 42, 43, 37.5, 3.6, 3.6, P.walnutDarkXZ, 'timber');
  drawCylinder(g, 25.5, 43, 45, 37.5, 3.2, 2.6, P.brass, 'brass');
  drawEllipsoid(g, 25.5, 45.5, 37.5, 2.4, 1.8, 2.4, P.brassBright, 'brass');
  boxSafe(g, 25, 47, 37, 26, 48, 38, P.brassBright, 'brass');

  // 2) Open leather-bound guest-ledger & feathered quill inkwell (center!)
  // Tooled crimson-brown leather cover resting flat on walnut countertop
  boxSafe(g, 38, 42, 31, 65, 43, 44, P.leatherBook, 'fur');
  // Open thick ivory parchment pages (left + right leaves, crisp gutter crease!)
  boxSafe(g, 40, 44, 32, 50, 45, 43, P.parchment, 'plaster');
  boxSafe(g, 53, 44, 32, 63, 45, 43, P.parchmentWarm, 'plaster');
  // Spine gutter & crimson silk bookmark ribbon draping forward
  boxSafe(g, 51, 43, 32, 52, 44, 43, P.leatherBook, 'fur');
  boxSafe(g, 51, 44, 42, 52, 45, 46, P.crimsonRibbon, 'fabric');
  // Crisp inked guest register horizontal entries across both leaves
  for (let lz = 34; lz <= 41; lz += 2) {
    boxSafe(g, 42, 45, lz, 48, 45, lz, P.parchmentInk, 'plaster');
    boxSafe(g, 55, 45, lz, 61, 45, lz, P.parchmentInk, 'plaster');
  }
  // Inkwell jar + curved tall ivory goose-quill feather right beside ledger
  boxSafe(g, 68, 42, 35, 71, 45, 38, P.ceramicSlate, 'glaze');
  boxSafe(g, 69, 46, 36, 70, 46, 37, P.brassBright, 'brass');
  drawEvenTube(g, [[70, 46, 36], [72, 50, 34], [74, 54, 32]], P.parchment, 'plaster');

  // 3) Glowing amber brass banker/innkeeper counter lamp (right side, x = 78..89, z = 30..41)
  drawCylinder(g, 83.5, 42, 44, 35.5, 4.6, 3.6, P.brassDark, 'brass');
  // Curved brass gooseneck column rising gracefully above lamp base
  drawEvenTube(g, [
    [82, 44, 34],
    [82, 52, 32],
    [82, 58, 34],
    [80, 60, 36],
  ], P.brassBright, 'brass');
  // Flared translucent amber lantern glass hood with radiant exposed emissive bulb faces!
  boxSafe(g, 76, 56, 32, 85, 59, 41, P.brass, 'brass');
  boxSafe(g, 76, 51, 32, 85, 55, 41, P.lanternGlass, 'glass');
  // Exposed glowing amber core on all 4 cardinal window faces -> radiant warm glow at LOD0 & LOD1!
  boxSafe(g, 78, 52, 32, 83, 55, 41, P.lampCore, 'emissive_rune');
  boxSafe(g, 76, 52, 34, 85, 55, 39, P.lampCore, 'emissive_rune');
  boxSafe(g, 79, 52, 32, 82, 54, 41, P.flameTip, 'emissive_rune');
  boxSafe(g, 76, 52, 35, 85, 54, 38, P.flameTip, 'emissive_rune');
  // 4 crisp corner brass shade ribs
  for (const [ox, oz] of [[76, 32], [85, 32], [76, 41], [85, 41]]) {
    boxSafe(g, ox, 51, oz, ox, 55, oz, P.brassDark, 'brass');
  }
  // Bottom solid brass base collar beneath lamp globe (connects shade down cleanly -> zero floating!)
  boxSafe(g, 78, 50, 34, 83, 50, 39, P.brassDark, 'brass');
  // Small decorative ceramic glaze vase with dried sage bundle? Keep sleek tavern tone: spare ledger stack!
  boxSafe(g, 14, 42, 29, 21, 45, 35, P.leatherBook, 'fur');
  boxSafe(g, 14, 46, 29, 21, 47, 35, P.parchmentWarm, 'plaster');

  return finishTavernProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
  });
}

// ============================================================================
// 5. bty_wayfarer_cloak_stand_and_boot_bench (1.50 x 2.10 x 0.90m, vs = 0.025m)
//    Occupied bounds: x = 4..63 (60), y = 0..83 (84), z = 4..39 (36)
// ============================================================================
export function buildWayfarerCloakStandAndBootBench(ctx = {}) {
  const id = 'bty_wayfarer_cloak_stand_and_boot_bench';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
    'forged_metal', 'fur', 'glass', 'iron', 'plaster', 'timber',
  ];
  const g = makeTavernGrid(68, 88, 44, mats);
  const P = makeTavernPalettes();
  const cx = 33.5;

  // --- Grounded oak entry bench frame & hinged storage chest seat (x = 4..63, y = 0..23, z = 4..39) ---
  // Four sturdy chamfered oak corner legs grounded flush at y = 0..1 with forged iron foot boots
  for (const lx of [6, 56]) {
    for (const lz of [6, 34]) {
      boxSafe(g, lx, 0, lz, lx + 5, 1, lz + 5, P.ironDark, 'forged_metal');
      boxSafe(g, lx, 2, lz, lx + 5, 21, lz + 5, P.oakDarkZY, 'timber');
    }
  }
  // Open lower boot-cubby oak deck floor slab (y = 2..3, x = 6..61, z = 10..37)
  boxSafe(g, 6, 2, 8, 61, 3, 37, P.oakDarkXZ, 'timber');
  // Subtle lower front boot-tray lip keeping muddy travel boots tidy
  boxSafe(g, 12, 4, 36, 55, 5, 37, P.oakXY, 'timber');

  // Neatly paired muddy leather travel boots resting on boot shelf (y = 4..12, even-safe!)
  const bootPairs = [
    [16, 20, true],   // Left pair, boot L
    [24, 21, false],  // Left pair, boot R (subtle lived-in stagger!)
    [36, 20, false],  // Right pair, smaller clean-ish riding boot L
    [44, 22, true],   // Right pair, riding boot R
  ];
  for (const [bx, bz, isMuddy] of bootPairs) {
    // Mud-splattered heavy leather sole & heel grounded flush on bench deck (y = 4..5)
    boxSafe(g, bx, 4, bz, bx + 5, 5, bz + 12, P.mudSpeck, 'plaster');
    // Rounded leather toe vamp extending forward toward +Z
    boxSafe(g, bx, 6, bz + 6, bx + 5, 8, bz + 12, isMuddy ? P.mudSpeck : P.leatherBoot, 'fur');
    boxSafe(g, bx + 1, 7, bz + 10, bx + 4, 8, bz + 13, P.leatherBoot, 'fur');
    // Tall upturned travel boot shaft rising inside cubby (y = 6..12)
    boxSafe(g, bx, 6, bz, bx + 5, 11, bz + 6, P.leatherBoot, 'fur');
    // Folded thick dark leather boot cuff collar & brass lace eyelets
    boxSafe(g, bx, 10, bz, bx + 5, 11, bz + 7, P.leatherBootDark, 'fur');
    boxSafe(g, bx + 2, 8, bz + 7, bx + 3, 9, bz + 7, P.brass, 'brass');
  }

  // Upper hinged oak storage chest box (y = 12..19, x = 8..59, z = 10..37)
  boxSafe(g, 8, 12, 10, 59, 19, 37, (x, y, z) => (
    z === 37 ? P.oakXY(x, y, z) : P.oakZY(x, y, z)
  ), 'timber');
  // Recessed carved front coffer panels + wrought-iron corner straps
  for (const px of [12, 36]) {
    boxSafe(g, px, 14, 37, px + 19, 17, 37, P.oakDarkXY, 'timber');
    boxSafe(g, px + 1, 15, 37, px + 18, 16, 37, P.oakBoardXY, 'timber');
  }
  boxSafe(g, 8, 12, 36, 11, 19, 38, P.ironDark, 'forged_metal');
  boxSafe(g, 56, 12, 36, 59, 19, 38, P.ironDark, 'forged_metal');
  // Ornate brass hinged chest clasp hasp & keyhole plate centered on front edge
  boxSafe(g, 32, 15, 38, 35, 19, 39, P.brassBright, 'brass');
  boxSafe(g, 33, 14, 39, 34, 15, 39, P.ironDark, 'iron');

  // Thick overhanging hinged oak bench seat lid (y = 20..22, x = 4..63, z = 8..39)
  boxSafe(g, 4, 20, 8, 63, 22, 39, P.oakXZ, 'timber');
  boxSafe(g, 4, 21, 38, 63, 21, 39, P.oakDarkXY, 'timber');
  // Forged-iron lid strap hinges along rear seat seam (x = 16, 48)
  for (const hx of [16, 48]) {
    boxSafe(g, hx, 21, 10, hx + 3, 23, 14, P.ironDark, 'forged_metal');
  }
  // Exposed oak endgrain caps along bench seat flanks
  boxSafe(g, 4, 20, 34, 4, 22, 38, P.endgrain, 'endgrain');
  boxSafe(g, 63, 20, 34, 63, 22, 38, P.endgrain, 'endgrain');
  // Warm stitched burgundy woven seat cushion pad resting on left side of seat (x = 12..37, y = 23..25)
  boxSafe(g, 12, 23, 16, 37, 25, 35, P.benchCushion, 'fabric');
  boxSafe(g, 12, 24, 35, 37, 24, 35, P.benchCushionTrim, 'fabric');
  boxSafe(g, 12, 24, 16, 13, 24, 35, P.benchCushionTrim, 'fabric');

  // --- Tall carved Concord beadboard upright back panel & crown hood (y = 0..83, z = 4..13) ---
  boxSafe(g, 6, 0, 6, 61, 71, 11, P.oakBoardXY, 'timber');
  // Vertical beadboard grooves for tactile micro-voxel relief
  for (let vx = 14; vx <= 54; vx += 8) {
    boxSafe(g, vx, 24, 11, vx, 69, 11, P.oakDarkXY, 'timber');
    // Rear exterior wainscot battens + iron brace straps (Back 3/4 craft!)
    boxSafe(g, vx, 6, 5, vx + 1, 70, 6, P.oakDarkXY, 'timber');
  }
  boxSafe(g, 8, 36, 4, 59, 39, 5, P.ironDark, 'forged_metal');
  boxSafe(g, 8, 62, 4, 59, 65, 5, P.ironDark, 'forged_metal');
  // Tapered heavy oak framing stiles along left & right edges
  for (const sx of [6, 56]) {
    boxSafe(g, sx, 0, 4, sx + 5, 73, 13, P.oakDarkZY, 'timber');
    // Brass corner accent studs
    boxSafe(g, sx + 2, 48, 13, sx + 3, 49, 13, P.brassBright, 'brass');
    boxSafe(g, sx + 2, 66, 13, sx + 3, 67, 13, P.brassBright, 'brass');
  }
  // Low oak side arm-scroll rails rising beside bench corners (x = 4..7, 60..63, y = 23..35)
  boxSafe(g, 4, 22, 12, 7, 35, 31, P.oakDarkZY, 'timber');
  boxSafe(g, 60, 22, 12, 63, 35, 31, P.oakDarkZY, 'timber');
  boxSafe(g, 4, 34, 12, 7, 35, 33, P.oakXY, 'timber');
  boxSafe(g, 60, 34, 12, 63, 35, 33, P.oakXY, 'timber');

  // Overhead projecting molded oak shelf hood (y = 70..75, z = 4..23)
  boxSafe(g, 4, 70, 4, 63, 73, 21, P.oakXZ, 'timber');
  boxSafe(g, 4, 74, 4, 63, 75, 23, P.oakDarkXZ, 'timber');
  boxSafe(g, 4, 74, 22, 63, 75, 23, P.brass, 'brass');
  // Sculpted Concord arched leaf-and-acorn crown crest peaking at y = 83 exact (2.10m!)
  for (let x = 16; x <= 51; x += 1) {
    const nx = (x - cx) / 18;
    const archY = 76 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.0);
    boxSafe(g, x, 75, 6, x, archY, 13, P.oakDarkXY, 'timber');
    if (archY >= 77) {
      boxSafe(g, x, archY, 12, x, archY, 13, P.brassDark, 'brass');
    }
  }
  boxSafe(g, 32, 78, 12, 35, 83, 15, P.brassBright, 'brass'); // acorn brass peak finial!
  boxSafe(g, 31, 80, 11, 36, 81, 14, P.oakDarkXY, 'timber');

  // --- Horizontal pegboard rail & 5 turned oak & brass-capped coat-pegs (y = 56..63) ---
  boxSafe(g, 10, 56, 12, 57, 63, 13, P.oakDarkXY, 'timber');
  const pegXs = [15, 25, 35, 43, 53];
  for (const px of pegXs) {
    boxSafe(g, px, 58, 14, px + 1, 59, 17, P.oakXY, 'timber');
    boxSafe(g, px, 58, 18, px + 1, 61, 19, P.brassBright, 'brass');
  }

  // --- Dramatic forest-green hooded travel cloak draped from peg #2 (x = 16..37, y = 27..66) ---
  // Broad relaxed wool hood bunching gracefully over peg #2 (x = 21..30, y = 58..67, z = 12..21)
  drawEllipsoid(g, 25.5, 62, 16.5, 5.4, 4.8, 4.2, P.cloakGreenLight, 'fabric');
  // Dark shadowed hood fold recessed at front opening
  boxSafe(g, 23, 58, 19, 28, 63, 20, P.cloakGreenDark, 'fabric');
  // Brass leaf-clasp cloak brooch fastening collar solidly beneath hood
  boxSafe(g, 24, 55, 17, 27, 57, 20, P.brassBright, 'brass');
  // Broad natural pleated wool cloak body flaring gently over shoulders & clearing cushion (y = 27..57)!
  for (let y = 27; y <= 57; y += 1) {
    const t = (57 - y) / 30;
    const halfW = Math.round(lerp(6.0, 10.5, Math.pow(t, 0.72)));
    const centerZ = Math.round(lerp(15, 17, t));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const fx = Math.round(25.5 + dx);
      const pleatWave = Math.sin(dx * 0.85) * (0.5 + t * 1.2);
      const zOff = Math.round(pleatWave);
      const colFn = pleatWave > 0.55 ? P.cloakGreenLight : (pleatWave < -0.45 ? P.cloakGreenDark : P.cloakGreen);
      const isBottomHem = y <= 28;
      boxSafe(
        g,
        fx,
        y,
        12,
        fx,
        y,
        Math.min(22, Math.max(14, centerZ + zOff + 1)),
        isBottomHem ? P.cloakTrimGold : colFn,
        'fabric'
      );
    }
  }
  // Ensure cloak connects seamlessly into wooden peg & back panel (zero floating voxels!)
  boxSafe(g, 23, 56, 12, 28, 60, 16, P.cloakGreen, 'fabric');

  // --- Wide-brimmed ranger hat perched jauntily on peg #4 (x = 37..50, y = 55..67) ---
  const hCx = 43;
  const hCy = 60;
  const hCz = 19;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx / 6.5, dy / 6.2);
      if (d <= 1.02) {
        const zBrim = hCz + (d > 0.65 ? -1 : 0);
        boxSafe(g, hCx + dx, hCy + dy, zBrim - 1, hCx + dx, hCy + dy, zBrim, P.hatFelt, 'fabric');
      }
    }
  }
  for (let dz = 1; dz <= 6; dz += 1) {
    const t = dz / 6;
    const rx = lerp(4.0, 2.1, t);
    const ry = lerp(3.6, 1.8, t);
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.05) {
          setSafe(g, hCx + dx, hCy + dy, hCz + dz, dz <= 2 ? P.hatBand : P.hatFelt, dz <= 2 ? 'fur' : 'fabric');
        }
      }
    }
  }
  boxSafe(g, hCx - 1, hCy - 4, hCz + 2, hCx + 1, hCy - 3, hCz + 3, P.brassBright, 'brass');
  drawEvenTube(g, [
    [hCx + 2, hCy + 2, hCz + 2],
    [hCx + 4, hCy + 5, hCz + 1],
    [hCx + 5, hCy + 8, hCz + 1],
  ], (x, y) => (y >= 66 ? P.featherAmber : P.featherIvory), 'feather');
  boxSafe(g, 42, 58, 12, 44, 61, 18, P.hatFelt, 'fabric');

  // --- Weathered ash wayfarer walking staff tucked into far-left iron ring ---
  boxSafe(g, 8, 22, 26, 9, 63, 27, P.ashStaff, 'timber');
  boxSafe(g, 8, 64, 26, 9, 66, 27, P.brass, 'brass');
  boxSafe(g, 7, 34, 12, 10, 35, 28, P.ironDark, 'forged_metal');

  // --- Hung brass road-lantern on right forged-iron wall hook (emissive_rune!) ---
  boxSafe(g, 57, 66, 12, 58, 71, 29, P.ironDark, 'forged_metal');
  drawEvenTube(g, [[56, 60, 14], [56, 64, 20], [56, 66, 28]], P.iron, 'forged_metal');
  drawHangingLantern(g, 56, 65, 28, 4, P);

  // Leather messenger satchel hanging from peg #1
  boxSafe(g, 15, 54, 14, 16, 57, 17, P.leatherBoot, 'fur');
  boxSafe(g, 13, 48, 14, 18, 53, 18, P.leatherBootDark, 'fur');
  boxSafe(g, 15, 50, 19, 16, 51, 19, P.brassBright, 'brass');

  return finishTavernProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
  });
}

export const BOUNTY_B_BUILDERS = Object.freeze({
  bty_innkeeper_keyrack_and_ledger_counter: buildInnkeeperKeyrackAndLedgerCounter,
  bty_wayfarer_cloak_stand_and_boot_bench: buildWayfarerCloakStandAndBootBench,
});
