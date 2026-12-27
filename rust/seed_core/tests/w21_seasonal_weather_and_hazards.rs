//! Wave 21 deterministic integration tests for seasonal weather fronts,
//! environmental hazard/shelter exposure pressure, and seasonal harvest yields
//! (`seed_core::seasonal_weather_and_hazards`).

use seed_core::clock::Season;
use seed_core::daily_jobs::SocietyWeather;
use seed_core::ecosystem_migration::CANONICAL_SUB_BIOMES;
use seed_core::faction_economy_contracts::{
    CANONICAL_POLITIES, TradeCommodity, TradeRouteTickInput, solve_trade_route_prices,
};
use seed_core::seasonal_weather_and_hazards::{
    EnvironmentalHazardKind, FORECAST_HORIZON_DAYS, HazardExposureRequest,
    MAX_HARVEST_YIELD_MULTIPLIER, MAX_VISIBILITY_FACTOR, MIN_HARVEST_YIELD_MULTIPLIER,
    MIN_VISIBILITY_FACTOR, SeasonalHarvestRequest, ShelterRefugeKind, WeatherFrontKind,
    WeatherFrontRequest, WorldSeason, compute_seasonal_harvest_yields,
    compute_seasonal_harvest_yields_json, evaluate_environmental_hazard_and_shelter,
    evaluate_environmental_hazard_and_shelter_json, forecast_regional_weather_front,
    forecast_regional_weather_front_json,
};
use seed_core::world_event_scheduler::WorldEventKind;
use std::collections::{BTreeMap, BTreeSet};

#[test]
fn enum_catalogs_and_clock_season_roundtrip() {
    assert_eq!(WorldSeason::ALL.len(), 4);
    assert_eq!(WeatherFrontKind::ALL.len(), 7);
    assert_eq!(EnvironmentalHazardKind::ALL.len(), 6);
    assert_eq!(ShelterRefugeKind::ALL.len(), 5);

    let mut cur = WorldSeason::SpringBloom;
    for _ in 0..4 {
        let clock_s: Season = cur.to_clock_season();
        assert_eq!(WorldSeason::from_clock_season(clock_s), cur);
        cur = cur.next();
    }
    assert_eq!(cur, WorldSeason::SpringBloom);

    // Every SocietyWeather variant must be reachable from WeatherFrontKind.
    let mapped: Vec<SocietyWeather> = WeatherFrontKind::ALL
        .iter()
        .map(|f| f.society_weather())
        .collect();
    assert!(mapped.contains(&SocietyWeather::Clear));
    assert!(mapped.contains(&SocietyWeather::Rain));
    assert!(mapped.contains(&SocietyWeather::Storm));
    assert!(mapped.contains(&SocietyWeather::Snow));
}

