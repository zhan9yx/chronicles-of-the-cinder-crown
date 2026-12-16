import { componentFrame, resolveAnchors } from './ComponentFrame.js';
import { stampJoinery } from './Joinery.js';
import { displayPort } from './PortDeclarations.js';

const identifier = s => typeof s === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(s);
const vector = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(Number.isFinite);
const fixturePortKinds = ['door', 'control', 'seat', 'fuel', 'light'];
const epsilon = 1e-9; // In cells, for metre conversions at touching faces.
const snap = n => Math.abs(n - Math.round(n)) < epsilon ? Math.round(n) : n;

function fields(row, required, optional = []) {
  if (!row || Object.getPrototypeOf(row) !== Object.prototype) throw TypeError('Invalid fixture declaration');
  const own = Reflect.ownKeys(row);
  for (const k of own) {
    const d = Object.getOwnPropertyDescriptor(row, k);
    if (typeof k !== 'string' || !d || !d.enumerable || !Object.hasOwn(d, 'value') || d.value === undefined ||
        (!required.includes(k) && !optional.includes(k)))
      throw TypeError('Invalid fixture declaration');
  }
  if (!required.every(k => Object.hasOwn(row, k))) throw TypeError('Invalid fixture declaration');
}

function validateFixturePort(port, ids, size, scale, boxes, spaces) {
  if (!port || typeof port !== 'object') throw TypeError('Invalid fixture declaration');
  const kindDesc = Object.getOwnPropertyDescriptor(port, 'kind');
  const kind = kindDesc && Object.hasOwn(kindDesc, 'value') ? kindDesc.value : undefined;
  const required = ['id', 'socket', 'kind', 'point'];
  const optional = ['node', 'clearanceM'];
  if (kind === 'fuel') required.push('slots', 'accepts');
  fields(port, required, optional);
  const { id, socket, point, node, clearanceM } = port;
  if (!identifier(id) || ids.has(id)) throw TypeError('Invalid or duplicate slot id');
  ids.add(id);
  if (typeof socket !== 'string' || !socket.trim() || !fixturePortKinds.includes(kind))
    throw TypeError('Invalid fixture socket or kind');
  if (node !== undefined && (typeof node !== 'string' || !node.trim() || node !== node.trim()))
    throw TypeError('Invalid fixture port node');
  if (!vector(point)) throw RangeError('Invalid fixture point or clearance');
  const center = point.map(n => snap(n + .5));
  if (center.some((n, i) => n < 0 || n > size[i])) throw RangeError('Port outside fixture ' + id);
  if (kind === 'seat' && !boxes.some(box => box.hi[1] === center[1] &&
      [0, 2].every(i => center[i] >= box.lo[i] && center[i] <= box.hi[i])))
    throw RangeError('Unsupported seat ' + id);
  if (kind === 'fuel') {
    if (!Number.isSafeInteger(port.slots) || port.slots < 1) throw TypeError('Invalid fixture fuel slots');
    if (!Array.isArray(port.accepts) || !port.accepts.length || new Set(port.accepts).size !== port.accepts.length ||
        !Array.from(port.accepts).every(identifier)) throw TypeError('Invalid fixture tags');
  }
  if (clearanceM !== undefined) {
    if (!vector(clearanceM) || clearanceM.some(n => n <= 0))
      throw RangeError('Invalid fixture point or clearance');
    spaces.push(clearance({ ...port, kind: kind === 'seat' ? 'surface' : 'display' }, size, scale, boxes));
  }
}

function validateSlot(slot, ids) {
  fields(slot, ['id', 'socket', 'kind', 'point', 'clearanceM', 'accepts']);
  const { id, socket, kind, point, clearanceM, accepts } = slot;
  if (!identifier(id) || ids.has(id)) throw TypeError('Invalid or duplicate slot id');
  ids.add(id);
  if (typeof socket !== 'string' || !socket.trim() || !['surface', 'display', 'cargo'].includes(kind))
    throw TypeError('Invalid fixture socket or kind');
  if (!Array.isArray(accepts) || !accepts.length || new Set(accepts).size !== accepts.length ||
      !Array.from(accepts).every(identifier)) throw TypeError('Invalid fixture tags');
  if (!vector(point) || !vector(clearanceM) || clearanceM.some(n => n <= 0))
    throw RangeError('Invalid fixture point or clearance');
}

// Half-open boxes in local cell units. Cell 0 has its centre at .5 in this system.
function clearance(slot, size, scale, boxes) {
  const span = slot.clearanceM.map(n => n / scale);
  const center = slot.point.map(n => n + .5);
  const surface = slot.kind === 'surface';
  const start = center.map((n, i) => surface && i === 1 ? n : n - span[i] / 2);
  const lo = start.map(snap), hi = start.map((n, i) => snap(n + span[i]));
  if (lo.some((n, i) => n < 0 || hi[i] > size[i] || !(hi[i] > n)))
    throw RangeError('Clearance outside fixture ' + slot.id);
  if (surface && !boxes.some(box => box.hi[1] === lo[1] &&
      [0, 2].every(i => center[i] >= box.lo[i] && center[i] <= box.hi[i])))
    throw RangeError('Unsupported surface ' + slot.id);
  return { lo, hi };
}

