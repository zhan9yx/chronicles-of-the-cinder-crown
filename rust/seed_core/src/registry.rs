//! 5-Layer, 7-Table World Registry compiler and read-only lookup container.
//!
//! Session 0 M3 Wave 301B (`seed_core::registry`).
//! Genre-agnostic: contains zero hardcoded genre assumptions or species counts.
//! Pure deterministic safe Rust with total error handling and no wall-clock calls.

use crate::rule_pack::{
    ALL_RULE_LAYERS, ALL_TABLE_KINDS, ActivePackSummary, DeclarativeRule, LayerSummary, PackLimits,
    PackPermissions, RegistryEntry, ResolvedDependency, RuleBundle, RuleLayer, RulePack,
    RulePackError, SaveManifest, SourceRef, TableKind, canonical_json, compute_bundle_digest,
    sha256_hex, topological_sort_packs, validate_pack,
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::collections::{BTreeMap, BTreeSet};

/// Qualify an entry ID with its owning pack namespace when not already namespaced.
fn qualify_id(namespace: &str, raw_id: &str) -> Result<String, RulePackError> {
    if raw_id.is_empty() {
        return Err(RulePackError::InvalidPack {
            reason: format!("empty entry id in pack '{namespace}'"),
        });
    }
    if raw_id.contains(':') {
        Ok(raw_id.to_string())
    } else {
        Ok(format!("{namespace}:{raw_id}"))
    }
}

/// Deterministic semantic signature used to detect conflicting same-ID semantics across packs.
fn semantic_signature(entry: &RegistryEntry) -> String {
    let payload = json!({
        "semanticKind": entry.semantic_kind,
        "unit": entry.unit,
        "schemaTag": entry.schema_tag,
    });
    canonical_json(&payload)
}

/// Compute a deterministic SHA-256 content digest for an input [`RulePack`].
fn compute_pack_digest(pack: &RulePack) -> Result<String, RulePackError> {
    let mut value = serde_json::to_value(pack).map_err(|e| RulePackError::InvalidPack {
        reason: format!("failed to serialize pack '{}': {e}", pack.namespace),
    })?;
    if let serde_json::Value::Object(ref mut map) = value {
        map.remove("content_digest");
        map.remove("contentDigest");
    }
    Ok(sha256_hex(canonical_json(&value).as_bytes()))
}

/// Compile a slice of declarative [`RulePack`]s across the requested [`RuleLayer`]s
/// into a sealed, read-only, 7-table [`RuleBundle`].
pub fn compile_registry(
    layers: &[RuleLayer],
    packs: &[RulePack],
) -> Result<RuleBundle, RulePackError> {
    if packs.is_empty() {
        return Err(RulePackError::InvalidPack {
            reason: "compile_registry requires at least one pack".to_string(),
        });
    }

    let active_layers: Vec<RuleLayer> = if layers.is_empty() {
        ALL_RULE_LAYERS.to_vec()
    } else {
        let mut seen = BTreeSet::new();
        let mut list = Vec::new();
        for layer in layers {
            if seen.insert(*layer) {
                list.push(*layer);
            }
        }
        list
    };
    let allowed_layer_set: BTreeSet<RuleLayer> = active_layers.iter().copied().collect();

    let mut effective_limits = PackLimits::default();
    for pack in packs {
        validate_pack(pack, &allowed_layer_set)?;
        effective_limits = effective_limits.intersect(&pack.limits);
    }

    if packs.len() > effective_limits.max_packs {
        return Err(RulePackError::LimitExceeded {
            metric: "max_packs".to_string(),
            actual: packs.len(),
            limit: effective_limits.max_packs,
        });
    }

    let ordered_packs = topological_sort_packs(packs)?;

    let mut version_by_ns: BTreeMap<String, String> = BTreeMap::new();
    let mut digest_by_ns: BTreeMap<String, String> = BTreeMap::new();
    for pack in &ordered_packs {
        let computed = compute_pack_digest(pack)?;
        if let Some(ref declared) = pack.content_digest {
            if declared != &computed {
                return Err(RulePackError::DigestMismatch {
                    namespace: pack.namespace.clone(),
                });
            }
        }
        version_by_ns.insert(pack.namespace.clone(), pack.version.clone());
        digest_by_ns.insert(pack.namespace.clone(), computed);
    }

    let mut tables: BTreeMap<TableKind, BTreeMap<String, RegistryEntry>> = BTreeMap::new();
    for kind in ALL_TABLE_KINDS {
        tables.insert(kind, BTreeMap::new());
    }
    let mut source_refs: BTreeMap<String, SourceRef> = BTreeMap::new();
    let mut rule_map: BTreeMap<String, DeclarativeRule> = BTreeMap::new();
    let mut dependencies: Vec<ResolvedDependency> = Vec::new();
    let mut total_entries: usize = 0;

    for pack in &ordered_packs {
        for dep in &pack.dependencies {
            if let Some(resolved_ver) = version_by_ns.get(&dep.namespace) {
                dependencies.push(ResolvedDependency {
                    from: pack.namespace.clone(),
                    namespace: dep.namespace.clone(),
                    version_req: dep
                        .min_version
                        .clone()
                        .unwrap_or_else(|| resolved_ver.clone()),
                    resolved_version: resolved_ver.clone(),
                    optional: dep.optional,
                });
            }
        }

        for (table_kind, entries) in &pack.tables {
            let table_map = tables.entry(*table_kind).or_default();
            for raw_entry in entries {
                let fq_id = qualify_id(&pack.namespace, &raw_entry.id)?;
                let mut refs = raw_entry.refs.clone();
                refs.sort();

                let incoming = RegistryEntry {
                    id: fq_id.clone(),
                    namespace: pack.namespace.clone(),
                    layer: pack.layer,
                    semantic_kind: raw_entry.semantic_kind.clone(),
                    unit: raw_entry.unit.clone(),
                    schema_tag: raw_entry.schema_tag.clone(),
                    refs,
                    data: raw_entry.data.clone(),
                    is_override: raw_entry.is_override,
                    overridden_by: None,
                };

                if let Some(existing) = table_map.get(&fq_id) {
                    let prev_sig = semantic_signature(existing);
                    let next_sig = semantic_signature(&incoming);
                    let valid_override = pack.layer == RuleLayer::ModOverride
                        && raw_entry.is_override
                        && prev_sig == next_sig;

                    if !valid_override {
                        return Err(RulePackError::ConflictingIdSemantics {
                            id: fq_id,
                            existing_namespace: existing.namespace.clone(),
                            incoming_namespace: pack.namespace.clone(),
                        });
                    }

                    let mut merged = existing.clone();
                    merged.layer = pack.layer;
                    if !incoming.refs.is_empty() {
                        merged.refs = incoming.refs;
                    }
                    merged.data = incoming.data;
                    merged.overridden_by = Some(pack.namespace.clone());

                    let owner_ns = existing.namespace.clone();
                    table_map.insert(fq_id.clone(), merged);
                    source_refs.insert(
                        format!("{}:{fq_id}", table_kind.as_str()),
                        SourceRef {
                            pack_namespace: owner_ns,
                            overridden_by: Some(pack.namespace.clone()),
                            pack_version: pack.version.clone(),
                            layer: pack.layer,
                            table: *table_kind,
                            id: fq_id,
                        },
                    );
                } else {
                    table_map.insert(fq_id.clone(), incoming);
                    total_entries += 1;
                    source_refs.insert(
                        format!("{}:{fq_id}", table_kind.as_str()),
                        SourceRef {
                            pack_namespace: pack.namespace.clone(),
                            overridden_by: None,
                            pack_version: pack.version.clone(),
                            layer: pack.layer,
                            table: *table_kind,
                            id: fq_id,
                        },
                    );
                }

                if table_map.len() > effective_limits.max_entries_per_table {
                    return Err(RulePackError::LimitExceeded {
                        metric: format!("max_entries_per_table({})", table_kind.as_str()),
                        actual: table_map.len(),
                        limit: effective_limits.max_entries_per_table,
                    });
                }
                if total_entries > effective_limits.max_total_entries {
                    return Err(RulePackError::LimitExceeded {
                        metric: "max_total_entries".to_string(),
                        actual: total_entries,
                        limit: effective_limits.max_total_entries,
                    });
                }
            }
        }

        for raw_rule in &pack.rules {
            let rule_id = qualify_id(&pack.namespace, &raw_rule.id)?;
            let mut refs = raw_rule.refs.clone();
            refs.sort();
            let compiled = DeclarativeRule {
                id: rule_id.clone(),
                namespace: pack.namespace.clone(),
                layer: pack.layer,
                semantic_kind: raw_rule.semantic_kind.clone(),
                trigger: raw_rule.trigger.clone(),
                condition: raw_rule.condition.clone(),
                effect: raw_rule.effect.clone(),
                refs,
                read_only: true,
                is_override: raw_rule.is_override,
            };
            if let Some(prev) = rule_map.get(&rule_id) {
                let valid_override = pack.layer == RuleLayer::ModOverride
                    && raw_rule.is_override
                    && prev.semantic_kind == compiled.semantic_kind;
                if !valid_override {
                    return Err(RulePackError::ConflictingIdSemantics {
                        id: rule_id,
                        existing_namespace: prev.namespace.clone(),
                        incoming_namespace: pack.namespace.clone(),
                    });
                }
            }
            rule_map.insert(rule_id, compiled);
        }
    }

    let rules: Vec<DeclarativeRule> = rule_map.into_values().collect();
    if rules.len() > effective_limits.max_rules {
        return Err(RulePackError::LimitExceeded {
            metric: "max_rules".to_string(),
            actual: rules.len(),
            limit: effective_limits.max_rules,
        });
    }

    // Cross-table reference integrity check.
    let mut all_ids: BTreeSet<String> = BTreeSet::new();
    for table in tables.values() {
        for id in table.keys() {
            all_ids.insert(id.clone());
        }
    }

    for table in tables.values() {
        for (fq_id, entry) in table {
            for ref_id in &entry.refs {
                if !all_ids.contains(ref_id) {
                    return Err(RulePackError::MissingReference {
                        source_id: fq_id.clone(),
                        missing_ref: ref_id.clone(),
                    });
                }
            }
        }
    }

    for rule in &rules {
        for ref_id in &rule.refs {
            if !all_ids.contains(ref_id) {
                return Err(RulePackError::MissingReference {
                    source_id: rule.id.clone(),
                    missing_ref: ref_id.clone(),
                });
            }
        }
    }

    let layer_summaries: Vec<LayerSummary> = active_layers
        .iter()
        .enumerate()
        .map(|(order, layer)| {
            let layer_packs: Vec<ActivePackSummary> = ordered_packs
                .iter()
                .filter(|p| p.layer == *layer)
                .map(|p| ActivePackSummary {
                    namespace: p.namespace.clone(),
                    version: p.version.clone(),
                    content_digest: digest_by_ns
                        .get(&p.namespace)
                        .cloned()
                        .unwrap_or_default(),
                    layer: p.layer,
                })
                .collect();
            LayerSummary {
                layer: *layer,
                order,
                packs: layer_packs,
            }
        })
        .collect();

    let root_pack = ordered_packs
        .first()
        .ok_or_else(|| RulePackError::InvalidPack {
            reason: "no packs available after sort".to_string(),
        })?;

    dependencies.sort_by(|a, b| a.from.cmp(&b.from).then(a.namespace.cmp(&b.namespace)));

    let archetypes = tables
        .get(&TableKind::Archetypes)
        .cloned()
        .unwrap_or_default();
    let locales = tables.get(&TableKind::Locales).cloned().unwrap_or_default();

    let mut bundle = RuleBundle {
        namespace: root_pack.namespace.clone(),
        version: root_pack.version.clone(),
        content_digest: String::new(),
        dependencies,
        layers: layer_summaries,
        tables,
        archetypes,
        rules,
        locales,
        source_refs,
        permissions: PackPermissions::default(),
        limits: effective_limits,
    };

    bundle.content_digest = compute_bundle_digest(&bundle)?;
    Ok(bundle)
}

/// Read-only 7-table runtime world registry hydrated from a verified [`RuleBundle`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldRegistry {
    pub bundle_namespace: String,
    pub bundle_version: String,
    pub bundle_digest: String,
    pub world_cards: BTreeMap<String, RegistryEntry>,
    pub item_sources: BTreeMap<String, RegistryEntry>,
    pub materials: BTreeMap<String, RegistryEntry>,
    pub habits: BTreeMap<String, RegistryEntry>,
    pub recipes: BTreeMap<String, RegistryEntry>,
    pub archetypes: BTreeMap<String, RegistryEntry>,
    pub locales: BTreeMap<String, RegistryEntry>,
    pub rules: Vec<DeclarativeRule>,
    pub dependencies: Vec<ResolvedDependency>,
    pub active_packs: BTreeMap<String, ActivePackSummary>,
}

