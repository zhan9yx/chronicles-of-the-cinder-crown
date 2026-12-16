import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { crc32, deflateSync } from 'node:zlib';
import { reviewIntake } from '../scripts/engineering/lib/review-intake.mjs';
import { checkWorldReview } from '../scripts/engineering/check-world-review.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const root = 'docs/review_annotations/batch_20261216_01';
const raw = readFileSync(root + '.json', 'utf8').replaceAll('\r\n', '\n');
const index = readFileSync(root + '_indexed.md', 'utf8');
const queue = JSON.parse(readFileSync(root + '_review.json', 'utf8'));
const dispatches = JSON.parse(readFileSync('src/dev/showcase/dispatchedAnnotations.json', 'utf8'));
const source = JSON.parse(raw);
const intake = changes => reviewIntake({ batch: raw, index, queue, dispatches, ...changes });
const counts = result => Object.fromEntries(Object.entries(result).map(([k, v]) => [k, v.length]));

test('the archived 16 are traceable to their exact quotes, poses and dispatch, excluding supplemental water', () => {
  const result = intake();
  assert.deepEqual(counts(result), { fresh: 0, submitted: 16, revised: 0, missing: 0, conflicts: 0 });
  assert.deepEqual(result.submitted.map(row => row.annotation), source.annotations);
  assert.deepEqual(result.submitted.map(row => row.annotationId), queue.items.map(row => row.annotationId));
  assert.deepEqual(intake({ batch: raw.replaceAll('\n', '\r\n') }), result);
  assert.deepEqual(intake({ batch: source, dispatches: dispatches.batches }), result);
  const fresh = intake({ dispatches: [] }).fresh;
  assert.equal(fresh.length, 16);
  assert.deepEqual(intake({ previous: fresh, dispatches: [] }).submitted.map(r => r.annotation), source.annotations);
});

test('export dates, local flags, tag order and key order are not edits', () => {
  const batch = structuredClone(source);
  const row = batch.annotations[12];
  row.tags.reverse();
  row.context.cameraPose = Object.fromEntries(Object.entries(row.context.cameraPose).reverse());
  row.updatedAt = batch.exportedAt;
  row.status = 'dispatched';
  const result = intake({ batch, previous: source, queue: { ...queue, sourceSha256: sha(JSON.stringify(batch, null, 2)) } });
  assert.equal(result.submitted.length, 16);
  assert.deepEqual(result.conflicts, []);
});

for (const [label, mutate] of [
  ['quote', a => { a.note += '。'; }],
  ['target', a => { a.targetId += '_v2'; }],
  ['pack', a => { a.packId += '_v2'; }],
  ['tag', a => { a.tags.push('比例不对'); }],
  ['camera', a => { a.context.cameraPose.yaw += 0.01; }],
  ['preset', a => { a.context.viewPreset = '剖切'; }],
  ['viewport', a => { a.context.viewport = '800x589'; }],
]) {
  test('an edited ' + label + ' requires review and keeps a detached original', () => {
    const batch = structuredClone(source);
    mutate(batch.annotations[0]);
    const result = intake({ batch, previous: intake().submitted });
    assert.equal(result.submitted.length, 15);
    assert.equal(result.revised.length, 1);
    assert.equal(result.fresh.length, 0);
    const [change] = result.revised;
    assert.deepEqual(change.previous[0].annotation, source.annotations[0]);
    assert.notEqual(change.contentSha256, change.previous[0].contentSha256);
    assert.ok(result.conflicts.some(c => c.code === 'source_digest'));
    change.annotation.tags.push('other');
    assert.ok(!batch.annotations[0].tags.includes('other'));
  });
}

test('new ID on the same asset links to previous batches without merging their notes', () => {
  const old = { ...source.annotations[0], id: 'ann_previous', batchId: 'batch_before' };
  const result = intake({ dispatches: [{ batchId: old.batchId, annotationIds: [old.id] }], previous: [old] });
  assert.equal(result.fresh.length, 16);
  assert.deepEqual(result.fresh[0].related, [{ annotationId: old.id, batchId: old.batchId }]);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.fresh[1].related, []);
});

