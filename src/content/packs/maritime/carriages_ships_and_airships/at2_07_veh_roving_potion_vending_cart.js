/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_roving_potion_vending_cart.js
 * AT2-07 Seat 6 Standalone Atomic Vehicle Module:
 * `c11_veh_roving_potion_vending_cart` - 游商药剂贩售推车 (Roving Potion Vending Cart).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: two-wheeled hand-pushed dark-walnut apothecary vending cart
 *     with twin iron-tired 12-spoke wooden wheels and twin front support legs resting flush
 *     on Y = 0, twin rear curved push-handles, lower brass-buckled shockproof herb & reagent
 *     storage cabinet (`door_herb_cabinet_rear`), front engraved brass potion price plaque,
 *     clear waist-height vending counter (`surfaceTopY = 0.92m`), two-tier stepped perforated
 *     anti-slip wooden potion bottle display racks with brass retaining rails, and a four-post
 *     striped emerald-and-gold fabric awning roof with legal top-pinned `clothParts` valances.
 *  2. Strictly zero baked pickupable goods (no baked potion bottles, alchemy flasks, strongboxes,
 *     lanterns, or dried herb bundles); all displayed elixirs, counter tools, and stored herbs
 *     bind dynamically via `atomicSpec` (`display`, `surface`, `storage`, `text`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === 16`, flush wheel-and-leg
 *     grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_roving_potion_vending_cart';

const VS = 0.02; // 20mm apothecary joinery and wheelwright grain
const DIM_X = 78; // 1.56m width
const DIM_Y = 114; // 2.28m height
const DIM_Z = 108; // 2.16m length including rear push-handles

const CX = 39;
const SURFACE_TOP_Y = +(46 * VS).toFixed(4); // 0.92m clear walnut vending counter top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(68), toLocalY(95), toLocalZ(50)]),
    size: Object.freeze([1.32, 0.24]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0x16654a,
    pin: 'top',
    amplitude: 0.06,
    phase: 0,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(10), toLocalY(95), toLocalZ(50)]),
    size: Object.freeze([1.32, 0.24]),
    rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
    tint: 0xdca23a,
    pin: 'top',
    amplitude: 0.06,
    phase: 0.9,
  }),
]);
const CLOTH_PARTS = clothParts;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'potion_cart_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 25,
    note: 'Dry sealed lower walnut cabinet void under vending counter.',
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([1.56, 2.28, 2.16]),
      options: Object.freeze(['potion_cart_plan']),
    }),
    Object.freeze({
      id: 'awning_post_slot',
      kind: 'wall',
      at: Object.freeze([0, 0, 0.15]),
      yaw: 0,
      sizeM: Object.freeze([1.0, 1.8, 0.2]),
      options: Object.freeze(['walnut_awning_frame']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'potion_cart_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'cart_vending_bay',
          floorId: 0,
          floorY: 0,
          ceiling: 1.95,
          kind: 'counter',
          x: 0,
          z: 0.15,
          hx: 0.65,
          hz: 0.55,
        }),
        Object.freeze({
          roomId: 'cart_handle_aisle',
          floorId: 0,
          floorY: 0,
          ceiling: 1.95,
          kind: 'aisle',
          x: 0,
          z: -0.65,
          hx: 0.55,
          hz: 0.25,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'aisle_to_vending',
          kind: 'doorway',
          from: 'cart_handle_aisle',
          to: 'cart_vending_bay',
          points: Object.freeze([
            Object.freeze([0, 0, -0.55]),
            Object.freeze([0, 0, -0.1]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_vending_counter',
          kind: 'display',
          at: Object.freeze([0, 0, 0.15]),
        }),
        Object.freeze({
          id: 't_handle_stance',
          kind: 'operate',
          at: Object.freeze([0, 0, -0.65]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'awning_post_slot', roomId: 'cart_vending_bay' }),
      ]),
    }),
    Object.freeze({
      id: 'walnut_awning_frame',
      kind: 'wall',
      material: 'walnut_timber',
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'wheel_left_axle',
    kind: 'spoked_cart_wheel',
    node: 'wheel_left',
    pivotMeters: [toLocalX(7), toLocalY(18), toLocalZ(44)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_right_axle',
    kind: 'spoked_cart_wheel',
    node: 'wheel_right',
    pivotMeters: [toLocalX(71), toLocalY(18), toLocalZ(44)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'door_herb_cabinet_rear_hinge',
    kind: 'shockproof_herb_cabinet_door',
    node: 'door_herb_cabinet_rear',
    pivotMeters: [toLocalX(20), toLocalY(32), toLocalZ(20)],
    axis: 'y',
    swingDeg: 105,
  }),
]);

export const kineticParts = Object.freeze(
  KINETIC_METADATA.filter((p) => p.kind === 'spoked_cart_wheel')
);

export const spec = Object.freeze({
  id: entryId,
  name: '游商药剂贩售推车',
  nameEn: 'Roving Potion Vending Cart',
  lore: '双只包铁十二辐条木轮与前端双撑脚齐平贴地，后置深胡桃木双把手推杆，下层设铜扣防震药材储物柜与车前黄铜价目铭牌，台面配空置阶梯多孔防滑药瓶陈列架，四柱撑起翠金条纹布遮阳顶棚。',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'land_carriage',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 2.24,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'c11',
    'vehicle',
    'land_carriage',
    'potion_cart',
    'vending_cart',
    'atomic_host',
    'at2_07',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_display_front_east',
    role: 'potion_display_rack',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(84), y: 0, z: toLocalZ(42) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(72), y: 0, z: toLocalZ(42) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(86), y: 0, z: toLocalZ(42) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'sock_counter_front',
    role: 'vending_counter_surface',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(98) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(88) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(100) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_herb_cabinet_rear',
    role: 'herb_storage_cabinet',
    part: 'door_herb_cabinet_rear',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-2) }),
      facingRad: 0,
      yaw: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(10) }),
      facingRad: 0,
      yaw: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-4) }),
      facingRad: 0,
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_price_plaque_front',
    role: 'price_list_plaque',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(96) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(86) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(98) }),
      facingRad: Math.PI,
      yaw: Math.PI,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 42,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_herb_cabinet_rear',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 105]),
      pivot: Object.freeze([toLocalX(20), toLocalY(32), toLocalZ(20)]),
    }),
  ]),
  interactionSockets,
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(67),
      hx: +(24 * VS).toFixed(4),
      hz: +(12 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_potion_rack_lower',
      kind: 'display',
      socket: 'sock_display_front_east',
      at: Object.freeze([toLocalX(CX), toLocalY(54), toLocalZ(44)]),
      accepts: Object.freeze([
        'potion_bottle',
        'elixir_flask',
        'herb_jar',
        'salve_tin',
      ]),
      clearanceM: Object.freeze([0.84, 0.34, 0.24]),
    }),
    Object.freeze({
      id: 'display_potion_rack_upper',
      kind: 'display',
      socket: 'sock_display_front_east',
      at: Object.freeze([toLocalX(CX), toLocalY(63), toLocalZ(30)]),
      accepts: Object.freeze([
        'potion_bottle',
        'elixir_flask',
        'tincture_vial',
        'alchemy_flask',
      ]),
      clearanceM: Object.freeze([0.84, 0.36, 0.24]),
    }),
    Object.freeze({
      id: 'surface_vending_counter',
      kind: 'surface',
      socket: 'sock_counter_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(67)]),
      accepts: Object.freeze([
        'potion_bottle',
        'coin_box',
        'mortar_pestle',
        'herb_bundle',
        'lantern',
      ]),
      clearanceM: Object.freeze([0.92, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'storage_herb_cabinet',
      kind: 'storage',
      socket: 'sock_herb_cabinet_rear',
      node: 'door_herb_cabinet_rear',
      at: Object.freeze([toLocalX(CX), toLocalY(32), toLocalZ(20)]),
      accepts: Object.freeze([
        'potion_bottle',
        'dried_herb',
        'alchemy_reagent',
        'glass_vial',
        'coin_pouch',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'text_potion_price_plaque',
      kind: 'text',
      socket: 'sock_price_plaque_front',
      at: Object.freeze([toLocalX(CX), toLocalY(34), toLocalZ(82)]),
    }),
  ]),
});

function setCell(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col, mat);
}

function stampStrand(g, pts, col, r, mat = 'timber') {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  }
}

function stampSpokedWheelX(g, cx, cy, cz, radius, width, woodCol, ironCol, brassCol) {
  const halfW = Math.floor(width / 2);
  const rInner = radius - 2.6;
  const rTire = radius - 1.0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d = Math.hypot(dy, dz);
      if (d >= rInner && d <= radius + 0.15) {
        const isTire = d >= rTire;
        const col = isTire ? ironCol : woodCol;
        const mat = isTire ? 'brass' : 'timber';
        for (let dx = -halfW; dx <= halfW; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, col, mat);
        }
      } else if (d <= 3.2) {
        for (let dx = -halfW - 1; dx <= halfW + 1; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, d <= 1.8 ? brassCol : ironCol, 'brass');
        }
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const ey = cy + Math.sin(ang) * (radius - 1.8);
    const ez = cz + Math.cos(ang) * (radius - 1.8);
    stampStrand(
      g,
      [
        [cx, cy, cz],
        [cx, ey, ez],
      ],
      woodCol,
      0.85,
      'timber'
    );
  }
}

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'glass', 'brass', 'fabric'],
  });

  const walnutDark = paint('timber', 0x3b2416);
  const walnutMain = paint('timber', 0x5c3923);
  const cherryWarm = paint('timber', 0x85502e);
  const plumPanel = paint('silk', 0x4b2459);
  const ironDark = paint('metal', 0x242832);
  const ironGunmetal = paint('metal', 0x3d4452);
  const brass = paint('metal', 0xdca53e);
  const copper = paint('metal', 0xb86c35);
  const awningEmerald = paint('silk', 0x16654a);
  const awningGold = paint('silk', 0xdca23a);
  const awningTrim = paint('silk', 0x8c2f39);

  // 1. Twin iron-tired 12-spoke wooden wheels & twin front support legs flush on Y = 0
  stampSpokedWheelX(g, 7, 18, 44, 18, 4, walnutMain, ironDark, brass);
  stampSpokedWheelX(g, 71, 18, 44, 18, 4, walnutMain, ironDark, brass);
  // Forged-iron main axle & leaf-spring bolsters
  g.box(6, 17, 43, 72, 19, 45, ironDark, 'brass');
  for (const sx of [17, 58]) {
    g.box(sx, 18, 22, sx + 3, 21, 80, walnutDark, 'timber');
  }
  // Twin front walnut support legs with iron floor pads strictly flush at Y = 0 (z=74..78)
  for (const lx of [17, 57]) {
    g.box(lx, 0, 74, lx + 4, 2, 78, ironDark, 'brass');
    g.box(lx + 1, 2, 75, lx + 3, 20, 77, walnutDark, 'timber');
    g.box(lx, 17, 74, lx + 4, 20, 78, brass, 'brass');
    // Diagonal brace from support leg to axle frame
    stampStrand(
      g,
      [
        [lx + 2, 8, 75],
        [lx + 2, 19, 58],
      ],
      walnutMain,
      1.1,
      'timber'
    );
  }

  // 2. Twin rear curved walnut push-handles (`-Z`, z=2..22, y=38..42)
  for (const hx of [20, 56]) {
    stampStrand(
      g,
      [
        [hx, 36, 22],
        [hx, 40, 12],
        [hx, 41, 3],
      ],
      walnutMain,
      1.5,
      'timber'
    );
    g.box(hx - 1, 39, 2, hx + 2, 43, 5, brass, 'brass');
  }
  g.box(20, 39, 13, 58, 41, 15, walnutDark, 'timber');

  // 3. Lower brass-buckled shockproof herb & reagent storage cabinet (x=14..64, y=20..44, z=20..80)
  g.box(14, 20, 20, 64, 44, 80, walnutDark, 'timber');
  // Decorative recessed plum-velvet side wainscot panels & brass trim studs
  g.box(13, 25, 25, 15, 39, 75, plumPanel, 'fabric');
  g.box(63, 25, 25, 65, 39, 75, plumPanel, 'fabric');
  // Forged-iron vertical corner brackets & brass corner rivets
  for (const [cx0, cz0] of [
    [13, 19],
    [62, 19],
    [13, 78],
    [62, 78],
  ]) {
    g.box(cx0, 20, cz0, cx0 + 3, 45, cz0 + 3, ironDark, 'brass');
    setCell(g, cx0 + 1, 24, cz0 + (cz0 > 50 ? 3 : 0), brass, 'brass');
    setCell(g, cx0 + 1, 40, cz0 + (cz0 > 50 ? 3 : 0), brass, 'brass');
  }
  // Rear double cabinet doors (`door_herb_cabinet_rear`, z=19..21) with copper-brass buckles
  g.box(19, 23, 19, 59, 41, 21, walnutMain, 'timber');
  g.box(38, 23, 19, 40, 41, 20, walnutDark, 'timber'); // center seam
  g.box(34, 31, 18, 37, 35, 20, brass, 'brass');
  g.box(41, 31, 18, 44, 35, 20, brass, 'brass');
  for (const hy of [26, 38]) {
    g.box(18, hy, 19, 23, hy + 2, 20, copper, 'brass');
    g.box(55, hy, 19, 60, hy + 2, 20, copper, 'brass');
  }

  // 4. Front engraved brass potion price plaque (`text_potion_price_plaque`, z=80..82, x=23..55, y=27..41)
  g.box(22, 26, 79, 56, 42, 81, ironDark, 'brass');
  g.box(24, 28, 81, 54, 40, 82, brass, 'brass');
  g.box(26, 37, 82, 52, 39, 83, copper, 'brass'); // header bar
  g.box(27, 34, 82, 47, 35, 83, ironDark, 'brass');
  g.box(27, 32, 82, 49, 33, 83, ironDark, 'brass');
  g.box(27, 30, 82, 43, 31, 83, ironDark, 'brass');

  // 5. Clear waist-height vending counter (`SURFACE_TOP_Y = 46 * VS = 0.92m`)
  g.box(12, 44, 18, 66, 46, 82, cherryWarm, 'timber');
  g.box(11, 44, 17, 67, 45, 83, walnutDark, 'timber'); // chamfered bullnose edge
  // Brass counter-front retaining trim lip (z=80..82)
  g.box(14, 46, 80, 64, 47, 81, brass, 'brass');

  // 6. Empty 2-tier stepped perforated anti-slip wooden potion display racks (z=22..52, ZERO baked bottles!)
  // Side walnut cheek walls supporting the stepped rack
  g.box(15, 46, 22, 18, 66, 52, walnutDark, 'timber');
  g.box(60, 46, 22, 63, 66, 52, walnutDark, 'timber');
  // Lower rack tier (z=38..50, y=46..54) with 6 carved circular bottle cradles
  g.box(18, 46, 38, 60, 54, 50, walnutMain, 'timber');
  for (let i = 0; i < 6; i++) {
    const holeX = 22 + i * 7;
    g.clearBox(holeX - 1, 51, 42, holeX + 2, 55, 46);
  }
  // Brass anti-slip front guard rail for lower rack
  g.box(18, 56, 50, 60, 57, 51, brass, 'brass');
  g.box(38, 54, 50, 40, 57, 51, brass, 'brass');
  // Upper rack tier (z=24..38, y=46..63) with 6 carved circular bottle cradles
  g.box(18, 46, 24, 60, 63, 38, walnutMain, 'timber');
  for (let i = 0; i < 6; i++) {
    const holeX = 22 + i * 7;
    g.clearBox(holeX - 1, 60, 29, holeX + 2, 64, 33);
  }
  // Brass anti-slip front guard rail & carved back rail for upper rack
  g.box(18, 65, 38, 60, 66, 39, brass, 'brass');
  g.box(38, 63, 38, 40, 66, 39, brass, 'brass');
  g.box(16, 63, 22, 62, 67, 24, walnutDark, 'timber');

  // 7. Four turned walnut corner canopy posts & striped emerald-and-gold pitched fabric awning roof
  for (const [px, pz] of [
    [15, 20],
    [60, 20],
    [15, 76],
    [60, 76],
  ]) {
    g.box(px, 46, pz, px + 3, 97, pz + 3, walnutDark, 'timber');
    g.box(px - 1, 46, pz - 1, px + 4, 49, pz + 4, brass, 'brass');
    g.box(px - 1, 93, pz - 1, px + 4, 96, pz + 4, brass, 'brass');
  }
  // Top perimeter eaves frame & diagonal walnut corner brackets
  g.box(14, 95, 19, 64, 98, 22, walnutDark, 'timber');
  g.box(14, 95, 75, 64, 98, 78, walnutDark, 'timber');
  g.box(14, 95, 19, 17, 98, 78, walnutDark, 'timber');
  g.box(61, 95, 19, 64, 98, 78, walnutDark, 'timber');
  // Decorative small corner copper eave bells (structural metalwork, not pickupable goods)
  for (const [bx, bz] of [
    [12, 18],
    [66, 18],
    [12, 80],
    [66, 80],
  ]) {
    g.box(bx - 1, 91, bz - 1, bx + 1, 94, bz + 1, brass, 'brass');
  }
  // Pitched striped fabric awning roof (x=9..69, z=15..83, y=95..111)
  for (let z = 15; z <= 83; z++) {
    const stripe = Math.floor((z - 15) / 6) % 2 === 0;
    const isTrimZ = z <= 17 || z >= 81;
    for (let x = 9; x <= 69; x++) {
      const dist = Math.abs(x - CX);
      const roofY = Math.round(110 - dist * 0.48);
      const isTrimX = x <= 11 || x >= 67;
      const col = isTrimZ || isTrimX ? awningTrim : stripe ? awningEmerald : awningGold;
      g.box(x, roofY, z, x, roofY + 1, z, col, 'fabric');
    }
  }
  // Carved walnut ridge pole & twin brass finial spires atop awning ridge
  g.box(CX - 1, 110, 15, CX + 1, 112, 83, walnutDark, 'timber');
  g.box(CX - 1, 111, 14, CX + 1, 113, 17, brass, 'brass');
  g.box(CX - 1, 111, 81, CX + 1, 113, 84, brass, 'brass');

  opts?.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const handle = finish(resolvedId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts,
    kineticMetadata: KINETIC_METADATA,
  });

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_roving_potion_vending_cart', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
