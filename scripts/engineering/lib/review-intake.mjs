import { createHash } from 'node:crypto';

const sha256 = data => createHash('sha256').update(data).digest('hex');
const text = value => typeof value === 'string' && value.trim().length > 0;
const id = value => text(value) && value === value.trim();

function requireData(condition, label) {
  if (!condition) throw new TypeError('Review intake: ' + label);
}

// Keep raw quotes intact. Object order, export timestamps, dispatch flags and tag order
// are not part of the version, but the complete viewing context (including pose) is.
function canonical(value) {
  if (Array.isArray(value)) return Array.from(value, canonical);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  requireData(value === null || ['string', 'boolean'].includes(typeof value) || Number.isFinite(value),
    'expected finite JSON');
  return value;
}

function snapshot(annotation, batchId) {
  const { id: annotationId = annotation.annotationId, targetId, targetType, packId, severity, tags, note, context } = annotation;
  requireData([annotationId, targetId, targetType, packId, severity].every(id) &&
    Array.isArray(tags) && Array.from(tags).every(text) && typeof note === 'string' &&
    (text(note) || tags.length) && context && Object.getPrototypeOf(context) === Object.prototype,
    'invalid annotation ' + annotationId);
  const pose = context.cameraPose;
  requireData(pose == null || [pose.yaw, pose.pitch, pose.distance].every(Number.isFinite),
    'invalid pose ' + annotationId);
  const content = { targetId, targetType, packId, severity, tags: [...tags].sort(), note, context };
  return { batchId, annotationId, targetId, contentSha256: sha256(JSON.stringify(canonical(content))), annotation };
}

// Parse the archived index by section. A substring elsewhere in the file is not evidence.
function indexRows(index) {
  return index.replaceAll('\r\n', '\n').split(/^### |^## (?=\d+\. [\[`])/m).slice(1).map(section => {
    const wave = /^(\d+)\. `([^`]+)` \| `([^`]+)` \| (.+) \(`([^`]+)`\)$/.exec(section.split('\n')[0]);
    if (wave) {
      const [,number,annotationId,severity,targetName,targetId]=wave;
      const meta=/^- 所属包：`([^`]+)` \| 分类：(.+) \| 标签：(.*)$/m.exec(section);
      const view=/^- 视角：`([^`]*)` \| 光照：`([^`]+)` \| 视口：`([^`]+)` \| URL：`([^`]+)`$/m.exec(section);
      const source=/^- 命中波次\/源码：(.+)$/m.exec(section);
      const notes=[...section.matchAll(/^- \*\*用户原话\*\*：(.*)$/gm)];
      requireData(meta && view && source && notes.length===1, 'malformed wave index');
      const note=notes[0][1];
      return {number:Number(number),annotationId,severity,targetName,targetId,packId:meta[1],category:meta[2],
        tags:meta[3]==='-'?[]:meta[3].split(', ').sort(),sourceLabel:source[1],
        note:note==='（无文字备注，仅标签/评级）'?'':note,
        context:{viewPreset:view[1],lighting:view[2],viewport:view[3],url:view[4]}};
    }
    const header = /^(\d+)\. \[([^\]]+)\] (.+) \(`([^`]+)`\)$/m.exec(section);
    const field = label => {
      const matches = [...section.matchAll(new RegExp('\\*\\*' + label + '\\*\\*[：:]([^|\\n]*)', 'g'))];
      return matches.length === 1 ? matches[0][1].trim() : null;
    };
    const quoted = value => /^`([^`]+)`$/.exec(value)?.[1];
    // Batch 2 uses a compact heading and a separate, JSON-encoded camera line.
    // Keep the original text in the archive. A GOOD marker is display text only.
    if (field('ID') !== null) {
      const annotationId = quoted(field('ID'));
      const views=[...section.matchAll(/^- \*\*视角\/动作\*\*[：:] (.*)$/gm)];
      const match = views.length===1 && /^viewPreset=`([^`]*)` \| lighting=`([^`]+)` \| craft=`([^`]+)` \| camera=`([^`]+)`$/
        .exec(views[0][1]);
      const notes = [...section.matchAll(/^- \*\*原话\*\*[：:] (.*)$/gm)];
      requireData(header && id(annotationId) && match && notes.length===1, 'malformed compact index');
      const [,preset,lighting,craft,camera]=match;
      const note=notes[0][1];
      return {
        number:Number(header[1]),severity:header[2],targetName:header[3],targetId:header[4],
        annotationId,packId:quoted(field('Pack')),camera:JSON.parse(camera),
        view:['`'+craft+'`',lighting,preset].filter(Boolean).join(' / '),
        tags:field('标签')?.split('、').sort() ?? [],
        note:header[2]==='GOOD' && note==='（无文字备注，标记为 GOOD）'?'':note,
        sourceRefs:[...section.matchAll(/^  - `(src\/content\/packs\/[^\n`]+:\d+)`$/gm)].map(m=>m[1]),
      };
    }
    const annotationId = quoted(field('批注 ID'));
    requireData(header && id(annotationId), 'malformed index section');
    const quotes = [...section.matchAll(/^- \*\*用户原话\*\*[：:]> (.*)$/gm)];
    return {
      number: Number(header[1]), severity: header[2], targetName: header[3], targetId: header[4],
      annotationId, packId: quoted(field('素材包')), view: field('档位/视角'),
      tags: field('标签')?.split('、').sort() ?? [],
      note: quotes.length === 1 ? quotes[0][1] : null,
      sourceRefs: [...(field('精确源码定位') ?? '').matchAll(/`([^`]+:\d+)`/g)].map(m => m[1]),
    };
  });
}