test('re-import cannot silently promote a proposed revision even with a refreshed index and digest', () => {
  const batch = structuredClone(source);
  const before = batch.annotations[0].note;
  batch.annotations[0].note += '。';
  const input = { batch, index: index.replace(before, batch.annotations[0].note),
    queue: { ...queue, sourceSha256: sha(JSON.stringify(batch, null, 2)) } };
  const [change] = intake({ ...input, previous: source }).revised;
  const pending = intake({ ...input, previous: [change] });
  assert.deepEqual(pending.revised, [change]);
  assert.equal(pending.submitted.length, 15);
  change.reviewedContentSha256 = change.contentSha256;
  const accepted = intake({ ...input, previous: [change] });
  assert.equal(accepted.submitted.length, 16);
  assert.equal(accepted.submitted[0].previous[0].annotation.note, before);
});

test('a missing input is located by ID in each of the three inventories', () => {
  const annotationId = queue.items[0].annotationId;
  for (const [name, changes] of [
    ['batch', { batch: { ...source, count: 15, annotations: source.annotations.slice(1) } }],
    ['queue', { queue: { ...queue, items: queue.items.slice(1) } }],
    ['index', { index: index.replace(/### 1\.[\s\S]*?(?=### 2\.)/, '') }],
  ]) {
    const result = intake({ ...changes, previous: source });
    assert.deepEqual(result.missing, [{ annotationId, sources: [name] }]);
    assert.equal(result.submitted.length, 15);
  }
});

test('index entries bind the whole quote, source lines, batch and ID, including duplicate sections', () => {
  const first = source.annotations[0];
  for (const bad of [index.replace(first.note, first.note + '改'), index.replace('js:912', 'js:913'),
    index + index.slice(index.indexOf('### 1.'), index.indexOf('### 2.'))]) {
    const result = intake({ index: bad });
    assert.equal(result.conflicts[0].annotationId, first.id);
    assert.equal(result.submitted.length, 15);
  }
  assert.equal(intake({ index: index.replace(queue.batchId, 'wrong') }).conflicts[0].code, 'batch_id');
});

test('duplicate exports collapse, competing versions and simultaneous owners are isolated', () => {
  const [row] = source.annotations;
  const batch = { ...source, count: 17, annotations: [...source.annotations, { ...row }] };
  const check = () => intake({ batch, queue: { ...queue, sourceSha256: sha(JSON.stringify(batch, null, 2)) } });
  assert.equal(check().submitted.length, 16);
  batch.annotations.at(-1).note += '改';
  assert.equal(check().conflicts[0].code, 'duplicate_annotation');
  const clash = intake({ dispatches: [...dispatches.batches, { batchId: queue.batchId, owner: 'other',
    annotationIds: [row.id] }] });
  assert.equal(clash.conflicts[0].code, 'dispatch_conflict');
  assert.equal(clash.submitted.length, 15);
  const unknown = intake({ dispatches: [{ batchId: 'earlier', annotationIds: [row.id] }] });
  assert.equal(unknown.conflicts[0].code, 'unknown_dispatched_version');
  assert.equal(unknown.fresh.length, 15);
});

test('malformed intake cannot quietly invent a version', () => {
  const batch = structuredClone(source);
  batch.annotations[0].context.cameraPose.yaw = Infinity;
  assert.throws(() => intake({ batch }), /finite/);
  assert.throws(() => intake({ dispatches: {} }), /dispatches/);
  assert.throws(() => intake({ index: '### malformed' }), /index/);
  const previous = intake().submitted;
  previous[0].annotation.note += '改';
  assert.throws(() => intake({ previous }), /inconsistent/);
});

// Generate valid grayscale PNGs in memory with distinct scanlines. No viewer or disk output.
function chunk(name, data) {
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length);
  out.write(name, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, -4)), out.length - 4);
  return out;
}
function png(label, level = 1) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(1280);
  header.writeUInt32BE(720, 4);
  header[8] = 8;
  const pixels = Buffer.alloc(1281 * 720);
  pixels.write(sha(label), 1);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level })), chunk('IEND', Buffer.alloc(0))]);
}

function sign(item, receipt) {
  const { signoff, ...body } = receipt;
  receipt.signoff = sha(JSON.stringify([queue.batchId, queue.sourceSha256, item, body]));
}

