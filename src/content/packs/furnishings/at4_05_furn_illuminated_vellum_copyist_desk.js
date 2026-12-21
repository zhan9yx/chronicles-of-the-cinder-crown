import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c4_as_furn_illuminated_vellum_copyist_desk';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 72;
const H = 82;
const D = 64;
const CX = 36;

const PALETTE = Object.freeze({
  oakDark: 0x472f1c,
  oakMid: 0x6b472a,
  oakWarm: 0x8c613c,
  oakInlay: 0xa87c52,
  vellumCream: 0xefe5cc,
  vellumEdge: 0xd9cba8,
  goldLeaf: 0xe8c14f,
  brassWarm: 0xc4973b,
  cobaltBlue: 0x1e3a6e,
  crimsonInk: 0x9e252c,
  emeraldPigment: 0x2e6e53,
  hornDark: 0x2c2824,
  quillWhite: 0xf5f2ea,
  lampWarm: 0xffdf85,
});

export const spec = Object.freeze({
  id: entryId,
  name: '斜板羽毛笔金箔泥金抄经案',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c4_as_furn_illuminated_vellum_copyist_desk_illuminate_folio_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'copyist_desk_station',
    kind: 'station',
    domain: 'scribing',
    socket: 'sock_c4_as_furn_illuminated_vellum_copyist_desk_illuminate_folio_front',
    at: [0, 0.9, 0],
  },
  {
    id: 'vellum_folio_surface',
    kind: 'surface',
    socket: 'sock_c4_as_furn_illuminated_vellum_copyist_desk_illuminate_folio_front',
    at: [0, 0.94, 0],
    clearanceM: [0.64, 0.28, 0.44],
    accepts: ['vellum_sheet', 'gold_leaf_box', 'ink_horn', 'illuminated_tome'],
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

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const clothRecords = [];

  // 1. Carved Oak Desk Frame, Grounded Floor Runners & Integrated Monk's Bench (gy = 0..42)
  // Long unified oak floor runners connecting desk and integrated bench, strictly grounded at gy = 0..2
  for (const rx of [13, 55]) {
    g.box(rx, 0, 10, rx + 3, 2, 55, PALETTE.oakDark);
    g.box(rx + 1, 2, 11, rx + 2, 3, 54, PALETTE.oakMid);
  }
  // Carved oak side cheeks of the scriptorium desk (x = 13..16 and 55..58, z = 10..36, y = 3..42)
  for (const sx of [13, 55]) {
    g.box(sx, 3, 10, sx + 3, 42, 36, PALETTE.oakMid);
    // Corner fluted posts with warm oak highlights
    g.box(sx, 3, 10, sx + 3, 42, 12, PALETTE.oakDark);
    g.box(sx, 3, 34, sx + 3, 42, 36, PALETTE.oakDark);
    // Recessed Gothic-style decorative side panel molding
    g.clear(sx + 1, 10, 15, sx + 2, 32, 31);
    g.box(sx + 1, 11, 16, sx + 2, 31, 30, PALETTE.oakWarm);
  }
  // Back oak modesty panel (z = 10..12, x = 16..55, y = 3..52)
  g.box(16, 3, 10, 55, 52, 12, PALETTE.oakDark);
  // Lower manuscript storage shelf & stacked bound codices (y = 12..23, z = 12..28)
  g.box(17, 12, 12, 54, 14, 28, PALETTE.oakMid);
  // Stacked leather-bound tomes on lower shelf
  g.box(20, 15, 14, 31, 18, 25, PALETTE.crimsonInk);
  g.box(21, 16, 25, 30, 17, 26, PALETTE.vellumEdge);
  g.box(21, 19, 15, 30, 21, 24, PALETTE.cobaltBlue);
  g.box(40, 15, 14, 51, 17, 25, PALETTE.cobaltBlue);
  g.box(41, 18, 15, 50, 20, 24, PALETTE.crimsonInk);
  g.box(42, 19, 24, 49, 19, 25, PALETTE.goldLeaf, 'metal');

  // Integrated Monk's Wooden Bench (z = 44..55, x = 14..57, y = 0..24)
  for (const bx of [15, 53]) {
    g.box(bx, 2, 45, bx + 3, 21, 54, PALETTE.oakMid);
    g.clear(bx + 1, 5, 48, bx + 2, 18, 51);
  }
  g.box(18, 9, 48, 53, 12, 51, PALETTE.oakDark);
  g.box(14, 22, 44, 57, 24, 55, PALETTE.oakWarm);
  g.box(15, 24, 45, 56, 24, 54, PALETTE.oakInlay);

  // 2. Wide Sloped Copyist Desk Board, Unrolled Gold-Leaf Vellum Folio & Paperweights (y = 42..53)
  for (let z = 13; z <= 39; z++) {
    const t = (z - 13) / 26;
    const by = Math.round(51 - t * 8);
    // Desk apron & sloped board slab
    g.box(13, by - 2, z, 58, by - 1, z, PALETTE.oakDark);
    g.box(12, by, z, 59, by + 1, z, z % 4 === 0 ? PALETTE.oakWarm : PALETTE.oakInlay);
    // Carved side border trims
    g.box(12, by + 1, z, 14, by + 2, z, PALETTE.oakDark);
    g.box(57, by + 1, z, 59, by + 2, z, PALETTE.oakDark);
    // Unrolled illuminated vellum folio lying flush on central sloped surface (x = 22..49, z = 20..35)
    if (z >= 20 && z <= 35) {
      g.box(22, by + 1, z, 49, by + 1, z, PALETTE.vellumCream);
      // Gilded margin border & illuminated initial square on left folio corner
      if (z === 21 || z === 34) {
        g.box(23, by + 1, z, 48, by + 1, z, PALETTE.goldLeaf, 'metal');
      } else if (z >= 23 && z <= 26) {
        g.box(24, by + 1, z, 27, by + 1, z, PALETTE.goldLeaf, 'metal');
        g.box(29, by + 1, z, 46, by + 1, z, z % 2 === 0 ? PALETTE.crimsonInk : PALETTE.vellumCream);
      } else if (z % 2 === 0 && z >= 28 && z <= 32) {
        g.box(24, by + 1, z, 46, by + 1, z, PALETTE.vellumEdge);
      }
    }
  }
  // Raised front manuscript stop lip along z = 39
  g.box(12, 44, 39, 59, 46, 39, PALETTE.oakMid);
  // Twin small brass paperweights holding top corners of vellum folio (z = 20..21)
  g.box(22, 50, 20, 24, 51, 21, PALETTE.brassWarm, 'metal');
  g.box(47, 50, 20, 49, 51, 21, PALETTE.brassWarm, 'metal');

  // 3. Stepped Upper Pigment Dish & Gold-Leaf Box Hutch + Dual Ink Horns & Quill Stand (y = 52..74)
  // Upper hutch side walls & stepped gallery shelves (z = 10..19)
  g.box(13, 52, 10, 16, 70, 19, PALETTE.oakDark);
  g.box(55, 52, 10, 58, 70, 19, PALETTE.oakDark);
  g.box(16, 52, 10, 55, 70, 12, PALETTE.oakMid);
  // Tier 1 shelf: mineral pigment dishes & gold-leaf lacquer box (y = 54..58)
  g.box(16, 53, 12, 55, 54, 19, PALETTE.oakWarm);
  g.box(19, 55, 14, 23, 57, 18, PALETTE.cobaltBlue);
  g.box(25, 55, 14, 29, 57, 18, PALETTE.crimsonInk);
  g.box(31, 55, 14, 35, 57, 18, PALETTE.emeraldPigment);
  // Open gilded gold-leaf box
  g.box(39, 55, 13, 47, 58, 18, PALETTE.oakDark);
  g.box(40, 57, 14, 46, 58, 17, PALETTE.goldLeaf, 'metal');
  // Tier 2 upper shelf & carved stellar crest arch (y = 62..74)
  g.box(16, 62, 11, 55, 63, 17, PALETTE.oakWarm);
  // Small open reference codex on top tier
  g.box(29, 64, 12, 42, 66, 16, PALETTE.vellumCream);
  g.box(35, 64, 12, 36, 66, 16, PALETTE.crimsonInk);
  // Arched wooden crown & gilded Astral star medallion at top center (y = 69..75)
  g.box(13, 69, 10, 58, 71, 14, PALETTE.oakDark);
  g.box(26, 72, 10, 45, 74, 13, PALETTE.oakWarm);
  g.box(CX - 2, 71, 13, CX + 2, 75, 14, PALETTE.goldLeaf, 'metal');

  // Right Desk Wing: Dual Ink Horns & Goose-Feather Quill Stand (x = 51..58, z = 21..31)
  g.box(52, 49, 22, 56, 53, 25, PALETTE.hornDark);
  g.box(53, 53, 23, 55, 53, 24, PALETTE.crimsonInk);
  g.box(52, 48, 27, 56, 52, 30, PALETTE.hornDark);
  g.box(53, 52, 28, 55, 52, 29, PALETTE.cobaltBlue);
  // Brass quill cup & two angled white goose-feather quills rising upward
  g.box(52, 51, 17, 55, 55, 20, PALETTE.brassWarm, 'metal');
  for (let q = 0; q < 7; q++) {
    g.box(53, 55 + q, 18 + Math.floor(q * 0.4), 54, 55 + q, 18 + Math.floor(q * 0.4), PALETTE.quillWhite);
    g.box(54 + Math.floor(q * 0.3), 55 + q, 19, 54 + Math.floor(q * 0.3), 55 + q, 19, PALETTE.quillWhite);
  }

  // 4. Side-Mounted Brass Candlestick Warm Lamp (left upper post, x = 8..13, z = 15..21, y = 52..72)
  g.box(9, 55, 17, 13, 57, 19, PALETTE.brassWarm, 'metal');
  g.box(9, 57, 17, 11, 63, 19, PALETTE.brassWarm, 'metal');
  g.box(8, 63, 16, 12, 64, 20, PALETTE.goldLeaf, 'metal');
  // Enclosed warm scriptorium lantern globe (emissive_lamp, zero open flame voxels!)
  g.box(9, 65, 17, 11, 69, 19, PALETTE.lampWarm, 'emissive_lamp');
  g.box(8, 70, 16, 12, 71, 20, PALETTE.brassWarm, 'metal');
  g.box(9, 72, 17, 11, 73, 19, PALETTE.goldLeaf, 'metal');

  // 5. Deep-Blue Gold-Trimmed Scriptorium Banners & Desk Cloths (3 clothParts, all pin: 'top')
  clothRecords.push({ x: CX, y: 34, z: 40, w: 0.56, h: 0.42, tint: PALETTE.cobaltBlue });
  clothRecords.push({ x: 11, y: 33, z: 24, w: 0.24, h: 0.44, tint: PALETTE.cobaltBlue });
  clothRecords.push({ x: 60, y: 33, z: 24, w: 0.24, h: 0.44, tint: PALETTE.goldLeaf });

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
        amplitude: 0.024,
        phase: idx * 0.58,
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
