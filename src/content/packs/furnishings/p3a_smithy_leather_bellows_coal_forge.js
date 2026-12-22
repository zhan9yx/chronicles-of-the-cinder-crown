/**
 * @file src/content/packs/furnishings/p3a_smithy_leather_bellows_coal_forge.js
 * Phase 3 Wave P3A08 HM Hearth & Forge rework (neon01):
 * `c5_furn_smithy_leather_bellows_coal_forge`
 * (铁匠牛皮折皱大风箱与红炽煤槽锻炉 / Smithy Pleated Oxhide Bellows and Glowing Anthracite Coal Forge).
 *
 * Heavy masonry blacksmith coal forge and double-chamber oxhide bellows grounded at y = 0:
 * - Dressed basalt flagstone hearth pad, masonry forge body with arched under-hearth storage
 *   alcove, dry quench bucket, and deeply recessed anthracite coal trough.
 * - Vivid `emissive_lamp` glowing anthracite coal bed, incandescent tuyere blast core, heated
 *   forging billet, and sculpted leaping flame tongues (thick >= 3x3 cores visible across LOD0
 *   and LOD1 under nocturnal moonlight).
 * - Tapered sheet-iron and brick smoke hood rising into a corbelled chimney stack with an
 *   unobstructed hollow vertical flue (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Teardrop double-chamber pleated oxhide bellows studded with brass tacks, wrought-iron tuyere
 *   blast pipe, overhead wooden pumping lever, side coal bin, and wrought-iron tongs rack.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_furn_smithy_leather_bellows_coal_forge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 148; // 2.96m total width
const DIM_Y = 128; // 2.56m height
const DIM_Z = 88; // 1.76m depth

const FLUE_X0 = 92;
const FLUE_X1 = 102;
const FLUE_Z0 = 19; // Mirrored across Z so open arched hearth faces +Z hero front
const FLUE_Z1 = 29;
const FLUE_Y0 = 66;
const FLUE_Y1 = 124;

export const facadePlan = Object.freeze({
  a: 8,
  b: 140,
  c: 11,
  d: 77,
  grade: 0,
  plate: 96,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const NOMINAL_CX = 74;
const NOMINAL_CZ = 44;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLUE_CHANNELS = Object.freeze([
  Object.freeze({
    id: 'smithy_forge_chimney_flue',
    kind: 'forge_chimney_flue',
    axis: Object.freeze([0, 1, 0]),
    boundsVoxels: Object.freeze({ x0: FLUE_X0, y0: FLUE_Y0, z0: FLUE_Z0, x1: FLUE_X1, y1: FLUE_Y1, z1: FLUE_Z1 }),
    base: localNominal(97, FLUE_Y0, 24),
    outlet: localNominal(97, FLUE_Y1, 24),
    clearDiameterMeters: r3(11 * VOXEL_SIZE),
    unobstructed: true,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'smithy_coal_forge_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_c5_furn_smithy_leather_bellows_coal_forge_tend_coal_trough',
      at: localNominal(95, 44, 44),
    }),
    Object.freeze({
      id: 'smithy_coal_forge_light',
      kind: 'light',
      socket: 'sock_c5_furn_smithy_leather_bellows_coal_forge_lever_bellows_front',
      at: localNominal(95, 44, 44),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(66 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: FLUE_CHANNELS,
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'anthracite_coal_forge_hearth',
      type: 'blacksmith_coal_forge',
      position: localNominal(95, 44, 44),
      flueChannelIds: Object.freeze(['smithy_forge_chimney_flue']),
      flueTopPos: localNominal(97, FLUE_Y1, 24),
      topOutlet: localNominal(97, FLUE_Y1, 24),
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'oxhide_bellows_pumping_lever',
      type: 'double_chamber_bellows',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(36, 82, 43),
      gearRatio: 1.0,
    }),
  ]),
});

export const machineSpec = Object.freeze({
  itemId: ITEM_ID,
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueChannels: FLUE_CHANNELS,
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'oxhide_bellows_pumping_lever',
      kind: 'rocking_bellows_lever',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(36, 82, 43),
      strokeArcDegrees: 24,
      chamberCount: 2,
    }),
  ]),
});

export const kineticMetadata = Object.freeze({
  bellowsLeverAxis: Object.freeze([0, 0, 1]),
  bellowsLeverPivot: localNominal(36, 82, 43),
  bellowsCenter: localNominal(34, 45, 44),
  tuyereNozzle: localNominal(76, 43, 44),
  strokeArcDegrees: 24,
  handPumped: true,
});

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '铁匠牛皮折皱大风箱与红炽煤槽锻炉',
  nameZh: '铁匠牛皮折皱大风箱与红炽煤槽锻炉',
  nameEn: 'Smithy Pleated Oxhide Bellows and Glowing Anthracite Coal Forge',
  lore: '玄武岩与耐火砖砌筑的重型铁匠煤槽锻炉，炉膛炭槽内红炽无烟煤与跃动火舌熠熠生辉，左侧连设铜钉折皱双腔牛皮大风箱、高架木拉杆与锻铁鼓风嘴，顶覆锥形铁皮烟罩与贯通烟道，旁置煤斗与铁钳架。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(80 * VOXEL_SIZE),
  totalHeightM: r3(125 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['smithy', 'forge', 'bellows', 'furnishing', 'craft_station', 'hearth']),
});

// Mirror Z authoring coordinates onto +Z front so the open arched forge hearth faces the hero view.
function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone_ashlar') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const fz0 = g.dimZ - 1 - Math.round(Math.max(z0, z1));
  const fz1 = g.dimZ - 1 - Math.round(Math.min(z0, z1));
  const az = Math.max(0, Math.min(g.dimZ - 1, fz0));
  const bz = Math.max(0, Math.min(g.dimZ - 1, fz1));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function clearBoxZ(g, x0, y0, z0, x1, y1, z1) {
  const fz0 = g.dimZ - 1 - Math.round(Math.max(z0, z1));
  const fz1 = g.dimZ - 1 - Math.round(Math.min(z0, z1));
  g.clearBox(x0, y0, fz0, x1, y1, fz1);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBeam(g, p0, p1, r, color, mat = 'timber_oak') {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color, mat);
  }
}

function bellowsHalfZ(x) {
  if (x < 10 || x > 58) return 0;
  if (x <= 24) {
    const dx = (24 - x) / 14;
    return Math.round(18 * Math.sqrt(Math.max(0, 1 - dx * dx)));
  }
  const t = (x - 24) / 34;
  return Math.max(3, Math.round(18 * (1 - t * 0.8)));
}

function addFlameTongue(g, fx, baseY, fz, height, baseR, P) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const rad = Math.max(0, Math.round(baseR * (1 - t * 0.85)));
    const swayX = Math.round(Math.sin(t * Math.PI * 1.4 + fx) * 1.2);
    const swayZ = Math.round(Math.cos(t * Math.PI * 1.2 + fz) * 0.8);
    const col = t < 0.35 ? P.fireHot : t < 0.68 ? P.fireGold : t < 0.86 ? P.emberBright : P.emberDeep;
    clampBox(g, fx + swayX - rad, baseY + dy, fz + swayZ - rad, fx + swayX + rad, baseY + dy, fz + swayZ + rad, col, 'emissive_glow');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    slateFloor: coarsePaint('ashlar', 0x3b4046, 6),
    basaltDark: coarsePaint('ashlar', 0x454a50, 6),
    basaltMid: coarsePaint('ashlar', 0x5c6268, 6),
    basaltLight: 0x7b8289,
    firebrick: coarsePaint('ashlar', 0x7a4236, 6),
    firebrickDark: 0x5c3027,
    sootStone: 0x2c2f33,
    coalBlack: 0x1c1e21,
    coalGloss: 0x33373d,
    emberDeep: 0xff5a14,
    emberBright: 0xff7a20,
    fireGold: 0xffa830,
    fireHot: 0xffd260,
    oakDeep: 0x422c1b,
    oakDark: coarsePaint('timber', 0x5c3e26, 6),
    oakDarkFlat: 0x5c3e26,
    oakBody: coarsePaint('timber', 0x7a5435, 6),
    oakAccent: 0x966b45,
    oakLight: 0xb08259,
    leatherDark: 0x4f2c1b,
    leatherMid: coarsePaint('timber', 0x6e3f27, 6),
    leatherFold: 0x3b2013,
    leatherLight: 0x875133,
    ironDark: 0x262b30,
    ironSheet: coarsePaint('metal', 0x363d45, 6),
    ironLight: 0x59626b,
    brass: 0xc49542,
    brassBright: 0xe3b85b,
  };

  // =========================================================================
  // 1. GROUNDED BASALT FLAGSTONE HEARTH PAD (y = 0..2)
  // =========================================================================
  clampBox(g, 4, 0, 4, 143, 2, 83, P.slateFloor);
  clampBox(g, 4, 2, 4, 143, 2, 6, P.basaltMid);
  clampBox(g, 4, 2, 81, 143, 2, 83, P.basaltMid);

  // =========================================================================
  // 2. HEAVY MASONRY BLACKSMITH COAL FORGE & BLAZING `emissive_lamp` HEARTH BED
  // =========================================================================
  clampBox(g, 66, 3, 12, 128, 8, 76, P.basaltDark);
  clampBox(g, 68, 9, 14, 126, 26, 74, P.basaltMid);
  clampBox(g, 68, 27, 14, 126, 40, 74, P.firebrick);

  // Arched under-hearth storage alcove
  for (let x = 80; x <= 114; x += 1) {
    const dx = (x - 97) / 17;
    const archTop = 20 + Math.round(7 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    clearBoxZ(g, x, 3, 12, x, archTop, 56);
    clampBox(g, x, archTop + 1, 13, x, archTop + 3, 15, P.basaltLight);
  }
  for (let bx = 83; bx <= 98; bx += 3) {
    clampBox(g, bx, 3, 24, bx + 2, 5, 44, P.oakBody);
    clampBox(g, bx + 1, 6, 25, bx + 2, 8, 43, P.oakDark);
  }
  // Empty dry wrought-iron quench bucket
  clampBox(g, 102, 3, 24, 112, 15, 34, P.oakDarkFlat);
  clearBoxZ(g, 104, 5, 26, 110, 16, 32);
  clampBox(g, 101, 6, 23, 113, 7, 35, P.ironDark, 'forged_metal');
  clampBox(g, 101, 12, 23, 113, 13, 35, P.ironDark, 'forged_metal');

  // Projecting chamfered hearth stone coping rim & iron corner brackets
  clampBox(g, 65, 41, 11, 129, 44, 77, P.basaltLight);
  for (const cx of [65, 127]) {
    for (const cz of [11, 75]) {
      clampBox(g, cx, 40, cz, cx + 2, 45, cz + 2, P.ironDark, 'forged_metal');
    }
  }

  // Deeply recessed anthracite coal hearth bed (x = 76..118, z = 20..62, y = 36..44)
  clearBoxZ(g, 76, 36, 20, 118, 46, 62);
  clampBox(g, 76, 34, 20, 118, 36, 62, P.firebrickDark);

  // Sculpted anthracite coal mound with blazing `emissive_lamp` skirt & `emissive_glow` incandescent core
  for (let z = 22; z <= 60; z += 1) {
    for (let x = 78; x <= 116; x += 1) {
      const dx = (x - 95) / 19;
      const dz = (z - 41) / 19;
      const r2 = dx * dx + dz * dz;
      if (r2 > 1.05) continue;
      const mound = Math.max(0, 1 - r2 * 0.78);
      const lump = ((x * 5 + z * 7) % 3) - 1;
      const topY = Math.max(39, Math.min(50, Math.round(40 + mound * 9 + lump)));
      const blastDist = Math.hypot(x - 94, z - 41);

      if (blastDist <= 6.8) {
        clampBox(g, x, 37, z, x, topY, z, blastDist <= 3.6 ? P.fireHot : P.fireGold, 'emissive_glow');
      } else if (blastDist <= 11.8) {
        clampBox(g, x, 37, z, x, topY, z, P.emberBright, 'emissive_glow');
      } else if (blastDist <= 15.5) {
        const isEmber = (x * 3 + z * 5) % 5 !== 0;
        clampBox(g, x, 37, z, x, topY, z, isEmber ? P.emberDeep : P.coalBlack, isEmber ? 'emissive_lamp' : 'coal_ember');
      } else {
        clampBox(g, x, 37, z, x, topY, z, (x + z) % 4 === 0 ? P.coalGloss : P.coalBlack);
      }
    }
  }

  // White-hot iron billet heating across the roaring coal heart (`emissive_glow`)
  clampBox(g, 87, 48, 39, 99, 50, 42, P.fireHot, 'emissive_glow');
  clampBox(g, 99, 47, 40, 108, 49, 41, P.ironDark, 'forged_metal');

  // Sculpted leaping forge flame tongues (`emissive_glow`, thick >= 3x3 bases for LOD0 & LOD1 visibility)
  addFlameTongue(g, 94, 48, 41, 14, 3, P);
  addFlameTongue(g, 88, 47, 43, 11, 3, P);
  addFlameTongue(g, 99, 47, 38, 12, 3, P);
  addFlameTongue(g, 93, 47, 34, 10, 2, P);
  if (!isLod1) {
    addFlameTongue(g, 96, 47, 46, 9, 2, P);
  }

  // =========================================================================
  // 3. TAPERED SHEET-IRON & BRICK SMOKE HOOD + UNOBSTRUCTED CHIMNEY FLUE
  // =========================================================================
  clampBox(g, 70, 44, 64, 124, 95, 74, P.firebrick);
  clampBox(g, 76, 44, 63, 118, 72, 64, P.sootStone);
  for (const px of [70, 122]) {
    clampBox(g, px, 44, 16, px + 3, 66, 19, P.ironDark, 'forged_metal');
    clampBox(g, px - 1, 44, 15, px + 4, 46, 20, P.brass, 'forged_metal');
    clampBox(g, px - 1, 63, 15, px + 4, 65, 20, P.brass, 'forged_metal');
  }

  for (let y = 66; y <= 96; y += 1) {
    const t = (y - 66) / 30;
    const x0 = Math.round(68 + (88 - 68) * t);
    const x1 = Math.round(126 - (126 - 106) * t);
    const z0 = Math.round(15 + (54 - 15) * t);
    const z1 = 73;
    const isBand = y === 66 || y === 67 || y === 78 || y === 88 || y === 96;
    const col = isBand ? P.ironDark : P.ironSheet;
    clampBox(g, x0, y, z0, x1, y, z0 + 2, col, 'forged_metal');
    clampBox(g, x0, y, z1 - 2, x1, y, z1, col, 'forged_metal');
    clampBox(g, x0, y, z0, x0 + 2, y, z1, col, 'forged_metal');
    clampBox(g, x1 - 2, y, z0, x1, y, z1, col, 'forged_metal');
    if (y === 67 && !isLod1) {
      for (let rx = x0 + 3; rx <= x1 - 3; rx += 6) {
        clampBox(g, rx, y, z0 - 1, rx + 1, y, z0, P.brassBright, 'forged_metal');
      }
    }
  }

  for (let y = 96; y <= 124; y += 1) {
    const pad = y >= 121 ? 2 : y === 119 || y === 120 ? 1 : 0;
    const cx0 = 88 - pad;
    const cx1 = 106 + pad;
    const cz0 = 54 - pad;
    const cz1 = 72 + pad;
    const isIronBand = y === 104 || y === 114 || y === 124;
    const col = isIronBand ? P.ironDark : y >= 121 ? P.basaltLight : P.firebrick;
    const mat = isIronBand ? 'forged_metal' : 'leather_dark';
    clampBox(g, cx0, y, cz0, cx1, y, cz1, col, mat);
  }

  // =========================================================================
  // 4. DOUBLE-CHAMBER PLEATED OXHIDE LEATHER BELLOWS, TUYERE & PUMPING LEVER
  // =========================================================================
  for (const [lx, lz] of [[14, 26], [14, 58], [50, 32], [50, 52]]) {
    clampBox(g, lx, 3, lz, lx + 3, 44, lz + 3, P.oakDark);
  }
  clampBox(g, 14, 16, 26, 53, 19, 29, P.oakBody);
  clampBox(g, 14, 16, 58, 53, 19, 61, P.oakBody);
  clampBox(g, 14, 16, 26, 17, 19, 61, P.oakBody);
  clampBox(g, 50, 16, 32, 53, 19, 55, P.oakBody);
  clampBox(g, 14, 41, 26, 53, 44, 61, P.oakDarkFlat);

  const BELLOWS_CZ = 43;
  for (let x = 10; x <= 58; x += 1) {
    const hz = bellowsHalfZ(x);
    if (hz <= 0) continue;
    const slopeTop = Math.round(((58 - x) / 48) * 6);
    const slopeBot = Math.round(((58 - x) / 48) * 4);
    const yBot = 30 - slopeBot;
    const yMid = 44;
    const yTop = 56 + slopeTop;

    clampBox(g, x, yBot - 2, BELLOWS_CZ - hz, x, yBot, BELLOWS_CZ + hz, P.oakBody);
    clampBox(g, x, yMid - 1, BELLOWS_CZ - hz - 1, x, yMid + 1, BELLOWS_CZ + hz + 1, P.oakDark);
    clampBox(g, x, yTop, BELLOWS_CZ - hz, x, yTop + 2, BELLOWS_CZ + hz, P.oakAccent);

    if (x % 4 === 0 && !isLod1) {
      for (const sy of [yBot - 1, yMid, yTop + 1]) {
        clampBox(g, x, sy, BELLOWS_CZ - hz - 1, x, sy, BELLOWS_CZ - hz - 1, P.brassBright, 'forged_metal');
        clampBox(g, x, sy, BELLOWS_CZ + hz + 1, x, sy, BELLOWS_CZ + hz + 1, P.brassBright, 'forged_metal');
      }
    }

    for (let y = yBot + 1; y < yMid - 1; y += 1) {
      const pleat = Math.abs(((y - yBot) % 4) - 2);
      const phz = Math.max(2, hz - 1 - pleat);
      const lCol = pleat === 2 ? P.leatherFold : pleat === 1 ? P.leatherDark : P.leatherMid;
      clampBox(g, x, y, BELLOWS_CZ - phz, x, y, BELLOWS_CZ + phz, lCol);
    }
    for (let y = yMid + 2; y < yTop; y += 1) {
      const pleat = Math.abs(((y - yMid) % 4) - 2);
      const phz = Math.max(2, hz - 1 - pleat);
      const lCol = pleat === 2 ? P.leatherFold : pleat === 1 ? P.leatherDark : P.leatherLight;
      clampBox(g, x, y, BELLOWS_CZ - phz, x, y, BELLOWS_CZ + phz, lCol);
    }
  }
  clampBox(g, 18, 62, 38, 28, 67, 48, P.ironDark, 'forged_metal');
  clampBox(g, 20, 68, 41, 26, 69, 45, P.brass, 'forged_metal');

  // Wrought-iron tuyere blast pipe
  clampBox(g, 57, 41, 40, 79, 45, 46, P.ironDark, 'forged_metal');
  clampBox(g, 59, 40, 39, 61, 46, 47, P.brass, 'forged_metal');
  clampBox(g, 66, 40, 39, 68, 46, 47, P.brass, 'forged_metal');

  // Overhead wooden pumping lever, fulcrum post, link rod & pull-chain
  clampBox(g, 34, 3, 58, 38, 86, 62, P.oakDark);
  clampBox(g, 33, 79, 42, 39, 85, 62, P.oakAccent);
  clampBox(g, 35, 81, 41, 37, 83, 63, P.brassBright, 'forged_metal');
  addBeam(g, [12, 76, 43], [62, 89, 43], 2, P.oakAccent);
  clampBox(g, 13, 27, 43, 14, 76, 44, P.ironDark, 'forged_metal');
  for (let y = 52; y <= 88; y += 1) {
    clampBox(g, 60, y, 42, 60, y, 42, y % 2 === 0 ? P.ironLight : P.ironDark, 'forged_metal');
  }
  clampBox(g, 56, 50, 41, 64, 52, 43, P.oakLight);

  // =========================================================================
  // 5. SIDE TIMBER-AND-IRON COAL BIN & WROUGHT-IRON TONGS RACK
  // =========================================================================
  clampBox(g, 127, 3, 38, 142, 32, 72, P.oakDark);
  clearBoxZ(g, 129, 5, 40, 140, 34, 70);
  clampBox(g, 127, 10, 37, 143, 11, 73, P.ironDark, 'forged_metal');
  clampBox(g, 127, 26, 37, 143, 27, 73, P.ironDark, 'forged_metal');
  for (let z = 40; z <= 70; z += 1) {
    for (let x = 129; x <= 140; x += 1) {
      const topY = Math.min(35, 29 + ((x * 3 + z * 5) % 5));
      clampBox(g, x, 6, z, x, topY, z, (x + z) % 3 === 0 ? P.coalGloss : P.coalBlack);
    }
  }

  clampBox(g, 129, 3, 16, 131, 52, 18, P.ironDark, 'forged_metal');
  clampBox(g, 129, 3, 32, 131, 52, 34, P.ironDark, 'forged_metal');
  clampBox(g, 129, 44, 15, 132, 46, 35, P.ironLight, 'forged_metal');
  for (const tz of [19, 24, 29]) {
    clampBox(g, 132, 22, tz, 133, 48, tz + 1, P.ironDark, 'forged_metal');
    clampBox(g, 132, 46, tz - 1, 134, 51, tz + 2, P.ironLight, 'forged_metal');
  }
  clampBox(g, 131, 20, 22, 133, 36, 23, P.oakLight);
  clampBox(g, 131, 35, 19, 134, 38, 26, P.ironDark, 'forged_metal');

  // Strict unobstructed hollow vertical chimney flue enforcement (y = 66..127)
  g.clearBox(FLUE_X0, FLUE_Y0, FLUE_Z0, FLUE_X1, DIM_Y - 1, FLUE_Z1);

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    facilities,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  machineSpec,
  kineticMetadata,
  kineticParts,
  spec,
  build,
});
