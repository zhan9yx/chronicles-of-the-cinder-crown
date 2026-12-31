/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_irongrate_exchange_house.js
 * Unified Single Gold Version (Batch L2-Arch #26) — Cross-Capital Commercial Street Building:
 * `c8_shop_irongrate_exchange_house` (铁栅汇兑庄 / Irongrate Bullion Exchange).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `silk`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Fortified Copperanvil banking craft at `0.0625m` (`GRADE = 16`, slope-ready `ORIGIN_Y = -1.0m`):
 *   rusticated dark-granite vault plinth with orthogonal `xy`/`zy`/`xz` masonry courses, 2F dressed
 *   pale-limestone counting-house walls with alternating corner quoins & stepped pilasters,
 *   monumental twin-columned stone portico with gilded-brass capitals & balance-scale pediment crest,
 *   brass-trimmed teller arcade with wrought-iron security grilles, heavy barred security windows,
 *   gilded-rib hipped slate roof with octagonal glazed skylight cupola & bronze finial, West
 *   hearth chimney with continuous hollow smoke flue, and 1F rear thick-walled bullion vault.
 * - Zero occluded glass (`0` occluded): flush wrought-iron window bars at `d = 0`, deep recessed
 *   apertures cleared `>= 2` vox past inner wall, `glassPanes` seated cleanly at `d = -2.8`, and
 *   cupola skylight panes inset cleanly inside the open lantern drum.
 * - Zero floating/shifted/dropped cloth (`0` dropped, `0` shifted, `0` floating): 6 deep-teal &
 *   gold exchange banners mounted squarely on solid stepped pilasters (`outDir` explicit on all 4
 *   faces, iron crossbars stamped FIRST, brass suspension collars LAST, `gy = rodY - banH * 0.5`).
 * - 4 separable compact `VoxelCraftGrid` kinetic submeshes (`exchange_main_door_leaf`,
 *   `exchange_vault_door_leaf`, `exchange_scales_beam`, `exchange_bullion_chest_lid`),
 *   reconciled `la22 + p3b` 6-socket / 6-port union with exact `storageProfile.slots === 20`,
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_shop_irongrate_exchange_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft pitch
const GRADE = 16; // 1.00m slope-ready rusticated granite vault skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable kinetic child node names (100% parity with p3b & index.js)
const MAIN_DOOR_NODE = 'exchange_main_door_leaf';
const VAULT_DOOR_NODE = 'exchange_vault_door_leaf';
const SCALES_NODE = 'exchange_scales_beam';
const BULLION_CHEST_NODE = 'exchange_bullion_chest_lid';

const DIM_X = 216;
const DIM_Y = 192;
const DIM_Z = 168;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR1_Y = 19; // top surface 20 -> +0.25m elevated checkered granite banking floor (even for LOD0/LOD1)
const FLOOR2_Y = 73; // top surface 74 -> +3.625m 2F syndic counting & council chamber (even for LOD0/LOD1)
const PLATE_Y = 122; // +6.625m corbelled stone cornice & parapet
const ROOF_TOP_Y = 148; // +8.25m hipped slate roof top deck
const CUPOLA_TOP_Y = 178; // +10.125m glazed skylight dome cupola apex
const CHIMNEY_TOP_Y = 176; // +10.00m West hearth chimney crown

const CHIM = Object.freeze({
  cx: 30,
  cz: 60,
  flueHalf: 2, // 5x5 unobstructed hollow smoke bore
});

const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint center for static metadata parity (X: 22..192 -> cx = 107.5; Z: 22..150 -> cz = 86.5)
const STATIC_CX = 107.5;
const STATIC_CZ = 86.5;
const toLocalX = (gx) => r4((gx - STATIC_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - STATIC_CZ) * VS);

const PAL_HEX = Object.freeze({
  plinthA: 0x3a4048,
  plinthB: 0x2a2e36,
  plinthTrim: 0x6c7582,
  floorA: 0x8a9099,
  floorB: 0x5c616a,
  wallPrimary: 0xd8d5ce,
  wallSecondary: 0xb9b6ae,
  wallQuoin: 0x626b77,
  timberDark: 0x4b3827,
  timberLight: 0x6e543c,
  roofMain: 0x313842,
  roofAlt: 0x434c58,
  roofRidge: 0xc89e44,
  bannerTeal: 0x244f46,
  bannerGold: 0xebd38c,
  goldBullion: 0xf0c246,
  silverIngot: 0x9aa6b4,
  metalIron: 0x1e2228,
  metalSteel: 0x454e5a,
  metalBronze: 0xc29842,
  windowGlow: 0xffcf56,
  greenLampGlow: 0x76df9b,
  hearthGlow: 0xff621f,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 8.0625,
  storeyHeightsM: Object.freeze([3.375, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_exchange_portico_and_barred_arcade_front',
      planeCoordM: 4.0313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'rusticated_granite_quoin_pilaster',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_bullion_vault_rear',
      planeCoordM: -4.0313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'rusticated_granite_quoin_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_counting_hearth_chimney_flank',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'granite_chimney_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_barred_teller_wing_flank',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'rusticated_granite_quoin_pilaster',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_exchange_portal',
      portId: 'exchange_front_door',
      role: 'exchange_house_vaulted_main_entrance',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR1_Y), toLocalZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.375,
      thresholdY: toLocalY(FLOOR1_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_irongrate_exchange_house',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -4.0313,
      maxZ: 4.0313,
      baseY: ORIGIN_Y,
      topY: toLocalY(FLOOR1_Y),
      profile: 'slope_ready_rusticated_granite_vault_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'exchange_rusticated_granite_vault_ground',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_dark_granite_vault',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 3.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'exchange_classical_pale_ashlar_upper',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_classical_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([3.625, 6.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_exchange_pediment_scales',
      kind: 'exchange_emblem',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 18), toLocalZ(PLAN_D + 16)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 4.5,
    }),
    Object.freeze({
      id: 'fix_exchange_teller_scales',
      kind: 'balance_scales',
      at: Object.freeze([toLocalX(94), toLocalY(FLOOR1_Y + 21), toLocalZ(80)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.5,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁栅汇兑庄',
  nameZh: '铁栅汇兑庄',
  nameEn: 'Irongrate Bullion Exchange',
  lore: '深灰花岗岩粗砌金库基座与古典浅石二层账房筑成的铜砧汇兑庄，双柱拱券门廊山花高悬鎏金天平徽记，四向窗洞均嵌锻铁防盗窗栅与黄铜锁心，屋顶设鎏金棱线八角采光穹顶与西侧贯通壁炉烟囱。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'street_general_shop',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  cupolaTop: CUPOLA_TOP_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  voxelSizeMeters: VS,
  frontageSpec,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toLocalX(CHIM.cx),
    centerZ: toLocalZ(CHIM.cz),
    intakeY: toLocalY(26),
    exhaustY: toLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: r4((CHIM.flueHalf * 2 + 1) * VS),
  }),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([0.25, 3.625]),
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
  walkable: true,
  doorBaseY: toLocalY(FLOOR1_Y),
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.375 }),
  plan: Object.freeze({
    minX: toLocalX(PLAN_A + 5),
    maxX: toLocalX(PLAN_B - 5),
    minZ: toLocalZ(PLAN_C + 5),
    maxZ: toLocalZ(PLAN_D - 5),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'exchange_teller_hall_1f',
      name: '一层铁栅汇兑大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minZ: toLocalZ(72),
        maxZ: toLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'irongrate_teller_counter_and_scales',
        'checkered_granite_exchange_floor',
        'interior_granite_staircase',
      ]),
    }),
    Object.freeze({
      id: 'bullion_vault_room_1f',
      name: '一层后部厚墙金库',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(56),
        maxX: toLocalX(118),
        minZ: toLocalZ(38),
        maxZ: toLocalZ(66),
      }),
      passable: true,
      features: Object.freeze([
        'open_spoked_iron_vault_door',
        'stacked_gold_bullion_ingots',
        'ironbound_silver_coin_chests',
      ]),
    }),
    Object.freeze({
      id: 'syndic_counting_council_2f',
      name: '二层账房议事室',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minZ: toLocalZ(PLAN_C + 5),
        maxZ: toLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'skylight_cupola_daylight_well',
        'syndic_council_ledger_table',
        'west_warming_hearth_hollow_flue',
        'iron_stairwell_balustrade',
      ]),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 8, blockW = 16) {
  const basePaint = paint('ashlar', hex);
  const mortar = shiftHex(hex, -17);
  return (x, y, z) => {
    const qy = (y >> 1) << 1;
    if (plane === 'xz') {
      if (x % 8 === 0 || z % 8 === 0) return mortar;
      return basePaint(x, qy, z);
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(uShift / blockW);
    const c = basePaint(x, qy, z);
    if (((blk * 5 + cy * 3) & 3) === 0) return shiftHex(c, 8);
    if (((blk * 7 + cy * 5) & 7) === 0) return shiftHex(c, -8);
    return c;
  };
}

function makePalette() {
  return {
    graniteXY: makeOrthoAshlar(PAL_HEX.plinthA, 'xy', 8, 16),
    graniteZY: makeOrthoAshlar(PAL_HEX.plinthA, 'zy', 8, 16),
    graniteXZ: makeOrthoAshlar(PAL_HEX.plinthA, 'xz', 8, 16),
    plinthDark: paint('ashlar', PAL_HEX.plinthB),
    plinthTrim: paint('ashlar', PAL_HEX.plinthTrim),
    ashlarXY: makeOrthoAshlar(PAL_HEX.wallPrimary, 'xy', 8, 16),
    ashlarZY: makeOrthoAshlar(PAL_HEX.wallPrimary, 'zy', 8, 16),
    wallQuoin: paint('ashlar', PAL_HEX.wallQuoin),
    floorA: paint('ashlar', PAL_HEX.floorA),
    floorB: paint('ashlar', PAL_HEX.floorB),
    timberDark: paint('timber', PAL_HEX.timberDark),
    timberLight: paint('timber', PAL_HEX.timberLight),
    slateLight: paint('tile', PAL_HEX.roofAlt),
    slateDark: paint('tile', PAL_HEX.roofMain),
    ironDark: paint('metal', PAL_HEX.metalIron),
    ironSteel: paint('metal', PAL_HEX.metalSteel),
    brass: paint('metal', PAL_HEX.metalBronze),
    gold: paint('metal', PAL_HEX.goldBullion),
    silver: paint('metal', PAL_HEX.silverIngot),
    tealCloth: paint('silk', PAL_HEX.bannerTeal),
    windowGlow: PAL_HEX.windowGlow,
    greenLampGlow: PAL_HEX.greenLampGlow,
    hearthGlow: PAL_HEX.hearthGlow,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function computeKineticBounds(buffers, worldPos) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      const wx = pos[i] + worldPos[0];
      const wy = pos[i + 1] + worldPos[1];
      const wz = pos[i + 2] + worldPos[2];
      if (wx < minX) minX = wx;
      if (wy < minY) minY = wy;
      if (wz < minZ) minZ = wz;
      if (wx > maxX) maxX = wx;
      if (wy > maxY) maxY = wy;
      if (wz > maxZ) maxZ = wz;
    }
  }
  if (!Number.isFinite(minX) || !(minX < maxX) || !(minY < maxY) || !(minZ < maxZ)) return undefined;
  return Object.freeze({
    min: Object.freeze([r4(minX), r4(minY), r4(minZ)]),
    max: Object.freeze([r4(maxX), r4(maxY), r4(maxZ)]),
  });
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minVY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildExchangeKineticSubmeshes(P, mainDoorPos, vaultDoorPos, scalesPos, chestLidPos, finishOpts) {
  // 1. Heavy iron-plated & brass-banded main bank security door leaf (`exchange_main_door_leaf`)
  const dg = grid(4, 30, 12, VS);
  dg.box(1, 0, 1, 2, 29, 10, P.ironDark, MAT_IRON);
  dg.box(0, 7, 1, 3, 9, 10, P.brass, MAT_BRASS);
  dg.box(0, 20, 1, 3, 22, 10, P.brass, MAT_BRASS);
  dg.box(0, 13, 8, 3, 15, 9, P.gold, MAT_BRASS);
  const mainDoorChild = buildCompactKineticChild(MAIN_DOOR_NODE, dg, [1.5, 0, 1.0], mainDoorPos, finishOpts);

  // 2. Heavy iron & spoked-brass vault door leaf (`exchange_vault_door_leaf`)
  const vg = grid(4, 28, 12, VS);
  vg.box(1, 0, 1, 2, 27, 10, P.ironSteel, MAT_FORGED);
  vg.box(0, 11, 4, 3, 16, 8, P.brass, MAT_BRASS);
  vg.box(0, 13, 2, 3, 14, 10, P.gold, MAT_BRASS);
  const vaultDoorChild = buildCompactKineticChild(VAULT_DOOR_NODE, vg, [1.5, 0, 1.0], vaultDoorPos, finishOpts);

  // 3. Oscillating gilded-brass bullion balance scales beam (`exchange_scales_beam`)
  const sg = grid(13, 9, 5, VS);
  sg.box(6, 5, 2, 6, 7, 2, P.brass, MAT_BRASS);
  sg.box(1, 6, 2, 11, 6, 2, P.gold, MAT_BRASS);
  sg.box(1, 3, 2, 1, 6, 2, P.brass, MAT_BRASS);
  sg.box(11, 3, 2, 11, 6, 2, P.brass, MAT_BRASS);
  sg.box(0, 2, 1, 2, 2, 3, P.gold, MAT_BRASS);
  sg.box(10, 2, 1, 12, 2, 3, P.gold, MAT_BRASS);
  const scalesChild = buildCompactKineticChild(SCALES_NODE, sg, [6.5, 6.5, 2.5], scalesPos, finishOpts);

  // 4. Hinged iron-bound bullion chest lid (`exchange_bullion_chest_lid`)
  const cg = grid(16, 5, 11, VS);
  cg.box(0, 0, 0, 15, 3, 10, P.timberDark, MAT_TIMBER);
  cg.box(0, 0, 0, 15, 1, 10, P.ironDark, MAT_IRON);
  cg.box(6, 0, 9, 9, 3, 10, P.gold, MAT_BRASS);
  const chestChild = buildCompactKineticChild(BULLION_CHEST_NODE, cg, [8.0, 0, 0.5], chestLidPos, finishOpts);

  return [mainDoorChild, vaultDoorChild, scalesChild, chestChild];
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = Math.floor((y - y0) / 6) % 2 === 0;
    const wx = longX ? 6 : 4;
    const wz = longX ? 4 : 6;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function carveIrongrateWindow(g, face, plane, center, sillY, wHalf, h, P, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zMin = dir > 0 ? plane - 7 : plane - 2;
    const zMax = dir > 0 ? plane + 2 : plane + 7;
    g.clearBox(center - wHalf, sillY, zMin, center + wHalf, topY, zMax);

    const s0 = dir > 0 ? plane - 1 : plane - 3;
    const s1 = dir > 0 ? plane + 3 : plane + 1;
    g.box(center - wHalf - 2, sillY - 2, s0, center + wHalf + 2, sillY - 1, s1, P.plinthTrim, MAT_ASHLAR);
    g.box(center - wHalf - 2, topY + 1, s0, center + wHalf + 2, topY + 3, s1, P.plinthTrim, MAT_ASHLAR);
    g.box(center - 2, topY + 2, dir > 0 ? plane + 2 : plane - 3, center + 2, topY + 4, dir > 0 ? plane + 3 : plane - 2, P.brass, MAT_BRASS);
    g.box(center - wHalf - 2, sillY, dir > 0 ? plane : plane - 1, center - wHalf - 1, topY, dir > 0 ? plane + 1 : plane, P.wallQuoin, MAT_ASHLAR);
    g.box(center + wHalf + 1, sillY, dir > 0 ? plane : plane - 1, center + wHalf + 2, topY, dir > 0 ? plane + 1 : plane, P.wallQuoin, MAT_ASHLAR);

    // Flush forged-iron security grille bars strictly at outer wall plane (d = 0)
    for (let bx = center - wHalf + 2; bx <= center + wHalf - 2; bx += 4) {
      g.box(bx, sillY, plane, bx, topY, plane, P.ironDark, MAT_FORGED);
    }
    g.box(center - wHalf, sillY + Math.floor(h * 0.35), plane, center + wHalf, sillY + Math.floor(h * 0.35), plane, P.ironDark, MAT_FORGED);
    g.box(center - wHalf, sillY + Math.floor(h * 0.7), plane, center + wHalf, sillY + Math.floor(h * 0.7), plane, P.ironDark, MAT_FORGED);
    // Brass medallion rosettes on outer bars
    g.box(center, sillY + Math.floor(h * 0.35), plane, center, sillY + Math.floor(h * 0.35), plane, P.brass, MAT_BRASS);
    // Warm interior banker glow behind recessed glass (d = -6)
    g.box(center - 2, sillY + 3, plane - dir * 6, center + 2, sillY + 6, plane - dir * 6, P.windowGlow, MAT_LAMP);

    glassRaw.push({
      gx: center + 0.5,
      gy: sillY + (h + 1) * 0.5,
      gz: plane - dir * 2.8 + 0.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [r4((wHalf * 2) * VS), r4(h * VS)],
      tint: 0xffe0a4,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xMin = dir > 0 ? plane - 7 : plane - 2;
    const xMax = dir > 0 ? plane + 2 : plane + 7;
    g.clearBox(xMin, sillY, center - wHalf, xMax, topY, center + wHalf);

    const s0 = dir > 0 ? plane - 1 : plane - 3;
    const s1 = dir > 0 ? plane + 3 : plane + 1;
    g.box(s0, sillY - 2, center - wHalf - 2, s1, sillY - 1, center + wHalf + 2, P.plinthTrim, MAT_ASHLAR);
    g.box(s0, topY + 1, center - wHalf - 2, s1, topY + 3, center + wHalf + 2, P.plinthTrim, MAT_ASHLAR);
    g.box(dir > 0 ? plane + 2 : plane - 3, topY + 2, center - 2, dir > 0 ? plane + 3 : plane - 2, topY + 4, center + 2, P.brass, MAT_BRASS);
    g.box(dir > 0 ? plane : plane - 1, sillY, center - wHalf - 2, dir > 0 ? plane + 1 : plane, topY, center - wHalf - 1, P.wallQuoin, MAT_ASHLAR);
    g.box(dir > 0 ? plane : plane - 1, sillY, center + wHalf + 1, dir > 0 ? plane + 1 : plane, topY, center + wHalf + 2, P.wallQuoin, MAT_ASHLAR);

    for (let bz = center - wHalf + 2; bz <= center + wHalf - 2; bz += 4) {
      g.box(plane, sillY, bz, plane, topY, bz, P.ironDark, MAT_FORGED);
    }
    g.box(plane, sillY + Math.floor(h * 0.35), center - wHalf, plane, sillY + Math.floor(h * 0.35), center + wHalf, P.ironDark, MAT_FORGED);
    g.box(plane, sillY + Math.floor(h * 0.7), center - wHalf, plane, sillY + Math.floor(h * 0.7), center + wHalf, P.ironDark, MAT_FORGED);
    g.box(plane, sillY + Math.floor(h * 0.35), center, plane, sillY + Math.floor(h * 0.35), center, P.brass, MAT_BRASS);
    g.box(plane - dir * 6, sillY + 3, center - 2, plane - dir * 6, sillY + 6, center + 2, P.windowGlow, MAT_LAMP);

    glassRaw.push({
      gx: plane - dir * 2.8 + 0.5,
      gy: sillY + (h + 1) * 0.5,
      gz: center + 0.5,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4((wHalf * 2) * VS), r4(h * VS)],
      tint: 0xffe0a4,
    });
  }
}

function addPierBannerZ(g, cx, wallZ, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodZ = wallZ + outDir * 4;
  const zMin = Math.min(wallZ, rodZ);
  const zMax = Math.max(wallZ, rodZ);
  // Iron rod & brackets FIRST
  g.box(cx - halfW - 1, rodY, rodZ, cx + halfW + 1, rodY + 1, rodZ, P.ironDark, MAT_IRON);
  g.box(cx - halfW + 1, rodY, zMin, cx - halfW + 2, rodY + 1, zMax, P.ironSteel, MAT_FORGED);
  g.box(cx + halfW - 2, rodY, zMin, cx + halfW - 1, rodY + 1, zMax, P.ironSteel, MAT_FORGED);
  // Brass suspension collars LAST at exact pin coords (t = -0.4, 0, +0.4)
  for (const t of [-0.4, 0, 0.4]) {
    const px = Math.round(cx + t * (banW / VS));
    g.box(px, rodY - 1, rodZ, px, rodY + 1, rodZ, P.brass, MAT_BRASS);
  }
  clothRaw.push({
    gx: cx + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: rodZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function addPierBannerX(g, cz, wallX, outDir, rodY, banW, banH, tint, P, clothRaw, phase) {
  const halfW = Math.round((banW / VS) * 0.5);
  const rodX = wallX + outDir * 4;
  const xMin = Math.min(wallX, rodX);
  const xMax = Math.max(wallX, rodX);
  g.box(rodX, rodY, cz - halfW - 1, rodX, rodY + 1, cz + halfW + 1, P.ironDark, MAT_IRON);
  g.box(xMin, rodY, cz - halfW + 1, xMax, rodY + 1, cz - halfW + 2, P.ironSteel, MAT_FORGED);
  g.box(xMin, rodY, cz + halfW - 2, xMax, rodY + 1, cz + halfW - 1, P.ironSteel, MAT_FORGED);
  for (const t of [-0.4, 0, 0.4]) {
    const pz = Math.round(cz + t * (banW / VS));
    g.box(rodX, rodY - 1, pz, rodX, rodY + 1, pz, P.brass, MAT_BRASS);
  }
  clothRaw.push({
    gx: rodX + 0.5,
    gy: rodY - (banH / VS) * 0.5 + 0.5,
    gz: cz + 0.5,
    rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [banW, banH],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makePalette();
  const glassRaw = [];
  const clothRaw = [];

  // =========================================================================
  // 1. DEEP RUSTICATED DARK-GRANITE VAULT PLINTH (y = 0..FLOOR1_Y -> minY = -1.0m)
  // =========================================================================
  g.box(PLAN_A - 12, 0, PLAN_C - 10, PLAN_B + 12, GRADE - 1, PLAN_D + 22, P.plinthDark, MAT_STONE);
  g.box(PLAN_A - 4, GRADE, PLAN_C - 4, PLAN_B + 4, FLOOR1_Y - 1, PLAN_D + 14, P.graniteXZ, MAT_STONE);
  // Checkered marble-and-granite banking hall floor deck (top voxel 19 -> air top 20 = +0.25m)
  for (let z = PLAN_C - 4; z <= PLAN_D + 14; z += 1) {
    for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
      const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      g.set(x, FLOOR1_Y, z, checker ? P.floorA(x, FLOOR1_Y, z) : P.floorB(x, FLOOR1_Y, z), MAT_ASHLAR);
    }
  }
  // Broad front granite entry steps (even air tops: 18 = +0.125m, 16 = 0.0m)
  g.box(PLAN_MID - 24, GRADE, PLAN_D + 15, PLAN_MID + 24, GRADE + 1, PLAN_D + 18, P.plinthTrim, MAT_ASHLAR);

  // =========================================================================
  // 2. 1F RUSTICATED GRANITE VAULT WALLS & 2F CLASSICAL DRESSED ASHLAR WALLS
  // =========================================================================
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + 5, P.graniteXY, MAT_STONE);
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_D - 5, PLAN_B, FLOOR2_Y, PLAN_D, P.graniteXY, MAT_STONE);
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_A + 5, FLOOR2_Y, PLAN_D, P.graniteZY, MAT_STONE);
  g.box(PLAN_B - 5, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, P.graniteZY, MAT_STONE);

  // Horizontal rusticated stone trim band at mid-1F and projecting 2F belt-course cornice
  g.box(PLAN_A - 1, FLOOR1_Y + 14, PLAN_C - 1, PLAN_B + 1, FLOOR1_Y + 15, PLAN_C + 1, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_A - 1, FLOOR1_Y + 14, PLAN_D - 1, PLAN_B + 1, FLOOR1_Y + 15, PLAN_D + 1, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_A - 1, FLOOR1_Y + 14, PLAN_C - 1, PLAN_A + 1, FLOOR1_Y + 15, PLAN_D + 1, P.plinthTrim, MAT_ASHLAR);
  g.box(PLAN_B - 1, FLOOR1_Y + 14, PLAN_C - 1, PLAN_B + 1, FLOOR1_Y + 15, PLAN_D + 1, P.plinthTrim, MAT_ASHLAR);

  g.box(PLAN_A - 3, FLOOR2_Y - 2, PLAN_C - 3, PLAN_B + 3, FLOOR2_Y + 1, PLAN_D + 3, P.plinthTrim, MAT_ASHLAR);
  g.clearBox(PLAN_A + 6, FLOOR1_Y + 1, PLAN_C + 6, PLAN_B - 6, FLOOR2_Y - 3, PLAN_D - 6);
  // 2F interior dark-walnut plank floor slab
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 1) {
    for (let x = PLAN_A + 6; x <= PLAN_B - 6; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? P.timberDark(x, FLOOR2_Y, z) : P.timberLight(x, FLOOR2_Y, z), MAT_TIMBER);
    }
  }

  // 2F Dressed Pale-Limestone Classical Counting-House Walls
  g.box(PLAN_A, FLOOR2_Y + 2, PLAN_C, PLAN_B, PLATE_Y, PLAN_C + 4, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, FLOOR2_Y + 2, PLAN_D - 4, PLAN_B, PLATE_Y, PLAN_D, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, FLOOR2_Y + 2, PLAN_C, PLAN_A + 4, PLATE_Y, PLAN_D, P.ashlarZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, FLOOR2_Y + 2, PLAN_C, PLAN_B, PLATE_Y, PLAN_D, P.ashlarZY, MAT_ASHLAR);
  g.clearBox(PLAN_A + 5, FLOOR2_Y + 1, PLAN_C + 5, PLAN_B - 5, PLATE_Y - 2, PLAN_D - 5);

  // Alternating corner quoins on all 4 corners
  addQuoinColumn(g, PLAN_A, PLAN_C, FLOOR1_Y + 1, PLATE_Y - 3, -1, -1, P.wallQuoin);
  addQuoinColumn(g, PLAN_B, PLAN_C, FLOOR1_Y + 1, PLATE_Y - 3, 1, -1, P.wallQuoin);
  addQuoinColumn(g, PLAN_A, PLAN_D, FLOOR1_Y + 1, PLATE_Y - 3, -1, 1, P.wallQuoin);
  addQuoinColumn(g, PLAN_B, PLAN_D, FLOOR1_Y + 1, PLATE_Y - 3, 1, 1, P.wallQuoin);

  // Monumental corbelled classical stone cornice & dentil molding at PLATE_Y
  for (let step = 0; step < 4; step += 1) {
    const ext = step + 1;
    const py = PLATE_Y - 3 + step;
    const col = step === 3 ? P.plinthTrim : P.graniteXY;
    const mat = step === 3 ? MAT_ASHLAR : MAT_STONE;
    g.box(PLAN_A - ext, py, PLAN_C - ext, PLAN_B + ext, py, PLAN_C + 2, col, mat);
    g.box(PLAN_A - ext, py, PLAN_D - 2, PLAN_B + ext, py, PLAN_D + ext, col, mat);
    g.box(PLAN_A - ext, py, PLAN_C - ext, PLAN_A + 2, py, PLAN_D + ext, col, mat);
    g.box(PLAN_B - 2, py, PLAN_C - ext, PLAN_B + ext, py, PLAN_D + ext, col, mat);
  }
  for (let x = PLAN_A - 1; x <= PLAN_B + 1; x += 6) {
    g.box(x, PLATE_Y - 6, PLAN_C - 3, x + 2, PLATE_Y - 4, PLAN_C - 1, P.plinthTrim, MAT_ASHLAR);
    g.box(x, PLATE_Y - 6, PLAN_D + 1, x + 2, PLATE_Y - 4, PLAN_D + 3, P.plinthTrim, MAT_ASHLAR);
  }
  for (let z = PLAN_C - 1; z <= PLAN_D + 1; z += 6) {
    g.box(PLAN_A - 3, PLATE_Y - 6, z, PLAN_A - 1, PLATE_Y - 4, z + 2, P.plinthTrim, MAT_ASHLAR);
    g.box(PLAN_B + 1, PLATE_Y - 6, z, PLAN_B + 3, PLATE_Y - 4, z + 2, P.plinthTrim, MAT_ASHLAR);
  }

  // =========================================================================
  // 3. TWIN-COLUMNED STONE PORTICO, GILDED EXCHANGE SCALES & VAULTED PORTAL
  // =========================================================================
  g.clearBox(PLAN_MID - 16, FLOOR1_Y + 1, PLAN_D - 7, PLAN_MID + 16, FLOOR1_Y + 30, PLAN_D + 4);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.55);
    g.clearBox(PLAN_MID + dx, FLOOR1_Y + 30, PLAN_D - 7, PLAN_MID + dx, FLOOR1_Y + 30 + ah, PLAN_D + 4);
  }
  const frontStamp = typedWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 29,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: P.plinthTrim,
    joint: P.ironDark,
    key: P.brass,
  });

  // Clear mid-1F belt course across portico reveal so outer jamb opens cleanly on both sides
  g.clearBox(PLAN_MID - 23, FLOOR1_Y + 1, PLAN_D + 1, PLAN_MID + 23, FLOOR1_Y + 30, PLAN_D + 3);

  // Static East leaf folded flush against East portico cheek (West leaf is separable kinetic `exchange_main_door_leaf`!)
  g.box(PLAN_MID + 17, FLOOR1_Y + 2, PLAN_D - 1, PLAN_MID + 23, FLOOR1_Y + 29, PLAN_D, P.ironDark, MAT_IRON);
  g.box(PLAN_MID + 18, FLOOR1_Y + 14, PLAN_D, PLAN_MID + 21, FLOOR1_Y + 16, PLAN_D, P.brass, MAT_BRASS);

  // Twin projecting fluted stone portico columns with brass collars & capitals (wide clear reveal >= 5 vox)
  for (const cx of [PLAN_MID - 25, PLAN_MID + 25]) {
    g.box(cx - 4, FLOOR1_Y + 1, PLAN_D + 8, cx + 4, FLOOR1_Y + 8, PLAN_D + 15, P.graniteXY, MAT_STONE);
    g.box(cx - 4, FLOOR1_Y + 8, PLAN_D + 7, cx + 4, FLOOR1_Y + 9, PLAN_D + 16, P.plinthTrim, MAT_ASHLAR);
    g.box(cx - 3, FLOOR1_Y + 10, PLAN_D + 9, cx + 3, FLOOR2_Y + 2, PLAN_D + 14, P.ashlarXY, MAT_ASHLAR);
    g.box(cx - 4, FLOOR2_Y + 2, PLAN_D + 8, cx + 4, FLOOR2_Y + 4, PLAN_D + 15, P.plinthTrim, MAT_ASHLAR);
    g.box(cx - 4, FLOOR2_Y + 4, PLAN_D + 8, cx + 4, FLOOR2_Y + 5, PLAN_D + 15, P.brass, MAT_BRASS);
  }
  // Portico entablature & classical triangular stone pediment
  g.box(PLAN_MID - 30, FLOOR2_Y + 5, PLAN_D, PLAN_MID + 30, FLOOR2_Y + 11, PLAN_D + 16, P.graniteXY, MAT_STONE);
  g.box(PLAN_MID - 31, FLOOR2_Y + 11, PLAN_D, PLAN_MID + 31, FLOOR2_Y + 12, PLAN_D + 17, P.plinthTrim, MAT_ASHLAR);
  for (let dx = -30; dx <= 30; dx += 1) {
    const py = FLOOR2_Y + 26 - Math.round(Math.abs(dx) * 0.48);
    g.box(PLAN_MID + dx, FLOOR2_Y + 12, PLAN_D, PLAN_MID + dx, py, PLAN_D + 14, P.ashlarXY, MAT_ASHLAR);
    g.box(PLAN_MID + dx, py, PLAN_D, PLAN_MID + dx, py + 1, PLAN_D + 16, P.plinthTrim, MAT_ASHLAR);
  }
  // Gilded Bronze Balance-Scale Exchange Crest in pediment tympanum
  const ey = FLOOR2_Y + 14;
  const ez = PLAN_D + 15;
  g.box(PLAN_MID - 1, ey, ez, PLAN_MID + 1, ey + 9, ez + 1, P.gold, MAT_BRASS);
  g.box(PLAN_MID - 9, ey + 7, ez, PLAN_MID + 9, ey + 8, ez + 1, P.gold, MAT_BRASS);
  g.box(PLAN_MID - 11, ey + 2, ez, PLAN_MID - 6, ey + 3, ez + 1, P.gold, MAT_BRASS);
  g.box(PLAN_MID + 6, ey + 2, ez, PLAN_MID + 11, ey + 3, ez + 1, P.gold, MAT_BRASS);
  g.box(PLAN_MID - 9, ey + 3, ez, PLAN_MID - 8, ey + 7, ez, P.brass, MAT_BRASS);
  g.box(PLAN_MID + 8, ey + 3, ez, PLAN_MID + 9, ey + 7, ez, P.brass, MAT_BRASS);

  // Warm gilded bronze entrance lanterns on portico columns
  for (const lx of [PLAN_MID - 25, PLAN_MID + 25]) {
    g.box(lx - 1, FLOOR1_Y + 26, PLAN_D + 15, lx + 1, FLOOR1_Y + 30, PLAN_D + 17, P.windowGlow, MAT_LAMP);
    g.box(lx - 2, FLOOR1_Y + 30, PLAN_D + 14, lx + 2, FLOOR1_Y + 31, PLAN_D + 18, P.ironDark, MAT_IRON);
    g.box(lx - 1, FLOOR1_Y + 25, PLAN_D + 15, lx + 1, FLOOR1_Y + 25, PLAN_D + 17, P.brass, MAT_BRASS);
  }

  // =========================================================================
  // 4. WEST GRANITE HEARTH CHIMNEY WITH CONTINUOUS HOLLOW SMOKE FLUE
  // =========================================================================
  const chX = CHIM.cx;
  const chZ = CHIM.cz;
  for (let y = 0; y <= PLATE_Y; y += 1) {
    const half = y < 44 ? 8 : y < 86 ? 7 : 6;
    const isStep = y === 44 || y === 86 || y === PLATE_Y;
    g.box(chX - half, y, chZ - half, chX + half, y, chZ + half, isStep ? P.plinthTrim : P.graniteZY, isStep ? MAT_ASHLAR : MAT_STONE);
  }
  for (let y = PLATE_Y + 1; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < CHIMNEY_TOP_Y - 4 ? 5 : 6;
    const isBand = y === 144 || y === 164 || y === CHIMNEY_TOP_Y;
    g.box(chX - half, y, chZ - half, chX + half, y, chZ + half, isBand ? P.ironDark : P.graniteZY, isBand ? MAT_FORGED : MAT_STONE);
  }
  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE
  g.clearBox(chX - CHIM.flueHalf, 26, chZ - CHIM.flueHalf, chX + CHIM.flueHalf, CHIMNEY_TOP_Y + 2, chZ + CHIM.flueHalf);
  // 2F Syndic Council Room hearth firebox opening
  g.clearBox(chX + 1, FLOOR2_Y + 2, chZ - 5, PLAN_A + 7, FLOOR2_Y + 18, chZ + 5);
  g.box(chX - 2, FLOOR2_Y + 2, chZ - 3, chX + 2, FLOOR2_Y + 5, chZ + 3, P.hearthGlow, MAT_LAMP);
  g.box(PLAN_A + 4, FLOOR2_Y + 19, chZ - 7, PLAN_A + 8, FLOOR2_Y + 21, chZ + 7, P.plinthTrim, MAT_ASHLAR);

  // =========================================================================
  // 5. HIPPED DARK-SLATE ROOF & CENTRAL OCTAGONAL GLAZED SKYLIGHT CUPOLA
  // =========================================================================
  const eaveA = PLAN_A - 5;
  const eaveB = PLAN_B + 5;
  const eaveC = PLAN_C - 5;
  const eaveD = PLAN_D + 5;
  const roofRise = ROOF_TOP_Y - PLATE_Y;

  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE_Y + dy;
    const t = dy / roofRise;
    const x0 = Math.round(eaveA + t * 44);
    const x1 = Math.round(eaveB - t * 44);
    const z0 = Math.round(eaveC + t * 24);
    const z1 = Math.round(eaveD - t * 24);
    const slateCol = (dy >> 1) % 2 === 0 ? P.slateLight : P.slateDark;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (x >= chX - 6 && x <= chX + 6 && z >= chZ - 6 && z <= chZ + 6) continue;
        const onEdge = x <= x0 + 2 || x >= x1 - 2 || z <= z0 + 2 || z >= z1 - 2;
        if (!onEdge && dy < roofRise) continue;
        const isCornerHip = (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1);
        g.set(x, y, z, isCornerHip ? P.brass(x, y, z) : slateCol(x, y, z), isCornerHip ? MAT_BRASS : MAT_TILE);
      }
    }
  }

  // Central Glazed Skylight Dome Cupola (0 occluded glass!)
  const cX0 = PLAN_MID - 20;
  const cX1 = PLAN_MID + 20;
  const cZ0 = PLAN_ZMID - 20;
  const cZ1 = PLAN_ZMID + 20;
  const drumTop = ROOF_TOP_Y + 14;

  g.clearBox(cX0 + 3, PLATE_Y - 2, cZ0 + 3, cX1 - 3, drumTop, cZ1 - 3);
  g.box(cX0, ROOF_TOP_Y - 2, cZ0, cX1, ROOF_TOP_Y + 2, cZ1, P.plinthTrim, MAT_ASHLAR);
  g.clearBox(cX0 + 3, ROOF_TOP_Y - 2, cZ0 + 3, cX1 - 3, ROOF_TOP_Y + 2, cZ1 - 3);
  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1], [PLAN_MID, cZ0], [PLAN_MID, cZ1], [cX0, PLAN_ZMID], [cX1, PLAN_ZMID]]) {
    g.box(px - 1, ROOF_TOP_Y + 2, pz - 1, px + 1, drumTop, pz + 1, P.ironDark, MAT_FORGED);
  }
  g.box(cX0 - 1, drumTop, cZ0 - 1, cX1 + 1, drumTop + 2, cZ1 + 1, P.brass, MAT_BRASS);
  g.clearBox(cX0 + 2, drumTop, cZ0 + 2, cX1 - 2, drumTop + 2, cZ1 - 2);
  // Subtle warm ceiling chandelier glow centered inside open cupola well
  g.box(PLAN_MID - 3, ROOF_TOP_Y + 4, PLAN_ZMID - 3, PLAN_MID + 3, ROOF_TOP_Y + 6, PLAN_ZMID + 3, P.windowGlow, MAT_LAMP);

  // Cupola skylight panes cleanly inset 2.5 vox inside the outer iron mullions (0 occlusion!)
  glassRaw.push({ gx: PLAN_MID + 0.5, gy: ROOF_TOP_Y + 8.5, gz: cZ1 - 2.5, rot: [0, 0, 0], size: [2.125, 0.6875], tint: 0xbce6f4 });
  glassRaw.push({ gx: PLAN_MID + 0.5, gy: ROOF_TOP_Y + 8.5, gz: cZ0 + 3.5, rot: [0, Math.PI, 0], size: [2.125, 0.6875], tint: 0xbce6f4 });
  glassRaw.push({ gx: cX0 + 3.5, gy: ROOF_TOP_Y + 8.5, gz: PLAN_ZMID + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [2.125, 0.6875], tint: 0xbce6f4 });
  glassRaw.push({ gx: cX1 - 2.5, gy: ROOF_TOP_Y + 8.5, gz: PLAN_ZMID + 0.5, rot: [0, Math.PI * 0.5, 0], size: [2.125, 0.6875], tint: 0xbce6f4 });

  // Stepped octagonal gilded-rib dome cap & bronze spire finial
  const domeRise = CUPOLA_TOP_Y - (drumTop + 2);
  for (let dy = 0; dy <= domeRise; dy += 1) {
    const y = drumTop + 2 + dy;
    const r = Math.max(2, Math.round(20 * Math.cos((dy / domeRise) * Math.PI * 0.48)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.42)) continue;
        const onShell = dy >= domeRise - 4 || Math.max(Math.abs(dx), Math.abs(dz)) >= r - 3 || Math.abs(dx) + Math.abs(dz) >= Math.round(r * 1.42) - 3;
        if (!onShell) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        g.set(PLAN_MID + dx, y, PLAN_ZMID + dz, isRib ? P.brass(PLAN_MID + dx, y, PLAN_ZMID + dz) : P.slateDark(PLAN_MID + dx, y, PLAN_ZMID + dz), isRib ? MAT_BRASS : MAT_TILE);
      }
    }
  }
  g.box(PLAN_MID - 1, CUPOLA_TOP_Y + 1, PLAN_ZMID - 1, PLAN_MID + 1, CUPOLA_TOP_Y + 8, PLAN_ZMID + 1, P.gold, MAT_BRASS);

  // =========================================================================
  // 6. FOUR-FACADE STEPPED PILASTERS, BARRED SECURITY WINDOWS & PIER BANNERS
  // =========================================================================
  const rearStamp = typedWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  for (const px of [PLAN_A + 5, PLAN_A + 44, PLAN_B - 44, PLAN_B - 5]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: P.graniteXY, trim: P.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: P.graniteXY, trim: P.plinthTrim });
  }
  steppedPier(rearStamp, { center: PLAN_MID, base: GRADE, spring: PLATE_Y - 6, half: 5, stone: P.graniteXY, trim: P.plinthTrim });
  for (const pz of [PLAN_C + 5, PLAN_ZMID, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: P.graniteZY, trim: P.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: P.graniteZY, trim: P.plinthTrim });
  }

  for (const wx of [PLAN_A + 25, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'front', PLAN_D, wx, FLOOR1_Y + 16, 8, 24, P, glassRaw);
    carveIrongrateWindow(g, 'front', PLAN_D, wx, FLOOR2_Y + 12, 8, 24, P, glassRaw);
  }
  for (const wx of [PLAN_A + 25, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'rear', PLAN_C, wx, FLOOR2_Y + 12, 7, 24, P, glassRaw);
  }
  for (const wx of [PLAN_A + 25, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 16, 7, 22, P, glassRaw);
  }
  for (const wz of [56, 104]) {
    carveIrongrateWindow(g, 'right', PLAN_B, wz, FLOOR1_Y + 16, 8, 24, P, glassRaw);
    carveIrongrateWindow(g, 'right', PLAN_B, wz, FLOOR2_Y + 12, 8, 24, P, glassRaw);
  }
  carveIrongrateWindow(g, 'left', PLAN_A, 104, FLOOR1_Y + 16, 8, 24, P, glassRaw);
  carveIrongrateWindow(g, 'left', PLAN_A, 104, FLOOR2_Y + 12, 8, 24, P, glassRaw);

  // 6 Pier-Mounted Deep-Teal & Gold Exchange Banners (centered squarely on stepped piers!)
  const BAN_ROD_Y = FLOOR2_Y + 38;
  addPierBannerZ(g, PLAN_A + 44, PLAN_D, 1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerTeal, P, clothRaw, 0.0);
  addPierBannerZ(g, PLAN_B - 44, PLAN_D, 1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerGold, P, clothRaw, 0.8);
  addPierBannerZ(g, PLAN_A + 44, PLAN_C, -1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerTeal, P, clothRaw, 1.6);
  addPierBannerZ(g, PLAN_B - 44, PLAN_C, -1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerGold, P, clothRaw, 2.4);
  addPierBannerX(g, PLAN_ZMID, PLAN_A, -1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerTeal, P, clothRaw, 3.2);
  addPierBannerX(g, PLAN_ZMID, PLAN_B, 1, BAN_ROD_Y, 0.56, 1.75, PAL_HEX.bannerGold, P, clothRaw, 4.0);

  // =========================================================================
  // 7. INTERIOR BRASS-TRIMMED TELLER ARCADE, BULLION VAULT & 2F COUNCIL ROOM
  // =========================================================================
  g.box(46, FLOOR1_Y + 1, 80, 130, FLOOR1_Y + 14, 86, P.timberDark, MAT_TIMBER);
  g.box(45, FLOOR1_Y + 14, 79, 131, FLOOR1_Y + 16, 87, P.plinthTrim, MAT_ASHLAR);
  for (let gx = 48; gx <= 128; gx += 4) {
    const isPassWindow = Math.abs(gx - 68) <= 4 || Math.abs(gx - 94) <= 4 || Math.abs(gx - 116) <= 4;
    g.box(gx, FLOOR1_Y + (isPassWindow ? 22 : 16), 82, gx, FLOOR1_Y + 34, 83, P.ironDark, MAT_FORGED);
  }
  g.box(46, FLOOR1_Y + 33, 81, 130, FLOOR1_Y + 35, 84, P.brass, MAT_BRASS);
  // Static flanking balance scales (central station at x=94 hosts separable kinetic `exchange_scales_beam`!)
  for (const sx of [68, 116]) {
    g.box(sx - 1, FLOOR1_Y + 17, 81, sx + 1, FLOOR1_Y + 21, 82, P.gold, MAT_BRASS);
    g.box(sx - 3, FLOOR1_Y + 19, 81, sx + 3, FLOOR1_Y + 20, 82, P.gold, MAT_BRASS);
  }
  // Static base pedestal for central kinetic balance scales
  g.box(93, FLOOR1_Y + 17, 81, 95, FLOOR1_Y + 20, 83, P.brass, MAT_BRASS);
  // Green banker lamps along teller counter
  for (const bx of [54, 124]) {
    g.box(bx - 1, FLOOR1_Y + 17, 83, bx + 1, FLOOR1_Y + 19, 85, P.brass, MAT_BRASS);
    g.box(bx - 1, FLOOR1_Y + 20, 83, bx + 1, FLOOR1_Y + 21, 85, P.greenLampGlow, MAT_LAMP);
  }

  // 1F Rear Thick-Walled Granite Bullion Vault (x = 56..118, z = 38..66)
  g.box(56, FLOOR1_Y + 1, 62, 118, FLOOR2_Y - 3, 66, P.graniteXY, MAT_STONE);
  g.box(56, FLOOR1_Y + 1, 38, 60, FLOOR2_Y - 3, 66, P.graniteZY, MAT_STONE);
  g.box(114, FLOOR1_Y + 1, 38, 118, FLOOR2_Y - 3, 66, P.graniteZY, MAT_STONE);
  g.clearBox(78, FLOOR1_Y + 1, 60, 96, FLOOR1_Y + 30, 68);
  g.box(76, FLOOR1_Y + 30, 61, 98, FLOOR1_Y + 33, 67, P.ironDark, MAT_FORGED);
  // Stacked gold bullion ingots & bullion strongbox base (lid is kinetic `exchange_bullion_chest_lid`!)
  g.box(64, FLOOR1_Y + 1, 39, 80, FLOOR1_Y + 8, 48, P.gold, MAT_BRASS);
  g.box(66, FLOOR1_Y + 9, 41, 78, FLOOR1_Y + 13, 46, P.gold, MAT_BRASS);
  g.box(92, FLOOR1_Y + 1, 39, 108, FLOOR1_Y + 8, 48, P.timberDark, MAT_TIMBER);
  g.box(92, FLOOR1_Y + 4, 39, 108, FLOOR1_Y + 5, 48, P.silver, MAT_FORGED);

  // Solid L-shaped interior granite staircase along NE walls (dy=2, alternating run=3,2; even tops)
  // Run 1 (South -> North): x = 156..170, 20 steps from z = 104 down to z = 55 -> corner landing z = 40..54 (topVox 59 -> air 60)
  // Run 2 (East -> West): z = 40..54, 6 steps from x = 155 down to x = 141 -> 2F landing x <= 140 (air 74)
  g.clearBox(156, FLOOR2_Y - 3, 40, 170, FLOOR2_Y + 34, 92);
  g.clearBox(141, FLOOR2_Y - 3, 40, 155, FLOOR2_Y + 34, 54);
  // Solid landing fascia under west edge of 2F stairwell opening (bottom <= top step 72)
  g.box(137, FLOOR2_Y - 3, 40, 140, FLOOR2_Y, 54, P.plinthTrim, MAT_ASHLAR);
  let curZ = 104;
  for (let i = 0; i < 19; i += 1) {
    const run = (i % 2 === 0) ? 3 : 2;
    const tz1 = curZ;
    const tz0 = tz1 - run + 1;
    const topVox = FLOOR1_Y + 2 + i * 2; // 21, 23, ..., 57 (air top 22..58 even)
    g.box(156, FLOOR1_Y + 1, tz0, 170, topVox, tz1, i % 2 === 0 ? P.floorA : P.plinthTrim, MAT_ASHLAR);
    curZ = tz0 - 1;
  }
  // Corner turn landing (z = 40..56, x = 156..170, topVox 59 -> air 60 even)
  g.box(156, FLOOR1_Y + 1, 40, 170, 59, curZ, P.floorA, MAT_ASHLAR);
  let curX = 155;
  for (let j = 0; j < 6; j += 1) {
    const run = (j % 2 === 0) ? 3 : 2;
    const tx1 = curX;
    const tx0 = tx1 - run + 1;
    const topVox = 61 + j * 2; // 61, 63, ..., 71 (air top 62..72 even, 2 vox below 2F air 74)
    g.box(tx0, FLOOR1_Y + 1, 40, tx1, topVox, 54, j % 2 === 0 ? P.plinthTrim : P.floorA, MAT_ASHLAR);
    curX = tx0 - 1;
  }
  // 2F iron-and-brass stairwell balustrade strictly outside stairwell clearance
  for (let bz = 55; bz <= 92; bz += 4) {
    g.box(154, FLOOR2_Y + 1, bz, 155, FLOOR2_Y + 11, bz, P.ironDark, MAT_IRON);
  }
  g.box(154, FLOOR2_Y + 11, 55, 155, FLOOR2_Y + 12, 92, P.brass, MAT_BRASS);
  for (let bx = 141; bx <= 155; bx += 4) {
    g.box(bx, FLOOR2_Y + 1, 55, bx, FLOOR2_Y + 11, 56, P.ironDark, MAT_IRON);
  }
  g.box(141, FLOOR2_Y + 11, 55, 155, FLOOR2_Y + 12, 56, P.brass, MAT_BRASS);

  // 2F Syndic Counting & Council Chamber Table + Warm Banker Lamp
  g.box(PLAN_MID - 18, FLOOR2_Y + 1, PLAN_ZMID - 10, PLAN_MID + 14, FLOOR2_Y + 10, PLAN_ZMID + 10, P.timberDark, MAT_TIMBER);
  g.box(PLAN_MID - 19, FLOOR2_Y + 10, PLAN_ZMID - 11, PLAN_MID + 15, FLOOR2_Y + 11, PLAN_ZMID + 11, P.tealCloth, MAT_SILK);
  g.box(PLAN_MID - 2, FLOOR2_Y + 12, PLAN_ZMID - 2, PLAN_MID + 2, FLOOR2_Y + 15, PLAN_ZMID + 2, P.windowGlow, MAT_LAMP);

  // Final re-clear pass on front entrance, vault entrance & hollow chimney flue
  g.clearBox(PLAN_MID - 16, FLOOR1_Y + 1, PLAN_D - 7, PLAN_MID + 16, FLOOR1_Y + 30, PLAN_D + 1);
  g.clearBox(78, FLOOR1_Y + 1, 60, 96, FLOOR1_Y + 30, 68);
  g.clearBox(chX - CHIM.flueHalf, 26, chZ - CHIM.flueHalf, chX + CHIM.flueHalf, CHIMNEY_TOP_Y + 2, chZ + CHIM.flueHalf);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze(p.rot.map(r4)),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffe0a4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze(cp.rot.map(r4)),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.78).toFixed(2),
      })
    )
  );

  const mainDoorPos = Object.freeze([lx(PLAN_MID - 15), ly(FLOOR1_Y + 1), lz(PLAN_D + 1)]);
  const vaultDoorPos = Object.freeze([lx(96), ly(FLOOR1_Y + 1), lz(67)]);
  const scalesPos = Object.freeze([lx(94.5), ly(FLOOR1_Y + 21.5), lz(82.5)]);
  const chestLidPos = Object.freeze([lx(100), ly(FLOOR1_Y + 9), lz(39.5)]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const kineticChildren = buildExchangeKineticSubmeshes(P, mainDoorPos, vaultDoorPos, scalesPos, chestLidPos, finishOpts);
  const mainDoorBounds = computeKineticBounds(kineticChildren[0].buffers, mainDoorPos);
  const vaultDoorBounds = computeKineticBounds(kineticChildren[1].buffers, vaultDoorPos);
  const chestLidBounds = computeKineticBounds(kineticChildren[3].buffers, chestLidPos);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      id: MAIN_DOOR_NODE,
      node: MAIN_DOOR_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: mainDoorPos,
      ...(mainDoorBounds ? { bounds: mainDoorBounds } : {}),
      amplitude: 1.48,
      speed: 1.4,
    }),
    Object.freeze({
      id: VAULT_DOOR_NODE,
      node: VAULT_DOOR_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaultDoorPos,
      ...(vaultDoorBounds ? { bounds: vaultDoorBounds } : {}),
      amplitude: 1.35,
      speed: 1.05,
    }),
    Object.freeze({
      id: SCALES_NODE,
      node: SCALES_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: scalesPos,
      amplitude: 0.12,
      speed: 1.35,
    }),
    Object.freeze({
      id: BULLION_CHEST_NODE,
      node: BULLION_CHEST_NODE,
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: chestLidPos,
      ...(chestLidBounds ? { bounds: chestLidBounds } : {}),
      amplitude: 1.2,
      speed: 1.3,
    }),
  ]);

  const halfWM = r4(((occ.maxVX - occ.minVX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxVZ - occ.minVZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(resolvedId, g, finishOpts, {
    spec,
    facadePlan,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-1.0m) for zero-drift slope-ready grounding
  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
    for (const buf of h.object3D.buffers) {
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.paletteAccentHex = shadeColorHex(PAL_HEX.bannerTeal, 0.94);
  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.buildingMeta = buildingMeta;
  h.colliders = colliders;
  h.architecture = architecture;
  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_DOOR_NODE,
    node: MAIN_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(PLAN_MID - 15), toLocalY(FLOOR1_Y + 1), toLocalZ(PLAN_D + 1)]),
    bounds: Object.freeze({
      min: Object.freeze([-1, 0.25, 2.6563]),
      max: Object.freeze([-0.75, 2.125, 3.2813]),
    }),
    amplitude: 1.48,
    speed: 1.4,
  }),
  Object.freeze({
    id: VAULT_DOOR_NODE,
    node: VAULT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(96), toLocalY(FLOOR1_Y + 1), toLocalZ(67)]),
    bounds: Object.freeze({
      min: Object.freeze([-0.8125, 0.25, -1.2188]),
      max: Object.freeze([-0.5625, 2, -0.5938]),
    }),
    amplitude: 1.35,
    speed: 1.05,
  }),
  Object.freeze({
    id: SCALES_NODE,
    node: SCALES_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(94.5), toLocalY(FLOOR1_Y + 21.5), toLocalZ(82.5)]),
    amplitude: 0.12,
    speed: 1.35,
  }),
  Object.freeze({
    id: BULLION_CHEST_NODE,
    node: BULLION_CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(100), toLocalY(FLOOR1_Y + 9), toLocalZ(39.5)]),
    bounds: Object.freeze({
      min: Object.freeze([-0.9688, 0.75, -2.9688]),
      max: Object.freeze([0.0312, 1, -2.2813]),
    }),
    amplitude: 1.2,
    speed: 1.3,
  }),
]);