function evidenceFor(...jobs) {
  const current = [], receipts = [], files = {};
  const owner = 'Builder', reviewer = 'Surveyor';
  for (const job of jobs) {
    const { targetId, seats } = job;
    const identity = job.annotationId ? { annotationId: job.annotationId } : { supplementalId: job.supplementalId };
    const assetPath = 'build/' + targetId + '.bin';
    const version = { base: '3432c3a', generatorVersion: 'v8', targetId, owner };
    files[assetPath] = Buffer.from(JSON.stringify({ targetId, cells: [1, 0, 1] }));
    const build = { ...version, assetPath };
    if (seats.includes('WP-13K')) {
      const dir = 'captures/' + targetId + '/';
      build.architecture = { id: targetId, vertices: 44000, lod1: 12000, channels: {}, issues: [] };
      const lods = [0,1].map(lodLevel => ({lodLevel,digest:sha(targetId+lodLevel),status:'passed',
        access:{status:'passed'},attachments:[{status:'passed'}]}));
      build.architecture.world = {status:'passed',variants:[{status:'passed',lods}]};
      const review = { id: targetId, author: owner, reviewer, approved: true,
        digest: sha(JSON.stringify(build.architecture)), silhouette: '檐线与两翼轮廓清楚可辨',
        function: '入口通向柜台和上层楼梯', route: '从室外登塔后原路返回', cost: '复测整街帧时与批次开销' };
      files[dir + 'review.json'] = Buffer.from(JSON.stringify(review));
      for (const view of ['front', 'left', 'rear', 'right', 'street', 'cutaway', 'night', 'lod1'])
        files[dir + view + '.png'] = png(dir + view);
    }
    current.push(build);
    const checks = seats.map(seat => ({ seat, code: 'survey_' + seat, at: [0, 1, -1], measured: 0, status: 'passed' }));
    const captures = [[0, 'front', 0], [1, 'front', 0], [0, 'front', 32], [0, 'side', 0], [0, 'side', 32]]
      .map(([lod, view, timeMs]) => {
        const path = 'world/' + targetId + '/' + [lod, view, timeMs].join('_') + '.png';
        files[path] = png(path);
        return { path, sha256: sha(files[path]), lod, view, timeMs, scene: 'world_7', device: 'desktop',
          subjects: [targetId, 'person'] };
      });
    const receipt = { ...identity, ...version, reviewer, assetDigest: sha(files[assetPath]),
      checks, captures, decision: 'approved' };
    sign(job, receipt);
    receipts.push(receipt);
  }
  return { current, receipts, files };
}

const plant = queue.items[1];
function review(evidence, job = plant) {
  const items = job.annotationId ? [job] : [], supplemental = job.supplementalId ? [job] : [];
  const result = checkWorldReview({ queue: { ...queue, items, supplemental }, evidence, strict: true });
  return result.items[0] ?? result.supplemental[0];
}

test('complete independent evidence covers all 16 and 9 separately, with no writeback', () => {
  const evidence = evidenceFor(...queue.items, ...queue.supplemental);
  const before = JSON.stringify(evidence.receipts);
  const result = checkWorldReview({ queue, evidence, strict: true });
  assert.deepEqual(result.findings, []);
  assert.deepEqual(result.summary, { passed: 25, failed: 0, unverified: 0 });
  assert.equal(result.exitCode, 0);
  assert.deepEqual(result.items.map(r => r.annotationId), queue.items.map(r => r.annotationId));
  assert.deepEqual(result.supplemental.map(r => r.supplementalId), queue.supplemental.map(r => r.supplementalId));
  assert.equal(JSON.stringify(evidence.receipts), before);
  evidence.receipts.splice(7, 1);
  const missing = checkWorldReview({ queue, evidence, strict: true });
  assert.deepEqual(missing.findings, [{ subjectId: queue.items[7].annotationId, code: 'missing_receipt' }]);
  assert.equal(missing.exitCode, 1);
  assert.equal(missing.supplemental.filter(r => r.status === 'passed').length, 9);
});

test('dispatch, implementation, waiting and rejection cannot sign off a world use', () => {
  for (const decision of ['dispatched', 'implemented', 'pending', 'returned']) {
    const evidence = { receipts: [{ annotationId: plant.annotationId, targetId: plant.targetId, decision }] };
    const result = review(evidence);
    assert.equal(result.decision, decision);
    assert.equal(result.status, decision === 'returned' ? 'failed' : 'unverified');
    assert.ok(result.reasons.includes('not_approved'));
  }
});

