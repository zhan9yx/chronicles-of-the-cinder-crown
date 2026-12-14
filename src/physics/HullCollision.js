/**
 * @file src/physics/HullCollision.js
 * Multi-point draft bathymetry, 2D convex hull continuous sweep-and-slide collision
 * solver, harbor docking matrix solver, and multi-layer moving vessel deck
 * SurfaceSpan generator implementing src/contracts/Spatial.d.ts (contractVersion = 1).
 *
 * Architectural invariants:
 * - Right-handed metric space (+Y up, +Z bow forward, -Z stern aft, +X starboard / -X port
 *   under local-to-world transform wx = tx + lx*cos(yaw) + lz*sin(yaw),
 *   wz = tz - lx*sin(yaw) + lz*cos(yaw)).
 * - Every HullProfile carries a strictly convex 2D hull footprint localPolygon and
 *   at least 9 waterline/keel draft sample points (bow, port_fore, starboard_fore,
 *   port, keel, starboard, port_aft, starboard_aft, stern, plus chine vertices).
 * - Under-keel clearance hard rule: every sample point must satisfy
 *   waterDepth = waterSurfaceY - seabedY >= draftMeters + 0.25m. Single-point
 *   ship-center depth checks are strictly forbidden.
 * - Continuous sub-stepped 2D convex hull sweep and tangential coastal/pier slide
 *   guarantees zero polygon vertex crossings into shallow shoals or harbor pier OBBs.
 * - Harbor docking pose solves W_ship_docked = W_pierDockSocket * inverse(L_shipDockSocket)
 *   and exports gangplank-linked multi-story SurfaceSpan[] (domainId = 3 VESSEL_DECK).
 */

export const SPATIAL_DOMAIN_OVERWORLD = 0;
export const SPATIAL_DOMAIN_VESSEL_DECK = 3;

export const SURFACE_FLAGS = Object.freeze({
  NONE: 0,
  WALKABLE: 1,
  WATER: 2,
  BRIDGE: 4,
  STAIRS: 8,
  INDOOR: 16,
  MOVING: 32,
  LAVA: 64,
  DIFFICULT_TERRAIN: 128,
});

export const MIN_UNDER_KEEL_CLEARANCE_M = 0.25;
export const DEFAULT_SOLVER_DEPTH_GUARD_M = 0.006;
export const DEFAULT_SOLVER_COLLIDER_SKIN_M = 0.012;
export const DEFAULT_MAX_SUBSTEP_M = 0.18;

export const DRAFT_SAMPLE_ROLES_9 = Object.freeze([
  'bow',
  'port_fore',
  'starboard_fore',
  'port',
  'keel',
  'starboard',
  'port_aft',
  'starboard_aft',
  'stern',
]);

export const COLLIDER_LAYER_MARITIME_OBSTACLE = 1 << 4;
export const COLLIDER_LAYER_VESSEL_HULL = 1 << 5;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function wrapAnglePi(rad) {
  let a = Number(rad) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function hashStringIdToInt(str) {
  const s = String(str || 'vessel');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return Math.max(1, h & 0x3fffffff);
}

/* ============================================================================
 * 1. Column-Major 4x4 Rigid Matrix & Quaternion Math (Three.js Matrix4 Parity)
 * ========================================================================== */

/**
 * Converts Euler angles in Three.js 'YXZ' intrinsic order (R = Ry(yaw) * Rx(pitch) * Rz(roll))
 * to a unit quaternion { x, y, z, w }.
 */
export function eulerYXZToQuat(pitch = 0, yaw = 0, roll = 0) {
  const hx = (Number(pitch) || 0) * 0.5;
  const hy = (Number(yaw) || 0) * 0.5;
  const hz = (Number(roll) || 0) * 0.5;

  const c1 = Math.cos(hx);
  const s1 = Math.sin(hx);
  const c2 = Math.cos(hy);
  const s2 = Math.sin(hy);
  const c3 = Math.cos(hz);
  const s3 = Math.sin(hz);

  return {
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 - s1 * s2 * c3,
    w: c1 * c2 * c3 + s1 * s2 * s3,
  };
}

/**
 * Extracts horizontal yaw (around +Y) from a unit quaternion.
 */
export function quatToYawRad(q) {
  if (!q || typeof q !== 'object') return 0;
  const x = Number(q.x) || 0;
  const y = Number(q.y) || 0;
  const z = Number(q.z) || 0;
  const w = Number(q.w ?? 1);
  // Forward +Z column of rotation matrix from quaternion:
  // m02 = 2*(x*z + w*y), m22 = 1 - 2*(x*x + y*y)
  const fwdX = 2 * (x * z + w * y);
  const fwdZ = 1 - 2 * (x * x + y * y);
  return Math.atan2(fwdX, fwdZ);
}

/**
 * Composes a column-major 4x4 rigid transform matrix matching Three.js
 * Object3D with rotation.order = 'YXZ' (R = Ry(yaw) * Rx(pitch) * Rz(roll)).
 *
 * @param {{ x?: number, y?: number, z?: number, yaw?: number, pitch?: number, roll?: number }} pose
 * @returns {number[]} Mat4Tuple (length 16)
 */
export function composeRigidMatrix4(pose = {}) {
  const tx = Number(pose.x) || 0;
  const ty = Number(pose.y) || 0;
  const tz = Number(pose.z) || 0;
  const yaw = Number(pose.yaw ?? pose.headingYaw ?? pose.headingRad) || 0;
  const pitch = Number(pose.pitch ?? pose.pitchRad) || 0;
  const roll = Number(pose.roll ?? pose.rollRad) || 0;

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);

  const ce = cy * cr;
  const cf = cy * sr;
  const de = sy * cr;
  const df = sy * sr;

  // Column-major layout matching Three.js Matrix4.elements
  return [
    ce + df * sp,
    cp * sr,
    cf * sp - de,
    0,

    de * sp - cf,
    cp * cr,
    df + ce * sp,
    0,

    cp * sy,
    -sp,
    cp * cy,
    0,

    tx,
    ty,
    tz,
    1,
  ];
}

/**
 * Multiplies two column-major 4x4 matrices: out = a * b.
 */
export function multiplyMatrix4(a, b) {
  const a00 = a[0], a10 = a[1], a20 = a[2], a30 = a[3];
  const a01 = a[4], a11 = a[5], a21 = a[6], a31 = a[7];
  const a02 = a[8], a12 = a[9], a22 = a[10], a32 = a[11];
  const a03 = a[12], a13 = a[13], a23 = a[14], a33 = a[15];

  const out = new Array(16);
  for (let col = 0; col < 4; col += 1) {
    const idx = col * 4;
    const b0 = b[idx];
    const b1 = b[idx + 1];
    const b2 = b[idx + 2];
    const b3 = b[idx + 3];
    out[idx] = a00 * b0 + a01 * b1 + a02 * b2 + a03 * b3;
    out[idx + 1] = a10 * b0 + a11 * b1 + a12 * b2 + a13 * b3;
    out[idx + 2] = a20 * b0 + a21 * b1 + a22 * b2 + a23 * b3;
    out[idx + 3] = a30 * b0 + a31 * b1 + a32 * b2 + a33 * b3;
  }
  return out;
}

/**
 * Exact orthonormal rigid 4x4 inverse: [R | t]^-1 = [R^T | -R^T * t].
 */
export function invertRigidMatrix4(m) {
  const r00 = m[0], r10 = m[1], r20 = m[2];
  const r01 = m[4], r11 = m[5], r21 = m[6];
  const r02 = m[8], r12 = m[9], r22 = m[10];
  const tx = m[12], ty = m[13], tz = m[14];

  const itx = -(r00 * tx + r10 * ty + r20 * tz);
  const ity = -(r01 * tx + r11 * ty + r21 * tz);
  const itz = -(r02 * tx + r12 * ty + r22 * tz);

  return [
    r00, r01, r02, 0,
    r10, r11, r12, 0,
    r20, r21, r22, 0,
    itx, ity, itz, 1,
  ];
}

/**
 * Transforms a 3D point { x, y, z } by a column-major 4x4 matrix.
 */
export function transformPointByMatrix4(pt, m) {
  const x = Number(pt.x) || 0;
  const y = Number(pt.y) || 0;
  const z = Number(pt.z) || 0;
  return {
    x: m[0] * x + m[4] * y + m[8] * z + m[12],
    y: m[1] * x + m[5] * y + m[9] * z + m[13],
    z: m[2] * x + m[6] * y + m[10] * z + m[14],
  };
}

/**
 * Transforms a 3D direction/normal vector by the 3x3 rotational part of a 4x4 matrix.
 */
