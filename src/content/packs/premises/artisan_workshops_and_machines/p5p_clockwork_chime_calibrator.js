/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5p_clockwork_chime_calibrator.js
 * Phase 5 Wave P5A35 - c11_mch_clockwork_chime_calibrator (发条音簧校准台 / Clockwork Chime Calibrator).
 * Hard-surface micro-voxel horological workshop instrument sculpted at VS = 0.016m:
 * sturdy turned-walnut drawer instrument bench grounded flat at y = 0 with forged-brass
 * sabots and cup pulls, topped by an upright brass arch gantry suspending nine graduated
 * mithril and brass chime reeds and dual reference tuning forks (metallic_forged) with
 * luminous harmonic resonance nodes (emissive_rune), a three-wheel toothed clockwork gear
 * train with hand calibration crank, a domed-crystal micrometer dial gauge
 * (translucent_crystal), and a notched cradle holding a turned calibration mallet.
 * Pure hard-surface sculpture: zero liquids, textiles, or botanical parts.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c11_mch_clockwork_chime_calibrator';
export const id = entryId;

const VS = 0.016;
const DIM_X = 86;
const DIM_Y = 84;
const DIM_Z = 54;

const CX = 43;
const CZ = 27;

const SIZE_M = Object.freeze([1.34, 1.32, 0.84]);

