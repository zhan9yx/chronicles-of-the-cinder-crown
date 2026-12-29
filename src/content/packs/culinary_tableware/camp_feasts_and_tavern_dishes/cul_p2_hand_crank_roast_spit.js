/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_hand_crank_roast_spit.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Camp hand-crank rotisserie roast spit: twin forged-iron A-frame upright stanchions
 * with riveted cross-braces and brass bearing collars grounded at gy = 0, horizontal
 * iron spit bar with twin retaining tines and L-shaped hand-crank with turned-oak grip,
 * hearty golden-brown seasoned roast haunch bound with twine and studded with rosemary
 * and garlic, set over a river-stone hearth curb with dark charcoal ash bed and
 * hammered copper drip tray (no baked fire or smoke).
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c6_feast_hand_crank_roast_spit';

export const spec = Object.freeze({
  id: entryId,
  name: '手摇烤肉架',
  category: 'furnishing',
  subCategory: 'camp_cooking_rack',
  voxelSizeMeters: 0.008,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.42 }),
  serving: Object.freeze({ portions: 6, style: 'roast_spit' }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'camp_roast_spit',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_hand_crank_spit_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.42, z: 0.16 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  displayPort(
    'spit_center',
    'sock_hand_crank_spit_front',
    [0, 0.464, 0],
    [0.46, 0.24, 0.28],
    ['roast_platter', 'small_prop'],
    'surface'
  ),
  displayPort(
    'basting_rest',
    'sock_hand_crank_spit_front',
    [0.22, 0.192, 0.08],
    [0.22, 0.18, 0.22],
    ['bowl', 'mug', 'small_prop'],
    'surface'
  )
);

const VS = 0.008;
const GRID_W = 92;
const GRID_H = 68;
const GRID_D = 52;
const CX = 46;
const CZ = 26;
const SPIT_Y = 48;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the grounded oval river-stone hearth curb at gy = 0..7, dark matte
 * charcoal ash bed (zero fire/flame/smoke voxels), and hammered copper drip tray.
 */