test('a dispatch log and unsigned preview allow first review for exactly that build', () => {
  const evidence = evidenceFor(plant);
  const pending = structuredClone(evidence.receipts[0]);
  pending.decision = 'pending';
  delete pending.signoff;
  evidence.previous = [{ annotationId: plant.annotationId, targetId: plant.targetId, decision: 'dispatched' }, pending];
  assert.equal(review(evidence).status, 'passed');
  pending.generatorVersion = 'earlier';
  assert.deepEqual(review(evidence).reasons, ['old_capture']);
});

test('current artifacts are read independently, and asset, generator, base and layout changes reopen review', () => {
  const production = evidenceFor(plant);
  assert.equal(review(production).status, 'passed');
  for (const [field, reason] of [['base', 'changed_base'], ['generatorVersion', 'changed_generatorVersion'],
    ['owner', 'changed_owner'], ['assetDigest', 'asset_digest']]) {
    const evidence = structuredClone(production);
    evidence.current[0][field] = 'changed';
    assert.ok(review(evidence).reasons.includes(reason));
  }
  production.current[0].layoutVersion = 'layout_1';
  production.receipts[0].layoutVersion = 'layout_1';
  sign(plant, production.receipts[0]);
  assert.equal(review(production).status, 'passed');
  production.current[0].layoutVersion = 'layout_2';
  assert.ok(review(production).reasons.includes('changed_layoutVersion'));
  delete production.current[0].layoutVersion;
  production.files[production.current[0].assetPath][0] ^= 1;
  assert.ok(review(production).reasons.includes('asset_digest'));
  delete production.files[production.current[0].assetPath];
  assert.ok(review(production).reasons.includes('missing_asset'));
  production.current = [];
  assert.ok(review(production).reasons.includes('missing_current'));
});

test('independent identity and exact signoff cover measurements, images and the assigned job', () => {
  const evidence = evidenceFor(plant);
  const [row] = evidence.receipts;
  const saved = row.signoff;
  delete row.signoff;
  assert.equal(review(evidence).reviewDigest, saved);
  assert.deepEqual(review(evidence).reasons, ['missing_signoff']);
  row.signoff = saved;
  assert.ok(review(evidence, { ...plant, verify: '另测根系' }).reasons.includes('stale_signoff'));
  row.checks[0].measured = 1.5;
  assert.ok(review(evidence).reasons.includes('stale_signoff'));
  row.reviewer = '  ＢUILDER ';
  sign(plant, row);
  assert.deepEqual(review(evidence).reasons, ['self_review']);
  row.reviewer = ' ';
  assert.ok(review(evidence).reasons.includes('missing_identity'));
});

test('numeric generator versions compare without coercion', () => {
  const evidence = evidenceFor(plant);
  evidence.current[0].generatorVersion = 3;
  evidence.receipts[0].generatorVersion = 3;
  sign(plant, evidence.receipts[0]);
  assert.equal(review(evidence).status, 'passed');
  evidence.current[0].generatorVersion = '3';
  assert.deepEqual(review(evidence).reasons, ['changed_generatorVersion']);
});

test('numeric zero is a measurement, absent seats, missing samples and explicit failures stay distinct', () => {
  const evidence = evidenceFor(plant);
  const [row] = evidence.receipts;
  const [first] = row.checks;
  row.checks.pop();
  first.at = [];
  row.checks[1].measured = 'ok';
  sign(plant, row);
  const incomplete = review(evidence);
  assert.equal(incomplete.status, 'unverified');
  assert.deepEqual(incomplete.reasons, ['missing_measurement:survey_WP-13E', 'missing_measurement:survey_WP-13F',
    'missing_check:WP-13G']);
  first.status = 'failed';
  first.at = [4, 0, -2];
  first.measured = { gapM: 0.25 };
  sign(plant, row);
  const failed = review(evidence);
  assert.equal(failed.status, 'failed');
  assert.deepEqual(failed.findings[0], { code: 'check_failed:survey_WP-13E',
    subjectId: plant.annotationId, at: first.at, measured: first.measured });
  first.status = 'unverified';
  sign(plant, row);
  assert.equal(review(evidence).status, 'unverified');
  first.measured = NaN;
  assert.throws(() => review(evidence), /finite/);
});

