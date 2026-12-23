/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_beast_hunt_monument.js
 * Session 4 LA10 Batch A Seat 2 Dedicated Mastercraft Architecture Module:
 * `c9_cap_fg_beast_hunt_monument` (Northpass Apex Hunt Stele Cloister / 猎兽纪念碑)
 *
 * Frostgate Northpass Monument Pavilion:
 *  1. Grounded Stepped Octagonal-Cruciform Basalt Plinth (`minY = -0.875m`) with four cardinal
 *     ceremonial stone staircases ascending into an open walkthrough memorial cloister.
 *  2. Four-Sided Deep Architectural Relief: triumphal pointed/semicircular arches (`archRing`),
 *     stepped corner bastion piers (`steppedPier`), recessed bronze inscription niches, carved
 *     stone megafauna skull medallions, crossed forged-iron hunting spears, and upper lancet
 *     wind-lantern arcades on all four cardinal facades (`front`, `rear`, `left`, `right`).
 *  3. Walkable Ground Memorial Hall & Upper Trophy Gallery Ring encircling the central dark-iron
 *     expedition stele, complete with corner stairways and memorial offering alcoves.
 *  4. Openwork Snow-Laden Slate & Iron-Ribbed Pavilion Canopy crowned by a colossal sculpted
 *     ivory megafauna skull with sweeping twin horns, crossed giant spears, and eternal braziers.
 *  5. Live `clothParts` (8 Ironthorn crimson-silver hunt banners) and `glassPanes` (8 windproof
 *     glazed eternal lantern housings).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials: ashlar/stone (plinth, wall, quoin, pilaster), plaster/snow (snow, ivory), tile (roof), timber (timberDark), forged_metal/iron/brass (ironDark, ironMid, bronze, bronzeBright), emissive_rune (brazierGlow, lanternGlow)
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_beast_hunt_monument';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid grounded plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 168;
const DIM_Y = 176;
const DIM_Z = 168;

const PLAN_A = 24;
const PLAN_B = 144;
const PLAN_C = 24;
const PLAN_D = 144;
const MID = 84;
const PLATE = 94;
const FLOOR_1_Y = 22; // 0.5m raised ceremonial podium deck
const FLOOR_2_Y = 64; // upper trophy gallery ring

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
  id: entryId,
  name: '猎兽纪念碑',
  nameEn: 'Northpass Apex Hunt Stele Cloister',
  capitalKey: 'frostgate',
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 52 / 16,
});

const FLOOR1_M = +((FLOOR_1_Y - GRADE) * VS).toFixed(4);
const FLOOR2_M = +((FLOOR_2_Y - GRADE) * VS).toFixed(4);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([FLOOR1_M, FLOOR2_M]),
  rooms: Object.freeze([
    'northpass_cruciform_cloister_walk',
    'central_apex_stele_memorial_hall',
    'frostgate_hunter_inscription_alcoves',
    'upper_bone_trophy_gallery_ring',
  ]),
  doorClearanceMeters: Object.freeze({ width: 32 / 16, height: 52 / 16 }),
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

function makeMaterials() {
  return {
    plinthDark: paint('ashlar', 0x2d3540),
    plinthMid: paint('ashlar', 0x3c4654),
    wallPrimary: paint('ashlar', 0x525e6e),
    wallAccent: paint('ashlar', 0x667487),
    quoin: paint('ashlar', 0x79889c),
    pilaster: paint('ashlar', 0x8b9aaf),
    snow: paint('plaster', 0xeaf2f8),
    snowShade: paint('plaster', 0xc4d6e6),
    roofMain: paint('tile', 0x2c3847),
    roofAlt: paint('tile', 0x39485b),
    timberDark: paint('timber', 0x3b2b22),
    ironDark: paint('metal', 0x282d34),
    ironMid: paint('metal', 0x525b68),
    bronze: paint('metal', 0x9a7538),
    bronzeBright: paint('metal', 0xc99c46),
    ivory: paint('plaster', 0xe6dec8),
    ivoryShade: paint('plaster', 0xc7bda5),
    brazierGlow: paint('glaze', 0xff7a2e),
    lanternGlow: paint('glaze', 0xffb85c),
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

function stampTube(g, p0, p1, r0, r1, colFn, mat = 1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let oy = -ri; oy <= ri; oy += 1) {
      const y = Math.round(cy + oy);
      if (y < 0 || y >= g.dimY) continue;
      for (let oz = -ri; oz <= ri; oz += 1) {
        const z = Math.round(cz + oz);
        if (z < 0 || z >= g.dimZ) continue;
        for (let ox = -ri; ox <= ri; ox += 1) {
          const x = Math.round(cx + ox);
          if (x < 0 || x >= g.dimX) continue;
          if (ox * ox + oy * oy + oz * oz <= r2) {
            g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
          }
        }
      }
    }
  }
}

