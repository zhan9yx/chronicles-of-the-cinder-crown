/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_06_exh_grand_guild_bounty_board.js
 * AT2-06 Seat 5 Standalone Atomic Furnishing Module:
 * `c9_exh_grand_guild_bounty_board` - 公会大型悬赏告示板 (Grand Guild Roofed Bounty Board).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: twin chiselled stone plinths flush on Y = 0, heavy dark-oak
 *     posts, pitched slate-shingle gabled roof with gilded brass guild-crest header plaque,
 *     large empty light-pine and cork posting backboard divided by brass section battens,
 *     empty forged-iron side storm-lantern hooks, empty front claim-registration counter
 *     ledge (surfaceTopY = 0.684m), and locked iron-bound bounty receipt drop-box.
 *  2. Zero baked pickupable goods (no baked wanted posters, parchment notices, dagger tacks,
 *     wax-sealed letters, hanging lanterns, or bounty pouches); all notices, lamps, ledgers,
 *     and submitted receipts attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_grand_guild_bounty_board';

const VS = 0.019;
const DIM_X = 148;
const DIM_Y = 128;
const DIM_Z = 52;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.684; // Front claim-registration wooden ledge at y = 36 * 0.019m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'receipt_box_door_hinge',
    kind: 'locked_receipt_dropbox_door',
    pivotMeters: [0.494, 0.475, 0.247],
    axis: 'y',
    rangeDeg: [0, 110],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '公会大型悬赏告示板',
  nameEn: 'Grand Guild Roofed Bounty Board',
  lore: '双柱灰石底座重型深橡木瓦顶悬赏告示板，挑檐瓦顶下悬黄铜公会纹章额匾，大面积空置浅松木与软木张贴背板以黄铜压条分列三区，两侧伸出防风挂灯空铁钩，底部设空置接单登记木台与带锁悬赏回执投递箱。',
  category: 'furnishing',
  domain: 'hub_social',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 2.41,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'guild',
    'bounty_board',
    'atomic_host',
    'at2_06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 18,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'receipt_box_door',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 110]),
      pivotLocal: Object.freeze([0.494, 0.475, 0.247]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bounty_index',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.33, z: 0.038 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_post_left',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 1.25, z: 0.057 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_post_center',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.057 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_post_right',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 1.25, z: 0.057 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_lantern_left',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.32, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -1.29, y: 1.596, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.46, y: 0, z: 0.82 }) }),
    }),
    Object.freeze({
      id: 'sock_lantern_right',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.32, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 1.29, y: 1.596, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.46, y: 0, z: 0.82 }) }),
    }),
    Object.freeze({
      id: 'sock_registration_ledge',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: SURFACE_TOP_Y, z: 0.152 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_receipt_dropbox',
      kind: 'storage',
      part: 'receipt_box_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.646, y: 0.475, z: 0.19 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bounty_board_text_index',
      kind: 'text',
      socket: 'sock_bounty_index',
      at: Object.freeze([0, 1.33, 0.038]),
    }),
    Object.freeze({
      id: 'bounty_post_left_display',
      kind: 'display',
      socket: 'sock_post_left',
      at: Object.freeze([-0.66, 1.25, 0.057]),
      accepts: Object.freeze(['bounty_notice', 'wanted_poster', 'guild_contract', 'parchment_note']),
      clearanceM: Object.freeze([0.56, 0.78, 0.08]),
    }),
    Object.freeze({
      id: 'bounty_post_center_display',
      kind: 'display',
      socket: 'sock_post_center',
      at: Object.freeze([0, 1.25, 0.057]),
      accepts: Object.freeze(['bounty_notice', 'wanted_poster', 'guild_contract', 'royal_decree']),
      clearanceM: Object.freeze([0.58, 0.78, 0.08]),
    }),
    Object.freeze({
      id: 'bounty_post_right_display',
      kind: 'display',
      socket: 'sock_post_right',
      at: Object.freeze([0.66, 1.25, 0.057]),
      accepts: Object.freeze(['bounty_notice', 'wanted_poster', 'guild_contract', 'urgent_dispatch']),
      clearanceM: Object.freeze([0.56, 0.78, 0.08]),
    }),
    Object.freeze({
      id: 'lantern_hook_left_display',
      kind: 'display',
      socket: 'sock_lantern_left',
      at: Object.freeze([-1.29, 1.596, 0]),
      accepts: Object.freeze(['storm_lantern', 'brass_lantern', 'hanging_lamp']),
      clearanceM: Object.freeze([0.28, 0.36, 0.28]),
    }),
    Object.freeze({
      id: 'lantern_hook_right_display',
      kind: 'display',
      socket: 'sock_lantern_right',
      at: Object.freeze([1.29, 1.596, 0]),
      accepts: Object.freeze(['storm_lantern', 'brass_lantern', 'hanging_lamp']),
      clearanceM: Object.freeze([0.28, 0.36, 0.28]),
    }),
    Object.freeze({
      id: 'registration_ledge_surface',
      kind: 'surface',
      socket: 'sock_registration_ledge',
      at: Object.freeze([-0.24, SURFACE_TOP_Y, 0.152]),
      accepts: Object.freeze([
        'bounty_ledger',
        'wax_seal_kit',
        'inkwell',
        'quill_pen',
        'bounty_pouch',
      ]),
      clearanceM: Object.freeze([1.18, 0.24, 0.24]),
    }),
    Object.freeze({
      id: 'receipt_dropbox_storage',
      kind: 'storage',
      socket: 'sock_receipt_dropbox',
      node: 'receipt_box_door',
      at: Object.freeze([0.646, 0.475, 0.19]),
      accepts: Object.freeze([
        'bounty_receipt',
        'sealed_letter',
        'guild_token',
        'bounty_pouch',
        'monster_proof',
      ]),
      slots: 8,
    }),
  ]),
});