function buildStoneHearthAndDripTray(g, pal, isLod1) {
  const hx = CX - 2;
  const hz = CZ;

  // 1. Grounded gravel & dark charcoal ash bed inside the hearth curb (gy = 0..3)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -27; dx <= 27; dx += 1) {
      const ell = (dx * dx) / (24.5 * 24.5) + (dz * dz) / (16.5 * 16.5);
      if (ell > 1.0) continue;

      const x = hx + dx;
      const z = hz + dz;
      const h = hash2D(x, z, 17);

      // Flat grounded dark ash floor at gy = 0..1
      g.set(x, 0, z, pal.ashDark(x, 0, z), 'soil');
      g.set(x, 1, z, (h > 0.55 ? pal.ashMid : pal.ashDark)(x, 1, z), 'soil');

      // Undulating matte charcoal lumps & pale wood-ash mounds at gy = 2..3
      if (ell < 0.82) {
        const lump = Math.sin(dx * 0.42 + dz * 0.31) * Math.cos(dz * 0.37 - dx * 0.23);
        if (lump > -0.25) {
          const ashFn = h > 0.72 ? pal.ashPale : h > 0.35 ? pal.charcoalMid : pal.charcoalBlack;
          g.set(x, 2, z, ashFn(x, 2, z), 'soil');
        }
        if (!isLod1 && lump > 0.48 && h > 0.45) {
          const pebbleFn = h > 0.78 ? pal.ashPale : pal.charcoalBlack;
          g.set(x, 3, z, pebbleFn(x, 3, z), 'stone');
        }
      }
    }
  }

  // 2. Oval ring of grounded rounded river cobbles forming the hearth curb (gy = 0..7)
  const stoneCount = 20;
  for (let i = 0; i < stoneCount; i += 1) {
    const theta = (i / stoneCount) * Math.PI * 2;
    const sx = hx + Math.cos(theta) * 24.0;
    const sz = hz + Math.sin(theta) * 16.0;
    const rx = 3.8 + (i % 3) * 0.45;
    const ry = 3.1 + ((i + 1) % 3) * 0.35;
    const rz = 3.4 + ((i + 2) % 2) * 0.4;
    const stoneFn =
      i % 4 === 0
        ? pal.stoneSlate
        : i % 4 === 1
          ? pal.stoneWarm
          : i % 4 === 2
            ? pal.stoneGrey
            : pal.stoneDark;

    for (let dy = 0; dy <= Math.ceil(ry * 2); dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const ny = (dy - ry * 0.85) / ry;
          const d = (dx * dx) / (rx * rx) + ny * ny + (dz * dz) / (rz * rz);
          if (d > 1.0) continue;
          const vx = Math.round(sx + dx);
          const vy = dy;
          const vz = Math.round(sz + dz);
          if (vx < 1 || vx >= GRID_W - 1 || vz < 1 || vz >= GRID_D - 1) continue;
          const cFn = vy >= ry * 1.4 ? pal.stoneHighlight : stoneFn;
          g.set(vx, vy, vz, cFn(vx, vy, vz), 'stone');
        }
      }
    }
  }

  // 3. Low forged-iron drip tray cradle bars over the ash bed (gy = 4)
  for (const bx of [hx - 12, hx, hx + 12]) {
    g.box(bx, 4, hz - 10, bx + 1, 4, hz + 10, pal.ironDark, 'metal');
  }

  // 4. Hammered copper drip tray resting on the cradle (gy = 5..8)
  const panX0 = hx - 16;
  const panX1 = hx + 16;
  const panZ0 = hz - 9;
  const panZ1 = hz + 9;

  // Pan floor at gy = 5 with glossy savory roast drippings pooled at gy = 6
  g.box(panX0, 5, panZ0, panX1, 5, panZ1, pal.copperMid, 'metal');
  for (let z = panZ0 + 1; z <= panZ1 - 1; z += 1) {
    for (let x = panX0 + 1; x <= panX1 - 1; x += 1) {
      const rEdge = Math.min(x - panX0, panX1 - x, z - panZ0, panZ1 - z);
      const dripFn = rEdge <= 2 ? pal.drippingDark : pal.drippingAmber;
      g.set(x, 6, z, dripFn(x, 6, z), 'glaze');
    }
  }

  // Flared copper walls & rolled rim (gy = 6..8)
  for (let y = 6; y <= 8; y += 1) {
    const out = y === 8 ? 1 : 0;
    const cFn = y === 8 ? pal.copperBright : pal.copperMid;
    g.box(panX0 - out, y, panZ0 - out, panX1 + out, y, panZ0 - out, cFn, 'metal');
    g.box(panX0 - out, y, panZ1 + out, panX1 + out, y, panZ1 + out, cFn, 'metal');
    g.box(panX0 - out, y, panZ0 - out, panX0 - out, y, panZ1 + out, cFn, 'metal');
    g.box(panX1 + out, y, panZ0 - out, panX1 + out, y, panZ1 + out, cFn, 'metal');
  }
}

/**
 * Builds twin forged-iron A-frame upright stanchions grounded at gy = 0 with
 * riveted cross-braces, rear tie-bar, decorative top finials, and brass bearing collars.
 */
