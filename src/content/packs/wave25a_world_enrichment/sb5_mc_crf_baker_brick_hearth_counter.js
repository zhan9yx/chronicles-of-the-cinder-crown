import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_crf_baker_brick_hearth_counter';

const SX = 116;
const SY = 92;
const SZ = 60;
const VS = 0.025;
const MAT_KEYS = ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'thatch', 'emissive_rune', 'plaster'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Baker Brick Hearth Oven and Kneading Counter',
  category: 'furnishing',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['crafting', 'cooking', 'bakery', 'hearth', 'oven', 'counter', 'furnishing']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hearth_front',
    label: 'Bake Hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.25 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 0.90 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 1.32 }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'kneading_surface',
    label: 'Kneading Slab',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.15 }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0.90, z: 0.45 }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 1.25 }), yawRad: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'baker_hearth',
      kind: 'station',
      socket: 'hearth_front',
      at: Object.freeze([-0.55, 0.88, 0.62]),
      domain: 'cooking',
    }),
    Object.freeze({
      id: 'kneading_slab',
      kind: 'surface',
      socket: 'kneading_surface',
      at: Object.freeze([0.65, 0.90, 0.08]),
      accepts: Object.freeze(['dough', 'bread', 'flour', 'tray', 'basket', 'utensil']),
      clearanceM: Object.freeze([0.95, 0.45, 0.65]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  archetype: 'baker_hearth',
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

  const brickXY = paint('ashlar', 0x9b5a42, { plane: 'xy', courseH: 3, blockW: 7, mortar: true });
  const brickZY = paint('ashlar', 0x8e5039, { plane: 'zy', courseH: 3, blockW: 7, mortar: true });
  const brickXZ = paint('ashlar', 0x894d38, { plane: 'xz', blockW: 7, blockD: 7, mortar: true });
  const ashlarXY = paint('ashlar', 0x8c877c, { plane: 'xy', courseH: 4, blockW: 10, mortar: true });
  const ashlarZY = paint('ashlar', 0x7e796f, { plane: 'zy', courseH: 4, blockW: 10, mortar: true });
  const ashlarXZ = paint('ashlar', 0x989388, { plane: 'xz', blockW: 10, blockD: 10, mortar: true });
  const soot = paint('ashlar', 0x2c2826, { plane: 'xy', courseH: 3, blockW: 6, mortar: false });
  const emberBright = () => 0xff7b29;
  const emberCore = () => 0xffc857;
  const emberDark = () => 0x8f2d14;
  const oakXY = paint('timber', 0x7a5634, { plane: 'xy', plankW: 4, plankLen: 26, mortar: true });
  const oakZY = paint('timber', 0x6c4c2d, { plane: 'zy', plankW: 4, plankLen: 26, mortar: true });
  const oakXZ = paint('timber', 0x9c764e, { plane: 'xz', plankW: 4, plankLen: 30, mortar: true });
  const darkOak = paint('timber', 0x4d331d, { plane: 'xy', plankW: 4, plankLen: 20, mortar: false });
  const endgrain = paint('endgrain', 0x936e46, { variance: 0.08 });
  const flour = paint('plaster', 0xefe9db, { plane: 'xz', variance: 0.04 });
  const iron = paint('metal', 0x303338, { variance: 0.08 });
  const wicker = paint('thatch', 0xb8965d, { plane: 'xy', courseH: 2, blockW: 4, mortar: true });

  // --- 1. Hearth plinth base grounded at y=0 (left half x=4..60, z=5..52) ---
  for (let y = 0; y <= 29; y++) {
    for (let z = 5; z <= 52; z++) {
      for (let x = 4; x <= 60; x++) {
        // Carve arched firewood cubby niche underneath hearth
        const dx = x - 32;
        const inArch = z >= 12 && Math.abs(dx) <= 18 && (y <= 14 || (dx * dx + (y - 14) * (y - 14) * 2.2 <= 18 * 18));
        if (inArch && y >= 2) continue;
        let col;
        if (z === 5 || z === 52) col = ashlarXY(x, y, z);
        else if (x === 4 || x === 60) col = ashlarZY(x, y, z);
        else col = ashlarXZ(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Stacked dry firewood logs inside lower niche
  for (const [lx, ly] of [[21, 5], [29, 5], [37, 5], [44, 5], [25, 11], [33, 11], [40, 11], [29, 17], [36, 17]]) {
    for (let z = 14; z <= 42; z++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.1) {
            const isEnd = z === 42 || z === 14;
            g.set(lx + dx, ly + dy, z, isEnd ? endgrain(lx + dx, ly + dy, z) : darkOak(lx + dx, ly + dy, z), isEnd ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }

  // Projecting ashlar hearth slab / work ledge
  for (let y = 30; y <= 33; y++) {
    for (let z = 4; z <= 56; z++) {
      for (let x = 2; x <= 62; x++) {
        g.set(x, y, z, y === 33 ? ashlarXZ(x, y, z) : ashlarXY(x, y, z), 'stone');
      }
    }
  }

  // --- 2. Domed brick hearth oven vault with orthogonal courses ---
  const ovX = 32;
  const ovZ = 27;
  for (let y = 34; y <= 67; y++) {
    const ty = (y - 34) / 33;
    const rx = 27 * Math.cos(ty * Math.PI * 0.44);
    const rz = 23 * Math.cos(ty * Math.PI * 0.44);
    for (let z = Math.floor(ovZ - rz - 1); z <= Math.ceil(ovZ + rz + 1); z++) {
      for (let x = Math.floor(ovX - rx - 1); x <= Math.ceil(ovX + rx + 1); x++) {
        const d = Math.hypot((x - ovX) / Math.max(1, rx), (z - ovZ) / Math.max(1, rz));
        if (d > 1.0) continue;
        // Hollow interior chamber
        const inChamber = d < 0.72 && y <= 57;
        if (inChamber) continue;
        let col;
        if (d > 0.85) {
          col = Math.abs(x - ovX) > Math.abs(z - ovZ) ? brickZY(x, y, z) : brickXY(x, y, z);
        } else {
          col = soot(x, y, z);
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Front arched brick firebox mouth & voussoir surround
  g.box(16, 34, 44, 48, 54, 53, brickXY, 'ashlar');
  for (let y = 34; y <= 52; y++) {
    for (let x = 20; x <= 44; x++) {
      const dx = x - 32;
      const inMouth = Math.abs(dx) <= 10 && (y <= 43 || (dx * dx + (y - 43) * (y - 43) * 1.4 <= 10 * 10));
      if (inMouth) {
        g.clearBox(x, y, 36, x, y, 54);
      }
    }
  }
  // Voussoir stone arch frame around firebox opening
  for (let a = 0; a <= 24; a++) {
    const ang = (a / 24) * Math.PI;
    const vx = Math.round(32 + Math.cos(ang) * 11.5);
    const vy = Math.round(43 + Math.sin(ang) * 9.5);
    g.box(vx - 1, vy - 1, 52, vx + 1, vy + 1, 54, ashlarXY, 'stone');
  }

  // Dry glowing ember bed inside oven chamber (emissive_rune, ZERO liquids)
  for (let z = 18; z <= 38; z++) {
    for (let x = 21; x <= 43; x++) {
      if (Math.hypot((x - 32) / 11, (z - 28) / 10) <= 0.95) {
        const h = Math.sin(x * 1.7 + z * 2.3) + Math.cos(x * 0.9 - z * 1.5);
        if (h > 0.65) {
          g.set(x, 34, z, emberCore(), 'emissive_rune');
          if (h > 1.2) g.set(x, 35, z, emberBright(), 'emissive_rune');
        } else if (h > -0.25) {
          g.set(x, 34, z, emberBright(), 'emissive_rune');
        } else {
          g.set(x, 34, z, emberDark(), 'stone');
        }
      }
    }
  }

  // Hinged wrought-iron damper door swung ajar on left side of firebox
  for (let y = 34; y <= 49; y++) {
    for (let d = 0; d <= 10; d++) {
      const dx = 19 - Math.round(d * 0.72);
      const dz = 54 + Math.round(d * 0.68);
      if (y === 34 || y === 49 || d === 0 || d === 10 || y === 41 || y === 42) {
        g.set(dx, y, dz, iron(dx, y, dz), 'iron');
      } else {
        g.set(dx, y, dz, iron(dx, y, dz), 'iron');
      }
    }
  }
  g.box(12, 41, 59, 13, 43, 60 > SZ - 1 ? SZ - 1 : 59, iron, 'iron');

  // --- 3. Stepped flue chimney hood above oven ---
  for (let step = 0; step < 6; step++) {
    const y0 = 64 + step * 4;
    const pad = Math.min(7, step);
    g.box(18 + pad, y0, 14 + Math.floor(pad * 0.6), 46 - pad, y0 + 3, 38 - Math.floor(pad * 0.6), ashlarXY, 'ashlar');
  }
  // Chimney crown cap and damper rod lever
  g.box(23, 86, 17, 41, 89, 34, ashlarXZ, 'stone');
  g.clearBox(27, 86, 21, 37, 89, 30);
  strand(g, [[41, 76, 26], [46, 76, 26], [46, 72, 28]], iron, 0.7, 'iron');

  // --- 4. Attached flour-dusted oak kneading counter (right half x=60..111) ---
  for (const [lx, lz] of [[63, 12], [105, 12], [63, 44], [105, 44]]) {
    g.box(lx, 0, lz, lx + 4, 32, lz + 4, oakXY, 'timber');
  }
  // Lower slatted shelf & stretchers
  g.box(63, 9, 13, 108, 11, 15, darkOak, 'timber');
  g.box(63, 9, 45, 108, 11, 47, darkOak, 'timber');
  for (let z = 14; z <= 46; z += 4) {
    g.box(63, 11, z, 108, 12, Math.min(46, z + 2), oakXZ, 'timber');
  }
  // Side and rear enclosure rails
  g.box(63, 27, 12, 108, 31, 47, oakZY, 'timber');
  // Thick oak kneading slab
  g.box(58, 32, 9, 112, 35, 51, oakXZ, 'timber');
  g.box(58, 32, 51, 112, 35, 51, endgrain, 'endgrain');
  // Subtle flour dusting patch across kneading work zone
  for (let z = 18; z <= 43; z++) {
    for (let x = 66; x <= 93; x++) {
      const d = Math.hypot((x - 79) / 14, (z - 31) / 12);
      if (d < 0.85 && Math.sin(x * 0.9 + z * 1.1) > -0.35) {
        g.set(x, 36, z, flour(x, 36, z), 'plaster');
      }
    }
  }

  // --- 5. Woven wicker proofing basket on kneading counter ---
  const bX = 98;
  const bZ = 22;
  for (let y = 36; y <= 42; y++) {
    const r = 6.2 + (y - 36) * 0.35;
    const rIn = y === 36 ? -1 : r - 1.4;
    for (let dz = -9; dz <= 9; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= rIn) {
          g.set(bX + dx, y, bZ + dz, wicker(bX + dx, y, bZ + dz), 'thatch');
        }
      }
    }
  }

  // --- 6. Leaning wooden bread peel at far-right corner grounded at y=0 ---
  strand(g, [[113, 0, 32], [111, 18, 28], [108, 66, 20]], oakZY, 1.0, 'timber');
  for (let y = 1; y <= 14; y++) {
    for (let z = 25; z <= 35; z++) {
      const t = (y - 1) / 13;
      const hw = 5 - Math.floor(t * 2.2);
      if (Math.abs(z - 30) <= hw) {
        const px = 113 - Math.floor(y * 0.14);
        g.set(px, y, z, oakXZ(px, y, z), 'timber');
      }
    }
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