function stampBrazier(g, cx, baseY, cz, m, isFar) {
  // Stepped basalt & bronze brazier pedestal
  fillRegion(g, cx - 5, baseY, cz - 5, cx + 5, baseY + 3, cz + 5, m.plinthDark);
  fillRegion(g, cx - 4, baseY + 4, cz - 4, cx + 4, baseY + 12, cz + 4, m.wallAccent);
  fillRegion(g, cx - 5, baseY + 13, cz - 5, cx + 5, baseY + 14, cz + 5, m.quoin);
  // Flared forged-bronze fire bowl
  fillRegion(g, cx - 4, baseY + 15, cz - 4, cx + 4, baseY + 17, cz + 4, m.bronze, MAT_METAL);
  fillRegion(g, cx - 6, baseY + 18, cz - 6, cx + 6, baseY + 20, cz + 6, m.ironDark, MAT_METAL);
  clearRegion(g, cx - 4, baseY + 18, cz - 4, cx + 4, baseY + 20, cz + 4);
  if (!isFar) {
    for (const s of [-1, 1]) {
      fillRegion(g, cx + s * 6, baseY + 19, cz - 1, cx + s * 6, baseY + 22, cz + 1, m.bronzeBright, MAT_METAL);
      fillRegion(g, cx - 1, baseY + 19, cz + s * 6, cx + 1, baseY + 22, cz + s * 6, m.bronzeBright, MAT_METAL);
    }
  }
  // Eternal glowing hearth embers
  fillRegion(g, cx - 3, baseY + 18, cz - 3, cx + 3, baseY + 21, cz + 3, m.brazierGlow, MAT_LAMP);
  fillRegion(g, cx - 2, baseY + 22, cz - 2, cx + 2, baseY + 23, cz + 2, m.lanternGlow, MAT_LAMP);
}

