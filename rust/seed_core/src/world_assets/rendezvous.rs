//! Rendezvous (highest-random-weight) hashing for world asset slots.
//!
//! Two rankings live here:
//!
//! * `Slot` / `Rank` (v1) back the legacy `select_candidate` API. They use a
//!   Q48 binary logarithm that needs 128-bit intermediates and remain frozen
//!   so existing worlds keep their golden winners.
//! * The portable v2 functions back slot pinning and the 7-factor slot
//!   selector. Every intermediate fits a signed 64-bit integer so the Godot
//!   mirror (`SeedWorldAssetPool`) reproduces the exact same ranking bit for
//!   bit. Weights are powers of two, so weighted rendezvous reduces to a left
//!   shift of the integer cost.
//!
//! Both rankings depend only on the stable slot key, the world seed, the
//! canonical asset ID and that candidate's own weight. Adding an asset can
//! only displace a slot whose new winner is the added asset, which bounds
//! churn to the expected `k / N` share of slots.

use crate::prop_placement::{fnv1a_64, hash_combine_u64, splitmix64};
use std::cmp::Ordering;

/// A ranking depends only on the stable slot, seed, canonical ID and this
/// candidate's weight. No catalogue digest, array position or shared RNG.
pub(super) struct Slot(u64);

impl Slot {
    pub(super) fn new(world_seed: u64, slot_id: &str) -> Self {
        Self(hash_combine_u64(
            "world_asset_slot_v1",
            world_seed,
            fnv1a_64(slot_id),
            0,
            0,
        ))
    }

    pub(super) fn rank(&self, id_hash: u64, weight: u64) -> Rank {
        Rank {
            cost: neg_log2_q48(splitmix64(self.0 ^ id_hash)),
            weight,
        }
    }
}

pub(super) struct Rank {
    cost: u64,
    weight: u64,
}

impl Rank {
    /// Weighted rendezvous minimizes -log(U) / weight. Cross products
    /// preserve relative order without floating point or integer division.
    pub(super) fn compare(&self, other: &Self) -> Ordering {
        (u128::from(self.cost) * u128::from(other.weight))
            .cmp(&(u128::from(other.cost) * u128::from(self.weight)))
    }
}

/// -log2(U) for U in (0, 1), with U the midpoint of a 63-bit uniform bin.
/// Normalize to [1, 2) in Q63, then extract one binary log digit per square.
/// The largest possible square is (2^64 - 1)^2, which fits in u128.
fn neg_log2_q48(draw: u64) -> u64 {
    let value = draw | 1;
    let zeros = value.leading_zeros();
    let mut normalized = u128::from(value << zeros);
    let mut fraction = 0_u64;
    for _ in 0..48 {
        normalized = (normalized * normalized) >> 63;
        let digit = (normalized >> 64) as u64;
        normalized >>= digit;
        fraction = (fraction << 1) | digit;
    }
    ((1 + u64::from(zeros)) << 48) - fraction
}

// ---------------------------------------------------------------------------
// Portable v2 ranking (mirrored by `SeedWorldAssetPool` in GDScript).
// ---------------------------------------------------------------------------

/// Domain label hashed into every v2 slot key.
pub const HRW_V2_DOMAIN: &str = "world_asset_slot_v2";

/// Largest supported weight exponent. A candidate with exponent `e` has the
/// rendezvous weight `2^e`. The shifted cost stays below `2^52`.
pub const HRW_MAX_WEIGHT_EXP: u32 = 15;

/// Fractional binary digits extracted by [`neg_log2_q30`].
pub const HRW_LOG_FRACTION_BITS: u32 = 30;

/// Hash of the stable slot key under one world seed.
#[inline]
pub fn slot_hash_v2(world_seed: u64, slot_key: &str) -> u64 {
    splitmix64(splitmix64(world_seed ^ fnv1a_64(HRW_V2_DOMAIN)) ^ fnv1a_64(slot_key))
}

