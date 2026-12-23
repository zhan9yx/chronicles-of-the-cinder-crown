const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const CARDINAL = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const MAX_DRAPE_TRAVEL_M = 0.20;
const CONTACT_EPSILON = 1e-9;
const TOLERANCE_M = 0.003;
const clamp01 = value => Math.min(1, Math.max(0, value));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const cellY = cell => cell.y + (cell.dy ?? 0);
const cellKey = (x, y, z) => `${x},${y},${z}`;

function matrixFor(matrices, bone) {
  if (!matrices) return IDENTITY;
  const matrix = matrices[bone];
  if (!matrix || matrix.length !== 16 || !matrix.every(Number.isFinite)) {
    throw new TypeError(`Pose has no valid matrix for bone ${bone}`);
  }
  return matrix;
}

function frameFromMatrix(matrix, slope = 0) {
  return {
    edges: [
      [matrix[0], matrix[1], matrix[2]],
      [matrix[4] + slope * matrix[8], matrix[5] + slope * matrix[9], matrix[6] + slope * matrix[10]],
      [matrix[8], matrix[9], matrix[10]],
    ],
    origin: [matrix[12], matrix[13], matrix[14]],
  };
}

function transformPoint({ edges: [a, b, c], origin }, x, y, z) {
  return origin.map((offset, at) => offset + a[at] * x + b[at] * y + c[at] * z);
}

function halfExtents({ edges }, cellSizeM) {
  return [0, 1, 2].map(at => cellSizeM / 2 *
    (Math.abs(edges[0][at]) + Math.abs(edges[1][at]) + Math.abs(edges[2][at])));
}

function relativeFrame(matrix, reference) {
  const { edges: referenceAxes, origin: referenceOrigin } = frameFromMatrix(reference);
  const { edges, origin } = frameFromMatrix(matrix);
  return {
    edges: edges.map(edge => referenceAxes.map(axis => dot(axis, edge))),
    origin: referenceAxes.map(axis => dot(axis, origin.map((coordinate, at) => coordinate - referenceOrigin[at]))),
  };
}

/** Positive rearward displacement in the panel bone's bind-local coordinates. */
export function heroDrapeOffset(drape, bindYM) {
  return drape.travelM * clamp01((drape.pinYM - bindYM) / (drape.pinYM - drape.hemYM));
}

function boxesForPanel(fitted, panel, matrices, layerById) {
  const { voxels, cage: { voxelSizeMeters: size } } = fitted;
  const cloth = voxels.filter(cell => cell.cloth && cell.garmentId === panel.garmentId);
  let minX = Infinity;
  let maxX = -Infinity;
  for (const cell of cloth) {
    minX = Math.min(minX, cell.x);
    maxX = Math.max(maxX, cell.x);
  }
  const minY = Math.floor(panel.hemYM / size + CONTACT_EPSILON);
  const maxY = Math.ceil(panel.pinYM / size - CONTACT_EPSILON) - 1;
  const width = maxX - minX + 1;
  const envelope = new Float64Array(width * (maxY - minY + 1)).fill(Infinity);
  const reference = matrixFor(matrices, panel.bone);
  const frames = new Map();
  for (const cell of voxels) {
    if (cell.cloth || layerById.get(cell.garmentId) >= panel.layer) continue;
    let frame = frames.get(cell.bone);
    if (!frame) {
      frame = relativeFrame(matrixFor(matrices, cell.bone), reference);
      frame.extents = halfExtents(frame, size);
      frames.set(cell.bone, frame);
    }
    const [x, y, z] = transformPoint(frame, (cell.x + 0.5) * size, (cellY(cell) + 0.5) * size, (cell.z + 0.5) * size);
    const [ex, ey, ez] = frame.extents;
    const firstX = Math.max(minX, Math.floor((x - ex) / size + CONTACT_EPSILON));
    const lastX = Math.min(maxX, Math.ceil((x + ex) / size - CONTACT_EPSILON) - 1);
    const firstY = Math.max(minY, Math.floor((y - ey) / size + CONTACT_EPSILON));
    const lastY = Math.min(maxY, Math.ceil((y + ey) / size - CONTACT_EPSILON) - 1);
    const rear = z - ez;
    for (let yi = firstY; yi <= lastY; yi++) {
      const row = (yi - minY) * width;
      for (let xi = firstX; xi <= lastX; xi++) {
        const index = row + xi - minX;
        if (rear < envelope[index]) envelope[index] = rear;
      }
    }
  }
  return { cloth, envelope, minX, minY, width };
}

