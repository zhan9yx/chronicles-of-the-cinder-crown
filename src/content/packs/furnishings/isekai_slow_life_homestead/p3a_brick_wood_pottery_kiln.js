/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p3a_brick_wood_pottery_kiln.js
 * Phase 3 Wave P3A08 Mastercraft rework module:
 * `c6_home_brick_wood_pottery_kiln`
 * (砖砌柴陶窑 / Vaulted Red-Firebrick Wood-Fired Pottery Kiln).
 *
 * Homestead vaulted red-firebrick wood-fired pottery kiln grounded at y = 0:
 * - Fixes `missing_glow`: dense glowing firewood charcoal bed, incandescent embers, and
 *   multi-tongued warm orange-gold flames inside the arched stoking firebox plus a glowing
 *   firing-chamber spy-hole (`emissive_lamp`, >= 2x2x2 thick at both LOD0 and LOD1).
 * - Coursed red-firebrick lower kiln base and stepped barrel-vault firing chamber bound by
 *   wrought-iron tension straps, vertical buckstays, and hinged iron inspection door.
 * - Tall rear square red-brick chimney stack enclosing a true hollow unobstructed vertical
 *   flue (`interiorMeta.flueChannels`, `facilities.hearths` with `flueTopPos`).
 * - Left-side 3-tier cedar drying rack with amphorae and glazed bowls; right-side split
 *   firewood crib and leaning iron stoking rake.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c6_home_brick_wood_pottery_kiln';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 126; // occupied x = 2..123 -> 122 voxels = 2.44m (cx = 63)
const DIM_Y = 136; // occupied y = 0..131 -> 132 voxels = 2.64m (minY = 0)
const DIM_Z = 100; // occupied z = 2..97 -> 96 voxels = 1.92m (cz = 50)

const CX = 63;
const CZ = 50;

// True hollow unobstructed vertical chimney flue in the rear brick stack
const FLUE_X0 = 56;
const FLUE_X1 = 70;
const FLUE_Z0 = 13;
const FLUE_Z1 = 23;
const FLUE_BOTTOM_V = 18;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 2,
  b: 123,
  c: 2,
  d: 97,
  grade: 0,
  plate: 74,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const KILN_FLUE_CHANNEL = Object.freeze({
  id: 'pottery_kiln_rear_brick_flue',
  kind: 'kiln_chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(6 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  hollow: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([KILN_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'wood_fired_pottery_kiln_hearth',
      kind: 'pottery_kiln',
      fireboxCenter: localNominal(63, 12, 76),
      hearthPos: localNominal(63, 12, 76),
      firingChamberCenter: localNominal(63, 42, 56),
      flueChannelId: KILN_FLUE_CHANNEL.id,
      flueTopPos: localNominal(63, FLUE_TOP_V, 18),
      topOutlet: localNominal(63, FLUE_TOP_V, 18),
      supportsPotteryFiring: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const kilnSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'wood_fired_pottery_kiln',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  materials: Object.freeze(['opaque_brick_stone_clay_wood', 'forged_metal', 'brass', 'emissive_lamp']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '砖砌柴陶窑',
  nameZh: '砖砌柴陶窑',
  nameEn: 'Vaulted Red-Firebrick Wood-Fired Pottery Kiln',
  lore: '田园工坊红耐火砖砌筑的拱顶柴烧陶窑，下部拱形炉口柴炭熊熊、火光透过检视窥孔映照夜色，后接直立贯通砖砌方烟囱，旁配木晾胚架与窑柴垛。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(122 * VOXEL_SIZE),
  footprintD: r3(96 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'homestead', 'kiln', 'pottery', 'brick', 'hearth', 'flue']),
});

function createScaledOps(g, step) {
  const s = (v, max) => Math.max(0, Math.min(max, Math.floor(v / step)));
  return {
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      g.box(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
        color,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        s(Math.min(x0, x1), g.dimX - 1),
        s(Math.min(y0, y1), g.dimY - 1),
        s(Math.min(z0, z1), g.dimZ - 1),
        s(Math.max(x0, x1), g.dimX - 1),
        s(Math.max(y0, y1), g.dimY - 1),
        s(Math.max(z0, z1), g.dimZ - 1),
      );
    },
  };
}

