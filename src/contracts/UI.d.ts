/**
 * @file src/contracts/UI.d.ts
 * Modal focus/layering specification, normalized display item model, incremental
 * view binding, and dual-track icon reference contracts.
 *
 * UI hygiene invariants:
 * - Zero Unicode emoji and zero spaced middle-dot characters in display strings.
 * - Missing names MUST fail explicitly in development or render an explicit
 *   diagnostic fallback; never mask missing fields with vague lore words.
 * - Incremental ViewBinding patches individual DOM nodes; full innerHTML rebuilds
 *   on static HUD ticks are forbidden.
 * - ModalManager owns InputContext stacking and WorldClock pause tokens per modal.
 */

export type ModalLayer = 'modal' | 'confirm' | 'popover';

/**
 * Specification passed to ModalManager.open().
 */
export interface ModalSpec {
  id: string;
  owner: string;
  layer: ModalLayer;
  pauseWorld: boolean;
  blockWorldInput: boolean;
  closeOnEscape: boolean;
  restoreFocus: boolean;
  initialFocusSelector?: string;
  ariaLabel?: string;
}

export interface ModalCloseResult<TValue = unknown> {
  modalId: string;
  reason: 'confirmed' | 'cancelled' | 'escape' | 'owner_disposed' | 'replaced';
  value?: TValue;
}

export type IconTrack = 'glyph' | 'atlas';

export interface IconTintSpec {
  primaryHex?: number | string | null;
  secondaryHex?: number | string | null;
}

export interface GlyphIconRef {
  track: 'glyph';
  glyphId: string;
  viewBox: 24 | 32;
  labelKey?: string;
}

export interface AtlasIconRef {
  track: 'atlas';
  assetId: string;
  page?: string;
  rect?: [number, number, number, number];
  tint?: IconTintSpec;
}

/**
 * Dual-track icon reference: Track 1 heraldic SVG glyph or Track 2 offline-baked
 * orthographic voxel atlas sprite.
 */
export type IconRef = GlyphIconRef | AtlasIconRef;

/**
 * Normalized presentation model consumed by inventory, trade, crafting, wardrobe,
 * dining, and loot UI lists.
 */
export interface DisplayItem {
  id: string;
  instanceId?: string;
  name: string;
  iconId: string;
  icon?: IconRef;
  category: string;
  quantity: number;
  rarity?: string;
  priceGp?: number;
  summaryStat?: string;
  description?: string;
  isFallbackMissingName?: boolean;
}

/**
 * Incremental DOM/view reconciliation contract avoiding full innerHTML rebuilds.
 */
export interface ViewBinding<TSelected, TState = unknown> {
  readonly id?: string;
  select(state: TState): TSelected;
  equals(a: TSelected, b: TSelected): boolean;
  patch(next: TSelected, previous: TSelected | undefined): void;
  dispose(): void;
}

export interface ModalManagerContract {
  open<TValue = unknown>(spec: ModalSpec): Promise<ModalCloseResult<TValue>>;
  close(modalId: string, reason?: ModalCloseResult['reason'], value?: unknown): boolean;
  closeTopmost(): boolean;
  getOpenModalIds(): readonly string[];
  isAnyOpen(): boolean;
  disposeByOwner(owner: string): number;
  dispose(): void;
}
