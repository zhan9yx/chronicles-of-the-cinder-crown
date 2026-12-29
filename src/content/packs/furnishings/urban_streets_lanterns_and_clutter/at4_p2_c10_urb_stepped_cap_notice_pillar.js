/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_stepped_cap_notice_pillar.js
 * Phase 2 Atomic Voxel Mastercraft Host — Stepped-Roof Civic Notice Pillar (`c10_urb_stepped_cap_notice_pillar`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Three-tier chamfered bluestone stepped pedestal grounded flush on Y = 0 with stone shoulder ledges.
 *   - Four-sided ashlar stone shaft with recessed walnut-framed empty cork notice boards and brass tack-rails.
 *   - Corbeled double-tier stepped stone canopy roof topped with a patinated-bronze and brass finial spire.
 *   - Four empty forged-iron corner lantern-hanging bracket arms under the lower eaves.
 *   - Zero baked bounty posters, handbills, parchment sheets, quills, lanterns, or candles.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_stepped_cap_notice_pillar';

const VS = 0.018;
const SX = 72;
const SY = 140;
const SZ = 72;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  bluestone: paint('ashlar', 0x6b737d),
  bluestoneDark: paint('ashlar', 0x4d545c),
  bluestoneLight: paint('ashlar', 0x87909b),
  graniteWarm: paint('ashlar', 0x918a80),
  walnutMain: paint('timber', 0x69462b),
  walnutDark: paint('timber', 0x472d1a),
  corkMain: paint('timber', 0xb38b5c),
  corkDark: paint('timber', 0x946f46),
  forgedIron: paint('metal', 0x2c2927),
  bronzePatina: paint('metal', 0x4b786c),
  brass: paint('metal', 0xdba93e),
  brassDark: paint('metal', 0x966e22),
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
  name: '阶顶石质告示柱',
  nameEn: 'Stepped-Roof Civic Notice Pillar',
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'stepped_cap_notice_pillar',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 1,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(7), y: 0, z: wz(7) }),
    max: Object.freeze({ x: wx(65), y: wy(136), z: wz(65) }),
  }),
  lore: '晨星王国广场街角常见的叠涩阶梯石顶四面布告柱，青石阶梯底座稳固厚重，四面嵌有胡桃木框软木空置张贴板与黄铜压条钉槽，檐角伸出四支锻铁挂灯臂，专供张贴市井律令与公会悬赏。',
  tags: Object.freeze([
    'furnishing',
    'urban',
    'notice_pillar',
    'plaza',
    'civic_fixture',
    'atomic_host',
    'empty_host',
  ]),
});

