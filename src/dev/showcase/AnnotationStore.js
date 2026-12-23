/**
 * @file src/dev/showcase/AnnotationStore.js
 * Protected localStorage persistence, taxonomy definitions, cross-tab sync,
 * dispatched-batch auto-reconciliation, JSON backup/import deduplication,
 * and open-only Agent-ready Markdown handoff formatter for the Chronicles
 * of the Cinder Crown Showcase Museum annotation system.
 */

import dispatchedRegistryData from './dispatchedAnnotations.json' with { type: 'json' };
import {
  getAnnotationPresetByCode,
  resolveAnnotationPresetGroupId,
  resolveIssueCodes,
} from './AnnotationCategoryPresets.js';

export const ANNOTATION_STORAGE_KEY = 'cc_showcase_annotations_v1';
export const ANNOTATION_SCHEMA_VERSION = 1;
export const ANNOTATIONS_CHANGED_EVENT = 'cc:annotations-changed';

export const ANNOTATION_STATUS_OPEN = 'open';
export const ANNOTATION_STATUS_DISPATCHED = 'dispatched';
export const ANNOTATION_STATUSES = Object.freeze([
  ANNOTATION_STATUS_OPEN,
  ANNOTATION_STATUS_DISPATCHED,
]);

export const DISPATCHED_ANNOTATIONS_REGISTRY = dispatchedRegistryData;

export function normalizeAnnotationStatus(raw) {
  const val = String(raw || '').trim().toLowerCase();
  return val === ANNOTATION_STATUS_DISPATCHED
    ? ANNOTATION_STATUS_DISPATCHED
    : ANNOTATION_STATUS_OPEN;
}

export function isAnnotationDispatched(record) {
  return normalizeAnnotationStatus(record?.status) === ANNOTATION_STATUS_DISPATCHED;
}

export function buildDispatchedIndex(registryData = dispatchedRegistryData) {
  const index = new Map();
  const batches = Array.isArray(registryData?.batches) ? registryData.batches : [];
  for (const batch of batches) {
    if (!batch || typeof batch !== 'object') continue;
    const batchId = String(batch.batchId || '').trim();
    const label = String(batch.label || batchId || '已提交批次').trim();
    const dispatchedAt =
      typeof batch.dispatchedAt === 'string' && !Number.isNaN(Date.parse(batch.dispatchedAt))
        ? batch.dispatchedAt
        : null;
    const ids = Array.isArray(batch.annotationIds) ? batch.annotationIds : [];
    for (const rawId of ids) {
      const id = String(rawId || '').trim();
      if (!id) continue;
      index.set(id, { batchId, label, dispatchedAt });
    }
  }
  return index;
}

let _cachedDefaultDispatchedIndex = null;

export function getDispatchedBatchForId(id, registryData = dispatchedRegistryData) {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;
  if (registryData === dispatchedRegistryData) {
    if (!_cachedDefaultDispatchedIndex) {
      _cachedDefaultDispatchedIndex = buildDispatchedIndex(dispatchedRegistryData);
    }
    return _cachedDefaultDispatchedIndex.get(cleanId) || null;
  }
  return buildDispatchedIndex(registryData).get(cleanId) || null;
}

export const SEVERITY_OPTIONS = Object.freeze([
  Object.freeze({ id: 'P0', label: 'P0 必改', shortLabel: 'P0', order: 0 }),
  Object.freeze({ id: 'P1', label: 'P1 明显问题', shortLabel: 'P1', order: 1 }),
  Object.freeze({ id: 'P2', label: 'P2 细化建议', shortLabel: 'P2', order: 2 }),
  Object.freeze({ id: 'GOOD', label: '好评保留', shortLabel: '好评', order: 3 }),
]);

export const SEVERITY_BY_ID = Object.freeze(
  Object.fromEntries(SEVERITY_OPTIONS.map((item) => [item.id, item]))
);

export const TARGET_TYPES = Object.freeze(['asset', 'story', 'world_card', 'lore', 'page']);

export const TARGET_TYPE_LABELS = Object.freeze({
  asset: '3D 资产',
  story: '故事初稿',
  world_card: '世界词条',
  lore: '世界观文档',
  page: '展馆页面',
});

export const ASSET_ANNOTATION_TAGS = Object.freeze([
  '造型粗糙',
  '墙面太素/平',
  '比例不对',
  '穿模/悬空',
  '焊死/缺交互',
  '材质/配色怪',
  '动画/关节问题',
  '朝向/居中异常',
  '性能/卡顿',
  '其他',
]);

export const NARRATIVE_ANNOTATION_TAGS = Object.freeze([
  'AI味太重',
  '剧情不知所云',
  '人物扁平',
  '设定冲突/生僻词',
  '排版/阅读体验',
  '好评示范',
  '其他',
]);

