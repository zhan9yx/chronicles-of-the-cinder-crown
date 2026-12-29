/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_charcoal_fish_grill_net.js
 * Session 4 Phase 2 Wave P2C03 (seat neon04):
 * Traditional forged-iron hinged wire fish-grilling basket with grounded wire feet,
 * cross-wire mesh lattice, brass sliding locking ring, and turned dark-oak long grip
 * handle with grounded collar. Clamped inside are two golden-charred whole grilled
 * river fish with crispy scored skin, dark grill lines, bright lemon slices tucked
 * into the scores, green dill and thyme sprigs, and flaky sea-salt crystals.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_charcoal_fish_grill_net';

export const spec = Object.freeze({
  id: entryId,
  name: '炭火烤鱼夹网',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'grill_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.474, 0.084, 0.216]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.474, 0.084, 0.216]),
      }),
    ]),
  }),
});

const VS = 0.006;

function stampLowerBasketAndFeet(g, pal) {
  // Strictly flat grounded forged-iron runner feet at gy = 0..1
  g.box(8, 0, 7, 42, 1, 8, pal.ironDark);
  g.box(8, 0, 35, 42, 1, 36, pal.ironDark);

  // Vertical riser legs joining runner feet to lower basket frame (y = 1..3)
  for (const lx of [10, 25, 40]) {
    g.box(lx, 1, 7, lx + 1, 3, 8, pal.iron);
    g.box(lx, 1, 35, lx + 1, 3, 36, pal.iron);
  }

  // Lower outer forged-iron hoop perimeter frame (y = 2..3, x = 3..47, z = 4..39)
  g.box(5, 2, 4, 45, 3, 5, pal.iron);
  g.box(5, 2, 38, 45, 3, 39, pal.iron);
  g.box(3, 2, 6, 4, 3, 37, pal.iron);
  g.box(46, 2, 6, 47, 3, 37, pal.iron);

  // Rounded corner knuckles
  for (const [cx, cz] of [[4, 5], [46, 5], [4, 38], [46, 38]]) {
    g.box(cx, 2, cz, cx, 3, cz, pal.ironBright);
  }

  // Lower cross-wire mesh lattice (y = 3)
  for (const wz of [9, 15, 21, 22, 28, 34]) {
    g.box(5, 3, wz, 45, 3, wz, pal.ironWire);
  }
  for (const wx of [9, 15, 21, 27, 33, 39, 44]) {
    g.box(wx, 3, 6, wx, 3, 37, pal.ironWire);
  }

  // Left-end forged hinge loops linking lower and upper basket halves
  for (const hz of [12, 30]) {
    g.box(1, 2, hz, 3, 3, hz + 2, pal.ironDark);
    g.box(1, 3, hz, 2, 12, hz + 2, pal.iron);
    g.box(2, 6, hz + 1, 2, 8, hz + 1, pal.brass);
  }
}