impl WorldRegistry {
    /// Hydrate a [`WorldRegistry`] from a compiled [`RuleBundle`], verifying its digest first.
    pub fn from_bundle(bundle: &RuleBundle) -> Result<Self, RulePackError> {
        let expected_digest = compute_bundle_digest(bundle)?;
        if bundle.content_digest != expected_digest {
            return Err(RulePackError::DigestMismatch {
                namespace: bundle.namespace.clone(),
            });
        }
        if !bundle.permissions.read_only || bundle.permissions.allow_foreign_code {
            return Err(RulePackError::ExecutableCodeRejected {
                path: "bundle.permissions".to_string(),
                detail: "WorldRegistry refuses non-read-only bundles".to_string(),
            });
        }

        let mut active_packs = BTreeMap::new();
        for layer in &bundle.layers {
            for pack in &layer.packs {
                active_packs.insert(pack.namespace.clone(), pack.clone());
            }
        }

        Ok(Self {
            bundle_namespace: bundle.namespace.clone(),
            bundle_version: bundle.version.clone(),
            bundle_digest: bundle.content_digest.clone(),
            world_cards: bundle
                .tables
                .get(&TableKind::WorldCards)
                .cloned()
                .unwrap_or_default(),
            item_sources: bundle
                .tables
                .get(&TableKind::ItemSources)
                .cloned()
                .unwrap_or_default(),
            materials: bundle
                .tables
                .get(&TableKind::Materials)
                .cloned()
                .unwrap_or_default(),
            habits: bundle
                .tables
                .get(&TableKind::Habits)
                .cloned()
                .unwrap_or_default(),
            recipes: bundle
                .tables
                .get(&TableKind::Recipes)
                .cloned()
                .unwrap_or_default(),
            archetypes: bundle
                .tables
                .get(&TableKind::Archetypes)
                .cloned()
                .unwrap_or_default(),
            locales: bundle
                .tables
                .get(&TableKind::Locales)
                .cloned()
                .unwrap_or_default(),
            rules: bundle.rules.clone(),
            dependencies: bundle.dependencies.clone(),
            active_packs,
        })
    }

