import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_crf_cartographer_drafting_desk';

const SX = 130;
const SY = 94;
const SZ = 70;
const VS = 0.015;
const MAT_KEYS = ['timber', 'endgrain', 'brass', 'iron', 'fabric', 'plaster', 'glass', 'feather'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Cartographer Slanted Drafting Desk',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['crafting', 'cartography', 'desk', 'map', 'drafting', 'scroll', 'furnishing']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'desk_front',
    label: 'Cartography Desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'chart_surface',
    label: 'Drafting Surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0, z: 0.96 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0.89, z: 0.22 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.30, y: 0, z: 1.02 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'chart_read',
    label: 'Inspect Chart',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 0.96 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0.90, z: 0.45 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 0, z: 1.02 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cartography_station',
      kind: 'station',
      socket: 'desk_front',
      at: Object.freeze([0, 0.88, 0.14]),
      domain: 'cartography',
    }),
    Object.freeze({
      id: 'drafting_surface',
      kind: 'surface',
      socket: 'chart_surface',
      at: Object.freeze([0.30, 0.89, 0.10]),
      accepts: Object.freeze(['scroll', 'map', 'chart', 'compass', 'inkwell', 'quill', 'ruler']),
      clearanceM: Object.freeze([0.70, 0.35, 0.45]),
    }),
    Object.freeze({
      id: 'pinned_chart',
      kind: 'text',
      socket: 'chart_read',
      at: Object.freeze([-0.15, 0.90, 0.12]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'cartography_desk',
  heightM: +(SY * VS).toFixed(4),
  footprintM: Object.freeze({ x: +(SX * VS).toFixed(4), z: +(SZ * VS).toFixed(4) }),
  interactionSockets,
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const oakXY = paint('timber', 0x6f4c2e, { plane: 'xy', plankW: 5, plankLen: 28, mortar: true });
  const oakZY = paint('timber', 0x624227, { plane: 'zy', plankW: 5, plankLen: 26, mortar: true });
  const oakXZ = paint('timber', 0x86603c, { plane: 'xz', plankW: 4, plankLen: 32, mortar: true });
  const darkOak = paint('timber', 0x452d1a, { plane: 'xy', plankW: 4, plankLen: 20, mortar: false });
  const endgrain = paint('endgrain', 0x7c5838, { variance: 0.08 });
  const brass = paint('metal', 0xc99c3c, { variance: 0.07 });
  const brassDark = paint('metal', 0x8c6724, { variance: 0.07 });
  const iron = paint('metal', 0x313438, { variance: 0.08 });
  const parchment = paint('plaster', 0xe6d6b0, { plane: 'xz', variance: 0.06 });
  const mapInk = paint('plaster', 0x5c422c, { plane: 'xz', variance: 0.04 });
  const scrollRibbon = paint('silk', 0x7a252a, { variance: 0.07 });
  const glass = paint('glaze', 0x4e5558, { variance: 0.06 });
  const featherWhite = paint('feather', 0xeee9dc, { variance: 0.05 });
  const featherTip = paint('feather', 0xbda988, { variance: 0.06 });

  // --- 1. Turned braced oak legs grounded at y=0 ---
  const legPositions = [
    [12, 12], [117, 12], [12, 57], [117, 57],
  ];
  for (const [lx, lz] of legPositions) {
    const legH = lz < 30 ? 59 : 51;
    const profile = [
      [0, 3.6],
      [4, 2.8],
      [10, 2.2],
      [18, 3.4],
      [28, 2.3],
      [38, 3.2],
      [46, 2.6],
      [legH, 3.2],
    ];
    lathe(g, lx, lz, profile, oakXY, 'timber');
    // Brass foot ferrule at y=0
    g.box(lx - 3, 0, lz - 3, lx + 3, 2, lz + 3, brassDark, 'brass');
  }

  // Lower H-stretcher frame and diagonal cross-bracing
  g.box(12, 14, 10, 14, 17, 59, darkOak, 'timber');
  g.box(115, 14, 10, 117, 17, 59, darkOak, 'timber');
  g.box(12, 14, 32, 117, 17, 36, darkOak, 'timber');
  strand(g, [[14, 16, 14], [40, 44, 14]], darkOak, 1.0, 'timber');
  strand(g, [[115, 16, 14], [89, 44, 14]], darkOak, 1.0, 'timber');

  // Apron rails under slanted desk frame
  g.box(10, 46, 10, 119, 53, 14, oakXY, 'timber');
  g.box(10, 46, 55, 119, 51, 59, oakXY, 'timber');
  g.box(10, 46, 12, 14, 53, 57, oakZY, 'timber');
  g.box(115, 46, 12, 119, 53, 57, oakZY, 'timber');

  // --- 2. Raised rear cubby rail holding rolled map scrolls (z=8..23, y=54..88) ---
  g.box(8, 54, 8, 121, 58, 24, oakXZ, 'timber');
  // Side panels, back panel, top rail
  g.box(8, 59, 8, 11, 86, 23, oakZY, 'timber');
  g.box(118, 59, 8, 121, 86, 23, oakZY, 'timber');
  g.box(8, 59, 8, 121, 86, 10, oakXY, 'timber');
  g.box(7, 86, 7, 122, 89, 24, darkOak, 'timber');
  // Middle horizontal shelf dividing into 2 rows x 3 cols = 6 cubby slots
  g.box(11, 71, 10, 118, 73, 23, oakXZ, 'timber');
  for (const dx of [45, 84]) {
    g.box(dx - 1, 58, 10, dx + 1, 86, 23, oakZY, 'timber');
  }

  // Rolled map scrolls tucked neatly into rear cubbies
  const scrollSlots = [
    { x: 24, y: 63, z: 18, ribbon: true },
    { x: 34, y: 64, z: 17, ribbon: false },
    { x: 60, y: 63, z: 18, ribbon: true },
    { x: 100, y: 63, z: 18, ribbon: true },
    { x: 27, y: 78, z: 18, ribbon: false },
    { x: 65, y: 78, z: 17, ribbon: true },
    { x: 96, y: 78, z: 18, ribbon: false },
    { x: 108, y: 78, z: 17, ribbon: true },
  ];
  for (const sc of scrollSlots) {
    for (let z = 11; z <= 25; z++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9 && (d >= 1.3 || z <= 13)) {
            const isTie = sc.ribbon && z >= 20 && z <= 22;
            g.set(sc.x + dx, sc.y + dy, z, isTie ? scrollRibbon(sc.x + dx, sc.y + dy, z) : parchment(sc.x + dx, sc.y + dy, z), 'fabric');
          }
        }
      }
    }
  }

  // Helper: slanted drafting surface height Y at given Z (z=24..64 slopes 63 -> 52)
  function slopeY(z) {
    const t = Math.max(0, Math.min(1, (z - 24) / 40));
    return Math.round(63 - t * 11);
  }

  // --- 3. Slanted oak drafting tabletop ---
  for (let z = 24; z <= 64; z++) {
    const yTop = slopeY(z);
    for (let x = 6; x <= 123; x++) {
      g.box(x, yTop - 3, z, x, yTop, z, x === 6 || x === 123 ? endgrain(x, yTop, z) : oakXZ(x, yTop, z), 'timber');
    }
  }
  // Raised brass-trimmed front pencil-stop lip molding
  for (let x = 6; x <= 123; x++) {
    g.box(x, slopeY(64) + 1, 63, x, slopeY(64) + 2, 64, x % 14 < 2 ? brass : darkOak, x % 14 < 2 ? 'brass' : 'timber');
  }

  // --- 4. Pinned aged chart lying flush on slanted surface ---
  for (let z = 29; z <= 58; z++) {
    const y = slopeY(z) + 1;
    for (let x = 22; x <= 88; x++) {
      // Subtle sepia map contour grid & coastline ink motif
      const isBorder = x === 24 || x === 86 || z === 31 || z === 56;
      const isCoast = Math.abs(Math.sin(x * 0.14) * 5 + 43 - z) < 1.1 && x > 30 && x < 80;
      const isGrid = (x - 22) % 16 === 0 || (z - 29) % 12 === 0;
      g.set(x, y, z, (isBorder || isCoast || isGrid) ? mapInk(x, y, z) : parchment(x, y, z), 'plaster');
    }
  }
  // Brass push-pins holding all 4 chart corners
  for (const [px, pz] of [[24, 31], [86, 31], [24, 56], [86, 56]]) {
    g.set(px, slopeY(pz) + 2, pz, brass, 'brass');
  }

  // --- 5. Brass compass rose medallion (upper-left of desk) ---
  const crX = 16;
  const crZ = 34;
  const crY = slopeY(crZ) + 1;
  for (let dz = -4; dz <= 4; dz++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.1 && (d >= 2.8 || Math.abs(dx) <= 0.6 || Math.abs(dz) <= 0.6)) {
        g.set(crX + dx, slopeY(crZ + dz) + 1, crZ + dz, d < 2 ? brass : brassDark, 'brass');
      }
    }
  }
  g.set(crX, crY + 1, crZ, iron, 'iron');

  // --- 6. Hinged brass dividers/calipers resting open on chart (center-right) ---
  const dX = 76;
  const dZ = 39;
  const dY = slopeY(dZ) + 2;
  g.ellipsoid(dX, dY, dZ, 1.4, 0.9, 1.4, brass, 'brass');
  strand(g, [[dX, dY, dZ], [dX + 8, slopeY(dZ + 12) + 2, dZ + 12]], brass, 0.55, 'brass');
  strand(g, [[dX, dY, dZ], [dX + 14, slopeY(dZ + 8) + 2, dZ + 8]], brassDark, 0.55, 'brass');

  // --- 7. Dark-rimmed empty glass inkwell & feather quill (right side) ---
  const iX = 106;
  const iZ = 38;
  const iY = slopeY(iZ) + 1;
  for (let y = iY; y <= iY + 6; y++) {
    const rOut = y === iY + 6 ? 2.6 : (y === iY + 5 ? 2.0 : 3.4);
    const rIn = y <= iY + 1 ? -1 : rOut - 1.1;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut && d >= rIn) {
          g.set(iX + dx, y, iZ + dz, y >= iY + 5 ? brass(iX + dx, y, iZ + dz) : glass(iX + dx, y, iZ + dz), y >= iY + 5 ? 'brass' : 'glass');
        }
      }
    }
  }
  // Curved goose feather quill anchored inside solid inkwell base and leaning on rim
  strand(g, [
    [105, iY + 1, 39],
    [107, iY + 6, 37],
    [111, iY + 12, 34],
    [117, iY + 19, 30],
  ], featherTip, 0.85, 'feather');
  for (let i = 3; i <= 11; i++) {
    const t = i / 11;
    const fx = Math.round(107 + t * 10);
    const fy = Math.round(iY + 7 + t * 12);
    const fz = Math.round(37 - t * 7);
    g.ellipsoid(fx, fy, fz, 2.2 * Math.sin(t * Math.PI) + 0.7, 1.6, 0.9, featherWhite, 'feather');
  }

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
