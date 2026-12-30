/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_striped_silk_aerostat.js
 * Phase 2 Unlocked Vessel (V-AIR): `c11_veh_striped_silk_aerostat` (条纹绸缎飞艇 / Striped Silk Aerostat).
 * Segmented 2-node keel & walkable gondola assembly at VS = 0.0625m (zero `three` imports):
 * L = 20.0m (target 12-36m), walkable gondola headroom = 2.35m (>= 2.2m).
 * 100% dry hollow hull/gondola with `fluidContainers`, pure-data XPBD silk envelope/sail `clothParts`
 * and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_striped_silk_aerostat';

const VS = 0.0625;
const SEG_X = 72;  // 4.50m
const SEG_Y = 96;  // 6.00m
const SEG_Z = 160; // 10.00m x 2 = 20.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '条纹绸缎飞艇',
  nameZh: '条纹绸缎飞艇',
  nameEn: 'Striped Silk Aerostat',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.35,
  nominalLengthM: 20.0,
  nominalWidthM: 4.5,
  nominalHeightM: 12.2,
  segments: Object.freeze(['fore', 'aft']),
  tags: Object.freeze(['airship', 'aerostat', 'silk', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 240,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.68,
  rudderTorqueNm: 48000,
  maxHullSpeedMps: 12.5,
  draftM: 0.0,
  displacementTons: 5.4,
  propulsionMode: 'silk_envelope_sail',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'aft_silk_rudder', node: 'aft_silk_rudder', kind: 'rudder', mode: 'actuator', travel: 'rotate', amplitude: 0.6109, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.0313, 4.2813, 9.6875]) }),
  Object.freeze({ id: 'ballast_winch_drum', node: 'ballast_winch_drum', kind: 'winch', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0.0313, 0.9063, 2.4063]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'striped_aerostat_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1400,
    spillRimY: 0.9,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'striped_aerostat_ballast_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.9, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'striped_silk_main_envelope',
    kind: 'balloon_envelope',
    material: 'silk',
    color: 0xe6d3b3,
    anchors: Object.freeze([
      Object.freeze([0.0, 5.6, -9.6]),
      Object.freeze([0.0, 5.6, 9.6]),
      Object.freeze([-3.2, 8.2, 0.0]),
      Object.freeze([3.2, 8.2, 0.0]),
    ]),
    thicknessM: 0.022,
    windResponse: 0.48,
  }),
  Object.freeze({
    id: 'striped_silk_crimson_gore',
    kind: 'balloon_stripe',
    material: 'silk',
    color: 0xa6322d,
    anchors: Object.freeze([
      Object.freeze([0.0, 6.2, -9.2]),
      Object.freeze([0.0, 10.8, 0.0]),
      Object.freeze([0.0, 6.2, 9.2]),
    ]),
    thicknessM: 0.022,
    windResponse: 0.50,
  }),
  Object.freeze({
    id: 'striped_silk_dorsal_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0xa6322d,
    anchors: Object.freeze([
      Object.freeze([0.0, 8.6, 5.2]),
      Object.freeze([0.0, 11.4, 8.4]),
      Object.freeze([0.0, 6.6, 9.4]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.74,
  }),
  Object.freeze({
    id: 'striped_silk_stern_pennant',
    kind: 'pennant',
    material: 'silk',
    color: 0xd9a743,
    anchors: Object.freeze([
      Object.freeze([0.0, 11.4, 8.4]),
      Object.freeze([0.0, 11.2, 10.2]),
    ]),
    thicknessM: 0.012,
    windResponse: 0.90,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_suspend_port_fore',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.6, 3.0, -4.4]),
      Object.freeze([-2.8, 7.6, -3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_stbd_fore',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.6, 3.0, -4.4]),
      Object.freeze([2.8, 7.6, -3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_port_aft',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.6, 3.0, 4.4]),
      Object.freeze([-2.8, 7.6, 3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_stbd_aft',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.6, 3.0, 4.4]),
      Object.freeze([2.8, 7.6, 3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_bow_mooring_stay',
    material: 'silk',
    radiusM: 0.020,
    points: Object.freeze([
      Object.freeze([0.0, 2.2, -9.2]),
      Object.freeze([0.0, 5.6, -9.6]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_silk_aero_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -2.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_door_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.5, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_ballast',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 1.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.5, z: 0.5 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.65, z: 0.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.5, z: 0.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_silk_aero_helm', kind: 'helm', socket: 'sock_silk_aero_helm', at: Object.freeze([0.0, 1.5, -3.2]) }),
    Object.freeze({ id: 'port_silk_aero_door_port', kind: 'door', socket: 'sock_silk_aero_door_port', at: Object.freeze([-1.45, 1.4, 0.0]) }),
    Object.freeze({ id: 'port_silk_aero_ballast', kind: 'control', socket: 'sock_silk_aero_ballast', at: Object.freeze([0.0, 1.4, 2.4]) }),
    Object.freeze({ id: 'port_silk_aero_bench', kind: 'seat', socket: 'sock_silk_aero_bench', at: Object.freeze([1.1, 0.9, 0.5]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.2, 4.0, 10.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'gondola_rib', kind: 'wall', at: Object.freeze([0, 0.5, 0]), yaw: 0, sizeM: Object.freeze([0.16, 2.2, 4.0]), options: Object.freeze(['silk_rib']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gondola_salon', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.4, hz: 4.0, floorY: 0.5, ceiling: 2.35 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'salon_center', kind: 'room', at: Object.freeze([0, 0.5, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'gondola_rib', roomId: 'gondola_salon' }),
      ]),
    }),
    Object.freeze({ id: 'silk_rib', kind: 'wall', material: 'timber' }),
  ]),
});

function buildAerostatSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'silk', 'forged_metal'],
  });
  const oakDark = paint('timber', 0x52341f);
  const spruce = paint('timber', 0xa68252);
  const iron = paint('metal', 0x3b424a);
  const brass = paint('metal', 0xdcb452);
  const silkCream = paint('silk', 0xe6d3b3);
  const silkRed = paint('silk', 0xa6322d);

  const cx = Math.floor(SEG_X / 2);

  // Longitudinal keel truss running full 10m segment (20m total)
  for (let z = 0; z < SEG_Z; z++) {
    const endTaper = segName === 'fore' ? Math.max(0, 1 - z / 38) : Math.max(0, 1 - (SEG_Z - 1 - z) / 38);
    const halfW = Math.max(3, Math.round(24 - endTaper * 19));
    // Lower keel rail & upper suspension spine
    g.box(cx - 2, 4, z, cx + 2, 6, z, oakDark, 'timber');
    g.box(cx - 2, 85, z, cx + 2, 89, z, spruce, 'timber');
    g.box(cx - 1, 89, z, cx + 1, 90, z, brass, 'forged_metal');
    if (z % 16 === 0) {
      g.box(cx - halfW, 7, z, cx + halfW, 8, z, brass, 'forged_metal');
      g.box(cx - halfW, 8, z, cx - halfW + 1, 46, z, oakDark, 'timber');
      g.box(cx + halfW - 1, 8, z, cx + halfW, 46, z, oakDark, 'timber');
    }

    // Hollow walkable gondola deck & cabin walls on inner 60% of each segment
    const inGondola = segName === 'fore' ? z >= 60 : z <= SEG_Z - 60;
    if (inGondola) {
      const gh = 22;
      g.box(cx - gh, 8, z, cx + gh, 9, z, spruce, 'timber');
      g.box(cx - gh, 10, z, cx - gh + 1, 46, z, silkCream, 'silk');
      g.box(cx + gh - 1, 10, z, cx + gh, 46, z, silkCream, 'silk');
      // Crimson silk decorative band along gondola side
      g.box(cx - gh, 22, z, cx - gh, 26, z, silkRed, 'silk');
      g.box(cx + gh, 22, z, cx + gh, 26, z, silkRed, 'silk');
      // Overhead cabin roof rail leaving >= 2.35m interior headroom (y = 10..48 -> 2.375m)
      g.box(cx - gh, 47, z, cx + gh, 48, z, oakDark, 'timber');
      if (z % 12 === 0) {
        g.box(cx - gh - 1, 16, z, cx + gh + 1, 17, z, brass, 'forged_metal');
      }
      // Suspension frame struts connecting cabin roof/gunwales solidly up to upper spine (y = 47..89)
      if (z % 24 === 0 || (segName === 'fore' && z === 60) || (segName === 'aft' && z === SEG_Z - 60)) {
        g.box(cx - gh, 47, z, cx - gh + 2, 54, z + 2, brass, 'forged_metal');
        g.box(cx + gh - 2, 47, z, cx + gh, 54, z + 2, brass, 'forged_metal');
        strand(g, [[cx - gh + 1, 48, z], [cx - 2, 86, z]], oakDark, 1.3, 'timber');
        strand(g, [[cx + gh - 1, 48, z], [cx + 2, 86, z]], oakDark, 1.3, 'timber');
        // Central vertical brass suspension stanchion
        g.box(cx - 1, 48, z, cx + 1, 86, z + 1, iron, 'forged_metal');
        // Cross saddle yoke cradling balloon belly keel
        g.box(cx - 8, 84, z, cx + 8, 87, z + 2, brass, 'forged_metal');
      }
    }
  }

  // Diagonal longitudinal truss braces linking spine down to end bulkheads
  if (segName === 'fore') {
    g.box(cx - 4, 10, 4, cx + 4, 18, 14, brass, 'forged_metal'); // nose mooring cap
    g.box(cx - 3, 14, 72, cx + 3, 24, 78, iron, 'forged_metal'); // helm binnacle pedestal
    // Forward cabin bulkhead wall with central doorway and spine riser post
    g.box(cx - 22, 10, 60, cx - 10, 46, 62, silkCream, 'silk');
    g.box(cx + 10, 10, 60, cx + 22, 46, 62, silkCream, 'silk');
    g.box(cx - 10, 38, 60, cx + 10, 46, 62, oakDark, 'timber');
    // Forward suspension post & diagonal stay anchoring nose mooring cap straight to upper spine
    strand(g, [[cx, 16, 8], [cx, 86, 16]], oakDark, 1.6, 'timber');
    strand(g, [[cx, 16, 12], [cx, 86, 56]], iron, 1.2, 'forged_metal');
    g.box(cx - 2, 82, 0, cx + 2, 92, 8, brass, 'forged_metal');
  } else {
    // Aft cabin bulkhead framing (ballast_winch_drum and aft_silk_rudder move to pivoted child sub-grids).
    g.box(cx - 22, 10, SEG_Z - 62, cx - 10, 46, SEG_Z - 60, silkCream, 'silk');
    g.box(cx + 10, 10, SEG_Z - 62, cx + 22, 46, SEG_Z - 60, silkCream, 'silk');
    g.box(cx - 10, 38, SEG_Z - 62, cx + 10, 46, SEG_Z - 60, oakDark, 'timber');
    g.box(cx - 2, 10, 34, cx + 2, 22, 42, iron, 'forged_metal');
    // Aft rudder post anchored solidly all the way down into lower keel (y = 4..90) with ZERO gap
    g.box(cx - 2, 4, SEG_Z - 12, cx + 2, 90, SEG_Z - 6, oakDark, 'timber');
    g.box(cx - 3, 46, SEG_Z - 14, cx + 3, 50, SEG_Z - 7, brass, 'forged_metal');
    strand(g, [[cx, 48, SEG_Z - 60], [cx, 86, SEG_Z - 10]], oakDark, 1.4, 'timber');
    strand(g, [[cx, 6, SEG_Z - 58], [cx, 54, SEG_Z - 10]], iron, 1.2, 'forged_metal');
  }

  options?.inspectGrid?.(g, segName, offset);
  const handle = buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    materialKey: 'timber',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
  return handle;
}

function buildSilkEnvelope(options = {}) {
  // Hollow thin-shell Renaissance striped silk gasbag envelope at VS_ENV = 0.15625m (exact 20.0m length)
  // 20.0m long (dimZ = 128), 6.875m wide (dimX = 44), 6.875m tall (dimY = 44)
  // Seated directly on the upper suspension spine (y_world = 5.125..5.3125m) to stay well under 220K verts.
  const VS_ENV = 0.15625;
  const EX = 44;
  const EY = 44;
  const EZ = 128;
  const g = new VoxelCraftGrid(EX, EY, EZ, {
    voxelSizeMeters: VS_ENV,
    materialKeys: ['silk', 'forged_metal', 'timber'],
  });
  const silkCreamHex = 0xe6d3b3;
  const silkCrimsonHex = 0xa6322d;
  const silkGoldHex = 0xd9a743;
  const brassHex = 0xdcb452;
  const oakDarkHex = 0x52341f;

  const ecx = Math.floor(EX / 2); // 22
  const ecy = 18;                 // belly rests at y = 1 -> world y = 5.125m
  const ecz = Math.floor(EZ / 2); // 64
  const rxMax = 19;               // ~2.97m radius (~5.94m beam)
  const ryMax = 16;               // 2.50m vertical radius (5.0m envelope height)
  const rzMax = 59;               // ~9.22m half-length (18.44m silk hull + nose/tail caps)

  function profileRadius(z) {
    const t = (z - ecz) / rzMax;
    if (t < -1 || t > 1) return 0;
    // Graceful fuller forward, slightly tapered aft Renaissance dirigible profile
    const asym = t > 0 ? 1 - 0.16 * t * t : 1 + 0.04 * (1 - t * t);
    return Math.sqrt(Math.max(0, 1 - t * t)) * asym;
  }

  for (let z = ecz - rzMax; z <= ecz + rzMax; z++) {
    const p = profileRadius(z);
    if (p <= 0.02) continue;
    const rx = Math.max(1.5, rxMax * p);
    const ry = Math.max(1.5, ryMax * p);
    const isHoop = z % 19 === 0;
    for (let y = Math.floor(ecy - ry - 1); y <= Math.ceil(ecy + ry + 1); y++) {
      const dy = (y - ecy) / ry;
      if (dy * dy > 1.04) continue;
      for (let x = Math.floor(ecx - rx - 1); x <= Math.ceil(ecx + rx + 1); x++) {
        const dx = (x - ecx) / rx;
        const d2 = dx * dx + dy * dy;
        // Crisp 1-voxel hollow thin-shell band (outer skin only, hollow interior)
        if (d2 >= 0.80 && d2 <= 1.01) {
          const ang = Math.atan2(dy, dx);
          const goreFloat = ((ang + Math.PI) / (2 * Math.PI)) * 12;
          const goreIdx = Math.floor(goreFloat) % 12;
          const nearSeam = Math.abs(goreFloat - Math.round(goreFloat)) < 0.08;
          const isEquator = Math.abs(dy) < 0.08;
          if (isHoop || isEquator) {
            g.set(x, y, z, brassHex, 'forged_metal');
          } else if (nearSeam) {
            g.set(x, y, z, silkGoldHex, 'silk');
          } else if (goreIdx % 2 === 0) {
            g.set(x, y, z, silkCrimsonHex, 'silk');
          } else {
            g.set(x, y, z, silkCreamHex, 'silk');
          }
        }
      }
    }
    // Reinforced oak/brass ventral belly keel rail tying gasbag firmly down onto upper truss spine
    const bellyY = Math.round(ecy - ry);
    g.box(ecx - 1, Math.max(1, bellyY - 1), z, ecx + 1, bellyY + 1, z, oakDarkHex, 'timber');
  }

  // Forward brass nose mooring cone, finial spire & downward clamp post joining truss nose collar
  g.box(ecx - 2, ecy - 2, 2, ecx + 2, ecy + 2, 6, brassHex, 'forged_metal');
  g.box(ecx - 1, ecy - 1, 0, ecx + 1, ecy + 1, 2, silkGoldHex, 'silk');
  g.box(ecx - 1, 1, 3, ecx + 1, ecy - 2, 5, brassHex, 'forged_metal');
  // Aft brass tail cap, dorsal crest rail & downward clamp post joining aft rudder post
  g.box(ecx - 2, ecy - 2, EZ - 6, ecx + 2, ecy + 2, EZ - 2, brassHex, 'forged_metal');
  g.box(ecx - 1, 1, EZ - 7, ecx + 1, ecy - 2, EZ - 5, oakDarkHex, 'timber');
  g.box(ecx - 1, ecy + ryMax, ecz - 28, ecx + 1, ecy + ryMax + 1, ecz + 32, brassHex, 'forged_metal');

  // Cruciform striped silk stern stabilizer fins (dorsal + port/starboard)
  for (let dz = 0; dz < 22; dz++) {
    const z = ecz + 34 + dz;
    const p = profileRadius(z);
    const finH = Math.round(8 * (dz / 22) + 2);
    const baseTop = Math.round(ecy + ryMax * p) - 1;
    // Dorsal fin
    g.box(ecx, baseTop, z, ecx, Math.min(EY - 2, baseTop + finH), z, dz % 5 < 2 ? silkGoldHex : silkCrimsonHex, 'silk');
    // Port & starboard horizontal stabilizer fins
    const baseSide = Math.round(rxMax * p) - 1;
    const finW = Math.round(6 * (dz / 22) + 2);
    g.box(Math.max(1, ecx - baseSide - finW), ecy, z, ecx - baseSide, ecy, z, dz % 5 < 2 ? silkGoldHex : silkCrimsonHex, 'silk');
    g.box(ecx + baseSide, ecy, z, Math.min(EX - 2, ecx + baseSide + finW), ecy, z, dz % 5 < 2 ? silkGoldHex : silkCrimsonHex, 'silk');
  }
  // Brass fin trailing edge trim
  g.box(ecx, ecy + 8, ecz + 54, ecx, EY - 2, ecz + 56, brassHex, 'forged_metal');

  options?.inspectGrid?.(g, 'envelope', [0, 5.125, 0]);
  return buildCraftAssetHandle(`${entryId}_envelope`, g, {
    materialKey: 'silk',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options = idOrCtx && typeof idOrCtx === 'object' ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const segDepthM = SEG_Z * VS; // 10.0m
  const foreHandle = buildAerostatSegment('fore', options, [0, 0, -segDepthM * 0.5]);
  const aftHandle = buildAerostatSegment('aft', options, [0, 0, segDepthM * 0.5]);
  const envHandle = buildSilkEnvelope(options);

  const halfLenM = segDepthM;   // 10.0m -> total 20.0m
  const placedSegments = [
    { name: 'fore', position: [0, 0, -segDepthM * 0.5], handle: foreHandle },
    { name: 'aft', position: [0, 0, segDepthM * 0.5], handle: aftHandle },
    { name: 'envelope', position: [0, 5.125, 0], handle: envHandle },
  ];

  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;

  for (const seg of placedSegments) {
    const obj = seg.handle.object3D;
    const node = {
      isObject3D: true,
      type: 'Group',
      name: seg.name,
      position: seg.position,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      bounds: obj.bounds,
      buffers: obj.buffers,
      children: obj.children || [],
      stats: seg.handle.stats,
    };
    children.push(node);
    const st = seg.handle.stats || {};
    vertexCount += st.vertexCount || 0;
    triangleCount += st.triangleCount || 0;
    quadCount += st.quadCount || 0;
    drawCalls += st.drawCalls || 0;
    solidVoxels += st.solidVoxels || 0;
  }

  const envBounds = envHandle.bounds || { min: { x: -3.2, y: 0, z: -10 }, max: { x: 3.2, y: 6.8, z: 10 } };
  const bounds = {
    min: {
      x: +Math.min(-((SEG_X * VS) * 0.5), envBounds.min.x).toFixed(4),
      y: 0,
      z: +Math.min(-halfLenM, envBounds.min.z).toFixed(4),
    },
    max: {
      x: +Math.max((SEG_X * VS) * 0.5, envBounds.max.x).toFixed(4),
      y: +Math.max(SEG_Y * VS, 5.125 + envBounds.max.y).toFixed(4),
      z: +Math.max(halfLenM, envBounds.max.z).toFixed(4),
    },
  };

  const stats = {
    vertexCount,
    triangleCount,
    quadCount,
    drawCalls,
    solidVoxels,
    voxelSizeMeters: VS,
  };

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds,
    children,
    stats,
    userData: { entryId, tier: 'V-AIR', dryHull: true },
    disposed: false,
    dispose() {
      this.disposed = true;
      for (const seg of placedSegments) seg.handle.dispose?.();
    },
  };

  const measureOcc = (grid) => {
    const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
    let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
    const strideY = X * Z;
    for (let y = 0; y < Y; y++) {
      const yOff = y * strideY;
      for (let z = 0; z < Z; z++) {
        const zOff = yOff + z * X;
        for (let x = 0; x < X; x++) {
          if (!cells[zOff + x]) continue;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
    return { minX, maxX, minY, maxY, minZ, maxZ };
  };
  const shiftHandlePos = (hnd, dx, dy, dz) => {
    if (dx === 0 && dy === 0 && dz === 0) return;
    const seen = new Set();
    for (const buf of hnd.object3D?.buffers ?? []) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
    }
    if (hnd.bounds?.min && hnd.bounds?.max) {
      hnd.bounds.min.x = +(hnd.bounds.min.x + dx).toFixed(4);
      hnd.bounds.min.y = +(hnd.bounds.min.y + dy).toFixed(4);
      hnd.bounds.min.z = +(hnd.bounds.min.z + dz).toFixed(4);
      hnd.bounds.max.x = +(hnd.bounds.max.x + dx).toFixed(4);
      hnd.bounds.max.y = +(hnd.bounds.max.y + dy).toFixed(4);
      hnd.bounds.max.z = +(hnd.bounds.max.z + dz).toFixed(4);
    }
  };
  const lodLevel = options.lodLevel ?? 0;
  const cx = Math.floor(SEG_X / 2);
  const segOff = [0, 0, segDepthM * 0.5];
  const aftMinZ = aftHandle.bounds?.min?.z ?? -segDepthM * 0.5;
  const aftMaxZ = aftHandle.bounds?.max?.z ?? segDepthM * 0.5;
  const aftMinX = aftHandle.bounds?.min?.x ?? -((SEG_X * VS) * 0.5);
  const aftMaxX = aftHandle.bounds?.max?.x ?? ((SEG_X * VS) * 0.5);
  const aftMinY = aftHandle.bounds?.min?.y ?? 0;
  const aftSegX = (aftMaxX - aftMinX) / VS;
  const aftOffX = 0;
  const aftOffZ = segOff[2] - (SEG_Z * VS) * 0.5;
  const silkRed = paint('silk', 0xa6322d);
  const brass = paint('metal', 0xdcb452);

  const rudderSub = new VoxelCraftGrid(3, 33, 5, { voxelSizeMeters: VS, materialKeys: ['silk', 'forged_metal'] });
  rudderSub.box(0, 0, 0, 2, 32, 3, silkRed, 'silk');
  rudderSub.box(0, 14, 0, 2, 17, 4, brass, 'forged_metal');

  const winchSub = new VoxelCraftGrid(13, 5, 5, { voxelSizeMeters: VS, materialKeys: ['forged_metal'] });
  winchSub.box(0, 0, 0, 12, 4, 4, brass, 'forged_metal');
  winchSub.clearBox(4, 0, 0, 8, 4, 4);

  const partSpecs = [
    { id: 'aft_silk_rudder', node: 'aft_silk_rudder', kind: 'rudder', axis: [0, 1, 0], amplitude: 0.6109, originCell: [cx - 1, 52, SEG_Z - 5], pivotCell: [cx + 0.5, 68.5, SEG_Z - 5.0], sub: rudderSub },
    { id: 'ballast_winch_drum', node: 'ballast_winch_drum', kind: 'winch', axis: [1, 0, 0], amplitude: 6.2832, originCell: [cx - 6, 12, 36], pivotCell: [cx + 0.5, 14.5, 38.5], sub: winchSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  const aftShiftX = aftSegX > 0 ? aftOffX : 0;
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - cx) * VS + aftShiftX).toFixed(4),
      +(p.pivotCell[1] * VS - aftMinY).toFixed(4),
      +(p.pivotCell[2] * VS + aftOffZ).toFixed(4),
    ];
    options?.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenter = [(sb.minX + sb.maxX + 1) * 0.5, (sb.minY + sb.maxY + 1) * 0.5, (sb.minZ + sb.maxZ + 1) * 0.5];
    shiftHandlePos(
      subHandle,
      (subCenter[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenter[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenter[2] + p.originCell[2] - p.pivotCell[2]) * VS
    );
    children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...pivot]) },
    });
    subHandles.push(subHandle);
    const st = subHandle.stats || {};
    vertexCount += st.vertexCount || 0;
    triangleCount += st.triangleCount || 0;
    quadCount += st.quadCount || 0;
    drawCalls += st.drawCalls || 0;
    solidVoxels += st.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      id: p.id,
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...pivot]),
    }));
  }
  stats.vertexCount = vertexCount;
  stats.triangleCount = triangleCount;
  stats.quadCount = quadCount;
  stats.drawCalls = drawCalls;
  stats.solidVoxels = solidVoxels;
  void aftMinZ; void aftMaxZ;

  const baseObjDispose = object3D.dispose.bind(object3D);
  object3D.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseObjDispose();
  };

  return {
    assetId: entryId,
    entryId,
    spec,
    object3D,
    bounds,
    stats,
    kineticParts: Object.freeze(resolvedKineticParts),
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    interactionSockets,
    atomicSpec,
    roomKit,
    groundOffsetY: 0,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  windPropulsion,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_striped_silk_aerostat', 'sky_airship_transit'); }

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
