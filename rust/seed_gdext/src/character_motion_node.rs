//! Authoritative GDExtension `Node` bridge (`SeedCharacterMotionNode`) and shared
//! VarDictionary/PackedFloat32Array conversion helpers for Motion Runtime v2 and
//! Modular Character Identity / 2PC Equipment Transactions v2 (`WP-AC21`).
//!
//! Architecture:
//! - Holds a shared `Rc<RefCell<SeedSubsystemHub>>` bound to `SeedSubsystemHubNode`
//!   (single authoritative Rust state; zero split-brain ledgers).
//! - High-frequency per-frame bone pose sampling uses `PackedFloat32Array`
//!   (`[px, py, pz, qx, qy, qz, qw]` per bone in canonical `bone_names` order).
//! - `VarDictionary` is used strictly for configs, diagnostics, errors, and
//!   low-frequency transactions (`resolve_motion_v2`, `prepare/commit/abort_equipment_v2`,
//!   `get/update_character_appearance`).
//! - Zero `.unwrap()`, `.expect()`, or `unsafe` anywhere in this module.

use godot::builtin::VariantType;
use godot::prelude::*;
use seed_core::action_timeline::ActionPhase;
use seed_core::character_v2::loadout::{InventoryItemRecord, LoadoutOp};
use seed_core::character_v2::transactions::{AppearanceEditOp, AppearancePatch};
use seed_core::character_v2::{AppearanceRecipeV2, GarmentDescriptorV2, HostSlot};
use seed_core::motion_v2::{
    ActionTimelineView, DominantHand, EquipmentView, MotionRequestV2, RigTopologyId,
    SupportAnchorTarget, SupportContext, SurfaceSupportKind, WeaponGripMode,
};
use seed_core::seed_subsystem_bridge::{SeedSubsystemHub, SubsystemBridgeError};
use seed_core::serde_json::{self, Map, Value};
use std::cell::RefCell;
use std::rc::Rc;

use crate::subsystem_hub_node::SeedSubsystemHubNode;

// =============================================================================
// Safe Godot Variant <-> serde_json::Value Conversion Helpers
// =============================================================================

pub(crate) fn variant_to_json(v: &Variant) -> Value {
    match v.get_type() {
        VariantType::NIL => Value::Null,
        VariantType::BOOL => Value::Bool(v.try_to::<bool>().unwrap_or(false)),
        VariantType::INT => Value::from(v.try_to::<i64>().unwrap_or(0)),
        VariantType::FLOAT => {
            let f = v.try_to::<f64>().unwrap_or(0.0);
            serde_json::Number::from_f64(f)
                .map(Value::Number)
                .unwrap_or(Value::Null)
        }
        VariantType::STRING => Value::String(
            v.try_to::<GString>()
                .map(|s| s.to_string())
                .unwrap_or_default(),
        ),
        VariantType::STRING_NAME => Value::String(
            v.try_to::<StringName>()
                .map(|s| s.to_string())
                .unwrap_or_default(),
        ),
        VariantType::VECTOR3 => {
            let vec = v.try_to::<Vector3>().unwrap_or(Vector3::ZERO);
            Value::Array(vec![
                serde_json::Number::from_f64(f64::from(vec.x))
                    .map(Value::Number)
                    .unwrap_or_else(|| Value::from(0.0)),
                serde_json::Number::from_f64(f64::from(vec.y))
                    .map(Value::Number)
                    .unwrap_or_else(|| Value::from(0.0)),
                serde_json::Number::from_f64(f64::from(vec.z))
                    .map(Value::Number)
                    .unwrap_or_else(|| Value::from(0.0)),
            ])
        }
        VariantType::VECTOR2 => {
            let vec = v.try_to::<Vector2>().unwrap_or(Vector2::ZERO);
            Value::Array(vec![
                serde_json::Number::from_f64(f64::from(vec.x))
                    .map(Value::Number)
                    .unwrap_or_else(|| Value::from(0.0)),
                serde_json::Number::from_f64(f64::from(vec.y))
                    .map(Value::Number)
                    .unwrap_or_else(|| Value::from(0.0)),
            ])
        }
        VariantType::PACKED_STRING_ARRAY => {
            let mut arr = Vec::new();
            if let Ok(packed) = v.try_to::<PackedStringArray>() {
                for s in packed.as_slice() {
                    arr.push(Value::String(s.to_string()));
                }
            }
            Value::Array(arr)
        }
        VariantType::PACKED_FLOAT32_ARRAY => {
            let mut arr = Vec::new();
            if let Ok(packed) = v.try_to::<PackedFloat32Array>() {
                for &f in packed.as_slice() {
                    arr.push(
                        serde_json::Number::from_f64(f64::from(f))
                            .map(Value::Number)
                            .unwrap_or_else(|| Value::from(0.0)),
                    );
                }
            }
            Value::Array(arr)
        }
        VariantType::PACKED_INT32_ARRAY => {
            let mut arr = Vec::new();
            if let Ok(packed) = v.try_to::<PackedInt32Array>() {
                for &i in packed.as_slice() {
                    arr.push(Value::from(i));
                }
            }
            Value::Array(arr)
        }
        VariantType::PACKED_INT64_ARRAY => {
            let mut arr = Vec::new();
            if let Ok(packed) = v.try_to::<PackedInt64Array>() {
                for &i in packed.as_slice() {
                    arr.push(Value::from(i));
                }
            }
            Value::Array(arr)
        }
        VariantType::ARRAY => {
            let mut arr = Vec::new();
            if let Ok(garr) = v.try_to::<Array<Variant>>() {
                for elem in garr.iter_shared() {
                    arr.push(variant_to_json(&elem));
                }
            }
            Value::Array(arr)
        }
        VariantType::DICTIONARY => {
            if let Ok(dict) = v.try_to::<VarDictionary>() {
                dict_to_json(&dict)
            } else {
                Value::Object(Map::new())
            }
        }
        _ => Value::String(v.stringify().to_string()),
    }
}

pub(crate) fn dict_to_json(dict: &VarDictionary) -> Value {
    let mut map = Map::new();
    for (k, v) in dict.iter_shared() {
        let key = k
            .try_to::<GString>()
            .map(|s| s.to_string())
            .unwrap_or_else(|_| k.stringify().to_string());
        map.insert(key, variant_to_json(&v));
    }
    Value::Object(map)
}

