# Hero Body Cage & Per-Bone Wearable Delivery Standard (Canonical Entry Point)

> **Canonical Index**: [specs/README.md](README.md)
> **Full Authoritative Specification**: [HERO_WEARABLE_STANDARD.md](../docs/architecture_research/HERO_WEARABLE_STANDARD.md)
> **Machine-Readable Contracts**: [`data/characters/body_cage_8head_v1.json`](../data/characters/body_cage_8head_v1.json) | [`data/characters/hero_wearable.schema.json`](../data/characters/hero_wearable.schema.json) | [`data/characters/slot_mapping.json`](../data/characters/slot_mapping.json)
> **CI Gate**: `node scripts/engineering/check-hero-wearable.mjs`

---

## Frozen v1 Delivery Rules

1. **Shared 8-Head Hero Cage (`body_cage_8head_v1`)**:
   - `0.010 m` integer grid, right-handed (`+Y` up, `+Z` front, `.L` at `-X`), origin on barefoot sole plane.
   - Stature `1.790 m` (`chin 1.565 m`, `head 0.225 m`, `7.956` heads), 20 body bones + 5 facial bones (`jaw`, `eyelid.L/R`, `brow.L/R`), 14 sockets, 18 body regions.
   - Option B / Rev C3 eyes and 12 standalone expressions; never delete `HEAD`, `NECK`, `HAND_L`, `HAND_R`, or seam-protection voxels.
2. **One Descriptor per Wearable Piece**:
   - Must declare `rigSchema: "voxel_v3_wearable"`, `cageId: "body_cage_8head_v1"`, `voxelSizeMeters: 0.01`, `hostSlot`, singular `mountSlot`, numeric `layer`, `occludesBodyRegions[]`, and non-empty `wearableParts[]` (`{ bone, voxels }`).
   - One voxel binds rigidly to one bone; never weld sleeves across shoulder/chest or fuse pant legs into one cylinder.
   - Capes (`layer: 4`) require `clothPanel: { pinnedEdge: "top", minClearanceM: 0.025 }` with >= 25 mm back clearance across poses.
3. **Zero Penetration & Headless Godot Parity**:
   - Neutral occupancy + animated OBB SAT checks enforce penetration `<= 1e-9 m`.
   - LOD0 budget `<= 90,000` vertices and `<= 4` draw calls per wearable item.

## Verification Commands

```sh
node scripts/engineering/check-hero-wearable.mjs --file "$ITEM" --body feline --proof "$SHEET"
node scripts/engineering/check-hero-wearable.mjs
node scripts/engineering/bake-hero-motion-seams.mjs --check
godot --headless --path godot --script res://tests/headless_hero_wardrobe.gd
```

Read the complete layer margins, cross-host `fit` resampling formula, occlusion flood-fill proof rules, and multi-angle evidence requirements in [docs/architecture_research/HERO_WEARABLE_STANDARD.md](../docs/architecture_research/HERO_WEARABLE_STANDARD.md).
