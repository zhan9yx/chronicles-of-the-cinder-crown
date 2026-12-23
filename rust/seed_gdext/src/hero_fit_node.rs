//! Read and fit an engine-neutral hero outfit on the Rust desktop boundary.

use std::collections::{BTreeMap, HashSet};

use godot::classes::FileAccess;
use godot::prelude::*;
use seed_core::character_v2::hero_fit::{
    audit_hero_pose, fit_hero_outfit, mesh_fitted_hero, HeroBundle, HeroMeshPart,
};
use seed_core::serde_json::json;

use crate::character_motion_node::{json_to_variant, simple_err_dict};

#[derive(GodotClass)]
pub struct SeedHeroFit;

#[godot_api]
impl IRefCounted for SeedHeroFit {
    fn init(_base: Base<RefCounted>) -> Self {
        Self
    }
}

#[godot_api]
impl SeedHeroFit {
    #[func]
    pub fn fit_bundle(&self, path: GString) -> VarDictionary {
        load_and_fit(&path, &HashSet::new())
    }

    #[func]
    pub fn fit_bundle_excluding(
        &self,
        path: GString,
        omitted_garment_ids: PackedStringArray,
    ) -> VarDictionary {
        let omitted = omitted_garment_ids
            .as_slice()
            .iter()
            .map(GString::to_string)
            .collect();
        load_and_fit(&path, &omitted)
    }
}

fn load_and_fit(path: &GString, omitted: &HashSet<String>) -> VarDictionary {
    if !FileAccess::file_exists(path) {
        return simple_err_dict(
            "hero_bundle_not_found",
            &format!("hero bundle '{path}' does not exist"),
        );
    }
    let source = FileAccess::get_file_as_string(path).to_string();
    let mut bundle = match HeroBundle::parse(&source) {
        Ok(bundle) => bundle,
        Err(error) => return simple_err_dict("hero_bundle_invalid", &error.to_string()),
    };
    if omitted.iter().any(|id| {
        !bundle
            .fit_input
            .garments
            .iter()
            .any(|garment| garment.id == *id)
    }) {
        return simple_err_dict(
            "hero_garment_unknown",
            "requested omission is missing from the hero outfit",
        );
    }
    bundle
        .fit_input
        .garments
        .retain(|garment| !omitted.contains(&garment.id));
    let fitted = match fit_hero_outfit(&bundle.cage, &bundle.fit_input) {
        Ok(fitted) => fitted,
        Err(error) => return simple_err_dict("hero_fit_invalid", &error.to_string()),
    };
    let reference_applicable = omitted.is_empty();
    let occupancy_hash = fitted.occupancy_hash();
    let matches_reference = reference_applicable
        && fitted.voxels.len() == bundle.fit_reference.cell_count
        && occupancy_hash == bundle.fit_reference.occupancy_hash;
    if reference_applicable && !matches_reference {
        return simple_err_dict(
            "hero_fit_mismatch",
            &format!(
                "Rust fitted {} cells ({occupancy_hash}), expected {} ({})",
                fitted.voxels.len(),
                bundle.fit_reference.cell_count,
                bundle.fit_reference.occupancy_hash,
            ),
        );
    }

    let mut pose_audits = BTreeMap::new();
    for (id, pose) in &bundle.poses {
        match audit_hero_pose(&fitted, pose, bundle.cage.voxel_size_meters) {
            Ok(report) => {
                pose_audits.insert(id.as_str(), report);
            }
            Err(error) => {
                return simple_err_dict("hero_pose_invalid", &format!("pose '{id}': {error}"))
            }
        }
    }
    let pose_references = &bundle.fit_reference.pose_audits;
    let pose_reference_applicable = reference_applicable && !pose_references.is_empty();
    let pose_matches_reference = pose_reference_applicable
        && pose_audits.len() == pose_references.len()
        && pose_audits.iter().all(|(&id, audit)| {
            pose_references
                .get(id)
                .is_some_and(|reference| audit.matches(reference))
        });
    if pose_reference_applicable && !pose_matches_reference {
        let mismatches = pose_audits
            .iter()
            .filter_map(|(&id, audit)| {
                (!pose_references
                    .get(id)
                    .is_some_and(|reference| audit.matches(reference)))
                .then_some(id)
            })
            .collect::<Vec<_>>()
            .join(", ");
        return simple_err_dict(
            "hero_pose_mismatch",
            &format!("Rust posed audit differs from the export on [{mismatches}]"),
        );
    }
    let drape: BTreeMap<_, Vec<_>> = pose_audits
        .iter()
        .map(|(&id, audit)| (id, audit.drape.values().collect()))
        .collect();

    let parts = mesh_fitted_hero(&fitted, bundle.cage.voxel_size_meters);
    let garment_summary: Vec<_> = bundle
        .fit_input
        .garments
        .iter()
        .map(|garment| {
            json!({
                "id": garment.id,
                "name": garment.name.as_deref().unwrap_or(garment.id.as_str()),
                "mountSlot": garment.mount_slot,
                "layer": garment.layer,
                "occludesBodyRegions": garment.occludes_body_regions,
            })
        })
        .collect();

    let mut result = VarDictionary::new();
    result.set("ok", true);
    result.set("error", "");
    result.set("id", bundle.id.as_str());
    result.set("reference_applicable", reference_applicable);
    result.set("fit_matches_reference", matches_reference);
    result.set("pose_reference_applicable", pose_reference_applicable);
    result.set("pose_matches_reference", pose_matches_reference);
    result.set("cell_count", fitted.voxels.len() as i64);
    result.set("occupancy_hash", occupancy_hash.as_str());
    result.set("parts", &parts_to_godot(&parts));
    result.set("cage", &json_to_variant(&json!(bundle.cage)));
    result.set("poses", &json_to_variant(&json!(bundle.poses)));
    result.set("pose_audits", &json_to_variant(&json!(pose_audits)));
    result.set("drape", &json_to_variant(&json!(drape)));
    result.set("garments", &json_to_variant(&json!(garment_summary)));
    result.set(
        "race_traits",
        &json_to_variant(&json!(bundle.fit_input.race_traits)),
    );
    result.set("report", &json_to_variant(&json!(fitted.report)));
    result
}

fn packed_vec3(values: &[[f32; 3]]) -> PackedVector3Array {
    let vectors: Vec<_> = values
        .iter()
        .map(|&[x, y, z]| Vector3::new(x, y, z))
        .collect();
    PackedVector3Array::from(vectors.as_slice())
}

fn parts_to_godot(parts: &[HeroMeshPart]) -> Array<VarDictionary> {
    let mut result = Array::new();
    for part in parts {
        let mut entry = VarDictionary::new();
        entry.set("bone", part.bone.as_str());
        entry.set("garmentId", part.garment_id.as_str());
        entry.set("region", part.region.as_str());
        entry.set("cloth", part.cloth);
        entry.set("positions", &packed_vec3(&part.positions));
        entry.set("normals", &packed_vec3(&part.normals));
        let colors: Vec<_> = part
            .colors
            .iter()
            .map(|&[r, g, b]| Color::from_rgba(r, g, b, 1.0))
            .collect();
        entry.set("colors", &PackedColorArray::from(colors.as_slice()));
        entry.set("indices", &PackedInt32Array::from(part.indices.as_slice()));
        result.push(&entry);
    }
    result
}
