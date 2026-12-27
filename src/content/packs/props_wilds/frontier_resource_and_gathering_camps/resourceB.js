/**
 * @file src/content/packs/props_wilds/frontier_resource_and_gathering_camps/resourceB.js
 * Remaining 2 frontier resource-gathering camp setpieces for
 * `pack_frontier_resource_and_gathering_camps` (vs = 0.03m):
 *   4. res_riverbank_prospector_sluice_box (~2.64m x 1.56m x 1.68m)
 *   5. res_orchard_cider_press_and_barrels (~2.40m x 2.28m x 1.68m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids (`water`/`oil`/`magma`), dry hollow fluid containers with explicit
 * `forbidStaticWater: true`, grounded at y === 0.
 */

import {
  RES_VS,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCap,
  drawCylinderX,
  drawCylinderY,
  drawEllipsoid,
  drawEndgrainDiscX,
  drawEndgrainDiscY,
  drawResGroundPad,
  finishRes,
  hash2,
  lerp,
  makeResGrid,
  makeResPalettes,
  setSafe,
} from './resourceA.js';

export const SLUICE_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'prospector_sluice_trough_shell',
    kind: 'sluice_flume_trough',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 42.0,
    rimY: +(36 * RES_VS).toFixed(4),
    material: 'timber',
  }),
]);

export const CIDER_PRESS_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'cider_press_stone_trough_shell',
    kind: 'press_catch_trough',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 36.0,
    rimY: +(14 * RES_VS).toFixed(4),
    material: 'ashlar',
  }),
]);