export const PAGE_ANNOTATION_TAGS = Object.freeze([
  '排版/阅读体验',
  '交互/点击不便',
  '加载/性能问题',
  '视觉风格建议',
  '好评示范',
  '其他',
]);

export function getTagsForTargetType(targetType) {
  if (targetType === 'asset') return ASSET_ANNOTATION_TAGS;
  if (targetType === 'story' || targetType === 'world_card' || targetType === 'lore') {
    return NARRATIVE_ANNOTATION_TAGS;
  }
  return PAGE_ANNOTATION_TAGS;
}

export function makeTargetKey(targetType, targetId) {
  return `${String(targetType || 'page')}:${String(targetId || '')}`;
}

function generateAnnotationId() {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `ann_${ts}_${rand}`;
}

function normalizeSeverity(raw) {
  const val = String(raw || '').trim().toUpperCase();
  return SEVERITY_BY_ID[val] ? val : 'P1';
}

function normalizeTargetType(raw) {
  const val = String(raw || '').trim();
  return TARGET_TYPES.includes(val) ? val : 'page';
}

function normalizeTags(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const clean = String(item || '').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

function normalizeCameraPose(pose) {
  if (!pose || typeof pose !== 'object') return null;
  const yaw = Number(pose.yaw);
  const pitch = Number(pose.pitch);
  const distance = Number(pose.distance);
  if (!Number.isFinite(yaw) && !Number.isFinite(pitch) && !Number.isFinite(distance)) {
    return null;
  }
  return {
    yaw: Number.isFinite(yaw) ? +yaw.toFixed(3) : 0,
    pitch: Number.isFinite(pitch) ? +pitch.toFixed(3) : 0,
    distance: Number.isFinite(distance) ? +distance.toFixed(2) : 0,
  };
}

function normalizeStyleVariant(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'v1' || val === 'varianta') return 'v1';
  if (val === 'v2' || val === 'variantb') return 'v2';
  return null;
}

function normalizeMotionClip(raw) {
  const val = String(raw || '').trim();
  return val || null;
}

function normalizeContext(ctx) {
  const src = ctx && typeof ctx === 'object' ? ctx : {};
  const out = {
    craft: String(src.craft || '').trim(),
    lighting: String(src.lighting || '').trim(),
    viewPreset: String(src.viewPreset || '').trim(),
    cameraPose: normalizeCameraPose(src.cameraPose),
    url: String(src.url || '').trim(),
    page: String(src.page || '').trim(),
    tab: String(src.tab || '').trim(),
    viewport: String(src.viewport || '').trim(),
  };
  const styleVariant = normalizeStyleVariant(src.activeStyleVariant);
  if (styleVariant) out.activeStyleVariant = styleVariant;
  const motionClip = normalizeMotionClip(src.activeMotionClip);
  if (motionClip) out.activeMotionClip = motionClip;
  const motionLabel = String(src.activeMotionLabel || '').trim();
  if (motionLabel) out.activeMotionLabel = motionLabel;
  return out;
}

export function normalizeAnnotationRecord(raw, fallbackNow = new Date().toISOString()) {
  if (!raw || typeof raw !== 'object') return null;
  const targetType = normalizeTargetType(raw.targetType);
  const targetId = String(raw.targetId || '').trim();
  const targetName = String(raw.targetName || targetId || '未命名条目').trim();
  const packId = String(raw.packId || '').trim();
  const category = String(raw.category || '').trim();
  const presetGroup =
    targetType === 'asset'
      ? resolveAnnotationPresetGroupId({
          presetGroup: raw.presetGroup,
          assetCategory: raw.assetCategory,
          category,
          domain: raw.domain,
          subCategory: raw.subCategory,
          packId,
          targetId,
        })
      : String(raw.presetGroup || '').trim();

  let tags = normalizeTags(raw.tags);
  const issueCodes = resolveIssueCodes({
    issueCodes: raw.issueCodes,
    tags,
    groupId: presetGroup,
  });
  if (!tags.length && issueCodes.length) {
    tags = normalizeTags(
      issueCodes.map((code) => getAnnotationPresetByCode(code)?.label || code)
    );
  }
  const note = String(raw.note || '').trim();
  if (!tags.length && !note) return null;

  const createdAt =
    typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : fallbackNow;
  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? raw.updatedAt
      : createdAt;

  const status = normalizeAnnotationStatus(raw.status);
  const dispatchedAt =
    status === ANNOTATION_STATUS_DISPATCHED &&
    typeof raw.dispatchedAt === 'string' &&
    !Number.isNaN(Date.parse(raw.dispatchedAt))
      ? raw.dispatchedAt
      : null;
  const dispatchedBatch =
    status === ANNOTATION_STATUS_DISPATCHED
      ? String(raw.dispatchedBatch || '').trim()
      : '';
  const reopenedManually =
    status === ANNOTATION_STATUS_OPEN ? Boolean(raw.reopenedManually) : false;

  const context = normalizeContext(raw.context);
  const activeStyleVariant = normalizeStyleVariant(
    raw.activeStyleVariant ?? context.activeStyleVariant
  );
  const activeMotionClip = normalizeMotionClip(
    raw.activeMotionClip ?? context.activeMotionClip
  );

  return {
    id: String(raw.id || '').trim() || generateAnnotationId(),
    createdAt,
    updatedAt,
    targetType,
    targetId: targetId || 'unknown',
    targetName,
    packId,
    category,
    presetGroup,
    severity: normalizeSeverity(raw.severity),
    tags,
    issueCodes,
    activeStyleVariant,
    activeMotionClip,
    note,
    context,
    status,
    dispatchedAt,
    dispatchedBatch,
    reopenedManually,
  };
}