#[test]
fn forecast_covers_all_12_biomes_across_3_days_with_valid_bounds_and_horizon_coherence() {
    for &season in &WorldSeason::ALL {
        let req = WeatherFrontRequest {
            world_seed: 0xC1D3_2026_0016,
            day_index: 14,
            season,
            active_event: None,
            active_event_sub_biome_id: None,
            storm_intensity_bias_01: None,
        };
        let forecast = forecast_regional_weather_front(&req);

        assert_eq!(forecast.horizon_days as usize, FORECAST_HORIZON_DAYS);
        assert_eq!(forecast.days.len(), FORECAST_HORIZON_DAYS);
        assert_eq!(forecast.sub_biome_count, CANONICAL_SUB_BIOMES.len());
        assert_eq!(forecast.start_day_index, 14);
        assert_eq!(forecast.season, season);

        for (offset, day) in forecast.days.iter().enumerate() {
            assert_eq!(day.day_offset as usize, offset);
            assert_eq!(day.day_index, 14 + offset as u32);
            assert_eq!(day.biomes.len(), CANONICAL_SUB_BIOMES.len());
            assert!((970.0..=1035.0).contains(&day.synoptic_pressure_hpa));
            assert!((0.0..=1.0).contains(&day.front_wave_01));

            let seen: BTreeSet<&str> = day.biomes.iter().map(|b| b.sub_biome_id.as_str()).collect();
            for &expected_biome in &CANONICAL_SUB_BIOMES {
                assert!(
                    seen.contains(expected_biome),
                    "missing sub-biome {expected_biome} in forecast for {season:?} day {}",
                    day.day_index
                );
            }

            for biome in &day.biomes {
                assert_eq!(biome.day_index, day.day_index);
                assert_eq!(biome.society_weather, biome.front.society_weather());
                assert!(biome.wind_speed_mps >= 0.0 && biome.wind_speed_mps.is_finite());
                assert!((0.0..=1.0).contains(&biome.precipitation_01));
                assert!(
                    (MIN_VISIBILITY_FACTOR..=MAX_VISIBILITY_FACTOR)
                        .contains(&biome.visibility_factor),
                    "visibility out of bounds: {}",
                    biome.visibility_factor
                );
                assert!((0.0..=1.0).contains(&biome.hazard_severity_01));
                assert_eq!(biome.is_ashfall_overlay, biome.front.is_ashfall_overlay());
                assert_eq!(biome.is_foggy_overlay, biome.front.is_foggy_overlay());
                assert!(!biome.event_overridden);
                if !biome.hazard_kind.is_hazardous() {
                    assert_eq!(biome.hazard_severity_01, 0.0);
                }
            }
        }

        // Rolling horizon coherence: day 1 of start=14 matches day 0 of start=15
        // (differing only in relative day_offset).
        let next_day_req = WeatherFrontRequest {
            day_index: 15,
            ..req
        };
        let next_forecast = forecast_regional_weather_front(&next_day_req);
        for (a, b) in [
            (&forecast.days[1], &next_forecast.days[0]),
            (&forecast.days[2], &next_forecast.days[1]),
        ] {
            assert_eq!(a.day_offset, b.day_offset + 1);
            assert_eq!(a.day_index, b.day_index);
            assert_eq!(a.synoptic_pressure_hpa, b.synoptic_pressure_hpa);
            assert_eq!(a.front_wave_01, b.front_wave_01);
            assert_eq!(a.dominant_front, b.dominant_front);
            assert_eq!(a.biomes, b.biomes);
        }
    }
}

#[test]
fn active_world_events_escalate_and_override_target_biomes() {
    let base_req = WeatherFrontRequest {
        world_seed: 777_4242,
        day_index: 3,
        season: WorldSeason::HighSummer,
        active_event: None,
        active_event_sub_biome_id: None,
        storm_intensity_bias_01: Some(0.30),
    };

    // CinderCultRitualSurge overrides cinder + border biomes to VolcanicAshfall / AshChoke.
    let ash_forecast = forecast_regional_weather_front(&WeatherFrontRequest {
        active_event: Some(WorldEventKind::CinderCultRitualSurge),
        active_event_sub_biome_id: Some("dawncrest_alluvial_farmland".to_string()),
        ..base_req.clone()
    });
    let ash_day0 = &ash_forecast.days[0];
    for biome_id in [
        "cinder_charred_thicket",
        "amber_canyon_badlands",
        "highland_windswept_larch",
        "steppe_windgrass_plateau",
        "dawncrest_alluvial_farmland",
    ] {
        let entry = ash_day0
            .biomes
            .iter()
            .find(|b| b.sub_biome_id == biome_id)
            .cloned();
        assert!(entry.is_some());
        if let Some(b) = entry {
            assert_eq!(b.front, WeatherFrontKind::VolcanicAshfall);
            assert_eq!(b.hazard_kind, EnvironmentalHazardKind::AshChoke);
            assert!(b.is_ashfall_overlay);
            assert!(b.event_overridden);
            assert!(b.hazard_severity_01 >= 0.70);
        }
    }

    // Invalid optional epicenter string is ignored gracefully without panicking.
    let invalid_epicenter = forecast_regional_weather_front(&WeatherFrontRequest {
        active_event: Some(WorldEventKind::SunkenBellMistProcession),
        active_event_sub_biome_id: Some("nonexistent_biome_xyz".to_string()),
        ..base_req.clone()
    });
    let mire = invalid_epicenter.days[0]
        .biomes
        .iter()
        .find(|b| b.sub_biome_id == "mistfen_willow_mire");
    assert!(mire.is_some());
    if let Some(b) = mire {
        assert_eq!(b.front, WeatherFrontKind::MireFog);
        assert_eq!(b.hazard_kind, EnvironmentalHazardKind::MireMiasma);
        assert!(b.is_foggy_overlay);
        assert!(b.event_overridden);
    }

    // SideWellDeepBreach hits both subterranean biomes.
    let breach = forecast_regional_weather_front(&WeatherFrontRequest {
        active_event: Some(WorldEventKind::SideWellDeepBreach),
        ..base_req.clone()
    });
    let deepwell = breach.days[0]
        .biomes
        .iter()
        .find(|b| b.sub_biome_id == "deepwell_salt_karst_darkriver");
    let mycelium = breach.days[0]
        .biomes
        .iter()
        .find(|b| b.sub_biome_id == "underdark_mycelium_cavern");
    assert_eq!(
        deepwell.map(|b| (b.front, b.event_overridden)),
        Some((WeatherFrontKind::VolcanicAshfall, true))
    );
    assert_eq!(
        mycelium.map(|b| (b.front, b.event_overridden)),
        Some((WeatherFrontKind::MireFog, true))
    );

    // WayfarerMerchantBivouac calms trade valley to ClearSky / None.
    let bivouac = forecast_regional_weather_front(&WeatherFrontRequest {
        active_event: Some(WorldEventKind::WayfarerMerchantBivouac),
        season: WorldSeason::DeepWinter,
        storm_intensity_bias_01: Some(0.95),
        ..base_req
    });
    let birch = bivouac.days[0]
        .biomes
        .iter()
        .find(|b| b.sub_biome_id == "birch_sunlit_grove");
    assert_eq!(
        birch.map(|b| (b.front, b.hazard_kind, b.event_overridden)),
        Some((WeatherFrontKind::ClearSky, EnvironmentalHazardKind::None, true))
    );
}

