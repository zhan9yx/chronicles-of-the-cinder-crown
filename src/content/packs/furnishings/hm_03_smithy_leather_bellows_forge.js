/**
 * @file src/content/packs/furnishings/hm_03_smithy_leather_bellows_forge.js
 * Skill 15 Mastercraft furnishing module (HM-03 Seat 1):
 * `c5_furn_smithy_leather_bellows_coal_forge`
 * (铁匠牛皮折皱大风箱与红炽煤槽锻炉 / Smithy Pleated Oxhide Bellows and Glowing Anthracite Coal Forge).
 *
 * Heavy masonry blacksmith coal forge and double-chamber oxhide bellows assembly:
 * - Grounded at y = 0 on a dressed basalt flagstone hearth pad.
 * - Heavy firebrick and basalt masonry coal forge with arched under-hearth storage alcove,
 *   quench bucket, and recessed anthracite coal hearth bed with dark coal and dull ember-stone
 *   lumps (zero static flame or smoke voxels).
 * - Tapered sheet-iron and brick smoke hood rising into a corbelled chimney stack containing a
 *   TRUE unobstructed hollow vertical chimney flue from the hood throat to the top exhaust rim.
 * - Large teardrop double-chamber pleated oxhide leather bellows studded with brass tacks,
 *   wrought-iron tuyere blast pipe, overhead wooden pumping lever with fulcrum post and pull
 *   chain, side timber-and-iron coal bin, and wrought-iron tongs rack.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_furn_smithy_leather_bellows_coal_forge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors V3 standard
const DIM_X = 148; // 2.96m total width (bellows + forge + coal bin)
const DIM_Y = 128; // 2.56m hearth floor to chimney exhaust crown
const DIM_Z = 88; // 1.76m depth

const FLUE_X0 = 92;
const FLUE_X1 = 102;
const FLUE_Z0 = 58;
const FLUE_Z1 = 68;
const FLUE_Y0 = 66;
const FLUE_Y1 = 124;

export const facadePlan = Object.freeze({
  a: 8,
  b: 140,
  c: 10,
  d: 76,
  grade: 0,
  plate: 96,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..143 (cx = 74), z = 4..83 (cz = 44), y = 0..124 (minY = 0)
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
    base: localNominal(97, FLUE_Y0, 63),
    outlet: localNominal(97, FLUE_Y1, 63),
    clearDiameterMeters: r3(11 * VOXEL_SIZE),
    unobstructed: true,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(66 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: FLUE_CHANNELS,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '铁匠牛皮折皱大风箱与红炽煤槽锻炉',
  nameZh: '铁匠牛皮折皱大风箱与红炽煤槽锻炉',
  nameEn: 'Smithy Pleated Oxhide Bellows and Glowing Anthracite Coal Forge',
  lore: '玄武岩与耐火砖砌筑的重型铁匠煤槽锻炉，炉膛深凹铺满无烟煤块与暗红炽炭，左侧连设铜钉折皱双腔牛皮大风箱、高架木拉杆与锻铁鼓风嘴，顶覆锥形铁皮烟罩与贯通烟道，旁置煤斗与铁钳架。',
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

const ATOMIC_SPEC = Object.freeze({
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
      pivot: localNominal(36, 82, 44),
      strokeArcDegrees: 24,
      chamberCount: 2,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze({
  bellowsLeverAxis: Object.freeze([0, 0, 1]),
  bellowsLeverPivot: localNominal(36, 82, 44),
  bellowsCenter: localNominal(34, 45, 43),
  tuyereNozzle: localNominal(76, 43, 43),
  strokeArcDegrees: 24,
  handPumped: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'anthracite_coal_forge_hearth',
      type: 'blacksmith_coal_forge',
      position: localNominal(97, 43, 43),
      flueChannelIds: Object.freeze(['smithy_forge_chimney_flue']),
      unlitStaticGeometry: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'oxhide_bellows_pumping_lever',
      type: 'double_chamber_bellows',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(36, 82, 44),
      gearRatio: 1.0,
    }),
  ]),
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

function addBeam(g, p0, p1, r, color, mat = 1) {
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

// Teardrop bellows half-width along Z as a function of X (x = 10 broad rear -> x = 58 narrow snout)
function bellowsHalfZ(x) {
  if (x < 10 || x > 58) return 0;
  if (x <= 24) {
    // Rounded broad rear lobe of the teardrop bellows
    const dx = (24 - x) / 14;
    return Math.round(18 * Math.sqrt(Math.max(0, 1 - dx * dx)));
  }
  // Tapered cone tapering cleanly toward the iron tuyere nozzle at x = 58
  const t = (x - 24) / 34;
  return Math.max(3, Math.round(18 * (1 - t * 0.8)));
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    slateFloor: coarsePaint('ashlar', 0x3b4046, 4),
    basaltDark: coarsePaint('ashlar', 0x454a50, 4),
    basaltMid: coarsePaint('ashlar', 0x5c6268, 4),
    basaltLight: 0x7b8289,
    firebrick: coarsePaint('ashlar', 0x7a4236, 4),
    firebrickDark: 0x5c3027,
    sootStone: 0x2c2f33,
    coalBlack: coarsePaint('ashlar', 0x1c1e21, 4),
    coalGloss: 0x33373d,
    emberDeep: 0x6e1f14,
    emberWarm: 0xa63119,
    emberBright: 0xd4521e,
    oakDeep: 0x422c1b,
    oakDark: coarsePaint('timber', 0x5c3e26, 4),
    oakDarkFlat: 0x5c3e26,
    oakBody: coarsePaint('timber', 0x7a5435, 4),
    oakTrim: 0x966b45,
    oakLight: 0xb08259,
    leatherDark: 0x4f2c1b,
    leatherMid: coarsePaint('timber', 0x6e3f27, 4),
    leatherFold: 0x3b2013,
    leatherLight: 0x875133,
    ironDark: 0x262b30,
    ironSheet: coarsePaint('metal', 0x363d45, 4),
    ironLight: 0x59626b,
    brass: 0xc49542,
    brassBright: 0xe3b85b,
  };

  // =========================================================================
  // 1. GROUNDED BASALT FLAGSTONE HEARTH PAD (y = 0..2)
  // =========================================================================
  clampBox(g, 4, 0, 4, 143, 2, 83, P.slateFloor);
  // Crisp hearth border curb stones
  clampBox(g, 4, 2, 4, 143, 2, 6, P.basaltMid);
  clampBox(g, 4, 2, 81, 143, 2, 83, P.basaltMid);

  // =========================================================================
  // 2. HEAVY MASONRY BLACKSMITH COAL FORGE & RECESSED ANTHRACITE HEARTH BED
  // =========================================================================
  // Stepped basalt footing & weathered masonry forge body (x = 68..126, z = 14..74, y = 3..41)
  clampBox(g, 66, 3, 12, 128, 8, 76, P.basaltDark);
  clampBox(g, 68, 9, 14, 126, 26, 74, P.basaltMid);
  clampBox(g, 68, 27, 14, 126, 40, 74, P.firebrick);

  // Arched under-hearth storage alcove (x = 80..114, z = 14..56, y = 3..26)
  for (let x = 80; x <= 114; x += 1) {
    const dx = (x - 97) / 17;
    const archTop = 20 + Math.round(7 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    g.clearBox(x, 3, 12, x, archTop, 56);
    // Voussoir arch trim ring on front face (z = 13..15)
    clampBox(g, x, archTop + 1, 13, x, archTop + 3, 15, P.basaltLight);
  }
  // Stacked oak fuel billets & cast-iron quench bucket tucked inside the alcove
  for (let bx = 83; bx <= 98; bx += 3) {
    clampBox(g, bx, 3, 24, bx + 2, 5, 44, P.oakBody);
    clampBox(g, bx + 1, 6, 25, bx + 2, 8, 43, P.oakDark);
  }
  // Empty dry wrought-iron quench bucket (hollow interior, zero static water!)
  clampBox(g, 102, 3, 24, 112, 15, 34, P.oakDarkFlat);
  g.clearBox(104, 5, 26, 110, 16, 32);
  clampBox(g, 101, 6, 23, 113, 7, 35, P.ironDark, 'forged_metal');
  clampBox(g, 101, 12, 23, 113, 13, 35, P.ironDark, 'forged_metal');

  // Projecting chamfered hearth stone coping rim & iron corner brackets (y = 41..44)
  clampBox(g, 65, 41, 11, 129, 44, 77, P.basaltLight);
  for (const cx of [65, 127]) {
    for (const cz of [11, 75]) {
      clampBox(g, cx, 40, cz, cx + 2, 45, cz + 2, P.ironDark, 'forged_metal');
    }
  }

  // Deeply recessed anthracite coal hearth bed (x = 76..118, z = 22..62, y = 36..44)
  g.clearBox(76, 36, 22, 118, 46, 62);
  clampBox(g, 76, 34, 22, 118, 36, 62, P.firebrickDark);
  // Sculpted anthracite coal mound & dull glowing ember-stone lumps (ZERO static fire/smoke voxels!)
  for (let z = 24; z <= 60; z += 1) {
    for (let x = 78; x <= 116; x += 1) {
      const dx = (x - 95) / 18;
      const dz = (z - 43) / 17;
      const r2 = dx * dx + dz * dz;
      if (r2 > 1.05) continue;
      const mound = Math.max(0, 1 - r2 * 0.85);
      const lump = ((x * 5 + z * 7) % 3) - 1;
      const topY = Math.max(37, Math.min(47, Math.round(38 + mound * 8 + lump)));
      // Deep ember-stone glow concentrated right near the tuyere blast center (x ~ 86..102, z ~ 37..49)
      const blastDist = Math.hypot(x - 91, z - 43);
      let col = (x + z) % 4 === 0 ? P.coalGloss : P.coalBlack;
      if (blastDist <= 5.5) {
        col = (x + z) % 2 === 0 ? P.emberBright : P.emberWarm;
      } else if (blastDist <= 10.5 && (x * 3 + z * 5) % 3 !== 0) {
        col = (x + z) % 2 === 0 ? P.emberWarm : P.emberDeep;
      }
      clampBox(g, x, 37, z, x, topY, z, col);
    }
  }

  // =========================================================================
  // 3. TAPERED SHEET-IRON & BRICK SMOKE HOOD + TRUE HOLLOW CHIMNEY FLUE
  // =========================================================================
  // Rear firebrick reredos backwall rising behind the forge (x = 70..124, z = 64..74, y = 44..95)
  clampBox(g, 70, 44, 64, 124, 95, 74, P.firebrick);
  clampBox(g, 76, 44, 63, 118, 72, 64, P.sootStone);
  // Twin front wrought-iron hood support columns (y = 44..66)
  for (const px of [70, 122]) {
    clampBox(g, px, 44, 16, px + 3, 66, 19, P.ironDark, 'forged_metal');
    clampBox(g, px - 1, 44, 15, px + 4, 46, 20, P.brass, 'forged_metal');
    clampBox(g, px - 1, 63, 15, px + 4, 65, 20, P.brass, 'forged_metal');
  }

  // Tapered riveted sheet-iron smoke hood (y = 66..96) tapering into the chimney stack (x = 88..106, z = 54..72)
  for (let y = 66; y <= 96; y += 1) {
    const t = (y - 66) / 30;
    const x0 = Math.round(68 + (88 - 68) * t);
    const x1 = Math.round(126 - (126 - 106) * t);
    const z0 = Math.round(15 + (54 - 15) * t);
    const z1 = 73;
    const isBand = y === 66 || y === 67 || y === 78 || y === 88 || y === 96;
    const col = isBand ? P.ironDark : P.ironSheet;
    // Hollow shell 2 voxels thick so the underside of the hood is genuinely open to the flue!
    clampBox(g, x0, y, z0, x1, y, z0 + 2, col, 'forged_metal');
    clampBox(g, x0, y, z1 - 2, x1, y, z1, col, 'forged_metal');
    clampBox(g, x0, y, z0, x0 + 2, y, z1, col, 'forged_metal');
    clampBox(g, x1 - 2, y, z0, x1, y, z1, col, 'forged_metal');
    // Brass rivet studs along the front hood skirt
    if (y === 67) {
      for (let rx = x0 + 3; rx <= x1 - 3; rx += 6) {
        clampBox(g, rx, y, z0 - 1, rx + 1, y, z0, P.brassBright, 'forged_metal');
      }
    }
  }

  // Brick-and-iron vertical chimney stack rising from y = 96 to y = 124 with corbelled exhaust cap
  for (let y = 96; y <= 124; y += 1) {
    const pad = y >= 121 ? 2 : y === 119 || y === 120 ? 1 : 0;
    const cx0 = 88 - pad;
    const cx1 = 106 + pad;
    const cz0 = 54 - pad;
    const cz1 = 72 + pad;
    const isIronBand = y === 104 || y === 114 || y === 124;
    const col = isIronBand ? P.ironDark : y >= 121 ? P.basaltLight : P.firebrick;
    const mat = isIronBand ? 'forged_metal' : 1;
    clampBox(g, cx0, y, cz0, cx1, y, cz1, col, mat);
  }

  // =========================================================================
  // 4. DOUBLE-CHAMBER PLEATED OXHIDE LEATHER BELLOWS, TUYERE & PUMPING LEVER
  // =========================================================================
  // Heavy braced oak bellows trestle stand (x = 12..56, z = 24..62, y = 3..43)
  for (const [lx, lz] of [[14, 26], [14, 58], [50, 32], [50, 52]]) {
    clampBox(g, lx, 3, lz, lx + 3, 44, lz + 3, P.oakDark);
  }
  clampBox(g, 14, 16, 26, 53, 19, 29, P.oakBody);
  clampBox(g, 14, 16, 58, 53, 19, 61, P.oakBody);
  clampBox(g, 14, 16, 26, 17, 19, 61, P.oakBody);
  clampBox(g, 50, 16, 32, 53, 19, 55, P.oakBody);
  clampBox(g, 14, 41, 26, 53, 44, 61, P.oakDarkFlat);

  // Teardrop double-chamber pleated oxhide leather bellows (x = 10..58, z = 25..61, y = 26..63)
  const BELLOWS_CZ = 43;
  for (let x = 10; x <= 58; x += 1) {
    const hz = bellowsHalfZ(x);
    if (hz <= 0) continue;
    const slopeTop = Math.round(((58 - x) / 48) * 6); // Upper board tilts slightly upward at rear
    const slopeBot = Math.round(((58 - x) / 48) * 4); // Bottom board tilts slightly downward at rear
    const yBot = 30 - slopeBot;
    const yMid = 44;
    const yTop = 56 + slopeTop;

    // Bottom weighted oak board, fixed center partition board, and top pressure oak board
    clampBox(g, x, yBot - 2, BELLOWS_CZ - hz, x, yBot, BELLOWS_CZ + hz, P.oakBody);
    clampBox(g, x, yMid - 1, BELLOWS_CZ - hz - 1, x, yMid + 1, BELLOWS_CZ + hz + 1, P.oakDark);
    clampBox(g, x, yTop, BELLOWS_CZ - hz, x, yTop + 2, BELLOWS_CZ + hz, P.oakTrim);

    // Brass upholstery studs lining all three wooden board edges!
    if (x % 4 === 0) {
      for (const sy of [yBot - 1, yMid, yTop + 1]) {
        clampBox(g, x, sy, BELLOWS_CZ - hz - 1, x, sy, BELLOWS_CZ - hz - 1, P.brassBright, 'forged_metal');
        clampBox(g, x, sy, BELLOWS_CZ + hz + 1, x, sy, BELLOWS_CZ + hz + 1, P.brassBright, 'forged_metal');
      }
    }

    // Deeply sculpted horizontal accordion pleats in oxhide leather (lower & upper chambers!)
    for (let y = yBot + 1; y < yMid - 1; y += 1) {
      const pleat = Math.abs(((y - yBot) % 4) - 2); // 0..2 voxel accordion depth!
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
  // Cast-iron ballast stone weight bolted atop the upper bellows board (x = 18..28, y = 62..68)
  clampBox(g, 18, 62, 38, 28, 67, 48, P.ironDark, 'forged_metal');
  clampBox(g, 20, 68, 41, 26, 69, 45, P.brass, 'forged_metal');

  // Wrought-iron tuyere blast pipe connecting bellows snout (x = 57) into the forge coal bed (x = 79)
  clampBox(g, 57, 41, 40, 79, 45, 46, P.ironDark, 'forged_metal');
  clampBox(g, 59, 40, 39, 61, 46, 47, P.brass, 'forged_metal');
  clampBox(g, 66, 40, 39, 68, 46, 47, P.brass, 'forged_metal');

  // Overhead wooden pumping lever, fulcrum post, link rod & pull-chain (x = 12..62, y = 3..92)
  // Tall fulcrum post rising from rear bellows stand (x = 34..38, z = 58..62, y = 3..86)
  clampBox(g, 34, 3, 58, 38, 86, 62, P.oakDark);
  clampBox(g, 33, 79, 42, 39, 85, 62, P.oakTrim);
  clampBox(g, 35, 81, 41, 37, 83, 63, P.brassBright, 'forged_metal');
  // Angled overhead oak pumping lever beam (x = 12, y = 76 -> x = 62, y = 89, z = 42..45)
  addBeam(g, [12, 76, 43], [62, 89, 43], 2, P.oakTrim);
  // Vertical wrought-iron link rod from lever rear (x = 14) down to bottom bellows lug (y = 26)
  clampBox(g, 13, 27, 43, 14, 76, 44, P.ironDark, 'forged_metal');
  // Hanging pull-chain & wooden T-handle at front of lever (x = 60, y = 50..88, z = 39)
  for (let y = 52; y <= 88; y += 1) {
    clampBox(g, 60, y, 42, 60, y, 42, y % 2 === 0 ? P.ironLight : P.ironDark, 'forged_metal');
  }
  clampBox(g, 56, 50, 41, 64, 52, 43, P.oakLight);

  // =========================================================================
  // 5. SIDE TIMBER-AND-IRON COAL BIN & WROUGHT-IRON TONGS RACK (x = 126..143)
  // =========================================================================
  // Timber-and-iron coal bin tucked beside the right forge wall (x = 127..142, z = 38..72, y = 3..33)
  clampBox(g, 127, 3, 38, 142, 32, 72, P.oakDark);
  g.clearBox(129, 5, 40, 140, 34, 70);
  clampBox(g, 127, 10, 37, 143, 11, 73, P.ironDark, 'forged_metal');
  clampBox(g, 127, 26, 37, 143, 27, 73, P.ironDark, 'forged_metal');
  // Heaped dark anthracite coal filling the side coal bin (y = 6..35)
  for (let z = 40; z <= 70; z += 1) {
    for (let x = 129; x <= 140; x += 1) {
      const topY = Math.min(35, 29 + ((x * 3 + z * 5) % 5));
      clampBox(g, x, 6, z, x, topY, z, (x + z) % 3 === 0 ? P.coalGloss : P.coalBlack);
    }
  }

  // Wrought-iron tongs & hammer rack bolted to front-right forge flank (x = 128..141, z = 14..34, y = 3..52)
  clampBox(g, 129, 3, 16, 131, 52, 18, P.ironDark, 'forged_metal');
  clampBox(g, 129, 3, 32, 131, 52, 34, P.ironDark, 'forged_metal');
  clampBox(g, 129, 44, 15, 132, 46, 35, P.ironLight, 'forged_metal');
  // 3 hanging wrought-iron blacksmith tongs & 1 cross-peen hammer on the rack
  for (const tz of [19, 24, 29]) {
    clampBox(g, 132, 22, tz, 133, 48, tz + 1, P.ironDark, 'forged_metal');
    clampBox(g, 132, 46, tz - 1, 134, 51, tz + 2, P.ironLight, 'forged_metal');
  }
  // Cross-peen forging hammer resting on lower bar
  clampBox(g, 131, 20, 22, 133, 36, 23, P.oakLight);
  clampBox(g, 131, 35, 19, 134, 38, 26, P.ironDark, 'forged_metal');

  // Re-assert TRUE 100% unobstructed hollow vertical chimney flue from hood throat (y = 66) to top (y = 126)!
  g.clearBox(FLUE_X0, FLUE_Y0, FLUE_Z0, FLUE_X1, DIM_Y - 1, FLUE_Z1);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec: ATOMIC_SPEC,
    facadePlan,
    interiorMeta,
    kineticMetadata: KINETIC_METADATA,
    facilities: FACILITIES,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;