function stampGrilledRiverFish(g, cx, cz, yBase, dir, pal, isLod1) {
  // dir = 1: head toward +X (right), tail toward -X (left)
  // dir = -1: head toward -X (left), tail toward +X (right)
  const halfLen = 17.5;
  const maxRz = 5.0;
  const maxRy = 3.8;

  for (let dx = -19; dx <= 19; dx += 1) {
    // s runs from -1 (tail tip) to +1 (snout)
    const s = (dx * dir) / halfLen;
    if (s < -1.12 || s > 1.04) continue;

    const vx = Math.round(cx + dx);
    if (vx < 5 || vx > 46) continue;

    // Forked crispy charred tail fin (s from -1.12 to -0.78)
    if (s < -0.76) {
      const tailT = (-0.76 - s) / 0.36; // 0 at peduncle, 1 at fin tips
      const spread = 1.4 + tailT * 4.2;
      const notch = tailT > 0.38 ? (tailT - 0.38) * 3.1 : 0;
      for (let dz = -Math.ceil(spread); dz <= Math.ceil(spread); dz += 1) {
        const adz = Math.abs(dz);
        if (adz > spread || adz < notch) continue;
        const vz = Math.round(cz + dz);
        const fy = yBase + 3 + Math.round(Math.sin(dz * 0.5) * 0.4);
        const col = tailT > 0.62 ? pal.fishChar : pal.fishRoast;
        g.set(vx, fy, vz, col(vx, fy, vz));
        g.set(vx, fy - 1, vz, pal.fishChar(vx, fy - 1, vz));
      }
      continue;
    }

    // Tapered body envelope
    let widthFactor = 0;
    if (s >= 0) {
      // Mid-body to rounded snout
      widthFactor = Math.pow(Math.max(0, 1 - Math.pow(s / 1.04, 1.85)), 0.55);
    } else {
      // Mid-body tapering to caudal peduncle
      const t = -s / 0.76;
      widthFactor = Math.max(0.22, Math.pow(Math.max(0, 1 - t * t * 0.86), 0.7));
    }

    const rz = Math.max(1.1, maxRz * widthFactor);
    const ry = Math.max(1.1, maxRy * widthFactor);
    const cy = yBase + ry + 0.2;

    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry) + 1; dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nz = dz / rz;
        const ny = dy / ry;
        const r2 = nz * nz + ny * ny;
        if (r2 > 1.0) continue;

        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (vy < 4 || vy > 12 || vz < 5 || vz > 38) continue;

        const isTop = ny > 0.25;
        const isDorsalEdge = nz < -0.55;
        const isBelly = nz > 0.52;

        // Diagonal score slashes across the mid-body flank
        const scoreCoord = dx * dir * 0.75 + dz * 0.65;
        const inMidFlank = s > -0.45 && s < 0.48 && isTop && Math.abs(nz) < 0.78;
        const distScore1 = Math.abs(scoreCoord - 4.2);
        const distScore2 = Math.abs(scoreCoord + 0.5);
        const distScore3 = Math.abs(scoreCoord + 5.2);
        const isScoreGroove = inMidFlank && (distScore1 < 0.65 || distScore2 < 0.65 || distScore3 < 0.65);

        // Dark charcoal grill-bar sear lines aligned with upper transverse wires
        const isGrillLine = isTop && !isScoreGroove && ((vx - 9) % 6 === 0) && Math.abs(nz) < 0.85;

        // Head features: gill cover curve and roasted eye
        const isEye = s > 0.68 && s < 0.82 && Math.abs(dz + 1.2) < 1.1 && ny > 0.35;
        const isGill = Math.abs(s - 0.52) < 0.06 && ny > -0.1 && Math.abs(nz) < 0.8;

        let col = pal.fishGold;
        if (isEye) {
          col = pal.eyeDark;
        } else if (isGill) {
          col = pal.fishChar;
        } else if (isScoreGroove) {
          col = ny > 0.65 ? pal.fishMeat : pal.fishMeatWarm;
        } else if (isGrillLine) {
          col = pal.fishChar;
        } else if (isDorsalEdge) {
          col = pal.fishRoast;
        } else if (isBelly) {
          col = pal.fishBelly;
        } else if (ny > 0.65) {
          col = pal.fishGoldBright;
        }

        g.set(vx, vy, vz, col(vx, vy, vz));
      }
    }

    // Crisp roasted dorsal fin ridge along -Z back edge
    if (s > -0.35 && s < 0.32) {
      const finZ = Math.round(cz - rz - 0.6);
      const finY = Math.round(cy);
      if (finZ >= 5 && finZ <= 38) {
        g.set(vx, finY, finZ, pal.fishChar(vx, finY, finZ));
      }
    }
  }

  // Tuck 2 bright lemon half-slices directly into the diagonal score slashes
  const lemonOffsets = [
    { ox: 4.0 * dir, oz: -0.4 },
    { ox: -2.0 * dir, oz: 0.4 },
  ];
  for (const lo of lemonOffsets) {
    const lx = cx + lo.ox;
    const lz = cz + lo.oz;
    for (let h = 0; h <= 3; h += 1) {
      for (let t = -3; t <= 3; t += 1) {
        const d = Math.hypot(t, h);
        if (d > 3.1) continue;
        // Oriented diagonally along the fish score
        const vx = Math.round(lx + t * 0.65 * dir);
        const vz = Math.round(lz - t * 0.76);
        const vy = yBase + 6 + h;
        if (vx < 6 || vx > 45 || vz < 6 || vz > 37 || vy > 13) continue;
        const col = d >= 2.35
          ? pal.lemonRind
          : d >= 1.65
            ? pal.lemonPith
            : pal.lemonPulp;
        g.set(vx, vy, vz, col(vx, vy, vz));
      }
    }
  }

  // Green dill & thyme herb sprigs draped across the roasted fish
  const stemStart = [cx - 8 * dir, yBase + 7, cz + 1];
  const stemMid = [cx - 1 * dir, yBase + 8, cz - 1];
  const stemEnd = [cx + 7 * dir, yBase + 7, cz + 1];
  strand(g, [stemStart, stemMid, stemEnd], pal.herbStem);

  if (!isLod1) {
    // Feathery dill/thyme leaf clusters & flaky white sea-salt crystals (LOD0 only)
    const leafSpots = [
      [-7, 8, 2], [-6, 8, 0], [-4, 8, -2], [-2, 8, 1],
      [1, 8, -2], [3, 8, 1], [6, 8, -1], [8, 8, 2],
    ];
    for (const [ox, oy, oz] of leafSpots) {
      const fx = Math.round(cx + ox * dir);
      const fy = yBase + oy;
      const fz = Math.round(cz + oz);
      if (fx >= 6 && fx <= 45 && fz >= 6 && fz <= 37 && fy <= 12) {
        const col = (ox + oz) % 2 === 0 ? pal.herbBright : pal.herbLeaf;
        g.set(fx, fy, fz, col(fx, fy, fz));
      }
    }

    // Sparse sea-salt crystals on crispy golden skin
    const saltSpots = [
      [-10, 7, 0], [-5, 8, 2], [0, 8, 2], [5, 8, -2],
      [9, 7, 0], [-3, 8, -2], [2, 8, 2],
    ];
    for (const [sx, sy, sz] of saltSpots) {
      const vx = Math.round(cx + sx * dir);
      const vy = yBase + sy;
      const vz = Math.round(cz + sz);
      if (vx >= 6 && vx <= 45 && vz >= 6 && vz <= 37 && vy <= 12) {
        g.set(vx, vy, vz, pal.saltCrystal(vx, vy, vz));
      }
    }
  }
}

