/** Calibrate held points in actual exported mesh coordinates using LOD0 CVOX. */
import fs from 'node:fs';
import path from 'node:path';
import { inspectGlb } from './lib/glb-writer.mjs';
import { NeutralMatrix4, NeutralQuaternion, NeutralVector3 } from './lib/neutral-geometry.mjs';
import { decodeCvox } from './lib/voxel-pack-format.mjs';

const AXES = [0, 1, 2];
const axisVector = (axis, sign = 1) => AXES.map((index) => index === axis ? sign : 0);
const lengths = (min, max) => AXES.map((i) => max[i] - min[i]);
const midpoint = (a, b) => a.map((n, i) => (n + b[i]) * 0.5);
const subtract = (a, b) => a.map((n, i) => n - b[i]);
const distance = (a, b) => Math.hypot(...subtract(a, b));
const normalize = (vector) => {
  const length = Math.hypot(...vector);
  return vector.map((n) => n / length);
};
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const round = (n) => Math.round(n * 1e6) / 1e6 || 0;
const vector = (v) => v?.map(round) ?? [];
const newBounds = () => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });

// These crossing blade parts share a single baked grid. Their sculptors record
// the handle centers and yaw in each part's lattice, which preserve the correct
// grip after the atlas export centers the entire crossing silhouette.
const CROSSED_BLADE_FRAMES = {
  c11_mhg_obsidian_houndfang_stilettos: {
    dimensions: [76, 18, 48],
    handles: [[38, 2, 25, -20.5, 0.35], [38, 3.9, 23, -20.5, -0.35]],
  },
  c11_mhg_sicklewind_twintail_blades: {
    dimensions: [78, 18, 56],
    handles: [[39, 2, 26, -16.5, 0.24], [39, 3.9, 30, -16.5, -0.24]],
  },
  c3_eb_wep_moonbeam_twin_leafblade: {
    dimensions: [94, 18, 56],
    handles: [[47, 2, 26, -23, 0.30], [47, 3.7, 30, -23, -0.30]],
  },
  c6_mhg_wep_strigibear_talon_twinblades: {
    dimensions: [68, 16, 56],
    handles: [[33, 1.5, 29, -14.5, 28 * Math.PI / 180], [35, 2.9, 27, -14.5, -28 * Math.PI / 180]],
  },
  c9_wpn_nightstalk_raven_twindaggers: {
    dimensions: [80, 20, 48],
    handles: [[39, 3.2, 24, -18.5, 21 * Math.PI / 180], [40.5, 4.614, 24, -18.5, -21 * Math.PI / 180]],
  },
};

// Stock locations for upright or unusually long arbalests where the prod
// position alone would reverse the firing line or miss the trigger grip.
const SCULPTED_STOCKS = {
  c7_apex_gear_darkmagnet_armorrhino: {
    dimensions: [52, 24, 68],
    axis: 2, sign: 1, grip: [26, 4, 13], support: [26, 8, 32],
  },
  c9_wpn_frostbone_siege_arbalest: {
    dimensions: [70, 98, 26],
    axis: 1, sign: -1, grip: [35, 67, 9], support: [35, 39, 10],
  },
};

const POLYBOA_LANES = [27, 24, 30];

const FROSTBONE_HEAD = [];
for (let y = 9; y <= 18; y += 1) {
  const k = y - 9;
  const radius = k <= 5 ? Math.floor(k * 0.55) : Math.max(1, 3 - Math.floor((k - 5) * 0.6));
  for (let x = -radius; x <= radius; x += 1) {
    const depth = radius - Math.abs(x);
    FROSTBONE_HEAD.push([[35 + x, y, 17 - depth], [35 + x, y, 17 + depth]]);
  }
}