// Reconciled union of la22 primary sockets + p3b legacy sockets (6 total)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'exchange_house_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
  }),
  Object.freeze({
    id: 'sock_exchange_portal',
    kind: 'portal',
    position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0.25, z: toLocalZ(PLAN_D) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0.25, z: toLocalZ(PLAN_D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0.25, z: toLocalZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0.25, z: toLocalZ(PLAN_D - 10) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_teller_counter',
    kind: 'counter',
    part: SCALES_NODE,
    position: Object.freeze({ x: toLocalX(94), y: 0.25, z: toLocalZ(84) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: 0.25, z: toLocalZ(94) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: 0.25, z: toLocalZ(86) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: 0.25, z: toLocalZ(96) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_vault_assay_station',
    kind: 'station',
    position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID + 8) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID + 16) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_bullion_strongbox',
    kind: 'storage',
    part: BULLION_CHEST_NODE,
    position: Object.freeze({ x: toLocalX(100), y: 0.25, z: toLocalZ(47) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: 0.25, z: toLocalZ(55) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: 0.25, z: toLocalZ(52) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: 0.25, z: toLocalZ(58) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_syndic_seat',
    kind: 'seat',
    position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID - 14) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID - 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID - 14) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 3.625, z: toLocalZ(PLAN_ZMID - 22) }) }),
    facingDeg: 0,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'shop_irongrate_exchange_house',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'irongrate_bullion_vault_strongbox',
    slots: 20,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'exchange_teller_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'exchange_house_station',
      at: Object.freeze([0, 0.25, 2.4375]),
    }),
    Object.freeze({
      id: 'exchange_front_door',
      kind: 'door',
      socket: 'sock_exchange_portal',
      node: MAIN_DOOR_NODE,
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR1_Y + 18), toLocalZ(PLAN_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'exchange_teller_counter',
      kind: 'counter',
      socket: 'sock_teller_counter',
      node: SCALES_NODE,
      at: Object.freeze([toLocalX(94), toLocalY(FLOOR1_Y + 16), toLocalZ(80)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'exchange_ledger_station',
      kind: 'station',
      domain: 'bullion_ledger_assay',
      socket: 'sock_vault_assay_station',
      node: VAULT_DOOR_NODE,
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 12), toLocalZ(PLAN_ZMID)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'exchange_bullion_strongbox',
      kind: 'storage',
      socket: 'sock_bullion_strongbox',
      node: BULLION_CHEST_NODE,
      at: Object.freeze([toLocalX(100), toLocalY(FLOOR1_Y + 9), toLocalZ(47)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['gold_bullion', 'silver_coin', 'promissory_note', 'gemstone']),
      slots: 20,
    }),
    Object.freeze({
      id: 'exchange_syndic_seat',
      kind: 'seat',
      socket: 'sock_syndic_seat',
      node: MAIN_DOOR_NODE,
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 8), toLocalZ(PLAN_ZMID - 14)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'rusticated_granite_vault_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.3438, y: ORIGIN_Y, z: -4.0313 }),
      max: Object.freeze({ x: 5.3438, y: -0.25, z: 4.0313 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'hipped_slate_cupola_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -4.75, y: 6.625, z: -3.5 }),
      max: Object.freeze({ x: 4.75, y: 10.6875, z: 2.75 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98151,
      domainId: 0,
      floorId: 0,
      ownerId: 9815,
      bottomY: ORIGIN_Y,
      topY: 0.25,
      y: 0.25,
      minX: -4.1875,
      maxX: 4.1875,
      minZ: -3.0,
      maxZ: 2.25,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98152,
      domainId: 0,
      floorId: 1,
      ownerId: 9815,
      bottomY: 3.4375,
      topY: 3.625,
      y: 3.625,
      minX: -4.1875,
      maxX: 4.1875,
      minZ: -3.0,
      maxZ: 2.25,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_exchange_apron',
      kind: 'street',
      at: Object.freeze([0, 0.125, 3.65625]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'bullion_strongbox_top',
      kind: 'decorative',
      at: Object.freeze([-0.4375, 0.75, -2.6875]),
    }),
    Object.freeze({
      id: 'council_table_top',
      kind: 'decorative',
      at: Object.freeze([0.5, 4.3125, -0.375]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'north_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0.25, -3.25]),
            Object.freeze([-1.5, 0.25, -3.25]),
            Object.freeze([1.5, 0.25, -3.25]),
            Object.freeze([3.5, 0.25, -3.25]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0.25, 2.5]),
            Object.freeze([3.5, 0.25, 2.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.375, 0.25, -2.0]),
            Object.freeze([4.375, 0.25, 1.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.6875, 11.6875, 8.0625], options: ['plan_primary', 'plan_alt'] },
    { id: 'exchange_stair', kind: 'stair', at: [2.625, 0.25, -0.4375], yaw: 0, sizeM: [3.25, 3.75, 5.5], options: ['stair_granite'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_granite', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'exchange_teller_hall_1f', floorId: 0, kind: 'hall', x: 0, z: 0.625, hx: 4.1875, hz: 1.625, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'bullion_vault_room_1f', floorId: 0, kind: 'gallery', x: -1.3125, z: -2.0, hx: 1.9375, hz: 0.875, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'syndic_counting_council_2f', floorId: 1, kind: 'gallery', x: 0, z: -0.375, hx: 4.1875, hz: 2.625, floorY: 3.625, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'vault_door', kind: 'doorway', from: 'exchange_teller_hall_1f', to: 'bullion_vault_room_1f', points: [[-1.25, 0.25, -0.875], [-1.25, 0.25, -1.9375]] },
        { id: 'exchange_stair', kind: 'stair', from: 'exchange_teller_hall_1f', to: 'syndic_counting_council_2f' },
      ],
      targets: [
        { id: 'teller_hall_focus', kind: 'room', at: [0, 0.25, 1.25] },
        { id: 'vault_focus', kind: 'room', at: [-1.25, 0.25, -1.9375] },
        { id: 'council_focus', kind: 'room', at: [0, 3.625, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'exchange_teller_hall_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'exchange_teller_hall_1f', floorId: 0, kind: 'hall', x: 0, z: 0.625, hx: 4.1875, hz: 1.625, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'bullion_vault_room_1f', floorId: 0, kind: 'gallery', x: -1.3125, z: -2.0, hx: 1.9375, hz: 0.875, floorY: 0.25, ceiling: 3.25 },
        { roomId: 'syndic_counting_council_2f', floorId: 1, kind: 'gallery', x: 0, z: -0.375, hx: 4.1875, hz: 2.625, floorY: 3.625, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'vault_door_alt', kind: 'doorway', from: 'exchange_teller_hall_1f', to: 'bullion_vault_room_1f', points: [[-1.25, 0.25, -0.875], [-1.25, 0.25, -1.9375]] },
        { id: 'exchange_stair', kind: 'stair', from: 'exchange_teller_hall_1f', to: 'syndic_counting_council_2f' },
      ],
      targets: [
        { id: 'teller_hall_focus', kind: 'room', at: [0.5, 0.25, 1.25] },
        { id: 'vault_focus', kind: 'room', at: [-1.25, 0.25, -1.9375] },
        { id: 'council_focus', kind: 'room', at: [-1.5, 3.625, 1.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'exchange_teller_hall_1f' }],
    },
    { id: 'stair_granite', kind: 'stair', widthM: 0.875, points: [[0.875, 0, 2.0], [0.875, 2.5, -2.0], [-0.875, 3.375, -2.0]] },
    { id: 'trim_granite', kind: 'wall', material: 'ashlar' },
    { id: 'trim_weathered', kind: 'wall', material: 'stone' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0.25, 3.625]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.architecture = architecture;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