// Stamp a cardinal facade using local wallFrame (u along wall, v height, d outward)
function stampCardinalFacade(g, face, plane, m, panes, clothRaw, isFar) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  // 1. Deep stepped plinth molding & frost drip-course along facade base (`v = 14..24`)
  stamp(PLAN_A + 4, 14, -1, PLAN_B - 4, 21, 3, m.plinthMid);
  stamp(PLAN_A + 4, 21, -1, PLAN_B - 4, 23, 4, m.quoin);
  stamp(PLAN_A + 4, 24, 1, PLAN_B - 4, 24, 3, m.snow);

  // 2. Corner bastion piers & inner triumphal arch piers (`steppedPier`)
  for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
    steppedPier(stamp, { center: pu, base: 22, spring: 64, half: 5, stone: m.quoin, trim: m.pilaster });
    steppedPier(stamp, { center: pu, base: 64, spring: 92, half: 4, stone: m.wallAccent, trim: m.snow });
  }
  for (const pu of [MID - 20, MID + 20]) {
    steppedPier(stamp, { center: pu, base: 22, spring: 54, half: 3, stone: m.wallAccent, trim: m.pilaster });
    steppedPier(stamp, { center: pu, base: 64, spring: 90, half: 3, stone: m.quoin, trim: m.pilaster });
  }

  // 3. Central walkthrough triumphal arch portal (`u = MID-16..MID+16`, `v = 22..72`)
  const clearPortal = (u0, v0, d0, u1, v1, d1) => {
    const a = toWorld(u0, v0, d0);
    const b = toWorld(u1, v1, d1);
    clearRegion(g, a[0], a[1], a[2], b[0], b[1], b[2]);
  };
  clearPortal(MID - 16, 22, -6, MID + 16, 56, 6);
  for (let du = -15; du <= 15; du += 1) {
    const topArc = Math.floor(Math.sqrt(Math.max(0, 16 * 16 - du * du)));
    clearPortal(MID + du, 56, -6, MID + du, 56 + topArc, 6);
  }
  archRing(stamp, {
    center: MID,
    spring: 56,
    radius: 16,
    thickness: 5,
    depth: 6,
    stone: m.quoin,
    joint: m.plinthDark,
    key: m.snow,
  });

  // Sculpted keystone beast-crest shield & bronze plaque crowning the central arch (`v = 74..88`)
  stamp(MID - 7, 75, 1, MID + 7, 87, 3, m.plinthMid);
  stamp(MID - 5, 77, 2, MID + 5, 85, 4, m.bronze, MAT_METAL);
  // Relief carved beast skull & sweeping mini-horns above portal
  stamp(MID - 3, 79, 3, MID + 3, 84, 6, m.ivory);
  stamp(MID - 2, 77, 3, MID + 2, 79, 5, m.ivoryShade);
  for (const s of [-1, 1]) {
    stamp(MID + s * 4, 83, 3, MID + s * 8, 85, 5, m.ivory);
    stamp(MID + s * 7, 85, 3, MID + s * 10, 89, 5, m.ivory);
    if (!isFar) {
      stamp(MID + s * 2, 81, 6, MID + s * 2, 82, 6, m.ironDark, MAT_METAL); // eye sockets
    }
  }

  // 4. Flanking Ground-Level Recessed Inscription Niches + Crossed Iron Hunting Spears (`u = 46, 122`)
  for (const nu of [46, 122]) {
    // Stepped stone frame projecting outward +3, niche carved inward -3
    stamp(nu - 11, 25, 1, nu + 11, 59, 3, m.quoin);
    clearPortal(nu - 8, 28, -2, nu + 8, 55, 3);
    // Recessed bronze memorial stele plaque inside niche
    stamp(nu - 6, 30, -2, nu + 6, 52, -1, m.bronze, MAT_METAL);
    if (!isFar) {
      // Horizontal engraved bronze inscription bands
      for (let vy = 33; vy <= 49; vy += 4) {
        stamp(nu - 4, vy, -1, nu + 4, vy, 0, m.bronzeBright, MAT_METAL);
      }
    }
    // Crossed forged-iron hunting spears in front of niche (`d = 1..3`)
    for (let k = -9; k <= 9; k += 1) {
      const sy = 41 + Math.round(k * 1.15);
      stamp(nu + k, sy, 1, nu + k, sy + 1, 2, m.ironDark, MAT_METAL);
      stamp(nu - k, sy, 1, nu - k, sy + 1, 2, m.ironDark, MAT_METAL);
    }
    // Spearheads & central bronze boss
    stamp(nu - 2, 40, 2, nu + 2, 43, 4, m.bronzeBright, MAT_METAL);
    for (const s of [-1, 1]) {
      stamp(nu + s * 9, 51, 1, nu + s * 10, 55, 3, m.ironMid, MAT_METAL);
    }
    // Projecting stone hood & snow cap above niche
    stamp(nu - 12, 58, 1, nu + 12, 60, 4, m.pilaster);
    stamp(nu - 12, 61, 1, nu + 12, 61, 4, m.snow);
  }

  // 5. Continuous Sculpted Mid-Belt Cornice & Fang-Corbel Frieze (`v = 62..67`)
  stamp(PLAN_A + 2, 62, 1, PLAN_B - 2, 64, 4, m.pilaster);
  stamp(PLAN_A + 2, 65, 1, PLAN_B - 2, 65, 4, m.snow);
  for (let u = PLAN_A + 10; u <= PLAN_B - 10; u += 6) {
    stamp(u - 1, 60, 2, u + 1, 62, 4, m.quoin);
  }

  // 6. Upper Trophy Gallery Lancet Wind-Lantern Windows (`v = 68..86`, `u = 46, 122`) + `glassPanes`
  for (const wu of [46, 122]) {
    stamp(wu - 9, 67, 1, wu + 9, 88, 3, m.quoin);
    clearPortal(wu - 6, 70, -5, wu + 6, 85, 3);
    // Stone mullion & iron grille inside lancet
    if (!isFar) {
      stamp(wu, 70, -1, wu, 85, 0, m.ironDark, MAT_METAL);
      stamp(wu - 6, 77, -1, wu + 6, 77, 0, m.ironDark, MAT_METAL);
    }
    // Warm eternal lantern core tucked inside gallery embrasure
    stamp(wu - 2, 72, -3, wu + 2, 75, -2, m.lanternGlow, MAT_LAMP);
    // Projecting drip hood
    stamp(wu - 10, 87, 1, wu + 10, 89, 4, m.pilaster);
    stamp(wu - 10, 90, 1, wu + 10, 90, 4, m.snow);

    // Real windproof stained glass pane closing the lantern embrasure
    const gp = toWorld(wu, 77.5, 0);
    panes.push({
      gx: gp[0],
      gy: gp[1],
      gz: gp[2],
      rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
      size: [12 * VS, 15 * VS],
      tint: 0xd8ecf8,
    });
  }

  // 7. Upper Eave Machicolation Corbels & Parapet Cornice (`v = 89..95`)
  stamp(PLAN_A + 1, 91, 1, PLAN_B - 1, 94, 5, m.quoin);
  stamp(PLAN_A + 1, 95, 1, PLAN_B - 1, 95, 5, m.snow);
  for (let u = PLAN_A + 6; u <= PLAN_B - 6; u += 6) {
    stamp(u - 1, 88, 2, u + 1, 91, 5, m.pilaster);
  }

  // 8. Hanging Crimson-Silver Ironthorn Memorial Banners (`clothParts`) flanking portal
  for (const [bu, tint] of [
    [MID - 20, 0x7d2528],
    [MID + 20, 0x7d2528],
  ]) {
    // Forged-iron banner bracket rod
    stamp(bu - 3, 60, 2, bu + 3, 61, 5, m.ironDark, MAT_METAL);
    const bp = toWorld(bu, 46, 5);
    clothRaw.push({
      gx: bp[0],
      gy: bp[1],
      gz: bp[2],
      rot: side ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
      size: [9 * VS, 24 * VS],
      tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID GROUNDED OCTAGONAL-CRUCIFORM BASALT PLINTH (`y = 0..22`)
  // =========================================================================
  // Deep foundation core (`y = 0..14`, grounded to `minY = -0.875m`)
  fillRegion(g, 12, 0, 12, 156, GRADE, 156, m.plinthDark);
  // Chamfer outer plinth corners cleanly into an octagonal terrace
  for (let y = 0; y <= FLOOR_1_Y; y += 1) {
    for (let c = 0; c < 14; c += 1) {
      const span = 14 - c;
      clearRegion(g, 12, y, 12 + c, 12 + span - 1, y, 12 + c);
      clearRegion(g, 156 - span + 1, y, 12 + c, 156, y, 12 + c);
      clearRegion(g, 12, y, 156 - c, 12 + span - 1, y, 156 - c);
      clearRegion(g, 156 - span + 1, y, 156 - c, 156, y, 156 - c);
    }
  }
  // Stepped podium deck (`y = 14..22`) with perimeter snow-dusted kerb
  fillRegion(g, 18, GRADE, 18, 150, FLOOR_1_Y - 1, 150, m.plinthMid);
  fillRegion(g, PLAN_A, FLOOR_1_Y - 1, PLAN_C, PLAN_B, FLOOR_1_Y, PLAN_D, m.wallPrimary);
  // Stepped stone staircases on all 4 cardinal sides ascending from y=14 to y=22
  for (let step = 0; step < 4; step += 1) {
    const sy = GRADE + step * 2;
    const out = 12 - step * 3;
    // Front (+z) & Rear (-z) stairs
    fillRegion(g, MID - 18, sy, PLAN_D, MID + 18, sy + 1, PLAN_D + out, m.quoin);
    fillRegion(g, MID - 18, sy, PLAN_C - out, MID + 18, sy + 1, PLAN_C, m.quoin);
    // Right (+x) & Left (-x) stairs
    fillRegion(g, PLAN_B, sy, MID - 18, PLAN_B + out, sy + 1, MID + 18, m.quoin);
    fillRegion(g, PLAN_A - out, sy, MID - 18, PLAN_A, sy + 1, MID + 18, m.quoin);
  }
  // Low stone stair cheek-walls flanking all 4 stairways
  for (const s of [-1, 1]) {
    fillRegion(g, MID + s * 19, GRADE, PLAN_D, MID + s * 22, FLOOR_1_Y + 4, PLAN_D + 12, m.plinthDark);
    fillRegion(g, MID + s * 19, GRADE, PLAN_C - 12, MID + s * 22, FLOOR_1_Y + 4, PLAN_C, m.plinthDark);
    fillRegion(g, PLAN_B, GRADE, MID + s * 19, PLAN_B + 12, FLOOR_1_Y + 4, MID + s * 22, m.plinthDark);
    fillRegion(g, PLAN_A - 12, GRADE, MID + s * 19, PLAN_A, FLOOR_1_Y + 4, MID + s * 22, m.plinthDark);
  }

  // =========================================================================
  // 2. MAIN CLOISTER SHELL & WALKABLE INTERIOR HALL (`y = 22..94`)
  // =========================================================================
  // Outer stone enclosure walls (thickness = 6 voxels = 0.375m)
  fillRegion(g, PLAN_A, FLOOR_1_Y, PLAN_C, PLAN_B, PLATE, PLAN_D, m.wallPrimary);
  // Carve completely hollow walkable interior memorial hall & upper gallery
  clearRegion(g, PLAN_A + 6, FLOOR_1_Y + 1, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Upper 2F Ringed Trophy Gallery Slab (`y = 62..64`) with open central stele atrium
  fillRegion(g, PLAN_A + 6, FLOOR_2_Y - 2, PLAN_C + 6, PLAN_B - 6, FLOOR_2_Y, PLAN_D - 6, m.plinthMid);
  clearRegion(g, MID - 26, FLOOR_2_Y - 2, MID - 26, MID + 26, FLOOR_2_Y + 1, MID + 26);
  // Stone parapet balustrade overlooking central stele shaft
  fillRegion(g, MID - 28, FLOOR_2_Y + 1, MID - 28, MID + 28, FLOOR_2_Y + 8, MID + 28, m.quoin);
  clearRegion(g, MID - 26, FLOOR_2_Y + 1, MID - 26, MID + 26, FLOOR_2_Y + 9, MID + 26);

  // Interior corner stone stairways in NW & NE bays connecting 1F cloister to 2F gallery
  for (let st = 0; st < 21; st += 1) {
    const sy = FLOOR_1_Y + 1 + st * 2;
    const sz = PLAN_C + 10 + st * 2;
    fillRegion(g, PLAN_A + 8, sy, sz, PLAN_A + 18, sy + 1, sz + 2, m.quoin);
    fillRegion(g, PLAN_B - 18, sy, sz, PLAN_B - 8, sy + 1, sz + 2, m.quoin);
  }
  // Open stairwell landing holes in 2F slab
  clearRegion(g, PLAN_A + 8, FLOOR_2_Y - 2, PLAN_C + 34, PLAN_A + 18, FLOOR_2_Y + 1, PLAN_C + 54);
  clearRegion(g, PLAN_B - 18, FLOOR_2_Y - 2, PLAN_C + 34, PLAN_B - 8, FLOOR_2_Y + 1, PLAN_C + 54);

  // Interior stone offering pedestals & bronze horn racks in SW & SE corner alcoves
  if (!isFar) {
    for (const ax of [PLAN_A + 16, PLAN_B - 16]) {
      fillRegion(g, ax - 5, FLOOR_1_Y + 1, PLAN_D - 20, ax + 5, FLOOR_1_Y + 10, PLAN_D - 10, m.plinthDark);
      fillRegion(g, ax - 4, FLOOR_1_Y + 11, PLAN_D - 19, ax + 4, FLOOR_1_Y + 12, PLAN_D - 11, m.bronze, MAT_METAL);
      fillRegion(g, ax - 1, FLOOR_1_Y + 13, PLAN_D - 16, ax + 1, FLOOR_1_Y + 15, PLAN_D - 14, m.lanternGlow, MAT_LAMP);
    }
  }

  // =========================================================================
  // 3. CENTRAL OBSIDIAN-IRON APEX EXPEDITION STELE (`x=MID, z=MID`)
  // =========================================================================
  // Stepped central memorial altar base
  fillRegion(g, MID - 16, FLOOR_1_Y + 1, MID - 16, MID + 16, FLOOR_1_Y + 6, MID + 16, m.plinthDark);
  fillRegion(g, MID - 12, FLOOR_1_Y + 7, MID - 12, MID + 12, FLOOR_1_Y + 12, MID + 12, m.quoin);
  // Towering tapered dark-iron stele obelisk rising through the 2F atrium into the canopy
  fillRegion(g, MID - 8, FLOOR_1_Y + 13, MID - 8, MID + 8, 74, MID + 8, m.ironDark, MAT_METAL);
  fillRegion(g, MID - 6, 75, MID - 6, MID + 6, 108, MID + 6, m.ironDark, MAT_METAL);
  // Bronze inscribed bands & glowing commemorative rune slits on all 4 stele faces
  for (const ry of [40, 56, 72, 88]) {
    fillRegion(g, MID - 9, ry, MID - 9, MID + 9, ry + 2, MID + 9, m.bronze, MAT_METAL);
  }
  fillRegion(g, MID - 1, 44, MID - 7, MID + 1, 100, MID + 7, m.lanternGlow, MAT_LAMP);
  fillRegion(g, MID - 7, 44, MID - 1, MID + 7, 100, MID + 1, m.lanternGlow, MAT_LAMP);

  // =========================================================================
  // 4. FOUR-SIDED ARCHITECTURAL RELIEF, ARCHES, NICHES & BANNERS
  // =========================================================================
  stampCardinalFacade(g, 'front', PLAN_D, m, panes, clothRaw, isFar);
  stampCardinalFacade(g, 'rear', PLAN_C, m, panes, clothRaw, isFar);
  stampCardinalFacade(g, 'left', PLAN_A, m, panes, clothRaw, isFar);
  stampCardinalFacade(g, 'right', PLAN_B, m, panes, clothRaw, isFar);

  // =========================================================================
  // 5. FOUR CORNER BRONZE BRAZIERS (GROUND TERRACE + UPPER PARAPET)
  // =========================================================================
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Ground outer terrace braziers
      stampBrazier(g, MID + sx * 52, GRADE, MID + sz * 52, m, isFar);
      // Upper parapet watch-braziers crowning the 4 bastion piers
      stampBrazier(g, MID + sx * 54, PLATE + 1, MID + sz * 54, m, isFar);
    }
  }

  // =========================================================================
  // 6. OPENWORK SNOW-LADEN SLATE & IRON-RIBBED PAVILION CANOPY (`y = 95..140`)
  // =========================================================================
  // Stepped four-sided pitched slate roof with openwork central lantern clerestory
  for (let tier = 0; tier < 36; tier += 1) {
    const ry = PLATE + 1 + tier;
    const inset = Math.floor(tier * 1.15);
    const x0 = PLAN_A - 4 + inset;
    const x1 = PLAN_B + 4 - inset;
    const z0 = PLAN_C - 4 + inset;
    const z1 = PLAN_D + 4 - inset;
    if (x1 - x0 < 22) break;
    const isSnowBand = tier % 7 === 0 || tier === 35;
    const col = isSnowBand ? m.snow : tier % 3 === 0 ? m.roofAlt : m.roofMain;
    // Outer roof shell perimeter (thickness 4 voxels)
    fillRegion(g, x0, ry, z0, x1, ry, z0 + 3, col);
    fillRegion(g, x0, ry, z1 - 3, x1, ry, z1, col);
    fillRegion(g, x0, ry, z0, x0 + 3, ry, z1, col);
    fillRegion(g, x1 - 3, ry, z0, x1, ry, z1, col);
    // Forged-iron diagonal hip ribs at the 4 corners
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      fillRegion(g, cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, m.ironDark, MAT_METAL);
    }
  }

  // Four cardinal stone gable pediments piercing the lower canopy eaves (`y = 95..118`)
  for (let h = 0; h < 20; h += 1) {
    const gw = 20 - h;
    const gy = PLATE + 1 + h;
    const col = h >= 18 ? m.snow : m.quoin;
    fillRegion(g, MID - gw, gy, PLAN_D + 1, MID + gw, gy, PLAN_D + 4, col);
    fillRegion(g, MID - gw, gy, PLAN_C - 4, MID + gw, gy, PLAN_C - 1, col);
    fillRegion(g, PLAN_B + 1, gy, MID - gw, PLAN_B + 4, gy, MID + gw, col);
    fillRegion(g, PLAN_A - 4, gy, MID - gw, PLAN_A - 1, gy, MID + gw, col);
  }
  // Open circular stone oculus rings inside each pediment
  clearRegion(g, MID - 6, PLATE + 5, PLAN_D, MID + 6, PLATE + 13, PLAN_D + 5);
  clearRegion(g, MID - 6, PLATE + 5, PLAN_C - 5, MID + 6, PLATE + 13, PLAN_C);
  clearRegion(g, PLAN_B, PLATE + 5, MID - 6, PLAN_B + 5, PLATE + 13, MID + 6);
  clearRegion(g, PLAN_A - 5, PLATE + 5, MID - 6, PLAN_A, PLATE + 13, MID + 6);

  // Openwork stone lantern cupola & bronze finial collar (`y = 128..146`)
  fillRegion(g, MID - 14, 128, MID - 14, MID + 14, 132, MID + 14, m.quoin);
  fillRegion(g, MID - 14, 133, MID - 14, MID + 14, 133, MID + 14, m.snow);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillRegion(g, MID + sx * 10 - 2, 133, MID + sz * 10 - 2, MID + sx * 10 + 2, 145, MID + sz * 10 + 2, m.pilaster);
    }
  }
  fillRegion(g, MID - 12, 145, MID - 12, MID + 12, 148, MID + 12, m.bronze, MAT_METAL);
  // Central eternal summit flame glowing inside the openwork cupola
  fillRegion(g, MID - 4, 134, MID - 4, MID + 4, 143, MID + 4, m.brazierGlow, MAT_LAMP);

  // =========================================================================
  // 7. MONUMENTAL IVORY MEGAFAUNA SKULL & CROSSED BRONZE SPEARS (`y = 144..174`)
  // =========================================================================
  // Sculpted apex beast cranium facing south (+z) crowning the cupola
  fillRegion(g, MID - 9, 148, MID - 8, MID + 9, 159, MID + 10, m.ivory);
  fillRegion(g, MID - 6, 148, MID + 10, MID + 6, 155, MID + 18, m.ivoryShade); // snout bridge
  // Deep carved eye sockets & nasal cavity
  clearRegion(g, MID - 8, 152, MID + 4, MID - 4, 156, MID + 10);
  clearRegion(g, MID + 4, 152, MID + 4, MID + 8, 156, MID + 10);
  clearRegion(g, MID - 2, 149, MID + 15, MID + 2, 153, MID + 19);
  // Glowing frost-amber beacon embers deep inside skull sockets
  fillRegion(g, MID - 7, 153, MID + 3, MID - 5, 155, MID + 5, m.lanternGlow, MAT_LAMP);
  fillRegion(g, MID + 5, 153, MID + 3, MID + 7, 155, MID + 5, m.lanternGlow, MAT_LAMP);

  // Sweeping twin curved ivory megafauna trophy horns arching skyward (`y = 154..173`)
  for (const s of [-1, 1]) {
    stampTube(g, [MID + s * 8, 156, MID], [MID + s * 22, 161, MID + 2], 3.4, 2.5, m.ivory);
    stampTube(g, [MID + s * 22, 161, MID + 2], [MID + s * 30, 171, MID + 8], 2.5, 1.3, m.ivoryShade);
    if (!isFar) {
      // Secondary brow tine
      stampTube(g, [MID + s * 18, 160, MID + 2], [MID + s * 21, 168, MID - 2], 1.6, 0.9, m.ivory);
    }
  }

  // Twin crossed giant bronze-and-iron hunting spears piercing diagonally behind the skull
  for (const s of [-1, 1]) {
    stampTube(g, [MID - s * 24, 132, MID - 6], [MID + s * 24, 170, MID - 6], 1.4, 1.4, m.ironDark, MAT_METAL);
    // Flared bronze spearblade tip
    stampTube(g, [MID + s * 22, 168, MID - 6], [MID + s * 28, 173, MID - 6], 2.4, 0.8, m.bronzeBright, MAT_METAL);
  }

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
        tint: p.tint ?? 0xd8ecf8,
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
        phase: +(idx * 0.79).toFixed(2),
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8156,"y":0.9,"z":0.1562},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8156,"y":0.9,"z":-0.5438},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8156,"y":0.9,"z":0.1562},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9516,"y":0,"z":-0.1156},"yaw":3.1416},"contactLocal":{"position":{"x":0.9516,"y":0,"z":-0.8156},"yaw":3.1416},"exitLocal":{"position":{"x":0.9516,"y":0,"z":-0.1156},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3813]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8156,0.9,-0.5438]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9516,0,-0.8156],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,11.675,9.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.7576,0,0],[1.0243,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.653,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8308,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":3.4438,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":3.4438,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.1709,0,0],[0.611,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9285,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5553,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
