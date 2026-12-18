//! Binary `.cvox` v1 encoder and decoder byte-aligned with the JS pipeline.
//!
//! Layout (all multi-byte integers and floats are little-endian):
//! - Header (40 bytes):
//!   - `0..4`:   magic `"CVOX"`
//!   - `4..6`:   `version: u16 = 1`
//!   - `6..8`:   `flags: u16`
//!   - `8..12`:  `dim_x: u32`
//!   - `12..16`: `dim_y: u32`
//!   - `16..20`: `dim_z: u32`
//!   - `20..24`: `voxel_size_meters: f32`
//!   - `24..28`: `palette_count: u32`
//!   - `28..32`: `semantic_count: u32`
//!   - `32..36`: `payload_byte_len: u32`
//!   - `36..40`: `crc32: u32` over `palette_bytes + rle_payload_bytes`
//! - Palette (`palette_count * 6` bytes):
//!   - `[r: u8, g: u8, b: u8, flags: u8, semantic_material_id: u16]`
//! - RLE payload (`payload_byte_len` bytes, 8 bytes per run):
//!   - `[count: u32, palette_index: u32]` (`0` = empty air, `1..=palette_count` = 1-based palette index)
//!   - Unpacked in `y * (dim_x * dim_z) + z * dim_x + x` order.

use std::collections::BTreeSet;
use std::fs;
use std::path::Path;
use thiserror::Error;

pub const CVOX_MAGIC: [u8; 4] = *b"CVOX";
pub const CVOX_VERSION_V1: u16 = 1;
pub const CVOX_HEADER_BYTES: usize = 40;
pub const CVOX_PALETTE_ENTRY_BYTES: usize = 6;
pub const CVOX_RLE_RUN_BYTES: usize = 8;

/// Minimum physically valid voxel edge length in meters (`0.1 mm`).
pub const CVOX_MIN_VOXEL_SIZE_METERS: f32 = 1e-4;
/// Maximum physically valid voxel edge length in meters (`100 m`).
pub const CVOX_MAX_VOXEL_SIZE_METERS: f32 = 100.0;

/// Default safety budget limits enforced before any `.cvox` decode allocation.
pub const CVOX_DEFAULT_MAX_AXIS: u32 = 4_096;
pub const CVOX_DEFAULT_MAX_VOXELS: usize = 16_777_216; // 256^3
pub const CVOX_DEFAULT_MAX_PALETTE_ENTRIES: u32 = 65_536;
pub const CVOX_DEFAULT_MAX_PAYLOAD_BYTES: usize = 64 * 1024 * 1024; // 64 MiB

/// Hard decode budget checked prior to allocating palette or voxel buffers.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CvoxDecodeLimits {
    pub max_axis: u32,
    pub max_voxels: usize,
    pub max_palette_entries: u32,
    pub max_payload_bytes: usize,
}

impl Default for CvoxDecodeLimits {
    fn default() -> Self {
        Self {
            max_axis: CVOX_DEFAULT_MAX_AXIS,
            max_voxels: CVOX_DEFAULT_MAX_VOXELS,
            max_palette_entries: CVOX_DEFAULT_MAX_PALETTE_ENTRIES,
            max_payload_bytes: CVOX_DEFAULT_MAX_PAYLOAD_BYTES,
        }
    }
}