export const spec = Object.freeze({
  id: entryId,
  name: '发条音簧校准台',
  nameEn: 'Clockwork Chime Calibrator',
  category: 'prop',
  subCategory: 'artisan_workshop_machine',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'workshop_machine',
      'clockwork_calibrator',
      'chime_bench',
      'artisan_prop',
      'prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_workshop_machine',
  subcategory: 'clockwork_chime_calibrator',
  functionalSlotType: 'horology_calibration_bench',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chime_calibrator_operate',
      kind: 'use',
      role: 'calibrate_clockwork_chimes',
      actionId: 'use_chime_calibrator',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.72, z: 0.34 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.86 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Dark seasoned walnut cabinet bench & mallet shaft (matte solid)
  walnutAbyss: 0x2b1910,
  walnutDeep: 0x452819,
  walnutMid: 0x663c24,
  walnutWarm: 0x855233,
  walnutHighlight: 0xa66d46,
  slateInlay: 0x242830,
  ivoryMallet: 0xede3cf,

  // Forged brass arch gantry, gears, dial bezel & crank (metallic_forged)
  brassAbyss: 0x4d3614,
  brassDeep: 0x7d5a20,
  brassMid: 0xb08230,
  brassBright: 0xdba946,
  brassHighlight: 0xf5cf71,

  // Mithril chime reeds, tuning forks & blued-steel axles (metallic_forged)
  mithrilDeep: 0x7d8fa8,
  mithrilMid: 0xb4c6de,
  mithrilBright: 0xe3eefc,
  steelBlue: 0x334766,

  // Micrometer enamel dial face & crystal glass cover
  dialCream: 0xf2ead8,
  dialTick: 0x24201d,
  dialNeedle: 0xb91c1c,
  crystalLens: 0xcbe6f7,

  // Acoustic harmonic resonance nodes (emissive_rune)
  runeCyan: 0x38bdf8,
  runeIce: 0xe0f2fe,
  runeGold: 0xfbbf24,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function stampBox(g, x0, y0, z0, x1, y1, z1, colorEval, mat = MAT_SOLID) {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.ceil(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.ceil(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.ceil(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const hex = typeof colorEval === 'function' ? colorEval(x, y, z) : colorEval;
        setV(g, x, y, z, hex, mat);
      }
    }
  }
}

/**
 * Builds the sturdy turned-walnut drawer instrument bench grounded flat at y = 0,
 * with brass sabots, H-stretchers, three front drawers with brass cup pulls,
 * and a beveled slate-inlaid sounding tabletop (y = 39..42).
 */
function buildWalnutInstrumentBench(g, walnutPaint, brassPaint, isLod1) {
  // 1. Four sturdy turned walnut legs grounded flat at y = 0..38 with brass sabots
  const legCenters = [
    [12, 10],
    [73, 10],
    [12, 43],
    [73, 43],
  ];
  for (const [lx, lz] of legCenters) {
    for (let py = 0; py <= 38; py += 1) {
      const isSabot = py <= 3;
      const isCollar = py === 4 || py === 12 || py === 23;
      const hw = isSabot ? 2.6 : isCollar ? 2.8 : 2.3;
      const span = Math.ceil(hw);
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (Math.hypot(dx, dz) > hw) continue;
          const px = lx + dx;
          const pz = lz + dz;
          if (isSabot) {
            setV(g, px, py, pz, py === 3 ? PAL.brassBright : brassPaint(px, py, pz), MAT_FORGED);
          } else {
            setV(g, px, py, pz, isCollar ? PAL.walnutHighlight : walnutPaint(px, py, pz), MAT_SOLID);
          }
        }
      }
    }
  }

  // Lower H-stretcher rails locking all four legs firmly together (y = 8..10)
  stampBox(g, 12, 8, 9, 13, 10, 44, walnutPaint, MAT_SOLID);
  stampBox(g, 72, 8, 9, 73, 10, 44, walnutPaint, MAT_SOLID);
  stampBox(g, 13, 8, 25, 72, 10, 28, walnutPaint, MAT_SOLID);

  // 2. Walnut drawer cabinet box (y = 25..38, x = 10..75, z = 8..45)
  stampBox(g, 10, 25, 8, 75, 38, 45, walnutPaint, MAT_SOLID);

  // Three front recessed tool drawers on the +Z cabinet face (z = 45)
  const drawerXs = [
    [14, 31],
    [34, 51],
    [54, 71],
  ];
  for (const [x0, x1] of drawerXs) {
    // Carve crisp 1-voxel perimeter shadow groove around each drawer face via g.clear()
    for (let x = x0; x <= x1; x += 1) {
      clearV(g, x, 27, 45);
      clearV(g, x, 36, 45);
    }
    for (let y = 27; y <= 36; y += 1) {
      clearV(g, x0, y, 45);
      clearV(g, x1, y, 45);
    }
    // Raised walnut drawer panel & brass cup pull handle
    stampBox(g, x0 + 1, 28, 45, x1 - 1, 35, 45, PAL.walnutWarm, MAT_SOLID);
    const midX = Math.round((x0 + x1) * 0.5);
    for (let dx = -2; dx <= 2; dx += 1) {
      setV(g, midX + dx, 31, 46, Math.abs(dx) === 2 ? PAL.brassDeep : PAL.brassBright, MAT_FORGED);
      setV(g, midX + dx, 32, 46, PAL.brassHighlight, MAT_FORGED);
    }
    if (!isLod1) {
      // Brass index-card label frame above each pull
      setV(g, midX - 1, 34, 46, PAL.brassMid, MAT_FORGED);
      setV(g, midX, 34, 46, PAL.dialCream, 'plaster');
      setV(g, midX + 1, 34, 46, PAL.brassMid, MAT_FORGED);
    }
  }

  // 3. Beveled tabletop & recessed dark-slate acoustic sounding inlay (y = 39..42)
  stampBox(g, 8, 39, 6, 77, 41, 47, walnutPaint, MAT_SOLID);
  stampBox(g, 9, 42, 7, 76, 42, 46, PAL.walnutWarm, MAT_SOLID);
  // Recessed dark acoustic slate mat across the work deck center
  stampBox(g, 13, 42, 11, 72, 42, 42, PAL.slateInlay, 'stone');

  // Forged-brass protective corner edge guards on all 4 tabletop corners
  for (const cx of [8, 77]) {
    const sx = cx === 8 ? 1 : -1;
    for (const cz of [6, 47]) {
      const sz = cz === 6 ? 1 : -1;
      for (let i = 0; i < 4; i += 1) {
        setV(g, cx + sx * i, 41, cz, PAL.brassBright, MAT_FORGED);
        setV(g, cx, 41, cz + sz * i, PAL.brassBright, MAT_FORGED);
        setV(g, cx + sx * i, 40, cz, PAL.brassMid, MAT_FORGED);
        setV(g, cx, 40, cz + sz * i, PAL.brassMid, MAT_FORGED);
      }
    }
  }
}

/**
 * Builds the upright forged-brass arch gantry suspending nine graduated-length
 * mithril and brass chime reeds and dual reference tuning forks.
 */
