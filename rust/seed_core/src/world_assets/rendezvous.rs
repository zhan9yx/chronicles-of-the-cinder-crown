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
}