export function transformDirectionByMatrix4(dir, m) {
  const x = Number(dir.x) || 0;
  const y = Number(dir.y) || 0;
  const z = Number(dir.z) || 0;
  const rx = m[0] * x + m[4] * y + m[8] * z;
  const ry = m[1] * x + m[5] * y + m[9] * z;
  const rz = m[2] * x + m[6] * y + m[10] * z;
  const len = Math.hypot(rx, ry, rz) || 1;
  return { x: rx / len, y: ry / len, z: rz / len };
}

/**
 * Decomposes translation and YXZ Euler angles from a rigid 4x4 matrix.
 */
export function decomposePoseFromMatrix4(m) {
  const x = m[12];
  const y = m[13];
  const z = m[14];
  const sp = clamp(-m[9], -1, 1);
  const pitch = Math.asin(sp);
  let yaw;
  let roll;
  if (Math.abs(m[9]) < 0.999999) {
    yaw = Math.atan2(m[8], m[10]);
    roll = Math.atan2(m[1], m[5]);
  } else {
    yaw = Math.atan2(-m[2], m[0]);
    roll = 0;
  }
  return {
    x,
    y,
    z,
    yaw,
    headingYaw: yaw,
    headingRad: yaw,
    pitch,
    roll,
    orientation: eulerYXZToQuat(pitch, yaw, roll),
  };
}

/* ============================================================================
 * 2. Canonical Four-Archetype Deck, Helm Wheel & Hull Profiles
 * ========================================================================== */

/**
 * Exact voxel-derived deck heights and helm wheel ergonomics for the 4 canonical
 * V19 vessel classes, ensuring feet sit flush on the deck surface (0.000m gap)
 * and left/right hand targets sit directly on the helm wheel outer brass handle pins.
 */
export const CANONICAL_VESSEL_GEOMETRY_SPECS = Object.freeze({
  coastal_wooden_skiff: Object.freeze({
    vesselId: 'coastal_wooden_skiff',
    lengthMeters: 5.6,
    beamMeters: 2.1,
    draftMeters: 0.38,
    mainDeckTopY: 0.22,
    mainDeckMinZ: -1.60,
    mainDeckMaxZ: 2.40,
    helmDeckFloorId: 1,
    helmDeckTopY: 0.32,
    helmDeckMinZ: -2.65,
    helmDeckMaxZ: -1.20,
    helmFeetLocal: Object.freeze({ x: 0.0, y: 0.32, z: -1.88 }),
    helmWheelHubLocal: Object.freeze({ x: 0.0, y: 1.24, z: -1.52 }),
    helmWheelGripRadiusM: 0.24,
  }),
  lateen_merchant_cutter: Object.freeze({
    vesselId: 'lateen_merchant_cutter',
    lengthMeters: 11.2,
    beamMeters: 3.8,
    draftMeters: 1.15,
    mainDeckTopY: 0.30,
    mainDeckMinZ: -2.85,
    mainDeckMaxZ: 4.55,
    helmDeckFloorId: 1,
    helmDeckTopY: 0.78,
    helmDeckMinZ: -5.00,
    helmDeckMaxZ: -2.88,
    helmFeetLocal: Object.freeze({ x: 0.0, y: 0.78, z: -3.92 }),
    helmWheelHubLocal: Object.freeze({ x: 0.0, y: 1.74, z: -3.54 }),
    helmWheelGripRadiusM: 0.40,
  }),
  twin_mast_armed_caravel: Object.freeze({
    vesselId: 'twin_mast_armed_caravel',
    lengthMeters: 17.6,
    beamMeters: 5.6,
    draftMeters: 1.95,
    mainDeckTopY: 0.42,
    mainDeckMinZ: -4.15,
    mainDeckMaxZ: 4.20,
    helmDeckFloorId: 1,
    helmDeckTopY: 1.54,
    helmDeckMinZ: -7.95,
    helmDeckMaxZ: -4.20,
    forecastleFloorId: 2,
    forecastleTopY: 1.26,
    forecastleMinZ: 4.20,
    forecastleMaxZ: 7.30,
    helmFeetLocal: Object.freeze({ x: 0.0, y: 1.54, z: -6.13 }),
    helmWheelHubLocal: Object.freeze({ x: 0.0, y: 2.52, z: -5.75 }),
    helmWheelGripRadiusM: 0.54,
  }),
  dwarven_steam_paddle_barge: Object.freeze({
    vesselId: 'dwarven_steam_paddle_barge',
    lengthMeters: 18.8,
    beamMeters: 6.8,
    draftMeters: 1.55,
    mainDeckTopY: 0.42,
    mainDeckMinZ: -8.60,
    mainDeckMaxZ: 8.20,
    helmDeckFloorId: 1,
    helmDeckTopY: 2.10,
    helmDeckMinZ: 0.56,
    helmDeckMaxZ: 2.52,
    helmFeetLocal: Object.freeze({ x: 0.0, y: 2.10, z: 2.00 }),
    helmWheelHubLocal: Object.freeze({ x: 0.0, y: 3.06, z: 2.38 }),
    helmWheelGripRadiusM: 0.54,
  }),
});

/**
 * Builds a strictly convex 12-vertex 2D hull footprint in ship-local XZ space
 * (+Z bow, -Z stern, -X port, +X starboard, ordered CCW when viewed from +Y).
 *
 * Includes all 8 canonical perimeter points (bow, port_fore, port, port_aft,
 * stern, starboard_aft, starboard, starboard_fore) plus 4 smooth chine shoulders.
 */
export function buildConvexHullPolygon2D(lengthMeters, beamMeters) {
  const a = Math.max(1.0, Number(lengthMeters) || 6.0) * 0.5;
  const b = Math.max(0.5, Number(beamMeters) || 2.2) * 0.5;

  // Slopes monotonically decrease from +Z to -Z along port (-X), guaranteeing strict convexity.
  const verts = [
    { x: 0.0, z: a, role: 'bow' },
    { x: -0.68 * b, z: 0.58 * a, role: 'port_fore' },
    { x: -0.94 * b, z: 0.24 * a, role: 'port_shoulder' },
    { x: -b, z: 0.0, role: 'port' },
    { x: -0.86 * b, z: -0.58 * a, role: 'port_aft' },
    { x: -0.52 * b, z: -0.94 * a, role: 'stern_port' },
    { x: 0.0, z: -a, role: 'stern' },
    { x: 0.52 * b, z: -0.94 * a, role: 'stern_starboard' },
    { x: 0.86 * b, z: -0.58 * a, role: 'starboard_aft' },
    { x: b, z: 0.0, role: 'starboard' },
    { x: 0.94 * b, z: 0.24 * a, role: 'starboard_shoulder' },
    { x: 0.68 * b, z: 0.58 * a, role: 'starboard_fore' },
  ];

  return Object.freeze(verts.map((v) => Object.freeze(v)));
}

/**
 * Evaluates exact hand grip local transforms around the ship's helm wheel hub
 * for a given wheel steering roll angle (wheelRotationZ in radians).
 */
export function computeHelmHandTargetsLocal(wheelHubLocal, gripRadiusM, wheelRotationZ = 0) {
  const c = Math.cos(wheelRotationZ);
  const s = Math.sin(wheelRotationZ);
  const r = Number(gripRadiusM) || 0.36;

  // Left hand grips the 9-o'clock (-X) brass handle pin; right hand grips the 3-o'clock (+X) pin.
  const leftPos = {
    x: wheelHubLocal.x - r * c,
    y: wheelHubLocal.y - r * s,
    z: wheelHubLocal.z,
  };
  const rightPos = {
    x: wheelHubLocal.x + r * c,
    y: wheelHubLocal.y + r * s,
    z: wheelHubLocal.z,
  };

  return {
    leftHandPos: leftPos,
    rightHandPos: rightPos,
    leftHandMatrix: composeRigidMatrix4({ ...leftPos, yaw: 0, pitch: 0, roll: wheelRotationZ }),
    rightHandMatrix: composeRigidMatrix4({ ...rightPos, yaw: 0, pitch: 0, roll: wheelRotationZ }),
  };
}

/**
 * Constructs a Spatial.d.ts-compliant HullProfile with:
 * - Strictly convex 2D `localPolygon` (12 vertices)
 * - 13 `samplePointsLocal` (all 9 required draft roles: bow, port_fore, starboard_fore,
 *   port, keel, starboard, port_aft, starboard_aft, stern + 4 chine corners)
 * - 25 `bathymetryProbesLocal` (vertices + edge midpoints + keel spine)
 * - Multi-layer `deckFloors` (`SurfaceSpan[]` with `domainId = SpatialDomainId.VESSEL_DECK`)
 * - Hull `ObbCollider`s (`colliders`)
 * - Canonical `helmSocketLocal` (`Interaction.d.ts` `InteractionSocket`) and port/starboard `dockSocketsLocal`
 *
 * @param {object | string} vesselSpecOrId
 * @returns {Readonly<object>} HullProfile
 */