pub(crate) fn json_to_variant(val: &Value) -> Variant {
    match val {
        Value::Null => Variant::nil(),
        Value::Bool(b) => b.to_variant(),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                i.to_variant()
            } else if let Some(u) = n.as_u64() {
                (u as i64).to_variant()
            } else if let Some(f) = n.as_f64() {
                f.to_variant()
            } else {
                0_i64.to_variant()
            }
        }
        Value::String(s) => GString::from(s.as_str()).to_variant(),
        Value::Array(items) => {
            let mut arr = Array::<Variant>::new();
            for item in items {
                arr.push(&json_to_variant(item));
            }
            arr.to_variant()
        }
        Value::Object(map) => {
            let mut dict = VarDictionary::new();
            for (k, v) in map {
                dict.set(k.as_str(), &json_to_variant(v));
            }
            dict.to_variant()
        }
    }
}

pub(crate) fn strings_to_packed(items: &[String]) -> PackedStringArray {
    let mut arr = PackedStringArray::new();
    for s in items {
        arr.push(&GString::from(s.as_str()));
    }
    arr
}

pub(crate) fn bridge_err_dict(err: &SubsystemBridgeError) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("ok", false);
    d.set("code", err.error_code());
    d.set("error", err.to_string());
    if let Some(fb) = err.approved_fallback() {
        d.set("approved_fallback", fb);
    }
    d
}

pub(crate) fn simple_err_dict(code: &str, message: &str) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("ok", false);
    d.set("code", code);
    d.set("error", message);
    d
}

// =============================================================================
// Flexible Request Parsers (Accepts snake_case, camelCase, and raw JSON string)
// =============================================================================

fn get_field<'a>(obj: &'a Map<String, Value>, a: &str, b: &str) -> Option<&'a Value> {
    obj.get(a).or_else(|| obj.get(b))
}

fn get_str_field(obj: &Map<String, Value>, a: &str, b: &str) -> Option<String> {
    get_field(obj, a, b)
        .and_then(Value::as_str)
        .map(String::from)
}

fn get_u64_field(obj: &Map<String, Value>, a: &str, b: &str) -> Option<u64> {
    get_field(obj, a, b).and_then(|v| {
        v.as_u64()
            .or_else(|| v.as_i64().and_then(|i| (i >= 0).then_some(i as u64)))
            .or_else(|| v.as_f64().and_then(|f| (f >= 0.0 && f.is_finite()).then_some(f as u64)))
    })
}

fn get_i64_field(obj: &Map<String, Value>, a: &str, b: &str) -> Option<i64> {
    get_field(obj, a, b).and_then(|v| {
        v.as_i64()
            .or_else(|| v.as_u64().map(|u| u as i64))
            .or_else(|| v.as_f64().and_then(|f| f.is_finite().then_some(f as i64)))
    })
}

fn get_f32_field(obj: &Map<String, Value>, a: &str, b: &str) -> Option<f32> {
    get_field(obj, a, b)
        .and_then(Value::as_f64)
        .map(|f| f as f32)
}

fn get_bool_field(obj: &Map<String, Value>, a: &str, b: &str) -> Option<bool> {
    get_field(obj, a, b).and_then(Value::as_bool)
}

fn parse_vec3_value(val: &Value) -> Option<[f32; 3]> {
    let arr = val.as_array()?;
    if arr.len() != 3 {
        return None;
    }
    Some([
        arr.first()?.as_f64()? as f32,
        arr.get(1)?.as_f64()? as f32,
        arr.get(2)?.as_f64()? as f32,
    ])
}

fn parse_topology_str(raw: &str) -> Option<RigTopologyId> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "avian" => Some(RigTopologyId::Avian),
        "equine" => Some(RigTopologyId::Equine),
        "ruminant" => Some(RigTopologyId::Ruminant),
        "canid_felid" | "canid" | "felid" => Some(RigTopologyId::CanidFelid),
        "swine_bear" | "swine" | "bear" => Some(RigTopologyId::SwineBear),
        "humanoid" | "biped" => Some(RigTopologyId::Humanoid),
        "serpentine" => Some(RigTopologyId::Serpentine),
        "aquatic" => Some(RigTopologyId::Aquatic),
        "arachnid" => Some(RigTopologyId::Arachnid),
        "winged_drake" => Some(RigTopologyId::WingedDrake),
        "slime_amorphous" | "slime" => Some(RigTopologyId::SlimeAmorphous),
        _ => None,
    }
}

fn parse_surface_str(raw: &str) -> Option<SurfaceSupportKind> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "land" | "ground" | "terrain" => Some(SurfaceSupportKind::Land),
        "water" => Some(SurfaceSupportKind::Water),
        "air" => Some(SurfaceSupportKind::Air),
        "wall" => Some(SurfaceSupportKind::Wall),
        "perch" => Some(SurfaceSupportKind::Perch),
        "seat" | "chair" | "bench" => Some(SurfaceSupportKind::Seat),
        "bed" | "bedding" => Some(SurfaceSupportKind::Bed),
        "none" => Some(SurfaceSupportKind::None),
        _ => None,
    }
}

fn parse_grip_str(raw: &str) -> Option<WeaponGripMode> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "unarmed" | "none" => Some(WeaponGripMode::Unarmed),
        "one_hand" | "onehand" | "1h" => Some(WeaponGripMode::OneHand),
        "two_hand" | "twohand" | "2h" => Some(WeaponGripMode::TwoHand),
        "dual" | "dual_wield" => Some(WeaponGripMode::Dual),
        "bow" => Some(WeaponGripMode::Bow),
        _ => None,
    }
}

fn parse_action_phase_str(raw: &str) -> Option<ActionPhase> {
    match raw.trim().to_ascii_uppercase().as_str() {
        "WINDUP" => Some(ActionPhase::Windup),
        "ACTIVE" => Some(ActionPhase::Active),
        "RECOVERY" => Some(ActionPhase::Recovery),
        "DONE" => Some(ActionPhase::Done),
        "CANCELLED" | "CANCELED" => Some(ActionPhase::Cancelled),
        _ => None,
    }
}