const CARDINAL_CONTACT = round4(29 * VS + 0.26);
const CARDINAL_APPROACH = round4(29 * VS + 0.62);
const LEDGE_TOP_Y = wy(25);
const BOARD_MID_Y = wy(59);
const BOARD_FACE_DIST = round4(16 * VS);
const HOOK_Y = wy(92);
const HOOK_OFFSET = round4(24 * VS);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_face_south',
    actionId: 'read_civic_notice_pillar',
    role: 'notice_board',
    contact: [0, 0, CARDINAL_CONTACT],
    approach: [0, 0, CARDINAL_APPROACH],
    exit: [0, 0, CARDINAL_APPROACH],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_face_north',
    actionId: 'read_civic_notice_pillar',
    role: 'notice_board',
    contact: [0, 0, -CARDINAL_CONTACT],
    approach: [0, 0, -CARDINAL_APPROACH],
    exit: [0, 0, -CARDINAL_APPROACH],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_face_east',
    actionId: 'read_civic_notice_pillar',
    role: 'notice_board',
    contact: [CARDINAL_CONTACT, 0, 0],
    approach: [CARDINAL_APPROACH, 0, 0],
    exit: [CARDINAL_APPROACH, 0, 0],
    yawRad: -Math.PI / 2,
  }),
  makeSocket({
    id: 'socket_face_west',
    actionId: 'read_civic_notice_pillar',
    role: 'notice_board',
    contact: [-CARDINAL_CONTACT, 0, 0],
    approach: [-CARDINAL_APPROACH, 0, 0],
    exit: [-CARDINAL_APPROACH, 0, 0],
    yawRad: Math.PI / 2,
  }),
  makeSocket({
    id: 'socket_shoulder_ledge',
    actionId: 'place_pillar_item',
    role: 'surface',
    contact: [0, 0, CARDINAL_CONTACT],
    approach: [0, 0, CARDINAL_APPROACH],
    exit: [0, 0, CARDINAL_APPROACH],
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
  surfaceTopY: LEDGE_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'south_shoulder_ledge_rect',
      x: 0,
      y: LEDGE_TOP_Y,
      z: wz(CZ + 21),
      hx: round4(13 * VS),
      hz: round4(4 * VS),
    }),
    Object.freeze({
      id: 'north_shoulder_ledge_rect',
      x: 0,
      y: LEDGE_TOP_Y,
      z: wz(CZ - 21),
      hx: round4(13 * VS),
      hz: round4(4 * VS),
    }),
  ]),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'corner_lantern_hook_arms',
      label: '四角锻铁檐下挂灯臂',
      kind: 'static_mount_reference',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([0, wy(94), 0]),
      note: '静态单网格宿主，四角挂灯臂为刚性锻铁构件，挂载灯具由 display 端口承接。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze([]),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 8,
    storageSlotCapacity: 0,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    // 4 cardinal notice-reading text ports
    Object.freeze({
      id: 'notice_text_south',
      kind: 'text',
      socket: 'socket_face_south',
      at: Object.freeze([0, BOARD_MID_Y, BOARD_FACE_DIST]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'notice_text_north',
      kind: 'text',
      socket: 'socket_face_north',
      at: Object.freeze([0, BOARD_MID_Y, -BOARD_FACE_DIST]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'notice_text_east',
      kind: 'text',
      socket: 'socket_face_east',
      at: Object.freeze([BOARD_FACE_DIST, BOARD_MID_Y, 0]),
      rotation: Object.freeze([0, 0.707107, 0, 0.707107]),
    }),
    Object.freeze({
      id: 'notice_text_west',
      kind: 'text',
      socket: 'socket_face_west',
      at: Object.freeze([-BOARD_FACE_DIST, BOARD_MID_Y, 0]),
      rotation: Object.freeze([0, -0.707107, 0, 0.707107]),
    }),
    // 4 cardinal empty cork board pinning display ports
    Object.freeze({
      id: 'pin_board_south',
      kind: 'display',
      socket: 'socket_face_south',
      at: Object.freeze([0, BOARD_MID_Y, BOARD_FACE_DIST]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'bounty_poster',
        'civic_notice',
        'parchment_sheet',
        'handbill',
        'map_sheet',
      ]),
      clearanceM: Object.freeze([0.44, 0.94, 0.08]),
    }),
    Object.freeze({
      id: 'pin_board_north',
      kind: 'display',
      socket: 'socket_face_north',
      at: Object.freeze([0, BOARD_MID_Y, -BOARD_FACE_DIST]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: Object.freeze([
        'bounty_poster',
        'civic_notice',
        'parchment_sheet',
        'handbill',
        'map_sheet',
      ]),
      clearanceM: Object.freeze([0.44, 0.94, 0.08]),
    }),
    Object.freeze({
      id: 'pin_board_east',
      kind: 'display',
      socket: 'socket_face_east',
      at: Object.freeze([BOARD_FACE_DIST, BOARD_MID_Y, 0]),
      rotation: Object.freeze([0, 0.707107, 0, 0.707107]),
      accepts: Object.freeze([
        'bounty_poster',
        'civic_notice',
        'parchment_sheet',
        'handbill',
        'map_sheet',
      ]),
      clearanceM: Object.freeze([0.44, 0.94, 0.08]),
    }),
    Object.freeze({
      id: 'pin_board_west',
      kind: 'display',
      socket: 'socket_face_west',
      at: Object.freeze([-BOARD_FACE_DIST, BOARD_MID_Y, 0]),
      rotation: Object.freeze([0, -0.707107, 0, 0.707107]),
      accepts: Object.freeze([
        'bounty_poster',
        'civic_notice',
        'parchment_sheet',
        'handbill',
        'map_sheet',
      ]),
      clearanceM: Object.freeze([0.44, 0.94, 0.08]),
    }),
    // 4 corner empty forged-iron eaves lantern-hanging display ports
    Object.freeze({
      id: 'lantern_arm_se',
      kind: 'display',
      socket: 'socket_face_south',
      at: Object.freeze([HOOK_OFFSET, HOOK_Y, HOOK_OFFSET]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['lantern', 'oil_lamp', 'hanging_bell', 'pennant']),
      clearanceM: Object.freeze([0.24, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'lantern_arm_sw',
      kind: 'display',
      socket: 'socket_face_south',
      at: Object.freeze([-HOOK_OFFSET, HOOK_Y, HOOK_OFFSET]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['lantern', 'oil_lamp', 'hanging_bell', 'pennant']),
      clearanceM: Object.freeze([0.24, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'lantern_arm_ne',
      kind: 'display',
      socket: 'socket_face_north',
      at: Object.freeze([HOOK_OFFSET, HOOK_Y, -HOOK_OFFSET]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: Object.freeze(['lantern', 'oil_lamp', 'hanging_bell', 'pennant']),
      clearanceM: Object.freeze([0.24, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'lantern_arm_nw',
      kind: 'display',
      socket: 'socket_face_north',
      at: Object.freeze([-HOOK_OFFSET, HOOK_Y, -HOOK_OFFSET]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: Object.freeze(['lantern', 'oil_lamp', 'hanging_bell', 'pennant']),
      clearanceM: Object.freeze([0.24, 0.36, 0.24]),
    }),
    // Front stone shoulder ledge surface port
    Object.freeze({
      id: 'front_shoulder_ledge',
      kind: 'surface',
      socket: 'socket_shoulder_ledge',
      at: Object.freeze([0, LEDGE_TOP_Y, wz(CZ + 21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'inkwell',
        'lantern',
        'candle_holder',
        'scroll_tube',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.48, 0.34, 0.18]),
    }),
  ]),
});

/**
 * Stamps a chamfered square (octagonal-corner) stone tier centered at (CX, CZ).
 */
function stampChamferedTier(g, y0, y1, halfSpan, chamfer, mat, channel) {
  for (let y = y0; y < y1; y++) {
    for (let dz = -halfSpan; dz <= halfSpan; dz++) {
      for (let dx = -halfSpan; dx <= halfSpan; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > halfSpan * 2 - chamfer) continue;
        if (channel) g.set(CX + dx, y, CZ + dz, mat, channel);
        else g.set(CX + dx, y, CZ + dz, mat);
      }
    }
  }
}

/**
 * Carves one recessed walnut-framed empty cork notice board with brass tack-rails on a cardinal face.
 * Uses `g.clear(...)` for the shallow board recess and never passes colorHex = 0.
 */
function buildCardinalCorkBoard(g, axis, sign) {
  const y0 = 30;
  const y1 = 88;
  const uSpan = 12;
  const faceDist = 16;

  const setFace = (u, y, depthOffset, mat, channel) => {
    const d = faceDist + depthOffset;
    const vx = axis === 'z' ? CX + u : CX + sign * d;
    const vz = axis === 'z' ? CZ + sign * d : CZ + u;
    if (channel) g.set(vx, y, vz, mat, channel);
    else g.set(vx, y, vz, mat);
  };

  const clearFace = (u, y, depthOffset) => {
    const d = faceDist + depthOffset;
    const vx = axis === 'z' ? CX + u : CX + sign * d;
    const vz = axis === 'z' ? CZ + sign * d : CZ + u;
    g.clear(vx, y, vz);
  };

  // Recessed cork backing & empty board cavity
  for (let y = y0; y <= y1; y++) {
    for (let u = -uSpan; u <= uSpan; u++) {
      const isOuterFrame =
        Math.abs(u) >= uSpan - 1 || y <= y0 + 1 || y >= y1 - 1;
      const isInnerBevel =
        !isOuterFrame && (Math.abs(u) === uSpan - 2 || y === y0 + 2 || y === y1 - 2);

      if (isOuterFrame) {
        setFace(u, y, 0, P.walnutDark, 'timber');
        setFace(u, y, 1, P.walnutMain, 'timber');
      } else if (isInnerBevel) {
        setFace(u, y, 0, P.walnutDark, 'timber');
      } else {
        // Carve 1-voxel recess cleanly and lay bare cork pinning surface behind
        clearFace(u, y, 0);
        const isSeam = y === 59 || u === 0;
        setFace(u, y, -1, isSeam ? P.corkDark : P.corkMain, 'timber');
      }
    }
  }

  // Horizontal brass tack-rail batten strips across top, mid-upper, and bottom
  for (const ry of [y0 + 3, y1 - 3]) {
    for (let u = -(uSpan - 3); u <= uSpan - 3; u++) {
      setFace(u, ry, 0, P.brass, 'brass');
    }
  }
  // Brass corner angle plates on the walnut frame
  for (const su of [-1, 1]) {
    for (const sy of [y0, y1 - 1]) {
      setFace(su * uSpan, sy, 1, P.brassDark, 'brass');
      setFace(su * (uSpan - 1), sy, 1, P.brass, 'brass');
    }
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

  // 1. Three-tier chamfered bluestone stepped pedestal flush on Y = 0 (y=0..20)
  stampChamferedTier(g, 0, 6, 28, 10, P.bluestoneDark, 'ashlar');
  stampChamferedTier(g, 6, 7, 27, 10, P.bluestoneLight, 'ashlar');
  stampChamferedTier(g, 7, 13, 24, 8, P.bluestone, 'ashlar');
  stampChamferedTier(g, 13, 14, 23, 8, P.bluestoneLight, 'ashlar');
  stampChamferedTier(g, 14, 20, 20, 6, P.graniteWarm, 'ashlar');

  // 2. Empty four-sided stone shoulder ledge with molded drip lip (y=20..25, surfaceTopY=0.45m)
  stampChamferedTier(g, 20, 22, 19, 5, P.bluestoneDark, 'ashlar');
  stampChamferedTier(g, 22, 25, 22, 6, P.bluestoneLight, 'ashlar');
  // Subtle recessed lip perimeter on top of the stone shoulder
  for (let u = -12; u <= 12; u++) {
    g.set(CX + u, 25, CZ + 22, P.bluestoneDark, 'ashlar');
    g.set(CX + u, 25, CZ - 22, P.bluestoneDark, 'ashlar');
    g.set(CX + 22, 25, CZ + u, P.bluestoneDark, 'ashlar');
    g.set(CX - 22, 25, CZ + u, P.bluestoneDark, 'ashlar');
  }
  // Stone corbel brackets supporting the four shoulder ledges
  for (const s of [-1, 1]) {
    for (const u of [-9, 9]) {
      g.box(CX + u - 1, 18, CZ + s * 19, CX + u + 2, 22, CZ + s * 22, P.bluestoneDark, 'ashlar');
      g.box(CX + s * 19, 18, CZ + u - 1, CX + s * 22, 22, CZ + u + 2, P.bluestoneDark, 'ashlar');
    }
  }

  // 3. Dressed bluestone pillar shaft with alternating ashlar corner quoins (y=25..95)
  g.box(CX - 16, 25, CZ - 16, CX + 17, 95, CZ + 17, P.bluestone, 'ashlar');
  for (let y = 26; y <= 92; y += 6) {
    const qMat = ((y - 26) / 6) % 2 === 0 ? P.bluestoneLight : P.bluestoneDark;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const qx = sx > 0 ? CX + 14 : CX - 17;
        const qz = sz > 0 ? CZ + 14 : CZ - 17;
        g.box(qx, y, qz, qx + 4, y + 5, qz + 4, qMat, 'ashlar');
      }
    }
  }

  // 4. Four recessed walnut-framed empty cork notice boards with brass tack-rails (zero baked papers)
  buildCardinalCorkBoard(g, 'z', 1);
  buildCardinalCorkBoard(g, 'z', -1);
  buildCardinalCorkBoard(g, 'x', 1);
  buildCardinalCorkBoard(g, 'x', -1);

  // 5. Upper stone neck molding & forged-iron collar band (y=93..99)
  stampChamferedTier(g, 93, 96, 18, 5, P.bluestoneDark, 'ashlar');
  stampChamferedTier(g, 96, 99, 20, 6, P.bluestoneLight, 'ashlar');
  // Forged-iron structural collar ring with corner studs
  for (let u = -17; u <= 17; u++) {
    g.set(CX + u, 94, CZ + 18, P.forgedIron, 'forged_metal');
    g.set(CX + u, 94, CZ - 18, P.forgedIron, 'forged_metal');
    g.set(CX + 18, 94, CZ + u, P.forgedIron, 'forged_metal');
    g.set(CX - 18, 94, CZ + u, P.forgedIron, 'forged_metal');
  }

  // 6. Four empty forged-iron corner lantern-hanging bracket arms under lower eaves (zero baked lanterns)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Diagonal top bracket arm projecting outward from corner collar
      for (let step = 0; step <= 11; step++) {
        const ax = CX + sx * (14 + step);
        const az = CZ + sz * (14 + step);
        const ay = step < 7 ? 96 : 95;
        g.box(ax, ay, az, ax + 1, ay + 2, az + 1, P.forgedIron, 'forged_metal');
      }
      // Diagonal lower scroll strut bracing the arm
      for (let step = 0; step <= 7; step++) {
        const bx = CX + sx * (16 + step);
        const bz = CZ + sz * (16 + step);
        const by = 89 + step;
        g.set(bx, by, bz, P.forgedIron, 'forged_metal');
      }
      // Empty brass hook loop at the arm tip
      const hx = CX + sx * 24;
      const hz = CZ + sz * 24;
      g.box(hx, 92, hz, hx + 1, 95, hz + 1, P.brass, 'brass');
      g.set(hx + sx, 92, hz + sz, P.brassDark, 'brass');
    }
  }

  // 7. Corbeled double-tier stepped stone canopy roof (y=99..128)
  // Lower stepped eaves pyramid (y=99..113)
  for (let h = 0; h < 14; h++) {
    const span = Math.max(13, 28 - Math.floor(h * 1.15));
    const chamfer = Math.max(4, Math.floor(span * 0.32));
    const mat =
      h === 0 || h === 7
        ? P.bronzePatina
        : h % 2 === 0
          ? P.bluestoneDark
          : P.bluestone;
    const chan = h === 0 || h === 7 ? 'glaze' : 'ashlar';
    stampChamferedTier(g, 99 + h, 100 + h, span, chamfer, mat, chan);
  }
  // Upper lantern-drum collar (y=113..117)
  stampChamferedTier(g, 113, 117, 14, 4, P.graniteWarm, 'ashlar');
  // Upper stepped stone cap (y=117..128)
  for (let h = 0; h < 11; h++) {
    const span = Math.max(4, 19 - Math.floor(h * 1.4));
    const chamfer = Math.max(1, Math.floor(span * 0.3));
    const mat = h === 0 || h === 6 ? P.bronzePatina : h % 2 === 0 ? P.bluestoneLight : P.bluestone;
    const chan = h === 0 || h === 6 ? 'glaze' : 'ashlar';
    stampChamferedTier(g, 117 + h, 118 + h, span, chamfer, mat, chan);
  }

  // 8. Patinated-bronze & gilded-brass finial spire (y=128..136)
  stampChamferedTier(g, 128, 130, 4, 1, P.bronzePatina, 'glaze');
  g.box(CX - 2, 130, CZ - 2, CX + 3, 132, CZ + 3, P.brass, 'brass');
  g.box(CX - 1, 132, CZ - 1, CX + 2, 134, CZ + 2, P.brassDark, 'brass');
  g.box(CX, 134, CZ, CX + 1, 137, CZ + 1, P.brass, 'brass');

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
