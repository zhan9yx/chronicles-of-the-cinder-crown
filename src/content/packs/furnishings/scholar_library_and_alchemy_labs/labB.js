/**
 * @file src/content/packs/furnishings/scholar_library_and_alchemy_labs/labB.js
 * Arcane academy, natural philosophy museum, and herbalist apothecary centerpieces 4-5
 * of `pack_scholar_library_and_alchemy_labs` (0.025m craft, zero Three.js imports):
 *   4. lab_crystal_specimen_and_fossil_vitrine (~2.20m x 2.10m x 1.00m) [silver_spire_academy]
 *   5. lab_apothecary_mortar_and_drying_table (~2.40m x 1.95m x 1.20m) [concord_emerald_bough]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * 6-connected even-aligned geometry grounded at y === 0 (rawPruned === 0) at LOD0 & LOD1.
 */

import {
  VOXEL_SIZE,
  clearSafeBox,
  drawBeam,
  drawCap,
  drawEllipsoid,
  drawEvenTube,
  drawFlask,
  fillBox,
  finishLab,
  makeLabGrid,
  makeLabPalettes,
  setSafe,
} from './labA.js';

/**
 * 4. `lab_crystal_specimen_and_fossil_vitrine` (2.20m x 2.10m x 1.00m)
 * Walnut-and-glass natural philosophy museum display vitrine exhibiting a glowing
 * amethyst cavern cluster (emissive_rune), coiled golden ammonite fossil, brass
 * quadrant compass, and preserved obsidian scale (canonical 'scale' material).
 * Occupied bounds: x = 4..91 (88 vox = 2.20m), y = 0..83 (84 vox = 2.10m), z = 4..43 (40 vox = 1.00m).
 */
