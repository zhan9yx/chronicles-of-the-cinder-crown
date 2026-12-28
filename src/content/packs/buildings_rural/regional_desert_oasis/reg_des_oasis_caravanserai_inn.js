/**
 * @file src/content/packs/buildings_rural/regional_desert_oasis/reg_des_oasis_caravanserai_inn.js
 * Desert & Canyon Regional Landmark 1/3: `reg_des_oasis_caravanserai_inn`
 * (Oasis Caravanserai Inn / 绿洲驼队驿馆)
 *
 * Two-story mudbrick & warm ochre-sandstone fortified courtyard caravanserai (~11.0m x 9.0m x 6.5m)
 * sculpted at 0.0625m micro-voxel resolution:
 * - Monumental arched caravan gateway pishtaq (+Z) with striped voussoirs, turquoise mosaic
 *   spandrels, open iron-studded double cedar doors, and unobstructed 2.0m x 2.75m walkthrough.
 * - Recessed horseshoe arcade bays across both outer flanking walls and interior courtyard wings.
 * - Continuous terracotta corbelled cornice & stepped desert merlon parapet crenellations.
 * - Upper north terrace aged-acacia timber-beam shade pergola with woven palm-frond matting
 *   plus a domed terracotta rooftop kiosk for multi-tier skyline silhouette.
 * - Saffron & indigo striped curved catenary market awnings over outrigger struts (2.3m headroom).
 * - Recessed wooden louvered shuttered windows, mashrabiya screens, side spice-seller lean-to,
 *   drainage scuppers, and rear service postern (zero blank slabs on any cardinal face).
 * - Hollow dry closed-shell stone camel-watering trough beside the gate lined in shimmering
 *   azure glazed ceramic mosaic tiles (`fluidContainers` dryShell: true, zero static water voxels),
 *   carved brass spout pillar, leather tether post, amphora cluster, and dwarf oasis date palm.
 *
 * Zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_des_oasis_caravanserai_inn';

const VS = 0.0625; // 1/16m gold architectural pitch
const DIM_X = 200;
const DIM_Y = 120;
const DIM_Z = 168;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'emissive_rune',
  'foliage',
  'sand',
]);

// Core compound footprint (front faces +Z)
export const facadePlan = Object.freeze({
  a: 18,
  b: 181,
  c: 18,
  d: 136,
  grade: 4,
  plate: 82,
  gatewayCenterX: 99,
  courtyardX0: 46,
  courtyardX1: 153,
  courtyardZ0: 48,
  courtyardZ1: 110,
});

export const spec = Object.freeze({
  id: entryId,
  name: '绿洲驼队驿馆',
  nameEn: 'Oasis Caravanserai Inn',
  lore: '坐落于赤岩峡谷与绿洲商道交汇处的两层土砖砂岩庭院驿馆，前有驼队饮水槽与藏红花靛蓝遮阳棚，中央马蹄拱门通向凉爽的列柱内院，上层露台覆有金合欢木梁棕榈凉棚。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  footprintW: 11.0,
  footprintD: 9.0,
  wallHeightM: 5.125,
  totalHeightM: 6.5625,
  roofStyle: 'flat_parapet_crenellated_pergola',
  massingTopology: 'four_wing_courtyard_pishtaq_caravanserai',
  signatureFeature: 'horseshoe_arcade_pishtaq_and_camel_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'arid_desert']),
  tags: Object.freeze([
    'regional',
    'desert',
    'oasis',
    'canyon',
    'caravanserai',
    'inn',
    'courtyard',
    'landmark',
  ]),
});

// Pure-data dry closed-shell fluid vessels (camel watering trough + courtyard star basin)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'caravanserai_camel_watering_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: 0.6875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'camel_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.875, y: 0.6875, z: 3.9375 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.62,
      }),
    ]),
  }),
  Object.freeze({
    id: 'caravanserai_courtyard_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 360,
    spillRimY: 0.6875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'courtyard_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.6875, z: -0.4375 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.72,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_caravan_gateway_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_camel_watering_trough',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0, z: 4.85 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0, z: 4.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0, z: 4.95 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_rear_service_postern',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: -4.95 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: -4.05 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: -5.05 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'caravan_gateway_portal', kind: 'door', socket: 'sock_caravan_gateway_portal', at: Object.freeze([0, 0, 3.3]) }),
    Object.freeze({ id: 'camel_watering_trough', kind: 'station', socket: 'sock_camel_watering_trough', at: Object.freeze([2.875, 0, 4.25]), domain: 'watering' }),
    Object.freeze({ id: 'rear_service_postern', kind: 'door', socket: 'sock_rear_service_postern', at: Object.freeze([2.25, 0, -4.05]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([2.625, 2.25]),
  floors: Object.freeze([0.25, 2.9375]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_caravanserai_courtyard',
      name: '驿馆内院天井',
      floor: 1,
      floorYMeters: 0.25,
      walkable: true,
    }),
    Object.freeze({
      id: 'north_upper_pergola_terrace',
      name: '北翼上层棕榈露台',
      floor: 2,
      floorYMeters: 5.1875,
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_caravan_gateway',
      face: 'front',
      floor: 1,
      clearWidthMeters: 2.0,
      clearHeightMeters: 2.6875,
    }),
    Object.freeze({
      id: 'north_service_postern',
      face: 'rear',
      floor: 1,
      clearWidthMeters: 1.125,
      clearHeightMeters: 2.125,
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 11.0,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([2.625, 2.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze(['freestanding']),
  entranceSockets: Object.freeze(['sock_caravan_gateway_portal', 'sock_rear_service_postern']),
  awningClearanceM: 2.3125,
});

function hash2(a, b, seed = 31) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildMosaicTileColor(u, v, mode = 'spandrel') {
  if (mode === 'basin') {
    const diag = Math.abs(((u % 6) - 3)) + Math.abs(((v % 6) - 3));
    if (diag === 0) return 0x62dce8;
    if (diag <= 2) return 0x26b4cf;
    if (u % 4 === 0 && v % 4 === 0) return 0xefe3c2;
    return ((u + v) & 1) ? 0x1688ab : 0x116c8d;
  }
  const dx = Math.abs((u % 8) - 4);
  const dy = Math.abs((v % 8) - 4);
  const d = dx + dy;
  if (d === 0) return 0xe3a834; // saffron gold diamond center
  if (d === 1) return 0xf0e5c8; // ivory inlay border
  if (d === 2 || d === 3) return 0x1fa3a8; // Persian turquoise
  if (d === 4) return 0x1b3c70; // deep lapis
  return 0x246796; // cobalt ceramic field
}

function sculptHorseshoeArchOpening(g, cx, yBase, ySpring, radius, wallAxis, wallPlane, depth0, depth1, voussoirCol, accentCol, trimCol, spandrelMat = 'ashlar') {
  // Carve true horseshoe opening (pinches inward below springline) and stamp alternating voussoirs
  const innerMinY = yBase;
  const pinchDrop = Math.round(radius * 0.42);
  const centerY = ySpring + Math.round(radius * 0.16);
  const archR = radius * 1.04;
  const outerR = archR + 4;

  const setLocal = (u, v, d, col, mat) => {
    if (wallAxis === 'z') g.set(cx + u, v, wallPlane + d, col, mat);
    else g.set(wallPlane + d, v, cx + u, col, mat);
  };
  const clearLocal = (u, v, d) => {
    if (wallAxis === 'z') g.clear(cx + u, v, wallPlane + d);
    else g.clear(wallPlane + d, v, cx + u);
  };

  for (let v = innerMinY; v <= Math.ceil(centerY + outerR + 1); v += 1) {
    for (let u = -Math.ceil(outerR + 1); u <= Math.ceil(outerR + 1); u += 1) {
      const dy = v - centerY;
      // Straight jambs below spring pinch
      const inJamb = v < ySpring - pinchDrop && Math.abs(u) <= Math.floor(radius * 0.86);
      // Slight pointed apex boost for classic oasis ogee/horseshoe grace
      const pointedDy = dy > 0 ? dy * 0.92 + Math.abs(u) * 0.18 : dy;
      const dist = Math.hypot(u, pointedDy);
      const inArch = v >= ySpring - pinchDrop && dist <= archR;
      if (inJamb || inArch) {
        for (let d = depth0; d <= depth1; d += 1) clearLocal(u, v, d);
        continue;
      }
      // Projecting striped voussoir ring around upper arch
      if (v >= ySpring - pinchDrop && dist > archR && dist <= outerR) {
        const ang = Math.atan2(dy, u);
        const seg = Math.floor(((ang + Math.PI) / Math.PI) * 11);
        const isKey = Math.abs(u) <= 2 && dy > 0;
        const col = isKey ? accentCol : (seg & 1 ? voussoirCol : trimCol);
        const mat = isKey ? 'tile' : spandrelMat;
        const dFront = depth1 >= 0 ? depth1 + 1 : depth0 - 1;
        for (let d = Math.min(depth0, depth1); d <= Math.max(depth0, depth1); d += 1) {
          setLocal(u, v, d, col, mat);
        }
        setLocal(u, v, dFront, col, mat);
        if (isKey) setLocal(u, v, dFront + (depth1 >= 0 ? 1 : -1), 0xc89a38, 'brass');
      }
    }
  }
}

function sculptCrenellationRun(g, x0, z0, x1, z1, yBase, tileCol, trimCol, plasterCol) {
  // Authentic desert stepped-diamond merlon battlements along a parapet line
  const horizontalX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  const len = horizontalX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  const step = 10;
  for (let i = 0; i <= len; i += 1) {
    const px = horizontalX ? Math.min(x0, x1) + i : x0;
    const pz = horizontalX ? z0 : Math.min(z0, z1) + i;
    const local = i % step;
    // Continuous coping ledge
    g.set(px, yBase, pz, tileCol, 'tile');
    g.set(px, yBase + 1, pz, trimCol, 'ashlar');
    // Stepped merlon silhouette (heights 2..6)
    let h = 0;
    if (local >= 2 && local <= 7) h = 2;
    if (local >= 3 && local <= 6) h = 4;
    if (local >= 4 && local <= 5) h = 6;
    for (let dy = 2; dy <= h; dy += 1) {
      g.set(px, yBase + dy, pz, dy === h ? tileCol : plasterCol, dy === h ? 'tile' : 'plaster');
    }
  }
}

function sculptShutteredWindow(g, cx, y0, wallPlane, axis, outSign, woodDark, woodLight, shutterCol, sillCol) {
  // 4-vox recessed desert shuttered window with mashrabiya lattice and open hinged louvered shutters
  const wHalf = 6;
  const h = 15;
  const put = (u, v, d, col, mat) => {
    if (axis === 'z') g.set(cx + u, v, wallPlane + outSign * d, col, mat);
    else g.set(wallPlane + outSign * d, v, cx + u, col, mat);
  };
  const clr = (u, v, d) => {
    if (axis === 'z') g.clear(cx + u, v, wallPlane + outSign * d);
    else g.clear(wallPlane + outSign * d, v, cx + u);
  };

  // Carve recess
  for (let v = y0; v <= y0 + h; v += 1) {
    for (let u = -wHalf; u <= wHalf; u += 1) {
      for (let d = -3; d <= 1; d += 1) clr(u, v, d);
    }
  }
  // Stone sill + stepped hood lintel
  for (let u = -wHalf - 2; u <= wHalf + 2; u += 1) {
    put(u, y0 - 1, -3, sillCol, 'ashlar');
    put(u, y0 - 1, -2, sillCol, 'ashlar');
    put(u, y0 - 1, -1, sillCol, 'ashlar');
    put(u, y0 - 1, 0, sillCol, 'ashlar');
    put(u, y0 - 1, 1, sillCol, 'ashlar');
    put(u, y0 - 1, 2, sillCol, 'ashlar');
    put(u, y0 + h + 1, 0, woodDark, 'timber');
    put(u, y0 + h + 1, 1, woodDark, 'timber');
    put(u, y0 + h + 2, 1, sillCol, 'ashlar');
    put(u, y0 + h + 2, 2, sillCol, 'ashlar');
  }
  // Warm subtle recessed interior lamp backing (grounded on sill)
  for (let v = y0; v <= y0 + h - 2; v += 1) {
    for (let u = -wHalf + 1; u <= wHalf - 1; u += 1) {
      const lit = v >= y0 + 1 && v <= y0 + h - 5 && Math.abs(u) <= 3;
      put(u, v, -3, lit ? 0xeaa243 : 0x3b2619, lit ? 'emissive_rune' : 'timber');
    }
  }
  // Mashrabiya diagonal diamond wood lattice screen at d = -1
  for (let v = y0; v <= y0 + h; v += 1) {
    for (let u = -wHalf; u <= wHalf; u += 1) {
      const border = Math.abs(u) === wHalf || v === y0 || v === y0 + h || u === 0;
      const lattice = ((u + v) & 3) === 0 || ((u - v + 40) & 3) === 0;
      if (border) put(u, v, -1, woodDark, 'timber');
      else if (lattice) put(u, v, -1, woodLight, 'timber');
    }
  }
  // Flanking open wooden louvered shutters hinged at outer jambs
  for (const s of [-1, 1]) {
    for (let v = y0; v <= y0 + h; v += 1) {
      const isRail = v === y0 || v === y0 + h || v === y0 + Math.floor(h / 2);
      const isHinge = v === y0 + 2 || v === y0 + h - 2;
      for (let du = 1; du <= 5; du += 1) {
        const u = s * (wHalf + du);
        const col = isHinge && du <= 2 ? 0x2f333a : (isRail ? woodDark : (v % 2 === 0 ? shutterCol : woodLight));
        const mat = isHinge && du <= 2 ? 'iron' : 'timber';
        put(u, v, 1, col, mat);
      }
    }
  }
}

function sculptStripedAwning(g, x0, x1, zWall, zFront, yWall, yFront, outSign = 1) {
  // Curved catenary saffron & indigo striped market awning over timber/iron outrigger struts
  const lenZ = Math.abs(zFront - zWall);
  const steps = Math.max(1, lenZ);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = zWall + outSign * i;
    // Gentle authentic cloth sag curve
    const sag = Math.sin(t * Math.PI) * 1.4;
    const y = Math.round(yWall + (yFront - yWall) * t - sag);
    for (let x = x0; x <= x1; x += 1) {
      const stripeIdx = Math.floor((x - x0) / 3);
      const isSaffron = (stripeIdx & 1) === 0;
      const isTrim = x === x0 || x === x1 || i === steps;
      const col = isTrim
        ? (isSaffron ? 0xb56912 : 0x18274a)
        : (isSaffron ? (t > 0.7 ? 0xe09524 : 0xd48519) : (t > 0.7 ? 0x29447d : 0x1f3666));
      g.set(x, y, z, col, 'fabric');
      g.set(x, y + 1, z, col, 'fabric');
    }
  }
  // Scalloped vertical valance along front edge (4 vox max, preserving pedestrian headroom)
  for (let x = x0; x <= x1; x += 1) {
    const stripeIdx = Math.floor((x - x0) / 3);
    const isSaffron = (stripeIdx & 1) === 0;
    const drop = 2 + ((x - x0) % 3 === 1 ? 2 : 1);
    for (let dy = 1; dy <= drop; dy += 1) {
      const isTip = dy === drop;
      g.set(
        x,
        yFront - dy,
        zFront,
        isTip ? 0xd8a83c : (isSaffron ? 0xd48519 : 0x1f3666),
        isTip ? 'silk' : 'fabric'
      );
    }
  }
  // Diagonal timber/iron support struts tied back into the wall
  const struts = [x0 + 1, x1 - 1];
  for (const sx of struts) {
    g.box(sx, yFront - 1, zWall, sx, yFront, zFront, 0x5c3c22, 'timber');
    strand(g, [[sx, yFront - 9, zWall], [sx, yFront - 1, zFront - outSign * 2]], 0x4b311c, 0, 'timber');
    g.set(sx, yFront, zFront, 0x2b2f36, 'iron');
    g.set(sx, yWall + 1, zWall + outSign, 0x2b2f36, 'iron');
  }
}

function sculptDatePalm(g, cx, cy, cz, height = 30) {
  // Sculpted dwarf desert date palm in oasis planter
  for (let i = 0; i <= height; i += 1) {
    const swayX = Math.round(Math.sin(i * 0.08) * 1.6);
    const swayZ = Math.round(Math.cos(i * 0.07) * 0.9);
    const r = i < 4 ? 2.2 : 1.7 - (i / height) * 0.4;
    const ring = (i % 3) === 0 ? 0x624328 : 0x7a5634;
    g.ellipsoid(cx + swayX, cy + i, cz + swayZ, r, 0.7, r, ring, 'timber');
  }
  const topX = cx + Math.round(Math.sin(height * 0.08) * 1.6);
  const topZ = cz + Math.round(Math.cos(height * 0.07) * 0.9);
  const topY = cy + height;
  // Dates cluster underneath crown
  for (let a = 0; a < 4; a += 1) {
    const ang = a * Math.PI * 0.5 + 0.4;
    g.set(topX + Math.round(Math.cos(ang) * 2), topY - 1, topZ + Math.round(Math.sin(ang) * 2), 0x8f4e18, 'tile');
  }
  // 10 arching layered palm fronds (2 lush tiers)
  for (let f = 0; f < 10; f += 1) {
    const isUpper = f >= 6;
    const ang = isUpper ? ((f - 6) / 4) * Math.PI * 2 + 0.6 : (f / 6) * Math.PI * 2 + 0.15;
    const len = isUpper ? 9 : (f % 2 === 0 ? 13 : 11);
    const rise = isUpper ? 10 : (f % 2 === 0 ? 6 : 8);
    let prev = [topX, topY, topZ];
    for (let s = 1; s <= len; s += 1) {
      const t = s / len;
      const fx = Math.round(topX + Math.cos(ang) * s);
      const fz = Math.round(topZ + Math.sin(ang) * s);
      const fy = Math.round(topY + rise * Math.sin(t * Math.PI * 0.78) - t * t * (isUpper ? 4 : 7));
      const col = isUpper || t > 0.65 ? 0x5f853c : (t > 0.3 ? 0x456b2e : 0x355424);
      strand(g, [prev, [fx, fy, fz]], col, 0, 'foliage');
      const px = -Math.sin(ang);
      const pz = Math.cos(ang);
      const spread = t < 0.25 ? 1 : (t < 0.8 ? 2 : 1);
      for (const side of [-1, 1]) {
        for (let k = 1; k <= spread; k += 1) {
          g.set(Math.round(fx + px * side * k), fy - (k > 1 ? 1 : 0), Math.round(fz + pz * side * k), t > 0.55 ? 0x678d41 : col, 'foliage');
        }
      }
      prev = [fx, fy, fz];
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Block-quantized orthogonal painters (zero diagonal deck striping, zero random confetti)
  const mudXY = paint('plaster', 0xd8b184, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.045 });
  const mudZY = paint('plaster', 0xcea677, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.045 });
  const sandAshlarXY = paint('ashlar', 0xcfa067, { plane: 'xy', courseH: 6, blockW: 14, mortar: true, variance: 0.04 });
  const sandAshlarZY = paint('ashlar', 0xc4955c, { plane: 'zy', courseH: 6, blockW: 14, mortar: true, variance: 0.04 });
  const plinthStone = paint('ashlar', 0x99795a, { plane: 'xz', blockW: 12, blockD: 12, mortar: true, variance: 0.04 });
  const courtPaving = paint('ashlar', 0xc8aa80, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.035 });
  const terraceFloor = paint('tile', 0xb6724c, { plane: 'xz', courseH: 8, blockW: 8, mortar: true, variance: 0.035 });
  const terraTrim = paint('tile', 0xb45c3c, { plane: 'xy', courseH: 4, blockW: 10, mortar: true, variance: 0.03 });
  const acacia = paint('timber', 0x624025, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.035 });
  const darkPlinth = paint('ashlar', 0x86684c, { plane: 'xy', courseH: 5, blockW: 14, mortar: true, variance: 0.04 });

  const X0 = 18;
  const X1 = 181;
  const Z0 = 18;
  const Z1 = 136;
  const CX = 99;
  const C_X0 = 46;
  const C_X1 = 153;
  const C_Z0 = 48;
  const C_Z1 = 110;

  // 1. Grounded stepped stone plinth & paved courtyard (y = 0..4)
  g.box(X0 - 3, 0, Z0 - 3, X1 + 3, 2, Z1 + 4, (x, y, z) => darkPlinth(x, y, z), 'stone');
  g.box(X0 - 1, 3, Z0 - 1, X1 + 1, 4, Z1 + 2, plinthStone, 'ashlar');
  // Front entrance approach threshold & trough terrace pad (connected at y = 0..2)
  g.box(CX - 28, 0, Z1 + 3, CX + 28, 1, Z1 + 16, courtPaving, 'stone');
  g.box(CX - 24, 2, Z1 + 3, CX + 24, 2, Z1 + 12, courtPaving, 'ashlar');
  g.box(CX - 22, 3, Z1 + 3, CX + 22, 3, Z1 + 8, courtPaving, 'ashlar');
  // Trough paved apron (+X of front gate)
  g.box(126, 0, Z1 + 3, 168, 1, Z1 + 18, courtPaving, 'stone');
  g.box(128, 2, Z1 + 4, 166, 2, Z1 + 16, plinthStone, 'ashlar');
  // Planter apron (-X of front gate)
  g.box(28, 0, Z1 + 3, 62, 1, Z1 + 17, courtPaving, 'stone');

  // Courtyard patterned sandstone paving + turquoise inlay runner border
  for (let z = C_Z0 - 1; z <= C_Z1 + 1; z += 1) {
    for (let x = C_X0 - 1; x <= C_X1 + 1; x += 1) {
      const border = Math.abs(x - C_X0) <= 2 || Math.abs(x - C_X1) <= 2 || Math.abs(z - C_Z0) <= 2 || Math.abs(z - C_Z1) <= 2;
      if (border) {
        g.set(x, 4, z, ((x + z) & 2) ? 0x2299a3 : 0xede0c2, 'glaze');
      } else {
        g.set(x, 4, z, courtPaving(x, 4, z), 'ashlar');
      }
    }
  }

  // 2. Main 2-story North Wing (x = 18..181, z = 18..48, roof deck y = 83)
  g.box(X0, 5, Z0, X1, 83, C_Z0, (x, y, z) => (y < 14 ? darkPlinth(x, y, z) : (z === Z0 || z === C_Z0 ? mudXY(x, y, z) : mudZY(x, y, z))), 'plaster');
  // Carve hollow 1F & 2F north lodging chambers + recessed courtyard colonnade
  g.clearBox(X0 + 6, 5, Z0 + 6, X1 - 6, 42, C_Z0 - 1);
  g.clearBox(X0 + 6, 47, Z0 + 6, X1 - 6, 78, C_Z0 - 1);
  // Restore solid 2F floor & roof deck slabs
  g.box(X0 + 2, 43, Z0 + 2, X1 - 2, 46, C_Z0, acacia, 'timber');
  g.box(X0, 79, Z0, X1, 83, C_Z0, terraceFloor, 'tile');
  // Terracotta cornice & stepped merlons around North Wing roof
  g.box(X0 - 2, 80, Z0 - 2, X1 + 2, 82, C_Z0 + 2, terraTrim, 'tile');
  g.box(X0 - 1, 83, Z0 - 1, X1 + 1, 84, C_Z0 + 1, sandAshlarXY, 'ashlar');
  sculptCrenellationRun(g, X0, Z0, X1, Z0, 85, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, X0, C_Z0, X1, C_Z0, 85, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, X0, Z0, X0, C_Z0, 85, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, X1, Z0, X1, C_Z0, 85, 0xb65d3d, 0xd9b98c, 0xd8b184);

  // Horizontal sandstone stringcourse bands on North Wing
  g.box(X0 - 1, 44, Z0 - 1, X1 + 1, 46, C_Z0 + 1, sandAshlarXY, 'ashlar');

  // 3. Two-story West & East Courtyard Wings (roof deck y = 71, stepped below North!)
  for (const [wx0, wx1] of [[X0, C_X0], [C_X1, X1]]) {
    g.box(wx0, 5, C_Z0, wx1, 71, C_Z1, (x, y, z) => (y < 14 ? darkPlinth(x, y, z) : mudZY(x, y, z)), 'plaster');
    g.clearBox(wx0 + 6, 5, C_Z0 + 2, wx1 - 6, 40, C_Z1 - 2);
    g.clearBox(wx0 + 6, 45, C_Z0 + 2, wx1 - 6, 67, C_Z1 - 2);
    g.box(wx0 + 2, 41, C_Z0, wx1 - 2, 44, C_Z1, acacia, 'timber');
    g.box(wx0, 68, C_Z0, wx1, 71, C_Z1, terraceFloor, 'tile');
    g.box(wx0 - 2, 69, C_Z0, wx1 + 2, 70, C_Z1, terraTrim, 'tile');
    sculptCrenellationRun(g, wx0, C_Z0, wx0, C_Z1, 72, 0xb65d3d, 0xd9b98c, 0xd8b184);
    sculptCrenellationRun(g, wx1, C_Z0, wx1, C_Z1, 72, 0xb65d3d, 0xd9b98c, 0xd8b184);
    // Exterior sandstone stringcourses
    g.box(wx0 - 1, 42, C_Z0, wx1 + 1, 44, C_Z1, sandAshlarZY, 'ashlar');
  }

  // 4. Lower South Front Entrance Wing (z = 110..136, roof y = 51 -> courtyard reveals from front 3/4!)
  g.box(X0, 5, C_Z1, X1, 51, Z1, (x, y, z) => (y < 14 ? darkPlinth(x, y, z) : mudXY(x, y, z)), 'plaster');
  g.clearBox(X0 + 6, 5, C_Z1 + 6, C_X0 + 26, 46, Z1 - 5);
  g.clearBox(C_X1 - 26, 5, C_Z1 + 6, X1 - 6, 46, Z1 - 5);
  g.box(X0, 47, C_Z1, X1, 51, Z1, terraceFloor, 'tile');
  g.box(X0 - 2, 48, C_Z1 - 1, X1 + 2, 50, Z1 + 2, terraTrim, 'tile');
  g.box(X0 - 1, 51, C_Z1 - 1, X1 + 1, 52, Z1 + 1, sandAshlarXY, 'ashlar');
  sculptCrenellationRun(g, X0, Z1, 76, Z1, 53, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, 122, Z1, X1, Z1, 53, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, X0, C_Z1, X0, Z1, 53, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, X1, C_Z1, X1, Z1, 53, 0xb65d3d, 0xd9b98c, 0xd8b184);

  // Corner rusticated sandstone quoins & battered desert buttresses on all 4 exterior corners
  for (const [qx, qz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) {
    for (let y = 0; y <= (qz === Z0 ? 84 : 52); y += 1) {
      const course = Math.floor(y / 6);
      const pad = y < 18 ? 3 : 2;
      const wX = (course & 1) ? pad + 4 : pad + 1;
      const wZ = (course & 1) ? pad + 1 : pad + 4;
      const sx = qx === X0 ? -1 : 1;
      const sz = qz === Z0 ? -1 : 1;
      g.box(
        Math.min(qx - sx * 2, qx + sx * wX),
        y,
        Math.min(qz - sz * 2, qz + sz * wZ),
        Math.max(qx - sx * 2, qx + sx * wX),
        y,
        Math.max(qz - sz * 2, qz + sz * wZ),
        sandAshlarXY(qx, y, qz),
        'ashlar'
      );
    }
  }

  // 5. Monumental Front Caravan Gateway Pishtaq (x = 76..122, z = 110..140, y = 5..84 + merlons)
  g.box(76, 5, C_Z1, 122, 84, Z1 + 4, (x, y, z) => (y < 14 ? darkPlinth(x, y, z) : sandAshlarXY(x, y, z)), 'ashlar');
  // Framed projecting pishtaq border molding
  g.box(74, 5, Z1 + 3, 79, 86, Z1 + 6, sandAshlarXY, 'ashlar');
  g.box(119, 5, Z1 + 3, 124, 86, Z1 + 6, sandAshlarXY, 'ashlar');
  g.box(73, 79, Z1 + 2, 125, 83, Z1 + 7, terraTrim, 'tile');
  g.box(74, 84, C_Z1, 124, 85, Z1 + 6, terraceFloor, 'tile');
  sculptCrenellationRun(g, 75, Z1 + 5, 123, Z1 + 5, 86, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, 75, C_Z1, 123, C_Z1, 86, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, 75, C_Z1, 75, Z1 + 5, 86, 0xb65d3d, 0xd9b98c, 0xd8b184);
  sculptCrenellationRun(g, 123, C_Z1, 123, Z1 + 5, 86, 0xb65d3d, 0xd9b98c, 0xd8b184);
  // Central recessed skylight lantern curb atop pishtaq deck
  g.box(91, 86, C_Z1 + 8, 107, 88, Z1 - 5, sandAshlarXY, 'ashlar');
  g.box(93, 89, C_Z1 + 10, 105, 89, Z1 - 7, 0x1ea1a6, 'glaze');
  // Subtle recessed pishtaq mosaic frame above arch
  for (let y = 56; y <= 77; y += 1) {
    for (let x = 80; x <= 118; x += 1) {
      g.set(x, y, Z1 + 4, buildMosaicTileColor(x, y, 'spandrel'), 'glaze');
    }
  }
  // Inset arched caravan signboard/inscription frieze inside mosaic frame
  g.box(85, 65, Z1 + 5, 113, 73, Z1 + 5, 0x1b3c70, 'glaze');
  for (let x = 87; x <= 111; x += 1) {
    const isGlyph = ((x - 87) % 4 === 0 || (x - 87) % 4 === 1);
    if (isGlyph) {
      g.set(x, 69, Z1 + 5, 0xe8b23c, 'brass');
      if ((x - 87) % 8 < 4) g.set(x, 68, Z1 + 5, 0xe8b23c, 'brass');
      else g.set(x, 70, Z1 + 5, 0xe8b23c, 'brass');
    }
    g.set(x, 66, Z1 + 5, 0xdca432, 'brass');
    g.set(x, 72, Z1 + 5, 0xdca432, 'brass');
  }
  // Carve unobstructed monumental walkthrough horseshoe caravan arch (width 32 = 2.0m, peak 51 = 2.9m)
  g.clearBox(CX - 16, 5, C_Z1 - 2, CX + 16, 39, Z1 + 7);
  sculptHorseshoeArchOpening(g, CX, 5, 36, 17, 'z', Z1 + 4, -(Z1 - C_Z1 + 5), 1, 0xdab276, 0xb84c2f, 0xf0e1be, 'ashlar');
  // Smooth continuous inner arch vaulting straight through the pishtaq tunnel
  for (let z = C_Z1 - 1; z <= Z1 + 5; z += 1) {
    for (let u = -17; u <= 17; u += 1) {
      const topY = 36 + Math.round(Math.sqrt(Math.max(0, 17 * 17 - u * u)) * 0.94);
      g.clearBox(CX + u, 5, z, CX + u, Math.min(52, topY), z);
    }
  }
  // Massive carved double cedar caravan doors swung open inside the tunnel jambs
  for (const s of [-1, 1]) {
    const dx = CX + s * 15;
    g.box(dx, 5, C_Z1 + 4, dx + s, 35, Z1 - 2, acacia, 'timber');
    for (let y = 9; y <= 31; y += 7) {
      g.box(dx - (s > 0 ? 1 : 0), y, C_Z1 + 5, dx + (s < 0 ? 1 : 0), y, Z1 - 3, 0x2b2f35, 'iron');
    }
    g.set(dx - s, 19, Z1 - 4, 0xdba538, 'brass'); // brass knocker ring
  }
  // Hanging wrought-iron & brass gateway lantern under arch apex (bottom at y = 41 -> 2.31m clear!)
  strand(g, [[CX, 53, Z1 - 2], [CX, 47, Z1 - 2]], 0x2a2e34, 0, 'iron');
  g.box(CX - 2, 42, Z1 - 4, CX + 2, 46, Z1, 0xc89534, 'brass');
  g.box(CX - 1, 43, Z1 - 3, CX + 1, 45, Z1 - 1, 0xffc65c, 'emissive_rune');
  g.set(CX, 41, Z1 - 2, 0xc89534, 'brass');

  // Turquoise ceramic rosette medallions flanking the gateway on pishtaq piers
  for (const px of [80, 118]) {
    for (const py of [30, 48]) {
      g.box(px - 2, py - 2, Z1 + 5, px + 2, py + 2, Z1 + 6, 0x1ea1a6, 'glaze');
      g.set(px, py, Z1 + 6, 0xe8b23c, 'brass');
    }
  }

  // 6. Front Outer Flanking Horseshoe Arcade Bays + Saffron & Indigo Striped Market Awnings
  for (const bx of [46, 152]) {
    sculptHorseshoeArchOpening(g, bx, 6, 26, 12, 'z', Z1, -6, 1, 0xd9b070, 0xb84c2f, 0xf0e1be, 'ashlar');
    // Glazed tile recessed back niche wall inside each bay
    g.box(bx - 11, 5, Z1 - 6, bx + 11, 36, Z1 - 5, mudXY, 'plaster');
    for (let y = 12; y <= 24; y += 1) {
      for (let x = bx - 8; x <= bx + 8; x += 1) {
        g.set(x, y, Z1 - 5, buildMosaicTileColor(x, y, 'spandrel'), 'glaze');
      }
    }
    // Stone bench inside bay
    g.box(bx - 9, 5, Z1 - 4, bx + 9, 9, Z1 - 1, sandAshlarXY, 'ashlar');
    g.box(bx - 7, 10, Z1 - 4, bx + 7, 11, Z1 - 2, 0x8e2f38, 'silk');
    // Saffron & indigo curved striped market awning projecting forward (pedestrian clearance y=38 -> 2.13m+)
    sculptStripedAwning(g, bx - 15, bx + 15, Z1 + 1, Z1 + 15, 45, 40, 1);
  }

  // 7. Interior Courtyard Colonnade Horseshoe Arcades (North 1F/2F, East & West)
  for (const bx of [67, 99, 131]) {
    // North wing 1F arcade
    sculptHorseshoeArchOpening(g, bx, 5, 25, 11, 'z', C_Z0, -6, 1, 0xd9b070, 0xb84c2f, 0xf0e1be, 'ashlar');
    // North wing 2F gallery arcade
    sculptHorseshoeArchOpening(g, bx, 48, 63, 10, 'z', C_Z0, -6, 1, 0xd9b070, 0xb84c2f, 0xf0e1be, 'ashlar');
    // Timber balustrade railing on 2F courtyard gallery
    g.box(bx - 10, 48, C_Z0, bx + 10, 50, C_Z0, acacia, 'timber');
    for (let rx = bx - 8; rx <= bx + 8; rx += 4) g.box(rx, 50, C_Z0, rx, 56, C_Z0, acacia, 'timber');
    g.box(bx - 10, 57, C_Z0, bx + 10, 58, C_Z0, 0x4c311b, 'timber');
  }
  for (const bz of [65, 93]) {
    // West wing inward arches
    sculptHorseshoeArchOpening(g, bz, 5, 25, 10, 'x', C_X0, -5, 1, 0xd9b070, 0xb84c2f, 0xf0e1be, 'ashlar');
    sculptShutteredWindow(g, bz, 49, C_X0, 'x', 1, 0x4d321c, 0x7a5130, 0x264873, 0xd8bd92);
    // East wing inward arches
    sculptHorseshoeArchOpening(g, bz, 5, 25, 10, 'x', C_X1, -1, 5, 0xd9b070, 0xb84c2f, 0xf0e1be, 'ashlar');
    sculptShutteredWindow(g, bz, 49, C_X1, 'x', -1, 0x4d321c, 0x7a5130, 0x264873, 0xd8bd92);
  }
  // Courtyard striped shade awning on West wing 1F
  for (let z = 54; z <= 104; z += 1) {
    for (let dx = 1; dx <= 12; dx += 1) {
      const t = dx / 12;
      const y = Math.round(41 - 4 * t - Math.sin(t * Math.PI) * 1.1);
      const stripe = (Math.floor((z - 54) / 3) & 1) === 0;
      g.set(C_X0 + dx, y, z, stripe ? 0xd48519 : 0x1f3666, 'fabric');
    }
  }
  for (const az of [55, 79, 103]) {
    g.box(C_X0 + 1, 36, az, C_X0 + 12, 36, az, 0x5c3c22, 'timber');
    g.box(C_X0 + 12, 5, az, C_X0 + 12, 37, az, 0x5c3c22, 'timber');
  }

  // Central courtyard dry closed-shell oasis star basin (turquoise glazed ceramic interior!)
  const fcx = CX;
  const fcz = 77;
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (r <= 11.2) {
        g.box(fcx + dx, 5, fcz + dz, fcx + dx, 6, fcz + dz, 0xcba87a, 'ashlar');
      }
      if (r >= 8.8 && r <= 11.2) {
        g.box(fcx + dx, 7, fcz + dz, fcx + dx, 11, fcz + dz, r > 10.2 ? 0xdcb989 : 0x1fa3a8, r > 10.2 ? 'ashlar' : 'glaze');
      } else if (r < 8.8) {
        g.set(fcx + dx, 6, fcz + dz, buildMosaicTileColor(fcx + dx, fcz + dz, 'basin'), 'glaze');
      }
    }
  }
  // Carved central dry fountain spout pedestal
  lathe(g, fcx, fcz, [[6, 3], [11, 2], [15, 3], [18, 1.5]], 0xdab98a, 'ashlar');
  g.ellipsoid(fcx, 19, fcz, 1.5, 1.5, 1.5, 0xcfa03b, 'brass');

  // 8. Upper Terrace Timber-Beam Shade Pergola & Domed Rooftop Corner Kiosk
  const px0 = 28;
  const px1 = 132;
  const pz0 = 21;
  const pz1 = 46;
  const pTop = 100;
  for (const x of [px0, 62, 96, px1]) {
    for (const z of [pz0, pz1]) {
      g.box(x - 1, 84, z - 1, x + 1, pTop, z + 1, acacia, 'timber');
      // Stone post bases
      g.box(x - 2, 84, z - 2, x + 2, 86, z + 2, sandAshlarXY, 'ashlar');
    }
  }
  // Longitudinal crossbeams overhanging 4 vox
  for (const z of [pz0, pz1]) {
    g.box(px0 - 4, pTop - 1, z - 1, px1 + 4, pTop + 1, z + 1, 0x52341d, 'timber');
  }
  // Exposed transverse rafters spaced cleanly
  for (let x = px0 - 2; x <= px1 + 2; x += 6) {
    g.box(x, pTop + 1, pz0 - 4, x + 1, pTop + 2, pz1 + 4, 0x734b2b, 'timber');
  }
  // Woven palm-frond thatch shade matting with sunlit louver slits!
  for (let x = px0 - 1; x <= px1 + 1; x += 1) {
    if ((x - px0) % 7 === 0) continue; // sunlit gap rhythm
    for (let z = pz0 - 2; z <= pz1 + 2; z += 1) {
      g.set(x, pTop + 3, z, ((x + z) & 2) ? 0xb88c4b : 0xa3783b, 'thatch');
    }
  }
  // Upper terrace tea carpet & silk cushions beneath pergola
  g.box(50, 84, 28, 78, 84, 40, 0x8f2930, 'silk');
  g.box(54, 84, 30, 74, 84, 38, 0xd89c2e, 'fabric');
  for (const cx2 of [54, 72]) {
    g.box(cx2, 85, 31, cx2 + 3, 87, 36, 0x1e4074, 'silk');
  }

  // Rooftop corner domed terracotta pavilion/kiosk (East North corner -> dynamic silhouette!)
  const kx = 160;
  const kz = 33;
  for (const [ox, oz] of [[-12, -10], [12, -10], [-12, 10], [12, 10]]) {
    g.box(kx + ox - 1, 84, kz + oz - 1, kx + ox + 1, 96, kz + oz + 1, sandAshlarXY, 'ashlar');
  }
  g.box(kx - 14, 95, kz - 12, kx + 14, 97, kz + 12, 0xb85e3d, 'tile');
  // Ribbed terracotta dome
  for (let dy = 0; dy <= 8; dy += 1) {
    const t = dy / 8;
    const rad = Math.max(1, Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 12));
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad && (d >= rad - 2.2 || dy === 8)) {
          const isGlazeBand = dy === 1 || dy === 2;
          g.set(kx + dx, 97 + dy, kz + dz, isGlazeBand ? 0x1ea1a6 : (dy & 1 ? 0xba603d : 0xa54f30), isGlazeBand ? 'glaze' : 'tile');
        }
      }
    }
  }
  lathe(g, kx, kz, [[104, 1.5], [106, 0.8], [107, 1.2], [108, 0.5]], 0xdca538, 'brass');

  // 9. Exterior Side & Rear Facade Richness (zero blank slabs!)
  // Rear (-Z) elevation: service postern door, blind horseshoe niches, buttresses, shuttered upper windows
  for (const bx of [32, 66, 134, 168]) {
    g.box(bx - 3, 5, Z0 - 3, bx + 3, 72, Z0 - 1, (x, y, z) => (y < 14 ? darkPlinth(x, y, z) : sandAshlarXY(x, y, z)), 'ashlar');
    // Taper step
    g.clearBox(bx - 3, 46, Z0 - 3, bx + 3, 72, Z0 - 2);
  }
  // Rear service postern doorway
  g.clearBox(126, 5, Z0 - 2, 144, 34, Z0 + 6);
  sculptHorseshoeArchOpening(g, 135, 5, 24, 9, 'z', Z0, -1, 5, 0xd8b174, 0xb84c2f, 0xeee0be, 'ashlar');
  g.box(128, 5, Z0 + 1, 142, 30, Z0 + 2, 0x5c3c22, 'timber');
  for (let y = 10; y <= 26; y += 8) g.box(128, y, Z0, 142, y, Z0, 0x2b2f36, 'iron');
  // Rear 2F shuttered windows
  for (const wx of [49, 86, 114, 151]) {
    sculptShutteredWindow(g, wx, 54, Z0, 'z', -1, 0x4d321c, 0x7a5130, 0x264873, 0xd8bd92);
  }
  // Rear lower blind niches with terracotta sills/hoods + service ladder & jars
  for (const nx of [49, 86, 114]) {
    g.box(nx - 6, 16, Z0, nx + 6, 36, Z0 + 1, mudXY, 'plaster');
    for (let x = nx - 5; x <= nx + 5; x += 1) {
      for (let y = 18; y <= 32; y += 1) {
        g.set(x, y, Z0 + 1, 0xc09562, 'ashlar');
      }
    }
    g.clearBox(nx - 4, 19, Z0, nx + 4, 31, Z0);
    g.box(nx - 6, 17, Z0 - 1, nx + 6, 18, Z0, sandAshlarXY, 'ashlar');
    g.box(nx - 6, 32, Z0 - 1, nx + 6, 33, Z0, terraTrim, 'tile');
  }
  // Wooden maintenance ladder & amphorae flanking rear service postern
  for (const lx of [152, 157]) strand(g, [[lx, 0, Z0 - 4], [lx, 38, Z0 - 1]], 0x5c3c22, 0, 'timber');
  for (let ly = 6; ly <= 34; ly += 6) {
    const lz = Math.round(Z0 - 4 + (ly / 38) * 3);
    g.box(152, ly, lz, 157, ly, lz, 0x734b2b, 'timber');
  }
  lathe(g, 118, Z0 - 5, [[0, 1.8], [4, 2.8], [8, 2.2], [10, 1.1]], 0xba5f3a, 'tile');
  for (const sx of [42, 99, 158]) {
    g.box(sx, 78, Z0 - 7, sx + 1, 79, Z0, 0x52341d, 'timber'); // rainwater scupper spout
  }

  // West (-X) & East (+X) exterior buttresses, windows, scuppers & West spice lean-to
  for (const [fx, sign] of [[X0, -1], [X1, 1]]) {
    for (const bz of [48, 78, 108]) {
      g.box(fx + (sign > 0 ? 1 : -3), 5, bz - 2, fx + (sign > 0 ? 3 : -1), 62, bz + 2, sandAshlarZY, 'ashlar');
    }
    for (const wz of [33, 63, 93]) {
      sculptShutteredWindow(g, wz, 51, fx, 'x', sign, 0x4d321c, 0x7a5130, 0x264873, 0xd8bd92);
    }
    for (const wz of [63, 93]) {
      sculptShutteredWindow(g, wz, 19, fx, 'x', sign, 0x4d321c, 0x7a5130, 0x8f3422, 0xd8bd92);
    }
    // South wing side elevation shuttered lancet + glazed turquoise medallion
    sculptShutteredWindow(g, 123, 19, fx, 'x', sign, 0x4d321c, 0x7a5130, 0x264873, 0xd8bd92);
    g.box(fx + (sign > 0 ? 1 : -1), 40, 121, fx + (sign > 0 ? 1 : -1), 44, 125, 0x1ea1a6, 'glaze');
    g.set(fx + (sign > 0 ? 1 : -1), 42, 123, 0xe8b23c, 'brass');
    for (const sz of [58, 98]) {
      g.box(fx + (sign > 0 ? 1 : -6), 67, sz, fx + (sign > 0 ? 6 : -1), 68, sz + 1, 0x52341d, 'timber');
    }
  }
  // West exterior lean-to spice stall & amphora goods
  for (let x = 9; x <= 17; x += 1) {
    const t = (17 - x) / 8;
    const y = Math.round(39 - 4 * t);
    for (let z = 68; z <= 104; z += 1) {
      const stripe = (Math.floor((z - 68) / 3) & 1) === 0;
      g.set(x, y, z, stripe ? 0xd48519 : 0x1f3666, 'fabric');
    }
  }
  for (const pz of [70, 102]) {
    g.box(10, 0, pz, 11, 35, pz + 1, 0x5c3c22, 'timber');
  }
  g.box(10, 0, 68, 17, 1, 104, courtPaving, 'stone');
  // Burlap grain/spice sacks & terracotta jars under stall
  g.ellipsoid(14, 4, 78, 3, 3.2, 3, 0xb89668, 'fabric');
  g.ellipsoid(14, 4, 86, 2.8, 2.8, 2.8, 0xc97e2a, 'fabric');
  lathe(g, 14, 95, [[2, 1.8], [5, 3], [9, 2.6], [11, 1.2], [12, 1.8]], 0xb85e3a, 'tile');

  // 10. Hero Stone Camel-Watering Trough beside Gate (DRY hollow shell + shimmering azure glaze!)
  const tx0 = 132;
  const tx1 = 162;
  const tz0 = 143;
  const tz1 = 154;
  // Stepped dressed-stone trough exterior
  g.box(tx0, 3, tz0, tx1, 10, tz1, sandAshlarXY, 'ashlar');
  g.box(tx0 - 1, 10, tz0 - 1, tx1 + 1, 11, tz1 + 1, 0xdfbf8e, 'ashlar');
  // Hollow dry basin cavity
  g.clearBox(tx0 + 3, 6, tz0 + 3, tx1 - 3, 12, tz1 - 3);
  // Shimmering azure-turquoise glazed mosaic tile floor lining (raised for eye-level readability, zero static water!)
  for (let z = tz0 + 3; z <= tz1 - 3; z += 1) {
    for (let x = tx0 + 3; x <= tx1 - 3; x += 1) {
      g.box(x, 4, z, x, 7, z, buildMosaicTileColor(x, z, 'basin'), 'glaze');
    }
  }
  for (let y = 7; y <= 9; y += 1) {
    for (let x = tx0 + 3; x <= tx1 - 3; x += 1) {
      g.set(x, y, tz0 + 3, 0x28b8d4, 'glaze');
      g.set(x, y, tz1 - 3, 0x28b8d4, 'glaze');
    }
  }
  // Carved sandstone water-spout pillar + burnished brass lion-spout nozzle
  g.box(128, 3, 146, 132, 18, 151, sandAshlarXY, 'ashlar');
  g.box(127, 18, 145, 133, 19, 152, terraTrim, 'tile');
  g.box(130, 14, 148, 138, 15, 149, 0xd4a038, 'brass');
  g.set(138, 13, 148, 0xe8b540, 'brass');
  g.set(138, 13, 149, 0xe8b540, 'brass');
  // Hitching post & coiled tanned-leather camel tether beside trough
  g.box(164, 3, 147, 165, 17, 148, 0x5c3c22, 'timber');
  g.ellipsoid(164.5, 18, 147.5, 1.3, 1.1, 1.3, 0xd09d36, 'brass');
  strand(g, [[164, 12, 149], [163, 7, 150], [164, 4, 151], [166, 3, 151]], 0x7c4a26, 0, 'fur');
  // Leather saddle pack resting against trough end
  g.box(127, 3, 152, 131, 8, 155, 0x6e3d20, 'fur');
  g.box(128, 4, 155, 130, 6, 155, 0xd29c34, 'brass');

  // 11. Left Forecourt Balance: Glazed Oasis Planter, Dwarf Date Palm & Amphora Cluster
  g.box(36, 2, 144, 48, 10, 154, 0x1b4776, 'glaze');
  g.box(35, 9, 143, 49, 11, 155, 0xd8a136, 'glaze');
  g.box(38, 10, 146, 46, 10, 152, 0x7a5b3c, 'sand');
  sculptDatePalm(g, 42, 10, 149, 29);

  // Stacked terracotta amphorae flanking gate & planter
  lathe(g, 54, 148, [[2, 2], [5, 3.6], [10, 3.2], [13, 1.5], [14, 2.2]], 0xba5f3a, 'tile');
  lathe(g, 58, 144, [[2, 1.5], [4, 2.4], [7, 2.0], [9, 1.0], [10, 1.4]], 0xc87444, 'tile');
  lathe(g, 32, 148, [[2, 1.8], [5, 2.8], [8, 2.4], [10, 1.2]], 0x2299a3, 'glaze');

  // 12. Smooth wind-blown sand drifts hugging plinth corners (zero isolated confetti dots)
  const driftAnchors = [
    { cx: X0 - 3, cz: Z1 + 2, rx: 10, rz: 8, h: 3 },
    { cx: X1 + 3, cz: Z1 + 2, rx: 9, rz: 7, h: 3 },
    { cx: X0 - 3, cz: Z0 - 2, rx: 9, rz: 8, h: 2 },
    { cx: X1 + 3, cz: Z0 - 2, rx: 9, rz: 7, h: 2 },
  ];
  for (const dr of driftAnchors) {
    for (let dz = -dr.rz; dz <= dr.rz; dz += 1) {
      for (let dx = -dr.rx; dx <= dr.rx; dx += 1) {
        const d = Math.hypot(dx / dr.rx, dz / dr.rz);
        if (d > 1.0) continue;
        const h = Math.floor((1.0 - d) * dr.h);
        for (let y = 0; y <= h; y += 1) {
          if (!g.get(dr.cx + dx, y, dr.cz + dz)) {
            g.set(dr.cx + dx, y, dr.cz + dz, y === h ? 0xdfb982 : 0xcfa96c, 'sand');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    atomicSpec,
    voxelGrid: g,
    fluidContainers,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.object3D.userData.fluidContainers = fluidContainers;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  frontageSpec,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
  buildAtomicBuffers,
});