function buildBrassArchAndChimeReeds(g, brassPaint, isLod1) {
  const archZ = 17;

  // 1. Twin fluted forged-brass gantry columns rising from the tabletop (y = 42..73)
  for (const colX of [14, 71]) {
    // Turned brass pedestal foot on deck
    stampBox(g, colX - 3, 42, archZ - 3, colX + 3, 44, archZ + 3, PAL.brassMid, MAT_FORGED);
    for (let py = 45; py <= 72; py += 1) {
      const isRing = py === 46 || py === 58 || py === 71;
      const r = isRing ? 2.4 : 1.85;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > r) continue;
          const col = isRing ? PAL.brassHighlight : brassPaint(colX + dx, py, archZ + dz);
          setV(g, colX + dx, py, archZ + dz, col, MAT_FORGED);
        }
      }
    }
    // Decorative brass scroll knee-bracket bracing each column to the tabletop
    strand(
      g,
      [
        [colX, 50, archZ + 2],
        [colX, 45, archZ + 6],
        [colX, 43, archZ + 8],
      ],
      PAL.brassBright,
      0.7,
      MAT_FORGED
    );
  }

  // 2. Arched forged-brass upper gantry beam spanning x = 14..71 (y = 73..79)
  for (let x = 14; x <= 71; x += 1) {
    const u = (x - 14) / 57;
    const archRise = Math.round(Math.sin(u * Math.PI) * 5.2);
    const barY = 73 + archRise;
    for (let dz = -1; dz <= 1; dz += 1) {
      setV(g, x, barY, archZ + dz, dz === 1 ? PAL.brassHighlight : PAL.brassMid, MAT_FORGED);
      setV(g, x, barY + 1, archZ + dz, PAL.brassBright, MAT_FORGED);
    }
    // Lower horizontal suspension rail bar at y = 73 across x = 15..70
    setV(g, x, 73, archZ, PAL.brassDeep, MAT_FORGED);
    setV(g, x, 74, archZ, PAL.brassBright, MAT_FORGED);
  }

  // Central acoustic lyre crest finial atop the brass arch (y = 79..83)
  strand(g, [[CX - 3, 79, archZ], [CX, 82, archZ], [CX + 3, 79, archZ]], PAL.brassHighlight, 0.65, MAT_FORGED);
  setV(g, CX, 83, archZ, PAL.runeGold, MAT_EMISSIVE);

  // 3. Nine graduated-length mithril & brass chime reeds suspended from y = 73
  const reedCount = 9;
  for (let i = 0; i < reedCount; i += 1) {
    const rx = 18 + i * 4;
    const bottomY = 47 + Math.round(i * 1.9); // smooth acoustic pitch staircase
    const isMithril = i % 2 === 0;
    const bodyCol = isMithril ? PAL.mithrilMid : PAL.brassMid;
    const edgeCol = isMithril ? PAL.mithrilBright : PAL.brassHighlight;

    // Suspension brass pin lug at y = 73..72
    setV(g, rx, 73, archZ + 1, PAL.brassHighlight, MAT_FORGED);
    setV(g, rx, 72, archZ, PAL.steelBlue, MAT_FORGED);

    // Chime reed bar descending cleanly to bottomY
    for (let py = bottomY; py <= 71; py += 1) {
      setV(g, rx, py, archZ, bodyCol, MAT_FORGED);
      setV(g, rx + 1, py, archZ, edgeCol, MAT_FORGED);
      setV(g, rx, py, archZ + 1, edgeCol, MAT_FORGED);
    }
    // Subtle luminous harmonic nodal band on the middle three calibrated chimes
    if (i >= 3 && i <= 5) {
      const nodeY = bottomY + 5;
      setV(g, rx, nodeY, archZ + 1, i === 4 ? PAL.runeIce : PAL.runeCyan, MAT_EMISSIVE);
      setV(g, rx + 1, nodeY, archZ + 1, PAL.runeCyan, MAT_EMISSIVE);
    }
    if (!isLod1) {
      // Micro-tuning slider collar near each chime's lower tip
      setV(g, rx, bottomY + 1, archZ + 1, PAL.brassDeep, MAT_FORGED);
    }
  }

  // 4. Two upright mithril reference tuning forks mounted on the right side of the gantry
  const forkSpecs = [
    { fx: 58, stemTop: 51, tineTop: 65, spread: 2 },
    { fx: 65, stemTop: 50, tineTop: 61, spread: 2 },
  ];
  for (const fk of forkSpecs) {
    // Brass resonance socket base on tabletop (y = 43..45)
    stampBox(g, fk.fx - 2, 43, archZ - 2, fk.fx + 2, 45, archZ + 2, PAL.brassMid, MAT_FORGED);
    // Stem
    for (let py = 46; py <= fk.stemTop; py += 1) {
      setV(g, fk.fx, py, archZ, PAL.mithrilMid, MAT_FORGED);
    }
    // U-shaped fork prongs
    for (const side of [-1, 1]) {
      strand(
        g,
        [
          [fk.fx, fk.stemTop, archZ],
          [fk.fx + side * fk.spread, fk.stemTop + 2, archZ],
          [fk.fx + side * fk.spread, fk.tineTop, archZ],
        ],
        PAL.mithrilBright,
        0,
        MAT_FORGED
      );
      setV(g, fk.fx + side * fk.spread, fk.tineTop + 1, archZ, PAL.runeCyan, MAT_EMISSIVE);
    }
  }
}

