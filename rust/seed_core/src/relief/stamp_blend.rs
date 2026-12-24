//! Local, world-scale height stamps. Source geometry and absolute showroom
//! heights never enter the terrain. Overlap selects one contribution per cell.

use super::columns::quintic_smoothstep;
use super::road_detail::noise;
use super::{PointQ, ReliefMaterialId, SiteError};
use serde::Deserialize;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Grid {
    origin_x_m: f64,
    origin_z_m: f64,
    cell_size_m: f64,
    width: usize,
    depth: usize,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct StampFile {
    schema_version: u32,
    source_asset_id: String,
    scale_semantic: String,
    preview_only_mesh: bool,
    grid: Grid,
    #[serde(rename = "axisXZ")]
    axis: [f64; 2],
    reference_y_m: f64,
    coverage: Vec<u8>,
    height_delta_mm: Vec<i16>,
    semantic_material_ids: Vec<u16>,
}

/// Validated, X-fast output of scripts/export/terrain-stamps. The distance
/// transform includes interior holes, so no rectangular base rim is imported.
#[derive(Debug)]
pub struct SurfaceStamp {
    file: StampFile,
    edge_distance: Vec<u16>,
}

fn invalid(reason: impl ToString) -> SiteError {
    SiteError::OutOfBounds {
        field: "surface_stamp".into(),
        reason: reason.to_string(),
    }
}

impl SurfaceStamp {
    pub fn from_json(json: &str) -> Result<Self, SiteError> {
        let file: StampFile = serde_json::from_str(json).map_err(invalid)?;
        let g = &file.grid;
        if file.schema_version != 1
            || file.scale_semantic != "world_scale"
            || file.preview_only_mesh
            || file.source_asset_id.trim().is_empty()
            || (file.axis[0].hypot(file.axis[1]) - 1.).abs() > 1e-6
            || !file.reference_y_m.is_finite()
            || (g.cell_size_m - 0.05).abs() > 1e-9
            || !(1..=512).contains(&g.width)
            || !(1..=512).contains(&g.depth)
        {
            return Err(invalid(
                "expected a world-scale, oriented 50 mm local stamp",
            ));
        }
        let n = g.width * g.depth;
        if file.coverage.len() != n
            || file.height_delta_mm.len() != n
            || file.semantic_material_ids.len() != n
            || !file.coverage.contains(&1)
        {
            return Err(invalid("empty or mismatched stamp rasters"));
        }
        let mut dist = vec![0_u16; n];
        for i in 0..n {
            match (
                file.coverage[i],
                file.semantic_material_ids[i],
                file.height_delta_mm[i],
            ) {
                (0, 0, 0) => continue,
                (1, 1..=32, _) => (),
                _ => return Err(invalid("invalid coverage, material or uncovered height")),
            }
            let left = if i % g.width == 0 { 0 } else { dist[i - 1] };
            let up = if i < g.width { 0 } else { dist[i - g.width] };
            dist[i] = 1 + left.min(up);
        }
        for i in (0..n).rev() {
            let right = if (i + 1) % g.width == 0 {
                0
            } else {
                dist[i + 1]
            };
            let down = if i + g.width >= n {
                0
            } else {
                dist[i + g.width]
            };
            dist[i] = dist[i].min(1 + right.min(down));
        }
        Ok(Self {
            file,
            edge_distance: dist,
        })
    }

    pub fn source_id(&self) -> &str {
        &self.file.source_asset_id
    }
}

#[derive(Debug, Clone, Copy)]
pub struct StampPlacement<'a> {
    stamp: &'a SurfaceStamp,
    anchor: PointQ,
    rotation: [f64; 2],
    priority: u8,
    layer: i8,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub(super) struct StampHit<'a> {
    // Lexicographic arbitration. No dependency on loader iteration order.
    priority: u8,
    pub weight: u8,
    id: &'a str,
    pub delta_mm: i16,
    pub material: ReliefMaterialId,
}

impl<'a> StampPlacement<'a> {
    /// The anchor is the world position of the asset-local origin, not the
    /// minimum corner of the cropped raster. Align the authored road axis.
    pub fn new(
        stamp: &'a SurfaceStamp,
        anchor: PointQ,
        tangent: [f64; 2],
        priority: u8,
        layer: i8,
    ) -> Result<Self, SiteError> {
        let length = tangent[0].hypot(tangent[1]);
        if !length.is_finite() || length < 1e-9 {
            return Err(invalid("invalid road tangent"));
        }
        let [x, z] = stamp.file.axis;
        let [u, v] = tangent.map(|t| t / length);
        Ok(Self {
            stamp,
            anchor,
            rotation: [x * u + z * v, x * v - z * u],
            priority,
            layer,
        })
    }

    pub(super) fn sample(&self, seed: u64, p: PointQ, layer: i8) -> Option<StampHit<'a>> {
        if self.layer != layer {
            return None;
        }
        let file = &self.stamp.file;
        let g = &file.grid;
        let dx = p.x_q.checked_sub(self.anchor.x_q)?.to_meters();
        let dz = p.z_q.checked_sub(self.anchor.z_q)?.to_meters();
        let [c, s] = self.rotation;
        let x = (dx * c + dz * s - g.origin_x_m) / g.cell_size_m;
        let z = (dz * c - dx * s - g.origin_z_m) / g.cell_size_m;
        if !(0.0..g.width as f64).contains(&x) || !(0.0..g.depth as f64).contains(&z) {
            return None;
        }
        let i = z.floor() as usize * g.width + x.floor() as usize;
        let depth = self.stamp.edge_distance[i].saturating_sub(1);
        if depth == 0 {
            return None;
        }
        let feather_m = 0.55 + 0.25 * noise(seed ^ 0x57a, dx * 1.5, dz * 1.5);
        let weight =
            (255. * quintic_smoothstep(f64::from(depth) * g.cell_size_m / feather_m)).round() as u8;
        (weight > 0).then_some(StampHit {
            priority: self.priority,
            weight,
            id: &file.source_asset_id,
            delta_mm: file.height_delta_mm[i],
            material: ReliefMaterialId(file.semantic_material_ids[i]),
        })
    }
}
