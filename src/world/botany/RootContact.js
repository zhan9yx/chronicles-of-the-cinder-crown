// Depth is positive under water. Use the freshwater bands in
// InstancedMicroFoliage3D, including the damp bank above the reed bed.
const FLOAT_MIN = 0.04, FLOAT_MAX = 0.35;
const REED_MIN = -0.105, REED_MAX = 0.28;
// Allow subtraction noise at the band edges without admitting a bed that
// rounds above the shader's fixed end of the floating stem in float32.
const EPS = 1e-10;
const forms = new Set(['tree', 'shrub', 'stump', 'log', 'reed', 'floating']);
const finite = Number.isFinite;
const point = p => Array.isArray(p) && p.length === 3 && finite(p[0]) && finite(p[1]) && finite(p[2]);

function readSurface(sample, x, z) {
  const row = sample(x, z);
  if (row == null) return null;
  const { groundY, normal, material, waterY } = row;
  const knownMaterial = (typeof material === 'string' && material.trim()) ||
    (Number.isSafeInteger(material) && material >= 0);
  if (!knownMaterial || !finite(groundY) || !point(normal) ||
      !(waterY === null || (finite(waterY) && finite(waterY - groundY)))) return null;
  const length = Math.hypot(...normal);
  if (!finite(length) || length === 0) return null;
  // Samplers may reuse a scratch normal or the entire result row.
  return { at: [x, groundY, z], groundY, normal: normal.map(n => n / length), material, waterY };
}

function unsuitable({ form, heightM }, surface, waterlineY) {
  const { groundY, normal, waterY } = surface;
  if (normal[1] <= 0) return 'unsupported_surface';
  if (form !== 'floating' && form !== 'reed') {
    return waterY !== null && waterY >= groundY ? 'flooded' : null;
  }
  if (waterY === null) return 'no_water';
  const depth = waterY - groundY;
  if (form === 'reed') {
    return depth < REED_MIN - EPS || depth > REED_MAX + EPS || depth >= heightM
      ? 'reed_depth' : null;
  }
  if (depth < FLOAT_MIN - EPS || depth > FLOAT_MAX + EPS) return 'floating_depth';
  // One pad has one static datum. Do not bridge a drop between two pools
  // or let the bed emerge through the pad at the shallow end.
  const padDepth = waterlineY - groundY;
  if (Math.abs(waterY - waterlineY) > 0.02 + EPS ||
      padDepth < FLOAT_MIN - EPS || padDepth > FLOAT_MAX + EPS) {
    return 'split_waterline';
  }
  return null;
}

/**
 * Fit the centre and every authored root, in order, without grading the site.
 * The candidate Y is only a hint. Contact at/normal are world-space, local is
 * the fitted endpoint in plant space. Apply deltaY to the authored endpoint
 * before the placement transform, or use at directly for world-space probes.
 */
export function fitPlantRoots(habit, { at, yaw = 0, sample } = {}) {
  const { id, form, heightM, rootOffsets } = habit ?? {};
  if (typeof id !== 'string' || !id.trim() || !forms.has(form) || !finite(heightM) || heightM <= 0 ||
      !Array.isArray(rootOffsets) || !rootOffsets.length || !Array.from(rootOffsets).every(point)) {
    throw new TypeError('Invalid plant habit or root offsets');
  }
  if (typeof sample !== 'function') throw new TypeError('Expected terrain sampler');

  function reject(reason, status, where, measured) {
    const finding = { code: reason, subjectId: id, measured };
    if (where) finding.at = where;
    return { ok: false, reason, status, findings: [finding] };
  }
  if (!point(at) || !finite(yaw)) return reject('invalid_pose', 'failed', null, {});
  const [x, y, z] = at, c = Math.cos(yaw), s = Math.sin(yaw);
  const samples = new Map(), contacts = [];
  let center, anchorY;
  // -1 always probes the stem/pad centre, even for a hollow ring of roots.
  for (let i = -1; i < rootOffsets.length; i++) {
    const [u, h, v] = i < 0 ? [0, 0, 0] : rootOffsets[i];
    const wx = x + c * u + s * v, wz = z - s * u + c * v;
    const probe = { rootIndex: i };
    if (!finite(wx) || !finite(wz)) return reject('invalid_pose', 'failed', at.slice(), probe);
    const key = wx + ',' + wz;
    let surface = samples.get(key);
    if (!surface) {
      try {
        surface = readSurface(sample, wx, wz);
      } catch {
        return reject('sample_error', 'unverified', [wx, y, wz], probe);
      }
      if (!surface) return reject('unknown_surface', 'unverified', [wx, y, wz], probe);
      samples.set(key, surface);
    }
    if (i < 0) {
      center = surface;
      anchorY = form === 'floating' ? center.waterY : center.groundY;
    }
    const reason = unsuitable(habit, surface, center.waterY);
    if (reason) {
      const { groundY, waterY, normal, material } = surface;
      return reject(reason, 'failed', surface.at, { ...probe, groundY, waterY, normal, material,
        waterlineY: center.waterY, depthM: waterY === null ? null : waterY - groundY });
    }
    if (i < 0) continue;
    const localY = surface.groundY - anchorY;
    if (!finite(localY) || !finite(localY - h)) return reject('invalid_pose', 'failed', surface.at, probe);
    contacts.push({ ...surface, local: [u, localY, v], deltaY: localY - h });
  }
  return { ok: true, status: 'passed', findings: [], at: [x, anchorY, z],
    contacts, waterlineY: center.waterY, center };
}
