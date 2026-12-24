//! Deterministic voxel structural support graph, load-bearing solver,
//! compressive arch path analysis, and dormant-brick conservative boundary summaries
//! (Blueprint §3.3 `211A`).

use crate::material::SemanticMaterial;
use crate::voxel_field::{BRICK_SIZE, VoxelCell, VoxelField, split_voxel_coords};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};

/// Six face-adjacent directions for a brick boundary or voxel neighbor.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum BoundaryFace {
    NegX = 0,
    PosX = 1,
    NegY = 2,
    PosY = 3,
    NegZ = 4,
    PosZ = 5,
}

impl BoundaryFace {
    pub const ALL: [Self; 6] = [
        Self::NegX,
        Self::PosX,
        Self::NegY,
        Self::PosY,
        Self::NegZ,
        Self::PosZ,
    ];

    #[inline]
    pub const fn index(self) -> usize {
        self as usize
    }

    #[inline]
    pub const fn offset(self) -> [i32; 3] {
        match self {
            Self::NegX => [-1, 0, 0],
            Self::PosX => [1, 0, 0],
            Self::NegY => [0, -1, 0],
            Self::PosY => [0, 1, 0],
            Self::NegZ => [0, 0, -1],
            Self::PosZ => [0, 0, 1],
        }
    }

    #[inline]
    pub const fn opposite(self) -> Self {
        match self {
            Self::NegX => Self::PosX,
            Self::PosX => Self::NegX,
            Self::NegY => Self::PosY,
            Self::PosY => Self::NegY,
            Self::NegZ => Self::PosZ,
            Self::PosZ => Self::NegZ,
        }
    }
}

/// Mechanical properties governing load-bearing capacity and fracture mass for a semantic material.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct MaterialStrength {
    pub material_id: u16,
    pub density_kg_m3: f32,
    pub compressive_strength_kpa: f32,
    pub tensile_strength_kpa: f32,
    pub shear_strength_kpa: f32,
    pub max_cantilever_voxels: u32,
    pub max_arch_span_voxels: u32,
}

impl MaterialStrength {
    pub const fn stone() -> Self {
        Self {
            material_id: 1,
            density_kg_m3: 2600.0,
            compressive_strength_kpa: 35_000.0,
            tensile_strength_kpa: 2_500.0,
            shear_strength_kpa: 4_000.0,
            max_cantilever_voxels: 2,
            max_arch_span_voxels: 32,
        }
    }

    pub const fn wood() -> Self {
        Self {
            material_id: 2,
            density_kg_m3: 650.0,
            compressive_strength_kpa: 18_000.0,
            tensile_strength_kpa: 12_000.0,
            shear_strength_kpa: 6_500.0,
            max_cantilever_voxels: 4,
            max_arch_span_voxels: 24,
        }
    }

    pub const fn iron() -> Self {
        Self {
            material_id: 3,
            density_kg_m3: 7870.0,
            compressive_strength_kpa: 250_000.0,
            tensile_strength_kpa: 200_000.0,
            shear_strength_kpa: 140_000.0,
            max_cantilever_voxels: 8,
            max_arch_span_voxels: 48,
        }
    }

    pub const fn ice() -> Self {
        Self {
            material_id: 5,
            density_kg_m3: 917.0,
            compressive_strength_kpa: 3_000.0,
            tensile_strength_kpa: 600.0,
            shear_strength_kpa: 800.0,
            max_cantilever_voxels: 1,
            max_arch_span_voxels: 10,
        }
    }

    pub const fn generic_solid(material_id: u16) -> Self {
        Self {
            material_id,
            density_kg_m3: 1800.0,
            compressive_strength_kpa: 12_000.0,
            tensile_strength_kpa: 1_500.0,
            shear_strength_kpa: 2_500.0,
            max_cantilever_voxels: 2,
            max_arch_span_voxels: 16,
        }
    }

    /// Derive structural strength parameters from a `SemanticMaterial` catalog entry.
    pub fn from_semantic_material(mat: &SemanticMaterial) -> Self {
        let hardness = mat.hardness01.clamp(0.05, 1.0);
        let density = if mat.density_kg_m3.is_finite() && mat.density_kg_m3 > 0.0 {
            mat.density_kg_m3
        } else {
            1800.0
        };
        let compressive_strength_kpa = 40_000.0 * hardness * hardness;
        let tensile_strength_kpa = 8_000.0 * hardness;
        let shear_strength_kpa = 10_000.0 * hardness;
        let max_cantilever_voxels = (1.0 + hardness * 5.0).round().clamp(1.0, 8.0) as u32;
        let max_arch_span_voxels = (8.0 + hardness * 32.0).round().clamp(8.0, 48.0) as u32;
        Self {
            material_id: mat.id,
            density_kg_m3: density,
            compressive_strength_kpa,
            tensile_strength_kpa,
            shear_strength_kpa,
            max_cantilever_voxels,
            max_arch_span_voxels,
        }
    }