function compareIndex(source, entry, item) {
  const { craft, lighting, viewPreset } = source.context;
  const view = ['`' + craft + '`', lighting, viewPreset].filter(Boolean).join(' / ');
  const fields = ['targetId', 'packId', 'severity'];
  const mismatches = fields.filter(key => source[key] !== entry[key] || source[key] !== item[key]);
  for (const key of ['targetName', 'note']) if (source[key] !== entry[key]) mismatches.push(key);
  if ('camera' in entry && JSON.stringify(canonical(entry.camera))!==JSON.stringify(canonical(source.context.cameraPose)))
    mismatches.push('camera');
  if (!text(item.verify)) mismatches.push('verify');
  if (entry.context) {
    for (const [k,v] of Object.entries(entry.context)) if (v!==source.context[k]) mismatches.push(k);
    if (source.category!==entry.category) mismatches.push('category');
    if (entry.sourceLabel!==item.sourceLabel) mismatches.push('sourceLabel');
    if (!Array.isArray(item.sourceRefs) || !item.sourceRefs.length ||
        item.sourceRefs.some(s=>!/^src\/content\/packs\/[\w/]+\.js:[1-9]\d*$/.test(s))) mismatches.push('sourceRefs');
    if (JSON.stringify(canonical(item.camera ?? null))!==JSON.stringify(canonical(source.context.cameraPose)))
      mismatches.push('camera');
  } else if (entry.view !== view) mismatches.push('view');
  if (JSON.stringify(entry.tags) !== JSON.stringify([...source.tags].sort())) mismatches.push('tags');
  if (entry.number !== item.number) mismatches.push('number');
  if (!entry.context && (!entry.sourceRefs.length || JSON.stringify(entry.sourceRefs) !== JSON.stringify(item.sourceRefs)))
    mismatches.push('sourceRefs');
  return mismatches;
}

// previous accepts raw exports, raw annotations or returned intake rows, oldest first.
// A proposed revision must be explicitly acknowledged by its content hash.
function checkedSnapshot(row) {
  const prior = snapshot(row.annotation, row.batchId);
  requireData(prior.annotationId === row.annotationId && prior.contentSha256 === row.contentSha256,
    'inconsistent previous snapshot');
  return prior;
}

function historyRows(previous) {
  const rows = Array.isArray(previous) ? previous : [previous];
  return rows.flatMap(row => {
    if (Array.isArray(row.annotations)) return row.annotations.map(a => snapshot(a, row.batchId ?? null));
    if (row.annotation) {
      const prior = checkedSnapshot(row);
      const history = (row.previous ?? []).map(checkedSnapshot);
      requireData(history.every(r => r.annotationId === prior.annotationId), 'unrelated history');
      if (row.needsReview && row.reviewedContentSha256 !== prior.contentSha256) {
        requireData(history.length, 'missing original');
        return history;
      }
      return [...history, prior];
    }
    return [snapshot(row, row.batchId ?? null)];
  });
}

/**
 * batch is the archived JSON string (LF digest) or its parsed, two-space export.
 * dispatches is the gallery registry or its batches array. Only the current dispatch
 * is expected to be covered by this index. Supplemental water has no annotation ID.
 */
