/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/hm_04_charcoal_chestnut_cart.js
 * Skill 15 Mastercraft standalone furnishing module for HM-04 Seat 2:
 * `c9_exh_charcoal_chestnut_cart`
 * (炭火烤栗摊 / Street Charcoal Chestnut Cart).
 *
 * Charming town-hub wooden two-wheeled charcoal chestnut handcart:
 * - Grounded at y = 0 on iron-rimmed spoked oak wheels, iron-shod front prop legs, and
 *   a plump burlap raw-chestnut sack beside the front frame.
 * - Panelled oak cart chassis with curved push handles, hanging brass price-tag board,
 *   copper warming tray heaped with glossy roasted chestnuts, curved copper scoop, and
 *   kraft-paper chestnut cones in a counter display rack.
 * - Brick-lined sheet-iron charcoal roasting drum with hand-cranked perforated tumbling
 *   barrel (`kineticMetadata`, `facilities.mechanisms`, zero static fire or smoke).
 * - Crimson-and-cream striped weather canopy with fluttering valance drapes (`clothParts`),
 *   warm eaves lantern, and a slender riveted iron chimney stovepipe rising cleanly
 *   through the canopy with a TRUE hollow unobstructed vertical chimney flue
 *   (`interiorMeta.flueChannels`, `facilities.hearths`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c9_exh_charcoal_chestnut_cart';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 20mm furnishings_and_interiors standard
const DIM_X = 128; // 2.56m
const DIM_Y = 148; // 2.96m
const DIM_Z = 84; // 1.68m

const CX = 64;
const CZ = 42;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 24,
  b: 104,
  c: 14,
  d: 72,
  grade: 0,
  plate: 114,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'chestnut_cart_stovepipe_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 64, y0: 49, y1: 60, z0: 28, z1: 56 }),
  boundsVoxels: Object.freeze({ x0: 46, x1: 50, y0: 52, y1: 142, z0: 24, z1: 28 }),
  hollow: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(114 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const kineticMetadata = Object.freeze({
  roasterBarrelCrank: Object.freeze({
    id: 'perforated_chestnut_tumbling_barrel',
    axis: 'z',
    pivotLocal: localNominal(49, 66, 42),
    crankHandleLocal: localNominal(49, 66, 65),
    radiusM: r4(9 * VOXEL_SIZE),
    angularSpeedRadS: 1.4,
  }),
  cartWheels: Object.freeze([
    Object.freeze({
      id: 'rear_spoked_cart_wheel',
      axis: 'z',
      pivotLocal: localNominal(56, 22, 13),
      radiusM: r4(22 * VOXEL_SIZE),
      spokes: 8,
    }),
    Object.freeze({
      id: 'front_spoked_cart_wheel',
      axis: 'z',
      pivotLocal: localNominal(56, 22, 71),
      radiusM: r4(22 * VOXEL_SIZE),
      spokes: 8,
    }),
  ]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'chestnut_charcoal_roaster_hearth',
      kind: 'mobile_charcoal_roaster',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(49, 54, 42),
      flueTopPos: localNominal(48, 142, 26),
      fuelType: 'hardwood_charcoal',
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'hand_cranked_roasting_barrel',
      kind: 'rotary_tumbling_roaster',
      pivotLocal: localNominal(49, 66, 42),
      crankDriven: true,
      wheelCount: 2,
    }),
  ]),
});

