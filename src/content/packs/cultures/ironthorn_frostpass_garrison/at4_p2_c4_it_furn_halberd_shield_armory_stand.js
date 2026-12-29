/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/at4_p2_c4_it_furn_halberd_shield_armory_stand.js
 * Phase 2 Atomic Voxel Mastercraft Host — Ironthorn Halberd & Shield Armory Stand (`c4_it_furn_halberd_shield_armory_stand`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Heavy basalt and cold-iron corner-armored plinth base grounded flush on Y = 0.
 *   - Dark smoked-larch sill deck with 4 iron-ringed recessed polearm butt-cup sockets and a front hollowed
 *     lower armor/gear storage trough (all carved cleanly via `g.clear(...)`).
 *   - Twin spiked forged-iron braced A-frame timber uprights, mid-level shield-hook crossbeam with 2 heavy
 *     empty forged-iron shield hooks, and an upper 4-notch iron-rimmed polearm retaining yoke beam.
 *   - Top Ironthorn Frostpass Garrison iron-and-bronze heraldic regiment plaque.
 *   - Zero baked halberds, warhammers, shields, helms, quivers, or chainmail.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_it_furn_halberd_shield_armory_stand';

const VS = 0.016;
const SX = 90;
const SY = 112;
const SZ = 44;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  basalt: paint('ashlar', 0x3b4047),
  basaltDark: paint('ashlar', 0x292d33),
  basaltLight: paint('ashlar', 0x525861),
  larchDark: paint('timber', 0x38281c),
  larchMain: paint('timber', 0x543c29),
  larchWarm: paint('timber', 0x6e5138),
  coldIron: paint('metal', 0x2c3036),
  ironHighlight: paint('metal', 0x4b525c),
  steelRivet: paint('metal', 0x7b8491),
  bronzeTrim: paint('metal', 0xa67c37),
  plaqueGlyph: paint('metal', 0xd6b05c),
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
  name: '铁棘霜关长戟盾牌军械架',
  nameEn: 'Ironthorn Frostpass Halberd and Shield Armory Stand',
  packId: 'pack_c4_culture_ironthorn_frostpass_garrison',
  familyId: 'c4_it_family_garrison_armory_fixtures',
  variantId: 'halberd_shield_armory_stand',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(5), y: 0, z: wz(6) }),
    max: Object.freeze({ x: wx(85), y: wy(106), z: wz(38) }),
  }),
  lore: '铁棘霜关边军哨所专用的寒铁铆钉与深色寒松军械架，玄武岩铁包角防潮底座预留四枚长柄枪靴凹槽与下层护具收纳槽，两侧尖刺锻铁斜撑立柱承托盾牌挂钩横梁与圆弧武器卡槽，顶悬铁棘军徽铭牌。',
  tags: Object.freeze([
    'culture',
    'marches_ironthorn',
    'frostpass',
    'furnishing',
    'display_shelf',
    'armory_stand',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(38) + 0.28);
const FRONT_APP_Z = round4(wz(38) + 0.64);
const TROUGH_TOP_Y = wy(16);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_armory_front',
    actionId: 'inspect_garrison_armory_stand',
    role: 'display',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_armory_left',
    actionId: 'rack_garrison_weapon',
    role: 'display',
    contact: [wx(28), 0, FRONT_Z],
    approach: [wx(28), 0, FRONT_APP_Z],
    exit: [wx(28), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_armory_right',
    actionId: 'rack_garrison_weapon',
    role: 'display',
    contact: [wx(62), 0, FRONT_Z],
    approach: [wx(62), 0, FRONT_APP_Z],
    exit: [wx(62), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  supportsClutter: true,
  surfaceTopY: TROUGH_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'lower_armor_trough_rect',
      x: 0,
      y: wy(10),
      z: wz(28),
      hx: round4(28 * VS),
      hz: round4(5 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'garrison_armory_stand',
    slots: 4,
    capacityKg: 110,
    lockable: false,
    acceptsTags: Object.freeze([
      'polearm',
      'halberd',
      'warhammer',
      'shield',
      'buckler',
      'iron_helm',
      'quiver',
      'mail_hauberk',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'polearm_yoke_locking_bar',
      label: '上层武器卡槽寒铁锁扣横闩',
      kind: 'hinge_reference',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([wx(12), wy(88), wz(17)]),
      note: '静态单网格宿主，军械架锁闩翻启参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['polearm_yoke_locking_bar']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 6,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

const POLEARM_TAGS = Object.freeze([
  'halberd',
  'polearm',
  'spear',
  'warhammer',
  'greatsword',
  'long_weapon',
]);

const SHIELD_TAGS = Object.freeze([
  'shield',
  'buckler',
  'pavise_shield',
  'kite_shield',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'polearm_slot_1',
      kind: 'display',
      socket: 'socket_armory_left',
      at: Object.freeze([wx(19), wy(13), wz(14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: POLEARM_TAGS,
      clearanceM: Object.freeze([0.44, 1.92, 0.28]),
    }),
    Object.freeze({
      id: 'polearm_slot_2',
      kind: 'display',
      socket: 'socket_armory_left',
      at: Object.freeze([wx(36), wy(13), wz(14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: POLEARM_TAGS,
      clearanceM: Object.freeze([0.44, 1.92, 0.28]),
    }),
    Object.freeze({
      id: 'polearm_slot_3',
      kind: 'display',
      socket: 'socket_armory_right',
      at: Object.freeze([wx(54), wy(13), wz(14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: POLEARM_TAGS,
      clearanceM: Object.freeze([0.44, 1.92, 0.28]),
    }),
    Object.freeze({
      id: 'polearm_slot_4',
      kind: 'display',
      socket: 'socket_armory_right',
      at: Object.freeze([wx(71), wy(13), wz(14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: POLEARM_TAGS,
      clearanceM: Object.freeze([0.44, 1.92, 0.28]),
    }),
    Object.freeze({
      id: 'shield_hook_left',
      kind: 'display',
      socket: 'socket_armory_left',
      at: Object.freeze([wx(29), wy(55), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SHIELD_TAGS,
      clearanceM: Object.freeze([0.46, 0.62, 0.22]),
    }),
    Object.freeze({
      id: 'shield_hook_right',
      kind: 'display',
      socket: 'socket_armory_right',
      at: Object.freeze([wx(61), wy(55), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SHIELD_TAGS,
      clearanceM: Object.freeze([0.46, 0.62, 0.22]),
    }),
    Object.freeze({
      id: 'lower_armor_trough',
      kind: 'storage',
      socket: 'socket_armory_front',
      at: Object.freeze([0, wy(12), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 4,
      accepts: Object.freeze([
        'polearm',
        'halberd',
        'warhammer',
        'shield',
        'buckler',
        'iron_helm',
        'quiver',
        'mail_hauberk',
      ]),
    }),
    Object.freeze({
      id: 'armory_base_shelf_surface',
      kind: 'surface',
      socket: 'socket_armory_front',
      at: Object.freeze([wx(45), wy(13), wz(18)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['weapon', 'dagger', 'tool', 'lantern', 'lantern_small', 'coin_pouch']),
      clearanceM: Object.freeze([0.56, 0.48, 0.28]),
    }),
    Object.freeze({
      id: 'ironthorn_regiment_plaque',
      kind: 'text',
      socket: 'socket_armory_front',
      at: Object.freeze([0, wy(99), wz(22)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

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

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Heavy basalt moisture-proof plinth base with cold-iron armor corners flush on Y = 0 (y=0..6)
  g.box(5, 0, 6, 85, 5, 38, P.basalt, 'ashlar');
  g.box(5, 0, 6, 85, 2, 38, P.basaltDark, 'ashlar');
  g.box(6, 5, 7, 84, 6, 37, P.basaltLight, 'ashlar');
  // Cold-iron corner armor straps & steel rivets
  for (const bx of [5, 81]) {
    for (const bz of [6, 34]) {
      g.box(bx, 0, bz, bx + 4, 6, bz + 4, P.coldIron, 'forged_metal');
      g.set(bx + 2, 3, bz + (bz === 34 ? 3 : 0), P.steelRivet, 'forged_metal');
    }
  }

  // 2. Dark smoked-larch sill deck with 4 polearm butt-cup recesses & front hollowed armor trough (y=6..16)
  g.box(7, 6, 8, 83, 16, 36, P.larchMain, 'timber');
  g.box(7, 6, 35, 83, 16, 36, P.larchDark, 'timber');
  g.box(7, 6, 8, 83, 16, 9, P.larchDark, 'timber');

  // Front hollowed lower armor/gear storage trough carved cleanly via g.clear (never colorHex = 0)
  for (let x = 16; x < 74; x++) {
    for (let y = 10; y < 16; y++) {
      for (let z = 22; z < 34; z++) {
        g.clear(x, y, z);
      }
    }
  }
  // Ventilated trough bottom slats & front riveted cold-iron retaining lip
  for (let sx = 18; sx <= 70; sx += 6) {
    g.box(sx, 9, 22, sx + 4, 10, 34, P.larchWarm, 'timber');
  }
  g.box(15, 14, 34, 75, 17, 36, P.coldIron, 'forged_metal');
  for (let rx = 20; rx <= 70; rx += 10) {
    g.set(rx, 15, 35, P.steelRivet, 'forged_metal');
  }

  // 4 circular recessed empty polearm butt-cup sockets along rear sill (z=14)
  for (const px of [19, 36, 54, 71]) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 2.3) {
          for (let y = 13; y < 16; y++) {
            g.clear(px + dx, y, 14 + dz);
          }
          g.set(px + dx, 12, 14 + dz, P.coldIron, 'forged_metal');
        } else if (d <= 3.3) {
          g.set(px + dx, 16, 14 + dz, P.ironHighlight, 'forged_metal');
        }
      }
    }
  }

  // 3. Twin spiked forged-iron braced A-frame timber uprights (y=6..102)
  for (const ux of [7, 77]) {
    g.box(ux, 6, 12, ux + 6, 94, 22, P.larchDark, 'timber');
    g.box(ux + 1, 10, 13, ux + 5, 92, 21, P.larchMain, 'timber');
    // Riveted cold-iron armor bands around each upright
    for (const by of [18, 52, 86]) {
      g.box(ux - 1, by, 11, ux + 7, by + 4, 23, P.coldIron, 'forged_metal');
      g.set(ux + 3, by + 2, 22, P.steelRivet, 'forged_metal');
    }
    // Front & rear forged-iron diagonal A-frame buttress struts
    for (let step = 0; step <= 13; step++) {
      const fz = 34 - step;
      const fy = 16 + step * 2;
      g.box(ux + 1, fy, fz, ux + 5, fy + 3, fz + 2, P.coldIron, 'forged_metal');
    }
    for (let step = 0; step <= 6; step++) {
      const rz = 8 + step;
      const ry = 16 + step * 3;
      g.box(ux + 1, ry, rz, ux + 5, ry + 3, rz + 2, P.coldIron, 'forged_metal');
    }
    // Spiked Ironthorn finial atop each upright (y=94..102)
    g.box(ux + 1, 94, 15, ux + 5, 97, 19, P.coldIron, 'forged_metal');
    g.box(ux + 2, 97, 16, ux + 4, 100, 18, P.ironHighlight, 'forged_metal');
    g.box(ux + 2, 100, 16, ux + 3, 103, 17, P.steelRivet, 'forged_metal');
  }

  // 4. Mid-level riveted shield-hook crossbeam & lower shield rest rail (y=26..58)
  g.box(13, 27, 20, 77, 31, 24, P.larchWarm, 'timber');
  g.box(13, 52, 18, 77, 58, 24, P.larchMain, 'timber');
  g.box(13, 53, 23, 77, 57, 25, P.coldIron, 'forged_metal');
  // Two heavy double-pronged empty forged-iron shield hooks (zero baked shields!)
  for (const hx of [29, 61]) {
    g.box(hx - 2, 52, 24, hx + 3, 58, 26, P.ironHighlight, 'forged_metal');
    g.box(hx - 1, 54, 26, hx + 2, 56, 29, P.coldIron, 'forged_metal');
    g.box(hx - 1, 55, 28, hx + 2, 58, 30, P.steelRivet, 'forged_metal');
  }

  // 5. Upper notched polearm retaining yoke beam (y=85..91, z=11..18)
  g.box(13, 85, 11, 77, 91, 18, P.larchMain, 'timber');
  g.box(13, 86, 17, 77, 90, 19, P.coldIron, 'forged_metal');
  // Carve 4 U-shaped semicircular empty polearm shaft notches cleanly via g.clear
  for (const px of [19, 36, 54, 71]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = 0; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) <= 2.4 || dz >= 2) {
          for (let y = 85; y < 91; y++) {
            g.clear(px + dx, y, 14 + dz);
          }
        }
      }
    }
    // Iron edge guide lips flanking each U-notch
    g.box(px - 3, 86, 16, px - 2, 90, 19, P.ironHighlight, 'forged_metal');
    g.box(px + 3, 86, 16, px + 4, 90, 19, P.ironHighlight, 'forged_metal');
  }

  // 6. Top Ironthorn Frostpass Garrison crossbeam & heraldic regiment plaque (y=91..106)
  g.box(12, 91, 14, 78, 95, 19, P.larchDark, 'timber');
  g.box(12, 94, 15, 78, 96, 18, P.coldIron, 'forged_metal');
  // Forged-iron thorn studs along top rail
  for (const tx of [18, 26, 64, 72]) {
    g.box(tx, 96, 16, tx + 2, 99, 17, P.ironHighlight, 'forged_metal');
  }
  // Centered shield-shaped iron-and-bronze garrison crest plaque (x=35..55, y=92..106, z=18..22)
  for (let dy = 0; dy <= 13; dy++) {
    const halfW = dy < 5 ? 4 + dy : 9;
    for (let dx = -halfW; dx <= halfW; dx++) {
      const isBorder = Math.abs(dx) === halfW || dy === 0 || dy === 13;
      const isEmblem =
        !isBorder && (Math.abs(dx) + Math.abs(dy - 7) <= 3 || (dy === 10 && Math.abs(dx) <= 5 && Math.abs(dx) % 2 === 1));
      const mat = isBorder ? P.bronzeTrim : isEmblem ? P.plaqueGlyph : P.coldIron;
      g.box(CX + dx, 92 + dy, 19, CX + dx + 1, 93 + dy, 22, mat, 'forged_metal');
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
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
