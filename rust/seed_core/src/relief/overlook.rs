//! The west guild ledge above the shopping street. Re-plot the corner
//! independently of candidate enumeration so the address and asset survive.
use super::*;

/// The guild district was surveyed in the one-metre party-wall spacing
/// profile. Keep that subdivision independent of how much of the citadel is
/// currently visible. Its four uphill blocks share a quarter-metre stone curb.
pub(crate) fn solve_guild_terraces(
    plan: &UrbanBlocksPlan,
    surface: &dyn SiteSurface,
    catalog: &[AssetEnvelopeSpec],
) -> Result<UrbanBlocksSolution, SiteError> {
    let mut survey = plan.clone();
    // This is an authored cadastral plan. A new game can change the
    // surrounding geology and ecology, never the address of the inn.
    survey.world_seed = crate::world_gen::atlas::atlas().freeport_survey_seed;
    // The west end of the parade crosses the old 136 m podium. Reserve the
    // low shop fronts at their surveyed door heights before the free-lot
    // packer rejects the entire ribbon against that uncut podium. They go
    // through the same overlap, line of sight, grading and bearing checks.
    let mut reserved = BTreeSet::new();
    if survey.region_id == "capital_h3_acropolis_blocks_v06" {
        let parcels: Vec<BuildingEnvelopeSpec> = serde_json::from_str(include_str!(
            "../../../../godot/data/capital_parade_v07.json"
        ))
        .map_err(|err| invalid_blocks(format!("parade survey: {err}")))?;
        for lot in parcels {
            let block = survey
                .urban_blocks
                .iter_mut()
                .find(|b| b.id == lot.block_id)
                .ok_or_else(|| invalid_blocks(format!("unmapped parade block {}", lot.block_id)))?;
            let footprint = Obb2D::from_quad(&lot.footprint_xz)
                .ok_or_else(|| invalid_blocks(format!("invalid parcel {}", lot.placement_id)))?;
            if !block.allowed_asset_ids.contains(&lot.entry_id)
                || !block.street_edge_ids.contains(&lot.street_edge_id)
                || !(block.elevation_band_m[0]..=block.elevation_band_m[1]).contains(&lot.floor_y_m)
                || lot.entrance_xyz[1] != lot.floor_y_m
                || !obb_inside_polygon(&footprint, &block.polygon_xz, 0.)
                || !reserved.insert(lot.placement_id.clone())
            {
                return Err(
                    invalid_blocks(format!("invalid reservation {}", lot.placement_id)).into(),
                );
            }
            block.anchor_envelopes.push(lot);
        }
    }
    for b in &mut survey.urban_blocks {
        if matches!(
            b.id.as_str(),
            "blk_guild_s_central_04"
                | "blk_guild_se_market_05"
                | "blk_guild_mid_west_06"
                | "blk_guild_north_west_08"
        ) {
            b.elevation_band_m = b.elevation_band_m.map(|y| y + 0.25);
        }
    }
    let mut solved = solve_urban_blocks_with_options(
        &survey,
        &survey.street_frontages,
        catalog,
        None,
        Some(surface),
        1.0,
        0.64,
    )?;
    for lot in &solved.buildings {
        reserved.remove(&lot.envelope.placement_id);
    }
    if !reserved.is_empty() {
        return Err(invalid_blocks(format!("unseated parade anchors: {reserved:?}")).into());
    }
    solved.world_seed = plan.world_seed;
    // The pipeline signs the final packet after civil engineering.
    Ok(solved)
}

