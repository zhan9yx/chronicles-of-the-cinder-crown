/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_brass_gear_clocktower.js
 * Session 4 LA10 Batch B Seat 7 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_brass_gear_clocktower` (Brass Gearworks Steam Clocktower / 蒸汽齿轮楼)
 *
 * Ironvein Civic Landmark Clocktower:
 *  1. Grounded Riveted Granite Base (`minY = -0.875m`) with stepped basalt skirt, four cardinal
 *     stairways/service docks, and heavy quoined corner bastion piers (`steppedPier`).
 *  2. Four-Sided True 3D Relief across 3 articulated stories: ground-floor arched boiler portals
 *     and louvered furnace intakes (`archRing`), 2F recessed gear-housing arches with exposed
 *     interlocking toothed brass gears and east counterweight freight hoist, and 3F monumental
 *     bronze-framed recessed glass clockfaces (`glassPanes`) on all four cardinal facades.
 *  3. Continuous Copper Steam Exhaust Risers & Flue Stacks climbing all four chamfered corners
 *     from the ground boiler hall through a ribbed verdigris patinated-copper dome and brass
 *     lightning-conductor spire.
 *  4. Walkable 3-Story Interior: 1F Boiler & Drive Hall, 2F Interlocking Gearworks Chamber, and
 *     3F Clockface Maintenance Belfry linked by interior corner stair flights around a central
 *     vertical brass drive shaft (`interiorMeta.rooms`, `storyHeightsMeters`, `plan`).
 *  5. Live `glassPanes` (4 clockfaces + 8 workshop windows), `clothParts` (4 Ironvein guild
 *     banners), and `kineticParts` (4 rotating exterior brass gears).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_brass_gear_clocktower';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 144;
const DIM_Y = 212;
const DIM_Z = 144;

const PLAN_A = 24;
const PLAN_B = 120;
const PLAN_C = 24;
const PLAN_D = 120;
const MID = 72;
const PLATE = 142;

const FLOOR_1_Y = 18; // 0.25m stepped entry threshold
const FLOOR_2_Y = 58; // 2F gearworks chamber
const FLOOR_3_Y = 98; // 3F clockface belfry deck

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '蒸汽齿轮楼',
  nameEn: 'Brass Gearworks Steam Clocktower',
  capitalKey: 'ironvein',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 40 / 16,
});

const FLOOR1_M = +((FLOOR_1_Y - GRADE) * VS).toFixed(4);
const FLOOR2_M = +((FLOOR_2_Y - GRADE) * VS).toFixed(4);
const FLOOR3_M = +((FLOOR_3_Y - GRADE) * VS).toFixed(4);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((FLOOR_3_Y - FLOOR_2_Y) * VS).toFixed(4);
const STORY3_H = +((PLATE - FLOOR_3_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([FLOOR1_M, FLOOR2_M, FLOOR3_M]),
  rooms: Object.freeze([
    'ironvein_steam_boiler_and_drive_hall_1f',
    'interlocking_brass_gearworks_chamber_2f',
    'four_face_clock_and_pendulum_belfry_3f',
  ]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 40 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 9) / 18) + Math.floor(z / 18);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function solidBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(x / 18) + Math.floor(y / 16) + Math.floor(z / 18)) & 1];
}

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2b292c), // granite_plinth
    plinthMid: paint('ashlar', 0x3a373c), // granite_plinth
    wallPrimary: paint('ashlar', 0x4f4a50), // basalt_masonry
    wallAccent: paint('ashlar', 0x625a60), // dressed_stone
    quoin: paint('ashlar', 0x74696d), // carved_quoin
    pilaster: paint('ashlar', 0x5b5358), // dressed_pilaster
    timberDark: paint('timber', 0x3d281e), // dark_oak_timber
    brass: paint('metal', 0xc98b3b), // cast_brass
    brassBright: paint('metal', 0xd6a048), // polished_brass
    copper: paint('metal', 0xb35c33), // riveted_copper
    copperDark: paint('metal', 0x8f462a), // aged_copper
    verdigris: paint('tile', 0x4f8c79), // verdigris_copper_roof_tile
    verdigrisLight: paint('tile', 0x589885), // verdigris_copper_roof_tile
    ironDark: paint('metal', 0x35393e), // forged_iron
    dialCream: paint('plaster', 0xd8cbb4), // clockface_enamel
    furnaceGlow: paint('glaze', 0xff6b24), // furnace_ember
    clockGlow: paint('glaze', 0xffb44c), // warm_lamp_glow
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

// Stamp a 3D toothed brass gear in local wallFrame coordinates (`cu, cv`, protruding `d0..d1`)
function stampWallGear(stamp, cu, cv, d0, d1, radius, teeth, colFn, hubFn, isFar) {
  const outer = radius + 2;
  const inner = Math.max(2, radius - 3);
  for (let dv = -outer; dv <= outer; dv += 1) {
    for (let du = -outer; du <= outer; du += 1) {
      const dist = Math.hypot(du, dv);
      const ang = Math.atan2(dv, du);
      const toothWave = Math.cos(ang * teeth) > 0.25;
      const onTooth = dist > radius - 0.5 && dist <= outer && toothWave;
      const onRim = dist >= inner && dist <= radius;
      const onSpoke = dist < inner && (Math.abs(du) <= 1 || Math.abs(dv) <= 1 || (!isFar && Math.abs(Math.abs(du) - Math.abs(dv)) <= 1));
      if (onTooth || onRim || onSpoke) {
        stamp(cu + du, cv + dv, d0, cu + du, cv + dv, d1, colFn, MAT_METAL);
      }
    }
  }
  // Central iron axle boss
  stamp(cu - 2, cv - 2, d0 - 1, cu + 2, cv + 2, d1 + 1, hubFn, MAT_METAL);
}

// Stamp a cardinal tower facade (`front`, `rear`, `left`, `right`)
function stampTowerFacade(g, face, plane, m, panes, clothRaw, kineticRaw, isFar) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  // 1. Stepped Riveted Granite Socle & Plinth Drip-Ledge (`v = 14..22`)
  stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthMid);
  stamp(PLAN_A + 2, 20, -1, PLAN_B - 2, 21, 4, m.quoin);
  // Corner riveted iron-and-granite stepped piers across all 3 stories
  for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 5, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 98, half: 4, stone: m.wallAccent, trim: m.quoin });
    steppedPier(stamp, { center: pu, base: 98, spring: 140, half: 4, stone: m.quoin, trim: m.pilaster });
    // Forged-iron riveted tension bands wrapping corner piers
    for (const ry of [32, 48, 74, 88, 114, 130]) {
      stamp(pu - 5, ry, 2, pu + 5, ry + 1, 5, m.ironDark, MAT_METAL);
    }
  }

  // 2. 1F Ground Story (`v = 18..58`): Walkable Arched Portals (front/rear) or Boiler Grilles (left/right)
  if (face === 'front' || face === 'rear') {
    clearLocal(MID - 15, FLOOR_1_Y + 1, -6, MID + 15, 44, 6);
    for (let du = -14; du <= 14; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - du * du)));
      clearLocal(MID + du, 44, -6, MID + du, 44 + topArc, 6);
    }
    archRing(stamp, {
      center: MID,
      spring: 44,
      radius: 15,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.brass,
    });
    // Flanking 1F arched side-lantern alcoves (`u = 42, 102`)
    for (const lu of [42, 102]) {
      stamp(lu - 6, 24, 1, lu + 6, 46, 3, m.quoin);
      clearLocal(lu - 4, 27, -2, lu + 4, 43, 3);
      stamp(lu - 2, 28, -2, lu + 2, 32, -1, m.furnaceGlow, MAT_LAMP);
      if (!isFar) {
        stamp(lu, 27, 0, lu, 43, 1, m.ironDark, MAT_METAL);
        stamp(lu - 4, 35, 0, lu + 4, 35, 1, m.ironDark, MAT_METAL);
      }
      stamp(lu - 7, 46, 1, lu + 7, 48, 4, m.copperDark, MAT_METAL);
    }
  } else {
    // Side facades: deep recessed furnace intake arch with forged-iron louvers & steam valve manifold
    clearLocal(MID - 14, 24, -4, MID + 14, 44, 5);
    for (let du = -13; du <= 13; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - du * du)));
      clearLocal(MID + du, 44, -4, MID + du, 44 + topArc, 5);
    }
    archRing(stamp, {
      center: MID,
      spring: 44,
      radius: 14,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.copper,
    });
    // Glowing furnace grille deep inside side arch
    stamp(MID - 11, 26, -3, MID + 11, 43, -2, m.furnaceGlow, MAT_LAMP);
    for (let ly = 26; ly <= 45; ly += 4) {
      stamp(MID - 13, ly, -1, MID + 13, ly + 1, 1, m.ironDark, MAT_METAL);
    }
    for (const lx of [MID - 6, MID, MID + 6]) {
      stamp(lx, 25, 0, lx, 52, 1, m.ironDark, MAT_METAL);
    }
    // Flanking copper pressure gauges & vertical pipe brackets (`u = 42, 102`)
    for (const pu of [42, 102]) {
      stamp(pu - 5, 24, 1, pu + 5, 48, 3, m.wallAccent);
      stamp(pu - 2, 26, 2, pu + 2, 46, 4, m.copper, MAT_METAL);
      stamp(pu - 3, 35, 3, pu + 3, 38, 5, m.brass, MAT_METAL);
    }
  }

  // 3. Heavy 1F->2F Belt Cornice & Iron Gear-Corbel Frieze (`v = 56..61`)
  stamp(PLAN_A + 1, 57, 1, PLAN_B - 1, 60, 4, m.quoin);
  stamp(PLAN_A + 1, 61, 1, PLAN_B - 1, 61, 4, m.copperDark, MAT_METAL);
  for (let u = PLAN_A + 12; u <= PLAN_B - 12; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.ironDark, MAT_METAL);
  }

  // 4. 2F Exposed Interlocking Brass Gearworks & Workshop Windows (`v = 62..96`)
  // Central recessed gear-bay arch (`u = MID`, `v = 64..92`)
  stamp(MID - 16, 63, 1, MID + 16, 93, 3, m.quoin);
  clearLocal(MID - 13, 66, -2, MID + 13, 90, 3);
  stamp(MID - 12, 66, -3, MID + 12, 90, -2, m.plinthDark);
  // Main exposed toothed brass drive gear + meshing upper pinion gear
  stampWallGear(stamp, MID - 3, 76, 0, 2, 9, 12, m.brass, m.ironDark, isFar);
  stampWallGear(stamp, MID + 8, 84, 0, 2, 5, 8, m.brassBright, m.ironDark, isFar);
  // Pendulum vertical drive rod descending from 3F clock box
  stamp(MID - 1, 66, -1, MID + 1, 93, 0, m.ironDark, MAT_METAL);
  // Register live rotating exterior gear in `kineticParts`
  const kp = toWorld(MID - 3, 76, 1.5);
  kineticRaw.push({
    gx: kp[0],
    gy: kp[1],
    gz: kp[2],
    axis: side ? 'x' : 'z',
    kind: 'rotate',
    speed: 0.45,
    radius: 10 * VS,
  });

  // Flanking 2F arched workshop windows (`u = 40, 104`) with `glassPanes`
  for (const wu of [40, 104]) {
    stamp(wu - 7, 65, 1, wu + 7, 91, 3, m.quoin);
    clearLocal(wu - 5, 68, -5, wu + 5, 88, 3);
    if (!isFar) {
      stamp(wu, 68, -1, wu, 88, 0, m.ironDark, MAT_METAL);
      stamp(wu - 5, 78, -1, wu + 5, 78, 0, m.ironDark, MAT_METAL);
    }
    stamp(wu - 8, 90, 1, wu + 8, 92, 4, m.verdigris, MAT_METAL);
    const gp = toWorld(wu, 78, 0);
    panes.push({
      gx: gp[0],
      gy: gp[1],
      gz: gp[2],
      rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
      size: [10 * VS, 20 * VS],
      tint: 0xd8eef6,
    });
  }

  // 5. Heavy 2F->3F Belfry Cornice & Verdigris Drip-Course (`v = 96..101`)
  stamp(PLAN_A + 1, 96, 1, PLAN_B - 1, 99, 5, m.quoin);
  stamp(PLAN_A + 1, 100, 1, PLAN_B - 1, 100, 5, m.verdigris, MAT_METAL);
  for (let u = PLAN_A + 10; u <= PLAN_B - 10; u += 6) {
    stamp(u - 1, 94, 2, u + 1, 96, 5, m.bronze, MAT_METAL);
  }

  // 6. 3F Monumental Recessed Bronze-Framed Glass Clockface (`v = 102..138`)
  const cy = 120;
  const cr = 15;
  // Square stone clock surround frame + corner spandrel bosses
  stamp(MID - 19, cy - 19, 1, MID + 19, cy + 19, 3, m.quoin);
  for (const su of [-1, 1]) {
    for (const sv of [-1, 1]) {
      stamp(MID + su * 15 - 2, cy + sv * 15 - 2, 2, MID + su * 15 + 2, cy + sv * 15 + 2, 5, m.brass, MAT_METAL);
    }
  }
  // Carve circular clockface recess and lay warm backlit cream dial + bronze bezel + hands
  for (let dv = -cr - 2; dv <= cr + 2; dv += 1) {
    for (let du = -cr - 2; du <= cr + 2; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist <= cr - 1) {
        clearLocal(MID + du, cy + dv, -2, MID + du, cy + dv, 4);
        // Backlit dial plate tucked at d=-2
        stamp(MID + du, cy + dv, -3, MID + du, cy + dv, -2, dist > cr - 3 ? m.clockGlow : m.dialCream, dist > cr - 3 ? MAT_LAMP : 1);
      } else if (dist <= cr + 2) {
        // Heavy stepped bronze clock bezel projecting to d=+4
        stamp(MID + du, cy + dv, 0, MID + du, cy + dv, 4, m.brass, MAT_METAL);
      }
    }
  }
  // 12 radial bronze hour ticks + iron clock hands (10:10 iconic pose)
  for (let h = 0; h < 12; h += 1) {
    const a = (h / 12) * Math.PI * 2;
    const tu = Math.round(Math.sin(a) * (cr - 2.5));
    const tv = Math.round(Math.cos(a) * (cr - 2.5));
    stamp(MID + tu, cy + tv, -1, MID + tu, cy + tv, 0, m.ironDark, MAT_METAL);
  }
  // Minute hand (pointing to 2 o'clock) & Hour hand (pointing to 10 o'clock)
  for (let k = 0; k <= 11; k += 1) {
    stamp(MID + Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, MID + Math.round(k * 0.85), cy + Math.round(k * 0.5), 1, m.ironDark, MAT_METAL);
  }
  for (let k = 0; k <= 8; k += 1) {
    stamp(MID - Math.round(k * 0.85), cy + Math.round(k * 0.5), -1, MID - Math.round(k * 0.85), cy + Math.round(k * 0.5), 1, m.ironDark, MAT_METAL);
  }
  stamp(MID - 1, cy - 1, -1, MID + 1, cy + 1, 2, m.brassBright, MAT_METAL);
  // Real glass lens sealing the clockface
  const cp = toWorld(MID, cy, 1.5);
  panes.push({
    gx: cp[0],
    gy: cp[1],
    gz: cp[2],
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [28 * VS, 28 * VS],
    tint: 0xfff0d4,
  });

  // Flanking 3F narrow louvered bell-chime vents (`u = 38, 106`)
  for (const vu of [38, 106]) {
    stamp(vu - 5, 106, 1, vu + 5, 134, 3, m.wallAccent);
    clearLocal(vu - 3, 109, -4, vu + 3, 131, 3);
    for (let vy = 110; vy <= 130; vy += 4) {
      stamp(vu - 3, vy, 0, vu + 3, vy + 1, 1, m.copperDark, MAT_METAL);
    }
  }

  // 7. Upper Belfry Machicolation Cornice (`v = 138..143`)
  stamp(PLAN_A, 139, 1, PLAN_B, 142, 5, m.quoin);
  stamp(PLAN_A, 143, 1, PLAN_B, 143, 5, m.verdigris, MAT_METAL);
  for (let u = PLAN_A + 6; u <= PLAN_B - 6; u += 6) {
    stamp(u - 1, 136, 2, u + 1, 139, 5, m.ironDark, MAT_METAL);
  }

  // 8. Hanging Ironvein Crimson-Gold Guild Banner (`clothParts`) below clockface
  stamp(MID - 4, 96, 2, MID + 4, 97, 5, m.ironDark, MAT_METAL);
  const bp = toWorld(MID, 84, 5);
  clothRaw.push({
    gx: bp[0],
    gy: bp[1],
    gz: bp[2],
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [10 * VS, 22 * VS],
    tint: 0x9e301f,
    pin: 'top',
    amplitude: 0.055,
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];
  const kineticRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED GRANITE PLINTH & CARDINAL APPROACH STAIRS (`y = 0..18`)
  // =========================================================================
  // Buried subterranean foundation skirt (y=0..GRADE-2, below -0.125m) uses uniform plinth stone so greedy meshing merges buried faces.
  fillRegion(g, 14, 0, 14, 130, GRADE - 2, 130, 0x2b292c);
  fillRegion(g, 14, GRADE - 1, 14, 130, GRADE, 130, m.plinthDark);
  fillRegion(g, 18, GRADE, 18, 126, FLOOR_1_Y, 126, m.plinthMid);
  // Front & rear approach steps ascending from y=14 to y=18
  for (let st = 0; st < 2; st += 1) {
    const sy = GRADE + st * 2;
    const out = 8 - st * 4;
    fillRegion(g, MID - 16, sy, PLAN_D, MID + 16, sy + 1, PLAN_D + out, m.quoin);
    fillRegion(g, MID - 16, sy, PLAN_C - out, MID + 16, sy + 1, PLAN_C, m.quoin);
  }

  // =========================================================================
  // 2. THREE-STORY HOLLOW WALKABLE TOWER SHELL & INTERIOR STAIRS (`y = 18..142`)
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_D, m.wallPrimary);
  // Carve completely walkable 3-story interior chambers
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // 2F & 3F Structural Floor Slabs (`y = 56..58`, `y = 96..98`); uniform ceiling undersides merge cleanly while walkable tops use 1-voxel paint()
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y - 2, PLAN_D - 6, 0x3a373c);
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 1, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.plinthMid);
  fillRegion(g, PLAN_A + 6, FLOOR_3_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_3_Y - 2, PLAN_D - 6, 0x3a373c);
  fillRegion(g, PLAN_A + 6, FLOOR_3_Y - 1, PLAN_C + 6, PLAN_B - 6, FLOOR_3_Y, PLAN_D - 6, m.plinthMid);
  // Central circular shaft opening for vertical brass drive axle & steam flue
  clearRegion(g, MID - 10, FLOOR_2_Y - 2, MID - 10, MID + 10, FLOOR_2_Y + 1, MID + 10);
  clearRegion(g, MID - 10, FLOOR_3_Y - 2, MID - 10, MID + 10, FLOOR_3_Y + 1, MID + 10);

  // Central Vertical Brass Drive Shaft & 1F Pressurized Steam Boiler
  fillRegion(g, MID - 10, FLOOR_1_Y + 1, MID - 10, MID + 10, FLOOR_1_Y + 20, MID + 10, m.ironDark, MAT_METAL);
  fillRegion(g, MID - 8, FLOOR_1_Y + 21, MID - 8, MID + 8, FLOOR_1_Y + 28, MID + 8, m.copper, MAT_METAL);
  fillRegion(g, MID - 4, FLOOR_1_Y + 6, MID - 11, MID + 4, FLOOR_1_Y + 14, MID + 11, m.furnaceGlow, MAT_LAMP);
  // Vertical brass drive column rising from 1F boiler through 2F gear room into 3F belfry
  fillRegion(g, MID - 4, FLOOR_1_Y + 28, MID - 4, MID + 4, 134, MID + 4, m.brass, MAT_METAL);
  // Interior 2F horizontal brass drive flywheel
  if (!isFar) {
    fillRegion(g, MID - 18, 74, MID - 18, MID + 18, 77, MID + 18, m.brassBright, MAT_METAL);
    clearRegion(g, MID - 13, 74, MID - 13, MID + 13, 77, MID + 13);
    fillRegion(g, MID - 18, 75, MID - 2, MID + 18, 76, MID + 2, m.ironDark, MAT_METAL);
    fillRegion(g, MID - 2, 75, MID - 18, MID + 2, 76, MID + 18, m.ironDark, MAT_METAL);
  }

  // Interior corner stone-and-iron stair flights (1F->2F along West wall, 2F->3F along East wall)
  for (let st = 0; st < 20; st += 1) {
    const sy1 = FLOOR_1_Y + 1 + st * 2;
    const sz1 = PLAN_C + 10 + st * 3;
    fillRegion(g, PLAN_A + 8, sy1, sz1, PLAN_A + 18, sy1 + 1, sz1 + 3, m.quoin);
    const sy2 = FLOOR_2_Y + 1 + st * 2;
    const sz2 = PLAN_D - 10 - st * 3;
    fillRegion(g, PLAN_B - 18, sy2, sz2 - 3, PLAN_B - 8, sy2 + 1, sz2, m.quoin);
  }
  clearRegion(g, PLAN_A + 8, FLOOR_2_Y - 2, PLAN_C + 46, PLAN_A + 18, FLOOR_2_Y + 1, PLAN_C + 74);
  clearRegion(g, PLAN_B - 18, FLOOR_3_Y - 2, PLAN_C + 20, PLAN_B - 8, FLOOR_3_Y + 1, PLAN_C + 48);

  // =========================================================================
  // 3. FOUR-SIDED ARCHITECTURAL RELIEF, GEARS, CLOCKFACES & BANNERS
  // =========================================================================
  stampTowerFacade(g, 'front', PLAN_D, m, panes, clothRaw, kineticRaw, isFar);
  stampTowerFacade(g, 'rear', PLAN_C, m, panes, clothRaw, kineticRaw, isFar);
  stampTowerFacade(g, 'left', PLAN_A, m, panes, clothRaw, kineticRaw, isFar);
  stampTowerFacade(g, 'right', PLAN_B, m, panes, clothRaw, kineticRaw, isFar);

  // East flank cantilevered iron counterweight freight hoist gantry (`x = PLAN_B..PLAN_B+14`)
  fillRegion(g, PLAN_B + 1, 90, MID - 5, PLAN_B + 14, 94, MID + 5, m.ironDark, MAT_METAL);
  fillRegion(g, PLAN_B + 11, 22, MID - 1, PLAN_B + 12, 90, MID + 1, m.ironDark, MAT_METAL);
  fillRegion(g, PLAN_B + 5, 18, MID - 7, PLAN_B + 16, 22, MID + 7, m.timberDark);
  fillRegion(g, PLAN_B + 5, 23, MID - 7, PLAN_B + 16, 24, MID + 7, m.brass, MAT_METAL);

  // =========================================================================
  // 4. FOUR CORNER COPPER STEAM EXHAUST RISERS & FLUE STACKS (`y = 18..166`)
  // =========================================================================
  for (const [cx, cz] of [
    [PLAN_A - 4, PLAN_C - 4],
    [PLAN_B + 4, PLAN_C - 4],
    [PLAN_A - 4, PLAN_D + 4],
    [PLAN_B + 4, PLAN_D + 4],
  ]) {
    // Heavy granite pipe plinth
    fillRegion(g, cx - 4, GRADE, cz - 4, cx + 4, 24, cz + 4, m.plinthDark);
    // Vertical copper steam conduit rising through parapet into tall vented chimney stack
    fillRegion(g, cx - 3, 25, cz - 3, cx + 3, 158, cz + 3, m.copper, MAT_METAL);
    // Flared brass exhaust crowns & periodic pipe flange rings
    for (let fy = 34; fy <= 154; fy += 12) {
      fillRegion(g, cx - 4, fy, cz - 4, cx + 4, fy + 2, cz + 4, m.brass, MAT_METAL);
    }
    fillRegion(g, cx - 5, 159, cz - 5, cx + 5, 162, cz + 5, m.ironDark, MAT_METAL);
    clearRegion(g, cx - 2, 159, cz - 2, cx + 2, 162, cz + 2);
    // Warm exhaust glow deep inside chimney throat
    fillRegion(g, cx - 1, 158, cz - 1, cx + 1, 160, cz + 1, m.furnaceGlow, MAT_LAMP);
  }

  // =========================================================================
  // 5. VERDIGRIS PATINATED-COPPER RIBBED DOME & BRASS SPIRE (`y = 143..208`)
  // =========================================================================
  // Octagonal stone drum collar above parapet (`y = 143..154`)
  fillRegion(g, MID - 36, 143, MID - 36, MID + 36, 153, MID + 36, m.wallAccent);
  clearRegion(g, MID - 30, 143, MID - 30, MID + 30, 152, MID + 30);
  // Verdigris copper ogee dome (`y = 154..186`) with 8 raised bronze ribs
  for (let dy = 0; dy <= 32; dy += 1) {
    const t = dy / 32;
    const r = Math.max(4, Math.round(35 * Math.cos(t * Math.PI * 0.48)));
    const y = 154 + dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= r - 3.2) {
          const ang = Math.atan2(dz, dx);
          const isRib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const col = isRib ? m.brass : dy % 5 === 0 ? m.verdigrisLight : m.verdigris;
          g.set(MID + dx, y, MID + dz, col(MID + dx, y, MID + dz), isRib ? MAT_METAL : 1);
        }
      }
    }
  }
  // Openwork brass lantern cupola & lightning-conductor clocktower spire (`y = 186..208`)
  fillRegion(g, MID - 8, 185, MID - 8, MID + 8, 188, MID + 8, m.brass, MAT_METAL);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillRegion(g, MID + sx * 5 - 1, 188, MID + sz * 5 - 1, MID + sx * 5 + 1, 196, MID + sz * 5 + 1, m.ironDark, MAT_METAL);
    }
  }
  fillRegion(g, MID - 3, 189, MID - 3, MID + 3, 195, MID + 3, m.clockGlow, MAT_LAMP);
  fillRegion(g, MID - 6, 196, MID - 6, MID + 6, 198, MID + 6, m.verdigris, MAT_METAL);
  fillRegion(g, MID - 2, 199, MID - 2, MID + 2, 204, MID + 2, m.brassBright, MAT_METAL);
  fillRegion(g, MID - 1, 205, MID - 1, MID + 1, 209, MID + 1, m.brassBright, MAT_METAL);

  // Required inspection hook for facadeSurvey verification
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 6. COORDINATE CONVERSION & FINALIZE WITH INTERIOR / GLASS / CLOTH / KINETIC
  // =========================================================================
  const halfX = DIM_X * 0.5;
  const halfZ = DIM_Z * 0.5;
  const lx = (gx) => +((gx - halfX) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - halfZ) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8eef6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.82).toFixed(2),
      })
    )
  );

  const kineticParts = Object.freeze(
    kineticRaw.map((kp, idx) =>
      Object.freeze({
        id: `brass_gear_${idx + 1}`,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: +kp.radius.toFixed(4),
      })
    )
  );

  const halfWM = +((DIM_X * VS) * 0.5).toFixed(4);
  const halfDM = +((DIM_Z * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.6919,"y":0.9,"z":0.2612},"yaw":3.1416},"contactLocal":{"position":{"x":-0.6919,"y":0.9,"z":-0.4388},"yaw":3.1416},"exitLocal":{"position":{"x":-0.6919,"y":0.9,"z":0.2612},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.8072,"y":0,"z":0.0419},"yaw":3.1416},"contactLocal":{"position":{"x":0.8072,"y":0,"z":-0.6581},"yaw":3.1416},"exitLocal":{"position":{"x":0.8072,"y":0,"z":0.0419},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.6919,0.9,-0.4388]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.8072,0,-0.6581],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.4876,13.925,8.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.6359,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.4022,"z":0,"hx":1.5191,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5591,"z":0,"hx":1.3622,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.6426,0,0],[0.878,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.4022,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5591,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.6359,"z":0,"hx":1.2854,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.3254,"z":0,"hx":1.596,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9932,0,0],[0.5274,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.6359,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.3254,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
