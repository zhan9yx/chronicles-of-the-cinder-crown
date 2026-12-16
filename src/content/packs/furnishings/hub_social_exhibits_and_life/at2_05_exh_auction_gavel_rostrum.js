/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_05_exh_auction_gavel_rostrum.js
 * AT2-05 Seat 6 Standalone Atomic Furnishing Module:
 * `c9_exh_auction_gavel_rostrum` - 拍卖槌宣讲高台 (Auctioneer's Gavel Rostrum).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: stepped deep-oak auctioneer rostrum resting flush on Y = 0
 *     with stone plinth base, rear two-tier carpeted auctioneer footsteps with brass nosing,
 *     semi-octagonal paneled walnut body, front sculpted brass balance-scales heraldic relief
 *     plaque framed by crimson velvet trim, overhanging oak counter with slanted book-stop
 *     lectern, empty circular brass-rimmed sounding-block pad, left velvet-lined featured-lot
 *     display tray, right-cheek empty vertical bid-paddle slot rack, and a rear locked
 *     auction-registry drawer (`drawer_auction_registry`).
 *  2. Strictly zero baked pickupable goods (no baked wooden gavel, bid paddles, open ledger,
 *     hand bell, or auctioned exhibits); all hosting tools, paddles, ledgers, and featured lots
 *     bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_auction_gavel_rostrum';

const VS = 0.016; // 16mm fine civic oak & brass rostrum joinery
const DIM_X = 96; // 1.536m width
const DIM_Y = 86; // 1.376m height
const DIM_Z = 82; // 1.312m depth
const CX = 48;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(68 * VS).toFixed(4); // 1.088m main rostrum counter height

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'auction_registry_drawer_slide',
    kind: 'locked_sliding_drawer',
    node: 'drawer_auction_registry',
    pivotMeters: [0.0, toLocalY(36), toLocalZ(58)],
    axis: 'z',
    travelMeters: 0.26,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '拍卖槌宣讲高台',
  nameEn: 'Auctioneer Gavel Rostrum',
  category: 'furnishing',
  subCategory: 'civic_rostrum_desk',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(78 * VS).toFixed(3),
  purchaseCostGp: 128,
  actionId: 'bid_at_auction_rostrum',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 4,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 3,
    provenanceEligible: true,
    familyId: 'hub_guild_social_fixture',
    variantId: 'auction_gavel_rostrum_atomic',
    appearanceSignature: 'stepped_dark_oak_rostrum_brass_relief_crest_sounding_pad_paddle_rack',
    biomeTags: Object.freeze(['coastal_harbor', 'urban_citadel']),
    cultureTags: Object.freeze(['freeport_maritime', 'copperanvil_guild']),
    hubAnchorTag: 'hub_grand_freeport',
    interactionPurpose: 'hub_auction_bidding',
  }),
  palette: Object.freeze({
    stoneDark: 0x42454f,
    stoneMain: 0x6e7382,
    woodDark: 0x3d2618,
    woodMain: 0x69432b,
    woodLight: 0x996745,
    ironDark: 0x262930,
    brass: 0xebc04d,
    bronze: 0xa37435,
    velvetA: 0x8f2432,
    velvetB: 0xb83546,
  }),
  tags: Object.freeze(['furnishings', 'hub_social', 'auction', 'counter', 'rostrum', 'atomic_v2']),
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  const sinH = round4(Math.sin(half));
  const cosH = round4(Math.cos(half));
  const cosY = round4(Math.cos(yawRad));
  const sinY = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Math.abs(yawRad) < 1e-6
      ? IDENTITY_QUAT
      : Object.freeze({ x: 0, y: sinH, z: 0, w: cosH }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosY, 0, -sinY, 0,
      0, 1, 0, 0,
      sinY, 0, cosY, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad, part = null) {
  const base = {
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: 'feet',
    approachRadius: 0.66,
    facingTolerance: 0.35,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
  if (part) base.part = part;
  return Object.freeze(base);
}

const SOCK_HOST = `sock_${entryId}_host`;
const SOCK_BIDDER = `sock_${entryId}_bidder`;
const SOCK_PADDLES = `sock_${entryId}_paddles`;
const SOCK_DRAWER = `sock_${entryId}_drawer`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'counter',
  surfaceTopY: SURFACE_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: toLocalX(38), z: toLocalZ(65), hx: 0.19, hz: 0.11 }),
    Object.freeze({ x: toLocalX(64), z: toLocalZ(66), hx: 0.10, hz: 0.10 }),
    Object.freeze({ x: toLocalX(18), z: toLocalZ(53), hx: 0.10, hz: 0.14 }),
  ]),
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_auction_registry',
      kind: 'drawer',
      axis: 'z',
      rangeM: Object.freeze([-0.26, 0]),
      defaultPos: 0,
      locked: true,
    }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_HOST,
      'auctioneer_station',
      'host_auction_rostrum',
      [0, 0, toLocalZ(4) - 0.32],
      [0, toLocalY(18), toLocalZ(44)],
      [0, 0, toLocalZ(4) - 0.42],
      0
    ),
    makeSocket(
      SOCK_BIDDER,
      'counter_primary',
      'bid_at_auction_rostrum',
      [0, 0, toLocalZ(78) + 0.56],
      [0, 0, toLocalZ(78) + 0.30],
      [0, 0, toLocalZ(78) + 0.66],
      Math.PI
    ),
    makeSocket(
      SOCK_PADDLES,
      'paddle_rack_side',
      'take_auction_paddle',
      [toLocalX(88) + 0.48, 0, toLocalZ(53)],
      [toLocalX(88) + 0.24, 0, toLocalZ(53)],
      [toLocalX(88) + 0.56, 0, toLocalZ(53)],
      -Math.PI * 0.5
    ),
    makeSocket(
      SOCK_DRAWER,
      'storage_drawer',
      'open_auction_registry_drawer',
      [0, 0, toLocalZ(4) - 0.28],
      [0, toLocalY(18), toLocalZ(46)],
      [0, 0, toLocalZ(4) - 0.38],
      0,
      'drawer_auction_registry'
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_auction_host',
      kind: 'station',
      domain: 'auction_hosting',
      socket: SOCK_HOST,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'surface_lectern_slope',
      kind: 'surface',
      socket: SOCK_HOST,
      at: Object.freeze([toLocalX(38), toLocalY(74), toLocalZ(65)]),
      accepts: Object.freeze(['ledger', 'auction_catalog', 'book', 'scroll', 'manifest']),
      clearanceM: Object.freeze([0.38, 0.28, 0.24]),
    }),
    Object.freeze({
      id: 'surface_gavel_pad',
      kind: 'surface',
      socket: SOCK_HOST,
      at: Object.freeze([toLocalX(64), toLocalY(73), toLocalZ(66)]),
      accepts: Object.freeze(['auction_gavel', 'hand_bell', 'seal_stamp']),
      clearanceM: Object.freeze([0.22, 0.22, 0.22]),
    }),
    Object.freeze({
      id: 'display_featured_lot_tray',
      kind: 'display',
      socket: SOCK_BIDDER,
      at: Object.freeze([toLocalX(18), toLocalY(70), toLocalZ(53)]),
      accepts: Object.freeze(['auction_lot', 'relic', 'jewelry', 'casket', 'curio', 'trophy']),
      clearanceM: Object.freeze([0.24, 0.34, 0.30]),
    }),
    Object.freeze({
      id: 'display_bid_paddle_rack',
      kind: 'display',
      socket: SOCK_PADDLES,
      at: Object.freeze([toLocalX(80), toLocalY(54), toLocalZ(53)]),
      accepts: Object.freeze(['bid_paddle', 'lot_plaque', 'number_tag']),
      clearanceM: Object.freeze([0.16, 0.30, 0.34]),
    }),
    Object.freeze({
      id: 'storage_registry_drawer',
      kind: 'storage',
      socket: SOCK_DRAWER,
      node: 'drawer_auction_registry',
      at: Object.freeze([0, toLocalY(35), toLocalZ(60)]),
      accepts: Object.freeze(['ledger', 'deed', 'bid_paddle', 'coin_pouch', 'auction_gavel', 'seal_stamp']),
      slots: 4,
    }),
    Object.freeze({
      id: 'text_heraldic_crest_plaque',
      kind: 'text',
      socket: SOCK_BIDDER,
      at: Object.freeze([0, toLocalY(43), toLocalZ(76)]),
    }),
  ]),
});

