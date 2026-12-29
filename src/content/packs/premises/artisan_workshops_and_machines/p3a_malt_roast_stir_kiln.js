/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3a_malt_roast_stir_kiln.js
 * Phase 3 Wave P3A04 (HM Hearth Rework - missing_glow fix):
 * `c11_mch_malt_roast_stir_kiln` (麦芽烘焙翻炉 / Bevel-Geared Malt Roasting and Stirring Kiln).
 *
 * Brewery artisan malt-roasting kiln and mechanical stirrer grounded at y = 0:
 * - Grounded workshop flagstone plinth at y = 0 with iron ash-catch hearth plate.
 * - Red-brick and iron-banded cylindrical malt-roasting kiln with arched lower stoking
 *   firebox, pale fireclay voussoirs, hinged iron stoke door, and bright glowing charcoal,
 *   incandescent embers, and roaring flame tongues (`emissive_lamp`, 2x2x2+ thick core
 *   preserved in both LOD0 and LOD1 for vivid moonlight visibility).
 * - Perforated copper roasting drum floor supporting a golden-amber roasted malt bed.
 * - Overhead cast-iron bevel-gear crown, horizontal drive pinion with spoked flywheel,
 *   and vertical stirring paddle shaft with angled copper-iron rake blades.
 * - Conical riveted iron chimney hood tapering in stepped sheet courses to an open top
 *   stack housing a TRUE hollow unobstructed vertical chimney flue from firebox to crown
 *   (`interiorMeta.flueChannels` and `facilities.hearths` with `flueTopPos`).
 * - Flanking oak roasted-malt cooling tray, plump burlap grain sacks, and wooden malt shovel.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_malt_roast_stir_kiln';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 116; // 2.32m
const DIM_Y = 136; // 2.72m
const DIM_Z = 96; // 1.92m

const CX = 58;
const CZ = 48;

// Kiln cylinder center and rear-aligned unobstructed vertical flue shaft
const KCX = 48;
const KCZ = 48;
const FLUE_X0 = 44;
const FLUE_X1 = 52;
const FLUE_Z0 = 33;
const FLUE_Z1 = 39;
const FLUE_BOTTOM_V = 12;
const FLUE_TOP_V = 135;
const STACK_CX = 48;
const STACK_CZ = 36;

