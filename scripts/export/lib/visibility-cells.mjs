/**
 * @file scripts/export/lib/visibility-cells.mjs
 * PVS visibility-cell partitioning, 3D slab-method occlusion checks, and
 * V1..V7 view-cone visibility verification (Blueprint §3.5 Seat 408B).
 */

export const HLOD_RINGS = Object.freeze([
  { ring: 0, maxDistanceM: 60, label: 'near_lod0' },
  { ring: 1, maxDistanceM: 180, label: 'mid_block' },
  { ring: 2, maxDistanceM: 600, label: 'district_cluster' },
  { ring: 3, maxDistanceM: 2500, label: 'skyline_proxy' },
]);

/**
 * Computes a 3D AABB `{ min: [x,y,z], max: [x,y,z] }` for a landmark or part.
 */
export function landmarkBounds(item) {
  const cx = Number(item?.centerCoordM?.x ?? item?.position?.[0] ?? 0);
  const by = Number(item?.centerCoordM?.y ?? item?.position?.[1] ?? 0);
  const cz = Number(item?.centerCoordM?.z ?? item?.position?.[2] ?? 0);
  const w = Number(item?.envelopeM?.w ?? item?.size?.[0] ?? 8);
  const h = Number(item?.envelopeM?.h ?? item?.size?.[1] ?? 8);
  const d = Number(item?.envelopeM?.d ?? item?.size?.[2] ?? 8);
  return {
    min: [cx - w * 0.5, by, cz - d * 0.5],
    max: [cx + w * 0.5, by + h, cz + d * 0.5],
  };
}

/**
 * 3D segment-vs-AABB intersection test (slab method) for occlusion checks.
 * Returns `true` if segment `origin -> target` strictly intersects the box
 * interior (`t` in `(0.001, 0.999)`).
 */
export function segmentIntersectsAabb(origin, target, box) {
  let tMin = 0.001;
  let tMax = 0.999;
  for (let i = 0; i < 3; i += 1) {
    const dir = target[i] - origin[i];
    if (Math.abs(dir) < 1e-9) {
      if (origin[i] < box.min[i] || origin[i] > box.max[i]) {
        return false;
      }
    } else {
      let t1 = (box.min[i] - origin[i]) / dir;
      let t2 = (box.max[i] - origin[i]) / dir;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return false;
    }
  }
  return true;
}

/**
 * Returns the first occluder ID blocking the line of sight from `camPos` to
 * `targetPos`, or `null` when unobstructed.
 */
export function findLineOfSightOccluder(camPos, targetPos, occluders, ignoreIds = new Set()) {
  for (const occ of occluders) {
    if (ignoreIds.has(occ.id)) continue;
    const box = occ.bounds || landmarkBounds(occ);
    if (segmentIntersectsAabb(camPos, targetPos, box)) {
      return occ.id;
    }
  }
  return null;
}

/**
 * Partitions city districts into deterministic PVS visibility cells anchored
 * to district bounds, landmark occluders, and V1..V7 view cones.
 */
export function buildVisibilityCells(districts = [], landmarks = [], viewCones = []) {
  const landmarkById = new Map();
  for (const lm of landmarks) {
    landmarkById.set(lm.id, lm);
  }

  const cells = [];
  for (const dist of districts) {
    const zoneId = String(dist.zoneId || dist.id || 'Zone_Unknown');
    const b = dist.boundsM || { xMin: -100, xMax: 100, zMin: 0, zMax: 200 };
    const elev = Array.isArray(dist.elevationBandM) ? dist.elevationBandM : [0, 20];
    const centerM = [
      Number(((b.xMin + b.xMax) * 0.5).toFixed(2)),
      Number(((elev[0] + elev[1]) * 0.5).toFixed(2)),
      Number(((b.zMin + b.zMax) * 0.5).toFixed(2)),
    ];

    const zoneLandmarks = landmarks.filter((lm) => lm.zoneId === zoneId);
    const occluderIds = zoneLandmarks
      .filter((lm) => Number(lm?.envelopeM?.h ?? 0) >= 20)
      .map((lm) => lm.id)
      .sort();

    const cellId = `pvs_${zoneId.toLowerCase().replace(/\s+/g, '_')}`;
    cells.push({
      cellId,
      zoneId,
      boundsM: {
        xMin: b.xMin,
        xMax: b.xMax,
        yMin: elev[0],
        yMax: elev[1],
        zMin: b.zMin,
        zMax: b.zMax,
      },
      centerM,
      occluderIds,
      localLandmarkIds: zoneLandmarks.map((lm) => lm.id).sort(),
      visibleCellIds: [],
      visibleLandmarkIds: [],
      viewConeIds: [],
    });
  }

  // Build PVS cell-to-cell and cell-to-landmark visibility lists within 2500m skyline horizon.
  const maxHorizonM = HLOD_RINGS[HLOD_RINGS.length - 1].maxDistanceM;
  for (const cell of cells) {
    const visCells = [];
    for (const other of cells) {
      const dx = other.centerM[0] - cell.centerM[0];
      const dz = other.centerM[2] - cell.centerM[2];
      const dist = Math.hypot(dx, dz);
      if (dist <= maxHorizonM) {
        visCells.push(other.cellId);
      }
    }
    cell.visibleCellIds = visCells.sort();

    const visLms = [];
    for (const lm of landmarks) {
      const cx = Number(lm?.centerCoordM?.x ?? 0);
      const cz = Number(lm?.centerCoordM?.z ?? 0);
      const dist = Math.hypot(cx - cell.centerM[0], cz - cell.centerM[2]);
      if (dist <= maxHorizonM) {
        visLms.push(lm.id);
      }
    }
    cell.visibleLandmarkIds = visLms.sort();

    cell.viewConeIds = viewCones
      .filter((vc) => {
        const target = landmarkById.get(vc.targetLandmarkId);
        return target && target.zoneId === cell.zoneId;
      })
      .map((vc) => vc.id)
      .sort();
  }

  return cells;
}

/**
 * Verifies line-of-sight from each independent view cone (`V1..V7`) to the
 * crown/upper facade of its target landmark (`L01..L20`).
 */
export function verifyViewConeVisibility(viewCones = [], landmarks = [], extraOccluders = []) {
  const landmarkById = new Map();
  for (const lm of landmarks) {
    landmarkById.set(lm.id, lm);
  }
  const allOccluders = [...landmarks, ...extraOccluders];
  const results = [];

  for (const vc of viewCones) {
    const target = landmarkById.get(vc.targetLandmarkId);
    if (!target) {
      results.push({
        viewConeId: vc.id,
        targetLandmarkId: vc.targetLandmarkId,
        visible: false,
        blockedBy: 'unknown_target_landmark',
      });
      continue;
    }

    const camPos = vc.cameraCoordM;
    const crownTarget = [
      Number(target.centerCoordM.x),
      Number(target.centerCoordM.y) + Number(target.envelopeM.h) * 0.85,
      Number(target.centerCoordM.z),
    ];
    const blockedBy = findLineOfSightOccluder(
      camPos,
      crownTarget,
      allOccluders,
      new Set([target.id])
    );

    results.push({
      viewConeId: vc.id,
      targetLandmarkId: target.id,
      distanceM: Number(
        Math.hypot(
          crownTarget[0] - camPos[0],
          crownTarget[1] - camPos[1],
          crownTarget[2] - camPos[2]
        ).toFixed(2)
      ),
      visible: blockedBy === null,
      blockedBy,
    });
  }

  return {
    ok: results.every((r) => r.visible),
    results,
  };
}
