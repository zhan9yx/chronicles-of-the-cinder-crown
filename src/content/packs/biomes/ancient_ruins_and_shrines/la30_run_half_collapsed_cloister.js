/**
 * c10_run_half_collapsed_cloister — 半坍塌古修道院拱廊遗迹 (Half-Collapsed Vaulted Stone Cloister)
 * LA30 Seat 4 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded weathered ashlar plinth (minY = -1.0m) with ceremonial south and east stone steps
 * - L-wing Gothic vaulted sandstone cloister (intact north-west corner transitioning into dramatic
 *   half-collapsed eastern and southern bays with exposed terracotta brick vault ribs and cedar rafters)
 * - Rhythmic pointed/arched stone colonnade with stepped exterior buttresses, lancet leaded windows,
 *   sandstone voussoir arches, and cascading moss/ivy along damp masonry bases
 * - Courtyard garth with dry-carved stepped octagonal sandstone lavabo basin (strictly zero baked water
 *   voxels; full waterBasin registration in spec and interiorMeta)
 * - Open-sky vented stone vigil brazier in the cloister ambulatory and fractured south sanctuary portal
 *   with verdigris bronze bell and wind-tattered abbey banners (clothParts pin: 'top')
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 140;
const D = 168;

const CX = 96;
const CZ = 84;

const DECK_Y = 22;
const WALL_TOP_Y = 106;

const BASIN_CX = 104;
const BASIN_CZ = 94;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 33;
const BASIN_INNER_R = 12;

const BRAZIER_X = 34;
const BRAZIER_Z = 34;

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
  id: 'cloister_garth_lavabo_basin',
  kind: 'cloister_lavabo_fountain',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 3),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_CX - BASIN_INNER_R),
    maxX: toWorldX(BASIN_CX + BASIN_INNER_R),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_CZ - BASIN_INNER_R),
    maxZ: toWorldZ(BASIN_CZ + BASIN_INNER_R),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_CX),
    y: toWorldY(41),
    z: toWorldZ(BASIN_CZ),
    source: 'central_stone_lavabo_bronze_spouts',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_CX + BASIN_INNER_R),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(BASIN_CZ),
    target: 'garth_flagstone_drain_channel',
  }),
});

const BRAZIER_HEARTH_SPEC = Object.freeze({
  id: 'cloister_vigil_brazier',
  roomId: 'nw_vaulted_ambulatory',
  kind: 'open_stone_brazier',
  firebox: Object.freeze({
    x: toWorldX(BRAZIER_X),
    y: toWorldY(DECK_Y + 9),
    z: toWorldZ(BRAZIER_Z),
    minX: toWorldX(BRAZIER_X - 4),
    maxX: toWorldX(BRAZIER_X + 4),
    minY: toWorldY(DECK_Y + 6),
    maxY: toWorldY(DECK_Y + 12),
    minZ: toWorldZ(BRAZIER_Z - 4),
    maxZ: toWorldZ(BRAZIER_Z + 4),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(BRAZIER_X - 4),
    maxX: toWorldX(BRAZIER_X + 4),
    minZ: toWorldZ(BRAZIER_Z - 4),
    maxZ: toWorldZ(BRAZIER_Z + 4),
    bottomY: toWorldY(DECK_Y + 12),
    topY: toWorldY(H - 1),
  }),
  chimneyCapY: toWorldY(WALL_TOP_Y + 8),
});

export const entryId = 'c10_run_half_collapsed_cloister';

export const spec = Object.freeze({
  id: entryId,
  name: '半塌拱回廊',
  nameEn: 'Half-Collapsed Vaulted Stone Cloister',
  buildingRole: 'ruin_enclave',
  familyId: 'fam_c10_first_age_ruins',
  lore: '连绵砂岩拱券仅存半壁残廊，倾颓拱顶裸露楔形老砖，阴湿墙根铺满厚绒青苔与碎瓦。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 1,
  storyHeightsMeters: Object.freeze([4.5]),
  doorClearWidthM: 2.5,
  doorClearHeightM: 3.375,
  footprintMeters: Object.freeze({ width: 10.75, depth: 9.25 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    sandstone: 0xcbb089,
    sandstoneShade: 0xbba078,
    ashlarMid: 0x9e9585,
    ashlarDark: 0x6e685e,
    flagWalk: 0xa89f8e,
    flagGarth: 0x888173,
    terracotta: 0xa95a3d,
    terracottaDark: 0x8d472e,
    slateRoof: 0x4d5a66,
    mossDark: 0x365b32,
    mossBright: 0x669442,
    cedar: 0x66432d,
    verdigrisBronze: 0x4e8c78,
    bannerCream: 0xd9cdb8,
    emberGlow: 0xff9642,
  }),
});

export const facadePlan = Object.freeze({
  style: 'first_age_gothic_sandstone_cloister_ruin',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'monumental_sandstone_sanctuary_portal_arch',
        'fractured_bell_gable_with_verdigris_bell',
        'stepped_stone_entry_stairs',
        'ruined_arcade_wing_stubs_and_abbey_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'five_stepped_gothic_buttresses',
        'terracotta_stringcourse_and_water_table_plinth',
        'lancet_leaded_windows_and_fractured_east_bays',
        'cascading_moss_and_exposed_rafters',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'four_stepped_gothic_buttresses',
        'lancet_leaded_windows_with_stone_sills',
        'slate_lean_to_roof_transitioning_to_ruined_gable',
        'thick_base_moss_and_fallen_masonry',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'fractured_garden_perimeter_wall_with_pilasters',
        'east_courtyard_gateway_and_shrine_niche',
        'exposed_terracotta_vault_ribs_in_section',
        'fallen_voussoir_blocks_and_column_drums',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 1,
  storyHeightsMeters: Object.freeze([4.5]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(104),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.5,
      clearHeightM: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'nw_vaulted_ambulatory',
      name: '西北残存拱廊走道',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(92),
      bounds: Object.freeze({
        minX: toWorldX(22),
        maxX: toWorldX(126),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(92),
        minZ: toWorldZ(22),
        maxZ: toWorldZ(116),
      }),
      features: Object.freeze([
        'sandstone_ribbed_vault_bays',
        'exposed_terracotta_voussoir_arches',
        'cloister_vigil_brazier_under_vault_oculus',
      ]),
    }),
    Object.freeze({
      id: 'central_cloister_garth',
      name: '修道院青苔中庭',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(H - 1),
      bounds: Object.freeze({
        minX: toWorldX(52),
        maxX: toWorldX(168),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(H - 1),
        minZ: toWorldZ(52),
        maxZ: toWorldZ(144),
      }),
      features: Object.freeze([
        'dry_carved_octagonal_lavabo_basin',
        'cross_flagstone_paths_and_moss_beds',
        'fallen_column_drums_and_vault_rubble',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([BRAZIER_HEARTH_SPEC]),
  }),
});

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: sandstone*, ashlar*, flag*; roof_tile: terracotta*, slateRoof; foliage_moss: moss*; timber_frame: cedar; forged_metal: verdigrisBronze
const SURF = Object.freeze({
  sandstone: paint('ashlar', 0xcbb089),
  sandstoneShade: paint('ashlar', 0xbba078),
  sandstoneWarm: paint('ashlar', 0xa89b84),
  ashlarMid: paint('ashlar', 0x9e9585),
  ashlarDark: paint('ashlar', 0x6e685e),
  ashlarLight: paint('ashlar', 0x847d72),
  flagWalk: paint('ashlar', 0xa89f8e),
  flagGarth: paint('ashlar', 0x888173),
  terracotta: paint('tile', 0xa95a3d),
  terracottaDark: paint('tile', 0x8d472e),
  slateRoof: paint('tile', 0x4d5a66),
  mossDark: paint('fur', 0x365b32),
  mossBright: paint('fur', 0x669442),
  cedar: paint('timber', 0x66432d),
  verdigrisBronze: paint('metal', 0x4e8c78),
});

const SURF_MAT = new Map([
  [SURF.sandstone, 'ashlar'],
  [SURF.sandstoneShade, 'ashlar'],
  [SURF.sandstoneWarm, 'ashlar'],
  [SURF.ashlarMid, 'ashlar'],
  [SURF.ashlarDark, 'ashlar'],
  [SURF.ashlarLight, 'ashlar'],
  [SURF.flagWalk, 'ashlar'],
  [SURF.flagGarth, 'ashlar'],
  [SURF.terracotta, 'tile'],
  [SURF.terracottaDark, 'tile'],
  [SURF.slateRoof, 'tile'],
  [SURF.mossDark, 'foliage'],
  [SURF.mossBright, 'foliage'],
  [SURF.cedar, 'timber'],
  [SURF.verdigrisBronze, 'brass'],
]);

function pickSandstone(y, coarse) {
  if (coarse) return SURF.sandstone;
  const b = Math.floor(y / 6) % 3;
  if (b === 0) return SURF.sandstone;
  if (b === 1) return SURF.sandstoneShade;
  return SURF.sandstoneWarm;
}

function pickAshlar(y, coarse) {
  if (coarse) return SURF.ashlarDark;
  return Math.floor(y / 5) % 2 === 0 ? SURF.ashlarDark : SURF.ashlarLight;
}

function pickTerracotta(y, coarse) {
  if (coarse) return SURF.terracotta;
  return Math.floor(y / 3) % 2 === 0 ? SURF.terracotta : SURF.terracottaDark;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  const matKey = key === 'glow' ? 'emissive_rune' : (key || SURF_MAT.get(color) || 'ashlar');
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, matKey);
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

function setBandedSandstone(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    const col = pickSandstone(y, coarse);
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, 'ashlar');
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

function addLancetWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  // Carve deep splayed lancet opening
  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -6; d <= 2; d++) {
        if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'left') g.clear(plane - d, v, u);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(u, v, plane + d);
      }
    }
  }

  // Moulded sandstone sill, jambs, and gothic arch head
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, SURF.ashlarMid, undefined);
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, SURF.sandstone, undefined);
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, SURF.sandstone, undefined);
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, hw),
    thickness: 2,
    depth: 3,
    stone: SURF.sandstone,
    joint: SURF.ashlarDark,
    key: SURF.terracotta,
  });

  // Stone tracery mullion & iron grille bar
  if (!coarse) {
    stamp(uCenter, v0 + 1, -2, uCenter, v1 - 1, -1, SURF.ashlarMid, undefined);
    const vm = Math.floor((v0 + v1) * 0.52);
    stamp(u0 + 1, vm, -2, u1 - 1, vm, -1, SURF.verdigrisBronze, 'metal');
  }

  // Register weathered leaded glass pane
  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0x8fb8b0,
    });
  } else if (face === 'left') {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x8fb8b0,
    });
  }
}

function buildCloisterVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  const _normMat = (c, m) => (m === 'glow' ? 'emissive_rune' : m === 'wood' ? 'timber' : (m || SURF_MAT.get(c) || 'ashlar'));
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, _normMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, _normMat(c, m));
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep grounded foundation (Y: 0..16 = -1.0m to 0.0m) & raised stepped cloister platform (Y: 16..22)
  setBandedAshlar(g, 10, 0, 10, 182, GROUND_Y, 158, coarse);
  setBandedAshlar(g, 12, GROUND_Y, 12, 180, DECK_Y - 2, 156, coarse);
  // Flagstone ambulatory deck across full footprint
  setBox(g, 14, DECK_Y - 1, 14, 178, DECK_Y, 154, SURF.flagWalk, undefined);

  // Mossy courtyard garth & cross flagstone walkways
  setBox(g, 52, DECK_Y, 52, 168, DECK_Y, 144, SURF.mossDark, undefined);
  if (!coarse) {
    setBox(g, 58, DECK_Y, 58, 92, DECK_Y, 84, SURF.mossBright, undefined);
    setBox(g, 118, DECK_Y, 58, 160, DECK_Y, 84, SURF.mossBright, undefined);
    setBox(g, 58, DECK_Y, 106, 92, DECK_Y, 138, SURF.mossBright, undefined);
    setBox(g, 118, DECK_Y, 106, 160, DECK_Y, 138, SURF.mossBright, undefined);
  }
  // Cross flagstone paths meeting at the central lavabo basin
  setBox(g, 94, DECK_Y, 50, 114, DECK_Y + 1, 148, SURF.flagGarth, undefined);
  setBox(g, 50, DECK_Y, 86, 174, DECK_Y + 1, 102, SURF.flagGarth, undefined);

  // South & East stone entry stairs
  setBandedAshlar(g, 82, GROUND_Y, 155, 126, DECK_Y - 1, 160, coarse);
  setBandedAshlar(g, 86, GROUND_Y, 161, 122, DECK_Y - 3, 165, coarse);
  setBandedAshlar(g, 179, GROUND_Y, 82, 185, DECK_Y - 1, 106, coarse);
  setBandedAshlar(g, 186, GROUND_Y, 85, 189, DECK_Y - 3, 103, coarse);

  // 2. Dry-Carved Octagonal Sandstone Cloister Lavabo Basin (STRICTLY ZERO BAKED WATER VOXELS)
  const outerR = 17;
  const innerR = BASIN_INNER_R;
  for (let z = BASIN_CZ - outerR - 1; z <= BASIN_CZ + outerR + 1; z++) {
    for (let x = BASIN_CX - outerR - 1; x <= BASIN_CX + outerR + 1; x++) {
      const dx = Math.abs(x - BASIN_CX);
      const dz = Math.abs(z - BASIN_CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct <= outerR) {
        // Stepped outer stone rim
        setBox(g, x, DECK_Y + 1, z, x, BASIN_FLOOR_Y, z, SURF.ashlarMid, undefined);
        if (oct >= innerR) {
          setBandedSandstone(g, x, BASIN_FLOOR_Y + 1, z, x, BASIN_RIM_Y - 1, z, coarse);
          g.set(x, BASIN_RIM_Y, z, SURF.sandstone(x, BASIN_RIM_Y, z), 'ashlar');
        }
      }
      if (oct === outerR + 1) {
        g.set(x, BASIN_RIM_Y, z, SURF.sandstoneShade(x, BASIN_RIM_Y, z), 'ashlar');
        g.set(x, DECK_Y + 1, z, SURF.ashlarDark(x, DECK_Y + 1, z), 'ashlar');
      }
    }
  }
  // Central dry carved stone lavabo pedestal & verdigris bronze spout tips (no water!)
  for (let y = BASIN_FLOOR_Y + 1; y <= 46; y++) {
    const rad = y < 29 ? 4 : y < 37 ? 2 : y < 42 ? 5 : 2;
    const col = y >= 39 && y <= 41 ? SURF.ashlarMid : SURF.sandstone;
    setBox(g, BASIN_CX - rad, y, BASIN_CZ - rad, BASIN_CX + rad, y, BASIN_CZ + rad, col, undefined);
  }
  // 4 verdigris bronze fountain spouts + finial crown
  setBox(g, BASIN_CX - 6, 40, BASIN_CZ - 1, BASIN_CX + 6, 41, BASIN_CZ + 1, SURF.verdigrisBronze, 'metal');
  setBox(g, BASIN_CX - 1, 40, BASIN_CZ - 6, BASIN_CX + 1, 41, BASIN_CZ + 6, SURF.verdigrisBronze, 'metal');
  setBox(g, BASIN_CX - 1, 47, BASIN_CZ - 1, BASIN_CX + 1, 50, BASIN_CZ + 1, SURF.verdigrisBronze, 'metal');

  // 3. Outer North Cloister Wall (Z: 16..22, intact west -> fractured east)
  for (let x = 16; x <= 176; x++) {
    let topY = WALL_TOP_Y;
    if (x > 124) {
      const drop = (x - 124) * 1.15;
      const jag = Math.round(5 * Math.sin(x * 0.28) + 3 * Math.cos(x * 0.55));
      topY = Math.max(DECK_Y + 22, Math.round(WALL_TOP_Y - drop + jag));
    }
    setBandedSandstone(g, x, DECK_Y + 1, 16, x, topY, 22, coarse);
    // Moss cap on fractured ruined wall tops
    if (x > 124 && topY < WALL_TOP_Y - 4) {
      setBox(g, x, topY, 17, x, topY + 1, 21, x % 2 === 0 ? SURF.mossDark : SURF.mossBright, undefined);
    }
  }

  // 4. Outer West Cloister Wall (X: 16..22, intact north -> fractured south)
  for (let z = 16; z <= 150; z++) {
    let topY = WALL_TOP_Y;
    if (z > 106) {
      const drop = (z - 106) * 1.25;
      const jag = Math.round(5 * Math.cos(z * 0.3) + 3 * Math.sin(z * 0.6));
      topY = Math.max(DECK_Y + 24, Math.round(WALL_TOP_Y - drop + jag));
    }
    setBandedSandstone(g, 16, DECK_Y + 1, z, 22, topY, z, coarse);
    if (z > 106 && topY < WALL_TOP_Y - 4) {
      setBox(g, 17, topY, z, 21, topY + 1, z, z % 2 === 0 ? SURF.mossDark : SURF.mossBright, undefined);
    }
  }

  // Exterior moulded plinths & terracotta stringcourses on North & West walls
  setBandedAshlar(g, 14, DECK_Y + 1, 14, 177, DECK_Y + 9, 15, coarse);
  setBandedAshlar(g, 14, DECK_Y + 1, 14, 15, DECK_Y + 9, 151, coarse);
  setBox(g, 14, 76, 14, 126, 78, 15, SURF.terracotta, undefined);
  setBox(g, 14, 76, 14, 15, 78, 108, SURF.terracotta, undefined);

  // Exterior Stepped Gothic Buttresses (North & West)
  const rearStamp = wallFrame(g, 'rear', 16);
  for (const bx of [24, 52, 80, 108, 136, 164]) {
    const springH = bx <= 108 ? 90 : bx === 136 ? 76 : 56;
    steppedPier(rearStamp, { center: bx, base: DECK_Y + 1, spring: springH, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  }
  const leftStamp = wallFrame(g, 'left', 16);
  for (const bz of [24, 52, 80, 108, 136]) {
    const springH = bz <= 108 ? 90 : 62;
    steppedPier(leftStamp, { center: bz, base: DECK_Y + 1, spring: springH, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  }

  // Exterior Lancet Leaded Windows on intact North & West bays
  addLancetWindow(g, 'rear', 16, 38, 42, 10, 26, coarse, glassPanes);
  addLancetWindow(g, 'rear', 16, 66, 42, 10, 26, coarse, glassPanes);
  addLancetWindow(g, 'rear', 16, 94, 42, 10, 26, coarse, glassPanes);
  addLancetWindow(g, 'left', 16, 38, 42, 10, 26, coarse, glassPanes);
  addLancetWindow(g, 'left', 16, 66, 42, 10, 26, coarse, glassPanes);
  addLancetWindow(g, 'left', 16, 94, 42, 10, 26, coarse, glassPanes);

  // 5. Inner North & West Cloister Arcades with Exposed Terracotta Brick Vault Ribs
  // North arcade (Z: 48..52): 5 bays at X = 38, 66, 94, 122, 150
  const northPiers = [24, 52, 80, 108, 136, 164];
  const nArcadeStamp = wallFrame(g, 'front', 50);
  for (const px of northPiers) {
    const intact = px <= 136;
    const pierTop = px <= 108 ? 82 : px === 136 ? 70 : 48;
    // Low cloister plinth bench between piers (except entrance pass-throughs)
    setBandedAshlar(g, px - 4, DECK_Y + 1, 47, px + 4, DECK_Y + 6, 53, coarse);
    setBandedSandstone(g, px - 3, DECK_Y + 7, 48, px + 3, pierTop, 52, coarse);
    if (intact) {
      setBox(g, px - 4, pierTop, 47, px + 4, pierTop + 2, 53, SURF.ashlarMid, undefined);
    }
  }
  // Low stone parapet wall with coping along intact arcade bays (with walkthrough openings at X=94 & Z=94)
  setBandedSandstone(g, 56, DECK_Y + 1, 48, 76, DECK_Y + 13, 52, coarse);
  setBox(g, 55, DECK_Y + 14, 47, 77, DECK_Y + 15, 53, SURF.ashlarMid, undefined);
  setBandedSandstone(g, 112, DECK_Y + 1, 48, 132, DECK_Y + 13, 52, coarse);
  setBox(g, 111, DECK_Y + 14, 47, 133, DECK_Y + 15, 53, SURF.ashlarMid, undefined);

  // Arches & spandrels on North arcade bays 1..4 (bay 4 fractured)
  for (const [bIdx, bx] of [38, 66, 94, 122].entries()) {
    archRing(nArcadeStamp, {
      center: bx,
      spring: 68,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: SURF.sandstone,
      joint: SURF.ashlarDark,
      key: SURF.terracotta,
    });
    if (bIdx < 3) {
      // Intact spandrel & upper cornice beam
      setBandedSandstone(g, bx - 13, 81, 48, bx + 13, 92, 52, coarse);
      setBox(g, bx - 14, 92, 47, bx + 14, 94, 54, SURF.ashlarMid, undefined);
    } else {
      // Half-collapsed bay 4 spandrel exposing terracotta brick core
      setBox(g, bx - 13, 80, 48, bx - 2, 88, 52, SURF.terracotta, undefined);
    }
  }

  // West arcade (X: 48..52): bays at Z = 66, 94, 122
  const westPiers = [52, 80, 108, 136];
  const wArcadeStamp = wallFrame(g, 'right', 50);
  for (const pz of westPiers) {
    const pierTop = pz <= 108 ? 82 : 54;
    setBandedAshlar(g, 47, DECK_Y + 1, pz - 4, 53, DECK_Y + 6, pz + 4, coarse);
    setBandedSandstone(g, 48, DECK_Y + 7, pz - 3, 52, pierTop, pz + 3, coarse);
    if (pz <= 108) {
      setBox(g, 47, pierTop, pz - 4, 53, pierTop + 2, pz + 4, SURF.ashlarMid, undefined);
    }
  }
  setBandedSandstone(g, 48, DECK_Y + 1, 56, 52, DECK_Y + 13, 76, coarse);
  setBox(g, 47, DECK_Y + 14, 55, 53, DECK_Y + 15, 77, SURF.ashlarMid, undefined);

  for (const [bIdx, bz] of [66, 94].entries()) {
    archRing(wArcadeStamp, {
      center: bz,
      spring: 68,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: SURF.sandstone,
      joint: SURF.ashlarDark,
      key: SURF.terracotta,
    });
    if (bIdx === 0) {
      setBandedSandstone(g, 48, 81, bz - 13, 52, 92, bz + 13, coarse);
      setBox(g, 47, 92, bz - 14, 54, 94, bz + 14, SURF.ashlarMid, undefined);
    } else {
      setBox(g, 48, 80, bz - 13, 52, 88, bz + 4, SURF.terracotta, undefined);
    }
  }

  // 6. Exposed Terracotta Brick Barrel/Rib Vaults & Sloped Slate Roof (Intact NW -> Fractured E/S)
  // North wing vault (X: 22..126, Z: 22..48)
  for (let z = 22; z <= 48; z++) {
    const dz = z - 35;
    const archY = Math.round(78 + Math.sqrt(Math.max(0, 14 * 14 - dz * dz)));
    for (let x = 22; x <= 126; x++) {
      // Fracture the east end of the vault organically
      if (x > 110 && (x - 110) * 2 + Math.abs(dz) > 22) continue;
      // Leave open sky oculus directly above the vigil brazier at (34, 34)
      if (Math.abs(x - BRAZIER_X) <= 4 && Math.abs(z - BRAZIER_Z) <= 4) continue;
      const isRib = x % 14 <= 2;
      const col = isRib ? SURF.sandstone : pickTerracotta(archY + x, coarse);
      setBox(g, x, archY, z, x, archY + 2, z, col, undefined);
    }
  }
  // West wing vault (Z: 48..110, X: 22..48)
  for (let x = 22; x <= 48; x++) {
    const dx = x - 35;
    const archY = Math.round(78 + Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
    for (let z = 48; z <= 110; z++) {
      if (z > 96 && (z - 96) * 2 + Math.abs(dx) > 20) continue;
      const isRib = z % 14 <= 2;
      const col = isRib ? SURF.sandstone : pickTerracotta(archY + z, coarse);
      setBox(g, x, archY, z, x, archY + 2, z, col, undefined);
    }
  }

  // Sloped slate lean-to roof over intact North & West wings + exposed cedar rafters at broken edge
  for (let step = 0; step <= 38; step++) {
    const ry = 109 - Math.floor(step * 0.42);
    const rz = 15 + step;
    const xEnd = 114 - Math.floor(Math.sin(step * 0.25) * 4);
    setBox(g, 15, ry, rz, xEnd, ry + 1, rz, SURF.slateRoof, undefined);
    // Exposed weathered cedar roof rafters protruding past the fractured slate edge
    if (!coarse && step % 5 === 0) {
      setBox(g, xEnd + 1, ry - 1, rz, xEnd + 11, ry, rz + 1, SURF.cedar, 'wood');
    }
  }
  for (let step = 0; step <= 38; step++) {
    const ry = 109 - Math.floor(step * 0.42);
    const rx = 15 + step;
    const zEnd = 98 - Math.floor(Math.cos(step * 0.25) * 4);
    setBox(g, rx, ry, 46, rx, ry + 1, zEnd, SURF.slateRoof, undefined);
    if (!coarse && step % 5 === 0) {
      setBox(g, rx, ry - 1, zEnd + 1, rx + 1, ry, zEnd + 10, SURF.cedar, 'wood');
    }
  }

  // CRITICAL: Ensure the open-sky smoke vent above the vigil brazier is 100% clear through the slate roof
  clearBox(g, BRAZIER_X - 4, DECK_Y + 12, BRAZIER_Z - 4, BRAZIER_X + 4, H - 1, BRAZIER_Z + 4);
  // Stone rim curb around the roof oculus above the brazier
  setBox(g, BRAZIER_X - 6, 102, BRAZIER_Z - 6, BRAZIER_X + 6, 105, BRAZIER_Z - 5, SURF.ashlarMid, undefined);
  setBox(g, BRAZIER_X - 6, 102, BRAZIER_Z + 5, BRAZIER_X + 6, 105, BRAZIER_Z + 6, SURF.ashlarMid, undefined);
  setBox(g, BRAZIER_X - 6, 102, BRAZIER_Z - 6, BRAZIER_X - 5, 105, BRAZIER_Z + 6, SURF.ashlarMid, undefined);
  setBox(g, BRAZIER_X + 5, 102, BRAZIER_Z - 6, BRAZIER_X + 6, 105, BRAZIER_Z + 6, SURF.ashlarMid, undefined);

  // Carved stone & iron Vigil Brazier in NW ambulatory
  setBandedAshlar(g, BRAZIER_X - 4, DECK_Y + 1, BRAZIER_Z - 4, BRAZIER_X + 4, DECK_Y + 6, BRAZIER_Z + 4, coarse);
  setBox(g, BRAZIER_X - 5, DECK_Y + 6, BRAZIER_Z - 5, BRAZIER_X + 5, DECK_Y + 9, BRAZIER_Z + 5, SURF.verdigrisBronze, 'metal');
  clearBox(g, BRAZIER_X - 3, DECK_Y + 8, BRAZIER_Z - 3, BRAZIER_X + 3, DECK_Y + 10, BRAZIER_Z + 3);
  setBox(g, BRAZIER_X - 2, DECK_Y + 8, BRAZIER_Z - 2, BRAZIER_X + 2, DECK_Y + 9, BRAZIER_Z + 2, 0xff9642, 'glow');

  // 7. South Monumental Sanctuary Portal, Bell-Gable & Ruined Arcade Stubs (Z: 146..152)
  const frontStamp = wallFrame(g, 'front', 150);
  // Ruined west-south & east-south perimeter wall stubs with stepped buttresses
  for (let x = 16; x <= 82; x++) {
    const hY = x < 42 ? 56 : Math.round(46 + 8 * Math.sin(x * 0.18));
    setBandedSandstone(g, x, DECK_Y + 1, 146, x, hY, 151, coarse);
    setBox(g, x, hY, 147, x, hY + 1, 150, SURF.mossDark, undefined);
  }
  for (let x = 126; x <= 176; x++) {
    const hY = x > 152 ? 58 : Math.round(48 + 7 * Math.cos(x * 0.2));
    setBandedSandstone(g, x, DECK_Y + 1, 146, x, hY, 151, coarse);
    setBox(g, x, hY, 147, x, hY + 1, 150, SURF.mossBright, undefined);
  }
  steppedPier(frontStamp, { center: 34, base: DECK_Y + 1, spring: 54, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(frontStamp, { center: 62, base: DECK_Y + 1, spring: 50, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(frontStamp, { center: 146, base: DECK_Y + 1, spring: 52, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(frontStamp, { center: 168, base: DECK_Y + 1, spring: 56, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });

  // Twin Grand South Sanctuary Portal Piers (clear doorway X: 84..124 = 2.5m wide, Y: 22..76 = 3.375m high)
  steppedPier(frontStamp, { center: 80, base: DECK_Y + 1, spring: 84, half: 4, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(frontStamp, { center: 128, base: DECK_Y + 1, spring: 84, half: 4, stone: SURF.ashlarMid, trim: SURF.sandstone });
  archRing(frontStamp, {
    center: 104,
    spring: 68,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: SURF.sandstone,
    joint: SURF.ashlarDark,
    key: SURF.terracotta,
  });
  // Fractured Bell-Gable Pediment above South Portal + Hanging Verdigris Bronze Bell
  for (let row = 0; row < 20; row++) {
    const gy = 91 + row;
    const spanX = Math.max(6, 24 - row);
    setBandedSandstone(g, 104 - spanX, gy, 146, 104 + spanX, gy, 152, coarse);
  }
  // Open bell-cote arch inside pediment
  clearBox(g, 99, 93, 145, 109, 105, 153);
  setBox(g, 98, 103, 148, 110, 104, 150, SURF.cedar, 'wood');
  setBox(g, 101, 95, 147, 107, 102, 151, SURF.verdigrisBronze, 'metal');
  setBox(g, 102, 94, 148, 106, 95, 150, SURF.verdigrisBronze, 'metal');

  // Wind-tattered abbey cloth banners hanging from South Portal piers (strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(80), toWorldY(62), toWorldZ(154)],
      rotation: [0, 0, 0],
      size: [0.55, 1.8],
      tint: 0xd9cdb8,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.0,
    },
    {
      position: [toWorldX(128), toWorldY(62), toWorldZ(154)],
      rotation: [0, 0, 0],
      size: [0.55, 1.8],
      tint: 0xd9cdb8,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.4,
    },
    {
      position: [toWorldX(66), toWorldY(66), toWorldZ(53)],
      rotation: [0, 0, 0],
      size: [0.5, 1.5],
      tint: SURF.verdigrisBronze,
      pin: 'top',
      amplitude: 0.07,
      phase: 2.3,
    }
  );

  // 8. East Ruined Garden Perimeter Wall, Shrine Niche & East Gateway (X: 170..176)
  const rightStamp = wallFrame(g, 'right', 176);
  for (let z = 16; z <= 80; z++) {
    const hY = Math.round(54 + 10 * Math.cos(z * 0.14));
    setBandedSandstone(g, 170, DECK_Y + 1, z, 176, hY, z, coarse);
    setBox(g, 171, hY, z, 175, hY + 1, z, SURF.mossDark, undefined);
  }
  for (let z = 108; z <= 150; z++) {
    const hY = Math.round(52 + 8 * Math.sin(z * 0.17));
    setBandedSandstone(g, 170, DECK_Y + 1, z, 176, hY, z, coarse);
    setBox(g, 171, hY, z, 175, hY + 1, z, SURF.mossBright, undefined);
  }
  steppedPier(rightStamp, { center: 28, base: DECK_Y + 1, spring: 60, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(rightStamp, { center: 58, base: DECK_Y + 1, spring: 64, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(rightStamp, { center: 80, base: DECK_Y + 1, spring: 72, half: 4, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(rightStamp, { center: 108, base: DECK_Y + 1, spring: 72, half: 4, stone: SURF.ashlarMid, trim: SURF.sandstone });
  steppedPier(rightStamp, { center: 138, base: DECK_Y + 1, spring: 58, half: 3, stone: SURF.ashlarMid, trim: SURF.sandstone });
  // East gateway stone arch
  archRing(rightStamp, {
    center: 94,
    spring: 62,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: SURF.sandstone,
    joint: SURF.ashlarDark,
    key: SURF.terracotta,
  });
  // Recessed shrine tablet in east wall (Z: 36..50)
  clearBox(g, 172, 34, 38, 177, 50, 48);
  setBox(g, 171, 36, 40, 172, 48, 46, SURF.verdigrisBronze, 'metal');

  // 9. Fallen Masonry Rubble, Broken Column Drums & Lush Creeping Moss
  // Fallen column drums & terracotta shards in SE/NE ruined zones
  setBandedSandstone(g, 140, DECK_Y + 1, 56, 154, DECK_Y + 7, 62, coarse);
  setBandedSandstone(g, 146, DECK_Y + 1, 64, 152, DECK_Y + 5, 70, coarse);
  setBox(g, 134, DECK_Y + 1, 60, 139, DECK_Y + 3, 66, SURF.terracotta, undefined);
  setBandedSandstone(g, 58, DECK_Y + 1, 122, 68, DECK_Y + 6, 130, coarse);
  setBox(g, 68, DECK_Y + 1, 126, 74, DECK_Y + 3, 132, SURF.terracotta, undefined);
  setBox(g, 142, DECK_Y + 1, 124, 156, DECK_Y + 5, 132, SURF.ashlarMid, undefined);
  // Weathered cedar abbey bench inside NW ambulatory
  setBox(g, 24, DECK_Y + 1, 56, 30, DECK_Y + 6, 78, SURF.cedar, 'wood');
  setBox(g, 56, DECK_Y + 1, 24, 78, DECK_Y + 6, 30, SURF.cedar, 'wood');

  // Thick creeping moss patches along damp plinths & buttress feet
  if (!coarse) {
    for (const [mx, mz, mw, mh] of [
      [14, 28, 3, 18],
      [14, 72, 3, 22],
      [14, 118, 3, 16],
      [42, 14, 14, 24],
      [88, 14, 16, 20],
      [142, 14, 14, 18],
      [175, 42, 2, 16],
      [175, 122, 2, 14],
    ]) {
      setBox(g, mx, DECK_Y + 1, mz, mx + mw, DECK_Y + mh, mz + 3, SURF.mossDark, undefined);
      setBox(g, mx, DECK_Y + 4, mz + 1, mx + mw, DECK_Y + Math.floor(mh * 0.7), mz + 2, SURF.mossBright, undefined);
    }
  }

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
  const { g, glassPanes, clothParts } = buildCloisterVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    sanctuaryBell: Object.freeze({
      axis: 'x',
      pivot: Object.freeze([toWorldX(104), toWorldY(103), toWorldZ(149)]),
      swingAmplitudeRad: 0.14,
      periodSeconds: 5.5,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":5.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":4.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":5.625},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0125,"y":1.275,"z":0.115},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0125,"y":1.275,"z":-0.585},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0125,"y":1.275,"z":0.115},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1813,"y":0.375,"z":-0.1775},"yaw":3.1416},"contactLocal":{"position":{"x":1.1813,"y":0.375,"z":-0.8775},"yaw":3.1416},"exitLocal":{"position":{"x":1.1813,"y":0.375,"z":-0.1775},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.775,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.975,"z":4.525},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.975,"z":3.675},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.975,"z":4.525},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,4.725]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0125,1.275,-0.585]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1813,0.375,-0.8775],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.775,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.975,3.675]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.05,7.8625,10.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.394,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.052,"z":0,"hx":2.223,"hz":3.705,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.263,"z":0,"hx":2.012,"hz":3.705,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9405,0,0],[1.257,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.052,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.263,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.394,"z":0,"hx":1.881,"hz":3.705,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.921,"z":0,"hx":2.354,"hz":3.705,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4535,0,0],[0.744,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.394,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.921,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_half_collapsed_cloister_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_half_collapsed_cloister_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
