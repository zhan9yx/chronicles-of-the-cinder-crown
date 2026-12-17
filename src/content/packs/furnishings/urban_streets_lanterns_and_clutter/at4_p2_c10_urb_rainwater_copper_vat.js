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
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  bluestone: paint('ashlar', 0x626a73),
  bluestoneDark: paint('ashlar', 0x484f57),
  bluestoneLight: paint('ashlar', 0x7b848e),
  copperRed: paint('metal', 0xb85e36),
  copperWarm: paint('metal', 0xcf7244),
  copperDark: paint('metal', 0x7d3b20),
  copperPatina: paint('metal', 0x4c8778),
  bronzeDeep: paint('metal', 0x755329),
  brass: paint('metal', 0xdba83e),
  brassDark: paint('metal', 0x946b20),
  forgedIron: paint('metal', 0x2f2a27),
  plaqueGlyph: paint('metal', 0xe8c774),
});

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
    min: Object.freeze({ x: wx(4), y: 0, z: wz(7) }),
    max: Object.freeze({ x: wx(60), y: wy(52), z: wz(62) }),
  }),
  lore: '市井檐下安放的三条石垫墩厚壁红铜铆接集雨大缸，双道青铜箍圈与锻铁提耳环坚固耐用，前设黄铜放水龙头与太平储水铭牌，缸口配半月铜滤网拦叶，平日积蓄雨水兼作街坊防火储水。',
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
    contact: [0, 0, round4(wz(7) - 0.24)],
    approach: [0, 0, round4(wz(7) - 0.58)],
    exit: [0, 0, round4(wz(7) - 0.58)],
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
  surfaceTopY: wy(52),
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'strainer_rim_rect',
      x: 0,
      y: wy(52),
      z: wz(CZ - 9),
      hx: round4(10 * VS),
      hz: round4(6 * VS),
    }),
    Object.freeze({
      id: 'spigot_floor_pad_rect',
      x: 0,
      y: 0,
      z: wz(CZ + 28),
      hx: round4(8 * VS),
      hz: round4(8 * VS),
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
      pivot: Object.freeze([0, wy(16), wz(CZ + 27)]),
      note: '静态单网格宿主，龙头阀柄旋转参数供后续多部件拆分参考。',
    }),
    Object.freeze({
      id: 'leaf_strainer_half_lid',
      label: '半月形可滤叶铜滤网盖',
      kind: 'hinge_reference',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([0, wy(51), wz(CZ - 21)]),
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
      at: Object.freeze([0, wy(52), wz(CZ - 9)]),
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
      at: Object.freeze([0, 0, wz(CZ + 28)]),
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
      at: Object.freeze([0, wy(28), wz(CZ + 25)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

/**
 * Computes outer radius of the wide-bellied copper vat at voxel height y.
 */
function vatOuterRadius(y) {
  const profile = [
    [7, 15.5],
    [13, 20.0],
    [20, 23.5],
    [30, 24.6],
    [39, 23.8],
    [47, 21.4],
    [49, 23.0],
    [51, 22.4],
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
 * Stamps a horizontal bronze reinforcing hoop with evenly spaced raised copper rivets.
 */
function stampBronzeHoop(g, y0, y1, rExtra) {
  for (let y = y0; y <= y1; y++) {
    const rOuter = vatOuterRadius(y) + rExtra;
    const rInner = vatOuterRadius(y) - 0.5;
    const rc = Math.ceil(rOuter);
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rOuter && d >= rInner) {
          g.set(CX + dx, y, CZ + dz, P.bronzeDeep, 'forged_metal');
        }
      }
    }
  }
  // 12 evenly spaced raised copper rivets around the band midline
  const yMid = Math.round((y0 + y1) / 2);
  const rRivet = vatOuterRadius(yMid) + rExtra + 0.5;
  for (let k = 0; k < 12; k++) {
    const ang = (k * Math.PI * 2) / 12;
    const rx = CX + Math.round(Math.cos(ang) * rRivet);
    const rz = CZ + Math.round(Math.sin(ang) * rRivet);
    g.box(rx, yMid, rz, rx + 1, yMid + 1, rz + 1, P.brass, 'forged_metal');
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
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Three cut bluestone cradle blocks grounded flush on Y = 0 (y=0..8)
  for (const angDeg of [30, 150, 270]) {
    const rad = (angDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const perpX = -sinA;
    const perpZ = cosA;

    for (let along = 6; along <= 23; along++) {
      for (let across = -5; across <= 5; across++) {
        const vx = Math.round(CX + cosA * along + perpX * across);
        const vz = Math.round(CZ + sinA * along + perpZ * across);
        const isEdge = Math.abs(across) >= 4 || along <= 7 || along >= 22;
        const maxH = along > 19 ? 7 : along < 10 ? 7 : 8;
        for (let y = 0; y < maxH; y++) {
          if (y >= maxH - 2 && isEdge) continue;
          const mat =
            y === 0
              ? P.bluestoneDark
              : y >= maxH - 2
                ? P.bluestoneLight
                : P.bluestone;
          g.set(vx, y, vz, mat);
        }
      }
    }
  }

  // 2. Thick-walled hammered red-copper wide-belly vat (y=7..51)
  for (let y = 7; y <= 51; y++) {
    const rOut = vatOuterRadius(y);
    const rIn = y <= 10 ? 0 : Math.max(0, rOut - 2.9);
    const rc = Math.ceil(rOut);
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.2) continue;
        if (rIn > 0 && d < rIn) continue;

        const isInterior = rIn > 0 && d < rIn + 0.9;
        const isPatinaBand =
          y >= 47 ||
          y <= 11 ||
          (y >= 39 && y <= 41) ||
          (y >= 22 && y <= 24);

        let mat = P.copperRed;
        if (isInterior) {
          mat = y >= 42 ? P.copperPatina : P.copperDark;
        } else if (isPatinaBand) {
          mat = P.copperPatina;
        } else if (y >= 28 && y <= 32) {
          mat = P.copperWarm;
        }
        g.set(CX + dx, y, CZ + dz, mat, 'forged_metal');
      }
    }
  }

  // Explicitly clear interior cavity with g.clear(...) to guarantee a 100% hollow empty vat
  for (let y = 11; y <= 51; y++) {
    const rHollow = vatOuterRadius(y) - 3.2;
    const rc = Math.floor(rHollow);
    for (let dz = -rc; dz <= rc; dz++) {
      for (let dx = -rc; dx <= rc; dx++) {
        if (Math.hypot(dx, dz) < rHollow) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Rear vertical brazed copper seam strip with rivets (-Z)
  for (let y = 12; y <= 46; y++) {
    const rSeam = Math.round(vatOuterRadius(y));
    g.box(CX - 1, y, CZ - rSeam - 1, CX + 1, y + 1, CZ - rSeam + 1, P.bronzeDeep, 'forged_metal');
    if (y % 5 === 0) {
      g.set(CX, y, CZ - rSeam - 1, P.brass, 'forged_metal');
    }
  }

  // 3. Twin riveted bronze reinforcing hoops
  stampBronzeHoop(g, 18, 20, 1.0);
  stampBronzeHoop(g, 36, 38, 1.0);

  // 4. Twin forged-iron side carrying lug rings (-X and +X)
  for (const side of [-1, 1]) {
    const lugX = CX + side * 25;
    g.box(
      side > 0 ? lugX - 1 : lugX - 2,
      30,
      CZ - 3,
      side > 0 ? lugX + 2 : lugX + 1,
      37,
      CZ + 3,
      P.bronzeDeep,
      'forged_metal'
    );
    g.box(
      side > 0 ? lugX + 1 : lugX - 3,
      32,
      CZ - 2,
      side > 0 ? lugX + 3 : lugX - 1,
      35,
      CZ + 2,
      P.brass,
      'forged_metal'
    );
    // Hanging forged-iron carrying ring loop (hollow center)
    const ringX = CX + side * 27;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dy, dz);
        if (d <= 4.3 && d >= 2.3) {
          g.box(ringX, 28 + dy, CZ + dz, ringX + 1, 29 + dy, CZ + dz + 1, P.forgedIron, 'forged_metal');
        }
      }
    }
  }

  // 5. Lower front brass drain spigot with cross-bar T-handle valve (+Z, y=12..18)
  g.box(CX - 2, 12, CZ + 19, CX + 3, 17, CZ + 22, P.bronzeDeep, 'forged_metal');
  g.box(CX - 1, 13, CZ + 21, CX + 2, 16, CZ + 29, P.brass, 'forged_metal');
  g.box(CX - 1, 11, CZ + 27, CX + 2, 14, CZ + 30, P.brassDark, 'forged_metal');
  g.clear(CX, 11, CZ + 28);
  g.box(CX, 16, CZ + 26, CX + 1, 19, CZ + 27, P.brassDark, 'forged_metal');
  g.box(CX - 2, 18, CZ + 26, CX + 3, 19, CZ + 27, P.brass, 'forged_metal');

  // 6. Upper side brass overflow spout (+X/+Z shoulder at y=44..47)
  for (let step = 0; step <= 6; step++) {
    const ox = CX + Math.round((17 + step) * 0.707);
    const oz = CZ + Math.round((17 + step) * 0.707);
    g.box(ox - 1, 44, oz - 1, ox + 2, 47, oz + 2, P.brassDark, 'forged_metal');
    if (step <= 4) {
      g.clear(ox, 45, oz);
    }
  }
  g.box(CX + 16, 42, CZ + 16, CX + 19, 45, CZ + 19, P.brass, 'forged_metal');

  // 7. Front cast-bronze municipal fire-ward plaque (+Z belly between hoops, y=24..32)
  for (let dx = -6; dx <= 6; dx++) {
    for (let y = 24; y <= 32; y++) {
      const rBelly = vatOuterRadius(y);
      const zSurf = CZ + Math.round(Math.sqrt(Math.max(1, rBelly * rBelly - dx * dx)));
      const isBorder = Math.abs(dx) === 6 || y === 24 || y === 32;
      const isGlyph =
        !isBorder &&
        ((y === 29 && Math.abs(dx) <= 4 && Math.abs(dx) % 2 === 1) ||
          (y === 27 && Math.abs(dx) <= 4 && dx % 2 === 0));
      const mat = isBorder ? P.brass : isGlyph ? P.plaqueGlyph : P.bronzeDeep;
      g.set(CX + dx, y, zSurf + 1, mat, 'forged_metal');
    }
  }

  // 8. Top rear half-moon copper leaf-strainer mesh frame (y=50..52, dz <= 0)
  for (let dz = -22; dz <= 1; dz++) {
    for (let dx = -22; dx <= 22; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 22.4) continue;
      const isRim = d >= 19.6;
      const isCrossbar = dz >= -2 && dz <= 1 && d <= 22.2;
      const isMeshWire =
        dz < -2 && d < 19.6 && (Math.abs(dx) % 4 === 0 || Math.abs(dz) % 4 === 0);

      if (isRim || isCrossbar) {
        g.set(CX + dx, 50, CZ + dz, P.bronzeDeep, 'forged_metal');
        g.set(CX + dx, 51, CZ + dz, P.brassDark, 'forged_metal');
        if (isCrossbar && Math.abs(dx) <= 17) {
          g.set(CX + dx, 52, CZ + dz, P.brass, 'forged_metal');
        }
      } else if (isMeshWire) {
        g.set(CX + dx, 51, CZ + dz, P.copperWarm, 'forged_metal');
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
