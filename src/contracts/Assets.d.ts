/**
 * @file src/contracts/Assets.d.ts
 * Icon manifest, reference-counted resource handle, and deterministic resource
 * disposal scope contracts.
 *
 * Ownership semantics:
 * - Every Session, Chunk, Actor, and Modal owns a ResourceScope.
 * - Shared geometries, materials, and textures are released only when refCount hits 0.
 * - No formal runtime boot may trigger bulk icon rasterization; icons resolve
 *   strictly through IconManifest (SVG glyph track or offline-baked atlas track).
 */

export type ResourceKind =
  | 'geometry'
  | 'material'
  | 'texture'
  | 'shader'
  | 'audio'
  | 'worker'
  | 'dom'
  | 'mesh'
  | 'atlas_page'
  | 'other';

export interface ResourceMetadata {
  id?: string;
  kind: ResourceKind;
  estimatedGpuBytes?: number;
  sharedKey?: string;
  disposeFn?: (resource: object) => void;
}

export interface ResourceHandle<T extends object = object> {
  readonly id: string;
  readonly kind: ResourceKind;
  readonly ownerScopeId: string;
  readonly sharedKey: string | null;
  readonly refCount: number;
  readonly disposed: boolean;
  readonly estimatedGpuBytes: number;
  readonly value: T | null;
  retain(): number;
  release(): number;
  dispose(): void;
}

export interface ResourceScopeStats {
  scopeId: string;
  activeHandles: number;
  totalEstimatedGpuBytes: number;
  countsByKind: Partial<Record<ResourceKind, number>>;
  disposed: boolean;
}

export interface ResourceScope {
  readonly id: string;
  readonly parentId: string | null;
  readonly disposed: boolean;
  retain<T extends object>(resource: T, meta?: ResourceMetadata): ResourceHandle<T>;
  release(resourceOrId: object | string): void;
  onDispose(callback: () => void): () => void;
  createChildScope(childId: string): ResourceScope;
  getStats(): ResourceScopeStats;
  dispose(): void;
}

export interface GlyphManifestEntry {
  id: string;
  semantic: string;
  category: string;
  viewBox: 24 | 32;
  source: string;
  spriteSymbolId?: string;
  labelKey: string;
  aliases: string[];
  revision: number;
}

export interface AtlasPageInfo {
  pageId: string;
  url: string;
  width: number;
  height: number;
  format: 'webp' | 'png';
  estimatedBytes: number;
  maskUrl?: string;
}

export interface AtlasManifestEntry {
  assetId: string;
  page: string;
  rect: [number, number, number, number];
  maskPage?: string;
  slot?: string;
  geometryId: string;
  pivot: [number, number];
  tintChannels?: Array<'primary' | 'secondary' | 'fixed'>;
  variantOf?: string;
  revision: number;
}

/**
 * Unified dual-track icon registry manifest.
 */
export interface IconManifest {
  version: number;
  contractVersion: 1;
  glyphs: Record<string, GlyphManifestEntry>;
  assets: Record<string, AtlasManifestEntry>;
  pages: Record<string, AtlasPageInfo>;
}

export type AssetLoadPriority = 'critical' | 'high' | 'normal' | 'idle';

export interface LazyAssetQueueContract {
  enqueue<T>(
    key: string,
    loader: (signal: AbortSignal) => Promise<T>,
    priority?: AssetLoadPriority
  ): Promise<T>;
  cancel(key: string): boolean;
  cancelAll(): void;
  getPendingCount(): number;
  dispose(): void;
}
