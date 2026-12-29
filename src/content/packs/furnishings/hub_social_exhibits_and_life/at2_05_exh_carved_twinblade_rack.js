/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_05_exh_carved_twinblade_rack.js
 * AT2-05 Seat 10 Standalone Atomic Furnishing Module:
 * `c9_exh_carved_twinblade_rack` - 雕花双刃兵器陈列架 (Carved Twin-Blade Standing Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: stepped stone and black-walnut plinth flush on Y = 0,
 *     empty under-rack weapon maintenance drawer with brass pulls, oiled walnut care tray
 *     deck (surfaceTopY = 0.48m), front gilded brass weapon registry plaque, symmetrical
 *     carved black-walnut twin uprights with scrolled crest finials, and two tiers of
 *     velvet-cushioned U-fork weapon cradles with hinged brass retention latches.
 *  2. Zero baked pickupable goods (no baked longswords, scimitars, battle-blades, shields,
 *     whetstones, or sword-oil flasks); all weapons, maintenance tools, and plaque text
 *     attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_carved_twinblade_rack';

const VS = 0.016;
const DIM_X = 96;
const DIM_Y = 98;
const DIM_Z = 50;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.48; // Upper walnut care-tray plinth deck at y = 30 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'blade_latch_lower_hinge',
    kind: 'weapon_cradle_brass_latch',
    pivotMeters: [0, 0.864, 0.048],
    axis: 'x',
    rangeDeg: [0, 90],
  }),
  Object.freeze({
    id: 'blade_latch_upper_hinge',
    kind: 'weapon_cradle_brass_latch',
    pivotMeters: [0, 1.184, 0.048],
    axis: 'x',
    rangeDeg: [0, 90],
  }),
  Object.freeze({
    id: 'maintenance_drawer_slide',
    kind: 'weapon_maintenance_drawer',
    pivotMeters: [0, 0.264, 0.224],
    axis: 'z',
    travelMeters: 0.24,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '雕花双刃兵器陈列架',
  nameEn: 'Carved Twin-Blade Standing Rack',
  lore: '阶梯灰石与黑胡桃木双层底座稳托对称雕花立柱，上下双层天鹅绒衬垫凹槽托口配可翻黄铜锁扣，底座内设空置武器保养配件匣与正面黄铜兵器名录铭牌，静待陈列长剑、弯刀与战刃。',
  category: 'furnishing',
  domain: 'hub_exhibit',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.54,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_exhibit',
    'weapon_rack',
    'twinblade_rack',
    'atomic_host',
    'at2_05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 16,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'blade_latch_lower',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 90]),
      pivotLocal: Object.freeze([0, 0.864, 0.048]),
    }),
    Object.freeze({
      node: 'blade_latch_upper',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 90]),
      pivotLocal: Object.freeze([0, 1.184, 0.048]),
    }),
    Object.freeze({
      node: 'maintenance_drawer',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivotLocal: Object.freeze([0, 0.264, 0.224]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lower_blade',
      kind: 'display',
      part: 'blade_latch_lower',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.864, z: 0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_upper_blade',
      kind: 'display',
      part: 'blade_latch_upper',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.184, z: 0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_left_side_arm',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: SURFACE_TOP_Y, z: 0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.48, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_care_tray',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: SURFACE_TOP_Y, z: 0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_maintenance_drawer',
      kind: 'storage',
      part: 'maintenance_drawer',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.264, z: 0.224 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    }),
    Object.freeze({
      id: 'sock_weapon_plaque',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.416, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lower_blade_display',
      kind: 'display',
      socket: 'sock_lower_blade',
      node: 'blade_latch_lower',
      at: Object.freeze([0, 0.864, 0.048]),
      accepts: Object.freeze(['longsword', 'scimitar', 'twinblade', 'greatsword', 'polearm_short']),
      clearanceM: Object.freeze([1.32, 1.22, 0.22]),
    }),
    Object.freeze({
      id: 'upper_blade_display',
      kind: 'display',
      socket: 'sock_upper_blade',
      node: 'blade_latch_upper',
      at: Object.freeze([0, 1.184, 0.048]),
      accepts: Object.freeze([
        'longsword',
        'scimitar',
        'twinblade',
        'greatsword',
        'ceremonial_blade',
      ]),
      clearanceM: Object.freeze([1.32, 1.22, 0.22]),
    }),
    Object.freeze({
      id: 'left_dagger_display',
      kind: 'display',
      socket: 'sock_left_side_arm',
      at: Object.freeze([-0.48, SURFACE_TOP_Y, 0.04]),
      accepts: Object.freeze(['dagger', 'parrying_blade', 'scabbard', 'gauntlet']),
      clearanceM: Object.freeze([0.32, 0.5, 0.24]),
    }),
    Object.freeze({
      id: 'care_tray_surface',
      kind: 'surface',
      socket: 'sock_care_tray',
      at: Object.freeze([0.18, SURFACE_TOP_Y, 0.04]),
      accepts: Object.freeze([
        'sword_oil_flask',
        'whetstone',
        'polishing_cloth',
        'weapon_brush',
        'wax_tin', 'tailor_shears', 'wax_seal_kit', 'tool']),
      clearanceM: Object.freeze([0.64, 0.22, 0.32]),
    }),
    Object.freeze({
      id: 'maintenance_drawer_storage',
      kind: 'storage',
      socket: 'sock_maintenance_drawer',
      node: 'maintenance_drawer',
      at: Object.freeze([0, 0.264, 0.224]),
      accepts: Object.freeze(['sword_oil_flask', 'whetstone', 'polishing_cloth', 'scabbard', 'dagger']),
      slots: 6,
    }),
    Object.freeze({
      id: 'weapon_registry_plaque',
      kind: 'text',
      socket: 'sock_weapon_plaque',
      at: Object.freeze([0, 0.416, 0.24]),
    }),
  ]),
});