function alignFloorToZero(handle) {
  let minY = Infinity;
  let maxY = -Infinity;
  const meshes = [];
  if (handle?.mesh) meshes.push(handle.mesh);
  if (handle?.group?.traverse) {
    handle.group.traverse((obj) => {
      if (obj?.isMesh && !meshes.includes(obj)) meshes.push(obj);
    });
  }
  for (const m of meshes) {
    const pos = m.geometry?.attributes?.position;
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    for (const m of meshes) {
      const pos = m.geometry?.attributes?.position;
      if (!pos) continue;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, pos.getY(i) - minY);
      }
      pos.needsUpdate = true;
      m.geometry.computeBoundingBox?.();
      m.geometry.computeBoundingSphere?.();
    }
    maxY -= minY;
    minY = 0;
  }
  if (handle.bounds) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = +maxY.toFixed(4);
  }
  handle.groundOffsetY = 0;
}

function insideOctagon(dx, dz, maxX, maxZ, diagLimit) {
  return dx <= maxX && dz <= maxZ && (dx + dz) <= diagLimit;
}

function buildRostrumGeometry(g, lodLevel) {
  const stoneDark = paint('ashlar', 0x42454f);
  const stoneMid = paint('ashlar', 0x5c616e);
  const oakDark = paint('timber', 0x3b2416);
  const oakMain = paint('timber', 0x674129);
  const oakLight = paint('timber', 0x946342);
  const ironDark = paint('metal', 0x262930);
  const brass = paint('metal', 0xe6ba4a);
  const bronze = paint('metal', 0xa17335);
  const velvetDeep = paint('silk', 0x8a2230);
  const velvetBright = paint('silk', 0xb23344);
  const goldBraid = paint('silk', 0xebc04d);

  // 1. Rear two-tier auctioneer footsteps with crimson carpet runner & brass stair nosing (y=0..16, z=6..36)
  // Lower step (y=0..7, z=6..20)
  g.box(16, 0, 6, 80, 5, 22, stoneDark);
  g.box(18, 6, 7, 78, 7, 22, oakDark);
  g.box(28, 7, 7, 68, 8, 22, velvetDeep);
  g.box(26, 7, 7, 27, 8, 22, goldBraid);
  g.box(69, 7, 7, 70, 8, 22, goldBraid);
  g.box(20, 7, 6, 76, 7, 7, brass, MAT_METAL);

  // Upper step (y=0..14, z=18..36)
  g.box(14, 0, 18, 82, 5, 36, stoneDark);
  g.box(14, 6, 18, 82, 13, 36, oakDark);
  g.box(28, 14, 19, 68, 15, 36, velvetDeep);
  g.box(26, 14, 19, 27, 15, 36, goldBraid);
  g.box(69, 14, 19, 70, 15, 36, goldBraid);
  g.box(18, 14, 18, 78, 14, 19, brass, MAT_METAL);

  // 2. Semi-octagonal stone & dark-oak main rostrum dais platform (y=0..18, z=28..76)
  for (let z = 28; z <= 76; z++) {
    const dz = Math.max(0, z - 50);
    for (let x = 8; x <= 88; x++) {
      const dx = Math.abs(x - CX);
      if (!insideOctagon(dx, dz, 40, 26, 56)) continue;
      g.box(x, 0, z, x, 5, z, (dx === 40 || dz === 26 || dx + dz === 56) ? stoneMid : stoneDark);
      if (insideOctagon(dx, dz, 38, 24, 54)) {
        g.box(x, 6, z, x, 16, z, oakDark);
      }
      if (insideOctagon(dx, dz, 35, 21, 50)) {
        const isEdge = dx >= 34 || dz >= 20 || (dx + dz) >= 49;
        if (isEdge) {
          g.box(x, 17, z, x, 17, z, brass, MAT_METAL);
        } else {
          g.box(x, 17, z, x, 17, z, velvetDeep);
        }
      }
    }
  }

  // 3. Stepped carved deep-oak semi-octagonal podium wall (y=18..64, open rear bay for auctioneer)
  for (let z = 34; z <= 73; z++) {
    const dz = Math.max(0, z - 50);
    for (let x = 10; x <= 86; x++) {
      const dx = Math.abs(x - CX);
      if (!insideOctagon(dx, dz, 38, 23, 52)) continue;
      const insideBay = dx <= 29 && z <= 61 && (dx + dz) <= 42;
      if (insideBay) continue;

      g.box(x, 18, z, x, 22, z, oakDark);
      g.box(x, 23, z, x, 59, z, oakMain);
      g.box(x, 60, z, x, 64, z, oakDark);
    }
  }

  // Architectural recessed wainscoting & corner pilasters (LOD0 full detail)
  if (lodLevel === 0) {
    g.box(26, 22, 74, 70, 23, 74, brass, MAT_METAL);
    g.box(26, 60, 74, 70, 61, 74, brass, MAT_METAL);
    for (const px of [24, 70]) {
      g.box(px, 19, 72, px + 2, 62, 75, oakDark);
      g.box(px, 21, 75, px + 2, 23, 75, bronze, MAT_METAL);
      g.box(px, 59, 75, px + 2, 61, 75, brass, MAT_METAL);
    }
    g.box(10, 27, 40, 11, 56, 56, oakDark);
    g.box(10, 29, 42, 10, 54, 54, oakLight);
    g.box(22, 1, 75, 25, 4, 76, bronze, MAT_METAL);
    g.box(71, 1, 75, 74, 4, 76, bronze, MAT_METAL);
  }

  // 4. Front relief heraldic Chamber crest plaque & crimson velvet apron trim (z=74..77, y=26..58)
  g.box(30, 26, 74, 66, 58, 75, velvetDeep);
  g.box(31, 27, 75, 65, 28, 75, goldBraid);
  g.box(31, 56, 75, 65, 57, 75, goldBraid);
  g.box(31, 27, 75, 32, 57, 75, goldBraid);
  g.box(64, 27, 75, 65, 57, 75, goldBraid);

  // Carved walnut escutcheon shield + gilded brass Chamber balance-scales bas-relief
  g.box(35, 30, 75, 61, 54, 76, oakDark);
  g.box(37, 32, 76, 59, 52, 76, velvetBright);
  g.box(CX - 1, 34, 76, CX + 1, 50, 77, brass, MAT_METAL);
  g.box(CX - 4, 34, 76, CX + 4, 35, 77, bronze, MAT_METAL);
  g.box(CX - 9, 46, 76, CX + 9, 47, 77, brass, MAT_METAL);
  if (lodLevel === 0) {
    g.box(CX - 8, 42, 76, CX - 8, 45, 77, bronze, MAT_METAL);
    g.box(CX + 8, 42, 76, CX + 8, 45, 77, bronze, MAT_METAL);
    g.box(CX - 10, 40, 76, CX - 6, 41, 77, brass, MAT_METAL);
    g.box(CX + 6, 40, 76, CX + 10, 41, 77, brass, MAT_METAL);
  } else {
    g.box(CX - 9, 40, 76, CX - 6, 42, 77, brass, MAT_METAL);
    g.box(CX + 6, 40, 76, CX + 9, 42, 77, brass, MAT_METAL);
  }

  // 5. Overhanging deep-oak rostrum counter top (y=65..68)
  for (let z = 33; z <= 76; z++) {
    const dz = Math.max(0, z - 50);
    for (let x = 8; x <= 88; x++) {
      const dx = Math.abs(x - CX);
      if (!insideOctagon(dx, dz, 40, 26, 56)) continue;
      const insideOpen = dx <= 25 && z <= 57 && (dx + dz) <= 37;
      if (insideOpen) continue;
      const isLip = dx >= 39 || dz >= 25 || (dx + dz) >= 55;
      g.box(x, 65, z, x, 67, z, isLip ? oakDark : oakMain);
      g.box(x, 68, z, x, 68, z, isLip ? oakDark : oakLight);
    }
  }

  // 6. Slanted empty wooden reading lectern with raised book-stop lip (center-left x=26..50, z=58..72)
  for (let z = 58; z <= 72; z++) {
    const rise = Math.round(((z - 58) / 14) * 7);
    g.box(26, 69, z, 50, 69 + rise, z, oakDark);
    g.box(28, 69 + rise, z, 48, 69 + rise, z, oakLight);
  }
  g.box(26, 70, 58, 50, 72, 59, oakDark);
  if (lodLevel === 0) {
    g.box(26, 70, 58, 28, 72, 60, brass, MAT_METAL);
    g.box(48, 70, 58, 50, 72, 60, brass, MAT_METAL);
    g.box(26, 76, 70, 28, 77, 72, brass, MAT_METAL);
    g.box(48, 76, 70, 50, 77, 72, brass, MAT_METAL);
  }

  // 7. Empty circular brass-rimmed sounding-block pad (center-right cx=64, cz=66, y=69..73)
  // Strictly empty — NO gavel baked on top!
  for (let z = 60; z <= 72; z++) {
    for (let x = 58; x <= 70; x++) {
      const r2 = (x - 64) * (x - 64) + (z - 66) * (z - 66);
      if (r2 > 36) continue;
      if (r2 > 22) {
        g.box(x, 69, z, x, 72, z, brass, MAT_METAL);
      } else {
        g.box(x, 69, z, x, 71, z, ironDark, MAT_METAL);
        g.box(x, 72, z, x, 72, z, stoneDark);
      }
    }
  }

  // 8. Left wing empty velvet-lined featured-lot display tray (x=12..24, z=44..62, y=69..70)
  g.box(12, 69, 44, 24, 70, 62, oakDark);
  g.box(13, 69, 45, 23, 69, 61, velvetDeep);
  if (lodLevel === 0) {
    g.box(12, 70, 44, 24, 70, 44, brass, MAT_METAL);
    g.box(12, 70, 62, 24, 70, 62, brass, MAT_METAL);
    g.box(12, 70, 44, 12, 70, 62, brass, MAT_METAL);
    g.box(24, 70, 44, 24, 70, 62, brass, MAT_METAL);
  }

  // 9. Right cheek empty vertical bid-paddle slot rack (x=86..91, z=40..64, y=42..62)
  // Strictly empty — NO bid paddles baked inside!
  g.box(85, 42, 40, 91, 44, 64, oakDark);
  g.box(85, 42, 40, 86, 62, 64, oakMain);
  g.box(90, 44, 40, 91, 56, 64, oakDark);
  for (const sz of [40, 46, 52, 58, 64]) {
    g.box(86, 44, sz, 91, 61, sz, oakDark);
    if (lodLevel === 0) {
      g.box(91, 46, sz, 91, 59, sz, brass, MAT_METAL);
    }
  }

  // 10. Rear auctioneer-facing locked registry drawer (`drawer_auction_registry`, x=30..66, z=61..63, y=28..44)
  g.box(28, 25, 61, 68, 27, 64, oakDark);
  g.box(28, 45, 61, 68, 47, 64, oakDark);
  g.box(28, 25, 61, 30, 47, 64, oakDark);
  g.box(66, 25, 61, 68, 47, 64, oakDark);
  g.box(31, 28, 60, 65, 44, 62, oakLight);
  g.box(32, 29, 60, 64, 43, 60, oakMain);
  g.box(CX - 1, 38, 59, CX + 1, 41, 60, brass, MAT_METAL);
  g.box(CX, 39, 59, CX, 40, 59, ironDark, MAT_METAL);
  if (lodLevel === 0) {
    g.box(36, 34, 59, 42, 35, 60, bronze, MAT_METAL);
    g.box(54, 34, 59, 60, 35, 60, bronze, MAT_METAL);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildRostrumGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, ctx);
  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
