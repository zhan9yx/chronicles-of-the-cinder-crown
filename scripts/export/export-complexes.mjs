#!/usr/bin/env node
/**
 * @file scripts/export/export-complexes.mjs
 * Deterministic exporter for all 22 `cx_*.js` complex architecture prototypes
 * grounded in `docs/city_bibles/pilot/site_plan_metrics.json` (Blueprint §3.5 407B).
 *
 * Strictly read-only against `src/content/packs/complex_prototypes/**` and
 * `docs/city_bibles/pilot/site_plan_metrics.json`.
 * Emits `rust/seed_core/fixtures/native/407b.json` with SHA-256.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const SCHEMA_VERSION_407B = 'complex_fit_v1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const PROTOTYPES_DIR = path.join(REPO_ROOT, 'src', 'content', 'packs', 'complex_prototypes');
const SITE_PLAN_METRICS_PATH = path.join(
  REPO_ROOT,
  'docs',
  'city_bibles',
  'pilot',
  'site_plan_metrics.json'
);
const DEFAULT_OUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '407b.json'
);

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function transverseAxes(axis) {
  if (axis === 'X') return ['Y', 'Z'];
  if (axis === 'Y') return ['X', 'Z'];
  if (axis === 'Z') return ['X', 'Y'];
  throw new RangeError(`Invalid axis: ${axis}`);
}

function axisIndex(axis) {
  return axis === 'X' ? 0 : axis === 'Y' ? 1 : 2;
}

export function cellBoundsMm(cell) {
  const [sx, sy, sz] = cell.size_mm;
  if (sx <= 0 || sy <= 0 || sz <= 0) return null;
  const [px, py, pz] = cell.position_mm;
  const minX = px - Math.trunc(sx / 2);
  const minY = py;
  const minZ = pz - Math.trunc(sz / 2);
  return {
    min_mm: [minX, minY, minZ],
    max_mm: [minX + sx, minY + sy, minZ + sz],
  };
}

function aabbStrictlyOverlaps(a, b) {
  return (
    a.min_mm[0] < b.max_mm[0] &&
    a.max_mm[0] > b.min_mm[0] &&
    a.min_mm[1] < b.max_mm[1] &&
    a.max_mm[1] > b.min_mm[1] &&
    a.min_mm[2] < b.max_mm[2] &&
    a.max_mm[2] > b.min_mm[2]
  );
}

/**
 * Pure JS reference `mate(a, b, axis) -> Joint | Gap` matching `seed_core::complex_fit::mate`.
 */
export function mateCells(a, b, axis) {
  const [uAxis, vAxis] = transverseAxes(axis);
  const ax = axisIndex(axis);
  const u = axisIndex(uAxis);
  const v = axisIndex(vAxis);
  const ba = cellBoundsMm(a);
  const bb = cellBoundsMm(b);
  if (!ba || !bb) {
    return {
      kind: 'gap',
      a_id: a.id,
      b_id: b.id,
      axis,
      reason: 'invalid_bounds',
      delta_mm: 0,
      u_axis: uAxis,
      v_axis: vAxis,
      span_u_mm: [0, 0],
      span_v_mm: [0, 0],
    };
  }
  const spanU = [Math.max(ba.min_mm[u], bb.min_mm[u]), Math.min(ba.max_mm[u], bb.max_mm[u])];
  const spanV = [Math.max(ba.min_mm[v], bb.min_mm[v]), Math.min(ba.max_mm[v], bb.max_mm[v])];

  if (bb.max_mm[ax] === ba.min_mm[ax] || bb.max_mm[ax] < ba.min_mm[ax]) {
    return {
      kind: 'gap',
      a_id: a.id,
      b_id: b.id,
      axis,
      reason: 'reversed_facing',
      delta_mm: bb.min_mm[ax] - ba.max_mm[ax],
      u_axis: uAxis,
      v_axis: vAxis,
      span_u_mm: spanU,
      span_v_mm: spanV,
    };
  }
  if (ba.max_mm[ax] < bb.min_mm[ax]) {
    return {
      kind: 'gap',
      a_id: a.id,
      b_id: b.id,
      axis,
      reason: 'disjoint_on_axis',
      delta_mm: bb.min_mm[ax] - ba.max_mm[ax],
      u_axis: uAxis,
      v_axis: vAxis,
      span_u_mm: spanU,
      span_v_mm: spanV,
    };
  }
  if (ba.max_mm[ax] > bb.min_mm[ax]) {
    return {
      kind: 'gap',
      a_id: a.id,
      b_id: b.id,
      axis,
      reason: 'overlap_on_axis',
      delta_mm: bb.min_mm[ax] - ba.max_mm[ax],
      u_axis: uAxis,
      v_axis: vAxis,
      span_u_mm: spanU,
      span_v_mm: spanV,
    };
  }
  if (spanU[0] >= spanU[1] || spanV[0] >= spanV[1]) {
    return {
      kind: 'gap',
      a_id: a.id,
      b_id: b.id,
      axis,
      reason: 'transverse_span_disjoint',
      delta_mm: 0,
      u_axis: uAxis,
      v_axis: vAxis,
      span_u_mm: spanU,
      span_v_mm: spanV,
    };
  }
  return {
    kind: 'joint',
    a_id: a.id,
    b_id: b.id,
    axis,
    plane_mm: ba.max_mm[ax],
    u_axis: uAxis,
    v_axis: vAxis,
    span_u_mm: spanU,
    span_v_mm: spanV,
  };
}

