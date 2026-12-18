//! Deterministic PRNG module providing:
//! 1. `SeedRng`: M1 SplitMix64 + Xoshiro256** PRNG with FNV-1a forking (kept intact for compatibility).
//! 2. `LegacyStream` & `LegacyWorldRngStreams`: bit-for-bit parity with
//!    `src/world/generation/WorldRngStreams.js` (`computeDeterministicHash128` + `sfc32`)
//!    across 6 strictly isolated world-generation streams.

use serde::{Deserialize, Serialize};
use thiserror::Error;

const SPLITMIX_GAMMA: u64 = 0x9E37_79B9_7F4A_7C15;
const FNV1A_OFFSET_BASIS: u64 = 0xCBF2_9CE4_8422_2325;
const FNV1A_PRIME: u64 = 0x0000_0100_0000_01B3;

/// Schema version matching `WORLD_RNG_SCHEMA_VERSION` in `WorldRngStreams.js`.
pub const WORLD_RNG_SCHEMA_VERSION: u32 = 1;

/// Canonical 6 orthogonal world-generation RNG stream names.
pub const WORLD_RNG_STREAM_NAMES: [&str; 6] = [
    "terrain",
    "settlement",
    "population",
    "economy",
    "ecology",
    "encounter",
];

const FALLBACK_LANES: [u32; 4] = [0x9e37_79b9, 0x243f_6a88, 0xb7e1_5162, 0x8aed_2a6b];

/// Errors returned by legacy world RNG derivation and stream operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum RngError {
    #[error("{0} must be a non-empty string")]
    EmptyString(&'static str),
    #[error("generator_version must be >= 1")]
    InvalidGeneratorVersion,
    #[error("unknown world RNG stream: {0}")]
    UnknownStream(String),
    #[error("RNG stream {0} is host-isolated and redacted")]
    StreamRedacted(String),
    #[error("invalid integer range [{min}, {max}]")]
    InvalidRange { min: i64, max: i64 },
}

/// Pure deterministic 128-bit mixing hash matching `src/core/IdentityIds.js::computeDeterministicHash128`.
pub fn compute_deterministic_hash128(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut h0: u32 = 0x811c_9dc5;
    let mut h1: u32 = 0x9e37_79b9;
    let mut h2: u32 = 0x85eb_ca6b;
    let mut h3: u32 = 0xc2b2_ae35;

    for (i, &byte) in bytes.iter().enumerate() {
        let b = u32::from(byte);
        let idx = i as u32;
        h0 = (h0 ^ b).wrapping_mul(0x0100_0193);
        h1 = (h1 ^ (b.wrapping_add(idx) & 0xff)).wrapping_mul(0x85eb_ca6b);
        h2 = (h2 ^ (b.wrapping_mul(31).wrapping_add(idx) & 0xff)).wrapping_mul(0xc2b2_ae35);
        h3 = (h3 ^ (b ^ (idx.wrapping_mul(17) & 0xff))).wrapping_mul(0x27d4_eb2f);

        h0 ^= h1 >> 13;
        h1 ^= h2 >> 11;
        h2 ^= h3 >> 15;
        h3 ^= h0 >> 16;
    }

    let len = bytes.len() as u32;
    let mut lanes = [
        h0 ^ len,
        h1 ^ len.wrapping_mul(0x9e37_79b1),
        h2 ^ len.wrapping_shl(7),
        h3 ^ len.wrapping_shl(13),
    ];

    for x in &mut lanes {
        *x ^= *x >> 16;
        *x = x.wrapping_mul(0x85eb_ca6b);
        *x ^= *x >> 13;
        *x = x.wrapping_mul(0xc2b2_ae35);
        *x ^= *x >> 16;
    }

    format!(
        "{:08x}{:08x}{:08x}{:08x}",
        lanes[0], lanes[1], lanes[2], lanes[3]
    )
}

