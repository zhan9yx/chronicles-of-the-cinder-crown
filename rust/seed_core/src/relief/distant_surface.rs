//! Distant single-span surfaces. Keep the stepped boundary of each original
//! column, including vertical faces against neighbouring tiles. Only the interior
//! top is resampled. Multi-span tiles, ceilings and sharp cuts stay voxel meshes.
//! Never replace physics, canonical columns, or the near/refinement meshes.
use super::types::{ColumnTile, MeshPacket};

#[derive(Clone, Copy)]
struct Point {
    p: [f32; 3],
    src: usize,
}

fn triangle(out: &mut MeshPacket, src: &MeshPacket, a: Point, b: Point, c: Point) {
    let sub = |v: Point| [v.p[0] - a.p[0], v.p[1] - a.p[1], v.p[2] - a.p[2]];
    let [x, y, z] = sub(c);
    let [u, v, w] = sub(b);
    let cross = [y * w - z * v, z * u - x * w, x * v - y * u];
    let len = (cross[0].powi(2) + cross[1].powi(2) + cross[2].powi(2)).sqrt();
    if len <= 1e-6 {
        return;
    }
    let normal = cross.map(|k| k / len);
    for point in [a, b, c] {
        let i = point.src;
        out.indices.push(out.positions.len() as u32);
        out.positions.push(point.p);
        out.normals.push(normal);
        out.colors.push(src.colors[i]);
        out.uvs.push([point.p[0], point.p[2]]);
        out.custom0.push(src.custom0[i]);
        out.custom1.push(src.custom1[i]);
    }
}

