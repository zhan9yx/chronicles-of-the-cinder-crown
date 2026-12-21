//! Declarative read-only rule pack types, deterministic dependency resolution,
//! conflict detection, executable-code rejection, and save/feature compatibility review.
//!
//! Session 0 M3 Wave 301B (`seed_core::rule_pack`).
//! Pure deterministic safe Rust with total error handling and no wall-clock calls.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// The 5 canonical rule layers in strict precedence order.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RuleLayer {
    Core,
    WorldSetting,
    BiomePack,
    Expansion,
    ModOverride,
}

pub const ALL_RULE_LAYERS: [RuleLayer; 5] = [
    RuleLayer::Core,
    RuleLayer::WorldSetting,
    RuleLayer::BiomePack,
    RuleLayer::Expansion,
    RuleLayer::ModOverride,
];

impl RuleLayer {
    pub fn order(self) -> usize {
        match self {
            RuleLayer::Core => 0,
            RuleLayer::WorldSetting => 1,
            RuleLayer::BiomePack => 2,
            RuleLayer::Expansion => 3,
            RuleLayer::ModOverride => 4,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            RuleLayer::Core => "core",
            RuleLayer::WorldSetting => "world_setting",
            RuleLayer::BiomePack => "biome_pack",
            RuleLayer::Expansion => "expansion",
            RuleLayer::ModOverride => "mod_override",
        }
    }
}

/// The 7 canonical world registry tables.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TableKind {
    WorldCards,
    ItemSources,
    Materials,
    Habits,
    Recipes,
    Archetypes,
    Locales,
}

pub const ALL_TABLE_KINDS: [TableKind; 7] = [
    TableKind::WorldCards,
    TableKind::ItemSources,
    TableKind::Materials,
    TableKind::Habits,
    TableKind::Recipes,
    TableKind::Archetypes,
    TableKind::Locales,
];

impl TableKind {
    pub fn as_str(self) -> &'static str {
        match self {
            TableKind::WorldCards => "world_cards",
            TableKind::ItemSources => "item_sources",
            TableKind::Materials => "materials",
            TableKind::Habits => "habits",
            TableKind::Recipes => "recipes",
            TableKind::Archetypes => "archetypes",
            TableKind::Locales => "locales",
        }
    }
}

/// Errors returned by rule pack validation, registry compilation, unload preflight, or review.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum RulePackError {
    #[error("circular dependency detected among packs: {cycle:?}")]
    CircularDependency { cycle: Vec<String> },

    #[error("pack '{pack}' requires missing dependency '{missing}'")]
    MissingDependency { pack: String, missing: String },

    #[error("'{source_id}' references missing id '{missing_ref}'")]
    MissingReference {
        source_id: String,
        missing_ref: String,
    },

    #[error(
        "conflicting semantics for id '{id}' between '{existing_namespace}' and '{incoming_namespace}'"
    )]
    ConflictingIdSemantics {
        id: String,
        existing_namespace: String,
        incoming_namespace: String,
    },

    #[error("executable code rejected at '{path}': {detail}")]
    ExecutableCodeRejected { path: String, detail: String },

    #[error("incompatible version downgrade for '{namespace}': required >= {required}, found {actual}")]
    VersionDowngradeIncompatible {
        namespace: String,
        required: String,
        actual: String,
    },

    #[error("limit exceeded for '{metric}': {actual} > {limit}")]
    LimitExceeded {
        metric: String,
        actual: usize,
        limit: usize,
    },

    #[error("invalid rule pack: {reason}")]
    InvalidPack { reason: String },

    #[error("content digest mismatch for '{namespace}'")]
    DigestMismatch { namespace: String },

    #[error("required feature '{feature}' is not enabled")]
    MissingFeature { feature: String },
}

/// Parsed semantic version (`MAJOR.MINOR.PATCH`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct SemVer {
    pub major: u64,
    pub minor: u64,
    pub patch: u64,
}

impl SemVer {
    pub fn parse(raw: &str) -> Option<Self> {
        let base = raw.split('-').next()?;
        let mut parts = base.split('.');
        let major_str = parts.next()?;
        let minor_str = parts.next()?;
        let patch_str = parts.next()?;
        if parts.next().is_some() {
            return None;
        }
        let major = major_str.parse::<u64>().ok()?;
        let minor = minor_str.parse::<u64>().ok()?;
        let patch = patch_str.parse::<u64>().ok()?;
        Some(Self {
            major,
            minor,
            patch,
        })
    }
}

/// Dependency declaration between rule packs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PackDependency {
    pub namespace: String,
    #[serde(default, alias = "minVersion", alias = "versionReq")]
    pub min_version: Option<String>,
    #[serde(default)]
    pub optional: bool,
}

/// Strictly declarative read-only permission envelope for a rule pack.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PackPermissions {
    #[serde(default = "default_true", alias = "readOnly")]
    pub read_only: bool,
    #[serde(default, alias = "allowNetwork")]
    pub allow_network: bool,
    #[serde(default, alias = "allowFilesystem")]
    pub allow_filesystem: bool,
    #[serde(default, alias = "allowForeignCode")]
    pub allow_foreign_code: bool,
    #[serde(default = "default_allowed_tables", alias = "allowedTables")]
    pub allowed_tables: BTreeSet<TableKind>,
}

fn default_true() -> bool {
    true
}

fn default_allowed_tables() -> BTreeSet<TableKind> {
    ALL_TABLE_KINDS.iter().copied().collect()
}

impl Default for PackPermissions {
    fn default() -> Self {
        Self {
            read_only: true,
            allow_network: false,
            allow_filesystem: false,
            allow_foreign_code: false,
            allowed_tables: default_allowed_tables(),
        }
    }
}

/// Resource limits enforced during rule pack compilation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PackLimits {
    #[serde(default = "default_max_packs", alias = "maxPacks")]
    pub max_packs: usize,
    #[serde(default = "default_max_entries_per_table", alias = "maxEntriesPerTable")]
    pub max_entries_per_table: usize,
    #[serde(default = "default_max_total_entries", alias = "maxTotalEntries")]
    pub max_total_entries: usize,
    #[serde(default = "default_max_rules", alias = "maxRules")]
    pub max_rules: usize,
    #[serde(default = "default_max_dep_depth", alias = "maxDependencyDepth")]
    pub max_dependency_depth: usize,
}

fn default_max_packs() -> usize {
    64
}
fn default_max_entries_per_table() -> usize {
    4096
}
fn default_max_total_entries() -> usize {
    16384
}
fn default_max_rules() -> usize {
    2048
}
fn default_max_dep_depth() -> usize {
    16
}

impl Default for PackLimits {
    fn default() -> Self {
        Self {
            max_packs: default_max_packs(),
            max_entries_per_table: default_max_entries_per_table(),
            max_total_entries: default_max_total_entries(),
            max_rules: default_max_rules(),
            max_dependency_depth: default_max_dep_depth(),
        }
    }
}

