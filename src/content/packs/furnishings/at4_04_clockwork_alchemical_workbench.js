/**
 * 考工蒸馏器炼金调香台 (c1_furn_clockwork_alchemical_workbench)
 * Stage 2 Atomic Asset - Session 4 AT4-04 #4
 *
 * Dual-signal atomic furnishing (station + surface) at VS = 0.02m:
 * - Dark walnut multi-drawer apothecary cabinet base with brass pulls and kneehole recess
 * - Left clockwork brass gear train, copper spiral condenser coil, and hollow glass retort frame
 * - Right honed slate perfumery slab with clear reagent working surface, granite mortar, and brass balance
 * - Three-tier backboard reagent shelf rack with brass rails and hooded bench lamp
 * - Draped velvet straining cloth (left) and work apron (right) via clothParts (pin: 'top')
 */

import { grid, finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c1_furn_clockwork_alchemical_workbench';

export const spec = Object.freeze({
  id: entryId,
  name: '考工蒸馏器炼金调香台',
  category: 'furnishing',
  voxelSizeMeters: 0.02,
  signals: ['station', 'surface'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c1_furn_clockwork_alchemical_workbench_craft_front',
      approachLocal: { position: { x: 0, y: 0, z: 0.94 } },
      contactLocal: { position: { x: 0, y: 0.88, z: 0.36 } },
      exitLocal: { position: { x: 0, y: 0, z: 1.02 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'alchemical_workbench_station',
    kind: 'station',
    domain: 'alchemy',
    socket: 'sock_c1_furn_clockwork_alchemical_workbench_craft_front',
    at: [0, 0.88, 0],
  },
  {
    id: 'reagent_bench_surface',
    kind: 'surface',
    socket: 'sock_c1_furn_clockwork_alchemical_workbench_craft_front',
    at: [0.38, 0.86, 0],
    clearanceM: [0.56, 0.34, 0.44],
    accepts: ['alchemy_flask', 'herb_mortar', 'reagent_vial', 'essence_jar'],
  }
);

const VS = 0.02;
const DIM_X = 96;
const DIM_Y = 92;
const DIM_Z = 44;

// Exact occupied bounds: gx in [3, 92] -> center 48.0; gz in [3, 40] -> center 22.0
const OCC_CX = 48.0;
const OCC_CZ = 22.0;

const PAL = Object.freeze({
  walnutDark: '#362319',
  walnutMid: '#4c3222',
  walnutWarm: '#62412c',
  walnutTrim: '#2a1a12',
  drawerFace: '#563927',
  drawerRecess: '#23150e',
  slateDark: '#3b4046',
  slateMid: '#4d545c',
  slateEdge: '#606870',
  granite: '#73787e',
  graniteLight: '#8e9399',
  brassDark: '#8c6b2d',
  brassMid: '#b58d3d',
  brassBright: '#d4ae5a',
  copperDark: '#8d482b',
  copperMid: '#b8623b',
  copperBright: '#d47c4f',
  ironDark: '#35383d',
  ironMid: '#4f545c',
  glassEdge: '#9fc5cc',
  glassClear: '#c6e2e7',
  glassAmber: '#b87a34',
  glassEmerald: '#4e8a6b',
  glassCobalt: '#426b9c',
  glassRuby: '#99434b',
  cork: '#a88459',
  parchment: '#d6c8a8',
  ceramic: '#c7bfb0',
  lampWarm: '#ffcf7a',
});

function toLocal(gx, gy, gz) {
  return [
    +((gx - OCC_CX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - OCC_CZ) * VS).toFixed(4),
  ];
}

function drawGearXY(g, cx, cy, z0, z1, radius, innerRadius, teethCount, color, mat, isLod1) {
  const r2 = radius * radius;
  const ir2 = innerRadius * innerRadius;
  for (let dy = -radius - 1; dy <= radius + 1; dy++) {
    for (let dx = -radius - 1; dx <= radius + 1; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= r2 && d2 >= ir2) {
        const isSpoke = d2 < (radius - 2) * (radius - 2);
        if (isSpoke) {
          if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) {
            g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, color, mat);
          }
        } else {
          g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, color, mat);
        }
      }
    }
  }
  // Hub
  g.box(cx - 1, cy - 1, z0, cx + 1, cy + 1, z1, PAL.ironDark, 'metal');
  if (!isLod1) {
    for (let t = 0; t < teethCount; t++) {
      const ang = (t / teethCount) * Math.PI * 2;
      const tx = Math.round(cx + Math.cos(ang) * (radius + 0.8));
      const ty = Math.round(cy + Math.sin(ang) * (radius + 0.8));
      g.box(tx, ty, z0, tx, ty, z1, PAL.brassBright, mat);
    }
  }
}

