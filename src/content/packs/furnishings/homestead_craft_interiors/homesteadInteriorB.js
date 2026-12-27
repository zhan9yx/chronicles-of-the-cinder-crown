/**
 * @file src/content/packs/furnishings/homestead_craft_interiors/homesteadInteriorB.js
 * Player homestead interior hero pieces 4-5 of `pack_homestead_craft_interiors`
 * (0.025m craft, zero Three.js imports):
 *   4. hom_artisan_loom_and_yarn_bench (~2.20m x 1.20m x 1.90m)
 *   5. hom_hearthside_woven_dining_set (~2.40m x 1.80m x 1.10m)
 *
 * Strictly canonical semantic materials, zero static fluids, 6-connected and
 * grounded cleanly at y === 0 (rawPruned === 0) at both LOD0 and LOD1.
 */

import {
  VOXEL_SIZE,
  clearSafeBox,
  drawBeam,
  drawCandleWithHolder,
  drawCap,
  drawCylinderX,
  drawEllipsoid,
  fillBox,
  finishHomestead,
  lerp,
  makeHomesteadGrid,
  makeHomesteadPalettes,
  setSafe,
} from './homesteadInteriorA.js';

/**
 * Draw a braided wicker basket overflowing with plump balls/skeins of yarn.
 */
function drawWickerYarnBasket(g, x0, yBase, z0, x1, yTop, z1, P, skeins = []) {
  for (let y = yBase; y <= yTop; y += 1) {
    const isRim = y >= yTop - 1;
    const isBottom = y <= yBase + 1;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onEdge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!isBottom && !onEdge) continue;
        const weave = (Math.floor(x / 2) + Math.floor(z / 2) + y) % 2 === 0;
        const col = isRim ? P.darkOakXZ : weave ? P.wickerLight : P.wickerDark;
        const mat = isRim ? 'timber' : weave ? 'timber' : 'endgrain';
        setSafe(g, x, y, z, col, mat);
      }
    }
  }
  // Sturdy inner fill bed so baskets never show empty holes beneath yarn balls
  fillBox(g, x0 + 1, yBase + 2, z0 + 1, x1 - 1, yTop - 2, z1 - 1, P.wickerDark, 'endgrain');
  // Twin raised side loop handles
  const mz = Math.round((z0 + z1) * 0.5);
  for (const hx of [x0, x1]) {
    fillBox(g, hx, yTop, mz - 2, hx, yTop + 2, mz - 2, P.wickerDark, 'endgrain');
    fillBox(g, hx, yTop, mz + 2, hx, yTop + 2, mz + 2, P.wickerDark, 'endgrain');
    fillBox(g, hx, yTop + 2, mz - 2, hx, yTop + 2, mz + 2, P.wickerLight, 'timber');
  }
  // Plump yarn skeins nestled inside
  for (const sk of skeins) {
    drawEllipsoid(g, sk.x, sk.y, sk.z, sk.r, sk.r * 0.9, sk.r, sk.fn, sk.mat ?? 'fabric');
  }
}

/**
 * 4. `hom_artisan_loom_and_yarn_bench` (2.20m x 1.20m x 1.90m)
 * Traditional upright wooden homestead weaving loom strung with taut crimson-ochre-indigo
 * woven tapestry cloth (2-vox thick for crisp LOD1 survival!), warp threads, weaver's
 * cushioned sitting bench, shuttle peg shelf & braided wicker yarn baskets.
 * Occupied bounds: x = 4..91 (88 vox), y = 0..75 (76 vox), z = 4..51 (48 vox).
 */