function createPalette() {
  return {
    stoneDark: paint('ashlar', 0x45484f),
    stoneMain: paint('ashlar', 0x6e737d),
    slateRoof: paint('ashlar', 0x3b4452),
    slateLight: paint('ashlar', 0x505c6d),
    oakDeep: paint('timber', 0x3b2617),
    oakMain: paint('timber', 0x614128),
    pineCork: paint('timber', 0xb38a5e),
    pineTrim: paint('timber', 0x956c44),
    ironDark: paint('metal', 0x2a2d33),
    brassBright: paint('metal', 0xdca946),
    bronzeAged: paint('metal', 0x946830),
  };
}

function buildLanternHook(g, P, postX, dirSign) {
  // Wall mounting plate & horizontal forged-iron storm-lantern bracket arm (empty hook)
  const plateX = postX + dirSign * 4;
  g.box(plateX, 82, 24, plateX, 94, 26, P.ironDark, MAT_METAL);
  const armEnd = postX + dirSign * 12;
  const ax0 = Math.min(plateX, armEnd);
  const ax1 = Math.max(plateX, armEnd);
  g.box(ax0, 91, 24, ax1, 92, 26, P.ironDark, MAT_METAL);
  // Diagonal brace beneath hook arm
  for (let s = 0; s < 6; s += 1) {
    const bx = plateX + dirSign * (s + 1);
    const by = 84 + s;
    g.box(bx, by, 25, bx, by + 1, 25, P.ironDark, MAT_METAL);
  }
  // Open downward brass-tipped lantern hook loop (no baked lantern!)
  g.box(armEnd, 87, 25, armEnd, 90, 25, P.ironDark, MAT_METAL);
  g.box(armEnd - dirSign, 86, 25, armEnd, 87, 25, P.brassBright, MAT_METAL);
}