impl PackLimits {
    pub fn intersect(&self, other: &Self) -> Self {
        Self {
            max_packs: self.max_packs.min(other.max_packs),
            max_entries_per_table: self.max_entries_per_table.min(other.max_entries_per_table),
            max_total_entries: self.max_total_entries.min(other.max_total_entries),
            max_rules: self.max_rules.min(other.max_rules),
            max_dependency_depth: self.max_dependency_depth.min(other.max_dependency_depth),
        }
    }
}

/// Single declarative table entry owned by a pack.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegistryEntry {
    pub id: String,
    #[serde(default)]
    pub namespace: String,
    #[serde(default = "default_core_layer")]
    pub layer: RuleLayer,
    #[serde(default = "default_semantic_kind", alias = "semanticKind")]
    pub semantic_kind: String,
    #[serde(default)]
    pub unit: Option<String>,
    #[serde(default, alias = "schemaTag")]
    pub schema_tag: Option<String>,
    #[serde(default)]
    pub refs: Vec<String>,
    #[serde(default)]
    pub data: Value,
    #[serde(default, rename = "override")]
    pub is_override: bool,
    #[serde(default, alias = "overriddenBy")]
    pub overridden_by: Option<String>,
}

fn default_core_layer() -> RuleLayer {
    RuleLayer::Core
}

fn default_semantic_kind() -> String {
    "record".to_string()
}

/// Strictly declarative read-only rule entry.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DeclarativeRule {
    pub id: String,
    #[serde(default)]
    pub namespace: String,
    #[serde(default = "default_core_layer")]
    pub layer: RuleLayer,
    #[serde(default = "default_rule_kind", alias = "semanticKind")]
    pub semantic_kind: String,
    #[serde(default)]
    pub trigger: String,
    #[serde(default)]
    pub condition: Value,
    #[serde(default)]
    pub effect: Value,
    #[serde(default)]
    pub refs: Vec<String>,
    #[serde(default = "default_true", alias = "readOnly")]
    pub read_only: bool,
    #[serde(default, rename = "override")]
    pub is_override: bool,
}

fn default_rule_kind() -> String {
    "declarative_rule".to_string()
}

/// Input rule pack submitted to `compile_registry`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RulePack {
    pub namespace: String,
    pub version: String,
    #[serde(default, alias = "contentDigest")]
    pub content_digest: Option<String>,
    pub layer: RuleLayer,
    #[serde(default)]
    pub dependencies: Vec<PackDependency>,
    #[serde(default)]
    pub permissions: PackPermissions,
    #[serde(default)]
    pub limits: PackLimits,
    #[serde(default)]
    pub tables: BTreeMap<TableKind, Vec<RegistryEntry>>,
    #[serde(default)]
    pub rules: Vec<DeclarativeRule>,
}

/// Summary of an active pack recorded inside a compiled [`RuleBundle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ActivePackSummary {
    pub namespace: String,
    pub version: String,
    #[serde(alias = "contentDigest")]
    pub content_digest: String,
    pub layer: RuleLayer,
}

/// Per-layer summary inside a compiled [`RuleBundle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LayerSummary {
    pub layer: RuleLayer,
    pub order: usize,
    pub packs: Vec<ActivePackSummary>,
}

/// Resolved dependency edge inside a compiled [`RuleBundle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResolvedDependency {
    pub from: String,
    pub namespace: String,
    #[serde(alias = "versionReq")]
    pub version_req: String,
    #[serde(alias = "resolvedVersion")]
    pub resolved_version: String,
    pub optional: bool,
}

/// Provenance tracking for every compiled entry.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SourceRef {
    #[serde(alias = "packNamespace")]
    pub pack_namespace: String,
    #[serde(default, alias = "overriddenBy")]
    pub overridden_by: Option<String>,
    #[serde(alias = "packVersion")]
    pub pack_version: String,
    pub layer: RuleLayer,
    pub table: TableKind,
    pub id: String,
}

/// Compiled 5-layer, 7-table declarative rule bundle (Blueprint §3.4 domain handoff).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RuleBundle {
    pub namespace: String,
    pub version: String,
    #[serde(alias = "contentDigest")]
    pub content_digest: String,
    pub dependencies: Vec<ResolvedDependency>,
    pub layers: Vec<LayerSummary>,
    pub tables: BTreeMap<TableKind, BTreeMap<String, RegistryEntry>>,
    pub archetypes: BTreeMap<String, RegistryEntry>,
    pub rules: Vec<DeclarativeRule>,
    pub locales: BTreeMap<String, RegistryEntry>,
    #[serde(alias = "sourceRefs")]
    pub source_refs: BTreeMap<String, SourceRef>,
    pub permissions: PackPermissions,
    pub limits: PackLimits,
}

/// Pack version requirement recorded in a save header.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavePackRequirement {
    pub namespace: String,
    pub version: String,
}

/// Save manifest reviewed against a compiled [`RuleBundle`].
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SaveManifest {
    #[serde(alias = "saveId")]
    pub save_id: String,
    #[serde(default, alias = "requiredPacks")]
    pub required_packs: Vec<SavePackRequirement>,
    #[serde(default, alias = "referencedIds")]
    pub referenced_ids: Vec<String>,
    #[serde(default, alias = "requiredFeatures")]
    pub required_features: Vec<String>,
}

/// Enabled runtime feature flags passed to [`review`].
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct FeatureFlags {
    pub enabled: BTreeSet<String>,
}

impl FeatureFlags {
    pub fn from_names(names: &[&str]) -> Self {
        Self {
            enabled: names.iter().map(|s| (*s).to_string()).collect(),
        }
    }

    pub fn is_enabled(&self, feature: &str) -> bool {
        self.enabled.contains(feature)
    }
}

/// Deterministic compatibility agreement returned by [`review`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Agreement {
    pub compatible: bool,
    #[serde(alias = "bundleNamespace")]
    pub bundle_namespace: String,
    #[serde(alias = "bundleVersion")]
    pub bundle_version: String,
    #[serde(alias = "bundleDigest")]
    pub bundle_digest: String,
    #[serde(alias = "checkedSaveId")]
    pub checked_save_id: Option<String>,
    #[serde(alias = "activeLayers")]
    pub active_layers: Vec<RuleLayer>,
    #[serde(alias = "activePacks")]
    pub active_packs: Vec<ActivePackSummary>,
    #[serde(alias = "activeFeatures")]
    pub active_features: Vec<String>,
    #[serde(alias = "tableCounts")]
    pub table_counts: BTreeMap<TableKind, usize>,
    #[serde(alias = "readOnly")]
    pub read_only: bool,
    #[serde(alias = "agreementDigest")]
    pub agreement_digest: String,
}

const FORBIDDEN_CODE_KEYS: &[&str] = &[
    "script",
    "scripts",
    "eval",
    "function",
    "fn",
    "code",
    "js",
    "javascript",
    "wasm",
    "handler",
    "callback",
    "exec",
    "execute",
    "run",
    "ontickscript",
    "inlinecode",
    "expressioncode",
    "bytecode",
];

const FORBIDDEN_CODE_SUBSTRINGS: &[&str] = &[
    "eval(",
    "new function(",
    "function(",
    "=>",
    "javascript:",
    "import(",
    "require(",
];