fn parse_host_slot_str(raw: &str) -> Option<HostSlot> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "upper_outfit" | "torso" | "chest" => Some(HostSlot::UpperOutfit),
        "lower_outfit" | "legs" | "lower" => Some(HostSlot::LowerOutfit),
        "cloak_backpiece" | "cloak" | "cape" => Some(HostSlot::CloakBackpiece),
        "headwear_hat" | "head" | "hat" | "helmet" => Some(HostSlot::HeadwearHat),
        "waist_ornament" | "waist" | "belt" => Some(HostSlot::WaistOrnament),
        "face_accessory" | "face" | "mask" => Some(HostSlot::FaceAccessory),
        "footwear_shoes" | "feet" | "boots" | "shoes" => Some(HostSlot::FootwearShoes),
        "gloves" | "hands" => Some(HostSlot::Gloves),
        "hair" => Some(HostSlot::Hair),
        _ => None,
    }
}

pub(crate) fn parse_motion_request(
    dict: &VarDictionary,
) -> Result<MotionRequestV2, SubsystemBridgeError> {
    let root = dict_to_json(dict);
    let Value::Object(obj) = root else {
        return Err(SubsystemBridgeError::MotionRejected {
            code: "invalid_request".to_string(),
            message: "motion request must be a Dictionary".to_string(),
            approved_fallback: None,
        });
    };

    if let Some(raw_json) = obj.get("json").and_then(Value::as_str) {
        if !raw_json.trim().is_empty() {
            return serde_json::from_str::<MotionRequestV2>(raw_json).map_err(|e| {
                SubsystemBridgeError::MotionRejected {
                    code: "invalid_request_json".to_string(),
                    message: format!("failed to parse motion request json: {e}"),
                    approved_fallback: None,
                }
            });
        }
    }

    let actor_id = get_str_field(&obj, "actor_id", "actorId")
        .unwrap_or_else(|| "player_hero".to_string());
    let profile_id = get_str_field(&obj, "profile_id", "profileId")
        .or_else(|| get_str_field(&obj, "rig_id", "rigId"))
        .unwrap_or_default();
    let rig_id = get_str_field(&obj, "rig_id", "rigId").unwrap_or_else(|| profile_id.clone());
    let topology_raw = get_str_field(&obj, "topology", "rigTopology").unwrap_or_default();
    let topology = parse_topology_str(&topology_raw).ok_or_else(|| {
        SubsystemBridgeError::MotionRejected {
            code: "unknown_topology".to_string(),
            message: format!("unknown topology '{topology_raw}'"),
            approved_fallback: None,
        }
    })?;
    let activity = get_str_field(&obj, "activity", "activityId").unwrap_or_default();
    let sim_ms = get_u64_field(&obj, "sim_ms", "simMs").unwrap_or(0);
    let travel_mm = get_i64_field(&obj, "travel_mm", "travelMm").unwrap_or(0);
    let speed_mm_s = get_i64_field(&obj, "speed_mm_s", "speedMmS").unwrap_or(0) as i32;
    let variant_seed = get_u64_field(&obj, "variant_seed", "variantSeed").unwrap_or(0);

    // Equipment view (nested `equipment` dict or flat fallback keys)
    let mut equipment = EquipmentView::default();
    if let Some(Value::Object(eq)) = obj.get("equipment") {
        equipment.weapon_class = get_str_field(eq, "weapon_class", "weaponClass")
            .or_else(|| get_str_field(eq, "main_hand_class", "mainHandClass"));
        equipment.offhand_class = get_str_field(eq, "offhand_class", "offhandClass")
            .or_else(|| get_str_field(eq, "off_hand_class", "offHandClass"));
        if let Some(g) = get_str_field(eq, "grip", "weaponGrip") {
            if let Some(parsed) = parse_grip_str(&g) {
                equipment.grip = parsed;
            }
        }
        if let Some(dh) = get_str_field(eq, "dominant_hand", "dominantHand") {
            equipment.dominant_hand = if dh.trim().eq_ignore_ascii_case("l") {
                DominantHand::L
            } else {
                DominantHand::R
            };
        }
        if let Some(v) = get_bool_field(eq, "has_shield", "hasShield") {
            equipment.has_shield = v;
        }
        if let Some(v) = get_bool_field(eq, "arm_l_intact", "armLIntact") {
            equipment.arm_l_intact = v;
        }
        if let Some(v) = get_bool_field(eq, "arm_r_intact", "armRIntact") {
            equipment.arm_r_intact = v;
        }
        if let Some(v) = get_bool_field(eq, "can_cast_magic", "canCastMagic") {
            equipment.can_cast_magic = v;
        }
        if let Some(v) = get_bool_field(eq, "silenced", "isSilenced") {
            equipment.silenced = v;
        }
    }

    // Support / environment context
    let mut environment = SupportContext::default();
    if let Some(Value::Object(env)) = obj.get("environment") {
        if let Some(s) = get_str_field(env, "surface", "surfaceKind") {
            if let Some(parsed) = parse_surface_str(&s) {
                environment.surface = parsed;
            }
        }
        if let Some(gy) = get_f32_field(env, "ground_y_m", "groundYM") {
            environment.ground_y_m = gy;
        }
        if let Some(gn_val) = get_field(env, "ground_normal", "groundNormal") {
            if let Some(gn) = parse_vec3_value(gn_val) {
                environment.ground_normal = gn;
            }
        }
        if let Some(wd) = get_f32_field(env, "water_depth_m", "waterDepthM") {
            environment.water_depth_m = wd;
        }
        if let Some(Value::Array(anchors)) =
            get_field(env, "available_anchors", "availableAnchors")
        {
            for a in anchors {
                if let Some(s) = a.as_str() {
                    environment.available_anchors.push(s.to_string());
                }
            }
        }
        if let Some(Value::Array(targets)) = get_field(env, "anchor_targets", "anchorTargets") {
            for t in targets {
                if let Some(tobj) = t.as_object() {
                    let anchor_id = get_str_field(tobj, "anchor_id", "anchorId").unwrap_or_default();
                    let position_m = get_field(tobj, "position_m", "positionM")
                        .and_then(parse_vec3_value)
                        .unwrap_or([0.0, 0.0, 0.0]);
                    let normal = get_field(tobj, "normal", "normal")
                        .and_then(parse_vec3_value)
                        .unwrap_or([0.0, 1.0, 0.0]);
                    let tolerance_m =
                        get_f32_field(tobj, "tolerance_m", "toleranceM").unwrap_or(0.05);
                    if !anchor_id.is_empty() {
                        environment.anchor_targets.push(SupportAnchorTarget {
                            anchor_id,
                            position_m,
                            normal,
                            tolerance_m,
                        });
                    }
                }
            }
        }
        if let Some(al) = get_bool_field(env, "alerted", "isAlerted") {
            environment.alerted = al;
        }
    }

    // Optional ActionTimelineView
    let action = if let Some(Value::Object(act)) = obj.get("action") {
        let phase_str = get_str_field(act, "phase", "actionPhase")
            .unwrap_or_else(|| "ACTIVE".to_string());
        let phase = parse_action_phase_str(&phase_str).ok_or_else(|| {
            SubsystemBridgeError::MotionRejected {
                code: "invalid_action_timeline".to_string(),
                message: format!("unknown action phase '{phase_str}'"),
                approved_fallback: None,
            }
        })?;
        let action_id = get_u64_field(act, "action_id", "actionId").unwrap_or(1);
        let skill_id = get_str_field(act, "skill_id", "skillId")
            .unwrap_or_else(|| format!("skill_{activity}"));
        let start_ms = get_u64_field(act, "start_ms", "startMs").unwrap_or(0);
        let active_at_ms = get_u64_field(act, "active_at_ms", "activeAtMs").unwrap_or(start_ms);
        let recover_at_ms =
            get_u64_field(act, "recover_at_ms", "recoverAtMs").unwrap_or(active_at_ms);
        let end_ms = get_u64_field(act, "end_ms", "endMs").unwrap_or(recover_at_ms);
        let impact_at_ms =
            get_u64_field(act, "impact_at_ms", "impactAtMs").unwrap_or(active_at_ms);
        let elapsed_ms = get_u64_field(act, "elapsed_ms", "elapsedMs")
            .unwrap_or_else(|| sim_ms.saturating_sub(start_ms));
        let is_projectile = get_bool_field(act, "is_projectile", "isProjectile").unwrap_or(false);
        let cancelled = get_bool_field(act, "cancelled", "isCancelled")
            .unwrap_or(phase == ActionPhase::Cancelled);
        Some(ActionTimelineView {
            action_id,
            skill_id,
            phase,
            start_ms,
            active_at_ms,
            recover_at_ms,
            end_ms,
            impact_at_ms,
            elapsed_ms,
            is_projectile,
            cancelled,
        })
    } else {
        None
    };

    Ok(MotionRequestV2 {
        actor_id,
        rig_id,
        profile_id,
        topology,
        activity,
        sim_ms,
        travel_mm,
        speed_mm_s,
        equipment,
        environment,
        action,
        variant_seed,
    })
}

