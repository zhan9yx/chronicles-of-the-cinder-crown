/**
 * c8_shop_furn_lute_chord_rack — 鲁特琴弦乐展示陈列架 (Mahogany and Velvet Luthier Instrument Rack)
 * AT2-04 Seat 3 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host display rack: zero baked lutes, violins, harps, bows, sheet music, or loose tuning pegs
 * - Grounded turned-foot mahogany base cabinet (Y = 0.0m flush) with pull-out rosin and spare-string
 *   accessory drawers (rosin_string_drawer) and scalloped velvet-lined base body-rest cradles
 * - Double-tier curved mahogany side uprights, slatted honey-spruce acoustic backboard, and two rows
 *   of U-shaped velvet-lined neck-rest yokes supporting three upright string-instrument bays
 * - Stepped mahogany crown cornice inlaid with a carved gilt-brass musical-note frieze and brass finials
 * - Full v1 atomicSpec validated by readAtomicSpec: 4 string-instrument/bow display ports, 1 velvet ledge
 *   surface port, and 1 6-slot accessory drawer storage port matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.015;
const W = 100;
const H = 138;
const D = 50;

const CX = 50;
const CZ = 25;

const BASE_TOP_Y = 25;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c8_shop_furn_lute_chord_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '鲁特琴弦乐展示陈列架',
  nameEn: 'Mahogany and Velvet Luthier Instrument Rack',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  lore: '双层弧形红木打造的制琴师弦乐陈列立架，底座配天鹅绒弧形琴托槽与可抽拉松香琴弦小抽屉，中上两排设U形皮绒护颈凹槽以稳托鲁特琴与提琴，顶部镶嵌鎏金铜雕音符纹楣条。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(136),
  palette: Object.freeze({
    mahoganyDark: 0x3f2219,
    mahoganyMid: 0x623526,
    spruceLight: 0xc49059,
    velvetTeal: 0x2b5f57,
    velvetCrimson: 0x8a2e39,
    brassGold: 0xe2b148,
    wroughtIron: 0x2c2e33,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(BASE_TOP_Y),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'luthier_accessory_drawer',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rosin_string_drawer',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(50), toWorldY(14), toWorldZ(42)]),
      minM: 0,
      maxM: 0.3,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_front',
      actionId: 'select_display_lute',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.86 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.0 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rosin_drawer',
      actionId: 'open_luthier_rosin_drawer',
      part: 'rosin_string_drawer',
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
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'lute_bay_left_display',
      kind: 'display',
      socket: 'sock_rack_front',
      at: [toWorldX(22), toWorldY(BASE_TOP_Y + 1), toWorldZ(28)],
      clearanceM: [0.36, 1.32, 0.3],
      accepts: ['lute', 'cittern', 'mandolin', 'violin', 'viola', 'harp', 'string_instrument'],
    },
    {
      id: 'lute_bay_center_display',
      kind: 'display',
      socket: 'sock_rack_front',
      at: [toWorldX(50), toWorldY(BASE_TOP_Y + 1), toWorldZ(28)],
      clearanceM: [0.36, 1.32, 0.3],
      accepts: ['lute', 'cittern', 'mandolin', 'violin', 'viola', 'harp', 'string_instrument'],
    },
    {
      id: 'lute_bay_right_display',
      kind: 'display',
      socket: 'sock_rack_front',
      at: [toWorldX(78), toWorldY(BASE_TOP_Y + 1), toWorldZ(28)],
      clearanceM: [0.36, 1.32, 0.3],
      accepts: ['lute', 'cittern', 'mandolin', 'violin', 'viola', 'harp', 'string_instrument'],
    },
    {
      id: 'upper_bow_rack_display',
      kind: 'display',
      socket: 'sock_rack_front',
      at: [toWorldX(50), toWorldY(112), toWorldZ(22)],
      clearanceM: [0.92, 0.2, 0.16],
      accepts: ['violin_bow', 'lute_strap', 'flute', 'hunting_horn', 'string_instrument'],
    },
    {
      id: 'rosin_string_drawer_storage',
      kind: 'storage',
      socket: 'sock_rosin_drawer',
      node: 'rosin_string_drawer',
      at: [toWorldX(50), toWorldY(14), toWorldZ(42)],
      slots: 6,
      accepts: ['rosin', 'gut_string', 'tuning_peg', 'plectrum', 'sheet_music', 'polishing_cloth'],
    },
    {
      id: 'velvet_cradle_ledge_surface',
      kind: 'surface',
      socket: 'sock_rack_front',
      at: [toWorldX(50), toWorldY(BASE_TOP_Y), toWorldZ(38)],
      clearanceM: [1.16, 0.24, 0.14],
      accepts: ['sheet_music', 'rosin', 'tuner', 'plectrum', 'lute_case'],
    },
  ],
};

function setBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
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

function drawStrut(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(
    Math.ceil(Math.abs(x1 - x0)),
    Math.ceil(Math.abs(y1 - y0)),
    Math.ceil(Math.abs(z1 - z0)),
    1
  );
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    setBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, col, mat);
  }
}

function buildLuteRackVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);

  // 1. Turned Mahogany Bun Feet & Brass Collars (Y: 0..6 -> flush at Y = 0.0m)
  for (const fx of [10, 90]) {
    for (const fz of [10, 40]) {
      setBox(g, fx - 3, 0, fz - 3, fx + 3, 2, fz + 3, 0xe2b148, 'metal');
      setBox(g, fx - 2, 3, fz - 2, fx + 2, 6, fz + 2, 0x3f2219, 'wood');
    }
  }

  // 2. Lower Mahogany Cabinet Plinth & Pull-Out Rosin/String Accessory Drawers (Y: 6..23)
  setBox(g, 6, 6, 7, 94, 22, 43, 0x3f2219, 'wood');
  // Three front drawer faces with brass pulls (center drawer articulated as rosin_string_drawer)
  for (let d = 0; d < 3; d++) {
    const dx = 11 + d * 27;
    setBox(g, dx, 9, 43, dx + 23, 19, 44, 0x623526, 'wood');
    setBox(g, dx + 9, 13, 45, dx + 14, 15, 46, 0xe2b148, 'metal');
    if (!coarse) {
      setBox(g, dx + 1, 10, 44, dx + 22, 10, 44, 0x3f2219, 'wood');
      setBox(g, dx + 1, 18, 44, dx + 22, 18, 44, 0x3f2219, 'wood');
    }
  }

  // 3. Plush Velvet-Lined Base Body-Rest Cradles (3 bays at X = 22, 50, 78; Y: 23..26)
  setBox(g, 8, 23, 14, 92, 24, 41, 0x2b5f57, undefined);
  // Mahogany bay divider ribs separating the 3 instrument cradles
  for (const rx of [9, 36, 64, 91]) {
    setBox(g, rx - 1, 23, 16, rx + 1, 27, 38, 0x623526, 'wood');
  }
  // Scalloped crimson velvet bumper cushions along front & rear cradle edges
  for (const bx of [22, 50, 78]) {
    setBox(g, bx - 10, 24, 17, bx + 10, 26, 20, 0x8a2e39, undefined);
    setBox(g, bx - 10, 24, 34, bx + 10, 26, 36, 0x8a2e39, undefined);
    setBox(g, bx - 10, 25, 21, bx + 10, 25, 33, 0x2b5f57, undefined);
  }

  // 4. Double-Tier Curved Mahogany Uprights & Slatted Spruce Acoustic Backboard (Y: 22..128)
  for (const ux of [7, 91]) {
    // Rear vertical main stile
    setBox(g, ux, 22, 8, ux + 2, 128, 14, 0x3f2219, 'wood');
    // Graceful sweeping curved front contour cheek from base up to cornice
    drawStrut(g, ux + 1, 22, 40, ux + 1, 56, 30, 1, 0x623526, 'wood');
    drawStrut(g, ux + 1, 56, 30, ux + 1, 96, 24, 1, 0x623526, 'wood');
    drawStrut(g, ux + 1, 96, 24, ux + 1, 125, 13, 1, 0x623526, 'wood');
    // Side brass finial atop each upright
    setBox(g, ux, 129, 10, ux + 2, 134, 12, 0xe2b148, 'metal');
    setBox(g, ux + 1, 135, 11, ux + 1, 137, 11, 0xe2b148, 'metal');
    // Outer brass bow-hanger pegs
    const pegX = ux < 50 ? ux - 2 : ux + 3;
    setBox(g, pegX, 86, 20, pegX + 1, 88, 22, 0xe2b148, 'metal');
    setBox(g, pegX, 106, 17, pegX + 1, 108, 19, 0xe2b148, 'metal');
  }

  // Slatted honey-spruce acoustic backboard finished on both front & rear (Y: 23..122)
  setBox(g, 10, 23, 8, 90, 122, 9, 0x3f2219, 'wood');
  for (let sx = 12; sx <= 86; sx += 7) {
    setBox(g, sx, 24, 10, sx + 4, 121, 11, 0xc49059, 'wood');
  }

  // 5. Two Rows of U-Shaped Velvet-Lined Neck-Rest Yokes (Y = 82 & Y = 106)
  for (const [yBar, zFront] of [
    [82, 26],
    [106, 23],
  ]) {
    setBox(g, 9, yBar, 11, 91, yBar + 3, zFront - 5, 0x3f2219, 'wood');
    for (const bx of [22, 50, 78]) {
      // U-shaped mahogany neck-rest yoke projecting forward with crimson velvet lining
      setBox(g, bx - 6, yBar, zFront - 5, bx + 6, yBar + 3, zFront, 0x623526, 'wood');
      // Carve U-shaped open neck slot in center of yoke
      clearBox(g, bx - 3, yBar, zFront - 3, bx + 3, yBar + 4, zFront + 1);
      // Crimson velvet protective padding lining the inside of the U-slot
      setBox(g, bx - 4, yBar + 1, zFront - 3, bx - 3, yBar + 3, zFront, 0x8a2e39, undefined);
      setBox(g, bx + 3, yBar + 1, zFront - 3, bx + 4, yBar + 3, zFront, 0x8a2e39, undefined);
      setBox(g, bx - 3, yBar + 1, zFront - 4, bx + 3, yBar + 3, zFront - 3, 0x8a2e39, undefined);
      // Brass end-tips on the U-yoke arms
      if (!coarse) {
        setBox(g, bx - 6, yBar + 1, zFront, bx - 5, yBar + 2, zFront + 1, 0xe2b148, 'metal');
        setBox(g, bx + 5, yBar + 1, zFront, bx + 6, yBar + 2, zFront + 1, 0xe2b148, 'metal');
      }
    }
  }

  // 6. Stepped Mahogany Crown Cornice with Carved Gilt-Brass Musical-Note Frieze (Y: 122..130)
  setBox(g, 5, 122, 7, 95, 129, 17, 0x3f2219, 'wood');
  setBox(g, 4, 129, 6, 96, 131, 18, 0x623526, 'wood');
  // Inlaid gilt-brass musical staff line & stylized eighth-note motif on front frieze (+Z = 17..18)
  setBox(g, 14, 125, 18, 86, 125, 18, 0xe2b148, 'metal');
  if (!coarse) {
    for (const nx of [22, 36, 50, 64, 78]) {
      setBox(g, nx - 1, 123, 18, nx + 1, 124, 18, 0xe2b148, 'metal');
      setBox(g, nx + 1, 124, 18, nx + 1, 128, 18, 0xe2b148, 'metal');
      setBox(g, nx + 1, 127, 18, nx + 3, 128, 18, 0xe2b148, 'metal');
    }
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
  const { g } = buildLuteRackVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'rosin_string_drawer_slide',
      targetNode: 'rosin_string_drawer',
      mode: 'translate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(50), toWorldY(14), toWorldZ(42)]),
      minM: 0,
      maxM: 0.3,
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
