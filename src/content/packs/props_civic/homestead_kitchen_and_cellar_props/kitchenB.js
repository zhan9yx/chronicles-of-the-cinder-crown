/**
 * @file src/content/packs/props_civic/homestead_kitchen_and_cellar_props/kitchenB.js
 * Culinary & cellar furnishings 4-5 for `pack_homestead_kitchen_and_cellar_props`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   4. ktn_farmstead_cheese_press_and_churn_table (2.00 x 2.15 x 1.10m) [concord_emerald_bough]
 *   5. ktn_spice_larder_and_copper_kettle_hutch   (1.90 x 2.40 x 0.90m) [sunspire_sultanate]
 *
 * All extreme bounds align strictly to [even, odd] voxel pairs so step=2 LOD1
 * downsampling achieves exact 0.00% drift and rawPruned === 0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawChamberstick,
  drawCopperKettle,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawSeatedLantern,
  drawSpiceJar,
  finishKitchenProp,
  hash3,
  lerp,
  makeKitchenGrid,
  makeKitchenPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

// ============================================================================
// 4. ktn_farmstead_cheese_press_and_churn_table (2.00 x 2.15 x 1.10m, vs = 0.025m)
//    Occupied bounds: x = 4..83 (80), y = 0..85 (86), z = 4..47 (44)
// ============================================================================
export function buildFarmsteadCheesePressAndChurnTable(ctx = {}) {
  const id = 'ktn_farmstead_cheese_press_and_churn_table';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'glaze', 'iron', 'plaster', 'thatch', 'timber',
  ];
  const g = makeKitchenGrid(88, 90, 52, mats);
  const P = makeKitchenPalettes();

  // --- Country spruce trestle legs & H-stretcher base (y = 0..29) ---
  const legs = [
    [6, 8], [76, 8], [6, 38], [76, 38],
  ];
  for (const [lx, lz] of legs) {
    // Grounded flared foot pads (y = 0..3)
    boxSafe(g, lx, 0, lz, lx + 5, 3, lz + 5, P.spruceDark, 'timber');
    // Turned/chamfered country spruce post
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 29, lz + 4, (x, y, z) => (
      (x === lx + 1 || x === lx + 4) ? P.spruceZY(x, y, z) : P.spruceXY(x, y, z)
    ), 'timber');
    // Decorative turning collar mid-height
    boxSafe(g, lx, 16, lz, lx + 5, 18, lz + 5, P.spruceDark, 'timber');
  }
  // H-stretcher mortised rails with endgrain tenon pegs
  boxSafe(g, 7, 8, 9, 10, 10, 42, P.spruceDark, 'timber');
  boxSafe(g, 77, 8, 9, 80, 10, 42, P.spruceDark, 'timber');
  boxSafe(g, 8, 8, 24, 79, 10, 27, P.spruceXY, 'timber');
  // Wedged endgrain tenon caps sticking flush out left/right legs
  boxSafe(g, 6, 8, 24, 7, 10, 27, P.endgrainDark, 'endgrain');
  boxSafe(g, 80, 8, 24, 81, 10, 27, P.endgrainDark, 'endgrain');

  // Lower curing plank shelf (y = 11..12) holding aging waxed cheddar wheels on boards
  boxSafe(g, 10, 11, 12, 77, 12, 39, P.spruceXZ, 'timber');
  // Wooden curing boards + aging cheddar wheels below
  boxSafe(g, 16, 13, 18, 35, 13, 33, P.endgrainLight, 'endgrain');
  drawCylinder(g, 25.5, 14, 19, 25.5, 6.2, 6.2, P.glazeCheddarWax, 'glaze');
  drawDisc(g, 25.5, 19, 25.5, 5.5, P.glazeCheddarDeep, 'glaze');
  // Stacked twin aged wheels on right shelf
  boxSafe(g, 48, 13, 18, 67, 13, 33, P.endgrainLight, 'endgrain');
  drawCylinder(g, 57.5, 14, 18, 25.5, 6.0, 6.0, P.glazeCheddarDeep, 'glaze');
  drawCylinder(g, 57.5, 19, 23, 25.5, 5.2, 5.2, P.glazeCheddarWax, 'glaze');
  // Cozy woven wicker dairy basket holding fresh cream farm eggs brought forward for clear sightline!
  boxSafe(g, 36, 13, 25, 47, 17, 36, P.wickerLight, 'thatch');
  clearBoxSafe(g, 38, 15, 27, 45, 17, 34);
  boxSafe(g, 36, 13, 25, 47, 14, 36, P.wickerDark, 'thatch');
  drawEllipsoid(g, 39.5, 16.5, 29.5, 1.6, 1.8, 1.6, P.glazeIvory, 'glaze');
  drawEllipsoid(g, 43.2, 16.5, 31.8, 1.6, 1.8, 1.6, P.garlicSkin, 'plaster');
  drawEllipsoid(g, 42.5, 16.5, 28.0, 1.5, 1.7, 1.5, P.glazeIvory, 'glaze');

  // --- Wide beveled country spruce worktable top (y = 30..33, x=4..83, z=6..45) ---
  boxSafe(g, 8, 26, 10, 79, 29, 41, P.spruceDark, 'timber'); // recessed apron skirt
  boxSafe(g, 4, 30, 6, 83, 33, 45, P.spruceXZ, 'timber');
  // Contrasting breadboard endgrain caps along left & right outer edges
  boxSafe(g, 4, 30, 6, 7, 33, 45, P.endgrainMid, 'endgrain');
  boxSafe(g, 80, 30, 6, 83, 33, 45, P.endgrainMid, 'endgrain');

  // --- Woven Concord linen cloth runner draping over exact z = 4..47! ---
  const runnerColor = (x, y, z) => {
    const isBorder = x === 43 || x === 44 || x === 68 || x === 69;
    const isHem = y === 21 || y === 22;
    if (isHem) return P.linenOchre(x, y, z);
    if (isBorder) return P.linenEmerald(x, y, z);
    if (z === 4 || z === 47) return (y % 4 === 1 ? P.linenEmerald(x, y, z) : P.linenCream(x, y, z));
    return P.linenCream(x, y, z);
  };
  boxSafe(g, 42, 34, 4, 70, 34, 47, runnerColor, 'fabric');
  // Front (+Z = 46..47) and rear (-Z = 4..5) soft hanging cloth drapes
  boxSafe(g, 42, 21, 46, 70, 33, 47, runnerColor, 'fabric');
  boxSafe(g, 42, 21, 4, 70, 33, 5, runnerColor, 'fabric');

  // --- Threaded wooden screw cheese-press (left side, x = 10..41, y = 34..85) ---
  // Thick hardwood base platen with whey-drain spout facing +Z
  boxSafe(g, 11, 34, 15, 39, 37, 35, P.endgrainDark, 'endgrain');
  boxSafe(g, 24, 34, 36, 27, 35, 39, P.endgrainMid, 'endgrain'); // spout lip

  // Twin vertical mortised oak uprights & splayed triangular foot braces
  for (const ux of [12, 36]) {
    boxSafe(g, ux, 38, 24, ux + 3, 75, 27, P.endgrainMid, 'endgrain');
    // Splayed front & back braces seated squarely on base platen
    boxSafe(g, ux, 38, 19, ux + 3, 41, 23, P.oakDarkZY, 'timber');
    boxSafe(g, ux, 38, 28, ux + 3, 41, 32, P.oakDarkZY, 'timber');
    boxSafe(g, ux, 42, 21, ux + 3, 44, 23, P.oakDarkZY, 'timber');
    boxSafe(g, ux, 42, 28, ux + 3, 44, 30, P.oakDarkZY, 'timber');
  }
  // Crossbeam lintel bridging both uprights with brass corner bolts
  boxSafe(g, 9, 70, 22, 41, 75, 29, P.oakXY, 'timber');
  boxSafe(g, 10, 72, 21, 12, 74, 30, P.brass, 'brass');
  boxSafe(g, 38, 72, 21, 40, 74, 30, P.brass, 'brass');

  // Wooden slatted beechwood hoop-mold cradling the plump golden waxed cheddar wheel!
  drawCylinder(g, 25.5, 38, 49, 25.5, 7.6, 7.6, P.glazeCheddarWax, 'glaze');
  // True CARVED triangular front wedge cutout revealing creamy golden interior curd walls!
  for (let y = 39; y <= 49; y += 1) {
    for (let z = 26; z <= 35; z += 1) {
      for (let x = 25; x <= 34; x += 1) {
        const dx = x - 25.5;
        const dz = z - 25.5;
        if (Math.hypot(dx, dz) <= 8.5 && dx >= 0.0 && dx <= dz * 0.85) {
          g.clear(x, y, z);
        }
      }
    }
    // Line exposed inner cut faces with creamy golden curd
    for (let d = 1; d <= 7; d += 1) {
      setSafe(g, 25, y, 25 + d, P.curdCream, 'plaster');
      const wx = Math.round(25.5 + d * 0.78);
      const wz = Math.round(25.5 + d * 0.92);
      setSafe(g, wx, y, wz, P.curdCream, 'plaster');
    }
  }
  // Iron mold hoop rings hugged flush onto the cheese wheel press collar + vertical stays
  for (let a = 0; a < 64; a += 1) {
    const ang = (a / 64) * Math.PI * 2;
    const rx = Math.round(25.5 + Math.cos(ang) * 7.6);
    const rz = Math.round(25.5 + Math.sin(ang) * 7.6);
    // Leave carved front wedge sector open so the creamy slice notch reads crisply!
    if (!(rz > 25 && rx >= 24 && rx <= 33)) {
      setSafe(g, rx, 40, rz, P.ironDark, 'iron');
      setSafe(g, rx, 46, rz, P.ironDark, 'iron');
    }
  }
  for (const [sx, sz] of [[18, 25], [25, 18], [33, 25]]) {
    boxSafe(g, sx, 38, sz, sx, 49, sz, P.ironDark, 'iron');
  }

  // Heavy press plunger block resting squarely on top of cheese wheel (y = 50..53)
  drawDisc(g, 25.5, 50, 25.5, 7.2, P.endgrainDark, 'endgrain');
  drawDisc(g, 25.5, 51, 25.5, 7.2, P.endgrainMid, 'endgrain');
  boxSafe(g, 20, 52, 22, 31, 55, 29, P.oakXY, 'timber');

  // Threaded central hardwood screw spindle (y = 56..85, exact even-odd aligned maxY=85!)
  for (let y = 56; y <= 83; y += 1) {
    const isThreadRidge = ((y & 1) === 0);
    boxSafe(g, 24, y, 24, 27, y, 27, isThreadRidge ? P.endgrainLight : P.endgrainDark, 'endgrain');
    if (isThreadRidge) {
      boxSafe(g, 23, y, 25, 28, y, 26, P.endgrainLight, 'endgrain');
    }
  }
  // Horizontal screw turning cross-bar & brass-capped end knobs (y = 78..81)
  boxSafe(g, 14, 78, 24, 37, 81, 27, P.oakXY, 'timber');
  boxSafe(g, 12, 77, 24, 15, 82, 27, P.brassBright, 'brass');
  boxSafe(g, 36, 77, 24, 39, 82, 27, P.brassBright, 'brass');
  // Stepped finial cap reaching exact y = 85 (even-odd 2x2 block!)
  boxSafe(g, 24, 84, 24, 27, 85, 27, P.brass, 'brass');
  stampEven2(g, 24, 84, 24, P.brassBright, 'brass');
  stampEven2(g, 26, 84, 26, P.brassBright, 'brass');

  // Sliced golden cheese wedge on wooden trencher plate beside press (x = 18..29, z = 38..43)
  drawDisc(g, 18.5, 34, 40.5, 3.6, P.endgrainLight, 'endgrain');
  boxSafe(g, 16, 35, 39, 20, 38, 42, P.glazeCheddarWax, 'glaze');
  boxSafe(g, 17, 35, 42, 19, 37, 42, P.curdCream, 'plaster');

  // --- Coopered upright butter-churn with brass hoops & dasher staff (right side) ---
  const chx = 63.5;
  const chz = 23.5;
  for (let y = 35; y <= 59; y += 1) {
    const t = (y - 35) / 24;
    const r = lerp(7.2, 5.4, t);
    const isHoop = y === 38 || y === 39 || y === 47 || y === 48 || y === 56 || y === 57;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12) {
          if (isHoop && d >= r - 1.0) {
            setSafe(g, chx + dx, y, chz + dz, P.ironDark, 'iron');
          } else {
            setSafe(g, chx + dx, y, chz + dz, P.barrelOak, 'timber');
          }
        }
      }
    }
  }
  // Recessed churn lid & dasher collar
  drawDisc(g, chx, 60, chz, 5.0, P.spruceDark, 'timber');
  boxSafe(g, 62, 60, 22, 65, 62, 25, P.brass, 'brass');
  // Tall upright ash dasher staff rising to y = 79 with flared grip knob!
  boxSafe(g, 62, 63, 22, 65, 76, 25, P.endgrainLight, 'endgrain');
  boxSafe(g, 61, 77, 21, 66, 79, 26, P.oakXY, 'timber');

  // Glazed stoneware milk pitcher with cobalt collar & curved handle
  drawCylinder(g, 50.5, 35, 44, 24.5, 3.8, 4.1, P.glazeCream, 'glaze');
  drawCylinder(g, 50.5, 41, 42, 24.5, 4.2, 4.2, P.glazeCobalt, 'glaze');
  drawDisc(g, 50.5, 45, 24.5, 3.2, P.oakDarkXZ, 'timber'); // lid
  drawCylinder(g, 52.5, 35, 41, 35.5, 3.0, 3.3, P.glazeIvory, 'glaze');
  drawDisc(g, 52.5, 41, 35.5, 2.8, P.butterPale, 'plaster'); // churned solid butter mound!
  // Small glazed cream milk jug behind butter dish with brass rim handle
  drawCylinder(g, 49.5, 35, 42, 16.5, 2.2, 2.7, P.glazeTurquoise, 'glaze');
  drawDisc(g, 49.5, 42, 16.5, 2.1, P.glazeIvory, 'glaze');
  boxSafe(g, 52, 37, 16, 53, 41, 17, P.glazeIvory, 'glaze');
  // Tiny fresh Concord herb sprigs tucked on the linen runner
  drawEllipsoid(g, 45, 35.5, 37, 2.0, 1.0, 1.8, P.herbMint, 'foliage');
  drawEllipsoid(g, 47, 35.5, 39, 1.4, 0.9, 1.4, P.herbSage, 'foliage');

  // Brass beeswax chamberstick illuminating cheese press & butter churn!
  drawChamberstick(g, 44, 35, 12, 6, P);

  return finishKitchenProp(id, g, ctx, {
    polityId: 'concord_emerald_bough',
    functionalSlotType: 'dining_table',
    hasEmissive: true,
    emissiveHex: '#f0b848',
  });
}

// ============================================================================
// 5. ktn_spice_larder_and_copper_kettle_hutch (1.90 x 2.40 x 0.90m, vs = 0.025m)
//    Occupied bounds: x = 4..79 (76), y = 0..95 (96), z = 4..39 (36)
// ============================================================================
export function buildSpiceLarderAndCopperKettleHutch(ctx = {}) {
  const id = 'ktn_spice_larder_and_copper_kettle_hutch';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'glass', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
  ];
  const g = makeKitchenGrid(84, 100, 44, mats);
  const P = makeKitchenPalettes();

  const cx = 41.5;

  // --- Turned bracket cedar plinth feet (y = 0..5, full x=4..79, z=4..39) ---
  boxSafe(g, 4, 0, 4, 79, 3, 39, P.cedarDark, 'timber');
  // Carve decorative arch scallops along lower front kickboard
  clearBoxSafe(g, 14, 0, 36, 36, 2, 39);
  clearBoxSafe(g, 47, 0, 36, 69, 2, 39);
  boxSafe(g, 4, 4, 4, 79, 5, 39, P.cedarXY, 'timber');

  // --- Lower slatted root-vegetable pantry carcass (y = 6..31) ---
  boxSafe(g, 5, 6, 4, 78, 31, 37, (x, y, z) => (
    (x === 5 || x === 78) ? P.cedarZY(x, y, z) : P.cedarXY(x, y, z)
  ), 'timber');
  // Carve 2 rows x 3 columns of open slatted drawer bays filled with root vegetables!
  const bayRanges = [
    [9, 28], [32, 51], [55, 74],
  ];
  const rowRanges = [
    { y0: 8, y1: 17, veg: P.potatoSkin },
    { y0: 20, y1: 29, veg: P.onionSkin },
  ];
  for (let rIdx = 0; rIdx < rowRanges.length; rIdx += 1) {
    const row = rowRanges[rIdx];
    for (let cIdx = 0; cIdx < bayRanges.length; cIdx += 1) {
      const [bx0, bx1] = bayRanges[cIdx];
      clearBoxSafe(g, bx0, row.y0, 20, bx1, row.y1, 37);
      // Fill interior drawer bin with golden onions, russet potatoes & terracotta carrots
      const vegFn = (rIdx === 1 && cIdx === 1) ? P.carrotRoot : ((rIdx === 0 && cIdx === 2) ? P.onionSkin : row.veg);
      for (let vx = bx0 + 2; vx <= bx1 - 2; vx += 4) {
        drawEllipsoid(g, vx, row.y0 + 3, 30, 2.2, 2.0, 2.4, vegFn, 'thatch');
        drawEllipsoid(g, vx + 1, row.y0 + 5, 26, 2.0, 1.8, 2.2, (cIdx === 0 ? P.carrotRoot : vegFn), 'thatch');
      }
      // Drawer frame & ventilation slats across front face (z = 35..36)
      boxSafe(g, bx0, row.y0, 35, bx1, row.y0 + 1, 36, P.cedarDark, 'timber');
      boxSafe(g, bx0, row.y0 + 3, 35, bx1, row.y0 + 4, 36, P.cedarXZ, 'timber');
      boxSafe(g, bx0, row.y1 - 1, 35, bx1, row.y1, 36, P.cedarDark, 'timber');
      boxSafe(g, bx0, row.y0, 35, bx0 + 1, row.y1, 36, P.cedarDark, 'timber');
      boxSafe(g, bx1 - 1, row.y0, 35, bx1, row.y1, 36, P.cedarDark, 'timber');
      // Brass scalloped ring pull centered on top rail
      const mx = Math.round((bx0 + bx1) * 0.5);
      boxSafe(g, mx - 2, row.y1 - 1, 37, mx + 2, row.y1, 37, P.brassBright, 'brass');
    }
  }

  // Overhanging cedar serving countertop (y = 32..35, full x=4..79, z=4..39)
  boxSafe(g, 4, 32, 4, 79, 34, 39, P.cedarXY, 'timber');
  boxSafe(g, 4, 35, 4, 79, 35, 39, P.cedarXZ, 'timber');
  // Brass corner edge brackets
  boxSafe(g, 4, 32, 38, 6, 35, 39, P.brass, 'brass');
  boxSafe(g, 77, 32, 38, 79, 35, 39, P.brass, 'brass');

  // --- Upper arched cedar spice larder & zellige-tile backsplash (y = 36..95) ---
  boxSafe(g, 6, 36, 4, 77, 89, 8, (x, y, z) => {
    if (z <= 5) return P.cedarXY(x, y, z); // solid cedar plank rear elevation
    // Sunspire geometric turquoise-cobalt-saffron-ivory zellige tile star pattern!
    const tx = Math.abs(((x - 6) % 10) - 5);
    const ty = Math.abs(((y - 36) % 10) - 5);
    const d = tx + ty;
    if (d <= 1) return P.glazeSaffron(x, y, z);
    if (d <= 3) return P.glazeTurquoise(x, y, z);
    if (d === 4) return P.glazeIvory(x, y, z);
    return P.glazeCobalt(x, y, z);
  }, 'glaze');
  // Cedar outer back panel with 360-degree recessed frame-and-panel wainscot stiles!
  boxSafe(g, 6, 36, 4, 77, 89, 5, P.cedarXY, 'timber');
  for (const sx of [6, 28, 52, 74]) {
    boxSafe(g, sx, 6, 4, sx + 3, 89, 4, P.cedarDark, 'timber');
  }
  for (const ry of [6, 31, 56, 85]) {
    boxSafe(g, 6, ry, 4, 77, ry + 2, 4, P.cedarDark, 'timber');
  }

  // Upper side cheeks & pilasters (x = 6..11, 72..77, z = 6..27) with recessed molded panels
  boxSafe(g, 6, 36, 6, 11, 89, 27, P.cedarZY, 'timber');
  boxSafe(g, 72, 36, 6, 77, 89, 27, P.cedarZY, 'timber');
  boxSafe(g, 6, 42, 10, 6, 82, 23, P.cedarDark, 'timber');
  boxSafe(g, 77, 42, 10, 77, 82, 23, P.cedarDark, 'timber');
  boxSafe(g, 6, 44, 12, 6, 80, 21, P.cedarZY, 'timber');
  boxSafe(g, 77, 44, 12, 77, 80, 21, P.cedarZY, 'timber');
  // Brass corner side brackets on lower cabinet waist
  boxSafe(g, 5, 10, 10, 5, 28, 32, P.cedarDark, 'timber');
  boxSafe(g, 78, 10, 10, 78, 28, 32, P.cedarDark, 'timber');
  boxSafe(g, 5, 12, 12, 5, 26, 30, P.cedarZY, 'timber');
  boxSafe(g, 78, 12, 12, 78, 26, 30, P.cedarZY, 'timber');
  // Fluted front brass-inlaid pilaster trim
  boxSafe(g, 7, 36, 26, 10, 88, 28, P.cedarDark, 'timber');
  boxSafe(g, 73, 36, 26, 76, 88, 28, P.cedarDark, 'timber');
  boxSafe(g, 8, 40, 28, 9, 84, 28, P.brass, 'brass');
  boxSafe(g, 74, 40, 28, 75, 84, 28, P.brass, 'brass');

  // --- Pointed Sunspire Sultanate ogee arch spandrels & crown cornice (y = 78..95) ---
  for (let y = 78; y <= 89; y += 1) {
    const t = (y - 78) / 11;
    // Pointed arch opening narrows gracefully toward center peak
    const halfOpen = Math.round(30 * Math.pow(Math.max(0, 1 - t), 0.72));
    boxSafe(g, 11, y, 25, Math.round(cx - halfOpen), y, 28, P.cedarDark, 'timber');
    boxSafe(g, Math.round(cx + halfOpen), y, 25, 72, y, 28, P.cedarDark, 'timber');
    // Golden brass inner arch trim molding
    setSafe(g, Math.round(cx - halfOpen), y, 28, P.brassBright, 'brass');
    setSafe(g, Math.round(cx + halfOpen), y, 28, P.brassBright, 'brass');
    // Subtle pierced brass spandrel lattice dots
    for (let lx = 14; lx <= 68; lx += 6) {
      if ((lx < cx - halfOpen - 2 || lx > cx + halfOpen + 2) && (y % 4 === 0)) {
        setSafe(g, lx, y, 28, P.brass, 'brass');
      }
    }
  }
  // Stepped projecting fluted cedar & brass cornice spanning full x = 4..79 (y = 90..95!)
  boxSafe(g, 5, 90, 4, 78, 91, 29, P.cedarDark, 'timber');
  boxSafe(g, 4, 92, 4, 79, 93, 30, P.cedarXY, 'timber');
  boxSafe(g, 4, 94, 4, 79, 95, 29, P.cedarXZ, 'timber');
  // Brass dentil molding band along cornice front
  for (let dx = 6; dx <= 76; dx += 4) {
    boxSafe(g, dx, 91, 29, dx + 1, 91, 30, P.brassBright, 'brass');
  }

  // --- Two upper cedar display shelves (y = 54..55 and y = 70..71) ---
  for (const sy of [54, 70]) {
    boxSafe(g, 12, sy, 9, 71, sy + 1, 26, P.cedarXZ, 'timber');
    // Curved side shelf support brackets
    boxSafe(g, 12, sy - 3, 18, 13, sy - 1, 24, P.cedarDark, 'timber');
    boxSafe(g, 70, sy - 3, 18, 71, sy - 1, 24, P.cedarDark, 'timber');
    // Front brass gallery rail trim lip
    boxSafe(g, 12, sy, 26, 71, sy, 26, P.brass, 'brass');
  }

  // --- COUNTERTOP DISPLAY (y = 36..51) ---
  // Embroidered runner mat under brass tea tray
  boxSafe(g, 24, 36, 18, 59, 36, 36, (x, y, z) => (
    (x === 24 || x === 59 || z === 18 || z === 36) ? P.linenOchre(x, y, z) : P.linenCrimson(x, y, z)
  ), 'fabric');
  // Chased octagonal brass tea tray (x = 28..55, z = 20..35)
  boxSafe(g, 28, 37, 20, 55, 37, 35, P.brass, 'brass');
  boxSafe(g, 28, 38, 20, 55, 38, 20, P.brassBright, 'brass');
  boxSafe(g, 28, 38, 35, 55, 38, 35, P.brassBright, 'brass');
  boxSafe(g, 28, 38, 20, 28, 38, 35, P.brassBright, 'brass');
  boxSafe(g, 55, 38, 20, 55, 38, 35, P.brassBright, 'brass');
  // Hero hammered-copper gooseneck tea kettle seated on brass tray!
  drawCopperKettle(g, 38, 38, 27, 4.2, P.copper, P.copperBright, P);
  // Three glazed turquoise-and-gold tea cups beside the kettle
  for (const [tx, tz] of [[49, 24], [51, 30], [45, 31]]) {
    drawCylinder(g, tx, 38, 41, tz, 1.5, 1.9, P.glazeTurquoise, 'glaze');
    drawDisc(g, tx, 41, tz, 1.6, P.glazeIvory, 'glaze');
  }

  // Left counter: Stack of 4 cobalt-and-ivory glazed ceramic dinner plates
  for (let i = 0; i < 4; i += 1) {
    drawDisc(g, 16.5, 36 + i * 2, 27.5, 5.0 - i * 0.15, (i & 1) === 0 ? P.glazeIvory : P.glazeCobalt, 'glaze');
    drawDisc(g, 16.5, 37 + i * 2, 27.5, 4.2 - i * 0.15, P.glazeCream, 'glaze');
  }

  // Right counter: Pierced brass Sultanate spice-larder lantern (2x2x4 emissive_rune core!)
  drawSeatedLantern(g, 66, 36, 26, P, { frameFn: P.brass, frameMat: 'brass', useGlass: true });

  // --- LOWER DISPLAY SHELF (y = 56..68): copper kettles & upright display plates ---
  drawCopperKettle(g, 24, 56, 17, 3.6, P.copperBright, P.copper, P);
  drawCopperKettle(g, 56, 56, 17, 3.4, P.brass, P.brassBright, P);
  // Three crisp ivory-rimmed glazed ceramic plates on a dark cedar rail (pop cleanly off zellige tile!)
  boxSafe(g, 33, 56, 9, 70, 57, 11, P.cedarDark, 'timber');
  const plateSpecs = [
    { px: 38, col: P.glazeIvory, inner: P.glazeCobalt },
    { px: 47, col: P.glazeCream, inner: P.glazeTerracotta },
    { px: 65, col: P.glazeIvory, inner: P.glazeTurquoise },
  ];
  for (const ps of plateSpecs) {
    for (let dy = 0; dy <= 8; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dy - 4);
        if (d <= 4.3) {
          setSafe(g, ps.px + dx, 57 + dy, 9, d > 2.6 ? ps.col : ps.inner, 'glaze');
          setSafe(g, ps.px + dx, 57 + dy, 10, d > 2.6 ? ps.col : ps.inner, 'glaze');
        }
      }
    }
  }

  // --- UPPER DISPLAY SHELF (y = 72..84): vibrant spice jars & herb pot ---
  // Trailing mint herb pot on far-left shelf corner
  drawCylinder(g, 16.5, 72, 76, 16.5, 2.5, 3.1, P.glazeTerracotta, 'glaze');
  drawEllipsoid(g, 16.5, 78, 16.5, 3.4, 2.6, 3.4, P.herbMint, 'foliage');
  drawEllipsoid(g, 14.5, 75, 19.5, 1.8, 2.5, 1.8, P.herbSage, 'foliage');

  // Row of 7 glazed & dry-glass saffron, paprika, cinnamon, cardamom, sumac & salt spice jars!
  const jars = [
    { x: 24, h: 7, r: 2.3, fn: P.glazeSaffron, glass: false },
    { x: 30, h: 9, r: 2.3, fn: P.glazePaprika, glass: false },
    { x: 36, h: 6, r: 2.4, fn: P.glassAmber, glass: true },
    { x: 42, h: 10, r: 2.4, fn: P.glazeCinnamon, glass: false },
    { x: 48, h: 7, r: 2.3, fn: P.glazeCardamom, glass: false },
    { x: 54, h: 8, r: 2.3, fn: P.glassEmerald, glass: true },
    { x: 60, h: 9, r: 2.4, fn: P.glazeSumac, glass: false },
    { x: 66, h: 6, r: 2.2, fn: P.glazeIvory, glass: false },
  ];
  for (const j of jars) {
    drawSpiceJar(g, j.x, 72, 16, j.h, j.r, j.fn, P, j.glass);
  }

  // Keep top cornice edges seamlessly planked (even-odd grounded across full x=4..79, y=94..95!)
  void hash3;
  boxSafe(g, 4, 94, 4, 79, 95, 29, P.cedarXZ, 'timber');
  boxSafe(g, 4, 94, 4, 5, 95, 5, P.cedarDark, 'timber');
  boxSafe(g, 78, 94, 4, 79, 95, 5, P.cedarDark, 'timber');

  return finishKitchenProp(id, g, ctx, {
    polityId: 'sunspire_sultanate',
    functionalSlotType: 'display_shelf',
    hasEmissive: true,
    emissiveHex: '#f0b848',
  });
}

export const KITCHEN_B_BUILDERS = Object.freeze({
  ktn_farmstead_cheese_press_and_churn_table: buildFarmsteadCheesePressAndChurnTable,
  ktn_spice_larder_and_copper_kettle_hutch: buildSpiceLarderAndCopperKettleHutch,
});
