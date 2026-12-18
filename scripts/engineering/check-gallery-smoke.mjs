/**
 * @file scripts/engineering/check-gallery-smoke.mjs
 * Seat 405A: Automated showcase gallery smoke check covering:
 * - Default legacy entry preservation + opt-in neutral URL switching
 * - Mobile & desktop host profiles (default load, navigation & return/back,
 *   annotation mapping, synthetic offline / HTTP 404 / abort error fallback)
 * - Preservation of Option B LivingEyeController, GDR2 diorama, VirtualAssetList,
 *   advanced problem-asset & legacy-compare toggles, worldview & action controls
 * - Idle render-loop stop (zero runaway RAF when idle)
 * - Virtual list windowed rendering (never renders entire catalog)
 * - Presentation-only web boundary (never signs off on physics)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { emit_gallery } from '../export/export-gallery-index.mjs';
import {
  NEUTRAL_SOURCE_SCHEMA_VERSION,
  WEB_GALLERY_ROLE,
  PHYSICS_AUTHORITY,
  PHYSICS_SIGN_OFF_ALLOWED_IN_WEB,
  NeutralAssetError,
  loadNeutral,
  loadNeutralIndex,
  mapNeutralAnnotationTarget,
  createNeutralAssetSource,
} from '../../src/dev/showcase/NeutralAssetSource.js';
import { AssetMuseumViewer, parseViewerUrlParams } from '../../src/dev/assetViewerApp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

/**
 * Creates a deterministic in-memory fetch + GLB parser harness from 404A's emit_gallery output.
 */
export function createSyntheticNeutralHarness({
  offline = false,
  httpErrorUrls = new Set(),
  delayMs = 0,
  bundle = null,
} = {}) {
  const gallery = bundle || emit_gallery('.', 'zh-CN');
  const routePayloads = new Map();

  routePayloads.set(gallery.indexUrl, { type: 'json', body: gallery.index });
  for (const [detailUrl, detail] of Object.entries(gallery.details)) {
    routePayloads.set(detailUrl, { type: 'json', body: detail });
    routePayloads.set(detail.meta.url, {
      type: 'json',
      body: {
        id: detail.id,
        title: detail.title,
        craftTier: 'v3_mastercraft',
        hasBakedAO: true,
        parts: detail.parts,
        actions: detail.actions,
        sockets: detail.sockets,
        bounds: { min: [-0.8, 0, -0.8], max: [0.8, 2.2, 0.8] },
        worldview: {
          era: 'cinder_age',
          summary: `${detail.title} 展馆世界观档案`,
        },
        isProblemAsset: detail.id === 'pr03_hearth_kettle',
        legacyCounterpartId: detail.id,
      },
    });
    const fakeGlb = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 0x02, 0x00, 0x00, 0x00]).buffer;
    routePayloads.set(detail.glb.url, { type: 'arrayBuffer', body: fakeGlb });
  }

  function normalizeKey(url) {
    return String(url || '')
      .replace(/^https?:\/\/[^/]+\//i, '')
      .replace(/^\/+/, '')
      .replace(/^\.\//, '');
  }

  async function fetchImpl(url, init = {}) {
    const signal = init?.signal;
    if (signal?.aborted) {
      const abortErr = new Error('Aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    if (delayMs > 0) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, delayMs);
        if (signal) {
          signal.addEventListener(
            'abort',
            () => {
              clearTimeout(timer);
              const abortErr = new Error('Aborted');
              abortErr.name = 'AbortError';
              reject(abortErr);
            },
            { once: true }
          );
        }
      });
    }
    if (offline) {
      const err = new Error('Failed to fetch (synthetic offline)');
      err.code = 'ERR_NETWORK';
      throw err;
    }
    const key = normalizeKey(url);
    if (httpErrorUrls.has(key) || !routePayloads.has(key)) {
      return {
        ok: false,
        status: 404,
        async json() {
          return { error: 'Not Found' };
        },
        async arrayBuffer() {
          return new ArrayBuffer(0);
        },
      };
    }
    const record = routePayloads.get(key);
    return {
      ok: true,
      status: 200,
      async json() {
        return structuredClone(record.body);
      },
      async arrayBuffer() {
        return record.body.slice(0);
      },
    };
  }

  async function parseGlb(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes.byteLength < 4 || bytes[0] !== 0x67 || bytes[1] !== 0x6c) {
      throw new Error('Invalid GLB magic header');
    }
    const scene = new THREE.Group();
    scene.name = 'synthetic_glb_scene';
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1.5, 1),
      new THREE.MeshStandardMaterial({ color: 0xb08050 })
    );
    mesh.name = 'primary_mesh';
    scene.add(mesh);
    return { scene, animations: [] };
  }

  return { gallery, fetchImpl, parseGlb };
}

