import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_crf_alchemist_alembic_table';

const SX = 136;
const SY = 100;
const SZ = 68;
const VS = 0.015;
const MAT_KEYS = ['timber', 'endgrain', 'stone', 'iron', 'brass', 'glass', 'fabric', 'plaster'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Alchemist Alembic Workbench',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['crafting', 'alchemy', 'workbench', 'alembic', 'glass', 'furnishing']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bench_front',
    label: 'Alchemy Station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'alembic_display',
    label: 'Reagent Surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.90 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0.92, z: 0.12 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.35, y: 0, z: 0.98 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'alchemy_station',
      kind: 'station',
      socket: 'bench_front',
      at: Object.freeze([0, 0.90, 0.05]),
      domain: 'alchemy',
    }),
    Object.freeze({
      id: 'bench_display',
      kind: 'display',
      socket: 'alembic_display',
      at: Object.freeze([0.35, 0.92, 0.08]),
      accepts: Object.freeze(['flask', 'vial', 'herb', 'reagent', 'scroll', 'mortar']),
      clearanceM: Object.freeze([0.65, 0.45, 0.45]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'alchemy_bench',
  heightM: +(SY * VS).toFixed(4),
  footprintM: Object.freeze({ x: +(SX * VS).toFixed(4), z: +(SZ * VS).toFixed(4) }),
  interactionSockets,
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

// Hollow translucent ribbed glass vessel (STRICTLY empty & dry, zero static liquid slab).
function hollowGlassVessel(g, cx, cz, profile, glassCol, rimCol) {
  for (let i = 1; i < profile.length; i++) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const rOuter = r0 + (r1 - r0) * t;
      const rInner = y <= y0 + 1 && i === 1 ? -1 : Math.max(0, rOuter - 1.25);
      const isRib = (y - profile[0][0]) % 4 === 0 && rOuter > 3.5;
      const rUse = isRib ? rOuter + 0.45 : rOuter;
      const span = Math.ceil(rUse);
      for (let dz = -span; dz <= span; dz++) {
        for (let dx = -span; dx <= span; dx++) {
          const d = Math.hypot(dx, dz);
          if (d <= rUse && d >= rInner) {
            const col = i === profile.length - 1 && y >= y1 - 1 ? rimCol(cx + dx, y, cz + dz) : glassCol(cx + dx, y, cz + dz);
            g.set(cx + dx, y, cz + dz, col, 'glass');
          }
        }
      }
    }
  }
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const oakXY = paint('timber', 0x624328, { plane: 'xy', plankW: 5, plankLen: 30, mortar: true });
  const oakZY = paint('timber', 0x563922, { plane: 'zy', plankW: 5, plankLen: 26, mortar: true });
  const oakXZ = paint('timber', 0x765335, { plane: 'xz', plankW: 4, plankLen: 34, mortar: true });
  const darkOak = paint('timber', 0x3f2a19, { plane: 'xy', plankW: 4, plankLen: 20, mortar: false });
  const endgrain = paint('endgrain', 0x805d3d, { variance: 0.08 });
  const stone = paint('ashlar', 0x7b7a75, { plane: 'xy', courseH: 3, blockW: 6, mortar: false });
  const stoneLight = paint('ashlar', 0x99968f, { plane: 'xz', blockW: 5, blockD: 5, mortar: false });
  const iron = paint('metal', 0x33363b, { variance: 0.08 });
  const brass = paint('metal', 0xc99c3c, { variance: 0.07 });
  const brassDark = paint('metal', 0x8c6724, { variance: 0.07 });
  const glass = paint('glaze', 0xcfe2e4, { variance: 0.05 });
  const glassRim = paint('glaze', 0xe5f0f1, { variance: 0.04 });
  const parchment = paint('plaster', 0xe6d9b8, { plane: 'xz', variance: 0.06 });
  const scrollWrap = paint('silk', 0x7c2c2c, { variance: 0.07 });
  const cork = paint('endgrain', 0x9b7a52, { variance: 0.09 });

  // --- 1. Heavy oak workbench legs, brass corner guards & lower shelf ---
  const legs = [
    [10, 9], [118, 9], [10, 51], [118, 51],
  ];
  for (const [lx, lz] of legs) {
    g.box(lx, 0, lz, lx + 7, 55, lz + 7, oakXY, 'timber');
    // Brass foot sabots at y=0
    g.box(lx - 1, 0, lz - 1, lx + 8, 5, lz + 8, brassDark, 'brass');
    g.box(lx, 6, lz, lx + 7, 7, lz + 7, brass, 'brass');
    // Upper brass leg collar
    g.box(lx - 1, 49, lz - 1, lx + 8, 54, lz + 8, brass, 'brass');
  }

  // Mortised stretcher rails
  g.box(16, 12, 11, 120, 16, 15, darkOak, 'timber');
  g.box(16, 12, 52, 120, 16, 56, darkOak, 'timber');
  g.box(12, 12, 14, 16, 16, 53, oakZY, 'timber');
  g.box(119, 12, 14, 123, 16, 53, oakZY, 'timber');

  // Slatted lower storage shelf
  for (let z = 14; z <= 52; z += 5) {
    g.box(14, 17, z, 121, 19, Math.min(52, z + 3), oakXZ, 'timber');
  }
  // Dry wooden storage box & spare empty stone mortar jar on lower shelf
  g.box(24, 20, 22, 46, 32, 42, oakXY, 'timber');
  g.box(24, 30, 22, 46, 32, 42, darkOak, 'timber');
  g.box(24, 20, 22, 26, 32, 42, iron, 'iron');
  g.box(44, 20, 22, 46, 32, 42, iron, 'iron');
  lathe(g, 98, 32, [[20, 5.5], [24, 6.8], [30, 6.2], [34, 4.2], [36, 4.6]], stone, 'stone');

  // Apron frame and two recessed front drawers with brass ring pulls
  g.box(14, 44, 10, 121, 55, 57, oakXY, 'timber');
  for (const [dx0, dx1] of [[24, 62], [73, 111]]) {
    g.box(dx0, 46, 58, dx1, 53, 58, darkOak, 'timber');
    g.box(dx0 + 2, 47, 59, dx1 - 2, 52, 59, oakXY, 'timber');
    const mx = Math.round((dx0 + dx1) * 0.5);
    g.box(mx - 2, 49, 60, mx + 2, 50, 60, brass, 'brass');
    g.set(mx, 48, 60, brassDark, 'brass');
  }

  // Thick oak butcher-block tabletop
  g.box(6, 56, 6, 129, 60, 61, oakXZ, 'timber');
  g.box(6, 56, 61, 129, 60, 61, endgrain, 'endgrain');
  g.box(6, 56, 6, 129, 60, 6, endgrain, 'endgrain');
  // Brass corner guards on tabletop
  for (const [cx, sx] of [[6, 1], [129, -1]]) {
    for (const [cz, sz] of [[6, 1], [61, -1]]) {
      g.box(cx, 56, cz, cx + sx * 6, 61, cz + sz * 1, brass, 'brass');
      g.box(cx, 56, cz, cx + sx * 1, 61, cz + sz * 6, brass, 'brass');
      g.set(cx + sx * 4, 61, cz, brassDark, 'brass');
      g.set(cx, 61, cz + sz * 4, brassDark, 'brass');
    }
  }
  const topY = 61;

  // --- 2. Coiled brass retort alembic stand (left side) ---
  const aX = 32;
  const aZ = 29;
  // Cast-iron tripod stand
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.4;
    const fx = aX + Math.cos(ang) * 11;
    const fz = aZ + Math.sin(ang) * 11;
    strand(g, [[fx, topY, fz], [aX + Math.cos(ang) * 7, topY + 12, aZ + Math.sin(ang) * 7]], iron, 1.1, 'iron');
    g.ellipsoid(fx, topY, fz, 1.5, 0.9, 1.5, iron, 'iron');
  }
  // Iron support ring
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    g.set(aX + Math.cos(ang) * 7.2, topY + 12, aZ + Math.sin(ang) * 7.2, iron, 'iron');
  }
  // Empty bulbous blown-glass retort flask resting in iron ring
  hollowGlassVessel(g, aX, aZ, [
    [topY + 6, 2.5],
    [topY + 9, 6.4],
    [topY + 14, 7.6],
    [topY + 19, 6.2],
    [topY + 23, 3.0],
    [topY + 27, 2.8],
  ], glass, glassRim);
  // Brass clamp collar and swan-neck dome
  for (let a = 0; a < 36; a++) {
    const ang = (a / 36) * Math.PI * 2;
    g.set(aX + Math.cos(ang) * 3.2, topY + 26, aZ + Math.sin(ang) * 3.2, brass, 'brass');
  }
  // Brass vertical riser rod & coil condenser support
  const cX = 56;
  const cZ = 24;
  g.box(cX - 5, topY, cZ - 5, cX + 5, topY + 2, cZ + 5, brassDark, 'brass');
  g.box(cX - 1, topY + 2, cZ - 1, cX + 1, topY + 34, cZ + 1, brass, 'brass');
  // Helical coiled brass condenser tube
  const coilPts = [];
  for (let i = 0; i <= 54; i++) {
    const t = i / 54;
    const ang = t * Math.PI * 6;
    coilPts.push([
      cX + Math.cos(ang) * 4.8,
      topY + 12 + t * 18,
      cZ + Math.sin(ang) * 4.8,
    ]);
  }
  strand(g, coilPts, brass, 0.75, 'brass');
  // Curved brass gooseneck tube linking alembic top to condenser coil top
  strand(g, [
    [aX, topY + 27, aZ],
    [aX + 3, topY + 33, aZ - 1],
    [aX + 12, topY + 35, cZ + 1],
    [cX, topY + 32, cZ],
    [coilPts[coilPts.length - 1][0], coilPts[coilPts.length - 1][1], coilPts[coilPts.length - 1][2]],
  ], brass, 0.85, 'brass');
  // Drip spout leading into empty receiving beaker below
  strand(g, [
    [coilPts[0][0], coilPts[0][1], coilPts[0][2]],
    [cX + 6, topY + 10, cZ + 5],
    [cX + 6, topY + 7, cZ + 5],
  ], brass, 0.65, 'brass');
  hollowGlassVessel(g, cX + 6, cZ + 5, [
    [topY, 3.6], [topY + 4, 3.8], [topY + 8, 3.2], [topY + 10, 2.4],
  ], glass, glassRim);

  // --- 3. Pair of translucent ribbed empty glass flasks/beakers (front-left) ---
  hollowGlassVessel(g, 20, 48, [
    [topY, 4.6], [topY + 5, 4.0], [topY + 11, 2.3], [topY + 16, 1.8], [topY + 18, 2.2],
  ], glass, glassRim);
  g.ellipsoid(20, topY + 19, 48, 1.4, 1.2, 1.4, cork, 'endgrain');

  hollowGlassVessel(g, 38, 50, [
    [topY, 3.0], [topY + 6, 3.1], [topY + 11, 3.1],
  ], glass, glassRim);

  // --- 4. Brass balance scale (center-back) ---
  const sX = 78;
  const sZ = 22;
  lathe(g, sX, sZ, [[topY, 6.2], [topY + 2, 5.2], [topY + 4, 2.2]], brassDark, 'brass');
  g.box(sX - 1, topY + 4, sZ - 1, sX + 1, topY + 30, sZ + 1, brass, 'brass');
  g.ellipsoid(sX, topY + 31, sZ, 2.0, 2.0, 1.5, brass, 'brass');
  // Crossbeam slightly tilted for natural poise
  strand(g, [[sX - 13, topY + 28, sZ], [sX + 13, topY + 30, sZ]], brass, 0.75, 'brass');
  // Left & right suspended brass pans
  for (const [px, py] of [[sX - 13, topY + 14], [sX + 13, topY + 16]]) {
    strand(g, [[px, py + 14, sZ], [px - 3, py, sZ - 2]], brassDark, 0.45, 'brass');
    strand(g, [[px, py + 14, sZ], [px + 3, py, sZ - 2]], brassDark, 0.45, 'brass');
    strand(g, [[px, py + 14, sZ], [px, py, sZ + 3]], brassDark, 0.45, 'brass');
    g.ellipsoid(px, py - 1, sZ, 4.2, 1.0, 4.2, brass, 'brass');
    g.clearBox(px - 2, py, sZ - 2, px + 2, py, sZ + 2);
  }

  // --- 5. Carved stone mortar & pestle (right-front) ---
  const mX = 98;
  const mZ = 45;
  for (let y = topY; y <= topY + 9; y++) {
    const t = (y - topY) / 9;
    const rOut = 4.2 + Math.sin(t * Math.PI * 0.72) * 2.8;
    const rIn = y <= topY + 2 ? -1 : rOut - 1.9;
    for (let dz = -8; dz <= 8; dz++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut && d >= rIn) {
          g.set(mX + dx, y, mZ + dz, y >= topY + 8 ? stoneLight(mX + dx, y, mZ + dz) : stone(mX + dx, y, mZ + dz), 'stone');
        }
      }
    }
  }
  strand(g, [[mX - 1, topY + 3, mZ], [mX + 5, topY + 13, mZ - 2]], stoneLight, 1.35, 'stone');

  // --- 6. Rolled parchment scroll & dry note sheet (right-back) ---
  const rX0 = 104;
  const rX1 = 123;
  const rZ = 24;
  for (let x = rX0; x <= rX1; x++) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dy = 0; dy <= 5; dy++) {
        const d = Math.hypot(dz, dy - 2.5);
        if (d <= 2.9 && (d >= 1.4 || (x > rX0 + 1 && x < rX1 - 1))) {
          const isRibbon = x >= 112 && x <= 114;
          g.set(x, topY + dy, rZ + dz, isRibbon ? scrollWrap(x, topY + dy, rZ + dz) : parchment(x, topY + dy, rZ + dz), 'fabric');
        }
      }
    }
  }
  // Open flat parchment sheet slightly angled with brass paperweight
  for (let z = 34; z <= 55; z++) {
    for (let x = 60; x <= 84; x++) {
      g.set(x, topY, z, parchment(x, topY, z), 'plaster');
    }
  }
  g.ellipsoid(63, topY + 1, 37, 1.4, 1.2, 1.4, brass, 'brass');
  g.ellipsoid(81, topY + 1, 52, 1.4, 1.2, 1.4, brass, 'brass');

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