/// ECMAScript `encodeURIComponent` compatible percent-encoder over UTF-8 bytes.
fn encode_uri_component(input: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    let mut out = String::with_capacity(input.len());
    for &b in input.as_bytes() {
        let unescaped = b.is_ascii_alphanumeric()
            || matches!(
                b,
                b'-' | b'_' | b'.' | b'!' | b'~' | b'*' | b'\'' | b'(' | b')'
            );
        if unescaped {
            out.push(char::from(b));
        } else {
            out.push('%');
            out.push(char::from(HEX[(b >> 4) as usize]));
            out.push(char::from(HEX[(b & 0x0f) as usize]));
        }
    }
    out
}

fn require_non_empty<'a>(value: &'a str, label: &'static str) -> Result<&'a str, RngError> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Err(RngError::EmptyString(label));
    }
    Ok(trimmed)
}

/// Derive canonical region seed `rseed_v1_<32-hex>` matching `WorldRngStreams.js::deriveRegionSeed`.
pub fn derive_region_seed(
    world_seed: &str,
    generator_version: u32,
    domain_id: i64,
    floor_id: i64,
    region_id: &str,
) -> Result<String, RngError> {
    let clean_ws = require_non_empty(world_seed, "world_seed")?;
    if generator_version < 1 {
        return Err(RngError::InvalidGeneratorVersion);
    }
    let clean_reg = require_non_empty(region_id, "region_id")?;

    let canonical_key = format!(
        "cinder:region_seed:v1|ws={}|gv={}|dom={}|fl={}|reg={}",
        encode_uri_component(clean_ws),
        generator_version,
        domain_id,
        floor_id,
        encode_uri_component(clean_reg)
    );
    let digest = compute_deterministic_hash128(&canonical_key);
    Ok(format!("rseed_v1_{digest}"))
}

/// Derive isolated per-stream seed `sseed_v1_<stream>_<32-hex>` matching `WorldRngStreams.js::deriveStreamSeed`.
pub fn derive_stream_seed(
    region_seed: &str,
    stream_name: &str,
    host_encounter_secret: Option<&str>,
) -> Result<String, RngError> {
    let clean_region = require_non_empty(region_seed, "region_seed")?;
    let clean_stream = require_non_empty(stream_name, "stream_name")?;
    if !WORLD_RNG_STREAM_NAMES.contains(&clean_stream) {
        return Err(RngError::UnknownStream(clean_stream.to_string()));
    }

    let secret_segment = match (clean_stream, host_encounter_secret) {
        ("encounter", Some(secret)) if !secret.trim().is_empty() => {
            let secret_digest = compute_deterministic_hash128(&format!(
                "cinder:encounter_secret:v1|{}",
                secret.trim()
            ));
            format!("host_secret:{secret_digest}")
        }
        _ => "public".to_string(),
    };

    let digest = compute_deterministic_hash128(&format!(
        "cinder:rng_stream:v1|region={clean_region}|stream={clean_stream}|scope={secret_segment}"
    ));
    Ok(format!("sseed_v1_{clean_stream}_{digest}"))
}

fn parse_hex_to_4x32_lanes(seed_material: &str) -> [u32; 4] {
    let hex = compute_deterministic_hash128(&format!("cinder:sfc32_init:v1|{seed_material}"));
    let a = u32::from_str_radix(&hex[0..8], 16).unwrap_or(0);
    let b = u32::from_str_radix(&hex[8..16], 16).unwrap_or(0);
    let c = u32::from_str_radix(&hex[16..24], 16).unwrap_or(0);
    let d = u32::from_str_radix(&hex[24..32], 16).unwrap_or(0);
    if (a | b | c | d) == 0 {
        FALLBACK_LANES
    } else {
        [a, b, c, d]
    }
}

/// Serializable state snapshot for pause/resume and rollback parity.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyStreamSnapshot {
    pub a: u32,
    pub b: u32,
    pub c: u32,
    pub d: u32,
    pub draws: u64,
    pub salt: String,
    pub version: u32,
}