/**
 * Stamps a toothed vertical clockwork gear wheel in the XY plane with pierced
 * spokes carved via g.clear().
 */
function stampClockworkGear(g, cx, cy, cz, radius, teethCount, gearCol, rimCol, isLod1) {
  const span = Math.ceil(radius + 2);
  for (let dy = -span; dy <= span; dy += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const tooth = Math.cos(a * teethCount) > 0.25 ? 1.15 : 0;
      const outer = radius + tooth;
      if (r > outer) continue;
      // Pierced wheel spokes inside the rim (leaving genuine open air gaps)
      const inSpokeZone = r > 1.8 && r < radius - 1.5;
      const onSpoke = Math.abs(Math.sin(a * 2)) < 0.28;
      if (inSpokeZone && !onSpoke) continue;
      const col = r > radius - 0.5 ? rimCol : gearCol;
      setV(g, cx + dx, cy + dy, cz, col, MAT_FORGED);
      if (!isLod1 && r <= radius) {
        setV(g, cx + dx, cy + dy, cz - 1, PAL.brassDeep, MAT_FORGED);
      }
    }
  }
  // Blued-steel pivot axle hub
  setV(g, cx, cy, cz, PAL.steelBlue, MAT_FORGED);
  setV(g, cx, cy, cz + 1, PAL.mithrilBright, MAT_FORGED);
}

/**
 * Builds the three-wheel meshing clockwork gear train & hand calibration crank
 * on the left tabletop, the micrometer dial gauge at center-right, and the
 * wooden calibration mallet cradle on the front-right deck.
 */