#[derive(Debug, Error)]
pub enum CvoxError {
    #[error("I/O error reading or writing .cvox data: {0}")]
    Io(#[from] std::io::Error),
    #[error("buffer too small for .cvox header: got {actual} bytes, need at least {expected}")]
    TruncatedHeader { actual: usize, expected: usize },
    #[error("invalid .cvox magic bytes: {0:?}")]
    InvalidMagic([u8; 4]),
    #[error("unsupported .cvox version: {0}")]
    UnsupportedVersion(u16),
    #[error("invalid voxel dimensions: ({0}, {1}, {2})")]
    InvalidDimensions(u32, u32, u32),
    #[error("invalid voxel_size_meters: {0}")]
    InvalidVoxelSize(f32),
    #[error("payload byte length {0} is not a multiple of 8")]
    UnalignedPayloadLength(u32),
    #[error("buffer size mismatch: expected {expected} bytes, got {actual}")]
    LengthMismatch { expected: usize, actual: usize },
    #[error("CRC32 mismatch: header={expected:#010x}, computed={actual:#010x}")]
    CrcMismatch { expected: u32, actual: u32 },
    #[error("palette index {index} out of bounds for palette_count {palette_count}")]
    PaletteIndexOutOfRange { index: u32, palette_count: u32 },
    #[error("RLE run has zero count")]
    ZeroRleCount,
    #[error("RLE voxel count mismatch: expected {expected}, unpacked {actual}")]
    VoxelCountMismatch { expected: u64, actual: u64 },
    #[error("integer overflow while computing .cvox layout")]
    Overflow,
    #[error("decode budget exceeded for {kind}: actual {actual} > limit {limit}")]
    BudgetExceeded {
        kind: &'static str,
        actual: u64,
        limit: u64,
    },
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct CvoxHeader {
    pub version: u16,
    pub flags: u16,
    pub dim_x: u32,
    pub dim_y: u32,
    pub dim_z: u32,
    pub voxel_size_meters: f32,
    pub palette_count: u32,
    pub semantic_count: u32,
    pub payload_byte_len: u32,
    pub crc32: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CvoxPaletteEntry {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub flags: u8,
    pub semantic_material_id: u16,
}

#[derive(Debug, Clone, PartialEq)]
pub struct CvoxModel {
    pub flags: u16,
    pub dim_x: u32,
    pub dim_y: u32,
    pub dim_z: u32,
    pub voxel_size_meters: f32,
    pub palette: Vec<CvoxPaletteEntry>,
    /// Linear array of palette indices in `y * (dim_x * dim_z) + z * dim_x + x` order.
    pub voxels: Vec<u32>,
}

/// Blueprint §1.3 alias for a decoded `.cvox` v1 voxel volume.
pub type CvoxVolume = CvoxModel;

/// Decode `.cvox` v1 binary bytes into a validated `CvoxVolume` using default budget limits.
pub fn load_cvox_bytes(bytes: &[u8]) -> Result<CvoxVolume, CvoxError> {
    load_cvox_bytes_with_limits(bytes, CvoxDecodeLimits::default())
}

/// Decode `.cvox` v1 binary bytes into a validated `CvoxVolume` with explicit budget limits.
///
/// Validates header, dimension products via `checked_mul`, budget caps, exact buffer length,
/// and CRC32 before performing any heap allocation for palette or voxel storage.
pub fn load_cvox_bytes_with_limits(
    bytes: &[u8],
    limits: CvoxDecodeLimits,
) -> Result<CvoxVolume, CvoxError> {
    let header = parse_header(bytes)?;

    if header.dim_x > limits.max_axis {
        return Err(CvoxError::BudgetExceeded {
            kind: "dim_x",
            actual: header.dim_x as u64,
            limit: limits.max_axis as u64,
        });
    }
    if header.dim_y > limits.max_axis {
        return Err(CvoxError::BudgetExceeded {
            kind: "dim_y",
            actual: header.dim_y as u64,
            limit: limits.max_axis as u64,
        });
    }
    if header.dim_z > limits.max_axis {
        return Err(CvoxError::BudgetExceeded {
            kind: "dim_z",
            actual: header.dim_z as u64,
            limit: limits.max_axis as u64,
        });
    }

    let expected_voxels = total_voxels_checked(header.dim_x, header.dim_y, header.dim_z)?;
    if expected_voxels > limits.max_voxels {
        return Err(CvoxError::BudgetExceeded {
            kind: "total_voxels",
            actual: expected_voxels as u64,
            limit: limits.max_voxels as u64,
        });
    }

    if header.palette_count > limits.max_palette_entries {
        return Err(CvoxError::BudgetExceeded {
            kind: "palette_count",
            actual: header.palette_count as u64,
            limit: limits.max_palette_entries as u64,
        });
    }

    let payload_bytes_len = header.payload_byte_len as usize;
    if payload_bytes_len > limits.max_payload_bytes {
        return Err(CvoxError::BudgetExceeded {
            kind: "payload_byte_len",
            actual: payload_bytes_len as u64,
            limit: limits.max_payload_bytes as u64,
        });
    }

    let palette_bytes_len = (header.palette_count as usize)
        .checked_mul(CVOX_PALETTE_ENTRY_BYTES)
        .ok_or(CvoxError::Overflow)?;
    let expected_total_len = CVOX_HEADER_BYTES
        .checked_add(palette_bytes_len)
        .and_then(|v| v.checked_add(payload_bytes_len))
        .ok_or(CvoxError::Overflow)?;

    if bytes.len() != expected_total_len {
        return Err(CvoxError::LengthMismatch {
            expected: expected_total_len,
            actual: bytes.len(),
        });
    }

    let body = &bytes[CVOX_HEADER_BYTES..expected_total_len];
    let computed_crc = crc32fast::hash(body);
    if computed_crc != header.crc32 {
        return Err(CvoxError::CrcMismatch {
            expected: header.crc32,
            actual: computed_crc,
        });
    }

    let palette_slice = &body[..palette_bytes_len];
    let payload_slice = &body[palette_bytes_len..];

    let mut palette = Vec::with_capacity(header.palette_count as usize);
    for chunk in palette_slice.chunks_exact(CVOX_PALETTE_ENTRY_BYTES) {
        let semantic_material_id = u16::from_le_bytes([chunk[4], chunk[5]]);
        palette.push(CvoxPaletteEntry {
            r: chunk[0],
            g: chunk[1],
            b: chunk[2],
            flags: chunk[3],
            semantic_material_id,
        });
    }

    let mut voxels = Vec::with_capacity(expected_voxels);
    let mut unpacked_total: u64 = 0;

    for chunk in payload_slice.chunks_exact(CVOX_RLE_RUN_BYTES) {
        let count = u32::from_le_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]);
        let palette_index = u32::from_le_bytes([chunk[4], chunk[5], chunk[6], chunk[7]]);
        if count == 0 {
            return Err(CvoxError::ZeroRleCount);
        }
        if palette_index > header.palette_count {
            return Err(CvoxError::PaletteIndexOutOfRange {
                index: palette_index,
                palette_count: header.palette_count,
            });
        }
        unpacked_total = unpacked_total
            .checked_add(count as u64)
            .ok_or(CvoxError::Overflow)?;
        if unpacked_total > expected_voxels as u64 {
            return Err(CvoxError::VoxelCountMismatch {
                expected: expected_voxels as u64,
                actual: unpacked_total,
            });
        }
        let next_len = voxels
            .len()
            .checked_add(count as usize)
            .ok_or(CvoxError::Overflow)?;
        voxels.resize(next_len, palette_index);
    }

    if unpacked_total != expected_voxels as u64 {
        return Err(CvoxError::VoxelCountMismatch {
            expected: expected_voxels as u64,
            actual: unpacked_total,
        });
    }

    Ok(CvoxModel {
        flags: header.flags,
        dim_x: header.dim_x,
        dim_y: header.dim_y,
        dim_z: header.dim_z,
        voxel_size_meters: header.voxel_size_meters,
        palette,
        voxels,
    })
}

/// Encode a `CvoxVolume` into `.cvox` v1 binary bytes.
pub fn encode_cvox_v1(volume: &CvoxVolume) -> Result<Vec<u8>, CvoxError> {
    if volume.dim_x == 0 || volume.dim_y == 0 || volume.dim_z == 0 {
        return Err(CvoxError::InvalidDimensions(
            volume.dim_x,
            volume.dim_y,
            volume.dim_z,
        ));
    }
    if !is_valid_voxel_size(volume.voxel_size_meters) {
        return Err(CvoxError::InvalidVoxelSize(volume.voxel_size_meters));
    }
    let expected_voxels = volume.total_voxels()?;
    if volume.voxels.len() != expected_voxels {
        return Err(CvoxError::VoxelCountMismatch {
            expected: expected_voxels as u64,
            actual: volume.voxels.len() as u64,
        });
    }

    let palette_count = u32::try_from(volume.palette.len()).map_err(|_| CvoxError::Overflow)?;
    let mut distinct_semantics = BTreeSet::new();
    for entry in &volume.palette {
        distinct_semantics.insert(entry.semantic_material_id);
    }
    let semantic_count =
        u32::try_from(distinct_semantics.len()).map_err(|_| CvoxError::Overflow)?;

    let mut runs: Vec<(u32, u32)> = Vec::new();
    for &palette_index in &volume.voxels {
        if palette_index > palette_count {
            return Err(CvoxError::PaletteIndexOutOfRange {
                index: palette_index,
                palette_count,
            });
        }
        if let Some(last) = runs.last_mut() {
            if last.1 == palette_index && last.0 < u32::MAX {
                last.0 += 1;
                continue;
            }
        }
        runs.push((1, palette_index));
    }

    let palette_bytes_len = volume
        .palette
        .len()
        .checked_mul(CVOX_PALETTE_ENTRY_BYTES)
        .ok_or(CvoxError::Overflow)?;
    let payload_bytes_len = runs
        .len()
        .checked_mul(CVOX_RLE_RUN_BYTES)
        .ok_or(CvoxError::Overflow)?;
    let payload_byte_len_u32 =
        u32::try_from(payload_bytes_len).map_err(|_| CvoxError::Overflow)?;

    let mut body = Vec::with_capacity(
        palette_bytes_len
            .checked_add(payload_bytes_len)
            .ok_or(CvoxError::Overflow)?,
    );

    for entry in &volume.palette {
        body.push(entry.r);
        body.push(entry.g);
        body.push(entry.b);
        body.push(entry.flags);
        body.extend_from_slice(&entry.semantic_material_id.to_le_bytes());
    }

    for (count, palette_index) in runs {
        body.extend_from_slice(&count.to_le_bytes());
        body.extend_from_slice(&palette_index.to_le_bytes());
    }

    let crc32 = crc32fast::hash(&body);

    let total_len = CVOX_HEADER_BYTES
        .checked_add(body.len())
        .ok_or(CvoxError::Overflow)?;
    let mut out = Vec::with_capacity(total_len);
    out.extend_from_slice(&CVOX_MAGIC);
    out.extend_from_slice(&CVOX_VERSION_V1.to_le_bytes());
    out.extend_from_slice(&volume.flags.to_le_bytes());
    out.extend_from_slice(&volume.dim_x.to_le_bytes());
    out.extend_from_slice(&volume.dim_y.to_le_bytes());
    out.extend_from_slice(&volume.dim_z.to_le_bytes());
    out.extend_from_slice(&volume.voxel_size_meters.to_le_bytes());
    out.extend_from_slice(&palette_count.to_le_bytes());
    out.extend_from_slice(&semantic_count.to_le_bytes());
    out.extend_from_slice(&payload_byte_len_u32.to_le_bytes());
    out.extend_from_slice(&crc32.to_le_bytes());
    out.extend_from_slice(&body);

    Ok(out)
}

impl CvoxModel {
    /// Total number of voxel cells (`dim_x * dim_y * dim_z`).
    pub fn total_voxels(&self) -> Result<usize, CvoxError> {
        total_voxels_checked(self.dim_x, self.dim_y, self.dim_z)
    }

