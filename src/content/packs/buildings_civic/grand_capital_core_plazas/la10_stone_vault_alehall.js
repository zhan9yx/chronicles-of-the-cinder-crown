/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_stone_vault_alehall.js
 * Session 4 LA10 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_stone_vault_alehall` (Vaulted Granite Mountain Alehall / 石穹麦酒厅)
 *
 * Ironvein Mountain Brewery & Alehall:
 *  1. Grounded Heavy Granite Plinth (`minY = -0.875m`) with stepped stone skirt, front ceremonial
 *     steps, and left-flank sloped stone-and-oak barrel roll-ramp unloading porch.
 *  2. Heavy Ribbed Granite Barrel-Vaulted Roof (`y = 94..140`) with stone transverse ribs, hammered
 *     copper roof cladding, verdigris ridge cresting, and side barrel dormers.
 *  3. Four-Sided True 3D Architectural Relief: front copper-hooped cask relief triumphal portal
 *     (`archRing`) with cantilevered forged-iron barley-sheaf tavern sign, stepped corner & bay
 *     buttresses (`steppedPier`), left cask-unloading porch with copper-hooped oak barrels, right
 *     copper brew-kettle condenser annex, and deep-recessed amber mullioned windows (`glassPanes`).
 *  4. Projecting North Stone Hearth & Chimney Stack (`y = 0..156`) containing a genuine continuous
 *     open hollow smoke flue from the 1F arched firebox straight out the roof-ridge chimney crown.
 *  5. Walkable 2-Story Interior: 1F double-height vaulted alehall & bar zone (unobstructed floor
 *     with reserved `furnitureZones`), 2F ringed oak-balustrade mezzanine gallery, and solid rear-
 *     east interior staircase (`interiorMeta.rooms`, `storyHeightsMeters`, `plan`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_stone_vault_alehall';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 184;
const DIM_Y = 160;
const DIM_Z = 152;

const PLAN_A = 22;
const PLAN_B = 162;
const PLAN_C = 22;
const PLAN_D = 128;
const MID_X = 92;
const MID_Z = 75;
const PLATE = 94;

const FLOOR_1_Y = 18; // 0.25m stepped hall threshold
const FLOOR_2_Y = 58; // 2F ringed timber mezzanine gallery

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '石穹麦酒厅',
  nameEn: 'Vaulted Granite Mountain Alehall',
  capitalKey: 'ironvein',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 42 / 16,
});

const FLOOR1_M = +((FLOOR_1_Y - GRADE) * VS).toFixed(4);
const FLOOR2_M = +((FLOOR_2_Y - GRADE) * VS).toFixed(4);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'vaulted_granite_alehall_main_nave_1f',
    'copper_brewery_taproom_bar_bay_1f',
    'cask_unloading_vestibule_west_1f',
    'ringed_oak_mezzanine_feast_gallery_2f',
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ floor: 0, x: 46, z: 44, tag: 'copper_ale_taproom_bar_counter', reservedOnly: true }),
    Object.freeze({ floor: 0, x: 92, z: 82, tag: 'long_oak_feast_tables', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 42, z: 75, tag: 'mezzanine_booth_seating_west', reservedOnly: true }),
    Object.freeze({ floor: 1, x: 142, z: 75, tag: 'mezzanine_booth_seating_east', reservedOnly: true }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 32 / 16, height: 42 / 16 }),
  doorBaseY: FLOOR1_M,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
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

// Semantic material surface craft (1-voxel native paint() sampling):
// stone_masonry: plinth*, wall*, quoin, pilaster; timber_frame: timberDark, oak, oakBarrel; forged_metal: copper, brass, ironDark; roof_tile: copperRoof, copperAlt, verdigris; emissive_lamp: amberGlow, hearthGlow
function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2b292c),
    plinthMid: paint('ashlar', 0x3a373c),
    wallPrimary: paint('ashlar', 0x4f4a50),
    wallAccent: paint('ashlar', 0x625a60),
    quoin: paint('ashlar', 0x74696d),
    pilaster: paint('ashlar', 0x5b5358),
    timberDark: paint('timber', 0x3d281e),
    oak: paint('timber', 0x63412f),
    oakBarrel: paint('timber', 0x7d5333),
    copper: paint('metal', 0xb35c33),
    copperRoof: paint('tile', 0x8f462a),
    copperAlt: paint('tile', 0xa85636),
    brass: paint('metal', 0xc98b3b),
    verdigris: paint('tile', 0x4f8c79),
    ironDark: paint('metal', 0x35393e),
    amberGlow: () => 0xff9b38,
    hearthGlow: () => 0xff5a1f,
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

// Stamp a copper-hooped horizontal oak ale barrel at `(cx, baseY, cz)`
function stampAleBarrel(g, cx, baseY, cz, alongX, m) {
  const rad = 5;
  const halfL = 6;
  for (let l = -halfL; l <= halfL; l += 1) {
    const bulge = 1 - 0.16 * ((l / halfL) * (l / halfL));
    const r = rad * bulge;
    const isHoop = Math.abs(l) === 4 || Math.abs(l) === 2;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dt = -rad; dt <= rad; dt += 1) {
        if (dy * dy + dt * dt <= r * r) {
          const x = alongX ? cx + l : cx + dt;
          const y = baseY + rad + dy;
          const z = alongX ? cz + dt : cz + l;
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            g.set(x, y, z, isHoop ? m.copper(x, y, z) : m.oakBarrel(x, y, z), isHoop ? MAT_METAL : 1);
          }
        }
      }
    }
  }
}

// Stamp a deep-recessed amber tavern window in local wallFrame coordinates + glassPane
function stampTavernWindow(g, stamp, toWorld, side, u, vBase, halfW, height, m, panes, isFar) {
  const a = toWorld(u - halfW, vBase, -6);
  const b = toWorld(u + halfW, vBase + height - 1, 3);
  stamp(u - halfW - 2, vBase - 2, 1, u + halfW + 2, vBase + height + 1, 3, m.quoin);
  clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  // Projecting stone sill + patinated copper anti-rain drip hood
  stamp(u - halfW - 3, vBase - 2, 1, u + halfW + 3, vBase - 1, 4, m.pilaster);
  stamp(u - halfW - 3, vBase + height + 1, 1, u + halfW + 3, vBase + height + 3, 4, m.copperRoof, MAT_METAL);
  if (!isFar) {
    // Oak mullions & iron lattice
    stamp(u, vBase, -1, u, vBase + height - 1, 0, m.timberDark);
    const barV = vBase + Math.floor(height * 0.52);
    stamp(u - halfW, barV, -1, u + halfW, barV, 0, m.timberDark);
  }
  // Subtle warm hearth lantern sconce tucked along interior sill
  stamp(u - 1, vBase, -3, u + 1, vBase + 2, -2, m.amberGlow, MAT_LAMP);
  const gp = toWorld(u, vBase + height * 0.5, 0);
  panes.push({
    gx: gp[0],
    gy: gp[1],
    gz: gp[2],
    rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    size: [(halfW * 2) * VS, height * VS],
    tint: 0xffd28a,
  });
}

// Stamp the front (+z) or rear (-z) wide facades (`u = PLAN_A..PLAN_B`)
function stampLongFacade(g, face, plane, m, panes, clothRaw, isFar) {
  const stamp = wallFrame(g, face, plane);
  const sign = face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => [u, v, plane + sign * d];
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  // Stepped granite plinth socle & drip-ledge (`v = 14..22`)
  stamp(PLAN_A + 2, 14, -1, PLAN_B - 2, 19, 3, m.plinthMid);
  stamp(PLAN_A + 2, 20, -1, PLAN_B - 2, 21, 4, m.quoin);

  // 4 Stepped granite bastion piers dividing the facade into 3 rich structural bays
  for (const pu of [PLAN_A + 6, 66, 118, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 4, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 92, half: 4, stone: m.wallAccent, trim: m.quoin });
    if (!isFar) {
      for (const ry of [34, 48, 76]) {
        stamp(pu - 4, ry, 2, pu + 4, ry + 1, 5, m.ironDark, MAT_METAL);
      }
    }
  }

  // Continuous mid-belt corbeled granite cornice (`v = 56..60`) & upper eave cornice (`v = 90..95`)
  stamp(PLAN_A + 1, 57, 1, PLAN_B - 1, 59, 4, m.quoin);
  stamp(PLAN_A + 1, 60, 1, PLAN_B - 1, 60, 4, m.copper, MAT_METAL);
  stamp(PLAN_A + 1, 91, 1, PLAN_B - 1, 94, 5, m.quoin);
  stamp(PLAN_A + 1, 95, 1, PLAN_B - 1, 95, 5, m.verdigris, MAT_METAL);
  for (let u = PLAN_A + 12; u <= PLAN_B - 12; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.pilaster);
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster);
  }

  if (face === 'front') {
    // Grand Walkable Copper-Hooped Oak Cask Relief Arch Portal (`u = MID_X`, `v = 18..60`)
    clearLocal(MID_X - 16, FLOOR_1_Y + 1, -6, MID_X + 16, 44, 6);
    for (let du = -15; du <= 15; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 16 * 16 - du * du)));
      clearLocal(MID_X + du, 44, -6, MID_X + du, 44 + topArc, 6);
    }
    archRing(stamp, {
      center: MID_X,
      spring: 44,
      radius: 16,
      thickness: 5,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.brass,
    });
    // Sculpted relief oak ale-barrel & copper hoops crowning the portal lintel (`v = 65..82`)
    stamp(MID_X - 12, 66, 1, MID_X + 12, 82, 3, m.plinthMid);
    stamp(MID_X - 9, 69, 2, MID_X + 9, 79, 5, m.oakBarrel);
    for (const hu of [MID_X - 6, MID_X - 2, MID_X + 2, MID_X + 6]) {
      stamp(hu, 69, 3, hu, 79, 6, m.copper, MAT_METAL);
    }
    stamp(MID_X - 13, 83, 1, MID_X + 13, 85, 5, m.copperRoof, MAT_METAL);

    // Cantilevered Forged-Iron Barley-Sheaf Tavern Sign beside portal (`u = 118`)
    stamp(118, 50, 4, 118, 52, 16, m.ironDark, MAT_METAL);
    stamp(118, 44, 6, 118, 50, 14, m.oak);
    stamp(117, 45, 7, 119, 49, 13, m.brass, MAT_METAL); // embossed golden barley emblem
    stamp(117, 41, 14, 119, 44, 16, m.amberGlow, MAT_LAMP); // hanging tavern sign lantern

    // Flanking 1F & 2F deep-recessed amber tavern windows (`u = 44, 140`)
    for (const wu of [44, 140]) {
      stampTavernWindow(g, stamp, toWorld, false, wu, 27, 8, 22, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, false, wu, 66, 7, 18, m, panes, isFar);
    }

    // Hanging Ironvein Alehall Banners (`clothParts`) on piers `66` & `118`
    for (const [bu, tint] of [
      [66, 0x9e301f],
      [118, 0xd68938],
    ]) {
      stamp(bu - 3, 86, 2, bu + 3, 87, 5, m.ironDark, MAT_METAL);
      const bp = toWorld(bu, 74, 5);
      clothRaw.push({
        gx: bp[0],
        gy: bp[1],
        gz: bp[2],
        rot: [0, 0, 0],
        size: [9 * VS, 22 * VS],
        tint,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  } else {
    // Rear (-z) facade: flanking 1F & 2F amber windows around the great projecting chimney breast
    for (const wu of [44, 140]) {
      stampTavernWindow(g, stamp, toWorld, false, wu, 27, 8, 22, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, false, wu, 66, 7, 18, m, panes, isFar);
    }
    // 2F rear banners flanking the chimney stack
    for (const bu of [66, 118]) {
      stamp(bu - 3, 86, 2, bu + 3, 87, 5, m.ironDark, MAT_METAL);
      const bp = toWorld(bu, 74, 5);
      clothRaw.push({
        gx: bp[0],
        gy: bp[1],
        gz: bp[2],
        rot: [0, 0, 0],
        size: [8 * VS, 20 * VS],
        tint: 0x9e301f,
        pin: 'top',
        amplitude: 0.055,
      });
    }
  }
}

// Stamp the left (-x) & right (+x) flank facades (`u = PLAN_C..PLAN_D`)
function stampFlankFacade(g, face, plane, m, panes, isFar) {
  const stamp = wallFrame(g, face, plane);
  const sign = face === 'left' ? -1 : 1;
  const toWorld = (u, v, d) => [plane + sign * d, v, u];
  const clearLocal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };

  // Stepped granite plinth socle & belt cornices
  stamp(PLAN_C + 2, 14, -1, PLAN_D - 2, 19, 3, m.plinthMid);
  stamp(PLAN_C + 2, 20, -1, PLAN_D - 2, 21, 4, m.quoin);
  stamp(PLAN_C + 1, 57, 1, PLAN_D - 1, 59, 4, m.quoin);
  stamp(PLAN_C + 1, 60, 1, PLAN_D - 1, 60, 4, m.copper, MAT_METAL);
  stamp(PLAN_C + 1, 91, 1, PLAN_D - 1, 94, 5, m.quoin);
  stamp(PLAN_C + 1, 95, 1, PLAN_D - 1, 95, 5, m.verdigris, MAT_METAL);

  for (const pu of [PLAN_C + 6, MID_Z - 18, MID_Z + 18, PLAN_D - 6]) {
    steppedPier(stamp, { center: pu, base: 18, spring: 58, half: 4, stone: m.quoin, trim: m.plinthDark });
    steppedPier(stamp, { center: pu, base: 58, spring: 92, half: 4, stone: m.wallAccent, trim: m.quoin });
  }
  for (let u = PLAN_C + 10; u <= PLAN_D - 10; u += 6) {
    stamp(u - 1, 55, 2, u + 1, 57, 4, m.pilaster);
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster);
  }

  if (face === 'left') {
    // Walkable Side Cask Unloading Arched Portal (`u = MID_Z`, `v = 18..52`)
    clearLocal(MID_Z - 11, FLOOR_1_Y + 1, -6, MID_Z + 11, 40, 6);
    for (let du = -10; du <= 10; du += 1) {
      const topArc = Math.floor(Math.sqrt(Math.max(0, 11 * 11 - du * du)));
      clearLocal(MID_Z + du, 40, -6, MID_Z + du, 40 + topArc, 6);
    }
    archRing(stamp, {
      center: MID_Z,
      spring: 40,
      radius: 11,
      thickness: 4,
      depth: 6,
      stone: m.quoin,
      joint: m.plinthDark,
      key: m.copper,
    });
    // Flanking 1F & 2F amber windows (`u = 42, 108`) + central 2F hoist loft window (`u = MID_Z`)
    for (const wu of [42, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 27, 6, 20, m, panes, isFar);
      stampTavernWindow(g, stamp, toWorld, true, wu, 66, 6, 18, m, panes, isFar);
    }
    stampTavernWindow(g, stamp, toWorld, true, MID_Z, 66, 7, 18, m, panes, isFar);
  } else {
    // Right (+x) flank: recessed amber brewery windows across all 3 bays (1F & 2F)
    for (const wu of [42, MID_Z, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 66, 6, 18, m, panes, isFar);
    }
    for (const wu of [42, 108]) {
      stampTavernWindow(g, stamp, toWorld, true, wu, 27, 6, 20, m, panes, isFar);
    }
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED GRANITE PLINTH & FRONT APPROACH STEPS (`y = 0..18`)
  // =========================================================================
  fillRegion(g, 12, 0, 14, 172, GRADE, 136, m.plinthDark);
  fillRegion(g, 16, GRADE, 18, 168, FLOOR_1_Y, 132, m.plinthMid);
  // Front ceremonial stone steps ascending from y=14 to y=18
  for (let st = 0; st < 2; st += 1) {
    const sy = GRADE + st * 2;
    const out = 10 - st * 5;
    fillRegion(g, MID_X - 18, sy, PLAN_D, MID_X + 18, sy + 1, PLAN_D + out, m.quoin);
  }

  // =========================================================================
  // 2. TWO-STORY HOLLOW WALKABLE ALEHALL SHELL & MEZZANINE (`y = 18..94`)
  // =========================================================================
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_D, m.wallPrimary);
  // Carve completely unobstructed walkable interior hall (`1F` + double-height central nave)
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // 2F Ringed Oak-Balustrade Mezzanine Gallery (`y = 56..58`, overhanging West, East & South)
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.oak);
  // Open double-height central alehall nave (`x = 52..132`, `z = 38..106`)
  clearRegion(g, 52, FLOOR_2_Y - 2, 38, 132, FLOOR_2_Y + 1, 106);
  // Oak timber mezzanine railing posts & handrail overlooking the central nave
  fillRegion(g, 50, FLOOR_2_Y + 1, 36, 134, FLOOR_2_Y + 7, 108, m.timberDark);
  clearRegion(g, 52, FLOOR_2_Y + 1, 38, 132, FLOOR_2_Y + 8, 106);
  clearRegion(g, 50, FLOOR_2_Y + 1, 36, 134, FLOOR_2_Y + 5, 108);
  // Re-stamp vertical balustrade posts every 8 voxels
  for (let bx = 50; bx <= 134; bx += 8) {
    fillRegion(g, bx, FLOOR_2_Y + 1, 36, bx + 1, FLOOR_2_Y + 7, 37, m.timberDark);
    fillRegion(g, bx, FLOOR_2_Y + 1, 107, bx + 1, FLOOR_2_Y + 7, 108, m.timberDark);
  }
  for (let bz = 36; bz <= 108; bz += 8) {
    fillRegion(g, 50, FLOOR_2_Y + 1, bz, 51, FLOOR_2_Y + 7, bz + 1, m.timberDark);
    fillRegion(g, 133, FLOOR_2_Y + 1, bz, 134, FLOOR_2_Y + 7, bz + 1, m.timberDark);
  }

  // Solid Interior Granite-and-Oak Staircase tucked along Rear-East wall (`x = 144..155`)
  for (let st = 0; st < 20; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 10 + st * 3;
    fillRegion(g, PLAN_B - 18, sy, sz, PLAN_B - 7, sy + 1, sz + 3, m.oak);
  }
  clearRegion(g, PLAN_B - 18, FLOOR_2_Y - 2, PLAN_C + 44, PLAN_B - 7, FLOOR_2_Y + 1, PLAN_C + 74);

  // =========================================================================
  // 3. FOUR-SIDED ARCHITECTURAL RELIEF, WINDOWS & BANNERS
  // =========================================================================
  stampLongFacade(g, 'front', PLAN_D, m, panes, clothRaw, isFar);
  stampLongFacade(g, 'rear', PLAN_C, m, panes, clothRaw, isFar);
  stampFlankFacade(g, 'left', PLAN_A, m, panes, isFar);
  stampFlankFacade(g, 'right', PLAN_B, m, panes, isFar);

  // =========================================================================
  // 4. LEFT-FLANK OAK CASK UNLOADING PORCH & BARREL ROLL-RAMP (`x = 4..22`)
  // =========================================================================
  // Sloped stone-and-timber barrel roll-ramp descending from x=22 to x=6
  for (let rx = 0; rx < 16; rx += 1) {
    const ry = FLOOR_1_Y - Math.floor(rx / 4);
    fillRegion(g, PLAN_A - 1 - rx, GRADE, MID_Z - 12, PLAN_A - 1 - rx, ry, MID_Z + 12, m.quoin);
  }
  // Porch timber corner posts & sloped hammered-copper rain canopy (`y = 50..58`)
  for (const pz of [MID_Z - 14, MID_Z + 14]) {
    fillRegion(g, 6, GRADE, pz - 2, 10, 52, pz + 2, m.timberDark);
    fillRegion(g, 6, 14, pz - 3, 10, 20, pz + 3, m.plinthDark);
  }
  for (let step = 0; step < 16; step += 1) {
    const cy = 58 - Math.floor(step * 0.45);
    fillRegion(g, PLAN_A - 1 - step, cy, MID_Z - 16, PLAN_A - 1 - step, cy + 2, MID_Z + 16, m.copperRoof, MAT_METAL);
  }
  // Copper-hooped oak ale barrels stacked neatly on north & south sides of unloading porch
  stampAleBarrel(g, 13, FLOOR_1_Y + 1, MID_Z - 22, false, m);
  stampAleBarrel(g, 13, FLOOR_1_Y + 1, MID_Z + 22, false, m);

  // =========================================================================
  // 5. RIGHT-FLANK COPPER BREW-KETTLE VAT & CONDENSER ANNEX (`x = 162..178`)
  // =========================================================================
  fillRegion(g, PLAN_B + 1, GRADE, MID_Z - 12, PLAN_B + 14, 24, MID_Z + 12, m.plinthDark);
  // Gleaming hammered-copper cylindrical brew kettle + brass condenser dome + exhaust pipe
  for (let dy = 0; dy <= 24; dy += 1) {
    const r = dy > 16 ? Math.max(3, 8 - (dy - 16)) : 8;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isBand = dy === 6 || dy === 14;
          const x = PLAN_B + 8 + dx;
          const y = 24 + dy;
          const z = MID_Z + dz;
          g.set(x, y, z, isBand ? m.brass(x, y, z) : m.copper(x, y, z), MAT_METAL);
        }
      }
    }
  }
  // Vertical steam condenser riser pipe climbing up the right wall
  fillRegion(g, PLAN_B + 6, 48, MID_Z - 2, PLAN_B + 10, 96, MID_Z + 2, m.copper, MAT_METAL);
  fillRegion(g, PLAN_B + 5, 96, MID_Z - 3, PLAN_B + 11, 99, MID_Z + 3, m.brass, MAT_METAL);

  // =========================================================================
  // 6. HEAVY RIBBED GRANITE BARREL-VAULTED ROOF (`y = 95..140`)
  // =========================================================================
  // Semicircular transverse granite barrel vault spanning Z (`PLAN_C..PLAN_D`) along X (`PLAN_A..PLAN_B`)
  const vaultR = Math.floor((PLAN_D - PLAN_C) * 0.5) + 4; // 57 voxels -> half-height ~44
  for (let dy = 0; dy <= 42; dy += 1) {
    const t = dy / 42;
    const halfZ = Math.max(4, Math.round(vaultR * Math.cos(t * Math.PI * 0.48)));
    const y = PLATE + 1 + dy;
    const z0 = MID_Z - halfZ;
    const z1 = MID_Z + halfZ;
    const isVerdiRidge = dy >= 39;
    for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
      const isRib = (x - PLAN_A) % 24 <= 3 || x <= PLAN_A + 1 || x >= PLAN_B - 1;
      const col = isVerdiRidge ? m.verdigris : isRib ? m.quoin : dy % 4 === 0 ? m.copperAlt : m.copperRoof;
      const mat = isVerdiRidge || isRib ? 1 : MAT_METAL;
      const thick = isRib ? 5 : 3;
      fillRegion(g, x, y, z0, x, y, z0 + thick, col, mat);
      fillRegion(g, x, y, z1 - thick, x, y, z1, col, mat);
      // Gable end tympanum stone infill on left & right ends
      if (x === PLAN_A || x === PLAN_A + 1 || x === PLAN_B - 1 || x === PLAN_B) {
        fillRegion(g, x, y, z0 + thick, x, y, z1 - thick, m.wallPrimary);
      }
    }
  }
  // Verdigris copper ridge cap cresting along vault spine (`y = 137..141`)
  fillRegion(g, PLAN_A - 4, 137, MID_Z - 4, PLAN_B + 4, 140, MID_Z + 4, m.verdigris, MAT_METAL);
  for (let fx = PLAN_A; fx <= PLAN_B; fx += 16) {
    fillRegion(g, fx - 1, 141, MID_Z - 1, fx + 1, 144, MID_Z + 1, m.brass, MAT_METAL);
  }

  // =========================================================================
  // 7. PROJECTING NORTH STONE HEARTH & GENUINE THROUGH-FLUE CHIMNEY (`y = 0..156`)
  // =========================================================================
  // Battered lower fireplace breast (`y = 0..64`, projecting out to `z = 10`)
  fillRegion(g, MID_X - 14, 0, 10, MID_X + 14, 62, PLAN_C + 4, m.quoin);
  // Stepped stone chimney shaft (`y = 63..154`) rising above the barrel-vault ridge
  fillRegion(g, MID_X - 10, 63, 12, MID_X + 10, 152, PLAN_C + 4, m.wallAccent);
  // Stepped bronze-banded chimney crown (`y = 152..156`)
  fillRegion(g, MID_X - 12, 152, 10, MID_X + 12, 155, PLAN_C + 6, m.quoin);
  for (const cy of [82, 106, 130, 148]) {
    fillRegion(g, MID_X - 11, cy, 11, MID_X + 11, cy + 1, PLAN_C + 5, m.ironDark, MAT_METAL);
  }
  // Interior 1F Arched Fireplace Firebox opening into the alehall (`z = 18..28`, `y = 19..38`)
  clearRegion(g, MID_X - 8, FLOOR_1_Y + 1, 16, MID_X + 8, 36, PLAN_C + 6);
  // Glowing hearth embers on the stone firebox grate
  fillRegion(g, MID_X - 6, FLOOR_1_Y + 1, 17, MID_X + 6, FLOOR_1_Y + 4, 22, m.hearthGlow, MAT_LAMP);
  // GENUINE CONTINUOUS HOLLOW SMOKE FLUE from firebox straight out top chimney crown (`y = 24..156`)
  clearRegion(g, MID_X - 4, 24, 15, MID_X + 4, 156, 21);

  // Required inspection hook for facadeSurvey verification
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 8. COORDINATE CONVERSION & FINALIZE WITH INTERIOR / GLASS / CLOTH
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
        tint: p.tint ?? 0xffd28a,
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
        phase: +(idx * 0.85).toFixed(2),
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1353,"y":0,"z":0.1172},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1353,"y":0,"z":-0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1353,"y":0,"z":0.1172},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1353,"y":0,"z":1.1297},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":0.3797},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":1.1297},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.0594},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.7594},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.0594},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1353,0,-0.6328],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1353,0,0.3797]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.7594],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,10.55,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1766,"z":0,"hx":1.9322,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.8478,"z":0,"hx":2.2609,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
