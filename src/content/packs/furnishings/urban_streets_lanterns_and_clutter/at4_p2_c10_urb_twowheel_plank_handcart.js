/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_twowheel_plank_handcart.js
 * Phase 2 (S2_PHASE2) Wave P2A04 Seat neon01 Standalone Atomic Furnishing Module:
 * `c10_urb_twowheel_plank_handcart` - 双轮木板手推货车 (Two-Wheel Timber Plank Handcart).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: street-market thickened pine two-wheel plank handcart with
 *     twin iron-shod eight-spoke wooden wheels and dual front iron-shod parking legs resting flush
 *     on Y = 0, forged-iron undercarriage axle and U-brackets, planked cargo deck (`surfaceTopY =
 *     0.522m`), three-sided removable slotted stake-plank sideboards with open rear loading lip,
 *     extended dual push handles wrapped in anti-slip hemp twine, and a front guild number plaque.
 *  2. Strictly zero baked pickupable cargo or tools (no baked crates, vegetable baskets, linen
 *     sacks, wine jars, barrels, or hand tools); all urban freight loading, surface placement,
 *     cart-pushing control, and plaque inspection bind dynamically via `atomicSpec` (`cargo`,
 *     `storage`, `surface`, `control`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'handcart_bed'` with
 *     `slots === 14`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_twowheel_plank_handcart';

const VS = 0.018; // 18mm thickened pine planks, wrought-iron tire bands & stake sockets
const DIM_X = 68; // 1.224m width across outer wheel hubs
const DIM_Y = 54; // 0.972m max height
const DIM_Z = 104; // 1.872m length from rear loading lip to front handle grips

const CX = 34;
const BED_TOP_GY = 29;
const SURFACE_TOP_Y = +(BED_TOP_GY * VS).toFixed(4); // 0.522m empty plank cargo deck

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    partKey: 'ironshod_spoked_wheels',
    motionKind: 'revolve_x',
    note: 'Dual eight-spoke wrought-iron-shod wheels mounted on forged axle; archived for future articulated rig.',
  }),
  Object.freeze({
    partKey: 'removable_slotted_sideboards',
    motionKind: 'slide_y',
    note: 'Three-sided stake-and-plank side rails seated in iron U-pockets; static single-mesh host in Phase 2.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '双轮木板手推货车',
  nameEn: 'Two-Wheel Timber Plank Handcart',
  lore: '市井街巷常见加厚松木双轮板车，熟铁包箍八辐木轮与前双铁靴驻车支腿同贴地面，三面可拆插板式空置车栏配底部铁轴托架、麻绳缠绕前推双柄及前栏行会编号牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 0.864,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'urban',
    'handcart',
    'market',
    'transport',
    'atomic_host',
    'p2a04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'handcart_bed',
    slots: 14,
    capacityKg: 140,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cart_handles',
      role: 'handcart_push_handles',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(116) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(106) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(120) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_cart_rear',
      role: 'handcart_cargo_load',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-2) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(8) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-6) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_cart_side_east',
      role: 'handcart_side_load',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(56) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(68), y: 0, z: toLocalZ(56) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(82), y: 0, z: toLocalZ(56) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(42),
      hx: +(20 * VS).toFixed(4),
      hz: +(28 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_bed_main',
      kind: 'cargo',
      socket: 'sock_cart_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(42)]),
      accepts: Object.freeze([
        'cargo_crate',
        'produce_basket',
        'grain_sack',
        'wine_jar',
        'market_barrel',
        'merchandise_bundle',
      ]),
      clearanceM: Object.freeze([0.68, 0.62, 0.96]),
    }),
    Object.freeze({
      id: 'storage_cart_bed',
      kind: 'storage',
      socket: 'sock_cart_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(42)]),
      accepts: Object.freeze([
        'cargo_crate',
        'produce_basket',
        'grain_sack',
        'wine_jar',
        'market_barrel',
        'merchandise_bundle',
        'market_goods',
      ]),
      slots: 14,
    }),
    Object.freeze({
      id: 'surface_bed_rear',
      kind: 'surface',
      socket: 'sock_cart_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(28)]),
      accepts: Object.freeze([
        'produce_basket',
        'grain_sack',
        'hand_tool',
        'ledger',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.64, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'surface_bed_front',
      kind: 'surface',
      socket: 'sock_cart_side_east',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(56)]),
      accepts: Object.freeze([
        'produce_basket',
        'grain_sack',
        'cargo_crate',
        'wine_jar',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.64, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'control_push_handles',
      kind: 'control',
      socket: 'sock_cart_handles',
      at: Object.freeze([toLocalX(CX), toLocalY(34), toLocalZ(93)]),
    }),
    Object.freeze({
      id: 'text_guild_plaque',
      kind: 'text',
      socket: 'sock_cart_handles',
      at: Object.freeze([toLocalX(CX), toLocalY(38), toLocalZ(74)]),
    }),
  ]),
});

function assertCleanSemanticKeys(g) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const { cells } = g;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0 && ((cells[i] >>> 24) & 0xff) === matteId) {
      throw new Error(`${entryId}: unexpected matte_voxel cell at index ${i}`);
    }
  }
  const remap = new Uint8Array(g.materialKeys.length + 1);
  const nextKeys = [];
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (i === matteIdx) continue;
    nextKeys.push(g.materialKeys[i]);
    remap[i + 1] = nextKeys.length;
  }
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    cells[i] = (((remap[oldId] || 1) << 24) | (v & 0x00ffffff)) >>> 0;
  }
  g.materialKeys = nextKeys;
  g._matIndexByKey = new Map(nextKeys.map((k, idx) => [k, idx + 1]));
}

function buildWheel(g, x0, x1, hubOutX, hubInX, wheelZ, wheelCy, wheelR, pal) {
  const rOuterSq = wheelR * wheelR;
  const rTireInSq = (wheelR - 1.55) * (wheelR - 1.55);
  const rFelloeInSq = (wheelR - 4.1) * (wheelR - 4.1);
  const rHubSq = 4.2 * 4.2;

  for (let y = 0; y <= wheelCy + wheelR; y += 1) {
    const dy = y - wheelCy;
    for (let z = wheelZ - wheelR; z <= wheelZ + wheelR; z += 1) {
      const dz = z - wheelZ;
      const d2 = dy * dy + dz * dz;
      if (d2 > rOuterSq) continue;

      if (d2 >= rTireInSq) {
        for (let x = x0; x <= x1; x += 1) {
          const isRimEdge = x === x0 || x === x1;
          g.set(x, y, z, isRimEdge ? pal.ironDark : pal.ironMid, 'iron');
        }
        continue;
      }

      if (d2 >= rFelloeInSq) {
        for (let x = x0; x <= x1; x += 1) {
          g.set(x, y, z, ((y + z) & 1) === 0 ? pal.pineMain : pal.pineDark, 'timber');
        }
        continue;
      }

      if (d2 <= rHubSq) {
        const minHx = Math.min(hubOutX, hubInX);
        const maxHx = Math.max(hubOutX, hubInX);
        for (let x = minHx; x <= maxHx; x += 1) {
          const isBand = x === minHx + 1 || x === maxHx - 1;
          g.set(x, y, z, isBand ? pal.ironDark : pal.pineDark, isBand ? 'iron' : 'timber');
        }
      }
    }
  }

  // Eight turned wooden spokes radiating at 45-degree increments
  const midX0 = Math.min(x0 + 1, x1);
  const midX1 = Math.max(x1 - 1, x0);
  for (let s = 0; s < 8; s += 1) {
    const ang = (s * Math.PI) / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let step = 3.5; step <= wheelR - 3.6; step += 0.35) {
      const sy = Math.round(wheelCy + sa * step);
      const sz = Math.round(wheelZ + ca * step);
      for (let x = midX0; x <= midX1; x += 1) {
        g.set(x, sy, sz, step < 6.5 ? pal.pineDark : pal.pineLight, 'timber');
      }
    }
    // Iron tire rivet stud aligned with each spoke end
    const ry = Math.round(wheelCy + sa * (wheelR - 0.8));
    const rz = Math.round(wheelZ + ca * (wheelR - 0.8));
    g.set(x0, ry, rz, pal.ironRivet, 'iron');
    g.set(x1, ry, rz, pal.ironRivet, 'iron');
  }

  // Brass axle linchpin cap on outer hub face
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dy) + Math.abs(dz) <= 1) {
        g.set(hubOutX, wheelCy + dy, wheelZ + dz, pal.brassGold, 'brass');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    pineMain: paint('timber', 0x9b6e3e),
    pineLight: paint('timber', 0xb68550),
    pineDark: paint('timber', 0x6b4726),
    pineAged: paint('timber', 0x825a34),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454e5c),
    ironRivet: paint('metal', 0x677282),
    brassGold: paint('metal', 0xd6a642),
    brassDeep: paint('metal', 0x946a22),
    ropeLight: paint('thatch', 0xc7aa74),
    ropeDark: paint('thatch', 0x9e814f),
    plaqueBg: paint('timber', 0x3b2718),
  };

  // 1. Twin iron-shod eight-spoke wheels grounded flush on Y = 0
  const wheelZ = 44;
  const wheelCy = 18;
  const wheelR = 18;
  buildWheel(g, 5, 8, 2, 10, wheelZ, wheelCy, wheelR, pal);
  buildWheel(g, 59, 62, 65, 57, wheelZ, wheelCy, wheelR, pal);

  // 2. Forged-iron axle, bolster brackets, longitudinal main shafts & cross-bearers
  g.box(4, 17, 43, 64, 20, 46, pal.ironDark, 'iron');
  g.box(10, 18, 43, 58, 19, 46, pal.ironMid, 'iron');

  // Heavy forged-iron axle bolster blocks & U-strap mounts
  for (const bx0 of [12, 51]) {
    g.box(bx0, 19, 41, bx0 + 5, 24, 48, pal.ironDark, 'iron');
    g.box(bx0 + 1, 20, 42, bx0 + 4, 23, 47, pal.ironMid, 'iron');
    // U-bolt rivets under axle
    g.box(bx0 + 1, 16, 42, bx0 + 4, 17, 47, pal.ironRivet, 'iron');
  }

  // Longitudinal thickened pine chassis rails (rear tailgate lip to headboard)
  for (const rx0 of [13, 51]) {
    g.box(rx0, 23, 12, rx0 + 4, 26, 73, pal.pineDark, 'timber');
    g.box(rx0 + 1, 24, 12, rx0 + 3, 26, 73, pal.pineAged, 'timber');
  }

  // Five transverse under-deck cross-bearers with iron tie-plates
  for (const cz of [15, 28, 43, 58, 70]) {
    g.box(12, 22, cz, 56, 26, cz + 3, pal.pineDark, 'timber');
    g.box(13, 22, cz + 1, 55, 23, cz + 2, pal.ironDark, 'iron');
  }

  // Diagonal wrought-iron undercarriage tension braces (6-connected supercover)
  for (let i = 0; i <= 14; i += 1) {
    const gz = 45 + i;
    const gy = Math.round(19 + (i / 14) * 4);
    const prevGy = i > 0 ? Math.round(19 + ((i - 1) / 14) * 4) : gy;
    g.set(17, gy, gz, pal.ironDark, 'iron');
    g.set(50, gy, gz, pal.ironDark, 'iron');
    if (gy !== prevGy) {
      g.set(17, prevGy, gz, pal.ironDark, 'iron');
      g.set(50, prevGy, gz, pal.ironDark, 'iron');
    }
  }

  // 3. Dual front iron-shod parking legs flush on Y = 0 + lower stretcher & knee braces
  for (const lx0 of [14, 51]) {
    // Iron ground wear shoe flush on Y = 0..2
    g.box(lx0, 0, 66, lx0 + 3, 3, 71, pal.ironDark, 'iron');
    g.box(lx0, 2, 66, lx0 + 3, 3, 71, pal.ironMid, 'iron');
    // Vertical pine parking leg up to chassis rail
    g.box(lx0, 3, 67, lx0 + 3, 24, 70, pal.pineDark, 'timber');
    g.box(lx0 + 1, 4, 67, lx0 + 2, 23, 70, pal.pineMain, 'timber');
    // Forged-iron leg-to-rail gusset bracket
    g.box(lx0, 20, 66, lx0 + 3, 24, 71, pal.ironDark, 'iron');
    // Diagonal knee brace back toward cross-bearer
    for (let k = 0; k <= 8; k += 1) {
      const bz = 66 - k;
      const by = 14 + k;
      g.box(lx0, by, bz, lx0 + 3, by + 2, bz + 1, pal.pineAged, 'timber');
    }
  }
  // Horizontal lower stretcher tying front parking legs
  g.box(16, 7, 68, 52, 10, 70, pal.pineDark, 'timber');
  g.box(17, 8, 68, 51, 9, 70, pal.pineMain, 'timber');
  g.box(16, 7, 68, 19, 10, 70, pal.ironDark, 'iron');
  g.box(49, 7, 68, 52, 10, 70, pal.ironDark, 'iron');

  // 4. Thickened pine plank cargo deck (gy = 26..28, empty top at gy = 29 => 0.522m)
  for (let px = 12; px < 56; px += 1) {
    const plankIdx = Math.floor((px - 12) / 5);
    const isSeam = (px - 12) % 5 === 4 && px < 55;
    const plankCol = plankIdx % 2 === 0 ? pal.pineMain : pal.pineLight;
    for (let pz = 12; pz < 72; pz += 1) {
      g.set(px, 26, pz, pal.pineDark, 'timber');
      g.set(px, 27, pz, isSeam ? pal.pineDark : pal.pineAged, 'timber');
      g.set(px, 28, pz, isSeam ? pal.pineAged : plankCol, 'timber');
    }
  }
  // Countersunk iron deck nail heads along cross-bearers
  for (const nz of [16, 29, 44, 59, 70]) {
    for (let nx = 14; nx <= 53; nx += 5) {
      g.set(nx, 28, nz, pal.ironDark, 'iron');
    }
  }
  // Rear wrought-iron loading rub-strip leaving rear completely open
  g.box(12, 26, 12, 56, 29, 13, pal.ironDark, 'iron');
  g.box(13, 28, 12, 55, 29, 13, pal.ironMid, 'iron');

  // 5. Three-sided removable slotted stake-plank sideboards (left, right, front headboard)
  const stakeZs = [13, 28, 43, 57, 70];
  for (const sx0 of [11, 55]) {
    const innerX = sx0 === 11 ? 12 : 54;
    // Vertical stakes + forged-iron U-pocket sockets
    for (const sz of stakeZs) {
      g.box(sx0, 24, sz, sx0 + 2, 30, sz + 3, pal.ironDark, 'iron');
      g.box(sx0, 26, sz + 1, sx0 + 2, 29, sz + 2, pal.ironRivet, 'iron');
      g.box(sx0, 30, sz, sx0 + 2, 47, sz + 3, pal.pineDark, 'timber');
      g.box(sx0, 46, sz, sx0 + 2, 47, sz + 3, pal.ironDark, 'iron');
    }
    // Three spaced horizontal removable pine side planks
    for (const [y0, y1, col] of [
      [30, 34, pal.pineMain],
      [35, 39, pal.pineLight],
      [40, 45, pal.pineMain],
    ]) {
      g.box(innerX, y0, 13, innerX + 2, y1, 72, col, 'timber');
      // Dark beveled top edge on each board
      g.box(innerX, y1 - 1, 13, innerX + 2, y1, 72, pal.pineAged, 'timber');
    }
    // Forged-iron tie-down lashing rings mounted along outer upper rail
    for (const rz of [22, 50]) {
      const ringX = sx0 === 11 ? 10 : 57;
      g.box(ringX, 39, rz, ringX + 1, 42, rz + 3, pal.ironMid, 'iron');
      g.clear(ringX, 40, rz + 1);
    }
  }

  // Front headboard (three horizontal pine planks + end battens + top cap rail)
  for (const [y0, y1, col] of [
    [29, 34, pal.pineMain],
    [35, 39, pal.pineLight],
    [40, 45, pal.pineMain],
  ]) {
    g.box(12, y0, 70, 56, y1, 72, col, 'timber');
  }
  // Chamfered headboard top cap rail & corner iron L-brackets
  g.box(11, 45, 70, 57, 47, 73, pal.pineDark, 'timber');
  g.box(14, 47, 70, 54, 48, 72, pal.pineAged, 'timber');
  for (const cx0 of [11, 54]) {
    g.box(cx0, 29, 70, cx0 + 3, 46, 73, pal.ironDark, 'iron');
    for (const ry of [32, 37, 42]) {
      g.set(cx0 + 1, ry, 72, pal.ironRivet, 'iron');
    }
  }

  // 6. Extended front dual push handles with hemp-rope anti-slip wraps & brass ferrules
  for (let dz = 0; dz <= 26; dz += 1) {
    const gz = 73 + dz;
    const rise = Math.round((dz / 26) * 7);
    const y0 = 24 + rise;
    const y1 = 27 + rise;
    const isRope = dz >= 14 && dz <= 24;
    const isFerrule = dz === 13 || dz === 25;
    for (const hx0 of [13, 51]) {
      let col = pal.pineMain;
      let mat = 'timber';
      if (isFerrule) {
        col = pal.brassDeep;
        mat = 'brass';
      } else if (isRope) {
        col = dz % 2 === 0 ? pal.ropeLight : pal.ropeDark;
        mat = 'thatch';
      }
      g.box(hx0, y0, gz, hx0 + 4, y1, gz + 1, col, mat);
      if (isRope) {
        g.box(hx0 + 1, y0, gz, hx0 + 3, y1 + 1, gz + 1, dz % 2 === 0 ? pal.ropeLight : pal.ropeDark, 'thatch');
      }
    }
  }
  // Front handle spreader cross-bar
  g.box(16, 26, 78, 52, 29, 81, pal.pineDark, 'timber');
  g.box(17, 27, 78, 51, 29, 81, pal.pineAged, 'timber');
  g.box(16, 26, 78, 19, 29, 81, pal.ironDark, 'iron');
  g.box(49, 26, 78, 52, 29, 81, pal.ironDark, 'iron');

  // 7. Front headboard street-guild number plaque (text port target)
  g.box(25, 34, 72, 43, 42, 74, pal.ironDark, 'iron');
  g.box(26, 35, 73, 42, 41, 74, pal.plaqueBg, 'timber');
  // Symmetric brass corner rivets
  g.set(27, 36, 74, pal.brassGold, 'brass');
  g.set(41, 36, 74, pal.brassGold, 'brass');
  g.set(27, 40, 74, pal.brassGold, 'brass');
  g.set(41, 40, 74, pal.brassGold, 'brass');
  // Embossed brass guild numeral glyphs ("IV" street berth stamp)
  g.box(29, 36, 74, 30, 40, 74, pal.brassGold, 'brass');
  g.box(33, 38, 74, 34, 40, 74, pal.brassGold, 'brass');
  g.box(38, 38, 74, 39, 40, 74, pal.brassGold, 'brass');
  g.box(34, 37, 74, 35, 38, 74, pal.brassGold, 'brass');
  g.box(37, 37, 74, 38, 38, 74, pal.brassGold, 'brass');
  g.box(35, 36, 74, 37, 37, 74, pal.brassGold, 'brass');

  assertCleanSemanticKeys(g);
  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0, inspectGrid: undefined };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.14,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