export function createHullProfile(vesselSpecOrId = {}) {
  const rawId =
    typeof vesselSpecOrId === 'string'
      ? vesselSpecOrId
      : String(vesselSpecOrId.vesselId || vesselSpecOrId.id || 'coastal_wooden_skiff');

  const preset = CANONICAL_VESSEL_GEOMETRY_SPECS[rawId] || null;
  const specObj = typeof vesselSpecOrId === 'object' && vesselSpecOrId !== null ? vesselSpecOrId : {};

  const vesselId = preset ? preset.vesselId : rawId;
  const lengthMeters = Number(specObj.lengthMeters ?? specObj.hullLengthM ?? preset?.lengthMeters ?? 6.0);
  const beamMeters = Number(specObj.beamMeters ?? specObj.hullBeamM ?? preset?.beamMeters ?? 2.2);
  const draftMeters = Number(specObj.draftMeters ?? specObj.draftDepthM ?? preset?.draftMeters ?? 0.5);
  const ownerId = hashStringIdToInt(vesselId);

  const localPolygon = buildConvexHullPolygon2D(lengthMeters, beamMeters);

  // Build >= 9 canonical samplePointsLocal (all 9 named roles first, followed by 4 chine corners = 13 points)
  const byRole = new Map(localPolygon.map((v) => [v.role, v]));
  const orderedSamplePoints = [
    { x: byRole.get('bow').x, y: -draftMeters * 0.75, z: byRole.get('bow').z, role: 'bow' },
    { x: byRole.get('port_fore').x, y: -draftMeters * 0.85, z: byRole.get('port_fore').z, role: 'port_fore' },
    { x: byRole.get('starboard_fore').x, y: -draftMeters * 0.85, z: byRole.get('starboard_fore').z, role: 'starboard_fore' },
    { x: byRole.get('port').x, y: -draftMeters * 0.9, z: byRole.get('port').z, role: 'port' },
    { x: 0.0, y: -draftMeters, z: 0.0, role: 'keel' },
    { x: byRole.get('starboard').x, y: -draftMeters * 0.9, z: byRole.get('starboard').z, role: 'starboard' },
    { x: byRole.get('port_aft').x, y: -draftMeters * 0.85, z: byRole.get('port_aft').z, role: 'port_aft' },
    { x: byRole.get('starboard_aft').x, y: -draftMeters * 0.85, z: byRole.get('starboard_aft').z, role: 'starboard_aft' },
    { x: byRole.get('stern').x, y: -draftMeters * 0.8, z: byRole.get('stern').z, role: 'stern' },
    { x: byRole.get('port_shoulder').x, y: -draftMeters * 0.85, z: byRole.get('port_shoulder').z, role: 'port_shoulder' },
    { x: byRole.get('starboard_shoulder').x, y: -draftMeters * 0.85, z: byRole.get('starboard_shoulder').z, role: 'starboard_shoulder' },
    { x: byRole.get('stern_port').x, y: -draftMeters * 0.8, z: byRole.get('stern_port').z, role: 'stern_port' },
    { x: byRole.get('stern_starboard').x, y: -draftMeters * 0.8, z: byRole.get('stern_starboard').z, role: 'stern_starboard' },
  ];

  // Dense perimeter + spine bathymetry probes (all 13 sample points + 12 edge midpoints)
  const bathymetryProbes = orderedSamplePoints.map((p) => ({ x: p.x, y: p.y, z: p.z, role: p.role }));
  for (let i = 0; i < localPolygon.length; i += 1) {
    const a = localPolygon[i];
    const b = localPolygon[(i + 1) % localPolygon.length];
    bathymetryProbes.push({
      x: 0.5 * (a.x + b.x),
      y: -draftMeters * 0.85,
      z: 0.5 * (a.z + b.z),
      role: `edge_mid_${i}`,
    });
  }

  // Multi-layer deck SurfaceSpan[] (main deck floorId 0 + raised quarterdeck/poop/bridge floorId 1)
  const mainDeckTopY = preset ? preset.mainDeckTopY : 0.35;
  const helmDeckTopY = preset ? preset.helmDeckTopY : mainDeckTopY + 0.45;
  const halfB = beamMeters * 0.46;
  const halfL = lengthMeters * 0.48;

  const deckFloors = [
    Object.freeze({
      id: ownerId * 16 + 1,
      domainId: SPATIAL_DOMAIN_VESSEL_DECK,
      floorId: 0,
      ownerId,
      bottomY: mainDeckTopY - 0.24,
      topY: mainDeckTopY,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAGS.WALKABLE | SURFACE_FLAGS.MOVING,
      revision: 1,
    }),
    Object.freeze({
      id: ownerId * 16 + 2,
      domainId: SPATIAL_DOMAIN_VESSEL_DECK,
      floorId: 1,
      ownerId,
      bottomY: helmDeckTopY - 0.24,
      topY: helmDeckTopY,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAGS.WALKABLE | SURFACE_FLAGS.MOVING,
      revision: 1,
    }),
    // Connecting companionway stairs between main deck (floorId 0) and helm deck (floorId 1)
    Object.freeze({
      id: ownerId * 16 + 3,
      domainId: SPATIAL_DOMAIN_VESSEL_DECK,
      floorId: 1,
      ownerId,
      bottomY: mainDeckTopY,
      topY: helmDeckTopY,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAGS.WALKABLE | SURFACE_FLAGS.STAIRS | SURFACE_FLAGS.MOVING,
      revision: 1,
    }),
  ];

  const deckRegionsLocal = [
    Object.freeze({
      spanId: ownerId * 16 + 1,
      floorId: 0,
      topY: mainDeckTopY,
      minX: -halfB,
      maxX: halfB,
      minZ: preset ? preset.mainDeckMinZ : -halfL * 0.6,
      maxZ: preset ? preset.mainDeckMaxZ : halfL * 0.9,
    }),
    Object.freeze({
      spanId: ownerId * 16 + 2,
      floorId: 1,
      topY: helmDeckTopY,
      minX: -halfB * 0.88,
      maxX: halfB * 0.88,
      minZ: preset ? preset.helmDeckMinZ : -halfL,
      maxZ: preset ? preset.helmDeckMaxZ : -halfL * 0.55,
    }),
  ];

  if (preset?.forecastleTopY !== undefined) {
    deckFloors.push(
      Object.freeze({
        id: ownerId * 16 + 4,
        domainId: SPATIAL_DOMAIN_VESSEL_DECK,
        floorId: preset.forecastleFloorId,
        ownerId,
        bottomY: preset.forecastleTopY - 0.24,
        topY: preset.forecastleTopY,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAGS.WALKABLE | SURFACE_FLAGS.MOVING,
        revision: 1,
      })
    );
    deckRegionsLocal.push(
      Object.freeze({
        spanId: ownerId * 16 + 4,
        floorId: preset.forecastleFloorId,
        topY: preset.forecastleTopY,
        minX: -halfB * 0.8,
        maxX: halfB * 0.8,
        minZ: preset.forecastleMinZ,
        maxZ: preset.forecastleMaxZ,
      })
    );
  }

  // Canonical hull OBB collider
  const hullColliderHeight = Math.max(1.2, draftMeters + helmDeckTopY + 0.8);
  const colliders = [
    Object.freeze({
      id: `hull_obb_${vesselId}`,
      kind: 'obb',
      layerMask: COLLIDER_LAYER_VESSEL_HULL,
      isTrigger: false,
      ownerId: vesselId,
      floorId: 0,
      revision: 1,
      tag: 'vessel_hull',
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: (helmDeckTopY - draftMeters) * 0.5, z: 0 }),
        halfExtents: Object.freeze({
          x: beamMeters * 0.5,
          y: hullColliderHeight * 0.5,
          z: lengthMeters * 0.5,
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
    }),
  ];

  // Canonical Helm InteractionSocket (Interaction.d.ts)
  const helmFeetLocal = preset
    ? { ...preset.helmFeetLocal }
    : { x: 0, y: helmDeckTopY, z: -halfL * 0.7 };
  const helmWheelHubLocal = preset
    ? { ...preset.helmWheelHubLocal }
    : { x: 0, y: helmDeckTopY + 0.96, z: helmFeetLocal.z + 0.38 };
  const helmWheelGripRadiusM = preset ? preset.helmWheelGripRadiusM : 0.36;
  const handTargets0 = computeHelmHandTargetsLocal(helmWheelHubLocal, helmWheelGripRadiusM, 0);

  const helmSocketLocal = Object.freeze({
    id: `socket_helm_${vesselId}`,
    entityId: vesselId,
    floorId: 1,
    actionId: 'steer_helm',
    approachLocal: Object.freeze(
      composeRigidMatrix4({ x: helmFeetLocal.x, y: helmFeetLocal.y, z: helmFeetLocal.z - 0.45, yaw: 0 })
    ),
    contactLocal: Object.freeze(
      composeRigidMatrix4({ x: helmFeetLocal.x, y: helmFeetLocal.y, z: helmFeetLocal.z, yaw: 0 })
    ),
    exitLocal: Object.freeze(
      composeRigidMatrix4({ x: helmFeetLocal.x - 0.45, y: helmFeetLocal.y, z: helmFeetLocal.z - 0.35, yaw: 0 })
    ),
    actorAnchor: 'feet',
    handTargets: Object.freeze({
      leftHand: Object.freeze(handTargets0.leftHandMatrix),
      rightHand: Object.freeze(handTargets0.rightHandMatrix),
    }),
    feetLocal: Object.freeze(helmFeetLocal),
    wheelHubLocal: Object.freeze(helmWheelHubLocal),
    wheelGripRadiusM: helmWheelGripRadiusM,
    deckSurfaceLocalY: helmDeckTopY,
    approachRadius: 1.6,
    facingTolerance: 0.35,
    alignDuration: 0.18,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });

  // Port (-X) and Starboard (+X) gunwale docking sockets at waterline y = 0
  // Ship fender standoff = 0.15m outside max half-beam so hull never touches pier timber.
  const fenderOffsetM = 0.15;
  const dockSocketsLocal = Object.freeze({
    port: Object.freeze(
      composeRigidMatrix4({
        x: -(beamMeters * 0.5 + fenderOffsetM),
        y: 0,
        z: 0,
        yaw: 0,
      })
    ),
    starboard: Object.freeze(
      composeRigidMatrix4({
        x: beamMeters * 0.5 + fenderOffsetM,
        y: 0,
        z: 0,
        yaw: Math.PI,
      })
    ),
  });

  return Object.freeze({
    vesselId,
    lengthMeters,
    beamMeters,
    draftMeters,
    minUnderKeelClearanceMeters: MIN_UNDER_KEEL_CLEARANCE_M,
    requiredWaterDepthMeters: Number((draftMeters + MIN_UNDER_KEEL_CLEARANCE_M).toFixed(4)),
    waterlineLocalY: 0,
    localPolygon,
    samplePointsLocal: Object.freeze(orderedSamplePoints.map((p) => Object.freeze(p))),
    bathymetryProbesLocal: Object.freeze(bathymetryProbes.map((p) => Object.freeze(p))),
    deckFloors: Object.freeze(deckFloors),
    deckRegionsLocal: Object.freeze(deckRegionsLocal),
    colliders: Object.freeze(colliders),
    helmSocketLocal,
    dockSocketsLocal,
  });
}