function buildClockworkMechanismDialAndMallet(g, walnutPaint, isLod1) {
  // 1. Forged-brass gear train housing frame on left deck (x = 12..30, z = 28..38, y = 43..57)
  stampBox(g, 13, 43, 29, 31, 44, 38, PAL.brassDeep, MAT_FORGED);
  // Twin vertical brass gear-cage bridge plates
  for (const pz of [30, 37]) {
    for (let py = 45; py <= 55; py += 1) {
      setV(g, 15, py, pz, PAL.brassMid, MAT_FORGED);
      setV(g, 29, py, pz, PAL.brassMid, MAT_FORGED);
    }
    for (let px = 15; px <= 29; px += 1) {
      setV(g, px, 55, pz, PAL.brassBright, MAT_FORGED);
    }
  }

  // Three meshing toothed clockwork gears inside the brass cage
  stampClockworkGear(g, 19, 50, 34, 5.2, 12, PAL.brassMid, PAL.brassHighlight, isLod1);
  stampClockworkGear(g, 27, 52, 33, 3.6, 10, PAL.mithrilMid, PAL.mithrilBright, isLod1);
  stampClockworkGear(g, 25, 46, 35, 2.5, 8, PAL.brassBright, PAL.brassHighlight, isLod1);

  // Horizontal steel drive shaft connecting the main gear out through -X to the hand crank
  for (let px = 7; px <= 19; px += 1) {
    setV(g, px, 50, 34, PAL.steelBlue, MAT_FORGED);
  }
  // Forged-brass S-shaped hand calibration crank & turned walnut grip handle (x = 2..8)
  strand(
    g,
    [
      [7, 50, 34],
      [7, 56, 34],
      [3, 56, 34],
    ],
    PAL.brassBright,
    0.75,
    MAT_FORGED
  );
  for (let px = 2; px <= 5; px += 1) {
    setV(g, px, 56, 34, walnutPaint(px, 56, 34), MAT_SOLID);
    setV(g, px, 57, 34, PAL.walnutHighlight, MAT_SOLID);
  }

  // 2. Micrometer graduated dial gauge mounted front-center-right (x = 46, y = 51, z = 34)
  const dialX = 46;
  const dialY = 51;
  const dialZ = 34;
  // Brass pedestal neck anchored to tabletop (y = 43..46)
  stampBox(g, dialX - 2, 43, dialZ - 2, dialX + 2, 46, dialZ + 2, PAL.brassMid, MAT_FORGED);

  // Circular brass bezel housing (r = 5.6), cream enamel dial face, ticks, needle & crystal lens
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 5.8) continue;
      const px = dialX + dx;
      const py = dialY + dy;
      if (r > 4.6) {
        setV(g, px, py, dialZ - 1, PAL.brassDeep, MAT_FORGED);
        setV(g, px, py, dialZ, PAL.brassBright, MAT_FORGED);
        setV(g, px, py, dialZ + 1, PAL.brassHighlight, MAT_FORGED);
      } else {
        setV(g, px, py, dialZ - 1, PAL.brassDeep, MAT_FORGED);
        const isTick = !isLod1 && r > 3.5 && (Math.abs(dx) === 0 || Math.abs(dy) === 0 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0.5);
        setV(g, px, py, dialZ, isTick ? PAL.dialTick : PAL.dialCream, isTick ? 'iron' : 'glaze');
        // Clear domed crystal dial lens cover
        if (r < 4.2) {
          setV(g, px, py, dialZ + 1, PAL.crystalLens, MAT_CRYSTAL);
        }
      }
    }
  }
  // Crimson-tipped blued-steel calibration pointer needle & harmonic lock rune dot
  strand(
    g,
    [
      [dialX, dialY, dialZ],
      [dialX + 3, dialY + 2, dialZ],
    ],
    PAL.dialNeedle,
    0,
    MAT_FORGED
  );
  setV(g, dialX, dialY, dialZ, PAL.steelBlue, MAT_FORGED);
  setV(g, dialX, dialY + 3, dialZ, PAL.runeCyan, MAT_EMISSIVE);

  // 3. Notched wooden mallet cradle & chime calibration mallet on front-right deck (x = 59..73, z = 31..40)
  for (const rx of [62, 70]) {
    // Notched walnut & brass cradle uprights (y = 43..48)
    stampBox(g, rx, 43, 33, rx + 1, 47, 37, PAL.walnutDeep, MAT_SOLID);
    setV(g, rx, 48, 33, PAL.brassBright, MAT_FORGED);
    setV(g, rx, 48, 37, PAL.brassBright, MAT_FORGED);
    clearV(g, rx, 47, 35);
    clearV(g, rx + 1, 47, 35);
  }
  // Turned walnut mallet handle resting horizontally across both cradles (x = 58..73, y = 47, z = 35)
  for (let px = 58; px <= 73; px += 1) {
    setV(g, px, 47, 35, walnutPaint(px, 47, 35), MAT_SOLID);
    if (px === 61 || px === 72) {
      setV(g, px, 47, 35, PAL.brassHighlight, MAT_FORGED);
    }
  }
  // Cylindrical ivory-boxwood acoustic striker head on the left end of the mallet (x = 58..60)
  stampBox(g, 58, 46, 33, 60, 48, 37, PAL.ivoryMallet, MAT_SOLID);
  setV(g, 59, 47, 33, PAL.brassMid, MAT_FORGED);
  setV(g, 59, 47, 37, PAL.brassMid, MAT_FORGED);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const walnutPaint = paint('timber', PAL.walnutMid);
  const brassPaint = paint('metal', PAL.brassMid);

  buildWalnutInstrumentBench(g, walnutPaint, brassPaint, isLod1);
  buildBrassArchAndChimeReeds(g, brassPaint, isLod1);
  buildClockworkMechanismDialAndMallet(g, walnutPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