    /// Look up an entry by [`TableKind`] and namespaced ID (`namespace:id`).
    pub fn get(&self, table: TableKind, id: &str) -> Option<&RegistryEntry> {
        self.table_ref(table).get(id)
    }

    /// Return whether a namespaced ID exists in any of the 7 tables.
    pub fn contains_id(&self, id: &str) -> bool {
        ALL_TABLE_KINDS
            .iter()
            .any(|kind| self.table_ref(*kind).contains_key(id))
    }

    /// Return entry count for a single table.
    pub fn table_count(&self, table: TableKind) -> usize {
        self.table_ref(table).len()
    }

    /// Return total entry count across all 7 tables.
    pub fn total_entries(&self) -> usize {
        ALL_TABLE_KINDS
            .iter()
            .map(|kind| self.table_ref(*kind).len())
            .sum()
    }

    fn table_ref(&self, table: TableKind) -> &BTreeMap<String, RegistryEntry> {
        match table {
            TableKind::WorldCards => &self.world_cards,
            TableKind::ItemSources => &self.item_sources,
            TableKind::Materials => &self.materials,
            TableKind::Habits => &self.habits,
            TableKind::Recipes => &self.recipes,
            TableKind::Archetypes => &self.archetypes,
            TableKind::Locales => &self.locales,
        }
    }

