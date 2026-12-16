/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/hm_03_winter_porridge_shed.js
 * Skill 15 Mastercraft standalone furnishing module for HM-03 Seat 6:
 * `c8_fest_winter_hot_porridge_shed`
 * (热汤施粥棚 / Solstice Hot Porridge Charity Shed).
 *
 * Winter solstice timber-frame charity porridge stall:
 * - Grounded at y = 0 on a snow-dusted cobblestone plinth with a raised slatted cedar
 *   duckboard floor and banked winter snowdrifts.
 * - Mortised cedar post-and-beam shed frame with diagonal knee braces, plank wind-walls,
 *   festive crimson charity signboard, and a snow-dusted cedar-shingle lean-to roof.
 * - Red-brick masonry cauldron hearth supporting a huge riveted cast-iron porridge cauldron
 *   with thick oat-and-millet porridge texture and a resting carved wooden ladle (zero
 *   baked fire, smoke, or flat liquid water).
 * - Brick-and-iron chimney stack rising cleanly through the roofline with a TRUE hollow
 *   unobstructed vertical chimney flue (`interiorMeta.flueChannels`, `facilities.hearths`).
 * - Front timber serving counter stocked with stacked earthenware soup bowls, wooden spoons,
 *   burlap grain sacks on a rear pallet, and a warm hanging oiled-paper eaves lantern.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c8_fest_winter_hot_porridge_shed';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 20mm furnishings_and_interiors standard
const DIM_X = 148; // 2.96m
const DIM_Y = 152; // 3.04m
const DIM_Z = 104; // 2.08m

const CX = 74;
const CZ = 52;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 14,
  b: 134,
  c: 14,
  d: 88,
  grade: 0,
  plate: 118,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'solstice_porridge_hearth_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 36, x1: 60, y0: 7, y1: 26, z0: 34, z1: 62 }),
  boundsVoxels: Object.freeze({ x0: 45, x1: 51, y0: 12, y1: 146, z0: 18, z1: 24 }),
  hollow: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(118 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'solstice_porridge_cauldron_hearth',
      kind: 'charity_cauldron_hearth',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(48, 12, 48),
      flueTopPos: localNominal(48, 146, 21),
      cauldronRimY: r4(48 * VOXEL_SIZE),
      fuelType: 'seasoned_firewood',
    }),
  ]),
});

const FRONT_COUNTER_SOCKET = Object.freeze({
  id: 'front_porridge_counter',
  actionId: 'craft',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0.36, y: 0, z: 1.24 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0.36, y: 0, z: 0.92 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0.36, y: 0, z: 1.32 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_COUNTER_SOCKET]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'porridge_serving_counter',
      kind: 'counter',
      socket: 'front_porridge_counter',
      at: localNominal(96, 42, 74),
    }),
    Object.freeze({
      id: 'porridge_cauldron_station',
      kind: 'station',
      socket: 'front_porridge_counter',
      at: localNominal(48, 46, 48),
      domain: 'charity_porridge_cooking',
    }),
    Object.freeze({
      id: 'hearth_firewood_fuel',
      kind: 'fuel',
      socket: 'front_porridge_counter',
      at: localNominal(48, 14, 62),
      slots: 4,
      accepts: Object.freeze(['firewood', 'kindling', 'fuel']),
    })
  )
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '热汤施粥棚',
  nameZh: '热汤施粥棚',
  nameEn: 'Solstice Hot Porridge Charity Shed',
  lore: '冬至节庆街口搭设的木构积雪瓦顶施粥棚，红砖矮灶上架着硕大铸铁粥釜与长柄木勺，通天砖铁烟囱穿屋顶而上，前设木柜叠放陶碗木匙，后堆麻布粮袋，檐下悬一盏暖光油纸灯笼。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(136 * VOXEL_SIZE),
  footprintD: r3(88 * VOXEL_SIZE),
  totalHeightM: r3(147 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['winter', 'solstice', 'festival', 'porridge_shed', 'hearth', 'furnishing']),
});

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

function addTimberKneeBrace(g, px, yTop, pz, dxDir, dzDir, span, P) {
  for (let i = 0; i <= span; i += 1) {
    const x = px + dxDir * i;
    const z = pz + dzDir * i;
    const y = yTop - span + i;
    clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, P.timberMid);
  }
}