function cloneRecord(rec) {
  return {
    ...rec,
    tags: [...rec.tags],
    issueCodes: [...(rec.issueCodes || [])],
    context: {
      ...rec.context,
      cameraPose: rec.context.cameraPose ? { ...rec.context.cameraPose } : null,
    },
  };
}

function compareRecordsNewestFirst(a, b) {
  const ta = Date.parse(a.updatedAt || a.createdAt || '') || 0;
  const tb = Date.parse(b.updatedAt || b.createdAt || '') || 0;
  if (tb !== ta) return tb - ta;
  return String(b.id).localeCompare(String(a.id));
}

function resolveBrowserStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const probe = '__cc_ann_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function summarizeAnnotations(records = []) {
  const severityCounts = { P0: 0, P1: 0, P2: 0, GOOD: 0 };
  const typeCounts = { asset: 0, story: 0, world_card: 0, lore: 0, page: 0 };
  const tagMap = new Map();
  const packMap = new Map();
  const uniqueTargets = new Set();
  let openCount = 0;
  let dispatchedCount = 0;

  for (const rec of records) {
    if (!rec) continue;
    if (isAnnotationDispatched(rec)) {
      dispatchedCount += 1;
    } else {
      openCount += 1;
    }

    const sev = normalizeSeverity(rec.severity);
    severityCounts[sev] = (severityCounts[sev] || 0) + 1;

    const tType = normalizeTargetType(rec.targetType);
    typeCounts[tType] = (typeCounts[tType] || 0) + 1;
    uniqueTargets.add(makeTargetKey(tType, rec.targetId));

    for (const tag of rec.tags || []) {
      if (!tagMap.has(tag)) {
        tagMap.set(tag, { tag, count: 0, targets: new Map() });
      }
      const bucket = tagMap.get(tag);
      bucket.count += 1;
      bucket.targets.set(makeTargetKey(tType, rec.targetId), rec.targetName);
    }

    if (rec.packId && (sev === 'P0' || sev === 'P1')) {
      if (!packMap.has(rec.packId)) {
        packMap.set(rec.packId, { packId: rec.packId, count: 0, p0Count: 0 });
      }
      const pBucket = packMap.get(rec.packId);
      pBucket.count += 1;
      if (sev === 'P0') pBucket.p0Count += 1;
    }
  }

  const topTags = Array.from(tagMap.values())
    .map((entry) => ({
      tag: entry.tag,
      count: entry.count,
      targetCount: entry.targets.size,
      sampleNames: Array.from(entry.targets.values()).slice(0, 5),
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));

  const hotspotPacks = Array.from(packMap.values())
    .filter((p) => p.count >= 2)
    .sort((a, b) => b.p0Count - a.p0Count || b.count - a.count || a.packId.localeCompare(b.packId));

  return {
    total: records.length,
    openCount,
    dispatchedCount,
    uniqueTargetCount: uniqueTargets.size,
    severityCounts,
    typeCounts,
    topTags,
    hotspotPacks,
  };
}

function escapeMdCell(raw) {
  return String(raw ?? '')
    .replace(/\r?\n/g, ' / ')
    .replace(/\|/g, '\\|')
    .trim();
}

function formatCraftShort(craft) {
  if (!craft) return '';
  if (craft === 'v3_mastercraft') return 'v3';
  if (craft === 'v2_sculpted') return 'v2';
  if (craft === 'v1_legacy') return 'v1';
  return craft;
}

