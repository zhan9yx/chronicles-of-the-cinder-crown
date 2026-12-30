//! Deterministic per-cell physical surface state, weather boundary inputs,
//! state clamps, and thermal/fuel energy accounting (Seat 212A).

use crate::material::MaterialSpec;
use serde::{Deserialize, Serialize};

/// Minimum physically clamped cell temperature (absolute zero in deg C).
pub const MIN_TEMP_C: f32 = -273.15;
/// Maximum physically clamped surface cell temperature (deg C).
pub const MAX_TEMP_C: f32 = 2500.0;
/// Maximum solid/fluid fuel mass tracked per cell (mg).
pub const MAX_FUEL_MG: f32 = 1_000_000_000.0;
/// Maximum surface oil film mass tracked per cell (mg).
pub const MAX_OIL_FILM_MG: f32 = 100_000_000.0;
/// Maximum ice bridge/crust thickness tracked per cell (m).
pub const MAX_ICE_THICKNESS_M: f32 = 10.0;
/// Maximum electrical potential tracked per cell (V).
pub const MAX_CHARGE_V: f32 = 100_000.0;
/// Latent heat of vaporization of water (J/mg == MJ/kg).
pub const WATER_LATENT_VAPORIZATION_J_PER_MG: f64 = 2.26;
/// Latent heat of fusion of water/ice (J/mg == MJ/kg).
pub const WATER_LATENT_FUSION_J_PER_MG: f64 = 0.334;
/// Nominal surface water mass corresponding to `moisture_01 == 1.0` (mg).
pub const CELL_WATER_CAPACITY_MG: f32 = 50_000.0;
/// Bounded default active frontier cell budget for deterministic cellular propagation.
pub const DEFAULT_MAX_ACTIVE_FRONTIER_CELLS: usize = 64;
/// Normalized rain intensity threshold above which rain actively douses open flames.
pub const RAIN_DOUSE_INTENSITY_THRESHOLD_01: f32 = 0.2;
/// Rain rate (m/s) corresponding to normalized `rain_intensity_01 == 1.0`.
pub const RAIN_INTENSITY_FULL_RATE_M_S: f32 = 0.025;
/// Ice thickness (m) corresponding to full normalized surface `frost_01 == 1.0`.
pub const FROST_FULL_ICE_THICKNESS_M: f32 = 0.05;

/// Authoritative M2 surface cell state for real chemistry, phase change,
/// oil-on-water combustion, electrical conduction, and corrosion.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceCellState {
    pub cell_id: u64,
    pub material_id: u16,
    pub temp_c: f32,
    pub moisture_01: f32,
    pub fuel_mg: f32,
    pub char_01: f32,
    pub oil_film_mg: f32,
    pub ice_thickness_m: f32,
    pub corrosion_01: f32,
    pub oxygen_01: f32,
    pub charge_v: f32,
    pub last_causal_seq: u64,
}

impl SurfaceCellState {
    /// Construct a new clamped cell state with normal atmospheric oxygen (1.0).
    pub fn new(cell_id: u64, material_id: u16, temp_c: f32, fuel_mg: f32) -> Self {
        let mut cell = Self {
            cell_id,
            material_id,
            temp_c,
            moisture_01: 0.0,
            fuel_mg,
            char_01: 0.0,
            oil_film_mg: 0.0,
            ice_thickness_m: 0.0,
            corrosion_01: 0.0,
            oxygen_01: 1.0,
            charge_v: 0.0,
            last_causal_seq: 0,
        };
        cell.clamp_in_place();
        cell
    }

