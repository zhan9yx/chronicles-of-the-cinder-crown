import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_mkt_covered_arcade_stall_bay';

const SX = 132;
const SY = 116;
const SZ = 92;
const VS = 0.025;
const MAT_KEYS = ['timber', 'endgrain', 'stone', 'iron', 'brass', 'fabric'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Covered Market Arcade Stall Bay',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['market', 'stall', 'arcade', 'canopy', 'counter', 'shelf', 'furnishing']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'counter_front',
    label: 'Trade Counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.68 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'shelf_display',
    label: 'Produce Display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.12 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: -0.35 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.22 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stall_counter',
      kind: 'counter',
      socket: 'counter_front',
      at: Object.freeze([0, 0.92, 0.62]),
    }),
    Object.freeze({
      id: 'produce_display',
      kind: 'display',
      socket: 'shelf_display',
      at: Object.freeze([0, 1.15, -0.50]),
      accepts: Object.freeze(['produce', 'goods', 'crate', 'basket', 'vessel', 'food']),
      clearanceM: Object.freeze([2.4, 0.55, 0.60]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'market_stall',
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

  const oakXY = paint('timber', 0x6f4c2f, { plane: 'xy', plankW: 5, plankLen: 28, mortar: true });
  const oakZY = paint('timber', 0x634329, { plane: 'zy', plankW: 5, plankLen: 28, mortar: true });
  const oakXZ = paint('timber', 0x86613e, { plane: 'xz', plankW: 5, plankLen: 30, mortar: true });
  const darkTrim = paint('timber', 0x452d1b, { plane: 'xy', plankW: 4, plankLen: 20, mortar: false });
  const darkTrimZY = paint('timber', 0x452d1b, { plane: 'zy', plankW: 4, plankLen: 20, mortar: false });
  const counterTop = paint('timber', 0x9b744b, { plane: 'xz', plankW: 4, plankLen: 34, mortar: true });
  const endgrain = paint('endgrain', 0x7b5634, { variance: 0.08 });
  const stoneXY = paint('ashlar', 0x7b7871, { plane: 'xy', courseH: 3, blockW: 6, mortar: true });
  const iron = paint('metal', 0x32363c, { variance: 0.08 });
  const brass = paint('metal', 0xc29842, { variance: 0.07 });
  const burgundy = paint('silk', 0x7b242c, { variance: 0.08 });
  const burgundyDark = paint('silk', 0x56161d, { variance: 0.07 });
  const cream = paint('silk', 0xeadec4, { variance: 0.07 });
  const creamShade = paint('silk', 0xcbbba0, { variance: 0.07 });

  const xL = 10;
  const xR = 121;
  const zB = 10;
  const zF = 81;

  // --- 1. Grounded stone plinth pads and mortised corner posts ---
  for (const px of [xL, xR]) {
    for (const pz of [zB, zF]) {
      g.box(px - 3, 0, pz - 3, px + 3, 4, pz + 3, stoneXY, 'stone');
      g.box(px - 2, 5, pz - 2, px + 2, 6, pz + 2, darkTrim, 'timber');
      const postH = pz === zB ? 105 : 83;
      g.box(px - 2, 6, pz - 2, px + 2, postH, pz + 2, oakXY, 'timber');
      // Chamfer collar bands and mortise peg accents
      for (const cy of [12, 36, 70]) {
        if (cy < postH - 2) {
          g.box(px - 3, cy, pz - 3, px + 3, cy + 1, pz + 3, darkTrim, 'timber');
        }
      }
      g.set(px, 34, pz + (pz === zF ? 2 : -2), brass, 'brass');
      g.set(px, 74, pz + (pz === zF ? 2 : -2), iron, 'iron');
    }
  }

  // Center rear stiffener post
  const xM = Math.round((xL + xR) * 0.5);
  g.box(xM - 2, 0, zB - 2, xM + 2, 4, zB + 2, stoneXY, 'stone');
  g.box(xM - 2, 5, zB - 2, xM + 2, 105, zB + 2, oakXY, 'timber');

  // --- 2. Base plinth sill rails connecting posts solidly on y=0 ---
  g.box(xL, 0, zB - 2, xR, 4, zB + 2, oakXY, 'timber');
  g.box(xL - 2, 0, zB, xL + 2, 4, zF, oakZY, 'timber');
  g.box(xR - 2, 0, zB, xR + 2, 4, zF, oakZY, 'timber');
  g.box(xL, 0, zF - 2, xR, 4, zF + 2, oakXY, 'timber');

  // --- 3. Rear lower wainscot backboard and side wing panels ---
  for (let y = 5; y <= 34; y++) {
    for (let x = xL + 3; x <= xR - 3; x++) {
      g.set(x, y, zB, oakXY(x, y, zB), 'timber');
      g.set(x, y, zB + 1, oakXY(x, y, zB + 1), 'timber');
    }
  }
  // Upper rear back slat rail
  for (let y = 35; y <= 66; y += 1) {
    for (let x = xL + 3; x <= xR - 3; x++) {
      if (y === 65 || y === 66 || Math.floor(x / 6) % 2 === 0) {
        g.set(x, y, zB, oakXY(x, y, zB), 'timber');
      }
    }
  }
  g.box(xL + 2, 65, zB - 1, xR - 2, 68, zB + 2, darkTrim, 'timber');
  g.box(xL + 2, 33, zB - 1, xR - 2, 36, zB + 2, darkTrim, 'timber');

  // Side lower wainscoting panels
  for (const sx of [xL, xR]) {
    g.box(sx - 1, 5, zB + 3, sx + 1, 33, zF - 3, oakZY, 'timber');
    g.box(sx - 2, 32, zB + 2, sx + 2, 35, zF - 2, darkTrimZY, 'timber');
  }

  // --- 4. Front stepped service counter (empty surface ready for runtime goods) ---
  // Front apron panel with recessed framed bays
  for (let y = 5; y <= 32; y++) {
    for (let x = xL + 3; x <= xR - 3; x++) {
      g.set(x, y, zF - 18, oakXY(x, y, zF - 18), 'timber');
      g.set(x, y, zF - 2, oakXY(x, y, zF - 2), 'timber');
      g.set(x, y, zF - 1, oakXY(x, y, zF - 1), 'timber');
    }
  }
  // Raised panel frames across front counter skirt
  for (let bay = 0; bay < 4; bay++) {
    const bx0 = xL + 5 + bay * 26;
    const bx1 = bx0 + 22;
    g.box(bx0, 7, zF, bx1, 9, zF, darkTrim, 'timber');
    g.box(bx0, 28, zF, bx1, 30, zF, darkTrim, 'timber');
    g.box(bx0, 7, zF, bx0 + 2, 30, zF, darkTrim, 'timber');
    g.box(bx1 - 2, 7, zF, bx1, 30, zF, darkTrim, 'timber');
    // Subtle carved diamond center boss
    const bxm = Math.round((bx0 + bx1) * 0.5);
    g.box(bxm - 2, 16, zF, bxm + 2, 20, zF, darkTrim, 'timber');
    g.set(bxm, 18, zF + 1, brass, 'brass');
  }
  // Countertop slab overhang
  g.box(xL - 1, 33, zF - 21, xR + 1, 36, zF + 4, counterTop, 'timber');
  g.box(xL - 1, 33, zF + 4, xR + 1, 35, zF + 4, endgrain, 'endgrain');
  // Stepped display lip at rear of counter (empty slots)
  g.box(xL + 3, 37, zF - 21, xR - 3, 40, zF - 11, counterTop, 'timber');
  g.box(xL + 3, 40, zF - 21, xR - 3, 41, zF - 20, darkTrim, 'timber');

  // --- 5. Interior slatted produce shelves (empty slots for runtime goods) ---
  const shelves = [
    { y: 24, z0: zB + 3, z1: zB + 26 },
    { y: 42, z0: zB + 3, z1: zB + 24 },
    { y: 58, z0: zB + 3, z1: zB + 20 },
  ];
  for (const sh of shelves) {
    // Support ledger rails on sides and center
    for (const bx of [xL + 2, xM, xR - 2]) {
      g.box(bx - 1, sh.y - 2, sh.z0, bx + 1, sh.y - 1, sh.z1, darkTrimZY, 'timber');
      strand(g, [[bx, sh.y - 8, zB + 2], [bx, sh.y - 2, sh.z1 - 2]], darkTrimZY, 0.8, 'timber');
    }
    // Slatted horizontal planks with crisp air gaps
    for (let z = sh.z0 + 1; z <= sh.z1 - 1; z += 4) {
      g.box(xL + 3, sh.y, z, xR - 3, sh.y + 1, Math.min(sh.z1, z + 2), oakXZ, 'timber');
    }
    // Small front lip strip
    g.box(xL + 3, sh.y + 1, sh.z1, xR - 3, sh.y + 2, sh.z1, darkTrim, 'timber');
  }

  // --- 6. Upper eaves beams, carved scalloped fascia, and knee braces ---
  g.box(xL - 4, 102, zB - 2, xR + 4, 106, zB + 2, darkTrim, 'timber');
  g.box(xL - 4, 80, zF - 2, xR + 4, 84, zF + 2, darkTrim, 'timber');
  // Curved end rafters and intermediate stretchers following the catenary canopy underside
  const cZ0 = 6;
  const cZ1 = 87;
  const canopyBaseY = (z) => {
    const tz = (z - cZ0) / (cZ1 - cZ0);
    return 109 - tz * 26 - Math.sin(tz * Math.PI) * 6.2;
  };
  for (const rx of [xL, xM, xR]) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const z = zB - 2 + ((zF + 6) - (zB - 2)) * (i / 8);
      pts.push([rx, canopyBaseY(z) - 2.2, z]);
    }
    strand(g, pts, darkTrimZY, 1.7, 'timber');
  }
  for (const rx of [37, 94]) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const z = zB + ((zF + 5) - zB) * (i / 8);
      pts.push([rx, canopyBaseY(z) - 3.8, z]);
    }
    strand(g, pts, oakZY, 1.0, 'timber');
  }
  // Horizontal mid-purlin stretcher bar tucked beneath the lowest catenary sag
  const midPurlinY = Math.round(canopyBaseY(47) - 3.5);
  g.box(xL - 2, midPurlinY, 46, xR + 2, midPurlinY + 2, 49, oakXY, 'timber');

  // Mortised diagonal knee braces
  for (const px of [xL, xR]) {
    const dx = px === xL ? 1 : -1;
    strand(g, [[px, 68, zF], [px + dx * 12, 81, zF]], darkTrim, 1.3, 'timber');
    strand(g, [[px, 88, zB], [px + dx * 12, 102, zB]], darkTrim, 1.3, 'timber');
    strand(g, [[px, 68, zF], [px, 86, zF - 14]], darkTrimZY, 1.2, 'timber');
    strand(g, [[px, 88, zB], [px, 99, zB + 14]], darkTrimZY, 1.2, 'timber');
  }

  // Carved scalloped timber fascia along front eave beam
  for (let x = xL - 3; x <= xR + 3; x++) {
    const wave = Math.round(Math.sin((x - xL) * 0.42) * 2.2);
    const yBot = 74 + Math.max(0, wave);
    for (let y = yBot; y <= 81; y++) {
      g.set(x, y, zF + 2, y === yBot ? darkTrim(x, y, zF + 2) : oakXY(x, y, zF + 2), 'timber');
    }
  }

  // Side hanging signboard arm on front-right post
  g.box(xR + 2, 68, zF, xR + 8, 70, zF, iron, 'iron');
  g.set(xR + 6, 67, zF, iron, 'iron');
  g.set(xR + 4, 67, zF, iron, 'iron');
  g.box(xR + 3, 56, zF - 1, xR + 8, 66, zF + 1, oakZY, 'timber');

  // --- 7. Gracefully sagging catenary striped burgundy/cream canvas canopy ---
  const stripeColor = (x, y, z, edgeDark) => {
    const stripe = Math.floor((x - 4) / 8) % 2 === 0;
    if (stripe) return edgeDark ? burgundyDark(x, y, z) : burgundy(x, y, z);
    return edgeDark ? creamShade(x, y, z) : cream(x, y, z);
  };

  const cX0 = 4;
  const cX1 = 127;

  for (let z = cZ0; z <= cZ1; z++) {
    const baseY = canopyBaseY(z);
    for (let x = cX0; x <= cX1; x++) {
      // Catenary sag between the 3 rafters (xL=10, xM=66, xR=121)
      let bayT = 0;
      if (x >= xL && x <= xM) {
        bayT = (x - xL) / (xM - xL);
      } else if (x > xM && x <= xR) {
        bayT = (x - xM) / (xR - xM);
      } else {
        bayT = 0.25;
      }
      const sagX = Math.sin(bayT * Math.PI) * 3.4;
      // Outer eaves curl slightly softer
      const ySurf = Math.round(baseY - sagX * 0.55);
      const isSeam = (x - 4) % 8 === 0 || (z === cZ0 || z === cZ1);
      // 2-voxel thick cloth shell for solid underside shading
      g.set(x, ySurf, z, stripeColor(x, ySurf, z, isSeam), 'fabric');
      g.set(x, ySurf - 1, z, stripeColor(x, ySurf - 1, z, true), 'fabric');
    }
  }

  // Front scalloped canvas valance skirt draping down from canopy edge
  for (let x = cX0; x <= cX1; x++) {
    const scallop = Math.round(Math.abs(Math.sin((x - cX0) * 0.39)) * 4.5);
    const yBottom = 73 + scallop;
    const isSeam = (x - 4) % 8 === 0;
    for (let y = yBottom; y <= 83; y++) {
      const zOut = cZ1 + (y < 76 ? 1 : 0);
      g.set(x, y, zOut, stripeColor(x, y, zOut, isSeam || y === yBottom), 'fabric');
    }
  }

  // Short side valance flaps with forged iron tie hooks
  for (const sx of [cX0, cX1]) {
    for (let z = cZ0 + 4; z <= cZ1 - 2; z++) {
      const topY = Math.round(canopyBaseY(z));
      const scallop = Math.round(Math.abs(Math.sin(z * 0.35)) * 3.0);
      const botY = topY - 7 + scallop;
      for (let y = botY; y <= topY; y++) {
        g.set(sx, y, z, stripeColor(sx, y, z, y === botY), 'fabric');
      }
    }
  }

  // Forged iron tie hooks & rope cords fastening canopy corners to posts
  for (const px of [xL, xR]) {
    const sx = px === xL ? cX0 : cX1;
    for (const [pz, hz, topY] of [[zF, zF + 4, 82], [zB, zB - 2, 106]]) {
      g.box(px - 1, topY - 8, pz + (pz === zF ? 2 : -2), px + 1, topY - 6, pz + (pz === zF ? 3 : -3), iron, 'iron');
      strand(g, [[sx, topY - 1, hz], [px, topY - 7, pz + (pz === zF ? 3 : -3)]], iron, 0.5, 'iron');
    }
  }

  // Rear canvas edge brass grommets
  for (let x = cX0 + 4; x <= cX1 - 4; x += 12) {
    g.set(x, 106, cZ0 + 1, brass, 'brass');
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