test('missing, mismatched, corrupt and out-of-directory captures cannot pass', () => {
  const original = evidenceFor(plant);
  for (const kind of ['missing', 'digest', 'crc', 'truncated', 'outside']) {
    const evidence = structuredClone(original);
    const [row] = evidence.receipts;
    const shot = row.captures[0];
    const bytes = evidence.files[shot.path];
    if (kind === 'missing') delete evidence.files[shot.path];
    if (kind === 'digest') shot.sha256 = '0'.repeat(64);
    if (kind === 'crc') bytes[30] ^= 1;
    if (kind === 'truncated') evidence.files[shot.path] = bytes.subarray(0, -12);
    if (kind === 'outside') evidence.files[shot.path = '../escape.png'] = bytes;
    if (!['digest', 'missing'].includes(kind)) shot.sha256 = sha(evidence.files[shot.path]);
    sign(plant, row);
    const result = review(evidence);
    const reason = kind === 'missing' ? 'missing_capture' : kind === 'digest' ? 'capture_digest' : 'invalid_capture';
    assert.ok(result.reasons.includes(reason + ':' + shot.path));
    assert.equal(result.status, kind === 'missing' ? 'unverified' : 'failed');
  }
});

test('same camera LOD, shared frame and real time progression cannot be assembled across devices', () => {
  const evidence = evidenceFor(plant);
  const [row] = evidence.receipts;
  row.captures[1].scene = 'another';
  row.captures[2].device = 'mobile';
  row.captures.at(-1).timeMs = 0;
  for (const shot of row.captures) shot.subjects = [plant.targetId, plant.targetId];
  sign(plant, row);
  assert.deepEqual(review(evidence).reasons, ['missing_lod_pair', 'missing_same_screen', 'missing_sequence']);
});

test('individual passing checks from unrelated sessions cannot be combined', () => {
  const evidence = evidenceFor(plant);
  const [row] = evidence.receipts;
  row.captures[2].timeMs = 0;
  for (const shot of row.captures.slice(-2)) shot.scene = 'another';
  sign(plant, row);
  assert.deepEqual(review(evidence).reasons, ['mixed_sessions']);
});

test('two water angles require sequences, and confirmed dry basins do not need a jet', () => {
  for (const job of [queue.supplemental[0], queue.supplemental.at(-1)]) {
    const evidence = evidenceFor(job);
    const [row] = evidence.receipts;
    row.captures.pop();
    sign(job, row);
    assert.deepEqual(review(evidence, job).reasons, ['missing_sequence']);
    evidence.current[0].waterKind = 'dry';
    row.captures = row.captures.slice(0, 2);
    sign(job, row);
    assert.equal(review(evidence, job).status, job.route === 'static_review' ? 'passed' : 'unverified');
  }
});

test('renamed or re-encoded frames invalidate both claimants, independent of order', () => {
  const other = queue.items[2];
  const evidence = evidenceFor(plant, other);
  const original = evidence.receipts[0].captures[0], copy = evidence.receipts[1].captures[1];
  evidence.files[copy.path] = png(original.path, 9);
  copy.sha256 = sha(evidence.files[copy.path]);
  assert.notEqual(original.sha256, copy.sha256);
  sign(other, evidence.receipts[1]);
  for (const items of [[plant, other], [other, plant]]) {
    const result = checkWorldReview({ queue: { ...queue, items, supplemental: [] }, evidence, strict: true });
    assert.equal(result.exitCode, 1);
    assert.deepEqual(result.items.map(r => r.reasons), [['reused_capture'], ['reused_capture']]);
  }
});

test('checking a signed receipt twice is safe, but re-signing old images for new geometry fails', () => {
  const evidence = evidenceFor(plant);
  evidence.previous = structuredClone(evidence.receipts);
  assert.equal(review(evidence).status, 'passed');
  const [row] = evidence.receipts;
  evidence.files[evidence.current[0].assetPath] = Buffer.from('new geometry');
  row.assetDigest = sha(evidence.files[evidence.current[0].assetPath]);
  sign(plant, row);
  assert.deepEqual(review(evidence).reasons, ['old_capture']);
});

