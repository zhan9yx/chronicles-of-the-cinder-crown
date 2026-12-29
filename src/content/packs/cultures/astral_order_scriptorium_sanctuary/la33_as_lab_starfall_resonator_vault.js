/**
 * c4_as_lab_starfall_resonator_vault - 星坠共鸣密室工坊 (Starfall Resonator Vault Workshop)
 * LA33 Seat 1 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded Stratum-3 cavern-basalt & alabaster plinth (minY = -1.0m) with four corner
 *   embedded natural starfall shard-crystal clusters and a south stone causeway bridge
 * - Twin dry-carved basalt & alabaster acoustic reflection still-water basins flanking the south
 *   causeway (strictly zero baked water voxels; registered in spec.waterBasin and interiorMeta.waterBasins)
 * - Thick-walled banded alabaster two-story vaulted resonator sanctum with stepped bastion buttresses,
 *   gilded-bronze harmonic belt friezes, and deep-blue lapis star-pattern lancet stained-glass windows
 *   on all 4 facades
 * - Corbelled south star-arch portal (2.0m x 2.875m clear entry) with gilded bronze keystone,
 *   flanking star-lanterns, and monastic indigo acoustic banners (clothParts strictly pin: 'top' or 'left')
 * - Central octagonal alabaster & gilded-bronze acoustic resonator drum, ribbed dome, and sky-reaching
 *   gilded-bronze tuning-fork finial
 * - Walkable 2-story interior featuring the central stepped starfall crystal core pedestal, concentric
 *   gilded-bronze tuning-fork resonance rings (motion specs in kineticMetadata; kineticParts strictly []),
 *   walnut acoustic workbenches, 2F observation gallery balcony & staircase, and a north star-sand
 *   crucible hearth with a true continuous hollow vertical alabaster chimney flue
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 196;
const D = 168;

const CX = 96;
const CZ = 84;

const DECK_Y = 22;
const F2_FLOOR_Y = 72;
const WALL_EAVES_Y = 114;

// Main Two-Story Alabaster Resonator Vault Sanctum (X: 24..168, Z: 22..134)
const VX0 = 24;
const VX1 = 168;
const VZ0 = 22;
const VZ1 = 134;
const VCX = 96;
const VCZ = 78;

// North Star-Sand Crucible Hearth & Continuous Hollow Vertical Chimney Flue
const CHIM_X0 = 88;
const CHIM_X1 = 104;
const CHIM_Z0 = 14;
const CHIM_Z1 = 28;
const CHIM_TOP_Y = 166;
const FLUE_X0 = 93;
const FLUE_X1 = 99;
const FLUE_Z0 = 18;
const FLUE_Z1 = 24;

// Twin Dry-Carved Acoustic Reflection Still-Water Basins Flanking South Causeway (strictly zero baked water voxels)
const WEST_BASIN = Object.freeze({ x0: 34, x1: 72, z0: 136, z1: 154, floorY: 14, rimY: 22 });
const EAST_BASIN = Object.freeze({ x0: 120, x1: 158, z0: 136, z1: 154, floorY: 14, rimY: 22 });

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS + ORIGIN_Y).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

function makeBasinSpec(id, b, inletX, outletX) {
  return Object.freeze({
    id,
    kind: 'acoustic_reflection_still_water_basin',
    dryCarved: true,
    floorY: toWorldY(b.floorY),
    rimY: toWorldY(b.rimY),
    waterLevelY: toWorldY(b.rimY - 2),
    bounds: Object.freeze({
      minX: toWorldX(b.x0 + 3),
      maxX: toWorldX(b.x1 - 3),
      minY: toWorldY(b.floorY),
      maxY: toWorldY(b.rimY),
      minZ: toWorldZ(b.z0 + 3),
      maxZ: toWorldZ(b.z1 - 3),
    }),
    inlet: Object.freeze({
      x: toWorldX(inletX),
      y: toWorldY(b.rimY + 2),
      z: toWorldZ(b.z0 + 1),
      source: 'subterranean_karst_seepage_channel',
    }),
    outlet: Object.freeze({
      x: toWorldX(outletX),
      y: toWorldY(b.floorY + 1),
      z: toWorldZ(b.z1 - 2),
      target: 'stratum_3_cistern_overflow_weir',
    }),
  });
}

const WEST_WATER_BASIN_SPEC = makeBasinSpec('starfall_vault_west_reflection_basin', WEST_BASIN, 53, 53);
const EAST_WATER_BASIN_SPEC = makeBasinSpec('starfall_vault_east_reflection_basin', EAST_BASIN, 139, 139);

const CRUCIBLE_HEARTH_SPEC = Object.freeze({
  id: 'starfall_starsand_crucible_hearth',
  kind: 'star_sand_alchemical_crucible_and_incense_hearth',
  room: 'resonator_vault_main_floor',
  firebox: Object.freeze({
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minY: toWorldY(DECK_Y + 4),
    maxY: toWorldY(DECK_Y + 20),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1 + 4),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    baseY: toWorldY(DECK_Y + 8),
    exitY: toWorldY(CHIM_TOP_Y),
    exhaustWorld: Object.freeze([toWorldX(96), toWorldY(CHIM_TOP_Y + 1), toWorldZ(21)]),
  }),
});

export const entryId = 'c4_as_lab_starfall_resonator_vault';

export const spec = Object.freeze({
  id: entryId,
  name: '星坠共鸣密室工坊',
  nameEn: 'Starfall Resonator Vault Workshop',
  category: 'buildings_civic',
  buildingRole: 'astral_resonator_vault_workshop',
  polityId: 'neutral_astral_monastic_order',
  lore: '星象修道院抄经圣所构筑于地下溶洞静水桥畔的雪花石膏厚壁拱顶共鸣密室，殿心设陨星碎晶核心台座与鎏金青铜音叉共鸣环，四周深蓝星纹彩窗与两侧干雕声波反射静水池共同校准星陨谐振频率。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5, depth: 9.0 }),
  waterBasin: WEST_WATER_BASIN_SPEC,
  palette: Object.freeze({
    cavernBasalt: 0x313542,
    plinthDeep: 0x393d4a,
    plinthDark: 0x474c5c,
    plinthMid: 0x5c6273,
    plinthQuoin: 0x7a8196,
    alabasterBright: 0xe8e5dd,
    alabasterShade: 0xcfcbbd,
    alabasterTrim: 0xb8b3a4,
    walnutDark: 0x4a3b32,
    walnutMid: 0x695346,
    slateRoofMain: 0x485063,
    slateRoofDark: 0x383e4f,
    mudGoldLeaf: 0xdbae4b,
    orreryBrass: 0xc9a24b,
    agedBronze: 0x8f6f33,
    meteorIron: 0x424857,
    meteorSilver: 0xbad2eb,
    meteorGlass: 0xb8e6fc,
    starGlow: 0xffe89c,
    monasticIndigo: 0x2f375e,
    lapisPigment: 0x2d5aa8,
    velvetTeal: 0x264e59,
    vellumCream: 0xefe3ba,
  }),
});

export const facadePlan = Object.freeze({
  a: VX0,
  b: VX1,
  c: VZ0,
  d: VZ1,
  grade: GRADE,
  plate: WALL_EAVES_Y,
  style: 'astral_order_alabaster_resonator_vault',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'corbelled_alabaster_star_arch_portal_with_gilded_bronze_keystone',
        'twin_dry_carved_basalt_acoustic_reflection_basins_flanking_causeway',
        'lapis_star_pattern_lancet_windows_and_stepped_buttresses',
        'monastic_indigo_gold_trimmed_harmonic_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'central_alabaster_starsand_crucible_chimney_with_hollow_flue',
        'octagonal_gilded_bronze_resonator_drum_and_tuning_fork_finial',
        'stepped_bastion_buttresses_and_lapis_lancet_windows',
        'gilded_harmonic_belt_frieze_and_corner_meteor_crystals',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'thick_banded_alabaster_vault_gable_with_steep_slate_roof',
        'three_stepped_alabaster_buttresses_and_gilded_bronze_pilaster_caps',
        'two_story_recessed_lapis_star_lancet_windows',
        'corner_embedded_starfall_crystal_clusters_on_basalt_plinth',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'thick_banded_alabaster_vault_gable_with_steep_slate_roof',
        'three_stepped_alabaster_buttresses_and_gilded_bronze_pilaster_caps',
        'two_story_recessed_lapis_star_lancet_windows',
        'corner_embedded_starfall_crystal_clusters_on_basalt_plinth',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(VCX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(32),
      maxX: toWorldX(46),
      minZ: toWorldZ(38),
      maxZ: toWorldZ(86),
      riseMeters: 3.125,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'resonator_vault_main_floor',
      name: '星坠共鸣主密室',
      floor: 1,
      bounds: Object.freeze({
        minX: toWorldX(VX0 + 6),
        maxX: toWorldX(VX1 - 6),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(VZ0 + 6),
        maxZ: toWorldZ(VZ1 - 6),
      }),
    }),
    Object.freeze({
      id: 'harmonic_observation_gallery',
      name: '二层星律观测回廊',
      floor: 2,
      bounds: Object.freeze({
        minX: toWorldX(VX0 + 6),
        maxX: toWorldX(VX1 - 6),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(WALL_EAVES_Y),
        minZ: toWorldZ(VZ0 + 6),
        maxZ: toWorldZ(VZ1 - 6),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WEST_WATER_BASIN_SPEC, EAST_WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([CRUCIBLE_HEARTH_SPEC]),
    resonatorCore: Object.freeze({
      id: 'starfall_crystal_resonator_dais',
      center: Object.freeze([toWorldX(VCX), toWorldY(DECK_Y + 24), toWorldZ(VCZ)]),
      ringCount: 3,
      material: 'gilded_bronze_and_meteor_crystal',
    }),
    acousticWorkbenches: Object.freeze([
      Object.freeze({ id: 'west_harmonic_bench', position: Object.freeze([toWorldX(44), toWorldY(DECK_Y + 12), toWorldZ(106)]) }),
      Object.freeze({ id: 'east_harmonic_bench', position: Object.freeze([toWorldX(148), toWorldY(DECK_Y + 12), toWorldZ(78)]) }),
    ]),
  }),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'inner_gilded_tuning_ring',
    kind: 'concentric_resonator_ring',
    mode: 'oscillate',
    axis: 'y',
    pivot: Object.freeze([toWorldX(VCX), toWorldY(DECK_Y + 26), toWorldZ(VCZ)]),
    angularAmplitudeRad: 0.35,
    periodSec: 4.8,
  }),
  Object.freeze({
    id: 'outer_meridian_resonator_ring',
    kind: 'concentric_resonator_ring',
    mode: 'rotate',
    axis: 'z',
    pivot: Object.freeze([toWorldX(VCX), toWorldY(DECK_Y + 26), toWorldZ(VCZ)]),
    angularVelocityRadPerSec: 0.18,
  }),
  Object.freeze({
    id: 'starfall_core_crystal_pulse',
    kind: 'levitating_meteor_crystal_core',
    mode: 'harmonic_bob',
    axis: 'y',
    pivot: Object.freeze([toWorldX(VCX), toWorldY(DECK_Y + 26), toWorldZ(VCZ)]),
    amplitudeMeters: 0.08,
    periodSec: 3.6,
  }),
  Object.freeze({
    id: 'dome_crown_tuning_fork_pointer',
    kind: 'astral_harmonic_needle',
    mode: 'oscillate',
    axis: 'y',
    pivot: Object.freeze([toWorldX(VCX), toWorldY(184), toWorldZ(VCZ)]),
    angularAmplitudeRad: 0.22,
    periodSec: 6.0,
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function setBox(g, x0, y0, z0, x1, y1, z1, hex, mat) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, hex, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

const P_ALABASTER = paint('ashlar', 0xe8e5dd); // starfall_alabaster_masonry

function pickAlabaster(y, x, z, coarse) {
  if (coarse) return (y >> 3) & 1 ? 0xe8e5dd : 0xcfcbbd;
  return P_ALABASTER(x, y, z);
}

function setBandedAlabaster(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, pickAlabaster(y, x, z, coarse), undefined);
      }
    }
  }
}

function pickSlate(step, coarse) {
  if (coarse) return 0x485063;
  return step % 3 === 0 ? 0x383e4f : 0x485063;
}

function buildCrystalCluster(g, cx, baseY, cz, height, coarse) {
  // Natural meteor-crystal cluster embedded in plinth corner
  const shards = [
    { dx: 0, dz: 0, h: height, r: 2, hex: 0xb8e6fc },
    { dx: 3, dz: 2, h: Math.floor(height * 0.7), r: 1, hex: 0xbad2eb },
    { dx: -2, dz: 3, h: Math.floor(height * 0.6), r: 1, hex: 0xb8e6fc },
    { dx: 2, dz: -3, h: Math.floor(height * 0.55), r: 1, hex: 0xbad2eb },
  ];
  for (const s of shards) {
    for (let dy = 0; dy < s.h; dy++) {
      const rr = dy > s.h * 0.7 ? 0 : s.r;
      const col = dy >= s.h - 2 ? 0xffe89c : s.hex;
      const mat = dy >= s.h - 2 ? 'glow' : 'metal';
      setBox(g, cx + s.dx - rr, baseY + dy, cz + s.dz - rr, cx + s.dx + rr, baseY + dy, cz + s.dz + rr, col, mat);
    }
    if (coarse) break;
  }
}

function addLancetWindow(g, face, plane, uCenter, yBot, w, h, coarse, glassPanes) {
  const halfW = Math.floor(w / 2);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const yTop = yBot + h;
  const wallDepth = 7;

  if (face === 'front') {
    clearBox(g, u0, yBot, plane - wallDepth, u1, yTop, plane + 1);
    // Pointed lancet apex cutout
    clearBox(g, u0 + 2, yTop + 1, plane - wallDepth, u1 - 2, yTop + 3, plane + 1);
    // Alabaster sill, gilded bronze hood molding & jambs
    setBox(g, u0 - 2, yBot - 2, plane - 1, u1 + 2, yBot - 1, plane + 2, 0xb8b3a4, undefined);
    setBox(g, u0 - 2, yTop + 4, plane - 1, u1 + 2, yTop + 5, plane + 2, 0xc9a24b, 'metal');
    setBox(g, u0 - 2, yBot, plane, u0 - 1, yTop + 3, plane + 1, 0x7a8196, undefined);
    setBox(g, u1 + 1, yBot, plane, u1 + 2, yTop + 3, plane + 1, 0x7a8196, undefined);
    if (!coarse) {
      setBox(g, uCenter, yBot, plane - 1, uCenter, yTop + 2, plane, 0xc9a24b, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.45), plane - 1, u1, yBot + Math.floor(h * 0.45), plane, 0xc9a24b, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.78), plane - 1, u1, yBot + Math.floor(h * 0.78), plane, 0xc9a24b, 'metal');
    }
  } else if (face === 'rear') {
    clearBox(g, u0, yBot, plane - 1, u1, yTop, plane + wallDepth);
    clearBox(g, u0 + 2, yTop + 1, plane - 1, u1 - 2, yTop + 3, plane + wallDepth);
    setBox(g, u0 - 2, yBot - 2, plane - 2, u1 + 2, yBot - 1, plane + 1, 0xb8b3a4, undefined);
    setBox(g, u0 - 2, yTop + 4, plane - 2, u1 + 2, yTop + 5, plane + 1, 0xc9a24b, 'metal');
    setBox(g, u0 - 2, yBot, plane - 1, u0 - 1, yTop + 3, plane, 0x7a8196, undefined);
    setBox(g, u1 + 1, yBot, plane - 1, u1 + 2, yTop + 3, plane, 0x7a8196, undefined);
    if (!coarse) {
      setBox(g, uCenter, yBot, plane, uCenter, yTop + 2, plane + 1, 0xc9a24b, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.45), plane, u1, yBot + Math.floor(h * 0.45), plane + 1, 0xc9a24b, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.78), plane, u1, yBot + Math.floor(h * 0.78), plane + 1, 0xc9a24b, 'metal');
    }
  } else if (face === 'left') {
    clearBox(g, plane - 1, yBot, u0, plane + wallDepth, yTop, u1);
    clearBox(g, plane - 1, yTop + 1, u0 + 2, plane + wallDepth, yTop + 3, u1 - 2);
    setBox(g, plane - 2, yBot - 2, u0 - 2, plane + 1, yBot - 1, u1 + 2, 0xb8b3a4, undefined);
    setBox(g, plane - 2, yTop + 4, u0 - 2, plane + 1, yTop + 5, u1 + 2, 0xc9a24b, 'metal');
    setBox(g, plane - 1, yBot, u0 - 2, plane, yTop + 3, u0 - 1, 0x7a8196, undefined);
    setBox(g, plane - 1, yBot, u1 + 1, plane, yTop + 3, u1 + 2, 0x7a8196, undefined);
    if (!coarse) {
      setBox(g, plane, yBot, uCenter, plane + 1, yTop + 2, uCenter, 0xc9a24b, 'metal');
      setBox(g, plane, yBot + Math.floor(h * 0.45), u0, plane + 1, yBot + Math.floor(h * 0.45), u1, 0xc9a24b, 'metal');
      setBox(g, plane, yBot + Math.floor(h * 0.78), u0, plane + 1, yBot + Math.floor(h * 0.78), u1, 0xc9a24b, 'metal');
    }
  } else if (face === 'right') {
    clearBox(g, plane - wallDepth, yBot, u0, plane + 1, yTop, u1);
    clearBox(g, plane - wallDepth, yTop + 1, u0 + 2, plane + 1, yTop + 3, u1 - 2);
    setBox(g, plane - 1, yBot - 2, u0 - 2, plane + 2, yBot - 1, u1 + 2, 0xb8b3a4, undefined);
    setBox(g, plane - 1, yTop + 4, u0 - 2, plane + 2, yTop + 5, u1 + 2, 0xc9a24b, 'metal');
    setBox(g, plane, yBot, u0 - 2, plane + 1, yTop + 3, u0 - 1, 0x7a8196, undefined);
    setBox(g, plane, yBot, u1 + 1, plane + 1, yTop + 3, u1 + 2, 0x7a8196, undefined);
    if (!coarse) {
      setBox(g, plane - 1, yBot, uCenter, plane, yTop + 2, uCenter, 0xc9a24b, 'metal');
      setBox(g, plane - 1, yBot + Math.floor(h * 0.45), u0, plane, yBot + Math.floor(h * 0.45), u1, 0xc9a24b, 'metal');
      setBox(g, plane - 1, yBot + Math.floor(h * 0.78), u0, plane, yBot + Math.floor(h * 0.78), u1, 0xc9a24b, 'metal');
    }
  }

  const paneW = +(w * VS).toFixed(4);
  const paneH = +((h + 2) * VS).toFixed(4);
  const cy = toWorldY(yBot + (h + 2) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0x2d5aa8,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0x2d5aa8,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x2d5aa8,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x2d5aa8,
    });
  }
}

function buildVaultVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  {
    const matByHex = new Map([
      [0x313542, 'stone'], [0x393d4a, 'stone'], [0x474c5c, 'stone'], [0x5c6273, 'stone'], [0x7a8196, 'ashlar'],
      [0xe8e5dd, 'ashlar'], [0xcfcbbd, 'ashlar'], [0xb8b3a4, 'ashlar'],
      [0x4a3b32, 'timber'], [0x695346, 'timber'],
      [0x485063, 'tile'], [0x383e4f, 'tile'],
      [0xdbae4b, 'brass'], [0xc9a24b, 'brass'], [0x8f6f33, 'brass'],
      [0x424857, 'forged_metal'], [0xbad2eb, 'metal'],
      [0xb8e6fc, 'glass'],
      [0xffe89c, 'emissive_rune'],
      [0x2f375e, 'silk'], [0x2d5aa8, 'glaze'], [0x264e59, 'fabric'], [0xefe3ba, 'fabric'],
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

  // 1. Deep Grounded Cavern-Basalt & Alabaster Plinth (Y: 0..16 = -1.0m..0.0m, Terrace Y: 16..22)
  setBox(g, 14, 0, 12, 178, GROUND_Y, 158, 0x313542, undefined);
  setBox(g, 18, GROUND_Y, 16, 174, DECK_Y - 1, 140, 0x474c5c, undefined);
  setBox(g, 20, DECK_Y - 1, 18, 172, DECK_Y, 138, 0x5c6273, undefined);

  // South ceremonial stone causeway bridge (X: 76..116, Z: 138..158)
  setBox(g, 76, GROUND_Y, 138, 116, DECK_Y, 156, 0x5c6273, undefined);
  setBox(g, 78, GROUND_Y, 157, 114, DECK_Y - 3, 160, 0x474c5c, undefined);
  // Alabaster bridge parapets with brass finials
  for (const px of [76, 114]) {
    setBox(g, px, DECK_Y + 1, 142, px + 2, DECK_Y + 8, 155, 0xcfcbbd, undefined);
    setBox(g, px, DECK_Y + 9, 142, px + 2, DECK_Y + 10, 155, 0xb8b3a4, undefined);
    setBox(g, px, DECK_Y + 11, 153, px + 2, DECK_Y + 14, 155, 0xc9a24b, 'metal');
    setBox(g, px + 1, DECK_Y + 15, 154, px + 1, DECK_Y + 17, 154, 0xffe89c, 'glow');
  }

  // Twin Dry-Carved Basalt & Alabaster Acoustic Reflection Still-Water Basins (ZERO baked water voxels)
  for (const b of [WEST_BASIN, EAST_BASIN]) {
    setBox(g, b.x0, b.floorY - 2, b.z0, b.x1, b.rimY, b.z1, 0x393d4a, undefined);
    // Molded alabaster coping rim around dry-carved basin
    setBox(g, b.x0 - 1, b.rimY - 1, b.z0 - 1, b.x1 + 1, b.rimY, b.z1 + 1, 0xcfcbbd, undefined);
    // Dry-carve interior basin cavity completely open to air
    clearBox(g, b.x0 + 3, b.floorY, b.z0 + 3, b.x1 - 3, b.rimY + 4, b.z1 - 3);
    // Concentric carved acoustic ripple rings in dry basalt floor (stone only, zero water)
    const bcx = Math.floor((b.x0 + b.x1) / 2);
    const bcz = Math.floor((b.z0 + b.z1) / 2);
    setBox(g, bcx - 4, b.floorY - 1, bcz - 2, bcx + 4, b.floorY - 1, bcz + 2, 0x5c6273, undefined);
    setBox(g, bcx - 1, b.floorY, bcz - 1, bcx + 1, b.floorY + 1, bcz + 1, 0xc9a24b, 'metal');
  }

  // Four Corner Embedded Natural Starfall Shard-Crystal Clusters on Plinth Corners
  buildCrystalCluster(g, 19, DECK_Y, 19, 18, coarse);
  buildCrystalCluster(g, 173, DECK_Y, 19, 18, coarse);
  buildCrystalCluster(g, 19, DECK_Y, 138, 16, coarse);
  buildCrystalCluster(g, 173, DECK_Y, 138, 16, coarse);

  // 2. Main Thick-Walled Banded Alabaster Resonator Vault Sanctum (X: 24..168, Z: 22..134, Y: 22..114)
  setBandedAlabaster(g, VX0, DECK_Y + 1, VZ0, VX1, WALL_EAVES_Y, VZ1, coarse);
  clearBox(g, VX0 + 6, DECK_Y + 1, VZ0 + 6, VX1 - 6, WALL_EAVES_Y - 2, VZ1 - 6);

  // Watertable base, gilded-bronze harmonic belt courses, and walnut eave cornice
  setBox(g, VX0 - 2, DECK_Y + 1, VZ0 - 2, VX1 + 2, DECK_Y + 6, VZ1 + 2, 0x474c5c, undefined);
  clearBox(g, VX0 + 5, DECK_Y + 1, VZ0 + 5, VX1 - 5, DECK_Y + 7, VZ1 - 5);
  for (const by of [F2_FLOOR_Y - 2, WALL_EAVES_Y - 4]) {
    setBox(g, VX0 - 2, by, VZ0 - 2, VX1 + 2, by + 2, VZ1 + 2, 0x7a8196, undefined);
    setBox(g, VX0 - 2, by + 3, VZ0 - 2, VX1 + 2, by + 3, VZ1 + 2, 0xc9a24b, 'metal');
    clearBox(g, VX0 + 5, by - 1, VZ0 + 5, VX1 - 5, by + 4, VZ1 - 5);
  }
  // Walnut & bronze roof eave cornice
  setBox(g, VX0 - 3, WALL_EAVES_Y - 1, VZ0 - 3, VX1 + 3, WALL_EAVES_Y + 1, VZ1 + 3, 0x4a3b32, 'wood');
  clearBox(g, VX0 + 5, WALL_EAVES_Y - 2, VZ0 + 5, VX1 - 5, WALL_EAVES_Y + 2, VZ1 - 5);

  // Stepped Alabaster Bastion Buttresses on ALL 4 Facades (deep relief & zero blank wall patches)
  const southStamp = wallFrame(g, 'front', VZ1);
  const northStamp = wallFrame(g, 'rear', VZ0);
  const westStamp = wallFrame(g, 'left', VX0);
  const eastStamp = wallFrame(g, 'right', VX1);

  for (const bx of [32, 62, 130, 160]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 108, half: 3, stone: 0xcfcbbd, trim: 0xc9a24b });
  }
  for (const bx of [32, 62, 130, 160]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 108, half: 3, stone: 0xcfcbbd, trim: 0xc9a24b });
  }
  for (const bz of [32, 62, 94, 124]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: 108, half: 3, stone: 0xcfcbbd, trim: 0xc9a24b });
    steppedPier(eastStamp, { center: bz, base: DECK_Y, spring: 108, half: 3, stone: 0xcfcbbd, trim: 0xc9a24b });
  }

  // Projecting Corbelled South Star-Arch Vault Portal (X: 74..118, Z: 134..142, clear entry 2.0m x 2.875m)
  setBandedAlabaster(g, VCX - 22, DECK_Y + 1, VZ1, VCX + 22, 82, VZ1 + 7, coarse);
  clearBox(g, VCX - 16, DECK_Y + 1, VZ1 - 8, VCX + 16, 68, VZ1 + 9);
  const porchStamp = wallFrame(g, 'front', VZ1 + 7);
  archRing(porchStamp, {
    center: VCX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 6,
    stone: 0xe8e5dd,
    joint: 0x7a8196,
    key: 0xdbae4b,
  });
  // Gilded bronze star-crest pediment over portal
  for (let py = 0; py <= 14; py++) {
    const hw = Math.max(2, 22 - Math.floor(py * 1.4));
    setBox(g, VCX - hw, 82 + py, VZ1 + 1, VCX + hw, 82 + py, VZ1 + 8, pickSlate(py, coarse), undefined);
    setBox(g, VCX - hw + 2, 82 + py, VZ1 + 6, VCX + hw - 2, 82 + py, VZ1 + 7, 0xe8e5dd, undefined);
  }
  // Gilded tuning-fork emblem mounted on south pediment
  setBox(g, VCX - 1, 86, VZ1 + 8, VCX + 1, 90, VZ1 + 9, 0xdbae4b, 'metal');
  setBox(g, VCX - 4, 90, VZ1 + 8, VCX + 4, 91, VZ1 + 9, 0xdbae4b, 'metal');
  setBox(g, VCX - 4, 92, VZ1 + 8, VCX - 3, 98, VZ1 + 9, 0xdbae4b, 'metal');
  setBox(g, VCX + 3, 92, VZ1 + 8, VCX + 4, 98, VZ1 + 9, 0xdbae4b, 'metal');
  setBox(g, VCX, 94, VZ1 + 8, VCX, 95, VZ1 + 9, 0xffe89c, 'glow');
  // Flanking star-lantern sconces on porch
  for (const lx of [VCX - 21, VCX + 21]) {
    setBox(g, lx, 52, VZ1 + 8, lx, 57, VZ1 + 10, 0x8f6f33, 'metal');
    setBox(g, lx - 1, 47, VZ1 + 8, lx + 1, 51, VZ1 + 10, 0xffe89c, 'glow');
  }

  // Cut-Through Deep-Blue Lapis Star-Pattern Lancet Stained-Glass Windows on ALL 4 Facades
  // South (front): 1F + 2F flanking portal & center upper lancet
  addLancetWindow(g, 'front', VZ1, 47, 34, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'front', VZ1, 145, 34, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'front', VZ1, 47, 80, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'front', VZ1, 145, 80, 10, 22, coarse, glassPanes);

  // North (rear): 1F + 2F flanking central crucible chimney
  addLancetWindow(g, 'rear', VZ0, 47, 34, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 75, 34, 8, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 117, 34, 8, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 145, 34, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 47, 80, 10, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 75, 80, 8, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 117, 80, 8, 22, coarse, glassPanes);
  addLancetWindow(g, 'rear', VZ0, 145, 80, 10, 22, coarse, glassPanes);

  // West (left) & East (right): 3 bays x 2 stories
  for (const wz of [47, 78, 109]) {
    addLancetWindow(g, 'left', VX0, wz, 34, 10, 22, coarse, glassPanes);
    addLancetWindow(g, 'left', VX0, wz, 80, 10, 22, coarse, glassPanes);
    addLancetWindow(g, 'right', VX1, wz, 34, 10, 22, coarse, glassPanes);
    addLancetWindow(g, 'right', VX1, wz, 80, 10, 22, coarse, glassPanes);
  }

  // 3. Steep Blue-Slate Vaulted Gable Roof (Y: 114..152, ridge along X axis)
  const roofRise = 36;
  for (let ry = 0; ry <= roofRise; ry++) {
    const zInset = Math.floor((ry / roofRise) * 54);
    const zMin = VZ0 - 4 + zInset;
    const zMax = VZ1 + 4 - zInset;
    if (zMin > zMax) break;
    const tCol = pickSlate(ry, coarse);
    // West & East alabaster gable walls
    setBandedAlabaster(g, VX0, WALL_EAVES_Y + ry, Math.max(VZ0, zMin + 2), VX0 + 4, WALL_EAVES_Y + ry, Math.min(VZ1, zMax - 2), coarse);
    setBandedAlabaster(g, VX1 - 4, WALL_EAVES_Y + ry, Math.max(VZ0, zMin + 2), VX1, WALL_EAVES_Y + ry, Math.min(VZ1, zMax - 2), coarse);
    // Steep slate roof slopes
    setBox(g, VX0 - 4, WALL_EAVES_Y + ry, zMin, VX1 + 4, WALL_EAVES_Y + ry, zMin + 3, tCol, undefined);
    setBox(g, VX0 - 4, WALL_EAVES_Y + ry, zMax - 3, VX1 + 4, WALL_EAVES_Y + ry, zMax, tCol, undefined);
  }
  // Gilded bronze roof ridge cresting
  setBox(g, VX0 - 4, WALL_EAVES_Y + roofRise, VCZ - 2, VX1 + 4, WALL_EAVES_Y + roofRise + 2, VCZ + 2, 0xc9a24b, 'metal');

  // 4. Central Octagonal Alabaster & Gilded-Bronze Resonator Drum, Ribbed Dome & Tuning-Fork Finial (Y: 118..194)
  const DRUM_R = 26;
  const DRUM_Y0 = 118;
  const DRUM_Y1 = 154;
  for (let y = DRUM_Y0; y <= DRUM_Y1; y++) {
    for (let z = VCZ - DRUM_R; z <= VCZ + DRUM_R; z++) {
      for (let x = VCX - DRUM_R; x <= VCX + DRUM_R; x++) {
        const dx = Math.abs(x - VCX);
        const dz = Math.abs(z - VCZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= DRUM_R && oct >= DRUM_R - 4) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, isRib ? 0xc9a24b : pickAlabaster(y, x, z, coarse), isRib ? 'metal' : undefined);
        } else if (oct < DRUM_R - 4 && y <= DRUM_Y0 + 28) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Clerestory lancet windows on the 4 cardinal drum faces
  addLancetWindow(g, 'front', VCZ + DRUM_R, VCX, 134, 8, 14, coarse, glassPanes);
  addLancetWindow(g, 'rear', VCZ - DRUM_R, VCX, 134, 8, 14, coarse, glassPanes);
  addLancetWindow(g, 'left', VCX - DRUM_R, VCZ, 134, 8, 14, coarse, glassPanes);
  addLancetWindow(g, 'right', VCX + DRUM_R, VCZ, 134, 8, 14, coarse, glassPanes);

  // Ribbed Slate & Gilded-Bronze Acoustic Dome (Y: 155..178)
  for (let dy = 0; dy <= 23; dy++) {
    const r = Math.max(2, Math.round(DRUM_R * Math.cos((dy / 23) * (Math.PI / 2))));
    const y = 155 + dy;
    for (let z = VCZ - r; z <= VCZ + r; z++) {
      for (let x = VCX - r; x <= VCX + r; x++) {
        const dx = Math.abs(x - VCX);
        const dz = Math.abs(z - VCZ);
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= Math.max(0, r - 3)) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, isRib ? 0xdbae4b : pickSlate(dy, coarse), isRib ? 'metal' : undefined);
        }
      }
    }
  }
  // Sky-Reaching Gilded-Bronze Tuning-Fork Resonator Finial (Y: 178..194)
  setBox(g, VCX - 3, 178, VCZ - 3, VCX + 3, 180, VCZ + 3, 0xc9a24b, 'metal');
  setBox(g, VCX - 1, 180, VCZ - 1, VCX + 1, 184, VCZ + 1, 0xdbae4b, 'metal');
  setBox(g, VCX - 6, 184, VCZ - 1, VCX + 6, 185, VCZ + 1, 0xdbae4b, 'metal');
  setBox(g, VCX - 6, 186, VCZ - 1, VCX - 5, 193, VCZ + 1, 0xdbae4b, 'metal');
  setBox(g, VCX + 5, 186, VCZ - 1, VCX + 6, 193, VCZ + 1, 0xdbae4b, 'metal');
  setBox(g, VCX - 1, 188, VCZ - 1, VCX + 1, 190, VCZ + 1, 0xffe89c, 'glow');

  // 5. North Star-Sand Crucible Hearth & Continuous Hollow Vertical Alabaster Chimney Flue
  setBandedAlabaster(g, CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, coarse);
  // Gilded bronze chimney collar & crown cap
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 3, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y - 1, CHIM_Z1 + 1, 0xc9a24b, 'metal');
  // Continuous unobstructed hollow vertical flue from firebox to sky
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  // Firebox opening facing south into 1F resonator chamber
  clearBox(g, FLUE_X0, DECK_Y + 4, FLUE_Z1, FLUE_X1, DECK_Y + 20, CHIM_Z1 + 4);
  // Glowing star-sand crucible embers inside hearth firebox
  setBox(g, FLUE_X0 + 1, DECK_Y + 4, FLUE_Z0 + 1, FLUE_X1 - 1, DECK_Y + 6, FLUE_Z1 - 1, 0xffe89c, 'glow');
  setBox(g, FLUE_X0 - 1, DECK_Y + 21, CHIM_Z1, FLUE_X1 + 1, DECK_Y + 23, CHIM_Z1 + 2, 0x4a3b32, 'wood');

  // 6. Walkable 2-Story Interior: Central Starfall Crystal Pedestal, Concentric Bronze Rings, Gallery & Staircase
  // 2F Walnut Observation Gallery Balcony encircling central open acoustic well (X: 60..132, Z: 46..110 open)
  setBox(g, VX0 + 5, F2_FLOOR_Y, VZ0 + 5, VX1 - 5, F2_FLOOR_Y + 2, VZ1 - 5, 0x695346, 'wood');
  clearBox(g, 60, F2_FLOOR_Y - 1, 46, 132, F2_FLOOR_Y + 4, 110);
  // Gilded bronze & walnut balustrade ringing the 2F central well
  setBox(g, 58, F2_FLOOR_Y + 3, 44, 134, F2_FLOOR_Y + 12, 45, 0x4a3b32, 'wood');
  setBox(g, 58, F2_FLOOR_Y + 3, 111, 134, F2_FLOOR_Y + 12, 112, 0x4a3b32, 'wood');
  setBox(g, 58, F2_FLOOR_Y + 3, 44, 59, F2_FLOOR_Y + 12, 112, 0x4a3b32, 'wood');
  setBox(g, 133, F2_FLOOR_Y + 3, 44, 134, F2_FLOOR_Y + 12, 112, 0x4a3b32, 'wood');
  setBox(g, 58, F2_FLOOR_Y + 13, 44, 134, F2_FLOOR_Y + 13, 45, 0xc9a24b, 'metal');
  setBox(g, 58, F2_FLOOR_Y + 13, 111, 134, F2_FLOOR_Y + 13, 112, 0xc9a24b, 'metal');
  setBox(g, 58, F2_FLOOR_Y + 13, 44, 59, F2_FLOOR_Y + 13, 112, 0xc9a24b, 'metal');
  setBox(g, 133, F2_FLOOR_Y + 13, 44, 134, F2_FLOOR_Y + 13, 112, 0xc9a24b, 'metal');

  // Walkable Smoked-Walnut Staircase along West Bay (X: 32..46, Z: 38..86)
  clearBox(g, 32, F2_FLOOR_Y - 2, 38, 46, F2_FLOOR_Y + 18, 66);
  for (let st = 0; st < 16; st++) {
    const sy = DECK_Y + 1 + st * 3;
    const sz = 84 - st * 3;
    setBox(g, 32, sy, sz - 2, 46, sy + 2, sz, 0x4a3b32, 'wood');
  }

  // Central Stepped Basalt & Brass Starfall Crystal Core Pedestal (CX = 96, CZ = 78)
  setBox(g, VCX - 16, DECK_Y + 1, VCZ - 16, VCX + 16, DECK_Y + 3, VCZ + 16, 0x393d4a, undefined);
  setBox(g, VCX - 12, DECK_Y + 4, VCZ - 12, VCX + 12, DECK_Y + 6, VCZ + 12, 0x5c6273, undefined);
  setBox(g, VCX - 6, DECK_Y + 7, VCZ - 6, VCX + 6, DECK_Y + 14, VCZ + 6, 0x474c5c, undefined);
  setBox(g, VCX - 7, DECK_Y + 14, VCZ - 7, VCX + 7, DECK_Y + 15, VCZ + 7, 0xc9a24b, 'metal');
  // Sculpted Faceted Starfall Crystal Core atop pedestal
  for (let dy = 0; dy <= 16; dy++) {
    const r = dy <= 8 ? Math.floor(1 + dy * 0.45) : Math.max(0, Math.floor(4.6 - (dy - 8) * 0.55));
    const col = dy >= 6 && dy <= 10 ? 0xffe89c : 0xb8e6fc;
    const mat = dy >= 6 && dy <= 10 ? 'glow' : 'metal';
    setBox(g, VCX - r, DECK_Y + 16 + dy, VCZ - r, VCX + r, DECK_Y + 16 + dy, VCZ + r, col, mat);
  }
  // Concentric Gilded-Bronze Tuning-Fork Resonance Rings surrounding crystal core (static sculpted cradle)
  const ringCenterY = DECK_Y + 24;
  for (let deg = 0; deg < 360; deg += coarse ? 15 : 8) {
    const rad = (deg * Math.PI) / 180;
    const rx1 = Math.round(VCX + Math.cos(rad) * 14);
    const ry1 = Math.round(ringCenterY + Math.sin(rad) * 14);
    setBox(g, rx1, ry1, VCZ - 1, rx1, ry1, VCZ + 1, 0xdbae4b, 'metal');
    const rz2 = Math.round(VCZ + Math.cos(rad) * 18);
    const ry2 = Math.round(ringCenterY + Math.sin(rad) * 18);
    setBox(g, VCX - 1, ry2, rz2, VCX + 1, ry2, rz2, 0xc9a24b, 'metal');
  }
  // 4 Bronze Anchor Stanchions grounding the outer resonance ring to the dais
  for (const [sx, sz] of [[VCX - 14, VCZ], [VCX + 14, VCZ], [VCX, VCZ - 18], [VCX, VCZ + 18]]) {
    setBox(g, sx - 1, DECK_Y + 4, sz - 1, sx + 1, ringCenterY, sz + 1, 0x8f6f33, 'metal');
  }

  // Acoustic Tuning Workbenches & Harmonic Organ Pipes inside 1F West & East Bays
  setBox(g, 34, DECK_Y + 1, 96, 52, DECK_Y + 12, 114, 0x4a3b32, 'wood');
  setBox(g, 36, DECK_Y + 13, 98, 50, DECK_Y + 13, 112, 0xefe3ba, undefined);
  setBox(g, 140, DECK_Y + 1, 66, 158, DECK_Y + 12, 90, 0x4a3b32, 'wood');
  setBox(g, 142, DECK_Y + 13, 68, 156, DECK_Y + 13, 88, 0xefe3ba, undefined);
  // Gilded brass resonance pipes mounted on East inner wall
  if (!coarse) {
    for (let pi = 0; pi < 5; pi++) {
      const pz = 68 + pi * 5;
      const ph = 18 + (pi % 3) * 6;
      setBox(g, 158, DECK_Y + 14, pz, 160, DECK_Y + 14 + ph, pz + 1, 0xc9a24b, 'metal');
    }
  }

  // 7. Monastic Indigo & Gold-Trimmed Acoustic Banners (clothParts strictly pin: 'top' or 'left')
  clothParts.push(
    {
      id: 'south_portal_west_astral_banner',
      pin: 'top',
      position: [toWorldX(VCX - 19), toWorldY(84), toWorldZ(VZ1 + 8.5)],
      size: [0.55, 1.5],
      color: 0x2f375e,
      trimColor: 0xdbae4b,
    },
    {
      id: 'south_portal_east_astral_banner',
      pin: 'top',
      position: [toWorldX(VCX + 19), toWorldY(84), toWorldZ(VZ1 + 8.5)],
      size: [0.55, 1.5],
      color: 0x2f375e,
      trimColor: 0xdbae4b,
    },
    {
      id: 'west_facade_harmonic_pennant',
      pin: 'left',
      position: [toWorldX(VX0 - 3), toWorldY(98), toWorldZ(VCZ)],
      size: [0.5, 1.3],
      color: 0x264e59,
      trimColor: 0xdbae4b,
    },
    {
      id: 'east_facade_harmonic_pennant',
      pin: 'left',
      position: [toWorldX(VX1 + 3), toWorldY(98), toWorldZ(VCZ)],
      size: [0.5, 1.3],
      color: 0x264e59,
      trimColor: 0xdbae4b,
    },
  );

  return { g, glassPanes, clothParts };
}

function applyFoundationYShift(handle, shiftY) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += shiftY;
      const x = pos[k];
      const y = pos[k + 1];
      const z = pos[k + 2];
      if (x < bMinX) bMinX = x;
      if (y < bMinY) bMinY = y;
      if (z < bMinZ) bMinZ = z;
      if (x > bMaxX) bMaxX = x;
      if (y > bMaxY) bMaxY = y;
      if (z > bMaxZ) bMaxZ = z;
    }
    if (bMinX < minX) minX = bMinX;
    if (bMinY < minY) minY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(minY)) {
    const syncedBounds = {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) >= 1 ? 1 : 0;
  const { g, glassPanes, clothParts } = buildVaultVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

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

  applyFoundationYShift(handle, -GRADE * VS);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export default build;

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9281,"y":0.9,"z":0.1412},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9281,"y":0.9,"z":-0.5587},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9281,"y":0.9,"z":0.1412},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0828,"y":0,"z":-0.1381},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":-0.8381},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":-0.1381},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.3062},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.4563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.3062},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9281,0.9,-0.5587]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0828,0,-0.8381],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.4563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1125,12.925,10.1125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":3.5388,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0778,"z":0,"hx":1.841,"hz":3.5388,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8621,0,0],[1.1573,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0778,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":3.5388,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7643,"z":0,"hx":2.1546,"hz":3.5388,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3324,0,0],[0.687,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7643,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_as_lab_starfall_resonator_vault_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_as_lab_starfall_resonator_vault_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