#[test]
fn shelter_attenuation_is_strictly_monotonic_across_all_hazards() {
    let cases = [
        (
            "alpine_frost_ridge",
            WorldSeason::DeepWinter,
            WeatherFrontKind::AlpineBlizzard,
            EnvironmentalHazardKind::HypothermiaCold,
        ),
        (
            "amber_canyon_badlands",
            WorldSeason::HighSummer,
            WeatherFrontKind::CanyonHeatwave,
            EnvironmentalHazardKind::DesertHeatstroke,
        ),
        (
            "cinder_charred_thicket",
            WorldSeason::HarvestAutumn,
            WeatherFrontKind::VolcanicAshfall,
            EnvironmentalHazardKind::AshChoke,
        ),
        (
            "coastal_saltmarsh_harbor",
            WorldSeason::HarvestAutumn,
            WeatherFrontKind::CoastalGale,
            EnvironmentalHazardKind::GaleVisibility,
        ),
        (
            "mistfen_willow_mire",
            WorldSeason::SpringBloom,
            WeatherFrontKind::MireFog,
            EnvironmentalHazardKind::MireMiasma,
        ),
    ];

    let ordered_shelters = [
        ShelterRefugeKind::TownInnHearth,
        ShelterRefugeKind::CavernOutpost,
        ShelterRefugeKind::RoadsideWaystation,
        ShelterRefugeKind::CampfireTarp,
        ShelterRefugeKind::OpenWilderness,
    ];

    for (biome, season, front, hazard) in cases {
        let reports: Vec<_> = ordered_shelters
            .iter()
            .map(|&shelter| {
                evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
                    world_seed: 99,
                    sub_biome_id: biome.to_string(),
                    season,
                    weather_front: front,
                    hazard_kind: Some(hazard),
                    shelter,
                    is_night: hazard != EnvironmentalHazardKind::DesertHeatstroke,
                    elevation_m: if biome == "alpine_frost_ridge" {
                        1600.0
                    } else {
                        120.0
                    },
                    wet_factor_01: if hazard == EnvironmentalHazardKind::HypothermiaCold {
                        0.4
                    } else {
                        0.0
                    },
                    exposure_minutes: 60.0,
                    ..HazardExposureRequest::default()
                })
            })
            .collect();

        // Check strict TownInnHearth > CavernOutpost > RoadsideWaystation > CampfireTarp > OpenWilderness
        for pair in reports.windows(2) {
            let better = &pair[0];
            let worse = &pair[1];
            assert!(
                better.shelter_relief_01 > worse.shelter_relief_01,
                "expected relief {:?} ({}) > {:?} ({}) for {:?}",
                better.shelter,
                better.shelter_relief_01,
                worse.shelter,
                worse.shelter_relief_01,
                hazard
            );
            assert!(
                better.effective_hazard_severity_01 < worse.effective_hazard_severity_01,
                "expected severity {:?} ({}) < {:?} ({}) for {:?}",
                better.shelter,
                better.effective_hazard_severity_01,
                worse.shelter,
                worse.effective_hazard_severity_01,
                hazard
            );
            assert!(
                better.stamina_drain_multiplier <= worse.stamina_drain_multiplier,
                "expected stamina drain {:?} <= {:?} for {:?}",
                better.shelter,
                worse.shelter,
                hazard
            );
        }

        // Open wilderness must be harsher than safe threshold, TownInnHearth must be safe.
        assert!(reports[0].is_safe_refuge);
        assert!(reports[4].effective_hazard_severity_01 > 0.40);
        assert!(reports[4].stamina_drain_multiplier > reports[0].stamina_drain_multiplier);
    }
}