function buildIronAFrames(g, pal) {
  const leftX = CX - 32;
  const rightX = CX + 28;

  for (const sx of [leftX, rightX]) {
    // Broad forged iron pad feet grounded flat on gy = 0..1 at front and back
    for (const side of [-1, 1]) {
      const footZ = CZ + side * 18;
      g.box(sx - 2, 0, footZ - 2, sx + 2, 1, footZ + 2, pal.ironDark, 'metal');

      // Splayed A-frame leg rising from pad foot to the top apex yoke
      const legPts = [
        [sx, 1, footZ],
        [sx, 18, CZ + side * 12],
        [sx, 36, CZ + side * 6],
        [sx, 50, CZ + side * 2],
        [sx, 56, CZ],
      ];
      strand(g, legPts, pal.ironMid, 1.05, 'metal');
    }

    // Forged apex yoke & vertical diamond finial above the bearing (gy = 56..62)
    g.box(sx - 1, 55, CZ - 2, sx + 1, 58, CZ + 2, pal.ironDark, 'metal');
    strand(
      g,
      [
        [sx, 58, CZ],
        [sx, 62, CZ],
      ],
      pal.ironHighlight,
      0.8,
      'metal'
    );

    // Lower and upper riveted horizontal cross-braces
    g.box(sx - 1, 16, CZ - 13, sx + 1, 17, CZ + 13, pal.ironDark, 'metal');
    g.box(sx - 1, 35, CZ - 7, sx + 1, 36, CZ + 7, pal.ironDark, 'metal');

    // Raised forged brass/iron rivet heads at the cross-brace joints
    for (const [ry, rz] of [
      [16, -12],
      [16, 12],
      [35, -6],
      [35, 6],
    ]) {
      g.set(sx - 2, ry, CZ + rz, pal.ironHighlight(sx - 2, ry, CZ + rz), 'metal');
      g.set(sx + 2, ry, CZ + rz, pal.ironHighlight(sx + 2, ry, CZ + rz), 'metal');
    }

    // Turned burnished brass bearing collar around the spit axis at gy = SPIT_Y
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 1.3 && r <= 3.1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const cFn = r >= 2.3 ? pal.brassBright : pal.brassMid;
            g.set(sx + dx, SPIT_Y + dy, CZ + dz, cFn(sx + dx, SPIT_Y + dy, CZ + dz), 'metal');
          }
        }
      }
    }
  }

  // Rear longitudinal forged-iron stabilizer tie-bar connecting the two A-frames
  g.box(leftX, 16, CZ - 13, rightX, 17, CZ - 12, pal.ironDark, 'metal');

  // Compact forged-iron side basting shelf bracket on the right front leg (+X, +Z)
  // visually anchoring the basting_rest port at y ~ 0.18m (gy = 22)
  const shelfX0 = rightX - 1;
  const shelfX1 = rightX + 9;
  const shelfZ0 = CZ + 8;
  const shelfZ1 = CZ + 17;
  g.box(shelfX0, 22, shelfZ0, shelfX1, 23, shelfZ1, pal.ironMid, 'metal');
  strand(
    g,
    [
      [rightX, 14, CZ + 14],
      [rightX + 7, 22, CZ + 14],
    ],
    pal.ironDark,
    0.75,
    'metal'
  );
}

/**
 * Builds the horizontal forged-iron rotisserie spit bar, twin retaining spit forks,
 * and the L-shaped hand-crank with turned-oak wooden grip on the right (+X) side.
 */
function buildSpitAndHandCrank(g, pal) {
  const spitX0 = CX - 36;
  const spitX1 = CX + 34;

  // Main horizontal iron spit shaft at gy = SPIT_Y
  g.box(spitX0, SPIT_Y, CZ, spitX1, SPIT_Y + 1, CZ + 1, pal.ironHighlight, 'metal');

  // Tapered forged left end cap
  g.ellipsoid(spitX0, SPIT_Y + 0.5, CZ + 0.5, 1.5, 1.5, 1.5, pal.ironDark, 'metal');

  // Twin forged retaining tine forks pinning the roast haunch on the spit
  for (const [fx, dir] of [
    [CX - 18, 1],
    [CX + 13, -1],
  ]) {
    g.ellipsoid(fx, SPIT_Y + 0.5, CZ + 0.5, 1.6, 2.0, 2.0, pal.ironDark, 'metal');
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [fx, SPIT_Y + 0.5, CZ + 0.5],
          [fx + dir * 2, SPIT_Y + s * 3, CZ + s * 2],
          [fx + dir * 6, SPIT_Y + s * 3, CZ + s * 2],
        ],
        pal.ironHighlight,
        0.55,
        'metal'
      );
    }
  }

  // L-shaped forged-iron hand-crank arm on the right side (+X)
  const crankArm = [
    [spitX1, SPIT_Y + 0.5, CZ + 0.5],
    [spitX1, SPIT_Y + 11, CZ + 3],
    [spitX1 + 2, SPIT_Y + 11, CZ + 3],
  ];
  strand(g, crankArm, pal.ironMid, 0.9, 'metal');

  // Turned-oak wooden crank handle extending outward along +X (x = spitX1+2 .. spitX1+10)
  const gripY = SPIT_Y + 11;
  const gripZ = CZ + 3;
  for (let gx = spitX1 + 2; gx <= spitX1 + 10; gx += 1) {
    const t = (gx - (spitX1 + 2)) / 8;
    const rad = 1.65 + Math.sin(t * Math.PI) * 0.55;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.hypot(dy, dz) > rad) continue;
        const isFerrule = gx === spitX1 + 2 || gx === spitX1 + 10;
        const cFn = isFerrule
          ? pal.brassBright
          : dy > 0
            ? pal.oakLight
            : pal.oakDark;
        g.set(gx, gripY + dy, gripZ + dz, cFn(gx, gripY + dy, gripZ + dz), isFerrule ? 'metal' : 1);
      }
    }
  }
}

