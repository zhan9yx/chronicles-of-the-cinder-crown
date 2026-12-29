/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_autumn_new_cask_tapping_bar.js
 * Phase 2 (S2_PHASE2) Wave P2A13 Seat 2 - Atomic Host Remaster:
 * `c8_fest_autumn_new_cask_tapping_bar` (秋收庆典新酒开桶吧台宿主 / Autumn Harvest New-Vintage Cask Tapping Bar)
 *
 * Pure empty autumn-harvest open-air tavern pavilion bar host:
 * - Heavy tarred-oak moisture-proof sill base, bartender duckboard, and guest-side brass/iron foot rail flush at Y = 0
 * - Front-side carved oak wainscot apron with hammered-copper and brass autumn wheat-ear relief panels
 * - Wide empty polished oak bar countertop (Y = 0.864m) with recessed copper-and-iron slotted drip grate
 * - Rear-center elevated empty curved oak horizontal cask-tapping cradle with brass friction liners
 * - Bartender-side deeply carved under-counter dual empty storage bays (12 slots total)
 * - Four-post mortised oak pavilion canopy frame with slanted timber roof rafters, single clothParts harvest valance, and front festival wooden signboard
 * - Strictly ZERO baked oak casks, ale tankards, copper pitchers, wooden mallets, fruit plates, or candlesticks
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_autumn_new_cask_tapping_bar';

const VOXEL_SIZE_METERS = 0.018;
const GRID_SX = 120;
const GRID_SY = 124;
const GRID_SZ = 76;
const COUNTER_TOP_Y = 0.864;
const CRADLE_REST_Y = 1.026;

