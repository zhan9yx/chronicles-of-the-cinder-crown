// Lightweight ui-preview.html entry. Keeps the title view free of full HUD and
// minimap imports while setting __UI_PREVIEW_READY__ only after actual mount.
// Strictly ES2020 / Safari 14 (no top-level await).
import { applyRootDesignTokens } from '../ui/design/index.js';
import {
  createPreviewController,
  syncPreviewSwitcher,
} from './uiPreviewViews.js';

export function bootPreview(root, options) {
  const opts = options && typeof options === 'object' ? options : {};
  const doc = opts.doc || (root && root.ownerDocument) || (typeof document !== 'undefined' ? document : null);
  const win = opts.win || (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);

  if (doc && doc.documentElement) {
    applyRootDesignTokens(doc.documentElement);
  }
  if (root && typeof root.setAttribute === 'function') {
    root.setAttribute('data-preview-managed', '1');
  }

  const search = opts.search !== undefined
    ? String(opts.search)
    : (win && win.location ? String(win.location.search || '') : '');
  const params = opts.params instanceof URLSearchParams
    ? new URLSearchParams(opts.params.toString())
    : new URLSearchParams(search);
  const view = opts.view || params.get('view') || 'title';

  const nav = opts.nav !== undefined
    ? opts.nav
    : (doc && typeof doc.getElementById === 'function' ? doc.getElementById('preview-switcher') : null);
  syncPreviewSwitcher(nav, view, params);

  const controller = createPreviewController({
    root: root,
    doc: doc,
    win: win,
    loaders: opts.loaders,
    navigate: opts.navigate,
    onError: opts.onError,
    onReadyChange: opts.onReadyChange,
  });

  const ready = controller.show(view, params);
  return {
    controller: controller,
    ready: ready,
    view: view,
    params: params,
  };
}

const autoRoot = typeof document !== 'undefined' && typeof document.getElementById === 'function'
  ? document.getElementById('preview-root')
  : null;
if (autoRoot && (!autoRoot.hasAttribute || !autoRoot.hasAttribute('data-preview-managed'))) {
  bootPreview(autoRoot);
}
