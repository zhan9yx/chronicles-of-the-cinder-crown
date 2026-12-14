/**
 * @file src/content/packs/cultures/pelagic_eight_isles/pelagicVoxelMesher.js
 * Lazy 3D stepped micro-voxel greedy quad mesher, 6-connected BFS zero-floating-voxel
 * structural verifier, and 12 bespoke Pelagic Eight Isles cultural asset blueprints
 * for Track C Subagent C3-10 (`cultures/pelagic_eight_isles`).
 *
 * Aesthetic language:
 * - Volcanic obsidian & bleached white-coral stepped plinths
 * - Palm-thatch & recycled driftwood pitched gable roofs
 * - Iridescent mother-of-pearl & sea-turtle carapace totems
 * - Twin-outrigger crab-claw proa seafaring architecture
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildPelagicVisual).
 * - Zero smooth analytic primitives, zero Unicode emoji, zero spaced middle-dots.
 */

export const PELAGIC_MATERIAL_KEYS = Object.freeze({
  OBSIDIAN_CORAL_MASONRY: 'voxel_pelagic_obsidian_coral_masonry',
  THATCH_DRIFTWOOD_TIMBER: 'voxel_pelagic_thatch_driftwood_timber',
  PEARL_TURTLE_INLAY: 'voxel_pelagic_pearl_turtle_inlay',
  WOVEN_FIBER_CLOTH: 'voxel_pelagic_woven_fiber_cloth',
  CULINARY_FEAST_MATTE: 'voxel_pelagic_culinary_feast_matte',
  ATOLL_STAR_EMISSIVE: 'voxel_pelagic_atoll_star_emissive',
});

/**
 * All 12 bespoke stepped micro-voxel blueprints for `pack_c3_culture_pelagic_eight_isles`.
 * Each box tuple is [x0, y0, z0, w, h, d, role] in integer voxel grid coordinates,
 * with zero internal box overlaps inside any layer and 100% 6-connected support.
 */

const PEL_COL = Object.freeze({
  obsidianDeep: 0x232630,
  obsidianMid: 0x353842,
  coralWhite: 0xe8e2d5,
  coralWarm: 0xd6cebe,
  coralPink: 0xe07a68,
  lagoonTeal: 0x3f8f8b,
  tideMoss: 0x456e58,
  seaGrapeLeaf: 0x3d7a4f,
  seaGrapeVine: 0x58945c,
  seaGrapeBerry: 0x7a3b69,
  hibiscusRed: 0xd94e3b,
  clamShell: 0xf3f0e8,
  driftwoodDark: 0x4f3826,
  driftwoodMid: 0x6e5239,
  driftwoodLight: 0x8c6d4e,
  thatchGold: 0xb59862,
  thatchMid: 0x856d47,
  thatchDeep: 0x5c492f,
  bambooBasket: 0xc2a167,
  pearlIridescent: 0xe2f4f0,
  turtleCarapace: 0x355e54,
  brassBell: 0xc89d46,
  floatGlass: 0x38bdf8,
  starCyan: 0x7dd3fc,
  torchFlame: 0xf97316,
  torchCore: 0xfde047,
});

