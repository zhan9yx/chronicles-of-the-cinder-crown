const { abs, min, max, sin, cos, hypot } = Math;
const finite = Number.isFinite;
const positive = n => finite(n) && n > 0;
const point = p => Array.isArray(p) && p.length === 3 && finite(p[0]) && finite(p[1]) && finite(p[2]);
const invalid = () => ({ ok: false, reason: 'invalid_plan' });

function smooth(t) {
  t = min(1, max(0, t));
  return t * t * (3 - 2 * t);
}

// Intersect the headland with the complement of a through tunnel. Below
// the spring line the sides continue down to a separate, submerged bed.
function arch(f, p, u, v, h, layer) {
  if (!positive(f.radiusM) || !positive(f.riseM) || !positive(f.heightM) ||
    !positive(f.thicknessM) || !positive(f.bedDepthM) || !Array.isArray(f.coral)) return null;
  const x = u / f.halfWidthM, z = v / f.thicknessM;
  const tideCut = 1 - smooth(abs(h) / (f.bedDepthM * 0.65));
  const ripple = sin(z * 4 + f.phase);
  const lip = 1 + 0.04 * ripple + 0.025 * layer + 0.08 * tideCut;
  const curve = hypot(u / f.radiusM + 0.05 * ripple, max(0, h) / f.riseM);
  const tunnel = (lip - curve) * min(f.radiusM, f.riseM);
  const flank = abs(u) - f.halfWidthM * (0.78 - 0.1 * z * z + 0.025 * layer - 0.04 * tideCut);
  const face = abs(v) - f.thicknessM * (0.94 - 0.32 * x * x + 0.04 * layer + 0.03 * sin(9 * x + f.phase));
  const crown = h - f.heightM * (0.97 - 0.24 * x * x - 0.16 * z * z + 0.025 * sin(12 * x + f.phase));
  const bed = h + f.bedDepthM * (1 - 0.15 * smooth(abs(x)) + 0.04 * ripple);
  let distanceM = min(bed, max(tunnel, flank, face, crown));
  let material = f.waterY !== null && h < 0.22 ? 'tidal_limestone' : layer > 0.45 ? 'chalk' : 'limestone';

  // Compact support lets the whole dry part of a chunk skip the coral list.
  if (h >= 0 || h <= -f.bedDepthM) return { distanceM, material };
  for (const colony of f.coral) {
    if (!point(colony?.at) || !point(colony.radii)) return null;
    const [a, b, c] = colony.at, [rx, ry, rz] = colony.radii;
    const r = min(rx, ry, rz);
    if (r <= 0) return null;
    const dy = (p[1] - b) / ry;
    if (abs(dy) >= 2 || abs(p[0] - a) >= 2 * rx || abs(p[2] - c) >= 2 * rz) continue;
    const norm = hypot((p[0] - a) / rx, dy, (p[2] - c) / rz);
    if (norm >= 2) continue;
    // Preserve the zero set and approach the host field continuously at the cutoff.
    const d = (norm - 1) * r / min(1, 2 - norm);
    if (d < distanceM) {
      distanceM = d;
      if (d <= 0) material = 'coral';
    }
  }
  return { distanceM, material };
}

function mesa(f, u, v, h, layer) {
  if (!positive(f.heightM) || !positive(f.headM) || !positive(f.tailM) ||
    !positive(f.spanM) || !finite(f.undercut) || abs(f.finSide) !== 1) return null;
  const t = h / f.heightM;
  const lee = smooth(v / f.tailM);
  const windward = smooth(-v / f.headM);
  // Softer strata recess most on the exposed nose. The cap and a shorter
  // companion fin survive above the fluted neck, both trailing downwind.
  const neck = (1 - smooth(abs(t - 0.3) / 0.32)) * f.undercut;
  const flutes = cos(3.2 * u + f.phase + t) * windward;
  const cut = neck * (0.6 + 0.65 * windward) + 0.042 * layer + 0.034 * flutes;
  const across = abs(u + 0.04 * f.spanM * sin(0.4 * v + f.phase));
  const width = f.spanM * (1 - cut - 0.52 * lee - 0.17 * windward);
  const nose = -v - f.headM * (1 - cut - 0.18 * (u / f.spanM) ** 2);
  const tail = v - f.tailM * (1 - 0.26 * t - 0.08 * neck);
  const top = h - f.heightM * (0.97 - 0.56 * lee + 0.023 * sin(0.8 * v + f.phase));
  const ridge = max(across - width, nose, tail, top);
  const fin = max(abs(u - f.finSide * 0.65 * f.halfWidthM) - f.spanM * (0.28 - 0.34 * t - 0.09 * lee),
    -v - f.headM * 0.61, v - f.tailM * 0.75, h - f.heightM * (0.46 - 0.24 * lee));
  const distanceM = min(h, ridge, fin);
  const material = distanceM === h ? 'sand' : t > 0.84 ? 'caprock' :
    layer > 0.38 ? 'ironstone' : layer < -0.42 ? 'ochre' : 'sandstone';
  return { distanceM, material };
}

function sectionAt(f, u, v) {
  const rows = f.sections;
  if (!positive(f.wallM) || !Array.isArray(rows) || rows.length < 7 || (rows.length - 1) % 3) return null;
  let i = 1;
  while (i + 1 < rows.length && v > rows[i]?.alongM) i++;
  const a = rows[i - 1], b = rows[i];
  if (!a || !b || !(b.alongM > a.alongM) || !(a.y > b.y)) return null;
  const t = min(1, max(0, (v - a.alongM) / (b.alongM - a.alongM)));
  const level = a.y + t * (b.y - a.y);
  const width = a.halfWidthM + t * (b.halfWidthM - a.halfWidthM);
  const depth = a.depthM + t * (b.depthM - a.depthM);
  const offset = u - (a.acrossM + t * (b.acrossM - a.acrossM));
  const lateral = abs(offset);
  if (!positive(width) || !positive(depth) || !finite(lateral)) return null;
  return { level, depth, lateral, width, offset };
}