pub(crate) fn plan_guild_overlook(
    solution: &mut UrbanBlocksSolution,
    plan: &UrbanBlocksPlan,
    surface: &dyn SiteSurface,
) -> Result<(), SiteError> {
    let Some(block) = plan
        .urban_blocks
        .iter()
        .find(|b| b.id == "blk_guild_mid_west_06")
    else {
        return Ok(());
    };
    let ledge = Obb2D::new([-191., -582.5], [1., 0.], [0., 1.], 19.5, 6.);
    let mut lots: Vec<_> = solution
        .buildings
        .iter()
        .map(|b| Obb2D::from_quad(&b.envelope.footprint_xz))
        .collect();
    for (i, house) in solution.buildings.iter_mut().enumerate() {
        let Some(obb) = lots[i] else { continue };
        if house.envelope.block_id != block.id {
            continue;
        }
        if obb.overlaps(&ledge, OBB_OVERLAP_EPS_M) {
            // Move the shop back towards its court. Quarter turns use the
            // catalog's real dimensions and never scale down the dwelling.
            let mut candidates = Vec::new();
            for turn in [false, true] {
                let (w, d) = if turn {
                    (house.depth_m, house.facade_width_m)
                } else {
                    (house.facade_width_m, house.depth_m)
                };
                for dx in -24..=24 {
                    let shift = dx as f64 * 0.5;
                    for step in 0..=6 {
                        let setback = 1.5 + step as f64 * 0.5;
                        let cx = obb.center[0] + shift;
                        let cz = obb.corners[0][1] - setback - d * 0.5;
                        let lot = Obb2D::new([cx, cz], obb.axis_u, obb.axis_v, w, d);
                        if lot.overlaps(&ledge, OBB_OVERLAP_EPS_M)
                            || !obb_inside_polygon(&lot, &block.polygon_xz, 0.)
                            || lots.iter().enumerate().any(|(j, p)| {
                                j != i && p.is_some_and(|other| lot.overlaps(&other, -0.5))
                            })
                            || obb_intrudes_protected(
                                &lot,
                                house.envelope.floor_y_m,
                                house.envelope.ridge_y_m,
                                &plan.protected_volumes,
                            )
                            || min_sightline_clearance_for_obb(&lot, &plan.visual_corridors)
                                .is_some_and(|h| h < house.envelope.ridge_y_m)
                        {
                            continue;
                        }
                        candidates.push((shift.abs() + setback, lot));
                    }
                }
            }
            if let Some((_, lot)) = candidates.into_iter().min_by(|a, b| a.0.total_cmp(&b.0)) {
                lots[i] = Some(lot);
                house.facade_width_m = lot.half_u * 2.;
                house.depth_m = lot.half_v * 2.;
                house.envelope.footprint_xz = lot.corners.to_vec();
                house.envelope.entrance_xyz =
                    [lot.center[0], house.envelope.floor_y_m, lot.corners[0][1]];
                let street = plan
                    .street_frontages
                    .iter()
                    .find(|s| s.id == house.envelope.street_edge_id);
                if let Some(street) = street {
                    let sg = StreetPolyline2D::from_spec(street)?;
                    house.entrance_to_street_m =
                        sg.project_point([lot.center[0], lot.corners[0][1]]).0;
                }
                let sample = surface.sample(
                    meters_to_q(lot.center[0])?,
                    meters_to_q(lot.center[1])?,
                    SurfaceLayer::Natural,
                )?;
                let (delta, fill, cut, support) = classify_signed_foundation(
                    house.envelope.floor_y_m,
                    q_to_meters(sample.natural_y_q),
                );
                house.signed_cut_fill_m = delta;
                house.foundation_depth_m = delta;
                house.fill_depth_m = fill;
                house.cut_depth_m = cut;
                house.support_mode = support;
            }
        }
        // Stepped gable runs above the stone landing. Hipped corner ends turn
        // the boulevard into the interior lane without exposing a blank gable.
        house.roof_form = if house.typology == BuildingTypology::CornerShop {
            RoofForm::HipCorner
        } else {
            RoofForm::PitchedContourAligned
        };
        let rise = (house.envelope.ridge_y_m - house.envelope.floor_y_m) * 0.42;
        house.envelope.eave_y_m = house.envelope.ridge_y_m - rise.min(house.depth_m * 0.56);
    }
    // The packer allows a quarter turn when the short side of a real asset
    // fits the frontage. Match its Godot transform to that solved footprint.
    for house in &mut solution.buildings {
        let [w, _, d] = house.catalog_bounds_m;
        if (house.facade_width_m - d).abs() < 1e-5
            && (house.depth_m - w).abs() < 1e-5
            && (w - d).abs() > 1e-5
        {
            house.yaw_deg = (house.yaw_deg + 90.).rem_euclid(360.);
        }
    }
    Ok(())
}
