/**
 * @file scripts/export/world-bake/batch.mjs
 * Deterministic K/M batch slicing for resumable chunked catalog baking.
 */

export function parseBatchSpec(raw) {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const index = Number(raw.index);
    const total = Number(raw.total);
    if (!Number.isSafeInteger(index) || !Number.isSafeInteger(total) || total < 1 || index < 1 || index > total) {
      throw new Error(`Invalid --batch spec: ${JSON.stringify(raw)} (expected K/M with 1 <= K <= M)`);
    }
    return { index, total, label: `${index}/${total}` };
  }
  const match = /^(\d+)\/(\d+)$/.exec(String(raw).trim());
  if (!match) {
    throw new Error(`Invalid --batch "${raw}" (expected K/M, e.g. 1/4)`);
  }
  const index = Number(match[1]);
  const total = Number(match[2]);
  if (!Number.isSafeInteger(index) || !Number.isSafeInteger(total) || total < 1 || index < 1 || index > total) {
    throw new Error(`Invalid --batch "${raw}" (expected 1 <= K <= M)`);
  }
  return { index, total, label: `${index}/${total}` };
}

export function sliceBatch(items, batchSpec) {
  if (!batchSpec) return items;
  const { index, total } = parseBatchSpec(batchSpec);
  const base = Math.floor(items.length / total);
  const rem = items.length % total;
  const start = (index - 1) * base + Math.min(index - 1, rem);
  const end = start + base + (index - 1 < rem ? 1 : 0);
  return items.slice(start, end);
}