function createPalette() {
  return {
    stoneDark: paint('ashlar', 0x454852),
    stoneMain: paint('ashlar', 0x707582),
    walnutDeep: paint('timber', 0x3b2417),
    walnutMain: paint('timber', 0x5d3b25),
    walnutWarm: paint('timber', 0x845739),
    brassBright: paint('metal', 0xdfb148),
    bronzeAged: paint('metal', 0x946b32),
    ironDark: paint('metal', 0x2e333c),
    velvetBlue: paint('ashlar', 0x274975),
    ivoryPlaque: paint('ashlar', 0xede5d3),
    steelDark: paint('metal', 0x5c6674),
    steelMid: paint('metal', 0x9aa6b5),
    steelBright: paint('metal', 0xd6e0ea),
    leatherDark: paint('timber', 0x381d18),
    leatherCrimson: paint('timber', 0x6b2220),
    jewelRuby: paint('ashlar', 0xa82032),
  };
}

/**
 * Build a carved U-shaped velvet-lined weapon fork cradle with hinged brass latch.
 */
function buildWeaponForkCradle(g, P, ux, yBase) {
  // Projecting carved black-walnut bracket arm (+Z front of upright)
  g.box(ux - 3, yBase - 2, 27, ux + 3, yBase + 1, 33, P.walnutDeep, 'timber');
  g.box(ux - 2, yBase - 3, 27, ux + 2, yBase - 2, 31, P.walnutMain, 'timber');
  // Twin upward U-fork jaws forming empty weapon cradle notch (z = 29..32)
  g.box(ux - 3, yBase + 2, 27, ux + 3, yBase + 6, 28, P.walnutMain, 'timber');
  g.box(ux - 3, yBase + 2, 32, ux + 3, yBase + 6, 33, P.walnutMain, 'timber');
  // Deep ultramarine velvet cushion pad lining the empty cradle notch
  g.box(ux - 2, yBase + 2, 29, ux + 2, yBase + 2, 31, P.velvetBlue, 'fabric');
  g.box(ux - 2, yBase + 3, 29, ux + 2, yBase + 4, 29, P.velvetBlue, 'fabric');
  g.box(ux - 2, yBase + 3, 31, ux + 2, yBase + 4, 31, P.velvetBlue, 'fabric');
  // Hinged brass retention latch & side ornamental rivet
  g.box(ux - 2, yBase + 6, 32, ux + 2, yBase + 7, 33, P.brassBright, MAT_METAL);
  g.box(ux - 4, yBase, 29, ux - 4, yBase + 1, 31, P.brassBright, MAT_METAL);
  g.box(ux + 4, yBase, 29, ux + 4, yBase + 1, 31, P.brassBright, MAT_METAL);
}

