// A normal points from the seat (-) to the attached part (+). Distances in the
// traversal are in cells along that unit normal, never in dominant-axis steps.
const vector = v => Array.isArray(v) && v.length === 3 && Array.from(v).every(Number.isFinite);
const distance = n => Number.isFinite(n) && n >= 0;
const epsilon = 32 * Number.EPSILON;

function check(ok, label) {
  if (!ok) throw new TypeError('Contact patch: ' + label);
}

function lattice(grid) {
  const {dimX, dimY, dimZ, cellM, origin, solid} = grid;
  const dims = [dimX, dimY, dimZ];
  check(dims.every(n => Number.isSafeInteger(n) && n > 0), 'grid dimensions');
  check(vector(origin) && Number.isFinite(cellM) && cellM > 0 &&
    Number.isFinite(Math.hypot(...dims) * cellM) && origin.every((v, i) =>
      v + cellM > v && Number.isFinite(v + dims[i] * cellM)), 'grid scale or origin');
  check(typeof solid === 'function', 'solid');
  return {dims, cellM, origin, grid};
}

// A face constructed as origin + i * cellM can round to either side of i.
function coordinate(value, origin, cellM) {
  const q = (value - origin) / cellM;
  const face = Math.round(q);
  const error = epsilon * Math.max(1, Math.abs(q), Math.abs(origin / cellM));
  return Math.abs(q - face) <= error ? face : q;
}

function inside(cell, dims) {
  return cell.every((c, i) => c >= 0 && c < dims[i]);
}

const probeError = Symbol('probe error');

function occupied({grid}, cell) {
  let value;
  try {
    value = grid.solid(...cell);
  } catch {
    throw probeError;
  }
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  if (value == null) return null;
  throw probeError;
}

// Advance all tied faces together. A cell skimmed at an edge or vertex has
// zero chord and cannot be a ray hit. Recompute times to avoid accumulated drift.
function ray(point, direction) {
  const cell = point.map((v, i) => direction[i] < 0 ? Math.ceil(v) - 1 : Math.floor(v));
  const crossing = i => direction[i] === 0 ? Infinity :
    (cell[i] + (direction[i] > 0 ? 1 : 0) - point[i]) / direction[i];
  const next = cell.map((_, i) => crossing(i));
  return {
    cell,
    advance() {
      const t = Math.min(...next);
      for (let i = 0; i < 3; i++) {
        if (next[i] <= t + epsilon * Math.max(1, t)) {
          cell[i] += Math.sign(direction[i]);
          next[i] = crossing(i);
        }
      }
      return t;
    },
  };
}

// On an open ray t is a measured lower bound up to the grid boundary.
function trace(space, beam, limit = Infinity, t = 0) {
  while (inside(beam.cell, space.dims)) {
    const hit = occupied(space, beam.cell);
    if (hit !== false) return {hit, t};
    t = beam.advance();
    // The far face is excluded. A clearance computed as 3 * cellM can
    // otherwise request a sliver of the fourth cell after division by cellM.
    if (t + epsilon * Math.max(1, t) >= limit) return {hit: false, t};
  }
  return {hit: false, t, open: true};
}

// Test face connectivity only within the up to eight incident cells. This
// accepts a stair-stepped continuous roof but rejects a bare corner contact.
function joined(space, from, to) {
  const axes = [0, 1, 2].filter(i => from[i] !== to[i]);
  if (axes.length === 1) return true;
  let unknown = false;
  for (const i of axes) {
    const via = from.slice();
    via[i] = to[i];
    const solid = occupied(space, via);
    if (solid === false) continue;
    const rest = joined(space, via, to);
    if (solid && rest) return true;
    if (rest !== false) unknown = true;
  }
  return unknown ? null : false;
}

function cavity(space, minus, plus, clearanceM) {
  const limit = clearanceM / space.cellM;
  const a = trace(space, minus, limit);
  const b = trace(space, plus, limit);
  if (a.hit || b.hit) {
    const nearest = a.hit && (!b.hit || a.t <= b.t) ? -a.t : b.t;
    return {code: 'cavity_blocked', offsetM: nearest === 0 ? 0 : nearest * space.cellM};
  }
  if (a.hit === null || b.hit === null || a.open || b.open) return {code: 'unknown'};
  return {code: 'clear'};
}

