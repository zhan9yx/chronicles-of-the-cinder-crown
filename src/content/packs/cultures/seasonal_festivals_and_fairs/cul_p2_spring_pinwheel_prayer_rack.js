/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/cul_p2_spring_pinwheel_prayer_rack.js
 * Spring Pinwheel Prayer Rack: festival vermilion-lacquer and mortise-tenon timber
 * prayer rack grounded on twin splayed feet at gy = 0, topped with a pitched wooden
 * gable eave carrying colorful paper pinwheels and fluttering festival ribbons, with
 * twin crossbars holding painted wooden prayer plaques and small brass bells.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_fest_spring_pinwheel_prayer_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '春日风车祈福架',
  category: 'furnishing',
  subCategory: 'festival_rack',
  voxelSizeMeters: 0.018,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'prayer_rack',
  storageProfile: Object.freeze({ kind: 'festival_rack', slots: 6 }),
  articulationMetadata: Object.freeze({
    pinwheelSpinAxis: 'local_z',
    plaqueSwayMode: 'wind_pendulum',
    bellChimeMode: 'breeze_sway',
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_prayer_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.08, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'prayer_plaque_row',
      kind: 'storage',
      socket: 'sock_prayer_rack_front',
      at: Object.freeze([0, 1.02, 0]),
      slots: 6,
      accepts: Object.freeze(['prayer_plaque', 'talisman', 'ribbon', 'small_prop']),
    }),
    Object.freeze({
      id: 'pinwheel_eave_display',
      kind: 'display',
      socket: 'sock_prayer_rack_front',
      at: Object.freeze([0, 1.24, 0.08]),
      clearanceM: Object.freeze([0.90, 0.22, 0.16]),
      accepts: Object.freeze(['pinwheel', 'lantern', 'ribbon', 'small_prop']),
    })
  )
);

const VS = 0.018;

function buildFrameAndEave(g, isLod1) {
  const timber = paint('timber', 0xa67442);
  const darkTimber = paint('timber', 0x784f2a);
  const vermilion = paint('glaze', 0xb32620);
  const deepLacquer = paint('glaze', 0x871a16);
  const roofTile = paint('tile', 0x434d59);
  const brass = paint('metal', 0xd4a442);
  const brightBrass = 0xf0cf70;

  // Twin strictly flat grounded mortise-tenon base feet at gy = 0..4 (bufMinY = 0)
  for (const px of [16, 66]) {
    g.box(px - 4, 0, 5, px + 5, 3, 28, darkTimber, 1);
    // Brass corner foot shoes
    g.box(px - 4, 0, 5, px + 5, 2, 7, brass, 'hammered_brass');
    g.box(px - 4, 0, 26, px + 5, 2, 28, brass, 'hammered_brass');
    // Splayed front & back timber brace wedges supporting the main pillar
    for (let s = 0; s <= 6; s += 1) {
      const y = 4 + s;
      const zFront = 25 - s;
      const zBack = 8 + s;
      g.box(px - 2, y, zBack, px + 3, y, zBack + 2, timber, 1);
      g.box(px - 2, y, zFront - 2, px + 3, y, zFront, timber, 1);
    }
  }

  // Lower mortise-tenon tie beam connecting both feet (y = 5..8)
  g.box(12, 5, 15, 71, 8, 18, timber, 1);
  // Exposed tenon end caps & brass collars
  for (const tx of [12, 71]) {
    g.box(tx, 6, 16, tx, 7, 17, darkTimber, 1);
  }

  // Twin main vermilion-lacquer pillars (x = 15..18, x = 65..68, y = 4..84)
  for (const px of [15, 65]) {
    g.box(px, 4, 15, px + 3, 84, 18, vermilion, 'glazed_ceramic');
    // Brass reinforcing rings at base, middle, and top of pillars
    for (const by of [11, 45, 63, 76]) {
      g.box(px - 1, by, 14, px + 4, by + 1, 19, brass, 'hammered_brass');
    }
  }

  // Upper vermilion lintel beam (x = 9..74, y = 78..83, z = 15..18)
  g.box(9, 78, 15, 74, 83, 18, vermilion, 'glazed_ceramic');
  g.box(9, 78, 15, 10, 83, 18, brass, 'hammered_brass');
  g.box(73, 78, 15, 74, 83, 18, brass, 'hammered_brass');

  // Decorative carved timber brackets (queti) beneath lintel
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 19 : 64;
    for (let i = 0; i < 6; i += 1) {
      const bx = baseX + side * i;
      const drop = 6 - i;
      g.box(bx, 78 - drop, 16, bx, 77, 17, timber, 1);
    }
  }

  // Twin middle wooden crossbars for hanging prayer plaques and small brass bells
  for (const barY of [47, 65]) {
    g.box(18, barY, 16, 65, barY + 1, 17, timber, 1);
  }

  // Pitched gable wooden eave roof (x = 5..78, z = 4..29, y = 84..103)
  const ridgeZ = 16.5;
  for (let z = 4; z <= 29; z += 1) {
    const dz = Math.abs(z - ridgeZ);
    const roofY = Math.round(101 - dz * 1.32);
    // Timber underside rafters & fascia
    g.box(6, roofY - 2, z, 77, roofY - 1, z, timber, 1);
    // Glazed slate-blue festival tile slope with vermilion end verge trim
    for (let x = 5; x <= 78; x += 1) {
      const isEdge = x <= 6 || x >= 77 || z === 4 || z === 29;
      const rib = (x % 4 === 0 && !isEdge) ? 1 : 0;
      const col = isEdge ? deepLacquer(x, roofY, z) : roofTile(x, roofY, z);
      g.set(x, roofY, z, col, isEdge ? 'glazed_ceramic' : 1);
      if (rib) {
        g.set(x, roofY + 1, z, 0x566270, 1);
      }
    }
  }

  // Vermilion ridge beam with gilded brass ridge finials (y = 101..104)
  g.box(5, 101, 16, 78, 103, 17, vermilion, 'glazed_ceramic');
  for (const fx of [5, 78]) {
    g.box(fx, 102, 15, fx, 104, 18, brightBrass, 'hammered_brass');
  }

  // Gable end mortise-tenon king posts (x = 16..17, x = 66..67)
  for (const gx of [16, 66]) {
    g.box(gx, 84, 16, gx + 1, 99, 17, timber, 1);
  }

  // Fine brass eave-end bosses (LOD0 only)
  if (!isLod1) {
    for (let x = 9; x <= 74; x += 8) {
      g.set(x, 83, 29, brightBrass, 'hammered_brass');
      g.set(x, 83, 4, brightBrass, 'hammered_brass');
    }
  }
}

