import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_painted_troupe_caravan';

const VS = 0.032;
const DIM_X = 78;
const DIM_Y = 86;
const DIM_Z = 122;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '彩绘巡演篷车',
  nameEn: 'Painted Travelling Troupe Caravan',
  category: 'vessel',
  functionalSlotType: 'vehicle_caravan',
  footprintW: 3,
  footprintD: 4,
  heightM: 2.68,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 6,
    displaySlotCapacity: 4,
    storageSlotCapacity: 8,
    customerSeatCapacity: 2,
    lightRadiusM: 3.0,
  },
  actionId: 'stage_troupe_performance',
  palette: {
    woodDark: 0x451a03,
    woodMid: 0x7c2d12,
    woodWarm: 0x9a3412,
    woodLight: 0xd97706,
    metalDark: 0x334155,
    metalAccent: 0xfacc15,
    canopyA: 0x7e22ce,
    canopyB: 0x0284c7,
    trimA: 0x16a34a,
    trimB: 0xfef08a,
    cargoSack: 0xb45309,
    bannerRed: 0xe11d48,
    lanternGlow: 0xffb703,
  },
  tags: ['c11', 'vehicle', 'land_carriage', 'troupe_caravan', 'camp_wagon'],
};

const KINETIC_METADATA = [
  {
    node: 'stage_fold_deck',
    kind: 'hinge_flap',
    pivotLocal: { x: toLocalX(50), y: toLocalY(23), z: toLocalZ(63) },
    axis: [0, 0, 1],
    rangeRad: [0, 1.57],
    restRad: 1.57,
  },
  {
    node: 'underbody_prop_locker',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(46), y: toLocalY(16), z: toLocalZ(61) },
    axis: [0, 0, 1],
    rangeRad: [0, 1.57],
    restRad: 0,
  },
  {
    node: 'driver_brake_lever',
    kind: 'rotary_lever',
    pivotLocal: { x: toLocalX(46), y: toLocalY(24), z: toLocalZ(26) },
    axis: [1, 0, 0],
    rangeRad: [-0.45, 0.45],
    restRad: 0,
  },
  {
    node: 'rear_axle_wheels',
    kind: 'rotary_wheel',
    pivotLocal: { x: toLocalX(33), y: toLocalY(13), z: toLocalZ(88) },
    axis: [1, 0, 0],
    rangeRad: [0, 6.283],
    restRad: 0,
  },
];

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'stage_proscenium_curtain_front',
    pin: 'top',
    position: Object.freeze([toLocalX(51), toLocalY(55), toLocalZ(43)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    size: Object.freeze([0.34, 0.96]),
    color: spec.palette.bannerRed,
    trimColor: spec.palette.metalAccent,
  }),
  Object.freeze({
    id: 'stage_proscenium_curtain_rear',
    pin: 'top',
    position: Object.freeze([toLocalX(51), toLocalY(55), toLocalZ(83)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    size: Object.freeze([0.34, 0.96]),
    color: spec.palette.bannerRed,
    trimColor: spec.palette.metalAccent,
  }),
  Object.freeze({
    id: 'caravan_canopy_valance',
    pin: 'top',
    position: Object.freeze([toLocalX(50), toLocalY(68), toLocalZ(63)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    size: Object.freeze([1.48, 0.28]),
    color: spec.palette.canopyA,
    trimColor: spec.palette.trimB,
  }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'troupe_caravan_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 65,
    note: 'Dry sealed timber wagon deck bilge/rain runoff void.',
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([2.496, 2.752, 3.904]),
      options: Object.freeze(['troupe_caravan_plan']),
    }),
    Object.freeze({
      id: 'stage_proscenium_slot',
      kind: 'wall',
      at: Object.freeze([0, 0, 0.1]),
      yaw: 0,
      sizeM: Object.freeze([1.0, 1.8, 0.2]),
      options: Object.freeze(['painted_proscenium']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'troupe_caravan_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'caravan_stage_deck',
          floorId: 0,
          floorY: 0,
          ceiling: 2.0,
          kind: 'stage',
          x: 0,
          z: 0.2,
          hx: 0.85,
          hz: 1.0,
        }),
        Object.freeze({
          roomId: 'caravan_driver_bench',
          floorId: 0,
          floorY: 0,
          ceiling: 2.0,
          kind: 'cab',
          x: 0,
          z: -1.15,
          hx: 0.75,
          hz: 0.35,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'cab_to_stage',
          kind: 'doorway',
          from: 'caravan_driver_bench',
          to: 'caravan_stage_deck',
          points: Object.freeze([
            Object.freeze([0, 0, -0.95]),
            Object.freeze([0, 0, -0.55]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_stage_deck',
          kind: 'display',
          at: Object.freeze([0, 0, 0.2]),
        }),
        Object.freeze({
          id: 't_driver_bench',
          kind: 'seat',
          at: Object.freeze([0, 0, -1.15]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'stage_proscenium_slot', roomId: 'caravan_stage_deck' }),
      ]),
    }),
    Object.freeze({
      id: 'painted_proscenium',
      kind: 'wall',
      material: 'painted_timber',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'rear_axle_wheels',
    kind: 'rotary_wheel',
    pivotLocal: Object.freeze({ x: toLocalX(33), y: toLocalY(13), z: toLocalZ(88) }),
    axis: Object.freeze([1, 0, 0]),
    rangeRad: Object.freeze([0, 6.283]),
    restRad: 0,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'driver_bench',
    label: 'Driver Bench Seat',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(8), y: 0, z: toLocalZ(26) }),
      facingYaw: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(33), y: toLocalY(29), z: toLocalZ(28) }),
      facingYaw: Math.PI,
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(6), y: 0, z: toLocalZ(26) }),
      facingYaw: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'stage_front',
    label: 'Street Stage Proscenium Stance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(84), y: 0, z: toLocalZ(63) }),
      facingYaw: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(72), y: toLocalY(24), z: toLocalZ(63) }),
      facingYaw: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(63) }),
      facingYaw: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'locker_access',
    label: 'Underbody Prop Locker Stance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(4), y: 0, z: toLocalZ(61) }),
      facingYaw: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(18), y: toLocalY(16), z: toLocalZ(61) }),
      facingYaw: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(61) }),
      facingYaw: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'rear_ladder',
    label: 'Rear Boarding Ladder Stance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(33), y: 0, z: toLocalZ(124) }),
      facingYaw: 0,
      yaw: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(33), y: toLocalY(24), z: toLocalZ(98) }),
      facingYaw: 0,
      yaw: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(33), y: 0, z: toLocalZ(128) }),
      facingYaw: Math.PI,
      yaw: Math.PI,
    }),
  }),
]);

