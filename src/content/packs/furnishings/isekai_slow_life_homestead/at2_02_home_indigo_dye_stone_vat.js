/**
 * c6_home_indigo_dye_stone_vat — 靛蓝染缸石槽 (Bluestone Indigo Dye Stone Vat and Drip Rack)
 * AT2-02 Seat 3 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host hardware: zero baked cloth bolts, dye pots, stirring sticks, or static dye-liquor/water voxels
 * - Grounded bluestone dyehouse drainage apron (Y = 0.0m flush) with a slatted front cedar foot-duckboard
 * - Thick rounded-cylindrical granite and bluestone dry-carved dye vat cavity bound by two riveted
 *   wrought-iron hoops and fitted with an articulated lower brass drain plug (vat_drain_plug); cavity is
 *   strictly dry-carved and registered in spec.waterBasin
 * - Twin mortised cedar uprights flanking the vat with an articulated overhead oak cloth-wringing roller
 *   bar (cloth_wringing_roller) and empty left/right cedar work shelves (surfaceTopY = 0.416m)
 * - Full v1 atomicSpec validated by readAtomicSpec: dyeing station, water basin draw/fill port, dye input,
 *   dyed cloth output, 4-slot reagent storage matching storageProfile.slots, overhead drip-rail display port,
 *   and two empty side work-bench surfaces
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 112;
const H = 112;
const D = 84;

const CX = 56;
const CZ = 42;

// Dry-carved Bluestone Dye Vat center & dimensions
const VAT_CX = 54;
const VAT_CZ = 36;
const VAT_FLOOR_Y = 10;
const VAT_RIM_Y = 44;
const VAT_INNER_R = 20;
const VAT_OUTER_R = 26;

const SHELF_TOP_Y = 26;
const ROLLER_Y = 102;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'indigo_dyehouse_stone_vat_basin',
  kind: 'indigo_fermentation_dye_vat',
  dryCarved: true,
  floorY: toWorldY(VAT_FLOOR_Y),
  rimY: toWorldY(VAT_RIM_Y),
  waterLevelY: toWorldY(VAT_RIM_Y - 5),
  bounds: Object.freeze({
    minX: toWorldX(VAT_CX - VAT_INNER_R),
    maxX: toWorldX(VAT_CX + VAT_INNER_R),
    minY: toWorldY(VAT_FLOOR_Y),
    maxY: toWorldY(VAT_RIM_Y),
    minZ: toWorldZ(VAT_CZ - VAT_INNER_R),
    maxZ: toWorldZ(VAT_CZ + VAT_INNER_R),
  }),
  inlet: Object.freeze({
    x: toWorldX(VAT_CX),
    y: toWorldY(VAT_RIM_Y),
    z: toWorldZ(VAT_CZ),
    source: 'top_bucket_fill_mouth',
  }),
  outlet: Object.freeze({
    x: toWorldX(VAT_CX + 16),
    y: toWorldY(VAT_FLOOR_Y + 2),
    z: toWorldZ(VAT_CZ + 20),
    target: 'dyehouse_apron_drain_runnel',
  }),
});

export const entryId = 'c6_home_indigo_dye_stone_vat';

export const spec = Object.freeze({
  id: entryId,
  name: '靛蓝染缸石槽',
  nameEn: 'Bluestone Indigo Dye Stone Vat and Drip Rack',
  category: 'furnishing',
  functionalSlotType: 'dyeing_station',
  homesteadGroup: 'brewing_artisan_workshop',
  lore: '整块青石与花岗岩深凿而成的厚壁圆角染缸干槽，外箍两道铆接熟铁箍并配底部黄铜排液栓，缸侧立起卯榫雪松木沥干横杆与双侧空搁板，供浸染、拧绞与晾晒染布。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(108),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    bluestoneDark: 0x454f57,
    bluestoneMid: 0x5c6872,
    graniteRim: 0x7c868e,
    indigoStain: 0x3b506b,
    cedarDark: 0x482f1d,
    cedarWarm: 0x6e482b,
    oakHoney: 0x8d5e37,
    wroughtIron: 0x343a40,
    brassGold: 0xd6a648,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(SHELF_TOP_Y),
  storageProfile: Object.freeze({
    slots: 4,
    kind: 'dyehouse_shelf',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'cloth_wringing_roller',
      kind: 'rotary_roller',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(VAT_CX), toWorldY(ROLLER_Y), toWorldZ(VAT_CZ)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      node: 'vat_drain_plug',
      kind: 'rotary_valve',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(VAT_CX + 16), toWorldY(VAT_FLOOR_Y + 3), toWorldZ(VAT_CZ + 21)]),
      minRad: 0,
      maxRad: 1.57,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_vat_front',
      actionId: 'dye_cloth_in_indigo_vat',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_vat_drain',
      actionId: 'fill_or_drain_dye_vat',
      part: 'vat_drain_plug',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.28, y: 0.0, z: 0.9 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.24, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.34, y: 0.0, z: 1.04 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drip_roller',
      actionId: 'hang_and_wring_dyed_cloth',
      part: 'cloth_wringing_roller',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'dye_vat_station',
      kind: 'station',
      socket: 'sock_vat_front',
      at: [toWorldX(VAT_CX), toWorldY(VAT_RIM_Y), toWorldZ(VAT_CZ)],
      domain: 'dyeing',
    },
    {
      id: 'vat_liquor_water',
      kind: 'water',
      socket: 'sock_vat_drain',
      node: 'vat_drain_plug',
      at: [toWorldX(VAT_CX), toWorldY(VAT_RIM_Y - 5), toWorldZ(VAT_CZ)],
    },
    {
      id: 'dye_reagent_input',
      kind: 'input',
      socket: 'sock_vat_front',
      at: [toWorldX(VAT_CX), toWorldY(VAT_RIM_Y), toWorldZ(VAT_CZ)],
      slots: 4,
      accepts: ['indigo_leaf', 'dye_pigment', 'mordant', 'linen_cloth', 'wool_bolt', 'silk_bolt'],
    },
    {
      id: 'dyed_cloth_output',
      kind: 'output',
      socket: 'sock_drip_roller',
      node: 'cloth_wringing_roller',
      at: [toWorldX(VAT_CX), toWorldY(ROLLER_Y), toWorldZ(VAT_CZ)],
      slots: 2,
      accepts: ['dyed_linen', 'dyed_wool', 'dyed_silk', 'indigo_fabric'],
    },
    {
      id: 'vat_reagent_storage',
      kind: 'storage',
      socket: 'sock_vat_front',
      at: [toWorldX(12), toWorldY(12), toWorldZ(33)],
      slots: 4,
      accepts: ['indigo_leaf', 'dye_pigment', 'mordant', 'stir_rod', 'linen_cloth'],
    },
    {
      id: 'drip_rail_display',
      kind: 'display',
      socket: 'sock_drip_roller',
      node: 'cloth_wringing_roller',
      at: [toWorldX(VAT_CX), toWorldY(ROLLER_Y), toWorldZ(VAT_CZ)],
      clearanceM: [0.96, 0.88, 0.24],
      accepts: ['ribbon', 'artisan_craft', 'inkwell'],
    },
    {
      id: 'left_shelf_surface',
      kind: 'surface',
      socket: 'sock_vat_front',
      at: [toWorldX(12), toWorldY(SHELF_TOP_Y), toWorldZ(33)],
      clearanceM: [0.22, 0.36, 0.68],
      accepts: ['dye_jar', 'stir_rod', 'cloth_bolt', 'bucket', 'basket', 'inkwell', 'watering_can', 'tailor_shears'],
    },
    {
      id: 'right_shelf_surface',
      kind: 'surface',
      socket: 'sock_vat_front',
      at: [toWorldX(97), toWorldY(SHELF_TOP_Y), toWorldZ(33)],
      clearanceM: [0.22, 0.36, 0.68],
      accepts: ['dye_jar', 'stir_rod', 'cloth_bolt', 'bucket', 'basket', 'inkwell', 'watering_can', 'tailor_shears'],
    },
  ],
};

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

function setBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof colorOrFn === 'function';
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function drawStrut(g, x0, y0, z0, x1, y1, z1, radius, col, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    setBox(g, cx - radius, cy - radius, cz - radius, cx + radius, cy + radius, cz + radius, col, mat);
  }
}

function pickBluestone(x, y, z, coarse) {
  if (coarse) return 0x515d67;
  const h = hash3(x >> 2, y >> 1, z >> 2);
  return h < 128 ? 0x454f57 : 0x5c6872;
}

function buildDyeVatVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const stoneFn = (x, y, z) => pickBluestone(x, y, z, coarse);

  // 1. Grounded Bluestone Dyehouse Drainage Apron & Front Slatted Duckboard (Y: 0..5 -> flush Y = 0.0m)
  setBox(g, 5, 0, 6, 105, 3, 78, stoneFn, 'stone');
  setBox(g, 7, 4, 8, 103, 4, 76, 0x5c6872, 'stone');
  // Front slatted cedar standing duckboard (Z: 64..76, Y: 4..5)
  for (let px = 22; px <= 84; px += 6) {
    setBox(g, px, 4, 64, px + 4, 5, 76, 0x6e482b, 'wood');
  }
  setBox(g, 22, 4, 66, 88, 4, 68, 0x482f1d, 'wood');
  setBox(g, 22, 4, 72, 88, 4, 74, 0x482f1d, 'wood');

  // 2. Thick Rounded-Cylindrical Dry-Carved Bluestone Dye Vat (STRICTLY ZERO BAKED WATER VOXELS)
  for (let y = 4; y <= VAT_RIM_Y; y++) {
    const t = (y - 4) / (VAT_RIM_Y - 4);
    // Subtle belly swell on the carved stone vat exterior
    const rOut = VAT_OUTER_R + Math.sin(t * Math.PI) * 1.6 + (y >= VAT_RIM_Y - 2 ? 1.0 : 0);
    const isHoop = (y >= 17 && y <= 19) || (y >= 31 && y <= 33);
    const isRim = y >= VAT_RIM_Y - 2;
    const isFloor = y <= VAT_FLOOR_Y;
    const maxScan = Math.ceil(rOut + 2);

    for (let z = VAT_CZ - maxScan; z <= VAT_CZ + maxScan; z++) {
      for (let x = VAT_CX - maxScan; x <= VAT_CX + maxScan; x++) {
        const dist = Math.hypot(x - VAT_CX, z - VAT_CZ);
        const outerLimit = rOut + (isHoop ? 1.0 : 0);
        if (dist > outerLimit) continue;
        // Dry-carved hollow basin interior above VAT_FLOOR_Y (strictly air, zero liquid voxels!)
        if (!isFloor && dist < VAT_INNER_R) continue;

        let col = stoneFn(x, y, z);
        let mat = 'stone';
        if (isHoop && dist >= rOut - 0.6) {
          col = 0x343a40;
          mat = 'metal';
        } else if (isRim) {
          col = 0x7c868e;
        } else if (dist <= VAT_INNER_R + 1.5 && y <= VAT_RIM_Y - 4) {
          // Subtle dry mineral indigo patina on the carved inner stone wall only
          col = 0x3b506b;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Forged-iron hoop tension lugs on left/right flanks
  if (!coarse) {
    for (const hy of [18, 32]) {
      setBox(g, VAT_CX - VAT_OUTER_R - 3, hy - 1, VAT_CZ - 2, VAT_CX - VAT_OUTER_R - 1, hy + 1, VAT_CZ + 2, 0x343a40, 'metal');
      setBox(g, VAT_CX + VAT_OUTER_R + 1, hy - 1, VAT_CZ - 2, VAT_CX + VAT_OUTER_R + 3, hy + 1, VAT_CZ + 2, 0x343a40, 'metal');
    }
  }
  // Articulated lower brass drain plug valve on front-right wall of stone vat (vat_drain_plug)
  setBox(g, VAT_CX + 14, VAT_FLOOR_Y + 1, VAT_CZ + 18, VAT_CX + 18, VAT_FLOOR_Y + 5, VAT_CZ + 23, 0xd6a648, 'metal');
  setBox(g, VAT_CX + 15, VAT_FLOOR_Y + 5, VAT_CZ + 20, VAT_CX + 17, VAT_FLOOR_Y + 7, VAT_CZ + 22, 0xd6a648, 'metal');

  // 3. Twin Mortised Cedar Uprights & Articulated Overhead Cloth-Wringing Roller Bar (Y: 4..108)
  for (const px of [18, 86]) {
    // Heavy iron base shoe & mortised timber post
    setBox(g, px - 1, 4, VAT_CZ - 3, px + 5, 10, VAT_CZ + 3, 0x343a40, 'metal');
    setBox(g, px, 10, VAT_CZ - 2, px + 4, 108, VAT_CZ + 2, 0x482f1d, 'wood');
    // Decorative stepped cap & notch cradle for roller bar
    setBox(g, px - 1, 106, VAT_CZ - 3, px + 5, 108, VAT_CZ + 3, 0x6e482b, 'wood');
    // Front & rear diagonal cedar knee-braces stabilizing the upright frame
    drawStrut(g, px + 2, 5, 18, px + 2, 30, VAT_CZ - 2, 1, 0x6e482b, 'wood');
    drawStrut(g, px + 2, 5, 54, px + 2, 30, VAT_CZ + 2, 1, 0x6e482b, 'wood');
  }
  // Articulated upper oak cloth-wringing roller bar (cloth_wringing_roller, empty for display ports)
  setBox(g, 11, ROLLER_Y - 1, VAT_CZ - 1, 97, ROLLER_Y + 2, VAT_CZ + 1, 0x8d5e37, 'wood');
  // Forged-iron collar rings & side wooden hand-crank on the right end of roller bar
  setBox(g, 17, ROLLER_Y - 2, VAT_CZ - 2, 20, ROLLER_Y + 3, VAT_CZ + 2, 0x343a40, 'metal');
  setBox(g, 88, ROLLER_Y - 2, VAT_CZ - 2, 91, ROLLER_Y + 3, VAT_CZ + 2, 0x343a40, 'metal');
  setBox(g, 97, ROLLER_Y - 1, VAT_CZ - 1, 99, ROLLER_Y + 7, VAT_CZ + 1, 0x482f1d, 'wood');
  setBox(g, 99, ROLLER_Y + 5, VAT_CZ - 1, 104, ROLLER_Y + 7, VAT_CZ + 1, 0x8d5e37, 'wood');
  // Secondary lower cedar drip-rail bar spanning behind uprights (Y: 82..84, Z: 31..33)
  setBox(g, 18, 82, VAT_CZ - 5, 90, 84, VAT_CZ - 3, 0x6e482b, 'wood');

  // 4. Empty Left & Right Cedar Work-Bench Shelves (zero baked jars, cloth, or tools)
  for (const [sx0, sx1] of [
    [6, 17],
    [91, 103],
  ]) {
    // Four corner legs
    for (const lx of [sx0 + 1, sx1 - 2]) {
      for (const lz of [12, 52]) {
        setBox(g, lx, 4, lz, lx + 1, SHELF_TOP_Y - 2, lz + 2, 0x482f1d, 'wood');
      }
    }
    // Lower storage shelf (Y: 10..11)
    setBox(g, sx0 + 1, 10, 12, sx1 - 1, 11, 54, 0x6e482b, 'wood');
    // Flat upper work-bench top (Y: 24..25 -> surfaceTopY = 26 * VS)
    setBox(g, sx0, SHELF_TOP_Y - 2, 10, sx1, SHELF_TOP_Y - 1, 56, 0x8d5e37, 'wood');
    // Subtle front/rear edge trim
    setBox(g, sx0, SHELF_TOP_Y - 3, 10, sx1, SHELF_TOP_Y - 3, 11, 0x482f1d, 'wood');
    setBox(g, sx0, SHELF_TOP_Y - 3, 55, sx1, SHELF_TOP_Y - 3, 56, 0x482f1d, 'wood');
  }

  return { g };
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const { g } = buildDyeVatVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'cloth_wringing_roller_spin',
      targetNode: 'cloth_wringing_roller',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(VAT_CX), toWorldY(ROLLER_Y), toWorldZ(VAT_CZ)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'vat_drain_plug_turn',
      targetNode: 'vat_drain_plug',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(VAT_CX + 16), toWorldY(VAT_FLOOR_Y + 3), toWorldZ(VAT_CZ + 21)]),
      minRad: 0,
      maxRad: 1.57,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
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