/// Validate that a namespace is non-empty lowercase ASCII alphanumeric / `_` / `-`.
pub fn is_valid_namespace(ns: &str) -> bool {
    let bytes = ns.as_bytes();
    if bytes.len() < 2 || bytes.len() > 64 {
        return false;
    }
    if !bytes[0].is_ascii_lowercase() {
        return false;
    }
    bytes
        .iter()
        .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || *b == b'_' || *b == b'-')
}

/// Recursively reject any executable script/eval/function field or string snippet in JSON payloads.
pub fn validate_no_executable_code(value: &Value, path: &str) -> Result<(), RulePackError> {
    match value {
        Value::Null | Value::Bool(_) | Value::Number(_) => Ok(()),
        Value::String(s) => {
            let lower = s.to_ascii_lowercase();
            for marker in FORBIDDEN_CODE_SUBSTRINGS {
                if lower.contains(marker) {
                    return Err(RulePackError::ExecutableCodeRejected {
                        path: path.to_string(),
                        detail: format!("forbidden executable marker '{marker}'"),
                    });
                }
            }
            Ok(())
        }
        Value::Array(items) => {
            for (idx, item) in items.iter().enumerate() {
                let child = format!("{path}[{idx}]");
                validate_no_executable_code(item, &child)?;
            }
            Ok(())
        }
        Value::Object(map) => {
            for (k, v) in map {
                let lower_key = k.to_ascii_lowercase();
                if FORBIDDEN_CODE_KEYS.contains(&lower_key.as_str()) {
                    return Err(RulePackError::ExecutableCodeRejected {
                        path: format!("{path}.{k}"),
                        detail: format!("forbidden executable field '{k}'"),
                    });
                }
                let child = format!("{path}.{k}");
                validate_no_executable_code(v, &child)?;
            }
            Ok(())
        }
    }
}

/// Validate a [`RulePack`] structure, permissions, semver, and declarative-only payloads.
pub fn validate_pack(
    pack: &RulePack,
    allowed_layers: &BTreeSet<RuleLayer>,
) -> Result<(), RulePackError> {
    if !is_valid_namespace(&pack.namespace) {
        return Err(RulePackError::InvalidPack {
            reason: format!("invalid namespace '{}'", pack.namespace),
        });
    }
    if SemVer::parse(&pack.version).is_none() {
        return Err(RulePackError::InvalidPack {
            reason: format!(
                "invalid semver '{}' in pack '{}'",
                pack.version, pack.namespace
            ),
        });
    }
    if !allowed_layers.contains(&pack.layer) {
        return Err(RulePackError::InvalidPack {
            reason: format!(
                "layer '{}' is not enabled for pack '{}'",
                pack.layer.as_str(),
                pack.namespace
            ),
        });
    }
    if !pack.permissions.read_only || pack.permissions.allow_foreign_code {
        return Err(RulePackError::ExecutableCodeRejected {
            path: format!("pack({}).permissions", pack.namespace),
            detail: "pack must enforce read_only=true and allow_foreign_code=false".to_string(),
        });
    }
    if pack.permissions.allow_network || pack.permissions.allow_filesystem {
        return Err(RulePackError::InvalidPack {
            reason: format!(
                "pack '{}' requested forbidden network or filesystem access",
                pack.namespace
            ),
        });
    }

    for (table_kind, entries) in &pack.tables {
        if !pack.permissions.allowed_tables.contains(table_kind) {
            return Err(RulePackError::InvalidPack {
                reason: format!(
                    "pack '{}' is not permitted to write table '{}'",
                    pack.namespace,
                    table_kind.as_str()
                ),
            });
        }
        for entry in entries {
            let path = format!(
                "pack({}).tables.{}.{}",
                pack.namespace,
                table_kind.as_str(),
                entry.id
            );
            validate_no_executable_code(&entry.data, &path)?;
        }
    }

    for rule in &pack.rules {
        if !rule.read_only {
            return Err(RulePackError::ExecutableCodeRejected {
                path: format!("pack({}).rules.{}", pack.namespace, rule.id),
                detail: "rule must be read_only=true".to_string(),
            });
        }
        let cond_path = format!("pack({}).rules.{}.condition", pack.namespace, rule.id);
        validate_no_executable_code(&rule.condition, &cond_path)?;
        let eff_path = format!("pack({}).rules.{}.effect", pack.namespace, rule.id);
        validate_no_executable_code(&rule.effect, &eff_path)?;
    }

    Ok(())
}

/// Deterministic Kahn's topological sort over rule packs ordered by `(layer.order(), namespace)`.
pub fn topological_sort_packs(packs: &[RulePack]) -> Result<Vec<RulePack>, RulePackError> {
    let mut by_ns: BTreeMap<String, &RulePack> = BTreeMap::new();
    for pack in packs {
        if by_ns.contains_key(&pack.namespace) {
            return Err(RulePackError::ConflictingIdSemantics {
                id: pack.namespace.clone(),
                existing_namespace: pack.namespace.clone(),
                incoming_namespace: pack.namespace.clone(),
            });
        }
        by_ns.insert(pack.namespace.clone(), pack);
    }

    let mut in_degree: BTreeMap<String, usize> = BTreeMap::new();
    let mut dependents: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for ns in by_ns.keys() {
        in_degree.insert(ns.clone(), 0);
        dependents.insert(ns.clone(), Vec::new());
    }

    for pack in packs {
        for dep in &pack.dependencies {
            if dep.namespace == pack.namespace {
                return Err(RulePackError::CircularDependency {
                    cycle: vec![pack.namespace.clone(), pack.namespace.clone()],
                });
            }
            let target = match by_ns.get(&dep.namespace) {
                Some(t) => *t,
                None => {
                    if dep.optional {
                        continue;
                    }
                    return Err(RulePackError::MissingDependency {
                        pack: pack.namespace.clone(),
                        missing: dep.namespace.clone(),
                    });
                }
            };
            if let Some(ref min_ver_str) = dep.min_version {
                if let (Some(req_v), Some(act_v)) =
                    (SemVer::parse(min_ver_str), SemVer::parse(&target.version))
                {
                    if act_v < req_v {
                        return Err(RulePackError::VersionDowngradeIncompatible {
                            namespace: dep.namespace.clone(),
                            required: min_ver_str.clone(),
                            actual: target.version.clone(),
                        });
                    }
                }
            }
            if let Some(deg) = in_degree.get_mut(&pack.namespace) {
                *deg += 1;
            }
            if let Some(list) = dependents.get_mut(&dep.namespace) {
                list.push(pack.namespace.clone());
            }
        }
    }

    // Deterministic priority set keyed by (layer_order, namespace).
    let mut ready: BTreeSet<(usize, String)> = BTreeSet::new();
    for (ns, deg) in &in_degree {
        if *deg == 0 {
            if let Some(pack) = by_ns.get(ns) {
                ready.insert((pack.layer.order(), ns.clone()));
            }
        }
    }

    let mut ordered: Vec<RulePack> = Vec::with_capacity(packs.len());
    while let Some(first_key) = ready.iter().next().cloned() {
        ready.remove(&first_key);
        let (_, current_ns) = first_key;
        if let Some(pack) = by_ns.get(&current_ns) {
            ordered.push((*pack).clone());
        }
        if let Some(next_list) = dependents.get(&current_ns) {
            for next_ns in next_list {
                if let Some(deg) = in_degree.get_mut(next_ns) {
                    if *deg > 0 {
                        *deg -= 1;
                        if *deg == 0 {
                            if let Some(next_pack) = by_ns.get(next_ns) {
                                ready.insert((next_pack.layer.order(), next_ns.clone()));
                            }
                        }
                    }
                }
            }
        }
    }

    if ordered.len() != packs.len() {
        let cycle: Vec<String> = in_degree
            .into_iter()
            .filter(|(_, deg)| *deg > 0)
            .map(|(ns, _)| ns)
            .collect();
        return Err(RulePackError::CircularDependency { cycle });
    }

    Ok(ordered)
}