pub(super) fn reduce(packet: &mut MeshPacket, tile: &ColumnTile) {
    let n = tile.tile_cells as usize;
    if packet.lod < 2
        || !matches!(n, 8 | 16)
        || tile.columns.len() != n * n
        || tile.columns.values().any(|col| col.spans().len() != 1)
        || packet.indices.len() <= 3 * n * n
        || packet.positions.len() % 4 != 0
    {
        return;
    }
    let s = tile.cell_size_m;
    let width = n as f32 * s;
    let mut top = vec![usize::MAX; n * n];
    let mut walls = Vec::new();
    // Before seam stitching the greedy mesher emits four vertices per quad.
    for (q, p) in packet.positions.chunks_exact(4).enumerate() {
        let k = 4 * q;
        let normal = packet.normals[k];
        if normal[1] < 0.0 {
            return;
        }
        if normal[1] == 0.0 {
            let axis = if normal[0] == 0.0 { 2 } else { 0 };
            if p[0][axis] == 0.0 || p[0][axis] == width {
                walls.push(k);
            } else if (p[0][1] - p[2][1]).abs() > s * 1.5 {
                // Preserve abrupt retaining faces, gullies and escarpments.
                return;
            }
            continue;
        }
        let grid = |i: usize, axis: usize| (p[i][axis] / s).round() as usize;
        for z in grid(0, 2)..grid(2, 2) {
            for x in grid(0, 0)..grid(2, 0) {
                top[z * n + x] = k;
            }
        }
    }
    if top.contains(&usize::MAX) {
        return;
    }
    let cell = |x, z| top[z * n + x];
    let height = |i: usize| packet.positions[i][1];
    let mut out = MeshPacket::empty(packet.tile_coords, packet.lod, packet.revision);
    for k in walls {
        let base = out.positions.len() as u32;
        for i in k..k + 4 {
            out.positions.push(packet.positions[i]);
            out.normals.push(packet.normals[i]);
            out.colors.push(packet.colors[i]);
            out.uvs.push(packet.uvs[i]);
            out.custom0.push(packet.custom0[i]);
            out.custom1.push(packet.custom1[i]);
        }
        out.indices.extend(
            packet.indices[k / 4 * 6..k / 4 * 6 + 6]
                .iter()
                .map(|i| base + (*i - k as u32)),
        );
    }
    let m = n / 2;
    let mut interior = Vec::with_capacity(m * m);
    for z in (0..n).step_by(2) {
        for x in (0..n).step_by(2) {
            let group = [
                cell(x, z),
                cell(x + 1, z),
                cell(x, z + 1),
                cell(x + 1, z + 1),
            ];
            let y = group.iter().map(|&i| height(i)).sum::<f32>() * 0.25;
            let src = *group
                .iter()
                .min_by(|&&a, &&b| (height(a) - y).abs().total_cmp(&(height(b) - y).abs()))
                .unwrap();
            interior.push(Point {
                p: [(x + 1) as f32 * s, y, (z + 1) as f32 * s],
                src,
            });
        }
    }
    // Keep the lower-error diagonal. Coordinates wind clockwise from above.
    for z in 0..m - 1 {
        for x in 0..m - 1 {
            let k = z * m + x;
            let [a, b, c, d] = [k, k + 1, k + m + 1, k + m].map(|i| interior[i]);
            if (a.p[1] - c.p[1]).abs() <= (b.p[1] - d.p[1]).abs() {
                triangle(&mut out, packet, a, b, c);
                triangle(&mut out, packet, a, c, d);
            } else {
                triangle(&mut out, packet, a, b, d);
                triangle(&mut out, packet, b, c, d);
            }
        }
    }
    // Each 4 m (LOD3) or 2 m (LOD2) border step retains both endpoints
    // and the original vertical riser. No T-junction against the inner grid.
    for edge in 0..4 {
        let edge_xz = |u: usize, v: usize, last: usize| match edge {
            0 => (u, v),
            1 => (last - v, u),
            2 => (last - u, last - v),
            _ => (v, last - u),
        };
        let inner = |i| {
            let (x, z) = edge_xz(i, 0, m - 1);
            interior[z * m + x]
        };
        let mut previous = None;
        for i in 0..n {
            let (x, z) = edge_xz(i, 0, n - 1);
            let src = cell(x, z);
            let endpoint = |j| {
                let (ex, ez) = edge_xz(j, 0, n);
                Point {
                    p: [ex as f32 * s, height(src), ez as f32 * s],
                    src,
                }
            };
            let (a, b, c) = (endpoint(i), endpoint(i + 1), inner(i / 2));
            if let Some(last) = previous {
                if i % 2 == 0 {
                    triangle(&mut out, packet, last, c, inner(i / 2 - 1));
                }
                triangle(&mut out, packet, last, a, c);
            }
            triangle(&mut out, packet, a, b, c);
            previous = Some(b);
        }
    }
    if out.indices.len() < packet.indices.len() {
        out.collider_tris = std::mem::take(&mut packet.collider_tris);
        out.seal();
        *packet = out;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::relief::{
        mesher::{mesh_tile, NeighborColumns},
        ColumnSpans, ReliefMaterialId, SolidSpan, TerrainRevision, Q,
    };

    #[test]
    fn boundaries_and_collision_remain_exact() {
        for (n, s, lod) in [(8, 4.0, 3), (16, 2.0, 2)] {
            let mut cols =
                ColumnTile::new(-2, 2, n, s, lod, TerrainRevision::v05([9; 32], 0, 1)).unwrap();
            for z in 0..n {
                for x in 0..n {
                    let span = SolidSpan::new(
                        Q(-10000),
                        Q(i64::from(x + z) * 250),
                        ReliefMaterialId::LIMESTONE,
                        1,
                        0,
                    )
                    .unwrap();
                    cols.set_column(x, z, ColumnSpans::single(span).unwrap())
                        .unwrap();
                }
            }
            let mut p = mesh_tile(&cols, lod, &NeighborColumns::default(), None);
            let before = p.clone();
            reduce(&mut p, &cols);
            assert!(p.indices.len() < before.indices.len());
            assert_eq!(before.collider_tris, p.collider_tris);
            p.validate_geometry().unwrap();
            p.verify_digest().unwrap();
            let mut area = 0.0;
            for f in p.indices.chunks_exact(3) {
                let [a, b, c] = [f[0], f[1], f[2]].map(|i| p.positions[i as usize]);
                let twice = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
                assert!(twice >= 0.0);
                area += 0.5 * twice;
            }
            assert_eq!(area, 1024.0);
            for pos in &before.positions {
                if pos[0] == 0.0 || pos[2] == 0.0 || pos[0] == 32.0 || pos[2] == 32.0 {
                    assert!(p.positions.contains(pos));
                }
            }
            let mut near = before.clone();
            near.lod = 1;
            reduce(&mut near, &cols);
            assert_eq!(near.indices, before.indices);
            cols.columns.remove(&(0, 0));
            let mut cave = before.clone();
            reduce(&mut cave, &cols);
            assert_eq!(cave.indices, before.indices);
        }
    }
}