function buildPinwheelsAndRibbons(g, isLod1) {
  const brightBrass = 0xf2cf72;

  // Five colorful 4-blade paper pinwheels mounted along the front eave (z = 29..31)
  const pinwheels = [
    { cx: 14, cy: 87, cols: [0xd9362b, 0xf2be2c, 0x2b8ac9, 0x46a84c] },
    { cx: 28, cy: 88, cols: [0xe86b99, 0xf5cc3b, 0x3b9e6c, 0x8c5cc4] },
    { cx: 42, cy: 89, cols: [0xe0422b, 0x3b8fd9, 0xf2be2c, 0xe86b99] },
    { cx: 56, cy: 88, cols: [0x46a84c, 0xf28c2c, 0x8c5cc4, 0x2b8ac9] },
    { cx: 70, cy: 87, cols: [0xf2be2c, 0xd9362b, 0x46a84c, 0x3b8fd9] },
  ];

  for (let pi = 0; pi < pinwheels.length; pi += 1) {
    const pw = pinwheels[pi];
    // Short timber peg mounting pinwheel to front eave fascia
    g.box(pw.cx, pw.cy, 27, pw.cx, pw.cy, 30, 0x7d532d, 1);
    // Brass center axle pin
    g.set(pw.cx, pw.cy, 31, brightBrass, 'hammered_brass');

    // Four curved paper blades radiating around (cx, cy) at z = 30..31
    const dirs = [
      [1, 0, 0, 1],
      [0, 1, -1, 0],
      [-1, 0, 0, -1],
      [0, -1, 1, 0],
    ];
    for (let bi = 0; bi < 4; bi += 1) {
      const [ux, uy, vx, vy] = dirs[bi];
      const bladeCol = pw.cols[bi];
      for (let u = 1; u <= 5; u += 1) {
        const span = u <= 3 ? u : 6 - u;
        for (let v = 0; v <= span; v += 1) {
          const bx = pw.cx + ux * u + vx * v;
          const by = pw.cy + uy * u + vy * v;
          const bz = v >= 2 ? 31 : 30;
          g.set(bx, by, bz, bladeCol, 1);
        }
      }
    }
  }

  // Fluttering spring festival ribbons hanging from eave corners & between pinwheels
  const ribbons = [
    { x: 7, z: 28, len: 26, col: 0xd9362b },
    { x: 9, z: 26, len: 22, col: 0xf2be2c },
    { x: 21, z: 28, len: 18, col: 0x3b8fd9 },
    { x: 63, z: 28, len: 18, col: 0xe86b99 },
    { x: 75, z: 26, len: 22, col: 0x46a84c },
    { x: 77, z: 28, len: 26, col: 0x8c5cc4 },
  ];
  for (let ri = 0; ri < ribbons.length; ri += 1) {
    const rb = ribbons[ri];
    const pts = [];
    const steps = isLod1 ? 4 : 7;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const swayX = Math.sin(t * Math.PI * 1.6 + ri) * 1.8;
      const swayZ = Math.cos(t * Math.PI * 1.2 + ri) * 1.2;
      pts.push([rb.x + swayX, 83 - t * rb.len, rb.z + swayZ]);
    }
    strand(g, pts, rb.col, 0, 1);
  }
}