/// Produce deterministic canonical JSON with lexicographically sorted object keys.
pub fn canonical_json(value: &Value) -> String {
    let mut out = String::new();
    write_canonical_json(value, &mut out);
    out
}

fn write_canonical_json(value: &Value, out: &mut String) {
    match value {
        Value::Null | Value::Bool(_) | Value::Number(_) | Value::String(_) => {
            if let Ok(s) = serde_json::to_string(value) {
                out.push_str(&s);
            }
        }
        Value::Array(arr) => {
            out.push('[');
            for (idx, item) in arr.iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                write_canonical_json(item, out);
            }
            out.push(']');
        }
        Value::Object(map) => {
            let mut sorted: BTreeMap<&str, &Value> = BTreeMap::new();
            for (k, v) in map {
                sorted.insert(k.as_str(), v);
            }
            out.push('{');
            for (idx, (k, v)) in sorted.into_iter().enumerate() {
                if idx > 0 {
                    out.push(',');
                }
                if let Ok(ks) = serde_json::to_string(k) {
                    out.push_str(&ks);
                }
                out.push(':');
                write_canonical_json(v, out);
            }
            out.push('}');
        }
    }
}

/// Pure-Rust deterministic SHA-256 hex digest (FIPS 180-4, safe and panic-free).
pub fn sha256_hex(input: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
        0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
        0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
        0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
        0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
        0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
        0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
        0xc67178f2,
    ];

    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];

    let bit_len = (input.len() as u64).wrapping_mul(8);
    let mut padded = Vec::with_capacity(((input.len() + 9 + 63) / 64) * 64);
    padded.extend_from_slice(input);
    padded.push(0x80);
    while (padded.len() % 64) != 56 {
        padded.push(0x00);
    }
    padded.extend_from_slice(&bit_len.to_be_bytes());

    let mut w = [0u32; 64];
    for chunk in padded.chunks_exact(64) {
        for i in 0..16 {
            let off = i * 4;
            w[i] = u32::from_be_bytes([chunk[off], chunk[off + 1], chunk[off + 2], chunk[off + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let mut a = h[0];
        let mut b = h[1];
        let mut c = h[2];
        let mut d = h[3];
        let mut e = h[4];
        let mut f = h[5];
        let mut g = h[6];
        let mut hh = h[7];

        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
        h[5] = h[5].wrapping_add(f);
        h[6] = h[6].wrapping_add(g);
        h[7] = h[7].wrapping_add(hh);
    }

    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(64);
    for word in h {
        for byte in word.to_be_bytes() {
            out.push(HEX[(byte >> 4) as usize] as char);
            out.push(HEX[(byte & 0x0f) as usize] as char);
        }
    }
    out
}

/// Compute the canonical content digest of a [`RuleBundle`] (excluding `content_digest`).
pub fn compute_bundle_digest(bundle: &RuleBundle) -> Result<String, RulePackError> {
    let mut value = serde_json::to_value(bundle).map_err(|e| RulePackError::InvalidPack {
        reason: format!("failed to serialize bundle: {e}"),
    })?;
    if let Value::Object(ref mut map) = value {
        map.remove("content_digest");
        map.remove("contentDigest");
    }
    let canonical = canonical_json(&value);
    Ok(sha256_hex(canonical.as_bytes()))
}

/// Review a compiled [`RuleBundle`] against an optional [`SaveManifest`] and [`FeatureFlags`].
pub fn review(
    bundle: &RuleBundle,
    save: Option<&SaveManifest>,
    features: &FeatureFlags,
) -> Result<Agreement, RulePackError> {
    if !bundle.permissions.read_only || bundle.permissions.allow_foreign_code {
        return Err(RulePackError::ExecutableCodeRejected {
            path: "bundle.permissions".to_string(),
            detail: "bundle must enforce read_only=true and allow_foreign_code=false".to_string(),
        });
    }

    let expected_digest = compute_bundle_digest(bundle)?;
    if bundle.content_digest != expected_digest {
        return Err(RulePackError::DigestMismatch {
            namespace: bundle.namespace.clone(),
        });
    }

    let mut active_packs_map: BTreeMap<String, ActivePackSummary> = BTreeMap::new();
    for layer_summary in &bundle.layers {
        for pack in &layer_summary.packs {
            active_packs_map.insert(pack.namespace.clone(), pack.clone());
        }
    }

    let mut all_ids: BTreeSet<String> = BTreeSet::new();
    let mut table_counts: BTreeMap<TableKind, usize> = BTreeMap::new();
    for table_kind in ALL_TABLE_KINDS {
        let count = bundle
            .tables
            .get(&table_kind)
            .map(|table| {
                for id in table.keys() {
                    all_ids.insert(id.clone());
                }
                table.len()
            })
            .unwrap_or(0);
        table_counts.insert(table_kind, count);
    }

    let checked_save_id = save.map(|s| s.save_id.clone());

    if let Some(save_manifest) = save {
        for req in &save_manifest.required_packs {
            let active = active_packs_map.get(&req.namespace).ok_or_else(|| {
                RulePackError::MissingDependency {
                    pack: save_manifest.save_id.clone(),
                    missing: req.namespace.clone(),
                }
            })?;
            if let (Some(req_v), Some(act_v)) =
                (SemVer::parse(&req.version), SemVer::parse(&active.version))
            {
                if act_v < req_v {
                    return Err(RulePackError::VersionDowngradeIncompatible {
                        namespace: req.namespace.clone(),
                        required: req.version.clone(),
                        actual: active.version.clone(),
                    });
                }
            }
        }

        for ref_id in &save_manifest.referenced_ids {
            if !all_ids.contains(ref_id) {
                return Err(RulePackError::MissingReference {
                    source_id: save_manifest.save_id.clone(),
                    missing_ref: ref_id.clone(),
                });
            }
        }

        for req_feat in &save_manifest.required_features {
            if !features.is_enabled(req_feat) {
                return Err(RulePackError::MissingFeature {
                    feature: req_feat.clone(),
                });
            }
        }
    }

    let active_layers: Vec<RuleLayer> = bundle.layers.iter().map(|l| l.layer).collect();
    let active_packs: Vec<ActivePackSummary> = active_packs_map.into_values().collect();
    let active_features: Vec<String> = features.enabled.iter().cloned().collect();

    let mut agreement = Agreement {
        compatible: true,
        bundle_namespace: bundle.namespace.clone(),
        bundle_version: bundle.version.clone(),
        bundle_digest: bundle.content_digest.clone(),
        checked_save_id,
        active_layers,
        active_packs,
        active_features,
        table_counts,
        read_only: true,
        agreement_digest: String::new(),
    };

    let ag_val = serde_json::to_value(&agreement).map_err(|e| RulePackError::InvalidPack {
        reason: format!("failed to serialize agreement: {e}"),
    })?;
    agreement.agreement_digest = sha256_hex(canonical_json(&ag_val).as_bytes());

    Ok(agreement)
}

// ============================================================================
// Executable Declarative RulePlan, Proposal Evaluation & Conflict Arbitration
// ============================================================================

/// Conflict resolution policy for competing rule proposals targeting the same resource key.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RuleConflictPolicy {
    /// Only the highest-precedence winning proposal targeting `resource_key` may commit.
    Exclusive,
    /// Proposals may accumulate additively as long as resource budgets remain satisfied.
    Additive,
    /// Highest precedence winner overrides lower-precedence writers for the same `resource_key`.
    HighestPriority,
}

impl Default for RuleConflictPolicy {
    fn default() -> Self {
        Self::Additive
    }
}

/// Numeric comparison operator used in compiled declarative rule predicates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MetricCmpOp {
    Gt,
    Gte,
    Lt,
    Lte,
    Eq,
    Ne,
}

impl MetricCmpOp {
    fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "gt" | ">" => Some(Self::Gt),
            "gte" | ">=" => Some(Self::Gte),
            "lt" | "<" => Some(Self::Lt),
            "lte" | "<=" => Some(Self::Lte),
            "eq" | "==" => Some(Self::Eq),
            "ne" | "!=" => Some(Self::Ne),
            _ => None,
        }
    }

    fn eval(self, lhs: f64, rhs: f64) -> bool {
        if !lhs.is_finite() || !rhs.is_finite() {
            return false;
        }
        match self {
            Self::Gt => lhs > rhs,
            Self::Gte => lhs >= rhs,
            Self::Lt => lhs < rhs,
            Self::Lte => lhs <= rhs,
            Self::Eq => (lhs - rhs).abs() <= 1e-9,
            Self::Ne => (lhs - rhs).abs() > 1e-9,
        }
    }
}