function formatContextInline(ctx, rec = null) {
  if (!ctx || typeof ctx !== 'object') return '-';
  const parts = [];
  const craft = formatCraftShort(ctx.craft);
  if (craft) parts.push(craft);
  const styleVariant = rec?.activeStyleVariant || ctx.activeStyleVariant || null;
  if (styleVariant) parts.push(`variant=${styleVariant}`);
  const motionClip = rec?.activeMotionClip || ctx.activeMotionClip || null;
  if (motionClip) parts.push(`clip=${motionClip}`);
  if (ctx.lighting) parts.push(ctx.lighting);
  if (ctx.viewPreset) parts.push(ctx.viewPreset);
  if (ctx.tab && !ctx.lighting && !craft) parts.push(ctx.tab);
  if (ctx.cameraPose && Number.isFinite(ctx.cameraPose.distance) && ctx.cameraPose.distance > 0) {
    parts.push(`cam(${ctx.cameraPose.yaw},${ctx.cameraPose.pitch},${ctx.cameraPose.distance}m)`);
  }
  if (ctx.url) parts.push(ctx.url);
  return parts.length ? parts.join(' / ') : '-';
}

/**
 * Formats annotations into a structured, Agent-ready Markdown report with
 * cross-asset frequency aggregation, grouped detail tables, and a lossless JSON block.
 * Defaults to `onlyOpen: true` so already-dispatched annotations are never re-submitted.
 */