#[test]
fn lantern_mantle_hearth_and_nan_sanitization_behave_deterministically() {
    let base = HazardExposureRequest {
        sub_biome_id: "alpine_frost_ridge".to_string(),
        season: WorldSeason::DeepWinter,
        weather_front: WeatherFrontKind::AlpineBlizzard,
        hazard_kind: Some(EnvironmentalHazardKind::HypothermiaCold),
        shelter: ShelterRefugeKind::OpenWilderness,
        is_night: true,
        elevation_m: 1400.0,
        wet_factor_01: 0.3,
        exposure_minutes: 45.0,
        ..HazardExposureRequest::default()
    };
    let bare = evaluate_environmental_hazard_and_shelter(&base);
    let with_lantern = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        lantern_lit: true,
        ..base.clone()
    });
    let with_mantle = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        lantern_lit: true,
        mantle_equipped: true,
        mantle_kind: Some("plain_cloth_cloak".to_string()),
        ..base.clone()
    });
    let with_synergy_mantle = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        lantern_lit: true,
        mantle_equipped: true,
        mantle_kind: Some("frostspine_fur_mantle".to_string()),
        gear_insulation_01: 0.5,
        ..base.clone()
    });
    let with_hearth = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        lantern_lit: true,
        mantle_equipped: true,
        mantle_kind: Some("frostspine_fur_mantle".to_string()),
        gear_insulation_01: 0.5,
        near_hearth_or_fire: true,
        ..base
    });

    assert!(with_lantern.effective_hazard_severity_01 < bare.effective_hazard_severity_01);
    assert!(with_lantern.visibility_factor > bare.visibility_factor);
    assert!(with_lantern.lantern_bonus_01 > 0.0);
    assert!(with_mantle.effective_hazard_severity_01 < with_lantern.effective_hazard_severity_01);
    assert!(
        with_synergy_mantle.effective_hazard_severity_01 < with_mantle.effective_hazard_severity_01
    );
    assert!(with_hearth.effective_hazard_severity_01 < with_synergy_mantle.effective_hazard_severity_01);
    assert!(with_hearth.effective_temp_c > bare.effective_temp_c);
    assert!(with_hearth.active_mitigations.contains(&"offhand_lantern".to_string()));
    assert!(with_hearth.active_mitigations.contains(&"cultural_mantle".to_string()));
    assert!(with_hearth.active_mitigations.contains(&"hearth_fire_warmth".to_string()));

    // Non-hazardous front yields zero hazard pressure.
    let mild = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        sub_biome_id: "birch_sunlit_grove".to_string(),
        season: WorldSeason::SpringBloom,
        weather_front: WeatherFrontKind::ClearSky,
        hazard_kind: Some(EnvironmentalHazardKind::None),
        ..HazardExposureRequest::default()
    });
    assert_eq!(mild.raw_hazard_severity_01, 0.0);
    assert_eq!(mild.effective_hazard_severity_01, 0.0);
    assert_eq!(mild.stamina_drain_multiplier, 1.0);
    assert_eq!(mild.health_chip_per_min, 0.0);
    assert!(mild.is_safe_refuge);

    // Non-finite inputs must be sanitized cleanly without panic.
    let sanitized = evaluate_environmental_hazard_and_shelter(&HazardExposureRequest {
        sub_biome_id: "unknown_place".to_string(),
        weather_front: WeatherFrontKind::CoastalGale,
        wind_speed_mps: Some(f32::NAN),
        precipitation_01: Some(f32::INFINITY),
        visibility_factor: Some(f32::NEG_INFINITY),
        elevation_m: f32::NAN,
        gear_insulation_01: f32::INFINITY,
        wet_factor_01: f32::NAN,
        exposure_minutes: f32::NAN,
        ..HazardExposureRequest::default()
    });
    assert!(sanitized.effective_hazard_severity_01.is_finite());
    assert!(sanitized.visibility_factor >= MIN_VISIBILITY_FACTOR);
    assert!(sanitized.visibility_factor <= MAX_VISIBILITY_FACTOR);
}