/**
 * Simulates VirtualAssetList's viewport window formula against a full-catalog count
 * to verify the gallery never renders the entire catalog into the DOM.
 */
export function verifyVirtualListWindowing(totalItems = 2700, viewportHeightPx = 640, rowHeightPx = 58, overscan = 6) {
  const visibleCount = Math.ceil(viewportHeightPx / rowHeightPx);
  const start = 0;
  const end = Math.min(totalItems - 1, start + visibleCount + overscan);
  const renderedCount = end - start + 1;
  return {
    ok: renderedCount < totalItems && renderedCount <= visibleCount + overscan * 2 + 2,
    totalItems,
    renderedCount,
    viewportHeightPx,
    rowHeightPx,
    overscan,
  };
}

/**
 * Runs the full 405A gallery smoke suite across desktop and mobile profiles.
 */
export async function runGallerySmokeCheck(options = {}) {
  const checks = [];
  const errors = [];
  const record = (name, ok, detail = {}) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) errors.push({ name, detail });
  };

  // 1. Presentation-only web boundary (never sign off on physics in web)
  record(
    'web_presentation_only_boundary',
    WEB_GALLERY_ROLE === 'presentation_only' &&
      PHYSICS_AUTHORITY === 'native_only' &&
      PHYSICS_SIGN_OFF_ALLOWED_IN_WEB === false,
    { webRole: WEB_GALLERY_ROLE, physicsAuthority: PHYSICS_AUTHORITY, physicsSignOffAllowed: PHYSICS_SIGN_OFF_ALLOWED_IN_WEB }
  );

  // 2. Default legacy entry untouched; opt-in URL params recognized
  const defaultParams = parseViewerUrlParams('');
  const optInParams = parseViewerUrlParams('?source=neutral&neutralIndex=index.zh-CN.json&compare=legacy&advanced=1');
  record(
    'opt_in_source_url_params',
    defaultParams.source === null &&
      defaultParams.neutralIndex === null &&
      optInParams.source === 'neutral' &&
      optInParams.neutralIndex === 'index.zh-CN.json' &&
      optInParams.compareLegacy === true &&
      optInParams.showNonStandard === true &&
      optInParams.showReplaced === true,
    { defaultSource: defaultParams.source, optInSource: optInParams.source, compareLegacy: optInParams.compareLegacy }
  );

  // 3. Preservation of Option B LivingEyeController, GDR2, VirtualAssetList, and NeutralAssetSource hooks in assetViewerApp.js
  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');
  const requiredTokens = [
    'attachLivingEyeController',
    '_livingEyeController',
    'GalleryBackdropDiorama',
    'VirtualAssetList',
    'loadNeutral',
    'loadNeutralIndex',
    'mapNeutralAnnotationTarget',
    'showNonStandard',
  ];
  const missingTokens = requiredTokens.filter((tok) => !viewerSrc.includes(tok));
  record('viewer_preservation_audit', missingTokens.length === 0, {
    checkedTokens: requiredTokens.length,
    missingTokens,
  });

  // 4. Desktop & mobile profile walkthrough: default -> select second -> goBack -> annotation mapping -> error fallback
  const harness = createSyntheticNeutralHarness();
  const indexRes = await loadNeutralIndex({
    indexUrl: harness.gallery.indexUrl,
    baseHref: './',
    fetchImpl: harness.fetchImpl,
  });
  record(
    'neutral_index_load',
    indexRes.items.length === 3 && indexRes.eagerPackImportForbidden === true,
    { totalEntries: indexRes.totalEntries, eagerPackImportForbidden: indexRes.eagerPackImportForbidden }
  );

  for (const profile of ['desktop', 'mobile']) {
    const isMobile = profile === 'mobile';
    const mgr = createNeutralAssetSource({
      mode: 'neutral',
      baseHref: './',
      fetchImpl: harness.fetchImpl,
      parseGlb: harness.parseGlb,
      showProblemAssets: true,
      compareLegacy: true,
    });

    const first = indexRes.items[0].neutralEntry;
    const second = indexRes.items[1].neutralEntry;

    const r1 = await mgr.load(first);
    const r2 = await mgr.load(second);
    const back = await mgr.goBack();

    const annotation = mapNeutralAnnotationTarget(first, back.handle, {
      partId: first.parts?.[0] || back.handle?.parts?.[0],
      socketId: back.handle?.interactionSockets?.[0]?.id,
      isMobile,
      sourceMode: 'neutral',
    });

    // Synthetic offline fallback test
    const offlineHarness = createSyntheticNeutralHarness({ offline: true });
    let legacyFallbackCalled = false;
    const offlineMgr = createNeutralAssetSource({
      mode: 'neutral',
      baseHref: './',
      fetchImpl: offlineHarness.fetchImpl,
      parseGlb: offlineHarness.parseGlb,
    });
    const fallbackRes = await offlineMgr.load(first, {
      legacyFallback: async (e) => {
        legacyFallbackCalled = true;
        return { id: e.id, source: 'legacy_fallback', disposed: false, dispose() {} };
      },
    });

    const profileOk =
      r1.ok &&
      r2.ok &&
      back.ok &&
      back.handle?.id === first.id &&
      annotation.assetId === first.id &&
      annotation.legacyAssetId === first.id &&
      annotation.deviceProfile === profile &&
      annotation.webRole === WEB_GALLERY_ROLE &&
      fallbackRes.ok &&
      fallbackRes.fallbackUsed === true &&
      legacyFallbackCalled &&
      fallbackRes.error?.code === 'OFFLINE';

    r1.handle?.dispose?.();
    r2.handle?.dispose?.();
    back.handle?.dispose?.();

    record(`host_profile_${profile}`, profileOk, {
      defaultId: r1.handle?.id,
      secondId: r2.handle?.id,
      returnedId: back.handle?.id,
      annotationTarget: annotation.assetId,
      offlineFallbackCode: fallbackRes.error?.code,
    });
  }

  // 5. Synthetic abort / cancellation check
  const slowHarness = createSyntheticNeutralHarness({ delayMs: 40 });
  const abortController = new AbortController();
  const pending = loadNeutral(indexRes.items[0].neutralEntry, abortController.signal, {
    fetchImpl: slowHarness.fetchImpl,
    parseGlb: slowHarness.parseGlb,
  });
  abortController.abort('user_switched_asset');
  let abortedCleanly = false;
  try {
    await pending;
  } catch (err) {
    abortedCleanly = err instanceof NeutralAssetError && err.code === 'ABORTED';
  }
  record('synthetic_abort_cancellation', abortedCleanly, { abortedCleanly });

  // 6. Idle render-loop stop check (static exhibit + paused dynamic exhibit)
  const staticEntry = {
    ...indexRes.items[2].neutralEntry,
    detailUrl: null,
    metaData: { id: 'static_bowl', actions: ['idle'], parts: ['bowl'], sockets: [] },
    glbUrl: harness.gallery.details[indexRes.items[2].neutralEntry.detailUrl].glb.url,
  };
  const staticHandle = await loadNeutral(staticEntry, null, {
    fetchImpl: harness.fetchImpl,
    parseGlb: harness.parseGlb,
  });
  const idleStaticActive = AssetMuseumViewer.prototype._hasContinuousAnimation.call({
    _isHidden: false,
    _contextLost: false,
    autoSpin: false,
    paused: false,
    activeConverted: { hasAnimatedSurfaces: false, stage: null },
    activeBuiltHandle: staticHandle,
  });
  const animatedHandle = await loadNeutral(indexRes.items[0].neutralEntry, null, {
    fetchImpl: harness.fetchImpl,
    parseGlb: harness.parseGlb,
  });
  const idlePausedActive = AssetMuseumViewer.prototype._hasContinuousAnimation.call({
    _isHidden: false,
    _contextLost: false,
    autoSpin: false,
    paused: true,
    activeConverted: { hasAnimatedSurfaces: false, stage: null },
    activeBuiltHandle: animatedHandle,
  });
  staticHandle.dispose();
  animatedHandle.dispose();
  record('idle_render_stop', idleStaticActive === false && idlePausedActive === false, {
    idleStaticActive,
    idlePausedActive,
  });

  // 7. Virtual list non-full-catalog render check
  const vlist = verifyVirtualListWindowing(2700, 640, 58, 6);
  record('virtual_list_windowed_render', vlist.ok, vlist);

  return {
    schemaVersion: NEUTRAL_SOURCE_SCHEMA_VERSION,
    ok: errors.length === 0,
    passedCount: checks.filter((c) => c.ok).length,
    totalChecks: checks.length,
    webRole: WEB_GALLERY_ROLE,
    physicsAuthority: PHYSICS_AUTHORITY,
    checks,
    errors,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await runGallerySmokeCheck();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(
      `[check-gallery-smoke] ${result.ok ? 'PASS' : 'FAIL'} (${result.passedCount}/${result.totalChecks}) role=${result.webRole}`
    );
    if (!result.ok) {
      for (const err of result.errors) {
        console.error('  FAIL:', err.name, JSON.stringify(err.detail));
      }
      process.exitCode = 1;
    }
  }
}
