/**
 * @file src/content/packs/props_civic/regional_guild_signposts_and_banners/signpostsB.js
 * Pure-JS 0.025m micro-voxel sculptors for diegetic town shop signposts 4-6:
 *   4. sgn_greyharbor_maritime_anchor_waypost  [kingdom_greyharbor_south, decor]
 *   5. sgn_silver_spire_arcane_astrolabe_post  [silver_spire_academy, lighting]
 *   6. sgn_adventurer_guild_crossed_blades_post [marches_ironthorn, decor]
 *
 * Every signpost is 6-connected, grounded at minY === 0 on dressed stone plinths,
 * uses even-aligned occupied bounds for <=2% (target 0.0%) LOD0-to-LOD1 drift,
 * drawCalls <= 12, and emits zero matte/fluid materials.
 */

import {
  boxSafe,
  drawEvenArcXY,
  drawEvenChain,
  drawEvenRingTilted,
  drawEvenTube,
  drawStreetLantern,
  finishSignpostProp,
  makeSignpostGrid,
  makeSignpostPalettes,
  stampEven2,
} from './signpostCraftHelpers.js';

// ============================================================================
// 4. sgn_greyharbor_maritime_anchor_waypost (kingdom_greyharbor_south)
//    Rope-wrapped dockside timber piling with triple directional painted harbor
//    finger-boards (Pier / Market / Shipyard), crowned by a tarnished-brass
//    fouled anchor crest and sea-beacon lamp.
// ============================================================================
export function buildGreyharborMaritimeAnchorWaypost(ctx = {}) {
  const id = 'sgn_greyharbor_maritime_anchor_waypost';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
    'glaze', 'iron', 'stone', 'thatch', 'timber',
  ];
  const g = makeSignpostGrid(72, 118, 58, mats);
  const P = makeSignpostPalettes();

  // --- Salt-Crusted Quay Granite Plinth (y=0..9, even x=22..49, z=16..43) ---
  boxSafe(g, 22, 0, 16, 49, 1, 43, P.graniteDark, 'stone');
  boxSafe(g, 24, 2, 18, 47, 5, 41, P.graniteXY, 'ashlar');
  boxSafe(g, 26, 6, 20, 45, 7, 39, P.graniteXZ, 'ashlar');
  // Iron mooring cleat & ring bolted onto front face of granite plinth
  boxSafe(g, 32, 4, 42, 39, 5, 43, P.darkIron, 'iron');
  boxSafe(g, 34, 2, 42, 37, 3, 43, P.darkIronHighlight, 'iron');
  // Corner forged-iron quay edge braces
  for (const sx of [24, 46]) {
    for (const sz of [18, 40]) {
      boxSafe(g, sx, 2, sz, sx + 1, 5, sz + 1, P.darkIron, 'iron');
    }
  }

  // --- Coiled Hemp Hawser Rope at Base of Piling (y=8..13) ---
  boxSafe(g, 26, 8, 20, 45, 9, 39, P.hempRopeDark, 'thatch');
  boxSafe(g, 28, 10, 22, 43, 11, 37, P.hempRope, 'thatch');
  boxSafe(g, 30, 12, 24, 41, 13, 35, P.hempRopeDark, 'thatch');

  // --- Weathered Dockside Timber Piling (chamfered octagonal core x=32..39, z=26..33) ---
  boxSafe(g, 32, 8, 26, 39, 91, 33, P.driftwoodXY, 'timber');
  boxSafe(g, 34, 8, 24, 37, 91, 25, P.driftwoodZY, 'timber');
  boxSafe(g, 34, 8, 34, 37, 91, 35, P.driftwoodZY, 'timber');
  boxSafe(g, 30, 8, 28, 31, 91, 31, P.driftwoodDark, 'timber');
  boxSafe(g, 40, 8, 28, 41, 91, 31, P.driftwoodDark, 'timber');

  // Heavy forged-iron piling collars with brass studs
  for (const by of [20, 38, 62, 86]) {
    boxSafe(g, 30, by, 24, 41, by + 1, 35, P.darkIron, 'iron');
    boxSafe(g, 34, by, 24, 37, by + 1, 25, P.darkIronHighlight, 'iron');
    boxSafe(g, 34, by, 34, 37, by + 1, 35, P.darkIronHighlight, 'iron');
    stampEven2(g, 34, by, 36, P.tarnishedBrass, 'brass');
    stampEven2(g, 34, by, 22, P.tarnishedBrass, 'brass');
  }

  // Helical coiled hemp rope wraps tightly around lower & upper piling
  const wrapLow = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const a = t * Math.PI * 5;
    wrapLow.push([35.5 + Math.cos(a) * 6.0, 22 + t * 14, 29.5 + Math.sin(a) * 6.0]);
  }
  drawEvenTube(g, wrapLow, P.hempRope, 'thatch');

  const wrapHi = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const a = t * Math.PI * 3.5;
    wrapHi.push([35.5 + Math.cos(a) * 6.0, 76 + t * 8, 29.5 + Math.sin(a) * 6.0]);
  }
  drawEvenTube(g, wrapHi, P.hempRope, 'thatch');

  // Cut driftwood endgrain cap & iron anchor socket plate
  boxSafe(g, 30, 90, 24, 41, 91, 35, P.darkIron, 'iron');
  boxSafe(g, 32, 92, 26, 39, 93, 33, P.endgrainDrift, 'endgrain');
  boxSafe(g, 30, 94, 24, 41, 95, 35, P.darkIronHighlight, 'iron');

  // --- Triple Directional Painted Harbor Finger-Boards (3 distinct directions!) ---
  // 1) Left (-X) -> PIER (Navy Blue + ivory wave/bollard emblem, y=60..69, x=4..31)
  boxSafe(g, 10, 60, 28, 31, 69, 31, P.pierNavy, 'timber');
  boxSafe(g, 6, 62, 28, 9, 67, 31, P.pierNavyLight, 'timber');
  boxSafe(g, 4, 64, 28, 5, 65, 31, P.ivoryGlaze, 'glaze');
  // Iron mounting collar binding Pier board to piling
  boxSafe(g, 28, 60, 26, 31, 69, 33, P.darkIron, 'iron');
  // Ivory wave-chevron & bollard glyph on both sides of Pier blade
  for (const gz of [26, 32]) {
    boxSafe(g, 12, 64, gz, 15, 65, gz + 1, P.ivoryGlaze, 'glaze');
    boxSafe(g, 18, 62, gz, 21, 63, gz + 1, P.ivoryGlaze, 'glaze');
    boxSafe(g, 18, 66, gz, 21, 67, gz + 1, P.ivoryGlaze, 'glaze');
    boxSafe(g, 24, 64, gz, 25, 65, gz + 1, P.tarnishedBrassLight, 'brass');
  }

  // 2) Right (+X) -> MARKET (Warm Harbor Ochre + coin-diamond emblem, y=44..53, x=40..67 — clear gap below sea-beacon!)
  boxSafe(g, 40, 44, 28, 61, 53, 31, P.marketOchre, 'timber');
  boxSafe(g, 62, 46, 28, 65, 51, 31, P.marketOchreLight, 'timber');
  boxSafe(g, 66, 48, 28, 67, 49, 31, P.ivoryGlaze, 'glaze');
  // Iron mounting collar binding Market board to piling
  boxSafe(g, 40, 44, 26, 43, 53, 33, P.darkIron, 'iron');
  // Market crate & gold coin glyph on both sides
  for (const gz of [26, 32]) {
    boxSafe(g, 46, 48, gz, 49, 49, gz + 1, P.tarnishedBrassLight, 'brass');
    boxSafe(g, 52, 46, gz, 55, 51, gz + 1, P.ivoryGlaze, 'glaze');
    boxSafe(g, 58, 48, gz, 59, 49, gz + 1, P.tarnishedBrassLight, 'brass');
  }

  // 3) Forward (+Z) -> SHIPYARD (Sea-Teal + sail triangle glyph, y=34..43, z=34..53)
  boxSafe(g, 34, 34, 34, 37, 43, 47, P.shipyardTeal, 'timber');
  boxSafe(g, 34, 36, 48, 37, 41, 51, P.shipyardTealLight, 'timber');
  boxSafe(g, 34, 38, 52, 37, 39, 53, P.ivoryGlaze, 'glaze');
  // Iron mounting collar binding Shipyard board to piling
  boxSafe(g, 32, 34, 34, 39, 43, 37, P.darkIron, 'iron');
  // Hull & sail glyph on both +/-X sides of forward finger-board
  for (const gx of [32, 38]) {
    boxSafe(g, gx, 36, 38, gx + 1, 37, 45, P.tarnishedBrassLight, 'brass');
    boxSafe(g, gx, 38, 40, gx + 1, 41, 43, P.ivoryGlaze, 'glaze');
    boxSafe(g, gx, 38, 46, gx + 1, 39, 47, P.ivoryGlaze, 'glaze');
  }

  // Rear iron counterweight compass plate facing -Z (finished 360 silhouette)
  boxSafe(g, 32, 36, 22, 39, 41, 23, P.darkIron, 'iron');
  boxSafe(g, 34, 38, 20, 37, 39, 21, P.tarnishedBrass, 'brass');

  // --- Side Forged-Iron Crook Arm & Sea-Beacon Storm Lamp (+X, x=56..57, crisp gap above MARKET board!) ---
  drawEvenTube(g, [
    [40, 84, 28],
    [46, 88, 28],
    [52, 88, 28],
    [56, 86, 28],
  ], P.darkIron, 'iron');
  drawEvenTube(g, [[40, 76, 28], [48, 86, 28]], P.darkIronHighlight, 'iron');
  drawEvenChain(g, 56, 28, 85, 80, P.darkIron, P.darkIronHighlight, 'iron');
  drawStreetLantern(g, 56, 78, 28, {
    coreH: 6,
    half: 2,
    frameCol: P.tarnishedBrassDark,
    frameHi: P.tarnishedBrass,
    frameMat: 'brass',
    accentCol: P.tarnishedBrassLight,
    accentMat: 'brass',
    glowCol: P.seaBeaconCore,
    glassCol: P.seaGlass,
  });

  // --- Tarnished-Brass Fouled Anchor Crest Crowning the Piling (y=96..115) ---
  // Heavy anchor crown block seated squarely on iron cap
  boxSafe(g, 32, 96, 28, 39, 97, 31, P.tarnishedBrassDark, 'brass');
  // Vertical anchor shank
  boxSafe(g, 34, 96, 28, 37, 111, 31, P.tarnishedBrass, 'brass');
  // Sweeping symmetrical anchor arms + barbed triangular flukes
  drawEvenTube(g, [
    [34, 96, 28],
    [28, 98, 28],
    [24, 102, 28],
    [22, 106, 28],
  ], P.tarnishedBrass, 'brass');
  drawEvenTube(g, [
    [36, 96, 28],
    [42, 98, 28],
    [46, 102, 28],
    [48, 106, 28],
  ], P.tarnishedBrass, 'brass');
  // Broad pointed brass flukes
  boxSafe(g, 20, 104, 28, 23, 107, 31, P.tarnishedBrassLight, 'brass');
  boxSafe(g, 48, 104, 28, 51, 107, 31, P.tarnishedBrassLight, 'brass');
  boxSafe(g, 22, 108, 28, 23, 109, 31, P.tarnishedBrassLight, 'brass');
  boxSafe(g, 48, 108, 28, 49, 109, 31, P.tarnishedBrassLight, 'brass');
  // Heavy horizontal crossbar stock near top of shank
  boxSafe(g, 26, 108, 28, 45, 109, 31, P.driftwoodDark, 'timber');
  boxSafe(g, 24, 108, 28, 25, 111, 31, P.tarnishedBrassLight, 'brass');
  boxSafe(g, 46, 108, 28, 47, 111, 31, P.tarnishedBrassLight, 'brass');
  // Open top shackle ring (maxY=115 odd => even occY=116, cheeks seated on wide collar at y=110..111)
  boxSafe(g, 32, 110, 28, 39, 111, 31, P.tarnishedBrassLight, 'brass');
  boxSafe(g, 32, 112, 28, 39, 115, 31, P.tarnishedBrassLight, 'brass');
  g.clearBox(34, 112, 28, 37, 113, 31);
  // Fouled hemp rope winding diagonally around shank and over crossbar
  drawEvenTube(g, [
    [32, 98, 32],
    [36, 102, 32],
    [32, 106, 32],
    [38, 110, 32],
    [34, 112, 32],
  ], P.hempRope, 'thatch');

  return finishSignpostProp(id, g, ctx);
}

