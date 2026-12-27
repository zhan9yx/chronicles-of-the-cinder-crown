# World Catalog and Pack Registry

Authoritative reference for discovering, validating, registering, and indexing Wave 2-10+ content packs between JavaScript pack modules, the runtime loader, gallery viewer, and Godot world-data tables.

Do not hand-edit `src/content/packs/manifest.json` or invent ad-hoc pack registries. Use `scripts/export/sync-wave-packs-into-world.mjs` as the single deterministic bridge.

---

## 1. End-to-End Flow

```text
src/content/packs/<domain>/<pack>/index.js
  |  (exports pack / default descriptor + optional *_LINKS / *_INDEX tables)
  v
validateAssetPackDescriptor(mod.pack)    [src/contracts/validators.js]
  |
  v
scripts/export/sync-wave-packs-into-world.mjs
  |
  +---> src/content/packs/manifest.json  (preserves existing entries bit-for-bit;
  |       |                               appends valid new packs sorted by packId)
  |       +---> src/content/packs/PackRegistry.js  (validateManifest, path containment)
  |       +---> src/content/packs/PackLoader.js    (lazy import(), ResourceScope cleanup)
  |       +---> Gallery Viewer                     (scripts/export/export-gallery-index.mjs)
  |
  +---> godot/data/wave_expansion_biome_catalog_v1.json
          (deterministic by_sub_biome, by_polity, by_domain, packs, and assets indices)
          |
          +---> Paired with existing SSOT tables:
                - godot/data/full_catalog_biome_rules.json (12 canonical sub-biomes, aliases)
                - godot/data/full_catalog_registry.json    (base catalog metadata registry)
                - godot/data/armory_v1.json                (synced via sync-wave2-6-armory.mjs)
```

---

## 2. Canonical Responsibilities

| File / Artifact | Role |
| --- | --- |
| `src/contracts/validators.js` | Frozen `validateAssetPackDescriptor()` gate and hygiene enforcement (`contractVersion = 1`). |
| `src/content/packs/manifest.json` | Single authoritative list of enabled lazy-loadable packs (`schemaVersion = 1`). |
| `src/content/packs/PackRegistry.js` | Runtime manifest parser enforcing `ASSET_PACK_DOMAINS`, slug rules, and `./` path containment. |
| `src/content/packs/PackLoader.js` | Demand-loaded pack lifecycle manager dispatching all 26 `PolymorphicBaseClasses`. |
| `scripts/export/sync-wave-packs-into-world.mjs` | Deterministic auditor, manifest sync planner, and expansion biome catalog generator. |
| `godot/data/wave_expansion_biome_catalog_v1.json` | Generated read-only lookup index consumed by worldgen and Godot spawners. |
| `godot/data/full_catalog_biome_rules.json` | Source of the 12 canonical sub-biomes, macro-biome aliases, and culture aliases. |
| `godot/data/armory_v1.json` | Model-space weapon/tool grip socket SSOT merged by `scripts/export/sync-wave2-6-armory.mjs`. |

---

## 3. CLI Usage

```bash
# Audit registered vs unregistered tracked packs without writing files (default mode)
node scripts/export/sync-wave-packs-into-world.mjs --audit --only-git-tracked

# Fail non-zero if manifest.json or wave_expansion_biome_catalog_v1.json is stale
node scripts/export/sync-wave-packs-into-world.mjs --check --only-git-tracked

# Write manifest.json (bit-preserving append) and wave_expansion_biome_catalog_v1.json
node scripts/export/sync-wave-packs-into-world.mjs --write --only-git-tracked

# Target alternate paths for isolated dry-run verification
node scripts/export/sync-wave-packs-into-world.mjs --write --only-git-tracked \
  --manifest /tmp/manifest.json --out /tmp/wave_expansion_biome_catalog_v1.json
```

Supported flags:

- `--audit`: Prints coverage, error counts, skipped invalid packs, and staleness; exits `0` unless `--strict` finds errors.
- `--check`: Exits `1` if either `manifest.json` or `wave_expansion_biome_catalog_v1.json` differs from deterministic output.
- `--write`: Atomically updates only files whose serialized content changed (strictly idempotent on repeat runs).
- `--only-git-tracked`: Restricts discovery to files tracked by `git ls-files -- src/content/packs/*/*/index.js`, shielding integration from half-written files in concurrent worker lanes.
- `--strict`: Fails immediately on any import error, validation failure, or duplicate `packId` / `assetId`.
- `--json`: Emits structured JSON output for CI and orchestrator scripts.

---

## 4. Programmatic API

`scripts/export/sync-wave-packs-into-world.mjs` exports four pure reusable functions:

1. `discoverPacksOnDisk(options)`: Scans `<domain>/<pack>/index.js`, dynamically imports candidates safely, validates each descriptor via `validateAssetPackDescriptor()`, and detects duplicate `packId` / `assetId` collisions.
2. `buildManifestSyncPlan(options)`: Keeps every existing `manifest.packs` object verbatim (exact key order preserved), appends valid unregistered packs sorted by ASCII `packId`, and verifies the output via `validateManifest()`.
3. `buildBiomeExpansionCatalog(options)`: Generically scans pack `*_LINKS` and `*_INDEX` exports (entry-keyed and biome-keyed maps) plus per-entry fallback metadata to produce sorted `by_sub_biome`, `by_polity`, `by_domain`, `packs`, and `assets` maps.
4. `applySyncPlan(plan, options)`: Computes diffs and writes updated files only when changed (supports `dryRun: true`).

---

## 5. Hard Invariants

1. **Bit-preserving manifest sync**: Existing entries in `src/content/packs/manifest.json` are never reordered, stripped, or reformatted. Newly discovered packs are appended in ascending ASCII `packId` order matching the exact `PackRegistry` schema (`packId`, `domain`, `packVersion`, `modulePath`, `baseClassesUsed`, `polityIds`, `enabled`).
2. **Zero duplicate IDs**: Duplicate `packId`s against `manifest.json` or other packs are rejected. Cross-pack `assetId` collisions and collisions against `godot/data/full_catalog_registry.json` are surfaced explicitly.
3. **Deterministic JSON output**: All map keys and ID arrays use ASCII `<` / `>` sorting with zero timestamps, zero absolute host paths, and trailing newline formatting (`JSON.stringify(obj, null, 2) + '\n'`).
4. **Pure Node execution**: Pack discovery and export must never import `three` or external npm packages.
5. **Contract hygiene**: Every generated string must pass `validateTextHygiene()` (zero Unicode emoji and zero spaced middle-dot separators).
6. **Concurrent-worker safety**: Always pass `--only-git-tracked` when syncing during active parallel authoring waves so untracked work-in-progress packs are ignored until committed.
7. **No parallel weapon registries**: Weapon/tool grip sockets stay exclusively in `godot/data/armory_v1.json` via `scripts/export/sync-wave2-6-armory.mjs` and `scripts/export/round5-armory.mjs`.