/// Typed, pure read-only predicate compiled from [`DeclarativeRule::condition`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum RulePredicate {
    Always,
    MetricCmp {
        key: String,
        op: MetricCmpOp,
        value: f64,
    },
    MinTempC(f64),
    MaxTempC(f64),
    MinFluidLiters {
        container: String,
        liters: f64,
    },
    MinPowerJ(u64),
    EveryTicks(u64),
    TagEquals {
        key: String,
        value: String,
    },
    HasStatus {
        entity_id: u64,
        status_id: String,
    },
    All(Vec<RulePredicate>),
    Any(Vec<RulePredicate>),
}

/// Typed candidate effect operation compiled from [`DeclarativeRule::effect`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum RuleEffectOp {
    SetMetric {
        key: String,
        value: f64,
    },
    DeltaMetric {
        key: String,
        delta: f64,
        min: Option<f64>,
        max: Option<f64>,
    },
    SetTag {
        key: String,
        value: String,
    },
    ApplyStatus {
        entity_id: u64,
        status_id: String,
        duration_ticks: Option<u64>,
        potency: f32,
    },
    ClaimPower {
        consumer_id: String,
        amount_j: u64,
        source_id: Option<String>,
    },
    FluidAdjust {
        container_id: String,
        delta_liters: f64,
        fluid_kind: String,
    },
    EmitEvent {
        domain: String,
        kind: String,
        payload: Value,
    },
    Batch(Vec<RuleEffectOp>),
}

/// Single compiled declarative rule ready for deterministic read-only evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CompiledRule {
    pub id: String,
    pub namespace: String,
    pub layer: RuleLayer,
    pub trigger: String,
    pub priority: i32,
    pub resource_key: Option<String>,
    pub conflict_policy: RuleConflictPolicy,
    pub predicate: RulePredicate,
    pub effect: RuleEffectOp,
    pub refs: Vec<String>,
}

/// Read-only frozen snapshot of world state evaluated by [`CompiledRulePlan::propose`].
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct FrozenRuleView {
    pub tick: u64,
    pub day: u64,
    pub ambient_temp_c: f64,
    pub available_power_j: u64,
    pub metrics: BTreeMap<String, f64>,
    pub tags: BTreeMap<String, String>,
    pub fluid_levels_liters: BTreeMap<String, f64>,
    pub fluid_capacities_liters: BTreeMap<String, f64>,
    pub active_statuses: BTreeSet<(u64, String)>,
}

/// Candidate effect emitted by a compiled declarative rule prior to arbitration.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RuleCandidateProposal {
    pub rule_id: String,
    pub namespace: String,
    pub layer: RuleLayer,
    pub trigger: String,
    pub priority: i32,
    pub resource_key: Option<String>,
    pub conflict_policy: RuleConflictPolicy,
    pub effect: RuleEffectOp,
    pub reason: String,
}

/// Structured audit record for a rule proposal rejected during arbitration.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RuleRejectedProposal {
    pub rule_id: String,
    pub namespace: String,
    pub reason_code: String,
    pub detail: String,
}

/// Final arbitrated outcome for a single tick/trigger evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RuleArbitrationResult {
    pub tick: u64,
    pub bundle_digest: String,
    pub accepted: Vec<RuleCandidateProposal>,
    pub rejected: Vec<RuleRejectedProposal>,
    pub reserved_power_j: u64,
}

/// Sealed, deterministic execution plan compiled from a verified [`RuleBundle`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CompiledRulePlan {
    pub bundle_namespace: String,
    pub bundle_version: String,
    pub bundle_digest: String,
    pub rules: Vec<CompiledRule>,
}

