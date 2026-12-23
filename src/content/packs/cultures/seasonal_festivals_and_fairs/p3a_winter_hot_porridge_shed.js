/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3a_winter_hot_porridge_shed.js
 * Phase 3 Wave P3A09 rework for `c8_fest_winter_hot_porridge_shed`
 * (热汤施粥棚 / Solstice Hot Porridge Charity Shed).
 *
 * Rework improvements over Phase 1:
 * - Resolves `missing_glow` with thick incandescent charcoal, ash-pit embers, and
 *   leaping flame tongues inside the cauldron hearth firebox and stoking mouth using
 *   `emissive_lamp` (`0xff440a` / `0xff7018` / `0xffb030`), visible at both LOD0 and LOD1.
 * - Replaces legacy lantern material with `emissive_lamp` across twin warm oiled-paper
 *   eaves lanterns flanking the charity signboard for vivid night/moonlight readability.
 * - Preserves unobstructed hollow brick-and-iron chimney flue (`interiorMeta.flueChannels`,
 *   `facilities.hearths` with `flueTopPos`), v1 `atomicSpec`, and `furnishingMeta`.
 * - Optimizes roof snowdrift and surface paint quantization so greedy meshing keeps
 *   LOD0 well below the 90k vertex ceiling while preserving rich silhouette detail.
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

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '热汤施粥棚',
  nameZh: '热汤施粥棚',
  nameEn: 'Solstice Hot Porridge Charity Shed',
  lore: '冬至节庆街口搭设的木构积雪瓦顶施粥棚，红砖矮灶内炭火熊熊、火舌跃动，上架硕大铸铁粥釜与长柄木勺，通天砖铁烟囱穿屋顶而上，前设木柜叠放陶碗木匙，后堆麻布粮袋，檐下悬双盏暖光油纸灯笼。',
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

function coarsePaint(kind, base, step = 16) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addTimberKneeBrace(g, px, yTop, pz, dxDir, dzDir, span, P) {
  for (let i = 0; i <= span; i += 2) {
    const x = px + dxDir * i;
    const z = pz + dzDir * i;
    const y = yTop - span + i;
    clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, P.timberMidFlat);
  }
}

function addSoupBowl(g, cx, yBase, cz, P, filled = false) {
  clampBox(g, cx - 2, yBase, cz - 2, cx + 2, yBase, cz + 2, P.bowlTerracottaDark);
  clampBox(g, cx - 3, yBase + 1, cz - 3, cx + 3, yBase + 3, cz + 3, P.bowlTerracotta);
  g.clearBox(cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 3, cz + 2);
  if (filled) {
    clampBox(g, cx - 2, yBase + 2, cz - 2, cx + 2, yBase + 2, cz + 2, P.porridgeCream);
    clampBox(g, cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, P.porridgeGrain);
  }
}

function addBurlapSack(g, cx, yBase, cz, height, radius, P, openTop = false) {
  for (let y = 0; y < height; y += 2) {
    const y1 = Math.min(height - 1, y + 1);
    const t = y / Math.max(1, height - 1);
    const r = radius * (t < 0.78 ? 0.88 + 0.16 * Math.sin(t * Math.PI) : 0.42 + (t - 0.78) * 0.6);
    const ri = Math.ceil(r);
    const col = Math.abs(t - 0.78) < 0.1 ? P.ropeCord : y % 6 === 0 ? P.burlapDark : P.burlapLight;
    for (let dz = -ri; dz <= ri; dz += 2) {
      const dz1 = Math.min(ri, dz + 1);
      const spanX = Math.floor(Math.sqrt(Math.max(0, r * r - dz * dz)));
      if (spanX >= 0) {
        clampBox(g, cx - spanX, yBase + y, cz + dz, cx + spanX, yBase + y1, cz + dz1, col);
      }
    }
  }
  if (openTop) {
    clampBox(g, cx - 3, yBase + height - 2, cz - 3, cx + 3, yBase + height - 1, cz + 3, P.oatGold);
  }
}

