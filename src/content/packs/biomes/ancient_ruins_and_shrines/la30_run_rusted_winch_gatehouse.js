/**
 * c10_run_rusted_winch_gatehouse — 锈铁绞盘残破门楼遗迹 (Rusted-Winch Broken Drawbridge Gatehouse)
 * LA30 Seat 6 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded ashlar foundation (minY = -1.0m) spanning a dry-carved defensive moat trench
 *   (strictly zero baked water voxels; full waterBasin registration in spec and interiorMeta)
 * - Twin flanking fortified gatehouse towers (intact west tower with crenellated machicolations and
 *   fractured east tower with jagged moss-capped ruins), stepped buttresses, corner quoins, and leaded slits
 * - Vaulted central gatehouse passage with south/north sandstone archRings, raised jammed rusted-iron
 *   portcullis, and half-broken mossy oak drawbridge with diagonal iron lifting chains
 * - 2F winch chamber housing a massive rusted-iron toothed gear winch drum (metadata in kineticMetadata;
 *   kineticParts strictly empty), reachable via walkable west-tower stairs
 * - East tower 1F guardroom hearth with continuous hollow vertical smoke flue through the stone chimney cap
 * - 4 tattered crimson-and-ochre garrison banners (clothParts strictly pin: 'top')
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 184;
const H = 164;
const D = 152;

const CX = 92;
const CZ = 76;

const DECK_Y = 22;
const F2_FLOOR_Y = 80;

const WT_X0 = 16;
const WT_X1 = 64;
const ET_X0 = 120;
const ET_X1 = 168;
const T_Z0 = 22;
const T_Z1 = 104;

const MOAT_X0 = 10;
const MOAT_X1 = 174;
const MOAT_Z0 = 112;
const MOAT_Z1 = 146;
const MOAT_FLOOR_Y = 10;
const MOAT_RIM_Y = 20;

const CHIM_X0 = 164;
const CHIM_X1 = 176;
const CHIM_Z0 = 54;
const CHIM_Z1 = 72;
const CHIM_TOP_Y = 136;
const FLUE_X0 = 168;
const FLUE_X1 = 172;
const FLUE_Z0 = 61;
const FLUE_Z1 = 65;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS + ORIGIN_Y).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'gatehouse_dry_moat_trench',
  kind: 'dry_moat_trench',
  dryCarved: true,
  floorY: toWorldY(MOAT_FLOOR_Y),
  rimY: toWorldY(MOAT_RIM_Y),
  waterLevelY: toWorldY(MOAT_RIM_Y - 4),
  bounds: Object.freeze({
    minX: toWorldX(MOAT_X0 + 2),
    maxX: toWorldX(MOAT_X1 - 2),
    minY: toWorldY(MOAT_FLOOR_Y),
    maxY: toWorldY(MOAT_RIM_Y),
    minZ: toWorldZ(MOAT_Z0 + 2),
    maxZ: toWorldZ(MOAT_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(MOAT_X0 + 2),
    y: toWorldY(MOAT_FLOOR_Y + 2),
    z: toWorldZ(129),
    source: 'west_ravine_culvert',
  }),
  outlet: Object.freeze({
    x: toWorldX(MOAT_X1 - 2),
    y: toWorldY(MOAT_FLOOR_Y + 2),
    z: toWorldZ(129),
    target: 'east_drainage_ditch',
  }),
});

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'guardroom_ruined_hearth',
  roomId: 'east_tower_guardroom',
  kind: 'stone_wall_fireplace',
  firebox: Object.freeze({
    x: toWorldX(164),
    y: toWorldY(DECK_Y + 3),
    z: toWorldZ(63),
    minX: toWorldX(158),
    maxX: toWorldX(170),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 15),
    minZ: toWorldZ(58),
    maxZ: toWorldZ(68),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 5),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const entryId = 'c10_run_rusted_winch_gatehouse';

export const spec = Object.freeze({
  id: entryId,
  name: '锈绞吊桥台',
  nameEn: 'Rusted-Winch Broken Drawbridge Pier',
  buildingRole: 'subterranean_portal_stair',
  familyId: 'fam_c10_colossus_and_works',
  lore: '跨沟石砌桥头堡内留存锈死的大号铁齿绞盘与断垂粗链，残缺木桥板间长满潮湿水苔与野草。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  doorClearWidthM: 3.0,
  doorClearHeightM: 2.75,
  footprintMeters: Object.freeze({ width: 10.625, depth: 8.625 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    ashlarGrey: 0x938d82,
    ashlarMid: 0x7c766c,
    ashlarDark: 0x635f58,
    quoinPale: 0xbcb4a5,
    ditchStone: 0x46524e,
    mossDark: 0x49733c,
    mossBright: 0x628a46,
    rustIron: 0x6c3f2f,
    castIron: 0x3b3d46,
    verdigrisBronze: 0x528b76,
    oakOld: 0x5d3e2a,
    plankMoss: 0x6e5b3b,
    bannerCrimson: 0x7d2c2e,
    bannerOchre: 0x8a6d36,
    emberGlow: 0xff8438,
  }),
});

export const facadePlan = Object.freeze({
  style: 'first_age_fortified_bridgehead_gatehouse_ruin',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'dry_carved_moat_and_broken_oak_drawbridge',
        'grand_stone_arch_with_jammed_rusted_portcullis',
        'twin_flanking_towers_with_stepped_buttresses_and_quoins',
        'diagonal_rusted_drawbridge_chains_and_tattered_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_vaulted_exit_arch_and_machicolated_bridge',
        'twin_tower_rear_buttresses_and_leaded_embrasures',
        'exposed_2f_winch_gallery_archway',
        'tattered_garrison_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'intact_west_tower_stepped_buttresses_and_battered_plinth',
        'vertical_arrow_slits_and_leaded_watch_windows',
        'corbelled_machicolation_parapet_with_weathered_merlons',
        'moat_retaining_wing_wall',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'fractured_east_tower_with_jagged_mossy_battlements',
        'external_stepped_stone_chimney_with_hollow_flue',
        'stepped_buttresses_and_leaded_watch_windows',
        'fallen_ashlar_blocks_at_tower_base',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 3.0,
      clearHeightM: 2.75,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(24),
      maxX: toWorldX(38),
      minZ: toWorldZ(34),
      maxZ: toWorldZ(92),
      riseMeters: 3.625,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_gate_passage',
      name: '拱顶千斤闸门道',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(76),
      bounds: Object.freeze({
        minX: toWorldX(WT_X1),
        maxX: toWorldX(ET_X0),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(76),
        minZ: toWorldZ(T_Z0 + 4),
        maxZ: toWorldZ(T_Z1 - 4),
      }),
      features: Object.freeze([
        'jammed_rusted_iron_portcullis',
        'stone_ribbed_gate_vault',
        'broken_mossy_oak_drawbridge_approach',
      ]),
    }),
    Object.freeze({
      id: 'east_tower_guardroom',
      name: '东塔楼残破卫兵室',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(ET_X0 + 5),
        maxX: toWorldX(ET_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(T_Z0 + 5),
        maxZ: toWorldZ(T_Z1 - 5),
      }),
      features: Object.freeze([
        'guardroom_ruined_hearth',
        'weapon_rack_and_weathered_bench',
      ]),
    }),
    Object.freeze({
      id: 'upper_winch_chamber',
      name: '二楼锈铁绞盘机房',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(120),
      bounds: Object.freeze({
        minX: toWorldX(WT_X1 - 2),
        maxX: toWorldX(ET_X0 + 2),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(120),
        minZ: toWorldZ(T_Z0 + 8),
        maxZ: toWorldZ(T_Z1 - 8),
      }),
      features: Object.freeze([
        'rusted_iron_gear_winch_drum',
        'chain_ports_to_drawbridge_and_portcullis',
        'machicolation_parapet_walkway',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUARDROOM_HEARTH_SPEC]),
  }),
});

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: ashlar*, quoinPale, ditchStone; foliage_moss: moss*; forged_metal: rustIron, castIron, verdigrisBronze; timber_frame: oakOld, plankMoss
const SURF = Object.freeze({
  ashlarGrey: paint('ashlar', 0x938d82),
  ashlarMid: paint('ashlar', 0x7c766c),
  ashlarDark: paint('ashlar', 0x635f58),
  quoinPale: paint('ashlar', 0xbcb4a5),
  ditchStone: paint('ashlar', 0x46524e),
  mossDark: paint('fur', 0x49733c),
  mossBright: paint('fur', 0x628a46),
  rustIron: paint('metal', 0x6c3f2f),
  castIron: paint('metal', 0x3b3d46),
  verdigrisBronze: paint('metal', 0x528b76),
  oakOld: paint('timber', 0x5d3e2a),
  plankMoss: paint('timber', 0x6e5b3b),
});

function pickAshlar(y, coarse) {
  if (coarse) return SURF.ashlarGrey;
  const b = Math.floor(y / 6) % 3;
  if (b === 0) return SURF.ashlarGrey;
  if (b === 1) return SURF.ashlarMid;
  return SURF.ashlarDark;
}

function pickPlinth(y, coarse) {
  if (coarse) return SURF.ashlarDark;
  return Math.floor(y / 5) % 2 === 0 ? SURF.ashlarDark : SURF.ditchStone;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, key);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function setBandedAshlar(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    const col = pickAshlar(y, coarse);
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, 'ashlar');
      }
    }
  }
}

function setBandedPlinth(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    const col = pickPlinth(y, coarse);
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, 'stone');
      }
    }
  }
}

function addEmbrasureWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -5; d <= 2; d++) {
        if (face === 'front') g.clear(u, v, plane + d);
        else if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(plane - d, v, u);
      }
    }
  }

  // Pale sandstone sill, lintel & bevelled stone jambs
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, SURF.quoinPale, 'ashlar');
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, SURF.quoinPale, 'ashlar');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, SURF.ashlarMid, 'ashlar');
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, SURF.ashlarMid, 'ashlar');

  // Rusted iron security bar
  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, SURF.rustIron, 'iron');
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, SURF.rustIron, 'iron');
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0x7d9996,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0x7d9996,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x7d9996,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x7d9996,
    });
  }
}

function buildGatehouseVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Foundation (Y: 0..16) & Dry-Carved South Moat Trench (STRICTLY ZERO BAKED WATER VOXELS)
  setBandedPlinth(g, 8, 0, 12, 176, GROUND_Y, MOAT_Z0, coarse);
  // Moat floor slab (Y: 0..10) & perimeter retaining walls (Y: 10..20)
  setBandedPlinth(g, MOAT_X0, 0, MOAT_Z0, MOAT_X1, MOAT_FLOOR_Y, MOAT_Z1, coarse);
  setBandedPlinth(g, MOAT_X0, MOAT_FLOOR_Y, MOAT_Z0, MOAT_X0 + 2, MOAT_RIM_Y, MOAT_Z1, coarse);
  setBandedPlinth(g, MOAT_X1 - 2, MOAT_FLOOR_Y, MOAT_Z0, MOAT_X1, MOAT_RIM_Y, MOAT_Z1, coarse);
  setBandedPlinth(g, MOAT_X0, MOAT_FLOOR_Y, MOAT_Z1 - 2, MOAT_X1, MOAT_RIM_Y, MOAT_Z1, coarse);
  setBandedPlinth(g, MOAT_X0, MOAT_FLOOR_Y, MOAT_Z0, MOAT_X1, MOAT_RIM_Y, MOAT_Z0 + 2, coarse);
  // Ensure dry moat cavity is strictly air-filled (ZERO water voxels)
  clearBox(g, MOAT_X0 + 3, MOAT_FLOOR_Y + 1, MOAT_Z0 + 3, MOAT_X1 - 3, MOAT_RIM_Y + 2, MOAT_Z1 - 3);

  // Raised gatehouse platform & mossy stone bank (Y: 16..22)
  setBandedPlinth(g, 10, GROUND_Y, 14, 174, DECK_Y - 1, MOAT_Z0, coarse);
  setBox(g, 12, DECK_Y - 1, 16, 172, DECK_Y, MOAT_Z0 - 2, SURF.ashlarMid, 'ashlar');
  // Mossy apron along north and outer margins
  setBox(g, 12, DECK_Y, 15, 172, DECK_Y, 21, SURF.mossDark, 'foliage');
  // North stone approach steps
  setBandedPlinth(g, CX - 26, GROUND_Y, 12, CX + 26, DECK_Y - 1, 18, coarse);

  // 2. Half-Broken Mossy Oak Drawbridge Spanning Dry Moat (X: 66..118, Z: 104..148)
  // Twin stone bridge abutment piers inside dry moat
  setBandedPlinth(g, 66, MOAT_FLOOR_Y, 118, 74, DECK_Y - 2, 126, coarse);
  setBandedPlinth(g, 110, MOAT_FLOOR_Y, 118, 118, DECK_Y - 2, 126, coarse);
  setBandedPlinth(g, 66, MOAT_FLOOR_Y, 138, 74, DECK_Y - 2, 146, coarse);
  setBandedPlinth(g, 110, MOAT_FLOOR_Y, 138, 118, DECK_Y - 2, 146, coarse);

  // Heavy oak longitudinal stringer beams
  for (const bx of [68, 82, 102, 116]) {
    setBox(g, bx - 1, DECK_Y - 3, 104, bx + 1, DECK_Y - 1, 147, SURF.oakOld, 'timber');
  }
  // Crosswise weathered drawbridge planks with authentic ruin gaps & moss tufts
  for (let pz = 105; pz <= 146; pz += 4) {
    const col = pz % 8 === 0 ? SURF.plankMoss : SURF.oakOld;
    if (pz === 129 || pz === 133) {
      // Partially rotted/broken plank gap on right half
      setBox(g, 66, DECK_Y - 1, pz, 98, DECK_Y, pz + 2, col, 'timber');
    } else {
      setBox(g, 66, DECK_Y - 1, pz, 118, DECK_Y, pz + 2, col, 'timber');
    }
    if (!coarse && pz % 12 === 1) {
      setBox(g, 67, DECK_Y + 1, pz, 71, DECK_Y + 1, pz + 1, SURF.mossDark, 'foliage');
      setBox(g, 113, DECK_Y + 1, pz, 117, DECK_Y + 1, pz + 1, SURF.mossBright, 'foliage');
    }
  }
  // Rusted iron hinge straps & side curb rails
  setBox(g, 66, DECK_Y, 104, 68, DECK_Y + 2, 146, SURF.rustIron, 'iron');
  setBox(g, 116, DECK_Y, 104, 118, DECK_Y + 2, 146, SURF.rustIron, 'iron');

  // 3. Twin Flanking Fortified Towers (West: X 16..64 intact; East: X 120..168 fractured crown)
  // West Tower battered plinth & hollow shaft (Y: 22..134)
  setBandedPlinth(g, WT_X0 - 2, DECK_Y, T_Z0 - 2, WT_X1 + 2, 34, T_Z1 + 2, coarse);
  setBandedAshlar(g, WT_X0, 35, T_Z0, WT_X1, 134, T_Z1, coarse);
  clearBox(g, WT_X0 + 5, DECK_Y + 1, T_Z0 + 5, WT_X1 - 5, 132, T_Z1 - 5);
  // West Tower 2F oak floor slab
  setBox(g, WT_X0 + 5, F2_FLOOR_Y, T_Z0 + 5, WT_X1 - 5, F2_FLOOR_Y + 2, T_Z1 - 5, SURF.oakOld, 'timber');

  // West Tower corbelled machicolation parapet & crenellations (Y: 132..148)
  setBandedAshlar(g, WT_X0 - 2, 133, T_Z0 - 2, WT_X1 + 2, 140, T_Z1 + 2, coarse);
  clearBox(g, WT_X0 + 3, 135, T_Z0 + 3, WT_X1 - 3, 142, T_Z1 - 3);
  setBox(g, WT_X0 + 3, 132, T_Z0 + 3, WT_X1 - 3, 134, T_Z1 - 3, SURF.ashlarMid, 'ashlar');
  // Machicolation stone corbels around West Tower
  const mStep = coarse ? 12 : 8;
  for (let x = WT_X0; x <= WT_X1; x += mStep) {
    setBox(g, x, 129, T_Z0 - 2, x + 2, 133, T_Z0, SURF.ashlarDark, 'ashlar');
    setBox(g, x, 129, T_Z1, x + 2, 133, T_Z1 + 2, SURF.ashlarDark, 'ashlar');
  }
  for (let z = T_Z0; z <= T_Z1; z += mStep) {
    setBox(g, WT_X0 - 2, 129, z, WT_X0, 133, z + 2, SURF.ashlarDark, 'ashlar');
    setBox(g, WT_X1, 129, z, WT_X1 + 2, 133, z + 2, SURF.ashlarDark, 'ashlar');
  }
  // West Tower merlons (with one broken gap on NE corner for ruin character)
  for (let x = WT_X0 - 2; x <= WT_X1 + 2; x += 12) {
    setBox(g, x, 141, T_Z1, x + 6, 148, T_Z1 + 2, SURF.ashlarGrey, 'ashlar');
    if (x < WT_X1 - 12) {
      setBox(g, x, 141, T_Z0 - 2, x + 6, 148, T_Z0, SURF.ashlarGrey, 'ashlar');
    }
  }
  for (let z = T_Z0 - 2; z <= T_Z1 + 2; z += 12) {
    setBox(g, WT_X0 - 2, 141, z, WT_X0, 148, z + 6, SURF.ashlarGrey, 'ashlar');
    setBox(g, WT_X1, 141, z, WT_X1 + 2, 147, z + 6, SURF.ashlarGrey, 'ashlar');
  }

  // East Tower battered plinth & jagged fractured shaft (Y: 22..130)
  setBandedPlinth(g, ET_X0 - 2, DECK_Y, T_Z0 - 2, ET_X1 + 2, 34, T_Z1 + 2, coarse);
  setBandedAshlar(g, ET_X0, 35, T_Z0, ET_X1, 128, T_Z1, coarse);
  clearBox(g, ET_X0 + 5, DECK_Y + 1, T_Z0 + 5, ET_X1 - 5, 130, T_Z1 - 5);
  // Carve dramatic jagged collapse across the east/south crown of East Tower
  for (let z = T_Z0; z <= T_Z1; z++) {
    for (let x = ET_X0; x <= ET_X1; x++) {
      const dist = (x - ET_X0) * 0.45 + (z - T_Z0) * 0.25;
      const crownY = Math.round(128 - dist + 5 * Math.sin(x * 0.25) + 4 * Math.cos(z * 0.25));
      if (crownY < 128) {
        clearBox(g, x, crownY + 1, z, x, 132, z);
        if (x <= ET_X0 + 4 || x >= ET_X1 - 4 || z <= T_Z0 + 4 || z >= T_Z1 - 4) {
          g.set(x, crownY, z, (x + z) % 2 === 0 ? SURF.mossDark(x, crownY, z) : SURF.mossBright(x, crownY, z), 'foliage');
        }
      }
    }
  }
  // East Tower 2F partial ruined floor slab
  setBox(g, ET_X0 + 5, F2_FLOOR_Y, T_Z0 + 5, ET_X1 - 12, F2_FLOOR_Y + 2, T_Z1 - 16, SURF.oakOld, 'timber');

  // Pale sandstone corner quoins on both towers
  if (!coarse) {
    for (const [qx, qz] of [
      [WT_X0 - 1, T_Z0 - 1],
      [WT_X1 - 2, T_Z0 - 1],
      [WT_X0 - 1, T_Z1 - 2],
      [WT_X1 - 2, T_Z1 - 2],
      [ET_X0 - 1, T_Z0 - 1],
      [ET_X1 - 2, T_Z0 - 1],
      [ET_X0 - 1, T_Z1 - 2],
      [ET_X1 - 2, T_Z1 - 2],
    ]) {
      const topQ = qx >= ET_X0 ? 96 : 128;
      for (let y = 36; y <= topQ; y += 8) {
        setBox(g, qx, y, qz, qx + 3, y + 3, qz + 3, SURF.quoinPale, 'ashlar');
      }
    }
  }

  // Stepped Gothic Buttresses on all 4 outer facades
  const _frontStampRaw = wallFrame(g, 'front', T_Z1);
  const frontStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rearStampRaw = wallFrame(g, 'rear', T_Z0);
  const rearStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _leftStampRaw = wallFrame(g, 'left', WT_X0);
  const leftStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _leftStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rightStampRaw = wallFrame(g, 'right', ET_X1);
  const rightStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rightStampRaw(u0, v0, d0, u1, v1, d1, c, k);

  steppedPier(frontStamp, { center: 24, base: DECK_Y, spring: 108, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(frontStamp, { center: 56, base: DECK_Y, spring: 108, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(frontStamp, { center: 128, base: DECK_Y, spring: 96, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(frontStamp, { center: 160, base: DECK_Y, spring: 88, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });

  steppedPier(rearStamp, { center: 24, base: DECK_Y, spring: 108, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(rearStamp, { center: 56, base: DECK_Y, spring: 108, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(rearStamp, { center: 128, base: DECK_Y, spring: 102, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(rearStamp, { center: 160, base: DECK_Y, spring: 94, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });

  steppedPier(leftStamp, { center: 34, base: DECK_Y, spring: 110, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(leftStamp, { center: 63, base: DECK_Y, spring: 110, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(leftStamp, { center: 92, base: DECK_Y, spring: 110, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });

  steppedPier(rightStamp, { center: 34, base: DECK_Y, spring: 96, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });
  steppedPier(rightStamp, { center: 92, base: DECK_Y, spring: 88, half: 3, stone: SURF.ashlarMid, trim: SURF.quoinPale });

  // Leaded Embrasure Watch Windows on all 4 facades
  addEmbrasureWindow(g, 'front', T_Z1, 40, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'front', T_Z1, 40, 92, 10, 18, coarse, glassPanes);
  addEmbrasureWindow(g, 'front', T_Z1, 144, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'front', T_Z1, 144, 86, 10, 16, coarse, glassPanes);

  addEmbrasureWindow(g, 'rear', T_Z0, 40, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'rear', T_Z0, 40, 92, 10, 18, coarse, glassPanes);
  addEmbrasureWindow(g, 'rear', T_Z0, 144, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'rear', T_Z0, 144, 86, 10, 16, coarse, glassPanes);

  addEmbrasureWindow(g, 'left', WT_X0, 48, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'left', WT_X0, 78, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'left', WT_X0, 48, 92, 10, 18, coarse, glassPanes);
  addEmbrasureWindow(g, 'left', WT_X0, 78, 92, 10, 18, coarse, glassPanes);

  addEmbrasureWindow(g, 'right', ET_X1, 46, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'right', ET_X1, 80, 46, 8, 16, coarse, glassPanes);
  addEmbrasureWindow(g, 'right', ET_X1, 80, 86, 10, 16, coarse, glassPanes);

  // 4. Central Gatehouse Archway, Vaulted Passage, Jammed Portcullis & 2F Winch Chamber
  // Stone gatehouse bridge spanning X: 64..120, Z: 26..102, Y: 72..126
  setBandedAshlar(g, WT_X1, 72, T_Z0 + 4, ET_X0, 124, T_Z1 - 2, coarse);
  // Carve 2F Winch Chamber interior (open vaulted gallery for the giant winch)
  clearBox(g, WT_X1 + 2, F2_FLOOR_Y + 3, T_Z0 + 10, ET_X0 - 2, 118, T_Z1 - 8);
  setBox(g, WT_X1 + 1, F2_FLOOR_Y, T_Z0 + 8, ET_X0 - 1, F2_FLOOR_Y + 2, T_Z1 - 6, SURF.oakOld, 'timber');

  // Grand South & North Gate Portals (clear doorway width 3.0m, clear height >= 2.75m)
  const _gateSouthRaw = wallFrame(g, 'front', T_Z1 - 2);
  const gateSouthStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _gateSouthRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _gateNorthRaw = wallFrame(g, 'rear', T_Z0 + 4);
  const gateNorthStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _gateNorthRaw(u0, v0, d0, u1, v1, d1, c, k);
  archRing(gateSouthStamp, {
    center: CX,
    spring: 56,
    radius: 24,
    thickness: 4,
    depth: 5,
    stone: SURF.quoinPale,
    joint: SURF.ashlarDark,
    key: SURF.rustIron,
  });
  archRing(gateNorthStamp, {
    center: CX,
    spring: 56,
    radius: 24,
    thickness: 4,
    depth: 5,
    stone: SURF.quoinPale,
    joint: SURF.ashlarDark,
    key: SURF.rustIron,
  });
  // Carve clean vaulted passage through ground floor
  clearBox(g, WT_X1 + 2, DECK_Y + 1, T_Z0 + 2, ET_X0 - 2, 68, T_Z1);
  // Overhead stone vault ribs inside gate passage
  for (const rz of [42, 62, 82]) {
    setBox(g, WT_X1 + 2, 70, rz - 1, ET_X0 - 2, 73, rz + 1, SURF.ashlarDark, 'ashlar');
  }
  // Arched viewing/loading window openings on South & North faces of 2F Winch Chamber
  clearBox(g, CX - 14, 86, T_Z1 - 9, CX + 14, 110, T_Z1);
  clearBox(g, CX - 14, 86, T_Z0 + 2, CX + 14, 110, T_Z0 + 11);
  archRing(gateSouthStamp, {
    center: CX,
    spring: 98,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: SURF.quoinPale,
    joint: SURF.ashlarDark,
    key: SURF.rustIron,
  });
  archRing(gateNorthStamp, {
    center: CX,
    spring: 98,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: SURF.quoinPale,
    joint: SURF.ashlarDark,
    key: SURF.rustIron,
  });

  // Crenellated machicolation parapet atop central gatehouse (with fractured roof center)
  clearBox(g, CX - 12, 118, T_Z0 + 14, CX + 10, 128, T_Z1 - 12);
  for (let x = WT_X1 + 2; x <= ET_X0 - 6; x += 10) {
    if (x >= CX - 6 && x <= CX + 4) continue;
    setBox(g, x, 125, T_Z1 - 4, x + 5, 131, T_Z1 - 2, SURF.ashlarGrey, 'ashlar');
    setBox(g, x, 125, T_Z0 + 4, x + 5, 131, T_Z0 + 6, SURF.ashlarGrey, 'ashlar');
  }
  // Exposed weathered oak roof rafters across fractured top
  for (let rx = WT_X1 + 6; rx <= ET_X0 - 6; rx += 8) {
    setBox(g, rx, 119, T_Z0 + 8, rx + 1, 121, T_Z1 - 8, SURF.oakOld, 'timber');
  }

  // 5. Jammed Rusted Iron Portcullis (raised to Y=66 -> 2.75m clear headroom below!)
  for (let px = WT_X1 + 4; px <= ET_X0 - 4; px += 6) {
    setBox(g, px, 66, T_Z1 - 6, px + 1, 84, T_Z1 - 5, SURF.rustIron, 'iron');
    // Iron spike tips at bottom of portcullis
    setBox(g, px, 64, T_Z1 - 6, px, 65, T_Z1 - 5, SURF.castIron, 'iron');
  }
  for (const py of [68, 75, 82]) {
    setBox(g, WT_X1 + 3, py, T_Z1 - 6, ET_X0 - 3, py + 1, T_Z1 - 5, SURF.castIron, 'iron');
  }

  // 6. Monumental Rusted Iron & Oak Gear Winch in 2F Chamber (X: 68..116, Y: 92..100, Z: 58..66)
  // Twin cast-iron & stone winch A-frame stanchions
  for (const sx of [69, 115]) {
    setBox(g, sx - 2, F2_FLOOR_Y + 3, 56, sx + 2, 102, 68, SURF.castIron, 'iron');
  }
  // Main horizontal iron-banded oak winch drum
  setBox(g, 67, 94, 60, 117, 98, 64, SURF.oakOld, 'timber');
  for (let bx = 76; bx <= 108; bx += 8) {
    setBox(g, bx, 93, 59, bx + 1, 99, 65, SURF.rustIron, 'iron');
  }
  // Twin massive rusted-iron toothed cogwheels (radius 11 vox)
  for (const gx of [73, 111]) {
    const cSteps = coarse ? 16 : 32;
    for (let i = 0; i < cSteps; i++) {
      const a = (i / cSteps) * Math.PI * 2;
      const gy = Math.round(96 + Math.sin(a) * 10);
      const gz = Math.round(62 + Math.cos(a) * 10);
      setBox(g, gx - 1, gy - 1, gz - 1, gx + 1, gy + 1, gz + 1, SURF.rustIron, 'iron');
      if (i % 2 === 0) {
        const ty = Math.round(96 + Math.sin(a) * 12);
        const tz = Math.round(62 + Math.cos(a) * 12);
        setBox(g, gx, ty, tz, gx, ty, tz, SURF.castIron, 'iron');
      }
    }
    // 4 spokes
    setBox(g, gx, 86, 61, gx, 106, 63, SURF.castIron, 'iron');
    setBox(g, gx, 95, 52, gx, 97, 72, SURF.castIron, 'iron');
  }
  // Diagonal rusted iron drawbridge chains extending from south chain-ports to drawbridge curbs
  for (const cx of [70, 114]) {
    // Chain port openings
    clearBox(g, cx - 2, 82, T_Z1 - 6, cx + 2, 88, T_Z1 + 1);
    for (let t = 0; t <= 42; t += 2) {
      const cy = Math.round(84 - t * 1.45);
      const cz = Math.round(T_Z1 + t * 0.95);
      if (cy >= DECK_Y + 1 && cz <= 144) {
        setBox(g, cx - 1, cy, cz, cx, cy + 1, cz + 1, SURF.rustIron, 'iron');
      }
    }
  }

  // 7. East Tower 1F Guardroom Hearth & Continuous Hollow-Flue Chimney
  setBandedPlinth(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 66, CHIM_Z1, coarse);
  setBandedAshlar(g, CHIM_X0 + 1, 67, CHIM_Z0 + 2, CHIM_X1 - 1, CHIM_TOP_Y - 3, CHIM_Z1 - 2, coarse);
  setBox(g, CHIM_X0, CHIM_TOP_Y - 2, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y, CHIM_Z1 - 1, SURF.quoinPale, 'ashlar');
  // Guardroom interior firebox opening
  clearBox(g, 158, DECK_Y + 1, 59, 171, DECK_Y + 14, 67);
  setBox(g, 161, DECK_Y + 1, 61, 166, DECK_Y + 2, 65, SURF.castIron, 'iron');
  setBox(g, 162, DECK_Y + 2, 62, 165, DECK_Y + 3, 64, 0xff8438, 'emissive_rune');
  // CRITICAL: True continuous hollow vertical smoke flue from firebox through chimney cap
  clearBox(g, FLUE_X0, DECK_Y + 4, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 8. Interior Walkable Doorways & West Tower Staircase to 2F Winch Chamber
  // Ground floor doorways from central gate passage into West & East towers
  clearBox(g, WT_X1 - 6, DECK_Y + 1, 56, WT_X1 + 2, DECK_Y + 34, 70);
  clearBox(g, ET_X0 - 2, DECK_Y + 1, 56, ET_X0 + 6, DECK_Y + 34, 70);
  // 2F doorway from West Tower stair landing into Winch Chamber
  clearBox(g, WT_X1 - 6, F2_FLOOR_Y + 3, 56, WT_X1 + 3, F2_FLOOR_Y + 34, 70);

  // Walkable oak staircase inside West Tower (Y: 22..82)
  clearBox(g, 23, F2_FLOOR_Y, 32, 39, F2_FLOOR_Y + 4, 88);
  for (let s = 0; s < 20; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 88 - s * 3;
    setBox(g, 24, DECK_Y + 1, sz - 2, 38, sy + 2, sz, SURF.oakOld, 'timber');
    setBox(g, 38, sy + 2, sz - 2, 39, sy + 10, sz, SURF.rustIron, 'iron');
  }

  // Fallen ashlar rubble & creeping moss at east tower base
  setBandedAshlar(g, 169, DECK_Y, 96, 176, DECK_Y + 6, 104, coarse);
  setBandedAshlar(g, 166, DECK_Y, 104, 173, DECK_Y + 4, 109, coarse);
  if (!coarse) {
    setBox(g, 14, DECK_Y + 1, 40, 16, DECK_Y + 18, 56, SURF.mossDark, 'foliage');
    setBox(g, 168, DECK_Y + 1, 74, 170, DECK_Y + 16, 90, SURF.mossBright, 'foliage');
    setBox(g, 28, DECK_Y + 1, 20, 48, DECK_Y + 14, 22, SURF.mossDark, 'foliage');
  }

  // 9. Four Tattered Garrison Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(40), toWorldY(74), toWorldZ(T_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.75, 2.25],
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.25,
    },
    {
      position: [toWorldX(144), toWorldY(74), toWorldZ(T_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.75, 2.25],
      tint: 0x8a6d36,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.85,
    },
    {
      position: [toWorldX(40), toWorldY(74), toWorldZ(T_Z0 - 4)],
      rotation: [0, Math.PI, 0],
      size: [0.75, 2.25],
      tint: 0x8a6d36,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.1,
    },
    {
      position: [toWorldX(144), toWorldY(74), toWorldZ(T_Z0 - 4)],
      rotation: [0, Math.PI, 0],
      size: [0.75, 2.25],
      tint: 0x7d2c2e,
      pin: 'top',
      amplitude: 0.08,
      phase: 4.45,
    }
  );

  return { g, glassPanes, clothParts };
}

function shiftBuffersY(handle, deltaY) {
  if (!handle?.object3D?.buffers) return;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
    handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildGatehouseVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    winchIronDrum: Object.freeze({
      node: 'winch_iron_drum',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(96), toWorldZ(62)]),
      amplitudeRad: 0.028,
      speed: 0.55,
      locked: true,
      ruinMechanismState: 'jammed_chain_wedge',
    }),
  });

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.375,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  shiftBuffersY(handle, ORIGIN_Y);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":5},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":4.1},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":5},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1091,"y":0.375,"z":0.1125},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1091,"y":0.375,"z":-0.6375},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1091,"y":0.375,"z":0.1125},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0.375,"z":-0.065},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0.375,"z":-0.765},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0.375,"z":-0.065},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.775,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.975,"z":3.9},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.975,"z":3.05},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.975,"z":3.9},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,4.1]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1091,0.375,-0.6375],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0.375,-0.765],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.775,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.975,3.05]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,10.1125,9.3],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9266,0.5,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2477,0.5,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":3.23,"floorY":0.5,"ceiling":3.6},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":3.23,"floorY":0.5,"ceiling":3.6},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.9266,"z":0,"hx":2.0872,"hz":3.23,"floorY":4.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.1272,"z":0,"hx":1.8866,"hz":3.23,"floorY":4.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.883,0.5,0],[1.1839,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.883,4.25,0],[1.1839,4.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9266,0.5,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1272,0.5,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.9266,4.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.1272,4.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":3.23,"floorY":0.5,"ceiling":3.6},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":3.23,"floorY":0.5,"ceiling":3.6},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.2477,"z":0,"hx":1.7661,"hz":3.23,"floorY":4.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.8061,"z":0,"hx":2.2078,"hz":3.23,"floorY":4.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3647,0.5,0],[0.7022,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3647,4.25,0],[0.7022,4.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2477,0.5,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8061,0.5,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.2477,4.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.8061,4.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_rusted_winch_gatehouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_rusted_winch_gatehouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
