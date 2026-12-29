/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_rainwater_copper_vat.js
 * Phase 2 Atomic Voxel Mastercraft Host — Eaves Rainwater Copper Vat (`c10_urb_rainwater_copper_vat`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Three dressed bluestone cradle plinth blocks grounded flush on Y = 0 with underside airflow gaps.
 *   - Thick-walled hammered red-copper wide-belly vat with natural verdigris patina bands and a truly hollow
 *     interior cavity carved via `g.clear(...)` (zero baked water voxels, zero water dippers, bowls, or buckets).
 *   - Twin riveted bronze reinforcing hoops, twin forged-iron side carrying lug rings, front lower brass drain
 *     spigot with T-handle valve, upper side brass overflow spout, and front cast-bronze fire-ward plaque.
 *   - Rear half-moon riveted bronze leaf-strainer mesh frame with open air gaps and flat cross-bar resting lip.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_rainwater_copper_vat';

const VS = 0.021;
const SX = 64;
const SY = 58;
const SZ = 64;
const CX = SX / 2;
const CZ = 30;
const PIVOT_Z = 33.5;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - PIVOT_Z) * VS);

const P = Object.freeze({
  bluestone: paint('ashlar', 0x6f7b87),
  bluestoneDark: paint('ashlar', 0x525c66),
  bluestoneLight: paint('ashlar', 0x8b97a3),
  copperRed: paint('metal', 0xc26234),
  copperWarm: paint('metal', 0xdc7f4a),
  copperDark: paint('metal', 0x8f4322),
  copperPatina: paint('metal', 0x4f9482),
  bronzeDeep: paint('metal', 0x825b2c),
  bronzeMid: paint('metal', 0x9e7138),
  brass: paint('metal', 0xe2b144),
  brassDark: paint('metal', 0xa87a24),
  forgedIron: paint('metal', 0x444952),
  plaqueGlyph: paint('metal', 0xf0d27d),
});