export const furnishingMeta = {
  id: entryId,
  category: 'travelling_troupe_caravan',
  surfaceTopY: toLocalY(24),
  storageProfile: {
    slots: 8,
    capacityKg: 120,
  },
  articulations: [
    {
      node: 'stage_fold_deck',
      kind: 'hinge_flap',
      axis: 'z',
      pivotLocal: { x: toLocalX(50), y: toLocalY(23), z: toLocalZ(63) },
      range: [0, 1.57],
    },
    {
      node: 'underbody_prop_locker',
      kind: 'hinge_door',
      axis: 'z',
      pivotLocal: { x: toLocalX(46), y: toLocalY(16), z: toLocalZ(61) },
      range: [0, 1.57],
    },
    {
      node: 'driver_brake_lever',
      kind: 'rotary_lever',
      axis: 'x',
      pivotLocal: { x: toLocalX(46), y: toLocalY(24), z: toLocalZ(26) },
      range: [-0.45, 0.45],
    },
  ],
  interactionSockets,
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'driver_seat',
      kind: 'seat',
      socket: 'driver_bench',
      at: [toLocalX(33), toLocalY(29), toLocalZ(28)],
    },
    {
      id: 'brake_lever_control',
      kind: 'control',
      socket: 'driver_bench',
      node: 'driver_brake_lever',
      at: [toLocalX(46), toLocalY(31), toLocalZ(26)],
    },
    {
      id: 'stage_prop_display',
      kind: 'display',
      socket: 'stage_front',
      node: 'stage_fold_deck',
      accepts: ['lute_instrument', 'theater_mask', 'stage_lantern', 'troupe_banner', 'lute', 'instrument', 'lantern'],
      clearanceM: [0.68, 1.05, 1.48],
      at: [toLocalX(61), toLocalY(24), toLocalZ(63)],
    },
    {
      id: 'stage_deck_surface',
      kind: 'surface',
      socket: 'stage_front',
      accepts: ['prop_trunk', 'costume_bundle', 'playbill_stack', 'lute_instrument', 'lute', 'instrument', 'music_box', 'vanity_box', 'parchment_sheet', 'crate'],
      clearanceM: [0.64, 0.85, 1.44],
      at: [toLocalX(60), toLocalY(24), toLocalZ(63)],
    },
    {
      id: 'underbody_locker_storage',
      kind: 'storage',
      socket: 'locker_access',
      node: 'underbody_prop_locker',
      accepts: ['costume_bundle', 'theater_mask', 'lute_instrument', 'prop_trunk', 'playbill_stack'],
      slots: 8,
      at: [toLocalX(33), toLocalY(16), toLocalZ(61)],
    },
    {
      id: 'troupe_marquee_text',
      kind: 'text',
      socket: 'stage_front',
      at: [toLocalX(52), toLocalY(60), toLocalZ(63)],
    },
  ],
};