const FRONT_VENDOR_SOCKET = Object.freeze({
  id: 'front_chestnut_counter',
  actionId: 'trade',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0.28, y: 0, z: 1.05 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0.28, y: 0, z: 0.72 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0.28, y: 0, z: 1.12 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_VENDOR_SOCKET]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'chestnut_vendor_counter',
      kind: 'counter',
      socket: 'front_chestnut_counter',
      at: localNominal(84, 50, 62),
    }),
    Object.freeze({
      id: 'roaster_drum_station',
      kind: 'station',
      socket: 'front_chestnut_counter',
      at: localNominal(49, 66, 42),
      domain: 'chestnut_roasting',
    }),
    Object.freeze({
      id: 'charcoal_roaster_fuel',
      kind: 'fuel',
      socket: 'front_chestnut_counter',
      at: localNominal(49, 54, 58),
      slots: 4,
      accepts: Object.freeze(['charcoal', 'kindling', 'fuel']),
    })
  )
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '炭火烤栗摊',
  nameZh: '炭火烤栗摊',
  nameEn: 'Street Charcoal Chestnut Cart',
  lore: '城镇集市木制双轮手推烤栗摊车，配铁箍辐条车轮、耐火砖衬铁皮炭炉与手摇多孔滚筒炒栗桶、红铜栗铲、纸筒油亮糖炒栗子、麻布生栗袋、红白条纹遮阳篷、黄铜价目吊牌与穿篷而上的铆接铁皮烟囱。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(116 * VOXEL_SIZE),
  footprintD: r3(66 * VOXEL_SIZE),
  totalHeightM: r3(143 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['hub', 'street_cart', 'chestnut_roaster', 'hearth', 'market', 'furnishing']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addSpokedCartWheel(g, cx, cy, cz, radius, P) {
  const rCeil = Math.ceil(radius);
  for (let dy = -rCeil; dy <= rCeil; dy += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= radius && dist >= radius - 2.0) {
        // Forged iron outer tire hoop
        clampBox(g, cx + dx, cy + dy, cz - 1, cx + dx, cy + dy, cz + 1, P.ironDark, 'forged_metal');
      } else if (dist < radius - 2.0 && dist >= radius - 4.8) {
        // Curved oak felloe rim
        clampBox(g, cx + dx, cy + dy, cz - 1, cx + dx, cy + dy, cz + 1, P.oakWarm);
      } else if (dist <= 4.6) {
        // Central wheel hub
        clampBox(g, cx + dx, cy + dy, cz - 2, cx + dx, cy + dy, cz + 2, P.oakDarkFlat);
      }
    }
  }
  // 8 radial turned wooden spokes
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    for (let r = 4; r <= radius - 4; r += 1) {
      const sx = Math.round(cx + Math.cos(ang) * r);
      const sy = Math.round(cy + Math.sin(ang) * r);
      clampBox(g, sx, sy, cz, sx, sy, cz, P.oakMid);
    }
  }
  // Brass axle cap
  clampBox(g, cx - 2, cy - 2, cz - 3, cx + 2, cy + 2, cz + 3, P.brassMid, 'forged_metal');
  // Grounded contact tread block at y = 0..1 to ensure zero LOD1 grounding drift
  clampBox(g, cx - 4, 0, cz - 1, cx + 4, 1, cz + 1, P.ironDark, 'forged_metal');
}