export function validateComplexSiteJs(cells, approvedRepeatKeys = new Set()) {
  const errors = [];
  const joints = [];
  const seen = new Set();
  const bounds = [];

  for (const c of cells) {
    if (!c.id || seen.has(c.id)) errors.push(`duplicate or empty cell id '${c.id}'`);
    seen.add(c.id);
    const b = cellBoundsMm(c);
    if (!b) errors.push(`invalid dimensions on cell '${c.id}'`);
    if (c.floor_index > 0 && c.repeat_params) {
      for (const k of Object.keys(c.repeat_params)) {
        if (!approvedRepeatKeys.has(k)) {
          errors.push(`unapproved repeat-floor parameter '${k}' on cell '${c.id}'`);
        }
      }
    }
    bounds.push(b);
  }

  for (let i = 0; i < cells.length; i += 1) {
    for (let j = i + 1; j < cells.length; j += 1) {
      if (bounds[i] && bounds[j] && aabbStrictlyOverlaps(bounds[i], bounds[j])) {
        errors.push(`site overlap between '${cells[i].id}' and '${cells[j].id}'`);
        continue;
      }
      for (const axis of ['X', 'Y', 'Z']) {
        const fwd = mateCells(cells[i], cells[j], axis);
        if (fwd.kind === 'joint') joints.push(fwd);
        else {
          const rev = mateCells(cells[j], cells[i], axis);
          if (rev.kind === 'joint') joints.push(rev);
        }
      }
    }
  }
  return { ok: errors.length === 0, module_count: cells.length, joints, errors };
}

/**
 * Statically extracts `MODULE_ID`, `planId`, `moduleId`, `sizeM`, and portal count
 * from each of the 22 `cx_*.js` prototype files without mutating or executing packs.
 */
export function scanComplexPrototypes(repoRoot = REPO_ROOT) {
  const dir = path.join(repoRoot, 'src', 'content', 'packs', 'complex_prototypes');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('cx_') && f.endsWith('.js'))
    .sort();

  return files.map((filename) => {
    const relPath = `src/content/packs/complex_prototypes/${filename}`;
    const src = fs.readFileSync(path.join(dir, filename), 'utf8');
    const modIdMatch = src.match(/const\s+MODULE_ID\s*=\s*'([^']+)'/);
    const planIdMatch = src.match(/planId\s*:\s*'([^']+)'/);
    const subModMatch = src.match(/moduleId\s*:\s*'([^']+)'/);
    const sizeMatch = src.match(/sizeM\s*:\s*Object\.freeze\(\[\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\]\)/);
    const portalFaces = [...src.matchAll(/face\s*:\s*'([+-][XYZ])'/g)].map((m) => m[1]);

    const sizeM = sizeMatch
      ? [Number(sizeMatch[1]), Number(sizeMatch[2]), Number(sizeMatch[3])]
      : [8, 4, 8];

    return {
      prototype_id: modIdMatch ? modIdMatch[1] : filename.replace(/\.js$/, ''),
      source_path: relPath,
      plan_id: planIdMatch ? planIdMatch[1] : 'unknown',
      module_role: subModMatch ? subModMatch[1] : 'unknown',
      size_m: sizeM,
      size_mm: sizeM.map((v) => Math.round(v * 1000)),
      portal_faces: portalFaces,
    };
  });
}

