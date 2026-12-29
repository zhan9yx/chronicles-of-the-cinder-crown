/**
 * c3_sk_bld_golden_horn_council_pavilion — 金角汗庭议事大帐 (Golden-Horn White-Birch Colonnade Council Ger Pavilion)
 * LA32 Seat 9 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded octagonal frost-proof stone plinth (minY = -1.0m) with wide south ceremonial stairs
 * - Monumental octagonal white-felt council ger ringed by a 16-pillar carved white-birch colonnade,
 *   madder-crimson brocade embroidery bands, turquoise inlay accents, and leaded octagonal windows
 * - South gilded twin-horn gatehouse portal with sweeping sculptural golden bull-horns & solar disc crest
 * - Stepped octagonal white-felt dome with crimson-and-gold radiating ribs, upper clerestory drum, and a
 *   monumental golden-horn crowned toono smoke-ring oculus completely open to the sky
 * - Central bronze sacred council hearth dais with unobstructed vertical smoke flue directly through the
 *   dome oculus (registered in interiorMeta.facilities.hearths)
 * - Dry-carved stone-and-bronze welcome ablution & kumis-cooling basin at the SE colonnade entrance
 *   (strictly zero baked water voxels; full waterBasin registration in spec and interiorMeta)
 * - Walkable interior with Khan's north throne dais, birch staircase, and 2F observation gallery; 4 crimson
 *   and ochre brocade banners (clothParts pin: 'top'); sulde/bell/lantern sway in kineticMetadata
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 204;
const D = 188;

const CX = 96;
const CZ = 94;

const DECK_Y = 24;
const GALLERY_Y = 68;
const EAVES_Y = 94;
const OCULUS_Y = 178;

// SE Welcome Ablution & Kumis-Cooling Basin (Dry-Carved)
const BASIN_X0 = 122;
const BASIN_X1 = 136;
const BASIN_Z0 = 130;
const BASIN_Z1 = 144;
const BASIN_FLOOR_Y = 25;
const BASIN_RIM_Y = 33;

// Central Sacred Council Hearth & Open-Sky Toono Smoke Flue
const FLUE_HALF = 6;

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
  id: 'khanate_welcome_ablution_basin',
  kind: 'ceremonial_ablution_cooling_basin',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 2),
    maxX: toWorldX(BASIN_X1 - 2),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 2),
    maxZ: toWorldZ(BASIN_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(129),
    y: toWorldY(BASIN_RIM_Y + 3),
    z: toWorldZ(BASIN_Z0 + 2),
    source: 'bronze_horn_ewer_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(129),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(BASIN_Z1 - 2),
    target: 'plinth_stone_runnel_drain',
  }),
});

const COUNCIL_HEARTH_SPEC = Object.freeze({
  id: 'khanate_council_hearth',
  roomId: 'central_kurultai_ger_hall',
  kind: 'sacred_bronze_council_brazier',
  firebox: Object.freeze({
    x: toWorldX(CX),
    y: toWorldY(DECK_Y + 8),
    z: toWorldZ(CZ),
    minX: toWorldX(CX - 7),
    maxX: toWorldX(CX + 7),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 11),
    minZ: toWorldZ(CZ - 7),
    maxZ: toWorldZ(CZ + 7),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(CX - FLUE_HALF),
    maxX: toWorldX(CX + FLUE_HALF),
    minZ: toWorldZ(CZ - FLUE_HALF),
    maxZ: toWorldZ(CZ + FLUE_HALF),
    bottomY: toWorldY(DECK_Y + 11),
    topY: toWorldY(H - 1),
  }),
  chimneyCapY: toWorldY(OCULUS_Y + 4),
});

export const entryId = 'c3_sk_bld_golden_horn_council_pavilion';

export const spec = Object.freeze({
  id: entryId,
  name: '金帐白桦木廊议事大毡殿',
  nameEn: 'Golden-Horn White-Birch Colonnade Council Ger Pavilion',
  buildingRole: 'khanate_council_pavilion',
  factionId: 'neutral_steppe_nomad_khanate',
  lore: '敕勒草原诸部会盟的合院式大金帐毡殿，外围环绕雕花白桦木柱回廊与茜草红羊毛围屏，中央厚毛毡阶梯八角穹庐顶高耸鎏金牛角日轮脊饰。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([2.75, 2.5]),
  doorClearWidthM: 2.25,
  doorClearHeightM: 3.0,
  footprintMeters: Object.freeze({ width: 9.75, depth: 9.75 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    feltWhite: 0xe0d8c8,
    feltShade: 0xd4cbb8,
    birchCarved: 0xc8b090,
    cedarDark: 0x583820,
    cedarWarm: 0x785030,
    stoneDark: 0x605048,
    stoneTrim: 0x887868,
    madderCrimson: 0x903028,
    safflowerRed: 0xb84830,
    ochreEmbroidery: 0xc89038,
    gildedGold: 0xe2b244,
    agedBronze: 0x987038,
    turquoiseGem: 0x389088,
    emberGlow: 0xff8c2b,
    lanternGlow: 0xffd26a,
  }),
});

export const facadePlan = Object.freeze({
  style: 'steppe_khanate_octagonal_felt_ger_birch_colonnade',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'gilded_twin_horn_gatehouse_portal_and_solar_crest',
        'ceremonial_stepped_stone_stairs_and_sulde_banner_posts',
        'madder_crimson_brocade_banners_and_lanterns',
        'stepped_octagonal_felt_dome_with_golden_horn_smoke_crown',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'carved_white_birch_colonnade_with_gilded_collars',
        'stepped_stone_plinth_and_madder_brocade_pelmets',
        'leaded_octagonal_clerestory_and_hall_windows',
        'radiating_crimson_and_gold_dome_ribs',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'octagonal_birch_pillar_veranda_and_turquoise_inlay',
        'madder_embroidered_white_felt_drum_wall',
        'arched_lattice_ger_windows',
        'stepped_felt_dome_and_golden_horn_crown',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'octagonal_birch_pillar_veranda_and_se_ablution_basin',
        'madder_embroidered_white_felt_drum_wall',
        'arched_lattice_ger_windows',
        'stepped_felt_dome_and_golden_horn_crown',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([2.75, 2.5]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.25,
      clearHeightM: 3.0,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(48),
      maxX: toWorldX(60),
      minZ: toWorldZ(70),
      maxZ: toWorldZ(116),
      riseMeters: 2.75,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_kurultai_ger_hall',
      name: '汗庭中央金铜圣火议事大殿',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(OCULUS_Y),
      bounds: Object.freeze({
        minX: toWorldX(CX - 52),
        maxX: toWorldX(CX + 52),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(OCULUS_Y),
        minZ: toWorldZ(CZ - 52),
        maxZ: toWorldZ(CZ + 52),
      }),
      features: Object.freeze([
        'khanate_council_hearth',
        'khans_raised_north_throne_dais',
        'open_sky_toono_smoke_crown',
      ]),
    }),
    Object.freeze({
      id: 'upper_birch_observation_gallery',
      name: '二楼白桦环廊观礼台',
      floor: 2,
      floorY: toWorldY(GALLERY_Y + 2),
      ceilingY: toWorldY(130),
      bounds: Object.freeze({
        minX: toWorldX(CX - 50),
        maxX: toWorldX(CX + 50),
        minY: toWorldY(GALLERY_Y + 2),
        maxY: toWorldY(130),
        minZ: toWorldZ(CZ - 50),
        maxZ: toWorldZ(CZ + 16),
      }),
      features: Object.freeze([
        'carved_birch_balustrade',
        'overlook_onto_central_council_hearth',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([COUNCIL_HEARTH_SPEC]),
  }),
});

const P_FELT = paint('silk', 0xe0d8c8); // council_ger_wool_felt

function pickFelt(y, coarse, x = 0, z = 0) {
  if (coarse) return 0xe0d8c8;
  return P_FELT(x, y, z);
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

function octDist(x, z) {
  const dx = Math.abs(x - CX);
  const dz = Math.abs(z - CZ);
  return Math.max(dx, dz, Math.floor(((Math.floor(dx / 2) * 2) + (Math.floor(dz / 2) * 2)) * 0.72));
}

function addGerWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -6; d <= 2; d++) {
        if (face === 'front') g.clear(u, v, plane + d);
        else if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(plane - d, v, u);
      }
    }
  }

  // Carved birch & gilded-gold window surround
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x785030, 'wood');
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, 0xe2b244, 'metal');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0xc8b090, 'wood');
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0xc8b090, 'wood');

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0x903028, undefined);
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0x903028, undefined);
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xf2dfa8,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xf2dfa8,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf2dfa8,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf2dfa8,
    });
  }
}

function buildPavilionVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const PAL_MAT = new Map([
    [0x605048, 'ashlar'],
    [0x887868, 'ashlar'],
    [0x785030, 'timber'],
    [0xc8b090, 'timber'],
    [0x583820, 'timber'],
    [0xe2b244, 'brass'],
    [0x903028, 'fabric'],
    [0xe0d8c8, 'fabric'],
    [0xd4cbb8, 'fabric'],
    [0x389088, 'glaze'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'fabric');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'fabric');
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Octagonal Stone Foundation (Y: 0..16) & Stepped Terrace Plinth (Y: 16..24)
  for (let z = CZ - 76; z <= CZ + 76; z++) {
    for (let x = CX - 76; x <= CX + 76; x++) {
      const d = octDist(x, z);
      if (d <= 76) {
        setBox(g, x, 0, z, x, GROUND_Y, z, 0x605048, undefined);
      }
      if (d <= 74) {
        setBox(g, x, GROUND_Y + 1, z, x, DECK_Y - 2, z, d >= 72 ? 0x887868 : 0x605048, undefined);
      }
      if (d <= 72) {
        setBox(g, x, DECK_Y - 1, z, x, DECK_Y, z, d <= 54 ? 0x785030 : 0x887868, d <= 54 ? 'wood' : undefined);
      }
    }
  }
  // South ceremonial stairs foundation & stone steps (Z: 158..178)
  setBox(g, CX - 28, 0, 156, CX + 28, GROUND_Y, 180, 0x605048, undefined);
  for (let s = 0; s < 4; s++) {
    const sy = DECK_Y - s * 2;
    const sz = 166 + s * 3;
    setBox(g, CX - 24 + s, GROUND_Y, sz, CX + 24 - s, sy, sz + 3, s % 2 === 0 ? 0x887868 : 0x605048, undefined);
  }
  // Twin gilded sulde banner-posts flanking south entry stairs
  for (const sx of [CX - 26, CX + 26]) {
    setBox(g, sx - 2, DECK_Y, 166, sx + 2, DECK_Y + 8, 170, 0x887868, undefined);
    setBox(g, sx - 1, DECK_Y + 8, 167, sx + 1, 78, 169, 0x583820, 'wood');
    setBox(g, sx - 2, 78, 166, sx + 2, 86, 170, 0xe2b244, 'metal');
  }

  // 2. Octagonal White-Felt Ger Drum Wall (Y: 24..94, outer R = 58, inner R = 53)
  for (let y = DECK_Y + 1; y <= EAVES_Y; y++) {
    const isCrimsonBand = y === 34 || y === 35 || y === 66 || y === 67 || y === 89 || y === 90;
    const isGoldBand = y === 36 || y === 68 || y === 91;
    const baseCol = isCrimsonBand ? 0x903028 : isGoldBand ? 0xe2b244 : pickFelt(y, coarse);
    const key = isGoldBand ? 'metal' : undefined;
    for (let z = CZ - 58; z <= CZ + 58; z++) {
      for (let x = CX - 58; x <= CX + 58; x++) {
        const d = octDist(x, z);
        if (d <= 58 && d >= 53) {
          g.set(x, y, z, baseCol, key);
        }
      }
    }
  }

  // Carved White-Birch Colonnade Ring (16 proud pillars around radius 70 + eaves cornice ring)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const px = Math.round(CX + Math.cos(a) * 69);
    const pz = Math.round(CZ + Math.sin(a) * 69);
    // Keep south portal opening clear
    if (pz > CZ + 56 && Math.abs(px - CX) < 22) continue;
    setBox(g, px - 2, DECK_Y + 1, pz - 2, px + 2, DECK_Y + 6, pz + 2, 0x887868, undefined);
    setBox(g, px - 2, DECK_Y + 7, pz - 2, px + 2, EAVES_Y - 2, pz + 2, 0xc8b090, 'wood');
    setBox(g, px - 3, 56, pz - 3, px + 3, 59, pz + 3, 0x903028, undefined);
    setBox(g, px - 3, EAVES_Y - 5, pz - 3, px + 3, EAVES_Y - 2, pz + 3, 0xe2b244, 'metal');
  }
  // Colonnade perimeter eaves beam & crimson-brocade pelmet valance (Y: 88..94)
  for (let z = CZ - 72; z <= CZ + 72; z++) {
    for (let x = CX - 72; x <= CX + 72; x++) {
      const d = octDist(x, z);
      if (d <= 72 && d >= 66) {
        setBox(g, x, EAVES_Y - 2, z, x, EAVES_Y, z, 0x583820, 'wood');
        if (d >= 70) {
          setBox(g, x, EAVES_Y - 6, z, x, EAVES_Y - 3, z, 0x903028, undefined);
          if (!coarse && (x + z) % 8 === 0) {
            g.set(x, EAVES_Y - 5, z, 0x389088, undefined);
          }
        }
      }
    }
  }

  // Cardinal Ger Windows on North, West, and East faces (1F & 2F)
  addGerWindow(g, 'rear', CZ - 58, CX - 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'rear', CZ - 58, CX + 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'rear', CZ - 58, CX, 70, 16, 16, coarse, glassPanes);
  addGerWindow(g, 'left', CX - 58, CZ - 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'left', CX - 58, CZ + 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'left', CX - 58, CZ, 70, 16, 16, coarse, glassPanes);
  addGerWindow(g, 'right', CX + 58, CZ - 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'right', CX + 58, CZ + 16, 40, 12, 20, coarse, glassPanes);
  addGerWindow(g, 'right', CX + 58, CZ, 70, 16, 16, coarse, glassPanes);

  // 3. South Monumental Gilded Twin-Horn Gatehouse Portal (Z: 148..164, clear doorway 2.25m x 3.0m)
  clearBox(g, CX - 18, DECK_Y + 1, CZ + 50, CX + 18, 72, 166);
  const portalStamp = wallFrame(g, 'front', 162);
  steppedPier(portalStamp, { center: CX - 22, base: DECK_Y, spring: 84, half: 4, stone: 0x583820, trim: 0xe2b244 });
  steppedPier(portalStamp, { center: CX + 22, base: DECK_Y, spring: 84, half: 4, stone: 0x583820, trim: 0xe2b244 });
  // Portal lintel canopy & grand archRing
  setBox(g, CX - 26, 76, 152, CX + 26, 86, 164, 0x903028, undefined);
  setBox(g, CX - 28, 86, 150, CX + 28, 89, 166, 0x583820, 'wood');
  setBox(g, CX - 28, 88, 164, CX + 28, 89, 166, 0xe2b244, 'metal');
  archRing(portalStamp, {
    center: CX,
    spring: 60,
    radius: 18,
    thickness: 3,
    depth: 5,
    stone: 0xc8b090,
    joint: 0x903028,
    key: 0xe2b244,
  });
  // Sweeping Gilded Twin Bull-Horns & Solar Disc Crest atop South Portal (Y: 89..112)
  setBox(g, CX - 6, 92, 158, CX + 6, 104, 162, 0xe2b244, 'metal');
  setBox(g, CX - 3, 95, 161, CX + 3, 101, 163, 0x389088, undefined);
  for (let h = 0; h <= 16; h++) {
    const hx = 6 + h;
    const hy = 93 + Math.round((h * h) * 0.075);
    const thick = Math.max(1, 3 - Math.floor(h / 6));
    setBox(g, CX - hx - thick, hy, 158, CX - hx, hy + thick, 162, 0xe2b244, 'metal');
    setBox(g, CX + hx, hy, 158, CX + hx + thick, hy + thick, 162, 0xe2b244, 'metal');
  }
  // Twin glowing ceremonial lanterns flanking the South Portal
  for (const lx of [CX - 22, CX + 22]) {
    setBox(g, lx, 56, 166, lx, 62, 166, 0x987038, 'metal');
    setBox(g, lx - 1, 51, 165, lx + 1, 55, 167, 0xffd26a, 'glow');
  }

  // 4. Dry-Carved SE Ceremonial Ablution & Kumis-Cooling Basin (STRICTLY ZERO BAKED WATER VOXELS)
  setBox(g, BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, 0x887868, undefined);
  setBox(g, BASIN_X0, BASIN_RIM_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 1, BASIN_Z1, 0x987038, 'metal');
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  setBox(g, 128, BASIN_RIM_Y + 1, BASIN_Z0, 130, BASIN_RIM_Y + 5, BASIN_Z0 + 3, 0xe2b244, 'metal');

  // 5. Stepped Octagonal White-Felt Ger Dome, Clerestory Drum & Golden-Horn Crowned Open Oculus (Y: 94..196)
  // Lower sweeping octagonal felt dome (Y: 94..134, radius 72 -> 34)
  for (let y = EAVES_Y; y <= 134; y++) {
    const ys = Math.floor((y - EAVES_Y) / (coarse ? 6 : 4)) * (coarse ? 6 : 4);
    const t = ys / 40;
    const rOut = Math.round(72 - t * 38);
    const rIn = rOut - 4;
    const fCol = pickFelt(y, coarse);
    for (let z = CZ - rOut; z <= CZ + rOut; z++) {
      for (let x = CX - rOut; x <= CX + rOut; x++) {
        const d = octDist(x, z);
        if (d <= rOut && d >= rIn) {
          const dx = Math.abs(x - CX);
          const dz = Math.abs(z - CZ);
          const isRib = dx <= 1 || dz <= 1;
          g.set(x, y, z, isRib ? 0x903028 : fCol, undefined);
        }
      }
    }
  }
  // Upper octagonal clerestory lantern drum (Y: 134..152, radius 34)
  for (let y = 134; y <= 152; y++) {
    const isTrim = y === 134 || y === 135 || y === 151 || y === 152;
    for (let z = CZ - 34; z <= CZ + 34; z++) {
      for (let x = CX - 34; x <= CX + 34; x++) {
        const d = octDist(x, z);
        if (d <= 34 && d >= 30) {
          g.set(x, y, z, isTrim ? 0xe2b244 : 0xe0d8c8, isTrim ? 'metal' : undefined);
        }
      }
    }
  }
  // Clerestory leaded windows on all 4 cardinal sides
  addGerWindow(g, 'front', CZ + 34, CX, 138, 12, 10, coarse, glassPanes);
  addGerWindow(g, 'rear', CZ - 34, CX, 138, 12, 10, coarse, glassPanes);
  addGerWindow(g, 'left', CX - 34, CZ, 138, 12, 10, coarse, glassPanes);
  addGerWindow(g, 'right', CX + 34, CZ, 138, 12, 10, coarse, glassPanes);

  // Upper conical white-felt dome tapering to open Toono smoke-crown (Y: 152..178, radius 35 -> 11)
  for (let y = 152; y <= OCULUS_Y; y++) {
    const ys = Math.floor((y - 152) / (coarse ? 6 : 4)) * (coarse ? 6 : 4);
    const t = ys / 26;
    const rOut = Math.round(35 - t * 24);
    const rIn = Math.max(FLUE_HALF + 1, rOut - 4);
    const fCol = pickFelt(y, coarse);
    for (let z = CZ - rOut; z <= CZ + rOut; z++) {
      for (let x = CX - rOut; x <= CX + rOut; x++) {
        const d = octDist(x, z);
        if (d <= rOut && d >= rIn) {
          const dx = Math.abs(x - CX);
          const dz = Math.abs(z - CZ);
          const isRib = dx <= 1 || dz <= 1;
          g.set(x, y, z, isRib ? 0xe2b244 : fCol, isRib ? 'metal' : undefined);
        }
      }
    }
  }

  // Gilded Bronze Toono Smoke-Crown Ring (Y: 178..184, perimeter only — center 100% OPEN!)
  for (let z = CZ - 12; z <= CZ + 12; z++) {
    for (let x = CX - 12; x <= CX + 12; x++) {
      const d = octDist(x, z);
      if (d <= 12 && d >= FLUE_HALF + 2) {
        setBox(g, x, OCULUS_Y, z, x, OCULUS_Y + 5, z, 0xe2b244, 'metal');
      }
    }
  }
  // Signature Monumental Golden Twin-Horns curving upward from outer Toono rim (leaving flue clear!)
  for (let h = 0; h <= 16; h++) {
    const hx = 11 + h;
    const hy = OCULUS_Y + 2 + Math.round((h * h) * 0.068);
    const thick = Math.max(1, 3 - Math.floor(h / 6));
    setBox(g, CX - hx - thick, hy, CZ - 2, CX - hx, hy + thick, CZ + 2, 0xe2b244, 'metal');
    setBox(g, CX + hx, hy, CZ - 2, CX + hx + thick, hy + thick, CZ + 2, 0xe2b244, 'metal');
  }

  // 6. Central Sacred Bronze Council Hearth Dais & Open-Sky Vertical Smoke Flue
  // Stepped circular hearth dais & aged-bronze cauldron firepit
  for (let z = CZ - 10; z <= CZ + 10; z++) {
    for (let x = CX - 10; x <= CX + 10; x++) {
      const d = octDist(x, z);
      if (d <= 10) {
        setBox(g, x, DECK_Y + 1, z, x, DECK_Y + 3, z, 0x887868, undefined);
      }
      if (d <= 7 && d >= 5) {
        setBox(g, x, DECK_Y + 4, z, x, DECK_Y + 10, z, 0x987038, 'metal');
      }
    }
  }
  // Glowing sacred council embers inside bronze cauldron
  setBox(g, CX - 4, DECK_Y + 4, CZ - 4, CX + 4, DECK_Y + 6, CZ + 4, 0x605048, undefined);
  setBox(g, CX - 3, DECK_Y + 7, CZ - 3, CX + 3, DECK_Y + 8, CZ + 3, 0xff8c2b, 'glow');

  // CRITICAL: True unobstructed continuous vertical smoke flue from central hearth straight out open oculus!
  clearBox(g, CX - FLUE_HALF, DECK_Y + 10, CZ - FLUE_HALF, CX + FLUE_HALF, H - 1, CZ + FLUE_HALF);

  // 7. Walkable Interior: Khan's North Throne Dais, Birch Staircase & 2F Observation Gallery
  // Khan's raised north throne dais draped in madder-crimson felt
  setBox(g, CX - 18, DECK_Y + 1, CZ - 46, CX + 18, DECK_Y + 6, CZ - 32, 0x903028, undefined);
  setBox(g, CX - 12, DECK_Y + 7, CZ - 45, CX + 12, DECK_Y + 20, CZ - 41, 0xc8b090, 'wood');
  setBox(g, CX - 8, DECK_Y + 18, CZ - 44, CX + 8, DECK_Y + 23, CZ - 42, 0xe2b244, 'metal');

  // Semi-circular 2F White-Birch Observation Gallery (north half of ger, outer R = 52, inner R = 36)
  for (let z = CZ - 52; z <= CZ + 14; z++) {
    for (let x = CX - 52; x <= CX + 52; x++) {
      const d = octDist(x, z);
      if (d <= 52 && d >= 36) {
        setBox(g, x, GALLERY_Y, z, x, GALLERY_Y + 2, z, 0xc8b090, 'wood');
        if (d <= 38) {
          setBox(g, x, GALLERY_Y + 8, z, x, GALLERY_Y + 9, z, 0x583820, 'wood');
          if ((x + z) % 6 === 0) {
            setBox(g, x, GALLERY_Y + 3, z, x, GALLERY_Y + 8, z, 0xc8b090, 'wood');
          }
        }
      }
    }
  }
  // Walkable cedar-and-birch staircase ascending along inner west wall (1F -> 2F Gallery)
  clearBox(g, 47, GALLERY_Y, 68, 61, GALLERY_Y + 4, 114);
  for (let s = 0; s < 15; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 112 - s * 3;
    setBox(g, 48, DECK_Y + 1, sz - 2, 60, sy + 2, sz, 0x785030, 'wood');
    setBox(g, 60, sy + 2, sz - 2, 61, sy + 10, sz, 0xc8b090, 'wood');
  }

  // 8. Four Crimson & Ochre Steppe Brocade Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(CX - 26), toWorldY(76), toWorldZ(170)],
      rotation: [0, 0, 0],
      size: [0.7, 2.3],
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.0,
    },
    {
      position: [toWorldX(CX + 26), toWorldY(76), toWorldZ(170)],
      rotation: [0, 0, 0],
      size: [0.7, 2.3],
      tint: 0x903028,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    },
    {
      position: [toWorldX(CX - 70), toWorldY(84), toWorldZ(CZ)],
      rotation: [0, -Math.PI / 2, 0],
      size: [0.65, 2.1],
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.09,
      phase: 3.0,
    },
    {
      position: [toWorldX(CX + 70), toWorldY(84), toWorldZ(CZ)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.65, 2.1],
      tint: 0xc89038,
      pin: 'top',
      amplitude: 0.09,
      phase: 4.4,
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


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'khanate_welcome_ablution_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
    spillRimY: WATER_BASIN_SPEC.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'ablution_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: (WATER_BASIN_SPEC.bounds.minX + WATER_BASIN_SPEC.bounds.maxX) * 0.5,
          y: WATER_BASIN_SPEC.rimY,
          z: (WATER_BASIN_SPEC.bounds.minZ + WATER_BASIN_SPEC.bounds.maxZ) * 0.5,
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_council_pavilion_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'council_pavilion',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'council_pavilion_station',
      kind: 'station',
      domain: 'khanate_council',
      socket: 'south_council_pavilion_entrance',
      at: Object.freeze([0, 0.5, 3.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.57,11.44,10.19],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_kurultai_ger_hall","floorId":1,"floorY":0.5,"ceiling":4.5,"kind":"council_hall","x":0,"z":0,"hx":3.25,"hz":3.25}],"connectors":[],"targets":[{"id":"target_council_hall","kind":"council","at":[0,0.5,0]}],"parts":[{"id":"finish_trim","roomId":"central_kurultai_ger_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_kurultai_ger_hall","floorId":1,"floorY":0.5,"ceiling":4.5,"kind":"council_hall","x":-1.4925,"z":0,"hx":1.7575,"hz":3.25},{"roomId":"central_kurultai_ger_hall_alcove","floorId":1,"floorY":0.5,"ceiling":4.5,"kind":"alcove","x":1.8825,"z":0,"hx":1.3675,"hz":3.25}],"connectors":[{"id":"door_alt_central_kurultai_ger_hall_alcove","kind":"doorway","from":"central_kurultai_ger_hall","to":"central_kurultai_ger_hall_alcove","points":[[-0.438,0.5,0],[1.062,0.5,0]]}],"targets":[{"id":"target_council_hall","kind":"council","at":[-1.4925,0.5,0]},{"id":"central_kurultai_ger_hall_alcove_target","kind":"room","at":[1.8825,0.5,0]}],"parts":[{"id":"finish_trim","roomId":"central_kurultai_ger_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildPavilionVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    suldeWindPennants: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(82), toWorldZ(168)]),
      amplitudeRad: 0.25,
      periodSeconds: 4.2,
    }),
    ceremonialBronzeBells: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(86), toWorldZ(164)]),
      amplitudeRad: 0.1,
      periodSeconds: 3.6,
    }),
  });

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.5,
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
  handle.fluidContainers = fluidContainers;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([1]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