/**
 * Solve bounded, rear-only panel bending in the pinned bone's rest frame.
 * The projection uses the most rearward bound of all lower rigid layers in each XY column.
 * Same-layer back accessories still participate in the posed intersection audit.
 */
export function solveHeroDrape(fitted, matrices) {
  const drape = Object.create(null);
  if (!fitted.drapePanels.length) return drape;
  const layerById = new Map(fitted.garments.map(garment => [garment.id, garment.layer]));
  const size = fitted.cage.voxelSizeMeters;
  const driveTravelM = 0.025 * Math.min(1, Math.max(
    Math.abs(matrices?.['thigh.L']?.[6] ?? 0),
    Math.abs(matrices?.['thigh.R']?.[6] ?? 0),
  ));
  for (const panel of fitted.drapePanels) {
    const { cloth, envelope, minX, minY, width } = boxesForPanel(fitted, panel, matrices, layerById);
    const constraints = [];
    let requiredTravelM = 0;
    for (const cell of cloth) {
      const topY = (cellY(cell) + 1) * size;
      const taper = clamp01((panel.pinYM - topY) / (panel.pinYM - panel.hemYM));
      let rear = envelope[(cell.y - minY) * width + cell.x - minX];
      if (cell.dy > 0 && (cell.y + 1 - minY) * width < envelope.length) {
        rear = Math.min(rear, envelope[(cell.y + 1 - minY) * width + cell.x - minX]);
      }
      if (!Number.isFinite(rear)) continue;
      const clearance = rear - (cell.z + 1) * size;
      const deficit = panel.minClearanceM - clearance;
      if (deficit > CONTACT_EPSILON && taper > CONTACT_EPSILON) {
        requiredTravelM = Math.max(requiredTravelM, deficit / taper);
      }
      constraints.push({ taper, clearance });
    }
    const travelM = Math.min(Math.max(requiredTravelM, driveTravelM), MAX_DRAPE_TRAVEL_M);
    const minClearanceM = constraints.reduce((min, { taper, clearance }) =>
      Math.min(min, clearance + taper * travelM), Infinity);
    drape[panel.garmentId] = {
      ...panel,
      travelM,
      driveTravelM,
      requiredTravelM,
      measuredMinClearanceM: Number.isFinite(minClearanceM) ? minClearanceM : null,
      clearancePassed: minClearanceM >= panel.minClearanceM - CONTACT_EPSILON,
      guardedCells: constraints.length,
    };
  }
  return drape;
}

function shapeFaces([a, b, c]) {
  return [cross(b, c), cross(c, a), cross(a, b)];
}

function separatingAxes(a, b, size) {
  const axes = [
    ...a.faces,
    ...b.faces,
    ...a.edges.flatMap(edgeA => b.edges.map(edgeB => cross(edgeA, edgeB))),
  ];
  const tests = [];
  for (const axis of axes) {
    const length = Math.hypot(...axis);
    if (length < CONTACT_EPSILON) continue;
    const normal = axis.map(value => value / length);
    if (tests.some(test => Math.abs(dot(test.normal, normal)) > 1 - CONTACT_EPSILON)) continue;
    const span = [...a.edges, ...b.edges].reduce((total, edge) => total + Math.abs(dot(normal, edge)), 0);
    tests.push({ normal, radius: span * size / 2 });
  }
  return tests;
}

function intersectingDepth(a, b, size, axisMemo) {
  const [dx, dy, dz] = a.center.map((coordinate, at) => coordinate - b.center[at]);
  if (Math.abs(dx) >= a.shape.extents[0] + b.shape.extents[0] - CONTACT_EPSILON ||
    Math.abs(dy) >= a.shape.extents[1] + b.shape.extents[1] - CONTACT_EPSILON ||
    Math.abs(dz) >= a.shape.extents[2] + b.shape.extents[2] - CONTACT_EPSILON) {
    return 0;
  }
  const low = Math.min(a.shape.id, b.shape.id);
  const high = Math.max(a.shape.id, b.shape.id);
  const memoKey = `${low}:${high}`;
  let axes = axisMemo.get(memoKey);
  if (!axes) {
    axes = separatingAxes(a.shape, b.shape, size);
    axisMemo.set(memoKey, axes);
  }
  let depth = Infinity;
  for (const { normal, radius } of axes) {
    const overlap = radius - Math.abs(dx * normal[0] + dy * normal[1] + dz * normal[2]);
    if (overlap <= CONTACT_EPSILON) return 0;
    depth = Math.min(depth, overlap);
  }
  return depth;
}