function addEavesLantern(g, lx, lz, zFront, P) {
  clampBox(g, lx, 89, zFront - 1, lx, 94, lz + 1, P.ironDark, 'forged_metal');
  clampBox(g, lx, 82, lz, lx, 93, lz, P.ironDark, 'forged_metal');
  clampBox(g, lx - 3, 80, lz - 3, lx + 3, 82, lz + 3, P.timberDarkFlat);
  // Thick glowing oiled-paper core (emissive_lamp, visible at LOD0 & LOD1)
  clampBox(g, lx - 3, 72, lz - 3, lx + 3, 79, lz + 3, P.lanternGlow, 'emissive_lamp');
  clampBox(g, lx - 2, 74, lz - 2, lx + 2, 77, lz + 2, P.lanternCore, 'emissive_lamp');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, lx + dx, 72, lz + dz, lx + dx, 79, lz + dz, P.timberDarkFlat);
    }
  }
  clampBox(g, lx - 3, 70, lz - 3, lx + 3, 71, lz + 3, P.timberDarkFlat);
  clampBox(g, lx, 66, lz, lx, 69, lz, P.festiveRed);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x51575d, 16),
    cobbleMid: coarsePaint('ashlar', 0x6a7178, 16),
    stoneCap: 0x8f959a,
    snowPure: 0xf1f5f8,
    snowShade: 0xd6e1ea,
    iceTint: 0xc2d8e8,
    timberDark: coarsePaint('timber', 0x4b3220, 16),
    timberDarkFlat: 0x49301f,
    timberMid: coarsePaint('timber', 0x6f4b30, 16),
    timberMidFlat: 0x6f4b30,
    timberWarm: coarsePaint('timber', 0x8e633f, 12),
    shingleDark: 0x5c3e2a,
    shingleLight: 0x78543a,
    brickBody: coarsePaint('ashlar', 0x994736, 12),
    brickDark: 0x6e3125,
    hearthSoot: 0x262425,
    charWood: 0x1e1817,
    castIron: 0x2f343a,
    ironDark: 0x262a2f,
    ironBand: 0x555c64,
    porridgeCream: 0xe6d6b0,
    porridgeOchre: 0xd2b77e,
    porridgeGrain: 0xb68b52,
    porridgeBerry: 0x9e3836,
    ladleWood: 0xb48653,
    bowlTerracotta: 0xa65c3e,
    bowlTerracottaDark: 0x763f2a,
    burlapLight: 0xb89c72,
    burlapDark: 0x8d744f,
    ropeCord: 0x6a5334,
    oatGold: 0xdec27d,
    festiveRed: 0xa82e2b,
    festiveGold: 0xdfb44e,
    emberRed: 0xff440a,
    flameOrange: 0xff7018,
    flameGold: 0xffb030,
    lanternGlow: 0xffe084,
    lanternCore: 0xffc858,
  };

  // =========================================================================
  // 1. GROUNDED COBBLESTONE PLINTH, CEDAR DUCKBOARD & SNOWDRIFTS (y = 0..8)
  // =========================================================================
  clampBox(g, 6, 0, 10, 141, 3, 95, P.cobbleDark);
  clampBox(g, 8, 4, 12, 139, 4, 93, P.cobbleMid);
  // Slatted cedar stall duckboard floor (y = 5..6, x = 14..134, z = 18..82)
  for (let x = 14; x <= 128; x += 8) {
    clampBox(g, x, 5, 18, x + 5, 6, 82, P.timberMidFlat);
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

  for (const px of X_POSTS) {
    clampBox(g, px - 2, 7, Z_REAR - 2, px + 2, 114, Z_REAR + 2, P.timberDark);
    clampBox(g, px - 2, 7, Z_FRONT - 2, px + 2, 94, Z_FRONT + 2, P.timberDark);
    clampBox(g, px - 3, 5, Z_REAR - 3, px + 3, 9, Z_REAR + 3, P.stoneCap);
    clampBox(g, px - 3, 5, Z_FRONT - 3, px + 3, 9, Z_FRONT + 3, P.stoneCap);
  }
  clampBox(g, 14, 110, Z_REAR - 2, 134, 114, Z_REAR + 2, P.timberDark);
  clampBox(g, 14, 90, Z_FRONT - 2, 134, 94, Z_FRONT + 2, P.timberDark);
  // Sloped side tie-rafters connecting rear posts to front posts
  for (const px of X_POSTS) {
    for (let z = Z_REAR; z <= Z_FRONT; z += 4) {
      const t = (z - Z_REAR) / (Z_FRONT - Z_REAR);
      const yBeam = Math.round(111 - t * 20);
      clampBox(g, px - 2, yBeam - 2, z, px + 2, yBeam + 1, Math.min(Z_FRONT, z + 3), P.timberDarkFlat);
    }
  }
  for (const px of X_POSTS) {
    if (px > 18) addTimberKneeBrace(g, px, 90, Z_FRONT, -1, 0, 10, P);
    if (px < 130) addTimberKneeBrace(g, px, 90, Z_FRONT, 1, 0, 10, P);
    addTimberKneeBrace(g, px, 90, Z_FRONT, 0, -1, 9, P);
  }

  // Sheltered rear plank wind-wall
  clampBox(g, 18, 7, 20, 130, 109, 22, P.timberMid);
  for (let py = 18; py <= 102; py += 16) {
    clampBox(g, 18, py, 19, 130, py, 23, P.timberDarkFlat);
  }
  // Half-height side plank wind-screens
  clampBox(g, 17, 7, 22, 19, 44, 78, P.timberMid);
  clampBox(g, 16, 44, 21, 20, 46, 79, P.timberDarkFlat);
  clampBox(g, 129, 7, 22, 131, 44, 78, P.timberMid);
  clampBox(g, 128, 44, 21, 132, 46, 79, P.timberDarkFlat);

  // Festive crimson-and-gold charity signboard hung beneath front eaves beam
  clampBox(g, 46, 80, Z_FRONT + 2, 102, 90, Z_FRONT + 4, P.festiveRed);
  clampBox(g, 45, 79, Z_FRONT + 2, 103, 81, Z_FRONT + 5, P.timberDarkFlat);
  clampBox(g, 45, 89, Z_FRONT + 2, 103, 91, Z_FRONT + 5, P.timberDarkFlat);
  for (const cx of [56, 68, 80, 92]) {
    clampBox(g, cx - 2, 83, Z_FRONT + 5, cx + 2, 87, Z_FRONT + 5, P.festiveGold);
    clampBox(g, cx, 82, Z_FRONT + 5, cx, 88, Z_FRONT + 5, P.festiveGold);
  }

  // =========================================================================
  // 3. MASONRY CAULDRON HEARTH, GLOWING FIREBOX, CAST-IRON CAULDRON & LADLE
  // =========================================================================
  const HX = 48;
  const HZ = 48;
  // Circular-octagonal red-brick hearth drum (r = 18, y = 6..34)
  for (let y = 6; y <= 34; y += 2) {
    const y1 = Math.min(34, y + 1);
    const r = y <= 10 ? 19 : 17.5;
    const ri = Math.ceil(r);
    const col = y >= 32 ? P.stoneCap : y <= 9 ? P.cobbleDark : P.brickBody;
    for (let dz = -ri; dz <= ri; dz += 2) {
      const dz1 = Math.min(ri, dz + 1);
      const spanX = Math.floor(Math.sqrt(Math.max(0, r * r - dz * dz)));
      if (spanX >= 0) {
        clampBox(g, HX - spanX, y, HZ + dz, HX + spanX, y1, HZ + dz1, col);
      }
    }
  }
  // Carve hollow firebox interior & arched front stoking mouth
  g.clearBox(HX - 10, 8, HZ - 10, HX + 10, 24, HZ + 10);
  clampBox(g, HX - 10, 7, HZ - 10, HX + 10, 7, HZ + 14, P.hearthSoot);
  for (let dx = -8; dx <= 8; dx += 2) {
    const dx1 = Math.min(8, dx + 1);
    const h = 16 + Math.floor(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.7);
    g.clearBox(HX + dx, 8, HZ + 8, HX + dx1, h, HZ + 20);
    clampBox(g, HX + dx, h + 1, HZ + 16, HX + dx1, h + 3, HZ + 19, P.brickDark);
  }

  // Glowing ash-pit embers beneath grate (clearly visible from front stoking arch)
  clampBox(g, HX - 7, 8, HZ - 2, HX + 7, 9, HZ + 15, P.emberRed, 'emissive_lamp');
  // Forged-iron firebox grate bars silhouetted over glowing ash pit
  for (let gx = HX - 6; gx <= HX + 6; gx += 4) {
    clampBox(g, gx, 9, HZ - 6, gx, 10, HZ + 10, P.ironDark, 'forged_metal');
  }

  // Sculpted incandescent firewood charcoal bed, embers & leaping flames (emissive_lamp)
  // Kept at z >= 44 so rear flue throat (z = 24..42) remains 100% unobstructed
  clampBox(g, HX - 8, 10, HZ - 3, HX - 6, 12, HZ + 12, P.charWood);
  clampBox(g, HX + 6, 10, HZ - 3, HX + 8, 12, HZ + 12, P.charWood);
  clampBox(g, HX - 7, 10, HZ - 3, HX + 7, 13, HZ + 15, P.emberRed, 'emissive_lamp');
  clampBox(g, HX - 6, 12, HZ - 1, HX + 6, 14, HZ + 13, P.flameOrange, 'emissive_lamp');
  // Thick bright golden fire heart (6x6x10 at LOD0 -> 3x3x5 at LOD1)
  clampBox(g, HX - 3, 13, HZ, HX + 3, 18, HZ + 10, P.flameGold, 'emissive_lamp');
  // Upper central flame tongue licking underside of cauldron
  clampBox(g, HX - 2, 19, HZ + 2, HX + 2, 21, HZ + 8, P.flameOrange, 'emissive_lamp');
  // Flanking flame tongues visible directly inside the arched stoking mouth
  clampBox(g, HX - 6, 13, HZ + 4, HX - 4, 17, HZ + 12, P.flameOrange, 'emissive_lamp');
  clampBox(g, HX + 4, 13, HZ + 4, HX + 6, 17, HZ + 12, P.flameOrange, 'emissive_lamp');
  // Spilled glowing embers on front stoking sill for vivid moonlight readability
  clampBox(g, HX - 5, 8, HZ + 15, HX + 5, 10, HZ + 20, P.emberRed, 'emissive_lamp');
  clampBox(g, HX - 3, 9, HZ + 16, HX + 3, 11, HZ + 18, P.flameOrange, 'emissive_lamp');

  // Huge riveted cast-iron porridge cauldron seated snugly in the masonry hearth (y = 26..48)
  for (let y = 26; y <= 48; y += 2) {
    const y1 = Math.min(48, y + 1);
    const t = (y - 26) / 22;
    const outerR = 13.5 + Math.sin(t * Math.PI * 0.82) * 4.5;
    const innerR = outerR - 2.4;
    const ri = Math.ceil(outerR);
    const col = y >= 46 ? P.ironBand : P.castIron;
    for (let dz = -ri; dz <= ri; dz += 2) {
      const dz1 = Math.min(ri, dz + 1);
      const spanOuter = Math.floor(Math.sqrt(Math.max(0, outerR * outerR - dz * dz)));
      if (spanOuter < 0) continue;
      if (y <= 28) {
        clampBox(g, HX - spanOuter, y, HZ + dz, HX + spanOuter, y1, HZ + dz1, col, 'forged_metal');
      } else {
        const innerSq = innerR * innerR - dz * dz;
        if (innerSq <= 0) {
          clampBox(g, HX - spanOuter, y, HZ + dz, HX + spanOuter, y1, HZ + dz1, col, 'forged_metal');
        } else {
          const spanInner = Math.ceil(Math.sqrt(innerSq));
          if (spanOuter >= spanInner) {
            clampBox(g, HX - spanOuter, y, HZ + dz, HX - spanInner, y1, HZ + dz1, col, 'forged_metal');
            clampBox(g, HX + spanInner, y, HZ + dz, HX + spanOuter, y1, HZ + dz1, col, 'forged_metal');
          }
        }
      }
    }
  }
  clampBox(g, HX - 20, 41, HZ - 3, HX - 17, 45, HZ + 3, P.ironBand, 'forged_metal');
  clampBox(g, HX + 17, 41, HZ - 3, HX + 20, 45, HZ + 3, P.ironBand, 'forged_metal');

  // Thick textured creamy oat-and-millet porridge inside cauldron
  for (let dz = -14; dz <= 14; dz += 2) {
    for (let dx = -14; dx <= 14; dx += 2) {
      const d = Math.hypot(dx, dz);
      if (d <= 14.2) {
        const mound = Math.round(Math.cos(d * 0.14) * 1.4);
        const topY = 43 + mound;
        let col = P.porridgeCream;
        if ((dx * 3 + dz * 5) % 14 === 0) col = P.porridgeBerry;
        else if ((dx + dz) % 6 === 0) col = P.porridgeGrain;
        else if (d > 11) col = P.porridgeOchre;
        clampBox(g, HX + dx, 39, HZ + dz, HX + dx + 1, topY, HZ + dz + 1, col);
      }
    }
  }

  // Long carved wooden porridge ladle dipping into cauldron and leaning over east rim
  clampBox(g, HX + 1, 41, HZ - 2, HX + 7, 44, HZ + 4, P.ladleWood);
  for (let i = 0; i <= 18; i += 2) {
    const lx = HX + 5 + i;
    const ly = 44 + Math.round(i * 0.85);
    const lz = HZ + 1 + Math.round(i * 0.25);
    clampBox(g, lx, ly, lz, lx + 1, ly + 1, lz + 1, P.ladleWood);
  }

  // =========================================================================
  // 4. SERVING COUNTER, EARTHENWARE BOWLS, WOODEN SPOONS, SACKS & LANTERNS
  // =========================================================================
  clampBox(g, 74, 6, 68, 128, 39, 80, P.timberMid);
  for (let bx = 76; bx <= 126; bx += 10) {
    clampBox(g, bx, 8, 81, bx + 1, 38, 81, P.timberDarkFlat);
  }
  clampBox(g, 72, 40, 66, 130, 42, 83, P.timberWarm);

  // Stacked earthenware soup bowls on the serving counter
  addSoupBowl(g, 82, 43, 74, P, false);
  addSoupBowl(g, 82, 47, 74, P, false);
  addSoupBowl(g, 82, 51, 74, P, false);
  addSoupBowl(g, 92, 43, 74, P, false);
  addSoupBowl(g, 92, 47, 74, P, false);
  // Two served hot porridge bowls with carved wooden spoons on wooden tray
  clampBox(g, 100, 43, 69, 124, 43, 79, P.timberDarkFlat);
  addSoupBowl(g, 106, 44, 74, P, true);
  addSoupBowl(g, 118, 44, 74, P, true);
  clampBox(g, 104, 44, 79, 110, 44, 79, P.ladleWood);
  clampBox(g, 116, 44, 79, 122, 44, 79, P.ladleWood);

  // Rear wooden pallet & three plump burlap grain sacks
  clampBox(g, 84, 6, 26, 124, 8, 50, P.timberDarkFlat);
  addBurlapSack(g, 93, 9, 36, 22, 7.5, P, false);
  addBurlapSack(g, 109, 9, 34, 24, 8.0, P, true);
  addBurlapSack(g, 116, 9, 44, 19, 6.8, P, false);

  // Twin hanging warm-glowing oiled-paper lanterns under front eaves (emissive_lamp)
  addEavesLantern(g, 32, 87, Z_FRONT, P);
  addEavesLantern(g, 114, 87, Z_FRONT, P);

  // =========================================================================
  // 5. SNOW-DUSTED CEDAR-SHINGLE LEAN-TO ROOF (y = 88..126)
  // =========================================================================
  for (let z = 10; z <= 94; z += 4) {
    const z1 = Math.min(94, z + 3);
    const t = (z - 10) / 84;
    const baseY = Math.round(119 - t * 27);
    const shingleStep = Math.floor(z / 8) % 2;
    const shingleCol = shingleStep ? P.shingleLight : P.shingleDark;
    // Cedar shingle course across full width
    clampBox(g, 8, baseY, z, 140, baseY + 1 + shingleStep, z1, shingleCol);
    // Exposed timber roof rafters every 20 voxels underneath
    for (let rx = 14; rx <= 134; rx += 20) {
      clampBox(g, rx, baseY - 3, z, rx + 1, baseY - 1, z1, P.timberDarkFlat);
    }
    // Soft undulating winter snow blanket in clean 20-voxel snow pillows
    for (let x = 8; x <= 140; x += 20) {
      const x1 = Math.min(140, x + 19);
      const snowDrift = Math.round(1.8 + Math.sin(x * 0.08 + z * 0.07) * 1.0);
      if (snowDrift > 0) {
        const sy0 = baseY + 2 + shingleStep;
        const sy1 = sy0 + snowDrift;
        clampBox(g, x, sy0, z, x1, sy1 - 1, z1, P.snowShade);
        clampBox(g, x, sy1, z, x1, sy1, z1, P.snowPure);
      }
    }
  }
  // Delicate hanging winter icicles along front eave drip edge
  for (let x = 14; x <= 136; x += 14) {
    const len = 3 + ((x * 7) % 4);
    clampBox(g, x, 91 - len, 94, x, 91, 94, P.iceTint);
  }

  // =========================================================================
  // 6. BRICK & IRON CHIMNEY STACK RISING CLEANLY THROUGH ROOFLINE (y = 6..146)
  // =========================================================================
  clampBox(g, 41, 6, 14, 55, 118, 28, P.brickBody);
  for (let qy = 14; qy <= 106; qy += 14) {
    clampBox(g, 40, qy, 13, 42, qy + 3, 15, P.stoneCap);
    clampBox(g, 54, qy, 13, 56, qy + 3, 15, P.stoneCap);
  }
  clampBox(g, 39, 112, 12, 57, 118, 30, P.brickDark);
  clampBox(g, 40, 119, 13, 56, 120, 29, P.stoneCap);

  // Forged cast-iron upper stovepipe stack rising above snow roof
  clampBox(g, 43, 121, 16, 53, 144, 26, P.castIron, 'forged_metal');
  for (const by of [126, 134, 142]) {
    clampBox(g, 42, by, 15, 54, by + 1, 27, P.ironBand, 'forged_metal');
  }
  clampBox(g, 42, 145, 15, 54, 146, 27, P.ironDark, 'forged_metal');

  // =========================================================================
  // 7. FINAL TRUE HOLLOW VERTICAL CHIMNEY FLUE CARVE (UNOBSTRUCTED TO SKY)
  // =========================================================================
  g.clearBox(45, 12, 18, 51, DIM_Y - 1, 24);
  g.clearBox(45, 12, 24, 51, 22, 42);

  return finish(ITEM_ID, __w25bTagGrid(g, __W25B_RULES), finishOpts, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  ITEM_ID,
  spec,
  facadePlan,
  interiorMeta,
  facilities,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
});




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('snow', (r,g,b,h,s,v) => v > 0.80 && s < 0.14),
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 12 && h <= 52 && s > 0.62 && v > 0.72),
        __w25bRule('fabric', (r,g,b,h,s,v) => (h <= 14 || h >= 338) && s > 0.45),
        __w25bRule('glaze', (r,g,b,h,s,v) => v > 0.68 && s < 0.25 && h >= 18 && h <= 60),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.24 && s < 0.22),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.18 && v >= 0.24 && v < 0.60),
      ]; rules.fallback = 'timber'; return rules;
    })();
