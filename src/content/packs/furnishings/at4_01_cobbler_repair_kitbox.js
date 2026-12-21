// Cobbler Portable Repair Kitbox (c10_urb_cobbler_repair_kitbox)
// Stage 2 atomic furnishing (VS = 1/64m <= 0.02m ceiling): dovetailed hardwood cobbler toolbox
// with riveted iron corner brackets & side carry handles, plug-in cast-iron tri-horn shoe-last
// anvil on the front working deck, propped stepped compartment tray holding copper tacks,
// waxed-thread spools, rolled leather patches & cobbler hammer slot, plus hanging leather apron
// and linen buffing rag.

import { hostSpec } from '../../../core/authoring/PortDeclarations.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_cobbler_repair_kitbox';

const VS = 1 / 64; // 0.015625m voxel size (within 0.02m furnishing ceiling)
const DIM_X = 72;
const DIM_Y = 60;
const DIM_Z = 56;

const PALETTE = Object.freeze({
  woodDark: 0x4a3121,
  woodMid: 0x6e4a31,
  woodLight: 0x916746,
  woodTrim: 0xa87d56,
  ironDark: 0x2a2d33,
  ironMid: 0x424750,
  brassPin: 0xc99c42,
  copperTack: 0xb8663b,
  leatherDark: 0x5c3420,
  leatherTan: 0x9c663b,
  waxThread: 0xdfd3b8,
  spoolWood: 0x7d5838,
});

export const spec = Object.freeze({
  id: entryId,
  name: '修鞋小木箱',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: ['station'],
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: [
    {
      id: 'sock_c10_urb_cobbler_repair_kitbox_front',
      approachLocal: { position: { x: 0, y: 0, z: 0.72 } },
      contactLocal: { position: { x: 0, y: 0.42, z: 0.2 } },
      exitLocal: { position: { x: 0, y: 0, z: 0.78 } },
    },
  ],
});