/**
 * Sculpts the hearty golden-brown seasoned roast haunch skewered on the central
 * spit bar, bound with butcher's twine and studded with rosemary and garlic.
 */
function buildRoastHaunch(g, pal, isLod1) {
  const rxCenter = CX - 3;
  const ryCenter = SPIT_Y + 0.5;
  const rzCenter = CZ + 0.5;

  // 1. Plump, organically tapered roast haunch body
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -15; dx <= 14; dx += 1) {
        const nx = dx / 14.5;
        // Plumper shoulder toward -X, tapering cleanly toward the shank bone on +X
        const taper = 1.08 - 0.34 * Math.max(0, nx) - 0.12 * Math.max(0, -nx);
        const ry = 8.4 * taper;
        const rz = 8.8 * taper;

        // Subtle organic contour lumps
        const lump = 0.06 * Math.sin(dx * 0.55 + dz * 0.4) * Math.cos(dy * 0.5);
        const d = nx * nx + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) + lump;
        if (d > 1.0) continue;

        const x = Math.round(rxCenter + dx);
        const y = Math.round(ryCenter + dy);
        const z = Math.round(rzCenter + dz);

        // Diamond-scored crispy fat cap along the upper shoulder
        const isScoreLine =
          dy >= 3 &&
          d >= 0.78 &&
          (Math.abs((dx + dz) % 5) === 0 || Math.abs((dx - dz) % 5) === 0);

        const h = hash2D(x * 3 + y, z * 5 - y, 61);
        let colorFn = pal.roastGolden;
        let mat = 'glaze';

        if (isScoreLine) {
          colorFn = pal.roastChar;
          mat = 1;
        } else if (dy >= 4.5 && dx < 6) {
          // Crisp golden crackling fat cap
          colorFn = h > 0.45 ? pal.roastCrackling : pal.roastHoney;
        } else if (dy >= 1) {
          colorFn = h > 0.6 ? pal.roastMahogany : pal.roastGolden;
        } else if (dy <= -4) {
          colorFn = pal.roastDeep;
        } else {
          colorFn = h > 0.5 ? pal.roastGolden : pal.roastHoney;
        }

        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }

  // 2. Exposed roasted shank knuckle bone cuff protruding on the +X end
  const boneX = rxCenter + 13;
  g.ellipsoid(boneX, ryCenter, rzCenter, 2.8, 2.3, 2.3, pal.boneIvory, 1);
  g.ellipsoid(boneX + 2.2, ryCenter + 0.5, rzCenter - 0.5, 1.5, 1.5, 1.5, pal.boneTip, 1);

  // 3. Circumferential butcher's twine trussing loops (simplified in LOD1)
  const twineXs = isLod1 ? [-7, 2] : [-10, -5, 0, 5, 9];
  for (const tdx of twineXs) {
    const nx = tdx / 14.5;
    const taper = 1.08 - 0.34 * Math.max(0, nx) - 0.12 * Math.max(0, -nx);
    const rLoopY = 8.4 * taper * Math.sqrt(Math.max(0.1, 1 - nx * nx)) + 0.4;
    const rLoopZ = 8.8 * taper * Math.sqrt(Math.max(0.1, 1 - nx * nx)) + 0.4;

    const ringPts = [];
    for (let i = 0; i <= 20; i += 1) {
      const ang = (i / 20) * Math.PI * 2;
      ringPts.push([
        rxCenter + tdx,
        ryCenter + Math.sin(ang) * rLoopY,
        rzCenter + Math.cos(ang) * rLoopZ,
      ]);
    }
    strand(g, ringPts, pal.twineLight, 0, 1);
  }

  // 4. Studded roasted garlic cloves & fresh rosemary herb needles across the roast (LOD0)
  const herbSpots = [
    [-9, 6, 3],
    [-4, 7, -2],
    [1, 6, 4],
    [6, 5, -3],
    [-7, 2, 7],
    [2, 2, -7],
    [-2, 7, 1],
    [4, 6, 2],
    [-11, 4, -4],
    [7, 3, 4],
  ];

  for (let i = 0; i < herbSpots.length; i += 1) {
    if (isLod1 && i % 2 === 1) continue;
    const [hdx, hdy, hdz] = herbSpots[i];
    const hx = Math.round(rxCenter + hdx);
    const hy = Math.round(ryCenter + hdy);
    const hz = Math.round(rzCenter + hdz);

    if (i % 3 === 0) {
      // Roasted ivory-gold garlic clove studded into the crust
      g.set(hx, hy, hz, pal.garlicClove(hx, hy, hz), 'plaster');
      g.set(hx, hy + 1, hz, pal.garlicTip(hx, hy + 1, hz), 'plaster');
    } else {
      // Fresh pine-green rosemary needles tucked under the twine
      g.set(hx, hy, hz, pal.rosemaryDeep(hx, hy, hz), 'foliage');
      g.set(hx + 1, hy + 1, hz, pal.rosemaryBright(hx + 1, hy + 1, hz), 'foliage');
      if (!isLod1) {
        g.set(hx - 1, hy + 1, hz + 1, pal.rosemaryMid(hx - 1, hy + 1, hz + 1), 'foliage');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const pal = {
    // River-stone hearth curb & matte charcoal ash bed (no fire/smoke)
    stoneSlate: paint('ashlar', 0x6c737a),
    stoneWarm: paint('ashlar', 0x877b6c),
    stoneGrey: paint('ashlar', 0x7a7a78),
    stoneDark: paint('ashlar', 0x525559),
    stoneHighlight: paint('ashlar', 0x9c988e),
    ashDark: paint('plaster', 0x2a292d),
    ashMid: paint('plaster', 0x3f3e42),
    ashPale: paint('plaster', 0x6b6a6e),
    charcoalBlack: paint('ashlar', 0x1e1d20),
    charcoalMid: paint('ashlar', 0x333036),

    // Forged iron A-frame, brass bearing collars & hammered copper drip tray
    ironDark: paint('metal', 0x2e3136),
    ironMid: paint('metal', 0x43484f),
    ironHighlight: paint('metal', 0x626973),
    brassMid: paint('metal', 0xc7983e),
    brassBright: paint('metal', 0xebd078),
    copperMid: paint('metal', 0xb86234),
    copperBright: paint('metal', 0xd9824c),
    drippingAmber: paint('glaze', 0x733014),
    drippingDark: paint('glaze', 0x451909),

    // Turned-oak crank grip
    oakDark: paint('timber', 0x613c1e),
    oakLight: paint('timber', 0x996537),

    // Seasoned golden-brown roast haunch, crackling, twine, garlic & rosemary
    roastGolden: paint('glaze', 0xc76e24),
    roastHoney: paint('glaze', 0xde8e38),
    roastMahogany: paint('glaze', 0x944215),
    roastDeep: paint('glaze', 0x6e2d0e),
    roastChar: paint('ashlar', 0x421a0a),
    roastCrackling: paint('glaze', 0xebc078),
    boneIvory: paint('plaster', 0xe8dac0),
    boneTip: paint('plaster', 0xcfba99),
    twineLight: paint('silk', 0xebdec2),
    garlicClove: paint('plaster', 0xf2e4c2),
    garlicTip: paint('plaster', 0xd4b67c),
    rosemaryDeep: paint('silk', 0x265e2d),
    rosemaryMid: paint('silk', 0x3d8240),
    rosemaryBright: paint('silk', 0x5aa655),
  };

  // 1. River-stone hearth curb grounded at gy = 0, dark charcoal ash bed & copper drip tray
  buildStoneHearthAndDripTray(g, pal, isLod1);

  // 2. Twin forged-iron A-frame stanchions grounded at gy = 0 with brass bearing collars
  buildIronAFrames(g, pal);

  // 2b. Side oak basting-rest shelf mounted on the right A-frame cross-brace (top y = 24*0.008 = 0.192m)
  g.box(72, 22, 30, 82, 22, 42, pal.oakDark, 'timber');
  g.box(72, 23, 30, 82, 23, 42, pal.oakLight, 'timber');
  g.box(75, 19, 34, 79, 21, 38, pal.ironDark, 'metal');

  // 3. Horizontal rotisserie spit bar, retaining forks & L-shaped oak-grip hand-crank
  buildSpitAndHandCrank(g, pal);

  // 4. Seasoned golden-brown roast haunch bound with twine and studded with rosemary & garlic
  buildRoastHaunch(g, pal, isLod1);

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