/// Uniform 64-bit draw for one (slot, candidate) pair.
#[inline]
pub fn hrw_draw_v2(slot_hash: u64, canonical_id: &str) -> u64 {
    splitmix64(slot_hash ^ fnv1a_64(canonical_id))
}

/// `-log2(U)` in Q30 with `U = ((draw >> 1) | 1) / 2^63`.
///
/// The mantissa is normalized to `[2^30, 2^31)`, so each square stays below
/// `2^62` and the whole computation fits a signed 64-bit integer. The result
/// is always positive and below `2^36`.
#[inline]
pub fn neg_log2_q30(draw: u64) -> u64 {
    let value = (draw >> 1) | 1;
    let zeros = u64::from(value.leading_zeros() - 1);
    let mut mantissa = (value << zeros) >> 32;
    let mut fraction = 0_u64;
    for _ in 0..HRW_LOG_FRACTION_BITS {
        mantissa = (mantissa * mantissa) >> 30;
        let digit = mantissa >> 31;
        mantissa >>= digit;
        fraction = (fraction << 1) | digit;
    }
    ((1 + zeros) << HRW_LOG_FRACTION_BITS) - fraction
}

/// Weighted rendezvous cost (lower wins): `-log2(U) / 2^weight_exp`, scaled
/// by `2^HRW_MAX_WEIGHT_EXP` so it stays an exact integer.
#[inline]
pub fn hrw_cost_v2(world_seed: u64, slot_key: &str, canonical_id: &str, weight_exp: u32) -> u64 {
    hrw_cost_from_slot_hash(slot_hash_v2(world_seed, slot_key), canonical_id, weight_exp)
}

/// Same as [`hrw_cost_v2`] for a precomputed slot hash.
#[inline]
pub fn hrw_cost_from_slot_hash(slot_hash: u64, canonical_id: &str, weight_exp: u32) -> u64 {
    let exp = weight_exp.min(HRW_MAX_WEIGHT_EXP);
    neg_log2_q30(hrw_draw_v2(slot_hash, canonical_id)) << (HRW_MAX_WEIGHT_EXP - exp)
}

/// Total order used by every v2 ranking: cost, then canonical ID.
#[inline]
pub fn hrw_order(cost_a: u64, id_a: &str, cost_b: u64, id_b: &str) -> Ordering {
    cost_a.cmp(&cost_b).then_with(|| id_a.cmp(id_b))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn integer_log_is_bounded_and_tracks_the_exponential_race() {
        assert_eq!(neg_log2_q48(0), 64 << 48);
        assert_eq!(neg_log2_q48(u64::MAX), 1);
        for draw in (0..1024).map(splitmix64) {
            let uniform = (draw | 1) as f64 / 2_f64.powi(64);
            let cost = neg_log2_q48(draw) as f64 / 2_f64.powi(48);
            assert!((cost + uniform.log2()).abs() < 1e-13);
        }
    }

    #[test]
    fn portable_log_fits_signed_64_bit_and_tracks_log2() {
        assert_eq!(neg_log2_q30(0), 63 << 30);
        assert!(neg_log2_q30(u64::MAX) >= 1);
        for draw in (0..4096).map(splitmix64) {
            let cost = neg_log2_q30(draw);
            assert!(cost > 0 && cost < (1 << 36));
            let uniform = ((draw >> 1) | 1) as f64 / 2_f64.powi(63);
            let approx = cost as f64 / 2_f64.powi(30);
            assert!((approx + uniform.log2()).abs() < 1e-6, "{draw}");
            let shifted = cost << HRW_MAX_WEIGHT_EXP;
            assert!(shifted < (1 << 52));
        }
    }

    #[test]
    fn heavier_weights_never_lose_to_their_own_lighter_self() {
        let hash = slot_hash_v2(7, "market/3");
        for id in ["a", "b", "c", "d"] {
            for exp in 0..HRW_MAX_WEIGHT_EXP {
                assert!(
                    hrw_cost_from_slot_hash(hash, id, exp + 1)
                        <= hrw_cost_from_slot_hash(hash, id, exp)
                );
            }
        }
    }
}