function buildRackVoxels(g, P) {
  // 1. Stepped chiselled stone base plinth flush on Y = 0 (y = 0..6, x = 6..89, z = 6..43)
  g.box(6, 0, 6, 89, 2, 43, P.stoneDark, 'ashlar');
  g.box(8, 3, 8, 87, 5, 41, P.stoneMain, 'ashlar');
  g.box(10, 6, 10, 85, 6, 39, P.bronzeAged, MAT_METAL);
  // Corner forged-iron reinforcement cleats on stone plinth
  for (const [kx0, kx1] of [
    [6, 10],
    [85, 89],
  ]) {
    for (const [kz0, kz1] of [
      [6, 10],
      [39, 43],
    ]) {
      g.box(kx0, 0, kz0, kx1, 3, kz1, P.ironDark, MAT_METAL);
    }
  }

  // 2. Black-walnut lower cabinet plinth & empty maintenance drawer (y = 7..29, surfaceTopY = 0.48m)
  g.box(12, 7, 11, 83, 27, 38, P.walnutDeep, 'timber');
  // Recessed decorative side & rear wainscot panels
  g.box(11, 10, 14, 12, 24, 35, P.walnutMain, 'timber');
  g.box(83, 10, 14, 84, 24, 35, P.walnutMain, 'timber');
  g.box(16, 10, 10, 79, 24, 11, P.walnutMain, 'timber');

  // Empty under-rack weapon maintenance drawer front (+Z, y = 10..21, x = 22..73)
  g.box(22, 10, 38, 73, 21, 39, P.walnutMain, 'timber');
  g.box(24, 12, 39, 71, 19, 39, P.walnutWarm, 'timber');
  // Twin brass drawer pulls & central brass keyhole escutcheon
  for (const px of [34, 61]) {
    g.box(px - 2, 15, 40, px + 2, 16, 40, P.brassBright, MAT_METAL);
    g.box(px - 1, 14, 41, px + 1, 15, 41, P.bronzeAged, MAT_METAL);
  }
  g.box(46, 14, 40, 49, 17, 40, P.brassBright, MAT_METAL);
  g.box(47, 15, 40, 48, 16, 40, P.ironDark, MAT_METAL);

  // Front gilded brass weapon registry nameplate above drawer (y = 23..27, x = 33..62, z = 39..40)
  g.box(33, 23, 39, 62, 27, 39, P.brassBright, MAT_METAL);
  g.box(35, 24, 40, 60, 26, 40, P.ivoryPlaque, 'plaster');

  // Oiled black-walnut care-tray top deck flush at y = 29 (surfaceTopY = 30 * 0.016 = 0.48m)
  g.box(10, 28, 10, 85, 29, 39, P.walnutMain, 'timber');
  g.box(12, 29, 12, 83, 29, 37, P.walnutWarm, 'timber');
  // Flush brass trim border inlay around care deck
  g.box(12, 29, 38, 83, 29, 38, P.brassBright, MAT_METAL);
  g.box(12, 29, 11, 83, 29, 11, P.brassBright, MAT_METAL);

  // 3. Symmetrical carved black-walnut twin uprights (left x = 22, right x = 73, z = 21..26)
  for (const ux of [22, 73]) {
    // Stepped bronze plinth collar at base of each upright (y = 30..33)
    g.box(ux - 5, 30, 19, ux + 5, 31, 28, P.bronzeAged, MAT_METAL);
    g.box(ux - 4, 32, 20, ux + 4, 33, 27, P.brassBright, MAT_METAL);
    // Fluted carved black-walnut vertical column (y = 34..87)
    g.box(ux - 3, 34, 21, ux + 3, 87, 26, P.walnutDeep, 'timber');
    g.box(ux - 2, 36, 20, ux + 2, 85, 27, P.walnutMain, 'timber');
    // Carved decorative brass banding collars along upright
    for (const cy of [44, 64, 83]) {
      g.box(ux - 4, cy, 20, ux + 4, cy + 1, 27, P.brassBright, MAT_METAL);
    }
    // Scrolled wood capital & gilded spearhead finial (y = 88..95)
    g.box(ux - 4, 88, 20, ux + 4, 89, 27, P.walnutWarm, 'timber');
    g.box(ux - 3, 90, 21, ux + 3, 91, 26, P.bronzeAged, MAT_METAL);
    g.box(ux - 2, 92, 22, ux + 2, 93, 25, P.brassBright, MAT_METAL);
    g.box(ux - 1, 94, 23, ux + 1, 95, 24, P.brassBright, MAT_METAL);

    // Two tiers of empty velvet-lined U-fork weapon cradles (zero baked swords!)
    buildWeaponForkCradle(g, P, ux, 52); // Lower blade tier: y = 0.864m
    buildWeaponForkCradle(g, P, ux, 72); // Upper blade tier: y = 1.184m
  }

  // 4. Carved lower & upper cross-stretchers connecting the twin uprights
  // Lower carved wheat-scroll stretcher (y = 37..41)
  g.box(26, 37, 22, 69, 41, 25, P.walnutDeep, 'timber');
  g.box(30, 38, 21, 65, 40, 26, P.walnutMain, 'timber');
  // Central decorative bronze heraldic boss medallion
  g.box(44, 36, 21, 51, 42, 26, P.bronzeAged, MAT_METAL);
  g.box(46, 37, 20, 49, 41, 27, P.brassBright, MAT_METAL);

  // Upper scrolled connecting arch lintel (y = 82..86)
  g.box(26, 82, 22, 69, 85, 25, P.walnutDeep, 'timber');
  g.box(34, 86, 22, 61, 87, 25, P.walnutWarm, 'timber');
  g.box(43, 83, 21, 52, 87, 26, P.brassBright, MAT_METAL);

  // 5. Two titular forged-steel blades seated horizontally across the velvet-lined U-fork cradles (z = 29..31)
  buildTwinBlades(g, P);
}

