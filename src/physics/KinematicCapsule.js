/**
 * @file src/physics/KinematicCapsule.js
 * WP-03-03 Continuous Kinematic Capsule Sweep-and-Slide, Step-Up, Headroom & Slope Solver.
 *
 * Canonical humanoid defaults (src/contracts/Spatial.d.ts & Audit 2.1.4 / 2.2.4):
 * - radius      : 0.30 m
 * - height      : 1.75 m (feet bottom-center at local pivotY = 0)
 * - skinWidth   : 0.015 m
 * - maxStepUp   : 0.30 m
 * - maxSnapDown : 0.35 m
 * - maxSlopeDeg : 42 deg (minGroundNormalY = cos(42 deg) ~= 0.743145)
 *
 * Solver guarantees:
 * 1. Automatic micro-substep subdivision whenever |delta| > radius * 0.5 (e.g. 12 m/s at
 *    30 FPS = 0.40 m/frame -> 3 substeps of 0.133 m), paired with analytical Conservative
 *    Advancement TOI sweeps so thin walls (0.12 m) and rotated 45-deg OBB walls experience
 *    ZERO tunneling.
 * 2. Up to 4 TOI Sweep-and-Slide iterations per substep with dual-plane crease projection
 *    and tri-plane corner stop (zero oscillation or deadlock in L-corners / acute corners).
 * 3. Three-stage Step-Up (Up -> Forward -> Down + >= 1.75 m Headroom Check + <= 42 deg
 *    Landing Slope Check): climbs <= 0.30 m steps smoothly while blocking > 0.30 m ledges
 *    and low-headroom (< 1.75 m) lintels.
 * 4. Steep-slope blocking: surfaces tilted > 42 deg block upward climbing and deflect
 *    downhill under gravity.
 */

import { SpatialDomainId } from './SpatialWorld.js';

export const DEFAULT_CAPSULE_CONFIG = Object.freeze({
  radius: 0.30,
  height: 1.75,
  skinWidth: 0.015,
  skin: 0.015,
  maxStepUp: 0.30,
  maxSnapDown: 0.35,
  maxSlopeDeg: 42,
  maxSlideIterations: 4,
  substepRadiusRatio: 0.5,
  maxSubsteps: 64,
});

export function normalizeCapsuleConfig(raw = {}) {
  const radius = Math.max(0.05, Number(raw.radius ?? DEFAULT_CAPSULE_CONFIG.radius));
  const height = Math.max(radius * 2, Number(raw.height ?? DEFAULT_CAPSULE_CONFIG.height));
  const skinWidth = Math.max(
    0.001,
    Number(raw.skinWidth ?? raw.skin ?? DEFAULT_CAPSULE_CONFIG.skinWidth)
  );
  const maxStepUp = Math.max(0, Number(raw.maxStepUp ?? DEFAULT_CAPSULE_CONFIG.maxStepUp));
  const maxSnapDown = Math.max(0, Number(raw.maxSnapDown ?? DEFAULT_CAPSULE_CONFIG.maxSnapDown));
  const maxSlopeDeg = Math.min(
    89,
    Math.max(1, Number(raw.maxSlopeDeg ?? DEFAULT_CAPSULE_CONFIG.maxSlopeDeg))
  );
  const minGroundNormalY =
    typeof raw.minGroundNormalY === 'number' && Number.isFinite(raw.minGroundNormalY)
      ? raw.minGroundNormalY
      : Math.cos((maxSlopeDeg * Math.PI) / 180);
  const maxSlideIterations = Math.max(
    1,
    Math.min(8, Number.parseInt(raw.maxSlideIterations ?? DEFAULT_CAPSULE_CONFIG.maxSlideIterations, 10) || 4)
  );
  const substepRadiusRatio = Math.max(
    0.1,
    Math.min(1.0, Number(raw.substepRadiusRatio ?? DEFAULT_CAPSULE_CONFIG.substepRadiusRatio))
  );
  const maxSubsteps = Math.max(
    1,
    Number.parseInt(raw.maxSubsteps ?? DEFAULT_CAPSULE_CONFIG.maxSubsteps, 10) || 64
  );

  return {
    radius,
    height,
    skinWidth,
    skin: skinWidth,
    maxStepUp,
    maxSnapDown,
    maxSlopeDeg,
    minGroundNormalY,
    maxSlideIterations,
    substepRadiusRatio,
    maxSubsteps,
  };
}