test('architecture gate rechecks the independent legacy review, survey digest and all eight views', () => {
  const job = queue.items[15], evidence = evidenceFor(job);
  const dir = 'captures/' + job.targetId + '/';
  assert.equal(review(evidence, job).status, 'passed');
  evidence.current[0].architecture.vertices++;
  assert.ok(review(evidence, job).reasons.includes('architecture:outdated_survey'));
  evidence.files[dir + 'rear.png'] = evidence.files[dir + 'left.png'];
  assert.ok(review(evidence, job).reasons.includes('architecture:invalid_view:rear'));
  delete evidence.files[dir + 'night.png'];
  assert.ok(review(evidence, job).reasons.includes('missing_architecture_files'));
  delete evidence.current[0].architecture;
  assert.ok(review(evidence, job).reasons.includes('missing_architecture'));
});

test('competing receipts, duplicate current builds, wrong identity, gaps and extra receipts block strict mode', () => {
  const evidence = evidenceFor(plant);
  const [row] = evidence.receipts;
  evidence.receipts.push({ ...row, owner: 'Other' });
  assert.deepEqual(review(evidence).reasons, ['receipt_conflict']);
  evidence.receipts.pop();
  evidence.current.push({ ...evidence.current[0] });
  assert.deepEqual(review(evidence).reasons, ['build_conflict']);
  evidence.current.pop();
  const one = { ...queue, items: [plant], supplemental: [] };
  const duplicate = checkWorldReview({ queue: { ...one, items: [plant, plant] }, evidence, strict: true });
  assert.ok(duplicate.items.every(r => r.reasons.includes('queue_conflict')));
  evidence.receipts.push({ ...row, annotationId: 'not_in_this_batch' });
  const extra = checkWorldReview({ queue: one, evidence, strict: true });
  assert.equal(extra.exitCode, 1);
  assert.deepEqual(extra.conflicts, [{ code: 'unexpected_receipt', subjectId: 'not_in_this_batch' }]);
  row.supplementalId = row.annotationId;
  delete row.annotationId;
  assert.ok(review(evidence).reasons.includes('wrong_target'));
});

test('invalid requests fail at startup and never become an empty pass', () => {
  assert.throws(() => checkWorldReview({ queue: { ...queue, items: [], supplemental: [] } }), /request/);
  assert.throws(() => checkWorldReview({ queue, evidence: { current: {} } }), /current/);
  assert.throws(() => checkWorldReview({ queue, evidence: { receipts: [{ value: () => 1 }] } }), /finite/);
  assert.throws(() => checkWorldReview({ queue: { ...queue, items: [{ ...plant, seats: [] }] } }), /item/);
});

test('CLI import is silent, normal mode reports gaps, strict fails and bad usage is distinct', () => {
  const run = (...args) => spawnSync(process.execPath, args, { encoding: 'utf8' });
  const script = 'scripts/engineering/check-world-review.mjs';
  const idle = run('--input-type=module', '-e', "import './" + script + "'");
  assert.deepEqual([idle.status, idle.stdout, idle.stderr], [0, '', '']);
  const args = [script, '--queue', root + '_review.json', '--evidence', 'docs/review_annotations', '--json'];
  for (const strict of [false, true]) {
    const call = run(...args, ...(strict ? ['--strict'] : []));
    assert.equal(call.status, strict ? 1 : 0);
    const result = JSON.parse(call.stdout);
    assert.equal(result.ok, false);
    assert.deepEqual(result.summary, { passed: 0, failed: 0, unverified: 25 });
    assert.deepEqual(result.items[0].reasons, ['missing_receipt']);
  }
  const bad = run(script, '--json');
  assert.equal(bad.status, 2);
  assert.match(JSON.parse(bad.stdout).reason, /--queue/);
});


test('legacy image approval cannot substitute for actual tower access and attachment evidence',()=>{
  const job=queue.items[15], evidence=evidenceFor(job);
  const survey=evidence.current[0].architecture;
  survey.world.variants[0].lods[1].attachments[0].status='failed';
  assert.ok(review(evidence,job).reasons.includes('invalid_world_survey'));
  delete survey.world;
  assert.ok(review(evidence,job).reasons.includes('missing_world_survey'));
});

test('batch command reconciles the gallery dispatch and never signs pending water work',()=>{
  const args=['scripts/engineering/check-world-review.mjs','--batch',root,'--json'];
  for (const strict of [false,true]) {
    const result=spawnSync(process.execPath,strict?[...args,'--strict']:args,{encoding:'utf8'});
    assert.equal(result.status,strict?1:0,result.stderr);
    const row=JSON.parse(result.stdout);
    assert.equal(row.status,'unverified');
    assert.deepEqual(row.intake,{fresh:0,submitted:16,revised:0,missing:0,conflicts:0});
    assert.equal(row.supplemental.length,9);
  }
});

