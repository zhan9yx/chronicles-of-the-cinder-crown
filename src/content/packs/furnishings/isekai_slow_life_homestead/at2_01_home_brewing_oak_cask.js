/**
 * c6_home_brewing_oak_cask — 酿造橡木酒桶架 (Toasted-Oak Brewing Cask and Saddle Rack)
 * AT2-01 Seat 2 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host hardware: zero baked mugs, jugs, bottles, malt sacks, or static wine/liquid voxels
 * - Grounded bluestone cellar drip-slab (Y = 0.0m flush) with a dry-carved front drip catch basin
 *   directly beneath the brass spigot (registered in spec.waterBasin)
 * - Heavy mortised cedar saddle-cradle rack with side oak cup-rest ledge (empty placement surface)
 * - Hollow curved toasted-oak brewing barrel bound by four riveted wrought-iron hoops, complete front
 *   and rear heads, vintage brass medallion plaque, articulated brass spigot valve (brass_spigot_valve),
 *   and articulated top oak bung lid (top_bung_lid)
 * - Full v1 atomicSpec validated by readAtomicSpec: brewing station, ingredient input, output tap,
 *   16-slot aging storage matching storageProfile.slots, liquid draw port, and two empty placement surfaces
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 96;
const H = 86;
const D = 76;

const CX = 48;
const CZ = 38;

// Horizontal cask center & geometry in voxel space
const CASK_CX = 46;
const CASK_CY = 45;
const CASK_Z0 = 10;
const CASK_Z1 = 58;
const CASK_ZMID = 34;
const CASK_MAX_R = 25;

// Dry-carved bluestone front drip catch basin directly beneath the brass spigot
const DRIP_X0 = 34;
const DRIP_X1 = 58;
const DRIP_Z0 = 59;
const DRIP_Z1 = 71;
const DRIP_FLOOR_Y = 2;
const DRIP_RIM_Y = 5;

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
  id: 'brewing_cask_drip_catch_basin',
  kind: 'spigot_drip_catch_trough',
  dryCarved: true,
  floorY: toWorldY(DRIP_FLOOR_Y),
  rimY: toWorldY(DRIP_RIM_Y),
  waterLevelY: toWorldY(DRIP_RIM_Y - 1),
  bounds: Object.freeze({
    minX: toWorldX(DRIP_X0 + 2),
    maxX: toWorldX(DRIP_X1 - 2),
    minY: toWorldY(DRIP_FLOOR_Y),
    maxY: toWorldY(DRIP_RIM_Y),
    minZ: toWorldZ(DRIP_Z0 + 2),
    maxZ: toWorldZ(DRIP_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(CASK_CX),
    y: toWorldY(23),
    z: toWorldZ(66),
    source: 'brass_spigot_nozzle',
  }),
  outlet: Object.freeze({
    x: toWorldX(CASK_CX),
    y: toWorldY(DRIP_FLOOR_Y),
    z: toWorldZ(65),
    target: 'cellar_floor_drain_slot',
  }),
});

export const entryId = 'c6_home_brewing_oak_cask';

export const spec = Object.freeze({
  id: entryId,
  name: '酿造橡木酒桶架',
  nameEn: 'Toasted-Oak Brewing Cask and Saddle Rack',
  category: 'furnishing',
  functionalSlotType: 'brewing_station',
  homesteadGroup: 'brewing_artisan_workshop',
  lore: '烘烤过的重型铁箍橡木大酿酒桶稳卧于卯榫雪松木鞍座之上，桶顶配有可开启橡木封盖以投入麦芽果浆，桶前装有车制黄铜龙头与干雕青石接酒托槽，旁设平实橡木杯台供摆放酒杯酒坛。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(80),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    bluestoneDark: 0x454d52,
    bluestoneMid: 0x5c666c,
    cedarDark: 0x462d1c,
    cedarWarm: 0x6b4328,
    oakHoney: 0x875835,
    oakToasted: 0x764b2c,
    woodEnd: 0x9b6e46,
    wroughtIron: 0x353b40,
    brassGold: 0xd6a648,
    brassBright: 0xe6be68,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(26),
  storageProfile: Object.freeze({
    slots: 16,
    kind: 'brewing_cask',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'top_bung_lid',
      kind: 'hinge_lid',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(CASK_CX), toWorldY(73), toWorldZ(CASK_ZMID - 4)]),
      minRad: 0,
      maxRad: 1.48,
    }),
    Object.freeze({
      node: 'brass_spigot_valve',
      kind: 'rotary_valve',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(CASK_CX), toWorldY(31), toWorldZ(64)]),
      minRad: 0,
      maxRad: 1.57,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_brew_front',
      actionId: 'operate_brewing_cask',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.64 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_top_bung',
      actionId: 'load_brewing_cask_bung',
      part: 'top_bung_lid',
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
    Object.freeze({
      id: 'sock_spigot_tap',
      actionId: 'draw_from_brewing_spigot',
      part: 'brass_spigot_valve',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.68 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'brew_station',
      kind: 'station',
      socket: 'sock_brew_front',
      at: [toWorldX(CASK_CX), toWorldY(45), toWorldZ(60)],
      domain: 'brewing',
    },
    {
      id: 'ingredient_input',
      kind: 'input',
      socket: 'sock_top_bung',
      node: 'top_bung_lid',
      at: [toWorldX(CASK_CX), toWorldY(76), toWorldZ(CASK_ZMID)],
      slots: 4,
      accepts: ['malt', 'fruit', 'hops', 'yeast', 'sugar', 'herb'],
    },
    {
      id: 'brew_output',
      kind: 'output',
      socket: 'sock_spigot_tap',
      node: 'brass_spigot_valve',
      at: [toWorldX(CASK_CX), toWorldY(24), toWorldZ(66)],
      slots: 2,
      accepts: ['ale', 'cider', 'wine', 'mead', 'beverage_bottle'],
    },
    {
      id: 'cask_aging_storage',
      kind: 'storage',
      socket: 'sock_top_bung',
      node: 'top_bung_lid',
      at: [toWorldX(CASK_CX), toWorldY(46), toWorldZ(CASK_ZMID)],
      slots: 16,
      accepts: ['ale', 'cider', 'wine', 'mead', 'malt', 'fruit', 'yeast'],
    },
    {
      id: 'tap_draw_liquid',
      kind: 'water',
      socket: 'sock_spigot_tap',
      node: 'brass_spigot_valve',
      at: [toWorldX(CASK_CX), toWorldY(23), toWorldZ(66)],
    },
    {
      id: 'spigot_drip_surface',
      kind: 'surface',
      socket: 'sock_spigot_tap',
      node: 'brass_spigot_valve',
      at: [toWorldX(CASK_CX), toWorldY(DRIP_FLOOR_Y + 1), toWorldZ(65)],
      clearanceM: [0.34, 0.3, 0.2],
      accepts: ['mug', 'tankard', 'pitcher', 'bottle', 'cup'],
    },
    {
      id: 'side_cup_rest_surface',
      kind: 'surface',
      socket: 'sock_brew_front',
      at: [toWorldX(81), toWorldY(26), toWorldZ(42)],
      clearanceM: [0.24, 0.38, 0.42],
      accepts: ['mug', 'tankard', 'pitcher', 'bottle', 'cup', 'ingredient_sack'],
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickStone(x, y, z, coarse) {
  if (coarse) return 0x4f585e;
  const h = hash3(x >> 2, y >> 1, z >> 2);
  return h < 120 ? 0x454d52 : 0x5c666c;
}

function pickOakStave(x, y, z, coarse) {
  if (coarse) return 0x7e5130;
  const ang = Math.atan2(y - CASK_CY, x - CASK_CX);
  const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
  if (staveIdx % 3 === 0) return 0x6b4328;
  const h = hash3(x >> 2, y >> 2, z >> 2);
  return h < 128 ? 0x875835 : 0x764b2c;
}

function buildCaskVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));
  const stoneFn = (x, y, z) => pickStone(x, y, z, coarse);

  // 1. Grounded Bluestone Cellar Plinth & Dry-Carved Front Drip Catch Basin (Y: 0..5 -> 0.0m flush)
  setBox(g, 8, 0, 8, 88, 3, 71, stoneFn, 'stone');
  setBox(g, 10, 4, 10, 86, 4, 58, 0x5c666c, 'stone');
  // Front drip catch basin rim (Y: 0..5, dry-carved cavity with ZERO static liquid voxels)
  setBox(g, DRIP_X0, 0, DRIP_Z0, DRIP_X1, DRIP_RIM_Y, DRIP_Z1, stoneFn, 'stone');
  clearBox(g, DRIP_X0 + 2, DRIP_FLOOR_Y + 1, DRIP_Z0 + 2, DRIP_X1 - 2, DRIP_RIM_Y + 2, DRIP_Z1 - 2);
  // Subtle drainage grate slots carved at the bottom of the dry stone drip trough
  if (!coarse) {
    setBox(g, CASK_CX - 3, DRIP_FLOOR_Y, 64, CASK_CX + 3, DRIP_FLOOR_Y, 66, 0x353b40, 'metal');
  }

  // 2. Mortised Heavy Cedar Saddle-Cradle Stand (Y: 4..30)
  // Front & rear longitudinal stretcher tie-beams
  setBox(g, 14, 4, 13, 74, 10, 18, 0x462d1c, 'wood');
  setBox(g, 14, 4, 49, 74, 10, 54, 0x462d1c, 'wood');
  // Four mortised timber feet with protruding oak tenon pegs
  for (const fx of [18, 66]) {
    for (const fz of [12, 48]) {
      setBox(g, fx - 2, 4, fz, fx + 5, 11, fz + 7, 0x462d1c, 'wood');
      if (!coarse) {
        setBox(g, fx + 1, 6, fz - 1, fx + 2, 8, fz + 8, 0x9b6e46, 'wood');
      }
    }
  }
  // Curved concave saddle-cradle cheeks cradling the horizontal oak cask
  for (const sx of [20, 68]) {
    for (let z = 12; z <= 55; z++) {
      const u = (z - CASK_ZMID) / 24;
      const caskRAtZ = CASK_MAX_R - u * u * 4.5;
      // Saddle height hugs the lower contour of the barrel smoothly
      const dx = sx - CASK_CX;
      const yContour = Math.floor(CASK_CY - Math.sqrt(Math.max(0, caskRAtZ * caskRAtZ - dx * dx * 0.42)));
      const topY = Math.max(12, Math.min(29, yContour + 1));
      setBox(g, sx - 3, 4, z, sx + 3, topY, z, 0x462d1c, 'wood');
    }
  }
  // Cross-brace struts beneath cask belly
  setBox(g, 20, 10, 31, 68, 15, 37, 0x6b4328, 'wood');

  // Empty Right-Side Oak Cup-Rest Shelf Ledge (X: 72..88, Y: 4..26, Z: 24..56, zero baked items)
  setBox(g, 74, 4, 26, 77, 24, 29, 0x462d1c, 'wood');
  setBox(g, 74, 4, 51, 77, 24, 54, 0x462d1c, 'wood');
  setBox(g, 83, 4, 26, 86, 24, 29, 0x462d1c, 'wood');
  setBox(g, 83, 4, 51, 86, 24, 54, 0x462d1c, 'wood');
  setBox(g, 72, 23, 24, 88, 25, 56, 0x875835, 'wood');
  // Beveled edge lip on cup-rest shelf
  setBox(g, 72, 22, 24, 88, 23, 25, 0x462d1c, 'wood');
  setBox(g, 72, 22, 55, 88, 23, 56, 0x462d1c, 'wood');

  // 3. Horizontal Hollow Toasted-Oak Brewing Cask with Four Wrought-Iron Hoops (Z: 10..58)
  for (let z = CASK_Z0; z <= CASK_Z1; z++) {
    const u = (z - CASK_ZMID) / 24;
    const rad = CASK_MAX_R - u * u * 4.5;
    const isHoop =
      Math.abs(z - 14) <= 1 ||
      Math.abs(z - 24) <= 1 ||
      Math.abs(z - 44) <= 1 ||
      Math.abs(z - 54) <= 1;
    const isFrontHead = z >= CASK_Z1 - 2;
    const isRearHead = z <= CASK_Z0 + 2;
    const isHead = isFrontHead || isRearHead;
    const yMin = Math.floor(CASK_CY - rad - 2);
    const yMax = Math.ceil(CASK_CY + rad + 2);
    const xMin = Math.floor(CASK_CX - rad - 2);
    const xMax = Math.ceil(CASK_CX + rad + 2);

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const dist = Math.hypot(x - CASK_CX, y - CASK_CY);
        const outerLimit = rad + (isHoop ? 1.1 : 0);
        if (dist > outerLimit) continue;
        // Hollow dry barrel cavity (complete front & rear recessed timber heads)
        if (!isHead && dist < rad - 3.2) continue;
        // Recess the inner face of both front and rear heads by 2 voxels for realistic chime rim
        if (isHead && (z === CASK_Z0 || z === CASK_Z1) && dist < rad - 2.6) continue;

        let col = pickOakStave(x, y, z, coarse);
        let mat = 'wood';
        if (isHoop && dist >= rad - 0.8) {
          col = 0x353b40;
          mat = 'metal';
        } else if (isHead && dist < rad - 2.4) {
          col = !coarse && (x - CASK_CX) % 5 === 0 ? 0x6b4328 : 0x9b6e46;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Iron hoop tension-lug rivets on left & right barrel flanks
  if (!coarse) {
    for (const hz of [14, 24, 44, 54]) {
      const u = (hz - CASK_ZMID) / 24;
      const rHoop = Math.round(CASK_MAX_R - u * u * 4.5) + 1;
      setBox(g, CASK_CX - rHoop - 1, CASK_CY - 1, hz - 1, CASK_CX - rHoop, CASK_CY + 1, hz + 1, 0xd6a648, 'metal');
      setBox(g, CASK_CX + rHoop, CASK_CY - 1, hz - 1, CASK_CX + rHoop + 1, CASK_CY + 1, hz + 1, 0xd6a648, 'metal');
    }
  }

  // 4. Articulated Top Oak Bung Collar & Hinged Lid (top_bung_lid, Y: 70..78)
  clearBox(g, CASK_CX - 3, 66, CASK_ZMID - 3, CASK_CX + 3, 73, CASK_ZMID + 3);
  setBox(g, CASK_CX - 6, 70, CASK_ZMID - 6, CASK_CX + 6, 73, CASK_ZMID + 6, 0x462d1c, 'wood');
  clearBox(g, CASK_CX - 3, 70, CASK_ZMID - 3, CASK_CX + 3, 72, CASK_ZMID + 3);
  // Removable/hinged circular oak bung lid & brass hinge strap
  setBox(g, CASK_CX - 5, 73, CASK_ZMID - 5, CASK_CX + 5, 75, CASK_ZMID + 5, 0x875835, 'wood');
  setBox(g, CASK_CX - 2, 76, CASK_ZMID - 2, CASK_CX + 2, 78, CASK_ZMID + 2, 0xd6a648, 'metal');
  setBox(g, CASK_CX - 2, 73, CASK_ZMID - 7, CASK_CX + 2, 75, CASK_ZMID - 4, 0x353b40, 'metal');

  // 5. Front Head Vintage Brass Crest Plaque & Articulated Brass Spigot Valve (brass_spigot_valve)
  // Engraved brass medallion plaque on front head (+Z = 57..59)
  setBox(g, CASK_CX - 9, 46, 57, CASK_CX + 9, 55, 58, 0x462d1c, 'wood');
  setBox(g, CASK_CX - 7, 48, 59, CASK_CX + 7, 53, 59, 0xd6a648, 'metal');
  if (!coarse) {
    setBox(g, CASK_CX - 3, 49, 60, CASK_CX + 3, 52, 60, 0xe6be68, 'metal');
  }

  // Turned brass spigot escutcheon & barrel tap pipe (+Z = 57..67, Y = 23..33)
  setBox(g, CASK_CX - 3, 27, 57, CASK_CX + 3, 33, 59, 0xd6a648, 'metal');
  setBox(g, CASK_CX - 2, 28, 59, CASK_CX + 2, 31, 66, 0xd6a648, 'metal');
  // Downward curved brass nozzle pointing cleanly into the dry-carved drip catch basin
  setBox(g, CASK_CX - 1, 23, 64, CASK_CX + 1, 28, 66, 0xd6a648, 'metal');
  // Brass T-bar rotary valve lever on top of spigot
  setBox(g, CASK_CX - 1, 32, 63, CASK_CX + 1, 34, 65, 0xe6be68, 'metal');
  setBox(g, CASK_CX - 5, 34, 63, CASK_CX + 5, 35, 65, 0xe6be68, 'metal');

  // Rear head iron reinforcement crossbar for complete 360-degree back craftsmanship (-Z = 10..12)
  setBox(g, CASK_CX - 14, CASK_CY - 2, 10, CASK_CX + 14, CASK_CY + 2, 11, 0x462d1c, 'wood');
  setBox(g, CASK_CX - 3, CASK_CY - 3, 9, CASK_CX + 3, CASK_CY + 3, 10, 0x353b40, 'metal');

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
  const { g } = buildCaskVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'top_bung_lid_hinge',
      targetNode: 'top_bung_lid',
      mode: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(CASK_CX), toWorldY(73), toWorldZ(CASK_ZMID - 4)]),
      minRad: 0,
      maxRad: 1.48,
    }),
    Object.freeze({
      id: 'brass_spigot_valve_turn',
      targetNode: 'brass_spigot_valve',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(CASK_CX), toWorldY(31), toWorldZ(64)]),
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
