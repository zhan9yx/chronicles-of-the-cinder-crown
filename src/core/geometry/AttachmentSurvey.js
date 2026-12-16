import { contactPatch } from './ContactPatch.js';

function check(ok, label) {
  if (!ok) throw new TypeError('Attachment survey: ' + label);
}

const unsupported = row => row.gapM > 0 || row.code === 'open' || row.code === 'corner';
const separation = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Each sample represents half the distance to each neighbour. A strip ends
// at its endpoint samples. A rim also owns the closing edge, exactly once.
function spans({id, kind, samples}) {
  const runs = [];
  const n = samples.length;
  const closed = kind === 'rim';
  // Start at a break so a single defect straddling index zero stays together.
  const first = closed ? Math.max(0, samples.findIndex(row => !unsupported(row))) : 0;
  let run;
  for (let step = 0; step < n; step++) {
    const i = (first + step) % n;
    const row = samples[i];
    if (!unsupported(row)) {
      run = null;
      continue;
    }
    if (!run) {
      run = {patchId: id, start: i, end: i, count: 0, lengthM: 0, maxGapM: 0};
      runs.push(run);
    }
    run.end = i;
    run.count++;
    run.maxGapM = Math.max(run.maxGapM, row.gapM);
    if (i > 0 || closed) run.lengthM += separation(row.at, samples[(i + n - 1) % n].at) / 2;
    if (i + 1 < n || closed) run.lengthM += separation(row.at, samples[(i + 1) % n].at) / 2;
    check(Number.isFinite(run.lengthM), 'span length');
  }
  return runs;
}

function totals() {
  return {contacts: 0, sampleCount: 0, coverage: null, maxGapM: null, maxInsetM: null,
    gapIsLowerBound: false, unsupportedRuns: []};
}

// A single point can verify its own seam, but says nothing about how the
// rest of a base is seated. Repeating it in a second patch adds no evidence.
function loneContact(patches) {
  let first, face;
  for (const patch of patches) {
    for (const {at, code, contactCells} of patch.samples) {
      if (code !== 'contact') continue;
      // Two positions inside one occupied face are still a single support.
      const key=contactCells.map(cell=>cell.join(',')).sort().join('/');
      if (!first) { first=at; face=key; }
      else if (face!==key) return null;
    }
  }
  return first;
}

function summarize(patch, minCoverage, total) {
  const result = totals();
  let unknown = 0;
  for (const row of patch.samples) {
    result.sampleCount++;
    if (row.code === 'unknown') {
      unknown++;
      continue;
    }
    if (row.code === 'contact') result.contacts++;
    if (row.gapIsLowerBound) result.gapIsLowerBound = true;
    result.maxGapM = Math.max(result.maxGapM ?? 0, row.gapM);
    result.maxInsetM = Math.max(result.maxInsetM ?? 0, row.insetM);
  }
  const {contacts, sampleCount} = result;
  if (sampleCount && !unknown) result.coverage = contacts / sampleCount;
  // Fail on incomplete evidence only if even every unknown joining would
  // still leave this particular seat below the requested fraction.
  if (sampleCount && (contacts + unknown) / sampleCount < minCoverage) {
    patch.status = 'failed';
    patch.findings.push({code: 'coverage', subjectId: patch.id,
      at: patch.samples.find(row => row.code !== 'contact' && row.code !== 'unknown').at,
      measured: {contacts, sampleCount, unknown, minCoverage}});
  }
  if (patch.kind === 'rim' && patch.status === 'passed' && sampleCount < 3) {
    patch.status = 'unverified';
    patch.findings.push({code: 'incomplete_rim', subjectId: patch.id,
      at: patch.samples[0].at, measured: {sampleCount}});
  }
  result.unsupportedRuns = spans(patch);
  total.contacts += contacts;
  total.sampleCount += sampleCount;
  if (result.maxGapM !== null) {
    total.maxGapM = Math.max(total.maxGapM ?? 0, result.maxGapM);
    total.maxInsetM = Math.max(total.maxInsetM ?? 0, result.maxInsetM);
  }
  total.gapIsLowerBound ||= result.gapIsLowerBound;
  for (const run of result.unsupportedRuns) total.unsupportedRuns.push(run);
  return {...patch, ...result};
}

/**
 * Patches are contactPatch declarations, with optional unique id and kind.
 * Test each load path independently (e.g. the two bracket seats of an
 * overhang). Overall coverage is sample weighted, cavities are clearance
 * checks only. Missing evidence never contributes an invented zero or pass.
 */
export function surveyAttachment(grid, spec) {
  check(spec && Object.getPrototypeOf(spec) === Object.prototype &&
    Object.keys(spec).every(k => ['id', 'patches', 'minCoverage'].includes(k)), 'unexpected fields');
  const {id, patches, minCoverage = 1} = spec;
  check(typeof id === 'string' && !!id.trim(), 'id');
  check(Number.isFinite(minCoverage) && minCoverage > 0 && minCoverage <= 1, 'minCoverage');
  check(patches == null || Array.isArray(patches), 'patches');

  const ids = new Set();
  const declarations = Array.from(patches ?? [], (p, i) => {
    check(p && Object.getPrototypeOf(p) === Object.prototype, 'patch');
    const name = p.id === undefined ? 'patch_' + i : p.id;
    check(!ids.has(name), 'duplicate patch id');
    ids.add(name);
    return {...p, id: name};
  });
  const total = totals();
  const results = [], findings = [];
  let complete = true;
  for (const declaration of declarations) {
    let patch = contactPatch(grid, declaration);
    if (patch.ok === false) {
      const [issue] = patch.findings;
      return {ok: false, reason: patch.reason, status: 'unverified', ...totals(), patches: [],
        findings: [{...issue, subjectId: id, measured: {patchId: patch.id, ...issue.measured}}]};
    }
    if (patch.kind !== 'cavity') {
      patch = summarize(patch, minCoverage, total);
      if (patch.coverage === null) complete = false;
    }
    for (const issue of patch.findings) {
      findings.push({...issue, subjectId: id, measured: {patchId: patch.id, ...issue.measured}});
    }
    results.push(patch);
  }
  if (!results.some(p => p.kind !== 'cavity')) findings.push({code: 'missing_contact', subjectId: id});
  if (complete && total.sampleCount) total.coverage = total.contacts / total.sampleCount;
  let status = results.some(p => p.status === 'failed') ? 'failed' :
    !total.sampleCount || results.some(p => p.status === 'unverified') ? 'unverified' : 'passed';
  const single = status === 'passed' && loneContact(results);
  if (single) {
    status = 'unverified';
    findings.push({code: 'single_contact', subjectId: id, at: single, measured: {sampleCount: total.sampleCount}});
  }
  return {status, findings, ...total, patches: results};
}