fn normalize_loadout_op_json(obj: &Map<String, Value>) -> Map<String, Value> {
    let mut out = Map::new();
    for (k, v) in obj {
        let mapped_key = match k.as_str() {
            "itemInstanceId" => "item_instance_id",
            "targetHostSlot" => "target_host_slot",
            "targetMountSlots" => "target_mount_slots",
            "allowReplace" => "allow_replace",
            "dyeOverride" => "dye_override",
            "mountSlot" => "mount_slot",
            "dyeChannels" => "dye_channels",
            "overrideSpec" => "override_spec",
            other => other,
        };
        out.insert(mapped_key.to_string(), v.clone());
    }
    out
}

pub(crate) fn parse_loadout_op(dict: &VarDictionary) -> Result<LoadoutOp, SubsystemBridgeError> {
    let root = dict_to_json(dict);
    let Value::Object(obj) = root else {
        return Err(SubsystemBridgeError::CharacterTxRejected {
            code: "invalid_loadout_op".to_string(),
            message: "equipment op must be a Dictionary".to_string(),
        });
    };

    if let Some(raw_json) = obj.get("json").and_then(Value::as_str) {
        if !raw_json.trim().is_empty() {
            return serde_json::from_str::<LoadoutOp>(raw_json).map_err(|e| {
                SubsystemBridgeError::CharacterTxRejected {
                    code: "invalid_loadout_op".to_string(),
                    message: format!("failed to parse loadout op json: {e}"),
                }
            });
        }
    }

    let normalized = normalize_loadout_op_json(&obj);
    serde_json::from_value::<LoadoutOp>(Value::Object(normalized)).map_err(|e| {
        SubsystemBridgeError::CharacterTxRejected {
            code: "invalid_loadout_op".to_string(),
            message: format!("invalid equipment operation payload: {e}"),
        }
    })
}

fn snake_to_camel_appearance_key(k: &str) -> &str {
    match k {
        "face_preset_id" => "facePresetId",
        "face_style" => "faceStyle",
        "eye_shape_id" => "eyeShapeId",
        "nose_style_id" => "noseStyleId",
        "mouth_style_id" => "mouthStyleId",
        "hairstyle_id" => "hairstyleId",
        "eyebrow_id" => "eyebrowId",
        "beard_id" => "beardId",
        "face_accessory_id" => "faceAccessoryId",
        "ear_horn_attachment_id" => "earHornAttachmentId",
        "body_profile" => "bodyProfile",
        "reference_stature_m" => "referenceStatureM",
        "skin_tone_hex" => "skinToneHex",
        "hair_color_hex" => "hairColorHex",
        "eye_iris_hex" => "eyeIrisHex",
        "eye_pupil_style" => "eyePupilStyle",
        "eyebrow_color_hex" => "eyebrowColorHex",
        "beard_color_hex" => "beardColorHex",
        "tattoo_scar_id" => "tattooScarId",
        "species_attachments" => "speciesAttachments",
        "palette_ids" => "paletteIds",
        "palette_channels" => "paletteChannels",
        other => other,
    }
}

fn normalize_patch_object(src: &Map<String, Value>) -> Map<String, Value> {
    let mut out = Map::new();
    for (k, v) in src {
        if matches!(
            k.as_str(),
            "op" | "expected_revision" | "expectedRevision" | "json"
        ) {
            continue;
        }
        let camel = snake_to_camel_appearance_key(k);
        if camel == "bodyProfile" {
            if let Value::Object(bp) = v {
                let mut bp_out = Map::new();
                for (bk, bv) in bp {
                    let bcamel = match bk.as_str() {
                        "profile_id" => "profileId",
                        "height_permille" => "heightPermille",
                        "shoulder_permille" => "shoulderPermille",
                        "waist_permille" => "waistPermille",
                        "hip_permille" => "hipPermille",
                        "muscle_permille" => "musclePermille",
                        other => other,
                    };
                    bp_out.insert(bcamel.to_string(), bv.clone());
                }
                out.insert(camel.to_string(), Value::Object(bp_out));
                continue;
            }
        }
        out.insert(camel.to_string(), v.clone());
    }
    out
}