export function reviewIntake({ batch, index, queue, dispatches = [], previous = [] }) {
  const data = typeof batch === 'string' ? JSON.parse(batch) : batch;
  canonical([data, queue, dispatches, previous]);
  const raw = typeof batch === 'string' ? batch.replaceAll('\r\n', '\n') : JSON.stringify(batch, null, 2);
  const batches = Array.isArray(dispatches) ? dispatches : dispatches?.batches;
  requireData(id(queue?.batchId) && Array.isArray(queue.items) && Array.isArray(data?.annotations) &&
    typeof index === 'string' && Array.isArray(batches), 'batch, index, queue or dispatches');
  const { batchId } = queue;
  const result = { fresh: [], submitted: [], revised: [], missing: [], conflicts: [] };
  const blocked = new Set();
  function conflict(annotationId, code, details = {}) {
    blocked.add(annotationId);
    result.conflicts.push({ annotationId, code, ...details });
  }
  const indexedBatch = /原始 JSON[：:]\s*`(?:[^`]*\/)?([^`/]+)\.json`/.exec(index)?.[1] ??
    /^# .*（`(batch_[a-z0-9_]+)`）$/m.exec(index)?.[1];
  if ((data.batchId != null && data.batchId !== batchId) || (indexedBatch && indexedBatch !== batchId))
    conflict(null, 'batch_id');
  if (data.count !== undefined && data.count !== data.annotations.length) conflict(null, 'batch_count');
  const verifiedSource = sha256(raw) === queue.sourceSha256;
  const changedExport = queue.sourceSha256 !== undefined && !verifiedSource;
  if (changedExport) result.conflicts.push({ annotationId: null, code: 'source_digest' });

  function byId(rows, kind) {
    const map = new Map();
    for (const row of rows) {
      const key = row.annotationId;
      requireData(id(key), 'invalid ' + kind + ' ID');
      if (map.has(key)) {
        if (kind !== 'annotation' || map.get(key).contentSha256 !== row.contentSha256)
          conflict(key, 'duplicate_' + kind, { records: [map.get(key), row] });
      } else map.set(key, row);
    }
    return map;
  }
  const incoming = byId(data.annotations.map(a => snapshot(a, batchId)), 'annotation');
  const entries = byId(indexRows(index), 'index');
  const items = byId(queue.items, 'queue');
  const dispatched = new Map(), expected = new Set();
  for (const group of batches) {
    requireData(id(group.batchId) && Array.isArray(group.annotationIds), 'invalid dispatch');
    for (const key of group.annotationIds) {
      requireData(id(key), 'invalid dispatch ID');
      if (group.batchId === batchId) expected.add(key);
      const old = dispatched.get(key);
      if (old && (old.batchId !== group.batchId || old.owner !== group.owner))
        conflict(key, 'dispatch_conflict', { batches: [old.batchId, group.batchId] });
      else dispatched.set(key, group);
    }
  }

  const versions = new Map(), targets = new Map();
  const assetKey = row => JSON.stringify([row.annotation.packId, row.targetId]);
  function link(row) {
    const key = assetKey(row);
    if (!targets.has(key)) targets.set(key, new Map());
    targets.get(key).set(row.annotationId, { annotationId: row.annotationId, batchId: row.batchId });
  }
  for (const row of historyRows(previous)) {
    link(row);
    const list = versions.get(row.annotationId) ?? [];
    if (list.at(-1)?.contentSha256 !== row.contentSha256) list.push(row);
    versions.set(row.annotationId, list);
  }
  for (const row of incoming.values()) link(row);
  const keys = new Set([...incoming.keys(), ...entries.keys(), ...items.keys(), ...expected]);
  for (const key of keys) {
    const row = incoming.get(key), entry = entries.get(key), item = items.get(key);
    const absent = Object.entries({ batch: row, index: entry, queue: item })
      .filter(([, value]) => !value).map(([source]) => source);
    if (absent.length) result.missing.push({ annotationId: key, sources: absent });
    if (!row) continue;
    if (!absent.length) {
      const fields = compareIndex(row.annotation, entry, item);
      if (fields.length) conflict(key, 'index_queue_mismatch', { fields });
    }
    const prior = versions.get(key) ?? [];
    const related = [...targets.get(assetKey(row)).values()].filter(other => other.annotationId !== key);
    const record = { ...row, previous: prior, related };
    if (prior.length && prior.at(-1).contentSha256 !== row.contentSha256) {
      result.revised.push({ ...record, needsReview: true });
      continue;
    }
    if (absent.length || blocked.has(key) || blocked.has(null)) continue;
    // An ID-only dispatch cannot attest to a different batch's camera or text.
    if (!prior.length && dispatched.has(key) && !(expected.has(key) && verifiedSource))
      conflict(key, 'unknown_dispatched_version');
    else if (prior.length || dispatched.has(key)) result.submitted.push(record);
    else if (!changedExport) result.fresh.push(record);
  }
  return structuredClone(result);
}