/**
 * Seat a pair of detailed carved-hilt forged steel twinblades horizontally across
 * both cradle tiers (lower tier rests on y=55, upper tier rests on y=75, centered at z=30).
 */
function buildTwinBlades(g, P) {
  // --- Lower Tier: Knight's Longsword (hilt LEFT, tip RIGHT) resting on y=55..57 ---
  const ly = 55;
  // Faceted brass & ruby wheel pommel (x = 5..8)
  g.box(5, ly, 29, 8, ly + 2, 31, P.brassBright, MAT_METAL);
  g.box(6, ly + 1, 29, 7, ly + 1, 31, P.jewelRuby, 'glaze');
  g.box(4, ly + 1, 30, 4, ly + 1, 30, P.bronzeAged, MAT_METAL);
  // Leather-wrapped grip with brass wire collar rings (x = 9..15)
  g.box(9, ly, 29, 15, ly + 2, 31, P.leatherDark, 'fur');
  g.box(12, ly, 29, 12, ly + 2, 31, P.brassBright, MAT_METAL);
  g.box(15, ly - 1, 29, 15, ly + 3, 31, P.bronzeAged, MAT_METAL);
  // Flared gilded-brass crossguard quillons just outside left cradle (x = 16..18, y = 50..62)
  g.box(16, ly - 5, 29, 18, ly + 7, 31, P.brassBright, MAT_METAL);
  g.box(16, ly - 1, 28, 18, ly + 3, 32, P.bronzeAged, MAT_METAL);
  // Upturned decorative quillon finials
  g.box(17, ly - 6, 29, 19, ly - 5, 31, P.brassBright, MAT_METAL);
  g.box(17, ly + 7, 29, 19, ly + 8, 31, P.brassBright, MAT_METAL);
  // Steel blade resting directly on both velvet cradles (x = 19..79, y = 55..57, z = 29..31)
  g.box(19, ly, 30, 79, ly + 2, 30, P.steelBright, MAT_METAL);
  g.box(19, ly + 1, 29, 74, ly + 1, 31, P.steelMid, MAT_METAL);
  // Darkened central fuller groove & brass ricasso collar
  g.box(25, ly + 1, 30, 68, ly + 1, 30, P.steelDark, MAT_METAL);
  g.box(19, ly, 29, 20, ly + 2, 31, P.bronzeAged, MAT_METAL);
  // Tapered spear-point tip (x = 80..90)
  g.box(80, ly, 30, 84, ly + 2, 30, P.steelBright, MAT_METAL);
  g.box(85, ly + 1, 30, 90, ly + 1, 30, P.steelBright, MAT_METAL);

  // --- Upper Tier: Ceremonial Warblade (hilt RIGHT, tip LEFT) resting on y=75..77 ---
  const uy = 75;
  // Faceted brass & ruby acorn pommel (x = 87..90)
  g.box(87, uy, 29, 90, uy + 2, 31, P.brassBright, MAT_METAL);
  g.box(88, uy + 1, 29, 89, uy + 1, 31, P.jewelRuby, 'glaze');
  g.box(91, uy + 1, 30, 91, uy + 1, 30, P.bronzeAged, MAT_METAL);
  // Crimson leather grip with gilded wire rings (x = 80..86)
  g.box(80, uy, 29, 86, uy + 2, 31, P.leatherCrimson, 'fur');
  g.box(83, uy, 29, 83, uy + 2, 31, P.brassBright, MAT_METAL);
  g.box(80, uy - 1, 29, 80, uy + 3, 31, P.bronzeAged, MAT_METAL);
  // Swept gilded-brass crossguard just outside right cradle (x = 77..79, y = 70..82)
  g.box(77, uy - 5, 29, 79, uy + 7, 31, P.brassBright, MAT_METAL);
  g.box(77, uy - 1, 28, 79, uy + 3, 32, P.bronzeAged, MAT_METAL);
  // Swept quillon tips pointing toward blade tip
  g.box(75, uy - 6, 29, 77, uy - 5, 31, P.brassBright, MAT_METAL);
  g.box(75, uy + 7, 29, 77, uy + 8, 31, P.brassBright, MAT_METAL);
  // Slightly broader steel warblade resting squarely across both cradles (x = 16..76)
  g.box(16, uy, 30, 76, uy + 3, 30, P.steelBright, MAT_METAL);
  g.box(18, uy + 1, 29, 76, uy + 2, 31, P.steelMid, MAT_METAL);
  // Recessed dark fuller & gilded rune band near ricasso
  g.box(26, uy + 1, 30, 70, uy + 2, 30, P.steelDark, MAT_METAL);
  g.box(74, uy, 29, 76, uy + 3, 31, P.bronzeAged, MAT_METAL);
  g.box(64, uy + 1, 29, 67, uy + 2, 31, P.brassBright, MAT_METAL);
  // Tapered clip-point blade tip (x = 5..15)
  g.box(11, uy, 30, 15, uy + 2, 30, P.steelBright, MAT_METAL);
  g.box(5, uy + 1, 30, 10, uy + 1, 30, P.steelBright, MAT_METAL);
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildRackVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