export function buildFixture407b(repoRoot = REPO_ROOT) {
  const prototypes = scanComplexPrototypes(repoRoot);
  const metrics = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, 'docs', 'city_bibles', 'pilot', 'site_plan_metrics.json'),
      'utf8'
    )
  );

  const planCounts = {};
  for (const p of prototypes) {
    planCounts[p.plan_id] = (planCounts[p.plan_id] || 0) + 1;
  }

  // 2-story corner assembly (4 modules: lobby, east turn, upper gallery above lobby, upper suite above turn).
  const twoStoryCornerCells = [
    {
      id: 'hotel_f0_lobby',
      prototype_id: 'cx_courtyard_hotel_lobby',
      plan_id: 'courtyard_hotel',
      position_mm: [0, 0, 0],
      size_mm: [8000, 4000, 8000],
      floor_index: 0,
      rot_y_deg: 0,
      repeat_params: {},
    },
    {
      id: 'hotel_f0_turn',
      prototype_id: 'cx_courtyard_hotel_turn',
      plan_id: 'courtyard_hotel',
      position_mm: [8000, 0, 0],
      size_mm: [8000, 4000, 8000],
      floor_index: 0,
      rot_y_deg: 0,
      repeat_params: {},
    },
    {
      id: 'hotel_f1_gallery',
      prototype_id: 'cx_courtyard_hotel_gallery',
      plan_id: 'courtyard_hotel',
      position_mm: [0, 4000, 0],
      size_mm: [8000, 4000, 8000],
      floor_index: 1,
      rot_y_deg: 0,
      repeat_params: { window_bay: 'arched' },
    },
    {
      id: 'hotel_f1_suite',
      prototype_id: 'cx_courtyard_hotel_suite',
      plan_id: 'courtyard_hotel',
      position_mm: [8000, 4000, 0],
      size_mm: [8000, 4000, 8000],
      floor_index: 1,
      rot_y_deg: 0,
      repeat_params: { window_bay: 'balcony' },
    },
  ];

  // 10-module palace precinct arcade array along +X.
  const tenModuleArrayCells = Array.from({ length: 10 }, (_, idx) => ({
    id: `palace_arcade_${String(idx).padStart(2, '0')}`,
    prototype_id: 'cx_palace_precinct_arcade',
    plan_id: 'palace_precinct',
    position_mm: [idx * 8000, 0, 0],
    size_mm: [8000, 6000, 8000],
    floor_index: 0,
    rot_y_deg: 0,
    repeat_params: {},
  }));

  const approvedRepeatKeys = new Set(['window_bay', 'balcony_trim']);
  const cornerReport = validateComplexSiteJs(twoStoryCornerCells, approvedRepeatKeys);
  const arrayReport = validateComplexSiteJs(tenModuleArrayCells, approvedRepeatKeys);

  const payload = {
    ticket: '407B',
    base_sha: BASELINE_SHA,
    schema_version: SCHEMA_VERSION_407B,
    site_plan_grounding: {
      city_id: metrics.cityId,
      status: metrics.status,
      origin_m: metrics.coordinateSystem.originM,
      core_domain_m: metrics.coordinateSystem.coreDomainM,
      godot_transform: metrics.coordinateSystem.godotTransform,
    },
    prototype_count: prototypes.length,
    plan_counts: Object.fromEntries(
      Object.keys(planCounts)
        .sort()
        .map((k) => [k, planCounts[k]])
    ),
    prototypes,
    two_story_corner_cells: twoStoryCornerCells,
    two_story_corner_report: {
      ok: cornerReport.ok,
      module_count: cornerReport.module_count,
      joint_count: cornerReport.joints.length,
    },
    ten_module_array_cells: tenModuleArrayCells,
    ten_module_array_report: {
      ok: arrayReport.ok,
      module_count: arrayReport.module_count,
      joint_count: arrayReport.joints.length,
    },
  };

  return {
    ...payload,
    fixture_sha256: sha256Hex(canonicalJson(payload)),
  };
}

export function writeFixture407b(repoRoot = REPO_ROOT, outPath = DEFAULT_OUT_PATH) {
  const fixture = buildFixture407b(repoRoot);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  return fixture;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outIdx = process.argv.indexOf('--out');
  const outPath =
    outIdx !== -1 && process.argv[outIdx + 1]
      ? path.resolve(process.argv[outIdx + 1])
      : DEFAULT_OUT_PATH;
  const fixture = writeFixture407b(REPO_ROOT, outPath);
  console.log(
    JSON.stringify({
      ok: fixture.two_story_corner_report.ok && fixture.ten_module_array_report.ok,
      ticket: '407B',
      outPath,
      prototype_count: fixture.prototype_count,
      plan_counts: fixture.plan_counts,
      fixture_sha256: fixture.fixture_sha256,
    })
  );
}