/// Pure 128-bit `sfc32` deterministic PRNG stream bit-for-bit identical to
/// `WorldRngStreams.js::DeterministicPrngStream`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyStream {
    pub a: u32,
    pub b: u32,
    pub c: u32,
    pub d: u32,
    pub draws: u64,
    pub salt: String,
    pub version: u32,
    #[serde(default)]
    pub stream_name: String,
    #[serde(default)]
    pub redacted: bool,
}

impl LegacyStream {
    /// Construct a new `LegacyStream` from canonical seed material with 16-round `sfc32` warmup.
    pub fn from_seed_material(
        seed_material: &str,
        stream_name: impl Into<String>,
        redacted: bool,
    ) -> Result<Self, RngError> {
        let clean_seed = require_non_empty(seed_material, "seed_material")?;
        let [a, b, c, d] = parse_hex_to_4x32_lanes(clean_seed);
        let raw_name = stream_name.into();
        let name = if raw_name.trim().is_empty() {
            "custom".to_string()
        } else {
            raw_name.trim().to_string()
        };

        let mut stream = Self {
            a,
            b,
            c,
            d,
            draws: 0,
            salt: clean_seed.to_string(),
            version: WORLD_RNG_SCHEMA_VERSION,
            stream_name: name,
            redacted,
        };
        for _ in 0..16 {
            stream.step_raw();
        }
        Ok(stream)
    }

    #[inline]
    fn step_raw(&mut self) -> u32 {
        let a = self.a;
        let b = self.b;
        let c = self.c;
        let d = self.d.wrapping_add(1);
        self.d = d;

        let t = a.wrapping_add(b).wrapping_add(d);
        self.a = b ^ (b >> 9);
        self.b = c.wrapping_add(c << 3);
        self.c = c.rotate_left(21).wrapping_add(t);
        t
    }

    fn assert_accessible(&self) -> Result<(), RngError> {
        if self.redacted {
            return Err(RngError::StreamRedacted(self.stream_name.clone()));
        }
        Ok(())
    }

    /// Return the current 4x32-bit internal lanes `[a, b, c, d]`.
    pub fn lanes(&self) -> [u32; 4] {
        [self.a, self.b, self.c, self.d]
    }

    /// Draw the next unsigned 32-bit integer in `[0, u32::MAX]`.
    pub fn next_u32(&mut self) -> Result<u32, RngError> {
        self.assert_accessible()?;
        self.draws = self.draws.saturating_add(1);
        Ok(self.step_raw())
    }

    /// Draw a uniform floating-point number in `[0.0, 1.0)` matching `nextUint32() / 4294967296`.
    pub fn next_f64(&mut self) -> Result<f64, RngError> {
        let raw = self.next_u32()?;
        Ok(f64::from(raw) / 4_294_967_296.0_f64)
    }

    /// Draw an inclusive integer in `[min, max]` matching `WorldRngStreams.js::nextInt`.
    pub fn next_int(&mut self, min: i64, max: i64) -> Result<i64, RngError> {
        if max < min {
            return Err(RngError::InvalidRange { min, max });
        }
        let span = (i128::from(max) - i128::from(min) + 1) as f64;
        let f = self.next_f64()?;
        let offset = (f * span).floor() as i64;
        Ok(min.saturating_add(offset))
    }

    /// Fork an isolated child stream keyed by `sub_key` WITHOUT consuming or mutating `self`.
    pub fn fork(&self, sub_key: &str) -> Result<Self, RngError> {
        let clean_sub = require_non_empty(sub_key, "sub_key")?;
        let digest = compute_deterministic_hash128(&format!(
            "cinder:rng_fork:v1|parent={}|sub={clean_sub}",
            self.salt
        ));
        let child_seed = format!("sseed_fork_{digest}");
        Self::from_seed_material(
            &child_seed,
            format!("{}:{clean_sub}", self.stream_name),
            self.redacted,
        )
    }