function clampInt(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v | 0));
}

function matForColor(col) {
  const p = spec.palette;
  if (col === p.lanternGlow) return 'glaze';
  if (col === p.metalDark || col === p.metalAccent) return 'brass';
  if (col === p.canopyA || col === p.canopyB || col === p.trimA || col === p.trimB || col === p.bannerRed) return 'fabric';
  return 'timber';
}

function setVox(g, x, y, z, col) {
  const ix = x | 0;
  const iy = y | 0;
  const iz = z | 0;
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, col === 0 ? 'timber' : matForColor(col));
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col) {
  const ax = clampInt(x0, 0, DIM_X - 1);
  const bx = clampInt(x1, 0, DIM_X - 1);
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const az = clampInt(z0, 0, DIM_Z - 1);
  const bz = clampInt(z1, 0, DIM_Z - 1);
  const mat = col === 0 ? 'timber' : matForColor(col);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  fillBox(g, x0, y0, z0, x1, y1, z1, 0);
}

function fillWheelX(g, x0, x1, cy, cz, outerR, rimCol, ironCol, spokeCol, hubCol, isHi) {
  const innerR = outerR - 2.3;
  const hubR = 2.6;
  const rInt = Math.ceil(outerR);
  for (let dy = -rInt; dy <= rInt; dy++) {
    for (let dz = -rInt; dz <= rInt; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist > outerR + 0.15) continue;
      let col = 0;
      if (dist >= outerR - 1.05) {
        col = ironCol;
      } else if (dist >= innerR) {
        col = rimCol;
      } else if (dist <= hubR) {
        col = hubCol;
      } else {
        const ang = Math.atan2(dy, dz);
        const spokeWave = Math.abs(Math.sin(ang * 4));
        if (spokeWave < (isHi ? 0.16 : 0.22)) col = spokeCol;
      }
      if (!col) continue;
      const y = cy + dy;
      const z = cz + dz;
      for (let x = x0; x <= x1; x++) {
        if (dist <= hubR && (x === x0 || x === x1)) {
          setVox(g, x, y, z, hubCol);
        } else if (dist >= innerR || x === ((x0 + x1) >> 1)) {
          setVox(g, x, y, z, col);
        }
      }
    }
  }
  // Protruding hub cap
  const midX = (x0 + x1) >> 1;
  setVox(g, x0 - 1, cy, cz, hubCol);
  setVox(g, x1 + 1, cy, cz, hubCol);
  setVox(g, midX, cy, cz, ironCol);
}