/* ============================================================================
 * 3. 2D Convex Polygon & Oriented Box (OBB) SAT Collision Primitives
 * ========================================================================== */

/**
 * Transforms a ship-local 2D polygon [{ x, z }] into world XZ space.
 */
export function transformHullPolygonWorld(localPolygon, x, z, yaw) {
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const out = new Array(localPolygon.length);
  for (let i = 0; i < localPolygon.length; i += 1) {
    const p = localPolygon[i];
    out[i] = {
      x: x + p.x * cosY + p.z * sinY,
      z: z - p.x * sinY + p.z * cosY,
      role: p.role,
    };
  }
  return out;
}

/**
 * Converts an ObbCollider (Spatial.d.ts) into its 4-vertex world XZ convex polygon.
 */
export function obbColliderToWorldPolygon2D(obbCollider) {
  const b = obbCollider.bounds;
  const cx = Number(b.center.x) || 0;
  const cz = Number(b.center.z) || 0;
  const hx = Math.max(0.01, Number(b.halfExtents.x) || 0.5);
  const hz = Math.max(0.01, Number(b.halfExtents.z) || 0.5);
  const yaw = quatToYawRad(b.orientation);
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);

  const cornersLocal = [
    { x: -hx, z: hz },
    { x: -hx, z: -hz },
    { x: hx, z: -hz },
    { x: hx, z: hz },
  ];

  return cornersLocal.map((c) => ({
    x: cx + c.x * cosY + c.z * sinY,
    z: cz - c.x * sinY + c.z * cosY,
  }));
}

/**
 * Converts an AabbCollider (Spatial.d.ts) into its 4-vertex world XZ convex polygon.
 */
export function aabbColliderToWorldPolygon2D(aabbCollider) {
  const { min, max } = aabbCollider.bounds;
  return [
    { x: min.x, z: max.z },
    { x: min.x, z: min.z },
    { x: max.x, z: min.z },
    { x: max.x, z: max.z },
  ];
}

/**
 * Tests whether a 2D point { x, z } lies strictly inside or within `epsilon` of a
 * convex polygon (winding-agnostic).
 */
export function pointInConvexPolygon2D(point, polygon, epsilon = 0) {
  if (!Array.isArray(polygon) || polygon.length < 3) return false;
  let pos = 0;
  let neg = 0;
  const px = point.x;
  const pz = point.z;

  for (let i = 0; i < polygon.length; i += 1) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const ex = b.x - a.x;
    const ez = b.z - a.z;
    const elen = Math.hypot(ex, ez) || 1;
    // Signed distance from directed edge a -> b
    const cross = ((px - a.x) * ez - (pz - a.z) * ex) / elen;
    if (cross > epsilon) pos += 1;
    else if (cross < -epsilon) neg += 1;
    if (pos > 0 && neg > 0) return false;
  }
  return true;
}

function computeCentroid2D(poly) {
  let sx = 0;
  let sz = 0;
  for (let i = 0; i < poly.length; i += 1) {
    sx += poly[i].x;
    sz += poly[i].z;
  }
  const inv = 1 / Math.max(1, poly.length);
  return { x: sx * inv, z: sz * inv };
}

function projectPolygonOnAxis(poly, ax, az) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < poly.length; i += 1) {
    const d = poly[i].x * ax + poly[i].z * az;
    if (d < min) min = d;
    if (d > max) max = d;
  }
  return { min, max };
}

/**
 * Exact 2D Separating Axis Theorem (SAT) intersection between convex `polyA` (ship)
 * and convex `polyB` (obstacle OBB/polygon), with optional extra safety skin `skinM >= 0`.
 *
 * When intersecting, `normal` always points FROM `polyB` TOWARD `polyA` so translating
 * `polyA` by `normal * penetration` separates the polygons cleanly.
 */
export function satConvexPolygons2D(polyA, polyB, skinM = 0) {
  let minOverlap = Infinity;
  let bestNx = 0;
  let bestNz = 1;

  const centA = computeCentroid2D(polyA);
  const centB = computeCentroid2D(polyB);
  const abX = centA.x - centB.x;
  const abZ = centA.z - centB.z;

  const checkEdgesOf = (poly) => {
    for (let i = 0; i < poly.length; i += 1) {
      const p0 = poly[i];
      const p1 = poly[(i + 1) % poly.length];
      const ex = p1.x - p0.x;
      const ez = p1.z - p0.z;
      const len = Math.hypot(ex, ez);
      if (len < 1e-9) continue;
      let ax = -ez / len;
      let az = ex / len;

      const projA = projectPolygonOnAxis(polyA, ax, az);
      const projB = projectPolygonOnAxis(polyB, ax, az);

      const overlap = Math.min(projA.max, projB.max) - Math.max(projA.min, projB.min) + skinM;
      if (overlap <= 0) {
        return false;
      }
      if (overlap < minOverlap) {
        minOverlap = overlap;
        if (ax * abX + az * abZ < 0) {
          ax = -ax;
          az = -az;
        }
        bestNx = ax;
        bestNz = az;
      }
    }
    return true;
  };

  if (!checkEdgesOf(polyA)) return { intersecting: false, penetration: 0, normal: null };
  if (!checkEdgesOf(polyB)) return { intersecting: false, penetration: 0, normal: null };

  return {
    intersecting: true,
    penetration: minOverlap,
    normal: { x: bestNx, z: bestNz },
  };
}

/**
 * Exact 2D SAT between a convex polygon (ship) and a circle (reef pinnacle / piling).
 */