pub(crate) fn parse_appearance_edit(
    dict: &VarDictionary,
) -> Result<(Option<u64>, AppearanceEditOp), SubsystemBridgeError> {
    let root = dict_to_json(dict);
    let Value::Object(obj) = root else {
        return Err(SubsystemBridgeError::CharacterTxRejected {
            code: "invalid_appearance_edit".to_string(),
            message: "appearance edit must be a Dictionary".to_string(),
        });
    };

    let expected_revision = get_i64_field(&obj, "expected_revision", "expectedRevision")
        .and_then(|v| (v >= 0).then_some(v as u64));

    if let Some(raw_json) = obj.get("json").and_then(Value::as_str) {
        if !raw_json.trim().is_empty() {
            let op = serde_json::from_str::<AppearanceEditOp>(raw_json).map_err(|e| {
                SubsystemBridgeError::CharacterTxRejected {
                    code: "invalid_appearance_edit".to_string(),
                    message: format!("failed to parse appearance edit json: {e}"),
                }
            })?;
            return Ok((expected_revision, op));
        }
    }

    let op_kind = obj
        .get("op")
        .and_then(Value::as_str)
        .map(|s| s.trim().to_ascii_lowercase());

    match op_kind.as_deref() {
        Some("replace_recipe") => {
            if let Some(rec_val) = obj.get("recipe") {
                let rec = serde_json::from_value::<AppearanceRecipeV2>(rec_val.clone()).map_err(
                    |e| SubsystemBridgeError::CharacterTxRejected {
                        code: "invalid_appearance_edit".to_string(),
                        message: format!("invalid replace_recipe payload: {e}"),
                    },
                )?;
                return Ok((expected_revision, AppearanceEditOp::ReplaceRecipe(rec)));
            }
            let op = serde_json::from_value::<AppearanceEditOp>(Value::Object(obj)).map_err(
                |e| SubsystemBridgeError::CharacterTxRejected {
                    code: "invalid_appearance_edit".to_string(),
                    message: format!("invalid replace_recipe payload: {e}"),
                },
            )?;
            Ok((expected_revision, op))
        }
        Some("apply_draft") => {
            let op = serde_json::from_value::<AppearanceEditOp>(Value::Object(obj)).map_err(
                |e| SubsystemBridgeError::CharacterTxRejected {
                    code: "invalid_appearance_edit".to_string(),
                    message: format!("invalid apply_draft payload: {e}"),
                },
            )?;
            Ok((expected_revision, op))
        }
        Some("patch") | None => {
            let patch_src = obj
                .get("patch")
                .and_then(Value::as_object)
                .unwrap_or(&obj);
            let normalized = normalize_patch_object(patch_src);
            if normalized.is_empty() {
                return Err(SubsystemBridgeError::CharacterTxRejected {
                    code: "empty_appearance_patch".to_string(),
                    message: "appearance patch must specify at least one attribute".to_string(),
                });
            }
            let patch = serde_json::from_value::<AppearancePatch>(Value::Object(normalized))
                .map_err(|e| SubsystemBridgeError::CharacterTxRejected {
                    code: "invalid_appearance_edit".to_string(),
                    message: format!("invalid appearance patch fields: {e}"),
                })?;
            Ok((expected_revision, AppearanceEditOp::Patch(patch)))
        }
        Some(other) => Err(SubsystemBridgeError::CharacterTxRejected {
            code: "invalid_appearance_edit".to_string(),
            message: format!("unsupported appearance edit op '{other}'"),
        }),
    }
}

// =============================================================================
// Shared Authoritative Dispatch Functions (Used by BOTH HubNode & MotionNode)
// =============================================================================