    /// Mass in kilograms of a single cubic voxel with side `voxel_size_meters`.
    pub fn voxel_mass_kg(&self, voxel_size_meters: f32) -> f32 {
        let vs = if voxel_size_meters.is_finite() && voxel_size_meters > 0.0 {
            voxel_size_meters
        } else {
            0.125
        };
        self.density_kg_m3 * vs * vs * vs
    }

    /// Maximum compressive force (Newtons) supported across one voxel face.
    pub fn max_compressive_force_n(&self, voxel_size_meters: f32) -> f32 {
        let vs = if voxel_size_meters.is_finite() && voxel_size_meters > 0.0 {
            voxel_size_meters
        } else {
            0.125
        };
        self.compressive_strength_kpa * 1000.0 * vs * vs
    }
}

/// Deterministic lookup table mapping semantic material IDs to `MaterialStrength`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MaterialStrengthTable {
    entries: BTreeMap<u16, MaterialStrength>,
}

impl Default for MaterialStrengthTable {
    fn default() -> Self {
        Self::builtin_defaults()
    }
}

impl MaterialStrengthTable {
    pub fn builtin_defaults() -> Self {
        let mut entries = BTreeMap::new();
        entries.insert(1, MaterialStrength::stone());
        entries.insert(2, MaterialStrength::wood());
        entries.insert(3, MaterialStrength::iron());
        entries.insert(5, MaterialStrength::ice());
        Self { entries }
    }

    /// Material IDs used by the runtime semantic material catalog. The legacy
    /// 211A table uses its own IDs and remains available through Default.
    pub fn runtime_materials() -> Self {
        let catalog = crate::material::MaterialRegistry::builtin_32();
        let mut table = Self {
            entries: BTreeMap::new(),
        };
        for material in catalog.iter() {
            let mut strength = match material.key.as_str() {
                "stone" | "ashlar" => MaterialStrength::stone(),
                "timber" | "endgrain" => MaterialStrength::wood(),
                "iron" | "metal" | "forged_metal" => MaterialStrength::iron(),
                "ice" => MaterialStrength::ice(),
                // Fired clay (tile/brick) has lower tensile strength than cut stone.
                "tile" => MaterialStrength {
                    tensile_strength_kpa: 1_200.0,
                    shear_strength_kpa: 2_400.0,
                    ..MaterialStrength::stone()
                },
                "soil" | "sand" => MaterialStrength {
                    compressive_strength_kpa: 600.0,
                    tensile_strength_kpa: 100.0,
                    shear_strength_kpa: 250.0,
                    max_cantilever_voxels: 1,
                    max_arch_span_voxels: 0,
                    ..MaterialStrength::generic_solid(material.id)
                },
                _ => MaterialStrength::generic_solid(material.id),
            };
            strength.material_id = material.id;
            strength.density_kg_m3 = material.density_kg_m3;
            table.insert(strength);
        }
        table
    }

    pub fn insert(&mut self, strength: MaterialStrength) {
        self.entries.insert(strength.material_id, strength);
    }

    pub fn get(&self, material_id: u16) -> MaterialStrength {
        self.entries
            .get(&material_id)
            .copied()
            .unwrap_or_else(|| MaterialStrength::generic_solid(material_id))
    }
}

/// Conservative boundary support summary for an unknown, unloaded, or dormant neighbor brick.
///
/// Prevents false collapse along loaded-world edges when neighboring bricks are not yet
/// streamed in or remain sleeping outside the active edit frontier.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SupportSummary {
    pub brick: [i32; 3],
    pub supported_faces: [bool; 6],
    pub max_compressive_capacity_n: f32,
    pub max_shear_capacity_n: f32,
    pub is_dormant: bool,
}

impl SupportSummary {
    /// Conservative support summary assuming a dormant/unloaded neighbor brick can sustain
    /// boundary contact on all faces until it is actually loaded or woken.
    pub fn conservative_dormant(brick: [i32; 3]) -> Self {
        Self {
            brick,
            supported_faces: [true; 6],
            max_compressive_capacity_n: 1_000_000.0,
            max_shear_capacity_n: 250_000.0,
            is_dormant: true,
        }
    }

    /// Empty/void neighbor summary offering zero boundary support.
    pub fn unsupported(brick: [i32; 3]) -> Self {
        Self {
            brick,
            supported_faces: [false; 6],
            max_compressive_capacity_n: 0.0,
            max_shear_capacity_n: 0.0,
            is_dormant: false,
        }
    }

    /// Custom per-face support summary for partially supported neighbor bricks.
    pub fn with_faces(
        brick: [i32; 3],
        supported_faces: [bool; 6],
        max_compressive_capacity_n: f32,
        max_shear_capacity_n: f32,
        is_dormant: bool,
    ) -> Self {
        Self {
            brick,
            supported_faces,
            max_compressive_capacity_n: max_compressive_capacity_n.max(0.0),
            max_shear_capacity_n: max_shear_capacity_n.max(0.0),
            is_dormant,
        }
    }