// Inclusive source-grid volumes from the six loaded-bolt sculpts. Keep the
// shaft, head and fletching separate so removing them preserves the guide rail.
const SCULPTED_BOLTS = {
  c11_mhg_moltenshell_heavy_arbalest: {
    dimensions: [115, 31, 97], crop: [4, 0, 4],
    track: [[49, 19.5, 52], [113, 19.5, 52]], radius: 3.3,
    boxes: [
      [[49, 19, 52], [106, 20, 52]],
      [[50, 20, 51], [56, 22, 53]],
      [[106, 18, 50], [109, 21, 54]],
      [[108, 19, 51], [112, 20, 53]],
      [[113, 19, 52], [113, 19, 52]],
    ],
  },
  c3_cw_wep_ratchet_repeating_heavy_crossbow: {
    dimensions: [88, 44, 104],
    track: [[44, 16.5, 66], [44, 16.5, 94]], radius: 1.9,
    boxes: [
      [[44, 16, 66], [44, 17, 94]],
      [[43, 16, 88], [45, 17, 91]],
    ],
  },
  c7_apex_gear_darkmagnet_armorrhino: {
    dimensions: [52, 24, 68],
    track: [[26, 13, 19], [26, 13, 63]], radius: 2.2,
    boxes: [
      [[26, 13, 19], [26, 13, 63]],
      [[25, 14, 21], [27, 14, 26]],
      [[25, 13, 59], [27, 14, 61]],
    ],
  },
  c8_end_gear_blackmire_polyboa: {
    dimensions: [50, 23, 56], crop: [3, 0, 3],
    track: [[27, 19, 28], [27, 19, 56]], radius: 1.6,
    boxes: POLYBOA_LANES.flatMap((x) => [
      [[x, 19, 28], [x, 19, 56]],
      [[x, 20, 29], [x, 20, 31]],
      [[x, 20, 54], [x, 20, 54]],
    ]),
  },
  c9_wpn_brasswheel_repeating_crossbow: {
    dimensions: [62, 30, 82],
    track: [[31, 13, 35], [31, 13, 70]], radius: 1.6,
    boxes: [
      [[31, 13, 35], [31, 13, 70]],
      [[30, 13, 66], [32, 13, 68]],
    ],
  },
  c9_wpn_frostbone_siege_arbalest: {
    dimensions: [70, 98, 26],
    track: [[35, 57, 17], [35, 9, 17]], radius: 3.6,
    boxes: [
      [[35, 18, 17], [35, 57, 18]],
      [[34, 48, 17], [36, 56, 17]],
      [[33, 51, 17], [37, 54, 17]],
      ...FROSTBONE_HEAD,
    ],
  },
};

function extendBounds(bounds, point) {
  for (const i of AXES) {
    bounds.min[i] = Math.min(bounds.min[i], point[i]);
    bounds.max[i] = Math.max(bounds.max[i], point[i]);
  }
}