function buildShrineBlueprint() {
  const masonry = [];
  const timber = [];
  const emissive = [];
  const C = PEL_COL;

  // L1: Submerged -2.4m (y = -12..0) stepped obsidian & white-coral sea-cliff plinth + tide-moss skirt
  masonry.push([-15, -12, -11, 34, 4, 26, C.obsidianDeep, 'coral_quoin', C.obsidianMid]);
  masonry.push([-14, -8, -10, 32, 7, 24, C.obsidianMid, 'coral_quoin', C.coralWarm]);
  masonry.push([-14, -1, -10, 32, 1, 24, C.coralWhite, 'reef_strata', C.coralWarm]);
  // Corner breakwater buttress piers (-12..2) + tide-moss wave band
  for (const [bx, bz] of [[-15, -11], [17, -11], [-15, 13], [17, 13]]) {
    masonry.push([bx, -12, bz, 2, 14, 2, C.obsidianDeep, 'coral_quoin', C.coralWhite]);
    masonry.push([bx, -5, bz, 2, 2, 2, C.tideMoss]);
  }
  // Front stepped coral landing stair at x = -4..4, z = 13..15 (clear approach to 1.6m portal)
  masonry.push([-5, -12, 13, 10, 10, 3, C.obsidianMid]);
  masonry.push([-4, -2, 13, 8, 1, 3, C.coralWarm]);
  masonry.push([-4, -1, 13, 8, 1, 2, C.coralWhite]);

  // L2: Sanctuary walls (x = -13..9, z = -9..8, y = 0..15) with alternating obsidian-coral quoins
  // Front +Z wall leaves x = -4..4 (8 voxels = 1.60m >= 1.6m), y = 0..12 open!
  masonry.push([-13, 0, -9, 22, 15, 2, C.coralWhite, 'coral_quoin', C.coralWarm]);
  masonry.push([-13, 0, -7, 2, 15, 14, C.coralWhite, 'coral_quoin', C.coralWarm]);
  masonry.push([7, 0, -7, 2, 15, 10, C.coralWhite, 'coral_quoin', C.coralWarm]);
  masonry.push([-13, 0, 7, 9, 15, 2, C.coralWhite, 'coral_quoin', C.coralWarm]);
  masonry.push([4, 0, 7, 5, 15, 2, C.coralWhite, 'coral_quoin', C.coralWarm]);
  masonry.push([-4, 12, 7, 8, 3, 2, C.obsidianMid, 'coral_quoin', C.coralWhite]);

  // Projecting obsidian-and-coral corner quoin pilasters & mid-bay buttresses (< 1.4m bay spacing)
  for (const [qx, qz] of [[-14, -9], [-14, -1], [-14, 7], [-7, -10], [0, -10], [7, -10], [-10, 8]]) {
    masonry.push([qx, 0, qz, 1, 15, 2, C.obsidianDeep, 'coral_quoin', C.coralWhite]);
  }

  // L5: Stepped white-coral & obsidian portal archway around x = -4..4, z = 9..10 (leaving x = -4..4 open!)
  masonry.push([-6, 0, 9, 2, 13, 2, C.obsidianDeep, 'coral_quoin', C.coralWhite]);
  masonry.push([4, 0, 9, 2, 13, 2, C.obsidianDeep, 'coral_quoin', C.coralWhite]);
  masonry.push([-5, 12, 9, 10, 2, 2, C.coralWhite, 'coral_quoin', C.obsidianMid]);
  masonry.push([-3, 14, 9, 6, 2, 2, C.coralPink]);

  // Interior obsidian star-compass altar
  masonry.push([-3, 0, -4, 6, 4, 4, C.obsidianDeep, 'coral_quoin', C.lagoonTeal]);

  // Northeast 2-story star-compass navigator turret (x = 9..17, z = 1..11, y = 0..23)
  masonry.push([9, 0, 1, 8, 22, 10, C.coralWhite, 'coral_quoin', C.obsidianMid]);
  masonry.push([9, 11, 0, 9, 1, 12, C.obsidianDeep]);
  masonry.push([8, 22, 0, 10, 2, 12, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  // Turret corner battlements
  for (const [cx, cz] of [[8, 0], [16, 0], [8, 10], [16, 10]]) {
    masonry.push([cx, 24, cz, 2, 2, 2, C.coralWhite]);
  }

  // L3: Driftwood belt stringcourses & ship-timber wall tie-beams
  timber.push([-14, 7, -10, 23, 1, 1, C.driftwoodDark]);
  timber.push([-14, 7, -9, 1, 1, 17, C.driftwoodDark]);
  timber.push([-14, 14, -10, 23, 1, 19, C.driftwoodMid]);

  // L4: Recessed ship-timber louvered windows + fluted white giant-clam flower boxes
  // Front-left bay (x = -10..-7, z = 8..9), West bays (x = -14..-13, z = -5..-2 & z = 2..5), Rear bays, Turret lancets
  for (const [wx, wy, wz] of [[-10, 4, 8], [-9, 4, -10], [1, 4, -10]]) {
    const outZ = wz > 0 ? wz + 1 : wz - 1;
    timber.push([wx, wy, wz, 3, 5, 1, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
    masonry.push([wx, wy - 1, outZ, 3, 1, 1, C.clamShell]);
    masonry.push([wx, wy, outZ, 3, 1, 1, C.seaGrapeLeaf, 'coral_quoin', C.hibiscusRed]);
    emissive.push([wx + 1, wy + 1, wz, 1, 3, 1, C.torchCore]);
  }
  for (const wz of [-6, 3]) {
    timber.push([-13, 4, wz, 1, 5, 3, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
    masonry.push([-14, 3, wz, 1, 1, 3, C.clamShell]);
    masonry.push([-14, 4, wz, 1, 1, 3, C.seaGrapeLeaf, 'coral_quoin', C.hibiscusRed]);
    emissive.push([-13, 5, wz + 1, 1, 3, 1, C.torchCore]);
  }
  // Turret upper sea-watch louvered windows
  timber.push([12, 14, 11, 3, 5, 1, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
  timber.push([17, 14, 4, 1, 5, 3, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
  emissive.push([13, 15, 11, 1, 3, 1, C.starCyan]);

  // L5: Driftwood porch canopy & curved ship-rib brackets over front coral arch
  timber.push([-6, 13, 11, 12, 1, 2, C.driftwoodDark]);
  timber.push([-5, 14, 11, 10, 1, 1, C.thatchGold, 'palm_thatch', C.thatchMid]);
  timber.push([-6, 11, 11, 1, 2, 1, C.driftwoodMid]);
  timber.push([5, 11, 11, 1, 2, 1, C.driftwoodMid]);

  // L6: Multi-course variegated palm-thatch overhanging roof + exposed driftwood ship-rib corbels + sea-turtle ridge finial
  for (let rx = -14; rx <= 8; rx += 3) {
    timber.push([rx, 14, -11, 1, 1, 2, C.driftwoodDark]);
    timber.push([rx, 14, 9, 1, 1, 2, C.driftwoodDark]);
  }
  for (let step = 0; step < 5; step += 1) {
    const z0 = -11 + step * 2;
    const d = 22 - step * 4;
    const y0 = 15 + step * 2;
    timber.push([-15, y0, z0, 25, 2, d, C.thatchGold, 'palm_thatch', step % 2 === 0 ? C.thatchMid : C.thatchDeep]);
    // Gable end curved driftwood bargeboard ribs
    timber.push([-15, y0, z0, 1, 2, d, C.driftwoodDark]);
  }
  // Ridge beam + carved turquoise-and-pearl sea-turtle ridge finials
  timber.push([-16, 25, -2, 26, 1, 3, C.driftwoodDark]);
  masonry.push([-16, 26, -2, 3, 2, 3, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);
  masonry.push([-3, 26, -2, 4, 2, 3, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);
  // Turret stepped palm-thatch & obsidian beacon cap
  timber.push([8, 24, 0, 10, 2, 12, C.thatchMid, 'palm_thatch', C.thatchGold]);
  timber.push([10, 26, 2, 6, 2, 8, C.thatchDeep, 'palm_thatch', C.thatchMid]);
  masonry.push([11, 28, 4, 4, 2, 4, C.obsidianDeep]);
  emissive.push([12, 30, 5, 2, 2, 2, C.starCyan]);

  // L7: Pearl-shell windchime hanging signboard cantilevered from turret-front corner
  timber.push([6, 11, 9, 1, 1, 4, C.driftwoodDark]);
  masonry.push([6, 8, 11, 1, 3, 2, C.pearlIridescent, 'coral_quoin', C.brassBell]);
  masonry.push([6, 7, 11, 1, 1, 2, C.coralPink]);

  // L8: Flanking driftwood torch wall sconces beside front archway
  for (const tx of [-6, 5]) {
    timber.push([tx, 7, 11, 1, 2, 1, C.driftwoodDark]);
    emissive.push([tx, 9, 11, 1, 2, 1, C.torchFlame, 'coral_quoin', C.torchCore]);
  }

  // L9: Climbing sea-grape vines ascending west coral corner & turret base
  masonry.push([-13, 0, 9, 2, 9, 1, C.seaGrapeLeaf, 'coral_quoin', C.seaGrapeVine]);
  masonry.push([-12, 9, 9, 1, 4, 1, C.seaGrapeVine, 'coral_quoin', C.seaGrapeBerry]);
  masonry.push([17, 0, 9, 1, 10, 2, C.seaGrapeLeaf, 'coral_quoin', C.seaGrapeBerry]);

  // L10: Wall-adjacent pelagic cultural props on plinth terrace (clear of x = -4..4 front entry!)
  // Woven bamboo pearl-diving baskets filled with shimmering pearl oysters (x = -11..-8, z = 9..11)
  timber.push([-11, 0, 10, 2, 2, 2, C.bambooBasket, 'woven_mat', C.driftwoodMid]);
  masonry.push([-11, 2, 10, 2, 1, 2, C.pearlIridescent]);
  timber.push([-8, 0, 10, 2, 3, 2, C.bambooBasket, 'woven_mat', C.driftwoodLight]);
  // Driftwood coral & kelp drying rack along East turret base (x = 14..17, z = -8..-3)
  timber.push([14, 0, -8, 1, 5, 1, C.driftwoodDark]);
  timber.push([14, 0, -3, 1, 5, 1, C.driftwoodDark]);
  timber.push([14, 4, -8, 1, 1, 6, C.driftwoodLight]);
  masonry.push([14, 2, -7, 1, 2, 4, C.coralPink, 'coral_quoin', C.lagoonTeal]);
  // Netted glass-float & driftwood water barrel (x = 10..12, z = -8..-6)
  timber.push([10, 0, -8, 2, 3, 2, C.driftwoodMid, 'woven_mat', C.driftwoodDark]);
  emissive.push([10, 3, -8, 2, 2, 2, C.floatGlass]);

  return Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'obsidian_coral_sanctuary_and_turret',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: C.coralWhite,
        secondaryHex: C.obsidianMid,
        boxes: Object.freeze(masonry.map((b) => Object.freeze(b))),
      }),
      Object.freeze({
        layerId: 'driftwood_gable_and_thatch_eaves',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: C.driftwoodMid,
        secondaryHex: C.thatchGold,
        boxes: Object.freeze(timber.map((b) => Object.freeze(b))),
      }),
      Object.freeze({
        layerId: 'navigator_beacon_and_torch_sconces',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        primaryHex: C.torchFlame,
        secondaryHex: C.starCyan,
        boxes: Object.freeze(emissive.map((b) => Object.freeze(b))),
      }),
    ]),
  });
}

function buildPearlDiverLodgeBlueprint() {
  const masonry = [];
  const timber = [];
  const emissive = [];
  const C = PEL_COL;

  // L1: Submerged -2.4m (y = -12..-8) obsidian-coral reef breakwater + ironwood stilt trusses (y = -8..0)
  masonry.push([-16, -12, -10, 32, 4, 24, C.obsidianDeep, 'coral_quoin', C.coralWarm]);
  masonry.push([-16, -8, -10, 32, 1, 2, C.tideMoss, 'reef_strata', C.obsidianMid]);
  masonry.push([-16, -8, 12, 32, 1, 2, C.tideMoss, 'reef_strata', C.obsidianMid]);
  // 8 ironwood stilt piers + mortised diagonal cross-braces up to elevated deck (y = -1..0)
  for (const [sx, sz] of [
    [-15, -9], [-5, -9], [5, -9], [12, -9],
    [-15, 2], [-5, 2], [5, 10], [12, 10],
    [-13, 10], [0, 10],
  ]) {
    timber.push([sx, -8, sz, 2, 7, 2, C.driftwoodDark, 'coral_quoin', C.driftwoodMid]);
    masonry.push([sx, -8, sz, 2, 2, 2, C.coralWarm]);
  }
  // Horizontal stilt tie-girders under deck
  timber.push([-15, -3, -9, 29, 1, 2, C.driftwoodDark]);
  timber.push([-15, -3, 10, 29, 1, 2, C.driftwoodDark]);
  timber.push([-15, -3, -7, 2, 1, 17, C.driftwoodDark]);
  timber.push([12, -3, -7, 2, 1, 17, C.driftwoodDark]);
  // Elevated driftwood & coral-slab floor deck at y = -1..0
  timber.push([-16, -1, -10, 32, 1, 24, C.driftwoodMid, 'woven_mat', C.driftwoodLight]);

  // L2: Main longhouse hall (x = -15..14, z = -9..3) + East L-wing (x = 5..14, z = 3..12)
  // Front veranda doorway at x = -5..3 (8 voxels = 1.60m >= 1.6m!), z = 2..3, y = 0..12 clear!
  masonry.push([-15, 0, -9, 29, 2, 1, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  timber.push([-15, 2, -9, 29, 11, 1, C.bambooBasket, 'woven_mat', C.driftwoodMid]);
  masonry.push([-15, 0, -8, 1, 2, 11, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  timber.push([-15, 2, -8, 1, 11, 11, C.bambooBasket, 'woven_mat', C.driftwoodMid]);
  masonry.push([13, 0, -9, 1, 2, 21, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  timber.push([13, 2, -9, 1, 11, 21, C.bambooBasket, 'woven_mat', C.driftwoodMid]);

  // East L-wing front & inner walls
  masonry.push([5, 0, 11, 9, 2, 1, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  timber.push([5, 2, 11, 9, 11, 1, C.bambooBasket, 'woven_mat', C.driftwoodMid]);
  masonry.push([5, 0, 3, 1, 13, 8, C.coralWhite, 'coral_quoin', C.obsidianMid]);

  // Main front wall flanking 1.60m open doorway (x = -5..3 open!)
  masonry.push([-15, 0, 2, 10, 2, 1, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  timber.push([-15, 2, 2, 10, 11, 1, C.bambooBasket, 'woven_mat', C.driftwoodMid]);
  masonry.push([3, 0, 2, 2, 13, 1, C.coralWhite, 'coral_quoin', C.obsidianMid]);
  masonry.push([-5, 12, 2, 8, 1, 1, C.coralWhite]);

  // L2 & L5: Stepped coral-and-obsidian corner quoins & doorway arch surround
  for (const [qx, qz] of [[-16, -9], [-16, -3], [-16, 2], [-8, -10], [0, -10], [8, -10], [14, -9], [14, 0], [14, 11]]) {
    masonry.push([qx, 0, qz, 1, 13, 1, C.obsidianDeep, 'coral_quoin', C.coralWhite]);
  }
  masonry.push([-6, 0, 3, 1, 13, 1, C.coralWhite, 'coral_quoin', C.obsidianDeep]);
  masonry.push([3, 0, 3, 1, 13, 1, C.coralWhite, 'coral_quoin', C.obsidianDeep]);
  masonry.push([-6, 12, 3, 10, 2, 1, C.coralPink, 'coral_quoin', C.coralWhite]);

  // Covered front veranda posts & carved driftwood balustrade (leaving x = -5..3 entry open!)
  for (const px of [-14, -7, 3]) {
    timber.push([px, 0, 11, 1, 11, 1, C.driftwoodDark]);
  }
  timber.push([-14, 0, 11, 8, 3, 1, C.driftwoodMid, 'ship_louver', C.bambooBasket]);
  timber.push([-15, 0, 3, 1, 3, 9, C.driftwoodMid, 'ship_louver', C.bambooBasket]);

  // L4: Recessed ship-timber louvered shutters + fluted white giant-clam flower boxes
  for (const [wx, wz, outZ] of [[-12, 2, 3], [-11, -9, -10], [-2, -9, -10], [7, -9, -10], [8, 11, 12]]) {
    timber.push([wx, 4, wz, 3, 5, 1, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
    masonry.push([wx, 3, outZ, 3, 1, 1, C.clamShell]);
    masonry.push([wx, 4, outZ, 3, 1, 1, C.seaGrapeLeaf, 'coral_quoin', C.hibiscusRed]);
    emissive.push([wx + 1, 5, wz, 1, 3, 1, C.torchCore]);
  }
  for (const [wx, outX, wz] of [[-15, -16, -6], [13, 14, -5], [13, 14, 5]]) {
    timber.push([wx, 4, wz, 1, 5, 3, C.driftwoodDark, 'ship_louver', C.driftwoodLight]);
    masonry.push([outX, 3, wz, 1, 1, 3, C.clamShell]);
    masonry.push([outX, 4, wz, 1, 1, 3, C.seaGrapeLeaf, 'coral_quoin', C.hibiscusRed]);
    emissive.push([wx, 5, wz + 1, 1, 3, 1, C.torchCore]);
  }

  // L6: Multi-course variegated palm-thatch overhanging L-wing roofs + driftwood ship-rib corbels + sea-turtle finials
  for (let rx = -15; rx <= 13; rx += 4) {
    timber.push([rx, 12, -11, 1, 1, 2, C.driftwoodDark]);
  }
  for (let step = 0; step < 4; step += 1) {
    const z0 = -11 + step * 2;
    const d = 16 - step * 3;
    const y0 = 13 + step * 2;
    timber.push([-17, y0, z0, 33, 2, d, C.thatchGold, 'palm_thatch', step % 2 === 0 ? C.thatchMid : C.thatchDeep]);
  }
  timber.push([-17, 21, -4, 33, 1, 2, C.driftwoodDark]);
  // East L-wing intersecting pitched palm-thatch roof + veranda lean-to awning
  for (let step = 0; step < 3; step += 1) {
    const x0 = 4 + step * 2;
    const w = 12 - step * 4;
    const y0 = 13 + step * 2;
    timber.push([x0, y0, 3, w, 2, 11, C.thatchMid, 'palm_thatch', C.thatchGold]);
  }
  timber.push([8, 19, 3, 3, 1, 11, C.driftwoodDark]);
  // Veranda overhanging palm-thatch awning (y = 11..13, z = 4..13) with driftwood rafter tails
  timber.push([-16, 11, 4, 21, 2, 9, C.thatchGold, 'palm_thatch', C.thatchMid]);
  for (let rx = -15; rx <= 3; rx += 3) {
    timber.push([rx, 10, 12, 1, 1, 2, C.driftwoodDark]);
  }
  // Sea-turtle ridge finials on main gable & L-wing gable
  masonry.push([-17, 22, -4, 3, 2, 2, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);
  masonry.push([13, 22, -4, 3, 2, 2, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);
  masonry.push([8, 20, 12, 3, 2, 2, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);

  // L7 & L8: Pearl-shell windchime hanging signboard & glowing torch wall sconces
  timber.push([3, 10, 11, 1, 1, 3, C.driftwoodDark]);
  masonry.push([3, 7, 12, 1, 3, 2, C.pearlIridescent, 'coral_quoin', C.brassBell]);
  for (const tx of [-6, 4]) {
    timber.push([tx, 7, 3, 1, 2, 1, C.driftwoodDark]);
    emissive.push([tx, 9, 3, 1, 2, 1, C.torchFlame, 'coral_quoin', C.torchCore]);
  }

  // L9: Climbing sea-grape vines up front corner stilt post & L-wing corner
  masonry.push([-15, 0, 11, 1, 11, 1, C.seaGrapeLeaf, 'coral_quoin', C.seaGrapeBerry]);
  masonry.push([14, 0, 9, 1, 11, 2, C.seaGrapeVine, 'coral_quoin', C.seaGrapeLeaf]);

  // L10: Wall-adjacent pearl-diving bamboo baskets, coral drying rack & glass-float barrels on veranda
  timber.push([-13, 0, 8, 2, 2, 2, C.bambooBasket, 'woven_mat', C.driftwoodDark]);
  masonry.push([-13, 2, 8, 2, 1, 2, C.pearlIridescent]);
  timber.push([-10, 0, 8, 2, 3, 2, C.bambooBasket, 'woven_mat', C.driftwoodLight]);
  // Coral & pearl-shell drying rack on veranda west side (x = -14..-13, z = 4..7)
  timber.push([-14, 0, 4, 1, 5, 1, C.driftwoodDark]);
  timber.push([-14, 0, 7, 1, 5, 1, C.driftwoodDark]);
  timber.push([-14, 4, 4, 1, 1, 4, C.driftwoodLight]);
  masonry.push([-14, 2, 5, 1, 2, 2, C.coralPink, 'coral_quoin', C.pearlIridescent]);
  // Rope-netted glass-float & driftwood water barrel beside East L-wing (x = 6..8, z = 12..14)
  timber.push([6, 0, 12, 2, 2, 2, C.driftwoodMid, 'woven_mat', C.driftwoodDark]);
  emissive.push([6, 2, 12, 2, 2, 2, C.floatGlass]);

  return Object.freeze({
    voxelSizeMeters: 0.2,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'coral_breakwater_and_stilt_hall',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: C.coralWhite,
        secondaryHex: C.obsidianMid,
        boxes: Object.freeze(masonry.map((b) => Object.freeze(b))),
      }),
      Object.freeze({
        layerId: 'palm_thatch_l_wing_roof_and_frames',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: C.thatchGold,
        secondaryHex: C.driftwoodMid,
        boxes: Object.freeze(timber.map((b) => Object.freeze(b))),
      }),
      Object.freeze({
        layerId: 'lodge_torch_sconces_and_floats',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        primaryHex: C.torchFlame,
        secondaryHex: C.floatGlass,
        boxes: Object.freeze(emissive.map((b) => Object.freeze(b))),
      }),
    ]),
  });
}

function buildNavigatorAtollBlueprint() {
  const reef = [];
  const star = [];
  const C = PEL_COL;

  // Submerged crescent coral reef shelf (-2.0m = y:-8..0 at 0.25m) enclosing central turquoise anchorage lagoon
  reef.push([-24, -8, -24, 48, 3, 48, C.lagoonTeal, 'reef_strata', C.obsidianMid]);
  reef.push([-22, -5, -22, 44, 3, 14, C.coralWarm, 'coral_quoin', C.coralWhite]);
  reef.push([-22, -5, -8, 12, 3, 28, C.coralWarm, 'coral_quoin', C.lagoonTeal]);
  reef.push([10, -5, -8, 12, 3, 26, C.coralWarm, 'coral_quoin', C.lagoonTeal]);
  reef.push([-18, -2, -20, 36, 3, 12, C.coralWhite, 'reef_strata', C.coralWarm]);
  reef.push([-19, -2, -8, 9, 2, 22, C.coralWhite, 'reef_strata', C.tideMoss]);
  reef.push([10, -2, -8, 9, 2, 20, C.coralWhite, 'reef_strata', C.tideMoss]);

  // Staghorn & brain-coral reef outcrops + tide-pool rim shelves around lagoon
  for (const [cx, cz, colA, colB] of [
    [-21, 12, C.coralPink, C.coralWhite],
    [-16, 15, C.lagoonTeal, C.coralPink],
    [14, 11, C.coralPink, C.turtleCarapace],
    [18, 6, C.coralWhite, C.coralPink],
    [-21, -18, C.obsidianDeep, C.coralPink],
    [19, -18, C.obsidianDeep, C.coralPink],
  ]) {
    reef.push([cx, -5, cz, 3, 5, 3, colA, 'coral_quoin', colB]);
  }

  // Elevated crescent sandbar cay & stepped obsidian-coral ceremonial altar platform (y = 1..8)
  reef.push([-15, 1, -19, 30, 2, 11, C.coralWhite, 'reef_strata', C.thatchGold]);
  reef.push([-11, 3, -18, 22, 2, 9, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  reef.push([-8, 5, -17, 16, 3, 7, C.obsidianDeep, 'coral_quoin', C.coralWarm]);
  // Stepped ceremonial stair ascending +Z face of sanctuary platform
  reef.push([-3, 1, -8, 6, 2, 3, C.coralWhite]);
  reef.push([-3, 3, -9, 6, 2, 2, C.coralWarm]);
  reef.push([-2, 5, -10, 4, 2, 2, C.coralWhite]);

  // Flanking carved sea-turtle guardian stone cairns, driftwood mooring bollards, baskets & windchime rack
  for (const sx of [-10, 7]) {
    reef.push([sx, 5, -13, 3, 2, 3, C.turtleCarapace, 'coral_quoin', C.pearlIridescent]);
    star.push([sx + 1, 7, -12, 1, 2, 1, C.torchFlame, 'coral_quoin', C.torchCore]);
  }
  // Driftwood lagoon landing jetty & mooring posts on sheltered cove
  reef.push([-8, 0, -8, 3, 2, 7, C.driftwoodMid, 'ship_louver', C.driftwoodDark]);
  reef.push([-8, 2, -2, 1, 2, 1, C.driftwoodDark]);
  reef.push([-6, 2, -2, 1, 2, 1, C.driftwoodDark]);
  // Offeratory pearl baskets, coral drying frame & netted glass floats on cay beach
  reef.push([8, 1, -11, 2, 2, 2, C.bambooBasket, 'woven_mat', C.pearlIridescent]);
  reef.push([11, 1, -11, 3, 3, 1, C.driftwoodDark, 'ship_louver', C.coralPink]);
  star.push([-13, 1, -12, 2, 2, 2, C.floatGlass]);

  // Ancient Obsidian Wayfinder Monolith (y = 8..27 => top = 27 * 0.25 = 6.75m!) with stepped buttresses & star-compass glyphs
  star.push([-5, 8, -16, 10, 4, 5, C.obsidianDeep, 'coral_quoin', C.obsidianMid]);
  star.push([-4, 12, -15, 8, 10, 4, C.obsidianDeep, 'star_glyph', C.starCyan]);
  star.push([-6, 8, -15, 2, 9, 3, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  star.push([4, 8, -15, 2, 9, 3, C.obsidianMid, 'coral_quoin', C.coralWhite]);
  star.push([-3, 22, -15, 6, 3, 3, C.obsidianMid, 'coral_quoin', C.starCyan]);
  star.push([-2, 25, -14, 4, 2, 2, C.starCyan, 'coral_quoin', C.pearlIridescent]);
  // Recessed glowing star-compass rose & pearl windchime offering bar on front (+Z) monolith face
  star.push([-2, 13, -11, 4, 7, 1, C.starCyan, 'star_glyph', C.obsidianDeep]);
  reef.push([-4, 11, -11, 8, 1, 1, C.driftwoodDark]);
  reef.push([-3, 9, -11, 6, 2, 1, C.pearlIridescent, 'coral_quoin', C.brassBell]);

  // Twin leaning coconut palms + segmented trunks + coconut clusters + radiating multi-tier palm fronds + climbing sea-grape vines
  reef.push([9, 3, -15, 2, 5, 2, C.driftwoodMid, 'coral_quoin', C.driftwoodLight]);
  reef.push([10, 8, -14, 2, 5, 2, C.driftwoodMid, 'coral_quoin', C.driftwoodLight]);
  reef.push([11, 13, -13, 2, 5, 2, C.driftwoodLight, 'coral_quoin', C.driftwoodDark]);
  reef.push([10, 17, -14, 4, 1, 4, C.thatchDeep]);
  // Radiating stepped palm fronds
  reef.push([6, 18, -13, 12, 1, 2, C.seaGrapeLeaf, 'palm_thatch', C.seaGrapeVine]);
  reef.push([11, 18, -18, 2, 1, 12, C.seaGrapeLeaf, 'palm_thatch', C.seaGrapeVine]);
  reef.push([5, 17, -13, 2, 1, 2, C.seaGrapeVine]);
  reef.push([17, 17, -13, 2, 1, 2, C.seaGrapeVine]);
  reef.push([11, 17, -19, 2, 1, 2, C.seaGrapeVine]);
  reef.push([11, 17, -7, 2, 1, 2, C.seaGrapeVine]);

  // Second shorter leaning palm on West cay + climbing sea-grape vine on monolith base
  reef.push([-13, 3, -16, 2, 5, 2, C.driftwoodMid, 'coral_quoin', C.driftwoodLight]);
  reef.push([-14, 8, -15, 2, 5, 2, C.driftwoodLight, 'coral_quoin', C.driftwoodDark]);
  reef.push([-18, 13, -15, 9, 1, 2, C.seaGrapeLeaf, 'palm_thatch', C.seaGrapeVine]);
  reef.push([-14, 13, -19, 2, 1, 9, C.seaGrapeLeaf, 'palm_thatch', C.seaGrapeVine]);
  reef.push([-6, 8, -12, 2, 6, 1, C.seaGrapeLeaf, 'coral_quoin', C.seaGrapeBerry]);

  return Object.freeze({
    voxelSizeMeters: 0.25,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'submerged_coral_lagoon_and_cay',
        materialKey: PELAGIC_MATERIAL_KEYS.OBSIDIAN_CORAL_MASONRY,
        emissive: false,
        primaryHex: C.coralWhite,
        secondaryHex: C.lagoonTeal,
        boxes: Object.freeze(reef.map((b) => Object.freeze(b))),
      }),
      Object.freeze({
        layerId: 'obsidian_wayfinder_monolith_and_star_lines',
        materialKey: PELAGIC_MATERIAL_KEYS.ATOLL_STAR_EMISSIVE,
        emissive: true,
        primaryHex: C.obsidianDeep,
        secondaryHex: C.starCyan,
        boxes: Object.freeze(star.map((b) => Object.freeze(b))),
      }),
    ]),
  });
}

export const PELAGIC_BLUEPRINTS = Object.freeze({
  c3_pi_bld_obsidian_coral_navigator_shrine: buildShrineBlueprint(),
  c3_pi_bld_palm_thatch_pearl_diver_lodge: buildPearlDiverLodgeBlueprint(),

  // 3. 漂流柚木镶珍珠母贝易物台 (counter, 3x1, voxelSize = 0.05m, min.y = 0)
  c3_pi_furn_driftwood_pearl_barter_counter: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'driftwood_obsidian_counter_body',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x75553c,
        secondaryHex: 0x383c45,
        boxes: Object.freeze([
          Object.freeze([-22, 0, -7, 6, 2, 14, 'secondary']),
          Object.freeze([16, 0, -7, 6, 2, 14, 'secondary']),
          Object.freeze([-16, 0, -6, 32, 2, 12, 'secondary']),
          Object.freeze([-21, 2, -6, 42, 17, 12, 'primary']),
          Object.freeze([-22, 19, -7, 44, 2, 14, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pearl_carapace_mosaic_and_scales',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xdfeee8,
        secondaryHex: 0xb59148,
        boxes: Object.freeze([
          Object.freeze([-8, 6, 6, 16, 9, 1, 'primary']),
          Object.freeze([-19, 15, 6, 10, 2, 1, 'secondary']),
          Object.freeze([9, 15, 6, 10, 2, 1, 'secondary']),
          Object.freeze([-14, 21, -3, 10, 1, 6, 'primary']),
          Object.freeze([6, 21, -2, 8, 3, 4, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 4. 海风藤编椰木凉席歇脚榻 (bed_rest, 1x3, voxelSize = 0.05m, min.y = 0)
  c3_pi_furn_woven_rattan_hammock_daybed: Object.freeze({
    voxelSizeMeters: 0.05,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'palm_timber_cradle_frame',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x6b4e35,
        secondaryHex: 0xd4cfc2,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -22, 16, 3, 5, 'secondary']),
          Object.freeze([-8, 0, 17, 16, 3, 5, 'secondary']),
          Object.freeze([-6, 2, -17, 3, 3, 34, 'primary']),
          Object.freeze([3, 2, -17, 3, 3, 34, 'primary']),
          Object.freeze([-7, 3, -21, 14, 13, 3, 'primary']),
          Object.freeze([-7, 3, 18, 14, 12, 3, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'woven_rattan_mat_and_bolster',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0xc9b386,
        secondaryHex: 0x4f7868,
        boxes: Object.freeze([
          Object.freeze([-7, 5, -11, 14, 2, 22, 'primary']),
          Object.freeze([-7, 7, -18, 14, 2, 7, 'primary']),
          Object.freeze([-7, 7, 11, 14, 2, 7, 'primary']),
          Object.freeze([-6, 9, -17, 12, 3, 5, 'secondary']),
          Object.freeze([-4, 16, -21, 8, 1, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 5. 八岛贝珠编织逐浪航海短衫 (upper_outfit, voxelSize = 0.03m, min.y = 0)
  c3_pi_garment_shell_beaded_voyager_tunic: Object.freeze({
    voxelSizeMeters: 0.03,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'hibiscus_fiber_voyager_tunic',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0x3b6e75,
        secondaryHex: 0xd6c7a9,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -4, 7, 6, 8, 'primary']),
          Object.freeze([1, 0, -4, 7, 6, 8, 'primary']),
          Object.freeze([-8, 6, -4, 16, 4, 8, 'secondary']),
          Object.freeze([-9, 10, -5, 18, 14, 10, 'primary']),
          Object.freeze([-14, 18, -4, 5, 6, 8, 'secondary']),
          Object.freeze([9, 18, -4, 5, 6, 8, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'shell_bead_collar_and_pectoral',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xebf5f0,
        secondaryHex: 0x4f3b2b,
        boxes: Object.freeze([
          Object.freeze([-5, 20, 5, 10, 4, 1, 'primary']),
          Object.freeze([-3, 15, 5, 6, 4, 1, 'secondary']),
          Object.freeze([-2, 7, 4, 4, 2, 1, 'secondary']),
          Object.freeze([-5, 14, -6, 10, 8, 1, 'primary']),
        ]),
      }),
    ]),
  }),

  // 6. 白腹海雕羽饰藤编额冠 (headwear_hat, voxelSize = 0.025m, min.y = 0)
  c3_pi_garment_sea_hawk_feather_headband: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'braided_rattan_brow_band',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0x78583a,
        secondaryHex: 0x456966,
        boxes: Object.freeze([
          Object.freeze([-5, 0, 4, 10, 3, 2, 'primary']),
          Object.freeze([-5, 0, -6, 10, 3, 2, 'primary']),
          Object.freeze([-6, 0, -4, 2, 3, 8, 'secondary']),
          Object.freeze([4, 0, -4, 2, 3, 8, 'secondary']),
          Object.freeze([-5, 0, -4, 1, 3, 1, 'primary']),
          Object.freeze([4, 0, 3, 1, 3, 1, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'sea_hawk_plumes_and_pearl_crest',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0xf2f5f7,
        secondaryHex: 0x546a78,
        boxes: Object.freeze([
          Object.freeze([-2, 1, 6, 4, 4, 1, 'secondary']),
          Object.freeze([-1, 3, 4, 2, 10, 1, 'primary']),
          Object.freeze([-4, 3, 4, 2, 8, 1, 'primary']),
          Object.freeze([2, 3, 4, 2, 8, 1, 'primary']),
          Object.freeze([-6, 3, -1, 1, 5, 2, 'secondary']),
          Object.freeze([5, 3, -1, 1, 5, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 7. 黑曜石嵌刃战桨棒 (weapon_tool, voxelSize = 0.025m, min.y = 0)
  c3_pi_wep_obsidian_tooth_shark_paddle_club: Object.freeze({
    voxelSizeMeters: 0.025,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'ironwood_war_paddle_shaft',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x69452c,
        secondaryHex: 0xc9b489,
        boxes: Object.freeze([
          Object.freeze([-2, 0, -1, 4, 3, 2, 'secondary']),
          Object.freeze([-1, 3, -1, 2, 23, 2, 'primary']),
          Object.freeze([-2, 26, -2, 4, 3, 4, 'secondary']),
          Object.freeze([-3, 29, -1, 6, 7, 2, 'primary']),
          Object.freeze([-4, 36, -1, 8, 12, 2, 'primary']),
          Object.freeze([-2, 48, -1, 4, 6, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'obsidian_shark_teeth_and_pearl',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0x22252e,
        secondaryHex: 0xe6f4f1,
        boxes: Object.freeze([
          Object.freeze([-5, 31, 0, 2, 3, 1, 'primary']),
          Object.freeze([-6, 37, 0, 2, 3, 1, 'primary']),
          Object.freeze([-6, 43, 0, 2, 3, 1, 'primary']),
          Object.freeze([3, 31, 0, 2, 3, 1, 'primary']),
          Object.freeze([4, 37, 0, 2, 3, 1, 'primary']),
          Object.freeze([4, 43, 0, 2, 3, 1, 'primary']),
          Object.freeze([-1, 38, 1, 2, 6, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 8. 火山相思木四弦海岛小琴 (weapon_tool, voxelSize = 0.02m, min.y = 0)
  c3_pi_inst_koa_wood_four_string_ukulele: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'koa_body_and_fretted_neck',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x8f5532,
        secondaryHex: 0x4f3222,
        boxes: Object.freeze([
          Object.freeze([-6, 0, -2, 12, 7, 4, 'primary']),
          Object.freeze([-4, 7, -2, 8, 3, 4, 'secondary']),
          Object.freeze([-5, 10, -2, 10, 5, 4, 'primary']),
          Object.freeze([-1, 15, -1, 2, 11, 2, 'secondary']),
          Object.freeze([-2, 26, -1, 4, 6, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pearl_soundhole_strings_and_pegs',
        materialKey: PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY,
        emissive: false,
        primaryHex: 0x3b261a,
        secondaryHex: 0xedf7f5,
        boxes: Object.freeze([
          Object.freeze([-3, 3, 2, 6, 2, 1, 'primary']),
          Object.freeze([-3, 9, 2, 1, 4, 1, 'secondary']),
          Object.freeze([2, 9, 2, 1, 4, 1, 'secondary']),
          Object.freeze([-1, 5, 1, 2, 21, 1, 'secondary']),
          Object.freeze([-3, 27, 0, 1, 4, 1, 'secondary']),
          Object.freeze([2, 27, 0, 1, 4, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 9. 芭蕉叶火山石烤红东星斑 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c3_pi_dish_banana_leaf_lava_roast_grouper: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'lava_stone_banana_leaf_roast_grouper',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        primaryHex: 0xc94a38,
        secondaryHex: 0x487542,
        boxes: Object.freeze([
          Object.freeze([-12, 0, -8, 24, 2, 16, 'secondary']),
          Object.freeze([-11, 2, -7, 22, 1, 14, 'secondary']),
          Object.freeze([-8, 3, -3, 15, 4, 6, 'primary']),
          Object.freeze([7, 3, -2, 4, 3, 4, 'primary']),
          Object.freeze([-11, 3, -3, 3, 4, 6, 'primary']),
          Object.freeze([-4, 7, -1, 8, 2, 2, 'primary']),
          Object.freeze([-5, 3, 4, 4, 2, 2, 'secondary']),
          Object.freeze([2, 3, -6, 4, 2, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 10. 雕花椰壳盏冰镇凤梨椰乳饮 (dish_tableware, declaredDrawCalls = 1, voxelSize = 0.02m, min.y = 0)
  c3_pi_dish_carved_coconut_pineapple_nectar: Object.freeze({
    voxelSizeMeters: 0.02,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'carved_coconut_pineapple_nectar_cup',
        materialKey: PELAGIC_MATERIAL_KEYS.CULINARY_FEAST_MATTE,
        emissive: false,
        primaryHex: 0x5c3b24,
        secondaryHex: 0xf2d974,
        boxes: Object.freeze([
          Object.freeze([-6, 0, -6, 12, 1, 12, 'secondary']),
          Object.freeze([-3, 1, -3, 6, 2, 6, 'primary']),
          Object.freeze([-5, 3, -5, 10, 3, 10, 'primary']),
          Object.freeze([-6, 6, -6, 12, 4, 12, 'primary']),
          Object.freeze([-5, 10, -5, 10, 1, 10, 'secondary']),
          Object.freeze([3, 11, -2, 3, 3, 3, 'secondary']),
          Object.freeze([-3, 11, 1, 1, 6, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 11. 八岛双舷外浮木蟹爪帆轻舟 (vessel, single_mast_lateen, voxelSize = 0.13m, min.y = -0.65m)
  c3_pi_vessel_outrigger_crabclaw_proa: Object.freeze({
    voxelSizeMeters: 0.13,
    layers: Object.freeze([
      Object.freeze({
        layerId: 'dugout_hull_and_twin_outriggers',
        materialKey: PELAGIC_MATERIAL_KEYS.THATCH_DRIFTWOOD_TIMBER,
        emissive: false,
        primaryHex: 0x785233,
        secondaryHex: 0x453528,
        boxes: Object.freeze([
          Object.freeze([-3, -5, -28, 6, 3, 56, 'secondary']),
          Object.freeze([-5, -2, -32, 10, 5, 64, 'primary']),
          Object.freeze([-3, 3, 26, 6, 7, 10, 'primary']),
          Object.freeze([-3, 3, -34, 6, 6, 8, 'primary']),
          Object.freeze([-6, 3, -26, 2, 3, 52, 'secondary']),
          Object.freeze([4, 3, -26, 2, 3, 52, 'secondary']),
          Object.freeze([-22, 6, 8, 44, 2, 3, 'primary']),
          Object.freeze([-22, 6, -12, 44, 2, 3, 'primary']),
          Object.freeze([-21, 2, 8, 2, 4, 3, 'secondary']),
          Object.freeze([-21, 2, -12, 2, 4, 3, 'secondary']),
          Object.freeze([19, 2, 8, 2, 4, 3, 'secondary']),
          Object.freeze([19, 2, -12, 2, 4, 3, 'secondary']),
          Object.freeze([-22, -3, -22, 4, 5, 44, 'primary']),
          Object.freeze([18, -3, -22, 4, 5, 44, 'primary']),
          Object.freeze([-14, 8, -12, 28, 1, 23, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'crabclaw_pandanus_sail_and_totems',
        materialKey: PELAGIC_MATERIAL_KEYS.WOVEN_FIBER_CLOTH,
        emissive: false,
        primaryHex: 0xdfd3b4,
        secondaryHex: 0x3a6b73,
        boxes: Object.freeze([
          Object.freeze([-1, 9, 1, 2, 27, 2, 'secondary']),
          Object.freeze([1, 11, -18, 2, 2, 34, 'secondary']),
          Object.freeze([1, 24, -14, 2, 2, 30, 'secondary']),
          Object.freeze([2, 13, -15, 1, 6, 28, 'primary']),
          Object.freeze([2, 19, -12, 1, 5, 24, 'primary']),
          Object.freeze([2, 26, -10, 1, 6, 14, 'primary']),
          Object.freeze([-2, 10, 31, 4, 3, 5, 'secondary']),
          Object.freeze([-1, 9, -34, 2, 3, 6, 'secondary']),
        ]),
      }),
    ]),
  }),

  // 12. 八岛古航海家石碑珊瑚浅环礁
  c3_pi_island_sunken_navigator_monolith_atoll: buildNavigatorAtollBlueprint(),
});

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * Verifies 6-connected (+/-X, +/-Y, +/-Z) structural voxel continuity from the
 * lowest foundation slice (minY) across the union of all layers in a blueprint.
 * Returns { ok, totalOccupiedVoxels, visitedVoxels, floatingVoxelCount }.
 */
export function verifyZeroFloatingVoxels6Bfs(blueprintKey) {
  const bp = PELAGIC_BLUEPRINTS[blueprintKey];
  if (!bp) {
    throw new Error(`Unknown Pelagic blueprint "${blueprintKey}"`);
  }

  const allBoxes = [];
  for (let i = 0; i < bp.layers.length; i += 1) {
    for (let j = 0; j < bp.layers[i].boxes.length; j += 1) {
      allBoxes.push(bp.layers[i].boxes[j]);
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < allBoxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = allBoxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const totalCells = dimX * dimY * dimZ;
  const occupied = new Uint8Array(totalCells);
  const visited = new Uint8Array(totalCells);

  const idxOf = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;

  let totalOccupiedVoxels = 0;
  for (let i = 0; i < allBoxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = allBoxes[i];
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          const cIdx = idxOf(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz);
          if (occupied[cIdx] === 0) {
            occupied[cIdx] = 1;
            totalOccupiedVoxels += 1;
          }
        }
      }
    }
  }

  const queue = new Int32Array(totalOccupiedVoxels);
  let head = 0;
  let tail = 0;

  // Seed 6-BFS from all voxels resting on the bottom foundation plane (gy === 0 => y === minY)
  for (let gx = 0; gx < dimX; gx += 1) {
    for (let gz = 0; gz < dimZ; gz += 1) {
      const cIdx = idxOf(gx, 0, gz);
      if (occupied[cIdx] === 1 && visited[cIdx] === 0) {
        visited[cIdx] = 1;
        queue[tail] = cIdx;
        tail += 1;
      }
    }
  }

  const strideY = dimZ;
  const strideX = dimY * dimZ;

  while (head < tail) {
    const curr = queue[head];
    head += 1;

    const gx = Math.floor(curr / strideX);
    const rem = curr - gx * strideX;
    const gy = Math.floor(rem / strideY);
    const gz = rem - gy * strideY;

    if (gx + 1 < dimX) {
      const n = curr + strideX;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gx - 1 >= 0) {
      const n = curr - strideX;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy + 1 < dimY) {
      const n = curr + strideY;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy - 1 >= 0) {
      const n = curr - strideY;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz + 1 < dimZ) {
      const n = curr + 1;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz - 1 >= 0) {
      const n = curr - 1;
      if (occupied[n] && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return Object.freeze({
    ok: floatingVoxelCount === 0 && totalOccupiedVoxels > 0,
    totalOccupiedVoxels,
    visitedVoxels: tail,
    floatingVoxelCount,
  });
}

/**
 * Greedy 2D slice quad mesher over a stepped 3D micro-voxel box list.
 */
export function buildPelagicGreedyLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters,
  primaryHex,
  secondaryHex,
}) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = boxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const grid = new Uint16Array(dimX * dimY * dimZ);

  const paletteRgb = [
    [1, 1, 1],
    hexToRgb01(primaryHex),
    hexToRgb01(secondaryHex),
  ];
  const hexCodeMap = new Map([
    [Number(primaryHex) >>> 0, 1],
    [Number(secondaryHex) >>> 0, 2],
  ]);

  function codeForHex(hexVal) {
    const clean = Number(hexVal) >>> 0;
    let code = hexCodeMap.get(clean);
    if (!code) {
      code = paletteRgb.length;
      paletteRgb.push(hexToRgb01(clean));
      hexCodeMap.set(clean, code);
    }
    return code;
  }

  const cellIndex = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;
  const getCell = (gx, gy, gz) => {
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) {
      return 0;
    }
    return grid[cellIndex(gx, gy, gz)];
  };

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d, role, pattern, altHex] = boxes[i];
    const baseCode =
      typeof role === 'number'
        ? codeForHex(role)
        : role === 'secondary'
          ? 2
          : 1;
    const altCode = typeof altHex === 'number' ? codeForHex(altHex) : baseCode;

    for (let dx = 0; dx < w; dx += 1) {
      const wx = x0 + dx;
      for (let dy = 0; dy < h; dy += 1) {
        const wy = y0 + dy;
        for (let dz = 0; dz < d; dz += 1) {
          const wz = z0 + dz;
          let code = baseCode;
          if (pattern && altCode !== baseCode) {
            if (pattern === 'coral_quoin') {
              if ((((wx >> 1) + (wy >> 1) + (wz >> 1)) & 1) === 1) code = altCode;
            } else if (pattern === 'ship_louver') {
              if ((wy & 1) === 1) code = altCode;
            } else if (pattern === 'palm_thatch') {
              if ((((wx >> 1) + (wz >> 1) + dy) % 3) === 0) code = altCode;
            } else if (pattern === 'woven_mat') {
              if ((((wx >> 1) + (wy >> 1) + (wz >> 1)) & 1) === 1) code = altCode;
            } else if (pattern === 'reef_strata') {
              if ((((wx >> 1) + (wz >> 1) + wy) % 3) === 0) code = altCode;
            } else if (pattern === 'star_glyph') {
              if (((wx + wy) % 3 === 0) || ((wz + wy) % 4 === 0)) code = altCode;
            }
          }
          grid[cellIndex(wx - minX, wy - minY, wz - minZ)] = code;
        }
      }
    }
  }

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let quadCount = 0;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const rgb = paletteRgb[roleCode] || paletteRgb[1];
    for (let c = 0; c < 4; c += 1) {
      const vx = Math.round(corners[c][0] * voxelSizeMeters * 10000) / 10000;
      const vy = Math.round(corners[c][1] * voxelSizeMeters * 10000) / 10000;
      const vz = Math.round(corners[c][2] * voxelSizeMeters * 10000) / 10000;
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < boundMinX) boundMinX = vx;
      if (vy < boundMinY) boundMinY = vy;
      if (vz < boundMinZ) boundMinZ = vz;
      if (vx > boundMaxX) boundMaxX = vx;
      if (vy > boundMaxY) boundMaxY = vy;
      if (vz > boundMaxZ) boundMaxZ = vz;
    }
    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function greedyMerge2D(mask, uSize, vSize, emitRect) {
    for (let v = 0; v < vSize; v += 1) {
      for (let u = 0; u < uSize; u += 1) {
        const role = mask[v * uSize + u];
        if (role === 0) continue;

        let rw = 1;
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) {
          rw += 1;
        }

        let rh = 1;
        let canGrow = true;
        while (v + rh < vSize && canGrow) {
          for (let k = 0; k < rw; k += 1) {
            if (mask[(v + rh) * uSize + u + k] !== role) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) rh += 1;
        }

        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            mask[(v + dv) * uSize + u + du] = 0;
          }
        }

        emitRect(u, v, rw, rh, role);
      }
    }
  }

  // +Z and -Z faces
  {
    const maskPosZ = new Uint16Array(dimX * dimY);
    const maskNegZ = new Uint16Array(dimX * dimY);
    for (let gz = 0; gz < dimZ; gz += 1) {
      maskPosZ.fill(0);
      maskNegZ.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy, gz + 1) === 0) maskPosZ[gy * dimX + gx] = c;
          if (getCell(gx, gy, gz - 1) === 0) maskNegZ[gy * dimX + gx] = c;
        }
      }
      const zFront = minZ + gz + 1;
      const zBack = minZ + gz;
      greedyMerge2D(maskPosZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[x0, y0, zFront], [x1, y0, zFront], [x1, y1, zFront], [x0, y1, zFront]], 0, 0, 1, role);
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[x1, y0, zBack], [x0, y0, zBack], [x0, y1, zBack], [x1, y1, zBack]], 0, 0, -1, role);
      });
    }
  }

  // +X and -X faces
  {
    const maskPosX = new Uint16Array(dimZ * dimY);
    const maskNegX = new Uint16Array(dimZ * dimY);
    for (let gx = 0; gx < dimX; gx += 1) {
      maskPosX.fill(0);
      maskNegX.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gz = 0; gz < dimZ; gz += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx + 1, gy, gz) === 0) maskPosX[gy * dimZ + gz] = c;
          if (getCell(gx - 1, gy, gz) === 0) maskNegX[gy * dimZ + gz] = c;
        }
      }
      const xRight = minX + gx + 1;
      const xLeft = minX + gx;
      greedyMerge2D(maskPosX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[xRight, y0, z1], [xRight, y0, z0], [xRight, y1, z0], [xRight, y1, z1]], 1, 0, 0, role);
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[xLeft, y0, z0], [xLeft, y0, z1], [xLeft, y1, z1], [xLeft, y1, z0]], -1, 0, 0, role);
      });
    }
  }

  // +Y and -Y faces
  {
    const maskPosY = new Uint16Array(dimX * dimZ);
    const maskNegY = new Uint16Array(dimX * dimZ);
    for (let gy = 0; gy < dimY; gy += 1) {
      maskPosY.fill(0);
      maskNegY.fill(0);
      for (let gz = 0; gz < dimZ; gz += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy + 1, gz) === 0) maskPosY[gz * dimX + gx] = c;
          if (getCell(gx, gy - 1, gz) === 0) maskNegY[gz * dimX + gx] = c;
        }
      }
      const yTop = minY + gy + 1;
      const yBottom = minY + gy;
      greedyMerge2D(maskPosY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad([[x0, yTop, z1], [x1, yTop, z1], [x1, yTop, z0], [x0, yTop, z0]], 0, 1, 0, role);
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad([[x0, yBottom, z0], [x1, yBottom, z0], [x1, yBottom, z1], [x0, yBottom, z1]], 0, -1, 0, role);
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const vertexCount = posArray.length / 3;
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: boxes.length,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: quadCount * 2,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createOwnedPelagicMaterial(layer) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.32 : 0.78,
    metalness: layer.materialKey === PELAGIC_MATERIAL_KEYS.PEARL_TURTLE_INLAY ? 0.28 : 0.06,
    emissiveHex: layer.emissive ? layer.secondaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the 3D micro-voxel scene graph for any Pelagic Eight Isles cultural entry.
 */
export function buildPelagicVisual(entry, ctx = {}) {
  const bp = PELAGIC_BLUEPRINTS[entry.id];
  if (!bp) {
    throw new Error(`Missing Pelagic blueprint for entry "${entry.id}"`);
  }

  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_greyharbor_south';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  for (let i = 0; i < bp.layers.length; i += 1) {
    const layer = bp.layers[i];
    const geometry = buildPelagicGreedyLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: bp.voxelSizeMeters,
      primaryHex: layer.primaryHex,
      secondaryHex: layer.secondaryHex,
    });
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;

    let material = sharedMat;
    if (!material) {
      material = createOwnedPelagicMaterial(layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(
            scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` })
          );
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    meshChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
      },
    });

    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    children: meshChildren,
    userData: {
      assetId: entry.id,
      category: entry.category,
      baseClass: entry.baseClass,
      polityId,
      prosperityState,
      variantSeed,
      attachmentProfile: entry.attachmentProfile || null,
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalGreedyQuads,
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        drawCallCount: meshChildren.length,
      }),
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