impl CompiledRulePlan {
    /// Compile every [`DeclarativeRule`] in `bundle` into typed predicates and effects.
    /// Rejects tampered bundle digests, non-read-only bundles, and unknown/malformed
    /// condition or effect ops fail-closed at compile time.
    pub fn compile(bundle: &RuleBundle) -> Result<Self, RulePackError> {
        if !bundle.permissions.read_only || bundle.permissions.allow_foreign_code {
            return Err(RulePackError::ExecutableCodeRejected {
                path: "bundle.permissions".to_string(),
                detail: "CompiledRulePlan requires read_only=true and allow_foreign_code=false"
                    .to_string(),
            });
        }
        let expected_digest = compute_bundle_digest(bundle)?;
        if bundle.content_digest != expected_digest {
            return Err(RulePackError::DigestMismatch {
                namespace: bundle.namespace.clone(),
            });
        }

        let mut compiled = Vec::with_capacity(bundle.rules.len());
        for rule in &bundle.rules {
            if !rule.read_only {
                return Err(RulePackError::ExecutableCodeRejected {
                    path: format!("rule({})", rule.id),
                    detail: "non-read-only rule rejected".to_string(),
                });
            }
            validate_no_executable_code(&rule.condition, &format!("rule({}).condition", rule.id))?;
            validate_no_executable_code(&rule.effect, &format!("rule({}).effect", rule.id))?;

            let predicate = compile_predicate(&rule.id, &rule.condition)?;
            let (effect, priority, resource_key, conflict_policy) =
                compile_effect_envelope(&rule.id, &rule.effect)?;

            let trigger = if rule.trigger.trim().is_empty() {
                "on_tick".to_string()
            } else {
                rule.trigger.trim().to_string()
            };

            compiled.push(CompiledRule {
                id: rule.id.clone(),
                namespace: rule.namespace.clone(),
                layer: rule.layer,
                trigger,
                priority,
                resource_key,
                conflict_policy,
                predicate,
                effect,
                refs: rule.refs.clone(),
            });
        }

        // Deterministic evaluation order: higher layer precedence first, higher priority first,
        // then lexicographical rule ID.
        compiled.sort_by(|a, b| {
            b.layer
                .order()
                .cmp(&a.layer.order())
                .then_with(|| b.priority.cmp(&a.priority))
                .then_with(|| a.id.cmp(&b.id))
        });

        Ok(Self {
            bundle_namespace: bundle.namespace.clone(),
            bundle_version: bundle.version.clone(),
            bundle_digest: bundle.content_digest.clone(),
            rules: compiled,
        })
    }

    /// Read-only proposal phase: evaluate all rules matching `trigger` against the
    /// frozen `view` without mutating any world state.
    pub fn propose(&self, trigger: &str, view: &FrozenRuleView) -> Vec<RuleCandidateProposal> {
        let mut proposals = Vec::new();
        for rule in &self.rules {
            if rule.trigger != trigger && rule.trigger != "*" {
                continue;
            }
            if eval_predicate(&rule.predicate, view) {
                proposals.push(RuleCandidateProposal {
                    rule_id: rule.id.clone(),
                    namespace: rule.namespace.clone(),
                    layer: rule.layer,
                    trigger: trigger.to_string(),
                    priority: rule.priority,
                    resource_key: rule.resource_key.clone(),
                    conflict_policy: rule.conflict_policy,
                    effect: rule.effect.clone(),
                    reason: format!("rule '{}' matched trigger '{}' at tick {}", rule.id, trigger, view.tick),
                });
            }
        }
        proposals
    }

    /// Evaluate and arbitrate all proposals for `trigger` against `view`.
    pub fn evaluate_and_arbitrate(
        &self,
        trigger: &str,
        view: &FrozenRuleView,
    ) -> RuleArbitrationResult {
        let proposals = self.propose(trigger, view);
        arbitrate_rule_proposals(view.tick, &self.bundle_digest, proposals, view)
    }
}

/// Arbitrate candidate rule proposals for conflicts, resource budgets, and permissions.
///
/// Guarantees:
/// - Deterministic ordering by `(layer DESC, priority DESC, rule_id ASC)` regardless of input order.
/// - Exclusive / HighestPriority `resource_key` locks reject losing competing proposals cleanly.
/// - Finite `ClaimPower` and negative `FluidAdjust` budgets fail closed without partial deductions.
pub fn arbitrate_rule_proposals(
    tick: u64,
    bundle_digest: &str,
    mut proposals: Vec<RuleCandidateProposal>,
    view: &FrozenRuleView,
) -> RuleArbitrationResult {
    proposals.sort_by(|a, b| {
        b.layer
            .order()
            .cmp(&a.layer.order())
            .then_with(|| b.priority.cmp(&a.priority))
            .then_with(|| a.rule_id.cmp(&b.rule_id))
    });

    let mut accepted = Vec::new();
    let mut rejected = Vec::new();
    let mut claimed_exclusive_keys: BTreeMap<String, String> = BTreeMap::new();
    let mut remaining_power_j = view.available_power_j;
    let mut remaining_fluid_l = view.fluid_levels_liters.clone();
    let mut reserved_power_j: u64 = 0;

    for prop in proposals {
        // 1. Check exclusive / highest-priority resource lock.
        if matches!(
            prop.conflict_policy,
            RuleConflictPolicy::Exclusive | RuleConflictPolicy::HighestPriority
        ) {
            if let Some(ref key) = prop.resource_key {
                if let Some(winner) = claimed_exclusive_keys.get(key) {
                    rejected.push(RuleRejectedProposal {
                        rule_id: prop.rule_id,
                        namespace: prop.namespace,
                        reason_code: "exclusive_conflict".to_string(),
                        detail: format!(
                            "resource_key '{key}' already claimed by higher-precedence rule '{winner}'"
                        ),
                    });
                    continue;
                }
            }
        }

        // 2. Dry-run finite resource requirements (all-or-nothing per proposal).
        let mut need_power_j: u64 = 0;
        let mut fluid_drains: BTreeMap<String, f64> = BTreeMap::new();
        collect_effect_resource_needs(&prop.effect, &mut need_power_j, &mut fluid_drains);

        if need_power_j > remaining_power_j {
            rejected.push(RuleRejectedProposal {
                rule_id: prop.rule_id,
                namespace: prop.namespace,
                reason_code: "insufficient_power".to_string(),
                detail: format!(
                    "requires {need_power_j} J, only {remaining_power_j} J unspent"
                ),
            });
            continue;
        }

        let mut fluid_shortfall: Option<(String, f64, f64)> = None;
        for (cid, need_l) in &fluid_drains {
            let avail = remaining_fluid_l.get(cid).copied().unwrap_or(0.0);
            if avail + 1e-9 < *need_l {
                fluid_shortfall = Some((cid.clone(), *need_l, avail));
                break;
            }
        }
        if let Some((cid, need_l, avail)) = fluid_shortfall {
            rejected.push(RuleRejectedProposal {
                rule_id: prop.rule_id,
                namespace: prop.namespace,
                reason_code: "insufficient_fluid".to_string(),
                detail: format!(
                    "container '{cid}' requires {need_l:.3} L, only {avail:.3} L available"
                ),
            });
            continue;
        }

        // 3. Commit resource reservation into arbitration ledger and accept proposal.
        remaining_power_j = remaining_power_j.saturating_sub(need_power_j);
        reserved_power_j = reserved_power_j.saturating_add(need_power_j);
        for (cid, need_l) in fluid_drains {
            if let Some(entry) = remaining_fluid_l.get_mut(&cid) {
                *entry = (*entry - need_l).max(0.0);
            }
        }
        if matches!(
            prop.conflict_policy,
            RuleConflictPolicy::Exclusive | RuleConflictPolicy::HighestPriority
        ) {
            if let Some(ref key) = prop.resource_key {
                claimed_exclusive_keys.insert(key.clone(), prop.rule_id.clone());
            }
        }
        accepted.push(prop);
    }

    RuleArbitrationResult {
        tick,
        bundle_digest: bundle_digest.to_string(),
        accepted,
        rejected,
        reserved_power_j,
    }
}