    /// Returns `true` if this neighbor brick supports contact on `face`.
    pub fn supports_face(&self, face: BoundaryFace) -> bool {
        self.supported_faces[face.index()] && self.max_compressive_capacity_n > 0.0
    }
}

/// Sleep state for a voxel brick during incremental structural evaluation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum BrickSleepState {
    Sleeping,
    Awake,
}

/// Ground and explicit world-space anchor rules for structural stability.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct GroundAnchorRule {
    /// Any solid voxel with `y <= ground_y` is anchored to bedrock/terrain.
    pub ground_y: i32,
    /// Additional explicitly anchored voxel coordinates (e.g., pinned abutments).
    pub extra_anchors: BTreeSet<[i32; 3]>,
}

impl Default for GroundAnchorRule {
    fn default() -> Self {
        Self {
            ground_y: 0,
            extra_anchors: BTreeSet::new(),
        }
    }
}

/// Configuration for deterministic structural stability solving.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StructureConfig {
    pub ground_anchor: GroundAnchorRule,
    pub gravity_m_s2: f32,
    pub strength_table: MaterialStrengthTable,
    pub allow_arch_compression: bool,
    pub conservative_unloaded_neighbors: bool,
}

impl Default for StructureConfig {
    fn default() -> Self {
        Self {
            ground_anchor: GroundAnchorRule::default(),
            gravity_m_s2: 9.81,
            strength_table: MaterialStrengthTable::builtin_defaults(),
            allow_arch_compression: true,
            conservative_unloaded_neighbors: true,
        }
    }
}

/// Reason a detached or overloaded component failed stability checks.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CollapseReason {
    DisconnectedFromSupport,
    CantileverExceeded,
    CompressiveOverload,
}

/// A deterministic, sorted unsupported connected component slated for fracture/collapse.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct UnsupportedComponent {
    pub component_index: u32,
    pub reason: CollapseReason,
    pub voxels: Vec<([i32; 3], u16)>,
    pub bounds: ([i32; 3], [i32; 3]),
    pub total_mass_kg: f32,
}

/// Full deterministic output of a structural stability pass.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct StructureAnalysis {
    pub awake_bricks: Vec<[i32; 3]>,
    pub sleeping_bricks: Vec<[i32; 3]>,
    pub brick_states: BTreeMap<[i32; 3], BrickSleepState>,
    pub supported_voxel_count: usize,
    pub unsupported_voxel_count: usize,
    pub anchor_voxel_count: usize,
    pub arch_supported_voxel_count: usize,
    pub unsupported_components: Vec<UnsupportedComponent>,
}

impl StructureAnalysis {
    pub fn has_collapse(&self) -> bool {
        !self.unsupported_components.is_empty()
    }

    pub fn is_brick_sleeping(&self, brick: [i32; 3]) -> bool {
        matches!(self.brick_states.get(&brick), Some(BrickSleepState::Sleeping))
    }

    pub fn is_brick_awake(&self, brick: [i32; 3]) -> bool {
        matches!(self.brick_states.get(&brick), Some(BrickSleepState::Awake))
    }
}

/// Compute a conservative `SupportSummary` for a currently loaded brick by inspecting
/// whether it has solid voxels on each of its 6 boundary faces.
pub fn summarize_brick_support(
    field: &VoxelField,
    brick: [i32; 3],
    strength_table: &MaterialStrengthTable,
    is_dormant: bool,
) -> SupportSummary {
    let key = (brick[0], brick[1], brick[2]);
    let Some(b) = field.bricks().get(&key) else {
        return SupportSummary::unsupported(brick);
    };
    if b.is_empty() {
        return SupportSummary::unsupported(brick);
    }

    let mut faces = [false; 6];
    let mut max_comp = 0.0_f32;
    let mut max_shear = 0.0_f32;
    let vs = field.voxel_size_meters();

    for ly in 0..BRICK_SIZE {
        for lz in 0..BRICK_SIZE {
            for lx in 0..BRICK_SIZE {
                if let Some(cell) = b.get(lx, ly, lz) {
                    if !cell.solid {
                        continue;
                    }
                    let mat = strength_table.get(cell.semantic_material_id);
                    let comp = mat.max_compressive_force_n(vs);
                    let shear = mat.shear_strength_kpa * 1000.0 * vs * vs;
                    max_comp = max_comp.max(comp);
                    max_shear = max_shear.max(shear);
                    if lx == 0 {
                        faces[BoundaryFace::NegX.index()] = true;
                    }
                    if lx + 1 == BRICK_SIZE {
                        faces[BoundaryFace::PosX.index()] = true;
                    }
                    if ly == 0 {
                        faces[BoundaryFace::NegY.index()] = true;
                    }
                    if ly + 1 == BRICK_SIZE {
                        faces[BoundaryFace::PosY.index()] = true;
                    }
                    if lz == 0 {
                        faces[BoundaryFace::NegZ.index()] = true;
                    }
                    if lz + 1 == BRICK_SIZE {
                        faces[BoundaryFace::PosZ.index()] = true;
                    }
                }
            }
        }
    }

    SupportSummary::with_faces(brick, faces, max_comp, max_shear, is_dormant)
}