export function buildArtisanLoomAndYarnBench(ctx = {}) {
  const id = 'hom_artisan_loom_and_yarn_bench';
  const g = makeHomesteadGrid(96, 84, 56, [
    'ashlar', 'timber', 'endgrain', 'iron', 'brass',
    'fabric', 'silk', 'plaster', 'glaze',
  ]);
  const P = makeHomesteadPalettes();

  // 1. Grounded slate pads & heavy oak sled runners for loom frame (x = 4..63, z = 4..46)
  for (const sx of [4, 58]) {
    fillBox(g, sx, 0, 4, sx + 5, 1, 14, P.slateXZ, 'ashlar');
    fillBox(g, sx, 0, 36, sx + 5, 1, 46, P.slateXZ, 'ashlar');
    fillBox(g, sx, 2, 4, sx + 5, 6, 46, P.darkOakZY, 'timber');
    // Upright main loom side standard
    fillBox(g, sx, 6, 17, sx + 5, 69, 25, P.walnutZY, 'timber');
    // Front & rear A-frame diagonal braces tying standards squarely into sleds
    drawBeam(g, [sx + 2, 6, 7], [sx + 2, 34, 18], 1.7, 1.4, P.oakZY, 'timber');
    drawBeam(g, [sx + 2, 6, 42], [sx + 2, 34, 24], 1.7, 1.4, P.oakZY, 'timber');
    // Iron bolt brackets & brass top finial caps (clamped inside x = 4..91 for exact 2.20m width!)
    fillBox(g, Math.max(4, sx - 1), 20, 18, sx + 6, 23, 24, P.ironDark, 'iron');
    fillBox(g, sx + 1, 70, 19, sx + 4, 73, 23, P.brass, 'brass');
    setSafe(g, sx + 2, 74, 21, P.brassBright, 'brass');
  }

  // Lower rear & front crossbars locking the loom frame rigidly
  fillBox(g, 9, 4, 9, 58, 7, 13, P.darkOakXY, 'timber');
  fillBox(g, 9, 13, 18, 58, 16, 23, P.oakXY, 'timber');
  fillBox(g, 9, 66, 18, 58, 71, 24, P.walnutXY, 'timber');
  // Arched castle overhead crown peaking cleanly at y = 75 (exact 1.90m!)
  for (let x = 14; x <= 53; x += 1) {
    const nx = (x - 33.5) / 19.5;
    const archY = Math.round(70 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 5);
    fillBox(g, x, 70, 18, x, archY, 24, P.walnutXY, 'timber');
  }
  fillBox(g, 31, 71, 25, 36, 74, 25, P.brass, 'brass');
  fillBox(g, 33, 72, 26, 34, 73, 26, P.brassBright, 'brass');

  // 2. Lower cloth beam roller & upper warp beam roller + iron ratchet wheel & brass crank
  drawCylinderX(g, 9, 58, 22, 24, 3.0, P.honeyOakXY, 'timber', P.endgrainDark, 'endgrain');
  drawCylinderX(g, 9, 58, 63, 21, 2.7, P.honeyOakXY, 'timber', P.endgrainDark, 'endgrain');
  // Iron ratchet gear wheel & brass winding crank on outer right side standard
  fillBox(g, 64, 19, 21, 65, 25, 27, P.iron, 'iron');
  fillBox(g, 64, 21, 20, 65, 23, 28, P.forged ?? P.ironDark, 'iron');
  fillBox(g, 65, 22, 24, 67, 22, 29, P.brass, 'brass');
  fillBox(g, 66, 22, 29, 67, 24, 31, P.brassBright, 'brass');
  // Iron bearing cap wrapping upper roller
  fillBox(g, 63, 61, 19, 65, 65, 23, P.ironDark, 'iron');
  fillBox(g, 65, 62, 20, 66, 64, 22, P.brass, 'brass');

  // Twin carved wooden foot treadles grounded on rear pivot bar + overhead heddle links
  for (const tx of [23, 39]) {
    fillBox(g, tx, 4, 10, tx + 4, 6, 36, P.honeyOakXZ, 'timber');
    fillBox(g, tx + 1, 6, 17, tx + 2, 23, 18, P.oakXY, 'timber');
    drawBeam(g, [tx + 2, 23, 18], [tx + 2, 66, 20], 0.65, 0.65, P.warpCream, 'plaster');
  }

  // 3. TAUT WOVEN TAPESTRY CLOTH (EXPLICITLY 2-vox thick in Z = 22..23 for LOD1 survival!)
  // Spans x = 13..54 (42 vox), y = 24..53 (30 vox), z = 22..23
  for (let y = 24; y <= 53; y += 1) {
    const dy = y - 38.5;
    for (let x = 13; x <= 54; x += 1) {
      const dx = x - 33.5;
      const manhattan = Math.abs(dx) * 0.9 + Math.abs(dy) * 1.15;
      let col;
      let mat = 'fabric';
      if (x <= 15 || x >= 52) {
        col = P.indigoDark;
      } else if (y <= 26 || y >= 51) {
        col = (x % 4 < 2) ? P.ochreBright : P.crimson;
        mat = 'silk';
      } else if (manhattan < 4.5) {
        col = P.warpCream;
        mat = 'plaster';
      } else if (manhattan < 8.5) {
        col = P.ochre;
        mat = 'silk';
      } else if (manhattan < 13.0) {
        col = P.crimsonBright;
        mat = 'silk';
      } else if (y >= 31 && y <= 34 || y >= 43 && y <= 46) {
        col = (Math.floor(x / 3) % 2 === 0) ? P.ochre : P.indigoLight;
        mat = 'fabric';
      } else if (y >= 27 && y <= 30 || y >= 47 && y <= 50) {
        col = P.indigo;
      } else {
        col = (Math.abs(dx) > 12) ? P.indigo : P.crimson;
      }
      setSafe(g, x, y, 22, col, mat);
      setSafe(g, x, y, 23, col, mat);
    }
  }
  // Cream hanging fringe tassels overlapping front of lower cloth beam roller (even-aligned 2-vox!)
  for (let x = 16; x <= 50; x += 6) {
    fillBox(g, x, 19, 26, x + 1, 24, 27, P.warpCream, 'plaster');
    fillBox(g, x, 24, 24, x + 1, 24, 26, P.warpCream, 'plaster');
  }

  // Horizontal oak beater reed frame resting cleanly at active fell-line y = 53..55
  fillBox(g, 10, 53, 21, 57, 55, 24, P.oakXY, 'timber');
  fillBox(g, 11, 54, 24, 56, 54, 24, P.brass, 'brass');
  // Boat shuttle wound with bright crimson silk tucked mid-weave
  fillBox(g, 33, 53, 24, 46, 55, 25, P.walnutXY, 'timber');
  fillBox(g, 36, 54, 25, 43, 55, 25, P.crimsonBright, 'silk');
  // Bold even-aligned 2-vox-wide vertical cream warp threads (survive LOD1 cleanly!)
  for (let x = 16; x <= 50; x += 6) {
    fillBox(g, x, 55, 22, x + 1, 63, 23, P.warpCream, 'plaster');
  }

  // Hanging parchment weaving draft pattern card pinned to outer left standard
  fillBox(g, 4, 42, 16, 4, 54, 25, P.parchment, 'plaster');
  fillBox(g, 4, 54, 19, 5, 55, 22, P.brass, 'brass');

  // 4. Cozy Low Weaver's Bench tucked in front of loom (x = 14..53, z = 39..51 -> exact 1.20m!)
  for (const lx of [16, 48]) {
    for (const lz of [40, 48]) {
      fillBox(g, lx, 0, lz, lx + 2, 1, lz + 2, P.slateXZ, 'ashlar');
      fillBox(g, lx, 2, lz, lx + 2, 16, lz + 2, P.darkOakXY, 'timber');
    }
    fillBox(g, lx, 6, 42, lx + 2, 8, 48, P.oakZY, 'timber');
  }
  fillBox(g, 18, 6, 44, 48, 8, 46, P.oakXY, 'timber');
  fillBox(g, 14, 16, 39, 53, 18, 51, P.honeyOakXZ, 'timber');
  fillBox(g, 14, 16, 51, 53, 18, 51, P.endgrainDark, 'endgrain');
  // Quilted woven indigo & ochre cushion pad on bench seat (y = 19..20)
  fillBox(g, 17, 19, 41, 50, 20, 49, (x, y, z) => {
    const isTrim = x <= 18 || x >= 49 || z <= 42 || z >= 48;
    const isDia = Math.abs(x - 33.5) + Math.abs(z - 45) <= 3.5;
    return isTrim ? P.ochre(x, y, z) : isDia ? P.crimsonBright(x, y, z) : P.indigo(x, y, z);
  }, 'fabric');

  // 5. Right-Side Oak Shuttle Shelf & Braided Wicker Yarn Baskets (x = 64..91, z = 6..44)
  // Rigid lower & mid oak tie-rails joining shelf unit seamlessly to loom right standard
  fillBox(g, 61, 3, 12, 66, 6, 38, P.darkOakXZ, 'timber');
  fillBox(g, 61, 25, 16, 66, 27, 26, P.darkOakXZ, 'timber');
  // Shelf ground slate shoes & upright corner posts
  for (const fx of [64, 88]) {
    for (const fz of [8, 39]) {
      fillBox(g, fx, 0, fz, fx + 3, 1, fz + 3, P.slateXZ, 'ashlar');
      fillBox(g, fx, 2, fz, fx + 3, 26, fz + 3, P.darkOakXY, 'timber');
    }
  }
  // Lower deck & upper workbench table deck
  fillBox(g, 64, 4, 8, 91, 5, 42, P.walnutXZ, 'timber');
  fillBox(g, 64, 26, 8, 91, 27, 42, P.oakXZ, 'timber');
  fillBox(g, 91, 26, 8, 91, 27, 42, P.endgrainDark, 'endgrain');
  // Raised rear peg-rack board holding colorful wound bobbins & shuttles (y = 28..45)
  fillBox(g, 64, 28, 8, 91, 45, 11, P.walnutXY, 'timber');
  for (let rx = 67; rx <= 88; rx += 5) {
    fillBox(g, rx, 29, 8, rx + 2, 44, 8, P.darkOakXY, 'timber');
  }
  fillBox(g, 63, 45, 7, 91, 46, 12, P.darkOakXZ, 'timber');
  // Colorful thread spools seated cleanly along rear peg rack
  const spools = [
    { x: 68, fn: P.crimsonBright },
    { x: 73, fn: P.ochreBright },
    { x: 78, fn: P.indigoLight },
    { x: 83, fn: P.sageCloth },
    { x: 88, fn: P.warpCream },
  ];
  for (const sp of spools) {
    fillBox(g, sp.x - 1, 35, 12, sp.x + 1, 35, 15, P.endgrainDark, 'endgrain');
    fillBox(g, sp.x - 1, 36, 12, sp.x + 1, 40, 15, sp.fn, 'silk');
    fillBox(g, sp.x - 1, 41, 12, sp.x + 1, 41, 15, P.endgrainDark, 'endgrain');
  }
  // Lower braided wicker yarn basket overflowing with colorful skeins
  drawWickerYarnBasket(g, 67, 6, 14, 88, 17, 36, P, [
    { x: 72, y: 18, z: 20, r: 3.4, fn: P.crimson },
    { x: 82, y: 18, z: 21, r: 3.2, fn: P.ochreBright, mat: 'silk' },
    { x: 76, y: 19, z: 29, r: 3.5, fn: P.indigo },
    { x: 83, y: 18, z: 31, r: 2.9, fn: P.warpCream, mat: 'plaster' },
    { x: 72, y: 18, z: 31, r: 2.8, fn: P.sageCloth },
  ]);
  // Two wooden knitting needles angled playfully out of lower basket
  drawBeam(g, [74, 17, 23], [80, 25, 29], 0.55, 0.55, P.endgrainLight, 'endgrain');
  drawBeam(g, [78, 17, 22], [72, 24, 28], 0.55, 0.55, P.endgrainLight, 'endgrain');

  // Upper compact wicker yarn basket + glazed celadon ceramic yarn bowl
  drawWickerYarnBasket(g, 66, 28, 15, 79, 34, 28, P, [
    { x: 70, y: 35, z: 20, r: 2.5, fn: P.ochre },
    { x: 75, y: 35, z: 23, r: 2.4, fn: P.indigoLight },
  ]);
  // Celadon ceramic yarn bowl holding plump crimson yarn ball
  for (let y = 28; y <= 32; y += 1) {
    drawCap(g, 84, y, 31, lerp(2.5, 3.8, (y - 28) / 4), P.glazeCeladon, 'glaze');
  }
  drawEllipsoid(g, 84, 34, 31, 2.8, 2.6, 2.8, P.crimsonBright, 'fabric');

  return finishHomestead(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * Helper to draw a carved ladder-back wooden chair grounded solidly at y === 0.
 * Height peaks cleanly at y = 43 (exact 1.10m).
 */
function drawLadderBackChair(g, cx, cz, facingZ, P) {
  const halfW = 7;
  const halfD = 7;
  const zBack = facingZ > 0 ? cz - halfD : cz + halfD;
  const zFront = facingZ > 0 ? cz + halfD : cz - halfD;
  const zStep = facingZ > 0 ? -1 : 1; // direction toward backrest face

  // 4 grounded oak legs (2x2 wide, slate leveling shoes at y = 0..1!)
  for (const lx of [cx - halfW, cx + halfW - 1]) {
    for (const lz of [Math.min(zBack, zFront), Math.max(zBack, zFront) - 1]) {
      fillBox(g, lx, 0, lz, lx + 1, 1, lz + 1, P.slateXZ, 'ashlar');
    }
    // Front legs rise to seat y = 17
    fillBox(g, lx, 2, zFront + (facingZ > 0 ? -1 : 0), lx + 1, 17, zFront + (facingZ > 0 ? 0 : 1), P.darkOakXY, 'timber');
    // Rear stiles rise straight up to y = 41 + turned acorn finial peaking at y = 43!
    fillBox(g, lx, 2, zBack + (facingZ > 0 ? 0 : -1), lx + 1, 41, zBack + (facingZ > 0 ? 1 : 0), P.darkOakXY, 'timber');
    fillBox(g, lx, 42, zBack + (facingZ > 0 ? 0 : -1), lx + 1, 42, zBack + (facingZ > 0 ? 1 : 0), P.brass, 'brass');
    fillBox(g, lx, 43, zBack + (facingZ > 0 ? 0 : -1), lx + 1, 43, zBack + (facingZ > 0 ? 1 : 0), P.endgrainLight, 'endgrain');
    // Lower side stretcher rungs (y = 6..7)
    fillBox(g, lx, 6, Math.min(zBack, zFront), lx + 1, 7, Math.max(zBack, zFront), P.oakZY, 'timber');
  }
  // Front & rear lower stretcher rails
  fillBox(g, cx - halfW, 6, zFront + (facingZ > 0 ? -1 : 0), cx + halfW, 7, zFront + (facingZ > 0 ? 0 : 1), P.oakXY, 'timber');
  fillBox(g, cx - halfW, 6, zBack + (facingZ > 0 ? 0 : -1), cx + halfW, 7, zBack + (facingZ > 0 ? 1 : 0), P.oakXY, 'timber');

  // Solid oak seat frame (y = 16..18)
  fillBox(g, cx - halfW, 16, Math.min(zBack, zFront), cx + halfW, 18, Math.max(zBack, zFront), P.honeyOakXZ, 'timber');
  // Quilted crimson & ochre seat cushion pad (y = 19..20)
  const cz0 = Math.min(zBack, zFront) + 2;
  const cz1 = Math.max(zBack, zFront) - 2;
  fillBox(g, cx - halfW + 1, 19, cz0, cx + halfW - 1, 20, cz1, (x, y, z) => (
    x <= cx - halfW + 2 || x >= cx + halfW - 2 || z <= cz0 || z >= cz1 ? P.ochre(x, y, z) : P.crimson(x, y, z)
  ), 'fabric');

  // Three gracefully arched horizontal ladder-back slats (2-vox thick in Z for LOD1 survival!)
  const bz0 = Math.min(zBack, zBack - zStep);
  const bz1 = Math.max(zBack, zBack - zStep);
  for (const sy of [24, 31, 38]) {
    for (let x = cx - halfW + 1; x <= cx + halfW - 1; x += 1) {
      const nx = (x - cx) / halfW;
      const arch = Math.round((1 - nx * nx) * 1.4);
      fillBox(g, x, sy + arch, bz0, x, sy + 2 + arch, bz1, P.oakXY, 'timber');
    }
    fillBox(g, cx - 1, sy + 2, bz0, cx + 1, sy + 2, bz1, P.endgrain, 'endgrain');
  }
}

/**
 * 5. `hom_hearthside_woven_dining_set` (2.40m x 1.80m x 1.10m)
 * Warm country oak dining table laid with a woven crimson-ochre-indigo runner,
 * celadon ceramic teapot & teacups, scored crusty loaf on cutting board, roasted
 * feast platter on herbs, twin beeswax candles, stoneware place settings, and
 * four carved ladder-back wooden chairs.
 * Occupied bounds: x = 4..99 (96 vox), y = 0..43 (44 vox), z = 4..75 (72 vox).
 */
export function buildHearthsideWovenDiningSet(ctx = {}) {
  const id = 'hom_hearthside_woven_dining_set';
  const g = makeHomesteadGrid(104, 52, 80, [
    'timber', 'endgrain', 'ashlar', 'iron', 'forged_metal',
    'brass', 'fabric', 'silk', 'glaze', 'plaster',
    'foliage', 'emissive_rune',
  ]);
  const P = makeHomesteadPalettes();

  // 1. Warm Country Oak Farmhouse Dining Table (x = 5..98, z = 22..57, top y = 30..31)
  for (const lx of [12, 88]) {
    for (const lz of [26, 50]) {
      fillBox(g, lx, 0, lz, lx + 3, 1, lz + 3, P.slateXZ, 'ashlar');
      fillBox(g, lx, 2, lz, lx + 3, 3, lz + 3, P.ironDark, 'iron');
      fillBox(g, lx, 4, lz, lx + 3, 29, lz + 3, P.darkOakXY, 'timber');
      // Turned collar rings
      fillBox(g, lx - 1, 12, lz - 1, lx + 4, 13, lz + 4, P.walnutXZ, 'timber');
      fillBox(g, lx - 1, 20, lz - 1, lx + 4, 21, lz + 4, P.walnutXZ, 'timber');
    }
    // Side H-stretcher crossbeams
    fillBox(g, lx, 7, 29, lx + 3, 9, 50, P.oakZY, 'timber');
  }
  // Central longitudinal H-stretcher beam with wedged endgrain tenons
  fillBox(g, 10, 7, 38, 93, 9, 41, P.oakXY, 'timber');
  fillBox(g, 9, 6, 39, 10, 10, 40, P.endgrainDark, 'endgrain');
  fillBox(g, 93, 6, 39, 94, 10, 40, P.endgrainDark, 'endgrain');

  // Apron skirt frame beneath tabletop
  fillBox(g, 12, 24, 26, 91, 29, 28, P.walnutXY, 'timber');
  fillBox(g, 12, 24, 51, 91, 29, 53, P.walnutXY, 'timber');
  fillBox(g, 12, 24, 28, 14, 29, 51, P.walnutZY, 'timber');
  fillBox(g, 89, 24, 28, 91, 29, 51, P.walnutZY, 'timber');

  // Heavy bevelled honey-oak tabletop with mitered endgrain breadboard edges
  fillBox(g, 6, 29, 23, 97, 29, 56, P.darkOakXZ, 'timber');
  fillBox(g, 5, 30, 22, 98, 31, 57, P.honeyOakXZ, 'timber');
  fillBox(g, 5, 30, 22, 5, 31, 57, P.endgrainDark, 'endgrain');
  fillBox(g, 98, 30, 22, 98, 31, 57, P.endgrainDark, 'endgrain');

  // 2. Woven Country Table Runner (x = 4..99 -> exact 2.40m, draped over both ends!)
  for (let x = 4; x <= 99; x += 1) {
    for (let z = 34; z <= 45; z += 1) {
      const isBorder = z <= 35 || z >= 44;
      const isDiamond = ((x + z) % 8 === 0 || (x - z + 64) % 8 === 0) && !isBorder;
      const col = isBorder ? P.ochreBright : isDiamond ? P.warpCream : P.crimson;
      const mat = isBorder ? 'silk' : isDiamond ? 'plaster' : 'fabric';
      setSafe(g, x, 32, z, col, mat);
    }
  }
  for (const ex of [4, 99]) {
    for (let y = 21; y <= 31; y += 1) {
      for (let z = 34; z <= 45; z += 1) {
        const isTrim = y <= 22 || z <= 35 || z >= 44;
        setSafe(g, ex, y, z, isTrim ? P.ochreBright : P.crimsonDark, isTrim ? 'silk' : 'fabric');
      }
    }
  }

  // 3. Four Carved Ladder-Back Wooden Chairs (z = 4..75 -> exact 1.80m!)
  drawLadderBackChair(g, 30, 11, 1, P);
  drawLadderBackChair(g, 73, 11, 1, P);
  drawLadderBackChair(g, 32, 68, -1, P);
  drawLadderBackChair(g, 71, 68, -1, P);

  // 4. Hearthside Tabletop Feast Spread (y = 32..43!)
  // (a) Glazed celadon ceramic teapot & matching teacups (dry ceramic vessels)
  const tpX = 24;
  const tpZ = 39;
  drawCap(g, tpX, 33, tpZ, 3.0, P.glazeCeladonDark, 'glaze');
  drawEllipsoid(g, tpX, 36, tpZ, 3.8, 3.0, 3.8, P.glazeCeladon, 'glaze');
  drawCap(g, tpX, 39, tpZ, 2.2, P.glazeCream, 'glaze');
  drawCap(g, tpX, 40, tpZ, 1.0, P.brassBright, 'brass');
  // Gooseneck spout + loop handle (6-connected)
  drawBeam(g, [tpX + 3, 35, tpZ], [tpX + 6, 39, tpZ], 0.85, 0.7, P.glazeCeladon, 'glaze');
  drawBeam(g, [tpX - 3, 38, tpZ], [tpX - 5, 35, tpZ], 0.65, 0.65, P.glazeCream, 'glaze');
  fillBox(g, tpX - 5, 34, tpZ, tpX - 3, 34, tpZ, P.glazeCream, 'glaze');
  // Twin matching teacups on saucers
  for (const [ux, uz] of [[15, 36], [16, 44]]) {
    drawCap(g, ux, 32, uz, 2.3, P.glazeCream, 'glaze');
    for (let y = 33; y <= 35; y += 1) {
      drawCap(g, ux, y, uz, 1.5, y === 35 ? P.glazeCream : P.glazeCeladon, 'glaze');
    }
    setSafe(g, ux + 2, 34, uz, P.glazeCream, 'glaze');
    setSafe(g, ux + 2, 33, uz, P.glazeCeladon, 'glaze');
  }

  // (b) Hero Roasted Feast Platter (center, x = 42..60, z = 34..45)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx / 9.2, dz / 5.8);
      if (d <= 1.02) {
        setSafe(g, 51 + dx, 33, 40 + dz, d > 0.78 ? P.glazeCream : P.glazeOchre, 'glaze');
      }
    }
  }
  // Crispy rosemary & culinary herbs bed + scarlet berries/tomatoes
  for (const [hx, hz] of [[44, 38], [58, 38], [45, 42], [57, 42], [51, 36], [51, 44]]) {
    drawEllipsoid(g, hx, 34, hz, 1.8, 1.1, 1.5, P.herbMid, 'foliage');
  }
  setSafe(g, 45, 35, 39, P.crimsonBright, 'silk');
  setSafe(g, 57, 35, 41, P.crimsonBright, 'silk');
  // Golden-roasted feast fowl/joint + crossed bone drumstick tips
  drawEllipsoid(g, 51, 36.5, 40, 5.2, 3.0, 3.6, (x, y, z) => (
    y >= 38 ? P.roastHighlight(x, y, z) : P.roastGolden(x, y, z)
  ), 'endgrain');
  drawBeam(g, [47, 36, 38], [44, 38, 37], 0.7, 0.55, P.boneTip, 'plaster');
  drawBeam(g, [47, 36, 42], [44, 38, 43], 0.7, 0.55, P.boneTip, 'plaster');

  // (c) Scored Crusty Artisan Boule Loaf on Oak Cutting Board + Bread Knife (right)
  fillBox(g, 72, 33, 35, 89, 33, 45, P.oakXZ, 'timber');
  fillBox(g, 89, 33, 39, 93, 33, 41, P.oakXZ, 'timber');
  // Plump rustic boule loaf with darker cross-scored crust
  drawEllipsoid(g, 81, 35.5, 40, 5.2, 2.8, 4.0, (x, y, z) => (
    (Math.abs(x - 81) <= 1 || Math.abs(z - 40) <= 1) && y >= 37
      ? P.breadScore(x, y, z)
      : P.breadCrust(x, y, z)
  ), 'endgrain');
  // Cut loaf slices showing warm cream crumb beside bread knife
  for (const sx of [75, 73]) {
    fillBox(g, sx, 34, 37, sx, 37, 42, P.crumbWarm, 'plaster');
    fillBox(g, sx, 37, 37, sx, 37, 42, P.breadCrust, 'endgrain');
  }
  // Forged-steel bread knife lying cleanly beside slices
  fillBox(g, 76, 34, 44, 83, 34, 44, P.steelBright, 'forged_metal');
  fillBox(g, 84, 34, 44, 87, 34, 44, P.walnutXY, 'timber');

  // (d) Twin Cozy Beeswax Pillar Candles flanking feast platter (peak y = 43 = 1.10m!)
  drawCandleWithHolder(g, 37, 33, 40, 5, 1.8, P);
  drawCandleWithHolder(g, 65, 33, 40, 5, 1.8, P);

  // (e) Four Cohesive Place Settings (stoneware plates, napkins, mugs & steel cutlery)
  const places = [
    { x: 30, z: 27, s: -1 },
    { x: 73, z: 27, s: -1 },
    { x: 32, z: 52, s: 1 },
    { x: 71, z: 52, s: 1 },
  ];
  for (const pl of places) {
    drawCap(g, pl.x, 32, pl.z, 3.3, P.glazeCream, 'glaze');
    drawCap(g, pl.x, 32, pl.z, 2.0, P.glazeCeladon, 'glaze');
    // Folded napkin & gleaming forged-steel cutlery beside each plate
    fillBox(g, pl.x - 5, 32, pl.z - 2, pl.x - 4, 32, pl.z + 2, P.warpCream, 'plaster');
    fillBox(g, pl.x + 4, 32, pl.z - 2, pl.x + 4, 32, pl.z + 2, P.steelBright, 'forged_metal');
    // Small stoneware drinking mug
    fillBox(g, pl.x + 6, 32, pl.z + pl.s * 2, pl.x + 7, 34, pl.z + pl.s * 3, P.glazeOchre, 'glaze');
  }

  return finishHomestead(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const HOMESTEAD_INTERIOR_B_BUILDERS = Object.freeze({
  hom_artisan_loom_and_yarn_bench: buildArtisanLoomAndYarnBench,
  hom_hearthside_woven_dining_set: buildHearthsideWovenDiningSet,
});
