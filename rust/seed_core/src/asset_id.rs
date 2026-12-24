//! Canonical IDs shared by the asset catalog and save readers.

use serde::Deserialize;
use std::collections::BTreeMap;
use std::sync::OnceLock;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct AssetAlias {
    canonical_id: String,
    #[serde(default)]
    legacy_trophy_species_key: bool,
}

#[derive(Deserialize)]
struct AssetAliasRegistry {
    aliases: BTreeMap<String, AssetAlias>,
}

fn registry() -> &'static AssetAliasRegistry {
    static REGISTRY: OnceLock<AssetAliasRegistry> = OnceLock::new();
    REGISTRY.get_or_init(|| {
        serde_json::from_str(include_str!(
            "../../../data/asset_standards/asset_id_aliases.v1.json"
        ))
        .expect("Invalid bundled asset ID aliases")
    })
}

/// Resolve a retired asset ID, preserving an unknown identifier for normal validation.
pub fn resolve_canonical_asset_id(id: &str) -> &str {
    let aliases = &registry().aliases;
    let mut canonical_id = id;
    for _ in 0..=aliases.len() {
        match aliases.get(canonical_id) {
            Some(alias) => canonical_id = &alias.canonical_id,
            None => return canonical_id,
        }
    }
    panic!("Cyclic asset ID alias: {id}");
}

pub(crate) fn was_trophy_species_key(id: &str) -> bool {
    registry()
        .aliases
        .get(id)
        .is_some_and(|alias| alias.legacy_trophy_species_key)
}