// Water and bed use the same signed downstream coordinate, including bends.
export function gorgeWaterSection(plan, x, z, haloM = 0) {
  const f = plan.features;
  if (plan.kind !== 'gorge' || f.waterY === null) return null;
  const [dx, dz] = f.axisXZ;
  const u = (x - plan.center[0]) * dz - (z - plan.center[2]) * dx;
  const v = (x - plan.center[0]) * dx + (z - plan.center[2]) * dz;
  // Include a short spring and outlet pool. At a bend the perpendicular
  // bank probe straddles the end station, even in a continuous stream.
  if (Math.abs(v) > 0.8 * f.halfDepthM + haloM) return null;
  const section = sectionAt(f, u, v);
  if (!section || section.lateral >= section.width + haloM) return null;
  return section;
}

export function gorgeWaterAt(plan, x, z) {
  return gorgeWaterSection(plan, x, z)?.level ?? null;
}

function gorge(f, u, v, y, layer) {
  const rows = f.sections;
  const section = sectionAt(f, u, v);
  if (!section) return null;
  const { level, depth, lateral, width } = section;
  if (lateral <= width) {
    const bed = level - depth * (1 - smooth((lateral / width - 0.4) / 0.6));
    return { distanceM: y - bed, material: f.waterY === null ? 'scree' : 'river_gravel' };
  }

  // The banks follow the overall grade past each drop, leaving a continuous
  // shelf between the scoured pool rim and the outer cliffs.
  const first = rows[0], last = rows[rows.length - 1];
  if (!first || !last) return null;
  const reach = min(1, max(0, (v - first.alongM) / (last.alongM - first.alongM)));
  const drop = first.y - last.y;
  const falls = (rows.length - 1) / 3;
  const bench = first.y + 0.3 + min(0, drop * (0.6 / falls - reach));
  const bank = level + (bench - level) * smooth((lateral - width) / (0.09 * f.halfWidthM));
  const cliff = smooth((lateral / f.halfWidthM - 0.54 + 0.032 * sin(v * 0.55 + f.phase)) / 0.19);
  const rim = first.y + f.wallM * (0.9 + 0.08 * sin(v * 0.33 + u * 0.25 + f.phase));
  const height = bank + (rim - bank) * cliff;
  return { distanceM: y - height, material: layer > 0.15 ? 'slate' : 'granite' };
}

/**
 * Signed implicit field in world metres. Negative is solid. Distances are
 * for density interpolation, not exact ray marching steps on eroded faces.
 * No random draws, mutable caches, chunk coordinates or LOD inputs.
 */
export function sampleWonder(plan, p) {
  if (!point(p)) return { ok: false, reason: 'invalid_point' };
  const f = plan?.features;
  if (!f || !point(plan.center) || !point(plan.extent) || !Array.isArray(f.axisXZ) || f.axisXZ.length !== 2 ||
    !positive(f.halfWidthM) || !positive(f.halfDepthM) || !positive(f.layerM) || !finite(f.phase) ||
    (f.waterY !== null && !finite(f.waterY))) return invalid();
  const [ex, ey, ez] = plan.extent, [dx, dz] = f.axisXZ;
  if (min(ex, ey, ez) <= 0 || !finite(dx) || !finite(dz) || abs(dx * dx + dz * dz - 1) > 1e-8) return invalid();
  const x = p[0] - plan.center[0], y = p[1] - plan.center[1], z = p[2] - plan.center[2];
  const u = x * dz - z * dx, v = x * dx + z * dz;
  const edge = max(abs(x) - ex, abs(y) - ey, abs(z) - ez, abs(u) - f.halfWidthM, abs(v) - f.halfDepthM);
  if (!finite(edge)) return { ok: false, reason: 'invalid_point' };
  // A decimal face transformed to world space and back can land a few
  // floating-point steps inside the box. Give both chunks exact zero weight.
  const tolerance = 4 * Number.EPSILON * max(ex, ey, ez, abs(p[0]), abs(p[1]), abs(p[2]));
  if (edge >= -tolerance) {
    if (plan.kind !== 'arch' && plan.kind !== 'mesa' && plan.kind !== 'gorge') return invalid();
    return { distanceM: max(0, edge), material: 'air', blend: 0 };
  }

  // Warped bedding planes drive both the erosion and the exposed material.
  const layer = sin((y + 0.14 * sin(0.4 * u + f.phase) + 0.045 * v) * (2 * Math.PI / f.layerM) + f.phase);
  let sample;
  switch (plan.kind) {
    case 'arch': sample = arch(f, p, u, v, p[1] - (f.waterY ?? plan.center[1]), layer); break;
    case 'mesa': sample = mesa(f, u, v, y, layer); break;
    case 'gorge': sample = gorge(f, u, v, p[1], layer); break;
    default: return invalid();
  }
  if (!finite(sample?.distanceM)) return invalid();
  // A product of cubic fades has zero slope at faces, edges and corners.
  const blend = smooth(5 * (1 - abs(u) / f.halfWidthM)) * smooth(5 * (1 - abs(v) / f.halfDepthM)) *
    smooth(5 * (1 - abs(y) / ey));
  return { distanceM: max(edge, sample.distanceM), material: sample.material, blend };
}
