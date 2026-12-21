import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c10_urb_leaning_wall_ladder';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 80;
const H = 160;
const D = 64;
const CX = 40;

const PALETTE = Object.freeze({
  woodDark: 0x573b24,
  woodMid: 0x7a5434,
  woodWarm: 0x996d45,
  woodLight: 0xb5885c,
  ironDark: 0x262a2e,
  ironMid: 0x3d444a,
  ironBright: 0x626c75,
  ropeDark: 0x8f744c,
  ropeLight: 0xbfa373,
  mortarDust: 0xc9c2b2,
  canvasDust: 0xd4ccb8,
  ragLinen: 0xb5a88f,
});

export const spec = Object.freeze({
  id: entryId,
  name: '斜靠修墙梯',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c10_urb_leaning_wall_ladder_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'masonry_repair_station',
    kind: 'station',
    domain: 'masonry',
    socket: 'sock_c10_urb_leaning_wall_ladder_front',
    at: [0, 1.12, 0.12],
  },
  {
    id: 'mortar_bucket_hook',
    kind: 'surface',
    socket: 'sock_c10_urb_leaning_wall_ladder_front',
    at: [0.34, 1.18, 0.1],
    clearanceM: [0.3, 0.34, 0.3],
    accepts: ['mortar_bucket', 'trowel_tool', 'paint_pot'],
  },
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

function railZ(gy) {
  return 48 - Math.round(gy * 0.22);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const clothRecords = [];

  const RAIL_L = CX - 14;
  const RAIL_R = CX + 14;
  const TOP_Y = 146;

  // 1. Twin Thickened Hardwood Side Rails leaning gently toward -Z (gy = 0..TOP_Y)
  for (let y = 0; y <= TOP_Y; y++) {
    const rz = railZ(y);
    const isFootBoot = y <= 8;
    const isRopeWrap = y >= 134;

    for (const rx of [RAIL_L, RAIL_R]) {
      if (isFootBoot) {
        // Flared anti-slip wrought-iron foot boots grounded strictly at gy = 0
        const pad = y <= 2 ? 3 : 2;
        const zPad = y === 0 ? 4 : 3;
        g.box(rx - pad, y, rz - zPad, rx + pad, y, rz + zPad, PALETTE.ironDark, 'metal');
        if (y === 4 || y === 7) {
          g.box(rx - 3, y, rz - 2, rx + 3, y, rz + 2, PALETTE.ironBright, 'metal');
        }
      } else if (isRopeWrap) {
        // Layered hemp-rope anti-chafe wrappings at top ladder tips
        const rCol = y % 2 === 0 ? PALETTE.ropeLight : PALETTE.ropeDark;
        g.box(rx - 3, y, rz - 3, rx + 3, y, rz + 3, rCol);
      } else {
        // Thickened seasoned hardwood rail beam with subtle grain alternation
        const wCol = y % 9 === 0 ? PALETTE.woodDark : y % 4 === 0 ? PALETTE.woodMid : PALETTE.woodWarm;
        g.box(rx - 2, y, rz - 3, rx + 2, y, rz + 2, wCol);
        // Subtle dried mortar-dust speckles along working middle section
        if (!isLod1 && y >= 36 && y <= 98 && y % 17 === 0) {
          g.box(rx - 2, y, rz + 2, rx + 2, y, rz + 2, PALETTE.mortarDust);
        }
      }
    }
  }
  // Top protective hemp-padded wall-rest caps
  const topZ = railZ(TOP_Y);
  for (const rx of [RAIL_L, RAIL_R]) {
    g.box(rx - 3, TOP_Y + 1, topZ - 4, rx + 3, TOP_Y + 3, topZ + 2, PALETTE.ropeDark);
  }

  // 2. Eight Anti-Slip Grooved Round Hardwood Rungs (gy = 16..128, step = 16)
  const RUNG_YS = [16, 32, 48, 64, 80, 96, 112, 128];
  for (let i = 0; i < RUNG_YS.length; i++) {
    const ry = RUNG_YS[i];
    const rz = railZ(ry);
    // Main round hardwood rung core
    g.box(RAIL_L + 2, ry, rz - 2, RAIL_R - 2, ry + 2, rz + 2, PALETTE.woodWarm);
    // Anti-slip carved grip grooves across the top of each rung
    for (let gx = RAIL_L + 4; gx <= RAIL_R - 4; gx += 3) {
      g.box(gx, ry + 3, rz - 1, gx + 1, ry + 3, rz + 1, PALETTE.woodLight);
    }
    // Iron mortise-and-tenon cheek bolts & side collars clamping each rung
    for (const rx of [RAIL_L, RAIL_R]) {
      g.box(rx - 3, ry, rz - 2, rx + 3, ry + 2, rz + 1, PALETTE.ironMid, 'metal');
    }
    // Under-rung iron tie-rod beneath rungs 1, 4, and 7 for structural rigidity
    if (i === 0 || i === 3 || i === 6) {
      g.box(RAIL_L - 2, ry - 2, rz, RAIL_R + 2, ry - 1, rz, PALETTE.ironDark, 'metal');
    }
  }

  // 3. Mid-Upper Side-Mounted Wrought-Iron Mortar Bucket & Trowel Shelf Bracket (gy = 58)
  const SHELF_Y = 58;
  const SHELF_Z = railZ(SHELF_Y);
  // Heavy iron clamp hugging the right rail
  g.box(RAIL_R - 3, SHELF_Y - 3, SHELF_Z - 4, RAIL_R + 3, SHELF_Y + 4, SHELF_Z + 3, PALETTE.ironDark, 'metal');
  // Diagonal iron support strut braced from lower rail (gy = 44) up to outer shelf edge
  for (let s = 0; s <= 14; s++) {
    const sy = 44 + s;
    const sx = RAIL_R + 3 + s;
    g.box(sx, sy, SHELF_Z - 1, sx + 1, sy + 1, SHELF_Z + 1, PALETTE.ironMid, 'metal');
  }
  // Slatted iron-framed timber platform tray for mortar bucket & trowel
  g.box(RAIL_R + 3, SHELF_Y, SHELF_Z - 6, RAIL_R + 20, SHELF_Y + 1, SHELF_Z + 6, PALETTE.ironDark, 'metal');
  g.box(RAIL_R + 4, SHELF_Y + 2, SHELF_Z - 5, RAIL_R + 19, SHELF_Y + 2, SHELF_Z + 5, PALETTE.woodMid);
  // Raised iron retaining rim along outer & rear edges of tray
  g.box(RAIL_R + 19, SHELF_Y + 2, SHELF_Z - 6, RAIL_R + 20, SHELF_Y + 4, SHELF_Z + 6, PALETTE.ironBright, 'metal');
  g.box(RAIL_R + 3, SHELF_Y + 2, SHELF_Z - 6, RAIL_R + 20, SHELF_Y + 4, SHELF_Z - 5, PALETTE.ironBright, 'metal');
  // Side iron S-hook for hanging a mason's trowel
  g.box(RAIL_R + 21, SHELF_Y - 3, SHELF_Z + 1, RAIL_R + 22, SHELF_Y + 3, SHELF_Z + 2, PALETTE.ironBright, 'metal');
  g.box(RAIL_R + 20, SHELF_Y - 3, SHELF_Z + 1, RAIL_R + 22, SHELF_Y - 2, SHELF_Z + 2, PALETTE.ironBright, 'metal');

  // 4. Draped Canvas Dust Cloth & Mason's Wiping Rag (2 clothParts, pin: 'top')
  clothRecords.push({
    x: RAIL_L + 6,
    y: 84,
    z: railZ(96) + 4,
    w: 0.36,
    h: 0.56,
    tint: PALETTE.canvasDust,
  });
  clothRecords.push({
    x: RAIL_R + 13,
    y: 49,
    z: SHELF_Z + 7,
    w: 0.22,
    h: 0.34,
    tint: PALETTE.ragLinen,
  });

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
        amplitude: 0.035,
        phase: idx * 0.65,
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
