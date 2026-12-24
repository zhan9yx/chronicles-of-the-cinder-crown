# Full-Category Asset Pass & Drop-In Specification (Canonical Entry Point)

> **Canonical Index**: [specs/README.md](README.md)
> **Full Authoritative Specification**: [ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md](../docs/architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)
> **Execution Appendices**: [ASSET_PASS_EVIDENCE.md](../docs/architecture_research/ASSET_PASS_EVIDENCE.md) | [ASSET_DROPIN_RECEIPT.md](../docs/architecture_research/ASSET_DROPIN_RECEIPT.md)
> **Machine-Readable Rules**: [`data/asset_standards/pass_and_dropin.v1.json`](../data/asset_standards/pass_and_dropin.v1.json) | [`data/asset_standards/registry.v1.json`](../data/asset_standards/registry.v1.json)

---

## Scope & Two-Gate Sign-Off Rule

Every real `entry.id` is signed off once per canonical single-version delivery across two mandatory gates:

1. **Pass Gate (`check-asset-standard.mjs --pass-manifest`)**:
   - Verifies measured 3-LOD meshes, voxel pitch, palette/semantic materials (`docs/architecture_research/semantic_material_table.json`), dry fluid shells (`initialMass === 0`, 6-neighbor leak checks), sockets, and category-specific checks across all 16 desktop runtime categories + `races_classes`, `hair`, and `ui_icon`.
   - Requires 8 independent RGBA8 views (`front`, `back`, `left`, `right`, `top`, `bottom`, `closeup`, `usage`, short edge >= 128 px) and independent QA review bound to exact `sourceSha256`.
   - Missing measurements are `unverified`, missing host/authorization is `blocked`, failures are `fail`; only `pass` advances.
2. **Drop-In Gate (`check-asset-dropin.mjs` + `godot --headless`)**:
   - Verifies ZIP provenance, SHA-256, CRC, case collisions, exact `assignedIds`, live pack dependency reachability, showcase lazy chunk build (`dist-pages`), strict neutral export (`.glb` + `.cvox` + `.meta.json`), and real Godot consumer selection without fallback substitution.

## Host Verification Commands

```sh
node scripts/engineering/check-asset-standard.mjs --self-check
node scripts/engineering/check-asset-standard.mjs --pass-manifest "$MANIFEST" --json
node scripts/export/export-assets.mjs --id "$ID" --pack "$PACK" --mesh-mode atlas --strict-materials --out "$BAKE"
npm run build:pages
godot --headless --path godot --script res://tests/headless_asset_dropin.gd -- --manifest "$MANIFEST" --out "$RECEIPT"
node scripts/engineering/check-asset-dropin.mjs --manifest "$MANIFEST" --build-dir dist-pages --godot-receipt "$RECEIPT" --zip "$ZIP" --zip-sha256 "$ZIP_SHA"
```

Read the full per-category matrix, receipt schema, and drop-in procedure in:
- [docs/architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md](../docs/architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)
- [docs/architecture_research/ASSET_PASS_EVIDENCE.md](../docs/architecture_research/ASSET_PASS_EVIDENCE.md)
- [docs/architecture_research/ASSET_DROPIN_RECEIPT.md](../docs/architecture_research/ASSET_DROPIN_RECEIPT.md)