export function formatForAgentMarkdown(records = [], options = {}) {
  const allList = Array.isArray(records) ? records.filter(Boolean) : [];
  const exportedAt = options.exportedAt || new Date().toISOString();
  const includeJson = options.includeJson !== false;
  const onlyOpen = options.onlyOpen !== false;

  const openList = allList.filter((r) => !isAnnotationDispatched(r));
  const dispatchedList = allList.filter((r) => isAnnotationDispatched(r));
  const list = onlyOpen ? openList : allList;
  const skippedDispatchedCount = onlyOpen ? dispatchedList.length : 0;
  const summary = summarizeAnnotations(list);

  const lines = [];
  lines.push(onlyOpen ? '# 烬冠之门展馆批注汇总' : '# 烬冠之门展馆批注汇总（含历史已提交）');
  lines.push('');
  lines.push(`- 导出时间: ${exportedAt}`);

  if (onlyOpen) {
    const skippedNote =
      skippedDispatchedCount > 0
        ? `（已跳过 ${skippedDispatchedCount} 条已提交处理的历史批注）`
        : '';
    if (list.length === 0) {
      lines.push(`- 本次待处理新批注：0 条${skippedNote}`);
      lines.push('');
      if (skippedDispatchedCount > 0) {
        lines.push(`暂无待提交的新批注（${skippedDispatchedCount} 条历史批注均已标记「已提交处理」）。`);
      } else {
        lines.push('当前暂无批注记录。');
      }
      return lines.join('\n');
    }
    const detailParts = [`覆盖 ${summary.uniqueTargetCount} 个对象`];
    if (skippedDispatchedCount > 0) {
      detailParts.push(`已跳过 ${skippedDispatchedCount} 条已提交处理的历史批注`);
    }
    lines.push(`- 本次待处理新批注：${summary.total} 条（${detailParts.join('，')}）`);
  } else {
    if (list.length === 0) {
      lines.push('- 批注总数：0 条');
      lines.push('');
      lines.push('当前暂无批注记录。');
      return lines.join('\n');
    }
    lines.push(
      `- 批注总数：${summary.total} 条（覆盖 ${summary.uniqueTargetCount} 个对象；未处理 ${openList.length} 条，已提交处理 ${dispatchedList.length} 条）`
    );
  }

  lines.push(
    `- 严重度分布: P0 必改 ${summary.severityCounts.P0} / P1 明显问题 ${summary.severityCounts.P1} / P2 细化建议 ${summary.severityCounts.P2} / 好评保留 ${summary.severityCounts.GOOD}`
  );

  lines.push('');
  lines.push('## 1. 高频共性问题统计（Workflow 迭代优先）');
  lines.push('');
  if (summary.topTags.length > 0) {
    for (const item of summary.topTags) {
      const sampleText = item.sampleNames.length > 0 ? `（涉及 ${item.targetCount} 项: ${item.sampleNames.join('、')}${item.targetCount > item.sampleNames.length ? ' 等' : ''}）` : '';
      lines.push(`- **${item.tag}** ×${item.count}${sampleText}`);
    }
  } else {
    lines.push('- 暂无标签归类，均为纯文字批注。');
  }

  if (summary.hotspotPacks.length > 0) {
    lines.push('');
    lines.push('### 高发素材包 / 分组（P0 与 P1）');
    lines.push('');
    for (const p of summary.hotspotPacks) {
      const p0Part = p.p0Count > 0 ? `，其中 P0 ${p.p0Count} 条` : '';
      lines.push(`- \`${p.packId}\`: ${p.count} 条问题${p0Part}`);
    }
  }

  lines.push('');
  lines.push('## 2. 分类型批注明细');

  for (const targetType of TARGET_TYPES) {
    const group = list
      .filter((r) => normalizeTargetType(r.targetType) === targetType)
      .sort((a, b) => {
        const oa = SEVERITY_BY_ID[a.severity]?.order ?? 9;
        const ob = SEVERITY_BY_ID[b.severity]?.order ?? 9;
        if (oa !== ob) return oa - ob;
        return compareRecordsNewestFirst(a, b);
      });
    if (!group.length) continue;

    lines.push('');
    lines.push(`### ${TARGET_TYPE_LABELS[targetType]}（${group.length} 条）`);
    lines.push('');
    if (onlyOpen) {
      lines.push('| 级别 | 对象名称 | 对象 ID | 素材包 / 分组 | 问题标签 | 批注说明 | 现场上下文 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    } else {
      lines.push('| 状态 | 级别 | 对象名称 | 对象 ID | 素材包 / 分组 | 问题标签 | 批注说明 | 现场上下文 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
    }

    for (const rec of group) {
      const sevLabel = SEVERITY_BY_ID[rec.severity]?.label || rec.severity;
      const baseTagsText = rec.tags.length ? rec.tags.join('、') : '-';
      const codesPart =
        Array.isArray(rec.issueCodes) && rec.issueCodes.length > 0
          ? ` [${rec.issueCodes.join(', ')}]`
          : '';
      const tagsText = `${baseTagsText}${codesPart}`;
      const noteText = rec.note || '-';
      const packCol = rec.packId || rec.category || '-';
      if (onlyOpen) {
        lines.push(
          `| ${escapeMdCell(sevLabel)} | ${escapeMdCell(rec.targetName)} | \`${escapeMdCell(rec.targetId)}\` | ${escapeMdCell(packCol)} | ${escapeMdCell(tagsText)} | ${escapeMdCell(noteText)} | ${escapeMdCell(formatContextInline(rec.context, rec))} |`
        );
      } else {
        const statusCell = isAnnotationDispatched(rec)
          ? rec.dispatchedBatch
            ? `已提交处理 (${rec.dispatchedBatch})`
            : '已提交处理'
          : '未处理';
        lines.push(
          `| ${escapeMdCell(statusCell)} | ${escapeMdCell(sevLabel)} | ${escapeMdCell(rec.targetName)} | \`${escapeMdCell(rec.targetId)}\` | ${escapeMdCell(packCol)} | ${escapeMdCell(tagsText)} | ${escapeMdCell(noteText)} | ${escapeMdCell(formatContextInline(rec.context, rec))} |`
        );
      }
    }
  }

  if (includeJson) {
    lines.push('');
    lines.push('## 3. 结构化 JSON 数据');
    lines.push('');
    lines.push('```json');
    lines.push(
      JSON.stringify(
        {
          schemaVersion: ANNOTATION_SCHEMA_VERSION,
          exportedAt,
          onlyOpen,
          count: list.length,
          skippedDispatchedCount,
          annotations: list,
        },
        null,
        2
      )
    );
    lines.push('```');
  }

  return lines.join('\n');
}

export function buildExportFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `cinder-crown-annotations-${y}${m}${d}-${hh}${mm}.json`;
}

export class AnnotationStore {
  constructor(options = {}) {
    this.storage = options.storage !== undefined ? options.storage : resolveBrowserStorage();
    this._dispatchedRegistry =
      options.dispatchedRegistry !== undefined
        ? options.dispatchedRegistry
        : dispatchedRegistryData;
    this._memoryFallback = [];
    this._listeners = new Set();
    this._indexDirty = true;
    this._statusCountsCache = null;
    this._targetSummaryCache = null;
    this._records = this._load();
    this.reconcileDispatched({ silent: true });
    this._bindStorageSync();
  }

  _invalidateIndex() {
    this._indexDirty = true;
    this._statusCountsCache = null;
    this._targetSummaryCache = null;
  }

  _ensureIndex() {
    if (!this._indexDirty && this._statusCountsCache && this._targetSummaryCache) {
      return;
    }
    const targetMap = new Map();
    let open = 0;
    let dispatched = 0;
    for (let i = 0; i < this._records.length; i += 1) {
      const r = this._records[i];
      if (!r) continue;
      const isDisp = isAnnotationDispatched(r);
      if (isDisp) dispatched += 1;
      else open += 1;
      const key = makeTargetKey(r.targetType, r.targetId);
      let entry = targetMap.get(key);
      if (!entry) {
        entry = { total: 0, open: 0, dispatched: 0 };
        targetMap.set(key, entry);
      }
      entry.total += 1;
      if (isDisp) entry.dispatched += 1;
      else entry.open += 1;
    }
    this._statusCountsCache = { total: open + dispatched, open, dispatched };
    this._targetSummaryCache = targetMap;
    this._indexDirty = false;
  }

  _bindStorageSync() {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    this._onWindowStorage = (event) => {
      if (event && event.key && event.key !== ANNOTATION_STORAGE_KEY) return;
      this._records = this._load();
      this._invalidateIndex();
      this.reconcileDispatched({ silent: true });
      this._notify('sync');
    };
    window.addEventListener('storage', this._onWindowStorage);
  }

  _load() {
    if (!this.storage) {
      return this._memoryFallback.map(cloneRecord).sort(compareRecordsNewestFirst);
    }
    try {
      const raw = this.storage.getItem(ANNOTATION_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const sourceList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.annotations)
          ? parsed.annotations
          : [];
      const out = [];
      const seen = new Set();
      for (const item of sourceList) {
        const normalized = normalizeAnnotationRecord(item);
        if (!normalized || seen.has(normalized.id)) continue;
        seen.add(normalized.id);
        out.push(normalized);
      }
      return out.sort(compareRecordsNewestFirst);
    } catch {
      return [];
    }
  }

  _save() {
    const sorted = this._records.slice().sort(compareRecordsNewestFirst);
    this._records = sorted;
    this._invalidateIndex();
    if (!this.storage) {
      this._memoryFallback = sorted.map(cloneRecord);
      return true;
    }
    try {
      const payload = {
        schemaVersion: ANNOTATION_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        annotations: sorted,
      };
      this.storage.setItem(ANNOTATION_STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      this._memoryFallback = sorted.map(cloneRecord);
      return false;
    }
  }

  _notify(reason = 'update') {
    const snapshot = this.list();
    for (const listener of this._listeners) {
      try {
        listener(snapshot, reason);
      } catch {
        // Isolate subscriber errors.
      }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(
          new CustomEvent(ANNOTATIONS_CHANGED_EVENT, {
            detail: { count: snapshot.length, reason },
          })
        );
      } catch {
        // Ignore constrained environments.
      }
    }
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  reload() {
    this._records = this._load();
    this._invalidateIndex();
    this.reconcileDispatched({ silent: true });
    return this.list();
  }

  /**
   * Auto-reconciles local annotations against repo-registered dispatched batches
   * (dispatchedAnnotations.json). Marks matching open records as `dispatched`
   * unless the user manually reopened them, while preserving 100% of records.
   */
  reconcileDispatched(options = {}) {
    const registry = options.registry !== undefined ? options.registry : this._dispatchedRegistry;
    const silent = Boolean(options.silent);
    const index = buildDispatchedIndex(registry);
    let reconciledCount = 0;

    if (index.size > 0) {
      const nowIso = new Date().toISOString();
      for (let i = 0; i < this._records.length; i += 1) {
        const rec = this._records[i];
        if (!rec || isAnnotationDispatched(rec) || rec.reopenedManually) continue;
        const batch = index.get(rec.id);
        if (!batch) continue;
        this._records[i] = {
          ...rec,
          status: ANNOTATION_STATUS_DISPATCHED,
          dispatchedBatch: batch.label,
          dispatchedAt: batch.dispatchedAt || nowIso,
          reopenedManually: false,
        };
        reconciledCount += 1;
      }
    }

    if (reconciledCount > 0) {
      this._save();
      if (!silent) {
        this._notify('reconcile');
      }
    }

    return {
      reconciledCount,
      total: this._records.length,
      openCount: this.countOpen(),
      dispatchedCount: this.countDispatched(),
    };
  }

  list() {
    return this._records.map(cloneRecord);
  }

  listOpen() {
    return this._records.filter((r) => !isAnnotationDispatched(r)).map(cloneRecord);
  }

  listDispatched() {
    return this._records.filter((r) => isAnnotationDispatched(r)).map(cloneRecord);
  }

  count() {
    return this._records.length;
  }

  countOpen() {
    this._ensureIndex();
    return this._statusCountsCache.open;
  }

  countDispatched() {
    this._ensureIndex();
    return this._statusCountsCache.dispatched;
  }

  countByStatus() {
    this._ensureIndex();
    const { total, open, dispatched } = this._statusCountsCache;
    return { total, open, dispatched };
  }

  getById(id) {
    const match = this._records.find((r) => r.id === id);
    return match ? cloneRecord(match) : null;
  }

  getForTarget(targetType, targetId) {
    const key = makeTargetKey(targetType, targetId);
    return this._records
      .filter((r) => makeTargetKey(r.targetType, r.targetId) === key)
      .map(cloneRecord);
  }

  countForTarget(targetType, targetId) {
    this._ensureIndex();
    const hit = this._targetSummaryCache.get(makeTargetKey(targetType, targetId));
    return hit ? hit.total : 0;
  }

  getTargetStatusSummary(targetType, targetId) {
    this._ensureIndex();
    const hit = this._targetSummaryCache.get(makeTargetKey(targetType, targetId));
    return hit ? { total: hit.total, open: hit.open, dispatched: hit.dispatched } : { total: 0, open: 0, dispatched: 0 };
  }

  countByTargetMap() {
    const map = new Map();
    for (const r of this._records) {
      const key = makeTargetKey(r.targetType, r.targetId);
      const prev = map.get(key);
      const sevOrder = SEVERITY_BY_ID[r.severity]?.order ?? 9;
      const dispatched = isAnnotationDispatched(r);
      if (!prev) {
        map.set(key, {
          count: 1,
          openCount: dispatched ? 0 : 1,
          dispatchedCount: dispatched ? 1 : 0,
          highestSeverity: r.severity,
          highestOrder: sevOrder,
        });
      } else {
        prev.count += 1;
        if (dispatched) {
          prev.dispatchedCount += 1;
        } else {
          prev.openCount += 1;
        }
        if (sevOrder < prev.highestOrder) {
          prev.highestSeverity = r.severity;
          prev.highestOrder = sevOrder;
        }
      }
    }
    return map;
  }

  markDispatched(ids, batchLabel = '', options = {}) {
    const idList = Array.isArray(ids)
      ? ids
      : ids instanceof Set
        ? Array.from(ids)
        : ids
          ? [ids]
          : [];
    const idSet = new Set(idList.map((item) => String(item || '').trim()).filter(Boolean));
    if (idSet.size === 0) {
      return { markedCount: 0, markedIds: [], batchLabel: '', dispatchedAt: null };
    }

    const label = String(batchLabel || '').trim() || '手动提交';
    const dispatchedAt =
      typeof options.dispatchedAt === 'string' && !Number.isNaN(Date.parse(options.dispatchedAt))
        ? options.dispatchedAt
        : new Date().toISOString();
    const markedIds = [];

    for (let i = 0; i < this._records.length; i += 1) {
      const rec = this._records[i];
      if (!rec || !idSet.has(rec.id)) continue;
      if (isAnnotationDispatched(rec) && rec.dispatchedBatch === label) continue;
      this._records[i] = {
        ...rec,
        status: ANNOTATION_STATUS_DISPATCHED,
        dispatchedAt,
        dispatchedBatch: label,
        reopenedManually: false,
      };
      markedIds.push(rec.id);
    }

    if (markedIds.length > 0) {
      this._save();
      this._notify('dispatch');
    }

    return {
      markedCount: markedIds.length,
      markedIds,
      batchLabel: label,
      dispatchedAt,
    };
  }

  markAllOpenDispatched(batchLabel = '', options = {}) {
    const openIds = this._records
      .filter((r) => !isAnnotationDispatched(r))
      .map((r) => r.id);
    return this.markDispatched(openIds, batchLabel, options);
  }

  reopenAnnotation(id) {
    const idx = this._records.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    const prev = this._records[idx];
    const next = {
      ...prev,
      status: ANNOTATION_STATUS_OPEN,
      dispatchedAt: null,
      dispatchedBatch: '',
      reopenedManually: true,
    };
    this._records[idx] = next;
    this._save();
    this._notify('reopen');
    return cloneRecord(next);
  }

  add(input) {
    const now = new Date().toISOString();
    const record = normalizeAnnotationRecord(
      {
        ...input,
        id: input?.id || generateAnnotationId(),
        createdAt: now,
        updatedAt: now,
      },
      now
    );
    if (!record) {
      throw new Error('Annotation requires at least one tag or a non-empty note.');
    }
    this._records = [record, ...this._records.filter((r) => r.id !== record.id)];
    this._save();
    this._notify('add');
    return cloneRecord(record);
  }

  update(id, patch = {}) {
    const idx = this._records.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    const prev = this._records[idx];
    const now = new Date().toISOString();
    const hasExplicitTagsPatch = Object.prototype.hasOwnProperty.call(patch, 'tags');
    const hasExplicitCodesPatch = Object.prototype.hasOwnProperty.call(patch, 'issueCodes');
    const nextIssueCodes = hasExplicitCodesPatch
      ? patch.issueCodes
      : hasExplicitTagsPatch
        ? []
        : prev.issueCodes;
    const merged = normalizeAnnotationRecord(
      {
        ...prev,
        ...patch,
        issueCodes: nextIssueCodes,
        id: prev.id,
        createdAt: prev.createdAt,
        updatedAt: now,
        context: patch.context ? { ...prev.context, ...patch.context } : prev.context,
      },
      now
    );
    if (!merged) {
      throw new Error('Updated annotation requires at least one tag or a non-empty note.');
    }
    this._records[idx] = merged;
    this._save();
    this._notify('update');
    return cloneRecord(merged);
  }

  remove(id) {
    const before = this._records.length;
    this._records = this._records.filter((r) => r.id !== id);
    if (this._records.length === before) return false;
    this._save();
    this._notify('remove');
    return true;
  }

  clearAll() {
    const removed = this._records.length;
    this._records = [];
    this._save();
    this._notify('clear');
    return removed;
  }

  getSummary() {
    return summarizeAnnotations(this._records);
  }

  exportPayload(options = {}) {
    const opts = typeof options === 'object' && options !== null ? options : {};
    const onlyOpen = opts.onlyOpen !== false;
    const allRecords = this.list();
    const dispatchedCount = allRecords.filter(isAnnotationDispatched).length;
    const records = onlyOpen ? allRecords.filter((r) => !isAnnotationDispatched(r)) : allRecords;
    const skippedDispatchedCount = onlyOpen ? dispatchedCount : 0;
    return {
      schemaVersion: ANNOTATION_SCHEMA_VERSION,
      project: 'chronicles-of-the-cinder-crown',
      exportedAt: opts.exportedAt || new Date().toISOString(),
      onlyOpen,
      count: records.length,
      totalStoredCount: allRecords.length,
      skippedDispatchedCount,
      summary: summarizeAnnotations(records),
      annotations: records,
    };
  }

  exportJson(prettyOrOptions = true) {
    let pretty = true;
    let payloadOptions = {};
    if (typeof prettyOrOptions === 'boolean') {
      pretty = prettyOrOptions;
    } else if (prettyOrOptions && typeof prettyOrOptions === 'object') {
      pretty = prettyOrOptions.pretty !== false;
      payloadOptions = prettyOrOptions;
    }
    return JSON.stringify(this.exportPayload(payloadOptions), null, pretty ? 2 : 0);
  }

  formatForAgentMarkdown(options = {}) {
    return formatForAgentMarkdown(this.list(), options);
  }

  importJson(rawOrObj) {
    let parsed = rawOrObj;
    if (typeof rawOrObj === 'string') {
      parsed = JSON.parse(rawOrObj);
    }
    const incoming = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.annotations)
        ? parsed.annotations
        : null;
    if (!incoming) {
      throw new Error('无效的批注 JSON 格式（未找到 annotations 数组）。');
    }

    const byId = new Map(this._records.map((r) => [r.id, r]));
    let added = 0;
    let updated = 0;
    let skipped = 0;

    for (const raw of incoming) {
      const normalized = normalizeAnnotationRecord(raw);
      if (!normalized) {
        skipped += 1;
        continue;
      }
      const existing = byId.get(normalized.id);
      if (!existing) {
        byId.set(normalized.id, normalized);
        added += 1;
      } else {
        const oldTs = Date.parse(existing.updatedAt || existing.createdAt || '') || 0;
        const newTs = Date.parse(normalized.updatedAt || normalized.createdAt || '') || 0;
        if (newTs > oldTs) {
          const incomingHasExplicitStatus = raw && typeof raw === 'object' && 'status' in raw;
          const preservedStatus =
            !incomingHasExplicitStatus && !normalized.reopenedManually && isAnnotationDispatched(existing)
              ? {
                  status: existing.status,
                  dispatchedAt: existing.dispatchedAt,
                  dispatchedBatch: existing.dispatchedBatch,
                  reopenedManually: false,
                }
              : {};
          byId.set(normalized.id, { ...normalized, ...preservedStatus });
          updated += 1;
        } else {
          skipped += 1;
        }
      }
    }

    this._records = Array.from(byId.values()).sort(compareRecordsNewestFirst);
    const reconcileRes = this.reconcileDispatched({ silent: true });
    this._save();
    this._notify('import');
    return {
      added,
      updated,
      skipped,
      reconciled: reconcileRes.reconciledCount,
      total: this._records.length,
    };
  }

  dispose() {
    if (this._onWindowStorage && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('storage', this._onWindowStorage);
    }
    this._listeners.clear();
  }
}

let sharedStore = null;

export function getAnnotationStore() {
  if (!sharedStore) {
    sharedStore = new AnnotationStore();
  }
  return sharedStore;
}
