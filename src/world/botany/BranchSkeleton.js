const tau = 2 * Math.PI;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const unit = n => Number.isFinite(n) && n >= 0 && n <= 1;
const metres = n => Number.isFinite(n) && n >= 0.001 && n <= 10000;
const clumps = ['shrub', 'reed', 'floating'];
const fields = ['id', 'form', 'heightM', 'radiusM', 'firstBranchM', 'rootOffsets', 'branchCount', 'leafDensity', 'flex'];

function check(ok, field) {
  if (!ok) throw new TypeError('Branch skeleton: ' + field);
}

function dataField(data, key) {
  const field = Object.getOwnPropertyDescriptor(data, key);
  return field?.enumerable && Object.hasOwn(field, 'value');
}

function list(data, min, max, name) {
  check(Array.isArray(data) && Object.getPrototypeOf(data) === Array.prototype &&
    data.length >= min && data.length <= max && Reflect.ownKeys(data).length === data.length + 1, name);
  for (let i = 0; i < data.length; i++) check(dataField(data, i), name);
}

function validate(habit) {
  check(habit && Object.getPrototypeOf(habit) === Object.prototype &&
    Reflect.ownKeys(habit).length === fields.length && fields.every(key => dataField(habit, key)), 'habit');
  const { id, form, heightM, radiusM, firstBranchM, rootOffsets, branchCount, leafDensity, flex } = habit;
  check(typeof id === 'string' && id.length > 0 && id === id.trim(), 'id');
  check(['tree', 'stump', 'log', ...clumps].includes(form), 'form');
  check(metres(heightM) && metres(radiusM), 'size');
  check(form === 'tree' ? metres(firstBranchM) && firstBranchM <= heightM - 0.001 : firstBranchM === 0,
    'firstBranchM');
  check(Number.isInteger(branchCount) && branchCount >= 0 && branchCount <= 256, 'branchCount');
  check(unit(leafDensity) && unit(flex), 'leafDensity or flex');
  list(rootOffsets, 1, 256, 'rootOffsets');
  if (clumps.includes(form)) check(rootOffsets.length === branchCount, 'growth points');
  if (form === 'log') check(rootOffsets.length === 2, 'log supports');
  const seen = new Set();
  for (const p of rootOffsets) {
    list(p, 3, 3, 'root coordinate');
    check(p.every(n => Number.isFinite(n) && Math.abs(n) <= 30000) && p[1] === 0, 'root coordinate');
    const key = p[0] + ',' + p[2];
    check(!seen.has(key), 'duplicate root');
    seen.add(key);
  }
  if (form === 'log') {
    const [a, b] = rootOffsets;
    check(Math.hypot(a[0] - b[0], a[2] - b[2]) >= 0.001, 'log length');
  }
}

class DrawError extends Error {}

function stream(rng, label) {
  let child;
  return () => {
    try {
      child ??= rng.fork(label);
      if (child !== rng) {
        const t = child.nextFloat();
        if (unit(t) && t < 1) return t;
      }
    } catch (cause) {
      throw new DrawError(label, { cause });
    }
    throw new DrawError(label);
  };
}

function offset([x, y, z], angle, reach, rise) {
  return [x + Math.cos(angle) * reach, y + rise, z + Math.sin(angle) * reach];
}

// Emit parents first. Copy coordinates so a consumer can transform one
// primitive without also transforming neighbours or the habit's contacts.
function writer(segments, clusters) {
  function limb(id, parent, to, radiusM, start = [0, 0, 0]) {
    const from = parent ? parent.to : start;
    const row = { id, parentId: parent?.id ?? null, from: [...from], to: [...to], radiusM };
    segments.push(row);
    return row;
  }
  function cluster(segment, ...radii) {
    clusters.push({ at: [...segment.to], radii, segmentId: segment.id });
  }
  return { limb, cluster };
}

// Buttresses descend from a single collar. The first vertical piece also
// provides the full basal section for a trunk collider.
function collar({ rootOffsets }, { limb, shape }, height, radius) {
  const base = limb('trunk:0', null, [0, height, 0], radius);
  rootOffsets.forEach((point, i) => {
    limb('root:' + i, base, point, radius * (0.28 + 0.26 * shape()));
  });
  return base;
}

// Sparse tips leave real gaps. Distant foliage occupies the same terminal
// sites. Only fine offshoots draw from the separate detail stream.
function spray(ctx, tip, angle, width, aspect, leader = false) {
  const { cover, foliage, detail, limb, cluster } = ctx;
  if (cover === 0 || (!leader && foliage() >= cover)) return;
  const size = width * (0.55 + 0.45 * foliage()) * (0.6 + 0.4 * cover);
  cluster(tip, size, size * aspect, size * (0.64 + 0.55 * foliage()));
  if (!detail) return;
  const count = 1 + Math.floor(cover * (1 + 2 * detail()));
  for (let i = 0; i < count; i++) {
    const azimuth = angle + i * goldenAngle + detail() - 0.5;
    const rise = size * aspect * (leader ? -0.8 : 0.8) * detail();
    const end = offset(tip.to, azimuth, size * (0.62 + 0.54 * detail()), rise);
    const twig = limb(tip.id + '/twig:' + i, tip, end, tip.radiusM * 0.28);
    cluster(twig, size * 0.48, size * aspect * 0.54, size * 0.36);
  }
}

