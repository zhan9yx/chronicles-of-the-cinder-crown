/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_provenance_vault_hall.js
 * Phase 4 Part A Refinement - c9_fpt_provenance_vault_hall (传世铭刻展馆 / Vaulted Hall of Provenance Rotunda).
 * Preserves the Freeport neoclassical domed limestone auction and archival exhibition hall:
 * deep grounded coastal ashlar plinth, four-column pedimented front portico guarded by sculpted
 * bronze lions, octagonal clerestory drum crowned by a verdigris-copper ribbed dome and glazed
 * skylight cupola, four-facade fluted pilasters with inscribed provenance stele niches, deeply
 * recessed arched stained-glass windows (45 glassPanes), museum heraldic banners (6 clothParts),
 * and walkable two-story interior with central appraisal dais and cantilevered overlook ring gallery.
 * Fixes levels_disconnected with a continuous even-aligned 2-flight U-turn solid staircase
 * (rise=2, run=4, w=16, 27 treads: GRADE=16 -> FLOOR2_Y=70) across LOD0 & LOD1, connects the
 * ribbed dome tiers and cupola lantern solidly (detached_cells=0), meets vertex budget <= 220000,
 * and enforces groundOffsetY=0, dual-signature build(), and clean rotation tuples.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_provenance_vault_hall';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 192;
const PLAN_C = 28;
const PLAN_D = 172;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 100

const TREADS_FLIGHT1 = 14;
const TREADS_FLIGHT2 = 13;
const TREADS_TOTAL = TREADS_FLIGHT1 + TREADS_FLIGHT2; // 27 treads total (rise=2 -> 54 cells)
const STAIR_RISE = 2;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS_TOTAL * STAIR_RISE; // 70 (even-aligned, +3.375m)
const PLATE = 118;