// ============================================================================
// 4. res_riverbank_prospector_sluice_box (~2.64m x 1.56m x 1.68m, vs = 0.03m)
//    Inclined wooden prospector gold-washing sluice flume on trestle legs
//    (DRY hollow trough, ZERO static water!), wooden riffle bars with tiny
//    gleaming brass nuggets, leaning iron pickaxe & brass gold-pan
//    (`wildflower_meadow`).
// ============================================================================
export function buildRiverbankProspectorSluiceBox(ctx = {}) {
  const id = 'res_riverbank_prospector_sluice_box';
  const mats = [
    'soil', 'sand', 'foliage', 'stone', 'ashlar', 'timber',
    'endgrain', 'thatch', 'iron', 'forged_metal', 'brass',
  ];
  const g = makeResGrid(92, 56, 60, mats);
  const P = makeResPalettes();
  const cx = 46;
  const cz = 30;

  // 1. Irregular riverbank shingle, gravel & wildflower meadow pad (88x56 vox = 2.64x1.68m)
  drawResGroundPad(g, cx, cz, 43.2, 27.2, P, {
    seed: 73,
    edgeRatio: 0.72,
    grassFn: P.meadowGrass,
    sandFn: P.gravel,
    sandRatio: 0.25,
    pebbleCol: P.riverStone,
    pebbleCount: 14,
    flowers: true,
  });

  // 2. Inclined DRY wooden prospector sluice flume running left (-X high) to right (+X low)
  const flumeZ = cz - 2;
  const flumeHalfW = 7;
  const xStart = 12;
  const xEnd = 78;
  const floorYAt = (x) => Math.round(lerp(28, 10, (x - xStart) / (xEnd - xStart)));

  // Three braced oak X-trestle leg pairs grounded onto river boulders (y = 0..2)
  for (const tx of [21, 46, 70]) {
    const fy = floorYAt(tx);
    for (const sz of [-1, 1]) {
      const bz = flumeZ + sz * 11;
      drawCylinderY(g, tx, 0, 2, bz, 3.2, P.riverStoneDark, 'stone');
      drawBeam6(g, [tx, 1, bz], [tx, fy - 1, flumeZ + sz * (flumeHalfW - 1)], 1.65, 1.55, P.oakXY, 'timber');
    }
    // Horizontal cross-bearer & mid brace bar
    boxSafe(g, tx - 2, fy - 2, flumeZ - flumeHalfW - 2, tx + 2, fy - 1, flumeZ + flumeHalfW + 2, P.oakDark, 'timber');
    drawBeam6(g, [tx, Math.max(4, Math.round(fy * 0.45)), flumeZ - 8], [tx, Math.max(4, Math.round(fy * 0.45)), flumeZ + 8], 1.25, 1.25, P.oakDark, 'timber');
  }

  // Heavy outer wooden flume floor & 2-vox plank side walls (ZERO static water!)
  for (let x = xStart; x <= xEnd; x += 1) {
    const fy = floorYAt(x);
    const wallTop = x <= 28 ? fy + 9 : fy + 7;
    // Watertight 2-vox dry plank bottom floor
    boxSafe(g, x, fy - 1, flumeZ - flumeHalfW, x, fy, flumeZ + flumeHalfW, P.wetTimber, 'timber');
    // Left & right 2-vox side rails
    boxSafe(g, x, fy, flumeZ - flumeHalfW - 1, x, wallTop, flumeZ - flumeHalfW, P.oakXY, 'timber');
    boxSafe(g, x, fy, flumeZ + flumeHalfW, x, wallTop, flumeZ + flumeHalfW + 1, P.oakXY, 'timber');
    // Keep trough interior 100% hollow & dry!
    clearBoxSafe(g, x, fy + 1, flumeZ - flumeHalfW + 1, x, wallTop + 2, flumeZ + flumeHalfW - 1);
  }
  // Solid upstream backplate end-wall closing high end (x = xStart..xStart+1)
  const fyStart = floorYAt(xStart);
  boxSafe(g, xStart - 1, fyStart, flumeZ - flumeHalfW - 1, xStart + 1, fyStart + 9, flumeZ + flumeHalfW + 1, P.oakDark, 'timber');
  // Iron tie-strap brackets clamping flume exterior every ~18 vox
  for (const bx of [26, 44, 62]) {
    const fy = floorYAt(bx);
    boxSafe(g, bx - 1, fy - 2, flumeZ - flumeHalfW - 2, bx + 1, fy + 8, flumeZ - flumeHalfW - 1, P.ironDark, 'iron');
    boxSafe(g, bx - 1, fy - 2, flumeZ + flumeHalfW + 1, bx + 1, fy + 8, flumeZ + flumeHalfW + 2, P.ironDark, 'iron');
    boxSafe(g, bx - 1, fy - 2, flumeZ - flumeHalfW - 2, bx + 1, fy - 1, flumeZ + flumeHalfW + 2, P.ironDark, 'iron');
  }

  // Elevated flared wooden intake grizzly hopper at high end (x = 12..28, y = 36..44)
  boxSafe(g, xStart - 1, fyStart + 8, flumeZ - flumeHalfW - 3, xStart + 15, fyStart + 10, flumeZ - flumeHalfW - 1, P.larchXY, 'timber');
  boxSafe(g, xStart - 1, fyStart + 8, flumeZ + flumeHalfW + 1, xStart + 15, fyStart + 10, flumeZ + flumeHalfW + 3, P.larchXY, 'timber');
  boxSafe(g, xStart - 1, fyStart + 8, flumeZ - flumeHalfW - 3, xStart + 1, fyStart + 12, flumeZ + flumeHalfW + 3, P.larchDark, 'timber');
  // Iron grizzly sorting screen bars bridging hopper top (leaving open gaps to dry trough!)
  for (let gx = xStart + 3; gx <= xStart + 14; gx += 4) {
    boxSafe(g, gx, fyStart + 9, flumeZ - flumeHalfW - 2, gx + 1, fyStart + 10, flumeZ + flumeHalfW + 2, P.forged, 'forged_metal');
  }

  // 3. Wooden riffle bars + dry gravel sand & gleaming `brass` gold nuggets inside dry trough!
  for (const rx of [32, 41, 50, 59, 68]) {
    const fy = floorYAt(rx);
    // Transverse riffle slat + forged iron cap strip
    boxSafe(g, rx, fy + 1, flumeZ - flumeHalfW + 1, rx + 1, fy + 3, flumeZ + flumeHalfW - 1, P.oakLight, 'timber');
    boxSafe(g, rx, fy + 3, flumeZ - flumeHalfW + 1, rx + 1, fy + 3, flumeZ + flumeHalfW - 1, P.iron, 'iron');
    // Small dry pay-dirt sand pocket & chunky brass gold nuggets behind each riffle!
    boxSafe(g, rx - 3, fy + 1, flumeZ - 4, rx - 1, fy + 1, flumeZ + 4, P.gravelWarm, 'sand');
    const nOffZ = ((rx * 7) % 7) - 3;
    boxSafe(g, rx - 2, fy + 1, flumeZ + nOffZ, rx - 1, fy + 3, flumeZ + nOffZ + 1, P.goldNugget, 'brass');
    if (rx <= 50) {
      boxSafe(g, rx - 3, fy + 1, flumeZ - nOffZ - 1, rx - 2, fy + 2, flumeZ - nOffZ, P.brassBright, 'brass');
    }
  }
  // Dry tailings gravel apron fanned at discharge chute exit
  drawEllipsoid(g, xEnd + 3, 2.0, flumeZ, 7.5, 4.2, 8.2, P.gravel, 'sand');
  drawEllipsoid(g, xEnd + 4, 4.0, flumeZ - 1, 3.6, 2.5, 3.8, P.riverStone, 'stone');

  // 4. Leaning forged-iron prospector pickaxe tilted dynamically against hopper trestle
  //    Rising to y = 51 -> 1.56m tall!
  const pkBot = [29, 1, flumeZ + 14];
  const pkTop = [20, 48, flumeZ + 8];
  boxSafe(g, pkBot[0] - 2, 0, pkBot[2] - 2, pkBot[0] + 2, 2, pkBot[2] + 2, P.riverStoneDark, 'stone');
  drawBeam6(g, pkBot, pkTop, 1.15, 1.05, P.oakLight, 'timber');
  // Forged pickaxe head with curved twin tips & brass eye wedge
  boxSafe(g, pkTop[0] - 2, pkTop[1] - 2, pkTop[2] - 2, pkTop[0] + 2, pkTop[1] + 2, pkTop[2] + 2, P.forged, 'forged_metal');
  boxSafe(g, pkTop[0] - 1, pkTop[1] + 2, pkTop[2] - 1, pkTop[0] + 1, pkTop[1] + 3, pkTop[2] + 1, P.brassBright, 'brass');
  drawBeam6(g, [pkTop[0], pkTop[1], pkTop[2]], [pkTop[0] - 10, pkTop[1] - 5, pkTop[2] + 1], 1.1, 0.78, P.steelBlade, 'iron', { bendY: 2.2 });
  drawBeam6(g, [pkTop[0], pkTop[1], pkTop[2]], [pkTop[0] + 9, pkTop[1] - 1, pkTop[2] - 1], 1.15, 0.9, P.forgedEdge, 'forged_metal', { bendY: 1.5 });

  // 5. Large flared brass gold-pan resting on a 2-vox dressed riverbank ashlar slab (front-right)
  const panX = cx + 18;
  const panZ = cz + 15;
  drawCylinderY(g, panX, 0, 3, panZ, 8.6, P.riverStone, 'stone');
  drawCylinderY(g, panX, 4, 5, panZ, 8.2, P.graniteTop, 'ashlar');
  // Stepped wide brass gold-pan rim & dry concentric inner basin
  for (let y = 6; y <= 9; y += 1) {
    const r = 5.4 + (y - 6) * 0.9;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15 && (y === 6 || d >= r - 1.3)) {
          setSafe(g, panX + dx, y, panZ + dz, y === 9 ? P.brassBright : P.brass, 'brass');
        }
      }
    }
  }
  // Darker dry silt concentrate contrasting sharply with gleaming brass nugget clusters
  drawCylinderY(g, panX, 6, 7, panZ, 4.4, P.soilDark, 'soil');
  drawCylinderY(g, panX - 1, 7, 7, panZ - 1, 2.8, P.gravelWarm, 'sand');
  boxSafe(g, panX + 1, 7, panZ + 1, panX + 3, 9, panZ + 3, P.goldNugget, 'brass');
  boxSafe(g, panX - 2, 7, panZ + 1, panX - 1, 8, panZ + 2, P.brassBright, 'brass');

  // 6. Iron-banded wooden pay-dirt bucket & coiled hemp rope (front-left)
  const bkX = cx - 10;
  const bkZ = cz + 15;
  drawCylinderY(g, bkX, 0, 12, bkZ, 5.2, P.oakXY, 'timber');
  drawCylinderY(g, bkX, 2, 3, bkZ, 5.4, P.ironDark, 'iron');
  drawCylinderY(g, bkX, 9, 10, bkZ, 5.4, P.ironDark, 'iron');
  drawCap(g, bkX, 12, bkZ, 4.3, P.gravelWarm, 'sand');
  drawBeam6(g, [bkX - 5, 11, bkZ], [bkX + 5, 11, bkZ], 0.85, 0.85, P.rope, 'thatch', { bendY: 6.5 });
  // Coiled hemp rope beside bucket
  drawCylinderY(g, bkX - 12, 0, 3, bkZ - 3, 3.8, P.rope, 'thatch');
  clearBoxSafe(g, bkX - 13, 1, bkZ - 4, bkX - 11, 4, bkZ - 2);
  // Extra dry timber endgrain cut slab beside sluice hopper
  drawCylinderY(g, xStart + 2, 0, 7, flumeZ + 12, 4.0, P.pineBark, 'timber');
  drawEndgrainDiscY(g, xStart + 2, 8, flumeZ + 12, 3.8, P);

  return finishRes(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: SLUICE_FLUID_CONTAINERS,
  });
}