/// Run deterministic structural stability analysis over `field`.
///
/// - When `active_bricks` is `Some(set)`, only bricks in `set` are woken and evaluated.
///   All other occupied bricks remain `BrickSleepState::Sleeping` and provide conservative
///   boundary support across shared seams without waking up.
/// - When `active_bricks` is `None`, all occupied bricks in `field` are evaluated.
/// - Unloaded neighbor bricks present in `neighbor_summaries` contribute boundary support
///   according to their `SupportSummary`.
pub fn analyze_structure(
    field: &VoxelField,
    config: &StructureConfig,
    active_bricks: Option<&BTreeSet<[i32; 3]>>,
    neighbor_summaries: &BTreeMap<[i32; 3], SupportSummary>,
) -> StructureAnalysis {
    let mut occupied_bricks: BTreeSet<[i32; 3]> = BTreeSet::new();
    for &(bx, by, bz) in field.bricks().keys() {
        if let Some(brick) = field.bricks().get(&(bx, by, bz)) {
            if !brick.is_empty() {
                occupied_bricks.insert([bx, by, bz]);
            }
        }
    }

    let mut brick_states: BTreeMap<[i32; 3], BrickSleepState> = BTreeMap::new();
    let mut awake_bricks: Vec<[i32; 3]> = Vec::new();
    let mut sleeping_bricks: Vec<[i32; 3]> = Vec::new();
    let mut awake_set: BTreeSet<[i32; 3]> = BTreeSet::new();
    let mut sleeping_set: BTreeSet<[i32; 3]> = BTreeSet::new();

    for &b in &occupied_bricks {
        let is_awake = match active_bricks {
            Some(filter) => filter.contains(&b),
            None => true,
        };
        if is_awake {
            brick_states.insert(b, BrickSleepState::Awake);
            awake_bricks.push(b);
            awake_set.insert(b);
        } else {
            brick_states.insert(b, BrickSleepState::Sleeping);
            sleeping_bricks.push(b);
            sleeping_set.insert(b);
        }
    }

    // Collect all solid voxels belonging to awake bricks in deterministic (x, y, z) order.
    let mut awake_voxels: BTreeMap<[i32; 3], VoxelCell> = BTreeMap::new();
    for &b in &awake_bricks {
        let key = (b[0], b[1], b[2]);
        let Some(brick) = field.bricks().get(&key) else {
            continue;
        };
        let ox = b[0].saturating_mul(BRICK_SIZE as i32);
        let oy = b[1].saturating_mul(BRICK_SIZE as i32);
        let oz = b[2].saturating_mul(BRICK_SIZE as i32);
        for lx in 0..BRICK_SIZE {
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    if let Some(cell) = brick.get(lx, ly, lz) {
                        if cell.solid {
                            let coord = [
                                ox.saturating_add(lx as i32),
                                oy.saturating_add(ly as i32),
                                oz.saturating_add(lz as i32),
                            ];
                            awake_voxels.insert(coord, cell);
                        }
                    }
                }
            }
        }
    }

    if awake_voxels.is_empty() {
        return StructureAnalysis {
            awake_bricks,
            sleeping_bricks,
            brick_states,
            supported_voxel_count: 0,
            unsupported_voxel_count: 0,
            anchor_voxel_count: 0,
            arch_supported_voxel_count: 0,
            unsupported_components: Vec::new(),
        };
    }

    // Step 1: Identify direct anchors (ground, explicit pins, sleeping brick boundary contact,
    // or unloaded neighbor SupportSummary boundary contact).
    let mut anchors: BTreeSet<[i32; 3]> = BTreeSet::new();
    for &coord in awake_voxels.keys() {
        if is_anchored_voxel(
            coord,
            field,
            config,
            &awake_set,
            &sleeping_set,
            neighbor_summaries,
        ) {
            anchors.insert(coord);
        }
    }

    let mut analysis = solve_voxel_graph(
        awake_voxels,
        anchors,
        config,
        field.voxel_size_meters(),
        false,
    );
    analysis.awake_bricks = awake_bricks;
    analysis.sleeping_bricks = sleeping_bricks;
    analysis.brick_states = brick_states;
    analysis
}

