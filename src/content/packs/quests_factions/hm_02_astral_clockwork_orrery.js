/**
 * @file src/content/packs/quests_factions/hm_02_astral_clockwork_orrery.js
 * Skill 15 Mastercraft standalone prop module for HM-02 Seat 3:
 * `c2_qf_quest_astral_clockwork_eclipse_orrery`
 * (星陨日食浑天仪 / The Starfall Solar-Eclipse Clockwork Orrery Calibration).
 *
 * Ornate brass-and-walnut tabletop celestial clockwork orrery:
 * - Grounded at y = 0 on a stepped octagonal carved walnut plinth with brass feet,
 *   inlaid burl waist panels, and an engraved horizontal brass zodiac degree ring.
 * - Exposed interlocking brass spur-gear train (central main drive, compound idler,
 *   eclipse cam pinion, and calibration crown gear) framed by turned brass pillars.
 * - Graduated brass meridian and tilted ecliptic armillary rings encircling a central
 *   gilded sun-orb with warm solar core and an eccentric obsidian-and-gold crescent
 *   eclipse occulting disc.
 * - Three tiered cantilevered brass planetary arms holding burnished copper, gold-veined
 *   lapis lazuli (with orbiting ivory moon), and banded ivory celestial spheres.
 * - Accompanied on the tabletop apron by an unrolled inked parchment star chart scroll
 *   with mahogany rollers and a filigree brass calibration vernier key.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c2_qf_quest_astral_clockwork_eclipse_orrery';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm micro-voxel small_props_culinary_relics standard
const DIM_X = 112; // 0.896m
const DIM_Y = 120; // 0.960m
const DIM_Z = 104; // 0.832m

const OX = 50; // Orrery center X
const OZ = 52; // Orrery center Z
const SUN_Y = 76; // Central sun-orb center Y

const CX = 56;
const CZ = 52;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 14,
  b: 86,
  c: 16,
  d: 88,
  grade: 0,
  plate: 112,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(114 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const kineticMetadata = Object.freeze({
  gearTrain: Object.freeze([
    Object.freeze({
      id: 'main_drive_spur_gear',
      teeth: 16,
      ratio: 1.0,
      axis: 'y',
      pivotLocal: localNominal(OX, 28, OZ),
      radiusM: r4(13 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'compound_idler_spur_gear',
      teeth: 10,
      ratio: -1.6,
      axis: 'y',
      pivotLocal: localNominal(OX + 17, 28, OZ),
      radiusM: r4(8 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'eclipse_cam_pinion',
      teeth: 8,
      ratio: 2.0,
      axis: 'y',
      pivotLocal: localNominal(OX - 14, 33, OZ - 8),
      radiusM: r4(7 * VOXEL_SIZE),
    }),
    Object.freeze({
      id: 'calibration_crown_gear',
      teeth: 8,
      ratio: -2.0,
      axis: 'y',
      pivotLocal: localNominal(OX, 27, OZ + 18),
      radiusM: r4(6 * VOXEL_SIZE),
    }),
  ]),
  planetaryArms: Object.freeze([
    Object.freeze({
      id: 'inner_copper_planet_arm',
      planetMaterial: 'burnished_copper',
      pivotLocal: localNominal(OX, 44, OZ),
      orbitRadiusM: r4(20 * VOXEL_SIZE),
      angularSpeedRadS: 0.42,
      inclinationDeg: 6.5,
    }),
    Object.freeze({
      id: 'middle_lapis_planet_arm',
      planetMaterial: 'lapis_lazuli',
      pivotLocal: localNominal(OX, 50, OZ),
      orbitRadiusM: r4(28.5 * VOXEL_SIZE),
      angularSpeedRadS: 0.24,
      inclinationDeg: 3.0,
      moonOrbit: Object.freeze({
        id: 'lapis_ivory_moon',
        orbitRadiusM: r4(10 * VOXEL_SIZE),
        angularSpeedRadS: 1.35,
      }),
    }),
    Object.freeze({
      id: 'outer_ivory_starfall_arm',
      planetMaterial: 'carved_ivory',
      pivotLocal: localNominal(OX, 56, OZ),
      orbitRadiusM: r4(31.5 * VOXEL_SIZE),
      angularSpeedRadS: 0.14,
      inclinationDeg: 11.0,
    }),
  ]),
  eclipseArmPivot: Object.freeze({
    id: 'crescent_eclipse_occulting_arm',
    pivotLocal: localNominal(OX, SUN_Y, OZ),
    occultingDiscOffsetLocal: Object.freeze([
      r4(3 * VOXEL_SIZE),
      r4(1 * VOXEL_SIZE),
      r4(12 * VOXEL_SIZE),
    ]),
    angularSpeedRadS: 0.18,
    eclipseAlignmentAngleRad: r4(Math.PI),
  }),
});

export const facilities = Object.freeze({
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'starfall_eclipse_orrery_mechanism',
      kind: 'celestial_clockwork_orrery',
      pivotLocal: localNominal(OX, SUN_Y, OZ),
      calibrationVernierKey: true,
      eclipseAlignmentTargetDeg: 180,
      gearCount: 4,
      planetaryArmCount: 3,
    }),
  ]),
});

const FRONT_CALIBRATION_SOCKET = Object.freeze({
  id: 'front_calibration_console',
  actionId: 'activate',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.85 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_CALIBRATION_SOCKET]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'orrery_calibration_control',
      kind: 'control',
      socket: 'front_calibration_console',
      at: localNominal(OX, 26, OZ + 22),
    }),
    Object.freeze({
      id: 'star_chart_scroll_read',
      kind: 'text',
      socket: 'front_calibration_console',
      at: localNominal(92, 4, 82),
    }),
    Object.freeze({
      id: 'eclipse_alignment_clue',
      kind: 'clue',
      socket: 'front_calibration_console',
      at: localNominal(OX, SUN_Y, OZ),
    })
  )
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '星陨日食浑天仪',
  nameZh: '星陨日食浑天仪',
  nameEn: 'The Starfall Solar-Eclipse Clockwork Orrery Calibration',
  lore: '胡桃木八角雕花底座之上嵌刻黄道十二宫铜度环与外露咬合黄铜齿轮组，中央镀金太阳辉球前悬黑曜金边日食掩星月轮，三道悬臂托举青金、赤铜与象牙星体，案侧配黄铜游标校时钥匙与星图羊皮卷。',
  category: 'prop',
  archetype: 'QuestChainGraphBase',
  baseClass: 'QuestChainGraphBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(96 * VOXEL_SIZE),
  footprintD: r3(84 * VOXEL_SIZE),
  totalHeightM: r3(115 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['quest', 'orrery', 'clockwork', 'eclipse', 'astronomy', 'prop']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

function fillOctagonDisk(g, cx, cz, y0, y1, radius, color, mat = 1, innerRadius = 0) {
  const rCeil = Math.ceil(radius);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const d = octDist(dx, dz);
      if (d <= radius && d >= innerRadius) {
        clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
      }
    }
  }
}

function addSpurGear(g, cx, cz, y0, y1, radius, teeth, colorBody, colorRim, colorHub) {
  const outer = radius + 2.2;
  const rCeil = Math.ceil(outer);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 2.3) {
        clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorHub, 'forged_metal');
        continue;
      }
      if (dist <= radius - 2.6) {
        // Four-spoke pierced gear web
        const spoke = Math.abs(dx) <= 1.2 || Math.abs(dz) <= 1.2;
        if (spoke) {
          clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorBody, 'forged_metal');
        }
        continue;
      }
      if (dist <= radius) {
        clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorRim, 'forged_metal');
        continue;
      }
      if (dist <= outer) {
        const ang = Math.atan2(dz, dx);
        if (Math.cos(ang * teeth) > 0.15) {
          clampBox(g, cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorRim, 'forged_metal');
        }
      }
    }
  }
}

function addSphere(g, cx, cy, cz, radius, colorFn, mat = 1) {
  const r = Math.ceil(radius);
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy + dz * dz <= radius * radius) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const col = typeof colorFn === 'function' ? colorFn(dx, dy, dz) : colorFn;
          clampBox(g, x, y, z, x, y, z, col, mat);
        }
      }
    }
  }
}

function addBrassArm(g, x0, y0, z0, x1, y1, z1, elbowY, color, mat = 'forged_metal') {
  // Horizontal cantilevered bar from arbor to elbow, then vertical stem up to planet
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0)));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (elbowY - y0) * Math.sin(t * Math.PI * 0.5));
    clampBox(g, x, y, z, x + 1, y + 1, z + 1, color, mat);
  }
  const yLo = Math.min(elbowY, y1);
  const yHi = Math.max(elbowY, y1);
  clampBox(g, x1, yLo, z1, x1 + 1, yHi, z1 + 1, color, mat);
}

export function buildHm02AstralClockworkOrrery(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    walnutDark: coarsePaint('timber', 0x3b2416, 4),
    walnutMid: coarsePaint('timber', 0x563521, 4),
    walnutBurl: coarsePaint('timber', 0x73492c, 4),
    baizeGreen: 0x264434,
    brassDark: 0x876728,
    brassMid: coarsePaint('metal', 0xb68f3c, 4),
    brassBright: 0xd9b355,
    goldGilt: 0xf0cc63,
    copperBody: coarsePaint('metal', 0xb8663d, 4),
    copperBright: 0xd68456,
    steelBlued: 0x323b4a,
    obsidian: 0x1e2028,
    lapisDeep: 0x22417a,
    lapisMid: 0x325ca3,
    lapisGold: 0xdab652,
    ivoryCream: 0xebe3cf,
    ivoryShade: 0xd2c7ad,
    sunGlow: 0xffe48c,
    emeraldJewel: 0x2e8b5c,
    parchmentLight: coarsePaint('plaster', 0xe5d7b8, 4),
    parchmentEdge: 0xcab995,
    inkIndigo: 0x273554,
    waxCrimson: 0x9c2c2b,
    mahogany: 0x5a241c,
  };

  // =========================================================================
  // 1. STEPPED OCTAGONAL CARVED WALNUT BASE & BRASS ZODIAC DEGREE RING (y=0..24)
  // =========================================================================
  // Grounded octagonal sub-plinth with baize foot pad (y = 0..3, r = 34)
  fillOctagonDisk(g, OX, OZ, 0, 1, 33, P.baizeGreen, 'fabric');
  fillOctagonDisk(g, OX, OZ, 2, 4, 34, P.walnutDark, 'timber');
  // Eight carved brass claw-foot corner brackets grounded at y = 0..5
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const fx = Math.round(OX + Math.cos(ang) * 33.5);
    const fz = Math.round(OZ + Math.sin(ang) * 33.5);
    clampBox(g, fx - 2, 0, fz - 2, fx + 2, 5, fz + 2, P.brassDark, 'forged_metal');
    clampBox(g, fx - 1, 1, fz - 1, fx + 1, 6, fz + 1, P.brassBright, 'forged_metal');
  }

  // Lower carved walnut torus molding & brass fillet band (y = 5..10)
  fillOctagonDisk(g, OX, OZ, 5, 7, 32, P.walnutMid, 'timber');
  fillOctagonDisk(g, OX, OZ, 8, 9, 31, P.brassMid, 'forged_metal');
  fillOctagonDisk(g, OX, OZ, 10, 10, 29, P.walnutDark, 'timber');

  // Recessed octagonal waist drum with burl panels & 8 brass pilasters (y = 11..19)
  fillOctagonDisk(g, OX, OZ, 11, 19, 27, P.walnutMid, 'timber');
  fillOctagonDisk(g, OX, OZ, 13, 17, 28, P.walnutBurl, 'timber', 26);
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(OX + Math.cos(ang) * 28.5);
    const pz = Math.round(OZ + Math.sin(ang) * 28.5);
    clampBox(g, px - 1, 11, pz - 1, px + 1, 19, pz + 1, P.brassBright, 'forged_metal');
  }

  // Upper flared walnut cornice & wide engraved brass zodiac degree ring (y = 20..24)
  fillOctagonDisk(g, OX, OZ, 20, 21, 30, P.walnutDark, 'timber');
  // Dark lapis-enamel compass dial floor inside the zodiac ring (y = 21..22)
  fillOctagonDisk(g, OX, OZ, 21, 22, 24, P.lapisDeep, 'stone');
  // Gilded cardinal meridian inlay cross on the compass dial
  clampBox(g, OX - 22, 22, OZ, OX + 22, 22, OZ, P.goldGilt, 'forged_metal');
  clampBox(g, OX, 22, OZ - 22, OX, 22, OZ + 22, P.goldGilt, 'forged_metal');

  // Wide horizontal brass zodiac degree ring (r = 24..32, y = 21..23)
  for (let dz = -33; dz <= 33; dz += 1) {
    for (let dx = -33; dx <= 33; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 23.5 && d <= 31.8) {
        const edge = d >= 30.2 || d <= 24.8;
        clampBox(
          g,
          OX + dx,
          21,
          OZ + dz,
          OX + dx,
          edge ? 24 : 23,
          OZ + dz,
          edge ? P.brassBright : P.brassMid,
          'forged_metal'
        );
      }
    }
  }
  // 12 raised bright-gold zodiac degree markers around the ring
  for (let i = 0; i < 12; i += 1) {
    const ang = (i * Math.PI) / 6;
    const mx = Math.round(OX + Math.cos(ang) * 27.8);
    const mz = Math.round(OZ + Math.sin(ang) * 27.8);
    clampBox(g, mx - 1, 24, mz - 1, mx + 1, 24, mz + 1, P.goldGilt, 'forged_metal');
  }

  // =========================================================================
  // 2. EXPOSED INTERLOCKING BRASS SPUR-GEAR TRAIN & PILLAR GALLERY (y = 23..42)
  // =========================================================================
  // Four turned brass gallery pillars supporting the upper clockwork plate
  for (const [dx, dz] of [
    [-16, -16],
    [16, -16],
    [-16, 16],
    [16, 16],
  ]) {
    clampBox(g, OX + dx - 1, 23, OZ + dz - 1, OX + dx + 1, 40, OZ + dz + 1, P.brassMid, 'forged_metal');
    clampBox(g, OX + dx - 2, 24, OZ + dz - 2, OX + dx + 2, 25, OZ + dz + 2, P.brassBright, 'forged_metal');
    clampBox(g, OX + dx - 2, 38, OZ + dz - 2, OX + dx + 2, 39, OZ + dz + 2, P.brassBright, 'forged_metal');
  }
  // Openwork upper brass gear-bridge ring at y = 39..41
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 16.5 && d <= 21.5) {
        clampBox(g, OX + dx, 39, OZ + dz, OX + dx, 41, OZ + dz, P.brassMid, 'forged_metal');
      }
    }
  }
  // Bridge cross-spokes carrying the central arbor bushing
  clampBox(g, OX - 18, 39, OZ - 1, OX + 18, 40, OZ + 1, P.brassDark, 'forged_metal');
  clampBox(g, OX - 1, 39, OZ - 18, OX + 1, 40, OZ + 18, P.brassDark, 'forged_metal');

  // Central blued-steel vertical arbor shaft & concentric brass drive sleeves (y = 23..67)
  clampBox(g, OX - 1, 23, OZ - 1, OX + 1, 67, OZ + 1, P.steelBlued, 'forged_metal');
  clampBox(g, OX - 3, 41, OZ - 3, OX + 3, 58, OZ + 3, P.brassMid, 'forged_metal');
  clampBox(g, OX - 4, 42, OZ - 4, OX + 4, 43, OZ + 4, P.goldGilt, 'forged_metal');
  clampBox(g, OX - 4, 57, OZ - 4, OX + 4, 58, OZ + 4, P.goldGilt, 'forged_metal');

  // Gear 1: Central main drive spur gear (r = 12, 16 teeth, y = 26..29)
  addSpurGear(g, OX, OZ, 26, 29, 12, 16, P.brassDark, P.brassBright, P.steelBlued);
  // Gear 2: Meshing compound idler spur gear on east arbor (r = 7.5, 10 teeth, y = 26..29) + upper pinion
  clampBox(g, OX + 17, 23, OZ, OX + 17, 39, OZ, P.steelBlued, 'forged_metal');
  addSpurGear(g, OX + 17, OZ, 26, 29, 7.5, 10, P.copperBody, P.copperBright, P.steelBlued);
  addSpurGear(g, OX + 17, OZ, 32, 34, 4.5, 8, P.brassDark, P.goldGilt, P.steelBlued);
  // Gear 3: Eclipse cam pinion gear on northwest arbor (r = 6.5, 8 teeth, y = 31..34)
  clampBox(g, OX - 14, 23, OZ - 8, OX - 14, 39, OZ - 8, P.steelBlued, 'forged_metal');
  addSpurGear(g, OX - 14, OZ - 8, 31, 34, 6.5, 8, P.brassDark, P.brassBright, P.steelBlued);
  // Gear 4: Front calibration crown gear & vernier index pointer (z = OZ + 18)
  clampBox(g, OX, 23, OZ + 18, OX, 36, OZ + 18, P.steelBlued, 'forged_metal');
  addSpurGear(g, OX, OZ + 18, 25, 28, 5.5, 8, P.copperBody, P.goldGilt, P.steelBlued);
  // Front brass vernier calibration dial bracket projecting slightly at z = OZ + 28..32
  clampBox(g, OX - 4, 20, OZ + 28, OX + 4, 26, OZ + 32, P.brassBright, 'forged_metal');
  clampBox(g, OX - 1, 22, OZ + 33, OX + 1, 24, OZ + 33, P.emeraldJewel, 'emissive_glass');

  // =========================================================================
  // 3. GRADUATED BRASS MERIDIAN & ECLIPTIC ARMILLARY RINGS (y = 38..114)
  // =========================================================================
  const RING_R = 34;
  // Twin orthogonal meridian armillary rings rising from y = 42 to north spire y = 110
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const u = Math.round(Math.cos(rad) * RING_R);
    const v = Math.round(Math.sin(rad) * RING_R);
    const y = SUN_Y + v;
    if (y >= 41 && y <= 111) {
      const col = deg % 30 === 0 ? P.goldGilt : P.brassMid;
      // East-West meridian ring (in X-Y plane)
      clampBox(g, OX + u - 1, y, OZ - 1, OX + u + 1, y + 1, OZ + 1, col, 'forged_metal');
      // North-South meridian ring (in Z-Y plane)
      clampBox(g, OX - 1, y, OZ + u - 1, OX + 1, y + 1, OZ + u + 1, col, 'forged_metal');
    }
  }
  // Tilted ecliptic brass band encircling the sun-orb (r = 34, tilted 16 deg)
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.round(Math.cos(rad) * RING_R);
    const dz = Math.round(Math.sin(rad) * RING_R);
    const dy = Math.round(dx * 0.28);
    const col = deg % 30 === 0 ? P.goldGilt : P.brassBright;
    clampBox(g, OX + dx, SUN_Y + dy - 1, OZ + dz, OX + dx + 1, SUN_Y + dy + 1, OZ + dz + 1, col, 'forged_metal');
  }
  // North celestial finial spire atop the armillary meridian crown (y = 109..114)
  clampBox(g, OX - 2, 109, OZ - 2, OX + 2, 111, OZ + 2, P.brassBright, 'forged_metal');
  clampBox(g, OX - 1, 112, OZ - 1, OX + 1, 113, OZ + 1, P.goldGilt, 'forged_metal');
  clampBox(g, OX, 114, OZ, OX, 114, OZ, P.goldGilt, 'forged_metal');

  // =========================================================================
  // 4. CENTRAL GILDED SUN-ORB & CRESCENT ECLIPSE OCCULTING DISC (y = 76)
  // =========================================================================
  // Warm glowing solar core inside faceted gilded brass bands
  addSphere(g, OX, SUN_Y, OZ, 8.2, (dx, dy, dz) => {
    if (Math.abs(dy) <= 1 || Math.abs(dx) <= 1) return P.goldGilt;
    return P.sunGlow;
  }, 'emissive_glass');
  // Sculpted burnished gold equatorial & meridian corona straps around the sun-orb
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const sx = Math.round(OX + Math.cos(rad) * 8.6);
    const sz = Math.round(OZ + Math.sin(rad) * 8.6);
    clampBox(g, sx, SUN_Y, sz, sx, SUN_Y, sz, P.goldGilt, 'forged_metal');
  }
  // Delicate radial gilded solar corona spikes
  for (const [dx, dy, dz] of [
    [11, 0, 0],
    [-11, 0, 0],
    [0, 11, 0],
    [0, 0, -11],
    [8, 8, 0],
    [-8, 8, 0],
    [8, -8, 0],
    [-8, -8, 0],
  ]) {
    clampBox(g, OX + dx, SUN_Y + dy, OZ + dz, OX + Math.round(dx * 0.8), SUN_Y + Math.round(dy * 0.8), OZ + Math.round(dz * 0.8), P.goldGilt, 'forged_metal');
  }

  // Crescent Eclipse Occulting Disc on curved blued-steel eccentric arm in front of sun-orb
  const EC_X = OX + 3;
  const EC_Y = SUN_Y + 1;
  const EC_Z = OZ + 12;
  // Curved eccentric arm from central collar (y = 58) up to eclipse disc
  addBrassArm(g, OX, 58, OZ + 2, EC_X, EC_Y - 6, EC_Z, 61, P.steelBlued, 'forged_metal');
  // Obsidian occulting disc with bright gilded crescent eclipse rim
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 6.8) {
        const crescentRim = dist >= 5.2 && dx >= -1;
        clampBox(
          g,
          EC_X + dx,
          EC_Y + dy,
          EC_Z,
          EC_X + dx,
          EC_Y + dy,
          EC_Z + 1,
          crescentRim ? P.goldGilt : P.obsidian,
          crescentRim ? 'forged_metal' : 'stone'
        );
      }
    }
  }

  // =========================================================================
  // 5. CANTILEVERED PLANETARY ARMS & LAPIS / COPPER / IVORY SPHERES
  // =========================================================================
  // Arm 1: Inner Burnished Copper Planet (west-northwest: x = 33, y = 68, z = 41)
  addBrassArm(g, OX - 3, 44, OZ - 1, 33, 63, 41, 47, P.brassMid);
  addSphere(g, 33, 68, 41, 4.5, (dx, dy) => (Math.abs(dy) <= 1 ? P.copperBright : P.copperBody), 'forged_metal');
  // Miniature brass ring around copper planet
  for (let deg = 0; deg < 360; deg += 18) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(33 + Math.cos(rad) * 7);
    const rz = Math.round(41 + Math.sin(rad) * 7);
    clampBox(g, rx, 68 + Math.round(Math.cos(rad) * 2), rz, rx, 68 + Math.round(Math.cos(rad) * 2), rz, P.goldGilt, 'forged_metal');
  }

  // Arm 2: Middle Lapis Lazuli Planet with Gold Pyrite Veins & Orbiting Ivory Moon (east-south: x = 76, y = 78, z = 63)
  addBrassArm(g, OX + 3, 50, OZ + 1, 76, 72, 63, 53, P.brassBright);
  addSphere(g, 76, 78, 63, 5.8, (dx, dy, dz) => {
    if ((dx + dy * 2 + dz) % 7 === 0) return P.lapisGold;
    return dy > 0 ? P.lapisMid : P.lapisDeep;
  }, 'stone');
  // Secondary miniature moon-crank holding orbiting ivory moon sphere (x = 85, y = 83, z = 68)
  addBrassArm(g, 76, 72, 63, 85, 80, 68, 73, P.goldGilt);
  addSphere(g, 85, 83, 68, 2.5, (dx, dy) => (dy > 0 ? P.ivoryCream : P.ivoryShade), 'plaster');

  // Arm 3: Outer Carved Ivory Starfall Planet (northeast: x = 75, y = 88, z = 34)
  addBrassArm(g, OX + 3, 56, OZ - 2, 75, 82, 34, 60, P.brassMid);
  addSphere(g, 75, 88, 34, 5.2, (dx, dy) => (Math.abs(dy) === 2 ? P.goldGilt : dy > 0 ? P.ivoryCream : P.ivoryShade), 'plaster');
  // Inclined brass astrolabe collar around ivory planet
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(75 + Math.cos(rad) * 7.8);
    const rz = Math.round(34 + Math.sin(rad) * 7.8);
    clampBox(g, rx, 88 + Math.round(Math.sin(rad) * 2.5), rz, rx, 88 + Math.round(Math.sin(rad) * 2.5), rz, P.brassBright, 'forged_metal');
  }

  // =========================================================================
  // 6. PARCHMENT STAR CHART SCROLL & BRASS CALIBRATION VERNIER KEY (y = 0..10)
  // =========================================================================
  // Unrolled parchment star chart scroll on front-right tabletop (x = 76..106, z = 66..96, y = 0..7)
  clampBox(g, 78, 0, 70, 104, 1, 92, P.parchmentLight, 'plaster');
  clampBox(g, 78, 1, 70, 104, 1, 71, P.parchmentEdge, 'plaster');
  clampBox(g, 78, 1, 91, 104, 1, 92, P.parchmentEdge, 'plaster');
  // Inked celestial grid & crimson eclipse arc diagram on parchment face (y = 2)
  clampBox(g, 81, 2, 74, 101, 2, 74, P.inkIndigo, 'plaster');
  clampBox(g, 81, 2, 88, 101, 2, 88, P.inkIndigo, 'plaster');
  for (let deg = 0; deg < 360; deg += 20) {
    const rad = (deg * Math.PI) / 180;
    const sx = Math.round(91 + Math.cos(rad) * 6);
    const sz = Math.round(81 + Math.sin(rad) * 5);
    clampBox(g, sx, 2, sz, sx, 2, sz, deg < 180 ? P.waxCrimson : P.inkIndigo, 'plaster');
  }
  // Crimson wax astronomer's seal in lower-right corner of scroll
  clampBox(g, 99, 2, 86, 102, 3, 89, P.waxCrimson, 'plaster');
  // Twin turned mahogany & brass scroll rollers (z = 67..70 and z = 92..95)
  for (const rz of [68, 94]) {
    clampBox(g, 76, 0, rz - 1, 106, 5, rz + 1, P.mahogany, 'timber');
    clampBox(g, 77, 1, rz - 2, 105, 4, rz + 2, P.parchmentEdge, 'plaster');
    clampBox(g, 74, 1, rz - 1, 76, 4, rz + 1, P.brassBright, 'forged_metal');
    clampBox(g, 106, 1, rz - 1, 108, 4, rz + 1, P.brassBright, 'forged_metal');
  }

  // Brass calibration vernier key resting beside east zodiac ring (x = 84..106, z = 46..58, y = 0..7)
  // Square clockwork winding barrel & tapered shank
  clampBox(g, 84, 0, 50, 96, 3, 53, P.brassMid, 'forged_metal');
  clampBox(g, 83, 0, 50, 86, 4, 53, P.steelBlued, 'forged_metal');
  // Filigree oval brass bow handle with emerald vernier sight-jewel
  clampBox(g, 96, 0, 46, 106, 3, 57, P.brassBright, 'forged_metal');
  g.clearBox(99, 0, 49, 103, 4, 54);
  clampBox(g, 96, 2, 51, 98, 4, 52, P.emeraldJewel, 'emissive_glass');

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default buildHm02AstralClockworkOrrery;

export const build = buildHm02AstralClockworkOrrery;
