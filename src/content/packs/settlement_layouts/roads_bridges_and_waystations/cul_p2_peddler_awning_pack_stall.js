/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/cul_p2_peddler_awning_pack_stall.js
 * Pack: pack_c10_roads_bridges_and_waystations
 * Traveling peddler's folding roadside stall: empty-ready open plank counter at 0.78m
 * with brass corner cleats, folding dark-oak X-trestle frame grounded at gy = 0, twin
 * lashed wicker pack-baskets and shoulder carrying pole underneath, twin segmented
 * bamboo awning poles supporting a pitched striped crimson-and-ochre canvas canopy
 * with tasseled scalloped valance, hanging brass balance scale, and side lantern hook.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c10_rdw_peddler_awning_pack_stall';

export const spec = Object.freeze({
  id: entryId,
  name: '行商挑担布棚摊',
  category: 'furnishing',
  subCategory: 'roadside_stall',
  voxelSizeMeters: 0.016,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'peddler_trade_stall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_peddler_stall_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.78, z: 0.30 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  { id: 'peddler_counter', kind: 'counter', socket: 'sock_peddler_stall_front', at: [0, 0.78, 0.24] },
  displayPort(
    'stall_deck_left',
    'sock_peddler_stall_front',
    [-0.30, 0.78, 0],
    [0.46, 0.36, 0.44],
    ['small_prop', 'curio', 'bottle', 'pastry', 'book', 'lantern'],
    'surface'
  ),
  displayPort(
    'stall_deck_right',
    'sock_peddler_stall_front',
    [0.30, 0.78, 0],
    [0.46, 0.36, 0.44],
    ['small_prop', 'curio', 'bottle', 'pastry', 'book', 'lantern'],
    'surface'
  )
);

const VS = 0.016;
const GRID_W = 84;
const GRID_H = 110;
const GRID_D = 54;
const CX = 42;
const CZ = 27;

/**
 * Builds the grounded folding dark-oak X-trestle frame (gy = 0..46), iron pivot
 * bolts, lower cross-stretchers, and lashed peddler carrying pole on the back.
 */
function buildFoldingTrestle(g, pal) {
  for (const sideX of [-1, 1]) {
    const tx = CX + sideX * 30;

    // Grounded flat oak foot pads at gy = 0..1
    for (const sideZ of [-1, 1]) {
      g.box(tx - 1, 0, CZ + sideZ * 14 - 1, tx + 1, 1, CZ + sideZ * 14 + 1, pal.oakDark, 'timber');
    }

    // Crossing X-trestle legs rising from gy = 1 to gy = 45
    strand(
      g,
      [
        [tx, 1, CZ - 14],
        [tx, 23, CZ],
        [tx, 45, CZ + 13],
      ],
      pal.oakMid,
      1.15,
      'timber'
    );
    strand(
      g,
      [
        [tx, 1, CZ + 14],
        [tx, 23, CZ],
        [tx, 45, CZ - 13],
      ],
      pal.oakDark,
      1.15,
      'timber'
    );

    // Forged-iron folding hinge pivot bolt at the X intersection (gy = 23)
    g.box(tx - 2, 22, CZ - 1, tx + 2, 24, CZ + 1, pal.ironDark, 'metal');
    g.set(tx + sideX * 2, 23, CZ, pal.brassBright(tx + sideX * 2, 23, CZ), 'metal');

    // Upper oak counter bolster beam at gy = 45..46
    g.box(tx - 1, 45, CZ - 14, tx + 1, 46, CZ + 14, pal.oakDark, 'timber');
  }

  // Lower horizontal oak cross-stretchers joining left & right trestles
  g.box(CX - 30, 12, CZ - 10, CX + 30, 13, CZ - 9, pal.oakDark, 'timber');
  g.box(CX - 30, 12, CZ + 9, CX + 30, 13, CZ + 10, pal.oakDark, 'timber');

  // Peddler's tapered bamboo/oak carrying yoke pole lashed across the rear trestle (gy = 25..26)
  g.box(CX - 37, 25, CZ - 15, CX + 37, 26, CZ - 14, pal.bambooMid, 'timber');
  for (const sideX of [-1, 1]) {
    const lx = CX + sideX * 26;
    g.box(lx - 1, 24, CZ - 16, lx + 1, 27, CZ - 13, pal.ropeMid, 'fabric');
  }
}

/**
 * Builds twin grounded solid-filled woven wicker pack-baskets nestled underneath
 * the counter (gy = 0..31) with canvas dust covers and hemp lashing ropes.
 */
function buildWickerPackBaskets(g, pal, isLod1) {
  const centersX = [CX - 14, CX + 14];

  for (const bx of centersX) {
    for (let y = 0; y <= 31; y += 1) {
      // Gentle flared wicker basket profile
      const flare = 1.0 + (y / 31) * 0.14;
      const hx = 9.5 * flare;
      const hz = 9.5 * flare;
      const rCorner = 3.2;

      for (let dz = -12; dz <= 12; dz += 1) {
        for (let dx = -12; dx <= 12; dx += 1) {
          const qx = Math.abs(dx) - (hx - rCorner);
          const qz = Math.abs(dz) - (hz - rCorner);
          const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rCorner;
          if (d > 0) continue;

          const x = bx + dx;
          const z = CZ + dz;

          // Solid interior prevents hidden internal faces during greedy meshing
          if (y >= 1 && y <= 29 && d < -1.5) {
            g.set(x, y, z, 0x8f6632, 'thatch');
            continue;
          }

          // Canvas dust-cover cloth lashed over the top of each pack-basket (gy = 30..31)
          if (y >= 30 && d < -1.1) {
            const clothFn = y === 31 && (dx + dz) % 4 === 0 ? pal.canvasLight : pal.canvasCream;
            g.set(x, y, z, clothFn(x, y, z), 'fabric');
            continue;
          }

          // Rolled wicker rim at gy = 30..31
          if (y >= 30) {
            g.set(x, y, z, pal.wickerDark(x, y, z), 'thatch');
            continue;
          }

          // Vertical dark-cane reinforcement ribs + horizontal braided reed courses
          const isVerticalRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const course = y % 3;
          let cFn = pal.wickerMid;
          if (y <= 1) {
            cFn = pal.wickerDark;
          } else if (isVerticalRib && !isLod1) {
            cFn = pal.wickerDark;
          } else if (course === 0) {
            cFn = pal.wickerLight;
          } else if (course === 2) {
            cFn = pal.wickerDark;
          }

          g.set(x, y, z, cFn(x, y, z), 'thatch');
        }
      }
    }

    // Hemp lashing rope bands cinching each pack-basket to the stall frame (LOD0 ridges)
    const ropeYs = isLod1 ? [16] : [10, 22];
    for (const ry of ropeYs) {
      g.box(bx - 11, ry, CZ - 11, bx + 11, ry, CZ - 11, pal.ropeMid, 'fabric');
      g.box(bx - 11, ry, CZ + 11, bx + 11, ry, CZ + 11, pal.ropeMid, 'fabric');
    }
  }
}

/**
 * Builds the clean open horizontal oak plank counter top at gy = 47..48 (0.78m)
 * with inlaid burnished brass corner cleats and a low rear stop lip.
 */
function buildCounterTop(g, pal) {
  for (let y = 47; y <= 48; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -34; dx <= 34; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;

        // L-shaped burnished brass corner cleats on all 4 corners
        const isCornerCleat =
          (Math.abs(dx) >= 31 && Math.abs(dz) >= 13) ||
          (Math.abs(dx) >= 33 && Math.abs(dz) >= 11);
        if (isCornerCleat) {
          const bFn = y === 48 ? pal.brassBright : pal.brassMid;
          g.set(x, y, z, bFn(x, y, z), 'metal');
          continue;
        }

        // 5 horizontal plank courses with subtle recessed seam lines
        const isSeam = Math.abs(dz) === 3 || Math.abs(dz) === 9;
        const plankIdx = Math.floor((dz + 15) / 6);
        let plankFn = plankIdx % 2 === 0 ? pal.plankLight : pal.plankMid;
        if (isSeam && y === 48) {
          plankFn = pal.oakDark;
        } else if (Math.abs(dx) === 34 || Math.abs(dz) === 15) {
          plankFn = pal.oakMid;
        }
        g.set(x, y, z, plankFn(x, y, z), 'timber');
      }
    }
  }

  // Low rear stop lip along dz = -15 at gy = 49 (leaves counter deck completely open)
  g.box(CX - 32, 49, CZ - 15, CX + 32, 49, CZ - 15, pal.oakDark, 'timber');
}

