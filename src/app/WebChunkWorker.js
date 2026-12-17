/**
 * @file src/app/WebChunkWorker.js
 * Browser/WebView ESM Worker factory kept outside the VoxelChunkWorker dependency
 * graph so Vite bundles `src/workers/VoxelChunkWorker.js` as a module Worker entry
 * without recursive bundling or raw orphan URL emission.
 *
 * Planned production consumer: `WP-22AK` via `directorWorldOptions` in
 * `src/app/WorldSystemBinding.js` on explicitly enabled browser streaming paths.
 */

function normalizeExplicitWorkerUrl(workerUrl) {
  if (workerUrl === undefined || workerUrl === null) {
    return null;
  }
  if (workerUrl instanceof URL) {
    return workerUrl;
  }
  if (typeof workerUrl === 'string' && workerUrl.trim().length > 0) {
    return workerUrl;
  }
  throw new TypeError('[WebChunkWorker] workerUrl must be a non-empty string or URL');
}

/**
 * Instantiates a browser module Worker for deterministic chunk generation on demand.
 * Matches `ChunkWorkerPool`'s `workerFactory(workerIndex, workerUrl)` signature.
 *
 * @param {number} [_workerIndex]
 * @param {URL|string|null} [workerUrl]
 * @returns {Worker}
 */
export function createWebChunkWorker(_workerIndex, workerUrl) {
  if (typeof Worker !== 'function') {
    throw new Error('[WebChunkWorker] Web Worker constructor is unavailable in this runtime');
  }
  const explicitUrl = normalizeExplicitWorkerUrl(workerUrl);
  if (explicitUrl !== null) {
    return new Worker(explicitUrl, { type: 'module' });
  }
  return new Worker(new URL('../workers/VoxelChunkWorker.js', import.meta.url), { type: 'module' });
}