function dot3(ax, ay, az, bx, by, bz) {
  return ax * bx + ay * by + az * bz;
}

export class KinematicCapsule {
  /**
   * @param {Partial<typeof DEFAULT_CAPSULE_CONFIG>} [config]
   */
  constructor(config = {}) {
    this.config = normalizeCapsuleConfig(config);

    // Pre-allocated hot-path scratch buffers (zero per-frame clone allocations)
    this._scratchPos = { x: 0, y: 0, z: 0 };
    this._scratchRem = { x: 0, y: 0, z: 0 };
    this._scratchCapsuleSpec = {
      radius: this.config.radius,
      height: this.config.height,
      skin: this.config.skinWidth,
    };
    this._scratchPlanes = [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
    ];
  }

  /**
   * Bounded initial de-penetration pass (Audit 2.2.4 Step 7) when starting embedded.
   */
  resolveDepenetration(pos, world, filterOptions = {}, cfg = this.config) {
    if (!world || typeof world.checkCapsuleOverlap !== 'function') {
      return false;
    }
    let adjusted = false;
    const testCap = {
      radius: Math.max(0.02, cfg.radius - cfg.skinWidth * 0.25),
      height: cfg.height,
      skin: cfg.skinWidth,
    };

    for (let pass = 0; pass < 4; pass++) {
      const res = world.checkCapsuleOverlap(pos, testCap, {
        ...filterOptions,
        bottomClearanceOffset: 0.02,
      });
      if (!res.overlapping || res.hits.length === 0) break;

      // Push out along deepest penetration normal
      let deepest = res.hits[0];
      for (let i = 1; i < res.hits.length; i++) {
        if (res.hits[i].depth > deepest.depth) {
          deepest = res.hits[i];
        }
      }
      if (deepest.depth <= cfg.skinWidth * 0.25) break;

      const push = deepest.depth + cfg.skinWidth * 0.35;
      // Only push horizontally against walls/pillars so we do not pop through floors/ceilings
      if (Math.abs(deepest.normal.y) < cfg.minGroundNormalY) {
        const hLen = Math.hypot(deepest.normal.x, deepest.normal.z);
        if (hLen > 1e-6) {
          pos.x += (deepest.normal.x / hLen) * push;
          pos.z += (deepest.normal.z / hLen) * push;
          adjusted = true;
          continue;
        }
      }
      pos.x += deepest.normal.x * push;
      pos.y += deepest.normal.y * push;
      pos.z += deepest.normal.z * push;
      adjusted = true;
    }

    return adjusted;
  }

  /**
   * Verify full standing headroom (>= cfg.height) at candidate feet position.
   */
  hasStandingHeadroom(feetPos, world, filterOptions = {}, cfg = this.config) {
    if (!world) return true;

    if (typeof world.checkCapsuleOverlap === 'function') {
      const overlap = world.checkCapsuleOverlap(
        feetPos,
        {
          radius: Math.max(0.05, cfg.radius - cfg.skinWidth * 0.6),
          height: cfg.height,
          skin: cfg.skinWidth,
        },
        {
          ...filterOptions,
          bottomClearanceOffset: 0.03,
        }
      );
      if (overlap.overlapping) {
        return false;
      }
    }

    // Vertical upward center raycast check for thin ceiling slabs
    if (typeof world.raycast === 'function') {
      const origin = { x: feetPos.x, y: feetPos.y + 0.05, z: feetPos.z };
      const ceilHit = world.raycast(
        origin,
        { x: 0, y: 1, z: 0 },
        cfg.height - 0.055,
        filterOptions
      );
      if (ceilHit && ceilHit.distance < cfg.height - 0.055) {
        return false;
      }
    }

    return true;
  }