function drawBottle(g, x, y, z, h, bodyColor, neckH = 2) {
  // Dry apothecary bottle with cork stopper (zero liquid voxels)
  g.box(x, y, z, x + 2, y + h - 1, z + 2, bodyColor);
  g.box(x + 1, y + h, z + 1, x + 1, y + h + neckH - 1, z + 1, PAL.glassEdge);
  g.box(x + 1, y + h + neckH, z + 1, x + 1, y + h + neckH, z + 1, PAL.cork);
}

function buildWorkbenchGrid(isLod1) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // 1. Grounded Dark Walnut Cabinet Legs & Brass Ferrules (gy = 0..40)
  const legXs = [
    [5, 8],
    [43, 45],
    [56, 58],
    [87, 90],
  ];
  const legZs = [
    [4, 7],
    [35, 38],
  ];
  for (const [lx0, lx1] of legXs) {
    for (const [lz0, lz1] of legZs) {
      g.box(lx0, 0, lz0, lx1, 2, lz1, PAL.brassDark, 'metal');
      g.box(lx0, 3, lz0, lx1, 40, lz1, PAL.walnutDark);
    }
  }

  // Lower plinth rails & stretcher shelf (gy = 5..8)
  g.box(6, 5, 5, 89, 7, 37, PAL.walnutTrim);
  g.clearBox(9, 5, 8, 86, 7, 34);
  // Left & right under-shelf boards
  g.box(8, 6, 7, 44, 7, 36, PAL.walnutMid);
  g.box(57, 6, 7, 88, 7, 36, PAL.walnutMid);
  // Rear lower stretcher connecting across kneehole
  g.box(44, 6, 5, 57, 8, 7, PAL.walnutDark);

  // 2. Left Apothecary Multi-Drawer Cabinet (gx = 6..45, gy = 8..39, gz = 5..37)
  g.box(6, 8, 5, 45, 39, 37, PAL.walnutDark);
  // Side recessed panel detail on left wall
  if (!isLod1) {
    g.box(6, 12, 10, 6, 35, 32, PAL.walnutTrim);
    g.box(7, 14, 12, 7, 33, 30, PAL.walnutWarm);
  }
  // 3 columns x 3 rows of recessed drawers on front face (gz = 37..38)
  const drawerCols = [
    [9, 19],
    [21, 31],
    [33, 43],
  ];
  const drawerRows = [
    [10, 17],
    [20, 27],
    [30, 37],
  ];
  for (const [dx0, dx1] of drawerCols) {
    for (const [dy0, dy1] of drawerRows) {
      g.box(dx0, dy0, 37, dx1, dy1, 37, PAL.drawerRecess);
      g.box(dx0 + 1, dy0 + 1, 38, dx1 - 1, dy1 - 1, 38, PAL.drawerFace);
      const midX = Math.floor((dx0 + dx1) / 2);
      const midY = Math.floor((dy0 + dy1) / 2);
      // Brass pull handle
      g.box(midX - 1, midY, 39, midX + 1, midY, 39, PAL.brassBright, 'metal');
      if (!isLod1) {
        // Small parchment/brass index label above pull
        g.box(midX - 1, midY + 2, 39, midX + 1, midY + 2, 39, PAL.parchment);
      }
    }
  }

  // 3. Center Kneehole Bridge & Shallow Instrument Drawer (gx = 45..57, gy = 33..39)
  g.box(45, 33, 5, 57, 39, 37, PAL.walnutDark);
  g.box(47, 34, 38, 55, 38, 38, PAL.drawerFace);
  g.box(50, 36, 39, 52, 36, 39, PAL.brassBright, 'metal');
  // Decorative kneehole corner spandrels
  g.box(46, 30, 35, 47, 32, 37, PAL.walnutMid);
  g.box(55, 30, 35, 56, 32, 37, PAL.walnutMid);

  // 4. Right Cabinet Bay: 2 Wide Drawers + Double Lower Cupboard Doors (gx = 57..89, gy = 8..39)
  g.box(57, 8, 5, 89, 39, 37, PAL.walnutDark);
  if (!isLod1) {
    g.box(89, 12, 10, 89, 35, 32, PAL.walnutTrim);
    g.box(88, 14, 12, 88, 33, 30, PAL.walnutWarm);
  }
  // Upper wide drawer (gy = 30..37)
  g.box(60, 30, 37, 86, 37, 37, PAL.drawerRecess);
  g.box(61, 31, 38, 85, 36, 38, PAL.drawerFace);
  g.box(67, 33, 39, 69, 33, 39, PAL.brassBright, 'metal');
  g.box(77, 33, 39, 79, 33, 39, PAL.brassBright, 'metal');
  // Middle wide drawer (gy = 21..28)
  g.box(60, 21, 37, 86, 28, 37, PAL.drawerRecess);
  g.box(61, 22, 38, 85, 27, 38, PAL.drawerFace);
  g.box(72, 24, 39, 74, 24, 39, PAL.brassBright, 'metal');
  // Lower double cupboard doors (gy = 10..19)
  g.box(60, 10, 37, 72, 19, 37, PAL.drawerRecess);
  g.box(61, 11, 38, 71, 18, 38, PAL.walnutWarm);
  g.box(74, 10, 37, 86, 19, 37, PAL.drawerRecess);
  g.box(75, 11, 38, 85, 18, 38, PAL.walnutWarm);
  // Central brass latches & hinges
  g.box(70, 14, 39, 70, 15, 39, PAL.brassBright, 'metal');
  g.box(76, 14, 39, 76, 15, 39, PAL.brassBright, 'metal');
  if (!isLod1) {
    g.box(60, 12, 38, 60, 13, 38, PAL.brassDark, 'metal');
    g.box(60, 16, 38, 60, 17, 38, PAL.brassDark, 'metal');
    g.box(86, 12, 38, 86, 13, 38, PAL.brassDark, 'metal');
    g.box(86, 16, 38, 86, 17, 38, PAL.brassDark, 'metal');
  }

  // 5. Beveled Walnut Tabletop (gy = 40..42, gx = 3..92, gz = 3..40)
  g.box(4, 40, 4, 91, 40, 39, PAL.walnutTrim);
  g.box(3, 41, 3, 92, 42, 40, PAL.walnutMid);
  // Brass corner protective plates
  const corners = [
    [3, 3, 5, 5],
    [90, 3, 92, 5],
    [3, 38, 5, 40],
    [90, 38, 92, 40],
  ];
  for (const [cx0, cz0, cx1, cz1] of corners) {
    g.box(cx0, 41, cz0, cx1, 42, cz1, PAL.brassDark, 'metal');
  }

  // Side brass towel rail (left, gx = 3) and apron peg (right, gx = 92)
  g.box(3, 36, 15, 3, 36, 29, PAL.brassMid, 'metal');
  g.box(4, 36, 15, 5, 36, 16, PAL.brassDark, 'metal');
  g.box(4, 36, 28, 5, 36, 29, PAL.brassDark, 'metal');
  g.box(90, 36, 18, 92, 36, 26, PAL.brassMid, 'metal');

  // 6. Right-Side Honed Slate Perfumery Slab (gx = 50..90, gy = 42..43, gz = 12..38)
  // Top sits at gy = 43 (y = 0.86m), aligning with reagent_bench_surface at [0.38, 0.86, 0]
  g.box(50, 42, 12, 90, 42, 38, PAL.slateEdge);
  g.box(51, 43, 13, 89, 43, 37, PAL.slateDark);
  // Subtle dry recessed work tray interior
  g.box(53, 43, 15, 79, 43, 35, PAL.slateMid);

  // Far-right granite mortar & pestle (gx = 81..88, gz = 15..22, outside central clearance)
  g.box(82, 44, 16, 87, 47, 21, PAL.granite);
  g.box(83, 44, 17, 86, 44, 20, PAL.graniteLight);
  g.clearBox(83, 45, 17, 86, 47, 20);
  // Angled stone pestle resting inside dry mortar
  g.box(84, 45, 18, 84, 47, 18, PAL.graniteLight);
  g.box(85, 48, 19, 86, 49, 19, PAL.graniteLight);
  g.box(86, 50, 20, 87, 51, 20, PAL.granite);

  // Right-front brass apothecary balance scale (gx = 82..88, gz = 27..35)
  g.box(83, 44, 29, 87, 44, 33, PAL.walnutTrim);
  g.box(84, 45, 30, 86, 45, 32, PAL.brassDark, 'metal');
  // Central vertical pillar
  g.box(85, 46, 31, 85, 57, 31, PAL.brassMid, 'metal');
  g.box(85, 58, 31, 85, 58, 31, PAL.brassBright, 'metal');
  // Balance beam along Z (gz = 27..35)
  g.box(85, 56, 27, 85, 56, 35, PAL.brassBright, 'metal');
  // Hanging pans
  for (const pz of [27, 35]) {
    if (!isLod1) {
      g.box(85, 51, pz, 85, 55, pz, PAL.brassDark, 'metal');
    }
    g.box(84, 49, pz - 1, 86, 50, pz + 1, PAL.brassMid, 'metal');
    g.clearBox(85, 50, pz, 85, 50, pz);
  }

  // 7. Left-Side Clockwork Brass Gear Train (gx = 6..19, gy = 43..67, gz = 15..27)
  // Cast-iron & walnut base plinth
  g.box(6, 43, 15, 19, 44, 27, PAL.ironDark, 'metal');
  // Front & rear brass A-frame plates
  for (const fz of [16, 25]) {
    g.box(8, 45, fz, 9, 62, fz, PAL.ironMid, 'metal');
    g.box(16, 45, fz, 17, 62, fz, PAL.ironMid, 'metal');
    g.box(8, 61, fz, 17, 62, fz, PAL.brassDark, 'metal');
  }
  // 3 Meshing clockwork brass gears
  drawGearXY(g, 11, 52, 18, 20, 5, 2, 12, PAL.brassMid, 'metal', isLod1);
  drawGearXY(g, 17, 57, 20, 22, 4, 1, 10, PAL.brassBright, 'metal', isLod1);
  drawGearXY(g, 11, 61, 22, 23, 3, 1, 8, PAL.copperMid, 'metal', isLod1);
  // Horizontal drive shaft linking gear train toward condenser agitator
  g.box(6, 52, 19, 21, 52, 19, PAL.ironMid, 'metal');
  // Side crank handle on far left
  g.box(5, 52, 19, 5, 56, 19, PAL.brassDark, 'metal');
  g.box(4, 56, 19, 4, 56, 21, PAL.walnutWarm);
  // Top brass dial gauge on clockwork tower
  g.box(11, 63, 20, 14, 66, 22, PAL.brassMid, 'metal');
  g.box(12, 64, 22, 13, 65, 22, PAL.parchment);

  // 8. Dry Brass Retort Cradle & Hollow Glass Alembic Retort (gx = 21..33, gy = 43..72, gz = 17..29)
  // Perforated brass tripod ring-stand (dry, zero flame/smoke/water)
  g.box(22, 43, 18, 32, 44, 28, PAL.ironDark, 'metal');
  // Four brass stand legs rising to cradle ring
  for (const rx of [23, 31]) {
    for (const rz of [19, 27]) {
      g.box(rx, 45, rz, rx, 52, rz, PAL.brassDark, 'metal');
    }
  }
  // Dry empty copper heating dish below retort (hollow)
  g.box(25, 45, 21, 29, 47, 25, PAL.copperDark, 'metal');
  g.clearBox(26, 46, 22, 28, 47, 24);
  // Upper brass holding ring
  g.box(23, 52, 19, 31, 53, 27, PAL.brassMid, 'metal');
  g.clearBox(24, 52, 20, 30, 53, 26);

  // Sculpted hollow glass retort bulb (dry clear-aqua glass shell, NO liquid)
  g.box(24, 53, 20, 30, 60, 26, PAL.glassClear);
  g.box(25, 52, 21, 29, 61, 25, PAL.glassEdge);
  g.clearBox(25, 54, 21, 29, 59, 25);
  // Brass neck collar & stopper cap at top of retort
  g.box(26, 61, 22, 28, 63, 24, PAL.brassBright, 'metal');
  g.box(26, 64, 22, 28, 65, 24, PAL.glassEdge);
  g.box(27, 66, 23, 27, 66, 23, PAL.cork);

  // Curved gooseneck glass distillation tube arcing from retort to condenser (gx = 28..40, gy = 63..71)
  const swanPts = [
    [28, 64, 23],
    [29, 66, 23],
    [30, 68, 23],
    [32, 69, 23],
    [34, 70, 23],
    [36, 70, 23],
    [38, 69, 23],
    [39, 68, 23],
    [40, 67, 23],
  ];
  for (const [sx, sy, sz] of swanPts) {
    g.box(sx, sy, sz, sx + 1, sy + 1, sz, PAL.glassClear);
  }
  // Brass coupling clamps along gooseneck
  g.box(33, 69, 22, 34, 71, 24, PAL.brassMid, 'metal');
  g.box(39, 66, 22, 41, 67, 24, PAL.brassMid, 'metal');

  // 9. Copper Spiral Condenser Tower & Receiving Flask (gx = 36..45, gy = 43..67, gz = 18..28)
  // Open brass-banded condenser cage (dry hollow interior, no static water)
  g.box(37, 43, 19, 44, 44, 26, PAL.ironDark, 'metal');
  for (const cx of [37, 44]) {
    for (const cz of [19, 26]) {
      g.box(cx, 45, cz, cx, 66, cz, PAL.brassDark, 'metal');
    }
  }
  // Top & middle brass support rings
  for (const ry of [51, 65]) {
    g.box(37, ry, 19, 44, ry, 26, PAL.brassMid, 'metal');
    g.clearBox(38, ry, 20, 43, ry, 25);
  }
  // 3D Helical copper condenser coil (gy = 52..65)
  const coilSteps = isLod1 ? 16 : 42;
  for (let i = 0; i <= coilSteps; i++) {
    const t = i / coilSteps;
    const ang = t * Math.PI * 6;
    const hx = Math.round(40.5 + Math.cos(ang) * 2.4);
    const hz = Math.round(22.5 + Math.sin(ang) * 2.4);
    const hy = Math.round(52 + t * 13);
    g.box(hx, hy, hz, hx, hy, hz, i % 3 === 0 ? PAL.copperBright : PAL.copperMid, 'metal');
  }
  // Lower copper drip spout feeding into dry receiving flask
  g.box(40, 50, 22, 41, 51, 23, PAL.copperDark, 'metal');
  // Dry glass receiving flask on small walnut coaster (gy = 44..49)
  g.box(39, 44, 21, 42, 44, 24, PAL.walnutWarm);
  g.box(39, 45, 21, 42, 48, 24, PAL.glassClear);
  g.clearBox(40, 46, 22, 41, 47, 23);
  g.box(40, 49, 22, 41, 49, 23, PAL.glassEdge);

  // 10. Multi-Tier Backboard Reagent Shelf Rack (gx = 4..91, gy = 43..85, gz = 3..11)
  // Dark walnut back panel
  g.box(5, 43, 3, 90, 82, 4, PAL.walnutDark);
  // Recessed decorative wainscoting panels on backboard
  if (!isLod1) {
    for (const [px0, px1] of [
      [8, 31],
      [37, 59],
      [65, 87],
    ]) {
      g.box(px0, 46, 4, px1, 79, 4, PAL.walnutTrim);
    }
  }
  // 4 Vertical walnut pilasters with brass capitals
  for (const px of [4, 33, 61, 89]) {
    g.box(px, 43, 4, px + 2, 82, 10, PAL.walnutMid);
    g.box(px, 80, 9, px + 2, 81, 10, PAL.brassDark, 'metal');
  }
  // Stepped crown cornice molding (gy = 82..85)
  g.box(4, 82, 3, 91, 83, 11, PAL.walnutDark);
  g.box(3, 84, 3, 92, 85, 11, PAL.walnutMid);
  // Central brass astrolabe crest medallion at top center (gx = 44..51, gy = 84..89)
  g.box(45, 85, 7, 50, 88, 9, PAL.brassMid, 'metal');
  g.box(46, 86, 8, 49, 89, 8, PAL.brassBright, 'metal');
  g.clearBox(47, 86, 7, 48, 87, 9);

  // 3 Reagent shelf tiers with brass safety guard rails
  const shelfYs = [53, 65, 76];
  for (const sy of shelfYs) {
    g.box(6, sy, 5, 89, sy + 1, 10, PAL.walnutWarm);
    // Low brass guard rail along front lip of each shelf
    g.box(6, sy + 3, 10, 89, sy + 3, 10, PAL.brassMid, 'metal');
    if (!isLod1) {
      for (let rx = 12; rx <= 84; rx += 12) {
        g.box(rx, sy + 2, 10, rx, sy + 3, 10, PAL.brassDark, 'metal');
      }
    }
  }

  // Dry apothecary reagent bottles, herb jars, and spice tins across the 3 shelf tiers
  const bottleColors = [
    PAL.glassAmber,
    PAL.glassEmerald,
    PAL.glassCobalt,
    PAL.glassRuby,
    PAL.glassClear,
    PAL.ceramic,
  ];
  const shelfConfigs = [
    { y: 55, xs: [9, 14, 19, 25, 38, 44, 50, 55, 66, 72, 78, 83] },
    { y: 67, xs: [10, 16, 22, 27, 39, 45, 52, 67, 73, 79, 84] },
    { y: 78, xs: [11, 18, 25, 40, 48, 55, 68, 76, 83] },
  ];
  let bIdx = 0;
  for (const sc of shelfConfigs) {
    for (const bx of sc.xs) {
      bIdx++;
      if (isLod1 && bIdx % 2 === 0) continue;
      const col = bottleColors[bIdx % bottleColors.length];
      const bh = sc.y === 78 ? 3 : 4 + (bIdx % 2);
      drawBottle(g, bx, sc.y, 6, bh, col, sc.y === 78 ? 1 : 2);
    }
  }

  // 11. Hooded Brass Bench Lamp mounted under upper cornice (gx = 63..69, gy = 79..83, gz = 11..15)
  g.box(65, 83, 11, 67, 83, 14, PAL.brassDark, 'metal');
  g.box(64, 81, 12, 68, 82, 15, PAL.brassMid, 'metal');
  g.clearBox(65, 81, 13, 67, 81, 14);
  // Warm filament bulb using emissive_lamp
  g.box(66, 81, 13, 66, 81, 14, PAL.lampWarm, 'emissive_lamp');

  return g;
}