/// Trace the post-edit components on both sides of every removed face. The
/// authoritative field includes the region's foundations even if its render
/// chunks are unloaded. Stream residency and summaries cannot create anchors.
pub(crate) fn analyze_destruction(
    field: &VoxelField,
    config: &StructureConfig,
    changed: impl IntoIterator<Item = [i32; 3]>,
) -> StructureAnalysis {
    let mut voxels = BTreeMap::new();
    let mut visited = BTreeSet::new();
    let mut queue = VecDeque::new();
    for coord in changed {
        queue.push_back(coord);
        queue.extend(adjacent_voxels(coord));
    }
    while let Some(coord) = queue.pop_front() {
        if !visited.insert(coord) {
            continue;
        }
        if let Some(cell) = field
            .get_voxel(coord[0], coord[1], coord[2])
            .filter(|cell| cell.solid)
        {
            voxels.insert(coord, cell);
            // A solid below the foundation plane cannot become detached. Stop
            // there so edits do not traverse the connected bedrock everywhere.
            if coord[1] > config.ground_anchor.ground_y {
                queue.extend(adjacent_voxels(coord));
            }
        }
    }
    let anchors = voxels
        .keys()
        .copied()
        .filter(|coord| {
            coord[1] <= config.ground_anchor.ground_y
                || config.ground_anchor.extra_anchors.contains(coord)
        })
        .collect();
    solve_voxel_graph(voxels, anchors, config, field.voxel_size_meters(), true)
}

pub(crate) fn adjacent_voxels(coord: [i32; 3]) -> impl Iterator<Item = [i32; 3]> {
    BoundaryFace::ALL.into_iter().filter_map(move |face| {
        let [x, y, z] = face.offset();
        Some([
            coord[0].checked_add(x)?,
            coord[1].checked_add(y)?,
            coord[2].checked_add(z)?,
        ])
    })
}

fn solve_voxel_graph(
    awake_voxels: BTreeMap<[i32; 3], VoxelCell>,
    anchors: BTreeSet<[i32; 3]>,
    config: &StructureConfig,
    voxel_size_meters: f32,
    strict: bool,
) -> StructureAnalysis {
    // Step 2: Check compressive column overload iteratively until fixed point.
    let mut crushed = BTreeSet::new();
    let mut excluded = BTreeSet::new();
    let (supported_set, arch_supported_count) = loop {
        let (supported, arch_count) =
            solve_supported_set(&awake_voxels, &anchors, &excluded, config);
        let overloaded =
            find_overloaded_columns(&awake_voxels, &supported, voxel_size_meters, config);
        let overloaded: Vec<_> = overloaded
            .into_iter()
            .filter(|coord| !strict || coord[1] > config.ground_anchor.ground_y)
            .collect();
        if !overloaded.is_empty() {
            crushed.extend(overloaded.iter().copied());
            excluded.extend(overloaded);
            continue;
        }
        if strict {
            // A thrust path can pass through a cell that itself has no valid
            // support. Re-solve without failed cells until every path is stable.
            let old_count = excluded.len();
            excluded.extend(
                awake_voxels
                    .keys()
                    .filter(|coord| !supported.contains(*coord)),
            );
            if excluded.len() > old_count {
                continue;
            }
        }
        break (supported, arch_count);
    };

    // Step 3: Partition all remaining unsupported awake voxels into deterministic 6-connected components.
    let mut unsupported_coords: BTreeSet<[i32; 3]> = BTreeSet::new();
    for &coord in awake_voxels.keys() {
        if !supported_set.contains(&coord) {
            unsupported_coords.insert(coord);
        }
    }

    // Determine which unsupported voxels belong to a 6-connected component that had an anchor
    // (CantileverExceeded / CompressiveOverload) vs completely disconnected.
    let mut anchored_reachable: BTreeSet<[i32; 3]> = BTreeSet::new();
    let mut queue: VecDeque<[i32; 3]> = VecDeque::new();
    for &a in &anchors {
        if awake_voxels.contains_key(&a) && anchored_reachable.insert(a) {
            queue.push_back(a);
        }
    }
    while let Some(cur) = queue.pop_front() {
        for face in BoundaryFace::ALL {
            let d = face.offset();
            let next = [
                cur[0].saturating_add(d[0]),
                cur[1].saturating_add(d[1]),
                cur[2].saturating_add(d[2]),
            ];
            if awake_voxels.contains_key(&next) && anchored_reachable.insert(next) {
                queue.push_back(next);
            }
        }
    }

    let mut visited_unsup: BTreeSet<[i32; 3]> = BTreeSet::new();
    let mut components: Vec<UnsupportedComponent> = Vec::new();
    let vs = voxel_size_meters;

    for &start in &unsupported_coords {
        if visited_unsup.contains(&start) {
            continue;
        }
        let mut comp_coords: Vec<[i32; 3]> = Vec::new();
        let mut bfs: VecDeque<[i32; 3]> = VecDeque::new();
        visited_unsup.insert(start);
        bfs.push_back(start);

        let mut had_crushed = false;
        let mut had_anchored_connection = false;

        while let Some(cur) = bfs.pop_front() {
            if crushed.contains(&cur) {
                had_crushed = true;
            }
            if anchored_reachable.contains(&cur) {
                had_anchored_connection = true;
            }
            comp_coords.push(cur);

            for face in BoundaryFace::ALL {
                let d = face.offset();
                let next = [
                    cur[0].saturating_add(d[0]),
                    cur[1].saturating_add(d[1]),
                    cur[2].saturating_add(d[2]),
                ];
                if unsupported_coords.contains(&next) && visited_unsup.insert(next) {
                    bfs.push_back(next);
                }
            }
        }

        comp_coords.sort();
        let mut min_v = [i32::MAX; 3];
        let mut max_v = [i32::MIN; 3];
        let mut voxels_out: Vec<([i32; 3], u16)> = Vec::with_capacity(comp_coords.len());
        let mut total_mass_kg = 0.0_f32;

        for coord in comp_coords {
            let mat_id = awake_voxels
                .get(&coord)
                .map_or(1, |c| c.semantic_material_id);
            let strength = config.strength_table.get(mat_id);
            total_mass_kg += strength.voxel_mass_kg(vs);
            for axis in 0..3 {
                min_v[axis] = min_v[axis].min(coord[axis]);
                max_v[axis] = max_v[axis].max(coord[axis]);
            }
            voxels_out.push((coord, mat_id));
        }

        let reason = if had_crushed {
            CollapseReason::CompressiveOverload
        } else if had_anchored_connection {
            CollapseReason::CantileverExceeded
        } else {
            CollapseReason::DisconnectedFromSupport
        };

        components.push(UnsupportedComponent {
            component_index: 0,
            reason,
            voxels: voxels_out,
            bounds: (min_v, max_v),
            total_mass_kg,
        });
    }

    components.sort_by_key(|c| c.bounds.0);
    for (idx, comp) in components.iter_mut().enumerate() {
        comp.component_index = idx as u32;
    }

    StructureAnalysis {
        supported_voxel_count: supported_set.len(),
        unsupported_voxel_count: unsupported_coords.len(),
        anchor_voxel_count: anchors.len(),
        arch_supported_voxel_count: arch_supported_count,
        unsupported_components: components,
        ..StructureAnalysis::default()
    }
}