  /**
   * Three-stage step-up solver: Up -> Forward -> Down + Headroom (>= height) + Slope (<= maxSlopeDeg).
   */
  _tryStepUp(pos, rem, hit, world, filterOptions, cfg, currentFloorId, domainId) {
    if (cfg.maxStepUp <= 1e-4) return null;

    const horizLen = Math.hypot(rem.x, rem.z);
    if (horizLen <= 1e-6) return null;

    // Do not attempt step-up against ceilings or already-walkable gentle slopes
    if (hit.normal.y >= cfg.minGroundNormalY || hit.normal.y < -0.35) {
      return null;
    }

    const capSpec = {
      radius: cfg.radius,
      height: cfg.height,
      skin: cfg.skinWidth,
    };

    // Stage 1: Upward sweep to verify overhead room to lift up to maxStepUp
    const maxLift = cfg.maxStepUp + cfg.skinWidth * 1.5;
    const upHit = world.sweepCapsule(pos, capSpec, { x: 0, y: maxLift, z: 0 }, filterOptions);
    const availUp = upHit
      ? Math.max(0, upHit.toi * maxLift - cfg.skinWidth)
      : cfg.maxStepUp + cfg.skinWidth * 0.5;

    if (availUp <= 1e-3) {
      return null;
    }

    const ux = rem.x / horizLen;
    const uz = rem.z / horizLen;
    const upPos = { x: pos.x, y: pos.y + availUp, z: pos.z };

    // Stage 2A: Ledge clearance probe at lifted height to immediately reject tall walls (> maxStepUp)
    const minLedgeProbe = Math.max(horizLen, Math.min(cfg.radius * 0.55, 0.10));
    const probeHit = world.sweepCapsule(
      upPos,
      capSpec,
      { x: ux * minLedgeProbe, y: 0, z: uz * minLedgeProbe },
      filterOptions
    );
    const lowFootCap = {
      radius: cfg.radius,
      height: Math.max(cfg.radius * 2 + 0.02, 0.62),
      skin: cfg.skinWidth,
    };

    if (probeHit) {
      const probeAdvance = probeHit.startedPenetrating ? 0 : probeHit.toi * minLedgeProbe;
      if (probeAdvance <= cfg.skinWidth * 1.8) {
        // Distinguish tall wall (> maxStepUp) vs low-headroom beam (< 1.75m) overhanging a climbable step
        const footProbeHit = world.sweepCapsule(
          upPos,
          lowFootCap,
          { x: ux * minLedgeProbe, y: 0, z: uz * minLedgeProbe },
          filterOptions
        );
        const footAdvance = footProbeHit
          ? footProbeHit.startedPenetrating
            ? 0
            : footProbeHit.toi * minLedgeProbe
          : minLedgeProbe;
        if (footAdvance > cfg.skinWidth * 2.2) {
          return { blockedByHeadroom: true };
        }
        return null;
      }
    }

    // Stage 2B: Actual horizontal sweep for this substep's remaining displacement
    const horizDelta = { x: rem.x, y: 0, z: rem.z };
    const fwdHit = world.sweepCapsule(upPos, capSpec, horizDelta, filterOptions);
    let fwdSafeT = 1;
    if (fwdHit) {
      const fwdApproach = Math.max(
        horizLen * 0.15,
        -(horizDelta.x * fwdHit.normal.x + horizDelta.z * fwdHit.normal.z)
      );
      const skinT = cfg.skinWidth / fwdApproach;
      fwdSafeT = fwdHit.startedPenetrating ? 0 : Math.max(0, fwdHit.toi - skinT);
      if (fwdSafeT * horizLen <= 1e-4) {
        return null;
      }
    }

    const fwdPos = {
      x: upPos.x + horizDelta.x * fwdSafeT,
      y: upPos.y,
      z: upPos.z + horizDelta.z * fwdSafeT,
    };

    // Stage 3: Downward landing & tread surface evaluation
    // Probe just onto the step tread past the capsule front edge so low-displacement high-FPS
    // steps (e.g. 0.5 m/s @ 120 FPS = 4.17 mm/frame) measure the true flat tread elevation & normal
    // rather than the curved side of the lower hemisphere.
    const treadProbeDist = cfg.radius + Math.max(horizLen * fwdSafeT, cfg.skinWidth * 2.2);
    const treadX = pos.x + ux * treadProbeDist;
    const treadZ = pos.z + uz * treadProbeDist;

    let landY = null;
    let landNormal = { x: 0, y: 1, z: 0 };
    let landFloorId = currentFloorId;
    let landSpanId = 0;

    if (typeof world.querySupport === 'function') {
      const sup = world.querySupport({
        x: treadX,
        z: treadZ,
        feetY: pos.y + availUp,
        radius: cfg.radius,
        height: cfg.height,
        currentFloorId,
        domainId,
        maxStepUp: cfg.skinWidth * 2,
        maxSnapDown: availUp + cfg.skinWidth,
        minGroundNormalY: cfg.minGroundNormalY,
        locomotion: 'walk',
      });
      if (sup && sup.surfaceY > pos.y + 1e-3 && sup.surfaceY <= pos.y + cfg.maxStepUp + 1e-3) {
        landY = sup.surfaceY;
        landNormal = sup.normal;
        landFloorId = sup.floorId;
        landSpanId = sup.spanId;
      } else if (!sup) {
        const crouchSup = world.querySupport({
          x: treadX,
          z: treadZ,
          feetY: pos.y + availUp,
          radius: cfg.radius,
          height: lowFootCap.height,
          currentFloorId,
          domainId,
          maxStepUp: cfg.skinWidth * 2,
          maxSnapDown: availUp + cfg.skinWidth,
          minGroundNormalY: cfg.minGroundNormalY,
          locomotion: 'walk',
        });
        if (
          crouchSup &&
          crouchSup.surfaceY > pos.y + 1e-3 &&
          crouchSup.surfaceY <= pos.y + cfg.maxStepUp + 1e-3
        ) {
          return { blockedByHeadroom: true };
        }
      }
    }

    if (landY === null) {
      // Fallback downward sweep from tread point if world has no querySupport
      const downSpan = availUp + cfg.skinWidth;
      const downHit = world.sweepCapsule(
        { x: treadX, y: pos.y + availUp, z: treadZ },
        capSpec,
        { x: 0, y: -downSpan, z: 0 },
        filterOptions
      );
      if (downHit && !downHit.startedPenetrating) {
        const candidateY = pos.y + availUp - downHit.toi * downSpan;
        if (
          candidateY > pos.y + 1e-3 &&
          candidateY <= pos.y + cfg.maxStepUp + 1e-3 &&
          downHit.normal.y >= cfg.minGroundNormalY
        ) {
          landY = candidateY;
          landNormal = downHit.normal;
          landFloorId = Number.isInteger(downHit.floorId) ? downHit.floorId : currentFloorId;
        }
      }
    }

    if (landY === null) {
      return null;
    }

    // Reject if landing surface slope exceeds maxSlopeDeg
    if (landNormal.y < cfg.minGroundNormalY) {
      return null;
    }

    const landedPos = { x: fwdPos.x, y: landY, z: fwdPos.z };
    const treadStandPos = { x: treadX, y: landY, z: treadZ };

    // Stage 3B: Strict standing headroom verification (>= height = 1.75m) at both threshold & tread
    if (
      !this.hasStandingHeadroom(landedPos, world, filterOptions, cfg) ||
      !this.hasStandingHeadroom(treadStandPos, world, filterOptions, cfg)
    ) {
      return { blockedByHeadroom: true };
    }

    return {
      blockedByHeadroom: false,
      position: landedPos,
      remaining: {
        x: horizDelta.x * (1 - fwdSafeT),
        y: 0,
        z: horizDelta.z * (1 - fwdSafeT),
      },
      stepHeight: landY - pos.y,
      floorId: landFloorId,
      spanId: landSpanId,
      groundNormal: landNormal,
    };
  }

