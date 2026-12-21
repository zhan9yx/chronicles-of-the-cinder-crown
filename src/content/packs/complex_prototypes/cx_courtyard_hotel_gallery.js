/**
 * Courtyard Hotel Atrium Gallery Span (庭院旅馆中庭环廊跨)
 * Skill 19 Complex Prototype — 8m x 4m x 8m stackable straight gallery module.
 *
 * Architectural features:
 * - Full 8m x 8m stone-and-carpet corridor deck (geometric stone tiles + red carpet runner)
 * - Open -Z courtyard-facing twin-arch stone arcade with carved stone balustrade
 * - Back +Z guestroom wall with wainscot paneling, recessed 1.6m x 2.4m room doorway alcove, and brass room-number plaque
 * - Clear +/-X gallery link portals and +Z room entry portal, with coffered timber-and-stone ceiling ribs
 * - True 3-tier LODs (0.10m / 0.20m / 0.25m) preserving exact 8x4x8m outer envelope
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_courtyard_hotel_gallery';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gallery_room_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_gallery_room_plaque',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 2.3 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 2.85 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.2, z: 2.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_gallery_sconce_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: 2.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.2, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_gallery_sconce_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.2, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.2, z: 2.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.2, z: 2.0 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_gallery_room_entry',
      kind: 'door',
      socket: 'sock_gallery_room_entry',
      at: Object.freeze([0.0, 0.2, 3.6]),
    }),
    Object.freeze({
      id: 'port_gallery_room_plaque',
      kind: 'text',
      socket: 'sock_gallery_room_plaque',
      at: Object.freeze([1.7, 1.8, 3.3]),
    }),
    Object.freeze({
      id: 'port_gallery_sconce_west',
      kind: 'light',
      socket: 'sock_gallery_sconce_west',
      at: Object.freeze([-1.15, 2.2, 3.05]),
    }),
    Object.freeze({
      id: 'port_gallery_sconce_east',
      kind: 'light',
      socket: 'sock_gallery_sconce_east',
      at: Object.freeze([1.15, 2.2, 3.05]),
    }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'corridor', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar' }),
  ]),
});

const COMPLEX_META = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'gallery',
  interfaceId: 'gallery',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.5, 0]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.5, 0]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.2, 4]),
      widthM: 1.6,
      heightM: 2.4,
      role: 'room_entry',
    }),
  ]),
  walkSurfaces: Object.freeze(['gallery_corridor_floor']),
});

const LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const ROUND_EPS = 1e-9;

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toVX = (mx) => Math.max(0, Math.min(dimX, Math.round((mx + 4.0) / vs + ROUND_EPS)));
  const toVY = (my) => Math.max(0, Math.min(dimY, Math.round(my / vs + ROUND_EPS)));
  const toVZ = (mz) => Math.max(0, Math.min(dimZ, Math.round((mz + 4.0) / vs + ROUND_EPS)));

  function boxM(x0, y0, z0, x1, y1, z1, brush, mat = 'matte_voxel') {
    const vx0 = toVX(Math.min(x0, x1));
    const vx1 = toVX(Math.max(x0, x1)) - 1;
    const vy0 = toVY(Math.min(y0, y1));
    const vy1 = toVY(Math.max(y0, y1)) - 1;
    const vz0 = toVZ(Math.min(z0, z1));
    const vz1 = toVZ(Math.max(z0, z1)) - 1;
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.box(vx0, vy0, vz0, vx1, vy1, vz1, brush, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const vx0 = toVX(Math.min(x0, x1));
    const vx1 = toVX(Math.max(x0, x1)) - 1;
    const vy0 = toVY(Math.min(y0, y1));
    const vy1 = toVY(Math.max(y0, y1)) - 1;
    const vz0 = toVZ(Math.min(z0, z1));
    const vz1 = toVZ(Math.max(z0, z1)) - 1;
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.clearBox(vx0, vy0, vz0, vx1, vy1, vz1);
  }

  return { boxM, clearM, toVX, toVY, toVZ };
}

/**
 * Builds the full 8m x 8m corridor floor deck with geometric stone tiling,
 * crimson carpet runner, gilded border stripes, and branch runner to the +Z room entry.
 */