    /// Deterministically clamp and sanitize every floating-point field in place.
    pub fn clamp_in_place(&mut self) {
        self.temp_c = sanitize_clamp(self.temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        self.moisture_01 = sanitize_clamp(self.moisture_01, 0.0, 1.0, 0.0);
        self.fuel_mg = sanitize_clamp(self.fuel_mg, 0.0, MAX_FUEL_MG, 0.0);
        self.char_01 = sanitize_clamp(self.char_01, 0.0, 1.0, 0.0);
        self.oil_film_mg = sanitize_clamp(self.oil_film_mg, 0.0, MAX_OIL_FILM_MG, 0.0);
        self.ice_thickness_m = sanitize_clamp(self.ice_thickness_m, 0.0, MAX_ICE_THICKNESS_M, 0.0);
        self.corrosion_01 = sanitize_clamp(self.corrosion_01, 0.0, 1.0, 0.0);
        self.oxygen_01 = sanitize_clamp(self.oxygen_01, 0.0, 1.0, 1.0);
        self.charge_v = sanitize_clamp(self.charge_v, 0.0, MAX_CHARGE_V, 0.0);
    }

    /// Return a deterministically clamped copy of this cell state.
    pub fn clamped(mut self) -> Self {
        self.clamp_in_place();
        self
    }

    /// True if the cell currently holds an ice crust/bridge.
    pub fn is_frozen(&self) -> bool {
        self.ice_thickness_m > 0.0
    }

    /// True if the cell has a floating surface oil film.
    pub fn has_oil_film(&self) -> bool {
        self.oil_film_mg > 0.0
    }

    /// Normalized surface frost/ice coverage in `[0.0, 1.0]` derived from `ice_thickness_m`.
    pub fn frost_01(&self) -> f32 {
        if !self.ice_thickness_m.is_finite() || self.ice_thickness_m <= 0.0 {
            return 0.0;
        }
        (self.ice_thickness_m / FROST_FULL_ICE_THICKNESS_M).clamp(0.0, 1.0)
    }

    /// True if surface moisture meets the conductive/wetting threshold (`>= 0.25`).
    pub fn is_wet(&self) -> bool {
        self.moisture_01.is_finite() && self.moisture_01 >= 0.25
    }

    /// True if this cell carries an active electrical discharge potential (`> 1.0 V`).
    pub fn is_electrified(&self) -> bool {
        self.charge_v.is_finite() && self.charge_v > 1.0
    }

    /// True if this cell is actively sustaining solid combustion or floating hydrocarbon oil flame.
    pub fn is_burning(&self, spec: &MaterialSpec) -> bool {
        let solid_burn = !spec.is_hydrocarbon_oil
            && spec.flammability_01 > 0.05
            && spec.burn_rate_mg_s > 0.0
            && self.fuel_mg > 0.0
            && self.oxygen_01 > 0.08
            && self.moisture_01 < 0.35
            && self.ice_thickness_m <= 0.0
            && self.temp_c >= spec.ignition_temp_c;
        let oil_burn = (self.oil_film_mg > 0.0 || (spec.is_hydrocarbon_oil && self.fuel_mg > 0.0))
            && self.oxygen_01 > 0.08
            && self.temp_c >= 180.0;
        solid_burn || oil_burn
    }

    /// Ambient-relative temperature differential `ΔT = temp_c - ambient_temp_c` (deg C).
    pub fn delta_t_c(&self, ambient_temp_c: f32) -> f32 {
        let t = sanitize_clamp(self.temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        let amb = sanitize_clamp(ambient_temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        t - amb
    }

    /// Effective normalized electrical conductivity considering surface moisture and ice.
    pub fn effective_electrical_conductivity(&self, spec: &MaterialSpec) -> f32 {
        let base = spec.electrical_conductivity.clamp(0.0, 1.0);
        if self.ice_thickness_m > 0.01 && self.moisture_01 < 0.25 && base < 0.5 {
            return 0.05;
        }
        let wet_cond = if self.moisture_01 >= 0.25 || spec.key.eq_ignore_ascii_case("water") {
            0.80
        } else {
            0.0
        };
        base.max(wet_cond)
    }

    /// Remaining chemical energy stored in solid fuel and surface oil film (J).
    pub fn stored_chemical_energy_j(&self, spec: &MaterialSpec) -> f64 {
        let solid_j = f64::from(self.fuel_mg.max(0.0)) * f64::from(spec.fuel_energy_mj_kg.max(0.0));
        let oil_j = f64::from(self.oil_film_mg.max(0.0)) * 42.0;
        solid_j + oil_j
    }
}

/// Weather and environmental boundary conditions for surface chemistry.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WeatherInput {
    pub ambient_temp_c: f32,
    pub wind: [f32; 3],
    pub rain_rate_m_s: f32,
    pub humidity_01: f32,
}

impl Default for WeatherInput {
    fn default() -> Self {
        Self {
            ambient_temp_c: 20.0,
            wind: [0.0, 0.0, 0.0],
            rain_rate_m_s: 0.0,
            humidity_01: 0.5,
        }
    }
}

impl WeatherInput {
    /// Return a deterministically clamped and NaN-safe copy of the weather input.
    pub fn sanitized(self) -> Self {
        Self {
            ambient_temp_c: sanitize_clamp(self.ambient_temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0),
            wind: [
                sanitize_clamp(self.wind[0], -120.0, 120.0, 0.0),
                sanitize_clamp(self.wind[1], -120.0, 120.0, 0.0),
                sanitize_clamp(self.wind[2], -120.0, 120.0, 0.0),
            ],
            rain_rate_m_s: sanitize_clamp(self.rain_rate_m_s, 0.0, 0.5, 0.0),
            humidity_01: sanitize_clamp(self.humidity_01, 0.0, 1.0, 0.5),
        }
    }

    /// Scalar wind speed magnitude (m/s).
    pub fn wind_speed_m_s(&self) -> f32 {
        let w = self.sanitized().wind;
        let sq = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        sq.sqrt()
    }

    /// Construct a sanitized weather boundary from normalized `rain_intensity_01` in `[0.0, 1.0]`.
    pub fn from_rain_intensity_01(
        ambient_temp_c: f32,
        wind: [f32; 3],
        rain_intensity_01: f32,
        humidity_01: f32,
    ) -> Self {
        let intensity = sanitize_clamp(rain_intensity_01, 0.0, 1.0, 0.0);
        Self {
            ambient_temp_c,
            wind,
            rain_rate_m_s: intensity * RAIN_INTENSITY_FULL_RATE_M_S,
            humidity_01,
        }
        .sanitized()
    }

    /// Normalized rain intensity in `[0.0, 1.0]`.
    pub fn rain_intensity_01(&self) -> f32 {
        let r = self.sanitized().rain_rate_m_s;
        (r / RAIN_INTENSITY_FULL_RATE_M_S).clamp(0.0, 1.0)
    }

    /// True if normalized rain intensity exceeds the flame-dousing threshold (`> 0.2`).
    pub fn is_dousing_rain(&self) -> bool {
        self.rain_intensity_01() > RAIN_DOUSE_INTENSITY_THRESHOLD_01
    }
}

/// Cumulative energy and mass accounting ledger for chemistry steps.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnergyLedger {
    pub total_heat_released_j: f64,
    pub total_heat_absorbed_j: f64,
    pub total_fuel_consumed_mg: f64,
    pub total_oil_consumed_mg: f64,
    pub total_water_evaporated_mg: f64,
}

impl EnergyLedger {
    /// Create a zeroed energy accounting ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Accumulate a single step's reaction energy and mass changes.
    pub fn record(
        &mut self,
        heat_released_j: f64,
        heat_absorbed_j: f64,
        fuel_consumed_mg: f64,
        oil_consumed_mg: f64,
        water_evaporated_mg: f64,
    ) {
        if heat_released_j.is_finite() && heat_released_j > 0.0 {
            self.total_heat_released_j += heat_released_j;
        }
        if heat_absorbed_j.is_finite() && heat_absorbed_j > 0.0 {
            self.total_heat_absorbed_j += heat_absorbed_j;
        }
        if fuel_consumed_mg.is_finite() && fuel_consumed_mg > 0.0 {
            self.total_fuel_consumed_mg += fuel_consumed_mg;
        }
        if oil_consumed_mg.is_finite() && oil_consumed_mg > 0.0 {
            self.total_oil_consumed_mg += oil_consumed_mg;
        }
        if water_evaporated_mg.is_finite() && water_evaporated_mg > 0.0 {
            self.total_water_evaporated_mg += water_evaporated_mg;
        }
    }