fn collect_effect_resource_needs(
    effect: &RuleEffectOp,
    power_j: &mut u64,
    fluid_drains: &mut BTreeMap<String, f64>,
) {
    match effect {
        RuleEffectOp::ClaimPower { amount_j, .. } => {
            *power_j = power_j.saturating_add(*amount_j);
        }
        RuleEffectOp::FluidAdjust {
            container_id,
            delta_liters,
            ..
        } if *delta_liters < 0.0 => {
            let entry = fluid_drains.entry(container_id.clone()).or_insert(0.0);
            *entry += delta_liters.abs();
        }
        RuleEffectOp::Batch(ops) => {
            for op in ops {
                collect_effect_resource_needs(op, power_j, fluid_drains);
            }
        }
        _ => {}
    }
}

fn eval_predicate(pred: &RulePredicate, view: &FrozenRuleView) -> bool {
    match pred {
        RulePredicate::Always => true,
        RulePredicate::MetricCmp { key, op, value } => {
            let lhs = view.metrics.get(key).copied().unwrap_or(0.0);
            op.eval(lhs, *value)
        }
        RulePredicate::MinTempC(min_c) => view.ambient_temp_c >= *min_c,
        RulePredicate::MaxTempC(max_c) => view.ambient_temp_c <= *max_c,
        RulePredicate::MinFluidLiters { container, liters } => {
            view.fluid_levels_liters
                .get(container)
                .copied()
                .unwrap_or(0.0)
                >= *liters
        }
        RulePredicate::MinPowerJ(min_j) => view.available_power_j >= *min_j,
        RulePredicate::EveryTicks(period) => *period > 0 && view.tick > 0 && view.tick % *period == 0,
        RulePredicate::TagEquals { key, value } => {
            view.tags.get(key).map(String::as_str) == Some(value.as_str())
        }
        RulePredicate::HasStatus {
            entity_id,
            status_id,
        } => view.active_statuses.contains(&(*entity_id, status_id.clone())),
        RulePredicate::All(items) => items.iter().all(|p| eval_predicate(p, view)),
        RulePredicate::Any(items) => items.iter().any(|p| eval_predicate(p, view)),
    }
}

fn compile_predicate(rule_id: &str, value: &Value) -> Result<RulePredicate, RulePackError> {
    match value {
        Value::Null => Ok(RulePredicate::Always),
        Value::Bool(true) => Ok(RulePredicate::Always),
        Value::Bool(false) => Ok(RulePredicate::Any(Vec::new())),
        Value::Object(map) => {
            if map.is_empty() {
                return Ok(RulePredicate::Always);
            }
            if let Some(all_arr) = map.get("all").and_then(Value::as_array) {
                let mut preds = Vec::with_capacity(all_arr.len());
                for item in all_arr {
                    preds.push(compile_predicate(rule_id, item)?);
                }
                return Ok(RulePredicate::All(preds));
            }
            if let Some(any_arr) = map.get("any").and_then(Value::as_array) {
                let mut preds = Vec::with_capacity(any_arr.len());
                for item in any_arr {
                    preds.push(compile_predicate(rule_id, item)?);
                }
                return Ok(RulePredicate::Any(preds));
            }
            if let Some(metric) = map.get("metric").and_then(Value::as_str) {
                let op_str = map.get("op").and_then(Value::as_str).unwrap_or("gte");
                let op = MetricCmpOp::parse(op_str).ok_or_else(|| RulePackError::InvalidPack {
                    reason: format!("rule '{rule_id}': unknown metric comparison op '{op_str}'"),
                })?;
                let val = map.get("value").and_then(Value::as_f64).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': metric predicate requires numeric value"),
                    }
                })?;
                return Ok(RulePredicate::MetricCmp {
                    key: metric.to_string(),
                    op,
                    value: val,
                });
            }

            let mut preds = Vec::new();
            if let Some(v) = map
                .get("minTempC")
                .or_else(|| map.get("min_temp_c"))
                .and_then(Value::as_f64)
            {
                preds.push(RulePredicate::MinTempC(v));
            }
            if let Some(v) = map
                .get("maxTempC")
                .or_else(|| map.get("max_temp_c"))
                .and_then(Value::as_f64)
            {
                preds.push(RulePredicate::MaxTempC(v));
            }
            if let Some(v) = map
                .get("minPowerJ")
                .or_else(|| map.get("min_power_j"))
                .and_then(Value::as_u64)
            {
                preds.push(RulePredicate::MinPowerJ(v));
            }
            if let Some(v) = map
                .get("everyTicks")
                .or_else(|| map.get("every_ticks"))
                .and_then(Value::as_u64)
            {
                if v == 0 {
                    return Err(RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': everyTicks must be > 0"),
                    });
                }
                preds.push(RulePredicate::EveryTicks(v));
            }
            if let Some(obj) = map
                .get("minFluidLiters")
                .or_else(|| map.get("min_fluid_liters"))
                .and_then(Value::as_object)
            {
                let container = obj
                    .get("container")
                    .and_then(Value::as_str)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': minFluidLiters requires container"),
                    })?;
                let liters = obj.get("liters").and_then(Value::as_f64).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': minFluidLiters requires numeric liters"),
                    }
                })?;
                preds.push(RulePredicate::MinFluidLiters {
                    container: container.to_string(),
                    liters,
                });
            }
            if let Some(obj) = map
                .get("tagEquals")
                .or_else(|| map.get("tag_equals"))
                .and_then(Value::as_object)
            {
                let key = obj.get("key").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': tagEquals requires key"),
                    }
                })?;
                let val = obj.get("value").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': tagEquals requires string value"),
                    }
                })?;
                preds.push(RulePredicate::TagEquals {
                    key: key.to_string(),
                    value: val.to_string(),
                });
            }
            if let Some(obj) = map
                .get("hasStatus")
                .or_else(|| map.get("has_status"))
                .and_then(Value::as_object)
            {
                let entity_id = obj.get("entity_id").and_then(Value::as_u64).unwrap_or(1);
                let status_id =
                    obj.get("status_id")
                        .and_then(Value::as_str)
                        .ok_or_else(|| RulePackError::InvalidPack {
                            reason: format!("rule '{rule_id}': hasStatus requires status_id"),
                        })?;
                preds.push(RulePredicate::HasStatus {
                    entity_id,
                    status_id: status_id.to_string(),
                });
            }

            if preds.is_empty() {
                return Err(RulePackError::InvalidPack {
                    reason: format!("rule '{rule_id}': unsupported condition structure"),
                });
            }
            if preds.len() == 1 {
                Ok(preds.remove(0))
            } else {
                Ok(RulePredicate::All(preds))
            }
        }
        _ => Err(RulePackError::InvalidPack {
            reason: format!("rule '{rule_id}': condition must be null, bool, or JSON object"),
        }),
    }
}

