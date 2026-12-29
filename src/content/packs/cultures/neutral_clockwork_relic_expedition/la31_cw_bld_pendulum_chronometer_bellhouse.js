/**
 * c3_cw_bld_pendulum_chronometer_bellhouse — 摆钟精密计时钟楼 (Pendulum Chronometer Bellhouse)
 * LA31 Seat 2 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded limestone ashlar plinth (minY = -1.0m) with asymmetric T-tower massing:
 *   tall central clocktower + west red-brick watchmaker's workshop annex + east brass boiler alcove
 * - 1F walkable clocktower hall & watchmaker's annex with dry-carved stone/brass escapement oil-cooling
 *   trough (strictly zero baked water/liquid voxels; full waterBasin registration in spec and interiorMeta)
 * - East riveted copper-and-brick thermal boiler hearth with continuous hollow vertical iron smokestack
 *   flue rising unobstructed through the chimney cap (registered in interiorMeta.facilities.hearths)
 * - 2F cantilevered copper-railed maintenance gallery, tall leaded pendulum sight-window revealing a
 *   monumental bell-gold pendulum bob, and exterior interlocking brass escapement cogwheels
 * - 3F four-faced luminous chronometer clock dials with brass bezels, iron hands, and protective glass
 * - 4F open-arched belfry housing a giant cast bell-gold chronometer bell under a ribbed verdigris-copper
 *   dome and astronomical spire (all motion specs in kineticMetadata; kineticParts strictly empty)
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 168;
const H = 252;
const D = 152;

const CX = 84;
const CZ = 76;

const DECK_Y = 22;
const F2_FLOOR_Y = 82;
const SHAFT_TOP_Y = 178;
const BELFRY_TOP_Y = 212;

const TW_X0 = 50;
const TW_X1 = 126;
const TW_Z0 = 32;
const TW_Z1 = 118;
const TCX = 88;
const TCZ = 75;

const UP_X0 = 58;
const UP_X1 = 118;
const UP_Z0 = 40;
const UP_Z1 = 110;

const TROUGH_X0 = 20;
const TROUGH_X1 = 36;
const TROUGH_Z0 = 52;
const TROUGH_Z1 = 66;
const TROUGH_FLOOR_Y = 23;
const TROUGH_RIM_Y = 30;

const CHIM_X0 = 128;
const CHIM_X1 = 140;
const CHIM_Z0 = 64;
const CHIM_Z1 = 76;
const CHIM_TOP_Y = 148;
const FLUE_X0 = 132;
const FLUE_X1 = 136;
const FLUE_Z0 = 68;
const FLUE_Z1 = 72;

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
  id: 'chronometer_oil_cooling_trough',
  kind: 'escapement_cooling_basin',
  dryCarved: true,
  floorY: toWorldY(TROUGH_FLOOR_Y),
  rimY: toWorldY(TROUGH_RIM_Y),
  waterLevelY: toWorldY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(TROUGH_X0 + 2),
    maxX: toWorldX(TROUGH_X1 - 2),
    minY: toWorldY(TROUGH_FLOOR_Y),
    maxY: toWorldY(TROUGH_RIM_Y),
    minZ: toWorldZ(TROUGH_Z0 + 2),
    maxZ: toWorldZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(TROUGH_X0 + 3),
    y: toWorldY(TROUGH_RIM_Y + 2),
    z: toWorldZ(59),
    source: 'brass_quench_feed_pipe',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(59),
    target: 'workshop_floor_drain_grate',
  }),
});

const BOILER_HEARTH_SPEC = Object.freeze({
  id: 'chronometer_boiler_hearth',
  roomId: 'clocktower_ground_hall',
  kind: 'brass_thermal_boiler',
  firebox: Object.freeze({
    x: toWorldX(132),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(70),
    minX: toWorldX(124),
    maxX: toWorldX(138),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(65),
    maxZ: toWorldZ(75),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 6),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const entryId = 'c3_cw_bld_pendulum_chronometer_bellhouse';

export const spec = Object.freeze({
  id: entryId,
  name: '摆钟精密计时钟楼',
  nameEn: 'Pendulum Chronometer Bellhouse',
  buildingRole: 'tower_belfry_scaffold',
  factionId: 'neutral_clockwork_relic_expedition',
  lore: '考工远征队校准全营时序的精密计时钟楼，深铁铆框嵌合红砖灰岩塔身，四面发光黄铜钟盘下悬巨型摆锤与外露齿轮组，顶置铜绿穹顶报时钟阁。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 4,
  storyHeightsMeters: Object.freeze([3.75, 3.375, 2.625, 2.125]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 9.0, depth: 7.5 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    ashlarWall: 0xc2b7a6,
    ashlarLight: 0xd6ccb9,
    brickRed: 0x874c3c,
    brickLight: 0x9e5b49,
    quoinDark: 0x5b5963,
    darkIron: 0x333842,
    redCopper: 0xb86d3e,
    agedBrass: 0xd9a84a,
    bellGold: 0xebc05c,
    verdigris: 0x4b7d6f,
    walnut: 0x69462f,
    slateDark: 0x3f4650,
    slateLight: 0x525a66,
    dialGlow: 0xffe599,
    emberGlow: 0xff8232,
  }),
});

export const facadePlan = Object.freeze({
  style: 'clockwork_expedition_brick_brass_chronometer_tower',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'arched_clocktower_portal_with_copper_canopy_and_lanterns',
        'tall_leaded_pendulum_sight_window_with_gold_bob',
        'giant_luminous_south_chronometer_dial_with_brass_bezel',
        'open_arched_belfry_and_verdigris_copper_dome',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'stepped_ashlar_and_brick_buttresses',
        '2f_cantilevered_copper_railed_maintenance_gallery',
        'giant_luminous_north_chronometer_dial',
        'west_watchmaker_annex_gable_and_slate_roof',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'red_brick_watchmaker_annex_with_arched_showcase_windows',
        'stepped_slate_roof_and_copper_trim',
        'giant_luminous_west_chronometer_dial',
        'belfry_arch_and_spire_silhouette',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'riveted_copper_thermal_boiler_and_tall_hollow_smokestack',
        'exterior_interlocking_brass_escapement_cogwheels',
        'giant_luminous_east_chronometer_dial',
        'stepped_buttresses_and_cantilevered_gallery',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 4,
  storyHeightsMeters: Object.freeze([3.75, 3.375, 2.625, 2.125]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(TCX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(106),
      maxX: toWorldX(118),
      minZ: toWorldZ(42),
      maxZ: toWorldZ(96),
      riseMeters: 3.75,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'clocktower_ground_hall',
      name: '一楼报时大厅与发条锅炉间',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(TW_X0 + 5),
        maxX: toWorldX(TW_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(TW_Z0 + 5),
        maxZ: toWorldZ(TW_Z1 - 5),
      }),
      features: Object.freeze([
        'pendulum_pit_observation_ring',
        'chronometer_boiler_hearth',
        'walnut_staircase_to_2f_gallery',
      ]),
    }),
    Object.freeze({
      id: 'west_watchmaker_annex',
      name: '西翼精密修表工坊',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(72),
      bounds: Object.freeze({
        minX: toWorldX(20),
        maxX: toWorldX(TW_X0),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(72),
        minZ: toWorldZ(50),
        maxZ: toWorldZ(102),
      }),
      features: Object.freeze([
        'chronometer_oil_cooling_trough',
        'walnut_horology_workbench',
        'arched_showcase_windows',
      ]),
    }),
    Object.freeze({
      id: 'upper_pendulum_gallery',
      name: '二楼摆锤检修回廊',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(136),
      bounds: Object.freeze({
        minX: toWorldX(UP_X0 + 4),
        maxX: toWorldX(UP_X1 - 4),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(136),
        minZ: toWorldZ(UP_Z0 + 4),
        maxZ: toWorldZ(UP_Z1 - 4),
      }),
      features: Object.freeze([
        'giant_gold_pendulum_bob',
        'cantilevered_copper_balcony',
        'escapement_gear_drive_shaft',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([BOILER_HEARTH_SPEC]),
  }),
});

function pickAshlar(y, coarse) {
  if (coarse) return 0xc2b7a6;
  return Math.floor(y / 6) % 2 === 0 ? 0xc2b7a6 : 0xd0c6b5;
}

function pickBrick(y, coarse) {
  if (coarse) return 0x874c3c;
  return Math.floor(y / 4) % 2 === 0 ? 0x874c3c : 0x9e5b49;
}

function pickSlate(y, coarse) {
  if (coarse) return 0x3f4650;
  return Math.floor(y / 3) % 2 === 0 ? 0x3f4650 : 0x525a66;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, color, key);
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

const P_ASHLAR = paint('ashlar', 0x8e867c); // clockwork_limestone_ashlar
const P_BRICK = paint('ashlar', 0x8a483a); // kiln_brick_belltower

function setBandedAshlar(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickAshlar(y, true) : P_ASHLAR(x, y, z), undefined);
      }
    }
  }
}

function setBandedBrick(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickBrick(y, true) : P_BRICK(x, y, z), undefined);
      }
    }
  }
}

function addClockworkWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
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

  // Iron & brass riveted window surround
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x5b5963, undefined);
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, 0xb86d3e, 'metal');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0x333842, 'metal');
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0x333842, 'metal');

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0xd9a84a, 'metal');
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0xd9a84a, 'metal');
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0x99d8eb,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0x99d8eb,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x99d8eb,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x99d8eb,
    });
  }
}

function stampCogwheelYZ(g, x0, x1, cy, cz, radius, coarse) {
  const steps = coarse ? 20 : 40;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const ry = Math.round(cy + Math.sin(a) * radius);
    const rz = Math.round(cz + Math.cos(a) * radius);
    setBox(g, x0, ry - 1, rz - 1, x1, ry + 1, rz + 1, 0xd9a84a, 'metal');
    if (i % 2 === 0) {
      const ty = Math.round(cy + Math.sin(a) * (radius + 2));
      const tz = Math.round(cz + Math.cos(a) * (radius + 2));
      setBox(g, x0, ty, tz, x1, ty, tz, 0xb86d3e, 'metal');
    }
  }
  setBox(g, x0, cy - radius + 1, cz - 1, x1, cy + radius - 1, cz + 1, 0x333842, 'metal');
  setBox(g, x0, cy - 1, cz - radius + 1, x1, cy + 1, cz + radius - 1, 0x333842, 'metal');
  setBox(g, x0 - 1, cy - 3, cz - 3, x1 + 1, cy + 3, cz + 3, 0xebc05c, 'metal');
}

function addClockDial(g, face, plane, uCenter, vCenter, radius, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  for (let dv = -radius - 2; dv <= radius + 2; dv++) {
    for (let du = -radius - 2; du <= radius + 2; du++) {
      const dist = Math.sqrt(du * du + dv * dv);
      if (dist <= radius + 2 && dist >= radius - 1) {
        // Polished brass bezel ring
        stamp(uCenter + du, vCenter + dv, 0, uCenter + du, vCenter + dv, 3, 0xd9a84a, 'metal');
      } else if (dist < radius - 1) {
        // Luminous cream-amber chronometer face
        stamp(uCenter + du, vCenter + dv, 0, uCenter + du, vCenter + dv, 1, 0xffe599, 'glow');
      }
    }
  }
  // Cardinal iron hour markers (12, 3, 6, 9)
  stamp(uCenter - 1, vCenter + radius - 4, 2, uCenter + 1, vCenter + radius - 2, 2, 0x333842, 'metal');
  stamp(uCenter - 1, vCenter - radius + 2, 2, uCenter + 1, vCenter - radius + 4, 2, 0x333842, 'metal');
  stamp(uCenter + radius - 4, vCenter - 1, 2, uCenter + radius - 2, vCenter + 1, 2, 0x333842, 'metal');
  stamp(uCenter - radius + 2, vCenter - 1, 2, uCenter - radius + 4, vCenter + 1, 2, 0x333842, 'metal');
  // Bold dark-iron minute hand (pointing to 12) & hour hand (pointing to 2)
  stamp(uCenter, vCenter, 2, uCenter, vCenter + radius - 4, 3, 0x333842, 'metal');
  for (let k = 0; k <= Math.floor(radius * 0.58); k++) {
    stamp(uCenter + k, vCenter + Math.floor(k * 0.5), 2, uCenter + k, vCenter + Math.floor(k * 0.5) + 1, 3, 0x333842, 'metal');
  }
  // Central brass boss
  stamp(uCenter - 1, vCenter - 1, 2, uCenter + 1, vCenter + 1, 4, 0xebc05c, 'metal');

  // Protective circular-framed glass cover
  const spanM = +((radius * 1.65) * VS).toFixed(4);
  const cy = toWorldY(vCenter);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 3.5)],
      rotation: [0, 0, 0],
      size: [spanM, spanM],
      tint: 0xd9f2ff,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 3.5)],
      rotation: [0, Math.PI, 0],
      size: [spanM, spanM],
      tint: 0xd9f2ff,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane + 3.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [spanM, spanM],
      tint: 0xd9f2ff,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane - 3.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [spanM, spanM],
      tint: 0xd9f2ff,
    });
  }
}

function buildBellhouseVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  {
    const matByHex = new Map([
      [0xc2b7a6, 'ashlar'], [0xd6ccb9, 'ashlar'], [0x5b5963, 'stone'],
      [0x874c3c, 'ashlar'], [0x9e5b49, 'ashlar'],
      [0x333842, 'iron'],
      [0xb86d3e, 'metal'], [0xd9a84a, 'brass'], [0xebc05c, 'brass'], [0x4b7d6f, 'metal'],
      [0x69462f, 'timber'],
      [0x3f4650, 'tile'], [0x525a66, 'tile'],
      [0xffe599, 'emissive_rune'], [0xff8232, 'emissive_rune'],
    ]);
    const paletteRgb = [...matByHex.entries()].map(([h, m]) => [(h >> 16) & 255, (h >> 8) & 255, h & 255, m]);
    const pickHex = (h) => {
      const k = h & 0xffffff;
      const exact = matByHex.get(k);
      if (exact) return exact;
      const r = (k >> 16) & 255, gr = (k >> 8) & 255, b = k & 255;
      let best = 'ashlar', bestD = Infinity;
      for (const [pr, pg, pb, m] of paletteRgb) {
        const d = (r - pr) ** 2 + (gr - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    };
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        const resolved = typeof colorHex === 'function' ? 'ashlar' : pickHex(colorHex);
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        return origSet(x, y, z, colorHex, activeMat || pickHex(colorHex));
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Ashlar Foundation (Y: 0..16 = -1.0m to 0.0m) & Stepped Plinth (Y: 16..22)
  setBox(g, 12, 0, 22, 148, GROUND_Y, 130, 0x5b5963, undefined);
  setBox(g, 14, GROUND_Y, 26, 144, DECK_Y - 1, 122, 0x5b5963, undefined);
  setBox(g, 16, DECK_Y - 1, 28, 142, DECK_Y, 120, 0x69462f, 'wood');
  // South ceremonial entry steps
  setBox(g, TCX - 20, GROUND_Y, TW_Z1 + 1, TCX + 20, DECK_Y - 1, TW_Z1 + 8, 0x5b5963, undefined);
  setBox(g, TCX - 18, GROUND_Y, TW_Z1 + 9, TCX + 18, DECK_Y - 3, TW_Z1 + 14, 0x5b5963, undefined);

  // 2. 1F Main Clocktower Hall (X: 50..126, Z: 32..118, Y: 22..82)
  setBandedAshlar(g, TW_X0, DECK_Y + 1, TW_Z0, TW_X1, F2_FLOOR_Y, TW_Z1, coarse);
  clearBox(g, TW_X0 + 5, DECK_Y + 1, TW_Z0 + 5, TW_X1 - 5, F2_FLOOR_Y - 1, TW_Z1 - 5);
  // Dark-iron & red-brick corner pilasters on 1F tower
  for (const [px, pz] of [
    [TW_X0 - 1, TW_Z0 - 1],
    [TW_X1 - 4, TW_Z0 - 1],
    [TW_X0 - 1, TW_Z1 - 4],
    [TW_X1 - 4, TW_Z1 - 4],
  ]) {
    setBandedBrick(g, px, DECK_Y + 1, pz, px + 5, F2_FLOOR_Y, pz + 5, coarse);
    setBox(g, px + 1, DECK_Y + 1, pz + 1, px + 4, F2_FLOOR_Y, pz + 4, 0xb86d3e, 'metal');
  }
  // Horizontal red-brick & copper belt courses on 1F
  setBox(g, TW_X0 - 1, 52, TW_Z0 - 1, TW_X1 + 1, 54, TW_Z1 + 1, 0x874c3c, undefined);
  clearBox(g, TW_X0 + 5, 51, TW_Z0 + 5, TW_X1 - 5, 55, TW_Z1 - 5);

  // Grand South Entrance Archway (clear width 2.0m, clear height 2.875m) + Copper Canopy
  clearBox(g, TCX - 16, DECK_Y + 1, TW_Z1 - 6, TCX + 16, 68, TW_Z1 + 3);
  const f1FrontStamp = wallFrame(g, 'front', TW_Z1);
  archRing(f1FrontStamp, {
    center: TCX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: 0x874c3c,
    joint: 0x5b5963,
    key: 0xd9a84a,
  });
  // Riveted red-copper entrance canopy hood & twin brass lanterns
  for (let s = 0; s < 5; s++) {
    setBox(g, TCX - 20, 72 + s, TW_Z1 + 1, TCX + 20, 72 + s, TW_Z1 + 12 - s * 2, 0xb86d3e, 'metal');
  }
  for (const lx of [TCX - 19, TCX + 19]) {
    setBox(g, lx, 52, TW_Z1 + 4, lx, 56, TW_Z1 + 4, 0x333842, 'metal');
    setBox(g, lx - 1, 47, TW_Z1 + 3, lx + 1, 51, TW_Z1 + 5, 0xffe599, 'glow');
  }

  // Stepped buttresses on 1F North & South facades
  const f1RearStamp = wallFrame(g, 'rear', TW_Z0);
  steppedPier(f1FrontStamp, { center: 60, base: DECK_Y, spring: 76, half: 3, stone: 0x5b5963, trim: 0x874c3c });
  steppedPier(f1FrontStamp, { center: 116, base: DECK_Y, spring: 76, half: 3, stone: 0x5b5963, trim: 0x874c3c });
  steppedPier(f1RearStamp, { center: 64, base: DECK_Y, spring: 76, half: 3, stone: 0x5b5963, trim: 0x874c3c });
  steppedPier(f1RearStamp, { center: 112, base: DECK_Y, spring: 76, half: 3, stone: 0x5b5963, trim: 0x874c3c });

  // 1F North & East leaded windows
  addClockworkWindow(g, 'rear', TW_Z0, 88, 38, 14, 22, coarse, glassPanes);
  addClockworkWindow(g, 'right', TW_X1, 48, 38, 10, 18, coarse, glassPanes);
  addClockworkWindow(g, 'right', TW_X1, 102, 38, 10, 18, coarse, glassPanes);

  // 3. West Red-Brick Watchmaker's Annex Wing (X: 16..50, Z: 46..106, Y: 22..72)
  setBandedBrick(g, 16, DECK_Y + 1, 46, TW_X0, 68, 106, coarse);
  clearBox(g, 20, DECK_Y + 1, 50, TW_X0 + 5, 65, 102);
  // Open arched passage between 1F tower hall and west annex
  clearBox(g, TW_X0 - 2, DECK_Y + 1, 66, TW_X0 + 6, 56, 86);
  // Pitched dark-slate roof over West Annex
  for (let z = 44; z <= 108; z++) {
    const dist = Math.abs(z - 76);
    const ry = 82 - Math.round(dist * 0.45);
    setBox(g, 14, ry - 2, z, TW_X0 + 1, ry, z, pickSlate(ry, coarse), undefined);
  }
  setBox(g, 14, 81, 75, TW_X0 + 1, 83, 77, 0xb86d3e, 'metal');
  // Annex arched windows (South, West, North)
  addClockworkWindow(g, 'front', 106, 33, 36, 12, 18, coarse, glassPanes);
  addClockworkWindow(g, 'rear', 46, 33, 36, 12, 18, coarse, glassPanes);
  addClockworkWindow(g, 'left', 16, 62, 36, 10, 18, coarse, glassPanes);
  addClockworkWindow(g, 'left', 16, 90, 36, 10, 18, coarse, glassPanes);

  // Dry-Carved Stone & Brass Escapement Oil-Cooling Trough inside West Annex (ZERO water/liquid voxels!)
  setBox(g, TROUGH_X0, DECK_Y + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, 0x5b5963, undefined);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, 0xd9a84a, 'metal');
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  // Brass feed pipe above trough
  setBox(g, TROUGH_X0 + 1, TROUGH_RIM_Y + 1, 58, TROUGH_X0 + 4, TROUGH_RIM_Y + 4, 60, 0xb86d3e, 'metal');
  // Walnut horology workbench inside south side of West Annex
  setBox(g, 22, DECK_Y + 1, 88, 42, DECK_Y + 11, 98, 0x69462f, 'wood');

  // 4. East Riveted Copper Boiler Alcove & Continuous Hollow-Flue Iron Smokestack
  setBandedBrick(g, CHIM_X0 - 2, DECK_Y + 1, CHIM_Z0 - 2, CHIM_X1 + 2, 54, CHIM_Z1 + 2, coarse);
  setBox(g, CHIM_X0 - 1, 55, CHIM_Z0 - 1, CHIM_X1 + 1, 60, CHIM_Z1 + 1, 0xb86d3e, 'metal');
  // Tall iron-and-brick smokestack shaft rising to Y=148
  setBandedBrick(g, CHIM_X0, 61, CHIM_Z0, CHIM_X1, 104, CHIM_Z1, coarse);
  setBox(g, CHIM_X0 + 1, 105, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y - 3, CHIM_Z1 - 1, 0x333842, 'metal');
  setBox(g, CHIM_X0, CHIM_TOP_Y - 2, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, 0xd9a84a, 'metal');
  // Boiler firebox cavity facing 1F tower hall
  clearBox(g, TW_X1 - 5, DECK_Y + 1, 66, CHIM_X1 - 3, DECK_Y + 16, 74);
  setBox(g, 128, DECK_Y + 1, 68, 134, DECK_Y + 2, 72, 0x333842, 'metal');
  setBox(g, 129, DECK_Y + 2, 69, 133, DECK_Y + 3, 71, 0xff8232, 'glow');
  // CRITICAL: True continuous hollow vertical smoke flue from firebox through smokestack cap
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 5. 2F Cantilevered Copper-Railed Maintenance Gallery (Y: 82..94) & Upper Tower Shaft (Y: 84..178)
  setBox(g, TW_X0 - 6, F2_FLOOR_Y, TW_Z0 - 6, TW_X1 + 6, F2_FLOOR_Y + 2, TW_Z1 + 6, 0x69462f, 'wood');
  // Copper corbel brackets beneath gallery overhang
  const cStep = coarse ? 14 : 10;
  for (let x = TW_X0; x <= TW_X1; x += cStep) {
    setBox(g, x, F2_FLOOR_Y - 4, TW_Z0 - 5, x + 2, F2_FLOOR_Y, TW_Z0, 0xb86d3e, 'metal');
    setBox(g, x, F2_FLOOR_Y - 4, TW_Z1, x + 2, F2_FLOOR_Y, TW_Z1 + 5, 0xb86d3e, 'metal');
  }
  for (let z = TW_Z0; z <= TW_Z1; z += cStep) {
    setBox(g, TW_X0 - 5, F2_FLOOR_Y - 4, z, TW_X0, F2_FLOOR_Y, z + 2, 0xb86d3e, 'metal');
    setBox(g, TW_X1, F2_FLOOR_Y - 4, z, TW_X1 + 5, F2_FLOOR_Y, z + 2, 0xb86d3e, 'metal');
  }
  // Perimeter copper & iron gallery railing (leaving smokestack pass-through clear)
  setBox(g, TW_X0 - 6, F2_FLOOR_Y + 8, TW_Z0 - 6, TW_X1 + 6, F2_FLOOR_Y + 10, TW_Z0 - 5, 0xd9a84a, 'metal');
  setBox(g, TW_X0 - 6, F2_FLOOR_Y + 8, TW_Z1 + 5, TW_X1 + 6, F2_FLOOR_Y + 10, TW_Z1 + 6, 0xd9a84a, 'metal');
  setBox(g, TW_X0 - 6, F2_FLOOR_Y + 8, TW_Z0 - 6, TW_X0 - 5, F2_FLOOR_Y + 10, TW_Z1 + 6, 0xd9a84a, 'metal');
  setBox(g, TW_X1 + 5, F2_FLOOR_Y + 8, TW_Z0 - 6, TW_X1 + 6, F2_FLOOR_Y + 10, TW_Z1 + 6, 0xd9a84a, 'metal');
  for (let x = TW_X0 - 6; x <= TW_X1 + 6; x += 8) {
    setBox(g, x, F2_FLOOR_Y + 3, TW_Z0 - 6, x + 1, F2_FLOOR_Y + 8, TW_Z0 - 5, 0x333842, 'metal');
    setBox(g, x, F2_FLOOR_Y + 3, TW_Z1 + 5, x + 1, F2_FLOOR_Y + 8, TW_Z1 + 6, 0x333842, 'metal');
  }
  for (let z = TW_Z0 - 6; z <= TW_Z1 + 6; z += 8) {
    setBox(g, TW_X0 - 6, F2_FLOOR_Y + 3, z, TW_X0 - 5, F2_FLOOR_Y + 8, z + 1, 0x333842, 'metal');
    setBox(g, TW_X1 + 5, F2_FLOOR_Y + 3, z, TW_X1 + 6, F2_FLOOR_Y + 8, z + 1, 0x333842, 'metal');
  }

  // Upper Tower Shaft (X: 58..118, Z: 40..110, Y: 84..178)
  setBandedAshlar(g, UP_X0, F2_FLOOR_Y + 3, UP_Z0, UP_X1, SHAFT_TOP_Y, UP_Z1, coarse);
  clearBox(g, UP_X0 + 5, F2_FLOOR_Y + 3, UP_Z0 + 5, UP_X1 - 5, SHAFT_TOP_Y - 4, UP_Z1 - 5);
  // Corner red-brick & copper vertical pilasters on upper shaft
  for (const [px, pz] of [
    [UP_X0 - 1, UP_Z0 - 1],
    [UP_X1 - 4, UP_Z0 - 1],
    [UP_X0 - 1, UP_Z1 - 4],
    [UP_X1 - 4, UP_Z1 - 4],
  ]) {
    setBandedBrick(g, px, F2_FLOOR_Y + 3, pz, px + 5, SHAFT_TOP_Y, pz + 5, coarse);
    setBox(g, px + 1, F2_FLOOR_Y + 3, pz + 1, px + 4, SHAFT_TOP_Y, pz + 4, 0xb86d3e, 'metal');
  }
  // Decorative horizontal brass & brick cornice band separating 2F pendulum stage from 3F clock-dial stage
  setBox(g, UP_X0 - 2, 134, UP_Z0 - 2, UP_X1 + 2, 136, UP_Z1 + 2, 0x874c3c, undefined);
  setBox(g, UP_X0 - 3, 136, UP_Z0 - 3, UP_X1 + 3, 137, UP_Z1 + 3, 0xd9a84a, 'metal');
  clearBox(g, UP_X0 + 5, 133, UP_Z0 + 5, UP_X1 - 5, 138, UP_Z1 - 5);

  // Tall Leaded Pendulum Sight-Window on South Face (Y: 92..128) + Gleaming Gold Pendulum Bob inside
  addClockworkWindow(g, 'front', UP_Z1, TCX, 92, 14, 34, coarse, glassPanes);
  // Giant brass pendulum rod & stepped bell-gold bob visible through the south glass
  setBox(g, TCX - 1, 102, UP_Z1 - 9, TCX + 1, 138, UP_Z1 - 7, 0xd9a84a, 'metal');
  setBox(g, TCX - 5, 96, UP_Z1 - 10, TCX + 5, 106, UP_Z1 - 6, 0xebc05c, 'metal');
  setBox(g, TCX - 3, 94, UP_Z1 - 11, TCX + 3, 108, UP_Z1 - 5, 0xb86d3e, 'metal');

  // North & West 2F windows on upper shaft
  addClockworkWindow(g, 'rear', UP_Z0, TCX, 96, 12, 26, coarse, glassPanes);
  addClockworkWindow(g, 'left', UP_X0, TCZ, 96, 12, 26, coarse, glassPanes);

  // Exterior Interlocking Brass Escapement Cogwheels mounted on East Shaft Flank (X: 118..122)
  stampCogwheelYZ(g, UP_X1 + 1, UP_X1 + 3, 112, TCZ, 13, coarse);
  stampCogwheelYZ(g, UP_X1 + 1, UP_X1 + 3, 94, TCZ + 14, 7, coarse);

  // 6. 3F Four-Faced Luminous Chronometer Clock Dials (Center Y = 156, Radius = 14)
  addClockDial(g, 'front', UP_Z1, TCX, 156, 14, coarse, glassPanes);
  addClockDial(g, 'rear', UP_Z0, TCX, 156, 14, coarse, glassPanes);
  addClockDial(g, 'left', UP_X0, TCZ, 156, 14, coarse, glassPanes);
  addClockDial(g, 'right', UP_X1, TCZ, 156, 14, coarse, glassPanes);

  // 7. 4F Open-Arched Belfry Pavilion, Cast Gold Bell & Ribbed Verdigris-Copper Dome (Y: 178..246)
  // Projecting upper cornice deck
  setBox(g, UP_X0 - 4, SHAFT_TOP_Y - 2, UP_Z0 - 4, UP_X1 + 4, SHAFT_TOP_Y + 2, UP_Z1 + 4, 0x5b5963, undefined);
  setBox(g, UP_X0 - 5, SHAFT_TOP_Y + 1, UP_Z0 - 5, UP_X1 + 5, SHAFT_TOP_Y + 2, UP_Z1 + 5, 0xd9a84a, 'metal');
  // 4 corner belfry stone-and-copper piers (open arches on all 4 sides)
  const BF_X0 = 66;
  const BF_X1 = 110;
  const BF_Z0 = 53;
  const BF_Z1 = 97;
  for (const [bx, bz] of [
    [BF_X0, BF_Z0],
    [BF_X1 - 6, BF_Z0],
    [BF_X0, BF_Z1 - 6],
    [BF_X1 - 6, BF_Z1 - 6],
  ]) {
    setBandedAshlar(g, bx, SHAFT_TOP_Y + 3, bz, bx + 6, BELFRY_TOP_Y, bz + 6, coarse);
    setBox(g, bx + 1, SHAFT_TOP_Y + 3, bz + 1, bx + 5, BELFRY_TOP_Y, bz + 5, 0xb86d3e, 'metal');
  }
  // Belfry open arch lintels
  setBox(g, BF_X0, BELFRY_TOP_Y - 4, BF_Z0, BF_X1, BELFRY_TOP_Y, BF_Z0 + 5, 0x874c3c, undefined);
  setBox(g, BF_X0, BELFRY_TOP_Y - 4, BF_Z1 - 5, BF_X1, BELFRY_TOP_Y, BF_Z1, 0x874c3c, undefined);
  setBox(g, BF_X0, BELFRY_TOP_Y - 4, BF_Z0, BF_X0 + 5, BELFRY_TOP_Y, BF_Z1, 0x874c3c, undefined);
  setBox(g, BF_X1 - 5, BELFRY_TOP_Y - 4, BF_Z0, BF_X1, BELFRY_TOP_Y, BF_Z1, 0x874c3c, undefined);

  // Monumental Cast Bell-Gold Chronometer Bell suspended inside Belfry
  setBox(g, BF_X0 + 4, 206, TCZ - 2, BF_X1 - 4, 208, TCZ + 2, 0x333842, 'metal');
  for (let by = 188; by <= 205; by++) {
    const t = (by - 188) / 17;
    const br = Math.max(3, Math.round(9 - t * 5));
    setBox(g, TCX - br, by, TCZ - br, TCX + br, by, TCZ + br, 0xebc05c, 'metal');
  }
  setBox(g, TCX - 1, 185, TCZ - 1, TCX + 1, 188, TCZ + 1, 0x333842, 'metal');

  // Ribbed Verdigris-Copper Octagonal Dome (Y: 212..234) + Brass Astronomical Spire (Y: 234..248)
  for (let y = BELFRY_TOP_Y; y <= 234; y++) {
    const t = (y - BELFRY_TOP_Y) / 22;
    const rad = Math.max(2, Math.round(24 * Math.cos(t * Math.PI * 0.46)));
    for (let z = TCZ - rad; z <= TCZ + rad; z++) {
      for (let x = TCX - rad; x <= TCX + rad; x++) {
        const dx = Math.abs(x - TCX);
        const dz = Math.abs(z - TCZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= rad && oct >= rad - 2) {
          const isRib = dx <= 1 || dz <= 1;
          g.set(x, y, z, isRib ? 0xd9a84a : 0x4b7d6f, isRib ? 'metal' : undefined);
        }
      }
    }
  }
  // Tall brass astronomical spire & cross-arm finial
  setBox(g, TCX - 1, 234, TCZ - 1, TCX + 1, 248, TCZ + 1, 0xebc05c, 'metal');
  setBox(g, TCX - 6, 242, TCZ, TCX + 6, 243, TCZ, 0xd9a84a, 'metal');
  setBox(g, TCX, 242, TCZ - 6, TCX, 243, TCZ + 6, 0xd9a84a, 'metal');

  // 8. Walkable Interior Walnut Staircase (1F -> 2F Gallery)
  clearBox(g, 105, F2_FLOOR_Y, 40, 119, F2_FLOOR_Y + 4, 96);
  for (let s = 0; s < 20; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 94 - s * 3;
    setBox(g, 106, DECK_Y + 1, sz - 2, 118, sy + 2, sz, 0x69462f, 'wood');
    setBox(g, 105, sy + 2, sz - 2, 106, sy + 10, sz, 0xb86d3e, 'metal');
  }

  // 9. Four Expedition Cloth Pennants (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(TW_X0 - 4), toWorldY(78), toWorldZ(TW_Z1 + 6)],
      rotation: [0, 0, 0],
      size: [0.55, 1.85],
      tint: 0x874c3c,
      pin: 'top',
      amplitude: 0.075,
      phase: 0.0,
    },
    {
      position: [toWorldX(TW_X1 + 4), toWorldY(78), toWorldZ(TW_Z1 + 6)],
      rotation: [0, 0, 0],
      size: [0.55, 1.85],
      tint: 0x4b7d6f,
      pin: 'top',
      amplitude: 0.075,
      phase: 1.5,
    },
    {
      position: [toWorldX(TW_X0 - 4), toWorldY(78), toWorldZ(TW_Z0 - 6)],
      rotation: [0, Math.PI, 0],
      size: [0.55, 1.85],
      tint: 0x4b7d6f,
      pin: 'top',
      amplitude: 0.075,
      phase: 2.9,
    },
    {
      position: [toWorldX(TW_X1 + 4), toWorldY(78), toWorldZ(TW_Z0 - 6)],
      rotation: [0, Math.PI, 0],
      size: [0.55, 1.85],
      tint: 0x874c3c,
      pin: 'top',
      amplitude: 0.075,
      phase: 4.3,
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildBellhouseVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    pendulumBob: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(TCX), toWorldY(138), toWorldZ(UP_Z1 - 8)]),
      amplitudeRad: 0.22,
      periodSeconds: 3.0,
    }),
    escapementCogwheel: Object.freeze({
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(UP_X1 + 2), toWorldY(112), toWorldZ(TCZ)]),
      rpm: 3.5,
    }),
    chronometerDials: Object.freeze({
      faceCount: 4,
      centerY: toWorldY(156),
      minuteHandRpm: 1 / 60,
      hourHandRpm: 1 / 720,
    }),
    belfryBell: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(TCX), toWorldY(207), toWorldZ(TCZ)]),
      amplitudeRad: 0.18,
      periodSeconds: 4.5,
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
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bellhouse_boiler_hearth',
    role: 'tend_boiler',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.375, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.375, z: 1.75 }) }),
  }),
  Object.freeze({
    id: 'sock_bellhouse_cooling_trough',
    role: 'cool_escapement',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.0625, y: 0.375, z: 0.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0625, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0625, y: 0.375, z: 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 7.5]),
  heightM: 12.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bellhouse_boiler_station',
      kind: 'station',
      domain: 'heating',
      socket: 'sock_bellhouse_boiler_hearth',
      at: Object.freeze([0.25, 0.375, 0.0]),
    }),
    Object.freeze({
      id: 'bellhouse_cooling_water',
      kind: 'water',
      socket: 'sock_bellhouse_cooling_trough',
      at: Object.freeze([-3.0625, 0.375, 0.0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WATER_BASIN_SPEC.id,
    kind: WATER_BASIN_SPEC.kind,
    closedShell: true,
    initialMass: 0,
    floorY: WATER_BASIN_SPEC.floorY,
    rimY: WATER_BASIN_SPEC.rimY,
    maxLevelY: WATER_BASIN_SPEC.waterLevelY,
    bounds: WATER_BASIN_SPEC.bounds,
    inlet: WATER_BASIN_SPEC.inlet,
    outlet: WATER_BASIN_SPEC.outlet,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,12,7.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0.25,0.375,2.3125],"yaw":0,"sizeM":[2,2.875,0.5],"options":["copper_arch"]},{"id":"annex_door","kind":"door","at":[-1.8125,0.375,0],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,0.75],"options":["annex_arch"]},{"id":"stair_1_2","kind":"stair","at":[0.25,0.375,0],"yaw":0,"sizeM":[2,4,4.25],"options":["walnut_stair"]},{"id":"finish_trim","kind":"wall","at":[0.25,0.375,-0.0625],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[-0.25,0.375,0],"yaw":0,"sizeM":[2,4,4.25],"options":["walnut_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[-0.25,0.375,2.3125],"yaw":0,"sizeM":[2,2.875,0.5],"options":["copper_arch_alt"]},{"id":"annex_door_alt","kind":"door","at":[1.8125,0.375,0],"yaw":-1.5708,"sizeM":[1.5,2.25,0.75],"options":["annex_arch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"clocktower_ground_hall","floorId":0,"kind":"hall","x":0.25,"z":-0.0625,"hx":2.0625,"hz":2.375,"floorY":0.375,"ceiling":3.75},{"roomId":"west_watchmaker_annex","floorId":0,"kind":"workshop","x":-3.0625,"z":0,"hx":0.9375,"hz":1.625,"floorY":0.375,"ceiling":3.125},{"roomId":"upper_pendulum_gallery","floorId":1,"kind":"gallery","x":0.25,"z":-0.0625,"hx":1.625,"hz":1.9375,"floorY":4.25,"ceiling":3.25}],"connectors":[{"id":"hall_to_annex","kind":"door","from":"clocktower_ground_hall","to":"west_watchmaker_annex","points":[[-1.5,0.375,0],[-2.5,0.375,0]]},{"id":"stair_1_2","kind":"stair","from":"clocktower_ground_hall","to":"upper_pendulum_gallery"}],"targets":[{"id":"hall_target","kind":"room","at":[0.25,0.375,-0.0625]},{"id":"annex_target","kind":"room","at":[-3.0625,0.375,0]},{"id":"gallery_target","kind":"room","at":[0.25,4.25,-0.0625]}],"parts":[{"id":"entry_door","roomId":"clocktower_ground_hall"},{"id":"annex_door","roomId":"clocktower_ground_hall"},{"id":"finish_trim","roomId":"clocktower_ground_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"clocktower_ground_hall","floorId":0,"kind":"hall","x":-0.25,"z":-0.0625,"hx":2.0625,"hz":2.375,"floorY":0.375,"ceiling":3.75},{"roomId":"west_watchmaker_annex","floorId":0,"kind":"workshop","x":3.0625,"z":0,"hx":0.9375,"hz":1.625,"floorY":0.375,"ceiling":3.125},{"roomId":"upper_pendulum_gallery","floorId":1,"kind":"gallery","x":-0.25,"z":-0.0625,"hx":1.625,"hz":1.9375,"floorY":4.25,"ceiling":3.25}],"connectors":[{"id":"hall_to_annex_alt","kind":"door","from":"clocktower_ground_hall","to":"west_watchmaker_annex","points":[[1.5,0.375,0],[2.5,0.375,0]]},{"id":"stair_1_2_alt","kind":"stair","from":"clocktower_ground_hall","to":"upper_pendulum_gallery"}],"targets":[{"id":"hall_target","kind":"room","at":[-0.25,0.375,-0.0625]},{"id":"annex_target","kind":"room","at":[3.0625,0.375,0]},{"id":"gallery_target","kind":"room","at":[-0.25,4.25,-0.0625]}],"parts":[{"id":"entry_door_alt","roomId":"clocktower_ground_hall"},{"id":"annex_door_alt","roomId":"clocktower_ground_hall"},{"id":"finish_trim","roomId":"clocktower_ground_hall"}]},{"id":"copper_arch","kind":"door","frame":"brass_arch","sizeM":[2,2.875,0.5]},{"id":"annex_arch","kind":"door","frame":"walnut_frame","sizeM":[1.5,2.25,0.75]},{"id":"walnut_stair","kind":"stair","widthM":1,"points":[[0,0,1.25],[0,3.875,-1.25]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"walnut_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.25],[0,3.875,-1.25]]},{"id":"copper_arch_alt","kind":"door","frame":"brass_arch","sizeM":[2,2.875,0.5]},{"id":"annex_arch_alt","kind":"door","frame":"walnut_frame","sizeM":[1.5,2.25,0.75]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