function put(g, x, y, z, colorFn, matKey = 1) {
  g.set(x, y, z, colorFn(x, y, z), matKey);
}

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const spec = Object.freeze({
  id: entryId,
  name: '集雨铜大缸',
  nameEn: 'Eaves Rainwater Copper Vat',
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'rainwater_copper_vat',
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  defaultPolityId: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 1,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(4), y: 0, z: wz(4) }),
    max: Object.freeze({ x: wx(60), y: wy(55), z: wz(62) }),
  }),
  lore: '市井檐下安放的四足青石铜托厚壁红铜铆接集雨大缸，双道青铜箍圈与锻铁提耳环坚固耐用，前设黄铜放水龙头、接水青石垫台与太平储水铭牌，缸口配半月铜滤网拦叶，平日积蓄雨水兼作街坊防火储水。',
  tags: Object.freeze([
    'furnishing',
    'urban',
    'copper_vat',
    'rainwater',
    'fire_safety',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(62) + 0.22);
const FRONT_APP_Z = round4(wz(62) + 0.58);
const SIDE_X = round4(wx(60) + 0.24);
const SIDE_APP_X = round4(wx(60) + 0.58);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_spigot_front',
    actionId: 'draw_firebucket_water',
    role: 'utility',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_basin_access',
    actionId: 'store_or_draw_rainwater',
    role: 'storage',
    contact: [SIDE_X, 0, 0],
    approach: [SIDE_APP_X, 0, 0],
    exit: [SIDE_APP_X, 0, 0],
    yawRad: -Math.PI / 2,
  }),
  makeSocket({
    id: 'socket_rim_rest',
    actionId: 'place_water_utensil',
    role: 'surface',
    contact: [0, 0, round4(wz(4) - 0.24)],
    approach: [0, 0, round4(wz(4) - 0.58)],
    exit: [0, 0, round4(wz(4) - 0.58)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_plaque_read',
    actionId: 'read_fire_ward_plaque',
    role: 'text',
    contact: [0, 0, round4(FRONT_Z + 0.1)],
    approach: [0, 0, round4(FRONT_APP_Z + 0.1)],
    exit: [0, 0, round4(FRONT_APP_Z + 0.1)],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  supportsClutter: true,
  surfaceTopY: wy(55),
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'strainer_rim_rect',
      x: 0,
      y: wy(55),
      z: wz(CZ - 9),
      hx: round4(10 * VS),
      hz: round4(6 * VS),
    }),
    Object.freeze({
      id: 'spigot_floor_pad_rect',
      x: 0,
      y: wy(2),
      z: wz(56),
      hx: round4(8 * VS),
      hz: round4(7 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'rainwater_vat',
    slots: 10,
    capacityLiters: 420,
    waterproof: true,
    acceptsTags: Object.freeze([
      'rainwater',
      'clean_water',
      'fire_water',
      'water_ration',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'brass_spigot_valve',
      label: '下沿黄铜放水阀柄',
      kind: 'pivot_reference',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([0, wy(19), wz(CZ + 26)]),
      note: '静态单网格宿主，龙头阀柄旋转参数供后续多部件拆分参考。',
    }),
    Object.freeze({
      id: 'leaf_strainer_half_lid',
      label: '半月形可滤叶铜滤网盖',
      kind: 'hinge_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(53), wz(CZ - 21)]),
      note: '静态单网格宿主，顶部铜滤网翻启参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['brass_spigot_valve', 'leaf_strainer_half_lid']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 0,
    storageSlotCapacity: 10,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rainwater_draw_station',
      kind: 'station',
      domain: 'water',
      socket: 'socket_spigot_front',
      at: Object.freeze([0, 0, FRONT_Z]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'rainwater_basin_storage',
      kind: 'storage',
      socket: 'socket_basin_access',
      at: Object.freeze([0, wy(38), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 10,
      accepts: Object.freeze([
        'rainwater',
        'clean_water',
        'fire_water',
        'water_ration',
      ]),
    }),
    Object.freeze({
      id: 'strainer_rim_surface',
      kind: 'surface',
      socket: 'socket_rim_rest',
      at: Object.freeze([0, wy(55), wz(CZ - 9)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'water_dipper',
        'ladle',
        'wooden_bucket',
        'ceramic_bowl',
        'cloth_rag',
      ]),
      clearanceM: Object.freeze([0.46, 0.36, 0.28]),
    }),
    Object.freeze({
      id: 'spigot_bucket_surface',
      kind: 'surface',
      socket: 'socket_spigot_front',
      at: Object.freeze([0, wy(2), wz(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'wooden_bucket',
        'water_jug',
        'ceramic_bowl',
        'copper_pail',
      ]),
      clearanceM: Object.freeze([0.34, 0.26, 0.34]),
    }),
    Object.freeze({
      id: 'fire_ward_plaque_text',
      kind: 'text',
      socket: 'socket_plaque_read',
      at: Object.freeze([0, wy(30), wz(CZ + 25)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

/**
 * Computes outer radius of the wide-bellied copper vat at voxel height y.
 */
function vatOuterRadius(y) {
  const profile = [
    [9, 15.5],
    [15, 20.0],
    [22, 23.5],
    [32, 24.6],
    [41, 23.8],
    [49, 21.4],
    [51, 23.2],
    [53, 22.6],
  ];
  for (let i = 1; i < profile.length; i++) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    if (y >= y0 && y <= y1) {
      return r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
    }
  }
  return 21;
}

/**
 * Stamps a horizontal bronze reinforcing hoop with evenly spaced raised brass rivets.
 */
function stampBronzeHoop(g, y0, y1, rExtra, isLod1) {
  for (let y = y0; y <= y1; y++) {
    const rOuter = vatOuterRadius(y) + rExtra;
    const rInner = vatOuterRadius(y) - 0.8;
    const rc = Math.ceil(rOuter);
    const mat = y === y0 || y === y1 ? P.bronzeDeep : P.bronzeMid;
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rOuter && d >= rInner) {
          put(g, CX + dx, y, CZ + dz, mat, 'brass');
        }
      }
    }
  }
  // 12 evenly spaced raised brass rivets around the band midline
  const yMid = Math.round((y0 + y1) / 2);
  const rRivet = vatOuterRadius(yMid) + rExtra + 0.4;
  const rivetCount = isLod1 ? 8 : 12;
  for (let k = 0; k < rivetCount; k++) {
    const ang = (k * Math.PI * 2) / rivetCount;
    const rx = CX + Math.round(Math.cos(ang) * rRivet);
    const rz = CZ + Math.round(Math.sin(ang) * rRivet);
    g.box(rx, yMid - 1, rz, rx + 1, yMid, rz + 1, P.brass, 'brass');
  }
}

/**
 * Aligns all buffer vertex Y coordinates and bounding boxes so the bottom sits flush on Y = 0.
 */
function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return handle;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos || !pos.length) continue;
    for (let k = 1; k < pos.length; k += 3) {
      if (pos[k] < minY) minY = pos[k];
    }
  }
  if (!Number.isFinite(minY)) return handle;

  const shift = -minY;
  if (Math.abs(shift) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (pos && pos.length) {
        for (let k = 1; k < pos.length; k += 3) {
          pos[k] += shift;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D?.bounds?.min &&
      handle.object3D?.bounds?.max &&
      handle.object3D.bounds !== handle.bounds
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };
  const g = grid(SX, SY, SZ, VS);

  // 1. Four symmetric bluestone-and-bronze cradle claw feet at 45/135/225/315 deg (y=0..11)
  // Inverse-transformed using abs(dx), abs(dz) so all four feet are watertight and identical.
  for (let dz = -24; dz <= 24; dz++) {
    for (let dx = -24; dx <= 24; dx++) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const along = (adx + adz) * Math.SQRT1_2;
      const across = Math.abs(adx - adz) * Math.SQRT1_2;
      if (along < 11.0 || along > 24.5 || across > 4.6) continue;
      const vx = CX + dx;
      const vz = CZ + dz;
      for (let y = 0; y <= 11; y++) {
        if (y <= 1) {
          put(g, vx, y, vz, P.bluestoneDark, 'ashlar');
        } else if (y <= 3) {
          if (across <= 4.1 && along >= 11.5 && along <= 23.4) {
            put(g, vx, y, vz, P.bluestone, 'ashlar');
          }
        } else if (y <= 5) {
          if (across <= 3.5 && along >= 12.0 && along <= 22.0) {
            put(g, vx, y, vz, P.bluestoneLight, 'ashlar');
          }
        } else {
          // Cast-bronze stepped claw saddle gripping the lower vat belly
          const clawSpan = 3.2 - (y - 6) * 0.22;
          const clawOut = 20.6 - (y - 6) * 0.5;
          if (across <= clawSpan && along >= 11.5 && along <= clawOut) {
            const isToeTip = y <= 8 && along >= clawOut - 1.8;
            put(g, vx, y, vz, isToeTip ? P.bronzeMid : P.bronzeDeep, 'brass');
          }
        }
      }
    }
  }

  // 1b. Independent dressed bluestone bucket drip pad centered under the front spigot (y=0..2)
  g.box(CX - 8, 0, 50, CX + 8, 0, 62, P.bluestoneDark, 'ashlar');
  g.box(CX - 8, 1, 50, CX + 8, 1, 62, P.bluestone, 'ashlar');
  g.box(CX - 7, 2, 51, CX + 7, 2, 61, P.bluestoneLight, 'ashlar');
  g.clearBox(CX - 5, 2, 53, CX + 5, 2, 59);
  if (!isLod1) {
    // Subtle dark recessed drain-ring groove inside the drip pad
    for (let x = CX - 4; x <= CX + 4; x++) {
      put(g, x, 1, 56, P.bluestoneDark, 'ashlar');
    }
    for (let z = 54; z <= 58; z++) {
      put(g, CX, 1, z, P.bluestoneDark, 'ashlar');
    }
  }

  // 2. Thick-walled hammered warm red-copper wide-belly vat (y=9..53)
  // Assigned canonical brass (copper/bronze) and glaze (verdigris patina) material keys.
  for (let y = 9; y <= 53; y++) {
    const rOut = vatOuterRadius(y);
    const rIn = y <= 12 ? 0 : Math.max(0, rOut - 3.3);
    const rc = Math.ceil(rOut);
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.15) continue;
        if (rIn > 0 && d < rIn) continue;

        const isInterior = rIn > 0 && d < rIn + 1.0;
        const isRimLip = y >= 50 && d >= rOut - 1.6;
        const isPatinaBand =
          isRimLip ||
          (y >= 46 && y <= 49) ||
          (y >= 34 && y <= 36) ||
          (y >= 9 && y <= 11);

        let mat = P.copperRed;
        let matKey = 'brass';
        if (isInterior) {
          if (y >= 45) {
            mat = P.copperPatina;
            matKey = 'glaze';
          } else {
            mat = P.copperDark;
            matKey = 'brass';
          }
        } else if (isPatinaBand) {
          if (y >= 51) {
            mat = P.copperWarm;
            matKey = 'brass';
          } else {
            mat = P.copperPatina;
            matKey = 'glaze';
          }
        } else if (y >= 26 && y <= 33) {
          mat = P.copperWarm;
          matKey = 'brass';
        } else if (y >= 12 && y <= 15) {
          mat = P.copperDark;
          matKey = 'brass';
        }
        put(g, CX + dx, y, CZ + dz, mat, matKey);
      }
    }
  }

  // Explicitly clear interior cavity with g.clear(...) to guarantee a 100% hollow empty vat
  for (let y = 13; y <= 53; y++) {
    const rHollow = vatOuterRadius(y) - 3.5;
    const rc = Math.floor(rHollow);
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        if (Math.hypot(dx, dz) < rHollow) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Rear vertical brazed copper seam strip with brass rivets (-Z)
  for (let y = 14; y <= 48; y++) {
    const rSeam = Math.round(vatOuterRadius(y));
    g.box(CX - 1, y, CZ - rSeam - 1, CX + 1, y + 1, CZ - rSeam, P.bronzeDeep, 'brass');
    if (y % 4 === 0) {
      g.box(CX, y, CZ - rSeam - 1, CX, y, CZ - rSeam - 1, P.brass, 'brass');
    }
  }

  // 3. Twin riveted cast-bronze reinforcing hoops (4 voxels tall for clean LOD1 parity)
  stampBronzeHoop(g, 19, 22, 1.1, isLod1);
  stampBronzeHoop(g, 37, 40, 1.1, isLod1);

  // 4. Twin symmetric bronze-mounted dark-iron side carrying lug rings (-X and +X)
  for (const side of [-1, 1]) {
    const lugX0 = side > 0 ? CX + 24 : CX - 26;
    const lugX1 = side > 0 ? CX + 26 : CX - 24;
    g.box(lugX0, 31, CZ - 3, lugX1, 38, CZ + 3, P.bronzeDeep, 'brass');
    const pinX0 = side > 0 ? CX + 26 : CX - 28;
    const pinX1 = side > 0 ? CX + 28 : CX - 26;
    g.box(pinX0, 33, CZ - 2, pinX1, 36, CZ + 2, P.brass, 'brass');
    // Hanging carrying ring loop (2 voxels thick for crisp LOD1 silhouette, hollow center)
    const ringX0 = side > 0 ? CX + 27 : CX - 28;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dy, dz);
        if (d <= 4.3 && d >= 2.2) {
          g.box(ringX0, 29 + dy, CZ + dz, ringX0 + 1, 30 + dy, CZ + dz + 1, P.forgedIron, 'forged_metal');
        }
      }
    }
  }

  // 5. Elevated front brass drain spigot with cross-bar T-handle valve (+Z, y=14..22)
  g.box(CX - 2, 16, CZ + 20, CX + 2, 21, CZ + 23, P.bronzeDeep, 'brass');
  g.box(CX - 1, 17, CZ + 22, CX + 1, 20, CZ + 28, P.brass, 'brass');
  g.box(CX - 1, 14, CZ + 26, CX + 1, 18, CZ + 28, P.brassDark, 'brass');
  g.clear(CX, 14, CZ + 27);
  g.box(CX, 20, CZ + 25, CX, 22, CZ + 26, P.brassDark, 'brass');
  g.box(CX - 3, 22, CZ + 25, CX + 3, 22, CZ + 26, P.brass, 'brass');

  // 6. Upper side brass overflow spout (+X/+Z shoulder at y=45..48)
  for (let step = 0; step <= 6; step++) {
    const ox = CX + Math.round((17 + step) * 0.707);
    const oz = CZ + Math.round((17 + step) * 0.707);
    g.box(ox - 1, 45, oz - 1, ox + 1, 48, oz + 1, P.brassDark, 'brass');
    if (step <= 4) {
      g.clear(ox, 46, oz);
    }
  }
  g.box(CX + 16, 43, CZ + 16, CX + 18, 46, CZ + 18, P.brass, 'brass');

  // 7. Front cast-bronze municipal fire-ward plaque (+Z belly between hoops, y=26..34)
  for (let dx = -6; dx <= 6; dx++) {
    for (let y = 26; y <= 34; y++) {
      const rBelly = vatOuterRadius(y);
      const zSurf = CZ + Math.round(Math.sqrt(Math.max(1, rBelly * rBelly - dx * dx)));
      const isBorder = Math.abs(dx) === 6 || y === 26 || y === 34;
      const isGlyph =
        !isBorder &&
        !isLod1 &&
        ((y === 31 && Math.abs(dx) <= 4 && Math.abs(dx) % 2 === 1) ||
          (y === 29 && Math.abs(dx) <= 4 && dx % 2 === 0));
      const mat = isBorder ? P.brass : isGlyph ? P.plaqueGlyph : P.bronzeDeep;
      put(g, CX + dx, y, zSurf, mat, 'brass');
      put(g, CX + dx, y, zSurf + 1, mat, 'brass');
    }
  }

  // 8. Top rear half-moon copper leaf-strainer mesh frame (y=52..54, dz <= 0)
  for (let dz = -22; dz <= 1; dz++) {
    for (let dx = -22; dx <= 22; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 22.6) continue;
      const isRim = d >= 19.6;
      const isCrossbar = dz >= -2 && dz <= 1 && d <= 22.4;
      const isMeshWire =
        !isLod1 && dz < -2 && d < 19.6 && (Math.abs(dx) % 4 === 0 || Math.abs(dz) % 4 === 0);

      if (isRim || isCrossbar) {
        put(g, CX + dx, 52, CZ + dz, P.bronzeDeep, 'brass');
        put(g, CX + dx, 53, CZ + dz, P.brassDark, 'brass');
        if (isCrossbar && Math.abs(dx) <= 17) {
          put(g, CX + dx, 54, CZ + dz, P.brass, 'brass');
        }
      } else if (isMeshWire) {
        put(g, CX + dx, 53, CZ + dz, P.copperWarm, 'brass');
      }
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  return handle;
}




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'stone') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.15 && v >= 0.26 && v <= 0.72),
        __w25bRule('forged_metal', (r,g,b,h,s,v) => v < 0.26 && s < 0.28),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 15 && h <= 56 && s > 0.30),
        __w25bRule('glaze', (r,g,b,h,s,v) => h >= 130 && h <= 195 && s > 0.20),
      ]; rules.fallback = 'iron'; return rules;
    })();