    /// Compute linear index for `(x, y, z)` in `y * (dim_x * dim_z) + z * dim_x + x` order.
    pub fn linear_index(&self, x: u32, y: u32, z: u32) -> Option<usize> {
        if x >= self.dim_x || y >= self.dim_y || z >= self.dim_z {
            return None;
        }
        let xz = (self.dim_x as usize).checked_mul(self.dim_z as usize)?;
        let y_off = (y as usize).checked_mul(xz)?;
        let z_off = (z as usize).checked_mul(self.dim_x as usize)?;
        y_off.checked_add(z_off)?.checked_add(x as usize)
    }

    /// Read the palette index at `(x, y, z)`.
    pub fn get_palette_index(&self, x: u32, y: u32, z: u32) -> Option<u32> {
        let idx = self.linear_index(x, y, z)?;
        self.voxels.get(idx).copied()
    }

    /// Look up a palette entry by its 1-based `.cvox` palette index (`0` = empty air).
    pub fn palette_entry_for_index(&self, palette_index: u32) -> Option<CvoxPaletteEntry> {
        if palette_index == 0 {
            return None;
        }
        self.palette.get((palette_index - 1) as usize).copied()
    }

    /// Read the palette entry at `(x, y, z)` (`None` for out-of-bounds or air `0`).
    pub fn get_palette_entry(&self, x: u32, y: u32, z: u32) -> Option<CvoxPaletteEntry> {
        let palette_index = self.get_palette_index(x, y, z)?;
        self.palette_entry_for_index(palette_index)
    }