export const facadePlan = Object.freeze({
  a: 4,
  b: 111,
  c: 4,
  d: 91,
  grade: 0,
  plate: 68,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localPos(STACK_CX, 131, STACK_CZ);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'malt_kiln_chimney_flue',
  kind: 'chimney_flue',
  x: r4((STACK_CX - CX) * VOXEL_SIZE),
  z: r4((STACK_CZ - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(131 * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
  radius: r4(4.0 * VOXEL_SIZE),
  hearthBoundsVoxels: Object.freeze({ x0: 34, y0: 7, z0: 34, x1: 62, y1: 31, z1: 62 }),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, 132, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(64 * VOXEL_SIZE),
    r3((132 - 64) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'malt_kiln_stoking_firebox',
      kind: 'malt_roasting_kiln',
      fireboxCenter: localPos(KCX, 16, KCZ + 6),
      stokePort: localPos(KCX, 16, KCZ + 22),
      roastingDeck: localPos(KCX, 37, KCZ),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'bevel_geared_malt_stirrer',
      kind: 'bevel_gear_stirring_drive',
      crownGearCenter: localPos(KCX, 72, KCZ),
      pinionGearCenter: localPos(KCX + 12, 74, KCZ),
      flywheelCenter: localPos(KCX + 26, 74, KCZ),
      paddleShaftBase: localPos(KCX, 39, KCZ),
      gearRatio: 2.5,
      driveMode: 'manual_or_belt_rotary',
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'furnishing',
  placement: 'floor',
  footprintM: Object.freeze([r3(108 * VOXEL_SIZE), r3(88 * VOXEL_SIZE)]),
  heightM: r3(132 * VOXEL_SIZE),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'stoking_firebox_front',
      role: 'stoke_firebox',
      position: localPos(KCX, 0, KCZ + 34),
      facing: Object.freeze([0, 0, -1]),
      approachLocal: Object.freeze({ position: Object.freeze({ x: r4((KCX - CX) * VOXEL_SIZE), y: 0, z: r4((KCZ + 44 - CZ) * VOXEL_SIZE) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: r4((KCX - CX) * VOXEL_SIZE), y: 0, z: r4((KCZ + 34 - CZ) * VOXEL_SIZE) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: r4((KCX - CX) * VOXEL_SIZE), y: 0, z: r4((KCZ + 52 - CZ) * VOXEL_SIZE) }) }),
    }),
    Object.freeze({
      id: 'malt_cooling_tray_side',
      role: 'rake_malt',
      position: localPos(91, 0, 88),
      facing: Object.freeze([0, 0, -1]),
    }),
    Object.freeze({
      id: 'flywheel_crank_east',
      role: 'turn_stirrer',
      position: localPos(KCX + 34, 0, KCZ),
      facing: Object.freeze([-1, 0, 0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze({
  mechanismType: 'bevel_gear_crown_and_stirring_paddle',
  synchronizedDrive: true,
  axes: Object.freeze([
    Object.freeze({
      id: 'overhead_bevel_crown_gear',
      pivot: localPos(KCX, 72, KCZ),
      axis: Object.freeze([0, 1, 0]),
      mode: 'rotate',
      angularSpeedRadPerSec: 0.9,
    }),
    Object.freeze({
      id: 'vertical_stirring_paddle_shaft',
      pivot: localPos(KCX, 42, KCZ),
      axis: Object.freeze([0, 1, 0]),
      mode: 'rotate',
      angularSpeedRadPerSec: 0.9,
    }),
    Object.freeze({
      id: 'drive_bevel_pinion_and_flywheel',
      pivot: localPos(KCX + 18, 74, KCZ),
      axis: Object.freeze([1, 0, 0]),
      mode: 'rotate',
      angularSpeedRadPerSec: -2.25,
    }),
  ]),
});

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  seat: 'P3A04-neon04',
  kind: 'malt_roasting_kiln',
  nameZh: '麦芽烘焙翻炉',
  nameEn: 'Bevel-Geared Malt Roasting and Stirring Kiln',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 1,
  emissiveFireGlow: true,
  materials: Object.freeze([
    'kiln_red_brick',
    'forged_cast_iron',
    'perforated_copper',
    'roasted_malt_and_oak',
    'emissive_lamp',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '麦芽烘焙翻炉',
  nameZh: '麦芽烘焙翻炉',
  nameEn: 'Bevel-Geared Malt Roasting and Stirring Kiln',
  lore: '酿酒工坊内铁箍加固的红砖圆筒麦芽烘焙炉，底层拱门炉膛内炽炭红焰熊熊跃动，上承穿孔紫铜烘床、铸铁伞齿轮冠与立式翻麦搅拌桨轴，铆接铁锥烟罩直通真中空烟囱，旁置琥珀色烘焙麦芽木槽、粗麻麦袋与木制翻麦铲。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'guild_brewers_and_maltsters',
  grade: 0,
  footprintW: r3(108 * VOXEL_SIZE),
  footprintD: r3(88 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['brewery', 'kiln', 'malt_roaster', 'bevel_gear', 'furnishing', 'hearth']),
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

function addCylinderRing(g, cx, cz, y0, y1, rOut, rIn, color, mat = 1) {
  const x0 = Math.max(0, Math.floor(cx - rOut));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rOut));
  const z0 = Math.max(0, Math.floor(cz - rOut));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rOut));
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && d >= rIn) {
          g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_malt_roast_kiln',
      kind: 'station',
      domain: 'malt_roasting',
      socket: 'stoking_firebox_front',
      at: Object.freeze([0, 0.85, 0.55]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    plinthDark: 0x4b4f56,
    plinthFlagstone: 0x6f747b,
    plinthTrim: 0x8b9096,
    brickDark: 0x733227,
    brickBody: 0x994434,
    brickWarm: 0xb0533f,
    fireclayPale: 0xc9b491,
    sootBlack: 0x24262a,
    ashPale: 0x9e9b93,
    charcoal: 0x1b1d21,
    emberDeep: 0xff440a,
    flameOrange: 0xff7018,
    flameGold: 0xffaa2a,
    ironDark: 0x292d34,
    ironMid: 0x3e444d,
    ironLight: 0x58606b,
    copperDark: 0x9a5530,
    copperBright: 0xc97642,
    brass: 0xd0a246,
    maltGold: 0xdca542,
    maltAmber: 0xc2832e,
    maltToasted: 0x9e6224,
    oakDark: 0x523620,
    oakMid: 0x7b5332,
    oakLight: 0x9e7147,
    ashHandle: 0xb88f5c,
    burlapLight: 0xc4ab7d,
    burlapMid: 0xa68c5e,
    burlapShadow: 0x856d45,
    hempRope: 0xd9c292,
  };

  // =========================================================================
  // 1. GROUNDED WORKSHOP STONE PLINTH & ASH-CATCH PLATE (y = 0..4)
  // =========================================================================
  clampBox(g, 4, 0, 4, 111, 2, 91, P.plinthDark, 'stone');
  clampBox(g, 6, 3, 6, 109, 4, 89, P.plinthFlagstone, 'ashlar');
  clampBox(g, 4, 3, 4, 111, 3, 6, P.plinthTrim, 'ashlar');
  clampBox(g, 4, 3, 89, 111, 3, 91, P.plinthTrim, 'ashlar');
  clampBox(g, 34, 4, 68, 62, 4, 85, P.ironDark, 'forged_metal');
  clampBox(g, 35, 4, 69, 61, 4, 84, P.ironMid, 'forged_metal');

  // =========================================================================
  // 2. RED-BRICK & IRON-BANDED CYLINDRICAL KILN BODY (y = 5..63)
  // =========================================================================
  addCylinderRing(g, KCX, KCZ, 5, 7, 25.2, 0, P.brickDark, 'ashlar');
  addCylinderRing(g, KCX, KCZ, 8, 34, 23.2, 14.5, P.brickBody, 'ashlar');
  addCylinderRing(g, KCX, KCZ, 8, 31, 16.2, 14.2, P.sootBlack, 'stone');
  addCylinderRing(g, KCX, KCZ, 7, 7, 14.2, 0, P.ashPale, 'stone');

  for (let gx = KCX - 11; gx <= KCX + 11; gx += 4) {
    clampBox(g, gx, 8, KCZ - 11, gx + 1, 9, KCZ + 11, P.ironDark, 'forged_metal');
  }
  clampBox(g, KCX - 10, 9, KCZ - 8, KCX + 10, 10, KCZ + 12, P.charcoal, 'stone');

  // Arched South Stoking Firebox Port (x = 40..56, y = 8..25, z = 56..74)
  for (let x = 40; x <= 56; x += 1) {
    const dx = x - KCX;
    const archTop = 18 + Math.round(Math.sqrt(Math.max(0, 64 - dx * dx)) * 0.85);
    g.clearBox(x, 8, 56, x, archTop, 74);
    clampBox(
      g,
      x,
      archTop + 1,
      67,
      x,
      archTop + 3,
      72,
      Math.abs(dx) % 2 === 0 ? P.fireclayPale : P.brickWarm,
      'ashlar',
    );
  }
  clampBox(g, 37, 8, 67, 39, 20, 72, P.fireclayPale, 'ashlar');
  clampBox(g, 57, 8, 67, 59, 20, 72, P.fireclayPale, 'ashlar');
  clampBox(g, 37, 7, 68, 59, 8, 74, P.ironMid, 'forged_metal');

  // Half-open forged-iron stoking door swung out on the west jamb
  clampBox(g, 35, 9, 72, 37, 21, 82, P.ironDark, 'forged_metal');
  clampBox(g, 34, 12, 73, 38, 13, 81, P.ironLight, 'forged_metal');
  clampBox(g, 34, 17, 73, 38, 18, 81, P.ironLight, 'forged_metal');
  clampBox(g, 35, 14, 82, 37, 16, 83, P.brass, 'brass');

  // =========================================================================
  // 2B. INCANDESCENT CHARCOAL BED, EMBERS & FLAME TONGUES (`emissive_lamp`)
  //     Even-aligned >= 2x2x2 thick fire core inside the firebox & stoke mouth
  //     so warm orange-gold hearth fire glows brightly in BOTH LOD0 and LOD1.
  //     Stays south of rear flue (z >= 42) so vertical flue remains 100% clear.
  // =========================================================================
  clampBox(g, 40, 10, 42, 55, 11, 65, P.emberDeep, 'emissive_lamp');
  clampBox(g, 42, 12, 46, 53, 13, 63, P.flameOrange, 'emissive_lamp');
  clampBox(g, 44, 12, 52, 51, 15, 61, P.flameGold, 'emissive_lamp');
  clampBox(g, 46, 16, 54, 49, 21, 59, P.flameGold, 'emissive_lamp');
  clampBox(g, 46, 22, 54, 49, 23, 57, P.flameOrange, 'emissive_lamp');
  clampBox(g, 42, 14, 54, 45, 19, 59, P.flameOrange, 'emissive_lamp');
  clampBox(g, 50, 14, 52, 53, 19, 57, P.flameOrange, 'emissive_lamp');
  clampBox(g, 44, 14, 46, 51, 17, 51, P.emberDeep, 'emissive_lamp');
  clampBox(g, 44, 9, 64, 51, 10, 67, P.emberDeep, 'emissive_lamp');
  clampBox(g, 46, 9, 66, 49, 10, 69, P.flameOrange, 'emissive_lamp');

  // Forged-iron tension bands & turnbuckle lugs wrapping the cylindrical kiln
  for (const bandY of [11, 24, 35, 47]) {
    addCylinderRing(g, KCX, KCZ, bandY, bandY + 1, 24.0, 22.4, P.ironDark, 'forged_metal');
    for (const sx of [-1, 1]) {
      clampBox(
        g,
        KCX + sx * 24 - 1,
        bandY - 1,
        KCZ - 2,
        KCX + sx * 24 + 1,
        bandY + 2,
        KCZ + 2,
        P.ironLight,
        'forged_metal',
      );
      clampBox(
        g,
        KCX + sx * 25,
        bandY,
        KCZ - 1,
        KCX + sx * 25,
        bandY + 1,
        KCZ + 1,
        P.brass,
        'brass',
      );
    }
  }

  // =========================================================================
  // 3. PERFORATED COPPER ROASTING FLOOR & GOLDEN-AMBER MALT BED (y = 32..48)
  // =========================================================================
  addCylinderRing(g, KCX, KCZ, 33, 35, 20.5, 0, P.copperDark, 'metal');
  addCylinderRing(g, KCX, KCZ, 35, 35, 19.5, 0, P.copperBright, 'metal');
  for (let pz = KCZ - 8; pz <= KCZ + 8; pz += 8) {
    for (let px = KCX - 8; px <= KCX + 8; px += 8) {
      if (Math.hypot(px - KCX, pz - KCZ) <= 13.0) {
        g.clearBox(px, 33, pz, px + 1, 35, pz + 1);
      }
    }
  }

  addCylinderRing(g, KCX, KCZ, 36, 48, 23.0, 18.2, P.brickBody, 'ashlar');
  addCylinderRing(g, KCX, KCZ, 49, 50, 23.8, 17.8, P.copperDark, 'metal');

  // Wide front inspection & malt-raking bay window cut into the upper drum (south side)
  g.clearBox(34, 42, 60, 62, 64, 74);
  clampBox(g, 34, 40, 64, 62, 41, 72, P.copperBright, 'metal');

  // Golden-Amber Roasted Malt Grain Bed spread over the copper roasting floor (y = 36..39)
  for (let z = KCZ - 17; z <= KCZ + 17; z += 1) {
    for (let x = KCX - 17; x <= KCX + 17; x += 1) {
      const d = Math.hypot(x - KCX, z - KCZ);
      if (d <= 17.2) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const bx = Math.floor(x / 3);
        const bz = Math.floor(z / 3);
        const col =
          (bx + bz) % 4 === 0 ? P.maltToasted : (bx + bz * 2) % 3 === 0 ? P.maltAmber : P.maltGold;
        const topY = d < 9 ? 38 : 37;
        clampBox(g, x, 36, z, x, topY, z, col, 'sand');
      }
    }
  }

  // Four heavy forged-iron stanchion pillars rising from kiln rim to chimney hood (y = 49..67)
  const stanchionAngles = [35, 145, 215, 325];
  for (const deg of stanchionAngles) {
    const rad = (deg * Math.PI) / 180;
    const sx = Math.round(KCX + Math.cos(rad) * 20.5);
    const sz = Math.round(KCZ + Math.sin(rad) * 20.5);
    clampBox(g, sx - 2, 49, sz - 2, sx + 2, 67, sz + 2, P.ironDark, 'forged_metal');
    clampBox(g, sx - 1, 52, sz - 1, sx + 1, 64, sz + 1, P.ironMid, 'forged_metal');
  }
  clampBox(g, FLUE_X0 - 4, 32, FLUE_Z0 - 4, FLUE_X1 + 4, 66, FLUE_Z1 + 3, P.brickDark, 'ashlar');

  // =========================================================================
  // 4. OVERHEAD CAST-IRON BEVEL-GEAR CROWN & VERTICAL STIRRING PADDLE SHAFT
  // =========================================================================
  clampBox(g, KCX - 22, 65, KCZ - 2, KCX + 26, 68, KCZ + 2, P.ironDark, 'forged_metal');
  clampBox(g, KCX - 4, 64, KCZ - 4, KCX + 4, 70, KCZ + 4, P.ironMid, 'forged_metal');

  clampBox(g, KCX - 1, 39, KCZ - 1, KCX + 1, 75, KCZ + 1, P.ironLight, 'forged_metal');
  clampBox(g, KCX - 3, 41, KCZ - 3, KCX + 3, 44, KCZ + 3, P.brass, 'brass');
  clampBox(g, KCX - 14, 42, KCZ - 1, KCX + 14, 43, KCZ + 1, P.ironMid, 'forged_metal');
  clampBox(g, KCX - 1, 42, KCZ - 6, KCX + 1, 43, KCZ + 14, P.ironMid, 'forged_metal');
  for (const px of [KCX - 13, KCX - 8, KCX + 8, KCX + 13]) {
    clampBox(g, px, 39, KCZ - 2, px + 1, 43, KCZ + 2, P.copperBright, 'metal');
  }
  for (const pz of [KCZ + 7, KCZ + 12]) {
    clampBox(g, KCX - 2, 39, pz, KCX + 2, 43, pz + 1, P.copperBright, 'metal');
  }

  addCylinderRing(g, KCX, KCZ, 70, 72, 9.2, 2.0, P.ironMid, 'forged_metal');
  addCylinderRing(g, KCX, KCZ, 73, 73, 7.5, 2.5, P.brass, 'brass');
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = Math.round(KCX + Math.cos(ang) * 9.0);
    const tz = Math.round(KCZ + Math.sin(ang) * 9.0);
    clampBox(g, tx - 1, 71, tz - 1, tx + 1, 74, tz + 1, P.ironLight, 'forged_metal');
  }

  clampBox(g, KCX + 16, 68, KCZ - 3, KCX + 21, 76, KCZ + 3, P.ironDark, 'forged_metal');
  clampBox(g, KCX + 9, 73, KCZ - 1, KCX + 28, 75, KCZ + 1, P.ironLight, 'forged_metal');
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const py = Math.round(74 + Math.cos(ang) * 4.5);
    const pz = Math.round(KCZ + Math.sin(ang) * 4.5);
    clampBox(g, KCX + 10, py, pz, KCX + 12, py + 1, pz + 1, P.brass, 'brass');
  }
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d >= 7.2 && d <= 9.2) {
        clampBox(
          g,
          KCX + 25,
          74 + dy,
          KCZ + dz,
          KCX + 27,
          74 + dy,
          KCZ + dz,
          P.ironDark,
          'forged_metal',
        );
      }
    }
  }
  clampBox(g, KCX + 25, 66, KCZ - 1, KCX + 26, 82, KCZ, P.ironMid, 'forged_metal');
  clampBox(g, KCX + 25, 73, KCZ - 8, KCX + 26, 74, KCZ + 8, P.ironMid, 'forged_metal');
  clampBox(g, KCX + 27, 81, KCZ - 1, KCX + 32, 83, KCZ + 1, P.ashHandle, 'timber');

  // =========================================================================
  // 5. CONICAL RIVETED IRON CHIMNEY HOOD & OPEN TOP STACK (y = 66..131)
  //    Stepped in 2-voxel riveted iron sheet courses for clean silhouettes
  //    and greedy-mesh efficiency.
  // =========================================================================
  for (let y = 66; y <= 98; y += 4) {
    const t = (y - 66) / 32;
    const rOut = 23.2 * (1 - t) + 8.4 * t;
    const rIn = Math.max(4.5, rOut - 2.6);
    const hcz = KCZ * (1 - t) + STACK_CZ * t;
    const isBand = (y - 66) % 8 === 0;
    const yEnd = Math.min(98, y + 3);
    addCylinderRing(
      g,
      KCX,
      hcz,
      y,
      yEnd,
      rOut + (isBand ? 0.8 : 0),
      rIn,
      isBand ? P.ironLight : P.ironDark,
      'forged_metal',
    );
    if (isBand && y > 66 && y < 98) {
      for (let i = 0; i < 8; i += 1) {
        const ang = (i / 8) * Math.PI * 2;
        const rx = Math.round(KCX + Math.cos(ang) * (rOut + 0.6));
        const rz = Math.round(hcz + Math.sin(ang) * (rOut + 0.6));
        clampBox(g, rx, y, rz, rx, y, rz, P.brass, 'brass');
      }
    }
  }
  addCylinderRing(g, STACK_CX, STACK_CZ, 99, 130, 8.2, 5.2, P.ironDark, 'forged_metal');
  for (const ry of [106, 116, 126]) {
    addCylinderRing(g, STACK_CX, STACK_CZ, ry, ry + 1, 9.0, 7.6, P.ironMid, 'forged_metal');
  }
  addCylinderRing(g, STACK_CX, STACK_CZ, 129, 131, 10.2, 5.4, P.ironLight, 'forged_metal');

  // =========================================================================
  // 6. ROASTED MALT GRAIN TRAY, BURLAP SACKS & WOODEN MALT SHOVEL (East Plinth)
  // =========================================================================
  for (const lx of [78, 103]) {
    for (const lz of [56, 81]) {
      clampBox(g, lx, 5, lz, lx + 2, 18, lz + 2, P.oakDark, 'timber');
    }
  }
  clampBox(g, 78, 10, 57, 105, 11, 58, P.oakDark, 'timber');
  clampBox(g, 78, 10, 81, 105, 11, 82, P.oakDark, 'timber');
  clampBox(g, 76, 18, 54, 106, 19, 84, P.oakMid, 'timber');
  clampBox(g, 76, 20, 54, 106, 24, 56, P.oakLight, 'timber');
  clampBox(g, 76, 20, 82, 106, 24, 84, P.oakLight, 'timber');
  clampBox(g, 76, 20, 54, 78, 24, 84, P.oakMid, 'timber');
  clampBox(g, 104, 20, 54, 106, 24, 84, P.oakMid, 'timber');

  for (let z = 57; z <= 81; z += 1) {
    for (let x = 79; x <= 103; x += 1) {
      const dx = (x - 91) / 13;
      const dz = (z - 69) / 13;
      const moundH = Math.max(0, Math.round(4.5 * (1 - 0.65 * (dx * dx + dz * dz))));
      const bx = Math.floor(x / 3);
      const bz = Math.floor(z / 3);
      const col =
        (bx + bz) % 4 === 0 ? P.maltToasted : (bx * 2 + bz) % 3 === 0 ? P.maltAmber : P.maltGold;
      clampBox(g, x, 20, z, x, 21 + moundH, z, col, 'sand');
    }
  }

  for (let y = 5; y <= 26; y += 2) {
    const t = (y - 5) / 21;
    const rad = 7.4 * Math.sin(t * Math.PI * 0.78 + 0.35) + 1.8;
    addCylinderRing(
      g,
      84,
      24,
      y,
      Math.min(26, y + 1),
      rad,
      0,
      y % 6 === 1 ? P.burlapShadow : P.burlapLight,
      'fabric',
    );
  }
  addCylinderRing(g, 84, 24, 25, 26, 4.4, 0, P.hempRope, 'fabric');
  addCylinderRing(g, 84, 24, 27, 29, 5.5, 2.2, P.burlapMid, 'fabric');

  for (let y = 5; y <= 19; y += 2) {
    const t = (y - 5) / 14;
    const rad = 6.8 * (1 - 0.15 * t);
    addCylinderRing(g, 98, 30, y, Math.min(19, y + 1), rad, 0, y >= 17 ? P.burlapLight : P.burlapMid, 'fabric');
  }
  addCylinderRing(g, 98, 30, 18, 20, 7.2, 5.4, P.burlapLight, 'fabric');
  addCylinderRing(g, 98, 30, 18, 20, 5.2, 0, P.maltGold, 'sand');
  addCylinderRing(g, 98, 30, 21, 21, 3.6, 0, P.maltAmber, 'sand');

  clampBox(g, 101, 5, 43, 107, 17, 51, P.ashHandle, 'timber');
  clampBox(g, 102, 7, 44, 106, 16, 50, P.oakLight, 'timber');
  strand(g, [[104, 17, 47], [100, 49, 47]], P.ashHandle, 1.2, 'timber');
  clampBox(g, 98, 49, 44, 101, 50, 50, P.oakDark, 'timber');
  clampBox(g, 98, 51, 44, 101, 53, 45, P.oakDark, 'timber');
  clampBox(g, 98, 51, 49, 101, 53, 50, P.oakDark, 'timber');
  clampBox(g, 98, 53, 44, 101, 54, 50, P.ashHandle, 'timber');

  // =========================================================================
  // 7. FINAL SAFETY PASS: CARVE TRUE HOLLOW UNOBSTRUCTED VERTICAL FLUE
  // =========================================================================
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    kineticMetadata,
    kineticParts,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  machineSpec,
  atomicSpec,
  facadePlan,
  interiorMeta,
  facilities,
  furnishingMeta,
  kineticMetadata,
  kineticParts,
  build,
});