function buildPaintedTroupeCaravanVoxels(g, isHi) {
  const p = spec.palette;
  const woodDark = p.woodDark;
  const woodMid = p.woodMid;
  const woodWarm = p.woodWarm;
  const woodLight = p.woodLight;
  const iron = p.metalDark;
  const gold = p.metalAccent;
  const purple = p.canopyA;
  const azure = p.canopyB;
  const emerald = p.trimA;
  const cream = p.trimB;
  const crimson = p.bannerRed;

  // 1. Four Iron-Rimmed Painted Spoked Wheels (flush on Y=0)
  // Front wheels: radius 10, center Y=10 -> bottom at Y=0
  fillWheelX(g, 11, 14, 10, 34, 10, crimson, iron, woodLight, gold, isHi);
  fillWheelX(g, 52, 55, 10, 34, 10, crimson, iron, woodLight, gold, isHi);
  // Rear wheels: radius 13, center Y=13 -> bottom at Y=0
  fillWheelX(g, 10, 13, 13, 88, 13, crimson, iron, woodLight, gold, isHi);
  fillWheelX(g, 53, 56, 13, 88, 13, crimson, iron, woodLight, gold, isHi);

  // Heavy iron-bound timber axles & leaf springs
  fillBox(g, 13, 9, 33, 53, 11, 35, iron);
  fillBox(g, 12, 12, 87, 54, 14, 89, iron);
  for (const sx of [18, 46]) {
    fillBox(g, sx, 12, 28, sx + 2, 15, 40, iron);
    fillBox(g, sx, 15, 80, sx + 2, 18, 94, iron);
    // Longitudinal chassis rails (Y=18..21)
    fillBox(g, sx, 18, 22, sx + 2, 21, 96, woodDark);
  }
  // Cross chassis bolsters
  for (const cz of [24, 44, 64, 84, 95]) {
    fillBox(g, 18, 18, cz, 48, 20, cz + 2, woodDark);
  }

  // 2. Under-Chassis Empty Prop Storage Locker (Y=12..19, X=20..46, Z=48..74)
  fillBox(g, 20, 12, 48, 46, 18, 74, woodDark);
  fillBox(g, 22, 14, 50, 44, 17, 72, 0); // hollow empty interior!
  fillBox(g, 20, 12, 48, 46, 13, 74, woodMid);
  // Left access hatch panel with iron strap bands & gold lock clasp
  fillBox(g, 19, 13, 52, 19, 17, 70, woodWarm);
  fillBox(g, 19, 13, 54, 19, 17, 55, iron);
  fillBox(g, 19, 13, 67, 19, 17, 68, iron);
  fillBox(g, 19, 15, 60, 19, 16, 62, gold);

  // 3. Front Draft Shafts, Footboard & Driver's Bench Seat (Z=2..31)
  for (const dx of [22, 42]) {
    fillBox(g, dx, 18, 2, dx + 2, 20, 24, woodMid);
    fillBox(g, dx, 18, 2, dx + 2, 20, 4, iron); // hitch collar
  }
  // Whiffletree crossbar & trace hooks
  fillBox(g, 20, 18, 20, 46, 20, 22, woodDark);
  setVox(g, 21, 19, 19, gold);
  setVox(g, 45, 19, 19, gold);

  // Driver footboard & curved painted front dash apron
  fillBox(g, 18, 21, 20, 48, 22, 31, woodMid);
  fillBox(g, 18, 23, 20, 48, 30, 21, crimson);
  fillBox(g, 18, 30, 20, 48, 31, 21, gold);
  // Driver bench seat with scrolled side armrests
  fillBox(g, 19, 23, 26, 47, 28, 30, woodDark);
  fillBox(g, 19, 28, 25, 47, 29, 30, purple);
  fillBox(g, 18, 27, 25, 19, 33, 30, woodLight);
  fillBox(g, 47, 27, 25, 48, 33, 30, woodLight);
  // Brass handbrake control lever on right of driver bench
  fillBox(g, 46, 24, 25, 46, 33, 26, iron);
  fillBox(g, 46, 33, 25, 47, 34, 26, gold);

  // 4. Painted Wooden Caravan Cabin Deck & Folk-Art Walls (X=16..50, Z=31..96, Y=21..60)
  // Cabin floor slab (empty interior — zero baked props!)
  fillBox(g, 16, 21, 31, 50, 23, 96, woodMid);
  // Left painted wall (X=16..18), front bulkhead (Z=31..33), rear wall (Z=94..96)
  fillBox(g, 16, 24, 31, 18, 59, 96, azure);
  fillBox(g, 16, 24, 31, 50, 59, 33, woodWarm);
  fillBox(g, 16, 24, 94, 50, 59, 96, woodWarm);
  // Lower wainscot crimson dado & emerald belt rail around cabin exterior
  fillBox(g, 16, 24, 31, 17, 35, 96, crimson);
  fillBox(g, 16, 36, 31, 17, 37, 96, emerald);
  fillBox(g, 16, 57, 31, 17, 59, 96, purple);
  fillBox(g, 16, 24, 31, 50, 35, 32, crimson);
  fillBox(g, 16, 24, 95, 50, 35, 96, crimson);
  // Corner gilded vertical pilasters
  for (const [cx, cz] of [[16, 31], [49, 31], [16, 95], [49, 95]]) {
    fillBox(g, cx, 23, cz, cx + 1, 60, cz + 1, gold);
  }

  // Carved Arched Windows on Left Wall (Z=42..54 and Z=72..84) + Front Window (X=28..38)
  for (const [wz0, wz1] of [[42, 54], [72, 84]]) {
    clearBox(g, 16, 41, wz0, 18, 53, wz1);
    // Golden carved arch window casing & sill
    fillBox(g, 15, 39, wz0 - 1, 17, 40, wz1 + 1, gold);
    fillBox(g, 15, 41, wz0 - 1, 17, 54, wz0 - 1, gold);
    fillBox(g, 15, 41, wz1 + 1, 17, 54, wz1 + 1, gold);
    fillBox(g, 15, 54, wz0, 17, 55, wz1, gold);
    if (isHi) {
      const midZ = (wz0 + wz1) >> 1;
      fillBox(g, 16, 41, midZ, 16, 53, midZ, cream);
      fillBox(g, 16, 47, wz0, 16, 47, wz1, cream);
    }
  }
  // Front driver lookout window cutout
  clearBox(g, 28, 43, 31, 38, 53, 33);
  fillBox(g, 27, 42, 30, 39, 42, 32, gold);
  fillBox(g, 27, 54, 30, 39, 54, 32, gold);
  fillBox(g, 27, 43, 30, 27, 53, 32, gold);
  fillBox(g, 39, 43, 30, 39, 53, 32, gold);

  // 5. Right-Side Open Street-Performance Proscenium & Fold-Down Empty Stage Deck (X=50..72)
  // Right wall side wings framing the wide open stage proscenium (Z=31..39 and Z=87..96)
  fillBox(g, 48, 24, 31, 50, 59, 39, purple);
  fillBox(g, 48, 24, 87, 50, 59, 96, purple);
  fillBox(g, 49, 24, 38, 50, 59, 39, gold);
  fillBox(g, 49, 24, 87, 50, 59, 88, gold);
  // Ornate proscenium header pelmet & troupe marquee signboard (Y=55..61, Z=38..88)
  fillBox(g, 49, 55, 38, 51, 60, 88, crimson);
  fillBox(g, 50, 55, 38, 51, 56, 88, gold);
  // Troupe nameplate plaque on proscenium header
  fillBox(g, 51, 57, 50, 52, 61, 76, woodDark);
  fillBox(g, 52, 58, 52, 52, 60, 74, gold);

  // Fold-Down Empty Stage Deck Platform (Y=22..24, X=50..72, Z=38..88, ZERO baked props!)
  fillBox(g, 50, 22, 38, 72, 23, 88, woodMid);
  fillBox(g, 50, 24, 38, 72, 24, 88, woodLight);
  // Crimson & gold outer stage apron trim
  fillBox(g, 71, 22, 38, 72, 24, 88, crimson);
  fillBox(g, 50, 22, 38, 72, 24, 39, gold);
  fillBox(g, 50, 22, 87, 72, 24, 88, gold);
  // Two hinged iron-tipped folding stage support legs reaching flush to Y=0
  for (const lz of [40, 85]) {
    fillBox(g, 69, 2, lz, 71, 21, lz + 1, woodDark);
    fillBox(g, 69, 0, lz, 71, 1, lz + 1, iron);
  }
  // Brass stage hinge barrels along cabin sill
  for (const hz of [44, 63, 82]) {
    fillBox(g, 49, 23, hz, 51, 24, hz + 2, gold);
  }

  // 6. Barrel-Vaulted Painted Canopy Roof, Clerestory Skylight & Stove Flue (Y=60..84)
  for (let x = 14; x <= 52; x++) {
    const nx = (x - 33) / 19;
    const archH = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 15);
    const ry = 60 + archH;
    for (let z = 27; z <= 99; z++) {
      // Alternating festive painted canopy stripes along Z
      const stripe = Math.floor((z - 27) / 6) % 3;
      const roofCol = stripe === 0 ? purple : stripe === 1 ? azure : crimson;
      setVox(g, x, ry, z, roofCol);
      setVox(g, x, ry - 1, z, woodDark);
    }
  }
  // Close front & rear arched gable tympanums beneath barrel roof
  for (let x = 16; x <= 50; x++) {
    const nx = (x - 33) / 19;
    const archH = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 15);
    fillBox(g, x, 60, 31, x, 60 + archH - 1, 32, woodWarm);
    fillBox(g, x, 60, 95, x, 60 + archH - 1, 96, woodWarm);
  }
  // Golden roof ridge crest & clerestory vent cupola (Z=50..76, Y=75..80)
  fillBox(g, 28, 75, 50, 38, 78, 76, woodDark);
  fillBox(g, 27, 79, 49, 39, 80, 77, gold);
  fillBox(g, 32, 81, 52, 34, 81, 74, crimson);
  // Slender wrought-iron camp stove chimney flue at rear-left roof
  fillBox(g, 22, 71, 86, 24, 82, 88, iron);
  fillBox(g, 21, 83, 85, 25, 84, 89, gold);

  // 7. Rear Cabin Door & Slanted Boarding Wooden Ladder grounded flush at Y=0 (Z=96..115)
  fillBox(g, 26, 24, 96, 40, 55, 96, woodDark);
  fillBox(g, 28, 26, 96, 38, 53, 96, emerald);
  fillBox(g, 36, 39, 97, 37, 41, 97, gold); // brass door latch
  // Slanted boarding ladder side stringers (Y=0..24, Z=114..97)
  for (let i = 0; i <= 24; i++) {
    const ly = i;
    const lz = 114 - Math.round(i * 0.7);
    fillBox(g, 27, ly, lz, 28, ly, lz + 1, woodMid);
    fillBox(g, 38, ly, lz, 39, ly, lz + 1, woodMid);
    if (i === 0) {
      fillBox(g, 27, 0, lz, 28, 1, lz + 1, iron);
      fillBox(g, 38, 0, lz, 39, 1, lz + 1, iron);
    }
    if (i === 4 || i === 9 || i === 14 || i === 19 || i === 23) {
      fillBox(g, 29, ly, lz, 37, ly, lz + 1, woodLight);
    }
  }

  // 8. LOD0-only festive folk-art details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Golden folk-art diamond & star motifs along left cabin wall
    for (let mz = 37; mz <= 90; mz += 10) {
      setVox(g, 15, 29, mz, gold);
      setVox(g, 15, 30, mz - 1, gold);
      setVox(g, 15, 30, mz + 1, gold);
      setVox(g, 15, 31, mz, gold);
      setVox(g, 15, 30, mz, cream);
    }
    // Scalloped golden roof eaves trim along both sides
    for (let ez = 28; ez <= 98; ez += 4) {
      fillBox(g, 14, 59, ez, 14, 60, ez + 1, gold);
      fillBox(g, 52, 59, ez, 52, 60, ez + 1, gold);
    }
    // Decorative brass lantern brackets on front corners (empty bracket hooks)
    fillBox(g, 15, 48, 30, 16, 50, 31, gold);
    fillBox(g, 50, 48, 30, 51, 50, 31, gold);
    // Brass rivets on underbody locker straps
    for (const rz of [54, 67]) {
      setVox(g, 18, 14, rz, gold);
      setVox(g, 18, 16, rz, gold);
    }
  }
}

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lod ?? safeCtx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'fabric', 'brass', 'glaze'],
  });
  buildPaintedTroupeCaravanVoxels(g, isHi);
  safeCtx.inspectGrid?.(g, 'root');

  const glassPanes = [
    {
      position: [toLocalX(16.5), toLocalY(47), toLocalZ(48)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [Number((12 * VS).toFixed(3)), Number((12 * VS).toFixed(3))],
      tint: 0xb2dcf2,
    },
    {
      position: [toLocalX(16.5), toLocalY(47), toLocalZ(78)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [Number((12 * VS).toFixed(3)), Number((12 * VS).toFixed(3))],
      tint: 0xb2dcf2,
    },
    {
      position: [toLocalX(33), toLocalY(48), toLocalZ(31.5)],
      rotation: [0, 0, 0],
      size: [Number((10 * VS).toFixed(3)), Number((10 * VS).toFixed(3))],
      tint: 0xf2e284,
    },
  ];

  const handle = finish(resolvedId, g, safeCtx, {
    furnishingMeta,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Normalize vertex buffer Y so minY === bounds.min.y === 0
  let bufMinY = Infinity;
  let bufMaxY = -Infinity;
  const meshes = [];
  if (handle?.root?.traverse) {
    handle.root.traverse((obj) => {
      if (obj?.isMesh && obj.geometry?.attributes?.position) {
        meshes.push(obj);
        const pos = obj.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
          const y = pos[i];
          if (y < bufMinY) bufMinY = y;
          if (y > bufMaxY) bufMaxY = y;
        }
      }
    });
  }
  if (Number.isFinite(bufMinY) && Math.abs(bufMinY) > 1e-6) {
    for (const m of meshes) {
      const attr = m.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= bufMinY;
      }
      attr.needsUpdate = true;
      m.geometry.computeBoundingBox?.();
      m.geometry.computeBoundingSphere?.();
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = bufMaxY - bufMinY;
    }
  } else if (handle.bounds?.min && Number.isFinite(bufMinY)) {
    handle.bounds.min.y = bufMinY;
    handle.bounds.max.y = bufMaxY;
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_painted_troupe_caravan', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
