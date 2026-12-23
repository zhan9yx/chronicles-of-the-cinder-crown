//! Bind-grid fitting for the 1 cm hero cage shared by the web studio and desktop.
//! The v2 loadout fitter remains responsible for established appearance recipes.

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::fmt::Write;

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::types::{CANONICAL_BODY_MASK_REGIONS_18, PROTECTED_BODY_MASK_REGIONS_4};

pub const HERO_CAGE_ID: &str = "body_cage_8head_v1";
const MICROS: i64 = 1_000_000;
const EPSILON: f64 = 1e-9;
const DIRECTIONS: [[i32; 3]; 6] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
];
const MAX_CLEARANCE_METERS: [f64; 4] = [0.015, 0.030, 0.050, 0.090];

#[derive(Debug, Error)]
pub enum HeroFitError {
    #[error("invalid hero fit input: {0}")]
    Invalid(String),
    #[error("invalid hero bundle JSON: {0}")]
    Json(#[from] serde_json::Error),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroCage {
    pub id: String,
    pub voxel_size_meters: f64,
    pub height_m: f64,
    pub head_height_m: f64,
    pub bones: Vec<HeroBone>,
    pub sockets: Vec<HeroSocket>,
    #[serde(flatten)]
    pub metadata: BTreeMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeroBone {
    pub id: String,
    pub parent: Option<String>,
    pub position: [f64; 3],
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeroSocket {
    pub id: String,
    pub bone: String,
    pub position: [f64; 3],
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HeroVoxel {
    pub x: i32,
    pub y: i32,
    pub z: i32,
    #[serde(default)]
    pub dy: f64,
    pub color: u32,
    pub material: String,
    #[serde(default)]
    pub bone: String,
    pub region: String,
    #[serde(default)]
    pub cloth: bool,
    #[serde(default)]
    pub hair: bool,
}

impl HeroVoxel {
    fn nominal(&self) -> [i32; 3] {
        [self.x, self.y, self.z]
    }

    fn offset_micros(&self) -> i64 {
        (self.dy * MICROS as f64 + 0.5).floor() as i64
    }

    fn y_micros(&self) -> i64 {
        i64::from(self.y) * MICROS + self.offset_micros()
    }

    pub fn center(&self, voxel_m: f64) -> [f64; 3] {
        [
            (f64::from(self.x) + 0.5) * voxel_m,
            (f64::from(self.y) + self.dy + 0.5) * voxel_m,
            (f64::from(self.z) + 0.5) * voxel_m,
        ]
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HeroGarment {
    pub id: String,
    pub name: Option<String>,
    pub rig_schema: String,
    pub cage_id: String,
    pub host_slot: Option<String>,
    pub mount_slot: String,
    pub layer: usize,
    pub voxel_size_meters: Option<f64>,
    pub occludes_body_regions: Vec<String>,
    pub wearable_parts: Vec<HeroWearablePart>,
    pub cloth_panel: Option<HeroClothPanel>,
    pub fit: Option<HeroSocketFit>,
    #[serde(default)]
    pub exclusions: Vec<String>,
    #[serde(default)]
    pub accommodations: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct HeroWearablePart {
    pub bone: String,
    pub voxels: Vec<HeroVoxel>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HeroClothPanel {
    pub pinned_edge: String,
    pub min_clearance_m: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HeroSocketFit {
    pub socket_id: String,
    pub reference_position_m: [f64; 3],
    pub reference_height_m: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroFitInput {
    pub body: Vec<HeroVoxel>,
    pub garments: Vec<HeroGarment>,
    #[serde(default)]
    pub race_traits: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroFitReference {
    pub cell_count: usize,
    pub occupancy_hash: String,
    #[serde(default)]
    pub pose_audits: BTreeMap<String, HeroPoseAudit>,
}

pub type HeroPose = BTreeMap<String, [f64; 16]>;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroBundle {
    pub schema_version: u32,
    pub id: String,
    pub cage: HeroCage,
    pub fit_input: HeroFitInput,
    pub fit_reference: HeroFitReference,
    pub poses: BTreeMap<String, HeroPose>,
}

impl HeroBundle {
    pub fn parse(source: &str) -> Result<Self, HeroFitError> {
        let bundle: Self = serde_json::from_str(source)?;
        if bundle.schema_version != 1 || bundle.id.is_empty() {
            return invalid("expected a named schemaVersion 1 bundle");
        }
        Ok(bundle)
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroFitReport {
    pub passed: bool,
    pub input_body_cells: usize,
    pub retained_body_cells: usize,
    pub occluded_body_cells: usize,
    pub input_garment_cells: usize,
    pub resampled_garment_cells: usize,
    pub fitted_garment_cells: usize,
    pub bind_body_conflicts: usize,
    pub bind_layer_conflicts: usize,
    pub bind_self_conflicts: usize,
    pub occluded_regions: BTreeSet<String>,
    pub failed_occlusions: Vec<HeroFailedOcclusion>,
    pub protected_body_cells: usize,
    pub retained_protected_body_cells: usize,
    pub protected_regions_intact: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroFailedOcclusion {
    pub garment_id: String,
    pub region: String,
}

#[derive(Debug, Clone)]
pub struct HeroFittedVoxel {
    pub voxel: HeroVoxel,
    pub garment_id: String,
}

#[derive(Debug, Clone)]
pub struct HeroFitResult {
    pub voxels: Vec<HeroFittedVoxel>,
    pub report: HeroFitReport,
    pub drape_panels: Vec<HeroDrapePanel>,
    pub garment_layers: BTreeMap<String, usize>,
}

impl HeroFitResult {
    /// FNV-1a descriptor receipt. Ordering and decimal fields match the web fit.
    pub fn occupancy_hash(&self) -> String {
        let mut hash = 2_166_136_261_u32;
        let mut record = String::with_capacity(128);
        for fitted in &self.voxels {
            let v = &fitted.voxel;
            record.clear();
            let _ = writeln!(
                record,
                "{},{},{},{},{},{},{},{},{},{},{}",
                v.x,
                v.y,
                v.z,
                v.offset_micros(),
                v.bone,
                v.region,
                fitted.garment_id,
                v.color,
                v.material,
                u8::from(v.cloth),
                u8::from(v.hair),
            );
            for &byte in record.as_bytes() {
                hash = (hash ^ u32::from(byte)).wrapping_mul(16_777_619);
            }
        }
        format!("{hash:08x}")
    }

    pub fn matches(&self, reference: &HeroFitReference) -> bool {
        self.voxels.len() == reference.cell_count
            && self.occupancy_hash() == reference.occupancy_hash
    }
}

fn invalid<T>(reason: impl Into<String>) -> Result<T, HeroFitError> {
    Err(HeroFitError::Invalid(reason.into()))
}

fn finite(point: &[f64]) -> bool {
    point.iter().all(|value| value.is_finite())
}

fn protected_region(region: &str) -> bool {
    PROTECTED_BODY_MASK_REGIONS_4.contains(&region)
        || matches!(region, "INNER_SHELL" | "NECKLINE")
        || region.starts_with("SEAM_")
}

fn bounded_voxel(voxel: &HeroVoxel) -> bool {
    voxel.nominal().iter().all(|v| (-4096..=4096).contains(v))
        && voxel.dy.is_finite()
        && voxel.dy.abs() < 1.0
        && voxel.color <= 0xff_ffff
        && !voxel.material.is_empty()
        && !voxel.region.is_empty()
}

fn validate_cage(cage: &HeroCage) -> Result<HashSet<&str>, HeroFitError> {
    if cage.id != HERO_CAGE_ID
        || !finite(&[cage.voxel_size_meters, cage.height_m, cage.head_height_m])
        || (cage.voxel_size_meters - 0.01).abs() > 1e-9
        || cage.head_height_m <= 0.0
        || cage.height_m <= cage.head_height_m
    {
        return invalid("expected the 1 cm hero cage and positive stature");
    }
    let mut seen = HashSet::new();
    for bone in &cage.bones {
        let bad_parent = if bone.id == "root" {
            bone.parent.is_some()
        } else {
            !bone.parent.as_deref().is_some_and(|id| seen.contains(id))
        };
        if bad_parent || !finite(&bone.position) || !seen.insert(bone.id.as_str()) {
            return invalid(format!("bad or duplicate cage bone '{}'", bone.id));
        }
    }
    if !seen.contains("root") {
        return invalid("cage is missing its root bone");
    }
    let mut socket_ids = HashSet::new();
    for socket in &cage.sockets {
        if socket.id.is_empty()
            || !seen.contains(socket.bone.as_str())
            || !finite(&socket.position)
            || !socket_ids.insert(socket.id.as_str())
        {
            return invalid(format!("bad or duplicate cage socket '{}'", socket.id));
        }
    }
    Ok(seen)
}

#[derive(Default)]
struct OccupiedColumns<'a> {
    cells: HashMap<[i32; 3], Vec<(f64, &'a str)>>,
}

impl<'a> OccupiedColumns<'a> {
    fn place(&mut self, v: &HeroVoxel, owner: &'a str) {
        let y = f64::from(v.y) + v.dy;
        self.cells
            .entry([v.x, y.floor() as i32, v.z])
            .or_default()
            .push((y, owner));
    }

    fn overlap(&self, v: &HeroVoxel) -> Option<&'a str> {
        let y = f64::from(v.y) + v.dy;
        let floor = y.floor() as i32;
        [floor, floor - 1, floor + 1].into_iter().find_map(|level| {
            self.cells
                .get(&[v.x, level, v.z])?
                .iter()
                .find_map(|&(other_y, owner)| {
                    ((other_y - y).abs() < 1.0 - EPSILON).then_some(owner)
                })
        })
    }
}

fn component_sum(origin: [i32; 3], direction: [i32; 3], multiple: i32) -> [i32; 3] {
    std::array::from_fn(|i| origin[i] + direction[i] * multiple)
}

type GarmentCells<'a> = (&'a HeroGarment, Vec<HeroVoxel>);

fn sealed_region(
    targets: &[&HeroVoxel],
    body: &HashMap<&str, HashSet<[i32; 3]>>,
    shell: &HashMap<[i32; 3], &str>,
    padding: i32,
) -> bool {
    let mut by_bone: HashMap<&str, Vec<[i32; 3]>> = HashMap::new();
    for cell in targets {
        by_bone.entry(&cell.bone).or_default().push(cell.nominal());
    }
    for (bone, targets) in by_bone {
        let Some(body) = body.get(bone) else {
            return false;
        };
        let mut low = targets[0];
        let mut high = low;
        for cell in &targets {
            for axis in 0..3 {
                low[axis] = low[axis].min(cell[axis]);
                high[axis] = high[axis].max(cell[axis]);
            }
        }
        let low = low.map(|axis| axis - padding);
        let high = high.map(|axis| axis + padding);
        let mut open = targets;
        let mut visited = HashSet::new();
        while let Some(cell) = open.pop() {
            for direction in DIRECTIONS {
                let next = component_sum(cell, direction, 1);
                if body.contains(&next) || shell.get(&next) == Some(&bone) || !visited.insert(next)
                {
                    continue;
                }
                if (0..3).any(|axis| next[axis] <= low[axis] || next[axis] >= high[axis]) {
                    return false;
                }
                open.push(next);
            }
        }
    }
    true
}

fn find_occluded_regions(
    body: &[HeroVoxel],
    garments: &[GarmentCells],
    voxel_m: f64,
) -> (BTreeSet<String>, Vec<HeroFailedOcclusion>) {
    let mut occluded = BTreeSet::new();
    let mut failed = Vec::new();
    if !garments
        .iter()
        .any(|(garment, _)| !garment.occludes_body_regions.is_empty())
    {
        return (occluded, failed);
    }
    let body_grid: HashSet<_> = body.iter().map(HeroVoxel::nominal).collect();
    let mut body_by_bone: HashMap<&str, HashSet<[i32; 3]>> = HashMap::new();
    for cell in body.iter().filter(|cell| cell.dy == 0.0) {
        body_by_bone
            .entry(&cell.bone)
            .or_default()
            .insert(cell.nominal());
    }
    let mut columns = OccupiedColumns::default();
    for (garment, cells) in garments {
        let mut shell = HashMap::new();
        for cell in cells {
            if columns.overlap(cell).is_some() {
                continue;
            }
            columns.place(cell, &garment.id);
            if !cell.cloth && cell.dy == 0.0 {
                shell.insert(cell.nominal(), cell.bone.as_str());
            }
        }
        let ray_length =
            (MAX_CLEARANCE_METERS[garment.layer - 1] / voxel_m + EPSILON).floor() as i32 + 2;
        for region in &garment.occludes_body_regions {
            let cells: Vec<_> = body.iter().filter(|cell| cell.region == *region).collect();
            let covered = !protected_region(region)
                && !cells.is_empty()
                && cells.iter().all(|cell| {
                    cell.dy == 0.0
                        && DIRECTIONS.iter().all(|&direction| {
                            for step in 1..=ray_length {
                                let sample = component_sum(cell.nominal(), direction, step);
                                if body_grid.contains(&sample) {
                                    return step == 1;
                                }
                                if let Some(&bone) = shell.get(&sample) {
                                    return bone == cell.bone;
                                }
                            }
                            false
                        })
                })
                && sealed_region(&cells, &body_by_bone, &shell, ray_length + 1);
            if covered {
                occluded.insert(region.clone());
            } else {
                failed.push(HeroFailedOcclusion {
                    garment_id: garment.id.clone(),
                    region: region.clone(),
                });
            }
        }
    }
    (occluded, failed)
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct MountCatalog {
    mount_slots: BTreeMap<String, MountRule>,
    host_slot_mappings: BTreeMap<String, HostRule>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct MountRule {
    exclusive_group: String,
    allowed_layers: Vec<usize>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct HostRule {
    allowed_mount_slots: Vec<String>,
}

#[derive(Deserialize)]
struct MaterialCatalog {
    materials: Vec<MaterialRule>,
    aliases: BTreeMap<String, String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct MaterialRule {
    key: String,
    is_fluid_placeholder: bool,
}

fn wearable_materials() -> Result<HashSet<String>, HeroFitError> {
    let data: MaterialCatalog = serde_json::from_str(include_str!(
        "../../../../docs/architecture_research/semantic_material_table.json"
    ))?;
    let mut materials: HashSet<_> = data
        .materials
        .into_iter()
        .filter_map(|material| {
            let allowed = !material.is_fluid_placeholder
                && !matches!(
                    material.key.as_str(),
                    "unknown_solid" | "matte_voxel" | "skin_living" | "eyelid_skin" | "eye_cornea"
                );
            allowed.then_some(material.key)
        })
        .collect();
    let aliases: Vec<_> = data
        .aliases
        .into_iter()
        .filter_map(|(alias, key)| materials.contains(&key).then_some(alias))
        .collect();
    materials.extend(aliases);
    Ok(materials)
}

fn valid_id(raw: &str) -> bool {
    let mut bytes = raw.bytes();
    bytes.next().is_some_and(|ch| ch.is_ascii_alphanumeric())
        && bytes.all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, b'_' | b'.' | b'-'))
}

fn valid_region_for_bone(region: &str, bone: &str) -> bool {
    match bone {
        "head" => region == "HEAD",
        "neck" => region == "NECK",
        "chest" => matches!(region, "CHEST" | "BACK"),
        "spine" => matches!(region, "ABDOMEN" | "BACK" | "CHEST"),
        "pelvis" => matches!(region, "PELVIS" | "ABDOMEN"),
        _ => {
            let Some((segment, side)) = bone.split_once('.') else {
                return false;
            };
            let Some((kind, region_side)) = region.rsplit_once('_') else {
                return false;
            };
            side == region_side
                && matches!(side, "L" | "R")
                && matches!(
                    (segment, kind),
                    ("shoulder" | "upperArm", "UPPER_ARM")
                        | ("forearm", "FOREARM")
                        | ("hand", "HAND")
                        | ("thigh", "THIGH")
                        | ("shin", "SHIN")
                        | ("foot", "FOOT")
                )
        }
    }
}

fn validate_garments<'a>(
    cage: &HeroCage,
    input: &'a HeroFitInput,
    bones: &HashSet<&str>,
) -> Result<Vec<&'a HeroGarment>, HeroFitError> {
    let mounts: MountCatalog = serde_json::from_str(include_str!(
        "../../../../data/characters/slot_mapping.json"
    ))?;
    let materials = wearable_materials()?;
    let mut ids = HashSet::new();
    let mut slots = HashSet::new();
    let mut garments: Vec<_> = input.garments.iter().collect();
    garments.sort_by_key(|garment| garment.layer);
    for garment in &garments {
        if !valid_id(&garment.id)
            || !ids.insert(garment.id.as_str())
            || garment
                .name
                .as_ref()
                .is_some_and(|name| name.trim().is_empty())
            || garment.rig_schema != "voxel_v3_wearable"
            || garment.cage_id != cage.id
            || garment
                .voxel_size_meters
                .is_some_and(|size| size != cage.voxel_size_meters)
            || !(1..=MAX_CLEARANCE_METERS.len()).contains(&garment.layer)
            || garment.wearable_parts.is_empty()
        {
            return invalid(format!("bad or conflicting garment '{}'", garment.id));
        }
        let slot_ids: &[&str] = if garment.mount_slot == "footwear" {
            &["foot.L", "foot.R"]
        } else {
            &[garment.mount_slot.as_str()]
        };
        for &slot in slot_ids {
            let rule = mounts
                .mount_slots
                .get(slot)
                .ok_or_else(|| HeroFitError::Invalid(format!("unknown slot '{slot}'")))?;
            if !rule.allowed_layers.contains(&garment.layer)
                || !slots.insert(rule.exclusive_group.as_str())
            {
                return invalid(format!("bad layer or conflicting slot '{slot}'"));
            }
        }
        if let Some(host) = &garment.host_slot {
            let rule = mounts
                .host_slot_mappings
                .get(host)
                .ok_or_else(|| HeroFitError::Invalid(format!("unknown host slot '{host}'")))?;
            if slot_ids.iter().any(|&slot| {
                !rule
                    .allowed_mount_slots
                    .iter()
                    .any(|allowed| allowed == slot)
            }) {
                return invalid(format!(
                    "bad host slot '{host}' for '{}'",
                    garment.mount_slot
                ));
            }
        }
        for traits in [&garment.exclusions, &garment.accommodations] {
            let mut seen = HashSet::new();
            if traits.iter().any(|id| !valid_id(id) || !seen.insert(id)) {
                return invalid(format!("bad race traits for garment '{}'", garment.id));
            }
        }
        if garment.exclusions.iter().any(|trait_id| {
            input.race_traits.contains(trait_id) && !garment.accommodations.contains(trait_id)
        }) {
            return invalid(format!(
                "incompatible race trait for garment '{}'",
                garment.id
            ));
        }
        let is_cape = garment.mount_slot == "cape";
        if is_cape != garment.cloth_panel.is_some()
            || garment.cloth_panel.as_ref().is_some_and(|panel| {
                panel.pinned_edge != "top"
                    || !panel.min_clearance_m.is_finite()
                    || panel.min_clearance_m < 0.025
            })
        {
            return invalid(format!("bad cloth panel for garment '{}'", garment.id));
        }
        let mut masks = HashSet::new();
        if garment.occludes_body_regions.iter().any(|region| {
            !CANONICAL_BODY_MASK_REGIONS_18.contains(&region.as_str())
                || protected_region(region)
                || !masks.insert(region)
        }) {
            return invalid(format!("bad occlusion region on garment '{}'", garment.id));
        }
        let mut garment_bones = HashSet::new();
        let mut pinned_x = HashSet::new();
        let mut max_y = i32::MIN;
        let mut min_y = i32::MAX;
        for part in &garment.wearable_parts {
            if !bones.contains(part.bone.as_str())
                || !garment_bones.insert(part.bone.as_str())
                || part.voxels.is_empty()
            {
                return invalid(format!("bad part bone '{}' on '{}'", part.bone, garment.id));
            }
            for v in &part.voxels {
                if !bounded_voxel(v)
                    || v.dy < 0.0
                    || v.bone != part.bone
                    || !valid_region_for_bone(&v.region, &v.bone)
                    || !materials.contains(&v.material)
                    || v.hair
                    || (v.cloth
                        && (!is_cape || v.bone != "chest" || v.region != "BACK" || v.z >= 0))
                {
                    return invalid(format!("bad voxel on garment '{}'", garment.id));
                }
                if v.cloth {
                    if v.y > max_y {
                        pinned_x.clear();
                    }
                    max_y = max_y.max(v.y);
                    min_y = min_y.min(v.y);
                    if v.y == max_y {
                        pinned_x.insert(v.x);
                    }
                }
            }
        }
        if is_cape && (min_y >= max_y || pinned_x.len() < 2) {
            return invalid(format!(
                "cape '{}' needs a pinned edge and a free hem",
                garment.id
            ));
        }
    }
    Ok(garments)
}

fn socket_transform(
    garment: &HeroGarment,
    cage: &HeroCage,
) -> Result<Option<(f64, [f64; 3])>, HeroFitError> {
    let Some(fit) = &garment.fit else {
        return Ok(None);
    };
    let socket = cage
        .sockets
        .iter()
        .find(|socket| socket.id == fit.socket_id)
        .ok_or_else(|| {
            HeroFitError::Invalid(format!(
                "garment '{}' requires socket '{}'",
                garment.id, fit.socket_id
            ))
        })?;
    let scale = cage.height_m / fit.reference_height_m;
    if !(0.88 - EPSILON..=1.14 + EPSILON).contains(&scale) || !finite(&fit.reference_position_m) {
        return invalid(format!(
            "bad socket fit transform on garment '{}'",
            garment.id
        ));
    }
    let offset = std::array::from_fn(|axis| {
        (socket.position[axis] - scale * fit.reference_position_m[axis]) / cage.voxel_size_meters
    });
    if offset.iter().any(|value| value.abs() > 4096.0) {
        return invalid(format!(
            "out-of-range socket fit transform on garment '{}'",
            garment.id
        ));
    }
    let unchanged =
        (scale - 1.0).abs() < EPSILON && offset.iter().all(|value| value.abs() < EPSILON);
    Ok((!unchanged).then_some((scale, offset)))
}

fn source_cells(garment: &HeroGarment, cage: &HeroCage) -> Result<Vec<HeroVoxel>, HeroFitError> {
    let transform = socket_transform(garment, cage)?;
    let mut resampled = HashSet::new();
    let mut cells = Vec::new();
    for part in &garment.wearable_parts {
        for source in &part.voxels {
            let mut v = source.clone();
            v.bone.clone_from(&part.bone);
            let Some((scale, offset)) = transform else {
                cells.push(v);
                continue;
            };
            let levels = [f64::from(v.x), f64::from(v.y) + v.dy, f64::from(v.z)];
            let [xs, ys, zs] = std::array::from_fn(|axis| {
                let min = levels[axis] * scale + offset[axis];
                let first = (min - 0.5 - EPSILON).ceil() as i32;
                let end = (min + scale - 0.5 - EPSILON).ceil() as i32;
                first..end
            });
            for x in xs {
                for y in ys.clone() {
                    for z in zs.clone() {
                        if [x, y, z]
                            .iter()
                            .any(|value| !(-4096..=4096).contains(value))
                        {
                            return invalid(format!(
                                "socket fit places '{}' outside the bind grid",
                                garment.id
                            ));
                        }
                        if resampled.insert([x, y, z]) {
                            cells.push(HeroVoxel {
                                x,
                                y,
                                z,
                                dy: 0.0,
                                ..v.clone()
                            });
                        }
                    }
                }
            }
        }
    }
    Ok(cells)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroDrapePanel {
    pub garment_id: String,
    pub layer: usize,
    pub bone: String,
    #[serde(rename = "pinYM")]
    pub pin_ym: f64,
    #[serde(rename = "hemYM")]
    pub hem_ym: f64,
    pub min_clearance_m: f64,
}

fn drape_panel(
    garment: &HeroGarment,
    cells: &[HeroFittedVoxel],
    voxel_m: f64,
) -> Option<HeroDrapePanel> {
    let cloth = garment.cloth_panel.as_ref()?;
    let mut pinned = f64::NEG_INFINITY;
    let mut hem = f64::INFINITY;
    let mut bone = None;
    for fitted in cells.iter().filter(|cell| cell.voxel.cloth) {
        let v = &fitted.voxel;
        let level = f64::from(v.y) + v.dy;
        pinned = pinned.max((level + 1.0) * voxel_m);
        hem = hem.min(level * voxel_m);
        bone = Some(v.bone.clone());
    }
    Some(HeroDrapePanel {
        garment_id: garment.id.clone(),
        layer: garment.layer,
        bone: bone?,
        pin_ym: pinned,
        hem_ym: hem,
        min_clearance_m: cloth.min_clearance_m,
    })
}

/// Fits layers in stable inner-to-outer order. Cloth is resolved in posed space.
pub fn fit_hero_outfit(
    cage: &HeroCage,
    input: &HeroFitInput,
) -> Result<HeroFitResult, HeroFitError> {
    let bones = validate_cage(cage)?;
    if input.body.is_empty()
        || input
            .body
            .iter()
            .any(|v| !bounded_voxel(v) || !bones.contains(v.bone.as_str()) || v.cloth)
    {
        return invalid("body has no cells or contains an invalid voxel or bone");
    }
    let garments: Vec<_> = validate_garments(cage, input, &bones)?
        .into_iter()
        .map(|garment| Ok((garment, source_cells(garment, cage)?)))
        .collect::<Result<_, HeroFitError>>()?;
    let garment_layers = garments
        .iter()
        .map(|(garment, _)| (garment.id.clone(), garment.layer))
        .collect();
    let (occluded_regions, failed_occlusions) =
        find_occluded_regions(&input.body, &garments, cage.voxel_size_meters);
    let mut report = HeroFitReport {
        passed: false,
        input_body_cells: input.body.len(),
        retained_body_cells: 0,
        occluded_body_cells: 0,
        input_garment_cells: 0,
        resampled_garment_cells: 0,
        fitted_garment_cells: 0,
        bind_body_conflicts: 0,
        bind_layer_conflicts: 0,
        bind_self_conflicts: 0,
        occluded_regions,
        failed_occlusions,
        protected_body_cells: input
            .body
            .iter()
            .filter(|cell| protected_region(&cell.region))
            .count(),
        retained_protected_body_cells: 0,
        protected_regions_intact: true,
    };
    let mut body_occupancy = OccupiedColumns::default();
    let mut garment_occupancy = OccupiedColumns::default();
    let mut voxels = Vec::new();
    for voxel in &input.body {
        if report.occluded_regions.contains(&voxel.region) {
            report.occluded_body_cells += 1;
            continue;
        }
        body_occupancy.place(voxel, "");
        voxels.push(HeroFittedVoxel {
            voxel: voxel.clone(),
            garment_id: String::new(),
        });
        report.retained_body_cells += 1;
        report.retained_protected_body_cells += usize::from(protected_region(&voxel.region));
    }
    let mut drape_panels = Vec::new();
    let mut every_garment_retained = true;
    for (garment, cells) in garments {
        report.input_garment_cells += garment
            .wearable_parts
            .iter()
            .map(|part| part.voxels.len())
            .sum::<usize>();
        report.resampled_garment_cells += cells.len();
        let first = voxels.len();
        for voxel in cells {
            if body_occupancy.overlap(&voxel).is_some() {
                report.bind_body_conflicts += 1;
                continue;
            }
            if let Some(owner) = garment_occupancy.overlap(&voxel) {
                if owner == garment.id {
                    report.bind_self_conflicts += 1;
                } else {
                    report.bind_layer_conflicts += 1;
                }
                continue;
            }
            garment_occupancy.place(&voxel, &garment.id);
            voxels.push(HeroFittedVoxel {
                voxel,
                garment_id: garment.id.clone(),
            });
            report.fitted_garment_cells += 1;
        }
        every_garment_retained &= first < voxels.len();
        if let Some(panel) = drape_panel(garment, &voxels[first..], cage.voxel_size_meters) {
            drape_panels.push(panel);
        }
    }
    report.passed = every_garment_retained
        && report.failed_occlusions.is_empty()
        && report.bind_body_conflicts == 0
        && report.bind_layer_conflicts == 0
        && report.bind_self_conflicts == 0;
    report.protected_regions_intact =
        report.retained_protected_body_cells == report.protected_body_cells;
    Ok(HeroFitResult {
        voxels,
        report,
        drape_panels,
        garment_layers,
    })
}

#[derive(Debug, Default)]
pub struct HeroMeshPart {
    pub bone: String,
    pub garment_id: String,
    pub region: String,
    pub cloth: bool,
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub colors: Vec<[f32; 3]>,
    pub indices: Vec<i32>,
}

const FACE_CORNERS: [[[i32; 3]; 4]; 6] = [
    [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
    [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]],
    [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
    [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
];

fn vertex_color(rgb: u32) -> [f32; 3] {
    [16, 8, 0].map(|shift| {
        let srgb = f64::from((rgb >> shift) & 0xff) / 255.0;
        let linear = if srgb <= 0.04045 {
            srgb / 12.92
        } else {
            ((srgb + 0.055) / 1.055).powf(2.4)
        };
        linear as f32
    })
}

/// Build CCW draw geometry from approved voxels. Faces between independent
/// rigid segments stay present so the rotated joint still has a closed surface.
pub fn mesh_fitted_hero(fitted: &HeroFitResult, voxel_m: f64) -> Vec<HeroMeshPart> {
    let mut occupied = HashSet::with_capacity(fitted.voxels.len());
    for fitted in &fitted.voxels {
        let v = &fitted.voxel;
        occupied.insert((
            v.x,
            v.y_micros(),
            v.z,
            v.bone.as_str(),
            fitted.garment_id.as_str(),
            v.cloth,
        ));
    }
    let mut parts = BTreeMap::new();
    for fitted in &fitted.voxels {
        let v = &fitted.voxel;
        let bone = v.bone.as_str();
        let garment = fitted.garment_id.as_str();
        let part = parts
            .entry((bone, garment, v.region.as_str(), v.cloth))
            .or_insert_with(|| HeroMeshPart {
                bone: v.bone.clone(),
                garment_id: fitted.garment_id.clone(),
                region: v.region.clone(),
                cloth: v.cloth,
                ..HeroMeshPart::default()
            });
        let color = vertex_color(v.color);
        for (face, direction) in DIRECTIONS.into_iter().enumerate() {
            let [dx, dy, dz] = direction;
            if occupied.contains(&(
                v.x + dx,
                v.y_micros() + i64::from(dy) * MICROS,
                v.z + dz,
                bone,
                garment,
                v.cloth,
            )) {
                continue;
            }
            let first = part.positions.len() as i32;
            for [x, y, z] in FACE_CORNERS[face] {
                part.positions.push([
                    (f64::from(v.x + x) * voxel_m) as f32,
                    ((f64::from(v.y + y) + v.dy) * voxel_m) as f32,
                    (f64::from(v.z + z) * voxel_m) as f32,
                ]);
                part.normals
                    .push(direction.map(|coordinate| coordinate as f32));
                part.colors.push(color);
            }
            part.indices.extend_from_slice(&[
                first,
                first + 1,
                first + 2,
                first,
                first + 2,
                first + 3,
            ]);
        }
    }
    parts
        .into_values()
        .filter(|part| !part.indices.is_empty())
        .collect()
}

type Point = [f64; 3];

fn dot(a: Point, b: Point) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn cross(a: Point, b: Point) -> Point {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn subtract(a: Point, b: Point) -> Point {
    std::array::from_fn(|axis| a[axis] - b[axis])
}

#[derive(Clone, Copy)]
struct Frame {
    edges: [Point; 3],
    origin: Point,
}

impl Frame {
    fn for_bone(pose: &HeroPose, bone: &str) -> Result<Self, HeroFitError> {
        let Some(m) = pose.get(bone) else {
            return invalid(format!("pose is missing bone '{bone}'"));
        };
        let edges = [[m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]];
        let [a, b, c] = edges;
        if !finite(m)
            || [m[3], m[7], m[11], m[15] - 1.0]
                .iter()
                .any(|v| v.abs() > EPSILON)
            || edges
                .iter()
                .any(|&axis| (dot(axis, axis) - 1.0).abs() > EPSILON)
            || dot(a, b).abs() > EPSILON
            || dot(a, c).abs() > EPSILON
            || dot(b, c).abs() > EPSILON
            || dot(cross(a, b), c) < 1.0 - EPSILON
        {
            return invalid(format!(
                "pose matrix for '{bone}' is not a proper rigid transform"
            ));
        }
        Ok(Self {
            edges,
            origin: [m[12], m[13], m[14]],
        })
    }

    fn relative_to(self, reference: Self) -> Self {
        let to_local = |v| reference.edges.map(|axis| dot(axis, v));
        Self {
            edges: self.edges.map(to_local),
            origin: to_local(subtract(self.origin, reference.origin)),
        }
    }

    fn transform(self, [x, y, z]: Point) -> Point {
        let [a, b, c] = self.edges;
        std::array::from_fn(|axis| self.origin[axis] + a[axis] * x + b[axis] * y + c[axis] * z)
    }
}

fn half_extents(edges: [Point; 3], voxel_m: f64) -> Point {
    std::array::from_fn(|axis| {
        voxel_m / 2.0 * (edges[0][axis].abs() + edges[1][axis].abs() + edges[2][axis].abs())
    })
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroPosedDrape {
    #[serde(flatten)]
    pub panel: HeroDrapePanel,
    pub travel_m: f64,
    pub required_travel_m: f64,
    #[serde(default)]
    pub drive_travel_m: f64,
    pub measured_min_clearance_m: Option<f64>,
    pub clearance_passed: bool,
    pub guarded_cells: usize,
}

impl HeroPosedDrape {
    pub fn rearward_offset(&self, bind_y_m: f64) -> f64 {
        self.travel_m * self.taper(bind_y_m)
    }

    fn taper(&self, bind_y_m: f64) -> f64 {
        ((self.panel.pin_ym - bind_y_m) / (self.panel.pin_ym - self.panel.hem_ym)).clamp(0.0, 1.0)
    }
}

/// Measure the rearmost face of each lower-layer obstacle in the cape's local
/// XY columns, then solve the smallest pinned-edge shear that clears them.
pub fn solve_hero_drape(
    fitted: &HeroFitResult,
    pose: &HeroPose,
    voxel_m: f64,
) -> Result<BTreeMap<String, HeroPosedDrape>, HeroFitError> {
    let mut result = BTreeMap::new();
    let drive_travel_m = 0.025
        * ["thigh.L", "thigh.R"]
            .iter()
            .filter_map(|&bone| pose.get(bone))
            .map(|matrix| matrix[6].abs())
            .fold(0.0_f64, f64::max)
            .min(1.0);
    for panel in &fitted.drape_panels {
        let cloth: Vec<_> = fitted
            .voxels
            .iter()
            .filter_map(|cell| {
                (cell.voxel.cloth && cell.garment_id == panel.garment_id).then_some(&cell.voxel)
            })
            .collect();
        let Some(min_x) = cloth.iter().map(|cell| cell.x).min() else {
            continue;
        };
        let max_x = cloth.iter().map(|cell| cell.x).max().unwrap_or(min_x);
        let min_y = (panel.hem_ym / voxel_m + EPSILON).floor() as i32;
        let max_y = (panel.pin_ym / voxel_m - EPSILON).ceil() as i32 - 1;
        let reference = Frame::for_bone(pose, &panel.bone)?;
        let mut envelope: HashMap<[i32; 2], f64> = HashMap::new();
        let mut relative_frames = HashMap::new();
        for cell in &fitted.voxels {
            let v = &cell.voxel;
            let layer = fitted
                .garment_layers
                .get(&cell.garment_id)
                .copied()
                .unwrap_or(0);
            if v.cloth || layer >= panel.layer {
                continue;
            }
            let (frame, [ex, ey, ez]) = match relative_frames.get(v.bone.as_str()).copied() {
                Some(frame) => frame,
                None => {
                    let relative = Frame::for_bone(pose, &v.bone)?.relative_to(reference);
                    let data = (relative, half_extents(relative.edges, voxel_m));
                    relative_frames.insert(v.bone.as_str(), data);
                    data
                }
            };
            let [x, y, z] = frame.transform(v.center(voxel_m));
            let first_x = min_x.max(((x - ex) / voxel_m + EPSILON).floor() as i32);
            let last_x = max_x.min(((x + ex) / voxel_m - EPSILON).ceil() as i32 - 1);
            let first_y = min_y.max(((y - ey) / voxel_m + EPSILON).floor() as i32);
            let last_y = max_y.min(((y + ey) / voxel_m - EPSILON).ceil() as i32 - 1);
            let rear = z - ez;
            for yi in first_y..=last_y {
                for xi in first_x..=last_x {
                    envelope
                        .entry([xi, yi])
                        .and_modify(|value| *value = value.min(rear))
                        .or_insert(rear);
                }
            }
        }
        let mut drape = HeroPosedDrape {
            panel: panel.clone(),
            travel_m: 0.0,
            required_travel_m: 0.0,
            drive_travel_m,
            measured_min_clearance_m: None,
            clearance_passed: true,
            guarded_cells: 0,
        };
        let mut constraints = Vec::new();
        for cell in cloth {
            let top = (f64::from(cell.y) + cell.dy + 1.0) * voxel_m;
            let taper = drape.taper(top);
            let mut rear = envelope
                .get(&[cell.x, cell.y])
                .copied()
                .unwrap_or(f64::INFINITY);
            if cell.dy > 0.0 {
                rear = rear.min(
                    envelope
                        .get(&[cell.x, cell.y + 1])
                        .copied()
                        .unwrap_or(f64::INFINITY),
                );
            }
            if !rear.is_finite() {
                continue;
            }
            let clearance = rear - f64::from(cell.z + 1) * voxel_m;
            let deficit = panel.min_clearance_m - clearance;
            if deficit > EPSILON && taper > EPSILON {
                drape.required_travel_m = drape.required_travel_m.max(deficit / taper);
            }
            constraints.push((taper, clearance));
        }
        drape.travel_m = drape.required_travel_m.max(drive_travel_m).min(0.20);
        drape.guarded_cells = constraints.len();
        drape.measured_min_clearance_m = constraints
            .into_iter()
            .map(|(taper, clearance)| clearance + taper * drape.travel_m)
            .reduce(f64::min);
        drape.clearance_passed = drape
            .measured_min_clearance_m
            .is_none_or(|min| min >= panel.min_clearance_m - EPSILON);
        result.insert(panel.garment_id.clone(), drape);
    }
    Ok(result)
}

struct PoseShape {
    frame: Frame,
    edges: [Point; 3],
    faces: [Point; 3],
    extents: Point,
}

impl PoseShape {
    fn new(frame: Frame, slope: f64, voxel_m: f64) -> Self {
        let [a, mut b, c] = frame.edges;
        for axis in 0..3 {
            b[axis] += slope * c[axis];
        }
        let edges = [a, b, c];
        Self {
            frame,
            edges,
            faces: [cross(b, c), cross(c, a), cross(a, b)],
            extents: half_extents(edges, voxel_m),
        }
    }
}

#[derive(Clone, Copy)]
struct PoseCell {
    index: usize,
    shape: usize,
    center: Point,
}

fn separating_axes(a: &PoseShape, b: &PoseShape, voxel_m: f64) -> Vec<(Point, f64)> {
    let faces = a.faces.into_iter().chain(b.faces);
    let edges = a
        .edges
        .into_iter()
        .flat_map(|left| b.edges.map(|right| cross(left, right)));
    let mut tests: Vec<(Point, f64)> = Vec::with_capacity(15);
    for axis in faces.chain(edges) {
        let length = dot(axis, axis).sqrt();
        if length < EPSILON {
            continue;
        }
        let normal = axis.map(|component| component / length);
        if tests
            .iter()
            .any(|&(existing, _)| dot(existing, normal).abs() > 1.0 - EPSILON)
        {
            continue;
        }
        let span: f64 = a
            .edges
            .into_iter()
            .chain(b.edges)
            .map(|edge| dot(normal, edge).abs())
            .sum();
        tests.push((normal, span * voxel_m / 2.0));
    }
    tests
}

fn intersection_depth(
    a: PoseCell,
    b: PoseCell,
    shapes: &[PoseShape],
    memo: &mut HashMap<(usize, usize), Vec<(Point, f64)>>,
    voxel_m: f64,
) -> f64 {
    let delta = subtract(a.center, b.center);
    let shape_a = &shapes[a.shape];
    let shape_b = &shapes[b.shape];
    if (0..3)
        .any(|axis| delta[axis].abs() >= shape_a.extents[axis] + shape_b.extents[axis] - EPSILON)
    {
        return 0.0;
    }
    let pair = (a.shape.min(b.shape), a.shape.max(b.shape));
    let axes = memo
        .entry(pair)
        .or_insert_with(|| separating_axes(shape_a, shape_b, voxel_m));
    let mut depth = f64::INFINITY;
    for &(normal, radius) in axes.iter() {
        let overlap = radius - dot(delta, normal).abs();
        if overlap <= EPSILON {
            return 0.0;
        }
        depth = depth.min(overlap);
    }
    depth
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeroPoseAudit {
    pub passed: bool,
    pub body_intersections: usize,
    pub visible_body_intersections: usize,
    pub interior_body_intersections: usize,
    pub layer_intersections: usize,
    pub cloth_intersections: usize,
    pub max_penetration_m: f64,
    pub max_visible_penetration_m: f64,
    pub tolerance_m: f64,
    pub cloth_clearance_m: Option<f64>,
    pub drape: BTreeMap<String, HeroPosedDrape>,
}

impl HeroPoseAudit {
    pub fn matches(&self, reference: &Self) -> bool {
        let close = |a: f64, b: f64| (a - b).abs() <= 1e-8;
        let optional_close = |a, b| match (a, b) {
            (Some(a), Some(b)) => close(a, b),
            (None, None) => true,
            _ => false,
        };
        self.passed == reference.passed
            && self.body_intersections == reference.body_intersections
            && self.visible_body_intersections == reference.visible_body_intersections
            && self.interior_body_intersections == reference.interior_body_intersections
            && self.layer_intersections == reference.layer_intersections
            && self.cloth_intersections == reference.cloth_intersections
            && close(self.max_penetration_m, reference.max_penetration_m)
            && close(
                self.max_visible_penetration_m,
                reference.max_visible_penetration_m,
            )
            && close(self.tolerance_m, reference.tolerance_m)
            && optional_close(self.cloth_clearance_m, reference.cloth_clearance_m)
            && self.drape.len() == reference.drape.len()
            && self.drape.iter().all(|(id, a)| {
                reference.drape.get(id).is_some_and(|b| {
                    a.panel.bone == b.panel.bone
                        && close(a.panel.pin_ym, b.panel.pin_ym)
                        && close(a.panel.hem_ym, b.panel.hem_ym)
                        && close(a.panel.min_clearance_m, b.panel.min_clearance_m)
                        && close(a.travel_m, b.travel_m)
                        && close(a.required_travel_m, b.required_travel_m)
                        && close(a.drive_travel_m, b.drive_travel_m)
                        && optional_close(a.measured_min_clearance_m, b.measured_min_clearance_m)
                        && a.clearance_passed == b.clearance_passed
                        && a.guarded_cells == b.guarded_cells
                })
            })
    }
}

/// Use the same separating-axis test for rigid segments and sheared cloth.
pub fn audit_hero_pose(
    fitted: &HeroFitResult,
    pose: &HeroPose,
    voxel_m: f64,
) -> Result<HeroPoseAudit, HeroFitError> {
    let drape = solve_hero_drape(fitted, pose, voxel_m)?;
    let mut report = HeroPoseAudit {
        cloth_clearance_m: drape
            .values()
            .filter_map(|panel| panel.measured_min_clearance_m)
            .reduce(f64::min),
        tolerance_m: 0.003,
        drape,
        ..HeroPoseAudit::default()
    };
    let body_surface: HashSet<_> = fitted
        .voxels
        .iter()
        .filter(|cell| cell.garment_id.is_empty())
        .map(|cell| (cell.voxel.x, cell.voxel.y_micros(), cell.voxel.z))
        .collect();
    let bucket = |position: f64| (position / (2.0 * voxel_m)).floor() as i64;
    let mut grid: HashMap<[i64; 3], Vec<PoseCell>> = HashMap::new();
    let mut shape_keys = HashMap::new();
    let mut shapes = Vec::new();
    let mut memo = HashMap::new();
    let mut max_extents = [0.0_f64; 3];
    for (index, fitted_cell) in fitted.voxels.iter().enumerate() {
        let v = &fitted_cell.voxel;
        let panel = v
            .cloth
            .then(|| report.drape.get(&fitted_cell.garment_id))
            .flatten();
        let key = (
            v.bone.as_str(),
            panel.map(|panel| panel.panel.garment_id.as_str()),
        );
        let shape_id = match shape_keys.get(&key) {
            Some(&id) => id,
            None => {
                let frame = Frame::for_bone(pose, &v.bone)?;
                let slope = panel.map_or(0.0, |d| d.travel_m / (d.panel.pin_ym - d.panel.hem_ym));
                let shape = PoseShape::new(frame, slope, voxel_m);
                for (extent, new) in max_extents.iter_mut().zip(shape.extents) {
                    *extent = (*extent).max(new);
                }
                let id = shapes.len();
                shape_keys.insert(key, id);
                shapes.push(shape);
                id
            }
        };
        let shape = &shapes[shape_id];
        let mut local_center = v.center(voxel_m);
        local_center[2] -= panel.map_or(0.0, |drape| drape.rearward_offset(local_center[1]));
        let center = shape.frame.transform(local_center);
        let cell = PoseCell {
            index,
            shape: shape_id,
            center,
        };
        if !fitted_cell.garment_id.is_empty() {
            let radius: Point = std::array::from_fn(|axis| max_extents[axis] + shape.extents[axis]);
            let [x0, y0, z0] = std::array::from_fn(|axis| bucket(center[axis] - radius[axis]));
            let [x1, y1, z1] = std::array::from_fn(|axis| bucket(center[axis] + radius[axis]));
            for x in x0..=x1 {
                for y in y0..=y1 {
                    for z in z0..=z1 {
                        let Some(bucket) = grid.get(&[x, y, z]) else {
                            continue;
                        };
                        for &other in bucket {
                            let target = &fitted.voxels[other.index];
                            if other.shape == cell.shape
                                || target.garment_id == fitted_cell.garment_id
                            {
                                continue;
                            }
                            let depth =
                                intersection_depth(cell, other, &shapes, &mut memo, voxel_m);
                            if depth == 0.0 {
                                continue;
                            }
                            report.max_penetration_m = report.max_penetration_m.max(depth);
                            let body = target.garment_id.is_empty();
                            let t = &target.voxel;
                            let visible = !body
                                || DIRECTIONS.iter().any(|&[dx, dy, dz]| {
                                    !body_surface.contains(&(
                                        t.x + dx,
                                        t.y_micros() + i64::from(dy) * MICROS,
                                        t.z + dz,
                                    ))
                                });
                            if visible {
                                report.max_visible_penetration_m =
                                    report.max_visible_penetration_m.max(depth);
                            }
                            if depth <= report.tolerance_m + EPSILON {
                                continue;
                            }
                            if body {
                                report.body_intersections += 1;
                                if visible {
                                    report.visible_body_intersections += 1;
                                } else {
                                    report.interior_body_intersections += 1;
                                }
                            } else {
                                report.layer_intersections += 1;
                            }
                            if v.cloth || t.cloth {
                                report.cloth_intersections += 1;
                            }
                        }
                    }
                }
            }
        }
        grid.entry(center.map(bucket)).or_default().push(cell);
    }
    report.passed = report.body_intersections == 0
        && report.layer_intersections == 0
        && report.drape.values().all(|panel| panel.clearance_passed);
    Ok(report)
}