#[test]
fn seasonal_harvest_yields_bounded_and_feeds_trade_route_solver() {
    let mut winter_spices_avg = 0.0f32;
    let mut summer_spices_avg = 0.0f32;
    let mut winter_crystal_avg = 0.0f32;
    let mut summer_crystal_avg = 0.0f32;

    for &season in &WorldSeason::ALL {
        let snap = compute_seasonal_harvest_yields(&SeasonalHarvestRequest {
            world_seed: 2026_1602,
            day_index: 5,
            season,
            active_event: None,
            weather_front_override: Some(WeatherFrontKind::ClearSky),
            biome_weather_overrides: BTreeMap::new(),
            polity_soil_quality_bias: BTreeMap::new(),
        });

        assert_eq!(snap.polities.len(), CANONICAL_POLITIES.len());
        assert_eq!(snap.commodity_global_averages.len(), TradeCommodity::ALL.len());
        assert_eq!(snap.recommended_stock_ratios.len(), CANONICAL_POLITIES.len());

        for (idx, polity) in snap.polities.iter().enumerate() {
            assert_eq!(polity.polity_id, CANONICAL_POLITIES[idx]);
            assert_eq!(polity.yields.len(), TradeCommodity::ALL.len());
            assert!(
                (MIN_HARVEST_YIELD_MULTIPLIER..=MAX_HARVEST_YIELD_MULTIPLIER)
                    .contains(&polity.polity_average_multiplier)
            );
            for y in &polity.yields {
                assert!(
                    (MIN_HARVEST_YIELD_MULTIPLIER..=MAX_HARVEST_YIELD_MULTIPLIER)
                        .contains(&y.yield_multiplier),
                    "yield out of bounds for {} {:?} {:?}: {}",
                    polity.polity_id,
                    season,
                    y.commodity,
                    y.yield_multiplier
                );
                assert_eq!(y.stock_ratio_hint, y.yield_multiplier);
            }
        }

        for (&commodity, &avg) in &snap.commodity_global_averages {
            assert!(
                (MIN_HARVEST_YIELD_MULTIPLIER..=MAX_HARVEST_YIELD_MULTIPLIER).contains(&avg),
                "avg out of bounds: {avg}"
            );
            if avg < 0.85 {
                assert!(snap.scarce_commodities.contains(&commodity));
            }
            if avg > 1.15 {
                assert!(snap.bumper_commodities.contains(&commodity));
            }
        }

        if season == WorldSeason::DeepWinter {
            winter_spices_avg = snap.commodity_global_averages[&TradeCommodity::SunSpices];
            winter_crystal_avg = snap.commodity_global_averages[&TradeCommodity::ArcaneCrystal];
        } else if season == WorldSeason::HighSummer {
            summer_spices_avg = snap.commodity_global_averages[&TradeCommodity::SunSpices];
            summer_crystal_avg = snap.commodity_global_averages[&TradeCommodity::ArcaneCrystal];
        }

        // Direct integration with faction_economy_contracts::solve_trade_route_prices.
        let market = solve_trade_route_prices(&TradeRouteTickInput {
            world_seed: 2026_1602,
            day_index: 5,
            weather: SocietyWeather::Clear,
            local_stock_ratios: snap.recommended_stock_ratios,
            ..TradeRouteTickInput::default()
        });
        assert_eq!(market.markets.len(), CANONICAL_POLITIES.len());
    }

    assert!(summer_spices_avg > winter_spices_avg + 0.40);
    assert!(winter_crystal_avg > summer_crystal_avg + 0.15);

    // Coastal gale hits Greyharbor SaltedCod yield hard compared to ClearSky.
    let clear = compute_seasonal_harvest_yields(&SeasonalHarvestRequest {
        world_seed: 88,
        day_index: 1,
        season: WorldSeason::HarvestAutumn,
        weather_front_override: Some(WeatherFrontKind::ClearSky),
        ..SeasonalHarvestRequest::default()
    });
    let gale = compute_seasonal_harvest_yields(&SeasonalHarvestRequest {
        world_seed: 88,
        day_index: 1,
        season: WorldSeason::HarvestAutumn,
        weather_front_override: Some(WeatherFrontKind::CoastalGale),
        ..SeasonalHarvestRequest::default()
    });
    let cod_clear = clear.recommended_stock_ratios["kingdom_greyharbor_south"]
        [&TradeCommodity::SaltedCod];
    let cod_gale = gale.recommended_stock_ratios["kingdom_greyharbor_south"]
        [&TradeCommodity::SaltedCod];
    assert!(cod_gale < cod_clear - 0.25);

    // Extreme negative bias clamps at MIN_HARVEST_YIELD_MULTIPLIER, positive at MAX.
    let mut soil_low = BTreeMap::new();
    let mut soil_high = BTreeMap::new();
    for &p in &CANONICAL_POLITIES {
        soil_low.insert(p.to_string(), -99.0);
        soil_high.insert(p.to_string(), 99.0);
    }
    let blighted = compute_seasonal_harvest_yields(&SeasonalHarvestRequest {
        world_seed: 5,
        day_index: 0,
        season: WorldSeason::DeepWinter,
        weather_front_override: Some(WeatherFrontKind::VolcanicAshfall),
        polity_soil_quality_bias: soil_low,
        ..SeasonalHarvestRequest::default()
    });
    let bumper = compute_seasonal_harvest_yields(&SeasonalHarvestRequest {
        world_seed: 5,
        day_index: 0,
        season: WorldSeason::HighSummer,
        weather_front_override: Some(WeatherFrontKind::ClearSky),
        polity_soil_quality_bias: soil_high,
        ..SeasonalHarvestRequest::default()
    });
    assert!(blighted.recommended_stock_ratios["kingdom_morningstar"][&TradeCommodity::SunSpices]
        >= MIN_HARVEST_YIELD_MULTIPLIER);
    assert!(bumper.recommended_stock_ratios["kingdom_greyharbor_south"][&TradeCommodity::SunSpices]
        <= MAX_HARVEST_YIELD_MULTIPLIER);
}

