/**
 * @file src/content/packs/props_civic/arcane_and_artisan_workbenches/workbenchesB.js
 * Hero interactive crafting workbenches 4-5 for `pack_arcane_and_artisan_workbenches`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   4. wkb_greyharbor_cartographer_drafting_desk (2.10 x 1.55 x 1.25m) [kingdom_greyharbor_south]
 *   5. wkb_emeraldbough_bowyer_fletching_bench   (2.20 x 1.50 x 1.15m) [concord_emerald_bough]
 *
 * All extreme coordinates align to [even, odd] voxel pairs so step=2 LOD1 downsampling
 * preserves exact grounding (minY === 0), zero pruned voxels, and <= 2% bounds drift.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  finishWorkbenchProp,
  hash3,
  lerp,
  makeWorkbenchGrid,
  makeWorkbenchPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

// ============================================================================
// 4. wkb_greyharbor_cartographer_drafting_desk (2.10 x 1.55 x 1.25m, vs = 0.025m)
//    Occupied bounds: x = 4..87 (84), y = 0..61 (62), z = 4..53 (50)
// ============================================================================
export function buildGreyharborCartographerDraftingDesk(ctx = {}) {
  const id = 'wkb_greyharbor_cartographer_drafting_desk';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
    'glass', 'glaze', 'plaster', 'silk', 'timber',
  ];
  const g = makeWorkbenchGrid(92, 66, 58, mats);
  const P = makeWorkbenchPalettes();

  // --- Four fluted mahogany pedestal legs with brass sabots grounded at y = 0..1 ---
  const legs = [
    [6, 6], [80, 6], [6, 46], [80, 46],
  ];
  for (const [lx, lz] of legs) {
    // Broad 6x6 brass sabot claw feet resting cleanly at y = 0..1
    boxSafe(g, lx, 0, lz, lx + 5, 1, lz + 5, P.brassDark, 'brass');
    boxSafe(g, lx, 2, lz, lx + 5, 3, lz + 5, P.brass, 'brass');
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 33, lz + 4, P.mahoganyZY, 'timber');
    boxSafe(g, lx, 29, lz, lx + 5, 30, lz + 5, P.brassBright, 'brass');
  }
  // Crossed mahogany H-stretcher rails & brass collars (y = 8..10)
  boxSafe(g, 8, 8, 8, 11, 10, 48, P.mahoganyZY, 'timber');
  boxSafe(g, 80, 8, 8, 83, 10, 48, P.mahoganyZY, 'timber');
  boxSafe(g, 10, 8, 22, 81, 10, 27, P.mahoganyXY, 'timber');

  // --- Left flat-file chart drawer bank (x = 8..31, y = 16..31, z = 8..47) ---
  boxSafe(g, 8, 16, 8, 31, 31, 47, P.mahoganyXY, 'timber');
  for (const [dy0, dy1] of [[18, 22], [24, 28]]) {
    boxSafe(g, 10, dy0, 47, 29, dy1, 48, P.mahoganyDark, 'timber');
    boxSafe(g, 11, dy0 + 1, 48, 28, dy1 - 1, 48, P.mahoganyXY, 'timber');
    boxSafe(g, 17, dy0 + 1, 49, 22, dy0 + 2, 49, P.brassBright, 'brass');
  }
  // Bottom shelf cradling stacked nautical atlases & coiled hemp sounding line
  boxSafe(g, 10, 10, 10, 56, 11, 40, P.mahoganyXZ, 'timber');
  boxSafe(g, 14, 12, 18, 27, 15, 33, P.glazeOcean, 'glaze');
  boxSafe(g, 15, 13, 33, 26, 14, 33, P.parchmentXY, 'plaster');
  boxSafe(g, 34, 12, 20, 45, 14, 31, P.crimsonSilk, 'silk');
  boxSafe(g, 35, 13, 31, 44, 13, 31, P.parchmentXY, 'plaster');

  // --- Right pedestal cabinet of 3x3 ROLLED MAP-SCROLL CUBBIES (x = 58..83, y = 10..33)! ---
  boxSafe(g, 58, 10, 8, 83, 33, 47, P.mahoganyDark, 'timber');
  // Hollow out 3x3 pigeonholes front-to-back & pack rolled ivory sea-chart scrolls!
  const cols = [[60, 65], [68, 73], [76, 81]];
  const rows = [[12, 17], [19, 24], [26, 31]];
  for (let r = 0; r < rows.length; r += 1) {
    for (let c = 0; c < cols.length; c += 1) {
      const [cx0, cx1] = cols[c];
      const [ry0, ry1] = rows[r];
      clearBoxSafe(g, cx0, ry0, 10, cx1, ry1, 47);
      // Leave one cubby subtly half-empty for realism; stuff remaining 8 with scrolls!
      if (!(r === 0 && c === 1)) {
        const pokeOut = ((r * 3 + c) % 3) * 2;
        const scZ1 = 44 + pokeOut;
        const ribCol = (r + c) % 2 === 0 ? P.crimsonRibbon : P.glazeOcean;
        const ribMat = (r + c) % 2 === 0 ? 'silk' : 'fabric';
        boxSafe(g, cx0 + 1, ry0 + 1, 10, cx1 - 1, ry1 - 1, scZ1, P.parchmentXY, 'plaster');
        // Dark hollow scroll roll end faces
        boxSafe(g, cx0 + 2, ry0 + 2, scZ1, cx1 - 2, ry1 - 2, scZ1, P.parchmentShade, 'plaster');
        boxSafe(g, cx0 + 1, ry0 + 1, scZ1 - 5, cx1 - 1, ry1 - 1, scZ1 - 3, ribCol, ribMat);
      }
    }
  }
  // Rear decorative mahogany anchor plaque with recognizable fluked maritime anchor (Back 3/4!)
  boxSafe(g, 8, 22, 7, 57, 32, 8, P.mahoganyXY, 'timber');
  boxSafe(g, 31, 24, 6, 33, 30, 7, P.brassBright, 'brass'); // central shank
  boxSafe(g, 29, 29, 6, 35, 30, 7, P.brassBright, 'brass'); // crossbar stock
  boxSafe(g, 30, 31, 6, 34, 31, 7, P.brassDark, 'brass');   // shackle ring
  boxSafe(g, 27, 24, 6, 37, 25, 7, P.brassBright, 'brass'); // lower curved crown
  boxSafe(g, 27, 25, 6, 28, 27, 7, P.brassBright, 'brass'); // left fluke
  boxSafe(g, 36, 25, 6, 37, 27, 7, P.brassBright, 'brass'); // right fluke
  // Ensure fabric stays 2-vox thick & survives LOD1 cleanly on rear map-tube leather strap!
  boxSafe(g, 14, 15, 19, 27, 16, 32, P.glazeOcean, 'glaze');
  boxSafe(g, 34, 14, 20, 45, 15, 31, P.crimsonSilk, 'fabric');

  // --- Rear flat mahogany instrument gallery ledge (y = 33..41, z = 4..17, x = 4..87) ---
  boxSafe(g, 4, 33, 4, 87, 39, 17, P.mahoganyXZ, 'timber');
  boxSafe(g, 4, 38, 4, 87, 40, 6, P.brass, 'brass');
  boxSafe(g, 4, 38, 16, 87, 40, 17, P.brassBright, 'brass');
  // Subtle curved outer trim apron supporting sloped drafting board
  boxSafe(g, 4, 32, 17, 87, 34, 53, P.mahoganyDark, 'timber');

  // --- Angled mahogany drafting surface sloping smoothly from z = 53 (y=33) up to z = 17 (y=40)! ---
  const boardYAtZ = (z) => Math.min(40, 33 + Math.floor((53 - z) / 5));
  for (let z = 17; z <= 53; z += 1) {
    const ty = boardYAtZ(z);
    // Solid wedge skirt beneath sloped deck so side views are rock-solid
    boxSafe(g, 4, 32, z, 87, ty, z, P.mahoganyXZ, 'timber');
    // Brass corner border strips along angled left & right edges
    boxSafe(g, 4, ty, z, 6, ty, z, P.brass, 'brass');
    boxSafe(g, 85, ty, z, 87, ty, z, P.brass, 'brass');
  }
  // Pencil/divider catch lip along front bottom edge (z = 51..53, y = 34..35)
  boxSafe(g, 4, 34, 51, 87, 35, 53, P.brassDark, 'brass');
  boxSafe(g, 5, 35, 52, 86, 35, 52, P.brassBright, 'brass');

  // --- Large SEAMLESS unrolled illustrated PARCHMENT SEA-CHART (fills step risers to zero striping!) ---
  const chartColorAt = (x, z) => {
    const isBorder = x <= 16 || x >= 70 || z <= 22 || z >= 47;
    const islandA = Math.hypot((x - 32) / 10, (z - 31) / 6.5);
    const islandB = Math.hypot((x - 56) / 9, (z - 39) / 5.5);
    const shoal = Math.min(islandA, islandB);
    const isRhumb = Math.abs((x - 24) - (z - 41)) <= 0.6 || (Math.abs(z - 34) === 0 && x >= 22 && x <= 62 && x % 3 !== 0);
    const cdx = x - 24;
    const cdz = z - 41;
    const cDist = Math.hypot(cdx, cdz);
    const isCompass = cDist <= 4.5 && (Math.abs(cdx) <= 0.6 || Math.abs(cdz) <= 0.6 || Math.abs(Math.abs(cdx) - Math.abs(cdz)) <= 0.6);
    if (isBorder) return [P.parchmentShade, 'plaster'];
    if (isCompass) return [cDist < 1.8 ? P.chartRed : P.parchmentInk, 'plaster'];
    if (shoal < 0.72) return [shoal < 0.45 ? P.chartLand : P.chartCoast, 'plaster'];
    if (isRhumb) return [P.chartRed, 'plaster'];
    if (shoal < 1.02) return [P.glazeOceanShallow, 'glaze'];
    return [P.glazeOcean, 'glaze'];
  };
  for (let z = 20; z <= 49; z += 1) {
    const ty = boardYAtZ(z) + 1;
    const tyNext = z < 49 ? boardYAtZ(z + 1) + 1 : ty;
    const yLo = Math.min(ty, tyNext) - 1;
    for (let x = 14; x <= 72; x += 1) {
      const [colFn, matKey] = chartColorAt(x, z);
      // 2-voxel-deep inlay guarantees glaze/plaster wins every 2x2x2 LOD1 pool (zero mahogany stripes!)
      for (let py = yLo; py <= ty; py += 1) {
        setSafe(g, x, py, z, colFn, matKey);
      }
    }
    // Thick curled parchment scroll rolls flanking left & right edges (bridging risers cleanly!)
    boxSafe(g, 11, yLo, z, 14, ty + 2, z, P.parchment, 'plaster');
    boxSafe(g, 72, yLo, z, 75, ty + 2, z, P.parchment, 'plaster');
  }
  // Four gleaming hexagonal brass chart weights pinning the corners flush!
  for (const [wx, wz] of [[17, 23], [67, 23], [17, 45], [67, 45]]) {
    const wy = boardYAtZ(wz) + 2;
    boxSafe(g, wx, wy, wz, wx + 2, wy + 1, wz + 2, P.brassBright, 'brass');
  }

  // Open brass navigator's dividers resting on chart right-center + quill & inkwell
  drawBeam(g, [50, boardYAtZ(31) + 2, 31], [59, boardYAtZ(44) + 2, 44], 0.55, 0.55, P.brassBright, 'brass');
  drawBeam(g, [50, boardYAtZ(31) + 2, 31], [63, boardYAtZ(37) + 2, 37], 0.55, 0.55, P.brassBright, 'brass');
  // Small inkwell & feathered quill (right front flat ledge)
  boxSafe(g, 78, boardYAtZ(45) + 1, 44, 81, boardYAtZ(45) + 4, 47, P.glassClear, 'glass');
  drawEvenTube(g, [[80, boardYAtZ(45) + 5, 45], [84, boardYAtZ(45) + 12, 42]], P.featherIvory, 'feather');

  // --- Rear-right hero: MINIATURE BRASS MARITIME GLOBE on turned mahogany stand ---
  const gx = 72;
  const gz = 10;
  drawDisc(g, gx + 0.5, 40, gz + 0.5, 4.5, P.mahoganyDark, 'timber');
  boxSafe(g, gx, 41, gz, gx + 1, 44, gz + 1, P.brassDark, 'brass');
  // Tilted brass meridian ring encircling globe
  const merPts = [];
  for (let i = 0; i <= 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    merPts.push([gx + Math.cos(a) * 6.5, 50 + Math.sin(a) * 6.5, gz]);
  }
  drawEvenTube(g, merPts, P.brassBright, 'brass');
  // Deep ocean cobalt & pale-ochre continent sphere
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= 5.1) {
          const isLand = Math.sin(dx * 0.7 + dy * 0.5) * Math.cos(dz * 0.6) > 0.25;
          setSafe(g, gx + 0.5 + dx, 50 + dy, gz + 0.5 + dz, isLand ? P.chartLand : P.glazeOcean, isLand ? 'plaster' : 'glaze');
        }
      }
    }
  }
  boxSafe(g, gx, 56, gz, gx + 1, 58, gz + 1, P.brassBright, 'brass');

  // --- Rear-left hero: SHADED BRASS DESK LANTERN with emerald dome shade (y = 40..61!) ---
  const lx = 18;
  const lz = 10;
  drawDisc(g, lx + 0.5, 40, lz + 0.5, 4.2, P.brassDark, 'brass');
  boxSafe(g, lx, 41, lz, lx + 1, 52, lz + 1, P.brass, 'brass');
  // Curved brass gooseneck arm reaching cleanly forward over sea-chart
  drawEvenTube(g, [
    [lx, 52, lz],
    [lx, 58, lz + 2],
    [lx + 4, 60, lz + 4],
    [lx + 8, 58, lz + 6],
  ], P.brassBright, 'brass');
  // Frosted warm glowing lantern core inside translucent glass cylinder!
  const lhx = lx + 8;
  const lhz = lz + 6;
  // Cap peaking EXACTLY at y = 61 (1.55m!)
  boxSafe(g, lhx, 60, lhz, lhx + 1, 61, lhz + 1, P.brassBright, 'brass');
  // Flared emerald-green maritime banker/navigator's dome shade (glaze!)
  drawCylinder(g, lhx + 0.5, 54, 59, lhz + 0.5, 5.4, 2.2, P.glazeEmeraldShade, 'glaze');
  drawCylinder(g, lhx + 0.5, 54, 54, lhz + 0.5, 5.6, 5.6, P.brassBright, 'brass');
  // Luminous amber emissive oil-lamp core visible cleanly below shade rim (even 2x2!)
  boxSafe(g, lhx - 1, 49, lhz - 1, lhx + 2, 53, lhz + 2, P.glassClear, 'glass');
  boxSafe(g, lhx, 50, lhz, lhx + 1, 53, lhz + 1, P.lampWarm, 'emissive_rune');
  boxSafe(g, lhx, 48, lhz, lhx + 1, 49, lhz + 1, P.brassBright, 'brass');

  return finishWorkbenchProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
  });
}

// ============================================================================
// 5. wkb_emeraldbough_bowyer_fletching_bench (2.20 x 1.50 x 1.15m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..59 (60), z = 4..49 (46)
// ============================================================================
export function buildEmeraldboughBowyerFletchingBench(ctx = {}) {
  const id = 'wkb_emeraldbough_bowyer_fletching_bench';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'feather',
    'forged_metal', 'glass', 'glaze', 'metal', 'thatch', 'timber',
  ];
  const g = makeWorkbenchGrid(96, 64, 54, mats);
  const P = makeWorkbenchPalettes();

  // --- Four sturdy sculpted elm legs on forged-iron ferrules (x = 6..68, y = 0..30) ---
  const legs = [
    [6, 6], [64, 6], [6, 42], [64, 42],
  ];
  for (const [lx, lz] of legs) {
    boxSafe(g, lx, 0, lz, lx + 5, 1, lz + 5, P.ironDark, 'forged_metal');
    boxSafe(g, lx, 2, lz, lx + 5, 3, lz + 5, P.iron, 'forged_metal');
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 30, lz + 4, P.elmZY, 'timber');
    // Brass ferrule binding bands near top & lower stretcher
    boxSafe(g, lx + 1, 10, lz + 1, lx + 4, 11, lz + 4, P.brassDark, 'brass');
  }
  // Heavy mortise-and-tenon lower stretchers + seasoned yew bow stave blanks!
  boxSafe(g, 8, 8, 8, 68, 10, 44, P.elmDark, 'timber');
  clearBoxSafe(g, 12, 8, 12, 63, 10, 40);
  boxSafe(g, 10, 9, 14, 66, 10, 38, P.elmXZ, 'timber');
  // 3 stacked seasoned yew bow stave blanks resting cleanly on lower shelf
  for (const [sz, sy] of [[18, 11], [24, 11], [21, 14]]) {
    boxSafe(g, 12, sy, sz, 63, sy + 2, sz + 3, P.yewBow, 'timber');
    boxSafe(g, 12, sy, sz, 13, sy + 2, sz + 3, P.endgrainLight, 'endgrain');
    boxSafe(g, 62, sy, sz, 63, sy + 2, sz + 3, P.endgrainLight, 'endgrain');
  }
  // Wood-shaving curl mound swept around right leg base
  boxSafe(g, 48, 11, 30, 58, 12, 36, P.shavingCurl, 'endgrain');

  // --- Front bench aprons & draped Emerald Bough guild cloth apron ---
  boxSafe(g, 8, 24, 8, 68, 30, 44, P.elmDark, 'timber');
  boxSafe(g, 12, 24, 45, 23, 30, 46, P.emeraldCloth, 'fabric');
  boxSafe(g, 12, 16, 46, 23, 25, 46, P.emeraldCloth, 'fabric');
  boxSafe(g, 12, 16, 46, 23, 17, 46, P.emeraldTrim, 'fabric');
  // Rear wooden tool-peg board strip for rich Back 3/4 craft
  boxSafe(g, 12, 25, 7, 63, 29, 8, P.elmXY, 'timber');
  for (const px of [18, 30, 42, 54]) {
    boxSafe(g, px, 26, 5, px + 1, 28, 7, P.brass, 'brass');
  }

  // --- Thick sculpted elm butcher-block bowyer slab (y = 31..35, x = 4..71, z = 4..49) ---
  boxSafe(g, 4, 31, 4, 71, 35, 49, P.elmXZ, 'timber');
  boxSafe(g, 4, 31, 4, 7, 35, 49, P.endgrainMid, 'endgrain');
  boxSafe(g, 68, 31, 4, 71, 35, 49, P.endgrainMid, 'endgrain');
  // Front bench-hook pegs along edge
  for (const hx of [28, 36, 44]) {
    boxSafe(g, hx, 36, 45, hx + 1, 37, 46, P.walnutTool, 'timber');
  }

  // --- Integrated Right-End Woven WICKER QUIVER STAND (x = 74..91, z = 14..38, y = 0..40!) ---
  const qx = 82.5;
  const qz = 26.5;
  // Solid elm floor tie-bars tucked neatly flush against wicker basket base + leather upper collar strap!
  boxSafe(g, 67, 0, 16, 82, 2, 19, P.elmDark, 'timber');
  boxSafe(g, 67, 0, 34, 82, 2, 37, P.elmDark, 'timber');
  boxSafe(g, 68, 28, 24, 76, 30, 29, P.leatherBrown, 'fabric');
  // Flared cylindrical woven willow wicker basket (grounded at y = 0..1!)
  drawDisc(g, qx, 0, qz, 7.6, P.leatherDark, 'fabric');
  drawDisc(g, qx, 1, qz, 7.6, P.leatherDark, 'fabric');
  for (let y = 2; y <= 35; y += 1) {
    const t = y / 35;
    const r = lerp(7.0, 8.2, t);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12 && (y <= 4 || d >= r - 1.5)) {
          const isStrap = y === 12 || y === 24 || y >= 34;
          const weave = ((Math.floor(y / 2) + Math.floor(Math.atan2(dz, dx) * 4)) & 1) === 0;
          setSafe(
            g,
            qx + dx,
            y,
            qz + dz,
            isStrap ? P.leatherBrown : (weave ? P.wickerLight : P.wickerDark),
            isStrap ? 'fabric' : 'thatch'
          );
        }
      }
    }
  }
  // Dramatic fanned bouquet of 9 finished cedar arrows bristling upward with crimson/ivory feathers!
  const arrowDefs = [
    [-3, -3, 79, 51, 22, P.featherCrimson],
    [0, -4, 83, 53, 21, P.featherIvory],
    [3, -3, 87, 50, 22, P.featherCrimson],
    [-4, 0, 77, 52, 26, P.featherIvory],
    [0, 0, 82, 55, 26, P.featherCrimson],
    [4, 0, 88, 51, 26, P.featherIvory],
    [-3, 3, 78, 50, 31, P.featherEmerald],
    [0, 4, 82, 52, 32, P.featherIvory],
    [3, 3, 87, 49, 31, P.featherCrimson],
  ];
  for (const [ox, oz, tx, ty, tz, fletchFn] of arrowDefs) {
    // Ground every arrow shaft firmly onto quiver leather floor disc (y = 1) -> zero pruned!
    drawBeam(g, [qx + ox, 1, qz + oz], [tx, ty - 5, tz], 0.65, 0.65, P.arrowCedar, 'timber');
    // Broad vibrant crimson/ivory/emerald feather fletching vanes near top!
    drawBeam(g, [tx - 1, ty - 5, tz], [tx, ty, tz], 1.15, 0.75, fletchFn, 'feather');
    // Crisp dark forged-steel nock cap at tip
    setSafe(g, tx, ty, tz, P.steelBright, 'metal');
  }

  // --- Hero Twin Heavy Walnut WOODEN VISE JAWS clamping curved YEW LONGBOW BLANK! ---
  for (const vx of [17, 47]) {
    // Solid front & rear carved walnut cheek jaws
    boxSafe(g, vx, 36, 26, vx + 6, 44, 30, P.walnutTool, 'timber');
    boxSafe(g, vx, 36, 33, vx + 6, 44, 37, P.walnutTool, 'timber');
    // Threaded wooden vise screw spindle + front T-handle cross-bar
    boxSafe(g, vx + 2, 38, 37, vx + 4, 40, 43, P.endgrainLight, 'endgrain');
    boxSafe(g, vx - 1, 38, 42, vx + 7, 40, 43, P.walnutTool, 'timber');
    boxSafe(g, vx - 1, 38, 42, vx - 1, 40, 43, P.brassBright, 'brass');
    boxSafe(g, vx + 7, 38, 42, vx + 7, 40, 43, P.brassBright, 'brass');
  }
  // Majestic curved Yew Longbow blank clamped tautly across BOTH vise jaws (smooth filleted curve!)
  const bowPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const bx = lerp(7, 65, t);
    const arc = Math.sin(t * Math.PI);
    const by = 41 + arc * 10.5;
    bowPts.push([bx, by, 31]);
  }
  drawEvenTube(g, bowPts, P.yewBow, 'timber');
  // Smooth 1-voxel rounded outer/inner taper fillet so bow reads silky hand-tillered at LOD0
  for (let x = 8; x <= 64; x += 1) {
    const t = (x - 7) / 58;
    const by = 41 + Math.sin(t * Math.PI) * 10.5;
    boxSafe(g, x, Math.round(by), 31, x, Math.round(by) + 1, 32, P.yewDark, 'timber');
  }
  // Carved ivory-horn bow nock tips & wrapped leather handle grip!
  boxSafe(g, 6, 40, 30, 8, 43, 33, P.hornNock, 'plaster');
  boxSafe(g, 64, 40, 30, 67, 43, 33, P.hornNock, 'plaster');
  boxSafe(g, 33, 50, 30, 39, 53, 33, P.leatherBrown, 'fabric');
  // Taut linen bowstring/tillering cord tied across both nock tips
  boxSafe(g, 8, 40, 31, 64, 40, 31, P.linenTwine, 'fabric');

  // --- Rear Vertical Elm Tillering Post crowned with hooded Ranger Brass Lantern (y = 35..63 -> 1.60m!) ---
  boxSafe(g, 34, 35, 10, 38, 60, 15, P.elmZY, 'timber');
  // Brass measurement tillering notch ticks climbing up front face
  for (const ny of [40, 44, 48, 52]) {
    boxSafe(g, 35, ny, 15, 37, ny, 16, P.brassBright, 'brass');
  }
  // Horizontal brass bracket projecting cleanly over bow apex
  boxSafe(g, 35, 59, 15, 37, 60, 21, P.brassBright, 'brass');
  // Hooded emerald-glass ranger's brass craft lantern shining CLEARLY above bow apex (y = 53..63!)
  boxSafe(g, 34, 61, 17, 39, 63, 22, P.brassDark, 'brass');
  boxSafe(g, 34, 55, 17, 39, 60, 22, P.glassGreenTint, 'glass');
  boxSafe(g, 35, 55, 18, 38, 59, 21, P.lampWarm, 'emissive_rune');
  boxSafe(g, 34, 53, 17, 39, 54, 22, P.brassBright, 'brass');
  // Connect lantern base firmly back to tillering post so 6-connectivity is rock-solid
  boxSafe(g, 35, 53, 14, 38, 54, 18, P.brass, 'brass');

  // --- Center-front master tools: drawknife, wooden smoothing plane & mallet ---
  // Classic curved forged-iron two-handled drawknife
  boxSafe(g, 19, 36, 40, 29, 37, 41, P.steelBright, 'metal');
  boxSafe(g, 16, 36, 41, 19, 37, 44, P.walnutTool, 'timber');
  boxSafe(g, 29, 36, 41, 32, 37, 44, P.walnutTool, 'timber');
  // Wooden smoothing plane with brass wedge iron & curved tote handle
  boxSafe(g, 41, 36, 41, 52, 38, 45, P.elmDark, 'timber');
  boxSafe(g, 45, 38, 42, 48, 41, 44, P.steelBright, 'metal');
  boxSafe(g, 42, 38, 42, 44, 40, 44, P.walnutTool, 'timber');
  // Brass-banded wooden mallet & stray curled honey wood shavings
  boxSafe(g, 56, 36, 40, 65, 37, 41, P.elmZY, 'timber');
  boxSafe(g, 62, 36, 38, 66, 38, 43, P.walnutTool, 'timber');
  boxSafe(g, 62, 36, 38, 62, 38, 43, P.brassBright, 'brass');
  boxSafe(g, 34, 36, 40, 38, 36, 43, P.shavingCurl, 'endgrain');

  // --- Left-rear stacked cedar arrow shafts, bundled crimson/ivory feathers & hide glue pot ---
  // Wooden twin cradle bars holding 5 straight horizontal arrow shafts
  for (const cx of [12, 26]) {
    boxSafe(g, cx, 36, 12, cx + 1, 38, 22, P.elmDark, 'timber');
  }
  for (const az of [13, 15, 17, 19, 21]) {
    boxSafe(g, 9, 38, az, 30, 38, az, P.arrowCedar, 'timber');
    setSafe(g, 30, 38, az, P.steelBright, 'metal');
  }
  // Tied crimson & ivory fletching feather bundles on right-rear tabletop
  boxSafe(g, 46, 36, 13, 56, 38, 17, P.featherCrimson, 'feather');
  boxSafe(g, 50, 36, 13, 52, 39, 17, P.linenTwine, 'fabric');
  boxSafe(g, 46, 36, 19, 55, 38, 22, P.featherIvory, 'feather');
  boxSafe(g, 49, 36, 19, 51, 39, 22, P.linenTwine, 'fabric');
  // Glazed stoneware pot of bowyer hide glue beside feathers
  drawCylinder(g, 62.5, 36, 40, 17.5, 2.8, 2.4, P.glazeBonePot, 'glaze');
  drawDisc(g, 62.5, 40, 17.5, 1.8, P.endgrainLight, 'endgrain');

  return finishWorkbenchProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
  });
}

export const WORKBENCHES_B_BUILDERS = Object.freeze({
  wkb_greyharbor_cartographer_drafting_desk: buildGreyharborCartographerDraftingDesk,
  wkb_emeraldbough_bowyer_fletching_bench: buildEmeraldboughBowyerFletchingBench,
});