    /// Net thermal energy released minus latent heat absorbed (J).
    pub fn net_energy_j(&self) -> f64 {
        self.total_heat_released_j - self.total_heat_absorbed_j
    }
}

fn sanitize_clamp(value: f32, min: f32, max: f32, fallback: f32) -> f32 {
    if value.is_finite() {
        value.clamp(min, max)
    } else {
        fallback.clamp(min, max)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::material::MaterialRegistry;

    #[test]
    fn surface_state_helpers_report_frost_wet_burn_and_rain_intensity() {
        let reg = MaterialRegistry::builtin_32();
        let grass = reg.resolve("grass").expect("grass");
        let stone = reg.resolve("stone").expect("stone");

        let mut burning = SurfaceCellState::new(1, grass.id, 360.0, 1000.0);
        assert!(burning.is_burning(grass));
        assert!(!burning.is_wet());
        assert_eq!(burning.frost_01(), 0.0);
        assert!((burning.delta_t_c(10.0) - 350.0).abs() < 1e-4);

        burning.moisture_01 = 0.6;
        assert!(burning.is_wet());
        assert!(!burning.is_burning(grass));

        let mut iced = SurfaceCellState::new(2, stone.id, -8.0, 0.0);
        iced.ice_thickness_m = 0.04;
        assert!(iced.is_frozen());
        assert!((iced.frost_01() - 0.8).abs() < 1e-4);

        let dry_wx = WeatherInput::from_rain_intensity_01(18.0, [0.0; 3], 0.15, 0.5);
        assert!(!dry_wx.is_dousing_rain());
        let wet_wx = WeatherInput::from_rain_intensity_01(14.0, [0.0; 3], 0.65, 0.9);
        assert!(wet_wx.is_dousing_rain());
        assert!((wet_wx.rain_intensity_01() - 0.65).abs() < 1e-4);
    }
}