const UPPER_METERS = +((FLOOR2_Y - GRADE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0m

const DOOR_HALF = 18; // 36 voxels = 2.25m clear double-portal width
const DOOR_H = 46; // 46 voxels = 2.875m clear double-portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '传世铭刻展馆',
  nameEn: 'Vaulted Hall of Provenance Rotunda',
  districtId: 'freeport_hall_of_provenance',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'octagonal_rotunda',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS_TOTAL,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([196, 212, 186]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'vaulted_rotunda_exhibition_hall_1f',
    'inscribed_stele_west_east_corridors_1f',
    'cantilevered_overlook_gallery_2f',
    'archival_provenance_vault_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

// Semantic material mapping (docs/architecture_research/semantic_material_table.json):
//   stone_ashlar_limestone -> ashlar, stone_marble_travertine -> plaster, fabric_velvet_crimson -> silk,
//   timber_walnut_dark -> timber, roof_copper_patina / metal_bronze_gilt -> metal, emissive_lamp_warm -> glaze
function createPalette() {
  return {
    plinthBase: paint('ashlar', 0x5c554b),
    plinthMid: paint('ashlar', 0x70685c),
    plinthTrim: paint('ashlar', 0x8a8072),
    tideMoss: paint('plaster', 0x496339),

    limestoneWall: paint('ashlar', 0xe3d6be),
    limestoneShade: paint('ashlar', 0xcbbba0),
    limestoneDeep: paint('ashlar', 0xa39478),
    pilasterStone: paint('ashlar', 0xede2cd),
    corniceTrim: paint('ashlar', 0xf5ecdc),
    quoinDark: paint('ashlar', 0x7d7160),
    quoinLight: paint('ashlar', 0x998b77),

    steleSlate: paint('ashlar', 0x3b4048),
    steleEdge: paint('ashlar', 0x525863),
    marbleLight: paint('plaster', 0xeae2d2),
    marbleVeined: paint('plaster', 0xcfc3ae),
    velvetCrimson: paint('silk', 0x7d2429),
    velvetTrim: paint('silk', 0x9e3238),
    walnutDark: paint('timber', 0x4d3320),
    walnutPlank: paint('timber', 0x785337),
    walnutLight: paint('timber', 0x966b49),

    copperDome: paint('metal', 0x4b8779),
    copperDark: paint('metal', 0x38695d),
    copperLight: paint('metal', 0x62a191),

    bronzeDark: paint('metal', 0x5c4327),
    bronzeMid: paint('metal', 0x8c6738),
    giltGold: paint('metal', 0xd4ad52),
    giltBright: paint('metal', 0xe6c36a),
    lampWarm: 0xffe4a8,
    lampCore: 0xfff3cf,
  };
}

function buildFlutedColumn(g, cx, cz, yBot, yTop, radius, P, lodLevel) {
  // Molded Attic base
  g.box(cx - radius - 2, yBot, cz - radius - 2, cx + radius + 2, yBot + 2, cz + radius + 2, P.quoinLight);
  g.box(cx - radius - 1, yBot + 3, cz - radius - 1, cx + radius + 1, yBot + 5, cz + radius + 1, P.corniceTrim);

  // Column shaft with crisp octagonal fluting (solid square at LOD1)
  const shaftBot = yBot + 6;
  const shaftTop = yTop - 7;
  if (lodLevel >= 1) {
    g.box(cx - radius, shaftBot, cz - radius, cx + radius, shaftTop, cz + radius, P.pilasterStone);
  } else {
    for (let dx = -radius; dx <= radius; dx += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue;
        const isFlute = (Math.abs(dx) === radius && dz === 0) || (Math.abs(dz) === radius && dx === 0);
        g.box(cx + dx, shaftBot, cz + dz, cx + dx, shaftTop, cz + dz, isFlute ? P.limestoneDeep : P.pilasterStone);
      }
    }
  }

  // Necking bronze astragal ring
  g.box(cx - radius, shaftTop + 1, cz - radius, cx + radius, shaftTop + 2, cz + radius, P.giltGold, MAT_METAL);
  // Classical capital & projecting abacus
  g.box(cx - radius - 1, shaftTop + 3, cz - radius - 1, cx + radius + 1, shaftTop + 4, cz + radius + 1, P.corniceTrim);
  g.box(cx - radius - 2, shaftTop + 5, cz - radius - 2, cx + radius + 2, yTop, cz + radius + 2, P.corniceTrim);
  // Gilt corner volute accents
  for (const sx of [-radius - 2, radius + 2]) {
    for (const sz of [-radius - 2, radius + 2]) {
      g.box(cx + sx, shaftTop + 3, cz + sz, cx + sx, shaftTop + 5, cz + sz, P.giltGold, MAT_METAL);
    }
  }
}

function buildBronzeLionPlinth(g, cx, cz, yBase, P) {
  // Stepped limestone pedestal
  g.box(cx - 6, yBase, cz - 8, cx + 6, yBase + 3, cz + 8, P.plinthTrim);
  g.box(cx - 5, yBase + 4, cz - 7, cx + 5, yBase + 13, cz + 7, P.pilasterStone);
  g.box(cx - 6, yBase + 14, cz - 8, cx + 6, yBase + 16, cz + 8, P.corniceTrim);
  // Bronze plaque on pedestal front
  g.box(cx - 3, yBase + 6, cz + 7, cx + 3, yBase + 11, cz + 8, P.giltGold, MAT_METAL);

  // Sculpted seated/couchant bronze heraldic lion facing south (+Z)
  const ly = yBase + 17;
  g.box(cx - 4, ly, cz - 5, cx + 4, ly + 2, cz + 6, P.bronzeDark, MAT_METAL);
  g.box(cx - 3, ly + 3, cz - 5, cx + 3, ly + 8, cz + 2, P.bronzeMid, MAT_METAL);
  g.box(cx - 4, ly + 5, cz + 1, cx + 4, ly + 13, cz + 5, P.giltGold, MAT_METAL);
  g.box(cx - 3, ly + 11, cz + 3, cx + 3, ly + 15, cz + 6, P.bronzeMid, MAT_METAL);
  g.box(cx - 2, ly + 11, cz + 6, cx + 2, ly + 13, cz + 7, P.giltBright, MAT_METAL);
  g.box(cx - 3, ly + 15, cz + 3, cx - 2, ly + 16, cz + 4, P.giltGold, MAT_METAL);
  g.box(cx + 2, ly + 15, cz + 3, cx + 3, ly + 16, cz + 4, P.giltGold, MAT_METAL);
  g.box(cx - 1, ly + 6, cz - 6, cx + 1, ly + 10, cz - 5, P.giltGold, MAT_METAL);
}

function buildArchedGalleryWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, heroArch = false) {
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const ySpring = yBot + height - halfW;
  const yTop = yBot + height;
  const wallT = 4;

  // Clear arched embrasure through exterior wall (true semicircular cut on hero bays)
  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    if (heroArch) {
      g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, ySpring, z1);
      for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dx * dx)));
        g.clearBox(centerU + dx, ySpring, z0, centerU + dx, ySpring + archH, z1);
      }
    } else {
      g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 2, z1);
    }
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    if (heroArch) {
      g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, ySpring, centerU + halfW - 1);
      for (let dz = -halfW + 1; dz <= halfW - 1; dz += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dz * dz)));
        g.clearBox(x0, ySpring, centerU + dz, x1, ySpring + archH, centerU + dz);
      }
    } else {
      g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 2, centerU + halfW - 1);
    }
  }

  // Projecting stone sill & corbel brackets
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.corniceTrim);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.quoinLight);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.quoinLight);

  // Recessed jamb pilasters
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, ySpring, 2, P.pilasterStone);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, ySpring, 2, P.pilasterStone);

  // Molded semicircular voussoir archRing on hero bays, crisp stepped archivolt on secondary bays
  if (heroArch) {
    archRing(stamp, {
      center: centerU,
      spring: ySpring,
      radius: halfW,
      thickness: 2,
      depth: 3,
      stone: P.corniceTrim,
      joint: P.limestoneDeep,
      key: P.giltGold,
    });
  } else {
    stamp(centerU - halfW - 1, ySpring, 0, centerU + halfW + 1, ySpring + 2, 2, P.corniceTrim);
    stamp(centerU - halfW + 1, ySpring + 3, 0, centerU + halfW - 1, ySpring + 5, 2, P.corniceTrim);
    stamp(centerU - halfW + 3, ySpring + 6, 0, centerU + halfW - 3, yTop + 1, 2, P.corniceTrim);
    stamp(centerU - 1, yTop, 0, centerU + 1, yTop + 3, 3, P.giltGold, MAT_METAL);
  }

  // Recessed bronze tracery mullions
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.bronzeDark, MAT_METAL);
  stamp(centerU - halfW + 1, ySpring, -1, centerU + halfW - 1, ySpring + 1, -1, P.bronzeMid, MAT_METAL);
  if (heroArch) {
    const yMid = Math.floor((yBot + ySpring) * 0.5);
    stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.bronzeDark, MAT_METAL);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildInscribedSteleNiche(g, face, wallPos, centerU, yBot, halfW, height, P) {
  const stamp = wallFrame(g, face, wallPos);
  const yTop = yBot + height;

  // Deep recessed stone niche frame
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.corniceTrim);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.corniceTrim);
  stamp(centerU - halfW - 2, yBot, 0, centerU - halfW, yTop, 2, P.pilasterStone);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 2, yTop, 2, P.pilasterStone);

  // Carved dark slate provenance stele recessed 1 voxel behind outer wall plane
  stamp(centerU - halfW + 1, yBot + 1, -1, centerU + halfW - 1, yTop - 1, 0, P.steleSlate);
  // Bronze border & inscribed gilt relief bars
  stamp(centerU - halfW + 1, yBot + 1, 1, centerU + halfW - 1, yBot + 2, 1, P.bronzeMid, MAT_METAL);
  stamp(centerU - halfW + 1, yTop - 2, 1, centerU + halfW - 1, yTop - 1, 1, P.bronzeMid, MAT_METAL);
  for (let y = yBot + 7; y <= yTop - 7; y += 9) {
    stamp(centerU - halfW + 3, y, 1, centerU + halfW - 3, y, 1, P.giltGold, MAT_METAL);
  }
  // Small triangular stele pediment cap
  for (let k = 0; k <= 4; k += 1) {
    stamp(centerU - halfW - 1 + k * 2, yTop + 3 + k, 0, centerU + halfW + 1 - k * 2, yTop + 3 + k, 2, P.pilasterStone);
  }
  stamp(centerU - 1, yTop + 4, 1, centerU + 1, yTop + 6, 2, P.giltBright, MAT_METAL);
}