function addSoupBowl(g, cx, yBase, cz, P, filled = false) {
  // Foot ring & flared earthenware bowl body (5 voxels tall)
  clampBox(g, cx - 2, yBase, cz - 2, cx + 2, yBase, cz + 2, P.bowlTerracottaDark);
  clampBox(g, cx - 3, yBase + 1, cz - 3, cx + 3, yBase + 3, cz + 3, P.bowlTerracotta);
  g.clearBox(cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 3, cz + 2);
  if (filled) {
    clampBox(g, cx - 2, yBase + 2, cz - 2, cx + 2, yBase + 2, cz + 2, P.porridgeCream);
    clampBox(g, cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, P.porridgeGrain);
  }
}

function addBurlapSack(g, cx, yBase, cz, height, radius, P, openTop = false) {
  for (let y = 0; y < height; y += 1) {
    const t = y / Math.max(1, height - 1);
    // Plump lower belly tapering cleanly toward tied neck
    const r = radius * (t < 0.78 ? 0.88 + 0.16 * Math.sin(t * Math.PI) : 0.42 + (t - 0.78) * 0.6);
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
          clampBox(g, cx + dx, yBase + y, cz + dz, cx + dx, yBase + y, cz + dz, col);
        }
      }
    }
  }
  if (openTop) {
    clampBox(g, cx - 3, yBase + height - 2, cz - 3, cx + 3, yBase + height - 1, cz + 3, P.oatGold);
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x51575d, 4),
    cobbleMid: coarsePaint('ashlar', 0x6a7178, 4),
    stoneTrim: 0x8f959a,
    snowPure: 0xf1f5f8,
    snowShade: 0xd6e1ea,
    iceTint: 0xc2d8e8,
    timberDark: coarsePaint('timber', 0x4b3220, 4),
    timberDarkFlat: 0x49301f,
    timberMid: coarsePaint('timber', 0x6f4b30, 4),
    timberWarm: coarsePaint('timber', 0x8e633f, 4),
    shingleDark: coarsePaint('tile', 0x5c3e2a, 4),
    shingleLight: 0x78543a,
    brickBody: coarsePaint('ashlar', 0x994736, 4),
    brickDark: 0x6e3125,
    hearthSoot: 0x262425,
    castIron: coarsePaint('metal', 0x2f343a, 4),
    ironDark: 0x262a2f,
    ironBand: 0x555c64,
    porridgeCream: 0xe6d6b0,
    porridgeOchre: 0xd2b77e,
    porridgeGrain: 0xb68b52,
    porridgeBerry: 0x9e3836,
    ladleWood: 0xb48653,
    bowlTerracotta: 0xa65c3e,
    bowlTerracottaDark: 0x763f2a,
    burlapLight: coarsePaint('plaster', 0xb89c72, 4),
    burlapDark: 0x8d744f,
    ropeCord: 0x6a5334,
    oatGold: 0xdec27d,
    festiveRed: 0xa82e2b,
    festiveGold: 0xdfb44e,
    lanternGlow: 0xffe084,
  };

  // =========================================================================
  // 1. GROUNDED COBBLESTONE PLINTH, CEDAR DUCKBOARD & SNOWDRIFTS (y = 0..8)
  // =========================================================================
  clampBox(g, 6, 0, 10, 141, 3, 95, P.cobbleDark);
  clampBox(g, 8, 4, 12, 139, 4, 93, P.cobbleMid);
  // Slatted cedar stall duckboard floor (y = 5..6, x = 14..134, z = 18..82)
  for (let x = 14; x <= 134; x += 4) {
    clampBox(g, x, 5, 18, x + 2, 6, 82, P.timberMid);
  }
  // Banked winter snowdrifts along outer edges of cobblestone plinth
  for (const [sx0, sx1, sz0, sz1, sh] of [
    [6, 22, 86, 95, 7],
    [124, 141, 86, 95, 7],
    [6, 15, 10, 42, 8],
    [133, 141, 10, 48, 8],
    [16, 132, 10, 16, 7],
  ]) {
    clampBox(g, sx0, 4, sz0, sx1, sh, sz1, P.snowShade);
    clampBox(g, sx0 + 1, sh, sz0 + 1, sx1 - 1, sh + 1, sz1 - 1, P.snowPure);
  }

  // =========================================================================
  // 2. MORTISED TIMBER-FRAME SHED, WIND-WALLS & SIGNBOARD (y = 7..114)
  // =========================================================================
  const X_POSTS = [18, 72, 130];
  const Z_REAR = 22;
  const Z_FRONT = 78;

  // Rear posts rise taller (y = 7..114) and front posts lower (y = 7..94) for lean-to roof pitch
  for (const px of X_POSTS) {
    clampBox(g, px - 2, 7, Z_REAR - 2, px + 2, 114, Z_REAR + 2, P.timberDark);
    clampBox(g, px - 2, 7, Z_FRONT - 2, px + 2, 94, Z_FRONT + 2, P.timberDark);
    // Stone moisture footings
    clampBox(g, px - 3, 5, Z_REAR - 3, px + 3, 9, Z_REAR + 3, P.stoneTrim);
    clampBox(g, px - 3, 5, Z_FRONT - 3, px + 3, 9, Z_FRONT + 3, P.stoneTrim);
  }
  // Horizontal rear header beam (y = 110..114) and front eaves plate beam (y = 90..94)
  clampBox(g, 14, 110, Z_REAR - 2, 134, 114, Z_REAR + 2, P.timberDark);
  clampBox(g, 14, 90, Z_FRONT - 2, 134, 94, Z_FRONT + 2, P.timberDark);
  // Sloped side tie-rafters connecting rear posts to front posts
  for (const px of X_POSTS) {
    for (let z = Z_REAR; z <= Z_FRONT; z += 1) {
      const t = (z - Z_REAR) / (Z_FRONT - Z_REAR);
      const yBeam = Math.round(111 - t * 20);
      clampBox(g, px - 2, yBeam - 2, z, px + 2, yBeam + 1, z, P.timberDarkFlat);
    }
  }
  // Diagonal knee braces on front & rear bays
  for (const px of X_POSTS) {
    if (px > 18) addTimberKneeBrace(g, px, 90, Z_FRONT, -1, 0, 10, P);
    if (px < 130) addTimberKneeBrace(g, px, 90, Z_FRONT, 1, 0, 10, P);
    addTimberKneeBrace(g, px, 90, Z_FRONT, 0, -1, 9, P);
  }

  // Sheltered rear plank wind-wall (z = 20..22, x = 18..130, y = 7..109)
  clampBox(g, 18, 7, 20, 130, 109, 22, P.timberMid);
  for (let py = 14; py <= 104; py += 10) {
    clampBox(g, 18, py, 19, 130, py, 23, P.timberDarkFlat);
  }
  // Half-height side plank wind-screens (west x = 18..20, east x = 128..130, z = 22..78, y = 7..44)
  clampBox(g, 17, 7, 22, 19, 44, 78, P.timberMid);
  clampBox(g, 16, 44, 21, 20, 46, 79, P.timberDarkFlat);
  clampBox(g, 129, 7, 22, 131, 44, 78, P.timberMid);
  clampBox(g, 128, 44, 21, 132, 46, 79, P.timberDarkFlat);

  // Festive crimson-and-gold charity signboard hung beneath front eaves beam (x = 46..102, y = 80..90)
  clampBox(g, 46, 80, Z_FRONT + 2, 102, 90, Z_FRONT + 4, P.festiveRed);
  clampBox(g, 45, 79, Z_FRONT + 2, 103, 81, Z_FRONT + 5, P.timberDarkFlat);
  clampBox(g, 45, 89, Z_FRONT + 2, 103, 91, Z_FRONT + 5, P.timberDarkFlat);
  // Stylized gold calligraphy strokes across charity signboard
  for (const cx of [56, 68, 80, 92]) {
    clampBox(g, cx - 2, 83, Z_FRONT + 5, cx + 2, 87, Z_FRONT + 5, P.festiveGold);
    clampBox(g, cx, 82, Z_FRONT + 5, cx, 88, Z_FRONT + 5, P.festiveGold);
  }

  // =========================================================================
  // 3. MASONRY CAULDRON HEARTH, CAST-IRON CAULDRON & WOODEN LADLE
  // =========================================================================
  const HX = 48;
  const HZ = 48;
  // Circular-octagonal red-brick hearth drum (r = 18, y = 6..34)
  for (let y = 6; y <= 34; y += 1) {
    const r = y <= 10 ? 19 : 17.5;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = y >= 33 ? P.stoneTrim : y <= 9 ? P.cobbleDark : P.brickBody;
          clampBox(g, HX + dx, y, HZ + dz, HX + dx, y, HZ + dz, col);
        }
      }
    }
  }
  // Carve hollow firebox interior & arched front stoking mouth (ZERO static fire or smoke!)
  g.clearBox(HX - 10, 8, HZ - 10, HX + 10, 24, HZ + 10);
  clampBox(g, HX - 10, 7, HZ - 10, HX + 10, 7, HZ + 14, P.hearthSoot);
  for (let dx = -8; dx <= 8; dx += 1) {
    const h = 16 + Math.floor(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.7);
    g.clearBox(HX + dx, 8, HZ + 8, HX + dx, h, HZ + 20);
    clampBox(g, HX + dx, h + 1, HZ + 16, HX + dx, h + 3, HZ + 19, P.brickDark);
  }
  // Forged-iron firebox grate bars
  for (let gx = HX - 7; gx <= HX + 7; gx += 3) {
    clampBox(g, gx, 9, HZ - 6, gx, 10, HZ + 10, P.ironDark, 'forged_metal');
  }

  // Huge riveted cast-iron porridge cauldron seated snugly in the masonry hearth (y = 26..48)
  for (let y = 26; y <= 48; y += 1) {
    const t = (y - 26) / 22;
    const outerR = 13.5 + Math.sin(t * Math.PI * 0.82) * 4.5;
    const innerR = outerR - 2.2;
    const ri = Math.ceil(outerR);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (y <= 28 && d <= outerR) {
          clampBox(g, HX + dx, y, HZ + dz, HX + dx, y, HZ + dz, P.castIron, 'forged_metal');
        } else if (d <= outerR && d >= innerR) {
          const col = y >= 47 ? P.ironBand : P.castIron;
          clampBox(g, HX + dx, y, HZ + dz, HX + dx, y, HZ + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Heavy forged-iron cauldron side handles
  clampBox(g, HX - 20, 41, HZ - 3, HX - 17, 45, HZ + 3, P.ironBand, 'forged_metal');
  clampBox(g, HX + 17, 41, HZ - 3, HX + 20, 45, HZ + 3, P.ironBand, 'forged_metal');

  // Thick textured creamy oat-and-millet porridge inside cauldron (sculpted solid food, NOT flat water!)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 14.2) {
        const mound = Math.round(Math.cos(d * 0.14) * 1.8 + Math.sin(dx * 0.45) * Math.cos(dz * 0.45) * 0.9);
        const topY = 43 + mound;
        let col = P.porridgeCream;
        if ((dx * 3 + dz * 5) % 11 === 0) col = P.porridgeBerry;
        else if ((dx + dz) % 4 === 0) col = P.porridgeGrain;
        else if (d > 11) col = P.porridgeOchre;
        clampBox(g, HX + dx, 39, HZ + dz, HX + dx, topY, HZ + dz, col);
      }
    }
  }

  // Long carved wooden porridge ladle dipping into cauldron and leaning over east rim
  clampBox(g, HX + 1, 41, HZ - 2, HX + 7, 44, HZ + 4, P.ladleWood);
  for (let i = 0; i <= 18; i += 1) {
    const lx = HX + 5 + i;
    const ly = 44 + Math.round(i * 0.85);
    const lz = HZ + 1 + Math.round(i * 0.25);
    clampBox(g, lx, ly, lz, lx + 1, ly + 1, lz + 1, P.ladleWood);
  }

  // =========================================================================
  // 4. SERVING COUNTER, EARTHENWARE BOWLS, WOODEN SPOONS, SACKS & LANTERN
  // =========================================================================
  // Timber serving counter (x = 74..128, z = 66..82, y = 6..42)
  clampBox(g, 74, 6, 68, 128, 39, 80, P.timberMid);
  for (let bx = 76; bx <= 126; bx += 6) {
    clampBox(g, bx, 8, 81, bx + 1, 38, 81, P.timberDarkFlat);
  }
  clampBox(g, 72, 40, 66, 130, 42, 83, P.timberWarm);

  // Stacked earthenware soup bowls on the serving counter (y = 43..54)
  addSoupBowl(g, 82, 43, 74, P, false);
  addSoupBowl(g, 82, 47, 74, P, false);
  addSoupBowl(g, 82, 51, 74, P, false);
  addSoupBowl(g, 92, 43, 74, P, false);
  addSoupBowl(g, 92, 47, 74, P, false);
  // Two served hot porridge bowls with carved wooden spoons on wooden tray
  clampBox(g, 100, 43, 69, 124, 43, 79, P.timberDarkFlat);
  addSoupBowl(g, 106, 44, 74, P, true);
  addSoupBowl(g, 118, 44, 74, P, true);
  // Wooden spoons resting beside served bowls
  clampBox(g, 104, 44, 79, 110, 44, 79, P.ladleWood);
  clampBox(g, 116, 44, 79, 122, 44, 79, P.ladleWood);

  // Rear wooden pallet & three plump burlap grain sacks (x = 84..124, z = 26..50, y = 6..32)
  clampBox(g, 84, 6, 26, 124, 8, 50, P.timberDarkFlat);
  addBurlapSack(g, 93, 9, 36, 22, 7.5, P, false);
  addBurlapSack(g, 109, 9, 34, 24, 8.0, P, true);
  addBurlapSack(g, 116, 9, 44, 19, 6.8, P, false);

  // Hanging warm-tinted oiled-paper lantern under front roof eave (x = 98, z = 87, y = 66..88)
  clampBox(g, 98, 86, Z_FRONT, 98, 88, 88, P.ironDark, 'forged_metal');
  clampBox(g, 98, 82, 87, 98, 86, 87, P.ironDark, 'forged_metal');
  clampBox(g, 95, 80, 84, 101, 82, 90, P.timberDarkFlat);
  clampBox(g, 95, 72, 84, 101, 79, 90, P.lanternGlow, 'emissive_glass');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, 98 + dx, 72, 87 + dz, 98 + dx, 79, 87 + dz, P.timberDarkFlat);
    }
  }
  clampBox(g, 95, 70, 84, 101, 71, 90, P.timberDarkFlat);
  clampBox(g, 98, 66, 87, 98, 69, 87, P.festiveRed);

  // =========================================================================
  // 5. SNOW-DUSTED CEDAR-SHINGLE LEAN-TO ROOF (y = 88..126)
  // =========================================================================
  for (let z = 10; z <= 94; z += 1) {
    const t = (z - 10) / 84; // 0 at rear high ridge, 1 at front low eaves
    const baseY = Math.round(119 - t * 27);
    const shingleStep = Math.floor(z / 6) % 2;
    for (let x = 8; x <= 140; x += 1) {
      // Exposed timber roof rafters every 12 voxels underneath
      if ((x - 8) % 12 === 0) {
        clampBox(g, x, baseY - 3, z, x + 1, baseY - 1, z, P.timberDarkFlat);
      }
      // Cedar shingle deck (2 voxels thick)
      clampBox(g, x, baseY, z, x, baseY + 1 + shingleStep, z, shingleStep ? P.shingleLight : P.shingleDark);
      // Soft undulating winter snow blanket crowning the roof
      const snowDrift = Math.round(1.8 + Math.sin(x * 0.09 + z * 0.07) * 1.1);
      if (snowDrift > 0) {
        const sy0 = baseY + 2 + shingleStep;
        const sy1 = sy0 + snowDrift;
        clampBox(g, x, sy0, z, x, sy1 - 1, z, P.snowShade);
        clampBox(g, x, sy1, z, x, sy1, z, P.snowPure);
      }
    }
  }
  // Delicate hanging winter icicles along front eave drip edge (z = 94)
  for (let x = 14; x <= 136; x += 10) {
    const len = 3 + ((x * 7) % 4);
    clampBox(g, x, 91 - len, 94, x, 91, 94, P.iceTint);
  }

  // =========================================================================
  // 6. BRICK & IRON CHIMNEY STACK RISING CLEANLY THROUGH ROOFLINE (y = 6..146)
  // =========================================================================
  // Masonry brick lower chimney shaft behind cauldron hearth (x = 41..55, z = 14..28, y = 6..118)
  clampBox(g, 41, 6, 14, 55, 118, 28, P.brickBody);
  // Corner stone quoins & brick flashing collar at roofline (y = 112..120)
  for (let qy = 14; qy <= 106; qy += 10) {
    clampBox(g, 40, qy, 13, 42, qy + 3, 15, P.stoneTrim);
    clampBox(g, 54, qy, 13, 56, qy + 3, 15, P.stoneTrim);
  }
  clampBox(g, 39, 112, 12, 57, 118, 30, P.brickDark);
  clampBox(g, 40, 119, 13, 56, 120, 29, P.stoneTrim);

  // Forged cast-iron upper stovepipe stack rising well above snow roof (y = 121..146)
  clampBox(g, 43, 121, 16, 53, 144, 26, P.castIron, 'forged_metal');
  for (const by of [126, 134, 142]) {
    clampBox(g, 42, by, 15, 54, by + 1, 27, P.ironBand, 'forged_metal');
  }
  // Flared iron crown collar rim (y = 145..146)
  clampBox(g, 42, 145, 15, 54, 146, 27, P.ironDark, 'forged_metal');

  // =========================================================================
  // 7. FINAL TRUE HOLLOW VERTICAL CHIMNEY FLUE CARVE (UNOBSTRUCTED TO SKY)
  // =========================================================================
  // Matches interiorMeta.flueChannels[0]: x = 45..51, y = 12..146+, z = 18..24
  g.clearBox(45, 12, 18, 51, DIM_Y - 1, 24);
  // Open horizontal flue throat connecting firebox chamber (z = 38) cleanly to vertical flue (z = 24)
  g.clearBox(45, 12, 24, 51, 22, 42);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;