function checkSpace(grid, frame, regions) {
  const checked = [];
  for (const { lo, hi } of regions) {
    if (checked.some(box => lo.every((n, i) => n < box.hi[i] - epsilon && hi[i] > box.lo[i] + epsilon)))
      throw RangeError('Overlapping fixture parts or clearances');
    checked.push({ lo, hi });
    // Quarter turns keep boxes axis aligned. Transform just the two opposite cells.
    const a = frame.cell(...lo.map(Math.floor));
    const b = frame.cell(...hi.map(n => Math.ceil(n) - 1));
    const [x0, y0, z0] = a.map((n, i) => Math.min(n, b[i]));
    const [x1, y1, z1] = a.map((n, i) => Math.max(n, b[i]));
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++)
          if (grid.get(x, y, z)) throw RangeError('Fixture overlaps existing cells');
  }
}

/**
 * Replace only the fixed stamps of an empty host. The caller owns the grid and
 * calls finish once. anchors are resolved part contacts in recipe order, ports
 * carry the independently authored slot poses for hostSpec(...ports).
 */
export function buildFixtureRecipe(grid, recipe) {
  fields(recipe, ['origin', 'size', 'turns', 'parts', 'slots'], ['ports']);
  const { parts, slots, size } = recipe;
  const hasExtraPorts = Object.hasOwn(recipe, 'ports');
  const extraPorts = hasExtraPorts ? recipe.ports : [];
  if (!Array.isArray(parts) || !parts.length || !Array.isArray(slots) ||
      (hasExtraPorts && (!Array.isArray(extraPorts) || !extraPorts.length)) ||
      (!hasExtraPorts && !slots.length) ||
      !Number.isFinite(grid.voxelSizeMeters) || grid.voxelSizeMeters <= 0)
    throw TypeError('Expected fixture parts, slots and a metric grid');
  const frame = componentFrame(grid, recipe);
  const boxes = [], contacts = [], points = [], portPoints = [], spaces = [];
  // Record the actual hook segments, leaving their saddles available for slots.
  const plan = { ...frame, box(x, y, z, a, b, c, color, material) {
    boxes.push({ lo: [x, y, z], hi: [a + 1, b + 1, c + 1], color, material });
  } };
  for (const part of parts) contacts.push(...stampJoinery(plan, part).anchors);
  const materialCount = grid.materialKeys.length;
  const additions = new Set(boxes.map(box => box.material));
  for (const key of grid.materialKeys) additions.delete(key);
  // The kernel silently falls back to material 1 once its byte-sized palette is full.
  if (materialCount + additions.size > 254) throw RangeError('Fixture exceeds grid material capacity');
  const ids = new Set();
  for (const slot of slots) {
    validateSlot(slot, ids);
    spaces.push(clearance(slot, size, grid.voxelSizeMeters, boxes));
    points.push(frame.anchor(...slot.point));
  }
  for (const port of extraPorts) {
    validateFixturePort(port, ids, size, grid.voxelSizeMeters, boxes, spaces);
    portPoints.push(frame.anchor(...port.point));
  }
  checkSpace(grid, frame, [...boxes, ...spaces]);

  try {
    for (const { lo, hi, color, material } of boxes)
      frame.box(...lo, ...hi.map(n => n - 1), color, material);
    const poses = resolveAnchors(grid, [...contacts, ...points, ...portPoints]);
    const slotPorts = slots.map(({ id, socket, kind, clearanceM, accepts }, i) => {
      const { at, rotation } = poses[contacts.length + i];
      return { ...displayPort(id, socket, at, [...clearanceM], [...accepts], kind), rotation };
    });
    const declaredPorts = extraPorts.map((port, i) => {
      const { at, rotation } = poses[contacts.length + points.length + i];
      return {
        id: port.id,
        kind: port.kind,
        socket: port.socket,
        at,
        rotation,
        ...(port.node !== undefined ? { node: port.node } : {}),
        ...(port.kind === 'fuel' ? { slots: port.slots, accepts: [...port.accepts] } : {}),
      };
    });
    return { anchors: poses.slice(0, contacts.length), ports: [...slotPorts, ...declaredPorts] };
  } catch (error) {
    // Every planned cell was empty. Undo even a partially executed grid.box.
    for (const { lo, hi } of boxes)
      grid.clearBox(...frame.cell(...lo), ...frame.cell(...hi.map(n => n - 1)));
    while (grid.materialKeys.length > materialCount) grid._matIndexByKey.delete(grid.materialKeys.pop());
    throw error;
  }
}
