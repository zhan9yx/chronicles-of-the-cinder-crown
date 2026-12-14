/**
 * @file src/assets/atlas/index.js
 * WP-04-05 Barrel entrypoint for offline voxel & dual-channel garment atlas runtime loaders.
 */

export {
  ATLAS_PAGE_SIZE_PX,
  ATLAS_TILE_SIZE_PX,
  ATLAS_TILE_GUTTER_PX,
  ATLAS_TILE_STRIDE_PX,
  ATLAS_GRID_COLS,
  ATLAS_TILES_PER_PAGE,
  UNCOMPRESSED_RGBA8_PAGE_BYTES,
  AtlasManifestLoader,
  SHARED_ATLAS_MANIFEST_LOADER,
  resolveItemAtlasSprite,
  resolveGarmentAtlasSprite,
} from './AtlasManifestLoader.js';

export {
  DEFAULT_NEUTRAL_FABRIC_LINEAR_REF,
  DEFAULT_DYE_CACHE_CAPACITY,
  CANONICAL_DYE_HEX_36,
  normalizeDyeHex,
  parseHexToLinearRgb,
  sliceAtlasTileRgba,
  resampleTileRgba,
  compositeGarmentDualDyeTileRGBA,
  encodeTileRgbaToPngDataUrl,
  GarmentDyeTintCompositor,
} from './GarmentDyeTintCompositor.js';