function buildFloorDeckAndCarpet(m, pal, lod) {
  const { boxM } = m;

  if (lod === 2) {
    // Low-poly LOD2 grounded slab (y = 0..0.25) with clean solid carpet strip
    boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0x706c66);
    boxM(-4.0, 0.0, -1.25, 4.0, 0.25, 1.25, 0x8f2424);
    boxM(-0.75, 0.0, 1.25, 0.75, 0.25, 3.5, 0x8f2424);
    return;
  }

  // Structural stone subfloor (y = 0..0.1 at LOD0; single 0..0.2 top layer at LOD1)
  if (lod === 0) {
    boxM(-4.0, 0.0, -4.0, 4.0, 0.1, 4.0, pal.graniteDark);
  }
  const topBot = lod === 0 ? 0.1 : 0.0;

  // Geometric stone tile walkway surface (top = 0.20m on both LOD0 and LOD1)
  boxM(-4.0, topBot, -4.0, 4.0, 0.2, 4.0, (x, y, z) => {
    const step = lod === 0 ? 4 : 2;
    const tileX = Math.floor(x / step);
    const tileZ = Math.floor(z / step);
    const checker = ((tileX + tileZ) & 1) === 0;
    const seam = lod === 0 && (x % 4 === 0 || z % 4 === 0);
    if (seam) return pal.graniteDark(x, y, z);
    return checker ? pal.floorTileWarm(x, y, z) : pal.floorSlate(x, y, z);
  });

  // Main red carpet runner along the +/-X corridor (z = -1.2..+1.2)
  boxM(-4.0, topBot, -1.2, 4.0, 0.2, 1.2, (x, y, z) => {
    const stripe = Math.abs(x) % (lod === 0 ? 8 : 4) === 0;
    return stripe ? pal.carpetDeep(x, y, z) : pal.carpetCrimson(x, y, z);
  });

  // Woven gold/ochre carpet edge bands (z = -1.4..-1.2 and +1.2..+1.4 at LOD1; 0.1m at LOD0)
  const border = lod === 0 ? 0.1 : 0.2;
  boxM(-4.0, topBot, -1.2 - border, 4.0, 0.2, -1.2, pal.carpetGold);
  boxM(-4.0, topBot, 1.2, 4.0, 0.2, 1.2 + border, pal.carpetGold);

  // Branch carpet runner leading to the +Z guestroom doorway (x = -0.8..+0.8, z = +1.2..+3.4)
  boxM(-0.8, topBot, 1.2, 0.8, 0.2, 3.4, pal.carpetCrimson);
  boxM(-0.8 - border, topBot, 1.2 + border, -0.8, 0.2, 3.4, pal.carpetGold);
  boxM(0.8, topBot, 1.2 + border, 0.8 + border, 0.2, 3.4, pal.carpetGold);

  // Brass threshold strip at the +Z guestroom doorway
  boxM(-0.8, topBot, 3.4, 0.8, 0.2, 3.6, pal.brassTrim, 'gilded_trim');
}

/**
 * Builds the -Z courtyard-facing twin-arch open arcade with three stone piers,
 * carved capitals, semicircular arches, spandrel masonry, and carved stone balustrades.
 */