function support(space, minus, plus, maxGapM, maxInsetM) {
  const {cellM} = space;
  const a = trace(space, minus);
  // If the seam cuts a solid voxel, assign that voxel to the seat. Its
  // positive face is the first possible joint. Never count it as both parts.
  // A merged occupancy grid cannot identify ownership behind that face.
  const shared = a.hit && a.t === 0 && minus.cell.every((v, i) => v === plus.cell[i]);
  const inset = shared ? plus.advance() : 0;
  const b = trace(space, plus, Infinity, inset);
  const gapM = (a.t + b.t - inset) * cellM;
  const insetM = inset * cellM;
  const result = {gapM, insetM, minusM: a.hit ? a.t * cellM : null, plusM: b.hit ? b.t * cellM : null};
  // Air up to an unknown cell is still observed air. One missing reading
  // cannot conceal a conclusive violation on the other side.
  if (a.open || b.open) return {...result, code: 'open', gapIsLowerBound: true};
  const unknown = a.hit === null || b.hit === null;
  if (unknown) result.gapIsLowerBound = true;
  if (insetM > maxInsetM + epsilon * Math.max(cellM, insetM)) return {...result, code: 'inset'};
  if (gapM > maxGapM + epsilon * Math.max(cellM, gapM)) return {...result, code: 'gap'};
  if (unknown) return {code: 'unknown'};
  if (gapM === 0) {
    const connected = joined(space, minus.cell, plus.cell);
    if (connected === null) return {code: 'unknown'};
    if (!connected) return {...result, code: 'corner'};
    result.contactCells = [minus.cell,plus.cell];
  }
  return {...result, code: gapM > 0 ? 'clearance' : 'contact'};
}

function measure(space, at, normal, patch) {
  const {origin, cellM, dims} = space;
  const point = at.map((v, i) => coordinate(v, origin[i], cellM));
  if (point.some((v, i) => !(v >= 0 && v <= dims[i]))) return {code: 'unknown'};
  const minus = ray(point, normal.map(v => -v));
  const plus = ray(point, normal);
  if (!inside(minus.cell, dims) || !inside(plus.cell, dims)) return {code: 'unknown'};
  if (patch.kind === 'cavity') return cavity(space, minus, plus, patch.clearanceM ?? 0);
  return support(space, minus, plus, patch.maxGapM ?? 0, patch.maxInsetM ?? 0);
}

/**
 * Ordered local-metre anchors on a support strip, closed rim or designed cavity.
 * Defaults require flush contact. Cavity clearanceM is the required empty depth
 * on EACH side (by default check just the cells incident on the seam).
 * An individually tolerable air gap still contributes no physical contact.
 */
export function contactPatch(grid, patch) {
  const fields = ['id', 'kind', 'axis', 'samples', 'maxGapM', 'maxInsetM', 'clearanceM'];
  check(patch && Object.getPrototypeOf(patch) === Object.prototype &&
    Object.keys(patch).every(k => fields.includes(k)), 'unexpected fields');
  const {id = 'patch', kind = 'support', samples, axis, maxGapM = 0, maxInsetM = 0} = patch;
  check(typeof id === 'string' && !!id.trim(), 'id');
  check(['support', 'rim', 'cavity'].includes(kind), 'kind');
  check(distance(maxGapM) && distance(maxInsetM), 'tolerances');
  check(patch.clearanceM === undefined || (kind === 'cavity' && distance(patch.clearanceM)), 'clearanceM');
  check(samples == null || Array.isArray(samples), 'samples');
  check(axis == null || (vector(axis) && Math.abs(Math.hypot(...axis) - 1) < 1e-7), 'unit axis');
  const seen = new Set();
  for (const at of samples ?? []) {
    check(vector(at), 'sample');
    const key = at.join(',');
    check(!seen.has(key), 'duplicate sample');
    seen.add(key);
  }
  const space = grid == null ? null : lattice(grid);
  const missing = code => ({id, kind, status: 'unverified', samples: [], findings: [{code, subjectId: id}]});
  if (!space) return missing('missing_grid');
  if (!samples?.length || !axis) return missing('missing_contact');
  const length = Math.hypot(...axis);
  const normal = axis.map(v => v / length);
  const rows = [], findings = [];
  let status = 'passed';
  for (const [index, point] of samples.entries()) {
    const at = point.slice();
    let row;
    try {
      row = measure(space, at, normal, patch);
    } catch (error) {
      if (error !== probeError) throw error;
      return {id, kind, status: 'unverified', samples: [], ok: false, reason: 'probe_error',
        findings: [{code: 'probe_error', subjectId: id, at, measured: {index}}]};
    }
    rows.push({at, ...row});
    const {code, ...values} = row;
    if (code === 'contact' || code === 'clear' || code === 'clearance') continue;
    if (code !== 'unknown') status = 'failed';
    else if (status === 'passed') status = 'unverified';
    findings.push({code, subjectId: id, at, measured: {index, ...values}});
  }
  return {id, kind, status, samples: rows, findings};
}
