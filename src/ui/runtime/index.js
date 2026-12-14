/**
 * @file src/ui/runtime/index.js
 * Public barrel exports for WP-04-02 UI runtime primitives:
 * ModalManager, FocusManager, ViewBinding, KeyedList, and HeadlessDom.
 */

export {
  ModalManager,
  createModalManager,
  MODAL_Z_INDEX_MIN,
  MODAL_Z_INDEX_CONFIRM_BASE,
  MODAL_Z_INDEX_MAX,
  INPUT_CONTEXT_PRIORITY_DIALOGUE,
  INPUT_CONTEXT_PRIORITY_MODAL
} from './ModalManager.js';

export {
  FocusManager,
  createFocusManager,
  FOCUSABLE_SELECTOR
} from './FocusManager.js';

export {
  ViewBinding,
  patchView
} from './ViewBinding.js';

export {
  KeyedList,
  computeVirtualListWindow,
  HARD_MAX_VIRTUAL_MOUNTED_ROWS,
  DEFAULT_VIRTUAL_THRESHOLD
} from './KeyedList.js';

export {
  HeadlessElement,
  HeadlessTextNode,
  HeadlessDocumentFragment,
  createHeadlessUiDom,
  resolveDocument
} from './HeadlessDom.js';