pub(crate) fn exec_resolve_motion_v2(
    hub: &SeedSubsystemHub,
    request: &VarDictionary,
) -> VarDictionary {
    let parsed = match parse_motion_request(request) {
        Ok(r) => r,
        Err(e) => return bridge_err_dict(&e),
    };
    match hub.resolve_motion_v2(&parsed, None) {
        Ok(res) => {
            let json_val = serde_json::to_value(&res).unwrap_or(Value::Null);
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("rig_id", res.rig_id.as_str());
            d.set("resolved_activity_id", res.resolved_activity_id.as_str());
            d.set("topology", res.topology.as_str());
            d.set(
                "category",
                serde_json::to_value(res.category)
                    .ok()
                    .and_then(|v| v.as_str().map(String::from))
                    .unwrap_or_default(),
            );
            d.set("primary_layer_id", res.primary_layer_id.as_str());
            d.set(
                "suppressed_layers",
                &strings_to_packed(&res.suppressed_layers),
            );
            d.set("required_anchors", &strings_to_packed(&res.required_anchors));
            d.set("bone_names", &strings_to_packed(&res.bone_names));
            d.set("bone_count", res.bone_names.len() as i64);
            if let Some(ref cid) = res.combat_set_id {
                d.set("combat_set_id", cid.as_str());
            }
            if let Some(ref pid) = res.posture_profile_id {
                d.set("posture_profile_id", pid.as_str());
            }
            if let Some(ref gid) = res.gait_profile_id {
                d.set("gait_profile_id", gid.as_str());
            }
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_sample_motion_v2(
    hub: &SeedSubsystemHub,
    request: &VarDictionary,
) -> VarDictionary {
    let parsed = match parse_motion_request(request) {
        Ok(r) => r,
        Err(e) => return bridge_err_dict(&e),
    };
    match hub.sample_motion_v2(&parsed, None) {
        Ok(sample) => {
            let json_val = serde_json::to_value(&sample).unwrap_or(Value::Null);
            let res_val = serde_json::to_value(&sample.resolution).unwrap_or(Value::Null);
            let frame_val = serde_json::to_value(&sample.frame).unwrap_or(Value::Null);
            let rd = sample.frame.root_delta_m;
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set(
                "resolved_activity_id",
                sample.resolution.resolved_activity_id.as_str(),
            );
            d.set(
                "primary_layer_id",
                sample.resolution.primary_layer_id.as_str(),
            );
            d.set("topology", sample.resolution.topology.as_str());
            d.set("bone_names", &strings_to_packed(&sample.frame.bone_names));
            d.set("bone_count", sample.frame.bone_names.len() as i64);
            d.set(
                "packed_poses_7f",
                &PackedFloat32Array::from(sample.packed_poses_7f.as_slice()),
            );
            d.set("root_delta_m", Vector3::new(rd[0], rd[1], rd[2]));
            d.set("resolution", &json_to_variant(&res_val));
            d.set("frame", &json_to_variant(&frame_val));
            d.set(
                "extra_diagnostics",
                &json_to_variant(&sample.extra_diagnostics),
            );
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_sample_motion_v2_packed(
    hub: &SeedSubsystemHub,
    request: &VarDictionary,
    last_bone_names: &mut Vec<String>,
    last_error: &mut String,
) -> PackedFloat32Array {
    let parsed = match parse_motion_request(request) {
        Ok(r) => r,
        Err(e) => {
            last_bone_names.clear();
            *last_error = format!("{}: {}", e.error_code(), e);
            return PackedFloat32Array::new();
        }
    };
    match hub.sample_motion_v2_packed(&parsed, None) {
        Ok((bone_names, packed)) => {
            *last_bone_names = bone_names;
            last_error.clear();
            PackedFloat32Array::from(packed.as_slice())
        }
        Err(e) => {
            last_bone_names.clear();
            *last_error = format!("{}: {}", e.error_code(), e);
            PackedFloat32Array::new()
        }
    }
}

pub(crate) fn exec_prepare_equipment_v2(
    hub: &mut SeedSubsystemHub,
    cmd_id: &str,
    actor_id: &str,
    expected_revision: i64,
    op_dict: &VarDictionary,
) -> VarDictionary {
    let op = match parse_loadout_op(op_dict) {
        Ok(o) => o,
        Err(e) => return bridge_err_dict(&e),
    };
    let expected = (expected_revision >= 0).then_some(expected_revision as u64);
    match hub.prepare_equipment_v2(cmd_id, actor_id, expected, op) {
        Ok(tok) => {
            let json_val = serde_json::to_value(&tok).unwrap_or(Value::Null);
            let prep_val = serde_json::to_value(&tok.prepared_loadout).unwrap_or(Value::Null);
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("tx_id", tok.tx_id.as_str());
            d.set("cmd_id", tok.cmd_id.as_str());
            d.set("actor_id", tok.actor_id.as_str());
            d.set("payload_hash", tok.payload_hash.as_str());
            d.set("expected_revision", tok.expected_revision as i64);
            d.set("target_revision", tok.target_revision as i64);
            d.set("pre_state_digest", tok.pre_state_digest.as_str());
            d.set(
                "state",
                serde_json::to_value(tok.state)
                    .ok()
                    .and_then(|v| v.as_str().map(String::from))
                    .unwrap_or_default(),
            );
            d.set("is_idempotent_replay", tok.is_idempotent_replay);
            d.set("all_fits_passed", tok.prepared_loadout.all_fits_passed);
            d.set(
                "fit_report_count",
                tok.prepared_loadout.fit_reports.len() as i64,
            );
            d.set("prepared_loadout", &json_to_variant(&prep_val));
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_commit_equipment_v2(
    hub: &mut SeedSubsystemHub,
    tx_id: &str,
    actor_id: &str,
) -> VarDictionary {
    match hub.commit_equipment_v2(tx_id, actor_id) {
        Ok(rcpt) => {
            let json_val = serde_json::to_value(&rcpt).unwrap_or(Value::Null);
            let prep_val = serde_json::to_value(&rcpt.prepared_loadout).unwrap_or(Value::Null);
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("tx_id", rcpt.tx_id.as_str());
            d.set("cmd_id", rcpt.cmd_id.as_str());
            d.set("actor_id", rcpt.actor_id.as_str());
            d.set("payload_hash", rcpt.payload_hash.as_str());
            d.set(
                "state",
                serde_json::to_value(rcpt.state)
                    .ok()
                    .and_then(|v| v.as_str().map(String::from))
                    .unwrap_or_default(),
            );
            d.set("previous_revision", rcpt.previous_revision as i64);
            d.set("committed_revision", rcpt.committed_revision as i64);
            d.set(
                "consumed_item_ids",
                &strings_to_packed(&rcpt.consumed_item_ids),
            );
            d.set(
                "returned_item_ids",
                &strings_to_packed(&rcpt.returned_item_ids),
            );
            d.set("post_state_digest", rcpt.post_state_digest.as_str());
            d.set("all_fits_passed", rcpt.prepared_loadout.all_fits_passed);
            d.set("prepared_loadout", &json_to_variant(&prep_val));
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_abort_equipment_v2(
    hub: &mut SeedSubsystemHub,
    tx_id: &str,
    actor_id: &str,
) -> VarDictionary {
    match hub.abort_equipment_v2(tx_id, actor_id) {
        Ok(rcpt) => {
            let json_val = serde_json::to_value(&rcpt).unwrap_or(Value::Null);
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("tx_id", rcpt.tx_id.as_str());
            d.set("cmd_id", rcpt.cmd_id.as_str());
            d.set("actor_id", rcpt.actor_id.as_str());
            d.set(
                "state",
                serde_json::to_value(rcpt.state)
                    .ok()
                    .and_then(|v| v.as_str().map(String::from))
                    .unwrap_or_default(),
            );
            d.set("preserved_revision", rcpt.preserved_revision as i64);
            d.set(
                "preserved_state_digest",
                rcpt.preserved_state_digest.as_str(),
            );
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_get_character_appearance(
    hub: &SeedSubsystemHub,
    actor_id: &str,
) -> VarDictionary {
    match hub.get_character_appearance(actor_id) {
        Ok(view) => {
            let json_val = serde_json::to_value(&view).unwrap_or(Value::Null);
            let recipe_val = serde_json::to_value(&view.recipe).unwrap_or(Value::Null);
            let loadout_val = serde_json::to_value(&view.loadout).unwrap_or(Value::Null);
            let public_val = serde_json::to_value(&view.public_state).unwrap_or(Value::Null);
            let hidden_strs: Vec<String> = view
                .hidden_body_regions
                .iter()
                .map(|r| r.as_str().to_string())
                .collect();
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("actor_id", view.actor_id.as_str());
            d.set("appearance_revision", view.appearance_revision as i64);
            d.set("loadout_revision", view.loadout_revision as i64);
            d.set("rig_profile_id", view.rig_profile_id.as_str());
            d.set("record_digest", view.record_digest.as_str());
            d.set("inventory_total_count", view.inventory_total_count as i64);
            d.set("worn_item_count", view.worn_item_count as i64);
            d.set("hidden_body_regions", &strings_to_packed(&hidden_strs));
            d.set("recipe", &json_to_variant(&recipe_val));
            d.set("loadout", &json_to_variant(&loadout_val));
            d.set("public_state", &json_to_variant(&public_val));
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_update_character_appearance(
    hub: &mut SeedSubsystemHub,
    cmd_id: &str,
    actor_id: &str,
    edit_dict: &VarDictionary,
) -> VarDictionary {
    let (expected_rev, op) = match parse_appearance_edit(edit_dict) {
        Ok(parsed) => parsed,
        Err(e) => return bridge_err_dict(&e),
    };
    match hub.update_character_appearance(cmd_id, actor_id, expected_rev, op) {
        Ok((rcpt, was_replay)) => {
            let json_val = serde_json::to_value(&rcpt).unwrap_or(Value::Null);
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("tx_id", rcpt.tx_id.as_str());
            d.set("cmd_id", rcpt.cmd_id.as_str());
            d.set("actor_id", rcpt.actor_id.as_str());
            d.set("payload_hash", rcpt.payload_hash.as_str());
            d.set(
                "state",
                serde_json::to_value(rcpt.state)
                    .ok()
                    .and_then(|v| v.as_str().map(String::from))
                    .unwrap_or_default(),
            );
            d.set("previous_revision", rcpt.previous_revision as i64);
            d.set("committed_revision", rcpt.committed_revision as i64);
            d.set(
                "committed_hairstyle_id",
                rcpt.committed_hairstyle_id.as_str(),
            );
            d.set("post_state_digest", rcpt.post_state_digest.as_str());
            d.set("is_idempotent_replay", was_replay);
            d.set("json", json_val.to_string());
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_register_character_v2(
    hub: &mut SeedSubsystemHub,
    recipe_dict: &VarDictionary,
) -> VarDictionary {
    let val = dict_to_json(recipe_dict);
    let recipe = if let Some(raw_json) = val.get("json").and_then(Value::as_str) {
        serde_json::from_str::<AppearanceRecipeV2>(raw_json)
    } else {
        serde_json::from_value::<AppearanceRecipeV2>(val)
    };
    match recipe {
        Ok(rec) => match hub.register_character_v2(rec) {
            Ok(view) => {
                let mut d = VarDictionary::new();
                d.set("ok", true);
                d.set("actor_id", view.actor_id.as_str());
                d.set("appearance_revision", view.appearance_revision as i64);
                d.set("record_digest", view.record_digest.as_str());
                d
            }
            Err(e) => bridge_err_dict(&e),
        },
        Err(e) => simple_err_dict(
            "invalid_appearance_recipe",
            &format!("failed to deserialize AppearanceRecipeV2: {e}"),
        ),
    }
}

pub(crate) fn exec_grant_inventory_item_v2(
    hub: &mut SeedSubsystemHub,
    actor_id: &str,
    item_dict: &VarDictionary,
) -> VarDictionary {
    let root = dict_to_json(item_dict);
    let Value::Object(obj) = root else {
        return simple_err_dict("invalid_inventory_item", "item payload must be a Dictionary");
    };
    let item_instance_id =
        get_str_field(&obj, "item_instance_id", "itemInstanceId").unwrap_or_default();
    let garment_id = get_str_field(&obj, "garment_id", "garmentId").unwrap_or_default();
    let owner_actor_id = get_str_field(&obj, "owner_actor_id", "ownerActorId")
        .unwrap_or_else(|| actor_id.to_string());
    let slot_str = get_str_field(&obj, "host_slot", "hostSlot").unwrap_or_default();
    let Some(host_slot) = parse_host_slot_str(&slot_str) else {
        return simple_err_dict(
            "invalid_host_slot",
            &format!("unknown host_slot '{slot_str}'"),
        );
    };
    let quantity = get_u64_field(&obj, "quantity", "qty").unwrap_or(1).max(1) as u32;
    let mut rec = InventoryItemRecord::new(item_instance_id, garment_id, owner_actor_id, host_slot);
    rec.quantity = quantity;

    match hub.grant_inventory_item_v2(actor_id, rec) {
        Ok(new_qty) => {
            let mut d = VarDictionary::new();
            d.set("ok", true);
            d.set("actor_id", actor_id);
            d.set("quantity", new_qty as i64);
            d
        }
        Err(e) => bridge_err_dict(&e),
    }
}

pub(crate) fn exec_register_garment_v2(
    hub: &mut SeedSubsystemHub,
    desc_dict: &VarDictionary,
    unchecked_for_audit: bool,
) -> VarDictionary {
    let val = dict_to_json(desc_dict);
    let parsed = if let Some(raw_json) = val.get("json").and_then(Value::as_str) {
        serde_json::from_str::<GarmentDescriptorV2>(raw_json)
    } else {
        serde_json::from_value::<GarmentDescriptorV2>(val)
    };
    match parsed {
        Ok(desc) => {
            let id = desc.id.clone();
            if unchecked_for_audit {
                hub.register_garment_unchecked_for_audit_v2(desc);
                let mut d = VarDictionary::new();
                d.set("ok", true);
                d.set("garment_id", id.as_str());
                d.set("audit_unchecked", true);
                d
            } else {
                match hub.register_garment_v2(desc) {
                    Ok(()) => {
                        let mut d = VarDictionary::new();
                        d.set("ok", true);
                        d.set("garment_id", id.as_str());
                        d
                    }
                    Err(e) => bridge_err_dict(&e),
                }
            }
        }
        Err(e) => simple_err_dict(
            "invalid_garment_descriptor",
            &format!("failed to deserialize GarmentDescriptorV2: {e}"),
        ),
    }
}

// =============================================================================
// GDExtension Node: SeedCharacterMotionNode
// =============================================================================

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedCharacterMotionNode {
    base: Base<Node>,
    hub: Rc<RefCell<SeedSubsystemHub>>,
    bound_to_hub: bool,
    last_packed_bone_names: Vec<String>,
    last_packed_error: String,
}

#[godot_api]
impl INode for SeedCharacterMotionNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            hub: Rc::new(RefCell::new(SeedSubsystemHub::new_from_seed(20261221))),
            bound_to_hub: false,
            last_packed_bone_names: Vec::new(),
            last_packed_error: String::new(),
        }
    }
}

#[godot_api]
impl SeedCharacterMotionNode {
    /// Bind this node to a live `SeedSubsystemHubNode` so both nodes operate on the
    /// exact same single authoritative `SeedSubsystemHub` state (including `open_hub`
    /// resets and F5/F9 `load_state` restores).
    #[func]
    pub fn bind_subsystem_hub(&mut self, hub_node: Option<Gd<Node>>) -> bool {
        let Some(node) = hub_node else {
            return false;
        };
        let Ok(typed) = node.try_cast::<SeedSubsystemHubNode>() else {
            return false;
        };
        let guard = typed.bind();
        self.hub = guard.shared_hub();
        self.bound_to_hub = true;
        true
    }

    /// Return `true` if bound to a `SeedSubsystemHubNode` shared authoritative hub.
    #[func]
    pub fn is_bound_to_hub(&self) -> bool {
        self.bound_to_hub
    }

    /// 1. Resolve and capability-check a Motion v2 request against canonical catalogs.
    #[func]
    pub fn resolve_motion_v2(&self, request: VarDictionary) -> VarDictionary {
        let Ok(hub) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_resolve_motion_v2(&hub, &request)
    }

    /// 2. Sample a complete deterministic Motion v2 pose frame (with diagnostics + packed array).
    #[func]
    pub fn sample_motion_v2(&self, request: VarDictionary) -> VarDictionary {
        let Ok(hub) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_sample_motion_v2(&hub, &request)
    }

    /// 2b. High-frequency bulk bone pose transfer returning `PackedFloat32Array`
    /// (`[px, py, pz, qx, qy, qz, qw]` per bone in canonical `get_last_packed_bone_names()` order).
    #[func]
    pub fn sample_motion_v2_packed(&mut self, request: VarDictionary) -> PackedFloat32Array {
        let Ok(hub) = self.hub.try_borrow() else {
            self.last_packed_bone_names.clear();
            self.last_packed_error = "hub_borrow_conflict: subsystem hub is busy".to_string();
            return PackedFloat32Array::new();
        };
        exec_sample_motion_v2_packed(
            &hub,
            &request,
            &mut self.last_packed_bone_names,
            &mut self.last_packed_error,
        )
    }

    /// Canonical bone name order corresponding 1:1 with the last `sample_motion_v2_packed` call.
    #[func]
    pub fn get_last_packed_bone_names(&self) -> PackedStringArray {
        strings_to_packed(&self.last_packed_bone_names)
    }

    /// Diagnostic error string from the last failed `sample_motion_v2_packed` call (empty on success).
    #[func]
    pub fn get_last_packed_error(&self) -> GString {
        GString::from(self.last_packed_error.as_str())
    }

    /// 3. Phase 1 (2PC Equipment): validate ownership, slots, protected zones, and 3D `WearableFitterV2`.
    #[func]
    pub fn prepare_equipment_v2(
        &mut self,
        cmd_id: GString,
        actor_id: GString,
        expected_revision: i64,
        op: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_prepare_equipment_v2(
            &mut hub,
            &cmd_id.to_string(),
            &actor_id.to_string(),
            expected_revision,
            &op,
        )
    }

    /// 4. Phase 2 (2PC Equipment Commit): atomically transfer item(s) and commit revision.
    #[func]
    pub fn commit_equipment_v2(&mut self, tx_id: GString, actor_id: GString) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_commit_equipment_v2(&mut hub, &tx_id.to_string(), &actor_id.to_string())
    }

    /// 5. Phase 2 (2PC Equipment Abort): release lock with zero state or inventory mutation.
    #[func]
    pub fn abort_equipment_v2(&mut self, tx_id: GString, actor_id: GString) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_abort_equipment_v2(&mut hub, &tx_id.to_string(), &actor_id.to_string())
    }

    /// 6. Query committed character appearance recipe, loadout, digest, and public replication state.
    #[func]
    pub fn get_character_appearance(&self, actor_id: GString) -> VarDictionary {
        let Ok(hub) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_get_character_appearance(&hub, &actor_id.to_string())
    }

    /// 7. Atomic `AppearanceEditTx` backed by `CharacterIdentityStore` with idempotency.
    #[func]
    pub fn update_character_appearance(
        &mut self,
        cmd_id: GString,
        actor_id: GString,
        edit: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_update_character_appearance(&mut hub, &cmd_id.to_string(), &actor_id.to_string(), &edit)
    }

    /// Register a new validated character record into the shared `CharacterIdentityStore`.
    #[func]
    pub fn register_character_v2(&mut self, recipe: VarDictionary) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_character_v2(&mut hub, &recipe)
    }

    /// Grant an actor-bound inventory item into `actor_id`'s inventory bag.
    #[func]
    pub fn grant_inventory_item_v2(
        &mut self,
        actor_id: GString,
        item: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_grant_inventory_item_v2(&mut hub, &actor_id.to_string(), &item)
    }

    /// Query quantity of an unequipped item instance in `actor_id`'s bag.
    #[func]
    pub fn get_inventory_item_quantity_v2(
        &self,
        actor_id: GString,
        item_instance_id: GString,
    ) -> i64 {
        let Ok(hub) = self.hub.try_borrow() else {
            return -1;
        };
        hub.get_inventory_item_quantity_v2(&actor_id.to_string(), &item_instance_id.to_string())
            as i64
    }

    /// Register a fail-closed validated `GarmentDescriptorV2` in the authoritative garment catalog.
    #[func]
    pub fn register_garment_v2(&mut self, descriptor: VarDictionary) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_garment_v2(&mut hub, &descriptor, false)
    }

    /// Audit-only helper injecting an unvalidated garment descriptor to prove transaction-time
    /// `WearableFitterV2` and legacy `equip_item` fail-closed enforcement.
    #[func]
    pub fn register_garment_unchecked_for_audit_v2(
        &mut self,
        descriptor: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut hub) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_garment_v2(&mut hub, &descriptor, true)
    }
}