fn is_anchored_voxel(
    coord: [i32; 3],
    field: &VoxelField,
    config: &StructureConfig,
    awake_set: &BTreeSet<[i32; 3]>,
    sleeping_set: &BTreeSet<[i32; 3]>,
    neighbor_summaries: &BTreeMap<[i32; 3], SupportSummary>,
) -> bool {
    if coord[1] <= config.ground_anchor.ground_y {
        return true;
    }
    if config.ground_anchor.extra_anchors.contains(&coord) {
        return true;
    }

    let ((bx, by, bz), (lx, ly, lz)) = split_voxel_coords(coord[0], coord[1], coord[2]);
    let cur_brick = [bx, by, bz];

    for face in BoundaryFace::ALL {
        let on_boundary = match face {
            BoundaryFace::NegX => lx == 0,
            BoundaryFace::PosX => lx + 1 == BRICK_SIZE,
            BoundaryFace::NegY => ly == 0,
            BoundaryFace::PosY => ly + 1 == BRICK_SIZE,
            BoundaryFace::NegZ => lz == 0,
            BoundaryFace::PosZ => lz + 1 == BRICK_SIZE,
        };
        if !on_boundary {
            continue;
        }
        let d = face.offset();
        let nb_brick = [
            cur_brick[0].saturating_add(d[0]),
            cur_brick[1].saturating_add(d[1]),
            cur_brick[2].saturating_add(d[2]),
        ];
        if awake_set.contains(&nb_brick) {
            continue;
        }

        // If the neighbor brick is loaded and sleeping, check direct face contact with a solid voxel.
        if sleeping_set.contains(&nb_brick) {
            let nx = coord[0].saturating_add(d[0]);
            let ny = coord[1].saturating_add(d[1]);
            let nz = coord[2].saturating_add(d[2]);
            if field.is_solid(nx, ny, nz) {
                return true;
            }
            continue;
        }

        // Unloaded neighbor brick: consult explicit SupportSummary if present.
        if let Some(summary) = neighbor_summaries.get(&nb_brick) {
            if summary.supports_face(face.opposite()) {
                return true;
            }
        }
    }

    false
}