#[test]
fn json_wrappers_are_byte_identical_permutation_invariant_and_reject_bad_json() {
    let wf_json = r#"{"world_seed":12345,"day_index":7,"season":"harvest_autumn","active_event":"cinder_cult_ritual_surge"}"#;
    let wf_a = forecast_regional_weather_front_json(wf_json);
    let wf_b = forecast_regional_weather_front_json(wf_json);
    assert!(wf_a.is_ok());
    assert_eq!(wf_a, wf_b);

    let hz_json = r#"{"sub_biome_id":"amber_canyon_badlands","season":"high_summer","weather_front":"canyon_heatwave","shelter":"roadside_waystation","lantern_lit":true,"mantle_equipped":true,"mantle_kind":"sunspire_linen_shawl"}"#;
    let hz_a = evaluate_environmental_hazard_and_shelter_json(hz_json);
    let hz_b = evaluate_environmental_hazard_and_shelter_json(hz_json);
    assert!(hz_a.is_ok());
    assert_eq!(hz_a, hz_b);

    // Permutation invariance across map key ordering in JSON input.
    let hv_json_1 = r#"{"world_seed":42,"day_index":2,"season":"spring_bloom","biome_weather_overrides":{"alpine_frost_ridge":"alpine_blizzard","birch_sunlit_grove":"gentle_rain"},"polity_soil_quality_bias":{"marches_ironthorn":-0.1,"concord_emerald_bough":0.15}}"#;
    let hv_json_2 = r#"{"world_seed":42,"day_index":2,"season":"spring_bloom","biome_weather_overrides":{"birch_sunlit_grove":"gentle_rain","alpine_frost_ridge":"alpine_blizzard"},"polity_soil_quality_bias":{"concord_emerald_bough":0.15,"marches_ironthorn":-0.1}}"#;
    let hv_1 = compute_seasonal_harvest_yields_json(hv_json_1);
    let hv_2 = compute_seasonal_harvest_yields_json(hv_json_2);
    assert!(hv_1.is_ok());
    assert_eq!(hv_1, hv_2);

    // Malformed, empty, whitespace, and invalid-enum inputs fail gracefully without panic.
    let bad_inputs = [
        "",
        "   ",
        "{",
        r#"{"world_seed":"not_a_number"}"#,
        r#"{"season":"monsoon"}"#,
        r#"{"sub_biome_id":"birch_sunlit_grove","shelter":"orbital_station"}"#,
    ];
    for bad in bad_inputs {
        assert!(forecast_regional_weather_front_json(bad).is_err());
        assert!(evaluate_environmental_hazard_and_shelter_json(bad).is_err());
        assert!(compute_seasonal_harvest_yields_json(bad).is_err());
    }
}