    /// Capture an exact state snapshot for pause/resume or rollback.
    pub fn snapshot(&self) -> LegacyStreamSnapshot {
        LegacyStreamSnapshot {
            a: self.a,
            b: self.b,
            c: self.c,
            d: self.d,
            draws: self.draws,
            salt: self.salt.clone(),
            version: self.version,
        }
    }

    /// Restore lanes and draw count from a prior snapshot.
    pub fn restore(&mut self, snap: &LegacyStreamSnapshot) {
        self.a = snap.a;
        self.b = snap.b;
        self.c = snap.c;
        self.d = snap.d;
        self.draws = snap.draws;
        self.salt = snap.salt.clone();
        self.version = snap.version;
    }
}

/// Canonical 6-stream orthogonal world-generation RNG container matching `createRegionRngStreams`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyWorldRngStreams {
    pub schema_version: u32,
    pub region_seed: String,
    pub terrain: LegacyStream,
    pub settlement: LegacyStream,
    pub population: LegacyStream,
    pub economy: LegacyStream,
    pub ecology: LegacyStream,
    pub encounter: LegacyStream,
}

impl LegacyWorldRngStreams {
    /// Derive and initialize all 6 orthogonal streams for a region descriptor.
    pub fn new(
        world_seed: &str,
        generator_version: u32,
        domain_id: i64,
        floor_id: i64,
        region_id: &str,
        host_encounter_secret: Option<&str>,
        redact_encounter: bool,
    ) -> Result<Self, RngError> {
        let region_seed = derive_region_seed(
            world_seed,
            generator_version,
            domain_id,
            floor_id,
            region_id,
        )?;

        let terrain_seed = derive_stream_seed(&region_seed, "terrain", None)?;
        let settlement_seed = derive_stream_seed(&region_seed, "settlement", None)?;
        let population_seed = derive_stream_seed(&region_seed, "population", None)?;
        let economy_seed = derive_stream_seed(&region_seed, "economy", None)?;
        let ecology_seed = derive_stream_seed(&region_seed, "ecology", None)?;
        let encounter_seed = derive_stream_seed(&region_seed, "encounter", host_encounter_secret)?;

        Ok(Self {
            schema_version: WORLD_RNG_SCHEMA_VERSION,
            region_seed,
            terrain: LegacyStream::from_seed_material(&terrain_seed, "terrain", false)?,
            settlement: LegacyStream::from_seed_material(&settlement_seed, "settlement", false)?,
            population: LegacyStream::from_seed_material(&population_seed, "population", false)?,
            economy: LegacyStream::from_seed_material(&economy_seed, "economy", false)?,
            ecology: LegacyStream::from_seed_material(&ecology_seed, "ecology", false)?,
            encounter: LegacyStream::from_seed_material(
                &encounter_seed,
                "encounter",
                redact_encounter,
            )?,
        })
    }

    /// Borrow one of the 6 named streams.
    pub fn get_stream(&self, stream_name: &str) -> Result<&LegacyStream, RngError> {
        match stream_name {
            "terrain" => Ok(&self.terrain),
            "settlement" => Ok(&self.settlement),
            "population" => Ok(&self.population),
            "economy" => Ok(&self.economy),
            "ecology" => Ok(&self.ecology),
            "encounter" => Ok(&self.encounter),
            other => Err(RngError::UnknownStream(other.to_string())),
        }
    }

    /// Mutably borrow one of the 6 named streams.
    pub fn get_stream_mut(&mut self, stream_name: &str) -> Result<&mut LegacyStream, RngError> {
        match stream_name {
            "terrain" => Ok(&mut self.terrain),
            "settlement" => Ok(&mut self.settlement),
            "population" => Ok(&mut self.population),
            "economy" => Ok(&mut self.economy),
            "ecology" => Ok(&mut self.ecology),
            "encounter" => Ok(&mut self.encounter),
            other => Err(RngError::UnknownStream(other.to_string())),
        }
    }