/// Solve the set of supported voxels within `awake_voxels` excluding `crushed`.
/// Returns `(supported_voxels, arch_supported_count)`.
fn solve_supported_set(
    awake_voxels: &BTreeMap<[i32; 3], VoxelCell>,
    anchors: &BTreeSet<[i32; 3]>,
    crushed: &BTreeSet<[i32; 3]>,
    config: &StructureConfig,
) -> (BTreeSet<[i32; 3]>, usize) {
    let mut supported: BTreeSet<[i32; 3]> = BTreeSet::new();

    // 1. Direct anchors (not crushed) are vertically grounded.
    let mut vertically_grounded: BTreeSet<[i32; 3]> = BTreeSet::new();
    for &a in anchors {
        if awake_voxels.contains_key(&a) && !crushed.contains(&a) {
            vertically_grounded.insert(a);
            supported.insert(a);
        }
    }

    // 2. Propagate vertical compression columns upward from vertically grounded voxels.
    propagate_vertical_upward(awake_voxels, crushed, &mut vertically_grounded);
    for &v in &vertically_grounded {
        supported.insert(v);
    }

    // 3. Compressive arch path analysis (across brick seams along X or Z):
    // A voxel is arch-supported if it has continuous non-ascending compressive thrust paths
    // to vertically grounded abutments in BOTH opposite directions (+X/-Y and -X/-Y, or +Z/-Y and -Z/-Y).
    let mut arch_supported: BTreeSet<[i32; 3]> = BTreeSet::new();
    if config.allow_arch_compression {
        for (&coord, cell) in awake_voxels {
            if crushed.contains(&coord) || supported.contains(&coord) {
                continue;
            }
            let max_span = config
                .strength_table
                .get(cell.semantic_material_id)
                .max_arch_span_voxels;
            if max_span == 0 {
                continue;
            }
            let arch_x = has_thrust_line(
                coord,
                [-1, 0, 0],
                max_span,
                awake_voxels,
                crushed,
                &vertically_grounded,
            ) && has_thrust_line(
                coord,
                [1, 0, 0],
                max_span,
                awake_voxels,
                crushed,
                &vertically_grounded,
            );
            let arch_z = if arch_x {
                false
            } else {
                has_thrust_line(
                    coord,
                    [0, 0, -1],
                    max_span,
                    awake_voxels,
                    crushed,
                    &vertically_grounded,
                ) && has_thrust_line(
                    coord,
                    [0, 0, 1],
                    max_span,
                    awake_voxels,
                    crushed,
                    &vertically_grounded,
                )
            };

            if arch_x || arch_z {
                arch_supported.insert(coord);
                supported.insert(coord);
            }
        }
        // Any spandrel or bridge deck resting directly atop an arch is also vertically supported.
        propagate_vertical_upward(awake_voxels, crushed, &mut supported);
    }

    // 4. Cantilever / lateral shear & tensile overhang propagation from supported voxels.
    // Track minimum cantilever distance from any vertically/arch supported voxel.
    let mut dist: BTreeMap<[i32; 3], u32> = BTreeMap::new();
    let mut queue: VecDeque<[i32; 3]> = VecDeque::new();
    for &s in &supported {
        dist.insert(s, 0);
        queue.push_back(s);
    }

    while let Some(cur) = queue.pop_front() {
        let cur_d = dist.get(&cur).copied().unwrap_or(u32::MAX);
        for face in BoundaryFace::ALL {
            let d = face.offset();
            let next = [
                cur[0].saturating_add(d[0]),
                cur[1].saturating_add(d[1]),
                cur[2].saturating_add(d[2]),
            ];
            let Some(next_cell) = awake_voxels.get(&next) else {
                continue;
            };
            if crushed.contains(&next) {
                continue;
            }
            let mat = config.strength_table.get(next_cell.semantic_material_id);
            let step_cost = match face {
                // Sitting directly on top of a supported voxel resets/preserves distance if cur_d == 0,
                // or adds 0 additional horizontal cantilever.
                BoundaryFace::PosY => 0,
                // Hanging underneath costs 2 cantilever steps (tensile).
                BoundaryFace::NegY => 2,
                // Lateral shear overhang costs 1 cantilever step.
                BoundaryFace::NegX
                | BoundaryFace::PosX
                | BoundaryFace::NegZ
                | BoundaryFace::PosZ => 1,
            };
            let next_d = cur_d.saturating_add(step_cost);
            if next_d <= mat.max_cantilever_voxels {
                let existing = dist.get(&next).copied().unwrap_or(u32::MAX);
                if next_d < existing {
                    dist.insert(next, next_d);
                    supported.insert(next);
                    queue.push_back(next);
                }
            }
        }
    }

    (supported, arch_supported.len())
}

fn propagate_vertical_upward(
    awake_voxels: &BTreeMap<[i32; 3], VoxelCell>,
    crushed: &BTreeSet<[i32; 3]>,
    supported: &mut BTreeSet<[i32; 3]>,
) {
    let mut queue: VecDeque<[i32; 3]> = supported.iter().copied().collect();
    while let Some(cur) = queue.pop_front() {
        let above = [cur[0], cur[1].saturating_add(1), cur[2]];
        if awake_voxels.contains_key(&above)
            && !crushed.contains(&above)
            && supported.insert(above)
        {
            queue.push_back(above);
        }
    }
}