  /**
   * Execute a single micro-substep (`|subDelta| <= radius * 0.5`) with up to 4 TOI
   * Sweep-and-Slide iterations, crease handling, 3-stage step-up, and steep-slope blocking.
   */
  _moveSubstep(pos, subDelta, world, options, cfg, telemetry) {
    const capSpec = this._scratchCapsuleSpec;
    capSpec.radius = cfg.radius;
    capSpec.height = cfg.height;
    capSpec.skin = cfg.skinWidth;

    const rem = this._scratchRem;
    rem.x = subDelta.x;
    rem.y = subDelta.y;
    rem.z = subDelta.z;

    const filterOptions = options.filterOptions || {
      domainId: options.domainId,
      layerMask: options.layerMask,
      ignoreOwnerId: options.ignoreOwnerId,
      ignoreColliderIds: options.ignoreColliderIds,
    };
    const allowStepUp = options.allowStepUp !== false;
    const lockHorizontalSlide = Boolean(options.groundedHorizontal && Math.abs(subDelta.y) < 1e-6);

    this.resolveDepenetration(pos, world, filterOptions, cfg);

    let planeCount = 0;
    const planes = this._scratchPlanes;

    for (let iter = 0; iter < cfg.maxSlideIterations; iter++) {
      const remLenSq = rem.x * rem.x + rem.y * rem.y + rem.z * rem.z;
      if (remLenSq < 1e-12) break;

      telemetry.sweepIterations += 1;
      const hit = world.sweepCapsule(pos, capSpec, rem, filterOptions);
      if (!hit) {
        pos.x += rem.x;
        pos.y += rem.y;
        pos.z += rem.z;
        rem.x = 0;
        rem.y = 0;
        rem.z = 0;
        break;
      }

      const remLen = Math.sqrt(remLenSq);
      const approach = Math.max(
        remLen * 0.15,
        -(rem.x * hit.normal.x + rem.y * hit.normal.y + rem.z * hit.normal.z)
      );
      const skinT = remLen > 1e-7 ? cfg.skinWidth / approach : 0;
      const safeT = hit.startedPenetrating ? 0 : Math.max(0, hit.toi - skinT);

      pos.x += rem.x * safeT;
      pos.y += rem.y * safeT;
      pos.z += rem.z * safeT;

      const leftScale = 1 - safeT;
      rem.x *= leftScale;
      rem.y *= leftScale;
      rem.z *= leftScale;

      telemetry.collided = true;
      telemetry.contacts.push({
        colliderId: hit.colliderId,
        ownerId: hit.ownerId,
        floorId: hit.floorId,
        toi: hit.toi,
        point: hit.point,
        normal: hit.normal,
      });

      // Attempt 3-stage Step-Up over low steps / curbs (<= maxStepUp = 0.30m)
      if (allowStepUp) {
        const stepRes = this._tryStepUp(
          pos,
          rem,
          hit,
          world,
          filterOptions,
          cfg,
          telemetry.floorId,
          options.domainId ?? SpatialDomainId.OVERWORLD
        );
        if (stepRes) {
          if (stepRes.blockedByHeadroom) {
            telemetry.blockedByHeadroom = true;
          } else {
            pos.x = stepRes.position.x;
            pos.y = stepRes.position.y;
            pos.z = stepRes.position.z;
            rem.x = stepRes.remaining.x;
            rem.y = stepRes.remaining.y;
            rem.z = stepRes.remaining.z;
            telemetry.steppedUp = true;
            telemetry.totalStepUpM += stepRes.stepHeight;
            telemetry.floorId = stepRes.floorId;
            telemetry.supportSpanId = stepRes.spanId;
            telemetry.groundNormal = stepRes.groundNormal;
            planeCount = 0;
            continue;
          }
        }
      }

      // Resolve slide plane normal (with > 42 deg steep-slope upward climb prohibition)
      let nx = hit.normal.x;
      let ny = hit.normal.y;
      let nz = hit.normal.z;

      const isSteepNonWalkableSlope = ny > 0.02 && ny < cfg.minGroundNormalY;
      if (isSteepNonWalkableSlope) {
        telemetry.blockedBySteepSlope = true;
        telemetry.steepSlopeNormal = { x: nx, y: ny, z: nz };
        if (rem.y >= -1e-5) {
          // Block climbing UP steep slope by projecting normal onto horizontal wall contour
          const hLen = Math.hypot(nx, nz);
          if (hLen > 1e-6) {
            nx /= hLen;
            ny = 0;
            nz /= hLen;
          }
        }
      } else if (lockHorizontalSlide && Math.abs(ny) < 0.25) {
        // Keep horizontal wall slide strictly horizontal so vertical drift does not accumulate
        const hLen = Math.hypot(nx, nz);
        if (hLen > 1e-6) {
          nx /= hLen;
          ny = 0;
          nz /= hLen;
        }
      }

      // Deduplicate nearly-identical plane normals
      let duplicatePlane = false;
      for (let p = 0; p < planeCount; p++) {
        if (dot3(planes[p].x, planes[p].y, planes[p].z, nx, ny, nz) > 0.995) {
          duplicatePlane = true;
          break;
        }
      }
      if (!duplicatePlane && planeCount < 4) {
        planes[planeCount].x = nx;
        planes[planeCount].y = ny;
        planes[planeCount].z = nz;
        planeCount += 1;
      }

      if (planeCount === 1) {
        const inward = dot3(rem.x, rem.y, rem.z, nx, ny, nz);
        if (inward < 0) {
          rem.x -= inward * nx;
          rem.y -= inward * ny;
          rem.z -= inward * nz;
        }
        telemetry.slid = true;
      } else if (planeCount === 2) {
        const p0 = planes[0];
        const p1 = planes[1];

        // Evaluate KKT active-set cone test against original substep intent subDelta:
        // If projecting subDelta onto p0 still violates p1 AND projecting subDelta onto p1 still violates p0,
        // both planes are simultaneously active (covers BOTH acute <90 deg and obtuse >90 deg V-corners!).
        const d0In0 = Math.min(0, dot3(subDelta.x, subDelta.y, subDelta.z, p0.x, p0.y, p0.z));
        const proj0X = subDelta.x - d0In0 * p0.x;
        const proj0Y = subDelta.y - d0In0 * p0.y;
        const proj0Z = subDelta.z - d0In0 * p0.z;

        const d0In1 = Math.min(0, dot3(subDelta.x, subDelta.y, subDelta.z, p1.x, p1.y, p1.z));
        const proj1X = subDelta.x - d0In1 * p1.x;
        const proj1Y = subDelta.y - d0In1 * p1.y;
        const proj1Z = subDelta.z - d0In1 * p1.z;

        let cx = rem.x;
        let cy = rem.y;
        let cz = rem.z;
        const in1 = dot3(cx, cy, cz, p1.x, p1.y, p1.z);
        if (in1 < 0) {
          cx -= in1 * p1.x;
          cy -= in1 * p1.y;
          cz -= in1 * p1.z;
        }

        const bothActive =
          dot3(proj0X, proj0Y, proj0Z, p1.x, p1.y, p1.z) < -1e-6 &&
          dot3(proj1X, proj1Y, proj1Z, p0.x, p0.y, p0.z) < -1e-6;

        if (bothActive || dot3(cx, cy, cz, p0.x, p0.y, p0.z) < -1e-6) {
          const crX = p0.y * p1.z - p0.z * p1.y;
          const crY = p0.z * p1.x - p0.x * p1.z;
          const crZ = p0.x * p1.y - p0.y * p1.x;
          const crLen = Math.hypot(crX, crY, crZ);
          if (crLen < 1e-6) {
            rem.x = 0;
            rem.y = 0;
            rem.z = 0;
            telemetry.creaseStopped = true;
            break;
          }
          const dx = crX / crLen;
          const dy = crY / crLen;
          const dz = crZ / crLen;
          const along = dot3(rem.x, rem.y, rem.z, dx, dy, dz);
          rem.x = dx * along;
          rem.y = dy * along;
          rem.z = dz * along;
          telemetry.creaseConstrained = true;
        } else {
          rem.x = cx;
          rem.y = cy;
          rem.z = cz;
          telemetry.slid = true;
        }

        // Prevent backward bounce reversal against original desired movement direction
        if (dot3(rem.x, rem.y, rem.z, subDelta.x, subDelta.y, subDelta.z) <= 1e-9) {
          rem.x = 0;
          rem.y = 0;
          rem.z = 0;
          telemetry.creaseStopped = true;
          break;
        }
      } else {
        // 3 non-coplanar blocking planes -> dead-end corner, stop cleanly with zero jitter
        rem.x = 0;
        rem.y = 0;
        rem.z = 0;
        telemetry.creaseStopped = true;
        break;
      }
    }
  }