function addPaperChestnutCone(g, cx, yBase, cz, P) {
  // Rolled kraft-paper cone flaring from tip at yBase to rim at yBase+8
  for (let y = 0; y <= 8; y += 1) {
    const r = Math.max(0.8, 0.8 + (y / 8) * 2.2);
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          clampBox(g, cx + dx, yBase + y, cz + dz, cx + dx, yBase + y, cz + dz, y % 3 === 0 ? P.paperShade : P.paperKraft);
        }
      }
    }
  }
  // Glossy roasted chestnuts peeking out the top of the cone (yBase+8..yBase+10)
  clampBox(g, cx - 2, yBase + 8, cz - 2, cx + 2, yBase + 9, cz + 2, P.chestnutGloss);
  clampBox(g, cx - 1, yBase + 10, cz - 1, cx + 1, yBase + 10, cz + 1, P.chestnutSplit);
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    oakDark: coarsePaint('timber', 0x4b311f, 4),
    oakDarkFlat: 0x482f1e,
    oakMid: coarsePaint('timber', 0x734d2f, 4),
    oakWarm: coarsePaint('timber', 0x94663f, 4),
    ironDark: 0x282c31,
    ironSheet: coarsePaint('metal', 0x353b42, 4),
    ironRivet: 0x5c646d,
    brassMid: coarsePaint('metal', 0xba903c, 4),
    brassBright: 0xe3bf5c,
    copperBody: coarsePaint('metal', 0xb8663a, 4),
    copperBright: 0xd98755,
    firebrick: coarsePaint('ashlar', 0x994434, 4),
    hearthSoot: 0x242224,
    charcoalMatte: 0x2e2d30,
    chestnutGloss: 0x592614,
    chestnutMid: 0x73351c,
    chestnutSplit: 0xd9b370,
    paperKraft: 0xd8bd8d,
    paperShade: 0xbca070,
    burlapLight: coarsePaint('plaster', 0xb99d73, 4),
    burlapDark: 0x8a704c,
    ropeCord: 0x675031,
    canopyRed: 0xa62f2c,
    canopyCream: 0xefe5d0,
    signSlate: 0x2f3439,
    signChalk: 0xebe5d5,
    lanternGlow: 0xffe084,
  };

  // =========================================================================
  // 1. IRON-RIMMED SPOKED WHEELS, AXLE, PROP LEGS & PUSH HANDLES (y = 0..44)
  // =========================================================================
  addSpokedCartWheel(g, 56, 22, 13, 22, P);
  addSpokedCartWheel(g, 56, 22, 71, 22, P);
  // Heavy forged-iron axle beam linking both wheels
  clampBox(g, 54, 21, 13, 58, 24, 71, P.ironDark, 'forged_metal');

  // Front wooden prop legs with iron foot ferrules grounded at y = 0
  for (const lz of [21, 61]) {
    clampBox(g, 96, 0, lz, 101, 4, lz + 4, P.ironDark, 'forged_metal');
    clampBox(g, 97, 5, lz + 1, 100, 29, lz + 3, P.oakDark);
  }
  clampBox(g, 97, 12, 24, 100, 14, 60, P.oakMid); // lower leg stretcher

  // Curved oak push handles extending west (x = 6..26, y = 26..36)
  for (const hz of [21, 61]) {
    clampBox(g, 14, 29, hz, 26, 32, hz + 3, P.oakDark);
    clampBox(g, 6, 32, hz, 15, 35, hz + 3, P.oakWarm);
    clampBox(g, 6, 32, hz, 8, 35, hz + 3, P.brassMid, 'forged_metal');
  }

  // =========================================================================
  // 2. OAK HANDCART CHASSIS, PANELLED BOX & HANGING BRASS PRICE BOARD (y=26..50)
  // =========================================================================
  // Main chassis rails & lower shelf deck (y = 26..30)
  clampBox(g, 24, 26, 18, 104, 29, 66, P.oakDark);
  // Wainscot-panelled wooden cart body (x = 26..102, z = 19..65, y = 30..47)
  clampBox(g, 26, 30, 19, 102, 47, 65, P.oakMid);
  // Recessed plank panels & vertical stiles on front/rear sides
  for (let sx = 30; sx <= 98; sx += 12) {
    clampBox(g, sx, 31, 18, sx + 2, 46, 19, P.oakDarkFlat);
    clampBox(g, sx, 31, 65, sx + 2, 46, 66, P.oakDarkFlat);
  }
  // Forged iron corner straps & overhanging oak counter deck (y = 47..49)
  for (const cx of [25, 101]) {
    for (const cz of [18, 64]) {
      clampBox(g, cx, 30, cz, cx + 2, 47, cz + 2, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, 24, 48, 17, 104, 49, 67, P.oakWarm);

  // Hanging brass-framed price-tag board on front counter face (x = 74..94, z = 68..69, y = 32..44)
  clampBox(g, 77, 45, 68, 77, 48, 68, P.brassBright, 'forged_metal');
  clampBox(g, 91, 45, 68, 91, 48, 68, P.brassBright, 'forged_metal');
  clampBox(g, 74, 32, 68, 94, 44, 69, P.brassMid, 'forged_metal');
  clampBox(g, 76, 34, 69, 92, 42, 69, P.signSlate);
  // Chalk price lines on hanging board
  clampBox(g, 78, 40, 69, 90, 40, 69, P.signChalk);
  clampBox(g, 78, 37, 69, 88, 37, 69, P.signChalk);
  clampBox(g, 78, 35, 69, 85, 35, 69, P.brassBright);

  // Grounded plump burlap raw-chestnut sack resting beside east front end (cx = 113, cz = 42, y = 0..29)
  const SX = 113;
  const SZ = 42;
  for (let y = 0; y <= 27; y += 1) {
    const t = y / 27;
    const r = 8.5 * (t < 0.78 ? 0.9 + 0.14 * Math.sin(t * Math.PI) : 0.72);
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const col =
            Math.abs(t - 0.78) < 0.08
              ? P.ropeCord
              : (dx + dz + y) % 5 === 0
              ? P.burlapDark
              : P.burlapLight;
          clampBox(g, SX + dx, y, SZ + dz, SX + dx, y, SZ + dz, col);
        }
      }
    }
  }
  // Open burlap sack mouth heaped with raw chestnuts (y = 26..29)
  clampBox(g, SX - 5, 26, SZ - 5, SX + 5, 28, SZ + 5, P.chestnutMid);
  clampBox(g, SX - 3, 29, SZ - 3, SX + 3, 29, SZ + 3, P.chestnutGloss);

  // =========================================================================
  // 3. BRICK-LINED SHEET-IRON CHARCOAL ROASTER & TUMBLING BARREL (y = 49..76)
  // =========================================================================
  // Riveted sheet-iron charcoal roaster housing (x = 32..66, z = 26..58, y = 50..62)
  clampBox(g, 32, 50, 26, 66, 62, 58, P.ironSheet, 'forged_metal');
  // Hollow out interior and line with warm red firebrick (ZERO static fire or smoke!)
  g.clearBox(34, 51, 28, 64, 62, 56);
  clampBox(g, 34, 50, 28, 64, 51, 56, P.firebrick);
  clampBox(g, 34, 51, 28, 35, 60, 56, P.firebrick);
  clampBox(g, 63, 51, 28, 64, 60, 56, P.firebrick);
  clampBox(g, 34, 51, 28, 64, 60, 29, P.firebrick);
  clampBox(g, 34, 51, 55, 64, 60, 56, P.firebrick);
  // Matte black charcoal lumps & iron grate inside firebox (ZERO fire!)
  clampBox(g, 37, 52, 31, 61, 53, 53, P.hearthSoot);
  for (let cx = 38; cx <= 60; cx += 4) {
    clampBox(g, cx, 54, 34, cx + 2, 55, 50, P.charcoalMatte);
  }
  // Front ash-draft slider vent & brass rivets along sheet-iron housing
  clampBox(g, 43, 52, 58, 55, 56, 59, P.ironDark, 'forged_metal');
  for (let rx = 34; rx <= 64; rx += 6) {
    clampBox(g, rx, 61, 59, rx, 61, 59, P.brassBright, 'forged_metal');
  }

  // Twin forked iron cradle stanchions holding the hand-cranked tumbling barrel
  clampBox(g, 47, 62, 26, 51, 68, 28, P.ironDark, 'forged_metal');
  clampBox(g, 47, 62, 56, 51, 68, 58, P.ironDark, 'forged_metal');

  // Perforated cylindrical sheet-iron tumbling barrel (cx = 49, cy = 66, r = 8.5, z = 29..55)
  const BX = 49;
  const BY = 66;
  const BR = 8.5;
  for (let z = 29; z <= 55; z += 1) {
    const isEndCap = z <= 30 || z >= 54;
    const isBrassBand = z === 35 || z === 49;
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (isEndCap && d <= BR) {
          clampBox(g, BX + dx, BY + dy, z, BX + dx, BY + dy, z, P.ironDark, 'forged_metal');
        } else if (d <= BR && d >= BR - 1.8) {
          // Perforated tumbling vents showing glossy chestnuts inside
          const perf = !isBrassBand && z % 4 === 0 && (Math.abs(dx) + Math.abs(dy)) % 4 === 0;
          if (perf) {
            clampBox(g, BX + dx, BY + dy, z, BX + dx, BY + dy, z, P.chestnutGloss);
          } else {
            clampBox(
              g,
              BX + dx,
              BY + dy,
              z,
              BX + dx,
              BY + dy,
              z,
              isBrassBand ? P.brassMid : P.ironSheet,
              'forged_metal'
            );
          }
        }
      }
    }
  }
  // Central iron crank axle & front S-shaped hand-crank with turned wooden grip (z = 56..68)
  clampBox(g, BX, BY, 25, BX, BY, 62, P.ironRivet, 'forged_metal');
  clampBox(g, BX, BY, 62, BX, BY + 7, 63, P.ironDark, 'forged_metal');
  clampBox(g, BX - 1, BY + 6, 63, BX + 1, BY + 8, 68, P.oakWarm);

  // =========================================================================
  // 4. COPPER SCOOP, ROASTED CHESTNUT TRAY & FILLED PAPER CONES (y = 49..60)
  // =========================================================================
  // Shallow riveted copper warming tray heaped with glossy roasted chestnuts (x = 70..98, z = 24..46)
  clampBox(g, 70, 50, 24, 98, 53, 46, P.copperBody, 'forged_metal');
  g.clearBox(72, 51, 26, 96, 53, 44);
  for (let z = 26; z <= 44; z += 1) {
    for (let x = 72; x <= 96; x += 1) {
      const dist = Math.hypot((x - 84) * 0.7, z - 35);
      const h = Math.max(1, Math.round(5.5 - dist * 0.35));
      const col = (x * 3 + z * 5) % 7 === 0 ? P.chestnutSplit : (x + z) % 2 === 0 ? P.chestnutGloss : P.chestnutMid;
      clampBox(g, x, 51, z, x, 51 + h, z, col);
    }
  }
  // Curved burnished copper chestnut scoop with wooden handle resting in the tray
  clampBox(g, 82, 56, 36, 89, 58, 42, P.copperBright, 'forged_metal');
  g.clearBox(83, 57, 37, 88, 58, 41);
  clampBox(g, 89, 57, 39, 96, 58, 40, P.oakWarm);

  // Wooden display rack holding 5 kraft-paper cones filled with roasted chestnuts (z = 51..62)
  clampBox(g, 71, 50, 52, 99, 54, 60, P.oakDark);
  for (const cx of [75, 81, 87, 93]) {
    addPaperChestnutCone(g, cx, 52, 56, P);
  }

  // =========================================================================
  // 5. STRIPED WEATHER CANOPY, WARM LANTERN & IRON STOVEPIPE (y = 50..142)
  // =========================================================================
  // Four oak canopy corner posts & upper perimeter fascia frame (y = 50..98)
  for (const px of [28, 100]) {
    for (const pz of [21, 63]) {
      clampBox(g, px - 1, 50, pz - 1, px + 1, 98, pz + 1, P.oakDark);
      clampBox(g, px - 2, 94, pz - 2, px + 2, 97, pz + 2, P.brassMid, 'forged_metal');
    }
  }
  clampBox(g, 26, 95, 20, 102, 98, 22, P.oakDarkFlat);
  clampBox(g, 26, 95, 62, 102, 98, 64, P.oakDarkFlat);
  clampBox(g, 27, 95, 20, 29, 98, 64, P.oakDarkFlat);
  clampBox(g, 99, 95, 20, 101, 98, 64, P.oakDarkFlat);

  // Pitched crimson-and-cream striped weather canopy (x = 20..108, z = 12..72, y = 97..114)
  for (let z = 12; z <= 72; z += 1) {
    const t = Math.abs(z - CZ) / 30;
    const roofY = Math.round(113 - t * 15);
    for (let x = 20; x <= 108; x += 1) {
      const stripe = Math.floor((x - 20) / 6) % 2 === 0;
      clampBox(g, x, roofY, z, x, roofY + 1, z, stripe ? P.canopyRed : P.canopyCream);
    }
  }
  // Ridge pole & brass finials along canopy spine (z = 42, y = 114..116)
  clampBox(g, 19, 114, CZ - 1, 109, 115, CZ + 1, P.oakDarkFlat);
  clampBox(g, 18, 114, CZ - 1, 19, 116, CZ + 1, P.brassBright, 'forged_metal');
  clampBox(g, 109, 114, CZ - 1, 110, 116, CZ + 1, P.brassBright, 'forged_metal');

  // Hanging warm brass market lantern at front-right canopy post (x = 96, z = 67, y = 78..95)
  clampBox(g, 96, 91, 64, 96, 95, 67, P.ironDark, 'forged_metal');
  clampBox(g, 94, 88, 65, 98, 90, 69, P.brassMid, 'forged_metal');
  clampBox(g, 94, 81, 65, 98, 87, 69, P.lanternGlow, 'emissive_glass');
  clampBox(g, 94, 79, 65, 98, 80, 69, P.brassMid, 'forged_metal');

  // Slender riveted iron chimney stovepipe rising cleanly through the canopy (x = 44..52, z = 22..30, y = 52..142)
  clampBox(g, 44, 52, 22, 52, 140, 30, P.ironSheet, 'forged_metal');
  // Brass flashing collar where stovepipe pierces striped canopy (y = 103..108)
  clampBox(g, 43, 103, 21, 53, 107, 31, P.brassMid, 'forged_metal');
  // Riveted iron pipe clamp rings & flared crown rim
  for (const ry of [66, 82, 96, 118, 130]) {
    clampBox(g, 43, ry, 21, 53, ry + 1, 31, P.ironRivet, 'forged_metal');
  }
  clampBox(g, 43, 140, 21, 53, 142, 31, P.ironDark, 'forged_metal');

  // =========================================================================
  // 6. FINAL TRUE HOLLOW VERTICAL CHIMNEY FLUE CARVE (UNOBSTRUCTED TO SKY)
  // =========================================================================
  // Matches interiorMeta.flueChannels[0]: x = 46..50, y = 52..142+, z = 24..28
  g.clearBox(46, 52, 24, 50, DIM_Y - 1, 28);
  // Open flue throat connecting charcoal firebox chamber (z = 28..40) cleanly to vertical flue
  g.clearBox(46, 52, 28, 50, 58, 40);

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR STANDARD ARRAY-VECTOR `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const clothParts = Object.freeze([
    Object.freeze({
      position: local(64, 94, 72.5),
      size: Object.freeze([r3(86 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.canopyRed,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.0,
    }),
    Object.freeze({
      position: local(64, 94, 11.5),
      size: Object.freeze([r3(86 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.canopyRed,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.92,
    }),
  ]);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    facilities,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;
