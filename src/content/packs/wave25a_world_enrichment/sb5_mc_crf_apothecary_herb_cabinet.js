import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_crf_apothecary_herb_cabinet';

const SX = 116;
const SY = 134;
const SZ = 48;
const VS = 0.016;
const MAT_KEYS = ['timber', 'endgrain', 'glaze', 'brass', 'iron', 'foliage', 'fabric'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Apothecary Multi-Drawer Herb Cabinet',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['crafting', 'apothecary', 'cabinet', 'drawers', 'herbs', 'storage', 'furnishing']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cabinet_front',
    label: 'Herb Drawers',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'mid_shelf_display',
    label: 'Apothecary Shelf',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.06, z: 0.35 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'herb_drawers',
      kind: 'storage',
      socket: 'cabinet_front',
      at: Object.freeze([0, 0.85, 0.36]),
      accepts: Object.freeze(['herb', 'seed', 'spice', 'vial', 'powder', 'reagent', 'dried_plant']),
      slots: 24,
    }),
    Object.freeze({
      id: 'apothecary_shelf',
      kind: 'display',
      socket: 'mid_shelf_display',
      at: Object.freeze([0, 1.06, 0.08]),
      accepts: Object.freeze(['jar', 'bottle', 'mortar', 'bundle', 'herb', 'potion']),
      clearanceM: Object.freeze([1.55, 0.40, 0.42]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'apothecary_cabinet',
  heightM: +(SY * VS).toFixed(4),
  footprintM: Object.freeze({ x: +(SX * VS).toFixed(4), z: +(SZ * VS).toFixed(4) }),
  storageProfile: Object.freeze({ slots: 24 }),
  interactionSockets,
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const walnutXY = paint('timber', 0x563826, { plane: 'xy', plankW: 5, plankLen: 30, mortar: true });
  const walnutZY = paint('timber', 0x4b3121, { plane: 'zy', plankW: 5, plankLen: 26, mortar: true });
  const walnutXZ = paint('timber', 0x64432e, { plane: 'xz', plankW: 4, plankLen: 32, mortar: true });
  const trim = paint('timber', 0x3b2518, { plane: 'xy', plankW: 4, plankLen: 20, mortar: false });
  const drawerFace = paint('timber', 0x6d4932, { plane: 'xy', plankW: 4, plankLen: 24, mortar: false });
  const backPanel = paint('timber', 0x442b1c, { plane: 'xy', plankW: 4, plankLen: 28, mortar: true });
  const endgrain = paint('endgrain', 0x63412b, { variance: 0.08 });
  const brass = paint('metal', 0xc89d3e, { variance: 0.07 });
  const brassDark = paint('metal', 0x8b6724, { variance: 0.07 });
  const porcelain = paint('glaze', 0xeee9dd, { variance: 0.04 });
  const glazeCeladon = paint('glaze', 0x7da08f, { variance: 0.06 });
  const glazeCobalt = paint('glaze', 0x3d5c84, { variance: 0.06 });
  const glazeOchre = paint('glaze', 0xb98642, { variance: 0.06 });
  const glazeClay = paint('glaze', 0x9b5a42, { variance: 0.06 });
  const herbGreen = paint('silk', 0x5b7042, { variance: 0.1 });
  const herbSage = paint('silk', 0x798761, { variance: 0.09 });
  const herbStem = paint('timber', 0x6c5838, { plane: 'xy', plankW: 2, plankLen: 10, mortar: false });
  const twine = paint('silk', 0xb89f72, { variance: 0.07 });

  const x0 = 6;
  const x1 = 109;
  const z0 = 6;
  const z1 = 41;

  // --- 1. Molded plinth base & bracket feet grounded at y=0 ---
  g.box(x0 - 2, 0, z0 - 1, x1 + 2, 6, z1 + 2, trim, 'timber');
  // Subtle front toe-kick arch cutout
  g.clearBox(x0 + 12, 0, z1, x1 - 12, 3, z1 + 2);
  g.box(x0 - 1, 7, z0, x1 + 1, 8, z1 + 1, walnutXZ, 'timber');

  // --- 2. Carcase side walls, back tongue-and-groove panel, and internal dividers ---
  g.box(x0, 9, z0, x0 + 3, 123, z1, walnutZY, 'timber');
  g.box(x1 - 3, 9, z0, x1, 123, z1, walnutZY, 'timber');
  g.box(x0 + 4, 9, z0, x1 - 4, 123, z0 + 3, backPanel, 'timber');

  // Vertical dividers inside lower & upper drawer banks (4 columns)
  const colW = 24;
  const divXs = [x0 + 4 + colW, x0 + 4 + colW * 2, x0 + 4 + colW * 3];
  for (const dx of divXs) {
    g.box(dx - 1, 9, z0 + 4, dx, 63, z1 - 1, trim, 'timber');
    g.box(dx - 1, 93, z0 + 4, dx, 123, z1 - 1, trim, 'timber');
  }

  // Horizontal shelf dividers
  g.box(x0, 62, z0, x1, 64, z1 + 2, walnutXZ, 'timber');
  g.box(x0, 62, z1 + 2, x1, 64, z1 + 2, endgrain, 'endgrain');
  g.box(x0, 91, z0, x1, 93, z1 + 1, walnutXZ, 'timber');
  g.box(x0, 122, z0, x1, 124, z1 + 1, walnutXZ, 'timber');

  // Helper to sculpt recessed drawer front with porcelain label plaque & brass ring pull
  function drawDrawer(dx0, dy0, dx1, dy1) {
    // Inner solid carcase box
    g.box(dx0, dy0, z0 + 4, dx1, dy1, z1 - 2, walnutXY, 'timber');
    // Slightly proud drawer face panel
    g.box(dx0 + 1, dy0 + 1, z1 - 1, dx1 - 1, dy1 - 1, z1, drawerFace, 'timber');
    const mx = Math.round((dx0 + dx1) * 0.5);
    const my = Math.round((dy0 + dy1) * 0.5);
    // Porcelain label plaque (top half of drawer front)
    g.box(mx - 4, my + 1, z1 + 1, mx + 4, Math.min(dy1 - 2, my + 3), z1 + 1, porcelain, 'glaze');
    // Tiny dark brass frame corners on plaque
    g.set(mx - 5, my + 2, z1 + 1, brassDark, 'brass');
    g.set(mx + 5, my + 2, z1 + 1, brassDark, 'brass');
    // Brass ring pull (lower half)
    g.set(mx, my - 2, z1 + 1, brass, 'brass');
    g.set(mx - 1, my - 3, z1 + 1, brass, 'brass');
    g.set(mx + 1, my - 3, z1 + 1, brass, 'brass');
    g.set(mx, my - 4, z1 + 1, brassDark, 'brass');
  }

  // --- 3. Lower bank: 4 rows x 4 cols = 16 recessed drawers ---
  const lowerRows = [
    [9, 21], [22, 34], [35, 47], [48, 61],
  ];
  for (const [ry0, ry1] of lowerRows) {
    for (let c = 0; c < 4; c++) {
      const cx0 = x0 + 4 + c * colW;
      const cx1 = cx0 + colW - 2;
      drawDrawer(cx0, ry0, cx1, ry1);
    }
  }

  // --- 4. Upper bank: 2 rows x 4 cols = 8 recessed drawers (total 24 slots!) ---
  const upperRows = [
    [94, 107], [108, 121],
  ];
  for (const [ry0, ry1] of upperRows) {
    for (let c = 0; c < 4; c++) {
      const cx0 = x0 + 4 + c * colW;
      const cx1 = cx0 + colW - 2;
      drawDrawer(cx0, ry0, cx1, ry1);
    }
  }

  // --- 5. Open mid-shelf alcove: glazed ceramic apothecary jars & hanging herb bundles ---
  const jars = [
    { x: 20, z: 24, glaze: glazeCeladon, h: 14, r: 4.5 },
    { x: 34, z: 20, glaze: glazeCobalt, h: 17, r: 4.8 },
    { x: 48, z: 27, glaze: porcelain, h: 12, r: 4.0 },
    { x: 67, z: 22, glaze: glazeOchre, h: 16, r: 4.7 },
    { x: 82, z: 25, glaze: glazeClay, h: 13, r: 4.2 },
    { x: 96, z: 21, glaze: glazeCeladon, h: 15, r: 4.6 },
  ];
  for (const j of jars) {
    const profile = [
      [65, j.r * 0.85],
      [65 + Math.round(j.h * 0.35), j.r],
      [65 + Math.round(j.h * 0.72), j.r * 0.92],
      [65 + Math.round(j.h * 0.88), j.r * 0.58],
      [65 + j.h, j.r * 0.65],
    ];
    lathe(g, j.x, j.z, profile, j.glaze, 'glaze');
    // Glazed lid knob
    g.ellipsoid(j.x, 66 + j.h, j.z, j.r * 0.62, 1.0, j.r * 0.62, porcelain, 'glaze');
    g.ellipsoid(j.x, 68 + j.h, j.z, 1.2, 1.2, 1.2, brass, 'brass');
    // White ceramic label band on front of jar
    for (let dx = -2; dx <= 2; dx++) {
      g.box(j.x + dx, 69, j.z + Math.ceil(j.r), j.x + dx, 72, j.z + Math.ceil(j.r), porcelain, 'glaze');
    }
  }

  // Hanging dried herb bundles suspended from brass hooks on upper alcove soffit (y=90)
  for (const hx of [28, 57, 89]) {
    const hz = 34;
    g.box(hx, 88, hz - 1, hx, 90, hz + 1, brass, 'brass');
    strand(g, [[hx, 88, hz], [hx, 84, hz]], twine, 0.5, 'fabric');
    // Hemp tie knot
    g.ellipsoid(hx, 83, hz, 1.8, 0.9, 1.8, twine, 'fabric');
    // Inverted tapered dried herb bundle sprigs
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const sx = hx + Math.cos(ang) * 2.8;
      const sz = hz + Math.sin(ang) * 2.4;
      strand(g, [[hx, 84, hz], [sx, 74, sz]], herbStem, 0.45, 'timber');
      g.ellipsoid(sx, 75, sz, 1.9, 3.2, 1.9, s % 2 === 0 ? herbGreen : herbSage, 'foliage');
    }
  }

  // --- 6. Molded dentil crown cornice ---
  g.box(x0 - 1, 125, z0 - 1, x1 + 1, 126, z1 + 2, trim, 'timber');
  // Repeating dentil tooth blocks along front & sides
  for (let x = x0; x <= x1; x += 4) {
    g.box(x, 127, z1 + 2, Math.min(x1, x + 1), 128, z1 + 3, walnutXY, 'timber');
  }
  for (let z = z0; z <= z1; z += 4) {
    g.box(x0 - 2, 127, z, x0 - 1, 128, Math.min(z1, z + 1), walnutZY, 'timber');
    g.box(x1 + 1, 127, z, x1 + 2, 128, Math.min(z1, z + 1), walnutZY, 'timber');
  }
  // Upper projecting crown cap molding
  g.box(x0 - 3, 129, z0 - 2, x1 + 3, 132, z1 + 5, trim, 'timber');
  g.box(x0 - 2, 132, z0 - 1, x1 + 2, 133, z1 + 4, walnutXZ, 'timber');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = resolveOpts(idOrOpts, maybeOpts);
  const id = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const g = sculpt();
  return finish(id, g, opts);
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ...spec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