function tree(habit, ctx) {
  const { heightM: height, radiusM: radius, firstBranchM: first, branchCount } = habit;
  const { shape, limb } = ctx;
  const span = height - first;
  // Crown aspect blends narrow, drooping whorls into ascending open forks.
  // No species name or visual asset is needed after the habit is sampled.
  const broad = Math.max(0, Math.min(1, (radius / span - 0.19) / 0.34));
  const girth = Math.min(0.042 * height, 0.17 * radius) * (0.64 + 0.36 * shape());
  const lean = shape() * tau;
  const drift = Math.min(radius * 0.2, height * 0.07) * shape();
  const phase = shape() * tau;
  const arms = 1 + Math.floor((1 - broad) * (3 + 2 * shape()));
  const tiers = Math.ceil(branchCount / arms);
  let trunk = collar(habit, ctx, Math.min(first * 0.5, girth * 1.6), girth);
  for (let level = 0; level < tiers; level++) {
    const t = level === 0 ? 0 : (level + 0.36 * (shape() - 0.5)) / tiers;
    const y = first + t * span;
    const spine = offset([0, y, 0], lean, drift * y / height, 0);
    const bend = drift * 0.32 * Math.sin(t * tau);
    trunk = limb('trunk:' + (level + 1), trunk, offset(spine, lean + Math.PI / 2, bend, 0),
      girth * (1 - 0.75 * y / height));
    const count = Math.min(arms, branchCount - level * arms);
    const envelope = radius * Math.pow(1 - t, 0.8 - 0.46 * broad);
    for (let j = 0; j < count; j++) {
      const id = 'branch:' + (level * arms + j);
      const angle = phase + level * goldenAngle + j * tau / count + 0.58 * (shape() - 0.5);
      const reach = envelope * (0.54 + 0.32 * shape());
      const lift = broad * (height - y) * (0.21 + 0.32 * shape());
      const drop = (1 - broad) * Math.min(y * 0.48, reach * (0.16 + 0.23 * shape()));
      const elbow = offset(trunk.to, angle, reach * 0.48, lift * 0.62 - drop * 0.22);
      const arm = limb(id, trunk, elbow, trunk.radiusM * (0.32 + 0.33 * shape()));
      const end = offset(elbow, angle + 0.48 * (shape() - 0.5), reach * 0.52, lift * 0.38 - drop * 0.78);
      const tip = limb(id + '/tip', arm, end, arm.radiusM * 0.57);
      const width = Math.min(reach * 0.36, (height - y) * 0.33, end[1] * 0.68);
      spray(ctx, tip, angle, width, 0.33 + 0.42 * broad);
      const forks = Math.floor(shape() * (2 + broad));
      for (let k = 0; k < forks; k++) {
        const azimuth = angle + (k ? -1 : 1) * (0.52 + shape() * 0.9);
        const point = offset(elbow, azimuth, reach * (0.23 + 0.21 * shape()), (lift - drop) * 0.31);
        const fork = limb(id + '/fork:' + k, arm, point, arm.radiusM * 0.42);
        spray(ctx, fork, azimuth, width * 0.82, 0.4 + 0.34 * broad);
      }
    }
  }
  const apex = limb('leader', trunk, offset([0, height, 0], lean, drift, 0), girth * 0.18);
  spray(ctx, apex, phase, Math.min(radius * 0.26, span * 0.16), 1.1, true);
}

function clump(habit, ctx) {
  const { heightM, radiusM, rootOffsets, form } = habit;
  const { limb, cluster, shape, foliage, detail, cover } = ctx;
  const spacing = radiusM / Math.sqrt(rootOffsets.length);
  const shrub = form === 'shrub';
  for (const [i, point] of rootOffsets.entries()) {
    const id = 'stem:' + i;
    const angle = Math.atan2(point[2], point[0]) + shape() - 0.5;
    const h = heightM * (i === 0 ? 1 : 0.52 + 0.48 * shape());
    if (form === 'floating') {
      // A petiole runs out to the pad on the still-water plane. Bed depth
      // and the actual waterline can only be resolved by the site sampler.
      const end = offset(point, angle, spacing * (0.12 + 0.16 * shape()), -point[1]);
      const petiole = limb(id, null, end, spacing * 0.023, point);
      if (cover > 0 && (i === 0 || foliage() < cover)) {
        const pad = spacing * (0.27 + 0.34 * foliage());
        cluster(petiole, pad, Math.min(pad * 0.04, h * 0.1), pad * 0.91);
        if (i === 0 || foliage() < cover * 0.18) {
          const blossom = limb(id + '/bloom', petiole, offset(end, angle, pad * 0.2, h), pad * 0.05);
          cluster(blossom, pad * 0.41, pad * 0.27, pad * 0.41);
        }
      }
      continue;
    }
    const reach = radiusM * (shrub ? 0.34 : 0.14) * (0.5 + 0.5 * shape());
    const thickness = Math.min(h, spacing) * (shrub ? 0.069 : 0.034) * (0.74 + 0.26 * shape());
    const joint = offset(point, angle, reach * 0.28, h * 0.55);
    const stem = limb(id, null, joint, thickness, point);
    const tip = limb(id + '/tip', stem, offset(joint, angle, reach * 0.72, h * 0.45), thickness * 0.62);
    if (shrub) {
      const side = angle + (shape() < 0.5 ? -1 : 1) * (0.7 + shape());
      const spur = limb(id + '/spur', stem, offset(joint, side, reach, h * 0.22), thickness * 0.54);
      const width = Math.min(spacing * 0.88, h * 0.35);
      spray(ctx, spur, side, width, 0.58);
      spray(ctx, tip, angle, width, 0.82, i === 0);
    } else if (cover > 0 && (i === 0 || foliage() < cover)) {
      const head = Math.min(h * 0.09, spacing * 0.34);
      cluster(tip, head * 0.24, head, head * 0.24);
      const blades = detail ? 1 + Math.floor(cover * (1 + 2 * detail())) : 0;
      for (let j = 0; j < blades; j++) {
        const end = offset(joint, angle + j * goldenAngle, reach * (0.65 + detail()), h * (0.16 + 0.2 * detail()));
        const blade = limb(id + '/blade:' + j, stem, end, thickness * 0.28);
        cluster(blade, thickness, h * 0.065, thickness * 0.52);
      }
    }
  }
}

