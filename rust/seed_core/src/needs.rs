//! Actor physiological and situational needs with deterministic decay, recovery,
//! and urgency scoring for M3 Wave 304 (Seat 304B).

use serde::{Deserialize, Serialize};

/// Freezing threshold in degrees Celsius below which frost-night warmth urgency escalates.
pub const FROST_TEMP_THRESHOLD_C: f64 = 0.0;
/// Comfortable ambient temperature in degrees Celsius where passive warmth loss is minimal.
pub const COMFORT_TEMP_C: f64 = 18.0;
/// Severe cold reference temperature in degrees Celsius for maximum frost-factor scaling.
pub const SEVERE_COLD_TEMP_C: f64 = -15.0;
/// Fixed-point quantization denominator (10,000 = 4 decimal places).
pub const NEEDS_QUANT_SCALE: f64 = 10_000.0;

/// Core physiological and situational needs state for an ecology AI actor.
///
/// Field semantics:
/// - `hunger_01`: `0.0` satiated .. `1.0` starving.
/// - `warmth_01`: `0.0` hypothermic .. `1.0` warm and comfortable.
/// - `fatigue_01`: `0.0` rested .. `1.0` exhausted.
/// - `safety_01`: `0.0` extreme danger .. `1.0` completely safe.
/// - `curiosity_01`: `0.0` uninterested .. `1.0` highly curious.
/// - `social_01`: `0.0` isolated .. `1.0` socially fulfilled.
/// - `limb_intact`: `true` when limbs are intact, `false` when a limb is severed/crippled.
/// - `ambient_temp_c`: local ambient temperature in degrees Celsius.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActorNeeds {
    pub hunger_01: f64,
    pub warmth_01: f64,
    pub fatigue_01: f64,
    pub safety_01: f64,
    pub curiosity_01: f64,
    pub social_01: f64,
    pub limb_intact: bool,
    pub ambient_temp_c: f64,
}

impl Default for ActorNeeds {
    fn default() -> Self {
        Self {
            hunger_01: 0.20,
            warmth_01: 0.85,
            fatigue_01: 0.15,
            safety_01: 0.95,
            curiosity_01: 0.40,
            social_01: 0.70,
            limb_intact: true,
            ambient_temp_c: COMFORT_TEMP_C,
        }
    }
}

/// Deterministic time-step environment flags for decaying or recovering [`ActorNeeds`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct NeedsStepInput {
    pub dt_hours: f64,
    pub near_heat_source: bool,
    pub eating: bool,
    pub resting: bool,
    pub socializing: bool,
    pub under_threat: bool,
}

impl Default for NeedsStepInput {
    fn default() -> Self {
        Self {
            dt_hours: 1.0,
            near_heat_source: false,
            eating: false,
            resting: false,
            socializing: false,
            under_threat: false,
        }
    }
}

impl ActorNeeds {
    /// Returns a sanitized copy with all `*_01` fields clamped to `[0.0, 1.0]`
    /// and `ambient_temp_c` clamped to `[-80.0, 80.0]`.
    pub fn clamped(&self) -> Self {
        Self {
            hunger_01: clamp01(self.hunger_01),
            warmth_01: clamp01(self.warmth_01),
            fatigue_01: clamp01(self.fatigue_01),
            safety_01: clamp01(self.safety_01),
            curiosity_01: clamp01(self.curiosity_01),
            social_01: clamp01(self.social_01),
            limb_intact: self.limb_intact,
            ambient_temp_c: sanitize_temp_c(self.ambient_temp_c),
        }
    }

    /// Deterministically advances physiological decay and recovery over `input.dt_hours`.
    pub fn step(&mut self, input: &NeedsStepInput) {
        let dt = if input.dt_hours.is_finite() && input.dt_hours > 0.0 {
            input.dt_hours.min(24.0)
        } else {
            0.0
        };
        if dt == 0.0 {
            *self = self.clamped();
            return;
        }

        let cur = self.clamped();
        let temp = cur.ambient_temp_c;

        // Hunger increases over time and recovers while eating.
        let hunger_delta = if input.eating { -0.45 * dt } else { 0.08 * dt };
        let hunger_01 = clamp01(cur.hunger_01 + hunger_delta);

        // Warmth recovers near a heat source; otherwise drops faster in frost conditions.
        let warmth_delta = if input.near_heat_source {
            0.35 * dt
        } else if temp <= FROST_TEMP_THRESHOLD_C {
            let frost_extra = ((FROST_TEMP_THRESHOLD_C - temp) / 15.0).clamp(0.0, 1.0);
            -(0.14 + 0.18 * frost_extra) * dt
        } else if temp < COMFORT_TEMP_C {
            let cool_frac = ((COMFORT_TEMP_C - temp) / COMFORT_TEMP_C).clamp(0.0, 1.0);
            -(0.03 + 0.07 * cool_frac) * dt
        } else {
            0.02 * dt
        };
        let warmth_01 = clamp01(cur.warmth_01 + warmth_delta);

        // Fatigue builds while active (faster with a severed limb) and recovers while resting.
        let fatigue_delta = if input.resting {
            -0.30 * dt
        } else {
            let injury_penalty = if cur.limb_intact { 0.0 } else { 0.06 };
            (0.05 + injury_penalty) * dt
        };
        let fatigue_01 = clamp01(cur.fatigue_01 + fatigue_delta);

        // Safety drops under threat and recovers gradually when safe.
        let safety_delta = if input.under_threat {
            -0.35 * dt
        } else {
            0.15 * dt
        };
        let safety_01 = clamp01(cur.safety_01 + safety_delta);

        // Social decays slowly in isolation and recovers when socializing.
        let social_delta = if input.socializing {
            0.25 * dt
        } else {
            -0.03 * dt
        };
        let social_01 = clamp01(cur.social_01 + social_delta);

        // Curiosity rises gently when calm and rested, suppressed under threat or fatigue.
        let curiosity_delta = if input.under_threat {
            -0.20 * dt
        } else if fatigue_01 > 0.75 {
            -0.08 * dt
        } else {
            0.04 * dt
        };
        let curiosity_01 = clamp01(cur.curiosity_01 + curiosity_delta);

        self.hunger_01 = round4(hunger_01);
        self.warmth_01 = round4(warmth_01);
        self.fatigue_01 = round4(fatigue_01);
        self.safety_01 = round4(safety_01);
        self.curiosity_01 = round4(curiosity_01);
        self.social_01 = round4(social_01);
        self.ambient_temp_c = temp;
    }

