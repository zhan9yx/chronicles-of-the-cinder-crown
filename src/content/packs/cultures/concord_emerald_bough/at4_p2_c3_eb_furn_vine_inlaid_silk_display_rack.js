/**
 * @file src/content/packs/cultures/concord_emerald_bough/at4_p2_c3_eb_furn_vine_inlaid_silk_display_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A10 Seat 1 Standalone Atomic Furnishing Module:
 * `c3_eb_furn_vine_inlaid_silk_display_rack` - 翡翠枝契约藤蔓镶嵌丝绸陈列架 (Vine-Inlaid Silk Display Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: Emerald Bough sylvan bentwood silk-drape display rack
 *     with carved arched tree-root anti-damp sled bases resting flush on Y = 0, twin slender
 *     sinuous uprights inlaid with silver-and-gold vine filigree and openwork leaf-vein corner
 *     brackets, three stair-stepped satin-polished empty silk-hanging crossbars, a front empty
 *     hollowed scroll-bolt cradle trough (`surfaceTopY = 0.216m`), and a leaf-engraved bronze
 *     plaque on the front plinth.
 *  2. Strictly zero baked pickupable fabrics or notions (no baked silk bolts, brocade drapes,
 *     shears, measuring rules, thread spools, or ornaments); all tiered silk display, bolt
 *     staging, scroll storage, and plaque inspection bind dynamically via `atomicSpec`
 *     (`display`, `storage`, `surface`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'silk_display_rack'`
 *     with `slots === 8`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_eb_furn_vine_inlaid_silk_display_rack';

const VS = 0.018; // 18mm living bentwood roots, silver-gold vine inlays & openwork leaf brackets
const DIM_X = 88; // 1.584m width
const DIM_Y = 108; // 1.944m height including arched vine crest finial
const DIM_Z = 44; // 0.792m depth for stair-stepped silk bars & front scroll trough

const CX = 44;
const TRAY_TOP_GY = 12;
const SURFACE_TOP_Y = +(TRAY_TOP_GY * VS).toFixed(4); // 0.216m front empty bolt-scroll cradle trough

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '翡翠枝契约藤蔓镶嵌丝绸陈列架',
  nameEn: 'Vine-Inlaid Bentwood Silk Display Rack',
  lore: '翡翠枝林地曲木工艺精雕而成的丝绸陈列架，弧形树根防潮雕花底座稳贴地面，双侧蜿蜒镶银镶金藤蔓细柱配镂空叶脉角撑，承托三层阶梯式光滑空置挂绸横杆、前侧空置收卷托槽与叶纹青铜铭牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.926,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'cultures',
    'concord_emerald_bough',
    'display_shelf',
    'silk_rack',
    'bentwood',
    'atomic_host',
    'p2a10',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'silk_display_rack',
    slots: 8,
    capacityKg: 32,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_front',
      role: 'silk_display_rack_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(46) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(62) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(31),
      hx: +(26 * VS).toFixed(4),
      hz: +(5 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_silk_bar_low',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(42), toLocalZ(28)]),
      accepts: Object.freeze([
        'silk_bolt',
        'brocade_drape',
        'velvet_scarf',
        'ceremonial_robe',
        'linen_sheet',
        'ribbon',
        'tassel',
        'pouch',
        'scroll',
      ]),
      clearanceM: Object.freeze([1.06, 0.50, 0.22]),
    }),
    Object.freeze({
      id: 'display_silk_bar_mid',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(68), toLocalZ(21)]),
      accepts: Object.freeze([
        'silk_bolt',
        'brocade_drape',
        'velvet_scarf',
        'ceremonial_robe',
        'linen_sheet',
        'ribbon',
        'tassel',
        'pouch',
        'scroll',
      ]),
      clearanceM: Object.freeze([1.06, 0.56, 0.22]),
    }),
    Object.freeze({
      id: 'display_silk_bar_high',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(93), toLocalZ(14)]),
      accepts: Object.freeze([
        'silk_bolt',
        'brocade_drape',
        'velvet_scarf',
        'ceremonial_robe',
        'linen_sheet',
        'ribbon',
        'tassel',
        'pouch',
        'scroll',
      ]),
      clearanceM: Object.freeze([1.06, 0.62, 0.22]),
    }),
    Object.freeze({
      id: 'surface_scroll_cradle_trough',
      kind: 'surface',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(31)]),
      accepts: Object.freeze([
        'silk_bolt',
        'brocade_roll',
        'tailor_shears',
        'measuring_rule',
        'thread_spool',
        'shears',
        'tailor_tool',
      ]),
      clearanceM: Object.freeze([0.96, 0.34, 0.22]),
    }),
    Object.freeze({
      id: 'storage_bolt_cradle',
      kind: 'storage',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(31)]),
      accepts: Object.freeze([
        'silk_bolt',
        'brocade_roll',
        'brocade_drape',
        'thread_spool',
        'ceremonial_robe',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'text_leaf_bronze_plaque',
      kind: 'text',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(7), toLocalZ(39)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    woodMain: paint('timber', 0x7b5638),
    woodLight: paint('timber', 0x9c734e),
    woodDark: paint('timber', 0x4d331f),
    woodSatin: paint('timber', 0xb68d64),
    silverBright: paint('metal', 0xdde8f2),
    silverMid: paint('metal', 0x9eb4c8),
    goldWarm: paint('metal', 0xd8ad4c),
    goldBright: paint('metal', 0xf0cc74),
    bronzePlaque: paint('metal', 0x8c6334),
    emeraldLeaf: paint('glaze', 0x2e7d57),
    emeraldBright: paint('glaze', 0x4aa374),
  };

  // 1. Carved arched tree-root anti-damp sled bases grounded flush on Y = 0
  for (const [rx0, isWest] of [[9, true], [73, false]]) {
    // Arched living-wood root runners spanning gz = 4..40 with clawed toes flush on Y = 0
    for (let gz = 4; gz <= 40; gz += 1) {
      const u = (gz - 22) / 18;
      const archBottom = Math.max(0, Math.round(4 * (1 - u * u)));
      const archTop = Math.round(9 + 2 * (1 - u * u));
      for (let gy = archBottom; gy <= archTop; gy += 1) {
        const isToe = gy <= 2 && (gz <= 9 || gz >= 35);
        const isVine = gy === archTop && gz % 4 === 0;
        g.box(rx0, gy, gz, rx0 + 6, gy + 1, gz + 1, isToe ? pal.woodDark : (isVine ? pal.silverMid : pal.woodMain), isToe ? 'timber' : (isVine ? 'metal' : 'timber'));
      }
      // Outward flared root toe scrollwork at front & rear feet (Y = 0..2)
      if (gz <= 8 || gz >= 36) {
        const flareX = isWest ? rx0 - 2 : rx0 + 6;
        g.box(flareX, 0, gz, flareX + 2, 2, gz + 1, pal.woodDark, 'timber');
        g.set(flareX, 2, gz, pal.goldWarm, 'brass');
      }
    }
  }

  // Connecting low curved hardwood plinth deck & front empty bolt-scroll cradle trough
  g.box(14, 5, 11, 74, 10, 38, pal.woodDark, 'timber');
  g.box(15, 7, 12, 73, 10, 37, pal.woodMain, 'timber');
  // Front empty concave scroll-bolt cradle trough (gz = 25..37, gy = 10..15, top floor at gy = 12)
  g.box(16, 10, 25, 72, 15, 37, pal.woodMain, 'timber');
  // Hollow out the trough interior cleanly via clearBox (zero baked silk bolts!)
  g.clearBox(18, 12, 27, 70, 16, 35);
  // Smooth satin floor inside cradle trough with inlaid gold-and-silver separator ribs
  g.box(18, 11, 27, 70, 12, 35, pal.woodSatin, 'timber');
  for (const ribX of [28, 44, 60]) {
    g.box(ribX, 11, 27, ribX + 1, 13, 35, pal.goldWarm, 'brass');
  }
  // Scalloped bronze-trimmed front lip along scroll trough
  g.box(16, 14, 36, 72, 15, 37, pal.woodLight, 'timber');
  g.box(18, 14, 37, 70, 15, 38, pal.silverMid, 'metal');

  // Leaf-engraved bronze plaque centered on front plinth apron (`text_leaf_bronze_plaque`)
  g.box(35, 5, 37, 53, 11, 39, pal.bronzePlaque, 'metal');
  g.box(36, 6, 38, 52, 10, 39, pal.goldWarm, 'brass');
  // Stylized emerald-and-gold leaf motif in plaque center
  g.box(40, 7, 38, 48, 9, 39, pal.emeraldLeaf, 'glaze');
  g.box(42, 7, 38, 46, 9, 39, pal.goldBright, 'brass');

  // 2. Twin slender sinuous vine-inlaid bentwood uprights (West & East) sweeping smoothly back with height
  // Upright Z-curve smoothly tracks the 3 stepped silk rails: gz=28 at gy=41, gz=21 at gy=67, gz=14 at gy=92
  function uprightZ(gy) {
    if (gy <= 40) return Math.round(24 + ((gy - 10) / 30) * 4);
    const t = Math.min(1, (gy - 40) / 52);
    return Math.round(28 - t * 14);
  }

  for (const [ux0, isWest] of [[10, true], [74, false]]) {
    for (let gy = 9; gy <= 97; gy += 1) {
      const zc = uprightZ(gy);
      // Slight gentle inward botanical taper near top
      const xShift = gy > 72 ? (isWest ? Math.round(((gy - 72) / 25) * 2) : -Math.round(((gy - 72) / 25) * 2)) : 0;
      const gx0 = ux0 + xShift;
      g.box(gx0, gy, zc - 2, gx0 + 4, gy + 1, zc + 2, pal.woodMain, 'timber');
      g.box(gx0 + 1, gy, zc - 1, gx0 + 3, gy + 1, zc + 1, pal.woodLight, 'timber');

      // Spiraling silver-and-gold vine inlay wrapping around each upright
      const phase = (gy % 12) / 12;
      const vx = gx0 + Math.round((Math.sin(phase * Math.PI * 2) * 0.5 + 0.5) * 3);
      const vz = zc + Math.round(Math.cos(phase * Math.PI * 2) * 1.6);
      g.set(vx, gy, vz, gy % 6 === 0 ? pal.goldBright : pal.silverBright, gy % 6 === 0 ? 'brass' : 'metal');
      if (gy % 9 === 0) {
        // Tiny inlaid emerald-jade leaf bud
        g.set(isWest ? gx0 : gx0 + 3, gy, zc + 2, pal.emeraldBright, 'glaze');
      }
    }

    // Rear stabilizing diagonal curved root-brace from rear sled (gz = 10) up to mid-upright (gy = 56)
    for (let gy = 9; gy <= 56; gy += 1) {
      const t = (gy - 9) / 47;
      const bz = Math.round(9 + t * (uprightZ(56) - 9));
      g.box(ux0 + 1, gy, bz - 1, ux0 + 3, gy + 1, bz + 1, pal.woodDark, 'timber');
      if (gy % 5 === 0) g.set(ux0 + 1, gy, bz - 1, pal.silverMid, 'metal');
    }
  }

  // 3. Three stair-stepped satin-polished empty silk-hanging crossbars + openwork leaf-vein brackets
  const barSpecs = [
    { y: 40, z: 28 },
    { y: 66, z: 21 },
    { y: 91, z: 14 },
  ];

  for (const { y: by, z: bz } of barSpecs) {
    // Smooth cylindrical satin-polished empty wooden silk crossbar (gx = 13..75)
    g.box(13, by, bz - 1, 75, by + 3, bz + 2, pal.woodSatin, 'timber');
    g.box(13, by + 2, bz, 75, by + 3, bz + 1, pal.woodLight, 'timber');
    // Silver-and-gold leaf ferrule endcaps where bar meets uprights
    for (const ex0 of [12, 73]) {
      g.box(ex0, by, bz - 2, ex0 + 3, by + 3, bz + 2, pal.silverBright, 'metal');
      g.set(ex0 + 1, by + 2, bz + 1, pal.goldBright, 'brass');
    }

    // Openwork leaf-vein curved corner brackets beneath both ends of each crossbar
    for (const [startX, dir] of [[14, 1], [73, -1]]) {
      for (let i = 0; i <= 10; i += 1) {
        const bx = startX + dir * i;
        const arcDrop = Math.round(((10 - i) * (10 - i)) / 10);
        const gy = by - 1 - arcDrop;
        g.set(bx, gy, bz, pal.goldWarm, 'brass');
        g.set(bx, gy, bz + 1, pal.woodDark, 'timber');
        // Delicate openwork inner leaf-vein rib every 3 voxels (leaving clean open air gaps!)
        if (i === 3 || i === 6) {
          for (let ry = gy + 1; ry < by; ry += 1) {
            g.set(bx, ry, bz, pal.silverMid, 'metal');
          }
          g.set(bx, Math.round((gy + by) * 0.5), bz + 1, pal.emeraldBright, 'glaze');
        }
      }
    }
  }

  // 4. Arched twin vine-and-leaf crown crest above the top bar (`gy = 93..107`, `gz = 13..16`)
  for (let gx = 14; gx <= 74; gx += 1) {
    const u = (gx - CX) / 30;
    const archY = Math.round(104 - u * u * 10);
    g.box(gx, archY, 13, gx + 1, archY + 2, 16, pal.woodMain, 'timber');
    if (gx % 3 === 0) {
      g.set(gx, archY + 1, 15, pal.silverBright, 'metal');
    }
    if (gx % 6 === 0 && Math.abs(gx - CX) > 5) {
      g.set(gx, archY - 1, 14, pal.emeraldLeaf, 'glaze');
    }
  }
  // Central carved emerald-bough leaf & gold finial crest at arch apex
  g.box(41, 102, 13, 47, 106, 16, pal.goldWarm, 'brass');
  g.box(42, 103, 13, 46, 107, 16, pal.emeraldBright, 'glaze');
  g.set(43, 107, 14, pal.goldBright, 'brass');
  g.set(44, 107, 14, pal.goldBright, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.66,
    metalness: 0.24,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