function buildBountyBoardVoxels(g, P) {
  // 1. Twin stepped stone column plinths flush on Y = 0 (left x = 16, right x = 131)
  for (const px of [16, 131]) {
    g.box(px - 8, 0, 12, px + 8, 4, 39, P.stoneDark);
    g.box(px - 7, 5, 14, px + 7, 11, 37, P.stoneMain);
    g.box(px - 6, 12, 16, px + 6, 14, 35, P.stoneDark);
    // Bronze plinth collar & forged-iron base anchor brackets
    g.box(px - 5, 15, 19, px + 5, 16, 32, P.bronzeAged, MAT_METAL);
    g.box(px - 5, 17, 20, px + 5, 19, 31, P.ironDark, MAT_METAL);

    // Heavy deep-oak main standing timber post (y = 17..108, z = 21..29)
    g.box(px - 4, 17, 21, px + 4, 108, 29, P.oakDeep);
    g.box(px - 3, 20, 20, px + 3, 104, 30, P.oakMain);
    // Decorative iron strap bands around post
    for (const by of [36, 94]) {
      g.box(px - 5, by, 20, px + 5, by + 1, 30, P.ironDark, MAT_METAL);
    }
  }

  // Empty side forged-iron storm-lantern brackets (zero baked lanterns)
  buildLanternHook(g, P, 16, -1);
  buildLanternHook(g, P, 131, 1);

  // 2. Lower heavy oak cross-beam & empty claim-registration counter ledge (surfaceTopY = 0.684m)
  g.box(20, 26, 22, 127, 32, 28, P.oakDeep);
  // Corbel support brackets under the front registration ledge
  for (const cx of [28, 60, 88, 120]) {
    g.box(cx - 2, 24, 28, cx + 2, 32, 33, P.oakDeep);
    g.box(cx - 2, 28, 34, cx + 2, 32, 37, P.oakMain);
  }
  // Empty front wooden registration counter ledge flush at y = 36 (36 * 0.019 = 0.684m)
  g.box(18, 33, 28, 129, 35, 39, P.oakMain);
  g.box(20, 35, 29, 127, 36, 38, P.pineTrim);
  g.box(18, 35, 39, 129, 36, 39, P.brassAged ?? P.bronzeAged, MAT_METAL);

  // 3. Locked iron-bound bounty receipt drop-box under right side of ledge (x = 94..122, y = 17..32)
  g.box(94, 17, 28, 122, 32, 38, P.oakDeep);
  // Iron corner binding straps on receipt drop-box
  g.box(94, 17, 28, 96, 32, 39, P.ironDark, MAT_METAL);
  g.box(120, 17, 28, 122, 32, 39, P.ironDark, MAT_METAL);
  g.box(94, 17, 38, 122, 19, 39, P.ironDark, MAT_METAL);
  g.box(94, 30, 38, 122, 32, 39, P.ironDark, MAT_METAL);
  // Hinged front retrieval door panel, brass mail-slot bezel & padlock hasp
  g.box(98, 20, 38, 118, 29, 39, P.oakMain);
  g.box(102, 27, 39, 114, 28, 40, P.brassBright, MAT_METAL);
  g.box(104, 27, 40, 112, 27, 40, P.ironDark, MAT_METAL);
  g.box(113, 22, 39, 116, 25, 40, P.brassBright, MAT_METAL);
  g.box(114, 23, 40, 115, 24, 41, P.ironDark, MAT_METAL);

  // 4. Large empty cork & light-pine posting backboard (x = 20..127, y = 37..94, zero baked posters!)
  // Finished solid rear oak paneling (z = 22..24) with vertical timber battens
  g.box(20, 37, 22, 127, 94, 24, P.oakDeep);
  for (const bx of [38, 56, 74, 92, 110]) {
    g.box(bx - 1, 39, 21, bx + 1, 92, 22, P.oakMain);
  }
  // Molded front deep-oak frame surrounding the empty posting board
  g.box(20, 37, 25, 127, 41, 28, P.oakDeep);
  g.box(20, 91, 25, 127, 94, 28, P.oakDeep);
  g.box(20, 41, 25, 23, 91, 28, P.oakDeep);
  g.box(124, 41, 25, 127, 91, 28, P.oakDeep);
  // Clean empty light-pine / cork posting field (x = 24..123, y = 42..90, z = 25..26)
  g.box(24, 42, 25, 123, 90, 26, P.pineCork);

  // Brass section dividing battens (dividing left / center / right bounty rank bays)
  g.box(56, 42, 26, 57, 90, 27, P.brassBright, MAT_METAL);
  g.box(90, 42, 26, 91, 90, 27, P.brassBright, MAT_METAL);
  g.box(24, 85, 26, 123, 86, 27, P.brassBright, MAT_METAL);
  // Three small empty brass tier header plaques along the top strip
  for (const hx of [40, 74, 107]) {
    g.box(hx - 6, 87, 27, hx + 6, 89, 27, P.bronzeAged, MAT_METAL);
    g.box(hx - 4, 88, 27, hx + 4, 88, 27, P.brassBright, MAT_METAL);
  }

  // 5. Upper fascia header beam & gilded brass guild emblem plaque (y = 95..104)
  g.box(18, 95, 21, 129, 103, 29, P.oakDeep);
  g.box(52, 96, 29, 95, 102, 30, P.bronzeAged, MAT_METAL);
  g.box(55, 97, 30, 92, 101, 31, P.brassBright, MAT_METAL);
  // Central guild crest diamond relief
  g.box(71, 95, 31, 76, 103, 32, P.brassBright, MAT_METAL);
  g.box(72, 97, 32, 75, 101, 32, P.oakDeep);

  // 6. Overhanging pitched slate-shingle gabled roof (y = 104..126, x = 4..143, z = 5..46)
  for (let step = 0; step <= 19; step += 1) {
    const ry = 104 + step;
    const zFront = 45 - step;
    const zRear = 6 + step;
    const shingleMat = step % 3 === 0 ? P.slateLight : P.slateRoof;
    // Front & rear pitched roof slopes
    g.box(4, ry, zFront - 1, 143, ry, zFront + 1, shingleMat);
    g.box(4, ry, zRear - 1, 143, ry, zRear + 1, shingleMat);
    // Side dark-oak bargeboard gable trims
    g.box(4, ry, zRear, 6, ry, zFront, P.oakDeep);
    g.box(141, ry, zRear, 143, ry, zFront, P.oakDeep);
  }
  // Roof ridge cap beam & twin turned brass ridge finials (y = 123..127)
  g.box(4, 123, 24, 143, 125, 27, P.oakDeep);
  g.box(4, 125, 25, 143, 125, 26, P.bronzeAged, MAT_METAL);
  for (const fx of [8, 139]) {
    g.box(fx - 1, 125, 24, fx + 1, 126, 27, P.brassBright, MAT_METAL);
    g.box(fx, 127, 25, fx, 127, 26, P.brassBright, MAT_METAL);
  }
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildBountyBoardVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