function stampUpperLidAndHandle(g, pal, isLod1) {
  // Upper hinged forged-iron hoop perimeter frame clamping over the fish (y = 12)
  g.box(5, 12, 4, 45, 12, 5, pal.iron);
  g.box(5, 12, 38, 45, 12, 39, pal.iron);
  g.box(3, 12, 6, 4, 12, 37, pal.iron);
  g.box(46, 12, 6, 47, 12, 37, pal.iron);

  // Corner knuckles on upper hoop
  for (const [cx, cz] of [[4, 5], [46, 5], [4, 38], [46, 38]]) {
    g.set(cx, 12, cz, pal.ironBright(cx, 12, cz));
  }

  // Upper cross-wire mesh lattice (y = 12)
  const upperLongWires = isLod1 ? [10, 21, 33] : [9, 15, 21, 22, 28, 34];
  const upperCrossWires = isLod1 ? [11, 21, 31, 41] : [9, 15, 21, 27, 33, 39, 44];
  for (const wz of upperLongWires) {
    g.box(5, 12, wz, 45, 12, wz, pal.ironWire);
  }
  for (const wx of upperCrossWires) {
    g.box(wx, 12, 6, wx, 12, 37, pal.ironWire);
  }

  // Twin forged-iron handle shafts converging from lower (y=3) & upper (y=12) frames
  // into the handle collar at x = 58, z = 21..22
  strand(g, [[47, 3, 18], [52, 3, 20], [58, 3, 21]], pal.iron, 0.7);
  strand(g, [[47, 3, 25], [52, 3, 23], [58, 3, 22]], pal.iron, 0.7);

  strand(g, [[47, 12, 18], [51, 9, 20], [54, 6, 21], [58, 5, 21]], pal.iron, 0.7);
  strand(g, [[47, 12, 25], [51, 9, 23], [54, 6, 22], [58, 5, 22]], pal.iron, 0.7);

  // Brass sliding locking ring encircling both shafts around x = 52..54
  g.box(52, 2, 19, 54, 7, 24, pal.brass);
  g.clearBox(52, 3, 20, 54, 6, 23);
  // Restore iron shafts inside the locking ring opening
  g.box(52, 3, 20, 54, 3, 23, pal.iron);
  g.box(52, 6, 21, 54, 6, 22, pal.iron);
  // Brass ring top thumb-tab & highlights
  g.box(52, 7, 21, 54, 8, 22, pal.brassBright);

  // Grounded forged-iron & brass handle collar at x = 58..61 reaching gy = 0
  g.box(58, 0, 19, 61, 6, 24, pal.ironDark);
  g.box(59, 1, 19, 60, 6, 24, pal.brass);
  // Wide stable collar foot pad at y = 0..1
  g.box(58, 0, 18, 61, 1, 25, pal.ironDark);

  // Turned dark-oak long grip handle extending x = 62..77 along z = 21.5
  for (let x = 62; x <= 77; x += 1) {
    const t = (x - 62) / 15;
    // Ergonomic lathe profile: swells gently in palm, tapers at neck and pommel
    const profileR = 2.4 + Math.sin(t * Math.PI) * 1.15 - (x === 65 || x === 74 ? 0.35 : 0);
    const isEndCap = x >= 76;
    const isBand = x === 62 || x === 75;
    const cy = 3.5;
    const cz = 21.5;

    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > profileR) continue;
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (vy < 0 || vy > 17 || vz < 1 || vz > 42) continue;
        const col = isEndCap
          ? pal.brass
          : isBand
            ? pal.brassDark
            : dy > 1
              ? pal.oakHighlight
              : dy < -1
                ? pal.oakDark
                : pal.oakMid;
        g.set(x, vy, vz, col(x, vy, vz));
      }
    }
  }

  // Flat grounded pommel rest under handle end (x = 74..76, y = 0..1) for balanced grounding
  g.box(74, 0, 20, 76, 1, 23, pal.oakDark);

  // Hanging brass eye-loop at the tip of the oak handle (x = 78..79)
  if (!isLod1) {
    g.box(78, 2, 20, 79, 5, 23, pal.brassBright);
    g.clearBox(78, 3, 21, 78, 4, 22);
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(80, 18, 44, VS);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const pal = {
    ironDark: paint('metal', 0x26292e),
    iron: paint('metal', 0x3b4048),
    ironWire: paint('metal', 0x4b525c),
    ironBright: paint('metal', 0x69727f),
    brass: paint('metal', 0xcf9e42),
    brassBright: paint('metal', 0xebc66c),
    brassDark: paint('metal', 0x916a24),
    oakDark: paint('timber', 0x382214),
    oakMid: paint('timber', 0x56351f),
    oakHighlight: paint('timber', 0x744b2c),
    fishGold: paint('glaze', 0xd18a32),
    fishGoldBright: paint('glaze', 0xe8a848),
    fishRoast: paint('glaze', 0x96511c),
    fishBelly: paint('glaze', 0xe6c88a),
    fishChar: paint('ashlar', 0x332016),
    fishMeat: paint('plaster', 0xf4ead4),
    fishMeatWarm: paint('glaze', 0xe2cca4),
    eyeDark: paint('glaze', 0x1c1816),
    lemonRind: paint('glaze', 0xe8bf22),
    lemonPith: paint('plaster', 0xf7f2df),
    lemonPulp: paint('glaze', 0xf6de52),
    herbStem: paint('silk', 0x285e2a),
    herbLeaf: paint('silk', 0x3a8238),
    herbBright: paint('silk', 0x5ca849),
    saltCrystal: paint('plaster', 0xf5f8fc),
  };

  // 1. Grounded iron grill-basket wire feet, lower frame, lattice & left hinge
  stampLowerBasketAndFeet(g, pal);

  // 2. Two golden-charred whole grilled river fish packed head-to-tail inside basket
  stampGrilledRiverFish(g, 25, 14, 4, 1, pal, isLod1);
  stampGrilledRiverFish(g, 25, 29, 4, -1, pal, isLod1);

  // 3. Upper hinged wire lid, twin converging shafts, brass locking ring & oak handle
  stampUpperLidAndHandle(g, pal, isLod1);

  // Subtle decorative turned brass pommel cap via lathe on the end-rest (unused import guard not needed if lathe used)
  lathe(g, 75, 21, [[0, 1.4], [1, 1.2]], pal.brassDark);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