// ============================================================================
// 5. res_orchard_cider_press_and_barrels (~2.40m x 2.28m x 1.68m, vs = 0.03m)
//    Sturdy timber screw-spindle harvest cider press with iron-banded slatted
//    basket heaped with crimson/amber apples, DRY stone catch trough,
//    coopered cider kegs & wicker apple baskets (`wildflower_meadow`).
// ============================================================================
function drawAppleCluster(g, cx, cy, cz, r, colFn, P) {
  drawEllipsoid(g, cx, cy, cz, r, r * 0.92, r, colFn, 'glaze');
  // Compact 1-vox stem leaf sprig so crimson/amber apples stay dominant at LOD1!
  setSafe(g, cx, Math.round(cy + r - 0.1), cz, P.appleLeaf, 'foliage');
}

function drawWickerAppleBasket(g, bx, bz, r, h, P, seed = 11) {
  drawCylinderY(g, bx, 0, 1, bz, r + 0.3, P.wickerDark, 'thatch');
  for (let y = 2; y <= h; y += 1) {
    const lr = r - 0.4 + (y / h) * 1.1;
    const ir = Math.ceil(lr + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= lr + 0.14 && (y === 2 || d >= lr - 1.3)) {
          setSafe(g, bx + dx, y, bz + dz, (y % 2 === 0) ? P.wicker : P.wickerDark, 'thatch');
        }
      }
    }
  }
  // Sturdy arched wicker rim handles
  boxSafe(g, bx - Math.round(r) - 2, h - 2, bz - 2, bx - Math.round(r), h + 1, bz + 2, P.wicker, 'thatch');
  boxSafe(g, bx + Math.round(r), h - 2, bz - 2, bx + Math.round(r) + 2, h + 1, bz + 2, P.wicker, 'thatch');
  // Solid apple filling core topped with plump glossy crimson/amber apples (`glaze`)
  drawCylinderY(g, bx, 2, h - 1, bz, r - 1.0, P.appleCrimson, 'glaze');
  const appleOffsets = [
    [-2.1, h + 0.3, -1.7, P.appleRed],
    [2.1, h + 0.4, -1.5, P.appleAmber],
    [0.0, h + 2.0, 0.0, P.appleRed],
    [-1.8, h + 0.5, 2.0, P.appleCrimson],
    [2.0, h + 0.2, 1.9, P.appleGold],
  ];
  for (let i = 0; i < appleOffsets.length; i += 1) {
    const [ox, ay, oz, col] = appleOffsets[i];
    const jitter = (hash2(bx + i, seed, 31) - 0.5) * 0.5;
    drawAppleCluster(g, bx + ox + jitter, ay, bz + oz, 2.35, col, P);
  }
}