function lod0Bounds(glbBytes, id) {
  const parsed = inspectGlb(glbBytes);
  if (!parsed.valid) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  const { gltf } = parsed;
  const bounds = newBounds();
  const point = new NeutralVector3();
  const visit = (index, parent) => {
    const node = gltf.nodes[index];
    if (/^LOD[1-9][0-9]*$/i.test(node.name ?? '')) return;
    const matrix = new NeutralMatrix4();
    if (node.matrix) {
      matrix.elements.set(node.matrix);
    } else {
      matrix.compose(
        new NeutralVector3(...(node.translation ?? [0, 0, 0])),
        new NeutralQuaternion(...(node.rotation ?? [0, 0, 0, 1])),
        new NeutralVector3(...(node.scale ?? [1, 1, 1])),
      );
    }
    const world = new NeutralMatrix4().multiplyMatrices(parent, matrix);
    for (const primitive of gltf.meshes?.[node.mesh]?.primitives ?? []) {
      const acc = gltf.accessors[primitive.attributes.POSITION];
      const view = gltf.bufferViews[acc.bufferView];
      if (acc.type !== 'VEC3' || acc.componentType !== 5126 || acc.sparse || view.buffer !== 0) {
        throw new Error(`${id}: unsupported GLB positions`);
      }
      const start = parsed.binChunkOffset + 8 + (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = view.byteStride ?? 12;
      for (let n = 0; n < acc.count; n += 1) {
        const offset = start + n * stride;
        point.set(glbBytes.readFloatLE(offset), glbBytes.readFloatLE(offset + 4), glbBytes.readFloatLE(offset + 8));
        point.applyMatrix4(world);
        extendBounds(bounds, [point.x, point.y, point.z]);
      }
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  for (const index of gltf.scenes[gltf.scene ?? 0].nodes) visit(index, new NeutralMatrix4());
  if (!bounds.min.every(Number.isFinite)) throw new Error(`${id}: GLB LOD0 is empty`);
  return bounds;
}

function bakedFile(base, id, folder, extension) {
  const filename = `${id}.${extension}`;
  const resolved = [path.join(base, filename), path.join(base, folder, filename)].find((file) => fs.existsSync(file));
  if (!resolved) throw new Error(`${id}: missing baked ${extension} in ${base}`);
  return resolved;
}

function derivedGeometry(occupied, unit) {
  const bounds = newBounds();
  for (const cell of occupied) extendBounds(bounds, cell.point);
  bounds.min = bounds.min.map((value) => value - unit * 0.5);
  bounds.max = bounds.max.map((value) => value + unit * 0.5);
  return { occupied, unit, bounds, meshExtent: lengths(bounds.min, bounds.max) };
}

function axisOrder(extents) {
  return [1, 0, 2].sort((a, b) => extents[b] - extents[a]);
}

function sourceGrip(entry, role) {
  const index = role === 'primaryGrip' ? 0 : 1;
  const socket = entry.attachmentProfile?.[role] ?? entry.gripSockets?.[index];
  if (!socket || /stow/.test(String(socket.socketId))) return undefined;
  const p = socket.position ?? socket.matrix?.slice(12, 15);
  const result = Array.isArray(p) ? p : [p?.x, p?.y, p?.z];
  return result.length === 3 && result.every(Number.isFinite) ? result : undefined;
}

function nearestVoxel(voxels, point) {
  let best;
  let bestDistance = Infinity;
  for (const voxel of voxels) {
    const delta = distance(voxel.point, point);
    if (delta < bestDistance) {
      bestDistance = delta;
      best = voxel.point;
    }
  }
  if (!best) throw new Error('Cannot place a grip on empty geometry');
  return best;
}

function slicesOf(voxels, axis) {
  const layers = new Map();
  for (const voxel of voxels) {
    const index = voxel.coordinate[axis];
    if (!layers.has(index)) layers.set(index, { at: voxel.point[axis], voxels: [], ...newBounds() });
    const slice = layers.get(index);
    slice.voxels.push(voxel);
    extendBounds(slice, voxel.point);
  }
  return [...layers.values()].sort((a, b) => a.at - b.at);
}

function findSlice(slices, at) {
  return slices.reduce((best, slice) => Math.abs(slice.at - at) < Math.abs(best.at - at) ? slice : best);
}

function along(geometry, axis, sign, fraction) {
  const { min, max } = geometry.bounds;
  return sign > 0 ? min[axis] + geometry.meshExtent[axis] * fraction : max[axis] - geometry.meshExtent[axis] * fraction;
}

function fractionAt(geometry, axis, sign, coordinate) {
  return (coordinate - along(geometry, axis, sign, 0)) * sign / geometry.meshExtent[axis];
}

function onGeometry(geometry, desired) {
  return nearestVoxel(geometry.occupied, desired);
}

function inBakedGrid(geometry, frame) {
  return frame?.dimensions?.every((value, i) => geometry.dimensions[i] === value);
}

function gridPoint(geometry, coordinate) {
  return coordinate.map((n, i) => geometry.bounds.min[i] + (n - geometry.gridBounds.min[i] + 0.5) * geometry.unit);
}

function sculptPoint(geometry, coordinate) {
  const point = gridPoint(geometry, coordinate);
  const placed = onGeometry(geometry, point);
  if (distance(point, placed) > geometry.unit * 3) {
    throw new Error(`Authored grip has drifted from its exported grid at ${coordinate.join(', ')}`);
  }
  return placed;
}

function authoredFraction(geometry, source, axis, sign, range, fallback) {
  if (!source) return fallback;
  const f = fractionAt(geometry, axis, sign, source[axis]);
  return f >= range[0] && f <= range[1] ? f : fallback;
}

// Prefer the occupied center of a hand-sized shaft cross-section. Search only
// the grip region so a narrow blade point cannot be mistaken for the handle.
function shaftGrip(geometry, slices, axis, sign, { preferred, range }, source) {
  const { unit, meshExtent } = geometry;
  const target = authoredFraction(geometry, source, axis, sign, range, preferred);
  const tolerance = Math.max(0.018, unit * 2);
  const candidates = slices.filter((s) => {
    const f = fractionAt(geometry, axis, sign, s.at);
    return f >= range[0] && f <= range[1];
  });
  const at = along(geometry, axis, sign, target);
  const choices = candidates.length ? candidates : [findSlice(slices, at)];
  const thinMetal = (slice) => Math.sqrt(slice.voxels.length) * unit;
  const score = (slice) => Math.abs(slice.at - at) / meshExtent[axis] + Math.max(0, thinMetal(slice) - 0.07) * 2;
  const layer = choices.reduce((best, slice) => score(slice) < score(best) ? slice : best);
  const center = midpoint(layer.min, layer.max);
  if (source && Math.abs(at - layer.at) < tolerance && distance(source, center) < tolerance) {
    return nearestVoxel(layer.voxels, source);
  }
  return nearestVoxel(layer.voxels, center);
}

function shaftAxisSign(geometry, source, axis, slices) {
  if (axis === 1) return 1;
  if (source) {
    const f = fractionAt(geometry, axis, 1, source[axis]);
    if (f > 0.06 && f < 0.3) return 1;
    if (f > 0.7 && f < 0.94) return -1;
  }
  const endCrossSection = (fraction) => findSlice(slices, along(geometry, axis, 1, fraction)).voxels.length;
  // A grounded legacy blade can have a tapered point and a broader pommel.
  return endCrossSection(0.88) <= endCrossSection(0.12) ? 1 : -1;
}

function shaftProfile(geometry, kind, twoHanded, primarySource, secondarySource) {
  const [axis, , normal] = axisOrder(geometry.meshExtent);
  const slices = slicesOf(geometry.occupied, axis);
  const sign = shaftAxisSign(geometry, primarySource, axis, slices);
  const blade = ['sword', 'greatsword', 'dagger', 'dual_blades'].includes(kind);
  const longShaft = ['staff', 'spear'].includes(kind);
  const sourceRegion = blade ? { preferred: 0.14, range: [0.08, 0.24] }
    : longShaft ? { preferred: 0.39, range: [0.18, 0.57] }
      : { preferred: 0.24, range: [0.12, 0.43] };
  const grip = shaftGrip(geometry, slices, axis, sign, sourceRegion, primarySource);
  const primaryFraction = fractionAt(geometry, axis, sign, grip[axis]);
  let secondary;
  if (twoHanded) {
    const span = geometry.meshExtent[axis];
    const gap = Math.min(blade ? 0.12 : 0.24, span * (blade ? 0.09 : 0.17));
    const requested = secondarySource ? fractionAt(geometry, axis, sign, secondarySource[axis]) : 0;
    const towardTip = requested > primaryFraction + 0.04 && requested < (blade ? 0.25 : 0.61);
    const secondaryPreferred = primaryFraction + (towardTip ? gap / span : -gap / span);
    let secondaryRange = blade ? [0.03, 0.22] : [0.05, 0.61];
    const gapFraction = Math.max(0.035 / span, gap * 0.45 / span);
    secondaryRange = towardTip
      ? [primaryFraction + gapFraction, secondaryRange[1]]
      : [secondaryRange[0], primaryFraction - gapFraction];
    if (secondaryRange[0] > secondaryRange[1]) secondaryRange = [primaryFraction + gapFraction, 0.62];
    secondary = shaftGrip(geometry, slices, axis, sign, {
      preferred: clamp(secondaryPreferred, ...secondaryRange), range: secondaryRange,
    }, secondarySource);
  }
  const end = sign > 0 ? slices.at(-1) : slices[0];
  const tip = nearestVoxel(end.voxels, midpoint(end.min, end.max));
  return { grip, secondary, axis: axisVector(axis, sign), face: axisVector(normal), tip };
}

function shieldProfile(geometry, primarySource) {
  const order = axisOrder(geometry.meshExtent);
  const normal = order[2];
  const axis = normal === 1 ? order[0] : 1;
  const rear = midpoint(geometry.bounds.min, geometry.bounds.max);
  if (primarySource && fractionAt(geometry, axis, 1, primarySource[axis]) > 0.25 &&
      fractionAt(geometry, axis, 1, primarySource[axis]) < 0.7) rear[axis] = primarySource[axis];
  const face = axisVector(normal);
  // Grip from the inside face. Prefer an authored back-side strap height, and
  // project into the actual back of the sculpture if the sidecar is stale.
  rear[normal] = along(geometry, normal, 1, 0.12);
  return { grip: onGeometry(geometry, rear), axis: axisVector(axis), face };
}

function noncombatProfile(geometry, category, primarySource, secondarySource) {
  const [axis, , normal] = axisOrder(geometry.meshExtent);
  if (category.kind === 'tool' && geometry.meshExtent[axis] > 2.4 * geometry.meshExtent[normal] &&
      geometry.meshExtent[axis] > 0.4) {
    return shaftProfile(geometry, 'tool', category.hand === 'two', primarySource, secondarySource);
  }
  const center = midpoint(geometry.bounds.min, geometry.bounds.max);
  const right = [...center];
  const left = [...center];
  const margin = Math.min(0.1, geometry.meshExtent[axis] * 0.2);
  right[axis] += margin;
  left[axis] -= margin;
  const usable = (point) => point?.every((value, index) => value > geometry.bounds.min[index] - 0.02 &&
    value < geometry.bounds.max[index] + 0.02);
  const handOffset = category.primary_side === 'left' ? left : right;
  const grip = onGeometry(geometry, usable(primarySource) ? primarySource : handOffset);
  let secondary;
  if (category.hand === 'two') {
    secondary = onGeometry(geometry, usable(secondarySource) ? secondarySource : category.primary_side === 'left' ? right : left);
    if (distance(grip, secondary) < 0.034) {
      const other = geometry.occupied.filter((v) => distance(v.point, grip) >= 0.034);
      if (other.length) secondary = nearestVoxel(other, secondary);
    }
  }
  return { grip, secondary, axis: axisVector(axis), face: axisVector(normal) };
}

function bandsOf(voxels, axis) {
  const bands = [];
  const sorted = [...voxels].sort((a, b) => a.coordinate[axis] - b.coordinate[axis]);
  let end = -Infinity;
  for (const voxel of sorted) {
    const at = voxel.coordinate[axis];
    if (at > end + 1) bands.push([]);
    bands.at(-1).push(voxel);
    end = at;
  }
  return bands.sort((a, b) => b.length - a.length);
}

function centerOf(voxels) {
  const bounds = newBounds();
  for (const voxel of voxels) extendBounds(bounds, voxel.point);
  return midpoint(bounds.min, bounds.max);
}

function bakedBowString(geometry, axis, bend, grip, back, height) {
  const transverse = AXES.find((i) => i !== axis && i !== bend);
  const columns = new Map();
  for (const cell of geometry.occupied) {
    const p = cell.point;
    if ((p[bend] - grip[bend]) * back < 0.026 ||
        Math.abs(p[transverse] - grip[transverse]) > geometry.unit * 3.1) continue;
    const key = cell.coordinate[bend] * geometry.dimensions[transverse] + cell.coordinate[transverse];
    if (!columns.has(key)) columns.set(key, []);
    columns.get(key).push(cell);
  }
  const strands = [...columns.values()].flatMap((column) => bandsOf(column, axis).filter((band) =>
    band.length > height * 0.55 && band[0].point[axis] <= grip[axis] && band.at(-1).point[axis] >= grip[axis],
  ));
  if (!strands.length) return undefined;

  // On a compound bow an auxiliary cable can be just as long as the main
  // filament. Of the comparable runs through the grip plane, use the rear one.
  const longest = Math.max(...strands.map((band) => band.length));
  const comparable = strands.filter((band) => band.length >= longest * 0.9);
  const rear = comparable.reduce((best, band) =>
    (band[0].point[bend] - best[0].point[bend]) * back > 0 ? band : best,
  )[0];
  const core = comparable.filter(([cell]) => [bend, transverse].every((i) =>
    Math.abs(cell.coordinate[i] - rear.coordinate[i]) <= 2,
  ));
  const section = newBounds();
  for (const [cell] of core) extendBounds(section, cell.point);
  const lo = midpoint(section.min, section.max);
  const hi = [...lo];
  lo[axis] = Math.max(...core.map((band) => band[0].point[axis]));
  hi[axis] = Math.min(...core.map((band) => band.at(-1).point[axis]));
  const across = [bend, transverse].map((i) => (section.max[i] - section.min[i] + geometry.unit) * 0.5);
  const radius = Math.max(geometry.unit * 1.65, Math.hypot(...across) + 0.000001);
  return { lo, hi, radius };
}

function bowProfile(geometry, primarySource) {
  const [axis, bend] = axisOrder(geometry.meshExtent);
  const slices = slicesOf(geometry.occupied, axis);
  const fraction = authoredFraction(geometry, primarySource, axis, 1, [0.41, 0.55], 0.49);
  const gripLayer = findSlice(slices, along(geometry, axis, 1, fraction));
  const [body] = bandsOf(gripLayer.voxels, bend);
  const grip = nearestVoxel(body, centerOf(body));
  const loTip = slices[Math.min(2, slices.length - 1)];
  const hiTip = slices[Math.max(0, slices.length - 3)];
  const limbLow = nearestVoxel(loTip.voxels, centerOf(loTip.voxels));
  const limbHigh = nearestVoxel(hiTip.voxels, centerOf(hiTip.voxels));
  const back = Math.sign(midpoint(limbLow, limbHigh)[bend] - grip[bend]);
  const string = bakedBowString(geometry, axis, bend, grip, back, slices.length);
  const { lo, hi } = string ?? { lo: limbLow, hi: limbHigh };
  const nock = midpoint(lo, hi);
  nock[axis] = clamp(grip[axis] + 0.06, lo[axis], hi[axis]);
  const forward = subtract(grip, nock);
  forward[axis] = 0;
  const face = Math.hypot(...forward) > geometry.unit ? normalize(forward) : axisVector(bend);
  return {
    grip, secondary: nock, axis: axisVector(axis), face, tip: hi,
    range: {
      string_tip_lo_m: vector(lo), string_tip_hi_m: vector(hi), nock_m: vector(nock),
      string_baked: Boolean(string), string_cut_radius_m: round(string?.radius ?? 0),
    },
  };
}

function mirrorScore(geometry, axis) {
  const [width, , depth] = geometry.dimensions;
  const strides = [1, width * depth, width];
  const center2 = geometry.gridBounds.min[axis] + geometry.gridBounds.max[axis];
  let count = 0;
  for (const v of geometry.occupied) {
    const mirror = v.index + (center2 - 2 * v.coordinate[axis]) * strides[axis];
    if (geometry.voxels[mirror]) count += 1;
  }
  return count / geometry.occupied.length;
}

function bakedBolt(id, geometry) {
  const bolt = SCULPTED_BOLTS[id];
  if (!bolt) return undefined;
  if (!inBakedGrid(geometry, bolt)) throw new Error(`${id}: loaded bolt calibration expects a different baked grid`);
  const crop = bolt.crop ?? [0, 0, 0];
  const point = (coordinate) => gridPoint(geometry, subtract(coordinate, crop));
  const [start, end] = bolt.track.map((coordinate) => vector(point(coordinate)));
  const boxes = bolt.boxes.map(([lo, hi]) => [
    vector(point(lo.map((n) => n - 0.5))), vector(point(hi.map((n) => n + 0.5))),
  ]);
  return {
    baked_bolt_start_m: start, baked_bolt_end_m: end,
    bolt_cut_radius_m: round(bolt.radius * geometry.unit), baked_bolt_boxes_m: boxes,
  };
}

function crossbowProfile(id, geometry, primarySource, secondarySource) {
  const authored = SCULPTED_STOCKS[id];
  const useAuthored = inBakedGrid(geometry, authored);
  const [wide, next, vertical] = axisOrder(geometry.meshExtent);
  const lateral = mirrorScore(geometry, wide) > mirrorScore(geometry, next) ? wide : next;
  const axis = useAuthored ? authored.axis : lateral === wide ? next : wide;
  const slices = slicesOf(geometry.occupied, axis);
  const limbSpan = (slice) => slice.max[lateral] - slice.min[lateral];
  const limbs = slices.reduce((best, slice) => limbSpan(slice) > limbSpan(best) ? slice : best);
  const sign = useAuthored ? authored.sign : fractionAt(geometry, axis, 1, limbs.at) > 0.5 ? 1 : -1;
  const getStockPoint = (source, preferred, range, lift) => {
    const f = authoredFraction(geometry, source, axis, sign, range, preferred);
    const layer = findSlice(slices, along(geometry, axis, sign, f));
    const center = midpoint(layer.min, layer.max);
    center[vertical] = layer.min[vertical] + lift * (layer.max[vertical] - layer.min[vertical]);
    return nearestVoxel(layer.voxels, center);
  };
  const grip = useAuthored ? sculptPoint(geometry, authored.grip) : getStockPoint(primarySource, 0.33, [0.23, 0.48], 0.3);
  const secondary = useAuthored ? sculptPoint(geometry, authored.support) : getStockPoint(secondarySource, 0.58, [0.49, 0.7], 0.28);
  const bolt = bakedBolt(id, geometry);
  const nock = bolt?.baked_bolt_start_m ?? getStockPoint(undefined, 0.56, [0.55, 0.57], 1);
  const tip = bolt?.baked_bolt_end_m ?? getStockPoint(undefined, 0.92, [0.90, 0.94], 0.72);
  if (bolt && (tip[axis] - nock[axis]) * sign <= 0) throw new Error(`${id}: baked bolt opposes the stock's direction`);
  const sortedLimbs = [...limbs.voxels].sort((a, b) => a.point[lateral] - b.point[lateral]);
  return {
    grip, secondary, tip, axis: axisVector(axis, sign), face: axisVector(vertical),
    range: {
      string_tip_lo_m: vector(sortedLimbs[0].point), string_tip_hi_m: vector(sortedLimbs.at(-1).point),
      nock_m: vector(nock), string_baked: true, ...bolt,
    },
  };
}

function connectedComponents(geometry) {
  const [width, height, depth] = geometry.dimensions;
  const strideY = width * depth;
  const cells = new Map(geometry.occupied.map((voxel) => [voxel.index, voxel]));
  const components = [];
  while (cells.size) {
    const seed = cells.values().next().value;
    cells.delete(seed.index);
    const queue = [seed];
    for (let i = 0; i < queue.length; i += 1) {
      const { coordinate: [x, y, z], index } = queue[i];
      const neighbors = [];
      if (x > 0) neighbors.push(index - 1);
      if (x + 1 < width) neighbors.push(index + 1);
      if (y > 0) neighbors.push(index - strideY);
      if (y + 1 < height) neighbors.push(index + strideY);
      if (z > 0) neighbors.push(index - width);
      if (z + 1 < depth) neighbors.push(index + width);
      for (const next of neighbors) {
        const v = cells.get(next);
        if (!v) continue;
        cells.delete(next);
        queue.push(v);
      }
    }
    components.push(queue);
  }
  return components.sort((a, b) => b.length - a.length);
}

function pairedProfile(id, geometry, primarySource, secondarySource) {
  const parts = connectedComponents(geometry);
  const separable = parts.length > 1 && parts[1].length > parts[0].length * 0.17;
  const [longest, across] = axisOrder(geometry.meshExtent);
  const split = longest === 1 ? across : longest;
  const center = midpoint(geometry.bounds.min, geometry.bounds.max)[split];
  const authored = CROSSED_BLADE_FRAMES[id];
  const useAuthored = inBakedGrid(geometry, authored);
  const groups = separable ? parts.slice(0, 2) : [
    geometry.occupied.filter((voxel) => voxel.point[split] >= center),
    geometry.occupied.filter((voxel) => voxel.point[split] < center),
  ];
  groups.sort((a, b) => centerOf(b)[split] - centerOf(a)[split]);
  const profiles = groups.map((voxels, index) => {
    const part = derivedGeometry(voxels, geometry.unit);
    const source = index === 0 ? primarySource : secondarySource;
    return shaftProfile(part, 'dual_blades', false, source);
  });
  if (useAuthored) {
    for (const [index, [x, y, z, alongGrip, angle]] of authored.handles.entries()) {
      const axis = [Math.cos(angle), 0, Math.sin(angle)];
      profiles[index] = {
        grip: sculptPoint(geometry, [x + alongGrip * axis[0], y, z + alongGrip * axis[2]]),
        axis, face: [0, 1, 0],
      };
    }
    const alignment = (p, profile) => {
      const relative = subtract(p, profile.grip);
      const length = relative.reduce((sum, n, i) => sum + n * profile.axis[i], 0);
      const lateral = Math.hypot(...relative.map((n, i) => n - profile.axis[i] * Math.max(0, length)));
      return { length, lateral };
    };
    for (const [index, profile] of profiles.entries()) {
      const other = profiles[1 - index];
      let far = 0;
      profile.tip = profile.grip;
      for (const cell of geometry.occupied) {
        const alongBlade = alignment(cell.point, profile);
        if (alongBlade.length <= far || alongBlade.lateral > alignment(cell.point, other).lateral) continue;
        far = alongBlade.length;
        profile.tip = cell.point;
      }
    }
  }
  const [primary, secondary] = profiles;
  return {
    ...primary,
    secondary: secondary.grip,
    paired: {
      paired_mesh: separable ? 'separable' : 'fused',
      secondary_axis_m: vector(secondary.axis), secondary_face_m: vector(secondary.face),
      secondary_tip_m: vector(secondary.tip),
    },
  };
}

export function readArmoryGeometry(bakeDir, record) {
  const { id } = record;
  const glb = bakedFile(bakeDir, id, 'glb', 'glb');
  const meta = JSON.parse(fs.readFileSync(bakedFile(bakeDir, id, 'meta', 'meta.json'), 'utf8'));
  if (meta.entryId !== id || meta.packId !== record.packId || meta.exportedLod !== 0) {
    throw new Error(`${id}: expected this pack's LOD0 sidecar`);
  }
  const bounds = lod0Bounds(fs.readFileSync(glb), id);
  const grid = decodeCvox(fs.readFileSync(bakedFile(bakeDir, id, 'cvox', 'cvox')));
  const dimensions = [grid.dimX, grid.dimY, grid.dimZ];
  const occupied = [];
  const gridBounds = newBounds();
  const strideY = grid.dimX * grid.dimZ;
  for (let k = 0; k < grid.cells.length; k += 1) {
    const material = grid.cells[k];
    if (material === 0) continue;
    const coordinate = [k % grid.dimX, Math.floor(k / strideY), Math.floor(k / grid.dimX) % grid.dimZ];
    extendBounds(gridBounds, coordinate);
    occupied.push({ coordinate, material: grid.palette[material - 1].semanticMaterialId, index: k });
  }
  if (!occupied.length) throw new Error(`${id}: empty CVOX occupancy`);
  const unit = grid.voxelSizeMeters;
  const meshExtent = lengths(bounds.min, bounds.max);
  const gridExtent = lengths(gridBounds.min, gridBounds.max).map((n) => (n + 1) * unit);
  if (gridExtent.some((extent, i) => Math.abs(extent - meshExtent[i]) > 0.5 * unit)) {
    throw new Error(`${id}: CVOX and LOD0 GLB extents disagree (${gridExtent} vs ${meshExtent})`);
  }
  for (const voxel of occupied) {
    voxel.point = voxel.coordinate.map((n, i) => bounds.min[i] + (n - gridBounds.min[i] + 0.5) * unit);
  }
  const relativeGlb = path.relative(bakeDir, glb).split(path.sep).join('/');
  return {
    bounds, occupied, gridBounds, dimensions, voxels: grid.cells, unit, meshExtent,
    resourcePath: `res://assets/catalog/${relativeGlb}`,
    styleVariant: meta.styleVariant,
    label: meta.nameZh,
  };
}

export function calibrateArmoryGrip(entry, category, geometry) {
  const primarySource = sourceGrip(entry, 'primaryGrip');
  const secondarySource = sourceGrip(entry, 'secondaryGrip');
  const { kind, hand } = category;
  let calibrated;
  switch (kind) {
    case 'bow': calibrated = bowProfile(geometry, primarySource); break;
    case 'crossbow': calibrated = crossbowProfile(entry.id, geometry, primarySource, secondarySource); break;
    case 'shield': calibrated = shieldProfile(geometry, primarySource); break;
    case 'dual_blades': calibrated = pairedProfile(entry.id, geometry, primarySource, secondarySource); break;
    case 'whip':
      calibrated = shaftProfile(geometry, kind, false, primarySource);
      // The handle runs along +X and the far crescent ends in a steel bevel.
      if (entry.id === 'c5_wt_wep_steppe_wolfhead_recurved_chakram_whip' &&
          inBakedGrid(geometry, { dimensions: [76, 18, 56] })) {
        calibrated.grip = sculptPoint(geometry, [24.5, 2.5, 40]);
        calibrated.axis = [1, 0, 0];
        calibrated.tip = sculptPoint(geometry, [70, 1.5, 19]);
      }
      break;
    case 'tool':
    case 'instrument': calibrated = noncombatProfile(geometry, category, primarySource, secondarySource); break;
    default: calibrated = shaftProfile(geometry, kind, hand === 'two', primarySource, secondarySource);
  }
  const { grip, secondary, axis, face, tip, range, paired } = calibrated;
  return {
    grip_m: vector(grip),
    secondary_m: vector(secondary),
    axis_m: vector(axis),
    face_m: vector(face),
    tip_m: vector(tip),
    bounds_min_m: vector(geometry.bounds.min),
    bounds_max_m: vector(geometry.bounds.max),
    ...(range ?? {}),
    ...(paired ?? {}),
  };
}