export function satConvexPolygonCircle2D(poly, circleCenter, radius, skinM = 0) {
  const effR = Math.max(0, Number(radius) || 0) + skinM;
  const cx = circleCenter.x;
  const cz = circleCenter.z;
  const centA = computeCentroid2D(poly);

  let minOverlap = Infinity;
  let bestNx = 0;
  let bestNz = 1;

  // 1. Edge normal axes + closest vertex to circle center
  let closestDistSq = Infinity;
  let closestV = poly[0];

  for (let i = 0; i < poly.length; i += 1) {
    const p0 = poly[i];
    const p1 = poly[(i + 1) % poly.length];

    const dvx = p0.x - cx;
    const dvz = p0.z - cz;
    const dSq = dvx * dvx + dvz * dvz;
    if (dSq < closestDistSq) {
      closestDistSq = dSq;
      closestV = p0;
    }

    const ex = p1.x - p0.x;
    const ez = p1.z - p0.z;
    const len = Math.hypot(ex, ez);
    if (len < 1e-9) continue;
    let ax = -ez / len;
    let az = ex / len;

    const projA = projectPolygonOnAxis(poly, ax, az);
    const cProj = cx * ax + cz * az;
    const overlap = Math.min(projA.max, cProj + effR) - Math.max(projA.min, cProj - effR);
    if (overlap <= 0) {
      return { intersecting: false, penetration: 0, normal: null };
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      if (ax * (centA.x - cx) + az * (centA.z - cz) < 0) {
        ax = -ax;
        az = -az;
      }
      bestNx = ax;
      bestNz = az;
    }
  }

  // 2. Voronoi axis from circle center to closest polygon vertex
  const vx = closestV.x - cx;
  const vz = closestV.z - cz;
  const vLen = Math.hypot(vx, vz);
  if (vLen > 1e-8) {
    let ax = vx / vLen;
    let az = vz / vLen;
    const projA = projectPolygonOnAxis(poly, ax, az);
    const cProj = cx * ax + cz * az;
    const overlap = Math.min(projA.max, cProj + effR) - Math.max(projA.min, cProj - effR);
    if (overlap <= 0) {
      return { intersecting: false, penetration: 0, normal: null };
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      if (ax * (centA.x - cx) + az * (centA.z - cz) < 0) {
        ax = -ax;
        az = -az;
      }
      bestNx = ax;
      bestNz = az;
    }
  }

  return {
    intersecting: true,
    penetration: minOverlap,
    normal: { x: bestNx, z: bestNz },
  };
}

/* ============================================================================
 * 4. Harbor Pier Collider, Docking Matrix Solver & Moving Deck Support Queries
 * ========================================================================== */

/**
 * Builds the authoritative ObbCollider, pierDockSocket world transform, and pier deck
 * disembarkation landing point for any coastal harbor wharf (matching the 8.0m x 13.75m
 * timber pier geometry in buildHarborWharfAndDockmaster3D).
 */
export function createHarborPierColliderAndDockSocket(harborSpec, options = {}) {
  const hx = Number(harborSpec.x) || 0;
  const hy = Number(harborSpec.y ?? options.seaLevelY ?? 3.8);
  const hz = Number(harborSpec.z) || 0;
  const yaw = Number(harborSpec.seawardYaw ?? 0);
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);

  // Pier timber spans local x in [-3.50, +3.75], local z in [0.0, 13.75], deck top at +1.00m
  const localCenterX = 0.125;
  const localCenterY = -1.0;
  const localCenterZ = 6.875;
  const halfExtents = { x: 3.625, y: 2.25, z: 6.875 };

  const worldCenter = {
    x: hx + localCenterX * cosY + localCenterZ * sinY,
    y: hy + localCenterY,
    z: hz - localCenterX * sinY + localCenterZ * cosY,
  };

  const pierCollider = Object.freeze({
    id: `harbor_pier_obb_${harborSpec.id || 'default'}`,
    kind: 'obb',
    layerMask: COLLIDER_LAYER_MARITIME_OBSTACLE,
    isTrigger: false,
    ownerId: String(harborSpec.id || 'harbor_pier'),
    floorId: 0,
    revision: 1,
    tag: 'harbor_pier',
    bounds: Object.freeze({
      center: Object.freeze(worldCenter),
      halfExtents: Object.freeze(halfExtents),
      orientation: Object.freeze(eulerYXZToQuat(0, yaw, 0)),
    }),
  });

  // Starboard face of pier (+X = 3.75m) plus 0.20m timber fender clearance -> local x = 3.95m, z = 9.5m
  const pierDockLocal = { x: 3.95, y: 0, z: 9.5 };
  const pierDockWorldPos = {
    x: hx + pierDockLocal.x * cosY + pierDockLocal.z * sinY,
    y: hy,
    z: hz - pierDockLocal.x * sinY + pierDockLocal.z * cosY,
  };

  const pierDockSocketLocal = Object.freeze(
    composeRigidMatrix4({ ...pierDockLocal, yaw: 0 })
  );
  const pierDockSocketWorld = Object.freeze(
    composeRigidMatrix4({ ...pierDockWorldPos, yaw })
  );

  // Safe unobstructed pier deck disembark spot (local x = 2.95m inside 3.75m edge, y = +1.0m deck, z = 9.5m)
  const disembarkPointWorld = Object.freeze({
    x: hx + 2.95 * cosY + 9.5 * sinY,
    y: hy + 1.0,
    z: hz - 2.95 * sinY + 9.5 * cosY,
  });

  return Object.freeze({
    harborId: String(harborSpec.id || 'harbor_pier'),
    pierCollider,
    pierDockSocketLocal,
    pierDockSocketWorld,
    disembarkPointWorld,
  });
}

/**
 * Solves the exact harbor berthing matrix equation:
 *   W_ship_docked = W_pierDockSocket * inverse(L_shipDockSocket)
 *
 * @param {number[]} pierDockSocketWorldMat4
 * @param {number[]} shipDockSocketLocalMat4
 */
export function solveDockingTransform(pierDockSocketWorldMat4, shipDockSocketLocalMat4) {
  const invShipDock = invertRigidMatrix4(shipDockSocketLocalMat4);
  const shipWorldMatrix = multiplyMatrix4(pierDockSocketWorldMat4, invShipDock);
  const pose = decomposePoseFromMatrix4(shipWorldMatrix);
  return Object.freeze({
    shipWorldMatrix: Object.freeze(shipWorldMatrix),
    pose: Object.freeze(pose),
  });
}

/**
 * Exports world-transformed multi-layer vessel deck SurfaceSpan[] (main deck,
 * sterncastle/bridge helm deck, stairs, plus active boarding gangplank span when docked).
 */
export function computeWorldDeckSurfaceSpans(profile, shipMatrix4, options = {}) {
  const upNormal = transformDirectionByMatrix4({ x: 0, y: 1, z: 0 }, shipMatrix4);
  const baseY = shipMatrix4[13];
  const spans = profile.deckFloors.map((span) =>
    Object.freeze({
      ...span,
      bottomY: baseY + span.bottomY,
      topY: baseY + span.topY,
      normalX: upNormal.x,
      normalY: upNormal.y,
      normalZ: upNormal.z,
    })
  );

  if (options.includeGangplank === true) {
    const pierDeckWorldY = Number(options.pierDeckWorldY ?? baseY + 1.0);
    const shipMainWorldY = baseY + profile.deckFloors[0].topY;
    const ownerId = profile.deckFloors[0].ownerId;
    spans.push(
      Object.freeze({
        id: ownerId * 16 + 15,
        domainId: SPATIAL_DOMAIN_VESSEL_DECK,
        floorId: 0,
        ownerId,
        bottomY: Math.min(pierDeckWorldY, shipMainWorldY) - 0.15,
        topY: Math.max(pierDeckWorldY, shipMainWorldY),
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAGS.WALKABLE | SURFACE_FLAGS.BRIDGE | SURFACE_FLAGS.MOVING,
        revision: 1,
      })
    );
  }

  return Object.freeze(spans);
}

/**
 * Resolves dynamic ship-local SupportHit (Spatial.d.ts) for an actor standing on any
 * multi-story deck of a moving/pitching/rolling vessel, preventing snap-to-sea-surface bugs.
 */
export function queryVesselDeckSupport(profile, shipMatrix4, query) {
  const invShip = invertRigidMatrix4(shipMatrix4);
  const feetWorld = {
    x: Number(query.x) || 0,
    y: Number(query.feetY ?? query.y) || 0,
    z: Number(query.z) || 0,
  };
  const localPt = transformPointByMatrix4(feetWorld, invShip);
  const upNormal = transformDirectionByMatrix4({ x: 0, y: 1, z: 0 }, shipMatrix4);

  const maxStepUp = Number(query.maxStepUp ?? 0.55);
  const maxSnapDown = Number(query.maxSnapDown ?? 0.65);

  let bestHit = null;
  let bestScore = Infinity;

  for (const region of profile.deckRegionsLocal) {
    if (
      localPt.x < region.minX - 0.25 ||
      localPt.x > region.maxX + 0.25 ||
      localPt.z < region.minZ - 0.25 ||
      localPt.z > region.maxZ + 0.25
    ) {
      continue;
    }

    const deckPointWorld = transformPointByMatrix4(
      { x: clamp(localPt.x, region.minX, region.maxX), y: region.topY, z: clamp(localPt.z, region.minZ, region.maxZ) },
      shipMatrix4
    );
    const deltaY = deckPointWorld.y - feetWorld.y;
    if (deltaY > maxStepUp || deltaY < -maxSnapDown) {
      continue;
    }

    const isCurrentFloor = query.currentFloorId === region.floorId;
    const score = Math.abs(deltaY) - (isCurrentFloor ? 0.08 : 0);
    if (score < bestScore) {
      bestScore = score;
      const span = profile.deckFloors.find((s) => s.id === region.spanId) || profile.deckFloors[0];
      bestHit = Object.freeze({
        spanId: span.id,
        domainId: SPATIAL_DOMAIN_VESSEL_DECK,
        floorId: region.floorId,
        ownerId: span.ownerId,
        surfaceY: deckPointWorld.y,
        normal: Object.freeze({ ...upNormal }),
        flags: span.flags,
        deltaY,
        revision: span.revision,
        isCurrentFloor,
      });
    }
  }

  return bestHit;
}