const P = Object.freeze({
  tarredOak: paint('timber', 0x362316),
  oakDark: paint('timber', 0x543620),
  oakMain: paint('timber', 0x7b512e),
  oakPolished: paint('timber', 0x99683c),
  cedarLight: paint('timber', 0xb6844d),
  roofShingle: paint('tile', 0x7e4228),
  roofShingleWarm: paint('tile', 0x995532),
  signFace: paint('endgrain', 0xdac190),
  ironDark: paint('metal', 0x262930),
  copperWarm: paint('metal', 0xb56436),
  brassGold: paint('metal', 0xd4a442),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    name: 'autumn_harvest_eave_valance',
    position: Object.freeze([0, 1.84, 0.485]),
    size: Object.freeze([1.94, 0.16]),
    rotation: Object.freeze([0.08, 0, 0]),
    pin: 'top',
    tint: 0xa63428,
    amplitude: 0.015,
  }),
]);

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  name: '秋收庆典新酒开桶吧台',
  nameEn: 'Autumn Harvest New-Vintage Cask Tapping Bar',
  lore: '秋收庆典露天酒棚专用的厚重橡木新酒开桶吧台宿主，防潮厚木底座与客侧铜铁脚踏杆稳落地面，前侧嵌秋收麦穗铜纹护板，宽敞空置吧台面内置沥水铜格栅并配高架弧形卧桶开酒摇篮托槽与四柱木檐招牌棚架。',
  familyId: 'c8_family_autumn_harvest_fair',
  variantId: 'autumn_new_cask_tapping_bar',
  appearanceSignature: 'empty_oak_harvest_tapping_bar_curved_cradle_drip_grate_four_post_canopy',
  rarityTier: 2,
  sculptArchetype: 'autumn_new_cask_tapping_bar',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 2,
  purchaseCostGp: 33,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'commonwealth_copperanvil',
  interactionActionId: 'act_tap_first_autumn_ale_cask',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 3,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['culture', 'festival', 'autumn_harvest', 'cask_bar', 'tavern', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'bartender_pass_flap',
    label: 'Hinged Oak Bartender Pass-Through Flap',
    motion: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    angleRad: 1.52,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'festival_cask_tapping_bar',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 2,
  surfaceTopY: COUNTER_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'autumn_cask_tapping_bar',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('bartender_rear', 'tap_autumn_cask', [0, 0, -1.06], [0, 0, -0.76], [0, 0, -1.16], 0),
    makeSocket('guest_front', 'order_autumn_ale', [0, 0, 1.12], [0, 0, 0.82], [0, 0, 1.22], Math.PI),
    makeSocket('festival_sign_face', 'read_text', [0, 0, 1.18], [0, 0, 0.88], [0, 0, 1.26], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tapping_station',
      kind: 'station',
      domain: 'tavern',
      socket: 'bartender_rear',
      at: Object.freeze([0, COUNTER_TOP_Y, -0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cask_cradle_main',
      kind: 'cargo',
      socket: 'bartender_rear',
      at: Object.freeze([0, CRADLE_REST_Y, -0.144]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'wine_barrel', 'keg', 'vintage_cask', 'barrel', 'wooden_bucket', 'crystal_pitcher']),
      clearanceM: Object.freeze([0.92, 0.72, 0.62]),
    }),
    Object.freeze({
      id: 'serve_surface_left',
      kind: 'surface',
      socket: 'guest_front',
      at: Object.freeze([-0.63, COUNTER_TOP_Y, 0.252]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tankard', 'pitcher', 'cup', 'plate', 'mallet']),
      clearanceM: Object.freeze([0.46, 0.44, 0.34]),
    }),
    Object.freeze({
      id: 'serve_surface_right',
      kind: 'surface',
      socket: 'guest_front',
      at: Object.freeze([0.63, COUNTER_TOP_Y, 0.252]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tankard', 'pitcher', 'cup', 'plate', 'mallet']),
      clearanceM: Object.freeze([0.46, 0.44, 0.34]),
    }),
    Object.freeze({
      id: 'drip_grate_pour_spot',
      kind: 'display',
      socket: 'guest_front',
      at: Object.freeze([0, 0.846, 0.252]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['pitcher', 'tankard', 'flagon', 'cup']),
      clearanceM: Object.freeze([0.34, 0.42, 0.26]),
    }),
    Object.freeze({
      id: 'tasting_display_left',
      kind: 'display',
      socket: 'guest_front',
      at: Object.freeze([-0.36, COUNTER_TOP_Y, 0.27]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tankard', 'flagon', 'goblet', 'harvest_snack']),
      clearanceM: Object.freeze([0.28, 0.38, 0.26]),
    }),
    Object.freeze({
      id: 'tasting_display_right',
      kind: 'display',
      socket: 'guest_front',
      at: Object.freeze([0.36, COUNTER_TOP_Y, 0.27]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tankard', 'flagon', 'goblet', 'harvest_snack']),
      clearanceM: Object.freeze([0.28, 0.38, 0.26]),
    }),
    Object.freeze({
      id: 'underbar_tankard_bay_left',
      kind: 'storage',
      socket: 'bartender_rear',
      at: Object.freeze([-0.468, 0.396, -0.126]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tankard', 'pitcher', 'cup', 'linen_cloth', 'mallet']),
      slots: 6,
    }),
    Object.freeze({
      id: 'underbar_cellar_bay_right',
      kind: 'storage',
      socket: 'bartender_rear',
      at: Object.freeze([0.468, 0.396, -0.126]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'bottle', 'spigot', 'mallet', 'pitcher']),
      slots: 6,
    }),
    Object.freeze({
      id: 'festival_signboard',
      kind: 'text',
      socket: 'festival_sign_face',
      at: Object.freeze([0, 1.8, 0.432]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function sculptBaseAndFootRail(g, isHighDetail) {
  // Four heavy tarred-oak corner sill plinths flush at Y = 0
  const postXs = [8, 106];
  const postZs = [12, 56];
  for (const px of postXs) {
    for (const pz of postZs) {
      g.box(px - 2, 0, pz - 2, px + 7, 4, pz + 7, P.tarredOak, 'timber');
      g.box(px - 1, 5, pz - 1, px + 6, 7, pz + 6, P.oakDark, 'timber');
      if (isHighDetail) {
        g.box(px - 2, 2, pz - 2, px + 7, 3, pz + 7, P.ironDark, 'iron');
      }
    }
  }

  // Perimeter moisture-proof timber base sill frame flush at Y = 0
  g.box(10, 0, 14, 109, 4, 60, P.tarredOak, 'timber');
  g.box(12, 5, 16, 107, 6, 58, P.oakDark, 'timber');

  // Bartender rear slatted duckboard floor deck (z = 6..15, flush at Y = 0)
  if (isHighDetail) {
    for (let x = 14; x <= 104; x += 6) {
      g.box(x, 0, 6, x + 3, 2, 15, P.tarredOak, 'timber');
    }
  } else {
    g.box(14, 0, 6, 107, 2, 15, P.tarredOak, 'timber');
  }
  g.box(12, 0, 8, 107, 1, 10, P.oakDark, 'timber');
  g.box(12, 0, 13, 107, 1, 15, P.oakDark, 'timber');

  // Guest-side brass/iron foot rail & cast-iron floor brackets (z = 61..70, flush at Y = 0)
  for (const bx of [18, 46, 73, 101]) {
    g.box(bx - 1, 0, 60, bx + 1, 2, 70, P.ironDark, 'iron');
    g.box(bx - 1, 3, 66, bx + 1, 8, 69, P.ironDark, 'iron');
    g.box(bx - 1, 6, 60, bx + 1, 8, 66, P.ironDark, 'iron');
  }
  g.box(15, 7, 66, 104, 9, 69, P.brassGold, 'brass');
  if (isHighDetail) {
    g.box(14, 7, 66, 16, 9, 69, P.copperWarm, 'metal');
    g.box(103, 7, 66, 105, 9, 69, P.copperWarm, 'metal');
  }
}

function sculptCounterBodyAndWheatRelief(g, isHighDetail) {
  // Main oak counter cabinet body (y = 7..45, x = 11..108, z = 18..58)
  g.box(11, 7, 18, 108, 45, 58, P.oakMain, 'timber');

  // Carve bartender-side twin empty under-counter storage bays with g.clearBox
  g.clearBox(17, 10, 18, 56, 42, 48);
  g.clearBox(63, 10, 18, 102, 42, 48);

  // Mid-height slatted empty oak storage shelves inside both rear bays
  g.box(17, 24, 20, 56, 26, 47, P.oakPolished, 'timber');
  g.box(63, 24, 20, 102, 26, 47, P.oakPolished, 'timber');
  // Bottom liner planks inside rear bays
  g.box(17, 9, 20, 56, 10, 47, P.oakDark, 'timber');
  g.box(63, 9, 20, 102, 10, 47, P.oakDark, 'timber');

  // Central divider stile and side cheeks reinforcing rear bays
  g.box(57, 7, 18, 62, 45, 50, P.oakDark, 'timber');
  g.box(11, 7, 18, 16, 45, 58, P.oakDark, 'timber');
  g.box(103, 7, 18, 108, 45, 58, P.oakDark, 'timber');

  // Front wainscot trim moldings & 4 vertical fluted pilasters (z = 58..61)
  g.box(11, 7, 58, 108, 10, 61, P.oakDark, 'timber');
  g.box(11, 41, 58, 108, 45, 61, P.oakDark, 'timber');
  for (const px of [12, 40, 77, 105]) {
    g.box(px, 10, 58, px + 3, 41, 61, P.oakDark, 'timber');
    if (isHighDetail) {
      g.box(px + 1, 13, 61, px + 2, 38, 61, P.cedarLight, 'timber');
      g.box(px, 11, 61, px + 3, 12, 61, P.brassGold, 'brass');
      g.box(px, 39, 61, px + 3, 40, 61, P.brassGold, 'brass');
    }
  }

  // Three recessed front wainscot panels with autumn wheat-sheaf copper/brass relief
  const panels = [
    [17, 38],
    [45, 75],
    [82, 103],
  ];
  for (const [x0, x1] of panels) {
    g.box(x0, 12, 57, x1, 39, 59, P.oakDark, 'timber');
    g.box(x0 + 2, 14, 58, x1 - 2, 37, 59, P.oakMain, 'timber');
    if (isHighDetail) {
      // Copper corner bosses
      g.box(x0 + 2, 14, 59, x0 + 3, 15, 60, P.copperWarm, 'metal');
      g.box(x1 - 3, 14, 59, x1 - 2, 15, 60, P.copperWarm, 'metal');
      g.box(x0 + 2, 36, 59, x0 + 3, 37, 60, P.copperWarm, 'metal');
      g.box(x1 - 3, 36, 59, x1 - 2, 37, 60, P.copperWarm, 'metal');

      // Sculpted copper/brass autumn wheat-sheaf relief motif centered in each panel
      const cx = Math.floor((x0 + x1) / 2);
      g.box(cx - 3, 22, 59, cx + 3, 24, 60, P.copperWarm, 'metal');
      g.box(cx, 16, 59, cx, 34, 60, P.brassGold, 'brass');
      for (let dy = 0; dy <= 7; dy += 1) {
        const spread = Math.min(5, Math.floor(dy / 2) + 1);
        g.set(cx - spread, 25 + dy, 60, P.brassGold, 'brass');
        g.set(cx + spread, 25 + dy, 60, P.brassGold, 'brass');
        if (dy % 2 === 0) {
          g.set(cx - spread + 1, 26 + dy, 60, P.copperWarm, 'metal');
          g.set(cx + spread - 1, 26 + dy, 60, P.copperWarm, 'metal');
        }
      }
      for (let dy = 1; dy <= 5; dy += 1) {
        const spread = Math.min(4, Math.floor(dy / 2) + 1);
        g.set(cx - spread, 22 - dy, 60, P.copperWarm, 'metal');
        g.set(cx + spread, 22 - dy, 60, P.copperWarm, 'metal');
      }
    }
  }

  // Side-panel iron corner straps
  if (isHighDetail) {
    for (const sx of [10, 109]) {
      g.box(sx, 14, 22, sx, 16, 55, P.ironDark, 'iron');
      g.box(sx, 36, 22, sx, 38, 55, P.ironDark, 'iron');
    }
  }
}

function sculptCountertopDripGrateAndCradle(g, isHighDetail) {
  // Thick cantilevered polished oak bar countertop (y = 46..48 -> top at Y = 48 * 0.018 = 0.864m)
  g.box(7, 45, 16, 112, 46, 62, P.oakDark, 'timber');
  g.box(6, 46, 15, 113, 48, 63, P.oakPolished, 'timber');
  if (isHighDetail) {
    // Decorative plank seam inlays along the wide countertop
    g.box(8, 48, 44, 111, 48, 44, P.oakDark, 'timber');
    g.box(8, 48, 55, 111, 48, 55, P.oakDark, 'timber');
    // Brass front bullnose edge bumper strip
    g.box(7, 46, 63, 112, 47, 63, P.brassGold, 'brass');
  }

  // Recessed copper-and-iron slotted drip grate at front-center (x = 49..70, z = 47..57)
  g.clearBox(50, 47, 48, 69, 48, 56);
  g.box(49, 46, 47, 70, 48, 47, P.copperWarm, 'metal');
  g.box(49, 46, 57, 70, 48, 57, P.copperWarm, 'metal');
  g.box(49, 46, 47, 49, 48, 57, P.copperWarm, 'metal');
  g.box(70, 46, 47, 70, 48, 57, P.copperWarm, 'metal');
  g.box(50, 46, 48, 69, 46, 56, P.copperWarm, 'metal');
  if (isHighDetail) {
    for (let gx = 51; gx <= 68; gx += 2) {
      g.box(gx, 47, 48, gx, 47, 56, P.ironDark, 'iron');
    }
  } else {
    g.box(51, 47, 48, 68, 47, 56, P.ironDark, 'iron');
  }

  // Empty curved horizontal oak cask-tapping cradle on rear-center of countertop
  // Twin heavy oak saddle chocks at x = 39..44 and x = 75..80, z = 19..41, y = 49..62
  const saddleXs = [
    [39, 44],
    [75, 80],
  ];
  for (const [x0, x1] of saddleXs) {
    g.box(x0, 49, 19, x1, 62, 41, P.oakDark, 'timber');
    // Carve smooth concave circular arc into each saddle chock (center z = 30, y = 69, radius = 12)
    for (let z = 19; z <= 41; z += 1) {
      const dz = z - 30;
      for (let y = 55; y <= 62; y += 1) {
        const dy = y - 69;
        const dist2 = dz * dz + dy * dy;
        if (dist2 < 144) {
          g.clearBox(x0, y, z, x1, y, z);
        } else if (isHighDetail && dist2 <= 172) {
          g.box(x0 + 1, y, z, x1 - 1, y, z, P.brassGold, 'brass');
        }
      }
    }
    if (isHighDetail) {
      g.box(x0 - 1, 49, 20, x1 + 1, 51, 22, P.ironDark, 'iron');
      g.box(x0 - 1, 49, 38, x1 + 1, 51, 40, P.ironDark, 'iron');
    }
  }

  // Horizontal mortised cross-tie stretchers uniting the two empty saddle chocks
  g.box(44, 51, 21, 75, 54, 24, P.oakMain, 'timber');
  g.box(44, 51, 36, 75, 54, 39, P.oakMain, 'timber');
  g.box(55, 49, 41, 64, 51, 43, P.copperWarm, 'metal');
}

function sculptFourPostCanopyAndSignboard(g, isHighDetail) {
  // Four sturdy mortised oak pavilion corner posts (y = 7..106)
  const corners = [
    [8, 12],
    [106, 12],
    [8, 56],
    [106, 56],
  ];
  for (const [px, pz] of corners) {
    g.box(px, 7, pz, px + 5, 106, pz + 5, P.oakDark, 'timber');
    if (isHighDetail) {
      g.box(px - 1, 48, pz - 1, px + 6, 50, pz + 6, P.ironDark, 'iron');
      g.box(px - 1, 90, pz - 1, px + 6, 92, pz + 6, P.ironDark, 'iron');
      g.box(px, 68, pz, px + 5, 70, pz + 5, P.copperWarm, 'metal');
    }
  }

  // Overhead perimeter eave beams (y = 102..107)
  g.box(6, 102, 11, 113, 107, 17, P.oakDark, 'timber');
  g.box(6, 102, 55, 113, 107, 61, P.oakDark, 'timber');
  g.box(7, 102, 12, 13, 107, 60, P.oakDark, 'timber');
  g.box(106, 102, 12, 112, 107, 60, P.oakDark, 'timber');

  // Carved diagonal knee braces at all four posts
  if (isHighDetail) {
    for (let i = 0; i < 8; i += 1) {
      const y = 94 + i;
      g.box(14 + i, y, 13, 16 + i, y + 1, 16, P.oakMain, 'timber');
      g.box(103 - i, y, 13, 105 - i, y + 1, 16, P.oakMain, 'timber');
      g.box(14 + i, y, 57, 16 + i, y + 1, 60, P.oakMain, 'timber');
      g.box(103 - i, y, 57, 105 - i, y + 1, 60, P.oakMain, 'timber');
      g.box(9, y, 18 + i, 12, y + 1, 20 + i, P.oakMain, 'timber');
      g.box(9, y, 53 - i, 12, y + 1, 55 - i, P.oakMain, 'timber');
      g.box(107, y, 18 + i, 110, y + 1, 20 + i, P.oakMain, 'timber');
      g.box(107, y, 53 - i, 110, y + 1, 55 - i, P.oakMain, 'timber');
    }
  }

  // Pitched timber roof truss gable & shingled awning slopes (ridge at z = 36, y = 121)
  g.box(4, 119, 34, 115, 122, 38, P.oakDark, 'timber');
  if (isHighDetail) {
    g.box(4, 122, 35, 115, 123, 37, P.brassGold, 'brass');
  }

  // End gable king posts & collar ties
  for (const gx of [9, 108]) {
    g.box(gx, 107, 34, gx + 2, 119, 38, P.oakMain, 'timber');
    g.box(gx, 111, 20, gx + 2, 113, 52, P.oakMain, 'timber');
  }

  // Sloped timber rafters + layered autumn terracotta roof shingles (front & rear pitches)
  const stepInc = isHighDetail ? 1 : 2;
  for (let step = 0; step <= 28; step += stepInc) {
    const ry = 120 - Math.floor(step * 0.5);
    const zFront = 37 + step;
    const zRear = 35 - step;
    const shingle = isHighDetail && step % 3 === 0 ? P.roofShingleWarm : P.roofShingle;
    if (zFront <= 65) {
      g.box(5, ry, zFront, 114, ry + 1, Math.min(65, zFront + stepInc - 1), shingle, 'tile');
      if (isHighDetail) {
        for (const rx of [10, 32, 59, 86, 108]) {
          g.box(rx, ry - 2, zFront, rx + 2, ry - 1, zFront, P.oakDark, 'timber');
        }
      }
    }
    if (zRear >= 7) {
      g.box(5, ry, Math.max(7, zRear - stepInc + 1), 114, ry + 1, zRear, shingle, 'tile');
      if (isHighDetail) {
        for (const rx of [10, 32, 59, 86, 108]) {
          g.box(rx, ry - 2, zRear, rx + 2, ry - 1, zRear, P.oakDark, 'timber');
        }
      }
    }
  }

  // Front-center ceremonial tapping-festival wooden signboard (x = 34..85, y = 94..105, z = 59..63)
  g.box(34, 94, 59, 85, 105, 62, P.oakDark, 'timber');
  g.box(36, 96, 61, 83, 103, 62, P.signFace, 'endgrain');
  if (isHighDetail) {
    g.box(33, 94, 59, 35, 106, 63, P.ironDark, 'iron');
    g.box(84, 94, 59, 86, 106, 63, P.ironDark, 'iron');
    g.box(36, 95, 62, 37, 96, 63, P.brassGold, 'brass');
    g.box(82, 95, 62, 83, 96, 63, P.brassGold, 'brass');
    g.box(36, 103, 62, 37, 104, 63, P.brassGold, 'brass');
    g.box(82, 103, 62, 83, 104, 63, P.brassGold, 'brass');
    g.box(56, 105, 61, 63, 108, 63, P.copperWarm, 'metal');
    g.box(58, 108, 61, 61, 110, 63, P.brassGold, 'brass');
  }
}

function walkNodes(root, fn) {
  if (!root) return;
  fn(root);
  if (Array.isArray(root.children)) {
    for (const child of root.children) walkNodes(child, fn);
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D) return;
  let minY = Infinity;
  let maxY = -Infinity;
  walkNodes(handle.object3D, (node) => {
    const pos = node.geometry?.attributes?.position;
    const arr = pos?.array;
    if (!arr || !arr.length) return;
    for (let i = 1; i < arr.length; i += 3) {
      const y = arr[i];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  });
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    walkNodes(handle.object3D, (node) => {
      const pos = node.geometry?.attributes?.position;
      const arr = pos?.array;
      if (!arr || !arr.length) return;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= minY;
      }
      pos.needsUpdate = true;
      node.geometry.computeBoundingBox?.();
      node.geometry.computeBoundingSphere?.();
    });
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = Number((maxY - minY).toFixed(4));
    }
  } else if (handle.bounds?.min) {
    handle.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  sculptBaseAndFootRail(g, isHighDetail);
  sculptCounterBodyAndWheatRelief(g, isHighDetail);
  sculptCountertopDripGrateAndCradle(g, isHighDetail);
  sculptFourPostCanopyAndSignboard(g, isHighDetail);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}