// Split the wood axis at bracket sites. Each shelf grows from an exact
// joint to the bark, so a cap never hangs in space or sits inside the bole.
function deadwood(habit, ctx) {
  const { form, rootOffsets, radiusM, heightM, branchCount } = habit;
  const { limb, cluster, shape, cover, foliage, detail } = ctx;
  const log = form === 'log';
  const radius = log ? heightM / 2 : radiusM;
  let wood = log ? null : collar(habit, ctx, heightM * 0.2, radius);
  const axisPoint = ([x,y,z]) => [x, y + radius, z];
  const start = log ? axisPoint(rootOffsets[0]) : wood.to;
  const end = log ? axisPoint(rootOffsets[1]) : [0, heightM, 0];
  const axis = Math.atan2(end[2] - start[2], end[0] - start[0]);
  const phase = shape() * tau;
  for (let i = 0; i < branchCount; i++) {
    const t = (i + 0.2 + 0.6 * shape()) / branchCount;
    const joint = start.map((v, j) => v + (end[j] - v) * t);
    wood = limb('wood:' + i, wood, joint, radius, start);
    if (cover === 0 || (i && foliage() >= cover)) continue;
    const angle = log ? axis + (shape() < 0.5 ? -1 : 1) * Math.PI / 2 : phase + i * goldenAngle;
    const pitch = log ? shape() * 1.16 : 0;
    const bark = offset(joint, angle, radius * Math.cos(pitch), radius * Math.sin(pitch));
    const size = Math.min(radius, radiusM) * (0.24 + 0.28 * foliage());
    const shelf = limb('shelf:' + i, wood, bark, size * 0.2);
    cluster(shelf, size, size * 0.21, size * 0.83);
    if (detail && detail() < cover) {
      const next = limb(shelf.id + '/bud', shelf, offset(bark, angle, size * 0.36, size * 0.28), size * 0.12);
      cluster(next, size * 0.64, size * 0.14, size * 0.56);
    }
  }
  limb('wood:end', wood, end, radius, start);
}

/**
 * Segments use IDs local to the placement. Null parents start at a collar,
 * a clonal growth point or the first log support. LOD 0 adds leaf detail,
 * LOD 1 and 2 retain the same load-bearing skeleton and terminal sites.
 */
export function buildBranchSkeleton(habit, { rng, lod = 0, contacts } = {}) {
  validate(habit);
  if (contacts !== undefined) {
    check(Array.isArray(contacts) && contacts.length === habit.rootOffsets.length, 'contacts');
    const rootOffsets = habit.rootOffsets.map(([x, , z], i) => {
      const point = contacts[i]?.local;
      check(point?.[0] === x && point[2] === z && Number.isFinite(point[1]), 'contact position');
      return [x, point[1], z];
    });
    habit = { ...habit, rootOffsets };
  }
  check([0, 1, 2, 'near', 'far'].includes(lod), 'lod');
  check(typeof rng?.fork === 'function', 'rng.fork');
  const segments = [], clusters = [];
  const key = 'skeleton/' + habit.form + '/' + habit.id + '/';
  const ctx = {
    ...writer(segments, clusters),
    cover: habit.leafDensity,
    shape: stream(rng, key + 'shape'),
    foliage: stream(rng, key + 'foliage'),
    detail: lod === 0 || lod === 'near' ? stream(rng, key + 'detail') : null,
  };
  try {
    if (habit.form === 'tree') tree(habit, ctx);
    else if (clumps.includes(habit.form)) clump(habit, ctx);
    else deadwood(habit, ctx);
    return { segments, clusters };
  } catch (error) {
    if (error instanceof DrawError) return { ok: false, reason: 'skeleton_rng' };
    throw error;
  }
}