function buildClothParts() {
  return [
    {
      name: 'velvet_filter_cloth',
      pin: 'top',
      color: '#6e2638',
      size: [0.28, 0.44],
      amplitude: 0.025,
      phase: 0.2,
      position: toLocal(2.5, 25, 22),
      rotation: [0, -Math.PI / 2, 0],
    },
    {
      name: 'alchemist_work_apron',
      pin: 'top',
      color: '#7c6d52',
      size: [0.34, 0.56],
      amplitude: 0.03,
      phase: 1.5,
      position: toLocal(92.5, 22, 22),
      rotation: [0, Math.PI / 2, 0],
    },
  ];
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = buildWorkbenchGrid(isLod1);
  const clothParts = buildClothParts();

  const handle = finish(id, g, ctx, {
    groundOffsetY: 0,
    clothParts,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  handle.kineticMetadata = Object.freeze({
    staticClockworkGears: 3,
    gearTrainCenterLocal: toLocal(13, 56, 20),
    condenserHelixLocal: toLocal(40.5, 58, 22.5),
  });

  // Ensure exact ground contact on bounding box
  if (handle.bounds?.min && typeof handle.bounds.min.y === 'number' && Math.abs(handle.bounds.min.y) < 1e-4) {
    handle.bounds.min.y = 0;
  }

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  const toHex = (c) => {
    if (typeof c === 'number' && Number.isFinite(c)) return c;
    if (typeof c === 'string') {
      const m = /^(?:#|0x)?([0-9a-f]{6})$/i.exec(c.trim());
      if (m) return parseInt(m[1], 16);
    }
    return null;
  };
  g.set = (x, y, z, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, h), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, h), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    const h = toHex(colorHex);
    if (h !== null) {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, h), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
