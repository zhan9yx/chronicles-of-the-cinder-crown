//! JSON codec, schema validator, and canonical defaults for
//! `godot/data/prop_placement_rules.json` and `godot/data/prop_surface_index.json`.

use crate::prop_placement::types::{
    ApproachSocketMeta, PropSurfaceIndex, PropSurfaceMeta, SurfacePolicy, SurfacePortMeta,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum RulesError {
    #[error("JSON parse error: {0}")]
    JsonParse(String),
    #[error("unsupported schema_version {found}, expected 1")]
    UnsupportedSchemaVersion { found: u32 },
    #[error("rules_revision must be non-empty")]
    EmptyRulesRevision,
    #[error("constraint violation: {0}")]
    InvalidConstraint(String),
    #[error("room_archetypes must define at least 12 archetypes, found {found}")]
    TooFewArchetypes { found: usize },
    #[error("unknown vignette template '{template_id}' referenced by archetype '{archetype_id}'")]
    UnknownVignetteTemplate {
        archetype_id: String,
        template_id: String,
    },
    #[error("unknown or empty role pool '{role}' referenced by '{owner}'")]
    UnknownRolePool { owner: String, role: String },
    #[error("cyclic degrade_to chain detected in vignette_templates starting at '{template_id}'")]
    VignetteDegradeCycle { template_id: String },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GlobalConstraints {
    pub door_swing_clearance_radius_m: f64,
    pub exterior_door_keepout_radius_m: f64,
    pub escape_corridor_width_m: f64,
    pub window_light_cone_depth_m: f64,
    pub default_window_sill_y_m: f64,
    pub wall_snap_standoff_m: f64,
    pub wall_decor_standoff_m: f64,
    pub wall_decor_height_band_m: [f64; 2],
    pub rug_anti_zfight_lift_m: f64,
    pub surface_inset_margin_m: f64,
    pub surface_item_min_gap_m: f64,
    pub road_carriageway_clearance_m: f64,
    pub max_slope_delta_formal_m: f64,
    pub max_slope_delta_rustic_m: f64,
    pub interior_hydrate_radius_m: f64,
    pub interior_dehydrate_radius_m: f64,
    pub small_prop_max_extent_m: f64,
    pub small_prop_shadow_cutoff_m: f64,
    pub max_static_draw_calls_per_district: u32,
}

impl Default for GlobalConstraints {
    fn default() -> Self {
        Self {
            door_swing_clearance_radius_m: 1.25,
            exterior_door_keepout_radius_m: 1.50,
            escape_corridor_width_m: 0.95,
            window_light_cone_depth_m: 1.50,
            default_window_sill_y_m: 0.95,
            wall_snap_standoff_m: 0.02,
            wall_decor_standoff_m: 0.025,
            wall_decor_height_band_m: [1.50, 2.20],
            rug_anti_zfight_lift_m: 0.005,
            surface_inset_margin_m: 0.08,
            surface_item_min_gap_m: 0.04,
            road_carriageway_clearance_m: 0.80,
            max_slope_delta_formal_m: 0.18,
            max_slope_delta_rustic_m: 0.28,
            interior_hydrate_radius_m: 28.0,
            interior_dehydrate_radius_m: 34.0,
            small_prop_max_extent_m: 1.50,
            small_prop_shadow_cutoff_m: 25.0,
            max_static_draw_calls_per_district: 5,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum VignetteChildPattern {
    FixedOffset,
    PerimeterInward,
    SymmetricFlank,
    RadialRing,
    BackWallAligned,
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VignetteChildRule {
    pub slot_id: String,
    pub role: String,
    pub pattern: VignetteChildPattern,
    #[serde(default)]
    pub offset_xz: Option<[f64; 2]>,
    #[serde(default)]
    pub yaw_offset_deg: Option<f64>,
    #[serde(default)]
    pub count_range: Option<[usize; 2]>,
    #[serde(default)]
    pub spacing_m: Option<f64>,
    #[serde(default)]
    pub radius_range_m: Option<[f64; 2]>,
    #[serde(default)]
    pub slide_out_range_m: Option<[f64; 2]>,
    #[serde(default)]
    pub yaw_jitter_deg: Option<f64>,
    #[serde(default)]
    pub skip_if_root_integrated_seating: bool,
    #[serde(default = "default_true")]
    pub optional_drop_on_collision: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VignetteTemplateRule {
    pub root_role: String,
    pub min_room_area_m2: f64,
    #[serde(default)]
    pub degrade_to: Option<String>,
    #[serde(default)]
    pub align_to_wall_offset_m: Option<f64>,
    #[serde(default)]
    pub under_rug_role: Option<String>,
    #[serde(default)]
    pub surface_clutter_profile: Option<String>,
    #[serde(default)]
    pub children: Vec<VignetteChildRule>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SurfaceClutterProfile {
    pub fill_ratio_range: [f64; 2],
    pub max_items_per_surface: usize,
    #[serde(default)]
    pub centerpiece_role: Option<String>,
    #[serde(default)]
    pub place_setting_roles: Vec<String>,
    pub item_roles: Vec<String>,
    #[serde(default = "default_true")]
    pub respect_port_accepts: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WallPlacementMode {
    ExteriorWallFocal,
    DeepCorner,
    EntryCorner,
    WallSpan,
    UnderWindowOk,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WallAnchorRule {
    pub role: String,
    pub placement_mode: WallPlacementMode,
    pub count_range: [usize; 2],
    #[serde(default)]
    pub front_apron_m: f64,
    #[serde(default)]
    pub required: bool,
    #[serde(default)]
    pub surface_clutter_profile: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VignetteAssignmentRule {
    pub template_id: String,
    pub count_range: [usize; 2],
    #[serde(default)]
    pub required: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Default)]
pub struct Layer4DecorRule {
    #[serde(default)]
    pub rug_role: Option<String>,
    #[serde(default)]
    pub wall_hanging_roles: Vec<String>,
    #[serde(default)]
    pub wall_hanging_count_range: [usize; 2],
    #[serde(default)]
    pub corner_clutter_roles: Vec<String>,
    #[serde(default)]
    pub corner_clutter_count_range: [usize; 2],
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoomArchetypeRule {
    #[serde(default)]
    pub aliases: Vec<String>,
    pub area_coverage_pct: [f64; 2],
    #[serde(default)]
    pub forbid_flammable_rugs: bool,
    #[serde(default)]
    pub layer1_wall_anchors: Vec<WallAnchorRule>,
    #[serde(default)]
    pub layer2_vignettes: Vec<VignetteAssignmentRule>,
    pub layer3_default_surface_profile: String,
    #[serde(default)]
    pub layer4_decor: Layer4DecorRule,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CurbRhythmRules {
    pub stride_range_m: [f64; 2],
    pub road_clearance_m: f64,
    #[serde(default)]
    pub districts: BTreeMap<String, Value>,
}

impl Default for CurbRhythmRules {
    fn default() -> Self {
        Self {
            stride_range_m: [12.0, 16.0],
            road_clearance_m: 0.80,
            districts: BTreeMap::new(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Default)]
pub struct ExteriorZonesRules {
    pub curb_rhythm: CurbRhythmRules,
    #[serde(default)]
    pub facade_alcoves: Value,
    #[serde(default)]
    pub plaza_market: Value,
    #[serde(default)]
    pub harbor_industrial: Value,
    #[serde(default)]
    pub wilderness: Value,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PropPlacementRules {
    pub schema_version: u32,
    pub rules_revision: String,
    pub global_constraints: GlobalConstraints,
    pub role_pools: BTreeMap<String, Vec<String>>,
    pub vignette_templates: BTreeMap<String, VignetteTemplateRule>,
    pub surface_clutter_profiles: BTreeMap<String, SurfaceClutterProfile>,
    pub room_archetypes: BTreeMap<String, RoomArchetypeRule>,
    pub exterior_zones: ExteriorZonesRules,
}

impl PropPlacementRules {
    /// Resolve an archetype hint or legacy `room.kind` alias into a canonical archetype key.
    pub fn resolve_archetype_id(&self, query: &str) -> Option<String> {
        let needle = query.trim().to_ascii_lowercase();
        if needle.is_empty() {
            return None;
        }
        if self.room_archetypes.contains_key(&needle) {
            return Some(needle);
        }
        for (arch_id, arch) in &self.room_archetypes {
            if arch
                .aliases
                .iter()
                .any(|alias| alias.trim().eq_ignore_ascii_case(&needle))
            {
                return Some(arch_id.clone());
            }
        }
        None
    }

    /// Keep the authored pool order across partial and complete rendering installs.
    /// The preference remains in the request ABI for legacy callers.
    pub fn resolve_role_candidates(
        &self,
        role: &str,
        index: &PropSurfaceIndex,
        _prefer_baked: bool,
    ) -> Vec<String> {
        self.role_pools
            .get(role)
            .into_iter()
            .flatten()
            .filter(|id| {
                index
                    .get(id)
                    .is_some_and(|meta| meta.entry_id == id.as_str() && meta.supports_placement())
            })
            .cloned()
            .collect()
    }

    /// Helper for exterior zones to look up a string/array role pool from a flexible JSON section.
    pub fn extract_role_or_default(&self, section: &Value, key: &str, fallback_role: &str) -> String {
        self.resolve_zone_role(section, &[key], &[fallback_role])
    }

    /// Resolve a role key from a prioritized list of dot-separated JSON paths (supporting both
    /// string values and non-empty string arrays) with ordered fallback role keys.
    pub fn resolve_zone_role(
        &self,
        section: &Value,
        paths: &[&str],
        fallbacks: &[&str],
    ) -> String {
        self.resolve_zone_role_at(section, paths, 0, fallbacks)
    }

    /// Resolve the `array_index`-th role key from a prioritized list of dot-separated JSON paths,
    /// falling back to element 0 for shorter arrays and then to the first valid fallback role pool.
    pub fn resolve_zone_role_at(
        &self,
        section: &Value,
        paths: &[&str],
        array_index: usize,
        fallbacks: &[&str],
    ) -> String {
        for path in paths {
            let mut cur = section;
            let mut ok = true;
            for seg in path.split('.') {
                match cur.get(seg) {
                    Some(next) => cur = next,
                    None => {
                        ok = false;
                        break;
                    }
                }
            }
            if !ok {
                continue;
            }
            if let Some(s) = cur.as_str() {
                if self.role_pools.contains_key(s) {
                    return s.to_string();
                }
            } else if let Some(arr) = cur.as_array() {
                if let Some(s) = arr.get(array_index).and_then(|v| v.as_str()) {
                    if self.role_pools.contains_key(s) {
                        return s.to_string();
                    }
                }
                for item in arr {
                    if let Some(s) = item.as_str() {
                        if self.role_pools.contains_key(s) {
                            return s.to_string();
                        }
                    }
                }
            }
        }
        for &fb in fallbacks {
            if self.role_pools.contains_key(fb) {
                return fb.to_string();
            }
        }
        fallbacks.first().copied().unwrap_or_default().to_string()
    }

    /// Look up a `curb_rhythm.districts` entry by exact district ID, zone ID, or normalized stem
    /// (e.g. `"zone_b_market"` matches `"market"`).
    pub fn resolve_curb_district_cfg(&self, district_id: &str) -> Option<&Value> {
        let districts = &self.exterior_zones.curb_rhythm.districts;
        if let Some(exact) = districts.get(district_id) {
            return Some(exact);
        }
        let needle = district_id.trim().to_ascii_lowercase();
        for (k, v) in districts {
            let kl = k.to_ascii_lowercase();
            if needle == kl || needle.contains(&kl) {
                return Some(v);
            }
            if let Some(zid) = v.get("zone_id").and_then(|z| z.as_str()) {
                let znorm = zid.to_ascii_lowercase().replace(' ', "_");
                if needle.starts_with(&znorm) {
                    return Some(v);
                }
            }
        }
        None
    }

    /// Canonical built-in default ruleset covering all 14 room archetypes, 10+ compound
    /// vignette templates, surface clutter profiles, and 5 exterior zones with verified catalog IDs.
    pub fn canonical_default() -> Self {
        let mut role_pools: BTreeMap<String, Vec<String>> = BTreeMap::new();
        let pools: &[(&str, &[&str])] = &[
            (
                "tavern_hearth",
                &[
                    "c1_furn_roasting_spit_tavern_hearth",
                    "c5_furn_masonry_fireplace_irons_log_basket",
                    "c1_furn_masonry_copperpot_cooking_hearth",
                ],
            ),
            (
                "cooking_hearth",
                &[
                    "c1_furn_masonry_copperpot_cooking_hearth",
                    "c4_ms_furn_brick_dome_bread_oven",
                ],
            ),
            (
                "smithy_forge",
                &[
                    "c11_mch_twin_gear_bellows_forge",
                    "c5_furn_smithy_leather_bellows_coal_forge",
                ],
            ),
            (
                "smithy_anvil",
                &[
                    "c1_furn_dwarven_bellows_forge_anvil",
                    "c4_ca_furn_double_horn_mithril_anvil_station",
                ],
            ),
            (
                "quench_trough",
                &["c4_ca_furn_basalt_quenching_oil_trough"],
            ),
            (
                "bar_counter",
                &[
                    "c1_furn_ironwood_riveted_bar_counter",
                    "c1_furn_oak_abacus_shop_counter",
                ],
            ),
            (
                "shop_counter",
                &[
                    "c1_furn_oak_abacus_shop_counter",
                    "c5_furn_guild_abacus_ledger_teller_counter",
                ],
            ),
            (
                "cask_rack",
                &[
                    "c5_furn_tavern_double_cask_tankard_rack",
                    "c10_urb_oak_ale_cask_stack",
                ],
            ),
            (
                "weapon_rack",
                &[
                    "c4_it_furn_halberd_shield_armory_stand",
                    "c4_ms_furn_heraldic_lance_armor_rack",
                ],
            ),
            (
                "herb_cabinet",
                &[
                    "c1_furn_apothecary_herb_drawer_cabinet",
                    "c5_furn_apothecary_rafter_herb_drying_frame",
                ],
            ),
            (
                "alchemy_bench",
                &[
                    "c1_furn_clockwork_alchemical_workbench",
                    "c5_furn_alchemist_alembic_rainbow_vials_bench",
                ],
            ),
            (
                "bookcase",
                &[
                    "c5_furn_scholar_bookcase_scattered_scrolls",
                    "c8_shop_furn_stepped_book_wall",
                    "c6_home_hearthside_bookcase",
                ],
            ),
            (
                "scholar_desk",
                &[
                    "c3_ms_furn_royal_seal_oak_high_desk",
                    "c6_home_patio_tea_table",
                ],
            ),
            (
                "curio_shelf",
                &[
                    "c1_furn_tiered_curio_display_shelf",
                    "c10_urb_cloth_bolt_upright_rack",
                ],
            ),
            (
                "kitchen_hutch",
                &[
                    "c5_furn_kitchen_hanging_copper_pans_hutch",
                    "c5_furn_bakery_tiered_pastry_cooling_rack",
                    "c5_furn_larder_waxed_cheese_cured_ham_rack",
                ],
            ),
            (
                "bed_main",
                &[
                    "c1_furn_pine_traveler_bunk_bed",
                    "c1_furn_morningstar_canopy_four_poster_bed",
                    "c9_exh_wrought_seaview_bench",
                ],
            ),
            (
                "storage_chest",
                &[
                    "c1_furn_mithril_clasped_camphor_chest",
                    "c5_furn_entryway_cloak_lantern_boot_bench",
                ],
            ),
            (
                "washbasin_vanity",
                &["c5_furn_inn_copper_washbasin_mirror_vanity"],
            ),
            (
                "dining_table_large",
                &[
                    "c8_fest_autumn_tasting_banquet_table",
                    "c1_furn_trestle_feast_dining_table",
                ],
            ),
            (
                "dining_table_medium",
                &[
                    "c1_furn_trestle_feast_dining_table",
                    "c3_it_furn_ironbound_pine_feast_bench_table",
                ],
            ),
            (
                "dining_table_small",
                &[
                    "c6_home_patio_tea_table",
                    "c9_exh_parasol_cafe_table_set",
                ],
            ),
            (
                "dining_seat",
                &[
                    "c6_home_rattan_rocking_chair",
                    "c10_urb_stoneslab_alley_bench",
                    "c9_exh_wrought_seaview_bench",
                ],
            ),
            (
                "low_bench",
                &[
                    "c10_urb_stoneslab_alley_bench",
                    "c9_exh_wrought_seaview_bench",
                    "c5_furn_entryway_cloak_lantern_boot_bench",
                ],
            ),
            (
                "shrine_altar",
                &["c10_run_bluestone_fruit_altar", "c6_lab_astrolabe_brass_altar"],
            ),
            (
                "brazier_lamp",
                &[
                    "c3_ca_furn_geothermal_slag_brazier_lamp",
                    "c10_run_stone_hand_brazier",
                ],
            ),
            (
                "tactical_table",
                &["c8_shop_furn_tactical_sand_table", "c1_furn_trestle_feast_dining_table"],
            ),
            ("gong_bell", &["c10_urb_nightwatch_brass_gong"]),
            (
                "warehouse_stack",
                &[
                    "c10_urb_roped_cargo_crate_pile",
                    "c10_urb_burlap_grain_pallet",
                    "c10_urb_oak_ale_cask_stack",
                ],
            ),
            (
                "handcart",
                &["c10_urb_twowheel_plank_handcart", "c10_cst_burlap_salt_barrow"],
            ),
            (
                "dry_water_basin",
                &[
                    "c10_urb_octagonal_water_basin",
                    "c6_home_bluestone_water_trough",
                    "c9_exh_carved_compass_fountain",
                ],
            ),
            (
                "dock_rack",
                &[
                    "c10_urb_salted_fish_drying_rack",
                    "c6_home_net_drying_rack",
                    "c10_cst_bamboo_crabpot_stack",
                ],
            ),
            ("bounty_board", &["c9_exh_grand_guild_bounty_board"]),
            ("floor_rug", &["c8_art_goldthread_brocade_rug"]),
            (
                "wall_hanging",
                &[
                    "c5_furn_heraldic_tapestry_polearm_rack",
                    "c10_urb_gooseneck_wall_sconce",
                    "c10_urb_archway_bunting_banner",
                    "c11_col_amber_butterfly_frame",
                ],
            ),
            (
                "corner_clutter",
                &[
                    "pi_item_wooden_bucket",
                    "pi_item_ale_cask",
                    "pi_item_cargo_crate",
                    "pi_item_grain_sack",
                    "c10_urb_tinbucket_yoke_set",
                ],
            ),
            (
                "corner_firewood",
                &[
                    "c8_str_firewood_stack_corner",
                    "pi_item_wooden_bucket",
                    "pi_item_cargo_crate",
                ],
            ),
            (
                "tabletop_food",
                &[
                    "c6_feast_wheat_ear_round_boule",
                    "c6_feast_cinnamon_apple_lattice_pie",
                    "c11_snk_honey_oat_trailcake",
                ],
            ),
            ("tabletop_light", &["pi_item_lantern_small"]),
            (
                "tabletop_scroll_book",
                &[
                    "pi_item_parchment_sheet",
                    "pi_item_ledger_book",
                    "c11_col_parchment_map_scrollcase",
                ],
            ),
            (
                "tabletop_alchemy",
                &[
                    "pi_item_potion_bottle",
                    "pi_item_apothecary_jar",
                    "pi_item_herb_bundle",
                ],
            ),
            (
                "tabletop_trade",
                &[
                    "pi_item_coin_pouch",
                    "pi_item_ledger_book",
                    "pi_item_parchment_sheet",
                    "pi_item_lantern_small",
                ],
            ),
            (
                "tabletop_tool",
                &[
                    "pi_item_lantern_small",
                    "pi_item_rope_coil",
                    "pi_item_cargo_crate",
                ],
            ),
            // Exterior pools
            (
                "curb_lamp",
                &[
                    "c10_urb_twinarm_iron_lamppost",
                    "c9_exh_castiron_promenade_lamp",
                    "c10_urb_brass_windproof_lamp",
                ],
            ),
            (
                "curb_planter",
                &[
                    "c10_urb_claypot_geranium_box",
                    "c10_urb_stone_step_planter_pair",
                    "c10_urb_bluestone_low_bollard",
                ],
            ),
            (
                "curb_bench",
                &[
                    "c10_urb_stoneslab_alley_bench",
                    "c9_exh_wrought_seaview_bench",
                ],
            ),
            ("storm_drain", &["c10_urb_irongrate_storm_drain"]),
            (
                "facade_sign",
                &[
                    "c9_exh_wrought_shop_signpost",
                    "c9_exh_tavern_tankard_signrack",
                    "c10_urb_stepped_cap_notice_pillar",
                ],
            ),
            ("facade_awning", &["c10_urb_striped_market_awning"]),
            (
                "facade_alley",
                &[
                    "c10_urb_rainwater_copper_vat",
                    "c10_urb_roped_cargo_crate_pile",
                    "c10_urb_oak_ale_cask_stack",
                ],
            ),
            (
                "plaza_centerpiece",
                &[
                    "c9_exh_carved_compass_fountain",
                    "c10_urb_octagonal_water_basin",
                    "c10_urb_windlass_street_well",
                ],
            ),
            (
                "market_stall",
                &[
                    "c10_urb_slanted_veggie_stall",
                    "c10_urb_bamboo_redfruit_stand",
                    "c8_str_flatbread_soup_stall",
                    "c10_urb_cloth_bolt_upright_rack",
                ],
            ),
            (
                "cafe_table_set",
                &["c9_exh_parasol_cafe_table_set", "c6_home_patio_tea_table"],
            ),
            (
                "harbor_bollard",
                &["c9_exh_quay_bronze_bollard", "c6_home_mooring_wood_post"],
            ),
            ("rope_coil", &["pi_item_rope_coil"]),
            ("harbor_lamp", &["c10_urb_brass_windproof_lamp"]),
            ("harbor_hoist", &["c9_exh_dockside_jib_hoist"]),
            (
                "harbor_cargo",
                &[
                    "c10_urb_roped_cargo_crate_pile",
                    "c10_urb_burlap_grain_pallet",
                    "c10_urb_salted_fish_drying_rack",
                    "c10_urb_twowheel_plank_handcart",
                ],
            ),
            ("wilds_campfire", &["c10_rdw_mountain_windbreak_hearth"]),
            ("wilds_cot", &["c11_trp_wounded_rest_field_cot", "c10_urb_stoneslab_alley_bench"]),
            ("wilds_cart", &["c10_urb_twowheel_plank_handcart"]),
            ("wilds_signpost", &["c10_rdw_fourway_wood_signpost"]),
            ("wilds_cairn", &["c5_bio_roadside_moss_cairn_wayshrine", "c10_urb_bluestone_low_bollard"]),
            ("wilds_trough", &["c6_home_bluestone_water_trough"]),
            ("wilds_boulder", &["c10_alp_red_moss_boulder_pile", "c10_urb_claypot_geranium_box"]),
            ("wilds_forage", &["pi_item_grain_sack", "pi_item_wooden_bucket"]),
        ];
        for &(role, ids) in pools {
            role_pools.insert(
                role.to_string(),
                ids.iter().map(|s| (*s).to_string()).collect(),
            );
        }

        // Surface clutter profiles
        let mut surface_clutter_profiles = BTreeMap::new();
        surface_clutter_profiles.insert(
            "tavern_feast_table".to_string(),
            SurfaceClutterProfile {
                fill_ratio_range: [0.35, 0.58],
                max_items_per_surface: 6,
                centerpiece_role: Some("tabletop_light".to_string()),
                place_setting_roles: vec!["tabletop_food".to_string()],
                item_roles: vec!["tabletop_food".to_string(), "tabletop_light".to_string()],
                respect_port_accepts: true,
            },
        );
        surface_clutter_profiles.insert(
            "scholar_desk_clutter".to_string(),
            SurfaceClutterProfile {
                fill_ratio_range: [0.35, 0.55],
                max_items_per_surface: 5,
                centerpiece_role: Some("tabletop_light".to_string()),
                place_setting_roles: Vec::new(),
                item_roles: vec![
                    "tabletop_scroll_book".to_string(),
                    "tabletop_light".to_string(),
                ],
                respect_port_accepts: true,
            },
        );
        surface_clutter_profiles.insert(
            "alchemy_bench_clutter".to_string(),
            SurfaceClutterProfile {
                fill_ratio_range: [0.40, 0.60],
                max_items_per_surface: 6,
                centerpiece_role: Some("tabletop_light".to_string()),
                place_setting_roles: Vec::new(),
                item_roles: vec!["tabletop_alchemy".to_string(), "tabletop_light".to_string()],
                respect_port_accepts: true,
            },
        );
        surface_clutter_profiles.insert(
            "merchant_counter_clutter".to_string(),
            SurfaceClutterProfile {
                fill_ratio_range: [0.35, 0.55],
                max_items_per_surface: 6,
                centerpiece_role: Some("tabletop_trade".to_string()),
                place_setting_roles: Vec::new(),
                item_roles: vec![
                    "tabletop_trade".to_string(),
                    "tabletop_food".to_string(),
                    "tabletop_scroll_book".to_string(),
                ],
                respect_port_accepts: true,
            },
        );
        surface_clutter_profiles.insert(
            "workshop_clutter".to_string(),
            SurfaceClutterProfile {
                fill_ratio_range: [0.30, 0.50],
                max_items_per_surface: 4,
                centerpiece_role: Some("tabletop_light".to_string()),
                place_setting_roles: Vec::new(),
                item_roles: vec!["tabletop_tool".to_string(), "tabletop_light".to_string()],
                respect_port_accepts: true,
            },
        );

        // 12 Compound Vignette Templates (all 10 core templates + L -> M -> S degradation chain)
        let mut vignette_templates = BTreeMap::new();
        vignette_templates.insert(
            "dining_feast_cluster".to_string(),
            VignetteTemplateRule {
                root_role: "dining_table_large".to_string(),
                min_room_area_m2: 18.0,
                degrade_to: Some("trestle_dining_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("tavern_feast_table".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "seat_ring".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::PerimeterInward,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([4, 6]),
                    spacing_m: Some(0.68),
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.15]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "trestle_dining_cluster".to_string(),
            VignetteTemplateRule {
                root_role: "dining_table_medium".to_string(),
                min_room_area_m2: 11.0,
                degrade_to: Some("tea_nook_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("tavern_feast_table".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "seat_ring".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::PerimeterInward,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([2, 4]),
                    spacing_m: Some(0.68),
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.15]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "tea_nook_cluster".to_string(),
            VignetteTemplateRule {
                root_role: "dining_table_small".to_string(),
                min_room_area_m2: 6.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("tavern_feast_table".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "tea_seats".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::PerimeterInward,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([2, 2]),
                    spacing_m: Some(0.65),
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.12]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "tavern_taproom_booth".to_string(),
            VignetteTemplateRule {
                root_role: "dining_table_medium".to_string(),
                min_room_area_m2: 12.0,
                degrade_to: Some("tea_nook_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("tavern_feast_table".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "booth_seats".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::PerimeterInward,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([2, 4]),
                    spacing_m: Some(0.68),
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.14]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "smithy_work_triangle".to_string(),
            VignetteTemplateRule {
                root_role: "smithy_anvil".to_string(),
                min_room_area_m2: 12.0,
                degrade_to: Some("smithy_compact_anvil".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("workshop_clutter".to_string()),
                children: vec![
                    VignetteChildRule {
                        slot_id: "quench_trough".to_string(),
                        role: "quench_trough".to_string(),
                        pattern: VignetteChildPattern::FixedOffset,
                        offset_xz: Some([-1.35, 0.30]),
                        yaw_offset_deg: Some(15.0),
                        count_range: None,
                        spacing_m: None,
                        radius_range_m: None,
                        slide_out_range_m: None,
                        yaw_jitter_deg: Some(5.0),
                        skip_if_root_integrated_seating: false,
                        optional_drop_on_collision: true,
                    },
                    VignetteChildRule {
                        slot_id: "fuel_bin".to_string(),
                        role: "corner_firewood".to_string(),
                        pattern: VignetteChildPattern::FixedOffset,
                        offset_xz: Some([1.35, -0.25]),
                        yaw_offset_deg: Some(-15.0),
                        count_range: None,
                        spacing_m: None,
                        radius_range_m: None,
                        slide_out_range_m: None,
                        yaw_jitter_deg: Some(8.0),
                        skip_if_root_integrated_seating: false,
                        optional_drop_on_collision: true,
                    },
                ],
            },
        );
        vignette_templates.insert(
            "smithy_compact_anvil".to_string(),
            VignetteTemplateRule {
                root_role: "smithy_anvil".to_string(),
                min_room_area_m2: 6.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("workshop_clutter".to_string()),
                children: Vec::new(),
            },
        );
        vignette_templates.insert(
            "alchemist_lab_island".to_string(),
            VignetteTemplateRule {
                root_role: "alchemy_bench".to_string(),
                min_room_area_m2: 9.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("alchemy_bench_clutter".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "alchemist_stool".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::FixedOffset,
                    offset_xz: Some([0.0, 0.95]),
                    yaw_offset_deg: Some(180.0),
                    count_range: None,
                    spacing_m: None,
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.12]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: false,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "scholar_reading_nook".to_string(),
            VignetteTemplateRule {
                root_role: "scholar_desk".to_string(),
                min_room_area_m2: 8.0,
                degrade_to: Some("tea_nook_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("scholar_desk_clutter".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "reading_chair".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::FixedOffset,
                    offset_xz: Some([0.0, 0.95]),
                    yaw_offset_deg: Some(180.0),
                    count_range: None,
                    spacing_m: None,
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.14]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: false,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "merchant_counter_bay".to_string(),
            VignetteTemplateRule {
                root_role: "shop_counter".to_string(),
                min_room_area_m2: 9.0,
                degrade_to: None,
                align_to_wall_offset_m: Some(1.15),
                under_rug_role: None,
                surface_clutter_profile: Some("merchant_counter_clutter".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "back_shelf".to_string(),
                    role: "curio_shelf".to_string(),
                    pattern: VignetteChildPattern::BackWallAligned,
                    offset_xz: Some([0.0, -1.15]),
                    yaw_offset_deg: Some(0.0),
                    count_range: None,
                    spacing_m: None,
                    radius_range_m: None,
                    slide_out_range_m: None,
                    yaw_jitter_deg: Some(0.0),
                    skip_if_root_integrated_seating: false,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "shrine_altar_sanctum".to_string(),
            VignetteTemplateRule {
                root_role: "shrine_altar".to_string(),
                min_room_area_m2: 10.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("scholar_desk_clutter".to_string()),
                children: vec![
                    VignetteChildRule {
                        slot_id: "flank_braziers".to_string(),
                        role: "brazier_lamp".to_string(),
                        pattern: VignetteChildPattern::SymmetricFlank,
                        offset_xz: Some([1.25, 0.0]),
                        yaw_offset_deg: Some(0.0),
                        count_range: None,
                        spacing_m: None,
                        radius_range_m: None,
                        slide_out_range_m: None,
                        yaw_jitter_deg: Some(0.0),
                        skip_if_root_integrated_seating: false,
                        optional_drop_on_collision: true,
                    },
                    VignetteChildRule {
                        slot_id: "pew_benches".to_string(),
                        role: "low_bench".to_string(),
                        pattern: VignetteChildPattern::SymmetricFlank,
                        offset_xz: Some([1.35, 2.20]),
                        yaw_offset_deg: Some(180.0),
                        count_range: None,
                        spacing_m: None,
                        radius_range_m: None,
                        slide_out_range_m: None,
                        yaw_jitter_deg: Some(0.0),
                        skip_if_root_integrated_seating: false,
                        optional_drop_on_collision: true,
                    },
                ],
            },
        );
        vignette_templates.insert(
            "guard_briefing_cluster".to_string(),
            VignetteTemplateRule {
                root_role: "tactical_table".to_string(),
                min_room_area_m2: 10.0,
                degrade_to: Some("tea_nook_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("scholar_desk_clutter".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "briefing_seats".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::PerimeterInward,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([2, 4]),
                    spacing_m: Some(0.70),
                    radius_range_m: None,
                    slide_out_range_m: Some([0.0, 0.14]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "hearth_living_circle".to_string(),
            VignetteTemplateRule {
                root_role: "dining_table_small".to_string(),
                min_room_area_m2: 8.0,
                degrade_to: Some("tea_nook_cluster".to_string()),
                align_to_wall_offset_m: None,
                under_rug_role: Some("floor_rug".to_string()),
                surface_clutter_profile: Some("tavern_feast_table".to_string()),
                children: vec![VignetteChildRule {
                    slot_id: "circle_seats".to_string(),
                    role: "dining_seat".to_string(),
                    pattern: VignetteChildPattern::RadialRing,
                    offset_xz: None,
                    yaw_offset_deg: None,
                    count_range: Some([2, 3]),
                    spacing_m: None,
                    radius_range_m: Some([1.05, 1.30]),
                    slide_out_range_m: Some([0.0, 0.10]),
                    yaw_jitter_deg: Some(10.0),
                    skip_if_root_integrated_seating: true,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "bathhouse_basin_court".to_string(),
            VignetteTemplateRule {
                root_role: "dry_water_basin".to_string(),
                min_room_area_m2: 10.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: None,
                children: vec![VignetteChildRule {
                    slot_id: "basin_benches".to_string(),
                    role: "low_bench".to_string(),
                    pattern: VignetteChildPattern::SymmetricFlank,
                    offset_xz: Some([1.85, 0.0]),
                    yaw_offset_deg: Some(90.0),
                    count_range: None,
                    spacing_m: None,
                    radius_range_m: None,
                    slide_out_range_m: None,
                    yaw_jitter_deg: Some(5.0),
                    skip_if_root_integrated_seating: false,
                    optional_drop_on_collision: true,
                }],
            },
        );
        vignette_templates.insert(
            "warehouse_cargo_bay".to_string(),
            VignetteTemplateRule {
                root_role: "handcart".to_string(),
                min_room_area_m2: 10.0,
                degrade_to: None,
                align_to_wall_offset_m: None,
                under_rug_role: None,
                surface_clutter_profile: Some("workshop_clutter".to_string()),
                children: Vec::new(),
            },
        );

        // All 14 Canonical Room Archetypes
        let mut room_archetypes = BTreeMap::new();

        room_archetypes.insert(
            "tavern_inn".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "tavern".into(),
                    "inn".into(),
                    "banquet_hall".into(),
                    "pub".into(),
                    "hall".into(),
                ],
                area_coverage_pct: [38.0, 50.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "tavern_hearth".into(),
                        placement_mode: WallPlacementMode::ExteriorWallFocal,
                        count_range: [1, 1],
                        front_apron_m: 1.10,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "bar_counter".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 1],
                        front_apron_m: 0.70,
                        required: false,
                        surface_clutter_profile: Some("merchant_counter_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "cask_rack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.40,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "dining_feast_cluster".into(),
                    count_range: [1, 2],
                    required: true,
                }],
                layer3_default_surface_profile: "tavern_feast_table".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 3],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "blacksmith_forge".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "smithy".into(),
                    "forge".into(),
                    "foundry".into(),
                    "armory".into(),
                    "workshop".into(),
                ],
                area_coverage_pct: [35.0, 48.0],
                forbid_flammable_rugs: true,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "smithy_forge".into(),
                        placement_mode: WallPlacementMode::ExteriorWallFocal,
                        count_range: [1, 1],
                        front_apron_m: 1.10,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "weapon_rack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "smithy_work_triangle".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "workshop_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_firewood".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "alchemist_apothecary".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "apothecary".into(),
                    "alchemy".into(),
                    "herbalist".into(),
                    "laboratory".into(),
                ],
                area_coverage_pct: [36.0, 48.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "herb_cabinet".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: true,
                        surface_clutter_profile: Some("alchemy_bench_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "curio_shelf".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: Some("alchemy_bench_clutter".into()),
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "alchemist_lab_island".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "alchemy_bench_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "library_study".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "library".into(),
                    "archive".into(),
                    "study".into(),
                    "scriptorium".into(),
                ],
                area_coverage_pct: [34.0, 46.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "bookcase".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [2, 3],
                        front_apron_m: 0.50,
                        required: true,
                        surface_clutter_profile: Some("scholar_desk_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "low_bench".into(),
                        placement_mode: WallPlacementMode::UnderWindowOk,
                        count_range: [1, 1],
                        front_apron_m: 0.40,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "scholar_reading_nook".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "scholar_desk_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 1],
                },
            },
        );

        room_archetypes.insert(
            "noble_hall".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "manor".into(),
                    "estate".into(),
                    "audience".into(),
                    "salon".into(),
                ],
                area_coverage_pct: [30.0, 42.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "tavern_hearth".into(),
                        placement_mode: WallPlacementMode::ExteriorWallFocal,
                        count_range: [1, 1],
                        front_apron_m: 1.10,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "curio_shelf".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: false,
                        surface_clutter_profile: Some("scholar_desk_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "weapon_rack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "dining_feast_cluster".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "tavern_feast_table".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [2, 3],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "peasant_home".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "residence".into(),
                    "bedroom".into(),
                    "cottage".into(),
                    "homestead".into(),
                    "cabin".into(),
                ],
                area_coverage_pct: [32.0, 44.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "cooking_hearth".into(),
                        placement_mode: WallPlacementMode::ExteriorWallFocal,
                        count_range: [1, 1],
                        front_apron_m: 1.10,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "bed_main".into(),
                        placement_mode: WallPlacementMode::DeepCorner,
                        count_range: [1, 1],
                        front_apron_m: 0.65,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "storage_chest".into(),
                        placement_mode: WallPlacementMode::EntryCorner,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "low_bench".into(),
                        placement_mode: WallPlacementMode::UnderWindowOk,
                        count_range: [1, 1],
                        front_apron_m: 0.40,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "hearth_living_circle".into(),
                    count_range: [1, 1],
                    required: false,
                }],
                layer3_default_surface_profile: "tavern_feast_table".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "kitchen_bakery".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "bakery".into(),
                    "kitchen".into(),
                    "pantry".into(),
                    "culinary".into(),
                ],
                area_coverage_pct: [38.0, 50.0],
                forbid_flammable_rugs: true,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "cooking_hearth".into(),
                        placement_mode: WallPlacementMode::ExteriorWallFocal,
                        count_range: [1, 1],
                        front_apron_m: 1.10,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "kitchen_hutch".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: false,
                        surface_clutter_profile: Some("tavern_feast_table".into()),
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "trestle_dining_cluster".into(),
                    count_range: [1, 1],
                    required: false,
                }],
                layer3_default_surface_profile: "tavern_feast_table".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "shop_market_interior".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "shop".into(),
                    "store".into(),
                    "boutique".into(),
                    "exchange".into(),
                    "counter".into(),
                ],
                area_coverage_pct: [38.0, 50.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "curio_shelf".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: true,
                        surface_clutter_profile: Some("merchant_counter_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "storage_chest".into(),
                        placement_mode: WallPlacementMode::UnderWindowOk,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "merchant_counter_bay".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "merchant_counter_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "temple_shrine".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "shrine".into(),
                    "temple".into(),
                    "sanctuary".into(),
                    "chapel".into(),
                    "monastery".into(),
                ],
                area_coverage_pct: [26.0, 38.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![WallAnchorRule {
                    role: "brazier_lamp".into(),
                    placement_mode: WallPlacementMode::WallSpan,
                    count_range: [1, 2],
                    front_apron_m: 0.45,
                    required: false,
                    surface_clutter_profile: None,
                }],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "shrine_altar_sanctum".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "scholar_desk_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [0, 1],
                },
            },
        );

        room_archetypes.insert(
            "guardhouse_barracks".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "barracks".into(),
                    "guardhouse".into(),
                    "watchpost".into(),
                    "gatehouse".into(),
                ],
                area_coverage_pct: [34.0, 46.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "weapon_rack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: true,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "bed_main".into(),
                        placement_mode: WallPlacementMode::DeepCorner,
                        count_range: [1, 1],
                        front_apron_m: 0.65,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "gong_bell".into(),
                        placement_mode: WallPlacementMode::EntryCorner,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "guard_briefing_cluster".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "scholar_desk_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "warehouse_cellar".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "warehouse".into(),
                    "cellar".into(),
                    "storehouse".into(),
                    "granary".into(),
                    "vault".into(),
                    "storage".into(),
                ],
                area_coverage_pct: [42.0, 55.0],
                forbid_flammable_rugs: true,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "warehouse_stack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [2, 4],
                        front_apron_m: 0.55,
                        required: true,
                        surface_clutter_profile: Some("workshop_clutter".into()),
                    },
                    WallAnchorRule {
                        role: "cask_rack".into(),
                        placement_mode: WallPlacementMode::DeepCorner,
                        count_range: [1, 1],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "warehouse_cargo_bay".into(),
                    count_range: [1, 1],
                    required: false,
                }],
                layer3_default_surface_profile: "workshop_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "bathhouse_courtyard".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "bathhouse".into(),
                    "courtyard".into(),
                    "atrium".into(),
                    "spa".into(),
                ],
                area_coverage_pct: [28.0, 40.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "washbasin_vanity".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.55,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "low_bench".into(),
                        placement_mode: WallPlacementMode::UnderWindowOk,
                        count_range: [1, 2],
                        front_apron_m: 0.45,
                        required: false,
                        surface_clutter_profile: None,
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "bathhouse_basin_court".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "tavern_feast_table".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "guild_hall".to_string(),
            RoomArchetypeRule {
                aliases: vec!["guild".into(), "office".into(), "council".into()],
                area_coverage_pct: [35.0, 46.0],
                forbid_flammable_rugs: false,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "bounty_board".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 1],
                        front_apron_m: 0.65,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "bookcase".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: false,
                        surface_clutter_profile: Some("scholar_desk_clutter".into()),
                    },
                ],
                layer2_vignettes: vec![
                    VignetteAssignmentRule {
                        template_id: "merchant_counter_bay".into(),
                        count_range: [1, 1],
                        required: false,
                    },
                    VignetteAssignmentRule {
                        template_id: "guard_briefing_cluster".into(),
                        count_range: [1, 1],
                        required: true,
                    },
                ],
                layer3_default_surface_profile: "scholar_desk_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: Some("floor_rug".into()),
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 3],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        room_archetypes.insert(
            "harbor_customs_dock".to_string(),
            RoomArchetypeRule {
                aliases: vec![
                    "dock".into(),
                    "wharf".into(),
                    "boathouse".into(),
                    "customs".into(),
                ],
                area_coverage_pct: [38.0, 50.0],
                forbid_flammable_rugs: true,
                layer1_wall_anchors: vec![
                    WallAnchorRule {
                        role: "dock_rack".into(),
                        placement_mode: WallPlacementMode::WallSpan,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: false,
                        surface_clutter_profile: None,
                    },
                    WallAnchorRule {
                        role: "warehouse_stack".into(),
                        placement_mode: WallPlacementMode::DeepCorner,
                        count_range: [1, 2],
                        front_apron_m: 0.50,
                        required: false,
                        surface_clutter_profile: Some("workshop_clutter".into()),
                    },
                ],
                layer2_vignettes: vec![VignetteAssignmentRule {
                    template_id: "merchant_counter_bay".into(),
                    count_range: [1, 1],
                    required: true,
                }],
                layer3_default_surface_profile: "merchant_counter_clutter".into(),
                layer4_decor: Layer4DecorRule {
                    rug_role: None,
                    wall_hanging_roles: vec!["wall_hanging".into()],
                    wall_hanging_count_range: [1, 2],
                    corner_clutter_roles: vec!["corner_clutter".into()],
                    corner_clutter_count_range: [1, 2],
                },
            },
        );

        let mut curb_districts = BTreeMap::new();
        for &(dist, stride) in &[
            ("zone_a_harbor", 12.0),
            ("zone_b_market", 12.0),
            ("zone_c_hydro", 14.0),
            ("zone_d_inner", 14.0),
            ("zone_e_guild", 12.0),
            ("zone_f_citadel", 16.0),
            ("zone_w_outskirts", 16.0),
        ] {
            curb_districts.insert(
                dist.to_string(),
                serde_json::json!({
                    "stride_m": stride,
                    "lamp_role": "curb_lamp",
                    "planter_role": "curb_planter",
                    "bench_role": "curb_bench",
                    "drain_role": "storm_drain"
                }),
            );
        }

        Self {
            schema_version: 1,
            rules_revision: "2026.12.22-prop-grammar-v1".to_string(),
            global_constraints: GlobalConstraints::default(),
            role_pools,
            vignette_templates,
            surface_clutter_profiles,
            room_archetypes,
            exterior_zones: ExteriorZonesRules {
                curb_rhythm: CurbRhythmRules {
                    stride_range_m: [12.0, 16.0],
                    road_clearance_m: 0.80,
                    districts: curb_districts,
                },
                facade_alcoves: serde_json::json!({
                    "flank_role": "curb_planter",
                    "sign_role": "facade_sign",
                    "awning_role": "facade_awning",
                    "alley_role": "facade_alley"
                }),
                plaza_market: serde_json::json!({
                    "centerpiece_role": "plaza_centerpiece",
                    "promenade_bench_role": "curb_bench",
                    "promenade_planter_role": "curb_planter",
                    "stall_role": "market_stall",
                    "cafe_role": "cafe_table_set",
                    "portal_board_role": "bounty_board"
                }),
                harbor_industrial: serde_json::json!({
                    "bollard_role": "harbor_bollard",
                    "rope_role": "rope_coil",
                    "lamp_role": "harbor_lamp",
                    "hoist_role": "harbor_hoist",
                    "cargo_role": "harbor_cargo"
                }),
                wilderness: serde_json::json!({
                    "campfire_role": "wilds_campfire",
                    "cot_role": "wilds_cot",
                    "cart_role": "wilds_cart",
                    "signpost_role": "wilds_signpost",
                    "cairn_role": "wilds_cairn",
                    "trough_role": "wilds_trough",
                    "boulder_role": "wilds_boulder",
                    "forage_role": "wilds_forage"
                }),
            },
        }
    }
}

impl PropSurfaceIndex {
    /// Canonical default surface/bounds/socket metadata covering verified catalog IDs from the spec.
    pub fn canonical_default() -> Self {
        let mut entries = BTreeMap::new();

        let mut add = |meta: PropSurfaceMeta| {
            entries.insert(meta.entry_id.clone(), meta);
        };

        // Tables & desks
        add(PropSurfaceMeta {
            entry_id: "c1_furn_trestle_feast_dining_table".into(),
            bounds_min: [-1.0, 0.0, -0.456],
            bounds_max: [1.0, 0.832, 0.456],
            integrated_seating: false,
            surface_policy: SurfacePolicy::AtomicPorts,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["table".into(), "dining".into()],
            approach_sockets: vec![
                ApproachSocketMeta {
                    id: "feast_south_west".into(),
                    pos: [-0.448, 0.0, 0.948],
                    yaw: std::f64::consts::PI,
                },
                ApproachSocketMeta {
                    id: "feast_south_east".into(),
                    pos: [0.448, 0.0, 0.948],
                    yaw: std::f64::consts::PI,
                },
                ApproachSocketMeta {
                    id: "feast_north_west".into(),
                    pos: [-0.448, 0.0, -0.948],
                    yaw: 0.0,
                },
                ApproachSocketMeta {
                    id: "feast_north_east".into(),
                    pos: [0.448, 0.0, -0.948],
                    yaw: 0.0,
                },
            ],
            surfaces: vec![
                SurfacePortMeta {
                    port_id: "surface_place_south_west".into(),
                    kind: "surface".into(),
                    at: [-0.448, 0.832, 0.224],
                    clearance_m: [0.56, 0.42, 0.34],
                    accepts: vec![
                        "plate".into(),
                        "bowl".into(),
                        "mug".into(),
                        "food_platter".into(),
                        "small_item".into(),
                        "light".into(),
                    ],
                },
                SurfacePortMeta {
                    port_id: "surface_place_south_east".into(),
                    kind: "surface".into(),
                    at: [0.448, 0.832, 0.224],
                    clearance_m: [0.56, 0.42, 0.34],
                    accepts: vec![
                        "plate".into(),
                        "bowl".into(),
                        "mug".into(),
                        "food_platter".into(),
                        "small_item".into(),
                        "light".into(),
                    ],
                },
                SurfacePortMeta {
                    port_id: "surface_place_north_center".into(),
                    kind: "surface".into(),
                    at: [0.0, 0.832, -0.16],
                    clearance_m: [0.90, 0.45, 0.36],
                    accepts: vec![
                        "plate".into(),
                        "food_platter".into(),
                        "small_item".into(),
                        "light".into(),
                    ],
                },
            ],
        });

        add(PropSurfaceMeta {
            entry_id: "c8_fest_autumn_tasting_banquet_table".into(),
            bounds_min: [-1.25, 0.0, -0.50],
            bounds_max: [1.25, 0.84, 0.50],
            integrated_seating: false,
            surface_policy: SurfacePolicy::FlatTopFallback,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["table".into(), "banquet".into()],
            approach_sockets: vec![ApproachSocketMeta {
                id: "banquet_front".into(),
                pos: [0.0, 0.0, 1.05],
                yaw: std::f64::consts::PI,
            }],
            surfaces: Vec::new(),
        });

        add(PropSurfaceMeta {
            entry_id: "c3_it_furn_ironbound_pine_feast_bench_table".into(),
            bounds_min: [-0.95, 0.0, -0.78],
            bounds_max: [0.95, 0.82, 0.78],
            integrated_seating: true,
            surface_policy: SurfacePolicy::FlatTopFallback,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["table".into(), "integrated_seating".into()],
            approach_sockets: vec![ApproachSocketMeta {
                id: "bench_entry".into(),
                pos: [0.0, 0.0, 1.15],
                yaw: std::f64::consts::PI,
            }],
            surfaces: Vec::new(),
        });

        add(PropSurfaceMeta {
            entry_id: "c6_home_patio_tea_table".into(),
            bounds_min: [-0.45, 0.0, -0.45],
            bounds_max: [0.45, 0.74, 0.45],
            integrated_seating: false,
            surface_policy: SurfacePolicy::FlatTopFallback,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: false,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["table".into(), "tea".into()],
            approach_sockets: Vec::new(),
            surfaces: Vec::new(),
        });

        add(PropSurfaceMeta {
            entry_id: "c9_exh_parasol_cafe_table_set".into(),
            bounds_min: [-0.95, 0.0, -0.95],
            bounds_max: [0.95, 2.35, 0.95],
            integrated_seating: true,
            surface_policy: SurfacePolicy::AtomicPorts,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["cafe".into(), "integrated_seating".into()],
            approach_sockets: Vec::new(),
            surfaces: vec![SurfacePortMeta {
                port_id: "cafe_table_top".into(),
                kind: "surface".into(),
                at: [0.0, 0.76, 0.0],
                clearance_m: [0.72, 0.45, 0.72],
                accepts: vec!["plate".into(), "food_platter".into(), "small_item".into(), "light".into()],
            }],
        });

        // Chairs & benches
        add(PropSurfaceMeta {
            entry_id: "c6_home_rattan_rocking_chair".into(),
            bounds_min: [-0.30, 0.0, -0.32],
            bounds_max: [0.30, 0.88, 0.32],
            integrated_seating: false,
            surface_policy: SurfacePolicy::None,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["chair".into(), "seat".into()],
            approach_sockets: Vec::new(),
            surfaces: Vec::new(),
        });
        add(PropSurfaceMeta {
            entry_id: "c10_urb_stoneslab_alley_bench".into(),
            bounds_min: [-0.65, 0.0, -0.26],
            bounds_max: [0.65, 0.52, 0.26],
            integrated_seating: false,
            surface_policy: SurfacePolicy::None,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["bench".into(), "low_seat".into()],
            approach_sockets: Vec::new(),
            surfaces: Vec::new(),
        });
        add(PropSurfaceMeta {
            entry_id: "c9_exh_wrought_seaview_bench".into(),
            bounds_min: [-0.72, 0.0, -0.30],
            bounds_max: [0.72, 0.84, 0.30],
            integrated_seating: false,
            surface_policy: SurfacePolicy::None,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["bench".into(), "seat".into()],
            approach_sockets: Vec::new(),
            surfaces: Vec::new(),
        });

        // Counters & desks
        add(PropSurfaceMeta {
            entry_id: "c1_furn_oak_abacus_shop_counter".into(),
            bounds_min: [-0.90, 0.0, -0.38],
            bounds_max: [0.90, 0.992, 0.38],
            integrated_seating: false,
            surface_policy: SurfacePolicy::AtomicPorts,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["counter".into(), "shop".into()],
            approach_sockets: vec![ApproachSocketMeta {
                id: "customer_front".into(),
                pos: [0.0, 0.0, 0.92],
                yaw: std::f64::consts::PI,
            }],
            surfaces: vec![
                SurfacePortMeta {
                    port_id: "surface_trade_center".into(),
                    kind: "surface".into(),
                    at: [0.0, 0.992, 0.0],
                    clearance_m: [0.80, 0.45, 0.48],
                    accepts: vec!["coin".into(), "book".into(), "scroll".into(), "small_item".into(), "light".into()],
                },
                SurfacePortMeta {
                    port_id: "display_front_left".into(),
                    kind: "display".into(),
                    at: [-0.55, 0.992, 0.0],
                    clearance_m: [0.46, 0.45, 0.44],
                    accepts: vec!["coin".into(), "book".into(), "small_item".into(), "food_platter".into()],
                },
            ],
        });

        add(PropSurfaceMeta {
            entry_id: "c1_furn_ironwood_riveted_bar_counter".into(),
            bounds_min: [-1.05, 0.0, -0.40],
            bounds_max: [1.05, 1.02, 0.40],
            integrated_seating: false,
            surface_policy: SurfacePolicy::FlatTopFallback,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["counter".into(), "bar".into()],
            approach_sockets: vec![ApproachSocketMeta {
                id: "bar_front".into(),
                pos: [0.0, 0.0, 0.95],
                yaw: std::f64::consts::PI,
            }],
            surfaces: Vec::new(),
        });

        add(PropSurfaceMeta {
            entry_id: "c3_ms_furn_royal_seal_oak_high_desk".into(),
            bounds_min: [-0.70, 0.0, -0.38],
            bounds_max: [0.70, 0.82, 0.38],
            integrated_seating: false,
            surface_policy: SurfacePolicy::FlatTopFallback,
            has_fluid_containers: false,
            is_baked: true,
            is_interactive: true,
            dry_fluid_only: true,
            stripped_static_water_voxels: 0,
            world_bake_route: "world_glb".into(),
            tags: vec!["desk".into()],
            approach_sockets: vec![ApproachSocketMeta {
                id: "desk_front".into(),
                pos: [0.0, 0.0, 0.88],
                yaw: std::f64::consts::PI,
            }],
            surfaces: Vec::new(),
        });

        // Hearths, forges, ovens, workbenches
        for &(id, hx, h, hz, is_fluid, policy) in &[
            ("c1_furn_roasting_spit_tavern_hearth", 0.95, 2.15, 0.50, false, SurfacePolicy::None),
            ("c5_furn_masonry_fireplace_irons_log_basket", 0.85, 2.05, 0.45, false, SurfacePolicy::None),
            ("c1_furn_masonry_copperpot_cooking_hearth", 0.78, 1.85, 0.45, false, SurfacePolicy::None),
            ("c4_ms_furn_brick_dome_bread_oven", 0.82, 1.75, 0.55, false, SurfacePolicy::None),
            ("c11_mch_twin_gear_bellows_forge", 0.90, 2.00, 0.55, false, SurfacePolicy::None),
            ("c5_furn_smithy_leather_bellows_coal_forge", 0.85, 1.90, 0.50, false, SurfacePolicy::None),
            ("c1_furn_dwarven_bellows_forge_anvil", 0.50, 0.92, 0.36, false, SurfacePolicy::None),
            ("c4_ca_furn_basalt_quenching_oil_trough", 0.45, 0.76, 0.32, true, SurfacePolicy::None),
            ("c1_furn_clockwork_alchemical_workbench", 0.85, 0.94, 0.42, false, SurfacePolicy::FlatTopFallback),
            ("c5_furn_alchemist_alembic_rainbow_vials_bench", 0.82, 0.92, 0.40, false, SurfacePolicy::FlatTopFallback),
            ("c1_furn_apothecary_herb_drawer_cabinet", 0.75, 1.95, 0.34, false, SurfacePolicy::None),
            ("c5_furn_apothecary_rafter_herb_drying_frame", 0.72, 1.85, 0.32, false, SurfacePolicy::None),
            ("c5_furn_scholar_bookcase_scattered_scrolls", 0.78, 2.10, 0.32, false, SurfacePolicy::None),
            ("c8_shop_furn_stepped_book_wall", 0.85, 2.15, 0.34, false, SurfacePolicy::None),
            ("c6_home_hearthside_bookcase", 0.65, 1.80, 0.30, false, SurfacePolicy::None),
            ("c1_furn_tiered_curio_display_shelf", 0.70, 1.82, 0.34, false, SurfacePolicy::None),
            ("c10_urb_cloth_bolt_upright_rack", 0.68, 1.65, 0.36, false, SurfacePolicy::None),
            ("c4_it_furn_halberd_shield_armory_stand", 0.65, 1.95, 0.32, false, SurfacePolicy::None),
            ("c4_ms_furn_heraldic_lance_armor_rack", 0.68, 2.00, 0.34, false, SurfacePolicy::None),
            ("c5_furn_tavern_double_cask_tankard_rack", 0.72, 1.45, 0.40, false, SurfacePolicy::None),
            ("c5_furn_kitchen_hanging_copper_pans_hutch", 0.75, 1.90, 0.36, false, SurfacePolicy::None),
            ("c5_furn_bakery_tiered_pastry_cooling_rack", 0.68, 1.70, 0.36, false, SurfacePolicy::None),
            ("c5_furn_larder_waxed_cheese_cured_ham_rack", 0.70, 1.80, 0.36, false, SurfacePolicy::None),
            ("c1_furn_pine_traveler_bunk_bed", 0.95, 1.85, 0.55, false, SurfacePolicy::None),
            ("c1_furn_morningstar_canopy_four_poster_bed", 1.05, 2.10, 0.75, false, SurfacePolicy::None),
            ("c1_furn_mithril_clasped_camphor_chest", 0.52, 0.62, 0.32, false, SurfacePolicy::FlatTopFallback),
            ("c5_furn_entryway_cloak_lantern_boot_bench", 0.65, 0.85, 0.30, false, SurfacePolicy::None),
            ("c5_furn_inn_copper_washbasin_mirror_vanity", 0.52, 1.55, 0.32, true, SurfacePolicy::None),
            ("c10_run_bluestone_fruit_altar", 0.75, 1.05, 0.45, false, SurfacePolicy::FlatTopFallback),
            ("c6_lab_astrolabe_brass_altar", 0.70, 1.15, 0.45, false, SurfacePolicy::FlatTopFallback),
            ("c3_ca_furn_geothermal_slag_brazier_lamp", 0.34, 1.35, 0.34, false, SurfacePolicy::None),
            ("c10_run_stone_hand_brazier", 0.32, 1.15, 0.32, false, SurfacePolicy::None),
            ("c8_shop_furn_tactical_sand_table", 0.90, 0.88, 0.62, false, SurfacePolicy::FlatTopFallback),
            ("c10_urb_nightwatch_brass_gong", 0.48, 1.65, 0.30, false, SurfacePolicy::None),
            ("c10_urb_roped_cargo_crate_pile", 0.68, 1.10, 0.52, false, SurfacePolicy::FlatTopFallback),
            ("c10_urb_burlap_grain_pallet", 0.70, 0.95, 0.55, false, SurfacePolicy::FlatTopFallback),
            ("c10_urb_oak_ale_cask_stack", 0.65, 1.15, 0.48, false, SurfacePolicy::None),
            ("c10_urb_twowheel_plank_handcart", 0.78, 0.90, 0.52, false, SurfacePolicy::FlatTopFallback),
            ("c10_urb_octagonal_water_basin", 0.90, 0.82, 0.90, true, SurfacePolicy::None),
            ("c6_home_bluestone_water_trough", 0.68, 0.65, 0.38, true, SurfacePolicy::None),
            ("c9_exh_carved_compass_fountain", 1.35, 1.85, 1.35, true, SurfacePolicy::None),
            ("c10_urb_windlass_street_well", 0.95, 2.25, 0.95, true, SurfacePolicy::None),
            ("c10_urb_salted_fish_drying_rack", 0.72, 1.60, 0.36, false, SurfacePolicy::None),
            ("c6_home_net_drying_rack", 0.75, 1.65, 0.36, false, SurfacePolicy::None),
            ("c10_cst_bamboo_crabpot_stack", 0.52, 0.95, 0.45, false, SurfacePolicy::None),
            ("c9_exh_grand_guild_bounty_board", 0.95, 2.15, 0.30, false, SurfacePolicy::None),
            ("c8_art_goldthread_brocade_rug", 1.15, 0.02, 0.85, false, SurfacePolicy::None),
            ("c5_furn_heraldic_tapestry_polearm_rack", 0.55, 0.85, 0.08, false, SurfacePolicy::None),
            ("c10_urb_gooseneck_wall_sconce", 0.16, 0.35, 0.22, false, SurfacePolicy::None),
            ("c10_urb_archway_bunting_banner", 0.65, 0.48, 0.08, false, SurfacePolicy::None),
            ("c11_col_amber_butterfly_frame", 0.26, 0.34, 0.06, false, SurfacePolicy::None),
            ("c8_str_firewood_stack_corner", 0.38, 0.62, 0.32, false, SurfacePolicy::None),
            ("c10_urb_tinbucket_yoke_set", 0.36, 0.55, 0.28, true, SurfacePolicy::None),
            // Exterior fixtures
            ("c10_urb_twinarm_iron_lamppost", 0.30, 3.20, 0.30, false, SurfacePolicy::None),
            ("c9_exh_castiron_promenade_lamp", 0.28, 3.10, 0.28, false, SurfacePolicy::None),
            ("c10_urb_brass_windproof_lamp", 0.26, 2.65, 0.26, false, SurfacePolicy::None),
            ("c10_urb_claypot_geranium_box", 0.40, 0.65, 0.28, false, SurfacePolicy::None),
            ("c10_urb_stone_step_planter_pair", 0.44, 0.72, 0.32, false, SurfacePolicy::None),
            ("c10_urb_bluestone_low_bollard", 0.20, 0.78, 0.20, false, SurfacePolicy::None),
            ("c10_urb_irongrate_storm_drain", 0.32, 0.04, 0.24, false, SurfacePolicy::None),
            ("c9_exh_wrought_shop_signpost", 0.30, 2.35, 0.24, false, SurfacePolicy::None),
            ("c9_exh_tavern_tankard_signrack", 0.30, 2.30, 0.24, false, SurfacePolicy::None),
            ("c10_urb_stepped_cap_notice_pillar", 0.38, 2.10, 0.38, false, SurfacePolicy::None),
            ("c10_urb_striped_market_awning", 0.95, 2.30, 0.55, false, SurfacePolicy::None),
            ("c10_urb_rainwater_copper_vat", 0.42, 0.92, 0.42, true, SurfacePolicy::None),
            ("c9_exh_quay_bronze_bollard", 0.22, 0.70, 0.22, false, SurfacePolicy::None),
            ("c6_home_mooring_wood_post", 0.22, 0.88, 0.22, false, SurfacePolicy::None),
            ("c9_exh_dockside_jib_hoist", 0.90, 3.40, 0.75, false, SurfacePolicy::None),
            ("c10_rdw_mountain_windbreak_hearth", 0.62, 0.75, 0.55, false, SurfacePolicy::None),
            ("c11_trp_wounded_rest_field_cot", 0.90, 0.55, 0.42, false, SurfacePolicy::None),
            ("c10_rdw_fourway_wood_signpost", 0.30, 2.45, 0.30, false, SurfacePolicy::None),
            ("c5_bio_roadside_moss_cairn_wayshrine", 0.45, 1.25, 0.45, false, SurfacePolicy::None),
            ("c10_alp_red_moss_boulder_pile", 0.65, 0.70, 0.55, false, SurfacePolicy::None),
        ] {
            let approach = if id == "c1_furn_dwarven_bellows_forge_anvil"
                || id == "c1_furn_clockwork_alchemical_workbench"
                || id == "c10_run_bluestone_fruit_altar"
            {
                vec![ApproachSocketMeta {
                    id: "work_front".into(),
                    pos: [0.0, 0.0, hz + 0.55],
                    yaw: std::f64::consts::PI,
                }]
            } else {
                Vec::new()
            };
            add(PropSurfaceMeta {
                entry_id: id.to_string(),
                bounds_min: [-hx, 0.0, -hz],
                bounds_max: [hx, h, hz],
                integrated_seating: false,
                surface_policy: policy,
                has_fluid_containers: is_fluid,
                is_baked: true,
                is_interactive: !approach.is_empty(),
                dry_fluid_only: true,
                stripped_static_water_voxels: 0,
                world_bake_route: "world_glb".into(),
                tags: vec!["fixture".into()],
                approach_sockets: approach,
                surfaces: Vec::new(),
            });
        }

        // Market stalls WITH explicit `atomicSpec` surface ports for Layer 3 packing!
        for &stall_id in &[
            "c10_urb_slanted_veggie_stall",
            "c10_urb_bamboo_redfruit_stand",
            "c8_str_flatbread_soup_stall",
        ] {
            add(PropSurfaceMeta {
                entry_id: stall_id.to_string(),
                bounds_min: [-1.05, 0.0, -0.55],
                bounds_max: [1.05, 2.25, 0.55],
                integrated_seating: false,
                surface_policy: SurfacePolicy::AtomicPorts,
                has_fluid_containers: false,
                is_baked: true,
                is_interactive: true,
                dry_fluid_only: true,
                stripped_static_water_voxels: 0,
                world_bake_route: "world_glb".into(),
                tags: vec!["market_stall".into()],
                approach_sockets: vec![ApproachSocketMeta {
                    id: "stall_customer".into(),
                    pos: [0.0, 0.0, 1.05],
                    yaw: std::f64::consts::PI,
                }],
                surfaces: vec![
                    SurfacePortMeta {
                        port_id: "stall_deck_left".into(),
                        kind: "display".into(),
                        at: [-0.46, 0.88, 0.0],
                        clearance_m: [0.76, 0.52, 0.64],
                        accepts: vec!["plate".into(), "food_platter".into(), "small_item".into(), "light".into()],
                    },
                    SurfacePortMeta {
                        port_id: "stall_deck_right".into(),
                        kind: "display".into(),
                        at: [0.46, 0.88, 0.0],
                        clearance_m: [0.76, 0.52, 0.64],
                        accepts: vec!["plate".into(), "food_platter".into(), "small_item".into(), "light".into()],
                    },
                ],
            });
        }

        // Tabletop / Layer 3 / corner micro-props
        for &(id, hx, h, hz, is_fluid, tags) in &[
            ("c6_feast_wheat_ear_round_boule", 0.13, 0.12, 0.13, false, &["plate", "food_platter", "small_item"][..]),
            ("c6_feast_cinnamon_apple_lattice_pie", 0.14, 0.10, 0.14, false, &["plate", "food_platter", "small_item"][..]),
            ("c11_snk_honey_oat_trailcake", 0.12, 0.09, 0.12, false, &["plate", "food_platter", "small_item"][..]),
            ("pi_item_lantern_small", 0.09, 0.24, 0.09, false, &["light", "small_item"][..]),
            ("pi_item_parchment_sheet", 0.12, 0.03, 0.10, false, &["scroll", "book", "small_item"][..]),
            ("pi_item_ledger_book", 0.13, 0.06, 0.10, false, &["book", "scroll", "small_item"][..]),
            ("c11_col_parchment_map_scrollcase", 0.14, 0.09, 0.08, false, &["scroll", "book", "small_item"][..]),
            ("pi_item_potion_bottle", 0.07, 0.18, 0.07, true, &["bottle", "potion", "small_item"][..]),
            ("pi_item_apothecary_jar", 0.08, 0.19, 0.08, true, &["jar", "potion", "small_item"][..]),
            ("pi_item_herb_bundle", 0.11, 0.09, 0.09, false, &["herb", "small_item"][..]),
            ("pi_item_coin_pouch", 0.08, 0.11, 0.08, false, &["coin", "small_item"][..]),
            ("pi_item_rope_coil", 0.18, 0.14, 0.18, false, &["rope", "small_item"][..]),
            ("pi_item_wooden_bucket", 0.17, 0.30, 0.17, true, &["bucket", "small_item"][..]),
            ("pi_item_ale_cask", 0.22, 0.44, 0.22, true, &["cask", "barrel"][..]),
            ("pi_item_cargo_crate", 0.24, 0.38, 0.24, false, &["crate", "small_item"][..]),
            ("pi_item_grain_sack", 0.22, 0.42, 0.20, false, &["sack"][..]),
        ] {
            add(PropSurfaceMeta {
                entry_id: id.to_string(),
                bounds_min: [-hx, 0.0, -hz],
                bounds_max: [hx, h, hz],
                integrated_seating: false,
                surface_policy: SurfacePolicy::None,
                has_fluid_containers: is_fluid,
                is_baked: true,
                is_interactive: true,
                dry_fluid_only: true,
                stripped_static_water_voxels: 0,
                world_bake_route: "world_glb".into(),
                tags: tags.iter().map(|t| (*t).to_string()).collect(),
                approach_sockets: Vec::new(),
                surfaces: Vec::new(),
            });
        }

        Self {
            schema_version: 1,
            entries,
        }
    }
}

/// Parse and strictly validate a `prop_placement_rules.json` document.
pub fn parse_rules_json(json_str: &str) -> Result<PropPlacementRules, RulesError> {
    let rules: PropPlacementRules =
        serde_json::from_str(json_str).map_err(|e| RulesError::JsonParse(e.to_string()))?;
    validate_rules(&rules)?;
    Ok(rules)
}

#[derive(Debug, Deserialize)]
struct RawPropSurfaceMeta {
    #[serde(flatten)]
    base: PropSurfaceMeta,
    #[serde(default)]
    category: String,
    #[serde(default)]
    slot: String,
    #[serde(default)]
    size_class: String,
}

#[derive(Debug, Deserialize)]
struct RawPropSurfaceIndex {
    #[serde(default = "default_raw_schema_version")]
    schema_version: u32,
    #[serde(default)]
    entries: BTreeMap<String, RawPropSurfaceMeta>,
}

fn default_raw_schema_version() -> u32 {
    1
}

fn derive_semantic_tags(entry_id: &str, category: &str, slot: &str, size_class: &str) -> Vec<String> {
    let mut tags: BTreeSet<String> = BTreeSet::new();
    let id_l = entry_id.to_ascii_lowercase();
    let cat_l = category.trim().to_ascii_lowercase();
    let slot_l = slot.trim().to_ascii_lowercase();
    let sz_l = size_class.trim().to_ascii_lowercase();

    if !cat_l.is_empty() {
        tags.insert(cat_l.clone());
    }
    if !slot_l.is_empty() {
        tags.insert(slot_l.clone());
    }
    if let Some(stem) = id_l.strip_prefix("pi_item_") {
        tags.insert(stem.to_string());
    }
    for tok in id_l.split('_') {
        if tok.len() >= 3 && !tok.chars().all(|c| c.is_ascii_digit()) {
            tags.insert(tok.to_string());
        }
    }
    if sz_l == "tiny" || sz_l == "small" || id_l.starts_with("pi_item_") {
        tags.insert("small_item".into());
        tags.insert("small_prop".into());
    }

    let push_all = |set: &mut BTreeSet<String>, list: &[&str]| {
        for &item in list {
            set.insert(item.to_string());
        }
    };

    if cat_l == "dish_tableware" || id_l.contains("_feast_") || id_l.contains("_snk_") {
        push_all(
            &mut tags,
            &[
                "plate",
                "bowl",
                "dish",
                "food_platter",
                "food_plate",
                "serving_bowl",
                "bread",
                "baked_bread",
                "bread_loaf",
                "flatbread",
                "pastry",
                "pastry_stand",
                "soup",
                "stew",
                "cutlery",
                "small_item",
            ],
        );
        if id_l.contains("carafe")
            || id_l.contains("claret")
            || id_l.contains("tea")
            || id_l.contains("mug")
            || id_l.contains("ale")
            || id_l.contains("wine")
        {
            push_all(
                &mut tags,
                &[
                    "drink",
                    "cup",
                    "mug",
                    "goblet",
                    "teacup",
                    "tankard",
                    "ale_tankard",
                    "bottle",
                    "wine_bottle",
                    "decanter",
                    "tavern_pitcher",
                ],
            );
        }
    }
    if id_l.contains("lantern") || id_l.contains("candle") || id_l.contains("candelabra") || slot_l == "lighting" {
        push_all(
            &mut tags,
            &[
                "light",
                "lantern",
                "lantern_small",
                "deck_lantern",
                "candle",
                "candlestick",
                "candelabra",
                "centerpiece",
            ],
        );
    }
    if id_l.contains("parchment")
        || id_l.contains("scroll")
        || id_l.contains("book")
        || id_l.contains("ledger")
        || id_l.contains("inkwell")
        || id_l.contains("wax_seal")
        || id_l.contains("logbook")
    {
        push_all(
            &mut tags,
            &[
                "book",
                "used_book",
                "ledger",
                "ledger_book",
                "cargo_ledger",
                "tally_ledger",
                "parchment",
                "parchment_sheet",
                "scroll",
                "document",
                "letter",
                "inkwell",
                "wax_seal",
                "wax_seal_kit",
                "quill",
                "bounty_slip",
            ],
        );
    }
    if id_l.contains("potion")
        || id_l.contains("bottle")
        || id_l.contains("jar")
        || id_l.contains("herb")
        || id_l.contains("magnifying")
        || id_l.contains("hourglass")
    {
        push_all(
            &mut tags,
            &[
                "bottle",
                "potion",
                "drink",
                "flask",
                "alchemy_flask",
                "wine_bottle",
                "jar",
                "apothecary_jar",
                "clay_jar",
                "essence_jar",
                "herb",
                "dried_flowers",
                "alchemical_tool",
                "magnifying_glass",
                "antique_curio",
                "curio",
                "curio_item",
            ],
        );
    }
    if id_l.contains("coin") {
        push_all(
            &mut tags,
            &["coin", "coin_pouch", "coin_box", "coin_tray", "coin_cup"],
        );
    }
    if id_l.contains("crate") || id_l.contains("sack") || id_l.contains("parcel") || id_l.contains("basket") {
        push_all(
            &mut tags,
            &[
                "crate",
                "cargo_crate",
                "sack",
                "burlap_sack",
                "supply_sack",
                "parcel",
                "small_parcel",
                "basket",
                "produce_basket",
                "wicker_basket",
                "fruit_basket",
                "fruit",
                "red_fruit",
            ],
        );
    }
    if id_l.contains("cask") || id_l.contains("barrel") {
        push_all(
            &mut tags,
            &[
                "cask",
                "ale_cask",
                "barrel",
                "trade_barrel",
                "vintage_keg",
                "drink",
                "ale_tankard",
                "tankard",
                "mug",
            ],
        );
    }
    if id_l.contains("rope") {
        push_all(&mut tags, &["rope", "rope_coil"]);
    }
    if id_l.contains("bucket") || id_l.contains("watering_can") {
        push_all(&mut tags, &["bucket", "copper_pail"]);
    }
    if cat_l == "relic"
        || id_l.contains("meiping")
        || id_l.contains("armillary")
        || id_l.contains("incense")
        || id_l.contains("porcelain")
        || id_l.contains("gaiwan")
    {
        push_all(
            &mut tags,
            &[
                "relic",
                "curio",
                "curio_item",
                "antique_curio",
                "artisan_curio",
                "ceramic",
                "ceramic_vase",
                "ceramic_vessel",
                "porcelain",
                "porcelain_bowl",
                "teapot",
                "teacup",
                "incense",
                "offering",
                "centerpiece",
            ],
        );
    }
    if cat_l == "weapon_tool"
        || id_l.contains("pick")
        || id_l.contains("compass")
        || id_l.contains("sword")
        || id_l.contains("shield")
        || id_l.contains("warhammer")
    {
        push_all(
            &mut tags,
            &[
                "weapon",
                "tool",
                "crafting_tool",
                "geology_pick",
                "geology_tool",
                "compass",
                "copperanvil",
                "broadsword",
                "dagger",
                "buckler",
            ],
        );
    }

    tags.into_iter().collect()
}

/// Backfill entry IDs and semantic tabletop tags for compact surface index exports.
pub fn parse_surface_index_json(json_str: &str) -> Result<PropSurfaceIndex, RulesError> {
    let raw: RawPropSurfaceIndex =
        serde_json::from_str(json_str).map_err(|e| RulesError::JsonParse(e.to_string()))?;
    if raw.schema_version != 1 {
        return Err(RulesError::UnsupportedSchemaVersion {
            found: raw.schema_version,
        });
    }
    let mut entries = BTreeMap::new();
    for (id, item) in raw.entries {
        let mut meta = item.base;
        if meta.entry_id.trim().is_empty() {
            meta.entry_id = id.clone();
        }
        if meta.tags.is_empty()
            && (!item.category.is_empty() || !item.slot.is_empty() || !item.size_class.is_empty())
        {
            meta.tags = derive_semantic_tags(&id, &item.category, &item.slot, &item.size_class);
        }
        entries.insert(id, meta);
    }
    Ok(PropSurfaceIndex {
        schema_version: raw.schema_version,
        entries,
    })
}

/// Validate all schema & physical invariants on a `PropPlacementRules` instance.
pub fn validate_rules(rules: &PropPlacementRules) -> Result<(), RulesError> {
    if rules.schema_version != 1 {
        return Err(RulesError::UnsupportedSchemaVersion {
            found: rules.schema_version,
        });
    }
    if rules.rules_revision.trim().is_empty() {
        return Err(RulesError::EmptyRulesRevision);
    }
    let gc = &rules.global_constraints;
    if gc.door_swing_clearance_radius_m < 1.25 {
        return Err(RulesError::InvalidConstraint(
            "door_swing_clearance_radius_m must be >= 1.25".into(),
        ));
    }
    if gc.exterior_door_keepout_radius_m < 1.25 {
        return Err(RulesError::InvalidConstraint(
            "exterior_door_keepout_radius_m must be >= 1.25".into(),
        ));
    }
    if gc.escape_corridor_width_m < 0.90 {
        return Err(RulesError::InvalidConstraint(
            "escape_corridor_width_m must be >= 0.90".into(),
        ));
    }
    if gc.road_carriageway_clearance_m < 0.80 {
        return Err(RulesError::InvalidConstraint(
            "road_carriageway_clearance_m must be >= 0.80".into(),
        ));
    }
    if gc.max_static_draw_calls_per_district == 0 || gc.max_static_draw_calls_per_district > 5 {
        return Err(RulesError::InvalidConstraint(
            "max_static_draw_calls_per_district must be in 1..=5".into(),
        ));
    }
    if gc.interior_dehydrate_radius_m <= gc.interior_hydrate_radius_m {
        return Err(RulesError::InvalidConstraint(
            "interior_dehydrate_radius_m must exceed interior_hydrate_radius_m".into(),
        ));
    }
    if gc.wall_decor_height_band_m[0] >= gc.wall_decor_height_band_m[1] {
        return Err(RulesError::InvalidConstraint(
            "wall_decor_height_band_m[0] must be < [1]".into(),
        ));
    }
    if rules.room_archetypes.len() < 12 {
        return Err(RulesError::TooFewArchetypes {
            found: rules.room_archetypes.len(),
        });
    }

    let check_role = |owner: &str, role: &str| -> Result<(), RulesError> {
        match rules.role_pools.get(role) {
            Some(pool) if !pool.is_empty() => Ok(()),
            _ => Err(RulesError::UnknownRolePool {
                owner: owner.to_string(),
                role: role.to_string(),
            }),
        }
    };

    // Validate vignette templates + degrade_to acyclicity
    for (tid, tmpl) in &rules.vignette_templates {
        check_role(tid, &tmpl.root_role)?;
        for child in &tmpl.children {
            check_role(tid, &child.role)?;
        }
        let mut seen = BTreeSet::new();
        let mut cur = Some(tid.as_str());
        while let Some(name) = cur {
            if !seen.insert(name) {
                return Err(RulesError::VignetteDegradeCycle {
                    template_id: tid.clone(),
                });
            }
            cur = rules
                .vignette_templates
                .get(name)
                .and_then(|t| t.degrade_to.as_deref());
        }
    }

    // Validate room archetypes
    for (aid, arch) in &rules.room_archetypes {
        for anchor in &arch.layer1_wall_anchors {
            check_role(aid, &anchor.role)?;
        }
        for vig in &arch.layer2_vignettes {
            if !rules.vignette_templates.contains_key(&vig.template_id) {
                return Err(RulesError::UnknownVignetteTemplate {
                    archetype_id: aid.clone(),
                    template_id: vig.template_id.clone(),
                });
            }
        }
    }

    Ok(())
}
