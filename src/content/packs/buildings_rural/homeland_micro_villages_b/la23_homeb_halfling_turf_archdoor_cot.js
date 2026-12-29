/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_halfling_turf_archdoor_cot.js
 * LA23 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_halfling_turf_archdoor_cot` (Halfling Turf-Roof Archdoor Cot / 半身人草皮圆拱门丘居)
 *
 * Signature Pastoral Hillside Turf-Mound Cottage Architecture:
 *  1. Grounded Mossy-Cobblestone Plinth & Hillside Garden Terrace: 16-cell (-1.00m) solid stone
 *     foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), front cobblestone entry steps, low timber picket garden fence,
 *     blossoming flowerboxes, pumpkins, and stepped grassy side embankments.
 *  2. Iconic Pine-Green Round-Arch Oak Door & Circular Multipane Windows: deep circular front
 *     archway with swung-inward painted pine-green round oak door leaf, central forged brass door
 *     ring, flanking circular multipane lattice windows (`glassPanes`) with pine-green shutters,
 *     and pastoral green-and-cream fabric porch awnings & garden drapes (`clothParts`).
 *  3. Lush Meadow-Turf Vaulted Hill Roof: sweeping 2-voxel stepped green-turf canopy dotted with
 *     meadow daisies and wild blossoms, dark-oak eave brackets, and a warm red-brick hearth chimney
 *     with stepped crown rising above the grassy crest.
 *  4. True Vertical Hearth Flue & Walkable Cozy Interior: interior red-brick fireplace with
 *     glowing embers and a continuous unobstructed vertical flue straight through the turf roof
 *     out the chimney crown; walkable oak-floored living room with round tea table, ceramic tea
 *     service, hearth chairs, and an arched pantry larder stocked with jam jars and barrels.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, thatch, forged_metal via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_halfling_turf_archdoor_cot';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid cobblestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 152;
const DIM_Z = 168;

const PLAN_A = 38;
const PLAN_B = 178;
const PLAN_C = 36;
const PLAN_D = 124;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR1_Y = 20; // +0.25m warm oak-plank cottage floor
const PLATE_Y = 74; // +3.625m turf-meadow roof eave plate
const CROWN_Y = 112; // +6.00m grassy dome ridge crest
const CHIMNEY_TOP_Y = 138; // +7.625m crooked red-brick chimney crown

// Halfling River-Vale pastoral palette (grounded in homelandVillagesBSpecs.js)
const PAL = Object.freeze({
  plinthA: 0x635f56,
  plinthB: 0x4f4b44,
  mossPlinth: 0x557544,
  quoin: 0x8f897d,
  wallPrimary: 0xebe3cf,
  wallSecondary: 0xcfc5ae,
  timber: 0x66472d,
  timberLight: 0x855e3d,
  floorA: 0xc4a276,
  floorB: 0x9e7e56,
  threshold: 0x787368,
  doorGreen: 0x3f704d,
  awningA: 0x497d52,
  awningB: 0xf2ebd9,
  turfMain: 0x4c7d3b,
  turfAlt: 0x5e944a,
  turfDark: 0x3b692b,
  earthRidge: 0x736148,
  brickA: 0xa64e3d,
  brickB: 0x8c3f31,
  brass: 0xd9a841,
  iron: 0x36332e,
  windowGlow: 0xf2ca78,
  lanternGlow: 0xffc954,
  pumpkin: 0xe68a35,
  blossom: 0xf06e85,
  daisyWhite: 0xf7f4e8,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  ownerNum: 754,
  name: '坡顶圆门屋',
  nameEn: 'Halfling Turf-Roof Archdoor Cot',
  homelandGroup: 'halfling_rivervale',
  roofStyle: 'turf_meadow',
  stories: 1,
  doorClearWidthM: 1.75,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  crown: CROWN_Y,
  voxelSize: VS,
});

export const interiorMeta = Object.freeze({
  stories: 1,
  storyHeightsMeters: Object.freeze([3.25]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 5),
    maxX: toGridLocalX(PLAN_B - 5),
    minZ: toGridLocalZ(PLAN_C + 5),
    maxZ: toGridLocalZ(PLAN_D - 5),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cozy_hearth_living_room',
      name: '温馨暖炉起居厅',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(74),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'round_arch_pine_green_entry',
        'brick_hearth_with_true_vertical_flue',
        'round_oak_dining_tea_table',
        'ceramic_tea_service_and_benches',
      ]),
    }),
    Object.freeze({
      id: 'pantry_and_tea_larder',
      name: '茶点果酱储藏室',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(73),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'arched_pantry_entry',
        'timber_jam_and_bread_shelves',
        'cider_and_spice_barrels',
      ]),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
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

const PAINT_COBBLE = paint('ashlar', PAL.plinthA);
const PAINT_PLASTER = paint('plaster', PAL.wallPrimary);

function cobbleTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 23 + block * 17) & 7;
  if (h === 0) return PAL.mossPlinth;
  return PAINT_COBBLE(x, y, z);
}

function plasterTone(x, y, z) {
  return PAINT_PLASTER(x, y, z);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationAndGardenTerrace(g) {
  // 1. Deep cobblestone & mossy-earth foundation skirt (y = 0 .. GRADE)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 12; z <= PLAN_D + 22; z += 1) {
      for (let x = PLAN_A - 12; x <= PLAN_B + 12; x += 1) {
        g.set(x, y, z, cobbleTone(x, y, z));
      }
    }
  }
  // Raised cottage podium & warm oak-plank interior floor (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 4; z <= PLAN_D + 8; z += 1) {
      for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
        const isInterior = x >= PLAN_A + 4 && x <= PLAN_B - 4 && z >= PLAN_C + 4 && z <= PLAN_D - 4;
        const plank = Math.floor(z / 4) % 2 === 0 ? PAL.floorA : PAL.floorB;
        g.set(x, y, z, y === FLOOR1_Y && isInterior ? plank : cobbleTone(x, y, z));
      }
    }
  }

  // 2. Stepped grassy hillside earth embankments cradling West (-X), East (+X), and Rear (-Z) flanks
  for (let s = 0; s < 3; s += 1) {
    const sy1 = GRADE + 8 - s * 2;
    const out = 4 + s * 3;
    box(g, PLAN_A - out - 2, PLAN_A - out, GRADE + 1, sy1, PLAN_C - 4, PLAN_D + 2, s === 0 ? PAL.turfMain : PAL.turfAlt);
    box(g, PLAN_B + out, PLAN_B + out + 2, GRADE + 1, sy1, PLAN_C - 4, PLAN_D + 2, s === 0 ? PAL.turfMain : PAL.turfAlt);
    box(g, PLAN_A - 6, PLAN_B + 6, GRADE + 1, sy1, PLAN_C - out - 2, PLAN_C - out, s === 0 ? PAL.turfMain : PAL.turfAlt);
  }

  // 3. Front (+Z) cobblestone steps, timber garden picket fence, flowerbeds & pumpkins
  box(g, PLAN_MID - 22, PLAN_MID + 22, GRADE + 1, GRADE + 2, PLAN_D + 12, PLAN_D + 18, PAL.quoin);
  box(g, PLAN_MID - 18, PLAN_MID + 18, GRADE + 3, FLOOR1_Y, PLAN_D + 7, PLAN_D + 13, PAL.threshold);

  // Low timber garden fence flanking front patio (z = PLAN_D + 18)
  for (const [fx0, fx1] of [[PLAN_A - 8, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B + 8]]) {
    box(g, fx0, fx1, GRADE + 1, GRADE + 3, PLAN_D + 16, PLAN_D + 19, PAL.plinthA);
    box(g, fx0, fx1, GRADE + 7, GRADE + 8, PLAN_D + 17, PLAN_D + 18, PAL.timberLight);
    box(g, fx0, fx1, GRADE + 13, GRADE + 14, PLAN_D + 17, PLAN_D + 18, PAL.timberLight);
    for (let px = fx0; px <= fx1; px += 6) {
      box(g, px, px + 1, GRADE + 4, GRADE + 16, PLAN_D + 17, PLAN_D + 18, PAL.timber);
    }
  }
  // Gatepost stone piers flanking entrance path
  for (const gx of [PLAN_MID - 25, PLAN_MID + 23]) {
    box(g, gx, gx + 3, GRADE + 1, GRADE + 18, PLAN_D + 16, PLAN_D + 19, PAL.quoin);
    box(g, gx, gx + 3, GRADE + 19, GRADE + 20, PLAN_D + 16, PLAN_D + 19, PAL.timber);
  }
  // Front garden pumpkins & wildflower beds
  for (const [px, pz] of [[52, PLAN_D + 11], [62, PLAN_D + 13], [156, PLAN_D + 12], [164, PLAN_D + 10]]) {
    box(g, px - 2, px + 2, GRADE + 1, GRADE + 5, pz - 2, pz + 2, PAL.pumpkin);
    box(g, px, px, GRADE + 6, GRADE + 7, pz, pz, PAL.turfDark);
  }
  for (const fx of [46, 74, 140, 170]) {
    box(g, fx - 4, fx + 4, GRADE + 1, GRADE + 4, PLAN_D + 9, PLAN_D + 14, PAL.turfMain);
    box(g, fx - 2, fx, GRADE + 5, GRADE + 6, PLAN_D + 11, PLAN_D + 12, PAL.blossom);
    box(g, fx + 1, fx + 3, GRADE + 5, GRADE + 6, PLAN_D + 10, PLAN_D + 11, PAL.daisyWhite);
  }
}

function carveRoundWindow(g, face, plane, cx, cy, radius, glassRaw) {
  const dir = face === 'front' || face === 'right' ? 1 : -1;
  const isZ = face === 'front' || face === 'rear';
  // Carve circular aperture and add deep circular oak ring frame
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dc = -radius - 2; dc <= radius + 2; dc += 1) {
      const d2 = dc * dc + dy * dy;
      if (d2 <= (radius - 1) * (radius - 1)) {
        if (isZ) {
          clearBox(g, cx + dc, cx + dc, cy + dy, cy + dy, plane - dir * 6, plane + dir * 2);
        } else {
          clearBox(g, plane - dir * 6, plane + dir * 2, cy + dy, cy + dy, cx + dc, cx + dc);
        }
      } else if (d2 <= (radius + 2) * (radius + 2)) {
        const col = d2 <= (radius + 0.5) * (radius + 0.5) ? PAL.timberLight : PAL.timber;
        if (isZ) {
          box(g, cx + dc, cx + dc, cy + dy, cy + dy, plane - dir * 2, plane + dir * 2, col);
        } else {
          box(g, plane - dir * 2, plane + dir * 2, cy + dy, cy + dy, cx + dc, cx + dc, col);
        }
      }
    }
  }
  // Cross muntin bars inside the round window
  if (isZ) {
    box(g, cx, cx, cy - radius + 1, cy + radius - 1, plane - dir * 2, plane - dir * 1, PAL.timber);
    box(g, cx - radius + 1, cx + radius - 1, cy, cy, plane - dir * 2, plane - dir * 1, PAL.timber);
    // Pine-green shutters & overflowing flowerbox below sill
    box(g, cx - radius - 5, cx - radius - 2, cy - radius + 2, cy + radius - 2, plane + dir * 1, plane + dir * 2, PAL.doorGreen);
    box(g, cx + radius + 2, cx + radius + 5, cy - radius + 2, cy + radius - 2, plane + dir * 1, plane + dir * 2, PAL.doorGreen);
    box(g, cx - radius, cx + radius, cy - radius - 5, cy - radius - 2, plane + dir * 1, plane + dir * 5, PAL.timber);
    box(g, cx - radius + 2, cx + radius - 2, cy - radius - 1, cy - radius, plane + dir * 2, plane + dir * 4, PAL.turfAlt);
    box(g, cx - 4, cx - 2, cy - radius + 1, cy - radius + 1, plane + dir * 2, plane + dir * 4, PAL.blossom);
    box(g, cx + 2, cx + 4, cy - radius + 1, cy - radius + 1, plane + dir * 2, plane + dir * 4, PAL.daisyWhite);
    glassRaw.push({
      gx: cx,
      gy: cy,
      gz: plane - dir * 1.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((radius * 1.75) * VS).toFixed(4), +((radius * 1.75) * VS).toFixed(4)],
      tint: 0xf2ca78,
    });
  } else {
    box(g, plane - dir * 2, plane - dir * 1, cy - radius + 1, cy + radius - 1, cx, cx, PAL.timber);
    box(g, plane - dir * 2, plane - dir * 1, cy, cy, cx - radius + 1, cx + radius - 1, PAL.timber);
    box(g, plane + dir * 1, plane + dir * 2, cy - radius + 2, cy + radius - 2, cx - radius - 5, cx - radius - 2, PAL.doorGreen);
    box(g, plane + dir * 1, plane + dir * 2, cy - radius + 2, cy + radius - 2, cx + radius + 2, cx + radius + 5, PAL.doorGreen);
    box(g, plane + dir * 1, plane + dir * 5, cy - radius - 5, cy - radius - 2, cx - radius, cx + radius, PAL.timber);
    box(g, plane + dir * 2, plane + dir * 4, cy - radius - 1, cy - radius, cx - radius + 2, cx + radius - 2, PAL.turfAlt);
    box(g, plane + dir * 2, plane + dir * 4, cy - radius + 1, cy - radius + 1, cx - 3, cx - 1, PAL.blossom);
    box(g, plane + dir * 2, plane + dir * 4, cy - radius + 1, cy - radius + 1, cx + 2, cx + 4, PAL.daisyWhite);
    glassRaw.push({
      gx: plane - dir * 1.5,
      gy: cy,
      gz: cx,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((radius * 1.75) * VS).toFixed(4), +((radius * 1.75) * VS).toFixed(4)],
      tint: 0xf2ca78,
    });
  }
}

function buildCottageShellAndRoundArchDoor(g, glassRaw, clothRaw) {
  // 1. Cream-plaster & stone-dado cottage walls (y = FLOOR1_Y + 1 .. PLATE_Y)
  for (let y = FLOOR1_Y + 1; y <= PLATE_Y; y += 1) {
    const isDado = y <= FLOOR1_Y + 11;
    const isBeam = y === FLOOR1_Y + 12 || y >= PLATE_Y - 2;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isPost = Math.abs((x - PLAN_A) % 20) <= 1 || x <= PLAN_A + 3 || x >= PLAN_B - 3;
      const col = isDado ? cobbleTone(x, y, PLAN_D) : isBeam || isPost ? PAL.timber : plasterTone(x, y, PLAN_D);
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, t === 0 ? col : PAL.wallPrimary);
        g.set(x, y, PLAN_D - t, t === 0 ? col : PAL.wallPrimary);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isPost = Math.abs((z - PLAN_C) % 18) <= 1 || z <= PLAN_C + 3 || z >= PLAN_D - 3;
      const col = isDado ? cobbleTone(PLAN_A, y, z) : isBeam || isPost ? PAL.timber : plasterTone(PLAN_A, y, z);
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, t === 0 ? col : PAL.wallPrimary);
        g.set(PLAN_B - t, y, z, t === 0 ? col : PAL.wallPrimary);
      }
    }
  }

  // 2. Iconic Front (+Z) Circular Round-Arch Entry & Swung-Inward Pine-Green Oak Door with Brass Ring
  const doorR = 16;
  const doorCy = FLOOR1_Y + 17;
  for (let dy = -doorR - 3; dy <= doorR + 3; dy += 1) {
    for (let dx = -doorR - 3; dx <= doorR + 3; dx += 1) {
      const y = doorCy + dy;
      if (y <= FLOOR1_Y) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 <= (doorR - 1) * (doorR - 1)) {
        clearBox(g, PLAN_MID + dx, PLAN_MID + dx, y, y, PLAN_D - 7, PLAN_D + 3);
      } else if (d2 <= (doorR + 3) * (doorR + 3)) {
        const isInner = d2 <= (doorR + 0.5) * (doorR + 0.5);
        box(g, PLAN_MID + dx, PLAN_MID + dx, y, y, PLAN_D - 4, PLAN_D + 3, isInner ? PAL.timberLight : PAL.timber);
      }
    }
  }
  // Welcoming round pine-green oak door leaf swung neatly inward on West jamb (leaves doorway 100% passable!)
  for (let dy = -doorR + 1; dy <= doorR - 1; dy += 1) {
    for (let dz = 0; dz <= 18; dz += 1) {
      const y = doorCy + dy;
      if (y <= FLOOR1_Y) continue;
      const d2 = (dz - 9) * (dz - 9) + dy * dy;
      if (d2 <= (doorR - 1) * (doorR - 1)) {
        const isTrim = Math.abs(dz - 9) <= 1 || Math.abs(dy) <= 1;
        box(g, PLAN_MID - 14, PLAN_MID - 12, y, y, PLAN_D - 6 - dz, PLAN_D - 6 - dz, isTrim ? PAL.timber : PAL.doorGreen);
      }
    }
  }
  // Gleaming central forged brass door ring/knocker on the round pine-green door
  box(g, PLAN_MID - 11, PLAN_MID - 10, doorCy - 2, doorCy + 2, PLAN_D - 17, PLAN_D - 13, PAL.brass, MAT_METAL);
  // Warm brass porch lanterns flanking the round doorway
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 28, FLOOR1_Y + 30, PLAN_D + 1, PLAN_D + 5, PAL.iron, MAT_METAL);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 23, FLOOR1_Y + 27, PLAN_D + 3, PLAN_D + 5, PAL.lanternGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 22, FLOOR1_Y + 22, PLAN_D + 2, PLAN_D + 6, PAL.iron, MAT_METAL);
    glassRaw.push({ gx: lx, gy: FLOOR1_Y + 25, gz: PLAN_D + 5.5, rot: [0, 0, 0], size: [0.25, 0.31], tint: 0xffc954 });
  }

  // 3. Projecting Front Porch Timber Canopy & Green-Cream Awning Cloths (`8 clothParts`)
  for (const px of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR1_Y + 42, PLAN_D + 8, PLAN_D + 11, PAL.timber);
  }
  box(g, PLAN_MID - 25, PLAN_MID + 25, FLOOR1_Y + 41, FLOOR1_Y + 44, PLAN_D + 1, PLAN_D + 13, PAL.timber);
  box(g, PLAN_MID - 26, PLAN_MID + 26, FLOOR1_Y + 45, FLOOR1_Y + 48, PLAN_D + 1, PLAN_D + 14, PAL.turfMain);
  box(g, PLAN_MID - 18, PLAN_MID - 12, FLOOR1_Y + 49, FLOOR1_Y + 49, PLAN_D + 5, PLAN_D + 9, PAL.daisyWhite);
  box(g, PLAN_MID + 10, PLAN_MID + 16, FLOOR1_Y + 49, FLOOR1_Y + 49, PLAN_D + 6, PLAN_D + 10, PAL.blossom);

  const cloths = [
    { gx: PLAN_MID - 12, gy: FLOOR1_Y + 39, gz: PLAN_D + 13, rot: [0, 0, 0], size: [0.70, 0.50], tint: PAL.awningA },
    { gx: PLAN_MID, gy: FLOOR1_Y + 39, gz: PLAN_D + 13, rot: [0, 0, 0], size: [0.70, 0.50], tint: PAL.awningB },
    { gx: PLAN_MID + 12, gy: FLOOR1_Y + 39, gz: PLAN_D + 13, rot: [0, 0, 0], size: [0.70, 0.50], tint: PAL.awningA },
    { gx: 64, gy: FLOOR1_Y + 40, gz: PLAN_D + 4, rot: [0, 0, 0], size: [0.70, 0.56], tint: PAL.awningA },
    { gx: 152, gy: FLOOR1_Y + 40, gz: PLAN_D + 4, rot: [0, 0, 0], size: [0.70, 0.56], tint: PAL.awningB },
    { gx: PLAN_MID, gy: FLOOR1_Y + 40, gz: PLAN_C - 5, rot: [0, Math.PI, 0], size: [0.70, 0.62], tint: PAL.awningA },
    { gx: PLAN_A - 4, gy: FLOOR1_Y + 38, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [0.70, 0.56], tint: PAL.awningB },
    { gx: PLAN_B + 4, gy: FLOOR1_Y + 38, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [0.70, 0.56], tint: PAL.awningA },
  ];
  for (const c of cloths) clothRaw.push(c);

  // 4. Four-Facade Circular Multipane Windows & Stepped Stone Buttress Piers
  for (const wx of [64, 152]) {
    carveRoundWindow(g, 'front', PLAN_D, wx, FLOOR1_Y + 26, 9, glassRaw);
  }
  for (const wx of [66, 108]) {
    carveRoundWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 26, 9, glassRaw);
  }
  for (const wz of [60, 100]) {
    carveRoundWindow(g, 'left', PLAN_A, wz, FLOOR1_Y + 26, 8, glassRaw);
    carveRoundWindow(g, 'right', PLAN_B, wz, FLOOR1_Y + 26, 8, glassRaw);
  }

  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  for (const px of [PLAN_A + 4, 84, 132, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }
  for (const pz of [PLAN_C + 5, PLAN_ZMID, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }

  // Rear (-Z) garden herb-drying timber pergola & pantry back shelf
  for (const rx of [PLAN_MID - 24, PLAN_MID + 24]) {
    box(g, rx - 2, rx + 2, FLOOR1_Y + 1, FLOOR1_Y + 38, PLAN_C - 9, PLAN_C - 6, PAL.timber);
  }
  box(g, PLAN_MID - 26, PLAN_MID + 26, FLOOR1_Y + 37, FLOOR1_Y + 40, PLAN_C - 10, PLAN_C - 1, PAL.timberLight);
  box(g, PLAN_MID - 22, PLAN_MID + 22, FLOOR1_Y + 1, FLOOR1_Y + 11, PLAN_C - 7, PLAN_C - 2, PAL.timber);
  box(g, PLAN_MID - 16, PLAN_MID - 10, FLOOR1_Y + 12, FLOOR1_Y + 16, PLAN_C - 6, PLAN_C - 3, PAL.pumpkin);
  box(g, PLAN_MID + 8, PLAN_MID + 14, FLOOR1_Y + 12, FLOOR1_Y + 16, PLAN_C - 6, PLAN_C - 3, PAL.blossom);
}

function buildTurfRoofAndTrueFlueChimney(g, glassRaw) {
  // 1. Lush Vaulted Meadow-Turf Hill Roof in clean 2-voxel stepped chamfered tiers (y = PLATE_Y - 2 .. CROWN_Y)
  const rx0 = 84;
  const rz0 = 58;
  const roofBaseY = PLATE_Y - 2;
  const roofBands = Math.floor((CROWN_Y - roofBaseY) / 2);

  for (let band = 0; band <= roofBands; band += 1) {
    const y0 = roofBaseY + band * 2;
    const y1 = Math.min(CROWN_Y, y0 + 1);
    const t = band / Math.max(1, roofBands);
    const curRx = Math.max(10, Math.round(rx0 * Math.cos(t * Math.PI * 0.44)));
    const curRz = Math.max(8, Math.round(rz0 * Math.cos(t * Math.PI * 0.46)));
    const chamfer = Math.round(Math.min(curRx, curRz) * 0.38);
    for (let dz = -curRz; dz <= curRz; dz += 1) {
      const adz = Math.abs(dz);
      const maxDx = adz > curRz - chamfer
        ? Math.max(2, curRx - Math.round((adz - (curRz - chamfer)) * (curRx / Math.max(1, curRz))))
        : curRx;
      for (let dx = -maxDx; dx <= maxDx; dx += 1) {
        const isEaveTimber = band === 0 && (adz >= curRz - 2 || Math.abs(dx) >= maxDx - 2);
        const col = isEaveTimber ? PAL.timber : band % 3 === 0 ? PAL.turfAlt : PAL.turfMain;
        for (let y = y0; y <= y1; y += 1) {
          g.set(PLAN_MID + dx, y, PLAN_ZMID + dz, col);
        }
      }
    }
  }
  // Keep 1F interior ceiling cleanly open up to PLATE_Y - 2
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR1_Y + 1, PLATE_Y - 2, PLAN_C + 5, PLAN_D - 5);

  // Meadow wildflowers & oak ridge log crowning the lush turf roof
  box(g, PLAN_MID - 24, PLAN_MID + 24, CROWN_Y + 1, CROWN_Y + 3, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.earthRidge);
  for (const [fx, fy, fz, col] of [
    [PLAN_MID - 36, PLATE_Y + 18, PLAN_ZMID + 28, PAL.daisyWhite],
    [PLAN_MID + 32, PLATE_Y + 20, PLAN_ZMID + 26, PAL.blossom],
    [PLAN_MID - 28, PLATE_Y + 26, PLAN_ZMID - 22, PAL.blossom],
    [PLAN_MID + 20, PLATE_Y + 28, PLAN_ZMID - 20, PAL.daisyWhite],
    [PLAN_MID, CROWN_Y + 4, PLAN_ZMID + 2, PAL.daisyWhite],
  ]) {
    box(g, fx - 2, fx + 2, fy, fy + 1, fz - 2, fz + 2, col);
  }

  // Front cozy eyebrow dormer window nestled in the grassy slope
  const dormZ = PLAN_D - 2;
  box(g, PLAN_MID - 10, PLAN_MID + 10, PLATE_Y + 6, PLATE_Y + 22, dormZ - 6, dormZ + 4, PAL.timber);
  box(g, PLAN_MID - 12, PLAN_MID + 12, PLATE_Y + 22, PLATE_Y + 26, dormZ - 8, dormZ + 6, PAL.turfAlt);
  clearBox(g, PLAN_MID - 6, PLAN_MID + 6, PLATE_Y + 10, PLATE_Y + 19, dormZ - 2, dormZ + 5);
  box(g, PLAN_MID, PLAN_MID, PLATE_Y + 10, PLATE_Y + 19, dormZ + 1, dormZ + 2, PAL.timber);
  glassRaw.push({ gx: PLAN_MID, gy: PLATE_Y + 14.5, gz: dormZ + 2.5, rot: [0, 0, 0], size: [0.70, 0.56], tint: 0xf2ca78 });

  // 2. Interior Brick Hearth & TRUE Vertical Unobstructed Flue to Slightly Crooked Chimney Crown
  // Flue axis: x = 150..153, z = PLAN_C + 10 .. PLAN_C + 13 (4x4 clear flue straight up to sky!)
  const hx0 = 142;
  const hx1 = 162;
  const hz0 = PLAN_C + 5;
  const hz1 = PLAN_C + 20;

  // Masonry hearth base & firebox (y = FLOOR1_Y + 1 .. FLOOR1_Y + 26)
  for (let y = FLOOR1_Y + 1; y <= FLOOR1_Y + 26; y += 1) {
    const col = y % 4 < 2 ? PAL.brickA : PAL.brickB;
    box(g, hx0, hx1, y, y, hz0, hz1, col);
  }
  // Open firebox facing South (+Z) into living room with glowing hearth embers
  clearBox(g, 146, 158, FLOOR1_Y + 1, FLOOR1_Y + 17, hz0 + 4, hz1 + 1);
  box(g, 147, 157, FLOOR1_Y + 1, FLOOR1_Y + 3, hz0 + 6, hz1 - 2, PAL.lanternGlow, MAT_LAMP);
  box(g, 148, 156, FLOOR1_Y + 2, FLOOR1_Y + 4, hz0 + 8, hz1 - 4, PAL.timber);
  // Heavy oak hearth mantel shelf
  box(g, hx0 - 2, hx1 + 2, FLOOR1_Y + 21, FLOOR1_Y + 23, hz0, hz1 + 3, PAL.timber);

  // Tapered brick chimney breast rising through the turf roof (y = FLOOR1_Y + 27 .. CHIMNEY_TOP_Y)
  for (let y = FLOOR1_Y + 27; y <= CHIMNEY_TOP_Y; y += 1) {
    // Charming halfling slightly stepped/crooked brick silhouette while keeping central flue 100% straight
    const jogX = y >= 116 && y <= 130 ? 1 : 0;
    const isBand = y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3 || y === CROWN_Y + 2;
    const pad = isBand ? 1 : 0;
    const col = isBand ? PAL.quoin : (Math.floor(y / 3) % 2 === 0 ? PAL.brickA : PAL.brickB);
    box(g, 147 + jogX - pad, 156 + jogX + pad, y, y, PLAN_C + 7 - pad, PLAN_C + 16 + pad, col);
  }
  // STRICTLY CLEAR continuous vertical unobstructed flue straight from firebox throat out the chimney crown
  clearBox(g, 150, 153, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 3, PLAN_C + 10, PLAN_C + 13);
}

function buildCozyInteriorFurnishings(g) {
  // 1. Interior partition wall between Pantry (West) & Living Room (East) with wide passable archway
  box(g, 72, 74, FLOOR1_Y + 1, PLATE_Y - 2, PLAN_C + 5, PLAN_D - 5, PAL.wallPrimary);
  clearBox(g, 71, 75, FLOOR1_Y + 1, FLOOR1_Y + 34, 72, 98);
  box(g, 71, 75, FLOOR1_Y + 34, FLOOR1_Y + 36, 70, 100, PAL.timber);

  // 2. Cozy Living Room Round Oak Tea Table, Ceramic Tea Service & Wooden Benches
  box(g, 92, 106, FLOOR1_Y + 10, FLOOR1_Y + 12, 76, 90, PAL.timberLight);
  box(g, 97, 101, FLOOR1_Y + 1, FLOOR1_Y + 9, 81, 85, PAL.timber);
  // Ceramic teapot & cups on the tea table
  box(g, 97, 100, FLOOR1_Y + 13, FLOOR1_Y + 16, 81, 84, PAL.daisyWhite);
  box(g, 94, 95, FLOOR1_Y + 13, FLOOR1_Y + 14, 86, 87, PAL.blossom);
  box(g, 102, 103, FLOOR1_Y + 13, FLOOR1_Y + 14, 78, 79, PAL.blossom);
  // Warm wooden tea benches
  box(g, 93, 105, FLOOR1_Y + 1, FLOOR1_Y + 6, 68, 72, PAL.timber);
  box(g, 93, 105, FLOOR1_Y + 1, FLOOR1_Y + 6, 94, 98, PAL.timber);
  // Hearthside cushioned armchair facing the fireplace
  box(g, 144, 156, FLOOR1_Y + 1, FLOOR1_Y + 8, 76, 84, PAL.doorGreen);
  box(g, 144, 156, FLOOR1_Y + 8, FLOOR1_Y + 16, 82, 85, PAL.doorGreen);

  // 3. West Pantry Shelves stocked with Jam Jars, Bread Loaves & Cider Barrels
  box(g, PLAN_A + 6, PLAN_A + 15, FLOOR1_Y + 1, FLOOR1_Y + 26, PLAN_C + 8, PLAN_C + 34, PAL.timber);
  clearBox(g, PLAN_A + 8, PLAN_A + 15, FLOOR1_Y + 8, FLOOR1_Y + 15, PLAN_C + 10, PLAN_C + 32);
  clearBox(g, PLAN_A + 8, PLAN_A + 15, FLOOR1_Y + 18, FLOOR1_Y + 24, PLAN_C + 10, PLAN_C + 32);
  box(g, PLAN_A + 9, PLAN_A + 13, FLOOR1_Y + 9, FLOOR1_Y + 12, PLAN_C + 12, PLAN_C + 18, PAL.blossom);
  box(g, PLAN_A + 9, PLAN_A + 13, FLOOR1_Y + 19, FLOOR1_Y + 22, PLAN_C + 20, PLAN_C + 28, PAL.pumpkin);
  // Cider & spice barrels along South-West pantry wall
  for (const bz of [PLAN_D - 24, PLAN_D - 14]) {
    box(g, PLAN_A + 8, PLAN_A + 16, FLOOR1_Y + 1, FLOOR1_Y + 12, bz - 3, bz + 3, PAL.timberLight);
    box(g, PLAN_A + 8, PLAN_A + 16, FLOOR1_Y + 4, FLOOR1_Y + 5, bz - 3, bz + 3, PAL.iron, MAT_METAL);
    box(g, PLAN_A + 8, PLAN_A + 16, FLOOR1_Y + 9, FLOOR1_Y + 10, bz - 3, bz + 3, PAL.iron, MAT_METAL);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const hexMat = new Map([
    [PAL.plinthA, 'ashlar'],
    [PAL.plinthB, 'ashlar'],
    [PAL.mossPlinth, 'foliage'],
    [PAL.quoin, 'ashlar'],
    [PAL.wallPrimary, 'plaster'],
    [PAL.wallSecondary, 'plaster'],
    [PAL.timber, 'timber'],
    [PAL.timberLight, 'timber'],
    [PAL.floorA, 'timber'],
    [PAL.floorB, 'timber'],
    [PAL.threshold, 'stone'],
    [PAL.doorGreen, 'timber'],
    [PAL.awningA, 'fabric'],
    [PAL.awningB, 'fabric'],
    [PAL.turfMain, 'foliage'],
    [PAL.turfAlt, 'foliage'],
    [PAL.turfDark, 'foliage'],
    [PAL.earthRidge, 'soil'],
    [PAL.brickA, 'ashlar'],
    [PAL.brickB, 'ashlar'],
    [PAL.brass, 'brass'],
    [PAL.iron, 'forged_metal'],
    [PAL.windowGlow, 'emissive_rune'],
    [PAL.lanternGlow, 'emissive_rune'],
    [PAL.pumpkin, 'foliage'],
    [PAL.blossom, 'foliage'],
    [PAL.daisyWhite, 'foliage'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat === 'emissive_lamp' ? 'emissive_rune' : mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'plaster';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndGardenTerrace(g);
  buildCottageShellAndRoundArchDoor(g, glassRaw, clothRaw);
  buildTurfRoofAndTrueFlueChimney(g, glassRaw);
  buildCozyInteriorFurnishings(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf2ca78,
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
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.78).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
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

  // Shift vertex Y buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.paletteAccentHex = shadeColorHex(PAL.turfMain, 0.94);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1091,"y":0.25,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1091,"y":0.25,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1091,"y":0.25,"z":0.1641},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0.25,"z":-0.0031},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0.25,"z":-0.7031},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0.25,"z":-0.0031},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1091,0.25,-0.5859],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0.25,-0.7031],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,9.4875,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