fn compile_effect_envelope(
    rule_id: &str,
    value: &Value,
) -> Result<(RuleEffectOp, i32, Option<String>, RuleConflictPolicy), RulePackError> {
    let Some(obj) = value.as_object() else {
        return Err(RulePackError::InvalidPack {
            reason: format!("rule '{rule_id}': effect must be a JSON object"),
        });
    };

    let priority = obj
        .get("priority")
        .and_then(Value::as_i64)
        .unwrap_or(0)
        .clamp(i64::from(i32::MIN), i64::from(i32::MAX)) as i32;

    let explicit_key = obj
        .get("resourceKey")
        .or_else(|| obj.get("resource_key"))
        .and_then(Value::as_str)
        .map(str::to_string);

    let explicit_policy = obj
        .get("conflictPolicy")
        .or_else(|| obj.get("conflict_policy"))
        .and_then(Value::as_str)
        .map(|s| match s.trim().to_ascii_lowercase().as_str() {
            "exclusive" => Ok(RuleConflictPolicy::Exclusive),
            "additive" => Ok(RuleConflictPolicy::Additive),
            "highest_priority" | "highestpriority" => Ok(RuleConflictPolicy::HighestPriority),
            other => Err(RulePackError::InvalidPack {
                reason: format!("rule '{rule_id}': unknown conflictPolicy '{other}'"),
            }),
        })
        .transpose()?;

    let op = compile_effect_op(rule_id, value)?;

    let derived_key = explicit_key.or_else(|| match &op {
        RuleEffectOp::SetMetric { key, .. } => Some(format!("metric:{key}")),
        RuleEffectOp::SetTag { key, .. } => Some(format!("tag:{key}")),
        _ => None,
    });
    let policy = explicit_policy.unwrap_or_else(|| match &op {
        RuleEffectOp::SetMetric { .. } | RuleEffectOp::SetTag { .. } => {
            RuleConflictPolicy::HighestPriority
        }
        _ => RuleConflictPolicy::Additive,
    });

    Ok((op, priority, derived_key, policy))
}

fn compile_effect_op(rule_id: &str, value: &Value) -> Result<RuleEffectOp, RulePackError> {
    let Some(obj) = value.as_object() else {
        return Err(RulePackError::InvalidPack {
            reason: format!("rule '{rule_id}': effect must be a JSON object"),
        });
    };

    if let Some(ops_arr) = obj.get("ops").and_then(Value::as_array) {
        let mut compiled_ops = Vec::with_capacity(ops_arr.len());
        for sub in ops_arr {
            compiled_ops.push(compile_effect_op(rule_id, sub)?);
        }
        return Ok(RuleEffectOp::Batch(compiled_ops));
    }

    if let Some(op_name) = obj.get("op").and_then(Value::as_str) {
        return match op_name.trim().to_ascii_lowercase().as_str() {
            "set_metric" => {
                let key = obj.get("key").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': set_metric requires key"),
                    }
                })?;
                let val = obj.get("value").and_then(Value::as_f64).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': set_metric requires numeric value"),
                    }
                })?;
                Ok(RuleEffectOp::SetMetric {
                    key: key.to_string(),
                    value: val,
                })
            }
            "delta_metric" => {
                let key = obj.get("key").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': delta_metric requires key"),
                    }
                })?;
                let delta = obj.get("delta").and_then(Value::as_f64).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': delta_metric requires numeric delta"),
                    }
                })?;
                Ok(RuleEffectOp::DeltaMetric {
                    key: key.to_string(),
                    delta,
                    min: obj.get("min").and_then(Value::as_f64),
                    max: obj.get("max").and_then(Value::as_f64),
                })
            }
            "set_tag" => {
                let key = obj.get("key").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': set_tag requires key"),
                    }
                })?;
                let val = obj.get("value").and_then(Value::as_str).ok_or_else(|| {
                    RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': set_tag requires string value"),
                    }
                })?;
                Ok(RuleEffectOp::SetTag {
                    key: key.to_string(),
                    value: val.to_string(),
                })
            }
            "apply_status" => {
                let entity_id = obj.get("entity_id").and_then(Value::as_u64).unwrap_or(1);
                let status_id =
                    obj.get("status_id")
                        .and_then(Value::as_str)
                        .ok_or_else(|| RulePackError::InvalidPack {
                            reason: format!("rule '{rule_id}': apply_status requires status_id"),
                        })?;
                let duration_ticks = obj.get("duration_ticks").and_then(Value::as_u64);
                let potency = obj.get("potency").and_then(Value::as_f64).unwrap_or(1.0) as f32;
                Ok(RuleEffectOp::ApplyStatus {
                    entity_id,
                    status_id: status_id.to_string(),
                    duration_ticks,
                    potency,
                })
            }
            "claim_power" => {
                let consumer_id = obj
                    .get("consumer_id")
                    .or_else(|| obj.get("consumerId"))
                    .and_then(Value::as_str)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': claim_power requires consumer_id"),
                    })?;
                let amount_j = obj
                    .get("amount_j")
                    .or_else(|| obj.get("amountJ"))
                    .and_then(Value::as_u64)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': claim_power requires amount_j"),
                    })?;
                let source_id = obj
                    .get("source_id")
                    .or_else(|| obj.get("sourceId"))
                    .and_then(Value::as_str)
                    .map(str::to_string);
                Ok(RuleEffectOp::ClaimPower {
                    consumer_id: consumer_id.to_string(),
                    amount_j,
                    source_id,
                })
            }
            "fluid_adjust" => {
                let container_id = obj
                    .get("container_id")
                    .or_else(|| obj.get("containerId"))
                    .and_then(Value::as_str)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': fluid_adjust requires container_id"),
                    })?;
                let delta_liters = obj
                    .get("delta_liters")
                    .or_else(|| obj.get("deltaLiters"))
                    .and_then(Value::as_f64)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': fluid_adjust requires delta_liters"),
                    })?;
                let fluid_kind = obj
                    .get("fluid_kind")
                    .or_else(|| obj.get("fluidKind"))
                    .and_then(Value::as_str)
                    .unwrap_or("water")
                    .to_string();
                Ok(RuleEffectOp::FluidAdjust {
                    container_id: container_id.to_string(),
                    delta_liters,
                    fluid_kind,
                })
            }
            "emit_event" => {
                let domain = obj
                    .get("domain")
                    .and_then(Value::as_str)
                    .unwrap_or("rule_pack")
                    .to_string();
                let kind = obj
                    .get("kind")
                    .and_then(Value::as_str)
                    .ok_or_else(|| RulePackError::InvalidPack {
                        reason: format!("rule '{rule_id}': emit_event requires kind"),
                    })?
                    .to_string();
                let payload = obj.get("payload").cloned().unwrap_or(Value::Null);
                Ok(RuleEffectOp::EmitEvent {
                    domain,
                    kind,
                    payload,
                })
            }
            other => Err(RulePackError::InvalidPack {
                reason: format!("rule '{rule_id}': unknown effect op '{other}'"),
            }),
        };
    }

    // Backwards-compatible shorthand from 301B rules: `{ "state": "ignited" }`.
    if let Some(state_val) = obj.get("state").and_then(Value::as_str) {
        return Ok(RuleEffectOp::SetTag {
            key: "state".to_string(),
            value: state_val.to_string(),
        });
    }

    Err(RulePackError::InvalidPack {
        reason: format!("rule '{rule_id}': effect requires explicit 'op', 'ops', or 'state'"),
    })
}