function buildAmphora(op, step, cx, baseY, cz, bodyCol, rimCol) {
  for (let dy = 0; dy < 13; dy += step) {
    const rad = dy <= 1 ? 2.2 : dy <= 7 ? 3.5 : dy <= 10 ? 1.8 : 2.4;
    for (let dz = -4; dz <= 4; dz += step) {
      for (let dx = -4; dx <= 4; dx += step) {
        if (Math.hypot(dx, dz) <= rad) {
          op.box(cx + dx, baseY + dy, cz + dz, cx + dx + step - 1, baseY + dy + step - 1, cz + dz + step - 1, dy >= 11 ? rimCol : bodyCol, 1);
        }
      }
    }
  }
  op.box(cx - 4, baseY + 6, cz, cx - 3, baseY + 10, cz, rimCol);
  op.box(cx + 3, baseY + 6, cz, cx + 4, baseY + 10, cz, rimCol);
  op.clearBox(cx, baseY + 12, cz, cx, baseY + 12, cz);
}

function buildGlazedBowl(op, step, cx, baseY, cz, bodyCol, rimCol) {
  for (let dy = 0; dy < 6; dy += step) {
    const rad = dy === 0 ? 2.2 : dy <= 2 ? 3.2 : 4.0;
    for (let dz = -4; dz <= 4; dz += step) {
      for (let dx = -4; dx <= 4; dx += step) {
        const d = Math.hypot(dx, dz);
        if (d <= rad && (dy <= 1 || d >= rad - 1.4)) {
          op.box(cx + dx, baseY + dy, cz + dz, cx + dx + step - 1, baseY + dy + step - 1, cz + dz + step - 1, dy === 5 ? rimCol : bodyCol, 1);
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_pottery_kiln',
      kind: 'station',
      domain: 'pottery_kiln',
      socket: 'sock_c6_home_brick_wood_pottery_kiln_stoke_pottery_kiln',
      at: Object.freeze([-0.12, 0.85, 0.55]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const voxelSize = VOXEL_SIZE * step;
  const g = _w7CraftPaint(grid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), voxelSize));
  g.materialKeys[0] = 'stone_ashlar';
  g._matIndexByKey.delete('matte_voxel');
  g._matIndexByKey.set('stone_ashlar', 1);
  const op = createScaledOps(g, step);

  const P = {
    padStoneDark: 0x54595e,
    padStoneMid: 0x6e747a,
    padStoneLight: 0x898f94,
    mortarCream: 0xb8ad98,
    brickDark: 0x733224,
    brickMid: 0x944330,
    brickBright: 0xb0563c,
    brickSoot: 0x452822,
    sootBlack: 0x222326,
    charcoalDark: 0x1a1514,
    ironDark: 0x262a2f,
    ironMid: 0x3e444c,
    ironLight: 0x626b76,
    brassDark: 0x8d6928,
    brassBright: 0xd4aa4a,
    cedarDark: 0x5c3e26,
    cedarMid: 0x7e5737,
    cedarLight: 0x9e724b,
    barkDark: 0x422d1e,
    birchBark: 0xc4baa6,
    splitWoodPale: 0xd2ae7b,
    splitWoodGold: 0xb5884f,
    rawClayDark: 0x756c62,
    rawClayLight: 0x94897c,
    biscuitTerra: 0xc27755,
    glazeCeladon: 0x6ea08c,
    glazeCobalt: 0x36598c,
    glazeCream: 0xe0d6c2,
    glazeOchre: 0xc88d3a,
    glazeTeal: 0x3e7a82,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    flameGold: 0xffb030,
  };

  // =========================================================================
  // 1. DRESSED HOMESTEAD STONE KILN PAD GROUNDED AT y = 0..4
  // =========================================================================
  op.box(2, 0, 2, 123, 2, 97, P.padStoneDark);
  for (let z = 4; z <= 94; z += 10) {
    for (let x = 4; x <= 120; x += 12) {
      const alt = (Math.floor(x / 12) + Math.floor(z / 10)) % 2 === 0;
      op.box(x, 3, z, Math.min(121, x + 10), 3, Math.min(95, z + 8), alt ? P.padStoneMid : P.padStoneLight);
    }
  }
  op.box(2, 3, 2, 123, 4, 3, P.padStoneLight);
  op.box(2, 3, 96, 123, 4, 97, P.padStoneLight);

  // =========================================================================
  // 2. COURSED RED-FIREBRICK KILN BASE & LOWER ARCHED STOKING FIREBOX (y = 4..34)
  // =========================================================================
  for (let y = 4; y <= 34; y += step) {
    const isMortar = (y - 4) % 4 === 0;
    const row = Math.floor((y - 4) / 4);
    const col = isMortar ? P.mortarCream : row % 3 === 0 ? P.brickDark : row % 3 === 1 ? P.brickMid : P.brickBright;
    op.box(34, y, 28, 92, y + step - 1, 86, col);
  }
  op.box(33, 4, 27, 93, 8, 87, P.padStoneMid);

  // Carve lower arched stoking firebox opening on front (+Z) face
  const stokeCx = 63;
  const stokeCy = 14;
  for (let y = 5; y <= 25; y += step) {
    for (let x = 50; x <= 76; x += step) {
      const inRect = y <= stokeCy && x >= 52 && x <= 74;
      const inArch = y > stokeCy && Math.hypot(x - stokeCx, y - stokeCy) <= 11.2;
      if (inRect || inArch) {
        op.clearBox(x, y, 60, x + step - 1, y + step - 1, 88);
      }
    }
  }
  op.box(52, 4, 60, 74, 4, 86, P.sootBlack);
  for (let y = 14; y <= 27; y += step) {
    for (let x = 49; x <= 77; x += step) {
      const d = Math.hypot(x - stokeCx, y - stokeCy);
      if (d >= 11.2 && d <= 14.2) {
        op.box(x, y, 84, x + step - 1, y + step - 1, 87, P.brickSoot);
      }
    }
  }

  // =========================================================================
  // 2B. INCANDESCENT FIREWOOD CHARCOAL BED, EMBERS & FLAMES (`emissive_lamp`, >= 2x2x2 at LOD1)
  // =========================================================================
  // Dense glowing ember & charcoal bed filling the arched stoking firebox
  op.box(53, 5, 65, 73, 8, 86, P.emberDeep, 'emissive_lamp');
  op.box(55, 7, 68, 71, 11, 85, P.emberBright, 'emissive_lamp');
  op.box(58, 9, 71, 68, 13, 84, P.flameGold, 'emissive_lamp');

  // Charred firewood logs criss-crossing the coal bed
  op.box(53, 8, 76, 59, 10, 82, P.charcoalDark);
  op.box(67, 8, 75, 73, 10, 81, P.charcoalDark);

  // Central tall stoking flame tongue (8x12x8 at LOD0 -> 4x6x4 at LOD1)
  op.box(59, 11, 73, 67, 18, 83, P.emberBright, 'emissive_lamp');
  op.box(61, 14, 75, 65, 22, 81, P.flameGold, 'emissive_lamp');

  // West & East flanking flame tongues inside stoking mouth
  op.box(54, 10, 74, 58, 16, 82, P.emberDeep, 'emissive_lamp');
  op.box(55, 13, 76, 57, 18, 80, P.emberBright, 'emissive_lamp');
  op.box(68, 10, 74, 72, 16, 82, P.emberDeep, 'emissive_lamp');
  op.box(69, 13, 76, 71, 18, 80, P.emberBright, 'emissive_lamp');

  // Glowing spilled ember coals on front hearth apron threshold
  op.box(57, 4, 86, 69, 6, 90, P.emberDeep, 'emissive_lamp');
  op.box(60, 5, 86, 66, 7, 89, P.emberBright, 'emissive_lamp');

  // =========================================================================
  // 3. STEPPED BARREL-VAULT FIRING CHAMBER & WROUGHT-IRON TENSION STRAPS (y = 35..74)
  // =========================================================================
  const vaultCx = 63;
  const vaultBaseY = 34;
  const vaultOuterR = 29;
  const vaultInnerR = 20;
  for (let y = 35; y <= 72; y += step) {
    const dy = y - vaultBaseY;
    const stepDy = Math.floor(dy / 3) * 3;
    const outerHalfX = Math.floor(Math.sqrt(Math.max(0, vaultOuterR * vaultOuterR - stepDy * stepDy * 0.65)));
    const innerHalfX = Math.floor(Math.sqrt(Math.max(0, vaultInnerR * vaultInnerR - dy * dy * 0.65)));
    if (outerHalfX < 6) continue;
    const isMortar = (y - 35) % 4 === 0;
    const col = isMortar ? P.mortarCream : Math.floor((y - 35) / 4) % 2 === 0 ? P.brickMid : P.brickBright;
    op.box(vaultCx - outerHalfX, y, 28, vaultCx + outerHalfX, y + step - 1, 86, col);
    if (innerHalfX >= 4 && y <= 62) {
      op.clearBox(vaultCx - innerHalfX, y, 36, vaultCx + innerHalfX, y + step - 1, 78);
    }
  }
  op.box(56, 70, 28, 70, 73, 86, P.brickDark);
  // Connect firing chamber down to stoking firebox & rearward into chimney flue throat
  op.clearBox(52, 22, 38, 74, 38, 64);
  op.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z1, FLUE_X1, 36, 40);

  for (const sz of [40, 57, 74]) {
    op.box(33, 4, sz - 1, 34, 44, sz + 1, P.ironDark, 'forged_metal');
    op.box(92, 4, sz - 1, 93, 44, sz + 1, P.ironDark, 'forged_metal');
    for (let y = 36; y <= 73; y += step) {
      const dy = y - vaultBaseY;
      const stepDy = Math.floor(dy / 3) * 3;
      const halfX = Math.floor(Math.sqrt(Math.max(0, vaultOuterR * vaultOuterR - stepDy * stepDy * 0.65)));
      if (halfX < 5) continue;
      op.box(vaultCx - halfX - 1, y, sz - 1, vaultCx - halfX, y + step - 1, sz + 1, P.ironMid, 'forged_metal');
      op.box(vaultCx + halfX, y, sz - 1, vaultCx + halfX + 1, y + step - 1, sz + 1, P.ironMid, 'forged_metal');
      if (y >= 70) {
        op.box(vaultCx - halfX, 73, sz - 1, vaultCx + halfX, 74, sz + 1, P.ironMid, 'forged_metal');
      }
    }
    op.box(32, 34, sz - 1, 34, 36, sz + 1, P.brassBright, 'brass');
    op.box(92, 34, sz - 1, 94, 36, sz + 1, P.brassBright, 'brass');
  }

  // Hinged wrought-iron firing-chamber inspection door with glowing spy-hole peep window
  op.box(52, 33, 85, 74, 55, 87, P.ironDark, 'forged_metal');
  op.box(54, 35, 87, 72, 53, 88, P.ironMid, 'forged_metal');
  op.box(55, 43, 88, 71, 45, 88, P.ironLight, 'forged_metal');
  op.box(51, 37, 86, 56, 39, 89, P.brassBright, 'brass');
  op.box(51, 49, 86, 56, 51, 89, P.brassBright, 'brass');
  op.box(71, 42, 87, 75, 46, 89, P.brassBright, 'brass');
  // Glowing kiln spy-hole revealing white-hot firing chamber interior
  op.box(60, 46, 87, 66, 52, 89, P.brassDark, 'brass');
  op.box(61, 47, 88, 65, 51, 89, P.flameGold, 'emissive_lamp');

  // =========================================================================
  // 4. TALL REAR SQUARE RED-BRICK CHIMNEY STACK & TRUE HOLLOW FLUE (y = 4..131)
  // =========================================================================
  for (let y = 4; y <= FLUE_TOP_V; y += step) {
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const isMortar = (y - 4) % 4 === 0;
    const row = Math.floor((y - 4) / 4);
    const col = isCrown
      ? P.padStoneLight
      : isMortar
        ? P.mortarCream
        : row % 3 === 0
          ? P.brickDark
          : row % 3 === 1
            ? P.brickMid
            : P.brickBright;
    op.box(48 - pad, y, 6 - pad, 78 + pad, y + step - 1, 30 + pad, col);
  }
  for (const by of [66, 102]) {
    op.box(47, by, 5, 79, by + 2, 31, P.ironDark, 'forged_metal');
  }
  op.box(78, 76, 17, 86, 78, 19, P.ironLight, 'forged_metal');
  op.box(85, 75, 16, 87, 79, 20, P.brassBright, 'brass');

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  op.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // =========================================================================
  // 5. LEFT-SIDE 3-TIER WOODEN DRYING RACK WITH AMPHORAE & GLAZED BOWLS
  // =========================================================================
  for (const [rx, rz] of [[7, 28], [26, 28], [7, 82], [26, 82]]) {
    op.box(rx, 4, rz, rx + 2, 62, rz + 2, P.cedarDark);
  }
  for (const sy of [18, 36, 54]) {
    op.box(7, sy, 28, 28, sy + 1, 84, P.cedarMid);
    op.box(8, sy + 1, 29, 27, sy + 1, 83, P.cedarLight);
  }
  buildAmphora(op, step, 17, 20, 38, P.rawClayDark, P.rawClayLight);
  buildAmphora(op, step, 17, 20, 56, P.rawClayLight, P.rawClayDark);
  buildAmphora(op, step, 17, 20, 74, P.biscuitTerra, P.rawClayLight);

  buildAmphora(op, step, 17, 38, 38, P.biscuitTerra, P.glazeCream);
  buildGlazedBowl(op, step, 17, 38, 54, P.glazeCeladon, P.glazeCream);
  buildGlazedBowl(op, step, 17, 38, 66, P.glazeCobalt, P.glazeCream);
  buildGlazedBowl(op, step, 17, 38, 77, P.glazeOchre, P.biscuitTerra);

  buildGlazedBowl(op, step, 17, 56, 36, P.glazeTeal, P.glazeCream);
  buildGlazedBowl(op, step, 17, 56, 49, P.glazeCream, P.glazeCobalt);
  buildGlazedBowl(op, step, 17, 56, 62, P.glazeCeladon, P.glazeOchre);
  buildGlazedBowl(op, step, 17, 56, 75, P.glazeCobalt, P.glazeCream);

  // =========================================================================
  // 6. RIGHT-SIDE SPLIT FIREWOOD STACK & LEANING IRON STOKING RAKE
  // =========================================================================
  for (const [fx, fz] of [[98, 34], [117, 34], [98, 76], [117, 76]]) {
    op.box(fx, 4, fz, fx + 2, 34, fz + 2, P.cedarDark);
  }
  op.box(98, 5, 34, 119, 6, 78, P.cedarMid);

  for (let row = 0; row < 4; row += 1) {
    const ly = 7 + row * 6;
    const count = row === 3 ? 4 : 5;
    for (let i = 0; i < count; i += 1) {
      const lz = 39 + i * 7 + (row === 3 ? 3 : 0);
      const isBirch = (i + row) % 3 === 1;
      const bark = isBirch ? P.birchBark : P.barkDark;
      const end = (i + row) % 2 === 0 ? P.splitWoodPale : P.splitWoodGold;
      op.box(99, ly, lz, 118, ly + 4, lz + 5, bark);
      op.box(118, ly + 1, lz + 1, 119, ly + 3, lz + 4, end);
      op.box(98, ly + 1, lz + 1, 99, ly + 3, lz + 4, end);
    }
  }

  op.box(95, 6, 84, 96, 56, 85, P.ironDark, 'forged_metal');
  op.box(93, 4, 83, 98, 6, 86, P.ironLight, 'forged_metal');

  return finish(ITEM_ID, g, { ...ctx, lodLevel: 0, lod: 0, lodStep: 1 }, {
    spec,
    kilnSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  atomicSpec,
  kineticParts,
  kilnSpec,
  spec,
  build,
});

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
