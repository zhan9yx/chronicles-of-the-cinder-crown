#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { crc32, inflateSync } from 'node:zlib';
import { reviewIntake } from './lib/review-intake.mjs';
import { evidenceIssues } from './lib/architecture-review.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const text = x => typeof x === 'string' && x.trim().length > 0;
const key = x => text(x) && /^[a-zA-Z0-9_-]+$/.test(x);
const version = x => text(x) || (Number.isSafeInteger(x) && x >= 0);
const person = x => x.trim().normalize('NFKC').toLowerCase();
const digest = x => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
const record = x => x !== null && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype;
const idOf = row => row.annotationId ?? row.supplementalId;
const pending = new Set(['dispatched', 'submitted', 'implemented', 'pending']);

function validateData(value) {
  if (value === null || ['string', 'boolean'].includes(typeof value) || Number.isFinite(value)) return;
  if (!Array.isArray(value) && !record(value)) throw TypeError('Expected finite JSON data');
  for (const item of Array.isArray(value) ? value : Object.values(value)) validateData(item);
}

// Only artifact bytes live outside the JSON contract. All paths, including those
// used by the original architecture gate, are relative to the evidence directory.
function openEvidence(input) {
  const directory = typeof input === 'string' ? realpathSync(input) : null;
  if (directory && !statSync(directory).isDirectory()) throw TypeError('Expected an evidence directory');
  function read(path, encoding) {
    if (!text(path) || path.includes('\\') || path.includes(':') ||
        path.split('/').some(part => !part || part === '.' || part === '..')) throw Error('invalid_path');
    if (directory) {
      const file = realpathSync(resolve(directory, path));
      const local = relative(directory, file);
      if (isAbsolute(local) || local.split('/')[0] === '..' || !statSync(file).isFile()) throw Error('invalid_path');
      return readFileSync(file, encoding);
    }
    const bytes = Object.hasOwn(input.files ?? {}, path) ? input.files[path] : null;
    if (!(bytes instanceof Uint8Array)) throw Object.assign(Error('missing_file'), { code: 'ENOENT' });
    return encoding ? Buffer.from(bytes).toString(encoding) : Buffer.from(bytes);
  }
  function list(name) {
    let rows;
    if (directory) {
      try { rows = JSON.parse(read(name + '.json', 'utf8')); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    } else rows = input[name];
    if (rows === undefined) return [];
    validateData(rows);
    if (!Array.isArray(rows) || !rows.every(record)) throw TypeError('Invalid ' + name);
    return rows;
  }
  return { read, current: list('current'), receipts: list('receipts'), previous: list('previous') };
}

// The legacy checker validates the eight building views. For world captures also
// compare the screen samples, ignoring PNG metadata, compression and row filters.
function pixelHash(bytes) {
  if (bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw Error('invalid_png');
  let header, ended = false;
  const chunks = [];
  for (let pos = 8; pos + 12 <= bytes.length;) {
    const end = pos + 8 + bytes.readUInt32BE(pos);
    const tag = bytes.toString('latin1', pos + 4, pos + 8);
    if (end + 4 > bytes.length || crc32(bytes.subarray(pos + 4, end)) !== bytes.readUInt32BE(end))
      throw Error('invalid_png');
    const data = bytes.subarray(pos + 8, end);
    if (tag === 'IHDR' && pos === 8 && data.length === 13) header = data;
    else if (tag === 'IDAT' && header) chunks.push(data);
    else if (tag === 'IEND' && !data.length && end + 4 === bytes.length) ended = true;
    else if (!/^[a-z]/.test(tag)) throw Error('invalid_png');
    pos = end + 4;
  }
  if (!ended || !header || !chunks.length) throw Error('invalid_png');
  const width = header.readUInt32BE(0), height = header.readUInt32BE(4);
  const stride = ({ 0: 1, 2: 3, 4: 2, 6: 4 })[header[9]];
  const pitch = 1 + width * stride;
  // Non-interlaced 8-bit screenshots. Bound the decoded buffer before inflation.
  if (!width || !height || !stride || header[8] !== 8 || header.readUIntBE(10, 3) ||
      height * pitch > 160 * 1024 * 1024) throw Error('unsupported_png');
  const pixels = inflateSync(Buffer.concat(chunks), { maxOutputLength: height * pitch });
  if (pixels.length !== height * pitch) throw Error('invalid_png');
  for (let row = 0; row < pixels.length; row += pitch) {
    const filter = pixels[row];
    if (filter > 4) throw Error('invalid_png');
    if (!filter) continue;
    pixels[row] = 0;
    for (let i = row + 1; i < row + pitch; i++) {
      const left = i > row + stride ? pixels[i - stride] : 0;
      const up = row ? pixels[i - pitch] : 0;
      const corner = row && i > row + stride ? pixels[i - pitch - stride] : 0;
      const a = Math.abs(up - corner), b = Math.abs(left - corner), c = Math.abs(left + up - 2 * corner);
      const paeth = a <= b && a <= c ? left : b <= c ? up : corner;
      pixels[i] += filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >> 1 : paeth;
    }
  }
  return createHash('sha256').update(header).update(pixels).digest('hex');
}

function measurements(item, checks, report) {
  const seats = new Set(item.seats);
  const required = new Set(item.requiredChecks ?? []);
  if (!Array.isArray(checks) || !checks.length) return report('missing_checks');
  for (const sample of checks) {
    if (!record(sample) || !text(sample.code) ||
        (sample.subjectId !== undefined && sample.subjectId !== item.targetId)) {
      report('invalid_check', true);
      continue;
    }
    const { code, at, measured, status } = sample;
    const values = record(measured) ? Object.values(measured) : [measured];
    if (status !== 'passed') report('check_' + (status === 'unverified' ? 'unverified' : 'failed') + ':' + code,
      status !== 'unverified', sample);
    if (!Array.isArray(at) || at.length !== 3 || !at.every(Number.isFinite) ||
        !values.length || !values.every(Number.isFinite)) report('missing_measurement:' + code);
    seats.delete(sample.seat ?? code);
    required.delete(code);
  }
  for (const code of [...seats, ...required]) report('missing_check:' + code);
}

function buildingReview(item, current, receipt, read, report) {
  const survey = current?.architecture;
  if (!record(survey) || !record(survey.channels)) return report('missing_architecture');
  const { errors = [], digest: declared, ...row } = survey;
  if (item.architectureDigest && sha(JSON.stringify(row))!==item.architectureDigest) report('changed_architecture',true);
  if (row.id !== item.targetId || !Array.isArray(row.issues) || row.issues.length ||
      !Array.isArray(errors) || errors.length || (declared && declared !== sha(JSON.stringify(row)))) {
    report('invalid_architecture', true);
    return;
  }
  const world = row.world;
  if (!world || world.status === 'unverified') report('missing_world_survey');
  else if (world.status !== 'passed' || !Array.isArray(world.variants) || !world.variants.length ||
      world.variants.some(v => v?.status !== 'passed' || !Array.isArray(v.lods) || v.lods.length !== 2 ||
        ![0,1].every(i => v.lods.some(l => l?.lodLevel === i && l.status === 'passed' && digest(l.digest) &&
          l.access?.status === 'passed' && Array.isArray(l.attachments) && l.attachments.length &&
          l.attachments.every(a => a?.status === 'passed'))))) report('invalid_world_survey', true);
  const issues = evidenceIssues(row, 'captures', (file, encoding) => {
    const data = read(file, encoding);
    if (encoding) {
      const legacy = JSON.parse(data);
      if (!text(legacy.author) || legacy.author !== receipt.owner || !text(legacy.reviewer) ||
          person(legacy.author) === person(legacy.reviewer))
        report('architecture_identity', true);
    } else if (item.preReview==='local_hydrogen' &&
        !(Array.isArray(receipt.captures) && receipt.captures.some(shot=>shot?.sha256===sha(data)))) {
      // Bind the architect's actual view set to the model review as well.
      // A pair of unrelated, signed world frames cannot stand in for it.
      report('missing_architecture_frame:'+file);
    }
    return data;
  });
  for (const issue of issues) {
    if (issue.startsWith('missing_evidence:')) report('missing_architecture_files');
    else report('architecture:' + issue, true);
  }
}

function captures(item, current, receipt, read, register, report) {
  if (!Array.isArray(receipt.captures) || !receipt.captures.length) return report('missing_captures');
  const sessions = new Map();
  for (const shot of receipt.captures) {
    if (!record(shot) || ![0, 1].includes(shot.lod) || ![shot.scene, shot.device, shot.view, shot.path].every(text) ||
        !digest(shot.sha256) || (shot.timeMs !== undefined && (!Number.isFinite(shot.timeMs) || shot.timeMs < 0))) {
      report('invalid_capture', true);
      continue;
    }
    const { scene, view, device, lod, timeMs, subjects, path } = shot;
    try {
      const bytes = read(path);
      if (sha(bytes) !== shot.sha256) {
        report('capture_digest:' + path, true);
        continue;
      }
      register(shot.sha256, pixelHash(bytes));
    } catch (error) {
      report((error.code === 'ENOENT' ? 'missing_capture:' : 'invalid_capture:') + path, error.code !== 'ENOENT');
      continue;
    }
    const sessionKey = JSON.stringify([scene, device]);
    if (!sessions.has(sessionKey)) sessions.set(sessionKey, { views: [new Map(), new Map()], together: false, sequences: new Map() });
    const session = sessions.get(sessionKey);
    if (Array.isArray(subjects) && subjects.includes(item.targetId) &&
        subjects.some(s => text(s) && s.trim() !== item.targetId)) session.together = true;
    if (item.requiredSequences?.includes(shot.action) && timeMs !== undefined &&
        Array.isArray(subjects) && subjects.includes(item.targetId)) {
      const key=JSON.stringify([shot.action,view]);
      if (!session.sequences.has(key)) session.sequences.set(key,[new Set(),new Set()]);
      session.sequences.get(key)[lod].add(timeMs);
    }
    const views = session.views[lod];
    if (!views.has(view)) views.set(view, new Set());
    if (timeMs !== undefined) views.get(view).add(timeMs);
  }
  const water = item.seats.includes('WP-13B');
  const dry = item.route === 'static_review' && current?.waterKind === 'dry';
  const active = item.seats.some(seat => ['WP-13C', 'WP-13D', 'WP-13M'].includes(seat)) ||
    item.process === true || (water && !dry) || (item.seats.includes('WP-13F') && item.seats.includes('WP-13G'));
  const groups = [...sessions.values()];
  const paired = ({ views }) => [...views[0].keys()].some(view => views[1].has(view));
  const together = group => group.together;
  const sequence = ({ views }) => !active || views.some(lod =>
    [...lod.values()].filter(times => times.size >= 2).length >= (water ? 2 : 1));
  if (item.requiredSequences?.length && !groups.some(group=>group.together &&
      item.requiredSequences.every(action=>[...group.sequences].some(([key,times])=>
        JSON.parse(key)[0]===action && times.every(lod=>lod.size>=3)))))
    report('missing_action_sequences');
  if (!groups.some(paired)) report('missing_lod_pair');
  if (!groups.some(together)) report('missing_same_screen');
  if (active && !groups.some(sequence)) report('missing_sequence');
  if (groups.some(paired) && groups.some(together) && groups.some(sequence) &&
      !groups.some(g => paired(g) && together(g) && sequence(g))) report('mixed_sessions', true);
}

// Require the separately archived local model output, bound to the exact
// asset and captures reviewed. The local operator still authenticates the run.
function localReview(item,receipt,read,report) {
  const h=receipt.hydrogen;
  if (!h || !text(h.path) || !digest(h.sha256)) return report('missing_hydrogen');
  let result;
  try {
    const raw=read(h.path);
    if (sha(raw)!==h.sha256) return report('hydrogen_digest',true);
    result=JSON.parse(raw);
  } catch (error) {
    return report('invalid_hydrogen',error.code!=='ENOENT');
  }
  if (!record(result) || result.runtime!=='local' ||
      !['gemini-4-hydrogen-medium','gemini-4-hydrogen-flash','flash'].includes(result.model) ||
      !text(result.runId) || result.targetId!==item.targetId || result.assetDigest!==receipt.assetDigest ||
      result.decision!=='approved' || result.reviewer!==receipt.reviewer)
    return report('hydrogen_identity_or_verdict',true);
  const shots=new Set(Array.isArray(receipt.captures)?receipt.captures.map(s=>s?.sha256):[]);
  if (!Array.isArray(result.frames) || result.frames.length!==shots.size ||
      new Set(result.frames).size!==shots.size || !result.frames.every(hash=>shots.has(hash)))
    report('hydrogen_frame_mismatch',true);
  for (const code of item.requiredChecks ?? [])
    if (!text(result.observations?.[code])) report('missing_hydrogen_observation:'+code);
}

function checkBuild(item, current, receipt, read, report) {
  if (!current) return report('missing_current');
  for (const field of ['base', 'generatorVersion', 'layoutVersion', 'owner']) {
    if (field === 'layoutVersion' && current[field] === undefined && receipt[field] === undefined) continue;
    if (field === 'owner' && current.owner === undefined) continue;
    const valid = field.endsWith('Version') ? version : text;
    if (!valid(current[field]) || !valid(receipt[field])) report('missing_' + field);
    else if (receipt[field] !== current[field]) report('changed_' + field, true);
  }
  if (!text(current.assetPath)) return report('missing_asset');
  try {
    const bytes = read(current.assetPath);
    const actual = sha(bytes);
    if (!bytes.length || actual !== receipt.assetDigest ||
        (current.assetDigest !== undefined && current.assetDigest !== actual)) report('asset_digest', true);
  } catch (error) {
    report(error.code === 'ENOENT' ? 'missing_asset' : 'invalid_asset', error.code !== 'ENOENT');
  }
}

function validIdentity(row) {
  return key(idOf(row)) && (Object.hasOwn(row, 'annotationId') !== Object.hasOwn(row, 'supplementalId'));
}

function indexBy(rows, field) {
  const groups = new Map();
  for (const row of rows) {
    const id = field(row);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(row);
  }
  return groups;
}

// The same signed submission can be checked again. An older build or a different
// item cannot donate a frame. Archived bytes may have been moved off line.
function captureRegistry(previous, read) {
  const used = new Map(), historic = new Map();
  function remember(hash, version) {
    if (!historic.has(hash)) historic.set(hash, new Set());
    historic.get(hash).add(version);
  }
  const versionOf = row => JSON.stringify([idOf(row), row.targetId, row.base, row.assetDigest,
    row.generatorVersion, row.layoutVersion]);
  for (const row of previous) {
    if (!validIdentity(row)) throw TypeError('Invalid previous receipt');
    if (pending.has(row.decision) && row.captures === undefined) continue;
    if (!Array.isArray(row.captures)) throw TypeError('Invalid previous captures');
    const version = versionOf(row);
    for (const shot of row.captures) {
      if (!digest(shot?.sha256)) throw TypeError('Invalid previous capture');
      // A pending capture can be signed for its original build. A final decision
      // can only be replayed unchanged, never reused for another revision.
      const claim = pending.has(row.decision) ? version : JSON.stringify([version, row.signoff]);
      remember(shot.sha256, claim);
      try {
        const bytes = read(shot.path);
        if (sha(bytes) === shot.sha256) remember(pixelHash(bytes), claim);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
  return (row, report) => (hash, pixels) => {
    const version = versionOf(row);
    const signed = JSON.stringify([version, row.signoff]);
    for (const fingerprint of [hash, pixels]) {
      const versions = historic.get(fingerprint);
      if (versions && [...versions].some(v => v !== version && v !== signed)) report('old_capture', true);
    }
    const other = used.get(pixels);
    if (other) {
      other('reused_capture', true);
      report('reused_capture', true);
    } else used.set(pixels, report);
  };
}

/**
 * Evidence DIR contains current.json (trusted build rows by targetId, with base,
 * generatorVersion, assetPath and optionally owner, layoutVersion, architecture),
 * receipts.json and optional previous.json (archived receipts). Each is an array.
 * In memory pass {current, receipts, previous, files: {relativePath: Uint8Array}}.
 * K uses the current inspectArchitecture row and captures/<targetId>/review.json.
 * Each assigned seat supplies a located {seat,code,at,measured,status} sample.
 * PNG captures name {path,sha256,lod,scene,device,view,subjects?,timeMs?}.
 * The reviewer records reviewDigest as signoff after independent review. It is
 * SHA-256 of JSON.stringify([batchId, sourceSha256, item, receiptWithoutSignoff]).
 * This binds the decision to the exact job and receipt. Identity is externally verified.
 */
export function checkWorldReview({ queue, evidence = {}, strict = false }) {
  validateData(queue);
  const { items, supplemental = [], batchId } = queue;
  if (!key(batchId) || !Array.isArray(items) || !Array.isArray(supplemental) ||
      !(items.length + supplemental.length) || typeof strict !== 'boolean' ||
      !(record(evidence) || text(evidence))) throw TypeError('Invalid review request');
  for (const [rows, field] of [[items, 'annotationId'], [supplemental, 'supplementalId']]) {
    for (const row of rows) {
      if (queue.version===3 && (row?.preReview!=='local_hydrogen' || !row.requiredChecks?.length))
        throw TypeError('Missing local pre-review requirements');
      if (!record(row) || !validIdentity(row) || !key(row[field]) || !key(row.targetId) || !text(row.verify) ||
          !Array.isArray(row.seats) || !row.seats.length || !row.seats.every(key) ||
          (row.requiredSequences !== undefined && !(Array.isArray(row.requiredSequences) &&
            row.requiredSequences.length && row.requiredSequences.every(key))) ||
          (row.requiredChecks !== undefined && !(Array.isArray(row.requiredChecks) && row.requiredChecks.every(text))))
        throw TypeError('Invalid review item');
    }
  }
  const { read, current, receipts, previous } = openEvidence(evidence);
  const jobs = indexBy([...items, ...supplemental], idOf);
  const builds = indexBy(current, row => row.targetId);
  const submissions = indexBy(receipts, idOf);
  const register = captureRegistry(previous, read);
  const conflicts = [];
  for (const receipt of receipts) {
    if (!validIdentity(receipt) || !jobs.has(idOf(receipt)))
      conflicts.push({ code: 'unexpected_receipt', subjectId: idOf(receipt) ?? batchId });
  }
  function inspect(item) {
    const subjectId = idOf(item);
    const row = {
      ...(item.annotationId ? { annotationId: subjectId } : { supplementalId: subjectId }),
      targetId: item.targetId, verify: item.verify, decision: null, status: 'passed', reasons: [], findings: [],
    };
    function report(code, failed = false, sample) {
      const finding = { code, subjectId };
      if (sample?.at !== undefined) finding.at = structuredClone(sample.at);
      if (sample?.measured !== undefined) finding.measured = structuredClone(sample.measured);
      if (sample || !row.reasons.includes(code)) row.findings.push(finding);
      if (!row.reasons.includes(code)) row.reasons.push(code);
      if (failed || row.status !== 'failed') row.status = failed ? 'failed' : 'unverified';
    }
    const versions = builds.get(item.targetId) ?? [];
    const claims = submissions.get(subjectId) ?? [];
    if (jobs.get(subjectId).length !== 1) report('queue_conflict', true);
    if (versions.length > 1) report('build_conflict', true);
    if (claims.length > 1) report('receipt_conflict', true);
    if (!claims.length) report('missing_receipt');
    if (claims.length !== 1 || row.status === 'failed') return row;

    const [receipt] = claims, [build] = versions;
    if (!validIdentity(receipt) || receipt.annotationId !== item.annotationId ||
        receipt.supplementalId !== item.supplementalId || receipt.targetId !== item.targetId ||
        (receipt.batchId !== undefined && receipt.batchId !== batchId)) report('wrong_target', true);
    const { signoff, ...body } = receipt;
    const { decision, owner, reviewer } = body;
    row.decision = decision ?? null;
    if (decision !== 'approved') report('not_approved', decision !== undefined && !pending.has(decision));
    if (!text(owner) || !text(reviewer)) report('missing_identity');
    else if (person(owner) === person(reviewer)) report('self_review', true);

    if (item.preReview==='local_hydrogen') {
      if (item.owner && item.owner!==owner) report('builder_mismatch',true);
      if (item.assetDigest && item.assetDigest!==receipt.assetDigest) report('changed_intake',true);
      localReview(item,receipt,read,report);
    }
    checkBuild(item, build, receipt, read, report);
    measurements(item, receipt.checks, report);
    captures(item, build, receipt, read, register(receipt, report), report);
    if (item.seats.includes('WP-13K')) buildingReview(item, build, receipt, read, report);
    row.reviewDigest = sha(JSON.stringify([batchId, queue.sourceSha256, item, body]));
    if (!signoff) report('missing_signoff');
    else if (signoff !== row.reviewDigest) report('stale_signoff', true);
    return row;
  }

  const results = items.map(inspect), water = supplemental.map(inspect);
  // Cross-item image collisions also invalidate the earlier claimant.
  const rows = [...results, ...water];
  const findings = [...conflicts, ...rows.flatMap(row => row.findings)];
  const summary = { passed: 0, failed: 0, unverified: 0 };
  for (const row of rows) summary[row.status]++;
  const status = conflicts.length || summary.failed ? 'failed' : summary.unverified ? 'unverified' : 'passed';
  const ok = status === 'passed';
  return { ok, status, ...(ok ? {} : { reason: findings[0].code }), batchId, summary,
    items: results, supplemental: water, conflicts, findings,
    exitCode: strict && !ok ? 1 : 0 };
}

function inspectBatch(values) {
  const { batch, evidence } = values;
  if (batch && values.queue) throw Error('Use one of --batch or --queue');
  if (!batch && (!values.queue || !evidence)) throw Error('Expected --queue FILE --evidence DIR [--json] [--strict]');
  const read = path => readFileSync(path, 'utf8');
  const queue = JSON.parse(read(batch ? batch + '_review.json' : values.queue));
  const result = checkWorldReview({ queue, evidence: evidence ?? {}, strict: values.strict });
  if (batch) {
    const intake = reviewIntake({ batch: read(batch + '.json'), index: read(batch + '_indexed.md'), queue,
      dispatches: JSON.parse(read(new URL('../../src/dev/showcase/dispatchedAnnotations.json', import.meta.url))) });
    result.intake = Object.fromEntries(Object.entries(intake).map(([key, rows]) => [key, rows.length]));
    if (intake.missing.length || intake.conflicts.length || intake.revised.length || intake.fresh.length) {
      result.ok = false;
      result.status = 'failed';
      result.reason = 'batch_out_of_sync';
      result.exitCode = 1;
      result.intakeIssues = [...intake.conflicts, ...intake.missing, ...intake.revised, ...intake.fresh];
    }
  }
  return result;
}

function main() {
  const str = { type: 'string' }, flag = { type: 'boolean' };
  const { values } = parseArgs({ options: { all: flag, batch: str, queue: str, evidence: str, json: flag, strict: flag } });
  const all=values.all && !values.batch && !values.queue;
  const dir='docs/review_annotations';
  const roots=all ? readdirSync(dir).filter(f=>/^batch_\d+_\d+\.json$/.test(f)).sort() : [];
  if (all) {
    if (!roots.length) throw Error('No archived batches');
    const ledger=new URL('../../src/dev/showcase/dispatchedAnnotations.json', import.meta.url);
    for (const {batchId} of JSON.parse(readFileSync(ledger,'utf8')).batches)
      if (!roots.includes(batchId+'.json')) throw Error('Missing archive '+batchId);
  }
  const results=all ? roots.map(file=>{
    const name=file.slice(0,-5);
    const result=inspectBatch({...values,batch:resolve(dir,name),
      evidence:values.evidence && resolve(values.evidence,name)});
    if(result.batchId!==name) throw Error('Archive name mismatch '+name);
    return result;
  }) : [inspectBatch(values)];
  if (values.json) console.log(JSON.stringify(all?results:results[0]));
  else for (const result of results) {
    console.log(result.batchId);
    if (result.intake) console.log('intake', result.intake);
    console.log('review', result.summary);
    for (const issue of result.intakeIssues ?? []) console.log(issue.code ?? 'out_of_sync', issue.annotationId);
    for (const row of [...result.items, ...result.supplemental])
      console.log(row.status, idOf(row), row.targetId, row.reasons.join(' '));
    for (const issue of result.conflicts) console.log(issue.code, issue.subjectId);
  }
  process.exitCode = Math.max(...results.map(r=>r.exitCode));
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (error) {
    if (process.argv.includes('--json')) console.log(JSON.stringify({ ok: false, reason: error.message }));
    else console.error(error.message);
    process.exitCode = 2;
  }
}