function spatialIndex(size) {
  const bucketSize = 2 * size;
  const buckets = new Map();
  const indexOf = position => Math.floor(position / bucketSize);
  const key = (x, y, z) => x + y * 131072 + z * 17179869184;
  return {
    insert(record) {
      const id = key(...record.center.map(indexOf));
      const bucket = buckets.get(id);
      if (bucket) bucket.push(record);
      else buckets.set(id, [record]);
    },
    visit(record, maximumExtents, callback) {
      const radius = maximumExtents.map((extent, i) => extent + record.shape.extents[i]);
      const [x0, y0, z0] = record.center.map((center, i) => indexOf(center - radius[i]));
      const [x1, y1, z1] = record.center.map((center, i) => indexOf(center + radius[i]));
      for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
          for (let z = z0; z <= z1; z++) {
            const bucket = buckets.get(key(x, y, z));
            if (bucket) for (const candidate of bucket) callback(candidate);
          }
        }
      }
    },
  };
}

/** Measure actual posed cube overlaps, including sheared cape cells, by separating axes. */
export function auditHeroPose(fitted, matrices, { sampleLimit = 12, toleranceM = TOLERANCE_M, drape } = {}) {
  const poseDrape = drape ?? solveHeroDrape(fitted, matrices);
  const report = {
    passed: false,
    bodyIntersections: 0,
    visibleBodyIntersections: 0,
    interiorBodyIntersections: 0,
    layerIntersections: 0,
    clothIntersections: 0,
    maxPenetrationM: 0,
    maxVisiblePenetrationM: 0,
    toleranceM,
    clothClearanceM: null,
    drape: poseDrape,
    samples: [],
  };
  for (const panel of Object.values(poseDrape)) {
    if (panel.measuredMinClearanceM == null) continue;
    report.clothClearanceM = Math.min(report.clothClearanceM ?? Infinity, panel.measuredMinClearanceM);
  }
  const size = fitted.cage.voxelSizeMeters;
  const index = spatialIndex(size);
  const maximumExtents = [0, 0, 0];
  const surfaceKeys = new Set(fitted.voxels.filter(cell => !cell.garmentId)
    .map(cell => cellKey(cell.x, cellY(cell), cell.z)));
  const shapes = new Map();
  const axes = new Map();
  for (const cell of fitted.voxels) {
    const panel = cell.cloth && poseDrape[cell.garmentId];
    const shapeId = panel ? `${cell.bone}:${cell.garmentId}` : cell.bone;
    let shape = shapes.get(shapeId);
    if (!shape) {
      const matrix = matrixFor(matrices, cell.bone);
      const slope = panel ? panel.travelM / (panel.pinYM - panel.hemYM) : 0;
      shape = frameFromMatrix(matrix, slope);
      shape.positionFrame = frameFromMatrix(matrix);
      shape.faces = shapeFaces(shape.edges);
      shape.extents = halfExtents(shape, size);
      shape.id = shapes.size;
      shapes.set(shapeId, shape);
      shape.extents.forEach((extent, at) => {
        maximumExtents[at] = Math.max(maximumExtents[at], extent);
      });
    }
    const y = (cellY(cell) + 0.5) * size;
    const z = (cell.z + 0.5) * size - (panel ? heroDrapeOffset(panel, y) : 0);
    const record = { cell, shape, center: transformPoint(shape.positionFrame, (cell.x + 0.5) * size, y, z) };
    if (cell.garmentId) index.visit(record, maximumExtents, candidate => {
      const other = candidate.cell;
      if (cell.garmentId === other.garmentId || record.shape === candidate.shape) return;
      const depth = intersectingDepth(record, candidate, size, axes);
      if (!depth) return;
      report.maxPenetrationM = Math.max(report.maxPenetrationM, depth);
      const visible = other.garmentId || CARDINAL.some(([dx, dy, dz]) =>
        !surfaceKeys.has(cellKey(other.x + dx, cellY(other) + dy, other.z + dz)));
      if (visible) report.maxVisiblePenetrationM = Math.max(report.maxVisiblePenetrationM, depth);
      if (depth <= toleranceM + CONTACT_EPSILON) return;
      const kind = other.garmentId ? 'layer' : visible ? 'body-surface' : 'body-interior';
      if (other.garmentId) report.layerIntersections++;
      else {
        report.bodyIntersections++;
        if (visible) report.visibleBodyIntersections++;
        else report.interiorBodyIntersections++;
      }
      if (cell.cloth || other.cloth) report.clothIntersections++;
      if (report.samples.length < sampleLimit) {
        report.samples.push({ kind, cell, against: other, penetrationM: depth });
      }
    });
    index.insert(record);
  }
  report.passed = !report.bodyIntersections && !report.layerIntersections &&
    Object.values(poseDrape).every(panel => panel.clearancePassed);
  return report;
}