    /// Fork a deterministic entity sub-stream without mutating any parent stream.
    pub fn fork_entity_stream(
        &self,
        stream_name: &str,
        stable_entity_id: &str,
    ) -> Result<LegacyStream, RngError> {
        let parent = self.get_stream(stream_name)?;
        parent.fork(stable_entity_id)
    }
}

/// Legacy M1 PRNG powered by SplitMix64 + Xoshiro256**, preserved for full compatibility.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeedRng {
    state: [u64; 4],
}

impl SeedRng {
    /// Construct a deterministic PRNG from a 64-bit seed using SplitMix64 expansion.
    pub fn from_seed(seed: u64) -> Self {
        let mut sm = seed;
        let mut state = [
            splitmix64(&mut sm),
            splitmix64(&mut sm),
            splitmix64(&mut sm),
            splitmix64(&mut sm),
        ];
        if state == [0; 4] {
            state[0] = SPLITMIX_GAMMA;
        }
        Self { state }
    }

    /// Inspect the internal 256-bit state words (for diagnostics and replay snapshots).
    pub fn state(&self) -> [u64; 4] {
        self.state
    }

    /// Generate the next 64-bit pseudo-random integer via Xoshiro256**.
    pub fn next_u64(&mut self) -> u64 {
        let result = self.state[1]
            .wrapping_mul(5)
            .rotate_left(7)
            .wrapping_mul(9);

        let t = self.state[1] << 17;

        self.state[2] ^= self.state[0];
        self.state[3] ^= self.state[1];
        self.state[1] ^= self.state[2];
        self.state[0] ^= self.state[3];

        self.state[2] ^= t;
        self.state[3] = self.state[3].rotate_left(45);

        result
    }

    /// Generate a uniform `f32` in `[0.0, 1.0)`.
    pub fn next_f32(&mut self) -> f32 {
        let bits = (self.next_u64() >> 40) as u32;
        (bits as f32) * (1.0_f32 / ((1_u32 << 24) as f32))
    }

    /// Generate a uniform `f64` in `[0.0, 1.0)`.
    pub fn next_f64(&mut self) -> f64 {
        let bits = self.next_u64() >> 11;
        (bits as f64) * (1.0_f64 / ((1_u64 << 53) as f64))
    }

    /// Generate a uniform `i32` in the inclusive range `[lo, hi_inclusive]`.
    /// Returns `lo` if `hi_inclusive <= lo`.
    pub fn range_i32(&mut self, lo: i32, hi_inclusive: i32) -> i32 {
        if hi_inclusive <= lo {
            return lo;
        }
        let span = (i64::from(hi_inclusive) - i64::from(lo)) as u64 + 1;
        let zone = u64::MAX - (u64::MAX % span);
        loop {
            let sample = self.next_u64();
            if sample < zone {
                let offset = (sample % span) as i64;
                return (i64::from(lo) + offset) as i32;
            }
        }
    }

    /// Derive an independent deterministic child stream via FNV-1a domain hashing.
    pub fn fork(&self, domain_tag: &str, salt: u64) -> Self {
        let mut hash = FNV1A_OFFSET_BASIS;
        for word in self.state {
            hash = fnv1a_update(hash, &word.to_le_bytes());
        }
        hash = fnv1a_update(hash, domain_tag.as_bytes());
        hash = fnv1a_update(hash, &[0xFF]);
        hash = fnv1a_update(hash, &salt.to_le_bytes());
        Self::from_seed(hash)
    }
}

fn splitmix64(state: &mut u64) -> u64 {
    *state = state.wrapping_add(SPLITMIX_GAMMA);
    let mut z = *state;
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

fn fnv1a_update(mut hash: u64, bytes: &[u8]) -> u64 {
    for &byte in bytes {
        hash ^= u64::from(byte);
        hash = hash.wrapping_mul(FNV1A_PRIME);
    }
    hash
}