test('action evidence needs three distinct times per required clip, on both LODs in one session',()=>{
  const job={...plant,requiredSequences:['run','walk']};
  const evidence=evidenceFor(job);
  const row=evidence.receipts[0];
  assert.ok(review(evidence,job).reasons.includes('missing_action_sequences'));
  for(const action of job.requiredSequences) for(const lod of [0,1]) for(const timeMs of [0,100,200]) {
    const path=action+'_'+lod+'_'+timeMs+'.png';
    evidence.files[path]=png(path);
    row.captures.push({...row.captures[0],lod,timeMs,action,path,sha256:sha(evidence.files[path])});
  }
  sign(job,row);
  assert.equal(review(evidence,job).status,'passed');
  for (const change of [{device:'phone'},{timeMs:0},{action:'run'},{subjects:['other']}]) {
    const changed=structuredClone(evidence);
    const receipt=changed.receipts[0];
    Object.assign(receipt.captures.at(-1),change);
    sign(job,receipt);
    assert.ok(review(changed,job).reasons.includes('missing_action_sequences'));
  }
});

test('local pre-review is a separate signed decision over the exact captures and build',()=>{
  const job={...plant,preReview:'local_hydrogen',requiredChecks:['contact']};
  const evidence=evidenceFor(job);
  const r=evidence.receipts[0];
  r.checks.push({code:'contact',at:[1,2,3],measured:.002,status:'passed'});
  sign(job,r);
  assert.ok(review(evidence,job).reasons.includes('missing_hydrogen'));
  const result={runtime:'local',model:'gemini-4-hydrogen-medium',runId:'test-run',
    targetId:r.targetId,assetDigest:r.assetDigest,decision:'approved',reviewer:r.reviewer,
    observations:{contact:'Both feet on measured support'},frames:r.captures.map(c=>c.sha256)};
  function archive(overrides={}) {
    const bytes=Buffer.from(JSON.stringify({...result,...overrides}));
    evidence.files['run.json']=bytes;
    r.hydrogen={path:'run.json',sha256:sha(bytes)};
    sign(job,r);
    return review(evidence,job);
  }
  assert.equal(archive().status,'passed');
  assert.ok(archive({runtime:'remote'}).reasons.includes('hydrogen_identity_or_verdict'));
  assert.ok(archive({observations:{}}).reasons.includes('missing_hydrogen_observation:contact'));
  assert.ok(archive({frames:result.frames.slice(1)}).reasons.includes('hydrogen_frame_mismatch'));
  assert.ok(archive({assetDigest:sha('stale')}).reasons.includes('hydrogen_identity_or_verdict'));
  archive();
  evidence.files['run.json'][0]=0;
  assert.ok(review(evidence,job).reasons.includes('hydrogen_digest'));
});

test('Hydrogen must review the architecture views as well as same-screen captures',()=>{
  const job={...queue.items[15],preReview:'local_hydrogen',requiredChecks:['access']};
  const evidence=evidenceFor(job),receipt=evidence.receipts[0];
  receipt.checks.push({code:'access',at:[0,0,0],measured:1,status:'passed'});
  const verify=()=>{
    const bytes=Buffer.from(JSON.stringify({runtime:'local',model:'flash',runId:'tower',
      targetId:job.targetId,assetDigest:receipt.assetDigest,decision:'approved',reviewer:receipt.reviewer,
      observations:{access:'Route through stair and landing'},frames:receipt.captures.map(c=>c.sha256)}));
    evidence.files['run.json']=bytes;
    receipt.hydrogen={path:'run.json',sha256:sha(bytes)};
    sign(job,receipt);
    return review(evidence,job);
  };
  assert.equal(verify().reasons.filter(r=>r.startsWith('missing_architecture_frame:')).length,8);
  for (const [path,bytes] of Object.entries(evidence.files)) {
    if (path.startsWith('captures/') && path.endsWith('.png'))
      receipt.captures.push({...receipt.captures[0],path,sha256:sha(bytes),lod:path.endsWith('lod1.png')?1:0});
  }
  assert.equal(verify().status,'passed');
});