  /**
   * Move a kinematic character capsule from `startPosition` (feet bottom-center, pivotY = 0)
   * by `delta` through `spatialWorld`.
   *
   * Automatically subdivides when |delta| > radius * 0.5 and invokes optional
   * `options.onSubstepCompleted(pos, telemetry)` after each substep so CharacterGrounding
   * maintains identical step/slope attachment across 30 / 60 / 120 FPS.
   *
   * @param {{ x: number, y: number, z: number }} startPosition
   * @param {{ x: number, y: number, z: number }} delta
   * @param {import('./SpatialWorld.js').SpatialWorld} spatialWorld
   * @param {{
   *   config?: Partial<typeof DEFAULT_CAPSULE_CONFIG>,
   *   domainId?: number,
   *   currentFloorId?: number,
   *   layerMask?: number,
   *   ignoreOwnerId?: string | number | null,
   *   ignoreColliderIds?: Set<string> | null,
   *   allowStepUp?: boolean,
   *   groundedHorizontal?: boolean,
   *   onSubstepCompleted?: ((pos: { x: number, y: number, z: number }, telemetry: object) => void) | null,
   * }} [options]
   */
  move(startPosition, delta, spatialWorld, options = {}) {
    const cfg = options.config ? normalizeCapsuleConfig({ ...this.config, ...options.config }) : this.config;
    const pos = this._scratchPos;
    pos.x = Number(startPosition.x) || 0;
    pos.y = Number(startPosition.y) || 0;
    pos.z = Number(startPosition.z) || 0;

    const dx = Number(delta?.x) || 0;
    const dy = Number(delta?.y) || 0;
    const dz = Number(delta?.z) || 0;
    const totalDist = Math.hypot(dx, dy, dz);

    const maxSubDist = Math.max(0.02, cfg.radius * cfg.substepRadiusRatio);
    const substepCount =
      totalDist > maxSubDist
        ? Math.min(cfg.maxSubsteps, Math.ceil(totalDist / maxSubDist))
        : 1;

    const invSub = 1 / substepCount;
    const subDelta = { x: dx * invSub, y: dy * invSub, z: dz * invSub };

    const telemetry = {
      substeps: substepCount,
      sweepIterations: 0,
      collided: false,
      slid: false,
      steppedUp: false,
      totalStepUpM: 0,
      blockedByHeadroom: false,
      blockedBySteepSlope: false,
      steepSlopeNormal: null,
      creaseConstrained: false,
      creaseStopped: false,
      floorId: Number.isInteger(options.currentFloorId) ? options.currentFloorId : 0,
      supportSpanId: null,
      groundNormal: null,
      contacts: [],
    };

    if (!spatialWorld || totalDist < 1e-12) {
      if (typeof options.onSubstepCompleted === 'function') {
        options.onSubstepCompleted(pos, telemetry);
      }
      return {
        position: { x: pos.x, y: pos.y, z: pos.z },
        displacement: {
          x: pos.x - startPosition.x,
          y: pos.y - startPosition.y,
          z: pos.z - startPosition.z,
        },
        ...telemetry,
      };
    }

    for (let s = 0; s < substepCount; s++) {
      this._moveSubstep(pos, subDelta, spatialWorld, options, cfg, telemetry);
      if (typeof options.onSubstepCompleted === 'function') {
        options.onSubstepCompleted(pos, telemetry);
      }
    }

    // Apply gravitational tangential downhill slide when resting on an unwalkable steep slope (> 42 deg)
    if (
      telemetry.blockedBySteepSlope &&
      telemetry.steepSlopeNormal &&
      options.applySteepSlopeGravitySlide &&
      typeof options.dtSec === 'number' &&
      options.dtSec > 0
    ) {
      const sn = telemetry.steepSlopeNormal;
      const g = Number(options.gravity ?? 24.0);
      // Downward tangent along slope: g_vec - (g_vec . n) * n, where g_vec = (0, -g, 0)
      const gDotN = -g * sn.y;
      const slideAccX = -gDotN * sn.x;
      const slideAccY = -g - gDotN * sn.y;
      const slideAccZ = -gDotN * sn.z;
      const slideScale = 0.5 * options.dtSec * options.dtSec;
      const downSlide = {
        x: slideAccX * slideScale,
        y: slideAccY * slideScale,
        z: slideAccZ * slideScale,
      };
      this._moveSubstep(
        pos,
        downSlide,
        spatialWorld,
        { ...options, allowStepUp: false, groundedHorizontal: false },
        cfg,
        telemetry
      );
      telemetry.slidDownSteepSlope = true;
    }

    return {
      position: { x: pos.x, y: pos.y, z: pos.z },
      displacement: {
        x: pos.x - startPosition.x,
        y: pos.y - startPosition.y,
        z: pos.z - startPosition.z,
      },
      ...telemetry,
    };
  }
}

export default KinematicCapsule;