function buildPrayerPlaquesAndBells(g, isLod1) {
  const plaqueWood = paint('timber', 0xdfb87a);
  const plaqueEdge = 0xba8b4c;
  const cordRed = 0xbd2626;
  const brass = paint('metal', 0xd6a644);
  const brightBrass = 0xf2d074;

  // Two neat rows of 6 painted pentagon wooden prayer plaques (ema-style)
  const plaqueXs = [23, 30, 38, 45, 53, 60];
  const motifColors = [0xd9415a, 0x3b8c42, 0x2b7ec4, 0xd98a1e, 0x8c4db8, 0xc93228];

  for (let row = 0; row < 2; row += 1) {
    const barY = row === 0 ? 65 : 47;
    const topY = barY - 2;
    for (let i = 0; i < plaqueXs.length; i += 1) {
      const px = plaqueXs[i];
      const motifCol = motifColors[(i + row * 3) % motifColors.length];
      // Hanging red silk cord & brass ring
      g.set(px, barY + 2, 16, brightBrass, 'hammered_brass');
      g.set(px, barY - 1, 16, cordRed, 1);
      g.set(px, barY - 1, 17, cordRed, 1);

      // Pentagon wooden prayer plaque body (5 wide x 9 tall, z = 16..17)
      for (let dy = 0; dy < 9; dy += 1) {
        const y = topY - dy;
        const halfW = dy === 0 ? 0 : dy === 1 ? 1 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          const isBorder = Math.abs(dx) === halfW || dy === 8;
          const isMotif = !isLod1 && dy >= 3 && dy <= 6 && Math.abs(dx) <= 1 && (dx === 0 || dy === 4);
          const col = isMotif ? motifCol : isBorder ? plaqueEdge : plaqueWood(px + dx, y, 17);
          g.set(px + dx, y, 16, col, 1);
          g.set(px + dx, y, 17, col, 1);
        }
      }
      // In LOD1, keep a single central motif dot so plaques remain colorful with fewer verts
      if (isLod1) {
        g.set(px, topY - 4, 17, motifCol, 1);
      }
    }
  }

  // Small brass wind bells hanging between plaques and under the outer lintel
  const bellPositions = [
    [20, 64, 16],
    [34, 64, 16],
    [49, 64, 16],
    [63, 64, 16],
    [26, 46, 16],
    [41, 46, 16],
    [56, 46, 16],
  ];
  for (const [bx, by, bz] of bellPositions) {
    g.set(bx, by, bz, cordRed, 1);
    g.box(bx - 1, by - 2, bz, bx + 1, by - 1, bz + 1, brass, 'hammered_brass');
    g.set(bx, by - 3, bz, brightBrass, 'hammered_brass');
    if (!isLod1) {
      // Short red tassel under each brass bell
      g.set(bx, by - 4, bz, cordRed, 1);
      g.set(bx, by - 5, bz, 0xe0483a, 1);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(84, 106, 34, VS);

  buildFrameAndEave(g, isLod1);
  buildPinwheelsAndRibbons(g, isLod1);
  buildPrayerPlaquesAndBells(g, isLod1);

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
