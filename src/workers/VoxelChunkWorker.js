/**
 * @file src/workers/VoxelChunkWorker.js
 * Isomorphic Worker entry point for off-main-thread deterministic micro-voxel Chunk generation.
 *
 * Compatible with:
 * - Browser / Tauri ESM Web Worker (`WorkerGlobalScope`)
 * - Node.js `node:worker_threads` (`!isMainThread && parentPort`)
 * - Direct programmatic / microtask invocation (`executeChunkRequestDirect`)
 *
 * Strictly transfers pure numeric TypedArray ArrayBuffers as Transferables with zero
 * Three.js Scene/Object3D/Mesh/Material/BufferGeometry objects.
 */

import {
  CHUNK_MSG,
  assertStructuredCloneSafe,
  collectChunkTransferables,
  createChunkRequest,
  formatChunkKey,
  validateChunkRequest,
} from './ChunkBuildProtocol.js';
import {
  buildPureChunkPayload,
  clearHeadlessPureChunkBuilderCache,
} from '../world/MicroVoxelDioramaBuilder.js';
import { MacroWorldGraph } from '../world/MacroWorldGraph.js';

/**
 * Executes a single ChunkRequest synchronously and returns a pure-numeric ChunkResult.
 */
export function executeChunkRequestDirect(rawRequest) {
  const request = createChunkRequest(rawRequest);
  const check = validateChunkRequest(request);
  if (!check.ok) {
    const first = check.errors[0];
    throw new TypeError(`[VoxelChunkWorker] Invalid ChunkRequest (${first.code} at ${first.path}): ${first.message}`);
  }
  const result = buildPureChunkPayload(request);
  assertStructuredCloneSafe(result, 'chunkResult');
  return result;
}

/**
 * Attaches the Chunk build protocol message handler to a Worker MessagePort-compatible endpoint.
 * Used both by the real OS / Web Worker bootstrap and by custom port harnesses.
 */
export function attachChunkWorkerEndpoint(endpoint) {
  if (!endpoint || typeof endpoint.postMessage !== 'function') {
    throw new TypeError('[VoxelChunkWorker] endpoint must provide postMessage()');
  }
  const cancelledEpochs = new Set();
  const cancelledChunkKeys = new Set();
  let highestCancelledEpoch = -1;
  let detached = false;
  let detachFn = () => {};

  const detach = () => {
    if (detached) return;
    detached = true;
    cancelledEpochs.clear();
    cancelledChunkKeys.clear();
    detachFn();
  };

  const postOut = (payload, transferList = []) => {
    assertStructuredCloneSafe(payload, 'workerOutboundMessage');
    if (transferList.length > 0) {
      endpoint.postMessage(payload, transferList);
    } else {
      endpoint.postMessage(payload);
    }
  };

  const onMessage = (rawMsg) => {
    const msg = rawMsg && typeof rawMsg === 'object' && 'data' in rawMsg && rawMsg.type !== CHUNK_MSG.BUILD_CHUNK && typeof rawMsg.data === 'object'
      ? rawMsg.data
      : rawMsg;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === CHUNK_MSG.PING) {
      postOut({ type: CHUNK_MSG.PONG, timestamp: Date.now() });
      return;
    }

    if (msg.type === CHUNK_MSG.CANCEL_EPOCH) {
      if (Number.isInteger(msg.epoch) && msg.epoch >= 0) {
        cancelledEpochs.add(msg.epoch);
        if (msg.epoch > highestCancelledEpoch) {
          highestCancelledEpoch = msg.epoch;
        }
      }
      return;
    }

    if (msg.type === CHUNK_MSG.CANCEL_CHUNK) {
      if (typeof msg.key === 'string') {
        cancelledChunkKeys.add(`${msg.epoch ?? 0}:${msg.key}`);
      }
      return;
    }

    if (msg.type === CHUNK_MSG.SHUTDOWN) {
      clearHeadlessPureChunkBuilderCache();
      MacroWorldGraph.clearSharedPool();
      detach();
      if (typeof endpoint.close === 'function') {
        endpoint.close();
      }
      return;
    }

    if (msg.type === CHUNK_MSG.BUILD_CHUNK) {
      const taskId = msg.taskId;
      const req = msg.request || {};
      const key = formatChunkKey(req.cx ?? 0, req.cz ?? 0);

      if (
        (Number.isInteger(req.epoch) && (req.epoch <= highestCancelledEpoch || cancelledEpochs.has(req.epoch))) ||
        cancelledChunkKeys.has(`${req.epoch ?? 0}:${key}`)
      ) {
        postOut({
          type: CHUNK_MSG.CHUNK_RESULT,
          taskId,
          cancelled: true,
          epoch: req.epoch ?? 0,
          key,
          result: null,
        });
        return;
      }

      try {
        const result = executeChunkRequestDirect(req);
        const transferables = collectChunkTransferables(result);
        postOut(
          {
            type: CHUNK_MSG.CHUNK_RESULT,
            taskId,
            cancelled: false,
            epoch: result.epoch,
            key: result.key,
            result,
          },
          transferables
        );
      } catch (err) {
        postOut({
          type: CHUNK_MSG.CHUNK_ERROR,
          taskId,
          epoch: req.epoch ?? 0,
          key,
          error: err?.message || String(err),
        });
      }
    }
  };

  const domMessageHandler = (ev) => onMessage(ev && typeof ev === 'object' && 'data' in ev ? ev.data : ev);
  if (typeof endpoint.on === 'function') {
    endpoint.on('message', onMessage);
    detachFn = () => {
      if (typeof endpoint.off === 'function') {
        endpoint.off('message', onMessage);
      } else if (typeof endpoint.removeListener === 'function') {
        endpoint.removeListener('message', onMessage);
      } else if (typeof endpoint.removeAllListeners === 'function') {
        endpoint.removeAllListeners('message');
      }
    };
  } else if ('onmessage' in endpoint) {
    endpoint.onmessage = domMessageHandler;
    detachFn = () => {
      if (endpoint.onmessage === domMessageHandler) {
        endpoint.onmessage = null;
      }
    };
  } else if (typeof endpoint.addEventListener === 'function') {
    endpoint.addEventListener('message', domMessageHandler);
    detachFn = () => {
      if (typeof endpoint.removeEventListener === 'function') {
        endpoint.removeEventListener('message', domMessageHandler);
      }
    };
  }

  return { onMessage, detach };
}

function bootstrapWorkerEnvironmentIfApplicable() {
  // 1. Browser / Tauri Web Worker global scope
  if (
    typeof globalThis.WorkerGlobalScope === 'function' &&
    globalThis instanceof globalThis.WorkerGlobalScope &&
    typeof globalThis.postMessage === 'function'
  ) {
    attachChunkWorkerEndpoint(globalThis);
    return;
  }

  // 2. Node.js worker_threads child thread
  if (
    typeof process !== 'undefined' &&
    Boolean(process.versions && process.versions.node) &&
    typeof window === 'undefined'
  ) {
    const spec = 'node:' + 'worker_threads';
    import(/* @vite-ignore */ spec)
      .then((wt) => {
        if (wt && wt.isMainThread === false && wt.parentPort) {
          attachChunkWorkerEndpoint(wt.parentPort);
        }
      })
      .catch(() => {
        // Not running in node:worker_threads
      });
  }
}

bootstrapWorkerEnvironmentIfApplicable();