export const atomicSpec = hostSpec(
  {
    id: 'cobbler_station',
    kind: 'station',
    domain: 'cobbling',
    socket: 'sock_c10_urb_cobbler_repair_kitbox_front',
    at: [0, 0.42, 0],
  },
  {
    id: 'tool_lid_surface',
    kind: 'surface',
    socket: 'sock_c10_urb_cobbler_repair_kitbox_front',
    at: [0, 0.46, 0],
    clearanceM: [0.36, 0.2, 0.28],
    accepts: ['cobbler_tool', 'leather_patch', 'waxed_thread'],
  },
);

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  const x0 = 12;
  const x1 = 59;
  const z0 = 12;
  const z1 = 43;

  // 1. Grounded Hardwood Corner Feet & Base Runners (strictly grounded at gy = 0)
  for (const [fx, fz] of [
    [x0, z0],
    [x1 - 6, z0],
    [x0, z1 - 6],
    [x1 - 6, z1 - 6],
  ]) {
    g.box(fx, 0, fz, fx + 6, 3, fz + 6, PALETTE.woodDark);
  }
  g.box(x0 + 2, 2, z0 + 2, x1 - 2, 4, z1 - 2, PALETTE.woodDark);

  // 2. Main Dovetailed Solid-Wood Toolbox Body (y = 4 .. 27, top deck ~0.42m)
  g.box(x0, 4, z0, x1, 27, z1, PALETTE.woodMid);
  g.clearBox(x0 + 3, 20, z0 + 3, x1 - 3, 27, z1 - 3);
  g.box(x0 + 3, 18, z0 + 3, x1 - 3, 20, z1 - 3, PALETTE.woodLight);
  // Horizontal plank seam grooves
  g.box(x0, 12, z0, x1, 12, z1, PALETTE.woodDark);
  g.box(x0, 19, z0, x1, 19, z1, PALETTE.woodDark);

  // Dovetail alternating corner finger joints on all 4 vertical corners
  for (let dy = 6; dy <= 24; dy += 3) {
    const col = dy % 6 === 0 ? PALETTE.woodLight : PALETTE.woodDark;
    g.box(x0, dy, z0, x0 + 2, dy + 1, z0 + 2, col);
    g.box(x1 - 2, dy, z0, x1, dy + 1, z0 + 2, col);
    g.box(x0, dy, z1 - 2, x0 + 2, dy + 1, z1, col);
    g.box(x1 - 2, dy, z1 - 2, x1, dy + 1, z1, col);
  }

  // Riveted dark-iron corner protection brackets (bottom & upper rim) with brass rivets
  for (const [cx, cz] of [
    [x0, z0],
    [x1 - 4, z0],
    [x0, z1 - 4],
    [x1 - 4, z1 - 4],
  ]) {
    g.box(cx, 4, cz, cx + 4, 8, cz + 4, PALETTE.ironDark, 'metal');
    g.box(cx, 24, cz, cx + 4, 28, cz + 4, PALETTE.ironDark, 'metal');
    g.box(cx + 2, 6, cz + 2, cx + 2, 6, cz + 2, PALETTE.brassPin, 'metal');
  }
  // Front brass clasp & iron lock escutcheon
  g.box(32, 20, z1, 39, 26, z1 + 2, PALETTE.ironDark, 'metal');
  g.box(34, 22, z1 + 2, 37, 25, z1 + 2, PALETTE.brassPin, 'metal');

  // Side forged-iron carry handles (Left & Right)
  for (const [hx, out] of [
    [x0 - 1, -1],
    [x1 + 1, 1],
  ]) {
    g.box(hx, 16, 22, hx, 20, 23, PALETTE.ironDark, 'metal');
    g.box(hx, 16, 32, hx, 20, 33, PALETTE.ironDark, 'metal');
    g.box(hx + out, 14, 22, hx + out * 2, 16, 33, PALETTE.ironMid, 'metal');
  }

  // 3. Propped Open Hinged Lid & Stepped Compartment Tray (Rear Half)
  g.box(x0, 28, z0, x1, 43, z0 + 2, PALETTE.woodMid);
  g.box(x0 + 2, 30, z0 + 2, x1 - 2, 41, z0 + 2, PALETTE.woodLight);
  // Iron strap hinges on back
  g.box(x0 + 6, 26, z0 - 2, x0 + 9, 35, z0, PALETTE.ironDark, 'metal');
  g.box(x1 - 9, 26, z0 - 2, x1 - 6, 35, z0, PALETTE.ironDark, 'metal');
  // Brass lid stay arm on right side
  g.box(x1 - 3, 28, z0 + 3, x1 - 3, 35, z0 + 8, PALETTE.brassPin, 'metal');

  // Stepped upper wooden compartment tray along rear interior
  g.box(x0 + 3, 24, z0 + 3, x1 - 3, 29, z0 + 15, PALETTE.woodTrim);
  g.clearBox(x0 + 5, 26, z0 + 5, x1 - 5, 29, z0 + 13);
  g.box(26, 24, z0 + 3, 27, 29, z0 + 15, PALETTE.woodDark);
  g.box(41, 24, z0 + 3, 42, 29, z0 + 15, PALETTE.woodDark);

  // Compartment 1 (Left): Copper cobbler tacks & brass eyelets
  g.box(x0 + 6, 26, z0 + 6, 24, 28, z0 + 12, PALETTE.copperTack, 'metal');
  g.box(19, 28, z0 + 7, 22, 29, z0 + 10, PALETTE.brassPin, 'metal');

  // Compartment 2 (Center): Waxed-linen thread spools on wooden pegs
  for (const sx of [30, 36]) {
    g.box(sx, 26, z0 + 7, sx + 3, 33, z0 + 10, PALETTE.waxThread);
    g.box(sx - 1, 26, z0 + 6, sx + 4, 26, z0 + 11, PALETTE.spoolWood);
    g.box(sx - 1, 33, z0 + 6, sx + 4, 33, z0 + 11, PALETTE.spoolWood);
  }

  // Compartment 3 (Right): Rolled saddle-brown & tan leather patches
  g.box(44, 26, z0 + 6, 49, 31, z0 + 12, PALETTE.leatherDark);
  g.box(51, 26, z0 + 6, 54, 33, z0 + 12, PALETTE.leatherTan);

  // Front-Right working deck: Cobbler hammer resting in grooved wood cradle
  g.box(36, 20, z0 + 16, x1 - 3, 27, z1 - 3, PALETTE.woodLight);
  g.box(40, 28, 32, 52, 29, 34, PALETTE.woodTrim);
  g.box(50, 27, 30, 54, 31, 36, PALETTE.ironDark, 'metal');
  g.box(54, 28, 32, 56, 30, 34, PALETTE.ironMid, 'metal');

  // 4. Plug-In Cast-Iron Tri-Horn Cobbler Shoe-Last Anvil (Front-Left Socket)
  g.box(x0 + 3, 20, z0 + 16, 34, 27, z1 - 3, PALETTE.woodMid);
  g.box(20, 27, 30, 28, 29, 38, PALETTE.ironDark, 'metal');
  // Central cast-iron anvil stem
  g.box(22, 29, 32, 26, 39, 36, PALETTE.ironDark, 'metal');
  // Primary adult boot-sole horn (extending right)
  g.box(24, 39, 32, 36, 43, 36, PALETTE.ironMid, 'metal');
  g.box(36, 40, 32, 40, 43, 36, PALETTE.ironMid, 'metal');
  // Secondary child shoe-last horn (extending left)
  g.box(15, 37, 32, 22, 41, 36, PALETTE.ironMid, 'metal');
  // Third heel-repair horn (angled rear-upward)
  g.box(22, 41, 28, 26, 45, 32, PALETTE.ironMid, 'metal');

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  // 5. Hanging Leather Cobbler Apron & Linen Buffing Rag (clothParts = 2 >= 1, pin: 'top')
  const clothParts = isLod1
    ? []
    : [
        {
          position: toLocal(46, 26, z1 + 2.2),
          size: [+(14 * VS).toFixed(4), +(18 * VS).toFixed(4)],
          tint: 0x7a4b2a,
          pin: 'top',
          amplitude: 0.018,
          phase: 0.25,
        },
        {
          position: toLocal(x0 - 3.5, 17, 27.5),
          size: [+(8 * VS).toFixed(4), +(12 * VS).toFixed(4)],
          tint: 0xd6cbb8,
          pin: 'top',
          amplitude: 0.022,
          phase: 1.1,
        },
      ];

  const handle = finish(id, g, ctx, {
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];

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
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