function buildCourtyardArcade(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Simplified LOD2 -Z courtyard arcade silhouette aligned to 0.25m voxels
    const pierSpans = [
      [-4.0, -3.25],
      [-0.5, 0.5],
      [3.25, 4.0],
    ];
    for (const [x0, x1] of pierSpans) {
      boxM(x0, 0.25, -4.0, x1, 3.75, -3.25, 0x9c9180);
    }
    boxM(-4.0, 2.75, -4.0, 4.0, 3.75, -3.25, 0xb8ad9b);
    boxM(-4.0, 0.25, -4.0, 4.0, 1.25, -3.25, 0xd4cab7);
    return;
  }

  // 1. Three full-height arcade piers at x = -4.0..-3.2, -0.4..+0.4, +3.2..+4.0
  const pierSpans = [
    [-4.0, -3.2],
    [-0.4, 0.4],
    [3.2, 4.0],
  ];
  for (const [x0, x1] of pierSpans) {
    // Pier shaft
    boxM(x0, 0.2, -4.0, x1, 3.7, -3.2, pal.pierStone);
    // Stepped stone plinth base
    boxM(x0, 0.2, -4.0, x1, 0.7, -3.1, pal.graniteDark);
    // Molded capital band at arch springing level (y = 2.3..2.6)
    boxM(x0, 2.3, -4.0, x1, 2.6, -3.1, pal.limestoneLight);
    if (lod === 0) {
      boxM(x0 + 0.1, 1.3, -3.2, x1 - 0.1, 2.1, -3.1, pal.ashlarWall);
    }
  }

  // 2. Spandrel wall above arches (y = 2.4..3.7, z = -3.9..-3.3) and cornice (y = 3.7..4.0)
  boxM(-4.0, 2.4, -3.9, 4.0, 3.7, -3.3, pal.ashlarWall);
  boxM(-4.0, 3.7, -4.0, 4.0, 4.0, -3.1, pal.limestoneLight);

  // 3. Carve twin semicircular arch openings in the left bay (cx = -1.8) and right bay (cx = +1.8)
  const bayCenters = [-1.8, 1.8];
  const archR = 1.4;
  const springY = 2.4;
  const steps = lod === 0 ? 14 : 8;

  for (const cx of bayCenters) {
    // Carve rectangular lower bay completely open above balustrade
    clearM(cx - archR, 1.15, -4.0, cx + archR, springY, -3.1);

    // Carve stepped semicircular arch crown
    for (let i = 0; i < steps; i += 1) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const yA = springY + t0 * (archR - 0.15);
      const yB = springY + t1 * (archR - 0.15);
      const dy = Math.min(archR - 0.05, (yA + yB) * 0.5 - springY);
      const halfW = Math.sqrt(Math.max(0.04, archR * archR - dy * dy));
      clearM(cx - halfW, yA, -4.0, cx + halfW, yB, -3.1);
    }

    // Carved limestone keystone at the crown of each arch
    boxM(cx - 0.2, 3.45, -4.0, cx + 0.2, 3.8, -3.2, pal.limestoneLight);
  }

  // 4. Carved stone balustrades across both open bays (y = 0.3..1.15, z = -3.8..-3.4)
  for (const cx of bayCenters) {
    const xStart = cx - 1.4;
    const xEnd = cx + 1.4;
    // Lower curb rail
    boxM(xStart, 0.2, -3.8, xEnd, 0.5, -3.4, pal.pierStone);
    // Upper coping handrail
    boxM(xStart, 1.0, -3.85, xEnd, 1.15, -3.35, pal.limestoneLight);

    // Rhythmically spaced carved stone balusters
    const balusterCount = 6;
    const span = xEnd - xStart;
    for (let i = 0; i < balusterCount; i += 1) {
      const bx = xStart + ((i + 0.5) / balusterCount) * span;
      boxM(bx - 0.1, 0.5, -3.7, bx + 0.1, 1.0, -3.5, pal.ashlarWall);
      if (lod === 0) {
        boxM(bx - 0.14, 0.65, -3.74, bx + 0.14, 0.85, -3.46, pal.limestoneLight);
      }
    }

    // Subtle wrought-iron cresting rail on top of coping (LOD0/1)
    boxM(xStart + 0.1, 1.15, -3.65, xEnd - 0.1, 1.25, -3.55, pal.ironRail, 'hammered_iron');
  }
}

/**
 * Builds the +Z guestroom wall with timber wainscot paneling, pilasters,
 * recessed doorway alcove (+Z room_entry portal, 1.6m x 2.4m), brass room-number plaque, and iron sconces.
 */
