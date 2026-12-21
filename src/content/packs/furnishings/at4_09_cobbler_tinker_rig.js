import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_str_cobbler_tinker_rig';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 90;
const H = 56;
const D = 48;

const PALETTE = Object.freeze({
  elmDark: 0x4d331f,
  elmMid: 0x755032,
  elmWarm: 0x9c6e46,
  bambooPole: 0xc9a863,
  bambooNode: 0x9c7b3c,
  ropeHemp: 0xb8a378,
  leatherBrown: 0x7d4929,
  ironBlack: 0x23272d,
  ironMid: 0x454d57,
  copperPatch: 0xc4613b,
  brassTrim: 0xd4a43f,
  canvasApron: 0x8c7b62,
  bannerIndigo: 0x243d63,
  bannerRed: 0x9e2b2b,
});

export const spec = Object.freeze({
  id: entryId,
  name: '修鞋补锅担',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c8_str_cobbler_tinker_rig_socket_residential_alley',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'alley_cobbler_tinker_station',
    kind: 'station',
    domain: 'cobbler_tinkering',
    socket: 'c8_str_cobbler_tinker_rig_socket_residential_alley',
    at: [0, 0.72, 0],
  },
  {
    id: 'repair_tool_tray',
    kind: 'surface',
    socket: 'c8_str_cobbler_tinker_rig_socket_residential_alley',
    at: [-0.36, 0.58, 0.04],
    clearanceM: [0.42, 0.22, 0.34],
    accepts: ['leather_patch', 'copper_rivet', 'cobbler_hammer', 'waxed_thread'],
  }
);

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function drawCraftChest(g, x0, x1, z0, z1) {
  // Grounded iron-cornered double-tier craftsman chest (gy = 0..29 = 0.58 m)
  g.box(x0, 0, z0, x0 + 2, 2, z0 + 2, PALETTE.elmDark);
  g.box(x1 - 2, 0, z0, x1, 2, z0 + 2, PALETTE.elmDark);
  g.box(x0, 0, z1 - 2, x0 + 2, 2, z1, PALETTE.elmDark);
  g.box(x1 - 2, 0, z1 - 2, x1, 2, z1, PALETTE.elmDark);

  g.box(x0, 2, z0, x1, 29, z1, PALETTE.elmMid);
  // Top flush worktop rim
  g.box(x0, 28, z0, x1, 29, z1, PALETTE.elmWarm);

  // Forged-iron corner straps on all 4 vertical edges
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      g.box(cx, 2, cz, cx, 7, cz, PALETTE.ironBlack, 'metal');
      g.box(cx, 24, cz, cx, 29, cz, PALETTE.ironBlack, 'metal');
    }
  }
  // Two front stacked craftsman drawers with brass ring pulls (+z face)
  g.box(x0 + 3, 5, z1, x1 - 3, 13, z1 + 1, PALETTE.elmWarm);
  g.box(x0 + 3, 16, z1, x1 - 3, 24, z1 + 1, PALETTE.elmWarm);
  const midX = Math.round((x0 + x1) * 0.5);
  g.box(midX - 1, 8, z1 + 1, midX + 1, 10, z1 + 1, PALETTE.brassTrim, 'metal');
  g.box(midX - 1, 19, z1 + 1, midX + 1, 21, z1 + 1, PALETTE.brassTrim, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const clothRecords = [];

  // 1. Left Cobbler's Drawer Chest (x = 14..38, z = 14..34, top at gy = 29 = 0.58 m for repair_tool_tray)
  drawCraftChest(g, 14, 38, 14, 34);
  // Rear-left corner cobbler tools (keeping central/front repair_tool_tray clearance open!)
  // Three-footed cast-iron cobbler's shoe-last anvil (x = 16..22, z = 15..20, y = 30..37)
  g.box(17, 30, 16, 21, 31, 19, PALETTE.ironBlack, 'metal');
  g.box(18, 32, 17, 20, 35, 18, PALETTE.ironBlack, 'metal');
  g.box(16, 35, 16, 23, 37, 19, PALETTE.ironMid, 'metal');
  // Rolled brown leather patch bundle & small tack box along rear edge (x = 25..36, z = 15..19)
  g.box(25, 30, 15, 31, 32, 18, PALETTE.leatherBrown);
  g.box(32, 30, 15, 36, 32, 18, PALETTE.elmDark);
  g.box(33, 32, 16, 35, 32, 17, PALETTE.copperPatch, 'metal');
  // Small cobbler's tack hammer resting beside rear edge
  g.box(25, 30, 19, 30, 30, 20, PALETTE.elmWarm);
  g.box(30, 30, 18, 32, 31, 20, PALETTE.ironMid, 'metal');

  // 2. Right Tinker's Pot-Mending Chest (x = 52..76, z = 14..34, gy = 0..29)
  drawCraftChest(g, 52, 76, 14, 34);
  // Compact hand-pumped wooden box bellows on left side of right chest (x = 54..63, z = 17..25, y = 30..37, ZERO fire!)
  g.box(54, 30, 17, 63, 36, 25, PALETTE.elmDark);
  g.box(55, 31, 18, 62, 35, 24, PALETTE.elmWarm);
  // Pull-rod handle extending right from box bellows
  g.box(64, 33, 20, 67, 34, 21, PALETTE.ironMid, 'metal');
  g.box(67, 32, 19, 68, 35, 22, PALETTE.elmWarm);
  // Small horned iron riveting anvil (x = 67..74, z = 25..31, y = 30..36)
  g.box(68, 30, 26, 73, 32, 30, PALETTE.ironBlack, 'metal');
  g.box(69, 33, 27, 72, 34, 29, PALETTE.ironBlack, 'metal');
  g.box(67, 35, 27, 75, 36, 29, PALETTE.ironMid, 'metal');
  // Shiny copper pot-mending patch sheets & iron tinker's pliers on front-left of right chest
  g.box(55, 30, 28, 61, 31, 32, PALETTE.copperPatch, 'metal');
  g.box(56, 32, 29, 60, 32, 31, PALETTE.copperPatch, 'metal');
  g.box(63, 30, 28, 66, 30, 32, PALETTE.ironBlack, 'metal');

  // 3. Center-Front Low Three-Legged Craftsman's Wooden Stool (x = 40..50, z = 24..34, gy = 0..17)
  const SX = 45;
  const SZ = 29;
  // Three splayed stool legs strictly grounded at gy = 0..14
  for (const [dx, dz] of [
    [-4, -3],
    [4, -3],
    [0, 4],
  ]) {
    g.box(SX + dx - 1, 0, SZ + dz - 1, SX + dx + 1, 14, SZ + dz + 1, PALETTE.elmDark);
  }
  g.box(SX - 3, 6, SZ - 2, SX + 3, 7, SZ + 2, PALETTE.elmDark);
  // Round wooden stool top (y = 15..17)
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx, dz) <= 5.2) {
        g.box(SX + dx, 15, SZ + dz, SX + dx, 16, SZ + dz, PALETTE.elmMid);
        g.set(SX + dx, 17, SZ + dz, PALETTE.elmWarm);
      }
    }
  }

  // 4. Upright Notched Yokes & Smooth Arched Bamboo-Wood Shoulder Carrying Pole (x = 8..82, z = 14..18, gy = 29..45)
  // Upright iron-bound carrying yokes rising from rear centers of both chests (x = 26 and x = 64)
  for (const yx of [26, 64]) {
    g.box(yx - 1, 29, 15, yx + 1, 41, 17, PALETTE.elmDark);
    g.box(yx - 2, 39, 14, yx + 2, 41, 18, PALETTE.ropeHemp);
  }
  // Smooth arched polished bamboo carrying pole spanning across both yokes (x = 8..82)
  for (let x = 8; x <= 82; x++) {
    const norm = (x - 45) / 37;
    const py = Math.round(43 - norm * norm * 5.5);
    const isNode = x % 9 === 0;
    g.box(x, py, 15, x, py + 1, 17, isNode ? PALETTE.bambooNode : PALETTE.bambooPole);
  }
  // Wrapped hemp shoulder pad at center of pole & iron end-caps
  g.box(41, 43, 15, 49, 45, 17, PALETTE.ropeHemp);
  g.box(8, 37, 15, 9, 39, 17, PALETTE.ironBlack, 'metal');
  g.box(81, 37, 15, 82, 39, 17, PALETTE.ironBlack, 'metal');

  // 5. Hanging Canvas Tool Apron & Street Craftsman's Pennant Flags (3 clothParts, all pin: 'top')
  clothRecords.push({ x: 10, y: 29, z: 16, w: 0.24, h: 0.42, tint: PALETTE.canvasApron });
  clothRecords.push({ x: 80, y: 29, z: 16, w: 0.22, h: 0.44, tint: PALETTE.bannerIndigo });
  clothRecords.push({ x: 77, y: 31, z: 19, w: 0.14, h: 0.3, tint: PALETTE.bannerRed });

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: toLocal(c.x, c.y, c.z),
        size: [c.w, c.h],
        tint: c.tint,
        pin: 'top',
        amplitude: 0.026,
        phase: idx * 0.56,
      }));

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