    /// Encode this model into `.cvox` v1 binary bytes.
    pub fn encode(&self) -> Result<Vec<u8>, CvoxError> {
        encode_cvox_v1(self)
    }

    /// Decode `.cvox` v1 binary bytes into a validated model.
    pub fn decode(bytes: &[u8]) -> Result<Self, CvoxError> {
        load_cvox_bytes(bytes)
    }

    /// Load and decode a `.cvox` file from disk.
    pub fn from_file(path: impl AsRef<Path>) -> Result<Self, CvoxError> {
        let bytes = fs::read(path)?;
        load_cvox_bytes(&bytes)
    }

    /// Encode and write this model to disk as a `.cvox` file.
    pub fn to_file(&self, path: impl AsRef<Path>) -> Result<(), CvoxError> {
        let bytes = encode_cvox_v1(self)?;
        fs::write(path, bytes)?;
        Ok(())
    }
}

/// Parse and validate the 40-byte `.cvox` v1 header.
pub fn parse_header(bytes: &[u8]) -> Result<CvoxHeader, CvoxError> {
    if bytes.len() < CVOX_HEADER_BYTES {
        return Err(CvoxError::TruncatedHeader {
            actual: bytes.len(),
            expected: CVOX_HEADER_BYTES,
        });
    }

    let magic = [bytes[0], bytes[1], bytes[2], bytes[3]];
    if magic != CVOX_MAGIC {
        return Err(CvoxError::InvalidMagic(magic));
    }

    let version = u16::from_le_bytes([bytes[4], bytes[5]]);
    if version != CVOX_VERSION_V1 {
        return Err(CvoxError::UnsupportedVersion(version));
    }

    let flags = u16::from_le_bytes([bytes[6], bytes[7]]);
    let dim_x = read_u32_le(bytes, 8)?;
    let dim_y = read_u32_le(bytes, 12)?;
    let dim_z = read_u32_le(bytes, 16)?;
    if dim_x == 0 || dim_y == 0 || dim_z == 0 {
        return Err(CvoxError::InvalidDimensions(dim_x, dim_y, dim_z));
    }

    let voxel_size_meters = f32::from_le_bytes([bytes[20], bytes[21], bytes[22], bytes[23]]);
    if !is_valid_voxel_size(voxel_size_meters) {
        return Err(CvoxError::InvalidVoxelSize(voxel_size_meters));
    }

    let palette_count = read_u32_le(bytes, 24)?;
    let semantic_count = read_u32_le(bytes, 28)?;
    let payload_byte_len = read_u32_le(bytes, 32)?;
    if payload_byte_len % (CVOX_RLE_RUN_BYTES as u32) != 0 {
        return Err(CvoxError::UnalignedPayloadLength(payload_byte_len));
    }
    let crc32 = read_u32_le(bytes, 36)?;

    Ok(CvoxHeader {
        version,
        flags,
        dim_x,
        dim_y,
        dim_z,
        voxel_size_meters,
        palette_count,
        semantic_count,
        payload_byte_len,
        crc32,
    })
}

#[inline]
fn is_valid_voxel_size(voxel_size_meters: f32) -> bool {
    voxel_size_meters.is_finite()
        && voxel_size_meters >= CVOX_MIN_VOXEL_SIZE_METERS
        && voxel_size_meters <= CVOX_MAX_VOXEL_SIZE_METERS
}

fn read_u32_le(bytes: &[u8], offset: usize) -> Result<u32, CvoxError> {
    let slice = bytes
        .get(offset..offset + 4)
        .ok_or(CvoxError::TruncatedHeader {
            actual: bytes.len(),
            expected: CVOX_HEADER_BYTES,
        })?;
    Ok(u32::from_le_bytes([slice[0], slice[1], slice[2], slice[3]]))
}

fn total_voxels_checked(dim_x: u32, dim_y: u32, dim_z: u32) -> Result<usize, CvoxError> {
    let dx = usize::try_from(dim_x).map_err(|_| CvoxError::Overflow)?;
    let dy = usize::try_from(dim_y).map_err(|_| CvoxError::Overflow)?;
    let dz = usize::try_from(dim_z).map_err(|_| CvoxError::Overflow)?;
    dx.checked_mul(dy)
        .and_then(|v| v.checked_mul(dz))
        .ok_or(CvoxError::Overflow)
}