function buildGuestroomWall(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    // Clean LOD2 +Z guestroom wall aligned to 0.25m voxels with unobstructed doorway
    boxM(-4.0, 0.25, 3.25, 4.0, 3.75, 4.0, 0xc8bfa8);
    boxM(-4.0, 0.25, 3.25, 4.0, 1.25, 3.5, 0x8c5e34);
    clearM(-0.75, 0.25, 3.25, 0.75, 2.75, 4.0);
    return;
  }

  // 1. Main masonry wall backing (z = +3.4..+4.0, y = 0.2..4.0)
  boxM(-4.0, 0.2, 3.4, 4.0, 4.0, 4.0, pal.plasterWall);

  // 2. Timber wainscot dado paneling (y = 0.2..1.2, z = +3.3..+3.4)
  boxM(-4.0, 0.2, 3.3, 4.0, 1.2, 3.4, pal.oakWainscot);
  // Baseboard plinth and chair rail molding
  boxM(-4.0, 0.2, 3.25, 4.0, 0.45, 3.4, pal.walnutDark);
  boxM(-4.0, 1.15, 3.25, 4.0, 1.3, 3.4, pal.walnutDark);

  // 3. Vertical stone pilasters framing the bays and the doorway alcove
  const pilasters = [
    [-4.0, -3.2],
    [-1.3, -1.0],
    [1.0, 1.3],
    [3.2, 4.0],
  ];
  for (const [x0, x1] of pilasters) {
    boxM(x0, 0.2, 3.2, x1, 3.7, 4.0, pal.pierStone);
    boxM(x0, 0.2, 3.1, x1, 0.6, 3.2, pal.graniteDark);
    boxM(x0, 3.3, 3.1, x1, 3.6, 3.2, pal.limestoneLight);
  }

  // Upper stone frieze band along +Z wall
  boxM(-4.0, 3.6, 3.2, 4.0, 4.0, 4.0, pal.limestoneLight);

  // 4. Recessed doorway alcove & clear +Z room_entry portal (width 1.6m, height 2.4m above 0.2m floor)
  // Carved walnut door surround frame
  boxM(-1.0, 0.2, 3.2, -0.8, 2.6, 3.5, pal.walnutDark);
  boxM(0.8, 0.2, 3.2, 1.0, 2.6, 3.5, pal.walnutDark);
  boxM(-1.1, 2.6, 3.15, 1.1, 2.9, 3.6, pal.limestoneLight);
  boxM(-0.9, 2.6, 3.1, 0.9, 2.8, 3.15, pal.walnutDark);
  // Clear unobstructed room_entry portal: x = -0.8..+0.8, y = 0.2..2.6, z = +3.1..+4.0
  clearM(-0.8, 0.2, 3.1, 0.8, 2.6, 4.0);

  // 5. Brass room-number plaque mounted right of the doorway (x = +1.4..+2.0, y = 1.6..2.0)
  boxM(1.4, 1.6, 3.25, 2.0, 2.0, 3.4, pal.brassTrim, 'gilded_trim');
  if (lod === 0) {
    boxM(1.5, 1.7, 3.25, 1.9, 1.9, 3.3, pal.walnutDark);
    boxM(1.6, 1.75, 3.2, 1.7, 1.85, 3.25, pal.brassTrim, 'gilded_trim');
    boxM(1.75, 1.75, 3.2, 1.85, 1.85, 3.25, pal.brassTrim, 'gilded_trim');
  }

  // 6. Decorative recessed timber panel frames on left & right wall bays
  for (const [bx0, bx1] of [
    [-2.9, -1.6],
    [1.6, 2.9],
  ]) {
    boxM(bx0, 1.5, 3.3, bx1, 1.6, 3.4, pal.walnutDark);
    boxM(bx0, 2.8, 3.3, bx1, 2.9, 3.4, pal.walnutDark);
    boxM(bx0, 1.5, 3.3, bx0 + 0.1, 2.9, 3.4, pal.walnutDark);
    boxM(bx1 - 0.1, 1.5, 3.3, bx1, 2.9, 3.4, pal.walnutDark);
  }

  // 7. Flanking unlit wrought-iron wall sconce brackets & brass cages (no emissive/flame voxels)
  for (const sx of [-1.15, 1.15]) {
    boxM(sx - 0.1, 1.9, 3.05, sx + 0.1, 2.2, 3.2, pal.ironRail, 'hammered_iron');
    boxM(sx - 0.1, 2.2, 2.95, sx + 0.1, 2.45, 3.15, pal.brassTrim, 'gilded_trim');
  }
}

/**
 * Builds the coffered timber-and-stone ceiling slab (y = 3.7..4.0) and transverse
 * stone ceiling ribs spanning between the +Z wall and -Z arcade piers.
 */