export function buildCrystalSpecimenAndFossilVitrine(ctx = {}) {
  const id = 'lab_crystal_specimen_and_fossil_vitrine';
  const g = makeLabGrid(96, 92, 48, [
    'stone', 'ashlar', 'timber', 'endgrain', 'brass', 'iron',
    'plaster', 'fur', 'scale', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeLabPalettes();

  // 1. Grounded slate plinth leveling base (x = 4..91, y = 0..2, z = 4..43 -> exact 2.20 x 1.00m!)
  fillBox(g, 4, 0, 4, 91, 2, 43, P.slateXZ, 'stone');

  // 2. Walnut lower museum catalog cabinet (x = 5..90, y = 3..29, z = 5..41)
  fillBox(g, 5, 3, 5, 90, 29, 41, (x, y, z) => (
    x <= 6 || x >= 89 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');
  // Molded waist deck countertop ledge (y = 28..30, z = 4..43)
  fillBox(g, 4, 28, 4, 91, 30, 43, P.walnutXZ, 'timber');
  fillBox(g, 4, 29, 43, 91, 30, 43, P.brassDark, 'brass');
  fillBox(g, 4, 29, 4, 91, 30, 4, P.brassDark, 'brass');

  // Six front museum catalog drawers (2 rows x 3 columns) with framed brass index cards & pulls
  const drawerCols = [9, 36, 63];
  const drawerRows = [6, 17];
  for (const ry of drawerRows) {
    for (const dx of drawerCols) {
      fillBox(g, dx, ry, 41, dx + 22, ry + 8, 42, P.walnutTrim, 'timber');
      fillBox(g, dx + 1, ry + 1, 42, dx + 21, ry + 7, 42, P.walnutXY, 'timber');
      // Brass label frame holding cream catalog card
      fillBox(g, dx + 7, ry + 4, 42, dx + 15, ry + 6, 43, P.brassBright, 'brass');
      fillBox(g, dx + 8, ry + 5, 43, dx + 14, ry + 5, 43, P.labelCream, 'plaster');
      // Small lower brass pull knob & iron keyhole escutcheon
      fillBox(g, dx + 10, ry + 2, 42, dx + 12, ry + 3, 43, P.brass, 'brass');
      setSafe(g, dx + 19, ry + 4, 42, P.ironDark, 'iron');
    }
  }
  // Decorative side raised walnut panels with brass corner rosettes on both ends (x = 4 & 91)
  for (const sx of [4, 91]) {
    fillBox(g, sx, 7, 10, sx, 24, 36, P.brassDark, 'brass');
    fillBox(g, sx, 9, 12, sx, 22, 34, P.walnutZY, 'timber');
    fillBox(g, sx, 14, 21, sx, 17, 25, P.brassBright, 'brass');
  }

  // Velvet-slate baize display floor deck inside vitrine (y = 30)
  fillBox(g, 8, 30, 8, 87, 30, 38, P.vitrineBaize, 'plaster');

  // 3. Upper walnut & glass museum vitrine superstructure (y = 31..83 -> exact 2.10m!)
  // Solid walnut back display wall lined with rich dark museum backing board (z = 5..8)
  fillBox(g, 5, 31, 5, 90, 77, 7, P.walnutXY, 'timber');
  // Carved walnut back-panel stiles, rails & brass corner straps for rich BACK 3/4 joinery
  for (const sx of [5, 32, 60, 87]) {
    fillBox(g, sx, 3, 5, sx + 3, 77, 5, P.walnutTrim, 'timber');
  }
  for (const ry of [18, 42, 64, 75]) {
    fillBox(g, 5, ry, 5, 90, ry + 2, 5, P.walnutTrim, 'timber');
  }
  for (const [bx, by] of [[6, 5], [86, 5], [6, 73], [86, 73]]) {
    fillBox(g, bx, by, 5, bx + 2, by + 2, 5, P.brassDark, 'brass');
  }
  // Deep charcoal-plum backing board so crystal, gold ammonite & obsidian scale pop through glass
  fillBox(g, 8, 31, 8, 87, 75, 8, () => 0x1e1922, 'plaster');
  // Subtle recessed cream-brass exhibit banner headers across back wall top
  for (const bx of [13, 40, 67]) {
    fillBox(g, bx, 69, 9, bx + 15, 73, 9, P.brassDark, 'brass');
    fillBox(g, bx + 1, 70, 9, bx + 14, 72, 9, P.labelCream, 'plaster');
  }

  // Heavy walnut corner posts (4x4) with gleaming brass capital & base collars
  for (const [px, pz] of [[5, 5], [87, 5], [5, 37], [87, 37]]) {
    fillBox(g, px, 31, pz, px + 3, 77, pz + 3, P.walnutZY, 'timber');
    fillBox(g, px, 31, pz, px + 3, 33, pz + 3, P.brass, 'brass');
    fillBox(g, px, 74, pz, px + 3, 77, pz + 3, P.brassBright, 'brass');
  }
  // Slender interior brass-clad vertical bay mullions dividing vitrine into 3 bays (x = 33..34, 61..62)
  for (const mx of [33, 61]) {
    fillBox(g, mx, 31, 38, mx + 1, 76, 39, P.walnutXY, 'timber');
    fillBox(g, mx, 31, 39, mx + 1, 76, 40, P.brass, 'brass');
    // Subtle lower shelf bracket rail tie back to wall
    fillBox(g, mx, 31, 8, mx + 1, 32, 38, P.brassDark, 'brass');
  }

  // Molded overhanging walnut cornice crown + skylight cap + central engraved brass crest (y = 77..83)
  fillBox(g, 4, 76, 4, 91, 78, 42, P.walnutXZ, 'timber');
  fillBox(g, 4, 78, 41, 91, 78, 42, P.brassBright, 'brass');
  fillBox(g, 5, 79, 5, 90, 80, 41, P.walnutTrim, 'timber');
  // Recessed skylight glass roof window in crown cap (clear lighting lookdown!)
  clearSafeBox(g, 11, 77, 12, 84, 80, 35);
  fillBox(g, 11, 79, 12, 84, 79, 35, P.glassClear, 'glass');
  fillBox(g, 33, 77, 11, 34, 80, 36, P.walnutZY, 'timber');
  fillBox(g, 61, 77, 11, 62, 80, 36, P.walnutZY, 'timber');
  // Central brass museum crest pediment & corner acroteria finials peaking cleanly at y = 83
  fillBox(g, 36, 80, 36, 59, 82, 41, P.walnutXY, 'timber');
  fillBox(g, 38, 81, 41, 57, 82, 42, P.brassBright, 'brass');
  fillBox(g, 46, 82, 39, 49, 83, 41, P.brassBright, 'brass');
  for (const fx of [5, 87]) {
    fillBox(g, fx + 1, 81, 38, fx + 2, 83, 39, P.brassBright, 'brass');
    fillBox(g, fx + 1, 81, 6, fx + 2, 83, 7, P.brassBright, 'brass');
  }
  // Hidden warm gallery down-light strips along inside front cornice underside
  for (const lx of [16, 44, 72]) {
    fillBox(g, lx, 75, 22, lx + 7, 75, 24, P.brassDark, 'brass');
    fillBox(g, lx + 1, 75, 23, lx + 6, 75, 23, P.flameCore, 'emissive_rune');
  }

  // 4. LEFT EXHIBITION BAY (x = 9..32): GLOWING AMETHYST CAVERN CLUSTER!
  // Carved dark-limestone geode matrix pedestal on endgrain museum block
  fillBox(g, 11, 31, 14, 30, 34, 31, P.endgrainDark, 'endgrain');
  fillBox(g, 12, 34, 15, 29, 35, 30, P.brassDark, 'brass');
  drawEllipsoid(g, 20.5, 39, 22, 8.2, 5.2, 7.0, P.graniteXY, 'ashlar');
  fillBox(g, 13, 35, 16, 28, 39, 29, P.slateXY, 'stone');
  // Dramatic angled radiating amethyst quartz prism crystals (glaze bases + emissive_rune cores!)
  const shards = [
    { p0: [20, 39, 22], p1: [20, 62, 21], r0: 2.8, r1: 0.9, core: true },
    { p0: [17, 39, 23], p1: [12, 55, 25], r0: 2.2, r1: 0.75, core: false },
    { p0: [24, 39, 21], p1: [29, 53, 18], r0: 2.2, r1: 0.8, core: false },
    { p0: [19, 39, 19], p1: [16, 51, 14], r0: 1.9, r1: 0.7, core: true },
    { p0: [23, 39, 25], p1: [27, 49, 29], r0: 1.9, r1: 0.7, core: false },
    { p0: [21, 39, 24], p1: [19, 57, 27], r0: 1.8, r1: 0.65, core: true },
  ];
  for (const sh of shards) {
    drawBeam(g, sh.p0, sh.p1, sh.r0, sh.r1, (x, y, z, t) => {
      if (t < 0.25) return P.glazeAmethystDark(x, y, z);
      if (t < 0.55) return sh.core ? P.amethystGlow(x, y, z) : P.glazeAmethystMid(x, y, z);
      return t > 0.82 ? P.amethystCore(x, y, z) : P.amethystGlow(x, y, z);
    }, 'emissive_rune');
    // Glazed deep violet base collar grounding shard into rock matrix
    drawEllipsoid(g, sh.p0[0], sh.p0[1] + 1, sh.p0[2], sh.r0 + 0.6, 2.2, sh.r0 + 0.6, P.glazeAmethystDark, 'glaze');
  }
  // Small front engraved brass placard card
  fillBox(g, 16, 31, 32, 25, 33, 33, P.brassBright, 'brass');
  fillBox(g, 17, 32, 33, 24, 32, 33, P.labelCream, 'plaster');

  // 5. CENTER EXHIBITION BAY (x = 35..60): COILED GOLDEN AMMONITE FOSSIL & BRASS QUADRANT!
  // Stepped museum wooden riser plinth + wrought-iron specimen easel cradle
  fillBox(g, 37, 31, 13, 58, 35, 29, P.endgrainDark, 'endgrain');
  fillBox(g, 38, 35, 14, 57, 36, 28, P.brass, 'brass');
  // Thick carved dark-slate fossil slab matrix angled upright so rich gold spiral pops clearly
  drawEllipsoid(g, 47.5, 53, 20, 9.6, 10.2, 3.0, P.slateXY, 'ashlar');
  // Solid iron dual-prong vertical easel legs supporting fossil slab cleanly from riser y = 36
  for (const lx of [43, 52]) {
    drawBeam(g, [lx, 36, 22], [lx, 46, 20], 1.1, 1.0, P.iron, 'iron');
    fillBox(g, lx - 1, 36, 17, lx + 1, 38, 25, P.ironDark, 'iron');
  }
  // Rear iron brace leg holding easel firmly upright
  drawBeam(g, [47.5, 36, 15], [47.5, 52, 18], 1.1, 1.0, P.iron, 'iron');

  // Authentic logarithmic coiled GOLDEN AMMONITE FOSSIL carved proud with sharp dark/gold ribs!
  for (let i = 0; i <= 116; i += 1) {
    const t = i / 116;
    const ang = t * Math.PI * 4.5;
    const rad = 1.0 + t * 7.1;
    const thick = 0.8 + t * 1.7;
    const sx = 47.5 + Math.cos(ang) * rad;
    const sy = 53 + Math.sin(ang) * rad;
    const isRib = (i % 5 === 0);
    const isGroove = (i % 5 === 2);
    drawEllipsoid(
      g,
      sx,
      sy,
      23,
      thick,
      thick,
      isRib ? 1.65 : 1.05,
      isRib ? 0xf2c238 : (isGroove ? 0x7c4e12 : 0xd49622),
      'brass'
    );
  }
  // Tiny brass specimen nameplate on front of center riser
  fillBox(g, 43, 31, 30, 52, 33, 31, P.brassBright, 'brass');
  fillBox(g, 44, 32, 31, 51, 32, 31, P.labelCream, 'plaster');

  // Bold Brass maritime / astronomical QUADRANT COMPASS resting proud on front-center stand
  const qX = 48;
  const qZ = 33;
  fillBox(g, qX - 3, 31, qZ - 2, qX + 3, 33, qZ + 2, P.walnutXZ, 'timber');
  fillBox(g, qX - 1, 33, qZ - 1, qX + 1, 39, qZ + 1, P.brassDark, 'brass');
  for (let i = 0; i <= 28; i += 1) {
    const a = (i / 28) * (Math.PI * 0.5);
    const ax = Math.round(qX - 4 + Math.cos(a) * 8.0);
    const ay = Math.round(37 + Math.sin(a) * 8.0);
    fillBox(g, ax, ay, qZ, ax + 1, ay + 1, qZ + 1, 0xf2c84c, 'brass');
  }
  fillBox(g, qX - 4, 37, qZ, qX + 5, 38, qZ + 1, P.brass, 'brass');
  fillBox(g, qX - 4, 37, qZ, qX - 3, 46, qZ + 1, P.brass, 'brass');
  drawBeam(g, [qX - 4, 38, qZ + 1], [qX + 3, 44, qZ + 1], 0.75, 0.65, P.iron, 'iron');

  // 6. RIGHT EXHIBITION BAY (x = 63..86): PRESERVED OBSIDIAN SCALE on velvet cushion!
  // Raised burgundy-leather upholstered specimen pedestal stand
  fillBox(g, 65, 31, 14, 84, 35, 30, P.endgrainDark, 'endgrain');
  fillBox(g, 66, 35, 15, 83, 38, 29, P.leatherBurgundy, 'fur');
  fillBox(g, 66, 35, 29, 83, 36, 29, P.brassBright, 'brass');
  // Wrought-iron curved cradle prongs supporting upright shield-shaped obsidian scale
  for (const px of [71, 78]) {
    drawBeam(g, [px, 38, 22], [px, 44, 21], 1.0, 0.9, P.brass, 'brass');
  }
  drawBeam(g, [74.5, 38, 17], [74.5, 51, 19], 1.0, 0.9, P.brassDark, 'brass');

  // Sculpted shield-shaped giant PRESERVED OBSIDIAN SCALE with crisp iridescent sapphire-silver rim!
  for (let y = 41; y <= 65; y += 1) {
    const t = (y - 41) / 24;
    const hw = Math.max(0.8, (t < 0.35 ? 2.4 + (t / 0.35) * 6.2 : 8.6 * Math.pow(1 - (t - 0.35) / 0.65, 0.72)));
    const ir = Math.round(hw);
    const zCurve = Math.round(21 + Math.sin(t * Math.PI) * 1.8);
    for (let dx = -ir; dx <= ir; dx += 1) {
      const isEdge = Math.abs(dx) >= ir - 1;
      const isRidge = Math.abs(dx) <= 1;
      const thickness = isRidge ? 2 : 1;
      for (let dz = 0; dz < thickness; dz += 1) {
        setSafe(g, 74.5 + dx, y, zCurve + dz, isEdge ? 0x7090dc : P.obsidianScale, 'scale');
      }
    }
    // Crisp iridescent sapphire-silver dorsal keel shimmer
    setSafe(g, 74, y, zCurve + 2, 0x88acec, 'scale');
    if (y % 4 === 0 && ir >= 3) {
      setSafe(g, 74 - Math.round(ir * 0.5), y, zCurve + 1, 0x526aa8, 'scale');
      setSafe(g, 75 + Math.round(ir * 0.5), y, zCurve + 1, 0x526aa8, 'scale');
    }
  }
  // Small glazed cobalt sample phial & specimen placard at right bay foreground
  drawFlask(g, 81, 31, 33, 2.2, 6, 2, P.glazeCobalt, 'glaze', P.cork);
  fillBox(g, 68, 31, 32, 76, 33, 33, P.brassBright, 'brass');
  fillBox(g, 69, 32, 33, 75, 32, 33, P.labelCream, 'plaster');

  // 7. Crystal-clear museum PLATE GLASS panes enclosing all 3 bays & ends (1 vox thick!)
  // Kept >= 4 vox in front of specimens so CPU translucent pass (opacity 0.48) showcases every item!
  fillBox(g, 9, 31, 39, 32, 75, 39, P.glassClear, 'glass');
  fillBox(g, 35, 31, 39, 60, 75, 39, P.glassClear, 'glass');
  fillBox(g, 63, 31, 39, 86, 75, 39, P.glassClear, 'glass');
  // Left & right end glazing panels
  fillBox(g, 6, 31, 9, 6, 75, 36, P.glassClear, 'glass');
  fillBox(g, 89, 31, 9, 89, 75, 36, P.glassClear, 'glass');

  return finishLab(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 5. `lab_apothecary_mortar_and_drying_table` (2.40m x 1.95m x 1.20m)
 * Heavy oak herbalist prep bench with carved granite mortar and pestle, brass
 * apothecary balance scale, tiered spice-bottle riser, overhead gantry beam
 * hanging dried sage, lavender, rosehip & chamomile bundles, and a glowing amber
 * tonic jar (emissive_rune).
 * Occupied bounds: x = 4..99 (96 vox = 2.40m), y = 0..77 (78 vox = 1.95m), z = 4..51 (48 vox = 1.20m).
 */
export function buildApothecaryMortarAndDryingTable(ctx = {}) {
  const id = 'lab_apothecary_mortar_and_drying_table';
  const g = makeLabGrid(104, 86, 56, [
    'ashlar', 'timber', 'endgrain', 'brass', 'iron', 'plaster',
    'silk', 'fabric', 'foliage', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeLabPalettes();

  // 1. Grounded slate leveling feet & heavy notched oak trestle base (y = 0..32)
  for (const lx of [6, 91]) {
    for (const lz of [6, 43]) {
      fillBox(g, lx, 0, lz, lx + 6, 1, lz + 6, P.slateXZ, 'ashlar');
      fillBox(g, lx, 2, lz, lx + 6, 4, lz + 6, P.ironDark, 'iron');
      fillBox(g, lx + 1, 5, lz + 1, lx + 5, 32, lz + 5, P.darkOakZY, 'timber');
    }
    // Side trestle cross-runners connecting front & rear posts
    fillBox(g, lx + 1, 8, 9, lx + 5, 11, 45, P.walnutZY, 'timber');
    fillBox(g, lx + 1, 25, 9, lx + 5, 29, 45, P.walnutZY, 'timber');
  }
  // Sturdy lower oak storage shelf (x = 8..95, y = 10..12, z = 9..44)
  fillBox(g, 8, 10, 9, 95, 12, 44, P.oakXZ, 'timber');
  fillBox(g, 8, 12, 44, 95, 12, 44, P.endgrainDark, 'endgrain');

  // Lower shelf herbalist storage: woven burlap root sacks & glazed stoneware crocks!
  function drawRootSack(sx, sz, rx, ry, rz) {
    drawEllipsoid(g, sx, 13 + ry * 0.85, sz, rx, ry, rz, P.burlap, 'fabric');
    fillBox(g, sx - 2, 13 + ry * 1.6, sz - 2, sx + 2, 13 + ry * 1.9, sz + 2, P.burlapDark, 'fabric');
    fillBox(g, sx - 2, 13 + ry * 1.5, sz - 2, sx + 2, 13 + ry * 1.6, sz + 2, P.twine, 'silk');
    // Dried green sage sprigs poking out of open sack collar
    fillBox(g, sx - 1, 13 + ry * 1.9, sz - 1, sx + 1, 13 + ry * 2.2, sz + 1, P.sageLeaf, 'foliage');
  }
  drawRootSack(22, 27, 6.2, 5.2, 5.8);
  drawRootSack(36, 25, 5.4, 4.8, 5.2);
  // Heavy glazed stoneware root crocks seated solidly on y = 13
  drawFlask(g, 60, 13, 27, 4.6, 10, 3, P.stoneware, 'glaze', P.cork);
  drawFlask(g, 74, 13, 26, 4.2, 9, 3, P.glazeCeladon, 'glaze', P.cork);
  fillBox(g, 82, 13, 22, 88, 22, 30, P.glazeAmber, 'glaze');
  fillBox(g, 83, 23, 23, 87, 24, 29, P.cork, 'endgrain');

  // 2. Heavy oak butcher-block prep tabletop (x = 4..99, y = 33..36, z = 4..51 -> exact 2.40 x 1.20m!)
  fillBox(g, 4, 33, 4, 99, 36, 51, P.oakXZ, 'timber');
  fillBox(g, 4, 33, 51, 99, 36, 51, P.endgrain, 'endgrain');
  fillBox(g, 4, 33, 4, 99, 36, 4, P.endgrainDark, 'endgrain');
  // Under-bench apron drawers with brass knobs (front +Z elevation)
  fillBox(g, 12, 24, 44, 91, 32, 48, P.darkOakXY, 'timber');
  for (const dx of [16, 42, 68]) {
    fillBox(g, dx, 25, 48, dx + 19, 31, 49, P.oakXY, 'timber');
    fillBox(g, dx + 7, 27, 49, dx + 12, 29, 50, P.brassBright, 'brass');
  }
  // Iron strap corner guards clasping the heavy tabletop
  for (const [cx, cz] of [[4, 4], [96, 4], [4, 48], [96, 48]]) {
    fillBox(g, cx, 33, cz, cx + 3, 36, cz + 3, P.iron, 'iron');
  }

  // 3. Overhead heavy timber drying gantry & hanging dried herb bundles (y = 37..77 -> exact 1.95m!)
  for (const gx of [6, 92]) {
    // Rear upright oak gantry posts seated into tabletop & lower trestle posts
    fillBox(g, gx, 37, 8, gx + 5, 73, 13, P.walnutZY, 'timber');
    // Iron clamping collar brackets locking posts solidly to tabletop
    fillBox(g, gx - 1, 37, 7, gx + 6, 40, 14, P.iron, 'iron');
    // Diagonal curved oak knee braces supporting overhead crossbeam
    const dir = gx < 50 ? 1 : -1;
    drawBeam(g, [gx + 2.5, 58, 10.5], [gx + 2.5 + dir * 13, 71, 10.5], 1.5, 1.4, P.darkOakXY, 'timber');
    // Decorative brass rain-cap finial peaking cleanly at y = 77 (exact 1.95m!)
    fillBox(g, gx + 1, 74, 9, gx + 4, 75, 12, P.brassDark, 'brass');
    fillBox(g, gx + 2, 76, 10, gx + 3, 77, 11, P.brassBright, 'brass');
  }
  // Massive overhead oak drying crossbeam + forward hanging iron bar proud over tabletop!
  fillBox(g, 4, 70, 7, 99, 74, 14, P.walnutXY, 'timber');
  fillBox(g, 4, 73, 6, 99, 74, 15, P.darkOakXZ, 'timber');
  fillBox(g, 4, 71, 14, 99, 72, 14, P.brassDark, 'brass');
  // Forward projecting forged-iron herb rack bar anchored solidly at ends & center (z = 21..22)
  for (const hx of [8, 51, 94]) {
    fillBox(g, hx - 1, 68, 13, hx + 1, 70, 22, P.iron, 'iron');
  }
  fillBox(g, 7, 68, 20, 95, 69, 22, P.ironDark, 'iron');

  // Seven lush hanging dried sage, lavender, chamomile & rosehip bundles (6-connected cords!)
  const bundles = [
    { x: 16, len: 14, kind: 'sage' },
    { x: 28, len: 16, kind: 'lavender' },
    { x: 40, len: 13, kind: 'chamomile' },
    { x: 52, len: 16, kind: 'sage' },
    { x: 64, len: 14, kind: 'rose' },
    { x: 76, len: 16, kind: 'lavender' },
    { x: 87, len: 13, kind: 'sage' },
  ];
  for (const b of bundles) {
    // 2-vox thick twine hanging cord welded solidly into iron bar at y = 68..69 (zero LOD1 pruning!)
    fillBox(g, b.x, 68 - b.len + 7, 20, b.x + 1, 69, 21, P.twine, 'silk');
    // Linen wrap cuff tying inverted herb stems cleanly together
    fillBox(g, b.x - 1, 68 - b.len + 5, 19, b.x + 2, 68 - b.len + 7, 22, P.linenWrap, 'fabric');
    const midY = 68 - b.len + 2;
    const tipCol = b.kind === 'sage' ? P.sageDark : (b.kind === 'lavender' ? P.lavenderDark : (b.kind === 'chamomile' ? P.chamomileGold : P.driedRose));
    const tipMat = b.kind === 'sage' ? 'foliage' : 'silk';
    if (b.kind === 'sage') {
      drawEllipsoid(g, b.x + 0.5, midY, 20.5, 3.2, 4.4, 2.9, (x, y, z) => (
        ((x + y + z) & 1) === 0 ? P.sageLeaf(x, y, z) : P.sageDark(x, y, z)
      ), 'foliage');
    } else if (b.kind === 'lavender') {
      fillBox(g, b.x - 1, midY + 1, 19, b.x + 2, midY + 4, 22, P.stemDry, 'foliage');
      drawEllipsoid(g, b.x + 0.5, midY - 1, 20.5, 3.0, 4.0, 2.8, (x, y, z) => (
        ((x + y) & 1) === 0 ? P.lavender(x, y, z) : P.lavenderDark(x, y, z)
      ), 'silk');
    } else if (b.kind === 'chamomile') {
      fillBox(g, b.x - 1, midY + 1, 19, b.x + 2, midY + 4, 22, P.stemDry, 'foliage');
      drawEllipsoid(g, b.x + 0.5, midY - 1, 20.5, 2.9, 3.6, 2.7, P.chamomileGold, 'silk');
    } else {
      fillBox(g, b.x - 1, midY + 1, 19, b.x + 2, midY + 4, 22, P.sageDark, 'foliage');
      drawEllipsoid(g, b.x + 0.5, midY - 1, 20.5, 2.9, 3.6, 2.7, P.driedRose, 'silk');
    }
    // Delicate hanging dried blossom tip taper
    fillBox(g, b.x, midY - 5, 20, b.x + 1, midY - 4, 21, tipCol, tipMat);
  }

  // 4. Tiered oak spice-bottle riser packed with glazed ceramic & glass spice bottles (x = 31..72, z = 11..23)
  fillBox(g, 31, 37, 11, 72, 40, 23, P.walnutXZ, 'timber');
  fillBox(g, 31, 41, 11, 72, 45, 19, P.darkOakXZ, 'timber');
  fillBox(g, 31, 46, 11, 72, 50, 15, P.walnutXZ, 'timber');
  // Rear framed paneling & brass straps so BACK 3/4 view reads as joined apothecary woodwork
  for (const sx of [31, 51, 70]) {
    fillBox(g, sx, 37, 11, sx + 2, 50, 11, P.walnutTrim, 'timber');
  }
  fillBox(g, 31, 41, 11, 72, 41, 11, P.brassDark, 'brass');
  fillBox(g, 31, 49, 11, 72, 49, 11, P.brassDark, 'brass');
  // Front-row spice jars seated on y = 41
  const frontJars = [
    [35, P.glazeAmber, 'glaze', 5], [42, P.glassGreenTint, 'glass', 6],
    [49, P.glazeCobalt, 'glaze', 5], [56, P.glazeCrimson, 'glaze', 6],
    [63, P.glazeCream, 'glaze', 5], [69, P.glassAmberTint, 'glass', 5],
  ];
  for (const [jx, col, mat, h] of frontJars) {
    fillBox(g, jx - 2, 41, 20, jx + 1, 41 + h - 1, 22, col, mat);
    fillBox(g, jx - 1, 41 + h, 20, jx, 41 + h + 1, 22, P.cork, 'endgrain');
    fillBox(g, jx - 1, 42, 22, jx + 1, 44, 22, P.labelCream, 'plaster');
  }
  // Mid-row spice bottles seated on y = 46
  const midJars = [
    [37, P.glazePlum, 'glaze', 6], [46, P.glazeTeal, 'glaze', 5],
    [55, P.glazeCeladon, 'glaze', 6], [65, P.glazeAmber, 'glaze', 5],
  ];
  for (const [jx, col, mat, h] of midJars) {
    fillBox(g, jx - 2, 46, 16, jx + 1, 46 + h - 1, 18, col, mat);
    fillBox(g, jx - 1, 46 + h, 16, jx, 46 + h + 1, 18, P.cork, 'endgrain');
  }
  // Top-row tall glass vials seated on y = 51
  for (const [jx, col, h] of [[41, P.glassBlueTint, 7], [51, P.glazeEmerald, 6], [61, P.glassVioletTint, 7]]) {
    fillBox(g, jx - 1, 51, 12, jx + 1, 51 + h - 1, 14, col, jx === 51 ? 'glaze' : 'glass');
    fillBox(g, jx - 1, 51 + h, 12, jx + 1, 51 + h, 14, P.cork, 'endgrain');
  }

  // 5. Left Hero — Carved GRANITE MORTAR & PESTLE (cx = 21, cz = 35, y = 37..47)
  const mX = 21;
  const mZ = 35;
  drawCap(g, mX, 37, mZ, 6.2, P.graniteXZ, 'ashlar');
  for (let y = 38; y <= 44; y += 1) {
    const t = (y - 38) / 6;
    const r = 5.4 + t * 2.2;
    drawCap(g, mX, y, mZ, r, y === 44 ? P.graniteLight : P.graniteXY, 'ashlar');
  }
  // Hollow mortar bowl cavity filled partway with freshly crushed green herbs!
  for (let y = 41; y <= 44; y += 1) {
    drawCap(g, mX, y, mZ, 4.4, y <= 42 ? P.herbCrushed : P.graniteXZ, y <= 42 ? 'foliage' : 'ashlar');
  }
  clearSafeBox(g, mX - 3, 43, mZ - 3, mX + 3, 44, mZ + 3);
  // Thick carved stone pestle angled diagonally inside mortar bowl resting on rim
  drawBeam(g, [mX - 1, 41, mZ], [mX + 6, 49, mZ - 2], 1.5, 1.3, P.graniteLight, 'ashlar');
  // Small glowing emerald reagent phial beside the mortar
  drawFlask(g, 11, 37, 32, 2.2, 5, 2, P.spiritEmerald, 'emissive_rune', P.cork);

  // 6. Center Herb Cutting Board, Fresh Sprigs & Forged-Iron Mezzaluna Blade (x = 34..50, z = 32..46)
  fillBox(g, 34, 37, 33, 50, 38, 46, P.endgrain, 'endgrain');
  fillBox(g, 48, 37, 38, 53, 38, 41, P.endgrainDark, 'endgrain'); // board paddle handle
  // Fresh sage & herb clippings piled on board
  drawEllipsoid(g, 40, 39, 39, 4.2, 1.4, 3.6, P.herbFresh, 'foliage');
  drawEllipsoid(g, 44, 39, 42, 2.4, 1.2, 2.2, P.lavender, 'silk');
  // Curved forged-iron crescent mezzaluna knife planted beside herbs
  drawEvenTube(g, [[37, 39, 44], [41, 39, 44], [45, 39, 44]], P.iron, 'iron');
  fillBox(g, 36, 39, 43, 37, 43, 44, P.walnutTrim, 'timber');
  fillBox(g, 45, 39, 43, 46, 43, 44, P.walnutTrim, 'timber');

  // 7. Right-Center Hero — BRASS APOTHECARY BALANCE SCALE (cx = 65, cz = 36, y = 37..56)
  const scX = 65;
  const scZ = 36;
  fillBox(g, scX - 5, 37, scZ - 4, scX + 5, 39, scZ + 4, P.walnutXZ, 'timber');
  fillBox(g, scX - 2, 37, scZ + 4, scX + 2, 38, scZ + 4, P.brassBright, 'brass');
  fillBox(g, scX - 1, 40, scZ - 1, scX, 54, scZ, P.brass, 'brass');
  fillBox(g, scX - 1, 55, scZ - 1, scX, 56, scZ, P.brassBright, 'brass');
  // Even-aligned horizontal balance crossbar
  fillBox(g, scX - 9, 53, scZ - 1, scX + 9, 54, scZ, P.brassBright, 'brass');
  // Left & right hanging 2-vox suspension rods holding circular brass weighing pans
  for (const dir of [-1, 1]) {
    const px = scX + dir * 8;
    fillBox(g, px, 45, scZ - 1, px + (dir > 0 ? 1 : 0), 53, scZ, P.brass, 'brass');
    drawCap(g, px, 44, scZ, 3.2, P.brassDark, 'brass');
    drawCap(g, px, 45, scZ, 2.8, P.brassBright, 'brass');
  }
  // Tiny herb mound on left pan & brass calibration weights on right pan
  drawEllipsoid(g, scX - 8, 46, scZ, 1.8, 1.1, 1.8, P.herbCrushed, 'foliage');
  fillBox(g, scX + 7, 46, scZ - 1, scX + 9, 48, scZ + 1, P.brassDark, 'brass');

  // 8. Right Hero — GLOWING AMBER TONIC JAR (emissive_rune, cx = 86, cz = 33, y = 37..55!)
  const tX = 86;
  const tZ = 33;
  // Brass pedestal ring collar cradling the glowing tonic jar
  drawCap(g, tX, 37, tZ, 6.2, P.brassDark, 'brass');
  drawCap(g, tX, 38, tZ, 5.8, P.brass, 'brass');
  // Radiant golden-amber luminescent elixir core (thick 3D glowing volume surviving LOD1!)
  drawEllipsoid(g, tX, 44.5, tZ, 4.6, 5.9, 4.6, (x, y, z) => (
    y >= 43 && y <= 48 && Math.hypot(x - tX, z - tZ) <= 3.0 ? P.tonicCore(x, y, z) : P.tonicAmber(x, y, z)
  ), 'emissive_rune');
  // Translucent faceted glass apothecary jar jacket wrapping the glowing elixir
  for (let y = 39; y <= 51; y += 1) {
    const r = y >= 49 ? 5.6 - (y - 48) * 0.6 : 5.6;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.25 && d >= r - 0.85) {
          setSafe(g, tX + dx, y, tZ + dz, P.glassAmberTint, 'glass');
        }
      }
    }
  }
  // Parchment apothecary front label tied cleanly around lower front of jar
  fillBox(g, tX - 3, 41, tZ + 5, tX + 3, 44, tZ + 6, P.labelCream, 'plaster');
  fillBox(g, tX - 2, 42, tZ + 6, tX + 2, 42, tZ + 6, P.driedRose, 'silk');
  // Heavy flanged brass cap collar, wide cork stopper & wax seal crown
  drawCap(g, tX, 51, tZ, 4.4, P.brassBright, 'brass');
  drawCap(g, tX, 52, tZ, 3.0, P.cork, 'endgrain');
  drawCap(g, tX, 53, tZ, 2.8, P.cork, 'endgrain');
  fillBox(g, tX - 2, 54, tZ - 2, tX + 2, 55, tZ + 2, P.waxSealRed, 'silk');

  return finishLab(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const ARCANE_LAB_B_BUILDERS = Object.freeze({
  lab_crystal_specimen_and_fossil_vitrine: buildCrystalSpecimenAndFossilVitrine,
  lab_apothecary_mortar_and_drying_table: buildApothecaryMortarAndDryingTable,
});