/**
 * Builds twin segmented bamboo awning poles grounded at gy = 0, horizontal ridge pole,
 * pitched rafter arms, striped crimson-and-ochre canvas canopy with tasseled scalloped
 * valance, hanging brass balance scale (left), and forged-iron lantern hook (right).
 */
function buildCanopyAndPoleHardware(g, pal, isLod1) {
  // 1. Twin segmented bamboo awning uprights grounded at gy = 0..99 at the rear corners
  for (const sideX of [-1, 1]) {
    const px = CX + sideX * 33;
    const pz = CZ - 14;

    // Grounded iron pole base shoe at gy = 0..2
    g.box(px - 1, 0, pz - 1, px + 1, 2, pz + 1, pal.ironDark, 'metal');

    // Segmented bamboo shaft (gy = 3..99)
    for (let y = 3; y <= 99; y += 1) {
      const isNode = y % 12 === 0;
      const isClamp = y === 46 || y === 47 || y === 48;
      if (isClamp) {
        g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, pal.ironMid, 'metal');
        continue;
      }
      const bFn = isNode ? pal.bambooNode : pal.bambooMid;
      g.box(px - 1, y, pz - 1, px, y, pz, bFn, 'timber');
      if (isNode && !isLod1) {
        g.set(px + 1, y, pz, pal.bambooLight(px + 1, y, pz), 'timber');
      }
    }

    // Bamboo eave rafters sloping down to front (+Z) and back (-Z)
    strand(
      g,
      [
        [px, 94, CZ - 20],
        [px, 102, CZ - 4],
        [px, 88, CZ + 20],
      ],
      pal.bambooMid,
      0.85,
      'timber'
    );
  }

  // Horizontal bamboo ridge pole & front/rear eave purlins
  g.box(CX - 36, 102, CZ - 4, CX + 36, 103, CZ - 3, pal.bambooNode, 'timber');
  g.box(CX - 36, 88, CZ + 19, CX + 36, 89, CZ + 20, pal.bambooMid, 'timber');
  g.box(CX - 36, 94, CZ - 20, CX + 36, 95, CZ - 19, pal.bambooMid, 'timber');

  // 2. Pitched striped crimson-and-ochre canvas canopy roof (gy = 88..105)
  const canopyHalfX = 35;
  const zBack = -18;
  const zPeak = -4;
  const zFront = 18;

  for (let dx = -canopyHalfX; dx <= canopyHalfX; dx += 1) {
    // Broad alternating crimson & ochre stripes with crisp cream pin-stripe edges
    const stripePos = (dx + 80) % 10;
    const isCrimson = stripePos < 5;
    const isBorder = stripePos === 0 || stripePos === 5;
    const roofFn = isBorder ? pal.canvasCream : isCrimson ? pal.canopyCrimson : pal.canopyOchre;
    const shadeFn = isBorder ? pal.canvasCream : isCrimson ? pal.canopyCrimsonDark : pal.canopyOchreDark;

    for (let dz = zBack; dz <= zFront; dz += 1) {
      let ySurf;
      if (dz <= zPeak) {
        const t = (dz - zBack) / (zPeak - zBack);
        ySurf = 94.5 + t * 9.5;
      } else {
        const t = (dz - zPeak) / (zFront - zPeak);
        // Gentle fabric catenary sag across the front slope
        ySurf = 104.0 - t * 15.0 - Math.sin(t * Math.PI) * 1.1;
      }

      const yTop = Math.round(ySurf);
      const x = CX + dx;
      const z = CZ + dz;
      g.set(x, yTop, z, roofFn(x & ~3, yTop, z & ~3), 'fabric');
      g.set(x, yTop - 1, z, isCrimson ? 0x5c1c18 : 0x7a571f, 'fabric');
    }

    // Scalloped drooping front & back canvas valance skirts with hanging golden tassels
    const dropLen = 3;
    const isTasselCol = !isLod1 && (dx + 40) % 10 === 5;

    // Front valance (dz = zFront)
    for (let dy = 1; dy <= dropLen; dy += 1) {
      const vy = 89 - dy;
      const isTrim = dy === dropLen;
      const vFn = isTrim ? pal.canvasCream : roofFn;
      g.set(CX + dx, vy, CZ + zFront, vFn(CX + dx, vy, CZ + zFront), 'fabric');
    }
    if (isTasselCol) {
      g.set(CX + dx, 89 - dropLen - 1, CZ + zFront, pal.tasselGold(CX + dx, 89 - dropLen - 1, CZ + zFront), 'fabric');
      g.set(CX + dx, 89 - dropLen - 2, CZ + zFront, pal.tasselGold(CX + dx, 89 - dropLen - 2, CZ + zFront), 'fabric');
    }

    // Back valance (dz = zBack) so the stall is complete front & back
    for (let dy = 1; dy <= dropLen; dy += 1) {
      const vy = 94 - dy;
      const isTrim = dy === dropLen;
      const vFn = isTrim ? pal.canvasCream : roofFn;
      g.set(CX + dx, vy, CZ + zBack, vFn(CX + dx, vy, CZ + zBack), 'fabric');
    }
    if (isTasselCol) {
      g.set(CX + dx, 94 - dropLen - 1, CZ + zBack, pal.tasselGold(CX + dx, 94 - dropLen - 1, CZ + zBack), 'fabric');
    }
  }

  // Side valance skirts along left (-canopyHalfX) & right (+canopyHalfX) eaves
  for (const sideX of [-1, 1]) {
    const ex = CX + sideX * canopyHalfX;
    for (let dz = zBack; dz <= zFront; dz += 1) {
      const ySurf =
        dz <= zPeak
          ? Math.round(94.5 + ((dz - zBack) / (zPeak - zBack)) * 9.5)
          : Math.round(104.0 - ((dz - zPeak) / (zFront - zPeak)) * 15.0);
      const lobe = Math.abs(Math.sin(((dz + 30) / 5) * Math.PI));
      const drop = 2 + Math.round(lobe * 2.0);
      for (let dy = 1; dy <= drop; dy += 1) {
        const cFn = dy === drop ? pal.canvasCream : pal.canopyCrimsonDark;
        g.set(ex, ySurf - dy, CZ + dz, cFn(ex, ySurf - dy, CZ + dz), 'fabric');
      }
    }
  }

  // 3. Hanging merchant's brass balance scale on the left pole (-X)
  const scaleArmX = CX - 34;
  const scaleZ = CZ - 10;
  strand(
    g,
    [
      [scaleArmX + 1, 82, CZ - 14],
      [scaleArmX - 4, 82, scaleZ],
    ],
    pal.ironMid,
    0.55,
    'metal'
  );
  strand(
    g,
    [
      [scaleArmX - 4, 82, scaleZ],
      [scaleArmX - 4, 78, scaleZ],
    ],
    pal.brassMid,
    0.45,
    'metal'
  );
  g.box(scaleArmX - 4, 78, scaleZ - 5, scaleArmX - 4, 78, scaleZ + 5, pal.brassBright, 'metal');
  for (const sideZ of [-1, 1]) {
    const panZ = scaleZ + sideZ * 5;
    strand(
      g,
      [
        [scaleArmX - 4, 78, panZ],
        [scaleArmX - 4, 72, panZ],
      ],
      pal.brassMid,
      0,
      'metal'
    );
    g.ellipsoid(scaleArmX - 4, 71, panZ, 2.0, 0.7, 2.0, pal.brassBright, 'metal');
  }

  // 4. Forged-iron S-scroll lantern hook on the right pole (+X)
  const hookBaseX = CX + 33;
  const hookPts = [
    [hookBaseX, 82, CZ - 14],
    [hookBaseX + 4, 84, CZ - 10],
    [hookBaseX + 6, 82, CZ - 6],
    [hookBaseX + 6, 78, CZ - 5],
    [hookBaseX + 5, 79, CZ - 4],
  ];
  strand(g, hookPts, pal.ironMid, 0.55, 'metal');
  g.ellipsoid(hookBaseX + 6, 76, CZ - 5, 1.1, 1.1, 1.1, pal.brassBright, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Dark-oak folding trestle & honey-oak plank counter
    oakDark: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x452c18)),
    oakMid: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x613e22)),
    plankMid: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x9e6a38)),
    plankLight: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0xb88048)),

    // Segmented bamboo awning poles & carrying yoke
    bambooLight: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0xd1ba69)),
    bambooMid: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0xb59c4e)),
    bambooNode: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x7d682d)),

    // Woven wicker pack-baskets & hemp lashing ropes
    wickerLight: paint('thatch', 0xdeb878),
    wickerMid: paint('thatch', 0xc29655),
    wickerDark: paint('thatch', 0x8f6632),
    ropeMid: paint('plaster', 0xb89f72),

    // Striped crimson-and-ochre canvas canopy, cream trim & golden tassels
    canopyCrimson: paint('silk', 0xa82624),
    canopyCrimsonDark: paint('silk', 0x7a1a19),
    canopyOchre: paint('silk', 0xdb9c39),
    canopyOchreDark: paint('silk', 0xb07825),
    canvasCream: paint('silk', 0xede2c8),
    canvasLight: paint('silk', 0xf7efe0),
    tasselGold: paint('silk', 0xf0be4a),

    // Forged-iron hardware & burnished brass cleats/scale
    ironDark: paint('metal', 0x2b2f36),
    ironMid: paint('metal', 0x454b54),
    brassMid: paint('metal', 0xc99a3e),
    brassBright: paint('metal', 0xf0d07a),
  };

  // 1. Folding dark-oak X-trestle frame & rear carrying pole grounded at gy = 0
  buildFoldingTrestle(g, pal);

  // 2. Twin grounded woven wicker pack-baskets lashed underneath
  buildWickerPackBaskets(g, pal, isLod1);

  // 3. Clean open horizontal plank counter top at 0.78m with brass corner cleats
  buildCounterTop(g, pal);

  // 4. Twin bamboo awning poles, striped crimson-ochre canopy, brass scale & lantern hook
  buildCanopyAndPoleHardware(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