    /// Verify whether unloading `pack_namespace` would leave broken references
    /// in active dependent packs, active table entries, or a save header.
    pub fn preflight_unload(
        &self,
        pack_namespace: &str,
        save_refs: Option<&SaveManifest>,
    ) -> Result<(), RulePackError> {
        if !self.active_packs.contains_key(pack_namespace) {
            return Err(RulePackError::MissingDependency {
                pack: self.bundle_namespace.clone(),
                missing: pack_namespace.to_string(),
            });
        }

        for dep in &self.dependencies {
            if dep.namespace == pack_namespace && !dep.optional {
                return Err(RulePackError::MissingReference {
                    source_id: dep.from.clone(),
                    missing_ref: pack_namespace.to_string(),
                });
            }
        }

        let mut owned_ids: BTreeSet<String> = BTreeSet::new();
        for kind in ALL_TABLE_KINDS {
            for (fq_id, entry) in self.table_ref(kind) {
                if entry.namespace == pack_namespace {
                    owned_ids.insert(fq_id.clone());
                }
            }
        }

        for kind in ALL_TABLE_KINDS {
            for (fq_id, entry) in self.table_ref(kind) {
                if entry.namespace == pack_namespace {
                    continue;
                }
                for ref_id in &entry.refs {
                    if owned_ids.contains(ref_id) {
                        return Err(RulePackError::MissingReference {
                            source_id: fq_id.clone(),
                            missing_ref: ref_id.clone(),
                        });
                    }
                }
            }
        }

        if let Some(save) = save_refs {
            for req in &save.required_packs {
                if req.namespace == pack_namespace {
                    return Err(RulePackError::MissingReference {
                        source_id: save.save_id.clone(),
                        missing_ref: pack_namespace.to_string(),
                    });
                }
            }
            let prefix = format!("{pack_namespace}:");
            for ref_id in &save.referenced_ids {
                if owned_ids.contains(ref_id) || ref_id.starts_with(&prefix) {
                    return Err(RulePackError::MissingReference {
                        source_id: save.save_id.clone(),
                        missing_ref: ref_id.clone(),
                    });
                }
            }
        }

        Ok(())
    }
}