/* ============================================================================
 * 5. HullCollisionSolver — Multi-Point Draft & Continuous Convex Sweep-and-Slide
 * ========================================================================== */

export class HullCollisionSolver {
  /**
   * @param {object} [options]
   * @param {(x: number, z: number) => number} [options.sampleWaterSurfaceY]
   * @param {(x: number, z: number) => number} [options.sampleSeabedY]
   * @param {number} [options.seaLevelY=3.8]
   * @param {number} [options.minUnderKeelClearanceM=0.25]
   * @param {number} [options.depthGuardM=0.006]
   * @param {number} [options.colliderSkinM=0.012]
   * @param {number} [options.maxSubstepM=0.18]
   * @param {number} [options.slideFriction=0.06]
   * @param {Array<object>} [options.colliders]
   */
  constructor(options = {}) {
    this.seaLevelY = Number(options.seaLevelY ?? 3.8);
    this.minUnderKeelClearanceM = Number(
      options.minUnderKeelClearanceM ?? MIN_UNDER_KEEL_CLEARANCE_M
    );
    this.depthGuardM = Number(options.depthGuardM ?? DEFAULT_SOLVER_DEPTH_GUARD_M);
    this.colliderSkinM = Number(options.colliderSkinM ?? DEFAULT_SOLVER_COLLIDER_SKIN_M);
    this.maxSubstepM = Math.max(0.04, Number(options.maxSubstepM ?? DEFAULT_MAX_SUBSTEP_M));
    this.slideFriction = clamp(Number(options.slideFriction ?? 0.06), 0, 0.5);

    this._sampleWaterSurfaceY =
      typeof options.sampleWaterSurfaceY === 'function'
        ? options.sampleWaterSurfaceY
        : () => this.seaLevelY;
    this._sampleSeabedY =
      typeof options.sampleSeabedY === 'function'
        ? options.sampleSeabedY
        : () => this.seaLevelY - 25.0;

    /** @type {Map<string, object>} */
    this._colliders = new Map();
    if (Array.isArray(options.colliders)) {
      for (const col of options.colliders) {
        this.registerCollider(col);
      }
    }
  }

  setBathymetryCallbacks({ sampleWaterSurfaceY, sampleSeabedY } = {}) {
    if (typeof sampleWaterSurfaceY === 'function') {
      this._sampleWaterSurfaceY = sampleWaterSurfaceY;
    }
    if (typeof sampleSeabedY === 'function') {
      this._sampleSeabedY = sampleSeabedY;
    }
  }

  registerCollider(collider) {
    if (!collider || typeof collider !== 'object' || typeof collider.id !== 'string') {
      throw new TypeError('HullCollisionSolver.registerCollider requires a Collider with string id');
    }
    this._colliders.set(collider.id, collider);
    return collider;
  }

  unregisterCollider(colliderId) {
    return this._colliders.delete(colliderId);
  }

  clearColliders() {
    this._colliders.clear();
  }

  getColliders() {
    return Array.from(this._colliders.values());
  }

  sampleWaterDepth(wx, wz) {
    const waterY = Number(this._sampleWaterSurfaceY(wx, wz));
    const seabedY = Number(this._sampleSeabedY(wx, wz));
    return {
      waterSurfaceY: waterY,
      seabedY,
      waterDepth: waterY - seabedY,
    };
  }

  /**
   * Computes the unit horizontal gradient normal pointing from shallow seabed toward
   * deeper navigable water at world (wx, wz).
   */
  _computeDeepWaterGradientNormal(wx, wz, fallbackCenter) {
    const h = 0.35;
    const dXp = this.sampleWaterDepth(wx + h, wz).waterDepth;
    const dXm = this.sampleWaterDepth(wx - h, wz).waterDepth;
    const dZp = this.sampleWaterDepth(wx, wz + h).waterDepth;
    const dZm = this.sampleWaterDepth(wx, wz - h).waterDepth;

    let gx = dXp - dXm;
    let gz = dZp - dZm;
    let len = Math.hypot(gx, gz);

    if (len < 1e-6) {
      // Wider central difference stencil on broad shoaling shelves
      const h2 = 1.5;
      gx = this.sampleWaterDepth(wx + h2, wz).waterDepth - this.sampleWaterDepth(wx - h2, wz).waterDepth;
      gz = this.sampleWaterDepth(wx, wz + h2).waterDepth - this.sampleWaterDepth(wx, wz - h2).waterDepth;
      len = Math.hypot(gx, gz);
    }

    if (len >= 1e-6) {
      return { x: gx / len, z: gz / len };
    }

    if (fallbackCenter) {
      const fx = fallbackCenter.x - wx;
      const fz = fallbackCenter.z - wz;
      const fl = Math.hypot(fx, fz);
      if (fl > 1e-6) return { x: fx / fl, z: fz / fl };
    }
    return { x: 0, z: 1 };
  }

  /**
   * Evaluates all >= 9 hull draft sample points against the hard rule:
   *   waterDepth = waterSurfaceY - seabedY >= draftMeters + 0.25m.
   */
  evaluateDraftSamples(profile, pose, extraGuardM = 0) {
    const px = Number(pose.x) || 0;
    const pz = Number(pose.z) || 0;
    const yaw = Number(pose.yaw ?? pose.headingYaw ?? pose.headingRad) || 0;
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);

    const requiredWaterDepthM =
      profile.draftMeters + this.minUnderKeelClearanceM + extraGuardM;

    const samples = [];
    let minWaterDepthM = Infinity;
    let minClearanceMarginM = Infinity;
    let allSafe = true;

    for (let i = 0; i < profile.samplePointsLocal.length; i += 1) {
      const sp = profile.samplePointsLocal[i];
      const wx = px + sp.x * cosY + sp.z * sinY;
      const wz = pz - sp.x * sinY + sp.z * cosY;
      const { waterSurfaceY, seabedY, waterDepth } = this.sampleWaterDepth(wx, wz);
      const margin = waterDepth - requiredWaterDepthM;
      if (waterDepth < minWaterDepthM) minWaterDepthM = waterDepth;
      if (margin < minClearanceMarginM) minClearanceMarginM = margin;
      if (margin < 0) allSafe = false;

      samples.push({
        role: sp.role || `sample_${i}`,
        worldX: wx,
        worldZ: wz,
        waterSurfaceY,
        seabedY,
        waterDepth,
        clearanceMarginM: margin,
        ok: margin >= 0,
      });
    }