export function buildOrchardCiderPressAndBarrels(ctx = {}) {
  const id = 'res_orchard_cider_press_and_barrels';
  const mats = [
    'soil', 'foliage', 'stone', 'ashlar', 'timber', 'endgrain',
    'thatch', 'iron', 'forged_metal', 'brass', 'glaze',
  ];
  const g = makeResGrid(84, 80, 60, mats);
  const P = makeResPalettes();
  const cx = 42;
  const cz = 30;

  // 1. Lush orchard wildflower meadow turf pad (80x56 vox = 2.40x1.68m)
  drawResGroundPad(g, cx, cz, 39.2, 27.2, P, {
    seed: 91,
    edgeRatio: 0.68,
    grassFn: P.meadowGrass,
    pebbleCount: 10,
    flowers: true,
  });

  // 2. Sturdy mortised heavy-oak screw-spindle cider press (left-of-center)
  const px = cx - 9;
  const pz = cz - 2;

  // Grounded limestone ashlar foundation plinth (y = 0..4)
  boxSafe(g, px - 16, 0, pz - 13, px + 16, 4, pz + 13, P.graniteDark, 'stone');
  boxSafe(g, px - 15, 4, pz - 12, px + 15, 5, pz + 12, P.limestoneXZ, 'ashlar');

  // DRY hollow carved limestone catch trough seated y = 5..14 (zero static water!)
  const trX0 = px - 13;
  const trX1 = px + 13;
  const trZ0 = pz - 11;
  const trZ1 = pz + 12;
  boxSafe(g, trX0, 5, trZ0, trX1, 14, trZ1, P.limestoneXY, 'ashlar');
  boxSafe(g, trX0 + 1, 14, trZ0 + 1, trX1 - 1, 14, trZ1 - 1, P.limestoneXZ, 'ashlar');
  // Carve dry stone basin completely empty!
  clearBoxSafe(g, trX0 + 2, 8, trZ0 + 2, trX1 - 2, 16, trZ1 - 2);
  // Projecting carved dry stone pour spout lip facing front (+Z)
  boxSafe(g, px - 3, 7, trZ1, px + 3, 12, trZ1 + 5, P.limestoneEdge, 'ashlar');
  clearBoxSafe(g, px - 1, 9, trZ1 - 2, px + 1, 13, trZ1 + 6);

  // Heavy twin upright mortised oak press frame posts (y = 4..65)
  for (const sx of [-1, 1]) {
    const ux = px + sx * 14;
    boxSafe(g, ux - 2, 4, pz - 3, ux + 2, 65, pz + 3, P.oakXY, 'timber');
    // Flared triangular timber knee braces anchoring upright down to plinth base
    drawBeam6(g, [ux, 22, pz], [ux, 5, pz - 10], 1.65, 1.5, P.oakDark, 'timber');
    drawBeam6(g, [ux, 22, pz], [ux, 5, pz + 10], 1.65, 1.5, P.oakDark, 'timber');
    // Iron post strap bands
    boxSafe(g, ux - 3, 45, pz - 4, ux + 3, 47, pz + 4, P.ironDark, 'iron');
    boxSafe(g, ux - 3, 58, pz - 4, ux + 3, 60, pz + 4, P.forged, 'forged_metal');
    drawEndgrainDiscY(g, ux, 66, pz, 2.2, P);
  }
  // Heavy notched crosshead beam spanning uprights (y = 58..64)
  boxSafe(g, px - 17, 58, pz - 4, px + 17, 64, pz + 4, P.oakDark, 'timber');
  boxSafe(g, px - 5, 57, pz - 5, px + 5, 65, pz + 5, P.forged, 'forged_metal');
  boxSafe(g, px - 3, 59, pz + 5, px + 3, 63, pz + 5, P.brass, 'brass');
  drawEndgrainDiscX(g, px - 17, 61, pz, 2.8, P);
  drawEndgrainDiscX(g, px + 17, 61, pz, 2.8, P);

  // 3. Iron-banded slatted oak pomace basket inside dry stone trough (y = 14..36)
  // Perforated stone/oak support slats bridging dry basin floor
  for (const sx of [-6, -2, 2, 6]) {
    boxSafe(g, px + sx, 13, pz - 9, px + sx + 1, 15, pz + 9, P.wetTimber, 'timber');
  }
  const bskR = 9.5;
  const bskY0 = 15;
  const bskY1 = 35;
  const staveCount = 16;
  for (let i = 0; i < staveCount; i += 1) {
    const ang = (i / staveCount) * Math.PI * 2;
    const sx = Math.round(px + Math.cos(ang) * bskR);
    const sz = Math.round(pz + Math.sin(ang) * bskR);
    boxSafe(g, sx - 1, bskY0, sz - 1, sx + 1, bskY1, sz + 1, i % 2 === 0 ? P.staveOak : P.staveOakAlt, 'timber');
  }
  // 3 gleaming riveted iron barrel hoops cinching the slatted basket
  for (const hy of [18, 25, 32]) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= bskR + 1.5 && d >= bskR + 0.3) {
          setSafe(g, px + dx, hy, pz + dz, P.iron, 'iron');
          setSafe(g, px + dx, hy + 1, pz + dz, P.forgedEdge, 'forged_metal');
        }
      }
    }
    boxSafe(g, px - 1, hy, pz + 10, px + 1, hy + 1, pz + 11, P.brassBright, 'brass');
  }
  // Solid crimson/amber apple pomace heap visible peeking inside slatted basket!
  drawCylinderY(g, px, bskY0 + 1, bskY1 - 1, pz, bskR - 1.2, P.appleCrimson, 'glaze');
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.25;
    drawAppleCluster(g, px + Math.cos(ang) * 5.2, bskY1, pz + Math.sin(ang) * 5.2, 2.2, i % 2 === 0 ? P.appleRed : P.appleAmber, P);
  }
  drawAppleCluster(g, px, bskY1 + 1.2, pz, 2.4, P.appleGold, P);

  // Wooden pressing platen lid + stepped oak blocking stack under screw spindle
  drawCylinderY(g, px, 38, 40, pz, 7.6, P.oakLight, 'timber');
  boxSafe(g, px - 5, 41, pz - 4, px + 5, 44, pz + 4, P.oakXY, 'timber');
  boxSafe(g, px - 4, 44, pz - 4, px + 4, 46, pz + 4, P.forged, 'forged_metal');

  // 4. Tall forged-iron threaded ACME screw spindle & brass-capped capstan handle (top y = 75 -> 2.28m!)
  for (let y = 45; y <= 73; y += 1) {
    const r = (y % 3 === 0) ? 2.4 : 1.7;
    drawCylinderY(g, px, y, y, pz, r, y % 3 === 0 ? P.iron : P.forged, 'forged_metal');
  }
  // Brass top cap finial at y = 74..75
  drawCylinderY(g, px, 73, 75, pz, 2.3, P.brassBright, 'brass');
  // Horizontal iron & oak two-handed turning capstan bar (y = 68..71)
  boxSafe(g, px - 3, 68, pz - 3, px + 3, 71, pz + 3, P.brass, 'brass');
  drawCylinderX(g, px - 17, px + 17, 69, pz, 1.45, P.forged, 'forged_metal');
  drawCylinderX(g, px - 18, px - 16, 69, pz, 2.1, P.brassBright, 'brass');
  drawCylinderX(g, px + 16, px + 18, 69, pz, 2.1, P.brassBright, 'brass');

  // 5. Two coopered oak cider kegs / barrels on right side (+X)
  // Tall upright cider barrel (rear-right)
  const b1X = cx + 22;
  const b1Z = cz - 9;
  for (let y = 0; y <= 26; y += 1) {
    const t = (y - 13) / 13;
    const r = 7.4 - t * t * 1.4;
    const isHoop = (y === 3 || y === 4 || y === 12 || y === 13 || y === 22 || y === 23);
    drawCylinderY(g, b1X, y, y, b1Z, isHoop ? r + 0.4 : r, isHoop ? P.iron : P.staveOak, isHoop ? 'iron' : 'timber');
  }
  drawEndgrainDiscY(g, b1X, 26, b1Z, 5.4, P, { light: P.endOakLight, ring: P.endOakRing });
  // Brass spigot faucet protruding front of upright barrel
  boxSafe(g, b1X - 1, 6, b1Z + 6, b1X + 1, 8, b1Z + 10, P.brassBright, 'brass');
  boxSafe(g, b1X - 1, 8, b1Z + 9, b1X + 1, 10, b1Z + 10, P.brass, 'brass');

  // Smaller horizontal cider keg on wooden chock cradle tucked neatly inside meadow pad
  const b2X = cx + 19;
  const b2Z = cz + 9;
  boxSafe(g, b2X - 6, 0, b2Z - 6, b2X + 6, 4, b2Z - 4, P.oakDark, 'timber');
  boxSafe(g, b2X - 6, 0, b2Z + 4, b2X + 6, 4, b2Z + 6, P.oakDark, 'timber');
  for (let x = b2X - 7; x <= b2X + 7; x += 1) {
    const t = (x - b2X) / 7;
    const r = 5.9 - t * t * 1.1;
    const isHoop = (Math.abs(x - b2X) === 2 || Math.abs(x - b2X) === 5);
    drawCylinderX(g, x, x, 10, b2Z, isHoop ? r + 0.35 : r, isHoop ? P.ironDark : P.staveOakAlt, isHoop ? 'iron' : 'timber');
  }
  drawEndgrainDiscX(g, b2X - 7, 10, b2Z, 4.6, P, { light: P.endOakLight, ring: P.endOakRing });
  drawEndgrainDiscX(g, b2X + 7, 10, b2Z, 4.6, P, { light: P.endOakLight, ring: P.endOakRing });
  boxSafe(g, b2X + 7, 7, b2Z - 1, b2X + 10, 9, b2Z + 1, P.brassBright, 'brass');

  // 6. Two overflowing woven wicker apple baskets + scattered fallen orchard apples!
  drawWickerAppleBasket(g, px - 14, pz + 17, 5.8, 10, P, 19);
  drawWickerAppleBasket(g, cx + 6, cz + 16, 5.2, 9, P, 41);
  // Couple of fallen crisp apples on the meadow grass beside press base
  drawAppleCluster(g, px + 8, 2.2, pz + 18, 1.8, P.appleRed, P);
  drawAppleCluster(g, px - 2, 2.0, pz + 20, 1.7, P.appleAmber, P);

  return finishRes(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: CIDER_PRESS_FLUID_CONTAINERS,
  });
}

export const RESOURCE_B_BUILDERS = Object.freeze({
  res_riverbank_prospector_sluice_box: buildRiverbankProspectorSluiceBox,
  res_orchard_cider_press_and_barrels: buildOrchardCiderPressAndBarrels,
});
