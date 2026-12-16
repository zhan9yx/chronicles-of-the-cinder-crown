/**
 * @file src/physics/SurfaceTypes.js
 * Canonical frozen spatial domain identifiers and surface bitmask flags shared
 * across physics modules. Values align 1:1 with src/contracts/Spatial.d.ts (v1).
 */

export const SpatialDomainId = Object.freeze({
  OVERWORLD: 0,
  SUBTERRANEAN: 1,
  FLOATING_ISLAND: 2,
  VESSEL_DECK: 3,
  INTERIOR_INSTANCE: 4,
});

export const SurfaceFlags = Object.freeze({
  NONE: 0,
  WALKABLE: 1,
  WATER: 2,
  BRIDGE: 4,
  STAIRS: 8,
  INDOOR: 16,
  MOVING: 32,
  LAVA: 64,
  DIFFICULT_TERRAIN: 128,
});