    return {
      ok: allSafe,
      requiredWaterDepthM,
      minWaterDepthM,
      minClearanceMarginM,
      samples,
    };
  }

  _testSingleCollider2D(hullWorldPoly, col, skinM) {
    if (!col || col.isTrigger === true) return null;
    if (col.kind === 'obb') {
      const obsPoly = obbColliderToWorldPolygon2D(col);
      const sat = satConvexPolygons2D(hullWorldPoly, obsPoly, skinM);
      if (sat.intersecting) {
        return {
          kind: 'collider',
          colliderId: col.id,
          penetration: sat.penetration,
          normal: sat.normal,
        };
      }
      return null;
    }
    if (col.kind === 'aabb') {
      const obsPoly = aabbColliderToWorldPolygon2D(col);
      const sat = satConvexPolygons2D(hullWorldPoly, obsPoly, skinM);
      if (sat.intersecting) {
        return {
          kind: 'collider',
          colliderId: col.id,
          penetration: sat.penetration,
          normal: sat.normal,
        };
      }
      return null;
    }
    if (col.kind === 'capsule') {
      const sat = satConvexPolygonCircle2D(
        hullWorldPoly,
        { x: col.baseCenter.x, z: col.baseCenter.z },
        col.capsule.radius,
        skinM
      );
      if (sat.intersecting) {
        return {
          kind: 'collider',
          colliderId: col.id,
          penetration: sat.penetration,
          normal: sat.normal,
        };
      }
      return null;
    }
    if (col.kind === 'compound' && Array.isArray(col.children)) {
      for (const child of col.children) {
        const hit = this._testSingleCollider2D(hullWorldPoly, child, skinM);
        if (hit) return { ...hit, colliderId: col.id };
      }
    }
    return null;
  }

  /**
   * Evaluates full 2D convex hull + dense bathymetry probes + solid colliders at `pose`.
   */
  evaluatePoseContacts(profile, pose, options = {}) {
    const px = Number(pose.x) || 0;
    const pz = Number(pose.z) || 0;
    const yaw = Number(pose.yaw ?? pose.headingYaw ?? pose.headingRad) || 0;
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);

    const useGuard = options.exactZeroMargin === true ? 0 : this.depthGuardM;
    const useSkin = options.exactZeroMargin === true ? 0 : this.colliderSkinM;
    const requiredDepth = profile.draftMeters + this.minUnderKeelClearanceM + useGuard;

    const contacts = [];
    const collidedColliderIds = [];
    let grounded = false;

    // 1. Check all dense bathymetry probes (all 13 samplePointsLocal + 12 hull edge midpoints)
    const probes = profile.bathymetryProbesLocal || profile.samplePointsLocal;
    let worstShoreDeficit = 0;
    let shoreSumNx = 0;
    let shoreSumNz = 0;

    for (let i = 0; i < probes.length; i += 1) {
      const sp = probes[i];
      const wx = px + sp.x * cosY + sp.z * sinY;
      const wz = pz - sp.x * sinY + sp.z * cosY;
      const { waterDepth } = this.sampleWaterDepth(wx, wz);
      if (waterDepth < requiredDepth) {
        grounded = true;
        const deficit = requiredDepth - waterDepth;
        if (deficit > worstShoreDeficit) worstShoreDeficit = deficit;
        const gradN = this._computeDeepWaterGradientNormal(wx, wz, options.safeReferencePose || { x: px, z: pz });
        const weight = 0.05 + deficit;
        shoreSumNx += gradN.x * weight;
        shoreSumNz += gradN.z * weight;
      }
    }

    if (grounded) {
      const nLen = Math.hypot(shoreSumNx, shoreSumNz);
      const normal =
        nLen > 1e-6
          ? { x: shoreSumNx / nLen, z: shoreSumNz / nLen }
          : { x: 0, z: 1 };
      contacts.push({
        kind: 'bathymetry',
        colliderId: 'seabed_isobath',
        penetration: worstShoreDeficit,
        normal,
      });
    }

    // 2. Check all solid colliders (harbor piers, stone breakwaters, reefs)
    const hullWorldPoly = transformHullPolygonWorld(profile.localPolygon, px, pz, yaw);
    const extraColliders = Array.isArray(options.extraColliders) ? options.extraColliders : [];

    for (const col of this._colliders.values()) {
      if (options.ignoreOwnerId !== undefined && col.ownerId === options.ignoreOwnerId) continue;
      const hit = this._testSingleCollider2D(hullWorldPoly, col, useSkin);
      if (hit) {
        contacts.push(hit);
        collidedColliderIds.push(hit.colliderId);
      }
    }
    for (const col of extraColliders) {
      if (options.ignoreOwnerId !== undefined && col.ownerId === options.ignoreOwnerId) continue;
      const hit = this._testSingleCollider2D(hullWorldPoly, col, useSkin);
      if (hit) {
        contacts.push(hit);
        collidedColliderIds.push(hit.colliderId);
      }
    }

    return {
      valid: contacts.length === 0,
      grounded,
      collidedColliderIds,
      contacts,
      hullWorldPoly,
    };
  }

  /**
   * Attempts to depenetrate an initially overlapping pose by pushing outward along
   * the combined MTV / depth-gradient normal.
   */
  _depenetrateIfNeeded(profile, startPose, options = {}) {
    let cur = {
      x: Number(startPose.x) || 0,
      z: Number(startPose.z) || 0,
      yaw: wrapAnglePi(Number(startPose.yaw ?? startPose.headingYaw ?? startPose.headingRad) || 0),
    };

    for (let iter = 0; iter < 12; iter += 1) {
      const check = this.evaluatePoseContacts(profile, cur, options);
      if (check.valid) return { pose: cur, valid: true };
      let pushX = 0;
      let pushZ = 0;
      for (const c of check.contacts) {
        const mag = Math.max(0.04, Math.min(1.2, c.penetration + 0.025));
        pushX += c.normal.x * mag;
        pushZ += c.normal.z * mag;
      }
      if (Math.hypot(pushX, pushZ) < 1e-6) break;
      cur = { x: cur.x + pushX, z: cur.z + pushZ, yaw: cur.yaw };
    }

    const finalCheck = this.evaluatePoseContacts(profile, cur, options);
    return { pose: cur, valid: finalCheck.valid };
  }

  /**
   * Continuous sub-stepped 2D convex hull sweep and tangential coastal/pier slide.
   *
   * Guarantees:
   * - If currentPose is valid, the returned pose is 100% guaranteed to have 0 polygon
   *   vertex groundings (every draft point satisfies waterDepth >= draftMeters + 0.25m)
   *   and 0 intersections with any registered OBB/AABB/reef collider.
   * - Oblique impacts decompose linear velocity along the shoreline/pier tangent and
   *   gently align yaw with coastal/pier tangent without snagging or clipping L-corners.
   *
   * @param {object} profile HullProfile from createHullProfile()
   * @param {{ x: number, y?: number, z: number, headingYaw?: number, headingRad?: number, yaw?: number }} currentPose
   * @param {{ vx?: number, vz?: number, speedMps?: number, angularVelocity?: number, deltaYaw?: number }} motion
   * @param {number} dt
   * @param {object} [options]
   */
  sweepAndSlide(profile, currentPose, motion = {}, dt = 0.016, options = {}) {
    const safeDt = clamp(Number(dt) || 0.016, 0.0005, 0.25);
    const startY = Number(currentPose.y ?? this.seaLevelY);
    const rawYaw = wrapAnglePi(
      Number(currentPose.yaw ?? currentPose.headingYaw ?? currentPose.headingRad) || 0
    );

    const depen = this._depenetrateIfNeeded(
      profile,
      { x: currentPose.x, z: currentPose.z, yaw: rawYaw },
      options
    );
    let curX = depen.pose.x;
    let curZ = depen.pose.z;
    let curYaw = depen.pose.yaw;

    let vx;
    let vz;
    if (typeof motion.vx === 'number' && typeof motion.vz === 'number') {
      vx = motion.vx;
      vz = motion.vz;
    } else {
      const spd = Number(motion.speedMps) || 0;
      vx = Math.sin(curYaw) * spd;
      vz = Math.cos(curYaw) * spd;
    }

    let omega =
      typeof motion.angularVelocity === 'number'
        ? motion.angularVelocity
        : typeof motion.deltaYaw === 'number'
          ? motion.deltaYaw / safeDt
          : 0;

    const totalDisp = Math.hypot(vx * safeDt, vz * safeDt);
    const rMax = Math.max(profile.lengthMeters, profile.beamMeters) * 0.5;
    const rotArc = rMax * Math.abs(omega * safeDt);
    const substeps = clamp(
      Math.ceil((totalDisp + rotArc) / this.maxSubstepM),
      1,
      40
    );
    const subDt = safeDt / substeps;

    let collided = false;
    let groundedBlocked = false;
    let slid = false;
    const hitColliderSet = new Set();
    const contactNormals = [];

    for (let step = 0; step < substeps; step += 1) {
      const safeRef = { x: curX, z: curZ };

      // 1. Continuous angular sweep for yaw rotation
      const dYaw = omega * subDt;
      if (Math.abs(dYaw) > 1e-7) {
        const targetYaw = wrapAnglePi(curYaw + dYaw);
        const rotCheck = this.evaluatePoseContacts(
          profile,
          { x: curX, z: curZ, yaw: targetYaw },
          { ...options, safeReferencePose: safeRef }
        );

        if (rotCheck.valid) {
          curYaw = targetYaw;
        } else {
          // Try small fender push-off (up to 0.16m) along contact normal so hull pivots cleanly alongside piers
          const primary = rotCheck.contacts[0];
          let pushedOk = false;
          if (primary && primary.normal) {
            const pushDist = Math.min(0.16, primary.penetration + 0.025);
            const pushedPose = {
              x: curX + primary.normal.x * pushDist,
              z: curZ + primary.normal.z * pushDist,
              yaw: targetYaw,
            };
            if (
              this.evaluatePoseContacts(profile, pushedPose, {
                ...options,
                safeReferencePose: safeRef,
              }).valid
            ) {
              curX = pushedPose.x;
              curZ = pushedPose.z;
              curYaw = targetYaw;
              pushedOk = true;
            }
          }

          if (!pushedOk) {
            // Binary-search maximum safe yaw fraction in [0, 1]
            let lo = 0;
            let hi = 1;
            for (let b = 0; b < 6; b += 1) {
              const mid = 0.5 * (lo + hi);
              const testY = wrapAnglePi(curYaw + dYaw * mid);
              if (
                this.evaluatePoseContacts(
                  profile,
                  { x: curX, z: curZ, yaw: testY },
                  { ...options, safeReferencePose: safeRef }
                ).valid
              ) {
                lo = mid;
              } else {
                hi = mid;
              }
            }
            curYaw = wrapAnglePi(curYaw + dYaw * lo);
            omega *= 0.25;
            collided = true;
            if (rotCheck.grounded) groundedBlocked = true;
            for (const cid of rotCheck.collidedColliderIds) hitColliderSet.add(cid);
          }
        }
      }

      // 2. Continuous linear sweep & multi-plane tangential slide (handles L-shaped bays)
      let remDx = vx * subDt;
      let remDz = vz * subDt;
      let firstPlaneNormal = null;

      for (let slideIter = 0; slideIter < 3; slideIter += 1) {
        const remLen = Math.hypot(remDx, remDz);
        if (remLen < 1e-6) break;

        const fullPose = { x: curX + remDx, z: curZ + remDz, yaw: curYaw };
        const fullCheck = this.evaluatePoseContacts(profile, fullPose, {
          ...options,
          safeReferencePose: { x: curX, z: curZ },
        });

        if (fullCheck.valid) {
          curX = fullPose.x;
          curZ = fullPose.z;
          remDx = 0;
          remDz = 0;
          break;
        }

        collided = true;
        if (fullCheck.grounded) groundedBlocked = true;
        for (const cid of fullCheck.collidedColliderIds) hitColliderSet.add(cid);

        // Binary-search exact Time-of-Impact [lo=safe, hi=hit]
        let lo = 0;
        let hi = 1;
        let hitCheck = fullCheck;
        for (let b = 0; b < 7; b += 1) {
          const mid = 0.5 * (lo + hi);
          const midCheck = this.evaluatePoseContacts(
            profile,
            { x: curX + remDx * mid, z: curZ + remDz * mid, yaw: curYaw },
            { ...options, safeReferencePose: { x: curX, z: curZ } }
          );
          if (midCheck.valid) {
            lo = mid;
          } else {
            hi = mid;
            hitCheck = midCheck;
          }
        }

        // Commit safe travel up to TOI `lo`
        curX += remDx * lo;
        curZ += remDz * lo;

        const leftFrac = 1 - lo;
        remDx *= leftFrac;
        remDz *= leftFrac;

        // Combine contact normals at impact `hi`
        let nx = 0;
        let nz = 0;
        for (const c of hitCheck.contacts) {
          const w = 0.05 + c.penetration;
          nx += c.normal.x * w;
          nz += c.normal.z * w;
        }
        const nLen = Math.hypot(nx, nz);
        if (nLen < 1e-7) {
          remDx = 0;
          remDz = 0;
          vx = 0;
          vz = 0;
          break;
        }
        nx /= nLen;
        nz /= nLen;
        contactNormals.push({ x: nx, z: nz });

        // Project remaining displacement onto tangent plane (+1mm outward bias away from wall)
        const inwardDisp = remDx * nx + remDz * nz;
        if (inwardDisp < 0) {
          const retain = 1 - this.slideFriction;
          remDx = (remDx - inwardDisp * nx) * retain + nx * 0.0015;
          remDz = (remDz - inwardDisp * nz) * retain + nz * 0.0015;
        } else {
          remDx = 0;
          remDz = 0;
        }

        // Decompose velocity along tangent plane
        const inwardVel = vx * nx + vz * nz;
        if (inwardVel < 0) {
          const retain = 1 - this.slideFriction;
          vx = (vx - inwardVel * nx) * retain;
          vz = (vz - inwardVel * nz) * retain;
        }

        // Gentle yaw alignment along tangent when striking obliquely (prevents nose-wedging)
        const tan1X = -nz;
        const tan1Z = nx;
        const fwdX = Math.sin(curYaw);
        const fwdZ = Math.cos(curYaw);
        const fwdDotN = fwdX * nx + fwdZ * nz;
        const fwdDotT = fwdX * tan1X + fwdZ * tan1Z;
        // Only deflect yaw when grazing obliquely (|fwdDotT| > 0.22 and pointing into shore fwdDotN < -0.1)
        if (fwdDotN < -0.1 && Math.abs(fwdDotT) > 0.22) {
          const alignSign = fwdDotT >= 0 ? 1 : -1;
          const desiredTanYaw = Math.atan2(tan1X * alignSign, tan1Z * alignSign);
          const yawDiff = wrapAnglePi(desiredTanYaw - curYaw);
          const gentleStep = clamp(yawDiff * 1.6 * subDt, -0.045, 0.045);
          const alignedYaw = wrapAnglePi(curYaw + gentleStep);
          if (
            this.evaluatePoseContacts(
              profile,
              { x: curX, z: curZ, yaw: alignedYaw },
              { ...options, safeReferencePose: { x: curX, z: curZ } }
            ).valid
          ) {
            curYaw = alignedYaw;
          }
        }

        // Two-plane crease check for L-shaped coves / acute corners:
        if (firstPlaneNormal === null) {
          firstPlaneNormal = { x: nx, z: nz };
        } else {
          const planeDot = firstPlaneNormal.x * nx + firstPlaneNormal.z * nz;
          if (planeDot < 0.96) {
            // In 2D, hitting two non-parallel barriers forms a corner crease; stop cleanly without oscillation.
            const intoFirst = remDx * firstPlaneNormal.x + remDz * firstPlaneNormal.z;
            const intoSecond = remDx * nx + remDz * nz;
            if (intoFirst <= 0.002 || intoSecond <= 0.002) {
              remDx = 0;
              remDz = 0;
              vx = 0;
              vz = 0;
              omega *= 0.2;
              break;
            }
          }
        }

        if (Math.hypot(remDx, remDz) > 1e-4) {
          slid = true;
        }
      }
    }

    const finalSpeed = Math.hypot(vx, vz);
    const fwdDotVel = vx * Math.sin(curYaw) + vz * Math.cos(curYaw);
    const signedSpeedMps = fwdDotVel >= 0 ? finalSpeed : -finalSpeed;

    const draftReport = this.evaluateDraftSamples(profile, {
      x: curX,
      z: curZ,
      yaw: curYaw,
    });

    return {
      pose: {
        x: curX,
        y: startY,
        z: curZ,
        yaw: curYaw,
        headingYaw: curYaw,
        headingRad: curYaw,
      },
      velocity: {
        vx,
        vz,
        speedMps: signedSpeedMps,
        planarSpeedMps: finalSpeed,
        angularVelocity: omega,
      },
      collided,
      groundedBlocked,
      slid,
      colliderIds: Array.from(hitColliderSet),
      contactNormals,
      substeps,
      draftReport,
    };
  }

  /**
   * Computes and validates harbor berthing pose via
   * W_ship_docked = W_pierDockSocket * inverse(L_shipDockSocket),
   * checking hull-vs-pier OBB clearance, >= 9-point water depth, and disembarkation space.
   */
  solveHarborDocking(profile, harborSpec, options = {}) {
    const side = options.shipSide === 'starboard' ? 'starboard' : 'port';
    const pierInfo = createHarborPierColliderAndDockSocket(harborSpec, {
      seaLevelY: this.seaLevelY,
    });
    const shipDockLocal = profile.dockSocketsLocal[side];
    const solved = solveDockingTransform(pierInfo.pierDockSocketWorld, shipDockLocal);

    const contactCheck = this.evaluatePoseContacts(profile, solved.pose, {
      exactZeroMargin: true,
      extraColliders: [pierInfo.pierCollider],
    });
    const draftReport = this.evaluateDraftSamples(profile, solved.pose, 0);

    // Verify disembark point on pier deck is outside ship hull polygon (unobstructed actor exit)
    const disembarkClearOfHull = !pointInConvexPolygon2D(
      { x: pierInfo.disembarkPointWorld.x, z: pierInfo.disembarkPointWorld.z },
      contactCheck.hullWorldPoly,
      0.25
    );

    const deckSpansWorld = computeWorldDeckSurfaceSpans(profile, solved.shipWorldMatrix, {
      includeGangplank: true,
      pierDeckWorldY: pierInfo.disembarkPointWorld.y,
    });

    const ok = contactCheck.valid && draftReport.ok && disembarkClearOfHull;
    return {
      ok,
      reason: ok
        ? null
        : !draftReport.ok
          ? 'insufficient_berth_water_depth'
          : !contactCheck.valid
            ? 'berth_hull_clearance_blocked'
            : 'disembark_capsule_blocked',
      harborId: pierInfo.harborId,
      shipSide: side,
      shipWorldMatrix: solved.shipWorldMatrix,
      pose: solved.pose,
      pierDockSocketWorld: pierInfo.pierDockSocketWorld,
      shipDockSocketLocal: shipDockLocal,
      pierCollider: pierInfo.pierCollider,
      disembarkPointWorld: pierInfo.disembarkPointWorld,
      deckSpansWorld,
      draftReport,
    };
  }
}

export function createHullCollisionSolver(options = {}) {
  return new HullCollisionSolver(options);
}