// Helper to embroider academy crescent & star emblem centered nicely on scholar pennant
function stampAcademyBannerMotif(g, P, z0, z1, xCenter) {
  // Crescent arc in gold thread shifted left with clean indigo margin around astral star
  boxSafe(g, xCenter - 6, 46, z0, xCenter - 5, 53, z1, P.goldThread, 'silk');
  boxSafe(g, xCenter - 4, 44, z0, xCenter - 1, 45, z1, P.goldThread, 'silk');
  boxSafe(g, xCenter - 4, 54, z0, xCenter - 1, 55, z1, P.goldThread, 'silk');
  // Radiant four-point astral star tucked cleanly inside crescent hollow with breathing room
  boxSafe(g, xCenter + 2, 48, z0, xCenter + 5, 51, z1, P.brassBright, 'brass');
  boxSafe(g, xCenter + 2, 48, z0, xCenter + 3, 49, z1, P.ceruleanGlowPure, 'emissive_rune');
}

// ============================================================================
// 5. sgn_silver_spire_arcane_astrolabe_post (silver_spire_academy)
//    Fluted pale-limestone and gilded-bronze academy street pillar crowned by
//    a tilted concentric brass star-ring astrolabe cradling a glowing cerulean
//    astral star-core, plus hanging indigo silk scholar pennant.
// ============================================================================
export function buildSilverSpireArcaneAstrolabePost(ctx = {}) {
  const id = 'sgn_silver_spire_arcane_astrolabe_post';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'glass',
    'glaze', 'iron', 'silk', 'stone',
  ];
  const g = makeSignpostGrid(66, 118, 44, mats);
  const P = makeSignpostPalettes();

  // --- Stepped Octagonal Pale-Limestone Academy Pedestal (y=0..9, x=12..37, z=10..33) ---
  boxSafe(g, 12, 0, 10, 37, 1, 33, P.limeShade, 'stone');
  boxSafe(g, 14, 2, 12, 35, 5, 31, P.paleMarbleXY, 'ashlar');
  // Lapis-glazed enamel dado band inlay
  boxSafe(g, 16, 6, 14, 33, 7, 29, P.lapisGlaze, 'glaze');
  boxSafe(g, 16, 6, 14, 17, 7, 15, P.brassBright, 'brass');
  boxSafe(g, 32, 6, 14, 33, 7, 15, P.brassBright, 'brass');
  boxSafe(g, 16, 6, 28, 17, 7, 29, P.brassBright, 'brass');
  boxSafe(g, 32, 6, 28, 33, 7, 29, P.brassBright, 'brass');
  boxSafe(g, 16, 8, 14, 33, 9, 29, P.paleMarbleXZ, 'ashlar');
  // Gilded bronze attic base torus
  boxSafe(g, 18, 10, 16, 31, 11, 27, P.brass, 'brass');
  boxSafe(g, 20, 12, 18, 29, 13, 25, P.paleMarbleXZ, 'ashlar');

  // --- Fluted Pale-Limestone Classical Street Pillar (y=14..75) ---
  boxSafe(g, 22, 14, 20, 27, 75, 23, P.paleMarbleXY, 'ashlar');
  boxSafe(g, 20, 14, 18, 29, 75, 25, P.paleMarbleFlute, 'ashlar');
  // Carve dramatic raised vertical flutes along all 4 faces
  for (const fx of [20, 24, 28]) {
    boxSafe(g, fx, 14, 26, fx + 1, 75, 27, P.paleMarbleXY, 'ashlar');
    boxSafe(g, fx, 14, 16, fx + 1, 75, 17, P.paleMarbleXY, 'ashlar');
  }
  for (const fz of [18, 22, 24]) {
    boxSafe(g, 18, 14, fz, 19, 75, fz + 1, P.paleMarbleXY, 'ashlar');
    boxSafe(g, 30, 14, fz, 31, 75, fz + 1, P.paleMarbleXY, 'ashlar');
  }
  // Gilded bronze collar rings & lapis medallions dividing the pillar
  for (const by of [24, 46, 68]) {
    boxSafe(g, 18, by, 16, 31, by + 1, 27, P.brassBright, 'brass');
    boxSafe(g, 24, by, 28, 25, by + 1, 29, P.lapisGlazeBright, 'glaze');
    boxSafe(g, 24, by, 14, 25, by + 1, 15, P.lapisGlazeBright, 'glaze');
  }

  // Flared Academy Capital (y=74..81)
  boxSafe(g, 18, 74, 16, 31, 75, 27, P.brass, 'brass');
  boxSafe(g, 16, 76, 14, 33, 79, 29, P.paleMarbleXZ, 'ashlar');
  boxSafe(g, 18, 80, 16, 31, 81, 27, P.brassBright, 'brass');

  // --- Curved Gilded-Bronze Astrolabe Cradle Fork (y=80..100) ---
  drawEvenTube(g, [
    [24, 80, 20],
    [16, 84, 20],
    [12, 92, 20],
    [12, 98, 20],
  ], P.brass, 'brass');
  drawEvenTube(g, [
    [24, 80, 20],
    [32, 84, 20],
    [36, 92, 20],
    [36, 98, 20],
  ], P.brass, 'brass');
  // Central vertical gimbal stem linking capital straight to outer meridian & core
  boxSafe(g, 24, 80, 20, 25, 113, 21, P.darkIronHighlight, 'iron');

  // --- Tilted Concentric Brass Star-Ring Astrolabe (center 24, 98, 20) ---
  // Outer meridian vertical ring (radius 13 -> y=84..113)
  drawEvenRingTilted(g, 24, 98, 20, 13, Math.PI * 0.5, 0.0, 0.0, P.brass, 'brass', 48);
  // Second tilted ecliptic concentric ring (radius 10)
  drawEvenRingTilted(g, 24, 98, 20, 10, 0.62, 0.45, 0.35, P.brassBright, 'brass', 44);
  // Third orthogonal equatorial ring (radius 10, crisp 3D silhouette from every angle!)
  drawEvenRingTilted(g, 24, 98, 20, 10, -0.58, -0.35, 0.25, P.tarnishedBrassLight, 'brass', 44);
  // Four prominent brass compass-star finials at cardinal points of outer ring
  boxSafe(g, 24, 112, 20, 25, 115, 21, P.brassBright, 'brass');
  boxSafe(g, 10, 98, 20, 11, 99, 21, P.brassBright, 'brass');
  boxSafe(g, 38, 98, 20, 39, 99, 21, P.brassBright, 'brass');
  // Horizontal iron gimbal lock pin connecting cradle arms through star-core
  boxSafe(g, 12, 98, 20, 37, 99, 21, P.darkIronHighlight, 'iron');

  // --- Glowing Cerulean Astral Star-Core (even-aligned emissive_rune + sky glass!) ---
  boxSafe(g, 22, 96, 18, 27, 101, 23, P.ceruleanGlowPure, 'emissive_rune');
  boxSafe(g, 20, 98, 20, 29, 99, 21, P.skyGlass, 'glass');
  boxSafe(g, 24, 94, 20, 25, 103, 21, P.ceruleanGlowCore, 'emissive_rune');
  boxSafe(g, 24, 98, 16, 25, 99, 25, P.skyGlass, 'glass');

  // --- Hanging Indigo Silk Scholar Pennant (+X arm y=64..67, cleanly clear of astrolabe!) ---
  boxSafe(g, 30, 64, 20, 57, 65, 21, P.brass, 'brass');
  stampEven2(g, 58, 64, 20, P.brassBright, 'brass');
  // Diagonal gilded-bronze support scroll beneath pennant crossbar
  drawEvenTube(g, [[30, 52, 20], [38, 60, 20], [44, 64, 20]], P.brassDark, 'brass');

  // Three contrasting bronze mounting rings (6-connected down into pennant top)
  for (const rx of [36, 44, 52]) {
    boxSafe(g, rx, 62, 20, rx + 1, 63, 21, P.brassBright, 'brass');
  }

  // Swallowtail Indigo Silk Scholar Pennant (x=34..55, y=26..61, z=20..21)
  boxSafe(g, 34, 34, 20, 55, 61, 21, P.indigoSilk, 'silk');
  // Vertical fabric ripple fold highlights for rich lighting read
  boxSafe(g, 40, 34, 20, 43, 61, 21, P.indigoSilkDeep, 'silk');
  boxSafe(g, 46, 34, 20, 49, 61, 21, P.indigoSilkLight, 'silk');
  // Swallowtail bottom split prongs (y=24..33)
  boxSafe(g, 34, 24, 20, 41, 33, 21, P.indigoSilk, 'silk');
  boxSafe(g, 48, 24, 20, 55, 33, 21, P.indigoSilk, 'silk');
  boxSafe(g, 34, 28, 20, 43, 33, 21, P.indigoSilk, 'silk');
  boxSafe(g, 46, 28, 20, 55, 33, 21, P.indigoSilk, 'silk');
  // Gold-thread side borders and hem tassels
  boxSafe(g, 34, 24, 20, 35, 61, 21, P.goldThread, 'silk');
  boxSafe(g, 54, 24, 20, 55, 61, 21, P.goldThread, 'silk');
  boxSafe(g, 34, 60, 20, 55, 61, 21, P.goldThread, 'silk');
  boxSafe(g, 34, 22, 20, 37, 23, 21, P.brassBright, 'brass');
  boxSafe(g, 52, 22, 20, 55, 23, 21, P.brassBright, 'brass');

  // Embroidered golden crescent & astral star on both faces (proud on +/-Z)
  stampAcademyBannerMotif(g, P, 22, 23, 44);
  stampAcademyBannerMotif(g, P, 18, 19, 44);

  return finishSignpostProp(id, g, ctx);
}