function buildWallSconce(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 2, y + 1, z + dz * 2, P.bronzeDark, MAT_METAL);
  g.box(x + dx * 2 - 1, y + 2, z + dz * 2 - 1, x + dx * 2 + 1, y + 6, z + dz * 2 + 1, P.lampWarm, MAT_LAMP);
  g.box(x + dx * 2 - 1, y + 7, z + dz * 2 - 1, x + dx * 2 + 1, y + 8, z + dz * 2 + 1, P.giltGold, MAT_METAL);
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = (ctx?.lodStep ?? 1) > 1 ? 1 : (ctx?.lodLevel ?? 0);
  const P = createPalette();
  const g = grid(216, 216, 204, VS);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 192
  const c = PLAN_C; // 28
  const d = PLAN_D; // 172
  const mid = PLAN_MID; // 108
  const zMid = Z_MID; // 100

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED COASTAL ASHLAR PLINTH (y = 0..15 -> minY = -1.0m)
  // =========================================================================
  g.box(a - 5, 0, c - 6, b + 5, 6, d + 5, P.plinthBase);
  g.box(a - 3, 7, c - 4, b + 3, GRADE - 2, d + 3, P.plinthMid);
  g.box(a - 4, GRADE - 1, c - 5, b + 4, GRADE, d + 4, P.plinthTrim);
  // Coastal tide-moss weathering along the lowest submerged apron
  for (let x = a - 5; x <= b + 5; x += 12) {
    g.box(x, 0, d + 5, x + 5, 2, d + 5, P.tideMoss);
    g.box(x, 0, c - 6, x + 5, 2, c - 6, P.tideMoss);
  }
  for (let z = c - 6; z <= d + 5; z += 12) {
    g.box(a - 5, 0, z, a - 5, 2, z + 5, P.tideMoss);
    g.box(b + 5, 0, z, b + 5, 2, z + 5, P.tideMoss);
  }

  // Front grand portico podium (z = 172..196, solid down to y = 0)
  const portX0 = mid - 50; // 58
  const portX1 = mid + 50; // 158
  const portZ1 = 194;
  g.box(portX0 - 2, 0, d, portX1 + 2, GRADE - 1, portZ1 + 2, P.plinthBase);
  g.box(portX0, GRADE - 1, d, portX1, GRADE, portZ1, P.marbleLight);

  // Rear projecting provenance stele sanctuary apse plinth (z = 18..28)
  const apseX0 = mid - 36; // 72
  const apseX1 = mid + 36; // 144
  const apseZ0 = 18;
  g.box(apseX0 - 2, 0, apseZ0 - 2, apseX1 + 2, GRADE - 1, c, P.plinthBase);
  g.box(apseX0, GRADE - 1, apseZ0, apseX1, GRADE, c, P.plinthTrim);

  // =========================================================================
  // 2. 1F CHECKERED TRAVERTINE FLOOR & CENTRAL APPRAISAL DAIS
  // =========================================================================
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, (x, y, z) => {
    const fn = lodLevel >= 1 ? P.marbleLight : (((Math.floor(x / 24) + Math.floor(z / 24)) & 1) === 0 ? P.marbleLight : P.marbleVeined);
    return typeof fn === 'function' ? fn(x, y, z) : fn;
  });
  // Bronze provenance ring inlaid into the rotunda floor
  for (let dx = -34; dx <= 34; dx += 2) {
    for (let dz = -34; dz <= 34; dz += 2) {
      const r2 = dx * dx + dz * dz;
      if (r2 >= 31 * 31 && r2 <= 34 * 34) {
        g.box(mid + dx, GRADE, zMid + dz, mid + dx + 1, GRADE, zMid + dz + 1, P.bronzeMid, MAT_METAL);
      }
    }
  }
  // Low central octagonal appraisal dais (3 voxels tall, generous circulation all around)
  for (let dx = -16; dx <= 16; dx += 2) {
    for (let dz = -16; dz <= 16; dz += 2) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      if (adx + adz <= 23) {
        g.box(mid + dx, GRADE + 1, zMid + dz, mid + dx + 1, GRADE + 2, zMid + dz + 1, P.pilasterStone);
        if (adx + adz <= 19) {
          g.box(mid + dx, GRADE + 3, zMid + dz, mid + dx + 1, GRADE + 3, zMid + dz + 1, P.velvetCrimson);
        } else {
          g.box(mid + dx, GRADE + 3, zMid + dz, mid + dx + 1, GRADE + 3, zMid + dz + 1, P.giltGold, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 3. MAIN NEOCLASSICAL EXTERIOR SHELL WALLS (y = GRADE..PLATE)
  // =========================================================================
  const wallT = 4;
  g.box(a, GRADE, d - wallT + 1, b, PLATE, d, P.limestoneWall);
  g.box(a, GRADE, c, b, PLATE, c + wallT - 1, P.limestoneWall);
  g.box(a, GRADE, c, a + wallT - 1, PLATE, d, P.limestoneWall);
  g.box(b - wallT + 1, GRADE, c, b, PLATE, d, P.limestoneWall);

  // Rear apse projecting bay walls (z = 18..28)
  g.box(apseX0, GRADE, apseZ0, apseX1, PLATE, apseZ0 + 3, P.limestoneWall);
  g.box(apseX0, GRADE, apseZ0, apseX0 + 3, PLATE, c + 3, P.limestoneWall);
  g.box(apseX1 - 3, GRADE, apseZ0, apseX1, PLATE, c + 3, P.limestoneWall);
  // Open archway from main hall into rear apse on 1F & 2F
  g.clearBox(apseX0 + 6, GRADE + 1, c - 2, apseX1 - 6, FLOOR2_Y - 6, c + 5);
  g.clearBox(apseX0 + 6, FLOOR2_Y + 1, c - 2, apseX1 - 6, PLATE - 10, c + 5);

  // Continuous neoclassical dado base, mid-story belt course & dentil entablature on all 4 sides
  g.box(a - 1, GRADE, c - 1, b + 1, GRADE + 10, d + 1, P.limestoneShade);
  g.box(a - 2, GRADE + 9, c - 2, b + 2, GRADE + 11, d + 2, P.corniceTrim);
  g.clearBox(a + 3, GRADE + 1, c + 3, b - 3, GRADE + 11, d - 3);

  // Mid-story belt course (y = 68..72)
  g.box(a - 2, FLOOR2_Y - 2, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.corniceTrim);
  g.box(a - 3, FLOOR2_Y, c - 3, b + 3, FLOOR2_Y + 1, d + 3, P.giltGold, MAT_METAL);
  g.clearBox(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y + 2, d - 3);

  // Upper architrave, frieze & projecting dentil cornice (y = 113..122)
  g.box(a - 3, PLATE - 5, c - 3, b + 3, PLATE - 3, d + 3, P.pilasterStone);
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE, d + 2, P.limestoneShade);
  g.box(a - 5, PLATE + 1, c - 5, b + 5, PLATE + 4, d + 5, P.corniceTrim);
  g.clearBox(a + 3, PLATE - 5, c + 3, b - 3, PLATE + 4, d - 3);

  // Classic cornice dentil blocks around all 4 facades
  if (lodLevel === 0) {
    for (let x = a - 2; x <= b + 2; x += 12) {
      g.box(x, PLATE - 1, d + 3, x + 2, PLATE, d + 4, P.corniceTrim);
      g.box(x, PLATE - 1, c - 4, x + 2, PLATE, c - 3, P.corniceTrim);
    }
    for (let z = c - 2; z <= d + 2; z += 12) {
      g.box(a - 4, PLATE - 1, z, a - 3, PLATE, z + 2, P.corniceTrim);
      g.box(b + 3, PLATE - 1, z, b + 4, PLATE, z + 2, P.corniceTrim);
    }
  }

  // Rooftop stone parapet balustrade around perimeter (y = 123..130)
  if (lodLevel === 0) {
    for (let x = a - 3; x <= b + 3; x += 12) {
      g.box(x, PLATE + 5, d + 1, x + 2, PLATE + 10, d + 3, P.pilasterStone);
      g.box(x, PLATE + 5, c - 3, x + 2, PLATE + 10, c - 1, P.pilasterStone);
    }
    for (let z = c - 3; z <= d + 3; z += 12) {
      g.box(a - 3, PLATE + 5, z, a - 1, PLATE + 10, z + 2, P.pilasterStone);
      g.box(b + 1, PLATE + 5, z, b + 3, PLATE + 10, z + 2, P.pilasterStone);
    }
  } else {
    g.box(a - 3, PLATE + 5, d + 1, b + 3, PLATE + 10, d + 3, P.pilasterStone);
    g.box(a - 3, PLATE + 5, c - 3, b + 3, PLATE + 10, c - 1, P.pilasterStone);
    g.box(a - 3, PLATE + 5, c - 3, a - 1, PLATE + 10, d + 3, P.pilasterStone);
    g.box(b + 1, PLATE + 5, c - 3, b + 3, PLATE + 10, d + 3, P.pilasterStone);
  }
  g.box(a - 4, PLATE + 11, d, b + 4, PLATE + 12, d + 4, P.corniceTrim);
  g.box(a - 4, PLATE + 11, c - 4, b + 4, PLATE + 12, c, P.corniceTrim);
  g.box(a - 4, PLATE + 11, c - 4, a, PLATE + 12, d + 4, P.corniceTrim);
  g.box(b, PLATE + 11, c - 4, b + 4, PLATE + 12, d + 4, P.corniceTrim);

  // =========================================================================
  // 4. CORNER STEPPED PIERS & FOUR-FACADE ENGAGED FLUTED PILASTERS
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Corner rusticated stepped piers via ArchitecturalRelief
  steppedPier(fFront, { center: a + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fFront, { center: b - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRear, { center: a + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRear, { center: b - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fLeft, { center: c + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fLeft, { center: d - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRight, { center: c + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRight, { center: d - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });

  // Corner rooftop bronze urn finials
  for (const [px, pz] of [
    [a, c],
    [b, c],
    [a, d],
    [b, d],
  ]) {
    g.box(px - 2, PLATE + 13, pz - 2, px + 2, PLATE + 15, pz + 2, P.corniceTrim);
    g.box(px - 1, PLATE + 16, pz - 1, px + 1, PLATE + 21, pz + 1, P.giltGold, MAT_METAL);
  }

  // Front & Rear engaged pilasters
  for (const px of [52, 80, 136, 164]) {
    steppedPier(fFront, { center: px, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(px - 3, PLATE - 7, d + 2, px + 3, PLATE - 6, d + 4, P.giltGold, MAT_METAL);
  }
  for (const px of [48, 72, 96, 120, 144, 168]) {
    const pz = px >= apseX0 && px <= apseX1 ? apseZ0 : c;
    const fR = wallFrame(g, 'rear', pz);
    steppedPier(fR, { center: px, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(px - 3, PLATE - 7, pz - 4, px + 3, PLATE - 6, pz - 2, P.giltGold, MAT_METAL);
  }

  // East & West rhythm pilasters (5 bays per side)
  const sidePilasterZs = [52, 76, 100, 124, 148];
  for (const pz of sidePilasterZs) {
    steppedPier(fLeft, { center: pz, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(a - 4, PLATE - 7, pz - 3, a - 2, PLATE - 6, pz + 3, P.giltGold, MAT_METAL);
    steppedPier(fRight, { center: pz, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(b + 2, PLATE - 7, pz - 3, b + 4, PLATE - 6, pz + 3, P.giltGold, MAT_METAL);
  }

  // =========================================================================
  // 5. FRONT FOUR-COLUMN PEDIMENTED PORTICO, BRONZE LIONS & GRAND PORTAL
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.66);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  // Carved portal surround, bronze-trimmed jambs & archRing keystone
  g.box(mid - DOOR_HALF - 4, GRADE + 1, d - 2, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.pilasterStone);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 2, mid + DOOR_HALF + 4, doorSpring + 2, d + 3, P.pilasterStone);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.corniceTrim,
    joint: P.limestoneDeep,
    key: P.giltGold,
  });
  // Open brass-studded sanctuary doors folded back inside jambs
  g.box(mid - DOOR_HALF, GRADE + 1, d - 12, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.walnutDark);
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 12, mid + DOOR_HALF, doorSpring - 2, d - 3, P.walnutDark);
  g.box(mid - DOOR_HALF + 2, GRADE + 18, d - 8, mid - DOOR_HALF + 3, GRADE + 22, d - 6, P.giltGold, MAT_METAL);
  g.box(mid + DOOR_HALF - 3, GRADE + 18, d - 8, mid + DOOR_HALF - 2, GRADE + 22, d - 6, P.giltGold, MAT_METAL);

  // Portico entry steps descending from GRADE to forecourt along z = 192..200
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = portZ1 + 6 - s * 2;
    g.box(mid - 26, 0, sz, mid + 26, sy, sz + 1, P.plinthTrim);
  }

  // Twin sculpted bronze lion guardians flanking the portico stairs
  buildBronzeLionPlinth(g, mid - 38, portZ1 - 2, GRADE + 1, P);
  buildBronzeLionPlinth(g, mid + 38, portZ1 - 2, GRADE + 1, P);

  // Four monumental fluted columns supporting the portico pediment
  const colZ = portZ1 - 4; // 190
  const colTop = PLATE - 6; // 112
  for (const colX of [mid - 42, mid - 18, mid + 18, mid + 42]) {
    buildFlutedColumn(g, colX, colZ, GRADE + 1, colTop, 4, P, lodLevel);
  }

  // Portico coffered soffit ceiling & entablature beam (z = d..portZ1)
  g.box(portX0, colTop + 1, d, portX1, PLATE + 2, portZ1, P.pilasterStone);
  g.box(portX0 - 2, PLATE + 1, d, portX1 + 2, PLATE + 4, portZ1 + 2, P.corniceTrim);
  // Gilt provenance inscription bar along front frieze
  g.box(mid - 34, PLATE - 3, portZ1, mid + 34, PLATE - 1, portZ1 + 1, P.giltGold, MAT_METAL);

  // Classical triangular front pediment (y = PLATE + 5 .. PLATE + 28)
  const pedH = 24;
  for (let py = 0; py <= pedH; py += 2) {
    const halfSpan = Math.round(((pedH - py) / pedH) * 52);
    if (halfSpan < 2) break;
    const yEnd = Math.min(PLATE + 5 + pedH, PLATE + 6 + py);
    g.box(mid - halfSpan, PLATE + 5 + py, d, mid + halfSpan, yEnd, portZ1 - 2, P.limestoneShade);
    g.box(mid - halfSpan - 2, PLATE + 5 + py, portZ1 - 2, mid - halfSpan + 3, yEnd + 1, portZ1 + 2, P.corniceTrim);
    g.box(mid + halfSpan - 3, PLATE + 5 + py, portZ1 - 2, mid + halfSpan + 2, yEnd + 1, portZ1 + 2, P.corniceTrim);
  }
  // Sculpted gilt provenance seal medallion & flanking laurel wings inside the tympanum
  const medY = PLATE + 14;
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 49) {
        g.box(mid + dx, medY + dy, portZ1 - 1, mid + dx, medY + dy, portZ1 + (r2 <= 25 ? 1 : 0), r2 <= 25 ? P.giltBright : P.bronzeMid, MAT_METAL);
      }
    }
  }
  for (const sx of [-1, 1]) {
    g.box(mid + sx * 10, medY - 2, portZ1 - 1, mid + sx * 22, medY + 1, portZ1, P.giltGold, MAT_METAL);
    g.box(mid + sx * 14, medY + 2, portZ1 - 1, mid + sx * 20, medY + 3, portZ1, P.giltGold, MAT_METAL);
  }
  // Apex acroterion finial atop pediment
  g.box(mid - 3, PLATE + 29, portZ1 - 3, mid + 3, PLATE + 32, portZ1 + 1, P.corniceTrim);
  g.box(mid - 1, PLATE + 33, portZ1 - 2, mid + 1, PLATE + 39, portZ1, P.giltBright, MAT_METAL);

  // Front flanking windows, sconces & heraldic museum banners
  for (const fx of [38, 178]) {
    buildArchedGalleryWindow(g, 'front', d, fx, GRADE + 16, 7, 36, P, panes, 0xc8e4f0, true);
    buildArchedGalleryWindow(g, 'front', d, fx, FLOOR2_Y + 8, 7, 30, P, panes, 0xe8d59b);
    buildWallSconce(g, fx - 10, GRADE + 30, d + 1, 0, 1, P);
    g.box(fx - 4, FLOOR2_Y + 2, d + 1, fx + 4, FLOOR2_Y + 3, d + 4, P.giltGold, MAT_METAL);
    clothRaw.push({
      gx: fx,
      gy: FLOOR2_Y - 12,
      gz: d + 3.5,
      rot: [0, 0, 0],
      size: [0.58, 1.45],
      tint: 0x8b252b,
    });
  }
  // Front upper sanctuary window above portal behind portico
  buildArchedGalleryWindow(g, 'front', d, mid, FLOOR2_Y + 8, 10, 30, P, panes, 0xeed99b, true);
  buildWallSconce(g, mid - 24, GRADE + 32, d + 1, 0, 1, P);
  buildWallSconce(g, mid + 24, GRADE + 32, d + 1, 0, 1, P);

  // =========================================================================
  // 6. EAST & WEST FACADES: ALTERNATING ARCHED WINDOWS & INSCRIBED STELES
  // =========================================================================
  const sideBayCenters = [40, 64, 88, 112, 136, 160];
  for (let bi = 0; bi < sideBayCenters.length; bi += 1) {
    const bz = sideBayCenters[bi];
    const isStele1F = bi === 1 || bi === 4;
    if (isStele1F) {
      buildInscribedSteleNiche(g, 'left', a, bz, GRADE + 14, 7, 38, P);
      buildInscribedSteleNiche(g, 'right', b, bz, GRADE + 14, 7, 38, P);
    } else {
      buildArchedGalleryWindow(g, 'left', a, bz, GRADE + 16, 7, 36, P, panes, 0xc9e3ed);
      buildArchedGalleryWindow(g, 'right', b, bz, GRADE + 16, 7, 36, P, panes, 0xc9e3ed);
    }
    buildArchedGalleryWindow(g, 'left', a, bz, FLOOR2_Y + 8, 7, 30, P, panes, 0xead79d);
    buildArchedGalleryWindow(g, 'right', b, bz, FLOOR2_Y + 8, 7, 30, P, panes, 0xead79d);
  }
  // Side facade museum banners & warm lanterns
  for (const bz of [64, 136]) {
    g.box(a - 4, FLOOR2_Y + 2, bz - 4, a - 1, FLOOR2_Y + 3, bz + 4, P.giltGold, MAT_METAL);
    g.box(b + 1, FLOOR2_Y + 2, bz - 4, b + 4, FLOOR2_Y + 3, bz + 4, P.giltGold, MAT_METAL);
    clothRaw.push({
      gx: a - 3.5,
      gy: FLOOR2_Y - 12,
      gz: bz,
      rot: [0, -Math.PI * 0.5, 0],
      size: [0.58, 1.45],
      tint: 0x8b252b,
    });
    clothRaw.push({
      gx: b + 3.5,
      gy: FLOOR2_Y - 12,
      gz: bz,
      rot: [0, Math.PI * 0.5, 0],
      size: [0.58, 1.45],
      tint: 0x8b252b,
    });
  }
  for (const bz of [52, 100, 148]) {
    buildWallSconce(g, a - 1, GRADE + 32, bz, -1, 0, P);
    buildWallSconce(g, b + 1, GRADE + 32, bz, 1, 0, P);
  }

  // =========================================================================
  // 7. REAR FACADE: PROVENANCE STELE APSE, LANCET WINDOWS & REAR PEDIMENT
  // =========================================================================
  for (const rx of [36, 180]) {
    buildArchedGalleryWindow(g, 'rear', c, rx, GRADE + 16, 6, 36, P, panes, 0xc9e3ed);
    buildArchedGalleryWindow(g, 'rear', c, rx, FLOOR2_Y + 8, 6, 30, P, panes, 0xead79d);
  }
  for (const rx of [60, 156]) {
    buildInscribedSteleNiche(g, 'rear', c, rx, GRADE + 14, 6, 38, P);
    buildArchedGalleryWindow(g, 'rear', c, rx, FLOOR2_Y + 8, 6, 30, P, panes, 0xead79d);
  }
  // Projecting rear apse 3 monumental stained-glass lancets (x = 84, 108, 132)
  for (const ax of [84, mid, 132]) {
    buildArchedGalleryWindow(g, 'rear', apseZ0, ax, GRADE + 18, 7, 36, P, panes, 0xf0d68a, true);
    buildArchedGalleryWindow(g, 'rear', apseZ0, ax, FLOOR2_Y + 8, 7, 32, P, panes, 0xc7e3ef);
  }
  // Rear apse cornice & classical triangular pediment
  g.box(apseX0 - 3, PLATE + 1, apseZ0 - 4, apseX1 + 3, PLATE + 4, c, P.corniceTrim);
  const rearPedH = 18;
  for (let py = 0; py <= rearPedH; py += 2) {
    const halfSpan = Math.round(((rearPedH - py) / rearPedH) * 38);
    if (halfSpan < 2) break;
    const yEnd = Math.min(PLATE + 5 + rearPedH, PLATE + 6 + py);
    g.box(mid - halfSpan, PLATE + 5 + py, apseZ0, mid + halfSpan, yEnd, c, P.limestoneShade);
    g.box(mid - halfSpan - 2, PLATE + 5 + py, apseZ0 - 3, mid - halfSpan + 2, yEnd + 1, apseZ0 + 1, P.corniceTrim);
    g.box(mid + halfSpan - 2, PLATE + 5 + py, apseZ0 - 3, mid + halfSpan + 2, yEnd + 1, apseZ0 + 1, P.corniceTrim);
  }
  g.box(mid - 3, PLATE + 10, apseZ0 - 2, mid + 3, PLATE + 16, apseZ0, P.giltGold, MAT_METAL);

  // =========================================================================
  // 8. 2F CANTILEVERED OVERLOOK RING GALLERY, ARCHIVAL VAULT & TWO-FLIGHT STAIRS
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.walnutPlank);
  const wellX0 = mid - 30; // 78
  const wellX1 = mid + 30; // 138
  const wellZ0 = zMid - 28; // 72
  const wellZ1 = zMid + 28; // 128
  g.clearBox(wellX0, FLOOR2_Y - 3, wellZ0, wellX1, FLOOR2_Y + 1, wellZ1);

  // Supporting interior classical columns under the 4 corners of the cantilevered gallery
  for (const [cx, cz] of [
    [wellX0 - 2, wellZ0 - 2],
    [wellX1 + 2, wellZ0 - 2],
    [wellX0 - 2, wellZ1 + 2],
    [wellX1 + 2, wellZ1 + 2],
  ]) {
    buildFlutedColumn(g, cx, cz, GRADE + 1, FLOOR2_Y - 3, 3, P, 1);
  }

  // Carved stone & gilt-bronze safety balustrade around the 2F atrium well
  if (lodLevel === 0) {
    for (let x = wellX0 - 2; x <= wellX1 + 2; x += 10) {
      g.box(x, FLOOR2_Y + 1, wellZ0 - 2, x + 1, FLOOR2_Y + 12, wellZ0 - 1, P.pilasterStone);
      g.box(x, FLOOR2_Y + 1, wellZ1 + 1, x + 1, FLOOR2_Y + 12, wellZ1 + 2, P.pilasterStone);
    }
    for (let z = wellZ0 - 2; z <= wellZ1 + 2; z += 10) {
      g.box(wellX0 - 2, FLOOR2_Y + 1, z, wellX0 - 1, FLOOR2_Y + 12, z + 1, P.pilasterStone);
      g.box(wellX1 + 1, FLOOR2_Y + 1, z, wellX1 + 2, FLOOR2_Y + 12, z + 1, P.pilasterStone);
    }
  }
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ0, P.giltGold, MAT_METAL);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ1, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_METAL);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX0, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_METAL);
  g.box(wellX1, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_METAL);

  // Continuous even-aligned 2-flight U-turn solid staircase (rise=2, run=4, w=16, 27 treads: GRADE=16 -> FLOOR2_Y=70)
  const stairX0 = 32;
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 47
  const stairX2 = stairX1 + 5; // 52
  const stairX3 = stairX2 + STAIR_WIDTH - 1; // 67
  const stairZStart = 113;
  const landingZ1 = stairZStart - TREADS_FLIGHT1 * STAIR_RUN; // 57
  const landingZ0 = landingZ1 - 17; // 40 (18 voxels deep)
  const midY = GRADE + TREADS_FLIGHT1 * STAIR_RISE; // 44 (even)

  // Clear stairwell hatch through 2F floor slab with >= 46 voxels headroom up to PLATE - 2 (116)
  g.clearBox(stairX0, FLOOR2_Y - 2, landingZ0, stairX3, PLATE - 2, stairZStart);

  // Flight 1 (14 solid treads ascending North -Z from GRADE=16 to midY=44)
  for (let s = 0; s < TREADS_FLIGHT1; s += 1) {
    const syTop = GRADE + (s + 1) * STAIR_RISE;
    const zMax = stairZStart - s * STAIR_RUN;
    const zMin = zMax - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, zMin, stairX1, syTop - 1, zMax, P.limestoneShade);
    g.box(stairX0, syTop, zMin, stairX1, syTop, zMax, P.walnutLight);
    g.clearBox(stairX0, syTop + 1, zMin, stairX1, PLATE - 2, zMax);
  }

  // Solid North Mid-Landing platform connecting Flight 1 (32..47) & Flight 2 (52..67) at midY=44
  g.box(stairX0, GRADE + 1, landingZ0, stairX3, midY - 1, landingZ1, P.limestoneShade);
  g.box(stairX0, midY, landingZ0, stairX3, midY, landingZ1, P.marbleLight);
  g.clearBox(stairX0, midY + 1, landingZ0, stairX3, PLATE - 2, landingZ1);

  // Flight 2 (13 solid treads ascending South +Z from midY=44 to FLOOR2_Y=70)
  for (let s = 0; s < TREADS_FLIGHT2; s += 1) {
    const syTop = midY + (s + 1) * STAIR_RISE;
    const zMin = landingZ1 + 1 + s * STAIR_RUN;
    const zMax = zMin + STAIR_RUN - 1;
    g.box(stairX2, GRADE + 1, zMin, stairX3, syTop - 1, zMax, P.limestoneShade);
    g.box(stairX2, syTop, zMin, stairX3, syTop, zMax, P.walnutLight);
    g.clearBox(stairX2, syTop + 1, zMin, stairX3, PLATE - 2, zMax);
  }
  // Central divider wall & gilt handrail between the two flights (clear of landing z=40..57)
  g.box(stairX1 + 1, GRADE + 1, landingZ1 + 1, stairX2 - 1, FLOOR2_Y + 12, landingZ1 + TREADS_FLIGHT2 * STAIR_RUN, P.pilasterStone);
  g.box(stairX1 + 1, FLOOR2_Y + 13, landingZ1 + 1, stairX2 - 1, FLOOR2_Y + 14, landingZ1 + TREADS_FLIGHT2 * STAIR_RUN, P.giltGold, MAT_METAL);

  // =========================================================================
  // 9. ROOF DECK, OCTAGONAL CLERESTORY DRUM, VERDIGRIS DOME & SKYLIGHT CUPOLA
  // =========================================================================
  g.box(a + 2, PLATE + 1, c + 2, b - 2, PLATE + 4, d - 2, P.copperDark);
  const drumR = 44;
  for (let dx = -drumR + 4; dx <= drumR - 4; dx += 2) {
    for (let dz = -drumR + 4; dz <= drumR - 4; dz += 2) {
      if (Math.abs(dx) + Math.abs(dz) <= Math.round((drumR - 4) * 1.38)) {
        g.clearBox(mid + dx, PLATE, zMid + dz, mid + dx + 1, PLATE + 5, zMid + dz + 1);
      }
    }
  }

  // Octagonal Limestone Clerestory Drum (y = 122..152)
  const drumY0 = PLATE + 4;
  const drumY1 = PLATE + 34;
  const octLimit = Math.round(drumR * 1.41);
  const octInner = Math.round((drumR - 5) * 1.41);
  for (let dx = -drumR; dx <= drumR; dx += 1) {
    for (let dz = -drumR; dz <= drumR; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const man = adx + adz;
      const inOuter = adx <= drumR && adz <= drumR && man <= octLimit;
      const inInner = adx <= drumR - 5 && adz <= drumR - 5 && man <= octInner;
      if (inOuter && !inInner) {
        g.box(mid + dx, drumY0, zMid + dz, mid + dx, drumY1, zMid + dz, P.limestoneWall);
      }
    }
  }
  for (let dx = -drumR - 2; dx <= drumR + 2; dx += 1) {
    for (let dz = -drumR - 2; dz <= drumR + 2; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const man = adx + adz;
      const inOuter = adx <= drumR + 2 && adz <= drumR + 2 && man <= Math.round((drumR + 2) * 1.41);
      const inInner = adx <= drumR - 4 && adz <= drumR - 4 && man <= Math.round((drumR - 4) * 1.41);
      if (inOuter && !inInner) {
        g.box(mid + dx, drumY0, zMid + dz, mid + dx, drumY0 + 3, zMid + dz, P.corniceTrim);
        g.box(mid + dx, drumY1 - 3, zMid + dz, mid + dx, drumY1 + 1, zMid + dz, P.corniceTrim);
      }
    }
  }

  // 4 Cardinal Clerestory Arched Stained-Glass Windows on the Octagonal Drum
  buildArchedGalleryWindow(g, 'front', zMid + drumR, mid, drumY0 + 6, 8, 20, P, panes, 0xf2dc96, true);
  buildArchedGalleryWindow(g, 'rear', zMid - drumR, mid, drumY0 + 6, 8, 20, P, panes, 0xf2dc96, true);
  buildArchedGalleryWindow(g, 'left', mid - drumR, zMid, drumY0 + 6, 8, 20, P, panes, 0xc9e5f0, true);
  buildArchedGalleryWindow(g, 'right', mid + drumR, zMid, drumY0 + 6, 8, 20, P, panes, 0xc9e5f0, true);

  // Paired pilaster ribs on the 8 corners of the octagonal drum
  const cornerOff = Math.round(drumR * 0.42);
  for (const [cx, cz] of [
    [mid - cornerOff, zMid + drumR],
    [mid + cornerOff, zMid + drumR],
    [mid - cornerOff, zMid - drumR],
    [mid + cornerOff, zMid - drumR],
    [mid - drumR, zMid - cornerOff],
    [mid - drumR, zMid + cornerOff],
    [mid + drumR, zMid - cornerOff],
    [mid + drumR, zMid + cornerOff],
  ]) {
    g.box(cx - 2, drumY0, cz - 2, cx + 2, drumY1 + 2, cz + 2, P.pilasterStone);
    g.box(cx - 1, drumY1 - 5, cz - 1, cx + 1, drumY1 - 3, cz + 1, P.giltGold, MAT_METAL);
  }

  // Verdigris-Copper Ribbed Neoclassical Dome (y = 153..189) — 2-cell vertical bands with 6-cell wall thickness for 100% overlap
  const domeY0 = drumY1 + 1; // 153
  const domeH = 36;
  const domeR0 = drumR - 1; // 43
  const oculusR = 11;
  for (let dy = 0; dy <= domeH; dy += 4) {
    const t = dy / domeH;
    const outerR = Math.max(oculusR, Math.round(domeR0 * Math.cos(t * Math.PI * 0.44)));
    const innerR = Math.max(oculusR - 3, outerR - 8);
    const y0 = domeY0 + dy;
    const y1 = Math.min(domeY0 + domeH, y0 + 3);
    const limOut = Math.round(outerR * 1.42);
    const limIn = Math.round(innerR * 1.42);

    for (let dx = -outerR; dx <= outerR; dx += 2) {
      for (let dz = -outerR; dz <= outerR; dz += 2) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const man = adx + adz;
        const inOut = adx <= outerR && adz <= outerR && man <= limOut;
        const inIn = adx <= innerR && adz <= innerR && man <= limIn;
        if (!inOut || inIn) continue;

        const onCardinalRib = adx <= 2 || adz <= 2;
        const onDiagRib = Math.abs(adx - adz) <= 2;
        if (onCardinalRib || onDiagRib) {
          g.box(mid + dx, y0, zMid + dz, mid + dx + 1, y1, zMid + dz + 1, P.giltGold, MAT_METAL);
        } else {
          g.box(mid + dx, y0, zMid + dz, mid + dx + 1, y1, zMid + dz + 1, P.copperDome);
        }
      }
    }
  }

  // Glazed Skylight Cupola Lantern & Gilded Crown Finial (y = 189..213)
  const cupY0 = domeY0 + domeH; // 189
  const cupY1 = cupY0 + 13; // 202
  const cupR = 11;
  g.box(mid - cupR, cupY0, zMid - cupR, mid + cupR, cupY0 + 2, zMid + cupR, P.corniceTrim);
  g.clearBox(mid - cupR + 3, cupY0, zMid - cupR + 3, mid + cupR - 3, cupY0 + 2, zMid + cupR - 3);
  g.box(mid - cupR - 1, cupY1 - 2, zMid - cupR - 1, mid + cupR + 1, cupY1, zMid + cupR + 1, P.corniceTrim);
  g.clearBox(mid - cupR + 3, cupY1 - 2, zMid - cupR + 3, mid + cupR - 3, cupY1, zMid + cupR - 3);

  for (const sx of [-cupR + 1, cupR - 1]) {
    for (const sz of [-cupR + 1, cupR - 1]) {
      g.box(mid + sx - 1, cupY0 + 2, zMid + sz - 1, mid + sx + 1, cupY1 - 2, zMid + sz + 1, P.pilasterStone);
    }
  }
  panes.push(
    { gx: mid, gy: (cupY0 + cupY1) * 0.5, gz: zMid + cupR - 1, rot: [0, 0, 0], size: [1.0, 0.56], tint: 0xf7e6a6 },
    { gx: mid, gy: (cupY0 + cupY1) * 0.5, gz: zMid - cupR + 1, rot: [0, Math.PI, 0], size: [1.0, 0.56], tint: 0xf7e6a6 },
    { gx: mid - cupR + 1, gy: (cupY0 + cupY1) * 0.5, gz: zMid, rot: [0, -Math.PI * 0.5, 0], size: [1.0, 0.56], tint: 0xf7e6a6 },
    { gx: mid + cupR - 1, gy: (cupY0 + cupY1) * 0.5, gz: zMid, rot: [0, Math.PI * 0.5, 0], size: [1.0, 0.56], tint: 0xf7e6a6 }
  );
  // Cupola lantern core suspended solidly from the cupola roof
  g.box(mid - 2, cupY0 + 5, zMid - 2, mid + 2, cupY0 + 9, zMid + 2, P.lampCore, MAT_LAMP);
  g.box(mid, cupY0 + 10, zMid, mid, cupY1 + 1, zMid, P.bronzeDark, MAT_METAL);

  for (let cy = 0; cy <= 6; cy += 1) {
    const cr = Math.max(1, cupR - cy * 2);
    g.box(mid - cr, cupY1 + 1 + cy, zMid - cr, mid + cr, cupY1 + 1 + cy, zMid + cr, cy % 2 === 0 ? P.copperLight : P.copperDark);
  }
  g.box(mid - 1, cupY1 + 8, zMid - 1, mid + 1, cupY1 + 11, zMid + 1, P.giltBright, MAT_METAL);
  g.box(mid, cupY1 + 12, zMid, mid, cupY1 + 13, zMid, P.giltBright, MAT_METAL);

  // =========================================================================
  // 10. PRUNE, INSPECT GRID, COORDINATE NORMALIZATION & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX, maxX, minY, maxY, minZ, maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX3) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((landingZ0 + stairZStart) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +(((stairX3 - stairX0) * 0.5 * VS).toFixed(4)),
    hz: +(((stairZStart - landingZ0) * 0.5 * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'double_flight_return',
    x: stairX0,
    z: stairZStart,
    width: STAIR_WIDTH,
    treads: TREADS_TOTAL,
    flights: 2,
    run: STAIR_RUN,
    rise: STAIR_RISE,
    midLandingY: midY,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'vaulted_rotunda_exhibition_hall_1f',
        kind: 'freeport_provenance_rotunda_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'cantilevered_overlook_gallery_2f',
        kind: 'freeport_provenance_upper_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8d8a4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze(cp.rot ? [...cp.rot] : [0, 0, 0]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'central_appraisal_dais_plinth', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 16, z: zMid, tag: 'west_weapon_relic_pedestal', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 16, z: zMid, tag: 'east_regalia_pedestal', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: apseZ0 + 10, tag: 'archival_provenance_ledger_desk', reservedOnly: true }),
    ]),
  });

  const h = finish(resolvedId, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    shellSpec,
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

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,13.5,11.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.182,0,-2.684],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.182,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.182,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.684],"yaw":0,"sizeM":[3.27,3.8,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.6,-2.684],"yaw":0,"sizeM":[3.27,3.8,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.182,"z":0,"hx":2.343,"hz":4.775,"floorY":0,"ceiling":3.42},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.363,"z":-2.2065,"hx":2.162,"hz":2.5685,"floorY":0,"ceiling":3.42},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.363,"z":2.5885,"hx":2.162,"hz":2.1865,"floorY":0,"ceiling":3.42},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.182,"z":0,"hx":2.343,"hz":4.775,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.363,"z":0,"hx":2.162,"hz":4.775,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.182,"z":0,"hx":2.343,"hz":4.775,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.363,"z":0,"hx":2.162,"hz":4.775,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7762,0,-2.2065],[1.0658,0,-2.2065]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.363,0,-0.6654],[2.363,0,1.2766]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7762,3.6,0],[1.0658,3.6,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.7762,7.2,0],[1.0658,7.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.182,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.363,0,-2.2065]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.363,0,2.5885]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.182,3.6,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.363,3.6,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.182,7.2,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.363,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.6,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.6,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.684,"hx":4.525,"hz":2.091,"floorY":0,"ceiling":3.42},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.4535,"z":2.111,"hx":2.0715,"hz":2.664,"floorY":0,"ceiling":3.42},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.0915,"z":2.111,"hx":2.4335,"hz":2.664,"floorY":0,"ceiling":3.42},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.684,"hx":4.525,"hz":2.091,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.111,"hx":4.525,"hz":2.664,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-2.684,"hx":4.525,"hz":2.091,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.111,"hx":4.525,"hz":2.664,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.4535,0,-1.4294],[-2.4535,0,0.5126]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.2106,0,2.111],[0.6314,0,2.111]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.6,-1.4294],[0,3.6,0.5126]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,7.2,-1.4294],[0,7.2,0.5126]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.684]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.4535,0,2.111]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.0915,0,2.111]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.6,-2.684]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.6,2.111]},{"id":"target_f2_study_loft","kind":"room","at":[0,7.2,-2.684]},{"id":"target_f2_garret_store","kind":"room","at":[0,7.2,2.111]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1747,"y":0,"z":-0.1312},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1747,"y":0,"z":-0.8812},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1747,"y":0,"z":-0.1312},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1747,"y":0,"z":1.2788},"yaw":3.1416},"contactLocal":{"position":{"x":1.1747,"y":0,"z":0.5287},"yaw":3.1416},"exitLocal":{"position":{"x":1.1747,"y":0,"z":1.2788},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1747,"y":0,"z":-0.3575},"yaw":3.1416},"contactLocal":{"position":{"x":1.1747,"y":0,"z":-1.0575},"yaw":3.1416},"exitLocal":{"position":{"x":1.1747,"y":0,"z":-0.3575},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1747,0,-0.8812],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1747,0,0.5287]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1747,0,-1.0575],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