function buildCofferedCeilingAndRibs(m, pal, lod) {
  const { boxM, clearM } = m;

  if (lod === 2) {
    boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 4.0, 0xb8ad9b);
    clearM(-4.0, 0.25, -1.75, 4.0, 3.25, 1.75);
    return;
  }

  // Full top floor/ceiling slab for vertical stacking (y = 3.7..4.0)
  boxM(-4.0, 3.7, -4.0, 4.0, 4.0, 4.0, pal.ashlarWall);

  // Coffered walnut timber ceiling beams inset underneath (y = 3.5..3.7)
  boxM(-3.4, 3.5, -3.2, 3.4, 3.7, -2.8, pal.walnutDark);
  boxM(-3.4, 3.5, 2.8, 3.4, 3.7, 3.2, pal.walnutDark);
  boxM(-3.4, 3.5, -0.2, 3.4, 3.7, 0.2, pal.walnutDark);

  // Three transverse stone structural ribs at x = -4.0..-3.4, -0.3..+0.3, +3.4..+4.0
  const ribSpans = [
    [-4.0, -3.4],
    [-0.3, 0.3],
    [3.4, 4.0],
  ];
  for (const [rx0, rx1] of ribSpans) {
    boxM(rx0, 3.3, -3.4, rx1, 3.7, 3.4, pal.pierStone);
    if (lod === 0) {
      boxM(rx0, 3.0, -3.4, rx1, 3.3, -2.9, pal.limestoneLight);
      boxM(rx0, 3.0, 2.9, rx1, 3.3, 3.4, pal.limestoneLight);
    }
  }

  // Guarantee +/-X gallery_link portals (width 3.4m/3.6m, height 3.0m) are 100% clear
  const galleryHalfW = lod === 1 ? 1.8 : 1.7;
  clearM(-4.0, 0.2, -galleryHalfW, 4.0, 3.2, galleryHalfW);
}

function build(options = {}) {
  const rawLod = Number(options?.lodLevel ?? options?.lod ?? 0);
  const lod = Math.max(0, Math.min(2, Math.floor(Number.isFinite(rawLod) ? rawLod : 0)));
  const vs = LOD_VOXEL_SIZE_M[lod];
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = grid(dimX, dimY, dimZ, vs);

  const pal = {
    ashlarWall: paint('ashlar', 0xb8ad9b),
    pierStone: paint('ashlar', 0x9c9180),
    limestoneLight: paint('plaster', 0xd4cab7),
    plasterWall: paint('plaster', 0xc8bfa8),
    graniteDark: paint('ashlar', 0x5c5852),

    floorSlate: paint('tile', 0x6b6d70),
    floorTileWarm: paint('tile', 0xa8957a),

    carpetCrimson: paint('silk', 0x8f2424),
    carpetDeep: paint('silk', 0x6e1818),
    carpetGold: paint('silk', 0xc99c3c),

    oakWainscot: paint('timber', 0x8c5e34),
    walnutDark: paint('timber', 0x4d2e1b),

    ironRail: paint('metal', 0x2b2e33),
    brassTrim: paint('metal', 0xd6ab48),
  };

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  // 1. Corridor floor deck with geometric stone tiles and red carpet runner
  buildFloorDeckAndCarpet(m, pal, lod);

  // 2. Courtyard-facing (-Z) twin-arch arcade & carved stone balustrade
  buildCourtyardArcade(m, pal, lod);

  // 3. Outer (+Z) guestroom wall, 1.6m x 2.4m doorway alcove & brass room-number plaque
  buildGuestroomWall(m, pal, lod);

  // 4. Coffered ceiling slab, transverse ribs & unobstructed +/-X gallery portals
  buildCofferedCeilingAndRibs(m, pal, lod);

  if (lod === 0) {
    const stamp = wallFrame(g, 'rear', 4);
    steppedPier(stamp, {
      center: 40,
      base: 2,
      spring: 24,
      half: 2,
      stone: pal.pierStone,
      trim: pal.limestoneLight,
    });
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

export default Object.freeze({
  id: ENTRY_ID,
  name: '庭院旅馆中庭环廊跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