// ============================================================================
// 6. sgn_adventurer_guild_crossed_blades_post (marches_ironthorn)
//    Stone-socketed dark-oak guild-district corner standard bearing a crimson-
//    and-gold shield plaque framed by crossed steel longswords, iron lantern
//    sconce, and small side flyer pin-box with curled parchment notices.
// ============================================================================
export function buildAdventurerGuildCrossedBladesPost(ctx = {}) {
  const id = 'sgn_adventurer_guild_crossed_blades_post';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'forged_metal',
    'fur', 'glass', 'iron', 'plaster', 'silk', 'stone', 'timber',
  ];
  const g = makeSignpostGrid(74, 118, 42, mats);
  const P = makeSignpostPalettes();

  // --- Stone-Socketed Corner Bollard Plinth (y=0..11, even x=22..49, z=12..35) ---
  boxSafe(g, 22, 0, 12, 49, 1, 35, P.graniteDark, 'stone');
  boxSafe(g, 24, 2, 14, 47, 5, 33, P.graniteXY, 'ashlar');
  boxSafe(g, 26, 6, 16, 45, 9, 31, P.graniteXZ, 'ashlar');
  boxSafe(g, 28, 10, 18, 43, 11, 29, P.darkIron, 'iron');
  // Iron corner anchor shoes & brass bolts
  for (const sx of [24, 46]) {
    for (const sz of [14, 32]) {
      boxSafe(g, sx, 2, sz, sx + 1, 5, sz + 1, P.darkIron, 'iron');
      boxSafe(g, sx, 6, sz, sx + 1, 7, sz + 1, P.brass, 'brass');
    }
  }

  // --- Dark-Oak Guild-District Corner Standard (x=32..39, z=20..27, y=12..101) ---
  boxSafe(g, 32, 12, 20, 39, 99, 27, P.smokedOakXY, 'timber');
  boxSafe(g, 34, 12, 18, 37, 99, 19, P.smokedOakZY, 'timber');
  boxSafe(g, 34, 12, 28, 37, 99, 29, P.smokedOakZY, 'timber');
  // Blackened iron straps & brass studs
  for (const by of [20, 38, 56, 86, 98]) {
    boxSafe(g, 30, by, 18, 41, by + 1, 29, P.darkIron, 'iron');
    boxSafe(g, 32, by, 30, 33, by + 1, 31, P.brass, 'brass');
    boxSafe(g, 38, by, 30, 39, by + 1, 31, P.brass, 'brass');
    boxSafe(g, 32, by, 16, 33, by + 1, 17, P.brass, 'brass');
    boxSafe(g, 38, by, 16, 39, by + 1, 17, P.brass, 'brass');
  }

  // --- Crenellated Iron Finial Cap & Forged Spear-Point Crest (y=100..115) ---
  boxSafe(g, 30, 100, 18, 41, 103, 29, P.darkIronHighlight, 'iron');
  boxSafe(g, 32, 104, 20, 39, 105, 27, P.brassDark, 'brass');
  // Gleaming steel spear-point crest (maxY=115 odd => even occY=116)
  boxSafe(g, 34, 106, 22, 37, 109, 25, P.silverSteel, 'forged_metal');
  boxSafe(g, 34, 110, 22, 37, 113, 25, P.silverBright, 'forged_metal');
  boxSafe(g, 34, 114, 22, 37, 115, 25, P.silverBright, 'forged_metal');

  // --- Iron Backplate Mounting Shield & Blades Cleanly onto Standard (+Z) ---
  boxSafe(g, 28, 62, 28, 43, 87, 29, P.darkIron, 'iron');
  // Rear iron & brass guild rosette medallion (-Z finished 360 silhouette)
  boxSafe(g, 32, 70, 16, 39, 81, 17, P.darkIron, 'iron');
  boxSafe(g, 34, 72, 14, 37, 79, 15, P.crimsonSilk, 'silk');
  boxSafe(g, 34, 74, 14, 37, 77, 15, P.brassBright, 'brass');

  // --- Crossed Steel Longswords Framing the Shield (z=30..31, blades pass behind shield!) ---
  // Sword A: bottom-left hilt -> top-right tip
  drawEvenTube(g, [
    [18, 52, 30], [22, 56, 30], [24, 58, 30],
  ], P.leatherGrip, 'fur');
  boxSafe(g, 16, 50, 30, 19, 53, 31, P.brassBright, 'brass'); // pommel welded to hilt
  // Crossguard A
  drawEvenTube(g, [[20, 62, 30], [24, 58, 30], [28, 54, 30]], P.brass, 'brass');
  // Blade A
  drawEvenTube(g, [
    [24, 60, 30], [28, 64, 30], [32, 68, 30], [36, 72, 30],
    [40, 76, 30], [44, 80, 30], [48, 84, 30], [52, 88, 30], [54, 92, 30],
  ], P.silverSteel, 'forged_metal');
  stampEven2(g, 54, 92, 30, P.silverBright, 'forged_metal');

  // Sword B: bottom-right hilt -> top-left tip
  drawEvenTube(g, [
    [52, 52, 30], [48, 56, 30], [46, 58, 30],
  ], P.leatherGrip, 'fur');
  boxSafe(g, 52, 50, 30, 55, 53, 31, P.brassBright, 'brass'); // pommel welded to hilt
  // Crossguard B
  drawEvenTube(g, [[50, 62, 30], [46, 58, 30], [42, 54, 30]], P.brass, 'brass');
  // Blade B
  drawEvenTube(g, [
    [46, 60, 30], [42, 64, 30], [38, 68, 30], [34, 72, 30],
    [30, 76, 30], [26, 80, 30], [22, 84, 30], [18, 88, 30], [16, 92, 30],
  ], P.silverSteel, 'forged_metal');
  stampEven2(g, 16, 92, 30, P.silverBright, 'forged_metal');

  // --- Proud Beveled Crimson-and-Gold Heater Shield (z=32..35, y=58..87) ---
  // Tapered shield silhouette row-by-row (even-aligned)
  const shieldRows = [
    [84, 87, 26, 45],
    [76, 83, 26, 45],
    [70, 75, 28, 43],
    [64, 69, 30, 41],
    [60, 63, 32, 39],
    [58, 59, 34, 37],
  ];
  for (const [y0, y1, x0, x1] of shieldRows) {
    boxSafe(g, x0, y0, 32, x1, y1, 33, P.brassDark, 'brass');
    boxSafe(g, x0, y0, 34, x1, y1, 35, P.brass, 'brass');
  }
  // Crimson heraldic inner field recessed slightly inside bright gold rim
  boxSafe(g, 28, 76, 34, 43, 85, 35, P.crimsonSilk, 'silk');
  boxSafe(g, 28, 82, 34, 43, 85, 35, P.crimsonBright, 'silk');
  boxSafe(g, 30, 70, 34, 41, 75, 35, P.crimsonSilk, 'silk');
  boxSafe(g, 32, 64, 34, 39, 69, 35, P.crimsonDeep, 'silk');
  boxSafe(g, 34, 60, 34, 37, 63, 35, P.crimsonDeep, 'silk');
  // Bold golden guild compass-sword emblem across crimson shield field
  boxSafe(g, 34, 64, 34, 37, 83, 35, P.brassBright, 'brass');
  boxSafe(g, 30, 76, 34, 41, 79, 35, P.brassBright, 'brass');
  boxSafe(g, 34, 76, 34, 37, 79, 35, P.silverBright, 'forged_metal');

  // --- Right-Flank Iron Lantern Sconce (+X, completely clear of sword tips/hilts!) ---
  drawEvenTube(g, [[40, 80, 22], [50, 82, 22], [60, 82, 22], [62, 80, 22]], P.darkIron, 'iron');
  drawEvenTube(g, [[40, 72, 22], [48, 80, 22]], P.darkIronHighlight, 'iron');
  drawEvenChain(g, 62, 22, 79, 76, P.darkIron, P.darkIronHighlight, 'iron');
  drawStreetLantern(g, 62, 74, 22, {
    coreH: 6,
    half: 2,
    frameCol: P.darkIron,
    frameHi: P.darkIronHighlight,
    frameMat: 'iron',
    accentCol: P.brass,
    accentMat: 'brass',
    glowCol: P.amberGlowCore,
    glassCol: P.amberGlass,
  });

  // --- Left-Flank Side Quest Flyer Pin-Box (-X, y=22..43, cleanly below sword hilt!) ---
  // Connecting iron bracket arm
  boxSafe(g, 24, 28, 22, 31, 35, 25, P.darkIron, 'iron');
  // Timber notice box backing & frame
  boxSafe(g, 8, 24, 20, 25, 41, 27, P.smokedOakXY, 'timber');
  boxSafe(g, 10, 26, 20, 23, 39, 27, P.endgrain, 'endgrain');
  // Small pitched overhanging iron-and-slate rain hood
  boxSafe(g, 6, 40, 18, 27, 41, 29, P.darkIron, 'iron');
  boxSafe(g, 8, 42, 20, 25, 43, 27, P.slatePlaque, 'ashlar');
  // Curled parchment quest flyers pinned on BOTH +Z front and -Z rear faces!
  for (const fz of [28, 18]) {
    boxSafe(g, 10, 32, fz, 15, 39, fz + 1, P.parchment, 'plaster');
    boxSafe(g, 18, 30, fz, 23, 37, fz + 1, P.parchmentAged, 'plaster');
    boxSafe(g, 12, 26, fz, 17, 31, fz + 1, P.parchment, 'plaster');
    // Brass tack pin heads & crimson wax guild seal dot
    boxSafe(g, 12, 38, fz, 13, 39, fz + 1, P.brassBright, 'brass');
    boxSafe(g, 20, 36, fz, 21, 37, fz + 1, P.brassBright, 'brass');
    boxSafe(g, 12, 32, fz, 13, 33, fz + 1, P.crimsonSilk, 'silk');
  }

  return finishSignpostProp(id, g, ctx);
}