    /// Computes urgency in `[0.0, 1.0]` for seeking warmth, escalating sharply on frost nights
    /// (`ambient_temp_c <= 0.0 C`).
    pub fn frost_night_warmth_urgency(&self) -> f64 {
        let cur = self.clamped();
        let cold_deficit = 1.0 - cur.warmth_01;
        let temp = cur.ambient_temp_c;

        let raw = if temp <= FROST_TEMP_THRESHOLD_C {
            let frost_span = (FROST_TEMP_THRESHOLD_C - SEVERE_COLD_TEMP_C).max(1.0);
            let frost_factor = ((FROST_TEMP_THRESHOLD_C - temp) / frost_span).clamp(0.0, 1.0);
            cold_deficit * 0.65 + frost_factor * 0.45 + 0.15
        } else if temp < COMFORT_TEMP_C {
            let cool_factor = ((COMFORT_TEMP_C - temp) / (COMFORT_TEMP_C * 2.0)).clamp(0.0, 1.0);
            cold_deficit * 0.55 + cool_factor * 0.15
        } else {
            cold_deficit * 0.35
        };

        round4(clamp01(raw))
    }

    /// Computes urgency in `[0.0, 1.0]` for retreating due to severe injury or danger.
    /// A severed limb (`limb_intact == false`) immediately guarantees urgency `>= 0.82`.
    pub fn injury_retreat_urgency(&self) -> f64 {
        let cur = self.clamped();
        let danger = 1.0 - cur.safety_01;
        let raw = if !cur.limb_intact {
            0.82 + danger * 0.18
        } else {
            danger * 0.60
        };
        round4(clamp01(raw))
    }

    /// Hunger urgency in `[0.0, 1.0]`.
    pub fn hunger_urgency(&self) -> f64 {
        round4(clamp01(self.hunger_01))
    }

    /// Fatigue urgency in `[0.0, 1.0]`.
    pub fn fatigue_urgency(&self) -> f64 {
        round4(clamp01(self.fatigue_01))
    }

    /// Social isolation urgency in `[0.0, 1.0]` (`1.0 - social_01`).
    pub fn social_urgency(&self) -> f64 {
        round4(clamp01(1.0 - clamp01(self.social_01)))
    }

    /// Curiosity drive in `[0.0, 1.0]`.
    pub fn curiosity_urgency(&self) -> f64 {
        round4(clamp01(self.curiosity_01))
    }

    /// Returns the canonical name of the highest-urgency need using deterministic tie-breaking.
    pub fn dominant_need(&self) -> &'static str {
        let candidates: [(&'static str, i64); 6] = [
            ("injury_retreat", quantize_bp(self.injury_retreat_urgency())),
            ("frost_warmth", quantize_bp(self.frost_night_warmth_urgency())),
            ("hunger", quantize_bp(self.hunger_urgency())),
            ("fatigue", quantize_bp(self.fatigue_urgency())),
            ("social", quantize_bp(self.social_urgency())),
            ("curiosity", quantize_bp(self.curiosity_urgency())),
        ];

        let mut best_name = candidates[0].0;
        let mut best_score = candidates[0].1;
        for &(name, score) in &candidates[1..] {
            if score > best_score {
                best_score = score;
                best_name = name;
            }
        }
        best_name
    }
}

/// Quantizes a floating-point score onto a deterministic 10,000-scale integer grid.
pub fn quantize_bp(value: f64) -> i64 {
    if !value.is_finite() {
        return 0;
    }
    (value * NEEDS_QUANT_SCALE).round() as i64
}

fn clamp01(value: f64) -> f64 {
    if !value.is_finite() {
        0.0
    } else {
        value.clamp(0.0, 1.0)
    }
}

fn sanitize_temp_c(value: f64) -> f64 {
    if !value.is_finite() {
        COMFORT_TEMP_C
    } else {
        value.clamp(-80.0, 80.0)
    }
}

fn round4(value: f64) -> f64 {
    (value * NEEDS_QUANT_SCALE).round() / NEEDS_QUANT_SCALE
}