/// Checks if a compressive thrust line exists from `start` moving only along `lateral_dir`
/// or downward (`-Y`) to reach any voxel in `vertically_grounded` within `max_steps`.
fn has_thrust_line(
    start: [i32; 3],
    lateral_dir: [i32; 3],
    max_steps: u32,
    awake_voxels: &BTreeMap<[i32; 3], VoxelCell>,
    crushed: &BTreeSet<[i32; 3]>,
    vertically_grounded: &BTreeSet<[i32; 3]>,
) -> bool {
    let mut visited: BTreeSet<[i32; 3]> = BTreeSet::new();
    let mut queue: VecDeque<([i32; 3], u32)> = VecDeque::new();
    visited.insert(start);
    queue.push_back((start, 0));

    let dirs = [lateral_dir, [0, -1, 0]];

    while let Some((cur, steps)) = queue.pop_front() {
        if steps >= max_steps {
            continue;
        }
        for d in dirs {
            let next = [
                cur[0].saturating_add(d[0]),
                cur[1].saturating_add(d[1]),
                cur[2].saturating_add(d[2]),
            ];
            if crushed.contains(&next) || !awake_voxels.contains_key(&next) {
                continue;
            }
            if vertically_grounded.contains(&next) {
                return true;
            }
            if visited.insert(next) {
                queue.push_back((next, steps.saturating_add(1)));
            }
        }
    }

    false
}

/// Accumulate vertical dead-load from top to bottom and return any column voxels whose
/// compressive stress exceeds their material's compressive capacity.
fn find_overloaded_columns(
    awake_voxels: &BTreeMap<[i32; 3], VoxelCell>,
    supported: &BTreeSet<[i32; 3]>,
    voxel_size_meters: f32,
    config: &StructureConfig,
) -> Vec<[i32; 3]> {
    let mut coords: Vec<[i32; 3]> = supported.iter().copied().collect();
    // Sort top-to-bottom (highest Y first), then deterministic (x, z).
    coords.sort_by(|a, b| b[1].cmp(&a[1]).then_with(|| a[0].cmp(&b[0])).then_with(|| a[2].cmp(&b[2])));

    let g = if config.gravity_m_s2.is_finite() && config.gravity_m_s2 > 0.0 {
        config.gravity_m_s2
    } else {
        9.81
    };

    let mut load_n: BTreeMap<[i32; 3], f32> = BTreeMap::new();
    let mut overloaded: Vec<[i32; 3]> = Vec::new();

    for coord in coords {
        let Some(cell) = awake_voxels.get(&coord) else {
            continue;
        };
        let mat = config.strength_table.get(cell.semantic_material_id);
        let self_weight_n = mat.voxel_mass_kg(voxel_size_meters) * g;
        let total_n = load_n.get(&coord).copied().unwrap_or(0.0) + self_weight_n;
        let max_n = mat.max_compressive_force_n(voxel_size_meters);

        if total_n > max_n {
            overloaded.push(coord);
            continue;
        }

        let below = [coord[0], coord[1].saturating_sub(1), coord[2]];
        if supported.contains(&below) {
            let entry = load_n.entry(below).or_insert(0.0);
            *entry += total_n;
        }
    }

    overloaded.sort();
    overloaded
}

/// Inclusive bounds in signed world voxel coordinates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct VoxelBounds {
    pub min: [i32; 3],
    pub max: [i32; 3],
}

impl VoxelBounds {
    pub fn include(&mut self, point: [i32; 3]) {
        for (axis, value) in point.into_iter().enumerate() {
            self.min[axis] = self.min[axis].min(value);
            self.max[axis] = self.max[axis].max(value);
        }
    }

    pub fn covering(points: impl IntoIterator<Item = [i32; 3]>) -> Option<Self> {
        let mut points = points.into_iter();
        let first = points.next()?;
        let mut bounds = Self {
            min: first,
            max: first,
        };
        for point in points {
            bounds.include(point);
        }
        Some(bounds)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StructureKind {
    Bridge,
    Wall,
    Building,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StructureStatus {
    Intact,
    Damaged,
    Breached,
    Collapsed,
}

/// Voxel ownership and critical surfaces supplied by the placement/bearing
/// producer. IDs are the authoritative runtime IDs, including building IDs
/// shared with M2-07 door portals.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StructureSpec {
    pub id: String,
    pub kind: StructureKind,
    pub cells: BTreeSet<[i32; 3]>,
    /// Loss opens a wall shell or interrupts a bridge deck/functional surface.
    #[serde(default)]
    pub breach_cells: BTreeSet<[i32; 3]>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StructureDamageEvent {
    pub revision: u64,
    pub structure_id: String,
    pub previous: StructureStatus,
    pub status: StructureStatus,
    pub affected_route_ids: Vec<String>,
    pub bridge_id: Option<String>,
    pub building_id: Option<String>,
    /// Bounds of detached material at separation, before physics settlement.
    pub debris_bounds: Option<VoxelBounds>,
    /// Replacement voxel count by original semantic material, including cracks.
    pub repair_materials: BTreeMap<u16, u64>,
}
